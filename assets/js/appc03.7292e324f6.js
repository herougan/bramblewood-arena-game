
function chargeToText(c){ const cp = chargeParts(c); if(!cp || !cp.act) return ''; const a = cp.act; return [cp.n + ',', a.do, a.amount, a.who, a.sub].filter(x=> x != null && x !== '').join(' '); }
function wireLongPressLabel(b){
  let t = null, pressed = false;
  const bubble = ()=>{ pressed = true; const e = document.createElement('div'); e.className = 'ib-bubble'; e.setAttribute('role', 'status'); e.textContent = b.getAttribute('aria-label'); b.appendChild(e); setTimeout(()=> e.remove(), 1400); };
  b.addEventListener('pointerdown', ()=>{ pressed = false; clearTimeout(t); t = setTimeout(bubble, 450); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev=> b.addEventListener(ev, ()=> clearTimeout(t)));
  b.addEventListener('contextmenu', e=>{ if(pressed) e.preventDefault(); });
  return ()=>{ const was = pressed; pressed = false; return was; };
}
function filterSheetSync(n){ const c = filterSheetCur; if(c && c.btn && c.btn.isConnected){ c.n = n; c.btn.textContent = TX('ui.uiux1b-show', {n}); } }
function bloom2Value(v){ const b = parseBloomCopyText(v) || {}, w = (Array.isArray(b.when) ? b.when : [b.when]).filter(Boolean).map(x=> String(x).toLowerCase().replace(/\s+/g, ''));
  return {when: w, mode: b.mode === 'or' ? 'or' : 'and', lumber: Math.max(0, Math.round(Number(b.lumber) || 0))}; }
function transformPresetName(k){ return k === 'lycanthropy' ? TX('ui.tf-lycanthropy') : (TRANSFORM_GAIN_APP[k] ? TX('ui.tf-' + k) : (k || '')); }
function transformHead(tf){ const when = '{' + transformWhenText(tf) + '}', gain = grantBraceText(transformGainOfApp(tf));
  if(tf && tf.name === 'matured') return TX('ui.tf-head-stem', {name: transformPresetName(tf.name), when, gain});
  return tf && tf.name ? TX('ui.tf-head-named', {name: transformPresetName(tf.name), when, gain}) : TX('ui.tf-head', {when, gain}); }
function swimmerLine(e){ return `Swimmer – On Tide, ${swimmerBonusText(e, 'flow')}. On Ebb, +1 Armor.`; }
function grantBraceText(g){ g = g || {}; const st = (g.attack || g.health) ? [`+${Number(g.attack)||0}/+${Number(g.health)||0}`] : [];
  return '{' + st.concat(Object.entries(g).filter(([k])=> k !== 'attack' && k !== 'health').map(([k, v])=>{ const pd = PASSIVE_DEFS.find(p=> p.key===k); return `${pd ? pd.label : k}${v === true ? '' : ' ' + v}`; })).join(', ') + '}'; }
function giHunterHead(p, e){ const h = giHunterParts(null, e); return `${p.label} ${h.n} (${GI_HUNTER_WORD[h.vs]()})`; }
function e22BuildSize(v){ let a = SK2_UI.fortifyAtk, h = SK2_UI.fortifyHp;
  if(v && typeof v === 'object'){ if(v.attack != null) a = Number(v.attack)||0; if(v.health != null) h = Number(v.health)||1; }
  else if(typeof v === 'string'){ const m = /(\d+)\s*\/\s*(\d+)/.exec(v); if(m){ a = Number(m[1]); h = Number(m[2]); } }
  return {atk: Math.max(0, Math.round(a)), hp: Math.max(1, Math.round(h))}; }
function e22BuildText(v){ const z = e22BuildSize(v); return `${z.atk}/${z.hp} Palisade`; }
function familyOfTriggerKey(key){
  return TRIGGER_FAMILIES.find(f=> f.subs.some(s=>s.key===key));
}
function CHAIN_BREAK_OPTIONS(){
  return [
    {value:'damage', label:'Takes more than N damage in one hit'},
    {value:'enemySpawn', label:'Opponent plays any new card'},
  ];
}
function en6SeasonOfApp(e){ const v = e && e.season, k = typeof v === 'string' ? v.toLowerCase() : 'winter'; return EN6_SEASONS_APP.includes(k) ? k : 'winter'; }
function eng30NOf(v){ const n = Math.round(Number(v)); return v === true || !(n > 0) ? 1 : n; }
function pvpStrangerLevel(ghost, myBR){
  if(!ghost || !ghost.deck) return null; const at1 = deckLevelFrom(ghost.deck, ()=> 1, ghost.leaders || []); if(!(at1 > 0) || !(myBR > 0)) return null;
  return Math.max(1, Math.min(10, Math.round((1 + (myBR / at1 - 1) / 0.31) * 100) / 100)); }
function rarityPartsOf(r){ return typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.rarityParts ? BramblewoodBudget.rarityParts(r) : {flag:null, rank:r || 'common'}; }
function roadRevealedCap(n){ let top = 'common'; ROAD_RARITY_STEPS.forEach(k=>{ if(ROAD_NEVER.includes(k)) return; const at = ROAD_MAIN_FROM[k] != null ? ROAD_MAIN_FROM[k] : RARITY_INTRO[k]; if(at != null && n >= at) top = k; }); return top; }
function keywordizeLines(lines){
  const seen = new Map();
  const out = lines.map(l=> keywordizeHTML(l, seen));
  if(out.some(l=> /\bkw-legendary\b/.test(l))) seen.set('legendary', {name: TX('ui.legendary-ability'), c: LEGENDARY_GOLD, text: TX('ui.legendary-ability-desc')});
  return {lines: out, gloss: [...seen.values()]};
}
function ui33TriggerGloss(eff, usedFn){
  try{ const ts = eff && Array.isArray(eff.triggers) ? eff.triggers : []; const rows = [];
    ts.forEach(t=>{ const tDef = t && TRIGGER_DEFS.find(x=> x.key === t.on); if(!tDef || t.on === 'onSacrifice' || t.on === 'onPitch') return;
      const pv = (()=>{ try{ return triggerPreviewText(t); }catch(e){ return ''; } })(), ci = pv.indexOf(', '), det = ci >= 0 ? pv.slice(ci + 2) : pv; if(!det) return;
      const used = !!(usedFn && usedFn(t)), body = `${escapeHtml(i18nHtmlText(tDef.desc))} — ${escapeHtml(i18nHtmlText(det.replace(/\.$/, '')))}.`;
      rows.push(`<div class="ui33-trg"><b class="kw kw-term">${escapeHtml(i18nHtmlText(triggerName(t)))}</b>: ${used ? `<span class="sk-used">${body}</span> <b class="sk-used-tag">${escapeHtml(TX('ui.eng20-used'))}</b>` : body}</div>`); });
    return rows;
  }catch(e){ return []; }
}
function sknew2Vfx(ev){
  if(!ev || !matchState || ev.type !== 'statusFx' || (ev.kind !== 'sweepWide' && ev.kind !== 'excavate')) return; const el = boardCardEl(ev.attUid); if(!el) return;
  if(ev.kind === 'sweepWide'){ try{ floatText(el, '🧹 ' + TX('ui.skn-sweep') + '!', 'quick'); SoundKit.sweepTone(); }catch(e){} return; }
  try{ floatText(el, ev.from === 'none' ? '⛏️ …' : '⛏️ ' + (ev.from === 'deck' ? '🦴 ' : '') + (sknew2Mine(ev) ? cardName(ev.drewDefId) : '+1 🂠'), 'buff'); SoundKit.excavateDig && SoundKit.excavateDig(); }catch(e){} }
function skillLongText(p, v, e){
  if(!p) return '';
  if(v === undefined || (v === true && p.kind === 'number')) v = p.kind === 'number' ? (p.defaultValue != null ? p.defaultValue : 1) : true;
  if(skTextHas('ui.sklong-' + p.key)) return TX('ui.sklong-' + p.key, skillTextVars(p, v, e));
  let t = ''; try{ t = skillText(p, v, e || {}); }catch(_){}
  if(p.codexNote) t += ' ' + p.codexNote;
  const cx = typeof SKILL_CODEX_NOTE !== 'undefined' && SKILL_CODEX_NOTE[p.key]; if(cx) t += ' ' + cx();
  return t;
}
function premiereMapOf(k){ if(BT3_TRIGGER_KEY.test(k)) return 2; const base = k.replace(/(Grant|Hp)$/, '');
  for(let n = 0; n < 60; n++){ const row = (mapFocusCfg && mapFocusCfg[n]) || MAP_FOCUS_SKILLS[n]; if(row && row.includes(base)) return n; }
  return SKILL_REVEAL_MAP[base] ? SKILL_REVEAL_MAP[base].from : 0; }
function setStandardFormat(on){ try{ localStorage.setItem(STANDARD_FORMAT_KEY, on ? '1' : '0'); }catch(e){} }
function tutSideGateFightCode(node){
  try{ const n = TUT_SIDE_GATE[node && node.key]; const m = n ? mainConquestMaps()[n - 1] : null; const k = m && mapRewardNodeKey(m);
    return k ? skirmishCode(m.id, k) : ''; }catch(e){ return ''; }
}
function baseGameBeaten(){
  try{ const mains = mainConquestMaps().slice(0, BASE_GAME_MAPS + 1); return mains.length > 0 && mains.every(m=> conquestMapCleared(m.id)); }catch(e){ return false; }
}
function codexTierName(tier){ return CODEX_TIER_THEMES[tier-1] || `Further lands ${tier}`; }
function codexViewSectionOf(d, view){
  if(isEasterEgg(d) && easterEggsShown()   && !['skirmish', 'pack', 'event', 'unassigned'].includes(view) && !codexFlatById) return easterEggSectionOf();
  if(view==='tiers') return codexSectionOf(d);
  const sf = (view === 'bands' || view === 'advance') && subfactionOf(d);
  if(sf) return {key:'sub-' + sf, order:[8, Object.keys(SUBFACTIONS).indexOf(sf), 0, ''], label:SUBFACTIONS[sf].icon + ' ' + SUBFACTIONS[sf].name(), tip:SUBFACTIONS[sf].blurb()};
  const src = packViewSourceOf(d);
  if(view==='all'){
    if(src.kind==='smith') return codexSmithSection();
    return {key:'all', order:[0,0,0,''], label:'', bare:true};
  }
  if(view==='bands'){
    if(src.kind==='base') return mapBandOf(-1);
    if(src.kind==='map') return mapBandOf(mapNumberOf(src.id) ?? 999);
    if(src.kind==='pack') return packSectionOf(src, 'band');
    if(src.kind==='event') return {key:'band-ev', order:[4,0,0,''], label:TX('ui.cx-sec-events')};
    if(src.kind==='raid') return {key:'band-raid-' + (src.id||''), order:[5,0,0,''], label:TX('ui.cx-sec-raid'), tip:TX('ui.cx-sec-raid-tip')};
    if(src.kind==='smith') return codexSmithSection();
    if(src.kind==='starpath') return c18StarPathSection();
    return {key:'band-more', order:[9,0,0,''], label:TX('ui.cx-sec-other')};
  }
  if(view==='advance'){
    const k = advancementKey(d);
    if(src.kind==='base') return {key:'adv-base', order:[0,0,0,''], label:TX('ui.cx-sec-base'), tip:TX('ui.codex-base-tip')};
    if(src.kind==='map'){ const b = mapBandOf(mapNumberOf(src.id) ?? 999); return {key:'adv-' + b.key, order:[1, b.order[1], 0, ''], label:b.label, tip:b.tip}; }
    if(src.kind==='pack') return packSectionOf(src, 'adv');
    if(src.kind==='event') return {key:'adv-ev-'+(src.name||src.theme||''), order:[4,0,0,k], label:src.name || src.theme || 'unnamed', tip:TX('ui.cx-sec-events')};
    if(src.kind==='raid') return {key:'adv-raid-' + (src.id||''), order:[5,0,0,k], label:TX('ui.cx-sec-raid'), tip:TX('ui.cx-sec-raid-tip')};
    return {key:'adv-un', order:[9,0,0,''], label:'Unassigned', tip:'Not obtainable yet'};
  }
  if(view==='skirmish'){
    if(src.kind!=='map') return null;
    const mi = mapIndexOf(src.id);
    const f = src.node ? findConquestNode(src.id, src.node) : null;
    const ni = f ? f.map.nodes.indexOf(f.node) : 999;
    return {key:`sk-${src.id}-${src.node||''}`, order:[mi,ni,0,''], label: f ? `${skirmishCode(src.id, src.node)} ${f.node.name}` : `Map ${mapNumberOf(src.id)}`, tip: src.node ? conquestNodeLabel(src.id, src.node) : 'No node chosen (not obtainable)', mapId:src.id, nodeKey:src.node||null};
  }
  if(view==='pack'){
    if(src.kind!=='pack') return null;
    const tier = Math.max(1, Number(src.tier)||1);
    if(tier >= 11 && tier <= 13) return Object.assign({key:'pk-factions', order:[0,0,0,'']}, packPoolSection(11));
    return Object.assign({key:`pk-${tier}`, order:[tier,0,0,'']}, tier >= 98 && tier <= 99 ? packPoolSection(tier)   : {label:`Pack pool ${tier}`});
  }
  if(view==='event'){
    if(src.kind!=='event') return null;
    const theme = (src.theme||'Event').trim(), name = (src.name||'(unnamed event)').trim();
    return {key:`ev-${theme}-${name}`, order:[0,0,0,theme.toLowerCase()+'|'+name.toLowerCase()], label:name, tip:theme};
  }
  if(view==='unassigned'){
    if(src.kind!=='unsorted') return null;
    return {key:'un', order:[0,0,0,''], label:'Unassigned', tip:'Not obtainable anywhere yet'};
  }
  return codexSectionOf(d);
}
function wtbHasWorthy(v){ if(Array.isArray(v)) return v.some(wtbHasWorthy); if(v && typeof v === 'object') return Object.keys(v).some(k=> k === 'worthy' || wtbHasWorthy(v[k])); return v === 'worthy'; }
function wtbFix(v){
  if(Array.isArray(v)){ const a = v.map(wtbFix); return v.includes('worthy') && v.includes('bounty') ? a.filter((x, i)=> x !== 'bounty' || a.indexOf(x) === i) : a; }
  if(v && typeof v === 'object'){
    const o = {}; Object.keys(v).forEach(k=>{ if(k !== 'worthy') o[k] = wtbFix(v[k]); });
    if('worthy' in v){ const n = x=> x === true ? 1 : Math.max(0, Number(x)||0); const w = n(v.worthy), b = n(o.bounty); if(w > 0 || b > 0) o.bounty = Math.max(w, b); }
    return o;
  }
  return v === 'worthy' ? 'bounty' : v;
}
function migrateWorthyToBounty(d){
  if(!d || typeof d !== 'object') return d;
  const keys = ['effects', 'equip', 'granted'].filter(k=> d[k] && wtbHasWorthy(d[k]));
  const snap = d.deletedSnapshot && typeof d.deletedSnapshot === 'object' ? migrateWorthyToBounty(d.deletedSnapshot) : d.deletedSnapshot;
  if(!keys.length && snap === d.deletedSnapshot) return d;
  const out = Object.assign({}, d); keys.forEach(k=>{ out[k] = wtbFix(d[k]); }); if(snap !== d.deletedSnapshot) out.deletedSnapshot = snap;
  return out;
}
function dropCataphractOnReady(id, d){
  if(id !== 'cataphract-destrier' || !d || !d.effects || typeof d.effects !== 'object') return d;
  const e = d.effects, trs = Array.isArray(e.triggers) ? e.triggers : null;
  const legacyTrig = t=> t && t.on === 'onReady' && (t.do === 'damage' || t.do === 'missile') && Number(t.amount) === 6;
  if(!e.onReadyDamage && !(trs && trs.some(legacyTrig))) return d;
  const fx = Object.assign({}, e); delete fx.onReadyDamage; if(trs) fx.triggers = trs.filter(t=> !legacyTrig(t));
  return Object.assign({}, d, {effects: fx});
}
function net1OvrPlan(cache, list, build){
  if(!cache || cache.build !== build || !cache.rows || typeof cache.rows !== 'object' || !Array.isArray(list)) return null;
  const keep = [], fetch = [];
  list.forEach(r=>{ const c = r && cache.rows[r.id]; if(c && c.updated_at === r.updated_at) keep.push(c); else if(r && typeof r.id === 'string') fetch.push(r.id); });
  return fetch.length > NET1_OVR_DELTA_MAX ? null : {keep, fetch};
}
function sandGustPlan(rand, G){
  G = G || SAND_GUST; const r = (a, b)=> a + rand() * (b - a);
  return {gap: r(G.gapMin, G.gapMax), dur: r(G.durMin, G.durMax), gain: r(G.gainMin, G.gainMax), rate: r(G.rateMin, G.rateMax), freq: r(1500, 2600), pan: r(-0.6, 0.6)};
}
function eng27LogText(ev, nm){
  if(!ev) return null;
  if(ev.type === 'fortify' && ev.neg) return {cls:'', text:TX('ui.eng27-log-unfortify', {name: nm(ev.defId), x: eng27UnfortifyText(ev.parts)})};
  if(ev.type === 'brambleArmor' && ev.fortify) return {cls:'', text:TX('ui.eng27-log-fort-armor', {n: ev.blocked||1})};
  if(ev.type === 'brambleVulnerable') return {cls:'', text:TX('ui.eng27-log-vulnerable', {n: ev.extra||1})};
  if(ev.type === 'evaded' && ev.reason === 'mach') return {cls:'', text:TX('ui.eng27-log-mach', {att: nm(ev.attDefId), name: nm(ev.targetDefId)})};
  if(ev.type === 'evaded' && ev.reason === 'antiAir') return {cls:'', text:TX('ui.eng27-log-antiair', {att: nm(ev.attDefId), name: nm(ev.targetDefId)})};
  if(ev.type === 'frenzy' && ev.encore) return {cls:'quick', text:TX('ui.eng27-log-encore', {name: nm(ev.attDefId)})};
  if(ev.type === 'statusFx' && ev.kind === 'eng27Grant') return {cls:'gold', text:TX('ui.eng27-log-grant', {name: nm(ev.attDefId), n: ev.amount||0, x: (ev.skills || []).map(k=> (PASSIVE_DEFS.find(p=> p.key === k) || {}).label || k).join(', ')})};
  if(ev.type === 'statusFx' && ev.kind === 'eng27Hype') return {cls:'quick', text:TX(ev.ff ? 'ui.eng27-log-hype-ff' : 'ui.eng27-log-hype', {name: nm(ev.attDefId), ally: nm(ev.targetDefId)})};
  return null;
}
function en5StatusBadges(c, badges){ const on = String((c && (c.en5On != null ? c.en5On : c._en5On)) || '').split(',').filter(k=> EN5_STATE_KEYS[k] && !ENG25_STATE_CHIPS.has(k));
  on.forEach(k=> badges.push(`<span class="abadge en5-state" data-en5="${k}" title="${escapeAttr(TX('ui.en5-state-on-tip', {skill: TX('ui.skn-' + EN5_STATE_KEYS[k].tx)}))}">${EN5_STATE_KEYS[k].ico}</span>`)); }
function fullCardHTML(defId, liveCard, opts){
  opts = opts || {};
  let d = opts.draftDef ? opts.draftDef : opts.shownLevel != null && isFinite(opts.shownLevel) ? defAtShownLevel(defId, opts.shownLevel) : getCardDefs()[defId];
  if(!d) return '';
  if(opts.foe) d = maskHiddenSkills(bt3Foe(d));
  const hv = liveCard ? eng28HoverDef(d, liveCard) : null;
  const lines = describeEffects(hv ? hv.def : d, liveCard, {terse:true});
  if(hv) hv.spentLines.forEach(l=> lines.push(l));
  if(opts.sklead) lines.push(escapeHtml(TX('ui.sklead1-tag') + ' — ' + TX('ui.sklead1-tip')));
  const [rA, rB] = rarityStops(d.rarity||'common');
  const mechLine = inferMechanicLine(d);
  const abilityHTML = lines.length
    ? (mechLine!=='none'
        ? `<div class="mech-wrap mech-${mechLine}"><span class="mech-tag">${mechLine==='grace'?'🕊️ Ecclesia · Grace':mechLine==='exile'?'🌫 Scrapper · Exile':mechLine==='evolution'?'🧬 ' + escapeHtml(TX('ui.arch-evomax'))  :'😈 Devilry'}</span>${abilityListHTML(lines, ui33TriggerGloss((hv ? hv.full : d).effects, t=> !!hv && t.on === 'onReady' && !((hv.def.effects || {}).triggers || []).some(x=> JSON.stringify(x) === JSON.stringify(t))))}</div>`
        : `${abilityListHTML(lines, ui33TriggerGloss((hv ? hv.full : d).effects, t=> !!hv && t.on === 'onReady' && !((hv.def.effects || {}).triggers || []).some(x=> JSON.stringify(x) === JSON.stringify(t))))}`)
    : '';
  const liveC = liveCard ? (currentCardByUid(liveCard.uid) || liveCard) : null;
  const effAtk = liveC ? ((liveC.atk||0) + (liveC.rallyBonus||0) + (liveC.worshipBonus||0) + (liveC.phaseAtk||0) + (liveC.sk1Atk||0)   + pl1AuraAtk(liveC)  ) : d.attack;
  const baseAtk = Number(d.attack)||0, atkBonus = effAtk - baseAtk;
  const splitHTML = (total, base, plus, minus, cls)=> `<span class="${cls} ${amendCls(total, base)}">${total}</span> <span class="atk-split">(<span class="${cls}">${base}</span>${plus ? ` + <span class="atk-bonus" title="Bonus from skills and auras">${plus}</span>` : ''}${minus ? ` − <span class="stat-irr" title="Taken by Irradiation">${minus}</span>` : ''})</span>`;
  const atkIrr = liveC ? (liveC.irrAtk||0) : 0;
  let atkPlus = atkBonus + atkIrr, atkMinus = atkIrr; if(atkPlus < 0){ atkMinus -= atkPlus; atkPlus = 0; }
  const atkG = atkGlyphOf(d);
  const atkDisplay = (liveC && (atkPlus || atkMinus)) ? (atkIrr ? `${atkG} ${splitHTML(effAtk, baseAtk, atkPlus, atkMinus, 'atk-red')}` : `${atkG} <span class="atk-red ${amendCls(effAtk, baseAtk)}">${effAtk}</span> <span class="atk-split">(<span class="atk-red">${baseAtk}</span> ${atkBonus > 0 ? '+' : '−'} <span class="atk-bonus ${atkBonus < 0 ? 'is-neg' : ''}" title="Bonus from skills and auras">${Math.abs(atkBonus)}</span>)</span>`) : `${atkG}${effAtk}`;
  const hpDisplay = (()=>{ if(!liveCard) return `❤${d.health}`; const lc = liveC || liveCard, irr = lc.irrHp||0, base = Number(d.health)||0, mx = liveCard.maxHp;
    if(!irr && !lc.bossHpBonus) return `❤${Math.max(0,liveCard.hp)}/${mx}`;
    let plus = mx - base + irr, minus = irr; if(plus < 0){ minus -= plus; plus = 0; }
    return `❤${Math.max(0,liveCard.hp)}/${splitHTML(mx, base, plus, minus, 'hp-max')}`; })();
  const irrSkillsHTML = (()=>{ const m = liveC && liveC.irrSkills; if(!m || !Object.keys(m).length) return '';
    const nm = k=>{ if(k.startsWith('trigger ')) return 'Trigger (' + k.slice(8).replace(':', ' → ') + ')'; const pd = PASSIVE_DEFS.find(x=> x.key === k); return pd ? pd.label : k; };
    const val = v=> (typeof v === 'number' && v !== 1) ? ' ' + v : (v && typeof v === 'object' && !Array.isArray(v) && (v.count || v.amount || v.duration)) ? ' ' + (v.count || v.amount || v.duration) : '';
    const rows = Object.keys(m).map(k=>{ const r = m[k];
      if(r.to == null) return `<li><s>${escapeHtml(nm(k) + val(r.from))}</s> <span class="stat-irr">gone</span></li>`;
      if(JSON.stringify(r.to) === JSON.stringify(r.from)) return `<li>${escapeHtml(nm(k))} <span class="stat-irr">(weakened: one more point takes it)</span></li>`;
      return `<li><s>${escapeHtml(nm(k) + val(r.from))}</s> → ${escapeHtml(nm(k) + val(r.to))}</li>`; }).join('');
    return `<div class="irr-skills"><b>☢️ Irradiation${liveC.irradiation ? ` · ${liveC.irradiation} token${liveC.irradiation===1?'':'s'}` : ''}</b><ul>${rows}</ul></div>`; })();
  const pitchYieldHTML = opts.showPitchYield
    ? `<div class="pitch-yield-preview" title="What discarding this card into the graveyard would grant right now">🗑 Discard for ${pitchYieldPreviewHTML(defId)}</div>`
    : '';
  const visualDef = hv ? hv.full : d;
  const popLv = opts.showLevel ? (opts.shownLevel != null && isFinite(opts.shownLevel) ? opts.shownLevel : Number.isFinite(Number(visualDef.level)) && visualDef.level > 0 ? visualDef.level : getCardLevel(defId)) : null;
  const visualHTML = `<div class="card-pop-visual${popLv != null ? ' has-lv' : ''}">${cardTileHTML(Object.assign({}, visualDef, {locked:false}), {size:'full', extraClass:'card-pop-visual-tile' + (opts.lookClass ? ' ' + opts.lookClass : '')})}${popLv != null ? `<div class="levelbadge cp-lv" title="${escapeAttr('Level ' + popLv)}">Lv ${popLv}</div>` : ''}</div>`;
  const statCostParts = costBadgeParts(d);
  const liveDiffRow = (()=>{ if(!liveC) return '';
    const parts = [];
    if(atkPlus || atkMinus) parts.push(`<span class="atk">${atkDisplay}</span>`);
    if(liveC.irrHp || liveC.bossHpBonus || (liveCard && (liveCard.hp !== Number(d.health) || liveCard.maxHp !== Number(d.health)))) parts.push(`<span class="hp${liveCard.hp < liveCard.maxHp ? ' amend-down' : ''}">${hpDisplay}</span>`);
    { const a = liveArmorOf(liveC), o = ownDefOf(d).effects||{}; if(a && (a.armor !== armorN(o.armor) || a.magic !== armorN(o.magicArmor))) parts.push(armorRowOf(d, a)); }
    return parts.length ? `<div class="statrow statrow-live">${parts.join('')}</div>` : ''; })();
  return `${visualHTML}
    <div class="tagrow"><span class="tag" style="background:linear-gradient(135deg, ${rA}, ${rB}); color:#1a1a1a;">${rarityDef(d.rarity||'common').label}</span>${displayTypesOf(d).map(a=>`<span class="tag">${ARCHETYPE_ICON[a]||'🌰'} ${a}</span>`).join('')}${(d.tags||[]).map(t=>`<span class="tag">${t}</span>`).join('')}</div>
    ${liveDiffRow}
    ${abilityHTML}${eng28LaterSkillsHTML(d)}${liveStatusGlossHTML(liveC)}${irrSkillsHTML}
    ${pitchYieldHTML}
    ${d.flavor?`<div class="flavor">${d.flavor}</div>`:''}
    ${opts.line ? `<div class="cp-line">${escapeHtml(opts.line)}</div>` : ''  }
    ${!liveCard && opts.logUid != null ? ui53StatusHTML(opts.logUid) : ''  }${liveCard ? cardActionLogHTML(liveCard.uid) : opts.logUid != null ? cardActionLogHTML(opts.logUid) : ''  }`;
}
function animalGroupOf(a){ return a ? (ANIMAL_GROUPS[a] || String(a).split(' ').pop()) : ''; }
function codexAnimalOptionsHTML(defs){
  const n = {}; Object.values(defs).forEach(d=>{ if(!d || d.test || !d.animal) return; const g = animalGroupOf(d.animal); n[g] = (n[g] || 0) + 1; });
  return Object.keys(n).sort().map(g=> `<option value="${escapeAttr(g)}" ${codexFilter.animal===g?'selected':''}>${escapeHtml(animalCap(g))} (${n[g]})</option>`).join('');
}
function codexStatsBoxHTML(n, body){
  return `<div class="codex-stats ${codexStatsOpen?'is-open':''}" id="codexStatsBox">
    <div class="section-divider group-header" style="margin-top:22px;"><span class="st-label">Codex Stats</span><span class="st-sub">Breakdowns across the ${n} cards in the Codex.</span>
      <button type="button" class="btn small ${codexStatsOpen?'ghost':''}" onclick="toggleCodexStats()" aria-expanded="${codexStatsOpen}">${codexStatsOpen ? 'Hide' : '📊 Reveal stats'}</button></div>
    ${codexStatsOpen ? body : ''}
  </div>`;
}
function setCodexStatsChart(v){ codexStatsChart = v; refreshCodexStats(); }
function codexLevelMode(){ try{ return localStorage.getItem(CODEX_LEVEL_KEY) === 'best' ? 'best' : 'base'; }catch(e){ return 'base'; } }
function setCodexLevelMode(m){ const v = m === 'best' ? 'best' : 'base'; try{ localStorage.setItem(CODEX_LEVEL_KEY, v); }catch(e){} return v; }
function codexLadderUpdate(defs, ids, visible){
  const row = document.querySelector('.cx-ladder'); if(!row) return;
  const tot = {}, own = {};
  ids.forEach(id=>{ const d = defs[id]; if(d.test || isHofVariant(d) || !visible(id)) return; const r = d.rarity || 'common'; tot[r] = (tot[r] | 0) + 1; if(!d.locked) own[r] = (own[r] | 0) + 1; });
  row.querySelectorAll('[data-rung]').forEach(b=>{ const k = b.dataset.rung, t = tot[k] | 0, o = own[k] | 0;
    b.querySelector('.cx-rn').textContent = o + '/' + t; b.querySelector('.cx-bar b').style.width = (t ? Math.round(100 * o / t) : 0) + '%';
    b.setAttribute('aria-pressed', codexFilter.rarity === k); b.setAttribute('aria-label', rarityLabelOf(k) + ' ' + o + '/' + t); b.classList.toggle('is-empty', !t); b.hidden = !t && codexFilter.rarity !== k; });
}
function codexKindRowUpdate(counts, all){
  if(!document.getElementById('cxKindRow')) return;
  document.querySelectorAll('#cxKindRow [data-kn], .bw-sheet [data-kn]').forEach(b=>{ const key = b.dataset.kn, n = key === 'all' ? all : (counts[key] | 0); b.textContent = n;
    const chip = b.closest('.ux-kind'); if(chip){ chip.classList.toggle('is-empty', !n); if(!n) chip.title = TX('ui.ux-kind-empty'); else chip.removeAttribute('title'); } });
  const br = document.querySelector('[data-cxkind="bramble"]'); if(br) br.title = TX('ui.ux-kind-bramble-tip');
}
function codexChunkSizes(gridEl){
  let cols = 6, trackW = 130, top = 250;
  try{
    const tr = getComputedStyle(gridEl).gridTemplateColumns.split(' ').filter(Boolean);
    if(tr.length && parseFloat(tr[0]) > 0){ cols = tr.length; trackW = parseFloat(tr[0]); }
    top = gridEl.getBoundingClientRect().top;
  }catch(e){}
  const rowH = Math.max(100, trackW * 1.32), h = window.innerHeight || 800;
  const rows = Math.max(1, Math.ceil((h - Math.max(0, top) - 30 + CODEX_AHEAD_PX) / rowH));
  return {first: Math.max(cols, Math.min(CODEX_FIRST_CHUNK, cols * rows)), step: Math.max(4, Math.min(30, cols * 2))};
}
function codexFilterCount(){ return [codexFilter.archetype, codexFilter.animal, codexFilter.mechLine, codexFilter.rarity, codexFilter.series, codexFilter.sub, codexSkillsChosen().length ? 1 : '', codexFilter.phylum, codexFilter.kind].filter(Boolean).length; }
function codexFilterBadge(){
  const t = document.getElementById('cxFiltersToggle'); if(!t) return; const n = codexFilterCount(); let b = t.querySelector('.cx-fcount');
  if(!n){ if(b) b.remove(); return; } if(!b){ b = document.createElement('b'); b.className = 'cx-fcount'; t.append(' ', b); } b.textContent = n;
}
function ui18CardSkillKeys(d){
  const out = [], seen = new Set(), add = (k0, lvl)=>{ const k = typeof eng35FusedKey === 'function' ? eng35FusedKey(k0) : k0; if(UI18_NOT_SKILL.has(k) || seen.has(k)) return; const p = skillDefOf(k); if(!p || !p.label || p.retired) return; seen.add(k); out.push({key:k, lvl}); };
  const e = (d && d.effects) || {}; Object.keys(e).forEach(k=>{ if(skillValOn(e[k])) add(k, 0); });
  const ls = (d && d.levelSkills) || {}; Object.keys(ls).map(Number).sort((a, b)=> a - b).forEach(L=>{ const o = ls[L] || ls[String(L)] || {}; Object.keys(o).forEach(k=>{ if(skillValOn(o[k])) add(k, L); }); });
  return out;
}
function codexSkillChoices(){ try{ const seen = new Set(); return skillBookEntries().filter(e=> e.ch === 'sk' && !e.hint).map(e=> ({key:skillFamilyId(e.key), icon:SKILL_ICON[skillFamilyId(e.key)] || e.icon, name: ['arrow', 'fireBolt', 'sleepPowder'  ].includes(skillFamilyId(e.key)) ? codexFamilyName(skillFamilyId(e.key)) : e.name})).filter(e=>{ if(seen.has(e.key)) return false; seen.add(e.key); return true; }); }catch(e){ return []; } }
function codexSkillUI(){
  const want = codexSkillsChosen(), btn = document.getElementById('cxSkillBtn'), act = document.getElementById('cxSkillActive'), panel = document.getElementById('cxSkillPanel');
  if(btn){ const b = btn.querySelector('.cx-fcount'); if(b){ b.textContent = want.length; b.hidden = !want.length; } btn.classList.toggle('primary', !!want.length); }
  if(panel && panel.dataset.built){ const on = new Set(want); panel.querySelectorAll('[data-cxskill]').forEach(c=> c.setAttribute('aria-pressed', on.has(c.dataset.cxskill))); const cl = panel.querySelector('[data-cxskillclear]'); if(cl) cl.disabled = !want.length; }
  if(act){ act.hidden = !want.length;
    act.innerHTML = want.length ? `<span>${escapeHtml(TX('ui.codex-skill-active'))}</span>${want.map(k=> `<button type="button" class="chip cx-sk-chip is-on" data-cxskilloff="${escapeAttr(k)}" aria-label="${escapeAttr(TX('ui.codex-skill-remove'))}: ${escapeAttr(skillPickName(k))}">${skillPickIcon(k)} ${escapeHtml(skillPickName(k))} <i aria-hidden="true">✕</i></button>`).join('')}<button type="button" class="btn small ghost" data-cxskillclear>${escapeHtml(TX('ui.codex-skill-clear'))}</button>` : ''; }
  codexFilterBadge();
}
function taxIsA(d, T){ if(!d || !T) return false; if(TAXO) return TAXO.isA(d, T); return archetypesOf(d).includes(T) || (d.species||[]).includes(T); }
function skillFamilyId(key){ return skillFamilies().byKey.get(key) || key; }
function cfSortOptionsHTML(sel, extra){
  return CF_SORTS.concat(extra || []).map(([k, key])=> `<option value="${k}" ${sel===k?'selected':''}>${escapeHtml(key())}</option>`).join('');
}
function cfWire(root, f, P, onChange, keep){
  const $ = id=> root.querySelector('#' + P + id); if(!$('Sort')) return;
  const changed = ()=>{ ui(); onChange && onChange(); };
  const ui = ()=>{ const n = cfActiveCount(f), b = $('FiltersBtn'), c = b && b.querySelector('.cx-fcount'); if(c){ c.textContent = n; c.hidden = !n; }
    const cl = $('Clear'); if(cl) cl.disabled = !n;
    const sb = $('SkillBtn'), ns = (f.skills || []).length; if(sb){ const k = sb.querySelector('.cx-fcount'); if(k){ k.textContent = ns; k.hidden = !ns; } sb.classList.toggle('primary', !!ns); }
    const pn = $('SkillPanel'); if(pn && pn.dataset.built){ const on = new Set(f.skills || []); pn.querySelectorAll('[data-cxskill]').forEach(x=> x.setAttribute('aria-pressed', on.has(x.dataset.cxskill))); }
    const act = $('SkillActive'); if(act){ act.hidden = !ns; act.innerHTML = ns ? `<span>${escapeHtml(TX('ui.codex-skill-active'))}</span>${f.skills.map(k=> `<button type="button" class="chip cx-sk-chip is-on" data-cxskilloff="${escapeAttr(k)}" aria-label="${escapeAttr(TX('ui.codex-skill-remove'))}: ${escapeAttr(skillPickName(k))}">${skillPickIcon(k)} ${escapeHtml(skillPickName(k))} <i aria-hidden="true">✕</i></button>`).join('')}` : ''; } };
  const tog = $('FiltersBtn'), panel = $('Panel');
  if(tog && panel) tog.addEventListener('click', ()=>{ panel.hidden = !panel.hidden; tog.setAttribute('aria-expanded', !panel.hidden); if(keep) keep.panel = !panel.hidden; });
  [['Arch', 'archetype'], ['Animal', 'animal'], ['Phylum', 'phylum'], ['Rarity', 'rarity'], ['MechLine', 'mechLine']].forEach(([id, k])=>{ const el = $(id); if(el) el.addEventListener('change', ()=>{ f[k] = el.value; changed(); }); });
  $('Sort').addEventListener('change', e=>{ f.sort = e.target.value; changed(); });
  { const d = $('SortDir'); if(d) d.addEventListener('click', ()=>{ f.dir = f.dir === 'asc' ? 'desc' : 'asc'; d.textContent = cfDirLabel(f.dir); changed(); }); }
  { const cl = $('Clear'); if(cl) cl.addEventListener('click', ()=>{ Object.assign(f, {archetype:'', animal:'', phylum:'', rarity:'', mechLine:'', skills:[]}); ['Arch', 'Animal', 'Phylum', 'Rarity', 'MechLine'].forEach(id=>{ const el = $(id); if(el) el.value = ''; }); changed(); }); }
  const sb = $('SkillBtn'), sp = $('SkillPanel');
  if(sb && sp) sb.addEventListener('click', ()=>{ if(!sp.dataset.built){ sp.innerHTML = `<div class="cx-skill-head"><small>${escapeHtml(TX('ui.codex-skill-hint'))}</small></div>` + skillPickerChipsHTML(codexSkillChoices(), new Set(f.skills || [])); sp.dataset.built = '1'; }
    sp.hidden = !sp.hidden; sb.setAttribute('aria-expanded', !sp.hidden); if(keep) keep.skills = !sp.hidden; });
  if(keep && keep.panel && tog && panel){ panel.hidden = false; tog.setAttribute('aria-expanded', true); }
  if(keep && keep.skills && sb && sp){ keep.skills = false; sb.click(); }
  const onPick = e=>{ const t = e.target && e.target.closest ? e.target : null; if(!t) return;
    const chip = t.closest('[data-cxskill]'), off = t.closest('[data-cxskilloff]'); const cur = (f.skills || []).slice();
    if(chip){ const k = chip.dataset.cxskill; f.skills = cur.includes(k) ? cur.filter(x=> x !== k) : cur.concat(k); changed(); }
    else if(off){ f.skills = cur.filter(x=> x !== off.dataset.cxskilloff); changed(); } };
  if(sp) sp.addEventListener('click', onPick); { const act = $('SkillActive'); if(act) act.addEventListener('click', onPick); }
  ui();
}
function codexKeepInView(el){ try{ const r = el.getBoundingClientRect(); if(r.top < 0) el.scrollIntoView({block:'start', behavior: reducedMotion() ? 'auto' : 'smooth'}); }catch(e){} }
function codexLeafTurn(host, dir, draw){
  if(host && host._cxTurnEnd){ try{ host._cxTurnEnd(); }catch(e){} }
  const live = !!host && host.isConnected && !document.hidden && fxAtLeast('med');
  const calm = live && reducedMotion();
  const clone = (el)=>{ const c = el.cloneNode(true); c.querySelectorAll('[id]').forEach(x=> x.removeAttribute('id')); c.removeAttribute('id'); c.setAttribute('aria-hidden', 'true'); c.removeAttribute('aria-label'); c.querySelectorAll('a, button, input, select, textarea, [tabindex]').forEach(x=> x.setAttribute('tabindex', '-1')); return c; };
  const geo = to=>{ let x = 0, y = 0, n = to; while(n && n !== host){ x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return {x, y, w: to.offsetWidth, h: to.offsetHeight}; };
  const put = (el, g)=>{ Object.assign(el.style, {position: 'absolute', left: g.x + 'px', top: g.y + 'px', width: g.w + 'px', height: g.h + 'px', margin: '0'}); }, place = (el, to)=> put(el, geo(to));
  let old = null;
  if(live && !calm){
    const single = host.querySelector('.pg-single');
    const from = single || host.querySelector(dir > 0 ? '.pg-right' : '.pg-left'), other = single ? null : host.querySelector(dir > 0 ? '.pg-left' : '.pg-right');
    if(from && !from.classList.contains('is-blank')) old = {single: !!single, from, geo: geo(from), front: clone(from), hold: other && !other.classList.contains('is-blank') ? clone(other) : null};
    if(old){ put(old.front, old.geo); if(old.hold) place(old.hold, other); }
  }
  draw();
  if(!live) return;
  try{ SoundKit.pageTurn && SoundKit.pageTurn(); }catch(e){}
  const bits = []; let gone = false;
  const end = ()=>{ if(gone) return; gone = true; bits.forEach(x=>{ try{ x.remove(); }catch(e){} }); host._cxTurnEnd = null; };
  host._cxTurnEnd = end;
  if(calm){ host.querySelectorAll('.al-page, .bk-page').forEach(pg=>{ pg.classList.remove('pg-xfade'); void pg.offsetWidth; pg.classList.add('pg-xfade'); });
    const t = setTimeout(()=>{ host.querySelectorAll('.pg-xfade').forEach(pg=> pg.classList.remove('pg-xfade')); host._cxTurnEnd = null; }, 260);
    host._cxTurnEnd = ()=>{ clearTimeout(t); host.querySelectorAll('.pg-xfade').forEach(pg=> pg.classList.remove('pg-xfade')); host._cxTurnEnd = null; }; return; }
  if(!old){ const pg = host.querySelector('.pg-single'); if(pg){ pg.classList.add('pg-in-back'); setTimeout(()=> pg.classList.remove('pg-in-back'), 600); } host._cxTurnEnd = null; return; }
  const dest = old.single ? host.querySelector('.pg-single') : host.querySelector(dir > 0 ? '.pg-left' : '.pg-right');
  const reveal = old.single ? null : host.querySelector(dir > 0 ? '.pg-right' : '.pg-left');
  if(old.hold){ old.hold.classList.add('pg-hold'); host.appendChild(old.hold); bits.push(old.hold); }
  if(reveal && !reveal.classList.contains('is-blank')){ const cast = document.createElement('div'); cast.className = 'pg-cast pg-cast-' + (dir > 0 ? 'fwd' : 'back'); cast.setAttribute('aria-hidden', 'true'); place(cast, reveal); host.appendChild(cast); bits.push(cast); }
  host.style.setProperty('--pg-turn-ms', CODEX_TURN_MS + 'ms');
  const dirCls = dir > 0 ? 'pg-leaf-fwd' : 'pg-leaf-back';
  const leaf = document.createElement('div'); leaf.className = 'pg-leaf pg-leaf-two ' + (old.single ? 'pg-leaf-mid ' : '') + dirCls; leaf.setAttribute('aria-hidden', 'true');
  put(leaf, old.geo);
  if(!old.single){ const L = host.querySelector('.pg-left'), R = host.querySelector('.pg-right'); if(L && R){ const gl = geo(L), gr = geo(R); leaf.style.transformOrigin = ((gl.x + gl.w + gr.x) / 2 - old.geo.x) + 'px 50%'; } }
  old.front.classList.add('pg-face', 'pg-face-front'); Object.assign(old.front.style, {left: '0px', top: '0px', width: '100%', height: '100%'});
  leaf.appendChild(old.front);
  if(dest && !dest.classList.contains('is-blank')){ const back = clone(dest); back.classList.add('pg-face', 'pg-face-back'); Object.assign(back.style, {position: 'absolute', left: '0px', top: '0px', width: '100%', height: '100%', margin: '0'}); leaf.appendChild(back); }
  host.appendChild(leaf); bits.push(leaf);
  if(old.single && dest){ dest.style.visibility = 'hidden'; bits.push({remove: ()=>{ dest.style.visibility = ''; }}); }
  leaf.addEventListener('animationend', e=>{ if(e.target === leaf) end(); }); setTimeout(end, CODEX_TURN_MS + 80);
}
function saveBattlefieldBgOverride(v){ try{ localStorage.setItem(BATTLEFIELD_BG_KEY, v); }catch(e){} }
function pips3Ghost(bopts){ try{ const lv = bopts && bopts.live; if(!lv || lv.uid == null || reducedMotion()) return false; return !!currentCardByUidSafe(lv.uid); }catch(e){ return false; } }
function pips3Anim(uid, k, kind){
  const m = matchState; if(PIPS3.m !== m){ PIPS3.m = m; PIPS3.rec.clear(); }
  const key = uid + '|' + k, sc = pips3Scale(), dur = PIPS3.DUR / sc, now = PIPS3.now(); let r = PIPS3.rec.get(key);
  if(reducedMotion()) return kind === 'back' ? null : {gone: true};
  if(!r || (kind !== 'spent' && r.kind !== kind)){
    if(!r && kind === 'back') return null;
    if(now - PIPS3.batchAt > 400) PIPS3.idx = 0; PIPS3.batchAt = now;
    r = {kind, t0: now + Math.min(PIPS3.idx++, 10) * PIPS3.STEP / sc}; PIPS3.rec.set(key, r); }
  const el = now - r.t0; if(el >= dur){ if(kind === 'back'){ PIPS3.rec.delete(key); return null; } return {gone: true}; }
  return {cls: 'p3-' + kind, style: `--p3-d:${Math.round(dur)}ms;--p3-dl:${Math.round(-el)}ms`};
}
function skillBookKeys(){
  const sig = skillBookSig();
  if(skillBookMemo && skillBookMemo.sig === sig) return skillBookMemo.list.filter(e=> e.ch === 'sk' && !e.hint).map(e=> e.key);
  if(skillKeysMemo && skillKeysMemo.sig === sig) return skillKeysMemo.keys;
  const met = skillBookSeen(), shown = p=> p.label && !p.retired && !p.eng35Rider && !skillHiddenNow(p.key) && (adminModeEnabled || met.has(p.key));
  const list = PASSIVE_DEFS.filter(shown).concat(SKILL_DEFS.filter(s=> shown(s) && !PASSIVE_DEFS.some(p=> p.key === s.key))).sort((a, b)=> a.label.localeCompare(b.label));
  const first = new Map(), kept = [];
  list.forEach(p=>{ const f = first.get(p.label); if(!f){ const o = {key:p.key}; first.set(p.label, o); kept.push(o); return; } if(/Grant$/.test(f.key) && !/Grant$/.test(p.key)) f.key = p.key; });
  const keys = kept.map(o=> o.key); skillKeysMemo = {sig, keys}; return keys;
}
function skillBookEntriesNow(){
  const met = skillBookSeen(), shown = p=> p.label && !p.retired && !p.eng35Rider   && !skillHiddenNow(p.key) && (adminModeEnabled || met.has(p.key));
  const list = PASSIVE_DEFS.filter(shown).concat(SKILL_DEFS.filter(s=> shown(s) && !PASSIVE_DEFS.some(p=> p.key === s.key))).sort((a, b)=> a.label.localeCompare(b.label));
  const ic = k=> SKILL_ICON[k] ? SKILL_ICON[k] + ' ' : '';
  const out = list.map(p=>{ let txt = ''; try{ txt = skillText(p, p.kind === 'number' && !p.blankOk   ? 1 : true, {}); }catch(e){ try{ txt = p.desc(1); }catch(_){ txt = ''; } }
    const ans = (SKILL_COUNTERS[p.key]||[]).map(k=>{ const pd = PASSIVE_DEFS.find(x=> x.key===k); return pd ? `${ic(k)}${escapeHtml(pd.label)}` : escapeHtml(SKILL_COUNTER_EXTRA[k] || k); });
    if(p.codexNote) txt += ' ' + p.codexNote;
    { const cx = typeof SKILL_CODEX_NOTE !== 'undefined' && SKILL_CODEX_NOTE[p.key]; if(cx) txt += ' ' + cx(); }
    return {ch:'sk', key:p.key, icon:SKILL_ICON[p.key] || '✨', name:p.label, legendary:!!p.legendary  , html:keywordizeHTML(escapeHtml(txt)), ans:ans.join(', '),
      find:(p.label + ' ' + p.key + ' ' + (p.legendary ? TX('ui.legendary-ability') + ' ' : '') + txt + ' ' + ans.join(' ')).replace(/<[^>]*>/g, ' ').toLowerCase()}; });
  { const seenNm = new Map(), kept = [];
    out.forEach(e=>{ const f = seenNm.get(e.name);
      if(!f){ seenNm.set(e.name, e); kept.push(e); return; }
      f.find += ' ' + e.find;
      if(/Grant$/.test(f.key) && !/Grant$/.test(e.key)){ const g = {key:f.key, html:f.html}; f.key = e.key; f.icon = e.icon; f.html = e.html; if(e.key === 'tide') f.html += ' ' + g.html; return; }
      const base = f.key, thr = typeof THR_APP !== 'undefined' && THR_APP[base];
      if(thr){ let vals = [thr.n]; try{ Object.values(getCardDefs()).forEach(d=>{ const v = d && d.effects && d.effects[base]; if(Number(v) > 0 && v !== true) vals.push(Math.round(Number(v))); }); }catch(err){}
        vals = [...new Set(vals)].sort((x, y)=> x - y);
        const pd = PASSIVE_DEFS.find(x=> x.key === base), line = THR_TX[base].line({n: thr.n, skills: grantText(thrGrantApp(base, {}))});
        f.html = keywordizeHTML(escapeHtml(line + ' ' + (pd && pd.codexNote ? pd.codexNote + ' ' : '') + TX('ui.ui24-thresholds', {list: vals.join(', ')}))); }
      });
    out.length = 0; kept.forEach(e=> out.push(e)); }
  if(!adminModeEnabled){
    const miss = BASIC_SKILL_HINTS.filter(k=> !out.some(e=> e.key === k)), intro = miss.length ? skillIntroMaps(miss) : {};
    const pr = (()=>{ try{ return loadConquestProgress(); }catch(e){ return {completed:[]}; } })();
    miss.forEach(k=>{ const m = intro[k]; let open = false; try{ open = !!(m && isMapUnlocked(m, pr)); }catch(e){} if(!open) return;
      out.push({ch:'sk', key:k, hint:true, icon: skillHiddenNow(k) ? '' : (SKILL_ICON[k] || '✨'), name:'?', html:escapeHtml(TX('ui.book-hint-q')), ans:'', find:''}); });
  }
  try{ const txts = out.filter(e=> !e.hint).map(e=> e.find).join(' ');
    STATUS_KEYWORDS.forEach(k=>{ const met = adminModeEnabled || coachSeen.has('st-' + k.k) || coachSeen.has('st-' + k.name.toLowerCase()) || new RegExp(k.re.source, 'i').test(txts); if(!met) return;
      const txt = k.text.charAt(0).toUpperCase() + k.text.slice(1) + (k.codex ? ' ' + k.codex : '');
      out.push({ch:'st', key:'st-' + k.k, icon:`<span class="bk-dot" style="--kw:${k.c}"></span>`, name:k.name, html:keywordizeHTML(escapeHtml(txt)), ans:'', find:(k.name + ' ' + txt).toLowerCase()}); }); }catch(e){}
  const pr = loadConquestProgress(), rows = new Map();
  CONQUEST_MAPS.filter(m=> !m.reserved && !m.endless && (adminModeEnabled || isMapUnlocked(m, pr))).forEach(m=> m.nodes.forEach(n=>{ if(n.kind === 'tutorial') return;
    let r = null; try{ r = fightRules(m.id, n); }catch(e){} fieldConditionRows(r).forEach(row=>{ if(!rows.has(row.key) && (adminModeEnabled || fieldRowState(row.key) !== 'unknown')) rows.set(row.key, row); }); }));
  [...rows.values()].sort((a, b)=> a.name.localeCompare(b.name)).forEach(row=> out.push({ch:'fx', key:row.key, icon:row.icon, name:row.name, html:keywordizeHTML(escapeHtml(row.text + (row.codex ? ' ' + row.codex : '')))  , ans:'', find:(row.name + ' ' + row.text).toLowerCase()}));
  plannedSkillEntries().forEach(e=> out.push(e));
  return out;
}
function mcxMapBody(m, S){
  const pr = S.pr, defs = getCardDefs(), num = mapNumberOf(m.id), out = [];
  if(m.blurb) out.push(`<p class="mx-blurb">${escapeHtml(m.blurb)}</p>`);
  const rows = new Map(); m.nodes.forEach(n=>{ if(n.kind === 'tutorial') return; let r = null; try{ r = fightRules(m.id, n); }catch(e){} fieldConditionRows(r).forEach(row=>{ if(!rows.has(row.key)) rows.set(row.key, row); }); });
  const fx = [...rows.values()].map(row=>{ const seen = adminModeEnabled || fieldRowState(row.key) !== 'unknown';
    return `<li class="${seen ? '' : 'is-unknown'}"><span>${row.icon} ${escapeHtml(row.name)}</span>${seen ? `<small>${keywordizeHTML(escapeHtml(row.text + (row.codex ? ' ' + row.codex : '')))}</small>` : `<span class="fcr-q" title="${escapeAttr(fieldRowQTip(row))}">?</span>`}</li>`; }).join('');
  out.push(`<h4 class="mx-h">${escapeHtml(TX('ui.ui54-fx'))}</h4>${fx ? `<ul class="mc-fx mx-fx">${fx}</ul>` : `<p class="panel-sub">${escapeHtml(TX('ui.ui54-nofx'))}</p>`}`);
  let list = []; try{ const e = mpEntry(m.sub ? m.parent : m.id); list = m.sub ? (e.submaps[m.id] || []) : e.cards; }catch(e){}
  const vis = list.filter(id=>{ const d = defs[id]; return d && !d.test && !d.token && (adminModeEnabled || (!isCardHiddenForPlayer(d) && codexRevealedForPlayer(id, d))); });
  const first = mcxFirstMaps(), fresh = vis.filter(id=> !m.sub && first.get(id) === num), old = vis.length - fresh.length;
  if(vis.length) out.push(`<h4 class="mx-h">${escapeHtml(TX('ui.ui54-cards'))}</h4><div class="mx-cards">${fresh.map(id=> `<span class="mx-nc" data-mxcard="${escapeAttr(id)}">${cardChipHTML(defs[id], {noDefid: true})}<b class="mx-new">${escapeHtml(TX('ui.ui54-new'))}</b></span>`).join('')}${old ? `<small class="mx-more">${escapeHtml(TX('ui.ui54-earlier', {n: old}))}</small>` : ''}</div>`);
  const bn = m.nodes.slice().reverse().find(n=> /boss/.test(n.kind || '')), beaten = bn && pr.completed.includes(conquestNodeId(m.id, bn.key));
  const un = m.sub ? (mpMapById(m.parent) || {}).name : (m.unlockAfter ? (mpMapById(m.unlockAfter) || {}).name : (num ? (mainConquestMaps()[num - 1] || {}).name : ''));
  const facts = (bn ? `<li><span>${escapeHtml(TX('ui.ui54-boss'))}</span><b>${beaten || adminModeEnabled ? `${bn.icon || '👑'} ${escapeHtml(bn.name || '')}` : '?'}</b></li>` : '') + (un ? `<li><span>${escapeHtml(TX('ui.ui54-opens', {name: un}))}</span></li>` : '');
  if(facts) out.push(`<ul class="mx-facts">${facts}</ul>`);
  const subs = S.subs[m.id] || [];
  if(subs.length) out.push(`<h4 class="mx-h">${escapeHtml(TX('ui.ui54-sides'))}</h4><div class="mx-subs">${subs.map(s=> mcxScrollHTML(s, S, mcxOpen.has('m:' + s.id))).join('')}</div>`);
  return out.join('');
}
function mcxStep(panel, d){ const S = mcxMaps(), i = S.mains.findIndex(m=> m.id === mcxCurrent(S)), m = S.mains[i + d]; if(m) mcxShow(panel, m.id, d); }
function mapCodexHTML(){
  mcxFirstMemo = null; const S = mcxMaps();
  return `<div class="panel mx-panel${fxAtLeast('med') && !reducedMotion() ? ' mx-anim' : ''}"><div class="mx-one">${mcxOneHTML(S)}</div></div>`;
}
function cardUsageStats(defId){
  if(!isSignedIn()) return {available:false, reason:'signedout'};
  if(matchHistoryList===null) return {available:false, reason:'loading'};
  if(!matchHistoryList.length) return {available:false, reason:'empty'};
  let timesPlayed=0, matchesWith=0, winsWith=0, totalWins=0;
  matchHistoryList.forEach(row=>{
    if(row.result==='win') totalWins++;
    const plays = (row.log||[]).filter(ev=> myPlay(ev) && ev.defId===defId);
    if(plays.length){ timesPlayed += plays.length; matchesWith++; if(row.result==='win') winsWith++; }
  });
  const matchesTotal = matchHistoryList.length;
  if(!matchesWith) return {available:true, everPlayed:false, matchesTotal};
  return {
    available:true, everPlayed:true, matchesTotal, timesPlayed, matchesWith, winsWith,
    winRate: Math.round(100*winsWith/matchesWith),
    contribution: totalWins>0 ? Math.round(100*winsWith/totalWins) : null,
  };
}
function recordCardStatsForMatch(m){
  if(!m || m._cardStatsDone) return; m._cardStatsDone = true;
  const lists = m._csEv || []; m._csEv = null;
  if(m.mode === 'sandbox' || m.mode === 'rogue'   || m.fxLib || m.testKit || m.adminTest) return;
  const side = (m.mode === 'liveRanked' && m.liveMySeat === 2) ? 'B' : 'A', stats = m.stats;
  cardStatsLater(()=> addCardStats(tallyCardStats(side, stats, lists)));
}
function cardRecordHTML(defId){
  const r = loadCardStats()[defId]; if(!Array.isArray(r) || !r.some(x=> x > 0)) return '';
  const tiles = CARD_STATS_FIELDS.map((f, i)=> (r[i] > 0) ? `<div class="cd-rec" title="${escapeAttr(f.label)}"><b>${Number(r[i]).toLocaleString('en-US')}</b><small>${f.icon} ${escapeHtml(f.label)}</small></div>` : '').join('');
  return `<div class="cd-record"><h3>Your record</h3><div class="cd-rec-grid">${tiles}</div></div>`;
}
function neCodexCopiesHTML(defId){
  const d = getCardDefs()[defId]; if(!d) return ''; try{ if(copyModelOn()) copyModelSync(defId); }catch(e){}
  const a = (myCardCopies[defId] || []).filter(Boolean); if(!a.length) return '';
  const groups = new Map(); copyOrder(defId).forEach(i=>{ const c = (myCardCopies[defId] || [])[i]; if(!c) return; const t = forgeCopyTreatment(c); if(!groups.has(t)) groups.set(t, []); groups.get(t).push(c); });
  const plain = TX('ui.nf-copy-plain'), keys = [...groups.keys()].sort((x, y)=> (x === plain ? -1 : y === plain ? 1 : x.localeCompare(y)));
  const tile = c=>{ const L = copyLevel(defId, c), cls = [copyFinishClass(d, c), c.shiny ? 'is-shiny' : ''].filter(Boolean).join(' ');
    return `<button type="button" class="ne-cx-copy" data-ne-cx-copy="${escapeAttr(c.uid || '')}" aria-label="${escapeAttr(forgeCopyTreatment(c) + ': ' + TX('ui.nf-copy-level', {n: L}))}" style="${c.shiny ? lookStyle(defId, 'shiny') : ''}"><span class="ne-cx-tile">${cardTileHTML(d, {inPlay:true, extraClass: cls})}</span><b class="ne-cx-lv">${escapeHtml(TX('ui.nf-copy-level', {n: L}))}</b></button>`; };
  return `<div class="ne-cx-copies"><h3>${escapeHtml(TX('ui.ne-cx-copies', {n: a.length}))} </h3>${keys.map(k=> `<div class="ne-cx-group"><small class="ne-cx-g">${escapeHtml(k)} ×${groups.get(k).length}</small><div class="ne-cx-row">${groups.get(k).map(tile).join('')}</div></div>`).join('')}</div>`;
}
function mountDetailCard(root, o){
  o = o || {};
  const dc = root && (root.matches && root.matches('[data-dc]') ? root : root.querySelector('[data-dc]')); if(!dc) return null;
  if(dc._dc) dc._dc.destroy();
  const stage = dc.querySelector('.dc-stage'), spin = dc.querySelector('.dc-spin'), front = dc.querySelector('.dc-front'), shadow = dc.querySelector('.dc-shadow');
  const can = v=> typeof v === 'function' ? !!v() : v !== false;
  let turn = dc.dataset.face === 'back' ? 180 : 0, tx = 0, ty = 0, px = 0, py = 0, drag = null, swallowClick = 0, dead = false, hover = false, heatT = 0;
  const heat = ms=>{ if(still()) return; dc.classList.add('is-hot'); clearTimeout(heatT); heatT = setTimeout(()=>{ if(!drag && !hover) dc.classList.remove('is-hot'); }, ms); };
  const faceOf = t=> ((Math.round(t / 180) % 2) + 2) % 2 ? 'back' : 'front';
  const still = ()=> o.still != null ? !!o.still : detailStill();
  const paint = ()=>{
    if(dead) return;
    const s0 = still(); dc.classList.toggle('is-still', s0);
    { const fc = Math.cos((turn + ty) * Math.PI / 180) < -0.000001 ? 'back' : 'front'; if(dc.dataset.facing !== fc) dc.dataset.facing = fc; }
    if(s0){ spin.style.transform = ''; dc.style.removeProperty('--dc-dim'); return; }
    const deg = turn + ty, r = deg * Math.PI / 180, s = Math.sin(r), c = Math.cos(r);
    spin.style.transform = `rotateX(${tx.toFixed(2)}deg) rotateY(${deg.toFixed(2)}deg)`;
    dc.style.setProperty('--dc-px', px.toFixed(3)); dc.style.setProperty('--dc-py', py.toFixed(3));
    dc.style.setProperty('--dc-dim', (0.62 + 0.38 * Math.abs(c)).toFixed(3));
    dc.style.setProperty('--dc-sheen', (50 - 140 * s).toFixed(1) + '%');
    if(shadow) shadow.style.transform = `translateX(${(-26 * s).toFixed(1)}px) scaleX(${(0.25 + 0.75 * Math.abs(c)).toFixed(3)})`;
    const tile = front && front.querySelector('.card-tile');
    if(tile && tile.classList.contains('is-holo')){
      const hx = 0.5 - 0.45 * s + px * 0.2, hy = 0.4 + py * 0.25;
      tile.style.setProperty('--hx', (hx * 100).toFixed(1) + '%'); tile.style.setProperty('--hy', (hy * 100).toFixed(1) + '%');
      tile.style.setProperty('--hbx', (50 + (hx - 0.5) * 90).toFixed(1) + '%'); tile.style.setProperty('--hby', (50 + (hy - 0.5) * 90).toFixed(1) + '%');
      tile.classList.add('holo-active'); }
  };
  const mode = m=>{ spin.classList.toggle('is-live', m === 'live'); spin.classList.toggle('is-long', m === 'long'); spin.classList.toggle('is-slow', m === 'slow'); };
  let slowUntil = 0;
  const settle = ()=>{ dc.dataset.face = faceOf(turn); stage && stage.setAttribute('aria-pressed', dc.dataset.face === 'back' ? 'true' : 'false'); if(o.onFace) try{ o.onFace(dc.dataset.face); }catch(e){} };
  const flip = dir=>{ if(dead) return; mode(o.slow ? 'slow' : ''); if(o.slow) slowUntil = Date.now() + 1300; heat(o.slow ? 1400 : 650); turn += (dir < 0 ? -180 : 180); tx = ty = 0; paint(); settle(); try{ SoundKit.cardFlip && SoundKit.cardFlip(); }catch(e){} };
  const show = (face, instant)=>{ if(dead) return; if(faceOf(turn) !== face) turn += 180; if(instant){ spin.classList.add('no-anim'); } mode(''); paint(); settle(); if(instant){ void spin.offsetWidth; spin.classList.remove('no-anim'); } };
  const spinOnce = ()=>{ if(dead) return;
    if(still()){ try{ if(reducedMotion() || !stage || !stage.animate){ flip(1); return; } stage.animate([{transform:'rotateY(0deg)'}, {transform:'rotateY(360deg)'}], {duration:700, easing:'cubic-bezier(.3,.7,.2,1)'}); try{ SoundKit.cardFlip && SoundKit.cardFlip(); }catch(e){} }catch(e){ flip(1); } return; }
    mode('long'); heat(1200); turn += 360; paint(); setTimeout(()=>{ if(!drag) mode(''); }, 1150); };
  const tiltTo = (e)=>{ const r = stage.getBoundingClientRect(); if(!r.width) return;
    px = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)); py = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1));
    tx = -py * 10; ty = px * 12; hover = true; dc.classList.add('is-hot'); mode('live'); paint(); };
  const untilt = ()=>{ px = py = tx = ty = 0; hover = false; if(Date.now() >= slowUntil){ dc.classList.remove('is-hot'); mode(''); } paint(); };
  const onMove = e=>{
    if(drag && drag.id === e.pointerId){
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if(!drag.on){
        if(Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.3 && can(o.spin)){ drag.on = true; try{ stage.setPointerCapture(e.pointerId); }catch(_){} dc.classList.add('is-dragging', 'is-hot'); tx = ty = 0; mode('live'); }
        else if(Math.abs(dy) > 10){ drag = null; return; } else return;
      }
      const w = stage.getBoundingClientRect().width || 300, now = performance.now();
      if(!still()){ turn = drag.turn0 + dx / w * 180; drag.v = (turn - drag.lastTurn) / Math.max(8, now - drag.lastT) * 1000; drag.lastTurn = turn; drag.lastT = now; paint(); }
      return;
    }
    if((e.pointerType === 'mouse' || e.pointerType === 'pen') && can(o.tilt) && !still() && Date.now() >= slowUntil) tiltTo(e);
  };
  const onDown = e=>{ if(e.button > 0) return; drag = {id: e.pointerId, x: e.clientX, y: e.clientY, turn0: turn, lastTurn: turn, lastT: performance.now(), v: 0, on: false}; };
  const onUp = e=>{
    if(!drag || drag.id !== e.pointerId) return; const d0 = drag; drag = null;
    if(!d0.on) return;
    dc.classList.remove('is-dragging'); swallowClick = Date.now() + 400;
    if(still()){ if(Math.abs(e.clientX - d0.x) > 40) flip(e.clientX < d0.x ? -1 : 1); return; }
    const extra = Math.max(-3, Math.min(3, Math.round(d0.v * 0.25 / 180))) * 180;
    turn = Math.round((turn + extra) / 180) * 180; if(o.settle === 'front' && faceOf(turn) === 'back') turn += (d0.v < 0 ? -180 : 180);
    tx = ty = 0; mode(Math.abs(extra) >= 360 ? 'long' : ''); heat(Math.abs(extra) >= 360 ? 1200 : 650); paint(); settle(); if(Math.abs(extra) >= 360) setTimeout(()=> mode(''), 1150);
    if(e.pointerType !== 'mouse') untilt();
  };
  const onCancel = e=>{ if(drag && drag.id === e.pointerId){ const was = drag.on; drag = null; dc.classList.remove('is-dragging'); if(was){ turn = Math.round(turn / 180) * 180; if(o.settle === 'front' && faceOf(turn) === 'back') turn += 180; mode(''); paint(); settle(); } } };
  const onClick = e=>{ if(Date.now() < swallowClick){ e.preventDefault(); e.stopPropagation(); swallowClick = 0; return; }
    if(typeof o.tap === 'function'){ o.tap(e); return; } if(o.tap === 'none') return; flip(1); };
  const onKey = e=>{ if(o.keys === false) return;
    if(e.key === 'Enter' || e.key === ' '){ if(o.tap === 'none') return; e.preventDefault(); e.stopPropagation(); typeof o.tap === 'function' ? o.tap(e) : flip(1); }
    else if(e.key === 'ArrowLeft' || e.key === 'ArrowRight'){ e.preventDefault(); e.stopPropagation(); flip(e.key === 'ArrowLeft' ? -1 : 1); } };
  stage.addEventListener('pointermove', onMove); stage.addEventListener('pointerdown', onDown); stage.addEventListener('pointerup', onUp);
  stage.addEventListener('pointercancel', onCancel); stage.addEventListener('pointerleave', e=>{ if(!drag && e.pointerType !== 'touch') untilt(); });
  dc.addEventListener('click', onClick, true); stage.addEventListener('keydown', onKey);
  const ctl = {el: dc, flip, show, spinOnce, face: ()=> faceOf(turn),
    setFront(html){ front.innerHTML = html + '<span class="dc-glare" aria-hidden="true"></span>'; paint(); },
    destroy(){ dead = true; stage.removeEventListener('pointermove', onMove); stage.removeEventListener('pointerdown', onDown); stage.removeEventListener('pointerup', onUp);
      stage.removeEventListener('pointercancel', onCancel); dc.removeEventListener('click', onClick, true); stage.removeEventListener('keydown', onKey); if(dc._dc === ctl) dc._dc = null; }};
  dc._dc = ctl; paint(); settle();
  return ctl;
}
function edit1DefaultLv(c){ return Math.min(11, Math.max(1, cardBaseLevel(c || editingCard) + 1)); }
function readOnValue(row){
  const famEl = row.querySelector('[data-t="onFamily"]');
  if(!famEl) return null;
  const isFamily = TRIGGER_FAMILIES.some(f=>f.familyKey===famEl.value);
  if(isFamily){
    const subEl = row.querySelector('[data-t="onSub"]');
    return subEl ? subEl.value : famEl.value;
  }
  return famEl.value;
}
function actionFieldsHTML(t,i){
  const aDef = ACTION_DEFS.find(x=>x.key===t.do); if(!aDef) return '';
  let html = '';
  const isBuffOrDebuff = aDef.key==='buff' || aDef.key==='debuff';
  if(aDef.fields.includes('amount')) html += `<input type="number" placeholder="${isBuffOrDebuff?'attack':'amount'}" class="w-64" data-t="amount" data-i="${i}" value="${t.amount!=null&&t.amount!=='attack'?t.amount:''}">`;
  if(aDef.key==='damage' || aDef.key==='heal' || aDef.key==='rebuild'){
    const mode = t.amount==='attack' ? 'attack' : t.amount==='health' ? 'health' : 'custom';
    html += `<select data-t="amtMode" data-i="${i}" title="Use a fixed number, or an amount equal to this card's own current Attack or Health stat.">
      <option value="custom" ${mode==='custom'?'selected':''}>Custom amount</option>
      <option value="attack" ${mode==='attack'?'selected':''}>= My Attack</option>
      <option value="health" ${mode==='health'?'selected':''}>= My Health</option>
    </select>`;
  }
  if(aDef.fields.includes('amount2')) html += `<input type="number" placeholder="${isBuffOrDebuff?'health':'amount2'}" class="w-64" data-t="amount2" data-i="${i}" value="${t.amount2!=null?t.amount2:''}">`;
  if(aDef.fields.includes('nameMatch')) html += `<input type="text" placeholder="card name" class="w-110" data-t="nameMatch" data-i="${i}" value="${escapeAttr(t.nameMatch||'')}">`;
  if(aDef.fields.includes('matchMode')) html += `<select data-t="matchMode" data-i="${i}"><option value="exact" ${t.matchMode==='exact'?'selected':''}>exact name</option><option value="contains" ${t.matchMode!=='exact'?'selected':''}>name contains…</option></select>`;
  if(aDef.fields.includes('count')) html += `<input type="number" placeholder="count" class="w-56" data-t="count" data-i="${i}" value="${t.count||1}">`;
  if(FLURRY_ACTS_APP.includes(t.do)) html += `<span class="t-unit">×</span><input type="number" min="1" max="8" placeholder="1" class="w-56" title="${escapeAttr(TX('ui.sk-flurry-codex'))}" data-t="times" data-i="${i}" value="${t.times>1 ? t.times : ''}">`;
  if(aDef.fields.includes('grantSkill')){ const ks = eng50GrantChoices(), cur = t.skill && ks.includes(t.skill) ? t.skill : '', pd = PASSIVE_DEFS.find(p=> p.key === cur);
    html += `<select data-t="grantSkill" data-i="${i}"><option value="">${escapeHtml(TX('ui.act-grant-pick'))}</option>${ks.map(k=> `<option value="${k}" ${cur===k?'selected':''}>${escapeHtml((PASSIVE_DEFS.find(p=> p.key === k) || {}).label || k)}</option>`).join('')}</select>`;
    if(pd && pd.kind !== 'boolean') html += `<input type="number" min="1" placeholder="N" class="w-56" data-t="grantN" data-i="${i}" value="${typeof t[cur] === 'number' ? t[cur] : 1}">`; }
  if(aDef.fields.includes('musterFit')){ const f = t.fit || {}, sel = (k, opts, cur, title)=> `<select data-t="${k}" data-i="${i}" title="${escapeAttr(title || '')}">${opts.map(([v, l])=> `<option value="${escapeAttr(v)}" ${String(cur || '') === v ? 'selected' : ''}>${escapeHtml(l)}</option>`).join('')}</select>`;
    html += sel('musterWho', [['', TX('ui.muster-mine')], ['enemy', TX('ui.muster-theirs')]], t.who === 'enemy' ? 'enemy' : '');
    html += Object.keys(MUSTER_NUMS).map(k=>{ const m = /^(<=|>=|==)(\d+)$/.exec(f[k] || '') || []; return `<span style="display:inline-flex; align-items:center; gap:6px"><span class="t-unit">${escapeHtml(MUSTER_NUMS[k])}</span>` + sel('fit-' + k, [['', '–'], ...Object.entries(MUSTER_OPS)], m[1], MUSTER_NUMS[k]) + (m[1] ? `<input type="number" min="0" class="w-56" data-t="fitn-${k}" data-i="${i}" value="${m[2]}">` : '') + '</span>'; }).join('');
    html += sel('fit-type', [['', '(any type)'], ...cardTypeNames().map(a=> [a, a])], f.type) + sel('fit-skill', [['', '(any skill)'], ...PASSIVE_DEFS.filter(p=> !p.hidden && !p.retired && p.label).map(p=> [p.key, String(p.label)]).sort((a, b)=> a[1].localeCompare(b[1]))], f.skill); }
  if(aDef.fields.includes('dmgType')) html += `<select data-t="dmgType" data-i="${i}">${[...DMG_TYPES].sort().map(dt=>`<option value="${dt}" ${(t.dmgType===dt||(!t.dmgType&&dt==='physical'))?'selected':''}>${dmgTypeOptLabel(dt)}</option>`).join('')}</select>`;
  if(aDef.fields.includes('resource')){
    const opts = [
      {v:'lumber', l:'Lumber'}, {v:'grace', l:'Grace'}, {v:'stone', l:'Stone'}, {v:'metal', l:'Metal'}, {v:'uranium', l:'Uranium (Irradiated cards)'}, {v:'devilry', l:'Dark Points'},
    ];
    html += `<select data-t="resource" data-i="${i}">${opts.map(o=>`<option value="${o.v}" ${(t.resource||'lumber')===o.v?'selected':''}>${o.l}</option>`).join('')}</select>`;
  }
  if(aDef.fields.includes('tileKind')) html += `<select data-t="tileKind" data-i="${i}">${Object.keys(EQ_FLOOR_ICON).map(k=>`<option value="${k}" ${(t.kind||'trap')===k?'selected':''}>${EQ_FLOOR_ICON[k]} ${escapeHtml(EQ_KIND_NAME[k]())}</option>`).join('')}</select>`;
  const isGain = !!GRANT_ACTS[t.do] && whoOfAction(t) === 'self';
  if(aDef.fields.includes('who') && !isGain){
    const whoOptions0 = GRANT_ACTS[t.do] ? ['ally', 'kin'] : aDef.whoOptions || ['self','ally','enemy','kin','any'];
    const whoOptions = t.on === 'onDeath' && whoOptions0.includes('enemy') ? whoOptions0.concat('killer') : whoOptions0;
    const whoLabels = {self:'Self', ally:'Ally', enemy:'Opponent', kin:'Kin', any:'Any', killer:'Killer'};
    const curWho = t.who && whoOptions.includes(t.who) ? t.who : whoOptions[0];
    html += `<select data-t="who" data-i="${i}">${whoOptions.map(w=>`<option value="${w}" ${curWho===w?'selected':''}${w==='kin' ? ' title="Your own units that share a Type with this card (not itself)"' : ''}>${whoLabels[w]}</option>`).join('')}</select>`;
    if(aDef.fields.includes('sub') && curWho!=='self' && curWho!=='killer'){
      const subOptions = aDef.subOptions || ['adjacent','random','furthest'];
      const subLabels = {adjacent:'Adjacent', random:'Any distance', furthest:'Furthest', all:'All of them', beside:'Each adjacent', around:'Each around it'};
      const curSub = t.sub && subOptions.includes(t.sub) ? t.sub : subOptions[0];
      html += `<select data-t="sub" data-i="${i}">${subOptions.map(s=>`<option value="${s}" ${curSub===s?'selected':''}>${subLabels[s]}</option>`).join('')}</select>`;
      if(aDef.fields.includes('targets') && !['all', 'beside', 'around'].includes(curSub)) html += `<input type="number" min="1" max="8" placeholder="1" class="w-56" title="How many different targets" data-t="targets" data-i="${i}" value="${t.targets>1 ? t.targets : ''}"><span class="t-unit">target(s)</span>`;
    }
  }
  if(aDef.fields.includes('defId')){
    const defs = getCardDefs();
    const opts = Object.keys(defs).map(id=>({id, name:defs[id].name||id})).sort((a,b)=>a.name.localeCompare(b.name));
    html += `<select data-t="defId" data-i="${i}"><option value="">— pick a card —</option>${opts.map(o=>`<option value="${o.id}" ${t.defId===o.id?'selected':''}>${escapeAttr(o.name)}</option>`).join('')}</select>`;
  }
  if(EN6_BRAMBLE_ACTS.includes(t.do) && (t.do !== 'damage' || ((t.who || 'enemy') === 'enemy' && t.sub !== 'all'))) html += `<label class="en6-bramble-tg" title="${escapeAttr(TX('ui.en6-ed-bramble-tip'))}"><input type="checkbox" data-t="bramble" data-i="${i}"${t.bramble ? ' checked' : ''}> ${escapeHtml(TX('ui.en6-ed-bramble'))}</label>`;
  if(EN7_TIP_ACTS.includes(t.do) && (t.do !== 'damage' || ((t.who || 'enemy') === 'enemy' && t.sub !== 'all'))) ['withPoison', 'withBleed'].forEach(f=>{ const st = f === 'withPoison' ? 'poison' : 'bleed'; html += `<label class="en6-bramble-tg en7-tip-tg" title="${escapeAttr(TX('ui.en7-ed-' + st + '-tip'))}"><input type="checkbox" data-t="${f}" data-i="${i}"${t[f] ? ' checked' : ''}> ${escapeHtml(TX('ui.en7-' + st + '-dash'))}</label>`; });
  return html;
}
function currencyShown(k){ if(k === 'blossoms') return blossomsShown();   return !(k === 'kroon' && KROONI_RETIRED && !(typeof adminModeEnabled !== 'undefined' && adminModeEnabled)); }
function achievementRewardChipsHTML(reward, achvId){
  return Object.keys(reward).map(kind=>{
    const meta = CURRENCY_META[kind]; if(!meta) return '';
    return `<span class="hud-pill forge-cur-${kind}">${meta.glyph} +${reward[kind]}</span>`;
  }).join('') + cos2AchvChipsHTML(achvId);
}
function achievementFactionCards(achvId){ try{ return (FACTION_REWARD_TRACK.achievements || {})[achvId] | 0; }catch(e){ return 0; } }
function ui36AchvCards(){ try{ const o = JSON.parse(localStorage.getItem(UI36_CARDS_KEY) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; }catch(e){ return {}; } }
function cloudCopiesColumnMissing(error){ return !!error && (/copies/i.test(error.message || '') || error.code === 'PGRST204' || error.code === '42703'); }
async function gsiMountButton(host, onDone, onError, onStart){
  if(!host || !sbClient) return false;
  let g; try{ g = await gsiLoad(); }catch(e){ return false; }
  try{
    const raw = gsiRandomNonce(), hashed = await gsiSha256Hex(raw);
    g.accounts.id.initialize({client_id: GOOGLE_CLIENT_ID, nonce: hashed, callback: async resp=>{ onStart && onStart();   try{ await gsiHandleCredential(resp, raw); onDone && onDone(); }catch(err){ onError && onError(err); } }});
    host.innerHTML = ''; g.accounts.id.renderButton(host, {type: 'standard', theme: 'outline', size: 'large', text: 'signin_with', shape: 'pill', logo_alignment: 'left', width: Math.max(200, Math.min(400, Math.round(host.getBoundingClientRect().width) || 320))});
    return true;
  }catch(e){ return false; }
}
function fix3AuthSpot(){ const from = (typeof currentTab !== 'undefined' && currentTab !== 'profile') ? currentTab : (fix3AuthReturn && fix3AuthReturn.tab) || null;
  return from ? {tab: from, sub: typeof playSubTab !== 'undefined' ? playSubTab : null, map: typeof conquestSelectedMap !== 'undefined' ? conquestSelectedMap : null} : null; }
function blossomLossPay(winPay, dealt, maxHp){ if(!(dealt > 0) || !(maxHp > 0) || !(winPay > 0)) return 0; return Math.max(1, Math.round(winPay * BRAMBLE_LOSS_SHARE * Math.min(1, dealt / maxHp))); }
function facilityUpgradeState(place){
  const st = w=> ({done: placeStamina(w), of: (STAMINA_PLACES[w] || {costs:[]}).costs.length, ready: staminaReady(w)});
  const sum = parts=> parts.reduce((a, b)=> ({done: a.done + b.done, of: a.of + b.of, ready: a.ready || b.ready}), {done:0, of:0, ready:false});
  try{
    if(place === 'forge'){ const parts = [st('forge'), {done: forgeTier() - 1, of: FORGE_TIERS.length - 1, ready: canUpgradeForge().ok}];
      if(dailyDungeonsOpen()) parts.push({done: dungeonKeyCap() - DUNGEON_TICKETS_CAP, of: DUNGEON_KEY_CAP_MAX - DUNGEON_TICKETS_CAP, ready: canRaiseDungeonKeyCap().ok});
      return sum(parts); }
    if(place === 'nest'){ const nx = nextNestUnlock(); return sum([st('nest'), {done: nestBuiltCount(), of: NEST_UNLOCKS.length - 1, ready: !!(nx && nx.reached && nx.affordable)}]); }
    if(place === 'tavern') return st('tavern');
  }catch(e){}
  return {done:0, of:0, ready:false};
}
function energyClears(){ try{ return (loadConquestProgress().completed||[]).filter(id=> !/:tutorial2?$/.test(id)).length; }catch(e){ return 0; } }
function energyUpgradesReady(){ return Math.max(0, energyMarksEarned() - energyUpgradesBought()); }
function ui17SetInfiniteEnergy(on){
  if(on && !adminAllowed()) return false;
  try{ localStorage.setItem(UI17_INF_ENERGY_KEY, on ? '1' : '0'); }catch(e){}
  try{ refreshEnergyHud(); refreshEnergyButtons(); }catch(e){}
  return true;
}
function useEnergyCapsule(){ if(energyCapsules() < 1) return false; addEnergyCapsules(-1); const st = settleEnergy(); st.current += ENERGY_CAPSULE_AMOUNT; saveEnergyState(st); return true; }
function freeEnergyClaimedToday(){ try{ return localStorage.getItem(FREE_ENERGY_KEY) === todayKey(); }catch(e){ return false; } }
function closeEnergyPanel(){ const p = document.getElementById('energyPanel'); if(p) p.remove(); document.removeEventListener('pointerdown', closeEnergyPanelOutside, true); }
function prestigeUpCard(defId){
  const tier = nextPrestigeTier(defId);
  if(!tier || getCardLevel(defId)<10 || !canAffordPrestige(defId)) return false;
  myCurrencies.dust -= tier.cost.dust; myCurrencies.gold -= tier.cost.gold; saveCurrencies();
  myCardPrestige[defId] = getCardPrestige(defId)+1; saveCardPrestige();
  return true;
}
function maybeOpenPitching(){
  const held = loadPitchHeld(); if(!pitchingUnlocked()) return;
  if(!held.length) return;
  try{ localStorage.removeItem(PITCH_HELD_KEY); }catch(e){}
  held.forEach(h=>{ try{ unlockCardForPlayer(h.id, h.source || 'reward'); }catch(e){} });
  const defs = getCardDefs();
  held.forEach(h=>{ const d = defs[h.id]; if(d && swapEligibleDef(d)) try{ queueDeckSwap({id:h.id, forced:true, teach:'lumber'}); }catch(e){} });
}
function unlockCardForPlayer(id, source, copyOpts){
  if(!id || !CARD_DEFS_BASELINE[id] && !liveCards[id]) return false;
  if(isEasterEgg(liveCards[id] || CARD_DEFS_BASELINE[id]) && !EASTER_EGG_GRANT_SOURCES.has(source)) return false;
  { const pd = liveCards[id] || CARD_DEFS_BASELINE[id]; if(pd && (pd.cost||0) > 0 && !UNATTAINABLE_ADMIN_SOURCES.has(source) && !isTutorialCopySource(source) && !pitchingUnlocked()){
      const held = loadPitchHeld(); held.push({id, source}); try{ localStorage.setItem(PITCH_HELD_KEY, JSON.stringify(held)); }catch(e){} return false; } }
  { const ud = liveCards[id] || CARD_DEFS_BASELINE[id]; if(isUnattainable(ud) && !UNATTAINABLE_ADMIN_SOURCES.has(source) && !(source === 'mysteryEgg' && isEasterEgg(ud))) return false; }
  grantCardCopy(id, copyOpts);
  if(isTutorialCopySource(source)) tutorialCopyLevel0(id);
  else factionCopyLevel0(id);
  if(!isTutorialCopySource(source)){ babyCopyLevel0(id); eggChoiceForNewCopy(id); }
  noteSighted([id]);
  noteGainedForSwap(id, source);
  if(myUnlockedCardIds.has(id)) return false;
  myUnlockedCardIds.add(id);
  saveUnlockedCardIds();
  const d = getCardDefs()[id] || {};
  logTxn({action:'unlocked', cardId:id, cardName:d.name, icon:d.icon, source: CARD_UNLOCK_SOURCES[source]||source||'Unknown', before:null, after:null});
  try{ if(canLeadDef(d) && source !== 'admin' && !loadDialogueFlags()['lesson:leaders']){ setDialogueFlag('lesson:leaders', true); pendingLeaderLesson = id; setTimeout(maybeLeaderLesson, 1500); } }catch(e){}
  return true;
}
function rarityLessonScript(d){
  const r = d.rarity || 'common', tier = (RARITY_DEFS.find(x=> x.key===r) || {}).as || r;
  const rar = (tier === 'veryrare' || tier === 'superrare') ? 'Rare' : rarityDef(r).label;
  return {lines:[
    {who:'traveller', text:TX('tutorial.quite-a-collection-time-you-learnt')},
    {who:'traveller', text:TX('tutorial.the-colour-of-a-card-s', {name: d.name, v2: RARITY_RING_WORD[tier] || 'its colour', rar})},
    ...(d.id ? [{who:d.id, text:TX('tutorial.and-proud-of-it', {rar})}] : []),
    {who:'traveller', text:TX('tutorial.rarer-cards-are-stronger-and-their')},
  ]};
}
function copyIndexByUid(id, uid){ const a = myCardCopies[id] || []; if(uid){ const i = a.findIndex(c=> c && c.uid === uid); if(i >= 0) return i; } return bestCopyIdx(id); }
function isEventCard(d){ return !!(d && (/^event/.test(d.rarity||'') || (d.source && d.source.kind==='event'))); }
function levelUpMats(currentLevel, defId){
  const k = levelCostTierMult(defId), to = (currentLevel||0) + 1, out = {};
  if(k >= LEVEL_COST_MULT.epic && to >= 7) out['tempering-stone'] = 1;
  if(k >= LEVEL_COST_MULT.mythic && to === 10) out['dragon-scale'] = 1;
  return out;
}
function levelUpCost(currentLevel, defId, uid){
  const raw = levelUpCostRaw(currentLevel, defId), cr = forgeCreditOf(defId, uid);
  return {dust: Math.max(0, raw.dust - cr.dust), gold: Math.max(0, raw.gold - cr.gold), mats: levelUpMats(currentLevel, defId), raw, credit: {dust: Math.min(cr.dust, raw.dust), gold: Math.min(cr.gold, raw.gold)}};
}
function saveMyCharacter(){ if(deckDraftActive()) return markDeckDirty(); try{ localStorage.setItem('bramblewood_arena_character', myCharacterId); }catch(e){} if(typeof syncActiveDeckFromGlobals==='function') syncActiveDeckFromGlobals(); }
function rollPackCastle(){
  if(Math.random() >= 0.03) return null;
  const pr = loadConquestProgress(), pool = Object.values(CHARACTER_DEFS).filter(ch=>{ if(!ch || !ch.drop) return false; const m = CONQUEST_MAPS.find(x=> x.id === ch.drop.map); return m && isMapUnlocked(m, pr); });
  if(!pool.length) return null; const pick = pool[Math.floor(Math.random() * pool.length)];
  return {id: pick.id, kind: grantDropCastle(pick.id)};
}
function castleLevelUpCostRaw(L, id){
  L = Math.max(0, Math.min(CASTLE_LIMIT_MAX - 1, L|0));
  const ch = id && CHARACTER_DEFS[id], r = (ch && ch.rarity) || 'common', k = LEVEL_COST_MULT[r] || LEVEL_COST_MULT[(RARITY_DEFS.find(x=> x.key===r) || {}).as] || 1;
  if(L >= CASTLE_MAX_LEVEL){ const f = 4 * (1 + (L - CASTLE_MAX_LEVEL) * 0.25); return {dust: Math.round((15 + 9*12) * k * f), gold: Math.round((10 + 9*8) * k * f), mats: castleLevelMats(L)}; }
  const step = L < 10 ? L : L - 10, f = L < 10 ? 1 : 3;
  return {dust: Math.round((15 + step*12) * k * f), gold: Math.round((10 + step*8) * k * f)};
}
function castleCreditSave(id, c){ const cr = castleCreditMigrate(); cr[id] = {v: 2, blossoms: Math.max(0, c.blossoms|0), dust: Math.max(0, c.dust|0), gold: Math.max(0, c.gold|0)}; try{ localStorage.setItem(CASTLE_CREDIT_KEY, JSON.stringify(cr)); }catch(e){} }
function openLoadoutPicker(kind, popts){
  popts = popts || {};
  const capOf = id=> popts.raidDef ? raidLeaderCapCheck(popts.raidDef, id) : {ok:true};
  document.querySelectorAll('.loadout-picker-overlay').forEach(e=> e.remove());
  const defs = getCardDefs();
  const ov = document.createElement('div'); ov.className = 'modal-overlay loadout-picker-overlay';
  const isCastle = kind === 'castle';
  let q = '';
  const inDeck = id=> (myDeckCounts||{})[id] > 0;
  const leaderIds = ()=> getDraftableIds().filter(id=> defs[id] && !defs[id].locked && canLeadDef(defs[id]))
    .filter(id=> !q || defs[id].name.toLowerCase().includes(q))
    .sort((a,b)=> (inDeck(a) - inDeck(b)) || (RARITY_TIER_BANDS.indexOf(defs[b].rarity||'common') - RARITY_TIER_BANDS.indexOf(defs[a].rarity||'common')) || ((defs[b].attack||0)+(defs[b].health||0)) - ((defs[a].attack||0)+(defs[a].health||0)));
  const body = ()=> isCastle
    ? `<div class="lp-grid lp-castles">${Object.values(CHARACTER_DEFS).map(ch=> ({ch, open: castleUnlocked(ch) || (typeof adminModeEnabled!=='undefined' && adminModeEnabled)})).sort((a,b)=> (b.open - a.open)).map(({ch, open})=> `<button type="button" class="lp-item ${ch.id===myCharacterId?'is-on':''} ${open?'':'is-locked'}" ${open ? `data-pick="${escapeAttr(ch.id)}"` : 'disabled'} title="${open ? '' : escapeAttr(ch.drop ? 'Drops now and then from fights on Map ' + mapNumberOf(ch.drop.map) + ', or from a basic pack' : TX('ui.brunlock2-lock', {n: mapNumberOf(ch.unlockMap)})  )}">
        <span class="lp-tile">${(()=>{ const lc = castleLeveled(ch, castleLevelOf(ch.id)); return matchCastleTileHTML(lc, lc.health, lc.health, 'preview', ''); })()}</span><b>${escapeHtml(ch.name)} <span class="lp-lv">Lv ${castleLevelOf(ch.id)}/${castleLevelOf(ch.id) >= CASTLE_MAX_LEVEL ? CASTLE_LIMIT_MAX : CASTLE_MAX_LEVEL}</span></b><small>${escapeHtml(characterDescHTML(ch))}</small></button>`).join('')}</div>
      <p class="lp-temper"><button type="button" class="btn small" data-lp-reinforce>🏰 ${escapeHtml(TX('ui.fg-rf-go-forge'))}</button></p>`  
    : `<div class="lp-grid">${''  }${leaderIds().slice(0, 120).map(id=> inDeck(id) ? `<button type="button" class="lp-item is-used" disabled aria-disabled="true" title="${escapeAttr(defs[id].name)} is in your deck. Take it out to make it your leader">
        <span class="lp-tile">${cardTileHTML(defs[id], {inPlay:true})}</span><b>${escapeHtml(defs[id].name)}</b><small>In your deck</small></button>` : (id !== myLeaderId && deckRankBlockFor(myDeckCounts, id, defs, [])) ? `<button type="button" class="lp-item is-used is-too-costly" disabled aria-disabled="true" title="${escapeAttr(deckRankLimitText(deckRankBlockFor(myDeckCounts, id, defs, [])))}">
        <span class="lp-tile">${cardTileHTML(defs[id], {inPlay:true})}</span><b>${escapeHtml(defs[id].name)}</b><small>${escapeHtml(deckRankLimitText(deckRankBlockFor(myDeckCounts, id, defs, [])))}</small></button>`   : !capOf(id).ok ? `<button type="button" class="lp-item is-used is-too-costly" disabled aria-disabled="true" title="${escapeAttr(capOf(id).text)}">
        <span class="lp-tile">${cardTileHTML(defs[id], {inPlay:true})}</span><b>${escapeHtml(defs[id].name)}</b><small>${escapeHtml(capOf(id).text)}</small></button>` : `<button type="button" class="lp-item ${id===myLeaderId?'is-on':''}" data-pick="${escapeAttr(id)}">
        <span class="lp-tile">${cardTileHTML(defs[id], {inPlay:true})}</span><b>${escapeHtml(defs[id].name)}</b></button>`).join('') || '<p class="panel-sub">No cards match.</p>'}</div>`;
  ov.innerHTML = `<div class="modal loadout-picker" role="dialog" aria-label="${isCastle ? 'Choose your bramble' : 'Choose your leader'}">
      <button type="button" class="modal-close-btn" aria-label="Close" data-close>✕</button>
      <h2>${isCastle ? '🏰 Choose your bramble' : '👑 Choose your leader'}</h2>
      <p class="panel-sub">${isCastle ? 'Your bramble sets your starting health and gives your whole side a passive.' : 'Your leader waits beside the board; summon it once per match. It counts double toward battle rating. Leaders are Heroic or above, or have the Leader passive.'}</p>
      ${isCastle ? '' : '<input data-text-filter autocomplete="off" type="search" class="lp-search" id="lpSearch" placeholder="Search your cards…" aria-label="Search your cards">'}
      <div class="lp-body">${body()}</div>
    </div>`;
  document.body.appendChild(ov);
  if(!isCastle) maybeLeaderRuleLesson(leaderIds().length > 0);
  const close = ()=>{ ov.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = e=>{ if(e.key==='Escape') close(); };
  document.addEventListener('keydown', onKey);
  ov.addEventListener('click', e=>{
    if(e.target===ov || e.target.closest('[data-close]')) return close();
    if(e.target.closest('[data-lp-reinforce]')){ close(); forgeMode = 'castles'; codexSubTab = 'forge'; switchTab('codex'); return; }
    const tb = e.target.closest('[data-temper-castle]');
    if(tb){ if(temperCastle(tb.dataset.temperCastle)){ try{ SoundKit.clang(); SoundKit.unlock && SoundKit.unlock(); }catch(_){} showToast(TX('toast.tempered-to-lv', {v1: castleLevelOf(tb.dataset.temperCastle)}), 'ok'); ov.querySelector('.lp-body').innerHTML = body(); try{ refreshDeckHeroBanner(); }catch(_){} } return; }
    const b = e.target.closest('[data-pick]'); if(!b) return;
    const id = b.dataset.pick;
    if(isCastle){ myCharacterId = id; saveMyCharacter(); }
    else { myLeaderId = id || null; saveMyLeader(); }
    try{ SoundKit.pickup(); }catch(_){}
    close(); refreshDeckHeroBanner();
    if(popts.raidDef && currentTab==='play' && playSubTab==='raid' && !matchState) try{ renderRaidSubTab(document.getElementById('playSubBody')); }catch(_){}
  });
  const srch = ov.querySelector('#lpSearch');
  if(srch){ srch.focus(); srch.addEventListener('input', ()=>{ q = srch.value.trim().toLowerCase(); ov.querySelector('.lp-body').innerHTML = body(); }); }
}
function brambleUsage(){
  const use = new Map(), add = (id, k)=>{ if(!id) return; if(!use.has(id)) use.set(id, new Set()); use.get(id).add(k); };
  try{ CONQUEST_MAPS.forEach(m=> (m.nodes || []).forEach(n=>{ const kind = baseKind(n.kind || 'skirmish'); if(kind === 'tutorial') return;
    let id = null; try{ id = nodeCastleId(n); }catch(e){ id = n.characterId || null; }
    add(id || 'castle', (m.tower || m.endless) ? 'tower' : (kind === 'boss' || kind === 'finalboss') ? 'boss' : 'skirmish'); })); }catch(e){}
  return use;
}
function brambleCodexEntries(){
  const use = brambleUsage();
  return Object.values(CHARACTER_DEFS).filter(Boolean).map(ch=>{ let owned = false; try{ owned = castleUnlocked(ch); }catch(e){}
    return {ch, owned, attacks: [], origins: ['player'].concat([...(use.get(ch.id) || [])])}; }).concat(brambleRaidEntries());
}
function bramblesTabHTML(){
  const all = brambleCodexEntries(), c = brambleCounts(all), f = brambleFilter;
  const opt = (v, cur, label)=> `<option value="${escapeAttr(v)}" ${cur === v ? 'selected' : ''}>${escapeHtml(label)}</option>`;
  return `<div class="panel ux2-brambles">
    <div class="codex-toolbar ux2-br-bar">
      <input data-text-filter autocomplete="off" type="search" id="brSearch" placeholder="${escapeAttr(TX('ui.ux2-br-search'))}" aria-label="${escapeAttr(TX('ui.ux2-br-search'))}" value="${escapeAttr(f.q || '')}">
      <select id="brFx" aria-label="${escapeAttr(TX('ui.ux2-fx-label'))}">${opt('', f.fx, '✨ ' + TX('ui.ux2-fx-all'))}${BRAMBLE_FX.filter(x=> c.fx[x.key] || f.fx === x.key).map(x=> opt(x.key, f.fx, `${x.icon} ${x.label()} (${c.fx[x.key] || 0})`)).join('')}</select>
      <select id="brOwn" aria-label="${escapeAttr(TX('ui.ux2-own-label'))}">${opt('', f.own, TX('ui.ux2-own-any'))}${opt('owned', f.own, '✓ ' + TX('ui.ux2-own-yes'))}${opt('not', f.own, TX('ui.ux2-own-no'))}</select>
      <select id="brSort" aria-label="${escapeAttr(TX('ui.ux2-sort-label'))}">${opt('', f.sort, TX('ui.ux2-sort-game'))}${opt('hp-desc', f.sort, TX('ui.ux2-sort-hp-desc'))}${opt('hp-asc', f.sort, TX('ui.ux2-sort-hp-asc'))}${opt('name', f.sort, TX('ui.ux2-sort-name'))}</select>
    </div>
    <div class="ux-cx-kinds br2-from"><div class="ux-kind-chips" role="group" aria-label="${escapeAttr(TX('ui.ux2-br-from'))}">${[{key:'', icon:'🗂️', label:()=> TX('ui.ux-kind-all')}].concat(BRAMBLE_ORIGINS).map(o=>{ const n = o.key ? (c.origins[o.key] || 0) : all.length, on = (f.origin || '') === o.key;
      return `<button type="button" class="chip ux-kind ${on ? 'on' : ''} ${n ? '' : 'is-empty'}" data-brorigin="${o.key}" aria-pressed="${on}" aria-label="${escapeAttr(o.label())}" title="${escapeAttr(o.label())}">${o.icon} <span class="br2-lbl">${escapeHtml(o.label())}</span> <b class="ux-kind-n">${n}</b></button>`; }).join('')}</div></div>
    <p class="ux2-br-count" id="brCount" aria-live="polite"></p>
    <div class="char-picker bramble-codex-grid" id="brGrid"></div>
  </div>`;
}
function brambleCardHTML(e){
  const ch = e.ch, isRaid = (e.origins || []).includes('raid'), raidDesc = isRaid ? `${raidBrambleAbsHTML(raidBrambleAbilityLines(e.attacks))}<div class="desc">${escapeHtml(TX('ui.ux2-raid-hp', {hp: ch.health, parts: e.parts.join(', ')}))}</div>` : '';
  const tags = (e.origins || []).filter(k=> k !== 'player').map(k=> { const o = BRAMBLE_ORIGINS.find(x=> x.key === k); return o ? `<span class="ux2-br-tag" title="${escapeAttr(o.label())}">${o.icon}</span>` : ''; }).join('');
  return `<div class="char-card bramble-codex-card ${e.owned ? 'is-owned' : ''}" data-brid="${escapeAttr(ch.id)}">
    ${e.owned ? `<span class="ux2-br-owned" title="${escapeAttr(TX('ui.ux2-own-yes'))}">✓</span>` : ''}${tags ? `<span class="ux2-br-tags">${tags}</span>` : ''}
    ${cardTileHTML(ch, {isCastle:true, magnetic:true, extraClass:'castle-picker-tile'})}
    ${isRaid ? raidDesc : `<div class="desc">${characterDescHTML(ch)}</div>`}</div>`;
}
function randomAiDeck(){
  const defs = getCardDefs();
  const pool = getDraftableIds(true).filter(id=>!defs[id].locked);
  if(pool.length===0) return {'otter-centurion':3,'bee-knight':5,'bee-drone':3,'dolphin-knight':3,'caustic-scorpion':3,'ent':1,'yeti':1,'scraper-of-skies':1}  ;
  const shuffled = [...pool].sort(()=>Math.random()-0.5);
  const distinctCount = Math.max(1, Math.min(pool.length, 5 + Math.floor(Math.random()*5)));
  const chosen = shuffled.slice(0, distinctCount);
  const counts = {}; chosen.forEach(id=> counts[id]=0);
  const perCardCap = Math.max(4, Math.ceil(DECK_SIZE/chosen.length));
  let total = 0, guard = 0;
  while(total < DECK_SIZE && guard++ < 2000){
    const id = chosen[Math.floor(Math.random()*chosen.length)];
    if(counts[id] >= perCardCap) continue;
    if(counts[id] >= maxCopiesForRarity(defs[id].rarity) || deckRankBlockFor(counts, id, defs, [])) continue;
    counts[id]++; total++;
  }
  for(let i = 0; total < DECK_SIZE && i < shuffled.length * 4; i++){ const id = shuffled[i % shuffled.length];
    if((counts[id]||0) >= Math.min(perCardCap, maxCopiesForRarity(defs[id].rarity)) || deckRankBlockFor(counts, id, defs, [])) continue; counts[id] = (counts[id]||0) + 1; total++; }
  Object.keys(counts).forEach(id=>{ if(!counts[id]) delete counts[id]; });
  return counts;
}
function deckSizeBadgeHTML(counts){
  const total = deckTotal(counts);
  const ok = total===DECK_SIZE;
  const countHTML = `<b style="color:${ok?'var(--health)':'var(--ink)'}">${escapeHtml(_t('{n}/{max} cards', {n:total, max:DECK_SIZE}))}</b>`;
  const diff = total - DECK_SIZE;
  const warnPillHTML = ok ? ` <span class="deck-size-ok-pill">✓ ${_t('ready to play')}</span>`
    : ` <span class="deck-size-warn-pill">${diff > 0 ? _t('{n} over · take {n} out to play', {n:diff}) : _t('{n} more to play', {n:-diff})}</span>`;
  let rankPill = ''; if(counts === myDeckCounts){ try{ const o = BramblewoodBudget.deckRankOver(counts, getCardDefs(), deckLeaderIds())[0];
    if(o) rankPill = ` <span class="deck-size-warn-pill">${escapeHtml(TX('ui.dr-over-pill', {rank: _t(deckRankLabel(o.rank)), n: o.n, cap: o.cap}))}</span>`; }catch(e){} }
  let copyPill = ''; if(counts === myDeckCounts){ try{ const p = deckCopyProblem(counts); if(p) copyPill = ` <span class="deck-size-warn-pill">${escapeHtml(deckCopyProblemText(p))}</span>`; }catch(e){} }
  return `${countHTML}${warnPillHTML}${rankPill}${copyPill}`;
}
function setMainDeck(id){ if(!myDecks.find(d=> d.id===id)) return; mainDeckId = id; try{ localStorage.setItem('bramblewood_arena_main_deck', id); }catch(e){} }
function deckIsLegal(d){ return !!d && deckTotal(d.counts||{}) === DECK_SIZE; }
function deckSlotMapGate(step){ if(!step || !step.map || adminModeEnabled) return null; const m = mainConquestMaps().find(x=> mapNumberOf(x.id) === step.map); return m && conquestMapCleared(m.id) ? null : step.map; }
function heroLevelFromXp(xp){ let L = 1, left = xp; while(L < HERO_MAX_LEVEL && left >= heroXpToNext(L)){ left -= heroXpToNext(L); L++; } return {level:L, into:left, need: L < HERO_MAX_LEVEL ? heroXpToNext(L) : 0}; }
function heroSkillDef(key){ return [...PASSIVE_DEFS, ...ACTIVE_PRESETS].find(p=> p.key===key); }
function heroNextRarity(L){ const n = HERO_RARITY_STEPS.find(([at])=> at > L); return n ? {level:n[0], rarity:n[1]} : null; }
function statKeyFor(side, defId){ return side + '|' + defId; }
function gemEnchant(k){ const p = gemParts(k).filter(x=> ENCHANTS[x]); if(!p.length) return null;
  const o = {atk:0, hp:0}; p.forEach(x=>{ const e = ENCHANTS[x]; o.atk += e.atk || 0; o.hp += e.hp || 0; if(e.fx) o.fx = Object.assign({}, o.fx || {}, e.fx); }); return o; }
function socketApplyProblem(id, uid, kind){
  const d = getCardDefs()[id]; if(!d || !cardHasSocket(d)) return 'no-socket';
  const c = socketCopyOf(id, uid); if(!c || !c.uid) return 'no-copy';
  if(!ENCHANTS[kind]) return 'no-gem';
  socketsNormalize(id); if(gemParts(copySocketGem(id, c.uid)).length >= socketSlotsOf(d)) return 'full';
  if((materiaStore()[kind]||0) < 1) return 'no-gem';
  if(!canAffordCost(socketCost(d, 'apply'))) return 'short';
  return null;
}
function socketRemoveProblem(id, uid){
  const d = getCardDefs()[id]; if(!d) return 'no-socket';
  const c = socketCopyOf(id, uid); if(!c || !c.uid) return 'no-copy';
  socketsNormalize(id); if(!copySocketGem(id, c.uid)) return 'empty';
  if(!canAffordCost(socketCost(d, 'remove'))) return 'short';
  return null;
}
function mapParRating(mapNo){ return 12 * Math.pow((400/1.4)/12, (Math.max(1, mapNo) - 1) / 19); }
function encodeDeckCode(d){
  const payload = { n: (d.name||'Deck').slice(0,40), c: d.characterId||'castle', l: d.leaderId||null, d: Object.assign({}, d.counts||{}) };
  return DECK_CODE_PREFIX + b64EncodeUnicode(JSON.stringify(payload));
}
function clearDungeonRun(){ try{ localStorage.removeItem(DUNGEON_RUN_KEY); }catch(e){} }
function dungeonDeckCount(run){ return Object.values(run.deckCounts).reduce((a,b)=>a+b, 0); }
function startDungeonFight(){
  let run = loadDungeonRun();
  if(!run){
    if(deckTotal(myDeckCounts)!==DECK_SIZE){
      showToast(TX('toast.your-main-deck-has-cards-it', {v1: deckTotal(myDeckCounts), DECK_SIZE}), 'warn');
      return;
    }
    if(!deckRankOkOrWarn(myDeckCounts, deckLeaderIds())) return;
    run = {stage:1, deckCounts:{...myDeckCounts}, castleHp:null};
    saveDungeonRun(run);
  }
  const engine = makeSimEngine(getCardDefs(), nextMatchRng(), {recordEvents:true, battleMode:'open'});
  const sideOf = id=> id===1?'A':'B';
  const myCharacter = myCastleDef();
  const hqHp = DUNGEON_ENEMY_HQ_HP[Math.min(run.stage-1, DUNGEON_ENEMY_HQ_HP.length-1)];
  const enemyCharacter = {id:'dungeon-enemy', name:`Dungeon Foe ${run.stage}`, health:brambleHp(hqHp), effects:{}};
  const players = {
    1: engine.newPlayer(1, run.deckCounts, myCharacter),
    2: engine.newPlayer(2, randomAiDeck(), enemyCharacter),
  };
  if(run.castleHp!=null) players[1].hq.hp = Math.max(1, Math.min(run.castleHp, players[1].hq.maxHp));
  const deckTotals = {1: players[1].deck.length, 2: players[2].deck.length};
  const stats = {};
  engine.draw(players[1], 3, 'A', stats, []);
  engine.draw(players[2], 3, 'B', stats, []);
  storyBeforeFight();
  matchState = {engine, players, sideOf, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false,
    mode:'dungeon', active:1, turnDone:{1:false,2:false}, awaitingPass:false, deckTotals, speedMult:1,
    dungeonStage: run.stage,
    leaderDefId: matchLeaderId(), leaderUid: null};
  lastBoardSig = {1:null, 2:null};
  knownBoardUids = new Set();
  let lv = null; try{ lv = mainDeckLevel(run.deckCounts, myLeaderId); }catch(e){}
  showVsScreen({name: (myProfile && myProfile.name) || 'You', deck: `Dungeon run · fight ${run.stage}/${DUNGEON_STAGE_COUNT}`, avatar: loadAvatar(), level: lv},
    {name: enemyCharacter.name, deck: `🗝️ bramble ${hqHp}`, avatar: randomOpponentAvatar(seededRng(run.stage * 977))}).then(()=> renderPlay());
}
function cancelLiveRankedQueue(){
  liveQueueing = false; pollLiveQueue.fails = 0;
  if(liveQueuePollTimer){ clearTimeout(liveQueuePollTimer); liveQueuePollTimer = null; }
  if(sbClient) sbClient.rpc('cancel_ranked_queue', {}).then(()=>{}, ()=>{});
  renderArenaSubTabIfOpen();
}
function liveDeckErrors(deck, leader){ return Ghosts ? Ghosts.validateDeck(getCardDefs(), liveKnownDeck(deck), leader ? [leader] : [], true) : []; }
function netClean(v, depth, seen){
  seen = seen || {n: 0}; depth = depth || 0;
  if(depth > 24 || ++seen.n > 100000) return null;
  if(typeof v === 'string') return v.replace(/[<>"`&]/g, '');
  if(!v || typeof v !== 'object') return (typeof v === 'number' || typeof v === 'boolean') ? v : null;
  if(Array.isArray(v)) return v.map(x=> netClean(x, depth + 1, seen));
  const out = {};
  Object.keys(v).forEach(k=>{ if(k === '__proto__' || k === 'constructor' || k === 'prototype') return; out[k.replace(/[<>"`&]/g, '')] = netClean(v[k], depth + 1, seen); });
  return out;
}
async function liveDisputeCheck(m){
  if(matchState !== m || m.over || m.liveReported || m.liveDisputeAt || !sbClient) return;
  if(!document.hidden) try{
    const { data, error } = await sbClient.from('live_matches').select('status, reports').eq('id', m.liveMatchId).maybeSingle();
    if(!error && data && data.status !== 'active') return;
    if(!error && data && data.reports && data.reports[m.liveOpponentId] && matchState === m && !m.over && !m.liveReported){
      m.liveDisputeAt = Date.now();
      if(m.liveRole === 'peer') sendLiveIntent({type: 'sync', fromSeat: m.liveMySeat});
      setTimeout(()=> liveDispute(m), LIVE_DISPUTE_GRACE_MS); return; }
  }catch(e){}
  setTimeout(()=> liveDisputeCheck(m), LIVE_DISPUTE_POLL_MS);
}
function asyncRunSummaryHTML(){
  if(!Ghosts) return '';
  const run = loadAsyncRun();
  const stage = run ? run.wins : 0;
  const pool = asyncStagePool(stage);
  return `<span class="async-run-line">${run ? `Run: <b>${run.wins}W–${run.losses}L</b> · Stage ${stage+1}/${Ghosts.ASYNC.MAX_WINS}` : `New run · up to ${Ghosts.ASYNC.MAX_WINS} wins, ${Ghosts.ASYNC.MAX_LOSSES} losses ends it`} · ${pool.active} decks at this stage</span>`;
}
function liveRowToGhost(mode, r){
  const base = {owner: r.owner_id, name: r.display_name || 'Player', avatar: r.avatar || null, stage: r.stage, at: Date.parse(r.recorded_at)||0, source:'player'};
  return mode==='pvp' ? Object.assign(base, {deck: (r.payload||{}).deck || {}, rating: (r.payload||{}).rating, deckLevel: (r.payload||{}).deckLevel, format: (r.payload||{}).format || undefined  }) : Object.assign({}, r.payload||{}, base);
}
function expeditionSaveChanged(k){ try{ const f = typeof SYNC3_RELOAD !== 'undefined' && SYNC3_RELOAD[k]; if(f) f(); }catch(e){}   try{ if(typeof BramblewoodRogue !== 'undefined' && k === BramblewoodRogue.KEY && typeof expeditionOnSaveChanged === 'function') expeditionOnSaveChanged(); }catch(e){} }
function progressReload(){
  try{ myHero = loadHero(); }catch(e){}
  try{ myDiscoveredCardIds = new Set(JSON.parse(localStorage.getItem(DISCOVERED_KEY)||'[]')); }catch(e){}
  mySeenCardIds = null;
  try{ reloadCardSockets(); myMateria = JSON.parse(localStorage.getItem('bramblewood_materia_v1')||'null'); invalidateCardDefs(); }catch(e){}
  try{ codexReloadSticky(); }catch(e){}
  try{ cos2Boot(); }catch(e){}
}
function playDialogue(id, opts){
  opts = opts || {};
  const script = dialogueScript(id); if(!script) return Promise.resolve(null);
  if(opts.once && loadDialogueFlags()['seen:'+id]) return Promise.resolve(null);
  if(opts.expand) expandDialogueDock();
  if(dialoguesPending.has(id)) return Promise.resolve(null);
  if(!opts.force && dialogueLastPlayed[id] && Date.now() - dialogueLastPlayed[id] < DIALOGUE_REPEAT_MS) return Promise.resolve(null);
  dialoguesPending.add(id);
  const tip = /^ex-tut:/.test(id); let at = '', gone = false; if(tip) queueMicrotask(()=>{ at = dlgTipKey(); });
  const run0 = async ()=>{
    if(tip && dlgTipKey() !== at){ gone = true; if(typeof expTutAsked !== 'undefined') expTutAsked.delete(id.slice(7));   if(opts.onDone) opts.onDone([]); return null; }
    const epoch0 = dialogueEpoch;
    dialogueLastPlayed[id] = Date.now();
    const staged = opts.stage ? await storyStagePlay(script, id) : 0;
    if(staged < 0){ if(opts.onDone) try{ opts.onDone([]); }catch(e){} return {replies:[], interrupted:true}; }
    if(staged && staged >= script.lines.length){ if(opts.once) setDialogueFlag('seen:'+id, true); if(opts.onDone) try{ opts.onDone([]); }catch(e){} return {replies:[]}; }
    const dock = dialogueDock();
    if(opts.expand) expandDialogueDock();
    if(tip) dlgTipPlace(true);
    if(dialogueDockCollapsed){ const chipB = document.querySelector('#dialogueDock .dlg-chip b'); if(chipB) chipB.textContent = String(Math.min(9, (+chipB.textContent || 0) + 1)); }
    const replies = [];
    const byLabel = {}; script.lines.forEach((l,i)=>{ if(l.label) byLabel[l.label] = i; });
    let i = staged, guard = 0;
    while(i < script.lines.length && guard++ < 50 && epoch0 === dialogueEpoch){
      while(window.StoryUI && StoryUI.staging && StoryUI.staging()) await sleep(250);
      if(epoch0 !== dialogueEpoch) break;
      const line = script.lines[i];
      const sp = speakerFor(line.who);
      const b = document.createElement('div');
      b.className = 'dlg-line' + (line.options ? ' dlg-to-you' : '');
      b.innerHTML = `${speakerPortraitHTML(sp)}<div class="dlg-body"><div class="dlg-name">${escapeHtml(sp.name)}</div><div class="dlg-text">${escapeHtml(line.text)}</div></div>`;
      while(epoch0 === dialogueEpoch && dlgHeld()) await sleep(250);
      if(epoch0 !== dialogueEpoch) break;
      dock.appendChild(b);
      while(dock.children.length > dialogueMaxLines()) dock.firstElementChild.remove();
      const st = window.StoryUI ? StoryUI.line(b, line, {id, sp, script}) : null;
      if(!st && hasGsap()) gsap.from(b, {x: -40, opacity: 0, duration: .35, ease: 'power3.out'});
      if(!st) try{ fxHook('dialogueLine', b, line, id); }catch(e){}
      let next = i+1;
      if(line.options){
        const choice = await new Promise(resolve=>{
          const row = document.createElement('div'); row.className = 'dlg-replies';
          const replyMs = Math.round(DIALOGUE_REPLY_MS * dialogueSpeedMul()), replyS = Math.ceil(replyMs/1000);
          row.innerHTML = line.options.map((o,k)=> `<button type="button" class="btn small dlg-reply" data-k="${k}">${escapeHtml(o.label)}</button>`).join('') + `<span class="dlg-timer" title="Answer within ${replyS} seconds (the clock waits while you point at or focus the replies)"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15"></circle></svg><b>${replyS}</b></span>`;
          b.querySelector('.dlg-body').appendChild(row);
          const ring = row.querySelector('circle'), num = row.querySelector('.dlg-timer b');
          let used = 0, last = Date.now(), hover = false;
          row.addEventListener('pointerenter', ()=>{ hover = true; }); row.addEventListener('pointerleave', ()=>{ hover = false; });
          const tick = setInterval(()=>{ const now = Date.now(), paused = hover || row.contains(document.activeElement) || dlgHeld(); if(!paused) used += now - last; last = now; row.classList.toggle('is-paused', paused);
            if(tip && epoch0 === dialogueEpoch && dlgTipKey() !== at){ gone = true; dialogueEpoch++; }
            if(epoch0 !== dialogueEpoch){ clearInterval(tick); resolve(null); return; }   const left = Math.max(0, replyMs - used); num.textContent = Math.ceil(left/1000); ring.style.strokeDashoffset = String(94.2 * (1 - left/replyMs)); if(!left){ clearInterval(tick); resolve(null); } }, 250);
          row.querySelectorAll('.dlg-reply').forEach(btn=> btn.onclick = ()=>{ clearInterval(tick); resolve(line.options[+btn.dataset.k]); });
        });
        if(epoch0 !== dialogueEpoch){ b.querySelector('.dlg-replies') && b.querySelector('.dlg-replies').remove(); break; }
        if(tip){
          b.remove(); if(!choice){ if(opts.onAfk) opts.onAfk(); return {replies, afk:true}; }
          replies.push(choice.label); if(choice.goto && byLabel[choice.goto] != null) next = byLabel[choice.goto]; i = next; continue;
        }
        if(!choice){
          b.querySelector('.dlg-replies') && b.querySelector('.dlg-replies').remove(); b.classList.remove('dlg-to-you');
          const bye = document.createElement('div'); bye.className = 'dlg-line';
          bye.innerHTML = `${speakerPortraitHTML(sp)}<div class="dlg-body"><div class="dlg-name">${escapeHtml(sp.name)}</div><div class="dlg-text">${escapeHtml(afkLineFor(line.who))}</div></div>`;
          dock.appendChild(bye); if(!(window.StoryUI && StoryUI.line(bye, {who: line.who, text: afkLineFor(line.who)}, {id, sp, script})) && hasGsap()) gsap.from(bye, {x: -40, opacity: 0, duration: .35, ease: 'power3.out'});
          try{ fxHook('dialogueAfk', bye); }catch(e){}
          while(dock.children.length > dialogueMaxLines()) dock.firstElementChild.remove();
          await dialogueWait(2600);
          Array.from(dock.children).forEach(el=>{ if(hasGsap()) gsap.to(el, {opacity:0, x:-30, duration:.3, onComplete:()=> el.remove()}); else el.remove(); });
          if(opts.onAfk) try{ opts.onAfk(); }catch(e){}
          return {replies, afk:true};
        }
        if(choice.act) setTimeout(()=> performDialogueAct(choice.act), 700);
        const reply = document.createElement('div');
        reply.className = 'dlg-line dlg-mine';
        reply.innerHTML = `<div class="dlg-body"><div class="dlg-name">You</div><div class="dlg-text">${escapeHtml(choice ? choice.label : '…')}</div></div><span class="dlg-portrait dlg-me">${avatarHTML(loadAvatar(), 34)}</span>`;
        b.querySelector('.dlg-replies').remove();
        b.classList.remove('dlg-to-you');
        dock.appendChild(reply);
        if(window.StoryUI) StoryUI.mine(reply);
        if(hasGsap()) gsap.from(reply, {x: 40, opacity: 0, duration: .3, ease: 'power3.out'});
        while(dock.children.length > dialogueMaxLines()) dock.firstElementChild.remove();
        replies.push(choice ? choice.label : '…');
        const target = choice ? choice.goto : line.silent;
        if(target && byLabel[target]!=null) next = byLabel[target];
        await dialogueWait(DIALOGUE_GAP_MS * dialogueSpeedMul());
      } else {
        if(line.act) setTimeout(()=> performDialogueAct(line.act), 600);
        if(!(await dialogueWait(Math.max(dialogueReadMs(line.text), st ? st.ms + 1200 * dialogueSpeedMul() : 0))) && i + 1 < script.lines.length) await dialogueWait(DIALOGUE_GAP_MS * dialogueSpeedMul());
        if(line.goto && byLabel[line.goto]!=null) next = byLabel[line.goto];
        if(line.goto === '__end') next = script.lines.length;
      }
      i = next;
    }
    const whole = epoch0 === dialogueEpoch; if(whole && opts.once) setDialogueFlag('seen:'+id, true);
    if(whole && !tip) await dialogueWait(1800 * dialogueSpeedMul());
    Array.from(dock.children).forEach(el=>{ if(hasGsap()) gsap.to(el, {opacity:0, x:-30, duration:.3, onComplete:()=> el.remove()}); else el.remove(); });
    if(opts.onDone) try{ opts.onDone(replies); }catch(e){}
    return whole ? {replies} : {replies, interrupted:true};
  };
  const run = async ()=>{ try{ return await run0(); } finally { dialoguesPending.delete(id); try{ if(window.StoryUI) StoryUI.end(id); }catch(e){} if(tip){ dlgTipPlace(false); const h = document.getElementById('playSubBody'); if(gone && h && currentTab === 'play' && playSubTab === 'expedition' && !matchState) renderExpeditionSubTab(h);   } } };
  const p = dialogueQueue.then(run, run);
  dialogueQueue = p.catch(()=>{});
  return p;
}
function bossBanterId(){ const base = dialogueScript('boss_banter'); if(!base) return null; if(factionVoice() !== 'aurelia') return 'boss_banter';
  const swap = {shieldback:'aurelia', swiftpaw:'vesper'}; DIALOGUES['boss_banter@birds'] = Object.assign({}, base, {lines: base.lines.map(l=> Object.assign({}, l, {who: swap[l.who] || l.who}))}); return 'boss_banter@birds'; }
function storyBossStage(mapId, nodeKey, node, opts){
  if(!opts || !opts.stage || opts.skipEnergyCost || !storyBossPending(mapId, node) || !window.StoryUI || !StoryUI.stage) return false;
  if(StoryUI.staging()) return true;
  if(!(node.tower && towerFloorCleared(node)) && currentEnergy() < fightEnergyCost(mapId, node)) return false;
  const id = storyFightScriptId(mapId, node), script = id && dialogueScript(id); if(!script || storyStageRun(script).length < script.lines.length) return false;
  storyStagePlay(script, id).then(n=>{ if(n < 0 || (matchState && !matchState.over)) return;
    setDialogueFlag('boss:' + mapId + ':' + nodeKey, true);
    if(!startConquestMatch(mapId, nodeKey, Object.assign({}, opts, {stage: false}))) setDialogueFlag('boss:' + mapId + ':' + nodeKey, false); });
  return true;
}
function storyWindowUp(){ try{ return [...document.querySelectorAll('.map-veil, .fxg-title-stage, .winloss-overlay, #deckSwapOverlay, .modal-overlay, .ds2-overlay, #packOpenOverlay, .rr-stage, [role="dialog"]:not(.sty-stage)')].some(e=> !e.hidden && !e.closest('[hidden]') && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'); }catch(e){ return false; } }
async function s1lWhenFree(map, hold){ for(let i = 0; i < 75; i++){ if(currentTab !== 'play' || playSubTab !== 'conquest' || conquestSelectedMap !== map.id) return false; if(hold && hold()) i--; else if(!s1lBusy()) return true; await sleep(400); } return false; }
function storyResultsHTML(m){
  try{ if(!m || !m.over || !m.conquestNode || m.conquestNode.mapId !== 'mf' || m.conquestNode.nodeId !== '1-5' || (m.winner !== 1 && m.winner !== 2)) return '';
    if(m._s1lRes == null){ const fk = m.winner === 1 ? 'win' : 'loss'; m._s1lRes = '';
      if(!s1lSeen('res:' + fk)){ setDialogueFlag('s1l:res:' + fk, true);
        m._s1lRes = (m.winner === 1 ? ['bw', 'bh'] : ['bl']).map(k=>{ const sp = speakerFor(k === 'bh' ? 'hedgehog' : 'thistle-baron'); return `<div class="s1l-chip">${speakerPortraitHTML(sp)}<div><b>${escapeHtml(sp.name)}</b><span>${escapeHtml(s1lTx(k))}</span></div></div>`; }).join(''); } }
    return m._s1lRes ? `<div class="s1l-res" role="note">${m._s1lRes}</div>` : ''; }catch(e){ return ''; }
}
function storyTwoHold(){ try{ return packRevealBusy() || !!(pl1XpPending && Date.now() - pl1XpPending.at < 15000) || dopaQ.length > 0 || !!(window.FX && FX.V && FX.V.dopaState && FX.V.dopaState().open)   || !!document.querySelector('.pl1-xp-float, .fxf-lvlh, #deckSwapOverlay')  ; }catch(e){ return false; } }
function fadeNewBang(el){
  if(!el) return; el.classList.remove('is-new');
  el.querySelectorAll('.map-spot-new').forEach(b=>{ b.classList.add('is-fading'); setTimeout(()=> b.remove(), 450); });
}
function mapCampfireHTML(){
  return `<span class="map-campfire" style="left:11%; top:16%;" aria-hidden="true"><i class="mcf-glow"></i><b class="mcf-fire">🔥</b><span class="mcf-logs"></span>${Array.from({length:7}, (_, k)=> `<i class="mcf-spark" style="--sx:${(k*13)%22 - 11}px; animation-delay:${(k*0.37).toFixed(2)}s; animation-duration:${(1.6 + (k%3)*0.45).toFixed(2)}s"></i>`).join('')}</span>`;
}
function uip1Zoom(kind){
  if(reducedMotion() || !fxAtLeast('low') || typeof document === 'undefined') return 0;
  document.querySelectorAll('.uip1-zoom').forEach(e=> e.remove());
  const o = document.createElement('div'); o.className = 'uip1-zoom uip1-k-' + kind; o.setAttribute('aria-hidden', 'true');
  let anims = [];
  if(kind === 'skull'){
    o.innerHTML = UIP1_SKULL; const sk = o.firstChild;
    anims.push(sk.animate([{transform:'scale(.4) rotate(-6deg)', opacity:0}, {transform:'scale(1) rotate(0deg)', opacity:1, offset:.25}, {transform:'scale(1.15)', opacity:1, offset:.4}, {transform:'scale(34)', opacity:1}], {duration:1100, easing:'cubic-bezier(.5,0,.9,.5)', fill:'forwards'}));
    anims.push(o.animate([{opacity:1}, {opacity:1, offset:.8}, {opacity:0}], {duration:1100 + 350, fill:'forwards'}));
  } else {
    const cols = ['#0d2616', '#12301c', '#0a1c10', '#1d2c55', '#2a2260', '#3b2160', '#173a24'], N = 46; let h = '';
    for(let i = 0; i < N; i++){ const x = (i / (N - 1)) * 112 - 6, hh = 70 + ((i * 37) % 40), w = 10 + ((i * 13) % 8); h += `<i style="left:${x.toFixed(1)}%; height:${hh}%; width:${w}%; background:${cols[(i * 5) % cols.length]}; animation-delay:${((i * 53) % 700) - 700}ms"></i>`; }
    o.innerHTML = '<b class="uip1-glow"></b><div class="uip1-L">' + h + '</div><div class="uip1-R">' + h + '</div>';
    anims.push(o.querySelector('.uip1-L').animate([{transform:'none'}, {transform:'none', offset:.35}, {transform:'translateX(-105%)'}], {duration:1100, easing:'cubic-bezier(.6,0,.3,1)', fill:'forwards'}));
    anims.push(o.querySelector('.uip1-R').animate([{transform:'none'}, {transform:'none', offset:.35}, {transform:'translateX(105%)'}], {duration:1100, easing:'cubic-bezier(.6,0,.3,1)', fill:'forwards'}));
    anims.push(o.querySelector('.uip1-glow').animate([{opacity:0}, {opacity:.9, offset:.4}, {opacity:0}], {duration:1100, fill:'forwards'}));
  }
  document.body.appendChild(o); try{ SoundKit && SoundKit.play && SoundKit.play('whoosh'); }catch(e){}
  setTimeout(()=> o.remove(), 1600);
  return 1100;
}
function fmtCountdown(ms){ const m = Math.max(0, Math.round(ms/60000)), h = Math.floor(m/60); return h ? `${h}h ${m%60}m` : `${m}m`; }
function wanderingMerchantShopHTML(){
  const w = wanderingMerchantToday(); if(!w) return '';
  const st = wandererState();
  if(!st.found) return `<div class="wander-card is-unknown" id="wanderCard"><span class="wc-ico" aria-hidden="true">🧭</span><div class="wc-body"><b>A wandering merchant is out on the map today.</b></div></div>`;
  const p = wandererDealPack();
  const left = `<span class="wc-timer" data-wander-timer>leaves in ${fmtCountdown(msToLocalMidnight())}</span>`;
  if(!p) return `<div class="wander-card" id="wanderCard"><span class="wc-ico" aria-hidden="true">${w.icon}</span><div class="wc-body"><b>${escapeHtml(w.name)}</b><span>At ${escapeHtml(w.mapName)}, ${left}.</span></div></div>`;
  const c = wandererDealCost(p), price = [c.gold ? `${mapleLeafIconHTML()}${c.gold}` : '', c.gems ? `🍂${c.gems}` : ''].filter(Boolean).join(' ');
  const was = packCostHTML(p);
  const btn = st.bought ? `<button type="button" class="btn" disabled>Bought today</button>`
    : `<button type="button" class="btn primary" data-wander-buy="${p.id}" ${isSignedIn() && !canAffordPacks(Object.assign({}, p, {cost:c}), 1) ? 'disabled' : ''}>Buy ${escapeHtml(p.name)}</button>`;
  return `<div class="wander-card" id="wanderCard"><span class="wc-ico" aria-hidden="true">${w.icon}</span>
    <div class="wc-body"><b>${escapeHtml(w.name)}</b><span>At ${escapeHtml(w.mapName)}, ${left}.</span>
      <span class="wc-deal">${p.icon} ${escapeHtml(p.name)} <s>${was}</s> <b>${price}</b> <em>25% off, once today</em></span>
      ${wandererMysteryPack() ? `<span class="wc-deal">${wandererMysteryLineHTML()}</span>` : ''}</div>${btn}</div>`;
}
function visitOldWell(el){
  if(!mapTapGate(el, 2600)) return;
  if(fix3MapZeroQuiet('m1')){ fix3QuietTip(el, '🪣', TX('ui.fix3-old-well'), 'seen:well_m1'); return; }
  pzCall('wayWell', el);
}
function cpuAiPillHTML(level){ const k = level == null ? 'smart' : cpuAiKeyOf(level); return `<div class="vs-ai-pill is-${k}" title="How the CPU plays this fight">🧠 ${CPU_AI_LABEL[k]} CPU</div>`; }
function nodeCastleLevel(node){ if(node && node.castleLevel != null && node.castleLevel !== '') return Math.max(0, Math.min(20, Number(node.castleLevel)||0)); if(baseBrambleHp(node) != null) return 0;   return KIND_CASTLE_LEVEL[baseKind((node && node.kind) || 'skirmish')] || 0; }
function sideMapAhead(m){ if(!m || !m.sub || m.tower) return 0; const a = Number(m.aheadMaps); return Math.max(1, Number.isFinite(a) && m.aheadMaps != null ? Math.round(a) : SIDE_MAP_AHEAD); }
function shieldMapOf(node){ let no = fightMapNumber(node);   const m = node && node.floor > 1 ? mapOfNode(node) : null; if(m && m.endless && !m.tower) no += (node.floor - 1) * ENDLESS_FLOOR_CURVE.floorMaps; return no; }
function shieldOverrideOf(node){
  const o = node && node.shieldOverride; if(o == null || o === '') return null;
  const raw = Array.isArray(o) ? o : [o], out = [];
  for(const v of raw.slice(0, ARMOUR_LAYER_MAX)){ const n = Math.max(0, Math.round(Number(v)||0)); if(!(n > 0)) break; out.push(n); }
  return out;
}
function openBrambleEditor(mapId, nodeKey, host){
  if(!adminModeEnabled) return null;
  const found = findConquestNode(mapId, nodeKey); if(!found || !host) return null; const node = found.node;
  document.querySelectorAll('.cnp-bramble-ed').forEach(x=> x.remove());
  const sc = skirmishCastle(node), cid = nodeCastleId(node) || '', ids = Object.keys(CHARACTER_DEFS).filter(id=> CHARACTER_DEFS[id]);
  const ed = document.createElement('div'); ed.className = 'cnp-bramble-ed'; ed.setAttribute('role', 'group'); ed.setAttribute('aria-label', 'Edit bramble');
  ed.innerHTML = `<label class="cbe-row"><span>Health ❤️</span><input type="number" min="1" max="999" step="1" id="cbeHp" value="${sc.hp}" inputmode="numeric"></label>
    <label class="cbe-row"><span>Bramble</span><select id="cbeChar"><option value="" ${cid ? '' : 'selected'}>Plain bramble (no effect)</option>${ids.filter(id=> id !== 'castle').map(id=> `<option value="${escapeAttr(id)}" ${id === cid ? 'selected' : ''}>${escapeHtml(CHARACTER_DEFS[id].icon || '')} ${escapeHtml(CHARACTER_DEFS[id].name)}</option>`).join('')}</select></label>
    <p class="cbe-fx" id="cbeFx" aria-live="polite"></p>
    <div class="cbe-btns"><button type="button" class="btn small primary" id="cbeSave">Save</button><button type="button" class="btn small ghost" id="cbeReset" title="Drop the edited Health and bramble: the rule gives them again">Back to the rule</button><button type="button" class="btn small ghost" id="cbeCancel">Cancel</button></div>`;
  host.insertAdjacentElement('afterend', ed);
  const fx = ed.querySelector('#cbeFx'), pick = ed.querySelector('#cbeChar');
  const showFx = ()=>{ const ch = pick.value ? CHARACTER_DEFS[pick.value] : null; fx.textContent = ch ? (brambleEffectText(ch) || 'No effect.') : 'No effect.'; };
  pick.addEventListener('change', showFx); showFx();
  const done = ()=>{ ed.remove(); if(currentTab === 'play' && !matchState) renderPlay(); };
  ed.querySelector('#cbeCancel').onclick = ()=> ed.remove();
  ed.querySelector('#cbeSave').onclick = ()=>{
    const hp = Math.round(Number(ed.querySelector('#cbeHp').value));
    if(!(hp >= 1)){ showToast('Health has to be 1 or more.', 'warn'); return; }
    saveNodeField(mapId, nodeKey, 'brambleHealth', hp);
    saveNodeField(mapId, nodeKey, 'characterId', pick.value || null);
    showToast(`🛠️ ${node.name}: bramble ${hp} HP${pick.value ? ' · ' + CHARACTER_DEFS[pick.value].name : ''} saved.`, 'ok'); done();
  };
  ed.querySelector('#cbeReset').onclick = ()=>{ saveNodeField(mapId, nodeKey, 'brambleHealth', null); saveNodeField(mapId, nodeKey, 'characterId', null); showToast('↺ Bramble back to the rule.', 'ok'); done(); };
  setTimeout(()=>{ const i = ed.querySelector('#cbeHp'); if(i){ i.focus(); i.select(); } }, 30);
  return ed;
}
function expectedPlayerDeck(mapId, nodeKey){
  const defs = getCardDefs(), owned = new Set();
  Object.keys(defs).forEach(id=>{ const d = defs[id]; if(!d.token && !d.test && !d.hero && !d.hallOfFame && id!=='wandering-traveller' && cardSourceOf(d).kind==='base') owned.add(id); });
  const map = CONQUEST_MAPS.find(m=> m.id===mapId); if(!map) return {};
  const mains = mainConquestMaps(), stopMap = map.sub ? CONQUEST_MAPS.find(m=> m.id===map.parent) : map;
  const earlier = [];
  for(const m of mains){ if(m===stopMap) break; m.nodes.forEach(n=> earlier.push([m.id, n.key])); }
  if(map.sub && stopMap){ const ix = stopMap.nodes.findIndex(n=> n.key===map.entry.after); stopMap.nodes.slice(0, ix+1).forEach(n=> earlier.push([stopMap.id, n.key])); }
  const ix = map.nodes.findIndex(n=> n.key===nodeKey); map.nodes.slice(0, Math.max(0, ix)).forEach(n=> earlier.push([map.id, n.key]));
  earlier.forEach(([m, k])=> nodeRewardCardIds(m, k).forEach(id=> owned.add(id)));
  const ids = [...owned].sort((a,b)=> skirmishCardScore(defs[b]) - skirmishCardScore(defs[a]) || (a<b?-1:1));
  const deck = {}; let n = 0;
  for(const id of ids){ const k = Math.min(4, maxCopiesForRarity(defs[id].rarity), DECK_SIZE - n); if(k<=0) break; if(typeof deckRankBlockFor === 'function' && deckRankBlockFor(deck, id, defs, [])) continue;   deck[id] = k; n += k; }
  return deck;
}
function skirmishTargetBand(mapId, node){
  const rc = roadCurveTarget(mapId, node); if(rc) return Object.assign({curve: true}, rc);
  const t = skirmishTargetWinRate(mapId, node); return {t, lo: Math.max(0, t - .12), hi: Math.min(1, t + .12), role: baseKind(node.kind) || 'skirmish', curve: false};
}
function fightSerial(){ try{ return Number(localStorage.getItem(FIGHT_SERIAL_KEY)) || 0; }catch(e){ return 0; } }
function fieldRowsSeen(){ try{ return JSON.parse(localStorage.getItem(FIELD_ROWS_KEY) || '{}') || {}; }catch(e){ return {}; } }
function fkLogText(ev, nm){
  if(!ev) return null;
  if(ev.type === 'lumber' && ev.fieldKind) return {cls:'gold', text: fkIcon(ev.fieldKind) + ' ' + (ev.uid != null ? TX('ui.fk-log-lumber', {kind: TX('ui.fk-' + ev.fieldKind + '-name'), name: nm(ev.defId), n: ev.amount})
    : TX(ev.side === 'A' ? 'ui.fk-log-lumber-you' : 'ui.fk-log-lumber-foe', {kind: TX('ui.fk-' + ev.fieldKind + '-name'), n: ev.amount}))};
  if(ev.type !== 'fieldTick' || ev.field !== 'fieldKind') return null;
  const kind = TX('ui.fk-' + ev.fk + '-name'), name = nm(ev.defId);
  const line = ev.dmg ? TX('ui.fk-log-dmg', {kind, name, n: ev.dmg}) : ev.heal ? TX('ui.fk-log-heal', {kind, name, n: ev.heal})
    : ev.atk && ev.hp ? TX('ui.fk-log-atkhp', {kind, name, a: ev.atk, h: ev.hp}) : ev.hp ? TX('ui.fk-log-hp', {kind, name, n: ev.hp})
    : ev.wait ? TX('ui.fk-log-wait', {kind, name, n: ev.wait}) : ev.status && ev.status.wet ? TX('ui.fk-log-wet', {kind, name}) : (ev.grant || []).includes('quick') ? TX('ui.fk-log-quick', {kind, name}) : null;
  return line ? {cls: ev.heal ? 'heal' : '', text: fkIcon(ev.fk) + ' ' + line} : null;
}
function res3FieldNewStore(){ try{ const o = JSON.parse(localStorage.getItem(RES3_FIELD_NEW_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } }
function forgeGainShift(mapNo){ const pL = referencePlayerLevel(mapNo); return pL > 0 ? Math.max(0, gainOfLevel(pL) - legacyGainOfLevel(pL)) : 0; }
function levelMix(level){
  const L = Math.max(0, Number(level) || 0);
  if(Math.abs(L - Math.round(L)) < 1e-6) return {lo: Math.round(L), hi: Math.round(L), frac: 0};
  let lo = 0, hi = 11; for(const s of LEVEL_STAT_STEPS){ if(s <= L) lo = s; if(s > L){ hi = s; break; } }
  return {lo, hi, frac: (L - lo) / Math.max(1e-9, hi - lo)};
}
function referencePlayerLevel(mapNo){
  const n = Math.max(0, Math.floor(Number(mapNo) || 0)), C = ROAD_LEVEL_CURVE;
  if(n < C.playerForgeMap) return 0;
  let L = C.playerForgeLevel + Math.max(0, n - C.playerRiseFrom) * C.playerRisePerMap;
  for(let i = 0; i < 12 && L > 1; i++){ const mx = levelMix(L); if(levelGateMap(mx.hi) <= n) break; L = mx.frac ? mx.lo : mx.lo - 1; }
  return Math.min(10, Math.round(L * 100) / 100);
}
function referenceBaseDefs(){ const out = Object.assign({}, CARD_DEFS_BASELINE, liveCards); if(typeof liveDeletes !== 'undefined' && liveDeletes) Object.keys(liveDeletes).forEach(id=>{ delete out[id]; }); return out; }
function edCodexCreateBtn(body){
  const deck = document.getElementById('codexToDeckBtn');
  if(!body || !adminModeEnabled || !deck || document.getElementById('edCodexCreateCard')) return;
  const tip = escapeAttr(TX('ui.ed-create-card-tip')), lbl = TX('ui.ed-create-card');
  deck.insertAdjacentHTML('beforebegin', `<button type="button" class="btn primary small ed-cx-create" id="edCodexCreateCard" title="${tip}" aria-label="${escapeAttr(lbl)}">🆕<span class="ed-cx-lbl"> ${escapeHtml(lbl)}</span></button>`);
  document.getElementById('edCodexCreateCard').addEventListener('click', ()=>{ cardEditorHooks = {closed: ()=>{ try{ if(currentTab === 'codex') renderCodexGrid(true); }catch(e){} }}; openCardEditor(null); });
}
async function publishMapPools(top){
  persistMapPools();
  const e = mapPoolEdits[top], row = e ? {data: {kind: 'map-pools', mapId: top, pool: e.pool}, deleted: false, deleted_snapshot: null} : {data: null, deleted: true, deleted_snapshot: null};
  const ok = await cloudWriteCardOverride(`__cfg:map-pools:${top}`, row);
  mpStatus = {ok, at: Date.now()}; mpChanged('status');
  return ok;
}
function applyCloudMapPools(top, r){
  const localAt = (mapPoolEdits[top] && mapPoolEdits[top].localAt) || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) publishMapPools(top); }, 4000); return; }
  if(r.deleted || !r.data || !r.data.pool) delete mapPoolEdits[top]; else mapPoolEdits[top] = {pool: mpClean(r.data.pool), localAt: 0};
  persistMapPools(); mpChanged();
}
function pl1XpOnMap(m){ return !!m && !ARENA_FIGHT_MODES.has(m.mode); }
function pl2StackAttrs(label){ return ' tabindex=0 role=group aria-label="' + escapeAttr(label) + '"'; }
function dopaFxLevel(){ const f = fxLevel(); return f === 'none' ? 'none' : reducedMotion() ? 'reduced' : f; }
function dopaRankNote(a, b, big){
  const level = dopaFxLevel(), labels = {title: TX('ui.dopa1-rank-up'), tierUp: TX('ui.dopa1-new-tier'), skip: TX('results.tap-to-skip')};
  if(level === 'none'){ showToast(labels.title + ' ' + b.label, 'ok'); return; }
  dopaQueue('rank', ()=> FX.V.rankUp({from: a, to: b, big: !!big, level, labels}));
}
function dopa2LevelGot(from, to, got){
  if(!dopa2On('levelGift') || dopaQ.length >= 6) return false;
  const defs = getCardDefs(), gifts = [], by = {};
  got.forEach(g=> (by[g.k] = by[g.k] || []).push(g));
  Object.entries(by).forEach(([k, l])=>{
    if(k === 'leaves'){ gifts.push({icon: '🍁', name: TX('ui.res4-lt-leaves', {gold: RES4_LEVEL_LEAVES.gold*l.length, dust: RES4_LEVEL_LEAVES.dust*l.length})}); return; }
    const ids = k === 'card' ? [].concat(...l.map(g=> g.ids || [])).filter(id=> defs[id]) : [];
    if(ids.length){ ids.forEach(id=> gifts.push({icon: defs[id].icon || '🃏', name: defs[id].name})); return; }
    gifts.push({icon: res3LevelRewardIcon(k), name: res3LevelRewardName(k) + (l.length > 1 ? ' ×' + l.length : '')}); });
  const opens = [];
  for(let n = from; n <= to; n++) UI16_LOOK_KINDS.forEach(kind=> UI16_LOOKS[kind].forEach(o=>{ if(o.level === n) opens.push({icon: DOPA2_LOOK_ICON[kind] || '🎨', name: TX('ui.dopa2-look', {name: ui16LookName(kind, o.id)})}); }));
  if(!gifts.length && !opens.length) return false;
  const level = dopaFxLevel(), star = performance.now() - dopaXpHookAt < 100 && fxAtLeast('med') ? 1 : 0;
  return dopaQueue('level', ()=> FX.V.levelGift({level, n: to, gifts, opens, labels: {head: TX('ui.res3-lt-level', {n: to})}, onOpen: opens.length ? ()=>{ if(!document.body.classList.contains('bw-in-match')) openCharacterEditor(); } : null}), {star});
}
function dopa2ForgeCount(bd, ad){
  if(!bd || !ad || !dopa2On('statCount')) return;
  const card = document.querySelector('#anvilStage .forge-preview-wrap .card-tile'), level = dopaFxLevel();
  const stats = [['atk', atkGlyphOf(ad), 'attack'], ['hp', '❤', 'health']].map(([k, icon, f])=> ({k, icon, from: Number(bd[f]) || 0, to: Number(ad[f]) || 0})).filter(s=> s.to > s.from);
  if(card && stats.length) dopaQueue('claim', ()=> FX.V.statCount(card, stats, {level}));
}
function skirmishKitLeftToday(){
  if(!featureUnlockedSafe('fieldkit')) return 0;
  const o = loadItems(); return o.winDay === itemDay() ? Math.max(0, SKIRMISH_KIT_PER_DAY - (o.winCount||0)) : SKIRMISH_KIT_PER_DAY;
}
function grantBossKitItem(){
  if(!featureUnlockedSafe('fieldkit')) return null;
  const o = loadItems(), pool = Object.keys(ITEM_DEFS).filter(id=> (o.counts[id]||0) < ITEM_CAP); if(!pool.length) return null;
  const tot = pool.reduce((t, id)=> t + (SKIRMISH_KIT_WEIGHT[id] || 1), 0); let x = Math.random() * tot, pick = pool[pool.length - 1];
  for(const id of pool){ x -= (SKIRMISH_KIT_WEIGHT[id] || 1); if(x < 0){ pick = id; break; } }
  o.counts[pick] = (o.counts[pick]||0) + 1; saveItems(o);
  return {id: pick, boss: true};
}
function rollDailyQuest(day, slot, roll){
  const r = seededRng(hashStr(`dq:${day}:${slot}:${roll}`));
  let x = r()*100, rank = 'D'; for(const k of QUEST_RANKS){ x -= QUEST_RANK_WEIGHT[k]; if(x < 0){ rank = k; break; } }
  const kinds = DAILY_QUEST_KINDS.filter(k=> !k.needs || featureUnlocked(k.needs));
  const k = kinds[Math.floor(r()*kinds.length)], goal = k.goals[QUEST_RANKS.indexOf(rank)];
  return {id:`dq-${slot}-${roll}`, slot, roll, counter:k.counter, goal, rank, label:k.label(goal)};
}
function claimQuest(kind, id){
  const q = loadQuestState();
  if(kind==='daily'){
    const x = q.dailyList.find(n=> n.id === id); if(!x || q.claimedDaily.includes(id) || dailyNoticeProgress(q, x) < x.goal) return;
    q.claimedDaily.push(id); saveQuestState(q);
    const rw = QUEST_RANK_REWARD[x.rank] || QUEST_RANK_REWARD.C;
    Object.entries(rw).forEach(([k,v])=>{ if(k !== 'xp') grantCurrency(k, v); });
    awardXp(rw.xp || 20, 'quest');
    { const n = QUEST_KIT_ITEMS.daily[x.rank] || 0; if(n) grantKitItems(n); }
    try{ const c = QUEST_RAID_TICKET_CHANCE[x.rank] || 0; if(c > 0 && featureUnlockedSafe('raid') && Math.random() < c) grantRaidTicketItems(1); }catch(e){}
    try{ res4TrailOnNotice(x.rank, q.claimedDaily.length); }catch(e){}
    refreshQuestBadge(); return {title: QUEST_SHOWN_RANKS.has(x.rank) ? 'Rank ' + x.rank + ' notice!' : 'Quest complete!', reward: Object.fromEntries(Object.entries(rw).filter(([k])=> k !== 'xp')), xp: rw.xp || 20};
  }
  const claimed = kind==='daily' ? q.claimedDaily : q.claimedWeekly;
  const tier = visibleQuestTiers(kind, q).find(t=> t.quests.some(x=> x.id===id)); if(!tier) return;
  const quest = tier.quests.find(x=> x.id===id);
  if(claimed.includes(id) || (q[kind][quest.counter]||0) < quest.goal) return;
  claimed.push(id); saveQuestState(q);
  Object.entries(tier.reward).forEach(([k,v])=> grantCurrency(k, v));
  const tierIdx = QUEST_TIERS[kind].indexOf(tier);
  const xp = (kind==='daily' ? [100,60,30] : [400,250,120])[tierIdx] || 20; awardXp(xp, 'quest');
  if(kind === 'weekly' && tier.quests.every(z=> claimed.includes(z.id))){ grantKitItems(QUEST_KIT_ITEMS.weekly[tierIdx] || 0);
    if(tierIdx < 2) try{ grantBeer(1, 'quest'); }catch(e){}
    try{ res4TrailOnWeeklyTier(tierIdx); }catch(e){} }
  refreshQuestBadge();
  return {title: kind === 'weekly' ? 'Weekly quest complete!' : 'Quest complete!', reward: Object.assign({}, tier.reward), xp};
}
function openQuestsModal(focus){
  const overlay = document.getElementById('authGateOverlay'); if(!overlay) return;
  const prevScroll = overlay.querySelector('.quests-modal') ? overlay.querySelector('.quests-modal').scrollTop : 0;
  const opening = overlay.hidden || !overlay.querySelector('.quests-modal');
  if(focus === 'errands' || focus === 'notices' || focus === 'scales') noticesSubTab = focus;
  overlay.innerHTML = questsModalHTML(); overlay.hidden = false; noticesClearableFirst(overlay);
  if(opening) questBoardEntrance(overlay.querySelector('.quests-modal'));
  fxHook('questBoardOpen', overlay.querySelector('.quests-modal'), opening);
  overlay.querySelector('.quests-modal').scrollTop = prevScroll;
  const close = ()=>{ overlay.hidden = true; overlay.innerHTML = ''; if(questsKeyHandler){ document.removeEventListener('keydown', questsKeyHandler); questsKeyHandler = null; } };
  if(questsKeyHandler) document.removeEventListener('keydown', questsKeyHandler);
  questsKeyHandler = e=>{ if(e.key==='Escape') close(); };
  document.addEventListener('keydown', questsKeyHandler);
  document.getElementById('qsClose').onclick = close;
  overlay.onclick = e=>{ if(e.target===overlay) close(); };
  overlay.querySelectorAll('[data-claim-id]').forEach(b=> b.addEventListener('click', ()=>{ const r = b.getBoundingClientRect(), k = b.dataset.claimKind, id = b.dataset.claimId; const res = claimQuest(k, id); openQuestsModal();
    if(!dopa2NoticeSeal(k, id, r, res)) questRewardFlight(r, res); }));
  overlay.querySelectorAll('[data-qid]').forEach(n=>{ const seen = ()=>{ questMarkSeen(n.dataset.qid); const t = n.querySelector('.qn-new'); if(t) t.remove(); };
    n.addEventListener('mouseenter', seen); n.addEventListener('click', seen, true); n.addEventListener('focus', seen); });
  overlay.querySelectorAll('[data-claim-id][role="button"], [data-errand-claim][role="button"]').forEach(n=> n.addEventListener('keydown', e=>{ if((e.key === 'Enter' || e.key === ' ') && e.target === n){ e.preventDefault(); n.click(); } }));
  overlay.querySelectorAll('[data-swap-id]').forEach(b=> b.addEventListener('click', ()=>{ const old = b.closest('.qn-note'), ghost = questNoteGhost(old);
    if(!swapDailyNotice(b.dataset.swapId)){ if(ghost) ghost.remove(); return; }
    openQuestsModal(); if(ghost) questNoteFall(ghost); }));
  overlay.querySelectorAll('[data-errand-claim]').forEach(b=> b.addEventListener('click', ()=>{ const r = b.getBoundingClientRect(); const rw = claimErrand(b.dataset.errandClaim); if(rw){ openQuestsModal(); rewardRush(r, rw, {xp:20}); } else denyShake(b); }));
  overlay.querySelectorAll('[data-errand-take]').forEach(b=> b.addEventListener('click', ()=>{ if(acceptErrand(b.dataset.errandTake)) openQuestsModal(); else denyShake(b); }));
  overlay.querySelectorAll('[data-errand-skip]').forEach(b=> b.addEventListener('click', ()=>{ dismissErrandOffer(b.dataset.errandSkip); openQuestsModal(); }));
  overlay.querySelectorAll('[data-errand-drop]').forEach(b=> b.addEventListener('click', ()=>{ if(b.dataset.armed){ abandonErrand(b.dataset.errandDrop); openQuestsModal(); } else { b.dataset.armed = '1'; b.textContent = 'Drop it?'; } }));
  overlay.querySelectorAll('[data-scale-claim]').forEach(b=> b.addEventListener('click', ()=>{ const res = claimScaleTrailFinale(); if(!res){ denyShake(b); return; } openQuestsModal(); showScaleTrailReward(res); }));
  overlay.querySelectorAll('[data-qn-tab]').forEach(b=> b.addEventListener('click', ()=>{ if(noticesSubTab === b.dataset.qnTab) return; noticesSubTab = b.dataset.qnTab; try{ SoundKit.pageTurn && SoundKit.pageTurn(); }catch(_){}
    openQuestsModal(); const m = overlay.querySelector('.quests-modal'); if(m) m.scrollTop = 0; const t = overlay.querySelector(`[data-qn-tab="${noticesSubTab}"]`); if(t) t.focus(); }));
  overlay.querySelectorAll('[data-qn-go]').forEach(b=> b.addEventListener('click', ()=>{ let t = overlay.querySelector(b.dataset.qnGo);
    if(!t && noticesSubTab !== 'notices'){ noticesSubTab = 'notices'; openQuestsModal(); t = overlay.querySelector(b.dataset.qnGo); }
    if(!t) return;
    try{ t.scrollIntoView({block:'start', behavior: reducedMotion() ? 'auto' : 'smooth'}); }catch(_){} t.classList.remove('qn-flash'); void t.offsetWidth; t.classList.add('qn-flash'); }));
}
function questBoardEntrance(board){
  if(!board || reducedMotion() || typeof gsap === 'undefined') return;
  try{ SoundKit.pageTurn(); setTimeout(()=>{ try{ SoundKit.woodKnock(); }catch(e){} }, 300); }catch(e){}
  gsap.fromTo(board, {y: innerHeight*0.6, rotation:-4, scale:.92, opacity:0}, {y:0, rotation:0, scale:1, opacity:1, duration:.55, ease:'back.out(1.4)', clearProps:'transform,opacity'});
  const r = board.getBoundingClientRect();
  for(let i = 0; i < 12; i++){
    const p = document.createElement('div'); p.className = 'qb-paper'; p.setAttribute('aria-hidden', 'true'); document.body.appendChild(p);
    const x0 = r.left + r.width*(0.15 + Math.random()*0.7), y0 = r.top + r.height*(0.25 + Math.random()*0.5);
    const ang = Math.random()*Math.PI*2, dist = 160 + Math.random()*260;
    gsap.set(p, {x:x0, y:y0 + 120, rotation:Math.random()*60 - 30, opacity:0, scale:.6 + Math.random()*.5});
    gsap.timeline({delay:.25 + Math.random()*.25, onComplete:()=> p.remove()})
      .to(p, {opacity:1, duration:.08})
      .to(p, {x:x0 + Math.cos(ang)*dist, y:y0 + Math.sin(ang)*dist*0.6 - 80, rotation:`+=${Math.random()*540 - 270}`, duration:1.1 + Math.random()*.5, ease:'power2.out'}, 0)
      .to(p, {y:`+=${120 + Math.random()*120}`, opacity:0, duration:.7, ease:'power1.in'}, '-=.35');
  }
}
function renderAutobattleSubTab(body){
  if(!AutoB){ body.innerHTML = '<div class="panel">Autobattler unavailable.</div>'; return; }
  const run = loadAbRun();
  const defs = getCardDefs();
  if(!run){
    body.innerHTML = `<div class="panel ab-panel ab-intro">
      <h2>🧩 Autobattler</h2>
      <p class="panel-sub">Build a deck from nothing and watch it fight other players' runs. You make the choices; the fights play themselves.</p>
      <ol class="ab-loop" aria-label="How a run works">
        <li><span class="abl-ico">🏰</span><b>Draft</b><span>a bramble, two leaders, then cards</span></li>
        <li><span class="abl-ico">⚔️</span><b>Fight</b><span>another player's run with as many wins</span></li>
        <li><span class="abl-ico">✨</span><b>Boon</b><span>copy a card, +1/+1, or a new passive</span></li>
        <li><span class="abl-ico">🏆</span><b>${AutoB.AB.WIN_GOAL} wins</b><span>cash out, or go Endless</span></li>
      </ol>
      <button class="btn primary big ab-start-hero" id="abStartBtn">🧩 Start a run</button>
      <details class="ab-rules-more"><summary>Full rules</summary>
      <ul class="ab-rules">
        <li>❤️ <b>${AutoB.AB.START_HP} health.</b> A loss in your first ${AutoB.AB.EARLY_FIGHTS} fights costs ${AutoB.AB.EARLY_LOSS}; after that a loss costs ${AutoB.AB.LATE_LOSS}.</li>
        <li>🏆 <b>Reach ${AutoB.AB.WIN_GOAL} wins.</b> Then cash out, or keep going in Endless (stops at fight ${AutoB.AB.HARD_STOP}).</li>
        <li>👑 <b>Two leaders:</b> your leader starts every fight on the board; your sub-leader joins on round ${AutoB.AB.SUB_LEADER_ROUND} and can be swapped between fights.</li>
        <li>✨ <b>After every fight</b> pick a boon: duplicate a card, +1/+1 a card, or give a card a passive.</li>
        <li>👻 <b>Opponents</b> are other players' runs with the same number of wins.</li>
      </ul></details>
    </div>`;
    document.getElementById('abStartBtn').onclick = ()=>{ saveAbRun(AutoB.newRun((Math.random()*2**32)>>>0, Date.now())); renderAutobattleSubTab(body); };
    return;
  }
  const rerender = ()=> renderAutobattleSubTab(body);
  if(run.phase==='draft'){
    const off = AutoB.draftOffers(defs, CHARACTER_DEFS, run);
    const titles = {castle:'Pick your bramble', leader:'Pick your leader — starts every fight on the board', subLeader:`Pick your sub-leader — joins on round ${AutoB.AB.SUB_LEADER_ROUND}`, card:'Pick a card'};
    const pickNo = off.kind==='card' ? ` (${run.step-2} of ${AutoB.AB.PICKS})` : '';
    body.innerHTML = `<div class="panel ab-panel">
      <div class="ab-draft-head"><h2>Draft · ${titles[off.kind]}${pickNo}</h2><span class="ab-step">Step ${run.step+1} / ${AutoB.DRAFT_STEPS}</span></div>
      <div class="ab-offers">${off.options.map(id=> `<button type="button" class="ab-offer" data-pick="${escapeAttr(id)}">${off.kind==='castle' ? castleTileHTML(CHARACTER_DEFS[id]) : cardTileHTML(defs[id], {inPlay:true, size:'full'  })}</button>`).join('')}</div>
      ${abDeckSummaryHTML(run)}
    </div>`;
    body.querySelectorAll('[data-pick]').forEach(b=> b.onclick = ()=>{ AutoB.applyDraftPick(run, b.dataset.pick); saveAbRun(run); rerender(); });
    return;
  }
  if(run.phase==='result' && abLastFight){ renderAbResult(body, run); return; }
  if(run.phase==='result') run.phase = abNextPhaseAfterResult(run);
  if(run.phase==='boon'){
    run.pendingBoons = run.pendingBoons || AutoB.boonOffers(defs, run); saveAbRun(run);
    body.innerHTML = `<div class="panel ab-panel">${abStatusBarHTML(run)}
      <h2>✨ Pick a boon</h2>
      <div class="ab-offers">${run.pendingBoons.map((bn,i)=>{ const d = abDisplayDef(run, bn.card);
        return `<button type="button" class="ab-offer ab-boon" data-boon="${i}"><div class="ab-boon-label">${bn.type==='dup'?'📑':bn.type==='buff'?'💪':'🔮'} ${escapeHtml(bn.label)}</div>${d?cardTileHTML(d, {inPlay:true, size:'full'}):''}</button>`; }).join('')}</div>
      ${abDeckSummaryHTML(run)}</div>`;
    body.querySelectorAll('[data-boon]').forEach(b=> b.onclick = ()=>{ AutoB.applyBoon(run, run.pendingBoons[+b.dataset.boon], defs); run.phase = 'prep'; saveAbRun(run); rerender(); });
    return;
  }
  if(run.phase==='goal'){
    body.innerHTML = `<div class="panel ab-panel ab-center">${abStatusBarHTML(run)}
      <div class="ab-big">🏆</div><h2>${AutoB.AB.WIN_GOAL} wins!</h2>
      <p class="panel-sub">Cash out now, or keep going in Endless — every extra win adds to your rewards, but you can still lose your run. Endless stops at fight ${AutoB.AB.HARD_STOP}.</p>
      <div class="ab-actions"><button class="btn primary big" id="abEndlessBtn">♾️ Go Endless</button><button class="btn big" id="abCashBtn">💰 Cash out</button></div></div>`;
    document.getElementById('abEndlessBtn').onclick = ()=>{ AutoB.goEndless(run); saveAbRun(run); rerender(); };
    document.getElementById('abCashBtn').onclick = ()=>{ AutoB.cashOut(run); saveAbRun(run); rerender(); };
    return;
  }
  if(run.phase==='over'){
    if(!run.rewarded){ const rw = econPayAll('autobattle', AutoB.runRewards(run)); Object.entries(rw).forEach(([k,v])=>{ if(v>0) grantCurrency(k, v); }); run.rewarded = rw; saveAbRun(run); }
    const rw = run.rewarded;
    const why = {'out-of-health':'Out of health', 'hard-stop':`Fight ${AutoB.AB.HARD_STOP} — the run is complete`, 'cashed-out':'Cashed out'}[run.overReason] || 'Run over';
    body.innerHTML = `<div class="panel ab-panel ab-center">
      <div class="ab-big">${run.wins>=AutoB.AB.WIN_GOAL?'🏅':'🧩'}</div><h2>${escapeHtml(why)}</h2>
      <p class="ab-final"><b>${run.wins}</b> wins · ${run.losses} losses · ${run.fights} fights</p>
      <div class="winloss-conquest-rewards">${rw.gold?`<span class="hud-pill forge-cur-gold">${mapleLeafIconHTML()} +${rw.gold} Maple Leaves</span>`:''}${rw.dust?`<span class="hud-pill forge-cur-dust">✨ +${rw.dust} Dust</span>`:''}${rw.metal?`<span class="hud-pill forge-cur-metal">${TX('ui.ore1-plus', {n: rw.metal})}</span>`:''}</div>
      <div class="ab-history">${run.history.map(h=> `<span class="ab-h ${h.won?'w':h.draw?'d':'l'}" title="Fight ${h.n} vs ${escapeAttr(h.opp)}">${h.won?'W':h.draw?'D':'L'}</span>`).join('')}</div>
      <div class="ab-actions"><button class="btn primary big" id="abNewRunBtn">Start a new run</button></div></div>`;
    document.getElementById('abNewRunBtn').onclick = ()=>{ saveAbRun(null); abLastFight = null; rerender(); };
    return;
  }
  const subOpts = AutoB.canSwapSubLeader(run) ? AutoB.subLeaderOffers(defs, run) : [];
  const L = abDisplayDef(run, run.leader), S = abDisplayDef(run, run.subLeader);
  body.innerHTML = `<div class="panel ab-panel">${abStatusBarHTML(run)}
    <div class="ab-prep">
      <div class="ab-commanders">
        <div class="ab-slot"><div class="ab-slot-l">Bramble <span class="ab-note">+${Math.round(AutoB.AB.CASTLE_GROWTH*100)}% health per fight</span></div>${castleTileHTML(Object.assign({}, CHARACTER_DEFS[run.castle]||{name:'Bramble',health:30}, {health: AutoB.castleHealthFor((CHARACTER_DEFS[run.castle]||{health:30}).health, run.fights)}))}</div>
        <div class="ab-slot"><div class="ab-slot-l">👑 Leader</div>${L?cardTileHTML(L, {inPlay:true, size:'full'}):''}</div>
        <div class="ab-slot"><div class="ab-slot-l">🥈 Sub-leader <span class="ab-note">joins round ${AutoB.AB.SUB_LEADER_ROUND}</span></div>${S?cardTileHTML(S, {inPlay:true, size:'full'}):''}
          ${subOpts.length ? `<div class="ab-swap"><div class="ab-note">Swap for:</div>${subOpts.map(id=> `<button type="button" class="btn small" data-swap="${escapeAttr(id)}" title="${escapeAttr(defs[id].name+' — '+defs[id].attack+'/'+defs[id].health)}">${defs[id].icon} ${escapeHtml(defs[id].name)}</button>`).join('')}</div>` : `<div class="ab-note">Swapped this round</div>`}</div>
      </div>
      <div class="ab-fight-box"><button class="btn primary big" id="abFightBtn">⚔️ Fight</button><div class="ab-note">vs a run with ${run.wins} win${run.wins===1?'':'s'}</div>
        <button type="button" class="btn small ghost" id="abAbandonBtn">Abandon run</button></div>
    </div>
    ${abDeckSummaryHTML(run)}</div>`;
  body.querySelectorAll('[data-swap]').forEach(b=> b.onclick = ()=>{ AutoB.swapSubLeader(run, b.dataset.swap); saveAbRun(run); rerender(); });
  document.getElementById('abAbandonBtn').onclick = async()=>{ if(await bwAsk(TX('dialog.abandon-this-run-you-keep-the'))){ AutoB.cashOut(run); run.overReason = 'cashed-out'; saveAbRun(run); rerender(); } };
  document.getElementById('abFightBtn').onclick = ()=> abFight(body, run);
  wireAbDeckMoves(body, run);
}
function fightReplaySteps(frames){
  const steps = [];
  for(let i=0;i<frames.length;i+=2){
    const play = frames[i], hit = frames[i+1]; if(!play) break;
    const prev = steps.length ? steps[steps.length-1].after : null;
    const seen = new Set(prev ? prev.sides.flat().map(c=> c.uid) : []);
    steps.push({round: play.round, kind:'play', layout: play, isNew: uid=> !seen.has(uid), hq: play.hq, after: play});
    if(hit){
      const hpNow = new Map(hit.sides.flat().map(c=> [c.uid, c.hp]));
      steps.push({round: play.round, kind:'hit', layout: play, hpOf: c=> hpNow.has(c.uid) ? hpNow.get(c.uid) : 0, dead: c=> !hpNow.has(c.uid), hq: hit.hq, hqBefore: play.hq, after: hit});
    }
  }
  return steps;
}
function savePvpTickets(t){ try{ localStorage.setItem(PVP_TICKETS_KEY, JSON.stringify(t)); }catch(e){} }
function settlePvpAfterMatch(m){
  const won = m.winner===1;
  const oppRating = (m.pvpGhost && m.pvpGhost.rating) || Ghosts.tierMidRating(Ghosts.tierIndexForRating(myRating));
  const { newRating } = Ghosts.eloUpdate(myRating, oppRating, won, m.winner===0);
  myRating = newRating; saveRatingLocal(); cloudPushRating();
  try{ m.rankOut = rankFinish('collection', matchUidOf(m), won ? 1 : m.winner === 0 ? 0 : -1, rankFromRating(oppRating), out=>{ m.rankOut = out; m.pvpRatingDelta = out.d || 0; if(matchState === m) document.querySelectorAll('.winloss-card .rank2-res').forEach(e=>{ e.innerHTML = rankOutHTML(out); }); }); }catch(e){ m.rankOut = null; console.warn('rank', e); }
  m.pvpRatingDelta = (m.rankOut || {}).d || 0;
  const g = econPay('arena', 'gold', won ? 4 : m.winner===0 ? 2 : 1), d = econPay('arena', 'dust', (won && Math.random() < 0.25) ? 1 : 0), l = won ? 3 : m.winner===0 ? 2 : 1;
  grantCurrency('gold', g); if(d) grantCurrency('dust', d); grantCurrency('laurels', l);
  m.pvpRewardEarned = {gold:g, dust:d, laurels:l};
}
function arenaDataReady(){ try{ return typeof CARD_DEFS_BASELINE !== 'undefined' && Object.keys(CARD_DEFS_BASELINE).length > 0 && typeof todaysArenaRuleset === 'function'; }catch(e){ return false; } }
function arenaPvpPairHTML(){
  const left = pvpTicketsLeft(), nx = msUntilNextPvpTicket(), sd = loadStandardDeck(), sdN = deckTotal(sd);
  const tk = `<span class="ar3-tk" title="${escapeAttr(TX('ui.ar-tickets-tip', {cap: PVP_TICKETS_PER_DAY}))}"><b>${left}/${PVP_TICKETS_PER_DAY}</b> 🎟️${nx == null ? '' : ` <small>+1 ${clockText(nx)}</small>`}</span>`;
  return `<div class="ar3-pvp" role="group" aria-label="PvP">
    <div class="ar3-pvp-row">
      <button type="button" class="btn primary big ar3-pvp-btn is-collection" id="startPvpBtn" ${left ? '' : 'disabled'} title="${escapeAttr(TX('ui.ar-pvp-collection-tip'))}">
        <span class="ar3-pvp-ico" aria-hidden="true">📚</span><span class="ar3-pvp-lbl">${escapeHtml(TX('ui.ar-pvp-collection'))}</span><span class="ar3-pvp-sub">${escapeHtml(TX('ui.ar-pvp-collection-sub'))}</span></button>
      <button type="button" class="btn primary big ar3-pvp-btn is-standard" id="startPvpStdBtn" ${left ? '' : 'disabled'} title="${escapeAttr(TX('ui.ar-pvp-standard-tip'))}">
        <span class="ar3-pvp-ico" aria-hidden="true">🃏</span><span class="ar3-pvp-lbl">${escapeHtml(TX('ui.ar-pvp-standard'))}</span><span class="ar3-pvp-sub">${escapeHtml(TX('ui.ar-pvp-standard-sub'))}</span></button>
    </div>
    <div class="ar3-pvp-foot">${tk}<button type="button" class="ar3-chip ar3-chip-btn" data-uwr-go title="${escapeAttr(_t('Ranking'))}">🏅 <b>${escapeHtml(rankLabel('collection'))}</b></button>
      <button type="button" class="btn small ghost ar3-std-deck ${sdN === DECK_SIZE ? '' : 'is-short'}" id="stdDeckBtn" title="${escapeAttr(TX('ui.ar-std-deck-tip'))}">🃏 ${escapeHtml(TX('ui.ar-std-deck', {n: sdN, size: DECK_SIZE}))}</button></div>
  </div>`;
}
function renderArenaSubTabInner(body, title){
  const resumable = !!loadAsyncMatchState();
  const rs = todaysArenaRuleset();
  const msDay = 86400000 - ((Date.now() - new Date().getTimezoneOffset()*60000) % 86400000), hrsLeft = Math.max(1, Math.round(msDay / 3600000));
  let tomorrow = null; try{ tomorrow = dailyPortent(arenaDayNumber() + 1); }catch(e){}
  const std = standardFormatOn();
  const head = rs.portent && rs.portent.holiday ? rs.portent.holidayIcon + ' ' + rs.portent.holiday : rs.portent && rs.portent.strange ? '✷ ' + TX('ui.ar-strange-day') : TX('ui.ar-today');
  const pane = sw2ArenaPane(), coop = pane === 'coop';
  const live = liveQueueing ? `<div class="ar3-modes"><div class="ar3-mode live-queue-status" id="liveQueueStatus"><span class="ar3-mode-ico" aria-hidden="true">🔎</span><span class="ar3-mode-lbl">Searching…</span><span class="ar3-mode-line">Matching by rating</span><button type="button" class="btn small ghost" id="cancelLiveQueueBtn">Cancel</button></div></div>`
    : `<div class="ar3-modes">${arenaModeTile('startLiveRankedBtn', '⚡', 'Ranked Live', 'Real players, real time · classic rules')}</div>`;
  const tent = coop ? '' : `<section class="ar3-panel ar3-tent" aria-label="${escapeAttr(title)}">
        <div class="ar3-chips">
          <span class="ar3-chip" title="${escapeAttr(CURRENCY_META.laurels.label + ': the Arena’s own reward')}"><span aria-hidden="true">${CURRENCY_META.laurels.glyph}</span> <b>${Number((myCurrencies && myCurrencies.laurels) || 0)}</b></span>
          <span class="ar3-chip ar3-deckchip">${deckSizeBadgeHTML(myDeckCounts)}</span>
          <button type="button" class="ar3-chip ar3-chip-btn" id="arenaAchvBtn" title="Achievements" aria-label="Achievements">🏆</button>
        </div>
        ${resumable ? `<button type="button" class="btn primary ar3-continue" id="continueAsyncBtn"><span aria-hidden="true">▶️</span> Continue <small>Your saved match</small></button>` : ''}
        ${pane === 'casual' ? arenaFormatToggleHTML(std) + `<div class="ar3-modes">${arenaModeTile('startVsPcBtn', '👥', 'Pass &amp; Play', 'Two players, one device')}${arenaModeTile('startCagedPcBtn', '⛓️', 'Caged Fight', 'Both leaders are caged on the enemy board, 4 slots to the right. Break the cage to free yours.')}</div>`
          : arenaPvpPairHTML() + (loadDialogueFlags()['rel2_pvp_seen'] ? '' : `<p class="ar3-pvp-note">${escapeHtml(TX('ui.rel2-pvp-note'))}</p>`)   + live}
      </section>`;
  body.innerHTML = `
    <div class="ar3-scene map-theme-marena uwr-arena" data-sign="${escapeAttr('🏟️ ' + (window.i18 ? i18(title) : title))}">
      <i class="ar2-bunting" aria-hidden="true"></i>
      <div class="ar3-motes" aria-hidden="true">${Array.from({length:10}, (_, k)=> `<i style="left:${(k*41)%92 + 4}%; animation-delay:${-((k*1.7)%8).toFixed(1)}s; animation-duration:${8 + (k*0.7)%5}s"></i>`).join('')}</div>
      <h2 class="sr-only">🏟️ ${escapeHtml(title)}</h2>
      ${pl2ArenaTabsHTML()  }${tent}
      <section class="ar3-panel ar3-today" aria-label="${escapeAttr(head)}">
        <div class="ar3-today-head"><h3>${escapeHtml(head)}</h3>
          <span class="ar3-today-when" title="${escapeAttr(TX('ui.ar-rules-tip'))}">⏳ ${escapeHtml(TX('ui.ar-new-in', {h: hrsLeft}))}${tomorrow ? ` <span class="ar3-next" title="${escapeAttr('Tomorrow: ' + tomorrow.effects.map(f=> f.name).join(', '))}">→ ${tomorrow.effects.map(f=> f.icon).join('')}</span>` : ''}</span></div>
        <div class="ar3-fields">${arenaFieldShowcaseHTML(rs)}</div>
      </section>
      ${coop ? '' : econ4ShelfHTML()  }
    </div>`;
  { const f = body.querySelector('.ar3-pvp-foot'), c = body.querySelector('.ar3-chips'); if(f && c){ c.append(...f.children); f.remove(); } }
  arenaWireModes(body, ()=> renderArenaSubTab(body));
  body.querySelector('[data-uwr-go]')?.addEventListener('click', ()=> switchTab('ranking'));
  body.querySelectorAll('[data-pl2-arena]').forEach(b=> b.addEventListener('click', ()=>{ pl2ArenaPane = b.dataset.pl2Arena; renderArenaSubTab(body); }));
  wireArenaFieldShowcase(body);
  econ4WireShelf(body, ()=> renderArenaSubTab(body));
}
function arenaModeTile(id, ico, lbl, tip, extra, cls){ return `<button type="button" class="ar3-mode ${cls || ''}" id="${id}" title="${escapeAttr(tip)}"><span class="ar3-mode-ico" aria-hidden="true">${ico}</span><span class="ar3-mode-lbl">${lbl}</span>${extra || ''}</button>`; }
function arenaWireModes(body, redraw){
  const $ = id=> document.getElementById(id), on = (id, fn)=>{ const b = $(id); if(b) b.addEventListener('click', fn); };
  { const ab = $('arenaAchvBtn'); if(ab) ab.addEventListener('click', ()=>{ exitConquestImmersive && exitConquestImmersive(); switchTab('achievements'); }); }
  body.querySelectorAll('[data-arena-format]').forEach(b=> b.addEventListener('click', ()=>{ setStandardFormat(b.dataset.arenaFormat==='standard'); redraw(); }));
  on('stdDeckBtn', ()=> openStandardDeckBuilder(redraw));
  on('startVsAiBtn', ()=> startMatch('ai'));
  on('openAutobattleBtn', ()=>{ playSubTab = 'autobattle'; renderPlay(); });
  on('startVsPcBtn', ()=> startMatch('pc'));
  on('startPvpBtn', ()=> startMatch('pvp', {standard:false}));
  on('startPvpStdBtn', ()=> startMatch('pvp', {standard:true}));
  on('startGauntletBtn', ()=> startMatch('gauntlet'));
  on('startCagedAiBtn', ()=> startMatch('ai', {caged:true}));
  on('startCagedPcBtn', ()=> startMatch('pc', {caged:true}));
  on('continueAsyncBtn', resumeAsyncMatch);
  on('startLiveRankedBtn', findLiveRankedMatch);
  on('cancelLiveQueueBtn', cancelLiveRankedQueue);
}
function saveAmbushState(st){ try{ localStorage.setItem(AMBUSH_KEY, JSON.stringify(st)); }catch(e){} }
function hiddenJustRevealed(key){ const st = hiddenState(); return !!st.found[key] && !st.popped[key]; }
function mo1OldOpen(p, chain, oldKeys, base){
  chain = chain || MO1_OLD_CHAIN;
  const done = new Set(p.completed || []), at = p.clearedAt || {}, memo = {};
  const cleared = id=>{ const m = CONQUEST_MAPS.find(x=> x.id === id), f = m ? m.nodes.filter(n=> !(oldKeys && oldKeys[id]) || oldKeys[id].includes(n.key)).filter(n=> baseKind(n.kind || '') !== 'raidboss' && n.kind !== 'tutorial' && !(n.chance > 0) && !n.secret && !n.ambush) : [];
    return f.length > 0 && f.every(n=> done.has(conquestNodeId(id, n.key))); };
  const open = id=>{ if(base && base.includes(id)) return true; if(id in memo) return memo[id]; memo[id] = false; const c = chain[id], m = CONQUEST_MAPS.find(x=> x.id === id); if(!c || !m) return false;
    let ok = m.nodes.some(n=> done.has(conquestNodeId(id, n.key)));
    if(!ok && c.length === 1) ok = !c[0] || (open(c[0]) && cleared(c[0]));
    else if(!ok){ const [host, after, gate, days] = c; ok = open(host) && (!gate || cleared(gate)) && (!after || done.has(conquestNodeId(host, after)));
      if(ok && days && after){ const t = at[conquestNodeId(host, after)]; if(t && Date.now() - t < days * 86400000) ok = false; } }
    return (memo[id] = ok); };
  return Object.keys(chain).filter(open);
}
function lossCastleDamage(m){
  const enemy = m.players[2].hq;
  const hpDmg = Math.max(0, (enemy.maxHp||0) - Math.max(0, enemy.hp||0)), shDmg = Math.max(0, (enemy.maxShield||0) - Math.max(0, enemy.shield||0));
  return {hp:hpDmg, shield:shDmg, total:hpDmg + shDmg};
}
function lossRankFor(m){
  const d = lossCastleDamage(m).total;
  if(d <= 1) return 'FFF';
  if(d <= 2) return 'FF';
  return 'F';
}
function rankForHqFraction(frac){
  if(frac>=0.9) return 'S';
  if(frac>=0.7) return 'A';
  if(frac>=0.5) return 'B';
  if(frac>=0.3) return 'C';
  if(frac>=0.15) return 'D';
  return 'E';
}
function mfxPlacePatch(layer, el, G, px, py){
  const w = el._w * G.s, h = el._h * G.s, ox = (G.L.width - G.dw) / 2, oy = (G.L.height - G.dh) / 2, left = ox + px / 100 * G.dw - w / 2, top = oy + py / 100 * G.dh - h / 2, layers = layer._bgLayers || [];
  el.style.left = left.toFixed(1) + 'px'; el.style.top = top.toFixed(1) + 'px'; el.style.width = w.toFixed(1) + 'px'; el.style.height = h.toFixed(1) + 'px';
  el.style.backgroundImage = layers.join(', ');
  el.style.backgroundSize = layers.map(l=> /url\(/.test(l) ? `${G.dw.toFixed(1)}px ${G.dh.toFixed(1)}px` : `${G.L.width.toFixed(1)}px ${G.L.height.toFixed(1)}px`).join(', ');
  el.style.backgroundPosition = layers.map(l=> /url\(/.test(l) ? `${(ox - left).toFixed(1)}px ${(oy - top).toFixed(1)}px` : `${(-left).toFixed(1)}px ${(-top).toFixed(1)}px`).join(', ');
}
function mapArtPointToCanvas(layout, canvas, ix, iy, iw, ih){
  const L = layout.getBoundingClientRect(), C = canvas.getBoundingClientRect();
  const s = Math.max(L.width/iw, L.height/ih), dw = iw*s, dh = ih*s, ox = L.left + (L.width - dw)/2, oy = L.top + (L.height - dh)/2;
  const x = ox + (ix + 0.5)*s, y = oy + (iy + 0.5)*s;
  return {x: (x - C.left)/C.width*100, y: (y - C.top)/C.height*100};
}
function mapTravelPlay(t){
  const lay = document.getElementById('conquestLayout'); if(!t || !lay || !lay.animate) return;
  mapTravelRuns++; const calm = reducedMotion(), ms = calm ? 400 : 1500, ease = 'cubic-bezier(.45,0,.2,1)';
  const g = document.createElement('div'); g.className = 'map-travel-ghost ' + mapStageClass(t.from); g.setAttribute('aria-hidden', 'true');
  lay.after(g);
  const anims = calm ? [g.animate([{opacity: 1}, {opacity: 0}], {duration: ms})]
    : [g.animate([{transform: 'translateX(0)'}, {transform: 'translateX(-100%)'}], {duration: ms, easing: ease}), lay.animate([{transform: 'translateX(100%)'}, {transform: 'translateX(0)'}], {duration: ms, easing: ease})];
  const end = ()=>{ g.remove(); };
  g.addEventListener('pointerdown', ()=> anims.forEach(a=> a.finish()));
  anims[0].finished.then(end, end);
  mapTitleHoldUntil = Math.max(mapTitleHoldUntil, Date.now() + ms + 700);
}
function bal24Mark(key){ return ((BAL24_PRO_MARKS && BAL24_PRO_MARKS.marks) || {})[key] || null; }
function ref6LabelHTML(mapId, node){
  const R = REF6_LABELS, f = adminModeEnabled && node && R && R.fights ? R.fights[mapId + ':' + node.key] : null; if(!f || f[0] == null) return '';
  const pc = x=> Math.round(x), more = [f[3] != null ? TX('ui.ref6-mapref', {pct: pc(f[3])}) : '', f[4] != null ? TX('ui.ref6-ref2', {pct: pc(f[4])}) : ''].filter(Boolean);
  const tip = TX('ui.ref6-tip', {tag: R.tag, date: String(R.generated || '').slice(0, 10), k: R.players, g: f[5] != null ? f[5] : '?', n: R.games, m: R.refGames});
  return `<p class="panel-sub ref6-label" data-ref6-mean="${pc(f[0])}" title="${escapeAttr(tip)}"><b>${escapeHtml(TX('ui.ref6-label', {k: R.players, pct: pc(f[0]), lo: pc(f[1]), hi: pc(f[2])}))}</b>${more.map(t=> ` · <span style="white-space:nowrap">${escapeHtml(t)}</span>`).join('')  }</p>`;
}
function findProFight(key){
  key = String(key || '').replace(/-(?:B?PRO-\d+|REF)$/, '-SK');
  for(const id of Object.keys(proMapEntries())){ const ent = proMapEntries()[id], e = proEntriesOf(ent).find(x=> x.id === key);
    if(e){ const map = CONQUEST_MAPS.find(m=> m.id === id); if(map) return {map, node: proNodeOf(id, e, ent), entry: e}; } }
  return null;
}
function nodeRequiresAncestors(map, key, seen){ seen = seen || new Set(); const n = map.nodes.find(x=> x.key===key); (n && n.requires || []).forEach(k=>{ if(!seen.has(k)){ seen.add(k); nodeRequiresAncestors(map, k, seen); } }); return seen; }
async function toggleNodeLink(map, fromKey, toKey){
  const to = map.nodes.find(n=> n.key===toKey), from = map.nodes.find(n=> n.key===fromKey); if(!to || !from) return;
  if(to.kind==='tutorial'){ showToast(TX('toast.the-tutorial-marker-can-t-require'), 'warn'); return; }
  if(to.ambush || from.ambush) return;
  const reqs = (Array.isArray(to._designRequires) ? to._designRequires : (to.requires||[])).slice(), has = reqs.includes(fromKey);
  if(!has && nodeRequiresAncestors(map, fromKey).has(toKey)){ showToast(TX('toast.that-would-make-a-loop-already', {name: from.name, name2: to.name}), 'warn'); return; }
  const next = has ? reqs.filter(k=> k!==fromKey) : reqs.concat(fromKey);
  const e = nodePatchFor(map.id);
  if(isAddedNode(map.id, toKey)) e.added = e.added.map(n=> n.key===toKey ? Object.assign({}, n, {requires: next}) : n);
  else {
    const base = designedNodeBase(map.id, toKey);
    const pt = Object.assign({}, e.patches[toKey]||{});
    if(secretEntryOf(map.id, toKey)) SECRET_RUNTIME_FIELDS.forEach(k=>{ delete pt[k]; });
    stripRuntimeNodeFields(pt);
    if(JSON.stringify(next) === JSON.stringify(base.requires||[])) delete pt.requires; else pt.requires = next;
    if(Object.keys(pt).length) e.patches[toKey] = pt; else delete e.patches[toKey];
  }
  persistNodeEdits(); applyNodeEdits();
  const published = await publishNodeEdits(map.id);
  showToast(`🔗 ${from.icon||''} ${from.name} ${has ? TX('toast.no-longer-unlocks') : TX('toast.now-unlocks')} ${to.icon||''} ${to.name}${!has || next.length ? '' : (' ' + TX('toast.it-now-opens-with-the-map'))}${published ? ' · published' : ''}`, 'ok');
}
function tutMapOpenSlide(map, positions){
  try{
    if(map.nodes.some(n=> tutSideNodeHidden(map, n)) || localStorage.getItem(TUT_MAP_OPEN_KEY)) return;
    { const done = (loadConquestProgress().completed || []).map(String);
      if(['T-2', 'T-3', 'T-4'].some(k=> done.includes(conquestNodeId('mtut', k))) || done.some(id=>{ const n = mapNumberOf(id.split(':')[0]); return n != null && n >= 2; })){
        localStorage.setItem(TUT_MAP_OPEN_KEY, '1'); return; } }
    const cv = document.getElementById('conquestCanvas'); if(!cv) return;
    if(reducedMotion()){ localStorage.setItem(TUT_MAP_OPEN_KEY, '1'); return; }
    const from = tutPairCentred(map, positions);
    const pair = map.nodes.map((n, i)=> n.kind === 'tutorial' ? {el: cv.querySelector(`.map-node[data-lkey="${n.key}"]`), a: from[i], b: positions[i]} : null).filter(x=> x && x.el && x.a && x.b);
    if(!pair.length) return;
    const rest = [...cv.querySelectorAll('.map-node, .map-trail-svg')].filter(el=> !pair.some(x=> x.el === el));
    const restTo = rest.map(el=> getComputedStyle(el).opacity || '1');
    pair.forEach(x=>{ x.el.style.left = x.a.x + '%'; x.el.style.top = x.a.y + '%'; });
    rest.forEach(el=> el.style.opacity = '0');
    cv.classList.add('tut-opening');
    let tries = 0;
    const go = ()=>{
      if(!cv.isConnected) return;
      const lay = document.getElementById('conquestLayout');
      if((document.querySelector('.tut-reward') || tutorialRewardPopPending || (lay && lay.querySelector(':scope > .map-veil'))) && tries++ < 150){ setTimeout(go, 200); return; }
      try{ localStorage.setItem(TUT_MAP_OPEN_KEY, '1'); }catch(e){}
      pair.forEach(x=>{ const an = x.el.animate([{left: x.a.x + '%', top: x.a.y + '%'}, {left: x.b.x + '%', top: x.b.y + '%'}], {duration: 900, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'forwards'});
        an.onfinish = ()=>{ x.el.style.left = x.b.x + '%'; x.el.style.top = x.b.y + '%'; an.cancel(); }; });
      rest.forEach((el, i)=>{ const an = el.animate([{opacity: 0}, {opacity: restTo[i]}], {duration: 450, delay: 700 + i*120, easing: 'ease-out', fill: 'forwards'});
        an.onfinish = ()=>{ el.style.opacity = ''; an.cancel(); }; });
      setTimeout(()=> cv.classList.remove('tut-opening'), 800);
    };
    setTimeout(go, 400);
  }catch(e){}
}
function mapTravelMs(steps){
  let t = 250;
  for(let k = 1; k <= Math.max(1, steps); k++) t += 100 + 200*Math.pow(0.72, k - 1);
  return Math.round(Math.min(t, 2600));
}
function saveDungeonTickets(s){ try{ localStorage.setItem(DUNGEON_TICKETS_KEY, JSON.stringify(s)); }catch(e){} }
function dungeonTicketsLeft(){ return loadDungeonTickets().n; }
function dungeonSweepLocked(btn){ try{ denyShake(btn); }catch(e){} try{ SoundKit.deny && SoundKit.deny(); }catch(e){} showToast(TX('ui.dungeon-sweep-locked'), 'warn'); }
function dungeonKeyRuleText(){ return TX('ui.dungeon-key-rule', {cap: dungeonKeyCap()}); }
function pl2CoopPaneOn(){ try{ return pl2ArenaPane === 'coop' && gdPlayerOpen(); }catch(e){ return false; } }
function gdMyName(){ return (myProfile && myProfile.name) || TX('ui.ar3-you'); }
function gdFillCpuSeats(start){
  try{ (start && start.seats || []).forEach(x=>{ if(x && x.cpu && !(x.deck && Object.keys(x.deck).length)){ const d = gdFillerDeck(start.seed, x.seat | 0); if(d && Object.keys(d).length){ x.deck = d; x.filler = true; } } }); }catch(e){}
}
function gdRoomCounts(){ const r = GD.s && GD.s.room; if(!r || !r.seats) return null; let humans = 0, cpu = 0; r.seats.forEach(x=>{ if(x){ if(x.cpu) cpu++; else humans++; } }); return {size: r.seats.length, humans, cpu}; }
function groupDungeonCardHTML(id){
  if(!CoopM) return '';
  id = CoopM.DUNGEONS[id] ? id : 'hollow';
  const dg = CoopM.DUNGEONS[id], signed = !!(sbClient && isSignedIn()), mine = !!GD.s && GD.typeId === id, inp = id === 'hollow' ? 'gdJoinCode' : 'gdJoinCode-' + id;
  const last = dg.floors[dg.floors.length - 1];
  const inv = (GD.invites || []).slice(0, 3).map(i=> `<p class="dg-sub gd-invite-line">✉️ ${escapeHtml(TX('ui.ar3-invited', {name: i.name || 'Player'}))} <button type="button" class="btn small primary" data-gd-open="join" data-code="${escapeAttr(i.code)}">${escapeHtml(TX('ui.ar3-join'))}</button></p>`).join('');
  return `<div class="dg-card dg-group dg1-card" data-gd-type="${escapeAttr(id)}">${dg.preview ? `<span class="dg-admin-tag">🛠️ ${escapeHtml(TX('ui.dungeon1-preview'))}</span>` : ''}<div class="dg-diamond map-theme-marena">${compassDiamondSVG('dg-group-' + id, false)}<span class="wd-ico">${dg.icon}</span></div>
    <div class="dg-body"><b class="dg-name">${escapeHtml(gdThemedName(dg.id))}</b><small class="res3-gd-where">${escapeHtml(TX(last.nameKey))}</small>
      <p class="dg-sub">${escapeHtml(TX(dg.blurbKey || 'ui.coop2-group-sub'))}</p>
      <p class="dg-sub gd-facts">${escapeHtml(TX('ui.coop2-group-facts', {floors: dg.floors.length, energy: gdCost()}))}</p><p class="dg-sub">${gdPayLineHTML()}</p>
      <p class="dg-sub gd-people-line">${(()=>{ const c = mine ? gdRoomCounts() : null; return c ? gdPeopleHTML(c) : gdPeopleHTML({fixed: true, size: dg.players}); })()}</p>${GD.s && !mine ? '' : inv}
      ${GD.s ? (mine ? `<div class="dg-acts"><button type="button" class="btn primary" data-gd-open="show">👥 ${escapeHtml(TX('ui.ar3-room-title', {code: GD.code}))}</button></div>` : '') : `<div class="dg-acts gd-acts">
        <button type="button" class="btn primary" data-gd-open="solo" data-gd-type="${escapeAttr(id)}">▶ ${escapeHtml(TX('ui.up1-play'))}</button>
        <button type="button" class="btn" data-gd-open="private" data-gd-type="${escapeAttr(id)}">🔒 ${escapeHtml(TX('ui.up1-private'))}</button>
        ${signed ? `<label class="gd-local-opt"><input type="checkbox" id="gdLocalOpt"> ${escapeHtml(TX('ui.ar3-local-opt'))}</label>` : ''}</div>`}</div></div>`;
}
function gdWantLocal(){ const c = document.getElementById('gdLocalOpt'); return !(sbClient && isSignedIn()) || !!(c && c.checked); }
function gdPrivateOpen(typeId, code, msg){
  gdPrivateClose(); GD.priv = {typeId: typeId || 'hollow', code: gdCodeClean(code)};
  const w = document.createElement('div'); w.className = 'gd-priv'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', TX('ui.up1-private-title'));
  w.innerHTML = `<div class="gd-priv-back" data-gd-priv-x></div><div class="panel gd-priv-box"><button type="button" class="pl2-coop-x" data-gd-priv-x aria-label="✕">✕</button>
    <h3>🔒 ${escapeHtml(TX('ui.up1-private-title'))}</h3><label for="gdPrivCode">${escapeHtml(TX('ui.ar3-code-label'))}</label>
    <div class="gd-priv-row"><input id="gdPrivCode" class="gd-code-in is-hidden" maxlength="7" autocomplete="off" spellcheck="false" placeholder="****-**" value="${escapeAttr(GD.priv.code)}" aria-describedby="gdPrivErr gdPrivHint"><button type="button" class="btn small" id="gdPrivEye" aria-pressed="false" aria-label="${escapeAttr(TX('ui.up1-show-code'))}" title="${escapeAttr(TX('ui.up1-show-code'))}">👁</button></div>
    <p class="gd-priv-hint" id="gdPrivHint">${escapeHtml(TX('ui.up1-code-hint'))}</p><p class="gd-priv-err" id="gdPrivErr" role="alert">${escapeHtml(msg || '')}</p>
    <div class="gd-priv-acts"><button type="button" class="btn primary" id="gdPrivHost" disabled>${escapeHtml(TX('ui.up1-host'))}</button><button type="button" class="btn" id="gdPrivJoin" disabled>${escapeHtml(TX('ui.ar3-join'))}</button></div></div>`;
  document.body.appendChild(w);
  const inp = w.querySelector('#gdPrivCode'), host = w.querySelector('#gdPrivHost'), join = w.querySelector('#gdPrivJoin'), eye = w.querySelector('#gdPrivEye'), err = w.querySelector('#gdPrivErr');
  const sync = ()=>{ const c = gdCodeClean(inp.value); if(inp.value !== c) inp.value = c; GD.priv.code = c; host.disabled = join.disabled = !gdCodeValid(c); if(!msg || inp.dataset.edited) err.textContent = ''; };
  inp.addEventListener('input', ()=>{ inp.dataset.edited = '1'; sync(); }); sync();
  const go = h=>{ const c = gdCodeClean(inp.value); if(!gdCodeValid(c)){ err.textContent = TX('ui.up1-code-bad'); return; } err.textContent = ''; GD.priv.code = c; if(h) gdCreate(false, GD.priv.typeId, c); else gdJoin(c); };
  host.addEventListener('click', ()=> go(true)); join.addEventListener('click', ()=> go(false));
  inp.addEventListener('keydown', e=>{ if(e.key === 'Enter' && !join.disabled){ e.preventDefault(); go(false); } });
  eye.addEventListener('click', ()=>{ const on = inp.classList.toggle('is-hidden') === false; eye.setAttribute('aria-pressed', String(on)); eye.textContent = on ? '🙈' : '👁'; const t = TX(on ? 'ui.up1-hide-code' : 'ui.up1-show-code'); eye.setAttribute('aria-label', t); eye.title = t; });
  w.addEventListener('click', e=>{ if(e.target.closest('[data-gd-priv-x]')){ GD.priv = null; gdPrivateClose(); } });
  setTimeout(()=>{ try{ inp.focus(); }catch(e){} }, 30);
}
function gdBegin(kind, code, host, opts){
  opts = opts || {};
  let transport = opts.transport || (kind === 'live' ? CoopM.supabaseTransport(sbClient, opts.key || code, {private: !!GD.server4p, clean: netClean  }) : kind === 'local' ? CoopM.broadcastChannelTransport(opts.key || code) : null);
  if(!transport){ if(!host){ gdNote(TX('ui.ar3-not-found')); return; } GD.hub = CoopM.createHub(); kind = 'solo'; }
  const peerId = opts.peerId || (kind === 'live' ? cloudUserId : gdLocalPeerId());
  if(!transport) transport = GD.hub.connect(peerId);
  Object.assign(GD, {kind, code, paid: [], energyPaid: 0, floorEnd: null, endInfo: null, leaveArm: 0, note: ''});
  const maxHumans = kind === 'live' ? (GD.server4p ? 4 : GD_LIVE_MAX_BEFORE_SQL) : kind === 'solo' ? 1 : 4;
  gdDefs();
  GD.s = CoopM.createSession({transport, me: {peerId, name: gdMyName(), deck: publicDeck(myDeckCounts), leader: matchLeaderId(), castle: myCharacterId, castleHp: gdCastleHp(), avatar: (()=>{ try{ return loadAvatar(); }catch(e){ return null; } })()  }, host, code,
    typeId: GD.typeId || 'hollow'  , deps: gdDeps(), maxHumans, onEvent: gdOnEvent, apply: gdApply, batchMs: opts.batchMs, cpuDelay: opts.cpuDelay || gdCpuDelay});
  GD.phase = host ? 'lobby' : 'connecting'; gdPrivateClose(); if(host) GD.priv = null;
  if(!host){ clearTimeout(GD.joinTimer); GD.joinTimer = setTimeout(()=>{ if(GD.phase === 'connecting'){ gdClose(true); gdNote(TX('ui.ar3-not-found')); } }, 6000); }
  if(!opts.restore) gdShow();
}
function gdLedger(){ try{ const o = JSON.parse(localStorage.getItem(GD_LEDGER_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } }
function dungeon1PartBanner(T){
  const f = T && CoopM.floorDef(T.typeId, T.floorIdx); if(!f) return Promise.resolve();
  document.querySelectorAll('.dg1-part-banner').forEach(e=> e.remove());
  const d = gdType(T.typeId), el = document.createElement('div'), still = reducedMotion();
  el.className = 'dg1-part-banner' + (f.boss ? ' is-boss' : '') + (still ? ' is-still' : ''); el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
  el.style.setProperty('--dg1-a', d.tint ? d.tint[0] : '#2a2018'); el.style.setProperty('--dg1-b', d.tint ? d.tint[1] : '#140e0a');
  el.innerHTML = `<div class="dg1-pb-ribbon"><span class="dg1-pb-ico" aria-hidden="true">${f.icon}</span><span class="dg1-pb-text"><b>${escapeHtml(TX('ui.dungeon1-part-title', {n: T.floorIdx + 1, name: TX(f.nameKey)}))}</b><small>${escapeHtml(gdThemedName(T.typeId))} · ${escapeHtml(TX('ui.ar3-floor', {n: T.floorIdx + 1, total: gdPartCount(T.typeId)}))} · ${escapeHtml(TX('ui.rb2-turns', {n: CoopM.partTurns(T.typeId, T.floorIdx)}))}${f.boss ? ` · 👑 ${escapeHtml(TX(f.boss.nameKey))}` : ''}</small></span></div>`;
  document.body.appendChild(el);
  try{ (f.boss && SoundKit.bossRumble ? SoundKit.bossRumble : SoundKit.woodKnock)(); }catch(e){}
  return new Promise(res=> setTimeout(()=>{ el.remove(); res(); }, DUNGEON1_BANNER_MS));
}
function gdPendingUid(m, uid){ const S = GD.s; return !!(m && m.coop && S && Object.values(S.pending).some(p=> p.uid === uid)); }
function gdAutoStep(m){
  const S = GD.s; if(!m || !m.coop || !S || m.over || m.resolving || gdMyDone(m) || Object.keys(S.pending).length) return;
  const a = CoopM.cpuChoice(m.coop.T, m.coop.seat); if(!a) return;
  if(a.kind === 'play'){ const before = Object.keys(S.pending).length; gdClaimPlay(a.uid, a.slot, null, a.row ? {reserve: a.row} : undefined); if(Object.keys(S.pending).length === before && !gdMyDone(m)) gdClaim({kind: 'pass'}); return; }
  if(a.kind === 'pitch') return gdClaim({kind: 'pitch', uid: a.uid});
  gdClaim({kind: 'pass'});
}
function gdPayLineHTML(){ return `<span class="mp1-gd-pay">💰 ${escapeHtml(TX(gdFullPaysLeft() > 0 ? 'ui.mp1-gd-pay-full' : 'ui.mp1-gd-pay-used'))}</span>`; }
function gdMapId(id){ try{ const d = CoopM && CoopM.DUNGEONS[id || 'hollow']; return mapIdAt(id === 'hollow' || !id ? GD_OPEN_AFTER_MAP : d && d.mapNumber); }catch(e){ return null; } }
function gdListenInvites(){
  if(!CoopM || !sbClient || !isSignedIn() || GD.inviteSub) return;
  try{ GD.inviteSub = sbClient.channel('bw-coop-inv-' + cloudUserId).on('broadcast', {event: 'invite'}, ({payload})=>{
      const p = payload || {}; let friend = false; try{ friend = socialBuckets().friends.some(f=> f.other.id === p.from); }catch(e){}
      if(!friend || !gdCodeValid(p.code)) return;
      GD.invites = [p].concat((GD.invites || []).filter(i=> i.code !== p.code)).slice(0, 5);
      showToast(TX('ui.ar3-invited', {name: p.name || 'Player'}), 'ok');
      try{ const body = document.getElementById('playSubBody'); if(body && currentTab === 'play' && playSubTab === 'dungeons' && !matchState) renderDungeonsSubTab(body); }catch(e){}
    }).subscribe(); }catch(e){}
}
function renderDungeonsSubTab(body){
  const progress = loadConquestProgress(), s = loadDungeonTickets(), h = Math.max(1, Math.round(dungeonNextTicketMs() / 3600000));
  const cards = DAILY_DUNGEONS.map(dd=>{
    const map = dd.mapId && CONQUEST_MAPS.find(m=> m.id === dd.mapId);
    if(!map || dungeonHiddenFromPlayer(map)) return `<div class="dg-card is-soon"><div class="dg-diamond map-theme-mm">${compassDiamondSVG('dg' + dd.slot, true)}<span class="wd-ico">${dd.icon || '❔'}</span></div>
      <div class="dg-body"><b class="dg-name">A new dungeon</b><p class="dg-sub">${map ? '🚧 Coming soon. Something is still digging down there.' : mapIsCharted(dd.mapNumber) ? `🔒 Opens around Map ${dd.mapNumber}` : `🧭 ${UNCHARTED_LOCK}`}</p></div></div>`;
    const preview = !!map.preview, open = preview || isMapUnlocked(map, progress), f = dungeonFloorProgress(map, progress), run = f.done > 0, best = dungeonBestFloor(map.id);
    const parent = CONQUEST_MAPS.find(m=> m.id === map.parent);
    return `<div class="dg-card ${open ? '' : 'is-locked'} ${preview ? 'is-preview' : ''}">${preview ? '<span class="dg-admin-tag" title="Players see a &quot;Coming soon&quot; slot here until it is released">🛠️ Admin preview</span>' : ''}<div class="dg-diamond map-theme-${map.id}">${compassDiamondSVG('dg-' + map.id, !open)}<span class="wd-ico">${open ? map.icon : '🔒'}</span></div>
      <div class="dg-body"><b class="dg-name">${escapeHtml(map.name)}</b><span class="dg-where">Map ${dd.mapNumber}${parent ? ' · ' + escapeHtml(parent.name) : ''}</span>
        ${open ? `<div class="dg-floor"><span class="wc-bar"><span style="width:${f.total ? Math.round(100 * f.done / f.total) : 0}%"></span></span><span><b>Floor ${Math.min(f.total, f.done + 1)}</b> / ${f.total}${best ? ` · best: floor ${best}` : ''}</span></div>
          <div class="dg-acts"><button type="button" class="btn primary" data-dungeon-go="${map.id}">${preview ? '🛠️ Open (admin)' : s.n > 0 ? (run ? '🗝️ Keep climbing' : '🗝️ Enter') : '🗺️ Look at the map'}</button>${dungeonSweepBtnHTML(map)  }${run ? `<span class="dg-run">${f.done} cleared this climb</span>` : ''}</div>
          ${s.n > 0 ? '' : `<p class="dg-sub dg-nokeys" role="note">🗝️ ${escapeHtml(dungeonNoKeysText())  }</p>`}`
        : `<p class="dg-sub">🔒 ${map.entry && map.entry.after ? 'Clear' : 'Reach'  } ${parent ? escapeHtml(parent.name) : 'its map'} to open it.</p>`}</div></div>`;
  }).join('');
  const daily = dailyDungeonsOpen();
  body.innerHTML = `<div class="panel dungeons-panel">
    <div class="dg-head"><h2>🗝️ ${escapeHtml(dungeonTabLabel(progress))  }</h2><p class="panel-sub">${escapeHtml(daily ? TX('ui.dungeons-sub') : TX('ui.coop2-tab-sub'))  }</p></div>
    ${daily ? `<div class="dg-tickets" title="${escapeAttr(dungeonKeyRuleText())}">
      <span class="dg-tix" role="img" aria-label="${s.n}/${dungeonKeyCap()} 🗝️">${Array.from({length: Math.max(dungeonKeyCap(), s.n)}, (_, i)=> `<i class="${i < s.n ? 'on' : ''}">🗝️</i>`).join('')}</span>
      <span>${escapeHtml(TX('ui.dungeon-keys-row', {h}))}</span></div>` : ''}
    <div class="dg-list">${daily ? cards : ''}${groupDungeonCardsHTML()  }</div>
    ${towerCardHTML(progress)}
  </div>`;
  body.querySelectorAll('[data-dungeon-go]').forEach(b=> b.addEventListener('click', ()=>{
    conquestWorldView = false; conquestSelectedMap = b.dataset.dungeonGo; conquestSelectedNodeKey = null; playSubTab = 'conquest'; renderPlay(); }));
  body.querySelectorAll('[data-dungeon-sweep]').forEach(b=> b.addEventListener('click', e=>{ e.stopPropagation();
    const map = CONQUEST_MAPS.find(x=> x.id === b.dataset.dungeonSweep), node = dungeonSweepNode(map); if(!node) return;
    if(!isPremiumPlayer()) return dungeonSweepLocked(b);
    if(b.dataset.nokeys || dungeonTicketsLeft() <= 0) return dungeonNoKeys(b);
    openSweepMenu(b, map, node, nodeEnergyCost(map, node) || 1, body, {noIdle:true, after: ()=> renderDungeonsSubTab(body)}); }));
  body.querySelectorAll('[data-tower-replay]').forEach(b=> b.addEventListener('click', ()=>{
    const sel = body.querySelector('[data-tower-floor]'), map = CONQUEST_MAPS.find(m=> m.id === 'tw'); if(!map) return;
    const node = map.nodes[Math.max(0, Math.min(map.nodes.length - 1, (parseInt(sel && sel.value, 10) || map.nodes.length) - 1))];
    conquestWorldView = false; conquestSelectedMap = 'tw'; conquestSelectedNodeKey = node ? node.key : null; playSubTab = 'conquest'; renderPlay(); }));
}
function towerCardHTML(progress){
  const map = CONQUEST_MAPS.find(m=> m.id === 'tw'); if(!map) return '';
  const admin = typeof adminModeEnabled !== 'undefined' && adminModeEnabled, unlocked = isMapUnlocked(map, progress), open = unlocked || admin, f = dungeonFloorProgress(map, progress);
  const next = map.nodes[Math.min(map.nodes.length - 1, f.done)], br = next ? enemyDeckLevel(next) : 0;
  const summit = unlocked && f.total > 0 && f.done >= f.total;
  const climb = summit
    ? `<div class="dg-floor dg-summit"><span class="wc-bar"><span style="width:100%"></span></span><span>🏔️ <b>Summit</b> · all ${f.total} floors</span></div>
          <p class="dg-sub dg-summit-line">You stand atop ${escapeHtml(map.name)}. Nobody had seen the top until you did. The wind up here smells of every creature that ever tried.</p>
          <p class="dg-sub dg-tower-free">${escapeHtml(TX('ui.tower-summit-free'))  }</p>
          <div class="dg-acts"><label class="dg-floor-pick">Floor <select data-tower-floor aria-label="Floor to fight again">${map.nodes.map((n, i)=> `<option value="${i + 1}"${i === map.nodes.length - 1 ? ' selected' : ''}>${i + 1}${n.kind === 'boss' ? ' 👑' : ''}</option>`).join('')}</select></label>
            <button type="button" class="btn primary" data-tower-replay title="${escapeAttr(TX('ui.tower-cost-free'))}">🔁 Fight it again</button><span class="dg-tower-cost is-free">${escapeHtml(TX('ui.tower-free-tag'))}</span></div>`
    : `<div class="dg-floor"><span class="wc-bar"><span style="width:${Math.round(100 * f.done / f.total)}%"></span></span><span><b>Floor ${Math.min(f.total, f.done + 1)}</b> / ${f.total} · ⚔ ${br}</span></div>
          <div class="dg-acts"><button type="button" class="btn primary" data-dungeon-go="tw">${unlocked ? (f.done ? '▶ Keep climbing' : '🗼 Enter') : '🛠️ Open (admin)'}</button>${next ? `<span class="dg-tower-cost">${escapeHtml(TX('ui.tower-cost-refund', {n: nodeEnergyCost(map, next) || 1}))}</span>` : ''  }</div>`;
  return `<div class="dg-list"><div class="dg-card dg-tower ${open ? '' : 'is-locked'}">${!unlocked && admin ? '<span class="dg-admin-tag" title="Players open it by clearing Map 20">🛠️ Admin preview</span>' : ''}<div class="dg-diamond map-theme-tw">${compassDiamondSVG('dg-tw', !open)}<span class="wd-ico">${open ? map.icon : '🔒'}</span></div>
      <div class="dg-body"><b class="dg-name">${escapeHtml(map.name)}</b><span class="dg-where">Map 20 · The Sundered Peak</span>
        <p class="dg-sub dg-tower-rule">${escapeHtml(TX('ui.tower-rule'))  }</p>
        ${open ? climb
        : `<p class="dg-sub">🔒 Clear the Sundered Peak (Map 20) to open it.</p>`}</div></div></div>`;
}
function conquestPanTo(mapId, body, progress){
  const target = CONQUEST_MAPS.find(m=> m.id===mapId);
  if(!target || !isMapUnlocked(target, progress || loadConquestProgress())) return;
  if(mapId===conquestSelectedMap && !conquestPanTarget){ const c = document.getElementById('conquestMain'); if(c) c.scrollTo({top:0, behavior:'smooth'}); return; }
  if(mapId===conquestPanTarget) return;
  abandonMapLayoutEdit();
  const tok = ++conquestPanToken; conquestPanTarget = mapId;
  const from = CONQUEST_MAPS.findIndex(m=> m.id===conquestSelectedMap), to = CONQUEST_MAPS.indexOf(target);
  const dir = to > from ? 'right' : 'left';
  const mainEl = document.getElementById('conquestMain');
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const outMs = 110;
  const go = ()=>{ if(tok !== conquestPanToken) return; conquestPanTarget = null;
    conquestSelectedMap = mapId; conquestSelectedNodeKey = null; conquestPanDir = null; conquestPanAnim = reduce ? null : {dir, ms:170}; renderConquestSubTab(body); };
  if(mainEl && !reduce && mainEl.animate){
    const sx = dir==='right' ? -18 : 18;
    try{ mainEl.getAnimations().forEach(a=> a.cancel()); }catch(e){}
    mainEl.animate([{transform:'none', opacity:1}, {transform:`translateX(${sx}px)`, opacity:0}], {duration:outMs, easing:'ease-in', fill:'forwards'});
    setTimeout(go, outMs);
  } else go();
}
function teachingCardPick(){
  if(typeof PLAIN_REWARDS_UPTO_MAP === 'number' && PLAIN_REWARDS_UPTO_MAP >= 1) return null;
  const f = loadDialogueFlags(), defs = getCardDefs(), fac = loadFactionChoice(), arch = fac === 'hummingbirds' ? 'Hummingbird' : fac === 'otters' ? 'Otter' : null;
  for(const k of TEACH_KEYS){
    if(f['teach:' + k]) continue;
    if(skillHiddenNow(k)) continue;
    const ok = id=>{ const d = defs[id]; return d && d.effects && d.effects[k] != null && !d.token && !d.test && !isEquipmentDef(d) && !d.hidden && !d.tutorial && !(d.cost > 0) && !isUnattainable(d) && ['common','starter','basic'].includes(d.rarity || 'common') && (d.attack||0) + (d.health||0) <= 9 && !(myDeckCounts[id] > 0); };
    const pool = Object.keys(defs).filter(ok); if(!pool.length) continue;
    const mine = arch ? pool.filter(id=> (defs[id].archetypes||[]).includes(arch)) : [];
    const from0 = mine.length ? mine : pool;
    let better = []; try{ better = from0.filter(id=> weakestDeckCard(id)); }catch(e){}
    const from = better.length ? better : from0; return from[Math.floor(Math.random() * from.length)];
  }
  return null;
}
function starterDeckCardIds(){
  const cfg = (typeof tutorialCfg !== 'undefined' && tutorialCfg) || STARTER_CFG_DEFAULT, out = new Set();
  ['starterShared', 'starterOtters', 'starterHummingbirds', 'starterBoth', 'starterFiller'].forEach(k=> Object.keys(cfg[k] || STARTER_CFG_DEFAULT[k] || {}).forEach(id=> out.add(id)));
  return out;
}
function cardSkillCount(d){ const e = (d && d.effects) || {}; return Object.keys(e).filter(k=> e[k] != null && e[k] !== false && e[k] !== 0 && e[k] !== '').length; }
function noteGainedForSwap(id, source){
  try{
    if(SWAP_SKIP_SOURCES.has(source) || adminModeEnabled) return;
    if(swapOffersShown() >= SWAP_OFFERS_MAX || !swapTutorialDone()) return;
    if(!dominatedDeckCard(id)) return;
    queueDeckSwap({id, natural:true, strict:true});
  }catch(e){}
}
function mapBossBusy(){ try{ return !!(s1lBusy() || document.querySelector('.fxf-lvlh, .fxf-lvl')); }catch(e){ return false; } }
function loadRaidAttempts(){ try{ return JSON.parse(localStorage.getItem(RAID_ATTEMPTS_KEY)||'[]') || []; }catch(e){ return []; } }
function currentOfflineRaid(){
  if(!Ghosts) return null;
  const now = Date.now();
  const boss = Ghosts.featuredRaidBoss(RAID_BOSSES, now);
  if(!boss) return null;
  const cycle = Ghosts.raidCycle(now);
  const liveKey = boss.id+':'+cycle;
  liveRefreshRaid(boss.id, cycle).then(changed=>{ if(changed && playSubTab==='raid' && !matchState && document.querySelector('.offline-raid-panel')) renderRaidSubTab(document.getElementById('playSubBody')); });
  const liveRows = (LiveData.raid[liveKey] && LiveData.raid[liveKey].rows) || [];
  const attempts = liveRows.concat(loadRaidAttempts().filter(a=> !a.pushed));
  const key = boss.id + ':' + cycle + ':' + attempts.length;
  if(_raidStateCache && _raidStateCache.key===key) return _raidStateCache.state;
  const engineApi = {makeSimEngine};
  const state = Ghosts.raidState(engineApi, getCardDefs(), boss, attempts, now);
  _raidStateCache = {key, state};
  return state;
}
function raidEditScaled(e, d){ try{ return RaidM && RaidM.migrateRaidScale ? RaidM.migrateRaidScale(e, d) : e; }catch(err){ return e; } }
function applyCloudRaidDef(id, r){
  if(r.deleted || !r.data || !r.data.def) delete raidDefEdits[id]; else raidDefEdits[id] = r.data.def;
  try{ localStorage.setItem(RAID_DEFS_KEY, JSON.stringify(raidDefEdits)); }catch(e){}
  try{ if(playSubTab==='raid' && document.getElementById('playSubBody') && !matchState) renderRaidSubTab(document.getElementById('playSubBody')); }catch(e){}
}
function saveRaidPartAttempts(l){ try{ localStorage.setItem(RAID_PART_ATTEMPTS_KEY, JSON.stringify(l.slice(-500))); }catch(e){} }
function net1RaidMerge(held, got){
  const seen = new Set(), out = [];
  (held || []).forEach(r=>{ if(r && r.sid && !seen.has(r.sid)){ seen.add(r.sid); out.push(r); } });
  (got || []).forEach(r=>{ if(r && r.sid && !seen.has(r.sid)){ seen.add(r.sid); out.push(r); } });
  return out.sort((a, b)=> (a.at - b.at) || (a.sid < b.sid ? -1 : a.sid > b.sid ? 1 : 0));
}
function raidStageOpts(extra){ return Object.assign({fieldRules: raidStageFieldRules, fieldName: raidStageFieldName}, extra || {}); }
function raidHubHTML(){
  const live = liveRaidDefs(), tickets = currentRaidPoints(), next = msUntilNextRaidPointTick();
  live.forEach(def=>{ const c = RaidM.cycleOf(Date.now()); Promise.all([liveRefreshRaidParts(def.id, c), raidLastCycle(def, c)]).then(x=> x.some(Boolean)).then(ch=>{ if(ch && playSubTab==='raid' && !matchState && document.querySelector('.raid-hub')) renderRaidSubTab(document.getElementById('playSubBody')); }).catch(()=>{}); });
  const claims = live.map(def=> ({def, list: raidClaimsFor(def)})).filter(x=> x.list.length);
  return `<div class="raid-hub">
    <div class="rh-head"><h2>🐙 ${escapeHtml(TX('ui.raid-hub-title'))}</h2>${raidTicketChipHTML(tickets, next)}</div>
    ${tickets <= 0 ? `<p class="r3-hint r3-no-tickets" role="status">${escapeHtml(raidNoTicketsText())}</p>` : ''}
    ${raidTicketsHeld()   ? `<p class="r3-hint rk-use-row">${raidTicketUseBtnHTML()}</p>` : ''  }
    ${adminModeEnabled ? adminRaidTicketsHTML('hub') : ''  }
    ${claims.map(x=> `<div class="rh-claims"><b>${escapeHtml(x.def.name || x.def.id)}</b>${x.list.map((c, i)=> raidClaimRowHTML(c, i, x.def.id)).join('')}</div>`).join('')}
    <div class="rh-list">${live.map(raidHubCardHTML).join('')}</div>
  </div>`;
}
function guildScaledBramble(hp, stagePct){
  let g = 0; try{ g = guildBrambleHpPct(); }catch(e){ g = 0; }
  return (typeof BramblewoodGuild !== 'undefined') ? BramblewoodGuild.scaleBramble(hp, stagePct, g) : RaidM.scaleCastle(hp, stagePct);
}
function raidLeaderCapOf(def){ const n = Math.round(Number(def && def.leaderCostCap) || 0); return n > 0 ? n : 0; }
function raidCardBR(id, defs){ const k = String(id).split('~')[0], d = defs[id] || defs[k]; if(!d) return 0;
  const base = CARD_DEFS_BASELINE[k] || defs[k] || d; return ratingWeightOf(d) * ratingLevelFactor(cardBaseLevel(base)); }
function raidAllyBR(a){ const defs = getCardDefs(); let t = 0;
  (Array.isArray(a.deck) ? a.deck : Object.keys(a.deck || {}).flatMap(id=> Array(Math.max(0, a.deck[id]|0)).fill(id))).forEach(id=>{ t += raidCardBR(id, defs); });
  if(a.leaderId && defs[a.leaderId]) t += 2 * raidCardBR(a.leaderId, defs);
  return Math.max(0, Math.round(t)); }
function raidAllyLeaderOf(a){
  const defs = getCardDefs(); if(a.leaderId && defs[a.leaderId]) return a.leaderId;
  const cands = [...new Set(a.deck||[])].filter(id=> defs[id] && canLeadDef(defs[id])).sort((x, y)=> RARITY_TIER_BANDS.indexOf(defs[y].rarity||'common') - RARITY_TIER_BANDS.indexOf(defs[x].rarity||'common'));
  if(cands.length){ const id = cands[0]; const k = a.deck.indexOf(id); if(k >= 0) a.deck.splice(k, 1); return id; }
  const heroics = Object.keys(defs).filter(id=> defs[id].rarity === 'heroic' && !defs[id].test && !defs[id].token); return heroics.length ? heroics[(a.row * 7 + (a.name||'').length) % heroics.length] : null;
}
function raidBrambleAbilityLines(attacks){
  return (attacks || []).map(a=>{ const v = {name: a.name || (a.pattern === 'frontRow' ? 'Tail Sweep' : 'Tentacle Smack'), every: Math.max(1, a.every || 1), dmg: raidAtkDmgText(a)};
    return a.pattern === 'column' ? TX('ui.u3-smack-desc', {name: v.name, every: v.every, dmg: v.dmg}) : a.pattern === 'frontRow' ? TX('ui.u3-sweep-desc', {name: v.name, every: v.every, dmg: v.dmg}) : a.pattern === 'single' ? TX('ui.eq2-strike-desc', {name: v.name, every: v.every, dmg: v.dmg})   : ''; }).filter(Boolean);
}
function raidLowFx(){ return reducedMotion() || !fxAtLeast('low'); }
function raidStrikeBeatMs(){ return Math.max(18, Math.round((raidLowFx() ? 420 : 900) / raidSpeedOf())); }
function raidDeathBeatMs(){ return Math.max(18, Math.round((raidLowFx() ? 300 : 560) / raidSpeedOf())); }
function raidStaggerNext(ev, nx, over){
  if(!raidStrikeEv(ev) || !raidStrikeEv(nx) || raidStrikerOf(ev) === raidStrikerOf(nx)) return 0;
  if(over && (ev.type === 'hitHQ' || ev.field === 'volleyCastle')) return 0;
  return raidStaggerMs();
}
function raidReplayReserveEnd(m){
  if(!m) return; m.replayReserve = null;
  (m._replayResUids || []).forEach(u=>{ if(m.replayCards) delete m.replayCards[u]; }); m._replayResUids = [];
}
function raidFieldRulesOf(def, part){
  const r = Object.assign({}, (def && def.fieldRules) || {}, (part && part.fieldRules) || {});
  Object.keys(r).forEach(k=>{ if(r[k] === false || r[k] == null) delete r[k]; });
  return r;
}
function raidSmackRoll(m, round, i, salt){
  const s = ((Number(m && m.raidSeed) >>> 0) ^ Math.imul((round|0) + 1, 0x9E3779B1) ^ Math.imul((i|0) + 1, 0x85EBCA77) ^ Math.imul(salt|0, 0xC2B2AE3D)) >>> 0;
  return seededRng(s)();
}
function raidSmackBack(m, round, i){ return raidSmackRoll(m, round, i, 0) < RAID_SMACK_BACK_CHANCE; }
function raidTelegraph(m){ const out = {cols:[], rows:[]}; if(m && m.raidPending) Object.values(m.raidPending).forEach(p=>{ if(!p) return;
  if(p.kind === 'row' && p.row != null) out.rows.push(p.row); else if(p.kind === 'column' && p.col != null) out.cols.push(p.col); }); return out; }
function raidFightRank(m){
  if(!m || !m.players || m.endReason === 'forfeit') return null;
  const hq = m.players[1].hq; if(!(hq.hp > 0)) return null;
  const base = rankForHqFraction(hq.maxHp > 0 ? Math.max(0, hq.hp) / hq.maxHp : 0);
  if(base !== 'S' || hq.hp < hq.maxHp) return base;
  let lost = 0; Object.values(m.stats || {}).forEach(st=>{ if(st && st.side === 'A') lost += (st.deaths || 0); });
  return lost === 0 ? 'SSS' : 'SS';
}
function basicCardIds(faction){
  const defs = getCardDefs();
  return Object.keys(defs).filter(id => defs[id].basic && (defs[id].basicSet || defs[id].faction)===faction).sort();
}
function buildFactionStarterDeck(pick){
  return starterDeckParts(pick).all;
}
function starterDeckParts(pick){
  const defs = getCardDefs(), cfg = (typeof tutorialCfg!=='undefined' && tutorialCfg) || STARTER_CFG_DEFAULT;
  const side = pick==='otters' ? cfg.starterOtters : pick==='hummingbirds' ? cfg.starterHummingbirds : cfg.starterBoth;
  const other = pick==='otters' ? 'hummingbirds' : pick==='hummingbirds' ? 'otters' : null;
  const ids = [], seen = new Set(), take = id=>{ if(!defs[id] || seen.has(id) || defs[id].token) return; if(other && defs[id].faction === other) return; seen.add(id); ids.push(id); };
  const FILLER_OUT = new Set(['sparrow-chick']);
  const filler = Object.keys(cfg.starterFiller || STARTER_CFG_DEFAULT.starterFiller || {}).filter(id=> ((cfg.starterFiller || STARTER_CFG_DEFAULT.starterFiller)[id]|0) > 0 && !FILLER_OUT.has(id) && defs[id] && !defs[id].token && !(other && defs[id].faction === other));
  [side || {}, cfg.starterShared || STARTER_CFG_DEFAULT.starterShared].forEach(list=> Object.keys(list).forEach(id=>{ if((list[id]|0) > 0 && !FILLER_OUT.has(id)) take(id); }));
  const keepWeak = filler.filter(id=> !seen.has(id));
  starterTopUpList(cfg).forEach(id=>{ if(!keepWeak.includes(id) && !FILLER_OUT.has(id)) take(id); });
  const target = starterDeckTarget(pick);
  const shown = {}, hidden = {}, all = {};
  ids.slice(0, Math.max(STARTER_SHOWN, target - keepWeak.length)).concat(keepWeak).slice(0, target).forEach((id, i)=>{ (i < STARTER_SHOWN ? shown : hidden)[id] = 1; all[id] = 1; });
  return {shown, hidden, all};
}
function tutorialRewards2(pick, forGrant){ if(TUTORIAL_FACTION_REWARDS) return tutorialFactionRewards(2, forGrant);
  const r = tutorialRewards2Cfg(); return (r[pick] || r.both || []).filter(id=> getCardDefs()[id]); }
function tutorialStagePlayerDeck(stage, pick, arrangedIds){
  const wait0 = tutorialBasicsByWait(pick, 0), wait1 = tutorialBasicsByWait(pick, 1);
  if(stage===3){
    const ids = (arrangedIds && arrangedIds.length) ? arrangedIds : tutorialCuratedPool(pick).slice(0,6);
    return countsFromIds(ids, 2);
  }
  if(stage===2 || stage===4) return countsFromIds(wait1, 2);
  if(stage===5){
    const ids = TUTORIAL_COST1_IDS[pick] || TUTORIAL_COST1_IDS.otters;
    const c = countsFromIds(ids, pick==='hummingbirds' ? 4 : 3);
    wait0.slice(0,2).forEach(id=> c[id]=(c[id]||0)+1);
    return c;
  }
  if(stage===6){
    const ids = TUTORIAL_COMBO_IDS[pick] || TUTORIAL_COMBO_IDS.otters;
    const c = countsFromIds(ids, pick==='hummingbirds' ? 4 : 3);
    if(pick==='hummingbirds') (TUTORIAL_WAIT_CONTRAST_IDS.hummingbirds||[]).forEach(id=> c[id]=3);
    return c;
  }
  return countsFromIds(wait0, 2);
}
function popTutorialRewardStep(open, onFail){
  tutorialRewardPopPending = true;
  const go = ()=>{ tutorialRewardPopPending = false; try{ open(); }catch(e){ console.error('[Bramblewood] tutorial reward window', e); if(onFail) try{ onFail(); }catch(_){} } };
  setTimeout(go, reducedMotion() ? 150 : 750);
}
function tutRewardClose(ov, done){
  let fin = false; const end = ()=>{ if(fin) return; fin = true; ov.remove(); done && done(); };
  if(reducedMotion() || !ov.isConnected){ end(); return; }
  ov.classList.remove('is-popping'); ov.classList.add('is-closing');
  ov.addEventListener('animationend', e=>{ if(e.target === ov) end(); });
  setTimeout(end, 400);
}
function claimTutorialWin(pick){
  if(matchState && matchState.adminTest){ showToast(TX('toast.tutorial-test-finished-nothing-was-granted'), 'ok'); return false; }
  const firstTime = !loadTutorialDone();
  if(firstTime){
    const won = grantTutorialSeriesRewards(pick);
    const deck = buildFactionStarterDeck(pick); won.forEach(id=> deck[id] = (deck[id]||0) + 1);
    tutorialStarterCopiesLevel0(deck);
    myDeckCounts = deck; saveMyDeck(); saveTutorialDone();
    noteTutorialProgress({level:4, doneAt:Date.now()});
  }
  return firstTime;
}
function saveEggChoiceQueue(q){ try{ localStorage.setItem(EGG_CHOICE_KEY, JSON.stringify(q.slice(-20))); }catch(e){} }
function hatchEggCopy(id, uid, pick){
  const d = copyBaseDef(id) || getCardDefs()[id]; const pool = eggHatchPool(d); if(!pool.length) return null;
  const a = myCardCopies[id] || [], i = a.findIndex(c=> c && c.uid === uid); if(i < 0) return null;
  const into = pool[Math.floor((pick != null ? pick : Math.random()) * pool.length)] || pool[0], lv = copyLevel(id, a[i]);
  a.splice(i, 1); syncBestLevel(id); saveCardCopies();
  grantCardCopy(into.id);
  if(!myUnlockedCardIds.has(into.id)){ myUnlockedCardIds.add(into.id); try{ saveUnlockedCardIds(); }catch(e){} }
  try{ noteSighted([into.id]); }catch(e){}
  try{ if(copyModelOn()){ const b = myCardCopies[into.id] || [], nc = b[b.length - 1];
    if(nc){ nc.level = lv; nc.hatchedFrom = id; if(lv < cardBaseLevel(copyBaseDef(into.id))){ nc.hatch = 1; tutorialHatchlingIfAllZero(into.id); } else delete nc.hatch; syncBestLevel(into.id); saveCardCopies(); saveCardLevels(); } } }catch(e){}
  try{ invalidateCardDefs(); }catch(e){}
  return into;
}
function tutorialWinLossSubtitleHTML(m){
  const stage = m.tutorialStage || 1;
  const meta = TUTORIAL_STAGE_META[stage] || TUTORIAL_STAGE_META[1];
  if(m.winner!==1) return `<p class="splash-sub">${TX('results.you-lost-this-one-nothing-is', {v1: stage >= 2 ? ' (part 2)' : ''})}</p>`;
  if(stage === 1) return `<p class="splash-sub">${loadTutorialDone() ? TX('results.nicely-done') : TX('results.your-first-deck-is-waiting-part')}</p>`;
  if(m.winner===1 && stage>=TUTORIAL_STAGE_COUNT){
    const defs = getCardDefs();
    const pick = m.tutorialFaction || loadFactionChoice() || 'both';
    const rewardIds = [];
    if(pick==='otters' || pick==='both') rewardIds.push('river-warden');
    if(pick==='hummingbirds' || pick==='both') rewardIds.push('sunspire-envoy');
    rewardIds.push('rabbit-kit');
    if(loadTutorial2Done() && !m.tutorialFirstPart2) return `<p class="splash-sub">${TX('results.nicely-done-that-was-a-replay')}</p>`;
    return `<p class="splash-sub">${TX('results.that-s-everything-the-training-wheels')}</p>`;
  }
  return `<p class="splash-sub">${meta.title} — ${meta.teaches}${m.winner===1?'':`. ${meta.lesson}`}</p>`;
}
function gladiatorPower(d){ return (d.attack||0) + (d.health||0); }
function fightRewardBegin(m, isFirstClear){
  m.fightFirstClear = !!isFirstClear;
  if(!m.fightSession || !sbClient || !isSignedIn() || fightRewardServerMissing){ m.fightReward = null; return; }
  m.fightReward = {local:{}, settled:false};
  setTimeout(()=>{ try{ fightRewardPayLocal(m); }catch(e){} }, 10000);
}
function fightGrant(m, kind, amount){
  if(!(amount > 0)) return;
  if(m && m.fightReward && !m.fightReward.settled){ m.fightReward.local[kind] = (m.fightReward.local[kind]||0) + amount; fightPayNote(m); return; }
  grantCurrency(kind, amount);
}
async function settleFightReward(m){
  const fr = m.fightReward; if(!fr || fr.settled) return;
  if(fr.noted && !fightPayRead()[m.fightSession]){ fr.settled = true; return; }
  let res = null; fr.asked = true;
  try{
    const { data, error } = await walletBooked(()=> sbClient.rpc('claim_fight_reward', {p_session: m.fightSession}), fightPaid);
    if(error && !error.code) throw error;
    if(error){ if(rpcMissing(error)) fightRewardServerMissing = true; }
    else res = data;
  }catch(e){ if(!fr.noted){ fr.asked = false; fightRewardPayLocal(m); return; }
    fightPayOwn.delete(m.fightSession); setTimeout(fightPayResume, 30000); return; }
  fr.asked = false;
  if(!res || !res.decided){ fightRewardPayLocal(m); return; }
  fr.settled = true; fr.by = 'server'; fr.server = res; fightPayTake(m.fightSession);
  const paid = {gold: res.paid ? Number(res.gold)||0 : 0, gems: res.paid ? Number(res.gems)||0 : 0, dust: res.paid ? Number(res.dust)||0 : 0, metal: res.paid ? Number(res.metal)||0 : 0};
  const loc = fr.local, differs = ['gold','gems','dust','metal'].some(k=> (loc[k]||0) !== paid[k]);
  if(differs){
    if(m.conquestRewardEarned){ m.conquestRewardEarned.gold = paid.gold; m.conquestRewardEarned.dust = paid.dust; }
    m.conquestGemsEarned = paid.gems || 0; m.conquestMetalEarned = paid.metal || 0;
    const parts = ['gold','gems','dust','metal'].filter(k=> paid[k] > 0).map(k=> `${(CURRENCY_META[k]||{}).glyph||''} ${paid[k]}`);
    try{ showToast(parts.length ? TX('toast.reward-paid', {v1: parts.join(' · ')}) : TX('toast.no-currency-reward-for-this-win'), 'ok'); }catch(e){}
  }
}
function dungeonWaves(node){
  const d = dungeonConfig(node), R = d.rounds, out = [];
  for(let i = 0; i < R; i++){
    const last = i === R - 1, t = R > 2 ? i/(R - 2) : 0;
    const frac = last ? 1 : (d.hpFrom + (d.hpTo - d.hpFrom)*Math.min(1, t))/100;
    out.push({hp: Math.max(1, Math.round(d.full*frac)), shield: i === 0 ? (d.shieldFirst||0) : last ? (d.shieldLast||0) : 0});
  }
  return out;
}
function bosslvl1StepDust(L){ const U = UPGRADE_COSTS; return L <= 0 ? U.materiaUnit.dust / U.moteDivisor : (U.forgeStepDust[Math.min(9, L)] || 0); }
function levelledEnemyDeck(node, deck){
  if(typeof fitEnemyDeckRankCaps === 'function') deck = fitEnemyDeckRankCaps(node, deck);
  const road =roadEnemyLevelExact(node), set = (node && node.cardLevels) || {};
  const early = nodeEnemyLevelOverride(node) == null ? earlyEnemyLevel(node) : null;
  const lv = Object.assign({}, road || early != null ? Object.fromEntries(Object.keys(deck||{}).map(id=> [id, road])) : {}, set);
  if(!Object.keys(lv).length || !deck) return deck;
  const out = {}, base = Object.assign({}, CARD_DEFS_BASELINE, liveCards);
  const boss = bosslvl1Boss(node);
  const parts = []; { const mixed = {}; Object.keys(deck).forEach(id=>{ if(set[id] != null && set[id] !== '') parts.push([id, deck[id], set[id]]); else if(boss && boss.ids.includes(id)) levelMixDeck({[id]: deck[id]}, boss.level).forEach(p=> parts.push(p)); else mixed[id] = deck[id]; });
    if(road || early != null) levelMixDeck(mixed, road).forEach(p=> parts.push(p)); else Object.entries(mixed).forEach(([id, n])=> parts.push([id, n, null])); }
  parts.forEach(([id, n, L])=>{
    const b = base[id];
    if(L == null || L === '' || !b || (b.attack==null && b.health==null)){ out[id] = (out[id]||0) + n; return; }
    const lvl = Math.max(0, Math.min((node && node.levelCap) || LIMIT_BREAK_LEVEL, Math.round(Number(L)||0))), did = id + '@lv' + lvl;
    const st = statsBeyondLevel(b, early != null ? lvl : Math.max(cardBaseLevel(b), lvl));
    matchDefsOverlay[did] = Object.assign({}, b, {id: did, derivedFrom: id, attack: st.attack, health: st.health, level: lvl, baseLevel: cardBaseLevel(b), locked: false});
    if(b.levelSkills || b.levelBonus || lvl < 1) matchDefsOverlay[did].effects = effectsAtLevel(b, lvl, b.levelSkills ? null : matchDefsOverlay[did].effects);
    out[did] = (out[did]||0) + n;
  });
  invalidateCardDefs();
  return out;
}
function expQuestSay(){ if(!(matchState && !matchState.over)) expQuestMet.splice(0).forEach(x=> showToast(TX('ui.exl-q-met', {name: expQuestName(x)}), 'good')); }
function expQuestAdd(add){ const P = typeof BramblewoodExProgress !== 'undefined' ? BramblewoodExProgress : null; if(!P) return; let raw = null; try{ raw = localStorage.getItem(P.KEY); }catch(e){}
  const p = P.parse(raw), met = P.questAdd(p, dungeonDayIndex(), add); if(raw == null) P.catchUp(p, expeditionLoad().meta); try{ localStorage.setItem(P.KEY, JSON.stringify(p)); }catch(e){} expQuestMet.push(...met); expQuestSay(); }
function expeditionV4Setup(run){
  const R = BramblewoodRogue, p = run.pending; if(!p || p.k !== 'fight' || !p.foe) return null;
  matchDefsOverlay = {}; matchLeaderGrantMap = null; const ov = matchDefsOverlay, me = expV4Side(run, run.round), fmA = R.fightMods(me), A = expV4Deck(me, '', ov), boss = p.kind === 'boss';
  let B, foe = null, fmB = {arm: 0, sh: 0, lumber: 0, draw: 0, foeHp: 0, foeHand: 0, hp: 0}, rules, mode = CONQUEST_DEFAULT_MODE, hqB = {}, node = null, mapId = null, cpu = EXP_CPU;
  if(boss){ const m = CONQUEST_MAPS.find(x=> x.id === p.foe.id); node = m && (m.nodes || []).find(n=> n.key === p.foe.node); if(!node) return null;
    mapId = m.id; NODE_MAP_HINT.set(node, m.id); matchLeaderGrantMap = prepareLeaderGrants(node); const s = {2: {hq: {}}}; applySkirmishSetup(s, node); hqB = s[2].hq;
    invalidateCardDefs(); const lead = id=> expV4Deck(expV4Side({leader: (getCardDefs()[id] || {}).derivedFrom || id}), '~boss', ov).leader || id;
    B = {deck: expV4Deck(expV4Side({army: node.deck || {}}), '~boss', ov).deck, leader: null, reserve: (s[2].reserveLeaders || []).map(lead), openingExtra: s[2].openingExtra};
    rules = expV4Rules(fightRules(m.id, node), me, null); if(node.battleMode && node.battleMode !== 'gladiator') mode = node.battleMode; }
  else { foe = expV4Side(p.foe, run.round); fmB = R.fightMods(foe); const d = expV4Deck(foe, '~fo', ov); B = {deck: d.deck, leader: d.leader, reserve: d.leader ? [d.leader] : null};
    const m = mainConquestMaps()[p.map]; mapId = m ? m.id : null; node = m && (m.nodes || []).find(n=> n.kind === 'skirmish') || null;
    rules = expV4Rules(m ? fightRules(m.id, {key: 'expedition', kind: 'skirmish'}) : {}, me, foe); }
  invalidateCardDefs();
  const hpOf = (fm, other)=> Math.max(1, Math.round((p.hp + (fm.hp || 0)) * (1 - Math.min(R.EX.FOE_HP_CAP, other.foeHp || 0) / 100)));
  const castle = hp=> Object.assign({}, CHARACTER_DEFS.castle || {id: 'castle', name: 'Bramble'}, {health: hp, effects: {}});
  return {A, B, fmA, fmB, me, foe, rules, mode, hqB, node, mapId, boss, cpu, hpA: hpOf(fmA, fmB), hpB: boss ? hpOf(fmB, fmA) : R.aidIn(p.foe, false, hpOf(fmB, fmA), ov[B.leader]), castle, kind: p.kind, first: R.coinOf(p),
    name: boss ? node.name : expFoeName(p.foe), seed: ((p.seed >>> 0) ^ hashStr(String(boss ? 'boss' : p.foe.owner || 'foe'))) >>> 0};
}
function expeditionWatch(m){ const eng = m && m.engine; if(!eng || !m.rogue || eng._exWatch) return; eng._exWatch = true; m.rogue.dl = Array.isArray(m.rogue.dl) ? m.rogue.dl : [];
  Object.keys(eng).forEach(k=>{ const f = eng[k]; if(typeof f !== 'function') return;
    eng[k] = function(){ const arrs = [], at = []; for(const a of arguments) if(Array.isArray(a)){ arrs.push(a); at.push(a.length); }
      const out = f.apply(this, arguments);
      arrs.forEach((a, i)=>{ for(let j = at[i]; j < a.length; j++){ const e = a[j]; if(e && e.type === 'death' && !e.revives && (e.side === 'A' || e.side === 'B')) m.rogue.dl.push([e.side, m.round | 0]); } });
      return out; }; }); }
function expeditionFacts(m){
  const ev = []; ((m.rogue && m.rogue.dl) || []).forEach(([side, r])=> ev.push({type: 'roundStart', round: r}, {type: 'death', side}));
  ev.push({type: 'roundStart', round: m.round | 0});
  Object.keys(m.stats || {}).forEach(k=>{ const s = m.stats[k]; if(s && s.side === 'A') for(let i = 0; i < (s.played | 0); i++) ev.push({type: 'play', side: 'A'}); });
  const P = m.players[1], alive = [...P.row.left, ...P.row.center, ...P.row.right].filter(c=> c && !c.gap && c.kind !== 'hq' && (c.hp == null || c.hp > 0)).length;
  return BramblewoodRogue.fightFacts(ev, 'A', {alive, hqLost: Math.max(0, P.hq.maxHp - Math.max(0, P.hq.hp))});
}
function peopleOfCard(d){
  const out = new Set();
  (d.archetypes||[]).forEach(a=>{ const p = PEOPLE_OF_ARCHETYPE[a]; if(p) out.add(p); });
  if(!out.size){ const hit = PEOPLE_NAME_HINTS.find(([, re])=> re.test(d.id||'')); if(hit) out.add(hit[0]); }
  return out;
}
function rv2IsCarried(e){ return /carried/i.test(String((e && e.why) || '')); }
function rv2TagsOf(e, baby, starter){
  const why = String((e && e.why) || ''), t = [];
  if(/skirmish reward|first-clear/i.test(why)) t.push(['skirmish', TX('ui.rv2-tag-skirmish'), '']);
  if(e && e.flag === 'unlikely') t.push(['unlikely', TX('ui.ui13-tag-unlikely'), String(e.flagWhy || '') || TX('ui.ui13-tip-unlikely')]);
  t.push(baby ? ['baby', TX('ui.ui13-tag-baby'), TX('ui.ui13-tip-baby')] : rv2IsCarried(e) ? ['carried', TX('ui.rv2-tag-carried'), ''] : ['unique', TX('ui.rv2-tag-unique'), '']);
  if(starter) t.push(['starter', TX('ui.ux8-tag-starter'), TX('ui.ux8-tip-starter')]);
  if(e.by === 'claude') t.push(['claude', TX('ui.rv2-tag-claude'), TX('ui.rv2-tip-claude')]);
  return t;
}
function lf2CutStatus(top, secKey, id){
  let ent; try{ ent = mpEntry(top); }catch(e){ return null; } if(!ent) return null;
  if(lf2ListOf(ent, secKey).includes(id)) return {k: 'listed'};
  if(secKey !== 'special' && ent.special.includes(id)) return {k: 'special'};
  const where = [], tops = new Set(Object.keys(((typeof MAP_POOLS_BASE !== 'undefined' && MAP_POOLS_BASE) || {}).maps || {}).concat(Object.keys(mapPoolEdits || {})));
  const nm = mid=>{ const m = mpMapById(mid); return m ? m.name : mid; };
  tops.forEach(t=>{ let e; try{ e = mpEntry(t); }catch(x){ return; } if(!e) return;
    if(e.cards.includes(id) || e.special.includes(id)) where.push(nm(t));
    Object.keys(e.submaps).forEach(s=>{ if((e.submaps[s] || []).includes(id)) where.push(nm(MP_EXTRA_LISTS[s] ? MP_EXTRA_LISTS[s].map : s)); }); });
  return {k: 'removed', where: [...new Set(where)]};
}
function lf2CutPillHTML(e, secKey){
  const st = lf2CutStatus(rvFlipTop, secKey, e.id); if(!st) return '';
  const extra = e.statusWhy ? ' ' + String(e.statusWhy) : '', css = (bg, fg)=> ` style="background:${bg};color:${fg};border-color:transparent;cursor:help"`;
  if(st.k === 'listed') return `<b class="rv2-pill is-lf2-listed"${css('#c0392b', '#fff')} title="${escapeAttr(TX('ui.lf2-listed-tip') + extra)}">⚠ ${escapeHtml(TX('ui.lf2-listed'))}</b>`;
  if(st.k === 'special') return `<b class="rv2-pill is-lf2-special"${css('#d9c27a', '#2a220b')} title="${escapeAttr(TX('ui.lf2-special-tip') + extra)}">${escapeHtml(TX('ui.lf2-special'))}</b>`;
  const tip = st.where.length ? TX('ui.lf2-removed-elsewhere-tip', {lists: st.where.join(', ')}) : TX('ui.lf2-removed-tip');
  return `<b class="rv2-pill is-lf2-removed"${css('#3f7d4e', '#fff')} title="${escapeAttr(tip + extra)}">✓ ${escapeHtml(TX('ui.lf2-removed'))}</b>`;
}
function ux8IsStarter(id, defs){ const d = (defs || getCardDefs())[id]; return !!d && d.rarity === 'starter' && cardBaseLevel(d) === 0; }
function rv1TileHTML(e, kind, defs, secKey){
  rvTileEntries.set(secKey + '|' + e.id + '|' + kind, e);
  const mark = kind === 'cut' ? '✂' : '';
  const btn = kind === 'chosen' ? [TX('ui.rv1-act-cut'), 'cut'] : [TX('ui.rv1-act-keep'), 'keep'];
  const dd = defs[e.id], pt = dd ? basicPackTierOf(dd) : 0;
  const baby = ui13IsBaby(e.id, defs), unlikely = e.flag === 'unlikely';
  const pills = (kind === 'cut' ? lf2CutPillHTML(e, secKey)   : '') + rv2TagsOf(e, baby, ux8IsStarter(e.id, defs)).map(([k, txt, tip])=> `<b class="rv2-pill is-${k}"${tip ? ` title="${escapeAttr(tip)}"` : ''}>${escapeHtml(txt)}</b>`).join('') + (pt && !(!adminModeEnabled && isCardHiddenForPlayer(dd)) ? `<b class="rv2-pill is-pack" title="${escapeAttr(packTierName(pt) || TX('ui.rw5-where-pack-later'))}">📦 ${escapeHtml(TX('ui.pk1-in-pack', {n: pt}))}</b>` : '');
  const fl = !!rvFlips[rvFlipTop + '|' + secKey + '|' + e.id];
  return `<span class="rv1-tile is-${kind}${fl ? ' is-flipped' : ''}${baby ? ' is-baby' : ''}${unlikely ? ' is-unlikely' : ''}" data-rv-id="${escapeAttr(e.id)}" data-rv-sec="${escapeAttr(secKey)}" data-rv-kind="${kind}" data-rv-carried="${rv2IsCarried(e) ? 1 : 0}" data-rv-baby="${baby ? 1 : 0}" data-rv-unlikely="${unlikely ? 1 : 0}">`
    + (mark ? `<i class="rv1-mark" aria-hidden="true">${mark}</i>` : '') + vis4MapCardTilesHTML([e.id], defs, {packs: true, large: true, power: true, why: e.why || ''})
    + `<span class="rv2-pills">${pills}</span>`
    + `<span class="ui13-acts"><button type="button" class="rv1-act" data-rv-act="${btn[1]}" aria-pressed="${fl ? 'true' : 'false'}" title="${escapeAttr(TX('ui.lf2-picks-note'))}" aria-label="${escapeAttr(TX('ui.lf2-picks-note'))}">${escapeHtml(fl ? TX('ui.rv1-undo') : btn[0])}</button></span></span>`;
}
function ui13EditFromGallery(ov, tile){
  if(!tile || !adminModeEnabled) return; const id = tile.dataset.rvId; if(!id) return;
  const box = ov.querySelector('.pk1-mc-modal'), keep = box ? box.scrollTop : 0;
  const order = [...new Set([...ov.querySelectorAll('.rv1-tile[data-rv-id]')].map(t=> t.dataset.rvId))];
  if(order.length > 1) ceNavSet(order, 'mapcards');
  const nav = ceNav;
  ceSavedIds = new Set();
  edOpenCardEditor(id, ov, ()=>{ const seen = [...new Set([id, ...(nav ? [...nav.visited] : []), ...ceSavedIds])]; seen.forEach(v=>{ ov.querySelectorAll('.rv1-tile[data-rv-id]').forEach(t=>{ if(t.dataset.rvId === v) try{ ui13RefreshTile(ov, t); }catch(e){} }); }); try{ ui37Notify(); }catch(e){}   ui32McRefreshSkills(ov);   if(box) box.scrollTop = keep; });
}
function ui19McSkillText(r){
  { const gk = typeof eng35GivesKeyOf === 'function' ? eng35GivesKeyOf(r.key) : null, gp = gk && r.fx && r.fx[gk] != null && typeof r.fx[gk] === 'object' ? skillDefOf(gk) : null;
    if(gp) try{ return String(skillText(gp, r.fx[gk], r.fx) || ''); }catch(e){} }
  const p = skillDefOf(r.key); if(!p) return '';
  try{ const v = p.get ? p.get(r.fx) : r.fx[r.key]; return String(skillText(p, v === undefined ? true : v, r.fx) || ''); }catch(e){ try{ return String(p.desc(true, undefined, r.fx) || ''); }catch(e2){ return ''; } }
}
function eng35FusedKey(k){ const L = eng35Lib(); return L ? L.fusedKey(k) : k; }
function eng35GivesKeyOf(k){ const f = eng35FamilyOf(k); return (f && f.key === k && f.params && f.params.gives) || null; }
function ui32McSkillIds(top, mapId, ok){
  const secs = mapPoolSections(top), sub = typeof mpIsSub === 'function' && mpIsSub(mapId);
  const isMain = s=> sub ? (s.key !== 'special' && (s.sub === mapId || (MP_EXTRA_LISTS[s.sub] && MP_EXTRA_LISTS[s.sub].map === mapId))) : s.key === 'cards';
  const main = [], other = [];
  secs.forEach(s=>{
    let ids = (s.ids || []).filter(ok);
    if(isMain(s)){ try{ const rv = rv1ReviewOf(s, top); if(rv){ const fl = id=> !!rvFlips[top + '|' + s.key + '|' + id], cut = new Set((rv.chosen || []).filter(e=> e && fl(e.id)).map(e=> e.id));
      ids = ids.filter(id=> !cut.has(id)); (rv.maybe || []).concat(rv.cut || []).forEach(e=>{ if(e && fl(e.id) && ok(e.id) && !ids.includes(e.id)) ids.push(e.id); }); } }catch(e){} main.push(...ids); }
    else if(!(s.sub && MP_PARENT_POOL_SUBS.has(s.sub))) other.push(...ids);
  });
  rvAddedOf(top).filter(ok).forEach(id=> other.push(id));
  const yes = typeof ui47YesIds === 'function' ? ui47YesIds(top, mapId, ok) : null;
  return {main: yes ? yes : [...new Set(main)], other: [...new Set(other)]};
}
function ui32McRefreshSkills(ov){
  try{ const c = ov && ov._ui32Skills, old = ov && ov.querySelector('#ui19McSkills'); if(!c) return;
    const defs = getCardDefs(), g = ui32McSkillIds(c.top, c.mapId, c.ok), tmp = document.createElement('div'); tmp.innerHTML = ui19McSkillsHTML(c.top, g.main, defs, c.ok, c.mapId, g.other);
    const fresh = tmp.firstElementChild; if(!fresh) return; if(old) old.replaceWith(fresh); else { const body = ov.querySelector('.pk1-mc-body'); if(body) body.parentNode.insertBefore(fresh, body); }
  }catch(e){}
}
function ui34PseudoDef(key){
  const s = ui34StatusId(key); if(!s) return null;
  const st = (typeof ENG36_STATUS_LIST !== 'undefined' && ENG36_STATUS_LIST[s]) || {}, name = TX('ui.eng36-st-' + s);
  return {key, label: TX('ui.ui34-resist-of', {name}), icon: st.icon || '🛡️', text: TX('ui.ui34-resist-text', {name})};
}
function ui47IsAdminAdded(top, id){ return ui47AdminOf(top).includes(id); }
function rw3SetNode(id, v){ rw3State.node = Object.assign({}, rw3State.node, {[id]: v}); rw3Commit(); }
function rw3SetN(id, v){ const n = v === '' ? 1 : Math.max(0, Math.min(9, Math.round(Number(v)) || 0)); rw3State.n = Object.assign({}, rw3State.n, {[id]: n}); rw3Commit(); }
function rw3KeyFor(id){ try{ const f = (packIndex().first || {})[id]; return rw3MapOf(id) || (packsetState.map || {})[id] || (f && f.loc ? mpTopOf(f.loc) : ''); }catch(e){ return ''; } }
function rw3FreeIds(defs){
  const ids = new Set(Object.keys(defs).filter(id=> defs[id].kind === 'baby'));
  [STARTER_CFG_DEFAULT, TUTORIAL_CFG_DEFAULT, (typeof tutorialCfg !== 'undefined' && tutorialCfg) || {}].forEach(c=>{
    ['starterShared', 'starterOtters', 'starterHummingbirds', 'starterBoth', 'starterFiller'].forEach(k=> Object.keys((c && c[k]) || {}).forEach(id=> ids.add(id))); ((c && c.starterTopUp) || []).forEach(id=> ids.add(id)); });
  ['otters', 'hummingbirds', 'both'].forEach(f=>{ try{ Object.keys(starterDeckParts(f).all).forEach(id=> ids.add(id)); }catch(e){} });
  try{ ui43TutorialCards().forEach(id=> ids.add(id)); }catch(e){}
  return [...ids].filter(id=>{ const d = defs[id]; return d && !d.token && !d.test && !d.derivedFrom && !isEasterEgg(d); });
}
function ui43TutorialCards(){ const s = new Set(); try{ const sec = mapPoolSections(mpTopOf('mtut')).find(x=> x.sub === 'mtut12'); ((sec && sec.ids) || []).forEach(id=> s.add(id)); }catch(e){} return [...s]; }
function ar1ApplyRow(mapId, r){
  const localAt = (ar1Local[mapId] && ar1Local[mapId].localAt) || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) ar1Publish(mapId); }, 4000); return; }
  if(r.deleted || !r.data) delete ar1Local[mapId]; else ar1Local[mapId] = {wants: Array.isArray(r.data.wants) ? r.data.wants : []};
  ar1Save(); try{ if(ar1Live) ar1Live.draw(); }catch(e){}
}
function ui38ConceptChipHTML(c){
  const tip = c.name + '|' + TX('ui.ui38-concept-tip', {animal: c.animal, element: c.element, rarity: c.rarity}) + ' ' + String(c.role || '').replace(/\|/g, '/');
  return `<span class="vis4-mc-card is-chip ui38-concept" role="img" tabindex="0" data-zoom-tip="${escapeAttr(tip)}" aria-label="${escapeAttr(c.name)}">${cardChipHTML({name: c.name, rarity: c.rarity, icon: ' '}, {noDefid: true, extraClass: 'ui38-cchip'})}</span>`;
}
function ui29PlanNameOf(key){ const l = ui29Lists().find(x=> x.plan === key && !x.adv); return l ? l.name : (((ui29Plan().packs || {})[key] || {}).name || key); }
function ui29SrcHTML(id){
  const s = (ui29Plan().sources || {})[id]; if(!s) return '';
  const now = Array.isArray(s) ? s[0] : s, pr = Array.isArray(s) ? s[1] : null;
  const lab = k=> ({pack: TX('ui.ui29-src-pack'), 'pack-unique': TX('ui.ui29-src-pack-unique'), 'skirmish-unique': TX('ui.ui29-src-skirmish-unique'), achievement: TX('ui.ui29-src-achievement'), starter: TX('ui.ui29-src-starter'), base: TX('ui.ui29-src-base'), faction: TX('ui.ui29-src-faction'), reward: TX('ui.ui29-src-reward'), special: TX('ui.ui29-src-special'), none: TX('ui.ui29-src-none')})[k] || k;
  const tip = pr ? TX('ui.ui29-src-tip2', {now: lab(now), proposed: lab(pr)}) : TX('ui.ui29-src-tip', {now: lab(now)});
  return `<b class="rv2-pill ui29-src is-${escapeAttr(String(pr || now).replace(/[^a-z-]/g, ''))}" title="${escapeAttr(tip)}" data-ui29-src="${escapeAttr(now)}"${pr ? ` data-ui29-src-proposed="${escapeAttr(pr)}"` : ''}>${escapeHtml(pr ? lab(now) + ' → ' + lab(pr) : lab(now))}</b>`;
}
function ui29PillsHTML(l, id, role, info, starterBy){
  let h = '';
  if(role === 'in' && (l.kind === 'shop' || l.kind === 'unsold') && l.pool >= 1 && l.pool <= 10){ const idx = packIndex(), f = idx.first[id];
    if(f){ const m = (()=>{ try{ return mpMapById(f.loc); }catch(e){ return null; } })(); h += `<b class="rv2-pill ui29-from is-map" data-ui29-from="map" title="${escapeAttr(TX('ui.ui29-from-map-tip', {map: m ? m.name : f.loc, n: f.n}))}">${escapeHtml(TX('ui.ui29-from-map', {n: f.n}))}</b>`; }
    else if(idx.extra[id]) h += `<b class="rv2-pill ui29-from is-extra" data-ui29-from="extra" title="${escapeAttr(TX('ui.ui29-from-extra-tip'))}">${escapeHtml(TX('ui.ui29-from-extra'))}</b>`; }
  if(role === 'in' && l.kind === 'starter' && starterBy && starterBy[id]){ const nm = {otters: TX('ui.ui29-list-otters'), hummingbirds: TX('ui.ui29-list-hummingbirds'), both: TX('ui.ui29-both')}, ic = {otters: '🦦', hummingbirds: '🐦', both: '🤝'};
    h += `<b class="rv2-pill ui29-picks" title="${escapeAttr(TX('ui.ui29-starter-tip', {picks: starterBy[id].map(p=> nm[p]).join(', ')}))}">${starterBy[id].map(p=> ic[p]).join('')}</b>`; }
  if(role === 'in' && info && info.kind === 'out') h += `<b class="rv2-pill ui29-out" data-ui29-out="1" title="${escapeAttr(info.why || '')}">${escapeHtml(info.to ? TX('ui.ui29-out-to', {pack: ui29PlanNameOf(info.to)}) : TX('ui.ui29-out'))}</b>`;
  if(role === 'in' && info && info.kind === 'zone') h += `<b class="rv2-pill ui29-zone-out" data-ui29-out="zone" title="${escapeAttr(TX('ui.ui29-zone-out-tip', {pack: ui29PlanNameOf(info.to)}))}">${escapeHtml(TX('ui.ui29-zone-out', {pack: ui29PlanNameOf(info.to)}))}</b>`;
  if(role === 'sug'){ const t = info.kind === 'move' ? TX('ui.ui29-sug-move', {pack: ui29PlanNameOf(info.from)}) : info.kind === 'zone' ? TX('ui.ui29-sug-zone') : TX('ui.ui28-suggested');
    const tip = info.kind === 'zone' ? TX('ui.ui29-zone-in-tip', {pack: info.from ? ui29PlanNameOf(info.from) : '?'}) : (info.why || '');
    h += `<b class="rv2-pill ui29-sug-pill is-${info.kind}" title="${escapeAttr(tip)}">${escapeHtml(t)}</b>`; }
  if(role === 'added') h += `<b class="rv2-pill is-owner">${escapeHtml(TX('ui.ff9-added-pill'))}</b>`;
  return h + ui29SrcHTML(id);
}
function ui29TileHTML(l, id, defs, role, info, starterBy){
  const mark = ui29Picks[l.plan + '|' + id] || '', why = role === 'sug' ? (info.kind === 'zone' ? TX('ui.ui29-zone-in-tip', {pack: info.from ? ui29PlanNameOf(info.from) : '?'}) : info.why || '') : (info && info.why) || '';
  const cls = role === 'in' ? 'is-chosen' + (mark === 'cut' ? ' is-flipped' : '') : role === 'sug' ? 'is-maybe' + (mark === 'accept' ? ' is-flipped' : mark === 'reject' ? ' ui29-rejected' : '') : 'is-added';
  let acts = '';
  if(role === 'in'){ const on = mark === 'cut'; acts = `<button type="button" class="rv1-act" data-ui29-act="cut" aria-pressed="${on}" title="${escapeAttr(TX('ui.lf2-picks-note'))}" aria-label="${escapeAttr(TX('ui.lf2-picks-note'))}">${escapeHtml(on ? TX('ui.rv1-act-keep') : TX('ui.rv1-act-cut'))}</button>`; }
  else if(role === 'sug') acts = `<button type="button" class="rv1-act ui29-acc" data-ui29-act="accept" aria-pressed="${mark === 'accept'}" title="${escapeAttr(TX('ui.ui29-accept-tip'))}" aria-label="${escapeAttr(TX('ui.ui29-accept-tip'))}">✓</button><button type="button" class="rv1-act ui29-rej" data-ui29-act="reject" aria-pressed="${mark === 'reject'}" title="${escapeAttr(TX('ui.ui29-reject-tip'))}" aria-label="${escapeAttr(TX('ui.ui29-reject-tip'))}">✂</button>`;
  else acts = `<button type="button" class="rv1-act" data-ui29-act="remove-added">${escapeHtml(TX('ui.ff9-remove'))}</button>`;
  return `<span class="rv1-tile ui29-tile ${cls}" data-ui29-id="${escapeAttr(id)}" data-ui29-role="${role}"${role === 'sug' ? ` data-ui29-kind="${escapeAttr(info.kind)}"` : ''}>${vis4MapCardTilesHTML([id], defs, {large: true, power: true, why})}<span class="rv2-pills">${ui29PillsHTML(l, id, role, info, starterBy)}</span><span class="ui13-acts">${acts}</span></span>`;
}
function ui29AddedOf(key){ const a = ui29Added[key]; return Array.isArray(a) ? a.filter(x=> typeof x === 'string') : []; }
function renderSandboxSubTab(body){
  const wrap = document.getElementById('appWrap');
  if(wrap){ wrap.classList.add('wide-map'); wrap.classList.remove('in-match'); document.body.classList.remove('bw-in-match'); }
  body.innerHTML = `<div class="panel">
      <h2>🧪 Sandbox Test Battle</h2>
      <p class="panel-sub">A blank battlefield with no deck, no hand, and no cost gates -- spawn any card straight onto either side and run real combat to see exactly how it behaves. Developer-Mode-only; never seen by a normal player.</p>
      <button class="btn big" id="sandboxStartBtn" type="button">▶ Start Sandbox Battle</button>
    </div>
    <div class="panel">
      <h2>🧪 Test Kit</h2>
      <p class="panel-sub">Pick any card — or build a Test Card from scratch (attack, health, skills) — and watch it fight on a small looping field, 2 allies vs 3 enemies, at up to 5× speed. The field resets itself whenever your card dies, everything else dies, or the fight stalls. Made for checking effects, VFX and sounds.</p>
      <button class="btn primary big" id="testKitStartBtn" type="button">🧪 Open Test Kit</button>
    </div>`;
  const btn = document.getElementById('sandboxStartBtn');
  if(btn) btn.addEventListener('click', startSandboxMatch);
  const tk = document.getElementById('testKitStartBtn');
  if(tk) tk.addEventListener('click', startTestKit);
  const cc = document.createElement('div'); cc.className = 'panel card-check'; body.appendChild(cc); renderCardCheck(cc);
  const sb = document.createElement('div'); sb.className = 'panel card-check stat-budget'; body.appendChild(sb); renderStatBudget(sb);
  const dp = document.createElement('div'); dp.className = 'panel card-decorator'; body.appendChild(dp);
  renderCardDecorator(dp);
}
function renderCardCheck(host){
  if(ccState.upTo == null) ccState.upTo = Math.max(0, mapsPassed() + 1);
  const n = cardCheckPool(ccState.upTo).length, rows = ccState.rows;
  const sorted = rows ? rows.slice().sort((a, b)=> ({strong:0, weak:1, ok:2})[a.verdict] - ({strong:0, weak:1, ok:2})[b.verdict] || b.wr - a.wr) : [];
  const counts = rows ? ['strong','ok','weak'].map(v=> rows.filter(r=> r.verdict === v).length) : null;
  host.innerHTML = `<h2>📊 Card check</h2>
    <p class="panel-sub">How strong each card is, measured in simulated matches against the same filler deck, next to what its rarity should deliver. Only the cards a player meets up to the map you pick: that map's and earlier maps' rewards, the Base cards and your faction's cards. Every card is measured at Level 1 (Lv 0 cards are marked: their first level is a big step).</p>
    <div class="cc-controls"><label>Up to Map <input type="number" id="ccUpTo" min="0" max="60" value="${ccState.upTo}" class="w-60"></label><label>Games per card <input type="number" id="ccGames" min="4" max="200" value="${ccState.games}" class="w-60"></label>
      <button type="button" class="btn primary" id="ccRun" ${ccState.running ? 'disabled' : ''}>${ccState.running ? 'Running…' : `Check ${n} cards`}</button><span id="ccProg" class="panel-sub"></span></div>
    ${rows ? `<p class="panel-sub">${counts[0]} too strong · ${counts[1]} in band · ${counts[2]} too weak</p><div class="cc-table-wrap"><table class="cc-table"><thead><tr><th>Card</th><th>Rarity</th><th>From</th><th>Win rate</th><th>Band</th><th></th></tr></thead><tbody>${sorted.map(r=> `<tr class="cc-${r.verdict}"><td>${escapeHtml(r.name)}${r.lv0 ? ' <small title="Starts at Level 0">Lv0</small>' : ''}</td><td>${escapeHtml(r.rarity)}</td><td>${escapeHtml(r.where)}</td><td>${Math.round(r.wr*100)}%</td><td>${Math.round(r.band[0]*100)}–${Math.round(r.band[1]*100)}%</td><td>${r.verdict === 'ok' ? '✓' : r.verdict === 'strong' ? '▲ strong' : '▼ weak'}</td></tr>`).join('')}</tbody></table></div>` : ''}`;
  const up = host.querySelector('#ccUpTo'); if(up) up.addEventListener('change', ()=>{ ccState.upTo = Math.max(0, Number(up.value)||0); ccState.rows = null; renderCardCheck(host); });
  const gm = host.querySelector('#ccGames'); if(gm) gm.addEventListener('change', ()=>{ ccState.games = Math.max(4, Math.min(200, Number(gm.value)||30)); });
  const rb = host.querySelector('#ccRun'); if(rb) rb.addEventListener('click', ()=> runCardCheck(host));
}
function sandboxPanelHTML(m){
  const targets = [
    {pid:1, side:'left', label:'Mine ◀ Left'}, {pid:1, side:'right', label:'Mine ▶ Right'},
    {pid:2, side:'left', label:'Enemy ◀ Left'}, {pid:2, side:'right', label:'Enemy ▶ Right'},
  ];
  return `<div class="sandbox-panel" id="sandboxPanel">
    <div class="sbx-target-row">${targets.map(t=>`<button type="button" class="btn small ${sandboxTarget.pid===t.pid&&sandboxTarget.side===t.side?'primary':''}" data-sbxpid="${t.pid}" data-sbxside="${t.side}">${t.label}</button>`).join('')}<button class="btn small" id="sbxClearBtn" type="button">🧹 Clear</button><button class="btn small primary" id="sbxResolveBtn" type="button" ${m.resolving?'disabled':''}>${m.resolving?'Resolving…':'▶ Resolve board'}</button></div> /* 2026-11-28 (UIPOLISH1 #6): Clear and Resolve board sit on the top row with the Mine / Enemy sides */
    <input data-text-filter autocomplete="off" id="sbxSearch" type="text" placeholder="Search any card to spawn…" value="${escapeAttr(sandboxSearch)}">
    <div class="sandbox-results" id="sbxResults">${sandboxResultsHTML()}</div>
    ${adminModeEnabled ? `<div class="sbx-rule-tests" role="group" aria-label="Rule tests">${TEST_RULE_DEFS.map(r=> `<label class="admin-toggle-label" title="${escapeAttr(r.text)}"><input type="checkbox" data-sbxrule="${escapeAttr(r.key)}" ${testRuleOn(r.key) ? 'checked' : ''}> 🧪 ${r.icon} ${escapeHtml(r.name)} (test)</label>`).join('')}</div>` : ''}
  </div>`; 
}
function testKitSkillDefault(sd){
  if(sd.kind==='boolean') return true;
  if(sd.kind==='number') return sd.key === 'reflect' ? 50 : sd.key === 'stunOnHit' ? 1 : 2;
  if(sd.kind==='twoNumber') return sd.key==='explode' ? [2, 5] : sd.key==='dynamite' ? [3, 5] : FXL_CHANCE_TWO.has(sd.key) ? [50, 1] : [2, 2];
  if(sd.kind==='selectNumber'){ const o = testKitSelectOpts(sd); return [(o[0]&&o[0].value)||'damage', 3]; }
  return null;
}
function testKitFillerPool(){
  const defs = getCardDefs();
  return Object.keys(defs).filter(id=>{
    const d = defs[id];
    return id!==TESTKIT_CARD_ID && id!==TESTKIT_DUMMY_ID && id!==testKit.sel && !d.token && !d.test && !isHofVariant(d)
      && (d.attack||0)>0 && (d.health||0)>=3 && (d.health||0)<=40;
  });
}
function startTestKit(){
  if(!testKit) testKit = testKitLoadPrefs();
  testKit.token++; testKit.fieldNo = 0; testKit.counts = {}; testKit.busy = false; testKit.running = true;
  testKitBuildDefs();
  const engine = makeSimEngine(getCardDefs(), nextMatchRng(), {recordEvents:true});
  matchState = {engine, players:{1:engine.newPlayer(1,{},TESTKIT_WALL), 2:engine.newPlayer(2,{},TESTKIT_WALL)}, sideOf:id=>id===1?'A':'B', stats:{},
    over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false, mode:'sandbox', testKit:true,
    active:1, turnDone:{1:false,2:false}, awaitingPass:false, deckTotals:{1:0,2:0}, speedMult:testKit.speed, leaderDefId:null, leaderUid:null};
  switchTab('play');
  testKitBuildField('Started', {silent:true});
  renderPlay();
  testKitLoop(testKit.token);
}
function stopTestKit(){
  if(testKit){ testKit.token++; testKit.busy = false; }
  testKitDefsOverlay = null;
  const root = document.getElementById('view-play'); if(root) root.classList.remove('testkit-mode');
}
function testKitBuildField(reason, opts){
  const m = matchState; if(!m || !m.testKit) return;
  opts = opts || {};
  testKitBuildDefs();
  const defs = getCardDefs();
  if(!defs[testKit.sel]) testKit.sel = TESTKIT_CARD_ID;
  m.engine = makeSimEngine(defs, Math.random, {recordEvents:true}); m.tkDefs = defs;
  m.players = {1:m.engine.newPlayer(1,{},TESTKIT_WALL), 2:m.engine.newPlayer(2,{},TESTKIT_WALL)};
  m.stats = {}; m.round = 1; m.over = false; m.ending = false; m.winner = 0; m.replayRows = null; m.replayCards = null; m.displayHqHp = null;
  lastBoardSig = {1:null, 2:null}; knownBoardUids = new Set();
  testKit.fieldNo++; testKit.round = 0; testKit.stall = 0;
  if(reason && !opts.silent){ testKit.lastReason = reason; testKit.counts[reason] = (testKit.counts[reason]||0)+1; }
  const pool = testKitFillerPool();
  const events = [];
  const allies = Math.random()<0.5 ? [testKit.sel, testKitPickFiller(pool)] : [testKitPickFiller(pool), testKit.sel];
  const sides = ['left','right'];
  allies.forEach((id,i)=>{
    const before = events.length;
    m.engine.debugSpawnCard(m.players, m.sideOf, 1, id, sides[i], m.stats, events);
    if(id===testKit.sel){ const ev = events.slice(before).find(e=>e.type==='play'); testKit.subjectUid = ev ? ev.uid : null; }
  });
  [0,1,2].forEach(i=> m.engine.debugSpawnCard(m.players, m.sideOf, 2, testKitPickFiller(pool), sides[i%2], m.stats, events));
  [1,2].forEach(pid=> ['left','center','right'].forEach(s=> m.players[pid].row[s].forEach(c=>{ c.wait = 0; })));
  testKit.lastSkillKeys = testKitSkillKeys();
  testKitLogDivider(`Field #${testKit.fieldNo}${reason && !opts.silent ? ` — reset: ${reason}` : ''}`);
  if(document.getElementById('rowMine')){
    events.forEach(ev=>{ pushLog(ev); try{ renderVfxForEvent(ev); }catch(e){} });
    renderBoard(); renderHUD(); updateHqHpDisplay('A'); updateHqHpDisplay('B');
    testKitRefreshStatus();
  } else {
    events.forEach(ev=> m.log.push(ev));
  }
}
async function testKitPlayRound(token){
  const m = matchState; if(!m || !m.testKit || testKit.busy || m.resolving) return;
  testKit.busy = true;
  try{
    if(testKit.pendingReset){ const r = testKit.pendingReset; testKit.pendingReset = null; testKitBuildField(r); await sleep(500/(m.speedMult||1)); return; }
    const before = testKitSig(m);
    await resolveRound();
    if(matchState!==m || testKit.token!==token) return;
    testKit.round++;
    [1,2].forEach(pid=>{ m.players[pid].hq.hp = m.players[pid].hq.maxHp; });
    m.over = false; m.winner = 0;
    updateHqHpDisplay('A'); updateHqHpDisplay('B');
    if(testKit.pendingReset){ const r = testKit.pendingReset; testKit.pendingReset = null; testKitBuildField(r); return; }
    const reason = testKitResetReason(m, before);
    testKitRefreshStatus();
    if(reason){ await sleep(Math.max(250, 900/(m.speedMult||1))); if(matchState===m && testKit.token===token) testKitBuildField(reason); }
  } finally { if(testKit) testKit.busy = false; testKitRefreshTransport(); }
}
async function testKitLoop(token){
  while(testKit && testKit.token===token){
    const m = matchState; if(!m || !m.testKit) return;
    if(testKit.running && !testKit.busy && !m.resolving){ await testKitPlayRound(token); await sleep(Math.max(60, 300/(m.speedMult||1))); }
    else await sleep(120);
  }
}
function testKitRequestReset(reason){
  const m = matchState; if(!m || !m.testKit) return;
  testKitSavePrefs();
  if(testKit.busy || m.resolving){ testKit.pendingReset = reason; testKitRefreshStatus(); return; }
  testKitBuildField(reason);
}
function testKitSkillRowHTML(sd){
  const on = testKit.skills[sd.key]!==undefined; const v = on ? testKit.skills[sd.key] : testKitSkillDefault(sd);
  let inputs = '';
  if(sd.kind==='number') inputs = `<input type="number" class="tk-num" min="0" data-tkskill="${sd.key}" data-idx="-1" value="${Number(v)||0}" ${on?'':'disabled'} aria-label="${escapeAttr(sd.label)} amount">`;
  if(sd.kind==='twoNumber'){ const lbl = sd.placeholders || (sd.key==='explode' ? ['Timer','Dmg'] : ['%','Rounds']);
    inputs = [0,1].map(i=>`<input type="number" class="tk-num" min="0" data-tkskill="${sd.key}" data-idx="${i}" value="${Number(v[i])||0}" ${on?'':'disabled'} title="${lbl[i]}" aria-label="${escapeAttr(sd.label)} ${lbl[i]}">`).join(''); }
  if(sd.kind==='selectNumber') inputs = `<select class="tk-sel" data-tkskill="${sd.key}" data-idx="0" ${on?'':'disabled'}>${testKitSelectOpts(sd).map(o=>`<option value="${escapeAttr(o.value)}" ${o.value===v[0]?'selected':''}>${escapeHtml(o.label)}</option>`).join('')}</select><input type="number" class="tk-num" min="1" data-tkskill="${sd.key}" data-idx="1" value="${Number(v[1])||1}" ${on?'':'disabled'} aria-label="${escapeAttr(sd.label)} amount">`;
  const desc = (()=>{ try{ return sd.desc(v); }catch(e){ return ''; } })();
  return `<label class="tk-skill ${on?'is-on':''}" title="${escapeAttr(desc)}"><input type="checkbox" data-tkskilltoggle="${sd.key}" ${on?'checked':''}><span class="tk-skill-name">${escapeHtml(sd.label)}</span><span class="tk-skill-inputs">${inputs}</span></label>`;
}
function testKitArrangeLayout(root, keep){
  root.classList.add('testkit-mode');
  let panel = root.querySelector('#testKitPanel');
  if(keep && keep.panel && panel){ panel.replaceWith(keep.panel); panel = keep.panel; }
  const stage = document.createElement('div'); stage.className = 'testkit-stage';
  ['.top-play-row','.battlefield','.bottom-play-row'].forEach(sel=>{ const el = root.querySelector(':scope > '+sel); if(el) stage.appendChild(el); });
  const layout = document.createElement('div'); layout.className = 'testkit-layout';
  layout.appendChild(stage); if(panel) layout.appendChild(panel);
  root.insertBefore(layout, root.firstChild);
  const log = root.querySelector('.battle-log-panel'); if(log){ log.classList.remove('collapsed'); log.classList.add('testkit-log'); root.appendChild(log); }
}
function restoreScrolls(root, saved){ if(!root || !saved) return; Object.entries(saved).forEach(([k, [t, l]])=>{ let el = null;
  if(k === ':root') el = root; else if(k[0] === '#') el = root.querySelector(k); else { const [cls, i] = k.slice(1).split(':'); el = root.querySelectorAll('.' + cls)[Number(i)]; }
  if(el){ el.scrollTop = t; el.scrollLeft = l; } }); }
function testKitSkillsChanged(){
  testKitSavePrefs();
  const cnt = document.getElementById('tkSkillCount'); if(cnt) cnt.textContent = `(${Object.keys(testKit.skills).length} on)`;
  clearTimeout(testKitSkillDebounce);
  testKitSkillDebounce = setTimeout(()=>{ if(!testKitUpdateInPlace()) testKitRequestReset('Test card changed'); }, 450);
}
function testKitTourGo(d){
  const all = testKitSkillDefs(); if(!all.length) return;
  testKit.tour = testKit.tour < 0 ? (d > 0 ? 0 : all.length - 1) : (testKit.tour + d + all.length) % all.length;
  const sd = all[testKit.tour]; testKit.skills = {[sd.key]: testKitSkillDefault(sd)};
  testKitRerenderPanel(); testKitSavePrefs(); testKitRequestReset(`Skill tour: ${sd.label}`);
}
async function testKitManual(act, n, uidOverride){
  const m = matchState; if(!m || !m.testKit || testKit.busy || m.resolving) return;
  if(testKit.running){ testKit.running = false; testKitRefreshTransport(); }
  const subjectAlive = testKitAllCards(m, 1).some(c=> c.uid===testKit.subjectUid);
  if(!subjectAlive && act!=='enemyAttack' && uidOverride == null){ testKitBuildField('Test card died'); }
  const enemyUid = testKitEnemyFacingUid(m);
  const tgt = uidOverride != null ? uidOverride : (testKit.manualTarget==='enemy') ? enemyUid : testKit.subjectUid;
  const E = m.engine, P = m.players, so = m.sideOf;
  testKit.busy = true;
  try{
    await resolveRound({manual:true, run: events=>{
      if(act==='attack') E.debugAttack(P, so, testKit.subjectUid, m.stats, events);
      else if(act==='enemyAttack'){ if(enemyUid) E.debugAttack(P, so, enemyUid, m.stats, events); }
      else if(act==='dmg') E.debugDamage(P, so, tgt, n, m.stats, events);
      else if(act==='heal') E.debugHeal(P, so, tgt, n, m.stats, events);
      else if(act==='kill') E.debugDamage(P, so, tgt, 99999, m.stats, events);
      else if(act==='hook') E.debugFireTrigger(P, so, tgt, testKit.hook, m.stats, events);
      return false;
    }});
    [1,2].forEach(pid=>{ m.players[pid].hq.hp = m.players[pid].hq.maxHp; });
    m.over = false; m.winner = 0; updateHqHpDisplay('A'); updateHqHpDisplay('B');
  } finally { testKit.busy = false; testKitRefreshStatus(); testKitRefreshTransport(); }
}
function fxlKnownTypes(){ if(fxLib && fxLib.types) return fxLib.types; const defs = getCardDefs(), s = new Set(); Object.values(defs).forEach(d=> (d && d.archetypes || []).forEach(t=> s.add(t))); if(fxLib) fxLib.types = s; return s; }
function fxlScenario(entry){
  const sc = {mine:[{role:'subject', slot:0}, {role:'ally', slot:-1}], foes:[{role:'foe', slot:0}, {role:'foe2', slot:1}], defOver:{}, rules:null, pre:0, steps:null, withhold:null, wait:{}, status:{}, notes:[], subjectFx:{}};
  const setRoleDef = (role, over)=>{ sc.defOver[role] = Object.assign({}, sc.defOver[role] || {}, over, {effects: Object.assign({}, (sc.defOver[role]||{}).effects || {}, (over && over.effects) || {})}); };
  const useUnits = u=>{ if(!u) return; ['mine', 'foes'].forEach(side=>{ if(u[side]){ sc[side] = u[side].map(x=> ({role:x.role, slot:x.slot})); u[side].forEach(x=>{ if(x.def) setRoleDef(x.role, x.def); }); } }); };
  if(entry.sd){
    const sk = fxlSkillEffects(entry.sd); if(sk.unsupported){ sc.unsupported = sk.unsupported; return sc; }
    sc.subjectFx = sk.e; if(sk.from) sc.notes.push(`Its value is taken from ${sk.from}.`);
    const hm = FXL_SKILL_SETUPS[entry.key];
    if(hm && hm.unsupported){ sc.unsupported = hm.unsupported; return sc; }
    if(hm){ sc.hand = true; if(hm.lumber) sc.lumber = hm.lumber;   if(hm.hqHurt) sc.hqHurt = hm.hqHurt;   if(hm.foeFx) ['foe', 'foe2', 'foe3'].forEach(r=> setRoleDef(r, {effects: hm.foeFx})); if(hm.foeDef) setRoleDef('foe', hm.foeDef); if(hm.status) sc.status = JSON.parse(JSON.stringify(hm.status)); if(hm.foeLumber) sc.foeLumber = hm.foeLumber; if(hm.res) sc.res = Object.assign({}, hm.res); if(hm.helperFx) sc.helperFx = Object.assign({}, hm.helperFx); if(hm.rainy) sc.rainy = true; if(hm.mine) useUnits({mine:hm.mine}); if(hm.foes) useUnits({foes:hm.foes}); if(hm.rules) sc.rules = Object.assign({}, hm.rules); if(hm.pre) sc.pre = hm.pre; if(hm.steps) sc.steps = hm.steps.slice(); if(hm.startTide) sc.startTide = true; if(hm.withhold) sc.withhold = hm.withhold; if(hm.wait) sc.wait = Object.assign({}, hm.wait); if(hm.note) sc.notes.push(hm.note); }
    if(!sc.steps){ const how = fxlProbeTiming(sc); sc.steps = how.steps; if(how.note) sc.notes.push(how.note); }
  } else if(entry.group === 'on'){
    const hm = FXL_TRIGGER_SETUPS[entry.key] || {}; sc.hand = true;
    sc.triggers = [hm.t ? Object.assign({}, hm.t) : {on: entry.key, do:'damage', amount:3, dmgType:'physical', who:'enemy', sub:'random'}];
    sc.notes.push(hm.t ? 'The Specimen carries "' + triggerPreviewText(hm.t).replace(/\.$/, '') + '".' : 'The Specimen carries "' + entry.name + ': deal 3 damage to a random enemy".');
    if(hm.status) sc.status = JSON.parse(JSON.stringify(hm.status));
    if(hm.subjectFx) Object.assign(sc.subjectFx, hm.subjectFx);
    if(hm.foes) useUnits({foes:hm.foes});
    if(hm.foeDef) setRoleDef('foe', hm.foeDef);
    if(hm.withhold){ sc.withhold = hm.withhold; sc.steps = [{spawn: hm.withhold}]; }
    if(hm.wait) sc.wait = Object.assign({}, hm.wait);
    if(hm.steps) sc.steps = hm.steps.slice();
    if(hm.fire){ sc.steps = [{fire: entry.key}]; sc.notes.push('Fired by hand: ' + hm.why); }
    if(!sc.steps) sc.steps = ['round'];
    if(hm.note) sc.notes.push(hm.note);
  } else if(entry.group === 'do'){
    const hm = FXL_ACTION_SETUPS[entry.key] || {t:{}}; sc.hand = true;
    sc.triggers = [Object.assign({on: hm.on || 'onSpawn', do: entry.key}, hm.t || {})];
    if(hm.withhold || !hm.on){ sc.withhold = hm.withhold || 'subject'; }
    sc.steps = hm.steps ? hm.steps.slice() : [{spawn: sc.withhold}];
    if(hm.wait) sc.wait = Object.assign({}, hm.wait);
    if(hm.status) sc.status = JSON.parse(JSON.stringify(hm.status));
    if(hm.lumber) sc.lumber = hm.lumber; if(hm.decks) sc.decks = true; if(hm.hqHurt) sc.hqHurt = hm.hqHurt;
    sc.notes.push(`The Specimen carries "${(TRIGGER_DEFS.find(t=> t.key === (hm.on || 'onSpawn'))||{}).label || hm.on}: ${entry.name}".`);
    if(hm.note) sc.notes.push(hm.note);
  } else if(entry.field){
    const f = entry.field; sc.hand = true;
    if(f.unsupported){ sc.unsupported = f.unsupported; return sc; }
    sc.rules = JSON.parse(JSON.stringify(f.rules || {}));
    useUnits(f.units); if(f.pre) sc.pre = f.pre; sc.steps = (f.steps || ['round']).slice(); sc.rainy = !!f.rainy; if(f.decks) sc.decks = true; if(f.startTide) sc.startTide = true;
    if(f.drawHand){ sc.decks = true; sc.drawHand = f.drawHand; }
    if(f.withhold) sc.withhold = f.withhold;
    if(f.myTypes){ ['subject', 'ally', 'ally2'].forEach(r=> setRoleDef(r, {archetypes: f.myTypes.slice()})); }
    if(f.note) sc.notes.push(f.note);
  }
  return sc;
}
function fxlPopulate(E, P, so, stats, sc, events){
  const roles = {};
  [[1, sc.mine], [2, sc.foes]].forEach(([pid, list])=> list.slice().sort((a, b)=> Math.abs(a.slot) - Math.abs(b.slot)).forEach(u=>{
    if(sc.withhold === u.role || (Array.isArray(sc.withhold) && sc.withhold.includes(u.role))) return;
    const c = fxlPlace(E, P, so, pid, u.role, u.slot, stats, events); if(c) roles[u.role] = c.uid;
  }));
  [1, 2].forEach(pid=> E.allBoardCards(P[pid]).forEach(c=>{ const role = Object.keys(roles).find(r=> roles[r] === c.uid); c.wait = (role && sc.wait[role] != null) ? sc.wait[role] : 0; if(role && sc.status[role]) Object.assign(c, sc.status[role]); }));
  if(sc.lumber) P[1].lumber = sc.lumber;
  if(sc.foeLumber) P[2].lumber = sc.foeLumber;
  if(sc.hqHurt > 0) P[1].hq.hp = Math.max(1, P[1].hq.maxHp - sc.hqHurt);
  if(sc.res) Object.keys(sc.res).forEach(k=>{ P[1][k] = sc.res[k]; });
  return roles;
}
function fxlNewEngine(sc, defs, rng){
  const all = Object.assign({}, getCardDefs(), defs);
  const E = makeSimEngine(all, rng, {recordEvents:true, rules: sc.rules || undefined, battleMode:'open'});
  if(sc.startTide && E.startTide) E.startTide();
  const deck = sc.decks ? {[FXL_IDS.ally2]: 6} : {}, foeDeck = sc.decks ? {[FXL_IDS.foe3]: 6} : {};
  const P = {1: E.newPlayer(1, deck, TESTKIT_WALL), 2: E.newPlayer(2, foeDeck, TESTKIT_WALL)};
  if(sc.drawHand) try{ E.draw(P[1], sc.drawHand, 'A', {}, null); }catch(e){}
  return {E, P, all};
}
function fxlEntry(){ return fxlEntries().find(x=> x.id === fxLib.sel); }
function fxlBuildStage(){
  const entry = fxlEntry(); fxLib.sc = fxlPrepare(entry); const sc = fxLib.sc; fxLib.played = false;
  fxlSweep();
  matchDefsOverlay = fxlDefs(sc, false); invalidateCardDefs();
  const {E, P} = fxlNewEngine(sc, matchDefsOverlay, Math.random), so = id=> id===1?'A':'B', stats = {};
  const rs = sc.rules && Object.keys(sc.rules).length ? {id:'fxlib', name: entry.name, icon: entry.icon, text: entry.field ? entry.field.text() : '', rules: sc.rules} : null;
  storyBeforeFight();
  matchState = {engine:E, players:P, sideOf:so, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false, mode:'sandbox', fxLib:true,
    active:1, turnDone:{1:false,2:false}, awaitingPass:false, deckTotals:{1:0,2:0}, speedMult:fxLib.speed, leaderDefId:null, leaderUid:null, battleMode:'open', arenaRuleset: rs, rainy: !!sc.rainy};
  lastBoardSig = {1:null, 2:null}; knownBoardUids = new Set();
  fxLib.roles = sc.unsupported ? {} : fxlPopulate(E, P, so, stats, sc, []);
  for(let i = 0; i < (sc.pre||0); i++){ matchState.round++; E.roundStart(P, matchState.round, so, stats, []); }
  fxlHqFill(P, sc);
  fxlRenderInfo(); fxlRenderLog(null); fxlRenderControls();
}
function fxlRenderInfo(){
  if(!fxLib || !fxLib.ui) return;
  const entry = fxlEntry(), sc = fxLib.sc || {}, g = FXL_GROUPS.find(x=> x.key === entry.group);
  const card = (()=>{ try{ const d = (matchDefsOverlay||{})[FXL_IDS.subject]; return d && !entry.field ? describeEffects(d).filter(l=> !/^🧬|^Token card|Dev-only/.test(l)) : []; }catch(e){ return []; } })();
  const stepWord = st=> st === 'round' ? 'fight one round' : st.spawn ? `bring in the ${fxlBaseDefName(st.spawn)}` : st.kill ? `kill the ${fxlBaseDefName(st.kill)}` : st.dmg ? `deal ${st.n} damage to the ${fxlBaseDefName(st.dmg)}` : st.heal ? `heal the ${fxlBaseDefName(st.heal)} by ${st.n}` : st.attack ? `the ${fxlBaseDefName(st.attack)} attacks once` : st.fire ? 'fire the trigger by hand' : '?';
  fxLib.ui.info.innerHTML = `<div class="fxl-title"><span class="fxl-big-ico" aria-hidden="true">${entry.iconHTML || escapeHtml(entry.icon)}</span><div><h2>${escapeHtml(entry.name)}</h2><span class="fxl-chip">${g ? g.icon + ' ' + escapeHtml(g.label) : ''}</span> <code class="fxl-key">${escapeHtml(entry.key)}</code></div></div>
    <p class="fxl-desc">${keywordizeHTML(escapeHtml(fxlEntryText(entry)))}</p>
    ${card.length ? `<div class="fxl-cardtext"><b>On the Specimen's card:</b> ${card.map(l=> keywordizeHTML(escapeHtml(l))).join('<br>')}</div>` : ''}
    ${sc.unsupported ? `<div class="fxl-warn" role="note">⚠️ Can't be shown here. ${escapeHtml(sc.unsupported)}</div>` : `<div class="fxl-setup"><b>▶ Play will:</b> ${escapeHtml((sc.steps||[]).map(stepWord).join(', then '))}.${(sc.notes||[]).length ? ' ' + escapeHtml(sc.notes.join(' ')) : ''}${sc.hand ? ' <span class="fxl-hand" title="This entry has a hand-made setup">✋ hand-made setup</span>' : ''}</div>`}
    ${sc.quiet ? `<div class="fxl-warn is-soft" role="note">ℹ️ In this small fight the engine reports the same events with or without it, so there may be nothing to see. It probably needs a situation this stage doesn't set up.</div>` : ''}`;
}
function packsetPublish(){
  clearTimeout(packsetTimer);
  packsetTimer = setTimeout(async ()=>{ let ok = false;
    try{ ok = (typeof cloudCardAdmin !== 'undefined' && cloudCardAdmin) ? await cloudWriteCardOverride('__cfg:pack-set', {data: packsetRow(), deleted: false, deleted_snapshot: null}) : false; }catch(x){ ok = false; }
    packsetStatus = {ok}; const s = document.getElementById('ps1Status'); if(s) s.textContent = packsetStatusText(); }, 700);
}
function applyCloudPackSet(r){
  const localAt = packsetState.localAt || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) packsetPublish(); }, 4000); return; }
  const d = (!r.deleted && r.data) || {}, o = x=> (x && typeof x === 'object' && !Array.isArray(x)) ? x : {};
  packsetState = {yes: packsetArr(d.yes), no: packsetArr(d.no), map: o(d.map), tyes: o(d.tyes), cuts: o(d.cuts), tiers: o(d.tiers), localAt: 0};
  packsetSave(); packIndexReset(); try{ if(packsetLive) packsetLive.draw(); }catch(e){}
}
function adminu1Ago(t){
  const ms = t ? Date.now() - Date.parse(t) : NaN; if(!isFinite(ms)) return TX('ui.adminu1-never');
  const m = Math.max(0, Math.round(ms/60000));
  return m < 2 ? TX('ui.adminu1-just-now') : m < 60 ? TX('ui.adminu1-min-ago', {n: m}) : m < 1440 ? TX('ui.adminu1-h-ago', {n: Math.round(m/60)}) : TX('ui.adminu1-d-ago', {n: Math.round(m/1440)});
}
function adminu1Sorted(rows, key, dir){
  const c = ADMINU1_COLS.find(x=> x.k === key) || ADMINU1_COLS[5];
  return rows.slice().sort((a, b)=>{ const x = c.v(a), y = c.v(b);
    if(x == null && y == null) return 0; if(x == null) return 1; if(y == null) return -1;
    return (x < y ? -1 : x > y ? 1 : 0) * dir; });
}
function ui17OverviewTiles(d){
  const v = k=> d[k] === undefined ? null : d[k];
  const srv = d.server === 'sql' ? 'sql' : d.server === 'err' ? 'err' : null, sv = k=> srv || (d.server ? (d.server[k] ?? 0) : null);
  return [
    ['online', 'ui.ui17-ov-online', v('online'), d.presence != null ? TX('ui.ui17-ov-presence', {n: d.presence}) : TX('ui.ui17-ov-online-sub', {n: UI17_ONLINE_MIN})],
    ['hour', 'ui.ui17-ov-hour', v('hour'), ''], ['day', 'ui.ui17-ov-day', v('day'), ''], ['week', 'ui.ui17-ov-week', v('week'), ''],
    ['total', 'ui.ui17-ov-total', v('total'), ''], ['today', 'ui.ui17-ov-new', v('today'), ''],
    ['fights', 'ui.ui17-ov-fights', sv('fights_1h'), ''], ['matches', 'ui.ui17-ov-matches', sv('matches_1h'), ''],
    ['raids', 'ui.ui17-ov-raids', v('raids'), ''],
    ['conns', 'ui.ui17-ov-conns', sv('db_connections'), d.server && typeof d.server === 'object' && d.server.db_size_mb != null ? TX('ui.ui17-ov-db-size', {n: d.server.db_size_mb}) : ''],
  ];
}
function deckLooksAll(){
  if(myDeckLooks) return myDeckLooks;
  let o = null; try{ o = JSON.parse(localStorage.getItem(DECK_LOOKS_KEY) || 'null'); }catch(e){}
  if(!o || typeof o !== 'object'){ o = legacyDeckLooks(myDeckCounts); try{ localStorage.setItem(DECK_LOOKS_KEY, JSON.stringify(o)); }catch(e){} }
  myDeckLooks = o; return o;
}
function lookStyle(id, key){ return key === 'shiny' ? `--shiny-hue:${shinyHue(id)}deg;` : ''; }
function ui35DeckViewBarHTML(){
  const b = (k, key)=> `<button type="button" class="ui35-view-btn" data-ui35-view="${k}" aria-pressed="${deckCardView === k}">${escapeHtml(TX(key))}</button>`;
  return `<span class="ui35-view" role="group" aria-label="${escapeAttr(TX('ui.ui35-view-label'))}">${b('full', 'ui.ui35-view-full')}${b('compact', 'ui.ui35-view-compact')}</span>`;
}
function renderMyDeckPanels(){
  const defs = getCardDefs();
  const searchEl = document.getElementById('deckSearch');
  const q = searchEl ? searchEl.value.trim().toLowerCase() : '';
  const kindEl = document.getElementById('deckKindFilter');
  const kind = kindEl ? kindEl.value : '';
  const cfSort = cfSortFn(deckCfState.sort, deckCfState.dir, defs);
  const lvlEl = document.getElementById('deckLevelFilter');
  const lvlMode = lvlEl ? lvlEl.value : '';
  const minLvl = /^\d+$/.test(lvlMode) ? +lvlMode : 0;
  const badgeEl = document.getElementById('myDeckSizeBadge');
  if(badgeEl) badgeEl.innerHTML = deckSizeBadgeHTML(myDeckCounts);
  try{ refreshDeckHeroBanner(); }catch(e){}
  const compact = deckCardView === 'compact';
  const listEl = document.getElementById('myDeckList'); listEl.classList.toggle('is-stacks', !compact); listEl.classList.toggle('ui35-cmp', compact);
  listEl.innerHTML = Object.keys(myDeckCounts).filter(id=> myDeckCounts[id]>0 && defs[id]).sort(cfSort).map(id=>{ const n = myDeckCounts[id];
    const looks = deckLooksFor(id), plainN = n - deckLookCount(looks);
    const chip = (look, k)=> compact ? ui35DeckChipHTML(id, defs[id], look, k) : `<span class="dchip deck-stack ${look ? 'is-look' : ''}" draggable="true" data-defid="${id}" ${look ? `data-look="${escapeAttr(look)}" style="${lookStyle(id, look)}"` : ''} title="${escapeAttr(defs[id].name + (look ? ' (' + lookLabel(id, look) + ')' : ''))} ×${k}: click to add one, Shift+click to take one out">${stackHTML(cardTileHTML(defs[id], {inPlay:true, extraClass: lookTileClass(id, look), size:'full'  }), k, '×' + k)}${look ? `<span class="look-tag" aria-hidden="true">${look === 'shiny' ? '✦' : '🎨'}</span>` : ''}<button type="button" class="dchip-minus" data-minus="${id}" ${look ? `data-minus-look="${escapeAttr(look)}"` : ''} aria-label="Take one ${escapeAttr(defs[id].name)} out" title="Take one out">−</button></span>`;
    return (plainN > 0 ? chip('', plainN) : '') + Object.keys(looks).map(k=> chip(k, looks[k])).join(''); }).join('') || '<span class="empty-hint">No cards yet — add some below.</span>';
  listEl.querySelectorAll('.dchip:not(.is-look)').forEach(el=> el.insertAdjacentHTML('beforeend', deckSwapCornerHTML(el.dataset.defid, defs[el.dataset.defid])));
  const baseSort = cfSort;
  const sortFn = (a,b)=>{ if(lvlMode==='sort'){ const d = (myCardLevels[b]||0) - (myCardLevels[a]||0); if(d) return d; } return baseSort(a, b); };
  const allIds = (defs[HERO_ID] ? [HERO_ID] : []).concat(getDraftableIds())
    .filter(id=> cfMatch(defs[id], deckCfState))
    .filter(id=> !kind || defs[id].type===kind)
    .filter(id=> !q || defs[id].name.toLowerCase().includes(q))
    .filter(id=> !minLvl || (myCardLevels[id]||0) >= minLvl);
  document.getElementById('myDeckPool').classList.toggle('show-levels', !!lvlMode); document.getElementById('myDeckPool').classList.toggle('ui35-cmp', compact);
  const unlockedIds = allIds.filter(id=>!defs[id].locked && ownedForDeck(id)).sort(sortFn);
  const lockedIds = allIds.filter(id=>defs[id].locked).sort(sortFn);
  document.getElementById('myDeckPool').innerHTML =
    (unlockedIds.map(id=>{
      return compact ? ui35PoolTileHTML(id, defs) : neDeckPoolStackHTML(id, defs);
    }).join('') || `<p class="empty-hint">${q ? escapeHtml(TX('ui.editor-no-match', {q})) : 'No cards match. Win fights and open packs to collect more.'}${q || kind || lvlMode || cfActiveCount(deckCfState) ? ` <button type="button" class="btn small" id="deckClearBtn">${escapeHtml(TX(q ? 'ui.editor-clear-search' : 'ui.tx-clear-filters'))}</button>` : ''}</p>`);
  { const fb = document.getElementById('dkFiltersBtn'); if(fb) fb.classList.toggle('primary', !!(kind || lvlMode)); }
  { const cb = document.getElementById('deckClearBtn'); if(cb) cb.onclick = ()=>{ [searchEl, kindEl, lvlEl].forEach(el=>{ el.value = ''; el.dispatchEvent(new Event('input')); }); const c = document.getElementById('dkClear'); if(c && !c.disabled) c.click(); else renderMyDeckPanels(); }; }
  { const after = ()=>{ saveMyDeck(); renderMyDeckPanels(); };
    const fast = id=>{ const prev = myDeckCounts[id] | 0; return ()=>{ { const p = deckCopyPicks(id), n = myDeckCounts[id] | 0; if(p.length > n) setDeckCopyPicks(id, p.slice(0, n)); }   saveMyDeck(); if(!tentQuickCount(id, prev)) renderMyDeckPanels(); }; };
    const lookClick = (e, id, look)=>{
      const remove = !!e.shiftKey, cur = deckLooksFor(id);
      if(remove){ if(!(cur[look] > 0)) return; deckCardClick({shiftKey:true}, id, myDeckCounts, '#myDeckPool', '#myDeckList', ()=>{ setDeckLook(id, look, -1); after(); }, true); return; }
      const st = lookStock(id), have = look === 'shiny' ? st.shiny : (st.skins[look.slice(5)] ? 1 : 0), used = myDeckCounts[id] | 0;
      const plainRoom = st.plain === Infinity ? Infinity : st.plain - (used - deckLookCount(cur)) - Object.keys(cur).filter(k=> k.startsWith('skin:')).length;
      if((cur[look] | 0) >= have || (look !== 'shiny' && plainRoom <= 0)){ const el = document.querySelector(`#myDeckPool .look-stack[data-look="${cssEsc(look)}"][data-lookid="${cssEsc(id)}"]`); denyShake(el); if(el) floatText(el, look === 'shiny' ? _t('All in your deck') : _t('No plain copy left to dress'), 'debuff'); return; }
      deckCardClick({}, id, myDeckCounts, '#myDeckPool', '#myDeckList', ()=>{ setDeckLook(id, look, +1); after(); }, true);
    };
    neLookClick = lookClick;
    neFanAddCopy = (id, uid, btn)=>{ const c = copyByUid(id, uid); if(!c) return;
      if(neDeckFull(id)){ denyShake(btn); floatText(btn, id === myLeaderId ? '👑 ' + _t('Your leader') : _t('Max {n} per deck', {n: maxCopiesForRarity((getCardDefs()[id] || {}).rarity)}), 'debuff'); return; }
      deckCardClick({}, id, myDeckCounts, '#myDeckPool', '#myDeckList', ()=>{ const p = deckCopyPicks(id).filter(u=> u !== uid); p.push(uid); setDeckCopyPicks(id, p.slice(-(myDeckCounts[id] | 0)));
        if(c.shiny){ const lk = deckLooksFor(id); if((lk.shiny | 0) < (myDeckCounts[id] | 0)) setDeckLook(id, 'shiny', +1); } after(); }, true); };
    document.querySelectorAll('#myDeckList .dchip').forEach(el=>{ const id = el.getAttribute('data-defid'), look = el.getAttribute('data-look');
      el.addEventListener('click', e=>{ if(e.target.closest('.dchip-swap')){ e.stopPropagation(); openDeckSwapSheet(id); return; } if(e.target.closest('.dchip-minus')){ e.stopPropagation(); if(look) lookClick({shiftKey:true}, id, look); else deckCardClick({shiftKey:true}, id, myDeckCounts, '#myDeckPool', '#myDeckList', fast(id), true); return; } if(look) lookClick(e, id, look); else deckCardClick(e, id, myDeckCounts, '#myDeckPool', '#myDeckList', fast(id), true); });
      el.addEventListener('contextmenu', e=>{ e.preventDefault(); if(look) lookClick({shiftKey:true}, id, look); else deckCardClick({shiftKey:true}, id, myDeckCounts, '#myDeckPool', '#myDeckList', fast(id), true); }); });
    document.querySelectorAll('#myDeckPool .ui35-pool-tile').forEach(el=>{ const id = el.getAttribute('data-defid');
      el.addEventListener('click', e=> deckCardClick(e, id, myDeckCounts, '#myDeckPool', '#myDeckList', fast(id), true));
      el.addEventListener('contextmenu', e=>{ if(!(myDeckCounts[id] > 0)) return; e.preventDefault(); deckCardClick({shiftKey:true}, id, myDeckCounts, '#myDeckPool', '#myDeckList', fast(id), true); }); });
    document.querySelectorAll('#myDeckPool .look-stack').forEach(el=>{ const id = el.dataset.lookid, look = el.dataset.look; const t = el.querySelector('.card-tile'); if(t) t.classList.add('is-look-tile');
      el.addEventListener('click', e=>{ e.stopPropagation(); lookClick(e, id, look); }, true);
      el.addEventListener('contextmenu', e=>{ e.preventDefault(); e.stopPropagation(); lookClick({shiftKey:true}, id, look); }, true); });
    document.querySelectorAll('#myDeckPool .card-tile:not(.locked)').forEach(el=>{ el.title = (el.title ? el.title + ' · ' : '') + 'Click: add one · Shift+click: take one out';
      el.addEventListener('contextmenu', e=>{ const id = el.getAttribute('data-defid'); if(!(myDeckCounts[id] > 0)) return; e.preventDefault(); deckCardClick({shiftKey:true}, id, myDeckCounts, '#myDeckPool', '#myDeckList', fast(id), true); }); });
  document.querySelectorAll('#myDeckPool .card-tile:not(.locked):not(.is-look-tile)').forEach(el=> el.addEventListener('click', (e)=>{ const id=el.getAttribute('data-defid');
    deckCardClick(e, id, myDeckCounts, '#myDeckPool', '#myDeckList', fast(id), true); })); }
  document.querySelectorAll('#myDeckList .dchip, #myDeckPool .card-tile:not(.locked), #myDeckPool .ui35-pool-tile').forEach(el=>{
    el.setAttribute('draggable', 'true');
    el.addEventListener('dragstart', e=> e.dataTransfer.setData('text/plain', el.getAttribute('data-defid')));
  });
  wireCardTileFlourish(document.getElementById('myDeckPool'));
  { const pool = document.getElementById('myDeckPool'); if(pool){ pool.classList.toggle('ne-show-limits', !!neShowLimits); neWirePoolFan(pool); } neFanRefresh(); }
}
function groundEffect(biome, tier){ void biome; void tier; return null; }
function arenaDayNumber(d){ return Math.floor(((d || new Date()).getTime() - new Date().getTimezoneOffset()*60000) / 86400000); }
function arenaExtraRows(rs){
  const r = (rs && rs.rules) || {}, out = [], add = (key, icon, name, text, short)=> out.push({key, icon, name, text, tip:'', short});
  if(Number(r.lumberEvery) > 0){ const n = Number(r.lumberEvery); add('lumberEvery', n === 2 ? '🪓' : '🪵', n === 2 ? 'Lumber Rush' : n === 3 ? 'Timber Fair' : 'Timber Drop', `Both sides gain 1 Lumber every ${n} rounds (the first on round ${n + 1}), on top of what cards give.`, `+1 Lumber every ${n} rounds`); }
  if(r.phase === 'day') add('midsummer', '☀️', 'Midsummer', 'Day all match: Diurnal units have their bonus all fight, and night never falls.', 'Always day');
  if(r.phase === 'nightFirst') add('dusk', '🌆', 'Dusk Start', `The match starts at night; day comes after round ${Number(r.phaseLen) || 3}, then they alternate.`, 'Starts at night');
  if((r.phase === 'cycle' || r.phase === 'nightFirst') && Number(r.phaseLen) === 1) add('restless', '🌀', 'Restless Sky', 'Day and night flip every round.', 'Day and night flip each round');
  if(Number(r.firstBlood) > 0) add('firstBlood', '🩸', 'First Blood', `The first Speed 2 unit to attack each round, on either side, hits +${r.firstBlood}.`, `First Speed 2 hit +${r.firstBlood}`);
  if(Number(r.actions) > 1) add('actions', '⚡', 'Double Time', `Each side plays ${r.actions} cards a turn.`, `${r.actions} cards a turn`);
  if(rs && rs.battleMode === 'gravity') add('collapse', '🧱', 'Collapse', 'When a card falls, the cards beside it slide toward the centre.', 'Cards slide to the centre');
  return out;
}
async function afterPlayerActionCore(m, actingPid, opts){
  { const pl = m.players[actingPid || 1], tinyMore = !!(pl && pl.playedThisTurn && !(opts && opts.pass) && m.mode !== 'liveRanked' && m.mode !== 'pc' && actingPid === viewerHandPid(m) && bloom2TinyLeft(m, pl));
    if(pl && (tinyMore || (!pl.playedThisTurn && (pl.playsThisTurn||0) > 0 && m.engine.actionsPerTurn && m.engine.actionsPerTurn() > 1 && pl.hand.some(h=> m.engine.canPlay(pl, h.defId, h.uid))))){
    m._needsCommit = false;
    fightSafe(renderBoard, 'renderBoard'); fightSafe(renderHand, 'renderHand'); fightSafe(updateControlsDisabled); fightSafe(renderHUD, 'renderHUD');
    if(m.playerArrivalEvents) waitForBoardEntrances(1400).then(()=>{ if(matchState===m) replayAiArrivalEvents(m); });
    return; } }
  if(m.mode!=='pc' && m.mode!=='liveRanked'){
    if(m.mode!=='pvp' && m._aiActedRound !== m.round){ m._aiActedRound = m.round; fightSafe(aiActNow, 'aiActNow'); }
    fightSafe(renderBoard, 'renderBoard'); fightSafe(renderHand, 'renderHand'); fightSafe(updateControlsDisabled); fightSafe(renderHUD, 'renderHUD');
    try{ await waitForBoardEntrances(1400); }catch(e){ console.error('[fight] waitForBoardEntrances failed', e); }
    try{ await replayAiArrivalEvents(m); }catch(e){ console.error('[fight] replayAiArrivalEvents failed', e); }
    await sleep(180);
    if(matchState !== m) return;
    await resolveRound();
    return;
  }
  m.turnDone[actingPid] = true;
  const other = actingPid===1 ? 2 : 1;
  if(!m.turnDone[other]){
    m.active = other;
    if(m.mode==='pc') m.awaitingPass = true;
    renderMatchUI();
    if(m.mode==='liveRanked') broadcastLiveState();
    return;
  }
  m.awaitingPass = false;
  fightSafe(renderBoard, 'renderBoard'); fightSafe(renderHand, 'renderHand'); fightSafe(updateControlsDisabled); fightSafe(renderHUD, 'renderHUD');
  await waitForBoardEntrances(1400);
  await sleep(180);
  await resolveRound();
  if(m.mode==='liveRanked') broadcastLiveState();
}
function stampedeFacingHTML(m, uid, f, src, sr, cx, cy){
  try{ if(!f || f.foes.length !== 1) return '';
    const defs = getCardDefs(), me = [1,2].map(p=> allCardsOnBoard(m.players[p]).find(c=> String(c.uid)===String(uid))).find(Boolean);
    if(!me || !((defs[me.defId]||{}).effects||{}).overwhelm) return '';
    const foe = allCardsOnBoard(m.players[f.pid===1 ? 2 : 1]).find(c=> String(c.uid)===String(f.foes[0])), fEl = boardCardEl(f.foes[0]);
    const rib = document.querySelector(`.battlefield .bf-hp[data-hpribbon="${f.pid===1 ? 'B' : 'A'}"]`);
    if(!foe || !fEl || !rib || !rib.getClientRects().length) return '';
    const atkShown = parseInt(String((src.querySelector('.stats .atk')||{}).textContent || '').replace(/[^\d]/g, ''), 10);
    const hpShown = parseInt(String((fEl.querySelector('.stats .hp')||{}).textContent || '').replace(/[^\d]/g, ''), 10);
    const atk = isFinite(atkShown) ? atkShown : (me.atk != null ? me.atk : (defs[me.defId]||{}).attack || 0);
    const hp = (isFinite(hpShown) ? hpShown : foe.hp || 0) + (foe.tempHp || 0);
    const armor = Number(((defs[foe.defId]||{}).effects||{}).armor) || 0;
    const over = stampedeExpected(atk, hp, armor);
    const fr = fEl.getBoundingClientRect(), rr = rib.getBoundingClientRect();
    const x1 = cx(fr), y1 = cy(fr), X2 = cx({left: Math.max(rr.left + 12, Math.min(rr.right - 12, fr.left + fr.width/2)), width: 0}), y2 = cy(rr);
    let h = `<line class="facing-stampede${over > 0 ? ' is-over' : ''}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${X2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
    if(over > 0){ const ty = f.pid===1 ? y2 + rr.height/2 + 14 : y2 - rr.height/2 - 6; h += `<text class="facing-stampede-n" x="${(X2 + 16).toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="start">🐘 +${over}</text>`;   }
    return h;
  }catch(err){ return ''; }
}
function ownRowCenterEmpty(m){
  if(!m) return false;
  const pid = viewerHandPid(m);
  return m.players[pid].row.center.length===0;
}
function heldCardDef(){ const t = document.querySelector('#handStrip .card-tile.dragging, #leaderWidget.dragging'); return t ? getCardDefs()[t.getAttribute('data-defid')] || {} : null; }
function speedUnlockNews(steps){
  let seen = []; try{ seen = JSON.parse(localStorage.getItem(SPEED_ANNOUNCED_KEY) || '[]') || []; }catch(e){ seen = []; }
  const fresh = (steps || []).filter(s=> s > 1 && !seen.includes(s)); if(!fresh.length) return null;
  try{ localStorage.setItem(SPEED_ANNOUNCED_KEY, JSON.stringify([...new Set(seen.concat(fresh))])); }catch(e){}
  return Math.max(...fresh);
}
function syncFightTimeScale(m){ try{ if(hasGsap()){ gsap.globalTimeline.timeScale(m && m.finishing ? 20 : 1); gsap.ticker.lagSmoothing(m && m.resolving ? 0 : 500, 33); } }catch(e){} }
function rzToggle(m){
  const g = rzGeom(m), s = m._rz; if(!g || !s) return; s.touched = true; s.max = g.zmax;
  const out = s.z > g.lo + (g.zmax - g.lo) / 2; rzTo(m, out ? rzOutView(g) : rzFocus(g, g.zmax), RZ_MS);
  rzRemember({z: out ? g.lo : g.zmax, lo: g.lo, max: g.zmax});
}
function rzUsable(g){ return g.zmax >= g.lo * RZ_MINZ_GAIN; }
function rt1Reset(){ const m = typeof matchState !== 'undefined' ? matchState : null; if(RT1.m !== m){ RT1.m = m; RT1.seen.clear(); RT1.lit.clear(); RT1.rite.clear(); } }
function rt1RiteHTML(c){
  try{ rt1Reset(); const uid = String(c && c.uid); if(!c || c.cageOf) return '';
    if(!rc1InRitual(c)){ if(RT1.rite.has(uid)){ const n = RT1.rite.get(uid); RT1.rite.delete(uid); const live = rt1Live(c); if(live && live.hp > 0) requestAnimationFrame(()=> rt1Lift(boardCardEl(uid), n)); } return ''; }
    const conds = rt1Conds(c); if(!conds || !conds.length) return '';
    const now = performance.now(), T = 1000 + 250 * (conds.length - 1), anim = fxAtLeast('med') && !reducedMotion();
    if(!RT1.seen.has(uid)) RT1.seen.set(uid, now); const first = RT1.seen.get(uid) === now, enterEl = now - RT1.seen.get(uid);
    const lit = RT1.lit.get(uid) || []; conds.forEach((q, i)=>{ if(q.met && lit[i] == null){ lit[i] = first ? -1 : now; if(!first) try{ SoundKit.candleCatch && SoundKit.candleCatch(); }catch(e){} } }); RT1.lit.set(uid, lit); RT1.rite.set(uid, conds.length);
    return rt1RiteMarkup(conds, {enterEl: anim && enterEl < T + 400 ? enterEl : null, litEl: conds.map((q, i)=> anim && lit[i] > 0 && now - lit[i] < 650 ? now - lit[i] : null)});
  }catch(e){ return ''; }
}
function rt1Lift(el, n){
  if(!el || !fxAtLeast('med') || reducedMotion()) return; const t = el.querySelector('.card-tile') || el, r = t.getBoundingClientRect(); if(!r.width) return;
  const box = document.createElement('div'); box.className = 'rt1-lift'; box.setAttribute('aria-hidden', 'true');
  box.style.cssText = `left:${r.left}px; top:${r.top}px; width:${r.width}px; height:${r.height}px;`;
  box.innerHTML = '<i class="rt1-veil"></i>' + rt1Corners(n || 1).map(p=> `<b class="rt1-flare" style="left:${p[0].toFixed(1)}%; top:${p[1].toFixed(1)}%"></b>`).join(''); document.body.appendChild(box);
  try{ (SoundKit.riteLift || SoundKit.grace)(); }catch(e){}
  const end = ()=> box.remove(); try{ const a = box.querySelector('.rt1-veil').animate([{opacity: 1}, {opacity: 0}], {duration: 600, easing: 'ease-out', fill: 'forwards'}); a.onfinish = end; }catch(e){} setTimeout(end, 1000); }
function updateChargeBadge(uid, left, fired){
  const el = boardCardEl(uid); if(!el) return; const tile = el.querySelector('.card-tile'); if(!tile) return;
  let b = tile.querySelector('.chargebadge');
  if(!b){ const c = currentCardByUid(uid) || liveEngineCardByUid(uid); const d = c && getCardDefs()[c.defId]; const html = d ? chargeBadgeHTML(Object.assign({}, c, {chargeLeft:left}), d) : ''; if(!html) return; tile.insertAdjacentHTML('afterbegin', html); b = tile.querySelector('.chargebadge'); }
  const n = Number(b.getAttribute('data-charge-n'))||1, num = b.querySelector('.wait-num'), fg = b.querySelector('.wait-ring-fg');
  if(num) num.textContent = left; if(fg){ const circ = 2*Math.PI*8; fg.style.strokeDashoffset = (circ * (1 - Math.max(0, Math.min(1, left / n)))).toFixed(2); }
  b.classList.remove('charge-fire', 'tick-pulse'); void b.offsetWidth; b.classList.add(fired ? 'charge-fire' : 'tick-pulse'); setTimeout(()=> b.classList.remove('charge-fire', 'tick-pulse'), 700);
}
function fogWrapClasses(f){ const k = f.peek && f.peek.kind; return 'is-fogged' + (k === 'atk' ? ' fog-show-atk' : '') + (k === 'hp' ? ' fog-show-hp' : '') + (k === 'skill' ? ' fog-show-skill' : ''); }
function fogTileOpts(f){ const k = f.peek && f.peek.kind; return {atk: k === 'atk', hp: k === 'hp', skill: k === 'skill' ? f.peek.skill : null}; }
function fightTreatedDef(d, pid){ return (d && d.art && fightTreatmentKind(pid)==='boss') ? Object.assign({}, d, {artExtended:true}) : d; }
function ui23HeartOf(c, extra){ return Math.max(0, (Number(c.hp) || 0) + (extra || 0)) + vis3ShieldAmount(c); }
function ui11ShieldChipGone(chip){ try{ const pg = chip.closest('.bc-item'); if(pg){ pg.innerHTML = ''; pg.classList.add('is-empty'); return; }   const slot = chip.closest('.abadge') || chip, strip = slot.parentElement; slot.remove(); if(strip && strip.classList.contains('badges') && !strip.querySelector('.abadge, .badge-cycle')) strip.remove(); }catch(e){} }
function vis4ShieldHit(el){
  if(!el || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  const {r} = vis4ShieldRect(el), rip = vis4ShieldRect(el, 'is-ripple').r;
  gsap.timeline({onComplete:()=> r.remove()}).to(r, {opacity:1, duration:.06}).to(r, {opacity:0, duration:.42, delay:.16, ease:'power1.in'});
  gsap.timeline({onComplete:()=> rip.remove()}).to(rip, {opacity:.9, duration:.05}).to(rip, {scale:1.12, opacity:0, duration:.5, ease:'power2.out'});
  try{ const t = el.querySelector('.card-tile') || el; t.animate([{filter:'brightness(1)'}, {filter:'brightness(1.25)'}, {filter:'brightness(1)'}], {duration:260}); }catch(e){}
}
function ui30TickCls(uid, kind){ const t = uid != null && UI30_TICK[uid + ':' + kind]; return (t && Date.now() - t < 450 && ui30TickOn()) ? ' ui30-tick' : ''; }
function trCrownHTML(c, d){ if(!c || !c.crowned) return '';
  const tip = TX('ui.crown-badge', {skills: grantText(kinglyOfApp((d && d.effects) || {}))});
  return `<span class="crown-badge" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">👑</span>`; }
function trGoldPillId(side){ return 'hudGoldPill' + (trSideMine(side) ? '' : 'Enemy'); }
function openExileCastPanel(){
  const m = matchState; if(!m || m.over || m.resolving) return;
  const pid = myPidInMatch(m), pl = m.players[pid], defs = getCardDefs();
  const rows = pl.exile.map((e, i)=>{ const d = defs[e.defId] || {name:e.defId}; const can = m.engine.canCastFromExile && m.engine.canCastFromExile(pl, e.defId) && m.mode!=='liveRanked';
    const bw = d.effects && d.effects.beware;
    return `<div class="exile-row"><span class="exile-ico">${d.icon||'🃏'}</span><span class="exile-nm">${escapeHtml(d.name||'')}</span>${bw ? `<small>Beware ${bw}</small>` : ''}${can ? `<button class="btn small primary" data-exile-cast="${i}">Cast</button>` : ''}</div>`; }).join('') || '<p class="panel-sub">Nothing here yet.</p>';
  const ov = document.createElement('div'); ov.className = 'modal-overlay exile-overlay';
  ov.innerHTML = `<div class="modal exile-modal" role="dialog" aria-modal="true" aria-label="Your Removal Zone"><h3>🌫 Your Removal Zone</h3><p class="panel-sub">Darkness ★ ${pl.devilry||0} · Echoes 🕯️ ${pl.echoes||0}. A Beware card can be cast from here while your Darkness is high enough.</p><div class="exile-list">${rows}</div><div class="modal-actions"><button class="btn" data-exile-close>Close</button></div></div>`;
  document.body.appendChild(ov);
  const close = ()=> ov.remove();
  ov.addEventListener('click', e=>{ if(e.target===ov || e.target.closest('[data-exile-close]')) close();
    const b = e.target.closest('[data-exile-cast]'); if(b){ const ev = []; if(m.engine.castFromExile(m.players, m.sideOf, pid, Number(b.getAttribute('data-exile-cast')), Math.random() < .5 ? 'left' : 'right', m.stats, ev)){ ev.forEach(x=>{ pushLog(x); try{ renderVfxForEvent(x); }catch(err){} }); close(); renderMatchUI(); } else battleToast(TX('toast.no-room-to-cast-it-or'), 'warn'); } });
}
function vis5DangerPlate(bf, name, rl){
  bf.querySelectorAll('.danger-warn').forEach(x=> x.remove());
  const el = document.createElement('div'); el.className = 'danger-warn vis5-danger' + (fxAtLeast('med') && !reducedMotion() ? '' : ' is-calm'); el.setAttribute('role', 'alert');
  el.innerHTML = `<i class="dw-edge" aria-hidden="true"></i><i class="dw-sweep" aria-hidden="true"></i><div class="dw-plate"><span class="dw-sign" aria-hidden="true">⚠️</span><span class="dw-txt"><b class="dw-head">${escapeHtml(TX('ui.vis5-danger'))}</b><span class="dw-name">${escapeHtml(name)} is here!<small>${escapeHtml(rl)} · watch out</small></span></span><span class="dw-sign" aria-hidden="true">⚠️</span></div>`;
  bf.appendChild(el); setTimeout(()=> el.remove(), 1500);
  try{ SoundKit.dangerSting ? SoundKit.dangerSting() : (SoundKit.blindTone && SoundKit.blindTone()); }catch(e){}
}
function boardPosSnapshot(m){
  const out = new Map(); if(!m || !m.players) return out;
  [1,2].forEach(pid=>{ const pl = m.players[pid]; if(!pl || !pl.row) return;
    ['left','center','right'].forEach(lane=> (pl.row[lane]||[]).forEach((c, idx)=>{ if(c && !c.gap && c.uid != null) out.set(String(c.uid), {pid, lane, idx, card:c, hp:c.hp  }); })); });
  return out;
}
async function eng23FeedByUid(uid){
  const m = matchState; if(!eng23TurnOk(m) || !pitchAllowedIn(m)) return;
  const pid = activePlayerId(m), pl = m.players[pid], card = pl.hand.find(h=> h.uid === uid), btn = document.querySelector('[data-eng23-feed]');
  if(!card || !m.engine.eng23CanFeed(pl)){ denyShake(document.querySelector(`.card-tile[data-handuid="${uid}"]`) || btn); return; }
  recordFightAction(m, {a:'feed', uid});
  const feedTile = document.querySelector(`#handStrip .card-tile[data-handuid="${CSS.escape(String(uid))}"]`);
  const ev = [], r = m.engine.feedBramble(m.players, m.sideOf, pid, card, m.stats, ev); if(!r) return;
  if(m.selectedUid === uid) m.selectedUid = null;
  fightSafe(()=> ui16PitchToGrave(m, feedTile, {defId: card.defId, gains: []}), 'feed flight');
  fightSafe(()=>{ try{ SoundKit.healTone && SoundKit.healTone(); }catch(e){} ev.forEach(x=>{ try{ pushLog(x); renderVfxForEvent(x); }catch(e){} }); }, 'feed presentation');
  await eng23AfterAct(m, pid);
}
async function eng23AimedBolt(slot){
  const m = matchState; if(!eng23TurnOk(m)) return; const pid = activePlayerId(m);
  recordFightAction(m, {a:'aimedBolt', slot});
  const ev = [], r = m.engine.aimedBolt(m.players, m.sideOf, pid, slot, m.stats, ev); if(!r) return;
  fightSafe(()=>{ ev.forEach(x=>{ try{ pushLog(x); renderVfxForEvent(x); }catch(e){} }); }, 'aimed bolt presentation');
  await eng23AfterAct(m, pid);
}
function sweepAllowed(mapId, nodeKey){ const nid = conquestNodeId(mapId, nodeKey); if(!nodeBestRankS(mapId, nodeKey)) return false;
  return (autoTier('sweep') && autoSNodes().has(nid)) || autoTier('autoSweep'); }
function fightAnimating(){ try{
  if(window.gsap && gsap.globalTimeline.getChildren(true, true, false).some(t=> t.isActive() && t.repeat() !== -1)) return true;
  return document.getAnimations().some(a=> a.playState === 'running' && isFinite(a.effect && a.effect.getComputedTiming().endTime)); }catch(e){ return false; } }
function dbgPhase(m){ return !m ? '' : m.over ? 'over' : m._upkeep ? 'upkeep' : m.resolving ? 'fight' : m._coachWait ? 'lesson' : m._committing ? 'commit' : 'turn'; }
function updateCastleCracks(el, hp, maxHp){
  const tile = el.classList.contains('card-tile') ? el : el.querySelector('.card-tile'); if(!tile) return;
  const prev = [1,2,3].find(n=> tile.classList.contains('crack-'+n)) || 0;
  const next = crackStage(hp, maxHp);
  if(next > 0 || tile.classList.contains('has-pfx-cracks')) pfxCastleCracks(tile, hp, maxHp, next > prev);
  if(next===prev) return;
  tile.classList.remove('crack-0','crack-1','crack-2','crack-3'); tile.classList.add('crack-'+next);
  if(next>prev && next>0){
    const r = tile.getBoundingClientRect();
    for(let i=0;i<3;i++){
      const d = document.createElement('span'); d.className = 'castle-dust'; d.setAttribute('aria-hidden','true');
      d.style.position = 'fixed'; d.style.left = (r.left + r.width*(0.3+i*0.2))+'px'; d.style.top = (r.top + r.height*0.5)+'px';
      d.style.animationDelay = (i*60)+'ms'; document.body.appendChild(d); setTimeout(()=> d.remove(), 1400);
    }
    tile.classList.remove('crack-new'); void tile.offsetWidth; tile.classList.add('crack-new');
    setTimeout(()=> tile.classList.remove('crack-new'), 520);
  }
}
function hqRibbonFloatAnchor(side){
  const rib = document.querySelector(`.battlefield .bf-hp[data-hpribbon="${side}"]`);
  if(!rib || !rib.getClientRects().length) return null;
  const r = rib.getBoundingClientRect(); if(!r.width) return null;
  const track = rib.querySelector('.bf-hp-track'), tr = track && track.getClientRects().length ? track.getBoundingClientRect() : null;
  const bar = tr && tr.width > 0 ? tr : r;
  const x = hqFillEndX(rib, bar), y = bar.top + bar.height/2;
  const a = document.createElement('div'); a.className = 'hq-float-anchor'; a.setAttribute('aria-hidden', 'true');
  a.style.cssText = `position:fixed; width:0; height:0; z-index:1100; pointer-events:none; left:${x.toFixed(1)}px; top:${y.toFixed(1)}px;`;
  document.body.appendChild(a); setTimeout(()=> a.remove(), 2200);
  return a;
}
function updateHqHpDisplay(side, hpOverride){
  const m = matchState; if(!m) return;
  const pid = side==='A' ? 1 : 2;
  const hq = m.players[pid].hq;
  if(hpOverride===undefined && m.resolving && m.displayHqHp && m.displayHqHp[side] != null) hpOverride = m.displayHqHp[side];
  const hp = hpOverride!==undefined ? hpOverride : hq.hp;
  const el = hqTileEl(side); if(!el) return;
  const fill = el.querySelector('.castle-hp-bar-oncard-fill');
  if(fill) fill.style.width = Math.max(0,(hp/hq.maxHp)*100)+'%';
  const hpText = el.querySelector('.hp');
  const own = (castleCharOf(m, pid) || {}).health;
  if(hpText) hpText.innerHTML = `<i class="sg">❤</i>${hpStatHTML(Math.max(0,hp), hp, hq.maxHp, own != null ? own : hq.maxHp)}`;
  updateCastleCracks(el, hp, hq.maxHp);
  updateHpRibbon(side, hp);
  castleShieldSync(side, hpOverride!==undefined && m.displayHqShield ? m.displayHqShield[side] : undefined);
}
function pl2InspireSpent(ev){
  try{ const m = matchState, rc = m && m.replayCards && m.replayCards[ev.attUid]; if(!rc || !(rc.inspired > 0 || rc.inspTokens > 0)) return;
    eng21InspNumFx(ev.attUid, 'spend'); rc.inspired = Math.max(0, (rc.inspired||0) - (ev.amount||0)); rc.inspTokens = Math.max(0, (rc.inspTokens||0) - (ev.tokens||0)); updateCardAtkDisplay(ev.attUid);   try{ updateCardStatusDisplay(ev.attUid); }catch(e){} }catch(e){}
}
function eng21InspPip(c){ const n = c.inspTokens||0; return `<span class="abadge inspired eng21-insp" title="${escapeAttr(TX('ui.eng21-insp-tip', {n, atk: c.inspired != null ? c.inspired : n  }))}" aria-label="${escapeAttr(TX('ui.eng21-insp-tip', {n, atk: c.inspired != null ? c.inspired : n  }))}">📯${n}</span>`; }
function updateCardWaitDisplay(uid, waitRemaining){
  const el = boardCardEl(uid); if(!el) return;
  fx9GuardSync(el, currentCardByUid(uid));
  if(waitRemaining<=0) el.querySelectorAll('.ab-trig.is-off').forEach(b=>{ b.classList.remove('is-off'); b.classList.add('is-waking'); b.title = String(b.title||'').replace(' (off for now: it is Waiting, Stunned, Frozen or Asleep)', ''); });
  const badge = el.querySelector('.waitbadge'); if(!badge) return;
  const total = Math.max(1, Number(badge.getAttribute('data-wait-total'))||waitRemaining||1);
  const frac = Math.max(0, Math.min(1, waitRemaining/total));
  const fg = badge.querySelector('.wait-ring-fg');
  if(fg){
    const r = 8, circumference = 2*Math.PI*r;
    fg.style.strokeDasharray = circumference.toFixed(2);
    fg.style.strokeDashoffset = (circumference*(1-frac)).toFixed(2);
  }
  const numEl = badge.querySelector('.wait-num');
  if(numEl) numEl.textContent = waitRemaining + (((currentCardByUid(uid)||{}).frozen)|0);
  if(fxAtLeast('low')){ const g = document.createElement('span'); g.className = 'wait-flip'; g.textContent = '⏳'; g.setAttribute('aria-hidden', 'true'); badge.appendChild(g); setTimeout(()=> g.remove(), 760); }
  badge.classList.remove('tick-pulse'); void badge.offsetWidth;
  badge.classList.add('tick-pulse');
  setTimeout(()=> badge.classList.remove('tick-pulse'), 420);
}
function deathStyleFor(uid){
  const m = matchState, rc = m && m.replayCards && m.replayCards[uid];
  const d = rc ? getCardDefs()[rc.defId] : null;
  const hurt = (m && m.lastHurtBy && m.lastHurtBy[uid]) || '';
  const fiery = d && (d.dmgType==='heat' || (d.archetypes||[]).includes('Volcanic') || (d.resist||[]).includes('heat') && (d.archetypes||[]).includes('Elemental'));
  if(hurt==='heat' || (fiery && hurt!=='cold')) return 'burn';
  if(hurt==='poison' || hurt==='acid' || hurt==='decay') return 'poison';
  if(hurt==='cold') return 'cold';
  if(hurt==='bleed') return 'bleed';
  return 'fall';
}
function bleedOutVfx(el, ms, tone){
  if(!el || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return false;
  el.style.setProperty('--bleed-ms', ms + 'ms');
  el.style.setProperty('--bleed-c', DEATH_TONES[tone] || DEATH_TONES.bleed);
  const w = document.createElement('span'); w.className = 'bleed-wash'; w.setAttribute('aria-hidden', 'true');
  if(tone === 'poison'){ for(let i = 0; i < 8; i++){ const b = document.createElement('b'); b.className = 'poison-bub'; b.style.left = (10 + i*11 + Math.random()*6) + '%';
    b.style.setProperty('--pb-s', (0.7 + Math.random()*0.7).toFixed(2)); b.style.animationDelay = Math.round(ms*(0.05 + i*0.07) + Math.random()*60) + 'ms'; w.appendChild(b); } }
  else for(let i = 0; i < 4; i++){ const dr = document.createElement('i'); dr.style.left = (18 + i*21 + Math.random()*8) + '%'; dr.style.animationDelay = Math.round(ms*(0.25 + i*0.11)) + 'ms'; w.appendChild(dr); }
  const tile = el.querySelector('.card-tile');
  if(tile){ const tint = document.createElement('span'); tint.className = 'bleed-tint'; tint.setAttribute('aria-hidden', 'true'); tile.appendChild(tint); }
  el.appendChild(w);
  el.classList.add('bleeding', 'bleed-' + (tone || 'bleed'));
  return true;
}
function enemyLeaderLandMs(){ try{ const mult = (matchState && matchState.speedMult) || 1, handDur = Math.max(0.12, entranceCardTweenDur(mult)*0.62); return Math.round(Math.max(.12, handDur*0.82)*1000); }catch(e){ return 380; } }
async function castleCrumble(el){
  if(!el || !el.isConnected) return;
  if(reducedMotion() || !fxAtLeast('med')){ el.classList.add('castle-fallen'); noteCastleGone(el.getAttribute('data-hq')); return; }
  if(window.FX && FX.C && FX.C.castleSink && hasGsap()){
    const gtl = gsap.globalTimeline, ts0 = gtl.timeScale(); gtl.timeScale(1);
    try{ SoundKit.castleCollapse ? SoundKit.castleCollapse() : (SoundKit.thud && SoundKit.thud()); }catch(e){}
    await Promise.race([FX.C.castleSink(el, {host: document.querySelector('.battlefield')}), sleep(3200)]).catch(()=>{});
    if(gtl.timeScale() === 1) gtl.timeScale(ts0);
    el.classList.add('castle-fallen'); noteCastleGone(el.getAttribute('data-hq') || (el.closest('[data-hq]') || {getAttribute:()=>null}).getAttribute('data-hq')); await sleep(250); return; }
  if(window.ProcFX && ProcFX.crumble){ const tile = el.classList.contains('card-tile') ? el : el.querySelector('.card-tile');
    if(tile){ try{ SoundKit.thud ? SoundKit.thud() : (SoundKit.quick && SoundKit.quick()); }catch(e){}
      const gtl = window.gsap && gsap.globalTimeline, ts0 = gtl ? gtl.timeScale() : 1, t0 = performance.now();
      if(gtl) gtl.timeScale(1);
      await new Promise(res=>{ let done = false; const fin = ()=>{ if(!done){ done = true; res(); } };
        try{ ProcFX.crumble(tile, {seed: tile.dataset.pfxSeed || 'castle', duration: 1.8, onDone: fin}); }catch(e){ fin(); } setTimeout(fin, 3200); });
      const left = 2400 - (performance.now() - t0); if(left > 0) await sleep(left);
      if(gtl && gtl.timeScale() === 1) gtl.timeScale(ts0);
      el.classList.add('is-crumbled'); await sleep(450); return; } }
  const r = el.getBoundingClientRect(); if(!r.width) return;
  const layer = document.createElement('div'); layer.className = 'crumble-layer'; layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = `left:${r.left}px; top:${r.top}px; width:${r.width}px; height:${r.height}px;`;
  document.body.appendChild(layer);
  layer.innerHTML = '<i class="crumble-crack"></i><i class="crumble-dust"></i>' + Array.from({length:22}, (_, i)=>{
    const x = (i * 37) % 100, sz = 6 + (i * 7) % 12, dx = ((i * 53) % 60) - 30, rot = ((i * 97) % 300) - 150, dl = (i % 7) * 45 + 380;
    return `<b class="crumble-stone" style="left:${x}%; top:${10 + (i * 29) % 60}%; width:${sz}px; height:${Math.round(sz*0.8)}px; --dx:${dx}px; --rot:${rot}deg; animation-delay:${dl}ms"></b>`; }).join('');
  el.classList.add('is-crumbling');
  try{ SoundKit.thud ? SoundKit.thud() : (SoundKit.quick && SoundKit.quick()); }catch(e){}
  await sleep(1500);
  el.classList.add('is-crumbled');
  setTimeout(()=> layer.remove(), 900);
  await sleep(450);
}
function skyToneOf(m, ph){
  if(ph === 'night') return 'night';
  if(ph === 'twilight') return 'dusk';
  if(ph !== 'day') return null;
  try{ const pm = m.engine.getPhaseMode ? m.engine.getPhaseMode() : 'cycle'; if(pm !== 'cycle' && pm !== 'nightFirst') return 'day';
    const PL = m.engine.getPhaseLen ? m.engine.getPhaseLen() : 3; if(PL < 2) return 'day';
    const zs = m.engine.getZeitStart ? m.engine.getZeitStart() : null, rr0 = zs != null ? Math.max(0, (m.round||1) - zs) : Math.max(1, m.round||1) - 1;
    const si = m.engine.phaseStepInfo ? m.engine.phaseStepInfo(m.round||1) : null;
    const rip = si ? si.idx : (rr0 % PL) + 1, len = si ? si.len : PL;
    return rip === 1 && (m.round||1) > 1 ? 'dawn' : rip === len ? 'dusk' : 'day'; }catch(e){ return 'day'; }
}
function skyPhaseLayers(bf, sky, pe, elapsed){
  const ease = SKY_PHASE_EASE, anim = (el, kf, o)=>{ try{ return el.animate(kf, Object.assign({fill:'forwards', easing:ease}, o)); }catch(e){ return null; } };
  bf.querySelectorAll(':scope > .sky-fx.sky-out, :scope > .sky-fx.sky-creep, :scope > .sky-fx.sky-sweep').forEach(x=>{ if(x !== sky) x.remove(); });
  sky.className = pe.from + ' sky-out'; sky.style.transition = 'none';
  const a0 = anim(sky, [{opacity:1, offset:0, easing:'linear'}, {opacity:1, offset:.25, easing:ease}, {opacity:0, offset:1}], {duration:SKY_PHASE_MS, delay:-elapsed, easing:'linear'}); if(a0) a0.onfinish = ()=> sky.remove(); else sky.remove();
  const nw = document.createElement('div'); nw.setAttribute('aria-hidden', 'true'); nw.className = pe.to; nw.style.transition = 'none'; sky.after(nw);
  const a1 = anim(nw, [{opacity:0, offset:0, easing:ease}, {opacity:1, offset:.8}, {opacity:1, offset:1}], {duration:SKY_PHASE_MS, delay:-elapsed, easing:'linear'}); if(a1) a1.onfinish = ()=>{ try{ nw.style.opacity = '1'; a1.cancel(); }catch(e){} nw.style.transition = ''; };
  const C = SKY_CREEP_BV, total = C.ms + C.tail;
  if(elapsed < total){
    const cr = document.createElement('div'); cr.setAttribute('aria-hidden', 'true'); cr.className = pe.to + ' sky-creep'; nw.after(cr);
    const f = C.ms / total;
    anim(cr, [{maskPosition:'76% 0', webkitMaskPosition:'76% 0'}, {maskPosition:'0% 0', webkitMaskPosition:'0% 0'}], {duration:C.ms, delay:-elapsed, easing:ease});
    const a2 = anim(cr, [{opacity:0, offset:0}, {opacity:C.peak, offset:.3}, {opacity:C.peak, offset:f}, {opacity:0, offset:1}], {duration:total, delay:-elapsed, easing:'linear'});
    if(a2) a2.onfinish = ()=> cr.remove(); else cr.remove();
  }
  return nw;
}
function mistLines(m){ return [MISTY_TEXT].concat(mistHidesMoon(m) ? [MISTY_MOON_TEXT] : []); }
function phasePillShows(m){ return !!(dayNightOn(m) && matchPhaseMatters(m) && m.engine.getPhase()); }
function tideMotionPx(k){ return k === 'ebb' ? TIDE_EBB_MOTION : (k === 'flow' || k === 'high') ? TIDE_FLOOD_MOTION : TIDE_MOTION_BASE; }
function setupEnemyBehaviour(m){
  if(m.enemyBehaviour!==undefined) return;
  if(!ENEMY_BEHAVIOUR_MODES.has(m.mode)){ m.enemyBehaviour = null; return; }
  const node = m.conquestNode;
  let b = node && node.enemyBehaviour;
  if(!b && node && /boss|elite|champion/.test(node.kind||'')) b = 'neverSurrender';
  if(!b){ const r = seededRng((currentMatchSeed||1) ^ 0xbe7a)(); b = r < 0.75 ? 'surrender' : 'offerDraw'; }
  m.enemyBehaviour = b;
  const lp = node && LOOP_PRESETS[node.loopUnits];
  m.players[2].loopCards = lp ? lp.ids.slice() : [];
}
async function acceptDrawOffer(){
  const m = matchState; if(!m || m.over || m.resolving || !m.drawOffered) return;
  document.querySelectorAll('.draw-offer').forEach(x=> x.remove());
  m.forcedWinner = 0; m.endReason = 'drawOffer';
  await resolveRound();
}
async function forfeitMatch(){
  const m = matchState; if(!m || m.over || m.resolving || m.resultDecided || !FORFEIT_MODES.has(m.mode)) return;
  if(m.coop && GD.kind !== 'solo') return gdLeaveAsk();
  if(!(await bwConfirm({title:TX('dialog.forfeit-title'), body:TX('dialog.forfeit-body'), okLabel:TX('dialog.forfeit-ok'), focusCancel:true, centre:true}))) return;
  if(matchState !== m || m.over) return;
  if(m.coop) return m.resultDecided ? undefined : gdLeaveRun();
  m.forcedWinner = 2; m.endReason = 'forfeit';
  await resolveRound();
}
function markCoachSeen(id){ try{ if(matchState && /^(g-|pl-|leader|wait)/.test(id)) matchState._lastGuidedRound = matchState.round; }catch(e){} if(id === 'g-hand') setTimeout(()=> document.querySelectorAll('#handStrip .card-tile.tut-hl-cand').forEach(el=> el.classList.add('tut-highlight')), 0); { const i = GUIDED_STEPS.findIndex(st=> st.id===id); if(i >= 0 && matchState && matchState.mode==='tutorial' && !matchState.adminTest){ const tp = loadTutorialProgress(); if((tp.stepIndex||0) < i+1) noteTutorialProgress({level:2, step:id, stepIndex:i+1}); } }
  coachSeen.add(id); if(id === 'tl-what') ['tl-when', 'trig-off', 'trig-on'].forEach(k=> coachSeen.add(k));   try{ localStorage.setItem(COACH_SEEN_KEY, JSON.stringify([...coachSeen])); }catch(e){} }
function tutLeaderWaitEl(){ const c = tutLeaderCard(matchState); const b = c && boardCardEl(c.uid); return (b && b.querySelector('.wait-ring, .waitbadge, [class*="wait"]')) || b || null; }
function firstUncommonEnemy(m){
  const r = m.players[2].row, defs = getCardDefs(), unc = RARITY_TIER_BANDS.indexOf('uncommon');
  return [...r.left, ...r.center, ...r.right].find(c=> c.hp > 0 && !c.gap && defs[c.defId] && defs[c.defId].cardType !== 'structure' && !((defs[c.defId].archetypes||[]).includes('Structure')) && RARITY_TIER_BANDS.indexOf(defs[c.defId].rarity || 'common') >= unc) || null;
}
function syncCoachPhantom(pointer, opts){
  opts = opts || {};
  const m = typeof matchState !== 'undefined' ? matchState : null;
  let held = document.querySelector('#handStrip .card-tile.dragging') || (m && m.selectedUid != null ? document.querySelector(`#handStrip [data-handuid="${m.selectedUid}"]`) : null);
  if(!held && opts.always){ if(opts.pick) held = opts.pick(); else { const tiles = [...document.querySelectorAll('#handStrip .card-tile[data-handuid]')]; held = tiles.find(t=> !t.classList.contains('playable')) || tiles[0] || null; } }
  const want = held && opts.prefer ? opts.prefer() : null, src = (want && want.isConnected && want.classList.contains('playable')) ? want : held;
  const row = document.getElementById(opts.to || 'rowMine');
  if(!src || !row || reducedMotion()){ dropCoachPhantom(); if(pointer) pointer.style.opacity = ''; return; }
  if(coachPhantom && coachPhantom.isConnected && coachPhantom.__src === src) return;
  dropCoachPhantom();
  const hr = src.getBoundingClientRect(), w = Math.min(96, src.offsetWidth || (hr.width || 90) * 0.8);
  const ph = document.createElement('div'); ph.className = 'coach-phantom'; ph.setAttribute('aria-hidden', 'true');
  const ghost = src.cloneNode(true); ghost.classList.remove('dragging', 'armed', 'coach-anchor', 'coach-locked', 'tut-highlight', 'tut-hl-cand'); ghost.style.transform = 'none'; ghost.style.opacity = ''; ghost.style.visibility = '';
  ['id', 'draggable', 'data-handuid', 'tabindex', 'role'].forEach(a=> ghost.removeAttribute(a));
  ph.appendChild(ghost); const hand = document.createElement('span'); hand.className = 'cph-hand'; hand.textContent = '👆'; ph.appendChild(hand);
  ph.style.width = w + 'px'; mountDragGhost(ph, src);
  const slot = !opts.to ? row.querySelector('.slot-target, .center-slot-empty') : null, sr = slot && slot.getBoundingClientRect();
  const tr = (sr && sr.width) ? sr : row.getBoundingClientRect(), phH = ph.offsetHeight || src.offsetHeight || hr.height || 120;
  const sx = hr.left + hr.width/2 - w/2, sy = hr.top, ex = tr.left + tr.width/2 - w/2, ey = tr.top + tr.height/2 - phH/2;
  try{ ph.animate([
      {transform:`translate(${sx}px, ${sy}px) scale(.9)`, opacity:0}, {transform:`translate(${sx}px, ${sy - 12}px) scale(1)`, opacity:.85, offset:.12},
      {transform:`translate(${ex}px, ${ey}px) scale(1)`, opacity:.85, offset:.75}, {transform:`translate(${ex}px, ${ey + 6}px) scale(.96)`, opacity:0}],
      {duration:1500, iterations:Infinity, easing:'ease-in-out'}); }catch(e){ ph.style.transform = `translate(${ex}px, ${ey}px)`; }
  ph.__src = src; coachPhantom = ph; if(pointer) pointer.style.opacity = '0';
}
function cos2FightEnd(m){
  if(!m || m._cos2Done) return; m._cos2Done = true;
  if(COS2_UNCOUNTED.has(m.mode) || m.fxLib || m.testKit || m.adminTest || m.proFight || m.towerReplay) return;
  const side = (m.mode === 'liveRanked' && m.liveMySeat === 2) ? 'B' : 'A', me = side === 'A' ? 1 : 2, won = m.winner === me, defs = getCardDefs();
  let done = 0, taken = 0, hit = 0;
  Object.values(m.stats || {}).forEach(s=>{ if(!s) return; const d = Math.max(0, Number(s.dealt) || 0); if(s.side === side) done += d; else taken += d; });
  (m._csEv || []).forEach(list=> (list || []).forEach(e=>{ if(e && e.type === 'hit' && e.side === side) hit = Math.max(hit, Number(e.dmg) || 0); }));
  const cards = [...new Set(Object.values(m.stats || {}).filter(s=> s && s.side === side).map(s=> String(s.defId || '').split('~')[0]).filter(id=> defs[id]))];
  const pl = m.players && m.players[me], hq = pl && pl.hq, tribes = [];
  try{ if(won && pl && pl.row){ const c = {}; [...pl.row.left, ...pl.row.center, ...pl.row.right].forEach(u=>{ const d = u && defs[u.defId], g = d && d.animal ? animalGroupOf(d.animal) : ''; if(g) c[g] = (c[g] || 0) + 1; });
    Object.keys(c).forEach(g=>{ if(c[g] >= 3) tribes.push(g); }); } }catch(e){}
  const nd = m.mode === 'conquest' ? m.conquestNode : null;
  COS.fightEnd({won, damageDone: done, damageTaken: taken, biggestHit: hit, flawless: !!(won && hq && hq.hp >= hq.maxHp), cards, tribes, road: !!nd, map: nd ? mapNumberOf(nd.mapId) : null});
  if(won && nd){ const f = findConquestNode(nd.mapId, nd.nodeId);
    if(baseKind(((f && f.node) || nd).kind || 'skirmish') === 'skirmish'){ const id = COS.skirmishDrop(cos2HighestMap()); if(id){ cos2Pending.push({id, kind: 'drop'}); cos2ShowSoon(); } } }
}
function cos2SlotFor(it, ctx){
  if(it.category === 'card-skin') return COS.skinSlot(it.card);
  if(it.category !== 'decor') return COS2_SLOT_OF[it.category] || it.category;
  return COS2_DECOR.find(s=> COS.slotOpen(s, ctx) && !COS.worn(s)) || 'decor1';
}
function cos2Art(id){ const [cat, slug] = String(id).split(':'), a = COS2_ART[cat], i = a ? a.indexOf(slug) - 1 : -1; if(cat === 'card-back' && COS.item(id)) return cos2GlyphHTML(COS.item(id)); if(i < 0) return '';
  return `<i class="cos2-art" aria-hidden="true" style="background-image:url(art/expedition/${a[0]}.webp);background-size:${100 * (a.length - 1)}% 100%;background-position:${a.length > 2 ? 100 * i / (a.length - 2) : 0}% 0"></i>`; }
function cos2GlyphHTML(it){
  if(COS2_ART[it.category]) return cos2Art(it.id) || escapeHtml(it.glyph);
  if(it.category === 'banner') return `<i class="ui16-sw is-bg cos2-sw" data-ui16-bg="${escapeAttr(it.legacy)}"></i>`;
  if(it.category === 'border') return `<i class="ui16-sw is-border cos2-sw" data-ui16-border="${escapeAttr(it.legacy)}"></i>`;
  if(it.category === 'name-effect') return cos2NameFxHTML({nameFx: it.legacy}, 'Aa');
  if(it.category === 'card-back') return `<i class="cos2-sw cos2-back bw-back bk-unit${it.source.kind === 'default' ? '' : p3BackCls({back: it})}"></i>`;
  return escapeHtml(it.glyph);
}
function cos2Reveal(p){
  const it = p && COS.item(p.id); if(!it){ cos2ShowSoon(); return; }
  if(p.kind === 'pack' && !p.chest1){ p.chest1 = true; chest1Play([chest1Item(cos2GlyphHTML(it), it.rarity, 0, _t(it.name))]).then(()=> cos2Reveal(p)); return; }
  const ov = document.createElement('div'); ov.className = 'modal-overlay cos2-reveal' + (fxAtLeast('low') && !reducedMotion() ? '' : ' is-still');
  ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', TX(p.kind === 'drop' ? 'ui.cos2-drop' : 'ui.cos2-pack'));
  ov.innerHTML = `<div class="modal cos2-reveal-card" style="--cos-r:${cos2RarColor(it.rarity)}">
    <div class="cos2-reveal-kick">${p.kind === 'drop' ? '✨' : '🎁'} ${escapeHtml(TX(p.kind === 'drop' ? 'ui.cos2-drop' : 'ui.cos2-pack'))}</div>
    <div class="cos2-reveal-item"><span class="cos2-reveal-glyph" aria-hidden="true">${cos2GlyphHTML(it)}</span><b>${escapeHtml(_t(it.name))}</b><small>${escapeHtml(rarityLabelOf(it.rarity))} · ${escapeHtml(TX(COS2_CAT_TX[it.category]))}</small></div>
    <div class="cos2-reveal-btns"><button type="button" class="btn primary" data-act="wear">${escapeHtml(TX('ui.cos2-wear-it'))}</button><button type="button" class="btn" data-act="ok">${escapeHtml(_t('Continue'))}</button></div></div>`;
  document.body.appendChild(ov);
  try{ SoundKit.reward && SoundKit.reward(); }catch(e){}
  const close = ()=>{ ov.remove(); if(cos2Pending.length) cos2ShowSoon(); };
  ov.onclick = e=>{ const b = e.target.closest('button'); if(!b) return;
    if(b.dataset.act === 'wear'){ COS.wear(cos2SlotFor(it, cos2Ctx()), it.id); COS.markSeen([it.id]); cos2SyncAvatar(); try{ livePushProgress(false); }catch(e){} }
    close(); };
  ov.addEventListener('keydown', e=>{ if(e.key === 'Escape'){ e.stopPropagation(); close(); } });
  setTimeout(()=>{ const b = ov.querySelector('[data-act="wear"]'); if(b) b.focus(); }, 30);
}
function econ4WireShelf(body, redraw){
  body.querySelectorAll('[data-econ4-id]').forEach(b=> b.addEventListener('click', ()=>{
    const id = b.dataset.econ4Id, it = COS.item(id); if(!it) return;
    if(COS.isOwned(id)){ COS.wear(cos2SlotFor(it, cos2Ctx()), id); COS.markSeen([id]); cos2SyncAvatar(); try{ livePushProgress(false); }catch(e){} econ4Pend = null; redraw(); const w = body.querySelector(`[data-econ4-id="${CSS.escape(id)}"]`); if(w) w.focus({preventScroll: true}); return; }
    if(b.getAttribute('aria-disabled') === 'true'){ try{ showToast(TX('ui.econ4-need', {n: it.source.price - econ4Laurels()}), 'warn'); }catch(e){} return; }
    if(econ4Pend !== id){ econ4Pend = id; redraw(); const t = body.querySelector(`[data-econ4-id="${CSS.escape(id)}"]`); if(t) t.focus({preventScroll: true}); return; }
    econ4Pend = null; requireSignIn('to buy from the Laurel shelf', ()=>{ econ4Buy(id); redraw(); }); })); }
function cos2StripHTML(){
  const ctx = cos2Ctx(), prof = COS.profile(), c = COS.load(), defs = getCardDefs(), nB = COS.badgeSlots(ctx), nL = COS.statLineSlots(ctx), open = new Set(COS.statsOpen(ctx).map(s=> s.id));
  const ep = expProgPeek(), badges = cos2PinnedBadgesHTML(ctx, ep), lvChip = ep && ep.xp ? expLvChipHTML(ep) : '';
  let coll = ''; if(prof.showCollectionLevel && COS.collectionLevelOpen(ctx)){ const s = collectionStats(); coll = `<span class="cos2-chip" title="${escapeAttr(_t('Collection level'))}"><span aria-hidden="true">📚</span> <b>${Number(s.levelSum || 0).toLocaleString()}</b></span>`; }
  const since = TX('ui.cos2-since', {date: new Date(COS.stats().since).toLocaleDateString()}), retro = new Set(['wins', 'highestMap', 'arenaRating']);
  const lines = prof.statLines.filter(id=> open.has(id) && COS2_STAT_TX[id]).slice(0, nL).map(id=> `<span class="cos2-chip"${retro.has(id) ? '' : ` title="${escapeAttr(since)}"`}><small>${escapeHtml(TX(COS2_STAT_TX[id]))}</small> <b>${escapeHtml(cos2StatValue(id))}</b></span>`).join('');
  const scOpen = COS.unlocked(((COS.catalogue.proposedSlots || [])[0] || {}).unlock, ctx), sd = scOpen && prof.showcaseCard ? defs[prof.showcaseCard] : null;
  const sc = sd && !sd.locked && !sd.test ? `<span class="cos2-show" title="${escapeAttr(TX('ui.cos2-showcase'))}">${cardTileHTML(sd, {inPlay: true})}</span>` : '';
  const isNew = COS.items().some(it=> COS.isNew(it.id, c));
  return `<div class="cos2-strip">${badges}${lvChip}${coll}${lines}${sc}<button type="button" class="btn small pf-rivals" id="pfRivalsBtn">👁 ${escapeHtml(TX('ui.pf-others'))}</button><button type="button" class="btn small cos2-wardrobe-btn${isNew ? ' has-new' : ''}" data-cos2-open="">🎨 ${escapeHtml(TX('ui.cos2-wardrobe'))}</button></div>`;
}
function expLvChipHTML(p){ const n = BramblewoodExProgress.levelOf(p.xp).level, label = TX('ui.ex5-lv', {n});
  return `<span class="cos2-chip ex5-lvchip" role="img" title="${escapeAttr(label)}" aria-label="${escapeAttr(label)}"><span class="ex5-frame" aria-hidden="true">${escapeHtml(expLook('ex-badge-frame'))}</span> <b>${n}</b></span>`; }
function cos2EarnedBadges(ep){ return ACHIEVEMENT_DEFS.filter(d=> myClaimedAchievements.has(d.id)).concat(ep ? BramblewoodExProgress.DATA.achievements.filter(a=> ep.ach[a.id]).map(a=> ({id: 'ex:' + a.id, icon: a.icon, title: a.name})) : []); }
function cos2GridHTML(cat, c, ctx, show){
  const items = COS.catalogue.categories[cat].items.filter(show || (()=> true)), isDecor = cat === 'decor';
  const worn = isDecor ? COS2_DECOR.map(s=> COS.worn(s, c)) : cat === 'card-skin' ? items.filter(it=> COS.worn(COS.skinSlot(it.card), c) === it.id).map(it=> it.id) : cat === 'foil' ? [c.worn.foil] : [COS.worn(COS2_SLOT_OF[cat] || cat, c)];
  const slots = isDecor ? `<div class="cos2-slots">${COS2_DECOR.map((s, i)=>{ const open = COS.slotOpen(s, ctx), w = COS.item(COS.worn(s, c)), spec = (COS.slots().find(x=> x.id === s) || {}).unlock, on = s === cos2DecorSlot;
      return `<button type="button" class="cos2-slot${on ? ' is-on' : ''}" data-cos2-slot="${s}" aria-pressed="${on}" ${open ? '' : 'disabled'}><span aria-hidden="true">${open ? (w ? escapeHtml(w.glyph) : '➕') : '🔒'}</span> ${escapeHtml(TX('ui.cos2-decor-n', {n: i + 1}))}${open ? '' : ` <small>${escapeHtml(cos2HintText(spec))}</small>`}</button>`; }).join('')}</div>` : '';
  const note = cat === 'foil' ? `<p class="cos2-note">${escapeHtml(TX('ui.p3-foil-note'))}</p>`   : COS2_DRAWN.has(cat) ? '' : `<p class="cos2-note">${escapeHtml(TX('ui.cos2-later'))}</p>`;
  const tiles = items.map(it=>{ const own = COS.isOwned(it.id, c), on = worn.includes(it.id), nw = COS.isNew(it.id, c);
    return `<button type="button" class="cos2-tile${own ? '' : ' is-locked'}${on ? ' is-on' : ''}${nw ? ' is-new' : ''}${it.id === cos2Sel ? ' is-sel' : ''}" data-cos-id="${escapeAttr(it.id)}" style="--cos-r:${cos2RarColor(it.rarity)}" aria-pressed="${on}">
      <span class="cos2-glyph" aria-hidden="true">${cos2GlyphHTML(it)}</span><span class="cos2-nm">${escapeHtml(_t(it.name))}</span><span class="sr-only">${escapeHtml(rarityLabelOf(it.rarity))}</span>${on ? `<span class="cos2-on" title="${escapeAttr(TX('ui.cos2-worn'))}">✓</span>` : ''}${own ? '' : `<small class="cos2-hint">🔒 ${escapeHtml(cos2HintText(it.source, it))}</small>`}</button>`; }).join('');
  const sel = cos2Sel ? COS.item(cos2Sel) : null;
  const detail = sel && sel.category === cat && sel.id === 'title:name-words' && COS.isOwned(sel.id, c) && !document.getElementById('cos2Inline') ? `<p class="cos2-detail"><button type="button" class="btn small" data-cos2-editor>✏️ ${escapeHtml(TX('ui.ui16-edit-card'))}</button></p>` : '';
  return `${slots}${note}<div class="cos2-grid">${tiles}</div>${detail}${cat === 'name-effect' ? cos2GradPickerHTML(c) : ''}`;
}
function cos2GradPickerHTML(c){
  const it = COS.item(COS.worn('nameEffect', c)); if(!it || !it.fx || it.fx.kind !== 'gradient') return '';
  const cur = COS.profile().nameGrad, stops = cur || (it.fx.colors || []).filter(x=> /^#[0-9a-f]{6}$/i.test(x)).slice(0, 3), three = stops.length > 2, v = i=> stops[i] || stops[0] || '#ffd56e';
  const inp = i=> `<input type="color" data-cos2-gstop="${i}" value="${escapeAttr(v(i))}" aria-label="${escapeAttr(TX('ui.uq3-grad-stop', {n: i + 1}))}"${i === 2 && !three ? ' hidden' : ''}>`;
  return `<h4 class="cos2-sub">${escapeHtml(TX('ui.uq3-grad'))}</h4><div class="cos2-picks cos2-grad">${COS2_GRAD_PRESETS.map((g, i)=> `<button type="button" class="cos2-pick cos2-gpre" data-cos2-gpre="${i}" aria-label="${escapeAttr(TX('ui.uq3-grad-preset', {n: i + 1}))}" style="background:linear-gradient(90deg, ${g.join(', ')})"></button>`).join('')}
    ${inp(0)}${inp(1)}${inp(2)}<label class="cos2-check"><input type="checkbox" data-cos2-gthree ${three ? 'checked' : ''}> ${escapeHtml(TX('ui.uq3-grad-third'))}</label>
    <button type="button" class="btn small" data-cos2-greset ${cur ? '' : 'disabled'}>${escapeHtml(TX('ui.uq3-grad-reset'))}</button></div>`;
}
function cos2ProfileTabHTML(ctx, inline){
  const prof = COS.profile(), nB = COS.badgeSlots(ctx), nL = COS.statLineSlots(ctx), PU = COS.catalogue.profileUnlocks;
  const claimed = cos2EarnedBadges(expProgPeek()).filter(d=> !inline || /^ex:/.test(d.id)), shownB = prof.badges.filter(id=> claimed.some(d=> d.id === id)).length;
  const badges = claimed.length ? claimed.map(d=>{ const on = prof.badges.includes(d.id);
    return `<button type="button" class="cos2-pick${on ? ' is-on' : ''}" data-cos2-badge="${escapeAttr(d.id)}" aria-pressed="${on}" ${!on && shownB >= nB ? 'disabled' : ''}><span aria-hidden="true">${escapeHtml(d.icon || '🏅')}</span> ${escapeHtml(_t(d.title))}</button>`; }).join('') : `<p class="cos2-note">${escapeHtml(TX('ui.cos2-badges-none'))}</p>`;
  if(inline) return `<h4 class="cos2-sub">${escapeHtml(TX('ui.cos2-badges'))} <small>${Math.min(shownB, nB)}/${nB}</small></h4><div class="cos2-picks">${badges}</div>`;
  const openIds = PU.stats.filter(s=> COS.unlocked(s.unlock, ctx)).map(s=> s.id), shownL = prof.statLines.filter(id=> openIds.includes(id)).length;
  const stats = PU.stats.map(s=>{ const open = openIds.includes(s.id), on = open && prof.statLines.includes(s.id);
    return `<button type="button" class="cos2-pick${on ? ' is-on' : ''}" data-cos2-stat="${s.id}" aria-pressed="${on}" ${!open || (!on && shownL >= nL) ? 'disabled' : ''}>${open ? '' : '🔒 '}${escapeHtml(TX(COS2_STAT_TX[s.id]))}${open ? '' : ` <small>${escapeHtml(cos2HintText(s.unlock))}</small>`}</button>`; }).join('');
  const collOpen = COS.collectionLevelOpen(ctx), scSpec = ((COS.catalogue.proposedSlots || [])[0] || {}).unlock, scOpen = COS.unlocked(scSpec, ctx), defs = getCardDefs();
  const owned = [...ownedCardIds(defs)].filter(id=> defs[id].name).sort((a, b)=> defs[a].name.localeCompare(defs[b].name));
  return `<h4 class="cos2-sub">${escapeHtml(TX('ui.cos2-badges'))} <small>${Math.min(shownB, nB)}/${nB}</small></h4><div class="cos2-picks">${badges}</div>
    <h4 class="cos2-sub">${escapeHtml(TX('ui.cos2-stat-lines'))} <small>${Math.min(shownL, nL)}/${nL}</small></h4><div class="cos2-picks">${stats}</div>
    <p class="cos2-note">${escapeHtml(TX('ui.cos2-since', {date: new Date(COS.stats().since).toLocaleDateString()}))}</p>
    <label class="cos2-check"><input type="checkbox" data-cos2-coll ${prof.showCollectionLevel ? 'checked' : ''} ${collOpen ? '' : 'disabled'}> ${escapeHtml(TX('ui.cos2-show-coll'))}${collOpen ? '' : ` <small>🔒 ${escapeHtml(cos2HintText(PU.collectionLevel.unlock))}</small>`}</label>
    <label class="cos2-check">${escapeHtml(TX('ui.cos2-showcase'))} <select data-cos2-showcase ${scOpen ? '' : 'disabled'}><option value="">${escapeHtml(TX('ui.cos2-none'))}</option>${owned.map(id=> `<option value="${escapeAttr(id)}"${prof.showcaseCard === id ? ' selected' : ''}>${escapeHtml(defs[id].name)}</option>`).join('')}</select>${scOpen ? '' : ` <small>🔒 ${escapeHtml(cos2HintText(scSpec))}</small>`}</label>`;
}
function p3WornFinish(d, copy){
  const f = COS.myLook().finish, id = d && d.id, own = id ? (myCardCopies[id] || []) : []; if(!f || (copy && !own.includes(copy))) return '';
  return (copy ? copy.foil || copyLevel(id, copy) >= 5 : own.some(c=> c && c.foil) || topCopyLevel(id) >= 5) ? 'is-holo holo-' + f.finish : ''; }
function p3TileFinish(id){ const d = getCardDefs()[id], own = myCardCopies[id] || []; if(!d) return '';
  const m = copyFinishClass(d, own.find(c=> c && c.foil && c.finish) || own.find(c=> c && c.foil)).match(/\bholo-([a-z]+)/); return m ? m[1] : ''; }
function deckNameFromCounts(counts, rnd){
  const defs = getCardDefs(); const ids = Object.keys(counts||{}).filter(id=> defs[id]).sort((a,b)=> (counts[b]-counts[a]) || ((defs[b].attack||0)+(defs[b].health||0)) - ((defs[a].attack||0)+(defs[a].health||0)));
  const head = ids[0] ? defs[ids[0]].name.split(' ').slice(-1)[0] : 'Grove';
  return `${head} ${VS_DECK_STYLES[Math.floor((rnd||Math.random)()*VS_DECK_STYLES.length)]}`;
}
function playRewardReveal(m){
  const defs = getCardDefs();
  const cards = [...new Set(m.rewardCardIds || m.conquestCardsEarned || (m.raidCardDrop ? [m.raidCardDrop] : [])  )].filter(id=> defs[id]);
  const unlocks = [...(m.unlockedFights||[]).map(f=> ({icon:(f.node && f.node.icon) || '⚔️', label: _t('New fight: {name}', {name:(f.node && f.node.name) || ''})})),
                   ...(m.unlockedActivities||[]).map(a=> ({icon:a.icon || '✨', label:a.label || ''}))];
  if(!cards.length && !unlocks.length) return Promise.resolve();
  if(!fxAtLeast('low') || reducedMotion() || !hasGsap()) return Promise.resolve();
  return new Promise(resolve=>{
    let done = false, timers = [];
    const stage = document.createElement('div'); stage.className = 'rr-stage'; stage.setAttribute('role','dialog'); stage.setAttribute('aria-label', _t(TX('results.rewards')));
    stage.innerHTML = `<div class="rr-dim"></div><div class="rr-hint">${escapeHtml(_t(TX('results.tap-to-skip')))}</div>`;
    document.body.appendChild(stage);
    const later = (fn, ms)=> timers.push(setTimeout(()=>{ if(!done) fn(); }, ms));
    const dimEl = stage.querySelector('.rr-dim');
    if(!cards.length) gsap.set(dimEl, {opacity:0}); else gsap.fromTo(dimEl, {opacity:0}, {opacity:1, duration:.35, ease:'power1.out'});
    const finish = natural=>{ if(done) return; done = true; timers.forEach(clearTimeout); document.removeEventListener('keydown', onKey, true);
      if(natural === true && unlocks.length){
        stage.querySelectorAll('.rr-token').forEach(tk=> gsap.to(tk, {opacity:0, scale:.92, duration:.3, ease:'power1.in'}));
        resolve(true); gsap.to(stage, {opacity:0, duration:.3, delay:.05, onComplete:()=> stage.remove()});
        return; }
      gsap.to(stage, {opacity:0, duration:.18, onComplete:()=> stage.remove()}); setTimeout(()=> resolve(natural === true), 120); };
    const onKey = e=>{ if(e.key==='Tab') return; e.preventDefault(); finish(); };
    stage.addEventListener('pointerdown', finish); document.addEventListener('keydown', onKey, true);
    let t = 0;
    cards.forEach((id, i)=>{
      later(()=>{
        stage.querySelectorAll('.rr-card').forEach(c=> gsap.to(c, {opacity:0, y:-30, scale:.9, duration:.2, onComplete:()=> c.remove()}));
        const c = document.createElement('div'); c.className = 'rr-card';
        c.innerHTML = detailCardHTML(defs[id], {face:'back', focus:false, tile: cardTileHTML(defs[id], {inPlay:true, size:'detail', extraClass:'dc-tile'}) + `<span class="rr-new">${escapeHtml(_t(TX('results.new')))}</span>`, alias:{front:'rr-front', back:'rr-back'}}) + '<div class="rr-shine"></div>';
        stage.appendChild(c);
        const shine = c.querySelector('.rr-shine'), tag = c.querySelector('.rr-new');
        mountDetailCard(c, {spin:false, tap:'none', keys:false});
        gsap.set(tag, {scale:0, rotation:-14});
        try{ SoundKit.rareRise && SoundKit.rareRise(defs[id].rarity==='legendary' || defs[id].rarity==='mythic'); }catch(e){}
        gsap.timeline()
          .fromTo(c, {y:60, scale:.7, opacity:0}, {y:0, scale:1, opacity:1, duration:.35, ease:'back.out(1.6)'})
          .fromTo(shine, {opacity:0, scale:.6}, {opacity:1, scale:1.25, duration:.75, ease:'power2.in'}, '+=0.05')
          .add(()=>{ dcSetFace(c, 'front'); try{ SoundKit.unlock && SoundKit.unlock(); }catch(e){} })
          .to(shine, {opacity:0, scale:1.6, duration:.6, ease:'power2.out'})
          .to(tag, {scale:1, rotation:-8, duration:.4, ease:'back.out(3)'}, '-=0.35');
      }, t);
      t += 2300;
    });
    if(unlocks.length){
      later(()=>{
        stage.querySelectorAll('.rr-card').forEach(c=> gsap.to(c, {opacity:0, y:-30, duration:.2, onComplete:()=> c.remove()}));
        gsap.to(dimEl, {opacity:0, duration:.3});
        const bf = document.querySelector('.battlefield'), br = bf ? bf.getBoundingClientRect() : {left:0, top:0, width:innerWidth, height:innerHeight};
        unlocks.forEach((u, k)=>{
          later(()=>{
            const tok = document.createElement('div'); tok.className = 'rr-token';
            tok.innerHTML = `<span class="rr-token-ico">${escapeHtml(u.icon)}</span><span class="rr-token-lbl">${escapeHtml(u.label)}</span>`;
            stage.appendChild(tok);
            const n = unlocks.length, stack = n > 1 && br.width < 640;
            const x = stack ? br.left + br.width/2 : br.left + br.width * ((k + 1) / (n + 1));
            const y = stack ? br.top + br.height * ((k + 1) / (n + 1)) : br.top + br.height * 0.5;
            gsap.set(tok, {left:x, top:y, xPercent:-50, yPercent:-50});
            gsap.timeline()
              .fromTo(tok, {y:-(y + 120), rotation:(k%2 ? 10 : -10), scale:1.15}, {y:0, rotation:0, scale:1, duration:.5, ease:'power3.in'})
              .add(()=>{ try{ SoundKit.woodKnock && SoundKit.woodKnock(); }catch(e){}
                const host = bf || document.body; gsap.fromTo(host, {y:0}, {y:3, duration:.04, yoyo:true, repeat:3, ease:'none', clearProps:'y'});
                const dust = document.createElement('span'); dust.className = 'rr-dust'; tok.appendChild(dust); setTimeout(()=> dust.remove(), 600); })
              .to(tok, {scaleY:.86, scaleX:1.1, duration:.07}).to(tok, {scaleX:1, scaleY:1, duration:.3, ease:TX('results.elastic-out-1-5')});
          }, k*380);
        });
      }, t);
      t += unlocks.length*380 + 1500;
    }
    later(()=> finish(true), t + 200);
  });
}
function forkSwingVfx(ev){
  const m = matchState; if(!m || !ev) return; m._forkLunge = ev.swing;
  const attEl = boardCardEl(ev.attUid), lines = ev.lines || [], isMine = ev.side === 'A';
  const lean = ev.aim === 'left' ? -8 : ev.aim === 'right' ? 8 : 0;
  try{ animateAttacker(ev.attUid, isMine, {leanX: lean, toCastle: lines.some(l=> l.castle) && !lines.some(l=> l.targetUid != null)}); }catch(e){}
  const am = animMs(), label = ev.kind === 'pitchfork' ? `🔱 Pitchfork${ev.aim === 'left' ? ' ⇠' : ev.aim === 'right' ? ' ⇢' : ''}` : ev.kind === 'trident' ? '🔱 Trident!' : '⇔ Fork!';
  setTimeout(()=>{ try{ SoundKit.prongTone ? SoundKit.prongTone(ev.kind) : SoundKit.swipeTone();   if(attEl && attEl.isConnected) floatText(attEl, label, 'quick'); }catch(e){} }, Math.max(0, am.windup - 60));
  const F = window.SkillFX; if(!attEl || !F || !F.forkSwing || reducedMotion() || !fxAtLeast('low')) return;
  const A = attEl.getBoundingClientRect(), ax = A.left + A.width/2, ay = A.top + A.height/2;
  const els = lines.map(l=> l.targetUid != null ? boardCardEl(l.targetUid) : null), cs = els.map(e=> e ? e.getBoundingClientRect() : null);
  const known = lines.map((l, i)=> cs[i] ? {off:l.off, x:cs[i].left + cs[i].width/2, y:cs[i].top + cs[i].height/2} : null).filter(Boolean);
  let pitch = A.width * 1.12; if(known.length > 1 && known[1].off !== known[0].off) pitch = Math.abs((known[1].x - known[0].x) / (known[1].off - known[0].off)) || pitch;
  const baseX = known.length ? known[0].x - known[0].off * pitch : ax;
  let rowY = known.length ? known[0].y : null;
  if(rowY == null){ const dv = document.querySelector('#battlefieldEl .battlefield-divider'), dr = dv && dv.getBoundingClientRect(); rowY = dr && dr.height >= 0 && dr.width ? 2*(dr.top + dr.height/2) - ay : ay + (isMine ? -1.3 : 1.3)*A.height; }
  const pts = lines.map((l, i)=> cs[i] ? {x:known.find(k=> k.off === l.off).x, y:cs[i].top + cs[i].height/2, el:els[i], struck:true, half:!!l.half} : {x:baseX + l.off*pitch, y:rowY, el:null, struck:false, half:!!l.half});
  if(ev.kind === 'fork' && lines.length === 1 && lines[0].off === 0 && pts[0] && !lines[0].castle){ const sp = ev.prong === 'right' ? -1 : 1; pts.push({x:pts[0].x + sp*pitch, y:pts[0].y, el:null, struck:false, half:false}); }
  F.forkSwing(attEl, pts.filter((p, i)=> !(lines[i] && lines[i].castle)), {kind:ev.kind, delay: Math.max(0, am.windup + am.impactPad - 130)});
}
function delayForEvent(ev, prevKind){
  if(emptyHealEvent(ev)) return 0;
  let base;
  if(ev.type==='arrow' || ev.type==='bolt') base = 40;
  else if(ev._arrowShot) base = 760;
  else if(ev.quake) base = 100;
  else if((ev.type==='hit' || ev.type==='hitHQ' || ev.type==='evaded') && ev._bolt) base = ev._bolt.more ? ev._bolt.ms + 30 : 640;
  else if(ev.type==='hit' || ev.type==='hitHQ' || ev.type==='evaded') base = ev.ranged ? 1260 : ev.ambush ? 640   : 900;
  else if(ev.type==='blindMiss') base = 900;
  else if(ev.type==='tipsySwing' && ev.miss) base = 700;
  else if(ev.type==='sweepWhiff') base = 620;
  else if(ev.type==='fastForward') base = 520;
  else if(ev.type==='converge') base = 900;
  else if(ev.type==='death') base = 900;
  else if(ev.type==='render') base = 780;
  else if(ev.type==='pounce') base = 340;
  else if(ev.type==='positionBeam' && ev._pbMs) base = ev._pbMs;
  else if(ev.type==='triggerFired') base = 300;
  else if(ev.type==='wave') base = ev.blocked ? 640 : 820;
  else if(ev.type==='forkSwing') base = 0;
  else if(ev.type==='rampart' || ev.type==='brambleArmor') base = 0;
  else if(ev.type==='shieldSoak' && matchState && matchState.resolving) base = 0;
  else if(ev.type==='powder') base = (ev.front3n > 1 && ev.front3 < ev.front3n - 1) ? 0 : 620;
  else if(ev.type==='rebuild') base = 560;
  else if(ev.type==='statusFx' && ev.kind==='inspired') base = (prevKind!=null && vfxKindOf(ev)===prevKind) ? 60 : 380;
  else base = (prevKind!=null && vfxKindOf(ev)===prevKind) ? 60 : 150;
  base = vis4AvalancheBeat(ev, base);
  if(ev._anim2 && ANIM2_K[ev._anim2]) base = Math.round(base * ANIM2_K[ev._anim2]);
  const mult = (matchState && matchState.speedMult) || 1;
  return Math.max(18, Math.round(base / mult));
}
function diffUnlocks(before, after, m){
  const fights = after.fights.filter(k=> !before.fights.includes(k)).map(k=>{ const [mapId, key] = k.split('|'); const r = findConquestNode(mapId, key); return r ? {mapId, key, node:r.node, mapName:r.map ? r.map.name : ''} : null; }).filter(Boolean);
  const acts = [];
  after.maps.filter(id=> !before.maps.includes(id)).forEach(id=>{ const map = CONQUEST_MAPS.find(x=>x.id===id); if(map) acts.push({icon:map.icon, label:map.name, mapId:map.id  , tip:TX('results.new-conquest-region', {blurb: map.blurb})}); });
  after.av.filter(id=> !before.av.includes(id)).forEach(id=>{
    const [kind, key] = id.split(':');
    if(kind==='char'){ const c = AVATAR_CHARACTERS.find(x=>x.id===key); if(c) acts.push({icon:c.emoji, label:`${c.name} character`, tip:TX('results.a-new-character-you-can-play')}); }
    else { const t = AVATAR_TITLES.find(x=>x.id===key); if(t) acts.push({icon:'🏷️', label:`“${t.label}” title`, tip:TX('results.a-new-title-to-show-under')}); }
  });
  return {fights, acts};
}
function towerAscentHTML(m){
  const f = towerResultsFloor(m), top = f >= TOWER_FLOORS, lit = top ? 4 : 1;
  const line = top ? TX('results.tower-step-top', {n: f}) : TX('results.tower-step-up', {n: f, next: f + 1});
  return `<div class="wl-ascent${top ? ' is-top' : ''}" role="status"><span class="wl-ascent-tower" aria-hidden="true">${[0, 1, 2, 3, 4].map(i=> `<i class="${i === lit ? 'is-lit' : !top && i === 2 ? 'is-next' : ''}"></i>`).join('')}<b class="wl-ascent-beam"></b></span><span class="wl-ascent-txt"><b>${escapeHtml(line)}</b><small>${escapeHtml(TX('results.tower-step-sub'))}</small></span></div>`;
}
function nextBattleButtonHTML(m){
  if(m.openedMap && m.winner === 1) return `<button class="btn primary big" id="wlNextMapBtn">${TX('results.next', {name: escapeHtml(CONQUEST_MAPS.find(x=> x.id === m.openedMap).name)}).replace(/\s*⚔️/, '')}</button>`;
  const nb = m.nextBattle; if(!nb || m.winner!==1) return '';
  const e = fightEnergyCost(nb.mapId, nb.node);
  if(m.mode==='tutorial') return '';
  if(isDailyDungeonMap(CONQUEST_MAPS.find(x=> x.id === nb.mapId)) && dungeonTicketsLeft() <= 0) return `<button class="btn primary big is-nokeys" id="wlNextBattleBtn" data-energy-cost="${e||0}" data-no-keys="1" aria-disabled="true" title="${escapeAttr(dungeonNoKeysText())}">${TX('results.next', {name: escapeHtml(nb.node.name)})}</button>`;
  return `<button class="btn primary big" id="wlNextBattleBtn" data-energy-cost="${e||0}" ${currentEnergy() < (e||0) ? 'aria-disabled="true"' : ''} title="${escapeAttr(nb.node.name + (currentEnergy() < (e||0) ? ` ${TX('results.needs-you-have', {e, currentEnergy: currentEnergy()})}` : ''))}">${TX('results.next', {name: escapeHtml(nb.node.name)})}</button>`;
}
function uxgLegendHTML(){ if(uxgSeen('legend', 3)) return ''; uxgBump('legend'); return `<p class="uxg-legend">${escapeHtml(TX('ui.uxg-stats-legend'))}</p>`; }
function layoutSpeedFor(mult){
  const T = LAYOUT_SPEEDS, g = Math.max(T[0][0], Math.min(T[T.length - 1][0], Number(mult) || 1)), i = T.findIndex(([s])=> s >= g);
  const [s1, k1] = T[i], [s0, k0] = T[Math.max(0, i - 1)];
  return s1 === s0 ? k1 : k0 + (k1 - k0) * (g - s0) / (s1 - s0);
}
function allyHandFan(from, w){
  if(!from || !hasGsap()) return;
  const fan = document.createElement('div'); fan.className = 'ally-hand-fan'; fan.setAttribute('aria-hidden', 'true');
  fan.style.cssText = `left:${from.x}px; top:${from.y}px; --w:${Math.round(w)}px;`;
  for(let i = 0; i < 3; i++){ const b = document.createElement('i'); b.className = 'ally-card-back'; b.style.setProperty('--r', ((i - 1) * 14) + 'deg'); fan.appendChild(b); }
  document.body.appendChild(fan);
  gsap.fromTo(fan, {opacity:0, y:14, scale:.8}, {opacity:1, y:0, scale:1, duration:.16, ease:'power2.out'});
  gsap.to(fan, {opacity:0, y:10, duration:.3, delay:.55, ease:'power2.in', onComplete:()=> fan.remove()});
  setTimeout(()=> fan.remove(), 1400);
}
function playRowsNoteText(v){ return v === 'any' ? TX('ui.play-rows-any-note') : TX('ui.play-rows-own-note'); }
function playBeeSpawnLanding(uid){
  const el = boardCardEl(uid); if(!el) return;
  el.classList.add('bee-landing');
  const burst = document.createElement('div');
  burst.className = 'fx-burst bee-land-burst';
  burst.textContent = '🐝';
  el.appendChild(burst);
  setTimeout(()=>{ burst.remove(); el.classList.remove('bee-landing'); }, 560);
  pushNeighborCards(el, {distance:13, durationMs:260});
}
function hqHitTier(dmg){ const d = Number(dmg)||0; return d < 5 ? 1 : d < 10 ? 2 : d < 20 ? 3 : 4; }
function hqHitBigVfx(el, dmg){
  if(!el) return;
  const tier = hqHitTier(dmg), amp = [0, 5, 9, 14, 20][tier], sc = [1, 1.02, 1.035, 1.05, 1.07][tier];
  if(hasGsap()){
    gsap.killTweensOf(el, 'x,scale');
    const d = animMs().impactPad/1000/4 * (tier >= 4 ? 1.25 : 1);
    gsap.timeline()
      .to(el, {x:-amp, scale:sc, duration:d, ease:'power1.inOut'})
      .to(el, {x:amp, duration:d*1.6, ease:'power1.inOut'})
      .to(el, {x:-amp/2, duration:d*1.2, ease:'power1.inOut'})
      .to(el, {x:0, scale:1, duration:d, ease:'power1.inOut', clearProps:'x,scale'});
  } else {
    el.classList.add('shake');
    setTimeout(()=> el.classList.remove('shake'), 340);
  }
  const flash = tier >= 3 ? 'hq-hit-flash-big' : 'hq-hit-flash-small';
  el.classList.remove('hq-hit-flash-big', 'hq-hit-flash-small'); void el.offsetWidth;
  el.classList.add(flash);
  setTimeout(()=> el.classList.remove(flash), 560);
  const burst = document.createElement('div');
  burst.className = 'fx-burst hit-burst hq-hit-burst hq-burst-t' + tier;
  burst.textContent = '💥';
  el.appendChild(burst);
  setTimeout(()=> burst.remove(), 560);
  pl2BrambleHitFx(el, tier);
  if(tier >= 3) playEarthquake(tier);
}
function pl2BrambleChips(tile, opts){
  if(!tile || !tile.isConnected || reducedMotion() || (typeof fxAtLeast === 'function' && !fxAtLeast('med'))) return;
  const r = tile.getBoundingClientRect(); if(!r.width) return; opts = opts || {};
  const n = opts.n || 5, inward = opts.dir === 'in';
  for(let i = 0; i < n; i++){
    const c = document.createElement('span'); c.className = 'pl2-chip'; c.setAttribute('aria-hidden', 'true');
    const s = 4 + Math.random() * 5; c.style.width = s.toFixed(1) + 'px'; c.style.height = (s * .75).toFixed(1) + 'px';
    c.style.background = PL2_CHIP_COLOURS[i % PL2_CHIP_COLOURS.length];
    const x0 = r.left + r.width * (.2 + .6 * Math.random()), y0 = r.top + r.height * (inward ? .55 : .18);
    const ang = (-90 + (Math.random() * 2 - 1) * 70) * Math.PI / 180, d = (inward ? 34 : 28) + Math.random() * 30;
    const dx = Math.cos(ang) * d, dy = Math.sin(ang) * d, rot = (Math.random() * 2 - 1) * 300;
    c.style.left = x0.toFixed(1) + 'px'; c.style.top = y0.toFixed(1) + 'px'; document.body.appendChild(c);
    const far = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${rot.toFixed(0)}deg)`, fall = `translate(${(dx * 1.25).toFixed(1)}px, ${(dy + 38).toFixed(1)}px) rotate(${(rot * 1.4).toFixed(0)}deg)`;
    const kf = inward ? [{transform: far, opacity: 0}, {transform: far, opacity: 1, offset: .2}, {transform: 'translate(0,0) rotate(0deg)', opacity: 1, offset: .85}, {transform: 'translate(0,2px) rotate(0deg)', opacity: 0}]
      : [{transform: 'translate(0,0) rotate(0deg)', opacity: 1}, {transform: far, opacity: 1, offset: .45}, {transform: fall, opacity: 0}];
    const a = c.animate ? c.animate(kf, {duration: (inward ? 560 : 520) + Math.random() * 160, delay: i * 25, easing: inward ? 'cubic-bezier(.4,0,.6,1)' : 'cubic-bezier(.2,.7,.5,1)', fill: 'both'}) : null;
    if(a) a.onfinish = ()=> c.remove(); else setTimeout(()=> c.remove(), 700);
  }
}
function fx7Run(el, ms, build){
  if(!el || !el.isConnected || !fxAtLeast('low') || !el.animate) return;
  const r = ui23Rect(el.getBoundingClientRect()); if(!r) return;
  const calm = reducedMotion() || !fxAtLeast('med'), host = fxHostAt(el, ms, r), dir = host.dataset.row === 'enemy' ? 1 : -1;
  const add = (cls, css, frames, o)=>{ o = o || {}; if(calm && !o.still) return;
    const i = document.createElement('i'); i.className = 'fx7 fx7-' + cls; if(css) i.style.cssText = css; host.appendChild(i);
    i.animate(calm ? [{opacity:0}, {opacity:o.peak || .85, offset:.3}, {opacity:0}] : frames, {duration:calm ? 800 : o.ms || 800, delay:calm ? 0 : o.delay || 0, easing:o.ease || 'ease-out', fill:'forwards'}); };
  build(add, r, dir); }
function rockSolidVfx(el){ fx7Run(el, 1100, (add, r)=>{ add('rim', '--c:#9a8e7a;', [{opacity:0, transform:'scale(1.06)'}, {opacity:.95, transform:'scale(1)', offset:.3}, {opacity:.4, offset:.7}, {opacity:0}], {still:true, ms:900, peak:.75});
  for(let i = 0; i < 5; i++){ const x = r.width*(.14 + i*.17), fall = r.height*(.5 + (i % 3)*.12), b = 10 + (i % 2)*6;
    add('pebble', `left:${x}px; top:${r.height*.06}px; width:${6 + (i % 3)*2}px; height:${5 + (i % 3)*2}px;`, [FX7_C(0, 0, 1, 0), Object.assign(FX7_C((i - 2)*3, fall, 1, 1), {offset:.45, easing:'cubic-bezier(.5,0,.9,.6)'}), Object.assign(FX7_C((i - 2)*5, fall - b, 1, 1), {offset:.62}), FX7_C((i - 2)*6, fall, 1, 0)], {ms:760, delay:i*50}); }
  add('ring', `left:${r.width/2 - 30}px; top:${r.height - 14}px; --c:#b8ad98;`, [FX7_C(0, 0, .3, .8), FX7_C(0, 0, 1.9, 0)], {ms:600, delay:260}); }); }
function fx9CamHost(cam, h, r){
  try{ Object.assign(h.style, {position:'absolute', left:'0px', top:'0px', transformOrigin:'0 0'}); cam.appendChild(h);
    const o = h.getBoundingClientRect(), e = o.width / r.width; if(!(e > .05 && e < 20)){ h.remove(); return false; }
    Object.assign(h.style, {left:((r.left - o.left) / e).toFixed(1) + 'px', top:((r.top - o.top) / e).toFixed(1) + 'px', scale:(1 / e).toFixed(4)}); h.classList.add('fx9-cam'); return true;
  }catch(e){ try{ h.remove(); }catch(_){} return false; }
}
function fx9GuardCls(c){ const up = fx9GuardUp(c), was = fx9GuardMem(c, up), anim = was !== up && fxLevel() !== 'none';
  return (up ? '' : 'guard-down') + (anim ? (up ? ' gp-rise' : ' gp-fall') : ''); }
function washSplashVfx(el){
  if(!el || reducedMotion() || !fxAtLeast('low')) return;
  const r = el.getBoundingClientRect(), g = document.createElement('div');
  g.className = 'lava-geyser is-water is-splash'; g.setAttribute('aria-hidden', 'true');
  g.style.left = (r.left + r.width / 2) + 'px'; g.style.top = (r.bottom - 8) + 'px'; g.style.setProperty('--h', Math.round(r.height * .35) + 'px');
  g.innerHTML = '<i class="lg-col"></i>' + Array.from({length: 10}, (_, k)=> `<b style="--x:${Math.round((Math.random() - .5) * r.width * 1.3)}px; --y:${-Math.round(r.height * (.25 + Math.random() * .4))}px; --d:${(k * 0.03).toFixed(2)}s"></b>`).join('');
  document.body.appendChild(g); setTimeout(()=> g.remove(), 1200);
}
function poisonBubbleBurstVfx(uid){
  const el = boardCardEl(uid);
  if(!el || !fxAtLeast('low') || ui27Away() || reducedMotion()) return;
  const count = 4 + Math.floor(Math.random()*3);
  for(let i=0;i<count;i++){
    const b = document.createElement('div');
    b.className = 'poison-bubble';
    b.textContent = '🫧';
    const startX = 20 + Math.random()*60;
    const dx = (Math.random()*30-15);
    const rise = 34 + Math.random()*24;
    const size = 10 + Math.random()*8;
    const delay = Math.random()*0.18;
    b.style.left = startX + '%';
    b.style.fontSize = size + 'px';
    el.appendChild(b);
    if(b.animate){
      b.style.top = '70%'; const d = Math.round(delay*1000), a = b.animate([
        {offset:0, opacity:0, transform:'translate(0, 0) scale(.5)', easing:'ease-out'},
        {offset:.22, opacity:.9, transform:`translate(${(dx*.04).toFixed(1)}px, ${(-rise*.4).toFixed(1)}px) scale(1)`, easing:'ease-out'},
        {offset:.72, opacity:.7, transform:`translate(${dx.toFixed(1)}px, ${(-rise).toFixed(1)}px) scale(1)`, easing:'ease-in'},
        {offset:1, opacity:0, transform:`translate(${dx.toFixed(1)}px, ${(-rise*1.25).toFixed(1)}px) scale(1)`}], {duration:1000, delay:d, fill:'both'});
      a.onfinish = ()=> b.remove(); a.oncancel = ()=> b.remove();
    } else if(hasGsap()){ b.style.opacity = '0'; fix3GsapBatch(b, ()=>{
      gsap.set(b, {top:'70%', x:0, y:0, opacity:0, scale:.5});
      gsap.timeline({delay, onComplete:()=> b.remove()})
        .to(b, {opacity:.9, scale:1, y:-rise*0.4, duration:.22, ease:'power1.out'})
        .to(b, {opacity:.7, y:-rise, x:dx, duration:.5, ease:'power1.out'}, '<0.02')
        .to(b, {opacity:0, y:-rise*1.25, duration:.28, ease:'power1.in'}, '>-0.08'); });
    } else {
      b.style.top = '70%';
      b.style.opacity = '.85';
      setTimeout(()=> b.remove(), 900+delay*1000);
    }
  }
}
function enemyPitchSlotFx(cardHTML, at, opts){
  opts = opts || {};
  let landed = false; const land = ()=>{ if(landed) return; landed = true; try{ opts.onLand && opts.onLand(); }catch(e){} };
  if(!at || !document.body.animate){ land(); return; }
  const k = 1 / Math.max(0.25, Number(opts.speed) || 1), w = opts.w || 60, h = Math.round(w * 1.25), lift = Math.round(h * 0.55);
  const host = document.createElement('div'); host.className = 'enemy-pitch-slot-fx'; host.setAttribute('aria-hidden', 'true');
  host.style.cssText = `position:fixed; left:${at.x - w/2}px; top:${at.y - h}px; width:${w}px; height:${h}px; pointer-events:none; z-index:10040;`;
  const slot = document.createElement('div'); slot.className = 'eps-slot'; host.appendChild(slot);
  const card = document.createElement('div'); card.className = 'eps-card';
  card.innerHTML = cardHTML || '<div class="card-tile"></div>';
  const tile = card.firstElementChild; if(tile){ tile.style.width = '100%'; tile.style.height = '100%'; tile.style.margin = '0'; tile.style.boxSizing = 'border-box'; }
  host.appendChild(card); document.body.appendChild(host);
  const T = 1500 * k;
  slot.animate([{opacity:0, transform:'scale(.9)'}, {opacity:1, transform:'scale(1)', offset:.16}, {opacity:1, transform:'scale(1)', offset:.74}, {opacity:0, transform:'scale(1.04)'}], {duration:T, easing:'ease-out', fill:'both'});
  card.animate([
    {transform:`translateY(${-lift}px) rotate(-6deg) scale(1.06)`, opacity:0, filter:'brightness(1)', offset:0},
    {transform:`translateY(${-lift}px) rotate(-4deg) scale(1.06)`, opacity:1, filter:'brightness(1)', offset:.2},
    {transform:'translateY(0) rotate(0deg) scale(1)', opacity:1, filter:'brightness(1)', offset:.42, easing:'ease-out'},
    {transform:'translateY(0) rotate(0deg) scale(1.04, .95)', opacity:1, filter:'brightness(1)', offset:.47},
    {transform:'translateY(0) rotate(0deg) scale(1)', opacity:1, filter:'brightness(1)', offset:.54},
    {transform:'translateY(0) rotate(0deg) scale(1)', opacity:1, filter:'brightness(1.35)', offset:.68},
    {transform:'translateY(0) rotate(0deg) scale(.96)', opacity:0, filter:'brightness(1.6)', offset:.9},
    {transform:'translateY(0) rotate(0deg) scale(.96)', opacity:0, filter:'brightness(1.6)', offset:1},
  ], {duration:T, easing:'cubic-bezier(.45,0,.55,1)', fill:'both'});
  setTimeout(()=>{ slot.classList.add('is-hit'); }, T * 0.44);
  setTimeout(()=>{
    land();
    const g = opts.gain;
    if(g){ const t = document.createElement('div'); t.className = 'eps-gain'; t.setAttribute('aria-hidden', 'true'); t.innerHTML = `+${g.amount} ${g.glyph}${g.name ? `<small>${escapeHtml(g.name)}</small>` : ''}`;
      t.style.left = at.x + 'px'; t.style.top = (at.y - h/2) + 'px'; document.body.appendChild(t);
      t.animate([{transform:'translate(-50%,-30%) scale(.5)', opacity:0}, {transform:'translate(-50%,-60%) scale(1.15)', opacity:1, offset:.22}, {transform:'translate(-50%,-80%) scale(1)', opacity:1, offset:.7}, {transform:'translate(-50%,-130%) scale(.95)', opacity:0}], {duration:1100 * k, easing:'ease-out', fill:'both'}).onfinish = ()=> t.remove();
      setTimeout(()=> t.remove(), 1400 * k + 200); }
  }, T * 0.88);
  setTimeout(()=> host.remove(), T + 80);
}
function bxDropStone(shooter, targetEl, outMs, fallMs){
  if(!shooter || !targetEl || !hasGsap() || reducedMotion() || !shooter.isConnected) return false;
  const a = shooter.getBoundingClientRect(), b = targetEl.getBoundingClientRect(); if(!a.width || !b.width) return false;
  const sc = shooter.closest('#battlefieldInner') && battlefieldScale > 0 ? bfEffScale() : 1;
  const dx = (b.left + b.width/2) - (a.left + a.width/2), up = b.top < a.top ? -1 : 1;
  const dy = (b.top + b.height/2) - (a.top + a.height/2) - up*b.height*0.55;
  const back = Math.max(220, Math.round(outMs*1.1));
  gsap.killTweensOf(shooter, 'x,y,scale');
  shooter.classList.add('bx-dropping');
  gsap.timeline({onComplete:()=>{ shooter.classList.remove('bx-dropping'); gsap.set(shooter, {clearProps:'x,y,scale,zIndex'}); }})
    .set(shooter, {zIndex:40})
    .to(shooter, {x:dx/sc, y:dy/sc, scale:1.06, duration:outMs/1000, ease:'power2.inOut'})
    .to(shooter, {y:'-=' + Math.round(6/sc), duration:Math.max(.06, fallMs/2000), ease:'sine.out', yoyo:true, repeat:1})
    .to(shooter, {x:0, y:0, scale:1, duration:back/1000, ease:'power2.inOut'});
  setTimeout(()=>{ try{
    const s0 = shooter.getBoundingClientRect(), t = targetEl.getBoundingClientRect();
    const st = document.createElement('div'); st.className = 'bx-stone'; st.setAttribute('aria-hidden', 'true'); st.textContent = '🪨'; document.body.appendChild(st);
    const sz = Math.max(14, Math.min(34, t.width*0.28));
    gsap.set(st, {x: s0.left + s0.width/2 - sz/2, y: s0.top + s0.height*0.7 - sz/2, fontSize: sz, rotation: -20, opacity:1});
    gsap.timeline({onComplete:()=> st.remove()})
      .to(st, {x: t.left + t.width/2 - sz/2, y: t.top + t.height*0.45 - sz/2, rotation: 160, duration: fallMs/1000, ease:'power2.in'})
      .to(st, {scale:.6, opacity:0, duration:.22, ease:'power1.in'});
  }catch(e){} }, outMs);
  return true;
}
function spawnProjectile(fromEl, toEl, glyph){
  if(!fromEl || !toEl) return;
  const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
  const startX = a.left+a.width/2, startY = a.top+a.height/2;
  const endX = b.left+b.width/2, endY = b.top+b.height/2;
  const p = document.createElement('div');
  p.className = 'projectile';
  p.textContent = glyph || '➶';
  document.body.appendChild(fxShown(p));
  const {projectile} = animMs();
  if(hasGsap()){
    p.style.transition = 'none';
    gsap.set(p, {x:startX-9, y:startY-9, opacity:1, scale:1, rotate:0});
    gsap.timeline({onComplete:()=> p.remove()})
      .to(p, {x:endX-9, y:endY-9, scale:1.15, rotate:Math.random()*40-20, opacity:.15, duration:projectile/1000, ease:'power1.in'});
  } else {
    p.style.transform = `translate(${startX-9}px, ${startY-9}px)`;
    p.style.opacity = '1';
    requestAnimationFrame(()=>{
      p.style.transform = `translate(${endX-9}px, ${endY-9}px) scale(1.15)`;
      p.style.opacity = '0.1';
    });
    setTimeout(()=> p.remove(), projectile+30);
  }
}
function missCallout(el, reason){
  const st = MISS_STYLES[reason] || MISS_STYLES.evasive;
  const f = document.createElement('div');
  f.className = 'miss-float miss-'+(MISS_STYLES[reason] ? reason : 'evasive');
  f.textContent = st.icon+' '+st.text;
  el.appendChild(f);
  if(!hasGsap()){ setTimeout(()=> f.remove(), 1300); return; }
  gsap.set(f, {position:'absolute', left:'50%', top:'24%', xPercent:-50, x:0, y:0, opacity:0, scale:.7, rotation:0});
  const tl = gsap.timeline({onComplete:()=> f.remove()});
  tl.to(f, {opacity:1, scale:1, duration:.14, ease:'back.out(2.4)'});
  if(reason==='swift'){
    tl.to(f, {x:-30, duration:.09, ease:'power2.out'})
      .to(f, {x:30, duration:.12, ease:'power2.inOut'})
      .to(f, {x:0, duration:.1, ease:'power2.out'})
      .to(f, {opacity:0, duration:.3, ease:'power1.in'}, '+=0.45');
  } else if(reason==='flying'){
    tl.to(f, {y:-54, x:22, duration:1.0, ease:'power1.out'})
      .to(f, {rotation:9, duration:.08, yoyo:true, repeat:9, ease:'sine.inOut'}, '<')
      .to(f, {opacity:0, duration:.55, ease:'power1.in'}, '<0.45');
  } else {
    tl.to(f, {y:-34, duration:1.0, ease:'power1.out'})
      .to(f, {x:7, duration:.17, yoyo:true, repeat:5, ease:'sine.inOut'}, '<')
      .to(f, {opacity:0, duration:.4, ease:'power1.in'}, '<0.6');
  }
}
function dnLogNum(n, ev, mods){ ev = ev || {}; const md = mods !== undefined ? mods : (ev.mods || (ev.bulwark > 0 ? ['armor'] : null)), blocked = !!(ev.armorBlocked || ev.bulwark > 0) && mods === undefined;
  const mk = dnModKey(md, blocked, n), crit = !!ev.crit && !ev.ambush && !(blocked && !(n > 0));
  return (crit ? DN_CRIT_MARK : '') + n + (mk ? DN_MOD_GLYPH[mk] : ''); }
function dnTypeGlyph(dmgType){
  const k = dmgType === 'fire' ? 'heat' : dmgType;
  return ATK_ELEM_GLYPH[k] || (DMG_ICON[k] && DMG_ICON[k][0]) || '';
}
function dmgFloatParts(dmg, dmgType, crit, mods, blocked, glyph){
  const t = dmgType === 'fire' ? 'heat' : dmgType;
  const g = glyph != null ? glyph : dnTypeGlyphAny(t), di = DMG_ICON[t], mk = dnModKey(mods, blocked, dmg);
  const zero = blocked && !(dmg > 0), critOn = !!crit && !zero, critEl = critOn && !!g;
  const pre = critEl ? (DMG_CRIT_FIST_ON_ELEMENT ? DN_CRIT_MARK : '') + g : (critOn ? DN_CRIT_MARK : '') + g;
  const cls = zero ? 'blocked' : critOn ? 'crit' + (di ? ' ' + di[1] : '') : (di ? di[1] : '');
  return {text: (pre ? pre + ' ' : '') + String(dmg || 0), cls, post: mk ? DN_MOD_GLYPH[mk] : '', mod: mk, critEl: critEl ? {glyph: g, cls: di ? di[1] : (t || '')} : null};
}
function flashDmg(uid, dmg, blocked, dmgType, crit, mods, attDefId, slam){
  const el = boardCardEl(uid);
  if(!el) return;
  recoilEl(el, blocked ? 0.6 : crit ? 1.5 : 0.8 + Math.min(0.6, (dmg||1)/10));
  dnFloat(el, dmg, {type: dmgType, crit, mods, blocked, fit: true, slam});
  hitExplosionVfx(uid, dmgType, attDefId);
  try{ const c = currentCardByUid(uid), d = c && getCardDefs()[c.defId]; if(d && d.effects && d.effects.flying && !blocked){ featherBurst(el); SoundKit.featherFlutter(); } }catch(e){}
}
function launchKillMark(attUid){
  const rec = killMarks.get(String(attUid)); if(!rec) return Promise.resolve(); if(rec.launched) return rec.promise;
  rec.launched = true;
  const att = boardCardEl(attUid), tr = att && att.isConnected ? att.getBoundingClientRect() : null, H = 17;
  const finish = ()=>{ try{ rec.el.remove(); }catch(e){} if(killMarks.get(String(attUid)) === rec) killMarks.delete(String(attUid)); rec.done(); };
  if(!tr || !tr.width){ try{ rec.el.animate([{opacity:1}, {opacity:0}], {duration:160, fill:'forwards'}); }catch(e){} setTimeout(finish, 170); return rec.promise; }
  const fl = Math.max(90, Math.round(240 / ((matchState && matchState.speedMult) || 1)));
  const tx = tr.left + tr.width/2, ty = tr.top + tr.height/2;
  try{ rec.el.animate([{transform:`translate(${(rec.x - H).toFixed(1)}px, ${(rec.y - H).toFixed(1)}px) scale(1)`, opacity:1},
    {transform:`translate(${(tx - H).toFixed(1)}px, ${(ty - H).toFixed(1)}px) scale(.45)`, opacity:.95}], {duration:fl, easing:'cubic-bezier(.55,0,.8,.55)', fill:'forwards'}); }catch(e){}
  setTimeout(()=>{
    finish();
    const a2 = boardCardEl(attUid), t = a2 && a2.querySelector('.card-tile');
    if(t){ t.classList.remove('kill-gain'); void t.offsetWidth; t.classList.add('kill-gain'); setTimeout(()=> t.classList.remove('kill-gain'), 600); }
    fightSafe(()=> pullKillTrigger(attUid), 'pullKillTrigger');
  }, fl);
  return rec.promise;
}
function triggerFiredVfx(ev){
  if(window.FX && FX.V && FX.V.owns && FX.V.owns(ev)) return;
  try{ if(!(SoundKit.hookFallback && SoundKit.hookFallback(ev.hook))) SoundKit.trigger && SoundKit.trigger(); }catch(e){}
  const el = boardCardEl(ev.uid); if(!el || !el.isConnected) return;
  const all = [...el.querySelectorAll('.ab-trig')]; if(!all.length) return;
  const mine = all.filter(b=> b.dataset.hook === ev.hook), list = mine.length ? mine : all;
  list.forEach(b=>{ b.classList.remove('is-firing'); void b.offsetWidth; b.classList.add('is-firing'); setTimeout(()=> b.classList.remove('is-firing'), 900); });
}
function castleShotMs(ev){
  if(!ev || ev.type !== 'hit' || ev.attDefId !== 'castle' || !ev.ranged) return null;
  return Math.max(60, Math.round(440 / ((matchState && matchState.speedMult) || 1)));
}
function scorchSweepMs(m){ return Math.max(450, Math.round(SCORCH_SWEEP_MS / Math.max(1, (m && m.speedMult) || 1))); }
function funkyStamp(events, m){
  const mult = Math.max(1, (m && m.speedMult) || 1); let head = null, i = 0; const V = window.FX && FX.V, live = V && V.FUNKY_WARP_MS && !reducedMotion() && fxAtLeast('low');
  (events || []).forEach(ev=>{ if(!ev || ev.field !== 'funkySpores') return; if(ev.type === 'fieldTick' && ev.uid == null){ head = ev; head._funky = []; i = 0; return; }
    const uid = ev.uid != null ? ev.uid : ev.targetUid; if(!head || uid == null) return; head._funky.push({uid, colour: ev.colour});
    if(live) ev._fxGap = Math.round((V.FUNKY_WARP_MS + V.SPORE_ARC_MS + i*90) / mult); i++; });
}
function fieldTickRowKey(ev, r){
  if(ev && ev.type === 'boonFire') return 'boon';
  if(ev && ev.type === 'bossGimmick') return bossGimmickRowKey(ev.gimmick);
  if(ev && ev.type === 'statusFx') return ev.kind === 'frostbite' ? 'frostbite' : ev.kind === 'surge' ? 'bossSurge' : null;
  if(ev && ev.type === 'lumber' && ev.fieldKind) return 'fk-' + ev.fieldKind;
  if(ev && ev.type === 'lumber') return ev.cause === 'windfall' ? 'windfall' : null;
  if(ev && ev.type === 'roundStart') return r && r.enemyOre && (ev.round | 0) >= 2 ? 'enemyOre' : null;
  if(ev && ev.type === 'tide') return ev.moonpull ? null : r && r.highTide ? 'highTide' : 'tide';
  if(ev && ev.type === 'evaded') return ev.reason === 'canopy' ? (r && r.canopy ? 'canopy' : 'undergrowth') : ev.reason === 'sandstorm' ? 'sandstorm' : ev.reason === 'ashy' ? (r && r.ashy ? 'ashy' : 'ashyAfter') : null;
  if(ev && ev.type === 'hit' && (ev.tallGrass || ev.laneBonus > 0)) return ev.tallGrass ? 'tallGrass' : (ev.lane === 'bishop' || (ev.lane !== 'rook' && r && r.bishopPath)) ? 'bishopPath' : 'rookRow';
  if(!ev || ev.type !== 'fieldTick') return null; const f = ev.field;
  if(f === 'fieldKind') return 'fk-' + ev.fk;
  if(f === 'quicksandSink') return 'quicksand';
  if(f === 'scorched') return 'eruption';
  if(f === 'wildfire' || f === 'wildfireSweep') return 'wildfire';
  if(f === 'comet' || f === 'cometRain' || f === 'eruptionReset') return 'eruption';
  if(f === 'eruption' || f === 'lavaTide' || f === 'petrify') return volcanoRulesOn(r) ? f : 'eruption';
  if(f === 'frozen') return 'frost';
  if(f === 'leylines') return 'leylines3';
  if(f === 'ashy') return 'ashyAfter';
  if(f === 'thunderHit') return 'thunderstorm';
  if(f === 'icefallHit') return 'icefall';
  if(f === 'stalactiteHit') return 'stalactites'; if(f === 'timberfallHit') return 'timberfall';
  return f;
}
function bossGimmickVfx(ev){
  const m = matchState; if(!m || !ev) return; const g = bossGimmickDefOf(ev.gimmick); if(!g) return;
  if(!(m.fxLib) && markFieldRow(bossGimmickRowKey(ev.gimmick))){ const p = document.getElementById('fieldCondCard'); if(p){ p.classList.add('has-new'); try{ fxHook('fieldReveal', p); }catch(e){} } }
  envCardsFire([ev], m);
  fxBatchVfx(ev);
  if(ev.hq){ const side = ev.side, hq = hqTileEl(side); if(m.displayHqShield && m.displayHqShield[side] != null) m.displayHqShield[side] = Math.max(0, m.displayHqShield[side] + (ev.shield || 0) - (ev.shieldLost || 0));
    try{ castleShieldSync(side); }catch(e){} if(hq) try{ floatText(hq, g.icon + ' ' + (ev.shield ? '+' + ev.shield : '−' + (ev.shieldLost || 0)) + '🛡️', ev.shield ? 'buff' : 'debuff'); }catch(e){} return; }
  if(ev.nap){ (ev.uids || []).forEach(u=>{ const rc = m.replayCards && m.replayCards[u]; if(rc) rc.asleep = Math.max(rc.asleep || 0, 1); const el = boardCardEl(u); if(el) try{ floatText(el, '💤', 'debuff'); updateCardStatusDisplay(u); }catch(e){} }); return; }
  const rc = m.replayCards && m.replayCards[ev.uid], el = boardCardEl(ev.uid);
  if(rc){ if(ev.dmg) rc.hp = Math.max(0, (rc.hp || 0) - ev.dmg); if(ev.heal) rc.hp = Math.min(rc.maxHp || rc.hp + ev.heal, (rc.hp || 0) + ev.heal);
    if(ev.freeze) rc.frozen = (rc.frozen || 0) + ev.freeze; if(ev.stun) rc.stunned = Math.max(rc.stunned | 0, 1); if(ev.blind) rc.blind = Math.max(rc.blind || 0, 1); if(ev.tangled) rc.tangled = Math.max(rc.tangled || 0, 1); }
  try{ updateCardHpDisplay(ev.uid); updateCardStatusDisplay(ev.uid); }catch(e){}
  if(!el) return;
  try{ if(ev.dmg) dnFloat(el, ev.dmg, {type:'physical'}); else if(ev.heal) floatText(el, g.icon + ' +' + ev.heal, 'heal'); else floatText(el, g.icon + ' ' + TX('ui.c11-' + ev.gimmick + '-name'), 'debuff'); }catch(e){}
  el.classList.add('boon-touched'); setTimeout(()=> el.classList.remove('boon-touched'), 900);
}
function fieldGapMaxMs(events){ let g = 0; (events || []).forEach(ev=>{ if(ev && ev._fxGap > g) g = ev._fxGap; }); return g; }
function castleThrowVfx(fromEl, toEl, glyph, landMs){
  if(!fromEl || !toEl || reducedMotion()) return;
  const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect(); if(!a.width || !b.width) return;
  const p0 = {x:a.left + a.width/2, y:a.top + a.height*0.3}, p1 = {x:b.left + b.width/2, y:b.top + b.height/2}, mid = {x:(p0.x + p1.x)/2, y:(p0.y + p1.y)/2 - 26};
  const p = document.createElement('div'); p.className = 'projectile castle-throw'; p.textContent = glyph || '🧪'; p.setAttribute('aria-hidden', 'true');
  p.style.cssText = 'font-size:28px; left:0; top:0; transition:none; opacity:0;'; document.body.appendChild(p);
  const fl = Math.max(80, Math.min(landMs, Math.round(330 / ((matchState && matchState.speedMult) || 1)))), t0 = performance.now() + Math.max(0, landMs - fl);
  const step = ()=>{ const k = Math.max(0, Math.min(1, (performance.now() - t0)/fl)), q = 1 - k;
    p.style.transform = `translate(${(q*q*p0.x + 2*q*k*mid.x + k*k*p1.x - 14).toFixed(1)}px, ${(q*q*p0.y + 2*q*k*mid.y + k*k*p1.y - 14).toFixed(1)}px) rotate(${(k*160 - 20).toFixed(0)}deg)`;
    p.style.opacity = performance.now() < t0 ? '0' : '1';
    if(k < 1) requestAnimationFrame(step); else p.remove(); };
  requestAnimationFrame(step); setTimeout(()=> p.remove(), landMs + 400);
}
function skillFxOnce(key){ const m = matchState, k = (m ? m.round : 0) + ':' + key; if(skillFxSeen.has(k)) return false; if(skillFxSeen.size > 400) skillFxSeen.clear(); skillFxSeen.add(k); return true; }
function labSkillFx(ev){
  const F = window.SkillFX; if(!F || !ev || reducedMotion() || !fxAtLeast('med')) return;
  const defs = getCardDefs(), el = uid=> uid == null ? null : boardCardEl(uid), fxOf = id=> ((defs[id]||{}).effects)||{};
  const bf = document.getElementById('battlefieldEl');
  switch(ev.type){
    case 'heal': break;
    case 'poisonTick': if(F.poisonCloud && skillFxOnce('poison' + ev.uid)){ const t = el(ev.uid); if(t) F.poisonCloud(t); } break;
    case 'bleedTick': if(F.bleedDrip && skillFxOnce('bleed' + ev.uid)){ const t = el(ev.uid); if(t) F.bleedDrip(t); } break;
    case 'thorns': if(F.thorns){ const d = el(ev.fromUid), a = el(ev.targetUid); if(d && a) F.thorns(d, a); } break;
    case 'deflect': { const t = el(ev.uid); if(t && F.helmetDeflect) F.helmetDeflect(t); if(ev.helmetGone){ const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid]; if(rc) rc.helmetGone = true; if(t){ try{ floatText(t, TX('ui.eng27-float-helmet'), 'buff'); }catch(e){} try{ updateCardStatusDisplay(ev.uid); }catch(e){} } } } break;
    case 'earthquake': if(F.earthquake && bf){ const foe = [...bf.querySelectorAll('#rowEnemy .board-card, #rowMine .board-card')].filter(x=> x.querySelector('.card-tile')).slice(0, 8); if(foe.length) F.earthquake(foe, {host: bf, speed: (matchState && matchState.speedMult) || 1}); } break;
    case 'fieldTick':
      if(ev.field === 'frozen' && F.frostChill && skillFxOnce('frost' + ev.uid)){ const t = el(ev.uid); if(t) F.frostChill(t); }
      else if(ev.field === 'immolation' && F.immolate){ if(ev.srcUid != null && skillFxOnce('immolate' + ev.srcUid)){ const s = el(ev.srcUid); if(s) F.immolate(s); }
        if(F.scorchMark && skillFxOnce('scorch' + ev.uid)){ const t = el(ev.uid); if(t) F.scorchMark(t); } }
      else if((ev.field === 'heat' || ev.field === 'immolation' || ev.field === 'lavaTide') && F.scorch && skillFxOnce('scorch' + ev.uid)){ const t = el(ev.uid); if(t) F.scorch(t); }
      else if(ev.field === 'swampFever' && F.poisonCloud && skillFxOnce('fever' + ev.uid)){ const t = el(ev.uid); if(t) F.poisonCloud(t); }
      else if(ev.field === 'freezing' && F.frostChill && skillFxOnce('freezing' + ev.uid)){ setTimeout(()=>{ const t = el(ev.uid); if(t) F.frostChill(t); }, 450); }
      break;
    case 'statusFx': if(ev.kind === 'frostbite' && F.frostChill){ const t = el(ev.targetUid || ev.uid || ev.attUid); if(t) F.frostChill(t); } break;
    case 'play': { const fx = fxOf(ev.defId), t = el(ev.uid); if(!t) break;
      if((fx.lantern || fx.illuminate) && F.lanternGlow) setTimeout(()=>{ const t2 = el(ev.uid); if(t2) F.lanternGlow(t2); }, 500);
      else if(fx.darksight && F.darksight) setTimeout(()=>{ const t2 = el(ev.uid); if(t2) F.darksight(t2); }, 500);
      else if((fx.guardian || fx.taunt) && F.guardian) setTimeout(()=>{ const t2 = el(ev.uid); if(t2) F.guardian(t2); }, 500);
      break; }
    case 'evaded': if((ev.reason === 'evasive' || ev.reason === 'swift' || ev.reason === 'canopy'   || ev.reason === 'canopyCover'  ) && F.evasiveDodge){ const t = el(ev.targetUid); if(t){ t.dataset.sfxDodge = '1';
      const a = el(ev.attUid), fromLeft = a ? a.getBoundingClientRect().left < t.getBoundingClientRect().left : Math.random() < .5;
      setTimeout(()=>{ const t2 = el(ev.targetUid) || t; F.evasiveDodge(t2, {fromLeft}); }, Math.max(0, evadeImpactMs(ev) - 90)); } }
      { const a = el(ev.attUid), t = el(ev.targetUid); if(a && t && fxOf(ev.attDefId).quick && F.quickStrike && quickImpactMs(ev) != null) F.quickStrike(a, t); }
      break;
    case 'blindMiss': { const fx = fxOf(ev.attDefId), a = el(ev.attUid); if(!a || !fx.quick || !F.quickStrike || quickImpactMs(ev) == null) break;
      if(ev.targetUid != null){ const t = el(ev.targetUid); if(t) F.quickStrike(a, t); } else if(ev.targetKind === 'hq') quickStrikeCastle(a, ev.side === 'A' ? 'B' : 'A'); break; }
    case 'hit': { const fx = fxOf(ev.attDefId), a = el(ev.attUid), t = el(ev.targetUid); if(!a || !t || ev.source) break;
      if(F.evasiveDodgeHit && !ev.sweep && !ev.swipe && !ev.fork && !ev.quake && !ev.ambush && !ev.boomerang){ const tf = fxOf(ev.targetDefId);
        if(tf.evasive && !fx.fencing){ const fromLeft = a.getBoundingClientRect().left < t.getBoundingClientRect().left;
          setTimeout(()=>{ const t2 = el(ev.targetUid); if(t2) F.evasiveDodgeHit(t2, {fromLeft}); }, Math.max(0, evadeImpactMs(ev) - 100)); } }
      if(fx.swarm && F.swarm && liveSwarmBonus({uid: ev.attUid}) > 0 && skillFxOnce('swarm' + ev.attUid)) vfxfSwarm(ev, a, t) || bugCrawlVfx(a, {n:10});
      else if(ev.sweep && !ev._cleave && F.cleave && skillFxOnce('cleave' + ev.attUid)) F.cleave(a, [t]);
      else if(fx.quick && F.quickStrike && quickImpactMs(ev) != null) F.quickStrike(a, t);
      if(ev.attDefId === 'puffball-bombardier' && skillFxOnce('puff' + ev.attUid + ':' + ev.targetUid)) setTimeout(()=> sporePuffVfx(el(ev.targetUid)), 120);
      break; }
    case 'hitHQ': { const fx = fxOf(ev.attDefId); if(fx.quick && F.quickStrike && quickImpactMs(ev) != null) quickStrikeCastle(el(ev.attUid), ev.targetSide); break; }
  }
}
function electricChain(ev){
  const pe = matchState && matchState.pendingElectric, a = boardCardEl(ev.attUid), t = boardCardEl(ev.targetUid);
  const mid = ev.arc && pe && String(pe.attUid) === String(ev.attUid) && pe.targetUid != null && String(pe.targetUid) !== String(ev.targetUid) ? boardCardEl(pe.targetUid) : null;
  return [a, mid, t].filter(Boolean);
}
function ninthPassVfx(ev){
  if(!ev || !matchState) return; const F = window.SkillFX;
  if(ev.type === 'bolt'){
    const am = animMs(); matchState.pendingBolt = {uid: ev.uid, element: ev.element};
    if(ev.element === 'shock') return;
    const from = boardCardEl(ev.uid) || hqTileEl(ev.side), to = ev.targetUid != null ? boardCardEl(ev.targetUid) : hqTileEl(ev.targetSide);
    try{ SoundKit.launch(); }catch(e){}
    if(window.FX && FX.H && FX.H.boltShot && fxLevel() !== 'none' && !reducedMotion() && from && to) FX.H.boltShot(from, to, {element: ev.element, spitfire: ev.key === 'spitfire', total: am.windup + am.projectile, uid: ev.uid});
    else if(F && F.boltGlob && fxLevel() !== 'none') F.boltGlob(from, to, {element: ev.element, flight: am.windup + am.projectile});
    else if(to) setTimeout(()=> spawnProjectile(from, to, '●'), am.windup);
    if(ev.element === 'poison' && to) setTimeout(()=>{ try{ floatText(to, `🐍 +${ev.amount} ☠`, 'debuff'); }catch(e){} }, am.windup + am.projectile);
    return;
  }
  if(ev.type === 'arrow') matchState.pendingBolt = null;
  if(ev.type === 'statusFx' && (ev.kind === 'chilli' || ev.kind === 'chilliBurn')){
    const t = boardCardEl(ev.targetUid);
    if(ev.kind === 'chilliBurn'){ const rc = matchState.replayCards && matchState.replayCards[ev.targetUid]; if(rc) rc.hp = Math.max(0, (rc.hp||0) - (ev.amount||0)); try{ updateCardHpDisplay(ev.targetUid); }catch(e){} }
    if(t && F && F.chilliHeat && !reducedMotion() && fxAtLeast('med')) F.chilliHeat(t, {burn: ev.kind === 'chilliBurn'});
  }
  if(ev.type === 'statusFx' && ev.kind === 'bloodlust'){
    const t = boardCardEl(ev.attUid);
    if(t && F && F.bloodlustPulse && !reducedMotion() && fxAtLeast('low')) F.bloodlustPulse(t, {full: ev.total != null && ev.total >= ev.max});
  }
}
function ui9TrapLaid(ev){
  try{ const m = matchState; if(!m || ev.srcUid == null) return; m.ui9Laid = m.ui9Laid || {}; m.ui9Laid[ev.srcUid] = true;
    const el = boardCardEl(ev.srcUid); if(!el) return;
    el.querySelectorAll('.ab-w2.ab-trap').forEach(x=>{ try{ x.style.transition = 'opacity .3s ease'; x.style.opacity = '0'; setTimeout(()=> x.remove(), 340); }catch(e){} }); }catch(e){}
}
function tiles1Hidden(by){ const m = matchState; return by != null && !!m && by !== viewerHandPid(m); }
function eqVfx(ev){
  if(ev.type === 'equipReady'){ const el = boardCardEl(ev.uid); if(el) floatText(el, `⚒️ +${ev.attack}/+${ev.health}`, 'buff'); }
  else if(ev.type === 'floorTick' && ev.dmg > 0){ const el = boardCardEl(ev.uid); if(el) dnFloat(el, ev.dmg, {type: ev.dmgType, mods: ev.mods}); }
  else if(ev.type === 'floorTick' && ev.poison > 0){ const el = boardCardEl(ev.uid); if(el) floatText(el, `${EQ_FLOOR_ICON[ev.kind] || ''} ☠${ev.poison}`, 'poison'); }
  else if(ev.type === 'floorSlide'){ const el = boardCardEl(ev.uid); if(el) floatText(el, '⛸️', 'buff'); }
  else if(ev.type === 'floorTick' && (ev.action === 'status' || ev.action === 'wait')){ const el = boardCardEl(ev.uid); if(el) floatText(el, `${EQ_FLOOR_ICON[ev.kind] || ''} ${ev.status === 'wet' ? '💧' : ev.status === 'confused' ? '😵‍💫' : '⏳+' + (ev.wait || 1)}`, 'debuff');
    if(el && ev.kind === 'mud' && ev.action === 'wait'){ cd1MudSplat(el); try{ SoundKit.at(el, ()=> SoundKit.mudSplat()); }catch(e){} } }
  else if(ev.type === 'floorSet' && !(ev.hidden && tiles1Hidden(ev.side === 'B' ? 2 : 1))){ const el = w2CellEl(ev.pid, ev.slot) || boardCardEl((tiles1UnitAt(ev.pid, ev.slot) || {}).uid); if(el && fxAtLeast('low')) floatText(el, EQ_FLOOR_ICON[ev.kind] || '⚠️', 'buff'); }
  else if(ev.type === 'floorEnd' && ev.why === 'wind'){ const el = w2CellEl(ev.pid, ev.slot) || boardCardEl((tiles1UnitAt(ev.pid, ev.slot) || {}).uid); if(el && fxAtLeast('low')) floatText(el, '🌬️', 'buff'); try{ SoundKit.swipeTone(); }catch(e){} }
}
function eq2HpBarHTML(c, d){
  if(!VIS3_UNIT_HPBAR) return '';
  const p = eq2HpParts(c, d); if(!(p.bonus > 0) && !(p.temp > 0)) return '';
  const pc = x=> (Math.max(0, x) / p.total * 100).toFixed(1) + '%';
  const tip = [TX('ui.eq2-hp-line', {hp: p.hp, max: p.max}), p.bonus > 0 ? TX('ui.eq2-hp-bonus', {n: p.bonus}) : '', p.temp > 0 ? TX('ui.eq2-hp-temp', {n: p.temp}) : ''].filter(Boolean).join(' · ');
  return `<span class="eq2-hpbar" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}"><i class="eq2-hb-base" style="width:${pc(Math.min(p.hp, p.base))}"></i><i class="eq2-hb-bonus" style="width:${pc(p.hp - p.base)}"></i><i class="eq2-hb-temp" style="width:${pc(p.temp)}"></i></span>`;
}
function eq2Vfx(ev){
  if(!ev || !matchState) return; const fl = (el, t, cls)=>{ if(el) try{ floatText(el, t, cls); }catch(e){} }, snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} };
  const defs = getCardDefs();
  switch(ev.type){
    case 'equip': { const rc = eq2Rc(ev.uid); if(rc){ rc.equipment = ev.equipDefId; rc.equipOn = !ev.pending; rc.equipDur = ev.dur != null ? ev.dur : null; } eq2Refresh(ev.uid); return; }
    case 'equipReady': { const rc = eq2Rc(ev.uid); if(rc) rc.equipOn = true; eq2Refresh(ev.uid); return; }
    case 'equipWear': { const rc = eq2Rc(ev.uid); if(rc) rc.equipDur = ev.dur; eq2Refresh(ev.uid);
      const el = boardCardEl(ev.uid), u = el && el.querySelector('.eq-under'); if(u){ u.classList.remove('eq2-wear'); void u.offsetWidth; u.classList.add('eq2-wear'); }
      if(ev.why !== 'hit') fl(el, `🧪 −${ev.n}${(defs[ev.equipDefId] || {}).icon || '⚒️'}`, 'debuff'); return; }
    case 'equipCrack': { if(ev.uid == null) return; const rc = eq2Rc(ev.uid); if(rc){ rc.equipLives = ev.lives; if(ev.dur != null) rc.equipDur = ev.dur; }
      const el = boardCardEl(ev.uid), u = el && el.querySelector('.eq-under'); if(u){ u.classList.remove('eq2-wear'); void u.offsetWidth; u.classList.add('eq2-wear'); }
      fl(el, TX('ui.e10-crack-float'), 'debuff'); snd('lockBreak'); eq2Refresh(ev.uid); return; }
    case 'equipBreak': { const rc = eq2Rc(ev.uid); if(rc){ rc.equipment = null; rc.equipOn = false; rc.equipDur = null; rc.equipLives = null; if(ev.atk != null) rc.atk = ev.atk; if(ev.hp != null) rc.hp = ev.hp; if(ev.maxHp != null) rc.maxHp = ev.maxHp; }
      const el = boardCardEl(ev.uid); eq2Shatter(el, (defs[ev.equipDefId] || {}).icon); fl(el, TX('ui.eq2-break'), 'debuff'); snd('lockBreak');
      try{ updateCardAtkDisplay(ev.uid); updateCardHpDisplay(ev.uid); }catch(e){} eq2Refresh(ev.uid); return; }
    case 'equipDrop': { const rc = eq2Rc(ev.fromUid); if(rc){ rc.equipment = null; rc.equipOn = false; rc.equipDur = null; } return; }
    case 'tempSoak': { const rc = eq2Rc(ev.uid); if(rc){ if(ev.pool === 'shell') rc.tempHp = ev.left; else rc.tempHpR = ev.left; } eq2Refresh(ev.uid);
      { const m = matchState, am = animMs(), at = m && m.resolving ? am.windup + am.impactPad : 0; setTimeout(()=>{ try{ updateCardStatusDisplay(ev.uid); }catch(e){} }, at); }
      return; }
    case 'dive': { const el = boardCardEl(ev.attUid); if(ev.strike){ en7Strike(ev); return; }   if(el){ el.classList.remove('eq2-diving'); void el.offsetWidth; el.classList.add('eq2-diving'); setTimeout(()=> el.classList.remove('eq2-diving'), 700); }
      fl(el, TX('ui.eq2-dive-float', {n: ev.bonus}), 'quick'); snd('featherFlutter'); return; }
    case 'parasiteAttach': { const rc = eq2Rc(ev.targetUid); if(rc) rc.parasite = {uid: ev.uid, defId: ev.defId, atk: ev.atk, hp: ev.hp, maxHp: ev.maxHp, wait: ev.wait};
      eq2Refresh(ev.targetUid); const el = boardCardEl(ev.targetUid); fl(el, (defs[ev.defId] || {}).icon || '🪱', 'debuff'); if(el){ el.classList.remove('eq2-hooked'); void el.offsetWidth; el.classList.add('eq2-hooked'); } snd('drip'); return; }
    case 'parasiteDrain': { const rc = eq2Rc(ev.targetUid); if(rc){ rc.hp = Math.max(0, (rc.hp || 0) - (ev.dmg || 0)); if(rc.parasite) rc.parasite.hp = ev.hp; }
      const el = boardCardEl(ev.targetUid); try{ updateCardHpDisplay(ev.targetUid); }catch(e){} if(el && ev.dmg > 0) try{ dnFloat(el, ev.dmg, {type: 'physical', mods: ev.mods}); }catch(e){}
      const p = el && el.querySelector('.eq2-para'); if(p){ p.classList.remove('eq2-feed'); void p.offsetWidth; p.classList.add('eq2-feed'); } eq2Refresh(ev.targetUid); return; }
    case 'parasiteDrop': { const rc = eq2Rc(ev.hostUid); if(rc) rc.parasite = null; return; }
    case 'raidStrike': { const el = ev.uid != null ? boardCardEl(ev.uid) : hqTileEl('A'), from = hqTileEl('B');
      if(from && el && fxAtLeast('low')) try{ spawnProjectile(from, el, '🦑'); }catch(e){}
      if(ev.guard){ fl(el, '🦺', 'buff'); const a = boardCardEl(ev.aimUid); fl(a, TX('ui.eq2-guarded'), 'quick'); }
      if(el && ev.uid != null && ev.dmg > 0) try{ dnFloat(el, ev.dmg, {type: 'physical', mods: ev.mods}); }catch(e){} snd('konk'); return; }
  }
  if(ev.type === 'statusFx' && ev.kind === 'bolster'){ const rc = eq2Rc(ev.targetUid), was = rc ? rc.tempHpR || 0 : 0; if(rc) rc.tempHpR = ev.amount; eq2Refresh(ev.targetUid);
    if(!was) fl(boardCardEl(ev.targetUid), `🫧 +${ev.amount}`, 'buff'); }
}
function giStatusBadges(c, badges){
  try{ const qn = qsSinkN(c); if(qn) badges.push(`<span class="abadge qs-pip" title="${escapeAttr(TX('ui.qs-pip-tip', {n: qn}))}">⏬</span>`); }catch(e){}
  if(c.brittle > 0) badges.push(`<span class="abadge brittle" title="${escapeAttr(TX('ui.brittle-tip', {n: c.brittle}))}">🪟${c.brittle}</span>`);
  const e = ((getCardDefs()[c.defId] || {}).effects) || {};
  if(e.prayerWard && (c.prayerTokens||0) > 0) badges.push(`<span class="abadge prayer-ward" title="${escapeAttr(TX('ui.prayer-ward-tip', {n: numOr(e.prayerWard, 1)}))}">🧿${numOr(e.prayerWard, 1)}</span>`);
}
function tf20Vfx(ev){
  if(!ev || ev.type !== 'fieldTick' || !TF20_FIELDS.has(ev.field) || !matchState) return; const m = matchState, F = window.SkillFX, bf = document.getElementById('battlefieldEl');
  const snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} }, fx = ()=> !reducedMotion() && fxAtLeast('low');
  const rc = ev.uid != null && m.replayCards ? m.replayCards[ev.uid] : null;
  switch(ev.field){
    case 'gatorChannels': snd('channelsRise'); if(fx()) tf20Rings(ev, '#3f9bd6'); return;
    case 'highBranches': snd('branchRustle'); if(fx()) tf20Rings(ev, '#5f9a3c'); return;
    case 'mudFlats': snd('mudSplat'); if(fx()) tf20Rings(ev, '#7a5230', true); return;
    case 'stalactites': { snd('stalactiteDrop'); const el = boardCardEl(ev.uid); if(ev.clear){ if(el) try{ floatText(el, '🪽', 'quick'); }catch(e){} return; }
      if(el && fx() && window.FX && FX.A && FX.A.landslide) try{ FX.A.landslide([el], {host:bf, spire:true}); }catch(e){} return; }
    case 'timberfall': { snd('timberFall'); const els = (ev.uids || []).map(u=> boardCardEl(u)).filter(Boolean); [1, 2].forEach(pid=>{ if(!tiles1UnitAt(pid, ev.col)){ const c = w2CellEl(pid, ev.col); if(c) els.push(c); } });
      if(els.length && fx() && window.FX && FX.A && FX.A.landslide) try{ FX.A.landslide(els, {host:bf, log:true}); }catch(e){}
      if(bf && fx()){ bf.classList.remove('erupt-rumble'); void bf.offsetWidth; bf.classList.add('erupt-rumble'); setTimeout(()=> bf.classList.remove('erupt-rumble'), 700); } return; }
    case 'stalactiteHit': case 'timberfallHit': { const el = boardCardEl(ev.uid); if(rc && ev.dmg > 0) rc.hp = Math.max(0, (rc.hp||0) - ev.dmg); try{ updateCardHpDisplay(ev.uid); }catch(e){}
      if(el) try{ dnFloat(el, ev.dmg, {type:'physical', mods: ev.mods}); shakeEl(el); }catch(e){} return; }
    case 'desertChill': { const el = boardCardEl(ev.uid); if(rc) rc.frozen = (rc.frozen||0) + 1; if(skillFxOnce('tf20chill' + (ev.round || ''))) snd('nightChill');
      if(el && F && F.frostChill && fx()) try{ F.frostChill(el); }catch(e){} try{ updateCardStatusDisplay(ev.uid); }catch(e){} return; }
  }
}
function sk2StatusBadges(c, badges){
  const e = ((getCardDefs()[c.defId] || {}).effects) || {};
  const b = sk2Val(c, 'sk2Berries'), sc = sk2Val(c, 'sk2Scavenge'), sv = sk2Val(c, 'sk2Salvage');
  if(b > 0) badges.push(`<span class="abadge sk2-berries" title="${escapeAttr(TX('ui.sk2-berries-tip', {n: b, b: SK2_UI.foragingBerries}))}">🫐${b}</span>`);
  if(sc > 0) badges.push(`<span class="abadge sk2-scavenge" title="${escapeAttr(TX('ui.sk2-scavenge-tip', {n: sc, m: sk2ScavengeEvery(e)}))}">🦝${sc}</span>`);
  if(sv > 0) badges.push(`<span class="abadge sk2-salvage" title="${escapeAttr(TX('ui.sk2-salvage-tip', {n: sv, m: sk2SalvageEvery(e)}))}">🏚️${sv}</span>`);
}
function s17SkillVfx(ev){
  if(!ev || !matchState) return; const m = matchState, F = window.SkillFX;
  const rcOf = u=> m.replayCards && u != null ? m.replayCards[u] : null;
  const fx = lvl=> !!F && !reducedMotion() && fxAtLeast(lvl || 'med');
  const fl = (el, txt, cls)=>{ if(el) try{ floatText(el, txt, cls); }catch(e){} };
  const snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} };
  const refresh = u=>{ try{ updateCardStatusDisplay(u); }catch(e){} };
  if(ev.type === 'reflectShot'){ const d = boardCardEl(ev.uid), a = ev.targetUid != null ? boardCardEl(ev.targetUid) : (()=>{ try{ return hqTileEl(ev.targetSide); }catch(e){ return null; } })();
    snd('reflectTone'); fl(d, '🪞 Reflect!', 'quick'); if(d && F && F.mirrorFlash && fx('low')) try{ F.mirrorFlash(d, a); }catch(e){} return; }
  if(ev.type === 'bloodlustLeap'){ const pid = ev.side === 'A' ? 1 : 2, rr = m.replayRows && m.replayRows[pid];
    if(m.replayCards && m.replayCards[ev.uid]) m.replayCards[ev.uid].slot = ev.to;
    if(rr){ const all = ['left','center','right'].flatMap(ln=> rr[ln]); const slotOf = u=>{ if(String(u) === String(ev.uid)) return ev.to; const rc = m.replayCards && m.replayCards[u]; return rc && rc.slot != null ? rc.slot : 0; };
      rr.center = all.filter(u=> slotOf(u) === 0); rr.left = all.filter(u=> slotOf(u) < 0).sort((a, b)=> Math.abs(slotOf(a)) - Math.abs(slotOf(b))); rr.right = all.filter(u=> slotOf(u) > 0).sort((a, b)=> slotOf(a) - slotOf(b)); }
    try{ renderBoard({collapseLandingUids:[]}); }catch(e){}
    snd('swipeTone'); const el = boardCardEl(ev.uid);
    if(el){ fl(el, '🩸 Leap!', 'debuff'); const dir = ev.to > ev.from ? 1 : -1; el.style.setProperty('--wave-dx', (dir * 14) + 'px'); el.style.setProperty('--wave-rot', (dir * 4) + 'deg'); el.classList.remove('wave-pushed'); void el.offsetWidth; el.classList.add('wave-pushed'); setTimeout(()=> el.classList.remove('wave-pushed'), 600);
      if(F && F.bloodlustPulse && fx('low')) try{ F.bloodlustPulse(el, {full:true}); }catch(e){} }
    return; }
  if(ev.type === 'sentry'){ fl(boardCardEl(ev.uid), '🗼 Sentry!', 'quick'); snd('ambushTone'); return; }
  if(ev.type === 'statusFx'){
    if(ev.kind === 'lasso'){ const el = boardCardEl(ev.targetUid), rc = rcOf(ev.targetUid); if(rc) rc.lassoed = 1; snd('curse'); fl(el, '➰ ' + TX('ui.eng15-stn-lassoed'), 'debuff'); if(el && F && F.vineBind && fx()) try{ F.vineBind(el, {}); }catch(e){} refresh(ev.targetUid); return; }
    if(ev.kind === 'pinDown'){ const el = boardCardEl(ev.targetUid), rc = rcOf(ev.targetUid); if(rc) rc.pinDown = 1; snd('curse'); fl(el, '📌 ' + TX('ui.e14-stn-pinned'), 'debuff'); if(el && F && F.vineBind && fx()) try{ F.vineBind(el, {}); }catch(e){} refresh(ev.targetUid); return; }
    if(ev.kind === 'webbed'){ const el = boardCardEl(ev.targetUid), rc = rcOf(ev.targetUid); if(rc) rc.webbed = Math.max(rc.webbed||0, ev.amount||1); snd('curse'); fl(el, '🕸️ Webbed', 'debuff'); if(el && F && F.vineBind && fx() && !(window.FX && FX.V && FX.V.owns && FX.V.owns(ev))) try{ F.vineBind(el, {}); }catch(e){}   refresh(ev.targetUid); return; }
    if(ev.kind === 'carrion'){ const el = boardCardEl(ev.targetUid), rc = rcOf(ev.targetUid); if(rc) rc.hp = Math.min(rc.maxHp || rc.hp + ev.amount, (rc.hp||0) + (ev.amount||0)); fl(el, `🦴 +${ev.amount}`, 'heal'); try{ updateCardHpDisplay(ev.targetUid); }catch(e){} return; }
    if(ev.kind === 'vanguard'){ w2Later(380, ()=> fl(boardCardEl(ev.targetUid), `🎖️ +${ev.amount}/+${ev.amount}`, 'heal')); return; }
  }
  if(ev.type === 'statusEnd' && ev.status === 'webbed'){ const rc = rcOf(ev.uid); if(rc) rc.webbed = 0; refresh(ev.uid); }
  if(ev.type === 'statusEnd' && ev.status === 'pinDown'){ const rc = rcOf(ev.uid); if(rc) rc.pinDown = 0; refresh(ev.uid); }
  if(ev.type === 'statusEnd' && ev.status === 'lassoed'){ const rc = rcOf(ev.uid); if(rc) rc.lassoed = 0; refresh(ev.uid); }
}
function skills2Vfx(ev){
  const snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} }, fl = (el, t, c)=>{ if(el) try{ floatText(el, t, c); }catch(e){} };
  const rc = u=> matchState && matchState.replayCards ? matchState.replayCards[u] : null;
  if(ev.type === 'amore'){ w2Later(500, ()=>{ const a = boardCardEl(ev.uid), b = boardCardEl(ev.mateUid);
      [ev.uid, ev.mateUid].forEach(u=>{ const r = rc(u); if(r){ r.maxHp += ev.hp; r.hp += ev.hp; r.amoreWith = u === ev.uid ? ev.mateUid : ev.uid; r.amoreRegen = ev.regen; } try{ updateCardHpDisplay(u); }catch(e){} });
      snd('rallyTone'); floatGlyphs(a, b, ['💕', '❤️', '💕']); floatGlyphs(b, a, ['❤️', '💕']); fl(a, `💕 +0/+${ev.hp}`, 'buff'); fl(b, `💕 +0/+${ev.hp}`, 'buff'); }); return; }
  if(ev.type === 'amoreBroken'){ const el = boardCardEl(ev.uid), r = rc(ev.uid); if(r){ r.amoreBroken = true; r.amoreRegen = 0; }
    snd('curse'); fl(el, '🤎 Heartbroken', 'debuff'); floatGlyphs(el, el, ['🤎', '💔'], {rise:30, rise2:60, size:26}); return; }
  if(ev.type === 'lumberBurn'){ const pill = document.getElementById(ev.side === 'A' ? 'hudLumberPill' : 'hudLumberPillB') || document.getElementById('hudLumberPill'), me = boardCardEl(ev.uid);
    if(ev.side === 'A' && pill) fl(pill, '🔥 -1', 'dmg'); if(pill && me && ev.side === 'A') floatGlyphs(pill, me, ['🔥'], {size:18, rise:20}); else if(me) fl(me, '🔥 -1🪵', 'debuff'); snd('burnAway'); return; }
  if(ev.type === 'fireHit'){ const at = Math.max(0, (animMs().windup||0) + (animMs().impactPad||0) + 60);
    setTimeout(()=>{ const el = ev.castle ? hqTileEl(ev.targetSide) : boardCardEl(ev.targetUid); try{ dnFloat(el, ev.dmg, {type:'heat', mods: ev.mods}); }catch(e){}
      if(!ev.castle){ const r = rc(ev.targetUid); if(r) r.hp = Math.max(0, (r.hp||0) - (ev.dmg||0)); try{ updateCardHpDisplay(ev.targetUid); }catch(e){} }
      else try{ displayHqDamage(matchState, ev.targetSide, ev.dmg); }catch(e){}
      if(el) floatGlyphs(el, el, ['🔥', '🔥'], {size:20, rise:26, rise2:44, ms:700}); }, at); return; }
}
function ui14BoomLethal(ev){
  try{ const m = matchState; if(!m || !ev || !ev.boomerang) return false; const pid = ev.targetSide === 'A' ? 1 : 2, hq = m.players[pid] && m.players[pid].hq; if(!hq || hq.hp > 0) return false;
    const shown = m.displayHqHp && m.displayHqHp[ev.targetSide] != null ? m.displayHqHp[ev.targetSide] : null;
    return shown == null ? true : shown - (ev.dmg || 0) <= 0; }catch(e){ return false; }
}
function en2BoomOrphanFlight(ev){
  if(!hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  const home = (ev.homeUid != null && boardCardEl(ev.homeUid)) || hqTileEl(ev.side); if(!home) return;
  const foeSide = ev.side === 'A' ? 'B' : 'A', far = (ev.farUid != null && boardCardEl(ev.farUid)) || (ev.hitCastle ? hqTileEl(foeSide) : null);
  const h = en2Ctr(home), f = far ? en2Ctr(far) : {x:h.x, y: ev.side === 'A' ? -60 : innerHeight + 60};
  const dx = h.x - f.x, dy = h.y - f.y, L = Math.hypot(dx, dy) || 1, D = Math.max(innerWidth, innerHeight) * .8;
  const bm = en2Layer('🪃'); gsap.set(bm, {x:f.x - dx/L*D, y:f.y - dy/L*D, xPercent:-50, yPercent:-50});
  try{ SoundKit.boomerangWhirr(); }catch(e){}
  gsap.timeline({onComplete:()=> bm.remove()})
    .to(bm, {x:f.x, y:f.y, duration:.38, ease:'none'})
    .to(bm, {rotation:`+=${360*6}`, duration:.38 + .55, ease:'none'}, 0)
    .add(()=>{ if(far) en2Knock(far, dy < 0 ? 90 : -90, .8); }, .38)
    .to(bm, {x:h.x, y:h.y, duration:.55, ease:'power1.in'}, .38)
    .add(()=>{ en2Ring(h.x, h.y, 56); en2Knock(home, dy > 0 ? 90 : -90, .7); }, .93)
    .to(bm, {scale:.5, opacity:0, duration:.14}, .93);
}
function en2Claw(x, y, size, flip){ const c = en2Layer(EN2_CLAW_SVG, 'en2-claw'); c.style.width = size + 'px'; c.style.height = Math.round(size*.75) + 'px';
  gsap.set(c, {x, y, xPercent:-50, yPercent:-50, scaleX: flip ? -1 : 1}); return {el:c, top:c.querySelector('.en2-jaw-top'), bot:c.querySelector('.en2-jaw-bot')}; }
function en2PatchInFlight(){ try{ if(window.SkillFX && SkillFX.boomerangInFlight && !SkillFX.__en2){ const inF = SkillFX.boomerangInFlight; SkillFX.boomerangInFlight = key=> (key != null && (EN2_BOOM_FLIGHTS[String(key)] || 0) > Date.now()) || inF(key); SkillFX.__en2 = true; } }catch(e){} }
function en3BrambleArmorVfx(ev){
  const am = animMs(); setTimeout(()=>{ const c = hqTileEl(ev.side); if(!c) return; try{ floatText(c, TX('ui.en3-float-bramble-armor'), 'buff'); }catch(e){}
    try{ SoundKit.markArmor ? SoundKit.markArmor() : SoundKit.clang(); }catch(e){}
    if(hasGsap() && !reducedMotion() && fxAtLeast('low')){ const b = en2Ctr(c), s = en2Layer('🛡️', 'en3-bramble-ting'); gsap.set(s, {x:b.x, y:b.y, xPercent:-50, yPercent:-50, scale:.4, opacity:0});
      gsap.timeline({onComplete:()=> s.remove()}).to(s, {scale:1.15, opacity:1, duration:.14, ease:'back.out(2.4)'}).add(()=> en2Ring(b.x, b.y, 70)).to(s, {scale:1, duration:.08}).to(s, {opacity:0, y:'-=10', duration:.32, delay:.22}); } }, am.windup + am.impactPad + 40);
}
function EN3_STACK_DROP_MS(){ return Math.max(160, Math.round(520 / ((matchState && matchState.speedMult) || 1))); }
function en4LogText(ev, nm){
  if(!ev) return null;
  if(ev.type === 'statusFx' && ev.kind === 'hemorrhage') return {cls:'bleed', text:TX('ui.en4-log-hemorrhage', {att: nm(ev.attDefId), name: nm(ev.targetDefId), from: ev.from||0, n: ev.total||0})};
  if(ev.type === 'statusFx' && ev.kind === 'greaterPoison') return {cls:'poison', text: ev.converted > 0 ? TX('ui.en4-log-greater-poison-conv', {att: nm(ev.attDefId), name: nm(ev.targetDefId), c: ev.converted, n: ev.total||0}) : TX('ui.en4-log-greater-poison', {att: nm(ev.attDefId), name: nm(ev.targetDefId), a: ev.amount||1, n: ev.total||0})};
  if(ev.type === 'greaterPoisonTick') return {cls:'poison', text:TX('ui.en4-log-gp-tick', {name: nm(ev.defId), d: dnLogNum(ev.dmg, ev)})};
  if(ev.type === 'shoreUp') return {cls:'', text:TX('ui.en4-log-shore-up', {name: nm(ev.defId)})};
  return null;
}
function en5CanopyVfx(ev){
  setTimeout(()=>{ const el = boardCardEl(ev.targetUid); if(!el) return; try{ tintPulse(el, 'en5-canopy-pulse'); }catch(e){}
    if(!hasGsap() || reducedMotion() || !fxAtLeast('low')) return; const c = en2Ctr(el);
    for(let i = 0; i < 5; i++){ const lf = en2Layer(i % 2 ? '🍃' : '🌿', 'en5-canopy-leaf'), ang = -150 + i * 30, r = c.w * .55;
      gsap.set(lf, {x:c.x + Math.cos(ang * Math.PI / 180) * r * .3, y:c.y - c.h * .35, xPercent:-50, yPercent:-50, scale:.5, opacity:0, rotation:ang});
      gsap.timeline({delay:i * .03, onComplete:()=> lf.remove()}).to(lf, {opacity:1, scale:1, duration:.08})
        .to(lf, {x:c.x + Math.cos(ang * Math.PI / 180) * r, y:c.y + Math.sin(ang * Math.PI / 180) * r * .5 + c.h * .2, rotation:ang + 90, duration:.5, ease:'sine.out'}).to(lf, {opacity:0, duration:.2}); } }, en4ImpactMs());
}
function en8LogText(ev, nm){
  if(!ev) return null; const who = s=> s === 'A' ? TX('ui.en8-you') : TX('ui.en8-foe');
  if(ev.type === 'lumber' && ev.cause === 'windfall') return {cls:'gold', text:'🍃 ' + TX('ui.en8-log-windfall', {n: ev.amount, side: who(ev.side)})};
  if(ev.type === 'lumber' && ['scavenge', 'salvage', 'coppice', 'driftwood'].includes(ev.cause)) return {cls:'gold', text:TX('ui.en8-log-' + ev.cause, {name: nm(ev.defId), n: ev.amount})};
  if(ev.type === 'pearl') return {cls:'gold', text:TX('ui.en8-log-pearl', {name: nm(ev.defId), n: ev.amount})};
  if(ev.type === 'heal' && ev.cause === 'brambleMend') return {cls:'heal', text:TX('ui.en8-log-mend', {name: nm(ev.targetDefId), n: ev.amount, side: who(ev.side)})};
  return null;
}
function en6LogText(ev, nm){
  if(!ev) return null;
  if(ev.type === 'statusFx' && ev.kind === 'hibernate') return {cls:'', text:TX(ev.on ? 'ui.en6-log-hib-on' : 'ui.en6-log-hib-off', {name: nm(ev.targetDefId)})};
  if(ev.type === 'heal' && ev.cause === 'hibernate') return {cls:'heal', text:TX('ui.en6-log-hib-heal', {name: nm(ev.targetDefId), n: ev.amount})};
  if(ev.type === 'season') return {cls:'gold', text:TX('ui.en6-log-season', {season: en6SeasonName(ev.season)})};
  if(ev.type === 'brambleShot') return {cls:'', text:TX(ev.targetSide === 'B' ? 'ui.en6-log-bramble-foe' : 'ui.en6-log-bramble-you', {name: nm(ev.defId), d: ev.amount})};
  return null;
}
function fx1206Cue(name, at){ try{ const S = fx1206Install(SoundKit); if(S && typeof S[name] === 'function'){ if(at && S.at) S.at(at, ()=> S[name]()); else S[name](); } }catch(e){} }
function fx1206At(el, pip){ const t = pip || (el && el.querySelector && (el.querySelector('.badges:not(.only-bounty)') || el.querySelector('.card-tile'))) || el, r = t && t.getBoundingClientRect ? t.getBoundingClientRect() : null;
  return r && r.width ? {x:r.left + r.width/2, y:r.top + r.height/2, w:r.width, h:r.height} : null; }
function fx1206Look(kind, a, b, o){
  o = o || {}; if(!FX1206[kind] || !document.body.animate || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  const sp = Math.max(1, o.speed || 1), lo = o.level === 'low', pip = fx1206Pip(a, kind);
  const box = e=>{ if(e && e.x != null && !e.getBoundingClientRect) return {x:e.x, y:e.y, w:44, h:55, bot:e.y + 27};
    const t = (e && e.querySelector && e.querySelector('.card-tile')) || e, r = t && t.getBoundingClientRect ? t.getBoundingClientRect() : null; return r && r.width ? {x:r.left + r.width/2, y:r.top + r.height/2, w:r.width, h:r.height, bot:r.bottom} : null; };
  const pop = d=>{ const p = !o.noPip && fx1206At(a, pip); if(!p) return; fx1206Later(()=> fx1206Squash(pip, sp), d); fx1206Ring(p.x, p.y, kind, lo ? 1.6 : 2.3, 380/sp, d); };
  const chips = (c, y, n, d)=>{ for(let i = 0; i < n; i++){ const g = -Math.PI*(.12 + .76*i/Math.max(1, n - 1)), R = c.w*(.38 + (i % 2)*.16);
    fx1206Node('fx1206-chip', c.x, y, [{transform:'translate(0,0) rotate(0deg)', opacity:0}, {transform:'translate(0,0) rotate(0deg)', opacity:1, offset:.1}, {transform:`translate(${(Math.cos(g)*R).toFixed(1)}px, ${(Math.sin(g)*R*.7 - 4).toFixed(1)}px) rotate(${i % 2 ? 160 : -140}deg)`, opacity:0}], 420/sp, d + i*20/sp); } };
  const rise = (cls, x, y, n, ms, d, up)=>{ for(let i = 0; i < n; i++) fx1206Node(cls, x + (i - (n - 1)/2)*9, y, [{transform:'translateY(0) scale(.5)', opacity:0}, {transform:'translateY(-6px) scale(1)', opacity:1, offset:.3}, {transform:`translateY(${-(up || 24) - i*5}px) scale(.6)`, opacity:0}], ms/sp, d + i*50/sp); };
  if(kind === 'forge'){ pop(0);
    if(!lo && window.FX && FX.V && FX.V.repairSparks) FX.V.repairSparks(a, {level:o.level, speed:sp});
    if(b && window.SkillFX && SkillFX.lootArc) fx1206Later(()=>{ if(a.isConnected && b.isConnected) SkillFX.lootArc(a, b, {glyph:'🗡️', n:1}); }, 240/sp); return; }
  if(kind === 'excavate'){ pop(0); const c = box(b); if(!c) return;
    fx1206Ring(c.x, c.bot - c.h*.06, kind, 2.6, 520/sp, 0, true); if(!lo){ fx1206Ring(c.x, c.bot - c.h*.06, kind, 1.8, 520/sp, 120/sp, true); chips(c, c.bot - c.h*.1, 5, 40/sp); }
    const t = fx1206Node('fx1206-fossil', c.x, c.y, [{opacity:.92}, {opacity:.92, offset:.35}, {opacity:0}], 680/sp, 0); t.style.width = c.w + 'px'; t.style.height = c.h + 'px'; return; }
  if(kind === 'skyfall'){ pop(0); const c = box(b); if(!c) return;
    const imp = Math.max(0, o.impact || 0), fall = Math.max(160, Math.min(imp || 380/sp, 380/sp)), t0 = Math.max(0, imp - fall), H = Math.min(c.y + 40, 260), dx = (c.w*.2).toFixed(0);
    const sh = fx1206Node('fx1206-shadow', c.x, c.bot - 8, [{transform:'scale(.2)', opacity:0}, {transform:'scale(1)', opacity:.7, offset:.9}, {transform:'scale(1.1)', opacity:0}], fall + 90, t0, '', 'ease-in'); sh.style.width = (c.w*.8).toFixed(0) + 'px';
    fx1206Node('fx1206-rock', c.x, c.y, [{transform:`translate(${dx}px, ${-H}px) rotate(0deg)`, opacity:0}, {transform:`translate(${dx*.85}px, ${(-H*.85).toFixed(0)}px) rotate(30deg)`, opacity:1, offset:.12},
      {transform:'translate(0,0) rotate(220deg)', opacity:1, offset:.95}, {transform:'translate(0,0) rotate(230deg) scale(.5)', opacity:0}], fall + 30, t0, '', 'cubic-bezier(.55,0,.9,.6)');
    fx1206Ring(c.x, c.bot - c.h*.1, kind, 2.6, 460/sp, t0 + fall, true); if(!lo){ fx1206Ring(c.x, c.y, kind, 1.9, 360/sp, t0 + fall); chips(c, c.y, 5, t0 + fall); } return; }
  if(kind === 'kinRally' || kind === 'armourer' || kind === 'grant'){
    const p = o.toAlly ? fx1206At(a, pip) : box(b), q = o.toAlly ? box(b) : fx1206At(a, pip); if(!p || !q) return; const dx = q.x - p.x, dy = q.y - p.y, T = 300/sp;
    fx1206Node('fx1206-spark', p.x, p.y, [{transform:'translate(0,0) scale(.5)', opacity:0}, {transform:'translate(0,0) scale(1.3)', opacity:1, offset:.15}, {transform:`translate(${(dx*.5).toFixed(1)}px, ${(dy*.5 - 22).toFixed(1)}px) scale(1)`, opacity:1, offset:.55},
      {transform:`translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(.7)`, opacity:0}], T, 0, '', 'ease-in-out').style.setProperty('--c', FX1206[kind].c);
    if(o.toAlly) fx1206Ring(q.x, q.y, kind, lo ? 1.6 : 2.3, 380/sp, T*.9); else pop(T*.9);
    const c = kind === 'armourer' && !lo ? box(b) : null;
    if(c){ const g = fx1206Node('fx1206-glint', c.x, c.y, [{opacity:0}, {opacity:1, offset:.15}, {opacity:1, offset:.8}, {opacity:0}], 440/sp, T*.9); g.style.width = c.w + 'px'; g.style.height = c.h + 'px';
      const bar = document.createElement('i'); g.appendChild(bar); try{ bar.animate([{transform:'translateX(-120%) skewX(-18deg)'}, {transform:`translateX(${(c.w*1.2).toFixed(0)}px) skewX(-18deg)`}], {duration:440/sp, delay:T*.9, easing:'ease-out', fill:'both'}); }catch(e){} }
    return; }
  if(kind === 'heavyMetal'){ pop(0); const p = fx1206At(a, pip); if(!p) return;
    const y = p.y - p.h/2 - 9;
    fx1206Node('fx1206-tick', p.x, y, [{transform:'translateY(-26px) scale(1.5)', opacity:0, easing:'cubic-bezier(.4,0,.6,1.6)'}, {transform:'translateY(0) scale(1.1, .9)', opacity:1, offset:.22, easing:'ease-out'},
      {transform:'translateY(-2px) scale(1)', opacity:1, offset:.6, easing:'ease-in'}, {transform:`translateY(${lo ? -16 : -26}px) scale(.9)`, opacity:0}], 900/sp, 0, '+1' + (o.ore === 'metal' ? '🔩' : '🪨'), 'linear');
    if(!lo){ fx1206Ring(p.x, y + 8, kind, 2, 320/sp, 190/sp, true); chips({x:p.x, w:Math.max(26, p.w)}, y + 6, 3, 190/sp); } return; }
  if(kind === 'climb'){ const c = box(a); if(!c) return;
    const P = [0, 1, 2].map(i=> ({x:c.x - c.w*.22 + i*c.w*.22, y:c.bot - c.h*(.2 + .26*i)})), D = 900/sp, at = [.12, .42, .72];
    if(lo){ fx1206Ring(P[0].x, P[0].y + 12, kind, 1.8, 380/sp, 0, true); pop(100/sp); return; }
    const kf = [{transform:'translate(0, 6px) scale(.6)', opacity:0}, {transform:'translate(0, 0) scale(1)', opacity:1, offset:at[0]}], xy = (q, dy)=> `${(q.x - P[0].x).toFixed(1)}px, ${(q.y - P[0].y + (dy || 0)).toFixed(1)}px`;
    [1, 2].forEach(i=> kf.push({transform:`translate(${xy({x:(P[i - 1].x + P[i].x)/2, y:(P[i - 1].y + P[i].y)/2}, -12)}) scale(1.05, .95)`, opacity:1, offset:at[i] - .15, easing:'ease-out'}, {transform:`translate(${xy(P[i])}) scale(1)`, opacity:1, offset:at[i]}));
    kf.push({transform:`translate(${xy(P[2], -6)}) scale(.8)`, opacity:0});
    P.forEach((q, i)=>{ fx1206Node('fx1206-hold', q.x, q.y + 13, [{transform:'scaleX(.2)', opacity:0}, {transform:'scaleX(1)', opacity:1, offset:.12}, {transform:'scaleX(1)', opacity:1, offset:.85}, {transform:'scaleX(1)', opacity:0}], D + 200/sp, i*60/sp, '', 'linear');
      fx1206Ring(q.x, q.y + 14, kind, 1.6, 300/sp, D*at[i], true); });
    fx1206Node('fx1206-climber', P[0].x, P[0].y, kf, D, 0, '🧗', 'linear'); pop(D*at[2]); return; }
  if(kind === 'darkness'){ const d = 400/sp; pop(d); const p = fx1206At(a, pip); if(p && !lo) rise('fx1206-mote', p.x, p.y, 3, 460, d, 22); return; }
  if(kind === 'coreEvil'){ const p = box(a); if(!p) return; fx1206Ring(p.x, p.y, kind, 2.4, 460/sp, 0); if(lo) return;
    fx1206Ring(p.x, p.y, kind, 1.6, 420/sp, 120/sp);
    fx1206Node('fx1206-star', p.x, p.y, [{transform:'translateY(4px) scale(.3) rotate(-90deg)', opacity:0}, {transform:'translateY(-6px) scale(1.25) rotate(0deg)', opacity:1, offset:.3}, {transform:`translateY(${-Math.max(26, p.h*.6).toFixed(0)}px) scale(.8)`, opacity:0}], 620/sp, 60/sp, '★');
    rise('fx1206-mote', p.x, p.y, 4, 520, 80/sp, 30); }
}
function fx1206Draws(){ return fxAtLeast('low') && !reducedMotion() && !!document.body.animate && !document.hidden; }
function vfx7LooksFor(m){
  const ids = [];
  try{ const rows = fieldConditionRows(matchFieldRules(m)); rows.forEach(r=>{ const id = r.as || (r.key === 'tunnelWind' ? 'tunnelWind' : r.key === 'stalactites' ? 'caveIn'   : null); if(id && VFX7_LOOKS[id] && !ids.includes(id)) ids.push(id); }); }catch(e){}
  try{ const mid = m.conquestNode && m.conquestNode.mapId, cm = mid && (typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []).find(x=> x.id === mid), a = cm && !cm.sub && VFX7_MAPS[mid]; if(a) ids.unshift(a); }catch(e){}
  return ids;
}
function vfx7Hit(el, dmg, o){
  o = o || {}; if(!el || o.blocked || !(dmg > 0) || !vfx7Draws()) return 0;
  const tier = o.crit ? 3 : (o.hq || dmg >= 8) ? 2 : dmg >= 4 ? 1 : 0; if(!tier) return 0;
  const now = performance.now(); const hq = vfx7HitAt.a; while(hq.length && now - hq[0] > 400) hq.shift(); if(hq.length >= 6) return 0; hq.push(now);
  const rays = tier >= 2 && fxAtLeast('high');
  vfx7Later(el, r=>{ const c = VFX7_HIT_C[o.type] || VFX7_HIT_C.physical, x = r.left + r.width/2, y = r.top + r.height/2, sp = vfx7Speed(), S = v=> `scale(${v})`, big = [0, 2.1, 3, 3.8][tier];
    fx1206Node('fx1206-ring', x, y, [{transform:S(.4), opacity:0}, {transform:S(.9), opacity:1, offset:.2}, {transform:S(big), opacity:0}], 340/sp, 0).style.setProperty('--c', c);
    if(o.crit) fx1206Node('fx1206-ring', x, y, [{transform:S(.3), opacity:0}, {transform:S(.8), opacity:1, offset:.2}, {transform:S(big*1.3), opacity:0}], 420/sp, 70/sp).style.setProperty('--c', '#ffd36a');
    if(rays){ const R = v=> `scale(${v}) rotate(`;
      for(let i = 0; i < (tier === 3 ? 2 : 1); i++) fx1206Node('vfx7-rays', x, y, [{transform:R(.4) + (i*15) + 'deg)', opacity:0}, {transform:R(1) + (i*15 + 10) + 'deg)', opacity:1, offset:.3}, {transform:R(Math.max(1.6, r.width/34)) + (i*15 + 25) + 'deg)', opacity:0}], 320/sp, i*40/sp, '', 'ease-out').style.setProperty('--c', o.crit ? '#ffe28a' : c); } });
  return tier;
}
function cd1Kill(ev){ const rc = ev && ev.type === 'hit' && matchState && matchState.replayCards && matchState.replayCards[ev.targetUid]; return !!(rc && rc.hp > 0 && (ev.dmg || 0) > 0 && rc.hp - ev.dmg <= 0); }
function cd1StopMs(dmg, kill){ return Math.min(90, 60 + Math.max(0, (dmg || 0) - CD1_SLAM_DMG)*4 + (kill ? 15 : 0)); }
function cd1Flash(el, kill){
  const t = (el.querySelector && el.querySelector('.card-tile')) || el; if(!t || !t.animate) return 0;
  const f = document.createElement('span'); f.className = 'cd1-flash'; f.setAttribute('aria-hidden', 'true'); t.appendChild(f);
  const o = kill ? .95 : .85, a = f.animate([{opacity:o}, {opacity:o, offset:.3}, {opacity:0}], {duration: kill ? 150 : 110, easing:'ease-out'});
  a.onfinish = a.oncancel = ()=> f.remove(); setTimeout(()=> f.remove(), 1000);
  return 1;
}
function cd1Kick(el, dmg, kill){
  const bf = document.querySelector('.battlefield'); if(!bf || !bf.animate) return 0;
  const now = performance.now(); if(now - cd1KickAt.t < 150) return 0; cd1KickAt.t = now;
  const d = Math.max(0, dmg || 0), big = shakeStrengthForHit(d), k = fxAtLeast('high') ? 1 : .6, up = el.closest && el.closest('#rowEnemy, [data-row="enemy"]') ? -1 : 1;
  const a = Math.min(10, 1.5 + .15*Math.min(d, 15) + 7.5*big + (kill ? 1 : 0))*k, sx = (Math.random() < .5 ? -1 : 1)*a*.35, P = (x, y)=> `${x.toFixed(1)}px ${y.toFixed(1)}px`;
  bf.animate([{translate:'0px 0px'}, {translate:P(sx, up*a), offset:.18}, {translate:P(-sx*.6, -up*a*.55), offset:.42}, {translate:P(sx*.3, up*a*.25), offset:.68}, {translate:'0px 0px'}],
    {duration: 180 + 8*Math.min(d, 15) + 250*big, easing:'ease-out', composite:'add'});
  return 1;
}
function vfxcRise(age){ const t = Math.min(1, Math.max(0, age/870)); for(let i = 1; i < VFXC_RISE.length; i++){ const [t0, y0] = VFXC_RISE[i - 1], [t1, y1] = VFXC_RISE[i]; if(t <= t1) return y0 + (y1 - y0)*(t - t0)/(t1 - t0); } return 54; }
function vfxcLaneKey(el){ const c = el && el.closest && el.closest('.board-card[data-uid]'); return c ? 'u' + c.getAttribute('data-uid') : el; }
function vfxcLaneY(el){ const a = vfxcLanes.get(vfxcLaneKey(el)); return a && a.length ? a[a.length - 1].y : 0; }
function vfxdVfx(ev){
  if(!ev || VFXD_SEEN.has(ev)) return; VFXD_SEEN.add(ev); if(!vfxdT.t && matchState && !matchState.over) vfxdT.t = setTimeout(vfxdTick, 1500);
  const T = ev.type;
  if((T === 'hit' || T === 'hitHQ' || T === 'evaded') && ev.ranged && FX1206_SEEN.has(ev)) vfxdStreak(T === 'hitHQ' ? hqTileEl(ev.targetSide) : boardCardEl(ev.targetUid), eighthHitAtMs(ev));
  else if((T === 'stone' || T === 'metal') && ev.bonus > 0) vfxdOre(ev);
}
function vfxfFamily(defId){
  if(vfxfFams.has(defId)) return vfxfFams.get(defId);
  const d = vfxcDef(defId) || {}, sw = (d.effects || {}).swarm, X = typeof BramblewoodTaxonomy !== 'undefined' ? BramblewoodTaxonomy : null, picked = new Set();
  (Array.isArray(sw) ? sw : (sw && sw.v) || []).forEach(t=> X ? X.ancestors(t).forEach(k=> picked.add(k)) : picked.add(String(t).toLowerCase()));
  const of = s=> (VFXF_FAMILIES.find(f=> f[1].some(k=> s.has(k))) || [])[0] || null, f = of(picked) || (X ? of(X.typeSet(d)) : null);
  vfxfFams.set(defId, f); return f;
}
function matchLogPanelHTML(){
  const list = loadRecentOpponents(), defs = getCardDefs();
  const tab = matchLogTab || (list.length ? matchLogKind(list[0]) : 'pvp');
  const rows = kind=> list.map((o, i)=> Object.assign({i}, o)).filter(o=> matchLogKind(o) === kind);
  const when = t=>{ const d = new Date(t || 0); return isNaN(d) || !t ? '' : d.toLocaleDateString(undefined, {month:'short', day:'numeric'}); };
  const row = o=>{
    const top = Object.keys(o.deck || {}).sort((a, b)=> o.deck[b] - o.deck[a]).slice(0, 5).map(id=> defs[id] ? defs[id].icon : '').join('');
    const mode = (RECENT_OPP_MODE_LABEL[o.mode] || o.mode || '') + (o.standard ? ' · Standard' : '');
    return `<button type="button" class="ro-row ro-btn ml-row" data-ro-view="${o.i}" title="${escapeAttr(TX('ui.ar-log-open'))}"><span class="ro-res ${o.result || ''}">${o.result==='win' ? 'W' : o.result==='loss' ? 'L' : 'D'}</span>
      <span class="ro-name"><b>${escapeHtml(o.name || 'Opponent')}</b><span class="ro-meta">${escapeHtml(mode)}${o.myDeck && !o.standard ? ` · 🃏 ${escapeHtml(o.myDeck)}` : ''} · <span aria-hidden="true">${top}</span></span></span>
      <span class="ml-date">${escapeHtml(when(o.at))}</span></button>`;
  };
  const pane = kind=>{ const r = rows(kind);
    return `<div class="ro-list ro-compact ml-list" id="matchLog-${kind}" data-ml-list="${kind}" role="tabpanel" aria-labelledby="matchLogTab-${kind}" ${kind === tab ? '' : 'hidden'}>${r.length ? r.map(row).join('') : `<p class="empty-hint ml-empty">${escapeHtml(TX(kind === 'pvp' ? 'ui.ar-log-empty-pvp' : 'ui.ar-log-empty-pve'))}</p>`}</div>`; };
  const tabBtn = (kind, label)=> `<button type="button" class="tk-speed-btn ${kind === tab ? 'is-on' : ''}" role="tab" id="matchLogTab-${kind}" aria-selected="${kind === tab}" aria-controls="matchLog-${kind}" data-ml-tab="${kind}">${label} <small>${rows(kind).length}</small></button>`;
  return `<div class="panel pf-matchlog" id="matchLogPanel"><div class="ml-head"><h3>📜 ${escapeHtml(TX('ui.ar-log-title'))}</h3>
      <div class="ml-tabs" role="tablist" aria-label="${escapeAttr(TX('ui.ar-log-title'))}">${tabBtn('pvp', '⚔️ PvP')}${tabBtn('pve', '🗺️ ' + escapeHtml(TX('ui.ar-log-pve')))}</div></div>
    ${pane('pvp')}${pane('pve')}</div>`;
}
function wireRecentOpponents(){
  const list = loadRecentOpponents();
  const load = i=>{ const o = list[i]; if(!o) return false; simDecks.A = Object.assign({}, myDeckCounts); simDecks.B = Object.assign({}, o.deck); simAnyDeckSize = true; return true; };
  document.querySelectorAll('[data-ro-load]').forEach(b=> b.onclick = ()=>{ if(load(+b.dataset.roLoad)){ renderSim(); showToast(TX('toast.loaded-your-deck-as-a-their'), 'ok'); } });
  document.querySelectorAll('[data-ro-sim]').forEach(b=> b.onclick = ()=>{ if(!load(+b.dataset.roSim)) return; renderSim(); const n = document.getElementById('nInput'); if(n) n.value = 1000; runSimulation(); });
}
async function runPowerTest(){
  const btn = document.getElementById('ptRunBtn');
  const rounds = Math.max(5, Math.min(50, Number(document.getElementById('ptRounds').value)||10));
  const trials = Math.max(1, Math.min(200, Number(document.getElementById('ptTrials').value)||15));
  btn.disabled = true; btn.textContent = 'Running…';
  const prog = document.getElementById('ptProgress'); prog.hidden = false; prog.value = 0;
  const defs = getCardDefs();
  const ids = Object.keys(defs);
  const engine = makeSimEngine(defs, Math.random, {recordEvents:true});
  prog.max = ids.length;
  const rows = [];
  for(let i=0;i<ids.length;i++){
    const id = ids[i];
    const d = defs[id];
    let sumDone=0,sumTaken=0,sumHits=0,sumKills=0,sumCastle=0,sumLumber=0;
    for(let t=0;t<trials;t++){
      const res = runOneTypicalTrial(engine, id, rounds);
      sumDone+=res.dmgDone; sumTaken+=res.dmgTaken; sumHits+=res.hitsLanded; sumKills+=res.kills; sumCastle+=res.castleDmgT5; sumLumber+=res.lumberGen;
    }
    const agg = {dmgDone:sumDone/trials, dmgTaken:sumTaken/trials, hitsLanded:sumHits/trials, kills:sumKills/trials, castleDmgT5:sumCastle/trials, lumberGen:sumLumber/trials};
    const lethalityPct = agg.hitsLanded>0 ? (agg.kills/agg.hitsLanded)*100 : 0;
    rows.push({
      id, name:d.name, icon:d.icon, archetypes:archetypesOf(d), locked:!!d.locked, cost:d.cost||0,
      score: effectiveScoreOf(agg, d.cost||0),
      dmgDone: agg.dmgDone, dmgTaken: agg.dmgTaken, lethalityPct, castleDmgT5: agg.castleDmgT5,
      lumberGen: agg.lumberGen,
    });
    prog.value = i+1;
    if(i%15===0) await new Promise(r=>setTimeout(r,0));
  }
  rows.sort((a,b)=> b.score-a.score);
  powerResults = rows;
  renderPowerResults();
  btn.disabled = false; btn.textContent = '🥊 Run Power Test (all cards)';
  prog.hidden = true;
}
function getMyriadIds(){
  const defs = getCardDefs();
  return getDraftableIds().filter(id=> myriadIncludeLocked || !defs[id].locked);
}
function hideSimRunError(){
  const el = document.getElementById('simRunError'); if(el) el.hidden = true;
}
async function runSimulation(){
  if(simRunning) return;
  hideSimRunError();
  const n = Math.max(1, Math.min(2000000, Number(document.getElementById('nInput').value)||1000));
  if(!simMyriadActive() && !simAnyDeckSize && (deckTotal(simDecks.A)!==DECK_SIZE || deckTotal(simDecks.B)!==DECK_SIZE)){
    showSimRunError(`Both decks must have exactly ${DECK_SIZE} cards each (currently ${deckTotal(simDecks.A)} and ${deckTotal(simDecks.B)}). Use "Set Myriad Deck" instead to test with every unlocked card at once.`);
    return;
  }
  simRunning = true;
  document.getElementById('runBtn').disabled = true;
  const prog = document.getElementById('runProgress'); prog.hidden = false; prog.max = n; prog.value = 0;
  document.getElementById('resultsPanel').hidden = true;
  const cardDefs = getCardDefs();
  const numWorkers = Math.max(1, Math.min(8, navigator.hardwareConcurrency||4));
  const per = Math.ceil(n/numWorkers);
  let blobUrl;
  const finishRun = ()=>{
    simRunning = false;
    document.getElementById('runBtn').disabled = false;
    prog.hidden = true;
    simWorkers.forEach(w=>{ try{ w.terminate(); }catch(e){} });
    simWorkers = [];
    if(blobUrl) URL.revokeObjectURL(blobUrl);
  };
  try{
    blobUrl = await buildWorkerBlobURL();
  } catch(err){
    showSimRunError(`Couldn't start the simulation: ${err && err.message ? err.message : 'an unexpected error occurred'}.`);
    finishRun();
    return;
  }
  let doneCount = 0, totalDone = 0;
  const results = [];
  const promises = [];
  let hadWorkerError = false;
  for(let w=0; w<numWorkers; w++){
    const count = Math.min(per, n - w*per);
    if(count<=0) break;
    promises.push(new Promise(resolve=>{
      let worker;
      try{
        worker = new Worker(blobUrl);
      } catch(err){
        hadWorkerError = true;
        showSimRunError(`Couldn't start a simulation worker: ${err && err.message ? err.message : 'an unexpected error occurred'}. Try a smaller game count.`);
        resolve();
        return;
      }
      simWorkers.push(worker);
      let localDone = 0;
      worker.onerror = (errEvent)=>{
        hadWorkerError = true;
        console.error('Simulation worker error:', errEvent);
        showSimRunError(`A simulation worker hit an error (${errEvent.message||'unknown error'}) — results below may be based on partial data. Try a smaller game count or reload if this keeps happening.`);
        try{ worker.terminate(); }catch(e){}
        resolve();
      };
      worker.onmessage = (e)=>{
        if(e.data.type==='progress'){ totalDone += (e.data.done-localDone); localDone = e.data.done; prog.value = totalDone; }
        else if(e.data.type==='done'){ results.push(e.data); worker.terminate(); resolve(); }
      };
      worker.postMessage({type:'run', n:count, deckA:simDecks.A, deckB:simDecks.B, seed: Math.floor(Math.random()*1e9)+w, cardDefs});
    }));
  }
  await Promise.all(promises);
  if(results.length===0){
    if(!hadWorkerError) showSimRunError('The simulation produced no results. Try again with a smaller game count.');
    finishRun();
    return;
  }
  const wins = {0:0,1:0,2:0}; let totalRounds=0; const aggregate={};
  results.forEach(r=>{
    wins[0]+=r.wins[0]; wins[1]+=r.wins[1]; wins[2]+=r.wins[2]; totalRounds+=r.totalRounds;
    Object.entries(r.aggregate).forEach(([key,s])=>{
      if(!aggregate[key]) aggregate[key] = Object.assign({}, s, {});
      else {
        const a = aggregate[key];
        ['drawn','played','dealt','taken','faceDamage','kills','deaths','lumberGenerated','graceGenerated','poisonApplied','spawnedTokens','thornsDealt','exiled','gamesWithPlay','gamesWonWithPlay'].forEach(k=> a[k]=(a[k]||0)+(s[k]||0));
      }
    });
  });
  simResults = {wins, totalRounds, aggregate, n, cardDefs};
  renderSimResults();
  finishRun();
}
function forgeCopiesWorthASheet(id){ return (forgeMode === 'upgrade' || forgeMode === 'refine' || forgeMode === 'enchant') && copyModelOn() && forgeCopyGroups(id).length > 1; }
async function forgeCentreStage(run, opts){
  opts = opts || {};
  const stage = opts.el || document.getElementById('anvilStage');
  if(!stage || !stage.parentNode || forgeCentreBusy || reducedMotion() || fxLevel() === 'none' || !stage.animate || typeof document === 'undefined'){ await run(); return false; }
  forgeCentreBusy = true;
  const r0 = stage.getBoundingClientRect();
  const ph = document.createElement('div'); ph.className = 'ux-fc-ph'; ph.style.height = r0.height + 'px'; ph.setAttribute('aria-hidden', 'true');
  stage.parentNode.insertBefore(ph, stage);
  const ov = document.createElement('div'); ov.className = 'ux-fc-ov'; ov.innerHTML = '<div class="ux-fc-spot" aria-hidden="true"></div><div class="ux-fc-host"></div>';
  document.body.appendChild(ov);
  const host = ov.querySelector('.ux-fc-host'); host.style.width = r0.width + 'px'; host.appendChild(stage); stage.classList.add('ux-fc-on');
  const scale = Math.max(.6, Math.min(1.7, (innerWidth - 32) / Math.max(1, r0.width), (innerHeight * 0.62) / Math.max(1, r0.height)));
  host.style.setProperty('--ux-fc-s', scale.toFixed(3));
  const r1 = host.getBoundingClientRect();
  const dx = (r0.left + r0.width / 2) - (r1.left + r1.width / 2), dy = (r0.top + r0.height / 2) - (r1.top + r1.height / 2);
  const from = `translate(-50%, -50%) translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(1)`, mid = `translate(-50%, -50%) scale(${scale.toFixed(3)})`;
  const wait = ms=> new Promise(r=> setTimeout(r, ms));
  try{
    ov.animate([{opacity:0}, {opacity:1}], {duration:280, easing:'ease-out', fill:'both'});
    await new Promise(r=>{ const a = host.animate([{transform: from}, {transform: mid}], {duration:380, easing:'cubic-bezier(.2,.8,.25,1.1)', fill:'forwards'}); a.onfinish = a.oncancel = r; setTimeout(r, 600); });
    try{ await run(); }catch(e){}
    if(opts.burst){ try{ metaFx(opts.burst.kind || 'levelUp', host.querySelector('.card-tile'), {text: opts.burst.text}); }catch(e){} }
    await wait(opts.hold != null ? opts.hold : 650);
    const r2 = ph.getBoundingClientRect();
    const bx = (r2.left + r2.width / 2) - (innerWidth / 2), by = (r2.top + r2.height / 2) - (innerHeight / 2);
    ov.animate([{opacity:1}, {opacity:0}], {duration:340, easing:'ease-in', fill:'forwards'});
    await new Promise(r=>{ const a = host.animate([{transform: mid}, {transform: `translate(-50%, -50%) translate(${bx.toFixed(1)}px, ${by.toFixed(1)}px) scale(1)`}], {duration:340, easing:'cubic-bezier(.5,0,.75,0)', fill:'forwards'}); a.onfinish = a.oncancel = r; setTimeout(r, 520); });
  }finally{
    stage.classList.remove('ux-fc-on'); if(ph.isConnected) ph.replaceWith(stage); ov.remove(); forgeCentreBusy = false;
  }
  return true;
}
function forgeOnScreen(){ const v = document.getElementById('view-forge') || document.querySelector('.forge-scene'); return !!(v && v.offsetParent && !document.hidden); }
function forgeDisBtnHTML(){ const ds = disenchantSummary(); return `<button type="button" class="btn small ghost" id="forgeDisBtn" ${ds.copies ? '' : 'aria-disabled="true"'} title="${escapeAttr(TX('ui.fg-dis-tip', {c: maxCopiesForRarity('common'), u: maxCopiesForRarity('uncommon'), r: maxCopiesForRarity('rare')}))}">♻️ ${escapeHtml(TX('ui.fg-dis-btn'))}${ds.copies ? ` · ${ds.copies} → ✨ ${ds.dust}` : ''}</button>`; }
function scaleTrailRewarded(){ return !!loadDialogueFlags()[SCALE_TRAIL_DONE_FLAG]; }
function showScaleTrailReward(res){
  if(!res || typeof document === 'undefined') return;
  const defs = getCardDefs(), d = res.card ? defs[res.card] : null, into = d && d.hatchInto && d.hatchInto.defId ? defs[d.hatchInto.defId] : null;
  document.querySelectorAll('.st-reward-overlay').forEach(x=> x.remove());
  const ov = document.createElement('div'); ov.className = 'modal-overlay st-reward-overlay'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-labelledby', 'stRewardTitle');
  const extra = Object.entries(res.currencies || {}).map(([k, v])=> `<span class="er-rw-chip">${(CURRENCY_META[k]||{}).glyph||''} ${v}</span>`).join('');
  ov.innerHTML = `<div class="modal st-reward">
    <div class="st-reward-band">🐉 The Scale Trail · ${DRAGON_SCALE_NODES.length}/${DRAGON_SCALE_NODES.length}</div>
    <h2 id="stRewardTitle">All eight scales found</h2>
    <div class="st-reward-stage">${d ? `<div class="st-reward-card" id="stRewardCard">${cardTileHTML(d, {inPlay:true})}</div>` : ''}</div>
    ${d ? `<p class="st-reward-name"><b>${escapeHtml(d.name)}</b>${into ? ` <small>hatches into the ${escapeHtml(into.name)}</small>` : ''}</p>` : ''}
    ${extra ? `<div class="er-rw-chips st-reward-extra">${extra}</div>` : ''}
    <p class="st-reward-sub">${into ? 'It\'s in your collection. Put it in a deck and keep it warm: when its Wait runs out, it hatches.' : 'It\'s yours. The dragons are only sleeping.'}</p>
    <div class="st-reward-foot"><button type="button" class="er-seal" id="stRewardOk">Keep it warm</button></div>
  </div>`;
  document.body.appendChild(ov);
  const card = ov.querySelector('#stRewardCard'), ok = ov.querySelector('#stRewardOk');
  const onKey = e=>{ if(e.key === 'Escape') close(); };
  const close = ()=>{ ov.remove(); document.removeEventListener('keydown', onKey); };
  document.addEventListener('keydown', onKey); ok.onclick = close; ov.onclick = e=>{ if(e.target === ov) close(); };
  try{ ok.focus(); }catch(e){}
  const land = ()=>{
    if(card && hasGsap() && !reducedMotion()) gsap.fromTo(card, {scale:.2, opacity:0, rotation:-8}, {scale:1, opacity:1, rotation:0, duration:.55, ease:'back.out(2)'});
    else if(card) card.style.opacity = '';
    try{ const r = (card || ok).getBoundingClientRect(); questRewardFlight(r, {title:'Scale Trail complete!', reward: res.currencies || {}, xp:0}); }catch(e){}
    const rwName = d ? d.name : 'reward';
    showToast(TX('toast.the-scale-trail-is-complete-the', {rwName}), 'ok');
  };
  if(card && hasGsap() && !reducedMotion() && fxLevel() !== 'none') card.style.opacity = '0';
  scaleTrailEggFx(card || ok).then(land, land);
}
function skirmishDropRoll(node, mapId, rng){ const no = mapNumberOf(mapId), rr = skirmishDropRarityRoll(no, rng), id = skirmishDropPick(node, rr.rar, rng, no != null && typeof packTierOfMapNumber === 'function' ? packTierOfMapNumber(no) : null); return {id, base: rr.base, rar: rr.rar}; }
function rollSkirmishCardDrop(node, mapId, opts, chance){
  if(Math.random() >= (chance != null ? chance : SKIRMISH_DROP_CHANCE)) return null;
  const r = skirmishDropRoll(node, mapId); if(!r.id || !dropRankOk(node, mapId, r.id, opts)) return null;
  unlockCardForPlayer(r.id, 'cardDrop'); return r.id;
}
function rollMateriaDrops(node, isFirstClear, rank){
  const out = {}; if(!node || node.kind==='tutorial') return out;
  const k = baseKind(node.kind || 'skirmish'), add = (id, n)=>{ out[id] = (out[id]||0) + n; };
  if(isFirstClear && (k==='boss' || k==='finalboss')){ try{ const mid = mapIdOfNode(node), num = mid ? mapNumberOf(mid) : null; const n = num != null ? STRANGE_MATERIA_DROPS[num] : 0; if(n && mapRewardNodeKey(CONQUEST_MAPS.find(m=> m.id===mid)) === node.key) add('strange-materia', n); }catch(e){} }
  if(isFirstClear){ if(k==='elite') add('iron-shard', 1); if(k==='boss'){ add('iron-shard', 2); add('river-pearl', 1); add('tempering-stone', 1); } if(k==='raidboss' || k==='finalboss'){ add('iron-shard', 3); add('ember-core', 1); add('tempering-stone', 2); } }
  else { if(Math.random() < 0.05  ) add('iron-shard', 1); if((k==='boss' || k==='elite') && Math.random() < 0.05) add('tempering-stone', 1); }
  if(['SS','SSS'].includes(rank) && Math.random() < 0.10) add('ember-core', 1);
  Object.entries(out).forEach(([id, n])=>{ for(let i = 0; i < n; i++) unlockCardForPlayer(id, 'materia'); });
  return out;
}
function res3ForgeTabShown(k){ return res3ForgeTabOpen(k) || RES3_FORGE_TAB_TEASED.has(k); }
function raidCardRevealed(id, d){ return !!d && (adminModeEnabled || (!isCardHiddenForPlayer(d) && codexRevealedForPlayer(id, d))); }
function craftRaidCard(raidId, cardId){
  const raid = allRaidDefs().find(r=> r.id === raidId), defs = getCardDefs(), d = defs[cardId];
  if(!raid || !d || !raidCardIds(raid).includes(cardId) || !raidCardRevealed(cardId, d) || isUnattainable(d)) return null;
  const cost = raidRecipeOf(raid, cardId), have = (myCardCopies[cardId] || []).length;
  if(!RaidM.payRaidRecipe(myCurrencies, raidId, cost)) return null;
  saveCurrencies();
  unlockCardForPlayer(cardId, 'raidCraft', {shiny:false});
  const copies = myCardCopies[cardId] || [], copy = copies.length > have ? copies[copies.length - 1] : null;
  try{ logTxn({action:'crafted', cardId, cardName:d.name, icon:d.icon, source: CARD_UNLOCK_SOURCES.raidCraft, before:null, after:null}); }catch(e){}
  return {raid, id: cardId, cost, copy, level: copy ? copyLevel(cardId, copy) : copyBaseLevelOf(cardId)};
}
function forgeAnvilHTML(id, sel, L, maxed){
  const uid = forgeUid(id);
  const now = forgeStatsAt(id, L), next = forgeStatsAt(id, Math.min(10, L+1));
  const delta = (a, b, cls, glyph)=> a==null ? '' : `<div class="forge-stat ${cls}"><span class="fs-glyph">${glyph}</span><span class="fs-now">${a}</span>${!maxed ? `<span class="fs-arrow">→</span><span class="fs-next ${b>a?'up':''}">${b}${b>a?`<small>+${b-a}</small>`:''}</span>` : ''}</div>`;
  const lbOK = canLimitBreakDef(forgeBaseDef(id)), lb = lbOK ? limitBreakState(id, uid) : null;
  const pips = Array.from({length:10}, (_,k)=> `<i class="${k<L?'on':''} ${k===L && !maxed?'next':''}"></i>`).join('') + (lbOK ? `<i class="lb ${L>=LIMIT_BREAK_LEVEL?'on':''} ${L===10?'next':''}" title="Level 11: limit break"></i>` : '');
  const baseTop = maxed && L < 10;
  const prestige = getCardPrestige(id), tier = maxed && !baseTop ? nextPrestigeTier(id) : null;
  const cost = !maxed ? levelUpCost(L, id, uid) : (tier ? tier.cost : null);
  const afford = !maxed ? canAffordLevelUp(L, id, uid) : (tier ? canAffordPrestige(id) : false);
  const noGain = !maxed && next.attack===now.attack && next.health===now.health;
  return `
    <div class="anvil-stage" id="anvilStage">
      <div class="forge-glow" aria-hidden="true"></div>
      <div class="forge-preview-wrap">${cardTileHTML(sel, {size:'full', extraClass:'forge-preview'})}</div>
      <div class="anvil-art" aria-hidden="true"></div>
      <span class="forge-hammer" aria-hidden="true">🔨</span>
    </div>
    <h3 class="forge-name">${escapeHtml(sel.name)}${sel.prestigeLabel?` <span class="forge-prestige-tag">${sel.prestigeIcon} ${escapeHtml(sel.prestigeLabel)}</span>`:''}</h3>
    ${forgeCopyPickerHTML(id)}
    <div class="forge-level-row"><span class="forge-level-label">Lv ${L}${L>=LIMIT_BREAK_LEVEL?' · Limit broken':maxed?' · Max':''}</span><span class="forge-pips" role="img" aria-label="Level ${L} of 10">${pips}</span></div>
    <div class="forge-stats">${delta(now.attack, next.attack, 'atk', '⚔')}${delta(now.health, next.health, 'hp', '❤')}</div>
    ${noGain ? `<p class="forge-note">Small stats round to the same number this level; the gain shows up at a later level.</p>` : ''}
    ${forgeCurveStripHTML(id, L)}
    ${!maxed ? `
      ${levelGateNeed(L+1) ? `<p class="forge-note forge-gate">🗺️ ${mapIsCharted(levelGateNeed(L+1)) ? `Level ${L+1} opens once you reach Map ${levelGateNeed(L+1)}.` : `Level ${L+1} ${UNCHARTED_LOCK.toLowerCase()}.`  }</p>` : forgeTierFor(id, L+1) ? `<p class="forge-note forge-gate">🏭 ${!forgeRarityOK(id) ? `Your ${escapeHtml(forgeTierInfo().name)} can't work ${escapeHtml(((RARITY_DEFS.find(r=> r.key===(sel.rarity||'common'))||{}).label) || sel.rarity)} cards yet` : `Your ${escapeHtml(forgeTierInfo().name)} tempers up to Lv ${forgeTierInfo().cap}`}: upgrade the Forge (${escapeHtml(forgeTierInfo(forgeTierFor(id, L+1)).name)}) to go on.</p>` : ''}
      ${L === 0 ? `<p class="forge-note forge-gate">🪺 The Forge tempers from Level 1. A Level-0 card is trained to Level 1 in the Nest, with Kibble.</p><button type="button" class="btn primary forge-act" id="forgeToNestBtn">🪺 Nurture it in the Nest</button>` : `<button type="button" class="btn primary forge-act" id="forgeLevelUpBtn" ${afford?'':'aria-disabled="true"'}>🔨 ${escapeHtml(_t('Temper to Lv {n}', {n:L+1}))}${btnCostHTML(cost)}</button>`}
      ${afford ? '' : `<p class="forge-note">${Object.keys(cost.mats||{}).some(mid=> ownedCount(mid) < cost.mats[mid]) ? (cost.mats['dragon-scale'] && ownedCount('dragon-scale') < 1 ? 'The last level of a Mythic card needs a Dragon Scale.' : 'The last levels of an Epic or rarer card need a Tempering Stone: bosses drop them, and the Blacksmith smelts them.') : 'Win fights or open packs for more Dust and Maple Leaves.'}</p>`}
    ` : baseTop ? `<p class="forge-note forge-done">${escapeHtml(TX('ui.bal2-base-cap'))}</p>` : `${lb && lb.why !== 'done' ? forgeLimitBreakHTML(id, lb) : ''}
      <div class="forge-medals">${PRESTIGE_TIERS.map((t,k)=> `<div class="forge-medal ${k<prestige?'owned':''} ${k===prestige?'next':''}" title="${escapeAttr(t.desc)}"><span class="fm-ico">${t.icon}</span><span class="fm-name">${escapeHtml(t.label)}</span><span class="fm-state">${k<prestige?'Owned':k===prestige?'Next':'Locked'}</span></div>`).join('')}</div>
      ${tier ? `
        <p class="forge-note">${escapeHtml(tier.desc)} Stats stay the same.</p>
        <button type="button" class="btn primary prestige-btn forge-act" id="forgePrestigeBtn" ${afford?'':'aria-disabled="true"'}>${tier.icon} Prestige: ${escapeHtml(tier.label)}${btnCostHTML(tier.cost)}</button>
      ` : `<p class="forge-note forge-done">Fully Prestiged: every finish owned. 🏆</p>`}
    `}${forgeDupMeltHTML(id, L)}${forgePromotionHTML(id, sel, L)}`;
}
function forgeLimitBreakHTML(id, lb){
  const d = forgeBaseDef(id), c = lb.cost || limitBreakCost(id, forgeUid(id)), next = forgeStatsAt(id, LIMIT_BREAK_LEVEL), now = forgeStatsAt(id, 10);
  const board = limitBreakDupBoardHTML(id, lb), short = Math.max(0, lb.dupsNeed - lb.dups);
  const gain = [now.attack!=null && next.attack>now.attack ? `⚔ ${now.attack} → ${next.attack}` : '', now.health!=null && next.health>now.health ? `❤ ${now.health} → ${next.health}` : ''].filter(Boolean).join(' · ');
  if(lb.why==='map') return `<div class="forge-limit is-locked"><div class="fl-head">💥 Limit break to Lv ${LIMIT_BREAK_LEVEL}</div>${board}<p class="forge-note">🗺️ ${mapIsCharted(lb.need) ? `Limit breaks open once you reach Map ${lb.need}, deep in the wilds.` : 'Limit breaks unlock beyond the charted maps, deep in the wilds.'  }</p></div>`;
  return `<div class="forge-limit ${lb.why==='dups'?'is-locked':''}">
    <div class="fl-head">💥 Limit break to Lv ${LIMIT_BREAK_LEVEL}</div>
    ${board}
    <p class="forge-note">${lb.why==='dups' ? `Find ${short} more duplicate${short===1?'':'s'} of ${escapeHtml(d.name)} to unlock it.` : escapeHtml(TX('ui.fg-lb-cost', {n: LIMIT_BREAK_COST_MULT}))}${gain ? ` ${gain}.` : ''}</p>
    ${lb.why==='dups' ? '' : `<button type="button" class="btn primary forge-act forge-lb-btn" id="forgeLimitBreakBtn" ${lb.ok?'':'aria-disabled="true"'}>💥 Limit break${btnCostHTML(c)}</button>`}
  </div>`;
}
function limitBreakDupBoardHTML(id, lb){
  const d = forgeBaseDef(id) || {}; lb = lb || {dups: lifetimeDuplicates(id), dupsNeed: limitBreakDupsNeeded(d)};
  const need = lb.dupsNeed, have = Math.min(lb.dups, need), rar = rarityDef(d.rarity || 'common').label;
  const tip = `Limit break needs ${need} duplicates of ${d.name || 'this card'} (${rar}). Every extra copy you ever get fills a hole, even ones you later melt, fuse or feed. Rarer cards need fewer, but their duplicates are much harder to find.`;
  return `<div class="lb-dups ${have >= need ? 'is-full' : ''}" title="${escapeAttr(tip)}"><span class="lb-dupboard" role="img" aria-label="${have} of ${need} duplicates">${Array.from({length:need}, (_, k)=> `<i class="${k < have ? 'on' : ''}"></i>`).join('')}</span><span class="lb-dups-label">${have}/${need} duplicates</span></div>`;
}
function fuseCopies(id, n){
  let fed = 0, dust = 0, gold = 0;
  for(let k = 0; k < (n | 0); k++){ const v = feedDuplicate(id, null); if(!v) break; fed++; dust += v.dust; gold += v.gold; }
  return fed ? {n: fed, dust, gold} : null;
}
function forgeTemperAnimation(beforeHTML, afterHTML){
  return new Promise(resolve=>{
    const stage = document.getElementById('anvilStage'), mountEl = stage && stage.querySelector('.forge-preview-wrap');
    const card = mountEl && mountEl.querySelector('.card-tile');
    if(!stage || !card || reducedMotion() || !hasGsap()){ resolve(); return; }
    if(!window.ProcFX || !ProcFX.forge){ forgeSmithAnimation(beforeHTML, afterHTML, false).then(resolve, resolve); return; }
    let f = null; try{ f = ProcFX.forge(card, {seed: 'temper:' + (forgeSelectedId || '') + ':' + Date.now()}); }catch(e){ f = null; }
    if(!f || !f.tl){ forgeSmithAnimation(beforeHTML, afterHTML, false).then(resolve, resolve); return; }
    const fxl = card.querySelector(':scope > .pfx-forge-fx');
    if(fxl){ fxl.style.left = card.offsetLeft + 'px'; fxl.style.top = card.offsetTop + 'px'; mountEl.appendChild(fxl); }
    const tl = f.tl, hammer = stage.querySelector('.forge-hammer');
    if(hammer) hammer.style.opacity = '0';
    stage.classList.add('is-hot');
    [1.9, 2.45, 3.0].forEach((at, i)=> tl.call(()=>{ try{ SoundKit.forgeHit ? SoundKit.forgeHit(i, i === 2) : SoundKit.clang(); }catch(e){} }, null, at + .15));
    tl.call(()=>{ stage.classList.remove('is-hot'); tl.timeScale(FORGE_TEMPER_SPEED.temper); tl.seek('temper', true); }, null, 3.0 + .4);
    tl.call(()=>{ try{ SoundKit.readyChime ? SoundKit.readyChime() : (SoundKit.coin && SoundKit.coin()); }catch(e){} }, null, 'temper+=0.15');
    let done = false;
    const finish = ()=>{ if(done) return; done = true;
      try{ f.destroy(); }catch(e){}
      stage.classList.remove('is-hot', 'is-quench');
      if(mountEl.isConnected) mountEl.innerHTML = afterHTML;
      resolve(); };
    tl.eventCallback('onComplete', finish);
    setTimeout(finish, 4000);
    tl.call(()=> tl.timeScale(FORGE_TEMPER_SPEED.hammer), null, 'hammer');
    tl.seek('heat').timeScale(FORGE_TEMPER_SPEED.heat).play();
  });
}
async function forgeTemper(btn){
  if(forgeBusy || !forgeSelectedId) return;
  const id = forgeSelectedId, uid = forgeUid(id), L = forgeCopyLevel(id, uid);
  if(L>=playerLevelCap(id) || L < 1 || !canAffordLevelUp(L, id, uid)){ denyShake(btn); if(L >= 1 && L < playerLevelCap(id)) cobbleWhyNot(L, id, uid); return; }
  forgeBusy = true; btn.disabled = true; if(reducedMotion() || !hasGsap()) try{ SoundKit.forgeStrike(); }catch(e){}
  const c = levelUpCost(L, id, uid), keep = (copyByUid(id, uid) || {}).uid, b0 = forgeCopyDef(id, getCardDefs()[id]), bd = Object.assign({}, b0);
  const beforeHTML = cardTileHTML(b0, {size:'full', extraClass:'forge-preview'});
  myCurrencies.dust -= c.dust; myCurrencies.gold -= c.gold; saveCurrencies();
  if(c.credit && (c.credit.dust || c.credit.gold)) spendForgeCredit(id, c.credit, uid);
  Object.entries(c.mats||{}).forEach(([mid, n])=> spendCopies(mid, n));
  forgeSetCopyLevel(id, uid, L+1); if(keep) forgeCopyPick = {id, uid: keep};
  try{ bumpQuestCounter('forgeLevels', 1); }catch(e){}
  const ad = forgeCopyDef(id, getCardDefs()[id]), afterHTML = cardTileHTML(ad, {size:'full', extraClass:'forge-preview'});
  let centred = false; try{ centred = await forgeCentreStage(()=> forgeTemperAnimation(beforeHTML, afterHTML).then(()=>{ try{ dopa2ForgeCount(bd, ad); }catch(e){} }), {burst: {kind: 'levelUp', text: 'LEVEL ' + (L+1) + '!'}, hold: 900}); }catch(e){}
  forgeBusy = false; renderForge();
  const pop = document.querySelector('#forgeDetail .forge-level-label');
  if(pop){ pop.classList.add('pop'); }
  if(!centred) metaFx('levelUp', '#forgeDetail .card-tile', {text:'LEVEL ' + (L+1) + '!'});
  showToast(TX('toast.is-now-level', {v1: getCardDefs()[id].name, v2: L+1}), 'ok');
}
function spendRenameTicket(){ if(renameTickets() < 1) return false; addRenameTickets(-1); return true; }
function ownsGuild(){ try{ if(typeof myGuild !== 'undefined' && myGuild && Array.isArray(myGuildMembers)) return myGuildMembers.some(m=> m.profile_id === cloudUserId && m.role === 'owner'); return localStorage.getItem(GUILD_OWNER_KEY) === '1'; }catch(e){ return false; } }
function shopTicketDetailHTML(){
  return `<b class="sd-name">${RENAME_TICKET.icon} ${escapeHtml(RENAME_TICKET.name)}</b><span class="sd-line">${escapeHtml(TX('ui.rename-ticket-shop-line'))}</span><span class="sd-line">${escapeHtml(TX('ui.rename-ticket-you-carry', {n: renameTickets(), cap: RENAME_TICKET_CAP}))}</span><span class="sd-price">${shelfPriceHTML({gold:RENAME_TICKET_PRICE, gems:0})}</span>${shopTicketFull() ? `<span class="sd-why">${escapeHtml(TX('ui.rename-ticket-full', {cap: RENAME_TICKET_CAP}))}</span>` : ''}`;
}
function shopTicketCounter(el){
  const full = shopTicketFull(), afford = (myCurrencies.gold||0) >= RENAME_TICKET_PRICE;
  el.innerHTML = `<div class="counter-goods"><span class="shelf-kit is-big" aria-hidden="true"><span class="sk-ico">${RENAME_TICKET.icon}</span></span></div><div class="counter-info">${shopTicketDetailHTML()}</div><div class="counter-act">${full ? '' : `<button class="btn primary" id="shopBuyTicket" ${afford?'':'aria-disabled="true"'}>${afford ? 'Buy' : `Need ${RENAME_TICKET_PRICE - (myCurrencies.gold||0)} more 🍁`}</button>`}</div>`;
  const b = el.querySelector('#shopBuyTicket'); if(b) b.onclick = ()=>{
    if(shopTicketFull() || (myCurrencies.gold||0) < RENAME_TICKET_PRICE){ denyShake(b); try{ SoundKit.deny && SoundKit.deny(); }catch(e){} return; }
    myCurrencies.gold -= RENAME_TICKET_PRICE; saveCurrencies(); addRenameTickets(1);
    try{ SoundKit.shelfPick(); SoundKit.gold && SoundKit.gold(); }catch(e){}
    showToast(TX('toast.rename-ticket-bought', {n: renameTickets()}), 'ok');
    renderShop(); };
}
function raidBonusTicketIcon(){ return '<span class="rk-tk-ico is-bonus">🎫<i aria-hidden="true">🐙</i></span>'; }
function raidBonusTickets(){ try{ return Math.max(0, Math.floor(Number(localStorage.getItem(RAID_BONUS_TICKET_KEY)) || 0)); }catch(e){ return 0; } }
function raidTicketsHeld(){ return raidTicketItems() + raidBonusTickets(); }
function shopRaidTicketCounter(el){
  const full = shopRaidTicketFull(), afford = raidTicketAffordable(), needG = Math.max(0, RAID_TICKET_ITEM_COST.gold - (myCurrencies.gold||0)), needL = Math.max(0, RAID_TICKET_ITEM_COST.gems - (myCurrencies.gems||0));
  el.innerHTML = `<div class="counter-goods"><span class="shelf-kit is-big" aria-hidden="true"><span class="sk-ico">${raidTicketItemIcon()}</span></span></div><div class="counter-info">${shopRaidTicketDetailHTML()}</div><div class="counter-act">${full ? '' : `<button class="btn primary" id="shopBuyRaidTicket" ${afford?'':'aria-disabled="true"'}>${afford ? 'Buy' : [needG ? `Need ${needG} more 🍁` : '', needL ? escapeHtml(TX('ui.rw5-need-gold-leaves', {n: needL})) : ''].filter(Boolean).join(' · ')}</button>`}</div>`;
  const b = el.querySelector('#shopBuyRaidTicket'); if(b) b.onclick = ()=>{
    if(shopRaidTicketFull() || !raidTicketAffordable()){ denyShake(b); try{ SoundKit.deny && SoundKit.deny(); }catch(e){} return; }
    myCurrencies.gold -= RAID_TICKET_ITEM_COST.gold; myCurrencies.gems -= RAID_TICKET_ITEM_COST.gems; saveCurrencies(); addRaidTicketItems(1);
    try{ localStorage.setItem(RAID_TICKET_SHOP_KEY, String(itemDay())); }catch(e){}
    try{ SoundKit.shelfPick(); SoundKit.gold && SoundKit.gold(); }catch(e){}
    showToast(TX('toast.raid-ticket-bought', {n: raidTicketItems()}), 'ok');
    renderShop(); };
}
function kitGrantsItemNode(m){ try{ const f = m && m.mode === 'conquest' && m.conquestNode && findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId); return !!(f && f.node && f.node.grantsItem); }catch(e){ return false; } }
function itemBlockReason(id, m){
  if(!m || !m.players) return 'used';
  if(kitSpent(m)) return TX('toast.kit-limit', {max: kitUsesMax(m)});
  if(!(itemCount(id) > 0)) return 'none';
  if(m.resolving) return TX('toast.wait-for-the-round-to-finish');
  const me = m.players[1], E = m.engine;
  if(id === 'draught' && me.hq.hp >= me.hq.maxHp) return TX('toast.your-castle-is-already-at-full');
  if(id === 'scoutmap' && (!me.deck || !me.deck.length)) return TX('toast.your-deck-is-empty');
  if(id === 'firepot' && !E.allBoardCards(m.players[2]).some(c=> c.hp > 0 && !c.cageOf)) return TX('toast.there-is-nothing-to-throw-it');
  if(id === 'honeycake' && !E.allBoardCards(me).some(c=> c.hp > 0 && c.hp < c.maxHp)) return TX('toast.none-of-your-units-is-hurt');
  if(id === 'whetstone' && !E.allBoardCards(me).some(c=> c.hp > 0 && !c.cageOf)) return TX('toast.you-have-no-units-on-the');
  if(id === 'caltrops' && !E.allBoardCards(m.players[2]).some(c=> c.hp > 0 && (c.wait||0) > 0)) return TX('toast.no-enemy-unit-is-still-waiting');
  return '';
}
function loadInvSeen(){ try{ const o = JSON.parse(localStorage.getItem(INV_SEEN_KEY) || '{}'); return (o && typeof o === 'object') ? o : {}; }catch(e){ return {}; } }
function c18StarPathName(pathId){ try{ const t = WILDPATH_TREES.find(x=> x.id === pathId); return t ? t.name : String(pathId || ''); }catch(e){ return String(pathId || ''); } }
function tavernRecruitPool(){
  const defs = getCardDefs(), seen = seenCardIds();
  return Object.keys(defs).filter(id=>{ const d = defs[id]; const have = (myCardCopies[id]||[]).length; if(!d || !(seen.has(id) || have)) return false;
    if(have && have >= maxCopiesForRarity(d.rarity)) return false;
    if(d.token || d.hero || d.test || d.basic || d.cardType === 'materia' || d.cardType === 'item' || isHofVariant(d) || d.derivedFrom) return false;
    try{ if(isUnattainable(d)) return false; }catch(e){}
    return TAVERN_RECRUIT_RARITIES.includes(d.rarity || 'common'); });
}
function openTavern(){
  try{ settleWeeklyBeer(); }catch(e){}
  let ov = document.getElementById('tavernOverlay'); if(!ov){ ov = document.createElement('div'); ov.id = 'tavernOverlay'; ov.className = 'modal-overlay'; document.body.appendChild(ov); }
  const wasOpen = !ov.hidden && !!ov.innerHTML;
  const close = ()=>{ ov.hidden = true; ov.innerHTML = ''; tavernTab = 'recruit'; if(currentTab === 'home') try{ renderHome(); }catch(e){} else if(currentTab === 'deck') try{ renderDeckSection(); }catch(e){} };
  const draw = ()=>{ ov.innerHTML = `<div class="modal tavern-modal" role="dialog" aria-label="The Tavern"><div class="modal-head-row"><h2>🍺 The Tavern</h2><button class="modal-close-btn" id="tvClose" aria-label="Close">✕</button></div>
      ${neWalletHTML(['gold', 'dust', 'beer'])  }
      ${facilityTabsHTML('tavern', tavernTab, [['recruit', TX('ui.tavern-tab-recruit')], ['upgrades', '⬆️ ' + TX('ui.upgrades-tab')]])  }
      ${tavernTab === 'upgrades' ? `<div class="facility-upgrades" id="tavernUpgradesTab">${staminaPanelHTML('tavern')}${deckSlotPanelHTML('tavern')  }</div>` : tavernBeerHTML() + tavernRecruitHTML()}</div>`;
    ov.hidden = false; ov.querySelector('#tvClose').onclick = close;
    wireStamina(ov, draw); wireDeckSlots(ov, draw);
    ov.querySelectorAll('[data-tv-recruit]').forEach(b=> b.onclick = ()=>{ const id = b.dataset.tvRecruit, r = tavernRecruit(id);
      if(r === 'ok'){ const d = getCardDefs()[id] || {}; showToast(TX('toast.joins-you', {v1: d.name || 'A new card'}), 'ok'); try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){} draw(); }
      else { denyShake(b); showToast(r === 'beer' ? TX('toast.you-need-a-beer-to-recruit') : r === 'gone' ? TX('toast.that-one-has-moved-on') : TX('toast.not-enough-to-recruit-yet'), 'warn'); } }); };
  draw(); ov.onclick = e=>{ if(e.target === ov) close(); };
  if(!wasOpen) fxHook('tavernOpen', ov.querySelector('.tavern-modal'));
}
function renderSettingsLinks(){
  const el = document.getElementById('settingsLinks'); if(!el) return;
  el.innerHTML = `<button type="button" class="btn ghost small" id="settingsWorkshopBtn">✏️ Workshop</button>${adminEntryVisible() ? `<button type="button" class="btn ghost small" id="settingsAdminBtn">🛠️ Admin</button>` : ''}`;
  const w = document.getElementById('settingsWorkshopBtn'); if(w) w.onclick = ()=>{ closeAnyOpenSettingsPanel(); openWorkshopPage(); };
  const a = document.getElementById('settingsAdminBtn'); if(a) a.onclick = ()=>{ closeAnyOpenSettingsPanel(); switchTab('admin'); };
}
function refreshDeckSaveBar(){
  const bar = document.getElementById('deckSaveBar'); if(!bar) return;
  bar.classList.toggle('is-dirty', deckDirty);
  bar.querySelector('.dsb-state').textContent = deckDirty ? 'Unsaved changes' : 'All changes saved';
  bar.querySelectorAll('button').forEach(b=> b.disabled = !deckDirty);
}
function stompDataReady(){ try{ return typeof CARD_DEFS_BASELINE !== 'undefined' && Object.keys(CARD_DEFS_BASELINE).length > 0 && typeof HERO_PEOPLES !== 'undefined'; }catch(e){ return false; } }
function exportDeckCode(d, btnEl){
  const code = encodeDeckCode(d);
  const onCopied = ()=>{ SoundKit.codeCopy(); if(btnEl) floatText(btnEl, '📋 Copied!', 'heal'); };
  const fallback = ()=> bwTextDialog({title:'Deck code', body:'Copy this code and share it. Anyone can import it as a new deck.', value:code, readonly:true});
  if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(onCopied, fallback);
  else fallback();
}
function advancedPackOf(p){
  const n = p.cards||PACK_DEFAULT_CARDS, foil = Math.min(0.9, (+p.foilChance||0.02) * 10);
  const cc = p.collectorCost || {gold: Math.round((p.cost.gold||0) * 6), gems: Math.round((p.cost.gems||0) * 6)};
  return Object.assign({}, p, {id: p.id + '-adv', baseId: p.id, advanced:true, name: TX('ui.rw5-collector-pack', {name: p.name})  , cards: RES3_COLLECTOR_CARDS, mainCards: RES3_COLLECTOR_CARDS, mainFoilChance: foil,
    cost: {gold: cc.gold || 0, gems: cc.gems || 0}, newGuaranteed: p.newGuaranteed, comingSoon:false});
}
function advancedPacksOpen(){ return []; }
function adminCurrencyTapNext(n){ n = Math.max(0, Math.floor(Number(n) || 0)); return Math.min(ADMIN_RESOURCE_MAX, n < ADMIN_CUR_TAP_STEP ? n + ADMIN_CUR_TAP_STEP : n * 2); }
function nav1InCamp(tab){ return PAGE_SHORTCUTS.some(x=> x.here(tab)); }
function nav3MoreSheet(){
  const rows = currentTab === 'home' ? [] : NAV3_TABS.filter(t=> t.cls && t.cls.includes('n3-rail'));
  const pl = homePlaces();
  bwSheet({title: TX('ui.uiux1a-more'), body: `<div class="n3-more-list">${rows.map(t=> `<button type="button" class="n3-more-it${nav3Locked(t) ? ' is-locked" aria-disabled="true' : ''}" data-n3m="${t.k}"><span aria-hidden="true">${t.ico}</span>${escapeHtml(t.label())}</button>`).join('')}${pl.map(p=> `<button type="button" class="n3-more-it${p.clear ? ' is-clearable is-shaking' : ''}" data-n3p="${p.k}"><span aria-hidden="true">${p.ico}</span>${escapeHtml(_t(p.label))}${p.n ? `<b class="n3-more-n">${p.n}</b>` : ''}</button>`).join('')}</div>`,
    onOpen: root=> root.addEventListener('click', e=>{ const pb = e.target.closest('[data-n3p]'); if(pb){ const p = pl.find(x=> x.k === pb.dataset.n3p); bwSheetClose(); setTimeout(p.go, 0); return; }
      const b = e.target.closest('[data-n3m]'); if(!b) return; const t = NAV3_TABS.find(x=> x.k === b.dataset.n3m);
      bwSheetClose(); if(nav3Locked(t)){ showToast(TX('toast.that-opens-up-later-keep-pushing')); return; } setTimeout(t.go, 0); })});
}
function fightPassEl(){ const b = document.getElementById('n3fPass'); return (b && !b.hidden && document.documentElement.dataset.layout !== 'B') ? b : document.getElementById('skipZone'); }
function nav3Apply(){ document.querySelectorAll('select[id^="layoutSelect"]').forEach(x=>{ x.value = nav3Layout(); }); nav3Sync(); }
function eggChanceFor(node, mapId, firstClear){
  if(!node) return 0; const k = node.kind === 'raidWin' ? 'raidWin' : (EGG_FIRST_CHANCE[node.kind] != null ? node.kind : baseKind(node.kind || 'skirmish'));
  if(k === 'raidWin' || k === 'raidboss') return 0.01;
  if(firstClear) return EGG_FIRST_CHANCE[k] != null ? EGG_FIRST_CHANCE[k] : EGG_FIRST_CHANCE.skirmish;
  let energy = 1; try{ energy = nodeEnergyCost(mapId, node) || 1; }catch(e){}
  return Math.min(1, 0.001 * energy * (EGG_REPEAT_MULT[k] || 1));
}
function guaranteedMap1Egg(node, mapId, firstClear){
  if(!firstClear || !node || node.key !== EGG_MAP1_NODE || mapId !== mapIdAt(1) || baseKind(node.kind || 'skirmish') !== 'skirmish') return null;
  if(loadDialogueFlags()['egg:map1']) return null;
  setDialogueFlag('egg:map1', true); const kind = eggKindForNode(node); grantEgg(kind, node.key); return kind;
}
function rollKibble(node, firstClear){
  if(!node || node.kind === 'tutorial') return 0;
  if(firstClear) return KIBBLE_FIRST[node.kind] || KIBBLE_FIRST[baseKind(node.kind || 'skirmish')] || 1;
  return Math.random() < 0.15 ? 1 : 0;
}
function eggNeedsNestNote(){
  try{ if(featureUnlocked('nest')) return ''; }catch(e){ return ''; }
  const sp = FEATURE_SPOTS.find(x=> x.key === 'nest'), n = sp ? sp.mapNumber : 4, m = sp && CONQUEST_MAPS.find(x=> x.id === sp.map);
  void n; void m; return TX('ui.rw4-egg-nest');
}
function nestPackedEggs(n){ return (n || nestState()).eggs.filter(e=> e.placed === false); }
function nestSpeciesCounts(){ try{ return JSON.parse(localStorage.getItem(NEST_SPECIES_KEY) || '{}') || {}; }catch(e){ return {}; } }
function cssEsc(s){ return (window.CSS && CSS.escape) ? CSS.escape(String(s)) : String(s).replace(/["\\]/g, '\\$&'); }
function pickFoilFinish(pack){
  const f = pack.foilFinishes || PACK_FOIL_FINISHES_DEFAULT;
  const keys = Object.keys(f).filter(k=> (+f[k]||0) > 0);
  if(!keys.length) return 'auto';
  let r = Math.random() * keys.reduce((t,k)=> t + (+f[k]), 0);
  for(const k of keys){ r -= +f[k]; if(r <= 0) return k; }
  return keys[keys.length-1];
}
function packRarityClass(r){ r = r || 'common'; return r === 'starter' ? 'common' : (ROAD_RARITY_ALIAS[r] || r); }
function packRarityShares(pack, defs){
  const no = packNumberOf(pack), cs = packCommonShare(no); if(cs == null) return null;
  defs = defs || getCardDefs();
  const have = {}; packCardPool(defs, pack.pool||1).forEach(id=> have[packRarityClass(defs[id].rarity)] = true);
  const rw = pack.rarityWeights || {}, off = k=> rw[k] !== undefined && rw[k] !== '' && +rw[k] === 0;
  const upper = Object.keys(PACK_UPPER_SHARE).filter(k=> have[k] && !off(k) && !(no <= 3 && roadRarityStep(k) >= roadRarityStep('legendary')));
  const out = {}, upTot = upper.reduce((t, k)=> t + PACK_UPPER_SHARE[k], 0);
  const common = have.common && !off('common') ? (upTot > 0 ? cs : 100) : 0;
  if(common) out.common = common;
  upper.forEach(k=> out[k] = (100 - common) * PACK_UPPER_SHARE[k] / upTot);
  return Object.keys(out).length ? out : null;
}
function packCoverCandidates(pack){
  const defs = getCardDefs();
  let ids = [];
  if(pack && Array.isArray(pack.coverPools)) ids = pack.coverPools.flatMap(n=> packCardPool(defs, n));
  else ids = packCardPool(defs, (pack && pack.pool) || 1);
  ids = [...new Set(ids)].filter(id=> defs[id] && defs[id].art);
  if(pack && pack.coverId && defs[pack.coverId] && defs[pack.coverId].art) ids.unshift(pack.coverId);
  ids.sort((a,b)=> (b === (pack && pack.coverId)) - (a === (pack && pack.coverId)) || RARITY_TIER_BANDS.indexOf(defs[b].rarity||'common') - RARITY_TIER_BANDS.indexOf(defs[a].rarity||'common') || a.localeCompare(b));
  return [...new Set(ids)].slice(0, 8);
}
function canAffordPacks(pack, qty){ const c = qty > 1 ? packSetCost(pack, qty) : {gold:(pack.cost.gold||0), gems:(pack.cost.gems||0)}; return (myCurrencies.gold||0) >= c.gold && (myCurrencies.gems||0) >= c.gems; }
function creditFactionPack(id){
  const fp = FACTION_PACKS[id]; if(!fp || !factionPackPool(fp, 'own').length) return null;
  const roll = rollFactionPackCards(fp); if(!roll.pulls.length) return null;
  const pack = {id:'fp-' + id, name:fp.name, icon:fp.icon, cards:roll.pulls.length, coverPools: fp.own ? [fp.own] : [1], coverId:fp.cover, foilChance:FACTION_PACK_FOIL  , foilFinishes:PACK_FOIL_FINISHES_DEFAULT};
  const foils = rollPackFoils(pack, roll.pulls.length);
  const results = roll.pulls.map((r, i)=>{ const wasNew = !myUnlockedCardIds.has(r.id) && !(myCardCopies[r.id]||[]).length, seenNew = !seenCardIds().has(r.id)  ; const finish = foils[i]; unlockCardForPlayer(r.id, 'factionPack', finish ? {foil:true, finish} : null); return {id:r.id, isNew:wasNew, seenNew, shiny:lastGrantWasShiny, foil:!!finish, finish:finish||null}; });
  results.forEach(r=> rollBonusCopy(r, 'factionPack'));
  try{ queueMultiDeckSwap(results.map(r=> r.id), 'factionPack'); }catch(e){}
  try{ bumpQuestCounter('packsOpened', 1); }catch(e){}
  return {pack, o:{results, leveledId:null, glow: rollPackGlow(results, getCardDefs()), jackpot:false, bonus:false}};
}
function trackPick(pool, rnd){
  rnd = rnd || Math.random;
  const defs = getCardDefs(); pool = pool.filter(id=> defs[id] && !defs[id].token && !defs[id].test && !isEquipmentDef(defs[id]) && !isEasterEgg(defs[id]));
  const rar = id=> defs[id].rarity || 'common';
  const stages = TRACK_STAGES.concat(trackMapReached() >= TRACK_LATE_MAP ? TRACK_LATE : []);
  for(const r of stages){ const missing = pool.filter(id=> rar(id) === r && !copiesOwned(id)); if(missing.length) return missing[Math.floor(rnd()*missing.length)]; }
  const dupes = pool.filter(id=> stages.includes(rar(id))).map(id=> [id, Math.max(0, maxCopiesForRarity(rar(id)) - copiesOwned(id))]).filter(x=> x[1] > 0);
  const tot = dupes.reduce((t, x)=> t + x[1], 0); if(!tot) return null;
  let r = rnd()*tot; for(const [id, w] of dupes){ r -= w; if(r <= 0) return id; } return dupes[dupes.length-1][0];
}
function factionTrackOnWin(node, isFirstClear){
  if(!isFirstClear || !node || node.kind === 'tutorial' || node.ambush) return [];
  const st = loadFactionPool(); st.wins = (st.wins|0) + 1; saveFactionPool(st);
  const k = Math.max(1, FACTION_REWARD_TRACK.everyWins|0); if(st.wins % k) return [];
  const id = factionReward(); return id ? [id] : [];
}
function grantFactionRewardCards(n){ const out = []; for(let i = 0; i < (n|0); i++){ const id = factionReward(); if(id) out.push(id); } return out; }
function faction2TrackNext(){ let st = null; try{ st = loadFactionPool(); }catch(e){} const e = faction2TrackAhead(faction2Reached(st))[0]; return e ? {id: e.id, step: e.step, copies: faction2Copies(getCardDefs()[e.id])} : null; }
function factionPoolCardIds(){
  const defs = getCardDefs();
  return Object.keys(defs).filter(id=>{ const d = defs[id]; return !!d && !d.token && !d.test && !isUnattainable(d) && !isEquipmentDef(d) && !isEasterEgg(d) && isFactionPoolDef(d); });
}
function faction2OwnSides(choice){ choice = choice || faction2Choice(); return choice === 'both' ? ['otters', 'hummingbirds'] : [choice]; }
function grantOne(id, why){ const before = copiesOwned(id); unlockCardForPlayer(id, why); return copiesOwned(id) > before || (loadPitchHeld()||[]).some(h=> h.id === id); }
function faction2Drawable(st, id, map, owed){ const d = getCardDefs()[id]; if(!d || !isFactionPoolDef(d) || faction2MapOf(id) > map || !factionRarityOpen(d.rarity, {map})) return 0; return Math.max(0, (st.left[id] | 0) - ((owed && owed[id]) | 0)); }
function faction2Draw(st, ids, rnd, map, owed, taken){
  if(map == null) map = trackMapReached(); if(!owed) owed = faction2Owed(st);
  const live = ids.filter(id=> faction2Drawable(st, id, map, owed) > 0); if(!live.length) return null;
  let pool = live; if(REWARD_NEW_FIRST){ const fresh = live.filter(id=> !copiesOwned(id) && !(st.given && st.given[id]) && !(taken || []).includes(id)); if(fresh.length) pool = fresh; }
  const id = factionTrackPick(pool, rnd || Math.random, {map}, x=> faction2Drawable(st, x, map, owed)); if(!id) return null;
  factionTakeOut(st, id); return id;
}
function saveJourneys(o){ try{ localStorage.setItem(JOURNEYS_KEY, JSON.stringify(o)); }catch(e){} }
function creditFreePack(id){
  const pack = getShopPacks().find(p=> p.id === id); if(!pack || !packCardPool().length) return null;
  const o = purchasePackOnce(pack, true); if(!o) return null;
  saveCurrencies(); if(o.leveledId) saveCardLevels();
  try{ bumpQuestCounter('packsOpened', 1); }catch(e){}
  return {pack, o};
}
function rewardPackInfo(ref){
  if(!ref) return null;
  if(ref.kind === 'faction'){
    const pick = loadFactionChoice() || 'both';
    const id = ref.id !== 'mine' ? ref.id : pick === 'hummingbirds' ? 'hummingbird' : pick === 'otters' ? 'otter' : null;
    const fp = id && FACTION_PACKS[id];
    if(fp) return {id:'fp-' + fp.id, name:fp.name, icon:fp.icon, tint:fp.tint, cards: FACTION_PACK_OWN + FACTION_PACK_GENERAL, kind:'faction'};
    return {id:'fp-both', name:'Faction Pack', icon:'🦦🌺', tint:'#7a4f7a', cards: FACTION_PACK_OWN + FACTION_PACK_GENERAL, kind:'faction'};
  }
  const p = getShopPacks().find(x=> x.id === ref.id); if(!p) return null;
  if(ref.kind === 'end') return {id:p.id, name: p.name  , icon:p.icon || '🎁', tint: PACK_TINT[p.id], cards: MAP_END_PACK_CARDS, kind:'free'};
  return {id:p.id, name: 'Free ' + p.name, icon:p.icon || '🎁', tint: PACK_TINT[p.id], cards:p.cards || PACK_DEFAULT_CARDS, kind:'free'};
}
function holdPackForArmoury(ref){ try{ const a = JSON.parse(localStorage.getItem(HELD_PACKS_KEY) || '[]'); a.push(ref); localStorage.setItem(HELD_PACKS_KEY, JSON.stringify(a)); }catch(e){} }
function releaseHeldPacks(){
  let a = []; try{ a = JSON.parse(localStorage.getItem(HELD_PACKS_KEY) || '[]'); localStorage.removeItem(HELD_PACKS_KEY); }catch(e){}
  (a || []).forEach(ref=>{ try{ if(ref.kind === 'faction') grantFactionPack(ref.id === 'mine' ? myFactionPackId() : ref.id, 1); else if(ref.kind === 'end') grantEndPack(ref.id)  ; else if(ref.kind === 'res3level') res3GrantLevelReward(ref.id, ref.level)  ; else if(ref.kind === 'res4trail') res4TrailGrantPack(ref.id)  ; else grantFreePack(ref.id, 1); }catch(e){} });
  return (a || []).length;
}
async function ensureGuildSkillsForRaid(){
  if(!GuildM || !sbClient || !cloudUserId) return false;
  if(guildSkills.status === 'loading' || (guildSkills.status !== 'idle' && Date.now() - guildSkills.at < GUILD_SKILLS_STALE_MS)) return false;
  const before = guildBrambleHpPct();
  try{
    if(!await myGuildRead('id,')) resetGuildSkills();
  }catch(e){ return false; }
  return guildBrambleHpPct() !== before;
}
function guildSkillPreview(){
  if(!adminModeEnabled || !GuildM) return null;
  try{ const raw = localStorage.getItem(GUILD_SKILL_PREVIEW_KEY); return raw ? GuildM.normaliseLevels(JSON.parse(raw)) : null; }catch(e){ return null; }
}
function collectionScoreInfo(){
  const c = collectionStats();
  let brambles = 0, bramblesTotal = 0, achv = 0, achvTotal = 0, ready = 0;
  try{ Object.values(CHARACTER_DEFS).forEach(ch=>{ if(!ch) return; bramblesTotal++; if(castleUnlocked(ch)) brambles++; }); }catch(e){}
  try{ achvTotal = ACHIEVEMENT_DEFS.length; achv = ACHIEVEMENT_DEFS.filter(d=> myClaimedAchievements.has(d.id)).length;
    const ctx = achievementContext(); ready = ACHIEVEMENT_DEFS.filter(d=>{ const st = achievementStatus(d, ctx); return st.claimable && !st.claimed; }).length; }catch(e){}
  return {score: c.levelSum, max: c.levelMax, pct: c.levelMax ? Math.round(c.levelSum / c.levelMax * 100) : 0, owned: c.owned, total: c.total, brambles, bramblesTotal, achv, achvTotal, ready};
}
function wireCollectionScoreBar(root){ const b = root.querySelector('[data-goachv]'); if(b) b.addEventListener('click', ()=> switchTab('achievements')); }
function res3LevelRewardsAt(L){
  L = L | 0; if(L < 1) return []; let row = null;
  RES3_LEVEL_TRACK.forEach(r=>{ if(L >= r.from) row = r; });
  if(!row) return []; const next = RES3_LEVEL_TRACK[RES3_LEVEL_TRACK.indexOf(row) + 1];
  if(next && L >= next.from) return [];
  return (row.give[(L - row.from) % row.give.length] || []).slice();
}
function res4LevelPackId(k){ return k === 'packT' ? res4PackTierId() : RES3_LEVEL_PACK[k]; }
function ui23LevelCardShown(results, L){
  const defs = getCardDefs(), list = results.filter(r=> r && defs[r.id]); if(!list.length) return;
  const wl = document.querySelector('.winloss-overlay');
  if(!wl){ list.forEach(r=>{ try{ showToast('⭐ ' + TX('ui.ui23-level-card', {n: L, name: defs[r.id].name}), 'ok'); }catch(e){} }); return; }
  const tiles = list.map(r=> `<div class="rw-card is-unlock unlocked shown ui23-level-card" data-tip="${escapeAttr(TX('ui.ui23-level-card', {n: L, name: defs[r.id].name}))}">${cardTileHTML(defs[r.id], {inPlay:true, size:'full'})}${ui23CardTagsHTML(!!r.seenNew, !!r.isNew, 'rw-new')}</div>`).join('');
  const fan = wl.querySelector('.rw-unlocks .res3-fan');
  if(fan) fan.insertAdjacentHTML('beforeend', tiles);
  else { const first = wl.querySelector('.rw-sec'); const html = `<div class="rw-sec rw-unlocks"><div class="rw-head">${TX('results.cards-won')}</div><div class="res3-fan">${tiles}</div></div>`; if(first) first.insertAdjacentHTML('beforebegin', html); else list.forEach(r=>{ try{ showToast('⭐ ' + TX('ui.ui23-level-card', {n: L, name: defs[r.id].name}), 'ok'); }catch(e){} }); }
}
function res4PackTierId(){ let reach = 0; try{ reach = playerMapReach(); }catch(e){} return mapEndPackId(Math.max(0, Math.min(reach, 999))); }
function res4TrailPayLeftovers(old, st){
  try{ const reached = res4TrailTier(old.pts), got = new Set(old.claimed || []); let n = 0;
    for(let t = 1; t <= reached; t++) if(!got.has(t)){ res4TrailGrantTier(t, st, old.month); n++; }
    for(let c = old.chests || 0; c < res4TrailChestsReached(old.pts); c++){ res4TrailGrantPack('bonus'); n++; }
    if(n) setTimeout(()=>{ try{ showToast('🚐 ' + TX('ui.res4-tr-leftovers', {n, month: res4MonthName(old.month)}), 'ok'); }catch(e){} }, 1600);
  }catch(e){}
}
function res4TrailOnWeeklyTier(idx){
  const st = res4TrailState(); if(st.weekTiers.includes(idx)) return; st.weekTiers.push(idx); res4TrailEarn(st, TRAIL_WEEK_TIER_PTS[idx] || 0, 'ui.res4-why-week', {n: idx + 1});
}
function wireAdminProfileTools(){
  const say = document.getElementById('pfAdminConfirm'); if(!say) return;
  const arm = (btn, label, fn)=>{ if(!btn) return; btn.onclick = ()=>{ if(btn.dataset.armed){ fn(); return; } btn.dataset.armed = '1'; const t = btn.textContent; btn.textContent = 'Tap again to ' + label.toLowerCase(); say.hidden = false; say.textContent = label + ': tap again within 4 seconds.'; setTimeout(()=>{ delete btn.dataset.armed; btn.textContent = t; say.hidden = true; }, 4000); }; };
  arm(document.getElementById('pfResetAll'), 'Reset all', adminResetAll);
  arm(document.getElementById('pfResetMap'), 'Reset to Map', ()=> adminResetToMap(document.getElementById('pfResetMapN').value));
  const rc = document.getElementById('pfResetCodex'); if(rc) rc.onclick = adminResetCodex;
  const fr = document.getElementById('pfFullReset'); if(fr) fr.onclick = ui17OpenFullReset;
  arm(document.getElementById('pfResetForge'), TX('ui.fg-reset-forge'), ()=>{ const r = resetForgeProgress(); try{ refreshDeckHeroBanner(); }catch(e){} showToast(TX('toast.fg-forge-reset', {cards: r.cards, zero: r.zero}), 'ok'); renderProfile(); });
}
async function ui17FullReset(){
  if(!adminAllowed()) return false;
  const adminMode = adminModeEnabled;
  let failed = [];
  try{ await walletIdle(); }catch(e){} const uid = cloudUserId, on = typeof sbClient !== 'undefined' && sbClient && uid && isSignedIn(); cloudSyncSettledUid = null;
  if(on) failed = await ui17CloudReset(sbClient, uid);
  try{ ui17LocalReset(localStorage, sessionStorage, {adminMode, note: failed.length ? 'fail:' + failed.join(', ') : 'ok'}); }catch(e){ console.error('[Bramblewood] full reset', e); }
  location.reload();
  return true;
}
function ui17OpenFullReset(){
  if(!adminAllowed()){ showToast(TX('ui.ui17-fr-admin-only'), 'warn'); return; }
  document.querySelectorAll('.ui17-fr-overlay').forEach(o=> o.remove());
  const ov = document.createElement('div'); ov.className = 'modal-overlay ui17-fr-overlay';
  const items = ['ui.ui17-fr-i-progress', 'ui.ui17-fr-i-tutorials', 'ui.ui17-fr-i-faction', 'ui.ui17-fr-i-cards', 'ui.ui17-fr-i-codex', 'ui.ui17-fr-i-profile', 'ui.ui17-fr-i-cloud'];
  ov.innerHTML = `<div class="modal ui17-fr-modal" role="alertdialog" aria-modal="true" aria-labelledby="ui17FrTitle" aria-describedby="ui17FrBody">
    <h2 id="ui17FrTitle">🧨 ${escapeHtml(TX('ui.ui17-fr-title'))}</h2>
    <div id="ui17FrBody"><p>${escapeHtml(TX('ui.ui17-fr-body'))}</p><ul class="ui17-fr-list">${items.map(k=> `<li>${escapeHtml(TX(k))}</li>`).join('')}</ul>
    <p class="ui17-fr-keep">${escapeHtml(TX('ui.ui17-fr-keep'))}</p></div>
    <label class="ui17-fr-type">${escapeHtml(TX('ui.ui17-fr-type', {word: 'RESET'}))}<input type="text" id="ui17FrInput" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="10"></label>
    <div class="ui17-fr-acts"><button type="button" class="btn ghost" data-x>${escapeHtml(TX('ui.ui17-fr-cancel'))}</button><button type="button" class="btn danger" id="ui17FrGo" disabled aria-disabled="true">🧨 ${escapeHtml(TX('ui.ui17-fr-go'))}</button></div></div>`;
  document.body.appendChild(ov);
  const inp = ov.querySelector('#ui17FrInput'), go = ov.querySelector('#ui17FrGo');
  const close = ()=> ov.remove();
  ov.querySelectorAll('[data-x]').forEach(b=> b.onclick = close);
  ov.onclick = e=>{ if(e.target === ov) close(); };
  ov.onkeydown = e=>{ if(e.key === 'Escape'){ e.stopPropagation(); close(); } };
  inp.oninput = ()=>{ const ok = inp.value.trim() === 'RESET'; go.disabled = !ok; go.setAttribute('aria-disabled', String(!ok)); };
  inp.onkeydown = e=>{ if(e.key === 'Enter' && !go.disabled) go.click(); };
  go.onclick = async ()=>{ if(inp.value.trim() !== 'RESET') return; go.disabled = true; inp.disabled = true; go.textContent = TX('ui.ui17-fr-working'); await ui17FullReset(); };
  setTimeout(()=> inp.focus(), 30);
  return ov;
}
function tutorialResetHTML(){
  const b = (k, label, tip)=> `<button type="button" class="btn small" data-tutreset="${k}" title="${escapeAttr(TX(tip))}">${escapeHtml(TX(label))}</button>`;
  return `<div class="panel pf-tutorials"><h3>🎓 ${escapeHtml(TX('ui.ui52-tutorials'))}</h3><div class="pf-tut-row">${b('basic', 'ui.ui52-reset-basic', 'ui.ui52-reset-basic-tip')}${b('all', 'ui.ui52-reset-all', 'ui.ui52-reset-all-tip')}</div></div>`;
}
function relTime(iso){
  if(!iso) return 'a while ago';
  const s = Math.max(0, (Date.now() - new Date(iso).getTime())/1000);
  if(s<90) return 'just now'; if(s<3600) return Math.round(s/60)+'m ago'; if(s<86400) return Math.round(s/3600)+'h ago';
  return Math.round(s/86400)+'d ago';
}
function loadNpcFriends(){ try{ const a = JSON.parse(localStorage.getItem(NPC_FRIENDS_KEY) || '[]'); return Array.isArray(a) ? a.filter(k=> DIALOGUE_SPEAKERS[k]) : []; }catch(e){ return []; } }
function npcFriendRowHTML(k, isFriend){
  const sp = DIALOGUE_SPEAKERS[k] || {}, pick = NPC_FRIEND_PICKS.find(p=> p.who === k) || {};
  return `<div class="fr-row fr-npc" data-npc-row="${k}"><div class="fr-avatar fr-npc-av" aria-hidden="true">${speakerPortraitHTML(sp)}</div>
    <div class="fr-main"><div class="fr-name">${escapeHtml(sp.name || k)}</div><div class="fr-sub">${isFriend ? '🌿 Woodland friend' : escapeHtml(pick.blurb || '')}</div></div>
    <div class="fr-actions">${isFriend ? `<button type="button" class="btn small" data-npc-hi="${k}">👋 Say hi</button>` : `<button type="button" class="btn small primary" data-npc-add="${k}">＋ Befriend</button>`}</div></div>`;
}
async function marketLoad(){
  if(!sbClient){ Market.listings = []; return; }
  Market.loading = true;
  try{
    const own = isSignedIn() ? marketClaimProceeds().then(()=> sbClient.from('market_listings').select('*').eq('seller_id', cloudUserId).order('created_at', {ascending:false}).limit(60)).catch(error=> ({data: null, error})) : null;
    let q = sbClient.from('market_listings').select('*').eq('status','active');
    q = Market.sort==='new' ? q.order('created_at', {ascending:false}) : q.order('price', {ascending: Market.sort!=='dear'});
    const { data, error } = await q.limit(200); if(error) throw error;
    Market.listings = data || []; Market.error = null;
    await Registry.users.get(Market.listings.map(l=>l.seller_id));
    if(own){
      const { data: mine, error: mineErr } = await own;
      Market.mine = mine || []; Market.mineError = !!mineErr; Market.listings = Market.listings.filter(l=> !Market.mine.some(m=> m.id === l.id && m.status !== 'active'));
      marketCopiesBack(Market.mine);
    }
  }catch(err){ Market.listings = []; Market.error = socialErrText(err); }
  Market.loading = false;
}
function marketCreateListing(args, uid){
  if(marketEscrowOff) return rpcV2('create_listing', args);
  return sbClient.rpc('create_listing_v3', Object.assign({p_copy: uid || null}, args)).then(r=>{
    if(r.error && rpcMissing(r.error)){ marketEscrowOff = true; return rpcV2('create_listing', args); } return r; });
}
function placeSwap(kind, skin, swap, opts){
  const P = window.BramblewoodPlaces;
  if(placeCoverPending){ placeCoverPending.swap = swap; return; }
  placeCoverPending = {swap};
  const started = P && P.cover && P.cover(kind, skin, ()=>{ const sw = placeCoverPending.swap; placeCoverPending = null; sw(); try{ if(kind === 'shop') P.enter('shop', document.getElementById('view-shop'), {from: 'shop-switch', covered: true}); }catch(e){} }, opts);
  if(!started){ const sw = placeCoverPending.swap; placeCoverPending = null; sw(); }
}
function ui14GoToMap(){
  if(typeof matchState !== 'undefined' && matchState && !matchState.over) return;
  try{ SoundKit.woodKnock && SoundKit.woodKnock(); }catch(e){}
  if(currentTab === 'play' && playSubTab === 'conquest') return;
  playSubTab = 'conquest'; try{ conquestWorldView = false; }catch(e){}
  if(currentTab !== 'play') switchTab('play'); else renderPlay();
}
function showLoginScreen(){
  const splash = document.getElementById('splashScreen');
  if(!splash) return;
  splash.hidden = false;
  splash.classList.remove('leaving');
  renderEntranceAuth();
}
function caveLightPools(canvas, t){
  const out = [], at = el=> ({x: parseFloat(el.style.left), y: parseFloat(el.style.top)}), ok = q=> isFinite(q.x) && isFinite(q.y);
  const pawn = canvas.querySelector(':scope > .map-pawn:not(.map-foe)'); if(pawn){ const q = at(pawn); if(ok(q)) out.push({x:q.x, y:q.y, r:80}); }
  canvas.querySelectorAll(':scope > .map-node:not(.done):not(.map-node-hidden):not(.kind-tutorial)').forEach(n=>{ const q = at(n); if(ok(q)) out.push({x:q.x, y:q.y, r:52}); });
  canvas.querySelectorAll(':scope > .cave-fire.is-lit').forEach((f, i)=>{ const q = at(f), lit = f._lit == null ? 1 : f._lit;   if(ok(q) && lit > 0.03) out.push({x:q.x, y:q.y, r: (66 + (t ? Math.sin(t/90 + i*1.7)*3 + Math.sin(t/37 + i)*2 : 0)) * lit}); });
  return out;
}
function caveMaskImage(lamp, pools, pos){
  const L = pos(lamp.x*100, lamp.y*100), r = lamp.r;
  const parts = [`radial-gradient(circle at ${L}, transparent 0, transparent ${(r*.45).toFixed(1)}px, rgba(0,0,0,.58) ${(r*.9).toFixed(1)}px, rgba(0,0,0,.96) ${(r*1.6).toFixed(1)}px, #000 ${(r*2.6).toFixed(1)}px)`];
  pools.forEach(q=> parts.push(`radial-gradient(circle at ${pos(q.x, q.y)}, transparent 0, transparent ${(q.r*.38).toFixed(1)}px, rgba(0,0,0,.62) ${(q.r*.85).toFixed(1)}px, #000 ${(q.r*1.35).toFixed(1)}px)`));
  return parts.join(', ');
}
function caveLightSpread(canvas){
  const el = canvas && canvas.querySelector(':scope > .cave-dark'); if(!el) return;
  const R = Math.hypot(canvas.clientWidth, canvas.clientHeight), keep = {x:caveLamp.x, y:caveLamp.y};
  caveLamp.x = 0.5; caveLamp.y = 0.5;
  const o = {r: 0};
  if(typeof gsap === 'undefined' || reducedMotion()){ caveLamp.r = caveLampBaseR(); caveLamp.x = keep.x; caveLamp.y = keep.y; el._apply && el._apply(); return; }
  gsap.timeline()
    .to(o, {r: R, duration: 1.1, ease: 'power2.out', onUpdate: ()=>{ caveLamp.r = o.r; el._apply && el._apply(); }})
    .to(o, {r: caveLampBaseR(), duration: 1.4, ease: 'power2.inOut', delay: 0.5, onUpdate: ()=>{ caveLamp.r = o.r; el._apply && el._apply(); }})
    .add(()=>{ caveLamp.x = keep.x; caveLamp.y = keep.y; el._apply && el._apply(); });
}
function flipRevealCard(mountEl, opts){
  if(!mountEl) return null;
  opts = opts || {};
  const durationMs = opts.durationMs || 620;
  mountEl.innerHTML = `<div class="flip3d-stage">${detailCardHTML(null, {tile: opts.frontHTML||'', backHTML: opts.backHTML||'', focus:false, cls:'dc-flow', alias:{spin:'flip3d-inner', face:'flip3d-face', front:'flip3d-front', back:'flip3d-back'}})}</div>`;
  const inner = mountEl.querySelector('.flip3d-inner'); if(inner) inner.style.transitionDuration = durationMs + 'ms';
  let revealed = false;
  return {
    reveal(){
      if(revealed || !inner) return; revealed = true;
      SoundKit.cardFlip();
      inner.classList.add('is-flipped'); dcSetFace(mountEl, 'back');
      setTimeout(()=>{ if(opts.onFlipped) opts.onFlipped(); }, durationMs*0.5);
    },
  };
}
function bubbleFollowTick(){
  const live = [];
  bubbleFollowers.forEach(f=>{ if(f.b.isConnected) live.push(f); else bubbleFollowers.delete(f); });
  live.forEach(bubbleFollowRead); live.forEach(bubbleFollowWrite);
  if(!bubbleFollowers.size){ bubbleFollowOn = false; if(hasGsap()) gsap.ticker.remove(bubbleFollowTick); return; }
  if(!hasGsap()) requestAnimationFrame(bubbleFollowTick);
}
function chatterAllow(side, force, cut, now){
  now = now || Date.now(); const open = document.querySelector('body > .speech-bubble');
  if(open && !cut) return false;
  if(!force && now - (chatterLast[side] || 0) < CHATTER_GAP_MS) return false;
  if(open) document.querySelectorAll('body > .speech-bubble').forEach(b=> b.remove());
  chatterLast[side] = now; return true;
}
function maybeEmote(uid, kind, opts){
  if(uid==null || !fxAtLeast('low')) return false;
  const bank = EMOTE_BANKS[kind]; if(!bank || !CHATTER_EMOTES[kind]) return false;
  const force = !!(opts && opts.force), now = Date.now(), key = String(uid);
  if(!force){ if(now - (lastSpokeAt.get(key)||0) < SPEECH_COOLDOWN_MS || now - lastEmoteAt < EMOTE_GAP_MS) return false;
    const odds = (EMOTE_CHANCE[kind] || .3) * (kind==='win' || kind==='loss' ? 1 : EMOTE_RARITY); if(Math.random() > odds) return false; }
  const el = (opts && opts.el) || boardCardEl(uid); if(!el || !el.isConnected) return false;
  if(!chatterAllow(chatterSideOf(el), force, false)) return false;
  lastSpokeAt.set(key, now); lastEmoteAt = now;
  showSpeechBubble(el, bank[Math.floor(Math.random()*bank.length)], 'is-emote');
  return true;
}
function barkLinesOf(d, kind){ const a = d && d.barks && d.barks[kind]; return Array.isArray(a) ? a.map(x=> String(x == null ? '' : x).trim()).filter(Boolean) : []; }
function maybeBark(uid, kind, opts){
  opts = opts || {};
  const mode = voiceLinesMode(); if(mode === 'off' || uid == null) return false;
  const m = matchState; if(!m) return false;
  if(barkState.match !== m){ barkState.match = m; barkState.roundBy = new Map(); barkState.arrived = new Set(); barkState.killed = new Set(); barkQueue.length = 0; }
  const key = String(uid), c = currentCardByUidSafe(uid), rc = m.replayCards && m.replayCards[uid];
  const defId = (c && c.defId) || (rc && rc.defId) || opts.defId, d = defId != null ? getCardDefs()[defId] : null; if(!d) return false;
  const lines = barkLinesOf(d, kind); if(!lines.length) return false;
  const vip = !!opts.leader || barkIsVip(c || (rc ? Object.assign({uid}, rc) : null), d);
  if((mode === 'leaders' || kind === 'trigger') && !vip) return false;
  let forced = false;
  if(vip && kind === 'play' && !barkState.arrived.has(key)) forced = true;
  if(vip && kind === 'kill' && !barkState.killed.has(key)) forced = true;
  if(vip && kind === 'death') forced = true;
  if(!forced && kind !== 'kill' && kind !== 'death') return false;
  if(kind === 'play') barkState.arrived.add(key);
  if(kind === 'kill') barkState.killed.add(key);
  const round = m.round || 0;
  if(!forced){
    if(barkState.roundBy.get(key) === round) return false;
    if(Math.random() > (BARK_CHANCE[kind] || .3)) return false;
    if(Date.now() < barkBusyUntil) return false;
  }
  barkState.roundBy.set(key, round);
  const text = lines[Math.floor(Math.random()*lines.length)].slice(0, BARK_MAX_LEN);
  return barkShow({uid:key, text, voice:barkVoiceFor(d), forced, kind, at:Date.now(), tries:0});
}
function barkIdleHover(el){
  if(!el || matchState || !el.closest || !el.closest('#codexGrid, #myDeckPool, #dbpPool')) return false;
  const mode = voiceLinesMode(); if(mode === 'off') return false;
  const d = getCardDefs()[el.getAttribute('data-defid')]; const lines = barkLinesOf(d, 'idle'); if(!lines.length) return false;
  if(mode === 'leaders' && !barkIsVip(null, d)) return false;
  const now = Date.now(); if(now < barkBusyUntil || Math.random() > BARK_CHANCE.idle) return false;
  const text = lines[Math.floor(Math.random()*lines.length)].slice(0, BARK_MAX_LEN);
  showSpeechBubble(el, text, 'is-bark' + (/^\s*\*/.test(text) ? ' is-sound' : ''), {hold:BARK_HOLD_S});
  barkBusyUntil = now + BARK_SHOW_MS;
  try{ SoundKit.barkBabble(text, barkVoiceFor(d)); }catch(e){}
  return true;
}
function rankLabel(kind){ return rankText(BramblewoodRank.shown(rankState(kind))); }
async function rankCall(fn, args){
  try{ const {data, error} = await Promise.race([sbClient.rpc(fn, args), new Promise(r=> setTimeout(r, 15000, {error: {message: 'timeout'}}))]); if(!error) return data || {}; if(rpcMissing(error)) rankMissing = true; return {err: error}; }
  catch(e){ return {err: e}; }
}
async function rankFlush(kind){
  if(!rankOnline()) return; const s0 = rankLoad(), o = s0.open[kind];
  if(!s0.wait[kind] && o && o.out != null && !rankStarts[o.ref]){ s0.wait[kind] = {ref: o.ref, outcome: o.out}; delete s0.open[kind]; rankSave(s0); }
  const w = s0.wait[kind]; if(!w) return; const d = await rankCall('rank_report', {p_kind: kind, p_ref: w.ref, p_outcome: w.outcome}); if(d.err) return;
  const s = rankLoad(); if(rankWaitDone(kind, s, w.ref)){ rankTake(kind, s, d); rankSave(s); }
}
function rankMoment(o){
  const a = o && o.a, b = o && o.b; if(!a || !a.lv) return; const step = x=> x.lv * 20 + (x.step || 0); if(b.lv && step(a) <= step(b)) return;
  const as = x=> ({tierIndex: Math.max(0, x.lv - 1), sub: x.step || 0, subs: 10, tier: x.lv ? rankText(x).replace(/ \d+$/, '') : '?', label: rankText(x)});
  dopaRankNote(as(b), as(a), a.lv > Math.max(o.best, b.lv));
}
function expeditionBack(){ const body = document.getElementById('playSubBody'); if(!body) return false;
  if(expView === 'front'){ homeGo('home'); return true; }
  if(expView === 'play' && expMapOpen && (((expeditionLoad().run || {}).pending) || {}).k === 'shop') expMapOpen = false; else { expView = expView === 'card' ? 'profile' : 'front'; expSelect = null; expArmyOpen = false; }
  renderExpeditionSubTab(body); return true; }