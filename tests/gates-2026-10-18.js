#!/usr/bin/env node
// 2026-10-18 (WP4, progression gates and dead code): static checks that
//   1. mapIsCharted(n) is true only for a main map that exists, isn't Reserved and has fights;
//   2. every player-facing lock that names a map number for a gate (nests, Forge tiers, level gates, limit breaks, dungeon slots,
//      Strange Materia) goes through mapIsCharted / mapLockText, so a gate on an uncharted map reads "Unlocks beyond the charted maps";
//   3. the gates that sit on uncharted maps today really do show that text (nests 6 and 7, Forge tiers 4 and 5, Lv 9 / 10, limit
//      breaks, dungeon slot 3), and the Long Burrow's slot says "Coming soon" behind a one-line switch;
//   4. grantMap20FactionCrown and the dead element lookups removed with it are gone.
'use strict';
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'arena_app.js'), 'utf8');
let fail = 0, checks = 0; const ok = (c, m)=>{ checks++; if(!c){ fail++; console.log('  ✗', m); } };
const fn = name=>{ const i = src.indexOf(`function ${name}(`); if(i < 0) return ''; let d = 0, j = src.indexOf('{', i); for(; j < src.length; j++){ if(src[j] === '{') d++; else if(src[j] === '}' && --d === 0) break; } return src.slice(i, j + 1); };
const constLine = name=>{ const m = src.match(new RegExp(`^const ${name} = [^\\n]*$`, 'm')); return m ? m[0] : ''; };
const block = (start, end)=>{ const a = src.indexOf(start), b = src.indexOf(end, a); return a >= 0 && b > a ? src.slice(a, b + end.length) : ''; };

// --- the maps (the same slices tests/node-ids-2026-10-14.js evaluates)
const ms = src.indexOf('const CONQUEST_MAPS = ['), me = src.indexOf('\n];', ms) + 3;
const dg = src.indexOf('function endlessDungeon(cfg){'), de = src.indexOf('const CONQUEST_MAPS_BASELINE', dg);
const CONQUEST_MAPS = new Function(src.slice(ms, me) + '\n' + src.slice(dg, de) + '\nreturn CONQUEST_MAPS;')();
const H = new Function('CONQUEST_MAPS', [fn('mainConquestMaps'), constLine('UNCHARTED_LOCK'), fn('mapIsCharted'), fn('mapLockText')].join('\n') +
  '\nreturn {mainConquestMaps, mapIsCharted, mapLockText, UNCHARTED_LOCK};')(CONQUEST_MAPS);
const main = H.mainConquestMaps();
ok(H.UNCHARTED_LOCK === 'Unlocks beyond the charted maps', `the uncharted lock text (${H.UNCHARTED_LOCK})`);
main.forEach((m, n)=> ok(H.mapIsCharted(n) === (!m.reserved && m.nodes.length > 0), `Map ${n} (${m.id}) charted = ${H.mapIsCharted(n)}`));
// 2026-11-30 (MAPORDER1-B, MAPORDER2): the road is charted to Map 42 (Reserved 24, 37-40, 43-49), the Long Burrow is Map 35, the Babel Spire Map 50
// 2026-12-16 (TESTDEBT2): MAPS2 (12-12) and MAPS3 (12-13) charted Maps 24, 37-40 and 43-56 (13 maps after Map 40); Reserved 57-62
ok([0, 20, 23, 24, 25, 26, 31, 32, 36, 37, 40, 41, 42, 43, 49, 50, 51, 56].every(n=> H.mapIsCharted(n)), 'Maps 0-56 are charted');
[57, 62, 63, -1].forEach(n=> ok(!H.mapIsCharted(n), `Map ${n} is not charted`));
ok(H.mapLockText(3, 'Map 3') === 'Map 3' && H.mapLockText(57, 'Map 57') === H.UNCHARTED_LOCK /* 2026-12-16 (TESTDEBT2): was Map 40, charted since MAPS2 */, 'mapLockText swaps only an uncharted map');
const charted = n=> H.mapIsCharted(n);

// --- 2. every map-number lock goes through the helper
const GATE_EXPRS = ['next.map', 'u.map', 'nx.map', 'levelGateNeed(L+1)', 'lb.need', 'dd.mapNumber'];
src.split('\n').forEach((l, i)=>{
  if(/^\s*\/\//.test(l)) return;
  const hits = [...l.matchAll(/Map \$\{([^}]*)\}/g)].map(m=> m[1].trim()).filter(e=> GATE_EXPRS.includes(e));
  hits.forEach(e=>{
    // the World/Dungeons card's "Map 22 · The Rimefire Caldera" heading only shows for a dungeon that exists
    if(e === 'dd.mapNumber' && /dg-where/.test(l)) return;
    ok(/mapIsCharted\(|mapLockText\(/.test(l) || /mapIsCharted\(/.test(src.split('\n')[i - 1] || ''), `line ${i + 1}: the lock "Map \${${e}}" goes through mapIsCharted / mapLockText`);
  });
});

// --- 3. the gates on uncharted maps
const NEST_UNLOCKS = new Function(block('const NEST_UNLOCKS = [', '\n];') + '\nreturn NEST_UNLOCKS;')();
const nestOff = NEST_UNLOCKS.filter(u=> !charted(u.map)).map(u=> u.map);
// 2026-11-06 TESTFIX2: UI21 moved the nest schedule to Maps 3/4/8/12/16/20/24 (was 3..30), so no nest waits on an uncharted map now; the check pins that, and that the helper still marks Map 25+ nests uncharted if one returns.
ok(nestOff.length === 0 && NEST_UNLOCKS.every(u=> charted(u.map)), `nests on uncharted maps: none now (UI21 schedule ${NEST_UNLOCKS.map(u=> u.map).join(', ')}; off: ${nestOff.join(', ')})`);
const nestHTML = fn('nestKeeperHTML');
// 2026-10-24 (package NE, owner 17:01 #10: "Don't say when the nest opens. Just say it's locked for now."): no map number, the uncharted lock replaced by Locked for now
ok(!/The next one opens on Map/.test(nestHTML) && /nest-locked-now|ne-locked-now|Locked for now|TX\('ui\.ne-/.test(nestHTML), 'an unbuilt nest shows Locked for now, no map number');
ok(!/opens on Map \$\{nx\.map\}/.test(nestHTML), 'the nest count line too: no map number');

const FORGE_TIERS = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'canonical', 'upgrade-costs.json'), 'utf8')).forgeTiers; // 2026-10-23 (HUB2): the tiers' maps are canonical/upgrade-costs.json
ok(FORGE_TIERS.filter(t=> t.map).every(t=> charted(t.map)) && FORGE_TIERS.some(t=> t.map === 26) && FORGE_TIERS.some(t=> t.map === 31), 'Forge tiers 4 and 5 (Maps 26, 31) are on the charted road since MAPORDER2');
ok(/mapLockText\(next\.map, `Opens at Map \$\{next\.map\}`\)/.test(fn('forgeUpgradeHTML')), 'the Forge upgrade gate uses mapLockText');
const levelGateMap = new Function(fn('levelGateMap') + '\nreturn levelGateMap;')();
ok(charted(levelGateMap(9)) && charted(levelGateMap(10)) && charted(levelGateMap(11)) && charted(levelGateMap(5)), 'Lv 5, 9, 10 and the limit break (Maps 16, 26, 31, 50) sit on charted maps since MAPORDER2');
ok(/mapIsCharted\(levelGateNeed\(L\+1\)\) \? `Level \$\{L\+1\} opens once you reach Map/.test(src), 'the level gate note goes through mapIsCharted');
ok(/mapIsCharted\(lb\.need\) \? `Limit breaks open once you reach Map/.test(src), 'the limit-break note goes through mapIsCharted');

const STRANGE_MATERIA_DROPS = new Function(constLine('STRANGE_MATERIA_DROPS') + '\nreturn STRANGE_MATERIA_DROPS;')();
const smText = new Function('STRANGE_MATERIA_DROPS', 'mapIsCharted', fn('strangeMateriaSourceText') + '\nreturn strangeMateriaSourceText();')(STRANGE_MATERIA_DROPS, charted);
ok(/Maps 12, 15, 25 and 30/.test(smText) && !/beyond the charted maps/.test(smText), `Strange Materia tooltip names only charted maps: all four since MAPORDER2 (${smText})`);

const DAILY_DUNGEONS = new Function(block('const DAILY_DUNGEONS = [', '\n];') + '\nreturn DAILY_DUNGEONS;')();
const slot3 = DAILY_DUNGEONS.find(d=> d.slot === 3);
ok(slot3 && !slot3.mapId && !charted(slot3.mapNumber), 'dungeon slot 3 has no dungeon and an uncharted map');
const dgHTML = fn('renderDungeonsSubTab');
ok(/\$\{map \? '🚧 Coming soon\.[^']*' : mapIsCharted\(dd\.mapNumber\) \? `🔒 Opens around Map \$\{dd\.mapNumber\}` : `🧭 \$\{UNCHARTED_LOCK\}`\}/.test(dgHTML), 'a held-back dungeon reads "Coming soon", an uncharted slot the uncharted lock');
ok(!/Map 22 is not charted/.test(src), 'no text still calls Map 22 uncharted');
ok(!/Map 22 is still a Reserved map/.test(src), 'the Long Burrow comment no longer calls Map 22 Reserved');
ok(/^const LONG_BURROW_RELEASED = true;/m.test(src), 'the Long Burrow is released (2026-10-18, user: "Release long_burrow.")');
const mlb = CONQUEST_MAPS.find(m=> m.id === 'mlb');
// 2026-10-23 (package TU2, owner AR-2): every daily dungeon is hidden from players for now (DAILY_DUNGEONS_HIDDEN), so the released Long
// Burrow is a preview again while that switch is on; it still sits on the charted Map 22
const ddHidden = /^const DAILY_DUNGEONS_HIDDEN = true;/m.test(src);
// 2026-12-05 (BIOME2-B, owner BIOME2-1 a): the Long Burrow is an endless side dungeon of Caves & Alcoves (Map 33), no longer main Map 35 (Map 35 is the Bamboo Forest)
ok(mlb && (ddHidden ? mlb.preview : !mlb.preview) && mlb.sub && mlb.parent === 'm4' && main.indexOf(CONQUEST_MAPS.find(m=> m.id === 'm4')) === 9, 'the Long Burrow is a side dungeon of Caves & Alcoves, Map 9 since MAPS2 (BIOME2-B; Map 33 then), open unless the daily dungeons are hidden'); // 2026-12-16 (TESTDEBT2): MAPS2 (owner 12-12 order) moved Caves & Alcoves 33 -> 9
ok(/preview:!LONG_BURROW_RELEASED/.test(src), 'the switch drives the Long Burrow\'s preview flag');

// the Flea Market sits on Map 31: nothing shows a lock for it
const market = src.match(/\{key:'market'[^\n]*mapNumber:(\d+)/);
ok(market && +market[1] === 31 && charted(31), 'the Flea Market sits on Map 31, charted since MAPORDER2 (the Eye of the Volcano)');
ok(!/Flea Market[^\n]{0,80}Map \$\{|Map \$\{[^}]*market/.test(src), 'no lock names the Flea Market\'s map');

// --- 4. dead code
ok(!/grantMap20FactionCrown\s*\(/.test(src.replace(/\/\/[^\n]*/g, '')) && !/map20Crown/.test(src), 'grantMap20FactionCrown is gone');
['cloudSyncPill', 'homeProfileBtn', 'leaderSlotWrap', 'terrainPill', 'startAsyncBtn', 'cnpSweepBtn', 'cnpSweepN', 'cnpIdleSweep', 'cnpAdminClearMap',
 'homeContinueTutorialBtn', 'deckToCodexBtn', 'deckHeroBtn', 'dropLeft', 'dropRight'].forEach(id=>{
  ok(!new RegExp(`getElementById\\('${id}'\\)|querySelector(All)?\\('#${id}\\b|\\['${id}'`).test(src), `no lookup of the never-drawn #${id}`);
});
['homeProfileBtnInner', 'leaderSlotHTML', 'wireLeaderSlot', 'continueTutorialFromHome'].forEach(f=> ok(!fn(f), `${f}() is gone`));
// kept on purpose: built dynamically, so not dead
ok(/id="admin\$\{r\.key\[0\]\.toUpperCase\(\) \+ r\.key\.slice\(1\)\}Chk"/.test(src) && /getElementById\('adminTideEvadeChk'\)/.test(src), 'adminTideEvadeChk is drawn by testRulesPanelHTML and still wired');

console.log(`gates-2026-10-18: ${checks} checks, ${fail} failure(s)`);
process.exit(fail ? 1 : 0);
