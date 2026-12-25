#!/usr/bin/env node
// 2026-11-19 (package RAIDGATE, owner 00:02, decision OWN-1119-1): The Deep Dark (main Map 36 since 2026-11-30, MAPORDER1-B; was a side map inside The Sunken Depths);
// its boss clear opens the first raid. Checks: the map's data and decks (existing cards on its own list, Map 21 strength), the gate as
// isMapUnlocked reads it (lifted from arena_app.js), the raid spot and its auto-open, the Home note, texts in 12 packs, the decision.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
const app = rd('arena_app.js'), txt = rd('bramblewood-texts.js');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const { G } = require(path.join(ROOT, 'tools', 'lib_bramble.js'));
const MAPS = G.CONQUEST_MAPS, byId = id=> MAPS.find(m=> m.id === id);
const cards = new Set(JSON.parse(rd('canonical/cards.json')).map(c=> c.id));
const pools = JSON.parse(rd('canonical/map-pools.json')).maps;

// 1. the map (2026-11-30, MAPORDER1-B, MAPORDER2: main Map 36, the Underground run's last map, after The Glimmer Depths; the Long Burrow's
// endless slot, 35, is passed over by the chain. Was a side map inside The Sunken Depths opening after Map 21)
const dd = byId('mjd'), m21 = byId('m21');
// 2026-12-05 (BIOME2-B, owner BIOME2-1 a): the Deep Dark is a side map of Caves & Alcoves (Map 33) again; it counts as Map 36 (shieldMap), Map 36 is the Jungle River
// 2026-12-16 (TESTDEBT2): MAPS2 (owner 12-12 order) moved Caves & Alcoves from Map 33 to Map 9; the Deep Dark still counts as Map 36
ok(dd && dd.sub && dd.parent === 'm4' && dd.shieldMap === 22 /* RAIDPOLISH1-3 (2026-12-25): was 36 */ && G.mapNumberOf('m4') === 9, '1. The Deep Dark is a side map of Caves & Alcoves (Map 9) that counts as Map 22');
ok(dd && dd.entry && dd.entry.afterMapCleared === 'mn' && byId('mn').sub && byId('mn').parent === 'm4', '1. it opens once The Glimmer Depths (the other side map of Caves & Alcoves) is cleared');
const fights = dd ? dd.nodes : [];
ok(fights.length >= 3 && fights.length <= 4 && /boss/.test(fights[fights.length - 1].kind), '1. 3-4 fights, the last a boss');
ok(fights.every((f, i)=> f.key === `10-B-${i + 1}`), '1. keys stay 10-B-1 ... (saves)');
ok(fights.every(f=>{ try{ if(G.NODE_MAP_HINT) G.NODE_MAP_HINT.set(f, 'mjd'); }catch(e){} return G.nodeMapNumber(f) === 22; }), '1. its fights count as Map 22 (level and Shield)');
// 2. decks: existing cards only, all on the map's own list, Map 21-sized
const list = new Set((((pools.m4 || {}).submaps || {}).mjd) || []); // 2026-12-05 (BIOME2-B): its list is Caves & Alcoves' submap list
ok(list.size >= 8, '2. its list is in canonical/map-pools.json (m4.submaps.mjd)');
const sizes21 = m21.nodes.filter(x=> x.deck).map(x=> Object.values(x.deck).reduce((a, b)=> a + b, 0));
fights.forEach(f=>{ const ids = Object.keys(f.deck || {}), size = ids.reduce((a, id)=> a + f.deck[id], 0);
  ok(ids.length && ids.every(id=> cards.has(id)), `2. ${f.key}: every card exists (no new cards)`);
  // 2026-12-03 (TESTFIX24): a fight's leaders are in its pool (SKIR1's rule; SKLEAD1, owner 12-01 22:43: any card may lead): SKDESIGN1 led 10-B-3 / 10-B-4 with the Cuttlefish Illusionist
  ok(ids.every(id=> list.has(id) || (f.leaders || []).includes(id)), `2. ${f.key}: every card is on The Deep Dark's list (or leads the fight)`);
  ok(size >= Math.min(...sizes21) - 2 && size <= Math.max(...sizes21), `2. ${f.key}: ${size} cards, Map 21 size (${Math.min(...sizes21)}-${Math.max(...sizes21)})`); });

// 3. the gate, as the game reads it: isMapUnlocked lifted from arena_app.js (it must stay self-contained: other tests lift it alone)
const lift = name=>{ const i = app.indexOf('function ' + name + '('); let j = app.indexOf('{', i), d = 0;
  for(let k = j; k < app.length; k++){ if(app[k] === '{') d++; else if(app[k] === '}' && !--d) return app.slice(i, k + 1); } return ''; };
const cleared = new Set(); let flags = {};
const gate = new Function('CONQUEST_MAPS', 'conquestMapCleared', 'loadDialogueFlags', 'conquestNodeId', 'baseKind',
  lift('isMapUnlocked') + '\nreturn {isMapUnlocked};')(MAPS, id=> cleared.has(id), ()=> flags, (m, k)=> m + ':' + k, k=> String(k || '').replace(/-.*/, ''));
const HOST = id=>{ const m = byId(id); return (m.entry && m.entry.host) || m.parent; };
const all = id=> byId(id).nodes.filter(x=> x.kind !== 'tutorial').map(x=> id + ':' + x.key);
const prog = done=> ({completed: done, ranks: {}});
const mains = MAPS.filter(m=> !m.sub), upTo = k=> [].concat(...mains.slice(0, k + 1).map(m=> all(m.id)));
const tut = [].concat(...MAPS.map(m=> m.nodes.filter(x=> x.kind === 'tutorial').map(x=> m.id + ':' + x.key)));
const iGd = mains.findIndex(m=> m.id === 'm4'); mains.slice(0, iGd).forEach(m=> cleared.add(m.id)); // 2026-12-05 (BIOME2-B): the host Caves & Alcoves (the Glimmer Depths is its other side map)
ok(!gate.isMapUnlocked(dd, prog(tut.concat(upTo(iGd - 1)))), '3. locked with every map before Caves & Alcoves cleared');
cleared.add('m4'); cleared.add('mn');
ok(gate.isMapUnlocked(dd, prog(tut.concat(upTo(iGd)))), '3. open once Caves & Alcoves and The Glimmer Depths are cleared');
ok(!gate.isMapUnlocked(dd, prog([])), '3. a fresh save has it locked');
ok(HOST('mj') === undefined && !MAPS.some(m=> m.sub && m.entry && m.entry.host), '3. no side map is drawn inside another now (the host path stays for later ones)');
ok(app.includes("CONQUEST_MAPS.filter(m=> m.sub && ((m.entry && m.entry.host) || m.parent)===map.id && m.entry"), '3. the entrance is drawn on its host map');
ok(app.includes('conquestSelectedMap = (sm.entry && sm.entry.host) || sm.parent;') && app.includes("m.id === ((map.entry && map.entry.host) || map.parent)); if(!parent) return '';"), '3. its exit leads back to The Sunken Depths');
ok(lift('mapLockReason').includes('m.id === ((map.entry && map.entry.host) || map.parent)'), '3. the lock reason reads the host too');

// 4. the first raid: its spot hangs off The Deep Dark's boss, and that clear opens it by itself
ok(/\{key:'raid', icon:'🐲', name:'Raid Banner', mapNumber:13, map:'mjd', after:'10-B-4', pos:/.test(app), '4. the Raid Banner sits after 10-B-4 (was Map 13, after nothing)');
ok(fights.length && fights[fights.length - 1].key === '10-B-4', '4. 10-B-4 is The Deep Dark\'s boss');
const ro = lift('raidgateOpen');
ok(/featureUnlocked\('raid'\)/.test(ro) && /spotAvailable\(sp, loadConquestProgress\(\)\)/.test(ro) && /unlockFeature\('raid'\)/.test(ro) && /TX\('ui\.raidgate-open'/.test(ro) && /setDialogueFlag\('raidgate_note', true\)/.test(ro), '4. raidgateOpen: once, when the spot is reached; toast and Home note');
ok(app.includes('setTimeout(raidgateOpen, 1000); // 2026-11-19 (RAIDGATE)') && app.includes("if(currentTab === 'home' && raidgateOpen()) renderHome();"), '4. it runs on the map and on Home');
ok(/add\('raidgate'[^\n]*homeGo\('play', 'raid'\)/.test(app), '4. the Home note opens the raid');
ok(/function renderRaidSubTab\(body\)\{\n  try\{ if\(loadDialogueFlags\(\)\['raidgate_note'\]\) setDialogueFlag\('raidgate_note', false\)/.test(app), '4. the note goes once the raid page is opened');
ok(/FEATURE_SPOTS\.forEach\(sp=>\{ if\(sp\.mapNumber != null && sp\.mapNumber < job\.n\) unlockFeature\(sp\.key\); \}\);/.test(app), '4. Admin "start of Map N" still unlocks the raid by its mapNumber');

// 5. art, dark, music
ok(/const MAP_ART_ALIAS = \{[^}]*mjd: 'mabyss'[^}]*\};/.test(app) && /mjd:'map-mabyss'/.test(app), '5. abyss art and the raid\'s ground');
// 2026-12-01 (FIELD3): 10-B-2 → mj 10-A-5 (the only other fight with Pitch Black and Crushing Depths). 10-B-3 (Pitch Black + High Tide) and 10-B-4 (Absolute Dark + Crushing Depths + High Tide) have no such fight left: left failing for the owner
fights.forEach(f=>{ const alt = f.key === '10-B-2' ? { mid: 'mj', f: byId('mj').nodes.find(n=> n.key === '10-A-5') } : { mid: 'mjd', f };
  // 2026-12-25 (GUESTDECK3, decision GUESTDECK3-1): 10-B-4's dark is Darkness ('dark'), not Pitch Black: Pitch Black's misses fell on the boss's
  // deck, which sees nothing in it, and made it easy (Map reference 37.8 -> 22.3%, target 22.2); the depths stay dark and crushing
  const dk = alt.f.key === '10-B-4' ? ['pitch', 'dark'] : ['pitch'];
  ok(dk.includes(G.fightRules(alt.mid, alt.f).dark) && G.fightRules(alt.mid, alt.f).crushingDepths, `5. ${f.key}: ${dk.length > 1 ? 'Darkness' : 'Pitch Black'} and Crushing Depths` + (alt.mid === 'mj' ? ' (now mj 10-A-5)' : '')); });
ok(/\.map-theme-mjd\{--mt-a:/.test(rd('arena_template.html')), '5. its palette');

// 6. texts
const keys = [...txt.matchAll(/"(ui\.raidgate-[a-z-]+)": "([^"]*)"/g)];
ok(keys.length === 1, '6. one raidgate text'); // 2026-12-18 (FIXB-TOOLS): ui.raidgate-note removed, unused since UIUX1-C
const lits = [dd.name, dd.blurb].concat(fights.map(f=> f.name)); // MAPORDER1-B: a main map, no entrance label
for(const code of ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko']){
  const pack = JSON.parse(rd('lang/' + code + '.json')), ui = JSON.parse(rd('lang/ui/' + code + '.json'));
  const miss = keys.filter(k=> !pack[k[2].replace(/^[^\p{L}\p{N}{]+/u, '')] && !pack[k[2]]).map(k=> k[1]).concat(lits.filter(s=> !ui[s] && !pack[s]));
  ok(!miss.length, '6. ' + code + ' misses ' + miss.join(', '));
}
// 7. the decision and the docs
const dec = (JSON.parse(rd('docs/decisions.json')).items || []).find(x=> x.id === 'OWN-1119-1');
const words = s=> String(s || '').split(/\s+/).filter(Boolean).length;
ok(dec && (dec.status === 'YET' || (dec.status === 'DONE' && /^Claude's call[^]*\ba\)/.test(dec.outcome || ''))) /* 2026-11-20 (TESTFIX8): DEC19 settled it as a */ && dec.default === 'a' && dec.options.length === 3 && words(dec.body) < 100, '7. OWN-1119-1 filed (YET, or settled a by DEC19): default a, three options, under 100 words');
ok(rd('docs/lore-bible.md').includes('The Deep Dark') && rd('docs/project-state.md').includes('OWN-1119-1'), '7. lore bible and project state');
console.log(fail ? `raidgate: ${fail} FAILED of ${n}` : `raidgate: ${n} checks passed`);
process.exit(fail ? 1 : 0);
