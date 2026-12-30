-- 2026-12-30 (ART33, after RELEASE1230): River Dolphin's live row. It equals canonical/cards.json but for the old picture's address and the
-- owner's 12-29 art rejection ("Art doesnt look good. Doesnt feel ecologically looking also - too ai sloppy"); the new picture is live since tonight.
-- An empty patch, NOT deleted = true (that removes the card). Only if nobody edited the row since 2026-12-29 03:58:35.
-- Standing permission: clears, folds and flags (owner 2026-12-05). APPLIED 2026-12-30 by Claude; result below.
create table if not exists public.card_overrides_backup_20261230 as select * from public.card_overrides where id = 'river-dolphin';
alter table public.card_overrides_backup_20261230 enable row level security;
revoke all on public.card_overrides_backup_20261230 from anon, authenticated;
update public.card_overrides set deleted_snapshot = data, data = '{"__patch": true}'::jsonb, deleted = false, updated_at = now()
 where id = 'river-dolphin' and updated_at < '2026-12-29 03:59:00+00' and exists (select 1 from public.card_overrides_backup_20261230 where id = 'river-dolphin');
-- Result 2026-12-30 21:25: 1 row backed up, 1 row now {"__patch": true}, deleted = false.
