DO $$
DECLARE
  definition text := pg_get_functiondef('public.claim_daily_checkin_for(uuid)'::regprocedure);
BEGIN
  IF position('reward_credits constant integer := 10;' IN definition) = 0 THEN
    RAISE EXCEPTION 'Unexpected check-in reward definition';
  END IF;
  EXECUTE replace(definition, 'reward_credits constant integer := 10;', 'reward_credits constant integer := 25;');
END;
$$;