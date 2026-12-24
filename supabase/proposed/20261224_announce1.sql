-- PROPOSED, NOT RUN (package ANNOUNCE1, 2026-12-24; security review fixes ANNOUNCE1B, 2026-12-24). Apply only after the owner's "apply it" for
-- this file. Design: docs/design/announce1-2026-12-24.md. Local proof: supabase/proposed/announce1-check/ (throwaway Postgres, never the live project).
-- BEFORE APPLYING: the default word in section 1 (`w text := 'all'`) must match the owner's ANNOUNCE1-6 answer: a) 'all', b) 'friends', c) 'off'.
-- Purpose: "if someone unlocks something rare or upgrades the level of a rare card to the higher levels like 10 and above, it is 'announced'"
-- (owner 12-24 17:09, item 8a). Boards: "Announcements 6C" (round-3 canvas).
-- What it does:
--   1. profiles.announce: the player's "Announce me" switch ('all' | 'friends' | 'off'), updatable by its player (a column grant: anti-cheat tier 1
--      left players UPDATE on display_name, last_seen_at and updated_at only). Default: ANNOUNCE1-6 (YET), one word in section 1.
--   2. announcements: the news rows. Signed-in players (not guest sessions) read what the poster's switch allows; nobody inserts or updates directly.
--   3. announce_catalog: which cards (Rare or better, from canonical/cards.json, Easter eggs left out) and which Expedition leaders count. A copy of
--      canonical data for the server to check against; regenerated from cards.json when rarities change (the client package adds the tool).
--   4. announce_ledger: one key per player and event, kept, so the same event is never announced twice (the news rows go after 7 days).
--   5. announce_event(kind, ref, level): the only way in. SECURITY DEFINER. It checks the event against the player's SAVED data (the card row the
--      server stamped, the best copy's level, the progress blob), the switch, the ledger and the rate limit, then writes the row. The client names
--      an event; the server decides whether it is true.
--      Refused: guest sessions, a switch set to off, and players with a cheat_flags row in the last 7 days.
-- Writes no existing row. Adds one column to profiles (4 rows, filled with the default word). No realtime publication (clients poll, see the design).
-- Live schema read 2026-12-24 (read-only): profiles(id, display_name <= 40, ..., "leaderboard read" for all; authenticated: table SELECT, UPDATE only
-- on display_name / last_seen_at / updated_at, INSERT only on id / display_name / last_seen_at / updated_at), player_card_unlocks(profile_id, card_id,
-- level, unlocked_at set by guard_card_unlock_write on first insert, copies [{u, l, ...}]), player_progress(data: localStorage values as strings),
-- friendships(status pending | accepted | blocked, one row per pair), bump_gain_budget / cheat2_count (SECREV2 / CHEAT2 counters in gain_budgets),
-- cheat_flags(user_id, created_at; index user_id, created_at desc).
-- Safe to re-run (a re-run also picks up a changed default word). Rollback at the end (commented).

-- 1. The switch ------------------------------------------------------------------------------------------------------------------------------------
do $$
declare
  w text := 'all';   -- ANNOUNCE1-6: 'all' (a) | 'friends' (b) | 'off' (c). The only place the default is written; it also fills the existing rows.
begin
  if w not in ('all', 'friends', 'off') then raise exception 'ANNOUNCE1: the default must be all, friends or off'; end if;
  execute format('alter table public.profiles add column if not exists announce text not null default %L', w);
  execute format('alter table public.profiles alter column announce set default %L', w);
  if not exists (select 1 from pg_constraint where conname = 'profiles_announce_ok' and conrelid = 'public.profiles'::regclass) then
    alter table public.profiles add constraint profiles_announce_ok check (announce in ('all', 'friends', 'off'));
  end if;
end $$;
-- The player sets it through the existing "own profile write" policy (update profiles set announce = ... where id = auth.uid()); anti-cheat tier 1
-- (supabase/migrations/20261008_anticheat_tier1.sql) took table UPDATE away from players, so this column needs its own grant. Table SELECT stands.
grant update (announce) on public.profiles to authenticated;

-- 2. The news rows ---------------------------------------------------------------------------------------------------------------------------------
create table if not exists public.announcements (
  id bigint generated always as identity primary key,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('card_found', 'card_level', 'altart', 'leader')),
  ref text not null check (ref ~ '^[A-Za-z0-9_.:-]{1,80}$'),        -- card id, cosmetic id (card-skin:<card>-alt<n>) or leader id
  tier text not null check (char_length(tier) <= 20),               -- the card's rarity, 'alt' or 'leader' (from the server, never the client)
  level smallint check (level between 1 and 100),                   -- card_level only
  scope text not null check (scope in ('all', 'friends')),
  name text not null check (char_length(name) <= 40),               -- display_name when posted (profiles has it public already)
  avatar jsonb not null default '{}'::jsonb check (jsonb_typeof(avatar) = 'object' and pg_column_size(avatar) < 400),
  created_at timestamptz not null default now()
);
create index if not exists announcements_created on public.announcements (created_at desc);
create index if not exists announcements_profile_created on public.announcements (profile_id, created_at desc);
alter table public.announcements enable row level security;
revoke all on public.announcements from anon, authenticated;
grant select, delete on public.announcements to authenticated;

-- A block either way between the reader and a poster (friendships keeps one row per pair; the row the other player made is hidden from you by
-- RLS, so this reads it as the definer and returns only true / false).
create or replace function public.announce_blocked(p_other uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.friendships f
    where least(f.requester_id, f.addressee_id) = least(p_other, (select auth.uid()))
      and greatest(f.requester_id, f.addressee_id) = greatest(p_other, (select auth.uid()))
      and f.status = 'blocked')
$$;
revoke all on function public.announce_blocked(uuid) from public, anon;
grant execute on function public.announce_blocked(uuid) to authenticated;

drop policy if exists "announcements read" on public.announcements;
create policy "announcements read" on public.announcements for select to authenticated using (
  coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  and created_at > now() - interval '7 days'   -- the 7 days hold even between cleanups (ANNOUNCE1-4)
  and (
    profile_id = (select auth.uid())
    or (
      exists (select 1 from public.profiles p where p.id = announcements.profile_id and (
        (p.announce = 'all' and announcements.scope = 'all')
        or (p.announce in ('all', 'friends') and exists (select 1 from public.friendships f
              where least(f.requester_id, f.addressee_id) = least(announcements.profile_id, (select auth.uid()))
                and greatest(f.requester_id, f.addressee_id) = greatest(announcements.profile_id, (select auth.uid()))
                and f.status = 'accepted'))))
      and not public.announce_blocked(announcements.profile_id)   -- blocked either way: never shown
    )
  )
);
drop policy if exists "announcements delete own or admin" on public.announcements;
create policy "announcements delete own or admin" on public.announcements for delete to authenticated
  using (profile_id = (select auth.uid()) or (select public.is_app_admin()));
-- No insert / update policy: rows come only from announce_event below.

-- 3. What counts -----------------------------------------------------------------------------------------------------------------------------------
create table if not exists public.announce_catalog (
  kind text not null check (kind in ('card', 'leader')),
  ref text not null check (ref ~ '^[A-Za-z0-9_.:-]{1,80}$'),
  tier text not null check (char_length(tier) <= 20),
  need jsonb,                                                       -- leader: {"n": counter, "at": number} from canonical/expedition-progress.json
  primary key (kind, ref)
);
alter table public.announce_catalog enable row level security;
revoke all on public.announce_catalog from anon, authenticated;
-- No policy: server-only, refreshed by SQL (the inserts below, re-run from cards.json). The client knows rarities itself.

-- Leaders behind a real task (ANNOUNCE1-2): the free Wandering Traveller and Gold-throat Elder (one finished run) are left out.
insert into public.announce_catalog (kind, ref, tier, need) values
  ('leader', 'wolfsbane-alpha', 'leader', '{"n": "wins", "at": 12}'),
  ('leader', 'wandering-mage', 'leader', '{"n": "finished", "at": 8}'),
  ('leader', 'legate-of-rivergate', 'leader', '{"n": "bestWins", "at": 7}'),
  ('leader', 'yeti-chieftain', 'leader', '{"n": "clears", "at": 1}')
on conflict (kind, ref) do update set tier = excluded.tier, need = excluded.need;

-- Cards: Rare or better in canonical/cards.json at batch-1023e (2026-12-24); Easter eggs, test cards and the two cards no player can own
-- (straw-training-dummy, missingno: hidden, no source) left out: 293 rows (rare 194, veryrare 39, epic 21, superrare 12, legendary 10, heroic 6, mythic 5, unique 4, ancient 1, divine 1).
-- Replaced whole on every run, so a re-run from a newer cards.json drops cards that left the list.
delete from public.announce_catalog where kind = 'card';
insert into public.announce_catalog (kind, ref, tier) values
  ('card','adder-ambusher','rare'), ('card','alligator-gar','rare'), ('card','anaconda-coil','rare'), ('card','andean-hillstar','rare'), ('card','antler-skirmisher','rare'), ('card','arc-bat','rare'),
  ('card','arctic-fox-raider','rare'), ('card','armory','rare'), ('card','ash-cloud-condor','rare'), ('card','ashwing-ptarmigan','rare'), ('card','badger-berserker','rare'), ('card','barnacle-bulwark','rare'),
  ('card','barrel-cactus','rare'), ('card','battlement-heron','rare'), ('card','beluga','rare'), ('card','blizzard','rare'), ('card','blue-ringed-octopus','rare'), ('card','boar-rampager','rare'),
  ('card','bog-revenant','rare'), ('card','bramblewood-lynx','rare'), ('card','bramblewood-macaque','rare'), ('card','caddisfly-casemaker','rare'), ('card','cape-buffalo-bulwark','rare'), ('card','carrion-fly-swarm','rare'),
  ('card','cave-bat-swarm','rare'), ('card','colony','rare'), ('card','coral-current-eel','rare'), ('card','cottonmouth-matriarch','rare'), ('card','crowbar','rare'), ('card','dolphin-knight','rare'),
  ('card','dune-packrat','rare'), ('card','eagle-diver','rare'), ('card','eagle-owl-quartermaster','rare'), ('card','echo-matriarch','rare'), ('card','elder-tortoise','rare'), ('card','electric-catfish','rare'),
  ('card','ember-core','rare'), ('card','ember-jackal','rare'), ('card','ember-wisp','rare'), ('card','ent','rare'), ('card','fawn-scout','rare'), ('card','feral-tuskboar','rare'),
  ('card','fire-hawk','rare'), ('card','firetail-trickster','rare'), ('card','fishing-cat','rare'), ('card','ford-black-stork','rare'), ('card','ford-crane','rare'), ('card','fossa-ambusher','rare'),
  ('card','frostmoon-howler','rare'), ('card','full-moon','rare'), ('card','fumarole-ibex','rare'), ('card','gatling-hog','rare'), ('card','geode-scorpion','rare'), ('card','giant-cave-huntsman','rare'),
  ('card','giant-otter','rare'), ('card','giant-tube-worm','rare'), ('card','glass-changeling','rare'), ('card','glass-golem','rare'), ('card','glass-octopus','rare'), ('card','glasswing-butterfly','rare'),
  ('card','gloom-gibbon','rare'), ('card','gnawed-matriarch','rare'), ('card','goblin-shark','rare'), ('card','gold-throat-elder','rare'), ('card','golden-pheasant','rare'), ('card','goliath-birdeater','rare'),
  ('card','great-barracuda','rare'), ('card','greater-siren','rare'), ('card','green-backed-firecrown','rare'), ('card','greenland-shark','rare'), ('card','grotto-lobster','rare'), ('card','hagfish-silencer','rare'),
  ('card','heartwood-treant','rare'), ('card','heatwave','rare'), ('card','hedgehog-herbalist','rare'), ('card','hercules-beetle','rare'), ('card','heron-hag','rare'), ('card','howdah-archers','rare'),
  ('card','ice-crevasse-wolf','rare'), ('card','inland-taipan','rare'), ('card','ironback-gorilla','rare'), ('card','ironclaw-fiddler','rare'), ('card','irradiated-glow-wyrm','rare'), ('card','jaguar-stalker','rare'),
  ('card','kakapo','rare'), ('card','king-maker','rare'), ('card','legate-of-rivergate','rare'), ('card','leopard-seal','rare'), ('card','lichen-tortoise','rare'), ('card','long-billed-starthroat','rare'),
  ('card','lunar-howler','rare'), ('card','lurking-dread','rare'), ('card','magma-vent','rare'), ('card','magnet','rare'), ('card','malachite-golem','rare'), ('card','mallard-halberdier','rare'),
  ('card','mallard-marauder','rare'), ('card','man-o-war','rare'), ('card','mangrove-kingfisher','rare'), ('card','mangrove-manatee','rare'), ('card','mantis-shrimp','rare'), ('card','marching-elephant','rare'),
  ('card','margay','rare'), ('card','miasma','rare'), ('card','mirror-moth','rare'), ('card','mirrorhide-mutant','rare'), ('card','monarch-wingblade','rare'), ('card','moonlit-assassin-bug','rare'),
  ('card','naked-mole-rat-digger','rare'), ('card','nautiloid','rare'), ('card','oarfish','rare'), ('card','obsidian-lich','rare'), ('card','obsidian-scorpion','rare'), ('card','old-snapjaw','rare'),
  ('card','opah','rare'), ('card','otter-centurion','rare'), ('card','otter-scout','rare'), ('card','owl-fletcher','rare'), ('card','owl-scholar','rare'), ('card','pall-wraith','rare'),
  ('card','pangolin-roller','rare'), ('card','petrified-tree','rare'), ('card','phoenix-mushrooms','rare'), ('card','pike-lancer','rare'), ('card','pine-marten','rare'), ('card','pit-glutton','rare'),
  ('card','pond-paddler','rare'), ('card','praying-mantis-striker','rare'), ('card','puppeteer-imp','rare'), ('card','quill-thorn-boar','rare'), ('card','quill-volley','rare'), ('card','quillguard','rare'),
  ('card','raccoon-bandit','rare'), ('card','rafflesia','rare'), ('card','raven-scout','rare'), ('card','ravenous-wolverine','rare'), ('card','rimefire-salamander','rare'), ('card','rinkhals-spitter','rare'),
  ('card','river-warden','rare'), ('card','rivergate-sapper','rare'), ('card','riverstone-slinger','rare'), ('card','royal-flush-sea-slug','rare'), ('card','ruby-throat-duelist','rare'), ('card','secretary-bird-stomper','rare'),
  ('card','selkie-wavebinder','rare'), ('card','sergeant-bramblefox','rare'), ('card','shepherds-bark','rare'), ('card','shieldbearer-hound','rare'), ('card','shoebill','rare'), ('card','siege-hammer','rare'),
  ('card','smoke-screen','rare'), ('card','spitting-cobra','rare'), ('card','squires-mount','rare'), ('card','stag-beetle','rare'), ('card','stoat-cutthroat','rare'), ('card','storm-heron','rare'),
  ('card','strange-materia','rare'), ('card','strangler-vine','rare'), ('card','sunfeather-plume','rare'), ('card','sunspire-envoy','rare'), ('card','supernova-jelly','rare'), ('card','swarm-matriarch','rare'),
  ('card','swordbill-challenger','rare'), ('card','swordfish-spearman','rare'), ('card','taiga-lynx','rare'), ('card','tardigrade','rare'), ('card','tempering-stone','rare'), ('card','testudo-tortoise','rare'),
  ('card','the-unremembered','rare'), ('card','thornvine-lasher','rare'), ('card','tide-spirit','rare'), ('card','tithe-taker','rare'), ('card','truce-heron','rare'), ('card','tsetse-drainer','rare'),
  ('card','tunnel-ant','rare'), ('card','tusked-vanguard','rare'), ('card','two-headed-calf','rare'), ('card','vampire-bat','rare'), ('card','vampire-squid','rare'), ('card','vigil-owl','rare'),
  ('card','voltaic-eel','rare'), ('card','wandering-mage','rare'), ('card','wandering-traveller','rare'), ('card','war-hound','rare'), ('card','warren-scout','rare'), ('card','weathervane-swift','rare'),
  ('card','werebadger','rare'), ('card','weredog','rare'), ('card','whale-shark','rare'), ('card','wolf-pack-runner','rare'), ('card','wolf-spider-mother','rare'), ('card','wound-reaver','rare'),
  ('card','yellow-bellied-sea-snake','rare'), ('card','yeti-snarer','rare'), ('card','beetle-battering-ram','veryrare'), ('card','bowhead-whale','veryrare'), ('card','caldera-snow-leopard','veryrare'), ('card','colossal-squid','veryrare'),
  ('card','dhole-matriarch','veryrare'), ('card','dust-devil-kestrel','veryrare'), ('card','ember-revenant','veryrare'), ('card','ford-giant-salamander','veryrare'), ('card','ford-wels-catfish','veryrare'), ('card','ibex-rockcaller','veryrare'),
  ('card','inkcoat-jaguar','veryrare'), ('card','kamchatka-bear','veryrare'), ('card','lone-grey-wolf','veryrare'), ('card','magma-salamander','veryrare'), ('card','migration-leader','veryrare'), ('card','nautilus-drifter','veryrare'),
  ('card','optio-of-the-ford','veryrare'), ('card','polar-bear','veryrare'), ('card','pride-queen','veryrare'), ('card','quicksand-queen','veryrare'), ('card','reef-admiral','veryrare'), ('card','reefback-turtle','veryrare'),
  ('card','rivergate-bulwark','veryrare'), ('card','rivergate-quartermaster','veryrare'), ('card','savanna-cheetah','veryrare'), ('card','shimmerwing-stag','veryrare'), ('card','siege-rhino','veryrare'), ('card','snow-leopard','veryrare'),
  ('card','sunspire-choirmother','veryrare'), ('card','sunspire-chorister','veryrare'), ('card','sunspire-skyguide','veryrare'), ('card','takin','veryrare'), ('card','talon-archer','veryrare'), ('card','trapdoor-spider','veryrare'),
  ('card','ur-elk','veryrare'), ('card','walrus-icebreaker','veryrare'), ('card','wolfsbane-alpha','veryrare'), ('card','woodland-brawler','veryrare'), ('card','yeti-chieftain','veryrare'), ('card','cobalt-talon-captain','superrare'),
  ('card','echidna-quillshot','superrare'), ('card','fire-drake-hatchling','superrare'), ('card','gilded-swan-knight','superrare'), ('card','lyrebird-mimic','superrare'), ('card','ossuary-lammergeier','superrare'), ('card','otter-royal-guard','superrare'),
  ('card','prefect-of-rivergate','superrare'), ('card','snow-owl-sentinel','superrare'), ('card','sunfeather-viceroy','superrare'), ('card','the-contradiction','superrare'), ('card','war-elephant','superrare'), ('card','bumblebee-queen','epic'),
  ('card','coelacanth','epic'), ('card','crimson-wing-duelmaster','epic'), ('card','gloomcanopy-harpy','epic'), ('card','goliath-tentacle','epic'), ('card','grave-call','epic'), ('card','ice-fish','epic'),
  ('card','iron-warden','epic'), ('card','ironmaw-warwolf','epic'), ('card','irradiated-couatl','epic'), ('card','magnate-duck','epic'), ('card','marshal-of-rivergate','epic'), ('card','marshal-tuskwell','epic'),
  ('card','rimeheart-colossus','epic'), ('card','rivergate-admiral','epic'), ('card','salamander-pyromancer','epic'), ('card','sperm-whale-elder','epic'), ('card','sunspire-high-cantor','epic'), ('card','the-sixfold','epic'),
  ('card','thunder-lizard','epic'), ('card','triumvirate','epic'), ('card','caldera-wyrm','heroic'), ('card','mother-carrier','heroic'), ('card','rivergate-consul','heroic'), ('card','rivergate-tribune','heroic'),
  ('card','sunspire-sky-sovereign','heroic'), ('card','thistle-baron','heroic'), ('card','ashmantle-fiend','unique'), ('card','imperator-of-rivergate','unique'), ('card','sunfeather-matriarch','unique'), ('card','the-bushmaster','unique'),
  ('card','blue-dragon','legendary'), ('card','cathedral-eagle','legendary'), ('card','dragon-scale','legendary'), ('card','dragonscale-mail','legendary'), ('card','egg-red-dragon','legendary'), ('card','fathom-leviathan','legendary'),
  ('card','goliath-broodmother','legendary'), ('card','grovebearer-dragon-turtle','legendary'), ('card','old-willow-of-the-ford','legendary'), ('card','starfall-owl','legendary'), ('card','green-dragon','mythic'), ('card','griffin','mythic'),
  ('card','red-dragon','mythic'), ('card','sphinx','mythic'), ('card','unicorn','mythic'), ('card','black-dragon','ancient'), ('card','white-dragon','divine')
on conflict (kind, ref) do update set tier = excluded.tier;

-- 4. Once per event, for good ----------------------------------------------------------------------------------------------------------------------
create table if not exists public.announce_ledger (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  ckey text not null check (char_length(ckey) <= 120),              -- 'found:<card>', 'level:<card>:<level>', 'altart:<id>', 'leader:<id>'
  at timestamptz not null default now(),
  primary key (profile_id, ckey)
);
alter table public.announce_ledger enable row level security;
revoke all on public.announce_ledger from anon, authenticated;
-- No policy: only announce_event (and the service role) touches it.

-- 5. The only way in -------------------------------------------------------------------------------------------------------------------------------
-- Returns {ok: true, id, scope} or {ok: false, reason}: sign_in | off | unknown | not_yet (the save does not show it yet: try after the next save)
-- | old (found more than 2 days ago, or brought by the first sync) | dup (announced before) | rate (3 a day used) | held (a cheat flag in the
-- last 7 days). Never raises for these.
create or replace function public.announce_event(p_kind text, p_ref text, p_level integer default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_me uuid := (select auth.uid());
  v_pref text; v_name text;
  v_cat public.announce_catalog;
  v_row public.player_card_unlocks;
  v_prog jsonb; v_save jsonb; v_av jsonb; v_avatar jsonb := '{}'::jsonb;
  v_best integer; v_key text; v_tier text; v_scope text; v_id bigint; v_have text;
  v_level integer := null;
begin
  if v_me is null or coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) then
    return jsonb_build_object('ok', false, 'reason', 'sign_in');
  end if;
  if p_kind is null or p_kind not in ('card_found', 'card_level', 'altart', 'leader') or p_ref is null or p_ref !~ '^[A-Za-z0-9_.:-]{1,80}$' then
    return jsonb_build_object('ok', false, 'reason', 'unknown');
  end if;
  select p.announce, p.display_name into v_pref, v_name from public.profiles p where p.id = v_me;
  if not found then return jsonb_build_object('ok', false, 'reason', 'sign_in'); end if;
  if v_pref = 'off' then return jsonb_build_object('ok', false, 'reason', 'off'); end if;
  -- A player with a cheat flag (client or server) in the last 7 days posts nothing (ANNOUNCE1B, security review).
  if exists (select 1 from public.cheat_flags f where f.user_id = v_me and f.created_at > now() - interval '7 days') then
    return jsonb_build_object('ok', false, 'reason', 'held');
  end if;
  select pp.data into v_prog from public.player_progress pp where pp.profile_id = v_me;

  if p_kind in ('card_found', 'card_level') then
    select * into v_cat from public.announce_catalog c where c.kind = 'card' and c.ref = p_ref;
    if not found then return jsonb_build_object('ok', false, 'reason', 'unknown'); end if;
    select * into v_row from public.player_card_unlocks u where u.profile_id = v_me and u.card_id = p_ref;
    if not found then return jsonb_build_object('ok', false, 'reason', 'not_yet'); end if;
    if p_kind = 'card_found' then
      -- New to the collection: guard_card_unlock_write stamps unlocked_at with the server's clock on the card's first save (an upsert keeps it).
      -- In the last 2 days, and not part of the account's first sync (a guest's whole collection arriving at sign-up has no older row).
      if v_row.unlocked_at < now() - interval '2 days'
         or not exists (select 1 from public.player_card_unlocks u where u.profile_id = v_me and u.unlocked_at < v_row.unlocked_at - interval '1 minute') then
        return jsonb_build_object('ok', false, 'reason', 'old');
      end if;
      v_key := 'found:' || p_ref;
    else
      -- Level 10 (the top level) and 11 (Limit Break) only: the game has no higher card level today (add a value here when it does).
      -- The best copy's saved level must reach it.
      if p_level is null or p_level not in (10, 11) then return jsonb_build_object('ok', false, 'reason', 'unknown'); end if;
      select greatest(coalesce(v_row.level, 0), coalesce(max(case when coalesce(e ->> 'l', '') ~ '^[0-9]{1,2}$' then (e ->> 'l')::integer end), 0))
        into v_best
        from jsonb_array_elements(case when jsonb_typeof(v_row.copies) = 'array' then v_row.copies else '[]'::jsonb end) e;
      if coalesce(v_best, 0) < p_level then return jsonb_build_object('ok', false, 'reason', 'not_yet'); end if;
      v_level := p_level;
      v_key := 'level:' || p_ref || ':' || p_level;
    end if;
    v_tier := v_cat.tier;
  elsif p_kind = 'altart' then
    -- An alt art is a card-skin cosmetic named card-skin:<card>-alt<n> (ALTART1-1), owned in the synced cosmetics save.
    if p_ref !~ '^card-skin:[a-z0-9-]{1,60}-alt[0-9]{1,2}$' then return jsonb_build_object('ok', false, 'reason', 'unknown'); end if;
    begin v_save := (v_prog ->> 'bramblewood_cosmetics')::jsonb; exception when others then v_save := null; end;
    if v_save is null or jsonb_typeof(v_save -> 'owned') is distinct from 'object' or not ((v_save -> 'owned') ? p_ref) then
      return jsonb_build_object('ok', false, 'reason', 'not_yet');
    end if;
    v_key := 'altart:' || p_ref; v_tier := 'alt';
  else
    -- An Expedition leader: its task counter in the synced Expedition progress save (EXPUNLOCK1's bramblewood_exprogress_v1) reaches the need.
    select * into v_cat from public.announce_catalog c where c.kind = 'leader' and c.ref = p_ref;
    if not found then return jsonb_build_object('ok', false, 'reason', 'unknown'); end if;
    begin v_save := (v_prog ->> 'bramblewood_exprogress_v1')::jsonb; exception when others then v_save := null; end;
    v_have := case when jsonb_typeof(v_save) = 'object' then v_save -> 'n' ->> (v_cat.need ->> 'n') end;
    if v_have is null or v_have !~ '^[0-9]{1,9}(\.[0-9]+)?$' or v_have::numeric < (v_cat.need ->> 'at')::numeric then
      return jsonb_build_object('ok', false, 'reason', 'not_yet');
    end if;
    v_key := 'leader:' || p_ref; v_tier := 'leader';
  end if;

  if exists (select 1 from public.announce_ledger l where l.profile_id = v_me and l.ckey = v_key) then
    return jsonb_build_object('ok', false, 'reason', 'dup');
  end if;
  -- 3 announcements a day per player (ANNOUNCE1-3). A refused bump is undone with its block, so it costs nothing.
  begin
    perform public.bump_gain_budget(v_me::text, 'announce_day', 3, interval '1 day', 1);
  exception when sqlstate 'P0001' then
    return jsonb_build_object('ok', false, 'reason', 'rate');
  end;
  insert into public.announce_ledger (profile_id, ckey) values (v_me, v_key) on conflict do nothing;
  if not found then return jsonb_build_object('ok', false, 'reason', 'dup'); end if;

  -- Over 240 an hour for everyone together, a new row goes to friends only (cheat2_count counts without refusing).
  v_scope := v_pref;
  if v_scope = 'all' and public.cheat2_count('all', 'announce_all', interval '1 hour', 1) > 240 then v_scope := 'friends'; end if;

  -- The avatar from the synced save: preset ids only.
  begin v_av := (v_prog ->> 'bramblewood_avatar')::jsonb; exception when others then v_av := null; end;
  if jsonb_typeof(v_av) = 'object' then
    v_avatar := jsonb_strip_nulls(jsonb_build_object(
      'character', case when v_av ->> 'character' ~ '^[a-z0-9-]{1,24}$' then v_av ->> 'character' end,
      'color', case when v_av ->> 'color' ~ '^[a-z0-9-]{1,24}$' then v_av ->> 'color' end,
      'title', case when v_av ->> 'title' ~ '^[a-z0-9-]{1,24}$' then v_av ->> 'title' end));
  end if;

  -- The name as posted: control, bidi-override and zero-width characters taken out (a name can't flip or hide the line around it), trimmed,
  -- 40 characters at most. The client still escapes it and isolates it (<bdi>); a word filter is NAME1.
  v_name := btrim(regexp_replace(coalesce(v_name, ''), '[\x01-\x1F\x7F-\x9F\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]', '', 'g'));
  v_name := left(coalesce(nullif(v_name, ''), 'Woodland Warrior'), 40);
  insert into public.announcements (profile_id, kind, ref, tier, level, scope, name, avatar)
    values (v_me, p_kind, p_ref, v_tier, v_level, v_scope, v_name, v_avatar)
    returning id into v_id;
  -- Keep 7 days (ANNOUNCE1-4). No pg_cron on this project: each new row clears the old ones (the created_at index makes it cheap; the read
  -- policy hides them in between), and this feature's rate counters over 2 days old.
  delete from public.announcements a where a.created_at < now() - interval '7 days';
  delete from public.gain_budgets g where g.bucket in ('announce_day', 'announce_all') and g.window_start < now() - interval '2 days';
  return jsonb_build_object('ok', true, 'id', v_id, 'scope', v_scope);
end $$;
revoke all on function public.announce_event(text, text, integer) from public, anon;
grant execute on function public.announce_event(text, text, integer) to authenticated;

-- Read-back after apply (read-only):
--   select relrowsecurity from pg_class where oid in ('public.announcements'::regclass, 'public.announce_catalog'::regclass, 'public.announce_ledger'::regclass);
--   select count(*) from public.announce_catalog;                      -- 297 (293 cards, 4 leaders)
--   select has_column_privilege('authenticated', 'public.profiles', 'announce', 'update'),
--          has_table_privilege('authenticated', 'public.profiles', 'update');                   -- true, false
--   select has_function_privilege('anon', 'public.announce_blocked(uuid)', 'execute');          -- false
--   select policyname, cmd from pg_policies where tablename = 'announcements';                       -- read, delete own or admin
--   select has_table_privilege('anon', 'public.announcements', 'select'), has_table_privilege('authenticated', 'public.announcements', 'insert'),
--          has_function_privilege('anon', 'public.announce_event(text, text, integer)', 'execute');   -- false, false, false
--   select column_default from information_schema.columns where table_name = 'profiles' and column_name = 'announce';   -- the ANNOUNCE1-6 word
-- Proved on a throwaway local Postgres 16 with the live definitions mocked, anti-cheat tier 1 grants included (2026-12-24, not the live
-- project): supabase/proposed/announce1-check/check_local.sh: applied twice, 53 checks as expected (found / dup / old / first sync / Level 10
-- not_yet then ok / Level 12 and 15 refused / alt art / leader / rate on the 4th / unownable card / guest / direct insert and update refused /
-- the player's own switch update allowed, rating still refused / friend, stranger, blocked either way, guest reads / switch friends and off /
-- cheat flag 1 day old holds, 8 days old does not / name stripped of control, bidi and zero-width characters, empty name falls back / global
-- cap to friends / 8-day-old row hidden then cleared / old counters cleared, others kept), a re-run with another default word changes the
-- default and keeps players' choices, a bad word stops the run, rollback leaves nothing.
-- Then the advisors (security, performance).

-- Rollback:
--   drop function if exists public.announce_event(text, text, integer);
--   drop table if exists public.announcements; drop function if exists public.announce_blocked(uuid);
--   drop table if exists public.announce_ledger; drop table if exists public.announce_catalog;
--   alter table public.profiles drop constraint if exists profiles_announce_ok; alter table public.profiles drop column if exists announce;   -- its grant goes with it
--   delete from public.gain_budgets where bucket in ('announce_day', 'announce_all');
