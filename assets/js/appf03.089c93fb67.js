
function chargeToText(c){ const cp = chargeParts(c); if(!cp || !cp.act) return ''; const a = cp.act; return [cp.n + ',', a.do, a.amount, a.who, a.sub].filter(x=> x != null && x !== '').join(' '); }
function bloom2Value(v){ const b = parseBloomCopyText(v) || {}, w = (Array.isArray(b.when) ? b.when : [b.when]).filter(Boolean).map(x=> String(x).toLowerCase().replace(/\s+/g, ''));
  return {when: w, mode: b.mode === 'or' ? 'or' : 'and', lumber: Math.max(0, Math.round(Number(b.lumber) || 0))}; }
function transformPresetName(k){ return k === 'lycanthropy' ? TX('ui.tf-lycanthropy') : (TRANSFORM_GAIN_APP[k] ? TX('ui.tf-' + k) : (k || '')); }
function grantBraceText(g){ g = g || {}; const st = (g.attack || g.health) ? [`+${Number(g.attack)||0}/+${Number(g.health)||0}`] : [];
  return '{' + st.concat(Object.entries(g).filter(([k])=> k !== 'attack' && k !== 'health').map(([k, v])=>{ const pd = PASSIVE_DEFS.find(p=> p.key===k); return `${pd ? pd.label : k}${v === true ? '' : ' ' + v}`; })).join(', ') + '}'; }
function grantToText(g){ g = g || {}; const st = (g.attack || g.health) ? [`+${Number(g.attack)||0}/+${Number(g.health)||0}`] : []; return st.concat(Object.entries(g).filter(([k])=> k !== 'attack' && k !== 'health').map(([k, v])=> v === true ? k : `${k} ${v}`)).join(', '); }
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
function eng50GrantText(t){ const k = t && t.skill; if(!k) return ''; const p = PASSIVE_DEFS.find(x=> x.key === k), v = t[k];
  return ((p && p.label) || k) + (typeof v === 'number' && v > 0 && !(p && p.kind === 'boolean') ? ' ' + v : ''); }
function eng30NOf(v){ const n = Math.round(Number(v)); return v === true || !(n > 0) ? 1 : n; }
function pvpStrangerLevel(ghost, myBR){
  if(!ghost || !ghost.deck) return null; const at1 = deckLevelFrom(ghost.deck, ()=> 1, ghost.leaders || []); if(!(at1 > 0) || !(myBR > 0)) return null;
  return Math.max(1, Math.min(10, Math.round((1 + (myBR / at1 - 1) / 0.31) * 100) / 100)); }
function kinglyOfApp(e){ const g = e && e.kinglyGrant; return g && typeof g === 'object' && Object.keys(g).length ? g : KINGLY_DEFAULT_APP; }
function dmgWord(t){ return t && t !== 'physical' ? (DMG_LABEL[t] || t).toLowerCase() + ' ' : ''; }
function ui33TriggerGloss(eff, usedFn){
  try{ const ts = eff && Array.isArray(eff.triggers) ? eff.triggers : []; const rows = [];
    ts.forEach(t=>{ const tDef = t && TRIGGER_DEFS.find(x=> x.key === t.on); if(!tDef || t.on === 'onSacrifice' || t.on === 'onPitch') return;
      const pv = (()=>{ try{ return triggerPreviewText(t); }catch(e){ return ''; } })(), ci = pv.indexOf(', '), det = ci >= 0 ? pv.slice(ci + 2) : pv; if(!det) return;
      const used = !!(usedFn && usedFn(t)), body = `${escapeHtml(i18nHtmlText(tDef.desc))} — ${escapeHtml(i18nHtmlText(det.replace(/\.$/, '')))}.`;
      rows.push(`<div class="ui33-trg"><b class="kw kw-term">${escapeHtml(i18nHtmlText(triggerName(t)))}</b>: ${used ? `<span class="sk-used">${body}</span> <b class="sk-used-tag">${escapeHtml(TX('ui.eng20-used'))}</b>` : body}</div>`); });
    return rows;
  }catch(e){ return []; }
}
function sknew1TokText(k, v, e){ const n = e && e[k] ? numOr(e[k], 1) : (Array.isArray(v) ? numOr(v[1], 1) : numOr(v, 1)); return TX('ui.sknew1-tok-' + k, {who: sknew1WhoText(k, sknew1Who(k, e, v)), n}); }
function skillLongText(p, v, e){
  if(!p) return '';
  if(v === undefined || (v === true && p.kind === 'number')) v = p.kind === 'number' ? (p.defaultValue != null ? p.defaultValue : 1) : true;
  if(skTextHas('ui.sklong-' + p.key)) return TX('ui.sklong-' + p.key, skillTextVars(p, v, e));
  let t = ''; try{ t = skillText(p, v, e || {}); }catch(_){}
  if(p.codexNote) t += ' ' + p.codexNote;
  const cx = typeof SKILL_CODEX_NOTE !== 'undefined' && SKILL_CODEX_NOTE[p.key]; if(cx) t += ' ' + cx();
  return t;
}
function eng23SeenWithMet(r){ if(!r || !Array.isArray(r.seenWith) || !r.seenWith.length) return false;
  try{ const defs = getCardDefs0(); for(const id of seenCardIds()){ const e = defs[id] && defs[id].effects; if(e && r.seenWith.some(k=> skillValOn(e[k]))) return true; } }catch(e){} return false; }
function cheat2Ls(){ try{ return typeof localStorage !== 'undefined' ? localStorage : null; }catch(e){ return null; } }
function noteSighted(defIds){
  if(!defIds || (matchState && (matchState.fxLib || matchState.mode === 'rogue'))) return;
  const defs = getCardDefs();
  defIds = defIds.map(id=> (defs[id] && defs[id].derivedFrom) || id);
  let changed = false;
  const fresh = [];
  { const seen = seenCardIds(); let added = false; for(const id of defIds){ if(id && defs[id] && !seen.has(id)){ seen.add(id); added = true; fresh.push(id); } }
    if(added){ try{ localStorage.setItem(SEEN_KEY, JSON.stringify([...seen])); }catch(e){} } }
  if(fresh.length && matchState && !matchState.over){ const until = Date.now() + 4500; matchState.newSeenUntil = matchState.newSeenUntil || {}; fresh.forEach(id=>{ matchState.newSeenUntil[id] = until; }); setTimeout(()=>{ document.querySelectorAll('.board-card .seen-new').forEach(e=>{ const id = e.closest('.board-card') && e.closest('.board-card').dataset.defid; if(!matchState || !matchState.newSeenUntil || !(matchState.newSeenUntil[id] > Date.now())) e.remove(); }); }, 4600); }
  for(const id of defIds){
    const d = defs[id];
    if(!d || myDiscoveredCardIds.has(id) || !isCardHiddenForPlayer(d)) continue;
    myDiscoveredCardIds.add(id); changed = true;
    if(d.hidden === true) discoverQueue.push(id);
    try{ if(matchState && !matchState.over){ (matchState.discoveredThisMatch = matchState.discoveredThisMatch || []).push(id); } }catch(e){}
  }
  if(changed){ saveDiscovered(); pumpDiscoverQueue(); }
}
function pumpDiscoverQueue(){
  if(discoverShowing || !discoverQueue.length) return;
  if(matchState && matchState.over){ const seen = new Set(matchState.discoveredThisMatch||[]); for(let i = discoverQueue.length - 1; i >= 0; i--) if(seen.has(discoverQueue[i])) discoverQueue.splice(i, 1); if(!discoverQueue.length) return; }
  const id = discoverQueue.shift();
  const d = getCardDefs()[id]; if(!d){ pumpDiscoverQueue(); return; }
  discoverShowing = true;
  const el = document.createElement('div');
  el.className = 'discover-pop';
  el.setAttribute('role', 'status');
  el.innerHTML = `<div class="discover-burst"></div><div class="discover-card">${cardTileHTML(d, {inPlay:true, size:'full'  })}</div><div class="discover-text"><span class="discover-title">✨ Discovered!</span><span class="discover-name">${escapeHtml(d.name)}</span></div>`;
  document.body.appendChild(el);
  try{ SoundKit.quick && SoundKit.quick(); }catch(e){}
  requestAnimationFrame(()=> el.classList.add('show'));
  setTimeout(()=>{ el.classList.remove('show'); el.classList.add('leave'); }, 2600);
  setTimeout(()=>{ el.remove(); discoverShowing = false; pumpDiscoverQueue(); }, 3100);
}
function cardFirstMapList(d){ if(!d) return null; const id = d.derivedFrom || d.id; return packIndex().first[id] || null; }
function rw3Keys(){ return [...new Set(Object.keys(rw3State.r || {}).concat(Object.keys(rw3State.f || {})))]; }
function codexTierName(tier){ return CODEX_TIER_THEMES[tier-1] || `Further lands ${tier}`; }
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
function codexAnimalOptionsHTML(defs){
  const n = {}; Object.values(defs).forEach(d=>{ if(!d || d.test || !d.animal) return; const g = animalGroupOf(d.animal); n[g] = (n[g] || 0) + 1; });
  return Object.keys(n).sort().map(g=> `<option value="${escapeAttr(g)}" ${codexFilter.animal===g?'selected':''}>${escapeHtml(animalCap(g))} (${n[g]})</option>`).join('');
}
function bwDrawSoon(fn){ if(drawSoonQ){ drawSoonQ.add(fn); return; } drawSoonQ = new Set([fn]);
  setTimeout(()=> requestAnimationFrame(t=>{ const q = drawSoonQ; drawSoonQ = null; q.forEach(f=>{ try{ f(t); }catch(e){} }); }), mapCanvasGap() - 14); }
function mapCanvasGap(){ const n = performance.now(); if(n - mapGapAt > 250){ mapGapAt = n; try{ mapGapW = innerWidth; }catch(e){} } try{ return (mapGapW < 768 || FX_ORDER.indexOf(fxLevelShown()) < 3) ? 48 : 32; }catch(e){ return 32; } }
function setCodexStatsChart(v){ codexStatsChart = v; refreshCodexStats(); }
function setCodexLevelMode(m){ const v = m === 'best' ? 'best' : 'base'; try{ localStorage.setItem(CODEX_LEVEL_KEY, v); }catch(e){} return v; }
function codexKindRowUpdate(counts, all){
  if(!document.getElementById('cxKindRow')) return;
  document.querySelectorAll('#cxKindRow [data-kn], .bw-sheet [data-kn]').forEach(b=>{ const key = b.dataset.kn, n = key === 'all' ? all : (counts[key] | 0); b.textContent = n;
    const chip = b.closest('.ux-kind'); if(chip){ chip.classList.toggle('is-empty', !n); if(!n) chip.title = TX('ui.ux-kind-empty'); else chip.removeAttribute('title'); } });
  const br = document.querySelector('[data-cxkind="bramble"]'); if(br) br.title = TX('ui.ux-kind-bramble-tip');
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
function skillFamilyId(key){ return skillFamilies().byKey.get(key) || key; }
function cfSortOptionsHTML(sel, extra){
  return CF_SORTS.concat(extra || []).map(([k, key])=> `<option value="${k}" ${sel===k?'selected':''}>${escapeHtml(key())}</option>`).join('');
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
function nearMapIds(){ const main = mainConquestMaps(), last = loadLastMap(), i = main.findIndex(m=> last && m.id === last.map); return [...new Set([last && last.map, (main[Math.max(0, i)] || {}).id, (main[i + 1] || {}).id].filter(Boolean))]; }
function warmCardArt(){
  const defs = getCardDefs(), mine = [], rest = [], add = (list, id)=>{ const d = defs[id]; if(d && d.art && !/^data:/.test(d.art) && !warmedArt.has(d.art) && !mine.includes(d.art) && !list.includes(d.art)) list.push(d.art); };
  try{ Object.keys(myDeckCounts || {}).forEach(id=>{ if(myDeckCounts[id]) add(mine, id); }); nearMapIds().forEach(m=> mpEntry(m).cards.forEach(id=> add(rest, id))); }catch(e){ return; }
  const idle = (window.requestIdleCallback || (f=> setTimeout(()=> f(null), 60)));
  const run = (urls, low)=>{
    let i = 0;
    const step = deadline=>{
      if(document.hidden){ setTimeout(()=> step(null), 5000); return; }
      if(typeof matchState !== 'undefined' && matchState && !matchState.over){ setTimeout(()=> step(null), 3000); return; }
      if(performance.now() - warmLastInput < 2000){ setTimeout(()=> step(null), 700); return; }
      let n = 0;
      while(i < urls.length && warmInflight < 6 && n < (low ? 3 : 4) && (!deadline || deadline.timeRemaining() > 4)){
        const u = urls[i++]; warmedArt.add(u); n++;
        const img = new Image(); img.decoding = 'async'; if(low) img.fetchPriority = 'low'; img.src = u;
        if(img.decode){ warmInflight++; img.decode().catch(()=>{}).then(()=>{ warmInflight--; }); }
      }
      if(i < urls.length) (warmInflight >= 6 || low ? (f=> setTimeout(()=> idle(f), low ? 160 : 120)) : idle)(step);
    };
    (window.requestIdleCallback || (f=> setTimeout(()=> f(null), 800)))(step);
  };
  run(mine, false);
  if(rest.length) setTimeout(()=>{ if(artWarmAffordsAll()) run(rest, true); }, 8000);
}
function costBadgeParts(d){
  const parts = [];
  if(d.cost>0 && !(d.effects||{}).gorge) parts.push(pipsHTML('🪵', d.cost, 'lumber'));
  if(d.graceCost>0) parts.push(`🕊️${d.graceCost}`);
  if(d.prayerReq>0) parts.push(`🙏${d.prayerReq}`);
  if(d.devilryCost>0) parts.push(`★${d.devilryCost}`);
  if(d.stoneCost>0) parts.push(pipsHTML('🪨', d.stoneCost, 'stone'));
  if(d.metalCost>0) parts.push(pipsHTML('🔩', d.metalCost, 'metal'));
  if(d.uraniumCost>0) parts.push(pipsHTML('☢️', d.uraniumCost, 'uranium'));
  return parts;
}
function e10HardyBadgeHTML(d){ const n = eqHardyOf(d); if(!d || d.cardType !== 'equipment' || n < 2) return ''; const tip = TX('ui.e10-hardy', {n});
  return `<span class="e10-hardy" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}" role="img" style="position:absolute; z-index:5; bottom:28%; right:3px; padding:0 4px; border-radius:8px; background:#3a2a07e0; color:#ffd56a; box-shadow:0 0 0 1px #d9a53a; font:700 clamp(8px, 9cqw, 12px)/1.3 system-ui;">💍${n}</span>`; }
function eng28DarkPipOff(bopts){ try{ return !!(bopts && (bopts.live || bopts.hand) && matchState && !matchState.over) && !eng28FightDark(); }catch(e){ return false; } }
function pips3Ghost(bopts){ try{ const lv = bopts && bopts.live; if(!lv || lv.uid == null || reducedMotion()) return false; return !!currentCardByUidSafe(lv.uid); }catch(e){ return false; } }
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
function ui14NoteArrivalSpawns(events){
  const per = {};
  (events || []).forEach(ev=>{
    if(musterFromHand(ev)) return;
    if(!ev || ev.type !== 'spawn' || ev.cause !== 'triggerSpawn' || ev.nearUid == null) return;
    (ev.uids || []).forEach(u=>{ if(u == null) return; const key = String(u), cur = pendingEntranceOrigins.get(key);
      if(ev.kind === 'brood'){ const k = per[ev.nearUid] = (per[ev.nearUid] == null ? 0 : per[ev.nearUid] + 1); pendingEntranceOrigins.set(key, {kind: 'brood', lazyFrom: ev.nearUid, rotate: 0, n: k}); }
      else if(!cur || (ev.kind === 'bulwark' && cur.kind !== 'rise')) pendingEntranceOrigins.set(key, {kind: ev.kind === 'bulwark' ? 'rise' : 'spawn'  , lazyFrom: ev.nearUid, rotate: Math.random()*16 - 8}); });
  });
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
function ux8TriggerLevels(){ return ensureGroup("admin").then(()=> ux8TriggerLevels.apply(this, arguments)); }
function edit1DefaultLv(c){ return Math.min(11, Math.max(1, cardBaseLevel(c || editingCard) + 1)); }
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
function viewerHandPid(m){ return (m && m.mode==='liveRanked') ? (m.liveMySeat||1) : activePlayerId(m); }
function currencyShown(k){ if(k === 'blossoms') return blossomsShown();   return !(k === 'kroon' && KROONI_RETIRED && !(typeof adminModeEnabled !== 'undefined' && adminModeEnabled)); }
function achievementContext(){
  const s = loadMatchStats();
  const progress = ensureTutorialMarkersComplete(loadConquestProgress());
  const tutorialIds = CONQUEST_MAPS.flatMap(m=> m.nodes.filter(n=>n.kind==='tutorial').map(n=> conquestNodeId(m.id, n.key)));
  const clearedNodes = progress.completed.filter(id=> !tutorialIds.includes(id)).length;
  const mapsFullyCleared = CONQUEST_MAPS.filter(m=> m.nodes.some(n=> n.kind!=='tutorial') && m.nodes.filter(n=>n.kind!=='tutorial').every(n=> progress.completed.includes(conquestNodeId(m.id, n.key)))).length;
  const defs = getCardDefs();
  const ownedCards = ownedCardIds(defs).size;
  const leveledCards = Object.keys(myCardLevels).filter(id=> defs[id] && !defs[id].test && forgeLevelled(id)).length;
  return {
    wins: s.wins, bestWinStreak: s.bestWinStreak,
    ownedCards, leveledCards,
    forgeOpen: featureUnlockedSafe('forge'),
    clearedNodes, mapsFullyCleared,
    raidBossesUnlocked: progress.raidUnlocked.length,
    roadDone: conquestNodeBeaten(progress, 'm11', '20-10') ? 1 : 0,
    eyeDone: conquestNodeBeaten(progress, 'me', '20-A-4') ? 1 : 0,
    worldBoss: conquestNodeBeaten(progress, 'mx', '20-B-4') ? 1 : 0,
  };
}
function achievementRewardChipsHTML(reward, achvId){
  return Object.keys(reward).map(kind=>{
    const meta = CURRENCY_META[kind]; if(!meta) return '';
    return `<span class="hud-pill forge-cur-${kind}">${meta.glyph} +${reward[kind]}</span>`;
  }).join('') + cos2AchvChipsHTML(achvId);
}
function achievementFactionCards(achvId){ try{ return (FACTION_REWARD_TRACK.achievements || {})[achvId] | 0; }catch(e){ return 0; } }
function ui36AchvCards(){ try{ const o = JSON.parse(localStorage.getItem(UI36_CARDS_KEY) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; }catch(e){ return {}; } }
function cloudPendingNow(){ if(cloudAuthBusy > 0 && Date.now() - cloudAuthBusyAt > 30000) cloudAuthBusy = 0; return cloudAuthBusy > 0 || !!cloudIdentityJob; }
function ui12CloudLoading(){ return cloudPendingNow() || (ui12ExpectCloud && !ui12CloudInitDone && Date.now() - ui12LoadT0 < 30000); }
function cloudOwnProfile(drop){
  if(drop){ cloudOwnProfileRead = null; return null; }
  const uid = cloudUserId, c = cloudOwnProfileRead;
  if(c && c.uid === uid && Date.now() - c.at < 15000) return c.p;
  const forget = ()=>{ if(cloudOwnProfileRead && cloudOwnProfileRead.p === p) cloudOwnProfileRead = null; };
  const p = sbClient.from('profiles').select('*').eq('id', uid).maybeSingle().then(r=>{ if(!r || r.error) forget(); return r; }, e=>{ forget(); throw e; });
  cloudOwnProfileRead = {uid, at: Date.now(), p};
  return p;
}
function applySessionIdentity(user){
  if(cloudIdentityJob && cloudIdentityJobUid === user.id) return cloudIdentityJob;
  cloudIdentityJobUid = user.id;
  const job = applySessionIdentityInner(user).catch(e=>{ console.warn('[Bramblewood] cloud load failed', e && e.message || e); })
    .finally(()=>{ if(cloudIdentityJob === job){ cloudIdentityJob = null; cloudIdentityJobUid = null; } cloudPendingChanged(); });
  cloudIdentityJob = job; cloudPendingChanged();
  return job;
}
function walletSaved(text){ walletTab = text || walletTab; const v = walletAny(); if(v) walletPut(Object.assign({}, v, {t: text})); }
async function walletWrite(row){
  const uid = row.profile_id, T = ()=> sbClient.from('player_currencies'); let asked = false;
  try{ if(navigator.onLine === false) return {error: {message: 'offline'}}; }catch(e){}
  for(let n = 0; n < 60; n++){
    let rec = walletRec(uid);
    if(rec && rec.s.length && !asked){ asked = true;
      const q = await walletAsk(uid); if(q.error || uid !== cloudUserId) return q; if(!q.data){ walletPut(null); continue; }
      const stays = await walletSettle(q.data, uid); if(stays !== true) return {error: stays === null ? {message: 'no answer'} : null}; rec = walletRec(uid); }
    const want = Object.assign({}, row), at = new Date().toISOString().replace('Z', String(100 + Math.floor(Math.random() * 900)).slice(0, 2) + (1 + Math.floor(Math.random() * 9)) + 'Z'); delete want.profile_id;
    const w = rec ? walletStep(want, rec) : want;
    if(rec && !rec.s.length && walletSame(w, rec.b)) return {error: null};
    if(rec) walletPut(Object.assign({}, rec, {s: rec.s.concat({at, w: walletRow(w)}).slice(-60)}));
    const out = Object.assign({profile_id: uid}, w, {updated_at: at}), seed = !rec && typeof fix3SignupPending === 'function' && fix3SignupPending(uid);
    const r = await (rec ? T().update(out).eq('profile_id', uid).eq('updated_at', rec.at) : T().upsert(out, seed ? {} : {ignoreDuplicates: true})).select('updated_at');
    if(uid !== cloudUserId) return {error: null};
    const now = walletRec(uid) || rec;
    if(r && r.error){
      if(r.error.code && rec) walletPut(Object.assign({}, now, {s: rec.s}, /^(22|23|P0)/.test(r.error.code) ? {no: 1} : {})); return r; }
    if(r && r.data && r.data.length){ walletSeenAt = Date.now(); walletPut({uid, at, b: Object.assign({}, rec ? rec.b : {}, walletRow(w)), s: [], g: now && rec ? walletLeft(now.g, rec.b, w) : null, t: now ? now.t : walletTab}); if(w === want) return {error: null}; continue; }
    const q = await walletAsk(uid); if(q.error || uid !== cloudUserId) return q;
    if(!q.data){ walletPut(null); continue; }
    if(!await walletSettle(q.data, uid)) return {error: null};
  }
  return {error: null};
}
function cloudPushCardLevels(now){
  if(!sbClient || !isSignedIn() || !cloudSyncSettled()) return;
  if(!now && typeof net1Serial === 'function') return net1Serial('cards', ()=> cloudPushCardLevels(true));
  const ids = new Set(Array.from(myUnlockedCardIds||[]));
  Object.keys(myCardLevels).forEach(id=>{ if(myCardLevels[id]>0) ids.add(id); });
  if(!ids.size) return;
  const withCopies = cloudCopiesColumn !== false && copyModelReady;
  const sent = typeof net1CardSent === 'function' ? net1CardSent() : null;
  const pending = ()=>{ const rows = Array.from(ids).map(id=> Object.assign({ profile_id: cloudUserId, card_id: id, level: myCardLevels[id]||0 }, withCopies ? {copies: cloudCopiesOf(id)} : {}));
    return sent ? rows.filter(r=> sent.get(r.card_id) !== net1CardRowKey(r)) : rows; };
  let send = pending();
  if(!send.length) return Promise.resolve();
  const CHUNK = 100;
  const part = i=>{ const rows = send.slice(i, i + CHUNK); if(!rows.length) return;
    return sbClient.from('player_card_unlocks').upsert(rows).then(r=>{ const error = r && r.error;
      if(!error){ if(sent) rows.forEach(x=> sent.set(x.card_id, net1CardRowKey(x))); if(typeof sync2BaseHold === 'function') sync2BaseHold(rows); return part(i + CHUNK); }
      if(withCopies && cloudCopiesColumnMissing(error)){ cloudCopiesColumn = false; return cloudPushCardLevels(true); } }, ()=>{}); };
  if(withCopies && typeof sync2BeforePush === 'function'){ const read = new Set(send.map(r=> r.card_id));
    return sync2BeforePush(Array.from(read)).then(ok=>{ if(!ok) return; send = pending().filter(r=> read.has(r.card_id)); return part(0); }, ()=>{}); }
  return part(0);
}
function net1CardSent(){ if(!net1CardSentMap || net1CardSentUid !== cloudUserId){ net1CardSentMap = new Map(); net1CardSentUid = cloudUserId; } return net1CardSentMap; }
function cloudCopiesColumnMissing(error){ return !!error && (/copies/i.test(error.message || '') || error.code === 'PGRST204' || error.code === '42703'); }
function deckToRow(d, uid, cols){
  const row = {id: d.id, profile_id: uid, name: String(d.name || 'Deck').slice(0, 40), character_id: d.characterId || null, leader_id: d.leaderId || null,
    counts: d.counts || {}, updated_at: new Date(Number(d.updatedAt) || Date.now()).toISOString()};
  if(cols && cols.looks === false && d.looks && Object.keys(d.looks).length) row.counts = Object.assign({}, row.counts, {[DECK_META_KEY]: {looks: d.looks}});
  if(cols && cols.looks !== false) row.looks = d.looks || null;
  if(cols && cols.deleted_at !== false) row.deleted_at = null;
  return row;
}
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
function loadRatingLocal(){
  try{ const raw = localStorage.getItem('bramblewood_arena_rating'); if(raw) return Number(raw)||RANK_MEAN; }catch(e){}
  return RANK_MEAN;
}
function saveCurrencies(skipCloudPush){ let t = null; try{ const s = JSON.stringify(myCurrencies); localStorage.setItem('bramblewood_arena_currencies', s); t = s; }catch(e){}
  try{ if(typeof cheat2OnWalletSave === 'function') cheat2OnWalletSave(myCurrencies, t, !!skipCloudPush); }catch(e){}
  walletSaved(t);
  if(!skipCloudPush) cloudPushCurrencies(); }
function energyClears(){ try{ return (loadConquestProgress().completed||[]).filter(id=> !/:tutorial2?$/.test(id)).length; }catch(e){ return 0; } }
function energyUpgradesReady(){ return Math.max(0, energyMarksEarned() - energyUpgradesBought()); }
function ui17InfiniteEnergy(){ try{ return ui17InfEnergyStored() && adminModeEnabled === true && adminAllowed(); }catch(e){ return false; } }
function useEnergyCapsule(){ if(energyCapsules() < 1) return false; addEnergyCapsules(-1); const st = settleEnergy(); st.current += ENERGY_CAPSULE_AMOUNT; saveEnergyState(st); return true; }
function closeEnergyPanel(){ const p = document.getElementById('energyPanel'); if(p) p.remove(); document.removeEventListener('pointerdown', closeEnergyPanelOutside, true); }
function prestigeUpCard(defId){
  const tier = nextPrestigeTier(defId);
  if(!tier || getCardLevel(defId)<10 || !canAffordPrestige(defId)) return false;
  myCurrencies.dust -= tier.cost.dust; myCurrencies.gold -= tier.cost.gold; saveCurrencies();
  myCardPrestige[defId] = getCardPrestige(defId)+1; saveCardPrestige();
  return true;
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
function ensureCopyModel(){
  if(copyModelReady) return true;
  let v = 0; try{ v = +localStorage.getItem(COPY_MODEL_KEY) || 0; }catch(e){}
  if(v >= COPY_MODEL_VERSION){ copyModelReady = true; copyModelSyncAll(); return true; }
  const credit = myForgeCredit, decks = [].concat(myDecks || [], [{counts: myDeckCounts}]);
  const need = {}; decks.forEach(d=> Object.entries((d && d.counts) || {}).forEach(([id, n])=>{ need[id] = Math.max(need[id] || 0, n | 0); }));
  let note = 0;
  const ids = new Set(Object.keys(myCardCopies || {}).concat(Object.keys(need).filter(id=> isBaseSourceCard(id) && ((myCardCopies[id] || []).length || getCardLevel(id) > copyBaseLevelOf(id)))));
  ids.forEach(id=>{
    if(id === HERO_ID) return;
    const a = myCardCopies[id] = (myCardCopies[id] || []).map(c=> (c && typeof c === 'object') ? c : {foil:false});
    const b = copyBaseLevelOf(id);
    if(isBaseSourceCard(id)) while(a.length < (need[id] || 0)) a.push({foil:false, m:1});
    if(!a.length) return;
    let dust = 0, gold = 0; a.forEach(c=>{ const cr = copyCreditOf(c); dust += cr.dust; gold += cr.gold; delete c.cr; });
    if(dust || gold){ const o = credit[id] || {}; credit[id] = {dust: (o.dust | 0) + dust, gold: (o.gold | 0) + gold}; }
    if(v === 1){ a.forEach(c=>{ if(!c.uid) c.uid = newCopyUid(); if(!Number.isFinite(c.level)) c.level = b; }); return; }
    let L = getCardLevel(id);
    if(v === 2){ const lv = a.filter(c=> Number.isFinite(c.level)).map(c=> copyLevel(id, c)); if(lv.length) L = Math.max(Math.max(...lv), Number(myCardLevels[id]) || 0); }
    L = Math.max(0, Math.min(LIMIT_BREAK_LEVEL, L));
    a.forEach(c=>{ if(!c.uid) c.uid = newCopyUid(); c.level = L; delete c.free; if(L < b) c.hatch = 1; else if(L > 0) delete c.hatch; });
    const best = a[bestCopyIdx(id)]; a.forEach(c=>{ if(c !== best && c.level > b) c.free = c.level; });
    if(a.length > 1 && L > b) note++;
    if(L > 0 && (myCardLevels[id] | 0) < L) myCardLevels[id] = L;
  });
  copyModelReady = true;
  copyModelSyncAll(); saveCardCopies(); try{ saveForgeCredit(); }catch(e){} try{ saveCardLevels(true); }catch(e){}
  try{ localStorage.setItem(COPY_MODEL_KEY, String(COPY_MODEL_VERSION)); }catch(e){}
  if(note){ try{ if(!localStorage.getItem(COPY_MODEL_NOTE_KEY)){ localStorage.setItem(COPY_MODEL_NOTE_KEY, '1'); setTimeout(()=>{ try{ showToast(TX('toast.rw3-copy-levels'), 'ok'); }catch(e){} }, 5000); } }catch(e){} }
  return true;
}
function materializeCopies(id, n){
  const a = myCardCopies[id] = myCardCopies[id] || []; if(a.length >= n) return false;
  while(a.length < n) a.push({foil:false, m:1, uid: newCopyUid(), level: copyBaseLevelOf(id)});
  copyModelSync(id); saveCardCopies(); return true;
}
function levelUpMats(currentLevel, defId){
  const k = levelCostTierMult(defId), to = (currentLevel||0) + 1, out = {};
  if(k >= LEVEL_COST_MULT.epic && to >= 7) out['tempering-stone'] = 1;
  if(k >= LEVEL_COST_MULT.mythic && to === 10) out['dragon-scale'] = 1;
  return out;
}
function applyForgeTierEdits(ed){
  ed = ed || {};
  FORGE_TIERS.forEach((t, i)=>{ const d = FORGE_TIERS_DEFAULT[i], e = ed[t.tier] || {}; if(!d.cost) return; const num = (v, dv)=> (v != null && v !== '' && isFinite(+v)) ? Math.max(0, Math.round(+v)) : dv;
    t.cost = {gold: num(e.gold, d.cost.gold), dust: num(e.dust, d.cost.dust)}; t.strange = num(e.strange, d.strange || 0); t.map = num(e.map, d.map); });
}
function rollPackCastle(){
  if(Math.random() >= 0.03) return null;
  const pr = loadConquestProgress(), pool = Object.values(CHARACTER_DEFS).filter(ch=>{ if(!ch || !ch.drop) return false; const m = CONQUEST_MAPS.find(x=> x.id === ch.drop.map); return m && isMapUnlocked(m, pr); });
  if(!pool.length) return null; const pick = pool[Math.floor(Math.random() * pool.length)];
  return {id: pick.id, kind: grantDropCastle(pick.id)};
}
function brambleUsage(){
  const use = new Map(), add = (id, k)=>{ if(!id) return; if(!use.has(id)) use.set(id, new Set()); use.get(id).add(k); };
  try{ CONQUEST_MAPS.forEach(m=> (m.nodes || []).forEach(n=>{ const kind = baseKind(n.kind || 'skirmish'); if(kind === 'tutorial') return;
    let id = null; try{ id = nodeCastleId(n); }catch(e){ id = n.characterId || null; }
    add(id || 'castle', (m.tower || m.endless) ? 'tower' : (kind === 'boss' || kind === 'finalboss') ? 'boss' : 'skirmish'); })); }catch(e){}
  return use;
}
function brambleCardHTML(e){
  const ch = e.ch, isRaid = (e.origins || []).includes('raid'), raidDesc = isRaid ? `${raidBrambleAbsHTML(raidBrambleAbilityLines(e.attacks))}<div class="desc">${escapeHtml(TX('ui.ux2-raid-hp', {hp: ch.health, parts: e.parts.join(', ')}))}</div>` : '';
  const tags = (e.origins || []).filter(k=> k !== 'player').map(k=> { const o = BRAMBLE_ORIGINS.find(x=> x.key === k); return o ? `<span class="ux2-br-tag" title="${escapeAttr(o.label())}">${o.icon}</span>` : ''; }).join('');
  return `<div class="char-card bramble-codex-card ${e.owned ? 'is-owned' : ''}" data-brid="${escapeAttr(ch.id)}">
    ${e.owned ? `<span class="ux2-br-owned" title="${escapeAttr(TX('ui.ux2-own-yes'))}">✓</span>` : ''}${tags ? `<span class="ux2-br-tags">${tags}</span>` : ''}
    ${cardTileHTML(ch, {isCastle:true, magnetic:true, extraClass:'castle-picker-tile'})}
    ${isRaid ? raidDesc : `<div class="desc">${characterDescHTML(ch)}</div>`}</div>`;
}
function loadMyDecks(){
  try{
    const raw = localStorage.getItem('bramblewood_arena_decks');
    if(raw){
      const parsed = JSON.parse(raw);
      if(Array.isArray(parsed) && parsed.length) return parsed;
    }
  }catch(e){}
  return null;
}
function loadActiveDeckId(){ try{ return localStorage.getItem('bramblewood_arena_active_deck') || null; }catch(e){ return null; } }
function setMainDeck(id){ if(!myDecks.find(d=> d.id===id)) return; mainDeckId = id; try{ localStorage.setItem('bramblewood_arena_main_deck', id); }catch(e){} }
function heroNextRarity(L){ const n = HERO_RARITY_STEPS.find(([at])=> at > L); return n ? {level:n[0], rarity:n[1]} : null; }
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
function encodeDeckCode(d){
  const payload = { n: (d.name||'Deck').slice(0,40), c: d.characterId||'castle', l: d.leaderId||null, d: Object.assign({}, d.counts||{}) };
  return DECK_CODE_PREFIX + b64EncodeUnicode(JSON.stringify(payload));
}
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
function liveRowToGhost(mode, r){
  const base = {owner: r.owner_id, name: r.display_name || 'Player', avatar: r.avatar || null, stage: r.stage, at: Date.parse(r.recorded_at)||0, source:'player'};
  return mode==='pvp' ? Object.assign(base, {deck: (r.payload||{}).deck || {}, rating: (r.payload||{}).rating, deckLevel: (r.payload||{}).deckLevel, format: (r.payload||{}).format || undefined  }) : Object.assign({}, r.payload||{}, base);
}
function pzRegisterSave(){ const Z = typeof BramblewoodPuzzle !== 'undefined' ? BramblewoodPuzzle : null; if(Z && !PROGRESS_KEYS.includes(Z.KEY)){ PROGRESS_KEYS.push(Z.KEY); PROGRESS_MERGE_KEYS[Z.KEY] = Z.merge; } }
function progressPullDecision(o){
  if(!o.hasRow) return 'push';
  if(o.shrinkOk) return 'push';
  if(o.cloudScore > o.localScore) return 'pull';
  if(o.localScore > o.cloudScore) return 'push';
  return o.cloudAt > o.localAt ? 'pull' : 'push';
}
function sf1Prints(d){ const k = {}; PROGRESS_KEYS.forEach(n=>{ k[n] = typeof d[n] === 'string' ? sf1Print(d[n]) : ''; }); return k; }
function progressReload(){
  try{ myHero = loadHero(); }catch(e){}
  try{ myDiscoveredCardIds = new Set(JSON.parse(localStorage.getItem(DISCOVERED_KEY)||'[]')); }catch(e){}
  mySeenCardIds = null;
  try{ reloadCardSockets(); myMateria = JSON.parse(localStorage.getItem('bramblewood_materia_v1')||'null'); invalidateCardDefs(); }catch(e){}
  try{ codexReloadSticky(); }catch(e){}
  try{ cos2Boot(); }catch(e){}
} function stackLater(){ if(stackQueued) return; stackQueued = setTimeout(()=>{ stackQueued = 0; stackSync(); }, 60); }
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
function decorShown(mapId, key, fallback){ return decorEditing() || decorRevealed(mapId, key, fallback); }
function rel2FirstMapHint(){
  try{ if(matchState || conquestSelectedMap !== 'm1' || !loadTutorial2Done() || loadDialogueFlags()['rel2_map0_hint']) return;
    if(loadConquestProgress().completed.includes(conquestNodeId('m1', '0-1'))) return;
    setDialogueFlag('rel2_map0_hint', true); setTimeout(()=> showToast(TX('ui.rel2-map0-hint'), 'ok'), 900);
  }catch(e){}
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
function mapCuriositiesHTML(map){
  const flags = loadDialogueFlags();
  const gate = c=> c.after !== undefined ? c.after : firstFightKey(map);
  return MAP_CURIOSITIES.filter(c=> c.map === map.id && decorShown(map.id, '~cur:' + c.key, gate(c))).map(c=>{ const seen = !!flags['seen:' + c.dialogue]; const st = String(flags['cur:' + c.key] || ''), waits = !seen && st[0] === '?' && !curioIf(st.slice(1))  , p = (c.at && c.at[st - 1]) || decorPos(map.id, '~cur:' + c.key, {x:c.x, y:c.y});
    const gated = !decorRevealed(map.id, '~cur:' + c.key, gate(c));
    return `<button type="button" class="map-curio ${seen ? 'is-done' : waits ? '' : 'is-new'} ${gated ? 'is-gated' : ''}" data-curio="${c.key}" data-lkey="~cur:${c.key}" style="left:${p.x}%; top:${p.y}%;" title="${escapeAttr(c.name + decorGateNote(map, '~cur:' + c.key, gate(c)))}" aria-label="${escapeAttr(c.name)}"><span class="mcu-ico" aria-hidden="true">${waySpriteHTML(curioArt(c), c.icon)}</span>${seen || waits ? '' : '<span class="map-spot-new">!</span>'}</button>`; }).join('');
}
function fmtCountdown(ms){ const m = Math.max(0, Math.round(ms/60000)), h = Math.floor(m/60); return h ? `${h}h ${m%60}m` : `${m}m`; }
function wireWanderingMerchantShop(root){
  const b = root.querySelector('[data-wander-buy]');
  if(b) b.addEventListener('click', ()=> requireSignIn('to buy packs', ()=> buyPack(b.dataset.wanderBuy, b, 1, {wanderer:true})));
  clearInterval(wireWanderingMerchantShop._t);
  wireWanderingMerchantShop._t = setInterval(()=>{
    const t = document.querySelector('[data-wander-timer]');
    if(!t || currentTab !== 'shop'){ clearInterval(wireWanderingMerchantShop._t); return; }
    t.textContent = 'leaves in ' + fmtCountdown(msToLocalMidnight());
  }, 30000);
}
function shieldMapOf(node){ let no = fightMapNumber(node);   const m = node && node.floor > 1 ? mapOfNode(node) : null; if(m && m.endless && !m.tower) no += (node.floor - 1) * ENDLESS_FLOOR_CURVE.floorMaps; return no; }
function skirmishTargetBand(mapId, node){
  const rc = roadCurveTarget(mapId, node); if(rc) return Object.assign({curve: true}, rc);
  const t = skirmishTargetWinRate(mapId, node); return {t, lo: Math.max(0, t - .12), hi: Math.min(1, t + .12), role: baseKind(node.kind) || 'skirmish', curve: false};
}
function wetMap(mid){ const b = MAP_BIOME_OF[mid] || (()=>{ const m = CONQUEST_MAPS.find(x=> x.id === mid); return m && m.parent ? MAP_BIOME_OF[m.parent] : null; })(); return b === 'beach' || b === 'water' || b === 'reef'; }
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
function simulateSkirmishVsMyDeck(){ return ensureGroup("admin").then(()=> simulateSkirmishVsMyDeck.apply(this, arguments)); }
function referencePlayerLevel(mapNo){
  const n = Math.max(0, Math.floor(Number(mapNo) || 0)), C = ROAD_LEVEL_CURVE;
  if(n < C.playerForgeMap) return 0;
  let L = C.playerForgeLevel + Math.max(0, n - C.playerRiseFrom) * C.playerRisePerMap;
  for(let i = 0; i < 12 && L > 1; i++){ const mx = levelMix(L); if(levelGateMap(mx.hi) <= n) break; L = mx.frac ? mx.lo : mx.lo - 1; }
  return Math.min(10, Math.round(L * 100) / 100);
}
function referenceBaseDefs(){ const out = Object.assign({}, CARD_DEFS_BASELINE, liveCards); if(typeof liveDeletes !== 'undefined' && liveDeletes) Object.keys(liveDeletes).forEach(id=>{ delete out[id]; }); return out; }
function artReviewOf(d){ const r = d && d.artReview; return r && r.status === 'rejected' && (!r.art || r.art === artSig(d.art)) ? r : null; }
function openDeckBuilderPopup(){ return ensureGroup("admin").then(()=> openDeckBuilderPopup.apply(this, arguments)); }
function mapPoolIds(mapId){ return [...new Set(mapPoolTiers(mapId).flatMap(t=> t.ids))]; }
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
  const close = ()=>{ overlay.hidden = true; overlay.innerHTML = ''; if(questsKeyHandler){ document.removeEventListener('keydown', questsKeyHandler); questsKeyHandler = null; } if(villageOn()) currentTab === 'home' ? renderHome() : villageLamps();   };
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
function towerTargetBR(f){ return TOWER_BR_START + TOWER_BR_STEP * (f - 1); }
function applyAmbushNode(){
  const st = ambushState(), map = ambushMap(); if(!st.triggered || !map || map.nodes.some(n=> n.key === 'ambush')) return;
  const foe = st.foe || ambushFoe(), hb = foe === 'hummingbirds';
  const fixed = AMBUSH_DECKS[hb ? 'hummingbirds' : 'otters'];
  map.nodes.push(Object.assign({key:'ambush', kind:'elite', name: hb ? 'Sunfeather Ambush' : 'Rivergate Ambush', icon: hb ? '🐦' : '🦦', deck: fixed ? Object.assign({}, fixed) : (st.deck || ambushDeck(foe)), hqHp:24,
    flavor: hb ? 'A Sunfeather war-band drops out of the canopy, blades already drawn.' : 'A Rivergate shield-line rises out of the shallows, right across your path.',
    rewardTokens:['factionGrowth'], rewards:{first:{gold:160, dust:195}}  , requires: [], floating: true, ambush:true, optional: true, fixedPos: st.pos || null, faction: foe}, AMBUSH_HARD[hb ? 'hummingbirds' : 'otters'] || {}));
}
function hiddenJustRevealed(key){ const st = hiddenState(); return !!st.found[key] && !st.popped[key]; }
function jumperState(){ try{ const s = JSON.parse(localStorage.getItem(JUMPER_KEY) || '{}') || {}; s.arrived = s.arrived || {}; return s; }catch(e){ return {arrived:{}}; } }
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
function mfxGeo(canvas){
  const layout = document.getElementById('conquestLayout'); if(!layout || !canvas || !canvas.isConnected) return null;
  const L = layout.getBoundingClientRect(), C = canvas.getBoundingClientRect(); if(!(L.width > 0) || !(C.width > 0)) return null;
  const s = Math.max(L.width / 256, L.height / 144), dw = 256 * s, dh = 144 * s, ox = L.left + (L.width - dw) / 2, oy = L.top + (L.height - dh) / 2;
  return {L, C, s, dw, dh, ax: ox - C.left, ay: oy - C.top, lx: L.left - C.left, ly: L.top - C.top,
    key: [L.left, L.top, L.width, L.height, C.left, C.top, C.width, C.height].map(v=> Math.round(v)).join(',')};
}
function mapDecorHTML(mapId){
  const items = MAP_DECOR[mapId];
  if(!items || !items.length) return '';
  return items.map(d=>{
    const style = `left:${d.x}%; top:${d.y}%;`;
    if(d.type==='pond'){
      return `<div class="map-decor map-decor-pond" style="${style} width:${d.w}%; height:${d.h}%;"></div>`;
    }
    return `<span class="map-decor map-decor-emoji" style="${style} font-size:${d.size||14}px; ${d.rot?`transform:translate(-50%,-50%) rotate(${d.rot}deg);`:''}">${d.emoji}</span>`;
  }).join('');
}
function mapStageClass(id){ const art = MAP_ART_ALIAS[id]; return `conquest-layout map-theme-${id}${art ? ' map-theme-' + art : ''}${MAP_ART_IDS.has(art || id) ? ' has-map-art' : ''}`; }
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
function proLinkFor(key){ try{ return (BW.packed ? BW_SITE : location.origin + location.pathname) + '#pro=' + encodeURIComponent(key); }catch(e){ return '#pro=' + key; } }
function mapRoadGeom(map, positions, j, i){
  const A = positions[j], B = positions[i], dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1;
  const blocked = positions.some((P, k)=>{ if(k===i || k===j || (map.nodes[k] && map.nodes[k].ambush)) return false; const t = ((P.x-A.x)*dx + (P.y-A.y)*dy) / (L*L); if(t < 0.08 || t > 0.92) return false; return Math.abs((P.x-A.x)*dy - (P.y-A.y)*dx) / L < 4.5; });
  if(!blocked) return {blocked: false, cx: (A.x+B.x)/2, cy: (A.y+B.y)/2};
  const nx = -dy / L, ny = dx / L, bow = Math.min(18, 6 + L*0.18);
  return {blocked: true, cx: (A.x+B.x)/2 + nx*bow*(ny > 0 ? -1 : 1), cy: (A.y+B.y)/2 + ny*bow*(ny > 0 ? -1 : 1)};
}
function mapNodePositionsRaw(map){
  const sec = map.nodes.some(n=> n.secret || n.jumper || n.ambush);
  const auto = sec ? (()=>{ const pp = autoMapNodePositions(Object.assign({}, map, {nodes: map.nodes.filter(n=> !n.secret && !n.jumper && !n.ambush)})); let k = 0; return map.nodes.map(n=> (n.secret || n.jumper || n.ambush) ? (n.fixedPos || {x:50, y:50}) : pp[k++]); })() : autoMapNodePositions(map);
  const base = auto.map((p, i)=> (map.nodes[i] && map.nodes[i].fixedPos) ? map.nodes[i].fixedPos : p);
  const ov = mapLayoutOf(map.id);
  if(!ov) return tutSideCentred(map, base);
  const opening = map.id === 'm1' && !loadTutorial2Done();
  return tutSideCentred(map, map.nodes.map((n,i)=> (!n.ambush && !(opening && n.kind==='tutorial') && ov[n.key] && isFinite(ov[n.key].x) && isFinite(ov[n.key].y)) ? {x:+ov[n.key].x, y:+ov[n.key].y} : base[i]));
}
function dungeonDayIndex(t){ const d = new Date(t || Date.now()); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); }
function saveDungeonTickets(s){ try{ localStorage.setItem(DUNGEON_TICKETS_KEY, JSON.stringify(s)); }catch(e){} }
function dungeonTicketsLeft(){ return loadDungeonTickets().n; }
function pl2CoopPaneOn(){ try{ return pl2ArenaPane === 'coop' && gdPlayerOpen(); }catch(e){ return false; } }
function gdPlayerOpen(id){ try{ if(!CoopM) return false; if(!id) return gdOpenTypes().length > 0; const d = CoopM.DUNGEONS[id]; if(!d) return false;
  if(dungeonsAdminView()) return true; if(d.preview || !tutorialFullyDone()) return false; return mapsPassed() >= (id === 'hollow' ? GD_OPEN_AFTER_MAP : d.mapNumber == null ? Infinity : d.mapNumber); }catch(e){ return false; } }
function gdMyName(){ return (myProfile && myProfile.name) || TX('ui.ar3-you'); }
function gdFillCpuSeats(start){
  try{ (start && start.seats || []).forEach(x=>{ if(x && x.cpu && !(x.deck && Object.keys(x.deck).length)){ const d = gdFillerDeck(start.seed, x.seat | 0); if(d && Object.keys(d).length){ x.deck = d; x.filler = true; } } }); }catch(e){}
}
function gdWantLocal(){ const c = document.getElementById('gdLocalOpt'); return !(sbClient && isSignedIn()) || !!(c && c.checked); }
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
function gdAutoStep(m){
  const S = GD.s; if(!m || !m.coop || !S || m.over || m.resolving || gdMyDone(m) || Object.keys(S.pending).length) return;
  const a = CoopM.cpuChoice(m.coop.T, m.coop.seat); if(!a) return;
  if(a.kind === 'play'){ const before = Object.keys(S.pending).length; gdClaimPlay(a.uid, a.slot, null, a.row ? {reserve: a.row} : undefined); if(Object.keys(S.pending).length === before && !gdMyDone(m)) gdClaim({kind: 'pass'}); return; }
  if(a.kind === 'pitch') return gdClaim({kind: 'pitch', uid: a.uid});
  gdClaim({kind: 'pass'});
}
function gdPayLineHTML(){ return `<span class="mp1-gd-pay">💰 ${escapeHtml(TX(gdFullPaysLeft() > 0 ? 'ui.mp1-gd-pay-full' : 'ui.mp1-gd-pay-used'))}</span>`; }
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
function tierNum(n){ return n > 40 ? 3 : n >= 21 ? 2 : 1; }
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
function placeConquestHud(){
  const wrap = document.getElementById('appWrap'), view = document.getElementById('view-play'), layout = document.getElementById('conquestLayout');
  if(!wrap || !view || !layout) return;
  wrap.classList.add('cq-hud');
  const snap = (!matchState && loadTutorialDone()) ? loadResumeSnapshot() : null, main = document.getElementById('conquestMain');
  if(main && !main.querySelector('.cq-rejoin') && snap){
    const name = (snap.conquestNode && snap.conquestNode.name) || RESUME_MODE_LABEL[snap.mode] || 'your fight';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'cq-rejoin'; b.innerHTML = `<span>▶</span> Continue <b>${escapeHtml(name)}</b> <small>round ${snap.round||1}</small>`;
    b.onclick = ()=>{ if(!resumeAbandonedMatchNow()) b.remove(); };
    main.appendChild(b);
  }
  const tabs = view.querySelector('.play-subtabs-row .play-subtabs');
  wrap.classList.toggle('cq-no-tabs', !tabs || tabs.hidden);
  syncSubtabsFade(tabs);
  requestAnimationFrame(()=>{ const pane = document.getElementById('conquestMain') || layout; const t = pane.getBoundingClientRect().top - view.getBoundingClientRect().top; view.style.setProperty('--cq-top', Math.max(0, Math.round(t)) + 'px'); });
}
function starterDeckCardIds(){
  const cfg = (typeof tutorialCfg !== 'undefined' && tutorialCfg) || STARTER_CFG_DEFAULT, out = new Set();
  ['starterShared', 'starterOtters', 'starterHummingbirds', 'starterBoth', 'starterFiller'].forEach(k=> Object.keys(cfg[k] || STARTER_CFG_DEFAULT[k] || {}).forEach(id=> out.add(id)));
  return out;
}
function cardSkillCount(d){ const e = (d && d.effects) || {}; return Object.keys(e).filter(k=> e[k] != null && e[k] !== false && e[k] !== 0 && e[k] !== '').length; }
function loadRaidAttempts(){ try{ return JSON.parse(localStorage.getItem(RAID_ATTEMPTS_KEY)||'[]') || []; }catch(e){ return []; } }
function raidEditScaled(e, d){ try{ return RaidM && RaidM.migrateRaidScale ? RaidM.migrateRaidScale(e, d) : e; }catch(err){ return e; } }
function liveRaidDefs(){ return allRaidDefs().filter(d=> d.live!==false); }
function applyCloudRaidDef(id, r){
  if(r.deleted || !r.data || !r.data.def) delete raidDefEdits[id]; else raidDefEdits[id] = r.data.def;
  try{ localStorage.setItem(RAID_DEFS_KEY, JSON.stringify(raidDefEdits)); }catch(e){}
  try{ if(playSubTab==='raid' && document.getElementById('playSubBody') && !matchState) renderRaidSubTab(document.getElementById('playSubBody')); }catch(e){}
}
function saveRaidPartAttempts(l){ try{ localStorage.setItem(RAID_PART_ATTEMPTS_KEY, JSON.stringify(l.slice(-500))); }catch(e){} }
function raidStageOpts(extra){ return Object.assign({fieldRules: raidStageFieldRules, fieldName: raidStageFieldName}, extra || {}); }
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
function raidLowFx(){ return reducedMotion() || !fxAtLeast('low'); }
function raidStrikeBeatMs(){ return Math.max(18, Math.round((raidLowFx() ? 420 : 900) / raidSpeedOf())); }
function raidReplayReserveEnd(m){
  if(!m) return; m.replayReserve = null;
  (m._replayResUids || []).forEach(u=>{ if(m.replayCards) delete m.replayCards[u]; }); m._replayResUids = [];
}
function raidFieldRulesOf(def, part){
  const r = Object.assign({}, (def && def.fieldRules) || {}, (part && part.fieldRules) || {});
  Object.keys(r).forEach(k=>{ if(r[k] === false || r[k] == null) delete r[k]; });
  return r;
}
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
function loadTutorialDone(){ try{ return localStorage.getItem('bramblewood_arena_tutorial_done')==='1'; }catch(e){ return false; } }
function saveFactionChoice(pick){ try{ localStorage.setItem('bramblewood_arena_faction', pick); }catch(e){} }
function loadTutorialStage(){
  try{ const n = parseInt(localStorage.getItem('bramblewood_arena_tutorial_stage')||'1', 10); if(n>=1 && n<=TUTORIAL_STAGE_COUNT) return n; }catch(e){}
  return 1;
}
function basicCardIds(faction){
  const defs = getCardDefs();
  return Object.keys(defs).filter(id => defs[id].basic && (defs[id].basicSet || defs[id].faction)===faction).sort();
}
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
function gladiatorPower(d){ return (d.attack||0) + (d.health||0); }
function fightRewardBegin(m, isFirstClear){
  m.fightFirstClear = !!isFirstClear;
  if(!m.fightSession || !sbClient || !isSignedIn() || fightRewardServerMissing){ m.fightReward = null; return; }
  m.fightReward = {local:{}, settled:false};
  setTimeout(()=>{ try{ fightRewardPayLocal(m); }catch(e){} }, 10000);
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
  invalidateCardDefs(true);
  return out;
}
function expeditionCtx(){ const defs = referenceBaseDefs(), m = expeditionCtx.memo; if(m && m.defs === defs) return m; return (expeditionCtx.memo = {defs, road: BramblewoodRogue.roadFrom(mainConquestMaps(), mapPoolIds), lv10: id=>{ const b = defs[id]; return b ? statsBeyondLevel(b, Math.max(cardBaseLevel(b), EXP_LEVEL)) : null; }}); }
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
function ui13EditFromGallery(ov, tile){
  if(!tile || !adminModeEnabled) return; const id = tile.dataset.rvId; if(!id) return;
  const box = ov.querySelector('.pk1-mc-modal'), keep = box ? box.scrollTop : 0;
  const order = [...new Set([...ov.querySelectorAll('.rv1-tile[data-rv-id]')].map(t=> t.dataset.rvId))];
  if(order.length > 1) ceNavSet(order, 'mapcards');
  const nav = ceNav;
  ceSavedIds = new Set();
  edOpenCardEditor(id, ov, ()=>{ const seen = [...new Set([id, ...(nav ? [...nav.visited] : []), ...ceSavedIds])]; seen.forEach(v=>{ ov.querySelectorAll('.rv1-tile[data-rv-id]').forEach(t=>{ if(t.dataset.rvId === v) try{ ui13RefreshTile(ov, t); }catch(e){} }); }); try{ ui37Notify(); }catch(e){}   ui32McRefreshSkills(ov);   if(box) box.scrollTop = keep; });
}
function eng35Expand(e){ const L = eng35Lib(); return L && e ? L.expand(e) : e; }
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
function ui43TutorialCards(){ const s = new Set(); try{ const sec = mapPoolSections(mpTopOf('mtut')).find(x=> x.sub === 'mtut12'); ((sec && sec.ids) || []).forEach(id=> s.add(id)); }catch(e){} return [...s]; }
function ui38ConceptChipHTML(c){
  const tip = c.name + '|' + TX('ui.ui38-concept-tip', {animal: c.animal, element: c.element, rarity: c.rarity}) + ' ' + String(c.role || '').replace(/\|/g, '/');
  return `<span class="vis4-mc-card is-chip ui38-concept" role="img" tabindex="0" data-zoom-tip="${escapeAttr(tip)}" aria-label="${escapeAttr(c.name)}">${cardChipHTML({name: c.name, rarity: c.rarity, icon: ' '}, {noDefid: true, extraClass: 'ui38-cchip'})}</span>`;
}
function ui38Css(){
  if(document.getElementById('ui38Css')) return;
  const st = document.createElement('style'); st.id = 'ui38Css';
  st.textContent = '.ui37-src.is-fit{background:#cfe3c8; color:#1d3a17;} .ui37-src.is-concept{background:#2f7f86; color:#fff;}'
    + ' .ui38-min{font-weight:600; opacity:.7; font-size:.8em;} .ui38-cchip .cc-disc{background:repeating-linear-gradient(45deg, rgba(255,255,255,.08) 0 4px, transparent 4px 8px), #3a2e1e; outline:1.5px dashed rgba(255,243,220,.55); outline-offset:-4px;}'
    + ' .ui38-cchip .cc-disc::before{content:"" !important;} .ui37-tile.is-concept{border-style:dashed;}'
    + ' .pk1-mc-modal .ui39-list{margin:0; padding:0; border:0; background:none;}'
    + ' .pk1-mc-overlay .ui39-list .ui37-row{display:flex; flex-wrap:wrap; gap:12px 10px; align-items:flex-start;}'
    + ' .ui37-tile.ui39-tile{display:flex; flex-direction:column; align-items:center; flex-wrap:nowrap; gap:4px; padding:5px 5px 6px; border-radius:12px; width:calc(var(--card-full-w) + 12px); max-width:100%; box-sizing:border-box;}'
    + ' .ui39-tile > .rv1-tile, .ui39-tile > .ui39-ctile{width:var(--card-full-w); max-width:100%;} .ui39-ctile{display:flex; flex-direction:column;} .ui39-ctile .ui39-cc{width:100% !important; height:auto !important; margin:0; border-radius:8px; cursor:help;} .ui39-tile .ui37-pills{justify-content:center;} .ui39-tile .ui37-yn{align-self:center;}'
    + ' .ui39-tile.is-no > .rv1-tile{opacity:.6;} .ui37-tile.ui39-tile.is-no{opacity:1;}'
    + ' .ui39-tile.ui43-no > :first-child{filter:grayscale(1); opacity:.45; transition:filter .15s, opacity .15s;} .ui39-tile.ui43-no:hover > :first-child{opacity:.7;}'
    + ' .ui39-cc{display:flex !important; flex-direction:column; gap:3px; padding:6px 6px 7px; box-sizing:border-box; text-align:left; color:#f6ead2; overflow:hidden; font:600 10px/1.25 system-ui,sans-serif;'
    + ' background:repeating-linear-gradient(45deg, rgba(255,255,255,.05) 0 6px, transparent 6px 12px), #3a2e1e; border:2px dashed rgba(255,243,220,.5); aspect-ratio:auto !important; min-height:calc(var(--card-full-w) * 1.25);}'
    + ' .ui39-cc.rar-uncommon{border-color:#6fbf73;} .ui39-cc.rar-rare{border-color:#5aa0e6;}'
    + ' .ui39-cc-name{font:800 11.5px/1.15 \'Baloo 2\',system-ui,sans-serif; color:#ffe7b0;} .ui39-cc-art{display:flex; align-items:center; justify-content:center; min-height:30px; border-radius:6px; background:rgba(0,0,0,.25); font-size:9px; opacity:.75;}'
    + ' .ui39-cc-line{white-space:nowrap; overflow:hidden; text-overflow:ellipsis;} .ui39-cc-rar{font-weight:800; white-space:normal;} .ui39-cc-animal{text-transform:capitalize;} .ui39-cc-role{opacity:.9; display:-webkit-box; -webkit-line-clamp:5; -webkit-box-orient:vertical; overflow:hidden;}'
    + ' .ui44-after{display:inline-flex; align-items:center; gap:6px; flex-wrap:wrap; max-width:100%; font-weight:700;} .ui44-after select{max-width:100%; min-width:0; font:inherit; padding:3px 6px; border-radius:8px; background:var(--surface-2, #fff8e8); color:inherit; border:1px solid rgba(120,90,50,.45);} .ui44-sel{display:flex; flex-direction:column; gap:2px; max-width:100%; min-width:0;} .ui44-note{margin:0; font-size:.85em;}'
    + ' @media (max-width:560px){ .pk1-mc-modal .rv2-tip{max-width:min(240px, 62vw);} .pk1-mc-modal .rv1-bar .rv2-copy:nth-child(2) .rv2-tip, .pk1-mc-modal #rv3ExportTip{left:auto; right:0;} }';
  document.head.appendChild(st);
}
function ui29PlanNameOf(key){ const l = ui29Lists().find(x=> x.plan === key && !x.adv); return l ? l.name : (((ui29Plan().packs || {})[key] || {}).name || key); }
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
function sbEffectsOf(){ return ensureGroup("admin").then(()=> sbEffectsOf.apply(this, arguments)); }
function cePowerHTML(){ return ensureGroup("admin").then(()=> cePowerHTML.apply(this, arguments)); }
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
function testKitFillerPool(){
  const defs = getCardDefs();
  return Object.keys(defs).filter(id=>{
    const d = defs[id];
    return id!==TESTKIT_CARD_ID && id!==TESTKIT_DUMMY_ID && id!==testKit.sel && !d.token && !d.test && !isHofVariant(d)
      && (d.attack||0)>0 && (d.health||0)>=3 && (d.health||0)<=40;
  });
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
function testKitRequestReset(reason){
  const m = matchState; if(!m || !m.testKit) return;
  testKitSavePrefs();
  if(testKit.busy || m.resolving){ testKit.pendingReset = reason; testKitRefreshStatus(); return; }
  testKitBuildField(reason);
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
  matchDefsOverlay = fxlDefs(sc, false); invalidateCardDefs(true);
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
function deckLooksAll(){
  if(myDeckLooks) return myDeckLooks;
  let o = null; try{ o = JSON.parse(localStorage.getItem(DECK_LOOKS_KEY) || 'null'); }catch(e){}
  if(!o || typeof o !== 'object'){ o = legacyDeckLooks(myDeckCounts); try{ localStorage.setItem(DECK_LOOKS_KEY, JSON.stringify(o)); }catch(e){} }
  myDeckLooks = o; return o;
}
function lookStyle(id, key){ return key === 'shiny' ? `--shiny-hue:${shinyHue(id)}deg;` : ''; }
function terrainObj(biome, tier){
  const b = TERRAIN_BIOMES[biome]; tier = Math.max(0, Math.min(3, tier|0)); if(!b || !tier) return null;
  const st = TERRAIN_TIER_STATS[tier];
  return {biome, tier, name: b.name, icon: b.icon, types: b.types.slice(), atk: st.atk, hp: st.hp, grant: tier >= 2 && b.grant ? Object.assign({}, b.grant) : null, sig: tier >= 2 ? b.sig : null};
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
function ui14PostBattleEditBtns(m){
  if(!m || !m.over || !m.winModalDismissed || !adminModeEnabled) return;
  const defs = getCardDefs();
  document.querySelectorAll('#battlefieldEl .board-card[data-uid]').forEach(bc=>{
    if(bc.querySelector(':scope > .ui14-edit')) return;
    const c = currentCardByUid(Number(bc.getAttribute('data-uid'))), id = c && c.defId; if(!id || !defs[id]) return;
    bc.insertAdjacentHTML('beforeend', `<button type="button" class="ui14-edit" data-ui14-edit="${escapeAttr(id)}" title="${escapeAttr(TX('ui.ed-edit-card-tip'))}" aria-label="${escapeAttr(TX('ui.ed-edit-card'))}">✏️</button>`);
  });
}
function hasAnyMeaningfulAction(m, me){
  const defs = getCardDefs();
  const anyPlayable = me.hand.some(hc=> defs[hc.defId] && canPlayWithOffer(m, me, hc));
  if(anyPlayable) return true;
  if(leaderSummonableNow(m, me)) return true;
  return me.hand.length>0 && !me.discardUsedThisTurn && pitchAllowedIn(m);
}
function reserveRowsOf(m){ try{ return (m && m.engine && m.engine.reserveRows) || 0; }catch(e){ return 0; } }
function heldCardDef(){ const t = document.querySelector('#handStrip .card-tile.dragging, #leaderWidget.dragging'); return t ? getCardDefs()[t.getAttribute('data-defid')] || {} : null; }
function speedUnlockNews(steps){
  let seen = []; try{ seen = JSON.parse(localStorage.getItem(SPEED_ANNOUNCED_KEY) || '[]') || []; }catch(e){ seen = []; }
  const fresh = (steps || []).filter(s=> s > 1 && !seen.includes(s)); if(!fresh.length) return null;
  try{ localStorage.setItem(SPEED_ANNOUNCED_KEY, JSON.stringify([...new Set(seen.concat(fresh))])); }catch(e){}
  return Math.max(...fresh);
}
function speedSteps(){
  let p = {admin: !!adminModeEnabled};
  try{
    const done = (loadConquestProgress().completed || []).filter(id=> !/:tutorial2?$/.test(id));
    const mains = mainConquestMaps();
    const kindOf = id=>{ const [mapId, key] = id.split(':'); const f = findConquestNode(mapId, key); return f && f.node && f.node.kind; };
    p.skirmWon = n=> !!mains[n] && done.some(id=> id.split(':')[0] === mains[n].id && kindOf(id) === 'skirmish');
    p.cleared = n=> !!(mains[n] && conquestMapCleared(mains[n].id));
  }catch(e){}
  return speedStepsFor(p);
}
function ffBtnLabel(mult){ const m = (!mult || mult <= 0) ? 1 : mult, n = m >= 3 ? 3 : m >= 1.5 ? 2 : 1;
  return `<span class="ff-arrows">${(m < 1 ? '▷' : '▶').repeat(n)}</span><span class="ff-n">${m}×</span>`; }
function ffBtnTitle(mult){
  return TX('ui.tip1-speed'); }
function fightPaletteFromCss(bf){
  const cs = getComputedStyle(bf);
  const cols = (String(cs.backgroundImage).match(/rgba?\([^)]*\)|color\(srgb[^)]*\)/g) || []).concat([cs.backgroundColor]).map(_rgbOf)
    .filter(c=> c && c[3] > .5 && c[0] + c[1] + c[2] > 24);
  return cols.length ? [cols[0], cols[cols.length - 1]] : null;
}
function firstPidOf(m, round){ return ((round == null ? m.round : round) % 2 === 0) === !(m.rogue && m.rogue.first === 1) ? 1 : 2; }
function mb2FlipReframe(inner, before, after){
  if(!inner || !before || !after || !(before.pitch > 0) || !(after.pitch > 0)) return;
  if(Math.abs(before.pitch - after.pitch) < 0.5 && Math.abs(before.x - after.x) < 1) return;
  try{ if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return; }catch(e){}
  const s = (before.scale * before.pitch) / after.pitch, dy = (before.top + before.cy) - after.top;
  const target = inner.style.transform;
  inner.style.transition = 'none';
  inner.style.transform = `translateX(${before.x.toFixed(1)}px) translateY(${dy.toFixed(1)}px) scale(${s.toFixed(4)})`;
  void inner.offsetWidth;
  inner.style.transition = `transform ${layoutSec(.3).toFixed(3)}s cubic-bezier(.3,.1,.2,1)`;
  inner.style.transform = target;
  fitBattlefieldZoom._transitionActive = true; panCameraToShowUid._transitionActive = true;
  clearTimeout(mb2FlipReframe._t);
  mb2FlipReframe._t = setTimeout(()=>{ inner.style.transition = ''; fitBattlefieldZoom._transitionActive = false; panCameraToShowUid._transitionActive = false; }, Math.round(layoutSec(.3) * 1000) + 40);
}
function ui2SetRowSpan(m, rowsList, rowEls){
  const n = ui2UnitSpan(rowsList); if(m) m._ui2Span = n;
  (rowEls || []).forEach(el=>{ if(!el) return; const all = el.children.length, f = bfCapped(m) ? bfFramedCols(all) : all, cap = f < all, on = all > n; if(on || cap) el.style.setProperty('--row-n', String(cap ? Math.min(n, bfFramedCols(n + 2)) : n));   else el.style.removeProperty('--row-n'); el.classList.toggle('ui2-span', on); el.classList.toggle('zoom-cap', cap); });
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
function vis4ShieldHit(el){
  if(!el || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  const {r} = vis4ShieldRect(el), rip = vis4ShieldRect(el, 'is-ripple').r;
  gsap.timeline({onComplete:()=> r.remove()}).to(r, {opacity:1, duration:.06}).to(r, {opacity:0, duration:.42, delay:.16, ease:'power1.in'});
  gsap.timeline({onComplete:()=> rip.remove()}).to(rip, {opacity:.9, duration:.05}).to(rip, {scale:1.12, opacity:0, duration:.5, ease:'power2.out'});
  try{ const t = el.querySelector('.card-tile') || el; t.animate([{filter:'brightness(1)'}, {filter:'brightness(1.25)'}, {filter:'brightness(1)'}], {duration:260}); }catch(e){}
}
function ui30TickCls(uid, kind){ const t = uid != null && UI30_TICK[uid + ':' + kind]; return (t && Date.now() - t < 450 && ui30TickOn()) ? ' ui30-tick' : ''; }
function syncUnitLightPools(){
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  try{ markLitFoes(bf); }catch(e){}
  try{ clipLightsToBoard(bf); }catch(e){}
  if(!bf.classList.contains('bf-lantern')){ bf.style.removeProperty('--unit-lights'); return; }
  const r = bf.getBoundingClientRect(); if(!r.width) return;
  const zoom = bf.offsetWidth ? r.width / bf.offsetWidth : 1;
  const pools = [...bf.querySelectorAll('.board-card .unit-light')].map(sp=>{ const card = sp.closest('.board-card'); const t = card && (card.querySelector('.card-tile') || card); if(!t) return '';
    const b = t.getBoundingClientRect(); if(!b.width) return '';
    const x = ((b.left + b.width/2) - r.left) / zoom, y = ((b.top + b.height/2) - r.top) / zoom, k = (sp.classList.contains('ul-leader') || sp.classList.contains('ul-foelit')) ? 'leader' : 'aura';
    const rad = Math.round((k === 'leader' ? 0.85 : 2.05) * b.width / zoom), core = k === 'leader' ? 0.62 : 0.36;
    return `radial-gradient(circle ${rad}px at ${x.toFixed(0)}px ${y.toFixed(0)}px, rgba(0,0,0,${core}) 0, rgba(0,0,0,${(core + 1) / 2}) 45%, #000 100%)`; }).filter(Boolean);
  if(pools.length) bf.style.setProperty('--unit-lights', pools.join(', ')); else bf.style.removeProperty('--unit-lights');
}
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
function boardPosSnapshot(m){
  const out = new Map(); if(!m || !m.players) return out;
  [1,2].forEach(pid=>{ const pl = m.players[pid]; if(!pl || !pl.row) return;
    ['left','center','right'].forEach(lane=> (pl.row[lane]||[]).forEach((c, idx)=>{ if(c && !c.gap && c.uid != null) out.set(String(c.uid), {pid, lane, idx, card:c, hp:c.hp  }); })); });
  return out;
}
function canPlayWithOffer(m, pl, hc){ return m.engine.canPlay(pl, hc.defId, hc.uid) || needsPrayerOffer(m, pl, hc); }
async function eng23AimedBolt(slot){
  const m = matchState; if(!eng23TurnOk(m)) return; const pid = activePlayerId(m);
  recordFightAction(m, {a:'aimedBolt', slot});
  const ev = [], r = m.engine.aimedBolt(m.players, m.sideOf, pid, slot, m.stats, ev); if(!r) return;
  fightSafe(()=>{ ev.forEach(x=>{ try{ pushLog(x); renderVfxForEvent(x); }catch(e){} }); }, 'aimed bolt presentation');
  await eng23AfterAct(m, pid);
}
function fightAnimating(){ try{
  if(window.gsap && gsap.globalTimeline.getChildren(true, true, false).some(t=> t.isActive() && t.repeat() !== -1)) return true;
  return document.getAnimations().some(a=> a.playState === 'running' && isFinite(a.effect && a.effect.getComputedTiming().endTime)); }catch(e){ return false; } }
function dbgPhase(m){ return !m ? '' : m.over ? 'over' : m._upkeep ? 'upkeep' : m.resolving ? 'fight' : m._coachWait ? 'lesson' : m._committing ? 'commit' : 'turn'; }
function battle1CanFinish(m){ return !!(m && !m.over && !m.coop && !m.testKit && !m.fxLib && !['liveRanked', 'pc', 'sandbox', 'tutorial'].includes(m.mode) && !(m.leaderDefId && m.leaderUid == null && !m.caged)
  && [1, 2].every(p=> m.players[p] && !m.players[p].hand.length && !m.players[p].deck.length)); }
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
function pl2StatSnap(rows){
  const out = new Map();
  try{ rows.forEach(row=>{ if(!row) return; row.querySelectorAll('.board-card[data-uid]').forEach(el=>{ const a = el.querySelector('.stats .atk'), h = el.querySelector('.stats .hp');
    out.set(el.getAttribute('data-uid'), {atk: pl2StatNum(a), hp: pl2StatNum(h)}); }); }); }catch(e){}
  return out;
}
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
function deckShuffleVfx(decks, o){
  o = o || {}; let played = false;
  decks.forEach((deck, n)=>{
    if(!deck || !hasGsap()) return;
    const N = o.quiet ? 4 : 6, cards = Array.from({length:N}, (_, i)=>{ const h = document.createElement('div'); h.className = 'shuffle-half'; h.setAttribute('aria-hidden','true'); h.style.zIndex = String(2 + i); deck.appendChild(h); return h; });
    const w = deck.getBoundingClientRect().width || 80, out = o.quiet ? Math.min(22, w * 0.3) : Math.min(34, w * 0.42), fan = o.quiet ? 2 : 4;
    const side = i=> (i % 2 === 0 ? -1 : 1);
    const tl = gsap.timeline({delay:n*0.12, onComplete:()=> cards.forEach(h=> h.remove())});
    tl.to(cards, {x:(i)=> side(i) * (out + Math.floor(i/2) * 2), y:(i)=> -Math.floor(i/2) * 2, rotation:(i)=> side(i) * (fan + Math.floor(i/2)), duration:.26, ease:'power2.out'});
    tl.to(cards, {x:0, y:0, rotation:0, duration:.16, ease:'power2.in', stagger:{each:.07, from:'end'}}, '+=.05');
    tl.to(deck, {y:-2, duration:.07, yoyo:true, repeat:1, ease:'power1.out', clearProps:'y'});
    if(!played){ played = true; try{ SoundKit.riffle(); if(!o.quiet) setTimeout(()=>{ try{ SoundKit.riffle(); }catch(e){} }, 300); }catch(e){} }
  });
}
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
function ui14FumesOn(m){
  if(!m || m.over) return false; if(m._ui14Fumes != null) return m._ui14Fumes;
  let on = false; try{ const cn = m.conquestNode, f = cn && findConquestNode(cn.mapId, cn.nodeId); on = !!(f && f.node && fightRules(cn.mapId, f.node).sulphurFumes); }catch(e){}
  m._ui14Fumes = on; return on;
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
function matchFieldCondRows(m, fr){
  let rows = fieldConditionRows(fr || {}, fr && fr.fieldKinds ? matchFieldKindDefs(m) : null);
  if(m && m.arenaRuleset && !m.conquestNode && !m.raidFieldRules) rows = rows.concat(arenaExtraRows(m.arenaRuleset));
  if(matchFieldUnrevealed(m)) rows = rows.filter(r=> r.key !== 'misty');
  rows.forEach(r=>{ if(r.key === 'misty' && mistHidesMoon(m)){ r.text = MISTY_TEXT + ' ' + MISTY_MOON_TEXT; r.short = MISTY_SHORT + ', no moon'; } });
  rows.forEach(r=>{ if(r.selfish) boonRowWithCount(r, boonCountOfMatch(m)); });
  return rows;
}
function tideMotionPx(k){ return k === 'ebb' ? TIDE_EBB_MOTION : (k === 'flow' || k === 'high') ? TIDE_FLOOD_MOTION : TIDE_MOTION_BASE; }
async function acceptDrawOffer(){
  const m = matchState; if(!m || m.over || m.resolving || !m.drawOffered) return;
  document.querySelectorAll('.draw-offer').forEach(x=> x.remove());
  m.forcedWinner = 0; m.endReason = 'drawOffer';
  await resolveRound();
}
function tutLeaderWaitEl(){ const c = tutLeaderCard(matchState); const b = c && boardCardEl(c.uid); return (b && b.querySelector('.wait-ring, .waitbadge, [class*="wait"]')) || b || null; }
function defaultAvatar(){
  const f = loadFactionChoice();
  return {character: f==='hummingbirds' ? 'hummingbird' : (f==='otters' ? 'otter' : 'mouse'), color:'acorn', title:'newcomer'};
}
function cos2Art(id){ const [cat, slug] = String(id).split(':'), a = COS2_ART[cat], i = a ? a.indexOf(slug) - 1 : -1; if(cat === 'card-back' && COS.item(id)) return cos2GlyphHTML(COS.item(id)); if(i < 0) return '';
  return `<i class="cos2-art" aria-hidden="true" style="background-image:url(art/expedition/${a[0]}.webp);background-size:${100 * (a.length - 1)}% 100%;background-position:${a.length > 2 ? 100 * i / (a.length - 2) : 0}% 0"></i>`; }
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
function p3TileFinish(id){ const d = getCardDefs()[id], own = myCardCopies[id] || []; if(!d) return '';
  const m = copyFinishClass(d, own.find(c=> c && c.foil && c.finish) || own.find(c=> c && c.foil)).match(/\bholo-([a-z]+)/); return m ? m[1] : ''; }
function deckNameFromCounts(counts, rnd){
  const defs = getCardDefs(); const ids = Object.keys(counts||{}).filter(id=> defs[id]).sort((a,b)=> (counts[b]-counts[a]) || ((defs[b].attack||0)+(defs[b].health||0)) - ((defs[a].attack||0)+(defs[a].health||0)));
  const head = ids[0] ? defs[ids[0]].name.split(' ').slice(-1)[0] : 'Grove';
  return `${head} ${VS_DECK_STYLES[Math.floor((rnd||Math.random)()*VS_DECK_STYLES.length)]}`;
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
function nextBattleButtonHTML(m){
  if(m.openedMap && m.winner === 1) return `<button class="btn primary big" id="wlNextMapBtn">${TX('results.next', {name: escapeHtml(CONQUEST_MAPS.find(x=> x.id === m.openedMap).name)}).replace(/\s*⚔️/, '')}</button>`;
  const nb = m.nextBattle; if(!nb || m.winner!==1) return '';
  const e = fightEnergyCost(nb.mapId, nb.node);
  if(m.mode==='tutorial') return '';
  if(isDailyDungeonMap(CONQUEST_MAPS.find(x=> x.id === nb.mapId)) && dungeonTicketsLeft() <= 0) return `<button class="btn primary big is-nokeys" id="wlNextBattleBtn" data-energy-cost="${e||0}" data-no-keys="1" aria-disabled="true" title="${escapeAttr(dungeonNoKeysText())}">${TX('results.next', {name: escapeHtml(nb.node.name)})}</button>`;
  return `<button class="btn primary big" id="wlNextBattleBtn" data-energy-cost="${e||0}" ${currentEnergy() < (e||0) ? 'aria-disabled="true"' : ''} title="${escapeAttr(nb.node.name + (currentEnergy() < (e||0) ? ` ${TX('results.needs-you-have', {e, currentEnergy: currentEnergy()})}` : ''))}">${TX('results.next', {name: escapeHtml(nb.node.name)})}</button>`;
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
function hqTileEl(side){ return document.querySelector(`[data-hq="${side}"]`); }
function hqHitTier(dmg){ const d = Number(dmg)||0; return d < 5 ? 1 : d < 10 ? 2 : d < 20 ? 3 : 4; }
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
function fx9CamHost(cam, h, r){
  try{ Object.assign(h.style, {position:'absolute', left:'0px', top:'0px', transformOrigin:'0 0'}); cam.appendChild(h);
    const o = h.getBoundingClientRect(), e = o.width / r.width; if(!(e > .05 && e < 20)){ h.remove(); return false; }
    Object.assign(h.style, {left:((r.left - o.left) / e).toFixed(1) + 'px', top:((r.top - o.top) / e).toFixed(1) + 'px', scale:(1 / e).toFixed(4)}); h.classList.add('fx9-cam'); return true;
  }catch(e){ try{ h.remove(); }catch(_){} return false; }
}
function ui53PlatesOn(){ if(!UI53_Q) UI53_Q = setTimeout(()=>{ UI53_Q = 0; const row = document.getElementById('battlefieldInner'); if(!row || row === UI53_ROW) return; UI53_ROW = row;
  if(!UI53_MO) UI53_MO = new MutationObserver(l=>{ for(const r of l) ui53Plate(r.target); }); UI53_MO.disconnect(); UI53_MO.observe(row, {subtree: true, attributes: true, attributeFilter: ['style']}); row.querySelectorAll('.has-guard .card-tile').forEach(ui53Plate); }, 0); }
function washSplashVfx(el){
  if(!el || reducedMotion() || !fxAtLeast('low')) return;
  const r = el.getBoundingClientRect(), g = document.createElement('div');
  g.className = 'lava-geyser is-water is-splash'; g.setAttribute('aria-hidden', 'true');
  g.style.left = (r.left + r.width / 2) + 'px'; g.style.top = (r.bottom - 8) + 'px'; g.style.setProperty('--h', Math.round(r.height * .35) + 'px');
  g.innerHTML = '<i class="lg-col"></i>' + Array.from({length: 10}, (_, k)=> `<b style="--x:${Math.round((Math.random() - .5) * r.width * 1.3)}px; --y:${-Math.round(r.height * (.25 + Math.random() * .4))}px; --d:${(k * 0.03).toFixed(2)}s"></b>`).join('');
  document.body.appendChild(g); setTimeout(()=> g.remove(), 1200);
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
function scorchSweepMs(m){ return Math.max(450, Math.round(SCORCH_SWEEP_MS / Math.max(1, (m && m.speedMult) || 1))); }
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
function ui9TrapLaid(ev){
  try{ const m = matchState; if(!m || ev.srcUid == null) return; m.ui9Laid = m.ui9Laid || {}; m.ui9Laid[ev.srcUid] = true;
    const el = boardCardEl(ev.srcUid); if(!el) return;
    el.querySelectorAll('.ab-w2.ab-trap').forEach(x=>{ try{ x.style.transition = 'opacity .3s ease'; x.style.opacity = '0'; setTimeout(()=> x.remove(), 340); }catch(e){} }); }catch(e){}
}
function eq2SyncHolding(){ if(eq2HoldQueued) return; eq2HoldQueued = true; requestAnimationFrame(()=>{ eq2HoldQueued = false; const uid = eq2HeldParasiteUid(), on = uid != null;
  document.body.classList.toggle('eq2-para-holding', on);
  if(on){ const m = matchState, ok = new Set((m.engine.parasiteTargets(m.players, viewerHandPid(m)) || []).map(c=> String(c.uid)));
    document.querySelectorAll('.eq2-para-drop').forEach(x=> x.classList.toggle('is-ok', ok.has(String(x.getAttribute('data-parauid'))))); } }); }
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
function fx1206At(el, pip){ const t = pip || (el && el.querySelector && (el.querySelector('.badges:not(.only-bounty)') || el.querySelector('.card-tile'))) || el, r = t && t.getBoundingClientRect ? t.getBoundingClientRect() : null;
  return r && r.width ? {x:r.left + r.width/2, y:r.top + r.height/2, w:r.width, h:r.height} : null; }
function vfx7LooksFor(m){
  const ids = [];
  try{ const rows = fieldConditionRows(matchFieldRules(m)); rows.forEach(r=>{ const id = r.as || (r.key === 'tunnelWind' ? 'tunnelWind' : r.key === 'stalactites' ? 'caveIn'   : null); if(id && VFX7_LOOKS[id] && !ids.includes(id)) ids.push(id); }); }catch(e){}
  try{ const mid = m.conquestNode && m.conquestNode.mapId, cm = mid && (typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []).find(x=> x.id === mid), a = cm && !cm.sub && VFX7_MAPS[mid]; if(a) ids.unshift(a); }catch(e){}
  return ids;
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
function forgeLevelled(id){ return getCardLevel(id) > cardBaseLevel(forgeBaseDef(id)); }
function skirmishDropRoll(node, mapId, rng){ const no = mapNumberOf(mapId), rr = skirmishDropRarityRoll(no, rng), id = skirmishDropPick(node, rr.rar, rng, no != null && typeof packTierOfMapNumber === 'function' ? packTierOfMapNumber(no) : null); return {id, base: rr.base, rar: rr.rar}; }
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
function nav5MenuHTML(o){
  const nf = o.locked ? null : homeNextFight(), id = nf && (MAP_ART_ALIAS[nf.map.id] || nf.map.id);
  const sub = o.locked ? homeLockHTML() : o.rejoin ? `<span class="n5-sub">${escapeHtml(_t('Continue'))} ▶️</span><span>${escapeHtml(o.rejoin)}</span>`
    : nf ? `<span class="n5-sub">${escapeHtml(nf.map.name || '')}</span><span>${escapeHtml(nf.node.icon || '⚔️')} ${escapeHtml(nf.node.name || '')}</span>` : '';
  const explore = `<button type="button" class="n5-box n5-explore" id="homeExploreBtn"${id && MAP_ART_IDS.has(id) ? ` style="background-image:url('${escapeAttr(artUrl('maps/' + id))}')"` : ''}><span class="n5-h">${escapeHtml(TX('ui.nav5-explore'))}</span>${sub}</button>`;
  const art = artUrl('maps/msf'), shut = !expeditionOpen(), dest = ['codex', 'camp', 'shop', 'arena', 'dungeons'].map(k=> NAV3_TABS.find(t=> t.k === k)).map(t=> `<button type="button" class="n5-go${nav3Locked(t) ? ' is-locked" aria-disabled="true' : ''}" data-n5="${t.k}">${areaSpriteHTML('tiles/' + {codex: 'daily'  , camp: 'nest', shop: 'market', arena: 'arena', dungeons: 'dungeon'}[t.k], t.ico)}<b>${escapeHtml(t.label())}</b></button>`).join('');
  return `<div class="n5-menu">
    ${explore}
    <button type="button" class="n5-box n5-ascend${shut ? ' is-locked" aria-disabled="true' : ''}" id="homeAscendBtn" style="background-image:url('${escapeAttr(art)}')"><span class="n5-h">${escapeHtml(TX('ui.ex-title'))}</span><span>${shut ? '🔒' : escapeHtml(expMenuLine())}</span></button>
    <nav class="n5-dest" aria-label="${escapeAttr(TX('ui.nav4-main-menu'))}">${dest}</nav>
    <div class="n5-foot">${homeChipsHTML()}<button type="button" class="hv2-chip" id="homeMoreBtn"><span aria-hidden="true">⋯</span><b>${escapeHtml(TX('ui.uiux1a-more'))}</b></button></div>
  </div>`;
}
function ownsGuild(){ try{ if(typeof myGuild !== 'undefined' && myGuild && Array.isArray(myGuildMembers)) return myGuildMembers.some(m=> m.profile_id === cloudUserId && m.role === 'owner'); return localStorage.getItem(GUILD_OWNER_KEY) === '1'; }catch(e){ return false; } }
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
function exportDeckCode(d, btnEl){
  const code = encodeDeckCode(d);
  const onCopied = ()=>{ SoundKit.codeCopy(); if(btnEl) floatText(btnEl, '📋 Copied!', 'heal'); };
  const fallback = ()=> bwTextDialog({title:'Deck code', body:'Copy this code and share it. Anyone can import it as a new deck.', value:code, readonly:true});
  if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(onCopied, fallback);
  else fallback();
}
function merchantsUnlocked(){ return FEATURE_SPOTS.filter(sp=> sp.merchant && featureUnlocked(sp.key)); }
function advancedPackOf(p){
  const n = p.cards||PACK_DEFAULT_CARDS, foil = Math.min(0.9, (+p.foilChance||0.02) * 10);
  const cc = p.collectorCost || {gold: Math.round((p.cost.gold||0) * 6), gems: Math.round((p.cost.gems||0) * 6)};
  return Object.assign({}, p, {id: p.id + '-adv', baseId: p.id, advanced:true, name: TX('ui.rw5-collector-pack', {name: p.name})  , cards: RES3_COLLECTOR_CARDS, mainCards: RES3_COLLECTOR_CARDS, mainFoilChance: foil,
    cost: {gold: cc.gold || 0, gems: cc.gems || 0}, newGuaranteed: p.newGuaranteed, comingSoon:false});
}
function advancedPacksOpen(){ return []; }
function nav1InCamp(tab){ return PAGE_SHORTCUTS.some(x=> x.here(tab)); }
function nav4Of(tab){
  if(tab === 'play') return ['arena', 'practice', 'autobattle', 'sandbox'].includes(playSubTab) ? 'arena' : ['raid', 'dungeons'].includes(playSubTab) ? 'dungeons' : playSubTab === 'expedition' ? 'expedition'   : 'map';
  if(tab === 'codex') return codexSubTab === 'forge' ? 'camp' : 'codex';
  if(tab === 'trail') return 'map';
  if(['deck', 'nest', 'stomp', 'inventory', 'paths', 'promotion'].includes(tab)) return 'camp';
  if(['shop', 'market'].includes(tab)) return 'shops';
  if(['profile', 'achievements', 'friends', 'ranking', 'guild'].includes(tab)) return 'profile';
  return tab;
}
function nav3Coins(){ const c = document.getElementById('nav3Coins'); if(!c) return;
  if(!(matchState && !matchState.over)){ document.body.classList.toggle('res-leaves', nav4Of(currentTab) === 'shops' || currentTab === 'nest' || currentTab === 'guild'   || (currentTab === 'codex' && codexSubTab === 'forge'));
    document.body.classList.toggle('res-energy', currentEnergy() < mapEnergyBase(mainConquestMaps().findIndex(x=> x.id === conquestSelectedMap))[1]   || (currentTab === 'play' && ['raid', 'dungeons'].includes(playSubTab)) || [...document.querySelectorAll('button[data-energy-cost]')].some(b=> +b.dataset.energyCost > 0 && !b.closest('[hidden]') && (b.checkVisibility ? b.checkVisibility() : b.getClientRects().length))  ); }
  const h = `${mapleLeafIconHTML()} ${(myCurrencies && myCurrencies.gold) || 0}`; htmlOnce(c, h); }
function guaranteedMap1Egg(node, mapId, firstClear){
  if(!firstClear || !node || node.key !== EGG_MAP1_NODE || mapId !== mapIdAt(1) || baseKind(node.kind || 'skirmish') !== 'skirmish') return null;
  if(loadDialogueFlags()['egg:map1']) return null;
  setDialogueFlag('egg:map1', true); const kind = eggKindForNode(node); grantEgg(kind, node.key); return kind;
}
function nestSpeciesCounts(){ try{ return JSON.parse(localStorage.getItem(NEST_SPECIES_KEY) || '{}') || {}; }catch(e){ return {}; } }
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
function canAffordPacks(pack, qty){ const c = qty > 1 ? packSetCost(pack, qty) : {gold:(pack.cost.gold||0), gems:(pack.cost.gems||0)}; return (myCurrencies.gold||0) >= c.gold && (myCurrencies.gems||0) >= c.gems; }
function stashedPacks(){ return Object.values(loadFactionPacks()).some(k=> k > 0) || Object.values(loadFreePacks()).some(k=> (k|0) > 0); }
function openStashedPacks(){
  const names = [], defs = getCardDefs(); let n = 0;
  const fpInv = loadFactionPacks();
  if(!stashedPacks()) return 0;
  Object.keys(fpInv).forEach(id=>{ let k = fpInv[id]|0; while(k > 0){ const c = creditFactionPack(id); if(!c) break; k--; n++; c.o.results.forEach(r=> names.push(r.id)); } fpInv[id] = k; });
  saveFactionPacks(fpInv);
  const frInv = loadFreePacks();
  Object.keys(frInv).forEach(id=>{ let k = frInv[id]|0; while(k > 0){ const c = creditFreePack(id); if(!c) break; k--; n++; c.o.results.forEach(r=> names.push(r.id)); } frInv[id] = Math.max(0, k); });
  saveFreePacks(frInv);
  if(n){ const list = [...new Set(names)].map(id=> (defs[id]||{}).name).filter(Boolean), shown = list.slice(0, 6).join(', ') + (list.length > 6 ? ` and ${list.length - 6} more` : '');
    showToast(TX('toast.pack-you-had-waiting-opened', {n, s: n===1?'':'s', plural_were: n===1?'was':'were', shown}), 'ok'); }
  return n;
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
function loadFreePacks(){ try{ const o = JSON.parse(localStorage.getItem(FREE_PACKS_KEY)||'{}'); return (o && typeof o === 'object') ? o : {}; }catch(e){ return {}; } }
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
function wireCollectionScoreBar(root){ const b = root.querySelector('[data-goachv]'); if(b) b.addEventListener('click', ()=> switchTab('achievements')); }
function res4LevelPackId(k){ return k === 'packT' ? res4PackTierId() : RES3_LEVEL_PACK[k]; }
function res3CheckLevelTrack(){
  try{
    const L = playerLevelInfo().level; let st = res3LevelTrackState();
    if(!st){ st = {granted: L}; res3SaveLevelTrack(st); return; }
    if(L <= st.granted) return;
    const from = st.granted + 1; st.granted = L; res3SaveLevelTrack(st);
    let quiet = false; try{ quiet = dopa2On('levelGift') && dopaQ.length < 6; }catch(e){}
    const got = []; for(let n = from; n <= L; n++) res3LevelRewardsAt(n).forEach(k=>{ let ids; try{ ids = res3GrantLevelReward(k, n, quiet); }catch(e){} got.push({k, n, ids}); });
    try{ if(quiet) dopa2LevelGot(from, L, got); }catch(e){}
  }catch(e){}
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
function applyPendingMapReset(){
  let job = null; try{ job = JSON.parse(localStorage.getItem(PENDING_MAP_RESET_KEY) || 'null'); localStorage.removeItem(PENDING_MAP_RESET_KEY); }catch(e){}
  if(!job) return;
  try{
    saveTutorialDone(); saveTutorial2Done(); if(job.fac) localStorage.setItem('bramblewood_arena_faction', job.fac);
    try{ localStorage.setItem(NAME_CHOSEN_KEY, '1'); }catch(e){}
    if(job.n >= 2){ try{ localStorage.setItem(PITCH_OPEN_KEY, '1'); }catch(e){} }
    const maps = mainConquestMaps().filter((m, i)=> i < job.n), p = loadConquestProgress();
    CONQUEST_MAPS.forEach(m=> m.nodes.filter(nd=> nd.kind === 'tutorial').forEach(nd=>{ const id = conquestNodeId(m.id, nd.key); if(!p.completed.includes(id)) p.completed.push(id); }));
    let cards = 0;
    maps.forEach(m=> m.nodes.filter(nd=> nd.kind !== 'tutorial').forEach(nd=>{ const id = conquestNodeId(m.id, nd.key); if(!p.completed.includes(id)) p.completed.push(id); p.ranks[id] = 'S';
      nodeFirstClearCardIds(m.id, nd.key).forEach(cid=>{ try{ if(unlockCardForPlayer(cid, 'reward') !== false) cards++; }catch(e){} }); markCardRewardsClaimed(id); }));
    saveConquestProgress(p);
    const revealed = maps.map(m=> m.id); try{ localStorage.setItem(MAP_REVEALED_KEY, JSON.stringify(revealed)); }catch(e){}
    FEATURE_SPOTS.forEach(sp=>{ if(sp.mapNumber != null && sp.mapNumber < job.n) unlockFeature(sp.key); });
    const target = mainConquestMaps()[job.n]; if(target){ conquestSelectedMap = target.id; playSubTab = 'conquest'; }
    setTimeout(()=>{ try{ switchTab('play'); showToast(TX('toast.set-to-the-start-of-map', {n: job.n, length: maps.length, s: maps.length===1?'':'s', cards, s2: cards===1?'':'s'}), 'ok'); }catch(e){} }, 300);
  }catch(e){ console.error('[Bramblewood] reset to map failed', e); }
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
function tutorialResetHTML(){
  const b = (k, label, tip)=> `<button type="button" class="btn small" data-tutreset="${k}" title="${escapeAttr(TX(tip))}">${escapeHtml(TX(label))}</button>`;
  return `<div class="panel pf-tutorials"><h3>🎓 ${escapeHtml(TX('ui.ui52-tutorials'))}</h3><div class="pf-tut-row">${b('basic', 'ui.ui52-reset-basic', 'ui.ui52-reset-basic-tip')}${b('all', 'ui.ui52-reset-all', 'ui.ui52-reset-all-tip')}</div></div>`;
}
function net1OnlineFromSeen(profiles, now){
  const cut = now - UI17_ONLINE_MIN * 60000, out = new Set();
  (profiles || []).forEach(p=>{ const t = p && p.last_seen_at ? Date.parse(p.last_seen_at) : 0; if(t && t >= cut) out.add(p.id); });
  return out;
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
function hasStoredCloudSession(){
  try{ return Object.keys(localStorage).some(k=> /^sb-.*-auth-token$/.test(k) && /"access_token"/.test(localStorage.getItem(k)||'') && !/"is_anonymous":true/.test(localStorage.getItem(k)||'')); }catch(e){ return false; }
}
function caveLightPools(canvas, t){
  const out = [], at = el=> ({x: parseFloat(el.style.left), y: parseFloat(el.style.top)}), ok = q=> isFinite(q.x) && isFinite(q.y);
  const pawn = canvas.querySelector(':scope > .map-pawn:not(.map-foe)'); if(pawn){ const q = at(pawn); if(ok(q)) out.push({x:q.x, y:q.y, r:80}); }
  canvas.querySelectorAll(':scope > .map-node:not(.done):not(.map-node-hidden):not(.kind-tutorial)').forEach(n=>{ const q = at(n); if(ok(q)) out.push({x:q.x, y:q.y, r:52}); });
  canvas.querySelectorAll(':scope > .cave-fire.is-lit').forEach((f, i)=>{ const q = at(f), lit = f._lit == null ? 1 : f._lit;   if(ok(q) && lit > 0.03) out.push({x:q.x, y:q.y, r: (66 + (t ? Math.sin(t/90 + i*1.7)*3 + Math.sin(t/37 + i)*2 : 0)) * lit}); });
  return out;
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
function matchIsRainy(m){
  if(!m) return false;
  if(m.testKit) return !!m.rainy;
  const mapId = m.conquestNode && m.conquestNode.mapId;
  try{ const f = m.engine && m.engine.getField && m.engine.getField(); if(f && (f.id || f) === 'rain') return true; }catch(e){}
  if(!mapId) return false;
  const round = m.round || 1;
  if(m._rainRound !== round){
    if(m.rainSeed == null) m.rainSeed = currentMatchSeed != null ? currentMatchSeed : hashStr('rain:' + mapId + ':' + (m.conquestNode.key || ''));
    m._rainRound = round; m.rainy = rainAtRound(m.rainSeed, mapId, currentSeason(), round);
  }
  return !!m.rainy;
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
function barkLinesOf(d, kind){ const a = d && d.barks && d.barks[kind]; return Array.isArray(a) ? a.map(x=> String(x == null ? '' : x).trim()).filter(Boolean) : []; }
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
function renderExpeditionSubTab(){ return ensureGroup("expedition").then(()=> renderExpeditionSubTab.apply(this, arguments)); }
function expTwistInfo(id){ const fx = BramblewoodRogue.TWISTS[id] || {}; return {icon: EXP_TWIST_ICON[id] || '🧭', name: TX('ui.ex-op-' + id), lines: expFxLines(fx)}; }