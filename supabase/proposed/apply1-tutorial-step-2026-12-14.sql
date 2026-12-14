-- APPLY1 step 10 (2026-12-14): supabase/proposed/20261202_tutorial_no_otter_centurion.sql (FACTION2-4 a), wrapped with the row backup
-- the live-database rule asks for. The UPDATE below is that file's statement, unchanged.
-- Live row checked 2026-12-14 (read-only): '__cfg:tutorial' not deleted, updated_at 2026-11-02 12:19:42.016191+00,
-- md5(data::text) e7382f95ec5b42679ab4b6cd8d40a41d; cfg.starterOtters {"otter-kit": 2, "fleetfootd": 1, "otter-centurion": 2};
-- cfg.rewards2.otters ["river-warden", "otter-centurion"]. river-carp and otter-guard are cards in canonical/cards.json.
-- Rollback: update public.card_overrides o set data = b.data, deleted = b.deleted, deleted_snapshot = b.deleted_snapshot, updated_at = b.updated_at
--           from public.card_overrides_backup_apply1_20261214 b where o.id = b.id;
--           (the same row is also in supabase/backups/apply1-20261214-old-definitions.sql, step 10)
begin;

create table if not exists public.card_overrides_backup_apply1_20261214 as select * from public.card_overrides where false;
alter table public.card_overrides_backup_apply1_20261214 enable row level security;
revoke all on public.card_overrides_backup_apply1_20261214 from anon, authenticated;
insert into public.card_overrides_backup_apply1_20261214
  select * from public.card_overrides o
   where o.id = '__cfg:tutorial'
     and not exists (select 1 from public.card_overrides_backup_apply1_20261214 b where b.id = o.id);

update card_overrides
set data = jsonb_set(
      jsonb_set(data, '{cfg,starterOtters}', '{"otter-kit": 2, "fleetfootd": 1, "river-carp": 2}'::jsonb),
      '{cfg,rewards2,otters}', '["river-warden", "otter-guard"]'::jsonb),
    updated_at = now()
where id = '__cfg:tutorial' and data->'cfg'->'starterOtters' ? 'otter-centurion';

commit;
