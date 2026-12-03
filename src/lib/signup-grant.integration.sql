-- Privileged integration test; all account changes roll back on success or failure.
DO $$
DECLARE
  test_user uuid;
  result record;
  before_balance integer;
  test_hash text := 'signup_reward_integration_20';
  test_ip text := repeat('a', 64);
BEGIN
  BEGIN
    SELECT user_id INTO test_user FROM public.credit_accounts ORDER BY user_id LIMIT 1;
    IF test_user IS NULL THEN RAISE EXCEPTION 'Test requires an existing account'; END IF;
    DELETE FROM public.credit_ledger WHERE user_id = test_user AND reason = 'signup_grant';
    DELETE FROM public.device_grants WHERE user_id = test_user OR device_hash = test_hash OR ip_hash = test_ip;
    SELECT balance INTO before_balance FROM public.credit_accounts WHERE user_id = test_user;

    SELECT * INTO result FROM public.claim_signup_grant_v2(test_user, test_hash, test_ip);
    IF result.status IS DISTINCT FROM 'granted' OR result.balance IS DISTINCT FROM before_balance + 20 THEN
      RAISE EXCEPTION 'Expected exactly 20 welcome credits';
    END IF;
    IF (SELECT count(*) FROM public.credit_ledger WHERE user_id = test_user AND reason = 'signup_grant' AND delta = 20) <> 1 THEN
      RAISE EXCEPTION 'Expected one 20-credit ledger entry';
    END IF;

    SELECT * INTO result FROM public.claim_signup_grant_v2(test_user, test_hash, test_ip);
    IF result.status IS DISTINCT FROM 'already_claimed' OR result.balance IS DISTINCT FROM before_balance + 20 THEN
      RAISE EXCEPTION 'Repeated signup claim must not add more credits';
    END IF;
    RAISE EXCEPTION USING ERRCODE = 'ZX001', MESSAGE = 'rollback successful test';
  EXCEPTION WHEN SQLSTATE 'ZX001' THEN
    NULL;
  END;
END;
$$;