ALTER TABLE public.device_grants ADD COLUMN IF NOT EXISTS ip_hash text;
CREATE INDEX IF NOT EXISTS device_grants_ip_hash_idx ON public.device_grants (ip_hash, created_at);

CREATE OR REPLACE FUNCTION public.claim_signup_grant_v2(_user_id uuid, _device_hash text, _ip_hash text)
 RETURNS TABLE(status text, balance integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  signup_grant constant integer := 10;
  ip_limit constant integer := 3;
  acct public.credit_accounts;
  already_granted boolean;
  ip_count integer;
  new_balance integer;
BEGIN
  IF _user_id IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  IF _device_hash IS NULL OR length(_device_hash) < 16 OR length(_device_hash) > 128 THEN
    RAISE EXCEPTION 'invalid_device';
  END IF;
  IF _ip_hash IS NULL OR length(_ip_hash) <> 64 THEN RAISE EXCEPTION 'invalid_ip'; END IF;

  acct := public.ensure_credit_account(_user_id);

  SELECT EXISTS (SELECT 1 FROM public.credit_ledger WHERE user_id = _user_id AND reason = 'signup_grant')
    INTO already_granted;
  IF already_granted THEN
    status := 'already_claimed'; balance := acct.balance; RETURN NEXT; RETURN;
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext('signup_ip:' || _ip_hash));
  SELECT count(*) INTO ip_count FROM public.device_grants
    WHERE ip_hash = _ip_hash AND created_at > now() - interval '24 hours';
  IF ip_count >= ip_limit THEN
    status := 'device_used'; balance := acct.balance; RETURN NEXT; RETURN;
  END IF;

  BEGIN
    INSERT INTO public.device_grants (device_hash, user_id, ip_hash) VALUES (_device_hash, _user_id, _ip_hash);
  EXCEPTION WHEN unique_violation THEN
    status := 'device_used'; balance := acct.balance; RETURN NEXT; RETURN;
  END;

  UPDATE public.credit_accounts
  SET balance = credit_accounts.balance + signup_grant, updated_at = now()
  WHERE user_id = _user_id
  RETURNING credit_accounts.balance INTO new_balance;

  INSERT INTO public.credit_ledger (user_id, delta, reason, metadata)
  VALUES (_user_id, signup_grant, 'signup_grant', '{}'::jsonb);

  status := 'granted'; balance := new_balance; RETURN NEXT;
END;
$function$;

REVOKE ALL ON FUNCTION public.claim_signup_grant_v2(uuid, text, text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_signup_grant_v2(uuid, text, text) TO service_role;
REVOKE ALL ON FUNCTION public.claim_signup_grant_for(uuid, text) FROM public, anon, authenticated, service_role;
COMMENT ON FUNCTION public.claim_signup_grant_for(uuid, text) IS 'DEPRECATED: replaced by claim_signup_grant_v2 (adds per-network limit)';