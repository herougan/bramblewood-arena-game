#!/usr/bin/env node
// card_data.js — the data behind the hub's 🎴 Cards and 🗺️ Biomes tabs (2026-12-06, package HUB5X; owner 12-06 02:53: "condense the master hub ...
// fusing things into one tab. I expect 5-7 tabs only"). Prints one JSON object on stdout; tools/hub/build_hub.py runs it and writes nothing else from it.
//   node tools/hub/card_data.js            (needs the built game, index.html, and Chromium: the card text is the game's own wording)
// Read inside the built game (file://index.html), as tools/hub/effects_cards_0_20.js does:
//   cards   every card of the game's defs: name, rarity, species, source, first map (cardObtainMap) and map list (cardFirstMapList), basic pack
//           (basicPackTierOf), base level, and per level (base..10) its Attack / Health (statsAtLevel) and its skill lines (describeEffects on
//           effectsAtLevel, terse: the lines the card shows in play). Admin mode is on, so no skill is masked as "?".
//   skills  every skill definition: key, label, icon, category, its text with N for the number (skillText)
//   maps    every Conquest map: number (mapNumberOf), side map or not, day and night (mapDayNight), blurb, its fights (key, name, kind) and field
//           names (canonical/map-fields.json ids and the side maps' mapField keys, named by the game's FIELD_TEXT)
// Read in node: each card's budget use (cap 1, x1 / N) at Level 1 and Level 10 from tools/budget3/lib_2026_12_03.js (the budget tests' reading).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');

function budget(){
  const out = {};
  try{
    const L = require(path.join(ROOT, 'tools', 'budget3', 'lib_2026_12_03.js')), ctx = L.load(), cards = L.J('canonical/cards.json');
    cards.forEach(c=>{ if(c.token || c.test || typeof c.attack !== 'number' || typeof c.health !== 'number') return;
      try{ const r = L.reading(ctx, c), at = l=> r.rows.find(x=> x.L === l);
        const a = at(1), b = at(10); out[c.id] = [a ? Math.round(a.u1 * 100) : null, b ? Math.round(b.u1 * 100) : null, r.status]; }catch(e){} });
  }catch(e){ process.stderr.write('card_data: budget not read: ' + e.message + '\n'); }
  return out;
}

(async()=>{
  const fields = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'map-fields.json'), 'utf8')).maps || {};
  const pw = require('playwright'), b = await pw.chromium.launch(), p = await b.newPage();
  await p.route(/^https?:/, r=> r.abort()); // the canonical files only: no live rows (Supabase) and no CDN, so two builds read the same cards
  await p.goto('file://' + path.join(ROOT, 'index.html'));
  await p.waitForFunction(()=> typeof describeEffects === 'function' && typeof effectsAtLevel === 'function' && typeof CONQUEST_MAPS !== 'undefined', null, {timeout: 90000});
  await p.evaluate(()=> ensureGroup('admin')); // 2026-12-30 (OPT1): the admin tables (FXL_FIELDS) come with the admin group
  const data = await p.evaluate((FIELDS)=>{
    try{ adminModeEnabled = true; }catch(e){}
    const strip = s=> String(s == null ? '' : s).replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
    const words = k=> String(k).replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/^./, c=> c.toUpperCase());
    const keyOf = {};
    const fname = k=>{ try{ const f = FIELD_TEXT[k] || FIELD2[k]; if(f && f.name) return f.name; }catch(e){} keyOf[words(k)] = k; return words(k); };  // 2026-12-06 (HUB6): + FIELD2 (the newer fields)
    const raw = CARD_DEFS_BASELINE, cards = [];
    Object.keys(raw).forEach(id=>{ const d = raw[id]; if(!d || d.pool) return;
      let base = 1, om = null, ml = null, pk = 0, src = '';
      try{ base = cardBaseLevel(d); }catch(e){}
      try{ om = cardObtainMap(d); if(!(om >= 0 && om < 900)) om = null; }catch(e){}
      try{ ml = cardFirstMapList(d); }catch(e){}
      try{ pk = basicPackTierOf(d) || 0; }catch(e){}
      try{ src = cardSourceOf(d).kind || ''; }catch(e){}
      const lv = [], keys = new Set(); let prev = null;
      for(let L = Math.min(base, 10); L <= 10; L++){
        let fx = d.effects || {}, st = {attack: d.attack, health: d.health}, lines = [];
        try{ fx = effectsAtLevel(d, L); }catch(e){}
        try{ st = statsAtLevel(d, L); }catch(e){}
        try{ lines = describeEffects(Object.assign({}, d, {effects: fx}), null, {terse: true}).map(strip).filter(Boolean); }catch(e){}
        Object.keys(fx || {}).forEach(k=>{ const v = fx[k]; if(v != null && v !== false && v !== 0) keys.add(k); });
        const sig = lines.join('\n');
        // 2026-12-06 (HUB5Xb): the plain skill numbers at this level ({key: N}), for the card detail's Edit mode; left out when there are none
        const nv = {}; Object.keys(fx || {}).forEach(k=>{ if(typeof fx[k] === 'number' && k !== 'triggers') nv[k] = fx[k]; });
        const row = [L, st.attack, st.health, sig === prev ? null : lines]; if(Object.keys(nv).length) row.push(nv);
        lv.push(row); prev = sig;
      }
      cards.push({id, n: d.name, i: d.icon || '', r: d.rarity || '', sp: d.species || '', an: d.animal || '', ar: (d.archetypes || []).slice(0, 6), src, om, ml: ml ? [ml.n, ml.loc] : null, pk,
        b: base, c: d.cost || 0, w: d.wait || 0, ks: [...keys].filter(k=> k !== 'triggers').sort(), trig: ((d.effects || {}).triggers || []).length,
        beam: ((d.effects || {}).triggers || []).filter(t=> t.do === 'positionBeam').map(t=> t.dmgType || 'magic'),  // 2026-12-24 (HUBPREM1): the engine's default is magic
        tok: !!d.token, test: !!d.test, hid: !!d.hidden, un: !!d.unattainable, egg: (()=>{ try{ return isEasterEgg(d); }catch(e){ return !!d.easterEgg; } })(),
        fl: d.flavor || '', as: (()=>{ try{ return artSig(d.art); }catch(e){ return ''; } })(), lv});  // 2026-12-06 (HUB6b): the game's own art stamp, to hide an art flag once the art changed
    });
    const skills = [], seen = new Set();
    [].concat(typeof SKILL_DEFS !== 'undefined' ? SKILL_DEFS : [], typeof PASSIVE_DEFS !== 'undefined' ? PASSIVE_DEFS : []).forEach(s=>{
      if(!s || !s.key || seen.has(s.key)) return; seen.add(s.key);
      let txt = ''; try{ txt = strip(skillText(s, s.kind === 'twoNumber' ? ['N', 'N'] : 'N', {})); }catch(e){ try{ txt = strip(s.desc('N')); }catch(e2){} }
      skills.push({k: s.key, l: s.label || s.key, i: (typeof SKILL_ICON !== 'undefined' && SKILL_ICON[s.key]) || '', cat: s.category || '', txt, el: typeof SKILL_ELEMENT !== 'undefined' && SKILL_ELEMENT[s.key] || '', ret: s.retired ? 1 : 0});  // 2026-12-24 (HUBPREM1): the game's own element of the skill
    });
    const maps = CONQUEST_MAPS.map(m=>{
      let num = null, dn = 'cycle'; try{ num = mapNumberOf(m.id); }catch(e){} try{ dn = mapDayNight(m.id); }catch(e){}
      const F = FIELDS[m.id], mf = m.mapField || {};
      const pool = F && F.pool ? F.pool.map(fname) : Object.keys(mf).filter(k=> mf[k] === true).map(fname).concat(typeof mf.field === 'string' ? [fname(mf.field)] : []);
      return {id: m.id, num, name: m.name, icon: m.icon || '', side: !!(m.side || m.sub || m.parent || m.endless || m.subMap), blurb: strip(m.blurb || ''), dn, pool,
        fights: (m.nodes || []).map(n=> ({key: n.key, name: n.name || '', kind: n.kind || '', deck: Object.keys(n.deck || {}), fields: F && F.fights && F.fights[n.key] ? (F.fights[n.key].fields || []).map(fname) : []}))};
    });
    let mainIds = []; try{ mainIds = mainConquestMaps().map(m=> m.id); }catch(e){}
    // 2026-12-06 (HUB6): each field's name -> the game's own player text (FIELD_TEXT), for the Field premieres table
    const ftext = {}; try{ Object.keys(FIELD_TEXT).forEach(k=>{ const f = FIELD_TEXT[k]; if(f && f.name && f.text && !ftext[f.name]) ftext[f.name] = strip(f.text); });
      Object.keys(FIELD2).forEach(k=>{ const f = FIELD2[k], x = f && (f.text || f.codex || f.short); if(f && f.name && x && !ftext[f.name]) ftext[f.name] = strip(x); }); }catch(e){}
    // the game's three field catalogues (the Lab / ruleset / environment-card lists) name the rest
    try{ [FXL_FIELDS, ARENA_RULESETS, FIELD_EFFECTS].forEach(L=> (L || []).forEach(f=>{ let x = ''; try{ x = typeof f.text === 'function' ? f.text() : f.text; }catch(e){} if(f && f.name && x && !ftext[f.name]) ftext[f.name] = strip(x); })); }catch(e){}
    // the dynamic rows (fieldConditionRows) name the rest: Swamp Fever, Midsummer, Gale ... ; the first row of {key: true} (or the key's own value) is its text
    try{ Object.keys(keyOf).forEach(n=>{ if(ftext[n]) return; const k = keyOf[n];
      for(const v of [true, 1, 'blind', 'windy']){ let rows = []; try{ rows = fieldConditionRows({[k]: v}) || []; }catch(e){} const row = rows.find(r=> r.key === k || r.name === n) || rows[0]; if(row && row.text){ ftext[n] = strip(row.text); if(row.name && row.name !== n) ftext[row.name] = ftext[row.name] || strip(row.text); break; } } }); }catch(e){}
    return {cards, skills, maps, mainIds, ftext};
  }, fields);
  await b.close();
  const bud = budget();
  data.cards.forEach(c=>{ const x = bud[c.id]; if(x){ c.u1 = x[0]; c.u10 = x[1]; c.bst = x[2]; } });
  let sha = ''; try{ sha = require('child_process').execSync('git log -1 --format=%h -- index.html', {cwd: ROOT}).toString().trim(); }catch(e){}
  data.game = sha;
  process.stdout.write(JSON.stringify(data));
})().catch(e=>{ process.stderr.write('card_data: ' + (e && e.stack || e) + '\n'); process.exit(1); });
