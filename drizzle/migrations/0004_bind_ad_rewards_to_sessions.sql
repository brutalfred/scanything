CREATE TABLE public.ad_reward_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  used_at timestamptz
);
GRANT ALL ON public.ad_reward_sessions TO service_role;
ALTER TABLE public.ad_reward_sessions ENABLE ROW LEVEL SECURITY;
CREATE INDEX ad_reward_sessions_user_idx ON public.ad_reward_sessions (user_id, created_at);

CREATE OR REPLACE FUNCTION public.claim_verified_ad_reward_session(_session_id uuid, _transaction_id text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  owner uuid;
  result text;
BEGIN
  IF _session_id IS NULL THEN RAISE EXCEPTION 'invalid_claim'; END IF;
  UPDATE public.ad_reward_sessions
     SET used_at = now()
   WHERE id = _session_id AND used_at IS NULL AND created_at > now() - interval '30 minutes'
  RETURNING user_id INTO owner;
  IF owner IS NULL THEN RETURN 'invalid_session'; END IF;
  result := public.claim_verified_ad_reward(owner, _transaction_id);
  IF result <> 'granted' THEN
    -- Keep the session usable only if nothing was granted for a retryable reason.
    NULL;
  END IF;
  RETURN result;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.claim_verified_ad_reward_session(uuid, text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_verified_ad_reward_session(uuid, text) TO service_role;