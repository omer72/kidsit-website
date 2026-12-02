-- Funnel: a new step, 'review_requested' (the app asked the OS for an in-app rating).
-- Additive and backward compatible: the old steps keep working before and after this migration,
-- and no existing row changes.
--
-- Run this on the Neon database BEFORE the site code / app build that sends 'review_requested'
-- is deployed, since funnel_counts.step has a CHECK that currently rejects it.
-- Apply once to the Neon database attached to the Vercel project kidsit-ai:
--   psql "$DATABASE_URL" -f db/migrations/006_funnel_review_requested.sql
-- Safe to run twice.

BEGIN;

DO $$
DECLARE c record;
BEGIN
  FOR c IN
    SELECT conname FROM pg_constraint
    WHERE conrelid = 'funnel_counts'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) LIKE '%step IN%'
  LOOP
    EXECUTE format('ALTER TABLE funnel_counts DROP CONSTRAINT %I', c.conname);
  END LOOP;
END $$;

ALTER TABLE funnel_counts
  ADD CONSTRAINT funnel_counts_step_check
  CHECK (
    step IN (
      'onboarding_done', 'child_added', 'moment_sent', 'answer_received',
      'moment_rated', 'paywall_shown', 'paywall_dismissed', 'purchase',
      'review_requested'
    )
  );

COMMIT;
