#!/usr/bin/env node
// EDITMAP1 (2026-12-31, owner 00:00 and 00:03): Swarm's Type list, Swarm (skill), and the card editor's skill lists by map.
'use strict';
const fs = require('fs'), path = require('path'), H = require('./lib/harness.js'), E = H.Engine; let fail = 0; const ok = (c, m)=>{ if(!c) fail++; console.log((c ? '  ok ' : '  ✗ ') + m); };
const app = fs.readFileSync(path.join(__dirname, '../arena_app.js'), 'utf8');
// 1) the engine: Swarm (Tide) counts the allies that have Tide, whatever their Type; not a foe's, not itself, not a mimic (it is every Type, not every skill)
const u = (id, arch, fx, atk)=> ({id, name: id, attack: atk || 0, health: 50, wait: 0, cost: 0, archetypes: arch, effects: fx || {}});
const defs = Object.assign({}, H.loadCardDefs(), {sw: u('sw', ['Fish'], {swarm: ['skill:tide']}, 2), sw3: u('sw3', ['Fish'], {swarm: ['skill:tide'], swarmN: 3}, 2), tide: u('tide', ['Bird'], {tide: true}), fish: u('fish', ['Fish']), mimic: u('mimic', ['Cat'], {changeling: true}), wall: u('wall', ['Fish'], {tide: true}), swc: u('swc', ['Bird'], {swarm: ['Crustacean']}, 2), crab: u('crab', ['Crustacean'])});
const hit = (me, allies)=>{ const e = E.makeSimEngine(defs, E.mulberry32(1), {recordEvents: true, battleMode: 'open'}), P = {1: e.newPlayer(1, {}), 2: e.newPlayer(2, {})}, so = i=> i === 1 ? 'A' : 'B';
  e.debugSpawnCard(P, so, 1, me, 'left', {}, []); allies.forEach(a=> e.debugSpawnCard(P, so, 1, a, 'right', {}, [])); e.debugSpawnCard(P, so, 2, 'wall', 'left', {}, []);
  const c = [...P[1].row.left, ...P[1].row.center, ...P[1].row.right].find(x=> x.defId === me), ev = []; e.debugAttack(P, so, c.uid, {}, ev); const h = ev.find(x=> x.type === 'hit' || x.type === 'hitHQ'); return h && h.dmg; };
ok(hit('sw', []) === 2, 'alone: its own Attack (the enemy wall has Tide and does not count)');
ok(hit('sw', ['tide', 'tide', 'fish']) === 4, 'two Tide birds count, a Fish without Tide does not: 2 + 2');
ok(hit('sw3', ['tide', 'tide']) === 8, 'Swarm (Tide) +3: 2 + 6');
ok(hit('sw', ['mimic']) === 2, 'a mimic is every Type, not every skill');
ok(hit('swc', ['crab', 'fish']) === 3, 'Swarm (Crustacean) counts a Crustacean');
// 2) no editor list reads the icon table alone any more
ok(!/Object\.keys\(ARCHETYPE_ICON\)\.sort\(\)/.test(app), 'every Type list reads cardTypeNames()');
// 3) the map rules: no skill of a map's own row is "not suggested"; every biome with a map has a row or none by intent
const cut = (a, b)=> app.slice(app.indexOf(a), app.indexOf(b, app.indexOf(a)));
ok(/MAPSK_CLASH = \{ash:/.test(app) && /!own\.has\(k\) && !fit\.has\(k\)/.test(app), "a map's own skills and what its fields call for are never 'not suggested'");
const B = new Function(cut('const MAP_BIOME_OF', '\nfunction') + '\n' + cut('const MAPSK_AFF', 'function mapskClash') + 'return {MAP_BIOME_OF, MAPSK_CLASH, MAPSK_AFF, MAPSK_KEEP};')();
ok(B.MAPSK_CLASH.ash.includes('tide') && !B.MAPSK_CLASH.reef.includes('tide'), 'Tide: not on a volcano, yes on a reef');
ok(Object.values(B.MAP_BIOME_OF).every(b=> B.MAPSK_AFF.biome[b]), 'every biome suggests something: ' + [...new Set(Object.values(B.MAP_BIOME_OF))].filter(b=> !B.MAPSK_AFF.biome[b]));
Object.keys(B.MAPSK_CLASH).forEach(b=>{ const x = B.MAPSK_CLASH[b].filter(k=> (B.MAPSK_AFF.biome[b] || []).includes(k)); if(x.length) ok(false, b + ' both suggests and refuses ' + x); });
// 4) in the built game: the tick box, the groups, a pick that saves, the map window's red border
(async()=>{ const L = require('../tools/modesweep/lib'), {chromium} = L.pwLib(), b = await chromium.launch({args: ['--no-sandbox']}), s = await L.serve();
  const pg = await L.open(b, `http://127.0.0.1:${s.address().port}/index.html`, 1366, 768); pg.on('pageerror', e=> ok(false, 'page error ' + String(e).slice(0, 160)));
  const edit = async id=>{ await pg.evaluate(id=>{ adminModeEnabled = true; closeCardEditor(); openCardEditor(id); }, id); await pg.waitForFunction(id=> editingCard && editingCard.id === id && document.getElementById('emOnly'), id, {timeout: 30000}); }; /* the first one waits for the notes file */
  const groups = q=> pg.evaluate(q=> Object.fromEntries([...document.querySelectorAll(q + ' optgroup')].map(g=> [g.label, [...g.querySelectorAll('option')].map(o=> o.value)])), q);
  await edit('turtle-bastion'); let g = await groups('#skillRows select[data-sk="key"]');
  ok(await pg.evaluate(()=> document.getElementById('emOnly').checked && mapNumberOf(document.getElementById('emMap').value) === cardObtainMap(editingCard)), "ticked at first, on the card's own map");
  ok((g['New on this map'] || []).includes('bulwark') && (g['Not suggested'] || []).includes('tide') && (g['Suggested carry'] || []).includes('guardian') && !g['Not unlocked here yet'], 'The Watchtowers: Bulwark new, Guardian suggested, Tide not suggested, nothing locked: ' + Object.entries(g).map(([k, v])=> k + ' ' + v.length));
  const few = Object.values(g).flat().length; await pg.click('#emOnly'); g = await groups('#skillRows select[data-sk="key"]');
  ok(Object.values(g).flat().length > few + 80 && (g['Not unlocked here yet'] || []).length > 80, `unticked: every skill (${few} -> ${Object.values(g).flat().length})`); await pg.click('#emOnly');
  await pg.click('#addSkill'); ok(await pg.evaluate(()=>{ const x = [...document.querySelectorAll('#skillRows select[data-sk="key"]')].pop(); return ['new', 'sug', 'car'].includes(emStateOf(x.value)); }), '+ Add skill starts on a skill this map offers');
  await edit('sea-bass'); g = await groups('#skillRows select.skill-types'); ok(g['Allies of a Type'].includes('Crustacean') && g['Allies of a Type'].includes('Bird') && Object.values(g).flat().includes('skill:tide'), "Swarm offers Crustacean, Bird and Tide");
  await pg.selectOption('#skillRows select.skill-types', 'skill:tide'); const r = await pg.evaluate(()=>{ const hint = document.querySelector('.skill-types-hint').textContent, d = JSON.parse(JSON.stringify(readEditorFormIntoCard())); closeCardEditor(); return {hint, sw: d.effects.swarm, t: SKILL_TEXT.swarm(d.effects.swarm, 1, {})}; });
  ok(JSON.stringify(r.sw) === '["skill:tide"]' && r.hint === 'Counts Tide' && r.t === '+1 Attack for every ally with Tide.', 'the pick saves and reads: ' + JSON.stringify(r));
  ok(await pg.evaluate(async()=>{ await pk1OpenMapCards('mrf'); const t = document.querySelector('#ui19McSkills .ui19-sk.is-notsug'); return !!t && t.dataset.ui19Skill === 'tide'; }), 'the map window: Tide on The Watchtowers has the red border');
  ok(await pg.evaluate(()=> emMaps().filter(m=> m.n <= 40).every(m=>{ const c = mapskClash(m.id); return [...mapTableSet(m.id)].every(k=> !c.has(k)); })), "no map refuses a skill of its own row");
  await b.close(); s.close(); console.log(fail ? fail + ' failed' : 'all passed'); process.exit(fail ? 1 : 0); })();
