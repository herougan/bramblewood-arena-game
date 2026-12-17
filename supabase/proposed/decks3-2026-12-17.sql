-- DECKS3 (2026-12-17, package LEAD1; owner 12-17 08:22: "also pick brambles in the mix. So total of 12 optimised decks (replacing my 10) w/ cards
-- i have, brambles i have, all at equivalent to level 6."): his 10 "Claude N" decks (DECKS1, applied 12-15) are replaced by 12 new ones, each
-- with its own leader (at most 3 decks a leader, PHIL1-3) and bramble (at most 3 a bramble). His own decks (Deck 1 x6, Deck 2, Ant Deck,
-- Deck 6) are not touched: only rows named as DECKS1 named them are backed up and deleted. Player data: waits for the owner's "apply it".
-- Record: decks3-2026-12-17.md beside this file. Measures: /home/claude/lead1/decks3.json and state/ (outside the repo).
-- Runs twice with no change the second time: the backup is taken only while the table holds none of his rows; the delete takes only backed-up
-- ids; an insert skips a name already on his profile.
-- Rollback: delete from public.player_decks where profile_id = 'c353ef78-3f33-41d5-a0a3-8a8c931addab'::uuid and name like 'Claude % · %'
--             and id not in (select id from public.player_decks_backup_decks3_20261217);
--           insert into public.player_decks select * from public.player_decks_backup_decks3_20261217 b where not exists (select 1 from public.player_decks p where p.id = b.id);
begin;

-- 1. backup: his 10 DECKS1 rows as they are now (first run only)
create table if not exists public.player_decks_backup_decks3_20261217 as select * from public.player_decks where false;
alter table public.player_decks_backup_decks3_20261217 enable row level security;
revoke all on public.player_decks_backup_decks3_20261217 from anon, authenticated;
insert into public.player_decks_backup_decks3_20261217
  select * from public.player_decks p
   where p.profile_id = 'c353ef78-3f33-41d5-a0a3-8a8c931addab'::uuid
     and p.name in ('Claude 1 · Open Skies', 'Claude 2 · Cave Crawlers', 'Claude 3 · Frost Line', 'Claude 4 · Fang and Claw', 'Claude 5 · Rainforest Canopy', 'Claude 6 · Artillery', 'Claude 7 · Otter Legion', 'Claude 8 · Venom', 'Claude 9 · Deep Ocean', 'Claude 10 · Ember and Ash')
     and not exists (select 1 from public.player_decks_backup_decks3_20261217 b where b.profile_id = 'c353ef78-3f33-41d5-a0a3-8a8c931addab'::uuid);
-- expect: INSERT 0 10 (first run), INSERT 0 0 after

-- 2. delete the backed-up rows
delete from public.player_decks d using public.player_decks_backup_decks3_20261217 b where d.id = b.id;
-- expect: DELETE 10 (first run), DELETE 0 after

-- 3. the 12 new decks (counts = card id: copies, 20 cards, the leader not in them)
insert into public.player_decks (profile_id, name, character_id, leader_id, counts)
select 'c353ef78-3f33-41d5-a0a3-8a8c931addab'::uuid, v.name, v.character_id, v.leader_id, v.counts::jsonb
from (values
  ('Claude 1 · Desert Pack', 'hidden-nest', 'sunspire-sky-sovereign', '{"dune-packrat": 3, "roadrunner-courier": 3, "barrel-cactus": 2, "dust-devil-kestrel": 2, "glasswing-moth": 2, "quicksand-queen": 2, "thorny-devil": 2, "ammonite-fossil": 1, "caustic-scorpion": 1, "dune-jackal-scout": 1, "meerkat-burrower": 1}'),
  ('Claude 2 · Artillery', 'hidden-nest', 'sunspire-sky-sovereign', '{"crown-of-thorns-star": 2, "howdah-archers": 2, "ice-petrel": 2, "spitting-spider": 2, "ashwing-ptarmigan": 1, "battlement-heron": 1, "eagle-owl-quartermaster": 1, "lodge-engineer": 1, "long-billed-starthroat": 1, "magma-salamander": 1, "magma-wraith": 1, "otter-centurion": 1, "river-mink": 1, "snow-ermine": 1, "talon-archer": 1, "whip-spider": 1}'),
  ('Claude 3 · Open Skies', 'lantern-warren', 'gold-throat-elder', '{"cave-bat-swarm": 2, "voidfeather-scout": 2, "anhinga-spearbird": 1, "burrowing-owl": 1, "cobalt-talon-skirmisher": 1, "eagle-sharpshooter": 1, "echo-matriarch": 1, "gale-swift": 1, "glintsnatch-magpie": 1, "honeyjoe-brewer": 1, "hush-wing-spy": 1, "lantern-bearer": 1, "long-billed-starthroat": 1, "owl-fletcher": 1, "static-bat": 1, "swordbill-challenger": 1, "tax-collector-teal": 1, "vampire-bat": 1}'),
  ('Claude 4 · Cave Crawlers', 'logjam', 'thistle-baron', '{"glasswing-butterfly": 2, "apollo-butterfly": 1, "ash-moth": 1, "baby-bat": 1, "bee-drone": 1, "beetle-grunt": 1, "blind-cave-fish": 1, "caddisfly-casemaker": 1, "cave-centipede": 1, "cave-swiftlet": 1, "ember-centipede": 1, "fruit-bat": 1, "fungus-gnat-cloud": 1, "prospector-mole": 1, "pumice-beetle": 1, "sulfur-cinder-moth": 1, "tardigrade": 1, "vampire-bat-nurse": 1, "voltwing-bat": 1}'),
  ('Claude 5 · Otter Legion', 'ballista-keep', 'thistle-baron', '{"lodge-engineer": 2, "badger-lumberjack": 1, "badger-trench-digger": 1, "birdlime-dauber": 1, "caddisfly-casemaker": 1, "fen-mink": 1, "mist-net-otter": 1, "otter-centurion": 1, "otter-ferryman": 1, "otter-flag-bearer": 1, "otter-lantern-bearer": 1, "otter-royal-guard": 1, "otter-scout": 1, "ravenous-wolverine": 1, "river-mink": 1, "rivergate-drummer": 1, "shellwright-apprentice": 1, "sunbittern-strider": 1, "sworn-shieldbearer": 1}'),
  ('Claude 6 · Fang and Claw', 'ballista-keep', 'old-willow-of-the-ford', '{"feral-tomcat": 3, "dust-hyena": 2, "ember-jackal": 2, "frost-thistle-lynx": 2, "grave-grin-hyena": 2, "savanna-cheetah": 2, "alley-cat": 1, "arctic-fox-raider": 1, "caldera-snow-leopard": 1, "fishing-cat": 1, "pride-queen": 1, "sand-cat": 1, "shepherds-bark": 1}'),
  ('Claude 7 · Ember and Ash', 'herb-refinery', 'wandering-mage', '{"cinder-imp": 2, "dread-bell": 2, "ember-jackal": 2, "ash-cloud-condor": 1, "ash-moth": 1, "ashwing-ptarmigan": 1, "ember-centipede": 1, "firefly-swarm": 1, "magma-wraith": 1, "obsidian-scorpion": 1, "ossuary-lammergeier": 1, "pit-glutton": 1, "puppeteer-imp": 1, "rimefire-salamander": 1, "sulfur-vent-crab": 1, "the-contradiction": 1, "tide-spirit": 1}'),
  ('Claude 8 · Venom', 'ballista-keep', 'legate-of-rivergate', '{"bolas-spider": 2, "ford-polecat": 2, "glimmer-spider": 2, "hummingbird-needler": 2, "alley-cat": 1, "antlion-pit": 1, "ash-moth": 1, "bogfire-newt": 1, "cave-pseudoscorpion": 1, "grave-grin-hyena": 1, "lions-mane-jelly": 1, "mosquito-cloud": 1, "obsidian-scorpion": 1, "platypus-spur": 1, "vampire-squid": 1, "wound-reaver": 1}'),
  ('Claude 9 · Frost Line', 'trojan-horse', 'old-willow-of-the-ford', '{"alpine-marmot": 2, "lemming-swarm": 2, "snowshoe-hare": 2, "alpine-swift": 1, "arctic-tern": 1, "ashwing-ptarmigan": 1, "bearded-seal": 1, "fumarole-ibex": 1, "gale-swift": 1, "ibex-rockcaller": 1, "krill-swarm": 1, "mirrorhide-mutant": 1, "mountain-goat-climber": 1, "rimefire-salamander": 1, "rockslide-ram": 1, "snow-owl-sentinel": 1, "stonedrop-vulture": 1}'),
  ('Claude 10 · Heavy Hooves', 'ashen-bastion', 'sunspire-sky-sovereign', '{"mountain-goat-climber": 3, "pack-mule": 3, "plains-zebra": 3, "rockslide-ram": 2, "tusked-vanguard": 2, "ur-elk": 2, "bramblewood-bonebreaker": 1, "marching-elephant": 1, "musk-ox-matriarch": 1, "siege-rhino": 1, "woodland-brawler": 1}'),
  ('Claude 11 · Reef Tide', 'wolfsbane-lodge', 'thistle-baron', '{"sulfur-vent-crab": 4, "giant-clam": 3, "moon-jelly": 3, "blue-ringed-octopus": 2, "barnacle-fortress": 1, "crown-of-thorns-star": 1, "ghost-crayfish": 1, "moonshell-snail": 1, "moray-ambusher": 1, "royal-flush-sea-slug": 1, "sea-hare": 1, "yellow-bellied-sea-snake": 1}'),
  ('Claude 12 · Rainforest Canopy', 'trojan-horse', 'old-willow-of-the-ford', '{"bramblewood-macaque": 2, "bullet-ant-sentry": 2, "howdah-archers": 2, "leafcutter-gardener": 2, "spectral-tarsier": 2, "fruit-bat": 1, "hercules-beetle": 1, "hooded-pitohui": 1, "ironback-gorilla": 1, "jaguar-stalker": 1, "leaf-chameleon": 1, "marula-monkey": 1, "night-monkey-lookout": 1, "rafflesia": 1, "toucan-courier": 1}')
) as v(name, character_id, leader_id, counts)
where not exists (select 1 from public.player_decks p where p.profile_id = 'c353ef78-3f33-41d5-a0a3-8a8c931addab'::uuid and p.name = v.name);
-- expect: INSERT 0 12 (first run), INSERT 0 0 after

-- check: 12 rows named 'Claude N · ...', 20 cards each
select name, leader_id, character_id, (select sum(value::int) from jsonb_each_text(counts)) as cards from public.player_decks
 where profile_id = 'c353ef78-3f33-41d5-a0a3-8a8c931addab'::uuid and name like 'Claude %' order by name;
commit;
