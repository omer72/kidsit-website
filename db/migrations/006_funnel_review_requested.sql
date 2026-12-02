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

-- Postgres stores the CHECK as `step = ANY (ARRAY[...])`, so drop it by name.
ALTER TABLE funnel_counts DROP CONSTRAINT IF EXISTS funnel_counts_step_check;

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
