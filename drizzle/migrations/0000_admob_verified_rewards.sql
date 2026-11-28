ALTER TABLE public.ad_reward_claims ADD COLUMN IF NOT EXISTS transaction_id text;
CREATE UNIQUE INDEX IF NOT EXISTS ad_reward_claims_transaction_id_key ON public.ad_reward_claims (transaction_id) WHERE transaction_id IS NOT NULL;

CREATE OR REPLACE FUNCTION public.claim_verified_ad_reward(_user_id uuid, _transaction_id text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  reward constant integer := 5;
  max_per_day constant integer := 5;
  used integer;
BEGIN
  IF _user_id IS NULL OR _transaction_id IS NULL OR length(_transaction_id) < 4 THEN
    RAISE EXCEPTION 'invalid_claim';
  END IF;
  PERFORM public.ensure_credit_account(_user_id);
  PERFORM pg_advisory_xact_lock(hashtext(_user_id::text));
  SELECT count(*)::integer INTO used FROM public.ad_reward_claims
   WHERE user_id = _user_id AND created_at >= date_trunc('day', now());
  IF used >= max_per_day THEN RETURN 'limit_reached'; END IF;
  BEGIN
    INSERT INTO public.ad_reward_claims (user_id, credits, transaction_id)
    VALUES (_user_id, reward, _transaction_id);
  EXCEPTION WHEN unique_violation THEN
    RETURN 'duplicate';
  END;
  PERFORM public.grant_credits(_user_id, reward, 'ad_reward');
  RETURN 'granted';
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.claim_verified_ad_reward(uuid, text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_verified_ad_reward(uuid, text) TO service_role;
REVOKE EXECUTE ON FUNCTION public.claim_ad_reward_for(uuid) FROM public, anon, authenticated, service_role;
COMMENT ON FUNCTION public.claim_ad_reward_for(uuid) IS 'DEPRECATED: replaced by claim_verified_ad_reward (AdMob server-side verification)';