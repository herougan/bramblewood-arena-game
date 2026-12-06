-- 2026-12-06 (package FOLD9b, owner 11:30 on FOLD9-1: "b. Save that all my redesigns are gameplay-first, you may rebalance based on your card testing").
-- APPLIED 2026-12-07 by Claude after deploy 844037771, under the owner's standing permission (12-05) for folded override clears: cleared 9, still whole 0, backed up 9, deleted 0. Record: supabase/proposed/fold9b-2026-12-06.md
-- Clears the 9 live whole-card rows FOLD9 kept live (camouflage-frog, dormouse, mountain-hare, lamprey, grass-viper, cypress-root-lurker,
-- rot-swollen-carcass, water-shrew, booming-bittern): their skills are now in canonical/cards.json with numbers re-fitted from card testing
-- (FOLD9-1 b), so the rows only hide the file's card (his 11-23 / 11-24 stats, old names and levels). Every id and updated_at below is from
-- docs/balance/server-overrides/card-overrides-dump-2026-12-06.json.
-- Same shape as supabase/proposed/fold9-2026-12-06.sql: a card row becomes an empty patch ({"__patch": true}: the file's card),
-- NEVER deleted = true (the editor's tombstone removes the card). Each row is cleared only while it still holds the dumped version (same
-- updated_at), so a card the owner saved after the dump stays live (re-dump and fold it first). The old row is kept in deleted_snapshot and in a backup
-- table (RLS on, anon / authenticated revoked). Empty patches and every __cfg row are not touched.
-- Rollback: update public.card_overrides o set data = b.data, deleted = b.deleted, deleted_snapshot = b.deleted_snapshot, updated_at = b.updated_at
--           from public.card_overrides_backup_fold9b_20261206 b where o.id = b.id;
begin;

create table if not exists public.card_overrides_backup_fold9b_20261206 as select * from public.card_overrides where false;
alter table public.card_overrides_backup_fold9b_20261206 enable row level security;
revoke all on public.card_overrides_backup_fold9b_20261206 from anon, authenticated;

create temporary table fold9b_rows (id text primary key, folded_at timestamptz not null) on commit drop;
insert into fold9b_rows (id, folded_at) values
    ('dormouse', '2026-11-23 14:59:45.132+00:00'::timestamptz),
    ('water-shrew', '2026-11-23 15:12:09.226+00:00'::timestamptz),
    ('lamprey', '2026-11-23 15:24:08.44+00:00'::timestamptz),
    ('booming-bittern', '2026-11-23 15:31:31.193+00:00'::timestamptz),
    ('grass-viper', '2026-11-23 15:33:38.807+00:00'::timestamptz),
    ('cypress-root-lurker', '2026-11-24 15:19:04.246+00:00'::timestamptz),
    ('rot-swollen-carcass', '2026-11-24 15:26:51.869+00:00'::timestamptz),
    ('camouflage-frog', '2026-11-24 15:27:54.085+00:00'::timestamptz),
    ('mountain-hare', '2026-11-24 16:15:19.78+00:00'::timestamptz);

insert into public.card_overrides_backup_fold9b_20261206
  select o.* from public.card_overrides o join fold9b_rows f on f.id = o.id;

update public.card_overrides o
   set deleted_snapshot = o.data,
       data = '{"__patch": true}'::jsonb,
       deleted = false,
       updated_at = now()
  from fold9b_rows f
 where o.id = f.id and o.updated_at = f.folded_at and o.deleted = false and not (o.data ? '__patch');

-- expect cleared = 9, still_whole = 0 (no whole card rows left after FOLD9 + FOLD9b), backed_up = 9, deleted_cards = 0; roll back if not (a row saved after the dump stays whole: fold it first)
select (select count(*) from public.card_overrides o join fold9b_rows f on f.id = o.id where o.data = '{"__patch": true}'::jsonb) as cleared,
       (select count(*) from public.card_overrides where id not like '\_\_cfg:%' and not deleted and not (data ? '__patch')) as still_whole,
       (select count(*) from public.card_overrides_backup_fold9b_20261206) as backed_up,
       (select count(*) from public.card_overrides o join fold9b_rows f on f.id = o.id where o.deleted) as deleted_cards;

commit;
