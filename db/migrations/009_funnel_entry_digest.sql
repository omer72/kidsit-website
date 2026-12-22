-- Funnel: 'digest' as a paywall entry (kidsai-app free-for-one-child build and later). The daily/weekly
-- summary is Premium there, and opening it without an entitlement opens the paywall with entry 'digest'.
-- 'first_moment' and 'free_limit' stay allowed: older app versions still send them.
--
-- Additive and backward compatible: no row is updated or deleted, and every entry accepted before stays
-- accepted. Safe to run twice (it drops the CHECK by name and adds it back).
--
-- Apply once to the Neon database attached to the Vercel project kidsit-ai, BEFORE the site code that
-- accepts 'digest' is deployed and before an app build that sends it is released (the app drops a 400
-- without retrying, so that install's first paywall_shown would be lost):
--   psql "$DATABASE_URL" -f db/migrations/009_funnel_entry_digest.sql
-- Production and preview share that database. Needs Omer's approval before it runs there.

BEGIN;

-- 003 declared the CHECK inline; Postgres named it funnel_entry_counts_entry_check.
ALTER TABLE funnel_entry_counts DROP CONSTRAINT IF EXISTS funnel_entry_counts_entry_check;

ALTER TABLE funnel_entry_counts
  ADD CONSTRAINT funnel_entry_counts_entry_check
  CHECK (entry IN ('first_moment', 'free_limit', 'add_child', 'digest', 'settings'));

COMMIT;
