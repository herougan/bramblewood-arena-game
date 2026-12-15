// balance_edit_tab.js — the budget, card and monster editors, inlined into .hub/index.html by tools/hub/build_hub.py after bramblewood-budget.js
// (window.BramblewoodBudget), tools/skill_costs.js (window.SkillCosts), SC_SEED (canonical/skill-costs.json without its history notes), SC_CARDS (the cards
// the balance tools measure) and HB_DATA (each card's obtain map, the BR weights), all built by build_hub.py; the special monsters' rows are lazy/monsters.json.
// 2026-10-19 (package HB, owner 17:44: "Where is our balance, monsters, and skills file -> can it be put into the artefact for my assessment. Also s.t. i can
// edit the values"): it was the 🎚️ Budget & stats tab. 2026-12-06 (package HUB5Xb): the six-tab hub (HUB5X) dropped that tab; its parts now sit where they fit:
//   Budget constants   🎴 Cards -> 🧮 Skills and costs -> 📐 Budget constants (#hbHost): every constant as a number input; any edit recomputes, in the page, every
//                      card's Base, N, budget use (2A+H+S as a % of N at Level 1) and band, lists the cards that flip, and an N(L) table for a few Bases.
//   Card Edit mode     🎴 Cards -> a card's detail -> ✏️ Edit (hub.cardEditor, opened by hub_app.js): Attack, Health, Wait, the skill numbers per level and a
//                      note for its creatorNote, with the card's budget use recomputed as you type.
//   Special monsters   🗺️ Biomes -> 👹 Special monsters (#hbMonHost): canonical/special-monsters.json (package RJ), stats editable, score, N needed, equivalent card, BR.
// Edits persist in the artifact's db, the cost editor's pattern (await claude.use("db"), one onSnapshot per collection, one write at a time per doc, 600 ms
// debounce). Same collections and document shapes as before (tools/hub/pull_balance_edits.md, tools/hub/apply_balance_edits.js):
//   budgetEdits   doc id = the constant: {key, value, prev, updatedAt}
//   cardEdits     doc id = card id: {id, name, attack, health, wait, prev: {attack, health, wait}, note, updatedAt}; with number edits also skills
//                 {"<level>": {key: N}} (from that level on the skill's number is N, up to its next step), prev.skills (the file's numbers there) and base
//                 (the card's first level). wait and skills are new with HUB5Xb; apply_balance_edits.js reads both.
//   monsterEdits  doc id = the monster's key: {key, id, name, group, where, attack, health, prev: {attack, health}, note, source, updatedAt}
// A doc back at the file's values (and no note) is deleted. The files are always the seeds, never the db. Without db the editors still work for this visit
// and offer Copy JSON (the shape apply_balance_edits.js reads).
(function(){
  const $ = id=> document.getElementById(id);
  const esc = s=> String(s==null ? '' : s).replace(/[&<>"]/g, c=> ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
  const hub = window.hub, SC = window.SkillCosts, BB = window.BramblewoodBudget;
  if(!hub || !SC || !BB || typeof HB_DATA === 'undefined' || typeof SC_SEED === 'undefined' || typeof SC_CARDS === 'undefined') return;
  const r1 = v=> Math.round(v * 10) / 10, r2 = v=> Math.round(v * 100) / 100, EPS = 1e-9;
  const fmt = v=> v == null || !isFinite(v) ? '–' : String(r2(v));
  const pc = v=> isFinite(v) ? Math.round(100 * v) + '%' : '–';

  // ---------- the budget constants ----------
  const FILEB = SC_SEED.budget || {}, DEF = BB.DEFAULTS || {};
  const HAS_MAP = DEF.perMap != null; // the helper has the Map term (BF3); without it the page adds perMap × Map itself
  const CONST = [ // [key, label, what it does, input step]
    ['base', 'Base', 'the number every Base starts from', 0.5],
    ['perRarity', 'Rarity', '× the rarity rank (the values below)', 0.5],
    ['perWait', 'Wait', '× Wait', 0.5], ['perWait2', 'Wait²', '× Wait²', 0.1],
    ['perLumber', 'Lumber', '× Lumber', 0.5], ['perLumber2', 'Lumber²', '× Lumber²', 0.1],
    ['perRitual', 'Ritual', '× Ritual points', 0.5],
    ['perMap', 'Map', '× the map where the card becomes obtainable', 0.05],
    ['scale', 'N × (scale)', 'BF5 (owner 21:36): the whole N times this; 0.5 halves it', 0.05],
    ['plainBonus', 'N × (no abilities)', 'BF5 (10-21): a card with no abilities at all', 0.01], ['lightBonus', 'N × (only light abilities)', 'BF5 (10-21): only Flying, Tide, Diurnal / Nocturnal / Crepuscular', 0.01],
    ['fragileUse', 'Purblind ×', 'BF7 (10-22): a Purblind card\'s caps, both left sides × this (more stats); Fragile is a priced skill since BALDEC1 (12-15)', 0.05],
    ['levelLinDiv', 'Level ÷ (in Base)', 'N = (Base + L ÷ this) × …', 1],
    ['levelDiv', 'Level ÷ (growth)', '… × (1 + L ÷ this)', 1],
    ['zeroPenalty', 'Level 0 penalty', 'N at Level 0 = Base − this', 0.5],
    ['missMult', 'Half-miss ×', 'the stat terms (2A+H, A·H; not S, BF7 10-22) × this per Evasive, Swift, Flying, Shadow, Blind', 0.05],
    ['bandLow', 'Band: well under at', 'a card is well under when f×((2A+H)×m+S) ≤ this × N; over when f×((2A+H)×m+S) > N or f×(A·H×m+S·|S|) > (N/3)² (BF6, owner 15:15; BF7 10-22)', 0.05]];
  const FALLBACK = {perMap: 0, bandLow: 0.6};
  const SEEDB = {}; CONST.forEach(([k])=> SEEDB[k] = FILEB[k] != null ? +FILEB[k] : DEF[k] != null ? +DEF[k] : FALLBACK[k]);
  const NOTFILE = k=> FILEB[k] == null && DEF[k] == null; // shown, but neither file has it yet
  const bEd = {}; // key -> value
  const cfgOf = ed=>{ const c = Object.assign({}, FILEB, SEEDB); Object.assign(c, ed || {}); return c; };
  const bVal = k=> k in bEd ? bEd[k] : SEEDB[k];

  // ---------- cards ----------
  const RN = {starter:'Base', common:'Common', uncommon:'Uncommon', rare:'Rare', veryrare:'Very Rare', superrare:'Super Rare', epic:'Epic', heroic:'Heroic', unique:'Unique', legendary:'Legendary', mythic:'Mythic', ancient:'Ancient', divine:'Divine', void:'Void', daemonic:'Daemonic', quest:'Quest', questunique:'Quest Unique', special:'Special'};
  const rarName = r=> RN[r] || (r || 'No rarity');
  const HALF = SC_SEED.halfMiss || BB.HALF_MISS || [];
  const calc = SC.make(SC_SEED);
  const cards = SC_CARDS.filter(x=> x.id in HB_DATA.cards).map(x=> ({id:x.id, name:x.n, rarity:x.r || null, cost:x.c, wait:x.w, attack:x.a, health:x.h, effects:x.e || {},
    faction:x.faction, basic:x.basic, tutorial:x.tutorial, quest:x.quest, source:x.k ? {kind:x.k} : undefined, mapN: +HB_DATA.cards[x.id] || 0, halves: HALF.filter(k=> (x.e || {})[k]).length}));
  const CBY = {}; cards.forEach(c=> CBY[c.id] = c);
  const cEd = {}; // id -> {attack, health, wait, skills: {L: {key: N}} | null, note}
  const statsOf = c=>{ const e = cEd[c.id]; return {attack: e && e.attack != null ? e.attack : c.attack, health: e && e.health != null ? e.health : c.health, wait: e && e.wait != null ? e.wait : c.wait}; };
  // 2026-12-06 (HUB5Xb): the S the budget reads (Level 1, the card's effects) takes the owner's number edits at Levels 0 and 1 for the skills in its effects
  function fxOf(c){ const sk = cEd[c.id] && cEd[c.id].skills; if(!sk) return c.effects; const fx = Object.assign({}, c.effects);
    Object.keys(sk).map(Number).filter(L=> L <= 1).sort((a, b)=> a - b).forEach(L=> Object.keys(sk[L]).forEach(k=>{ if(k in fx) fx[k] = sk[L][k]; })); return fx; }
  const sCache = {};
  function sOf(c, A, fx){ const k = c.id + '|' + A + (fx === c.effects ? '' : '|' + JSON.stringify(fx)); if(!(k in sCache)) sCache[k] = calc.cardS(fx, Object.assign({}, c, {attack: A, effects: fx})); return sCache[k]; }
  function baseOf(d, cfg, M){ const b = BB.baseOf(Object.assign({}, d, {obtainMap: M || 0}), cfg); return HAS_MAP ? b : r2(b + (+cfg.perMap || 0) * (M || 0)); }
  const st = {bq: '', mq: '', mv: 'all', mg: '*', mkey: 'over', mdir: -1, mopen: null};
  const LEVEL = 1; // N at Level 1, as the old tab's default
  function statusOf(x1, x2, N, cfg){ const N2 = r2(BB.cap2Limit(N, cfg)); /* BF11 */ if(x1 > N + EPS || x2 > N2 + EPS) return 'over'; if(x1 <= (+cfg.bandLow) * N + EPS) return 'under'; return 'in'; }
  // 2026-10-22 (package BF7): the caps' left sides from the helper (BB.capScores: the half-miss m on the stat terms only, Fragile's f on the whole
  // left side), N x the card's N multiplier (BB.nMultOf) and an Archer's Attack at 0, as tools/skill_costs.js budget() does
  function evalCard(c, cfg, s, fx){ const A = +s.attack || 0, H = +s.health || 0, sc = sOf(c, A, fx), m = Math.pow(+cfg.missMult, c.halves), L = LEVEL, e = c.effects || {}, Ae = (e.archer && !(Number(e.archer) < 0)) ? 0 : A;
    const base = baseOf(Object.assign({}, c, {wait: s.wait != null ? s.wait : c.wait}), cfg, c.mapN), N = r2(BB.nAt(base, L, cfg) * (BB.nMultOf ? BB.nMultOf(e, cfg) : 1)), N2 = r2(BB.cap2Limit(N, cfg)), cs = BB.capScores(Ae, H, sc.S, e, cfg, {m}), x1 = cs.x1, x2 = cs.x2 /* 2026-10-21 (BF6, owner 15:15: "for the cap-2, it should be AxH+SxS instead"): cap 2 is A·H + S·|S| */;
    return {base, L, N, N2, S: sc.S, parts: sc.parts, missing: sc.missing, m, x1, x2, status: statusOf(x1, x2, N, cfg), share: x1 / N}; }
  let FILE = {}, NOW = {};
  function recomputeFile(){ const cfg = cfgOf(null); FILE = {}; cards.forEach(c=> FILE[c.id] = evalCard(c, cfg, c, c.effects)); }
  function recompute(){ const cfg = cfgOf(bEd); NOW = {}; cards.forEach(c=> NOW[c.id] = evalCard(c, cfg, statsOf(c), fxOf(c))); }

  // ---------- monsters ----------
  const RW = HB_DATA.ratingWeight || {}, LEG = BB.LADDER.indexOf('legendary');
  const brAs = (rar, L)=>{ const w = RW[BB.LADDER[BB.rankOf(rar)]] || 1, cap = Math.max(11, L), l = Math.max(0, Math.min(cap, L)); return r1(w * (l <= 0 ? 0.7 : 1 + (l - 1) * 0.31)); }; // arena_app.js ratingLevelFactor
  // 2026-12-06 (HUB5Xb): the rows are lazy/monsters.json beside the page (build_hub.py), read when an editor first opens (init)
  let mons = [], monsErr = '';
  const MBY = {};
  function loadMons(){ let rows = [];
    try{ rows = JSON.parse(window.hubGet('lazy/monsters.json')); }catch(e){ monsErr = 'Could not load lazy/monsters.json (a page opened straight from disk cannot fetch: serve the folder).'; }
    mons = rows.map(r=> Object.assign({}, r, {halves: r.mm > 1 ? Math.max(1, Math.round(Math.log(r.mm) / Math.log(+SEEDB.missMult || 1.5))) : 0})); mons.forEach(r=> MBY[r.key] = r); }
  const mEd = {}; // key -> {attack, health, note}
  const mStats = r=>{ const e = mEd[r.key], s = r.st || {}; return {attack: e && e.attack != null ? e.attack : s.attack, health: e && e.health != null ? e.health : s.health}; };
  function evalMon(r, cfg, s){
    const A = +s.attack || 0, H = +s.health || 0, m = Math.pow(+cfg.missMult, r.halves), S = +r.S || 0, d = {rarity: r.st.rarity, wait: r.st.wait || 0, cost: r.st.cost || 0, effects: {}};
    const cs = BB.capScores(A, H, S, null, cfg, {m, f: r.f || 1}) /* BF7 (10-22): m on the stats only */, x1 = cs.x1, x2 = cs.x2 /* BF6: cap 2 A·H + S·|S| */, need = r2(Math.max(x1, 3 * Math.sqrt(Math.max(0, x2))));
    const nAt = (dd, L)=> BB.nAt(baseOf(dd, cfg, r.map), L, cfg), holds = N=> x1 <= N + EPS && x2 <= BB.cap2Limit(N, cfg) + EPS;
    const N = nAt(d, r.lv); let eq = null;
    for(let k = Math.min(LEG, BB.rankOf(d.rarity)); k <= LEG && !eq; k++){ const dd = Object.assign({}, d, {rarity: BB.LADDER[k]}); for(let L = 1; L <= 11; L++) if(holds(nAt(dd, L))){ eq = {rarity: BB.LADDER[k], level: L, past: false}; break; } }
    if(!eq){ const leg = Object.assign({}, d, {rarity: 'legendary'}); let L = 12; for(; L <= 2000 && !holds(nAt(leg, L)); L++); eq = {rarity: 'legendary', level: L, past: true, Y: r2(need / nAt(leg, 11))}; }
    return {x1, x2, need, N, m, ok: holds(N), over: r2(need / N), eq, brP: brAs(eq.rarity, eq.level)}; }
  const eqText = e=> e.past ? `past the cap: Lv ${e.level} Legendary (${e.Y}× a Lv 11 Legendary's N)` : `Lv ${e.level} ${rarName(e.rarity)}`;
  let MFILE = {}, MNOW = {};
  function recomputeMons(){ const c0 = cfgOf(null), c1 = cfgOf(bEd); MFILE = {}; MNOW = {}; mons.forEach(r=>{ MFILE[r.key] = evalMon(r, c0, r.st); MNOW[r.key] = evalMon(r, c1, mStats(r)); }); }

  // ---------- skill numbers per level (the card Edit mode; 2026-12-06, HUB5Xb) ----------
  // rows: the card detail's level rows [L, A, H, lines, {key: N}] (tools/hub/card_data.js); sk: the owner's steps {L: {key: N}}. A number holds from its
  // level up to the next step: the file's own step (a level where its number changes) or an edited one. apply_balance_edits.js writes the same rule.
  function valsFor(rows, sk, k){ let cur, prevF;
    return rows.map((r, i)=>{ const f = (r[4] || {})[k], ed = sk && sk[r[0]] && sk[r[0]][k] != null ? sk[r[0]][k] : null, fStep = f !== undefined && (i === 0 || f !== prevF); prevF = f;
      if(f === undefined){ cur = undefined; return {v: undefined}; }
      if(ed != null){ cur = ed; return {v: ed, step: true, ed: true}; }
      if(fStep || cur === undefined){ cur = f; return {v: f, step: fStep}; }
      return {v: cur, carried: cur !== f}; }); }
  const rowsOf = id=> (ce && ce.id === id ? ce.rows : (hub.cardDetail ? hub.cardDetail(id).lv : null)) || [];

  // ---------- db (the cost editor's pattern) ----------
  let db = null, mode = 'pending'; // pending | on | off | ro
  const timers = {}, busy = {}, chains = {};
  const COLL = {b: 'budgetEdits', c: 'cardEdits', m: 'monsterEdits'};
  const now = ()=> new Date().toISOString();
  function body(kind, key){
    if(kind === 'b'){ if(!(key in bEd)) return null; return {key, value: bEd[key], prev: SEEDB[key], updatedAt: now()}; }
    if(kind === 'c'){ const e = cEd[key], c = CBY[key]; if(!e) return null; const s = statsOf(c);
      const o = {id: key, name: c.name, attack: s.attack, health: s.health, wait: s.wait, prev: {attack: c.attack, health: c.health, wait: c.wait}, note: e.note || '', updatedAt: now()};
      if(e.skills && Object.keys(e.skills).length){ const rows = rowsOf(key), ps = {};
        Object.keys(e.skills).forEach(L=>{ const r = rows.find(x=> String(x[0]) === String(L)); ps[L] = {}; Object.keys(e.skills[L]).forEach(k=> ps[L][k] = r && r[4] && r[4][k] != null ? r[4][k] : null); });
        o.skills = e.skills; o.prev.skills = ps; if(rows.length) o.base = rows[0][0]; }
      return o; }
    const e = mEd[key], r = MBY[key]; if(!e) return null; const s = mStats(r);
    return {key, id: r.id, name: r.name, group: r.g, where: r.where, attack: s.attack, health: s.health, prev: {attack: r.st.attack, health: r.st.health}, note: e.note || '', source: r.src.file ? r.src.file + ' ' + r.src.path : 'computed', updatedAt: now()};
  }
  function save(kind, key){
    if(mode !== 'on') { renderStatus(); return; }
    const t = kind + '|' + key; clearTimeout(timers[t]);
    timers[t] = setTimeout(()=>{ delete timers[t]; busy[t] = true;
      chains[t] = (chains[t] || Promise.resolve()).then(()=>{ const ref = db.collection(COLL[kind]).doc(key), b = body(kind, key); return b ? ref.set(b) : ref.delete(); })
        .then(()=>{ delete busy[t]; renderStatus('Saved'); }, err=>{ delete busy[t];
          if(err && (err.code === 'invalid_argument' || err.code === 'revoked' || err.code === 'not_granted' || err.code === 'permission_denied')){ mode = 'ro'; renderStatus(); }
          else renderStatus('Not saved (' + esc(err && err.code || 'error') + '): try again'); });
    }, 600);
  }
  const pending = (kind, key)=> timers[kind + '|' + key] || busy[kind + '|' + key];
  const numOr = (x, d)=>{ const v = Number(x); return x !== null && x !== undefined && x !== '' && isFinite(v) ? v : d; };
  function skillsIn(x){ if(!x || typeof x !== 'object') return null; const o = {};
    Object.keys(x).forEach(L=>{ if(!/^\d+$/.test(L) || !x[L] || typeof x[L] !== 'object') return; Object.keys(x[L]).forEach(k=>{ const v = Number(x[L][k]); if(x[L][k] !== null && isFinite(v)) (o[L] = o[L] || {})[k] = v; }); });
    return Object.keys(o).length ? o : null; }
  async function connect(){
    let d = null;
    try{ d = window.claude && typeof window.claude.use === 'function' ? await window.claude.use('db') : null; }catch(e){ d = null; }
    if(!d){ mode = 'off'; renderStatus(); return; }
    db = d; mode = 'on'; renderStatus();
    const fail = err=>{ mode = err && err.code === 'revoked' ? 'off' : 'ro'; renderStatus(); };
    try{
      db.collection(COLL.b).onSnapshot(snap=>{ const seen = {};
        snap.docs.forEach(doc=>{ const x = doc.data() || {}, k = doc.id; if(!(k in SEEDB) || typeof x.value !== 'number' || !isFinite(x.value)) return; seen[k] = x.value; });
        Object.keys(SEEDB).forEach(k=>{ if(pending('b', k)) return; if(k in seen && seen[k] !== SEEDB[k]) bEd[k] = seen[k]; else delete bEd[k]; });
        refresh(); }, fail);
      db.collection(COLL.c).onSnapshot(snap=>{ const seen = {};
        snap.docs.forEach(doc=>{ const x = doc.data() || {}, k = doc.id, c = CBY[k]; if(!c) return;
          seen[k] = {attack: numOr(x.attack, c.attack), health: numOr(x.health, c.health), wait: numOr(x.wait, c.wait), skills: skillsIn(x.skills), note: typeof x.note === 'string' ? x.note.slice(0, 500) : ''}; });
        Object.keys(CBY).forEach(k=>{ if(pending('c', k)) return; if(seen[k]) cEd[k] = seen[k]; else delete cEd[k]; });
        refresh(); }, fail);
      db.collection(COLL.m).onSnapshot(snap=>{ const seen = {};
        snap.docs.forEach(doc=>{ const x = doc.data() || {}, k = doc.id, r = MBY[k]; if(!r) return;
          seen[k] = {attack: numOr(x.attack, r.st.attack), health: numOr(x.health, r.st.health), note: typeof x.note === 'string' ? x.note.slice(0, 500) : ''}; });
        Object.keys(MBY).forEach(k=>{ if(pending('m', k)) return; if(seen[k]) mEd[k] = seen[k]; else delete mEd[k]; });
        refresh(); }, fail);
    }catch(e){ mode = 'off'; renderStatus(); }
  }
  let inited = false;
  function init(){ if(inited) return; inited = true; loadMons(); recomputeFile(); recompute(); recomputeMons(); connect(); }

  // ---------- setters ----------
  function setConst(k, v){ if(v === SEEDB[k]) delete bEd[k]; else bEd[k] = v; recompute(); recomputeMons(); save('b', k); updateCE(); }
  const cardBack = (c, e)=> e.attack === c.attack && e.health === c.health && e.wait === c.wait && !e.note && !(e.skills && Object.keys(e.skills).length);
  function setCard(id, patch){ const c = CBY[id], e = Object.assign({attack: c.attack, health: c.health, wait: c.wait, skills: null, note: ''}, cEd[id] || {}, patch);
    if(cardBack(c, e)) delete cEd[id]; else cEd[id] = e; recompute(); save('c', id); }
  // a number typed at level L: kept as a step unless it is what the level reads without it
  function setSkill(id, L, k, v){ const e = cEd[id], sk = JSON.parse(JSON.stringify((e && e.skills) || {})), rows = rowsOf(id);
    if(sk[L]) delete sk[L][k];
    const i = rows.findIndex(r=> String(r[0]) === String(L)), was = i >= 0 ? valsFor(rows, sk, k)[i].v : undefined;
    if(was !== undefined && v !== was) (sk[L] = sk[L] || {})[k] = v;
    Object.keys(sk).forEach(l=>{ if(!Object.keys(sk[l]).length) delete sk[l]; });
    setCard(id, {skills: Object.keys(sk).length ? sk : null}); }
  function setMon(key, patch){ const r = MBY[key], e = Object.assign({attack: r.st.attack, health: r.st.health, note: ''}, mEd[key] || {}, patch);
    if(e.attack === r.st.attack && e.health === r.st.health && !e.note) delete mEd[key]; else mEd[key] = e; recomputeMons(); save('m', key); }

  // ---------- status / copy (one line in each editor) ----------
  function renderStatus(flash){
    const els = document.querySelectorAll('.hb-status'); if(!els.length) return; const n = Object.keys(bEd).length + Object.keys(cEd).length + Object.keys(mEd).length;
    const msg = mode === 'pending' ? 'Connecting to the hub\'s saved edits…'
      : mode === 'on' ? `Edits save to this hub for Claude to apply (${n} edited${flash ? ' · ' + flash : ''}).`
      : `<b>Edits can't be saved here.</b> They last for this visit only; ${n ? n + ' edited · ' : ''}use Copy JSON and paste it to Claude.`;
    els.forEach(el=>{ el.className = 'sc-status hb-status ' + (mode === 'on' ? 'is-on' : mode === 'pending' ? '' : 'is-off');
      el.innerHTML = `<span>${msg}</span><button type="button" class="btn" data-hbcopy>📋 Copy JSON</button><span class="sc-copied" aria-live="polite"></span>`; });
  }
  function editsJSON(){ const docs = (kind, keys)=> keys.map(k=> ({id: k, data: body(kind, k)})).filter(d=> d.data);
    return JSON.stringify({source: 'hub editors (Budget constants, a card\'s Edit mode, Special monsters)', budgetEdits: docs('b', Object.keys(bEd)), cardEdits: docs('c', Object.keys(cEd)), monsterEdits: docs('m', Object.keys(mEd))}, null, 1); }
  function copyJSON(btn){ const text = editsJSON(), box = btn.closest('.hb-status'), out = box && box.querySelector('.sc-copied');
    const fallback = ()=>{ if(out) out.textContent = 'Copy blocked here: select the text below and copy it.'; let ta = box.nextElementSibling;
      if(!ta || !ta.classList.contains('sc-json')){ ta = document.createElement('textarea'); ta.className = 'sc-json'; ta.readOnly = true; ta.setAttribute('aria-label', 'Edits as JSON'); box.after(ta); }
      ta.value = text; ta.focus(); ta.select(); };
    try{ if(!navigator.clipboard || !navigator.clipboard.writeText){ fallback(); return; } navigator.clipboard.writeText(text).then(()=>{ if(out) out.textContent = 'Copied the edits as JSON.'; }, fallback); }catch(e){ fallback(); }
  }
  document.addEventListener('click', e=>{ const b = e.target.closest('.hb-status button[data-hbcopy]'); if(b) copyJSON(b); });
  function refresh(){ recompute(); recomputeMons(); renderStatus(); const a = document.activeElement, typing = a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA');
    // keep a field the owner is typing in: re-render around it only when it isn't inside that editor
    if($('hbBody')){ if(typing && a.closest('#hbBody')){ renderBudgetLive(); CONST.forEach(([k])=> markConst(k)); } else renderBudget(); }
    if($('hbMonBody')){ if(typing && a.closest('#hbMonBody')){ mons.forEach(r=> updateMonRow(r.key)); renderMonSum(); } else renderMonBody(); }
    updateCE(); }

  // ---------- events (Budget constants and Special monsters) ----------
  const numIn = inp=>{ const v = inp.value.trim(); return v === '' || !isFinite(+v) ? null : +v; };
  function onInput(e){ const t = e.target;
    if(t.dataset.const){ const v = numIn(t); if(v == null) return; if(t.dataset.const === 'levelLinDiv' || t.dataset.const === 'levelDiv'){ if(v === 0) return; } setConst(t.dataset.const, v); markConst(t.dataset.const); renderBudgetLive(); return; }
    if(t.dataset.mon){ const v = numIn(t); if(v == null || v < 0) return; setMon(t.dataset.mon, {[t.dataset.stat]: Math.round(v)}); updateMonRow(t.dataset.mon); renderMonSum(); return; }
    if(t.dataset.mnote){ setMon(t.dataset.mnote, {note: t.value.slice(0, 500)}); updateMonRow(t.dataset.mnote); return; }
    if(t.id === 'hbBq'){ st.bq = t.value.trim().toLowerCase(); renderUse(); return; }
    if(t.id === 'hbMq'){ st.mq = t.value.trim().toLowerCase(); renderMonBody(); return; }
  }
  function onChange(e){ const t = e.target;
    if(t.dataset.const){ if(numIn(t) == null) t.value = bVal(t.dataset.const); return; }
    if(t.dataset.mon){ if(numIn(t) == null) t.value = mStats(MBY[t.dataset.mon])[t.dataset.stat]; return; }
    if(t.id === 'hbMg'){ st.mg = t.value; renderMonBody(); }
  }
  function onClick(e){ const t = e.target;
    const rst = t.closest('button[data-reset]'); if(rst){ const k = rst.dataset.reset; delete bEd[k]; recompute(); recomputeMons(); save('b', k); renderBudget(); updateCE(); return; }
    const mr = t.closest('button[data-mreset]'); if(mr){ delete mEd[mr.dataset.mreset]; recomputeMons(); save('m', mr.dataset.mreset); renderMonBody(); return; }
    const msv = t.closest('[data-msv]'); if(msv){ st.mv = msv.dataset.msv; renderMonBody(); return; }
    const th = t.closest('.hb-mt th[data-k]'); if(th){ const k = th.dataset.k; if(st.mkey === k) st.mdir = -st.mdir; else { st.mkey = k; st.mdir = (k === 'name' || k === 'g') ? 1 : -1; } renderMonBody(); return; }
    if(t.closest('input, textarea, button, a, select')) return;
    const tg = t.closest('[data-toggle]'); if(tg){ const id = tg.dataset.toggle; st.mopen = st.mopen === id ? null : id; renderMonBody();
      const again = document.querySelector(`[data-toggle="${CSS.escape(id)}"]`); if(again) again.focus(); }
  }
  function host(id, title, lead){ const h = $(id); if(!h || h.dataset.on) return null; h.dataset.on = 1; init();
    h.innerHTML = `<div class="dec-head"><h2>${title}</h2>${lead}</div><div class="sc-status hb-status" role="status"></div><div id="${id === 'hbHost' ? 'hbBody' : 'hbMonBody'}"></div>`;
    const b = h.lastElementChild; b.addEventListener('input', onInput); b.addEventListener('change', onChange); b.addEventListener('click', onClick);
    b.addEventListener('keydown', e=>{ const tr = e.target.closest('[data-toggle]'); if(tr && e.target === tr && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); tr.click(); } });
    renderStatus(); return b; }

  // ---------- 📐 Budget constants ----------
  function buildBudget(){
    if(!host('hbHost', '📐 Budget constants', `<p>The stat budget's own numbers. Every change recomputes here at once: each card's Base, N, budget use (2A+H+S as a % of N, at Level 1) and whether it is <b>over</b>, <b>in band</b> or <b>well under</b>. Edits save to this hub; Claude applies them to bramblewood-budget.js and canonical/skill-costs.json (tools/hub/pull_balance_edits.md). The files do not change until then.</p>
      <p class="hb-xlink">A card's own Attack, Health, Wait and skill numbers: open it in <a href="#cards" data-tab="cards">🎴 Cards</a>, then ✏️ Edit. What a skill costs: the 🧮 Cost editor view. Raid, boss and Tower monsters: <a href="#monsters" data-tab="monsters">🗺️ Biomes → 👹 Special monsters</a>.</p>`)) return;
    renderBudget(); }
  function rarityChips(cfg){ const per = +cfg.perRarity; return BB.LADDER.slice(0, 12).map((r, i)=> `<span class="chip">${esc(rarName(r))} <b>${fmt(per * i)}</b></span>`).join(' '); }
  function constRow([k, label, what, step]){ const ed = k in bEd, f = SEEDB[k];
    const dis = FILEB[k] != null && DEF[k] != null && +FILEB[k] !== +DEF[k] ? ` · <b class="hb-warn">bramblewood-budget.js says ${esc(DEF[k])}</b>` : '';
    return `<div class="sc-row hb-cr${ed ? ' is-ed' : ''}" data-ckey="${k}"><div class="sc-lb"><b>${esc(label)}</b><small><code>${k}</code> · ${esc(what)}${NOTFILE(k) ? ' · <i>not in the files yet (default ' + esc(f) + ')</i>' : ''}${dis}</small>${k === 'perRarity' ? `<div class="hb-rar" id="hbRar">${rarityChips(cfgOf(bEd))}</div>` : ''}</div>`
      + `<div class="sc-in"><input type="number" step="${step}" inputmode="decimal" data-const="${k}" value="${bVal(k)}" aria-label="${esc(label)}"><span class="sc-seed">file ${esc(f)}</span></div>`
      + `<button type="button" class="hb-rst" data-reset="${k}"${ed ? '' : ' disabled'} aria-label="Reset ${esc(label)} to the file's value">Reset to file</button></div>`; }
  function markConst(k){ const row = document.querySelector(`.hb-cr[data-ckey="${k}"]`); if(!row) return; row.classList.toggle('is-ed', k in bEd); const b = row.querySelector('button[data-reset]'); if(b) b.disabled = !(k in bEd);
    const inp = row.querySelector('input[data-const]'); if(inp && inp !== document.activeElement) inp.value = bVal(k); }
  function renderBudget(){ const el = $('hbBody'); if(!el) return;
    el.innerHTML = `<div class="sc-grid hb-grid"><section class="sc-ed hb-ed" aria-label="Budget constants"><p class="sc-hint">Base = base + Rarity + Wait + Lumber + Ritual + Map terms; N(L) = (Base + L ÷ levelLinDiv) × (1 + L ÷ levelDiv); N(0) = Base − the Level 0 penalty. Both rules allow equal: 2A+H+S ≤ N and A·H+S ≤ (N/3)².</p>
      <div class="sc-rows hb-rows">${CONST.map(constRow).join('')}</div></section>
      <section class="hb-live" aria-label="Live preview"><p class="sc-formula" id="hbFormula"></p><div class="sc-sum" id="hbSum"></div>
      <h3 class="hb-h">N(L) for a few Bases</h3><div class="bal-wrap"><table class="bal-t hb-nt" id="hbNt"></table></div>
      <h3 class="hb-h">Cards that flip <small id="hbFlipN"></small></h3><p class="note">Against the files' numbers and stats, at Level 1. Tap one to open its card (✏️ Edit is in its detail).</p><div class="hb-flips" id="hbFlips"></div>
      <h3 class="hb-h">Every card's budget use <small id="hbUseN"></small></h3><p class="note">2A+H+S as a % of N at Level 1, with your edits and in the files: the biggest moves first, then the fullest.</p>
      <div class="sc-bar"><input type="search" id="hbBq" value="${esc(st.bq)}" placeholder="Find a card…" aria-label="Find a card"></div>
      <div class="bal-wrap hb-wrap"><table class="bal-t sc-t hb-ut"><thead><tr><th>Card</th><th>Map</th><th>Use now</th><th>File</th><th>Band</th></tr></thead><tbody id="hbUse"></tbody></table></div></section></div>`;
    renderBudgetLive();
  }
  function tally(E){ const k = {over: 0, in: 0, under: 0}; cards.forEach(c=> k[E[c.id].status]++); return k; }
  const ST_LABEL = {over: 'over', in: 'in band', under: 'well under'};
  const nameBtn = c=> hub.hasCard && !hub.hasCard(c.id) ? esc(c.name) : `<button type="button" class="cardlink" data-card-open="${esc(c.id)}">${esc(c.name)}</button>`;
  function renderBudgetLive(){
    if(!$('hbSum')) return; const cfg = cfgOf(bEd), c0 = cfgOf(null), a = tally(NOW), b = tally(FILE), d = (x, y)=> x === y ? '' : ` <small>(file ${y})</small>`;
    const rar = $('hbRar'); if(rar) rar.innerHTML = rarityChips(cfg);
    const f = BB.formulaParts ? BB.formulaParts(cfg) : null;
    $('hbFormula').textContent = f ? `${f.n}; ${f.zero}. ${f.base}${HAS_MAP || !(+cfg.perMap) ? '' : ' + ' + cfg.perMap + '×Map'}. Well under at ≤ ${cfg.bandLow} × N.${f.miss ? ` Caps: ${f.cap1}, ${f.cap2}; ${f.miss}. ${f.fragileText}.` : '' /* BF7 (10-22) */}` : '';
    const flips = cards.filter(c=> NOW[c.id].status !== FILE[c.id].status);
    $('hbSum').innerHTML = `<div class="sc-tile v-ok"><b>${a.in}</b><span>in band${d(a.in, b.in)}</span></div><div class="sc-tile v-over"><b>${a.over}</b><span>over budget${d(a.over, b.over)}</span></div>`
      + `<div class="sc-tile v-under"><b>${a.under}</b><span>well under${d(a.under, b.under)}</span></div><div class="sc-tile"><b>${flips.length}</b><span>flipped, of ${cards.length} cards</span></div>`;
    const LV = [0, 1, 2, 4, 7, 10, 11], BASES = [14, 21, 30, 40];
    $('hbNt').innerHTML = `<thead><tr><th>Base</th>${LV.map(L=> `<th>Lv ${L}</th>`).join('')}</tr></thead><tbody>` + BASES.map(B=> `<tr><td><b>${B}</b></td>${LV.map(L=>{ const n = BB.nAt(B, L, cfg), o = BB.nAt(B, L, c0);
      return `<td class="num">${fmt(n)}${n !== o ? ` <small><s>${fmt(o)}</s></small>` : ''}</td>`; }).join('')}</tr>`).join('') + '</tbody>';
    $('hbFlipN').textContent = flips.length ? `(${flips.length})` : '';
    $('hbFlips').innerHTML = flips.length ? flips.sort((x, y)=> x.name.localeCompare(y.name)).slice(0, 150).map(c=> `<${hub.hasCard && !hub.hasCard(c.id) ? 'span' : 'button type="button" data-card-open="' + esc(c.id) + '"'} class="chip hb-flip v-${NOW[c.id].status}">${esc(c.name)} <small>${ST_LABEL[FILE[c.id].status]} → <b>${ST_LABEL[NOW[c.id].status]}</b></small></${hub.hasCard && !hub.hasCard(c.id) ? 'span' : 'button'}>`).join('') + (flips.length > 150 ? `<p class="note">and ${flips.length - 150} more: see Every card's budget use below.</p>` : '')
      : '<p class="dec-empty">No card changes status.</p>';
    renderUse();
  }
  // 2026-12-06 (HUB5Xb): every card's budget use, live (the old Cards view's numbers, without its table of inputs: a card's own edits are in its detail)
  function renderUse(){ const el = $('hbUse'); if(!el) return; const q = st.bq, MAX = 120;
    const list = cards.filter(c=> !q || (c.name + ' ' + c.id).toLowerCase().includes(q))
      .sort((x, y)=> Math.abs(NOW[y.id].share - FILE[y.id].share) - Math.abs(NOW[x.id].share - FILE[x.id].share) || NOW[y.id].share - NOW[x.id].share || x.name.localeCompare(y.name));
    el.innerHTML = list.slice(0, MAX).map(c=>{ const b = NOW[c.id], f = FILE[c.id];
      return `<tr class="v-${b.status === 'in' ? 'ok' : b.status}"><td>${nameBtn(c)}${cEd[c.id] ? ' <small>✏️ edited</small>' : ''}</td><td class="num">${c.mapN || '–'}</td><td class="num"><b>${pc(b.share)}</b></td><td class="num">${Math.abs(b.share - f.share) > 1e-9 ? pc(f.share) : '='}</td>`
        + `<td class="sc-v">${ST_LABEL[b.status]}${b.status !== f.status ? ` <small>(was ${ST_LABEL[f.status]})</small>` : ''}</td></tr>`; }).join('')
      + (list.length > MAX ? `<tr><td colspan="5" class="note">and ${list.length - MAX} more: find a card above.</td></tr>` : '') || '<tr><td colspan="5" class="dec-empty">No card matches.</td></tr>';
    $('hbUseN').textContent = `(${cards.length})`; }

  // ---------- ✏️ a card's Edit mode (the 🎴 Cards detail; hub_app.js opens it into #cdEdit) ----------
  let ce = null; // {id, rows, keys, cn, el}
  const SKN = k=>{ const s = typeof CARDS !== 'undefined' && CARDS.skills ? CARDS.skills[k] : null; return s ? (s[1] ? s[1] + ' ' : '') + s[0] : k; };
  function ceOpen(id, d, el){ const c = CBY[id]; if(!c || !el) return; init(); const rows = (d && d.lv) || [], keys = [];
    rows.forEach(r=> Object.keys(r[4] || {}).forEach(k=>{ if(!keys.includes(k)) keys.push(k); }));
    ce = {id, rows, keys, cn: (d && d.cn) || '', el}; renderCE();
    if(!el.dataset.on){ el.dataset.on = 1; el.addEventListener('input', ceInput); el.addEventListener('change', ()=> updateCE(true)); el.addEventListener('click', ceClick); } }
  function renderCE(){ if(!ce) return; const c = CBY[ce.id], s = statsOf(c), e = cEd[c.id];
    const statIn = (k, l)=> `<label class="ce-in"><span>${l}</span><input type="number" min="0" step="1" inputmode="numeric" class="hb-num" data-card="${esc(c.id)}" data-stat="${k}" value="${s[k]}"><small>file ${c[k]}</small></label>`;
    ce.el.innerHTML = `<div class="sc-status hb-status" role="status"></div>`
      + `<div class="ce-stats">${statIn('attack', '⚔ Attack')}${statIn('health', '❤ Health')}${statIn('wait', '⏳ Wait')}</div>`
      + `<p class="ce-sum" data-cesum></p>`
      + (ce.keys.length ? `<h3>Skill numbers per level</h3><p class="note">A number holds from its level up to its next step (bold). Type a number to change it from that level on. ⚔ and ❤ follow your Attack and Health.</p>`
        + `<div class="bm-tw"><table class="lv-t ce-t"><thead><tr><th>Lv</th><th>⚔</th><th>❤</th>${ce.keys.map(k=> `<th>${esc(SKN(k))}</th>`).join('')}</tr></thead><tbody>`
        + ce.rows.map(r=> `<tr data-lv="${r[0]}"><td>${r[0]}</td><td class="n" data-ces="a"></td><td class="n" data-ces="h"></td>${ce.keys.map(k=> `<td data-cek="${esc(k)}"></td>`).join('')}</tr>`).join('') + '</tbody></table></div>'
        : (ce.rows.length ? '<p class="note">No skill numbers on this card: its skills are on or off.</p>' : ''))
      + `<label class="hb-note">Note for its creatorNote (saved with the edit) <textarea rows="2" data-cnote="${esc(c.id)}" maxlength="500" placeholder="Why this change?">${esc(e && e.note || '')}</textarea></label>`
      + (ce.cn ? `<p class="note ce-cn"><b>creatorNote now:</b> ${esc(ce.cn)}</p>` : '')
      + `<p class="ce-act"><button type="button" class="hb-rst" data-creset="${esc(c.id)}"${e ? '' : ' disabled'}>Reset to file</button> <span class="note">Claude applies saved edits to canonical/cards.json (tools/hub/pull_balance_edits.md).</span></p>`;
    renderStatus(); updateCE(true); }
  function updateCE(force){ if(!ce || !ce.el.isConnected) return; const c = CBY[ce.id], s = statsOf(c), e = cEd[c.id], a = document.activeElement, b = NOW[c.id], f = FILE[c.id];
    if(!b) return;
    ce.el.querySelectorAll('input[data-stat]').forEach(inp=>{ if(inp !== a || force) inp.value = s[inp.dataset.stat]; inp.classList.toggle('is-ch', s[inp.dataset.stat] !== c[inp.dataset.stat]); });
    const dA = s.attack - c.attack, dH = s.health - c.health, sk = e && e.skills, vals = {}; ce.keys.forEach(k=> vals[k] = valsFor(ce.rows, sk, k));
    ce.el.querySelectorAll('tr[data-lv]').forEach((tr, i)=>{ const r = ce.rows[i]; if(!r) return;
      const ta = tr.querySelector('[data-ces=a]'), th = tr.querySelector('[data-ces=h]');
      ta.textContent = r[1] == null ? '–' : r[1] + dA; ta.classList.toggle('ce-ch', !!dA); th.textContent = r[2] == null ? '–' : r[2] + dH; th.classList.toggle('ce-ch', !!dH);
      tr.querySelectorAll('td[data-cek]').forEach(td=>{ const k = td.dataset.cek, x = vals[k][i];
        if(x.v === undefined){ td.innerHTML = '<span class="same">–</span>'; return; }
        let inp = td.querySelector('input');
        if(!inp){ td.innerHTML = `<input type="number" step="any" inputmode="decimal" class="hb-num" data-lv="${r[0]}" data-sk="${esc(k)}" aria-label="${esc(SKN(k))} at Level ${r[0]}">`; inp = td.firstChild; }
        if(inp !== a || force) inp.value = x.v; inp.classList.toggle('is-ch', !!x.ed); inp.classList.toggle('is-step', !!x.step); inp.classList.toggle('is-car', !!x.carried); }); });
    ce.el.querySelector('[data-cesum]').innerHTML = `Budget at Level 1: 2A+H+S <b>${fmt(b.x1)}</b> of N ${fmt(b.N)} = <b>${pc(b.share)}</b>, <b class="ce-st-${b.status}">${ST_LABEL[b.status]}</b>`
      + `${b.status !== f.status || Math.abs(b.share - f.share) > 1e-9 ? ` <small>(file ${pc(f.share)}, ${ST_LABEL[f.status]})</small>` : ''} · S ${fmt(b.S)} · A·H+S·|S| ${fmt(b.x2)} ${b.x2 <= b.N2 + EPS ? '≤' : '&gt;'} ${fmt(b.N2)}${Object.keys(bEd).length ? ' · <small>with your budget constant edits</small>' : ''}`;
    const rb = ce.el.querySelector('button[data-creset]'); if(rb) rb.disabled = !e; }
  function ceInput(e){ const t = e.target; if(!ce) return;
    if(t.dataset.stat){ const v = numIn(t); if(v == null || v < 0) return; setCard(ce.id, {[t.dataset.stat]: Math.round(v)}); updateCE(); return; }
    if(t.dataset.sk){ const v = numIn(t); if(v == null) return; setSkill(ce.id, t.dataset.lv, t.dataset.sk, v); updateCE(); return; }
    if(t.dataset.cnote){ setCard(ce.id, {note: t.value.slice(0, 500)}); updateCE(); } }
  function ceClick(e){ const r = e.target.closest('button[data-creset]'); if(!r || !ce) return; delete cEd[ce.id]; recompute(); save('c', ce.id); renderCE(); }
  hub.cardEditor = {has: id=> !!CBY[id], open: ceOpen, close: ()=>{ ce = null; }};

  // ---------- 👹 Special monsters (🗺️ Biomes) ----------
  function buildMons(){
    if(!host('hbMonHost', '👹 Special monsters', `<p>The raid, boss and Tower monsters: Attack and Health editable, with their score, N and equivalent card recomputed as you type (and with the budget constants as edited in 🎴 Cards → Skills and costs → 📐 Budget constants). Edits save to this hub; Claude applies them (tools/hub/pull_balance_edits.md).</p>`)) return;
    renderMons(); }
  function renderMons(){ const el = $('hbMonBody'); if(!el) return;
    const groups = []; mons.forEach(r=>{ if(!groups.find(g=> g[0] === r.g)) groups.push([r.g, r.gt]); });
    const n = {}; mons.forEach(r=> n[r.g] = (n[r.g] || 0) + 1);
    el.innerHTML = mons.length ? `<p class="note">From canonical/special-monsters.json (package RJ, ${esc(HB_DATA.monstersGenerated || '')}): raid parts' brambles, the raid's elders, row-deck copies, Commons and guards, the async raid bosses, the Conquest bosses' signature units and the Tower specials. BR as boss is RJ's number. Edits to a bramble or an async boss go to its file (raids.json castleHp, raid-bosses.json hqHp); the rest are computed from card stats, so they become an override list for Claude.</p>
      <div class="sc-bar"><input type="search" id="hbMq" value="${esc(st.mq)}" placeholder="Monster, id, where…" aria-label="Search monsters"><select id="hbMg" aria-label="Group"><option value="*">All groups (${mons.length})</option>${groups.map(([g, t])=> `<option value="${esc(g)}"${st.mg === g ? ' selected' : ''}>${esc(t)} (${n[g]})</option>`).join('')}</select></div>
      <div class="sc-bar"><div class="dec-seg" role="group" aria-label="Show" id="hbMsv"></div></div><p class="note" id="hbMsum"></p>
      <div class="bal-wrap hb-wrap"><table class="bal-t sc-t hb-mt"><thead><tr>${[['name', 'Monster'], ['g', 'Group'], ['lv', 'Lv'], ['rar', 'Rarity · W · 🪵'], ['attack', 'A'], ['health', 'H'], ['sk', 'Skills'], ['S', 'S'], ['x1', 'Score 2A+H+S'], ['x2', 'A·H+S·|S|'], ['need', 'N needed'], ['N', 'N at its Lv'], ['over', 'Band'], ['eq', 'Equivalent card'], ['brP', 'BR as player'], ['brB', 'BR as boss'], ['src', 'Stats live in']].map(([k, l])=> `<th data-k="${k}">${l}</th>`).join('')}</tr></thead><tbody id="hbMbody"></tbody></table></div>
      <p class="note sc-foot" id="hbMfoot"></p>` : `<p class="dec-empty">${monsErr || 'Run node tools/special_monsters.js, then rebuild the hub.'}</p>`;
    renderMonBody();
  }
  function monFilter(){ const terms = st.mq.split(/\s+/).filter(Boolean);
    return mons.filter(r=>{ const b = MNOW[r.key];
      if(st.mg !== '*' && r.g !== st.mg) return false; if(st.mv === 'over' && b.ok) return false; if(st.mv === 'in' && !b.ok) return false;
      if(st.mv === 'edited' && !mEd[r.key]) return false; if(st.mv === 'flag' && !r.flag) return false;
      if(terms.length){ const hay = (r.name + ' ' + r.id + ' ' + r.where + ' ' + r.sk + ' ' + r.gt).toLowerCase(); if(!terms.every(t=> hay.includes(t))) return false; }
      return true; }); }
  function monVal(r, k){ const b = MNOW[r.key], s = mStats(r);
    return k === 'name' ? r.name : k === 'g' ? r.gt : k === 'lv' ? r.lv : k === 'rar' ? BB.rankOf(r.st.rarity) : k === 'attack' ? +s.attack || 0 : k === 'health' ? +s.health || 0 : k === 'sk' ? r.sk
      : k === 'S' ? r.S : k === 'eq' ? (b.eq.past ? 100 : 0) + BB.rankOf(b.eq.rarity) * 1000 + b.eq.level : k === 'brB' ? (+r.file.brB || 0) : k === 'src' ? (r.src.file || '~') : b[k]; }
  function renderMonSum(){ const el = $('hbMsum'); if(!el) return; let ok = 0, ok0 = 0; mons.forEach(r=>{ if(MNOW[r.key].ok) ok++; if(MFILE[r.key].ok) ok0++; });
    el.innerHTML = `<b>${ok}</b> of ${mons.length} rows in band${ok !== ok0 ? ` (file ${ok0})` : ''} · <b class="hb-o">${mons.length - ok}</b> over · ${Object.keys(mEd).length} edited`;
    const seg = $('hbMsv'); if(seg){ const n = {all: mons.length, over: mons.length - ok, in: ok, edited: Object.keys(mEd).length, flag: mons.filter(r=> r.flag).length};
      seg.innerHTML = [['all', 'All'], ['over', 'Over'], ['in', 'In band'], ['flag', 'Flagged by RJ'], ['edited', 'Edited']].map(([v, l])=> `<button type="button" data-msv="${v}" aria-pressed="${v === st.mv}">${l} <b>${n[v]}</b></button>`).join(''); } }
  function monCells(r){ const b = MNOW[r.key], f = MFILE[r.key], ch = (x, y)=> x !== y ? ` <small><s>${fmt(y)}</s></small>` : '';
    return {x1: `${fmt(b.x1)}${b.m !== 1 ? ` <small>×${r2(b.m)}</small>` : ''}${ch(b.x1, f.x1)}`, x2: `${fmt(b.x2)}${ch(b.x2, f.x2)}`, need: `${fmt(b.need)}${ch(b.need, f.need)}`, N: `${fmt(b.N)}${ch(b.N, f.N)}`,
      over: b.ok ? `in band <small>${Math.round(100 * b.over)}%</small>` : `over <small>${r2(b.over)}× N</small>`, eq: esc(eqText(b.eq)) + (eqText(b.eq) !== eqText(f.eq) ? ` <small>(was ${esc(eqText(f.eq))})</small>` : ''),
      brP: `${fmt(b.brP)}${r.file.brP != null && r.file.brP !== b.brP ? ` <small>RJ ${fmt(r.file.brP)}</small>` : ''}`}; }
  function monRow(r){ const b = MNOW[r.key], s = mStats(r), e = mEd[r.key], cells = monCells(r), open = st.mopen === r.key;
    const statIn = k=> s[k] == null ? '–' : `<input type="number" min="0" step="1" inputmode="numeric" class="hb-num${s[k] !== r.st[k] ? ' is-ch' : ''}" data-mon="${esc(r.key)}" data-stat="${k}" value="${s[k]}" aria-label="${esc(r.name)} ${k === 'attack' ? 'Attack' : 'Health'}">`;
    const src = r.src.file ? `<small>${esc(r.src.file.replace('canonical/', ''))} <code>${esc(r.src.path)}</code>${r.rj != null && r.rj !== r.st.health ? ` · RJ measured it at ${esc(r.rj)}` : ''}</small>` : '<small>computed → override list</small>';
    const row = `<tr data-row="${esc(r.key)}" class="v-${b.ok ? 'ok' : 'over'}${e ? ' is-ed' : ''}"><td data-toggle="${esc(r.key)}" tabindex="0" aria-expanded="${open}" class="hb-name"><b>${esc(r.name)}${r.flag ? ' ⚑' : ''}</b><small>${esc(r.where)}${e && e.note ? ' · 📝' : ''}</small></td>`
      + `<td><small>${esc(r.gt)}</small></td><td class="num">${r.lv}</td><td><small>${esc(rarName(r.st.rarity))} · W${r.st.wait || 0} · 🪵${r.st.cost || 0}</small></td><td>${statIn('attack')}</td><td>${statIn('health')}</td>`
      + `<td class="hb-sk"><small>${esc(r.sk)}</small></td><td class="num">${fmt(r.S)}</td>` + ['x1', 'x2', 'need', 'N'].map(k=> `<td class="num" data-c="${k}">${cells[k]}</td>`).join('')
      + `<td class="sc-v" data-c="over">${cells.over}</td><td data-c="eq"><small>${cells.eq}</small></td><td class="num" data-c="brP">${cells.brP}</td><td class="num">${fmt(r.file.brB)}</td><td>${src}</td></tr>`;
    if(!open) return row;
    return row + `<tr class="sc-detail" data-detail="${esc(r.key)}"><td colspan="17"><div class="hb-det"><div><b>${esc(r.name)}</b> <code>${esc(r.key)}</code>${r.role ? ' · ' + esc(r.role) : ''} · met on map ${r.map || '–'} at Lv ${r.lv}</div>`
      + `<div><b>RJ's read:</b> ${esc(r.why || '—')}</div><div><b>RJ's equivalent:</b> ${esc(r.file.equiv || '—')}${r.file.brNote ? ' · <b>BR as boss:</b> ' + esc(r.file.brNote) : ''}</div>`
      + `<label class="hb-note">Note for Claude (saved with the edit) <textarea rows="2" data-mnote="${esc(r.key)}" maxlength="500" placeholder="Why this change?">${esc(e && e.note || '')}</textarea></label>`
      + `<button type="button" class="hb-rst" data-mreset="${esc(r.key)}"${e ? '' : ' disabled'}>Reset to file</button></div></td></tr>`; }
  function updateMonRow(key){ const tr = document.querySelector(`#hbMbody tr[data-row="${CSS.escape(key)}"]`); if(!tr) return; const r = MBY[key], b = MNOW[key], cells = monCells(r), e = mEd[key];
    tr.className = `v-${b.ok ? 'ok' : 'over'}${e ? ' is-ed' : ''}`; tr.querySelectorAll('td[data-c]').forEach(td=>{ const k = td.dataset.c; td.innerHTML = k === 'eq' ? `<small>${cells.eq}</small>` : cells[k]; });
    tr.querySelectorAll('input[data-mon]').forEach(inp=> inp.classList.toggle('is-ch', mStats(r)[inp.dataset.stat] !== r.st[inp.dataset.stat]));
    const det = document.querySelector(`#hbMbody tr[data-detail="${CSS.escape(key)}"] button[data-mreset]`); if(det) det.disabled = !e; }
  function renderMonBody(){
    if(!$('hbMbody')) return; renderMonSum();
    const list = monFilter().sort((a, b)=>{ const x = monVal(a, st.mkey), y = monVal(b, st.mkey); return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * st.mdir || a.name.localeCompare(b.name); });
    document.querySelectorAll('.hb-mt th').forEach(th=> th.dataset.k === st.mkey ? th.setAttribute('aria-sort', st.mdir > 0 ? 'ascending' : 'descending') : th.removeAttribute('aria-sort'));
    $('hbMbody').innerHTML = list.map(monRow).join('') || '<tr><td colspan="17" class="dec-empty">Nothing matches.</td></tr>';
    $('hbMfoot').textContent = `${list.length} row${list.length === 1 ? '' : 's'}. N needed = max(2A+H+S, 3·√(A·H+S·|S|)); in band when both rules hold at the level it fights at. Equivalent card: the lowest rarity from its own, then the lowest level up to 11, whose N holds it (its own Wait and Lumber); past Level 11 it is a Legendary on the N line. BR as player = the rarity's weight × (1 + 0.31 × (Level − 1)). Tap a name for RJ's reasoning, a note and Reset to file.`;
  }

  { const costs = hub.onShow['skv-costs']; hub.onShow['skv-costs'] = ()=>{ if(costs) costs(); buildBudget(); }; }  // 2026-12-06 (HUB6): the cost editor and the budget constants share one pane
  hub.onShow.monsters = buildMons;
  // for tests and Claude: the page's state (read-only copies)
  hub.balanceEdits = ()=> JSON.parse(editsJSON());
})();
