-- Run against the database with privileged access. The test rolls back its rows.
DO $$
DECLARE
  test_user uuid;
  result record;
BEGIN
  BEGIN
    SELECT user_id INTO test_user FROM public.credit_accounts LIMIT 1;
    IF test_user IS NULL THEN RAISE EXCEPTION 'Test requires an existing account'; END IF;
    PERFORM public.ensure_credit_account(test_user);
    INSERT INTO public.checkin_streaks (user_id, current_streak, last_checkin_date)
    VALUES (test_user, 6, current_date - 1)
    ON CONFLICT (user_id) DO UPDATE SET current_streak = 6, last_checkin_date = current_date - 1;
    SELECT * INTO result FROM public.claim_daily_checkin_for(test_user);
    IF result.rewarded IS DISTINCT FROM 25 OR result.status IS DISTINCT FROM 'rewarded' THEN
      RAISE EXCEPTION 'Expected 25 credits on seventh check-in';
    END IF;
    RAISE EXCEPTION USING ERRCODE = 'ZX001', MESSAGE = 'rollback successful test';
  EXCEPTION WHEN SQLSTATE 'ZX001' THEN
    NULL;
  END;
END;
$$;