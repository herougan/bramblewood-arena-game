-- 2026-12-06 (package FOLD9). PROPOSED, NOT APPLIED. Record: supabase/proposed/fold9-2026-12-06.md
-- Clears the 34 live whole-card card_overrides rows folded into canonical/cards.json (tools/fold_server_overrides_2026_12_06.js; plan:
-- docs/balance/server-overrides/fold-plan-2026-12-06.json; input: card-overrides-dump-2026-12-06.json, every id and updated_at below is from it).
-- Same shape as supabase/oneoff/20261119_fold8_clear_folded_overrides.sql: a card row becomes an empty patch ({"__patch": true}: the file's card),
-- NEVER deleted = true (the editor's tombstone removes the card). Each row is cleared only while it still holds the folded version (same
-- updated_at), so a card the owner saved after the dump stays live (re-dump and fold it first). The old row is kept in deleted_snapshot and in a backup
-- table (RLS on, anon / authenticated revoked). The 154 rows that are already empty patches and every __cfg row are not touched.
-- Rollback: update public.card_overrides o set data = b.data, deleted = b.deleted, deleted_snapshot = b.deleted_snapshot, updated_at = b.updated_at
--           from public.card_overrides_backup_fold9_20261206 b where o.id = b.id;
begin;

create table if not exists public.card_overrides_backup_fold9_20261206 as select * from public.card_overrides where false;
alter table public.card_overrides_backup_fold9_20261206 enable row level security;
revoke all on public.card_overrides_backup_fold9_20261206 from anon, authenticated;

create temporary table fold9_rows (id text primary key, folded_at timestamptz not null) on commit drop;
insert into fold9_rows (id, folded_at) values
    ('mudpuppy', '2026-11-19 16:24:47.939+00:00'::timestamptz),
    ('robin-redbreast', '2026-11-21 18:24:49.125+00:00'::timestamptz),
    ('field-mouse', '2026-11-21 18:30:58.075+00:00'::timestamptz),
    ('beachcomber-sanderling', '2026-11-21 18:32:49.94+00:00'::timestamptz),
    ('limpet-clinger', '2026-11-21 18:34:42.527+00:00'::timestamptz),
    ('dormouse', '2026-11-23 14:59:45.132+00:00'::timestamptz),
    ('red-backed-salamander', '2026-11-23 15:01:45.5+00:00'::timestamptz),
    ('pincushion-urchin', '2026-11-23 15:03:34.264+00:00'::timestamptz),
    ('shoal-shark', '2026-11-23 15:05:42.141+00:00'::timestamptz),
    ('water-shrew', '2026-11-23 15:12:09.226+00:00'::timestamptz),
    ('mosquito-cloud', '2026-11-23 15:14:37.582+00:00'::timestamptz),
    ('lamprey', '2026-11-23 15:24:08.44+00:00'::timestamptz),
    ('crocodile-ambusher', '2026-11-23 15:28:00.519+00:00'::timestamptz),
    ('plague-gnat-cloud', '2026-11-23 15:30:13.24+00:00'::timestamptz),
    ('booming-bittern', '2026-11-23 15:31:31.193+00:00'::timestamptz),
    ('grass-viper', '2026-11-23 15:33:38.807+00:00'::timestamptz),
    ('adder-ambusher', '2026-11-23 15:35:07.825+00:00'::timestamptz),
    ('giant-water-bug', '2026-11-23 15:35:56.493+00:00'::timestamptz),
    ('nutria-reedcutter', '2026-11-23 15:36:06.667+00:00'::timestamptz),
    ('muskrat-lodgekeeper', '2026-11-24 15:01:29.236+00:00'::timestamptz),
    ('grass-snake', '2026-11-24 15:04:21.585+00:00'::timestamptz),
    ('newt-doctor', '2026-11-24 15:05:22.102+00:00'::timestamptz),
    ('cypress-root-lurker', '2026-11-24 15:19:04.246+00:00'::timestamptz),
    ('wolf-spider-mother', '2026-11-24 15:23:50.043+00:00'::timestamptz),
    ('leopard-slug', '2026-11-24 15:25:14.501+00:00'::timestamptz),
    ('rot-swollen-carcass', '2026-11-24 15:26:51.869+00:00'::timestamptz),
    ('fungus-gnat-cloud', '2026-11-24 15:26:57.334+00:00'::timestamptz),
    ('puffball-bombardier', '2026-11-24 15:27:01.784+00:00'::timestamptz),
    ('corpse-flower-beetle', '2026-11-24 15:27:17.451+00:00'::timestamptz),
    ('camouflage-frog', '2026-11-24 15:27:54.085+00:00'::timestamptz),
    ('amber-cicada', '2026-11-24 15:28:34.086+00:00'::timestamptz),
    ('compost-grub', '2026-11-24 15:29:19.919+00:00'::timestamptz),
    ('mountain-hare', '2026-11-24 16:15:19.78+00:00'::timestamptz),
    ('tardigrade', '2026-12-04 17:33:09.248+00:00'::timestamptz);

insert into public.card_overrides_backup_fold9_20261206
  select o.* from public.card_overrides o join fold9_rows f on f.id = o.id;

update public.card_overrides o
   set deleted_snapshot = o.data,
       data = '{"__patch": true}'::jsonb,
       deleted = false,
       updated_at = now()
  from fold9_rows f
 where o.id = f.id and o.updated_at = f.folded_at and o.deleted = false and not (o.data ? '__patch');

-- expect cleared = 34, still_whole = 0, backed_up = 34, deleted_cards = 0; roll back if not (a row saved after the dump stays whole: fold it first)
select (select count(*) from public.card_overrides o join fold9_rows f on f.id = o.id where o.data = '{"__patch": true}'::jsonb) as cleared,
       (select count(*) from public.card_overrides where id not like '\_\_cfg:%' and not deleted and not (data ? '__patch')) as still_whole,
       (select count(*) from public.card_overrides_backup_fold9_20261206) as backed_up,
       (select count(*) from public.card_overrides o join fold9_rows f on f.id = o.id where o.deleted) as deleted_cards;

commit;
