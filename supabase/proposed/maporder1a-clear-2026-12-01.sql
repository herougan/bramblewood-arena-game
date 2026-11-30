-- 2026-12-01 (package MAPORDER1-A). PROPOSED, NOT APPLIED: run only after the owner says "apply it" for this file.
-- Clears the live card_overrides map rows folded into the repo (tools/maporder1a_fold_2026_12_01.js; record:
-- docs/balance/server-overrides/maporder1a-fold-2026-12-01.json; input: map-cfg-dump-2026-12-01.json, md5-checked against the live rows):
--   37 __cfg:map-layout:* rows  -> canonical/map-layouts.json (every position and tile gate, keys as today)
--   14 __cfg:map-nodes:* rows   -> arena_app.js CONQUEST_MAPS (36 link edits, 4 added fights, the 8-H unlink, the 13-5 / 19-3 jumper links;
--                                    m7's row is an empty edit set). The 4 tombstones (m1, mb, mf, mtut: cleared 10-19 / 10-21) are left alone.
--   38 __cfg:map-picks:* rows   -> canonical/map-picks.json
-- Checked 2026-12-01 in the browser (Playwright, the HEAD build vs the folded build, the rows applied as applyCloudCfgRow reads them): with the
-- rows present nothing changes (nodes, trails, tiles, 42 maps' DOM, picks). After this file runs, what changes:
--   * Sunken Hollow 4-2 and 4-5 (the m2 statement, kept separate): players get the file's decks, re-tuned 11-02 .. 11-19 after the owner's
--     10-21 row (OVR-1, owner 10-26: "if your change overwrites mine, go ahead"); his Oxbow fight stays (folded). Skip that statement to
--     keep his 10-21 decks live.
--   * The Map cards window (admin only): 86 flags follow the repo's later list moves (67 are MAPEXEC1's own picks edits, so this file
--     replaces supabase/proposed/mapexec1-2026-11-25.sql; 19 from FOLD6, DATAFIX, BOLT2, CONTENT13, NOC7). No player sees picks.
-- Soft delete (deleted = true, data = null, the row kept in deleted_snapshot), not DELETE: a browser that cached a row drops its copy only
-- when it reads the tombstone (applyCloudCfgRow), then reads the file. Each row is cleared only while it still holds the folded version
-- (same updated_at), so an edit published after the fold stays live. Old rows backed up (RLS on, anon / authenticated revoked).
-- Rollback: update public.card_overrides o set data = b.data, deleted = b.deleted, deleted_snapshot = b.deleted_snapshot, updated_at = b.updated_at
--           from public.card_overrides_backup_20261201_maporder1a b where o.id = b.id;
begin;

create table if not exists public.card_overrides_backup_20261201_maporder1a as select * from public.card_overrides where false;
alter table public.card_overrides_backup_20261201_maporder1a enable row level security;
revoke all on public.card_overrides_backup_20261201_maporder1a from anon, authenticated;

create temporary table maporder1a_rows (id text primary key, folded_at timestamptz not null) on commit drop;
insert into maporder1a_rows (id, folded_at) values
    ('__cfg:map-layout:m1', '2026-10-14 15:28:08.702+00'::timestamptz),
    ('__cfg:map-layout:m10', '2026-10-13 14:36:42.899+00'::timestamptz),
    ('__cfg:map-layout:m11', '2026-11-04 14:35:07.506759+00'::timestamptz),
    ('__cfg:map-layout:m2', '2026-10-13 13:43:50.981+00'::timestamptz),
    ('__cfg:map-layout:m21', '2026-10-14 08:31:33.559+00'::timestamptz),
    ('__cfg:map-layout:m22', '2026-10-17 15:13:54.135+00'::timestamptz),
    ('__cfg:map-layout:m3', '2026-10-13 14:50:50.322+00'::timestamptz),
    ('__cfg:map-layout:m4', '2026-10-13 14:23:27.904+00'::timestamptz),
    ('__cfg:map-layout:m5', '2026-10-13 14:40:57.499+00'::timestamptz),
    ('__cfg:map-layout:m6', '2026-10-13 14:47:23.236+00'::timestamptz),
    ('__cfg:map-layout:m7', '2026-11-04 14:35:07.506759+00'::timestamptz),
    ('__cfg:map-layout:m8', '2026-10-13 14:03:07.248+00'::timestamptz),
    ('__cfg:map-layout:m9', '2026-10-13 14:53:06.64+00'::timestamptz),
    ('__cfg:map-layout:mb', '2026-10-13 13:29:52.033+00'::timestamptz),
    ('__cfg:map-layout:mc', '2026-10-18 01:54:02.611+00'::timestamptz),
    ('__cfg:map-layout:md', '2026-10-13 14:48:54.738+00'::timestamptz),
    ('__cfg:map-layout:me', '2026-11-04 14:35:07.506759+00'::timestamptz),
    ('__cfg:map-layout:mf', '2026-10-13 13:27:20.347+00'::timestamptz),
    ('__cfg:map-layout:mg', '2026-10-13 13:38:29.827+00'::timestamptz),
    ('__cfg:map-layout:mh', '2026-10-13 14:19:06.124+00'::timestamptz),
    ('__cfg:map-layout:mj', '2026-10-13 14:32:43.531+00'::timestamptz),
    ('__cfg:map-layout:mk', '2026-10-13 14:25:58.252+00'::timestamptz),
    ('__cfg:map-layout:ml', '2026-10-13 14:44:08.384+00'::timestamptz),
    ('__cfg:map-layout:mm', '2026-10-13 13:55:15.792+00'::timestamptz),
    ('__cfg:map-layout:mn', '2026-10-13 14:25:34.836+00'::timestamptz),
    ('__cfg:map-layout:mp', '2026-10-14 08:30:11.775+00'::timestamptz),
    ('__cfg:map-layout:mpd', '2026-11-04 14:35:07.506759+00'::timestamptz),
    ('__cfg:map-layout:mr', '2026-10-13 14:39:22.367+00'::timestamptz),
    ('__cfg:map-layout:ms', '2026-10-18 01:53:14.152+00'::timestamptz),
    ('__cfg:map-layout:mt', '2026-10-13 14:46:05.852+00'::timestamptz),
    ('__cfg:map-layout:mtut', '2026-10-14 08:28:25.791+00'::timestamptz),
    ('__cfg:map-layout:mu', '2026-10-13 14:00:50.837+00'::timestamptz),
    ('__cfg:map-layout:mv', '2026-10-13 14:36:00.032+00'::timestamptz),
    ('__cfg:map-layout:mw', '2026-10-13 13:48:30.685+00'::timestamptz),
    ('__cfg:map-layout:my', '2026-10-13 14:42:34.383+00'::timestamptz),
    ('__cfg:map-layout:mz', '2026-10-13 14:01:39.752+00'::timestamptz),
    ('__cfg:map-layout:tw', '2026-10-17 15:36:56.529+00'::timestamptz),
    ('__cfg:map-nodes:m11', '2026-10-13 14:55:32.841+00'::timestamptz),
    ('__cfg:map-nodes:m3', '2026-10-17 12:37:26.64+00'::timestamptz),
    ('__cfg:map-nodes:m4', '2026-10-18 01:42:09.883+00'::timestamptz),
    ('__cfg:map-nodes:m7', '2026-10-13 14:28:34.536+00'::timestamptz),
    ('__cfg:map-nodes:m8', '2026-10-13 13:49:24.987+00'::timestamptz),
    ('__cfg:map-nodes:m9', '2026-10-13 14:53:18.341+00'::timestamptz),
    ('__cfg:map-nodes:mc', '2026-10-13 13:40:38.762+00'::timestamptz),
    ('__cfg:map-nodes:mg', '2026-10-13 13:38:57.866+00'::timestamptz),
    ('__cfg:map-nodes:mh', '2026-10-13 14:17:41.292+00'::timestamptz),
    ('__cfg:map-nodes:ml', '2026-10-13 14:43:47.835+00'::timestamptz),
    ('__cfg:map-nodes:mr', '2026-10-13 14:38:21.249+00'::timestamptz),
    ('__cfg:map-nodes:mt', '2026-10-13 14:45:26.043+00'::timestamptz),
    ('__cfg:map-nodes:my', '2026-10-13 14:41:45.017+00'::timestamptz),
    ('__cfg:map-nodes:m2', '2026-10-21 16:01:39.124+00'::timestamptz),
    ('__cfg:map-picks:m1', '2026-11-11 15:20:48.527+00'::timestamptz),
    ('__cfg:map-picks:m10', '2026-11-10 16:03:16.27+00'::timestamptz),
    ('__cfg:map-picks:m11', '2026-11-13 02:44:10.412+00'::timestamptz),
    ('__cfg:map-picks:m2', '2026-11-10 15:37:02.9+00'::timestamptz),
    ('__cfg:map-picks:m21', '2026-11-11 16:35:41.288+00'::timestamptz),
    ('__cfg:map-picks:m23', '2026-11-24 16:12:51.03+00'::timestamptz),
    ('__cfg:map-picks:m3', '2026-11-11 16:28:29.043+00'::timestamptz),
    ('__cfg:map-picks:m4', '2026-11-10 15:53:58.553+00'::timestamptz),
    ('__cfg:map-picks:m5', '2026-11-13 02:37:05.627+00'::timestamptz),
    ('__cfg:map-picks:m6', '2026-11-13 02:37:49.2+00'::timestamptz),
    ('__cfg:map-picks:m7', '2026-11-10 15:58:40.22+00'::timestamptz),
    ('__cfg:map-picks:m8', '2026-11-23 15:30:26.649+00'::timestamptz),
    ('__cfg:map-picks:m9', '2026-11-13 02:48:36.229+00'::timestamptz),
    ('__cfg:map-picks:mb', '2026-11-23 15:03:46.407+00'::timestamptz),
    ('__cfg:map-picks:mc', '2026-11-18 15:47:13.174+00'::timestamptz),
    ('__cfg:map-picks:md', '2026-11-13 02:38:35.841+00'::timestamptz),
    ('__cfg:map-picks:me', '2026-11-13 03:07:27.263+00'::timestamptz),
    ('__cfg:map-picks:mf', '2026-11-23 15:01:06.679+00'::timestamptz),
    ('__cfg:map-picks:mg', '2026-11-13 03:00:46.242+00'::timestamptz),
    ('__cfg:map-picks:mh', '2026-11-13 02:23:24.702+00'::timestamptz),
    ('__cfg:map-picks:mi', '2026-11-13 02:50:37.372+00'::timestamptz),
    ('__cfg:map-picks:mj', '2026-11-13 03:02:34.193+00'::timestamptz),
    ('__cfg:map-picks:mk', '2026-11-24 16:13:06.146+00'::timestamptz),
    ('__cfg:map-picks:ml', '2026-11-11 16:11:21.493+00'::timestamptz),
    ('__cfg:map-picks:mn', '2026-11-13 03:05:26.851+00'::timestamptz),
    ('__cfg:map-picks:mo', '2026-11-13 02:45:19.246+00'::timestamptz),
    ('__cfg:map-picks:mp', '2026-11-13 03:00:18.378+00'::timestamptz),
    ('__cfg:map-picks:mpd', '2026-11-13 03:07:07.111+00'::timestamptz),
    ('__cfg:map-picks:mq', '2026-11-13 03:03:02.54+00'::timestamptz),
    ('__cfg:map-picks:mr', '2026-11-13 02:36:35.809+00'::timestamptz),
    ('__cfg:map-picks:ms', '2026-11-13 03:04:02.272+00'::timestamptz),
    ('__cfg:map-picks:mt', '2026-11-13 02:37:22.845+00'::timestamptz),
    ('__cfg:map-picks:mu', '2026-11-13 02:21:59.623+00'::timestamptz),
    ('__cfg:map-picks:mv', '2026-11-13 03:04:31.381+00'::timestamptz),
    ('__cfg:map-picks:mw', '2026-11-10 15:44:17.828+00'::timestamptz),
    ('__cfg:map-picks:mx', '2026-11-13 02:57:20.228+00'::timestamptz),
    ('__cfg:map-picks:my', '2026-11-13 03:05:42.31+00'::timestamptz),
    ('__cfg:map-picks:mz', '2026-11-13 03:02:14.283+00'::timestamptz);

insert into public.card_overrides_backup_20261201_maporder1a
  select o.* from public.card_overrides o join maporder1a_rows f on f.id = o.id;

-- layouts, node edits (not m2) and picks
update public.card_overrides o
   set deleted_snapshot = o.data, data = null, deleted = true, updated_at = now()
  from maporder1a_rows f
 where o.id = f.id and o.updated_at = f.folded_at and o.deleted = false and o.id <> '__cfg:map-nodes:m2';

-- Sunken Hollow (m2): Oxbow folded; 4-2 / 4-5 go to the file's re-tuned decks (see above)
update public.card_overrides o
   set deleted_snapshot = o.data, data = null, deleted = true, updated_at = now()
  from maporder1a_rows f
 where o.id = f.id and o.updated_at = f.folded_at and o.deleted = false and o.id = '__cfg:map-nodes:m2';

-- expect cleared = 89, still_live = 0, backed_up = 89; roll back if not (a row edited after the fold stays live: fold it first)
select (select count(*) from public.card_overrides o join maporder1a_rows f on f.id = o.id where o.deleted and o.data is null) as cleared,
       (select count(*) from public.card_overrides where id like '\_\_cfg:map-%' and deleted = false) as still_live,
       (select count(*) from public.card_overrides_backup_20261201_maporder1a) as backed_up;

commit;
