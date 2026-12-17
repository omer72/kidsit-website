-- Funnel: money steps from RevenueCat entitlements (kidsai-app 1.0.22+), plus the steps from 007.
--   trial_started:        a trial began (RevenueCat period type TRIAL), anywhere: in-app paywall, offer code,
--                         a purchase made in the store app or outside the app. Once per started trial.
--   subscription_started: a paid period began (NORMAL / INTRO / PREPAID), or a trial converted to paid.
--   (from 007) trial_offer_shown / trial_offer_accepted / trial_offer_dismissed / free_reminder_shown.
-- 'purchase' stays allowed: app 1.0.21 and older still send it.
--
-- This migration SUPERSEDES 007_funnel_trial_offer_steps.sql: its CHECK is a superset of 007's.
-- If 008 has been applied, do NOT run 007 afterwards (007 would narrow the CHECK again and the two new
-- steps would start failing). Running 007 before 008 is harmless.
--
-- Additive and backward compatible: no row is updated or deleted, and every step accepted before stays
-- accepted. Safe to run twice (it drops the CHECK by name and adds it back).
--
-- Apply once to the Neon database attached to the Vercel project kidsit-ai, BEFORE the site code that
-- accepts these steps is deployed and before an app build that sends them is released (the app drops
-- a 400 without retrying):
--   psql "$DATABASE_URL" -f db/migrations/008_funnel_money_steps.sql
-- Production and preview share that database. Needs Omer's approval before it runs there.

BEGIN;

-- Postgres stores the CHECK as step = ANY (ARRAY[...]), so drop it by name.
ALTER TABLE funnel_counts DROP CONSTRAINT IF EXISTS funnel_counts_step_check;

ALTER TABLE funnel_counts
  ADD CONSTRAINT funnel_counts_step_check
  CHECK (
    step IN (
      'onboarding_done', 'child_added', 'moment_sent', 'answer_received',
      'moment_rated', 'free_reminder_shown',
      'trial_offer_shown', 'trial_offer_accepted', 'trial_offer_dismissed',
      'paywall_shown', 'paywall_dismissed', 'purchase',
      'trial_started', 'subscription_started',
      'review_requested'
    )
  );

COMMIT;
