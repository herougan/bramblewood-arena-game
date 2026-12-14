#!/usr/bin/env node
// 2026-12-14 (package SKPREM1, owner 12-14 15:32: "assign cards FIRST, then redesign them according to our limitations - which is, at most these
// premier skills, but you can have carried skills"): each card's home map (the first main map 0-40 whose MAP list holds it; a card only on a
// submap list counts from the map that unlocks it) and its skills at Levels 0-10 (effects, levelSkills, levelBonus skills; fused keys) against
// the premier map of each skill (the first MAP_FOCUS_SKILLS row holding it, i.e. canonical/map-skills.json "featured"). Read inside the built game
// (index.html) so keys, labels and lists are the game's own. Special / lord skills (MAP_SPECIAL_SKILL_NAMES, map-skills ridesAlong) are left
// out (a later specials pass); a featured skill counts by its premiere even when it is also a map's special (Carnage, Bulwark ...). A skill on
// no row is "unranked" (listed, not a violation). A when-hit Embolden / Enfeeble, Unearth (Excavate's raise form) and the never-swing Arrow (Archer)
// count as their skill.
//   node tools/skprem1/assign_2026_12_14.js [out.json]      default docs/design/skprem1/assign.json; prints violations per map
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), OUT = process.argv[2] || path.join(ROOT, 'docs', 'design', 'skprem1', 'assign.json');
const MS = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'map-skills.json'), 'utf8')).maps;
const OBT = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'card-obtain-maps.json'), 'utf8')).maps;
const OWNER = new Set((JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'pipeline', 'config.json'), 'utf8')).refit || {}).ownerCards || []);
const rides = [].concat(...Object.values(MS).map(r => String(r.ridesAlong || '').split(/[;,]/).map(s => s.replace(/rides along/i, '').trim().toLowerCase()).filter(Boolean)));
(async () => {
  const pw = require('playwright'), b = await pw.chromium.launch(process.env.BW_CHROMIUM ? { executablePath: process.env.BW_CHROMIUM } : {}), p = await b.newPage();
  await p.goto('file://' + path.join(ROOT, 'index.html')); await p.waitForFunction(() => typeof mpEntry === 'function' && typeof ux8CardSkillKeys === 'function', null, { timeout: 120000 });
  const res = await p.evaluate(([rides]) => {
    const defs = getCardDefs(), fk = k => typeof eng35FusedKey === 'function' ? eng35FusedKey(k) : k, nm = k => codexSkillName(k);
    const FAMILY = { emboldenHit: 'embolden', enfeebleHit: 'enfeeble', archer: 'arrow', unearth: 'excavate' }; // a when-hit / raise / never-swing form counts as its skill
    const prem = {}; Object.keys(MAP_FOCUS_SKILLS).map(Number).sort((a, b) => a - b).forEach(n => MAP_FOCUS_SKILLS[n].forEach(k => { if (prem[k] == null) prem[k] = n; }));
    const special = new Set([].concat(...Object.values(MAP_SPECIAL_SKILL_NAMES)).map(s => s.toLowerCase()).concat(rides));
    const keysOf = d => { const out = ux8CardSkillKeys(d).map(x => ({ key: x.key, lvl: x.lvl })), seen = new Set(out.map(x => x.key));
      // a skill only a levelBonus step brings (the game's effectsAtLevel at Levels 0-10, keys by ui18CardSkillKeys)
      for (let L = 0; L <= 10; L++) ui18CardSkillKeys({ effects: effectsAtLevel(d, L) }).forEach(x => { if (!seen.has(x.key)) { seen.add(x.key); out.push({ key: x.key, lvl: L, viaBonus: true }); } });
      return out; };
    const mains = mainConquestMaps().map(m => ({ id: m.id, n: mapNumberOf(m.id) })).filter(x => x.n != null && x.n >= 0 && x.n <= 40).sort((a, b) => a.n - b.n);
    const firstMain = {}, firstAny = {};
    mains.forEach(({ id, n }) => { let e = {}; try { e = mpEntry(id); } catch (er) { }
      (e.cards || []).forEach(c => { if (firstMain[c] == null) firstMain[c] = n; if (firstAny[c] == null || firstAny[c] > n) firstAny[c] = n; });
      Object.values(e.submaps || {}).forEach(ids => (ids || []).forEach(c => { if (firstAny[c] == null || firstAny[c] > n) firstAny[c] = n; })); });
    const cards = Object.keys(defs).filter(id => firstMain[id] != null || firstAny[id] != null).filter(id => firstMain[id] != null || Math.max(firstAny[id], cardObtainMap(defs[id]) || 0) <= 40).map(id => { const d = defs[id];
      const ob = cardObtainMap(d), home = firstMain[id] != null ? firstMain[id] : Math.max(firstAny[id], ob || 0); // a submap-only card: from the map that unlocks it, or later if it is obtainable later (the Glimmer Depths open at Map 21)
      const skills = keysOf(d).map(x => { const label = nm(x.key), sp = special.has(String(label).toLowerCase()), pm = prem[x.key] != null ? prem[x.key] : prem[FAMILY[x.key]];
        const cls = pm == null ? (sp ? 'special' : 'unranked') : pm > home ? 'later' : pm === home ? 'premier' : 'carried'; return Object.assign(x, { label, prem: pm == null ? null : pm, cls }); });
      return { id, name: d.name, rarity: d.rarity, kind: typeof cardKindOf === 'function' ? cardKindOf(d) : '', base: typeof cardBaseLevel === 'function' ? cardBaseLevel(d) : null,
        home, onMain: firstMain[id] != null, obtainInGame: ob, faction: typeof isFactionPoolDef === 'function' ? !!isFactionPoolDef(d) : false, skills }; });
    return { prem, special: [...special], cards };
  }, [rides]);
  await b.close();
  res.cards.forEach(c => { c.obtain = OBT[c.id] != null ? OBT[c.id] : null; c.owner = OWNER.has(c.id); c.violations = c.skills.filter(s => s.cls === 'later'); c.unranked = c.skills.filter(s => s.cls === 'unranked'); });
  res.cards.sort((a, b) => a.home - b.home || a.name.localeCompare(b.name));
  const band = n => n <= 20 ? '0-20' : '21-40', sum = { cards: res.cards.length, byBand: {} };
  res.cards.forEach(c => { const s = sum.byBand[band(c.home)] = sum.byBand[band(c.home)] || { cards: 0, violating: 0, violations: 0, owner: 0, unranked: 0 };
    s.cards++; if (c.violations.length) { s.violating++; s.violations += c.violations.length; if (c.owner) s.owner++; } if (c.unranked.length) s.unranked++; });
  const out = { _about: 'SKPREM1 (2026-12-14): card -> home map (first main map 0-40 list; submap-only cards from the unlocking map or their obtain map if later) and skills at Levels 0-10 vs each skill\'s premier map (MAP_FOCUS_SKILLS). cls: premier / carried / later (a violation) / unranked (on no row) / special (excluded). obtain = canonical/card-obtain-maps.json. Generated by tools/skprem1/assign_2026_12_14.js.',
    generated: new Date().toISOString(), summary: sum, premierMap: res.prem, specialLabels: res.special, cards: res.cards };
  fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
  console.log(JSON.stringify(sum));
  res.cards.filter(c => c.violations.length).forEach(c => console.log(`${String(c.home).padStart(2)} ${c.id.padEnd(30)} ${c.owner ? 'OWNER ' : ''}${c.violations.map(v => `${v.label}(${v.key}${v.lvl ? '@L' + v.lvl : ''}) prem ${v.prem}`).join(', ')}`));
  const ur = {}; res.cards.forEach(c => c.unranked.forEach(s => { (ur[s.key] = ur[s.key] || []).push(c.home + ':' + c.id); }));
  console.log('unranked:', Object.entries(ur).sort((a, b) => b[1].length - a[1].length).map(([k, v]) => `${k} ${v.length}`).join(', '));
  const mism = res.cards.filter(c => c.obtain != null && c.obtain !== c.home); console.log('home != obtain map:', mism.length, mism.slice(0, 15).map(c => `${c.id} ${c.home}/${c.obtain}`).join(', '));
})().catch(e => { console.error(e); process.exit(1); });
