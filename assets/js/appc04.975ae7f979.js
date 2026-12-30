
function migrateLayoutPositions(mapId, pos){
  if(!pos || typeof pos !== 'object') return pos;
  const out = {}; Object.keys(pos).forEach(k=>{ let v = pos[k]; if(v && typeof v === 'object' && typeof v.after === 'string'){ const a = migrateNodeKey(mapId, v.after); if(a !== v.after) v = Object.assign({}, v, {after: a}); } out[migrateNodeKey(mapId, k)] = v; });
  return out;
}
function wireIconBar(root, h){
  root.querySelectorAll('.ib-btn').forEach(b=>{
    const k = b.dataset.ib, wasLong = wireLongPressLabel(b);
    b.addEventListener('click', ()=>{ if(wasLong()) return; if(k === 'search'){ const bar = b.closest('.ib-bar'); bar.classList.toggle('ib-search-open'); const i = bar.querySelector('.ib-search input'); if(bar.classList.contains('ib-search-open') && i) i.focus(); } else if(h && h[k === 'more' ? 'overflow' : k]) h[k === 'more' ? 'overflow' : k](b); });
  });
}
function parseBloomText(v){ const raw = String(v||''), br = raw.match(/\{([^}]*)\}/), grant = br ? parseGrantText(br[1]) : null;
  const t = raw.replace(/\{[^}]*\}/g, ' ').toLowerCase().replace(/full moon/g, 'fullmoon'); const m = t.match(/\+?(-?\d+)\s*\/\s*\+?(-?\d+)/);
  const when = Object.keys(BLOOM_COND_NAMES).filter(k=> new RegExp('\\b' + k + '\\b').test(t.replace(m ? m[0] : '', '')));
  if(!when.length) return null; const out = {when, mode: /\bor\b/.test(t) ? 'or' : 'and'}; const hasGrant = !!(grant && Object.keys(grant).length); if(hasGrant) out.grant = grant;
  if(m){ out.atk = Math.max(0, Number(m[1])||0); out.hp = Math.max(0, Number(m[2])||0); } else if(!hasGrant){ out.atk = 2; out.hp = 2; } return out; }
function skillValSuffix(p, v){ return atSkillDefault(p, v) ? '' : valSuffix(v); }
function eng23CrepVals(v){ const n = x=> Math.max(0, Number(x)||0);
  if(Array.isArray(v)) return v.length >= 4 ? [n(v[0]), n(v[1]), n(v[2]), n(v[3])] : [n(v[0]), n(v[1]), n(v[0]), n(v[1])];
  return v === true ? [1, 0, 0, 1]   : [n(v), 0, n(v), 0]; }
function topLevelTriggerOptions(cur){
  const familyKeys = new Set(TRIGGER_FAMILIES.flatMap(f=>f.subs.map(s=>s.key)));
  const standalone = TRIGGER_DEFS.filter(t=>!familyKeys.has(t.key) && (!t.retired || t.key === cur)).map(t=>({value:t.key, label:t.label, desc:t.desc}));
  const families = TRIGGER_FAMILIES.map(f=>({value:f.familyKey, label:f.label, desc:f.desc}));
  return [...standalone, ...families];
}
function eng50GrantChoices(){ try{ if(!bwDataReady('skill-costs')) bwData('skill-costs').then(()=>{}, ()=>{});   return (SKILL_COSTS_TABLE.actions || []).filter(a=> /^grant\.[a-z]/.test(a.id)).map(a=> a.id.slice(6)).filter(k=> PASSIVE_DEFS.some(p=> p.key === k)); }catch(e){ return []; } }
function eng36StatusLabel(k){ const s = ENG36_STATUS_LIST[k] || {}; return (s.icon ? s.icon + ' ' : '') + TX('ui.eng36-status-of', {name: TX('ui.eng36-st-' + k)}); }
function cardTypes(){ const defs = getCardDefs(); if(cardTypesMemo && cardTypesMemo.defs === defs) return cardTypesMemo;
  const names = new Set(Object.keys(ARCHETYPE_ICON)), n = new Map(), X = typeof BramblewoodTaxonomy !== 'undefined' ? BramblewoodTaxonomy : null;
  Object.values(defs).forEach(d=>{ if(!d || d.token || d.test || d.derivedFrom) return; const up = new Set(); (d.archetypes || []).forEach(a=>{ names.add(a); (X ? X.ancestors(a) : [a]).forEach(k=> up.add(k)); }); up.forEach(k=> n.set(k, (n.get(k) || 0) + 1)); });
  return cardTypesMemo = {defs, list: [...names].sort(), n: a=> n.get(X ? X.key(a) : a) || 0}; }
function roadBossCap(n){ return roadStepCap(n, 2); }
function deckRankLabel(rank){ const rd = typeof RARITY_DEFS !== 'undefined' && RARITY_DEFS.find(r=> r.key === rank); return rd ? rd.label : rank; }
function deckRankProblemText(counts, leaders){ let over = []; try{ over = BramblewoodBudget.deckRankOver(counts, getCardDefs(), leaders); }catch(e){}
  if(!over.length) return ''; const o = over[0]; return TX('toast.dr-deck-over-cap', {rank: _t(deckRankLabel(o.rank)), n: o.n, cap: o.cap, out: o.n - o.cap}); }
function liveAmountValue(mode, liveCard){
  if(!liveCard) return null;
  if(mode==='attack') return liveCard.atk;
  if(mode==='health') return liveCard.hp;
  return null;
}
function kwPopHide(){ if(kwPopEl) kwPopEl.classList.remove('on'); kwPopFor = null; }
function sknew2Mine(ev){ try{ const m = matchState; return !!m && ev.side === (viewerHandPid(m) === 2 ? 'B' : 'A'); }catch(e){ return false; } }
function amoreLiveState(c){ const lc = c ? (currentCardByUidSafe(c.uid) || c) : null; return !lc ? 'single' : lc.amoreBroken ? 'broken' : lc.amoreWith != null ? 'love' : 'single'; }
function noteMapEnteredForReveal(mapId){ let n = null; try{ const em = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS.find(x=> x.id === mapId) : null; if(!(em && em.endless && !em.sub)) n = mapNumberOf(mapId); }catch(e){} if(n == null) return;
  const st = skillRevealState(); if(n > st.maxMap) st.maxMap = n;
  try{ const mp = CONQUEST_MAPS.find(x=> x.id === mapId); if(DARK_MAPS.has(mapId) || (mp && subMapIsDark(mp))) Object.keys(SKILL_REVEAL_MAP).forEach(k=>{ if(SKILL_REVEAL_MAP[k].darkMap && !st.keys.includes(k)) st.keys.push(k); }); }catch(e){}
  st.fresh = (st.fresh || []).filter(x=> !x.seen);
  Object.keys(SKILL_REVEAL).forEach(k=>{ if(SKILL_REVEAL[k] <= n && !st.keys.includes(k)){ st.keys.push(k); if(!SKILL_NEW_SKIP.has(k) && !st.fresh.some(x=> x.k === k)) st.fresh.push({k, seen:false}); } }); skillRevealSave(st); }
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
function cardName(id){ const d = getCardDefs()[id]; return d ? `${d.icon} ${d.name}` : id; }
function persistLocalCardOverlay(){
  try{ localStorage.setItem(LOCAL_CARD_OVERLAY_KEY, JSON.stringify({liveCards, liveDeletes, liveTombstones})); }
  catch(e){   }
}
function cheat2FightStart(deck){
  const d = {}, lv = {}, missing = [], hero = typeof HERO_ID !== 'undefined' ? HERO_ID : 'hero';
  Object.keys(deck || {}).forEach(id=>{ const n = deck[id] | 0; if(n <= 0) return; d[id] = n; if(id === hero || /[~@]/.test(id)) return;
    try{ if(typeof deckCopyEntries === 'function') lv[id] = deckCopyEntries(id, n).map(e=> e.gem ? [e.L, e.gem] : e.L); }catch(e){}
    try{ if(typeof ownedCopiesOf === 'function' && typeof getCardDefs === 'function' && getCardDefs()[id] && ownedCopiesOf(id) === 0
      && !(typeof isUnlimitedCard === 'function' && isUnlimitedCard(id))) missing.push(id); }catch(e){} });
  cheat2Mem.fight = {at: Date.now(), deck: d, lv, missing};
}
async function cheat2Report(){
  if(cheat2Mem.sending || typeof sbClient === 'undefined' || !sbClient || typeof isSignedIn !== 'function' || !isSignedIn()) return 'skip';
  const st = cheat2State(), news = st.flags.filter(f=> f.at > st.sent); if(!news.length) return 'none';
  cheat2Mem.sending = true;
  try{
    const rows = news.slice(-10).map(f=> ({kind: f.k, detail: f.d, at: new Date(f.at).toISOString(), build: f.b})), day = new Date().toISOString().slice(0, 10);
    let how = 'rpc';
    const { error } = await sbClient.rpc('report_cheat_flags', {p_flags: rows});
    if(error){
      if(!(typeof rpcMissing === 'function' && rpcMissing(error))) return 'error';
      if(st.fbDay === day) return 'later';
      const row = {category: 'other', text: '[auto] integrity notes: ' + Array.from(new Set(rows.map(r=> r.kind))).join(', '), context: {auto: 'cheat2', build: cheat2Build(), flags: rows}};
      if(typeof cloudUserId !== 'undefined' && cloudUserId) row.user_id = cloudUserId;
      const r2 = await sbClient.from('feedback').insert(row); if(r2 && r2.error) return 'error';
      how = 'feedback';
    }
    const s2 = cheat2State(); s2.sent = Math.max(s2.sent, news[news.length - 1].at); if(how === 'feedback') s2.fbDay = day; cheat2Put(s2);
    return how;
  }catch(e){ return 'error'; }
  finally{ cheat2Mem.sending = false; }
}
function ui27UpdateSettled(serverBuild){
  try{ if(sessionStorage.getItem(UI27_UPDATE_IGNORE) === serverBuild) return true; }catch(e){}
  const r = ui27UpdateRec(); if(!r || r.to !== serverBuild || Date.now() - (r.at || 0) > 30 * 60e3) return false;
  if(r.from !== BUILD_ID || (r.tries | 0) >= 2){ try{ sessionStorage.setItem(UI27_UPDATE_IGNORE, serverBuild); }catch(e){} try{ console.warn('[Bramblewood] version.json says ' + serverBuild + ', this page is ' + BUILD_ID + ' after an update: the stamp is stale'); }catch(e){} return true; }
  return false; }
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
function getDraftableIds(includeHidden){
  const defs = getCardDefs();
  return Object.keys(defs).filter(id=>!defs[id].token && !defs[id].test && !defs[id].hero && defs[id].cardType!=='materia' && !defs[id].derivedFrom && (includeHidden || !isCardHiddenForPlayer(defs[id])) && !hofBlocked(defs[id], defs));
}
function ui23CardTagsHTML(seenNew, got, cls){ return (seenNew ? `<span class="${cls}" aria-hidden="true">${escapeHtml(TX('results.new'))}</span>` : '') + (got ? `<span class="${cls} ui23-get${seenNew ? ' ui23-late' : ''}" aria-hidden="true">${escapeHtml(TX('ui.ui23-get'))}</span>` : ''); }
function easterEggsShown(){ return !!adminModeEnabled; }
function basicPackTier0(d){ packsetOff = true; try{ return basicPackTierOf(d); } finally { packsetOff = false; } }
function packTierCardIds(t, defs){ defs = defs || getCardDefs(); return Object.keys(defs).filter(id=> basicPackTierOf(defs[id]) === t); }
function mapIndexOf(mapId){ return (typeof CONQUEST_MAPS!=='undefined' ? CONQUEST_MAPS : []).findIndex(m=>m.id===mapId); }
function speciesIcon(sp){ return PHYLUM_ICON[speciesPhylum(sp)] || '🧬'; }
function hofBlocked(d, defs){
  if(!isHofVariant(d)) return false;
  if(d.hallOfFame.draft) return true;
  if(d.hallOfFame.variant==='antique') return !antiqueCheck(d, defs || getCardDefs()).ok;
  return false;
}
function dropOverrideRow(id){ delete ovrOnPage[id]; if(id.startsWith('__cfg:')){ applyCloudCfgRow({id, data: null, deleted: true}); return 'cfg'; } cloudOverrideIds.delete(id); delete liveCards[id]; delete liveDeletes[id]; delete liveTombstones[id]; return 'card'; }
function persistMapLayouts(){ try{ localStorage.setItem(MAP_LAYOUT_KEY, JSON.stringify(mapLayoutOverrides)); }catch(e){} }
async function publishMapLayout(mapId){
  const positions = mapLayoutOverrides[mapId] || null;
  persistMapLayouts();
  const row = positions ? {data:{kind:'map-layout', mapId, positions}, deleted:false, deleted_snapshot:null}
                        : {data:null, deleted:true, deleted_snapshot:null};
  return cloudWriteCardOverride(`__cfg:map-layout:${mapId}`, row);
}
async function fetchTxns(){
  if(!dbHandle) return localTxns.slice(0,300);
  try{
    const snap = await dbHandle.collection('txns').orderBy('at','desc').limit(300).get();
    return snap.docs.map(d=>d.data());
  }catch(e){ return []; }
}
function sandGustLoop(sc, env){
  const G = SAND_GUST, R = env.rand || Math.random; let last = null;
  const book = (fn, s)=>{ const i = sc.timers.indexOf(last); if(i >= 0) sc.timers.splice(i, 1); last = env.setTimeout(fn, s * 1000); sc.timers.push(last); };
  const tick = ()=>{ if(!sc.alive) return;
    const p = sandGustPlan(R, env.G && env.G()), lv = env.sfx ? env.sfx() : 1;
    if(lv > 0){ p.gain *= lv; try{ env.play(p); }catch(e){} }
    book(tick, p.dur + p.gap); };
  book(tick, G.firstMin + R() * (G.firstMax - G.firstMin));
}
function en4StatusBadges(c, badges){ if(c && c.gpoison > 0) badges.push(`<span class="abadge gpoison" title="${escapeAttr(TX('ui.en4-gp-tip', {n: c.gpoison, d: c.gpoison}))}">💀${c.gpoison}</span>`); }
function eng28PrintedDef(d){ try{ const id = d && d.printedFrom; const p = id ? getCardDefs()[id] : null; return p && p !== d ? p : null; }catch(e){ return null; } }
function eng28HoverDef(d, liveCard){
  const pd = eng28PrintedDef(d); if(!pd) return null;
  const lc = (()=>{ try{ return currentCardByUidSafe(liveCard.uid) || liveCard; }catch(e){ return liveCard; } })(), irr = (lc && lc.irrSkills) || {};
  const cur = d.effects || {}, base = pd.effects || {}, eff = Object.assign({}, cur), spent = {}, lost = {};
  Object.keys(base).forEach(k=>{ if(k === 'triggers') return; if(skillValOn(base[k]) && !skillValOn(cur[k])){ delete eff[k]; if(irr[k]) return; (ENG28_ONE_SHOT.has(k) ? spent : lost)[k] = base[k]; } });
  const key = t=> JSON.stringify(t), bt = Array.isArray(base.triggers) ? base.triggers : [], ct = Array.isArray(cur.triggers) ? cur.triggers : [];
  const goneT = bt.filter(t=> !ct.some(x=> key(x) === key(t))), goneReady = goneT.filter(t=> t && t.on === 'onReady'), goneOther = goneT.filter(t=> !(t && t.on === 'onReady') && !Object.keys(irr).some(k=> /^trigger /.test(k)));
  if(goneReady.length) spent.triggers = goneReady; if(goneOther.length) lost.triggers = goneOther;
  const linesOf = fx=>{ try{ return Object.keys(fx).length ? describeEffects({id: d.id, name: d.name, effects: fx}, null, {terse:true}) : []; }catch(e){ return []; } };
  const spentLines = linesOf(spent).map(l=> `<span class="sk-used" title="${escapeAttr(TX('ui.eng9-log-spent', {name: d.name}))}">${l}</span> <b class="sk-used-tag">${escapeHtml(TX('ui.eng20-used'))}</b>`)
    .concat(linesOf(lost).map(l=> `<span class="sk-used">${l}</span>`));
  const back = Object.assign({}, eff, spent, lost); if(spent.triggers || lost.triggers) back.triggers = ct.concat(spent.triggers || [], lost.triggers || []);
  return {pd, spentLines, def: Object.assign({}, d, {attack: pd.attack, health: pd.health, effects: eff}), full: Object.assign({}, d, {attack: pd.attack, health: pd.health, effects: back})};
}
function lvl11LaterRows(d){ const b = (typeof copyBaseDef === 'function' && copyBaseDef(d.derivedFrom || d.id)) || d, ls = (b && b.levelSkills) || d.levelSkills; if(!ls) return [];
  const L = Number.isFinite(Number(d.level)) ? Number(d.level) : cardBaseLevel(b); return ui18CardSkillKeys({levelSkills: ls}).filter(x=> x.lvl > L); }
function cardActionLogHTML(uid){
  const m = matchState; if(!m || !m.log) return '';
  const lines = [];
  for(let i=m.log.length-1; i>=0 && lines.length<5; i--){
    const ev = m.log[i];
    if(ev.type==='hit' || ev.type==='hitHQ'){
      if(ev.attUid!==uid) continue;
      const label = ev.sweep ? 'Cleave' : (ev.fork || ev.swipe) ? 'Fork' : ev.ranged ? 'Missile' : 'Strike';
      lines.push(`<li>${label}${ev.crit?' 💥':''} → ${ev.dmg}</li>`);
    } else if(ev.type==='sap'){
      if(ev.attUid!==uid) continue;
      lines.push(`<li>Sap → +${ev.amount}</li>`);
    } else if(ev.type==='gash'){
      if(ev.attUid!==uid) continue;
      lines.push(`<li>Gash → +${ev.amount} bleed 🩸</li>`);
    } else if(ev.type==='render'){
      if(ev.attUid!==uid) continue;
      lines.push(`<li>Render → -${ev.amount} atk 📉</li>`);
    } else if(ev.type==='pierceHQ'){
      if(ev.attUid!==uid) continue;
      lines.push(`<li>Pierce → ${ev.dmg}</li>`);
    } else if(ev.type==='overwhelmHQ'){
      if(ev.attUid!==uid) continue;
      lines.push(`<li>Stampede → ${ev.dmg}</li>`);
    } else if(ev.type==='thorns'){
      if(ev.fromUid!==uid) continue;
      lines.push(`<li>Thorns → ${ev.dmg}</li>`);
    } else if(ev.type==='reflect'){
      if(ev.fromUid!==uid) continue;
      lines.push(`<li>Reflect → ${ev.dmg}</li>`);
    } else if(ev.type==='poisonTick'){
      if(ev.uid!==uid) continue;
      lines.push(`<li>Poison ☠ → ${ev.dmg}</li>`);
    } else if(ev.type==='decayTick'){
      if(ev.uid!==uid) continue;
      lines.push(`<li>Decay 🦠 → ${ev.dmg} (also -${ev.atk} atk)</li>`);
    } else if(ev.type==='bleedTick'){
      if(ev.uid!==uid) continue;
      lines.push(`<li>Bleed 🩸 → ${ev.dmg}</li>`);
    }
  }
  if(!lines.length) return '';
  return `<div class="card-txn-log"><div class="card-txn-log-title">Battle log</div><ul>${lines.reverse().join('')}</ul></div>`;
}
function castleHoverHTML(hqSide){
  const m = matchState; if(!m) return '';
  const pid = hqSide==='A' ? 1 : 2;
  const pl = m.players[pid]; if(!pl) return '';
  const def = pl.character || {id:'none-castle', name:'Bramble', icon:'🏰', rarity:'common', health:pl.hq.maxHp, effects:{}};
  const visualDef = {...def, icon: def.icon || '🏰', health: pl.hq.maxHp};
  const visualHTML = `<div class="card-pop-visual">${cardTileHTML(visualDef, {isCastle:true, liveHp: pl.hq.hp, extraClass:'card-pop-visual-tile'})}</div>`;
  let passiveText = keywordizeHTML(characterDescHTML(def));
  if((def.effects||{}).firstUnitAtkBonus){
    passiveText += pl.firstUnitBonusUsed ? ' <span class="live-stat-val">(already used this match)</span>' : ' <span class="live-stat-val">(ready)</span>';
  }
  const raidAbs = def.raidBramble && m.raidFull ? raidBrambleAbsHTML(raidBrambleAbilityLines(m.raidAttacks)) : '';
  return `${visualHTML}<h4>${def.icon||'🏰'} ${def.name||'Bramble'}</h4>
    <div class="statrow"><span class="hp" style="color:var(--health)">❤${Math.max(0,pl.hq.hp)}/${pl.hq.maxHp}</span></div>
    ${raidAbs ? `<p class="panel-sub"><span>${escapeHtml(TX('ui.u3-bramble-kicker'))}</span>${def.partName ? ` · <span>${escapeHtml(def.partName)}</span>` : ''}</p>${raidAbs}` : `<p class="panel-sub">${passiveText}</p>`}
    ${def.flavor?`<div class="flavor">${def.flavor}</div>`:''}`;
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
function saveCodexFilters(){ const o = Object.assign({}, codexFilter); delete o.showTest; uiStickySave('codex', o); }
function codexReloadSticky(){ try{ const o = uiSticky('codex'); delete o.showTest; Object.assign(codexFilter, o); codexViewMode = codexViewModeStored(); codexSeparate = codexSeparateStored(); codexFlatById = localStorage.getItem('bramblewood_codex_flat_v1') === '1'; }catch(e){} }
function codexShownDef(id, d){
  if(!d || codexLevelMode() === 'best') return d;
  const b = copyBaseDef(id); if(!b) return d;
  let x = null; try{ x = copyDefAt(id, cardBaseLevel(b)); }catch(e){ x = null; }
  if(!x) return d;
  const o = Object.assign({}, x, {id: d.id, locked: d.locked});
  if(d.derivedFrom == null) delete o.derivedFrom; else o.derivedFrom = d.derivedFrom;
  if(d.copyOf == null) delete o.copyOf; else o.copyOf = d.copyOf;
  return o;
}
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
function txTypeOptionsHTML(defs, sel){
  const sig = Object.keys(defs || {}).length + '|' + (adminModeEnabled ? 'A' : '-');
  if(!txTypeMemo || txTypeMemo.sig !== sig) txTypeMemo = {sig, g: txTypeGroups(defs)};
  const g = txTypeMemo.g, opt = o=> `<option value="${escapeAttr(o.name)}" ${sel===o.name?'selected':''}>${ARCHETYPE_ICON[o.name] || PHYLUM_ICON[o.name] || (TAXO && TAXO.isHabitat(o.name) ? '🗺️' : '🌰')} ${escapeHtml(o.name)} (${o.n})</option>`;
  return `<option value="">${escapeHtml(TX('ui.tx-all-types'))}</option>`
    + [['habitats', ()=> TX('ui.tx-type-habitats')], ['animals', ()=> TX('ui.tx-type-animals')], ['other', ()=> TX('ui.tx-type-other')]].map(([k, key])=> g[k].length ? `<optgroup label="${escapeAttr(key())}">${g[k].map(opt).join('')}</optgroup>` : '').join('');
}
function cardInSkillAggregate(d, id){
  const a = skillAggregateOf(id); if(!a || !d) return false;
  let m = cardAggMemo && cardAggMemo.get(d); if(m && id in m) return m[id];
  const M = skillAggregateMembers()[id], e = d.effects || {};
  let hit = [...M.skills].some(k=> cardHasSkill(d, k));
  if(!hit) hit = (Array.isArray(e.triggers) ? e.triggers : []).some(t=> t && (M.actions.has(t.do) || (t.do === 'gain' && a.re.test(String(t.resource || '') + ' gain'))));
  if(cardAggMemo){ if(!m){ m = {}; cardAggMemo.set(d, m); } m[id] = hit; }
  return hit;
}
function skillPickerChipsHTML(list, on){
  return `<div class="cx-skill-groups"><b>${escapeHtml(TX('ui.tx-skill-groups'))}</b><small>${escapeHtml(TX('ui.tx-skill-groups-hint'))}</small></div>`
    + `<div class="cx-skill-chips is-groups">${(ui18MysteryCount() || on.has(UI18_MYSTERY)) ? `<button type="button" class="chip cx-sk-chip is-group is-mystery" data-cxskill="${UI18_MYSTERY}" aria-pressed="${on.has(UI18_MYSTERY)}" title="${escapeAttr(TX('ui.codex-skill-mystery-tip'))}">? ${escapeHtml(TX('ui.codex-skill-mystery'))}</button>` : ''}${SKILL_AGGREGATES.map(a=> `<button type="button" class="chip cx-sk-chip is-group" data-cxskill="agg:${a.id}" aria-pressed="${on.has('agg:' + a.id)}">${a.icon} ${escapeHtml(a.label())}</button>`).join('')}</div>`
    + (list.length ? `<div class="cx-skill-chips">${list.map(s=> `<button type="button" class="chip cx-sk-chip" data-cxskill="${escapeAttr(s.key)}" aria-pressed="${on.has(s.key)}">${s.icon} ${s.key === 'fireBolt'   ? escapeHtml(s.name) : skillNameHTML(s.key, s.name)}</button>`).join('')}</div>` : `<p class="cx-skill-none">${escapeHtml(TX('ui.codex-skill-none'))}</p>`);
}
function cfApply(ids, defs, f){ return ids.filter(id=> cfMatch(defs[id], f)); }
function cfBarHTML(f, P, defs, extraSorts){
  defs = defs || getCardDefs(); const n = cfActiveCount(f), ns = (f.skills || []).length;
  const rar = (()=>{ const have = new Set(Object.values(defs).map(d=> d.rarity || 'common')); return RARITY_DEFS.filter(r=> have.has(r.key)).map(r=> `<option value="${r.key}" ${f.rarity===r.key?'selected':''}>${escapeHtml(r.label)}</option>`).join(''); })();
  const animals = (()=>{ const c = {}; Object.values(defs).forEach(d=>{ if(!d || d.test || !d.animal) return; const g = animalGroupOf(d.animal); c[g] = (c[g] || 0) + 1; });
    return Object.keys(c).sort().map(g=> `<option value="${escapeAttr(g)}" ${f.animal===g?'selected':''}>${escapeHtml(animalCap(g))} (${c[g]})</option>`).join(''); })();
  return `<div class="cf-bar" data-cf="${P}">
    <button type="button" class="btn small cf-toggle" id="${P}FiltersBtn" aria-expanded="false" aria-controls="${P}Panel">⚙️ ${escapeHtml(TX('ui.tx-filters'))}<b class="cx-fcount" ${n ? '' : 'hidden'}>${n}</b></button>
    <select id="${P}Sort" aria-label="${escapeAttr(TX('ui.tx-sort'))}">${cfSortOptionsHTML(f.sort, extraSorts)}</select>
    <button type="button" class="btn small" id="${P}SortDir">${escapeHtml(cfDirLabel(f.dir))}</button>
    <div class="cf-panel" id="${P}Panel" hidden>
      <select id="${P}Arch" aria-label="${escapeAttr(TX('ui.tx-type'))}">${txTypeOptionsHTML(defs, f.archetype)}</select>
      <select id="${P}Animal" aria-label="${escapeAttr(TX('ui.codex-animal-filter'))}"><option value="">🐾 ${escapeHtml(TX('ui.codex-all-animals'))}</option>${animals}</select>
      ${phylaUnlocked() ? `<select id="${P}Phylum" aria-label="${escapeAttr(TX('ui.tx-phylum'))}"><option value="">🧬 ${escapeHtml(TX('ui.tx-all-phyla'))}</option>${[...new Set(Object.values(SPECIES_PHYLUM))].sort().map(ph=> `<option value="${escapeAttr(ph)}" ${f.phylum===ph?'selected':''}>${PHYLUM_ICON[ph]||'🧬'} ${escapeHtml(ph)}</option>`).join('')}</select>` : ''}
      <select id="${P}Rarity" aria-label="${escapeAttr(TX('ui.codex-all-rarities'))}"><option value="">${escapeHtml(TX('ui.codex-all-rarities'))}</option>${rar}</select>
      <select id="${P}MechLine" aria-label="${escapeAttr(TX('ui.tx-archetype'))}"><option value="">${escapeHtml(TX('ui.tx-all-archetypes'))}</option>${Object.entries(MECH_LINE_LABEL).filter(([k])=> k !== 'none').map(([k, label])=> `<option value="${k}" ${f.mechLine===k?'selected':''}>${escapeHtml(label)}</option>`).join('')}</select>
      <button type="button" class="btn small cx-skill-btn ${ns ? 'primary' : ''}" id="${P}SkillBtn" aria-expanded="false" aria-controls="${P}SkillPanel">✨ ${escapeHtml(TX('ui.codex-skill-filter'))}<b class="cx-fcount" ${ns ? '' : 'hidden'}>${ns}</b></button>
      <button type="button" class="btn small ghost" id="${P}Clear" ${n ? '' : 'disabled'}>${escapeHtml(TX('ui.tx-clear-filters'))}</button>
      <div class="cx-skill-panel" id="${P}SkillPanel" hidden></div>
    </div>
    <div class="cx-skill-active" id="${P}SkillActive" hidden></div>
  </div>`;
}
function deckCfSave(){ try{ uiStickySave('deckTx', deckCfState); }catch(e){} }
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
function shieldSVG(cls, magic){ const mark = (cls === 'amend-up' ? SHIELD_MARK.up : cls === 'amend-down' ? SHIELD_MARK.down : '') || (magic ? SHIELD_MARK.magic : '');
  return `<svg class="sh${cls ? ' ' + cls : ''}" viewBox="0 0 20 22" aria-hidden="true"><path d="M10 1.2 18.8 3.6V11c0 4.9-3.7 8.2-8.8 10-5.1-1.8-8.8-5.1-8.8-10V3.6z"/><path class="half" d="M10 1.2 18.8 3.6V11c0 4.9-3.700 8.200-8.800 10z"/>${mark}</svg>`; }
function cardChipHTML(d, opts){
  opts = opts || {}; d = d || {}; const [rA, rB] = rarityStops(d.rarity || 'common');
  const nm = opts.mystery ? '?' : (d.name || d.id || '');
  const disc = opts.mystery ? '<span class="cc-disc is-back" data-ico="❓" aria-hidden="true"></span>'
    : `<span class="cc-disc" aria-hidden="true"${d.art ? '' : ` data-ico="${escapeAttr(d.icon || '🃏')}"`}>${d.art ? `<img class="cc-art" src="${escapeAttr(d.art)}" alt="" draggable="false" decoding="async" loading="lazy">` : ''}</span>`;
  const st = opts.stat && !opts.mystery && d.health != null ? `<span class="cc-st" aria-hidden="true">⚔${d.attack || 0} ❤${d.health}</span>` : '';
  const n = opts.n > 1 ? `<b class="cc-n" aria-hidden="true">×${opts.n}</b>` : '';
  return `<span class="card-chip ${rarityTierClass(d.rarity)}${opts.mystery ? ' is-mystery' : ''} ${opts.extraClass || ''}" data-size="chip"${opts.noDefid || opts.mystery || !d.id ? '' : ` data-defid="${escapeAttr(d.id)}"`} role="img" aria-label="${escapeAttr(opts.label || (nm + (opts.n > 1 ? ' ×' + opts.n : '')))}" style="--rarity-a:${rA}; --rarity-b:${rB}" ${opts.attrs || ''}>${disc}<span class="cc-nm">${escapeHtml(nm)}</span>${st}${n}</span>`;
}
function eng27HelmetGone(bopts){ try{ const lv = bopts && bopts.live; if(!lv || lv.uid == null) return false; const lc = currentCardByUidSafe(lv.uid); return !!((lc && lc.helmetGone) || lv.helmetGone); }catch(e){ return false; } }
function pips3Scale(){ let s = 1; try{ s = Math.max(1, Math.min(5, Number(matchState && matchState.speedMult) || 1)); }catch(e){} return s; }
function pips2State(k, c, e, lv){
  const eng = (typeof matchState !== 'undefined' && matchState && matchState.engine) || null, ratio = c && c.maxHp > 0 ? c.hp / c.maxHp : 1;
  if(PIPS2_ARRIVAL.has(k)) return {gone: true};
  if(PIPS3_SPENT[k]) return PIPS3_SPENT[k](c) || (lv && lv[k + 'Spent']) ? {gone: true} : null;
  if(k === 'delivery' || k === 'tribeDelivery') return c.readyDone ? {gone: true} : {};
  if(k === 'devour') return c.devoured ? {gone: true} : {};
  if(k === 'temper' || k === 'sharpen') return c.readyDone ? {gone: true} : {};
  if(k === 'hibernate') return c.hibernating ? {on: true} : (c.hibernateLeft === 0 ? {gone: true} : null);
  if(k === 'huge' || k === 'gorge'){ const pl = matchState && matchState.players && matchState.players[(lv && lv.pid) || 1]; return {on: !!(pl && (pl.hugeLock || pl.hugeOwed > 0) && pl.hugeOwedUid === c.uid)}; }
  if(CP1_COUNT.has(k)){ const r = cp1Prog(matchState && matchState.players, (lv && lv.pid) || 1, c, k); if(r) return cp1Out(k, r); }
  if(k === 'desperado') return {on: !!(c.hp > 0 && ratio <= 0.25)};
  if(k === 'rage') return {on: !!(eng && eng.isRaging && eng.isRaging(c))};
  if(k === 'chilli') return {on: !!(c.readyDone && !(c.wait > 0))};
  if(k === 'shell') return {on: c.shellUntil != null && (c.shellArmor || 0) > 0};
  if(ENG25_STATE_CHIPS.has(k) || k === 'diurnal' || k === 'nocturnal') return {on: zeitLitNow(k, {live: lv})};
  if(k === 'bloomCopy'){ const bc = eng && eng.effectsOf ? eng.effectsOf(c).bloomCopy : null; return bc && eng.bloomCopyConds(bc).includes('death') ? {on: !!c.bloomDeath} : null; }
  if(k === 'swarm'){ let n = 0; try{ n = liveSwarmBonus(c); }catch(err){ n = 0; } return n > 0 ? {n, on: true} : {grey: true}; }
  if(k === 'momentum'){ const n = c.momentumKills || 0; return n > 0 ? {n} : {}; }
  if(PIPS2_READY_ONLY.has(k)) return {on: !(c.wait > 0 || lv.wait > 0)};
  return null;
}
function skillBookSig(){
  try{ return [adminModeEnabled ? 'A' : '-', seenCardIds().size, Object.keys(myCardCopies || {}).length, coachSeen.size, (loadConquestProgress().completed || []).length,
    localStorage.getItem(FIELD_ROWS_KEY) || '', [...hiddenSkillSet()].join(','), (window.BramblewoodI18n && window.BramblewoodI18n.current()) || 'en', Object.keys(liveCards || {}).length].join('|'); }catch(e){ return String(Math.random()); }
}
function plannedSkillEntries(){
  return PLANNED_SKILLS.slice().sort((a, b)=> a.name.localeCompare(b.name)).map(p=>{ const txt = p.tbc ? TX('ui.codexsk1-tbc') + ' ' + TX('ui.codexsk1-' + p.tbc) : TX('ui.codexsk1-' + p.id);
    return {ch:'pl', key:'planned-' + p.id, planned:true, fav:!!p.fav, icon:'🧭', name:p.name, html:escapeHtml(txt), ans:'', find:(p.name + ' ' + TX('ui.codexsk1-tag') + ' ' + txt).toLowerCase()}; });
}
function bookLayout(){ const host = document.getElementById('codexBody'), w = (host && host.clientWidth) || window.innerWidth || 1200; return w >= 900 ? {pages:2, key:'2'} : {pages:1, key:'1'}; }
function openSkillsByMap(){
  if(!adminModeEnabled) return;
  let ov = document.getElementById('skmap1Overlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'skmap1Overlay'; ov.className = 'modal-overlay skm-overlay'; document.body.appendChild(ov); }
  ov.innerHTML = skmapHTML(); ov.hidden = false;
  const close = ()=>{ ov.hidden = true; ov.innerHTML = ''; document.removeEventListener('keydown', onKey); };
  const onKey = e=>{ if(e.key === 'Escape' && !ov.hidden) close(); };
  document.addEventListener('keydown', onKey); ov.onclick = e=>{ if(e.target === ov) close(); };
  document.getElementById('skmClose').addEventListener('click', close);
}
function skillDetails(key){
  const all = skillBookEntries(), e = all.find(x=> x.key === key && !x.hint); if(!e) return null;
  const out = {e, values: [], delivery: '', answers: [], beats: [], hidden: 0, combos: [], cards: [], givers: []};
  if(e.ch !== 'sk' && e.ch !== 'st') return out;
  const known = new Map(); all.forEach(x=>{ if(x.ch === 'sk' && !x.hint) skillFamilyKeys(x.key).forEach(k=> known.set(k, x)); });
  const T = (typeof SKILL_COUNTER_TABLE !== 'undefined' && SKILL_COUNTER_TABLE) || {};
  const hidden = new Set(), pick = (keys, into)=> keys.forEach(k=>{ if(ui34StatusId(k)) return; const x = known.get(k); if(!x){ if(ui34DefOk(k)) hidden.add(k); } else if(x.key !== key && !into.includes(x)) into.push(x); });
  if(e.ch === 'st'){
    const st = key.slice(3);
    pick(((T.statuses || {})[st] || {counters: []}).counters.map(c=> c.skill), out.answers);
    out.hidden = hidden.size;
    pick(Object.keys(T.applies || {}).filter(k=> T.applies[k] === st), out.combos);
    return out;
  }
  const fam = skillFamilyKeys(key), counterKeys = k=> ui34CountersOf(k).map(c=> c.skill).concat(SKILL_COUNTERS[k] || []);
  pick(fam.flatMap(counterKeys), out.answers);
  out.hidden = hidden.size;
  pick(Object.keys(Object.assign({}, T.counters || {}, T.applies || {}, SKILL_COUNTERS)).filter(k=> counterKeys(k).some(c=> fam.includes(c))), out.beats);
  try{ const d = skillDeliveryOf(key); if(d === 'melee' || d === 'ranged') out.delivery = TX('ui.eng35-dl-' + d); }catch(_){}
  const defs = getCardDefs(), grants = (o, deep)=> !!o && typeof o === 'object' && Object.keys(o).some(k=>{ const v = o[k], isGive = /Grant$|^gives$/.test(k);
    return (deep && fam.includes(k)) || grants(v, deep || isGive); });
  const together = new Map(), values = new Set();
  Object.keys(defs).forEach(id=>{ const d = defs[id]; if(!d || d.test || d.token) return;
    if(!adminModeEnabled){ if(isCardHiddenForPlayer(d) || !codexRevealedForPlayer(id, d)) return; const ra = cardRevealAfter(d); if(ra && !revealAfterMet(ra)) return; }
    const m = maskHiddenSkills(d), fx = m.effects || {};
    if(fam.some(k=> cardHasSkill(m, k))){ out.cards.push(id);
      fam.forEach(k=>{ let v = fx[k]; if(v && typeof v === 'object' && !Array.isArray(v)) v = v.v; if(typeof v === 'number' && v > 0) values.add(v); });
      new Set(Object.keys(fx).filter(k=> skillValOn(fx[k])).map(k=> known.get(k)).filter(x=> x && x.key !== key)).forEach(x=> together.set(x, (together.get(x) || 0) + 1)); }
    if(grants(fx, false)) out.givers.push(id); });
  out.values = [...values].sort((a, b)=> a - b);
  const byName = (a, b)=> String(defs[a].name).localeCompare(String(defs[b].name)); out.cards.sort(byName); out.givers.sort(byName);
  const nm = String(e.name).replace(/\s*[{(–].*$/, '').trim().toLowerCase(), named = nm.length > 3 ? all.filter(x=> x.ch === 'sk' && !x.hint && x.key !== key && String(x.html).replace(/<[^>]*>/g, '').toLowerCase().includes(nm)) : [];
  out.combos = [...new Set([...together.entries()].filter(x=> x[1] > 1).sort((a, b)=> b[1] - a[1]).slice(0, 4).map(x=> x[0]).concat(named.slice(0, 4)))].sort((a, b)=> a.name.localeCompare(b.name));
  return out;
}
function cxSideMark(){ document.querySelectorAll('#bkBook [data-bkopen]').forEach(b=>{ const on = !!cxSide && b.dataset.bkopen === cxSide.key; b.classList.toggle('is-open', on); b.setAttribute('aria-expanded', on); }); }
function bookBuild(keepPage){
  const S = codexBookState, book = document.getElementById('bkBook'); if(!S || !book) return;
  const words = skillCodexQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
  S.entries = words.length ? S.all.filter(e=> e.find && words.every(w=> e.find.includes(w))) : S.all;
  const cnt = document.getElementById('skFilterCount'); if(cnt) cnt.textContent = words.length ? TX('ui.book-matches', {n: S.entries.filter(e=> !e.hint && !e.planned).length, total: S.all.filter(e=> !e.hint && !e.planned).length}) : '';
  S.L = bookLayout(); S.vw = window.innerWidth || 0; S.vh = window.innerHeight || 0;
  const items = [], brk = [];
  BOOK_CHAPTERS.forEach(c=>{ const list = S.entries.filter(e=> e.ch === c.ch); if(!list.length) return;
    const seen = list.filter(e=> !e.hint).length;
    items.push({ch:c.ch, head:true, html:`<div class="bk-chw"><h3 class="bk-ch"><span>${c.icon} ${escapeHtml(c.title())}</span><small>${escapeHtml(c.planned ? TX('ui.codexsk1-count', {n: list.length}) : TX('ui.book-chapter-seen', {n: seen}))}</small></h3></div>`}); brk.push(true);
    let last = '';
    list.forEach(e=>{ const L = c.ch === 'sk' && !e.hint ? (e.name[0] || '').toUpperCase() : ''; items.push({ch:c.ch, e, html:bookEntryHTML(e, c.ch === 'sk' ? (L !== last ? L : '') : null)}); if(L) last = L; brk.push(false); }); });
  S.items = items;
  book.innerHTML = bookSpreadHTML(S.L.pages === 2 ? [{blank:true}, {blank:true}] : [{blank:true}], 0, S.L.pages);
  const pageBody = book.querySelector('.bk-body'); let cap = 520, gap = 12, heights = items.map(()=> 120);
  if(pageBody && items.length){
    cap = Math.max(200, pageBody.clientHeight);
    const meas = document.createElement('div'); meas.className = 'bk-body bk-measure'; meas.style.width = pageBody.clientWidth + 'px';
    meas.innerHTML = items.map(it=> it.html).join(''); pageBody.parentNode.appendChild(meas);
    try{ const I = window.BramblewoodI18n; if(I && I.current && I.current() !== 'en'){ const w = document.createTreeWalker(meas, NodeFilter.SHOW_TEXT); let n; while((n = w.nextNode())) I.translateTextNode(n); } }catch(e){}
    try{ gap = parseFloat(getComputedStyle(meas).rowGap) || 0; }catch(e){}
    heights = [...meas.children].map(c=> c.offsetHeight + 1);
    meas.remove();
  }
  const packed = bookPaginate(heights, cap, gap, brk);
  for(let i = 0; i < packed.length - 1; i++){ const pg = packed[i], last = pg[pg.length - 1]; if(items[last] && items[last].head){ pg.pop(); packed[i + 1].unshift(last); if(!pg.length){ packed.splice(i, 1); i--; } } }
  S.pages = packed.length ? packed.map(idx=> ({items: idx})) : [{none:true}];
  S.chStart = {}; S.az = {};
  S.pages.forEach((pg, pi)=> (pg.items || []).forEach(i=>{ const it = items[i]; if(it.head && S.chStart[it.ch] == null) S.chStart[it.ch] = pi;
    if(it.e && !it.e.hint && it.ch === 'sk'){ const L = (it.e.name[0] || '').toUpperCase(); if(L && S.az[L] == null) S.az[L] = pi; } }));
  if(!keepPage) skillBookPage = 0;
  bookStrip(S);
  bookDraw();
}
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
function mcxWorldOf(n){ return n != null && n > MCX_LAST_W1 ? 2 : 1; }
function mcxMaps(){
  const pr = loadConquestProgress(), all = CONQUEST_MAPS.filter(m=> !m.reserved && m.nodes.length && !m.endless), shown = m=> adminModeEnabled || isMapUnlocked(m, pr);
  const subs = {}; all.filter(m=> m.sub && shown(m)).forEach(m=>{ (subs[m.parent] = subs[m.parent] || []).push(m); });
  return {pr, mains: all.filter(m=> !m.sub && shown(m)), subs};
}
function mcxOneHTML(S){
  const id = mcxCurrent(S), i = S.mains.findIndex(m=> m.id === id), m = S.mains[i]; if(!m) return '';
  const num = mapNumberOf(m.id), f = mcxFights(m, S.pr), w = mcxWorldOf(num), here = i === S.mains.length - 1 && !adminModeEnabled;
  const arrow = (d, key, ch)=>{ const x = S.mains[i + d];
    return `<button type="button" class="mx-arrow ${x ? escapeAttr(mcxArtClass(x.id)) : ''}" data-mxstep="${d}" aria-label="${escapeAttr(TX(key))}" title="${escapeAttr(TX(key))}" ${x ? '' : 'disabled'}>${ch}</button>`; };
  return `<div class="mx-stage">${arrow(-1, 'ui.ui37-prev', '‹')}<div class="mx-hero ${escapeAttr(mcxArtClass(m.id))}" data-mxmap="${escapeAttr(m.id)}"><span class="mx-hico" aria-hidden="true">${m.icon}</span></div>${arrow(1, 'ui.ui37-next', '›')}</div>
    <div class="mx-title"><h3>${escapeHtml(m.name)}</h3>
      <p>${escapeHtml(TX('ui.ui54-world', {n: w}))} · ${escapeHtml(TX('ui.pg-map-n', {n: num ?? '?'}))} · ${escapeHtml(TX('ui.ui54-cleared', {n: f.done, total: f.n}))}${here ? ` · <b>📍 ${escapeHtml(TX('ui.codex2-here'))}</b>` : ''}</p></div>
    <nav class="mx-strip">${S.mains.map(x=>{ const n = mapNumberOf(x.id); return `<button type="button" class="mx-pip ${escapeAttr(mcxArtClass(x.id))}" data-mxgo="${escapeAttr(x.id)}" aria-label="${escapeAttr(x.name)}" title="${escapeAttr(x.name)}"${x.id === id ? ' aria-current="true"' : ''}>${n ?? x.icon}</button>`; }).join('')}</nav>
    <div class="mx-page">${mcxMapBody(m, S)}</div>`;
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
function nodeOptionsHTML(mapId, selected){
  const map = CONQUEST_MAPS.find(m=>m.id===mapId); if(!map) return '';
  return map.nodes.filter(n=> !n.virtual && n.deck).map(n=>`<option value="${escapeAttr(n.key)}" ${n.key===selected?'selected':''}>${escapeHtml(n.key)} · ${escapeHtml(n.name)}</option>`).join('');
}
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
function refineOnEitherBoard(m){
  if(!m || !m.players) return false;
  const defs = getCardDefs();
  for(const pid of [1,2]){
    const pl = m.players[pid]; if(!pl || !pl.row) continue;
    const cards = [...pl.row.left, ...pl.row.center, ...pl.row.right];
    for(const c of cards){
      const def = defs[c.defId];
      if(def && def.effects && Array.isArray(def.effects.triggers) && def.effects.triggers.some(t=>t.do==='refine')) return true;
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
function ui36NextRarities(n){
  try{
    const st = loadFactionPool(), defs = getCardDefs(), map = trackMapReached(), owed = faction2Owed(st);
    const ids = [].concat(...faction2OwnSides().map(faction2SideIds)).filter(id=> faction2Drawable(st, id, map, owed) > 0);
    const r = ids.map(id=> defs[id].rarity || 'common').sort((a, b)=> RARITY_TIER_BANDS.indexOf(a) - RARITY_TIER_BANDS.indexOf(b))[0] || 'common';
    return Array(n).fill(r);
  }catch(e){ return Array(n).fill('common'); }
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
function achievementsPanelHTML(){
  const ctx = achievementContext();
  const rows = ACHIEVEMENT_DEFS.map(def=> ({def, st: achievementStatus(def, ctx)}));
  const claimed = rows.filter(r=> r.st.claimed).length, ready = rows.filter(r=> r.st.claimable).length, total = rows.length;
  const claimAllOpen = adminModeEnabled || playerMapReach() >= ACHV_CLAIM_ALL_MAP;
  const show = r=> (achvFilter === 'all' || (achvFilter === 'ready' && r.st.claimable) || (achvFilter === 'open' && !r.st.complete) || (achvFilter === 'done' && r.st.claimed))
    && (!achvTier || String(r.def.tier || 1) === achvTier) && (!achvReward || achvRewardKinds(r.def).includes(achvReward));
  const tile = ({def, st})=>{ const p = Math.round((st.current/def.target)*100), tier = def.tier || 1, tierName = TX('ui.achv2-' + ACHV_TIER[tier]);
    const state = (st.claimed ? 'is-claimed' : st.claimable ? 'is-ready' : st.current > 0 ? 'is-going' : 'is-locked');
    return `<article class="achv-tile ${state} tier-${tier}" data-achv-tile="${escapeAttr(def.id)}" aria-label="${escapeAttr(def.title)}: ${st.claimed ? 'claimed' : st.claimable ? 'ready to claim' : st.current + ' of ' + def.target}">
      <div class="achv-medal" title="${escapeAttr(tierName)}"><span>${def.icon}</span>${st.claimed ? '<i class="achv-stamp" aria-hidden="true">✓</i>' : ''}</div>
      <div class="achv-body"><b class="achv-title">${escapeHtml(def.title)}</b><p class="achv-desc">${escapeHtml(def.desc)}</p>
        <div class="achv-meter"><span class="achv-tier">${escapeHtml(tierName)}</span>${st.complete ? '' : `<div class="achv-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${def.target}" aria-valuenow="${st.current}"><i style="width:${p}%"></i></div><small class="achv-progress">${st.current}/${def.target}</small>`}</div></div>
      <div class="achv-foot"><div class="achv-reward-preview">${achievementRewardChipsHTML(def.reward, def.id)}</div>${ui36CardsRowHTML(def, st)}${st.claimable ? `<button class="btn primary small achv-claim-btn" data-achv="${def.id}">🎁 Claim</button>` : ''}</div>
    </article>`; };
  const order = r=> r.st.claimable ? 0 : r.st.claimed ? 2 : 1;
  const tiles = rows.filter(show).sort((a, b)=> order(a) - order(b)).map(tile).join('');
  const f = (k, ico, label, n)=> `<button type="button" class="chip achv-f${achvFilter === k ? ' is-on' : ''}" data-achv-filter="${k}" aria-pressed="${achvFilter === k}" aria-label="${escapeAttr(_t(label))} ${n}" title="${escapeAttr(_t(label))}"><span aria-hidden="true">${ico}</span>${achvFilter === k ? ` <span>${label}</span>` : ''} <small>${n}</small></button>`;
  const opt = (v, label, cur)=> `<option value="${v}"${cur === v ? ' selected' : ''}>${escapeHtml(label)}</option>`;
  const kinds = [...new Set([].concat(...ACHIEVEMENT_DEFS.map(achvRewardKinds)))].map(k=> [k, achvRewardName(k)]).sort((a, b)=> a[1].localeCompare(b[1]));
  const sel = (id, any, cur, opts)=> `<select class="achv-sel" id="${id}" aria-label="${escapeAttr(any)}">${opt('', any, cur)}${opts}</select>`;
  return `<div class="panel achievements-panel">
    <header class="achv-head"><h2>🏆 Achievements</h2><span class="achv-count">${claimed}/${total}</span>${ready > 1 ? `<button type="button" class="btn primary small achv-claim-btn-all" id="achvClaimAll"${claimAllOpen ? '' : ' aria-disabled="true"'}>${claimAllOpen ? '🎁' : '🔒'} ${escapeHtml(TX('ui.ui36-card-rewards'))}${claimAllOpen ? '' : ` <small>${escapeHtml(TX('ui.pg-map-n', {n: ACHV_CLAIM_ALL_MAP}))}</small>`}</button>` : ''}</header>${''  }
    <div class="achv-bar-row">
      <div class="achv-filters" role="group" aria-label="Show">${f('all', '🏅', 'All', total)}${f('ready', '🎁', 'Ready', ready)}${f('open', '⏳', 'In progress', rows.filter(r=> !r.st.complete).length)}${f('done', '✅', 'Claimed', claimed)}</div>
      <div class="achv-picks">${sel('achvTierSel', TX('ui.achv2-any-tier'), achvTier, Object.keys(ACHV_TIER).map(t=> opt(t, TX('ui.achv2-' + ACHV_TIER[t]), achvTier)).join(''))}${sel('achvRewardSel', TX('ui.achv2-any-reward'), achvReward, kinds.map(k=> opt(k[0], k[1], achvReward)).join(''))}</div>
    </div>
    ${tiles ? `<div class="achv-grid">${tiles}</div>` : `<p class="panel-sub achv-empty">${escapeHtml(TX('ui.achv2-none'))}</p>`}
  </div>`;
}
function openNamePrompt(){
  if(document.getElementById('namePromptOverlay')) return;
  const guess = (myProfile && myProfile.name && myProfile.name !== 'Woodland Warrior') ? myProfile.name : (cloudUserLabel && cloudUserLabel !== cloudUserEmail ? cloudUserLabel.split(' ')[0] : '');
  const ov = document.createElement('div'); ov.id = 'namePromptOverlay'; ov.className = 'name-prompt-overlay';
  ov.innerHTML = `<form class="name-prompt" role="dialog" aria-modal="true" aria-labelledby="npTitle" autocomplete="off" novalidate>
    <div class="np-ico" aria-hidden="true">🌰</div>
    <h2 id="npTitle">What should we call you?</h2>
    <p>This is the name other players see on raids, friend lists and the Arena.</p>
    <input id="npInput" type="text" maxlength="24" minlength="${NAME_MIN_LEN}" placeholder="Your warband name" value="${escapeAttr(guess.slice(0,24))}" aria-label="Your name" aria-describedby="npNameMsg" required>
    <p class="name-len-msg" id="npNameMsg" role="alert" aria-live="polite" hidden></p>
    <button type="submit" class="btn primary big">Save my name</button></form>`;
  document.body.appendChild(ov);
  const inp = ov.querySelector('#npInput'); setTimeout(()=>{ inp.focus(); inp.select(); }, 50);
  inp.addEventListener('input', ()=> showNameLenMsg(inp, ov.querySelector('#npNameMsg'), false));
  ov.querySelector('form').addEventListener('submit', async e=>{ e.preventDefault(); const name = inp.value.trim().slice(0,24); if(!nameLongEnough(name)){ showNameLenMsg(inp, ov.querySelector('#npNameMsg'), true); inp.focus(); return; }
    saveMyProfile(Object.assign({}, myProfile||{}, {name})); markNameChosen(); ov.remove();
    let nameErr = null;
    try{ if(sbClient && cloudUserId){ const { error } = await sbClient.from('profiles').update({display_name: name}).eq('id', cloudUserId); nameErr = error || null; } }catch(err){ nameErr = err; }
    try{ renderEntranceAuth(); }catch(err){} showToast(TX('toast.welcome-to-the-grove', {name}), 'ok');
    if(nameErr) showToast(TX('toast.name-saved-here-not-online', {err: netErrText(nameErr)}), 'error'); });
}
function walletIdle(){ return Promise.race([cloudCurPushInFlight || 0, new Promise(res=> setTimeout(res, 5000))]); }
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
async function cloudSignIn(email, password){
  if(!sbClient) throw new Error('Cloud sync is not available right now.');
  const { data, error } = await sbClient.auth.signInWithPassword({ email, password });
  if(error) throw error;
  cloudIsAnonymous = false;
  await applySessionIdentity(data.user);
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
  if(isSignedIn()){ onSuccess(); return; }
  authGatePendingAction = onSuccess;
  openAuthGateModal(reason);
}
function authGateModalHTML(reason, opts){
  const reminder = !!(opts && opts.reminder);
  return `<div class="modal auth-gate-modal">
    <div class="modal-head-row"><h2>${reminder ? '🌰 Keep your progress safe' : `🔑 Sign in${reason ? ' '+escapeHtml(reason) : ''}`}</h2>
      <button class="modal-close-btn" id="authGateCloseBtn" aria-label="Close">✕</button></div>
    ${authFormHTML('authGate')}
    ${reminder ? '<button type="button" class="btn ghost small auth-gate-later" id="authGateLaterBtn">Maybe later</button>' : ''}
  </div>`;
}
function settleBlossoms(m){
  if(!m || m.blossomsSettled || m.mode !== 'conquest' || !m.conquestNode || m.adminTest || m.rewardDuplicate || m.towerReplay) return 0;
  m.blossomsSettled = true;
  const map = CONQUEST_MAPS.find(x=> x.id === m.conquestNode.mapId); if(!map || (typeof isDailyDungeonMap === 'function' && isDailyDungeonMap(map))) return 0;
  if(!blossomsOpen()) return 0;
  const node = (findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId) || {}).node || m.conquestNode, win = blossomWinPay(map.id, node);
  let n = 0;
  if(m.winner === 1) n = win;
  else { const hq = m.players && m.players[2] && m.players[2].hq; if(hq) n = blossomLossPay(win, Math.max(0, (hq.maxHp || 0) - Math.max(0, hq.hp || 0)), hq.maxHp || 0); m.conquestBlossomsLoss = n > 0; }
  if(n > 0){ grantCurrency('blossoms', n); m.conquestBlossomsEarned = (m.conquestBlossomsEarned || 0) + n; }
  return n;
}
function profileUpgradesHTML(){
  const rows = FACILITY_UPGRADE_PLACES.filter(f=> featureUnlockedSafe(f.place)).map(f=>{ const u = facilityUpgradeState(f.place);
    return `<button type="button" class="pf-upg-row ${u.ready ? 'is-ready' : ''}" data-facility-upgrades="${f.place}" title="${escapeAttr(TX('ui.upg-sum-open'))}"><span class="pf-upg-ico" aria-hidden="true">${f.icon}</span><b>${escapeHtml(f.label)}</b><small>${escapeHtml(TX('ui.upg-sum-steps', {n: u.done, of: u.of}))}</small>${u.ready ? `<em>${escapeHtml(TX('ui.upg-sum-ready'))}</em>` : ''}<span class="pf-go" aria-hidden="true">›</span></button>`; }).join('');
  if(!rows) return '';
  return `<div class="panel pf-upgrades"><h3>${escapeHtml(TX('ui.upg-sum-title'))}</h3>${rows}</div>`;
}
function addEnergyCapsules(n){ try{ localStorage.setItem(ENERGY_CAPSULE_KEY, String(Math.max(0, energyCapsules() + n))); }catch(e){} }
function ui2EnergyPulse(pill){ if(!pill) return; pill.classList.remove('ui2-energy-pulse'); void pill.offsetWidth; pill.classList.add('ui2-energy-pulse'); clearTimeout(pill._ui2T); pill._ui2T = setTimeout(()=> pill.classList.remove('ui2-energy-pulse'), 520); }
function forgeCurveOf(d){
  const from = cardBaseLevel(d), top = cardMaxLevel(d) === 10 ? 11 : cardMaxLevel(d), e = (d && d.effects) || {}, BB = BramblewoodBudget;
  let om = 0; try{ om = cardObtainMap(d.derivedFrom ? Object.assign({}, d, {id: d.derivedFrom}) : d); }catch(e){}
  const key = [d.id, d.attack, d.health, d.rarity, d.wait, d.cost, from, top, BB.HALF_MISS.map(k=> e[k] ? 1 : 0).join(''), BB.ritualPts(e), om, d.levelBonus ? JSON.stringify(d.levelBonus) : ''].join('|');
  let c = FORGE_CURVE_CACHE.get(key);
  if(!c){ if(FORGE_CURVE_CACHE.size > 6000) FORGE_CURVE_CACHE.clear(); c = BB.forgeCurve(Object.assign({}, d, {obtainMap: om}), from, top); FORGE_CURVE_CACHE.set(key, c); }
  return c;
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
function levelCostTierMult(defId){ return LEVEL_COST_MULT[cardRarityTier(forgeBaseDef(defId))] || 1; }
function forgeCreditOf(id, uid){ try{ copyModelOn(); }catch(e){} const c = myForgeCredit[id] || {}; return {dust: Math.max(0, c.dust||0), gold: Math.max(0, c.gold||0)}; }
function addForgeCredit(id, v){ const c = forgeCreditOf(id); myForgeCredit[id] = {dust: c.dust + Math.max(0, v.dust|0), gold: c.gold + Math.max(0, v.gold|0)}; saveForgeCredit(); }
function duplicatesFed(id){ return myDupsFed[id]|0; }
function canLimitBreakDef(d){ return !!(d && !d.token && !d.hero && !d.test && d.cardType !== 'materia' && cardMaxLevel(d) === 10 && !isBaseLevelCapped(d)); }
function limitBreakCost(defId, uid){ const road = forgeSpentOn(defId, 10), raw = {dust: road.dust * LIMIT_BREAK_COST_MULT, gold: road.gold * LIMIT_BREAK_COST_MULT}, cr = forgeCreditOf(defId, uid); return {dust: Math.max(0, raw.dust - cr.dust), gold: Math.max(0, raw.gold - cr.gold), raw, credit: {dust: Math.min(cr.dust, raw.dust), gold: Math.min(cr.gold, raw.gold)}}; }
function levelGateMap(toLevel){ return toLevel >= 11 ? 50 : toLevel >= 10 ? 31 : toLevel >= 9 ? 26 : toLevel >= 5 ? 16 : 0; }
function applyCloudForgeTiers(r){ const ed = (r.deleted || !r.data) ? {} : (r.data.edits || {}); try{ localStorage.setItem(FORGE_TIER_EDITS_KEY, JSON.stringify(ed)); }catch(e){} applyForgeTierEdits(ed); }
function upgradeForge(){
  const c = canUpgradeForge(); if(!c.ok) return false;
  myCurrencies.gold -= c.next.cost.gold; myCurrencies.dust -= c.next.cost.dust; myCurrencies.metal = Math.max(0, (myCurrencies.metal||0) - (c.next.metal||0)); try{ saveCurrencies(); }catch(e){}
  if(c.next.strange && !adminModeEnabled) try{ spendCopies('strange-materia', c.next.strange); }catch(e){}
  try{ localStorage.setItem(FORGE_TIER_KEY, String(c.next.tier)); }catch(e){}
  try{ logTxn({action:'forgeUpgrade', source:'Forge', before: c.next.tier - 1, after: c.next.tier}); }catch(e){}
  fxHook('forgeTierUp', c.next);
  return c.next;
}
function mapEnderNodeOf(mapId){ const m = CONQUEST_MAPS.find(x=> x.id===mapId); return m ? (m.nodes.find(n=> n.ender) || m.nodes.find(n=> n.kind==='boss' || n.kind==='finalboss') || null) : null; }
function castleUnlocked(ch){
  if(ch && ch.drop) return ownedDropCastles().has(ch.id);
  if(!ch || !ch.unlockMap) return true;
  try{ const m = CONQUEST_MAPS.find(x=> x.id===ch.unlockMap); const b = mapEnderNodeOf(ch.unlockMap); return !!(b && (loadConquestProgress().completed||[]).includes(conquestNodeId(m.id, b.key))); }catch(e){ return false; }
}
function loadJSONKey(k){ try{ return JSON.parse(localStorage.getItem(k)||'{}') || {}; }catch(e){ return {}; } }
function castleDupsOf(id){ return Math.max(0, (loadJSONKey(CASTLE_DUPS_KEY)[id])|0); }
function castleRoadCost(id){ let blossoms = 0, dust = 0, gold = 0; for(let L = 0; L < CASTLE_MAX_LEVEL; L++){ const c = castleLevelUpCost(L, id); blossoms += c.blossoms || 0; dust += c.dust; gold += c.gold; } return {blossoms, dust, gold}; }
function openForgeBulk(kind, btn){
  const fuse = kind === 'fuse', plan = fuse ? fuseAllPlan() : disenchantSummary(), defs = getCardDefs();
  if(!plan.copies){ if(btn) denyShake(btn); try{ SoundKit.deny && SoundKit.deny(); }catch(e){}
    showToast(fuse ? TX('toast.nothing-to-fuse-no-card-has')
                   : TX('toast.fg-nothing-to-disenchant', {c: maxCopiesForRarity('common'), u: maxCopiesForRarity('uncommon'), r: maxCopiesForRarity('rare')}), 'warn'); return; }
  const per = plan.per.slice().sort((a, b)=> b.n - a.n), SHOW = 24, more = per.length - SHOW;
  const valHTML = (dust, gold)=> `${dust ? `<span>✨${dust}</span>` : ''}${gold ? ` <span>${mapleLeafIconHTML()}${gold}</span>` : ''}`;
  const title = fuse ? '🧩 Fuse all extras' : '♻️ Disenchant extras';
  const blurb = escapeHtml(fuse ? TX('ui.fg-fuse-sheet-blurb') : TX('ui.fg-dis-tip', {c: maxCopiesForRarity('common'), u: maxCopiesForRarity('uncommon'), r: maxCopiesForRarity('rare')}));
  const ov = document.createElement('div'); ov.className = 'modal-overlay bw-centre-dialog fbulk-ov';
  ov.innerHTML = `<div class="modal fbulk is-${kind}" role="dialog" aria-modal="true" aria-label="${escapeAttr(title.replace(/^\S+\s/, ''))}">
    <div class="modal-head-row"><h2>${title}</h2><button type="button" class="modal-close-btn" data-x aria-label="Close">✕</button></div>
    <p class="panel-sub fb-blurb">${blurb}</p>
    <div class="fb-grid">${per.slice(0, SHOW).map(x=>{ const d = defs[x.id]; return d ? `<div class="fb-card" data-fbid="${escapeAttr(x.id)}"><span class="fb-tile">${cardTileHTML(d, {inPlay:true, size:'compact'  })}</span><b class="fb-n">×${x.n}</b><small class="fb-val">${fuse ? valHTML(x.dust, x.gold) : `✨${x.dust}`}</small>${fuse && x.to != null ? `<small class="fb-val fb-to" title="${escapeAttr(TX('ui.fg-fuse-into'))}">→ ${escapeHtml(TX('ui.nf-copy-level', {n: x.to}))}</small>` : ''}</div>` : ''; }).join('')}${more > 0 ? `<div class="fb-more">+${more} more card${more === 1 ? '' : 's'}</div>` : ''}</div>
    <div class="fb-total" aria-live="polite"><span class="fb-total-lbl">${plan.copies} cop${plan.copies === 1 ? 'y' : 'ies'} of ${per.length} card${per.length === 1 ? '' : 's'} →</span> <b class="fb-total-val">${fuse ? valHTML(plan.dust, plan.gold) + ' <small>of credit</small>' : `✨${plan.dust} <small>Magic Dust</small>`}</b></div>
    <div class="modal-actions"><button type="button" class="btn ghost" data-x>Cancel</button><button type="button" class="btn primary" data-fbok>${fuse ? `🧩 Fuse ${plan.copies}` : `♻️ Disenchant ${plan.copies}`}</button></div></div>`;
  document.body.appendChild(ov);
  let closed = false, busy = false;
  const close = ()=>{ if(closed || busy) return; closed = true; if(!reducedMotion()){ ov.classList.add('is-out'); setTimeout(()=> ov.remove(), 260); } else ov.remove(); };
  ov.querySelectorAll('[data-x]').forEach(b=> b.onclick = close);
  ov.onclick = e=>{ if(e.target === ov) close(); };
  ov.onkeydown = e=>{ if(e.key === 'Escape'){ e.stopPropagation(); close(); } };
  setTimeout(()=>{ const b = ov.querySelector('[data-fbok]'); if(b) b.focus(); }, 30);
  ov.querySelector('[data-fbok]').onclick = async ()=>{
    if(busy) return; busy = true;
    await sync2ReadBeforeSpend(per.map(x=> x.id));
    const r = fuse ? fuseAllDuplicates() : disenchantAllExtras();
    const got = fuse ? {copies: r.count, cards: r.cards, dust: r.dust, gold: plan.gold} : {copies: r.copies, cards: (r.per||[]).length, dust: r.dust, gold: 0};
    const modal = ov.querySelector('.fbulk'); modal.classList.add('is-running');
    ov.querySelector('.modal-actions').innerHTML = '';
    ov.querySelector('.fb-blurb').textContent = fuse ? 'Feeding the spare copies to the fire…' : 'Melting the spare copies down…';
    try{ fuse ? (SoundKit.materiaForm && SoundKit.materiaForm()) : SoundKit.disenchant(); }catch(e){}
    const cards = [...ov.querySelectorAll('.fb-card')], totalEl = ov.querySelector('.fb-total-val'), totalBox = ov.querySelector('.fb-total');
    const rm = reducedMotion(), step = rm ? 0 : Math.max(45, Math.min(110, 1300 / Math.max(1, cards.length))), T = rm ? 0 : cards.length * step + 450;
    const tr = totalBox.getBoundingClientRect();
    cards.forEach((c, i)=> setTimeout(()=>{
      c.classList.add('is-melting');
      if(rm) return;
      const cr = c.getBoundingClientRect();
      for(let k = 0; k < 4; k++){ const p = document.createElement('i'); p.className = 'fb-mote'; p.textContent = '✨'; ov.appendChild(p);
        const x0 = cr.left + cr.width*(.25 + Math.random()*.5), y0 = cr.top + cr.height*(.3 + Math.random()*.4), x1 = tr.left + tr.width/2 + (Math.random() - .5)*60, y1 = tr.top + tr.height/2;
        p.animate([{transform:`translate(${x0}px, ${y0}px) scale(.6)`, opacity:0}, {transform:`translate(${x0 + (Math.random() - .5)*40}px, ${y0 - 30}px) scale(1)`, opacity:1, offset:.3}, {transform:`translate(${x1}px, ${y1}px) scale(.4)`, opacity:.2}],
          {duration: 520 + k*60, easing:'cubic-bezier(.5,0,.7,1)', fill:'forwards'}).onfinish = ()=> p.remove(); }
    }, i * step));
    const t0 = performance.now(), dur = Math.max(1, T);
    const tick = ()=>{ if(!ov.isConnected) return; const k = rm ? 1 : Math.min(1, (performance.now() - t0) / dur), e = 1 - Math.pow(1 - k, 2);
      totalEl.innerHTML = fuse ? `${valHTML(Math.round(got.dust*e), Math.round(got.gold*e))} <small>of credit</small>` : `✨${Math.round(got.dust*e)} <small>Magic Dust</small>`;
      if(k < 1) requestAnimationFrame(tick); else finish(); };
    let finished = false;
    const finish = ()=>{ if(finished) return; finished = true; busy = false;
      totalBox.classList.add('is-landed'); if(!rm){ const bst = document.createElement('i'); bst.className = 'fb-burst'; totalBox.appendChild(bst); setTimeout(()=> bst.remove(), 900); }
      try{ SoundKit.gold && SoundKit.gold(); }catch(e){}
      modal.classList.remove('is-running'); modal.classList.add('is-done');
      ov.querySelector('h2').textContent = fuse ? '🧩 Fused' : '♻️ Disenchanted';
      ov.querySelector('.fb-blurb').textContent = fuse ? `${got.copies} spare cop${got.copies === 1 ? 'y' : 'ies'} became Forge credit on ${got.cards} card${got.cards === 1 ? '' : 's'}. It comes off their next temper.`
                                                       : `${got.copies} spare cop${got.copies === 1 ? 'y' : 'ies'} melted into ✨${got.dust} Magic Dust. You now have ✨${myCurrencies.dust||0}.`;
      ov.querySelector('.modal-actions').innerHTML = '<button type="button" class="btn primary" data-x>Done</button>';
      const done = ov.querySelector('.modal-actions [data-x]'); done.onclick = close; done.focus();
      showToast(fuse ? TX('toast.fused-duplicate-into-card-of-credit', {count: got.copies, s: got.copies===1?'':'s', cards: got.cards, s2: got.cards===1?'':'s', dust: got.dust})
                     : TX('toast.disenchanted-cop-for-magic-dust', {copies: got.copies, plural_ies: got.copies===1?'y':'ies', dust: got.dust}), 'ok');
      try{ renderForge(); }catch(e){} };
    requestAnimationFrame(tick);
    setTimeout(finish, T + 1500);
  };
}
function castleCanTemper(id){ const L = castleLevelOf(id); if(L >= CASTLE_LIMIT_MAX) return false; if(L >= 20 && levelGateNeed(LIMIT_BREAK_LEVEL)) return false;   const c = castleNetCost(L, id); return (myCurrencies.blossoms||0) >= (c.blossoms||0) && (myCurrencies.dust||0) >= c.dust && (myCurrencies.gold||0) >= c.gold && Object.entries(c.mats||{}).every(([m, n])=> ownedCount(m) >= n); }
function temperCastle(id){
  const L = castleLevelOf(id); if(L >= CASTLE_LIMIT_MAX || !castleCanTemper(id)) return false;
  const c = castleNetCost(L, id);
  myCurrencies.blossoms = (myCurrencies.blossoms||0) - (c.blossoms||0); myCurrencies.dust -= c.dust; myCurrencies.gold -= c.gold; saveCurrencies();
  if(c.credit && (c.credit.blossoms || c.credit.dust || c.credit.gold)){ const o = castleCreditOf(id); castleCreditSave(id, {blossoms: o.blossoms - (c.credit.blossoms||0), dust: o.dust - (c.credit.dust||0), gold: o.gold - (c.credit.gold||0)}); }
  Object.entries(c.mats||{}).forEach(([m, n])=> spendCopies(m, n));
  myCastleLevels[id] = L + 1; try{ localStorage.setItem(CASTLE_LEVELS_KEY, JSON.stringify(myCastleLevels)); }catch(e){}
  fxHook('castleTempered', id, L + 1);
  return true;
}
function deckHeroHalfHTML(d, side){
  const fallbackIco = side==='left' ? '🏰' : '👑';
  if(!d) return `<div class="deck-hero-half deck-hero-half-${side} deck-hero-empty"><span class="deck-hero-ico">${fallbackIco}</span></div>`;
  const [rA, rB] = rarityStops(d.rarity||'common');
  const style = d.art ? `background-image:url('${d.art}');` : `background:linear-gradient(160deg, ${rA}, ${rB});`;
  return `<div class="deck-hero-half deck-hero-half-${side} ${d.art?'has-art':''}" style="${style}">
    ${d.art?'':`<span class="deck-hero-ico">${d.icon||fallbackIco}</span>`}
  </div>`;
}
function startDeckRename(el, deckId, after){
  const d = (myDecks||[]).find(x=> x.id===deckId); if(!el || !d || el.querySelector('input')) return;
  const inp = document.createElement('input'); inp.type = 'text'; inp.className = 'deck-rename-input'; inp.value = d.name; inp.maxLength = 40;
  inp.setAttribute('aria-label', 'Deck name');
  el.replaceChildren(inp); inp.focus(); inp.select();
  let done = false;
  const finish = save=>{ if(done) return; done = true; if(save && inp.value.trim() && inp.value.trim() !== d.name){ renameDeck(deckId, inp.value); try{ showToast(TX('toast.deck-renamed')); }catch(e){} } (after || renderDeckSection)(); };
  inp.addEventListener('keydown', e=>{ if(e.key==='Enter'){ e.preventDefault(); finish(true); } else if(e.key==='Escape'){ e.preventDefault(); finish(false); } e.stopPropagation(); });
  inp.addEventListener('blur', ()=> finish(true));
  inp.addEventListener('click', e=> e.stopPropagation());
}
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
function heroLevelOf(h){ const st = heroXpState(h); return {level: st.level, into: Math.floor(st.into), need: st.need}; }
function heroPointsFree(h){ return heroPointsForLevel(heroLevelOf(h).level) - heroPointsSpent(h); }
function reloadCardSockets(){ try{ const o = JSON.parse(localStorage.getItem(SOCKETS_KEY)||'{}'); myCardSockets = o && typeof o === 'object' ? o : {}; }catch(e){ myCardSockets = {}; } }
function socketKind(k){ const m = MATERIA_KINDS.find(x=> x.id === k); if(m) return m; const p = gemParts(k);
  if(p.length > 1) return socketKind(p[0]); const b = /^(\w+)2$/.exec(k || ''), bm = b && MATERIA_KINDS.find(x=> x.id === b[1]); return bm ? {id: k, icon: bm.icon, name: bm.name, greater: true, base: bm.id} : null; }
function copySocketGem(id, uid){ const m = myCardSockets[id]; const k = m && uid ? m[uid] : null; return k && gemValid(k) ? k : null; }
function socketGemByUid(uid){ if(!uid) return null; for(const id in myCardSockets){ const k = myCardSockets[id] && myCardSockets[id][uid]; if(k && gemValid(k)) return k; } return null; }
function enchantCard(id, kind, uid){ return !!socketApply(id, uid || null, kind); }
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
async function findLiveRankedMatch(){
  if(!sbClient || !isSignedIn()){
    requireSignIn('to queue for Ranked 1v1 Live', ()=> findLiveRankedMatch());
    return;
  }
  if(!liveQueueDeckOk()) return;
  liveQueueing = true; pollLiveQueue.fails = 0; pollLiveQueue.startedAt = Date.now();
  renderArenaSubTabIfOpen();
  pollLiveQueue();
}
async function enterLiveMatch(row){
  liveQueueing = false;
  if(liveQueuePollTimer){ clearTimeout(liveQueuePollTimer); liveQueuePollTimer = null; }
  if(row.status !== 'active'){ showToast(TX('dialog.your-opponent-left-the-match'), 'warn'); renderArenaSubTabIfOpen(); return; }
  const mySeat = row.player1_id===cloudUserId ? 1 : 2;
  const oppId = mySeat===1 ? row.player2_id : row.player1_id;
  const oppRating = Number(mySeat===1 ? row.player2_rating : row.player1_rating) || 1500;
  const oppDeck = mySeat===1 ? row.player2_deck : row.player1_deck;
  const oppCharacter = mySeat===1 ? row.player2_character : row.player1_character;
  const role = row.host_id===cloudUserId ? 'host' : 'peer';
  let oppName = 'Opponent';
  try{
    const { data: oppProfile } = await sbClient.from('profiles').select('display_name').eq('id', oppId).maybeSingle();
    if(oppProfile && oppProfile.display_name) oppName = oppProfile.display_name;
  }catch(e){   }
  const settings = row.settings || {};
  const isStd = settings.format==='standard' || row.ranked !== false;
  standardMatchActive = isStd; _stdDefsCache = null;
  startLiveRankedMatch({ standard: isStd,
    friendly: row.ranked===false, battleMode: Registry.battleMode(settings.battleMode) ? settings.battleMode : Registry.defaultBattleMode(),
    matchId: row.id, role, mySeat, oppId, oppRating, oppName,
    myDeck: settings.format==='standard' ? loadStandardDeck() : myDeckCounts, myCharacter: myCharacterId,
    oppDeck: oppDeck || {}, oppCharacter: oppCharacter || 'castle', oppLeader: (mySeat===1 ? row.player2_leader : row.player1_leader) || null,
  });
}
function liveCopyProblemText(counts){ const defs = getCardDefs(), cap = id=> Ghosts.capOf(defs[id]), id = Ghosts && Object.keys(counts || {}).find(k=> defs[k] && k !== HERO_ID && (counts[k] | 0) > cap(k));
  return id ? deckCopyProblemText({id, n: counts[id] | 0, cap: cap(id)}) : ''; }
function liveReportResult(m, again){
  if(!sbClient || !m || !m.liveMatchId || (m.liveReported && !again)) return Promise.resolve();
  m.liveReported = true; if(!again) m.liveResultNote = 'waiting';
  const winner = m.winner===0 ? null : (m.winner===m.liveMySeat ? cloudUserId : m.liveOpponentId);
  return sbClient.rpc('report_live_match_result_v2', {p_match_id: m.liveMatchId, p_winner_id: winner}).then(({data, error})=>{
    if(!error) return liveReportAnswer(m, data || {}, again);
    m.liveResultNote = null; liveResultRefresh(m);
    if(rpcMissing(error) && m.liveRole==='host') return sbClient.rpc('report_live_match_result', {p_match_id: m.liveMatchId, p_winner_id: winner, p_player1_new_rating: null, p_player2_new_rating: null}).then(()=>{}, ()=>{});
    console.warn('report_live_match_result_v2 failed', error);
  }, ()=>{});
}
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
function setDialogueSpeed(v){ try{ localStorage.setItem(DIALOGUE_SPEED_KEY, DIALOGUE_SPEEDS[v] ? v : 'medium'); }catch(e){} }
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
function s1lSeen(k){ return !!loadDialogueFlags()['s1l:' + k]; }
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
function areaSpriteOf(key){ return AREA_SPRITE_OF[key] || (/^coop-/.test(String(key)) ? 'dungeon' : null); }
function wayArtUrl(key){ const p = /^coop/.test(key) ? 'wayside/gauntlet' : WAY_ART[key] || 'wayside/' + key; return p.startsWith('wayside/') && !ART_V[p] ? '' : artUrl(p); }
function curioIf(c){ if(!c) return true; if(c[0] === '!') return !curioIf(c.slice(1)); const [k, v] = c.split('='); if(k === 'wins') return (loadLifetimeStats().wins || 0) >= +v; const f = loadDialogueFlags()[k]; return v === undefined ? !!f : f === v; }
function wandererDealPack(){ const on = getShopPacks().filter(packOnSale); return on[on.length - 1] || null; }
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
function roadCurveLine(mapNo){
  const L = ROAD_CURVE_LINE, x = Math.min(1, Math.max(0, ((Number(mapNo) || 0) - L.from) / (L.to - L.from))), lg = v=> Math.log(v / (1 - v));
  const S = roadCurveSeries(mapNo); if(S){ const p = ((Number(mapNo) || 0) - S.from) / Math.max(1, S.to - S.from), on = ab=> Math.round((ab[0] + p * (ab[1] - ab[0])) * 1000) / 1000, b = on(S.boss);
    return {x, series: S, first: on(S.first), last: on(S.last), miniboss: on(S.miniboss), boss: b, bossLo: Math.max(L.floor, b - ROAD_CURVE_TOL), bossHi: b + ROAD_CURVE_TOL}; }
  const at = ab=> x ? Math.round(1000 / (1 + Math.exp(-(lg(ab[0]) + x * (lg(ab[1]) - lg(ab[0])))))) / 1000 : ab[0], boss = at(L.boss);
  return {x, first: at(L.first), last: at(L.last), miniboss: at(L.miniboss), boss, bossLo: x ? Math.max(L.floor, boss - ROAD_CURVE_TOL) : L.bossBand[0], bossHi: x ? boss + ROAD_CURVE_TOL : L.bossBand[1]};
}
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
function markFieldRow(key){ if(matchState && (matchState.fxLib || matchState.mode === 'rogue'  )) return false;   const st = fieldRowsSeen(); if(st[key] != null) return false; st[key] = fightSerial(); try{ localStorage.setItem(FIELD_ROWS_KEY, JSON.stringify(st)); }catch(e){} return true; }
function matchFieldKindDefs(m){ try{ return m && m.players ? fieldKindDefsOf(m.players[1] && m.players[1].deckCounts, m.players[2] && m.players[2].deckCounts) : null; }catch(e){ return null; } }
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
function boonTheme(id){ return TX('ui.pl1-boon-theme-' + id); }
function fieldUnrevealedMap(mapId){ try{ return mapId != null && mapNumberOf(mapId) === 0; }catch(e){ return false; } }
function legacyGainOfLevel(L){ return gainTableAt(LEGACY_LEVEL_GAIN, L); }
function levelMixDeck(deck, level){
  const mx = levelMix(level), out = []; let carry = 0;
  Object.entries(deck || {}).forEach(([id, k])=>{ k = k | 0; if(k <= 0) return;
    if(!mx.frac){ out.push([id, k, mx.lo]); return; }
    const want = k * mx.frac + carry, hiN = Math.max(0, Math.min(k, Math.round(want))); carry = want - hiN;
    if(k - hiN > 0) out.push([id, k - hiN, mx.lo]); if(hiN > 0) out.push([id, hiN, mx.hi]); });
  return out;
}
function referenceDeckFor(mapId, node){
  const m = mapOfNode(node) || CONQUEST_MAPS.find(x=> x.id === mapId) || null;
  const built = Object.keys(WINRATE_REF_DECKS.road).map(Number).filter(Number.isFinite).sort((a, b)=> a - b), top = built.length ? built[built.length - 1] : 0;
  const no = (node && node.tower) || (m && m.tower) ? top : mapOfNode(node) ? nodeMapNumber(node) : Math.max(0, mapNumberOf(mapId) || 0);
  const at = no <= 0 ? 0 : (built.filter(k=> k <= no).pop() || built[0] || 0);
  const deck = Object.assign({}, no <= 0 || !at ? WINRATE_REF_DECKS.starter : WINRATE_REF_DECKS.road[at]), prep = refPreparedSight(mapId, node, no, deck);
  return Object.assign({stage: no <= 0 || !at ? 'starter' : 'road', mapNo: no, deckMap: no <= 0 ? 0 : at, level: referencePlayerLevel(no), deck: prep ? prep.deck : deck}, prep ? {prepared: prep.add} : {});
}
function referencePlayerDeck(deck, level, base, overlay){ return refPartsDeck(levelMixDeck(deck, level), base, overlay); }
function skirmishCurveErrText(e){
  if(e && e.unknownCards) return `Couldn't check this fight: its deck names cards the game doesn't know (${e.unknownCards.join(', ')}). A real fight here would fail too.`;
  return `Couldn't check this fight: ${(e && e.message) || e}.`;
}
function wireArtReviewDetail(defId, reopen){
  const rj = document.getElementById('edArtReject'), cl = document.getElementById('edArtClear');
  if(rj) rj.addEventListener('click', async ()=>{ const cur = artReviewOf(getCardDefs()[defId]);
    const reason = await bwTextDialog({title: TX('ui.ed-art-rejected'), body: TX('ui.ed-art-reason-body'), value: cur ? cur.reason : '', placeholder: TX('ui.ed-art-reason-ph'), okLabel: TX('ui.ed-art-reject-btn')});
    if(reason == null) return; await saveArtReview(defId, true, reason); if(reopen) reopen(); });
  if(cl) cl.addEventListener('click', async ()=>{ await saveArtReview(defId, false); if(reopen) reopen(); });
}
function mpChanged(kind){ if(kind !== 'status') packIndexReset();   mpListeners.forEach(fn=>{ try{ fn(kind); }catch(e){} }); }
function pl1XpOnMapShow(){
  const p = pl1XpPending; pl1XpPending = null; pl2SaveXpPending(); if(!p || !xpBarReady()) return;
  const to = loadXp().xp; if(!(to > p.from)) return;
  const spec = xpBarSpec(p.from, to), at = xpBarSpec(p.from, p.from); at.gainText = spec.gainText;
  const el = document.createElement('div'); el.className = 'pl1-xp-float'; el.setAttribute('role', 'status'); el.innerHTML = window.FX.F.xpBarHTML(at);
  document.body.appendChild(el);
  { const pl = document.getElementById('cqMapPill'); if(pl && pl.getClientRects().length) el.style.top = Math.round(pl.getBoundingClientRect().bottom + 8) + 'px'; }
  const bar = el.querySelector('.fxf-xp'), calm = reducedMotion() || !fxAtLeast('med') || !hasGsap();
  const done = ()=>{ setTimeout(()=>{ el.classList.add('is-out'); setTimeout(()=>{ el.remove(); refreshLevelBadge(); }, 400); }, calm ? 1600 : 1100); };
  if(!calm) setTimeout(()=>{ try{ SoundKit.xpFill(); }catch(e){} }, 300);
  Promise.resolve(window.FX.F.xpBarFill(bar, spec, {calm, delay:.25, sound: k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} }})).then(done, done);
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
function questsDoneNow(){ try{ const q = loadQuestState(), out = new Set();
  q.dailyList.forEach(x=>{ if(!q.claimedDaily.includes(x.id) && dailyNoticeProgress(q, x) >= x.goal) out.add('d:' + x.id); });
  visibleQuestTiers('weekly', q).forEach(t=> t.quests.forEach(x=>{ if(!q.claimedWeekly.includes(x.id) && (q.weekly[x.counter]||0) >= x.goal) out.add('w:' + x.id); }));
  return out; }catch(e){ return new Set(); } }
function errandProgressSnapshot(counter){ const out = {}; try{ if(!errandsOpen()) return out; loadErrands().active.forEach(x=>{ if(x.counter === counter) out[x.id] = errandProgress(x); }); }catch(e){} return out; }
function grantSkirmishKitItem(energy, rng){
  if(!featureUnlockedSafe('fieldkit')) return null;
  const o = loadItems(), today = itemDay();
  if(o.winDay !== today){ o.winDay = today; o.winCount = 0; }
  if((o.winCount||0) >= SKIRMISH_KIT_PER_DAY) return null;
  const chance = kitDropChance(energy); if(!(chance > 0) || !((rng || Math.random)() < chance)) return null;
  const pool = Object.keys(ITEM_DEFS).filter(id=> (o.counts[id]||0) < ITEM_CAP);
  if(!pool.length) return null;
  const tot = pool.reduce((t, id)=> t + (SKIRMISH_KIT_WEIGHT[id] || 1), 0); let x = Math.random() * tot, pick = pool[pool.length - 1];
  for(const id of pool){ x -= (SKIRMISH_KIT_WEIGHT[id] || 1); if(x < 0){ pick = id; break; } }
  o.counts[pick] = (o.counts[pick]||0) + 1; o.winCount = (o.winCount||0) + 1; saveItems(o);
  return {id: pick, nth: o.winCount, of: SKIRMISH_KIT_PER_DAY, chance};
}
function rewardRushRow(kind, glyph, startVal){
  const t = rewardRushTally(); let row = t.querySelector(`[data-rr="${kind}"]`);
  if(!row){ row = document.createElement('div'); row.className = 'rr-row'; row.dataset.rr = kind; row.innerHTML = `<i>${glyph}</i><b>${fmtRushNum(startVal)}</b><small></small>`; row._val = startVal; row._gain = 0; t.appendChild(row); }
  return row;
}
function rewardRush(fromRect, reward, opts){
  opts = opts || {};
  const cx = fromRect.left + fromRect.width/2, cy = fromRect.top + fromRect.height/2;
  const entries = Object.entries(reward || {}).filter(([k, v])=> v > 0 && CURRENCY_META[k]);
  if(opts.xp) entries.push(['xp', opts.xp]);
  if(!entries.length) return Promise.resolve();
  const total = entries.reduce((a, [, v])=> a + v, 0), litter = Array.isArray(opts.litter) && opts.litter.length ? opts.litter : null;
  if(!litter) try{ SoundKit.rewardClaim(); }catch(e){}
  clearTimeout(_rrFade);
  const rows = entries.map(([k, v])=>{
    const glyph = k === 'xp' ? '⭐' : CURRENCY_META[k].glyph;
    const now = k === 'xp' ? 0 : (myCurrencies[k] || 0);
    const row = rewardRushRow(k, glyph, k === 'xp' ? 0 : now - v);
    row._target = (row._target != null ? row._target : row._val) + v; row._gain += v;
    row.querySelector('small').textContent = `+${fmtRushNum(row._gain)}`;
    if(k === 'xp') row.querySelector('b').textContent = 'XP';
    return {k, v, glyph, row};
  });
  const scheduleFade = (ms)=>{ clearTimeout(_rrFade); _rrFade = setTimeout(()=>{ const t = _rrTally; if(!t) return; t.classList.remove('is-in'); t.classList.add('is-out'); setTimeout(()=>{ if(t === _rrTally){ t.remove(); _rrTally = null; } }, 600); }, ms); };
  const settleRow = (k, row)=>{ if(k !== 'xp'){ row._val = row._target; row.querySelector('b').textContent = fmtRushNum(row._val); } };
  const fxl = fxLevel(), low = fxl === 'low';
  if(reducedMotion() || fxl === 'none'){ rows.forEach(({k, row})=> settleRow(k, row)); scheduleFade(2600); return Promise.resolve(); }
  if(!litter) rewardRushStars(cx, cy, opts.big ? 30 : 20);
  const swarm = litter ? litter.length : Math.min(low ? 16 : 48, Math.max(6, Math.min(opts.big ? 48 : 28, Math.round(6 + Math.log2(total + 1) * (opts.big ? 4 : 2.6)))));
  const ics = [];
  rows.forEach(({k, v, glyph, row}, ri)=>{
    const n = litter ? (ri ? 0 : litter.length) : Math.max(low ? 2 : 3, Math.round(swarm * (entries.length === 1 ? 1 : Math.max(0.25, v / total))));
    if(!n){ settleRow(k, row); return; }
    row._pending = (row._pending || 0) + n;
    for(let i = 0; i < n; i++) ics.push({k, glyph, row, per: v / n});
  });
  let sprayEnd = 0;
  ics.forEach((ic, j)=>{
    if(litter){ ic.x = litter[j].x; ic.y = litter[j].y; }
    else { const a = Math.random() * Math.PI * 2, d = 46 + Math.random() * Math.min(150, 60 + swarm * 3); ic.x = cx + Math.cos(a) * d; ic.y = cy + Math.sin(a) * d * .6 + 18; }
    const el = document.createElement('span'); el.className = 'rr-ico'; el.innerHTML = ic.glyph; el.style.left = ic.x + 'px'; el.style.top = ic.y + 'px'; document.body.appendChild(el); ic.el = el;
    if(litter) return;
    const dx = cx - ic.x, dy = cy - ic.y, delay = 40 + j * 14, dur = 420 + Math.random() * 160; sprayEnd = Math.max(sprayEnd, delay + dur);
    el.animate([{transform:`translate(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${dy.toFixed(1)}px)) scale(.3)`, opacity:0},
      {transform:`translate(calc(-50% + ${(dx * .5).toFixed(1)}px), calc(-50% + ${(dy * .5 - 60).toFixed(1)}px)) scale(1.15)`, opacity:1, offset:.45},
      {transform:'translate(-50%, -50%) scale(1)', opacity:1, offset:.78}, {transform:'translate(-50%, calc(-50% - 8px)) scale(1)', opacity:1, offset:.88},
      {transform:'translate(-50%, -50%) scale(1)', opacity:1}], {duration:dur, delay, easing:'cubic-bezier(.3,.7,.4,1)', fill:'both'});
  });
  const pull0 = litter ? 80 : sprayEnd + 140;
  if(!low) setTimeout(()=>{ rows.forEach(({row})=>{ if(!row.isConnected) return; const rr = row.getBoundingClientRect();
    for(let q = 0; q < 2; q++){ const ring = document.createElement('span'); ring.className = 'rr-pull'; ring.style.left = (rr.left + 18) + 'px'; ring.style.top = (rr.top + rr.height / 2) + 'px'; document.body.appendChild(ring);
      const a = ring.animate([{transform:'translate(-50%, -50%) scale(.15)', opacity:.9}, {transform:'translate(-50%, -50%) scale(1)', opacity:0}], {duration:700, delay:q * 160, easing:'cubic-bezier(.2,.7,.3,1)', fill:'both'});
      a.onfinish = ()=> ring.remove(); setTimeout(()=> ring.remove(), 1400); } });
    try{ SoundKit.swiftZip && SoundKit.swiftZip(); }catch(e){} }, pull0);
  const rowAt = new Map(); rows.forEach(({row})=>{ const r = row.getBoundingClientRect(); rowAt.set(row, {x: r.left + 18, y: r.top + r.height / 2}); });
  const far = ic=>{ const p = rowAt.get(ic.row); return Math.hypot(p.x - ic.x, p.y - ic.y); };
  let t = pull0 + 160, g = litter ? 90 : 110, lastLand = 0, lastTick = 0, landed = 0, allIn = null;
  const land = ic=>{ if(ic.done) return; ic.done = true; ic.el.remove(); const row = ic.row; row._pending = Math.max(0, (row._pending || 1) - 1); landed++;
    if(ic.k !== 'xp'){ row._val = row._pending ? Math.min(row._target, row._val + ic.per) : row._target; row.querySelector('b').textContent = fmtRushNum(row._val); }
    row.classList.remove('is-bump'); void row.offsetWidth; row.classList.add('is-bump');
    const now = performance.now(); if(now - lastTick > 40){ lastTick = now; try{ SoundKit.chestPing && SoundKit.chestPing(Math.min(13, Math.round(landed * 13 / ics.length))); }catch(e){} }
    if(landed === ics.length){ if(litter) try{ SoundKit.rewardClaim(); }catch(e){} if(allIn) allIn(); } };
  ics.slice().sort((a, b)=> far(b) - far(a)).forEach(ic=>{
    const dep = t; t += g; g = Math.max(26, g * .86); lastLand = dep + 480;
    setTimeout(()=>{ const el = ic.el; if(!el.isConnected) return land(ic); const tr = ic.row.getBoundingClientRect(), tx = tr.left + 18 - ic.x, ty = tr.top + tr.height / 2 - ic.y;
      const len = Math.hypot(tx, ty) || 1, bend = (Math.random() - .5) * Math.min(260, len * .6), mx = tx / 2 - ty / len * bend, my = ty / 2 + tx / len * bend - 60;
      const kf = [{transform:'translate(-50%, -50%) scale(1)', offset:0}, {transform:'translate(-50%, calc(-50% - 12px)) scale(1.12)', offset:.14}];
      for(let i = 1; i <= 7; i++){ const s = (i / 7) * (i / 7), x = 2 * (1 - s) * s * mx + s * s * tx, y = 2 * (1 - s) * s * my + s * s * ty - 12 * (1 - s);
        kf.push({transform:`translate(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px)) scale(${(1.12 - .55 * s).toFixed(2)})`, offset:.14 + .86 * i / 7}); }
      const a = el.animate(kf, {duration:480, easing:'linear', fill:'forwards'}); a.onfinish = ()=> land(ic); setTimeout(()=> land(ic), 1200);
    }, dep);
  });
  scheduleFade(lastLand + 2400);
  return new Promise(res=>{ allIn = res; setTimeout(()=> ics.forEach(land), lastLand + 2500); });
}
function claimableErrandCount(){ try{ return loadErrands().active.filter(x=> errandProgress(x) >= x.goal).length; }catch(_){ return 0; } }
function noticeQuestListHTML(q){
  const rows = [], bar = (v, g)=> `<span class="qn-bar"><span style="width:${Math.round(Math.min(1, v / Math.max(1, g))*100)}%"></span></span>`;
  q.dailyList.slice().sort((a, b)=> a.slot - b.slot).forEach(x=>{ if(q.claimedDaily.includes(x.id)) return; const v = dailyNoticeProgress(q, x); rows.push({k:'Daily', ico: QUEST_ICON[x.counter] || '📜', label:x.label, v, g:x.goal, go:'.qn-daily'}); });
  visibleQuestTiers('weekly', q).forEach(t=> t.quests.forEach(x=>{ if(q.claimedWeekly.includes(x.id)) return; rows.push({k:'Weekly', ico: QUEST_ICON[x.counter] || '📜', label:x.label, v:Math.min(x.goal, q.weekly[x.counter]||0), g:x.goal, go:'.qn-weekly'}); }));
  try{ if(journeysOpen() && !JOURNEYS_HIDDEN){ const st = loadJourneys(); Object.keys(SUBFACTION_JOURNEYS).forEach(k=>{ const j = SUBFACTION_JOURNEYS[k], n = st[k]|0, next = j.steps[n]; if(next) rows.push({k:'Journey', ico:j.icon, label:`${j.name}: ${next[2]}`, v:n, g:j.steps.length, go:'.qn-journeys', journey:true}); }); } }catch(e){}
  if(!rows.length) return `<section class="qn-quests"><div class="qn-sign"><b>Your dailies</b><span>all done for now</span></div></section>`;
  return `<section class="qn-quests"><div class="qn-sign"><b>Your dailies</b><span>${rows.length} going</span></div>
    <ul class="qn-qlist">${rows.map(r=>{ const done = !r.journey && r.v >= r.g; return `<li><button type="button" class="qn-qrow ${done ? 'is-done' : ''}" data-qn-go="${r.go}"><span class="qn-qk">${r.k}</span><span class="qn-qico" aria-hidden="true">${r.ico}</span><span class="qn-ql">${escapeHtml(r.label)}</span><span class="qn-prog">${bar(r.v, r.g)}<b>${done ? 'Claim!' : `${r.v}/${r.g}`}</b></span></button></li>`; }).join('')}</ul></section>`;
}
function questNoteGhost(note){
  try{ if(!note || reducedMotion() || (typeof fxLevel === 'function' && fxLevel() === 'none')) return null;
    const r = note.getBoundingClientRect(); if(!r.width) return null;
    const g = note.cloneNode(true); g.classList.add('qn-ghost'); ['data-qid', 'data-claim-id', 'data-claim-kind', 'role', 'tabindex'].forEach(k=> g.removeAttribute(k));
    g.setAttribute('aria-hidden', 'true'); g.querySelectorAll('.qn-swap, .qn-new, .fxe-curl').forEach(x=> x.remove());
    const cs = getComputedStyle(note), w = note.offsetWidth, h = note.offsetHeight;
    Object.assign(g.style, {position:'fixed', left: (r.left + (r.width - w) / 2) + 'px', top: (r.top + (r.height - h) / 2) + 'px', width: w + 'px', height: h + 'px',
      margin:'0', zIndex:'1200', pointerEvents:'none', rotate: cs.rotate && cs.rotate !== 'none' ? cs.rotate : '0deg'});
    document.body.appendChild(g);
    const q = g.getBoundingClientRect(), dx = (r.left + r.width / 2) - (q.left + q.width / 2), dy = (r.top + r.height / 2) - (q.top + q.height / 2);
    if(Math.abs(dx) > .5 || Math.abs(dy) > .5){ g.style.left = (parseFloat(g.style.left) + dx) + 'px'; g.style.top = (parseFloat(g.style.top) + dy) + 'px'; }
    return g;
  }catch(e){ return null; }
}
function abPool(stage){
  liveRefreshGhosts('autobattle');
  const rec = LiveData.ghosts.autobattle.concat(loadAbGhosts()).filter(g=> g.owner!==myGhostOwnerId() && g.owner!==cloudUserId);
  const key = stage + ':' + Math.floor(Date.now()/(7*24*3600*1000)) + ':' + rec.length + ':' + (LiveData.ghostsAt.autobattle||0);
  if(!_abPoolCache[key]) _abPoolCache[key] = AutoB.opponentPool(getCardDefs(), CHARACTER_DEFS, stage, rec, Date.now());
  return _abPoolCache[key];
}
function castleBlurb(c){
  const e = (c && c.effects) || {}, bits = [];
  if(e.startGold) bits.push(`Start with +${e.startGold} 🪵`);
  if(e.firstUnitAtkBonus) bits.push(`First unit +${e.firstUnitAtkBonus} ⚔`);
  if(e.unitAtkBonus) bits.push(TX('ui.eng27-unit-atk-desc', {n: e.unitAtkBonus})); if(e.unitHpBonus) bits.push(`Every unit played: +${e.unitHpBonus} ❤`);
  if(e.leaderBoon){ const b = e.leaderBoon === true ? {atk:2, hp:3} : e.leaderBoon; bits.push(TX('ui.eng26-leader-boon-desc', {a: b.atk||0, h: b.hp||0})); }
  return bits.join(' · ') || 'No special effect';
}
function castleTileHTML(c, extra){ return `<div class="ab-castle-tile ${extra||''}"><div class="ab-castle-ico">${c.icon||'🏰'}</div><div class="ab-castle-name">${escapeHtml(c.name)}</div><div class="ab-castle-hp">🏰 ${c.health} HP</div><div class="ab-castle-fx">${escapeHtml(castleBlurb(c))}</div></div>`; }
function msUntilNextPvpTicket(){ const t = loadPvpTickets(); return t.count >= PVP_TICKETS_PER_DAY ? null : Math.max(0, (t.at||Date.now()) + PVP_TICKET_REGEN_MS - Date.now()); }
function msUntilLocalMidnight(){ const n = new Date(); const m = new Date(n.getFullYear(), n.getMonth(), n.getDate()+1); return m - n; }
function loadPvpStdDecks(){ try{ return JSON.parse(localStorage.getItem(PVP_STD_DECKS_KEY)||'[]') || []; }catch(e){ return []; } }
function pvpOpponentPool(){ return {decks: pvpCandidates()}; }
function clearAsyncMatchState(){ try{ localStorage.removeItem(ASYNC_MATCH_KEY); }catch(e){} }
function wireArenaFieldShowcase(root){
  const items = root.querySelectorAll('[data-ar3-field]'); if(!items.length) return;
  const close = keep=> items.forEach(el=>{ if(el !== keep){ el.classList.remove('is-open'); el.setAttribute('aria-expanded', 'false'); } });
  const open = el=>{ close(el); el.classList.add('is-open'); el.setAttribute('aria-expanded', 'true'); };
  items.forEach(el=>{
    let timer = null, longed = false;
    el.addEventListener('pointerdown', e=>{ if(e.pointerType === 'mouse') return; longed = false; clearTimeout(timer); timer = setTimeout(()=>{ longed = true; open(el); try{ navigator.vibrate && navigator.vibrate(8); }catch(_){} }, 380); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(t=> el.addEventListener(t, ()=> clearTimeout(timer)));
    el.addEventListener('contextmenu', e=>{ if(longed) e.preventDefault(); });
    el.addEventListener('click', ()=>{ if(longed){ longed = false; return; } if(el.classList.contains('is-open')) close(); else open(el); });
    el.addEventListener('keydown', e=>{ if(e.key === 'Escape'){ close(); el.blur(); } else if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); if(el.classList.contains('is-open')) close(); else open(el); } });
  });
  if(!root._ar3Outside){ root._ar3Outside = true; document.addEventListener('pointerdown', e=>{ if(!root.isConnected) return; if(!(e.target.closest && e.target.closest('[data-ar3-field]'))) root.querySelectorAll('[data-ar3-field].is-open').forEach(el=>{ el.classList.remove('is-open'); el.setAttribute('aria-expanded', 'false'); }); }, true); }
}
function c13ApplyTexts(m){
  if(typeof TX !== 'function' || !m || m.id !== 'mdg') return;
  m.name = TX('map.c13-name'); m.blurb = TX('map.c13-blurb'); if(m.entry) m.entry.label = TX('map.c13-entry');
  const T = {'SK-1': ['map.c13-1-name', 'map.c13-1-flavor'], 'SK-2': ['map.c13-2-name', 'map.c13-2-flavor']};
  (m.nodes || []).forEach(n=>{ const t = T[n.key]; if(t){ n.name = TX(t[0]); n.flavor = TX(t[1]); } });
}
function persistNodeEdits(){ try{ localStorage.setItem(NODE_EDITS_KEY, JSON.stringify(nodeEdits)); }catch(e){} }
function stripRuntimeNodeFields(o){ if(o && typeof o === 'object') Object.keys(o).forEach(k=>{ if(k.charAt(0) === '_') delete o[k]; }); return o; }
function markHiddenPopped(keys){ if(!keys.length) return; const st = hiddenState(); keys.forEach(k=> st.popped[k] = Date.now()); saveHiddenState(st); }
function saveJumperState(s){ try{ localStorage.setItem(JUMPER_KEY, JSON.stringify(s)); }catch(e){} }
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
function mfxPlay(cue, el, arg, key){
  if(!mfxSoundOk(key || cue)) return false;
  try{ if(SoundKit[cue]) SoundKit.at(el || 0, ()=> SoundKit[cue](arg)); }catch(e){}
  return true;
}
function mfxSway(){ try{ return !reducedMotion() && fxAtLeast('med'); }catch(e){ return false; } }
function mfxPatch(layer, kind, w, h){
  const el = document.createElement('i'); el.className = 'mfx-patch ' + kind; el._w = w; el._h = h; layer.appendChild(el); return el;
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
function bal24RefLineHTML(key, weak, m){
  m = m || bal24Mark(key); if(!m || m.mapRef == null) return '';
  const r = BAL24_PRO_MARKS.rule || {}, cut = Math.round((weak ? r.wkStrong : r.skEasy) * 100), pct = Math.round(m.mapRef * 100), bad = !!m.flag, gen = String(BAL24_PRO_MARKS.generated || '').slice(0, 10);
  const tip = TX('ui.ui35-ref-tip', {date: gen || '?'});
  return `<span class="bal24-refline" data-flag="${bad ? m.flag : ''}" data-ref-pct="${pct}" title="${escapeAttr(tip)}"><b>${escapeHtml(TX(weak ? 'ui.ui35-ref-wk' : 'ui.ui35-ref-sk', {pct}))}</b> <span class="bal24-band">${escapeHtml(TX(weak ? 'ui.ui35-ref-cut-wk' : 'ui.ui35-ref-cut-sk', {cut}))}${bad && m.flagRef != null ? ' · ' + escapeHtml(TX('ui.ui35-ref-worst', {pct: Math.round(m.flagRef * 100)})) : ''}</span>${gen ? ` <small class="ui35-ref-date">${escapeHtml(gen)}</small>` : ''}</span>`;
}
function skirmYou(){ if(!adminModeEnabled) return refDefaultSet(); let v = null; try{ v = localStorage.getItem(SKIRM_YOU_KEY); }catch(e){}
  return v === 'my' ? 'my' : (v && refSetIds().includes(v) ? v : refDefaultSet()); }
function skirmYouDraw(map, node, choice){
  if(choice === 'my') return {set: 'my', label: TX('ui.ui10-my-deck'), rank: null, of: null};
  let rs = null; try{ rs = refSetFor(choice, map.id, node); }catch(e){}
  if(!rs) return {set: choice, label: refSetLabelTX(choice), rank: null, of: null};
  const mu = refMultiOf(choice);
  if(!mu) return {set: choice, label: rs.label || refSetLabelTX(choice), rank: null, of: null};
  const list = (mu.set.decks || {})[rs.deckMap] || [], ratings = list.map(e=> skirmRefRating(e.parts)), mine = ratings[rs.pick - 1];
  const rank = mine == null ? null : 1 + ratings.filter((r, i)=> r > mine || (r === mine && i < rs.pick - 1)).length;
  return {set: mu.id + '-' + rs.pick, label: rs.label, rank, of: list.length};
}
function skirmDrawFor(map, entry, node){
  const choice = skirmYou();
  if(skirmDraw && skirmDraw.key === node.key && skirmDraw.choice === choice) return skirmDraw;
  const pick = drawSkirmEnemy(map.id, entry); if(!pick) return null;
  skirmDraw = {key: node.key, choice, enemy: Object.assign({}, pick, {rank: skirmEnemyRank(entry.decks, pick.id), of: (entry.decks || []).length}), you: null};
  skirmDraw.you = skirmYouDraw(map, node, choice);
  return skirmDraw;
}
function refPlayActive(){ return !!adminModeEnabled && refPlayPrefs().on; }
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
function battleRecommendation(node){
  const defs = getCardDefs();
  const ids = Object.keys(node.deck||{});
  const cards = ids.map(id=>({id, n:node.deck[id], d:defs[id]})).filter(c=>c.d);
  const totalCopies = cards.reduce((s,c)=>s+c.n, 0) || 1;
  const has = key => cards.some(c=> c.d.effects && c.d.effects[key]);
  const tips = [];
  const swarmCopies = cards.filter(c=>(c.d.cost||0)===0).reduce((s,c)=>s+c.n,0);
  if(swarmCopies / totalCopies >= 0.5) tips.push('a fast, cheap swarm — a board-wide answer earns its keep more than one big hitter.');
  if(has('evasive')) tips.push('several of these dodge attacks outright — spread damage across the board rather than banking on a single strike landing.');
  if(has('shell') || has('rage')) tips.push('tanky front line — bring sustained or burst damage to actually break through it.');
  if(has('fork') || has('swipe') || has('sweep')) tips.push('hits more than one target at once — avoid clustering your own weak units together.');
  if(has('sap') || has('bounty')) tips.push('punishes a slow fight — look to close it out quickly.');
  const archCounts = {};
  cards.forEach(c=> archetypesOf(c.d).forEach(a=>{ archCounts[a] = (archCounts[a]||0)+c.n; }));
  const topArch = Object.entries(archCounts).sort((a,b)=>b[1]-a[1])[0];
  if(topArch && topArch[1]/totalCopies >= 0.5) tips.push(`heavily ${topArch[0]}-themed — a deck built to punish that archetype's usual tricks will overperform here.`);
  if(skirmishCastle(node).total>=80) tips.push('a high-HP bramble behind them — expect a long grind; gold/economy cards help you outlast it.');
  if(!tips.length) tips.push('a balanced mix — no single obvious lean to play around.');
  return tips.slice(0,2).join(' ');
}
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
function dungeonNextTicketMs(){ const d = new Date(); d.setHours(24, 0, 0, 0); return d.getTime() - Date.now(); }
function dungeonRunLost(mapId){
  const map = CONQUEST_MAPS.find(m=> m.id === mapId); if(!isDailyDungeonMap(map)) return 0;
  const best = dungeonBestFloor(mapId), s = loadDungeonTickets(); s.best = s.best || {}; s.best[mapId] = best; saveDungeonTickets(s);
  const p = loadConquestProgress(), ids = new Set(map.nodes.map(n=> conquestNodeId(map.id, n.key))), before = p.completed.length;
  p.completed = p.completed.filter(id=> !ids.has(id)); const wiped = before - p.completed.length;
  if(wiped) saveConquestProgress(p); return wiped;
}
function gdType(id){ return CoopM ? CoopM.typeOf(id || GD.typeId || 'hollow') : null; }
function gdNameOf(d){ return d ? (d.nameKey ? TX(d.nameKey) : (d.name || d.id || '?')) : '?'; }
function gdSeatName(i){ const r = GD.s && GD.s.room, x = r && r.seats[i]; if(!x) return TX('ui.ar3-seat-empty'); return x.cpu ? TX('ui.coop2-cpu-name') : (x.name || TX('ui.ar3-you')); }
function gdEnergyOk(){ if(currentEnergy() >= gdCost()) return true; showToast(TX('ui.ar3-no-energy', {n: gdCost()}), 'warn'); return false; }
function gdLocalTake(key){ try{ const o = gdLocalCodes(); o[key] = Date.now() + 30 * 60000; localStorage.setItem(GD_LOCAL_CODES_KEY, JSON.stringify(o)); }catch(e){} }
function gdSaveRun(m){
  const S = GD.s, T = S && S.T; if(!m || !m.coop || GD.kind !== 'solo' || !T || !S.startMsg || S.closed) return;
  if(m.over || m.resultDecided || T.over){ const sn = loadResumeSnapshot(); if(sn && sn.mode === 'coop') clearResumeSnapshot(); return; }
  try{ localStorage.setItem(RESUME_KEY, JSON.stringify({savedAt: Date.now(), matchUid: matchUidOf(m), mode: 'coop', players: {}, round: Math.max(1, T.round - (T.partStart || 1) + 1),
    gd: {typeId: T.typeId, code: GD.code, energyPaid: GD.energyPaid, start: S.startMsg, log: S.log}})); }catch(e){}
}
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
function gdNameOfPeer(id){ const r = GD.s && GD.s.room; const i = r ? r.seats.findIndex(x=> x && x.peerId === id) : -1; return i >= 0 ? gdSeatName(i) : 'Player'; }
function gdClaim(c){
  const m = matchState, S = GD.s; if(!m || !m.coop || !S || m.over || m.resolving) return;
  const r = S.claim(c); if(!r || !r.ok){ if(c.kind === 'pitch') denyShake(document.querySelector(`.card-tile[data-handuid="${c.uid}"]`) || document.getElementById('dropDiscard')); if(r && r.why === 'done' && c.kind === 'pass') return; if(c.kind === 'pitch' && r && r.why === 'pitched') return; battleToast(TX('ui.coop2-refused'), 'warn'); return; }
  fightSafe(renderHand, 'renderHand'); fightSafe(updateControlsDisabled); gdRenderCoopBar();
}
async function gdRoundOnPage(m){
  if(m._aiActedRound !== m.round){ m._aiActedRound = m.round; fightSafe(aiActNow, 'aiActNow'); }
  fightSafe(renderBoard, 'renderBoard'); fightSafe(renderHand, 'renderHand'); fightSafe(updateControlsDisabled); fightSafe(renderHUD, 'renderHUD');
  try{ await waitForBoardEntrances(1400); }catch(e){}
  try{ await replayAiArrivalEvents(m); }catch(e){}
  await sleep(180);
  await resolveRound();
  GD.turnAt = performance.now();
  gdRenderCoopBar();
  if(m.over || m.resultDecided){ const w = m.winner; return {over: true, winner: w, reason: m.endReason === 'raidTime' ? 'time' : w === 1 ? 'castle' : 'party'}; }
  return {over: null};
}
function gdKindLine(){ const k = GD.kind; return `<span class="gd-kind gd-kind-${k}">${escapeHtml(TX(k === 'live' ? 'ui.ar3-live-tag' : k === 'solo' ? 'ui.ar3-solo-tag' : 'ui.ar3-local-tag'))}</span>`; }
function gdFriendsHTML(){
  let list = []; try{ list = socialBuckets().friends; }catch(e){}
  if(!list.length) return `<p class="gd-note">✉️ ${escapeHtml(TX('ui.ar3-no-friends'))}</p>`;
  return `<div class="gd-friends"><b>✉️ ${escapeHtml(TX('ui.ar3-invite'))}</b>${list.slice(0, 12).map(f=> `<span class="gd-friend">${Social.online.has(f.other.id) ? '🟢' : '⚪'} ${escapeHtml(f.other.display_name || 'Player')} <button type="button" class="btn small" data-gd-act="invite" data-id="${escapeAttr(f.other.id)}" data-name="${escapeAttr(f.other.display_name || 'Player')}">${escapeHtml(TX('ui.ar3-invite-btn'))}</button></span>`).join('')}</div>`;
}
function gdFloorEndHTML(){
  const fe = GD.floorEnd || {}, S = GD.s, won = fe.result === 'won', p = fe.pay || {};
  const title = won ? TX('ui.dungeon1-run-cleared', {name: gdThemedName(GD.typeId)}) : fe.reason === 'time' ? TX('ui.ar3-floor-time') : TX('ui.ar3-floor-lost');
  const total = gdPartCount(GD.typeId), nextIdx = (fe.idx | 0) + 1, more = won && nextIdx < total;
  const rank = p.rank ? `<span class="rank-hex rw-mini gd-rank rank-${escapeAttr(p.rank)}" aria-label="${escapeAttr(TX('ui.coop2-rank-aria', {rank: p.rank}))}"><i></i><b>${escapeHtml(p.rank)}</b></span>` : '';
  const card = p.card ? `<p class="gd-note">🃏 ${escapeHtml(TX('ui.coop2-card-drop', {name: gdNameOf(gdDefOf(p.card))}))}</p>` : '';
  return gdHeadHTML(`👥 ${escapeHtml(gdThemedName(GD.typeId))}`, gdKindLine()) + `<div class="gd-panel ${won ? 'is-won' : 'is-lost'}" role="status"><h3>${won ? '🏆' : '🌊'} ${escapeHtml(title)} ${rank}</h3>
    <p class="gd-panel-sub">${escapeHtml(TX('ui.ar3-floor', {n: (fe.idx | 0) + 1, total}))} · ${escapeHtml(gdFloorName(fe.idx | 0))}</p>
    <p class="gd-note">${escapeHtml(TX('ui.coop2-dealt', {n: p.dealt || 0}))}</p>${dungeon1PayLineHTML(p)}
    ${p.gold || p.dust ? `<div class="gd-chest"><span>${escapeHtml(TX('ui.ar3-chest'))}</span><b>${CURRENCY_META.gold.glyph} ${p.gold}</b><b>${CURRENCY_META.dust.glyph} ${p.dust}</b></div>` : ''}${card}
    ${more ? (S.isHost ? `<button type="button" class="btn primary" data-gd-act="next">⬇️ ${escapeHtml(TX('ui.ar3-continue'))} · ${escapeHtml(gdFloorName(nextIdx))}</button>` : `<p class="gd-note">${escapeHtml(TX('ui.ar3-wait-host-next'))}</p>`) : ''}</div>`;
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
function placePlayFullHud(){
  const wrap = document.getElementById('appWrap'), view = document.getElementById('view-play'); if(!wrap || !view) return;
  wrap.classList.add('cq-hud');
  const tabs = view.querySelector('.play-subtabs-row .play-subtabs');
  wrap.classList.toggle('cq-no-tabs', !tabs || tabs.hidden);
  syncSubtabsFade(tabs);
  view.style.setProperty('--cq-top', '0px');
}
function cardRewardGotMap(){ try{ const o = JSON.parse(localStorage.getItem(CARD_REWARD_GOT_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } }
function rankEmblemHTML(rank, cls){ return rank ? `<span class="rank-hex rank-${escapeAttr(rank)} ${cls || ''}" role="img" aria-label="${escapeAttr(TX('ui.rw-needs-rank', {rank}))}"><i aria-hidden="true"></i><b aria-hidden="true">${escapeHtml(rank)}</b></span>` : ''; }
function swapMuchBetterOn(){ try{ return furthestMapReached() >= SWAP_MUCH_BETTER_FROM_MAP; }catch(e){ return false; } }
function swapClearlyBetter(d, o, opts){
  if(!d || !o || d.id === o.id || typeof d.attack !== 'number' || typeof o.attack !== 'number') return false;
  if(!(opts && opts.anyCost) && swapCostBracket(d) > swapCostBracket(o)) return false;
  if((+d.wait || 0) > (+o.wait || 0)) return false;
  const a = swapStrength(d), b = swapStrength(o); if(!(a > b)) return false;
  if(!(opts && opts.legacy) && swapMuchBetterOn()) return a - b >= Math.max(SWAP_MUCH_BETTER_MIN_GAIN, b * SWAP_MUCH_BETTER_MARGIN);
  return strictlyDominates(d, o) || a - b >= Math.max(1, b * SWAP_CLEAR_MARGIN);
}
function swapEligibleDef(d){ return !!(d && !d.token && !d.test && !d.hero && !d.isLeader && !isEggRewardCard(d)   && (!d.cardType || d.cardType === 'unit') && d.id !== 'wandering-traveller' && typeof d.attack === 'number' && (d.health || 0) > 0); }
function openMultiDeckSwap(item){
  const defs = getCardDefs();
  if(!swapTutorialDone()) return false;
  const first = !loadDialogueFlags()[MULTI_SWAP_FIRST_FLAG];
  if(!first && swapOffersShown() >= SWAP_OFFERS_MAX) return false;
  const pack = (item.multi || []).slice(), done = new Set(), outGone = new Set();
  const candsFor = inId=> multiSwapCandidates(inId, myDeckCounts, defs).filter(k=> !outGone.has(k)).slice(0, 3);
  const live = ()=>{ const out = [];
    pack.forEach((inId, i)=>{ if(done.has(i) || out.some(j=> pack[j] === inId)) return; const d = defs[inId];
      if(!d || ((d.cost||0) > 0 && !pitchingUnlocked())) return;
      if(deckCopyLimit(inId, defs) - (myDeckCounts[inId]||0) <= 0) return;
      if(!candsFor(inId).length) return; out.push(i); });
    return out.slice(0, 3); };
  let offer = live();
  if(!offer.length) return false;
  if(offer.length === 1){
    if(!dominatedDeckCard(pack[offer[0]])) return false;
    pendingDeckSwap = pendingDeckSwap || []; pendingDeckSwap.unshift({id: pack[offer[0]], natural:true}); return false; }
  if(first) setDialogueFlag(MULTI_SWAP_FIRST_FLAG, true); else noteSwapOfferShown();
  let inSel = offer[0], outList = candsFor(pack[inSel]), outSel = outList[0], swapped = [];
  const tile = id=> cardTileHTML(defs[id], {inPlay:true});
  const colHTML = side=>{ const list = side === 'out' ? outList : offer, sel = side === 'out' ? outSel : inSel, many = list.length > 1, idOf = x=> side === 'out' ? x : pack[x];
    return `<div class="ds2-col is-${side}" data-col="${side}"><div class="ds2-col-h">${escapeHtml(TX(side === 'out' ? 'ui.ui4-swap-your-deck' : 'ui.ui4-swap-from-pack'))}</div>
      <div class="ds2-pick">${many ? `<button type="button" class="ds2-nav" data-nav="${side}" data-dir="-1" aria-label="${escapeAttr(TX(side === 'out' ? 'ui.ui4-swap-prev' : 'ui.fx4-swap-prev-pack'))}">‹</button>` : ''}<div class="ds2-${side === 'out' ? 'old' : 'new'}">${tile(idOf(sel))}</div>${many ? `<button type="button" class="ds2-nav" data-nav="${side}" data-dir="1" aria-label="${escapeAttr(TX(side === 'out' ? 'ui.ui4-swap-next' : 'ui.fx4-swap-next-pack'))}">›</button>` : ''}</div>
      ${many ? `<div class="ds2-thumbs">${list.map((x, i)=> `<button type="button" class="ds2-thumb ${x === sel ? 'is-on' : ''}" data-pick="${side}" data-id="${escapeAttr(String(x))}" aria-label="${escapeAttr(defs[idOf(x)].name)}" aria-pressed="${x === sel}">${tile(idOf(x))}${''  }</button>`).join('')}</div>` : ''}</div>`; };
  const sayHTML = ()=>{ const dIn = defs[pack[inSel]], dOut = defs[outSel];
    return `<b>${escapeHtml(TX(swapped.length ? 'ui.fx4-swap-say-again' : 'ui.fx4-swap-say', {n: offer.length}))}</b><br><span>${escapeHtml(TX('ui.fx4-swap-q', {out: dOut.name, in: dIn.name}))} ⚔${dOut.attack||0} ❤${dOut.health||0} → ⚔${dIn.attack||0} ❤${dIn.health||0}</span>`; };
  const actionsHTML = again=> again
    ? `<button type="button" class="btn ghost small" id="dsKeep">${escapeHtml(TX('ui.fx4-swap-done'))}</button><button type="button" class="btn primary big ds4-again" id="dsAgain">🔁 ${escapeHtml(TX('ui.fx4-swap-again'))}</button>`
    : `<button type="button" class="btn ghost small" id="dsKeep">${escapeHtml(TX(swapped.length ? 'ui.fx4-swap-done' : 'ui.ui4-swap-keep'))}</button><button type="button" class="btn primary big" id="dsSwap">🔁 ${escapeHtml(TX('ui.ui4-swap-tick'))}</button>`;
  const ov = document.createElement('div'); ov.id = 'deckSwapOverlay'; ov.className = 'ds2-overlay is-multi';
  let busy = false;
  const draw = again=>{
    ov.innerHTML = `<div class="ds2 ds4" role="dialog" aria-modal="true" aria-label="${escapeAttr(TX('ui.ui4-swap-title'))}">
      <div class="ds2-stage">${colHTML('out')}<span class="ds2-arrows" aria-hidden="true">⇄</span>${colHTML('in')}</div>
      <p class="ds2-say">${sayHTML()}</p>
      <div class="ds2-actions">${actionsHTML(false)}</div></div>`;
    if(again) ov.querySelector('.ds2').style.animation = 'none';
    wire(); };
  const redrawCol = side=>{ const col = ov.querySelector(`[data-col="${side}"]`); if(!col) return; col.outerHTML = colHTML(side); const say = ov.querySelector('.ds2-say'); if(say) say.innerHTML = sayHTML();
    const nc = ov.querySelector(`[data-col="${side}"] .ds2-${side === 'out' ? 'old' : 'new'}`); if(nc && hasGsap() && !reducedMotion()) gsap.fromTo(nc, {scale:.9, opacity:.4}, {scale:1, opacity:1, duration:.25, ease:'back.out(2)'}); };
  const choose = (side, x)=>{ if(busy) return;
    if(side === 'out'){ if(!outList.includes(x) || x === outSel) return; outSel = x; redrawCol('out'); }
    else { x = +x; if(!offer.includes(x) || x === inSel) return; inSel = x; outList = candsFor(pack[inSel]); if(!outList.includes(outSel)) outSel = outList[0]; redrawCol('in'); redrawCol('out'); }
    try{ SoundKit.quick && SoundKit.quick(); }catch(e){} };
  const close = ()=>{ ov.classList.add('is-out'); setTimeout(()=>{ ov.remove(); setTimeout(maybeOfferDeckSwap, 300); }, reducedMotion() ? 60 : 240); };
  const finish = ()=>{ try{ if(swapped.length > 1) showToast(TX('toast.ui4-swapped-n', {n: swapped.length}), 'ok'); else if(swapped.length === 1) showToast(TX('toast.is-in-your-deck-in-place', {name: defs[swapped[0].in].name, name2: defs[swapped[0].out].name}), 'ok'); }catch(e){} close(); };
  const doSwap = ()=>{ if(busy) return; const tIn = pack[inSel], tOut = outSel;
    if(!(myDeckCounts[tOut] > 0) || !swapOutAllowed(tOut, tIn)) return; busy = true;
    myDeckCounts[tOut] -= 1; if(myDeckCounts[tOut] <= 0) delete myDeckCounts[tOut]; myDeckCounts[tIn] = (myDeckCounts[tIn]||0) + 1; saveMyDeck(); pl1NoteSwappedOut(tOut);
    done.add(inSel); outGone.add(tOut); swapped.push({in: tIn, out: tOut});
    try{ SoundKit.draw && SoundKit.draw(); }catch(e){}
    ov.querySelector('.ds2-stage').classList.add('is-swapped'); ds2CrossSwap(ov);
    { const say = ov.querySelector('.ds2-say'); if(say) say.innerHTML = '<b class="ds2-nice">' + escapeHtml(TX('ui.ui4-swap-nice')) + '</b>'; }
    ov.querySelectorAll('.ds2-actions .btn').forEach(b=> b.disabled = true);
    const rm = reducedMotion(); offer = live();
    if(!offer.length){ setTimeout(()=> ov.classList.add('is-happy'), rm ? 0 : 420); setTimeout(finish, rm ? 200 : 1000); return; }
    setTimeout(()=>{ if(!ov.isConnected) return; const a = ov.querySelector('.ds2-actions'); if(!a) return; a.innerHTML = actionsHTML(true); a.classList.add('is-again'); busy = false; wire();
      try{ ov.querySelector('#dsAgain').focus(); }catch(e){} }, MULTI_SWAP_AGAIN_MS);
  };
  const again = ()=>{ if(busy) return; inSel = offer[0]; outList = candsFor(pack[inSel]); outSel = outList[0]; if(!outSel){ finish(); return; } draw(true);
    const st = ov.querySelector('.ds2-stage'); if(st && hasGsap() && !reducedMotion()) gsap.fromTo(st, {x:24, opacity:.3}, {x:0, opacity:1, duration:.3, ease:'power2.out', clearProps:'transform,opacity'});
    try{ SoundKit.quick && SoundKit.quick(); }catch(e){} setTimeout(()=>{ try{ ov.querySelector('#dsSwap').focus(); }catch(e){} }, 60); };
  const wire = ()=>{ const k = ov.querySelector('#dsKeep'); if(k) k.onclick = ()=>{ if(!swapped.length){ try{ localStorage.setItem(SWAP_DECLINES_KEY, String((+localStorage.getItem(SWAP_DECLINES_KEY) || 0) + 1)); }catch(e){} } if(swapped.length) finish(); else close(); };
    const sw = ov.querySelector('#dsSwap'); if(sw) sw.onclick = doSwap;
    const ag = ov.querySelector('#dsAgain'); if(ag) ag.onclick = again; };
  ov.addEventListener('click', e=>{ const nv = e.target.closest('[data-nav]'); if(nv){ const side = nv.dataset.nav, list = side === 'out' ? outList : offer, cur = side === 'out' ? outSel : inSel; choose(side, list[(list.indexOf(cur) + (+nv.dataset.dir) + list.length) % list.length]); return; }
    const pk = e.target.closest('[data-pick]'); if(pk) choose(pk.dataset.pick, pk.dataset.id); });
  ov.addEventListener('keydown', e=>{ if(e.key === 'Escape'){ e.stopPropagation(); const k = ov.querySelector('#dsKeep'); if(k && !k.disabled) k.click(); } });
  document.body.appendChild(ov); draw(false);
  setTimeout(()=>{ try{ ov.querySelector('#dsSwap').focus(); }catch(e){} }, 60);
  return true;
}
function pl1NoteSwappedOut(id){ try{ const s0 = pl1SwappedOut(); s0.add(id); localStorage.setItem(PL1_SWAPPED_OUT_KEY, JSON.stringify([...s0].slice(-200))); }catch(e){} }
function openMapSheet(map, node, body){
  const key = node.key; let fought = false, details = false;
  const sh = bwSheet({title: map.name || '', body: fightSheetHTML(map, node, {id: 'mapSheetFight'}), actions: [{label: _t('Details'), ghost: true, keepOpen: false, onClick: ()=>{ details = true; }}],
    onClose: ()=>{ if(fought || matchState) return; if(details){ conquestDetailsKey = key; } else if(conquestSelectedNodeKey === key) conquestSelectedNodeKey = null; if(currentTab === 'play') try{ renderConquestSubTab(body); }catch(e){} }});
  const fb = sh.el.querySelector('#mapSheetFight'); if(fb) fb.addEventListener('click', ()=>{ fought = true; sh.close(); startConquestMatch(map.id, key, {stage: true}); });
  storyBossPrefetch(map.id, node);
}
function raidBossIconHTML(b, fallback){ const art = raidBossArt(b); return art ? `<img class="raid-boss-art" src="${escapeAttr(art)}" alt="">` : ((b && b.icon) || fallback || '🐲'); }
function saveRaidAttempts(list){ try{ localStorage.setItem(RAID_ATTEMPTS_KEY, JSON.stringify(list)); }catch(e){} }
function raidSpanText(ms){ ms = Math.max(0, ms); const d = Math.floor(ms / 86400000), h = Math.floor(ms % 86400000 / 3600000), mi = Math.floor(ms % 3600000 / 60000);
  return d ? `${d}d ${h}h` : h ? `${h}h ${mi}m` : `${Math.max(1, mi)}m`; }
async function liveRaidInstance(def, cycle, join){
  if(typeof sbClient === 'undefined' || !sbClient || !cloudUserId) return false;
  const key = def.id + ':' + cycle + (join ? ':join' : ':read'); if(raidInstanceAsked[key]) return false; raidInstanceAsked[key] = true;
  try{ let n = 0;
    if(join){ const { data, error } = await sbClient.rpc('join_raid_instance', {p_raid_id: def.id, p_cycle: cycle}); if(error) return false; n = Number(data) || 0; }
    else { const { data, error } = await sbClient.from('raid_instance_members').select('instance').eq('raid_id', def.id).eq('cycle', cycle).eq('owner_id', cloudUserId).limit(1);
      if(error || !data || !data.length) return false; n = Number(data[0].instance) || 0; }
    if(n >= 1 && n !== myRaidInstance(def, cycle)){ setMyRaidInstance(def, cycle, n); return true; }
  }catch(e){}
  return false;
}
function raidAutoDone(){ try{ return JSON.parse(localStorage.getItem(RAID_AUTO_KEY) || '{}') || {}; }catch(e){ return {}; } }
function payRaidAttempt(def, partId, st){
  const c = RaidM.attemptCost(def, partId, st && st.stage);
  if(c.tickets && currentRaidPoints() < c.tickets){ showToast(raidNoTicketsText(), 'error'); return null; }
  if(!spendEnergy(c.energy)){ energyShortToast(c.energy); return null; }
  if(c.tickets) spendRaidPoint(c.tickets);
  try{ liveRaidInstance(def, st ? st.cycle : RaidM.cycleOf(Date.now()), true).catch(()=>{}); }catch(e){}
  return c;
}
async function checkWorldEvents(){
  try{ if(typeof sbClient === 'undefined' || !sbClient) return;
    let last = 0; try{ last = Number(localStorage.getItem(WORLD_EVENTS_SEEN_KEY)) || 0; }catch(e){}
    let q = sbClient.from('world_events').select('id,kind,title,body,created_at,expires_at').order('id', {ascending:true}).limit(10);
    q = last ? q.gt('id', last) : q.gt('created_at', new Date(Math.floor((Date.now() - 24*3600*1000) / 3600e3) * 3600e3).toISOString());
    const { data, error } = await q; if(error || !data) return;
    let delay = 0;
    data.forEach(ev=>{ last = Math.max(last, ev.id);
      if(ev.expires_at && Date.parse(ev.expires_at) < Date.now()) return;
      const ico = ev.kind === 'gm' ? '📣' : '🌍', txt = `${ico} ${ev.title}${ev.body ? ' ' + ev.body : ''}`;
      setTimeout(()=>{ try{ showToast(txt, 'ok'); }catch(e){} }, delay); delay += 3200; });
    try{ localStorage.setItem(WORLD_EVENTS_SEEN_KEY, String(last)); }catch(e){}
  }catch(e){}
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
function claimRaidReward(def, claim){
  if(!claim || !claim.reward) return null;
  try{ if((JSON.parse(localStorage.getItem(RAID_CLAIMS_KEY) || '{}') || {})[claim.key]) return null; }catch(e){}
  const rw = claim.reward, kill = rw.kind === 'kill';
  const all0 = Object.assign({}, rw.base);
  Object.entries(rw.extra||{}).forEach(([k,v])=>{ if(typeof v==='number') all0[k] = (all0[k]||0) + v; });
  const all = econPayAll('raids', all0);
  Object.entries(all).forEach(([k,v])=>{ if(v>0 && CURRENCY_META[k]) grantCurrency(k, v); });
  const screen = raidClaimScreenReady();
  const rwc = rw.cards != null ? rw : Object.assign({}, rw, {cards: kill ? 1 + (/top1$|top10$/.test(rw.tier || '') ? 1 : 0) : 0});
  const cardsGot = grantRaidRewardCards(def, rwc);
  { const t = rw.extra && rw.extra.title, it = t && COS.items().find(x=> x.category === 'title' && x.name === t); if(it) COS.grant(it.id, 'raid', def.id); }
  const shardsGot = grantRaidShards(def.id, rw.shards || 0);
  if(!screen && cardsGot.length){ const defs = getCardDefs(); setTimeout(()=>{ try{ showToast(TX('toast.rc-reward-cards', {v1: cardsGot.map(c=> (defs[c.id] || {}).name || c.id).join(', ')}), 'ok'); }catch(e){} }, 1200); }
  let claimed = {}; try{ claimed = JSON.parse(localStorage.getItem(RAID_CLAIMS_KEY)||'{}') || {}; }catch(e){}
  claimed[claim.key] = Date.now(); try{ localStorage.setItem(RAID_CLAIMS_KEY, JSON.stringify(claimed)); }catch(e){}
  const autoNew = kill && markRaidCompleted(def);
  if(autoNew) setTimeout(()=>{ try{ showToast(TX('toast.raid-auto-unlocked', {name: def.name || ''}), 'ok'); }catch(e){} }, screen ? 600 : 2800);
  const xp = rw.xp != null ? Math.max(0, Math.round(rw.xp)) : (kill ? 500 : 150);
  const spec = raidClaimScreenSpec(def, claim, all, cardsGot, xp, shardsGot);
  const tRank = RaidM.raidTotalRank ? RaidM.raidTotalRank(claim.mine || 0) : null;
  const tGrant = kill && tRank && RaidM.raidTotalRankAtLeast(tRank, RaidM.RAID_TICKET_GRANT_RANK) ? (RaidM.RAID_TICKET_GRANT || 1) : 0;
  if(tGrant){ addRaidBonusTickets(tGrant); spec.rewards.push({kind:'item', id:'raidBonusTicket', icon: raidBonusTicketIcon(), amount:'+' + tGrant, label: raidBonusTicketName(), weight:4});
    if(!screen) setTimeout(()=>{ try{ showToast(TX('toast.tu2-bonus-ticket-granted'), 'ok'); }catch(e){} }, 2000); }
  if(xpBarReady()){ const x0 = loadXp().xp; spec.xp = xpBarSpec(x0, x0 + xp); }
  if(screen) showRaidClaimScreen(spec);
  awardXp(xp, 'raid reward');
  if(!screen) showToast(`🐙 ${claim.reward.kind==='kill' ? TX('toast.raid-felled') : TX('toast.raid-compensation')}: ${Object.entries(all).map(([k,v])=> `+${v} ${(CURRENCY_META[k]||{label:k}).label}`).join(', ')}${shardsGot ? ', ' + TX('ui.rc-shards-plus', {n: shardsGot, icon: raidShardIcon(def), name: raidShardName(def)}) : ''  }${claim.reward.extra && claim.reward.extra.title ? ` · title “${claim.reward.extra.title}”` : ''}`, 'ok');
  return spec;
}
function openRaidRewardCard(id){
  if(!id || !getCardDefs()[id]) return;
  try{ openCardDetail(id); }catch(e){ return; }
  const ov = document.getElementById('cardDetailOverlay'); if(!ov || ov.hidden || !document.querySelector('.fxf-rcs')) return;
  ov.classList.add('rw3-over');
  const mo = new MutationObserver(()=>{ if(ov.hidden){ ov.classList.remove('rw3-over'); mo.disconnect(); } }); mo.observe(ov, {attributes:true, attributeFilter:['hidden']});
}
function raidTicketChipHTML(tickets, nextMs){
  return `<span class="r3-chip r3-tickets${tickets <= 0 ? ' is-empty' : ''}${tickets > RAID_POINTS_MAX ? ' is-over'   : ''}" title="${escapeAttr(TX('ui.raid-tickets-tip', {cap: RAID_POINTS_MAX}))}"><small>${escapeHtml(TX('ui.raid-tickets'))}</small><b>${tickets}/${RAID_POINTS_MAX} 🎫</b>${nextMs != null ? `<small class="r3-next">${escapeHtml(TX('ui.raid-ticket-next', {span: raidSpanText(nextMs)}))}</small>` : ''}</span>`;
}
function raidClaimRowHTML(c, i, raidId){
  const kill = c.reward.kind === 'kill';
  return `<div class="r2-claim">🎁 ${escapeHtml(kill ? TX('ui.raid-claim-kill') : TX('ui.raid-claim-held'))}${c.reward.strong ? ` <span class="r2-strong">${escapeHtml(TX(c.reward.leading ? 'ui.raid-leading' : 'ui.raid-strong'))}</span>` : ''}${c.rank ? ' ' + raidRankBadgeHTML(c.rank.rank, c.rank.won) : ''}${raidTotalRankBadgeHTML(c.mine) ? ' ' + raidTotalRankBadgeHTML(c.mine) : ''  } <button type="button" class="btn small primary" data-raid-claim="${i}"${raidId ? ` data-raid-id="${escapeAttr(raidId)}"` : ''}>${escapeHtml(TX('ui.raid-claim'))}</button></div>`;
}
function raidPanelHTML(){
  if(!RaidM) return '';
  const def = activeRaidDef(); if(!def) return '';
  const st = currentRaidStateFor(def);
  Promise.all([liveRefreshRaidParts(def.id, st.cycle), raidLastCycle(def, st.cycle)]).then(x=> x.some(Boolean)).then(ch=>{ if(ch && playSubTab==='raid' && !matchState && document.querySelector('.raid2-panel')) renderRaidSubTab(document.getElementById('playSubBody')); });
  try{ ensureGuildSkillsForRaid().then(ch=>{ if(ch && playSubTab==='raid' && !matchState && document.querySelector('.raid2-panel')) renderRaidSubTab(document.getElementById('playSubBody')); }).catch(()=>{}); }catch(e){}
  const daysLeft = Math.max(1, Math.ceil(((st.cycle+1)*RaidM.CYCLE_MS - Date.now()) / (24*3600*1000)));
  const me = myGhostOwnerId(), mine = st.contributors[me] || 0, tier = RaidM.contributionTier(st, me);
  const tierLabel = {top1:TX('ui.i2-top-n', {n: 1}), top10:TX('ui.i2-top-n', {n: 10}), top50:TX('ui.i2-top-n', {n: 50}), participant:'Participant'}[tier] || '';
  const myTries = currentRaidAttempts(def, st.cycle).filter(a=> a.owner === me).length;
  const claims = raidClaimsFor(def);
  const tickets = currentRaidPoints(), tkNext = msUntilNextRaidPointTick(), part = RaidM.participationOf(def, st, me), pr = part.rules;
  const costOf = id=> RaidM.attemptCost(def, id, st.stage), tkCost = costOf((st.parts[0] || {}).id).tickets;
  const noTickets = tkCost > 0 && tickets < tkCost;
  const cost = def.cost || {}, sc = def.scoring || {}, rw = def.rewards || {}, G = CURRENCY_META.gold.glyph;
  const pct = st.total ? Math.ceil(st.remaining / st.total * 100) : 0, ground = raidGroundOf({raidDef: def});
  const kill = Object.entries(rw.kill || {}).filter(([k, v])=> typeof v === 'number' && v > 0).map(([k, v])=> `${v} ${(CURRENCY_META[k] || {}).glyph || k}`).join(' ');
  const tierTxt = t=> Object.entries((rw.tiers || {})[t] || {}).map(([k, v])=> k === 'title' ? `title “${escapeHtml(v)}”` : `+${v} ${(CURRENCY_META[k] || {}).glyph || k}`).join(' ');
  const rcCards = Math.max(0, Math.round(rw.cards != null ? Number(rw.cards) : 1)), rcShards = rw.shards != null ? Math.max(0, Math.round(Number(rw.shards) || 0)) : ((RaidM.RAID_REWARD_TABLE || {}).participant || {}).shards || 0;
  const gated = st.parts.filter(ps=> (ps.def.lockedUntil || []).length), free = st.parts.filter(ps=> !(ps.def.lockedUntil || []).length);
  const shown = gated.length && free.length && free.every(ps=> ps.defeated) ? gated : free.length ? free : st.parts;
  const myRaidRank = RaidM.raidTotalRank ? RaidM.raidTotalRank(Math.max(0, Math.round(Number(mine) || 0))) : null, nx = RaidM.raidTotalRankNext ? RaidM.raidTotalRankNext(mine) : null;
  const raidRankNext = nx ? TX('ui.raid-total-rank-next', {n: Math.round(nx.need).toLocaleString(raidLocale()), nextRank: nx.rank}) : TX('ui.raid-total-rank-top');
  const rwTypes = (()=>{ const out = [], seen = new Set(), add = (k, icon, name)=>{ if(!seen.has(k)){ seen.add(k); out.push({icon, name}); } };
    [rw.kill || {}, ...Object.values(rw.tiers || {})].forEach(o=> Object.entries(o).forEach(([k, v])=>{ if(typeof v === 'number' && v > 0 && CURRENCY_META[k]) add(k, CURRENCY_META[k].glyph, CURRENCY_META[k].label); }));
    if(rcCards > 0 || raidCardIds(def).length) add('cards', '🃏', TX('ui.raid2-rw-cards'));
    if(rcShards > 0) add('shards', raidShardIcon(def), raidShardName(def));
    return out; })();
  const allyNames = (def.allyDecks || []).map(a=> a.name).filter(Boolean);
  return `<div class="panel raid2-panel raid3 map-theme-${escapeAttr(ground)}">
    <button type="button" class="btn small ghost r3-back" data-raid-hub>${escapeHtml(TX('ui.raid-all-raids'))}</button>
    <div class="r3-hero">
      <div class="r3-boss-card" aria-hidden="true">${raidBossIconHTML(def, '🐙')}<span class="r3-boss-glow"></span></div>
      <div class="r3-boss-info">
        <h2>${escapeHtml(def.name)} ${st.stage ? `<span class="r2-stage" title="${escapeAttr(raidStageText(st.stage) || st.stage.name)}">${escapeHtml(st.stage.name)}</span>` : ''}</h2>
        <div class="r3-hp-row">
          <div class="r2-total"><div class="raid-boss-hp-bar r3-hp"><div class="raid-boss-hp-bar-fill" style="width:${Math.round(st.fraction*100)}%"></div></div>
            <span class="r2-total-line"><span>🐙 <b>${Math.ceil(st.remaining).toLocaleString(raidLocale())}</b> / ${st.total.toLocaleString(raidLocale())}</span>${st.defeated ? raidRespawnHTML(def, st)   : `<span class="r2-days">⏳ ${daysLeft}d</span>`}</span></div>
          <div class="r3-mine" role="group" title="${escapeAttr(TX('ui.raid-total-rank-tip', {n: Math.round(mine).toLocaleString(raidLocale()), next: raidRankNext}))}">${myRaidRank ? `<span class="rank-hex rank-${escapeAttr(myRaidRank)}" aria-label="${escapeAttr(TX('ui.raid-total-rank', {raidRank: myRaidRank}))}"><i></i><b>${escapeHtml(myRaidRank)}</b></span>` : ''}<span class="r3-mine-dmg"><b>${Math.round(mine).toLocaleString(raidLocale())}</b><small>${escapeHtml(TX('ui.raid2-damage'))}</small></span></div>
          ${raidTicketChipHTML(tickets, tkNext)}
        </div>
      </div>
      ${adminModeEnabled ? `<div class="r3-admin"><button type="button" class="btn small" id="raidEditBtn">✏️ Edit raid</button><button type="button" class="btn small" data-raid-admin-dmg="0.1" title="Admin: take 10% of the boss's total Health off its open parts">💥 Deal 10%</button><button type="button" class="btn small" data-raid-admin-dmg="0.5" title="Admin: take 50% of the boss's total Health off its open parts">💥 Deal 50%</button><button type="button" class="btn small" data-raid-restart title="${escapeAttr(TX('ui.raid-restart-tip'))}">${escapeHtml(TX('ui.raid-restart'))}</button></div>` : ''}
    </div>
    ${claims.map((c,i)=> raidClaimRowHTML(c, i)).join('')}
    <div class="r3-me" role="group">
      ${st.instance > 1 ? `<span class="r3-chip r3-inst" title="${escapeAttr(TX('ui.raid-instance-tip'))}"><small>${escapeHtml(TX('ui.raid-instance-label'))}</small><b>${st.instance}</b></span>` : ''}
      ${raidAutoOpen(def) ? `<span class="r3-chip r3-auto"><small>🤖</small><b>${escapeHtml(TX('ui.raid-auto-open'))}</b></span>` : ''}
      ${(()=>{   let t = ''; try{ t = guildRaidBonusText(); }catch(e){} return t ? `<span class="r3-chip gsk-raid" title="${escapeAttr(t)}"><small>🌳</small><b>${escapeHtml(t)}</b></span>` : ''; })()}
    </div>
    ${(()=>{ const cap = raidLeaderCapOf(def); if(!cap) return ''; 
      const lid = matchLeaderId(), lc = raidLeaderCapCheck(def, lid); if(lc.ok) return '';
      return `<p class="r3-hint r3-leader-cap is-over"><b>${escapeHtml(lc.text)}</b> <button type="button" class="btn small" data-raid-leader>${TX('ui.raid-change-leader')}</button></p>`; })()}
    ${noTickets ? `<p class="r3-hint r3-no-tickets" role="status">${escapeHtml(raidNoTicketsText())} ${raidTicketUseBtnHTML()  }</p>` : ''}
    <h3 class="r3-h">${escapeHtml(TX('ui.raid2-pick'))}</h3>
    <div class="r2-parts${shown.length === 1 ? ' is-one' : ''}">${shown.map(ps=>{ const p = ps.def;
      const waits = (p.lockedUntil||[]).map(id=> (def.parts.find(x=> x.id===id)||{}).name || id).join(', ');
      return `<div class="r2-part ${ps.locked?'is-locked':''} ${ps.defeated?'is-down':''}">
        <div class="r2-part-head"><span class="r2-part-ico">${p.icon||'🎯'}</span><b>${escapeHtml(p.name)}</b><span class="r2-part-num">${ps.total ? Math.ceil(ps.remaining / ps.total * 100) : 0}%</span></div>
        ${raidBarsHTML(ps, {simple: true})}
        <div class="r2-part-foot">${ps.defeated ? '💀' : ps.locked ? `🔒 ${escapeHtml(waits)}` : `<button type="button" class="btn small primary${noTickets ? ' is-blocked' : ''}" data-raid-part="${escapeAttr(p.id)}"${noTickets ? ` aria-disabled="true" title="${escapeAttr(raidNoTicketsText())}"` : ''}>⚔️ ${escapeHtml(TX('ui.raid2-fight'))} (${costOf(p.id).tickets}🎫 ${costOf(p.id).energy}⚡)</button>`}</div>
      </div>`; }).join('')}</div>
    <div class="r3-info">
      <section class="r3-field"><h3>${ground === 'mabyss' ? 'Down in the deep' : 'The field'}</h3>
        <div class="ar2-fields r3-fields">${raidFieldCardsHTML(RaidM.fieldRulesFor ? RaidM.fieldRulesFor(def, null, RaidM.stageRules(st.stage, raidStageOpts())) : raidFieldRulesOf(def, null))}</div></section>
      <section class="r3-rewards"><h3>${escapeHtml(TX('ui.raid2-rewards'))}</h3>
        <ul class="r3-rw-types">${rwTypes.map(t=> `<li>${t.icon}<span>${escapeHtml(t.name)}</span></li>`).join('')}</ul></section>
    </div>
  </div>`;
}
function trenchAttackText(a){
  return a.pattern==='column' ? `${escapeHtml(a.name||'Column attack')}: ${a.trenchDmg != null ? a.trenchDmg : (a.dmg||0)  } to a whole column every ${a.every} turn${a.every===1?'':'s'} (telegraphed)`
       : a.pattern==='frontRow' ? `${escapeHtml(a.name||'Sweep')}: ${a.dmg} to every card in the front row every ${a.every} turn${a.every===1?'':'s'}` : escapeHtml(a.name||a.id);
}
function openTrenchMatch(def, partId, part, cfg, T, rowsInfo, myRow, cycle){
  let overlay = document.getElementById('trenchOverlay');
  if(!overlay){ overlay = document.createElement('div'); overlay.id = 'trenchOverlay'; overlay.className = 'modal-overlay'; document.body.appendChild(overlay); }
  const defs = T.defs;
  let selected = null, busy = false, settled = null, anim = null;
  const settle = ()=>{ if(settled) return settled; const r = T.result(); settled = Object.assign({res: r}, recordRaidAttempt(def, partId, cycle, r.dealt, r.overwhelmed)); return settled; };
  const close = ()=>{ if(anim) clearTimeout(anim); overlay.hidden = true; overlay.innerHTML = ''; if(currentTab==='play' && playSubTab==='raid' && !matchState) renderRaidSubTab(document.getElementById('playSubBody')); };
  const colsFor = v=>{ let lo = -2, hi = 2; [v.boss].concat(v.rows).forEach(l=> l.forEach(c=>{ lo = Math.min(lo, c.slot); hi = Math.max(hi, c.slot); })); T.myLegalSlots().concat(v.telegraphCols||[]).forEach(x=>{ lo = Math.min(lo, x); hi = Math.max(hi, x); }); lo = Math.max(lo, -5); hi = Math.min(hi, 5); const out = []; for(let x=lo; x<=hi; x++) out.push(x); return out; };
  const noteText = n=> n.kind==='smack' ? (n.row<0 ? `💥 ${escapeHtml(n.attack)} hits the wall for ${n.dmg}` : `💥 ${escapeHtml(n.attack)} hits ${escapeHtml((defs[n.defId]||{}).name||'')} (${TrenchM.ROW_NAMES[n.row].toLowerCase()}) for ${n.dmg}`)
    : n.kind==='sweep' ? `🌊 ${escapeHtml(n.attack)} hits ${escapeHtml((defs[n.defId]||{}).name||'')} for ${n.dmg}`
    : n.kind==='roll' ? `↘ A blow rolls through to the ${TrenchM.ROW_NAMES[n.row].toLowerCase()} row (${n.dmg})` : '';
  const render = (v, opts)=>{
    opts = opts || {};
    const cols = colsFor(v);
    const danger = new Set(v.telegraphCols||[]);
    const legal = (!opts.anim && selected!=null && !v.played) ? new Set(T.myLegalSlots()) : new Set();
    const roundNote = v.notes.find(n=> n.kind==='round');
    const rowHTML = (list, i)=> `<div class="tr-row" style="grid-template-columns:repeat(${cols.length}, minmax(0,1fr))">${cols.map(x=>{
      const c = list.find(k=> k.slot===x);
      const cls = ['tr-cell', (danger.has(x) || (v.frontRowHit && i===0)) ? 'is-danger' : '', (i===myRow && legal.has(x) && !c) ? 'is-legal' : ''].join(' ');
      return `<div class="${cls}" ${i===myRow && legal.has(x) && !c ? `data-slot="${x}" role="button" tabindex="0" aria-label="Play here"` : ''}>${c ? trenchTileHTML(c, defs) : ''}</div>`; }).join('')}</div>`;
    const hand = v.hand.map(h=>{ const d = defs[h.defId]; const ok = !opts.anim && !v.played && T.canPlayMine(h.uid);
      return `<button type="button" class="tm-hand-card ${ok?'playable':'unplayable'} ${selected===h.uid?'is-selected':''}" data-hand="${h.uid}" aria-label="${escapeAttr(d.name)}">${cardTileHTML(d, {inPlay:true})}</button>`; }).join('');
    const finished = T.over && !opts.anim;
    const r = finished ? settle() : null;
    overlay.innerHTML = `<div class="modal trench-replay trench-match" role="dialog" aria-label="Trench fight">
      <div class="modal-head-row"><h2>${escapeHtml(part.icon||'')} ${escapeHtml(part.name)} <span class="tr-round">${escapeHtml(TX('ui.u3-turn', {n: Math.min(v.round, cfg.rounds)}))}</span></h2>
        <button class="${finished ? 'modal-close-btn' : 'btn small tr-leave-btn'}" id="trClose" aria-label="${finished ? 'Close' : 'Leave the fight'}">${finished ? '✕' : '🚪 Leave'}</button></div>
      <div class="tr-bars">
        <div class="tr-bar"><span>🏰 ${escapeHtml(part.name)}</span><div class="tr-meter boss"><span style="width:${Math.round(v.castle.hp/v.castle.max*100)}%"></span></div><b>${v.castle.hp}/${v.castle.max}</b></div>
        <div class="tr-bar"><span>🧱 Trench wall</span><div class="tr-meter wall"><span style="width:${Math.round(v.wall.hp/v.wall.max*100)}%"></span></div><b>${v.wall.hp}/${v.wall.max}</b></div>
      </div>
      <div class="tr-board">
        <div class="tr-row-wrap is-boss-wrap ${danger.size ? 'is-charging' : ''}">${rowHTML(v.boss, -1).replace(/is-danger/g,'is-aim')}</div>
        ${v.rows.map((list, i)=> `<div class="tr-row-wrap ${i===myRow?'is-mine':''}"><span class="tr-row-label">${TrenchM.ROW_NAMES[i]} · ${i===myRow ? 'You' : escapeHtml(rowsInfo[i].name)}</span>${rowHTML(list, i)}</div>`).join('')}
      </div>
      <div class="tr-notes">${(danger.size || v.frontRowHit) && !opts.anim ? `<div class="tr-warn">⚠️ ${v.frontRowHit ? 'A sweep hits the front row' : 'The red column gets smacked'} this turn</div>` : ''}${v.notes.map(noteText).filter(Boolean).slice(0,4).map(t=> `<div>${t}</div>`).join('')}${roundNote && (roundNote.castleDmg || roundNote.wallDmg) ? `<div class="tr-sum">Bramble −${roundNote.castleDmg} · Wall −${roundNote.wallDmg}</div>` : ''}</div>
      ${finished ? `<div class="tr-result ${r.res.overwhelmed?'is-win':''}">
          <h3>${r.res.overwhelmed ? '🏆 Overwhelmed!' : r.res.wallBroken ? '🧱 The wall broke' : '⏳ The boss sinks back'}</h3>
          <p>Bramble damage <b>${r.res.castleDealt}</b>${r.res.entityDealt ? ` · stump damage <b>${r.res.entityDealt}</b>` : ''} → <b>${r.contribution.toLocaleString(raidLocale())}</b> raid damage${r.gold||r.dust ? ` · +${r.gold} gold${r.dust ? `, +${r.dust} dust` : ''}` : ''}</p>
          <p class="panel-sub">${escapeHtml(part.name)} has ${r.remainingAfter.toLocaleString(raidLocale())} HP left this week.</p>
          <button type="button" class="btn primary" id="trDone">Back to the raid</button></div>`
        : `<div class="tm-hand-bar"><span class="tm-lumber" title="Lumber — pays for cards">🪵 ${v.lumber}</span><div class="tm-hand">${hand || '<span class="panel-sub">No cards in hand</span>'}</div></div>
          <div class="se-actions">${selected!=null && !opts.anim ? `<button type="button" class="btn small" id="tmDiscard">🗑 Discard (+1🪵)</button>` : ''}<span class="tm-hint">${opts.anim ? 'Resolving…' : v.played ? 'Card played — end your turn.' : selected!=null ? (T.canPlayMine(selected) ? 'Pick a lit slot in your row.' : 'Not enough 🪵 — discard something for lumber.') : 'Pick a card, then a lit slot.'}</span><span style="flex:1"></span><button type="button" class="btn primary" id="tmEnd" ${opts.anim?'disabled':''}>End turn ▶</button></div>`}
    </div>`;
    overlay.hidden = false;
    try{ fxHook('trenchRender', overlay, v.round); }catch(e){}
    overlay.querySelector('#trClose').onclick = ()=>{ if(!T.over && !confirm(TX('dialog.leave-the-fight-the-damage-you'))) return; settle(); close(); };
    const dn = overlay.querySelector('#trDone'); if(dn) dn.onclick = close;
    overlay.querySelectorAll('[data-hand]').forEach(b=> b.onclick = ()=>{ if(busy) return; const uid = +b.dataset.hand; selected = selected===uid ? null : uid; render(T.view()); });
    overlay.querySelectorAll('[data-slot]').forEach(c=>{ const go = ()=>{ if(busy || selected==null) return; if(T.playMine(selected, +c.dataset.slot)){ try{ SoundKit.play(); }catch(e){} selected = null; } render(T.view()); }; c.onclick = go; c.onkeydown = e=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); go(); } }; });
    const dc = overlay.querySelector('#tmDiscard'); if(dc) dc.onclick = ()=>{ if(T.discardMine(selected)){ selected = null; render(T.view()); } else showToast(TX('toast.you-already-discarded-this-turn'), 'error'); };
    const eb = overlay.querySelector('#tmEnd'); if(eb) eb.onclick = endTurn;
  };
  const endTurn = ()=>{
    if(busy || T.over) return;
    busy = true; selected = null;
    const snaps = T.endTurn();
    let k = 0;
    const step = ()=>{
      if(k < snaps.length){ render(snaps[k], {anim:true}); k++; anim = setTimeout(step, k===1 ? 650 : 900); return; }
      busy = false; anim = null; render(T.view());
    };
    step();
  };
  render(T.view());
}
function raidReplayReserveCard(m, pid, r, sl, like){
  const rows = m.replayReserve && m.replayReserve[pid], o = rows && rows[r - 1];
  if(!o){ const pl = m.players[pid]; return pl && pl.reserve && pl.reserve[r - 1] ? pl.reserve[r - 1][sl] : null; }
  const uid = o[sl]; if(uid == null) return null; const rc = m.replayCards && m.replayCards[uid]; if(!rc) return null;
  return Object.assign({}, rc.reserveCard || rc, (like && like(uid)) || {}, {slot: Number(sl)});
}
function raidRowUnits(pl, eng, r){ return r === 0 ? eng.allBoardCards(pl).filter(c=> c.hp > 0) : Object.values((pl.reserve||[])[r-1] || {}).filter(c=> c && c.hp > 0); }
function raidColUnits(pl, eng, col){ return eng.allBoardCards(pl).filter(c=> c.hp > 0 && c.slot === col).concat((pl.reserve||[]).map(row=> row[col]).filter(c=> c && c.hp > 0)); }
function raidPickColumn(m, round, i){
  const pl = m.players[1], w = new Map(), add = sl=> w.set(+sl, (w.get(+sl) || 0) + 1);
  m.engine.allBoardCards(pl).forEach(c=>{ if(c.hp > 0) add(c.slot); });
  (pl.reserve||[]).forEach(row=> Object.keys(row).forEach(sl=>{ if(row[sl] && row[sl].hp > 0) add(sl); }));
  const cols = [...w.keys()].sort((x, y)=> x - y), tot = cols.reduce((t, c)=> t + w.get(c), 0); if(!tot) return null;
  let u = raidSmackRoll(m, round, i, 1) * tot; for(const c of cols){ u -= w.get(c); if(u < 0) return c; } return cols[cols.length - 1];
}
function raidAtkRange(a){ const hi = Math.max(0, (a && a.dmg)|0), lo = a && a.dmgMin != null ? Math.max(0, Math.min(hi, a.dmgMin|0)) : hi; return {lo, hi}; }
function raidSmackDmg(m, round, i, a){ const {lo, hi} = raidAtkRange(a); return hi > lo ? lo + Math.min(hi - lo, Math.floor(raidSmackRoll(m, round, i, 3) * (hi - lo + 1))) : hi; }
function raidAtkDmgText(a){ const {lo, hi} = raidAtkRange(a); return hi > lo ? lo + '–' + hi : String(hi); }
function raidLastTurnBanner(m){
  if(!m) return;
  battleNotice(`<span class="ic-ico" aria-hidden="true">🌊</span><span class="ic-txt">${m.coop ? `<b>${escapeHtml(TX('ui.rb2-last-turn'))}</b>` : `<b>Last turn</b><small>The tide turns after turn ${m.raidRoundCap}: the raid ends then, whatever the brambles’ Health.</small>`}</span>`, {key:'raid', kind:'warn', ms:2600});
}
function raidBestRankOf(def, cycle, g){
  let best = null, won = false; const me = myGhostOwnerId();
  raidOwnAttempts(def, cycle).forEach(a=>{ if(a.owner && a.owner !== me) return; const t = Number(a.at) || 0; if(g && (t < g.start || t >= g.end)) return;
    if(a.overwhelmed) won = true; if(a.rank && (!best || RANK_ORDER.indexOf(a.rank) > RANK_ORDER.indexOf(best))) best = a.rank; });
  return best ? {rank: best, won} : null;
}
function saveTutorial2Done(){ try{ localStorage.setItem(TUTORIAL2_KEY, '1'); }catch(e){} }
function sharedBasicIds(){ const defs = getCardDefs(); return Object.keys(defs).filter(id => defs[id].basic && defs[id].basicSet==='shared').sort(); }
function rivalOf(pick){ return pick==='otters' ? 'hummingbirds' : (pick==='hummingbirds' ? 'otters' : 'both'); }
function saveTutorialCfg(){ try{ localStorage.setItem(TUTORIAL_CFG_KEY, JSON.stringify(tutorialCfg)); }catch(e){} }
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
function openDeckTopUpStep(ids, onDone){
  const defs = getCardDefs(); ids = (ids||[]).filter(id=> defs[id]);
  if(!ids.length){ onDone && onDone(); return; }
  const before = deckTotal(myDeckCounts||{}), after = before + ids.length;
  const ov = tutRewardOverlay('is-compact is-topup');
  ov.innerHTML = `<div class="modal starter-modal" role="dialog" aria-modal="true" aria-label="Cards for your deck">
    <div class="tr-rays" aria-hidden="true"></div>
    <p class="tr-kicker">🎁 Tutorial reward</p>
    <h2>${ids.length === 1 ? 'One more card!' : ids.length === 2 ? 'Two more cards!' : ids.length + ' more cards!'}</h2>
    <p class="panel-sub">${ids.length === 1 ? 'It joins' : 'They join'} your deck and your collection.</p>
    <div class="ss-grid tr-grid">${ids.map((id, i)=> `<figure class="tr-item" style="--i:${i}" aria-label="${escapeAttr(defs[id].name)}">${tutRewardCardHTML(defs[id], i, 'is-reward')}</figure>`  ).join('')}</div>
    <div class="ss-foot"><div class="ss-deckbox" aria-hidden="true">🌰<small>Deck</small><b class="ss-count">${before}/${Math.max(DECK_SIZE, after)}</b></div>
      <button type="button" class="btn primary big" id="ssAdd">➕ Add to deck</button></div>
    <p class="ss-bonus ss-full" hidden>A deck holds ${DECK_SIZE} cards. Yours is full.</p>
  </div>`;
  document.body.appendChild(ov);
  const btn = ov.querySelector('#ssAdd'), box = ov.querySelector('.ss-deckbox'), countEl = ov.querySelector('.ss-count');
  setTimeout(()=> btn.focus(), 40);
  btn.onclick = ()=>{ btn.disabled = true; ov.classList.remove('is-popping');
    ids.forEach(id=>{ try{ unlockCardForPlayer(id, 'tutorialReward'); }catch(e){} myDeckCounts[id] = (myDeckCounts[id]||0) + 1; }); try{ saveMyDeck(); }catch(e){}
    let n = before; const tiles = [...ov.querySelectorAll('.ss-card')], br = box.getBoundingClientRect();
    ov.querySelectorAll('.tr-name').forEach(el=> el.classList.add('is-gone'));
    const finish = ()=>{ countEl.textContent = `${after}/${Math.max(DECK_SIZE, after)}`; const f = ov.querySelector('.ss-full'); if(f && after >= DECK_SIZE) f.hidden = false; try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){}
      btn.textContent = '✓ Deck ready'; setTimeout(()=> tutRewardClose(ov, onDone), 1500); };
    if(!hasGsap() || reducedMotion()){ finish(); return; }
    tiles.forEach((t, i)=>{
      ssFlyTile(t, br, {scale:.25, opacity:0, duration:.5, delay:i*0.12, ease:'power2.in',
        onComplete:()=>{ n++; countEl.textContent = `${n}/${Math.max(DECK_SIZE, after)}`; box.classList.remove('is-bump'); void box.offsetWidth; box.classList.add('is-bump'); try{ SoundKit.draw && SoundKit.draw(); }catch(e){} if(i === tiles.length - 1) finish(); }}); });
  };
}
function tutorialCopyLevel0(id){
  try{ if(!copyModelOn()) return; const a = myCardCopies[id] || [], c = a[a.length - 1]; if(!c) return;
    tutorialMarkLevel0(id, c); tutorialHatchlingIfAllZero(id); saveCardCopies(); }catch(e){}
}
function tutorialCopyKeepsLevel(id){ try{ const bd = copyBaseDef(id); if(isBabyLevelDef(bd)) return false;   return !FACTION_COPY_LEVEL0 && isFactionPoolDef(bd); }catch(e){ return false; } }
function isFactionLevel0Def(d){ return !!(d && d.faction && d.id !== 'wandering-traveller' && !d.token && d.cardType !== 'materia' && d.cardType !== 'equipment'); }
function isBabyLevelDef(d){ return !!(d && d.kind === 'baby' && !d.token && !d.test); }
function eggChoiceQueue(){ try{ const q = JSON.parse(localStorage.getItem(EGG_CHOICE_KEY) || '[]'); return Array.isArray(q) ? q : []; }catch(e){ return []; } }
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
function tutorialWinLossTitle(m){
  const stage = m.tutorialStage || 1;
  if(m.winner!==1) return TX('tutorial.not-this-time-try-again');
  return TX('tutorial.tutorial-complete');
}
async function prefetchFightTicket(mode, nodeKey){
  walletFresh();
  try{
    if(!sbClient || !isSignedIn()) return;
    const key = mode + '|' + (nodeKey||'');
    const t = fightTickets[key]; if(t && (t.pending || Date.now() - t.at < 30*60*1000)) return;
    fightTickets[key] = {pending:true, at:Date.now()};
    await new Promise(r=> armOnFrames(r));
    const { data, error } = await sbClient.rpc('start_fight', {p_mode: mode, p_node: nodeKey || null, p_deck: publicDeck(myDeckCounts) || {}, p_cards_hash: currentCardDataHash()});
    const row = Array.isArray(data) ? data[0] : data;
    if(error || !row || row.seed == null){ delete fightTickets[key]; return; }
    fightTickets[key] = {id: row.session_id, seed: Number(row.seed)>>>0, at: Date.now()};
  }catch(e){ delete fightTickets[mode + '|' + (nodeKey||'')]; }
}
function fightPayPut(v){ try{ if(Object.keys(v).length) localStorage.setItem(FIGHT_PAY_KEY, JSON.stringify(v)); else localStorage.removeItem(FIGHT_PAY_KEY); }catch(e){} }
function legacyStatsAt(b, Lstep){ const g = legacyCardGain(b, Lstep), r = v=> v==null ? v : Math.max(v > 0 ? 1 : 0, Math.round(v * (1 + g))); return {attack: r(b.attack), health: r(b.health)}; }
function bosslvl1Bonus(no){ return bosslvl1StepDust(no >= 1 ? 2 + Math.floor((no - 1) / 10) : 2); }
function bosslvl1Boss(node){
  let m = null; try{ m = node && mapOfNode(node); }catch(e){} if(!m || m.sub || m.endless || m.tower || m.reserved) return null; const no = mapNumberOf(m.id); if(no == null) return null;
  const fl = roadCurveFights(m), hard = fl.filter(n=> roadFightHardness(n) === 1), boss = hard.filter(n=> baseKind(n.kind || 'skirmish') !== 'skirmish').pop() || hard.pop(); if(!boss || boss.key !== node.key) return null;
  const sk = fl.filter(n=> n !== boss && baseKind(n.kind || 'skirmish') === 'skirmish'); if(!sk.length) return null;
  const avg = sk.reduce((t, n)=> t + (roadEnemyLevelExact(n) || 0), 0) / sk.length, lead = skirmishLeadersOf(node, m.id);
  return {ids: lead.length ? lead : [nodeShowcaseId(node)].filter(Boolean), level: Math.max(roadEnemyLevelExact(node) || 0, bosslvl1LevelOf(bosslvl1Exp(avg) + bosslvl1Bonus(no))), avg};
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
function expeditionDeal(engine, f, run, stats, events){
  const P = {1: engine.newPlayer(1, f.mine, f.myCastle), 2: engine.newPlayer(2, f.enemyDeck, f.sc.character)}, s = f.setup;
  P[1].hq.hp = Math.max(1, Math.min(P[1].hq.maxHp, Math.round(run.hp)));
  Object.assign(P[2].hq, s.hq); if(s.hq.shieldLayers) P[2].hq.shieldLayers = s.hq.shieldLayers.slice();
  if(s.reserveLeaders) P[2].reserveLeaders = s.reserveLeaders.slice(); if(s.openingExtra) P[2].openingExtra = s.openingExtra; P[2].loopCards = [];
  const fm = f.fm || BramblewoodRogue.fightMods(run);
  if(fm.arm) P[1].hqArmor = (P[1].hqArmor || 0) + fm.arm; if(fm.sh){ P[1].hq.shield = (P[1].hq.shield || 0) + fm.sh; P[1].hq.maxShield = Math.max(P[1].hq.maxShield || 0, P[1].hq.shield); }
  if(fm.lumber) P[1].lumber = (P[1].lumber || 0) + fm.lumber;
  engine.draw(P[1], 3 + fm.draw, 'A', stats, events); engine.draw(P[2], Math.max(1, 3 - fm.foeHand), 'B', stats, events);
  applyPerkRanks(BramblewoodRogue.relicRanks(run), engine, P[1], stats);
  if(f.node.rules && f.node.rules.actions > 1 && engine.applySecondPlayerBonus) engine.applySecondPlayerBonus(P[2], 'B', stats, events || []);
  return P;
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
function rivalTauntFor(map, node){
  if(node.taunt) return node.taunt;
  const bkd = baseKind(node.kind||''); const kind = /boss/.test(bkd) ? (bkd==='raidboss' ? 'raidboss' : 'boss') : (bkd==='elite' ? 'elite' : 'skirmish');
  const people = node.people || peopleOfDeck(node.deck);
  const pb = PEOPLE_TAUNTS[people] || {};
  const bank = (pb[kind==='raidboss' ? 'boss' : kind] && pb[kind==='raidboss' ? 'boss' : kind].length) ? pb[kind==='raidboss' ? 'boss' : kind] : RIVAL_TAUNTS[kind]; let h = 0; const k = (map ? map.id : '') + ':' + node.key;
  for(let i=0;i<k.length;i++) h = (h*31 + k.charCodeAt(i)) >>> 0;
  return bank[h % bank.length];
}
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
function ui30SuggPillHTML(key, sugg, early){
  if(!sugg || !sugg.has(key)) return ''; const why = sugg.get(key), tip = TX('ui.ui30-sugg-intro-tip') + (why ? ': ' + why : '');
  return ui28SugPillHTML(tip, !!early && !early.has(key));
}
function eng35ExpandDef(d){ const L = eng35Lib(); return L && d ? L.expandDef(d) : d; }
function eng35FamilyOf(k){ const L = eng35Lib(); return L ? L.familyOf(k) : null; }
function eng35SkillTipHTML(key, text, ctx){
  let p = null; try{ p = skillDefOf(key); }catch(e){}
  const ps34 = !p && typeof ui34PseudoDef === 'function' ? ui34PseudoDef(key) : null; if(ps34) p = {key, label: ps34.label, kind: 'boolean', desc: ()=> ps34.text};
  const f = eng35FamilyOf(key), P = (eng35Lib() && eng35Lib().PARAMS) || {}, fields = P.fields || {}, dl = eng35DeliveryOf(key);
  const label = (p && p.label) || key, ico = (typeof SKILL_ICON !== 'undefined' && SKILL_ICON[key]) || (ps34 && ps34.icon) || '•';
  let plain = ''; if(p) try{ plain = String(skillText(p, p.kind === 'number' ? (p.defaultValue != null ? p.defaultValue : 1) : true, {}) || ''); }catch(e){ try{ plain = String(p.desc(true) || ''); }catch(_){ plain = ''; } }
  const row = (k, v, code)=> v === '' || v == null ? '' : `<dt>${escapeHtml(TX(k))}</dt><dd>${code ? `<code>${escapeHtml(v)}</code>` : escapeHtml(v)}</dd>`;
  const num = f ? f.number : (p && p.kind === 'number' ? (p.defaultValue != null ? p.defaultValue : 1) : null);
  const parts = f ? ['v'].concat(Object.keys(f.params || {})).map(x=> x + ': ' + (fields[x] || x)).join(' · ') : '';
  return `<div class="eng35-tip-h"><span aria-hidden="true">${escapeHtml(ico)}</span> <b>${escapeHtml(label)}</b> ${dl === 'none' ? '' : `<i class="eng35-dl is-${escapeAttr(dl)}">${escapeHtml(TX('ui.eng35-dl-' + dl))}</i>`}</div>` +
    (text ? `<p class="eng35-tip-t">${escapeHtml(text)}</p>` : '') + (ctx ? `<p class="eng35-tip-c">${escapeHtml(ctx)}</p>` : '') +
    `<dl class="eng35-tip-ps">${typeof mapskPremText === 'function' ? row('ui.mapsk-premiere', mapskPremText(key)) : ''}${row('ui.eng35-default', f ? f.default : plain)}${row('ui.eng35-number', num == null ? '' : eng35ShapeText(num), true)}${f ? (f.stat ? row('ui.eng35-stat', f.key + ': ' + eng35ShapeText(f.stat), true) : '') + (f.ability ? row('ui.eng35-ability', f.key + ': ' + eng35ShapeText(f.ability), true) : '') + row('ui.eng35-params', parts) : ''}${dl === 'none' ? '' : row('ui.eng35-delivery', TX('ui.eng35-dl-' + dl))}</dl>` +
    (f && f.about ? `<p class="eng35-tip-a">${escapeHtml(f.about)}</p>` : '');
}
function ms1Done(){ try{ return JSON.parse(localStorage.getItem(MS1_KEY) || '{}') || {}; }catch(e){ return {}; } }
function mapui2LvOf(mapId){ const r = mapui2Range(mapId); return !r ? null : mapui2Lv && mapui2Lv.mapId === mapId ? mapui2Lv.lv : r.hi; }
function mapui2AtLevel(r, defs, lv){
  if(lv == null) return r; const keysOf = typeof ux8CardSkillKeys === 'function' ? ux8CardSkillKeys : ui18CardSkillKeys;
  return Object.assign({}, r, {ids: r.ids.filter(id=>{ const d = defs[id], x = d && keysOf(d).find(q=> q.key === r.key); return !!x && x.lvl <= Math.max(lv, typeof cardBaseLevel === 'function' ? cardBaseLevel(d) : 0); })});
}
function mapskPremiere(defs, ok){
  const first = new Map(), plan = new Map(), keysOf = typeof ux8CardSkillKeys === 'function' ? ux8CardSkillKeys : ui18CardSkillKeys;
  mainConquestMaps().map(mm=> ({mm, n: mapNumberOf(mm.id)})).filter(x=> x.n != null && x.n >= 0).sort((a, b)=> a.n - b.n).forEach(({mm, n})=>{
    let secs = []; try{ secs = mapPoolSections(mm.id); }catch(e){}
    secs.filter(s=> s.key === 'cards').forEach(s=> (s.ids || []).filter(ok).forEach(id=>{ const d = defs[id]; if(!d || (typeof isFactionPoolDef === 'function' && isFactionPoolDef(d))) return; keysOf(d).forEach(x=>{ if(!first.has(x.key)) first.set(x.key, n); }); }));
    const c = mapFocusCfg && mapFocusCfg[n]; [].concat(Array.isArray(c) ? c : MAP_FOCUS_SKILLS[n] || [], (typeof MAP_KEYWORDS !== 'undefined' && MAP_KEYWORDS[mm.id]) || []).forEach(k=>{ if(!plan.has(k)) plan.set(k, n); });
  });
  return {first, plan};
}
function mapskPremText(key){
  if(!mapskPrem) return ''; const a = mapskPrem.first.get(key), p = mapskPrem.plan.get(key);
  return (a != null ? TX('ui.mapsk-map', {n: a}) : TX('ui.mapsk-none')) + (p != null && p !== a ? ' · ' + TX('ui.mapsk-planned', {n: p}) : '');
}
function mapskSuggestLord(n){ const o = (SKILL_CLASSES && SKILL_CLASSES.suggestLord) || null, out = new Map(); if(!o) return out;
  if(Array.isArray(o)) o.forEach(e=>{ if(e && e.map === n) out.set(e.id, e); }); else (o[n] || []).forEach(e=> out.set(e && e.id || e, e && e.id ? e : {id: e})); return out; }
function mapskLordRank(k){ const i = ((SKILL_CLASSES && SKILL_CLASSES.ranked) || []).indexOf(k); return i < 0 ? 99 : i; }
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
function rw3FreeSource(id, d, fi){
  const f = (fi.get(id) || [])[0]; if(f) return {code: f.code};
  if(rw3IsBaby(d) && rw3Want(d) > 0) return {general: true};
  const pt = basicPackTierOf(d); if(pt) return {txt: TX('ui.pk1-in-pack', {n: pt})};
  const k = cardSourceOf(d).kind, em = {nest: '🥚', quest: '🗝️', smith: '⚒️', secret: '❔'}[k]; return em ? {txt: em, tip: cardWhereToGetText(d)} : null;
}
function ui37Save(){ try{ localStorage.setItem(UI37_KEY, JSON.stringify(ui37Picks)); }catch(e){} }
function mc3DeckCards(){
  const out = new Map(), add = (id, l)=>{ if(!out.has(id)) out.set(id, new Set()); out.get(id).add(l); };
  ['otters', 'hummingbirds', 'both'].forEach(f=>{ [1, 2].forEach(st=>{ try{ Object.keys(tutorialDecksFor(st, f).mine || {}).forEach(id=> add(id, 'T-' + st)); }catch(e){} }); try{ Object.keys(starterDeckParts(f).all).forEach(id=> add(id, TX('ui.ux8-tag-starter'))); }catch(e){} });
  return out;
}
function ui37Notify(){ try{ if(ui37Live && ui37Live.ov && ui37Live.ov.isConnected && !ui37Live.ov.hidden) ui37Live.draw(); }catch(e){} }
function ui37Publish(top){
  clearTimeout(ui37Timers[top]);
  ui37Timers[top] = setTimeout(async ()=>{
    const e = ui37Picks[top], row = e ? {data: Object.assign({kind: 'map-picks', mapId: top, mapNo: mapNumberOf(top), yes: ui37Arr(e.yes), no: ui37Arr(e.no), targets: e.t || {}}, typeof e.after === 'string' && e.after ? {sub: true, after: e.after, afterNo: mapNumberOf(e.after)} : {})  , deleted: false, deleted_snapshot: null} : {data: null, deleted: true, deleted_snapshot: null};
    let ok = false; try{ ok = (typeof cloudCardAdmin !== 'undefined' && cloudCardAdmin) ? await cloudWriteCardOverride('__cfg:map-picks:' + top, row) : false; }catch(x){ ok = false; }
    ui37Status = {ok, at: Date.now()}; const s = document.getElementById('ui37Status'); if(s) s.textContent = ui37StatusText();
  }, 700);
}
function applyCloudMapPicks(top, r){
  const localAt = (ui37Picks[top] && ui37Picks[top].localAt) || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) ui37Publish(top); }, 4000); return; }
  if(r.deleted || !r.data){ const f = ui37FileEntry(top); if(f) ui37Picks[top] = f; else delete ui37Picks[top]; }   else ui37Picks[top] = {yes: ui37Arr(r.data.yes), no: ui37Arr(r.data.no), t: (r.data.targets && typeof r.data.targets === 'object') ? r.data.targets : {}, after: typeof r.data.after === 'string' ? r.data.after : '', localAt: 0};
  ui37Save(); ui37Notify(); ceRefreshMapChips();
}
function ui29Proposal(l, live){
  const P = ui29Plan(), pk = P.packs[l.plan] || null, liveSet = new Set(live), sug = [], out = {};
  if(!pk) return {sug, out, pk};
  const taken = new Set();
  (pk.add || []).forEach(a=>{ if(a && a.id && !liveSet.has(a.id) && !taken.has(a.id)){ taken.add(a.id); sug.push({id: a.id, kind: 'add', why: a.why || ''}); } });
  (pk.movedIn || []).forEach(a=>{ if(a && a.id && !liveSet.has(a.id) && !taken.has(a.id)){ taken.add(a.id); sug.push({id: a.id, kind: 'move', from: a.from, why: a.why || ''}); } });
  if(Array.isArray(pk.zoneCards)){
    const where = ui29LiveIndex();
    pk.zoneCards.forEach(id=>{ if(!liveSet.has(id) && !taken.has(id)){ taken.add(id); sug.push({id, kind: 'zone', from: where[id] || ''}); } });
    const zone = new Set(pk.zoneCards);
    live.forEach(id=>{ if(zone.has(id)) return; const to = Object.keys(P.packs).find(k=> k !== l.plan && Array.isArray(P.packs[k].zoneCards) && P.packs[k].zoneCards.includes(id)); if(to) out[id] = {kind: 'zone', to}; });
  }
  (pk.remove || []).forEach(r=>{ if(r && r.id) out[r.id] = {kind: 'out', to: r.moveTo || '', why: r.why || ''}; });
  return {sug, out, pk};
}
function ui29OpenPicker(ov, l){
  ov.querySelectorAll('.ff9-picker').forEach(e=> e.remove());
  const defs = getCardDefs(), ok = ui29Ok(defs), has = new Set(ui29ListCards(l, defs).concat(ui29AddedOf(l.plan)));
  const all = Object.keys(defs).filter(ok).sort((a, b)=> String(defs[a].name).localeCompare(String(defs[b].name)));
  const box = document.createElement('div'); box.className = 'ff9-picker'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', TX('ui.ff9-picker-title'));
  box.innerHTML = `<div class="ff9-pk-head"><b>${escapeHtml(TX('ui.ff9-picker-title'))}</b><button type="button" class="modal-close-btn ff9-pk-x" aria-label="Close">✕</button></div><input data-text-filter type="search" class="ff9-pk-q" autocomplete="off" placeholder="${escapeAttr(TX('ui.ff9-search'))}" aria-label="${escapeAttr(TX('ui.ff9-search'))}"><div class="ff9-pk-list" role="listbox"></div>`;
  ov.querySelector('.pk1-mc-modal').appendChild(box);
  const q = box.querySelector('.ff9-pk-q'), list = box.querySelector('.ff9-pk-list');
  const draw = ()=>{ const t = q.value.trim().toLowerCase(), hit = all.filter(id=> !t || String(defs[id].name).toLowerCase().includes(t)).slice(0, 60);
    list.innerHTML = hit.length ? hit.map(id=>{ const h = has.has(id); return `<button type="button" class="ff9-pk-row${h ? ' is-has' : ''}" data-ff9-id="${escapeAttr(id)}"${h ? ' disabled' : ''}><span>${escapeHtml(defs[id].name)}</span><small>${escapeHtml(String(defs[id].rarity || ''))}${h ? ' · ' + escapeHtml(TX('ui.ff9-already')) : ''}</small></button>`; }).join('') : `<p class="panel-sub">${escapeHtml(TX('ui.ff9-no-match'))}</p>`; };
  q.addEventListener('input', draw); draw();
  box.querySelector('.ff9-pk-x').onclick = ()=> box.remove();
  box.addEventListener('keydown', e=>{ if(e.key === 'Escape'){ e.stopPropagation(); box.remove(); } });
  list.addEventListener('click', e=>{ const r = e.target.closest('.ff9-pk-row'); if(!r || r.disabled) return;
    const id = r.dataset.ff9Id, a = ui29AddedOf(l.plan); if(!a.includes(id)) a.push(id); ui29Added[l.plan] = a; ui29Save(); has.add(id);
    r.disabled = true; r.classList.add('is-has'); ui29Draw(ov, l.key, true); });
  try{ q.focus(); }catch(e){}
}
function ui29ShopBarHTML(){ return adminModeEnabled ? `<div class="ui29-shop-bar"><button type="button" class="btn small" data-ui29-open="starter" title="${escapeAttr(TX('ui.ui29-btn-tip'))}">${escapeHtml(TX('ui.ui29-shop-btn'))}</button></div>` : ''; }
function runCardCheck(host){
  if(ccState.running) return; ccState.running = true;
  const defs0 = getCardDefs(), defs = {}; Object.keys(defs0).forEach(id=> defs[id] = ccLevel1(defs0[id]));
  CC_FILLER.forEach(id=>{ if(defs0[id]) defs[id] = Object.assign({}, defs0[id], {effects: Object.fromEntries(Object.entries(defs0[id].effects||{}).filter(([k])=> !['swimmer','darksight','dry'].includes(k)))}); });
  const fill = CC_FILLER.filter(id=> defs[id]), fillerDeck = n=>{ const d = {}; for(let i=0;i<n;i++){ const id = fill[i % fill.length]; d[id] = (d[id]||0) + 1; } return d; };
  const OPP = fillerDeck(20), N = Math.max(4, ccState.games|0), ids = cardCheckPool(ccState.upTo), rows = [];
  let i = 0;
  const step = ()=>{
    const t0 = performance.now();
    while(i < ids.length && performance.now() - t0 < 40){
      const id = ids[i++], d = defs[id], k = [8, 6, 4, 3][Math.min(3, d.cost||0)], deck = fillerDeck(20 - k); deck[id] = (deck[id]||0) + k;
      let w = 0; for(let g = 0; g < N; g++){ const r = simulateOneMatch(defs, g%2 ? deck : OPP, g%2 ? OPP : deck, {rnd: mulberry32(7700 + g*131), maxRounds: 60, battleMode: 'open'}); const mine = g%2 ? 1 : 2; w += r.winner===mine ? 1 : r.winner===0 ? 0.5 : 0; }
      const wr = w / N, band = CC_BANDS[d.rarity || 'common'] || CC_BANDS.common, src = cardSourceOf(d);
      rows.push({id, name: d.name, rarity: d.rarity || 'common', wr, band, verdict: wr > band[1] ? 'strong' : wr < band[0] ? 'weak' : 'ok', where: src.kind === 'map' ? 'Map ' + mapNumberOf(src.id) : src.kind === 'pack' ? ((parseInt(src.tier, 10)||1) === 11 ? 'Faction' : 'Pack, Map ' + cardObtainMap(d))   : 'Base', lv0: cardBaseLevel(defs0[id]) === 0});
    }
    const prog = host.querySelector('#ccProg'); if(prog) prog.textContent = `${i} / ${ids.length} cards`;
    if(i < ids.length) setTimeout(step, 0); else { ccState.rows = rows; ccState.running = false; renderCardCheck(host); }
  };
  renderCardCheck(host); setTimeout(step, 30);
}
function sbRitualPts(d){ const r = d && d.effects && d.effects.ritual; return r && typeof r === 'object' ? Object.values(r).reduce((a, b)=> a + (Number(b)||0), 0) : 0; }
function sbSkillCost(effects, cfg){
  let t = 0; Object.entries(effects||{}).forEach(([k, v])=>{
    const BB = typeof BramblewoodBudget !== 'undefined' ? BramblewoodBudget : null;
    if(BB && BB.contextFlagCovered && BB.contextFlagCovered(k, effects)) return;
    { const cx = BB && BB.contextS ? BB.contextS(k, v, inner=> sbSkillCost(inner, cfg)) : null; if(cx){ t += cx.S; return; } }
    const rule = cfg.skills[k] !== undefined ? cfg.skills[k] : SB_DEFAULT_SKILLS[k], num = typeof v === 'number' ? v : (Array.isArray(v) ? v.reduce((a, b)=> a + (+b||0), 0) : 0);
    if(rule === 'v') t += Math.max(1, num); else if(rule === '-v') t -= Math.max(1, v === true ? (SB_PAY_DEF[k] || 1) : num);   else if(typeof rule === 'number') t += rule; else t += 1 + (num > 1 ? Math.floor(num / 2) : 0); });
  return t;
}
function sbNMultLine(d, warnOnly){ const B = BramblewoodBudget, cfg = Object.assign({}, SB_V3_DEFAULTS, (typeof sbLoad === 'function' ? sbLoad() : {})), e = (d && d.effects) || {}, a = B.abilitiesOf(e), g = k=> cfg[k] == null ? SB_V3_DEFAULTS[k] : cfg[k], out = [];
  if(!a.length) out.push(TX('ui.budget-nmult-plain', {k: g('plainBonus')})); else if(a.every(x=> B.LIGHT.includes(x))) out.push(TX('ui.budget-nmult-light', {k: g('lightBonus')}));
  const n2 = B.skillCountOf ? B.skillCountOf(e) : a.length, warn = n2 > 2 ? `<small style="color:var(--danger, #c0392b); display:block">${escapeHtml(TX('ui.budget-two-skills', {n: n2}))}</small>` : '';
  return (out.length && !warnOnly ? `<small style="color:var(--ink-muted); display:block">${escapeHtml(out.join(' '))}</small>` : '') + warn; }
function renderCardDecorator(host){
  const defs = getCardDefs();
  const owned = Object.keys(myCardCopies||{}).filter(id=> defs[id] && (myCardCopies[id]||[]).length);
  const pool = (owned.length ? owned : Object.keys(defs)).filter(id=> defs[id] && !defs[id].test && !String(id).startsWith('__')).sort((a, b)=> (defs[a].name||a).localeCompare(defs[b].name||b));
  const st = decoLoad(); if(!pool.includes(st.card)) st.card = pool[0] || '';
  const opt = (v, cur, label)=> `<option value="${escapeAttr(v)}" ${String(v)===String(cur)?'selected':''}>${escapeHtml(label)}</option>`;
  const slider = (k, label, min, max, step, unit)=> `<label class="deco-sl"><span>${label}</span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${st[k]}"><output>${st[k]}${unit||''}</output></label>`;
  host.innerHTML = `<h2>🎨 Card Decorator</h2>
    <p class="panel-sub">Pick a card${owned.length ? ' from your collection' : ''}, then try frames, foils and colours on it. Move the pointer over the card to catch the light. Nothing here changes the game; copy the spec to keep a look.</p>
    <div class="deco-wrap">
      <div class="deco-stage"><div class="deco-preview" id="decoPreview"></div></div>
      <div class="deco-controls">
        <label>Card<select id="decoCard">${pool.map(id=> opt(id, st.card, defs[id].name || id)).join('')}</select></label>
        <label>Art frame<select data-k="frame">${opt('default', st.frame, 'As the card has it')}${opt('framed', st.frame, 'Framed art')}${opt('extended', st.frame, 'Full art')}</select></label>
        <label>Rarity frame<select data-k="rarity">${opt('', st.rarity, 'As the card has it')}${RARITY_TIER_BANDS.map(r=> opt(r, st.rarity, r)).join('')}</select></label>
        <label>Biome trim<select data-k="biome">${opt('auto', st.biome, 'As the card has it')}${DECO_BIOMES.map(b=> opt(b, st.biome, b ? b.replace('biome-','') : 'None')).join('')}</select></label>
        <label>Foil<select data-k="finish">${DECO_FINISHES.map(f=> opt(f, st.finish, f==='none' ? 'No foil' : f[0].toUpperCase()+f.slice(1))).join('')}</select></label>
        <label>Colours<select data-k="palette">${Object.entries(DECO_PALETTES).map(([k, p])=> opt(k, st.palette, p.label)).join('')}</select></label>
        ${slider('op', 'Foil strength', 0, 1, 0.01)}
        ${slider('lines', 'Ice crystal lines', 0, 1, 0.01)}
        ${slider('hue', 'Hue shift', -180, 180, 1, '°')}
        ${slider('sat', 'Saturation', 0, 2, 0.05)}
        ${slider('angle', 'Band angle', 0, 180, 1, '°')}
        ${slider('glare', 'Glare', 0, 1.5, 0.05)}
        <div class="deco-actions"><button type="button" class="btn small" id="decoReset">Reset</button><button type="button" class="btn small primary" id="decoCopy">Copy spec</button></div>
        <pre class="deco-spec" id="decoSpec"></pre>
      </div>
    </div>`;
  const draw = ()=>{
    const d0 = defs[st.card]; if(!d0) return;
    const d = Object.assign({}, d0);
    if(st.frame==='framed') d.artExtended = false; else if(st.frame==='extended') d.artExtended = true;
    if(st.rarity) d.rarity = st.rarity;
    let html = cardTileHTML(d, {editable:false, inPlay:true, extraClass:'dec-tile' + (st.finish!=='none' ? ' is-holo holo-' + st.finish + (st.finish==='cosmos' ? ' holo-starlight' : '') : '') + (st.palette!=='default' ? ' dec-pal' : '')});
    if(st.biome !== 'auto') html = html.replace(/\bbiome-[a-z]+\b/g, '').replace('dec-tile', 'dec-tile ' + st.biome);
    const box = host.querySelector('#decoPreview'); box.innerHTML = html;
    const t = box.querySelector('.card-tile');
    const grad = decoGradient(st) || (st.finish==='ice' ? decoGradient(Object.assign({}, st, {palette:'rainbow'})) : '');
    t.style.setProperty('--dec-op', st.op); t.style.setProperty('--dec-hue', st.hue + 'deg'); t.style.setProperty('--dec-sat', st.sat);
    t.style.setProperty('--dec-lines', st.lines); t.style.setProperty('--dec-glare', st.glare);
    if(grad) t.style.setProperty('--dec-grad', grad);
    try{ decorateHolo(box); }catch(e){}
    const spec = {card: st.card, finish: st.finish, frame: st.frame, rarity: st.rarity || undefined, biome: st.biome==='auto' ? undefined : (st.biome || 'none'), palette: st.palette, foilOpacity: +st.op, lineOpacity: +st.lines, hueShift: +st.hue, saturation: +st.sat, bandAngle: +st.angle, glare: +st.glare};
    host.querySelector('#decoSpec').textContent = JSON.stringify(spec, null, 1);
    host.querySelectorAll('.deco-sl').forEach(l=>{ const i = l.querySelector('input'); l.querySelector('output').textContent = i.value + (i.dataset.k==='hue' || i.dataset.k==='angle' ? '°' : ''); });
    host.querySelectorAll('[data-k="lines"]').forEach(i=> i.closest('label').classList.toggle('is-off', st.finish!=='ice'));
  };
  host.querySelector('#decoCard').onchange = e=>{ st.card = e.target.value; decoSave(st); draw(); };
  host.querySelectorAll('[data-k]').forEach(i=> i.addEventListener('input', ()=>{ const k = i.dataset.k; st[k] = i.type==='range' ? Number(i.value) : i.value; decoSave(st); draw(); }));
  host.querySelector('#decoReset').onclick = ()=>{ const keep = st.card; Object.assign(st, decoDefaults(), {card: keep}); decoSave(st); renderCardDecorator(host); };
  host.querySelector('#decoCopy').onclick = ()=>{ const txt = host.querySelector('#decoSpec').textContent; try{ navigator.clipboard.writeText(txt).then(()=> showToast('Spec copied.'), ()=> showToast('Select the spec text to copy it.', 'warn')); }catch(e){ showToast('Select the spec text to copy it.', 'warn'); } };
  draw();
}
function renderSandboxResults(){
  const el = document.getElementById('sbxResults'); if(!el) return;
  el.innerHTML = sandboxResultsHTML();
  el.querySelectorAll('.sbx-pick').forEach(row=>{
    row.addEventListener('click', ()=> sandboxSpawn(row.getAttribute('data-sbxdef')));
    row.addEventListener('keydown', e=>{ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); sandboxSpawn(row.getAttribute('data-sbxdef')); } });
  });
}
function testKitSig(m){ return [1,2].map(pid=> testKitAllCards(m,pid).map(c=>`${c.uid}:${c.hp}:${c.atk}:${c.poison||0}:${c.bleed||0}:${c.decay||0}`).join(',')).join('|'); }
function testKitRefreshStatus(){ const el = document.getElementById('tkStatus'); if(el && testKit) el.innerHTML = testKitStatusHTML(); }
function testKitSkillKeys(){ const e = {}; testKitSkillDefs().forEach(sd=>{ if(testKit.skills[sd.key]!==undefined){ try{ sd.apply(e, testKit.skills[sd.key]); }catch(err){} } }); return Object.keys(Object.assign(e, testKit.extraEffects||{})).concat((testKit.triggers||[]).map((t, i)=> 'trigger' + i)); }
function testKitUpdateInPlace(){
  const m = matchState; if(!m || !m.testKit || !m.tkDefs || testKit.sel !== TESTKIT_CARD_ID) return false;
  const c = testKitAllCards(m, 1).find(x=> x.uid === testKit.subjectUid); if(!c) return false;
  const before = testKit.lastSkillKeys || [], oldDef = m.tkDefs[TESTKIT_CARD_ID] || {};
  testKitBuildDefs();
  const nd = testKitDefsOverlay[TESTKIT_CARD_ID]; m.tkDefs[TESTKIT_CARD_ID] = nd;
  const dA = (nd.attack||0) - (oldDef.attack||0), dH = (nd.health||0) - (oldDef.health||0);
  if(dA){ c.atk = Math.max(0, c.atk + dA); c.baseAtk = Math.max(0, (c.baseAtk||0) + dA); }
  if(dH){ c.maxHp = Math.max(1, c.maxHp + dH); c.hp = Math.max(1, Math.min(c.maxHp, c.hp + Math.max(0, dH))); }
  const after = testKitSkillKeys(); testKit.lastSkillKeys = after;
  const added = after.filter(k=> !before.includes(k)), removed = before.filter(k=> !after.includes(k));
  lastBoardSig = {1:null, 2:null}; renderBoard(); renderHUD();
  const el = boardCardEl(c.uid);
  const label = k=>{ const sd = Registry.skills().find(x=> x.key===k); return (SKILL_ICON[k] ? SKILL_ICON[k] + ' ' : '') + (sd ? sd.label : (/^trigger/.test(k) ? 'Trigger' : k)); };
  if(added.length || dA > 0 || dH > 0){ try{ SoundKit.growthSwell(); }catch(e){} if(el){ el.classList.remove('tk-upgrade','tk-downgrade'); void el.offsetWidth; el.classList.add('tk-upgrade'); setTimeout(()=> el.classList.remove('tk-upgrade'), 1100); }
    if(added.length && el) floatText(el, '+ ' + added.map(label).join(', '), 'gold stat-up'); }
  if(removed.length || dA < 0 || dH < 0){ try{ SoundKit.neutralTick(); }catch(e){} if(el){ el.classList.remove('tk-upgrade','tk-downgrade'); void el.offsetWidth; el.classList.add('tk-downgrade'); setTimeout(()=> el.classList.remove('tk-downgrade'), 1100); }
    if(removed.length && el) floatText(el, '− ' + removed.map(label).join(', '), 'tk-removed'); }
  if(dA || dH) statPillPulse(c.uid, (dA + dH) >= 0 ? 'up' : 'down', dA ? 'atk' : 'hp');
  testKitLogDivider('Test Card updated' + (added.length ? ' · +' + added.map(label).join(', ') : '') + (removed.length ? ' · −' + removed.map(label).join(', ') : ''));
  return true;
}
function testKitManualHTML(){
  const tgt = testKit.manualTarget || 'subject';
  return `<section class="tk-section tk-manual" id="tkManual">
    <h3>Manual combat</h3>
    <div class="tk-manual-row">
      <button type="button" class="btn small primary" data-tkact="attack" title="Your test card attacks once: arrows, its attack, every on-hit effect, Sweep, Frenzy. No round passes">⚔ Attack</button>
      <button type="button" class="btn small" data-tkact="enemyAttack" title="The enemy facing your test card attacks once">🛡 Get attacked</button>
    </div>
    <div class="tk-seg tk-target" role="radiogroup" aria-label="Damage and heal target">
      <button type="button" class="tk-speed-btn ${tgt==='subject'?'is-on':''}" data-tktarget="subject" role="radio" aria-checked="${tgt==='subject'}">On my test card</button>
      <button type="button" class="tk-speed-btn ${tgt==='enemy'?'is-on':''}" data-tktarget="enemy" role="radio" aria-checked="${tgt==='enemy'}">On the enemy facing it</button>
    </div>
    <div class="tk-manual-row">
      <button type="button" class="btn small" data-tkact="dmg" data-n="1" aria-label="Deal 1 damage" title="Deal 1 damage">−1</button>
      <button type="button" class="btn small" data-tkact="dmg" data-n="5" aria-label="Deal 5 damage" title="Deal 5 damage">−5</button>
      <button type="button" class="btn small" data-tkact="heal" data-n="1" aria-label="Heal 1" title="Heal 1">＋1</button>
      <button type="button" class="btn small" data-tkact="heal" data-n="5" aria-label="Heal 5" title="Heal 5">＋5</button>
      <button type="button" class="btn small" data-tkact="kill" title="Deal enough damage to kill it (death triggers fire)">☠ Kill</button>
    </div>
    <div class="tk-manual-row">
      <select id="tkHook" aria-label="Trigger to fire">${TESTKIT_HOOKS().map(t=> `<option value="${t.key}" ${testKit.hook===t.key?'selected':''}>${escapeHtml(t.label)}</option>`).join('')}</select>
      <button type="button" class="btn small" data-tkact="hook" title="Run this card's own custom triggers for that moment, right now">▶ Fire</button>
    </div>
    <p class="tk-hint">Pauses autoplay. "Fire" runs custom triggers only; built-in skills act in real combat.</p>
  </section>`;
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
function fxlPlace(E, P, so, pid, role, slot, stats, events){
  const pl = P[pid], legal = E.legalSlots(pl);
  const ok = E.debugSpawnCard(P, so, pid, FXL_IDS[role], legal.includes(slot) ? slot : (slot < 0 ? 'left' : slot > 0 ? 'right' : 0), stats, events); if(!ok) return null;
  const c = E.allBoardCards(pl).slice().sort((a, b)=> b.uid - a.uid)[0]; if(!c) return null;
  if(c.slot !== slot && !E.allBoardCards(pl).some(x=> x !== c && x.slot === slot)){
    ['left', 'center', 'right'].forEach(k=>{ pl.row[k] = pl.row[k].filter(x=> x !== c); });
    c.slot = slot; pl.row[slot === 0 ? 'center' : slot < 0 ? 'left' : 'right'].push(c); E.syncSlots(pl);
    (events||[]).forEach(ev=>{ if(ev.uid === c.uid && ev.type === 'play'){ ev.slot = slot; ev.boardSide = slot === 0 ? 'center' : slot < 0 ? 'left' : 'right'; } }); }
  return c;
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
function fxlEntryText(entry){
  if(entry.sd){ const pd = PASSIVE_DEFS.find(p=> p.key === entry.key); const v = (()=>{ const e = (fxLib.sc && fxLib.sc.subjectFx) || {}; try{ return entry.sd.get(e); }catch(_){ return undefined; } })();
    try{ return pd ? skillText(pd, v === undefined ? 2 : v, (fxLib.sc && fxLib.sc.subjectFx) || {}) : entry.sd.desc(v === undefined ? 2 : v, undefined, {}); }catch(e){ return ''; } }
  if(entry.field) return entry.field.text();
  if(entry.group === 'on') return 'Fires ' + entry.desc + '.';
  return entry.desc || '';
}
function fxlBaseDefName(role){ const d = (matchDefsOverlay||{})[FXL_IDS[role]]; return d ? d.name : role; }
function adminPoolCardIds(){
  const live = getCardDefs(), q = adminCardSearch.trim().toLowerCase(), maps = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : [];
  const order = id=>{ const m = (POOL_CARD_DEFS[id] || {}).poolMap, n = mapNumberOf(m); return (n == null ? 999 : n) * 10 + (maps.find(x=> x.id === m && x.sub) ? 1 : 0); };
  return Object.keys(POOL_CARD_DEFS).filter(id=> !live[id] && (!q || (POOL_CARD_DEFS[id].name || '').toLowerCase().includes(q)))
    .sort((a, b)=> order(a) - order(b) || String(POOL_CARD_DEFS[a].poolMap).localeCompare(String(POOL_CARD_DEFS[b].poolMap)) || POOL_CARD_DEFS[a].name.localeCompare(POOL_CARD_DEFS[b].name));
}
function packsetRow(){ const s = packsetState; return {kind: 'pack-set', yes: packsetArr(s.yes), no: packsetArr(s.no), map: s.map || {}, tyes: s.tyes || {}, cuts: s.cuts || {}, tiers: s.tiers || {}}; }
function packsetSetMap(id, mapId){ const st = packsetState; st.map = Object.assign({}, st.map); if(mapId) st.map[id] = mapId; else delete st.map[id]; packsetCommit(); }
async function loadRecentRaidAttempts(){
  if(!sbClient) return;
  try{
    const { data } = await sbClient.from('raid_attempts').select('*').order('fought_at', {ascending:false}).limit(15);
    cloudRecentRaidAttempts = data || [];
  }catch(e){ cloudRecentRaidAttempts = []; }
  if(document.getElementById('onlineRaidFeed')) renderOnlineRaidFeed();
}
function startRaidMatch(bossId){
  const boss = (cloudRaidBosses||[]).find(b=>b.id===bossId);
  if(!boss) return;
  if(!isSignedIn()) return;
  if(!deckSizeOkOrWarn()) return;
  if(!spendRaidPoint(RAID_POINTS_COST)){
    showToast(TX('dialog.not-enough-raid-points-for-an', {RAID_POINTS_COST, currentRaidPoints: currentRaidPoints()}), 'warn');
    return;
  }
  if(!spendEnergy(ENERGY_COST.onlineRaid)){
    energyShortToast(ENERGY_COST.onlineRaid);
    myCurrencies.raidPoints = (myCurrencies.raidPoints||0) + RAID_POINTS_COST;
    saveCurrencies();
    return;
  }
  const myFightDeck = ownedDeckForMatch(myDeckCounts);
  const engine = makeSimEngine(getCardDefs(), nextMatchRng(), {recordEvents:true, suddenDeathCastles:false});
  const sideOf = id=> id===1?'A':'B';
  const myCharacter = myCastleDef();
  const bossHp = (boss.stats && boss.stats.hqHp) || 200;
  const bossDeck = (boss.stats && boss.stats.deck) || {};
  const bossCharacter = {id:'raid-boss-'+boss.id, name:boss.name, health:brambleHp(bossHp), effects:{}};
  const players = {
    1: engine.newPlayer(1, myFightDeck, myCharacter),
    2: engine.newPlayer(2, bossDeck, bossCharacter),
  };
  const deckTotals = {1: players[1].deck.length, 2: players[2].deck.length};
  const stats = {};
  engine.draw(players[1], 3, 'A', stats, []);
  engine.draw(players[2], 3, 'B', stats, []);
  storyBeforeFight();
  matchState = {engine, players, sideOf, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false,
    mode:'raidOnline', active:1, turnDone:{1:false,2:false}, awaitingPass:false, deckTotals, speedMult:1,
    raidBoss: boss, leaderDefId: matchLeaderId(), leaderUid: null};
  renderPlay();
}
function deckLookCount(l){ return Object.values(l || {}).reduce((a, b)=> a + (b|0), 0); }
function neFanCopies(id){ if(id === HERO_ID) return []; try{ if(copyModelOn()) copyModelSync(id); }catch(e){} const a = myCardCopies[id] || []; return copyOrder(id).map(i=> a[i]).filter(c=> c && c.uid); }
function neFanHTML(id){
  const defs = getCardDefs(), d = defs[id]; if(!d) return '';
  const copies = neFanCopies(id), inDeck = new Set(deckCopyUidsFor(id, myDeckCounts[id] | 0)), looks = deckLooksFor(id), n = copies.length + neFanSkins(id).length;
  const tilt = k=> n > 1 ? ((k - (n - 1) / 2) * Math.min(7, 36 / n)).toFixed(1) : 0;
  let k = 0;
  const items = copies.map(c=>{ const L = copyLevel(id, c); let td = null; try{ td = copyDefAt(id, L, socketGemOfCopy(id, c)); }catch(e){}
    const show = Object.assign({}, td || d, {id}), cls = [copyFinishClass(d, c), c.shiny ? 'is-shiny' : ''].filter(Boolean).join(' '), on = inDeck.has(c.uid);
    return `<button type="button" class="ne-fan-card ${on ? 'is-in' : ''}" data-ne-copy="${escapeAttr(c.uid)}" style="--tilt:${tilt(k++)}deg; ${c.shiny ? lookStyle(id, 'shiny') : ''}" aria-pressed="${on}" aria-label="${escapeAttr(d.name + ': ' + TX('ui.nf-copy-level', {n: L}) + ', ' + forgeCopyTreatment(c) + (on ? ', ' + TX('ui.ne-fan-in-deck') : ''))}">
      <span class="ne-fan-tile">${cardTileHTML(show, {inPlay:true, extraClass: cls})}</span><span class="ne-fan-lbl"><b>${escapeHtml(TX('ui.nf-copy-level', {n: L}))}</b><small>${escapeHtml(forgeCopyTreatment(c))}</small></span>${on ? '<i class="ne-fan-tick" aria-hidden="true">✓</i>' : ''}</button>`; });
  neFanSkins(id).forEach(s=>{ const key = 'skin:' + s.id, on = (looks[key] | 0) > 0;
    items.push(`<button type="button" class="ne-fan-card is-skin ${on ? 'is-in' : ''}" data-ne-skin="${escapeAttr(key)}" style="--tilt:${tilt(k++)}deg" aria-pressed="${on}" aria-label="${escapeAttr(d.name + ': ' + lookLabel(id, key) + (on ? ', ' + TX('ui.ne-fan-in-deck') : ''))}">
      <span class="ne-fan-tile">${cardTileHTML(d, {inPlay:true, extraClass: lookTileClass(id, key)})}</span><span class="ne-fan-lbl"><b>${escapeHtml(lookLabel(id, key))}</b><small>${escapeHtml(TX('ui.ne-fan-skin'))}</small></span>${on ? '<i class="ne-fan-tick" aria-hidden="true">✓</i>' : ''}</button>`); });
  return `<div class="ne-fan-head"><b>${escapeHtml(d.name)}</b><small>${escapeHtml(TX('ui.ne-fan-help'))}</small></div><div class="ne-fan-row">${items.join('')}</div>`;
}
function neFanPlace(fan, host){
  const r = host.getBoundingClientRect(), fw = fan.offsetWidth, fh = fan.offsetHeight, vw = document.documentElement.clientWidth, vh = innerHeight;
  let x = r.left + r.width / 2 - fw / 2; x = Math.max(8, Math.min(vw - fw - 8, x));
  let y = r.top - fh + 18; if(y < 8) y = Math.min(vh - fh - 8, r.bottom - 18);
  fan.style.left = Math.round(x) + 'px'; fan.style.top = Math.round(Math.max(8, y)) + 'px';
}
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
function arenaThemeFor(day){ return portentRuleset(dailyPortent(day)); }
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
function todaysArenaRuleset(d){
  const day = arenaDayNumber(d);
  try{ const forced = localStorage.getItem('bramblewood_arena_ruleset'); const f = ARENA_RULESETS.find(r=> r.id===forced); if(f) return Object.assign({battleMode:'open'}, f); }catch(e){}
  return arenaThemeFor(day);
}
function arenaAllRows(rs){
  const r = (rs && rs.rules) || {}, rows = [];
  if(r.field && r.field !== 'none'){ const f = FIELD_EFFECTS.find(x=> x.group === 'field' && x.rules.field === r.field) || {}; const ft = (typeof FIELD_TEXT !== 'undefined' && FIELD_TEXT[r.field]) || {};
    rows.push({key:'field:' + r.field, icon: f.icon || ft.icon || '🌦️', name: fieldGradeName(ft.name || f.name || r.field, weatherGradeOf(r.field, r))  , text: ft.text || f.text || '', short: ({frozen:'A card a side gets +1 Wait', fog:'Attacks miss 1 in 3', rain:'Units heal 2 a round', heatwave:'Units take 1 a round', moon:'Full Moon all fight'})[r.field] || '', art: FIELD_EFFECT_ART_KEY[r.field]}); }
  const named = rs && rs.portent ? rs.portent.effects.some(f=> f.id === 'daynight') : rs && rs.id === 'standard';
  if(named && r.phase === 'cycle' && !(Number(r.phaseLen) === 1)) rows.push({key:'daynight', icon:'🌗', name:'Day and Night', text:`Day and night trade places every ${Number(r.phaseLen) || 3} rounds. Draw +1 on each new Day.`, short:'They trade every 3 rounds', art:'twilight'});
  return rows.concat(fieldConditionRows(r), arenaExtraRows(rs));
}
function noteMatchFx(ms, m){
  m = m || (typeof matchState !== 'undefined' ? matchState : null); if(!m) return;
  const until = performance.now() + Math.max(0, ms || 0);
  if(!(m._fxBusyUntil > until)) m._fxBusyUntil = until;
}
async function waitForMatchFx(m, cap){
  const t0 = performance.now(); cap = cap || 3200;
  while(m && matchState === m && m._fxBusyUntil && performance.now() < m._fxBusyUntil && performance.now() - t0 < cap)
    await sleep(Math.max(16, Math.min(80, m._fxBusyUntil - performance.now())));
}
function updateHpRibbon(side, hp){
  const m = matchState; if(!m) return;
  const el = document.querySelector(`[data-hpribbon="${side}"]`); if(!el) return;
  const hq = m.players[side==='A'?1:2].hq; hp = Math.max(0, hp);
  const pct = hq.maxHp>0 ? Math.max(0, Math.min(100, hp/hq.maxHp*100)) : 0;
  m._ribbonHp = m._ribbonHp || {}; const prevHp = m._ribbonHp[side]; m._ribbonHp[side] = hp;
  const f = el.querySelector('.bf-hp-fill'); if(f) pl2RibbonFill(el, f, side, pct, prevHp != null && hq.maxHp > 0 ? Math.max(0, Math.min(100, prevHp/hq.maxHp*100)) : null);
  const n = el.querySelector('.bf-hp-num'); if(n) pl2RibbonNum(n, side, prevHp, hp, hq.maxHp);
  el.classList.toggle('is-low', pct<=30);
  if(prevHp != null && hp < prevHp){ el.classList.remove('is-hit'); void el.offsetWidth; el.classList.add('is-hit'); }
  if(prevHp != null && hp > prevHp){ el.classList.remove('pl2-mend'); void el.offsetWidth; el.classList.add('pl2-mend'); setTimeout(()=> el.classList.remove('pl2-mend'), 700); }
}
function clearFacing(){
  document.querySelectorAll('.board-card.is-facing-src, .board-card.is-faced').forEach(e=> e.classList.remove('is-facing-src','is-faced'));
  document.querySelectorAll('.bf-hp.is-faced').forEach(e=> e.classList.remove('is-faced'));
  const svg = document.getElementById('facingSvg'); if(svg) svg.innerHTML = '';
}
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
function recenterBattlefieldPan(delayMs){
  cancelBattlefieldRecenter();
  battlefieldPanRecenterTimer = setTimeout(()=>{
    battlefieldPanRecenterTimer = null;
    const inner = document.getElementById('battlefieldInner');
    if(!inner || battlefieldPanX===0) { battlefieldPanX = 0; return; }
    battlefieldPanX = 0;
    inner.style.transition = `transform ${layoutSec(.6).toFixed(3)}s cubic-bezier(.22,.85,.34,1)`;
    applyBattlefieldTransform();
    setTimeout(()=>{ if(inner) inner.style.transition = ''; }, Math.round(layoutSec(.6) * 1000) + 50);
  }, delayMs==null ? 550 : delayMs);
}
function bfEffScale(){ const m = matchState, z = m && m._rz && m._rz.z > 0 ? m._rz.z : 1; return (battlefieldScale > 0 ? battlefieldScale : 1) * z; }
function rzClamp(g, z, tx, ty){
  z = Math.max(g.lo > 0 ? g.lo : 1, Math.min(g.zmax, z)); const F = g.F, O = g.O;
  const lim = (lo, hi, F0, F1, t, c)=>{ const a = F1 - O[c] - z * (hi - O[c]), b = F0 - O[c] - z * (lo - O[c]); return (hi - lo) * z <= (F1 - F0) ? (a + b) / 2 : Math.max(a, Math.min(b, t)); };
  return {z, tx: lim(g.L, g.R, F.l, F.l + F.w, tx, 'x'), ty: lim(g.T, g.B, F.t, F.t + F.h, ty, 'y')};
}
function rzTo(m, target, ms){
  cancelAnimationFrame(rzTween); const s = m._rz; if(!s) return;
  if(!ms || reducedMotion()){ Object.assign(s, target); rzWrite(m); return; }
  ms = layoutSec(ms / 1000) * 1000;
  s.twUntil = performance.now() + ms + 50;
  const from = {z: s.z, tx: s.tx, ty: s.ty}, t0 = performance.now(), ease = t=> t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const step = now=>{ if(matchState !== m || s.gesture) return; const k = Math.min(1, (now - t0) / ms), e = ease(k);
    s.z = from.z + (target.z - from.z) * e; s.tx = from.tx + (target.tx - from.tx) * e; s.ty = from.ty + (target.ty - from.ty) * e; rzWrite(m);
    if(k < 1) rzTween = requestAnimationFrame(step); };
  rzTween = requestAnimationFrame(step);
}
function rt1Live(c){ const m = matchState; if(!c || !m || !m.players) return null; if(c.ritualBase) return c;
  return [m.players[1], m.players[2]].flatMap(pl=> pl ? [...pl.row.left, ...pl.row.center, ...pl.row.right] : []).find(x=> x && x.uid === c.uid) || null; }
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
function vis4ShieldRect(el, cls){ const t = el.querySelector('.card-tile') || el, c = en2Ctr(t), r = en2Layer('', 'vis4-shield-rect ' + (cls || ''));
  gsap.set(r, {x:c.x, y:c.y, xPercent:-50, yPercent:-50, width:c.w, height:c.h, opacity:0, scale:1}); return {r, c}; }
function withOwnerEdgeInTile(html){ return html.replace(/(<div class="card-tile[^>]*>)/, '$1<span class="owner-edge" aria-hidden="true"></span>'); }
function isEvoluteCardApp(d){ const e = (d && d.effects) || {}; return !!(e.evolute || e.evoluteAlpha || e.evoluteOmega); }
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
function leaderMarkHTML(c, d, pid){ if(!boardIsLeader(c)) return '';
  const tip = TX('ui.ui16-vs-leader');
  return `<span class="leader-mark" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">👑</span>`; }
function trSetCrown(uid, on){ const m = matchState, rc = m && m.replayCards && m.replayCards[uid]; if(rc) rc.crowned = !!on;
  const el = boardCardEl(uid); if(!el) return null; el.classList.toggle('is-crowned', !!on);
  const old = el.querySelector(':scope > .crown-badge'); if(!on){ if(old) old.remove(); return el; }
  if(!old){ const d = getCardDefs()[(rc && rc.defId) || el.getAttribute('data-defid')] || {}; el.insertAdjacentHTML('beforeend', trCrownHTML({crowned: true}, d)); }
  return el; }
function setDangerFrom(v){ try{ localStorage.setItem(DANGER_FROM_KEY, v); localStorage.removeItem(DANGER_STATE_KEY); }catch(e){} }
function en20StatusFx(ev, el, rc){ try{
  const k = ev.kind; if(!/^en20|^crosswind$/.test(k || '')) return;
  if(k === 'en20Soak'){ if(rc) rc.water = ev.total; if(el && fix9WetShown()) floatText(el, '💧', 'buff'); }
  else if(k === 'en20Dry'){ if(rc) rc.water = ev.total; if(el && fix9WetShown()) floatText(el, '−💧', 'debuff'); }
  else if(k === 'en20Ignite'){ if(rc) rc.burn = ev.total; if(el) floatText(el, '🔥 ' + TX('ui.eng20-float-burn'), 'debuff'); }
  else if(k === 'en20Douse'){ if(rc) rc.burn = 0; if(el) floatText(el, '💧 ' + TX('ui.eng20-float-douse'), 'heal'); }
  else if(k === 'en20Thaw'){ if(rc){ rc.frozen = 0; rc.permafrost = 0; } if(el) floatText(el, '🔥 ' + TX('ui.rules2-float-thaw'), 'buff'); }
  else if(k === 'en20Roll'){ if(rc) rc.wait = (rc.wait||0) + (ev.amount||1); if(el){ floatText(el, '🤸 ' + TX('ui.eng20-float-roll'), 'quick'); try{ if(hasGsap() && !reducedMotion() && fxAtLeast('low')) gsap.fromTo(el, {rotation:0}, {rotation:360, duration:.6, ease:'power2.inOut', clearProps:'rotation'}); }catch(e){} } }
  else if(k === 'en20Glean'){ (ev.from || []).forEach(f=>{ const r = matchState && matchState.replayCards && matchState.replayCards[f.uid]; if(r) r.sk2Berries = 0; const fe = boardCardEl(f.uid); if(fe) floatText(fe, '🫐−' + f.n, 'debuff'); }); if(el) floatText(el, '🫐→💠' + ev.amount, 'buff'); }
  else if(k === 'en20LumberFeast'){ if(rc){ rc.atk = (rc.atk||0) + ev.amount; rc.hp = (rc.hp||0) + ev.amount; rc.maxHp = (rc.maxHp||0) + ev.amount; } if(el) floatText(el, `🪵−${ev.amount} +${ev.amount}/+${ev.amount}`, 'buff'); try{ updateCardAtkDisplay(ev.targetUid); updateCardHpDisplay(ev.targetUid); }catch(e){} }
  else if(k === 'crosswind'){ if(el) floatText(el, '🌬️ +0/' + ev.amount, 'buff'); }
  updateCardStatusDisplay(ev.targetUid);
}catch(e){} }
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
function hidePitchBadge(){
  const z = document.getElementById('dropDiscard'); if(!z) return;
  z.classList.remove('pitch-ready', 'pitch-spent'); z.querySelectorAll('.pitch-badge').forEach(b=> b.remove());
}
function positionResourceTipAbove(targetEl, cx, cy){
  const tip = document.getElementById('graveyardDragTip');
  if(!tip) return;
  if(cx!=null && cy!=null){
    tip.hidden = true;
    const z = document.getElementById('dropDiscard'); if(z) z.classList.add('pitch-hot');
    return;
  }
  if(!targetEl) return;
  const r = targetEl.getBoundingClientRect();
  tip.style.left = (r.left + r.width/2) + 'px';
  tip.style.top = (r.top - 6) + 'px';
}
async function discardCardByUid(uid, at){
  const m = matchState; if(!m||m.resolving) return;
  if(!pitchAllowedIn(m)) return;
  if(m.mode==='tutorial' && coachOpen && coachOpen.tip && coachOpen.tip.id==='g-play'){ denyShake(document.querySelector(`.card-tile[data-handuid="${uid}"]`) || document.getElementById('dropDiscard')); try{ const b = coachOpen.el; b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); }catch(e){} return; }
  if(m.awaitingPass) return;
  if(m._committing || m._upkeep || m._alliesOpening){ denyShake(document.querySelector(`.card-tile[data-handuid="${uid}"]`) || document.getElementById('dropDiscard')); return; }
  if(m.coop){ gdClaim({kind:'pitch', uid}); return; }
  recordFightAction(m, {a:'discard', uid});
  if(m.mode==='liveRanked'){
    if(m.liveRole==='peer'){
      if(activePlayerId(m)!==m.liveMySeat) return;
      sendLiveIntent({type:'discardCard', fromSeat:m.liveMySeat, uid});
      return;
    }
    if(!m.liveReplaying && activePlayerId(m)!==m.liveMySeat) return;
  }
  const activePid = activePlayerId(m);
  const me = m.players[activePid];
  const idx = me.hand.findIndex(h=>h.uid===uid);
  if(idx===-1) return;
  if(me.discardUsedThisTurn){
    denyShake(document.querySelector(`.card-tile[data-handuid="${uid}"]`) || document.getElementById('dropDiscard'));
    if(activePid === viewerHandPid(m) && m.pitchNagRound !== m.round){ m.pitchNagRound = m.round; try{ playDialogue(loadFactionChoice() === 'hummingbirds' ? 'pitch_spent_h' : 'pitch_spent_o'); }catch(e){} }
    return;
  }
  const dc = me.hand[idx];
  const dcDef = getCardDefs()[dc.defId];
  const pitchTile = document.querySelector(`#handStrip .card-tile[data-handuid="${CSS.escape(String(uid))}"]`);
  const pitchEv = [];
  let pr = null; try{ if(m.engine && m.engine.pitchCard) pr = m.engine.pitchCard(m.players, m.sideOf, activePid, dc, m.stats, pitchEv); }catch(e){ console.warn('pitchCard', e); }
  if(!pr){
    if(me.hand[idx] === dc) me.hand.splice(idx, 1); me.graveyard.push({defId:dc.defId});
    const y0 = pitchYieldOf(dc.defId); me[(PITCH_RESOURCE_META[y0.resource] || PITCH_RESOURCE_META.lumber).field] = (me[(PITCH_RESOURCE_META[y0.resource] || PITCH_RESOURCE_META.lumber).field]||0) + y0.amount;
    if(me.perks && me.perks.secondPitch) me.perks.secondPitch = false; else me.discardUsedThisTurn = true;
    pr = {resource:y0.resource, amount:y0.amount, darkPoints:0, discardGains:[], rebuild:[]}; }
  const yieldInfo = {resource:pr.resource, amount:pr.amount};
  const meta = PITCH_RESOURCE_META[yieldInfo.resource] || PITCH_RESOURCE_META.lumber;
  const darkPointBonus = pr.darkPoints || 0;
  const onDiscardGains = (pr.discardGains || []).map(g=>{ const gm = PITCH_RESOURCE_META[g.resource] || PITCH_RESOURCE_META.lumber; return {amount:g.amount, glyph:gm.glyph, pillId:gm.pillId}; });
  const onDiscardRebuild = pr.rebuild || [];
  if(m.selectedUid===uid) m.selectedUid = null;
  fightSafe(()=>{
  SoundKit.gold();
  const discardZoneEl = document.getElementById('dropDiscard');
  const gainChips = [];
  if(yieldInfo.amount>0) gainChips.push({amount:yieldInfo.amount, glyph:meta.glyph, pillId:meta.pillId});
  if(darkPointBonus>0) gainChips.push({amount:darkPointBonus, glyph:PITCH_RESOURCE_META.devilry.glyph, pillId:PITCH_RESOURCE_META.devilry.pillId});
  if(onDiscardGains.length) gainChips.push(...onDiscardGains);
  const darkEv = darkPointBonus > 0 ? {type:'devilry', side:m.sideOf(activePid), defId:dc.defId, amount:darkPointBonus, pitch:true} : null;
  m._fx1206Pitch = darkEv;
  if(activePid === viewerHandPid(m) && pitchTile) ui16PitchToGrave(m, pitchTile, {defId: dc.defId, gains: gainChips, at});
  else { if(gainChips.length) resourceGainVfx(discardZoneEl ? discardZoneEl.getBoundingClientRect() : null, gainChips);
  if(gainChips.length) pitchCallout(gainChips, dcDef); if(darkEv){ m._fx1206Pitch = null; fx1206Vfx(darkEv); } }
  pushLog({type:'discard', side:m.sideOf(activePid), defId:dc.defId, resource:yieldInfo.resource, amount:yieldInfo.amount});
  if(darkEv) pushLog(darkEv);
  pitchEv.forEach(ev=>{ try{ pushLog(ev); renderVfxForEvent(ev); }catch(e){} });
  onDiscardRebuild.forEach(ev=>{ try{ pushLog(ev); renderVfxForEvent(ev); }catch(e){} });
  }, 'pitch presentation');
  const handEmpty = me.hand.length===0 && !(activePid === viewerHandPid(m) && leaderSummonableNow(m, me));
  if(handEmpty){
    await afterPlayerAction(activePid);
  } else {
    fightSafe(renderHand, 'renderHand'); fightSafe(renderBoard, 'renderBoard'); fightSafe(updateControlsDisabled); fightSafe(renderHUD, 'renderHUD');
    if(m.mode==='liveRanked') broadcastLiveState();
    if(m.mode!=='sandbox') maybeAutoSkip();
  }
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
function ui16PitchToGrave(m, tile, ev){
  const grave = document.getElementById('dropDiscard');
  const meta = PITCH_RESOURCE_META[ev.resource] || PITCH_RESOURCE_META.lumber, amt = Math.max(0, Number(ev.amount) || 0);
  const gains = ev.gains || (amt > 0 ? [{amount: amt, glyph: meta.glyph, pillId: meta.pillId}] : []);
  const pile = ()=>{ const z = document.getElementById('dropDiscard'); return z && z.isConnected ? z : grave; };
  const land = ()=>{ if(matchState !== m) return; const gz = pile();
    try{ if(gz){ gz.classList.remove('ui16-grave-bump'); void gz.offsetWidth; gz.classList.add('ui16-grave-bump'); setTimeout(()=> gz.classList.remove('ui16-grave-bump'), 520); } }catch(e){}
    try{ if(gains.length){ resourceGainVfx(gz ? gz.getBoundingClientRect() : null, gains); pitchCallout(gains, getCardDefs()[ev.defId]); } else if(!ev.gains) SoundKit.gold(); }catch(e){}
    try{ const d = m._fx1206Pitch; if(d && d.defId === ev.defId){ m._fx1206Pitch = null; fx1206Vfx(d); } }catch(e){} };
  const lvl = (typeof fxLevel === 'function') ? fxLevel() : 'high';
  if(!grave || !document.body.animate || reducedMotion() || lvl === 'none'){ land(); return; }
  const g0 = grave.getBoundingClientRect(); if(!(g0.width > 0)){ land(); return; }
  let r = tile ? tile.getBoundingClientRect() : null; if(!r || !(r.width > 0)) r = {left: g0.left, top: g0.bottom + 10, width: g0.width * .8, height: g0.width};
  if(ev.at && ev.at.x > 0 && ev.at.y > 0) r = {left: ev.at.x - r.width/2, top: ev.at.y - r.height/2, width: r.width, height: r.height};
  const p = tile ? tile.cloneNode(true) : document.createElement('div');
  if(!tile) p.innerHTML = cardTileHTML(getCardDefs()[ev.defId] || {name: ev.defId}, {inPlay: true});
  p.removeAttribute && p.removeAttribute('id'); p.querySelectorAll('[id]').forEach(n=> n.removeAttribute('id'));
  p.classList.add('ui16-pitch-fly'); p.classList.remove('holo-active', 'holo-tilt', 'selected', 'is-selected'); p.setAttribute('aria-hidden', 'true');
  [['position', 'fixed'], ['left', r.left + 'px'], ['top', r.top + 'px'], ['width', r.width + 'px'], ['height', r.height + 'px'], ['margin', '0'], ['box-sizing', 'border-box'], ['pointer-events', 'none'], ['z-index', '1300'], ['transition', 'none'], ['transform-origin', '50% 50%']]
    .forEach(([k, v])=> p.style.setProperty(k, v, 'important'));
  document.body.appendChild(p);
  if(tile) tile.style.visibility = 'hidden';
  const k = 1 / Math.max(.25, Number(m.speedMult) || 1), T = Math.round(UI16_PITCH_MS * k * (lvl === 'low' ? .7 : 1));
  try{ noteMatchFx(T + 50); }catch(e){}
  const fly = ()=>{ const gz = pile(), gr = gz && gz.getBoundingClientRect(), g = gr && gr.width > 0 ? gr : g0;
  const dx = (g.left + g.width/2) - (r.left + r.width/2), dy = (g.top + g.height/2) - (r.top + r.height/2), s1 = Math.max(.25, Math.min(1, (g.width * .78) / r.width));
  const lift = Math.min(90, Math.abs(dx) * .18 + 30);
  const a = p.animate([
    {transform: 'translate(0,0) rotate(0deg) scale(1)', opacity: 1, filter: 'brightness(1)'},
    {transform: `translate(${dx*.5}px, ${dy*.5 - lift}px) rotate(${dx > 0 ? 10 : -10}deg) scale(${(1 + s1)/2})`, opacity: 1, filter: 'brightness(1.05)', offset: .45},
    {transform: `translate(${dx}px, ${dy}px) rotate(${dx > 0 ? 4 : -4}deg) scale(${s1})`, opacity: 1, filter: 'brightness(1.25)', offset: .78},
    {transform: `translate(${dx}px, ${dy + g.height*.18}px) rotate(0deg) scale(${s1*.82})`, opacity: 0, filter: 'brightness(.7)'},
  ], {duration: T, easing: 'cubic-bezier(.35,.0,.25,1)', fill: 'both'});
  let done = false, landed = false; const fin = ()=>{ if(done) return; done = true; p.remove(); }, landOnce = ()=>{ if(landed) return; landed = true; land(); };
  try{ a.ready.then(()=> setTimeout(landOnce, Math.round(T * .78)), landOnce); }catch(e){ setTimeout(landOnce, Math.round(T * .78)); }
  setTimeout(landOnce, T + 1500);
  a.onfinish = ()=>{ landOnce(); fin(); }; setTimeout(fin, T + 2000); };
  if(typeof requestAnimationFrame === 'function') requestAnimationFrame(fly); else setTimeout(fly, 0);
}
function dbgStart(m){
  const game = matchUidOf(m); if(dbgCur && dbgCur.game === game) return;
  const old = dbgLoad().find(g=> g && g.game === game);
  if(old){ dbgCur = old; dbgCur.log.push([Date.now() - old.t0, 'resume', m.round || 0, '', {seed: currentMatchSeed}]); return; }
  const mine = dbgSideCards(m.players[1]), defs = {}; Object.keys(mine).forEach(id=>{ if(/[~@]/.test(id) && matchDefsOverlay[id]) defs[id] = Object.assign({}, matchDefsOverlay[id], {art: undefined}); });
  let castle = null; try{ castle = myCastleDef(); }catch(e){}
  dbgCur = {v: 1, game, at: new Date().toISOString(), t0: Date.now(), build: BUILD_ID, mode: m.mode, node: m.conquestNode ? m.conquestNode.mapId + ':' + m.conquestNode.nodeId : null,
    seed: currentMatchSeed, bm: m.battleMode || null, leader: m.leaderDefId || null, castle, sides: {1: mine, 2: dbgSideCards(m.players[2])}, defs, log: []};
}
function dbgJ(kind, data){ try{
  if(!dbgOn()) return; const m = typeof matchState !== 'undefined' ? matchState : null;
  if(m && m.players && !m.fxLib && !m.testKit) dbgStart(m); if(!dbgCur) return;
  const e = [Date.now() - dbgCur.t0, kind, m ? m.round || 0 : 0, dbgPhase(m)]; if(data !== undefined) e.push(data);
  dbgCur.log.push(e); if(dbgCur.log.length > 4000) dbgCur.log.splice(100, 1000);
  if(!dbgSaveT) dbgSaveT = setTimeout(dbgSave, 1500);
}catch(e){} }
async function dbgGzip(s){ const buf = await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer(), b = new Uint8Array(buf); let t = '';
  for(let i = 0; i < b.length; i += 0x8000) t += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(t); }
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
function liveSwarmBonus(c){ try{ const m = matchState; if(!(m && m.engine && c)) return 0;
  if(m.replayRows && m.replayCards && m.engine.swarmBonusFromAllies){ const u = c.uid, rc0 = m.replayCards[u], defId = c.defId || (rc0 && rc0.defId);
    for(const pid of [1,2]){ const rr = m.replayRows[pid]; if(!rr) continue; const uids = [...(rr.left||[]), ...(rr.center||[]), ...(rr.right||[])];
      if(!uids.some(x=> String(x) === String(u))) continue;
      const allies = uids.filter(x=> String(x) !== String(u)).map(x=>{ const rc = m.replayCards[x] || currentCardByUid(x); return rc && rc.hp > 0 ? {uid:x, defId: rc.defId, cageOf: rc.cageOf} : null; }).filter(a=> a && a.defId);
      return defId ? m.engine.swarmBonusFromAllies({uid:u, defId, hp:1}, allies) : 0; } }
  return m.engine.swarmBonusOf ? m.engine.swarmBonusOf(m.players, c) : 0; }catch(e){ return 0; } }
function atkLabelHTML(eff, base, d){ return `<i class="sg">${atkGlyphOf(d)}</i>${amendNum(eff, base)}`; }
function pl1PoisonLethal(c){ return !!(c && c.hp > 0 && (c.poison|0) > 0 && (c.poison|0) >= c.hp); }
function updateCardHpDisplay(uid){
  try{ const c0 = currentCardByUid(uid), e0 = boardCardEl(uid); if(c0 && e0) e0.classList.toggle('pl1-lethal', pl1PoisonLethal(c0)); }catch(e){}
  const c = currentCardByUid(uid); if(!c) return;
  const el = boardCardEl(uid); if(!el) return;
  const hpSpan = el.querySelector('.stats .hp');
  const smackHeld = (matchState && matchState._smackHeld && matchState._smackHeld[String(uid)]) || 0;
  if(hpSpan) pl2SetStat(hpSpan, hpLabelHTML(c, ui23HeartOf(c, smackHeld), smackHeld));
  el.classList.toggle('is-low-hp', isLowHp(c));
  el.classList.toggle('is-desperado', vfxgDesperado(c) && !el.classList.contains('is-fogged'));
  el.classList.toggle('has-shield', vis3ShieldAmount(c) > 0);
}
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
function glideBoardCardFrom(el, from, toRect){
  if(!el || !from || !el.isConnected || !hasGsap() || gsap.isTweening(el) || el.classList.contains('is-entering')) return;
  const to = toRect || el.getBoundingClientRect(); if(!to.width) return;
  let dx = (from.left + from.width/2) - (to.left + to.width/2), dy = (from.top + from.height/2) - (to.top + to.height/2);
  const s = from.width / to.width;
  if(Math.abs(dx) < 3 && Math.abs(dy) < 3 && Math.abs(s - 1) < 0.02) return;
  if(Math.abs(dx) > Math.max(240, to.width*4) || Math.abs(dy) > to.height*1.5) return;
  const sc = (el.closest && el.closest('#battlefieldInner') && typeof battlefieldScale === 'number' && battlefieldScale > 0) ? bfEffScale() : 1;
  dx /= sc; dy /= sc;
  const d = Math.min(.34, .16 + Math.hypot(dx, dy)/2000 + Math.abs(s - 1)*.4);
  gsap.fromTo(el, {x:dx, y:dy, scale:Math.max(.6, Math.min(1.6, s))}, {x:0, y:0, scale:1, duration:layoutSec(sharpBoard() ? Math.min(.22, d) : d)  , ease:'power2.out', clearProps:'transform,translate,rotate,scale'});
}
function settleStrayBoardCards(waited){
  try{ window.snapGuardWake && window.snapGuardWake(); }catch(e){}
  const m = matchState, alive = new Set();
  if(m && m.players) [1,2].forEach(pid=> ['left','center','right'].forEach(sd=> (m.players[pid].row[sd]||[]).forEach(c=> alive.add(String(c.uid)))));
  document.querySelectorAll('.board-card.burning, .board-card.bleeding, .board-card.falling').forEach(el=>{
    if(!alive.has(String(el.dataset.uid))) return;
    el.classList.remove('burning', 'bleeding', 'bleed-bleed', 'bleed-poison', 'bleed-cold'); el.querySelectorAll(':scope > .burn-glow, :scope > .bleed-wash').forEach(g=> g.remove());
    el.classList.remove('falling'); const ft = el.querySelector('.card-tile');
    if(hasGsap()){ gsap.set(el, {clearProps:'scale,y,opacity'}); if(ft) gsap.set(ft, {clearProps:'transform,filter,opacity'}); }
  });
  let deferred = false;
  const rowBusy = row=> hasGsap() && [...row.children].some(c=> c.style.position==='absolute' && (gsap.isTweening(c) || c.classList.contains('is-entering')));
  document.querySelectorAll('#rowMine .board-card, #rowEnemy .board-card').forEach(el=>{
    if(hasGsap() && gsap.isTweening(el)) return;
    if(flippingEls.get(String(el.getAttribute('data-uid'))) === el){ if((waited||0) < 72) deferred = true; return; }
    if(el.parentNode && rowBusy(el.parentNode) && (waited||0) < 72){ deferred = true; return; }
    const pinned = el.style.position==='absolute' || el.style.left || el.style.top;
    const tf = el.style.transform;
    if(pinned || (tf && tf!=='none' && !/^translate\(0(px)?, 0(px)?\)$/.test(tf))){
      if(hasGsap()){ const before = el.getBoundingClientRect(); gsap.set(el, {clearProps:'position,left,top,width,height,transform,x,y,rotation,scale'}); glideFromRect(el, before); }
      else { el.style.position=''; el.style.left=''; el.style.top=''; el.style.width=''; el.style.height=''; el.style.transform=''; }
    }
  });
  document.querySelectorAll('#rowMine .board-card .card-tile, #rowEnemy .board-card .card-tile').forEach(t=>{
    if(hasGsap() && gsap.isTweening(t)) return; const st = t.style;
    if((st.transform && st.transform !== 'none') || st.scale || st.translate) { if(hasGsap()) gsap.set(t, {clearProps:'transform,scale,translate,x,y,scaleX,scaleY'}); else { st.transform = ''; st.scale = ''; st.translate = ''; } }
  });
  if(deferred) requestAnimationFrame(()=> settleStrayBoardCards((waited||0) + 1));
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
function matchHasMoonCards(m){ return matchHasDefWhere(m, '_hasMoon', e=> e.moonborn || e.fullMoon || e.fullMoonGrant || (e.transform && transformCondsOf(e.transform).includes('fullmoon'))); }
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
function fieldEnvBiome(key){ if(FIELD2_BIOME[key]) return FIELD2_BIOME[key]; if(/^fk-/.test(key)) return (FIELD_KIND_LOOK[key.slice(3)] || [0, 'forest'])[1];   return key === 'dark' ? 'cave' : (key === 'gale' || key === 'wind') ? 'alpine' : /tide|Spout/i.test(key) ? 'water' : /frost/.test(key) ? 'tundra' : (key === 'night' || key === 'twilight' || key === 'misty') ? 'cave' : 'ash'; }
function tideSceneY(k){ return k === 'ebb' ? `calc(100% - ${12 - TIDE_EBB_OFFSET}px)` : (k === 'flow' || k === 'high') ? `-${TIDE_FLOOD_LIFT}px` : TIDE_SCENE_Y[k]; }
function matchNumberOf(m){
  if(m._matchNo) return m._matchNo;
  let n = 0; try{ n = +localStorage.getItem(MATCH_NO_KEY) || 0; }catch(e){}
  n++; try{ localStorage.setItem(MATCH_NO_KEY, String(n)); }catch(e){}
  return (m._matchNo = n);
}
function triggerLessonTip(m){
  if(!m || m.over || m.mode === 'tutorial' || m.mode === 'sandbox' || m.adminTest || m.fxLib) return null;
  const next = TRIGGER_LESSON.find(t=> !coachSeen.has(t.id)); if(!next) return null;
  return triggerLessonChip(m) ? next : null;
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
function battleEditCardId(el){
  const defs = getCardDefs(); let id = el && el.getAttribute('data-defid'); if(!id) return null;
  if(!defs[id]){ const ov = (typeof matchDefsOverlay !== 'undefined' && matchDefsOverlay && matchDefsOverlay[id]) || null; id = (ov && ov.derivedFrom) || String(id).split('~')[0]; }
  return defs[id] ? id : null;
}
function avatarTitleLabel(av){ return (AVATAR_TITLES.find(t=>t.id===av.title) || AVATAR_TITLES[0]).label; }
function ui16LookName(kind, id){ return TX('ui.ui16-' + kind + '-' + ui16LookOf(kind, id).id); }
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
function cos2HintText(s, it){
  s = s || {}; const n = s.map != null ? s.map : (it ? it.map : null), aid = s.id || s.achievement, ad = aid ? ACHIEVEMENT_DEFS.find(x=> x.id === aid) : null;
  switch(s.kind){
    case 'mapClear': return TX('ui.cos2-hint-map', {n});
    case 'bossFirst': return TX('ui.cos2-hint-boss', {n});
    case 'skirmish': return TX('ui.cos2-hint-skirmish', {n});
    case 'pack': return TX('ui.cos2-hint-pack', {n});
    case 'level': return TX('ui.cos2-hint-level', {n: s.level});
    case 'achievement': return ad ? TX('ui.cos2-hint-ach', {name: _t(ad.title)}) : TX('ui.cos2-hint-later');
    case 'arena': return s.rank ? TX('ui.cos2-hint-rank', {rank: _t(s.rank.charAt(0).toUpperCase() + s.rank.slice(1))}) : TX('ui.cos2-hint-later');
    case 'raid': return TX('ui.rp1-hint-raid');
    case 'laurels': return TX('ui.econ4-hint', {n: s.price});
    case 'expedition': { const what = String(s.detail || '').replace(/^[^:,]*[:,] /, '');
      return s.from === 'level' ? TX('ui.ex5-lv', {n: s.level}) : TX(s.from === 'achievement' ? 'ui.ex5-hint-ach' : 'ui.ex5-hint-tree', {name: _t(what)}); }
    default: return TX('ui.cos2-hint-later');
  }
}
function econ4Buy(id){
  const r = COS.buy(id, {have: econ4Laurels, spend: n=>{ if(econ4Laurels() < n) return false; myCurrencies.laurels = econ4Laurels() - n; saveCurrencies(); return true; }});
  if(r.ok){ const it = COS.item(id); try{ showToast(TX('ui.econ4-bought', {name: it.name}), 'good'); }catch(e){} try{ SoundKit.reward && SoundKit.reward(); }catch(e){} }
  return r;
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
function cos2Host(){ const o = document.getElementById('cos2Overlay'); return o && !o.hidden ? o : document.getElementById('cos2Inline'); }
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
function p3Landed(el){
  if(!el || !fxAtLeast('low') || reducedMotion()) return;
  const t = el.querySelector('.card-tile.p3-skin'); if(t){ t.classList.remove('p3-pulse'); void t.offsetWidth; t.classList.add('p3-pulse'); setTimeout(()=> t.classList.remove('p3-pulse'), 400); }
  const a = (p3SideLook(el) || {}).arrival; if(a && window.FX && FX.V && FX.V.cardArrival) FX.V.cardArrival(el, p3Slug(a), p3FxOpts()); }
function p3Farewell(el){
  const f = el && fxAtLeast('low') && !reducedMotion() ? (p3SideLook(el) || {}).farewell : null; if(!f || !window.FX || !FX.V || !FX.V.cardFarewell) return -1;
  const c = FX.V.centre(el.querySelector('.card-tile') || el); if(!c.w) return -1;
  const now = performance.now(), at = Math.max(now, p3FarewellAt), wait = Math.round(at - now); p3FarewellAt = at + 500;
  FX.V.later(()=> FX.V.cardFarewell(c, p3Slug(f), p3FxOpts()), wait); return wait; }
async function showNextTurnBanner(){
  const battlefield = document.querySelector('.battlefield');
  if(!battlefield) return;
  const el = document.createElement('div');
  el.className = 'next-turn-sign';
  el.textContent = 'NEXT TURN';
  battlefield.appendChild(el);
  const mult = (matchState && matchState.speedMult) || 1;
  const ms = Math.max(500, Math.round(900/mult));
  await sleep(ms);
  el.classList.add('next-turn-sign-out');
  setTimeout(()=> el.remove(), 220);
}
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
function unlockedMapIds(){ const p = loadConquestProgress(); return CONQUEST_MAPS.filter(m=> isMapUnlocked(m, p)).map(m=>m.id); }
function snapshotUnlocks(){ return {fights: visibleFightKeys(), maps: unlockedMapIds(), av: avatarUnlockIds()}; }
function towerResultsFloor(m){
  if(!m || !m.conquestNode) return 0;
  let r = null; try{ r = findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId); }catch(e){}
  return r && r.node && r.node.tower ? (r.node.floor | 0) : 0;
}
function collectionRarityFloor(level){
  let row = DECK_PROMPT_FLOORS[0];
  DECK_PROMPT_FLOORS.forEach(r=>{ if((level || 0) >= r.level) row = r; });
  return row.floor == null ? Infinity : Math.max(0, RARITY_TIER_BANDS.indexOf(row.floor));
}
function rewardCastleDrops(m){ return ((m && m.conquestCastleDrops) || []).filter(x=> x && CHARACTER_DEFS[x.id]); }
function res3EggCardId(kind){ const id = 'egg-' + (EGG_KINDS[kind] ? kind : 'woodland'); return getCardDefs()[id] ? id : null; }
function rewardsCheer(){
  const row = document.querySelector('.rw-cheer'); if(!row || !hasGsap()) return;
  try{ if(SoundKit.coin) SoundKit.coin(); }catch(e){}
  const canAnimate = typeof Element !== 'undefined' && !!Element.prototype.animate;
  setTimeout(()=>{
    const frag = document.createDocumentFragment(), sparks = [];
    for(let i=0;i<16;i++){
      const s = document.createElement('span'); s.className = 'rw-spark'; s.textContent = ['✨','🍁','⭐','✨'][i%4]; frag.appendChild(s);
      const ang = Math.random()*Math.PI*2, d = 40+Math.random()*70; sparks.push([s, Math.cos(ang)*d, Math.sin(ang)*d*0.6-20, 900 + Math.random()*400]);
    }
    if(!row.isConnected) return; row.appendChild(frag);
    sparks.forEach(([s, dx, dy, ms])=>{
      if(!canAnimate){ s.remove(); return; }
      const a = s.animate([{transform:'translate(0px, 0px) scale(.5)', opacity:1}, {transform:`translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(1.2)`, opacity:0}], {duration:ms, easing:'cubic-bezier(.33,1,.68,1)', fill:'forwards'});
      a.onfinish = ()=> s.remove(); });
  }, 900);
  if(!fxAtLeast('med')) return;
  const pillRects = new Map(); let pillRectsOn = true;
  const pills = [...row.querySelectorAll('.rw-cur')];
  const livePillOf = (pill, cur)=>{ if(pill.isConnected) return pill; const p2 = cur && document.querySelector(`.winloss-conquest-rewards .rw-cur[data-cur="${cur}"]`); return p2 || null; };
  const readPills = ()=>{ if(!pillRectsOn) return; pills.forEach(pill=>{ const cur = pill.getAttribute('data-cur'), p = livePillOf(pill, cur); pillRects.set(pill, p ? {p, r: p.getBoundingClientRect()} : null); }); };
  gsap.ticker.add(readPills, false, true);
  gsap.delayedCall(0.75 + pills.length*0.25 + 8*0.09 + 0.2, ()=>{ pillRectsOn = false; gsap.ticker.remove(readPills); });
  pills.forEach((pill, pi)=>{
    const glyph = (EmojiStyle.textOf(pill).trim().match(/^\S+/) || ['🪙'])[0];
    const n = 8;
    for(let i = 0; i < n; i++){
      const t0 = 0.75 + pi*0.25 + i*0.09;
      gsap.delayedCall(t0, ()=>{
        const got = pillRects.get(pill); if(!got) return; const p = got.p, pr = got.r; if(!pr.width || pr.bottom < 0 || pr.top > innerHeight) return;
        const c = document.createElement('span'); c.className = 'coin-drop'; c.textContent = glyph; c.setAttribute('aria-hidden','true');
        document.body.appendChild(c);
        const x = pr.left + pr.width*(0.2 + Math.random()*0.6), y = pr.top + pr.height/2;
        const x0 = x + (Math.random()*60 - 30), y0 = y - 140 - Math.random()*60, r0 = Math.random()*180 - 90;
        const landed = ()=>{ c.remove(); if(canAnimate && p.isConnected) p.animate([{scale:'1.12'}, {scale:'1'}], {duration:180, easing:'cubic-bezier(.33,1,.68,1)'});
          try{ if(i % 2 === 0 && SoundKit.coin) SoundKit.coin(); }catch(e){} };
        if(!canAnimate){ landed(); return; }
        const tf = (tx, ty, r, sc)=> `translate(-50%, -50%) translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) rotate(${r.toFixed(1)}deg) scale(${sc})`;
        const a = c.animate([{transform:tf(x0, y0, r0, .9), opacity:0}, {transform:tf(x, y, 0, .6), opacity:1}], {duration:420, easing:'cubic-bezier(.32,0,.67,0)', fill:'forwards'});
        a.onfinish = landed;
      });
    }
  });
}
function creativityTip(n){ return TX('ui.creativity-tip', {n}); }
function sk3Vfx(ev){
  if(!ev || ev.type !== 'statusFx' || !matchState) return; const m = matchState;
  const rc = m.replayCards && ev.targetUid != null ? m.replayCards[ev.targetUid] : null, el = boardCardEl(ev.targetUid);
  const fl = (txt, cls)=>{ if(el) try{ floatText(el, txt, cls); }catch(e){} };
  const refresh = ()=>{ try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} };
  const f = SK3_STATUS_FIELD[ev.kind];
  if(f){ if(rc) rc[f] = ev.total != null ? ev.total : Math.max(rc[f]||0, ev.amount||1); fl(ev.ink ? '🦑🌫️'   : ({silence:'🚫', stymie:'⏸️', exhaust:'😫', petrify:'🪨', magnet:'🧲', stench:'🦨', smokeScreen:'🌫️', vulnerable:'⚡'})[ev.kind] + ' ' + (ev.amount||''), 'debuff'); refresh(); return; }
  if(ev.kind === 'exhaustSpent' || ev.kind === 'stenchWash'){ if(rc) rc[ev.kind === 'exhaustSpent' ? 'exhaust' : 'stench'] = ev.total || 0; fl(ev.kind === 'exhaustSpent' ? '😫 ✗' : '💧 −' + (ev.amount||1), 'quick'); refresh(); return; }
  if(ev.kind === 'corpsefeed' || ev.kind === 'graveCall'){ fl(`+${ev.amount||0}/+${ev.amount2||0}`, 'heal'); return; }
  if(ev.kind === 'duplicate'){ fl('👥', 'quick'); return; }
}
function ui32FieldLog(ev, nm){
  const k = ev && ev.kind, n = ev && ev.amount, t = ()=> nm(ev.targetDefId);
  switch(k){
    case 'en20Soak': return ev.tide ? {cls:'', text: TX(UI32_LOG_FIELD.tide), fieldKey:'tide'} : {cls:'', text: TX('ui.ui32-log-soak', {name: t(), n: ev.total != null ? ev.total : n})};
    case 'en20Dry': return ev.drain ? {cls:'', text: TX(UI32_LOG_FIELD.drain), fieldKey:'drain'} : {cls:'', text: TX('ui.ui32-log-dry', {name: t(), n: ev.total != null ? ev.total : 0})};
    case 'en20Douse': return {cls:'', text: TX('ui.ui32-log-douse', {name: t()})};
    case 'en20Ignite': return {cls:'', text: TX('ui.ui32-log-ignite', {name: t(), n: ev.total != null ? ev.total : n})};
    case 'en20Roll': return {cls:'', text: TX('ui.ui32-log-roll', {name: t(), n: n || 1})};
    case 'en20Thaw': return {cls:'', text: TX('ui.rules2-log-thaw', {name: t()})};
    case 'en20Glean': return {cls:'heal', text: TX('ui.ui32-log-glean', {name: t(), n: n || 0})};
    case 'crosswind': return {cls:'', text: TX('ui.ui32-log-cross', {n: n || 0}), fieldKey:'cross'};
    case 'en20LumberFeast': return {cls:'gold', text: TX('ui.ui32-log-feast', {name: t(), n: n || 0})};
  }
  return null;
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
function boardCardEl(uid){ return document.querySelector(`.board-card[data-uid="${uid}"]`); }
function playLandingImpact(uid){
  try{ window.snapGuardWake && window.snapGuardWake(); }catch(e){}
  const el = boardCardEl(uid); if(!el) return;
  el.classList.add('landing-impact');
  setTimeout(()=>{ el.classList.remove('landing-impact'); settleRestPose(el);   }, 300);
  pushNeighborCards(el, {distance:8, durationMs:220});
  waterRippleAt(el);
  try{ const rc = matchState && matchState.replayCards && matchState.replayCards[uid]; vfx7Land(el, (rc && rc.maxHp) || 0); }catch(e){}
  try{ p3Landed(el); }catch(e){}
}
function armOnFrames(fn){ try{ requestAnimationFrame(()=> requestAnimationFrame(()=>{ try{ fn(); }catch(e){} })); }catch(e){ try{ fn(); }catch(_){} } }
function allyTrailDot(x, y){
  const d = document.createElement('i'); d.className = 'ally-trail-dot'; d.setAttribute('aria-hidden', 'true');
  d.style.cssText = `left:${x}px; top:${y}px;`; document.body.appendChild(d); setTimeout(()=> d.remove(), 520);
}
function playEarthquake(tier){
  const el = document.querySelector('.battlefield');
  if(!el) return;
  el.classList.remove('earthquake', 'earthquake-big'); void el.offsetWidth;
  el.classList.add('earthquake'); if(tier >= 4) el.classList.add('earthquake-big');
  setTimeout(()=> el.classList.remove('earthquake', 'earthquake-big'), 500);
}
function fxHostAt(el, ms, at){
  const r = ui23Rect(at) || ui23Rect(el && el.getBoundingClientRect && el.getBoundingClientRect()), h = document.createElement('div');
  h.className = 'fx-float-host'; h.setAttribute('aria-hidden', 'true');
  if(!r) return h;
  h.dataset.row = el && el.closest && el.closest('#rowEnemy, [data-row="enemy"]') ? 'enemy' : 'mine';
  h.style.cssText = `position:fixed; left:${r.left}px; top:${r.top}px; width:${r.width}px; height:${r.height}px; pointer-events:none; z-index:70;`;
  const cam = el && el.closest && el.isConnected ? el.closest('#battlefieldInner') : null;
  if(!(cam && fx9CamHost(cam, h, r))) document.body.appendChild(h); setTimeout(()=> h.remove(), ms || 1900);
  return h;
}
function uip1DefOf(el){ const q = el && (el.dataset && el.dataset.defid ? el : el.querySelector && el.querySelector('[data-defid]')); return q ? q.dataset.defid : null; }
function uip1RiseSound(el){ try{ const d = getCardDefs()[uip1DefOf(el)]; if(!d || !uip1Riser(d.id)) return; (d.subtype === 'undead' && SoundKit.boneClatter ? SoundKit.boneClatter : SoundKit.bushRustle || SoundKit.skitterPatter)(); }catch(e){} }
function FX7_C(x, y, sc, op){ return {transform:`translate(${x}px, ${y}px) scale(${sc})`, opacity:op}; }
function trueSightVfx(el){ fx7Run(el, 1200, (add, r)=>{ const cx = r.width/2 - 22, cy = r.height*.4;
  add('eye', `left:${cx}px; top:${cy}px;`, [{transform:'scaleY(.08)', opacity:0}, {transform:'scaleY(1)', opacity:1, offset:.2}, {transform:'scaleY(1)', opacity:1, offset:.78}, {transform:'scaleY(.08)', opacity:0}], {still:true, ms:1000, peak:.95});
  add('pupil', `left:${r.width/2 - 5}px; top:${cy + 7}px;`, [{transform:'translateX(0)', opacity:0}, {transform:'translateX(-9px)', opacity:1, offset:.3}, {transform:'translateX(9px)', opacity:1, offset:.6}, {transform:'translateX(0)', opacity:0}], {ms:1000});
  add('ring', `left:${r.width/2 - 30}px; top:${cy - 18}px; --c:#ffd56e;`, [FX7_C(0, 0, .4, 0), Object.assign(FX7_C(0, 0, 1, .8), {offset:.4}), FX7_C(0, 0, 1.6, 0)], {ms:900, delay:200}); }); }
function oreClangVfx(el){ fx7Run(el, 1000, (add, r)=>{ const cx = r.width/2, cy = r.height*.5;
  add('ring', `left:${cx - 30}px; top:${cy - 30}px; --c:#8fb0d8;`, [FX7_C(0, 0, .3, .9), FX7_C(0, 0, 1.5, 0)], {still:true, ms:600, peak:.7});
  for(let i = 0; i < 3; i++){ const dx = (i - 1)*r.width*.26;
    add('ore', `left:${cx - 7}px; top:${cy - 7}px;`, [FX7_C(0, 0, .3, 0), Object.assign(FX7_C(dx*.6, -r.height*.22 - (i % 2)*8, 1.1, 1), {offset:.35, easing:'ease-in'}), Object.assign(FX7_C(dx, -r.height*.02, 1, 1), {offset:.7}), FX7_C(dx, 4, .8, 0)], {ms:760, delay:i*70}); } }); }
function fx9Piece(host, cls, css){ const i = document.createElement('i'); i.className = 'fx9 fx9-' + cls; if(css) i.style.cssText = css; host.appendChild(i); return i; }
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
function arrowFlightMs(){ const mult = (matchState && matchState.speedMult) || 1; return Math.max(120, Math.round(380 / mult)); }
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
function dnModKey(mods, blocked, dmg){
  const m = Array.isArray(mods) ? mods : [];
  if(m.includes('immune') && !(dmg > 0)) return 'immune';
  if(blocked && !(dmg > 0)) return 'blocked';
  if(m.includes('fragile')) return 'fragile';
  if(m.includes('weak') || m.includes('shocked') || m.includes('vulnerable')  ) return 'weak';
  if(m.some(k=> DN_REDUCED.includes(k))) return 'reduced';
  return null;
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
function dnMarkSoundKey(mods, blocked, dmg){
  const m = Array.isArray(mods) ? mods : [], k = dnModKey(m, blocked, dmg);
  if(!k) return null;
  if(k === 'blocked') return m.includes('shield') && !m.includes('armor') ? 'shield' : 'blocked';
  if(k === 'weak') return m.includes('weak') || m.includes('vulnerable') ? 'weak' : 'shocked';
  if(k === 'reduced') return DN_MARK_REDUCED_ORDER.find(x=> m.includes(x)) || 'armor';
  return k;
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
function killMarkVfx(targetEl, attUid){
  if(!targetEl || attUid == null || reducedMotion() || !fxAtLeast('low')) return;
  const r = targetEl.getBoundingClientRect(); if(!r.width) return;
  const old = killMarks.get(String(attUid)); if(old){ try{ old.el.remove(); old.done(); }catch(e){} killMarks.delete(String(attUid)); }
  const x = document.createElement('div'); x.className = 'kill-mark'; x.textContent = '✖'; x.setAttribute('aria-hidden', 'true');
  const cx = r.left + r.width/2, cy = r.top + r.height*0.45, H = 17;
  x.style.transform = `translate(${(cx - H).toFixed(1)}px, ${(cy - H).toFixed(1)}px)`; document.body.appendChild(x);
  const rec = {el:x, x:cx, y:cy, launched:false, done:null}; rec.promise = new Promise(res=> rec.done = res);
  killMarks.set(String(attUid), rec);
  const pop = Math.max(60, Math.round(140 / ((matchState && matchState.speedMult) || 1)));
  try{ x.animate([{transform:`translate(${(cx - H).toFixed(1)}px, ${(cy - H).toFixed(1)}px) scale(.2) rotate(-25deg)`, opacity:0}, {transform:`translate(${(cx - H).toFixed(1)}px, ${(cy - H).toFixed(1)}px) scale(1.3) rotate(4deg)`, opacity:1, offset:.6}, {transform:`translate(${(cx - H).toFixed(1)}px, ${(cy - H).toFixed(1)}px) scale(1)`, opacity:1}], {duration:pop, easing:'ease-out', fill:'forwards'}); }catch(e){}
  setTimeout(()=> launchKillMark(attUid), pop + 20);
  setTimeout(()=>{ if(killMarks.get(String(attUid)) === rec){ try{ x.remove(); }catch(e){} killMarks.delete(String(attUid)); rec.done(); } }, 2500);
}
function cleavePlan(events, i){
  const att = String(events[i].attUid); let mi = -1, ri = -1;
  for(let j = i + 1; j < Math.min(events.length, i + 16); j++){ const e = events[j]; if(String(e.attUid) !== att) continue;
    if(mi < 0 && (e.type==='hit' || e.type==='evaded') && !e.sweep && !e.ranged && e.targetUid!=null){ mi = j; continue; }
    if(mi >= 0 && cleaveIsSide(e)){ ri = j; break; } }
  return mi < 0 ? null : {mi, ri};
}
function raidTideStamp(events, m){
  if(!m || !m.raidFull) return events;
  const hits = (events || []).filter(ev=> ev && ev.type === 'fieldTick' && ev.field === 'crushingHit' && ev.uid != null); if(!hits.length) return events;
  const down = raidTideDown(events), bf = document.getElementById('battlefieldEl'), r = bf ? bf.getBoundingClientRect() : null, mult = Math.max(1, m.speedMult || 1);
  hits.forEach(ev=>{ let w = 0; const el = boardCardEl(ev.uid);
    if(el && r && r.height){ const q = el.getBoundingClientRect(), f = Math.max(0, Math.min(.999, ((q.top + q.height / 2) - r.top) / r.height)); w = Math.floor((down ? f : 1 - f) * RAID_TIDE_WAVES); }
    ev._tideWave = w; ev._fxGap = (Number(ev._fxGap) || 0) + Math.round(w * RAID_TIDE_WAVE_MS / mult); });
  return events;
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
function evadeImpactMs(ev){ const A = animMs(), pa = matchState && matchState.pendingArrow; if(ev._cleave) return A.windup; { const q = quickImpactMs(ev); if(q != null) return q; } if(ev.ranged && pa && String(pa.uid) === String(ev.attUid)) return Math.round(A.windup*0.6) + arrowFlightMs(); return A.windup + (ev.ranged ? A.projectile : A.impactPad); }
function drawLightningBolt(ev){
  const b = ev && ev._bolt; if(!b) return;
  try{ SoundKit.shockTone && SoundKit.shockTone(); }catch(e){}
  const t = b.chain[b.chain.length - 1];
  if(b.kind === 'dragonLightning' && t && t.classList){ setTimeout(()=>{ t.classList.add('dragon-struck'); setTimeout(()=> t.classList.remove('dragon-struck'), 700); }, b.ms); }
  if(reducedMotion()) return;
  try{
    if(b.sky){ if(t && window.FX && FX.A && FX.A.stormBolt) FX.A.stormBolt(t, {}); else if(t && window.SkillFX && SkillFX.lightning) SkillFX.lightning(hqTileEl(ev.side) || t, [t], {}); }
    else if(window.SkillFX && SkillFX.lightning && b.chain.length > 1) SkillFX.lightning(b.chain[0], b.chain.slice(1), {cls: b.cls});
  }catch(e){}
}
function eqIsHazardDef(d){ return !!(d && d.cardType === 'spell' && d.hazard); }
function eq2Refresh(uid){
  const m = matchState; if(!m || uid == null) return; const el = boardCardEl(uid); const old = el && el.querySelector(':scope > .eq2-marks'); if(!old) return;
  const rc = m.replayCards && m.replayCards[uid], src = rc || eqLiveUnit(m, uid); if(!src) return;
  const pid = Number(old.getAttribute('data-eq2pid'));
  try{ old.outerHTML = eq2MarksHTML(pid, Object.assign({}, src, {uid, defId: src.defId})); }catch(e){}
  pl2SeatHpBar(el);
}
function eq2LogText(ev, nm){
  switch(ev.type){
    case 'equipBreak': return {cls: '', text: ev.loose ? TX('ui.e10-log-break-loose', {item: nm(ev.equipDefId)}) : TX('ui.eq2-log-break', {unit: nm(ev.defId), item: nm(ev.equipDefId)})};
    case 'equipCrack': return {cls: '', text: ev.loose ? TX('ui.e10-log-crack-loose', {item: nm(ev.equipDefId), n: ev.lives}) : TX('ui.e10-log-crack', {unit: nm(ev.defId), item: nm(ev.equipDefId), n: ev.lives})};
    case 'equipWear': return ev.why === 'hit' ? null : {cls: '', text: TX('ui.eq2-log-wear-acid', {unit: nm(ev.defId), item: nm(ev.equipDefId), n: ev.dur})};
    case 'dive': return {cls: '', text: TX('ui.eq2-log-dive', {unit: nm(ev.attDefId), target: nm(ev.targetDefId), n: ev.bonus})};
    case 'parasiteAttach': return {cls: 'poison', text: TX('ui.eq2-log-attach', {unit: nm(ev.defId), target: nm(ev.targetDefId)})};
    case 'parasiteDrain': return {cls: 'poison', text: ev.gorge ? TX('ui.e10-log-gorge', {unit: nm(ev.defId), target: nm(ev.targetDefId), n: ev.dmg}) : TX('ui.eq2-log-drain', {unit: nm(ev.defId), target: nm(ev.targetDefId), n: ev.dmg})};
    case 'parasiteDrop': return {cls: '', text: ev.placed ? TX('ui.eq2-log-drop', {unit: nm(ev.defId)}) : TX('ui.eq2-log-drop-lost', {unit: nm(ev.defId)})};
    case 'raidStrike': return {cls: '', text: ev.uid == null ? TX('ui.eq2-log-strike-bramble', {name: ev.name, dmg: ev.dmg}) : ev.guard ? TX('ui.eq2-log-strike-guard', {guard: nm(ev.defId), unit: nm(ev.aimDefId), name: ev.name, dmg: ev.dmg}) : TX('ui.eq2-log-strike', {name: ev.name, unit: nm(ev.defId), dmg: ev.dmg})};
  }
  return null;
}
function field2LogText(ev, nm){
  const who = s=> s === 'A' ? 'your' : "the enemy's";
  if(ev.type === 'fieldTick'){
    const fa = fieldAsActive({landslideHit:'landslide', crushingHit:'crushingDepths', lavaSpoutHit:'lavaSpout'}[ev.field]), h = fa ? [fa.icon, fa.name] : FIELD2_HIT[ev.field];
    if(h) return ev.atheist ? {cls:'', text:`✴️ ${nm(ev.defId)} doesn't believe in ley lines: no damage.`} : {cls:'', text:`${h[0]} ${nm(ev.defId)} takes ${dnLogNum(ev.dmg, ev)} from ${h[1]}${ev.roll ? ` (${ev.roll})` : ''}${ev.swimmer ? ' (it swims: half)' : ''}.`};
    switch(ev.field){
      case 'landslide': return {cls:'', text:`🪨 Landslide! Rocks come down on three neighbouring columns: ${ev.amount} damage to every unit there that isn't flying.`};
      case 'crushingDepths': return {cls:'', text:`🫧 The depths press down: ${ev.amount} water damage to every unit (Swimmers take half).`};
      case 'hail': return {cls:'', text:`🌨️ Hail: ${ev.amount} ice damage to every unit.`};
      case 'glassStorm': return {cls:'', text:'💎 The glass-storm buffets every unit (1 each).'};
      case 'lavaSpout': return {cls:'', text:`♨️ Lava bursts up through a column (${ev.amount} fire damage).`};
      case 'leylines': return {cls:'', text:'✴️ The ley lines burn: 1 magic damage to every unit and to both brambles.'};
      case 'leylinesCastle': return {cls:'', text:`✴️ The ley lines burn ${who(ev.side)} bramble: −${ev.dmg}.`};
      case 'consternation': return {cls:'', text:`😰 Consternation: ${ev.count} card${ev.count === 1 ? '' : 's'} in ${who(ev.side)} hand lose ${ev.amount}/${ev.amount}.`};
      case 'mirage': return {cls:'', text: ev.none ? `🪞 A mirage flickers by ${nm(ev.defId)}, but there's no room for it.` : `🪞 A mirage: an Illusion of ${nm(ev.defId)} appears beside it (1/1).`};
      case 'haunted': return {cls:'', text:'👻 Something stirs in the haunted air…'};
      case 'sulphurFumes': return {cls:'', text: ev.count ? `💨 Sulphur fumes roll off the vents: ${ev.count} unit${ev.count === 1 ? '' : 's'} choke (−${ev.amount} Attack this round).` : '💨 Sulphur fumes roll off the vents, but nobody breathes them in.'};
      case 'ashRain': return {cls:'', text:`🌋 Ash rains down: both brambles take ${ev.amount}, and the sun dims.`};
      case 'ashRainCastle': return {cls:'', text:`🌋 Ash settles on ${who(ev.side)} bramble: −${ev.dmg}.`};
      case 'ashy': return {cls:'', text:'🌫️ The eruption leaves the ground Ashy: flyers are grounded and the air is thick (4 rounds).'};
      case 'arrowSlits': return {cls:'', text: ev.none ? '🏹 An arrow from the walls thuds into empty ground.' : `🏹 The walls loose an arrow at ${nm(ev.defId)}.`};
      case 'awash': return {cls:'', text: ev.none ? '〰️ The water swirls over an empty field.' : '〰️ ' + TX('ui.fxaud2-log-currents-n', {n: ev.n, name: nm(ev.defId)})};
      case 'volley': return {cls:'gold', text: ev.side === 'A' ? '🏹 Your allies\u2019 rows strike from behind the line.' : '🏹 The enemy\u2019s back rows strike.'};
      case 'volleyHit': return {cls:'', text:`🏹 ${nm(ev.fromDefId)} (${ev.row === 2 ? 'back' : 'middle'} row) hits ${nm(ev.defId)} for ${dnLogNum(ev.dmg, ev)}.`};
      case 'volleyCastle': return {cls:'', text:`🏹 ${nm(ev.fromDefId)} (${ev.row === 2 ? 'back' : 'middle'} row) hits ${ev.side === 'B' ? 'the enemy' : 'your'} bramble for ${dnLogNum(ev.dmg, ev)}${ev.shielded ? ' (shielded)' : ''}.`};
    }
    return null;
  }
  if(ev.type === 'statusFx' && ev.kind === 'choking') return {cls:'', text:`💨 ${nm(ev.targetDefId)} is Choking: −${ev.amount} Attack this round.`};
  if(ev.type === 'evaded' && ev.reason === 'ashy') return {cls:'', text:`🌫️ ${nm(ev.attDefId)} loses ${nm(ev.targetDefId)} in the ash and misses.`};
  if((ev.type === 'lumber' || ev.type === 'stone') && ev.leylines) return {cls:'gold', text:`✴️ The ley lines: ${ev.side === 'A' ? 'you gain' : 'the enemy gains'} ${ev.amount} ${ev.type === 'stone' ? 'Stone 🪨' : 'Lumber 🪵'}.`};
  if(ev.type === 'statusFx' && ev.kind === 'frightened') return {cls:'', text:(fieldAsActive('haunted') || {icon:'👻'}).icon + ` ${nm(ev.targetDefId)} is Frightened: it won't attack this round.`};
  if(ev.type === 'slipFizzle') return {cls:'', text:`⛸️ ${nm(ev.defId)} slips: its skill fails.`};
  if(ev.type === 'evaded' && ev.reason === 'slippery') return {cls:'', text:`⛸️ ${nm(ev.attDefId)} slips on the ice and misses ${nm(ev.targetDefId)}.`};
  if(ev.type === 'evaded' && ev.reason === 'canopy') return {cls:'', text:`🌳 ${nm(ev.targetDefId)} darts through the branches: ${nm(ev.attDefId)} misses.`};
  if(ev.type === 'skipTurn' && ev.reason === 'frightened') return {cls:'', text:`${nm(ev.defId)} is too frightened to attack. 👻`};
  if(ev.type === 'play' && ev.consterned > 0) return {cls:'', text:`${sideLabel(ev.side)} played ${nm(ev.defId)} (😰 −${ev.consterned}/−${ev.consterned} from Consternation).`};
  if(ev.type === 'spawn' && ev.kind === 'mirage') return {cls:'', text:`🪞 ${nm(ev.defId)} shimmers into being.`};
  if(ev.type === 'undeadHeal') return {cls:'dmg', text: TX('ui.eng26-log-undead-heal', {name: nm(ev.defId), n: dnLogNum(ev.dmg, ev)})};
  if(ev.type === 'undeadCure') return {cls:'', text: TX('ui.eng26-log-undead-cure', {name: nm(ev.defId), n: ev.bleed})};
  if(ev.type === 'statusFx' && ev.kind === 'leaderBoon') return {cls:'gold', text: TX('ui.eng26-log-leader-boon', {name: nm(ev.targetDefId), a: ev.atk, h: ev.hp})};
  if(ev.type === 'bloom' && ev.parasite) return {cls:'poison', text: TX('ui.en7-log-para-bloom', {unit: nm(ev.defId), target: nm(ev.targetDefId)})};
  if(ev.type === 'bloom' && ev.failed) return {cls:'', text: TX('ui.eng9-bloom-fail-log', {name: nm(ev.defId)})};
  if(ev.type === 'bloom') return {cls:'', text: TX(ev.lumber ? 'ui.bl-log-lumber' : 'ui.bl-log', {name: nm(ev.defId), n: ev.lumber||0})};
  if(ev.type === 'reviveGrave') return {cls:'gold', text: TX('ui.eng9-log-revive-grave', {name: nm(ev.defId)})};
  if(ev.type === 'skillSpent') return {cls:'', text: TX('ui.eng9-log-spent', {name: nm(ev.defId)})};
  if(ev.type === 'mulligan') return {cls:'', text: TX('ui.eng28-mulligan-log', {name: nm(ev.defId)})};
  if(ev.type === 'spawn' && ev.kind === 'bloom') return {cls:'', text: ''};
  return null;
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
function qsSinkN(c){ if(!c || !(c.hp > 0) || !matchState || matchState.over) return 0; const fr = matchFieldRules(matchState) || {}; if(!fr.quicksand) return 0;
  const n = fr.quicksand === true ? 2 : (Number(fr.quicksand) > 0 ? Number(fr.quicksand) : 2); if(c.hp >= n) return 0;
  const d = getCardDefs()[c.defId] || {}, e = d.effects || {}; if(e.flying || (Array.isArray(d.archetypes) && d.archetypes.includes('Structure')) || d.type === 'Structure' || d.cardType === 'structure') return 0; return n; }
function funkyBanner(){
  const bf = document.getElementById('battlefieldEl'); if(!bf || !fxAtLeast('low')) return;
  const b = document.createElement('div'); b.className = 'tfx-banner tfx-funky'; b.setAttribute('aria-hidden', 'true');
  b.innerHTML = `${FIELD2.funkySpores.icon} ${textFxHTML(FIELD2.funkySpores.name, 'dance')}`;
  bf.appendChild(b); setTimeout(()=> b.remove(), (window.FX && FX.V ? FX.V.FUNKY_WARP_MS : 900) + 700);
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
function w2LiveCreatures(pl){ return ['left','center','right'].some(s=> (pl.row[s]||[]).some(c=> c && !c.gap && c.hp > 0 && !c.cageOf && !((getCardDefs()[c.defId]||{}).archetypes||[]).includes('Structure'))); }
function en2Ring(x, y, size){ if(!hasGsap()) return; const r = en2Layer('', 'sfx-ring sfx-ring-dust'); gsap.set(r, {x, y, xPercent:-50, yPercent:-50, width:8, height:8, opacity:.95}); gsap.to(r, {width:size||60, height:size||60, opacity:0, duration:.42, ease:'power2.out', onComplete:()=> r.remove()}); }
function en2Knock(el, ang, k){ if(!hasGsap() || !el) return; const t = el.querySelector('.card-tile') || el; k = k || 1; const dx = Math.cos(ang*Math.PI/180)*8*k, dy = Math.sin(ang*Math.PI/180)*8*k;
  gsap.timeline().to(t, {x:dx, y:dy, duration:.06, ease:'power2.out'}).to(t, {x:0, y:0, duration:.4, ease:'elastic.out(1, 0.45)', clearProps:'transform'}); }
function en3BoomMissThrow(ev){
  const a = boardCardEl(ev.uid), t = ev.castle ? hqTileEl(ev.targetSide) : (ev.targetUid != null ? boardCardEl(ev.targetUid) : null); if(!a || !t) return;
  const r = t.getBoundingClientRect(), side = (a.getBoundingClientRect().left + a.getBoundingClientRect().width/2) > (r.left + r.width/2) ? -1 : 1;
  const ghost = document.createElement('div'); ghost.className = 'en3-boom-miss-at'; ghost.setAttribute('aria-hidden', 'true');
  ghost.style.cssText = `position:fixed; left:${r.left + side * r.width * .62}px; top:${r.top + r.height * .1}px; width:${r.width}px; height:${r.height * .8}px; pointer-events:none; opacity:0;`;
  document.body.appendChild(ghost); setTimeout(()=> ghost.remove(), 2600);
  const key = String(ev.uid), go = ()=>{ try{ SoundKit.boomerangWhirr(); }catch(e){}
    if(ev.castle) en2BoomCastleThrow(a, ghost, {flight:420, key});
    else if(window.SkillFX && (SkillFX.boomerangThrow || SkillFX.boomerang)) (SkillFX.boomerangThrow || SkillFX.boomerang)(a, ghost, {flight:420, key}); };
  setTimeout(go, Math.max(0, animMs().windup - 60));
  setTimeout(()=>{ try{ floatText(a, TX('ui.en3-float-boom-miss'), 'quick'); }catch(e){} }, Math.max(0, animMs().windup + 120));
}
function en3RampartVfx(ev){
  const am = animMs(), at = am.windup + am.impactPad, rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
  const dies = !!(rc && (rc.hp||0) - (ev.dmg||0) <= 0);
  try{ vis3RampartStep(ev, at, dies); }catch(e){}
  if(rc) rc.hp = Math.max(0, (rc.hp||0) - (ev.dmg||0));
  setTimeout(()=>{ const u = boardCardEl(ev.uid), c = hqTileEl(ev.side); if(!u) return;
    if(c && hasGsap() && !reducedMotion() && fxAtLeast('low')){ const p = en2Ctr(c), q = en2Ctr(u), L = Math.hypot(q.x - p.x, q.y - p.y), ang = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
      const st = en2Layer('', 'en3-rampart-streak'); gsap.set(st, {x:p.x, y:p.y, width:L, height:6, rotation:ang, transformOrigin:'0% 50%', yPercent:-50, scaleX:0, opacity:1});
      gsap.timeline({onComplete:()=> st.remove()}).to(st, {scaleX:1, duration:.16, ease:'power2.out'}).to(st, {opacity:0, duration:.28}); }
    try{ if(reducedMotion() || !fxAtLeast('low')) shakeEl(u);   tintPulse(u, 'en3-rampart-pulse'); dnFloat(u, ev.dmg||0, {mods: ev.mods}); floatText(u, '🚧', 'buff'); }catch(e){}
    try{ updateCardHpDisplay(ev.uid); }catch(e){} }, at);
}
function fx1206Node(cls, x, y, kf, ms, delay, text, easing){
  const e = document.createElement('div'); e.className = 'fx1206 ' + cls; e.setAttribute('aria-hidden', 'true'); if(text) e.textContent = text;
  e.style.left = x.toFixed(1) + 'px'; e.style.top = y.toFixed(1) + 'px'; document.body.appendChild(e);
  try{ const a = e.animate(kf, {duration:Math.max(60, ms), delay:Math.max(0, delay || 0), easing:easing || 'cubic-bezier(.2,.7,.3,1)', fill:'both'}); a.onfinish = a.oncancel = ()=> e.remove(); }catch(err){ e.remove(); }
  setTimeout(()=> e.remove(), (Math.max(60, ms) + Math.max(0, delay || 0))*4 + 3000);
  return e; }
function fx1206FoeSlot(){ const p = document.getElementById('hudDevilryPillEnemy'); if(p && p.getBoundingClientRect().width) return p;
  const bf = document.getElementById('battlefieldEl'), box = document.getElementById('fieldResEnemy'); if(!bf) return null; const br = bf.getBoundingClientRect(), r = box ? box.getBoundingClientRect() : {width:0, height:0}, w = innerWidth < 700 ? 44 : 60;
  return {x:(r.width > 0 ? r.left : br.left + 12) + w*.6, y:(r.height > 0 ? r.bottom : br.top + 36) + 10 + w*.62}; }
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
function cd1IsSlam(ev, kill){ const d = (ev && ev.dmg) || 0; return !!(ev && ev.type === 'hit' && !ev.armorBlocked && d > 0 && (d >= CD1_SLAM_DMG || kill)); }
function cd1Slam(ev, el, kill){
  if(!el || !cd1IsSlam(ev, kill)) return 0;
  if(!cd1Calm()) hitStop(cd1StopMs(ev.dmg, kill));
  if(vfx7Draws()){ cd1Flash(el, kill); cd1Kick(el, ev.dmg, kill); }
  return 1;
}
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
function av1CineUpkeep(events, m){ const ev = (events || []).find(e=> av1CinePlan(m, av1CineOf(e))); return ev ? av1CinePlay(ev, m) : av1CinePlay(null, m); }
function loadRecentOpponents(){ try{ return JSON.parse(localStorage.getItem(RECENT_OPP_KEY)||'[]') || []; }catch(e){ return []; } }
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
function renderPowerResults(){
  const panel = document.getElementById('ptResultsPanel'); if(!panel || !powerResults) return;
  panel.hidden = false;
  const typeFilter = document.getElementById('ptFilterType');
  const lockFilter = document.getElementById('ptFilterLock');
  const tv = typeFilter ? typeFilter.value : '';
  const lv = lockFilter ? lockFilter.value : '';
  let rows = powerResults;
  if(tv) rows = rows.filter(r=> r.archetypes.includes(tv));
  if(lv==='locked') rows = rows.filter(r=> r.locked);
  else if(lv==='unlocked') rows = rows.filter(r=> !r.locked);
  const cols = [['name','Card'],['archetypes','Type'],['locked','Availability'],['score','Effective Score'],['cost','Lumber Cost'],['lumberGen','Lumber Generated'],['dmgDone','Effective Damage Done'],['dmgTaken','Effective Damage Taken'],['lethalityPct','Lethality Ratio%'],['castleDmgT5','Bramble Damage (Turn 5)']];
  const table = document.getElementById('ptResultsTable');
  table.innerHTML = `<thead><tr>${cols.map(([k,l])=>`<th data-sort="${k}">${l}</th>`).join('')}</tr></thead><tbody>${powerRowsHTML(rows)}</tbody>`;
  table.querySelectorAll('th').forEach(th=> th.addEventListener('click', ()=>{
    const key = th.getAttribute('data-sort');
    rows.sort((a,b)=> typeof a[key]==='string' ? String(a[key]).localeCompare(String(b[key])) : (Number(b[key])-Number(a[key])));
    table.querySelector('tbody').innerHTML = powerRowsHTML(rows);
  }));
}
function simMyriadActive(){
  const ids = getMyriadIds();
  if(!ids.length) return false;
  return ['A','B'].every(side=> ids.every(id=> simDecks[side][id]===1) && Object.keys(simDecks[side]).length===ids.length);
}
function forgeUid(id){ if(!id || forgeCopyPick.id !== id || !forgeCopyPick.uid) return null; return (myCardCopies[id]||[]).some(c=> c && c.uid === forgeCopyPick.uid) ? forgeCopyPick.uid : null; }
function forgeCopyBreakdown(id){
  const m = new Map(); ((typeof myCardCopies !== 'undefined' && myCardCopies[id]) || []).forEach(c=>{ const t = forgeCopyTreatment(c); m.set(t, (m.get(t) || 0) + 1); });
  return [...m.entries()].sort((x, y)=> y[1] - x[1]).map(([t, n])=> t + ' ×' + n).join(', ');
}
function scheduleForgeFlareUp(){
  if(forgeFlareTimer) return;
  forgeFlareTimer = setTimeout(()=>{ forgeFlareTimer = null; if(forgeOnScreen()){ forgeFlareUp(); scheduleForgeFlareUp(); } }, 45000 + Math.random()*30000);
}
function wireForgeMateriaBench(root){
  root.querySelectorAll('[data-fmb]').forEach(b=>{ if(b._fmb) return; b._fmb = 1; b.addEventListener('click', ()=>{
    if(b.dataset.fmb === 'hero'){ switchTab(tabOpen('stomp') ? 'stomp' : 'deck'); return; }
    if(b.dataset.fmb === 'open' || b.dataset.fmb === 'close'){ forgeBenchOpen = b.dataset.fmb === 'open'; renderForge(); return; }
    if(craftMateria()) renderForge();
  }); });
}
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
function renderForge(){
  const root = document.getElementById('view-forge'); if(!root) return;
  setTimeout(()=>{ const r = document.getElementById('view-forge'); if(r){ dressForgePlace(r); wireForgeMateriaBench(r); wireStamina(r, renderForge); } }, 0);
  setTimeout(()=>{ const r = document.getElementById('view-forge'); if(r && !loadDialogueFlags()['seen:forge_cobble_intro'] && r.offsetParent !== null) playDialogue('forge_cobble_intro', {once:true}); }, 700);
  const defs = getCardDefs();
  if(!res3ForgeTabOpen(forgeMode)) forgeMode = 'upgrade';
  let ids = getDraftableIds().filter(id=> !defs[id].locked && !defs[id].token && id!==HERO_ID);
  if(forgeMode==='refine') ids = ids.filter(id=> (myCardCopies[id]||[]).length);
  if(forgeMode==='enchant') ids = ids.filter(id=> cardHasSocket(defs[id]) && (myCardCopies[id]||[]).length);
  if(forgeMode==='fuse') ids = ids.filter(id=> id === forgeSelectedId || fuseSpareCount(id) > 0);
  if(forgeSelectedId && !ids.includes(forgeSelectedId)) forgeSelectedId = null;
  const forgeReady = forgeReadyFor;
  const readyCount = ids.filter(forgeReady).length;
  const q = forgeSearch.trim().toLowerCase();
  let shown = ids.filter(id=> !q || defs[id].name.toLowerCase().includes(q));
  uiStickySave('forge', {filter: forgeFilter, q: forgeSearch, sort: forgeSort, deck: forgeDeckScope});
  if(forgeDeckScope !== 'all'){ const inDecks = forgeDeckIds(forgeDeckScope); shown = shown.filter(id=> inDecks.has(id)); }
  if(forgeFilter==='ready') shown = shown.filter(forgeReady);
  if(forgeFilter==='max') shown = shown.filter(id=> getCardLevel(id)>=10);
  if(forgeFilter==='leveled') shown = shown.filter(forgeLevelled);
  const rIdx = id=> RARITY_TIER_BANDS.indexOf(defs[id].rarity||'common');
  shown.sort(forgeSortCmp(defs, rIdx));
  { const pk = [forgeMode, forgeFilter, q, forgeSort, forgeDeckScope].join('|'); if(pk !== forgePageKey){ forgePageKey = pk; forgePage = 0; } }
  const forgePages = Math.max(1, Math.ceil(shown.length / FORGE_PAGE_SIZE)); if(forgePage >= forgePages) forgePage = forgePages - 1; if(forgePage < 0) forgePage = 0;
  const forgePagerHTML = where=> forgePages > 1 ? `<div class="cx-pager cx-pager-${where} forge-pager" role="navigation" aria-label="Forge pages${where === 'top' ? ' (top)' : ''}"><button type="button" class="btn small" data-forgepage="${forgePage - 1}" ${forgePage === 0 ? 'disabled' : ''}>‹ Back</button>${Array.from({length: forgePages}, (_, i)=> `<button type="button" class="btn small ${i === forgePage ? 'primary' : 'ghost'}" data-forgepage="${i}" aria-current="${i === forgePage ? 'page' : 'false'}">${i + 1}</button>`).join('')}<button type="button" class="btn small" data-forgepage="${forgePage + 1}" ${forgePage >= forgePages - 1 ? 'disabled' : ''}>Next ›</button></div>` : '';
  const pageIds = shown.slice(forgePage * FORGE_PAGE_SIZE, (forgePage + 1) * FORGE_PAGE_SIZE);
  const sel0 = forgeSelectedId ? defs[forgeSelectedId] : null, sel = sel0 && (forgeMode === 'upgrade' || forgeMode === 'fuse') ? forgeCopyDef(forgeSelectedId, sel0) : sel0;
  const L = sel ? forgeCopyLevel(forgeSelectedId, forgeUid(forgeSelectedId)) : 0;
  const maxed = L>=10 || (sel && L >= playerLevelCap(forgeSelectedId));
  const metal = myCurrencies.metal||0;
  root.innerHTML = `
    <!-- 2026-12-25 (UISWARM1-FORGE): no hero box; the sign names the place, each tab's blurb is its tooltip -->
      <div class="forge-wallet" aria-label="Forge currencies">
        <span class="forge-coin dust" title="Magic Dust">✨ ${myCurrencies.dust||0}</span>
        <span class="forge-coin gold" title="Maple Leaves">${mapleLeafIconHTML()} ${myCurrencies.gold||0}</span>
        ${metal ? `<span class="forge-coin metal" title="${escapeAttr(TX('ui.ore1-forge-tip'))}">🔶 ${metal}</span>` : ''}
        ${forgeMode === 'castles' ? `<span class="forge-coin blossoms" data-cur-kind="blossoms" title="${escapeAttr(TX('ui.econ1-blossoms-tip'))}">${CURRENCY_META.blossoms.glyph} ${myCurrencies.blossoms||0}</span>` : ''  }
    </div>
    <div class="forge-modes" role="tablist" aria-label="Forge">${Object.keys(FORGE_MODES).filter(k=> res3ForgeTabShown(k)).map(k=> !res3ForgeTabOpen(k) ? res3ForgeLockedTabHTML(k) : `<button type="button" role="tab" class="chip forge-mode ${forgeMode===k?'on':''} ${k === 'facility' && facilityUpgradeState('forge').ready ? 'has-ready' : ''}${k === 'raid' && forgeRaidAnyReady() ? ' has-ready' : ''  }" data-forgemode="${k}" aria-selected="${forgeMode===k}" title="${escapeAttr(FORGE_MODES[k].blurb)}"><span class="fg-mi" aria-hidden="true">${FORGE_MODES[k].icon}</span> <span>${FORGE_MODES[k].label}</span></button>`).join('')}</div>
    ${forgeMode === 'facility' ? `<div class="facility-upgrades" id="forgeUpgradesTab">${forgeUpgradeHTML() + staminaPanelHTML('forge') + dungeonKeyRingHTML()}</div>` : ''  }
    ${forgeMode==='enchant' ? forgeMateriaBenchHTML() : ''}
    ${forgeMode==='smith' ? blacksmithHTML() : ''}
    ${forgeMode==='castles' ? forgeCastlesHTML() : ''}
    ${forgeMode==='raid' ? forgeRaidHTML() : ''  }
    <div class="forge-layout" ${forgeMode==='smith' || forgeMode==='castles' || forgeMode==='facility' || forgeMode==='raid' ? 'hidden' : ''}>
      <div class="forge-pool-panel">
        <div class="forge-toolbar">${forgeToolbarHTML(readyCount)}</div>
        ${forgePagerHTML('top')}<div class="pool-grid forge-pool show-levels ${forgeFilter==='ready'?'only-ready':''}" id="forgePool">${shown.length ? '' : `<p class="panel-sub forge-empty">${forgeMode==='fuse' && !ids.length ? escapeHtml(TX('ui.fg-fuse-empty-pool')) : forgeFilter==='ready' ? 'Nothing you can afford right now — win a few fights for Dust and Maple Leaves.' : forgeDeckScope !== 'all' ? `No cards ${forgeDeckScope === 'main' ? 'in your main deck' : 'in your decks'} match.` : 'No cards match.'}</p>`}</div>${forgePagerHTML('bottom')}${forgeMode === 'upgrade' ? forgeDisBtnHTML() : ''}
      </div>
      <div class="forge-anvil" id="forgeDetail">${sel ? (forgeMode==='refine' ? refineAnvilHTML(forgeSelectedId, sel) : forgeMode==='fuse' ? fuseAnvilHTML(forgeSelectedId, sel) : forgeMode==='enchant' ? enchantAnvilHTML(forgeSelectedId, sel) : forgeAnvilHTML(forgeSelectedId, sel, L, maxed)) : `
        <div class="forge-anvil-empty">
          <div class="anvil-art" aria-hidden="true"></div>
          <p>${forgeMode==='fuse' ? escapeHtml(TX('ui.fg-fuse-pick')) : 'Pick a card to bring it to the anvil.'}</p>
          ${readyCount && !forgeReadyUsed ? `<button type="button" class="btn small primary" id="forgePickReady">🔨 Show the ${readyCount} I can temper</button>` : ''}
        </div>`}
      </div>
    </div>`;
  const poolEl = document.getElementById('forgePool');
  const tileCls = id=> (id===forgeSelectedId?'selected ':'') + (forgeMode==='refine' ? bestCopyClass(id, defs[id]) : '');
  if(shown.length) poolEl.innerHTML = pageIds.map(id=> `<div class="forge-tile ${forgeReady(id)?'is-ready':''}">${cardTileHTML(defs[id], {extraClass: tileCls(id), size:'full'  })}${forgeReady(id)?`<span class="forge-ready-badge" title="You can do this now">${FORGE_MODES[forgeMode].icon}</span>`:''}${forgeCountBadgeHTML(id)  }</div>`).join('');
  poolEl.querySelectorAll('.card-tile').forEach(el=> el.addEventListener('click', ()=>{ if(forgeBusy) return; const was = forgeSelectedId; forgeSelectedId = el.getAttribute('data-defid'); renderForge();
    if(forgeSelectedId !== was && forgeCopiesWorthASheet(forgeSelectedId)) openForgeCopySheet(forgeSelectedId); }));
  wireForgeCountBadges(poolEl);
  root.querySelectorAll('[data-forge-copy-sheet]').forEach(b=> b.addEventListener('click', ()=>{ if(!forgeBusy) openForgeCopySheet(b.dataset.forgeCopySheet); }));
  { const sheet = (title, id)=> filterSheet({title, n: shown.length, sections: [{nodes: [document.getElementById(id)]}]});
    wireIconBar(root, {sort: ()=> sheet(TX('ui.uiux1b-sort'), 'forgeSort'), filters: ()=> sheet(TX('ui.uiux1b-filters'), 'forgeFilterBox')}); }
  const search = document.getElementById('forgeSearch');
  search.addEventListener('input', ()=>{ forgeSearch = search.value; const pos = search.selectionStart; renderForge(); const s2 = document.getElementById('forgeSearch'); s2.focus(); try{ s2.setSelectionRange(pos, pos); }catch(e){} });
  root.querySelectorAll('[data-forgefilter]').forEach(b=> b.addEventListener('click', ()=>{ forgeFilter = b.dataset.forgefilter; bwSheetClose(); renderForge(); }));
  root.querySelectorAll('[data-forgepage]').forEach(b=> b.addEventListener('click', ()=>{ forgePage = +b.dataset.forgepage; renderForge(); const t = document.querySelector('#view-forge .forge-toolbar'); if(t) t.scrollIntoView({block:'start', behavior: reducedMotion() ? 'auto' : 'smooth'}); }));
  document.getElementById('forgeSort').addEventListener('change', e=>{ forgeSort = e.target.value; bwSheetClose(); renderForge(); });
  { const ds = document.getElementById('forgeDeckScope'); if(ds) ds.addEventListener('change', e=>{ forgeDeckScope = e.target.value; forgePage = 0; bwSheetClose(); renderForge(); }); }
  const pr = document.getElementById('forgePickReady'); if(pr) pr.onclick = ()=>{ try{ SoundKit.gadget(); }catch(e){} forgeReadyUsed = true; pr.classList.add('is-fading'); setTimeout(()=>{ forgeFilter = 'ready'; renderForge(); }, 380); };
  { const tn = document.getElementById('forgeToNestBtn'); if(tn) tn.onclick = ()=>{ nestNurturePrefill = forgeSelectedId; switchTab('nest'); }; }
  const lvlBtn = document.getElementById('forgeLevelUpBtn');
  if(lvlBtn) lvlBtn.addEventListener('click', ()=> forgeTemper(lvlBtn));
  root.querySelectorAll('[data-forge-copy]').forEach(b=> b.addEventListener('click', ()=>{ if(forgeBusy) return; forgeCopyPick = {id: forgeSelectedId, uid: b.dataset.forgeCopy}; forgeMeltArmed = null; try{ SoundKit.gadget && SoundKit.gadget(); }catch(e){} renderForge(); }));
  const disBtn = document.getElementById('forgeDisBtn');
  if(disBtn) disBtn.onclick = ()=> openForgeBulk('dis', disBtn);
  const faBtn = document.getElementById('forgeFuseAllBtn');
  if(faBtn) faBtn.onclick = ()=> openForgeBulk('fuse', faBtn);
  wireForgeRaid(root);
  root.querySelectorAll('[data-rf-pick]').forEach(b=> b.addEventListener('click', ()=>{ if(forgeBusy) return; reinforcePick = b.dataset.rfPick; try{ SoundKit.gadget && SoundKit.gadget(); }catch(e){} renderForge(); }));
  { const rb = document.getElementById('fgReinforceBtn'); if(rb) rb.addEventListener('click', ()=> forgeReinforce(rb)); }
  { const f1 = document.getElementById('fgFuseOneBtn'), fa = document.getElementById('fgFuseAllBtn'), gf = document.getElementById('forgeGoFuseBtn');
    if(f1) f1.addEventListener('click', ()=> forgeFuse(f1, false)); if(fa) fa.addEventListener('click', ()=> forgeFuse(fa, true));
    if(gf) gf.addEventListener('click', ()=>{ if(forgeBusy) return; forgeMode = 'fuse'; renderForge(); }); }
  root.querySelectorAll('[data-fuse-castle]').forEach(b=> b.addEventListener('click', ()=>{ const id = b.dataset.fuseCastle, v = fuseCastleDuplicates(id); if(!v){ denyShake(b); return; } renderForge(); showToast(TX('toast.fused-spare-castle-of-credit', {n: v.n, s: v.n===1?'':'s', dust: v.dust}), 'ok'); }));
  { const fe = document.getElementById('forgeTierEditBtn'); if(fe) fe.addEventListener('click', openForgeTierEditor); }
  const fuBtn = document.getElementById('forgeUpgradeBtn');
  if(fuBtn) fuBtn.addEventListener('click', ()=>{ const t = upgradeForge(); if(!t){ denyShake(fuBtn); return; } try{ SoundKit.forgeUpgrade(); }catch(e){} renderForge(); showToast(TX('toast.the-forge-is-now-the-lv', {name: t.name, cap: t.cap}), 'ok'); });
  const lbBtn = document.getElementById('forgeLimitBreakBtn');
  if(lbBtn) lbBtn.addEventListener('click', ()=> forgeLimitBreak(lbBtn));
  const meltBtn = document.getElementById('forgeMeltBtn');
  if(meltBtn) meltBtn.addEventListener('click', async ()=>{
    const id = forgeSelectedId;
    if(forgeMeltArmed !== id){ forgeMeltArmed = id; renderForge(); setTimeout(()=>{ if(forgeMeltArmed === id){ forgeMeltArmed = null; try{ renderForge(); }catch(e){} } }, 6000); return; }
    forgeMeltArmed = null; const uid = forgeUid(id);
    await sync2ReadBeforeSpend([id]);
    if(uid && !(myCardCopies[id] || []).some(c=> c && c.uid === uid)){ renderForge(); return; }
    const v = meltCard(id, uid); if(!v){ denyShake(meltBtn); renderForge(); return; }
    fxHook('forgeMelt', document.querySelector('#anvilStage .forge-preview'), v);
    try{ SoundKit.disenchant(); }catch(e){} renderForge(); showToast(TX('toast.melted-down-back', {dust: v.dust, v2: v.gold ? ' and ' + v.gold + ' Maple Leaves' : ''}), 'ok'); });
  const preBtn = document.getElementById('forgePrestigeBtn');
  if(preBtn) preBtn.addEventListener('click', ()=> forgePrestige(preBtn));
  root.querySelectorAll('[data-promote]').forEach(b=> b.addEventListener('click', ()=>{ if(forgeBusy) return; forgePromotePick = b.dataset.promote; renderForge(); }));
  const proBtn = document.getElementById('forgePromoteBtn');
  if(proBtn) proBtn.addEventListener('click', ()=> forgePromote(proBtn));
  root.querySelectorAll('[data-forgemode]').forEach(b=> b.addEventListener('click', ()=>{ if(forgeBusy) return; forgeMode = b.dataset.forgemode; if(forgeFilter==='max' || forgeFilter==='leveled') forgeFilter = 'all'; renderForge(); }));
  const rfBtn = document.getElementById('forgeRefineBtn');
  if(rfBtn) rfBtn.addEventListener('click', ()=> forgeRefine(rfBtn));
  root.querySelectorAll('[data-enchant]').forEach(b=> b.addEventListener('click', ()=> forgeEnchant(b)));
  root.querySelectorAll('[data-gem-fuse]').forEach(b=> b.addEventListener('click', ()=> forgeGemFuse(b)));
  { const sr = document.getElementById('forgeSocketRemoveBtn'); if(sr) sr.addEventListener('click', ()=> forgeSocketRemove(sr)); }
  if(forgeMode==='smith') wireBlacksmith(root);
}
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
function dropShieldBonus(kind){ kind = kind || 'skirmish'; const b = DROP_SHIELD_BONUS[kind] != null ? DROP_SHIELD_BONUS[kind] : DROP_SHIELD_BONUS[baseKind(kind)]; return b || 0; }
function skirmishOwnDropOdds(mapId, node){
  const ids = skirmishOwnDropIds(node, mapId); if(!ids.length) return null;
  const all = nodeCardDropChance(mapId, node, {repeat:true});
  const own = ids.map(id=> ({id, p: SKIRMISH_OWN_REPEAT_DROP / ids.length}));
  return {all, own, pack: Math.max(0, all - own.reduce((t, x)=> t + x.p, 0))};
}
function raidRecipeOf(raid, id){ const d = getCardDefs()[id] || {}; return RaidM.raidRecipeFor(raid, id, d.rarity || 'common'); }
function raidRecipeReady(raid, id){ const d = getCardDefs()[id]; return !!d && raidCardRevealed(id, d) && !RaidM.raidRecipeShort(myCurrencies, raid.id, raidRecipeOf(raid, id)).length; }
function forgeRefineIdx(id){ const uid = forgeUid(id); return uid ? copyIndexByUid(id, uid) : bestCopyIndex(id); }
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
function fuseCreditReach(id, L, credit){
  const c = {dust: Math.max(0, (credit && credit.dust) | 0), gold: Math.max(0, (credit && credit.gold) | 0)}; let to = L | 0;
  if(to < 1) return {to, pct: 0};
  while(to < 10){ const raw = levelUpCostRaw(to, id);
    if(c.dust >= raw.dust && c.gold >= raw.gold){ c.dust -= raw.dust; c.gold -= raw.gold; to++; continue; }
    return {to, pct: Math.max(0, Math.min(1, Math.min(raw.dust ? c.dust / raw.dust : 1, raw.gold ? c.gold / raw.gold : 1)))}; }
  return {to, pct: 0};
}
function forgeReinforceHTML(){
  const list = reinforceList(); if(!list.length) return `<div class="fg-rf"><p class="panel-sub">${escapeHtml(TX('ui.fg-rf-none'))}</p></div>`;
  const id = reinforcePickId(list), ch = CHARACTER_DEFS[id], p = reinforcePreview(id), lc = castleLeveled(ch, p.L);
  const tile = (c, L, extra)=> cardTileHTML(Object.assign({}, castleLeveled(c, L), {icon: c.icon || '🏰'}), {isCastle:true, inPlay:true, extraClass: extra || ''});
  const btn = p.atMax ? `<p class="forge-note forge-done">${escapeHtml(TX('ui.fg-rf-max'))}</p>`
    : `<button type="button" class="btn primary forge-act fg-rf-go" id="fgReinforceBtn" data-rf-id="${escapeAttr(id)}" ${p.ok ? '' : 'aria-disabled="true"'}>${p.breaking ? '💥' : '🧱'} ${escapeHtml(p.breaking ? TX('ui.fg-rf-break', {n: p.L + 1}) : TX('ui.fg-rf-to', {n: p.L + 1}))}${btnCostHTML({blossoms: p.cost.blossoms, dust: p.cost.dust, gold: p.cost.gold, mats: p.cost.mats})}</button>`;
  return `<div class="fg-rf" role="region" aria-label="${escapeAttr(TX('ui.fg-reinforce-tab'))}">
    <div class="fg-rf-main">
      <div class="fg-rf-stage" id="rfStage"><div class="fg-rf-glow" aria-hidden="true"></div><div class="fg-rf-big">${tile(ch, p.L, 'fg-rf-tile')}</div><span class="fg-rf-lv">${escapeHtml(TX('ui.nf-copy-level', {n: p.L}))}</span></div>
      <div class="fg-rf-info">
        <h3 class="fg-rf-name">${escapeHtml(ch.name)}${id === myCharacterId ? ` <small class="fg-rf-yours">⭐ ${escapeHtml(TX('ui.fg-rf-yours'))}</small>` : ''}</h3>
        <div class="fg-rf-stats">
          <div class="fg-rf-stat"><span class="k">${escapeHtml(TX('ui.fg-rf-level'))}</span><b>${p.L}</b>${p.atMax ? '' : `<i aria-hidden="true">→</i><b class="up">${p.L + 1}</b>`}<small>/ ${p.cap}</small></div>
          <div class="fg-rf-stat hp"><span class="k">❤ ${escapeHtml(TX('ui.fg-rf-health'))}</span><b>${p.health.now}</b>${p.atMax ? '' : `<i aria-hidden="true">→</i><b class="up">${p.health.next}</b><small>+${p.health.next - p.health.now}</small>`}</div>
        </div>
        <p class="fg-rf-passive">${escapeHtml(characterDescHTML(lc))}</p>
        ${p.gate ? `<p class="forge-note forge-gate">🗺️ ${escapeHtml(TX('ui.fg-rf-gate', {n: p.gate}))}</p>` : ''}
        ${btn}
        ${p.credit && (p.credit.blossoms || p.credit.dust || p.credit.gold) ? `<p class="forge-note">🧩 ${escapeHtml(TX('ui.fg-rf-credit', {dust: p.credit.dust, gold: p.credit.gold}))}${p.credit.blossoms ? ` <span class="fg-rf-credit-bl">· ${CURRENCY_META.blossoms.glyph} ${p.credit.blossoms}</span>` : ''}</p>` : ''}
        <p class="forge-note fg-rf-econ">${CURRENCY_META.blossoms.glyph} ${escapeHtml(TX('ui.econ1-rf-note', {have: myCurrencies.blossoms || 0}))}</p>
        <button type="button" class="btn small fg-rf-dups" data-fuse-castle="${escapeAttr(id)}" ${p.dups ? '' : 'disabled'} title="${escapeAttr(TX('ui.fg-rf-dups-tip'))}">🧩 ${escapeHtml(TX('ui.fg-rf-dups', {n: p.dups}))}</button>
      </div>
    </div>
    <h3 class="fg-rf-gridhead">${escapeHtml(TX('ui.fg-rf-grid'))}</h3>
    <div class="fg-rf-grid" role="group" aria-label="${escapeAttr(TX('ui.fg-rf-grid'))}">${list.map(c=>{ const q = reinforcePreview(c.id), on = c.id === id;
      return `<button type="button" class="fg-rf-pick ${on ? 'on' : ''} ${q.ok ? 'is-ready' : ''}" data-rf-pick="${escapeAttr(c.id)}" aria-pressed="${on}" aria-label="${escapeAttr(c.name + ' · ' + TX('ui.nf-copy-level', {n: q.L}))}">
        ${tile(c, q.L)}<span class="fg-rf-pick-lv">${escapeHtml(TX('ui.nf-copy-level', {n: q.L}))}</span>${q.ok ? '<span class="forge-ready-badge" aria-hidden="true">🧱</span>' : ''}${c.id === myCharacterId ? '<span class="fg-rf-star" aria-hidden="true">⭐</span>' : ''}<b class="fg-rf-pick-name">${escapeHtml(c.name)}</b></button>`; }).join('')}</div>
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
function shopRaidTicketShelfHTML(i, selected){
  const k = 'raidticket:1', full = shopRaidTicketFull(), tilt = ((i*37) % 7) - 3, name = raidTicketItemName();
  return `<button type="button" class="shelf-item is-kit ${full?'is-off':''} ${k===selected?'is-selected':''}" data-shelfitem="${k}" aria-pressed="${k===selected}" aria-label="${escapeAttr(name)}"><span class="shelf-kit" aria-hidden="true"><span class="sk-ico">${raidTicketItemIcon()}</span></span><span class="shelf-tape" style="--tilt:${tilt}deg">${escapeHtml(name)}</span><span class="shelf-tag">${shopRaidTicketStock() < 1 ? escapeHtml(TX(shopRaidTicketSoldOut() ? 'ui.rw3-rt-sold-out' : 'ui.rw3-rt-not-today')) : full ? escapeHtml(TX('ui.rename-ticket-full-tag')) : shelfPriceHTML(RAID_TICKET_ITEM_COST)  }</span></button>`;
}
function itemResultText(id, r){
  r = r || {}; const k = r.k || 0, s = k === 1 ? '' : 's';
  switch(id){
    case 'draught': return `Your bramble heals ${r.n || 0}.`;
    case 'kindling': return '+1 Lumber.';
    case 'scoutmap': return `You draw ${r.n || 0} card${r.n === 1 ? '' : 's'}.`;
    case 'firepot': return `3 fire damage to ${k} enemy unit${s}${r.dead ? ` (${r.dead} burn${r.dead === 1 ? 's' : ''} away)` : ''}.`;
    case 'honeycake': return `${k} of your unit${s} heal${k === 1 ? 's' : ''} (+${r.n || 0} Health).`;
    case 'whetstone': return `${k} unit${s} hit +1 on their next swing.`;
    case 'caltrops': return `${k} enemy unit${s} wait${k === 1 ? 's' : ''} 1 round longer.`;
  }
  return (ITEM_DEFS[id] || {}).desc || '';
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
function tavernBeerHTML(){ const b = myCurrencies.beer||0;
  return `<div class="tv-beer" aria-label="Beer: ${b} of ${BEER_CAP}">${Array.from({length: BEER_CAP}, (_, i)=> `<i class="${i < b ? 'on' : ''}" aria-hidden="true">🍺</i>`).join('')} <span>${b}/${BEER_CAP} Beer</span></div>
    <p class="panel-sub" style="text-align:center; margin:0 0 4px;"><small>A Beer every Monday, and one for each of the first two weekly quest tiers you finish.</small></p>`; }
function adminEntryVisible(){
  if(LAUNCH_BUILD && !isDevHost()) return false;
  return !!(cloudCardAdmin || devModeEnabled || adminModeEnabled || /^(file:|https?:\/\/(localhost|127\.0\.0\.1))/.test(location.href));
}
function endDeckDraft(){ deckDraftOn = false; deckDirty = false; document.getElementById('deckSaveBar')?.remove(); }
function deckLeaveGuard(then){
  if(!deckDirty){ then(); return true; }
  const d = getActiveDeck();
  bwChoice({title:TX('dialog.save-your-deck'), body:TX('dialog.you-changed-without-saving', {v1: d ? '“' + d.name + '”' : 'this deck'}),
    choices:[{key:'save', label:TX('dialog.save'), primary:true}, {key:'discard', label:TX('dialog.discard-changes')}, {key:'stay', label:TX('dialog.keep-editing'), ghost:true}]})
  .then(k=>{ if(k==='save'){ commitDeckDraft(); then(); } else if(k==='discard'){ discardDeckDraft(); then(); } });
  return false;
}
function addTentPoles(root){ if(root && !root.querySelector(':scope > .tent-pole')) root.insertAdjacentHTML('afterbegin', '<span class="tent-pole left" aria-hidden="true"></span><span class="tent-pole right" aria-hidden="true"></span>'); }
async function importDeckCodeFlow(btnEl){
  if(deckSlotDenied(btnEl)) return;
  const raw = await bwTextDialog({title:'Import a deck', body:'Paste a Bramblewood deck code. It becomes a new deck; none of yours are changed.', placeholder:'Paste the code here', okLabel:'⬇ Import'});
  if(raw==null || !raw.trim()) return;
  const result = decodeDeckCode(raw);
  if(!result.ok){
    SoundKit.deny(); if(btnEl){ denyShake(btnEl); floatText(btnEl, '⚠ '+result.reason, 'debuff'); }
    return;
  }
  const fit = clampDeckToLimits(result.deck.counts, result.deck.leaderId);
  if(fit.cut.length){ const defs = getCardDefs(); setTimeout(()=> showToast(TX('toast.pg-import-cut', {n: fit.cut.reduce((s, c)=> s + c.from - c.to, 0), list: fit.cut.slice(0, 4).map(c=> `${(defs[c.id]||{}).name || c.id} ${c.from}→${c.to}`).join(', ')}), 'warn'), 600); }
  const nd = { id: genDeckId(), name: result.deck.name, characterId: result.deck.characterId, leaderId: result.deck.leaderId, counts: fit.counts };
  if(myDecks.some(x=>x.name===nd.name)) nd.name = nd.name + ' (imported)';
  myDecks.push(nd); saveMyDecks();
  switchActiveDeck(nd.id);
  SoundKit.codeImport();
  if(btnEl) floatText(btnEl, result.warnings.length ? '✅ Imported (see notes)' : '✅ Imported!', 'heal');
  if(result.warnings.length) console.warn('Deck import warnings:', result.warnings);
  deckEditingId = nd.id;
  renderDeckSection();
}
function packCommonShare(no){ if(!(no > 0)) return null; return no < PACK_COMMON_SHARE.length ? PACK_COMMON_SHARE[no] : 30; }
function applyCloudShopPacks(r){
  cloudShopPacks = (!r.deleted && r.data && Array.isArray(r.data.packs) && r.data.packs.length) ? r.data.packs : null;
  packIndexReset();
  try{ if(currentTab==='shop') renderShop(); }catch(e){}
}
function packMerchant(p){ return p ? FEATURE_SPOTS.find(sp=> sp.merchant && sp.pack === p.id) || null : null; }
function packMerchantLocked(p){ const sp = packMerchant(p); return !!(sp && !featureUnlocked(sp.key)); }
function packCostHTML(pack){
  const bits = [];
  if(pack.cost.gold) bits.push(`${mapleLeafIconHTML()}${pack.cost.gold}`);
  if(pack.cost.gems) bits.push(`🍂${pack.cost.gems}`);
  return bits.join(' ');
}
function currencyPillHTML(kind, extraCls){
  const meta = CURRENCY_META[kind] || {glyph:'', label:kind};
  return `<span class="hud-pill cur-pill ${extraCls||''}" data-cur-kind="${escapeAttr(kind)}" title="${escapeAttr(meta.label)}">${meta.glyph} ${myCurrencies[kind]||0}<span class="cur-label">${escapeHtml(meta.label)}</span></span>`;
}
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
function shelfPrice(p, qty){ return qty > 1 ? packSetCost(p, qty) : {gold:p.cost.gold||0, gems:p.cost.gems||0, discount:0}; }
function shopCounterIntoView(c){
  try{ requestAnimationFrame(()=>{ const r = c.getBoundingClientRect(), vh = window.innerHeight || document.documentElement.clientHeight;
    if(r.bottom > vh - 8 || r.top < 0) c.scrollIntoView({block: r.height > vh - 16 ? 'start' : 'end', behavior: reducedMotion() ? 'auto' : 'smooth'}); }); }catch(e){}
}
function pixelSpriteSVG(kind){
  const P = SHOP_FOLK_PIX[kind]; if(!P) return ''; let r = '';
  P.rows.forEach((row, y)=>{ for(let x = 0; x < row.length;){ const ch = row[x]; let n = 1; while(x + n < row.length && row[x + n] === ch) n++;
    if(ch !== '.' && P.pal[ch]) r += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${P.pal[ch]}"/>`; x += n; } });
  return `<svg viewBox="0 0 16 ${P.rows.length}" width="100%" height="100%" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
}
function nurseMasteryOf(id){ const p = nurseMasteryParts(id); return p ? p.total : 0; }
function nestSlotsOpen(n){ return Math.min(NEST_SLOTS, 1 + nestBuiltCount(n)); }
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
function nurtureCostFor(id){ const n = id ? (nestSpeciesCounts()[nestSpeciesOf(id)] || 0) : 0; return Object.assign({}, NURTURE_COST, {kibble: Math.min(NURTURE_KIBBLE_CAP, NURTURE_COST.kibble + n)}); }
function canAffordNurture(id){ const c = nurtureCostFor(id); return Object.keys(c).every(k=> (myCurrencies[k]||0) >= c[k]); }
function nestPicHTML(d, fallback){ return d && d.art ? `<img class="nest-pic" src="${escapeAttr(d.art)}" alt="" draggable="false">` : escapeHtml(fallback || ''); }
function hatchRevealVfx(defId, eggIcon){
  const d = getCardDefs()[defId]; if(!d) return;
  const band = RARITY_TIER_BANDS.indexOf(d.rarity || 'common'), tier = band >= RARITY_TIER_BANDS.indexOf('rare') ? 'rare' : band >= RARITY_TIER_BANDS.indexOf('uncommon') ? 'uncommon' : 'common';
  const rdef = RARITY_DEFS.find(r=> r.key === (d.rarity || 'common')) || {};
  const hatchling = isHatchling(defId);
  const ov = document.createElement('div'); ov.className = 'hatch-ov hatch-' + tier; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Hatching');
  ov.innerHTML = `<div class="hatch-flash" aria-hidden="true"></div><div class="hatch-stage"><div class="hatch-rays" aria-hidden="true"></div><div class="hatch-beams" aria-hidden="true">${Array.from({length: 12}, (_, k)=> `<i style="--a:${k * 30}deg; --d:${(k % 3) * 0.08}s"></i>`).join('')}</div>
    <div class="hatch-egg" aria-hidden="true"><span class="he-ico">${eggIcon}</span>${hatchCrackSvg()}</div>
    <div class="hatch-card" hidden>${cardTileHTML(d, {inPlay:true, extraClass: tier === 'rare' ? holoClass(d) : ''})}</div>
    <div class="hatch-text" hidden><b>${escapeHtml(d.name)}</b><span class="hatch-rar" style="color:${escapeAttr(rdef.color || '#fff')}">${escapeHtml(rdef.label || d.rarity || '')}${hatchling ? ' · Level 0 hatchling' : ''}</span><small>${hatchling ? 'It joined your collection at Level 0. Train it to Level 1 in the Nest with 🦴 Kibble.' : 'It joined your collection.'}</small><button type="button" class="btn primary" data-hatch-ok>Lovely</button></div></div>`;
  document.body.appendChild(ov);
  try{ decorateHolo(ov); }catch(e){}
  const egg = ov.querySelector('.hatch-egg'), card = ov.querySelector('.hatch-card'), text = ov.querySelector('.hatch-text');
  const close = ()=>{ ov.classList.add('out'); setTimeout(()=> ov.remove(), 300); };
  ov.querySelector('[data-hatch-ok]').onclick = close;
  ov.addEventListener('keydown', e=>{ if(e.key === 'Escape') close(); });
  const reveal = ()=>{ egg.classList.add('burst'); ov.classList.add('is-open'); card.hidden = false; text.hidden = false; card.classList.add('from-light'); try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){}
    if(hasGsap() && !reducedMotion()) gsap.fromTo(card, {scale:.55, y:30, opacity:0}, {scale:1, y:0, opacity:1, duration:.6, ease:'back.out(1.6)'});
    setTimeout(()=>{ try{ ov.querySelector('[data-hatch-ok]').focus(); }catch(e){} }, 400); };
  if(reducedMotion()){ reveal(); return; }
  [0, 700, 1300].forEach((t, i)=> setTimeout(()=>{ egg.classList.remove('rock'); void egg.offsetWidth; egg.classList.add('rock', 'crack' + (i + 1)); egg.style.setProperty('--rock', (6 + i*5) + 'deg'); try{ SoundKit.trigger && SoundKit.trigger(); }catch(e){} }, t));
  setTimeout(()=>{ ov.classList.add('is-shining'); egg.classList.remove('rock'); egg.classList.add('shine'); }, 1900);
  setTimeout(()=> ov.classList.add('is-flash'), 3000);
  setTimeout(reveal, 3250);
  setTimeout(()=> ov.classList.remove('is-flash'), 3500);
}
function nestKeeperHTML(){
  const n = nestState(), defs = getCardDefs();
  const nurse = n.nurse && defs[n.nurse];
  const fmt = ms=>{ const t = Math.max(1, Math.ceil(ms/60e3)), h = Math.floor(t/60), m = t%60; return h ? `${h}h ${m}m` : `${m}m`; };
  const open = nestSlotsOpen(n), nx = nextNestUnlock(n);
  const lay = nestSlotLayout(n), items = lay.slots, waiting = lay.waiting, packed = nestPackedEggs(n);
  const due = i=> i >= open ? Infinity : items[i] ? Math.max(0, items[i].hatchAt - Date.now()) : packed.length ? 1 : 9e15;
  const top = items.length ? items.map((e, i)=> i).sort((a, b)=> due(a) - due(b))[0] : 0, H = i=> i === top ? ' is-hero' : '';
  const nests = Array.from({length: NEST_SLOTS}, (_, i)=>{ const e = items[i];
    if(i >= open){
      const u = NEST_UNLOCKS[i], isNext = nx && nx.i === i, mapName = (CONQUEST_MAPS.find(m=> m.id === mapIdAt(u.map)) || {}).name || '';
      if(isNext && nx.reached) return `<button type="button" class="hay-nest is-locked is-buildable ${nx.affordable ? '' : 'is-poor'}" data-nest-build="1" aria-label="${escapeAttr(`Build this nest: ${nx.cost.gold||0} Maple Leaves and ${nx.cost.dust||0} Magic Dust`)}"><span class="hay"></span><span class="nest-lock" aria-hidden="true">🔨</span><small class="nest-time nest-cost">${mapleLeafIconHTML()}${nx.cost.gold||0} ✨${nx.cost.dust||0}</small></button>`;
      void u; void mapName;
      return `<button type="button" class="hay-nest is-locked is-shadow ${isNext ? 'is-next' : ''}" data-nest-locked="${i}" title="${escapeAttr(TX('ui.ui21-nest-discovery'))}" aria-label="${escapeAttr(TX('ui.ui21-nest-discovery'))}"><span class="hay"></span></button>`;
    }
    if(!e) return `<button type="button" class="hay-nest is-empty${H(i)}" data-nest-empty="${i}" aria-label="An empty nest: set an egg or nurture a card"><span class="hay"></span><span class="nest-plus" aria-hidden="true">＋</span>${i === top ? `<small class="nest-time">${escapeHtml(TX('ui.ne-pick-title'))}</small>` : ''}</button>`;
    if(e.kind === 'nurture'){ const cd = defs[e.cardId] || {}, left = e.hatchAt - Date.now(), pct = Math.max(0, Math.min(100, Math.round((Date.now() - e.laidAt) / Math.max(1, e.hatchAt - e.laidAt) * 100)));
      return `<button type="button" class="hay-nest is-nurture ${left<=0 ? 'is-ready' : ''}${H(i)}" style="--p:${pct}" data-nurture="${escapeAttr(e.id)}" ${left>0 ? 'aria-disabled="true"' : ''} aria-label="${escapeAttr((cd.name||'A card') + (left>0 ? ' is being nurtured' : ' is ready'))}">
        <span class="hay"></span><span class="nest-thing">${nestPicHTML(cd, cd.icon || '🌱')}</span><span class="nest-type" title="Nurturing">🌱</span><small class="nest-time">${left>0 ? escapeHtml(fmt(left)) : 'Lv 1!'}</small><span class="nest-ring" aria-hidden="true"></span></button>`; }
    const t = NEST_TYPES[nestItemType(e)] || NEST_TYPES.woodland, left = e.hatchAt - Date.now(), baby = e.kind==='baby', k = EGG_KINDS[e.kind];
    const pct = Math.max(0, Math.min(100, Math.round((Date.now() - e.laidAt) / Math.max(1, e.hatchAt - e.laidAt) * 100)));
    return `<button type="button" class="hay-nest ${left<=0 ? 'is-ready' : ''} ${baby ? 'is-baby' : 'is-egg'}${H(i)}" style="--p:${pct}" data-egg="${escapeAttr(e.id)}" ${left>0 ? 'aria-disabled="true"' : ''} aria-label="${escapeAttr((baby ? 'A rescued ' + t.name.toLowerCase() + ' baby' : (k ? k.name : 'An egg')) + ' — ' + t.name + ' type, ' + (left>0 ? 'ready in ' + fmt(left) : 'ready now'))}">
      <span class="hay"></span><span class="nest-thing">${nestPicHTML(nestPicDef(e), baby ? '🐣' : (k ? k.icon : '🥚'))}</span><span class="nest-type" title="${escapeAttr(t.name)} type">${t.icon}</span>
      <small class="nest-time">${left>0 ? escapeHtml(fmt(left)) : (baby ? 'Grown!' : 'Hatch!')}</small><span class="nest-ring" aria-hidden="true"></span></button>`; }).join('');
  return `<section class="hatchery" aria-label="Hatchery">
      <div class="hatch-nests">${nests}</div>
      <div class="hatch-side">
        <button type="button" class="nest-chip" id="nestNurseBtn" title="${nurse ? 'Swap' : 'Choose'}">🧑‍🍼 ${nurse ? `<span class="nk-card">${escapeHtml(nurse.name)}</span> ${nurseChipHTML(n.nurse)}` : '<span>Nurse master</span> ＋'}</button>
        ${packed.length ? `<span class="nest-chip">🎒 ${packed.length}</span>` : ''}${waiting.length ? `<span class="nest-chip">🧺 ${waiting.length}</span>` : ''}
        <details class="nest-more"><summary class="nest-chip" aria-label="${escapeAttr(TX('ui.uisw1-nest-about'))}">ⓘ</summary><div>
        <div class="nk-nurse">${nurse ? `<small class="nk-speed">${NURSE_ICON} Nursing ${nurseMasteryOf(n.nurse)}: the nests work ${Math.round((1 - nurseTimeFactor()) * 100)}% faster.</small><small class="nk-speed ne-nurse-note">${escapeHtml(TX('ui.ne-nurse-note'))}</small>${''  }` : `<small>None yet: Unique cards and up (and the Wandering Traveller) can tend the nests. Their ${NURSE_ICON} Nursing mastery makes eggs hatch and cards train faster.</small>`}</div>
        <p class="hatch-help">Every egg and baby shows its <b>type</b>. What it grows into is a surprise of that type, Common to Rare. Eggs come from the road; babies are rescued after fights.</p>
        <p class="hatch-help nest-count">🪺 <b>${open}</b> of ${NEST_SLOTS} nests built.${nx ? (nx.reached ? ` The next one can be built now: ${mapleLeafIconHTML()}${nx.cost.gold||0} and ✨${nx.cost.dust||0}.` : ' ' + escapeHtml(TX('ui.ui21-nest-next-discovery'))) : ''}</p>${''  }
        ${waiting.length ? `<p class="hatch-wait">🧺 ${waiting.length} more waiting in the basket for a free nest.</p>` : ''}
        ${packed.length ? `<p class="hatch-wait">🎒 ${packed.length} egg${packed.length===1?'':'s'} in your pack. Tap an empty nest to set ${packed.length===1?'it':'one'} down.</p>` : ''}
        <p class="hatch-help">🌱 ${escapeHtml(TX('ui.ne-young-help-side'))}</p>${''  }
        ${n.eggs.length ? '' : '<p class="hatch-wait">The nests are empty. Rumour says the third map hides an egg, and every fight might turn up a lost baby.</p>'}
        </div></details>
      </div>
    </section>`;
}
function openNursePicker(){
  const defs = getCardDefs(), n = nestState();
  const ids = Object.keys(defs).filter(id=> nurseEligible(id) && ((myCardCopies[id]||[]).length || id==='wandering-traveller'));
  const choice = ids.map(id=> ({id, label:`${defs[id].icon||''} ${defs[id].name}`})).sort((a, b)=> nurseMasteryOf(b.id) - nurseMasteryOf(a.id));
  if(!choice.length){ showToast(TX('toast.you-need-a-unique-card-or'), 'warn'); return; }
  const ov = document.createElement('div'); ov.className = 'modal-overlay'; ov.innerHTML = `<div class="modal" role="dialog" aria-label="Choose your Nurse master" style="max-width:420px"><h3>🧑‍🍼 Choose your Nurse master</h3><p class="panel-sub">Once you have one, you can swap but never go back to none. ${NURSE_ICON} is each card's Nursing mastery (Rarity + Level, +5 with Nursing, +3 once it reaches 10): the higher, the faster the nests work.</p><div class="lp-grid">${choice.map(c=> `<button type="button" class="lp-item ${c.id===n.nurse?'is-on':''}" data-nurse="${escapeAttr(c.id)}"><span class="lp-tile">${cardTileHTML(defs[c.id], {inPlay:true})}${nurseChipHTML(c.id)}</span><b>${escapeHtml(defs[c.id].name)}</b></button>`).join('')}</div><div class="modal-actions"><button type="button" class="btn" data-close>Close</button></div></div>`;
  document.body.appendChild(ov);
  ov.addEventListener('click', e=>{ const b = e.target.closest('[data-nurse]'); if(b){ const st = nestState(); st.nurse = b.dataset.nurse; saveNestState(st); ov.remove(); renderNest(); return; } if(e.target===ov || e.target.closest('[data-close]')) ov.remove(); });
}
function metaFx(kind, sel, opts){
  try{ const F = window.SkillFX; if(!F || !F[kind] || reducedMotion()) return;
    setTimeout(()=>{ const el = typeof sel === 'string' ? document.querySelector(sel) : sel; if(el && el.getBoundingClientRect().width) F[kind](el, opts || {}); }, 60);
  }catch(e){}
}
function packCardReached(d, reach){
  if(reach === Infinity) return true;
  const s = cardSourceOf(d); if(!basicPackTierOf(d) && (s.kind !== 'pack' || Number(s.tier) === 11)) return true;
  { const f = cardFirstMapList(d), pt = f ? null : basicPackTierOf(d); if(f ? reach < f.n : pt && reach < (PACK_TIER_FROM_MAP[pt] != null ? PACK_TIER_FROM_MAP[pt] : packMapRange(pt)[0])) return false; }
  return rarityRevealedForPlayer(d.rarity, reach);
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
function factionPackPool(fp, which){
  const defs = getCardDefs();
  if(which === 'general') return packCardPool(defs, 'basic', false, true  ).filter(id=> !(fp.own && packPoolOf(defs[id]) === fp.own));
  if(fp.kind === 'faction') return faction2SideIds(fp.faction);
  const ofPeople = id=>{ try{ const ps = peopleOfCard(defs[id]); return fp.people === 'folk' ? (ps.size === 0 || ps.has('folk')) : ps.has(fp.people); }catch(e){ return false; } };
  return packCardPool(defs, 'basic', false, true).filter(ofPeople);
}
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
function factionReceived(st){ st = st || loadFactionPool(); return Math.max(0, +st.received || 0); }
function noteFactionReceived(n, st){ const own = !st; st = st || loadFactionPool(); st.received = factionReceived(st) + Math.max(0, n|0); if(own) saveFactionPool(st); return st.received; }
function faction2Choice(){ let ch = null; try{ ch = loadFactionChoice(); }catch(e){} return ch === 'hummingbirds' || ch === 'both' ? ch : 'otters'; }
function faction2Copies(d){ return (d && d.rarity || 'common') === 'common' ? 2 : 1; }
function faction2TrackStep(st, step, choice){
  const defs = getCardDefs(), ids = [];
  faction2TrackAt(step, choice).forEach(e=>{ const d = defs[e.id]; if(!d) return; const n = Math.min(faction2Copies(d), Math.max(0, st.left[e.id] | 0));
    for(let k = 0; k < n; k++){ factionTakeOut(st, e.id); ids.push(e.id); } });
  return ids;
}
function faction2TrackGrant(mapNo){
  if(mapNo == null || !(mapNo >= 0)) return [];
  const st = loadFactionPool(), from = (st.trackTo != null ? st.trackTo : mapNo - 1) + 1, ids = [];
  FACTION2_TRACK.otters.forEach(([step])=>{ if(typeof step === 'number' && step >= from && step <= mapNo) ids.push(...faction2TrackStep(st, step)); });
  st.trackTo = Math.max(st.trackTo != null ? st.trackTo : -1, mapNo); saveFactionPool(st);
  return ids.filter(id=> grantOne(id, 'factionTrack'));
}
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
async function createGuild(name, tag, icon){
  if(!sbClient || !cloudUserId) return {error:'Not signed in.'};
  const { data, error } = await sbClient.from('guilds').insert({name, tag, icon: icon||'🛡️', created_by: cloudUserId}).select().maybeSingle();
  if(error) return {error: /duplicate|unique/i.test(error.message) ? 'That guild name or tag is already taken.' : error.message};
  if(!data) return {error: TX('net.something-went-wrong')};
  let { error: memberErr } = await sbClient.from('guild_members').insert({guild_id: data.id, profile_id: cloudUserId, role:'owner'});
  if(memberErr) ({ error: memberErr } = await sbClient.from('guild_members').insert({guild_id: data.id, profile_id: cloudUserId, role:'owner'}));
  if(memberErr){
    let removed = false;
    try{ const { data: gone, error: delErr } = await sbClient.from('guilds').delete().eq('id', data.id).eq('created_by', cloudUserId).select('id'); removed = !delErr && !!(gone && gone.length); }catch(e){}
    if(removed) return {error: TX('net.guild-create-rolled-back', {err: netErrText(memberErr)})};
    guildBrowseList = null;
    return {error: TX('net.guild-create-half-done', {name: data.name, err: netErrText(memberErr)}), halfDone: true};
  }
  return {data};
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
function wireAboutYou(){
  const m = document.getElementById('ayBMonth'), d = document.getElementById('ayBDay');
  if(!m) return;
  const save = ()=>{
    const p = loadPersonal();
    if(m.value && d.value) p.birthday = `${String(m.value).padStart(2,'0')}-${String(d.value).padStart(2,'0')}`;
    else if(!m.value && !d.value) delete p.birthday;
    savePersonal(p); checkBirthdayGift();
  };
  m.addEventListener('change', save); d.addEventListener('change', save);
}
function res3LevelRewardName(k){ if(k === 'card') return TX('ui.res3-lt-card'); if(k === 'faction') return (FACTION_PACKS[myFactionPackIdSafe()] || {}).name || TX('ui.res3-lt-faction');
  if(k === 'leaves') return TX('ui.res4-lt-leaves', {gold: RES4_LEVEL_LEAVES.gold, dust: RES4_LEVEL_LEAVES.dust});
  const p = getShopPacks().find(x=> x.id === res4LevelPackId(k)); return p ? p.name : k; }
function res3LevelTrackHTML(){
  const L = playerLevelInfo(), pct = L.need ? Math.round(L.into / L.need * 100) : 0, steps = [];
  for(let n = L.level + 1; steps.length < 6 && n <= L.level + 12; n++){ const g = res3LevelRewardsAt(n); if(g.length || steps.length < 3) steps.push({n, g}); }
  return `<section class="res3-lt" aria-label="${escapeAttr(TX('ui.res3-lt-aria', {n: L.level, into: L.into, need: L.need}))}">
    <div class="res3-lt-now"><b class="res3-lt-lv">⭐ ${escapeHtml(TX('ui.res3-lt-level', {n: L.level}))}</b><span class="res3-lt-bar"><span style="width:${pct}%"></span></span><small>${escapeHtml(TX('ui.res3-lt-xp', {into: L.into, need: L.need}))}</small></div>
    <ol class="res3-lt-next">${steps.map((s, i)=> `<li class="res3-lt-step${i === 0 ? ' is-next' : ''}" tabindex="0" data-tip="${escapeAttr(s.g.length ? s.g.map(res3LevelRewardName).join(' + ') : TX('ui.res3-lt-none'))}"><span class="res3-lt-n">${escapeHtml(TX('ui.res3-lt-level', {n: s.n}))}</span><span class="res3-lt-gift" aria-hidden="true">${s.g.length ? s.g.map(res3LevelRewardIcon).join('') : '·'}</span><span class="sr-only">${escapeHtml(s.g.map(res3LevelRewardName).join(', '))}</span></li>`).join('')}</ol>
  </section>`;
}
function res4TrailClaimChest(){
  const st = res4TrailState(); if((st.chests || 0) >= res4TrailChestsReached(st.pts)) return false;
  st.chests = (st.chests || 0) + 1; res4TrailSave(st); res4TrailGrantPack('bonus'); try{ res4TrailRefreshBadges(); }catch(e){} return true;
}
function renderTrailPage(){
  const root = document.getElementById('view-trail'); if(!root) return;
  const st = res4TrailState(), q = loadQuestState(); res4TrailPayChallenges(st, q);
  const reached = res4TrailTier(st.pts), claimable = res4TrailClaimable(st), days = res4TrailDaysLeft();
  const into = reached >= TRAIL_TIERS ? TRAIL_TIER_COST : st.pts - reached * TRAIL_TIER_COST, chests = res4TrailChestsReached(st.pts);
  const now = new Date(), weekMs = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (7 - ((now.getDay() + 6) % 7))) - now;
  const wd = Math.floor(weekMs / 86400000), wh = Math.floor((weekMs % 86400000) / 3600000);
  const milestones = Array.from({length: TRAIL_TIERS}, (_, i)=> `<span class="tr-mile${i + 1 <= reached ? ' is-on' : ''}" style="grid-column:${i + 2}" aria-hidden="true">${i + 1}</span>`).join('');
  const prem = TRAIL_PREMIUM.map((ic, i)=> `<span class="tr-prem-cell" style="grid-column:${i + 2}" aria-hidden="true"><i>${ic}</i></span>`).join('');
  const ch = (st.ch || []).map(id=> TRAIL_CHALLENGES.find(c=> c.id === id)).filter(Boolean).map(c=>{ const v = res4TrailChallengeProgress(c, q), done = st.chPaid.includes(c.id);
    return `<li class="tr-ch${done ? ' is-done' : ''}"><span class="tr-ch-ico" aria-hidden="true">${c.icon}</span><span class="tr-ch-main"><span class="tr-ch-label">${escapeHtml(res4TrailChallengeLabel(c))}</span><span class="tr-bar"><span style="width:${Math.round(v / c.goal * 100)}%"></span></span></span><b class="tr-ch-v">${done ? '✓' : `${v}/${c.goal}`}</b><span class="tr-ch-pts">+${TRAIL_CH_POINTS} 🏷️</span></li>`; }).join('');
  const claimedToday = (q.claimedDaily || []).length;
  const ways = [
    {ico:'📜', k: TX('ui.res4-way-notice'), v: 'D–B 10 · A 20 · S 40 · SS 60 · SSS 100'},
    {ico:'📌', k: TX('ui.res4-way-day'), v: TRAIL_DAY_TIERS.map((t, i)=> `${st.dayTiers.includes(i) ? '✓ ' : ''}${t.notices}: +${t.pts}`).join(' · '), sub: TX('ui.res4-way-day-sub', {n: claimedToday})},
    {ico:'🏆', k: TX('ui.res4-way-win'), v: (st.winDay === st.day ? '✓ ' : '') + '+' + TRAIL_FIRST_WIN},
    {ico:'🗓️', k: TX('ui.res4-way-week'), v: TRAIL_WEEK_TIER_PTS.map((p, i)=> `${st.weekTiers.includes(i) ? '✓ ' : ''}${i + 1}: +${p}`).join(' · ')},
  ];
  const log = (st.log || []).slice(0, 5).map(x=> `<li><b>+${x.n}</b> ${escapeHtml(TX(x.why, x.vars || {}))}</li>`).join('');
  const fromPts = Math.min(st.seen || 0, st.pts), vanAt = p=> Math.min(TRAIL_TIERS + 0.35, p / TRAIL_TIER_COST);
  root.innerHTML = `<div class="tr-stage ${mapStageClass(conquestSelectedMap)}" aria-hidden="true"><div class="season-veil season-${currentSeason()}"></div></div><section class="tr-page">
    <header class="tr-head">
      <div class="tr-title"><span class="tr-badge" aria-hidden="true">🚐</span><div><h2>${escapeHtml(TX('ui.res4-trail-name'))}</h2><small>${escapeHtml(TX('ui.res4-tr-sub', {month: res4MonthName(st.month)}))}</small></div></div>
      <div class="tr-facts">
        <span class="tr-fact"><i aria-hidden="true">🏷️</i><b>${st.pts.toLocaleString()}</b><small>${escapeHtml(TX('ui.res4-stickers'))}</small></span>
        <span class="tr-fact"><i aria-hidden="true">🛣️</i><b>${reached}/${TRAIL_TIERS}</b><small>${escapeHtml(reached >= TRAIL_TIERS ? TX('ui.res4-tr-done') : TX('ui.res4-tr-next', {n: TRAIL_TIER_COST - into}))}</small></span>
        <span class="tr-fact"><i aria-hidden="true">⏳</i><b>${days}</b><small>${escapeHtml(TX(days === 1 ? 'ui.res4-day-left' : 'ui.res4-days-left'))}</small></span>
      </div>
      ${claimable ? `<button type="button" class="btn primary tr-claim-all" id="trClaimAll">🎁 ${escapeHtml(TX('ui.res4-tr-claim-n', {n: claimable}))}</button>` : ''}
    </header>
    <div class="tr-road-wrap" id="trRoadWrap" role="group" aria-label="${escapeAttr(TX('ui.res4-tr-road-aria', {n: reached, total: TRAIL_TIERS}))}">
      <div class="tr-road" style="--tiers:${TRAIL_TIERS}">
        <span class="tr-lane-k tr-k-free">${escapeHtml(TX('ui.res4-tr-free'))}</span>
        ${Array.from({length: TRAIL_TIERS}, (_, i)=> res4TrailStopHTML(i + 1, st, reached)).join('')}
        <div class="tr-asphalt"><span class="tr-camp" aria-hidden="true">⛺</span><i class="tr-dash" aria-hidden="true"></i><span class="tr-flag" aria-hidden="true">🏁</span>
          <div class="tr-van" id="trVan" style="--at:${vanAt(fromPts)}" data-to="${vanAt(st.pts)}">${RES4_VAN_SVG}</div></div>
        ${milestones}
        <span class="tr-lane-k tr-k-prem">🔒 ${escapeHtml(TX('ui.res4-tr-premium'))}</span>
        ${prem}
      </div>
    </div>
    <div class="tr-pick-row" id="trPick">${res4TrailPickHTML(st, reached)}</div>
    ${reached >= TRAIL_TIERS ? `<div class="tr-bonus"><span aria-hidden="true">🎒</span><span>${escapeHtml(TX('ui.res4-tr-bonus', {n: TRAIL_CHEST_EVERY, max: TRAIL_CHEST_MAX, got: chests}))}</span>${chests > (st.chests || 0) ? `<button type="button" class="btn primary small" id="trChest">🎁 ${escapeHtml(TX('ui.res4-trail-chest'))}</button>` : ''}</div>` : ''}
    <div class="tr-cols">
      <section class="tr-card tr-week"><h3>${escapeHtml(TX('ui.res4-tr-week'))} <small>${escapeHtml(TX('ui.res4-tr-week-reset', {d: wd, h: wh}))}</small></h3><ul class="tr-ch-list">${ch}</ul></section>
      <section class="tr-card tr-ways"><h3>${escapeHtml(TX('ui.res4-tr-ways'))}</h3><ul>${ways.map(w=> `<li><span aria-hidden="true">${w.ico}</span><span class="tr-way-k">${escapeHtml(w.k)}${w.sub ? `<small>${escapeHtml(w.sub)}</small>` : ''}</span><b>${escapeHtml(w.v)}</b></li>`).join('')}</ul>
        ${log ? `<h4>${escapeHtml(TX('ui.res4-tr-recent'))}</h4><ul class="tr-log">${log}</ul>` : ''}
        ${(st.titles || []).length ? `<p class="tr-titles">${st.titles.map(x=> `<span>🏷️ ${escapeHtml(x)}</span>`).join('')}</p>` : ''}</section>
    </div>
  </section>`;
  const van = document.getElementById('trVan'), wrap = document.getElementById('trRoadWrap');
  const centre = at=>{ if(!wrap) return; const a = wrap.querySelector('.tr-stop[data-tr-tier="1"]'), b = wrap.querySelector('.tr-stop[data-tr-tier="2"]'); if(!a || !b) return;
    const step = b.offsetLeft - a.offsetLeft, x = a.offsetLeft + a.offsetWidth / 2 + (at - 1) * step; wrap.scrollLeft = Math.max(0, x - wrap.clientWidth / 2); };
  if(van){ const to = +van.dataset.to, from = vanAt(fromPts); centre(from);
    if(to !== from && !reducedMotion()){ requestAnimationFrame(()=> requestAnimationFrame(()=>{ van.classList.add('is-driving'); van.style.setProperty('--at', to); centre(to); setTimeout(()=> van.classList.remove('is-driving'), 1700); })); }
    else { van.style.setProperty('--at', to); centre(to); } }
  if(st.seen !== st.pts){ st.seen = st.pts; res4TrailSave(st); }
  root.querySelectorAll('[data-tr-tier]').forEach(b=> b.onclick = ()=>{ const t = +b.dataset.trTier; const got = st.claimed.includes(t);
    if(t <= reached && !got){ const r = b.getBoundingClientRect(), cur = res4TrailClaim(t); res4TrailPick = t; renderTrailPage(); if(cur) try{ rewardRush(r, cur); }catch(e){} return; }
    res4TrailPick = res4TrailPick === t ? null : t; root.querySelectorAll('.tr-stop.is-picked').forEach(x=> x.classList.remove('is-picked')); if(res4TrailPick) b.classList.add('is-picked');
    document.getElementById('trPick').innerHTML = res4TrailPickHTML(st, reached); wirePick(); });
  const wirePick = ()=> root.querySelectorAll('[data-tr-claim]').forEach(b=> b.onclick = ()=>{ const r = b.getBoundingClientRect(), cur = res4TrailClaim(+b.dataset.trClaim); renderTrailPage(); if(cur) try{ rewardRush(r, cur); }catch(e){} });
  wirePick();
  const all = document.getElementById('trClaimAll'); if(all) all.onclick = ()=>{ const r = all.getBoundingClientRect(), cur = res4TrailClaimAll(); renderTrailPage(); try{ rewardRush(r, cur); }catch(e){} };
  const chest = document.getElementById('trChest'); if(chest) chest.onclick = ()=>{ if(res4TrailClaimChest()) renderTrailPage(); else denyShake(chest); };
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
function searchResultsHTML(){
  if(Social.searching) return '<p class="fr-empty">Searching…</p>';
  if(Social.searchResults===null) return '';
  if(!Social.searchResults.length) return `<p class="fr-empty">No players found for “${escapeHtml(Social.searchTerm)}”. Names need 3+ letters; friend codes are 6 characters.</p>`;
  const known = new Map(Social.rows.map(r=> [r.requester_id===cloudUserId ? r.addressee_id : r.requester_id, r]));
  return Social.searchResults.map(p=>{
    const r = known.get(p.id);
    const state = !r ? `<button type="button" class="btn small primary" data-fr-add="${p.id}">＋ Add</button>`
      : r.status==='accepted' ? '<span class="fr-pending">Friends ✓</span>'
      : r.status==='pending' ? (r.addressee_id===cloudUserId ? `<button type="button" class="btn small primary" data-fr-accept="${r.id}">Accept</button>` : '<span class="fr-pending">Requested</span>')
      : '<span class="fr-pending">Blocked</span>';
    return `<div class="fr-row"><div class="fr-avatar" aria-hidden="true">${escapeHtml((p.display_name||'?').charAt(0).toUpperCase())}</div><div class="fr-main"><div class="fr-name">${escapeHtml(p.display_name||'Player')}</div><div class="fr-sub">#${escapeHtml(p.friend_code||'')} · Rating ${Math.round(p.rating||1500)}</div></div><div class="fr-actions">${state}</div></div>`;
  }).join('');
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
function renderFriendsListOnly(){ const el = document.getElementById('frLists'); if(el){ el.innerHTML = friendsListHTML(); } }
function rpcMissing(err){ const code = String((err && err.code) || ''), msg = String((err && (err.message || err.details)) || ''); return code === 'PGRST202' || code === '42883' || /could not find the function/i.test(msg); }
async function rpcV2(name, args){
  if(!marketV2Missing[name]){
    const r = await sbClient.rpc(name + '_v2', args);
    if(!r.error || !rpcMissing(r.error)) return r;
    marketV2Missing[name] = true;
  }
  return sbClient.rpc(name, args);
}
function marketCopyFrom(id, e, c){
  c = c || {foil: false}; const b = copyBaseLevelOf(id), L = Math.max(0, Math.min(LIMIT_BREAK_LEVEL, e.l == null ? b : e.l | 0)), i = Math.min(L, Math.max(0, e.i | 0));
  copyRekey(id, c, e.u); c.level = L; if(L < b) c.hatch = 1; else delete c.hatch; if(i > 0) c.free = i; else delete c.free;
  if(e.f){ c.foil = true; if(typeof e.f === 'string' && /^[a-z]{2,12}$/.test(e.f)) c.finish = e.f; } if(e.s) c.shiny = true;
  return c;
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
function marketSellIdx(id){ const i = spendableCopyIdx(id)[0]; return (myCardCopies[id] || []).length > 1 && i != null ? i : -1; }
function placeOverlay(cls, html, ms){
  const f = document.createElement('div'); f.className = cls; f.setAttribute('aria-hidden','true'); f.innerHTML = html || '';
  document.body.appendChild(f); setTimeout(()=> f.remove(), ms || 900);
}
function goHome(){
  playSubTab = 'conquest';
  switchTab('home');
}
function caveScreenHole(cr, clip){
  const r = clip ? {left: Math.max(cr.left, clip.left), top: Math.max(cr.top, clip.top), right: Math.min(cr.right, clip.right), bottom: Math.min(cr.bottom, clip.bottom)} : cr;
  if(!r || !(r.right - r.left > 0) || !(r.bottom - r.top > 0)) return null;
  const px = v=> v.toFixed(1) + 'px';
  return {img: [`linear-gradient(to bottom, #000 ${px(r.top)}, transparent ${px(r.top)})`, `linear-gradient(to bottom, transparent ${px(r.bottom)}, #000 ${px(r.bottom)})`,
    `linear-gradient(to right, #000 ${px(r.left)}, transparent ${px(r.left)})`, `linear-gradient(to right, transparent ${px(r.right)}, #000 ${px(r.right)})`], comp: ['add', 'add', 'add', 'add']};
}
function mountCaveFires(canvas, map){
  canvas.querySelectorAll(':scope > .cave-fire').forEach(e=> e.remove());
  if(!mapBlotsOut(map) || map.endless) return;
  const progress = loadConquestProgress();
  const nodes = [...canvas.querySelectorAll(':scope > .map-node[data-lkey]:not(.kind-tutorial)')].map(n=> ({key: n.dataset.lkey, x: parseFloat(n.style.left), y: parseFloat(n.style.top)})).filter(q=> isFinite(q.x) && isFinite(q.y));
  const seen = caveFiresSeen[map.id], first = !seen, lit = new Set(seen || []), glow = map.id === 'mj', reduce = reducedMotion();
  let k = 0;
  caveFireSpots(map.id, nodes).forEach(sp=>{
    const done = progress.completed.includes(conquestNodeId(map.id, sp.key)), fresh = done && !first && !lit.has(sp.key + '@' + sp.x.toFixed(1));
    const f = document.createElement('span'); f.className = 'cave-fire' + (glow ? ' is-glow' : '') + (done && !fresh ? ' is-lit' : ''); f.setAttribute('aria-hidden', 'true');
    f.dataset.fireNode = sp.key; f.style.left = sp.x.toFixed(2) + '%'; f.style.top = sp.y.toFixed(2) + '%';
    f.innerHTML = '<i class="cf-glow"></i><i class="cf-stones"></i><i class="cf-logs"></i><i class="cf-flame"></i><i class="cf-flame cf-f2"></i><i class="cf-spark"></i>';
    canvas.appendChild(f);
    if(fresh){ const delay = (reduce ? 300 : 1500) + (k++) * 450;
      setTimeout(()=>{ if(!f.isConnected) return; f.classList.add('is-lit', 'is-igniting'); try{ SoundKit.fireIgnite && SoundKit.fireIgnite(); }catch(e){} setTimeout(()=> f.classList.remove('is-igniting'), 1600); }, delay); }
    if(done) lit.add(sp.key + '@' + sp.x.toFixed(1));
  });
  caveFiresSeen[map.id] = lit;
  try{ ui13MountTorch(canvas, map); }catch(e){}
}
function ui13TorchTaken(){ try{ return !!loadDialogueFlags()[UI13_TORCH.flag]; }catch(e){ return false; } }
function emptyFieldPoint(bf){
  const b = bf.getBoundingClientRect();
  const cards = [...bf.querySelectorAll('.board-card:not(.slot-target):not(.empty-slot):not(.center-slot-empty)')].map(c=> c.getBoundingClientRect()).filter(r=> r.width);
  for(let t = 0; t < 40; t++){
    const x = b.left + b.width*(0.08 + Math.random()*0.84), y = b.top + b.height*(0.15 + Math.random()*0.7);
    if(cards.every(r=> x < r.left - 30 || x > r.right + 30 || y < r.top - 20 || y > r.bottom + 20)) return {x, y, b};
  }
  return null;
}
function battleLightAt(el, dmgType, big){
  if(!battleWeather || !battleWeather.flash || !el) return;
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  const b = bf.getBoundingClientRect(), r = el.getBoundingClientRect();
  const x = Math.max(0, Math.min(1, (r.left + r.width/2 - b.left)/b.width));
  const y = Math.max(0, Math.min(1, (r.top + r.height/2 - b.top)/b.height));
  battleWeather.flash(x, y, LIGHT_COLORS[dmgType] || LIGHT_COLORS.physical, big ? 0.9 : 0.55, big ? 0.6 : 0.32, big ? 900 : 520);
  if(big && battleWeather.wave) battleWeather.wave(x, y, LIGHT_COLORS[dmgType] || LIGHT_COLORS.physical, 0.9, 760);
}
function closeAnyOpenSettingsPanel(){
  SETTINGS_OPEN.clear(); settingsFlagSync();
  document.querySelectorAll('.settings-panel').forEach(p=>{
    if(p.hidden) return;
    p.hidden = true;
    const btn = document.getElementById(p.id.replace('settingsPanel','settingsBtn'));
    if(btn){ btn.classList.remove('is-open'); btn.setAttribute('aria-expanded','false'); }
  });
}
function showSpeechBubble(el, text, extraClass, opts){
  if(!el) return;
  const holdS = opts && opts.hold != null ? opts.hold : 1.4;
  if(el._bubble && el._bubble.isConnected) el._bubble.remove();
  const b = document.createElement('div'); el._bubble = b;
  b.className = 'speech-bubble' + (extraClass ? ' ' + extraClass : '');
  b.textContent = text;
  document.body.appendChild(b);
  const bubbleRect = {width: b.offsetWidth, height: b.offsetHeight};
  const uid = el.getAttribute && el.getAttribute('data-uid'), lkey = el.getAttribute && el.getAttribute('data-lkey');
  const f = {b, anchor: el, uid, lkey, bw: bubbleRect.width, bh: bubbleRect.height, l: null, t: null};
  bubbleFollowRead(f); bubbleFollowWrite(f);
  bubbleFollowers.add(f); bubbleFollowStart();
  if(window.StoryUI && StoryUI.bubble(b, holdS)){   }
  else if(hasGsap()){
    gsap.timeline({onComplete:()=> b.remove()})
      .to(b, {opacity:1, scale:1, y:0, duration:.22, ease:'back.out(2.2)'})
      .to(b, {opacity:1, duration:holdS})
      .to(b, {opacity:0, y:-8, duration:.3, ease:'power1.in'});
  } else {
    b.style.opacity = '1'; b.style.transform = 'translateY(0) scale(1)';
    setTimeout(()=>{ b.style.opacity='0'; }, 300 + holdS*1000);
    setTimeout(()=> b.remove(), 650 + holdS*1000);
  }
}
function rankPoolRating(){ return rankToRating(rankSeek('collection')); }
function rankTake(kind, s, d){
  const note = d.status === 'unknown' ? 'offline' : d.draw ? 'draw' : d.refused === 'fast' ? 'fast' : d.refused || d.status === 'lapsed' ? 'lapsed' : null;
  const out = note || !d.state ? {note: note || 'lapsed'} : rankOut(kind, rankState(kind, s), d.state, d);
  if(d.state) s[kind] = d.state; delete rankHomeAt[kind]; return rankLast(kind, s, out);
}
function rankFinish(kind, id, outcome, oppPts, done){
  const ref = rankRef(id), s = rankLoad(), o = s.open[kind], how = o && o.ref === ref ? o.how : s.srv ? 'fail' : 'local', keep = out=>{ rankLast(kind, s, out); rankSave(s); return out; };
  if(rankStarts[ref]){
    rankEnded.add(ref); if(o && o.ref === ref) o.out = outcome; const now = keep({note: 'counting'}), st = rankStarts[ref];
    rankLine(kind, ()=> st.then(()=> new Promise(res=>{ const end = a=>{ try{ if(done) done(a); }catch(e){} res(); }, a = rankFinish(kind, id, outcome, oppPts, end); if(a.note !== 'counting') end(a); }))); return now; }
  if(o && o.ref === ref) delete s.open[kind];
  const local = s=>{
    if(kind === 'collection' && !outcome){ rankLast(kind, s, {note: 'draw'}); rankSave(s); return s.last[kind]; }
    const st = rankState(kind, s), me = st.pts != null ? st.pts : BramblewoodRank.placementNext(st).pts, opp = Math.min(me + 200, oppPts == null ? Math.min(me, RANK_OPP_TOP) : Math.min(oppPts, RANK_PEER_TOP));
    const r = BramblewoodRank.applyResult(st, kind === 'expedition' ? {wentOutAt: outcome, opponents: [{pts: opp}]} : {wins: outcome > 0 ? 1 : 0, losses: outcome < 0 ? 1 : 0, opponents: [{pts: opp}]});
    const out = rankOut(kind, st, r.state, r); s[kind] = r.state; rankLast(kind, s, out); rankSave(s); rankMoment(out); return out; };
  if(how === 'local' || rankMissing) return local(s);
  if(how === 'fail' || s.wait[kind] && s.wait[kind].ref !== ref) return keep({note: 'offline'});
  if(!rankOnline() && !s.srv) return local(s);
  s.wait[kind] = {ref, outcome}; if(!rankOnline()) return keep({note: 'wait'}); const now = keep({note: 'counting'});
  const sent = rankCall('rank_report', {p_kind: kind, p_ref: ref, p_outcome: outcome}).then(d=>{ const s2 = rankLoad(); let a;
    if(d.err && s2.srv && !rankMissing){ a = s2.wait[kind] && s2.wait[kind].ref === ref ? rankLast(kind, s2, {note: 'wait'}) : s2.last[kind]; rankSave(s2); return done(a); }
    if(!rankWaitDone(kind, s2, ref)) return done(s2.last[kind]);
    if(rankMissing || d.err || d.status === 'unknown' && !s2.srv) return done(local(s2));
    a = rankTake(kind, s2, d); rankSave(s2); if(a.a) rankMoment(a); done(a); }).catch(()=>{});
  rankQ[kind] = (rankQ[kind] || Promise.resolve()).then(()=> sent);
  return now;
}
function rankHex(lv, title){ const t = (((typeof window !== 'undefined' && window.FX || {}).V || {}).rankTiers || [])[Math.max(0, (lv || 1) - 1)] || {icon: '', c: '#d8b07a', d: '#6a4420'};
  return `<i class="rank2-hex" style="--c:${t.c};--d:${t.d}" ${title ? `role="img" title="${escapeAttr(title)}" aria-label="${escapeAttr(title)}"` : 'aria-hidden="true"'}><span>${t.icon}</span></i>`; }
async function rankHomeLoad(kind){
  if(!rankOnline() || rankHomeAt[kind] === 'busy') return; rankHomeAt[kind] = 'busy'; await rankFlush(kind); const d = await rankCall('rank_home', {p_kind: kind}); rankHomeAt[kind] = Date.now(); rankHomeErr[kind] = !!d.err && !rankMissing;
  if(!d.err){ rankHome[kind] = d; const s = rankLoad(); s.srv = 1; if(d.me && d.me.state) s[kind] = d.me.state; rankSave(s); }
  if(currentTab === 'ranking') renderRanking();
}