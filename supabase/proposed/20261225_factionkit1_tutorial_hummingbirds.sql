-- 2026-12-25 (FACTIONKIT1, decision FACTIONKIT1-1): the Hummingbirds' three Base slots in the starting deck take their flying Base cards
-- (Crimson Wing Duelist Cadet, Cobalt Talon Skirmisher, Violet Vane Fletcher; was Mosswing, Crimson Recruit, Cobalt Fledgling), as
-- TUTORIAL_CFG_DEFAULT.starterHummingbirds in arena_app.js now reads. The live '__cfg:tutorial' row's cfg wins over the code default, so
-- until this runs live players keep the old slots. APPLIED 2026-12-30 11:49 SGT with the owner's yes (2026-12-25 23:41: "Sure to your humminbirds query"); checked: only starterHummingbirds changed.
-- Pre-check (read-only): select data->'cfg'->'starterHummingbirds' from public.card_overrides where id = '__cfg:tutorial';
--   expected {"mosswing-laborer": 1, "crimson-wing-recruit": 2, "cobalt-talon-fledgling": 2} (the code default before FACTIONKIT1).
-- Rollback: update public.card_overrides o set data = b.data, updated_at = b.updated_at
--           from public.card_overrides_backup_factionkit1_20261225 b where o.id = b.id;
begin;

create table if not exists public.card_overrides_backup_factionkit1_20261225 as select * from public.card_overrides where false;
alter table public.card_overrides_backup_factionkit1_20261225 enable row level security;
revoke all on public.card_overrides_backup_factionkit1_20261225 from anon, authenticated;
insert into public.card_overrides_backup_factionkit1_20261225
  select * from public.card_overrides o
   where o.id = '__cfg:tutorial'
     and not exists (select 1 from public.card_overrides_backup_factionkit1_20261225 b where b.id = o.id);

update public.card_overrides
set data = jsonb_set(data, '{cfg,starterHummingbirds}', '{"crimson-wing-duelist-cadet": 1, "cobalt-talon-skirmisher": 1, "violet-vane-fletcher": 1}'::jsonb),
    updated_at = now()
where id = '__cfg:tutorial' and data->'cfg'->'starterHummingbirds' ? 'mosswing-laborer';

commit;
