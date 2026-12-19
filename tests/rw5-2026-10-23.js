#!/usr/bin/env node
// Package RW5 (2026-10-23, owner notes 19:27 items 10, 11, 13, 14, 15, 16, 18 and the 19:36 addendum; PP-1..3 defaults):
//   1. packs by map: every live basic-pack card has a map and the tier of the map where it is first found (Pack 1 Maps 0-6, 2 7-13, 3 14-20,
//      4 after; a side map from the map that unlocks it), no volcanic card in Pack 1, the three packs read pools 1 / 2 / 3, the data
//      mistakes HUB3 listed are fixed (the hub's JSON marks them), the 8 Hummingbirds in the faction pool, ember-tetra-3caj renamed;
//   2. the faction pool (FACTION2 2026-12-01 retired the standard pattern below; tests/faction2-2026-12-01.js has the track): was factionPatternRarity (C,C,C,U,C,C,U,C,U,R; R skipped before Map 14, PP-2; climbs when a
//      rarity runs out), both sides + 1 of each Base card, copies = the deck cap, set vs random rewards, the tutorial's 3 + 3;
//   3. the pacing check (tools/rw5_faction_pacing_2026_10_23.js) is current and the first Rare comes no earlier than Map 14;
//   4. PP-3: only tutorial base + babies start at Level 0 (Bee Knight, Forager Ant at 1; the Sparrow Chick at 0); TU2's faction Level 0 off;
//   5. Collector packs, Refine +10%, the Raid Ticket's price (more Leaves + Gold Leaves), the guild items for owners only and the guild shop,
//      2× from Map 0 kept across fights with its banner, 3/4/5× at 20/40/60, the admin resource buttons, the pack summary's named level-ups,
//      the end-of-map pack of 3 + faction pack and new cards first;
//   6. the texts are TX keys with a row in all 12 language packs.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const rd = rel=> fs.readFileSync(path.join(ROOT, rel), 'utf8');
let fail = 0, checks = 0; const ok = (c, m)=>{ checks++; if(!c){ fail++; console.log('  ✗', m); } };
const app = rd('arena_app.js');
const B = require(path.join(ROOT, 'tools', 'lib_bramble.js')), G = B.G;
const cards = JSON.parse(rd('canonical/cards.json')), byId = {}; cards.forEach(c=> byId[c.id] = c);
const pools = JSON.parse(rd('canonical/map-pools.json')).maps;
const UT = JSON.parse(rd('canonical/unit-themes.json')), BIO = {}; UT.units.forEach(u=> BIO[u.id] = u.biomes || []);

// ---- 1. packs by map
const live = c=> !c.pool && !c.token && !c.test && !c.unattainable && !c.awaitingSource && !c.easterEgg;
// 2026-11-19 (TESTFIX6): a reward card BAL9 / DATAFIX released onto no pack list is out of play on purpose (its note says so)
const outOfPlay = c=> /on no list \(out of play\)/.test(c.creatorNote || '') && !G.cardFirstMapList(c);
const basic = cards.filter(c=> live(c) && !outOfPlay(c) && c.source && c.source.kind === 'pack' && +c.source.tier >= 1 && +c.source.tier <= 10) /* 2026-12-18 (FIXB-DATA): every pack tier of PACK_SCHEDULE */;
const mapById = {}; G.CONQUEST_MAPS.forEach(m=> mapById[m.id] = m);
const unlock = id=>{ const m = mapById[id]; if(!m) return null; if(!m.sub) return G.mapNumberOf(id); const a = m.entry && m.entry.afterMapCleared; return Math.max(G.mapNumberOf(id) || 0, a ? unlock(a) || 0 : 0); };
const tierOf = n=> G.packTierOfMapNumber(n) /* 2026-12-18 (FIXB-DATA): PACKS3b's PACK_SCHEDULE (Pack 2 = Maps 7-12), not the old 7-13 band */;
ok(basic.length > 150, `1. live basic-pack cards (${basic.length})`);
// 2026-10-29 RELFIX3: since PACK1 a basic-pack card's map is its first map list (cardFirstMapList), not source.map; LISTFIX1 (APPLY1-4) gave
// the listed cards with no source their first map's pack without a source.map (ant-hill, owl-sentinel, ...). So: a map from either
// 2026-12-01 (MAPORDER1-D): a PACKS2 pack-only extra (canonical/pack-extras.json) is in its pack with no map list
const EXTRA = new Set([].concat(...Object.entries(JSON.parse(rd('canonical/pack-extras.json'))).filter(([k])=> !k.startsWith('_')).map(([, v])=> v)));
const noMap = basic.filter(c=> !c.source.map && !G.cardFirstMapList(c) && !EXTRA.has(c.id)); ok(!noMap.length, '1. every live basic-pack card has a map (its first map list, or source.map): ' + noMap.slice(0, 5).map(c=> c.id).join(', '));
const badTier = basic.filter(c=> c.source.map && tierOf(unlock(c.source.map)) !== +c.source.tier); ok(!badTier.length, '1. every card\'s tier is its map\'s (0-6 / 7-13 / 14-20 / later): ' + badTier.slice(0, 5).map(c=> c.id + ' ' + c.source.tier + '@' + c.source.map).join(', '));
const lava1 = basic.filter(c=> (G.basicPackTierOf(c) || +c.source.tier) === 1 /* 2026-11-19 (TESTFIX6): the pack the game deals it from (its first list) */ && (BIO[c.id] || []).includes('volcanic-ash') && c.id !== 'ember-tetra' /* 2026-10-23 (EN4, owner 23:45: "Ember Tetra can be a pack 1."): a small fish of the Sunken Hollow; its 'ember' name reads volcanic */); ok(!lava1.length, '1. no volcanic card in Pack 1: ' + lava1.map(c=> c.id).join(', '));
// 2026-11-30 (MAPORDER1-B): the Old Bramble is main Map 12, Ashen Spurn Map 29; the Sunken Grove (off Map 7) opens at Map 15
// 2026-12-16 (TESTDEBT3): MAPS2 / MAPS3 (the owner's order, 12-12 / 12-13) renumbered the three (the Old Bramble 49, Ashen Slopes m3 39, the Sunken Grove opens
// after Coral Current, Map 15): the rule is checked against the test's own unlock() on today's numbers, the side map later than its parent
ok(G.mapUnlockNumberOf && ['mo', 'm3', 'ms'].every(id=> G.mapUnlockNumberOf(id) === unlock(id)) && G.mapUnlockNumberOf('mo') === G.mapNumberOf('mo') && G.mapUnlockNumberOf('ms') > G.mapNumberOf('ms') && G.mapNumberOf('ms') === G.mapNumberOf('mw'), `1. mapUnlockNumberOf: a side map counts from its unlock (the Sunken Grove ${G.mapUnlockNumberOf('ms')}, off Map ${G.mapNumberOf('ms')}), a main map its own number (the Old Bramble ${G.mapUnlockNumberOf('mo')}); 2026-12-05 MAPORDER3: was 15 / 7 / 12; then 14 / 6 / 11`);
const shop = (()=>{ const s = B.grab('SHOP_PACKS_DEFAULT'); return eval('(' + s.slice(s.indexOf('=') + 1).trim().replace(/;\s*$/, '') + ')'); })(); // eslint-disable-line no-eval
ok(JSON.stringify(['bronze', 'silver', 'gold'].map(id=> (shop.find(p=> p.id === id) || {}).pool)) === '[1,2,3]', '1. the Hedgerow Pouch, Tidemire Chest and Highcrest Case read pools 1 / 2 / 3');
ok(/const PACK_TIER_POOL = \{bronze:1, silver:2, gold:3, rimefire:4, gloomroot:5\};/.test(app) /* 2026-12-03 (PACKS3b): + Packs 4-5 */ && /if\(PACK_TIER_POOL\[o\.id\] && \(\+o\.pool \|\| 1\) === 1\) o\.pool = PACK_TIER_POOL\[o\.id\];/.test(app), '1. an old pack edit that says pool 1 reads as the pack\'s own pool (normalizePack)');
ok(/const BASIC_PACK_TIERS = \[1, 2, 3, 4, 5\];/.test(app) /* 2026-12-03 (PACKS3b): + Pack 5 */ && /function baseTrackPool\(\)\{ return packCardPool\(getCardDefs\(\), 'basic', true, true\); \}/.test(app) && /packCardPool\(defs, 'basic', false, true \/\* RW3: a drop keeps/.test(app), '1. the base track and the drop read every pack tier (pool \'basic\', gated)');
['gold-throated-acolyte', 'sunthroat-courier', 'voidfeather-scout', 'dominion-nestguard'].forEach(id=> ok(byId[id] && byId[id].source && byId[id].source.tier === 11 && byId[id].source.side === 'tribes', `1. ${id} is in the faction pool (Hummingbird side)`));
// 2026-12-01 (FACTION2, leaveThePool): the three Starter-rarity Hummingbirds went to the starter set (Faction-Starter, not pool cards; the Otter side has none)
['violet-vane-fletcher', 'crimson-wing-duelist-cadet', 'cobalt-talon-skirmisher'].forEach(id=> ok(byId[id] && !byId[id].source && byId[id].rarity === 'starter', `1. ${id} left the faction pool for the starter set (FACTION2)`));
ok(!byId['cobalt-talon-fledgling'].source, '1. the Cobalt-talon Fledgling stays Base (the Hummingbird starting deck)');
ok(!byId['greyplume-fledgling'].source && byId['greyplume-fledgling'].awaitingSource, '1. the Greyplume Fledgling still awaits the owner (awaitingSource)');
ok(byId['ember-tetra'] && !byId['ember-tetra-3caj'] && /'ember-tetra-3caj': 'ember-tetra'/.test(app), '1. ember-tetra-3caj is ember-tetra (the live row skipped: CARD_ID_RENAMED)');
ok(fs.existsSync(path.join(ROOT, 'supabase/proposed/20261023_rw5_clear_ember_tetra.sql')), '1. the clearing SQL is proposed, not applied');
const inSomePool = new Set(); Object.values(pools).forEach(e=>{ (e.cards || []).concat(e.special || [], ...Object.values(e.submaps || {})).forEach(id=> inSomePool.add(id)); });
const notInPool = basic.filter(c=> !inSomePool.has(c.id) && !EXTRA.has(c.id)); // 2026-12-01 (MAPORDER1-D): a PACKS2 extra is in no map pool by design
ok(!notInPool.length, '1. every live pack card is in a map pool: ' + notInPool.slice(0, 5).map(c=> c.id + '@' + c.source.map).join(', '));
const PP = JSON.parse(rd('docs/balance/progression-plan-2026-10-23.json'));
const fixed = PP.mistakes.filter(m=> m.fixed).length, open = PP.mistakes.filter(m=> !m.fixed).map(m=> m.what.slice(0, 50));
ok(fixed >= 12 && open.length <= 3, `1. the hub's mistakes list marks RW5's fixes (${fixed} fixed; open: ${open.join(' | ')})`);
ok((PP.outsideFaction || []).filter(c=> c.kind === 'otter').length <= 2 && (PP.outsideFaction || []).filter(c=> c.kind === 'hummingbird').length <= 2, '1. outside the faction pool: at most 2 otters and 2 hummingbirds');
const hold = /const BUDGET_HOLD = new Set\(\[([^\]]*)\]\)/.exec(rd('tools/rw5_pack_tiers_2026_10_23.js')); ok(hold && (hold[1].match(/'[a-z-]+'/g) || []).length === 10, '1. ten cards held at their source map (re-pointing puts six over budget; four are a map\'s first-clear pack card): listed for the owner');

// ---- 2. the faction pool (2026-12-01, FACTION2: the standard pattern, the climb and the Base cards in the pool are retired; the predictable track and the
// pool's draws are tests/faction2-2026-12-01.js's)
ok(!/const FACTION_STANDARD_PATTERN = /.test(app) && !/function factionClimbWant\(/.test(app), '2. the standard pattern and its climb are retired (FACTION2-2 a: the predictable track)');
ok(/function factionPoolCardIds\(\)\{[\s\S]{0,400}isFactionPoolDef\(d\)/.test(app) && /maxCopiesForRarity\(d\.rarity === 'starter' \? 'common' : d\.rarity\)/.test(app), '2. the pool: both sides + the Ford folk (no Base card since FACTION2); copies = the deck cap');
ok(/run:\(\)=> factionReward\(\)/.test(app) && /faction2Draw\(st, own, rnd, map, owed, got\)/.test(app), '2. random faction rewards: the 🎁 token and a faction pack\'s cards (out of the pool)');
ok(/const TUTORIAL_FACTION_REWARDS = \[3, 3\];/.test(app) && /return tutorialFactionRewards\(1, forGrant\)/.test(app) && /return tutorialFactionRewards\(2, forGrant\)/.test(app), '2. the tutorial pays faction rewards x3, then x3 again');

// ---- 3. pacing
const PC = JSON.parse(rd('docs/balance/rw5-faction-pacing-2026-10-23.json'));
ok(PC.results && PC.results.length === 6, '3. the pacing check ran for both sides: as built, without the end-of-map faction pack, and with the released cards only');
const built = PC.results.filter(r=> r.endPacks && !r.releasedOnly);
ok(built.length === 2 && built.every(r=> r.median.lastUncommonSet != null && r.median.lastUncommonSet < 17 && (r.median.firstVeryRarePlus == null || r.median.firstVeryRarePlus > 15)), '3. as built the standard rewards land in the owner\'s window (past Uncommons by Map 17, below Very Rare at 15): ' + built.map(r=> r.side + ' last U ' + r.median.lastUncommonSet + ', first VR+ ' + r.median.firstVeryRarePlus).join('; '));
ok(PC.results.every(r=> r.median.firstRare == null || r.median.firstRare >= 14), '3. the first Rare comes no earlier than Map 14 (PP-2): ' + PC.results.map(r=> r.median.firstRare).join(', '));
ok(PC.results.every(r=> r.median.firstVeryRarePlus == null || r.median.firstVeryRarePlus > 15), '3. no Very Rare or higher by Map 15');
ok((PP.pacing || []).some(p=> p.live), '3. the hub\'s pacing table has the as-built rows');

// ---- 4. PP-3
ok(G.cardBaseLevel(byId['bee-knight']) === 1 && G.cardBaseLevel(byId['forager-ant']) === 1, '4. the Bee Knight and Forager Ant start at Level 1');
ok(G.cardBaseLevel(byId['sparrow-chick']) === 0 && G.cardBaseLevel(byId['earthworm']) === 0, '4. the Sparrow Chick (a baby) and the tutorial base stay at Level 0');
ok(/const FACTION_COPY_LEVEL0 = false;/.test(app) && /if\(!FACTION_COPY_LEVEL0 \|\| !copyModelOn\(\)\) return;/.test(app), '4. TU2\'s faction Level 0 copies are off');
ok(/tutorialCopyKeepsLevel\(id\)\) return; \/\/ 2026-10-23 \(package RW5, PP-3\)/.test(app), '4. a faction card from the tutorial keeps its level');

// ---- 5. the rest
ok(/name: TX\('ui\.rw5-collector-pack', \{name: p\.name\}\)/.test(app), '5. Collector packs');
const refine = /const REFINE_COST_MULT = ([\d.]+);/.exec(app); ok(refine && +refine[1] === 1.1, '5. Refine (the foil ladder) costs 10% more');
const rt = /const RAID_TICKET_ITEM_COST = \{gold:(\d+), gems:(\d+)\};/.exec(app); ok(rt && +rt[1] > 300 && +rt[2] > 0, '5. the Raid Ticket costs more Maple Leaves and some Gold Leaves');
ok(/function shopTicketOnShelf\(\)\{ return adminModeEnabled \|\| \(tabOpen\('guild'\) && ownsGuild\(\)\); \}/.test(app), '5. the Rename Ticket (guild management) is on the Shop only for a guild owner');
ok(/guildShopPanelHTML\(\) \/\* 2026-10-23 \(RW5\) \*\//.test(app) && /function wireGuildShop\(root\)/.test(app), '5. the guild page has its own guild shop');
// 2026-11-06 (package UI23 #29): 2x now opens with a Gannet Cliffs (Map 3) skirmish won, 1.5x with a Map 1 skirmish won
const sp = new Function(B.grab('SPEED_GATES') + '\nconst SPEED_15_MAP = 1, SPEED_2X_MAP = 5, SPEED_05_MAP = 1;\n' + B.grab('speedStepsFor') + '\nreturn speedStepsFor;')();
// 2026-12-19 (TESTFIX1219): UIUX1-E (owner 12-19 02:58) moved 2x to Map 5 and 0.5x to a Map 1 clear (SPEED_05_MAP); the cycle reads cleared(n) only, so the checks below are re-pointed to it
ok(JSON.stringify(sp({cleared: n=> n <= 5})) === '[1,1.5,2,0.5]', '5. 2× opens with a Map 5 skirmish won');
ok(JSON.stringify(sp({cleared: n=> n <= 4})) === '[1,1.5,0.5]', '5. not before');
ok(JSON.stringify(sp({cleared: n=> n <= 40})) === '[1,1.5,2,3,4,0.5]', '5. 3× and 4× at Maps 20 and 40');
ok(/const SPEED_15_MAP = 1, SPEED_2X_MAP = 5, SPEED_05_MAP = 1, SPEED_KEEP_ALWAYS = true/ /* UI23 (2026-11-06) */.test(app) && /function speedKeeps\(\)\{ if\(SPEED_KEEP_ALWAYS\) return true;/.test(app), '5. the chosen speed is kept from fight to fight');
ok(/try\{ speedUnlockBanner\(m, ffBtn\); \}catch\(e\)\{\}/.test(app) && /TX\('ui\.rw5-speed-unlocked', \{speed: sp\}\)/.test(app), '5. "2× unlocked!" in the next fight');
ok(/const ADMIN_RESOURCE_MAX = 99999;/.test(app) && /id="adminResMax"/.test(app) && /id="adminResZero"/.test(app), '5. Admin: every resource to 99,999, and to 0');
ok(/bits\.push\(packLevelUpsHTML\(levels, defs\)\)/.test(app), '5. the pack summary names the cards its free level-ups went to');
ok(/const MAP_END_PACKS = true, MAP_END_PACK_CARDS = 5;/.test(app) /* 2026-11-23 (ECON1 phase 2, owner 11-22 23:08): a pack of 5, was 3 */ && /function grantMapEndPacks\(idx\)/.test(app) && /const REWARD_NEW_FIRST = true;/.test(app), '5. the end of each map: a pack of 5 (new cards first, ECON1) + a faction pack (owner call, on)');
ok(/if\(opts && opts\.newFirst\)\{ const fresh = left\.filter/.test(app) && !/rollPackCards\(pack, \{/.test(app.slice(app.indexOf('function buyPack'), app.indexOf('function buyPack') + 4000)), '5. new cards first only in reward packs (a bought pack stays random)');
const dec = JSON.parse(rd('docs/decisions.json')), ids = dec.items.map(x=> x.id);
ok(['PP-1', 'PP-2', 'PP-3'].every(id=> { const x = dec.items.find(x=> x.id === id) || {}; return x.built || x.status === 'DONE'; }), '5. PP-1..3 say their defaults are built (or the owner decided; PP-2 owner 10-23 22:23)');
ok(dec.items.some(x=> /^RW5-/.test(x.id) && /end of each map|end-of-map/i.test(x.title || '')), '5. the end-of-map packs are an owner call in decisions.json');

// ---- 6. texts
const TXT = rd('bramblewood-texts.js');
const keys = ['ui.rw5-collector-pack', 'ui.rw5-speed-unlocked', 'ui.rw5-speed-unlocked-tip', 'ui.rw5-admin-res-max', 'ui.rw5-admin-res-zero', 'ui.rw5-guild-shop', 'ui.rw5-pack-levels', 'ui.rw5-cx-pack', 'ui.rw5-shop-sub', 'ui.rw5-need-gold-leaves'];
const en = {}; keys.forEach(k=>{ const m = new RegExp('"' + k.replace(/[.]/g, '\\.') + '": "((?:[^"\\\\]|\\\\.)*)"').exec(TXT); en[k] = m ? JSON.parse('"' + m[1] + '"') : null; ok(!!en[k], '6. ' + k + ' is a TX key'); });
['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].forEach(code=>{ const pk = JSON.parse(rd('lang/' + code + '.json')), miss = keys.filter(k=> en[k] && !pk[en[k].replace(/^(💰|🧹) /u, '')]); /* a leading emoji is peeled in the packs */ ok(!miss.length, `6. lang/${code}.json has the RW5 texts: ` + miss.join(', ')); });

console.log(`rw5-2026-10-23: ${checks - fail}/${checks} checks passed`);
process.exit(fail ? 1 : 0);
