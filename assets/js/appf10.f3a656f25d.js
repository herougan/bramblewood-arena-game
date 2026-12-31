
function migrateStoredNodeValue(storeKey, raw){
  if(typeof raw !== 'string' || !raw) return raw;
  let o; try{ o = JSON.parse(raw); }catch(e){ return migrateNodeIdString(raw); }
  if(!o || typeof o !== 'object') return typeof o === 'string' ? JSON.stringify(migrateNodeIdString(o)) : raw;
  let n;
  if(storeKey === 'bramblewood_map_layout_v1'){ n = {}; Object.keys(o).forEach(mid=>{ n[mid] = migrateLayoutPositions(mid, o[mid]); }); }
  else if(storeKey === 'bramblewood_node_edits_v1'){ n = {}; Object.keys(o).forEach(mid=>{ n[mid] = migrateNodeEditSet(mid, o[mid]); }); }
  else if(storeKey === 'bramblewood_map_pawn'){ n = {}; Object.keys(o).forEach(mid=>{ n[mid] = migrateNodeKey(mid, o[mid]); }); }
  else n = migrateNodeIdsDeep(o);
  const before = JSON.stringify(o), after = JSON.stringify(n);
  return before === after ? raw : after;
}
function wireIconBar(root, h){
  root.querySelectorAll('.ib-btn').forEach(b=>{
    const k = b.dataset.ib, wasLong = wireLongPressLabel(b);
    b.addEventListener('click', ()=>{ if(wasLong()) return; if(k === 'search'){ const bar = b.closest('.ib-bar'); bar.classList.toggle('ib-search-open'); const i = bar.querySelector('.ib-search input'); if(bar.classList.contains('ib-search-open') && i) i.focus(); } else if(h && h[k === 'more' ? 'overflow' : k]) h[k === 'more' ? 'overflow' : k](b); });
  });
}
function bloomCopyWhenText(bc){ bc = bc || {}; const w = (Array.isArray(bc.when) ? bc.when : [bc.when]).filter(Boolean).map(k=> BLOOM_COPY_COND_NAMES[k] || k);
  const L = Math.max(0, Math.round(Number(bc.lumber) || 0)); return (w.join(bc.mode === 'or' ? ' or ' : ' & ') || '?') + (L ? ' + ' + TX('ui.bl-lumber', {n: L}) : ''); }
function en5StateOfApp(k, e){ const g = e && e[k + 'Grant']; return g && typeof g === 'object' && Object.keys(g).length ? g : EN5_STATE_DEFAULT_APP[k]; }
function e22FortifyText(v){ const p = e22FortifyParts(v), w = {health:n=> TX('ui.e22-fp-health', {n}), thorns:n=> TX('ui.e22-fp-thorns', {n}), regen:n=> TX('ui.e22-fp-regen', {n}), bolt:n=> TX('ui.e22-fp-bolt', {n}), shield:n=> TX('ui.e22-fp-shield', {n}), armor:n=> TX('ui.eng27-fp-armor', {n})};
  return E22_FP.filter(k=> p[k]).map(k=> w[k](p[k])).join(', '); }
function eng36Num(n){ return String(Math.round((Number(n) || 0) * 100) / 100); }
function eng36StatusLabel(k){ const s = ENG36_STATUS_LIST[k] || {}; return (s.icon ? s.icon + ' ' : '') + TX('ui.eng36-status-of', {name: TX('ui.eng36-st-' + k)}); }
function roadRarityStep(r){ r = r || 'common'; const i = ROAD_RARITY_STEPS.indexOf(ROAD_RARITY_ALIAS[r] || r); return i < 0 ? 0 : i; }
function roadBossCap(n){ return roadStepCap(n, 2); }
function deckRankProblemText(counts, leaders){ let over = []; try{ over = BramblewoodBudget.deckRankOver(counts, getCardDefs(), leaders); }catch(e){}
  if(!over.length) return ''; const o = over[0]; return TX('toast.dr-deck-over-cap', {rank: _t(deckRankLabel(o.rank)), n: o.n, cap: o.cap, out: o.n - o.cap}); }
function kwPopHide(){ if(kwPopEl) kwPopEl.classList.remove('on'); kwPopFor = null; }
function numOr(v, d){ return v === true || v == null ? d : (Number(v) || d); }
function ui27UngatedSkills(){
  let sig = ''; try{ sig = Object.keys(liveCards).length + ':' + Object.keys(liveDeletes).length; }catch(e){}
  if(ui27UngateMemo && ui27UngateMemo.sig === sig) return ui27UngateMemo.set;
  const out = new Set();
  try{ const src = Object.assign({}, CARD_DEFS_BASELINE, liveCards); Object.keys(liveDeletes || {}).forEach(id=>{ delete src[id]; });
    Object.keys(src).forEach(id=>{ const d = src[id]; if(!d || d.token || d.test || d.hero || d.hallOfFame || d.cardType === 'materia') return;
      const e = d.effects || {}, keys = Object.keys(SKILL_REVEAL_MAP).filter(k=> !UI27_KEEP_GATE.has(k) && !out.has(k) && (skillValOn(e[k]) || (SKILL_REVEAL_MAP[k].parts || []).some(x=> skillValOn(e[x]))));
      if(!keys.length || isUnattainable(d)) return;
      const om = cardObtainMap(d); keys.forEach(k=>{ if(om < SKILL_REVEAL_MAP[k].from) out.add(k); }); }); }catch(e){}
  ui27UngateMemo = {sig, set: out}; return out; }
function noteMapEnteredForReveal(mapId){ let n = null; try{ const em = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS.find(x=> x.id === mapId) : null; if(!(em && em.endless && !em.sub)) n = mapNumberOf(mapId); }catch(e){} if(n == null) return;
  const st = skillRevealState(); if(n > st.maxMap) st.maxMap = n;
  try{ const mp = CONQUEST_MAPS.find(x=> x.id === mapId); if(DARK_MAPS.has(mapId) || (mp && subMapIsDark(mp))) Object.keys(SKILL_REVEAL_MAP).forEach(k=>{ if(SKILL_REVEAL_MAP[k].darkMap && !st.keys.includes(k)) st.keys.push(k); }); }catch(e){}
  st.fresh = (st.fresh || []).filter(x=> !x.seen);
  Object.keys(SKILL_REVEAL).forEach(k=>{ if(SKILL_REVEAL[k] <= n && !st.keys.includes(k)){ st.keys.push(k); if(!SKILL_NEW_SKIP.has(k) && !st.fresh.some(x=> x.k === k)) st.fresh.push({k, seen:false}); } }); skillRevealSave(st); }
function hiddenSkillsOf(d){ const e = d && d.effects; if(!e) return []; const h = hiddenSkillSet();
  const out = h.size ? [...h].filter(k=> skillValOn(e[k]) || (SKILL_REVEAL_PARTS[k]||[]).some(x=> skillValOn(e[x]))) : [];
  undiscoveredSkillsOf(d).concat(bt3Unpremiered(d)).forEach(k=>{ if(!out.includes(k)) out.push(k); }); return out; }
function skillOrderSort(items, keyOf){ return items.map((x, i)=> [x, i, skillOrderRank(keyOf(x))]).sort((a, b)=> a[2] - b[2] || a[1] - b[1]).map(a=> a[0]); }
function describeEffects(def, liveCard, opt){
  def = maskHiddenSkills(def);
  const terse = !!(opt && opt.terse);
  const lines = [];
  if(!terse){ const sl = speciesLine(def); if(sl) lines.push(sl); }
  const e = def.effects || {};
  if(def.field){
    const F = FIELD_TEXT;
    const f = F[def.field.id] || {};
    lines.push(`Field — ${f.name||def.field.id} for ${def.field.rounds||3} rounds: ${f.text||''}`); lines.push(TX('ui.de-field-replaces'));
    lines.push(`A free extra action (one field card a turn): it doesn't use your play, and you draw a card.`);
  }
  if(def.cardType==='spell'){ lines.push(`✨ Spell — ${spellText(def)}`); lines.push(def.hazard ? TX('ui.eq-hz-how') : TX('ui.de-spell')); }
  if(def.cardType==='materia') lines.push(`💠 Materia — a crafting material for the Blacksmith (Forge → Blacksmith). It can't go in a deck.`);
  if(def.cardType==='equipment'){ const g = def.equip && def.equip.grant ? Object.entries(def.equip.grant).map(([k, v])=>{ const rs = eqResistText(k, v); if(rs) return '🔥 ' + rs;   const pd = PASSIVE_DEFS.find(p=> p.key===k); return `${SKILL_ICON[k] ? SKILL_ICON[k] + ' ' : ''}${pd ? pd.label : k}${valSuffix(v)}`; }).join(', ') : '';
    lines.push(`⚒️ Equipment — ${g ? TX('ui.de-equip-grant', {a: def.attack||0, h: def.health||0, grant: g}) : TX('ui.de-equip', {a: def.attack||0, h: def.health||0})}`); lines.push(TX('ui.de-equip-note')); lines.push(TX('ui.eq2-dur-line', {n: eq2DurMax(def.id)}));
    lines.push('⚔️🛡️ ' + TX('ui.c3-equip-time', {n: equipTimeOf(def)})); if(def.equip && def.equip.tamperProof) lines.push('🔒 ' + TX('ui.c3-tamper')); if(eqHardyOf(def) > 1) lines.push('💍 ' + TX('ui.e10-hardy', {n: eqHardyOf(def)})); }
  { const q = eqDetailLine(liveCard); if(q) lines.push(q); }
  if(def.hatchInto && def.hatchInto.defId){ const into = getCardDefs()[def.hatchInto.defId]; lines.push(`🥚 Egg — ${TX('ui.de-egg-into', {name: into ? into.name : 'creature inside'})}`); lines.push(TX('ui.de-egg-note')); }
  else if(def.hatchInto){ lines.push(`🥚 Egg — ${['common','uncommon'].includes(def.rarity||'common') ? TX('ui.de-egg-random', {kind: eggKindLabel(def)}) : TX('ui.de-egg-random-up', {kind: eggKindLabel(def), rarity: def.rarity})}`); lines.push(TX('ui.de-egg-note')); }
  if(def.graceCost) lines.push(`Also costs ${def.graceCost} grace to play.`);
  if(def.prayerReq) lines.push(TX('ui.prayer-req', {n: def.prayerReq}));
  if(def.exileCost) lines.push(def.exileCost.zone==='hand' ? `Offering ${def.exileCost.count} — to play this, exile ${def.exileCost.count} random card${def.exileCost.count===1?'':'s'} from your hand.` : `Also requires exiling ${def.exileCost.count} card${def.exileCost.count===1?'':'s'} from your ${def.exileCost.zone} to play.`);
  if(def.devilryCost) lines.push(`Costs ${def.devilryCost} Darkness ★ to play. You gain 1 Darkness whenever one of your units perishes.`);
  if(def.darkSummon) lines.push(`Dark Summon ⛧ — uses your Dark Summon for the turn (1 a turn), not your normal play.`);
  if(e.devour){ const g = e.devour.grant ? Object.entries(e.devour.grant).map(([k, v])=> { const pd = PASSIVE_DEFS.find(p=> p.key===k); return `${pd ? pd.label : k}${valSuffix(v)}`; }).join(', ') : '';
    lines.push(`Devour — ${g ? TX('ui.de-devour-grant', {a: e.devour.attack||0, h: e.devour.health||0, grant: g}) : TX('ui.de-devour', {a: e.devour.attack||0, h: e.devour.health||0})}`); }
  if(e.beware) lines.push(`Beware ${e.beware} — while it's in your Removal Zone and you have ${e.beware}+ Darkness ★, you can cast it from there.`);
  if(def.wait && !terse) lines.push(`⏳ Wait ${def.wait} — Can't attack for ${def.wait} round${def.wait===1?'':'s'} after it's played.`);
  { const bn = bountyN(e); if(bn) lines.push(`🏆 ${TX('ui.skn-bounty')} ${bn} — ${TX('ui.sk-bounty', {n: bn})}`); }
  if(e.explode) lines.push(`💣 Explode ${e.explode.time} — ${SKILL_TEXT.explode([e.explode.time, e.explode.damage])}`);
  const ic = k=>{ const g = skillIconFor(k, def); return g ? g + ' ' : ''; };
  const uo1R = [];
  PASSIVE_DEFS.forEach(p=>{ const nL0 = lines.length; ((p)=>{ if(p.reserved) return;   if(p.key==='esprit'){ if(e.esprit || e.espritHp) lines.push(`${ic('esprit')}Esprit +${e.esprit||0}/+${e.espritHp||0}${e.espritWho === 'any' ? ' (Any)' : ''} — ${skillText(p, [e.esprit||0, e.espritHp||0, e.espritWho === 'any' ? 'any' : 'kin'], e)}`); return; }
    const v = p.get ? p.get(e) : e[p.key]; if(!v) return;
    if(skillNameOnlyNow(p.key)){ lines.push(`${ic(p.key)}${p.label} — ? <small>${escapeHtml(TX('ui.eng9-mystery-effect'))}</small>`); return; }
    if(en8Mystery(def, p.key)){ lines.push(`❓ ? — ${escapeHtml(TX('ui.en8-mystery'))}`); return; }
    if(p.key==='swimmerGrant' && e.swimmer) return;
    if(p.key==='bounty') return;
    if((p.key==='loyalGrant' && e.loyal) || (p.key==='usurperGrant' && e.usurper)) return;
    if(p.key==='stemGrant' && e.chrysalis) return;
    if(p.key==='rageGrant' && e.rage) return;
    if(p.key==='ritual'){ const r = e.ritual || {}, cs = RITUAL_CONDS.filter(c=> r[c.k]), pg = liveCard && typeof rc1InRitual === 'function' && rc1InRitual(liveCard) ? rt1Conds(liveCard) : null;
      lines.push(`<span class="ritual-line">${ic('ritual')}Ritual — ${escapeHtml(TX('ui.cx-ritual-short'))}${ritualShapeHTML(pg && pg.length === cs.length ? pg.map(q=> ({html: `<span class="rt1-tc${q.met ? ' is-lit' : ''}"><i class="rt1-tf" aria-hidden="true"></i>${q.ico}<b>${q.have}/${q.need}</b></span>`})) : cs.map(c=> ({html: `${c.ico}<b>${r[c.k]}</b>`})), {w: 124, h: 100, r: 40, cls: 'rs-card', label: TX('ui.de-ritual', {p: r.perished||0, d: r.drawn||0, c: r.castleDamage||0})})}</span>`); return; }
    if(p.key==='transform'){ const tf = e.transform, lc = liveCard ? (currentCardByUidSafe(liveCard.uid) || liveCard) : null;
      lines.push(`${ic('transform')}<span class="cx-head">${escapeHtml(transformHead(tf))}</span> — ${escapeHtml(TX('ui.sk-transform-short'))}${lc && lc.transformed ? ` <span class="atk-bonus">${escapeHtml(TX('ui.tf-done'))}</span>` : ''}`); return; }
    if(p.key==='crepuscularGrant'){ const g = e.crepuscularGrant || {}; lines.push(`${ic('crepuscular')}${escapeHtml(TX('ui.eng23-crep-head', {day: grantText(g.day) || '–', night: grantText(g.night) || '–'}))  } — ${escapeHtml(TX('ui.sk-crepuscular-grant', {day: grantText(g.day) || TX('ui.cx-nothing'), night: grantText(g.night) || TX('ui.cx-nothing')}))}`); return; }
    if(p.key==='seasonGrant' && e.season) return;
    if(/Grant$/.test(p.key) && THR_APP[p.key.slice(0, -5)] && e[p.key.slice(0, -5)]) return;
    if(THR_APP[p.key]){ const N = thrNApp(p.key, e); lines.push(`${ic(p.key)}${p.label} ${N} – {${escapeHtml(grantText(thrGrantApp(p.key, e)))}} — ${escapeHtml(THR_TX[p.key].line({n: N, skills: grantText(thrGrantApp(p.key, e))}))}`); return; }
    if(EN6_BRAMBLE_APP[p.key] && e[EN6_BRAMBLE_APP[p.key].base]) return;
    if(EN7_TIP_APP[p.key] && e[EN7_TIP_APP[p.key].base]) return;
    if((p.key === 'shieldArmor' && e.shield) || (p.key === 'shellWhen' && e.shell)) return;
    if(p.key === 'shield' && Number(e.shieldArmor) > 0){ lines.push(`${ic('shieldArmor')}${escapeHtml(TX('ui.skn-shield-armor'))}${valSuffix(v)} — ${skillText(p, v, e)}`); return; }
    if(p.key==='season'){ lines.push(`${ic('season')}${escapeHtml(TX('ui.skn-season'))} (${EN6_SEASON_ICO[en6SeasonOfApp(e)]} ${escapeHtml(en6SeasonName(en6SeasonOfApp(e)))}) — ${skillText(p, v, e)}`); return; }
    { const bk = Object.keys(EN6_BRAMBLE_APP).find(k=> EN6_BRAMBLE_APP[k].base === p.key), tips = en7TipsOn(e, p.key);
      if((bk && e[bk]) || tips.length){ const br = !!(bk && e[bk]);
        lines.push(`${ic(p.key)}${p.label}${valSuffix(v)}${br ? ` – ${escapeHtml(TX('ui.en6-bramble'))}` : ''}${tips.map(t=> ` – ${escapeHtml(TX('ui.en7-' + t))}`).join('')} — ${br ? escapeHtml(TX('ui.en6-shot-bramble-line', {n: numOr(v, 1)})) : skillText(p, v, e)}${tips.map(t=> ' ' + escapeHtml(TX('ui.en7-shot-' + t + '-line', {n: Math.max(1, numOr(e[t], 0))}))).join('')}`); return; } }
    if(p.key==='arrowCount') return;
    if(p.key==='devour') return;
    if((p.key==='arrow' || p.key==='archer') && Number(e.arrowCount) > 1){ const f = {n: numOr(v, 1), k: Math.min(8, Math.round(Number(e.arrowCount)))};
      lines.push(`${ic(p.key)}${escapeHtml(TX('ui.flurry-arrows', f))} — ${p.key === 'archer' ? escapeHtml(TX('ui.sk-flurry-archer', f)) : escapeHtml(TX('ui.sk-flurry', f))}`); return; }
    if(p.key==='diurnalGrant' || p.key==='nocturnalGrant' || p.key==='fullMoonGrant'){ const g = e[p.key]; const nmZ = p.key==='diurnalGrant' ? 'Diurnal' : p.key==='nocturnalGrant' ? 'Nocturnal' : 'Full Moon';
      const gl = escapeHtml(grantText(g) || 'nothing');
      lines.push(`${ic(p.key)}${nmZ} — ${p.key==='diurnalGrant' ? `By day (and in Twilight) it has ${gl}` : p.key==='nocturnalGrant' ? `At night (and in Twilight) it has ${gl}` : `The first full moon over it gives it ${gl} for the rest of the fight`}.`); return; }
    if(p.key==='tideGrant'){ const tg = e.tideGrant || {}, lt = liveCard ? liveTideState(e) : null;
      lines.push(lt ? `<span class="granted-skill tide-live tide-${lt.k}" title="The tide right now">${ic('tide')}${lt.name} – ${lt.bonus}</span>` : `${ic('tide')}Tide — On Flood it has ${escapeHtml(grantText(tg.flood) || 'nothing')}; on Ebb, ${escapeHtml(grantText(tg.ebb) || 'nothing')}; at High Tide, both.`); return;   }
    if(p.key==='tide' || p.key==='swimmer'){ if(p.key==='tide' && e.swimmer) return;
      const lt = liveCard ? liveTideState(e) : null;
      if(p.key==='swimmer'){ lines.push(lt ? `<span class="granted-skill tide-live tide-${lt.k}" title="The tide right now">${ic('swimmer')}Swimmer – ${lt.k === 'ebb' ? 'Ebb' : lt.k === 'high' ? 'High Tide' : 'On Tide'}, ${lt.bonus}</span>` : `${ic('swimmer')}${swimmerLine(e)}`); return; }
      lines.push(lt ? `<span class="granted-skill tide-live tide-${lt.k}" title="The tide right now">${ic('tide')}${v > 1 ? 'Tide' + valSuffix(v) + ' – ' : ''}${lt.name} – ${lt.bonus}</span>` : `${ic('tide')}Tide${skillValSuffix(p, v)} — ${skillText(p, v, e)}`); return; }
    if(p.key==='remember' && liveCard){ const lc = currentCardByUidSafe(liveCard.uid) || liveCard; if(lc && lc.rememberSpent){ lines.push(`<span class="sk-used" title="${escapeAttr(TX('ui.eng20-remember-used'))}">${ic('remember')}${p.label}${valSuffix(v)} — ${skillText(p, v, e)}</span> <b class="sk-used-tag">${escapeHtml(TX('ui.eng20-used'))}</b>`); return; } }
    if(p.key==='pounce' && liveCard){ const lc = currentCardByUidSafe(liveCard.uid) || liveCard; if(lc && lc.pounceSpent){ lines.push(`<span class="sk-used" title="${escapeAttr(TX('ui.eng21-pounce-used'))}">${ic('pounce')}Pounce${pounceMode(e.pounce) ? '' : valSuffix(numOr(e.pounce, 1))} — ${TX('ui.sk-pounce', {n: lc.pounceN != null ? lc.pounceN : pounceWords(e.pounce)})}</span> <b class="sk-used-tag">${escapeHtml(TX('ui.eng20-used'))}</b>`); return; } }
    if(p.key==='pounce' && !pounceMode(e.pounce)){ lines.push(`${ic('pounce')}Pounce${valSuffix(numOr(e.pounce, 1))} — ${SKILL_TEXT.pounce(e.pounce)}`); return; }
    if(p.key==='pounce'){ const lc = liveCard ? (currentCardByUidSafe(liveCard.uid) || liveCard) : null;
      const pm = pounceMode(e.pounce), now = lc ? (lc.pounceN != null ? lc.pounceN : pm === 'attack' ? (lc.atk||0) : (lc.hp||0)) : null;
      const amt = now != null ? `<b class="atk-bonus" title="Worked out from its ${pm === 'attack' ? 'Attack' : 'Health'} as it landed">${now}</b>` : (pm === 'attack' ? '&lt;Att&gt;' : '&lt;Hp&gt;');
      lines.push(`${ic('pounce')}Pounce ${amt} — ${TX('ui.sk-pounce', {n: amt})}`);   return; }
    if(p.key==='supremeTide'){ lines.push(`${ic('supremeTide')}<span class="sk-supreme" title="A Supreme skill">Supreme Tide</span>${legendaryTagHTML(p)} — ${skillText(p, v, e)}`); return; }
    if(p.key==='charge'){ const cp = chargeParts(e.charge) || {n:1}; lines.push(`${ic('charge')}${chargeLabel(e.charge)} — once it is Ready, every ${cp.n === 1 ? 'upkeep' : cp.n + ' upkeeps'}.`); return; }
    if(p.key==='meiosis'){ const w = meiosisWarning(e); lines.push(`${ic('meiosis')}Meiosis${valSuffix(v)} — ${skillText(p, v, e)}${w ? ` <small class="sk-warn">⚠ ${w}</small>` : ''}`); return; }
    if(p.key==='bloomCopy'){ const lc = liveCard ? (currentCardByUidSafe(liveCard.uid) || liveCard) : null;
      const tag = lc && lc.bloomCopy ? ` <b class="sk-used-tag bl-copy-tag">${escapeHtml(TX('ui.eng15-bl-copy-none'))}</b>` : '';
      const line = `${ic('bloomCopy')}${escapeHtml(bloomCopyLabel(e.bloomCopy))} — ${skillText(p, v, e)}`; lines.push(lc && lc.bloomCopy ? `<span class="sk-used">${line}</span>${tag}` : line + tag); return; }
    if(p.key==='bloomWhen'){ const on = !!(liveCard && (currentCardByUidSafe(liveCard.uid) || liveCard).inBloom); lines.push(`${ic('bloomWhen')}${bloomLabel(e.bloomWhen)} — ${skillText(p, v, e)}${on ? ' <span class="atk-bonus">🌸 In bloom now.</span>' : ''}`); return; }
    if(p.key==='pack' || p.key==='packLeader'){ const lc = liveCard ? (currentCardByUidSafe(liveCard.uid) || liveCard) : null; const pk = lc && lc.packChainBonus;
      const head0 = p.key==='pack' ? `${p.label}${skillValSuffix(p, v === true ? 2 : v)}` : p.label;   lines.push(`${ic(p.key)}${head0} — ${skillText(p, v, e)}${pk && (p.key==='pack' || !e.pack) ? ` <span class="atk-bonus" title="Live pack bonus">🐺×${lc.packChain}: +${pk}/+${pk} now</span>` : ''}`); return; }
    if(p.key==='deliveryRes' || p.key==='tribeDeliveryRes') return;
    { const h22 = e22Head(p.key, v, e); if(h22){ lines.push(`${ic(p.key)}${escapeHtml(h22)} — ${skillText(p, v, e)}`); return; } }
    const head = p.key==='hunter' ? giHunterHead(p, e)   : p.key==='attunement' ? s3bAttuneHead(p, e)   : p.key==='wave' ? `Wave${valSuffix(waveParts(v, e).n)}`   : p.kind==='number' && typeof v === 'number' ? `${p.label}${skillValSuffix(p, v)}`   : (p.key==='dynamite' && Array.isArray(v)) ? `${p.label} ${v[0]}`   : (p.key==='crepuscular' && Array.isArray(v)) ? eng23CrepHead(v)   : (p.kind==='twoNumber' && Array.isArray(v)) ? (atSkillDefault(p, v) ? p.label : `${p.label} +${v[0]}/+${v[1]}`)   : (p.key==='kinship' && v && v.type) ? `${p.label} ${v.type} +${v.atk||0}/+${v.hp||0}` : p.label;
    const ans = (SKILL_COUNTERS[p.key]||[]).map(k=>{ const pd = PASSIVE_DEFS.find(x=> x.key===k); return pd ? `${ic(k)}${pd.label}` : SKILL_COUNTER_EXTRA[k] || k; });
    const gr = Array.isArray(def.granted) && def.granted.includes(p.key);
    lines.push(`${gr ? '<span class="granted-skill" title="Given by this fight">' : ''}${ic(p.key)}${head}${legendaryTagHTML(p)  } — ${skillText(p, v, e)}${gr ? ' <small>(given by this fight)</small></span>' : ''}`); void ans; })(p); if(lines.length > nL0){ const tg = skillNewTagHTML(p.key); if(tg) lines[nL0] += tg; uo1R.push([p.key, lines.slice(nL0)]); lines.length = nL0; } });
  skillOrderSort(uo1R, r=> r[0]).forEach(r=> lines.push(...r[1]));
  SKILL_DEFS_ONLY_LINES.forEach(k=>{ const sd = SKILL_DEFS.find(s=> s.key === k); if(!sd || !SKILL_TEXT[k]) return; let v; try{ v = sd.get(e); }catch(_){ v = undefined; } if(v === undefined || v === false) return;
    if(k === 'thanatosis' && liveCard){ const lc = currentCardByUidSafe(liveCard.uid) || liveCard; if(lc && lc.thanatosisUsed){ lines.push(`<span class="sk-used" title="${escapeAttr(TX('ui.eng33-thanatosis-used'))}">${ic(k)}${sd.label} — ${SKILL_TEXT[k](v)}</span> <b class="sk-used-tag">used</b>`); return; } }
    if(k === 'undead' && liveCard){ const lc = currentCardByUidSafe(liveCard.uid) || liveCard; if(lc && lc.revivedOnce){ lines.push(`<span class="sk-used" title="Already used: it came back once">${ic(k)}${sd.label} — ${SKILL_TEXT[k](v)}</span> <b class="sk-used-tag">used</b>`); return; } }
    lines.push(`${ic(k)}${sd.label} — ${SKILL_TEXT[k](v)}`); });
  if(e.onSpawnGold) lines.push(`On Emerge: gain ${e.onSpawnGold} lumber.`);
  if(e.onSpawnGrace) lines.push(`On Emerge: gain ${e.onSpawnGrace} grace.`);
  if(e.onReadyGold) lines.push(`On Ready (every round awake): gain ${e.onReadyGold} lumber.`);
  if(e.onReadyGrace) lines.push(`On Ready (every round awake): gain ${e.onReadyGrace} grace.`);
  if(e.onSpawnDevilry) lines.push(`On Emerge: gain ${e.onSpawnDevilry} Dark Point${e.onSpawnDevilry===1?'':'s'} (★ Devilry).`);
  if(e.onReadyDevilry) lines.push(`On Ready (every round awake): generate ${e.onReadyDevilry} Dark Point${e.onReadyDevilry===1?'':'s'} (★ Devilry).`);
  if(e.onDeathSpawn) lines.push(`${ic('onDeathSpawn')}Progeny — ${SKILL_TEXT.onDeathSpawn([e.onDeathSpawn.defId, e.onDeathSpawn.count||1])}`);
  if(e.onAttackedSpawn) lines.push(`On Struck (and survives): spawns ${e.onAttackedSpawn.count||1}× ${cardName(e.onAttackedSpawn.defId)}.`);
  if(e.onReadyDamage) lines.push(`On Ready: deals ${e.onReadyDamage.amount} ${e.onReadyDamage.dmgType||'physical'} damage to a random enemy.`);
  if(e.missile){
    const liveVal = e.missile.amount==='attack' ? liveAmountValue('attack', liveCard) : null;
    const amt = liveVal!=null ? `<span class="live-stat-val">${liveVal}</span>` : (e.missile.amount==='attack' ? "its own Attack stat" : e.missile.amount);
    lines.push(`${e.missile.trigger==='onReady'?'On Ready':'On Emerge'}: hits a random enemy for ${amt} damage.`);
  }
  if(e.render) lines.push(e.render.trigger==='onReady' ? `On Ready: lowers the opposing creature's Attack by ${e.render.amount}.` : `${ic('render')}Render${valSuffix(e.render.amount)} — ${SKILL_TEXT.render(e.render.amount)}`);
  if(Array.isArray(e.triggers)) e.triggers.forEach(t=>{
    const tDef = TRIGGER_DEFS.find(x=>x.key===t.on), aDef = ACTION_DEFS.find(x=>x.key===t.do);
    if(!tDef||!aDef) return;
    const preview = triggerPreviewText(t);
    const commaIdx = preview.indexOf(', ');
    let detail = commaIdx>=0 ? preview.slice(commaIdx+2) : preview;
    detail = detail.charAt(0).toUpperCase() + detail.slice(1);
    if(t.do === 'positionBeam') detail = elMark(DMG_ELEMENT[t.dmgType], detail);
    if(liveCard){
      const atkVal = liveAmountValue('attack', liveCard), hpVal = liveAmountValue('health', liveCard);
      if(t.amount==='attack' && atkVal!=null) detail = detail.replace('its own Attack', `<span class="live-stat-val">${atkVal}</span>`);
      if(t.amount==='health' && hpVal!=null) detail = detail.replace('its own Health', `<span class="live-stat-val">${hpVal}</span>`);
    }
    if(t.count!=null && t.do!=='spawnCard' && t.do!=='drawCard' && !/×\d/.test(detail)) detail = detail.replace(/\.$/, '') + ` ×${t.count}.`;
    if(t.nameMatch) detail = detail.replace(/\.$/, '') + ` — only when the triggering card is named "${t.nameMatch}" (${t.matchMode==='exact'?'exact match':'contains'}).`;
    lines.push(t.on === 'onSacrifice' ? `🦷 Sacrifice - ${detail}` : t.on === 'onPitch' ? `🃏 Scavenge - ${detail}` : (t.on === 'onSpawn' || t.on === 'onPlay' || eng28DeathTrig(t)) ? `${trigLeadIcon(t)} ${triggerName(t)}: ${detail}` : `${triggerName(t)}: ${detail}`);
  });
  if(def.dmgType && def.dmgType!=='physical' && !terse) lines.push(`Its attacks deal ${dmgWord(def.dmgType)}damage.`);
  const resistCombined = [...new Set([...(def.resist||[]), ...(e.resist||[])])];
  const core = [];
  if(resistCombined.length) core.push(`<span class="core-line">🛡️ Resistance: ${resistCombined.map(resistOptionLabel).join(', ')}</span>`);
  if(e.weakness && e.weakness.length) core.push(`<span class="core-line">💢 Weakness: ${e.weakness.map(resistOptionLabel).join(', ')}</span>`);
  if(e.immune && e.immune.length) core.push(`<span class="core-line">✳️ Immune: ${e.immune.map(resistOptionLabel).join(', ')}</span>`);
  if(core.length){ const at = lines.length && /^🧬/.test(lines[0]) ? 1 : 0; lines.splice(at, 0, ...core); }
  if(def._hiddenSkills) lines.push(`<span class="skill-q-line">${skillQChipHTML()}<span class="uiq1-q-text">${escapeHtml(TX('ui.uiq1-locked'))}</span></span>`);
  if(def.token) lines.push(`Token card — spawn-only, never appears in the draftable pool.`);
  if(def.test) lines.push(`🧪 Dev-only`);
  { const dl = darkMissLine(liveCard); if(dl) lines.push(dl); }
  return lines;
}
function seededRng(seed){
  let a = (seed>>>0) || 0x9e3779b9;
  return function(){ a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a>>>15), 1 | a); t = (t + Math.imul(t ^ (t>>>7), 61 | t)) ^ t; return ((t ^ (t>>>14)) >>> 0) / 4294967296; };
}
function loadLocalCardOverlay(){
  try{
    const raw = localStorage.getItem(LOCAL_CARD_OVERLAY_KEY);
    if(!raw) return;
    const parsed = JSON.parse(raw);
    if(parsed && typeof parsed==='object'){
      liveCards = parsed.liveCards || {};
      Object.keys(liveCards).forEach(id=>{ try{ liveCards[id] = migrateWorthyToBounty(dropStaleArtPath(id, liveCards[id])); }catch(e){} });
      liveDeletes = parsed.liveDeletes || {};
      liveTombstones = parsed.liveTombstones || {};
      Object.keys(liveTombstones).forEach(id=>{ try{ liveTombstones[id] = migrateWorthyToBounty(liveTombstones[id]); }catch(e){} });
    }
  } catch(e){   }
}
function cheat2Hash(s){ s = 'bw-cheat2|' + String(s); let h = 2166136261; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
function cheat2Rebase(w){ cheat2Mem.last = cheat2WalletOf(w); cheat2Mem.granted = {}; }
function ui27UpdateSettled(serverBuild){
  try{ if(sessionStorage.getItem(UI27_UPDATE_IGNORE) === serverBuild) return true; }catch(e){}
  const r = ui27UpdateRec(); if(!r || r.to !== serverBuild || Date.now() - (r.at || 0) > 30 * 60e3) return false;
  if(r.from !== BUILD_ID || (r.tries | 0) >= 2){ try{ sessionStorage.setItem(UI27_UPDATE_IGNORE, serverBuild); }catch(e){} try{ console.warn('[Bramblewood] version.json says ' + serverBuild + ', this page is ' + BUILD_ID + ' after an update: the stamp is stale'); }catch(e){} return true; }
  return false; }
function baseCardDefs(){
  const ids = Object.keys(liveCards), sig = _cardDefsSignature();
  if(_baseDefs && _baseDefs.sig === sig && ids.length === _baseDefs.live.size && ids.every(id=> _baseDefs.live.get(id) === liveCards[id])) return _baseDefs.out;
  const out = buildCardDefs(); _baseDefs = {sig, out, live: new Map(Object.keys(liveCards).map(id=> [id, liveCards[id]]))};
  return out;
}
function invalidateCardDefs(fightOnly){ _cardDefsCache = null; if(!fightOnly) _baseDefs = null; }
function buildStandardDefs(){
  if(_stdDefsCache) return _stdDefsCache;
  const src = Object.assign({}, CARD_DEFS_BASELINE, liveCards); Object.keys(liveDeletes).forEach(id=>{ delete src[id]; });
  const out = {};
  Object.keys(src).forEach(id=>{
    const d = src[id]; if(!d) return;
    const o = Object.assign({}, d, {locked:false, hidden:false});
    ['prestigeTier','prestigeClass','prestigeIcon','prestigeLabel','enchant','hatchling'].forEach(k=>{ delete o[k]; });
    if(d.attack!=null || d.health!=null){ const st = statsAtLevel(d, 1); o.attack = st.attack; o.health = st.health; }
    o.level = 1; o.baseLevel = cardBaseLevel(d); out[id] = o;
  });
  return (_stdDefsCache = out);
}
function standardFormatOn(){ try{ return localStorage.getItem(STANDARD_FORMAT_KEY)==='1'; }catch(e){ return false; } }
function saveDiscovered(){ try{ localStorage.setItem(DISCOVERED_KEY, JSON.stringify(Array.from(myDiscoveredCardIds))); }catch(e){} }
function ui23CardTagsHTML(seenNew, got, cls){ return (seenNew ? `<span class="${cls}" aria-hidden="true">${escapeHtml(TX('results.new'))}</span>` : '') + (got ? `<span class="${cls} ui23-get${seenNew ? ' ui23-late' : ''}" aria-hidden="true">${escapeHtml(TX('ui.ui23-get'))}</span>` : ''); }
function easterEggsShown(){ return !!adminModeEnabled; }
function faction2MapOf(id){ return FACTION2_MAP[id] != null ? FACTION2_MAP[id] : OBTAIN_MAP_OF.pack; }
function mapBandColour(n){
  n = Math.max(0, n|0);
  if(n <= 20){ const t = n/20, [r, g, b] = hslToRgb(38, 55 - t*10, 74 - t*50); return `rgb(${Math.min(255, Math.round(r + 25*t))} ${Math.round(g)} ${Math.round(b)})`; }
  const t = Math.min(1, (n - 21)/19); return `hsl(${Math.round(85 + t*195)} ${Math.round(60 - t*15)}% ${Math.round(58 - t*30)}%)`;
}
function mapIndexOf(mapId){ return (typeof CONQUEST_MAPS!=='undefined' ? CONQUEST_MAPS : []).findIndex(m=>m.id===mapId); }
function codexSeparateStored(){ try{ const v = localStorage.getItem('bramblewood_codex_separate'); return v == null ? null : v === '1'; }catch(e){ return null; } }
function hofBlocked(d, defs){
  if(!isHofVariant(d)) return false;
  if(d.hallOfFame.draft) return true;
  if(d.hallOfFame.variant==='antique') return !antiqueCheck(d, defs || getCardDefs()).ok;
  return false;
}
function setDbPill(live, text){
  const pill = document.getElementById('dbPill');
  if(!live){ pill.style.display = 'none'; return; }
  pill.style.display = '';
  pill.classList.toggle('live', live);
  document.getElementById('dbPillText').textContent = text;
}
function mapLayoutOf(mapId){ return mapLayoutOverrides[mapId] || mapLayoutFileOf(mapId); }
function persistMapLayouts(){ try{ localStorage.setItem(MAP_LAYOUT_KEY, JSON.stringify(mapLayoutOverrides)); }catch(e){} }
async function refreshCloudCardAdmin(){
  const switched = cloudAdminUid !== cloudUserId; if(switched) cloudCardAdmin = false;
  if(!sbClient || !isSignedIn()){ cloudCardAdmin = false; return; }
  let data = null, error = null; try{ ({ data, error } = await cloudAnswer('admin', cloudUserId)); }catch(e){ error = e; }
  if(error){ if(switched) syncAdminModeToAccount(); if(cloudAdminTries < 3) setTimeout(refreshCloudCardAdmin, [3000, 10000, 30000][cloudAdminTries++]); else cloudAdminRecheck = true; return; }
  cloudAdminTries = 0; cloudAdminRecheck = false; cloudAdminUid = cloudUserId; cloudCardAdmin = data === true; try{ if(cloudCardAdmin) localStorage.removeItem(CLOUD_NOT_ADMIN_KEY); else localStorage.setItem(CLOUD_NOT_ADMIN_KEY, cloudUserId + ':' + cloudWeek()); }catch(e){}
  syncAdminModeToAccount();
  try{ if(cloudCardAdmin && localStorage.getItem(ADMIN_MODE_KEY) === null){ setAdminMode(true); if(currentTab==='play' && !matchState) renderPlay(); showToast('🛠️ Admin tools on: edit skirmishes from the map (✏️ / 🛠️ on a skirmish).', 'ok'); } }catch(e){}
  try{ if(document.getElementById('view-admin')) renderAdmin(); }catch(e){}
  try{ if(cloudCardAdmin && currentTab==='profile') renderProfile(); }catch(e){}
}
function ui27Away(){ try{ if(typeof document !== 'undefined' && document.hidden) return true; return (typeof performance !== 'undefined' ? performance.now() : Date.now()) - ui27BackAt < UI27_BACK_MS; }catch(e){ return false; } }
function sandGustLoop(sc, env){
  const G = SAND_GUST, R = env.rand || Math.random; let last = null;
  const book = (fn, s)=>{ const i = sc.timers.indexOf(last); if(i >= 0) sc.timers.splice(i, 1); last = env.setTimeout(fn, s * 1000); sc.timers.push(last); };
  const tick = ()=>{ if(!sc.alive) return;
    const p = sandGustPlan(R, env.G && env.G()), lv = env.sfx ? env.sfx() : 1;
    if(lv > 0){ p.gain *= lv; try{ env.play(p); }catch(e){} }
    book(tick, p.dur + p.gap); };
  book(tick, G.firstMin + R() * (G.firstMax - G.firstMin));
}
function lvl11LaterRows(d){ const b = (typeof copyBaseDef === 'function' && copyBaseDef(d.derivedFrom || d.id)) || d, ls = (b && b.levelSkills) || d.levelSkills; if(!ls) return [];
  const L = Number.isFinite(Number(d.level)) ? Number(d.level) : cardBaseLevel(b); return ui18CardSkillKeys({levelSkills: ls}).filter(x=> x.lvl > L); }
function resetTextFilters(root, opts){
  resetTextFilterState();
  const cleared = [];
  try{ (root || document).querySelectorAll(TEXT_FILTER_SEL).forEach(el=>{ el.setAttribute('autocomplete', 'off'); if(el.value !== ''){ el.value = ''; cleared.push(el); } }); }catch(e){}
  if(!(opts && opts.silent)) cleared.forEach(el=>{ try{ el.dispatchEvent(new Event('input', {bubbles:true})); }catch(e){} });
  return cleared.length;
}
function cardKindTip(k){ return k === 'baby' ? TX('ui.ui13-kind-tip-baby') : k === 'faction' ? TX('ui.ui13-kind-tip-faction') : TX('ui.ui13-kind-tip-base'); }
function codexShell(){
  if(codexSubTab==='forge') return `<div id="codexBody"></div>`;
  return `
  <div class="codex-sub-tabs">
    ${cxTab('browse', '📇', 'Browse')}
    ${cxTab('brambles', '🌿', 'Brambles')}
    ${tabOpen('skillcodex') ? cxTab('skills', '📘', 'Skills') : ''}
    ${tabOpen('mapcodex') ? cxTab('maps', '🗺️', 'Maps') : ''}
    ${cxTab('halloffame', '🏛', 'Hall of Fame')}
    ${cxTab('puzzles', '🧩', TX('ui.pz-codex-tab'))}
    ${''  }
    ${adminModeEnabled ? cxTab('reference', '📚', 'Reference') : ''}
    ${adminModeEnabled ? cxTab('deleted', '🗑', 'Deleted') + cxTab('txns', '🧾', 'Log') : ''}
    <!-- 2026-09-26 (#2, "add a quick button to codex from deck view... and same from codex to
         deck"): a direct cross-nav shortcut in the same top-right corner Play's own sub-tab row
         already uses for its Home/Settings pair (margin-left:auto pushes it right within this
         same flex row — see .codex-sub-tabs's plain display:flex, no restructuring needed). -->
    <button class="btn small ghost subnav-right-btn" id="codexToDeckBtn" title="${escapeAttr(TX('ui.uiux1b-go-deck'))}" aria-label="${escapeAttr(TX('ui.uiux1b-go-deck'))}">🃏</button>
  </div>
  <div id="codexBody"></div>
  <div id="codexScore" class="cx-score-wrap"></div>`;  
}
function pixelReveal(ms){
  if(!fxAtLeast('med')) return;
  if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas'); cv.className = 'pixel-reveal'; cv.setAttribute('aria-hidden', 'true');
  const W = innerWidth, H = innerHeight, CELL = Math.max(28, Math.round(Math.min(W, H) / 16));
  cv.width = Math.ceil(W / CELL); cv.height = Math.ceil(H / CELL);
  const g = cv.getContext('2d'); g.fillStyle = '#1b2418'; g.fillRect(0, 0, cv.width, cv.height);
  document.body.appendChild(cv);
  const cells = []; for(let y = 0; y < cv.height; y++) for(let x = 0; x < cv.width; x++) cells.push([x, y, Math.random() + (Math.abs(x - cv.width/2) + Math.abs(y - cv.height/2)) / (cv.width + cv.height) * 0.9]);
  cells.sort((a, b)=> a[2] - b[2]);
  const t0 = performance.now(), total = cells.length; let done = 0; ms = ms || 520;
  const step = now=>{
    const want = Math.min(total, Math.ceil(total * Math.min(1, (now - t0) / ms)));
    for(; done < want; done++) g.clearRect(cells[done][0], cells[done][1], 1, 1);
    if(done < total) requestAnimationFrame(step); else cv.remove();
  };
  requestAnimationFrame(step);
}
function saveCodexFilters(){ const o = Object.assign({}, codexFilter); delete o.showTest; uiStickySave('codex', o); }
function codexReloadSticky(){ try{ const o = uiSticky('codex'); delete o.showTest; Object.assign(codexFilter, o); codexViewMode = codexViewModeStored(); codexSeparate = codexSeparateStored(); codexFlatById = localStorage.getItem('bramblewood_codex_flat_v1') === '1'; }catch(e){} }
function u4WireToggles(root){
  if(!root) return;
  root.querySelectorAll('.u4-switch input[type=checkbox]').forEach(i=>{ const sync = ()=>{ const l = i.closest('.u4-switch'); if(l) l.classList.toggle('is-on', i.checked); }; sync(); i.addEventListener('change', sync); });
  U4_FILTER_SELECTS.forEach(id=>{ const s = root.querySelector('#' + id); if(s){ u4MarkSelect(s); s.addEventListener('change', ()=> u4MarkSelect(s)); } });
}
function ui18LateSkillFlags(id, d){
  try{ if(!d) return '';
    const b = copyBaseDef(id) || d, ls = b.levelSkills; if(!ls) return '';
    const seen = ui18SeenSkillKeys(), gated = (()=>{ const ra = cardRevealAfter(d); return !!(ra && !revealAfterMet(ra)); })(), rows = [];
    ui18CardSkillKeys({levelSkills: ls}).forEach(x=>{ if(x.lvl < 1) return; const known = adminModeEnabled || (!gated && seen.has(x.key) && !skillHiddenNow(x.key)); rows.push({lvl:x.lvl, name: known ? (skillDefOf(x.key).label) : '?', icon: known ? (SKILL_ICON[x.key] || '') : ''}); });
    if(!rows.length) return '';
    const txt = r=> `${r.icon ? r.icon + ' ' : ''}${r.name} ${TX('ui.codex-skill-lvl', {n: r.lvl})}`, tip = rows.map(r=> `${r.name}: ${TX('ui.codex-skill-lvl-tip', {n: r.lvl})}`).join('\n');
    return `<span class="cx-lvlsk" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">${rows.slice(0, 2).map(r=> `<i>${escapeHtml(txt(r))}</i>`).join('')}${rows.length > 2 ? '<i>+' + (rows.length - 2) + '</i>' : ''}</span>`;
  }catch(e){ return ''; }
}
function codexSkillName(key){ const p = skillDefOf(key); return (p && p.label) || key; }
function skillPickerChipsHTML(list, on){
  return `<div class="cx-skill-groups"><b>${escapeHtml(TX('ui.tx-skill-groups'))}</b><small>${escapeHtml(TX('ui.tx-skill-groups-hint'))}</small></div>`
    + `<div class="cx-skill-chips is-groups">${(ui18MysteryCount() || on.has(UI18_MYSTERY)) ? `<button type="button" class="chip cx-sk-chip is-group is-mystery" data-cxskill="${UI18_MYSTERY}" aria-pressed="${on.has(UI18_MYSTERY)}" title="${escapeAttr(TX('ui.codex-skill-mystery-tip'))}">? ${escapeHtml(TX('ui.codex-skill-mystery'))}</button>` : ''}${SKILL_AGGREGATES.map(a=> `<button type="button" class="chip cx-sk-chip is-group" data-cxskill="agg:${a.id}" aria-pressed="${on.has('agg:' + a.id)}">${a.icon} ${escapeHtml(a.label())}</button>`).join('')}</div>`
    + (list.length ? `<div class="cx-skill-chips">${list.map(s=> `<button type="button" class="chip cx-sk-chip" data-cxskill="${escapeAttr(s.key)}" aria-pressed="${on.has(s.key)}">${s.icon} ${s.key === 'fireBolt'   ? escapeHtml(s.name) : skillNameHTML(s.key, s.name)}</button>`).join('')}</div>` : `<p class="cx-skill-none">${escapeHtml(TX('ui.codex-skill-none'))}</p>`);
}
function albumLayout(){
  const host = document.getElementById('codexBody'), w = (host && host.clientWidth) || window.innerWidth || 1200;
  return w >= 960 ? {pages:2, cols:4, rows:4, key:'2x16'} : {pages:1, cols:4, rows:4, key:'1x16'};
}
function hallOfFameTabHTML(){
  const defs = getCardDefs();
  const every = Object.values(defs).filter(d=> isHofVariant(d) && d.hallOfFame.variant === 'antique' && (adminModeEnabled || !isCardHiddenForPlayer(d)));
  const list = every.filter(d=> adminModeEnabled || !d.hallOfFame.draft).reverse();
  const entry = d=>{
    const base = defs[d.hallOfFame.baseId], chk = antiqueCheck(d, defs);
    return `<div class="hof-entry">
      <div class="hof-tile">${cardTileHTML(d, {extraClass: 'hof-antique', inPlay: true})}<span class="hof-ribbon hof-ribbon-antique">🏺 Antique</span></div>
      <div class="hof-meta">
        ${base ? `<div>Revived from <b>${escapeHtml(base.name)}</b></div>` : ''}
        ${d.hallOfFame.improvement ? `<div class="hof-improve">⬆ ${escapeHtml(d.hallOfFame.improvement)}</div>` : ''}
        ${d.hallOfFame.draft ? `<div class="hof-draft">Draft — not live yet</div>` : ''}
        ${adminModeEnabled && !chk.ok ? `<div class="hof-warn">⚠ ${escapeHtml(chk.reason)}</div>` : ''}
      </div></div>`;
  };
  const slot = `<div class="hof-slot" aria-hidden="true">?</div>`, waiting = Math.max(3, every.length - list.length);
  return `<div class="panel hof-panel"><div class="hof-first">${list[0] ? entry(list[0]) : `<div class="hof-slot is-big" role="img" aria-label="${escapeAttr(TX('ui.codex2-hof-soon'))}">🏺</div>`}<p class="hof-soon">${escapeHtml(TX('ui.codex2-hof-soon'))}</p></div>
    <div class="hof-grid">${list.slice(1).map(entry).join('') + slot.repeat(waiting)}</div></div>`;
}
function cssLum(c){ const m = String(c || '').match(/rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+))?/); if(!m) return null;
  if(m[4] != null && +m[4] < .05) return null; const f = v=>{ v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
  return .2126 * f(+m[1]) + .7152 * f(+m[2]) + .0722 * f(+m[3]); }
function loadBattlefieldBgOverride(){ try{ return localStorage.getItem(BATTLEFIELD_BG_KEY) || 'auto'; }catch(e){ return 'auto'; } }
function nmWidthEm(name){ name = String(name || '');
  try{ if(NM_W_CACHE.has(name)) return NM_W_CACHE.get(name);
    if(typeof document !== 'undefined' && document.fonts && (nmFontOk || (nmFontOk = document.fonts.check('700 20px "Baloo 2"')))){ nmCtx = nmCtx || document.createElement('canvas').getContext('2d'); nmCtx.font = '700 100px "Baloo 2"' + (document.documentElement.lang && document.documentElement.lang !== 'en' ? ', ' + (getComputedStyle(document.body).fontFamily || 'sans-serif') : ''); const w = nmCtx.measureText(name).width / 100; NM_W_CACHE.set(name, w); return w; } }catch(e){}
  let w = 0; for(const ch of name){ w += /[iIl1j.,'’:;!|]/.test(ch) ? .3 : /[ftr\- ]/.test(ch) ? .36 : /[mwMW@]/.test(ch) ? .75 : /[A-Z]/.test(ch) ? .63 : .52; } return w; }
function armorN(v){ return v === true ? 1 : Math.max(0, Math.round(Number(v)||0)); }
function shieldSVG(cls, magic){ const mark = (cls === 'amend-up' ? SHIELD_MARK.up : cls === 'amend-down' ? SHIELD_MARK.down : '') || (magic ? SHIELD_MARK.magic : '');
  return `<svg class="sh${cls ? ' ' + cls : ''}" viewBox="0 0 20 22" aria-hidden="true"><path d="M10 1.2 18.8 3.6V11c0 4.9-3.7 8.2-8.8 10-5.1-1.8-8.8-5.1-8.8-10V3.6z"/><path class="half" d="M10 1.2 18.8 3.6V11c0 4.9-3.700 8.200-8.800 10z"/>${mark}</svg>`; }
function eng27HelmetGone(bopts){ try{ const lv = bopts && bopts.live; if(!lv || lv.uid == null) return false; const lc = currentCardByUidSafe(lv.uid); return !!((lc && lc.helmetGone) || lv.helmetGone); }catch(e){ return false; } }
function pips3Scale(){ let s = 1; try{ s = Math.max(1, Math.min(5, Number(matchState && matchState.speedMult) || 1)); }catch(e){} return s; }
function plannedSkillEntries(){
  return PLANNED_SKILLS.slice().sort((a, b)=> a.name.localeCompare(b.name)).map(p=>{ const txt = p.tbc ? TX('ui.codexsk1-tbc') + ' ' + TX('ui.codexsk1-' + p.tbc) : TX('ui.codexsk1-' + p.id);
    return {ch:'pl', key:'planned-' + p.id, planned:true, fav:!!p.fav, icon:'🧭', name:p.name, html:escapeHtml(txt), ans:'', find:(p.name + ' ' + TX('ui.codexsk1-tag') + ' ' + txt).toLowerCase()}; });
}
function bookLayout(){ const host = document.getElementById('codexBody'), w = (host && host.clientWidth) || window.innerWidth || 1200; return w >= 900 ? {pages:2, key:'2'} : {pages:1, key:'1'}; }
function bookStrip(S){
  const bar = document.getElementById('bkAz'); if(!bar) return;
  const ch = BOOK_CHAPTERS.filter(c=> S.chStart[c.ch] != null), go = (p, label, cls)=> `<button type="button" data-bkgo="${p}" aria-label="${escapeAttr(label)}" title="${escapeAttr(label)}">${cls}</button>`;
  bar.innerHTML = (ch.length > 1 ? ch.map(c=> go(S.chStart[c.ch], c.title(), c.icon)).join('') : '') + Object.keys(S.az).sort().map(L=> go(S.az[L], L, escapeHtml(L))).join('');
  bar.querySelectorAll('[data-bkgo]').forEach(b=> b.addEventListener('click', ()=> bookGo(+b.dataset.bkgo)));
}
function bookDraw(){
  const S = codexBookState, book = document.getElementById('bkBook'); if(!S || !book || !S.pages) return;
  const per = S.L.pages, total = S.pages.length;
  skillBookPage = Math.max(0, Math.min(skillBookPage, total - 1)); skillBookPage -= skillBookPage % per;
  try{ uiStickySave('skills', {page: skillBookPage}); }catch(e){}
  book.innerHTML = bookSpreadHTML(S.pages, skillBookPage, per, per === 2);
  const bar = document.getElementById('bkPager'); if(bar){ bar.innerHTML = codexPagerNavHTML('book', skillBookPage, per, total, null) + (per === 2 ? '' : codexEdgeTabsHTML(skillBookPage, per, total)); bar.querySelectorAll('[data-turn]').forEach(b=> b.addEventListener('click', ()=> bookTurn(b.dataset.turn))); }
  book.querySelectorAll('[data-turn]').forEach(b=> b.addEventListener('click', ()=> bookTurn(b.dataset.turn)));
  book.querySelectorAll('[data-bkopen]').forEach(b=>{ const go = ()=>{ if(Date.now() - codexSwipedAt <= 400) return; if(cxSide && cxSide.key === b.dataset.bkopen) cxSideClose(); else openSkillDetails(b.dataset.bkopen); };
    b.addEventListener('click', go); b.addEventListener('keydown', ev=>{ if(ev.key === 'Enter' || ev.key === ' '){ ev.preventDefault(); go(); } }); });
  codexTurnFn = bookTurn;
  cxSideMark();
}
function mcxStripScroll(host){ const cur = host.querySelector('.mx-pip[aria-current]'); if(cur) cur.parentNode.scrollLeft = cur.offsetLeft - cur.parentNode.clientWidth / 2; }
function diffSummary(before, after){
  const fields = [['cost','Cost'],['wait','Wait'],['attack','Attack'],['health','Health'],['name','Name'],['archetype','Archetype']];
  const changes = [];
  fields.forEach(([k,label])=>{ if(JSON.stringify(before[k])!==JSON.stringify(after[k])) changes.push(`${label} ${before[k]}→${after[k]}`); });
  if(JSON.stringify(before.effects||{})!==JSON.stringify(after.effects||{})) changes.push('abilities changed');
  return changes.length ? changes.join(', ') : 'no stat changes';
}
function tallyCardStats(side, stats, eventLists){
  const defs = getCardDefs(), out = {}, N = CARD_STATS_FIELDS.length, IX = CARD_STATS_IX;
  const row = id=>{ id = String(id || '').split('~')[0]; if(!id || !defs[id]) return null; return out[id] || (out[id] = new Array(N).fill(0)); };
  Object.keys(stats || {}).forEach(key=>{ const s = stats[key]; if(!s || s.side !== side) return; const r = row(s.defId); if(!r) return;
    CARD_STATS_FIELDS.forEach((f, i)=>{ if(f.stat) r[i] += Math.max(0, Math.round(Number(s[f.stat])) || 0); }); });
  (eventLists || []).forEach(list=> (list || []).forEach(e=>{ if(!e || e.side !== side) return; let r;
    switch(e.type){
      case 'heal': if((r = row(e.attDefId))) r[IX.hl] += Math.max(0, Math.round(Number(e.amount)) || 0); break;
      case 'revive': if((r = row(e.defId))) r[IX.rv]++; break;
      case 'ready': if((r = row(e.defId))) r[IX.rd]++; break;
      case 'arrow': case 'bolt': if((r = row(e.defId))) r[IX.sh]++; break;
      case 'fireball': if((r = row(e.attDefId))) r[IX.sh]++; break;
    } }));
  Object.keys(out).forEach(id=>{ const r = out[id]; if(r.some(x=> x > 0)){ r[IX.mt] = 1; out[id] = cardStatsTrim(r); } else delete out[id]; });
  return out;
}
function card2View(defId, opts){
  const d0 = getCardDefs()[defId];
  if(opts.unit){ const d = d0; return d && {kind:'unit', d, id: d.derivedFrom || defId, level: d.level != null ? Number(d.level) : cardBaseLevel(d)}; }
  if(!d0) return null;
  if(opts.shownLevel != null && isFinite(opts.shownLevel)) return {kind:'enemy', d: defAtShownLevel(defId, opts.shownLevel), id: defId, level: Number(opts.shownLevel)};
  if(!opts.codex && !opts.generic){
    try{ if(copyModelOn()) copyModelSync(defId); }catch(e){}
    const a = (myCardCopies[defId] || []).filter(Boolean), c = (opts.copy && a.find(x=> x.uid === opts.copy)) || a[bestCopyIdx(defId)];
    if(c){ const level = copyLevel(defId, c), gem = socketGemOfCopy(defId, c); return {kind:'copy', d: copyDefAt(defId, level, gem) || d0, id: defId, level, gem, copy: c}; }
  }
  const b = copyBaseDef(defId); if(!b) return {kind:'card', d: d0, id: defId};
  const hi = card2MaxLevel(defId), lo = Math.min(cardBaseLevel(b), hi), pick = opts.level != null ? opts.level : codexLevelMode() === 'best' ? hi : lo, level = Math.max(lo, Math.min(hi, pick));
  return {kind:'card', d: Object.assign({}, defAtShownLevel(defId, level), {locked: d0.locked}), id: defId, level, lo, hi};
}
function openCardDetail(defId, opts){
  opts = opts || {};
  const fromCodex = !!opts.codex, v = card2View(defId, opts), d0 = getCardDefs()[defId];
  const d = v && v.d && (v.kind === 'unit'   ? maskHiddenSkills(bt3Foe(v.d)) : v.d), overlay = document.getElementById('cardDetailOverlay');
  if(!d || !overlay) return;
  if(cardDetailCtl){ try{ cardDetailCtl.destroy(); }catch(e){} cardDetailCtl = null; }
  cardDetailOpenId = defId;
  const ownsFoil = (typeof myCardCopies !== 'undefined') && (myCardCopies[defId] || []).some(c=>c && c.foil);
  const isUnit = v.kind === 'unit', c2 = v.copy, baseId = v.id;
  const worn = isUnit ? '' : (p3WornFinish(d, null).match(/holo-[a-z]+/) || [''])[0];
  const foil = c2 ? !!c2.foil : !isUnit && ownsFoil;
  const cdSt = {finish: worn || (foil ? holoClass(d).replace('is-holo','').trim().split(/\s+/)[0] : ''), shiny: c2 ? !!c2.shiny : !!(isUnit && opts.unit.shiny), slow: true  };
  if(c2) cdSt.skin = c2.skin || null;
  if(isUnit){ cdSt.skin = opts.unit.skin; cdSt.skins = []; cdSt.theirs = true; }
  const lines = describeEffects(d, null, {terse:true});
  const mechLine = inferMechanicLine(d);
  const abilityHTML = lines.length
    ? (mechLine!=='none'
        ? `<div class="mech-wrap mech-${mechLine}"><span class="mech-tag">${mechLine==='grace'?'🕊️ Ecclesia · Grace':mechLine==='exile'?'🌫 Scrapper · Exile':mechLine==='evolution'?'🧬 ' + escapeHtml(TX('ui.arch-evomax'))  :'😈 Devilry'}</span>${abilityListHTML(lines, ui33TriggerGloss(d.effects))}</div>`
        : `${abilityListHTML(lines, ui33TriggerGloss(d.effects))}`)
    : '<p class="panel-sub">No special abilities — a plain stat card.</p>';
  const noteHTML = d.creatorNote && (adminModeEnabled || !/\b20\d\d-\d\d-\d\d\b/.test(d.creatorNote))
    ? `<p class="creator-note">“${escapeHtml(d.creatorNote).replace(/\n/g,'<br>')}” <span class="creator-note-sig">— Jz</span></p>`
    : '';
  const rar = rarityLabelOf(d.rarity || 'common');
  const chips = [`<span class="cd-chip cd-rar rar-${escapeAttr(String(d.rarity||'common'))}">${escapeHtml(rar)}</span>`, cardKindChipHTML(d)  , ['series0', d.kind === 'baby' ? 0 : 'factions'].includes(cardSeriesOf(d)) ? '' : cardSeriesChipHTML(d)  ]
    .concat((d.species||[]).slice(0,2).map(sp=> `<span class="cd-chip cd-species" title="${escapeAttr(SPECIES_PHYLUM[sp] && SPECIES_PHYLUM[sp] !== sp ? sp + ' · ' + SPECIES_PHYLUM[sp] : sp)}">${speciesIcon(sp)} ${escapeHtml(sp)}</span>`))
    .concat(animalChipsHTML(d))
    .concat(d.token ? ['<span class="cd-chip">Token</span>'] : [])
    .concat((()=>{ const mo = d.mimicOf && getCardDefs()[d.mimicOf]; return mo ? [`<span class="cd-chip">🪞 ${escapeHtml(TX('ui.mimic-copying', {name: mo.name}))}</span>`] : []; })())
    .concat(v.kind === 'card' && v.hi > v.lo || v.level == null ? [] : [`<span class="cd-chip c2-lv">${escapeHtml(TX('ui.nf-copy-level', {n: v.level}))}</span>`])
    .concat(c2 ? [`<span class="cd-chip c2-who">${escapeHtml(TX('ui.card2-yours'))} · ${escapeHtml(forgeCopyTreatment(c2))}</span>`] : isUnit ? [`<span class="cd-chip c2-who">${escapeHtml(TX('ui.card2-theirs'))}</span>`] : []).join('');
  const spawnIds = (()=>{ const defsAll = getCardDefs(), txt = JSON.stringify(d.effects||{}) + JSON.stringify(d.triggers||[]) + JSON.stringify(d.onDeath||'') + JSON.stringify(d.spawn||'');
    return [...new Set((txt.match(/"([a-z0-9][a-z0-9-]{2,60})"/g)||[]).map(x=> x.slice(1, -1)))].filter(x=> x !== d.id && defsAll[x] && !defsAll[x].test).slice(0, 2); })();
  const spawnHTML = spawnIds.length ? `<aside class="cd-spawns" aria-label="Cards it brings">${spawnIds.map(id=>{ const sd = getCardDefs()[id], sl = describeEffects(sd);
      return `<div class="cd-spawn"><h3>Brings</h3>${cardTileHTML(sd, {inPlay:true})}${sl.length ? `<div class="cd-spawn-ab">${abilityListHTML(sl)}</div>` : '<p class="panel-sub">A plain stat card.</p>'}</div>`; }).join('')}</aside>` : '';
  const usage = isUnit ? '' : cardUsageStatsHTML(baseId), record = isUnit ? '' : cardRecordHTML(baseId);
  const statsHTML = (usage ? `<div class="cd-stats-block">${usage}</div>` : '') + record;
  overlay.innerHTML = `<div class="modal card-detail-card ${spawnIds.length ? 'has-spawns' : ''} ${mechLine === 'devilry' || mechLine === 'grace' ? 'cd-grp-' + mechLine : ''}">
      <button type="button" class="modal-close-btn cd-x-solo" id="cdCloseXBtn" title="Close" aria-label="Close">✕</button>
      <div class="cd-grid">
      ${''  }
      <div class="card-pop-visual cd-dc"><div class="dc-slot"></div>${foil   ? '<span class="cd-foil-chip" title="You own a foil copy — move the pointer over the card (or tilt your phone)">✨ Foil</span>' : ''}${detailBarHTML(d, cdSt)}${card2LevelsHTML(v)}</div>
      <div class="cd-info">
      ${''  }
      <h2 class="cd-name sr-only">${escapeHtml(d.name||'')}</h2>
      <div class="cd-chips">${chips}</div>
      ${creatureRankText(d) ? `<div class="cd-where cd-rank"><span class="cd-where-k">Rank</span> ${escapeHtml(creatureRankText(d))}</div>` : ''}
      ${cardSocketDetailHTML(baseId, d, c2 ? {gem: v.gem} : isUnit ? {gem: d.socketGem || null} : null)  }
      <div class="cd-abilities"><h3 class="sr-only">Abilities</h3>${abilityHTML}${eng28LaterSkillsHTML(d)  }</div>
      ${fromCodex ? neCodexCopiesHTML(defId) : ''  }
      ${d.flavor?`<div class="flavor">${d.flavor}</div>`:''}
      ${noteHTML}
      ${c2 ? `<button type="button" class="c2-generic" id="c2GenericBtn">${escapeHtml(TX('ui.card2-generic'))} ›</button>` : ''}
      ${statsHTML ? `<details class="cd-stats-more"><summary>${escapeHtml(TX('ui.deck2-stats'))}</summary>${statsHTML}</details>` : ''}
      ${isUnit ? '' : adminModeEnabled ? codexPlacementHTML(d) + artReviewDetailHTML(d0 || d)   : `<div class="cd-where"><span class="cd-where-k">Where to get it</span> ${escapeHtml(cardWhereToGetText(d))}</div>`}
      </div>
      ${spawnHTML}
      </div>
      ${adminModeEnabled && !isUnit ? '<div class="modal-actions"><button class="btn" id="cdEditBtn" type="button">✏️ Edit (Admin)</button><button class="btn" id="cdGetBtn" type="button" title="Admin: put a copy of this card in your Nest">🎁 Get this card</button></div>' : ''}
    </div>`;
  overlay.hidden = false;
  const onKey = e=>{ if(e.key==='Escape') close(); }, outsideClick = e=>{ if(e.target===overlay) close(); };
  if(cardDetailUnbind) cardDetailUnbind();
  cardDetailUnbind = ()=>{ document.removeEventListener('keydown', onKey); overlay.removeEventListener('click', outsideClick); cardDetailUnbind = null; };
  const close = ()=>{ overlay.hidden = true; overlay.innerHTML=''; cardDetailOpenId = null; if(cardDetailUnbind) cardDetailUnbind(); if(cardDetailCtl){ cardDetailCtl.destroy(); cardDetailCtl = null; }
    try{ window.BramblewoodShaders && BramblewoodShaders.foilOff(); }catch(e){}
    if(opts && opts.returnFocus && opts.returnFocus.isConnected && opts.returnFocus.focus) try{ opts.returnFocus.focus(); }catch(e){} };
  document.addEventListener('keydown', onKey);
  document.getElementById('cdCloseXBtn').addEventListener('click', close);
  overlay.addEventListener('click', outsideClick);
  const editBtn = document.getElementById('cdEditBtn');
  if(editBtn) editBtn.addEventListener('click', ()=>{ close(); if(opts && opts.codex && codexNavIds.includes(defId)) ceNavSet(codexNavIds, 'codex');   openCardEditor(defId); });
  { const gb = document.getElementById('cdGetBtn'); if(gb) gb.addEventListener('click', ()=>{ try{ unlockCardForPlayer(defId, 'adminGrant'); grantCardCopy && myUnlockedCardIds.has(defId); }catch(e){} invalidateCardDefs(); try{ SoundKit.unlock && SoundKit.unlock(); }catch(e){} showToast(TX('toast.is-in-your-nest', {v1: (getCardDefs()[defId]||{}).name || defId}), 'ok'); }); }
  cardDetailCtl = mountDetailView(overlay.querySelector('.cd-dc'), d, cdSt);
  try{ window.BramblewoodShaders && BramblewoodShaders.foil(shadersEnabled() && fxAtLeast('med') ? overlay.querySelector('.cd-dc .dc-front .ico') : null, {tier: cardRarityTier(d), shiny: !!cdSt.finish || (c2 || isUnit ? cdSt.shiny : typeof myCardCopies !== 'undefined' && (myCardCopies[defId] || []).some(c=> c && c.shiny))}); }catch(e){}
  overlay.querySelectorAll('[data-cdlv]').forEach(b=> b.addEventListener('click', ()=>{ const L = Number(b.dataset.cdlv); openCardDetail(defId, Object.assign({}, opts, {level: L})); const n = overlay.querySelector(`[data-cdlv="${L}"]`); if(n) n.focus({preventScroll:true}); }));
  { const g = overlay.querySelector('#c2GenericBtn'); if(g) g.addEventListener('click', ()=> openCardDetail(defId, Object.assign({}, opts, {copy: null, codex: true}))); }
  if(adminModeEnabled && !isUnit) wireCodexPlacement(defId);
  if(adminModeEnabled && !isUnit) wireArtReviewDetail(defId, ()=>{ if(cardDetailOpenId === defId && !overlay.hidden) openCardDetail(defId, opts); });
  if(adminModeEnabled && !bwDataReady('card-notes')){ let typed = false; overlay.addEventListener('input', ()=>{ typed = true; }, {once: true}); bwData('card-notes').then(()=>{ if(!typed && cardDetailOpenId === defId && !overlay.hidden) openCardDetail(defId, opts); }, ()=>{}); }
  const signInBtn = document.getElementById('cdSignInStatsBtn');
  if(signInBtn) signInBtn.addEventListener('click', ()=> requireSignIn('to track your usage stats', ()=> openCardDetail(defId, opts)));
  overlay.querySelectorAll('[data-ne-cx-copy]').forEach(b=> b.addEventListener('click', ()=>{ try{ SoundKit.shelfPick && SoundKit.shelfPick(); }catch(e){} openCardDetail(defId, {copy: b.dataset.neCxCopy, returnFocus: opts.returnFocus}); }));
  if(isSignedIn() && matchHistoryList===null){
    loadMatchHistory().then(()=>{
      if(cardDetailOpenId===defId && !overlay.hidden){
        openCardDetail(defId, opts);
      }
    });
  }
}
function rawCardDef(id){ return JSON.parse(JSON.stringify(liveCards[id] || CARD_DEFS_BASELINE[id] || null)); }
function openNodeRewardsEditor(mapId, nodeKey){
  const found = findConquestNode(mapId, nodeKey); if(!found) return;
  if(found.node.kind === 'tutorial') return openTutorialRewardsEditor(mapId, nodeKey, found.node);
  let overlay = document.getElementById('nodeRewardsOverlay');
  if(!overlay){ overlay = document.createElement('div'); overlay.id = 'nodeRewardsOverlay'; overlay.className = 'modal-overlay'; document.body.appendChild(overlay); }
  let q = '';
  const render = ()=>{
    const defs = getCardDefs();
    const current = nodeRewardCardIds(mapId, nodeKey);
    const matches = q.trim().length < 2 ? [] : Object.keys(defs)
      .filter(id=> !defs[id].test && !defs[id].token && !isEquipmentDef(defs[id]) && !isEasterEgg(defs[id])   && !current.includes(id) && defs[id].name.toLowerCase().includes(q.trim().toLowerCase()))
      .slice(0, 24);
    const srcNote = id=>{ const s = cardSourceOf(defs[id]); return s.kind==='unsorted' ? 'unassigned' : s.kind==='map' ? (s.node ? 'another node' : 'map, no node') : s.kind; };
    overlay.innerHTML = `<div class="modal node-rewards-modal">
      <div class="modal-head-row"><h2>✏️ Rewards — ${escapeHtml(found.node.name)}</h2><button class="modal-close-btn" id="nrClose" aria-label="Close">✕</button></div>
      <p class="panel-sub">${escapeHtml(conquestNodeLabel(mapId, nodeKey))}. Players get each of these cards the first time they clear this fight. Adding a card here moves its source to this node.</p>
      <div class="nr-current">${current.length ? current.map(id=>`<div class="nr-card">${cardTileHTML(defs[id], {inPlay:true})}<button type="button" class="btn small ghost nr-remove" data-id="${escapeAttr(id)}">Remove</button></div>`).join('') : '<p class="panel-sub">No reward cards yet.</p>'}</div>
      <div class="nr-tokens"><b>Placeholders</b> ${((found.node.rewardTokens)||[]).map((t, i)=> `<span class="nr-token">${(REWARD_TOKENS[t]||{}).icon||''} ${escapeHtml((REWARD_TOKENS[t]||{label:t}).label)} <button type="button" class="nr-tok-x" data-i="${i}" aria-label="Remove">✕</button></span>`).join('') || '<span class="panel-sub">none</span>'}
        ${Object.keys(REWARD_TOKENS).map(k=> `<button type="button" class="btn small ghost nr-tok-add" data-tok="${k}">+ ${REWARD_TOKENS[k].icon} ${REWARD_TOKENS[k].label}</button>`).join('')}
        <p class="panel-sub">A Faction Reward is a random card from the player's faction pool at their faction tier; a Faction Growth is the next card of the lowest rarity they don't have yet. With any placeholder set, this fight gives these instead of the default elite/boss faction card.</p></div>
      <div class="nr-tokens nr-danger"><b>⚠️ Danger cards</b> ${Object.keys(found.node.deck||{}).map(id=> defs[id] ? `<button type="button" class="nr-token nr-dg ${((found.node.dangerCards)||[]).includes(id) ? 'is-on' : ''}" data-id="${escapeAttr(id)}" aria-pressed="${((found.node.dangerCards)||[]).includes(id)}">${defs[id].icon||''} ${escapeHtml(defs[id].name)}</button>` : '').join('')}
        <p class="panel-sub">Ticked enemy cards always get a danger warning in this fight until the player has beaten them.</p></div>
      <input data-text-filter autocomplete="off" type="text" id="nrSearch" placeholder="Search a card to add…" value="${escapeAttr(q)}">
      <div class="nr-results">${matches.map(id=>`<button type="button" class="nr-result" data-id="${escapeAttr(id)}"><span>${defs[id].icon||''} ${escapeHtml(defs[id].name)}</span><span class="nr-src">${srcNote(id)}</span></button>`).join('')}</div>
    </div>`;
    overlay.hidden = false;
    document.getElementById('nrClose').addEventListener('click', ()=>{ overlay.hidden = true; overlay.innerHTML = ''; if(currentTab==='codex') renderCodex(); if(currentTab==='play') renderPlay(); });
    const search = document.getElementById('nrSearch');
    search.addEventListener('input', ()=>{ q = search.value; const pos = search.selectionStart; render(); const s2 = document.getElementById('nrSearch'); s2.focus(); s2.setSelectionRange(pos,pos); });
    overlay.querySelectorAll('.nr-result').forEach(b=> b.addEventListener('click', async ()=>{
      const raw = rawCardDef(b.getAttribute('data-id')); if(!raw) return;
      raw.source = {kind:'map', id:mapId, node:nodeKey};
      await saveCard(raw); q = ''; render();
    }));
    overlay.querySelectorAll('.nr-dg').forEach(b=> b.addEventListener('click', ()=>{ const id = b.getAttribute('data-id'); const cur = (((findConquestNode(mapId, nodeKey)||{}).node||{}).dangerCards || []).slice(); const k = cur.indexOf(id); if(k >= 0) cur.splice(k, 1); else cur.push(id); saveNodeField(mapId, nodeKey, 'dangerCards', cur.length ? cur : null); found.node = findConquestNode(mapId, nodeKey).node; render(); }));
    overlay.querySelectorAll('.nr-tok-add').forEach(b=> b.addEventListener('click', ()=>{ const cur = ((findConquestNode(mapId, nodeKey)||{}).node||{}).rewardTokens || []; saveNodeField(mapId, nodeKey, 'rewardTokens', cur.concat(b.getAttribute('data-tok'))); found.node = findConquestNode(mapId, nodeKey).node; render(); }));
    overlay.querySelectorAll('.nr-tok-x').forEach(b=> b.addEventListener('click', ()=>{ const cur = (((findConquestNode(mapId, nodeKey)||{}).node||{}).rewardTokens || []).slice(); cur.splice(Number(b.getAttribute('data-i')), 1); saveNodeField(mapId, nodeKey, 'rewardTokens', cur.length ? cur : null); found.node = findConquestNode(mapId, nodeKey).node; render(); }));
    overlay.querySelectorAll('.nr-remove').forEach(b=> b.addEventListener('click', async ()=>{
      const raw = rawCardDef(b.getAttribute('data-id')); if(!raw) return;
      delete raw.source;
      await saveCard(raw); render();
    }));
  };
  overlay.onclick = e=>{ if(e.target===overlay){ overlay.hidden = true; overlay.innerHTML = ''; } };
  render();
  setTimeout(()=>{ const s = document.getElementById('nrSearch'); if(s) s.focus(); }, 50);
}
function ceNavSet(ids, from){ const list = [...new Set((ids || []).filter(Boolean))]; ceNav = list.length > 1 ? {ids: list, from, visited: new Set(), base: null, armed: null} : null; }
function mechLineOnEitherBoard(m, line){
  if(!m || !m.players) return false;
  const defs = getCardDefs();
  for(const pid of [1,2]){
    const pl = m.players[pid]; if(!pl || !pl.row) continue;
    if((pl[line]||0) > 0) return true;
    const cards = [...pl.row.left, ...pl.row.center, ...pl.row.right];
    for(const c of cards){
      const def = defs[c.defId]; if(!def) continue;
      if(inferMechanicLine(def)===line) return true;
    }
  }
  return false;
}
function stoneOnEitherBoard(m){
  if(!m || !m.players) return false;
  const defs = getCardDefs();
  for(const pid of [1,2]){
    const pl = m.players[pid]; if(!pl || !pl.row) continue;
    const cards = [...pl.row.left, ...pl.row.center, ...pl.row.right];
    for(const c of cards){
      const def = defs[c.defId];
      if(def && def.effects && Array.isArray(def.effects.triggers) && def.effects.triggers.some(t=>t.do==='gainStone')) return true;
    }
  }
  return false;
}
function logMatchHistory(m){
  if(!sbClient || !isSignedIn()) return;
  const opponentLabel = (m.mode==='raidOnline' || m.mode==='raidOffline') ? ((m.raidBoss && m.raidBoss.name) || 'Raid Boss')
    : ((m.mode==='async' || m.mode==='pvp') && m.asyncGhost) ? m.asyncGhost.name
    : m.mode==='liveRanked' ? (m.liveOpponentName || 'Opponent')
    : 'AI Opponent';
  const result = m.winner===1 ? 'win' : (m.winner===2 ? 'loss' : 'draw');
  sbClient.from('match_history').insert({
    profile_id: cloudUserId, mode: m.mode, opponent_label: opponentLabel, result,
    rounds: m.round, log: (m.log||[]).filter(myPlay).map(ev=> ({type: 'play', side: 'A', defId: ev.defId})),
  }).then(({error})=>{ if(!error && Math.random() < 0.1) trimMatchHistory(); }, ()=>{});
}
async function trimMatchHistory(){
  if(!sbClient || !cloudUserId) return;
  try{
    const { data } = await sbClient.from('match_history').select('id').eq('profile_id', cloudUserId).order('played_at', {ascending:false});
    if(!data || data.length<=30) return;
    const staleIds = data.slice(30).map(r=>r.id);
    if(staleIds.length) await sbClient.from('match_history').delete().in('id', staleIds);
  }catch(e){   }
}
async function loadMatchHistory(){
  if(!sbClient || !isSignedIn()){ matchHistoryList = []; return; }
  try{
    const { data, error } = await sbClient.from('match_history').select('result, log').eq('profile_id', cloudUserId).gte('played_at', MATCH_HISTORY_SINCE).order('played_at', {ascending:false}).limit(30);
    if(error) throw error;
    matchHistoryList = data || []; matchHistoryError = false;
  }catch(e){ matchHistoryList = []; matchHistoryError = true; }
  if(currentTab==='profile') renderProfile();
}
function ownedCardIds(defs){ defs = defs || getCardDefs(); const out = new Set(), add = id=>{ const d = defs[id]; if(d && id.indexOf('~') < 0 && !d.derivedFrom && !d.test && !d.token && !d.hero && d.cardType !== 'materia') out.add(id); };
  if(myUnlockedCardIds) myUnlockedCardIds.forEach(add); Object.keys(myCardCopies || {}).forEach(id=>{ if((myCardCopies[id] || []).length) add(id); }); return out; }
function loadClaimedAchievements(){
  try{ const raw = localStorage.getItem('bramblewood_arena_achievements'); if(raw){ const arr = JSON.parse(raw); if(Array.isArray(arr)) return new Set(arr); } }catch(e){}
  return new Set();
}
function ui36CardsRowHTML(def, st){
  const n = ui36AchvCardCount(def); if(!n) return '';
  const defs = getCardDefs(); let chips, label;
  if(st.claimed){
    const got = (ui36AchvCards()[def.id] || []).filter(id=> defs[id]);
    chips = got.length ? got.map(id=> cardChipHTML(defs[id], {})).join('') : Array.from({length: n}, ()=> cardChipHTML({rarity: 'common'}, {mystery: true})).join('');
    label = TX('ui.ui36-cards-got', {n});
  }else{
    chips = ui36NextRarities(n).map(r=> cardChipHTML({rarity: r}, {mystery: true, label: TX('ui.ui36-next-card', {rarity: rarityDef(r).label})})).join('');
    label = TX('ui.ui36-cards-prize', {n});
  }
  return `<div class="achv-cards" role="group" aria-label="${escapeAttr(label)}" title="${escapeAttr(TX('ui.ui36-cards-tip'))}"><span class="achv-cards-row">${chips}</span></div>`;
}
function walletRec(uid){ const v = walletAny(); return v && uid && v.uid === uid && v.at && v.b && Array.isArray(v.s) ? v : null; }
function walletAdopt(){ let t = null; try{ t = localStorage.getItem(WALLET_TEXT_KEY); }catch(e){} if(!t || t === walletTab) return; walletTab = t; myCurrencies = loadCurrencies(); try{ cheat2Rebase(myCurrencies); }catch(e){} }
function walletIdle(){ return Promise.race([cloudCurPushInFlight || 0, new Promise(res=> setTimeout(res, 5000))]); }
function net1CardRowKey(r){ return (Number(r.level) || 0) + '|' + (r && 'copies' in r ? net1Stable(r.copies) : '-'); }
function deckSyncKey(base){ return base + ':' + (cloudUserId || 'guest'); }
function deckSyncWrite(key, v){ try{ localStorage.setItem(key, JSON.stringify(v)); }catch(e){} }
function setDeckSyncState(s){ deckSyncState = s; }
function fix3SetSignupPending(uid){ try{ if(uid) localStorage.setItem(FIX3_SIGNUP_PENDING_KEY, String(uid)); else localStorage.removeItem(FIX3_SIGNUP_PENDING_KEY); }catch(e){} }
async function cloudLinkEmail(email, password){
  if(!sbClient) throw new Error('Cloud sync is not available right now.');
  let data, error;
  if(cloudUserId && cloudIsAnonymous){
    ({ data, error } = await sbClient.auth.updateUser({ email, password }, { emailRedirectTo: fix3AuthRedirectUrl() }));
  } else {
    ({ data, error } = await sbClient.auth.signUp({ email, password, options: { emailRedirectTo: fix3AuthRedirectUrl() } }));
  }
  if(error) throw error;
  if(data && data.user && !data.session && !(cloudUserId && cloudIsAnonymous)){ fix3SetSignupPending(data.user.id); fix3RememberAuthReturn(); return data; }
  cloudIsAnonymous = false;
  if(data && data.user) await applySessionIdentity(data.user);
  try{ await Promise.all([cloudPushCurrencies(), cloudPushCardLevels(), cloudPushDecks(true), cloudPushRating()]); }catch(e){}
  try{ livePushProgress(true); }catch(e){}
  fix3SetSignupPending(null);
  cloudReady = true;
  setCloudPill(true, 'Cloud sync active');
  return data;
}
function gsiLoad(timeoutMs){
  if(typeof window !== 'undefined' && window.google && window.google.accounts && window.google.accounts.id) return Promise.resolve(window.google);
  if(gsiLoadPromise) return gsiLoadPromise;
  gsiLoadPromise = new Promise((resolve, reject)=>{
    let done = false; const fail = why=>{ if(done) return; done = true; gsiLoadPromise = null; reject(new Error(why)); };
    const t = setTimeout(()=> fail('timeout'), timeoutMs || 8000);
    try{
      const sc = document.createElement('script'); sc.src = GSI_SRC; sc.async = true; sc.defer = true;
      sc.onload = ()=>{ if(done) return; if(window.google && window.google.accounts && window.google.accounts.id){ done = true; clearTimeout(t); resolve(window.google); } else { clearTimeout(t); fail('no google.accounts.id'); } };
      sc.onerror = ()=>{ clearTimeout(t); try{ sc.remove(); }catch(e){} fail('load error'); };
      document.head.appendChild(sc);
    }catch(e){ clearTimeout(t); fail('load error'); }
  });
  return gsiLoadPromise;
}
async function gsiSha256Hex(text){ const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)); return [...new Uint8Array(buf)].map(b=> b.toString(16).padStart(2, '0')).join(''); }
function requireSignIn(reason, onSuccess){
  if(isSignedIn() || (/packs$/.test(reason) && packsOpen())){ onSuccess(); return; }
  if(!BW.signIn){ showToast(TX('ui.plat-no-online'), 'warn'); return; }
  authGatePendingAction = onSuccess;
  openAuthGateModal(reason);
}
function profileUpgradesHTML(){
  const rows = FACILITY_UPGRADE_PLACES.filter(f=> featureUnlockedSafe(f.place)).map(f=>{ const u = facilityUpgradeState(f.place);
    return `<button type="button" class="pf-upg-row ${u.ready ? 'is-ready' : ''}" data-facility-upgrades="${f.place}" title="${escapeAttr(TX('ui.upg-sum-open'))}"><span class="pf-upg-ico" aria-hidden="true">${f.icon}</span><b>${escapeHtml(f.label)}</b><small>${escapeHtml(TX('ui.upg-sum-steps', {n: u.done, of: u.of}))}</small>${u.ready ? `<em>${escapeHtml(TX('ui.upg-sum-ready'))}</em>` : ''}<span class="pf-go" aria-hidden="true">›</span></button>`; }).join('');
  if(!rows) return '';
  return `<div class="panel pf-upgrades"><h3>${escapeHtml(TX('ui.upg-sum-title'))}</h3>${rows}</div>`;
}
function raidTicketBox(){ let cyc = null; try{ const v = localStorage.getItem(RAID_TICKET_CYCLE_KEY); cyc = v == null ? null : Number(v); }catch(e){}
  return {n: myCurrencies.raidPoints, at: myCurrencies.raidPointsUpdatedAt ? new Date(myCurrencies.raidPointsUpdatedAt).getTime() : NaN, cycle: cyc}; }
function forgeCurveOf(d){
  const from = cardBaseLevel(d), top = cardMaxLevel(d) === 10 ? 11 : cardMaxLevel(d), e = (d && d.effects) || {}, BB = BramblewoodBudget;
  let om = 0; try{ om = cardObtainMap(d.derivedFrom ? Object.assign({}, d, {id: d.derivedFrom}) : d); }catch(e){}
  const key = [d.id, d.attack, d.health, d.rarity, d.wait, d.cost, from, top, BB.HALF_MISS.map(k=> e[k] ? 1 : 0).join(''), BB.ritualPts(e), om, d.levelBonus ? JSON.stringify(d.levelBonus) : ''].join('|');
  let c = FORGE_CURVE_CACHE.get(key);
  if(!c){ if(FORGE_CURVE_CACHE.size > 6000) FORGE_CURVE_CACHE.clear(); c = BB.forgeCurve(Object.assign({}, d, {obtainMap: om}), from, top); FORGE_CURVE_CACHE.set(key, c); }
  return c;
}
function loadCardPrestige(){
  try{ const raw = localStorage.getItem('bramblewood_arena_prestige'); if(raw) return JSON.parse(raw)||{}; }catch(e){}
  return {};
}
function canAffordPrestige(defId){
  const tier = nextPrestigeTier(defId);
  if(!tier) return false;
  return myCurrencies.dust>=tier.cost.dust && myCurrencies.gold>=tier.cost.gold;
}
function maybeLeaderLesson(){
  if(!pendingLeaderLesson) return;
  if(!tabOpen('deck')){ pl1LeaderLessonWaitSave(pendingLeaderLesson); setTimeout(maybeLeaderLesson, 5000); return; }
  if(typeof matchState !== 'undefined' && matchState && !matchState.over){ setTimeout(maybeLeaderLesson, 4000); return; }
  if(document.querySelector('.winloss-card, .starter-step, .dialogue-box')){ setTimeout(maybeLeaderLesson, 3000); return; }
  const d = getCardDefs()[pendingLeaderLesson] || {}; pendingLeaderLesson = null; pl1LeaderLessonWaitSave(null);
  const sawRule = !!loadDialogueFlags()[LEADER_RULE_FLAG]; setDialogueFlag(LEADER_RULE_FLAG, true);
  DIALOGUES.lesson_leaders = leaderLessonScript(d, sawRule);
  try{ playDialogue('lesson_leaders'); }catch(e){}
}
function loadCardDupsLifetime(){
  try{ const raw = localStorage.getItem(CARD_DUPS_LIFETIME_KEY); if(raw){ const obj = JSON.parse(raw); if(obj && typeof obj==='object') return obj; } }catch(e){}
  const seed = {}; let fed = {}; try{ fed = JSON.parse(localStorage.getItem('bramblewood_dups_fed_v1')||'{}') || {}; }catch(e){}
  Object.keys(myCardCopies).forEach(id=>{ const n = Math.max(0, (myCardCopies[id]||[]).length - 1) + Math.max(0, fed[id]|0); if(n) seed[id] = n; });
  try{ localStorage.setItem(CARD_DUPS_LIFETIME_KEY, JSON.stringify(seed)); }catch(e){}
  return seed;
}
function grantCardCopy(id, opts){
  if(!id) return;
  if(!myCardCopies[id]) myCardCopies[id] = [];
  if(myCardCopies[id].length || myUnlockedCardIds.has(id)) myCardDupsLifetime[id] = lifetimeDuplicates(id) + 1;
  const forcedShiny = !!(opts && typeof opts.shiny === 'boolean');
  const shiny = forcedShiny ? opts.shiny : Math.random() < SHINY_CHANCE;
  lastGrantWasShiny = shiny;
  const copy = {foil: !!(opts && opts.foil)};
  if(copy.foil && opts.finish && opts.finish !== 'auto') copy.finish = opts.finish;
  if(shiny) copy.shiny = true;
  try{ ensureCopyModel(); }catch(e){}
  if(copyModelReady){ copy.uid = newCopyUid(); copy.level = copyBaseLevelOf(id); }
  myCardCopies[id].push(copy);
  if(copyModelReady && copy.level > 0) try{ if(hatchlingIds().has(id)){ syncBestLevel(id); saveCardLevels(); } }catch(e){}
  saveCardCopies();
  if(shiny && !forcedShiny) setTimeout(()=>{ try{ const d = getCardDefs()[id]; showToast(TX('toast.shiny-your-new-came-out-shiny', {v1: d ? d.name : 'card'}), 'ok'); SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){} }, 900);
}
function newCopyUid(){ return 'c' + Date.now().toString(36) + (copyUidSeq++).toString(36) + Math.floor(Math.random() * 1296).toString(36); }
function isUnlimitedCard(id){ return false; }
function syncBestLevel(id){ const top = topCopyLevel(id); if(top < 0) return; if(top > 0 || myCardLevels[id] != null) myCardLevels[id] = top; }
function copyDefAt(id, L, gem){
  const full = getCardDefs()[id], b = copyBaseDef(id); if(!full || !b || (b.attack == null && b.health == null)) return null;
  const fullGem = full.socketGem || null, want = gem === undefined ? fullGem : (gem || null), gemDiff = want !== fullGem;
  const fullL = Number.isFinite(full.level) ? full.level : cardBaseLevel(b); if(L === fullL && !gemDiff) return null;
  const now = statsAtLevel(b, fullL), at = statsAtLevel(b, L);
  const o = Object.assign({}, full, {id: id + '~cp' + L + (gemDiff ? 'g' + (want || 'x') : ''), derivedFrom: id, copyOf: id, level: L, baseLevel: cardBaseLevel(b), locked: false});
  if(full.attack != null && at.attack != null) o.attack = Math.max(0, full.attack - (now.attack || 0) + at.attack);
  if(full.health != null && at.health != null) o.health = Math.max(1, full.health - (now.health || 0) + at.health);
  if(gemDiff){ const e = fullGem && gemEnchant(fullGem);
    if(e){ if(o.attack != null) o.attack = Math.max(0, o.attack - (e.atk || 0)); if(o.health != null) o.health = Math.max(1, o.health - (e.hp || 0));
      if(e.fx && o.fx){ o.fx = Object.assign({}, o.fx); Object.keys(e.fx).forEach(k=> delete o.fx[k]); } }
    delete o.enchant; delete o.socketGem;
    if(want && gemValid(want) && cardHasSocket(o)) Object.assign(o, socketGemStats(o, want)); }
  if(L < cardBaseLevel(b)) o.hatchling = true; else delete o.hatchling;
  if((b.levelSkills || b.levelBonus || L < 1) && typeof effectsAtLevel === 'function') o.effects = effectsAtLevel(b, L, b.levelSkills ? null : o.effects);
  return o;
}
function copySpareIdx(id, target){
  const a = myCardCopies[id] || []; if(a.length < 2) return [];
  const best = bestCopyIdx(id); if(target == null || target < 0) target = best;
  return a.map((c, i)=> i).filter(i=> i !== best && i !== target && copyIsPlain(a[i]) && !(a[i] && a[i].m) && !copyPaidLevels(id, a[i]))
    .sort((x, y)=> copyLevel(id, a[x]) - copyLevel(id, a[y]) || y - x);
}
function cloudCopiesOf(id){ const a = myCardCopies[id] || []; if(!a.length) return typeof myUnlockedCardIds !== 'undefined' && myUnlockedCardIds.has(id) ? [] : null;
  return copyOrder(id).slice(0, 200).map((i, k)=>{ const c = a[i], L = copyLevel(id, c), o = {u: c.uid, l: L}, fr = Math.min(L, c.free | 0);
    if(!k) o.v = 1; if(c.foil) o.f = c.finish || 1; if(c.shiny) o.s = 1; if(fr > 0) o.i = fr; return o; }); }
function isDevHost(){ try{ if(BW.packed) return false; const h = location.hostname; return location.protocol === 'file:' || h === 'localhost' || h === '127.0.0.1' || /\.local$/.test(h); }catch(e){ return false; } }
function levelCostTierMult(defId){ return LEVEL_COST_MULT[cardRarityTier(forgeBaseDef(defId))] || 1; }
function addForgeCredit(id, v){ const c = forgeCreditOf(id); myForgeCredit[id] = {dust: c.dust + Math.max(0, v.dust|0), gold: c.gold + Math.max(0, v.gold|0)}; saveForgeCredit(); }
function duplicatesFed(id){ return myDupsFed[id]|0; }
function canLimitBreakDef(d){ return !!(d && !d.token && !d.hero && !d.test && d.cardType !== 'materia' && cardMaxLevel(d) === 10 && !isBaseLevelCapped(d)); }
function limitBreakCost(defId, uid){ const road = forgeSpentOn(defId, 10), raw = {dust: road.dust * LIMIT_BREAK_COST_MULT, gold: road.gold * LIMIT_BREAK_COST_MULT}, cr = forgeCreditOf(defId, uid); return {dust: Math.max(0, raw.dust - cr.dust), gold: Math.max(0, raw.gold - cr.gold), raw, credit: {dust: Math.min(cr.dust, raw.dust), gold: Math.min(cr.gold, raw.gold)}}; }
function upgradeForge(){
  const c = canUpgradeForge(); if(!c.ok) return false;
  myCurrencies.gold -= c.next.cost.gold; myCurrencies.dust -= c.next.cost.dust; myCurrencies.metal = Math.max(0, (myCurrencies.metal||0) - (c.next.metal||0)); try{ saveCurrencies(); }catch(e){}
  if(c.next.strange && !adminModeEnabled) try{ spendCopies('strange-materia', c.next.strange); }catch(e){}
  try{ localStorage.setItem(FORGE_TIER_KEY, String(c.next.tier)); }catch(e){}
  try{ logTxn({action:'forgeUpgrade', source:'Forge', before: c.next.tier - 1, after: c.next.tier}); }catch(e){}
  fxHook('forgeTierUp', c.next);
  return c.next;
}
function loadMyCharacter(){
  try{
    const raw = localStorage.getItem('bramblewood_arena_character');
    if(raw && CHARACTER_DEFS[raw]) return raw;
  }catch(e){}
  return 'castle';
}
function loadJSONKey(k){ try{ return JSON.parse(localStorage.getItem(k)||'{}') || {}; }catch(e){ return {}; } }
function castleDupsOf(id){ return Math.max(0, (loadJSONKey(CASTLE_DUPS_KEY)[id])|0); }
function castleRoadCost(id){ let blossoms = 0, dust = 0, gold = 0; for(let L = 0; L < CASTLE_MAX_LEVEL; L++){ const c = castleLevelUpCost(L, id); blossoms += c.blossoms || 0; dust += c.dust; gold += c.gold; } return {blossoms, dust, gold}; }
function brambleFilterList(list, f){
  f = f || {}; const q = String(f.q || '').trim().toLowerCase();
  let out = (list || []).filter(e=> e && e.ch);
  if(q) out = out.filter(e=> String(e.ch.name || '').toLowerCase().includes(q));
  if(f.origin) out = out.filter(e=> (e.origins || []).includes(f.origin));
  if(f.fx) out = out.filter(e=> brambleFxKeys(e).includes(f.fx));
  if(f.own === 'owned') out = out.filter(e=> e.owned); else if(f.own === 'not') out = out.filter(e=> !e.owned);
  const hp = e=> Number(e.ch.health) || 0, nm = (a, b)=> String(a.ch.name || '').localeCompare(String(b.ch.name || ''));
  if(f.sort === 'hp-desc') out = out.slice().sort((a, b)=> hp(b) - hp(a) || nm(a, b));
  else if(f.sort === 'hp-asc') out = out.slice().sort((a, b)=> hp(a) - hp(b) || nm(a, b));
  else if(f.sort === 'name') out = out.slice().sort(nm);
  return out;
}
function saveActiveDeckId(){ try{ localStorage.setItem('bramblewood_arena_active_deck', activeDeckId); }catch(e){} }
function deckGlobalsFromActive(){
  const d = getActiveDeck(); if(!d) return;
  myCharacterId = d.characterId || 'castle';
  myLeaderId = deckLeaderIdOf(d);
  try{ localStorage.setItem('bramblewood_arena_character', myCharacterId); localStorage.setItem('bramblewood_arena_leader', myLeaderId); }catch(e){}
}
function deckSlotFree(){ return adminModeEnabled || myDecks.length < deckSlotsOwned(); }
function buyDeckSlot(){
  const st = nextDeckSlotStep(); if(!st) return 'full'; if(deckSlotMapGate(st)) return 'locked'; if(!deckSlotAffordable(st)) return 'cost';
  const c = st.cost; myCurrencies.dust -= (c.dust||0); myCurrencies.gold -= (c.gold||0); saveCurrencies(); Object.entries(c.mats||{}).forEach(([id, n])=> spendCopies(id, n));
  try{ localStorage.setItem(DECK_SLOTS_KEY, String(st.slot)); }catch(e){} return 'ok';
}
function renameDeck(id, name){
  const d = myDecks.find(x=>x.id===id); if(!d) return;
  d.name = (name||'').trim().slice(0,40) || d.name;
  saveMyDecks();
}
function heroXpState(h){
  let L = Math.max(1, Math.min(HERO_MAX_LEVEL, (h && h.lvBase) | 0 || 1)), B = Math.max(0, Number(h && h.xpB) || 0), M = Math.max(0, Number(h && h.xpM) || 0);
  while(L < HERO_MAX_LEVEL){
    const s = heroXpSections(L);
    if(B < s.battle || M < s.materia) break;
    const oB = B - s.battle, oM = M - s.materia, fromM = Math.min(oM, s.either), needB = (s.either - fromM) / HERO_XP_EITHER_BATTLE;
    if(oB + 1e-9 < needB) break;
    B = Math.max(0, oB - needB); M = oM - fromM; L++;
  }
  if(L >= HERO_MAX_LEVEL) return {level: HERO_MAX_LEVEL, max: true, need: 0, into: 0, sec: null};
  const s = heroXpSections(L), fB = Math.min(B, s.battle), fM = Math.min(M, s.materia), oB = B - fB, oM = M - fM;
  const eM = Math.min(oM, s.either), eB = Math.min(s.either - eM, oB * HERO_XP_EITHER_BATTLE);
  const waitB = Math.max(0, oB - eB / HERO_XP_EITHER_BATTLE), waitM = Math.max(0, oM - eM);
  const into = fB + fM + eM + eB;
  return {level: L, max: false, need: s.need, into, sec: s, fill: {battle: fB, materia: fM, eitherM: eM, eitherB: eB}, wait: {battle: waitB, materia: waitM}};
}
function socketKind(k){ const m = MATERIA_KINDS.find(x=> x.id === k); if(m) return m; const p = gemParts(k);
  if(p.length > 1) return socketKind(p[0]); const b = /^(\w+)2$/.exec(k || ''), bm = b && MATERIA_KINDS.find(x=> x.id === b[1]); return bm ? {id: k, icon: bm.icon, name: bm.name, greater: true, base: bm.id} : null; }
function refineStepOpen(st){ return !!st && res3ForgeTabOpen('refine', st.map); }
function bestCopyIndex(id){
  const copies = myCardCopies[id] || []; let best = -1, rank = -1;
  copies.forEach((c, i)=>{ const r = copyRefineRank(c) + (c && c.shiny ? 0.5 : 0); if(r > rank){ rank = r; best = i; } });
  return best;
}
function deckLevelFrom(counts, levelOf, leaders, cap){
  const defs = getCardDefs();
  const one = id=>{ const k = String(id).split('~')[0], d = defs[k]; if(!d) return 0; return ratingWeightOf(d) * ratingLevelFactor(levelOf(k), cap); };
  let t = 0;
  Object.keys(counts||{}).forEach(id=>{ t += (counts[id]||0) * one(id); });
  (leaders||[]).filter(Boolean).forEach(id=>{ t += 2 * one(id); });
  return Math.max(0, Math.round(t));
}
function ui23MyBR(){ const m = matchState;
  if(m && m.refDeck && m.players && m.players[1]){ const p1 = m.players[1], counts = {}; (p1.deck || []).concat(p1.hand || []).forEach(c=>{ const id = typeof c === 'string' ? c : c && c.defId; if(id) counts[id] = (counts[id] || 0) + 1; });
    return deckLevelFrom(counts, ()=> m.refDeck.level || 0, [m.leaderDefId]); }
  return mainDeckLevel(myDeckCounts, myLeaderId); }
function __tieredHoverRefreshIfActive(){ if(__tieredHoverActiveRefresh) __tieredHoverActiveRefresh(); }
function deckBreakdownHTML(deckIds, defs){
  const counts = {};
  deckIds.forEach(id=>{ counts[id] = (counts[id]||0)+1; });
  const rows = Object.entries(counts).map(([id,n])=>{
    const d = defs[id];
    return { name: (d&&d.name)||id, icon: (d&&d.icon)||'❔', n };
  }).sort((a,b)=> b.n-a.n || a.name.localeCompare(b.name));
  if(!rows.length) return `<div class="dht-empty">Deck is empty.</div>`;
  return `<div class="dht-list">${rows.map(r=>`<div class="dht-row"><span class="dht-ico">${r.icon}</span><span class="dht-name">${escapeHtml(r.name)}</span><span class="dht-n">×${r.n}</span></div>`).join('')}</div>`;
}
function liveCopyProblemText(counts){ const defs = getCardDefs(), cap = id=> Ghosts.capOf(defs[id]), id = Ghosts && Object.keys(counts || {}).find(k=> defs[k] && k !== HERO_ID && (counts[k] | 0) > cap(k));
  return id ? deckCopyProblemText({id, n: counts[id] | 0, cap: cap(id)}) : ''; }
function liveCanWrite(){ return !!(sbClient && cloudUserId && LiveData.available!==false); }
async function liveRefreshRaid(bossId, cycle){
  if(!sbClient || LiveData.available===false) return false;
  const key = bossId+':'+cycle;
  const cur = LiveData.raid[key];
  if(cur && Date.now() - cur.at < 60*1000) return false;
  LiveData.raid[key] = {at: Date.now(), rows: cur ? cur.rows : []};
  try{
    const { data, error } = await sbClient.from('raid_week_attempts').select('owner_id, display_name, avatar, deck, damage, won, fought_at').eq('boss_id', bossId).eq('cycle', cycle).order('fought_at', {ascending:true}).limit(2000);
    if(error){ if(liveTableMissing(error)) LiveData.available = false; return false; }
    LiveData.available = true;
    LiveData.raid[key] = {at: Date.now(), rows: (data||[]).map(r=> ({bossId, cycle, owner: r.owner_id, name: r.display_name || 'Player', avatar: r.avatar, deck: r.deck, damage: r.damage, won: r.won, at: Date.parse(r.fought_at)||0, source:'player', live:true}))};
    return true;
  }catch(e){ return false; }
}
function expeditionRegisterSave(){ const R = typeof BramblewoodRogue !== 'undefined' ? BramblewoodRogue : null; if(!R) return false;
  if(!PROGRESS_KEYS.includes(R.KEY)) PROGRESS_KEYS.push(R.KEY); PROGRESS_MERGE_KEYS[R.KEY] = R.mergeSave;
  const P = typeof BramblewoodExProgress !== 'undefined' ? BramblewoodExProgress : null; if(P){ if(!PROGRESS_KEYS.includes(P.KEY)) PROGRESS_KEYS.push(P.KEY); PROGRESS_MERGE_KEYS[P.KEY] = P.mergeProgress; }
  return true; }
function dialogueWait(ms){ return new Promise(res=>{ let t = 0, left = ms; const done = tapped=>{ clearTimeout(t); if(dialogueAdvance === done) dialogueAdvance = null; res(!!tapped); };
  const step = ()=>{ const d = Math.min(250, left); t = setTimeout(()=>{ if(!dlgHeld()) left -= d; if(left > 0) step(); else done(false); }, d); }; step(); dialogueAdvance = done; }); }
async function storyStagePlay(script, id){
  const mode = storyScenesMode(), run = storyStageRun(script);
  if(mode === 'off' || !run.length || !window.StoryUI || !StoryUI.stage || (matchState && !matchState.over)) return 0;
  const sc = (StoryUI.scenes || {})[String(id).split('@')[0]] || {};
  const r = await StoryUI.stage(storyStageLines(mode === 'short' ? run.slice(0, 1) : run), {kind: (script.scene || sc.scene) === 'boss' ? 'boss' : 'story', mul: dialogueSpeedMul(), readMs: dialogueReadMs,
    label: TX('ui.story1stage-label'), skipLabel: TX('ui.story1stage-skip')});
  return r && r.dismissed ? -1 : r && r.shown ? run.length : 0;
}
function s1lBusy(){ try{ return !!(storyWindowUp() || mapTitleHold() || window.__pl2MapReturnBusy || (matchState && !matchState.over) || (window.StoryUI && StoryUI.staging && StoryUI.staging()) || dialoguesPending.size); }catch(e){ return false; } }
function storyTwoKind(n){ return STORY2_SIZES[n] || ''; }
function storyTwoHere(mapId){ if(storyTwoDown) return ''; const m = CONQUEST_MAPS.find(x=> x.id === mapId), n = m && !m.sub ? mapNumberOf(mapId) : 0, k = loadDialogueFlags()['s2:' + n] === 'old' ? '' : storyTwoKind(n), mode = storyScenesMode(); return mode === 'full' || (mode === 'short' && k === 'big') ? k : ''; }
function storyTwoDue(){
  const fl = loadDialogueFlags(), done = new Set(loadConquestProgress().completed || []), mode = storyScenesMode();
  const won = (id, k)=> done.has(conquestNodeId(id, k)), at = [];
  for(const n of Object.keys(STORY2_SIZES).map(Number)){ const k = storyTwoKind(n); if(fl['s2:' + n]) continue; const id = mapIdAt(n), e = mapEnderNodeOf(id); if(!e) continue;
    if(won(id, e.key) || (k === 'small' && CONQUEST_MAPS.find(x=> x.id === id).nodes.filter(x=> won(id, x.key)).length >= 2)) at.push(n); }
  const n = !fl['s2:on'] || mode === 'off' ? 0 : at.filter(x=> mode === 'full' || storyTwoKind(x) === 'big').pop() || 0;
  if(!fl['s2:on']) setDialogueFlag('s2:on', true);
  at.forEach(x=>{ if(x !== n) setDialogueFlag('s2:' + x, 'old'); });
  return n;
}
function wayArtUrl(key){ const p = /^coop/.test(key) ? 'wayside/gauntlet' : WAY_ART[key] || 'wayside/' + key; return p.startsWith('wayside/') && !ART_V[p] ? '' : artUrl(p); }
function curioIf(c){ if(!c) return true; if(c[0] === '!') return !curioIf(c.slice(1)); const [k, v] = c.split('='); if(k === 'wins') return (loadLifetimeStats().wins || 0) >= +v; const f = loadDialogueFlags()[k]; return v === undefined ? !!f : f === v; }
function visitWanderer(el){
  const w = wanderingMerchantToday(); if(!w) return;
  const st = wandererState(), first = !st.found;
  if(first){ st.found = true; st.where = w.mapName; saveWandererState(st); try{ SoundKit.merchantBell(); }catch(e){} }
  const bang = el && el.querySelector('.map-spot-new'); if(bang) bang.remove();
  if(el) el.classList.add('is-found');
  showSpeechBubble(el, `${w.icon} ${w.line}`);
  setTimeout(()=> openWandererDeal(w), first ? 700 : 200);
}
function cpuAiLevelForNode(mapId, node){ const k = node && CPU_AI_KEYS.indexOf(node.ai); return k >= 0 ? k : cpuAiAutoLevel(mapId, node); }
function raidDefScaled(def){ if(!def) return def; const R = (typeof RaidM !== 'undefined' && RaidM) || {}, ok = v=> v != null && v !== '' && isFinite(Number(v));
  const sh = v=> Number(v) > 0 ? brambleHp(Number(v)) : Number(v);
  return Object.assign({}, def, def.bossHpBonusMax ? {bossHpBonusMax: brambleHp(def.bossHpBonusMax)} : {},
    {shield: sh(ok(def.shield) ? def.shield : (R.RAID_SHIELD_DEFAULT != null ? R.RAID_SHIELD_DEFAULT : 50))},
    Array.isArray(def.parts) ? {parts: def.parts.map(p=> p && ok(p.shield) ? Object.assign({}, p, {shield: sh(p.shield)}) : p)} : {}); }
function terrainSummary(t, rules){
  if(!t) return '';
  const bonus = [t.atk || t.hp ? `+${t.atk}/+${t.hp}` : '', t.grant ? Object.entries(t.grant).map(([k, v])=>{ const pd = PASSIVE_DEFS.find(p=> p.key===k); return `${pd ? pd.label : k}${valSuffix(v)}`; }).join(', ') : ''].filter(Boolean).join(' and ');
  const who = t.types.length > 1 ? t.types.slice(0, -1).join(', ') + ' and ' + t.types[t.types.length - 1] : t.types[0];
  void bonus; void who; let txt = '';
  const er = rules && Number(rules.eruption) || 0;
  if(volcanoRulesOn(rules)){ const o = volcanoOddsOf(rules, 2); const hz = VOLCANO_HAZARDS.filter(h=> o[h.key] > 0).map(h=> `${h.name} (${volcanoChanceWord(rules, h.key)})`); if(hz.length) txt = `The mountain stirs: ${hz.join(', ')}.`; }
  else if(er > 0) txt = scorchedGroundText();
  return txt;
}
function volcanoBand(p){ p = Number(p)||0; return p <= 5 ? 'Very low' : p <= 15 ? 'Low' : p <= 30 ? 'Medium' : p < 60 ? '1 in 2' : 'High'; }
function fkVfx(ev){
  if(!ev || ev.type !== 'fieldTick' || ev.field !== 'fieldKind' || !matchState) return; const m = matchState, el = boardCardEl(ev.uid), rc = m.replayCards && m.replayCards[ev.uid], ic = fkIcon(ev.fk);
  if(rc && ev.hook === 'round'){ if(ev.dmg) rc.hp = Math.max(0, (rc.hp || 0) - ev.dmg); if(ev.heal) rc.hp = Math.min(rc.maxHp || rc.hp + ev.heal, (rc.hp || 0) + ev.heal); }
  try{ updateCardHpDisplay(ev.uid); updateCardStatusDisplay(ev.uid); }catch(e){}
  if(!el) return;
  try{ if(ev.dmg){ dnFloat(el, ev.dmg, {type: ev.dmgType || 'shock'}); SoundKit.shockTone && SoundKit.shockTone(); }
    else if(ev.heal){ floatText(el, ic + ' +' + ev.heal, 'heal'); SoundKit.healTone && SoundKit.healTone(); }
    else if(ev.atk || ev.hp){ floatText(el, ic + ' ' + (ev.atk ? '+' + ev.atk + '/+' + (ev.hp || 0) : '+' + ev.hp + ' ❤️'), 'buff'); SoundKit.trigger && SoundKit.trigger(); }
    else if(ev.wait){ floatText(el, ic + ' +' + ev.wait + ' ⏳', 'debuff'); SoundKit.waitTickTone && SoundKit.waitTickTone(); }
    else if(ev.status && ev.status.wet){ floatText(el, ic + ' ' + TX('ui.skn-wet'), 'debuff'); SoundKit.drip && SoundKit.drip(); }
    else if((ev.grant || []).includes('quick')){ floatText(el, ic + ' ' + TX('ui.fk-float-quick'), 'quick'); SoundKit.quick && SoundKit.quick(); } }catch(e){}
  el.classList.add('boon-touched'); setTimeout(()=> el.classList.remove('boon-touched'), 900);
}
function fieldUnrevealedMap(mapId){ try{ return mapId != null && mapNumberOf(mapId) === 0; }catch(e){ return false; } }
function legacyGainOfLevel(L){ return gainTableAt(LEGACY_LEVEL_GAIN, L); }
function referenceDeckFor(mapId, node){
  const m = mapOfNode(node) || CONQUEST_MAPS.find(x=> x.id === mapId) || null;
  const built = Object.keys(WINRATE_REF_DECKS.road).map(Number).filter(Number.isFinite).sort((a, b)=> a - b), top = built.length ? built[built.length - 1] : 0;
  const no = (node && node.tower) || (m && m.tower) ? top : mapOfNode(node) ? nodeMapNumber(node) : Math.max(0, mapNumberOf(mapId) || 0);
  const at = no <= 0 ? 0 : (built.filter(k=> k <= no).pop() || built[0] || 0);
  const deck = Object.assign({}, no <= 0 || !at ? WINRATE_REF_DECKS.starter : WINRATE_REF_DECKS.road[at]), prep = refPreparedSight(mapId, node, no, deck);
  return Object.assign({stage: no <= 0 || !at ? 'starter' : 'road', mapNo: no, deckMap: no <= 0 ? 0 : at, level: referencePlayerLevel(no), deck: prep ? prep.deck : deck}, prep ? {prepared: prep.add} : {});
}
function referencePlayerDeck(deck, level, base, overlay){ return refPartsDeck(levelMixDeck(deck, level), base, overlay); }
function bwDataApply(name){
  if(BW_DATA_LOADED[name]) return;
  const d = __BW_DATA[name];
  if(name === 'card-notes') bwCardNotesApply(d);
  else if(name === 'admin-data' || name === 'pro-fights'){ const t = name === 'pro-fights' ? {PRO_SKIRMISHES} : bwAdminTables(); Object.keys(d).forEach(k=> Object.assign(t[k], d[k])); }
  else Object.assign(name === 'ref-decks' ? REF_DECK_SETS : SKILL_COSTS_TABLE, d);
  BW_DATA_LOADED[name] = true;
  if(name === 'skill-costs') SB_SC = null;
  if(name === 'admin-data'){ Object.assign(UI38_CONCEPTS, ui38BuildConcepts()); Object.keys(MAP_PICKS_BASE.maps || {}).forEach(top=>{ if(!ui37Picks[top]) ui37Picks[top] = ui37FileEntry(top); }); }
}
function artReviewEditorHTML(){ return ensureGroup("admin").then(()=> artReviewEditorHTML.apply(this, arguments)); }
function artRejectedIds(){ const defs = getCardDefs(); return Object.keys(defs).filter(id=> artReviewOf(defs[id])).sort((a, b)=> String(defs[a].name).localeCompare(String(defs[b].name))); }
function tentQuickCount(id, prev){
  if(deckCardView === 'compact') return false;
  const n = myDeckCounts[id] | 0; if((prev > 0) !== (n > 0)) return false;
  try{ if(Object.keys(deckLooksFor(id)).length) return false; const st = lookStock(id); if(st.shiny || Object.keys(st.skins || {}).length) return false; }catch(e){ return false; }
  const sel = (typeof CSS !== 'undefined' && CSS.escape) ? CSS.escape(id) : id;
  const chips = document.querySelectorAll(`#myDeckList .dchip[data-defid="${sel}"]:not([data-look])`); if(chips.length !== 1) return false;
  const tile = document.querySelector(`#myDeckPool .card-tile[data-defid="${sel}"]`), stack = tile && tile.closest('.pool-stack');
  const name = (getCardDefs()[id] || {}).name || id;
  edSetStackCount(chips[0], n, '×' + n); chips[0].title = `${name} ×${n}: click to add one, Shift+click to take one out`;
  if(stack){ const owned = ownedCopiesOf(id), used = neDeckUsed(id), full = neDeckFull(id); if(owned !== Infinity){ const left = Math.max(0, owned - used); edSetStackCount(stack, owned, `${left}/${owned}`); } stack.classList.toggle('is-spent', full); stack.classList.toggle('ne-full', full);
    const lc = stack.querySelector(':scope > .pg-limit'); if(lc){ const tmp = document.createElement('div'); tmp.innerHTML = deckLimitChipHTML(id, used); if(tmp.firstElementChild) lc.replaceWith(tmp.firstElementChild); } }
  try{ neFanRefresh(); }catch(e){}
  const badgeEl = document.getElementById('myDeckSizeBadge'); if(badgeEl) badgeEl.innerHTML = deckSizeBadgeHTML(myDeckCounts);
  clearTimeout(tentQuickCount._t); tentQuickCount._t = setTimeout(()=>{ try{ refreshDeckHeroBanner(); }catch(e){} }, 250);
  return true;
}
function mpTopOf(mapId){ const m = mpMapById(mapId); return m && m.sub ? m.parent : mapId; }
function mpIsSub(mapId){ const m = mpMapById(mapId); return !!(m && m.sub); }
function mpMutate(){ return ensureGroup("admin").then(()=> mpMutate.apply(this, arguments)); }
function mapPoolMove(){ return ensureGroup("admin").then(()=> mapPoolMove.apply(this, arguments)); }
function awardXp(n, reason){
  if(!(n>0)) return;
  const x = loadXp(), before = levelFromXp(x.xp).level;
  x.xp += Math.round(n); saveXp(x);
  const after = levelFromXp(x.xp).level;
  if(rel3MomentOn()){ rel3Moment.xp += Math.round(n); if(after > before) rel3Moment.lvl = after; rel3PaintMoment(); refreshLevelBadge(); return; }
  if(rewardXpBarUp()){ try{ syncRewardXpBar(); }catch(e){} refreshLevelBadge(); return; }
  try{ fxHook('xpGain', Math.round(n), before, after); }catch(e){}
  if(after > before) dopaXpHookAt = performance.now();
  if(after > before) setTimeout(()=> showToast(TX('toast.level', {after, v2: reason ? ' — ' + reason : ''}), 'ok'), 400);
  refreshLevelBadge();
}
function rewardXpBarUp(){
  if(document.querySelector('.fxf-rcs')) return true;
  const m = typeof matchState !== 'undefined' ? matchState : null;
  return !!(m && m.winner === 1 && m.xpBefore != null && !m.winModalDismissed && resultsShowXpBar(Object.assign({}, m, {over:true})));
}
function syncRewardXpBar(){
  const m = typeof matchState !== 'undefined' ? matchState : null; if(!resultsShowXpBar(m) || pl1XpOnMap(m)) return;
  const bar = document.querySelector('.winloss-card .wl-xp .fxf-xp'); if(!bar) return;
  const from = m.xpShown != null ? m.xpShown : m.xpBefore, to = loadXp().xp; if(!(to > from) && m.xpShown != null) return;
  const spec = xpBarSpec(from, to); spec.gainText = to > m.xpBefore ? TX('results.xp-gain', {n: Math.round(to - m.xpBefore)}) : '';
  m.xpShown = to;
  window.FX.F.xpBarFill(bar, spec, {calm: reducedMotion() || !fxAtLeast('med') || !hasGsap(), delay: m._xpBarFilled ? 0 : .7, sound: k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} }});
  m._xpBarFilled = true;
}
function xpMilestones(){
  const out = [];
  const prog = loadConquestProgress();
  (prog.completed||[]).filter(id=> !/tutorial/.test(id)).forEach(id=> out.push({id:'cq:'+id, xp:25, label:'First clear'}));
  (typeof CONQUEST_MAPS!=='undefined' ? CONQUEST_MAPS : []).forEach(m=>{ if(conquestMapCleared(m.id)) out.push({id:'map:'+m.id, xp:300, label:`Cleared ${m.name}`}); });
  if(loadTutorialDone()) out.push({id:'tutorial', xp:100, label:'Finished the tutorial'});
  const owned = Object.keys(myCardCopies||{}).filter(k=> (myCardCopies[k]||[]).length).length;
  [[10,150],[25,300],[50,600],[100,1000],[200,2000]].forEach(([n,xp])=>{ if(owned>=n) out.push({id:'col:'+n, xp, label:`Collected ${n} cards`}); });
  [[1550,300,'Heartwood'],[1650,600,'Elderwood'],[1800,1000,'Ironbark'],[2000,2000,'Moonwood'],[2200,3000,'Starwood']].forEach(([r,xp,t])=>{ if(rankAtLeastName(t)) out.push({id:'rank:'+r, xp, label:`Reached ${t}`}); });
  const st = loadLifetimeStats();
  STAT_MEDALS.forEach(m=>{ const t = medalTier(m.counter, st[m.counter]||0); for(let i=0;i<=t;i++) out.push({id:`medal:${m.counter}:${i}`, xp:[100,300,800,2000][i], label:`${MEDAL_NAMES[i]} medal`}); });
  if((st.abBestWins||0) >= 10) out.push({id:'ab:10', xp:500, label:'10 Autobattler wins in a run'});
  [15,20,30].forEach(n=>{ if((st.abBestWins||0) >= n) out.push({id:'ab:'+n, xp:250, label:`${n} Autobattler wins in a run`}); });
  return out;
}
function loadQuestState(){
  let q = null; try{ q = JSON.parse(localStorage.getItem(QUESTS_KEY)||'null'); }catch(e){}
  q = q || {};
  const day = localDayKey(), week = weekKey();
  if(q.day!==day) { q.day = day; q.daily = {}; q.claimedDaily = []; q.dailyList = []; q.swapUsed = false; }
  if(q.week!==week){ q.week = week; q.weekly = {}; q.claimedWeekly = []; }
  q.daily = q.daily||{}; q.weekly = q.weekly||{}; q.claimedDaily = q.claimedDaily||[]; q.claimedWeekly = q.claimedWeekly||[];
  const before = JSON.stringify(q.dailyList||null); syncDailyNotices(q); if(JSON.stringify(q.dailyList) !== before) saveQuestState(q);
  return q;
}
function steamCheckProgress(){
  if(!(typeof window !== 'undefined' && window.bwDesktop && window.bwDesktop.steam)) return;
  try{ const st = loadLifetimeStats(); if((st.wins||0) >= 1) steamUnlock('FIRST_WIN'); if((st.wins||0) >= 100) steamUnlock('WINS_100'); if((st.raidDamage||0) > 0) steamUnlock('FIRST_RAID_HIT'); }catch(e){}
  try{ if(CONQUEST_MAPS.some(m=> conquestMapCleared(m.id))) steamUnlock('FIRST_MAP_CLEARED');
    if(conquestMapCleared(mapIdAt(5))) steamUnlock('MAP_5_CLEARED'); if(conquestMapCleared(mapIdAt(10))) steamUnlock('MAP_10_CLEARED'); if(conquestMapCleared(mapIdAt(20))) steamUnlock('MAP_20_CLEARED'); }catch(e){}
  try{ const tw = CONQUEST_MAPS.find(m=> m.id === 'tw'), f = tw ? dungeonFloorProgress(tw).done : 0;
    if(f >= 10) steamUnlock('SPIRE_FLOOR_10'); if(f >= 25) steamUnlock('SPIRE_FLOOR_25'); if(f >= 50) steamUnlock('SPIRE_FLOOR_50'); }catch(e){}
  try{ if(scaleTrailComplete()) steamUnlock('SCALE_TRAIL_COMPLETE'); }catch(e){}
}
function questsDoneNow(){ try{ const q = loadQuestState(), out = new Set();
  q.dailyList.forEach(x=>{ if(!q.claimedDaily.includes(x.id) && dailyNoticeProgress(q, x) >= x.goal) out.add('d:' + x.id); });
  visibleQuestTiers('weekly', q).forEach(t=> t.quests.forEach(x=>{ if(!q.claimedWeekly.includes(x.id) && (q.weekly[x.counter]||0) >= x.goal) out.add('w:' + x.id); }));
  return out; }catch(e){ return new Set(); } }
function errandProgressSnapshot(counter){ const out = {}; try{ if(!errandsOpen()) return out; loadErrands().active.forEach(x=>{ if(x.counter === counter) out[x.id] = errandProgress(x); }); }catch(e){} return out; }
function claimableErrandCount(){ try{ return loadErrands().active.filter(x=> errandProgress(x) >= x.goal).length; }catch(_){ return 0; } }
function castleBlurb(c){
  const e = (c && c.effects) || {}, bits = [];
  if(e.startGold) bits.push(`Start with +${e.startGold} 🪵`);
  if(e.firstUnitAtkBonus) bits.push(`First unit +${e.firstUnitAtkBonus} ⚔`);
  if(e.unitAtkBonus) bits.push(TX('ui.eng27-unit-atk-desc', {n: e.unitAtkBonus})); if(e.unitHpBonus) bits.push(`Every unit played: +${e.unitHpBonus} ❤`);
  if(e.leaderBoon){ const b = e.leaderBoon === true ? {atk:2, hp:3} : e.leaderBoon; bits.push(TX('ui.eng26-leader-boon-desc', {a: b.atk||0, h: b.hp||0})); }
  return bits.join(' · ') || 'No special effect';
}
function msUntilLocalMidnight(){ const n = new Date(); const m = new Date(n.getFullYear(), n.getMonth(), n.getDate()+1); return m - n; }
function pvpOpponentPool(){ return {decks: pvpCandidates()}; }
function loadResumeSnapshot(){
  try{ const snap = JSON.parse(localStorage.getItem(RESUME_KEY)||'null'); if(!snap || !snap.players || !RESUMABLE_MODES.has(snap.mode)) return null;
    if(matchAlreadyResolved(snap.matchUid)){ clearResumeSnapshot(); return null; }
    if(snap.mode !== 'rogue'   && Date.now() - (snap.savedAt||0) > 3*24*3600*1000){ clearResumeSnapshot(); return null; } return snap; }catch(e){ return null; }
}
function c13ApplyTexts(m){
  if(typeof TX !== 'function' || !m || m.id !== 'mdg') return;
  m.name = TX('map.c13-name'); m.blurb = TX('map.c13-blurb'); if(m.entry) m.entry.label = TX('map.c13-entry');
  const T = {'SK-1': ['map.c13-1-name', 'map.c13-1-flavor'], 'SK-2': ['map.c13-2-name', 'map.c13-2-flavor']};
  (m.nodes || []).forEach(n=>{ const t = T[n.key]; if(t){ n.name = TX(t[0]); n.flavor = TX(t[1]); } });
}
function ambushState(){ try{ return JSON.parse(localStorage.getItem(AMBUSH_KEY) || 'null') || {}; }catch(e){ return {}; } }
function hiddenSkirmishShown(h, progress, st){
  const id = conquestNodeId(h.map, h.node.key), done = (progress.completed||[]).includes(id), r = h.reveal || {};
  if(done) return true;
  if(typeof adminModeEnabled !== 'undefined' && adminModeEnabled) return true;
  if(matchState && matchState.conquestNode && matchState.conquestNode.mapId === h.map && matchState.conquestNode.nodeId === h.node.key) return true;
  const cleared = k=> (progress.completed||[]).includes(conquestNodeId(h.map, k));
  if(r.night) return nightOnClock() && (!r.after || cleared(r.after));
  if(st.found[h.node.key]) return true;
  if(r.curiosity) return !!loadDialogueFlags()['seen:' + r.curiosity];
  if(r.mapCleared) return conquestMapCleared(h.map);
  if(r.rankS) return cleared(r.rankS) && (progress.ranks||{})[conquestNodeId(h.map, r.rankS)] === 'S';
  return false;
}
function stripRuntimeNodeFields(o){ if(o && typeof o === 'object') Object.keys(o).forEach(k=>{ if(k.charAt(0) === '_') delete o[k]; }); return o; }
function jumperBeforeLinks(req, j){ if(j.linksAsWritten) return (Array.isArray(req) ? req : []).slice(); const r = (Array.isArray(req) ? req : []).map(k=> k === j.after ? j.node.key : k); return [...new Set(r.includes(j.node.key) ? r : r.concat([j.node.key]))]; }
function runAmbush(map, nodeKey){
  const foe = ambushFoe(), hb = foe === 'hummingbirds', positions = mapNodePositions(map), i = map.nodes.findIndex(n=> n.key === nodeKey), at = positions[i] || {x:50, y:50};
  const pos = {x: Math.max(6, Math.min(94, at.x + 7)), y: Math.max(8, Math.min(92, at.y + 15))};
  const st = {triggered: Date.now(), foe, pos, deck: ambushDeck(foe), justPopped: true}; saveAmbushState(st);
  const panel = document.getElementById('conquestNodePanel'); if(panel) panel.hidden = true; document.body.classList.remove('cq-node-focus');
  const cv = document.getElementById('conquestCanvas'), pawn = cv && cv.querySelector('.map-pawn');
  const pop = showAmbushPop(hb); try{ SoundKit.ambushTone && SoundKit.ambushTone(); }catch(e){}
  const go = ()=>{ applyAmbushNode(); conquestSelectedNodeKey = 'ambush';
    setTimeout(()=>{ try{ if(!matchState) startConquestMatch(map.id, 'ambush'); if(!matchState) renderPlay();   } finally { if(pop.isConnected){ pop.classList.add('is-out'); setTimeout(()=> pop.remove(), 300); } } }, reducedMotion() ? 600 : 250); };
  if(!cv || !pawn || !hasGsap() || reducedMotion()){ setTimeout(go, reducedMotion() ? 900 : 1400); return; }
  const foeEl = document.createElement('div'); foeEl.className = 'map-pawn map-foe ' + (hb ? 'foe-humming' : 'foe-otter'); foeEl.setAttribute('aria-hidden', 'true');
  foeEl.innerHTML = `<span class="mp-body">${hb ? '🐦' : '🦦'}</span><span class="mp-shadow"></span>`;
  const fx = Math.max(4, Math.min(96, at.x + 22)), fy = Math.max(6, at.y - 18);
  foeEl.style.left = fx + '%'; foeEl.style.top = fy + '%'; cv.appendChild(foeEl);
  const body = foeEl.querySelector('.mp-body'), pBody = pawn.querySelector('.mp-body');
  try{ SoundKit.siegeTone && SoundKit.siegeTone(); }catch(e){}
  const tl = gsap.timeline({onComplete: go});
  tl.fromTo(foeEl, {scale:0}, {scale:1, duration:.3, ease:'back.out(2)'})
    .to(foeEl, {left: at.x + '%', top: at.y + '%', duration:.6, ease:'none'})
    .fromTo(body, {y:0}, {y:-12, duration:.1, yoyo:true, repeat:5, ease:'power1.out'}, '<')
    .add(()=>{ try{ SoundKit.thud ? SoundKit.thud() : (SoundKit.pawnStep && SoundKit.pawnStep()); }catch(e){} })
    .to(pawn, {left: pos.x + '%', top: pos.y + '%', duration:.55, ease:'power2.out'})
    .fromTo(pBody, {y:0, rotation:0}, {y:-14, rotation:-18, duration:.14, yoyo:true, repeat:3, ease:'power1.out'}, '<')
    .to(pBody, {rotation:0, duration:.15})
    .to(body, {scale:1.25, duration:.18, yoyo:true, repeat:1}, '+=0.05');
}
function conquestDeckRevealed(map, node, progress){
  if(conquestDeckFree(map, node)) return true;
  if(node && node.pro) return true;
  return rankAtLeast(progress.ranks[conquestNodeId(map.id, node.key)], conquestDeckNeed(node));
}
function mfxSway(){ try{ return !reducedMotion() && fxAtLeast('med'); }catch(e){ return false; } }
function mountMapFx(canvas, map){
  try{ if(window.__bwMapFxStop) window.__bwMapFxStop(); }catch(e){}
  if(!canvas || !map) return;
  canvas.querySelectorAll(':scope > .map-fx-layer').forEach(e=> e.remove());
  const layout = document.getElementById('conquestLayout');
  const data = !map.endless && layout && layout.classList.contains('has-map-art') ? MAP_FX_SPOTS[map.id] : null;
  const layer = document.createElement('div'); layer.className = 'map-fx-layer'; layer.setAttribute('aria-hidden', 'true');
  const svg = canvas.querySelector(':scope > .map-trail-svg');
  if(svg && svg.nextSibling) canvas.insertBefore(layer, svg.nextSibling); else canvas.insertBefore(layer, canvas.firstChild);
  if(layout) layout.querySelectorAll(':scope > .map-sway-layer').forEach(e=> e.remove());
  const swayLayer = document.createElement('div'); swayLayer.className = 'map-sway-layer'; swayLayer.setAttribute('aria-hidden', 'true');
  if(layout) layout.insertBefore(swayLayer, layout.firstChild);
  const items = [];
  if(data){
    const addHit = (kind, x, y, w, h)=>{
      const el = document.createElement('span'); el.className = 'mfx-hit mfx-' + kind; el.dataset.mfxKind = kind; layer.appendChild(el);
      const it = {el, x, y, kind, w, h}; el._spot = it; items.push(it);
    };
    (data.c || []).forEach(p=> addHit('crystal', p[0], p[1]));
    (data.b || []).forEach(p=> addHit('bush', p[0], p[1]));
    (data.w || []).forEach(p=> addHit('water', p[0], p[1], p[2], p[3]));
    (data.t || []).forEach(p=> addHit('tree', p[0], p[1]));
    if(mfxSway()){
      const trees = (data.t || []).filter(p=> p[0] > 6 && p[0] < 94 && p[1] > 8 && p[1] < 92), step = Math.max(1, Math.ceil(trees.length / 14));
      trees.filter((_, i)=> i % step === 0).forEach((p, i)=>{
        const el = mfxPatch(swayLayer, 'mfx-sway', 12, 13), amp = 0.6 + ((i * 37) % 5) / 10;
        el.style.setProperty('--sw', amp.toFixed(2) + 'deg'); el.style.animationDuration = (4 + ((i * 53) % 31) / 10).toFixed(1) + 's'; el.style.animationDelay = '-' + (((i * 29) % 60) / 10).toFixed(1) + 's';
        items.push({el, x: p[0], y: p[1], kind: 'tree', patch: true});
      });
    }
  }
  let G = null;
  const place = ()=>{
    const g = mfxGeo(canvas); if(!g) return; G = g; layer._geo = g;
    if(!swayLayer._bgLayers){ const css = getComputedStyle(layout).backgroundImage || '', all = mfxSplitLayers(css), u = all.findIndex(l=> /url\(/.test(l)); swayLayer._bgLayers = u >= 0 ? all.slice(0, u + 1) : []; }
    items.forEach(it=>{
      if(it.patch){ if(!swayLayer._bgLayers.length){ it.el.style.display = 'none'; return; } mfxPlacePatch(swayLayer, it.el, g, it.x, it.y); return; }
      const cx = g.ax + it.x / 100 * g.dw, cy = g.ay + it.y / 100 * g.dh, tap = Math.max(30, 7 * g.s);
      const w = it.kind === 'water' ? Math.max(30, Math.min(220, it.w / 100 * g.dw * 0.8)) : tap, h = it.kind === 'water' ? Math.max(26, Math.min(140, it.h / 100 * g.dh * 0.8)) : tap;
      it.el.style.left = cx.toFixed(1) + 'px'; it.el.style.top = cy.toFixed(1) + 'px'; it.el.style.width = w.toFixed(1) + 'px'; it.el.style.height = h.toFixed(1) + 'px';
    });
  };
  place();
  const live = ()=> layer.querySelectorAll('.mfx-fx').length < 24;
  const fx = (cls, x, y, ms, css)=>{ const e = document.createElement('i'); e.className = 'mfx-fx ' + cls; e.style.left = x.toFixed(1) + 'px'; e.style.top = y.toFixed(1) + 'px'; if(css) Object.keys(css).forEach(k=> e.style.setProperty(k, css[k])); layer.appendChild(e); setTimeout(()=> e.remove(), ms); return e; };
  layer.addEventListener('click', e=>{
    const t = e.target.closest && e.target.closest('.mfx-hit'); if(!t || !t._spot) return;
    e.stopPropagation();
    const sp = t._spot, now = performance.now(); if(t._until && now < t._until) return; t._until = now + 320;
    const r = t.getBoundingClientRect(), C = (G || mfxGeo(canvas) || {C: canvas.getBoundingClientRect()}).C, vis = mfxVisual() && live();
    const cx = r.left + r.width / 2 - C.left, cy = r.top + r.height / 2 - C.top, px = e.clientX - C.left, py = e.clientY - C.top;
    if(sp.kind === 'crystal'){
      mfxPlay('crystalTing', t, 0.9 + Math.random() * 0.22, 'c:' + sp.x + ',' + sp.y);
      if(vis) for(let i = 0; i < 4; i++) fx('crystal-sparkle', cx + (Math.random() - 0.5) * 22, cy + (Math.random() - 0.5) * 22, 1100).style.animationDelay = (i * 0.08) + 's';
    } else if(sp.kind === 'water'){
      mfxPlay('waterPlop', t, 0.9 + Math.random() * 0.25, 'w:' + sp.x + ',' + sp.y);
      if(vis){ fx('mfx-ripple', px, py, 1000); fx('mfx-ripple r2', px, py, 1200); for(let i = 0; i < 3; i++) fx('mfx-drop', px, py, 800, {'--dx': ((i - 1) * 9 + (Math.random() - 0.5) * 5).toFixed(1) + 'px', '--dy': (-12 - Math.random() * 8).toFixed(1) + 'px'}); }
    } else if(sp.kind === 'bush' || sp.kind === 'tree'){
      const tree = sp.kind === 'tree';
      mfxPlay('bushRustle', t, tree ? 0.85 : null, (tree ? 't:' : 'b:') + sp.x + ',' + sp.y);
      if(vis && G && swayLayer._bgLayers && swayLayer._bgLayers.length){
        const p = mfxPatch(swayLayer, 'mfx-shake' + (tree ? ' mfx-tree-shake' : ''), tree ? 12 : 8, tree ? 13 : 7); mfxPlacePatch(swayLayer, p, G, sp.x, sp.y); setTimeout(()=> p.remove(), 520);
        for(let i = 0; i < 3; i++) fx('mfx-leaf', cx, cy, 900, {'--dx': ((i - 1) * 14 + (Math.random() - 0.5) * 6).toFixed(1) + 'px', '--dy': (-10 - Math.random() * 12).toFixed(1) + 'px'});
      }
    }
  });
  const fireSel = ':scope > .cave-fire.is-lit, :scope > .cave-fire.is-out, :scope > .map-campfire';
  const editing = ()=> canvas.classList.contains('layout-editing') || canvas.classList.contains('link-editing');
  const fireAt = (cx, cy)=>{
    let best = null, bd = 26;
    canvas.querySelectorAll(fireSel).forEach(f=>{ const r = (f.querySelector('.mcf-fire') || f).getBoundingClientRect(), d = Math.hypot(cx - (r.left + r.width / 2), cy - (r.top + r.height / 2)); if(d < bd){ bd = d; best = f; } });
    return best;
  };
  const onClick = e=>{
    if(editing() || (e.target.closest && e.target.closest('.map-node, .map-spot, .map-curio, [data-lkey], button, a, input, select, textarea, .map-pawn'))) return;
    const f = fireAt(e.clientX, e.clientY); if(!f) return;
    e.stopPropagation(); mfxFireToggle(f, canvas);
  };
  canvas.addEventListener('click', onClick, true);
  let hoverRaf = 0;
  const onMove = e=>{ if(e.pointerType && e.pointerType !== 'mouse') return; if(hoverRaf) return; hoverRaf = requestAnimationFrame(()=>{ hoverRaf = 0; canvas.classList.toggle('mfx-fire-hover', !editing() && !!fireAt(e.clientX, e.clientY)); }); };
  canvas.addEventListener('pointermove', onMove, {passive: true});
  let raf = 0; const kick = ()=>{ if(raf) return; raf = requestAnimationFrame(()=>{ raf = 0; if(!layer.isConnected) return; place(); }); };
  window.addEventListener('resize', kick); document.addEventListener('scroll', kick, {capture: true, passive: true});
  const iv = setInterval(()=>{ if(!layer.isConnected){ stop(); return; }
    if(document.hidden) return;
    if(document.body.dataset.tab !== 'play') return;
    if(layout && swayLayer.parentNode === layout && layout.firstChild !== swayLayer) layout.insertBefore(swayLayer, layout.firstChild);
    const g = mfxGeo(canvas); if(g && (!G || g.key !== G.key)) place(); }, 500);
  let mo = null, ro = null;
  try{ if(layout && typeof MutationObserver !== 'undefined'){ mo = new MutationObserver(()=>{ if(swayLayer.parentNode === layout && layout.firstChild !== swayLayer) layout.insertBefore(swayLayer, layout.firstChild); });
    mo.observe(layout, {childList: true}); } }catch(e){}
  try{ if(typeof ResizeObserver !== 'undefined'){ ro = new ResizeObserver(()=> kick()); if(layout) ro.observe(layout); ro.observe(canvas); } }catch(e){}
  function stop(){ clearInterval(iv); try{ if(mo) mo.disconnect(); if(ro) ro.disconnect(); }catch(e){} swayLayer.remove(); window.removeEventListener('resize', kick); document.removeEventListener('scroll', kick, true); canvas.removeEventListener('click', onClick, true); canvas.removeEventListener('pointermove', onMove); if(window.__bwMapFxStop === stop) window.__bwMapFxStop = null; }
  window.__bwMapFxStop = stop;
  return layer;
}
function mfxFireToggle(f, canvas){
  const now = performance.now(); if(f._fxUntil && now < f._fxUntil) return; f._fxUntil = now + 450;
  const out = f.classList.contains('is-out'), camp = f.classList.contains('map-campfire'), vis = mfxVisual(), key = 'fire:' + (f.dataset.fireNode || 'camp');
  const dark = canvas.querySelector(':scope > .cave-dark'), apply = ()=>{ try{ if(dark && dark._apply) dark._apply(); }catch(e){} };
  if(f._lit == null) f._lit = 1;
  const ease = (to, ms, done)=>{
    const tok = f._litTok = (f._litTok || 0) + 1, from = f._lit, t0 = performance.now();
    if(!vis){ f._lit = to; apply(); if(done) done(); return; }
    const step = ()=>{ if(f._litTok !== tok) return; const k = Math.min(1, (performance.now() - t0) / ms), e = to < from ? k * k : 1 - (1 - k) * (1 - k); f._lit = from + (to - from) * e; apply();
      if(k < 1) requestAnimationFrame(step); else if(done) done(); };
    requestAnimationFrame(step);
  };
  if(!out){
    mfxPlay('fireOut', f, null, key);
    f.classList.add('is-out'); f.classList.remove('is-igniting');
    if(vis) mfxSmoke(f);
    ease(0, 600, ()=>{ f.classList.remove('is-lit'); apply(); });
  } else {
    mfxPlay('fireIgnite', f, null, key);
    f.classList.remove('is-out'); if(!camp) f.classList.add('is-lit', 'is-igniting');
    if(!camp) setTimeout(()=> f.classList.remove('is-igniting'), 1600);
    ease(1, 800);
  }
}
function nodeRewardTier(node, map){
  const base = node && (CONQUEST_NODE_REWARDS[node.kind] || CONQUEST_NODE_REWARDS[baseKind(node.kind)]); if(!base) return null;
  const o = (node && node.rewards) || {};
  const fcMap = (()=>{ try{ if(typeof FIRST_CLEAR_MAP_STEP === 'undefined' || typeof mapUnlockNumberOf !== 'function' || node.tower || node.pro || node.dungeonId) return 0;
    const mp = typeof map === 'string' ? (typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS.find(x=> x.id === map) : null) : (map || (typeof mapOfNode === 'function' ? mapOfNode(node) : null));
    if(!mp || mp.endless || mp.tower) return 0; const n = mapUnlockNumberOf(mp.id); return n > 0 ? n : 0; }catch(e){ return 0; } })();
  const pick = (k, f)=> (o[k] && o[k][f] != null && o[k][f] !== '') ? Math.max(0, Number(o[k][f])||0) : (k === 'first' && fcMap ? Math.round(base[k][f] * (1 + (FIRST_CLEAR_MAP_STEP[f] || 0) * fcMap)) : base[k][f]);
  if(node.tower) return {first:{gold:pick('first','gold'), dust:pick('first','dust')}, repeat:{gold:0, dust:0}};
  const dp = node.dungeonId && typeof dailyDungeonPay === 'function' && dailyDungeonPay(node.dungeonId), half = (k, v)=> typeof econScale === 'function' ? econScale('conquestRepeat', k, v) : v;
  if(dp) return {first:{gold:pick('first','gold') + (dp.gold||0), dust:pick('first','dust') + (dp.dust||0), blossoms: dp.blossoms||0}, repeat:{gold: dp.gold||0, dust: dp.dust||0, blossoms: dp.blossoms||0}, dungeonPay: true};
  if((node.kind === 'skirmish' || baseKind(node.kind || '') === 'skirmish') && !(o.repeat && Object.keys(o.repeat).some(f=> o.repeat[f] != null && o.repeat[f] !== ''))){
    let e = 1; try{ if(typeof nodeEnergyCost === 'function') e = Math.max(1, nodeEnergyCost(map || undefined, node) || 1); }catch(err){ e = 1; }
    return {first:{gold:pick('first','gold'), dust:pick('first','dust')}, repeat:{gold: half('gold', 8 * e), dust: half('dust', 2 * e)}, repeatEnergy: e};
  }
  return {first:{gold:pick('first','gold'), dust:pick('first','dust')}, repeat:{gold: half('gold', pick('repeat','gold')), dust: half('dust', pick('repeat','dust'))}};
}
function rollSRankFind(mapId, rank, rng){
  if(!rankAtLeast(rank, 'S')) return null;
  const map = CONQUEST_MAPS.find(x=> x.id === mapId); if(!map) return null;
  const main = mainConquestMaps(), root = map.sub ? CONQUEST_MAPS.find(x=> x.id === map.parent) : map;
  if(main.indexOf(root) < S_FIND_FROM_MAP) return null;
  const flag = 'sfind:' + root.id; if(loadDialogueFlags()[flag]) return null;
  if((rng || Math.random)() >= S_FIND_CHANCE) return null;
  const defs = getCardDefs(), owned = id=> myUnlockedCardIds.has(id) || ((myCardCopies[id]||[]).length > 0);
  const pool = [...new Set([root, ...CONQUEST_MAPS.filter(x=> x.sub && x.parent === root.id)].flatMap(mp=> mp.nodes.flatMap(n=> Object.keys(n.deck||{}))))]
    .filter(id=> defs[id] && !defs[id].token && !defs[id].test && !isEquipmentDef(defs[id]) && !isUnattainable(defs[id]) && !owned(id));
  if(!pool.length) return null;
  setDialogueFlag(flag, true);
  return pool[Math.floor((rng || Math.random)()*pool.length)];
}
function skirmDecksOf(ent){ const b = (ent && ent.bpro) || []; return b.length ? b : ((ent && ent.pro) || []); }
function skirmMapShowcase(mapId){
  try{ const defs = getCardDefs(), ids = (mpEntry(mpTopOf(mapId)).cards || []).filter(id=> defs[id] && !defs[id].token);
    ids.sort((a,b)=> (RARITY_TIER_BANDS.indexOf(defs[b].rarity||'common') - RARITY_TIER_BANDS.indexOf(defs[a].rarity||'common')) || (((defs[b].attack||0) + (defs[b].health||0)*0.5) - ((defs[a].attack||0) + (defs[a].health||0)*0.5)) || String(a).localeCompare(String(b)));
    return ids[0] || null; }catch(e){ return null; }
}
function skirmYou(){ if(!adminModeEnabled) return refDefaultSet(); let v = null; try{ v = localStorage.getItem(SKIRM_YOU_KEY); }catch(e){}
  return v === 'my' ? 'my' : (v && refSetIds().includes(v) ? v : refDefaultSet()); }
function refPlayActive(){ return !!adminModeEnabled && refPlayPrefs().on; }
function xrefKeyOf(entId){ return null; }
function mapSpread(pos, w, h){
  const out = pos.map((p, i)=> p && {...p, x: p.x * w / 100, y: p.y * h / 100 + (i % 2 ? 4 : -4)});
  for(let k = 0; k < 80; k++) out.forEach((a, i)=>{ if(a) out.forEach((b, j)=>{ if(!b || j <= i) return; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; if(d >= 56) return;
    const m = (56 - d) / 2 / d; a.x -= dx * m; a.y -= dy * m; b.x += dx * m; b.y += dy * m; [a, b].forEach(q=>{ q.x = Math.min(w * .93, Math.max(w * .07, q.x)); q.y = Math.min(h * .92, Math.max(h * .08, q.y)); }); }); });
  return out.map(p=> p && {...p, x: p.x * 100 / w, y: p.y * 100 / h});
}
function ui14ProSpots(map, positions, base, n){
  const out = []; if(!map || !positions || !n) return out;
  const idx = {}; map.nodes.forEach((nd, i)=> idx[nd.key] = i);
  const segs = [], pts = [];
  map.nodes.forEach((nd, i)=>{ const P = positions[i]; if(!P) return; pts.push(P); if(nd.ambush) return;
    const reqs = Array.isArray(nd.requires) ? nd.requires : (i > 0 ? [map.nodes[i-1].key] : []);
    reqs.forEach(k=>{ const j = idx[k]; if(j === undefined || map.nodes[j].ambush || !positions[j]) return; segs.push([positions[j], P]); }); });
  const segDist = (p, a, b)=>{ const dx = b.x - a.x, dy = b.y - a.y, L = dx*dx + dy*dy; let t = L ? ((p.x - a.x)*dx + (p.y - a.y)*dy) / L : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(p.x - (a.x + t*dx), p.y - (a.y + t*dy)); };
  const cands = []; [11, 14, 18, 23, 29].forEach(r=>{ for(let k = 0; k < 16; k++){ const a = k * Math.PI / 8 + (r % 2 ? Math.PI / 16 : 0); cands.push({x: base.x + Math.cos(a) * r, y: base.y + Math.sin(a) * r * 1.1}); } });
  const far = (a, b, pct)=> innerWidth < 768 ? Math.hypot((a.x - b.x) * (innerWidth - 36), (a.y - b.y) * Math.max(260, innerHeight - 340)) >= 5200 : Math.hypot(a.x - b.x, a.y - b.y) >= pct;
  for(let i = 0; i < n; i++){
    const pick = cands.find(c=> c.x >= 8 && c.x <= 92 && c.y >= 8 && c.y <= 90 && segs.every(s=> segDist(c, s[0], s[1]) >= 6) && pts.every(p=> far(c, p, 9)) && out.every(o=> !o || far(c, o, 8)));
    out.push(pick ? {x: +pick.x.toFixed(2), y: +pick.y.toFixed(2)} : null);
  }
  return out;
}
function adminUnclearMap(mapId){
  if(!adminModeEnabled) return; const map = CONQUEST_MAPS.find(m=> m.id === mapId); if(!map) return;
  const ids = new Set(map.nodes.filter(n=> n.kind !== 'tutorial').map(n=> conquestNodeId(mapId, n.key)));
  const p = loadConquestProgress(); const before = p.completed.length;
  p.completed = p.completed.filter(id=> !ids.has(id)); ids.forEach(id=>{ delete p.ranks[id]; }); saveConquestProgress(p);
  try{ const c = cardRewardsClaimed(); ids.forEach(id=> c.delete(id)); localStorage.setItem(CARD_REWARD_CLAIMED_KEY, JSON.stringify([...c])); }catch(e){}
  showToast(`↩ ${before - p.completed.length} fight${before - p.completed.length === 1 ? '' : 's'} on ${map.name} set back to not cleared.`, 'ok');
}
function ambushOnRoad(map, pos){ const sp = ambushRoadSpot(map, pos); if(sp) pos[sp.index] = {x: sp.x, y: sp.y}; return pos; }
function toggleConquestImmersive(body){
  const on = !document.body.classList.contains('conquest-immersive');
  document.body.classList.toggle('conquest-immersive', on);
  try{
    if(on && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(()=>{});
    if(!on && document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(()=>{});
  }catch(e){}
  renderConquestSubTab(body || document.getElementById('playSubBody'));
}
function dailyDungeonPay(mapId){ return DAILY_DUNGEON_PAY[mapId] || null; }
function canRaiseDungeonKeyCap(){
  const next = dungeonKeyCapNext(); if(!next) return {ok:false, why:'max'};
  if((myCurrencies.gold||0) < next.cost.gold || (myCurrencies.dust||0) < next.cost.dust) return {ok:false, why:'cost', next};
  if(!adminModeEnabled && next.strange && ownedCount('strange-materia') < next.strange) return {ok:false, why:'strange', next};
  return {ok:true, next};
}
function raiseDungeonKeyCap(){
  const c = canRaiseDungeonKeyCap(); if(!c.ok) return false;
  myCurrencies.gold -= c.next.cost.gold; myCurrencies.dust -= c.next.cost.dust; try{ saveCurrencies(); }catch(e){}
  if(c.next.strange && !adminModeEnabled) try{ spendCopies('strange-materia', c.next.strange); }catch(e){}
  try{ localStorage.setItem(DUNGEON_KEY_CAP_KEY, String(c.next.cap)); }catch(e){}
  try{ logTxn({action:'dungeonKeyCap', source:'Forge', before: c.next.cap - 1, after: c.next.cap}); }catch(e){}
  try{ livePushProgress(true); }catch(e){}
  return c.next;
}
function isDailyDungeonMap(map){ return !!(map && map.endless && !map.tower); }
function unlockedDailyDungeons(progress){
  try{ progress = progress || loadConquestProgress();
    return DAILY_DUNGEONS.map(dd=> dd.mapId && CONQUEST_MAPS.find(m=> m.id === dd.mapId)).filter(m=> m && isDailyDungeonMap(m) && !m.preview && isMapUnlocked(m, progress));
  }catch(e){ return []; }
}
function gdType(id){ return CoopM ? CoopM.typeOf(id || GD.typeId || 'hollow') : null; }
function gdLocalTake(key){ try{ const o = gdLocalCodes(); o[key] = Date.now() + 30 * 60000; localStorage.setItem(GD_LOCAL_CODES_KEY, JSON.stringify(o)); }catch(e){} }
function gdResumeRun(snap){
  const g = snap.gd; if(!CoopM || GD.s || !g || !g.start || !CoopM.DUNGEONS[g.typeId]){ clearResumeSnapshot(); return false; }
  gdDefs();
  if(g.start.defsHash !== GD.defsHash){
    clearResumeSnapshot(); if(g.energyPaid > 0){ GD.energyPaid = g.energyPaid; GD.startSeed = g.start.seed >>> 0; gdEnergyBack(true); } showToast(TX('ui.rp1-run-stale'), 'warn'); return false; }
  GD.typeId = g.typeId; gdBegin('solo', g.code, true, {restore: true}); Object.assign(GD, {energyPaid: g.energyPaid | 0, startSeed: g.start.seed >>> 0});
  GD.s.restore(g.start, g.log); if(!matchState || !matchState.coop){ clearResumeSnapshot(); gdClose(true); return false; }
  matchState.matchUid = snap.matchUid; showToast(TX('toast.picking-up-your-unfinished-match-where', {n: snap.round})  ); return true;
}
async function gdLeaveAsk(){
  const m = matchState; if(await bwConfirm({title: TX('ui.ar3-leave'), body: TX('ui.rp1-leave-run'), okLabel: TX('ui.ar3-leave'), focusCancel: true, centre: true}) && matchState === m && !m.over && !m.resultDecided) gdLeaveRun();
}
function gdClaim(c){
  const m = matchState, S = GD.s; if(!m || !m.coop || !S || m.over || m.resolving) return;
  const r = S.claim(c); if(!r || !r.ok){ if(c.kind === 'pitch') denyShake(document.querySelector(`.card-tile[data-handuid="${c.uid}"]`) || document.getElementById('dropDiscard')); if(r && r.why === 'done' && c.kind === 'pass') return; if(c.kind === 'pitch' && r && r.why === 'pitched') return; battleToast(TX('ui.coop2-refused'), 'warn'); return; }
  fightSafe(renderHand, 'renderHand'); fightSafe(updateControlsDisabled); gdRenderCoopBar();
}
function gdKindLine(){ const k = GD.kind; return `<span class="gd-kind gd-kind-${k}">${escapeHtml(TX(k === 'live' ? 'ui.ar3-live-tag' : k === 'solo' ? 'ui.ar3-solo-tag' : 'ui.ar3-local-tag'))}</span>`; }
function gdFriendsHTML(){
  let list = []; try{ list = socialBuckets().friends; }catch(e){}
  if(!list.length) return `<p class="gd-note">✉️ ${escapeHtml(TX('ui.ar3-no-friends'))}</p>`;
  return `<div class="gd-friends"><b>✉️ ${escapeHtml(TX('ui.ar3-invite'))}</b>${list.slice(0, 12).map(f=> `<span class="gd-friend">${Social.online.has(f.other.id) ? '🟢' : '⚪'} ${escapeHtml(f.other.display_name || 'Player')} <button type="button" class="btn small" data-gd-act="invite" data-id="${escapeAttr(f.other.id)}" data-name="${escapeAttr(f.other.display_name || 'Player')}">${escapeHtml(TX('ui.ar3-invite-btn'))}</button></span>`).join('')}</div>`;
}
function gdEndHTML(){
  const e = GD.endInfo || {}, cleared = e.cleared || 0, total = e.total || gdPartCount(GD.typeId), all = e.how === 'cleared';
  const sum = GD.paid.reduce((a, r)=> ({gold: a.gold + (r.gold || 0), dust: a.dust + (r.dust || 0)}), {gold: 0, dust: 0});
  const ranks = GD.paid.filter(p=> p.rank).map(p=> `<span class="rank-hex rw-mini rw-inline rank-${escapeAttr(p.rank)}" aria-label="${escapeAttr(TX('ui.coop2-rank-aria', {rank: p.rank}))}"><i></i><b>${escapeHtml(p.rank)}</b></span>`).join('');
  const cards = GD.paid.filter(p=> p.card).map(p=> `<p class="gd-note">🃏 ${escapeHtml(TX('ui.coop2-card-drop', {name: gdNameOf(gdDefOf(p.card))}))}</p>`).join('');
  return gdHeadHTML(`👥 ${escapeHtml(gdThemedName(GD.typeId))}`, gdKindLine()) + `<div class="gd-panel ${all ? 'is-won' : 'is-lost'}" role="status"><h3>${all ? '👑' : '🌊'} ${escapeHtml(all ? TX('ui.dungeon1-run-cleared', {name: gdThemedName(GD.typeId)}) : TX('ui.ar3-run-over'))}</h3>
    <p class="gd-panel-sub">${escapeHtml(TX('ui.ar3-floors-cleared', {n: cleared, total}))} ${ranks}</p>${dungeon1PayLineHTML(GD.paid[GD.paid.length - 1] || {})}
    ${sum.gold || sum.dust ? `<div class="gd-chest"><span>${escapeHtml(TX('ui.ar3-chests-total'))}</span><b>${CURRENCY_META.gold.glyph} ${sum.gold}</b><b>${CURRENCY_META.dust.glyph} ${sum.dust}</b></div>` : ''}${cards}
    <button type="button" class="btn primary" data-gd-act="close">${escapeHtml(TX('ui.ui3-back-arena'))}</button></div>`; 
}
function towerCostNoteHTML(map, node){
  if(!node || !node.tower || node.virtual) return '';
  if(towerFloorCleared(node)) return `<p class="cnp-tower-cost is-free">${escapeHtml(TX('ui.tower-cost-free'))}</p>`;
  return `<p class="cnp-tower-cost">${escapeHtml(TX('ui.tower-cost-refund', {n: nodeEnergyCost(map, node) || 1}))}</p>`;
}
function cqMapMenu(pill){
  const row = pill.parentElement, list = document.getElementById('conquestMapList'); if(!list || row.querySelector('.cq-map-menu')) return;
  const menu = document.createElement('div'); menu.className = 'cq-map-menu'; menu.setAttribute('role', 'menu'); menu.setAttribute('aria-label', TX('ui.uiux1d2-maps'));
  const close = focus=>{ menu.remove(); pill.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', out, true); if(focus) pill.focus({preventScroll: true}); };
  const out = e=>{ if(!menu.isConnected || !menu.contains(e.target)){ close(false); if(e.target.closest && e.target.closest('#cqMapPill')) e.preventDefault(); } };
  let cur = null;
  list.querySelectorAll('.conquest-map-item').forEach(chip=>{
    const here = chip.classList.contains('selected'), locked = chip.classList.contains('locked'), it = document.createElement('button'), q = c=> (chip.querySelector(c) || {}).textContent || '';
    it.type = 'button'; it.className = 'cq-row' + (here ? ' is-here' : '') + (locked ? ' is-locked' : ''); it.setAttribute('role', 'menuitem'); if(chip.dataset.mapid) it.dataset.mapid = chip.dataset.mapid;
    const num = q('.cmi-num'), ico = chip.querySelector('.cmi-ico');
    if(num) it.insertAdjacentHTML('beforeend', `<b class="cq-n">${num}</b>`);
    if(ico) it.append(...ico.cloneNode(true).childNodes, ' ');
    it.append(`${q('.cmi-name')}${chip.classList.contains('is-cleared') ? ' ✓' : ''}${here ? ' ▴' : ''}`);
    if(chip.title) it.title = chip.title; if(here){ it.setAttribute('aria-current', 'true'); cur = it; } if(locked) it.setAttribute('aria-disabled', 'true');
    it.onclick = ()=>{ if(locked){ denyShake(it); showToast(chip.title, 'warn'); return; } close(here); if(!here) chip.click(); };
    menu.appendChild(it);
  });
  const nt = row.querySelector('.cq-note');
  if(cur && nt && !nt.getClientRects().length){ const d = document.createElement('p'); d.className = 'cq-row-note'; d.textContent = nt.textContent; cur.after(d); }
  Object.assign(menu.style, {left: pill.offsetLeft - 1 + 'px', top: pill.offsetTop - 1 + 'px', width: pill.offsetWidth + 2 + 'px'});
  row.appendChild(menu); pill.setAttribute('aria-expanded', 'true');
  menu.addEventListener('keydown', e=>{ if(e.key === 'Escape'){ e.stopPropagation(); close(true); return; } const step = {ArrowDown: 1, ArrowUp: -1}[e.key]; if(!step) return; e.preventDefault(); e.stopPropagation();   const rows = [...menu.querySelectorAll('.cq-row')], i = rows.indexOf(document.activeElement); rows[(i + step + rows.length) % rows.length].focus(); });
  if(cur){ const tail = document.createElement('i'); tail.style.cssText = `flex:none; height:${Math.max(0, menu.clientHeight - (menu.scrollHeight - cur.offsetTop))}px`; menu.appendChild(tail); menu.scrollTop = cur.offsetTop; cur.focus({preventScroll: true}); }
  setTimeout(()=> document.addEventListener('pointerdown', out, true), 0);
}
function startTipTicker(el, tips){
  if(!el || el.dataset.ticking) return; el.dataset.ticking = '1';
  const list = tips || GAME_TIPS;
  const order = tips ? list.slice() : list.slice().sort(()=> Math.random() - .5);
  let i = 0;
  const show = ()=>{
    if(!el.isConnected) return;
    if(document.hidden || fxaud2InMatch()){ setTimeout(show, 2000); return; }
    const next = order[i++ % order.length];
    const out = el.querySelector('.tip-line:not(.tip-out)');
    if(out){ try{ out.style.translate = getComputedStyle(out).translate; }catch(e){} out.classList.add('tip-out'); setTimeout(()=> out.remove(), 450); }
    setTimeout(()=>{ if(!el.isConnected) return; const line = document.createElement('span'); line.className = 'tip-line'; line.textContent = next; el.appendChild(line); }, out ? 280 : 0);
    setTimeout(show, 14000);
  };
  show();
}
function swapClearlyBetter(d, o, opts){
  if(!d || !o || d.id === o.id || typeof d.attack !== 'number' || typeof o.attack !== 'number') return false;
  if(!(opts && opts.anyCost) && swapCostBracket(d) > swapCostBracket(o)) return false;
  if((+d.wait || 0) > (+o.wait || 0)) return false;
  const a = swapStrength(d), b = swapStrength(o); if(!(a > b)) return false;
  if(!(opts && opts.legacy) && swapMuchBetterOn()) return a - b >= Math.max(SWAP_MUCH_BETTER_MIN_GAIN, b * SWAP_MUCH_BETTER_MARGIN);
  return strictlyDominates(d, o) || a - b >= Math.max(1, b * SWAP_CLEAR_MARGIN);
}
function swapEligibleDef(d){ return !!(d && !d.token && !d.test && !d.hero && !d.isLeader && !isEggRewardCard(d)   && (!d.cardType || d.cardType === 'unit') && d.id !== 'wandering-traveller' && typeof d.attack === 'number' && (d.health || 0) > 0); }
function mapDockNode(map, visibleFlags, fogShown){
  const sel = map.nodes.find(n=> n.key === conquestSelectedNodeKey), ok = n=> n && mapUsesSheet(map, n);
  const idx = n=> map.nodes.indexOf(n);
  if(ok(sel) && visibleFlags[idx(sel)]) return sel;
  const cur = fogShown.map(o=> o.n).find(n=> visibleFlags[idx(n)] && ok(n)), boss = mapBossNode(map);
  return cur || (ok(boss) && visibleFlags[idx(boss)] ? boss : null);
}
function renderConquestSubTab(body){
  if(body && !body.isConnected) return;
  try{ uxgMapHint(); }catch(_){}
  healTutorial2Flag(); rel2TellMurgle();
  try{ if(!matchState) resumeLastMap(); }catch(e){} rel2FirstMapHint();
  if(!loadTutorial2Done() && !(typeof conquestLayoutEdit !== 'undefined' && conquestLayoutEdit) && conquestSelectedMap !== 'mtut') conquestSelectedMap = 'mtut';
  { const hid = CONQUEST_MAPS.find(m=> m.id === conquestSelectedMap); if(hid && dungeonHiddenFromPlayer(hid)) conquestSelectedMap = hid.parent || 'm1';
    if(!hid && c13IsAdminMap(conquestSelectedMap)) conquestSelectedMap = 'm1'; }
  if(loadTutorial2Done() && !matchState) healMapProgress();
  setTimeout(maybeOfferDeckSwap, 600);
  setTimeout(fix8AutoCamp, 900);
  setTimeout(raidgateOpen, 1000);
  grantClearedBossLeaders();
  if(!matchState) document.body.classList.add('conquest-full');
  document.querySelectorAll('.cnp-rw-zoom').forEach(z=> z.remove());
  const progress = ensureTutorialMarkersComplete(loadConquestProgress());
  { try{ refreshHiddenSkirmishes(); }catch(e){} try{ applyJumperSkirmishes(); }catch(e){}
    const selMap = CONQUEST_MAPS.find(m=> m.id === conquestSelectedMap);
    const pops = selMap && isMapUnlocked(selMap, progress) ? HIDDEN_SKIRMISHES.filter(h=> h.map === selMap.id && hiddenJustRevealed(h.node.key) && selMap.nodes.some(n=> n.key === h.node.key)) : [];
    pops.forEach(h=> hiddenPopNow.add(h.node.key));
    if(pops.length){ setTimeout(()=> hiddenPopNow.clear(), 2600); markHiddenPopped(pops.map(h=> h.node.key)); pops.forEach((h, i)=> setTimeout(()=>{ try{ showToast(TX('toast.hidden-skirmish-found', {v1: h.node.icon, v2: h.node.name, v3: h.node.code}), 'ok'); SoundKit.nodeUnlock(); }catch(e){} }, 700 + i*600)); } }
  const wrapEl = document.getElementById('appWrap');
  if(wrapEl) wrapEl.classList.remove('wide-map');
  const prevMain = body.querySelector('.conquest-main');
  const keepScroll = prevMain ? prevMain.scrollTop : null, keepPage = window.scrollY;
  const sameMapRerender = !!(prevMain && prevMain.dataset.mapId && prevMain.dataset.mapId === conquestSelectedMap);
  const loadTok = ++conquestMapLoadToken, loadAlive = ()=> loadTok === conquestMapLoadToken;
  setTimeout(()=>{ const nm = body.querySelector('.conquest-main'); if(nm && keepScroll != null) nm.scrollTop = keepScroll; if(Math.abs(window.scrollY - keepPage) > 2) window.scrollTo(0, keepPage); }, 0);
  const worldOpen = worldRevealed();
  if(worldOpen && !loadDialogueFlags()['world_revealed_toast'] && !adminModeEnabled){ setDialogueFlag('world_revealed_toast', true); setTimeout(()=>{ try{ showToast(window.matchMedia && matchMedia('(max-width:899px)').matches ? TX('toast.the-world-opens-up-phone') : TX('toast.the-world-opens-up-every-map'), 'ok');   SoundKit.mapOpen(); }catch(e){} }, 600); }
  document.body.classList.toggle('world-hidden', !worldOpen);
  document.body.classList.toggle('cq-opening', !loadTutorial2Done() && conquestSelectedMap==='m1' && !adminModeEnabled);
  body.innerHTML = `
    <div class="conquest-layout ${worldOpen ? '' : 'world-hidden'} ${(!loadTutorial2Done() && (conquestSelectedMap==='m1' || conquestSelectedMap==='mtut')) ? 'is-opening' : ''}" id="conquestLayout">
      <div class="conquest-maps" id="conquestMapList"></div>
      <div class="conquest-main" id="conquestMain"></div>
    </div>
    <div class="conquest-tooltip" id="conquestTooltip" hidden></div>
    <button type="button" class="conquest-fight-fab" id="conquestFightFab" hidden>⚔️ Fight</button>`;
  const listEl = document.getElementById('conquestMapList');
  const firstLocked = mainConquestMaps().find(m=> !isMapUnlocked(m, progress));
  const selMain = (CONQUEST_MAPS.find(m=> m.id===conquestSelectedMap)||{}).sub ? CONQUEST_MAPS.find(m=> m.id===conquestSelectedMap).parent : conquestSelectedMap;
  listEl.innerHTML = mainConquestMaps().filter(m=> isMapUnlocked(m, progress)).map(map=>{
    const fightable = map.nodes.filter(n=> n.kind!=='raidboss' && n.kind!=='tutorial');
    const doneN = fightable.filter(n=> progress.completed.includes(conquestNodeId(map.id, n.key))).length;
    const cleared = doneN===fightable.length;
    const num = mapNumberOf(map.id), tip = cleared ? TX('ui.u3-map-chip-tip-cleared', {n: num, name: map.name}) : TX('ui.u3-map-chip-tip', {n: num, name: map.name, done: doneN, total: fightable.length});
    const tn = tierNum(num);
    return `<div class="conquest-map-item tier-${tn} ${map.id===selMain?'selected':''}${cleared ? ' is-cleared' : ''}" data-mapid="${map.id}" role="button" tabindex="0" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}" data-band="${mapBandStyle(num).includes('-fg') ? 'fg' : ''}" style="${mapBandStyle(num)}">
      <div class="cmi-num" aria-hidden="true">${num == null ? '' : num}</div><div class="cmi-ico">${map.icon}</div>${cleared ? '<i class="cmi-tick" aria-hidden="true">✓</i>' : ''}
      <div class="cmi-body"><div class="cmi-name">${map.name}</div><div class="cmi-sub">${cleared ? '✓ Cleared' : `${doneN}/${fightable.length} cleared`}</div></div>
    </div>`;
  }).join('') + (firstLocked ? (()=>{ const num = mapNumberOf(firstLocked.id), tip = (()=>{ try{ return mapLockReason(firstLocked, progress); }catch(e){ return TX('ui.u3-map-chip-tip-locked', {n: num, name: firstLocked.name}); } })();
    return `<div class="conquest-map-item locked next-locked" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}"><div class="cmi-num" aria-hidden="true">${num == null ? '' : num}</div><div class="cmi-ico">🔒</div><div class="cmi-body"><div class="cmi-name">Next: ${escapeHtml(firstLocked.name)}</div><div class="cmi-sub">Locked</div></div></div>`; })() : '');
  listEl.insertAdjacentHTML('afterbegin', `<div class="conquest-map-item world-chip ${conquestWorldView?'selected':''}" id="conquestWorldChip" role="button" tabindex="0" title="See every map at once" aria-label="${escapeAttr(TX('ui.u3-map-chip-world'))}" data-band="" style="--band:#4f9fe0; --band-mix:30%;"><div class="cmi-ico">🧭</div><div class="cmi-body"><div class="cmi-name">World</div><div class="cmi-sub">All maps</div></div></div>`);
  { const wc = document.getElementById('conquestWorldChip'); const go = ()=> openConquestWorld(body);
    wc.addEventListener('click', go); wc.addEventListener('keydown', e=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); go(); } }); }
  if(conquestWorldView) listEl.querySelectorAll('.conquest-map-item.selected:not(.world-chip)').forEach(el=> el.classList.remove('selected'));
  if(window.__cqListScroll){ listEl.scrollTop = window.__cqListScroll.top; if(window.__cqListScroll.left) listEl.scrollLeft = window.__cqListScroll.left; } listEl.addEventListener('scroll', ()=>{ window.__cqListScroll = {top: listEl.scrollTop, left: listEl.scrollLeft}; }, {passive:true});
  try{ u3FitMapStrip(); u3WireChipPeek(listEl); requestAnimationFrame(u3FitMapStrip); }catch(e){}
  listEl.querySelectorAll('[data-mapid]').forEach(el=>{
    const go = ()=>{ if(conquestWorldView){ conquestWorldView = false; conquestSelectedMap = el.getAttribute('data-mapid'); conquestSelectedNodeKey = null; renderConquestSubTab(body); return; } conquestPanTo(el.getAttribute('data-mapid'), body, progress); };
    el.addEventListener('click', go);
    el.addEventListener('keydown', e=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); go(); } });
  });
  const mainEl = document.getElementById('conquestMain');
  const map = CONQUEST_MAPS.find(m=>m.id===conquestSelectedMap) || CONQUEST_MAPS[0];
  const layoutEl = document.getElementById('conquestLayout');
  if(layoutEl) layoutEl.className = mapStageClass(map.id);
  if(conquestWorldView){ document.body.classList.remove('cq-trail-on'); if(layoutEl) layoutEl.className = 'conquest-layout is-world'; renderConquestWorld(mainEl, body, progress); return; }
  conquestParallaxMount(layoutEl, map);
  if(!isMapUnlocked(map, progress) && !(adminModeEnabled && map.endless) && !(adminModeEnabled && pl2ProNodeOn(map, conquestSelectedNodeKey))){
    const backTo = mainConquestMaps().filter(m=> isMapUnlocked(m, progress)).pop() || CONQUEST_MAPS[0];
    mainEl.innerHTML = `<div class="empty-hint pg-locked-map"><p>🔒 ${escapeHtml(mapLockReason(map, progress))}</p><button type="button" class="btn small" id="pgLockedBack">${escapeHtml(TX('ui.pg-lock-back', {map: backTo.name}))}</button></div>`;
    { const b = document.getElementById('pgLockedBack'); if(b) b.onclick = ()=>{ conquestSelectedMap = backTo.id; conquestSelectedNodeKey = null; renderConquestSubTab(body); }; }
    cqMapPillMount(mainEl, `🗺️ ${map.name}`);
    return;
  }
  const trailOn = mapTrailOn(map);
  let positions = trailOn ? mapTrailPositions(map, mapNodePositions(map)) : mapNodePositions(map);
  const visibleFlags = map.nodes.map((n,i)=> isNodeVisible(map, n, i, progress));
  const fogBoss = mapBossNode(map), isDone = n=> progress.completed.includes(conquestNodeId(map.id, n.key));
  const fogAvail = new Set(trailOn ? map.nodes.filter((n,i)=> visibleFlags[i] && !isDone(n) && n.kind !== 'tutorial' && !n.secret && !(n.chance > 0)).map(n=> n.key) : []);
  const fogged = map.nodes.map((n,i)=> trailOn && !visibleFlags[i] && !isDone(n) && n !== fogBoss && !n.secret && !n.ambush && !(n.chance > 0) && n.kind !== 'tutorial' && !(Array.isArray(n.requires) && n.requires.some(k=> fogAvail.has(k))));
  const fogN = fogged.filter(Boolean).length;
  const gateNx = map.id === 'm1' && !loadTutorial2Done() ? null : mapGateNext(map), gateTo = gateNx && (!fogN || isMapUnlocked(gateNx, progress)) ? gateNx : null, gateFrom = gateTo ? Math.max(0, map.nodes.indexOf(mapEnderNodeOf(map.id))) : 0;
  if(gateTo) positions = positions.concat(mapGatePos(positions.concat(FEATURE_SPOTS.filter(x=> x.map === map.id).map(x=>{ const a = positions[map.nodes.findIndex(n=> n.key === spotAfter(x))]; return a && {x: a.x + 5, y: a.y - 27}; })).filter(Boolean), positions[gateFrom]));
  if(!conquestLayoutEdit && !map.endless && map.id !== 'mtut' && !(map.id === 'm1' && !loadTutorial2Done())) positions = mapCentred(positions, i=> !fogged[i] && !(trailOn && map.nodes[i] === fogBoss));
  if(!trailOn && !conquestLayoutEdit && !map.endless && innerWidth < 768) positions = mapSpread(positions, innerWidth - 36, Math.max(260, innerHeight - 340));
  const genDecor = generatedMapDecor(map, positions);
  const gateAt = gateTo ? positions.pop() : null, gateOpen = !!gateTo && isMapUnlocked(gateTo, progress);
  const gateFresh = gateOpen && !matchState && !reducedMotion() && fxLevel() !== 'none' && !loadDialogueFlags()['gate:' + gateTo.id] && !gateTo.nodes.some(n=> progress.completed.includes(conquestNodeId(gateTo.id, n.key))) && !(localStorage.getItem('bramblewood_maps_opened') || '').includes('"' + gateTo.id + '"');
  const nodeIndexByKey = {}; map.nodes.forEach((n,i)=>{ nodeIndexByKey[n.key]=i; });
  const edgeLines = [], trailGrads = [];
  const tutPhase = map.id === 'm1' && !loadTutorial2Done() && !conquestLayoutEdit;
  const tutIdx = map.nodes.findIndex(n=> n.key === 'tutorial2'), tutPos = tutIdx >= 0 ? positions[tutIdx] : null;
  const revealSet = (()=>{ try{ return new Set(JSON.parse(localStorage.getItem(MAP_REVEALED_KEY)||'[]')); }catch(e){ return new Set(); } })();
  if(!revealSet.size){ try{ const pr0 = progress; CONQUEST_MAPS.forEach(mm=>{ if(mm.id !== map.id && mm.nodes.some(nn=> pr0.completed.includes(conquestNodeId(mm.id, nn.key)))) revealSet.add(mm.id); }); }catch(e){} }
  const tutZoomOut = !tutPhase && !conquestLayoutEdit && !map.endless && !map.sub && !revealSet.has(map.id) && !revealSet.has('*') && !(typeof matchState !== 'undefined' && matchState && !matchState.over);
  if(tutZoomOut){ revealSet.add(map.id); try{ localStorage.setItem(MAP_REVEALED_KEY, JSON.stringify([...revealSet])); }catch(e){} }
  const zoomAt = tutPhase ? tutPos : (()=>{ const k = map.nodes.findIndex(nn=> nn.kind!=='tutorial' && !progress.completed.includes(conquestNodeId(map.id, nn.key))); return positions[k >= 0 ? k : 0] || tutPos; })();
  map.nodes.forEach((n,i)=>{
    if(tutPhase && n.kind!=='tutorial') return;
    if(n.kind==='tutorial' && n.stage===2 && !loadTutorialDone()) return;
    if(tutSideNodeHidden(map, n)) return;
    if(n.ambush) return;
    const reqs = Array.isArray(n.requires) ? n.requires : (i>0 ? [map.nodes[i-1].key] : []);
    reqs.forEach(reqKey=>{
      const j = nodeIndexByKey[reqKey];
      if(j===undefined || map.nodes[j].ambush) return;
      if(fogged[j] || fogged[i]) return;
      const A = positions[j], B = positions[i], geo = mapRoadGeom(map, positions, j, i), blocked = geo.blocked;
      let cls = nodeNeedsAllLinks(n) && reqs.length > 1 ? 'is-all' : '';
      const va = visibleFlags[j], vb = visibleFlags[i];
      let st = '';
      if(!va && !vb) cls += ' is-dark';
      else if(va !== vb){ const gid = `trl-${map.id}-${j}-${i}`, from = va ? A : B, to = va ? B : A;
        trailGrads.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}"><stop offset="0" class="trl-on"/><stop offset=".35" class="trl-on"/><stop offset="1" class="trl-off"/></linearGradient>`);
        st = ` style="stroke:url(#${gid})"`; cls += ' is-half'; }
      if(hiddenPopNow.has(n.key) || hiddenPopNow.has(map.nodes[j].key)) cls += ' trail-pop';
      cls = cls.trim();
      if(trailOn){ const my = ((A.y + B.y) / 2).toFixed(2); edgeLines.push(`<path ${cls ? `class="${cls}" ` : ''}${st} data-a="${map.nodes[j].key}" data-b="${n.key}" d="M ${A.x} ${A.y} C ${A.x} ${my}, ${B.x} ${my}, ${B.x} ${B.y}" />`); }
      else if(blocked){ const cx = geo.cx, cy = geo.cy;
        edgeLines.push(`<path class="${cls} is-curve"${st} data-a="${map.nodes[j].key}" data-b="${n.key}" d="M ${A.x} ${A.y} Q ${cx.toFixed(2)} ${cy.toFixed(2)} ${B.x} ${B.y}" />`); }
      else edgeLines.push(`<line ${cls ? `class="${cls}" ` : ''}${st} data-a="${map.nodes[j].key}" data-b="${n.key}" x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" />`);
    });
  });
  if(gateTo){ const A = positions[gateFrom], my = ((A.y + gateAt.y) / 2).toFixed(2); edgeLines.push(`<path${gateOpen ? '' : ' class="is-dark"'} data-b="gate" d="M ${A.x} ${A.y} C ${A.x} ${my}, ${gateAt.x} ${my}, ${gateAt.x} ${gateAt.y}" />`); }
  mainEl.className = 'conquest-main' + (map.endless && map.axis === 'x' ? ' endless-x-main' : '') + (map.endless && map.axis !== 'x' ? ' endless-y-main' : '');
  mainEl.dataset.mapId = map.id;
  { const lay = mainEl.parentElement; if(lay){ lay.querySelectorAll(':scope > .season-veil').forEach(v=> v.remove()); lay.insertAdjacentHTML('beforeend', `<div class="season-veil season-${currentSeason()}" aria-hidden="true"></div>`); if(getComputedStyle(lay).position==='static') lay.style.position = 'relative'; } }
  const fogShown = map.nodes.map((n,i)=> ({n, i})).filter(o=> !fogged[o.i] && !isDone(o.n) && o.n.kind !== 'tutorial' && !o.n.secret && !(o.n.chance > 0) && o.n !== fogBoss);
  const fogEdge = fogN && fogShown.length ? Math.min(...map.nodes.map((n,i)=> !fogged[i] && n !== fogBoss && !n.secret && !(n.chance > 0) && n.kind !== 'tutorial' ? positions[i].y : 100)) - 8 : 0;
  const fogNext = fogShown.find(o=> visibleFlags[o.i]) || fogShown[0];
  if(conquestFogSeen[map.id] > fogN) conquestFogLift[map.id] = Date.now() + 900; conquestFogSeen[map.id] = fogN;
  const fogLift = (conquestFogLift[map.id] || 0) > Date.now();
  const fogHTML = fogEdge > 6 ? `<div class="map-fog${fogLift ? ' is-lifting' : ''}" id="mapFog" style="height:${fogEdge.toFixed(1)}%" aria-hidden="false"><span class="map-fog-tag">${escapeHtml(TX('ui.uiux1d2-fog', {name: fogNext ? fogNext.n.name : ''}))}</span></div>` : '';
  mainEl.innerHTML = `<button type="button" class="conquest-world-btn" id="conquestWorldBtn" aria-label="World map" title="World map — every map at once">🧭</button>${adminModeEnabled ? `<button type="button" class="conquest-admin-btn ${conquestAdminBarOpen ? 'is-on' : ''}" id="conquestAdminBtn" aria-pressed="${conquestAdminBarOpen}" title="Admin tools for this map">🚨</button>` : ''}${''  }<button type="button" class="conquest-home-btn" id="conquestHomeBtn" aria-label="${escapeAttr(TX('ui.back-to-home'))}" title="${escapeAttr(TX('ui.back-to-home'))}"><span class="tab-emoji" aria-hidden="true">🌰</span></button>${''  }<button type="button" class="conquest-fs-btn" id="conquestFsBtn" aria-label="${document.body.classList.contains('conquest-immersive') ? 'Exit full screen' : 'Full-screen map'}" title="${document.body.classList.contains('conquest-immersive') ? 'Exit full screen (Esc)' : 'Full-screen map'}">${document.body.classList.contains('conquest-immersive') ? '✕' : '⛶'}</button>${mapHeadlineHTML(map)  }
    ${adminModeEnabled && (conquestAdminBarOpen || conquestLayoutEdit || conquestLinkEdit) ? mapLayoutToolbarHTML(map) : ''}
    ${tutPhase || conquestLayoutEdit ? '' : mapBossHTML(map, progress, visibleFlags)  }
    <div class="conquest-map-canvas${trailOn ? ' trail-b1' : ''} ${conquestLayoutEdit&&adminModeEnabled?'layout-editing'+(mapLayoutGrid?' ml-grid':''):''} ${tutPhase || tutZoomOut ? 'tut-zoom' : ''} ${map.endless ? 'endless-map' + (map.axis === 'x' ? ' endless-x' : '') : ''}" id="conquestCanvas" style="${map.endless ? (map.axis === 'x' ? `width:${map.nodes.length * 96}px;` : `min-height:${map.nodes.length * 86}px; --endless-h:${map.nodes.length * 86}px;`) : ''}${conquestLayoutEdit&&adminModeEnabled&&mapLayoutGrid?`--grid-step:${mapLayoutGrid}%;`:''}${zoomAt && (tutPhase || tutZoomOut) ? `--tut-x:${zoomAt.x}%; --tut-y:${zoomAt.y}%;` : ''}">
      <svg class="map-trail-svg" viewBox="0 0 100 100" preserveAspectRatio="none">${trailGrads.length ? `<defs>${trailGrads.join('')}</defs>` : ''}${edgeLines.join('')}</svg>
      ${mapDecorHTML(map.id)}
      ${tutPhase ? '' : mapSpotsHTML(map, positions, progress)}
      ${(map.id==='m1' && !loadTutorial2Done()) ? '' : `${map.id==='m1' ? mapWellHTML() : ''}${map.id==='m2' ? mapCaveHTML() : ''}${map.id==='mn' ? mapCampfireHTML() : ''}${map.id==='md' ? mapSkullHTML() : ''}${mapCuriositiesHTML(map)}`}${tutPhase ? '' : proMapNodesHTML(map, positions)}${tutPhase ? '' : `${freePackCourierHTML(map, positions)}${subMapEntrancesHTML(map, progress)}${subMapExitHTML(map, positions)}${wandererMapHTML(map, positions)}`}
      ${genDecor.map(d=> `<span class="map-decor map-decor-emoji ${d.cls}" style="left:${d.x.toFixed(1)}%; top:${d.y.toFixed(1)}%; font-size:${d.size}px;${d.rot?` transform:translate(-50%,-50%) rotate(${d.rot}deg);`:''}">${d.emoji}</span>`).join('')}
      ${map.nodes.map((node,i)=>{
        const id = conquestNodeId(map.id, node.key);
        const done = progress.completed.includes(id);
        const visible = visibleFlags[i];
        const pos = positions[i];
        const style = `left:${pos.x}%; top:${pos.y}%;`;
        if(fogged[i] || (trailOn && node === fogBoss)) return '';
        if(node.kind!=='tutorial' && tutPhase) return '';
        if(tutSideNodeHidden(map, node)) return '';
        if(node.kind==='tutorial'){
          const t2 = node.stage === 2, tDone = t2 ? loadTutorial2Done() : loadTutorialDone();
          if(t2 && !loadTutorialDone()) return '';
          return `<button type="button" data-lkey="${node.key}" aria-label="${escapeAttr(node.name + (tDone ? ', cleared' : ''))}" class="map-node kind-skirmish kind-base-skirmish kind-tutorial ${tDone?'done':'is-next'} ${node.key===conquestSelectedNodeKey?'selected':''}" style="${style}" data-nodekey="${node.key}" title="${escapeAttr(node.name)}">
            <span class="map-node-ico">${node.icon}</span><span class="map-node-code" aria-hidden="true">${skirmishCode(map.id, node.key)}</span></button>`;
        }
        if(false){
          return `<div class="map-node kind-tutorial done" style="${style}" title="${node.icon} ${node.name} — ${node.flavor||''}">
            <span class="map-node-ico">${node.icon}</span>
          </div>`;
        }
        if(!visible){
          const ambLock = ambushLocksNode(map, node);
          const gate = ambLock ? AMBUSH_AT : tutSideNodeGated(map, node) ? tutSideGateFightCode(node) : '', gateTxt = ambLock ? TX('ui.map-ambush-blocks') : gate ? `Defeat ${gate} to unlock this` : '';
          return `<div class="map-node map-node-hidden${ambLock ? ' is-ambush-locked' : ''}${node.secret ? ' is-secret' + (hiddenPopNow.has(node.key) ? ' secret-pop' : '') : ''}${gate ? ' is-gated' : ''}" data-lkey="${node.key}" role="img" aria-label="${escapeAttr(gateTxt || 'Locked skirmish')}" style="${style}" title="${escapeAttr(gateTxt || 'Locked — clear the previous skirmish on this trail first')}">
            <span class="map-node-ico map-node-ico-locked">${node.icon}</span><span class="map-node-lock">🔒</span>${gate ? `<span class="map-node-code" aria-hidden="true">${skirmishCode(map.id, node.key)}</span><span class="map-node-gate" aria-hidden="true">${escapeHtml(gateTxt)}</span>` : ''}
            ${trailOn ? `<span class="map-node-tag" aria-hidden="true">${escapeHtml(node.name || '')}</span>` : ''}
          </div>`;
        }
        return `<button type="button" data-lkey="${node.key}" aria-label="${escapeAttr(node.name+' — '+KIND_LABEL[node.kind]+(done?', cleared':''))}" class="map-node kind-${node.kind} kind-base-${baseKind(node.kind)} ${node.secret ? 'is-secret' + (hiddenPopNow.has(node.key) ? ' secret-pop' : '') : ''} ${node.ambush ? 'is-ambush is-floating foe-' + (node.faction === 'hummingbirds' ? 'humming' : 'otter') + (ambushState().justPopped ? ' ambush-pop' : '') : ''} ${node.jumper ? 'is-jumper jumper-' + (node.entrance || 'meteor') : ''} ${flairLairNode(map, node) ? 'is-lair-final' : ''} ${done?'done':''}${done && node.tower ? ' is-free-replay' : ''  } ${node.key===conquestSelectedNodeKey?'selected':''}" style="${style}" data-nodekey="${node.key}">
          ${mapStopFaceHTML(map, node, progress, done)  }${vis3NodeFrameHTML(node)  }${flairLairNode(map, node) ? flairLairNodeHTML()   : ''}${(()=>{ const sn = scaleNodeAt(map.id, node.key); if(!sn) return ''; const f = loadDialogueFlags(); if(f[scaleFlagKey(sn)]) return '<span class="map-node-scale is-found" title="You found the Dragon Scale here" aria-hidden="true">🐉</span>'; return scalesFound().length ? '<span class="map-node-scale" title="' + escapeAttr(TX('ui.rw-glint')) + '" aria-hidden="true"></span>' : ''; })()}${KIND_GLYPH[node.kind] ? `<span class="map-node-kind" title="${escapeAttr(KIND_LABEL[node.kind]||'')}" aria-hidden="true">${KIND_GLYPH[node.kind]}</span>` : ''}<span class="map-node-code" aria-hidden="true">${skirmishCode(map.id, node.key)}</span>${done && node.tower ? `<span class="map-node-free">${escapeHtml(TX('ui.tower-free-tag'))}</span>` : ''}${(()=>{   const br = done && !node.tower && progress.ranks && progress.ranks[conquestNodeId(map.id, node.key)]; return br ? `<span class="map-node-rankbg rank-${escapeAttr(br)}" title="${escapeAttr(br)}" aria-hidden="true"></span>` : ''; })()}
          ${trailOn ? `<span class="map-node-tag" aria-hidden="true">${escapeHtml(node.name || '')}</span>` : ''}
        </button>`;
      }).join('')}${gateTo ? mapGateHTML(gateTo, gateAt, gateOpen, gateFresh) : ''}
${fogHTML}
    </div>
    <div class="conquest-node-panel conquest-scrim" id="conquestNodePanel" hidden></div>`;
  if(map.endless && !sameMapRerender){
    setTimeout(()=>{ const cv = document.getElementById('conquestCanvas'); if(!cv || !loadAlive()) return; const next = (conquestSelectedNodeKey && map.nodes.find(n=> n.key === conquestSelectedNodeKey)) || map.nodes.find(n=> !progress.completed.includes(conquestNodeId(map.id, n.key))) || map.nodes[map.nodes.length-1];
      const el = cv.querySelector(`.map-node[data-lkey="${next.key}"]`), main = document.getElementById('conquestMain');
      if(el && main){ const er = el.getBoundingClientRect(), mr = main.getBoundingClientRect();
        if(er.top >= mr.top + 40 && er.bottom <= mr.bottom - 40 && er.left >= mr.left && er.right <= mr.right) return;
        if(map.axis === 'x'){ const left = el.offsetLeft - main.clientWidth / 2; main.scrollTo({left: Math.max(0, left), behavior: reducedMotion() ? 'auto' : 'smooth'}); return; }
        const top = el.offsetTop - main.clientHeight / 2; main.scrollTo({top: Math.max(0, top), behavior: reducedMotion() ? 'auto' : 'smooth'}); } }, 1200); }
  { const ast = ambushState(); if(ast.justPopped && map.id === (ambushMap()||{}).id){ delete ast.justPopped; saveAmbushState(ast); } }
  if(tutPhase) tutBgZoom(1.25, false); else if(!tutZoomOut) tutBgZoom(1, false, true);
  if(tutZoomOut){
    const cv = document.getElementById('conquestCanvas'); tutBgZoom(1.25, false);
    if(cv){ cv.querySelectorAll('.map-trail-svg, .map-spot, .map-decor').forEach(el=> el.classList.add('tut-reveal'));
      const nodes = [...cv.querySelectorAll('.map-node')].filter(el=> !(map.id === 'm1' && el.classList.contains('kind-tutorial')));
      const zx = zoomAt ? zoomAt.x : 50, zy = zoomAt ? zoomAt.y : 50, dist = el=> Math.hypot(parseFloat(el.style.left) - zx, parseFloat(el.style.top) - zy);
      nodes.sort((a, b)=> dist(a) - dist(b)).forEach((el, i)=>{ el.style.setProperty('--drop-i', i); el.classList.add('map-drop-wait'); });
      const begin = ()=>{ if(!loadAlive()) return; setTimeout(()=>{ if(!loadAlive()) return; cv.classList.add('tut-zoom-out'); cv.classList.remove('tut-zoom'); tutBgZoom(1, true); }, reducedMotion() ? 0 : 250);
        setTimeout(()=>{ nodes.forEach(el=>{ el.classList.remove('map-drop-wait'); el.classList.add('map-drop'); }); setTimeout(()=> nodes.forEach(el=> el.classList.remove('map-drop')), reducedMotion() ? 0 : 900 + nodes.length * 90); }, reducedMotion() ? 0 : 1500); };
      let tries = 0; const waitVeil = ()=>{ if(!loadAlive()) return; const lay = document.getElementById('conquestLayout'); if(lay && lay.querySelector(':scope > .map-veil') && tries++ < 40){ setTimeout(waitVeil, 120); return; } begin(); };
      setTimeout(waitVeil, 150); } }
  if(map.id === 'mtut' && !conquestLayoutEdit) tutMapOpenSlide(map, positions);
  const tooltipEl = document.getElementById('conquestTooltip');
  { const fb = document.getElementById('conquestFsBtn'); if(fb) fb.onclick = ()=> toggleConquestImmersive(body); }
  { const wb = document.getElementById('conquestWorldBtn'); if(wb) wb.onclick = ()=> openConquestWorld(body); }
  { const ab = document.getElementById('conquestAdminBtn'); if(ab) ab.onclick = ()=>{ conquestAdminBarOpen = !conquestAdminBarOpen; renderConquestSubTab(body); }; }
  { const hb = document.getElementById('conquestHomeBtn'); if(hb) hb.onclick = ()=>{ try{ SoundKit.woodKnock(); }catch(e){} exitConquestImmersive(); switchTab('home'); }; }
  mapGateWire(map, body, progress);
  placeConquestHud();
  if(conquestZoomIn){ mainEl.classList.add('world-zoom-in'); conquestZoomIn = false; }
  {
    const main = mainConquestMaps(), idx = main.indexOf(map), parentMap = map.sub ? CONQUEST_MAPS.find(m=> m.id===map.parent) : null;
    const prev = map.sub ? parentMap : main[idx-1], next = map.sub ? null : main[idx+1];
    const canvasEl = document.getElementById('conquestCanvas');
    const edgeNum = m=> m.sub ? '' : `<em class="we-n tier-${tierNum(mapNumberOf(m.id))}" aria-hidden="true">${mapNumberOf(m.id)}</em>`;
    const edge = (m, side)=>{ if(!m) return ''; const open = isMapUnlocked(m, progress), lbl = (map.sub ? 'Climb back out to ' : side==='left' ? 'Back to ' : 'On to ') + m.name + (open ? '' : ' (locked)');
      const editing = !!(conquestLayoutEdit || conquestLinkEdit);
      return `<button type="button" class="world-edge world-edge-${side} ${open?'':'is-locked'} ${editing?'is-editing':''}" ${open && !editing?`data-world-go="${m.id}"`:'disabled'} title="${escapeAttr(lbl)}" aria-label="${escapeAttr(lbl)}">${side==='left'?'<b aria-hidden="true">‹</b>':''}${edgeNum(m)}<span aria-hidden="true">${open?m.icon:'🔒'}</span>${side==='right'?'<b aria-hidden="true">›</b>':''}</button>`; };
    conquestKeyNav = {map, body, progress, prev, next};
    if(canvasEl){
      if(isMapUnlocked(main[21], progress)) canvasEl.insertAdjacentHTML('beforeend', edge(prev,'left') + edge(next,'right'));
      canvasEl.querySelectorAll('[data-world-go]').forEach(b=> b.addEventListener('click', e=>{ e.stopPropagation(); if(map.sub) leaveSubMap(map, body); else conquestPanTo(b.dataset.worldGo, body, progress); }));
      let sx = null, sy = null, st = 0;
      canvasEl.addEventListener('pointerdown', e=>{ sx = null; if(conquestLayoutEdit || e.pointerType !== 'touch' || e.target.closest('button, [data-node], .map-node, .map-node-panel, a, input')) return; sx = e.clientX; sy = e.clientY; st = performance.now(); });
      ['pointercancel', 'pointerleave'].forEach(t=> canvasEl.addEventListener(t, ()=>{ sx = null; }));
      canvasEl.addEventListener('pointerup', e=>{
        if(sx==null) return; const dx = e.clientX - sx, dy = e.clientY - sy, dt = performance.now() - st; sx = null;
        if(dt < 600 && Math.abs(dx) > 90 && Math.abs(dy) < 50 && Math.abs(dx) > Math.abs(dy)*2.5){ const m = dx < 0 ? next : prev; if(m && isMapUnlocked(m, progress)){ if(map.sub) leaveSubMap(map, body); else conquestPanTo(m.id, body, progress); } }
      });
    }
    if(conquestPanDir){ mainEl.classList.add('world-in-' + conquestPanDir); conquestPanDir = null; }
    if(conquestPanAnim && mainEl.animate){
      const sx = conquestPanAnim.dir==='right' ? 18 : -18;
      mainEl.animate([{transform:`translateX(${sx}px)`, opacity:0}, {transform:'none', opacity:1}], {duration:conquestPanAnim.ms, easing:'ease-out'});
      conquestPanAnim = null;
    }
    const selChip = listEl.querySelector('.conquest-map-item.selected');
    if(selChip && listEl.scrollWidth > listEl.clientWidth) listEl.scrollTo({left: selChip.offsetLeft - (listEl.clientWidth - selChip.offsetWidth)/2, behavior:'smooth'});
  }
  { const cv = document.getElementById('conquestCanvas'); if(cv){ const n = cv.querySelectorAll('.map-node, .map-spot').length; cv.style.setProperty('--icon-scale', map.endless ? '1' : Math.pow(0.95, Math.max(0, n - 6)).toFixed(3)); } }
  startMapMovers(document.getElementById('conquestCanvas'), map, genDecor);
  try{ const cv = document.getElementById('conquestCanvas'); [1000, 2000].forEach(t=> setTimeout(()=>{ if(cv.isConnected){ cv.classList.add('spots-still'); spreadMapSpots(cv); mapLandmarksOffStops(cv); void cv.offsetWidth; cv.classList.remove('spots-still'); } }, t)); }catch(e){}
  try{ startMapAdornments(document.getElementById('conquestCanvas'), map); }catch(e){}
  try{ mountMapFx(document.getElementById('conquestCanvas'), map); }catch(e){}
  if(pendingSkirmishReopen && !matchState && adminModeEnabled){ const r = pendingSkirmishReopen; pendingSkirmishReopen = null; setTimeout(()=> openSkirmishEditor(r.mapId, r.key, r.draft), 60); }
  try{ placeMapPawn(document.getElementById('conquestCanvas'), map, positions, progress, visibleFlags); }catch(e){}
  try{ mountCaveDark(document.getElementById('conquestCanvas'), map); }catch(e){}
  try{ const lay = document.getElementById('conquestLayout'); if(lay) lay.classList.toggle('dark-cleared', !!((isDarkMap(map) || subMapIsDark(map)) && caveMapCleared(map))); }catch(e){}
  { let layer = null; try{ layer = mountMapShader(conquestShaderHost(), map.id); }catch(e){}
    const vh = conquestShaderHost();
    if(conquestVeiledMap !== map.id && vh && vh.getClientRects().length){
      conquestVeiledMap = map.id;
      let seen = []; try{ seen = JSON.parse(localStorage.getItem('bramblewood_maps_opened')||'[]'); }catch(e){}
      const firstEver = !seen.includes(map.id), firstThisSession = !mapVeilShownThisSession;
      if(firstEver){ seen.push(map.id); try{ localStorage.setItem('bramblewood_maps_opened', JSON.stringify(seen)); }catch(e){} }
      if(firstThisSession || firstEver){ mapVeilShownThisSession = true; try{ showMapVeil(vh, map, layer); }catch(e){} }
    } }
  if(map.id === 'm1' && loadTutorial2Done()){ try{ localStorage.setItem('bramblewood_tut_title_ok_v1', '1'); }catch(e){} }
  const tutTitleWait = map.id === 'mtut' && (!loadTutorial2Done() || (()=>{ try{ return localStorage.getItem('bramblewood_tut_title_ok_v1') !== '1'; }catch(e){ return false; } })());
  try{ if(!tutPhase && !conquestLayoutEdit && !tutTitleWait){ let seenT = []; try{ seenT = JSON.parse(sessionStorage.getItem('bw_fxg_map_titles') || '[]'); }catch(e){}
    if(!seenT.includes(map.id)){ mapTitleHoldUntil = Date.now() + ((document.querySelector('.map-veil') || tutZoomOut) ? 2100 : 300) + 700; mapTitleDue = fxAtLeast('med') && !reducedMotion(); } } }catch(e){}
  if(fogLift){ const cvf = document.getElementById('conquestCanvas'); if(cvf) cvf.classList.add('fog-lift'); }
  mainEl.classList.toggle('cq-trail', trailOn); document.body.classList.toggle('cq-trail-on', trailOn); cqMapPillMount(mainEl, `🗺️ ${map.name}`, isDailyDungeonMap(map) ? null : map);
  try{ mapDockMount(map, body, mainEl, trailOn, fogShown, visibleFlags); }catch(e){ console.error('[dock]', e); }
  try{ if(!tutPhase && !conquestLayoutEdit) mapBossWire(map, body, !sameMapRerender); }catch(e){}
  try{ if(mapTravel){ const t = mapTravel; mapTravel = null; if(t.to === map.id && !tutPhase && !conquestLayoutEdit) mapTravelPlay(t); } }catch(e){}
  try{ if(!tutPhase && !conquestLayoutEdit) mapsk3PayOwed(); }catch(e){}
  try{ if(!tutPhase && !conquestLayoutEdit) freePacksPayOwed(); }catch(e){}
  try{ if(armouryOpen() && pl1HeldPackCount() && !(typeof matchState !== 'undefined' && matchState)) releaseHeldPacks(); }catch(e){}
  const paid = matchState ? [] : mapPaidTake(map.id), paidCard = mapTitleDue === true;
  if(paid.length && !paidCard) showToast([map.name].concat(paid.map(x=> x.text)).join(' · '), 'ok');
  try{ if(!tutPhase && !conquestLayoutEdit && !tutTitleWait) fxHook('mapTitle', document.getElementById('conquestLayout'), {paid: paid.map(x=> x.html), id:map.id, name:map.name, icon:map.icon, biome:MAP_BIOME_OF[map.id] || MAP_BIOME_OF[map.parent], sub:isDailyDungeonMap(map) ? 'Daily dungeon' : map.sub ? 'Side map' : (mapNumberOf(map.id) != null ? 'Map ' + mapNumberOf(map.id) : ''), delay:(document.querySelector('.map-veil') || tutZoomOut) ? 2100 : 300}); }catch(e){}
  try{ if(!tutPhase && !conquestLayoutEdit && !tutTitleWait) storyGuideArrive(map); }catch(e){}
  try{ if(!tutPhase && !conquestLayoutEdit && !tutTitleWait && !map.sub) setTimeout(()=> vfxcTitle(mapNumberOf(map.id) | 0, 0), 300); }catch(e){}
  try{ const ak = BramblewoodShaders.MAP_KIND[map.id]; Ambience.play(ak == null ? 0 : ak, map.id, ambienceFx(map.id, {rain: worldRaining() && mapIsOutdoors(map.id)})); }catch(e){}
  fxHook('mapShown', conquestShaderHost(), map, document.getElementById('conquestCanvas'), progress);
  try{ if(window.BramblewoodWorld) BramblewoodWorld.arrive(map, conquestShaderHost(), document.getElementById('conquestCanvas')); }catch(e){}
  pl2MapViewed();
  try{ jumperArrivals(map, document.getElementById('conquestCanvas')); }catch(e){}
  if(adminModeEnabled) wireMapLayoutEditor(map, body);
  if(!tutPhase && !conquestLayoutEdit && map.id !== 'm1') pzCall('pzMapMount', map, mainEl.querySelector('#conquestCanvas'), body);
  mainEl.querySelectorAll('[data-spot]').forEach(b=> b.addEventListener('click', ()=>{ if(conquestLayoutEdit || conquestLinkEdit) return; if(fix3SpotAgain(b)) return; if(!mapTapGate(b, 1200)) return; if(mapTileBlocked(b, b.dataset.needs)) return; const sp = FEATURE_SPOTS.find(x=> x.key===b.dataset.spot); if(sp){ const first = !featureUnlocked(sp.key); fadeNewBang(b); b.classList.add('is-open'); let gifts = null; if(first && sp.gift) try{ gifts = sp.gift(); }catch(e){} activateSpot(sp, gifts); if(sp.vanish) setTimeout(()=> b.remove(), 600); } }));
  { const w = mainEl.querySelector('#mapWell'); if(w) w.addEventListener('click', e=>{ e.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit) return; if(mapTileBlocked(w)) return; visitOldWell(w); }); }
  mainEl.querySelectorAll('[data-courier]').forEach(b=> b.addEventListener('click', e=>{ e.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit) return; if(mapTileBlocked(b)) return;
pzCall('wayCourier', b.dataset.courier, map.id, b); }));
  mainEl.querySelectorAll('[data-curio]').forEach(b=> b.addEventListener('click', e=>{ e.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit) return; if(mapTileBlocked(b)) return; visitCuriosity(b.dataset.curio, b); }));
  { const fit = ()=>{ const cv = mainEl.querySelector('#conquestCanvas'); if(!cv || !cv.offsetWidth) return; const r = cv.getBoundingClientRect(), k = r.width / cv.offsetWidth || 1, lo = (4 - r.left) / k, hi = (innerWidth - 4 - r.left) / k;
      const L = [...cv.querySelectorAll('.map-spot, .map-subcave')].map(b=>({n: b.querySelector('.map-spot-name, .msc-name'), c: b.offsetLeft, y: b.offsetTop})).filter(o=> o.n); L.forEach(o=>{ o.n.style.translate = ''; o.n.classList.remove('map-spot-name-wrap'); });
      const span = o=> [o.c - o.n.offsetWidth / 2, o.c + o.n.offsetWidth / 2];
      L.forEach(o=>{ const [a, b] = span(o); if(a < lo || b > hi || L.some(q=> q !== o && Math.abs(q.y - o.y) < 22 && span(q)[0] < b && span(q)[1] > a)) o.n.classList.add('map-spot-name-wrap'); });
      const rows = {}; L.forEach(o=>{ (rows[Math.round(o.y / 22)] = rows[Math.round(o.y / 22)] || []).push(o); });
      Object.values(rows).forEach(R=>{ R.sort((p, q)=> p.c - q.c); let x = lo; R.forEach(o=>{ o.x = Math.max(span(o)[0], x); x = o.x + o.n.offsetWidth + 3; }); x = hi;
        for(let i = R.length - 1; i >= 0; i--){ R[i].x = Math.min(R[i].x, x - R[i].n.offsetWidth); x = R[i].x - 3; }
        R.forEach(o=>{ o.n.style.translate = (o.x - span(o)[0]) + 'px 0'; }); }); };
    requestAnimationFrame(fit); setTimeout(fit, 900); }
  { const c = mainEl.querySelector('#mapCave'); if(c) c.addEventListener('click', e=>{ e.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit) return; if(mapTileBlocked(c)) return; visitSmallCave(c); }); }
  { const x = mainEl.querySelector('#mapSubExit'); if(x) x.addEventListener('click', e=>{ e.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit) return;
      if(map.id === 'mtut'){ healTutorial2Flag(); if(!loadTutorialDone()) saveTutorialDone(); if(!loadTutorial2Done()) saveTutorial2Done(); }
      leaveSubMap(map, body); }); }
  { const w = mainEl.querySelector('#mapWanderer'); if(w) w.addEventListener('click', e=>{ e.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit) return; if(mapTileBlocked(w)) return; visitWanderer(w); }); }
  mainEl.querySelectorAll('.map-node.is-ambush-locked').forEach(el=> el.addEventListener('click', ()=>{ if(conquestLayoutEdit || conquestLinkEdit) return; if(!mapTapGate(el, 900)) return; lockedTileTap(el, null); showToast(TX('toast.the-ambush-still-blocks-the-way'), 'warn'); }));
  mainEl.querySelectorAll('[data-submap]').forEach(b=> b.addEventListener('click', e=>{ e.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit) return; enterSubMap(b.dataset.submap, b, body); }));
  if(conquestSubZoom === 'grow'){ conquestSubZoom = null;
    const lay = document.getElementById('conquestLayout') || mainEl, lr = lay.getBoundingClientRect(), mr = mainEl.getBoundingClientRect();
    const ox = mr.left + mr.width/2 - lr.left, oy = mr.top + mr.height/2 - lr.top;
    if(lay.animate){ const zo = mapOnlyZoom(lay, SUBMAP_GROW_FROM, 1, ox, oy, 520, t=> 1 - Math.pow(1 - t, 3), false);
      mainEl.animate([{opacity:0}, {opacity:1, offset:.45}, {opacity:1}], {duration:520, easing:'ease-out'});
      zo.onfinish = zo.oncancel = ()=> document.documentElement.classList.remove('submap-zooming'); }
    else document.documentElement.classList.remove('submap-zooming');
  }
  if(conquestSubZoom && mainEl.animate){ const z = conquestSubZoom; conquestSubZoom = null;
    mainEl.animate(z==='in' ? [{transform:'scale(.55)', opacity:0, filter:'brightness(0)'}, {transform:'scale(1.04)', opacity:1, filter:'brightness(.8)', offset:.7}, {transform:'none', opacity:1, filter:'none'}]
                            : [{transform:'scale(1.5)', opacity:0}, {transform:'none', opacity:1}], {duration: z==='in' ? 520 : 300, easing:'cubic-bezier(.2,.8,.3,1)'}); }
  function nodeTooltipHTML(node){
    const defs = getCardDefs();
    const squad = Object.entries((node.kind === 'tutorial' ? tutorialSummaryNode(node) : node).deck||{}).map(([id,n])=>{ const d=defs[id]; return d?`${d.icon} ${d.name} ×${n}`:null; }).filter(Boolean).join(', ');
    const towerFree = towerFloorCleared(node, progress), energyCost = towerFree || node.kind === 'tutorial' ? 0 : fightEnergyCost(map, node);
    return `<div class="ctt-title"><span class="sk-code">${skirmishCode(map.id, node.key)}</span> ${node.icon} ${node.name}</div>
      <div class="ctt-kind">${KIND_LABEL[node.kind]} · ${castleLineText(node.kind === 'tutorial' ? tutorialSummaryNode(node) : node)}${energyCost?` · ${energyCost}⚡`:''}${towerFree ? ` · ${escapeHtml(TX('ui.tower-free-tag'))}` : ''}</div>
      ${node.flavor?`<div class="ctt-flavor">${node.flavor}</div>`:''}
      <div class="ctt-squad">${squad}</div>`;
  }
  function positionTooltip(nodeEl){
    const nodeRect = nodeEl.getBoundingClientRect();
    tooltipEl.style.left = (nodeRect.left + nodeRect.width/2) + 'px';
    tooltipEl.style.top = Math.max(70, nodeRect.top) + 'px';
  }
  mainEl.querySelectorAll('.map-node[data-nodekey]').forEach(el=>{
    const node = map.nodes.find(n=>n.key===el.getAttribute('data-nodekey'));
    if(!node) return;
    el.addEventListener('mouseenter', ()=>{ if(conquestLayoutEdit && adminModeEnabled) return; tooltipEl.innerHTML = nodeTooltipHTML(node); tooltipEl.hidden = false; positionTooltip(el); });
    el.addEventListener('mouseleave', ()=>{ tooltipEl.hidden = true; });
    el.addEventListener('click', ()=>{
      if(conquestLayoutEdit && adminModeEnabled) return;
      if(conquestSelectedNodeKey === node.key && !mapUsesSheet(map, node)){ startConquestMatch(map.id, node.key, {stage:true}); return; }
      conquestDetailsKey = null; conquestSelectedNodeKey = node.key; rememberLastMap(map.id, node.key);   prefetchFightTicket('conquest', map.id + ':' + node.key); renderConquestSubTab(body);
      if(mapUsesSheet(map, node)){ if(!mapTrailOn(map)) openMapSheet(map, node, body); return; }
      if(innerWidth <= 820 || (map.endless && map.axis !== 'x')) setTimeout(()=> requestAnimationFrame(()=>{ const main = document.querySelector('.conquest-main'), sel = document.querySelector('.map-node.selected'), panel = document.querySelector('.conquest-main > .conquest-node-panel');
        if(!main || !sel || !panel) return; const nr = sel.getBoundingClientRect(), pr = panel.getBoundingClientRect();
        if(nr.bottom > pr.top - 12) main.scrollBy({top: nr.bottom - (pr.top - 24), behavior: reducedMotion() ? 'auto' : 'smooth'}); }), 20);
    });
  });
  const selectedNode = conquestSelectedNodeKey ? (map.nodes.find(n=>n.key===conquestSelectedNodeKey) || pl2ProNodeOn(map, conquestSelectedNodeKey)) : null;
  const panelEl = document.getElementById('conquestNodePanel');
  const fabEl = document.getElementById('conquestFightFab');
  if(selectedNode && mapUsesSheet(map, selectedNode)){ panelEl.hidden = true; document.body.classList.remove('cq-node-focus'); }
  else if(selectedNode){
    const nid = conquestNodeId(map.id, selectedNode.key);
    const done = selectedNode.kind === 'tutorial' ? (selectedNode.stage === 2 ? loadTutorial2Done() : loadTutorialDone()) : progress.completed.includes(nid);
    const defs = getCardDefs();
    const isTut = selectedNode.kind === 'tutorial', sumNode = isTut ? tutorialSummaryNode(selectedNode) : selectedNode;
    const earned = isTut || conquestDeckRevealed(map, selectedNode, progress);
    const revealed = earned;
    const squadChips = Object.entries(sumNode.deck||{}).filter(([id])=> defs[id]).sort((x, y)=> (defs[y[0]].cost||0) - (defs[x[0]].cost||0) || ((defs[y[0]].attack||0) + (defs[y[0]].health||0)) - ((defs[x[0]].attack||0) + (defs[x[0]].health||0)))
      .map(([id,n])=> `<span class="cnp-sq-wrap"><button type="button" class="cnp-sq-card" data-sqdef="${escapeAttr(id)}" data-defid="${escapeAttr(id)}" data-shown-level="${edShownLevel(sumNode, id)}" aria-label="${escapeAttr(defs[id].name + ' ×' + n)}">${cardTileHTML(edEnemyShownDef(sumNode, id), {inPlay:true, size:'compact'  })}<b class="cnp-sq-n">×${n}</b></button>${adminModeEnabled ? edEditCardBtnHTML(id) : ''}</span>`).join('');
    const reqText = `beat it with Rank ${conquestDeckNeed(selectedNode)} or better to see it`;
    const energyCost = (selectedNode.virtual || selectedNode.pro || c13NodeIsAdminTest(map.id)  ) ? 0 : fightEnergyCost(map, selectedNode), canAffordFight = currentEnergy() >= energyCost;
    const dgKeys = !selectedNode.virtual && isDailyDungeonMap(map) ? dungeonTicketsLeft() : null;
    panelEl.hidden = false; panelEl.classList.toggle('pl2-is-pro', !!selectedNode.pro); panelEl.classList.toggle('is-skirm', !!selectedNode.skirm);
    document.body.classList.add('cq-node-focus');
    { const ev0 = selectedNode.virtual ? 0 : enemyDeckLevel(sumNode), gap0 = selectedNode.virtual ? '' : deckLevelGapClass(ev0, mainDeckLevel(myDeckCounts, myLeaderId));
      panelEl.classList.toggle('is-cleared', !!done); panelEl.classList.toggle('is-outlevel', !done && (gap0==='lv-red' || gap0==='lv-darkred')); }
    if(revealed) noteSighted(Object.keys(sumNode.deck||{}));
    panelEl.innerHTML = `
      ${''  }
      ${done && progress.ranks[nid] ? `<span class="rank-hex rank-${progress.ranks[nid]} cnp-rank-corner" aria-label="Best rank ${progress.ranks[nid]}"><i aria-hidden="true"></i><b>${progress.ranks[nid]}</b></span>` : ''}
      ${selectedNode.virtual ? '' : (()=>{ const dgSweep = dungeonSweepableFloor(map, selectedNode), dgLocked = dgSweep && !isPremiumPlayer(); 
        const canSweep = dgSweep || (done && !selectedNode.tower && !isDailyDungeonMap(map) && sweepAllowed(map.id, selectedNode.key));
        const fightTip = selectedNode.tower ? (energyCost ? TX('ui.tower-cost-refund', {n: energyCost}) : TX('ui.tower-cost-free')) : `Costs ${energyCost}⚡`;
        return `<div class="cnp-fight-wrap ${canSweep ? 'has-sweep' : ''}"><button type="button" class="btn primary cnp-fight ${dgKeys === 0 ? 'is-nokeys' : ''}" id="cnpFightBtn" data-energy-cost="${energyCost}" ${dgKeys === 0 ? 'data-no-keys="1" ' : ''}${canAffordFight && dgKeys !== 0 ? '' : 'aria-disabled="true"'} title="${escapeAttr(dgKeys === 0 ? dungeonNoKeysText() : canAffordFight ? fightTip : `Needs ${energyCost}⚡ — you have ${currentEnergy()}⚡. Energy refills 1 every 5 minutes.`)}">${done ? 'Fight again' : 'Fight'} ⚔️</button>${canSweep ? (dgLocked ? `<button type="button" class="btn primary cnp-sweep-half is-locked" id="cnpSweepOpen" data-locked="1" aria-disabled="true" title="${escapeAttr(TX('ui.dungeon-sweep-locked'))}">${escapeHtml(TX('ui.dungeon-sweep'))} <span class="premium-badge">${escapeHtml(TX('ui.premium-badge'))}</span></button>`
          : `<button type="button" class="btn primary cnp-sweep-half" id="cnpSweepOpen" aria-haspopup="true" title="Auto-sweep: the CPU plays this fight. Costs ${energyCost}⚡ a run.">🧹 Auto-sweep</button>`) : ''}</div>`; })()}
      <div class="cnp-head">${(()=>{ const tileOf = sid=> `<span class="cnp-showcase" data-defid="${escapeAttr(sid)}" ${(sumNode.deck||{})[sid] ? `data-shown-level="${edShownLevel(sumNode, sid)}"` : ''} aria-label="${escapeAttr(defs[sid].name)}">${(()=>{ const tk = nodeTreatmentKind(selectedNode), sd = (sumNode.deck||{})[sid] ? edEnemyShownDef(sumNode, sid) : defs[sid];   return cardTileHTML(tk==='boss' && sd.art ? Object.assign({}, sd, {artExtended:true}) : sd, {inPlay:true, size:'compact'  , extraClass: tk==='elite' ? 'elite-polish' : ''}); })()}</span>`; const L = leadersShownFor(selectedNode, map.id); if(L.length > 1) return `<span class="cnp-pair" title="${escapeAttr(TX('ui.lead-vs-leaders', {a: defs[L[0]].name, b: defs[L[1]].name}))}">${L.slice(0, 2).map(tileOf).join('')}</span>`;   const sid = nodeShowcaseId(sumNode); return sid && defs[sid] ? tileOf(sid) : `<span class="cnp-ico">${selectedNode.icon}</span>`; })()}<div class="cnp-title"><div class="cnp-name"><span class="sk-code">${skirmishCode(map.id, selectedNode.key)}</span> ${selectedNode.name}</div><div class="cnp-kind">${castleLineHTML(sumNode, adminModeEnabled && !isTut && !selectedNode.virtual)}${selectedNode.virtual ? '' : (()=>{ const ev = enemyDeckLevel(sumNode), mine = mainDeckLevel(myDeckCounts, myLeaderId), cls = deckLevelGapClass(ev, mine);
          return `<span class="cnp-lvl-inline ${cls}" aria-label="${escapeAttr(_t('Battle rating {n}', {n:ev}))}" title="${escapeAttr(_t('Battle rating') + ' · ' + deckLevelGapTip(cls))}">⚔ ${ev}</span>`; })()}</div>${isTut ? '' : skirmishFieldHTML(map.id, selectedNode)  }</div>
        ${c13NodeIsAdminTest(map.id) ? `<p class="cnp-c13-note">${escapeHtml(TX('ui.c13-panel-note'))}</p>`   : cnpRewardStripHTML(map.id, selectedNode, done, null)}
      </div>
      ${cnpDropsLineHTML(map.id, selectedNode, done)  }
      ${faction2TrackLineHTML(map.id, selectedNode)  }
      ${newSkillRibbonHTML(selectedNode)}
      ${selectedNode.skirm ? xrefPanelHTML(map, selectedNode) : ''  }
      ${selectedNode.grantsItem && featureUnlockedSafe('fieldkit') ? `<p class="cnp-grants-item">${escapeHtml(TX('ui.node-grants-item', {max: KIT_USES_PER_FIGHT + 1}))}</p>` : ''  }
      ${towerCostNoteHTML(map, selectedNode, done)  }
      ${dgKeys != null ? `<p class="cnp-dungeon-keys ${dgKeys ? '' : 'is-empty'}"><span>${escapeHtml(TX('ui.dungeon-keys-left', {n: dgKeys}))}</span> · <span>${escapeHtml(dgKeys ? TX('ui.dungeon-fight-uses-key') : dungeonNoKeysText())}</span></p>` : ''  }
      ${(()=>{ try{ if(!journeysOpen()) return ''; const k = journeyStepFor(map.id, selectedNode.key); if(!k) return ''; const J = SUBFACTION_JOURNEYS[k], n = loadJourneys()[k]|0; return `<div class="cnp-journey" role="note">${journeysAdminOnly() ? '<small>🙈 Hidden from players (Admin only) · </small>' : ''}${J.icon} <b>${escapeHtml(J.name)}</b>, step ${n+1} of ${J.steps.length}: ${escapeHtml(J.steps[n][2])}</div>`; }catch(e){ return ''; } })()}
      ${earned ? `
        <div class="cnp-deck is-open"><div class="cnp-squad">${squadChips}</div></div>` : `<div class="cnp-deck-locked" role="img" aria-label="${escapeAttr(_t('Deck hidden') + ': ' + reqText)}"><span class="cdl-lock" aria-hidden="true">🔒</span></div>` }
      ${''  }
      ${ref6LabelHTML(map.id, selectedNode)  }
      ${adminModeEnabled ? `<div class="cnp-admin-side" role="group" aria-label="Admin"><button type="button" class="btn small ghost" id="cnpEditSkirmish">🛠️ Edit skirmish</button>${c13NodeIsAdminTest(map.id) ? ''   : `<button type="button" class="btn small ghost" id="cnpEditRewards">✏️ Edit rewards</button><button type="button" class="btn small ghost" id="cnpAdminClear" title="Admin: count this skirmish as cleared (S rank), no fight">✅ Mark cleared</button>`}<button type="button" class="btn small ghost" id="cnpMapCards" aria-haspopup="dialog">${escapeHtml(TX('ui.pk1-map-cards-btn'))  }</button><button type="button" class="btn small ghost" id="cnpPacks" aria-haspopup="dialog" title="${escapeAttr(TX('ui.ui29-btn-tip'))}">${escapeHtml(TX('ui.ui29-btn'))  }</button></div>` : ''}
      ${vis4MapCardsHTML(map, selectedNode)}
      `;
    wireRewardZoom(panelEl);
    if(adminModeEnabled) panelEl.querySelectorAll('.cnp-rw-card[data-zoom]').forEach(el=>{ el.classList.add('is-ed-clickable'); el.addEventListener('click', e=>{ e.stopPropagation(); edOpenCardEditor(el.dataset.zoom, null, ()=>{ if(currentTab === 'play' && !matchState) renderPlay(); }); }); });
    panelEl.querySelectorAll('[data-sqdef]').forEach(b=> b.addEventListener('click', ()=> openCardDetail(b.dataset.sqdef, {shownLevel: +b.dataset.shownLevel})));
    panelEl.querySelectorAll('[data-ed-edit]').forEach(b=> b.addEventListener('click', e=>{ e.stopPropagation(); edOpenCardEditor(b.dataset.edEdit, null, ()=>{ if(currentTab === 'play' && !matchState) renderPlay(); }); }));
    const fb = document.getElementById('cnpFightBtn');
    if(fb) fb.addEventListener('click', ()=> selectedNode.pro ? startProFight(selectedNode.key) : startConquestMatch(map.id, selectedNode.key, {stage:true}));
    storyGuideEnder(map, selectedNode);
    if(fb && !selectedNode.pro) storyBossPrefetch(map.id, selectedNode);
    { const so = document.getElementById('cnpSweepOpen'); if(so) so.addEventListener('click', e=>{ e.stopPropagation(); if(so.dataset.locked) return dungeonSweepLocked(so); openSweepMenu(so, map, selectedNode, energyCost, body, isDailyDungeonMap(map) ? {noIdle:true} : undefined); }); }
    const seBtn = document.getElementById('cnpEditSkirmish');
    if(seBtn) seBtn.addEventListener('click', ()=> openSkirmishEditor(map.id, selectedNode.key));
    { const bb = panelEl.querySelector('[data-bramble-edit]'); if(bb) bb.addEventListener('click', e=>{ e.stopPropagation(); openBrambleEditor(map.id, selectedNode.key, bb.closest('.cnp-kind') || bb); }); }
    { const ac = document.getElementById('cnpAdminClear'); if(ac) ac.addEventListener('click', ()=>{ adminCompleteNodes(map.id, [selectedNode.key]); renderConquestSubTab(body); }); }
    { const mc = document.getElementById('cnpMapCards'); if(mc) mc.addEventListener('click', ()=> pk1OpenMapCards(map.id)); }
    { const pk = document.getElementById('cnpPacks'); if(pk) pk.addEventListener('click', ()=>{ if(typeof ui29OpenPackEditor === 'function') ui29OpenPackEditor(ui29KeyForMap(map.id)); }); }
    const nrBtn = document.getElementById('cnpEditRewards');
    if(nrBtn) nrBtn.addEventListener('click', ()=> openNodeRewardsEditor(map.id, selectedNode.key));
    panelEl.querySelectorAll('[data-battlemode]').forEach(b=> b.addEventListener('click', ()=>{
      conquestBattleModePick[nid] = b.getAttribute('data-battlemode');
      renderConquestSubTab(body);
    }));
  } else {
    panelEl.hidden = true; document.body.classList.remove('cq-node-focus'); panelEl.classList.remove('is-cleared', 'is-outlevel');
  }
  if(fabEl){
    fabEl.hidden = true; fabEl.onclick = null;
  }
}
function saveRaidAttempts(list){ try{ localStorage.setItem(RAID_ATTEMPTS_KEY, JSON.stringify(list)); }catch(e){} }
function raidSpanText(ms){ ms = Math.max(0, ms); const d = Math.floor(ms / 86400000), h = Math.floor(ms % 86400000 / 3600000), mi = Math.floor(ms % 3600000 / 60000);
  return d ? `${d}d ${h}h` : h ? `${h}h ${mi}m` : `${Math.max(1, mi)}m`; }
function raidAutoDone(){ try{ return JSON.parse(localStorage.getItem(RAID_AUTO_KEY) || '{}') || {}; }catch(e){ return {}; } }
function payRaidAttempt(def, partId, st){
  const c = RaidM.attemptCost(def, partId, st && st.stage);
  if(c.tickets && currentRaidPoints() < c.tickets){ showToast(raidNoTicketsText(), 'error'); return null; }
  if(!spendEnergy(c.energy)){ energyShortToast(c.energy); return null; }
  if(c.tickets) spendRaidPoint(c.tickets);
  try{ liveRaidInstance(def, st ? st.cycle : RaidM.cycleOf(Date.now()), true).catch(()=>{}); }catch(e){}
  return c;
}
function currentRaidStateFor(def, now, opts){
  now = now || Date.now(); opts = opts || {};
  const cycle = opts.cycle != null ? opts.cycle : RaidM.cycleOf(now), inst = myRaidInstance(def, cycle);
  const attempts = currentRaidAttempts(def, cycle, inst).concat(opts.extra || []), restarts = raidRestartsFor(def, cycle, inst);
  const key = [cycle, inst, attempts.length, attempts.reduce((t, a)=> t + (a.contribution | 0), 0), restarts.join(','), Math.floor(now / 30000), JSON.stringify([def.parts, def.standIns, def.respawnHours, def.stages])].join('|');
  const c = _raidNowCache[def.id]; if(c && c.key === key) return c.st;
  const st = Object.assign(RaidM.raidNow(def, attempts, now, {cycle, restarts}), {instance: inst});
  _raidNowCache[def.id] = {key, st};
  return st;
}
function raidStageFieldRules(k){
  const f = fieldEffectById(k) || FIELD_EFFECTS.find(x=> x.rules && Object.keys(x.rules)[0] === k);
  return f && f.rules ? Object.assign({}, f.rules) : null;
}
function raidBarsHTML(ps, o){ o = o || {};
  const p = ps.def, bars = Math.max(1, p.bars|0), total = ps.total || bars * (p.barHp||0), left = Math.max(0, Math.ceil(ps.remaining));
  const frac = total ? Math.max(0, Math.min(1, ps.remaining / total)) : 0, phase = raidPhaseOf(ps);
  const ticks = bars > 1 ? Array.from({length: bars - 1}, (_, i)=> `<i class="rp-tick" style="left:${((i + 1) / bars * 100).toFixed(3)}%"></i>`).join('') : '';
  const tip = bars > 1 ? `${p.name} has ${bars} phases of ${(p.barHp||0).toLocaleString(raidLocale())} HP: the marks on its bar. Phase ${phase} of ${bars} now.` : '';
  return `<div class="rp-bars is-single" role="meter" aria-label="${escapeAttr(p.name)} health" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${left}"${tip ? ` title="${escapeAttr(tip)}"` : ''}><span class="rp-bar"><span style="width:${(frac*100).toFixed(2)}%"></span>${ticks}</span></div>
    <div class="rp-legend"><span class="rp-left">❤️ <b>${left.toLocaleString(raidLocale())}</b> / ${total.toLocaleString(raidLocale())} <small>HP left</small></span>${bars > 1 && !o.simple ? `<span class="rp-phase" title="${escapeAttr(tip)}">Phase ${phase} of ${bars}</span>` : ''}</div>`;
}
function raidTicketChipHTML(tickets, nextMs){
  return `<span class="r3-chip r3-tickets${tickets <= 0 ? ' is-empty' : ''}${tickets > RAID_POINTS_MAX ? ' is-over'   : ''}" title="${escapeAttr(TX('ui.raid-tickets-tip', {cap: RAID_POINTS_MAX}))}"><small>${escapeHtml(TX('ui.raid-tickets'))}</small><b>${tickets}/${RAID_POINTS_MAX} 🎫</b>${nextMs != null ? `<small class="r3-next">${escapeHtml(TX('ui.raid-ticket-next', {span: raidSpanText(nextMs)}))}</small>` : ''}</span>`;
}
function raidSideBR(mine, allies){ const each = (allies || []).map(raidAllyBR); return {total: Math.max(0, Math.round(mine || 0)) + each.reduce((a, c)=> a + c, 0), mine: Math.round(mine || 0), allies: each}; }
function raidRowUnits(pl, eng, r){ return r === 0 ? eng.allBoardCards(pl).filter(c=> c.hp > 0) : Object.values((pl.reserve||[])[r-1] || {}).filter(c=> c && c.hp > 0); }
function raidPickColumn(m, round, i){
  const pl = m.players[1], w = new Map(), add = sl=> w.set(+sl, (w.get(+sl) || 0) + 1);
  m.engine.allBoardCards(pl).forEach(c=>{ if(c.hp > 0) add(c.slot); });
  (pl.reserve||[]).forEach(row=> Object.keys(row).forEach(sl=>{ if(row[sl] && row[sl].hp > 0) add(sl); }));
  const cols = [...w.keys()].sort((x, y)=> x - y), tot = cols.reduce((t, c)=> t + w.get(c), 0); if(!tot) return null;
  let u = raidSmackRoll(m, round, i, 1) * tot; for(const c of cols){ u -= w.get(c); if(u < 0) return c; } return cols[cols.length - 1];
}
function raidAtkRange(a){ const hi = Math.max(0, (a && a.dmg)|0), lo = a && a.dmgMin != null ? Math.max(0, Math.min(hi, a.dmgMin|0)) : hi; return {lo, hi}; }
function raidSmackDmg(m, round, i, a){ const {lo, hi} = raidAtkRange(a); return hi > lo ? lo + Math.min(hi - lo, Math.floor(raidSmackRoll(m, round, i, 3) * (hi - lo + 1))) : hi; }
function rivalOf(pick){ return pick==='otters' ? 'hummingbirds' : (pick==='hummingbirds' ? 'otters' : 'both'); }
function factionToBattleFx(pick, screen, done){
  const defs = getCardDefs(); let ids = [];
  try{ const D = tutorialDecksFor(1, pick).mine; Object.keys(D).forEach(id=>{ for(let i = 0; i < Math.min(2, D[id]); i++) ids.push(id); }); }catch(e){}
  ids = ids.filter(id=> defs[id]).slice(0, 8);
  const layer = document.createElement('div'); layer.className = 'f2b-layer'; layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer); screen.setAttribute('data-a11y-skip', ''); screen.classList.add('fs-zoom');
  const W = innerWidth, H = innerHeight, ex = Math.min(180, W * 0.14), ey = H - 170;
  ids.forEach((id, i)=>{ const c = document.createElement('div'); c.className = 'f2b-card'; c.innerHTML = cardTileHTML(defs[id], {inPlay:true}); layer.appendChild(c);
    const sx = W - 120, sy = 40;
    c.animate([{transform:`translate(${sx}px, ${sy}px) rotate(12deg) scale(.9)`, opacity:0}, {transform:`translate(${sx - 60}px, ${sy + 30}px) rotate(6deg) scale(1)`, opacity:1, offset:.15},
      {transform:`translate(${(sx + ex)/2}px, ${Math.min(sy, ey) - 60}px) rotate(-8deg) scale(.95)`, opacity:1, offset:.55}, {transform:`translate(${ex + i*1.5}px, ${ey - i*1.5}px) rotate(-3deg) scale(.6)`, opacity:1}],
      {duration:720, delay:i*90, easing:'cubic-bezier(.45,0,.3,1)', fill:'forwards'}); });
  try{ SoundKit.swipeTone && SoundKit.swipeTone(); }catch(e){}
  const total = 720 + ids.length*90 + 250;
  setTimeout(()=>{ layer.classList.add('is-out'); done(); setTimeout(()=> layer.remove(), 500); }, total);
}
function tutorialDecksFor(st, pick){
  const cfg = tutorialCfg || {}, defs = getCardDefs();
  const valid = d=> d && Object.keys(d).some(id=> defs[id] && d[id]>0) ? Object.fromEntries(Object.entries(d).filter(([id,n])=> defs[id] && n>0)) : null;
  if(st >= 2) return {mine: valid(cfg.myDeck2) || valid(TUTORIAL_FIXED_DECKS[2]) || buildFactionStarterDeck(pick), rival: valid(cfg.rivalDeck2) || valid(cfg.rivalDeck) || valid(TUTORIAL_RIVAL_DECKS[pick]) || tutorialStageOpponentDeck(st, pick)};
  return {mine: valid(cfg.myDeck) || valid(TUTORIAL_FIXED_DECKS[1]) || tutorialStagePlayerDeck(st, pick), rival: valid(cfg.rivalDeck) || valid(TUTORIAL_RIVAL_DECKS[pick]) || tutorialStageOpponentDeck(st, pick)};
}
function guideToTutorial2(){
  let tries = 0;
  const go = ()=>{
    const el = document.querySelector('.map-node[data-nodekey="tutorial2"]');
    if(!el){ if(++tries < 12) setTimeout(go, 300); return; }
    try{ showCoachTip({id:'go-tutorial2', action:true, gate:true, ring:true, text:TX('coach.tap-t-2-then-press-fight')  , anchor:()=> document.querySelector('.map-node[data-nodekey="tutorial2"]')}, el); }catch(e){}
    let n = 0; const watch = setInterval(()=>{ n++;
      if(matchState || currentTab !== 'play' || n > 300){ clearInterval(watch); return; }
      const fb = document.getElementById('cnpFightBtn'), panel = document.getElementById('conquestNodePanel');
      if(fb && panel && !panel.hidden && conquestSelectedNodeKey === 'tutorial2' && !fb.classList.contains('coach-anchor')){
        clearInterval(watch); try{ hideCoachTip(); showCoachTip({id:'go-tutorial2b', action:true, gate:true, text:TX('coach.press-fight'), anchor:()=> document.getElementById('cnpFightBtn')}, fb); }catch(e){} }
    }, 200);
  };
  setTimeout(go, 900);
}
function tutRewardCardHTML(d, i, extra){
  return `<div class="ss-card is-dealt ${extra||''}" style="--i:${i}"><span class="ss-glow" aria-hidden="true"></span>${cardTileHTML(d, {inPlay:true})}</div>`;
}
function tutorialCopyKeepsLevel(id){ try{ const bd = copyBaseDef(id); if(isBabyLevelDef(bd)) return false;   return !FACTION_COPY_LEVEL0 && isFactionPoolDef(bd); }catch(e){ return false; } }
function queueEggChoice(id, uid){
  if(!id || !uid || !isEggChoiceDef(copyBaseDef(id))) return false;
  const q = eggChoiceQueue(); if(!q.some(x=> x && x.id === id && x.uid === uid)) q.push({id, uid}); saveEggChoiceQueue(q); scheduleEggChoice(); return true;
}
function eggHatchPool(d){
  if(!d || !d.hatchInto) return []; const defs = getCardDefs();
  if(d.hatchInto.defId) return defs[d.hatchInto.defId] ? [defs[d.hatchInto.defId]] : [];
  const h = d.hatchInto, cap = Math.max(EGG_CHOICE_RARITY.indexOf('uncommon'), EGG_CHOICE_RARITY.indexOf(d.rarity || 'common')), want = new Set([].concat(h.species || [], h.archetypes || []));
  return Object.keys(defs).sort().map(k=> defs[k]).filter(x=> x && !x.token && !x.test && !x.pool && !x.hidden && !x.hero && !x.cardType && !x.field && !x.equip && !x.raid && !x.worldBoss
    && !x.derivedFrom && !x.hatchInto && !(x.effects && x.effects.leader) && (x.attack|0) > 0 && x.kind !== 'baby'
    && EGG_CHOICE_RARITY.indexOf(x.rarity) >= 0 && EGG_CHOICE_RARITY.indexOf(x.rarity) <= cap
    && (()=>{ try{ return ['map', 'pack'].includes(cardSourceOf(x).kind); }catch(e){ return false; } })()
    && (h.any || (x.species || []).some(t=> want.has(t)) || (x.archetypes || []).some(t=> want.has(t))));
}
function scheduleEggChoice(ms){ if(typeof document === 'undefined' || typeof setTimeout !== 'function') return; if(eggChoiceTimer) clearTimeout(eggChoiceTimer); eggChoiceTimer = setTimeout(()=>{ eggChoiceTimer = null; showNextEggChoice(); }, ms == null ? 900 : ms); }
function tutorialWinLossTitle(m){
  const stage = m.tutorialStage || 1;
  if(m.winner!==1) return TX('tutorial.not-this-time-try-again');
  return TX('tutorial.tutorial-complete');
}
function fightPayPut(v){ try{ if(Object.keys(v).length) localStorage.setItem(FIGHT_PAY_KEY, JSON.stringify(v)); else localStorage.removeItem(FIGHT_PAY_KEY); }catch(e){} }
function roadEnemyScheduleLevel(no, hard){ const S = ROAD_LEVEL_CURVE.enemySchedule; if(no == null || no < S.firstMap) return 0;
  if(no <= S.lv1To) return 1; const h = Number.isFinite(hard) ? hard : 0, steps = roadLevelIntroSteps();
  let i = -1; steps.forEach(([, at], k)=>{ if(no >= at) i = k; }); if(i < 0) return 1;
  const [L, at] = steps[i], prevAt = i > 0 ? steps[i - 1][1] : S.firstMap, nextAt = i + 1 < steps.length ? steps[i + 1][1] : null;
  const spread = Math.max(S.spreadMin, Math.min(S.spreadMax, nextAt == null ? S.spreadMax : Math.ceil(S.spreadShare * (nextAt - at))));
  const bar0 = at - prevAt >= S.longWait ? S.introAtLong : S.introAt, bar = bar0 * Math.max(0, 1 - (no - at) / spread);
  return h >= bar - 1e-9 ? L : L - 1; }
function earlyEnemyLevel(node){
  const m = node && mapOfNode(node); if(!m || m.sub) return null; const t = EARLY_ENEMY_LEVEL[mapNumberOf(m.id)]; if(!t) return null;
  const list = roadCurveFights(m), i = Math.max(0, list.findIndex(n=> n === node || n.key === node.key)); return t[Math.min(i, t.length - 1)];
}
function expeditionArmyDeck(run, base, overlay){
  const out = {};
  Object.keys(run.army).sort().forEach(id=>{ const n = run.army[id] | 0, b = base[id]; if(n <= 0 || !b) return;
    const L = Math.max(0, Math.round(Number(run.levels[id]) || (run.v === BramblewoodRogue.ROUND_V ? 10 : 1))), p = run.patches[id] || {}, did = id + '~rg' + L;
    const st = b.attack == null && b.health == null ? b : statsBeyondLevel(b, Math.max(cardBaseLevel(b), L));
    const m = BramblewoodRogue.cardMods(base, run, id);
    const o = Object.assign({}, b, {id: did, derivedFrom: id, level: L, baseLevel: cardBaseLevel(b), locked: false, effects: BramblewoodRogue.mergeEffects(Object.assign(effectsAtLevel(b, L), p.add || {}), m)});
    if(b.attack != null) o.attack = Math.max(0, st.attack + (p.atk || 0) + m.atk); if(b.health != null) o.health = Math.max(1, st.health + (p.hp || 0) + m.hp);
    overlay[did] = o; out[did] = (out[did] || 0) + n; });
  return out;
}
function startExpeditionFight(){
  if(typeof BramblewoodRogue === 'undefined' || matchState) return false;
  const run = expeditionLoad().run, rule = expeditionFightRule(run, loadResumeSnapshot()); if(!rule) return false;
  if(rule === 'resume') return resumeAbandonedMatchNow() ? 'resumed' : expeditionFightLost(run.id);
  if(rule === 'lost') return expeditionFightLost(run.id);
  if(run.v === BramblewoodRogue.ROUND_V) return expeditionStartV4(run.id);
  const f = expeditionFightSetup(run); if(!f) return false;
  const rogue = {run: run.id, kind: f.kind, seed: f.seed, rules: f.rules}, rng = expeditionRng(rogue);
  const engine = makeSimEngine(getCardDefs(), rng, {recordEvents: true, battleMode: f.mode, rules: f.rules, aiLevel: f.cpu}), stats = {};
  const players = expeditionDeal(engine, f, run, stats, []), count = d=> Object.values(d).reduce((a, b)=> a + b, 0);
  rng.round(1); currentMatchSeed = f.seed;
  storyBeforeFight();
  matchState = {engine, players, sideOf: id=> id === 1 ? 'A' : 'B', stats, over: false, winner: 0, selectedUid: null, log: [], round: 1, resolving: false,
    mode: 'rogue', active: 1, turnDone: {1: false, 2: false}, awaitingPass: false, deckTotals: {1: count(f.mine), 2: count(f.enemyDeck)},
    speedMult: 2, aiLevel: f.cpu, battleMode: f.mode, opponentName: f.node.name, leaderDefId: null, leaderUid: null, _rogueRng: rng, rogue,
    conquestNode: f.node.key === 'rival' ? null : {mapId: f.mapId, nodeId: f.node.key, kind: f.node.kind, name: f.node.name}};
  const uid = matchUidOf(matchState);
  if(!expeditionUpdate(s=>{ const p = s.run && s.run.id === run.id && s.run.pending; if(!p || p.k !== 'fight' || p.live) return false;
    p.live = uid; s.run.updatedAt = Math.max(Date.now(), (s.run.updatedAt || 0) + 1); return true; })){ matchState = null; return false; }
  lastBoardSig = {1: null, 2: null}; knownBoardUids = new Set();
  renderPlay();
  if(f.kind === 'elite' || f.kind === 'boss') try{ showVersusOpener(CONQUEST_MAPS.find(x=> x.id === f.mapId), f.node, f.myCastle, f.sc.character); }catch(e){}
  return 'started';
}
function expeditionOpen(){ return typeof BramblewoodRogue !== 'undefined' && (loadTutorialDone() || adminModeEnabled || devModeEnabled); }
function cd1BossLife(card, ms){
  let gone = false; const skip = ()=> end(true);
  const end = fast=>{ if(gone) return; gone = true; document.removeEventListener('pointerdown', skip, true);
    if(fast && card.animate && !reducedMotion()){ const a = card.animate([{opacity:0, transform:'translateX(10%)'}], {duration:180, easing:'ease-in', fill:'forwards'}); a.onfinish = a.oncancel = ()=> card.remove(); setTimeout(()=> card.remove(), 800); }
    else card.remove(); };
  document.addEventListener('pointerdown', skip, true); setTimeout(()=> end(false), ms);
  return end;
}
function lf2ListOf(ent, secKey){ return secKey === 'cards' ? ent.cards : secKey === 'special' ? ent.special : (ent.submaps[String(secKey).replace(/^sub:/, '')] || []); }
function ui13RefreshTile(ov, tile){
  if(!tile || !tile.isConnected) return;
  const defs = getCardDefs(), id = tile.dataset.rvId, sec = tile.dataset.rvSec, kind = tile.dataset.rvKind, tmp = document.createElement('div');
  let fresh = null;
  if(kind === 'egg' || kind === 'added' || kind === 'ui39'){ const card = tile.querySelector('.vis4-mc-card'), why = card ? card.getAttribute('data-zoom-why') || '' : ''; if(!card || !defs[id]) return;
    tmp.innerHTML = vis4MapCardTilesHTML([id], defs, kind === 'egg' ? {large: true, why} : kind === 'ui39' ? {packs: true, large: true, power: true, why} : {packs: true, large: true}); fresh = tmp.firstElementChild; card.replaceWith(fresh); }
  else { const e = rvTileEntries.get(sec + '|' + id + '|' + kind); if(!e || !defs[id]) return; tmp.innerHTML = rv1TileHTML(e, kind, defs, sec); fresh = tmp.firstElementChild; tile.replaceWith(fresh); }
  rv2Update(ov); try{ if(fresh) wireRewardZoom(fresh.matches('[data-zoom]') ? fresh.parentNode : fresh); }catch(e){}
}
function ui32DefAtLevel(b0, measuredAt){
  if(!b0) return null;
  const k = b0.source && b0.source.kind, lv0 = !!(b0.basic || b0.rarity === 'starter' || b0.tutorial || b0.quest || k === 'quest' || k === 'errand' || k === 'base' || b0.id === 'wandering-traveller');
  let a = b0.attack, h = b0.health;
  if(lv0 && measuredAt !== 0){ const ov = b0.levelStats && (b0.levelStats[1] || b0.levelStats['1']), r = v=> v == null ? v : Math.max(v > 0 ? 1 : 0, Math.round(v * 1.10));
    a = ov && ov.attack != null ? ov.attack : r(a); h = ov && ov.health != null ? ov.health : r(h); }
  return {attack: a || 0, health: h || 0, effects: b0.effects || {}};
}
function eng35ExpandDef(d){ const L = eng35Lib(); return L && d ? L.expandDef(d) : d; }
function eng35FamilyOf(k){ const L = eng35Lib(); return L ? L.familyOf(k) : null; }
function mapskLordRank(k){ const i = ((SKILL_CLASSES && SKILL_CLASSES.ranked) || []).indexOf(k); return i < 0 ? 99 : i; }
function pk1OpenMapCards(){ return ensureGroup("admin").then(()=> pk1OpenMapCards.apply(this, arguments)); }
function rw3Refresh(){
  try{ ui37Notify(); }catch(e){}
  try{ const ov = document.getElementById('pk1MapCardsOverlay'), c = ov && !ov.hidden && ov._ui32Skills; if(c){ const defs = getCardDefs();
    [['ui22McRewards', ui22McRewardsHTML(c.mapId, defs, c.ok)], ['rw3Free', rw3FreeHTML(c.mapId, defs)]].forEach(([id, html])=>{ const old = ov.querySelector('#' + id); if(!old || !html) return; const t = document.createElement('div'); t.innerHTML = html; old.replaceWith(t.firstElementChild); wireRewardZoom(t); }); } }catch(e){}
  try{ if(packsetLive) packsetLive.draw(); }catch(e){}
}
function rw3OnChange(e){
  const el = e && e.target, c = el && el.closest && el.closest('.rw3-ctl'); if(!c) return false; const id = c.dataset.rw3Id, key = c.dataset.rw3Key;
  if(el.matches('[data-rw3-t]')){ if(!rw3Toggle(key, id, el.checked, c.dataset.rw3Fr === '1')) el.checked = false; }
  else if(el.matches('[data-rw3-node]')) rw3SetNode(id, el.value); else if(el.matches('[data-rw3-n]')) rw3SetN(id, el.value);
  return true;
}
function mc3DeckCards(){
  const out = new Map(), add = (id, l)=>{ if(!out.has(id)) out.set(id, new Set()); out.get(id).add(l); };
  ['otters', 'hummingbirds', 'both'].forEach(f=>{ [1, 2].forEach(st=>{ try{ Object.keys(tutorialDecksFor(st, f).mine || {}).forEach(id=> add(id, 'T-' + st)); }catch(e){} }); try{ Object.keys(starterDeckParts(f).all).forEach(id=> add(id, TX('ui.ux8-tag-starter'))); }catch(e){} });
  return out;
}
function ui29ShopBarHTML(){ return adminModeEnabled ? `<div class="ui29-shop-bar"><button type="button" class="btn small" data-ui29-open="starter" title="${escapeAttr(TX('ui.ui29-btn-tip'))}">${escapeHtml(TX('ui.ui29-shop-btn'))}</button></div>` : ''; }
function sbNMultLine(d, warnOnly){ const B = BramblewoodBudget, cfg = Object.assign({}, SB_V3_DEFAULTS, (typeof sbLoad === 'function' ? sbLoad() : {})), e = (d && d.effects) || {}, a = B.abilitiesOf(e), g = k=> cfg[k] == null ? SB_V3_DEFAULTS[k] : cfg[k], out = [];
  if(!a.length) out.push(TX('ui.budget-nmult-plain', {k: g('plainBonus')})); else if(a.every(x=> B.LIGHT.includes(x))) out.push(TX('ui.budget-nmult-light', {k: g('lightBonus')}));
  const n2 = B.skillCountOf ? B.skillCountOf(e) : a.length, warn = n2 > 2 ? `<small style="color:var(--danger, #c0392b); display:block">${escapeHtml(TX('ui.budget-two-skills', {n: n2}))}</small>` : '';
  return (out.length && !warnOnly ? `<small style="color:var(--ink-muted); display:block">${escapeHtml(out.join(' '))}</small>` : '') + warn; }
function renderSandboxResults(){
  const el = document.getElementById('sbxResults'); if(!el) return;
  el.innerHTML = sandboxResultsHTML();
  el.querySelectorAll('.sbx-pick').forEach(row=>{
    row.addEventListener('click', ()=> sandboxSpawn(row.getAttribute('data-sbxdef')));
    row.addEventListener('keydown', e=>{ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); sandboxSpawn(row.getAttribute('data-sbxdef')); } });
  });
}
function wireTestKitPanel(){
  wireTestKitTransport();
  wireTestKitExtras();
  const search = document.getElementById('tkSearch');
  const opts = document.getElementById('tkOptions');
  const choose = id=>{
    if(!id || id===testKit.sel) return;
    testKit.sel = id; testKitRerenderPanel(); testKitRequestReset(id===TESTKIT_CARD_ID ? 'Switched to Test Card' : 'New card selected');
  };
  if(opts) opts.addEventListener('click', e=>{ const row = e.target.closest('[data-tkid]'); if(row) choose(row.getAttribute('data-tkid')); });
  if(search){
    search.addEventListener('input', e=>{ testKit.search = e.target.value; if(opts) opts.innerHTML = testKitPickerRowsHTML(); });
    search.addEventListener('keydown', e=>{
      if(!opts) return;
      const rows = [...opts.querySelectorAll('[data-tkid]')];
      let i = rows.findIndex(r=> r.classList.contains('is-hl'));
      if(e.key==='ArrowDown' || e.key==='ArrowUp'){ e.preventDefault(); i = e.key==='ArrowDown' ? Math.min(rows.length-1, i+1) : Math.max(0, i-1); rows.forEach(r=>r.classList.remove('is-hl')); if(rows[i]){ rows[i].classList.add('is-hl'); rows[i].scrollIntoView({block:'nearest'}); } }
      if(e.key==='Enter'){ e.preventDefault(); const pick = rows[i] || rows[testKit.search ? 1 : 0] || rows[0]; if(pick) choose(pick.getAttribute('data-tkid')); }
    });
  }
  const clone = document.getElementById('tkCloneBtn');
  if(clone) clone.onclick = ()=>{
    const d = getCardDefs()[testKit.sel]; if(!d) return;
    testKit.attack = d.attack||0; testKit.health = Math.max(1, d.health||1); testKit.dmgType = d.dmgType||'physical';
    const eff = JSON.parse(JSON.stringify(d.effects||{})); const skills = {};
    testKitSkillDefs().forEach(sd=>{ const v = sd.get(eff); if(v!==undefined){ skills[sd.key] = v; } });
    const probe = {}; testKitSkillDefs().forEach(sd=>{ if(skills[sd.key]!==undefined) try{ sd.apply(probe, skills[sd.key]); }catch(e){} });
    Object.keys(probe).forEach(k=> delete eff[k]);
    testKit.triggers = Array.isArray(eff.triggers) ? eff.triggers : []; delete eff.triggers;
    testKit.skills = skills; testKit.extraEffects = eff; testKit.sel = TESTKIT_CARD_ID; testKit.tour = -1;
    testKitRerenderPanel(); testKitRequestReset(`Cloned ${d.name}`);
  };
  const num = (id, key, min)=>{ const el = document.getElementById(id); if(el) el.addEventListener('input', ()=>{ const v = Math.max(min, Math.floor(Number(el.value)||0)); testKit[key] = v; const row = document.querySelector('.tk-opt-test .tk-opt-stats'); if(row) row.textContent = `⚔${testKit.attack} ❤${testKit.health}`; testKitSkillsChanged(); }); };
  num('tkAtk','attack',0); num('tkHp','health',1);
  const dmg = document.getElementById('tkDmg'); if(dmg) dmg.onchange = ()=>{ testKit.dmgType = dmg.value; testKitSkillsChanged(); };
  const skills = document.getElementById('tkSkills');
  if(skills){
    skills.addEventListener('change', e=>{
      const t = e.target;
      if(t.matches('[data-tkskilltoggle]')){
        const key = t.getAttribute('data-tkskilltoggle'); const sd = testKitSkillDefs().find(s=>s.key===key);
        testKit.tour = -1; if(t.checked) testKit.skills[key] = testKitSkillDefault(sd); else delete testKit.skills[key];
        testKitRerenderPanel(); testKitSkillsChanged(); return;
      }
      if(t.matches('select[data-tkskill]')){ const key = t.getAttribute('data-tkskill'); const v = testKit.skills[key]; if(Array.isArray(v)){ v[0] = t.value; testKitSkillsChanged(); } }
    });
    skills.addEventListener('input', e=>{
      const t = e.target; if(!t.matches('input.tk-num[data-tkskill]')) return;
      const key = t.getAttribute('data-tkskill'), idx = Number(t.getAttribute('data-idx')); const n = Math.max(0, Number(t.value)||0);
      if(idx<0) testKit.skills[key] = n; else { const v = Array.isArray(testKit.skills[key]) ? testKit.skills[key] : []; v[idx] = n; testKit.skills[key] = v; }
      testKitSkillsChanged();
    });
  }
  const ss = document.getElementById('tkSkillSearch');
  if(ss) ss.addEventListener('input', e=>{ testKit.skillSearch = e.target.value; const list = document.getElementById('tkSkills'); if(list) list.innerHTML = testKitSkillListHTML(); });
  const clr = document.getElementById('tkClearSkills'); if(clr) clr.onclick = ()=>{ testKit.skills = {}; testKitRerenderPanel(); testKitSkillsChanged(); };
  const clx = document.getElementById('tkClearExtra'); if(clx) clx.onclick = ()=>{ testKit.extraEffects = {}; testKitRerenderPanel(); testKitSkillsChanged(); };
  document.querySelectorAll('[data-tkothers]').forEach(b=> b.onclick = ()=>{ testKit.others = b.getAttribute('data-tkothers'); testKitRerenderPanel(); testKitRequestReset(testKit.others==='dummy' ? 'Switched to dummies' : 'Switched to random cards'); });
}
function fxlStepSilent(E, P, so, stats, roles, step, round, events, sc){
  if(step === 'round'){ E.resolveCombat(P, so, stats, events, round % 2 === 0 ? 1 : 2); round++; E.roundStart(P, round, so, stats, events); }
  else if(step.spawn){ const u = [...sc.mine.map(x=> [1, x]), ...sc.foes.map(x=> [2, x])].find(([, x])=> x.role === step.spawn); const c = u && fxlPlace(E, P, so, u[0], step.spawn, u[1].slot, stats, events); if(c){ roles[step.spawn] = c.uid; c.wait = sc.wait[step.spawn] != null ? sc.wait[step.spawn] : 0; } }
  else if(step.kill) E.debugDamage(P, so, roles[step.kill], 99999, stats, events);
  else if(step.dmg) E.debugDamage(P, so, roles[step.dmg], step.n || 5, stats, events);
  else if(step.heal) E.debugHeal(P, so, roles[step.heal], step.n || 3, stats, events);
  else if(step.attack) E.debugAttack(P, so, roles[step.attack], stats, events);
  else if(step.fire) E.debugFireTrigger(P, so, roles.subject, step.fire, stats, events);
  fxlHqFill(P, sc);
  return round;
}
function adminPoolCardIds(){
  const live = getCardDefs(), q = adminCardSearch.trim().toLowerCase(), maps = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : [];
  const order = id=>{ const m = (POOL_CARD_DEFS[id] || {}).poolMap, n = mapNumberOf(m); return (n == null ? 999 : n) * 10 + (maps.find(x=> x.id === m && x.sub) ? 1 : 0); };
  return Object.keys(POOL_CARD_DEFS).filter(id=> !live[id] && (!q || (POOL_CARD_DEFS[id].name || '').toLowerCase().includes(q)))
    .sort((a, b)=> order(a) - order(b) || String(POOL_CARD_DEFS[a].poolMap).localeCompare(String(POOL_CARD_DEFS[b].poolMap)) || POOL_CARD_DEFS[a].name.localeCompare(POOL_CARD_DEFS[b].name));
}
function packsetSetMap(id, mapId){ const st = packsetState; st.map = Object.assign({}, st.map); if(mapId) st.map[id] = mapId; else delete st.map[id]; packsetCommit(); }
function packsetResetCuts(){ return ensureGroup("admin").then(()=> packsetResetCuts.apply(this, arguments)); }
function deckLookCount(l){ return Object.values(l || {}).reduce((a, b)=> a + (b|0), 0); }
function wireCardTileFlourish(root){
  if(!root) return;
  const maxTilt = 7;
  root.querySelectorAll('.card-tile-magnetic').forEach(el=>{
    el.addEventListener('mousemove', (e)=>{
      const r = el.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      el.style.setProperty('--ctTiltY', (-nx * maxTilt).toFixed(2) + 'deg');
      el.style.setProperty('--ctTiltX', (ny * maxTilt).toFixed(2) + 'deg');
    });
    el.addEventListener('mouseleave', ()=>{
      el.style.setProperty('--ctTiltX', '0deg');
      el.style.setProperty('--ctTiltY', '0deg');
    });
  });
}
function fieldEffectById(id){
  const m = /^ground-(\w+)-(\d)$/.exec(id || ''); if(m) return groundEffect(m[1], +m[2]);
  return FIELD_EFFECTS.find(f=> f.id === id) || null;
}
function pvpPortentHTML(){
  let today, next; try{ const day = arenaDayNumber(); today = todaysArenaRuleset(); next = dailyPortent(day + 1); }catch(e){ return ''; }
  const p = today.portent; if(!p) return '';
  const ms = 86400000 - ((Date.now() - new Date().getTimezoneOffset()*60000) % 86400000), hrs = Math.max(1, Math.round(ms / 3600000));
  const tip = p.effects.map(f=> `${f.icon} ${f.name}: ${f.text}`).join('\n');
  return `<span class="pvp-portent${p.strange ? ' is-strange' : ''}${p.holiday ? ' is-holiday' : ''}" title="${escapeAttr((p.holiday ? p.holiday + '\n' : p.strange ? 'A strange day\n' : "Today's portent\n") + tip)}" aria-label="${escapeAttr("Today's portent: " + p.effects.map(f=> f.name).join(', '))}">
    <span class="pvp-portent-k">${p.holiday ? escapeHtml(p.holidayIcon + ' ' + p.holiday) : p.strange ? '✷ Strange day' : 'Portent'}</span>
    <span class="pvp-portent-icons">${p.effects.map(f=> `<i class="pp-fx pp-w${f.weird}">${f.icon}</i>`).join('')}</span>
    <span class="pvp-portent-next" title="${escapeAttr('Tomorrow: ' + next.effects.map(f=> f.name).join(', '))}">next in ${hrs}h ${next.effects.map(f=> f.icon).join('')}</span>
  </span>`;
}
function arenaAllRows(rs){
  const r = (rs && rs.rules) || {}, rows = [];
  if(r.field && r.field !== 'none'){ const f = FIELD_EFFECTS.find(x=> x.group === 'field' && x.rules.field === r.field) || {}; const ft = (typeof FIELD_TEXT !== 'undefined' && FIELD_TEXT[r.field]) || {};
    rows.push({key:'field:' + r.field, icon: f.icon || ft.icon || '🌦️', name: fieldGradeName(ft.name || f.name || r.field, weatherGradeOf(r.field, r))  , text: ft.text || f.text || '', short: ({frozen:'A card a side gets +1 Wait', fog:'Attacks miss 1 in 3', rain:'Units heal 2 a round', heatwave:'Units take 1 a round', moon:'Full Moon all fight'})[r.field] || '', art: FIELD_EFFECT_ART_KEY[r.field]}); }
  const named = rs && rs.portent ? rs.portent.effects.some(f=> f.id === 'daynight') : rs && rs.id === 'standard';
  if(named && r.phase === 'cycle' && !(Number(r.phaseLen) === 1)) rows.push({key:'daynight', icon:'🌗', name:'Day and Night', text:`Day and night trade places every ${Number(r.phaseLen) || 3} rounds. Draw +1 on each new Day.`, short:'They trade every 3 rounds', art:'twilight'});
  return rows.concat(fieldConditionRows(r), arenaExtraRows(rs));
}
async function waitForMatchFx(m, cap){
  const t0 = performance.now(); cap = cap || 3200;
  while(m && matchState === m && m._fxBusyUntil && performance.now() < m._fxBusyUntil && performance.now() - t0 < cap)
    await sleep(Math.max(16, Math.min(80, m._fxBusyUntil - performance.now())));
}
function hudSettingsWidgetHTML(){
  return `<div class="settings-wrap">
    <button class="settings-btn" id="settingsBtnHud" type="button" title="Settings" aria-label="Settings" aria-haspopup="true" aria-expanded="false">⚙️</button>
    <div class="settings-panel" id="settingsPanelHud" hidden>
      <div class="settings-panel-title"><span>Settings</span><button type="button" class="settings-close" aria-label="${escapeAttr(_t('Close'))}" title="${escapeAttr(_t('Close'))}">✕</button></div>
      ${(matchState && matchState.drawOffered && !matchState.over) ? `<div class="settings-row"><button type="button" class="btn small primary" id="acceptDrawHudBtn" style="width:100%">🤝 Accept the draw offer</button></div>` : ''}
      <div class="settings-row"><div class="settings-row-label"><span>🔈 ${escapeHtml(TX('ui.sfx1207-master'))}</span><span class="settings-row-val" id="masterVolumeValHud">100%</span></div><input type="range" id="masterVolumeSliderHud" min="0" max="100" step="1" aria-label="${escapeAttr(TX('ui.sfx1207-master'))}"></div>${''  }
      <div class="settings-row">
        <div class="settings-row-label"><span>🌿 Ambience</span><span class="settings-row-val" id="musicVolumeValHud">60%</span></div>
        <input type="range" id="musicVolumeSliderHud" min="0" max="100" step="1" aria-label="Music volume">
      </div>
      <div class="settings-row"><div class="settings-row-label"><span>🎼 Battle music</span><span class="settings-row-val" id="battleMusicValHud">60%</span></div><input type="range" id="battleMusicSliderHud" min="0" max="100" step="1" aria-label="Battle music volume"></div>
      <div class="settings-row"><div class="settings-row-label"><span>🎹 Menu music</span><span class="settings-row-val" id="menuMusicValHud">60%</span></div><input type="range" id="menuMusicSliderHud" min="0" max="100" step="1" aria-label="Menu music volume"></div>
      <div class="settings-row">
        <div class="settings-row-label"><span>🔊 Sound Effects</span><span class="settings-row-val" id="sfxVolumeValHud">100%</span></div>
        <input type="range" id="sfxVolumeSliderHud" min="0" max="100" step="1" aria-label="Sound effects volume">
      </div>
      <div class="settings-row">
        <div class="settings-row-label"><span>💬 Voice</span><span class="settings-row-val" id="voiceVolumeValHud">80%</span></div>
        <input type="range" id="voiceVolumeSliderHud" min="0" max="100" step="1" aria-label="Voice volume">
      </div>
      <div class="settings-row"><div class="settings-row-label"><span>🔉 ${escapeHtml(TX('ui.sfx1207-reduced'))}</span></div><select id="soundReducedSelectHud" aria-label="${escapeAttr(TX('ui.sfx1207-reduced'))}"></select></div>
      <div class="settings-row"><div class="settings-row-label"><span>🎆 ${escapeHtml(TX('ui.ui23-effects'))}</span></div><select id="fxSelectHud" aria-label="${escapeAttr(TX('ui.ui23-effects'))}"></select></div>${''  }
      <div class="settings-row"><div class="settings-row-label"><span>🗨️ Voice lines</span></div><select id="voiceLinesSelectHud" aria-label="Voice lines"></select></div>
      <div class="settings-row"><div class="settings-row-label"><span>💬 NPC dialogue speed</span></div><select id="dialogueSpeedSelectHud" aria-label="NPC dialogue speed"></select></div>
      <div class="settings-row">
        <div class="settings-row-label"><span>🖼️ Battlefield</span></div>
        <select id="battlefieldBgSelectHud" aria-label="Battlefield background"></select>
      </div>
            <div class="settings-row"><div class="settings-row-label"><span>🌐 Language</span></div><select class="lang-select" aria-label="Language"></select></div>
    </div>
  </div>`;
}
function ribLayerFractions(L, sh){ let below = 0; return L.map(n=>{ const rem = Math.max(0, Math.min(n, sh - below)); below += n; return n > 0 ? rem / n : 0; }); }
function showFacing(uid, opts){
  const keep = !!(opts && opts.keep);
  const m = matchState; if(!keep) clearFacing(); if(!m || m.resolving) return;
  if(m.selectedUid != null || placementPreview || document.querySelector('#handStrip .card-tile.dragging, #leaderWidget.dragging')) return;
  const f = facingOf(m, uid); if(!f) return;
  const src = boardCardEl(uid), bf = document.getElementById('battlefieldEl'), svg = document.getElementById('facingSvg');
  if(!src || !bf || !svg) return;
  src.classList.add('is-facing-src');
  const br = bf.getBoundingClientRect(), sr = src.getBoundingClientRect();
  svg.setAttribute('viewBox', `0 0 ${br.width} ${br.height}`);
  const cx = r=> r.left + r.width/2 - br.left, cy = r=> r.top + r.height/2 - br.top;
  const line = (x2, y2)=> `<line x1="${cx(sr).toFixed(1)}" y1="${cy(sr).toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
  let html = '';
  if(f.foes.length){
    const wavy = (x2, y2)=>{ const x1 = cx(sr), y1 = cy(sr), dx = x2-x1, dy = y2-y1, len = Math.hypot(dx, dy) || 1, nx = -dy/len, ny = dx/len, n = Math.max(6, Math.round(len/14));
      let d = `M${x1.toFixed(1)} ${y1.toFixed(1)}`; for(let k=1;k<=n;k++){ const t = k/n, a = (k===n ? 0 : (k%2 ? 5 : -5)); d += ` L${(x1+dx*t+nx*a).toFixed(1)} ${(y1+dy*t+ny*a).toFixed(1)}`; }
      return `<path class="facing-scared" d="${d}"/>`; };
    const defsNow = getCardDefs();
    f.foes.forEach(u=>{ const t = boardCardEl(u); if(!t) return; t.classList.add('is-faced'); const tr = t.getBoundingClientRect();
      const fc = [1,2].map(p=> allCardsOnBoard(m.players[p]).find(c=> String(c.uid)===String(u))).find(Boolean);
      const fe = fc && defsNow[fc.defId] && defsNow[fc.defId].effects, sc = fe && (fe.scare || fe.intimidate);
      html += sc ? wavy(cx(tr), cy(tr)) : line(cx(tr), cy(tr)); });
    { const srcCard = [1,2].map(p=> allCardsOnBoard(m.players[p]).find(c=> String(c.uid)===String(uid))).find(Boolean);
      const se = srcCard && defsNow[srcCard.defId] && defsNow[srcCard.defId].effects || {};
      const prong = se.pitchfork ? 2 : (se.trident || se.fork || se.swipe === true) ? 1 : 0;
      if(prong && f.foes.length===1){ const foePid = f.pid===1 ? 2 : 1, order = boardOrderOf(m, foePid), me0 = order.find(x=> String(x.uid)===String(f.foes[0]));
        if(me0) order.filter(x=> x !== me0 && Math.abs(x.p - me0.p) <= prong + 0.25).forEach(x=>{ const nbEl = boardCardEl(x.uid); if(!nbEl) return; const nr = nbEl.getBoundingClientRect(); nbEl.classList.add('is-faced');
          html += `<line class="facing-fork" x1="${cx(sr).toFixed(1)}" y1="${cy(sr).toFixed(1)}" x2="${cx(nr).toFixed(1)}" y2="${cy(nr).toFixed(1)}"/>`; }); }
      const forkOnly = false;
      if(f.foes.length===1 && Number(se.sweep) > 0){
        const t = boardCardEl(f.foes[0]);
        if(t){ const tr = t.getBoundingClientRect(), gap = Math.max(8, tr.width*0.12), foePid = f.pid===1 ? 2 : 1;
          const order = boardOrderOf(m, foePid), me0 = order.find(x=> String(x.uid)===String(f.foes[0]));
          [-1, 1].forEach(dir=>{
            const nb = me0 && order.find(x=> Math.abs(x.p - (me0.p + dir)) < 0.25), nbEl = nb && boardCardEl(nb.uid);
            let x2, y2; if(nbEl){ const nr = nbEl.getBoundingClientRect(); x2 = cx(nr); y2 = cy(nr); nbEl.classList.add('is-faced'); }
            else { x2 = cx(tr) + dir*(tr.width + gap); y2 = cy(tr); }
            html += `<line class="${forkOnly ? 'facing-fork' : 'facing-sub'}${nbEl ? '' : ' is-empty'}" x1="${cx(sr).toFixed(1)}" y1="${cy(sr).toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
            if(!nbEl) html += `<circle class="facing-sub-dot" cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="5"/>`;
          });
        }
      } }
    html += stampedeFacingHTML(m, uid, f, src, sr, cx, cy);
  } else {
    const castleSide = f.pid===1 ? 'B' : 'A';
    const rib = document.querySelector(`[data-hpribbon="${castleSide}"]`);
    if(rib){ rib.classList.add('is-faced'); const rr = rib.getBoundingClientRect(); html += line(cx(sr), cy(rr)); }
  }
  if(f.foes.length===2) html += `<text x="${cx(sr).toFixed(1)}" y="${(cy(sr) + (f.pid===1?-sr.height*0.62:sr.height*0.7)).toFixed(1)}" text-anchor="middle">½ · ½</text>`;
  svg.innerHTML = (keep ? svg.innerHTML : '') + html;
}
function tryFacingHover(c, n){
  clearTimeout(facingRetryT);
  if(!c || !c.isConnected || facingHoverUid !== c.dataset.uid) return;
  if(!facingCardBusy(c)){ showFacing(c.dataset.uid); return; }
  if(n < FACING_RETRY_MAX) facingRetryT = setTimeout(()=>{ const cur = facingHoverUid != null ? boardCardEl(facingHoverUid) : null; tryFacingHover(cur && cur.matches(':hover') ? cur : null, n + 1); }, FACING_RETRY_MS);
}
function updateControlsDisabled(){
  const m = matchState; syncTurnPlayedDim(m); if(!m||m.over) return;
  if(m.mode==='liveRanked' && m.active!==m.liveMySeat){
    ['dropDiscard','skipZone'].forEach(id=>{ const el=document.getElementById(id); if(el) el.classList.add('disabled'); });
    return;
  }
  const me = m.players[viewerHandPid(m)];
  const discardEl = document.getElementById('dropDiscard'); if(discardEl){ discardEl.classList.toggle('disabled', me.discardUsedThisTurn || m.resolving || !pitchAllowedIn(m)); if(!pitchAllowedIn(m)) discardEl.removeAttribute('title'); }
  document.body.classList.toggle('pitch-locked', !pitchAllowedIn(m));
  const skipEl = document.getElementById('skipZone'), fin = battle1CanFinish(m); if(skipEl) skipEl.classList.toggle('disabled', !fin && (m.resolving || !!(m.coop && gdMyDone(m))));
  if(m.finishing && !fin && !m.over) battle1Finishing(m, false);
  if(skipEl && fin && !skipEl.dataset.finish){ skipEl.dataset.finish = '1'; skipEl.textContent = '⏩ ' + TX('ui.battle1-finish'); skipEl.title = TX('ui.battle1-finish'); try{ nav3FightSync(); }catch(e){} }
  const ownRowId = viewerHandPid(m)===1 ? 'rowMine' : 'rowEnemy';
  const ownRowEl = document.getElementById(ownRowId);
  if(ownRowEl) ownRowEl.classList.toggle('row-play-disabled', (me.playedThisTurn && !bloom2TinyLeft(m, me)) || m.resolving);
  const ffEl = document.getElementById('ffBtn'); if(ffEl){ ffEl.innerHTML = ffBtnLabel(m.speedMult); ffEl.title = ffBtnTitle(m.speedMult); }
}
function speedUnlockBanner(m, ffBtn){
  if(!m || adminModeEnabled || !(m.mode === 'conquest' || m.mode === 'dungeon')) return;
  const sp = speedUnlockNews(speedSteps()); if(!sp) return;
  const b = document.createElement('div'); b.className = 'rw5-speed-banner'; b.setAttribute('role', 'status');
  b.innerHTML = `<b>${escapeHtml(TX('ui.rw5-speed-unlocked', {speed: sp}))}</b><small>${escapeHtml(TX('ui.rw5-speed-unlocked-tip'))}</small>`;
  document.body.appendChild(b);
  try{ if(ffBtn) ffBtn.classList.add('rw5-ff-new'); }catch(e){}
  setTimeout(()=>{ b.classList.add('is-out'); setTimeout(()=>{ b.remove(); try{ ffBtn && ffBtn.classList.remove('rw5-ff-new'); }catch(e){} }, 700); }, 3200);
}
function speedKeeps(){ if(SPEED_KEEP_ALWAYS) return true;   try{ const mains = mainConquestMaps(); return adminModeEnabled || !!(mains[5] && conquestMapCleared(mains[5].id)); }catch(e){ return false; } }
function battlefieldTransformCSS(){
  const lo = Math.min(battlefieldPanLo, -battlefieldPanMaxX), hi = Math.max(battlefieldPanHi, battlefieldPanMaxX);
  const total = Math.max(lo, Math.min(hi, battlefieldLeanX + battlefieldPanX));
  battlefieldPanX = total - battlefieldLeanX;
  scheduleBfDividerFit();
  if(Math.abs(battlefieldScale-1)<0.005   && Math.abs(total)<0.5 && Math.abs(battlefieldTilt)<0.05 && Math.abs(battlefieldCenterY)<0.5) return '';
  const turn = Math.abs(battlefieldTilt)>=0.05 ? ` perspective(1800px) rotateY(${battlefieldTilt.toFixed(2)}deg)` : '';
  return `translateX(${total.toFixed(1)}px) translateY(${battlefieldCenterY.toFixed(1)}px)${turn} scale(${battlefieldScale.toFixed(3)})`;
}
function mb2FillMode(m){ return !!(m && (m.raidFull || mb2IsPhone())); }
function mb2ColumnsFor(m, win, wFromCols){
  const R = Math.max(1, m._slotRange|0), N = 2*R + 1, V = win.hi - win.lo + 1;
  return {N, V, wV: wFromCols(V), wN: wFromCols(N), mid: (win.lo + win.hi)/2};
}
function bfEffScale(){ const m = matchState, z = m && m._rz && m._rz.z > 0 ? m._rz.z : 1; return (battlefieldScale > 0 ? battlefieldScale : 1) * z; }
function waitBadgeHTML(waitRemaining, waitTotal, frost){
  const total = Math.max(1, waitTotal||waitRemaining||1);
  const frac = Math.max(0, Math.min(1, waitRemaining/total));
  const r = 8, circumference = 2*Math.PI*r;
  const offset = (circumference * (1-frac)).toFixed(2);
  if(frost > 0) return `<div class="waitbadge is-icy" data-wait-total="${Math.max(total, waitRemaining)}" title="Frozen: ${frost} freeze counter${frost===1?'':'s'} on the clock (${waitRemaining} in all). Each upkeep melts one instead of the Wait ticking.">
      <svg class="wait-ring" viewBox="0 0 20 20" aria-hidden="true"><circle class="wait-ring-bg" cx="10" cy="10" r="${r}"></circle><circle class="wait-ring-fg" cx="10" cy="10" r="${r}" style="stroke-dasharray:${circumference.toFixed(2)}; stroke-dashoffset:0"></circle></svg>
      <span class="wait-num">${waitRemaining}</span><span class="frost-mark" aria-hidden="true">❄</span>
    </div>`;
  return `<div class="waitbadge" data-wait-total="${total}" title="Wait — ${waitRemaining} more turn${waitRemaining===1?'':'s'} until it can act">
      <svg class="wait-ring" viewBox="0 0 20 20" aria-hidden="true">
        <circle class="wait-ring-bg" cx="10" cy="10" r="${r}"></circle>
        <circle class="wait-ring-fg" cx="10" cy="10" r="${r}" style="stroke-dasharray:${circumference.toFixed(2)}; stroke-dashoffset:${offset}"></circle>
      </svg>
      <span class="wait-num">${waitRemaining}</span>
    </div>`;
}
function syncFrostDisplay(tile, c){
  const n = c.frozen|0; const fl = tile.querySelector('.frost-flakes');
  if(n > 0){ if(!fl) tile.insertAdjacentHTML('afterbegin', FROST_FLAKES_HTML); else fl.classList.remove('is-thawing'); }
  else if(fl && !fl.classList.contains('is-thawing')){ fl.classList.add('is-thawing'); setTimeout(()=>{ if(fl.classList.contains('is-thawing')) fl.remove(); }, 900); }
  const wb = tile.querySelector('.waitbadge'), total = (c.wait|0) + n;
  if(n > 0){
    if(!wb) tile.insertAdjacentHTML('afterbegin', waitBadgeHTML(total, total, n));
    else { wb.classList.add('is-icy'); const num = wb.querySelector('.wait-num'); if(num) num.textContent = total; if(!wb.querySelector('.frost-mark')) wb.insertAdjacentHTML('beforeend', '<span class="frost-mark" aria-hidden="true">❄</span>'); }
  } else if(wb && wb.classList.contains('is-icy')){
    wb.classList.remove('is-icy'); const fm = wb.querySelector('.frost-mark'); if(fm) fm.remove();
    if(!(c.wait > 0)) wb.remove(); else { const num = wb.querySelector('.wait-num'); if(num) num.textContent = c.wait; }
  }
}
function isShinyUnit(m, c, pid){
  if(!m || !c) return false;
  if(m.shinyUids && m.shinyUids.has(c.uid)) return true;
  if(pid == null || pid !== localPid(m)) return false;
  const d = getCardDefs()[c.defId];
  return !!(d && !d.token && cardLookOf(m, c.uid, c.defId) === 'shiny');
}
function unmaskChangeling(m, uid){
  const c = m && m.engine && m.engine.allBoardCards ? [...m.engine.allBoardCards(m.players[1]), ...m.engine.allBoardCards(m.players[2])].find(x=> String(x.uid)===String(uid)) : null;
  if(!c) return false;
  const d = getCardDefs()[c.defId]; if(!d || !d.effects || !d.effects.changeling) return false;
  if(!m.unmasked) m.unmasked = new Set();
  if(m.unmasked.has(String(uid))) return false;
  m.unmasked.add(String(uid));
  return true;
}
function vis3ShieldRefresh(el, c){
  try{ const tile = el && el.querySelector('.card-tile'); if(!tile) return; const old = ui11ShieldChip(tile), to = vis3ShieldAmount(c);
    if(!(to > 0)){ if(old) vis4ShieldCount(old, Number(old.dataset.shield) || 0, 0, true); return; }
    if(old){ const from = Number(old.dataset.shield) || 0; if(from !== to){ if(to < from && !reducedMotion()) vis4ShieldCount(old, from, to, false); else { ui11ShieldSet(old, to); old.classList.remove('vis3-shield-pop'); void old.offsetWidth; old.classList.add('vis3-shield-pop'); } } return; }
    tile.querySelectorAll('.badges .ab-unit-shield.vis4-shield-out').forEach(ui11ShieldChipGone);
    let strip = tile.querySelector('.badges'); if(!strip){ strip = document.createElement('div'); strip.className = 'badges badge-slots'; const nm = tile.querySelector('.stats'); if(nm && nm.nextSibling) tile.insertBefore(strip, nm.nextSibling); else tile.appendChild(strip); }
    const slot = document.createElement('span'); slot.className = 'abadge'; slot.innerHTML = vis3ShieldHTML(c, to); strip.insertBefore(slot, strip.firstChild); slot.firstElementChild.classList.add('vis3-shield-pop'); }catch(e){}
}
function withOwnerEdgeInTile(html){ return html.replace(/(<div class="card-tile[^>]*>)/, '$1<span class="owner-edge" aria-hidden="true"></span>'); }
function evolvePlayOnto(handUid, targetUid, dropPoint){
  const m = matchState; if(!m || m.over || m.resolving) return false;
  const h = evoHandCard(m, handUid), d = h && getCardDefs()[h.defId]; if(!d || !isEvoluteCardApp(d)) return false;
  if(targetUid == null || !evoLegalBaseUids(m, h.defId).includes(targetUid)){
    denyShake(document.querySelector(`.card-tile[data-handuid="${handUid}"]`));
    if(Date.now() - (m._evoHintAt||0) > 1500){ m._evoHintAt = Date.now(); battleToast(TX('ui.evo-pick-base', {name: d.name}), 'warn'); }
    return true; }
  const tgt = allCardsOnBoard(m.players[viewerHandPid(m)]).find(c=> c.uid === targetUid);
  playCardByUid(handUid, tgt && Number.isInteger(tgt.slot) ? tgt.slot : 'center', dropPoint, {onto: targetUid});
  return true;
}
function trTfName(d){ const tf = d && d.effects && d.effects.transform; return tf && tf.name && TRANSFORM_ICON[tf.name] && tf.name !== 'lycanthropy' ? tf.name : null; }
function drawFlipNewHandCards(m, strip){
  const seen = m._handSeen || (m._handSeen = new Set());
  const opening = seen.size === 0;
  const fresh = [...strip.querySelectorAll('[data-handuid]')].filter(el=> !seen.has(el.getAttribute('data-handuid')));
  fresh.forEach(el=> seen.add(el.getAttribute('data-handuid')));
  if(!fresh.length || !hasGsap() || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  const deck = document.getElementById(viewerHandPid(m) === 1 ? 'deckWidgetBottom' : 'deckWidgetTop') || document.getElementById('deckWidgetBottom');
  if(!deck) return;
  drawFlipVfx(fresh, deck, opening ? 0.9 : 0);
}
function syncHandScroll(){ const st = document.getElementById('handStrip'); if(st) st.classList.toggle('hs-scroll', st.scrollWidth > st.clientWidth + 1); }
function fullMoonFieldUp(m){ try{ const f = m && m.engine && m.engine.getField && m.engine.getField(); return !!(f && f.id === 'moon'); }catch(e){ return false; } }
function moonHowlVfx(){
  if(!hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  const card = document.getElementById('fieldCondCard'), bf = document.getElementById('battlefieldEl');
  if(card){ gsap.fromTo(card, {filter:'drop-shadow(0 0 0 rgba(220,232,255,0)) brightness(1)'}, {filter:'drop-shadow(0 0 14px rgba(220,232,255,.95)) brightness(1.25)', duration:.5, yoyo:true, repeat:3, ease:'sine.inOut', clearProps:'filter'}); }
  if(!bf) return; const b = bf.getBoundingClientRect(), src = card ? card.getBoundingClientRect() : {left:b.left + b.width*0.5, top:b.top, width:0, height:0};
  for(let i = 0; i < 2; i++){ const r = document.createElement('div'); r.setAttribute('aria-hidden', 'true');
    r.style.cssText = 'position:fixed; left:0; top:0; width:40px; height:40px; border-radius:50%; pointer-events:none; z-index:55; border:2px solid rgba(225,235,255,.7); box-shadow:0 0 18px rgba(200,220,255,.6), inset 0 0 12px rgba(200,220,255,.35);';
    document.body.appendChild(r); gsap.set(r, {x:src.left + src.width/2 - 20, y:src.top + src.height/2 - 20, scale:.3, opacity:0});
    gsap.timeline({delay:.15 + i*.45, onComplete:()=> r.remove()}).to(r, {opacity:.85, duration:.15}).to(r, {scale:Math.max(4, b.width/60), opacity:0, duration:1.6, ease:'power2.out'}, '<'); }
}
function releaseArrivalHold(m, uid){
  if(!m || !m._arrivalHold || !m._arrivalHold.delete(String(uid))) return false;
  if(!m._arrivalHold.size) m._arrivalCollapse = null;
  return true;
}
async function playCardByUid(uid, side, dropPoint, popts){
  if(matchState && matchState.coop) return gdClaimPlay(uid, side, dropPoint, popts);
  { const m0 = matchState, pl0 = m0 && m0.players[activePlayerId(m0)], hc0 = pl0 && pl0.hand.find(h=> h.uid===uid);
    if(m0 && !m0.resolving && !m0.awaitingPass && m0.mode!=='liveRanked' && !(popts && popts.prayerOffer!=null) && hc0 && needsPrayerOffer(m0, pl0, hc0)){
      showPrayerOfferPicker(pl0, uid, off=> playCardByUid(uid, side, dropPoint, {prayerOffer: off})); return; } }
  const m = matchState; if(!m||m.resolving) return;
  if(m.awaitingPass) return;
  if(!(popts && popts.onto != null) && evolvePlayOnto(uid, null)) return;
  if(m._committing || m._upkeep || m._alliesOpening){ denyShake(document.querySelector(`.card-tile[data-handuid="${uid}"]`)); battleToast(TX('ui.fh1-drop-wait'), 'warn', 'drop');   return; }
  recordFightAction(m, {a:'play', uid, side: side||null});
  if(m.mode==='liveRanked'){
    if(m.liveRole==='peer'){
      if(activePlayerId(m)!==m.liveMySeat) return;
      sendLiveIntent(Object.assign({type:'playCard', fromSeat:m.liveMySeat, uid, side}, popts && popts.onto != null ? {onto: popts.onto} : {}, popts && popts.parasiteOn != null ? {parasiteOn: popts.parasiteOn} : {}));
      return;
    }
    if(!m.liveReplaying && activePlayerId(m)!==m.liveMySeat) return;
  }
  pendingEntranceOrigins.delete(String(uid));
  const handTileEl = document.querySelector(`.card-tile[data-handuid="${uid}"]`);
  let capturedHandOrigin = null;
  if(dropPoint){
    const gc = (typeof window!=='undefined' && window.__bwDropCenter) || null;
    capturedHandOrigin = {x: gc ? gc.x : dropPoint.x, y: gc ? gc.y : dropPoint.y, kind:'hand', rotate: (typeof window!=='undefined' && window.__bwDropTilt!=null) ? window.__bwDropTilt : undefined, w: (typeof window!=='undefined' && window.__bwDropW) || null};
  } else if(handTileEl){
    const hr = handTileEl.getBoundingClientRect();
    capturedHandOrigin = {x: hr.left + hr.width/2, y: hr.top + hr.height/2, kind:'hand', fromTile:true, w: hr.width};
  }
  const activePid = activePlayerId(m);
  const events = [];
  const prePos = boardPosSnapshot(m);
  if(m.raidFull && popts && popts.reserve) return false;
  if(matchPlayRows(m) === 'own' && popts && popts.reserve) return false;
  const ok = m.engine.placeCard(m.players, m.sideOf, activePid, uid, side, m.stats, events, (popts && (popts.prayerOffer!=null || popts.reserve || popts.hazardPid!=null || popts.onto!=null || popts.parasiteOn!=null)) ? Object.assign({}, popts.prayerOffer!=null ? {prayerOffer: popts.prayerOffer} : {}, popts.reserve ? {reserve: popts.reserve} : {}, popts.hazardPid!=null ? {hazardPid: popts.hazardPid} : {}, popts.onto!=null ? {onto: popts.onto} : {}, popts.parasiteOn!=null ? {parasiteOn: popts.parasiteOn} : {}) : undefined);
  if(!ok){
    denyShake(handTileEl || document.querySelector(`.card-tile[data-handuid="${uid}"]`));
    try{
      const pl = m.players[activePid], hc = (pl.hand||[]).find(c=> c.uid===uid), d = hc && getCardDefs()[hc.defId];
      if(pl.playedThisTurn && m._needsCommit && !m._committing && !m.resolving && m.mode!=='liveRanked' && m.mode!=='pc'){ afterPlayerAction(activePid); return; }
      const why = pl.playedThisTurn ? (pl.hugeLock ? TX('ui.bloom2-why-huge')   : 'One play per turn. Press Pass turn to fight.')
        : (d && (d.cost||0) > (pl.lumber||0)) ? `${d.name}: need ${d.cost - (pl.lumber||0)} more 🪵 Lumber. Drop a card on the Graveyard for +1.`
        : eqIsHazardDef(d) ? TX('toast.eq-hz-no') : d ? (isSlotMatch(m) && !m.engine.legalSlots(pl, hc.defId).length ? TX('ui.fh1-row-full') : unplayableReason(pl, d)) : null;
      if(why && Date.now() - (m._denyToastAt||0) > 2500){ m._denyToastAt = Date.now(); battleToast(why, 'warn'); }
    }catch(e){}
    return;
  }
  const isFieldPlay = events.some(ev=> ev.type==='fieldSet');
  { const gv = events.find(ev=> ev.type==='fieldSet' || ev.type==='spell'); if(gv && activePid === viewerHandPid(m)) fightSafe(()=> ui16PitchToGrave(m, handTileEl, {defId: gv.defId, gains: [], at: dropPoint && capturedHandOrigin ? {x: capturedHandOrigin.x, y: capturedHandOrigin.y} : null}), 'graveFlight'); }
  if(activePid === localPid(m)) try{ const pe = events.find(ev=> (ev.type==='play' && !ev.leader) || ev.type==='evolve'  ); if(pe) carryCardLook(m, uid, pe.uid, pe.defId); }catch(e){}
  if(!isFieldPlay && m.players[activePid] && m.players[activePid].playedThisTurn){ m._needsCommit = true; m._needsCommitAt = performance.now(); }
  fightSafe(()=> SoundKit.play());
  if(m.selectedUid===uid) m.selectedUid = null;
  let playEv = null;
  try{
  playEv = events.find(ev=>ev.type==='play');
  if(capturedHandOrigin && playEv) pendingEntranceOrigins.set(String(playEv.uid), capturedHandOrigin);
  fightSafe(()=> ui14NoteArrivalSpawns(events), 'ui14NoteArrivalSpawns');
  let pIdx = events.findIndex(ev=> ev.type==='pounce' || ev.type==='ambush');
  if(pIdx < 0 && events.some(ev=> ev.type==='death')) pIdx = events.findIndex(ev=> ev.type==='hit' || ev.type==='hitHQ' || ev.type==='evaded' || ev.type==='death' || ev.type==='statusFx');
  { const c = av1CineArrivalIdx(events, m); if(c >= 0 && (pIdx < 0 || c < pIdx)) pIdx = c; }
  if(pIdx >= 0 && m.mode!=='pc' && m.mode!=='liveRanked' && !events.some(ev=> ev.type==='fieldSet')){
    const keep = new Set(['play', 'lumber', 'pitch', 'draw', 'discard', 'converge']);
    const later = events.slice(pIdx).filter(ev=> !keep.has(ev.type));
    events.filter(ev=> !later.includes(ev)).forEach(ev=> fightSafe(()=>{ pushLog(ev); renderVfxForEvent(ev); }, 'play event ' + ev.type));
    m.playerArrivalEvents = (m.playerArrivalEvents || []).concat(later);
    fightSafe(()=> holdArrivalDead(m, prePos, later, events)  , 'holdArrivalDead');
  } else
  events.forEach(ev=> fightSafe(()=>{ pushLog(ev); renderVfxForEvent(ev); }, 'play event ' + ev.type));
  }catch(e){ try{ console.error('[fight] play presentation failed', e); }catch(_){} }
  if(isFieldPlay){ fightSafe(renderBoard); fightSafe(renderHand); fightSafe(updateControlsDisabled); fightSafe(renderHUD); fightSafe(renderMatchUI); return; }
  { const pe = events.find(ev=> ev.type === 'play'), pl = m.players[activePid]; if(pe && bloom2IsTiny(pe.defId) && pl && (!pl.playedThisTurn || bloom2TinyLeft(m, pl)) && m.mode !== 'liveRanked'){
    m._needsCommit = false; fightSafe(renderBoard); fightSafe(renderHand); fightSafe(updateControlsDisabled); fightSafe(renderHUD); fightSafe(renderMatchUI); return; } }
  await afterPlayerAction(activePid);
  if(playEv) fightSafe(()=> maybeEmote(playEv.uid, 'summon'));
  if(playEv) fightSafe(()=> maybeSpeak(playEv.uid, 'onSummon'));
}
function editorPitchYieldOf(c){
  if(c && c.pitchYield && PITCH_RESOURCE_META[c.pitchYield.resource]){
    return {resource:c.pitchYield.resource, amount:Math.max(0, Number(c.pitchYield.amount)||0)};
  }
  return {resource:'lumber', amount:1};
}
function nodeBestRankS(mapId, nodeKey){ try{ return rankAtLeast(loadConquestProgress().ranks[conquestNodeId(mapId, nodeKey)], 'S'); }catch(e){ return false; } }
function runSweep(mapId, nodeKey, count){
  const f = findConquestNode(mapId, nodeKey); if(!f) return null; const node = f.node, map = f.map || CONQUEST_MAPS.find(x=> x.id === mapId);
  const cost = nodeEnergyCost(map, node) || 1; let wins = 0, played = 0, gold = 0, dust = 0, blossoms = 0, keys = 0;
  const tier = nodeRewardTier(node, map), dg = isDailyDungeonMap(map);
  for(let i = 0; i < count; i++){ if(dg && dungeonTicketsLeft() <= 0) break; if(!spendEnergy(cost)) break; if(dg){ dungeonStakeKey(mapId); keys++; } played++;
    const r = simulateSkirmishVsDeckSeeded(node, myDeckCounts, myCastleDef(), Math.floor(Math.random()*1e9));
    if(r.win){ wins++; const rank = r.castleLeft >= 0.9 ? 'S' : r.castleLeft >= 0.7 ? 'A' : r.castleLeft >= 0.5 ? 'B' : 'C'; const bm = tier && tier.dungeonPay ? 1 : (RANK_MULT[rank] || 1);
      if(tier){ gold += Math.round((tier.repeat.gold||0) * bm); dust += Math.round((tier.repeat.dust||0) * bm); blossoms += tier.repeat.blossoms || 0; }
      if(!dg) try{ blossoms += blossomsOpen() ? blossomWinPay(mapId, node) : 0; }catch(e){}
      try{ bumpQuestCounter('conquestWins', 1); bumpQuestCounter('wins', 1); bumpQuestCounter('energyConquest', cost); }catch(e){} } }
  if(gold > 0) grantCurrency('gold', gold); if(dust > 0) grantCurrency('dust', dust); if(blossoms > 0) grantCurrency('blossoms', blossoms);
  if(keys){ try{ refreshTopbarDungeonKey(currentTab); }catch(e){} }
  return {played, wins, gold, dust, blossoms, keys};
}
function showSweepResults(r, mapId, nodeKey){
  if(!r) return;
  document.querySelectorAll('.sweep-results').forEach(e=> e.remove());
  const f = findConquestNode(mapId, nodeKey), node = f && f.node, label = (()=>{ try{ return conquestNodeLabel(mapId, nodeKey); }catch(e){ return node ? node.name : ''; } })();
  const pill = (k, n)=>{ const meta = CURRENCY_META[k] || {}; return `<span class="hud-pill cur-pill rw-cur" data-cur="${k}">${meta.glyph||''} ${rewardCountSpan(n)}<span class="cur-label">${escapeHtml(meta.label||k)}</span></span>`; };
  const pills = (r.gold > 0 ? pill('gold', r.gold) : '') + (r.dust > 0 ? pill('dust', r.dust) : '');
  const ov = document.createElement('div'); ov.className = 'sweep-results'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Auto-sweep results');
  ov.innerHTML = `<div class="sr-card ${r.wins ? 'is-win' : 'is-loss'}">
    <div class="sr-ico" aria-hidden="true">🧹</div>
    <h2 class="sr-title">${r.wins ? 'Swept!' : 'No wins this time'}</h2>
    <div class="sr-sub">${node ? `${escapeHtml(node.icon || '')} ${escapeHtml(label || node.name)}` : escapeHtml(label || '')}</div>
    <div class="sr-tally"><b>${r.wins}</b><span>/ ${r.played} won</span></div>
    ${r.keys ? `<p class="panel-sub sr-keys">${escapeHtml(TX('results.sweep-keys-used', {n: r.keys, left: dungeonTicketsLeft()}))}</p>` : ''  }
    ${pills ? `<div class="rw-sec rw-cheer winloss-conquest-rewards sr-rewards"><div class="rw-head">${escapeHtml(TX('results.rewards'))}</div><div class="rw-row rw-cur-row">${pills}</div></div>` : `<p class="panel-sub">${r.played ? 'A loss pays nothing.' : r.keys === 0 && dungeonTicketsLeft() <= 0 && isDailyDungeonMap(CONQUEST_MAPS.find(x=> x.id === mapId)) ? escapeHtml(dungeonNoKeysText()) : 'Not enough Energy for a run.'}</p>`}
    <button type="button" class="btn primary big sr-ok">${r.wins ? 'Collect' : 'OK'}</button></div>`;
  document.body.appendChild(ov);
  const close = ()=>{ if(hasGsap() && !reducedMotion()) gsap.to(ov, {opacity:0, duration:.18, onComplete:()=> ov.remove()}); else ov.remove(); };
  ov.querySelector('.sr-ok').onclick = close; ov.addEventListener('pointerdown', e=>{ if(e.target === ov) close(); });
  setTimeout(()=>{ try{ ov.querySelector('.sr-ok').focus(); }catch(e){} }, 60);
  try{ if(r.wins) (SoundKit.gold && SoundKit.gold()); }catch(e){}
  if(hasGsap() && !reducedMotion()){
    const card = ov.querySelector('.sr-card'); gsap.fromTo(card, {scale:.8, opacity:0, y:14}, {scale:1, opacity:1, y:0, duration:.42, ease:'back.out(2.2)'});
    ov.querySelectorAll('.reward-count').forEach((el, i)=>{ const t = parseInt(el.dataset.target, 10) || 0, c = {n:0}; el.textContent = '+0';
      gsap.to(c, {n:t, duration:Math.min(1.8, .8 + Math.log10(t + 1)*.4), delay:.45 + i*.18, ease:'power2.out', onUpdate:()=>{ el.textContent = '+' + Math.round(c.n); }, onComplete:()=>{ el.textContent = '+' + t; el.classList.add('is-counted'); }}); });
  }
}
function setIdleSweepTarget(mapId, nodeKey){ try{ localStorage.setItem(IDLE_SWEEP_KEY, JSON.stringify(mapId ? {mapId, nodeKey} : null)); }catch(e){} }
function dbgJ(kind, data){ try{
  if(!dbgOn()) return; const m = typeof matchState !== 'undefined' ? matchState : null;
  if(m && m.players && !m.fxLib && !m.testKit) dbgStart(m); if(!dbgCur) return;
  const e = [Date.now() - dbgCur.t0, kind, m ? m.round || 0 : 0, dbgPhase(m)]; if(data !== undefined) e.push(data);
  dbgCur.log.push(e); if(dbgCur.log.length > 4000) dbgCur.log.splice(100, 1000);
  if(!dbgSaveT) dbgSaveT = setTimeout(dbgSave, 1500);
}catch(e){} }
function zonePeekMiniHTML(defId, n){
  const d = getCardDefs()[defId] || {id: defId, name: defId, icon:'🃏'};
  return cardChipHTML(Object.assign({}, d, {id: defId}), {n, extraClass:'gpk-mini'});
}
function ribShieldBreakVfx(rib, track, k, atFrac){
  const col = ARMOUR_LAYER_COLOURS[Math.min(ARMOUR_LAYER_COLOURS.length - 1, k)], x = Math.max(4, Math.min(96, atFrac * 100));
  const v = document.createElement('span'); v.className = 'bf-sh-break'; v.setAttribute('aria-hidden', 'true'); v.style.left = x.toFixed(1) + '%'; v.style.setProperty('--sh-a', col[0]); v.style.setProperty('--sh-b', col[1]);
  const dir = rib.classList.contains('bf-hp-mine') ? -1 : 1;
  v.innerHTML = Array.from({length: 9}, (_, i)=> `<i class="bsb-shard" style="--dx:${Math.round((Math.random() * 2 - 1) * 34)}px; --dy:${dir * -Math.round(10 + Math.random() * 26)}px; --rot:${Math.round(Math.random() * 360)}deg; --s:${(.6 + Math.random() * .7).toFixed(2)}"></i>`).join('');
  rib.appendChild(v);
  if(v.animate){
    v.querySelectorAll('.bsb-shard').forEach(sh=> sh.animate([{opacity:1, transform:'translate(-50%,-50%) scale(var(--s)) rotate(0)'}, {opacity:0, transform:'translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(0) rotate(var(--rot))'}], {duration:520 + Math.random() * 220, easing:'cubic-bezier(.2,.7,.4,1)', fill:'forwards'}));
  }
  setTimeout(()=> v.remove(), 900);
}
function ui31ShellPop(el){
  if(!el || ui27Away() || (typeof fxLevel === 'function' && fxLevel() === 'none')) return null;
  try{ el.querySelectorAll(':scope > .ui31-shell-pop').forEach(x=> x.remove()); }catch(e){}
  const s = document.createElement('div'); s.className = 'ui31-shell-pop'; s.setAttribute('aria-hidden', 'true');
  s.innerHTML = typeof EmojiStyle !== 'undefined' && EmojiStyle ? EmojiStyle.html('🐢') : '🐢';
  el.appendChild(s); setTimeout(()=>{ try{ s.remove(); }catch(e){} }, 1100); return s;
}
function ui31FrostRefresh(el){
  if(!el || ui27Away() || (typeof fxLevel === 'function' && fxLevel() === 'none')) return;
  el.classList.remove('frost-in', 'frost-refresh'); void el.offsetWidth; el.classList.add('frost-refresh');
  clearTimeout(el._ui31FrostR); el._ui31FrostR = setTimeout(()=> el.classList.remove("frost-refresh"), 1050);
}
function pl1PoisonLethal(c){ return !!(c && c.hp > 0 && (c.poison|0) > 0 && (c.poison|0) >= c.hp); }
function playReadyFlourish(uid){
  const el = boardCardEl(uid); if(!el) return;
  const badge = el.querySelector('.waitbadge'); if(!badge) return;
  const numEl = badge.querySelector('.wait-num');
  if(numEl) numEl.textContent = '0';
  badge.classList.add('ready-flourish');
  setTimeout(()=> badge.remove(), 660);
}
function burnAwayVfx(el, ms){
  if(!el || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return false;
  el.style.setProperty('--burn-ms', ms + 'ms');
  el.style.setProperty('--burn-mask', BURN_MASKS.mask);
  el.style.setProperty('--burn-glow', BURN_MASKS.glow);
  const glow = document.createElement('span'); glow.className = 'burn-glow'; glow.setAttribute('aria-hidden', 'true');
  for(let i = 0; i < 6; i++){
    const f = 0.15 + i*0.12, e = document.createElement('i');
    e.style.left = (8 + ((i*37)%84) + Math.random()*6) + '%'; e.style.bottom = Math.max(2, (1.2*f - 0.1)*100) + '%';
    e.style.animationDelay = Math.round(ms*f) + 'ms'; glow.appendChild(e);
  }
  el.appendChild(glow);
  el.classList.add('burning');
  return true;
}
async function resolveRoundCore(opts){
  const m = matchState; if(!m||m.over||m.resolving||m._coachWait) return;
  m._rrCombatDone = false;
  const retry = (m._rrFails||0) > 0;
  if(!retry) await waitForBlockingCoach(m);
  if(m.forcedWinner == null && !retry) await waitForMatchFx(m);
  if(matchState !== m || m.over || m.resolving) return;
  m.resolving = true; document.documentElement.classList.add('bw-resolving'); syncFightTimeScale(m); updateControlsDisabled();
  const gen = m._rrGen = (m._rrGen || 0) + 1; m._rrRound0 = m.round; m._rrBeat = performance.now();
  dbgJ('phase', 'fight');
  fightSafe(()=> ui14SyncFumes(m), 'ui14SyncFumes');
  const events = [];
  m.displayHqHp = {A: m.players[1].hq.hp, B: m.players[2].hq.hp};
  m.displayHqShield = {A: m.players[1].hq.shield||0, B: m.players[2].hq.shield||0};
  m.replayCards = {};
  m.replayRows = {
    1: {left: m.players[1].row.left.map(c=>c.uid), center: m.players[1].row.center.map(c=>c.uid), right: m.players[1].row.right.map(c=>c.uid)},
    2: {left: m.players[2].row.left.map(c=>c.uid), center: m.players[2].row.center.map(c=>c.uid), right: m.players[2].row.right.map(c=>c.uid)},
  };
  [1,2].forEach(pid=>{
    ['left','center','right'].forEach(side=>{
      m.players[pid].row[side].forEach(c=>{
        m.replayCards[c.uid] = {slot:c.slot, gladiatorLeader:!!c.gladiatorLeader, isLeader:!!c.isLeader  , atk:c.atk, rallyBonus:c.rallyBonus||0, worshipBonus:c.worshipBonus||0, phaseAtk:c.phaseAtk||0, ...pl1AuraSnap(c)  , shellUntil:c.shellUntil, shellArmor:c.shellArmor||0, armorLoss:c.armorLoss||0, tempered:c.tempered||0, magicArmorLoss:c.magicArmorLoss||0  , readyDone:!!c.readyDone, devoured:!!c.devoured, carnageSeen:c.carnageSeen||0  , bloomDeath:!!c.bloomDeath  , momentumKills:c.momentumKills||0  , tempHp:c.tempHp||0, shield:c.shield||0, thornsBonus:c.thornsBonus||0, inspired:c.inspired||0, dauntN:c.dauntN||0  , daunts:(c.daunts||[]).map(x=> ({n:x.n}))  , hp:c.hp, maxHp:c.maxHp, poison:c.poison||0, bleed:c.bleed||0, scar:c.scar||0, stunned:!!c.stunned, defId:c.defId, wait:c.wait||0, chained:!!c.chained, chains:c.chains||0  , frozen:c.frozen||0, permafrost:c.permafrost||0  , asleep:c.asleep||0, paralyzed:c.paralyzed||0, blind:c.blind||0, smoke:c.smoke||0, tipsy:c.tipsy||0, confused:c.confused||0, shocked:c.shocked||0, corrode:c.corrode||0, exposed:c.exposed||0, creativity:c.creativity||0, prayerTokens:c.prayerTokens||0, staggered:c.staggered||0, bound:c.bound||0, webbed:c.webbed||0, pinDown:c.pinDown||0  , lassoed:c.lassoed||0, cowering:!!c.cowering  , brittle:c.brittle||0  , hardened:c.hardened||0, emboldened:c.emboldened||0  , exploit:c.exploit||0, sk1Atk:c.sk1Atk||0, vulnerable:c.vulnerable||0, feeble:c.feeble||0  , ffCounters:c.ffCounters||0  , inspTokens:c.inspTokens||0, pounceSpent:!!c.pounceSpent, helmetGone:!!c.helmetGone      , _hasteQuick:!!c._hasteQuick  , ...sk3Snap(c)  , toxin:c.toxin||0, gpoison:c.gpoison||0  , en5On:c._en5On||''  , ctxOn:c._ctxOn||''  , hibernating:!!c.hibernating  , invisible:c.invisible||0, invincible:c.invincible||0, irradiation:c.irradiation||0, inBloom:!!c.inBloom, bloomed:!!c.bloomed, bloomCopy:!!c.bloomCopy  , packChain:c.packChain||0, packChainBonus:c.packChainBonus||0, revivedOnce:!!c.revivedOnce, rememberSpent:!!c.rememberSpent, water:c.water||0, burn:c.burn||0  , crowned:!!c.crowned, transformed:!!c.transformed  , ...eq2Snap(c)  };
      });
    });
  });
  [1,2].forEach(pid=> ['left','center','right'].forEach(side=> m.players[pid].row[side].forEach(c=>{ const rc = m.replayCards[c.uid]; if(rc){ rc.sk2Berries = c.sk2Berries||0; rc.sk2Scavenge = c.sk2Scavenge||0; rc.sk2Salvage = c.sk2Salvage||0; } })));
  m.replayReserve = null; m._replayResUids = [];
  if(reserveRowsOf(m)){ m.replayReserve = {};
    [1, 2].forEach(pid=>{ const pl = m.players[pid]; m.replayReserve[pid] = (pl.reserve || []).map(rw=>{ const o = {};
      Object.keys(rw).forEach(sl=>{ const c = rw[sl]; if(!c) return; o[sl] = c.uid; m.replayCards[c.uid] = Object.assign({}, c, {slot:Number(sl), reserveCard:c}); m._replayResUids.push(c.uid); }); return o; }); }); }
  if(m.engine.setSuddenDeath) m.engine.setSuddenDeath(m.round >= SUDDEN_DEATH_ROUND && !(m.raidRoundCap && m.raidRoundCap <= SUDDEN_DEATH_ROUND) && !m.coop  , m.round >= SUDDEN_DEATH_CASTLE_ROUND ? 2 : 1);
  setupEnemyBehaviour(m);
  const eng19HandPid = viewerHandPid(m), eng19Before = new Set(((m.players[eng19HandPid] || {}).hand || []).map(h=> h.uid));
  m._coinRound = m.engine.coinHolder ? m.engine.coinHolder() : null;
  let over = (m.forcedWinner!=null) ? true : (opts && opts.run) ? !!opts.run(events) : m.engine.resolveCombat(m.players, m.sideOf, m.stats, events, firstPidOf(m));
  if(over && m.mode === 'rogue') expeditionDecideNow(m);
  m._eng19HandHold = new Set(((m.players[eng19HandPid] || {}).hand || []).map(h=> h.uid).filter(u=> !eng19Before.has(u)));
  m._rrCombatDone = true; m._needsCommit = false; m._rrFails = 0;
  if(QUEST_COUNTING_MODES.has(m.mode)) bumpQuestCounter('unitsDefeated', events.filter(ev=> ev.type==='death' && ev.side==='B').length);
  fightSafe(()=> loot1Roll(m, events), 'loot1Roll');
  if(QUEST_COUNTING_MODES.has(m.mode) && events.some(ev=> ev.type==='hatch' && ev.side==='A' && ev.fromDefId==='egg-red-dragon')) steamUnlock('RED_DRAGON_HATCHED');
  if(m.mode !== 'sandbox') (m._csEv || (m._csEv = [])).push(events);
  const mainEvents = settleDeathsEarly(groupForkLines(events.filter(ev=> ev.type!=='waitTick' && ev.type!=='ready' && ev.type!=='hatch' && !emptyHealEvent(ev))));
  anim2MarkMultiStrike(mainEvents);
  clearArrivalHold(m);
  const waitEvents = events.filter(ev=> ev.type==='waitTick' || ev.type==='ready' || ev.type==='hatch');
  if(events.some(ev=> ev.type==='hit' || ev.type==='hitHQ')) await showFightSign();
  const removeUidFromReplayRow = (side, uid)=>{
    const rr = m.replayRows[side==='A'?1:2];
    ['left','center','right'].forEach(lane=>{
      const idx = rr[lane].indexOf(uid);
      if(idx!==-1) rr[lane].splice(idx,1);
    });
  };
  let lastVfxKind = null;
  battlefieldCameraFollowedThisRound = false;
  m._cl = null;
  m.movedUids = new Set();
  m._replayEvents = mainEvents;
  for(let evIdx=0; evIdx<mainEvents.length; evIdx++){
    const ev = mainEvents[evIdx];
    if(m._rrGen !== gen) return; m._rrBeat = performance.now();
    m._replayIdx = evIdx;
    if(ev.type==='triggerFired' && ev.hook==='onKill' && !ev._early && killMarks.has(String(ev.uid))){ await Promise.race([launchKillMark(ev.uid), sleep(600)]); if(matchState !== m) return; }
    if(ev._early){ lastVfxKind = vfxKindOf(ev); continue; }
    if(ev.type==='hit' || ev.type==='hitHQ'){ panCameraToShowUid(ev.attUid); if(ev.attUid!=null) m.movedUids.add(String(ev.attUid)); }
    if((ev.type==='hit' && ev.targetUid!=null && unmaskChangeling(m, ev.targetUid)) || (ev.type==='hit' && ev.attUid!=null && unmaskChangeling(m, ev.attUid))){
      const who = ev.type==='hit' && m.unmasked.has(String(ev.targetUid)) ? ev.targetUid : ev.attUid;
      setTimeout(()=>{ try{ if(matchState===m) renderBoard({}); const el = boardCardEl(who); if(el){ floatText(el, '🎭 Changeling!', 'ft-reveal'); el.classList.add('changeling-unmask'); setTimeout(()=> el.classList.remove('changeling-unmask'), 900); } }catch(e){} }, 380);
    }
    if(!m.lastHurtBy) m.lastHurtBy = {};
    if(ev.type==='hit' && ev.targetUid!=null) m.lastHurtBy[ev.targetUid] = ev.dmgType || ((getCardDefs()[ev.attDefId]||{}).dmgType) || 'physical';
    else if(ev.type==='poisonTick') m.lastHurtBy[ev.uid] = 'poison';
    else if(ev.type==='bleedTick') m.lastHurtBy[ev.uid] = 'bleed';
    if(ev.type==='death' && ev.uid!=null && m._pendingImpacts && m._pendingImpacts[String(ev.uid)]){
      const pr = m._pendingImpacts[String(ev.uid)]; delete m._pendingImpacts[String(ev.uid)];
      if(!pr.landed){ await Promise.race([pr, sleep(1600)]); await sleep(Math.max(60, Math.round(220 / ((matchState && matchState.speedMult) || 1)))); }
      if(matchState !== m) return;
    }
    if(cleaveIsSide(ev) && !(m._cl && String(m._cl.att)===String(ev.attUid) && evIdx <= m._cl.ri)){
      const pl = cleavePlan(mainEvents, evIdx);
      if(pl){ const slots = cleaveSlots(ev, mainEvents[pl.mi], pl.ri >= 0 ? mainEvents[pl.ri] : null);
        if(slots){ m._cl = {att:ev.attUid, t0:performance.now(), mi:pl.mi, ri:pl.ri, slots, step:Math.max(18, Math.round(200 / ((matchState && matchState.speedMult) || 1)))}; ev._cleave = 'L'; ev._cleaveSlots = slots; ev._cleaveSlot = slots[0]; } }
    } else if(m._cl && (evIdx === m._cl.mi || evIdx === m._cl.ri)){
      const k = evIdx === m._cl.mi ? 1 : 2; ev._cleave = k === 1 ? 'M' : 'R'; ev._cleaveSlot = m._cl.slots[k];
      const wait = m._cl.t0 + k*m._cl.step - performance.now(); if(wait > 0) await sleep(wait);
      if(matchState !== m) return;
    }
    if(av1CineOf(ev)){ const a = av1CinePlay(ev, m); if(a.on){ await a.climax; if(matchState !== m || m._rrGen !== gen) return; } }
    if(ev.type==='death' && m.loot1) fightSafe(()=> loot1Spawn(m, ev.uid, boardCardEl(ev.uid), true), 'loot1Spawn');
    pushLog(ev); renderVfxForEvent(ev);
    if(ev._cleave === 'L' || (ev._cleave === 'M' && m._cl && m._cl.ri >= 0)){   }
    else { const nx = mainEvents[evIdx+1]; const rapid = nx && nx.sweep && (nx.type==='hit' || nx.type==='evaded') && nx.attUid === ev.attUid && (ev.type==='hit' || ev.type==='evaded');
      const forkNext = !!(nx && ev.forkSwing != null && nx.forkSwing === ev.forkSwing && FORK_LINE_TYPES.has(nx.type));
      if(forkNext){ await sleep(Math.max(16, Math.round(30 / ((matchState && matchState.speedMult) || 1)))); } else {
      const killNow = !rapid && !ev._cleave && ev.type==='hit' && ev.targetUid!=null && lethalDeathFollows(mainEvents, evIdx);
      const pi = killNow && m._pendingImpacts && m._pendingImpacts[String(ev.targetUid)];
      const stag = !pi && m.raidFull ? raidStaggerNext(ev, nx, over) : 0;
      if(pi){ if(!pi.landed) await Promise.race([pi, sleep(1600)]); await sleep(Math.max(16, Math.round(40 / ((matchState && matchState.speedMult) || 1)))); }
      else if(stag) await sleep(stag);
      else if(m.raidFull && raidStrikeEv(ev) && nx && nx.type==='death' && m._pendingImpacts && m._pendingImpacts[String(nx.uid)]){
        const rpi = m._pendingImpacts[String(nx.uid)]; if(!rpi.landed) await Promise.race([rpi, sleep(1600)]); await sleep(Math.max(16, Math.round(40 / raidSpeedOf()))); }
      else if(m.raidFull && raidStrikeEv(ev)) await sleep(raidStrikeBeatMs());
      else if(m.raidFull && ev.type==='death') await sleep(raidDeathBeatMs());
      else if(m.coop && !rapid) await sleep(dungeon1GapMs(ev, nx, delayForEvent(ev, lastVfxKind), m.speedMult || 1, raidLowFx()));
      else await sleep(rapid ? Math.max(18, Math.round(300 / ((matchState && matchState.speedMult) || 1))) : delayForEvent(ev, lastVfxKind)); } }
    if(ev._cleave === 'R' || (ev._cleave === 'M' && m._cl && m._cl.ri < 0)) m._cl = null;
    lastVfxKind = vfxKindOf(ev);
    if(over && (ev.type==='hitHQ' || (ev.type==='fieldTick' && ev.field==='volleyCastle')) && m.displayHqHp && (m.displayHqHp.A<=0 || m.displayHqHp.B<=0)){
      await cd1FinaleHold(m);
      const rest = mainEvents.slice(evIdx+1); rest.forEach(e=> pushLog(e));
      const lateDeaths = rest.filter(e=> e.type==='death' && !e.revives && e.uid!=null && boardCardEl(e.uid));
      if(lateDeaths.length){
        lateDeaths.forEach(e=>{ fightSafe(()=> loot1Spawn(m, e.uid, boardCardEl(e.uid), true), 'loot1Spawn'); try{ renderVfxForEvent(e); }catch(_){} });
        await sleep(Math.round(650 / Math.max(1, m.speedMult||1)));
        lateDeaths.forEach(e=>{ fightSafe(()=> loot1Spawn(m, e.uid, boardCardEl(e.uid)), 'loot1Spawn'); removeUidFromReplayRow(e.side, e.uid); });
      }
      break;
    }
    if(ev.type==='death' && !ev.revives){
      const dyingEl = boardCardEl(ev.uid);
      if(dyingEl){
        const r = dyingEl.getBoundingClientRect();
        lastDeathOrigin = {x:r.left+r.width/2, y:r.top+r.height/2};
        fightSafe(()=> loot1Spawn(m, ev.uid, dyingEl), 'loot1Spawn');
      }
      removeUidFromReplayRow(ev.side, ev.uid);
      if(m.replayReserve) raidReplayReserveDrop(m, ev.side, ev.uid);
      renderBoard({collapseLandingUids:[]});
    } else if(ev.type==='collapseIn'){
      const rr = m.replayRows[ev.side==='A'?1:2];
      const idx = rr[ev.fromSide].indexOf(ev.uid);
      if(idx!==-1) rr[ev.fromSide].splice(idx,1);
      rr.center.push(ev.uid);
      renderBoard({collapseLandingUids:[ev.uid]});
    } else if(ev.type==='spawn' && ev.cause==='shieldCall'){
      const pid = ev.side==='A'?1:2, rr = m.replayRows[pid], u = ev.uids && ev.uids[0];
      if(rr && u!=null){
        let lane = ev.lane, idx = rr[lane] ? rr[lane].indexOf(ev.nearUid) : -1;
        if(idx===-1){ for(const ln of ['left','center','right']){ const k = rr[ln].indexOf(ev.nearUid); if(k!==-1){ lane = ln; idx = k; break; } } }
        if(idx!==-1){
          rr[lane].splice(idx, 1, u);
          if(ev.toLane===lane) rr[lane].splice(idx + 1, 0, ev.nearUid);
          else if(ev.toLane==='left' && lane==='center') rr.left.unshift(ev.nearUid);
          else rr[ev.toLane].push(ev.nearUid);
          if(m.replayCards[ev.nearUid] && ev.toSlot!=null) m.replayCards[ev.nearUid].slot = ev.toSlot;
        }
        if(!m.replayCards[u]){
          const liveCard = ['left','center','right'].map(ln=> (m.players[pid].row[ln]||[]).find(c=>c.uid===u)).find(Boolean);
          if(liveCard) m.replayCards[u] = {slot: ev.fromSlot!=null ? ev.fromSlot : liveCard.slot, atk:liveCard.atk, rallyBonus:0, worshipBonus:0, phaseAtk:0, hp:liveCard.hp, maxHp:liveCard.maxHp, poison:0, bleed:0, scar:0, stunned:false, defId:liveCard.defId, wait:0, chained:false, frozen:0, asleep:0, paralyzed:0, blind:0, shocked:0, corrode:0, staggered:0, ...replayGuardSnap(liveCard)};
        }
        const originEl = ev.dogUid!=null ? boardCardEl(ev.dogUid) : null;
        if(originEl){ const r = originEl.getBoundingClientRect(); pendingEntranceOrigins.set(String(u), {x:r.left + r.width/2, y:r.top + r.height/2, rotate:0, kind:'spawn'}); }
        renderBoard({attackSpawnLandingUids:[u]});
      }
    } else if(ev.type==='spawn' && (ev.cause==='onAttackedSpawn' || ev.cause==='onDeathSpawn' || ev.cause==='triggerSpawn')){
      try{ noteShinySpawn(matchState, ev); }catch(e){}
      const pid = ev.side==='A'?1:2;
      const rr = m.replayRows[pid];
      let placements = ev.placements || (ev.uids ? ev.uids.map(u=>({uid:u, lane:ev.lane, row:ev.row, slot:ev.slot})) : []);
      const rowPl = placements.filter(p=> p && p.lane == null && p.row != null);
      if(rowPl.length){
        const nearEl = ev.nearUid != null ? boardCardEl(ev.nearUid) : null, nr = nearEl && nearEl.getBoundingClientRect();
        const from = nr && nr.width ? {x: nr.left + nr.width/2, y: nr.top + nr.height/2, rotate: Math.random()*16-8} : (ev.cause === 'onDeathSpawn' && lastDeathOrigin ? Object.assign({rotate: 0}, lastDeathOrigin) : null);
        if(ev.cause === 'onDeathSpawn') lastDeathOrigin = null;
        rowPl.forEach(p=>{ try{ raidReplayReserveSpawn(m, pid, p, ev, from); }catch(e){} });
        rowPl.forEach(p=> pendingEntranceOrigins.delete(String(p.uid)));
        await sleep(spawnEntranceSettleMs(rowPl.length, m.speedMult));
        if(matchState !== m) return;
      }
      placements = placements.filter(p=> p && rr && p.lane != null && rr[p.lane]);
      if(placements.length){
        placements.forEach(({uid:u, lane}, i)=>{
          let at = rr[lane].length;
          if(ev.nearUid!=null){
            const nearIdx = rr[lane].indexOf(ev.nearUid);
            if(nearIdx!==-1) at = nearIdx + 1 + i;
          }
          rr[lane].splice(at, 0, u);
          if(!m.replayCards[u] && !['left','center','right'].some(ln=> (m.players[pid].row[ln]||[]).some(c=> c.uid===u))){
            const sd = getCardDefs()[ev.defId] || {}, near = ev.nearUid!=null ? m.replayCards[ev.nearUid] : null;
            if(sd.id || ev.defId) m.replayCards[u] = {slot: near && near.slot!=null ? near.slot + (near.slot < 0 ? -1 : 1) * (i + 1) : null, atk:sd.attack||0, rallyBonus:0, worshipBonus:0, phaseAtk:0, hp:sd.health||1, maxHp:sd.health||1, poison:0, bleed:0, scar:0, stunned:false, defId:ev.defId, wait:sd.wait||0, chained:false, frozen:0, asleep:0, paralyzed:0, blind:0, tipsy:0, confused:0, shocked:0, corrode:0, staggered:0, shield: ((sd.effects||{}).shield ? (+(sd.effects||{}).shield || 1) : 0)};
          }
          if(!m.replayCards[u]){
            const liveCard = (m.players[pid].row[lane]||[]).find(c=>c.uid===u);
            if(liveCard) m.replayCards[u] = {slot:liveCard.slot, atk:liveCard.atk, rallyBonus:liveCard.rallyBonus||0, worshipBonus:liveCard.worshipBonus||0, phaseAtk:liveCard.phaseAtk||0, ...pl1AuraSnap(liveCard)  , hp:liveCard.hp, maxHp:liveCard.maxHp, poison:liveCard.poison||0, bleed:liveCard.bleed||0, scar:liveCard.scar||0, stunned:!!liveCard.stunned, defId:liveCard.defId, wait:liveCard.wait||0, chained:!!liveCard.chained, frozen:liveCard.frozen||0, asleep:liveCard.asleep||0, paralyzed:liveCard.paralyzed||0, blind:liveCard.blind||0, tipsy:liveCard.tipsy||0, confused:liveCard.confused||0, shocked:liveCard.shocked||0, corrode:liveCard.corrode||0, staggered:liveCard.staggered||0, ...replayGuardSnap(liveCard)};
          }
        });
        const spawnUids = (ev.cause==='onAttackedSpawn' || ev.cause==='triggerSpawn') ? placements.map(p=>p.uid) : [];
        if(musterFromHand(ev)){   }
        else if((ev.cause==='onAttackedSpawn' || ev.cause==='triggerSpawn') && ev.nearUid!=null){
          const originEl = boardCardEl(ev.nearUid);
          if(originEl){
            const r = originEl.getBoundingClientRect();
            const cx = r.left + r.width/2, cy = r.top + r.height/2;
            placements.map(p=>p.uid).forEach(u=> pendingEntranceOrigins.set(String(u), {x:cx, y:cy, rotate: Math.random()*16-8, kind: ev.kind === 'bulwark' ? 'rise' : 'spawn'  }));
          }
        } else if(ev.cause==='onDeathSpawn' && lastDeathOrigin){
          const {x:cx, y:cy} = lastDeathOrigin;
          placements.map(p=>p.uid).forEach(u=> pendingEntranceOrigins.set(String(u), {x:cx, y:cy, rotate: Math.random()*16-8, kind:'spawn'}));
          lastDeathOrigin = null;
        }
        noteSpawnOrigins([ev]);
        renderBoard({collapseLandingUids:[], attackSpawnLandingUids: spawnUids});
        await sleep(spawnEntranceSettleMs(placements.length, m.speedMult));
      }
    }
  }
  m._replayEvents = null;
  if(battlefieldCameraFollowedThisRound) recenterBattlefieldPan(0);
  if(!over && matchState === m) await roundEndSettle(m);
  if(matchState !== m) return;
  if(waitEvents.length && !over){
    const laneOfUid = (pid, uid)=>{
      const rr = m.replayRows && m.replayRows[pid];
      if(rr) for(const lane of ['left','center','right']) if(rr[lane].includes(uid)) return lane;
      return 'center';
    };
    const LANE_RANK = {left:0, center:1, right:2};
    const sortedWaitEvents = waitEvents.slice().sort((a,b)=>{
      const sideRank = (ev)=> ev.side==='B' ? 0 : 1;
      if(sideRank(a)!==sideRank(b)) return sideRank(a)-sideRank(b);
      const pidOf = (ev)=> ev.side==='A' ? 1 : 2;
      const laneRank = (ev)=> LANE_RANK[laneOfUid(pidOf(ev), ev.uid)] ?? 1;
      return laneRank(a)-laneRank(b);
    });
    const waitReplayPromise = (async ()=>{
      let lastWaitVfxKind = null;
      for(const ev of sortedWaitEvents){
        if(m._rrGen !== gen) return; m._rrBeat = performance.now();
        pushLog(ev); renderVfxForEvent(ev);
        await sleep(delayForEvent(ev, lastWaitVfxKind));
        lastWaitVfxKind = vfxKindOf(ev);
      }
    })();
    await Promise.all([showNextTurnBanner(), waitReplayPromise]);
  }
  m.replayRows = null;
  raidReplayReserveEnd(m);
  if(m.displayHqHp){ m.displayHqHp.A = Math.max(0, m.players[1].hq.hp); m.displayHqHp.B = Math.max(0, m.players[2].hq.hp); }
  if(m.displayHqShield){ m.displayHqShield.A = m.players[1].hq.shield||0; m.displayHqShield.B = m.players[2].hq.shield||0; }
  if(m.displayHqHp) try{ updateHqHpDisplay('A'); updateHqHpDisplay('B'); }catch(e){}
  let dungeonAdvanced = false;
  if(m.dungeon && m.players[1].hq.hp > 0 && m.dungeon.wave < m.dungeon.waves.length - 1 && m.forcedWinner == null){
    const killed = m.players[2].hq.hp <= 0, timeUp = (m.round - m.dungeon.startRound + 1) >= m.dungeon.cfg.roundLimit;
    if(killed || timeUp){ advanceDungeonWave(m, killed ? 0 : Math.max(0, m.players[2].hq.hp)); over = false; dungeonAdvanced = true; }
  }
  if(m.coop && over && !dungeonAdvanced && m.forcedWinner == null && m.players[1].hq.hp > 0 && m.players[2].hq.hp <= 0 && fightSafe(()=> dungeon1Advance(m), 'dungeon1Advance')){
    over = false; dungeonAdvanced = true;
    fightSafe(gdRenderCoopBar, 'gdRenderCoopBar');
    await dungeon2Clear(m); if(matchState !== m) return;
    fightSafe(()=> dungeon2Travel(m), 'dungeon2Travel');
    await dungeon1PartBanner(m.coop.T); if(matchState !== m) return;
    try{ updateHqHpDisplay('B'); const castle = hqTileEl('B'); if(castle){ castle.classList.remove('castle-pop'); void castle.offsetWidth; castle.classList.add('castle-pop'); } }catch(e){}
  }
  m.ending = !!over;
  const finalRender = renderBoard({collapseLandingUids:[]});
  if(finalRender && finalRender.hadNewEntrants) await sleep(420);
  if(over) revealBoardCardsAtEnd();
  if(dungeonAdvanced){ try{ dungeonWaveVfx(m); }catch(e){} await sleep(900); if(m.coop) await dungeon2Recycle(m); }
  requestAnimationFrame(()=> settleStrayBoardCards()); setTimeout(settleStrayBoardCards, 900);
  if(m._rrGen !== gen) return; m._rrBeat = performance.now();
  if(!over && !dungeonAdvanced && m.forcedWinner==null && m.enemyBehaviour && m.enemyBehaviour!=='neverSurrender' && enemyIsSpent(m, events)){
    if(m.enemyBehaviour==='surrender'){ if(enemySurrendersNow(m)){ m.forcedWinner = 1; m.endReason = 'surrender'; over = true; } }
    else if(!m.drawOffered){ m.drawOffered = true; setTimeout(()=>{ if(matchState===m && !m.over) showDrawOffer(m); }, 200); }
  }
  if(!over && m.mode!=='tutorial' && m.mode!=='sandbox' && !m.testKit && !m.coop){
    const sig = boardSignature(m.players);
    m.stallRounds = (sig===m.lastBoardSigForDraw && noActionsLeft(m.players)) ? (m.stallRounds||0)+1 : 0;
    m.lastBoardSigForDraw = sig;
    if((m.stallRounds >= STALL_ROUNDS_FOR_DRAW && (m.round >= STALL_DRAW_FROM_ROUND || m.raidRoundCap)) || m.round >= DRAW_ROUND_CAP){ m.forcedWinner = 0; m.endReason = m.round >= DRAW_ROUND_CAP ? 'cap' : 'stalled'; over = true; }
    if(!over && m.raidRoundCap && m.round >= m.raidRoundCap){ m.forcedWinner = 0; m.endReason = 'raidTime'; over = true; }
  }
  if(!over && m.coop && m.raidRoundCap && m.round >= m.raidRoundCap){ m.forcedWinner = 0; m.endReason = 'raidTime'; over = true; }
  if(over){
    noteMatchResultDecided(m);
    const p1dead = m.players[1].hq.hp<=0, p2dead = m.players[2].hq.hp<=0;
    m.winner = (m.forcedWinner!=null) ? m.forcedWinner : ((p1dead&&p2dead)?0:(p1dead?2:1));
    if(m.mode === 'rogue') settleExpeditionFight(m);
    dbgJ('end', {winner: m.winner, reason: m.endReason || null}); dbgUpload('end');
    if(m.xpBefore == null) m.xpBefore = loadXp().xp;
    try{ if(!m.resultLogged){ m.resultLogged = true; pushLog({type:'matchResult', winner:m.winner, reason:m.endReason || null, castle: m.forcedWinner==null && (p1dead || p2dead)}); } }catch(e){}
    let castleFall = null;
    if(m.winner===1 && p2dead && m.forcedWinner==null && m.mode!=='sandbox'){ try{ castleFall = castleCrumble(hqTileEl('B')).catch(()=>{}); m._crumbling = 'B'; await sleep(380); }catch(e){} }
    else if(m.winner===2 && p1dead && m.forcedWinner==null && m.mode!=='sandbox'){ const h = {wait:0}; fxHook('castleFallMine', hqTileEl('A'), h); if(h.wait){ castleFall = sleep(h.wait); m._crumbling = 'A'; await sleep(Math.min(h.wait, 380)); } }
    if(m.mode!=='sandbox') await showEndSign(m);
    if(castleFall){ await castleFall; if(m._crumbling) noteCastleGone(m._crumbling); m._crumbling = null; }
    m.over = true; expQuestSay();
    try{ cos2FightEnd(m); }catch(e){}
    try{ recordCardStatsForMatch(m); }catch(e){}
    setTimeout(revealBoardCardsAtEnd, 60); setTimeout(revealBoardCardsAtEnd, 700);
    if(m.reopenSkirmishEditor) pendingSkirmishReopen = m.reopenSkirmishEditor;
    if(m.mode!=='pc' && m.mode!=='sandbox' && m.mode!=='tutorial' && m.mode!=='coop' && m.mode!=='rogue'   && !(m.mode==='conquest' && (m.adminTest || m.proFight))) recordMatchResult(m.winner, m.mode);
    try{ if(!['pc','sandbox','tutorial','liveRanked','rogue'].includes(m.mode) && !m.adminTest && !m.towerReplay && !m.rewardDuplicate && !(m.freeRetry && m.winner !== 1)) heroAwardBattle(m); }catch(e){}
    if(QUEST_COUNTING_MODES.has(m.mode) && m.mode!=='liveRanked'){
      try{ recordRecentOpponent({name: m.opponentName || (m.conquestNode && m.conquestNode.name) || (m.raidBoss && m.raidBoss.name) || 'Computer', mode: m.mode, deck: opponentDeckFromMatch(m), result: m.winner===1 ? 'win' : (m.winner===2 ? 'loss' : 'draw'), standard: !!m.standard || undefined, myDeck: m.standard ? 'Standard deck' : ((getActiveDeck() || {}).name || undefined)}); }catch(e){}
    }
    if(m.winner===1 && QUEST_COUNTING_MODES.has(m.mode) && !m.towerReplay && !m.rewardDuplicate && !m.proFight){
      awardXp(3);
      bumpQuestCounter('wins', 1);
      if(m.mode==='conquest') bumpQuestCounter('conquestWins', 1);
      if(m.mode==='pvp') bumpQuestCounter('pvpWins', 1);
      try{ const nd = m.mode==='conquest' && m.conquestNode, bk = nd ? baseKind(nd.kind || 'skirmish') : '';
        if(nd && nd.challenge) bumpQuestCounter('challengeClears', 1);
        if(bk === 'elite' || bk === 'boss' || bk === 'finalboss') bumpQuestCounter('bossWins', 1);
        res4TrailNoteDeckWin(activeDeckId); }catch(e){}
    }
    if(m.winner!==1 && QUEST_COUNTING_MODES.has(m.mode) && !m.towerReplay && !m.rewardDuplicate && !m.proFight && !m.adminTest && !m.freeRetry  ) awardXp(1);
    if(m.mode!=='pc' && m.mode!=='conquest' && m.mode!=='sandbox' && m.mode!=='tutorial' && m.mode!=='coop' && m.mode!=='rogue'  ) logMatchHistory(m);
    if(m.mode==='tutorial' && m.winner!==1 && !m.adminTest) noteTutorialProgress({level:3, lostAt:Date.now()});
    if(m.mode==='tutorial' && m.winner===1){
      const firstTime = !loadTutorialDone();
      const m1 = CONQUEST_MAPS.find(x=>x.id==='m1');
      if(firstTime){
        const pick = m.tutorialFaction || loadFactionChoice() || 'both';
        m.rewardCardIds = tutorialRewardIds();
        m.unlockedFights = m1.nodes.filter(n=> (n.requires||[]).includes('tutorial')).map(n=>({mapId:'m1', key:n.key, node:n}));
        m.unlockedActivities = [
          {icon:'🗺️', label:'Conquest', tip:'The campaign map: fight your way across regions, earn cards and currency, and unlock new areas.'},
          {icon:'🃏', label:'Your starter deck', tip:'A 20-card deck built from your faction’s cards — tweak it any time in Deck.'},
          {icon:'⛺', label:'What comes next', tip:'Win on the Outskirts to find the Camp (your deck). The Nest waits further down the road on Map 3, the Notices on Map 4.'},
        ];
      } else {
        m.unlockedFights = []; m.unlockedActivities = [];
      }
      const p = loadConquestProgress();
      const nxt = m1.nodes.find(n=> n.kind!=='tutorial' && (n.requires||[]).includes('tutorial') && !p.completed.includes(conquestNodeId('m1', n.key)));
      m.nextBattle = nxt ? {mapId:'m1', key:nxt.key, node:nxt} : null;
    }
    try{ if(m.mode==='conquest' && typeof cheat2FightEnd === 'function') cheat2FightEnd(m); }catch(e){}
    if(m.mode==='conquest' && m.fightSession) setTimeout(()=> handInFight(m), 0);
    if(m.mode==='conquest' && m.winner!==1 && m.conquestNode && !m.adminTest){ try{ m.conquestRankEarned = lossRankFor(m); }catch(e){} freeRetryNote(m); }
    if(m.mode==='conquest' && m.winner!==1 && m.conquestNode && !m.adminTest && !m.dungeonOutcome){ try{ const dm = CONQUEST_MAPS.find(x=> x.id === m.conquestNode.mapId);
      if(isDailyDungeonMap(dm)){ const reached = dungeonFloorProgress(dm).done + 1; dungeonRunLost(dm.id); m.dungeonOutcome = {lost:true, keyLost: !!m.dungeonKeyStaked, floor: reached, best: dungeonBestFloor(dm.id)}; try{ refreshTopbarDungeonKey(currentTab); }catch(e){} } }catch(e){} }
    if(m.mode==='conquest' && m.winner!==1 && m.towerEnergyPaid > 0 && !m.towerRefunded && !m.rewardDuplicate){ m.towerRefunded = m.towerEnergyPaid;
      try{ const st = settleEnergy(); st.current += m.towerEnergyPaid; saveEnergyState(st); refreshEnergyHud(); }catch(e){} }
    if(m.mode==='conquest' && m.winner===2 && m.conquestNode && !m.adminTest && !m.raidersTook){ try{ const fn = findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId);
      if(fn && fn.node && fn.node.ambush && !loadDialogueFlags()['raiders_ran_off']){ setDialogueFlag('raiders_ran_off', true); const want = ambushTheftRoll(), have = Math.max(0, Math.floor(myCurrencies.gold || 0)), n = Math.min(have, want);
        if(n > 0){ myCurrencies.gold = have - n; saveCurrencies(); } m.raidersTook = {n, want}; } }catch(e){} }
    if(m.mode==='conquest' && m.winner===1 && m.conquestNode && !m.adminTest && m.towerReplay){
      try{ const rank = conquestRankFor(m, (findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || m.conquestNode); completeConquestNode(m.conquestNode, rank); m.conquestRankEarned = rank; }catch(e){}
      m.unlockedFights = []; m.unlockedActivities = []; m.nextBattle = null;
    }
    try{ settleBlossoms(m); }catch(e){}
    if(m.rewardDuplicate){   }
    else if(m.mode==='conquest' && m.winner===1 && m.conquestNode && !m.adminTest && !m.towerReplay){
      const preProgress = loadConquestProgress();
      const preId = conquestNodeId(m.conquestNode.mapId, m.conquestNode.nodeId);
      const dunMap = CONQUEST_MAPS.find(x=> x.id === m.conquestNode.mapId), dunNode = isDailyDungeonMap(dunMap) ? dunMap.nodes.find(n=> n.key === m.conquestNode.nodeId) : null;
      const isFirstClear = dunNode ? (dunNode.floor || 0) > dungeonBestFloor(dunMap.id) : !preProgress.completed.includes(preId);
      m.conquestFirstClearNow = !!isFirstClear;
      fightRewardBegin(m, isFirstClear);
      if(m.towerEnergyPaid > 0) bumpQuestCounter('energyConquest', m.towerEnergyPaid);
      if(dunNode && !m.dungeonOutcome){ try{ const gl = dungeonGoldLeavesFor(dunMap.id, dunNode.floor, isFirstClear); if(gl > 0){ fightGrant(m, 'gems', gl); m.conquestGemsEarned = gl; } }catch(e){} }
      if(dunNode && !m.dungeonOutcome){ try{ dungeonFloorWon(dunMap.id, dunNode.floor); m.dungeonOutcome = {won:true, floor: dunNode.floor}; refreshTopbarDungeonKey(currentTab); }catch(e){} }
      try{ cardRewardsClaimed(); }catch(e){}
      const rank = conquestRankFor(m, (findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || m.conquestNode);
      const unlockBefore = snapshotUnlocks();
      completeConquestNode(m.conquestNode, rank);
      if(m.autoplay && rankAtLeast(rank, 'S')) noteAutoS(preId);
      try{ markBeaten(Object.keys(((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node||{}).deck || {})); }catch(e){}
      m.conquestRankEarned = rank;
      const rewardTier = nodeRewardTier((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || m.conquestNode);
      if(rewardTier){
        const base = isFirstClear ? rewardTier.first : rewardTier.repeat;
        const bm = isFirstClear || rewardTier.dungeonPay ? 0 : ((RANK_MULT[rank] || 1) - 1), bonus = {gold: Math.round((base.gold||0)*bm), dust: Math.round((base.dust||0)*bm)};
        if(base.blossoms > 0){ grantCurrency('blossoms', base.blossoms); m.conquestBlossomsEarned = (m.conquestBlossomsEarned||0) + base.blossoms; }
        const payout = {gold: (base.gold||0) + bonus.gold, dust: (base.dust||0) + bonus.dust};
        if(payout.gold>0) fightGrant(m, 'gold', payout.gold);
        if(payout.dust>0) fightGrant(m, 'dust', payout.dust);
        m.conquestRewardEarned = {gold:payout.gold, dust:payout.dust, isFirstClear, rankBonus: (bonus.gold || bonus.dust) ? Object.assign({rank}, bonus) : null};
        if(!isFirstClear) m.conquestFirstClearPast = {gold: rewardTier.first.gold, dust: rewardTier.first.dust, cards: nodeFirstClearCardIds(m.conquestNode.mapId, m.conquestNode.nodeId)};
      }
      const claimedSet = cardRewardsClaimed();
      const openNode = (findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || m.conquestNode;
      const opening = isFirstClear && openNode && (openNode.firstOneCard || openNode.firstFactionPack) ? openNode : null;
      if(!claimedSet.has(preId) && !(opening && opening.firstFactionPack)){
        const cardIds = nodeFirstClearCardIds(m.conquestNode.mapId, m.conquestNode.nodeId).slice(0, opening ? 1 : Infinity), gotBefore = cardRewardGotIds(preId), rwNode = (findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || m.conquestNode;
        const give = [], wait = [];
        cardIds.filter(id=> !gotBefore.includes(id)).forEach(id=>{ const need = cardRewardRankFor(m.conquestNode.mapId, rwNode, id); (!need || rankAtLeast(rank, need) ? give : wait).push({id, rank: need}); });
        give.forEach(g=> unlockCardForPlayer(g.id, 'conquestReward'));
        if(give.length){ m.conquestCardsEarned = give.map(g=> g.id); markCardRewardGot(preId, m.conquestCardsEarned); }
        if(wait.length) m.conquestCardsNeedRank = wait;
        else markCardRewardsClaimed(preId);
      }
      if(isFirstClear){
        if(mapIdAt(3) && m.conquestNode.mapId===mapIdAt(3) && !loadDialogueFlags()['egg:first']){ setDialogueFlag('egg:first', true); grantEgg('water', mapIdAt(3)); }
      }
      try{ const bn = (findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node; const bk = bn && baseKind(bn.kind||'');
        if(isFirstClear && bn && (bk === 'boss' || bk === 'finalboss' || bn.ender)){ const defs = getCardDefs();
          const base = Object.keys(defs).filter(id=>{ const d = defs[id]; if(!d || d.token || d.test || d.hero || id === 'wandering-traveller' || d.cardType === 'materia' || (d.cost||0) > 0) return false; const src = cardSourceOf(d); return src && src.kind === 'base' && !isUnattainable(d); });
          if(base.length){ const n = id=> ((myCardCopies && myCardCopies[id]) || []).length; base.sort((a,b)=> n(a) - n(b) || a.localeCompare(b));
            const few = base.filter(id=> n(id) === n(base[0])), pickId = few[Math.floor(Math.random()*few.length)];
            if(unlockCardForPlayer(pickId, 'bossBaseGift')){ m.conquestCardsEarned = (m.conquestCardsEarned||[]).concat(pickId); m.conquestBaseGift = pickId; } } } }catch(e){}
      try{ const bn = (findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node;
        const sure = guaranteedMap1Egg(bn, m.conquestNode.mapId, isFirstClear);
        const egg = sure || rollEggDrop(bn, m.conquestNode.mapId, isFirstClear); if(egg) m.conquestEggDrop = egg; }catch(e){}
      try{ const bn = (findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node, bk = bn && baseKind(bn.kind||'');
        if(!isFirstClear && bn && (bk === 'boss' || bk === 'finalboss' || bn.ender) && RANK_ORDER.indexOf(rank) >= RANK_ORDER.indexOf('S')){
          const cs = Object.values(CHARACTER_DEFS).filter(ch=> ch && ch.unlockMap === m.conquestNode.mapId);
          cs.forEach(ch=> addCastleDuplicate(ch.id, 1)); if(cs.length) m.conquestCastleDrops = (m.conquestCastleDrops||[]).concat(cs.map(ch=> ({id:ch.id, kind:'spare'}))); } }catch(e){}
      try{ const en = mapEnderNodeOf(m.conquestNode.mapId); const hn = (findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node; if(isFirstClear && en && hn && en.key === hn.key){ const cs = Object.values(CHARACTER_DEFS).filter(ch=> ch && !ch.drop && ch.unlockMap === m.conquestNode.mapId); if(cs.length) m.conquestCastleDrops = (m.conquestCastleDrops||[]).concat(cs.map(ch=> ({id:ch.id, kind:'new', why:'ender'}))); } }catch(e){}
      try{ const cd = rollCastleDrop(m.conquestNode.mapId, (findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node); if(cd && CHARACTER_DEFS[cd.id]) m.conquestCastleDrops = (m.conquestCastleDrops||[]).concat([{id:cd.id, kind:cd.kind === 'new' ? 'new' : 'spare'}]); }catch(e){}
      try{ const kb = rollKibble((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node, isFirstClear); if(kb){ myCurrencies.kibble = (myCurrencies.kibble||0) + kb; saveCurrencies(); m.conquestKibbleEarned = kb; } }catch(e){}
      try{ const ki = grantSkirmishKitItem(m.energyPaid); if(ki) m.conquestKitItem = ki; }catch(e){}
      try{ const bn = (findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node; if(isFirstClear && bn && bn.grantsItem){ const bi = grantBossKitItem(); if(bi) m.conquestBossKitItem = bi; } }catch(e){}
      try{ const bt = rollBabyRescue((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || m.conquestNode); if(bt) m.conquestBabyEarned = bt; }catch(e){}
      try{ const sc = rollDragonScale(m.conquestNode.mapId, m.conquestNode.nodeId, rank); if(sc){ m.conquestScaleEarned = sc; setTimeout(()=>{ try{ showToast(TX('toast.a-dragon-scale', {index: sc.index, total: sc.total, line: sc.line}), 'ok'); }catch(e){} }, 1600); } }catch(e){}
      try{ const md = rollMateriaDrops((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || m.conquestNode, isFirstClear, rank); if(Object.keys(md).length) m.conquestMateriaEarned = md; }catch(e){}
      if(!opening) try{ const drops = rollConquestPackDrops((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || m.conquestNode, isFirstClear); if(drops.pack) m.conquestPackEarned = drops.pack; if(drops.newSub) m.conquestSubCollected = drops.pack; if(drops.cards && drops.cards.length) m.conquestCardsEarned = (m.conquestCardsEarned||[]).concat(drops.cards); }catch(e){}
      try{ const mapNo = mapNumberOf(m.conquestNode.mapId);
        if(opening && opening.firstOneCard){
          if(!(m.conquestCardsEarned||[]).length){ let id = teachingCardPick(); if(id && !grantOne(id, 'map0Win')) id = null; if(!id){ id = factionReward(); } if(!id){ id = trackPick(baseTrackPool()); if(id && !grantOne(id, 'map0Win')) id = null; } if(id) m.conquestCardsEarned = [id]; }
          const one = (m.conquestCardsEarned||[])[0];
          if(one){ m.conquestCardsEarned = [one]; const tk = teachingKeyOf(one); queueDeckSwap({id:one, teach:tk, forced:true, first:true}); if(tk) setDialogueFlag('teach:' + tk, true); }
        } else if(opening && opening.firstFactionPack){
          const fid = FACTION_PACKS[opening.firstFactionPack] ? opening.firstFactionPack : myFactionPackId();
          if(grantFactionPack(fid, 1).length || loadFactionPacks()[fid] > 0) m.conquestFactionPack = fid;
        } else if(mapNo != null && mapNo <= 1){
          const tid = teachingCardPick();
          if(tid && grantOne(tid, 'map0Win')){ m.conquestCardsEarned = (m.conquestCardsEarned||[]).concat([tid]); queueDeckSwap({id:tid, teach:teachingKeyOf(tid), forced:true}); setDialogueFlag('teach:' + teachingKeyOf(tid), true); }
          else if(mapNo === 0){
            if(isFirstClear && !(m.conquestCardsEarned||[]).length){ let id = factionReward(); if(!id){ id = trackPick(baseTrackPool()); if(id && !grantOne(id, 'map0Win')) id = null; } if(id) m.conquestCardsEarned = [id]; }
            (m.conquestCardsEarned||[]).forEach(id=> queueDeckSwap({id, natural:true})); }
          else (m.conquestCardsEarned||[]).forEach(id=> queueDeckSwap({id, natural:true}));
        } else (m.conquestCardsEarned||[]).forEach(id=> queueDeckSwap({id, natural:true}));
      }catch(e){}
      try{ if(isFirstClear && /elite|champion/.test(m.conquestNode.kind||'') && (wildpathRanks().b3||0) > 0 && wildpathsOpen()){ unlockCardForPlayer('iron-shard', 'materia'); setTimeout(()=>{ try{ showToast(TX('toast.prospector-1-iron-shard'), 'ok'); }catch(e){} }, 2000); } }catch(e){}
      try{ const bn = (findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node; if(isFirstClear && bn){ const got = grantItemRewardTokens(bn); if(got.length){ m.conquestItemTokens = got;
        if(got.includes('energyCapsule')) setTimeout(()=>{ try{ showToast(TX('toast.you-found-an-energy-capsule-tap', {ENERGY_CAPSULE_AMOUNT}), 'ok'); }catch(e){} }, 1800); } } }catch(e){}
      try{ const jr = advanceJourney(m.conquestNode.mapId, m.conquestNode.nodeId); if(jr){ m.conquestCardsEarned = (m.conquestCardsEarned||[]).concat(jr.cards); m.conquestJourney = jr; const J = SUBFACTION_JOURNEYS[jr.journey]; setTimeout(()=>{ try{ showToast((journeysAdminOnly() ? '🙈 [hidden] ' : '') + TX('toast.step-of', {icon: J.icon, name: J.name, step: jr.step, length: J.steps.length, v5: jr.done ? (J.ends ? '. Journey complete!' : '. The trail goes on past the Peak.') : ''}), 'ok'); }catch(e){} }, 1400); } }catch(e){}
      try{ const mi = mainConquestMaps().findIndex(mm=> mm.id === m.conquestNode.mapId); const bn = (findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node;
        void mi; void bn; }catch(e){}
      if(!opening) try{ const drop = rollSRankFind(m.conquestNode.mapId, rank); if(drop){ unlockCardForPlayer(drop, 'conquestRareFind'); m.conquestCardsEarned = (m.conquestCardsEarned||[]).concat(drop); m.conquestRareFind = drop; } }catch(e){}
      if(!opening) try{ const cd = rollCardDrop((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || m.conquestNode, m.conquestNode.mapId, {rank, firstClear: !!isFirstClear});   if(cd){ m.conquestCardsEarned = (m.conquestCardsEarned||[]).concat(cd); m.conquestCardDrop = cd; } }catch(e){}
      try{ lastMapEndPacks = null; const fp = grantMapFreePack(m.conquestNode.mapId, m.conquestNode.nodeId, isFirstClear); if(fp && fp.held) m.conquestPackHeld = fp.id; else if(fp) m.conquestFreePack = fp; if(lastMapEndPacks) m.conquestEndPacks = lastMapEndPacks;   }catch(e){}
      try{ const bx = baseCardBossGrowth((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || m.conquestNode, isFirstClear); if(bx) m.conquestBaseGrowth = bx; }catch(e){}
      setTimeout(()=>{ try{ maybeOfferErrand(); }catch(e){} }, 2600);
      setTimeout(()=>{ try{ maybeOpenPitching(); }catch(e){} }, 3400);
      try{ const nWon = (m.conquestCardsEarned||[]).length + ((m.conquestBaseGrowth && m.conquestBaseGrowth.copies) || []).length; if(nWon > 0) setTimeout(()=>{ try{ showToast(TX('toast.card-added-to-your-collection', {n: nWon, s: nWon===1?'':'s'}), 'ok'); }catch(e){} }, 1200); }catch(e){}
      { const d = diffUnlocks(unlockBefore, snapshotUnlocks(), m); m.unlockedFights = d.fights; m.unlockedActivities = d.acts; m.nextBattle = pickNextBattle(m, d.fights);
        m.openedMap = (d.acts.map(a=> CONQUEST_MAPS.find(x=> x.id === a.mapId)).find(x=> x && !x.sub) || {}).id || null; }
      if(['boss','raidboss','finalboss'].includes(baseKind(m.conquestNode.kind))){
        const metalFull = m.conquestNode.kind==='finalboss' ? 3 : 1, metalAmt = m.conquestFirstClearNow ? metalFull : econPay('conquestRepeat', 'metal', metalFull);
        fightGrant(m, 'metal', metalAmt);
        m.conquestMetalEarned = metalAmt;
      }
    } else if(m.mode==='raidOnline' && m.raidBoss){
      const won = m.winner===1;
      const strength = m.raidBoss.strength || 7;
      const { newRating, delta } = updateRatingForRaid(myRating, strength, won);
      myRating = newRating; saveRatingLocal(); cloudPushRating();
      m.raidRatingDelta = delta;
      m.raidRankAfter = rankForRating(myRating);
      if(won){
        const rGold = econPay('onlineRaid', 'gold', 30 + strength*13), rDust = econPay('onlineRaid', 'dust', 3 * (6 + Math.round(strength*2.2))), rMetal = econPay('onlineRaid', 'metal', 1);
        grantCurrency('gold', rGold); grantCurrency('dust', rDust); grantCurrency('metal', rMetal);
        m.raidRewardEarned = {gold:rGold, dust:rDust, metal:rMetal};
      }
      const bossDamageDealt = m.players[2] && m.players[2].hq ? Math.max(0, m.players[2].hq.maxHp - Math.max(0, m.players[2].hq.hp)) : 0;
      logRaidAttempt(m.raidBoss, won, m.round, bossDamageDealt);
    } else if(m.mode==='pvp'){
      settlePvpAfterMatch(m);
    } else if(m.mode==='async'){
      settleAsyncRunAfterMatch(m);
    } else if(m.mode==='raidOffline' && m.raidPart){
      settleRaidPartAfterMatch(m);
    } else if(m.mode==='raidOffline' && m.raidBoss){
      settleOfflineRaidAfterMatch(m);
    } else if(m.mode==='gauntlet'){
      const won = m.winner===1;
      let streak = won ? loadGauntletStreak()+1 : 0;
      const peakStreak = streak;
      if(won){
        const gGold = econPay('gauntlet', 'gold', 15 + streak*5), gDust = econPay('gauntlet', 'dust', 3 + streak);
        grantCurrency('gold', gGold); grantCurrency('dust', gDust);
        m.gauntletRewardEarned = {gold:gGold, dust:gDust};
        if(streak >= GAUNTLET_GOAL){
          const xg = econPay('gauntlet', 'gold', 100), xm = econPay('gauntlet', 'metal', 2);
          grantCurrency('gold', xg); grantCurrency('metal', xm);
          m.gauntletRunComplete = true;
          m.gauntletRewardEarned.gold += xg;
          m.gauntletRewardEarned.metal = xm;
          streak = 0;
        }
      }
      saveGauntletStreak(streak);
      const best = Math.max(loadGauntletBest(), peakStreak);
      saveGauntletBest(best);
      m.gauntletStreakAfter = streak;
      m.gauntletBestAfter = best;
    } else if(m.mode==='dungeon'){
      const run = loadDungeonRun();
      if(run){
        m.log.filter(ev=>ev && ev.type==='death' && ev.side==='A').forEach(ev=>{
          const defId = ev.defId;
          if(run.deckCounts[defId]>0){
            run.deckCounts[defId] -= 1;
            if(run.deckCounts[defId]<=0) delete run.deckCounts[defId];
          }
        });
        run.castleHp = Math.max(1, m.players[1].hq.hp);
        if(m.winner===1){
          if(run.stage >= DUNGEON_STAGE_COUNT){
            const dr = econPayAll('arenaDungeon', {gold:150, dust:30, metal:2});
            grantCurrency('gold', dr.gold); grantCurrency('dust', dr.dust); grantCurrency('metal', dr.metal);
            m.dungeonRunComplete = true;
            m.dungeonRewardEarned = dr;
            clearDungeonRun();
          } else {
            run.stage += 1;
            saveDungeonRun(run);
            m.dungeonStageAfter = run.stage;
            m.dungeonDeckLeft = dungeonDeckCount(run);
          }
        } else {
          m.dungeonRunFailed = true;
          m.dungeonStageReached = run.stage;
          clearDungeonRun();
        }
      }
    } else if(m.mode==='liveRanked' && m.liveRole==='host' && m.liveFriendly){
      if(sbClient && m.liveMatchId) sbClient.rpc('report_live_match_result', {p_match_id: m.liveMatchId, p_winner_id: m.winner===0 ? null : (m.winner===m.liveMySeat ? cloudUserId : m.liveOpponentId), p_player1_new_rating: null, p_player2_new_rating: null}).then(()=>{}, ()=>{});
    } else if(m.mode==='liveRanked' && m.liveRole==='host'){
      liveReportResult(m);
    }
    m.rewardRecorded = true;
  } else if(!(opts && opts.manual)){
    m.players[1].playedThisTurn=false; m.players[1].discardUsedThisTurn=false;
    m.players[2].playedThisTurn=false; m.players[2].discardUsedThisTurn=false;
    if(m.mode==='pc' || m.mode==='liveRanked'){ m.turnDone = {1:false,2:false}; m.active = m.mode==='liveRanked' ? liveFirstSeat(m.round + 1) : 1; }
    m.round += 1;
    if((m.round === SUDDEN_DEATH_ROUND || m.round === SUDDEN_DEATH_CASTLE_ROUND) && m.mode!=='tutorial' && !m.coop   && !(m.raidRoundCap && m.raidRoundCap <= m.round)){ const st = m.round >= SUDDEN_DEATH_CASTLE_ROUND ? 2 : 1; showSuddenDeathBanner(m, st);
      if(!(st >= 2 && (m.mode==='raidOnline' || m.mode==='raidOffline'))) try{ pushLog({type:'suddenDeath', stage:st, round:m.round}); }catch(e){} }
    const drawEvents = [];
    if(m.raidRoundCap && m.round === m.raidRoundCap && !m.raidLastTurnShown){ m.raidLastTurnShown = true; try{ pushLog({type:'raidLastTurn', round:m.round, coop: !!m.coop}); raidLastTurnBanner(m); }catch(e){} }
    fieldEffectOf(m);
    if(m.engine.roundStart && m.mode!=='tutorial' && m.mode!=='liveRanked') m.engine.roundStart(m.players, m.round, m.sideOf || (id=> id===1?'A':'B'), m.stats, drawEvents);
    if(m.raidFull) try{ raidSpecials(m, drawEvents); }catch(e){}
  if(m.raidFull) m._raidAlliesDue = true;
  if(m.raidFull) try{ raidBossUnit(m, drawEvents); }catch(e){}
  if(m.raidFull) try{ raidBossCommons(m, drawEvents); }catch(e){}
    { const chilled = drawEvents.filter(ev=> ev.type==='fieldTick' && ev.field==='frozen').map(ev=> ev.uid); if(chilled.length){ m._fieldChilled = chilled; try{ SoundKit.freezeChime(); }catch(e){} } }
    m.engine.draw(m.players[1], 1, 'A', m.stats, drawEvents);
    m.engine.draw(m.players[2], 1, 'B', m.stats, drawEvents);
    if(m._rogueRng) m._rogueRng.round(m.round);
    noteSpawnOrigins(drawEvents);
    try{ fieldGapStamp(drawEvents, m); }catch(e){}
    try{ funkyStamp(drawEvents, m); }catch(e){}
    try{ raidTideStamp(drawEvents, m); }catch(e){}
    const smackSt = m.raidFull ? fightSafe(()=> raidSmackStage(drawEvents, m)) : null;
    const tideAfter = smackSt && drawEvents.some(ev=> ev && ev.type === 'raidSmack') ? drawEvents.filter(raidTideEv) : [], tideHeld = new Set(tideAfter);
    const av1 = av1CineUpkeep(drawEvents, m); if(av1.on){ await av1.climax; if(matchState !== m || m._rrGen !== gen) return; }
    floatDetachDepth++; try{ drawEvents.forEach(ev=>{ pushLog(ev); if(smackSt && smackSt.defer(ev)) return; if(tideHeld.has(ev)) return; renderVfxForEvent(ev); if(smackSt) smackSt.played(ev); }); } finally { floatDetachDepth--; }
    if(!tideAfter.length) fightSafe(()=> raidTideCrests(drawEvents, m), 'raidTideCrests');
    try{ envCardsFire(drawEvents, m); }catch(e){}
    { const upMs = upkeepHoldMs(drawEvents, m);
      if((upMs > 0 || tideAfter.length || av1.on) && matchState === m){ m._upkeep = true; m._rrBeat = performance.now();   document.documentElement.classList.add('bw-upkeep'); showUpkeepChip();
        try{ await Promise.all([sleep(upMs), smackSt ? smackSt.wait().catch(()=>{}) : null, av1.done]);
          if(tideAfter.length && matchState === m){
            fightSafe(()=> raidTideCrests(tideAfter, m), 'raidTideCrests');
            floatDetachDepth++; try{ tideAfter.forEach(ev=> renderVfxForEvent(ev)); } finally { floatDetachDepth--; }
            await sleep(Math.round(900 / Math.max(1, m.speedMult || 1)) + fieldGapMaxMs(tideAfter, m)); } }
        finally { m._upkeep = false; document.documentElement.classList.remove('bw-upkeep'); hideUpkeepChip(); } }
      if(smackSt) fightSafe(()=> smackSt.end(), 'raidSmackStage'); }
    if(m.mode==='pvp'){ aiActNow(); setTimeout(()=>{ if(matchState===m && m.aiArrivalEvents) waitForBoardEntrances(1400).then(()=> replayAiArrivalEvents(m)); }, 0); }
  }
  if(m._rrGen !== gen) return;
  SoundKit.stopAll({graceMs: 450});
  if(m.over) battle1Finishing(m, false);
  if(m.over && m.loot1 && !m.loot1.paid){ try{ await loot1Gather(m); }catch(e){ console.warn('loot1', e); } if(matchState !== m) return; }
  if(m.over && m.winner === (m.mode==='liveRanked' ? m.liveMySeat : 1)){ try{ if(!(chest1ForMatch(m) && await chest1Play(chest1ItemsOfMatch(m)))) await playRewardReveal(m); }catch(e){ console.warn('reward reveal', e); } }
  m.resolving = false; document.documentElement.classList.remove('bw-resolving'); syncFightTimeScale(m); dbgJ('phase', 'turn');
  renderMatchUI();
  if(m._raidAlliesDue){ m._raidAlliesDue = false; if(m.raidFull && !m.over && matchState === m) try{ raidAlliesTurn(m, null); }catch(e){} }
  if(m._fieldChilled){ const ids = m._fieldChilled; m._fieldChilled = null; const wait = coldWaveVfx(m); setTimeout(()=> ids.forEach(icePulseVfx), 120 + wait); }
  if(!m.over) fightSafe(()=> ui14TurnGlow(), 'ui14TurnGlow');
  if(!m.over) [1, 2].forEach(p=>{ if((m.players[p].skipTurns||0) > 0) fxHook('turnSkipped', p===1 ? 'A' : 'B'); });
  if(!m.over && m.raidRoundCap) try{ u3TurnFlash(m); }catch(e){}
  if(!m.over && document.querySelector('.bounty-bubble')) bountyPeek();
  syncBountyHolding();
}
function irrSkillName(p){ if(!p) return 'a skill'; if(p.key === 'trigger') return 'a trigger'; const pd = PASSIVE_DEFS.find(x=> x.key === p.key); return pd ? pd.label : p.key; }
function matchHasTide(m){
  try{ if(m && m.engine && m.engine.getTide && m.engine.getTide()) return true; }catch(e){}
  if(m._hasTide !== undefined) return m._hasTide;
  if(!m.players || !m.players[1] || !m.players[2]) return false;
  const DEFS = getCardDefs(); const isT = id=>{ const e = (DEFS[id && (id.defId || id)] || {}).effects; return !!(e && (e.moonpull || e.tsunami)); };
  let yes = false; try{ const fr = matchFieldRules(m); if(fr && (fr.tide || fr.permaTide || fr.highTide)) yes = true; }catch(e){}
  try{ [1,2].forEach(p=>{ const pl = m.players[p]; if(!pl) return;
    if((pl.deck||[]).some(isT) || (pl.hand||[]).some(isT) || (pl.graveyard||[]).some(isT) || ['left','center','right'].some(l=> (pl.row[l]||[]).some(c=> c && isT(c)))) yes = true; }); }catch(e){}
  return (m._hasTide = yes);
}
function matchHasMoonCards(m){ return matchHasDefWhere(m, '_hasMoon', e=> e.moonborn || e.fullMoon || e.fullMoonGrant || (e.transform && transformCondsOf(e.transform).includes('fullmoon'))); }
function syncDarkVeil(m){
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  const dk = (matchFieldRules(m) || {}).dark, lvl = !dk || m.over ? '' : dk === 'absolute' ? 'absolute' : dk === 'pitch' ? 'pitch' : 'dark';
  let v = bf.querySelector(':scope > .dark-veil');
  if(!lvl){ if(v) v.remove(); return; }
  if(!v){ v = document.createElement('div'); v.setAttribute('aria-hidden', 'true'); bf.insertBefore(v, bf.firstChild); }
  v.className = 'dark-veil lvl-' + lvl;
}
function pillTipHTML(head, lines){ return `<b class="pt-h">${escapeHtml(head)}</b>${(lines||[]).filter(Boolean).map(t=> `<span class="pt-l">${keywordizeHTML(escapeHtml(t))}</span>`).join('')}`; }
function liveWindState(pid){
  try{ const m = (typeof matchState !== 'undefined') ? matchState : null; if(!m || m.over || !m.engine || (pid !== 1 && pid !== 2)) return null;
    if(m.engine.isAshy && m.engine.isAshy()) return null;
    const w = m._windNow; let tail, kind;
    if(w) { if(!w.windy) return null; kind = w.kind || 'normal'; tail = (pid === 1) === !!w.mine; }
    else { if(!m.engine.isWindy || !m.engine.isWindy()) return null; kind = (m.engine.getWindKind && m.engine.getWindKind()) || 'normal'; tail = m.engine.windSideOf(pid) === 'tail'; }
    const heavy = kind === 'heavy' || kind === 'heavyCross';
    if(kind === 'cross' || kind === 'heavyCross') return {k: 'cross', heavy, hp: heavy ? 5 : 2};
    return tail ? {k: 'tail', heavy} : null;
  }catch(err){ return null; }
}
function mistPillHTML(m){
  const fr = matchFieldRules(m) || {}; if(!fr.misty || !m || m.over) return '';
  const lines = matchFieldUnrevealed(m) ? null : mistLines(m);
  return bfPillHTML('mist-pill', '🌫️', 'Mist', 'Mist', lines ? pillTipHTML('Mist', lines) : '<b class="pt-h">?</b>', lines ? 'Mist: ' + lines.join(' ') : 'Mist', 'bf:mist', 'misty');
}
function fieldEnvBiome(key){ if(FIELD2_BIOME[key]) return FIELD2_BIOME[key]; if(/^fk-/.test(key)) return (FIELD_KIND_LOOK[key.slice(3)] || [0, 'forest'])[1];   return key === 'dark' ? 'cave' : (key === 'gale' || key === 'wind') ? 'alpine' : /tide|Spout/i.test(key) ? 'water' : /frost/.test(key) ? 'tundra' : (key === 'night' || key === 'twilight' || key === 'misty') ? 'cave' : 'ash'; }
function tideSceneY(k){ return k === 'ebb' ? `calc(100% - ${12 - TIDE_EBB_OFFSET}px)` : (k === 'flow' || k === 'high') ? `-${TIDE_FLOOD_LIFT}px` : TIDE_SCENE_Y[k]; }
function tideSceneTarget(m){
  try{ if(!m || !m.engine || !m.engine.getTide || m.mode === 'tutorial' || m.mode === 'liveRanked' || !matchHasTide(m)) return 'none'; const t = m.engine.getTide(); return TIDE_SCENE_Y[t] ? t : 'none'; }catch(e){ return 'none'; }
}
function matchNumberOf(m){
  if(m._matchNo) return m._matchNo;
  let n = 0; try{ n = +localStorage.getItem(MATCH_NO_KEY) || 0; }catch(e){}
  n++; try{ localStorage.setItem(MATCH_NO_KEY, String(n)); }catch(e){}
  return (m._matchNo = n);
}
function skipTriggerLesson(){ TRIGGER_LESSON.forEach(t=> markCoachSeen(t.id)); markCoachSeen('tl-when'); markCoachSeen('trig-off'); markCoachSeen('trig-on'); }
async function waitForBlockingCoach(m){
  if(!m || m.adminTest || !COACH_MODES.has(m.mode)) return;
  if(m.mode === 'liveRanked' || m.liveReplaying) return;
  if(m.forcedWinner != null) return;
  try{ maybeShowCoachTip(); }catch(e){}
  if(!(coachOpen && coachOpen.tip && (coachOpen.tip.block || coachOpen.tip.pause))) return;
  m._coachWait = true; document.documentElement.classList.add('bw-coach-wait');
  try{ while(matchState === m && !m.over && m.forcedWinner == null && coachOpen && coachOpen.tip && (coachOpen.tip.block || coachOpen.tip.pause)) await sleep(150); }
  finally{ m._coachWait = false; document.documentElement.classList.remove('bw-coach-wait'); }
  await sleep(250);
}
function ui16LookUnlocked(o){
  if(!o) return false;
  try{
    if(o.map && !conquestMapCleared(o.map)) return false;
    if(o.level && (playerLevelInfo().level || 0) < o.level) return false;
    if(o.firstWin && !(loadConquestProgress().completed || []).some(id=> !/tutorial/.test(id))) return false;
    if(o.cards && Object.keys(myCardCopies || {}).filter(k=> (myCardCopies[k] || []).length).length < o.cards) return false;
  }catch(e){ return false; }
  return true;
}
function ui16LookHint(o){
  if(!o) return '';
  if(o.map){ const m = CONQUEST_MAPS.find(x=> x.id === o.map); return TX('ui.ui16-hint-map', {map: m ? m.name : o.map}); }
  if(o.level) return TX('ui.ui16-hint-level', {n: o.level});
  if(o.firstWin) return TX('ui.ui16-hint-first-win');
  if(o.cards) return TX('ui.ui16-hint-cards', {n: o.cards});
  return TX('ui.ui16-hint-free');
}
function ui16PlayerCardHTML(av, name, opts){
  av = av || {}; opts = opts || {};
  return `<div class="ui16-pcard${opts.cls ? ' ' + opts.cls : ''}" ${ui16LookAttrs(av)}>${cos2DecoHTML(av)  }
    <span class="ui16-pcard-av">${avatarHTML(av, opts.size || 56)}</span>
    <span class="ui16-pcard-txt"><b class="ui16-name">${ui16NameHTML(av, name)}</b>${opts.noTitle ? '' : `<span class="avatar-title-chip" style="--av:${(AVATAR_COLORS.find(c=>c.id===av.color)||AVATAR_COLORS[0]).hex}">${escapeHtml(avatarTitleLabel(av))}</span>`}${opts.sub ? `<small>${opts.sub}</small>` : ''}</span>
  </div>`;
}
function avatarCustomizerHTML(){
  const av = loadAvatar();
  return `<div class="panel avatar-panel" id="avatarPanel">
    <h3>🎨 Your character</h3>
    ${ui16PlayerCardHTML(av, myProfile ? myProfile.name : 'Guest', {size: 84, cls: 'ui16-preview'})  }
    <button type="button" class="btn small cos2-wardrobe-btn" data-cos2-open="avatar">🎨 ${escapeHtml(TX('ui.cos2-wardrobe'))}</button>${''  }
    <div class="inv-label">Colour</div>
    <div class="avatar-swatches">${Registry.avatarColors().map(c=>`<button type="button" class="avatar-swatch ${c.id===av.color?'is-on':''}" data-av-color="${c.id}" style="--sw:${c.hex}" title="${escapeAttr(c.name)}" aria-label="${escapeAttr(c.name)}" aria-pressed="${c.id===av.color}"></button>`).join('')}</div>
    ${ui16LookPickerHTML(av)  }
    <p class="tk-hint">${escapeHtml(TX('ui.ui16-more-hint'))}</p>
  </div>`;
}
function wireAvatarCustomizer(){
  const panel = document.getElementById('avatarPanel'); if(!panel) return;
  panel.onclick = e=>{
    const b = e.target.closest('button'); if(!b || b.disabled) return;
    if(b.dataset.cos2Open){ const x = document.getElementById('pfCharClose'); if(x) x.click(); cos2OpenWardrobe(b.dataset.cos2Open); return; }
    const av = loadAvatar();
    if(b.dataset.avColor) av.color = b.dataset.avColor;
    else if(b.dataset.ui16Pick){ const [k, id] = b.dataset.ui16Pick.split(':'); if(!UI16_LOOK_KINDS.includes(k) || !ui16LookUnlocked(UI16_LOOKS[k].find(o=> o.id === id))) return; av[k] = id; }
    else return;
    saveAvatar(av);
    try{ livePushProgress(false); }catch(e){}
    const tmp = document.createElement('div'); tmp.innerHTML = avatarCustomizerHTML(); panel.replaceWith(tmp.firstElementChild); wireAvatarCustomizer();
    const top = document.querySelector('.profile-avatar'); if(top) top.innerHTML = avatarHTML(av, 72);
  };
}
function cos2DecoHTML(av){
  av = av || {}; const out = [];
  (Array.isArray(av.decor) ? av.decor : []).slice(0, 3).forEach((slug, i)=>{ const it = typeof slug === 'string' ? COS.item('decor:' + slug) : null; if(it) out.push(`<span class="cos2-deco is-d${i + 1}" aria-hidden="true">${cos2GlyphHTML(it)}</span>`); });
  const pet = typeof av.pet === 'string' ? COS.item('pet:' + av.pet) : null;
  if(pet) out.push(`<span class="cos2-deco is-pet${fxAtLeast('med') && !reducedMotion() ? ' is-idle' : ''}" aria-hidden="true">${cos2GlyphHTML(pet)}</span>`);
  return out.join('');
}
function cos2OpenWardrobe(tab){
  if(tab && COS2_CAT_TX[tab]) cos2Tab = tab;
  let ov = document.getElementById('cos2Overlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'cos2Overlay'; ov.className = 'modal-overlay cos2-overlay'; document.body.appendChild(ov);
    ov.addEventListener('click', cos2WardrobeClick); ov.addEventListener('change', cos2WardrobeChange);
    ov.addEventListener('keydown', e=>{ if(e.key === 'Escape'){ e.stopPropagation(); cos2CloseWardrobe(); } }); }
  ov.hidden = false; cos2RenderWardrobe();
  setTimeout(()=>{ const t = ov.querySelector('.cos2-tab.is-on'); if(t){ try{ t.scrollIntoView({block: 'nearest', inline: 'center'}); }catch(e){} t.focus({preventScroll: true}); } }, 30);
}
function cos2RenderWardrobe(){
  const ov = cos2Host(); if(!ov || ov.hidden) return;
  const inline = ov.id === 'cos2Inline', order = inline ? ov.dataset.cats.split(' ') : COS2_CAT_ORDER; if(!order.includes(cos2Tab)) cos2Tab = order[0];
  const ctx = cos2Ctx(), c = COS.load(), av = loadAvatar(), cats = COS.catalogue.categories, keepX = (ov.querySelector('.cos2-tabs') || {}).scrollLeft || 0;
  const show = it=> !inline || COS.isOwned(it.id, c) || (it.source || {}).kind === 'expedition';
  const tabs = order.map(cat=>{ const items = cat === 'profile' ? [] : cats[cat].items.filter(show), own = items.filter(it=> COS.isOwned(it.id, c)).length, nw = items.some(it=> COS.isNew(it.id, c)), on = cat === cos2Tab;
    return `<button type="button" class="cos2-tab${on ? ' is-on' : ''}${nw ? ' has-new' : ''}" role="tab" aria-selected="${on}" data-cos2-tab="${cat}"><span aria-hidden="true">${cat === 'profile' ? '📇' : escapeHtml(cats[cat].glyph)}</span><b>${escapeHtml(TX(COS2_CAT_TX[cat]))}</b>${cat === 'profile' ? '' : `<small>${own}/${items.length}</small>`}</button>`; }).join('');
  const pcard = ui16PlayerCardHTML(av, myProfile ? myProfile.name : 'Guest', {size: 60, cls: 'cos2-pcard'}), top = document.querySelector('.ex6-card'); if(inline && top) top.innerHTML = pcard;
  ov.innerHTML = `<div class="modal cos2-modal"${inline ? '' : ` role="dialog" aria-modal="true" aria-label="${escapeAttr(TX('ui.cos2-wardrobe'))}"`}>
    ${inline ? '' : `<button type="button" class="modal-close-btn" data-cos2-close aria-label="${escapeAttr(_t('Close'))}">✕</button>
    <h3 class="cos2-h">🎨 ${escapeHtml(TX('ui.cos2-wardrobe'))}</h3>
    <div class="cos2-preview">${pcard}</div>`}
    <div class="cos2-tabs" role="tablist">${tabs}</div>
    <div class="cos2-body" role="tabpanel">${cos2Tab === 'profile' ? cos2ProfileTabHTML(ctx, inline) : cos2GridHTML(cos2Tab, c, ctx, show)}</div></div>`;
  const row = ov.querySelector('.cos2-tabs'); if(row){ row.scrollLeft = keepX; syncSubtabsFade(row); }
  if(cos2Tab !== 'profile') COS.markSeen(cats[cos2Tab].items.map(it=> it.id));
}
function p3LookOf(pid, m){ m = m || matchState; return m && pid != null && pid !== localPid(m) ? p3Rival(m) : COS.myLook(); }
function anim2MarkMultiStrike(events){
  if(!Array.isArray(events)) return events;
  let bonus = null;
  for(let i = 0; i < events.length; i++){ const e = events[i]; if(!e) continue;
    if(e.type === 'frenzy' && e.twin && e.attUid != null){ bonus = String(e.attUid); e._anim2 = 'cue';
      for(let j = i - 1; j >= Math.max(0, i - 12); j--){ const p = events[j]; if(p && ANIM2_SWING_TYPES.has(p.type) && String(p.attUid) === bonus){ if(!p._anim2) p._anim2 = 'gap'; break; } }
      continue; }
    if(bonus && ANIM2_SWING_TYPES.has(e.type)){ if(String(e.attUid) === bonus) e._anim2 = 'swing'; else bonus = null; }
  }
  return events;
}
function snapshotUnlocks(){ return {fights: visibleFightKeys(), maps: unlockedMapIds(), av: avatarUnlockIds()}; }
function towerResultsFloor(m){
  if(!m || !m.conquestNode) return 0;
  let r = null; try{ r = findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId); }catch(e){}
  return r && r.node && r.node.tower ? (r.node.floor | 0) : 0;
}
function logText(ev){
  if(emptyHealEvent(ev)) return null;
  if(ev && ev.type === 'climb') return null;
  { const fa = ev && ev.type === 'fieldTick' && ev.uid == null && ev.defId == null && fieldAsActive(ev.field); if(fa) return {cls:'', text:`${fa.icon} ${fa.name}`}; }
  if(ev && !ev.__t12 && revealTut12()) return tut12LogMask(logText(Object.assign({}, ev, {__t12: true})));
  const defs = getCardDefs();
  const nm = id=> defs[id] ? `${defs[id].icon} ${defs[id].name}` : id;
  { const w7 = en7LogText(ev, nm); if(w7) return w7; }
  { const w5 = en5LogText(ev, nm); if(w5) return w5; }
  { const w8 = en8LogText(ev, nm); if(w8) return w8; }
  { const w6 = en6LogText(ev, nm); if(w6) return w6; }
  { const g3 = sk3LogText(ev, nm); if(g3) return g3; }
  { const t20 = tf20LogText(ev, nm); if(t20) return t20; }
  { const q = eqLogText(ev, nm); if(q) return q; }
  { const q = eq2LogText(ev, nm); if(q) return q; }
  { const f3 = field3LogText(ev, nm); if(f3) return f3; }
  { const fk = fkLogText(ev, nm); if(fk) return fk; }
  { const g = giLogText(ev, nm); if(g) return g; }
  { const k = sk1LogText(ev, nm); if(k) return k; }
  { const k = sknew1LogText(ev, nm); if(k) return k; }
  { const k = sknew2LogText(ev, nm); if(k) return k; }
  { const k27 = eng27LogText(ev, nm); if(k27) return k27; }
  if(ev.type === 'mimic') return {cls:'', text:TX('ui.log-mimic', {name: nm(ev.fromDefId || ev.defId), ally: nm(ev.allyDefId), atk: ev.atk, hp: ev.maxHp})};
  if(ev.type === 'evolve') return {cls:'gold', text:TX('ui.log-evolve', {name: nm(ev.defId), base: nm(ev.fromDefId), atk: ev.atk, hp: ev.hp})};
  { const k2 = sk2LogText(ev, nm); if(k2) return k2.text ? k2 : null; }
  { const w = w2LogText(ev, nm); if(w) return w; }
  { const w = en4LogText(ev, nm); if(w) return w; }
  { const w = s17LogText(ev, nm); if(w) return w; }
  if(ev.type === 'rebuild') return rebuildLogText(ev, nm);
  { const f2 = field2LogText(ev, nm); if(f2) return f2; }
  switch(ev.type){
    case 'play': return {cls:'', text:`${sideLabel(ev.side)} played ${nm(ev.defId)}.`};
    case 'statusEnd': return {cls:'', text: ev.woke ? `${nm(ev.defId)} wakes up.` : `${nm(ev.defId)}: ${STATUS_END_NAMES[ev.status] || ev.status} wears off.`};
    case 'discard': {
      const meta = PITCH_RESOURCE_META[ev.resource] || PITCH_RESOURCE_META.lumber;
      const amt = ev.amount!=null ? ev.amount : 1;
      return {cls:'', text:`${sideLabel(ev.side)} discarded ${nm(ev.defId)} for +${amt} ${meta.glyph}.`};
    }
    case 'draw': return {cls:'', text: ev.side==='A' ? `${sideLabel(ev.side)} drew ${nm(ev.defId)}.` : `${sideLabel(ev.side)} drew a card.`};
    case 'phase': return {cls:'', text: ev.phase==='night' ? '🌙 Night falls.' : ev.phase==='twilight' ? '🌆 Twilight: day and night creatures are both awake.' : '☀️ Day breaks.'};
    case 'wind': return !ev.windy ? {cls:'', text:'🍂 The wind drops for a round.'} : {cls:'', text: `🌬️ Strong wind from side ${ev.from}: Tailwind for its Flyers (Speed 2).`};
    case 'dawn': return {cls:'', text:'🌅 Dawn: both sides draw a card.'};
    case 'remember': return {cls:'gold', text:`🕯️ ${sideLabel(ev.side)} spent ${ev.spent} Echo${ev.spent===1?'':'es'}: ${nm(ev.defId)} returns from the Removal Zone, +${ev.spent}/+${ev.spent}.`};
    case 'cage': return {cls:'', text:`⛓️ ${nm(ev.leaderDefId)} is caged on ${ev.side==='A' ? 'your' : 'the enemy'} board (${ev.hp} HP).`};
    case 'cageBroken': return {cls:'gold', text: ev.owner==='A' ? `🔓 The cage breaks: ${nm(ev.leaderDefId)} is free and joins your side!` : `🔓 The enemy breaks their leader's cage: ${nm(ev.leaderDefId)} joins them.`};
    case 'equip': return {cls:'gold', text:`⚒️ ${nm(ev.defId)} takes up ${nm(ev.equipDefId)}: +${ev.attack}/+${ev.health}.`};
    case 'devour': return {cls:'gold', text:`🫦 ${nm(ev.defId)} devours ${nm(ev.eatenDefId)}: +${ev.attack}/+${ev.health}.`};
    case 'sacrifice': return {cls:'poison', text:`⛧ ${sideLabel(ev.side)} sacrifices ${nm(ev.defId)} to summon ${nm(ev.forDefId)} (${ev.discount} cheaper).`};
    case 'beware': return {cls:'poison', text:`👁️ ${nm(ev.defId)} crawls out of the Removal Zone (${ev.darkness} Darkness).`};
    case 'mindControl': return {cls:'poison', text:`🎭 ${nm(ev.attDefId)} takes control of ${nm(ev.targetDefId)}.`};
    case 'stunPlayer': return {cls:'poison', text:`🔔 ${nm(ev.attDefId)}: ${ev.side==='A' ? 'the enemy skips' : 'you skip'} ${ev.turns>1 ? ev.turns + ' turns' : 'a turn'}.`};
    case 'curse': return {cls:'poison', text:`🜏 The ground under ${nm(ev.targetDefId)} is desecrated: ${ev.total} damage a round to whoever stands there.`};
    case 'curseTick': return {cls:'poison', text:`🜏 ${nm(ev.defId)} burns on cursed ground (${dnLogNum(ev.dmg, ev)}).`};
    case 'exaltTick': return {cls:'heal', text: '✨ ' + TX('ui.eng30-exalt-log', {name: nm(ev.defId), n: ev.heal})};
    case 'tide': if(ev.moonpull) return {cls:'', text:`🌙🌊 ${nm(ev.defId)}'s Moonpull: the Tide comes in. Flood!`};
      return {cls:'', text: ev.tide==='high' ? '🌊🌊 High Tide!' : ev.tide==='flow' ? '🌊 Flood: the tide goes in.' : '🐚 Ebb: the tide goes out.'};
    case 'wash': return ev.spout ? {cls:'', text:`⛲ The spout washes ${nm(ev.targetDefId)} back: +1 Wait${ev.dmg ? `, and ${dnLogNum(ev.dmg, ev)} 💧 water damage` : ''}.`} : {cls:'', text:`🌊 ${nm(ev.defId)} washes ${nm(ev.targetDefId)} back: +1 Wait.`};
    case 'irradiation': { const pts = (ev.points||[]).map(p=> p.kind==='hp' ? '−1 max Health' : p.kind==='atk' ? '−1 Attack' : p.what==='removed' ? `lost ${irrSkillName(p)}` : p.what==='weakened' ? `${irrSkillName(p)} weakened` : p.what==='narrowed' ? `${irrSkillName(p)} narrowed` : `${irrSkillName(p)} −1`);
      return {cls:'', text:`☢️ Radiation eats at ${nm(ev.defId)}: ${pts.join(', ') || 'nothing'}. ${ev.left} token${ev.left===1?'':'s'} left.`}; }
    case 'pounce': return {cls:'', text:`🐾 ${nm(ev.defId)} pounces (${ev.amount}).`};
    case 'positionBeam': return {cls:'', text: ev.lane === 'centre' ? TX('ui.log-position-beam-centre', {name: nm(ev.defId), n: ev.amount}) : ev.lane === 'edge' ? TX('ui.log-position-beam-edge', {name: nm(ev.defId), n: ev.amount}) : TX('ui.log-position-beam-side', {name: nm(ev.defId), n: ev.amount})};
    case 'spell': return {cls:'gold', text:`${sideLabel(ev.side)} cast ${nm(ev.defId)}: ${spellText(getCardDefs()[ev.defId])}`};
    case 'darkCast': return {cls:'', text: ev.on ? TX('ui.log-dark-cast', {name: nm(ev.defId)}) : TX('ui.log-dark-lift')};
    case 'fieldSet': return {cls:'gold', text:`${sideLabel(ev.side)} played ${nm(ev.defId)}: the field changes for ${ev.rounds} rounds.`};
    case 'fieldEnd': return {cls:'', text: ev.back ? 'The played field ends; the ground returns to how it was.' : 'The field clears.'};
    case 'fieldTick': return ev.field==='lavaTide' ? {cls:'', text:`🌋 A lava tide floods the column: ${nm(ev.defId)} takes ${dnLogNum(ev.dmg, ev)} 🔥 fire damage.`} : ev.field==='petrify' ? {cls:'', text:`🪨 ${nm(ev.defId)} turns to stone: no attack this round, and it takes half damage.`} : ev.field==='irradiated' ? {cls:'', text: ev.self ? `☢️ ${nm(ev.defId)} soaks in its own glow: +${ev.tokens||1} Irradiation.` : `☢️ ${nm(ev.srcDefId)} irradiates ${nm(ev.defId)}: +${ev.tokens||0} Irradiation.`} : ev.field==='tideSpout' ? {cls:'', text:`⛲ A tide-spout bursts up through the column${ev.tideIn ? ', and the Tide comes in' : ''}.`} : ev.field==='eruption' ? {cls:'', text:`🌋 The mountain erupts: ${nm(ev.defId)} takes ${dnLogNum(ev.dmg, ev)} 🔥 fire damage.`} : ev.field==='wildfireSweep' || ev.field==='scorchedSweep' ? {cls:'', text: TX('ui.fx-wildfire-sweep-log')}   : ev.field==='wildfire' ? {cls:'', text: TX('ui.fx-wildfire-log', {name: nm(ev.defId), n: dnLogNum(ev.dmg, ev)})}   : ev.field==='scorched' ? {cls:'', text:`🔥 The scorched ground burns ${nm(ev.defId)}: ${dnLogNum(ev.dmg, ev)} 🔥 fire damage.`} : ev.field==='comet' ? {cls:'', text:`☄️ A comet strikes ${nm(ev.defId)}: ${dnLogNum(ev.dmg, ev)} 🔥 fire damage.`} : ev.field==='cometRain' ? {cls:'', text:`☄️ Comets rain down${ev.left ? ` (${ev.left} more round${ev.left===1?'':'s'})` : ' (the last of them)'}.`} : ev.field==='eruptionReset' ? {cls:'', text:`🌋 The mountain settles: its odds reset, and comets will fall for ${ev.comets||3} rounds.`} : ev.field==='immolation' ? {cls:'', text:`🔥 ${nm(ev.srcDefId)} burns ${nm(ev.defId)} for ${dnLogNum(ev.dmg, ev)}.`} : ev.field==='frozen' ? {cls:'', text:`❄️ ${nm(ev.defId)} is chilled: a freeze counter, +${ev.freeze||ev.wait||1} on its clock.`} : ev.field==='heatwave' ? {cls:'', text:`🔥 ${nm(ev.defId)} wilts in the heat (${ev.dmg != null ? dnLogNum(ev.dmg, ev) : 1}).`} : ev.field==='swampFever' ? {cls:'', text:`🤢 ${nm(ev.defId)} catches swamp fever: +1 Poison.`} : ev.field==='freezing' ? {cls:'', text:`🧊 ${nm(ev.defId)} arrives frozen: a freeze counter, +1 on its clock.`} : {cls:'heal', text:`🌧️ ${nm(ev.defId)} heals ${ev.heal}.`};
    case 'overdraw': return {cls:'', text: `${sideLabel(ev.side)} had a full hand — ${nm(ev.defId)} went to the graveyard for +${ev.lumber||1} 🪵.`};
    case 'hit': {
      if(ev.source) return {cls:'', text:`🧪 ${ev.source} dealt ${ev.dmg} to ${nm(ev.targetDefId)}.`};
      if(ev.attDefId === 'castle') return {cls: ev.dmgType==='poison' ? 'poison' : '', text:`🏰 ${ev.side==='A' ? 'Your' : 'The enemy'} bramble hit ${nm(ev.targetDefId)} for ${DMG_NAME[ev.dmgType] ? dmgLogText(ev.dmg, ev.dmgType, ev) : dnLogNum(ev.dmg, ev) + (ev.dmgType && ev.dmgType!=='physical' ? ' ' + ev.dmgType + ' damage' : '')}.`};
      let elemNote = '';
      if(ev.elementalConvert==='poison') elemNote = ` — converted to ${ev.elementalAmount} Poison ☠ instead of direct damage`;
      else if(ev.elementalConvert==='decay') elemNote = ` (also -${ev.elementalAmount} Attack, Decay 🦠)`;
      return {cls:ev.armorBlocked?'armor':'', text:`${nm(ev.attDefId)} hit ${nm(ev.targetDefId)} for ${dmgLogText(ev.dmg, ev.dmgType, ev)}${ev.wet ? ` (Wet ${ev.wet}: +${ev.wet} 💧)` : ''}${ev.armorBlocked?' — blocked to 0 by Armor! 🛡':''}${ev.pierced?' (Pierce — Armor bypassed) 🗡':''}${ev.crit && ev.ambush?' 💥 Crit!':''}${ev.backstab?` 🗡️ Backstab +${ev.backstab}`:''}${ev.festerBonus?` (+${ev.festerBonus} Fester ☠)`:''}${ev.ruptureBonus?` (+${ev.ruptureBonus} Rupture 🩸)`:''}${ev.swipe?' (swipe)':''}${ev.sweep?' (sweep)':''}${elemNote}.`};
    }
    case 'hitHQ': return {cls:'', text:`${nm(ev.attDefId)} struck ${matchState&&matchState.mode==='pc' ? (ev.targetSide==='A'?"Player 1's":"Player 2's") : (ev.targetSide==='A'?'your':'the enemy')} bramble for ${dmgLogText(ev.dmg, ev.dmgType, ev)}${ev.swipe?' (swipe)':''}.`};
    case 'thorns': return {cls:'', text:`${nm(ev.fromDefId)}'s Thorns reflected ${dnLogNum(ev.dmg, ev)} onto ${nm(ev.targetDefId)}. 🌵`};
    case 'reflect': return {cls:'', text:`${nm(ev.fromDefId)}'s Reflect threw ${dnLogNum(ev.dmg, ev)} damage back at ${nm(ev.targetDefId)}. 🪞`};
    case 'pierceHQ': return {cls:'', text:`${nm(ev.attDefId)}'s Puncture went through for ${ev.dmg} bonus damage to ${matchState&&matchState.mode==='pc' ? (ev.targetSide==='A'?"Player 1's":"Player 2's") : (ev.targetSide==='A'?'your':'the enemy')} bramble. 🗡`};
    case 'overwhelmHQ': return {cls:'', text:`${nm(ev.attDefId)}'s Stampede carried ${ev.dmg} bonus damage into ${matchState&&matchState.mode==='pc' ? (ev.targetSide==='A'?"Player 1's":"Player 2's") : (ev.targetSide==='A'?'your':'the enemy')} bramble. 🐘`};
    case 'gash': return {cls:'bleed', text:`${nm(ev.attDefId)}'s Gash tore into ${nm(ev.targetDefId)} for +${ev.amount} bleed. 🩸`};
    case 'dynamite': return {cls:'', text:`🧨 ${nm(ev.defId)}'s dynamite goes off: ${ev.amount} damage to ${ev.hits} card${ev.hits===1?'':'s'} around it!`};
    case 'deflect': return {cls:'', text: ev.helmetGone ? TX('ui.eng27-log-helmet', {name: nm(ev.defId)}) : `🪖 The shot glances off ${nm(ev.defId)}'s helmet.`};
    case 'fuse': return null;
    case 'blindMiss': return {cls:'', text: ev.night ? `${nm(ev.attDefId)} can't see in the dark and misses! 🌙` : `${nm(ev.attDefId)} swings blindly and misses! 👁`};
    case 'tipsySwing': return {cls:'', text: ev.miss ? `${nm(ev.attDefId)} stumbles ${ev.drift<0?'left':'right'} into thin air 🍺` : `${nm(ev.attDefId)} lurches ${ev.drift<0?'left':'right'} and swings there instead 🍺`};
    case 'confusedWhiff': return {cls:'', text:TX('ui.log-confused-fumbles', {name: nm(ev.defId)})};
    case 'poisonTick': return {cls:'poison', text:`${nm(ev.defId)} took ${dnLogNum(ev.dmg, ev)} ☠️ poison damage. 🫧`};
    case 'penance': return {cls:'poison', text:`⛧ Penance for ${nm(ev.defId)}: ${ev.side==='A' ? 'your' : 'the enemy'} bramble pays ${ev.dmg != null ? ev.dmg : ev.amount}.`};
    case 'bloodTithe': return {cls:'bleed', text: ev.castle ? `⛧ Blood Tithe for ${nm(ev.defId)}: ${ev.side==='A' ? 'your' : 'the enemy'} bramble pays ${ev.dmg != null ? ev.dmg : ev.amount}.` : `⛧ Blood Tithe for ${nm(ev.defId)}: ${nm(ev.targetDefId)} takes ${ev.dmg != null ? ev.dmg : ev.amount}.`};
    case 'decayTick': return {cls:'poison', text:`${nm(ev.defId)} decayed for ${dnLogNum(ev.dmg, ev)} damage and -${ev.atk} Attack. 🦠`};
    case 'bleedTick': return {cls:'bleed', text:`${nm(ev.defId)} took ${dnLogNum(ev.dmg, ev)} 🩸 bleed damage. 🩸`};
    case 'rampart': return {cls:'', text:TX('ui.en3-log-rampart', {name: nm(ev.defId), n: ev.dmg != null ? ev.dmg : ev.share, b: ev.bramble != null ? ev.bramble : 0})};
    case 'brambleArmor': return {cls:'', text:TX('ui.en3-log-bramble-armor', {name: nm(ev.defId)})};
    case 'fortify': return {cls:'', text:TX('ui.e22-log-fortify', {name: nm(ev.defId), x: e22FortifyText(ev.parts)})};
    case 'boomerangThrow': return {cls:'quick', text:TX('ui.en3-log-boom-miss', {name: nm(ev.defId)})};
    case 'arrow': if(ev.style === 'drop') return {cls:'', text: ev.targetDefId ? TX('ui.bx-log-drop', {name: nm(ev.defId), target: nm(ev.targetDefId)}) : TX('ui.bx-log-drop-bramble', {name: nm(ev.defId)})};
      return {cls:'', text:`${nm(ev.defId)} looses ${ev.fire ? 'a flaming arrow 🔥🏹' : ev.ice ? 'an icy arrow 🧊🏹' : ev.volley ? 'a volley arrow 🏹' : ev.twin ? 'a twin shot 🏹🏹' : 'an arrow 🏹'}${ev.targetDefId ? ' at ' + nm(ev.targetDefId) : ' at the bramble'}`};
    case 'bolt': return {cls:'', text:`${nm(ev.defId)} spits ${({fire:'a fire bolt 🔥', acid:'an acid bolt 🧪', poison:'venom 🐍'  , ice:'an ice bolt ❄️', shock:'a shock bolt ⚡', water:'a water bolt 💧'  })[ev.element] || 'a bolt'}${ev.targetDefId ? ' at ' + nm(ev.targetDefId) : ' at the bramble'}`};
    case 'powder': return {cls: ev.element === 'poison' ? 'poison' : '', text:TX(ev.element === 'poison' ? 'ui.powder-log-poison' : ev.element === 'paralysis' ? 'ui.powder-log-paralysis'   : 'ui.powder-log-sleep', {name: nm(ev.defId), target: nm(ev.targetDefId)})};
    case 'boonFire': return {cls:'', text:TX('ui.df3-log', {boon: boonName(ev.boon), name: nm(ev.defId)})};
    case 'bossGimmick': return {cls:'', text:TX('ui.c11-' + ev.gimmick + '-log', {name: ev.defId ? nm(ev.defId) : '', n: ev.dmg || ev.heal || ev.shield || ev.shieldLost || ''})};
    case 'revive': return {cls:'gold', text:TX('ui.log-revive', {name: nm(ev.defId)})};
    case 'quiet': return ev.defId ? {cls:'', text:TX('ui.log-quiet-stills', {name: nm(ev.defId)})} : null;
    case 'collapseIn': return {cls:'', text:`${nm(ev.defId)} falls into the center from the ${ev.fromSide}. ➡`};
    case 'death': return {cls:'', text:`${nm(ev.defId)} died.`};
    case 'spawn': return ev.cause==='shieldCall' ? {cls:'', text:`A ${nm(ev.defId)} drops into place. 🛡️`} : ev.kind === 'muster' ? {cls:'', text:TX(ev.nearUid == null ? 'ui.log-muster-foe' : 'ui.log-muster', {by: ev.byDefId ? nm(ev.byDefId) : '', name: nm(ev.defId)}) + ' 🎺'} : {cls:'', text:`${nm(ev.defId)} ×${ev.count} spawned. 🐝`};
    case 'gold': return {cls:'gold', text:`${nm(ev.defId)} generated +${ev.amount} 🪙.`};
    case 'grace': return {cls:'grace', text:`${nm(ev.defId)} generated +${ev.amount} 🕊️.`};
    case 'devilry': return {cls:'devilry', text:`${nm(ev.defId)} generated +${ev.amount} ★.`};
    case 'stone': return {cls:'gold', text:`${nm(ev.defId)} generated +${ev.amount} 🪨.`};
    case 'lumber': return ev.rule ? {cls:'gold', text:`🪵 Timber Fair: ${sideLabel(ev.side)} gains +${ev.amount} Lumber.`} : ev.cause==='worthyDeath' ? {cls:'gold', text:`${nm(ev.defId)}'s fall gives ${sideLabel(ev.side)} +${ev.amount} 🪵.`}   : {cls:'gold', text:`${nm(ev.defId)} generated +${ev.amount} 🪵.`};
    case 'metal': return {cls:'gold', text:`${nm(ev.defId)} brought up +${ev.amount} 🔩 Metal.`};
    case 'uranium': return {cls:'gold', text:`${nm(ev.defId)} gave off +${ev.amount} ☢️ Uranium.`};
    case 'friction': return {cls:'', text:`${nm(ev.attDefId)} ground against ${nm(ev.targetDefId)} for ${dnLogNum(ev.dmg, ev)} (Friction ⚙️).`};
    case 'elementalEnergy': return {cls:'gold', text:`${nm(ev.defId)} generated +${ev.amount} ✨.`};
    case 'heal': if(ev.cause === 'nurse' || ev.cause === 'nursing') return {cls:'heal', text:TX('ui.eng52-log-nurse', {name: nm(ev.attDefId), target: nm(ev.targetDefId), n: ev.amount})};
      return {cls:'heal', text:`${ev.source ? '🧪 ' + ev.source : nm(ev.attDefId)} healed ${nm(ev.targetDefId)} for ${ev.amount} HP. 💚`};
    case 'chainBreak': return {cls:'gold', text:`${nm(ev.defId)}'s chains snapped — free to act again! ⛓`};
    case 'bounty': return {cls:'gold', text:`Bounty: ${nm(ev.fromDefId)} fell, ${sideLabel(ev.side)} gains +${ev.amount} 🪵.`};
    case 'suddenDeath': return {cls:'', text: ev.stage >= 2 ? `☠️ Sudden death II (round ${ev.round}): any damage to a bramble destroys it.` : `☠️ Sudden death (round ${ev.round}): any hit on a unit kills it, even one Armor would stop.`};
    case 'fullMoonRise': return {cls:'', text:'🌕 The full moon rises.'};
    case 'sap': return {cls:'heal', text:`${nm(ev.attDefId)} drained ${ev.amount} HP from the hit. 🩹`};
    case 'exile': return {cls:'exile', text:`${nm(ev.defId)} was exiled from ${ev.zone}. 🌫`};
    case 'render': return ev.daunt ? {cls:'', text:'😨 ' + TX('ui.en8-log-render', {name: nm(ev.attDefId), target: nm(ev.targetDefId), n: ev.amount})}   : {cls:'', text:`${nm(ev.attDefId)} lowered ${nm(ev.targetDefId)}'s Attack by ${ev.amount}. 📉`};
    case 'evaded': return {cls:'', text: ev.reason === 'smoke' ? `${nm(ev.attDefId)} swings into the smoke and misses ${nm(ev.targetDefId)}! 🌫️` : `${nm(ev.targetDefId)} evaded ${nm(ev.attDefId)}'s attack! 🌀`};
    case 'statusFx': {
      { const castleTxt = {logjam: ()=> `🪵 The Logjam holds up ${nm(ev.targetDefId)}: +${ev.amount} Wait.`, castleBolt: ()=> `🏹 A ballista bolt flies at ${nm(ev.targetDefId)} (${ev.amount}).`,
          castleThorns: ()=> `🌿 The Thorn Cage cuts ${nm(ev.targetDefId)} (${ev.amount}).`, herbHeal: ()=> `⚗️ The Herb Refinery mends ${nm(ev.targetDefId)} (+${ev.amount}).`,
          herbBane: ()=> TX('ui.eng28-herb-log', {name: nm(ev.targetDefId), n: ev.amount})  , castleSpawn: ()=> `🏰 ${ev.amount > 1 ? ev.amount + '× ' : ''}${nm(ev.targetDefId)} ${ev.amount > 1 ? 'pour' : 'slips'} out of the bramble.`}[ev.kind];
        if(castleTxt) return {cls: ev.kind==='herbHeal' ? 'heal' : '', text: castleTxt()}; }
      if(ev.kind === 'ctxSkill') return null;
      if(ev.kind === 'hugeLock') return {cls:'', text: TX(ev.gorge ? 'ui.sknew1-log-gorge' : 'ui.bloom2-log-huge', {name: nm(ev.targetDefId)})};
      if(ev.kind === 'exposedHit') return {cls:'', text:`🎯 ${nm(ev.targetDefId)} is Exposed: ${ev.crit === false ? 'the swing had crit already' : 'a crit'}, 1 counter used${ev.amount ? ` (${ev.amount} left)` : ' (none left)'}.`};
      if(ev.kind === 'creativity') return {cls:'', text:TX('ui.creativity-log', {who: nm(ev.attDefId), target: nm(ev.targetDefId), n: ev.amount||1})};
      if(ev.kind === 'prayer') return ev.offering ? {cls:'', text:TX('ui.prayer-offer-log', {name: nm(ev.targetDefId)})} : null;
      if(ev.kind === 'exposeFade') return {cls:'', text:`🎯 No enemy units left to strike ${nm(ev.targetDefId)}: its Expose ${ev.amount > 1 ? ev.amount + ' counters fade' : 'counter fades'}.`};
      { const u = ui32FieldLog(ev, nm); if(u) return u; }
      const kindText = {
        surge: `surges with the mountain's fire: +${ev.atk} Attack, +${ev.hp} Health 🌋`,
        poison: `poisoned ${nm(ev.targetDefId)} (+${ev.amount} ☠)`,
        expose: `exposed ${nm(ev.targetDefId)} 🎯 (+1 damage from its next ${ev.amount||1} hit${(ev.amount||1)===1 ? '' : 's'}, and they can't miss)`,
        stun: `stunned ${nm(ev.targetDefId)} 💫`,
        debuffAttack: `lowered ${nm(ev.targetDefId)}'s Attack by ${ev.amount}`,
        scar: `scarred ${nm(ev.targetDefId)} (+${ev.amount} 🗡)`,
        armorShred: `stripped ${ev.amount} Armor from ${nm(ev.targetDefId)} for good 🛡`,
        daunt: `daunted ${nm(ev.targetDefId)}: −${ev.amount} Attack until the end of next round 😨`,
        recoil: `took ${dnLogNum(ev.amount, ev)} recoil from its own swing 💢`,
        spite: `lashed back at ${nm(ev.targetDefId)} for ${ev.amount} (Spiteful) 😠`,
        counter: `counterattacked ${nm(ev.targetDefId)} for ${ev.amount} ↩️`,
        cleanse: ev.amount ? `cleansed ${ev.amount} ailment${ev.amount===1?'':'s'} ✨` : `cleansed itself of all ailments ✨`,
        stanch: `stopped ${ev.amount} Bleed with its healing 🩹`,
        healPoison: `healed away ${ev.amount} Poison${ev.left ? ` (${ev.left} left)` : ''} before any Health ☠`,
        shieldCall: `called a Guardian shield in front of ${nm(ev.targetDefId)} 🛡️`,
        grit: `toughened up from the fight (+${ev.amount}⚔) 💪`,
        shellUp: TX('ui.fix9-shell-log', {n: ev.amount}),
        unitShield: ev.attUid === ev.targetUid ? `raised a Shield: +${ev.amount} temporary Health (${ev.total} in all) 💠` : `shielded ${nm(ev.targetDefId)}: +${ev.amount} temporary Health 💠`,
        cower: ev.mode === 'flee' ? `was hit last turn and backs off${ev.amount ? ` (+${ev.amount} Health)` : ''} 🫣` : `was hit last turn and hides in its shell: attacks can't hurt it this turn 🫣`,
        ichor: `splashed ${nm(ev.targetDefId)} with corrosive blood: ${dnLogNum(ev.amount, ev)} 🧪 acid${ev.armor ? ', −1 Armor' : ''}, Bleed 1 🧪`,
        shellDown: `came out of its shell 🐚`,
        swimmer: skillHiddenNow('swimmer') ? `strikes again, quick as a flash ❔` : `rode the Flood for a quick attack 🏊`,
        phaseGrow: (()=>{ const ph = ev.phase, hid = ph === 'night' ? skillHiddenNow('nocturnal') : ph === 'twilight' ? (skillHiddenNow('crepuscular') || skillHiddenNow('nocturnal') || skillHiddenNow('diurnal')) : skillHiddenNow('diurnal'), st = `+${ev.amount||0}⚔${ev.hp ? ' +' + ev.hp + '❤' : ''}`;
          return hid ? `grows stronger (${st}) ❔` : `grows stronger ${ph === 'night' ? 'in the night' : ph === 'twilight' ? 'in the twilight' : 'in the sun'} (${st}) ${ph === 'night' ? '🌙' : ph === 'twilight' ? '🌆' : '☀️'}`; })(),
        phaseFade: `loses that extra strength again`,
        tailwind: ev.quick ? `caught the Tailwind: Speed 2 this round 🪁` : `caught the Tailwind for an extra turn 🪁`,
        coffee: ev.twice ? TX('ui.e11-log-coffee') : `downed a coffee (Wait −${ev.amount}) ☕`,
        chilli: `ate a chilli: +${ev.amount}⚔, and its attacks burn now 🌶️🔥`,
        chilliBurn: `is very hot from its chilli: ${dnLogNum(ev.amount, ev)} damage 🌶️`,
        rocket: `launched a rocket 🚀`,
        shed: `shed its skin and came out stronger (+1/+1) 🐍`,
        wither: `withered ${nm(ev.targetDefId)} (−${ev.amount} max Health a round for 3 rounds, no healing) 💀`,
        avalancheWait: `buried ${nm(ev.targetDefId)} in snow (+${ev.amount} Wait) 🏔️`,
        bludgeon: `bludgeoned ${nm(ev.targetDefId)}: its ${({armor:'Armor', flying:'Flying', swimmer:'Swimmer', burrow:'Burrow'})[ev.broke] || ev.broke} is broken 🔨`,
        coffeeCrash: `crashed after its coffee and dozes off 😴`,
        inspired: TX('ui.eng21-log-inspired', {target: nm(ev.targetDefId), n: ev.tokens != null ? ev.tokens : ev.amount, atk: ev.amount}),
        inspiredSpent: TX('ui.eng21-log-insp-spent', {atk: ev.amount}),
        frostbite: `grew stronger in the frost (+${ev.amount}/+${ev.amount}) 🥶`,
        permafrost: ev.held ? TX('ui.fb2-log-held') : TX('ui.fb2-log-lay', {name: nm(ev.targetDefId)}),
        firstBlood: `drew first blood this round (+${ev.amount}) 🩸`,
        octolash: `lashed out at ${ev.amount} units 🐙`,
        blind: `blinded ${nm(ev.targetDefId)} 👁 (its attacks miss half the time)`,
        tipsy: `made ${nm(ev.targetDefId)} Tipsy 🍺`,
        confuse: `Confused ${nm(ev.targetDefId)} ❓`,
        shock: `shocked ${nm(ev.targetDefId)} ⚡ (+50% damage taken)`,
        corrode: `corroded ${nm(ev.targetDefId)}'s Attack by ${ev.amount} 🧪`,
        freeze: `froze ${nm(ev.targetDefId)} ❄ (skips its next action)`,
        sleep: `put ${nm(ev.targetDefId)} to sleep 💤 (skips its next action, breaks on damage)`,
        paralyze: `paralyzed ${nm(ev.targetDefId)} ⚡ (may skip each round while active)`,
        stunOnHit: `stunned ${nm(ev.targetDefId)} 💫 (skips this round)`,
        stagger: `staggered ${nm(ev.targetDefId)} 💢 (-50% damage dealt)`,
        berserk: `flew into a berserk rage (+${ev.amount}⚔) 😡`,
        momentum: `surged with Momentum after the kill (+${ev.amount}⚔) ⌰`,
        bloodlust: `drew blood and its Bloodlust grows (+${ev.amount}⚔${ev.total != null ? `, ${ev.total}/${ev.max} so far` : ''}) 🩸`,
        bleed: `bled ${nm(ev.targetDefId)} (+${ev.amount} 🩸)`,
        esprit: `grew stronger from a new ally's arrival (+${ev.amount}⚔${ev.hp ? ' +'+ev.hp+'❤' : ''}) 🤝`,
        pack: `arrives with its pack (+${ev.amount}❤) 🐺`,
        sacrificed: `is sacrificed 🦷`,
        nullify: `nullifies ${nm(ev.targetDefId)}: no reaction from that hit${ev.killed ? `, and it goes to the ${EXILE_ZONE_NAME}` : ''} 🚫`,
        thaw: ev.left ? `thaws a little (${ev.left} freeze counter${ev.left===1?'':'s'} left) ❄` : `thaws out ❄`,
      }[ev.kind] || ev.kind;
      if(kindText === ev.kind) return null;
      const cls = ev.kind==='poison' || ev.kind==='corrode' ? 'poison' : ev.kind==='bleed' ? 'bleed' : (ev.kind==='cleanse' || ev.kind==='grit' || ev.kind==='berserk' || ev.kind==='momentum' || ev.kind==='esprit') ? 'heal' : '';
      return {cls, text:`${nm(ev.attDefId)} ${kindText}.`};
    }
    case 'explode': return {cls:'exile', text:`${nm(ev.defId)}'s fuse ran out — 💣 ${ev.dmg} damage to ${ev.targetUid? nm(ev.targetDefId) : (ev.targetSide==='A'?'your bramble':'the enemy bramble')}!`};
    case 'namedBuff': if(!(ev.amount > 0) && ev.amount2 > 0) return {cls:'gold', text:TX('ui.fxaud2-log-armourer', {a: nm(ev.attDefId), t: nm(ev.targetDefId), hp: ev.amount2})};
      return {cls:'gold', text:`${nm(ev.attDefId)} buffed ${nm(ev.targetDefId)} +${ev.amount}⚔${ev.amount2?`/+${ev.amount2}❤`:''}. 🐝`};
    case 'ready': return {cls:'', text:`${nm(ev.defId)} is ready to fight.`};
    case 'frenzy': return {cls:'quick', text:ev.twin ? `${nm(ev.attDefId)} strikes twice! ⚔⚔` : `${nm(ev.attDefId)} is in a frenzy: it strikes again! 🔥`};
    case 'skipTurn': {
      const reasonText = {
        reload: 'is still reloading and sits this round out. 🔃',
        stunned: 'is stunned and can\'t act this round. 💫',
        frozen: 'is frozen solid and can\'t act. ❄',
        asleep: 'is fast asleep and can\'t act. 💤',
        paralyzed: 'is paralyzed and fails to act this round. ⚡',
        chained: 'is still chained and can\'t act. ⛓',
        shell: 'is recovering in its shell and can\'t act. 🐚',
        cower: 'was hit last turn and cowers this turn. 🫣',
        petrified: 'is turned to stone and can\'t act. 🪨',
        bound: 'is Bound and can\'t attack this round. 🪢',
        pinned: TX('ui.e14-log-pinned-skip'),
        lassoed: TX('ui.eng15-log-lassoed-skip'),
        playingDead: TX('ui.eng33-log-playing-dead-skip'),
        constricted: TX('ui.eng36-log-constricted-skip'),
        zeroAttack: 'has no Attack left to swing with.',
      }[ev.reason] || 'can\'t act this round.';
      return {cls:'', text:`${nm(ev.defId)} ${reasonText}`};
    }
    case 'raidAlly': return {cls:'gold', text:`🤝 ${ev.name} plays ${nm(ev.defId)} into your ${ev.where}.`};
    case 'raidBossUnit': return {cls:'', text:`👑 The boss sends in ${nm(ev.defId)}: ${ev.hp} Health${ev.bonus ? ` (+${ev.bonus} from the raid's might)` : ''} (less the more the raid has pounded it).`};
    case 'raidCommons': return {cls:'', text:`🐙 The boss calls in ${(ev.defIds||[]).map(nm).join(' and ')} behind its lines.`};
    case 'raidBossPlay': return {cls:'', text: ev.row === 2 ? TX('ui.raid-boss-play-back', {card: nm(ev.defId)}) : TX('ui.raid-boss-play-mid', {card: nm(ev.defId)})};
    case 'boomerangReturn': return {cls:'quick', text:`${nm(ev.defId)}'s boomerang comes back around! 🪃`};
    case 'raidLastTurn': return {cls:'gold', text: ev.coop ? '🌊 ' + TX('ui.rb2-last-turn')   : `🌊 Last turn (${ev.round}): the tide turns after this one and the raid ends, whatever the brambles' Health.`};
    case 'raidSmack': { if(ev.front) return {cls:'', text: `💥 ${ev.name} sweeps your front row for ${ev.dmg} each.`};
      const name = ev.name, dmg = ev.dmg, hits = ev.hits, s = ev.hits === 1 ? '' : 's';
      return {cls:'', text: !hits ? TX('ui.raid-smack-bramble', {name, dmg}) : ev.kind !== 'row' ? TX('ui.raid-smack-column', {name, dmg, hits, s})
        : ev.row === 2 ? TX('ui.raid-smack-row-back', {name, dmg, hits, s}) : ev.row === 1 ? TX('ui.raid-smack-row-middle', {name, dmg, hits, s}) : TX('ui.raid-smack-row-front', {name, dmg, hits, s})}; }
    case 'advance': return {cls:'', text:`⬆ ${sideLabel(ev.side)==='You' ? 'Your' : sideLabel(ev.side)+"'s"} ${nm(ev.defId)} steps up to the ${ev.to === 0 ? 'front' : 'middle'} row.`};
    case 'boomerangWhiff': return {cls:'', text:`🪃 Whiff! ${nm(ev.defId)}'s boomerang finds nothing on the way back.`};
    case 'boomerangCaught': return {cls:'', text:`🪃 ${nm(ev.defId)} catches the boomerang.`};
    case 'fastForward': return {cls:'', text:`${nm(ev.defId)} fast-forwards ${ev.n} turn${ev.n===1?'':'s'}! ⏩`};
    case 'sweepWhiff': return {cls:'', text:`${nm(ev.attDefId)} sweeps at the empty ${ev.dir} side and hits nothing. 🧹`};
    case 'swipeLumber': return {cls:'', text:`${nm(ev.attDefId)} swipes ${ev.amount} Lumber! 🫳🪵`};
    case 'converge': return {cls:'', text:`${nm(ev.defId)} pulls ${ev.targetSide===ev.side ? 'its own' : 'the enemy'} line together! 🧲`};
    case 'roundStart': return {cls:'', text:`— Round ${ev.round} —`};
    case 'swapPositions': return {cls:'', text:`${nm(ev.attDefId)} scurries ${nm(ev.aDefId)} and ${nm(ev.bDefId)} out of position! 🔀`};
    case 'forkSwing': { const k = ev.kind === 'pitchfork' ? '🔱 Pitchfork' : ev.kind === 'trident' ? '🔱 Trident' : '⇔ Fork', n = (ev.lines||[]).filter(l=> l.targetUid != null).length;
      return {cls:'', text:`${k}: ${nm(ev.attDefId)} swings once${ev.aim ? ` (aimed ${ev.aim})` : ''}, ${ev.kind === 'pitchfork' ? 4 : ev.kind === 'trident' ? 3 : 2} prongs${n ? `, ${n} striking a unit` : ''}${(ev.lines||[]).some(l=> l.castle) ? ', the middle one at the bramble' : ''}.`}; }
    case 'crabClaw': return {cls:'', text: ev.whiff ? `🦞 ${nm(ev.attDefId)} pinches at thin air: nobody beside the unit in front.` : ev.dir === 'castle' ? `🦞 ${nm(ev.attDefId)} has nobody to either side: its claws reach past into the bramble!` : `🦞 ${nm(ev.attDefId)} pinches to the ${ev.dir}!`};
    case 'charge': return {cls: ev.fired ? 'gold' : '', text: ev.start ? `⏲️ ${nm(ev.defId)} starts charging (${ev.left}).` : ev.fired ? `⏲️ ${nm(ev.defId)}'s charge goes off!` : `⏲️ ${nm(ev.defId)} charges… ${ev.left} to go.`};
    case 'restless': return {cls:'', text:`👣 ${nm(ev.defId)} can't keep still: it moves ${ev.to > ev.from ? 'right' : 'left'}${ev.swapUid != null ? ', swapping places' : ''}.`};
    case 'tornado': return {cls:'', text:`🌪️ ${nm(ev.attDefId)}'s Tornado whirls the enemy row${(ev.hits||[]).length ? ` and flings ${(ev.hits||[]).length} unit${(ev.hits||[]).length===1?'':'s'}` : ''}!`};
    case 'avalanche': return {cls:'', text:`🏔️ ${nm(ev.attDefId)}'s Avalanche buries ${(ev.hits||[]).length} enemy unit${(ev.hits||[]).length===1?'':'s'}: ${ev.n} cold damage and +1 Wait.`};
    case 'tsunami': return {cls:'', text:`🌊 ${nm(ev.attDefId)}'s Tsunami washes the enemy back (+1 Wait)${(ev.hits||[]).length ? `; ${(ev.hits||[]).length} that can't swim take${(ev.hits||[]).length===1?'s':''} ${ev.n}` : ''}.${ev.tideStarted ? ' The Tide starts.' : ''}`};
    case 'dragonLightning': return {cls:'', text:`🐉⚡ Red lightning from ${nm(ev.attDefId)} strikes ${(ev.uids||[]).length} unit${(ev.uids||[]).length===1?'':'s'} for ${ev.n} each!`};
    case 'burnTick': return {cls:'poison', text: '🔥 ' + TX('ui.eng20-log-burn', {name: nm(ev.defId), n: ev.dmg||0})};
    case 'witherTick': return {cls:'poison', text:`💀 ${nm(ev.defId)} withers: −${ev.n} max Health${ev.left ? ` (${ev.left} more round${ev.left===1?'':'s'})` : ' (the Wither fades)'}.`};
    case 'hatch': return {cls:'', text:`🥚 ${sideLabel(ev.side)==='You' ? 'Your' : sideLabel(ev.side)+"'s"} ${nm(ev.fromDefId)} cracks open: out comes ${nm(ev.defId)}!`};
    case 'wave': { const who = ev.awash ? TX('ui.fxaud2-who-currents') : `${nm(ev.attDefId)}'s Wave`, cols = ev.cols > 1 ? ` ${ev.cols} columns` : '';
      return {cls:'', text: ev.bob ? `〰️ ${who} lifts ${nm(ev.targetDefId)}, but it's boxed in: it bobs in place.` : ev.blocked ? `〰️ ${who} breaks on ${nm(ev.targetDefId)}: no room to push it ${ev.dir}.`
        : ev.crashUid != null && !(ev.cols > 0) ? `〰️ ${who} slams ${nm(ev.targetDefId)} ${ev.dir} into the unit beside it!`
        : `〰️ ${who} ${ev.awash ? 'washes' : 'pushes'} ${nm(ev.targetDefId)} ${ev.dir}${cols}${ev.bounced ? ' (the edge turned it back)' : ''}${ev.swapUid != null ? ' (they swap places)' : ''}${ev.crashUid != null ? ', into another unit' : ''}!`}; }
    case 'anchorHold': return null;
    case 'washCrash': return {cls:'', text:`💥 Crash! ${nm(ev.defId)} and ${nm(ev.otherDefId)} each take ${ev.n} (${dnLogNum(ev.dmg, ev)} and ${dnLogNum(ev.otherDmg, ev, ev.otherMods || null)}).`};
    case 'fireball': return {cls:'', text: ev.castle ? `🟠 ${nm(ev.attDefId)} hurls a fireball at the bramble!` : `🟠 ${nm(ev.attDefId)} hurls a fireball: it bursts over ${(ev.uids||[]).length} enemy unit${(ev.uids||[]).length===1?'':'s'} for ${ev.n} fire each!`};
    case 'meteor': return {cls:'', text: ev.castle ? `☄️ ${nm(ev.attDefId)} calls down a meteor on the bramble!` : `☄️ ${nm(ev.attDefId)} calls down a meteor: ${ev.n} to the unit it lands on${(ev.sideUids||[]).length ? `, ${ev.sideN} to ${(ev.sideUids||[]).length} beside it` : ''}. The crater burns.`};
    case 'meteorBurn': return {cls:'', text: ev.uid != null ? `☄️ The meteor's crater burns ${nm(ev.defId)} for ${dnLogNum(ev.dmg, ev)}${ev.left ? '' : ' (the fire goes out)'}.` : `☄️ The meteor's crater smoulders${ev.left ? '' : ' out'}.`};
    case 'banana': return {cls: ev.action === 'eat' ? 'heal' : '', text: ev.action === 'eat' ? `🍌 ${nm(ev.defId)} ${ev.bananarang ? 'catches its bananarang and eats it' : 'eats its banana'}${ev.amount > 0 ? ` (+${ev.amount} Health)` : ''}.` : `🍌 ${nm(ev.defId)} throws a banana at ${ev.castle ? 'the bramble' : nm(ev.targetDefId)} (${ev.n})!`};
    case 'durian': return {cls:'', text:`${nm(ev.defId)} eats a durian: Thorns +1 (Thorns ${ev.thorns} now). 🌵`};
    case 'psychic': return {cls:'', text: ev.immune ? `💭 ${nm(ev.attDefId)}'s psychic blast finds no mind in ${nm(ev.targetDefId)}.` : `💭 ${nm(ev.attDefId)}'s mind lashes ${nm(ev.targetDefId)} for ${dnLogNum(ev.dmg, ev, ev.dampened ? ['resist'] : null)} 💭 psychic damage.`};
    case 'smokeBomb': return {cls:'', text: ev.ally ? `💣💨 ${nm(ev.defId)} throws a smoke bomb: ${nm(ev.targetDefId)} hides in the smoke (attacks at it miss 1 in 2).` : ev.effect === 'blind' ? `💣💨 ${nm(ev.defId)} throws a smoke bomb in ${nm(ev.targetDefId)}'s face: Blinded!` : `💣💨 ${nm(ev.defId)} throws a smoke bomb at ${nm(ev.targetDefId)}, who sniffs its way through it.`};
    case 'electricity': return {cls:'', text:`🔌 ${nm(ev.attDefId)}'s hit ${ev.arcUid != null ? 'arcs to the unit beside it' : 'crackles'}!`};
    case 'chainLightning': return {cls:'', text:`🌩️ Chain lightning from ${nm(ev.attDefId)}'s hit ${(ev.uids||[]).length ? `jumps to ${(ev.uids||[]).length} more unit${(ev.uids||[]).length===1?'':'s'}` : 'finds nobody beside it'}!`};
    case 'shieldSoak': if(ev.crack) return {cls:'', text: TX('ui.m1e-log-crack', {a: nm(ev.attDefId), t: nm(ev.defId), n: ev.soaked})}; return {cls:'', text:`💠 ${nm(ev.defId)}'s Shield soaks ${ev.soaked}${ev.left ? ` (${ev.left} left)` : ' and breaks'}.`};
    case 'earthquake': return ev.landslide ? {cls:'', text:`⛰️ ${nm(ev.defId)} falls in a Landslide: ${ev.amount} damage to the enemy facing it and both its neighbours.`}
      : {cls:'', text:`🌋 ${nm(ev.defId)}'s Earthquake shakes the field: ${ev.amount} damage to every other unit on the ground (Flyers are spared).`};
    case 'itemUsed': { const d = ITEM_DEFS[ev.item] || {icon:'🎒', name:'an item'}; return {cls: ev.item === 'firepot' || ev.item === 'caltrops' ? '' : 'heal', text:`🎒 You use ${d.icon} ${d.name}: ${itemResultText(ev.item, ev.r)}`}; }
    case 'matchResult': {
      const pc = matchState && matchState.mode === 'pc', why = {surrender:' The enemy surrenders.', cap:' The round limit is reached.', stalled:' Neither side can break through.', raidTime:' The raid’s time is up.'}[ev.reason] || '';
      if(ev.reason === 'raidTime') return {cls:'gold', text: matchState && matchState.coop ? `🌊 ${TX('ui.ar3-floor-time')}` : `🌊 The tide turns: the raid ends after ${(matchState && matchState.raidRoundCap) || ev.round || ''} turns. You score what you dealt.`};
      if(ev.winner === 0) return {cls:'gold', text:`🤝 Draw.${why}`};
      if(pc) return {cls:'gold', text:`🏆 ${ev.winner === 1 ? 'Player 1' : 'Player 2'} wins!${why}`};
      return ev.winner === 1 ? {cls:'gold', text:`🏆 Victory! ${ev.castle ? 'The enemy bramble falls.' : 'You win.'}${why}`} : {cls:'', text:`💀 Defeat. ${ev.castle ? 'Your bramble falls.' : 'The enemy wins.'}${why}`};
    }
    case 'bleedFade': return ev.left > 0 ? null : {cls:'', text:`${nm(ev.defId)}: ${STATUS_END_NAMES.bleed || 'Bleed'} wears off.`};
    case 'moon': { const mp = MOON_PHASES[ev.phase] || MOON_PHASES[0]; return {cls:'', text:`${mp[0]} ${mp[1]} tonight.`}; }
    case 'castleRegen': return {cls:'heal', text:TX('ui.bugsweep1-log-mend', {n: ev.amount})};
    case 'rally': { const k = (ev.uids || []).length; return {cls:'', text:TX('ui.bugsweep1-log-rally', {name: nm(ev.defId), n: k, s: k === 1 ? '' : 's', atk: ev.amount})}; }
    case 'dampened': return {cls:'', text:TX('ui.bugsweep1-log-dampened')};
    case 'kingSlayer': case 'tempSoak': case 'triggerCapped': return null;
    default: return (ev.dmg > 0 && (ev.defId || ev.targetDefId)) ? {cls:'', text:`${nm(ev.targetDefId || ev.defId)} took ${ev.dmg} damage.`} : {cls:'', text: ev.type};
  }
}
function armOnFrames(fn){ try{ requestAnimationFrame(()=> requestAnimationFrame(()=>{ try{ fn(); }catch(e){} })); }catch(e){ try{ fn(); }catch(_){} } }
function playEarthquake(tier){
  const el = document.querySelector('.battlefield');
  if(!el) return;
  el.classList.remove('earthquake', 'earthquake-big'); void el.offsetWidth;
  el.classList.add('earthquake'); if(tier >= 4) el.classList.add('earthquake-big');
  setTimeout(()=> el.classList.remove('earthquake', 'earthquake-big'), 500);
}
function uip1DefOf(el){ const q = el && (el.dataset && el.dataset.defid ? el : el.querySelector && el.querySelector('[data-defid]')); return q ? q.dataset.defid : null; }
function FX7_C(x, y, sc, op){ return {transform:`translate(${x}px, ${y}px) scale(${sc})`, opacity:op}; }
function trueSightVfx(el){ fx7Run(el, 1200, (add, r)=>{ const cx = r.width/2 - 22, cy = r.height*.4;
  add('eye', `left:${cx}px; top:${cy}px;`, [{transform:'scaleY(.08)', opacity:0}, {transform:'scaleY(1)', opacity:1, offset:.2}, {transform:'scaleY(1)', opacity:1, offset:.78}, {transform:'scaleY(.08)', opacity:0}], {still:true, ms:1000, peak:.95});
  add('pupil', `left:${r.width/2 - 5}px; top:${cy + 7}px;`, [{transform:'translateX(0)', opacity:0}, {transform:'translateX(-9px)', opacity:1, offset:.3}, {transform:'translateX(9px)', opacity:1, offset:.6}, {transform:'translateX(0)', opacity:0}], {ms:1000});
  add('ring', `left:${r.width/2 - 30}px; top:${cy - 18}px; --c:#ffd56e;`, [FX7_C(0, 0, .4, 0), Object.assign(FX7_C(0, 0, 1, .8), {offset:.4}), FX7_C(0, 0, 1.6, 0)], {ms:900, delay:200}); }); }
function fx9AmbushVfx(att, tgt){
  const card = att && att.closest ? (att.closest('.board-card') || att) : null; if(!card || !card.isConnected || !card.animate || !fxAtLeast('low')) return Promise.resolve();
  const calm = reducedMotion() || !fxAtLeast('med'), W = card.offsetWidth || 80, H = card.offsetHeight || 100, h = fx9CardHost(card, 950); if(!h) return Promise.resolve();
  fx9Piece(h, 'shade').animate([{opacity:0}, {opacity:1, offset:.12}, {opacity:1, offset:.6}, {opacity:0}], {duration:800, fill:'forwards'});
  const ey = fx9Piece(h, 'eyes'), T = s=> `translate(-50%, -50%) scaleY(${s})`; ey.textContent = '● ●';
  ey.animate(calm ? [{opacity:0}, {opacity:1, offset:.2}, {opacity:1, offset:.6}, {opacity:0}]
    : [{opacity:0, transform:T(.2)}, {opacity:1, transform:T(1), offset:.12}, {transform:T(1), offset:.3}, {transform:T(.1), offset:.36}, {transform:T(1), offset:.42}, {opacity:1, offset:.62}, {opacity:0, transform:T(1)}], {duration:800, fill:'forwards'});
  if(!calm){
    for(let i = 0; i < 7; i++){ const a = (195 + i*25)*Math.PI/180, d = W*(.28 + (i % 3)*.12), p = fx9Piece(h, 'smoke', `left:${(W/2).toFixed(0)}px; top:${(H*.86).toFixed(0)}px;`), P = (k, s)=> `translate(calc(-50% + ${(Math.cos(a)*d*k).toFixed(1)}px), calc(-50% + ${(Math.sin(a)*d*k*.7 - (k > .5 ? 6 : 0)).toFixed(1)}px)) scale(${s})`;
      p.animate([{opacity:0, transform:P(0, .4)}, {opacity:.9, transform:P(.4, 1), offset:.25}, {opacity:0, transform:P(1, 2)}], {duration:600, delay:320 + i*10, easing:'ease-out', fill:'forwards'}); }
    const tc = tgt && tgt.isConnected && tgt.closest ? (tgt.closest('.board-card') || tgt) : null;
    if(tc){ const a = card.getBoundingClientRect(), b = tc.getBoundingClientRect(), s = a.width / W || 1, dx = (b.left + b.width/2 - a.left - a.width/2) / s, dy = (b.top + b.height/2 - a.top - a.height/2) / s, L = Math.hypot(dx, dy)*.8, R = `rotate(${(Math.atan2(dy, dx)*57.3).toFixed(1)}deg)`;
      if(L > 4) fx9Piece(h, 'slash', `left:${(W/2).toFixed(0)}px; top:${(H/2).toFixed(0)}px; width:${L.toFixed(0)}px;`).animate([{opacity:0, transform:R + ' scaleX(0)'}, {opacity:1, transform:R + ' scaleX(1)', offset:.35}, {opacity:0, transform:R + ' scaleX(1)'}], {duration:320, delay:380, easing:'ease-out', fill:'forwards'}); }
  }
  return new Promise(res=> setTimeout(res, 800));
}
function washPushVfx(ev){
  try{ SoundKit.splash && SoundKit.splash(); }catch(e){}
  afterSettle(ev.targetUid, (el, r, row0)=>{
    const host = fxHostAt(el || row0, 2000, r);
    try{ floatText(host, '⏪ +1 Wait', 'debuff wait-push'); }catch(e){}
    if(ev.dmg) setTimeout(()=>{ try{ dnFloat(host, ev.dmg, {type:'water', mods: ev.mods, fit:true}); }catch(e){} }, 260);
    if(ev.spout) eruptionGeyserVfx(host, true); else washSplashVfx(host);
    if(!el) return;
    el.classList.toggle('push-up', !!el.closest('#rowEnemy, [data-row="enemy"]'));
    el.classList.remove('wash-pushed'); void el.offsetWidth; el.classList.add('wash-pushed');
    const wb = el.querySelector('.waitbadge'); if(wb){ wb.classList.remove('wait-bump'); void wb.offsetWidth; wb.classList.add('wait-bump'); }
    setTimeout(()=>{ el.classList.remove('wash-pushed', 'push-up'); if(wb) wb.classList.remove('wait-bump'); }, 1000); });
}
function floatText(el, text, cls, opts){
  if(!el) return;
  if(floatDetachDepth > 0 && el.closest && el.closest('.board-card[data-uid]')){ const uid = el.closest('.board-card[data-uid]').dataset.uid;
    afterSettle(uid, (e1, r, row0)=>{ try{ floatText(fxHostAt(e1 || row0, 1900, r), text, cls, opts); }catch(e){} }); return; }
  const o = opts || {};
  const f = document.createElement('div');
  let raw = String(text);
  const classes = String(cls || '').split(/\s+/).filter(Boolean);
  const pictoRe = /[\p{Extended_Pictographic}☀-➿️‍⌰]+/gu;
  const isNumber = /^[+-]?\d+$/.test(raw.trim());
  if(isNumber && !o.noIcon && !pictoRe.test(raw)){ const k = classes.find(c=> FLOAT_ICON[c]); if(k) raw = FLOAT_ICON[k] + ' ' + raw; }
  pictoRe.lastIndex = 0;
  const heavyHit = !!o.heavy || (/^-\d+$/.test(String(text)) && Math.abs(parseInt(text, 10)) >= 8 && !cls);
  f.className = 'dmg-float'+(cls?(' '+cls):'')+(heavyHit?' heavy':'');
  { const wc = /\d/.test(raw) ? null : vfxcWordColour(raw); if(wc){ f.classList.add('df-word'); f.style.setProperty('--vp', wc); } }
  const icon = (raw.match(pictoRe) || []).join('').replace(/️/g, '');
  const num = raw.replace(pictoRe, '').trim() || raw;
  const calm = reducedMotion() || !fxAtLeast('low');
  const burst = !calm && /\d/.test(num) && num.length <= 4;
  const gplus = icon === '➕' && window.SkillFX && SkillFX.GREEN_PLUS;
  const ct = o.critEl ? dnCritTint(o.critEl.cls) : null, cg = o.critEl && o.critEl.glyph ? o.critEl.glyph.replace(/\uFE0F/g, '') : '';
  const icoHTML = (o.critEl && cg && icon.endsWith(cg))
    ? (icon.length > cg.length ? `<span class="df-ico">${icon.slice(0, icon.length - cg.length)}</span>` : '') + `<span class="df-ico df-crit-g"${ct ? ` style="--dn-glow:${escapeAttr(ct.glow)}"` : ''}>${cg}</span>`
    : (icon ? `<span class="df-ico${gplus ? ' df-gplus' : ''}">${gplus ? SkillFX.GREEN_PLUS : icon}</span>` : '');
  if(o.critEl) f.style.setProperty('--dn-crit-scale', String(DMG_CRIT_GLYPH_SCALE));
  if(ct){ f.style.setProperty('--g1', ct.g1); f.style.setProperty('--g2', ct.g2); if(ct.edge) f.style.setProperty('--edge', ct.edge); f.classList.add('df-crit-el'); }
  f.innerHTML = (burst ? '<span class="df-burst" aria-hidden="true"></span>' : '') + icoHTML + `<span class="df-num" data-t="${escapeAttr(num)}">${escapeHtml(num)}</span>`
    + (o.post ? `<span class="df-ico df-mod${o.postKey ? ' df-mod-' + o.postKey : ''}">${escapeHtml(o.post)}</span>` : '');
  if(o.fit && typeof EmojiStyle !== 'undefined' && EmojiStyle && EmojiStyle.isActive && EmojiStyle.isActive()) f.querySelectorAll('.df-ico:not(.df-gplus)').forEach(s=>{ try{ s.innerHTML = EmojiStyle.html(s.textContent); }catch(e){} });
  f.dataset.t = raw + (o.post || '');
  const enemyRow = !!el.closest('#rowEnemy, [data-row="enemy"]'), mineRow = !!el.closest('#rowMine, [data-row="mine"]');
  const spread = mineRow ? 13.8 : 12;
  const onBar = !!(el.classList && el.classList.contains('hq-float-anchor'));
  const lane = vfxcLane(el);
  const dx = onBar ? 0 : Math.random()*spread*2 - spread + (lane ? (lane % 2 ? 1 : -1)*Math.ceil(lane/2)*10 : 0);
  const dy0 = vfxcLaneY(el);
  const top0 = o.top0 != null ? o.top0 : enemyRow ? 12 : 40;
  const travel = 1;
  let big = calm ? 1.1 : classes.includes('crit') ? 1.75 : heavyHit ? 1.6 : 1.45;
  { const amt = /^[-+]?\d+$/.test(String(text).trim()) ? Math.abs(parseInt(text, 10)) : 0; if(!calm && amt >= 14) big = Math.max(big, 1.9); else if(!calm && amt > 0 && amt <= 2 && !classes.includes('crit')) big = 1.3; }
  if(o.slam && !calm){ big = Math.max(big, o.slam === 'kill' ? 2.05 : 1.85); f.classList.add('df-slam'); }
  el.appendChild(f);
  if(o.fit) dnFitBatch(el, f, place); else place();
  function place(cw, fw){
  if(o.fit){ try{ if(cw == null){ cw = el.offsetWidth || el.getBoundingClientRect().width; fw = f.offsetWidth; }
    if(cw > 0 && fw > 0){ let fit = (cw * 0.96) / fw;
      if(fit < 1 && f.querySelector('.df-ico')){ f.classList.add('df-tight'); fw = f.offsetWidth || fw; fit = (cw * 0.96) / fw; }
      if(fit < 1){ const fs = parseFloat(getComputedStyle(f).fontSize) || 24; f.style.setProperty('font-size', (fs * fit).toFixed(1) + 'px', 'important'); f.classList.add('df-shrunk'); fw = f.offsetWidth || fw * fit; }
      big = Math.max(1, Math.min(big, cw / fw)); } }catch(e){} }
  const barShift = onBar ? u3ClampOnBar(el, f, big) : 0;
  if(hasGsap()){
    f.style.animation = 'none';
    const b = f.querySelector('.df-burst');
    if(f.animate){ f.style.position = 'absolute'; f.style.left = barShift ? `calc(50% + ${barShift}px)` : '50%'; f.style.top = `calc(${top0}% + ${dy0.toFixed(1)}px)`; f.style.opacity = '0';
      const T = (x, y, sc)=> `translate(-50%, 0) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${sc})`, t = travel;
      const a = f.animate([
        {offset:0, opacity:0, transform:T(0, 0, .5), easing:'cubic-bezier(.17,.84,.44,1)'},
        {offset:.103, opacity:1, transform:T(dx*.3, -8*t, big), easing:'cubic-bezier(.2,.9,.3,1.35)'},
        {offset:.25, opacity:1, transform:T(dx*.62, -22*t, .93)},
        {offset:.402, opacity:1, transform:T(dx*.775, -31*t, 1)},
        {offset:.655, opacity:1, transform:T(dx*.97, -40.6*t, 1), easing:'cubic-bezier(.55,.085,.68,.53)'},
        {offset:1, opacity:0, transform:T(dx, -54*t, 1)}], {duration:870, fill:'forwards'});
      a.onfinish = ()=> f.remove(); a.oncancel = ()=> f.remove();
      if(b) b.animate([{transform:'scale(.3) rotate(0deg)', opacity:1, easing:'cubic-bezier(.17,.84,.44,1)'}, {offset:.29, transform:'scale(1.25) rotate(25deg)', opacity:1, easing:'cubic-bezier(.55,.085,.68,.53)'}, {transform:'scale(.9) rotate(40deg)', opacity:0}], {duration:310, fill:'forwards'});
      return; }
    fix3GsapBatch(f, ()=>{
    gsap.set(f, {position:'absolute', left: barShift ? `calc(50% + ${barShift}px)` : '50%', top:`calc(${top0}% + ${dy0.toFixed(1)}px)`, xPercent:-50, x:0, y:0, opacity:0, scale:.5});
    gsap.timeline({onComplete:()=> f.remove()})
      .to(f, {opacity:1, scale:big, y:-8*travel, x:dx*0.3, duration:.09, ease:'power3.out'})
      .to(f, {scale:1, duration:.26, ease:'back.out(3)'})
      .to(f, {y:-42*travel, x:dx, duration:.6, ease:'power1.out'}, '<')
      .to(f, {opacity:0, y:-54*travel, duration:.3, ease:'power1.in'}, '>-0.12');
    if(b){ fix3GsapPrime([b]); gsap.timeline().fromTo(b, {scale:.3, rotation:0, opacity:1}, {scale:1.25, rotation:25, duration:.09, ease:'power3.out'}).to(b, {scale:.9, rotation:40, opacity:0, duration:.22, ease:'power2.in'}); }
    });
  } else {
    f.style.top = enemyRow ? (top0 + dy0*0.5)+'%' : (-6+dy0)+'px';
    if(barShift) f.style.marginLeft = barShift + 'px';
    f.style.setProperty('--dx', dx.toFixed(1)+'px');
    setTimeout(()=> f.remove(), 1150);
  }
  }
}
function cleanseVfx(el){
  if(!el || reducedMotion() || !fxAtLeast('low')) return;
  const tile = el.querySelector('.card-tile') || el; const fx = document.createElement('span'); fx.className = 'cleanse-fx'; fx.setAttribute('aria-hidden','true');
  fx.innerHTML = Array.from({length:7}, (_, k)=> `<i style="left:${10 + k*12}%; animation-delay:${(k%3)*0.08}s"></i>`).join('');
  tile.appendChild(fx); setTimeout(()=> fx.remove(), 1100);
}
function recoilEl(el, power){
  if(!el) return;
  const tile = el.querySelector('.card-tile') || el;
  if(reducedMotion() || !tile.animate){ shakeEl(el); return; }
  const dir = el.closest('#rowMine') ? 1 : -1, k = Math.max(0.6, Math.min(1.6, power || 1));
  const sx = (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random()*3) * k;
  try{
    tile.animate([
      {translate:'0px 0px', rotate:'0deg'},
      {translate:`${sx.toFixed(1)}px ${(dir*10*k).toFixed(1)}px`, rotate:`${(sx*0.6).toFixed(1)}deg`, offset:0.22},
      {translate:`${(-sx*0.2).toFixed(1)}px ${(-dir*1.5*k).toFixed(1)}px`, rotate:`${(-sx*0.12).toFixed(1)}deg`, offset:0.62},
      {translate:'0px 0px', rotate:'0deg'},
    ], {duration: Math.max(180, Math.min(320, animMs().impactPad*1.2 || 260)), easing:'cubic-bezier(.2,.75,.3,1)', composite:'add'});
  }catch(e){ shakeEl(el); }
}
function dnHsl(c){
  const m = String(c || '').trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i), r = String(c || '').match(/rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/i);
  let R, G, B;
  if(m){ const h = m[1].length === 3 ? m[1].split('').map(x=> x + x).join('') : m[1]; R = parseInt(h.slice(0, 2), 16); G = parseInt(h.slice(2, 4), 16); B = parseInt(h.slice(4, 6), 16); }
  else if(r){ R = +r[1]; G = +r[2]; B = +r[3]; } else return null;
  R /= 255; G /= 255; B /= 255; const mx = Math.max(R, G, B), mn = Math.min(R, G, B), l = (mx + mn) / 2, d = mx - mn;
  let h = 0, s = 0;
  if(d){ s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === R ? (G - B) / d + (G < B ? 6 : 0) : mx === G ? (B - R) / d + 2 : (R - G) / d + 4; h *= 60; }
  return {h, s, l};
}
function ui14HitBonus(ev){
  const m = matchState; if(!m || !ev || ev.source || ev.armorBlocked || ev.targetUid == null || !(ev.dmg > 0)) return null;
  const e = (getCardDefs()[ev.attDefId] || {}).effects || {}; if(!e.hunter && !e.executioner) return null;
  const rc = m.replayCards && m.replayCards[ev.targetUid]; if(!rc || !(rc.hp > 0)) return null;
  const E = m.engine || {}, num = v=> v === true ? 1 : Math.max(0, Number(v) || 0);
  let live = null; try{ [1, 2].forEach(pid=> ['left', 'center', 'right'].forEach(s=> (m.players[pid].row[s] || []).forEach(c=>{ if(c.uid === ev.targetUid) live = c; }))); }catch(e2){}
  const t = Object.assign({}, live || {}, rc, {uid: ev.targetUid, defId: rc.defId || ev.targetDefId});
  let n = 0, wet = false;
  if(e.hunter){ const vs = E.hunterVsOf ? E.hunterVsOf(e) : 'weak';
    const marked = vs === 'weaker' ? false   : vs === 'wounded' ? !!(E.sk3ExecLow && E.sk3ExecLow(t)) : vs === 'frozen' ? (t.frozen > 0)   : vs === 'weak' ? !!(E.sk3Weak && E.sk3Weak(t)) : vs === 'bleed' ? t.bleed > 0 : vs === 'exposed' ? t.exposed > 0
      : vs === 'wet' ? !!(E.wetCountOf && E.wetCountOf(live || t) > 0) : (t.poison > 0 || t.gpoison > 0);
    if(marked){ n += num(e.hunter); wet = vs === 'wet'; } }
  if(e.executioner && E.sk3ExecLow && E.sk3ExecLow(t)) n += num(e.executioner);
  n = Math.round(n);
  if(!(n > 0) || !(ev.dmg > n)) return null;
  return {n, type: wet ? 'water' : ev.dmgType, kind: e.hunter ? 'hunter' : 'executioner'};
}
function ui14BonusHitVfx(uid, bon){
  const wait = Math.round(240 / Math.min(2, (matchState && matchState.speedMult) || 1));
  setTimeout(()=>{ const el = boardCardEl(uid); if(!el) return;
    dnFloat(el, bon.n, {type: bon.type, fit: true, addCls: 'ui14-bonus-num', silent: true});
    try{ SoundKit.at(el, ()=> SoundKit.hitAt(bon.n, false)); }catch(e){}
    if(fxAtLeast('low') && !reducedMotion()){ el.classList.remove('ui14-bonus-flash'); void el.offsetWidth; el.classList.add('ui14-bonus-flash'); setTimeout(()=> el.classList.remove('ui14-bonus-flash'), 420);
      try{ recoilEl(el, 0.5); }catch(e){} }
    el.dataset.ui14Bonus = String(bon.n);
  }, wait);
}
function armorBadgeGlow(el, ev){
  if(!el || !ev) return;
  const te = ((getCardDefs()[ev.targetDefId] || {}).effects) || {}, rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid];
  if(ev.armorSoaked !== undefined ? !(ev.armorSoaked > 0 || ev.armorBlocked) : !(Number(te.armor) > 0 || ev.armorBlocked || (rc && rc.shellArmor > 0))) return;
  if(!Array.isArray(ev.mods)) try{ SoundKit.at ? SoundKit.at(el, ()=> SoundKit.konk()) : SoundKit.konk(); }catch(e){}
  const b = el.querySelector('.armor-row .ar-run'); if(!b) return;
  b.classList.remove('armor-glow'); void b.offsetWidth; b.classList.add('armor-glow'); setTimeout(()=> b.classList.remove('armor-glow'), 520);
}
function cleavePlan(events, i){
  const att = String(events[i].attUid); let mi = -1, ri = -1;
  for(let j = i + 1; j < Math.min(events.length, i + 16); j++){ const e = events[j]; if(String(e.attUid) !== att) continue;
    if(mi < 0 && (e.type==='hit' || e.type==='evaded') && !e.sweep && !e.ranged && e.targetUid!=null){ mi = j; continue; }
    if(mi >= 0 && cleaveIsSide(e)){ ri = j; break; } }
  return mi < 0 ? null : {mi, ri};
}
function quickStrikeCastle(attEl, targetSide){
  if(!attEl || !window.SkillFX || !SkillFX.quickStrike) return;
  const a = attEl.getBoundingClientRect(), rib = document.querySelector(`.battlefield .bf-hp[data-hpribbon="${targetSide}"]`);
  const rr = rib && rib.getClientRects().length ? rib.getBoundingClientRect() : null;
  const up = targetSide === 'B' ? -1 : 1, y = rr ? (up < 0 ? rr.bottom + 6 : rr.top - 6) : a.top + a.height/2 + up*a.height*1.6;
  const dot = document.createElement('div'); dot.setAttribute('aria-hidden', 'true');
  dot.style.cssText = `position:fixed; left:${(a.left + a.width/2 - 1).toFixed(1)}px; top:${(y - 1).toFixed(1)}px; width:2px; height:2px; pointer-events:none; opacity:0;`;
  document.body.appendChild(dot);
  try{ SkillFX.quickStrike(attEl, dot); }catch(e){}
  setTimeout(()=> dot.remove(), 900);
}
function eqIsHazardDef(d){ return !!(d && d.cardType === 'spell' && d.hazard); }
function eqHeldHazardUid(){
  const m = matchState; if(!m || m.over || m.resolving) return null; const pl = m.players && m.players[viewerHandPid(m)]; if(!pl) return null; const defs = getCardDefs();
  const pick = uid=>{ const hc = uid != null && pl.hand.find(h=> h.uid === uid); return hc && eqIsHazardDef(defs[hc.defId]) ? hc.uid : null; };
  const el = document.querySelector('#handStrip .card-tile.dragging') || (bwPressedCard && bwPressedCard.isConnected ? bwPressedCard : null);
  const fromEl = el ? pick(Number(el.getAttribute('data-handuid'))) : null; return fromEl != null ? fromEl : pick(m.selectedUid);
}
function eq2Refresh(uid){
  const m = matchState; if(!m || uid == null) return; const el = boardCardEl(uid); const old = el && el.querySelector(':scope > .eq2-marks'); if(!old) return;
  const rc = m.replayCards && m.replayCards[uid], src = rc || eqLiveUnit(m, uid); if(!src) return;
  const pid = Number(old.getAttribute('data-eq2pid'));
  try{ old.outerHTML = eq2MarksHTML(pid, Object.assign({}, src, {uid, defId: src.defId})); }catch(e){}
  pl2SeatHpBar(el);
}
function giLogText(ev, nm){
  if(!ev) return null;
  if(ev.type === 'fieldTick'){
    if(ev.field === 'sporeCloud') return {cls:'', text:TX('ui.log-spore-cloud')};
    if(ev.field === 'thunderstorm') return {cls:'', text:TX('ui.log-thunderstorm', {n: ev.amount})};
    if(ev.field === 'thunderHit') return {cls:'', text: ev.wet ? TX('ui.log-thunder-hit-wet', {name: nm(ev.defId), dmg: ev.dmg}) : TX('ui.log-thunder-hit', {name: nm(ev.defId), dmg: ev.dmg})};
    if(ev.field === 'tangledRoots') return {cls:'', text:TX('ui.log-tangled-roots')};
    if(ev.field === 'graspingBriars') return {cls:'', text:TX('ui.e10-log-briars')};
    if(ev.field === 'quicksand') return {cls:'', text:TX('ui.qs-log', {n: ev.n})};
    if(ev.field === 'quicksandSink') return {cls:'', text:TX('ui.qs-log-sink', {name: nm(ev.defId)})};
    return null; }
  if(ev.type === 'statusFx' && ev.field === 'sporeCloud' && ev.kind === 'sleep') return {cls:'', text:TX('ui.log-spore-sleep', {name: nm(ev.targetDefId)})};
  if(ev.type === 'statusFx' && ev.field === 'tangledRoots' && ev.kind === 'webbed') return {cls:'', text:TX('ui.log-roots-grab', {name: nm(ev.targetDefId)})};
  if(ev.type === 'statusFx' && ev.field === 'graspingBriars' && ev.kind === 'tangled') return {cls:'', text:TX('ui.e10-log-briars-grab', {name: nm(ev.targetDefId)})};
  if(ev.type === 'statusFx' && ev.kind === 'sunder') return {cls:'', text:TX('ui.e10-log-sunder', {att: nm(ev.attDefId), name: nm(ev.targetDefId)})};
  if(ev.type === 'statusFx' && ev.kind === 'dismantle') return {cls:'', text: ev.ok ? TX('ui.e10-log-dismantle', {att: nm(ev.attDefId)}) : TX('ui.e10-log-dismantle-miss', {att: nm(ev.attDefId)})};
  if(ev.type === 'statusFx' && ev.kind === 'detonate') return {cls:'', text:TX('ui.c3-log-detonate', {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.amount})};
  if(ev.type === 'statusFx' && ev.kind === 'wetChain' && ev.arc) return {cls:'', text:TX('ui.rules2-log-arc', {name: nm(ev.targetDefId), n: ev.amount || 0})};
  if(ev.type === 'statusFx' && ev.kind === 'wetChain') return {cls:'', text:TX('ui.s3b-log-wet-chain', {name: nm(ev.targetDefId), n: (ev.uids || []).length})};
  if(ev.type === 'statusFx' && ev.kind === 'warningColours') return {cls:'', text:TX('ui.s3b-log-wc', {name: nm(ev.attDefId), n: (ev.uids || []).length})};
  if(ev.type === 'statusFx' && ev.kind === 'wcAvoid') return {cls:'', text:TX('ui.s3b-log-wc-avoid', {att: nm(ev.attDefId), name: nm(ev.targetDefId)})};
  if(ev.type === 'statusFx' && ev.kind === 'wakeful') return {cls:'', text:TX('ui.c3-log-wakeful', {name: nm(ev.targetDefId)})};
  if(ev.type === 'statusFx' && ev.kind === 'pulverise') return {cls:'', text:TX('ui.c3-log-pulverise', {att: nm(ev.attDefId), name: nm(ev.targetDefId)})};
  if(ev.type === 'statusFx' && ev.kind === 'proliferate') return {cls:'', text:TX('ui.log-proliferate', {from: nm(ev.fromDefId), name: nm(ev.targetDefId)})};
  if(ev.type === 'statusFx' && ev.kind === 'brittle') return {cls:'', text:TX('ui.log-brittle', {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.amount})};
  if(ev.type === 'fieldBreak') return {cls:'gold', text: ev.rounds === 1 ? TX('ui.log-field-break-1', {name: nm(ev.defId)}) : TX('ui.log-field-break', {name: nm(ev.defId), n: ev.rounds})};
  if(ev.type === 'fieldPaused') return {cls:'', text:TX('ui.log-field-paused')};
  return null;
}
function tf20LogText(ev, nm){
  if(!ev) return null;
  if((ev.type === 'floorSet' || ev.type === 'floorEnd') && ev.field) return {cls:'', text:''};
  if(ev.type !== 'fieldTick' || !TF20_FIELDS.has(ev.field)) return null; const n = (ev.cols || []).length;
  switch(ev.field){
    case 'gatorChannels': return {cls:'', text:TX('ui.tf20-log-gator', {n})};
    case 'highBranches': return {cls:'', text:TX('ui.tf20-log-branches', {n})};
    case 'mudFlats': return {cls:'', text:TX('ui.tf20-log-mud', {n})};
    case 'stalactites': return {cls:'', text:TX(ev.clear ? 'ui.tf20-log-stalactite-clear' : 'ui.tf20-log-stalactite', {name: nm(ev.defId)})};
    case 'stalactiteHit': return {cls:'', text:TX('ui.tf20-log-stalactite-hit', {name: nm(ev.defId), n: dnLogNum(ev.dmg, ev)})};
    case 'timberfall': return {cls:'', text:TX('ui.tf20-log-timber')};
    case 'timberfallHit': return {cls:'', text:TX('ui.tf20-log-timber-hit', {name: nm(ev.defId), n: dnLogNum(ev.dmg, ev)})};
    case 'desertChill': return {cls:'', text:TX('ui.tf20-log-chill', {name: nm(ev.defId)})};
  }
  return null;
}
function floatGlyphs(fromEl, toEl, glyphs, opts){
  if(!fromEl || reducedMotion() || fxLevel() === 'none') return;
  opts = opts || {}; const a = fromEl.getBoundingClientRect(), b = (toEl || fromEl).getBoundingClientRect(); if(!(a.width > 0)) return;
  glyphs.forEach((g, i)=>{ const d = document.createElement('div'); d.textContent = g; d.setAttribute('aria-hidden', 'true');
    const x0 = a.left + a.width/2, y0 = a.top + a.height*0.4, x1 = b.left + b.width/2, y1 = b.top + b.height*0.4, dx = (Math.random() - .5) * 30;
    Object.assign(d.style, {position:'fixed', left:x0 + 'px', top:y0 + 'px', zIndex:9990, pointerEvents:'none', font:`${opts.size || 22}px/1 system-ui`, transform:'translate(-50%,-50%)', opacity:0});
    document.body.appendChild(d);
    try{ const an = d.animate([{opacity:0, transform:'translate(-50%,-50%) scale(.4)'}, {opacity:1, transform:`translate(calc(-50% + ${(x1 - x0)/2 + dx}px), calc(-50% + ${(y1 - y0)/2 - (opts.rise || 40)}px)) scale(1.1)`, offset:.5},
        {opacity:0, transform:`translate(calc(-50% + ${x1 - x0}px), calc(-50% + ${y1 - y0 - (opts.rise2 || 10)}px)) scale(.8)`}], {duration:(opts.ms || 1100) + i*90, delay:i*110, easing:'ease-in-out', fill:'forwards'});
      an.onfinish = ()=> d.remove(); setTimeout(()=> d.remove(), 2600); }catch(e){ d.remove(); } });
}
function fxEnv(){
  return {
    el: uid=> uid == null ? null : boardCardEl(uid),
    tile: uid=>{ const e = uid == null ? null : boardCardEl(uid); return e ? (e.querySelector('.card-tile') || e) : null; },
    defs: getCardDefs(), fxOf: id=> ((getCardDefs()[id]||{}).effects)||{},
    battlefield: document.getElementById('battlefieldEl'),
    at: (ms, fn)=> setTimeout(()=>{ try{ fn(); }catch(e){} }, Math.max(0, ms|0)),
    once: key=> skillFxOnce(key),
    fxAtLeast, reduced: reducedMotion(), level: fxLevel(),
    hitAtMs: ev=>{ try{ return eighthHitAtMs(ev); }catch(e){ return 300; } },
    sound: (name, ...a)=>{ try{ if(typeof SoundKit !== 'undefined' && SoundKit[name]) SoundKit[name](...a); }catch(e){} },
    match: matchState,
  };
}
function en2Ring(x, y, size){ if(!hasGsap()) return; const r = en2Layer('', 'sfx-ring sfx-ring-dust'); gsap.set(r, {x, y, xPercent:-50, yPercent:-50, width:8, height:8, opacity:.95}); gsap.to(r, {width:size||60, height:size||60, opacity:0, duration:.42, ease:'power2.out', onComplete:()=> r.remove()}); }
function fx1206Node(cls, x, y, kf, ms, delay, text, easing){
  const e = document.createElement('div'); e.className = 'fx1206 ' + cls; e.setAttribute('aria-hidden', 'true'); if(text) e.textContent = text;
  e.style.left = x.toFixed(1) + 'px'; e.style.top = y.toFixed(1) + 'px'; document.body.appendChild(e);
  try{ const a = e.animate(kf, {duration:Math.max(60, ms), delay:Math.max(0, delay || 0), easing:easing || 'cubic-bezier(.2,.7,.3,1)', fill:'both'}); a.onfinish = a.oncancel = ()=> e.remove(); }catch(err){ e.remove(); }
  setTimeout(()=> e.remove(), (Math.max(60, ms) + Math.max(0, delay || 0))*4 + 3000);
  return e; }
function vfx7Burst(id, box, o){
  const parts = VFX7_LOOKS[id]; o = o || {}; if(!parts || !box || !(box.width > 0) || !document.body.animate) return 0;
  const sp = Math.max(1, o.speed || 1), hi = (o.level || fxLevel()) === 'high', rnd = seededRng(hashStr(id + ':' + (o.salt || 0))), W = box.width, H = box.height; let layer = document.querySelector('.vfx7-layer'), made = 0;
  if(!layer){ layer = document.createElement('div'); layer.className = 'vfx7-layer'; layer.setAttribute('aria-hidden', 'true'); (o.host || document.body).appendChild(layer); }
  layer.style.cssText = `left:${box.left.toFixed(1)}px; top:${box.top.toFixed(1)}px; width:${W.toFixed(1)}px; height:${H.toFixed(1)}px;`;
  const R = (a, d)=>{ a = a || d; return a[0] + (a[1] - a[0])*rnd(); };
  parts.forEach(p=>{ const n = hi ? p.n : Math.max(1, Math.ceil(p.n*.6));
    for(let i = 0; i < n && layer.childElementCount < 28; i++){
      const z = R(p.z), ms = R(p.ms, [1500, 2500])/sp, x0 = R(p.x, [.05, .95])*W, y0 = R(p.y, [.1, .9])*H, dx = R(p.dx, [0, 0])*W, dy = R(p.dy, [0, 0])*H, sw = p.w || 0, g = p.g || 1, op = p.o || .7, e = document.createElement('i');
      const wd = p.s === 'band' ? W*.55 : z, ht = p.s === 'band' ? z : z*(p.a || 1);
      e.className = 'vfx7-s vfx7-' + p.s; e.style.cssText = `left:${(x0 - wd/2).toFixed(1)}px; top:${(y0 - ht/2).toFixed(1)}px; width:${wd.toFixed(1)}px; height:${ht.toFixed(1)}px; --c:${p.c};`; layer.appendChild(e); made++;
      const T = [0, .15, .3, .5, .7, .85, 1], kf = T.map((t, k)=>{ const bx = dx*t + (sw ? Math.sin(t*Math.PI*2 + i*1.7)*sw*Math.sin(t*Math.PI) : 0), by = dy*t - (p.hop ? 4*p.hop*t*(1 - t) : 0), sc = 1 + (g - 1)*t;
        const oc = p.blink ? [0, op, op, .05, op, op, 0][k] : (t < .2 ? op*t/.2 : t > .7 ? op*(1 - t)/.3 : op);
        return {transform:`translate(${bx.toFixed(1)}px, ${by.toFixed(1)}px) rotate(${((p.r || 0) + (p.spin || 0)*t).toFixed(0)}deg) scale(${sc.toFixed(2)})`, opacity:+oc.toFixed(2), offset:t}; });
      try{ const a = e.animate(kf, {duration:Math.max(120, ms), delay:i*(p.st || 120)/sp, easing:'linear', fill:'both'}); a.onfinish = a.oncancel = ()=>{ e.remove(); if(!layer.childElementCount) layer.remove(); }; }catch(err){ e.remove(); }
    } });
  setTimeout(()=>{ if(layer.isConnected && !layer.childElementCount) layer.remove(); }, 12000/sp + 2000);
  return made;
}
function vfx7Later(el, draw){ vfx7Q.a.push([el, draw]); if(vfx7Q.a.length > 1) return;
  Promise.resolve().then(()=>{ const q = vfx7Q.a.splice(0), rs = q.map(([e])=>{ const t = (e.querySelector && e.querySelector('.card-tile')) || e; return t.getBoundingClientRect(); });
    q.forEach(([e, d], k)=>{ if(rs[k].width) try{ d(rs[k]); }catch(err){} }); }); }
function cd1TrapSnap(el){
  if(!el || !vfx7Draws()) return 0;
  vfx7Later(el, r=>{ const x = r.left + r.width/2, y = r.bottom - r.height*.26, sp = vfx7Speed(), z = Math.max(.8, r.width/100).toFixed(2);
    [-1, 1].forEach(u=>{ const T = (dy, rot, dx)=> `translate(${dx || 0}px, ${(dy*z).toFixed(1)}px) rotate(${rot}deg) scale(${z})`;
      fx1206Node('cd1-jaw' + (u < 0 ? ' is-up' : ''), x, y, [{transform:T(u*13, u*24), opacity:0}, {transform:T(u*13, u*24), opacity:1, offset:.05, easing:'cubic-bezier(.7,0,1,.6)'}, {transform:T(0, 0), opacity:1, offset:.14},
        {transform:T(0, 0, -2), opacity:1, offset:.22}, {transform:T(0, 0, 2), opacity:1, offset:.3}, {transform:T(0, 0), opacity:1, offset:.72}, {transform:T(u*-3, 0), opacity:0}], 640/sp, 0, '', 'linear'); });
    fx1206Node('fx1206-ring', x, y, [{transform:'scale(.3)', opacity:0}, {transform:'scale(.3)', opacity:0, offset:.13}, {transform:'scale(.9)', opacity:1, offset:.2}, {transform:'scale(2)', opacity:0}], 640/sp, 0).style.setProperty('--c', '#e8eef5'); });
  return 3;
}
function vfxcImpact(ev){
  if(!ev || !vfx7Draws()) return; const fx = id=> (vfxcDef(id) || {}).effects || {};
  if(ev.type === 'hitHQ'){ const t = hqTileEl(ev.targetSide); if(ev.siege) vfxcLook('siege', t); if(ev.bulwark > 0) vfxcLook('bulwark', t); return; }
  if(ev.type !== 'hit') return; const t = boardCardEl(ev.targetUid);
  if(ev.ambush) vfxcLook('ambush', t); else if(fx(ev.attDefId).fencing) vfxcLook('fencing', t);
}
function vfxcLane(el, still){ const now = performance.now(), key = vfxcLaneKey(el), step = vfxcSmall && vfxcSmall.matches ? 48 : 72;
  vfxcLanes.forEach((a, k)=>{ if(now - a[a.length - 1].t > 900) vfxcLanes.delete(k); });
  const a = (vfxcLanes.get(key) || []).filter(p=> now - p.t < 900), low = a.reduce((m, p)=> Math.max(m, p.y - p.k*vfxcRise(now - p.t)), -1e9);
  a.push({t:now, k:still ? 0 : 1, y:a.length ? Math.min(4*step, Math.max(0, low + step)) : 0}); vfxcLanes.set(key, a); return a.filter(p=> now - p.t < 450).length - 1; }
function opponentDeckFromMatch(m){
  if(m.mode==='conquest' && m.conquestNode && m.conquestNode.deck) return Object.assign({}, m.conquestNode.deck);
  if((m.mode==='raidOffline' || m.mode==='raidOnline') && m.raidBoss) return Object.assign({}, m.raidBoss.deck || (m.raidBoss.stats||{}).deck || {});
  if(m.asyncGhost && m.asyncGhost.deck) return Object.assign({}, m.asyncGhost.deck);
  const defs = getCardDefs(), out = {}, add = id=>{ if(id && defs[id] && !defs[id].token) out[id] = (out[id]||0)+1; };
  const e = m.players[2];
  (e.deck||[]).forEach(c=> add(typeof c==='string' ? c : c.defId));
  (e.hand||[]).forEach(h=> add(h.defId));
  (e.graveyard||[]).forEach(g=> add(g.defId));
  ['left','center','right'].forEach(sd=> (e.row[sd]||[]).forEach(c=> c && !c.gap && add(c.defId)));
  return out;
}
function runOneTypicalTrial(engine, testId, rounds){
  const sideOf = id=> id===1?'A':'B';
  const players = {1: engine.newPlayer(1, {}), 2: engine.newPlayer(2, {})};
  const stats = {};
  const testCard = engine.makeBoardCard(testId);
  players[1].row.center.push(testCard);
  players[1].row.left.push(engine.makeBoardCard(PT_REFERENCE_ALLIES[0]));
  players[1].row.right.push(engine.makeBoardCard(PT_REFERENCE_ALLIES[1]));
  players[2].row.center.push(engine.makeBoardCard(PT_REFERENCE_ENEMIES[0]));
  players[2].row.left.push(engine.makeBoardCard(PT_REFERENCE_ENEMIES[1]));
  players[2].row.right.push(engine.makeBoardCard(PT_REFERENCE_ENEMIES[2]));
  const testUid = testCard.uid;
  let dmgDone=0, dmgTaken=0, hitsLanded=0, kills=0, castleDmgT5=0, lumberGen=0;
  for(let r=1; r<=rounds; r++){
    const stillOnBoard = [...players[1].row.left, ...players[1].row.center, ...players[1].row.right].some(c=>c.uid===testUid);
    if(!stillOnBoard) break;
    const roundEvents = [];
    engine.resolveCombat(players, sideOf, stats, roundEvents);
    const lastHitByUid = {};
    roundEvents.forEach(ev=>{
      if(ev.type==='hit'){
        lastHitByUid[ev.targetUid] = ev.attUid;
        if(ev.attUid===testUid){ dmgDone += ev.dmg; hitsLanded++; }
        if(ev.targetUid===testUid){ dmgTaken += ev.dmg; }
      } else if(ev.type==='hitHQ'){
        if(ev.attUid===testUid){ dmgDone += ev.dmg; hitsLanded++; if(r<=5) castleDmgT5 += ev.dmg; }
      } else if(ev.type==='thorns'){
        if(ev.fromUid===testUid) dmgDone += ev.dmg;
        if(ev.targetUid===testUid) dmgTaken += ev.dmg;
      } else if(ev.type==='poisonTick' || ev.type==='bleedTick' || ev.type==='decayTick'){
        if(ev.uid===testUid) dmgTaken += ev.dmg;
      } else if(ev.type==='lumber'){
        if(ev.defId===testId && ev.side==='A') lumberGen += ev.amount;
      } else if(ev.type==='death'){
        if(lastHitByUid[ev.uid]===testUid) kills++;
      }
    });
  }
  return {dmgDone, dmgTaken, hitsLanded, kills, castleDmgT5, lumberGen};
}
function forgeUid(id){ if(!id || forgeCopyPick.id !== id || !forgeCopyPick.uid) return null; return (myCardCopies[id]||[]).some(c=> c && c.uid === forgeCopyPick.uid) ? forgeCopyPick.uid : null; }
function forgeToolbarHTML(readyCount){
  const chip = (k, l)=> `<button type="button" class="chip forge-chip ${forgeFilter===k?'on':''}" data-forgefilter="${k}" aria-pressed="${forgeFilter===k}">${l}</button>`;
  const up = forgeMode === 'upgrade', n = spareDuplicatesTotal();
  const primary = `<div class="forge-chips" role="group" aria-label="Filter">${chip('all','All')}${chip('ready', `${FORGE_MODES[forgeMode].icon} ${_t('Ready')}${readyCount?` (${readyCount})`:''}`)}${forgeMode==='fuse' ? `<button type="button" class="btn small" id="forgeFuseAllBtn" ${n ? '' : 'aria-disabled="true"'} title="${escapeAttr(TX('ui.fg-fuse-all-tip'))}" aria-label="${escapeAttr(TX('ui.fg-fuse-all-btn'))}">🧩 <span class="fg-wide">${escapeHtml(TX('ui.fg-fuse-all-btn'))}</span>${n ? ` (${n})` : ''}</button>` : ''}</div>`;
  const count = (forgeDeckScope !== 'all' ? 1 : 0) + (forgeFilter === 'max' || forgeFilter === 'leveled' ? 1 : 0);
  return iconBarHTML({primary, search: {open: !!forgeSearch || (document.activeElement || {}).id === 'forgeSearch', html: `<input data-text-filter autocomplete="off" type="search" id="forgeSearch" class="forge-search" placeholder="Search cards…" value="${escapeAttr(forgeSearch)}" aria-label="Search cards">`}, sort: true, filters: {count}})
    + `<div hidden><select id="forgeSort" class="forge-sort" aria-label="Sort cards">${FORGE_SORTS.map(([k,l])=> `<option value="${k}" ${forgeSort===k?'selected':''}>Sort: ${l}</option>`).join('')}</select>
      <div id="forgeFilterBox"><select id="forgeDeckScope" class="forge-sort forge-deck-scope ${forgeDeckScope !== 'all' ? 'is-on' : ''}" aria-label="Show cards from">${FORGE_DECK_SCOPES.map(([k, l])=> `<option value="${k}" ${forgeDeckScope===k?'selected':''}>${k === 'all' ? '🗂️' : k === 'main' ? '⭐' : '🃏'} ${l}</option>`).join('')}</select>${up ? chip('leveled','Levelled') + chip('max','Max') : ''}</div>
</div>`;
}
function scalesFound(){ const f = loadDialogueFlags(); return DRAGON_SCALE_NODES.filter(n=> f[scaleFlagKey(n)]); }
function spendCopies(id, n){
  const take = spendableCopyIdx(id).slice(0, n); if(take.length < n) return false;
  myCardCopies[id] = (myCardCopies[id]||[]).filter((c, i)=> !take.includes(i)); saveCardCopies(); return true;
}
function smithBurst(){
  const host = document.querySelector('#smithAnvil .sm-sparks'); if(!host || reducedMotion()) return;
  host.innerHTML = Array.from({length:22}, (_, k)=>{ const a = (k/22)*Math.PI*2 + Math.random()*0.3, d = 60 + Math.random()*90; return `<i style="--dx:${(Math.cos(a)*d).toFixed(0)}px; --dy:${(Math.sin(a)*d - 30).toFixed(0)}px; --t:${(0.5 + Math.random()*0.5).toFixed(2)}s"></i>`; }).join('');
  setTimeout(()=>{ if(host) host.innerHTML = ''; }, 1200);
}
function wireBlacksmith(root){
  root.querySelectorAll('[data-smith]').forEach(b=> b.onclick = ()=>{ smithSel = +b.dataset.smith; renderForge(); });
  const craft = document.getElementById('smithCraftBtn');
  if(craft) craft.onclick = async ()=>{
    const r = SMITH_RECIPES[smithSel]; if(!r || !smithRecipeVisible(r) || !recipeReady(r) || forgeBusy){ denyShake(craft); if(r && craftNeedsHeld(r.out)) showToast('🔒 ' + CRAFT_NEEDS_HELD_TIP, 'warn'); return; }
    forgeBusy = true;
    Object.entries(r.needs).forEach(([id, n])=> spendCopies(id, n));
    myCurrencies.dust -= r.cost.dust||0; myCurrencies.gold -= r.cost.gold||0; myCurrencies.gems -= r.cost.gems||0; saveCurrencies();
    try{ SoundKit.anvil ? SoundKit.anvil() : (SoundKit.gold && SoundKit.gold()); }catch(e){}
    const card = document.getElementById('smithCard');
    try{ if(card && card.animate && !reducedMotion()){ for(let k = 0; k < 3; k++){ await new Promise(res=> setTimeout(res, 230)); try{ SoundKit.woodKnock && SoundKit.woodKnock(); }catch(e){} card.animate([{transform:'translateY(0) scale(1)'}, {transform:'translateY(6px) scale(.97)', filter:'brightness(1.6)'}, {transform:'none'}], {duration:200}); smithBurst(); } } }catch(e){}
    try{ unlockCardForPlayer(r.out, 'smith'); }
    finally{ forgeBusy = false; }
    try{ if(window.starFallVfx) starFallVfx.celebrate(card, 4); }catch(e){}
    showToast(TX('toast.crafted', {v1: getCardDefs()[r.out].name, v2: getCardDefs()[r.out].cardType==='materia' ? "It's in your Inventory." : "It's in your collection."}), 'ok');
    renderForge();
  };
  root.querySelectorAll('[data-fuse]').forEach(b=> b.onclick = async ()=>{
    const id = b.dataset.fuse, defs = getCardDefs(), to = fuseTargetRarity(defs[id] && defs[id].rarity);
    if(!to || ownedCount(id) <= FUSE_COPIES || spendableCount(id) < FUSE_COPIES) return;
    const pool = Object.keys(defs).filter(x=> defs[x].rarity === to && !defs[x].token && !defs[x].test && defs[x].cardType !== 'materia' && !isEasterEgg(defs[x])   && ['pack','map'].includes(cardSourceOf(defs[x]).kind));
    if(!pool.length){ showToast(TX('toast.nothing-to-fuse-into-yet'), 'warn'); return; }
    const ok = await bwConfirm({title:TX('dialog.fuse'), body:TX('dialog.melt-copies-of-into-one-random', {FUSE_COPIES, v2: defs[id].name, v3: rarityDef(to).label}), okLabel:TX('dialog.fuse-2')});
    if(!ok || !spendCopies(id, FUSE_COPIES)) return;
    fxHook('forgeFuse', document.getElementById('smithAnvil') || b, defs[id]);
    const got = pool[Math.floor(Math.random()*pool.length)];
    unlockCardForPlayer(got, 'fuse');
    try{ SoundKit.gold && SoundKit.gold(); }catch(e){}
    showToast(TX('toast.fused-into', {v1: defs[got].icon||'', v2: defs[got].name}), 'ok');
    renderForge();
  });
}
function raidRecipeOf(raid, id){ const d = getCardDefs()[id] || {}; return RaidM.raidRecipeFor(raid, id, d.rarity || 'common'); }
function raidRecipeReady(raid, id){ const d = getCardDefs()[id]; return !!d && raidCardRevealed(id, d) && !RaidM.raidRecipeShort(myCurrencies, raid.id, raidRecipeOf(raid, id)).length; }
function forgeCurveStripHTML(id, L){
  const b = forgeBaseDef(id) || {}; if(b.attack == null && b.health == null) return '';
  const from = cardBaseLevel(b), top = canLimitBreakDef(b) ? LIMIT_BREAK_LEVEL : 10, cells = []; let prev = statsAtLevel(b, from);
  for(let l = from + 1; l <= top; l++){
    const st = statsAtLevel(b, l), da = (st.attack || 0) - (prev.attack || 0), dh = (st.health || 0) - (prev.health || 0), k = LEVEL_STEPS[l]; prev = st;
    const tag = k === 'major' ? TX('ui.forge-curve-major') : k === 'minor' ? TX('ui.forge-curve-minor') : '';
    cells.push(`<li class="fc-lv${k ? ' is-' + k : ''}${l <= L ? ' done' : ''}${l === L + 1 ? ' next' : ''}" title="${escapeAttr('Lv ' + l + (tag ? ' · ' + tag : ''))}"><b>${l}</b><span>${da ? `<i class="atk">+${da}⚔</i>` : ''}${dh ? `<i class="hp">+${dh}❤</i>` : ''}${!da && !dh ? `<i class="none" aria-label="${escapeAttr(TX('ui.forge-curve-none'))}">·</i>` : ''}</span></li>`);
  }
  if(!cells.length) return '';
  return `<details class="forge-curve"><summary>${escapeHtml(TX('ui.forge-curve-title'))}</summary><p class="forge-note">${escapeHtml(TX('ui.forge-curve-help'))}</p><ol class="forge-curve-list" aria-label="${escapeAttr(TX('ui.forge-curve-aria', {from: from + 1, to: top}))}">${cells.join('')}</ol></details>`;
}
function forgeDupMeltHTML(id, L){
  const d = forgeBaseDef(id); if(!d || d.token || d.hero) return '';
  const uid = forgeUid(id), cr = forgeCreditOf(id, uid), spares = fuseSpareCount(id), spare = spares > 0, dv = duplicateValue(id), melt = meltCardValue(id, uid);
  return `<div class="forge-dup">
    ${(cr.dust || cr.gold) ? `<p class="forge-note">🧩 ${escapeHtml(TX('ui.fg-card-credit', {dust: cr.dust, gold: cr.gold}))}</p>` : ''}
    <div class="forge-dup-row">
      <button type="button" class="btn small" id="forgeGoFuseBtn" ${spare ? '' : 'disabled'} title="${escapeAttr(TX('ui.fg-fuse-blurb'))}">🧩 ${escapeHtml(TX('ui.fg-go-fuse', {n: spares}))} <small>+✨${dv.dust}</small></button>
      ${melt ? `<button type="button" class="btn small ghost ${forgeMeltArmed===id?'is-armed':''}" id="forgeMeltBtn" title="${escapeAttr(`Melts ${melt.copies} spare cop${melt.copies===1?'y':'ies'} back to level ${melt.base}. 97% of level costs return.`)}">${forgeMeltArmed===id ? `Confirm: melt for ✨ ${melt.dust}${melt.gold ? ' · ' + melt.gold + ' Leaves' : ''}` : `🔥 Melt down <small>✨${melt.dust}</small>`}</button>` : ''}
    </div>
    ${spare ? '' : `<p class="forge-note">${escapeHtml(isFactionPoolDef(d) ? TX('ui.fx2-limited')   : TX('ui.fg-fuse-no-spare'))}</p>`}
  </div>`;
}
function wireRaidViewer(v){
  if(!v || v._rv) return; v._rv = 1;
  const card = v.querySelector('.fg-rv-card'), front = v.querySelector('.fg-rv-front .card-tile'); if(!card) return;
  const rm = ()=> reducedMotion();
  let face = 0, rx = 0, ry = 0, drag = null;
  const set = (x, y, gx, gy)=>{ rx = x; ry = y; { const fc = Math.cos(y * Math.PI / 180) < -0.000001 ? 'back' : 'front'; if(card.dataset.facing !== fc) card.dataset.facing = fc; }   card.style.setProperty('--rvx', x.toFixed(2) + 'deg'); card.style.setProperty('--rvy', y.toFixed(2) + 'deg');
    if(gx != null){ card.style.setProperty('--gx', gx.toFixed(1) + '%'); card.style.setProperty('--gy', gy.toFixed(1) + '%');
      if(front){ front.style.setProperty('--hx', gx.toFixed(1) + '%'); front.style.setProperty('--hy', gy.toFixed(1) + '%'); front.style.setProperty('--hbx', (50 + (gx - 50) * .6).toFixed(1) + '%'); front.style.setProperty('--hby', (50 + (gy - 50) * .6).toFixed(1) + '%'); } } };
  const showFace = ()=> v.classList.toggle('is-back', Math.round(((face % 360) + 360) % 360) === 180);
  const turn = by=>{ face += by; card.classList.remove('is-live', 'is-drag'); set(0, face); showFace(); try{ SoundKit.gadget && SoundKit.gadget(); }catch(e){} };
  v.addEventListener('pointermove', e=>{
    const r = card.getBoundingClientRect(); if(!r.width) return;
    const px = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), py = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    if(drag){ const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved = Math.max(drag.moved, Math.abs(dx)); if(rm()) return;
      set(Math.max(-28, Math.min(28, drag.rx - dy * .3)), drag.ry + dx * .65, px * 100, py * 100); return; }
    if(e.pointerType === 'touch' || rm()) return;
    card.classList.add('is-live'); set((.5 - py) * 20, face + (px - .5) * 28, px * 100, py * 100);
  });
  v.addEventListener('pointerleave', ()=>{ if(drag) return; card.classList.remove('is-live'); set(0, face); });
  v.addEventListener('pointerdown', e=>{ if(e.target.closest('button')) return; drag = {x: e.clientX, y: e.clientY, rx, ry, moved: 0, id: e.pointerId}; card.classList.add('is-drag'); try{ v.setPointerCapture(e.pointerId); }catch(err){} });
  const end = ()=>{ if(!drag) return; const d = drag; drag = null; card.classList.remove('is-drag', 'is-live');
    if(rm()){ if(d.moved > 40) face += 180; } else face = Math.round(ry / 180) * 180;
    set(0, face); showFace(); };
  v.addEventListener('pointerup', end); v.addEventListener('pointercancel', end);
  v.addEventListener('keydown', e=>{ if(e.key === 'ArrowLeft'){ e.preventDefault(); turn(-180); } else if(e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' '){ e.preventDefault(); turn(180); } });
  const tb = v.querySelector('[data-rv-turn]'); if(tb) tb.addEventListener('click', e=>{ e.stopPropagation(); turn(180); });
}
function homePlaces(){
  const r = homeReadyCount(), out = [], community = ['friends', 'ranking', 'guild'].filter(t=> tabOpen(t)), add = (k, ico, label, n, go, clear)=> out.push({k, ico, label, n, go, clear});
  if(expeditionOpen()) add('exp', '📌', TX('ui.ex-title'), 0, ()=>{ expView = 'front'; homeGo('play', 'expedition'); });
  if(tabOpen('quests')) add('quests', '📌', 'Notices', r.q, ()=> openQuestsModal(), r.q > 0);
  if(tabOpen('deck')) add('achv', '🏆', 'Achievements', r.a, ()=> homeGo('achievements'));
  if(featureUnlocked('tavern')) add('tavern', '🍺', 'The Tavern', 0, ()=> openTavern());
  if(community.length) add('comm', '👥', 'Community', 0, ()=> switchTab(community[0]));
  if(res4TrailOpen()) add('trek', '🚐', TX('ui.res4-trail-name'), 0, ()=> switchTab('trail'));
  if(featureUnlocked('market')) add('market', '🧺', 'Flea Market', 0, ()=> homeGo('market'));
  try{ if(tabOpen('raid') && featureUnlocked('raid') && loadDialogueFlags()['raidgate_note']) add('raidgate', '🐲', raidTabLabel(), 0, ()=> homeGo('play', 'raid')); }catch(e){}
  try{ if(rel2MurgleOpen()) add('murgle', '🐸', 'Murgle Mayhem', 0, ()=>{ conquestSelectedMap = 'm8'; conquestSelectedNodeKey = null; playSubTab = 'conquest'; switchTab('play'); }); }catch(e){}
  return out;
}
function villageLamps(lit){
  lit = villageOn() ? lit || villageLit() : {}; const put = (b, k, name)=>{ const has = b.querySelector('.vl-lan'); if(!!lit[k] === !!has) return; if(has){ has.remove(); b.removeAttribute('aria-label'); if(name) b.setAttribute('aria-label', name); }
    else{ b.insertAdjacentHTML('beforeend', VL_LAMP); b.setAttribute('aria-label', _t(TX('ui.vl-lit'), {place: _t(name || VL[k].name())})); } };
  document.querySelectorAll('#nav3Tabs [data-n3]').forEach(b=>{ const k = VL_BAR[b.dataset.n3]; if(k) put(b, k); }); const av = document.getElementById('nav3Avatar'); if(av) put(av, 'you', TX('ui.home-profile'));
}
function renderHome(){
  const root = document.getElementById('view-home'), vl = villageOn(); document.body.classList.toggle('vl-on', vl);
  const arenaHome = tabOpen('arena') && featureUnlocked('arena');
  const raidHome = tabOpen('raid') && featureUnlocked('raid'), dgHome = dungeonsTabOpen();
  const drLabel = raidHome && dgHome ? TX('ui.nav1-dungeons-raids') : raidHome ? (()=>{ try{ return liveRaidDefs().length >= 2 ? 'Raids' : 'Raid'; }catch(e){ return 'Raid'; } })() : dungeonTabLabel();
  const rsnap = (!matchState && loadTutorialDone()) ? loadResumeSnapshot() : null;
  const rejoin = rsnap ? `${(rsnap.conquestNode && rsnap.conquestNode.name) || RESUME_MODE_LABEL[rsnap.mode] || 'Your fight'} · round ${rsnap.round||1}` : '';
  root.innerHTML = vl ? homeVillageHTML(rejoin) : `${homeSceneHTML()}
    <div class="home-menu is-hv2${nav3Layout() === 'A' ? ' is-n5' : ''}">
      <div class="home-menu-mark">🌰</div>
      <h1 class="home-menu-title">Bramblewood Arena</h1>
      ${levelBadgeHTML()}
      ${''  }
      ${nav3Layout() === 'A' ? nav5MenuHTML({rejoin, locked: !(loadTutorialDone() || adminModeEnabled || devModeEnabled)}) 
        : loadTutorialDone() || adminModeEnabled || devModeEnabled ? homeV2HTML({rejoin, arenaHome, raidHome, dgHome, drLabel})   : homeLockHTML()}
      <p class="home-discover-hint tip-ticker" id="homeTipTicker" aria-live="polite"></p>
    </div>`;
  if(vl){ document.body.classList.toggle('vl-night', currentTimeOfDay() === 'night' || loadAtmosphere() === 'moonlit'); root.querySelector('#vlAge').onclick = ()=>{ try{ SoundKit.woodKnock(); }catch(e){} villageSheet('ages'); }; villageLamps(); renderVillage(root.querySelector('.vl')); }
  else{ nav5Wire(root); adminReelBtn(root); }
  root.querySelectorAll('[data-hometab]').forEach(b=> b.addEventListener('click', ()=>{ const t = b.getAttribute('data-hometab');
    if(t === 'tavern') openTavern(); else homeGo(t); }));
  setTimeout(()=>{ try{ if(currentTab === 'home') rel2TellMurgle(); }catch(e){} }, 1200);
  setTimeout(()=>{ try{ if(currentTab === 'home' && raidgateOpen()) renderHome(); }catch(e){} }, 1300);
  { const nf = homeNextFight(), fb = document.getElementById('homeFightBtn'); if(fb && nf) fb.addEventListener('click', ()=> nf.node.pro ? startProFight(nf.node.key) : startConquestMatch(nf.map.id, nf.node.key, {stage:true}));
    root.querySelectorAll('.hv2-card[data-defid]').forEach(c=> c.addEventListener('click', ()=> openCardDetail(c.dataset.defid, {shownLevel: +c.dataset.shownLevel})));
    const on = (id, f)=>{ const e = document.getElementById(id); if(e) e.addEventListener('click', f); };
    on('homeChipRaid', ()=> homeGo('play', 'raid')); on('homeChipEgg', ()=> switchTab('nest')); on('homeChipClaim', ()=>{ if(homeReadyCount().q) openQuestsModal(); else homeGo('achievements'); }); on('homeMoreBtn', ()=> nav3MoreSheet()); root.querySelectorAll('.hv2-place').forEach(b=>{ const was = wireLongPressLabel(b); b.addEventListener('click', e=>{ if(was()){ e.stopImmediatePropagation(); e.preventDefault(); } }, true); }); }
  const rj = document.getElementById('homeRejoinBtn'); if(rj) rj.addEventListener('click', ()=>{ if(!resumeAbandonedMatchNow()) renderHome(); });
  const ab = document.getElementById('homeArenaBtn'); if(ab) ab.addEventListener('click', ()=> homeGo('play', 'arena'));
  { const fg = document.getElementById('homeForgeBtn'); if(fg) fg.addEventListener('click', ()=>{ codexSubTab = 'forge'; switchTab('codex'); }) }
  const rb = document.getElementById('homeRaidBtn'); if(rb) rb.addEventListener('click', ()=> homeGo('play', raidHome ? 'raid' : 'dungeons'));
  setTimeout(()=>{ try{ checkXpMilestones(); }catch(e){} }, 900);
  if(!vl){ wireHomeMenuFlourish(root);
  wireHomeScene(root);
  try{ mountSceneShader(root.querySelector('.hs-back'), {scale: 0.5, intensity: 0.8}); }catch(e){}
  startTipTicker(document.getElementById('homeTipTicker')); }
  setTimeout(()=>{ if((loadConquestProgress().completed || []).some(x=> !/^(m1|mtut):/.test(x))) pzCall('pzHome'); }, 1500);
}
function shopRaidTicketShelfHTML(i, selected){
  const k = 'raidticket:1', full = shopRaidTicketFull(), tilt = ((i*37) % 7) - 3, name = raidTicketItemName();
  return `<button type="button" class="shelf-item is-kit ${full?'is-off':''} ${k===selected?'is-selected':''}" data-shelfitem="${k}" aria-pressed="${k===selected}" aria-label="${escapeAttr(name)}"><span class="shelf-kit" aria-hidden="true"><span class="sk-ico">${raidTicketItemIcon()}</span></span><span class="shelf-tape" style="--tilt:${tilt}deg">${escapeHtml(name)}</span><span class="shelf-tag">${shopRaidTicketStock() < 1 ? escapeHtml(TX(shopRaidTicketSoldOut() ? 'ui.rw3-rt-sold-out' : 'ui.rw3-rt-not-today')) : full ? escapeHtml(TX('ui.rename-ticket-full-tag')) : shelfPriceHTML(RAID_TICKET_ITEM_COST)  }</span></button>`;
}
function itemLanded(m, id, r, targets, deaths){
  const d = ITEM_DEFS[id], tint = ITEM_TINT[id] || '#ffd36a';
  try{ const s = ITEM_SOUND[id]; if(s && SoundKit[s]) SoundKit[s](); }catch(e){}
  const floatFor = t=> id === 'draught' ? d.icon + '+' + r.n : id === 'kindling' ? d.icon + '+1' : id === 'scoutmap' ? d.icon + '+' + r.n : id === 'firepot' ? d.icon + '-3'
    : id === 'honeycake' ? d.icon + '+' + ((r.per && r.per[t.uid]) || 2) : id === 'whetstone' ? '⚔️+1' : '⏳+1';
  const cls = id === 'firepot' || id === 'caltrops' ? 'dmg' : id === 'whetstone' || id === 'kindling' || id === 'scoutmap' ? 'gold' : 'heal';
  targets.forEach(t=>{ try{
    const host = fxHostAt(t.el.isConnected ? t.el : document.body, 1900, t.el.isConnected ? null : t.rect);
    host.style.setProperty('--ik', tint);
    const ring = document.createElement('span'); ring.className = 'item-hit-ring'; host.appendChild(ring);
    if(id === 'firepot' && r.hit && r.hit[t.uid]) dnFloat(host, r.hit[t.uid].d, {type:'heat', mods: r.hit[t.uid].mods, fit:true}); else floatText(host, floatFor(t), cls);
    if(t.el.isConnected){ t.el.classList.remove('item-hit'); void t.el.offsetWidth; t.el.style.setProperty('--ik', tint); t.el.classList.add('item-hit'); setTimeout(()=>{ try{ t.el.classList.remove('item-hit'); }catch(e){} }, 700); }
  }catch(e){} });
  try{ pushLog({type:'itemUsed', item:id, r:{n:r.n, k:r.k, dead:r.dead}}); }catch(e){}
  try{ itemCallout(id, itemResultText(id, r)); }catch(e){}
  const redraw = ()=>{ if(matchState !== m) return; try{ renderBoard(); }catch(e){} try{ renderHUD(); }catch(e){} try{ renderHand && renderHand(); }catch(e){} };
  const died = (deaths || []);
  if(died.length){ died.forEach(ev=>{ try{ pushLog(ev); renderVfxForEvent(ev); }catch(e){} }); setTimeout(redraw, 650); }
  else redraw();
}
function invVisible(items, seen){
  const out = []; let changed = false;
  items.forEach(it=>{ const st = seen[it.key] || 0;
    if(it.count > 0 && st < 2){ out.push(Object.assign({isNew:true}, it)); seen[it.key] = 2; changed = true; }
    else if(it.count > 0 || st > 0) out.push(Object.assign({isNew:false}, it)); });
  return {list: out, changed};
}
function c18StarPathGrant(n){ if(!n || !n.card) return false; let got = false; try{ got = unlockCardForPlayer(n.card, 'starpath'); }catch(e){}
  try{ ui27AchvCardsPending.push(n.card); ui27RevealAchvCards(); }catch(e){} return got; }
function wildpathTipHTML(n, all){
  const r = wildpathRanks()[n.id] || 0, st = wildpathCanLearn(n), c = wildpathCost(n);
  const need = (n.req||[]).length ? 'Comes after ' + n.req.map(q=> (all.find(x=> x.id === q) || {}).name || q).join(' or ') + '.' : 'A starting mark.';
  const state = st === 'max' ? 'Learned.' : st === 'locked' ? 'Learn the one before first.' : st === 'points' ? `Needs ✦ ${c}; you have ✦ ${wildpathAvailable()}.` : 'Ready to learn.';
  return `<b>${n.icon} ${escapeHtml(n.name)}</b>${n.capstone ? ' <small>capstone</small>' : ''}<span>${escapeHtml(n.desc)}</span><small>✦ ${c} a rank${n.ranks ? ` · ${r}/${n.ranks} learned` : ''}</small><small>${escapeHtml(need)} ${escapeHtml(state)}</small>`;
}
function adminEntryVisible(){
  if((LAUNCH_BUILD || BW.packed) && !isDevHost()) return false;
  return !!(cloudCardAdmin || devModeEnabled || adminModeEnabled || /^(file:|https?:\/\/(localhost|127\.0\.0\.1))/.test(location.href));
}
function endDeckDraft(){ deckDraftOn = false; deckDirty = false; document.getElementById('deckSaveBar')?.remove(); }
function applyCloudShopPacks(r){
  cloudShopPacks = (!r.deleted && r.data && Array.isArray(r.data.packs) && r.data.packs.length) ? r.data.packs : null;
  packIndexReset();
  try{ if(currentTab==='shop') renderShop(); }catch(e){}
}
function packMerchantLocked(p){ const sp = packMerchant(p); return !!(sp && !featureUnlocked(sp.key)); }
function saveShopPacksOverride(){ return ensureGroup("admin").then(()=> saveShopPacksOverride.apply(this, arguments)); }
function refreshShopAfford(){
  document.querySelectorAll('#shopPackGrid [data-buypack]').forEach(btn=>{
    const pack = shopPacksAll().find(p=>p.id===btn.getAttribute('data-buypack'));
    btn.disabled = !canAffordPacks(pack, +(btn.dataset.qty||1));
  });
  const row = document.getElementById('shopCurrencyRow');
  if(row) row.innerHTML = shopCurrencyRowInnerHTML();
}
function shopBundlesOpen(){ return adminModeEnabled || playerMapReach() >= PACK_QTY_TIERS[0][1]; }
function shopKitFull(id){ return itemCount(id) >= ITEM_CAP; }
function packQtyOptions(p){
  const reach = playerMapReach(), out = [1];
  for(const [q, map] of PACK_QTY_TIERS){ if(!adminModeEnabled && reach < map) break; if(!adminModeEnabled && !canAffordPacks(p, out[out.length - 1])) break; out.push(q); }
  return out;
}
function shelfRows(){
  const prem = shopMode === 'premium';
  const packs = shopFeaturedFirst(shopPacksAll().filter(p=> adminModeEnabled || (packOnSale(p) && packPoolReady(p)))), onSale = packs.filter(p=> packOnSale(p) && shopBundlesOpen());
  const chunk = (items, n, kinds)=>{ const out = []; for(let i = 0; i < items.length; i += n) out.push({kind:kinds[(i/n) % kinds.length], items:items.slice(i, i + n)}); return out; };
  const narrow = window.matchMedia && matchMedia('(max-width:560px)').matches;
  return [
    ...chunk([...(prem ? [] : packs.map(p=> ({pack:p, qty:1}))), ...(!prem && shopKitToday() ? [{kit:shopKitToday(), qty:1}] : []), ...(prem && shopTicketOnShelf() ? [{ticket:true, qty:1}] : [])  , ...(prem && shopRaidTicketOnShelf() ? [{raidTicket:true, qty:1}] : [])  , ...(prem ? [] : [{bread:true, qty:1}])], narrow ? 3 : 5, ['straight', 'crooked-r']),
    ...(!prem && onSale.length === 1 ? [
      ...chunk(onSale.flatMap(p=> [10, 25].filter(q=> packQtyOptions(p).includes(q) || adminModeEnabled).map(q=> ({pack:p, qty:q}))), narrow ? 2 : 4, ['crooked', 'straight']),
      ...chunk(onSale.flatMap(p=> [50, 100].filter(q=> packQtyOptions(p).includes(q) || adminModeEnabled).map(q=> ({pack:p, qty:q}))), narrow ? 2 : 4, narrow ? ['straight', 'crooked-r'] : ['stepped'])] : []),
  ].filter(r=> r.items.length);
}
function shelfGoodsHTML(p, qty){
  if(qty >= 50) return `<span class="shelf-crate" aria-hidden="true">${boosterHTML(p, 'is-peek is-l')}${boosterHTML(p, 'is-peek')}${boosterHTML(p, 'is-peek is-r')}<span class="crate-front"><b>×${qty}</b></span></span>`;
  if(qty > 1) return `<span class="shelf-bundle" aria-hidden="true">${boosterHTML(p, 'is-fan is-l')}${boosterHTML(p, 'is-fan is-r')}${boosterHTML(p, 'is-fan')}<span class="bundle-twine pl1-ribbon"><i class="pl1-rib-band"><b>×${qty}</b></i></span></span>`;
  return boosterHTML(p);
}
function nurseMasteryOf(id){ const p = nurseMasteryParts(id); return p ? p.total : 0; }
function nextNestUnlock(n){
  const i = nestSlotsOpen(n); const u = NEST_UNLOCKS[i]; if(!u) return null;
  const reached = nestMapReached(u.map), c = u.cost || {};
  return {i, map:u.map, cost:c, reached, affordable: (myCurrencies.gold||0) >= (c.gold||0) && (myCurrencies.dust||0) >= (c.dust||0)};
}
function nestBuildRowHTML(){
  const n = nestState(), nx = nextNestUnlock(n), open = nestSlotsOpen(n), max = Math.min(NEST_SLOTS, NEST_UNLOCKS.length);
  return `<div class="forge-upgrade upg-row nest-build-row" role="group" aria-label="${escapeAttr(TX('ui.nest-upg-title'))}"><div class="fu-now"><b>${escapeHtml(TX('ui.nest-upg-title'))}</b> <small>${escapeHtml(TX('ui.nest-upg-built', {open, max}))}</small></div>
    <div class="fu-next">${!nx ? `<span>${escapeHtml(TX('ui.nest-upg-all'))}</span>` : !nx.reached ? `<span class="fu-gate">🔒 ${escapeHtml(TX('ui.ui21-nest-discovery'))}</span>`  
      : `<button type="button" class="btn small primary" data-nest-build="1" ${nx.affordable ? '' : 'aria-disabled="true"'}>${escapeHtml(TX('ui.nest-upg-btn'))}${btnCostHTML(nx.cost)}</button>`}</div></div>`;
}
function nestRefusalText(why){ return why === 'taken' ? TX('ui.nf-nest-taken') : why === 'locked' ? TX('ui.nf-nest-locked') : TX('ui.nf-nest-full'); }
function canAffordNurture(id){ const c = nurtureCostFor(id); return Object.keys(c).every(k=> (myCurrencies[k]||0) >= c[k]); }
function metaFx(kind, sel, opts){
  try{ const F = window.SkillFX; if(!F || !F[kind] || reducedMotion()) return;
    setTimeout(()=>{ const el = typeof sel === 'string' ? document.querySelector(sel) : sel; if(el && el.getBoundingClientRect().width) F[kind](el, opts || {}); }, 60);
  }catch(e){}
}
function decorateHolo(root){
  (root || document).querySelectorAll('.card-tile.is-holo').forEach(t=>{
    if(t.querySelector(':scope > .holo-layer')) return;
    const l = document.createElement('span'); l.className = 'holo-layer'; l.setAttribute('aria-hidden','true'); t.appendChild(l);
    if(t.classList.contains('holo-starlight')){
      const gl = document.createElement('span'); gl.className = 'holo-glitter'; gl.setAttribute('aria-hidden','true');
      gl.innerHTML = Array.from({length:9}, (_, k)=> `<i style="left:${(11 + (k*37)%80)}%;top:${(9 + (k*53)%82)}%;animation-delay:${(k*0.37)%2.6}s"></i>`).join('');
      t.appendChild(gl);
    }
    const kind = t.classList.contains('holo-molten') ? 'molten' : t.classList.contains('holo-sakura') ? 'sakura' : t.classList.contains('holo-sparkle') ? 'sparkle' : t.classList.contains('holo-frost') ? 'frost' : '';
    if(kind){
      const f = document.createElement('span'); f.className = 'foil-fx'; f.setAttribute('aria-hidden','true');
      if(kind === 'molten') f.innerHTML = [12, 31, 52, 68, 86].map((x, k)=> `<i style="left:${x}%; --len:${14 + (k*11)%22}px; animation-delay:${-(k*1.7)%6}s"></i>`).join('');
      if(kind === 'sakura') f.innerHTML = Array.from({length:12}, (_, k)=> `<i style="left:${(k*29)%96}%; --d:${6 + (k*1.3)%4}s; --dl:${-(k*0.9)}s; --sx:${((k%5) - 2)*10 + 8}px; transform:scale(${0.8 + (k%3)*0.2})"></i>`).join('');
      if(kind === 'sparkle') f.innerHTML = Array.from({length:12}, (_, k)=> `<i style="left:${(9 + (k*41)%84)}%; top:${(7 + (k*59)%86)}%; --dl:${((k*0.31)%1.9).toFixed(2)}s; --h:${(k*67)%360}"></i>`).join('');
      t.appendChild(f);
    }
    const g = document.createElement('span'); g.className = 'holo-glare'; g.setAttribute('aria-hidden','true'); t.appendChild(g);
  });
  try{ if(window.ProcFX) ProcFX.decorateOld(root || document); }catch(e){}
}
function ui9PackLevelPick(){
  try{ const defs = getCardDefs(), ok = id=> defs[id] && !defs[id].locked && !defs[id].token && getCardLevel(id) < 10;
    const owned = [...myUnlockedCardIds].filter(ok); if(!owned.length) return null;
    const md = (myDecks || []).find(d=> d.id === mainDeckId) || getActiveDeck(), counts = (md && md.counts) || {};
    const inDeck = owned.filter(id=> (counts[id] | 0) > 0), pool = inDeck.length ? inDeck : owned;
    return pool[Math.floor(Math.random() * pool.length)]; }catch(e){ return null; }
}
function legendaryHeldBack(d){ try{ return !!d && roadRarityStep(d.rarity) >= roadRarityStep('legendary') && trackMapReached() < 21; }catch(e){ return false; } }
function grantFactionPack(id, n, opts){ if(!FACTION_PACKS[id]) return []; const out = [];
  for(let i = 0; i < (n||1); i++){ const c = creditFactionPack(id); if(!c){ const o = loadFactionPacks(); o[id] = (o[id]||0) + 1; saveFactionPacks(o); continue; } out.push(c); if(!(opts && opts.silent)) queuePackReveal(c.pack, c.o); }
  return out; }
function holdPacksForReplay(){ if(packRevealQueue.length) packHoldForReplay = Date.now(); }
function openFactionPack(id){
  const fp = FACTION_PACKS[id]; if(!fp) return false;
  const busy = document.getElementById('packOpenOverlay'); if(busy && !busy.hidden) return false;
  if(!factionPackPool(fp, 'own').length){ showToast(TX('toast.this-pack-is-empty-right-now'), 'error'); return false; }
  const inv = loadFactionPacks(); if(!(inv[id] > 0)) return false;
  const c = creditFactionPack(id); if(!c) return false;
  inv[id]--; saveFactionPacks(inv);
  queuePackReveal(c.pack, c.o);
  return true;
}
function faction2Copies(d){ return (d && d.rarity || 'common') === 'common' ? 2 : 1; }
function faction2SideIds(side){ const want = side === 'hummingbirds' ? 'tribes' : side === 'generic' ? 'shared' : '', defs = getCardDefs(); return factionPoolCardIds().filter(id=> ((cardSourceOf(defs[id]).side) || '') === want); }
function rarityClass(r){ r = r || 'common'; return (r === 'common' || r === 'uncommon' || r === 'rare') ? r : (r === 'starter' ? 'common' : 'high'); }
function grantFreePack(id, n, opts){ const out = [];
  for(let i = 0; i < (n||1); i++){ const c = creditFreePack(id); if(!c){ const o = loadFreePacks(); o[id] = (o[id]|0) + 1; saveFreePacks(o); continue; } out.push(c); if(!(opts && opts.silent)) queuePackReveal(c.pack, c.o); }
  return out; }
function openFreePack(id){
  const busy = document.getElementById('packOpenOverlay'); if(busy && !busy.hidden) return false;
  const inv = loadFreePacks(); if(!((inv[id]|0) > 0)) return false;
  const c = creditFreePack(id); if(!c) return false;
  inv[id] = (inv[id]|0) - 1; saveFreePacks(inv);
  queuePackReveal(c.pack, c.o);
  return true;
}
function openGuildRenameDialog(){
  if(!myGuild || document.getElementById('guildRenameOverlay')) return;
  const g = myGuild, have = renameTickets();
  const ov = document.createElement('div'); ov.id = 'guildRenameOverlay'; ov.className = 'name-prompt-overlay';
  ov.innerHTML = `<form class="name-prompt" role="dialog" aria-modal="true" aria-labelledby="grTitle" autocomplete="off" novalidate>
    <div class="np-ico" aria-hidden="true">${escapeHtml(g.icon || '🛡️')}</div>
    <h2 id="grTitle">${escapeHtml(TX('ui.guild-rename-title'))}</h2>
    <p>${escapeHtml(TX('ui.guild-rename-rules', {min: GUILD_NAME_MIN, max: GUILD_NAME_MAX}))}</p>
    <input id="grInput" type="text" maxlength="${GUILD_NAME_MAX}" minlength="${GUILD_NAME_MIN}" value="${escapeAttr(g.name || '')}" aria-label="${escapeAttr(TX('ui.guild-rename-title'))}" aria-describedby="grMsg grCost">
    <p id="grCost">${escapeHtml(have ? TX('ui.guild-rename-cost', {n: have}) : TX('ui.guild-rename-no-ticket', {price: RENAME_TICKET_PRICE}))}</p>
    <p class="name-len-msg" id="grMsg" role="alert" aria-live="polite" hidden></p>
    <button type="submit" class="btn primary big" id="grOk" ${have ? '' : 'aria-disabled="true"'}>${escapeHtml(TX('ui.guild-rename-ok'))}</button>
    ${have ? '' : `<button type="button" class="btn" id="grShop">${escapeHtml(TX('ui.guild-rename-to-shop'))}</button>`}
    <button type="button" class="btn" id="grCancel">${escapeHtml(TX('ui.guild-rename-cancel'))}</button></form>`;
  document.body.appendChild(ov);
  const inp = ov.querySelector('#grInput'), msg = ov.querySelector('#grMsg'), okBtn = ov.querySelector('#grOk');
  const say = t=>{ msg.textContent = t; msg.hidden = !t; if(t) inp.setAttribute('aria-invalid', 'true'); else inp.removeAttribute('aria-invalid'); };
  const close = ()=>{ ov.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = e=>{ if(e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  setTimeout(()=>{ inp.focus(); inp.select(); }, 50);
  inp.addEventListener('input', ()=> say(''));
  ov.querySelector('#grCancel').addEventListener('click', close);
  ov.addEventListener('pointerdown', e=>{ if(e.target === ov) close(); });
  const shopBtn = ov.querySelector('#grShop'); if(shopBtn) shopBtn.addEventListener('click', ()=>{ close(); shopMode = 'premium'; shopSelected = 'ticket:1'; switchTab('shop'); });
  ov.querySelector('form').addEventListener('submit', async e=>{
    e.preventDefault(); if(okBtn.disabled) return;
    if(renameTickets() < 1){ say(TX('ui.guild-rename-no-ticket', {price: RENAME_TICKET_PRICE})); denyShake(okBtn); return; }
    const chk = guildNameProblem(inp.value, g.name); if(chk.err){ say(chk.err); denyShake(inp); inp.focus(); return; }
    okBtn.disabled = true; say('');
    const res = await renameGuild(g.id, chk.name, g.name);
    okBtn.disabled = false;
    if(res.error){ say(res.error); if(!res.notOn){ denyShake(inp); inp.focus(); } return; }
    close();
    if(myGuild && myGuild.id === g.id) myGuild.name = res.name;
    guildBrowseList = null;
    try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e2){}
    showToast(TX('toast.guild-renamed', {name: res.name, n: renameTickets()}), 'ok');
    if(currentTab === 'guild') renderGuild();
  });
}
function guildBrambleHpPct(){ return GuildM ? GuildM.brambleHpPct(guildRaidLevels().levels) : 0; }
function res3LevelTrackHTML(){
  const L = playerLevelInfo(), pct = L.need ? Math.round(L.into / L.need * 100) : 0, steps = [];
  for(let n = L.level + 1; steps.length < 6 && n <= L.level + 12; n++){ const g = res3LevelRewardsAt(n); if(g.length || steps.length < 3) steps.push({n, g}); }
  return `<section class="res3-lt" aria-label="${escapeAttr(TX('ui.res3-lt-aria', {n: L.level, into: L.into, need: L.need}))}">
    <div class="res3-lt-now"><b class="res3-lt-lv">⭐ ${escapeHtml(TX('ui.res3-lt-level', {n: L.level}))}</b><span class="res3-lt-bar"><span style="width:${pct}%"></span></span><small>${escapeHtml(TX('ui.res3-lt-xp', {into: L.into, need: L.need}))}</small></div>
    <ol class="res3-lt-next">${steps.map((s, i)=> `<li class="res3-lt-step${i === 0 ? ' is-next' : ''}" tabindex="0" data-tip="${escapeAttr(s.g.length ? s.g.map(res3LevelRewardName).join(' + ') : TX('ui.res3-lt-none'))}"><span class="res3-lt-n">${escapeHtml(TX('ui.res3-lt-level', {n: s.n}))}</span><span class="res3-lt-gift" aria-hidden="true">${s.g.length ? s.g.map(res3LevelRewardIcon).join('') : '·'}</span><span class="sr-only">${escapeHtml(s.g.map(res3LevelRewardName).join(', '))}</span></li>`).join('')}</ol>
  </section>`;
}
function res4TrailState(){
  const month = res4MonthKey(); let st = res4TrailRead();
  if(!st){ st = res4TrailFresh(month); res4TrailSave(st); }
  if(st.month !== month){ const old = st; st = res4TrailFresh(month, old); res4TrailSave(st); res4TrailPayLeftovers(old, st); st = res4TrailRead() || st; }
  const day = localDayKey(), week = weekKey(); let dirty = false;
  if(st.day !== day){ st.day = day; st.dayTiers = []; dirty = true; }
  if(st.week !== week){ st.week = week; st.weekTiers = []; st.ch = []; st.chPaid = []; st.decks = []; dirty = true; }
  if(!st.ch.length){ st.ch = res4TrailDrawChallenges(week); if(st.ch.length) dirty = true; }
  if(dirty) res4TrailSave(st);
  return st;
}
function renderAchievementsPage(){
  const root = document.getElementById('view-achievements'); if(!root) return;
  root.innerHTML = `${achievementsPanelHTML()}`;
  wireAchievementsPanel();
}
function ui17ResetKeys(keys){ return keys.filter(k=> /^(bramblewood|bw_)/.test(k) && !DEVICE_SETTING_KEYS.test(k) && !UI17_RESET_KEEP.test(k)); }
function renderProfile(){
  const root = document.getElementById('view-profile');
  const acctOpen = !!root.querySelector('#cloudAccountPanel[open]');
  const bg = typeof conquestSelectedMap === 'string' && TENT_BG.has(conquestSelectedMap) ? conquestSelectedMap : 'm1';
  root.innerHTML = `<div class="pf">
    <div class="pf-scene" aria-hidden="true" style="background-image:url('${artUrl('tentative/bg-' + bg)}')"></div>
    ${profileHeroHTML()}
    ${res3LevelTrackHTML()  }
    <div class="pf-sheet">
      <div class="pf-wallet"><div class="pf-wallet-row">${['gold','gems','dust','metal'].concat(featureUnlockedSafe('tavern') || (myCurrencies.beer||0) > 0 ? ['beer'] : []).concat(blossomsShown() ? ['blossoms'] : []  ).map(k=> currencyPillHTML(k)).join('')}</div></div>
      ${profileCollectionCardHTML()  }
      ${profileAchievementsCardHTML()}
      ${profileUpgradesHTML()  }
      ${profileMedalsHTML()  }
      ${loadRecentOpponents().length ? matchLogPanelHTML()   : ''}
      ${profileAccountHTML(aboutYouHTML() + tutorialResetHTML()   + `<button type="button" class="btn small ghost pf-logout" id="logoutBtn">🚪 ${escapeHtml(TX(isSignedIn() ? 'ui.pf-signout' : 'ui.pf-logout'))}</button>`)}
    </div>
    ${adminProfileToolsHTML()}
  </div>`;
  if(acctOpen) document.getElementById('cloudAccountPanel').open = true;
  wireMatchLogPanel(root);
  document.getElementById('pfAvatarBtn').onclick = openCharacterEditor;
  root.querySelectorAll('[data-cos2-open]').forEach(b=> b.onclick = ()=> cos2OpenWardrobe(b.dataset.cos2Open));
  document.getElementById('pfAchvBtn').onclick = ()=> switchTab('achievements');
  { const sb = document.getElementById('pfScoreBtn'); if(sb) sb.onclick = ()=>{ let open = true; try{ open = tabOpen('codex'); }catch(e){} if(!open) return; codexSubTab = 'browse'; switchTab('codex'); }; }
  wireAboutYou(); wireAdminProfileTools(); wireTutorialReset(root);
  document.getElementById('pfRivalsBtn').onclick = openRivalsView;
  document.getElementById('logoutBtn').addEventListener('click', async()=>{
    if(isSignedIn()){ if(!(await bwAsk(TX('dialog.sign-out-your-progress-is-saved')  ))) return; signOutAndSwitch(); return; }
    if(!(await bwAsk(TX('dialog.log-out-your-decks-currencies-and')))) return;
    clearMyProfile();
    matchHistoryList = null;
    showLoginScreen();
  });
  const statusLine = document.getElementById('cloudSyncStatusLine');
  if(statusLine) statusLine.textContent = !sbClient ? 'Cloud sync unavailable right now.' : (isSignedIn() ? '✅ Active, your progress is backed up' : (cloudReady ? 'Playing as a guest.' : 'Connecting…'));
  wireAuthForm('profile', mode=>{
    showToast(mode==='create' ? TX('toast.account-created-everything-you-ve-done') : TX('toast.logged-in-this-device-now-has'), 'ok');
    renderProfile(); refreshAuthGateUI(); fix3AfterSignIn();
  });
  const pwForm = document.getElementById('addPasswordForm');
  if(pwForm) pwForm.addEventListener('submit', async e=>{
    e.preventDefault();
    const pw = document.getElementById('addPasswordInput').value; const m = document.getElementById('addPasswordMsg');
    const say = (t,err)=>{ m.hidden=false; m.textContent=t; m.classList.toggle('error',!!err); };
    if(pw.length<8){ say('Use at least 8 characters.', true); return; }
    try{ const { data, error } = await sbClient.auth.updateUser({password:pw}); if(error) throw error; if(data && data.user) cloudSessionUser = data.user; say('Saved — you can now also log in with your email and this password.'); }
    catch(err){ say(authErrorText(err), true); }
  });
}
function friendRowHTML(item, kind){
  const p = item.other; const on = Social.online.has(p.id);
  const name = escapeHtml(p.display_name || 'Player');
  const status = kind==='friend' ? (on ? '<span class="fr-on">● Online</span>' : `<span class="fr-off">Last seen ${relTime(p.last_seen_at)}</span>`) : (p.rating ? `Rating ${Math.round(p.rating)}` : '');
  let actions = '';
  if(kind==='friend') actions = `<button type="button" class="btn small primary" data-fr-invite="${p.id}">⚔️ Invite</button><button type="button" class="btn small ghost" data-fr-menu="${p.id}" aria-label="More for ${name}">⋯</button>`;
  if(kind==='incoming') actions = `<button type="button" class="btn small primary" data-fr-accept="${item.row.id}">Accept</button><button type="button" class="btn small" data-fr-decline="${item.row.id}">Decline</button>`;
  if(kind==='outgoing') actions = `<span class="fr-pending">Pending</span><button type="button" class="btn small ghost" data-fr-remove="${p.id}">Cancel</button>`;
  if(kind==='blocked') actions = `<button type="button" class="btn small" data-fr-remove="${p.id}">Unblock</button>`;
  return `<div class="fr-row" data-fr-id="${p.id}">
    <div class="fr-avatar ${on?'is-on':''}" aria-hidden="true">${escapeHtml((p.display_name||'?').trim().charAt(0).toUpperCase())}</div>
    <div class="fr-main"><div class="fr-name">${name}</div><div class="fr-sub">${status}</div></div>
    <div class="fr-actions">${actions}</div>
  </div>`;
}
function wireFriendsExtras(root){
  const box = root.querySelector('#frExtras'); if(!box) return;
  box.onclick = e=>{
    const t = e.target.closest('button'); if(!t) return;
    if(t.dataset.npcAdd){ const k = t.dataset.npcAdd, mine = loadNpcFriends(); if(!mine.includes(k)){ mine.push(k); saveNpcFriends(mine); }
      const pick = NPC_FRIEND_PICKS.find(p=> p.who === k) || {hi:['Friends!']}, sp = DIALOGUE_SPEAKERS[k] || {};
      try{ SoundKit.unlockChime ? SoundKit.unlockChime() : SoundKit.buffUp(); }catch(_){}
      showToast(`${sp.icon || '🌿'} ${sp.name || k}: “${pick.hi[0]}”`, 'ok');
      npcSuggestRevealed = true; renderFriends(); return; }
    if(t.dataset.npcHi){ const k = t.dataset.npcHi, pick = NPC_FRIEND_PICKS.find(p=> p.who === k) || {hi:['Hello!']}, sp = DIALOGUE_SPEAKERS[k] || {};
      const line = pick.hi[Math.floor(Math.random() * pick.hi.length)];
      DIALOGUES['npcfriend:' + k] = {lines:[{who:k, text:line}]};
      try{ playDialogue('npcfriend:' + k); }catch(_){ showToast(`${sp.icon || '🌿'} ${sp.name || k}: “${line}”`); }
      return; }
    if(t.dataset.frRo != null) openRecentOpponentDeck(+t.dataset.frRo);
  };
  const sug = box.querySelector('#frSuggest.is-waiting');
  if(sug) setTimeout(()=>{ if(!sug.isConnected) return; npcSuggestRevealed = true; sug.hidden = false; sug.classList.remove('is-waiting'); sug.classList.add('is-in'); }, 1000);
}
function marketBrowseHTML(){
  if(Market.error) return netErrorHTML(Market.error, 'market', marketRetry);
  if(Market.loading || Market.listings===null) return '<p class="fr-empty">Loading the market…</p>';
  const q = Market.q.trim().toLowerCase();
  const rows = Market.listings.filter(l=>{ const d = Registry.card(l.card_id); return d && (!q || d.name.toLowerCase().includes(q)) && (!Market.rarity || d.rarity===Market.rarity); });
  if(!rows.length) return `<p class="fr-empty">${Market.listings.length ? 'No listings match your filters.' : 'Nothing for sale yet — be the first to list a card from the Sell tab.'}</p>`;
  return `<div class="mk-grid">${rows.map(l=>{
    const d = Registry.card(l.card_id); const mine = l.seller_id===cloudUserId; const seller = (Registry.users._cache.get(l.seller_id)||{}).display_name || 'Player';
    const afford = (myCurrencies[l.currency]||0) >= l.price;
    return `<div class="mk-item">${cardTileHTML(d, {inPlay:true, size:'full'  })}${l.foil?'<div class="mk-foil">✨ Foil</div>':''}
      <div class="mk-meta">${priceHTML(l.price, l.currency)}<span class="mk-seller">by ${escapeHtml(seller)}</span></div>
      ${mine ? '<button type="button" class="btn small" disabled>Your listing</button>' : `<button type="button" class="btn small primary" data-mk-buy="${l.id}" ${afford||!isSignedIn()?'':'disabled'} title="${afford?'':'Not enough '+escapeAttr((CURRENCY_META[l.currency]||{}).label||'')}">Buy</button>`}
    </div>`; }).join('')}</div>`;
}
function caveScreenHole(cr, clip){
  const r = clip ? {left: Math.max(cr.left, clip.left), top: Math.max(cr.top, clip.top), right: Math.min(cr.right, clip.right), bottom: Math.min(cr.bottom, clip.bottom)} : cr;
  if(!r || !(r.right - r.left > 0) || !(r.bottom - r.top > 0)) return null;
  const px = v=> v.toFixed(1) + 'px';
  return {img: [`linear-gradient(to bottom, #000 ${px(r.top)}, transparent ${px(r.top)})`, `linear-gradient(to bottom, transparent ${px(r.bottom)}, #000 ${px(r.bottom)})`,
    `linear-gradient(to right, #000 ${px(r.left)}, transparent ${px(r.left)})`, `linear-gradient(to right, transparent ${px(r.right)}, #000 ${px(r.right)})`], comp: ['add', 'add', 'add', 'add']};
}
function ui13TorchTaken(){ try{ return !!loadDialogueFlags()[UI13_TORCH.flag]; }catch(e){ return false; } }
function showMapVeil(host, map, layer){
  if(!host || !map) return;
  host.querySelectorAll(':scope > .map-veil').forEach(v=> v.remove());
  const n = typeof mapNumberOf==='function' ? mapNumberOf(map.id) : null;
  const cave = mapBlotsOut(map);
  const v = document.createElement('div'); v.className = 'map-veil' + (cave ? ' is-cave' : ''); v.setAttribute('role', 'status');
  v.innerHTML = `<div class="mv-card"><span class="mv-ico" aria-hidden="true">${map.icon||'🗺️'}</span><b class="mv-name">${escapeHtml(map.name)}</b>${n!=null ? `<small class="mv-num">Map ${n}</small>` : ''}<span class="mv-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="sr-only">Loading the map…</span></div>`;
  host.appendChild(v); try{ SoundKit.mapOpen(); }catch(e){}
  const t0 = performance.now();
  let done = false;
  const lift = ()=>{ if(done) return; done = true; const wait = Math.max(0, 350 - (performance.now() - t0));
    setTimeout(()=>{ v.classList.add('is-lifting'); setTimeout(()=> v.remove(), 520); if(cave) caveLightSpread(document.getElementById('conquestCanvas')); }, wait); };
  const fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
  const layerReady = new Promise(res=>{ if(!layer || layer.drawn) res(); else layer.onFirstFrame = res; });
  Promise.all([fontsReady, layerReady]).then(()=> requestAnimationFrame(()=> requestAnimationFrame(lift)));
  setTimeout(lift, 1800);
}
function expChangesIn(){ const t = new Date(), ms = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1) - t; return TX('ui.ex4-changes', {h: Math.floor(ms / 36e5), m: Math.floor(ms % 36e5 / 6e4)}); }