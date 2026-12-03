-- Funnel: four new steps from the app.
--   trial_offer_shown / trial_offer_accepted / trial_offer_dismissed: the card under the first answer.
--   free_reminder_shown: the card when one free answer is left.
-- Additive and backward compatible: the old steps keep working before and after this migration,
-- and no existing row changes.
--
-- Run this on the Neon database BEFORE the site code / app build that sends these steps
-- is deployed, since funnel_counts.step has a CHECK that currently rejects them.
-- Apply once to the Neon database attached to the Vercel project kidsit-ai:
--   psql "$DATABASE_URL" -f db/migrations/007_funnel_trial_offer_steps.sql
-- Safe to run twice.

BEGIN;

-- Postgres stores the CHECK as `step = ANY (ARRAY[...])`, so drop it by name.
ALTER TABLE funnel_counts DROP CONSTRAINT IF EXISTS funnel_counts_step_check;

ALTER TABLE funnel_counts
  ADD CONSTRAINT funnel_counts_step_check
  CHECK (
    step IN (
      'onboarding_done', 'child_added', 'moment_sent', 'answer_received',
      'moment_rated', 'free_reminder_shown',
      'trial_offer_shown', 'trial_offer_accepted', 'trial_offer_dismissed',
      'paywall_shown', 'paywall_dismissed', 'purchase',
      'review_requested'
    )
  );

COMMIT;
