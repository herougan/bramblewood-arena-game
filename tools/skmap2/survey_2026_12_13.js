#!/usr/bin/env node
// 2026-12-13 (package SKMAP2-CARDS): carriers per featured skill on Maps 0-40 (canonical/map-skills.json), read inside the built game (index.html)
// like tools/mapfocus_from_skills_2026_12_13.js: the map's list carriers, the fights holding one, and every card in the game that carries the key.
//   node tools/skmap2/survey_2026_12_13.js [out.json]     prints one line per featured skill; writes the full index to out.json
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const MS = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'map-skills.json'), 'utf8')).maps;
const ALIAS = { inspire: ['inspiring'], 'sleep powder': ['sleepPowder'], 'electric bolt': ['shockBolt'], spawn: ['spawner'], tangle: ['tangle'], 'fire bolt': ['fireBolt'],
  desparado: ['desperado'], 'fire arrow': ['fireArrow'], 'poison bolt': ['poisonBolt'], scavenger: ['scavenge'], 'ice bolt': ['iceBolt'], salvager: ['salvage'], refinement: ['refining'],
  cleave: ['sweep'], sweep: ['sweepWide'], excavate: ['excavate'], bloom: ['bloomCopy'], echolocation: ['sonar'], leech: ['sap'], stampede: ['overwhelm'], 'crab claw': ['crabClaws'],
  constrict: ['strangle'], venomous: ['poison'], stun: ['stunOnHit'], 'sleep dart': ['dart'], embrittle: ['brittle'], fragile: ['fragile', 'brittleHit'], 'ice blast': ['blast'], acid: ['acidBolt'],
  'electric blast': ['shockBlast'], hasten: ['haste'], regenerate: ['regen'], 'water blast': ['waterBlast'] };
const want = Object.entries(MS).filter(([, r]) => r.number != null && r.number <= 40).map(([id, r]) => ({ n: r.number, id, names: (r.featured || []).map(s => s.replace(/\s*\(.*\)\s*$/, '').trim()), ph: r.placeholders || [] }));
(async () => {
  const pw = require('playwright'), b = await pw.chromium.launch(process.env.BW_CHROMIUM ? { executablePath: process.env.BW_CHROMIUM } : {}), p = await b.newPage();
  await p.goto('file://' + path.join(ROOT, 'index.html')); await p.waitForFunction(() => typeof mpEntry === 'function' && typeof ux8CardSkillKeys === 'function', null, { timeout: 120000 });
  const res = await p.evaluate(([want, ALIAS]) => {
    const defs = getCardDefs(), low = s => String(s || '').toLowerCase(), fk = k => typeof eng35FusedKey === 'function' ? eng35FusedKey(k) : k;
    const byLabel = new Map(); SKILL_DEFS.concat(PASSIVE_DEFS).forEach(d => { if (!d || !d.key || d.retired) return; const l = low(codexSkillName(d.key)); if (!byLabel.has(l)) byLabel.set(l, new Set()); byLabel.get(l).add(fk(d.key)); });
    const keysOf = id => defs[id] ? ux8CardSkillKeys(defs[id]) : [];
    const listsOf = {}; Object.keys((MAP_POOLS_BASE || {}).maps || {}).forEach(mid => { const n = mapNumberOf(mid); (mpEntry(mid).cards || []).forEach(id => { (listsOf[id] = listsOf[id] || []).push(n == null ? mid : n); }); });
    const nodesOf = mid => { const m = CONQUEST_MAPS.find(x => x.id === mid); return (m && m.nodes) || []; };
    const allKeys = new Set(), out = { maps: [], carriers: {} };
    want.forEach(w => {
      const cards = mpEntry(w.id).cards || [], nodes = nodesOf(w.id);
      const feats = w.names.map(nm => { const l = low(nm); let ks = ALIAS[l] ? ALIAS[l].slice() : null; if (!ks) { const c = byLabel.get(l) || byLabel.get(l + 's') || byLabel.get(l.replace(/s$/, '')); ks = c ? [...c] : []; }
        ks.forEach(k => allKeys.add(k));
        const on = cards.filter(id => keysOf(id).some(x => ks.includes(x.key))).map(id => ({ id, lvl: Math.min(...keysOf(id).filter(x => ks.includes(x.key)).map(x => x.lvl)) }));
        const fights = nodes.filter(nd => Object.keys(nd.deck || {}).some(id => on.some(o => o.id === id))).map(nd => nd.key);
        return { name: nm, keys: ks, list: on, fights, ph: w.ph.some(x => low(x).startsWith(l)) }; });
      out.maps.push({ n: w.n, id: w.id, listSize: cards.length, nodes: nodes.map(nd => ({ key: nd.key, kind: nd.kind || nd.type || '', deck: nd.deck, leaders: nd.leaders })), feats, cards });
    });
    allKeys.forEach(k => { out.carriers[k] = Object.keys(defs).filter(id => keysOf(id).some(x => x.key === k)).map(id => { const d = defs[id]; return { id, name: d.name, r: d.rarity, a: d.attack, h: d.health, ob: cardObtainMap(d), lists: listsOf[id] || [], lvl: keysOf(id).find(x => x.key === k).lvl, ua: !!d.unattainable }; }); });
    return out;
  }, [want, ALIAS]);
  await b.close();
  res.maps.forEach(m => m.feats.forEach(f => console.log(`${String(m.n).padStart(2)} ${m.id.padEnd(4)} ${f.name.padEnd(16)} [${f.keys.join(',')}] list ${f.list.length}: ${f.list.map(o => o.id + (o.lvl ? '@L' + o.lvl : '')).join(' ')} | fights ${f.fights.length}${f.ph ? ' (placeholder)' : ''}`)));
  if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(res, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
