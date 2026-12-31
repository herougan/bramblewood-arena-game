
function meiosisWarning(e){
  e = e || {}; if(!e.meiosis) return '';
  const others = Object.keys(e).filter(k=> k !== 'meiosis' && k !== 'triggers' && !/Hp$|N$|Grant$/.test(k) && e[k] !== false && e[k] != null).length + (Array.isArray(e.triggers) ? e.triggers.length : 0);
  return others > 2 ? `Meiosis is for simple units only: this card has ${others} other skills (2 at most).` : '';
}
function skillIconHTML(k){ return SKILL_ICON_HTML[k] || SKILL_ICON[k] || ''; }
function iconBarHTML(o){
  const lab = {search: TX('ui.uiux1b-search'), sort: TX('ui.uiux1b-sort'), filters: TX('ui.uiux1b-filters'), more: TX('ui.uiux1a-more')};
  const btn = (k, extra)=> `<button type="button" class="ib-btn" data-ib="${k}" ${k === 'filters' && o.filters.id ? `id="${o.filters.id}" ` : ''}aria-label="${escapeAttr(lab[k])}" title="${escapeAttr(lab[k])}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IB_SVG[k]}</svg>${extra || ''}</button>`;
  return `<div class="ib-bar${o.search && o.search.open ? ' ib-search-open' : ''}">${o.primary ? `<div class="ib-primary">${o.primary}</div>` : ''}<div class="ib-icons">${o.search ? `<span class="ib-search">${o.search.html}</span>${btn('search')}` : ''}${o.sort ? btn('sort') : ''}${o.filters ? btn('filters', o.filters.count ? `<b class="cx-fcount ib-badge">${o.filters.count}</b>` : '') : ''}${o.overflow ? btn('more') : ''}</div></div>`;
}
function wireIconBar(root, h){
  root.querySelectorAll('.ib-btn').forEach(b=>{
    const k = b.dataset.ib, wasLong = wireLongPressLabel(b);
    b.addEventListener('click', ()=>{ if(wasLong()) return; if(k === 'search'){ const bar = b.closest('.ib-bar'); bar.classList.toggle('ib-search-open'); const i = bar.querySelector('.ib-search input'); if(bar.classList.contains('ib-search-open') && i) i.focus(); } else if(h && h[k === 'more' ? 'overflow' : k]) h[k === 'more' ? 'overflow' : k](b); });
  });
}
function filterSheet({title, sections, onClear, n}){
  bwSheetClose();
  const body = document.createElement('div'), homes = []; body.className = 'fs-body';
  (sections || []).forEach(s=>{ const sec = document.createElement('section'); sec.className = 'fs-sec codex-toolbar' + (s.cls ? ' ' + s.cls : '');
    (s.nodes || []).filter(Boolean).forEach(nd=>{ homes.push([nd, nd.parentNode]); sec.appendChild(nd); }); if(sec.childNodes.length) body.appendChild(sec); });
  const sh = bwSheet({title, body, actions: [{label: TX('ui.uiux1b-show', {n: n | 0}), primary: true}].concat(onClear ? [{label: TX('ui.uiux1b-clear'), ghost: true, keepOpen: true, onClick: onClear}] : []),
    onClose: ()=>{ homes.forEach(([nd, p])=>{ if(p && p.isConnected) p.appendChild(nd); }); filterSheetCur = null; } });
  filterSheetCur = {btn: sh.el.querySelector('.bws-actions [data-a="0"]'), n};
  return sh;
}
function skillIconFor(k, d){ if(d && Array.isArray(d.mysterySkills) && d.mysterySkills.includes(k)) return '❓';   if(k === 'transform'){ const tf = d && d.effects && d.effects.transform; if(tf && TRANSFORM_ICON[tf.name]) return TRANSFORM_ICON[tf.name]; }
  return (k === 'fork' && isCrabDef(d)) ? '🦞' : (SKILL_ICON[k] || ''); }
function bloom2Out(v){ const b = bloom2Value(v), w = [...new Set(b.when.filter(k=> BLOOM2_CONDS.includes(k)))]; if(!w.length) return null;
  const o = {when: w, mode: b.mode}; if(b.lumber > 0) o.lumber = b.lumber; return o; }
function bloomLabel(bw){ bw = bw || {}; const w = (Array.isArray(bw.when) ? bw.when : [bw.when]).filter(Boolean).map(k=> BLOOM_COND_NAMES[k] || k), gr = bw.grant && typeof bw.grant === 'object' && Object.keys(bw.grant).length ? bw.grant : null;
  const a = bw.atk != null ? Number(bw.atk)||0 : (gr ? 0 : 2), h = bw.hp != null ? Number(bw.hp)||0 : (gr ? 0 : 2);
  return `Bloom (${w.join(bw.mode === 'or' ? ' or ' : ' & ') || '?'})${a || h || !gr ? `: +${a}/+${h}` : ''}${gr ? ' ' + grantBraceText(gr) : ''}`;
}
function ritualFromVals(v){ const a = Array.isArray(v) ? v : [v, v, v], out = {}; RITUAL_CONDS.forEach((c, i)=>{ const n = Math.max(0, Math.round(Number(a[i])||0)); if(n) out[c.k] = n; }); return Object.keys(out).length ? out : null; }
function ritualShapeHTML(corners, opts){ opts = opts || {}; const n = corners.length, W = opts.w || 120, H = opts.h || 104, cx = W / 2, R = opts.r || Math.min(W, H) * 0.36, cy = n === 3 ? H * 0.58 : H / 2;
  const pts = corners.map((_, i)=>{ const t = -Math.PI / 2 + i * 2 * Math.PI / Math.max(1, n); return [cx + (n === 2 ? (i ? 1 : -1) * R : R * Math.cos(t)), n === 2 ? cy : cy + R * Math.sin(t)]; });
  const shape = n >= 3 ? `<polygon points="${pts.map(p=> p.map(x=> x.toFixed(1)).join(',')).join(' ')}"/>` : n === 2 ? `<line x1="${pts[0][0]}" y1="${cy}" x2="${pts[1][0]}" y2="${cy}"/>` : '';
  return `<span class="ritual-shape${opts.cls ? ' ' + opts.cls : ''}" style="width:${W}px; height:${H}px" role="group" aria-label="${escapeAttr(opts.label || 'Ritual')}"><svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${shape}</svg>${corners.map((c, i)=> `<span class="rs-pt" style="left:${pts[i][0].toFixed(1)}px; top:${pts[i][1].toFixed(1)}px">${c.html}</span>`).join('')}</span>`; }
function bloomToText(bw){ return bloomLabel(bw).replace(/^Bloom \(|\)/g, '').replace(':', ''); }
function parseBloomText(v){ const raw = String(v||''), br = raw.match(/\{([^}]*)\}/), grant = br ? parseGrantText(br[1]) : null;
  const t = raw.replace(/\{[^}]*\}/g, ' ').toLowerCase().replace(/full moon/g, 'fullmoon'); const m = t.match(/\+?(-?\d+)\s*\/\s*\+?(-?\d+)/);
  const when = Object.keys(BLOOM_COND_NAMES).filter(k=> new RegExp('\\b' + k + '\\b').test(t.replace(m ? m[0] : '', '')));
  if(!when.length) return null; const out = {when, mode: /\bor\b/.test(t) ? 'or' : 'and'}; const hasGrant = !!(grant && Object.keys(grant).length); if(hasGrant) out.grant = grant;
  if(m){ out.atk = Math.max(0, Number(m[1])||0); out.hp = Math.max(0, Number(m[2])||0); } else if(!hasGrant){ out.atk = 2; out.hp = 2; } return out; }
function atSkillDefault(p, v){ const d = p && p.defaultValue; if(d == null || v == null) return false;
  if(Array.isArray(d)){ const a = phaseVals(v); return d.every((x, i)=> (Number(a[i])||0) === (Number(x)||0)); }
  return v === true || Number(v) === Number(d); }
function skillValSuffix(p, v){ return atSkillDefault(p, v) ? '' : valSuffix(v); }
function eng23CrepVals(v){ const n = x=> Math.max(0, Number(x)||0);
  if(Array.isArray(v)) return v.length >= 4 ? [n(v[0]), n(v[1]), n(v[2]), n(v[3])] : [n(v[0]), n(v[1]), n(v[0]), n(v[1])];
  return v === true ? [1, 0, 0, 1]   : [n(v), 0, n(v), 0]; }
function eng23CrepApply(e, vals){ const [da, dh, na, nh] = eng23CrepVals(vals); if(!(da || dh || na || nh)) return;
  delete e.crepuscularDay; delete e.crepuscularNight; delete e.crepuscularHp;
  if(da === na && dh === nh){ e.crepuscular = da; if(dh > 0) e.crepuscularHp = dh; return; }
  e.crepuscular = true; if(da === 1 && dh === 0 && na === 0 && nh === 1) return;
  if(da || dh) e.crepuscularDay = [da, dh]; if(na || nh) e.crepuscularNight = [na, nh]; }
function eng23CrepHead(v){ const [da, dh, na, nh] = eng23CrepVals(v);
  if(da === 0 && dh === 0 && na === 0 && nh === 1) return 'Crepuscular'; if(da === na && dh === nh) return `Crepuscular +${da}/+${dh}`;
  return TX('ui.eng23-crep-head', {day: `+${da}/+${dh}`, night: `+${na}/+${nh}`}); }
function trigStatusName(k){ return TX('ui.eng36-st-' + ({poison:'venom', fragile:'brittle'}[k] || k)); }
function topLevelTriggerOptions(cur){
  const familyKeys = new Set(TRIGGER_FAMILIES.flatMap(f=>f.subs.map(s=>s.key)));
  const standalone = TRIGGER_DEFS.filter(t=>!familyKeys.has(t.key) && (!t.retired || t.key === cur)).map(t=>({value:t.key, label:t.label, desc:t.desc}));
  const families = TRIGGER_FAMILIES.map(f=>({value:f.familyKey, label:f.label, desc:f.desc}));
  return [...standalone, ...families];
}
function en6SeasonName(k){ return TX('ui.en6-season-' + (EN6_SEASONS_APP.includes(k) ? k : 'winter')); }
function en7TipsOn(e, base){ return ['poison', 'bleed'].filter(st=> Object.keys(EN7_TIP_APP).some(k=> EN7_TIP_APP[k].base === base && EN7_TIP_APP[k].st === st && e && e[k])); }
function eng27UnfortifyParts(v){ const out = {}; if(v === true) return {vulnerable: 1}; if(!v) return out;
  if(typeof v === 'object'){ ['vulnerable', 'health'].forEach(k=>{ const n = Math.abs(Math.round(Number(v[k])||0)); if(n > 0) out[k] = n; }); return out; }
  String(v).split(/[,;&]/).forEach(x=>{ const t = x.trim().toLowerCase(); if(!t) return; const m = /([+-]?\d+)/.exec(t), n = m ? Math.abs(Number(m[1])) : 1;
    const k = /health|hp/.test(t) ? 'health' : /vulnerab/.test(t) ? 'vulnerable' : null; if(k && n > 0) out[k] = (out[k]||0) + n; }); return out; }
function eng27EncoreWhen(v){ const bc = v && typeof v === 'object' ? v : parseBloomCopyText(v); return bc && bc.when && bc.when.length ? bloomCopyToText(bc) : 'Kill'; }
function eng27GrantN(g){ return Math.max(1, Math.round(Number(g && g.n) || 2)); }
function s3bAttuneHead(p, e){ const a = s3bAttune(null, e); return `${TX('ui.skn-attunement-' + a.el)} ${a.n}`; }
function bloom2IsTiny(defId){ const d = getCardDefs()[defId]; return !!(d && d.effects && (d.effects.tiny || d.effects.gorge  ) && !d.cardType && !d.field); }
function bloom2HugeLockFx(ev, el){ try{ if(el) floatText(el, (ev.gorge ? '🍗 ' : '🦣 ') + TX('ui.bloom2-huge-pill'), 'faded');
  const m = matchState; if(m && ev.side === (viewerHandPid(m) === 2 ? 'B' : 'A')) battleToast(TX(ev.gorge ? 'ui.sknew1-toast-gorge' : 'ui.bloom2-toast-huge'), 'warn'); }catch(e){} }
function eng50GrantChoices(){ try{ if(!bwDataReady('skill-costs')) bwData('skill-costs').then(()=>{}, ()=>{});   return (SKILL_COSTS_TABLE.actions || []).filter(a=> /^grant\.[a-z]/.test(a.id)).map(a=> a.id.slice(6)).filter(k=> PASSIVE_DEFS.some(p=> p.key === k)); }catch(e){ return []; } }
function eng24BarmorN(v){ const n = Math.round(Number(v)); return v === true || !(n > 0) ? 1 : n; }
function eng30Carrier(c, defs){ const d = c && defs ? defs[c._condBase || c.defId] || defs[c.defId] : null, e = (d && d.effects) || {}; return !!(e.consecration || e.desecration); }
function eng36StatusLabel(k){ const s = ENG36_STATUS_LIST[k] || {}; return (s.icon ? s.icon + ' ' : '') + TX('ui.eng36-status-of', {name: TX('ui.eng36-st-' + k)}); }
function cardTypes(){ const defs = getCardDefs(); if(cardTypesMemo && cardTypesMemo.defs === defs) return cardTypesMemo;
  const names = new Set(Object.keys(ARCHETYPE_ICON)), n = new Map(), X = typeof BramblewoodTaxonomy !== 'undefined' ? BramblewoodTaxonomy : null;
  Object.values(defs).forEach(d=>{ if(!d || d.token || d.test || d.derivedFrom) return; const up = new Set(); (d.archetypes || []).forEach(a=>{ names.add(a); (X ? X.ancestors(a) : [a]).forEach(k=> up.add(k)); }); up.forEach(k=> n.set(k, (n.get(k) || 0) + 1)); });
  return cardTypesMemo = {defs, list: [...names].sort(), n: a=> n.get(X ? X.key(a) : a) || 0}; }
function resistOptionLabel(v){
  if(!v) return '…';
  if(typeof v === 'string' && v.indexOf('status:') === 0) return eng36StatusLabel(v.slice(7));
  if(DMG_LABEL[v]) return DMG_LABEL[v];
  if(ARCHETYPE_ICON[v]) return v;
  const spaced = v.replace(/([a-z])([A-Z])/g, '$1 $2');
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}
function roadBossCap(n){ return roadStepCap(n, 2); }
function roadRarityCap(n, kind, mapId){
  if(n == null || n < 0) return null;
  const k = String(kind || 'skirmish').replace(/^champion$/, 'elite');
  if(k === 'tutorial' || k === 'raidboss') return null;
  let onSide = false; try{ const mm = mapId && typeof CONQUEST_MAPS !== 'undefined' && CONQUEST_MAPS.find(x=> x.id === mapId); onSide = !!(mm && mm.sub);
    if(mm && mm.capByUnlock && typeof mapUnlockNumberOf === 'function'){ const u = mapUnlockNumberOf(mapId); if(u != null && u > n) n = u; } }catch(e){}
  let up = (/boss/.test(k) || k === 'dungeon') ? 2 : k === 'elite' ? 1 : 0;
  if(n === BAL2_FIRST_RARE_MAP && k === 'elite') up = 0;
  let cap = roadStepCap(n, up, false);
  const side = mapId && SIDE_RARITY_INTRO[mapId];
  if(side && roadRarityStep(side) > roadRarityStep(cap)) cap = side;
  return cap;
}
function roadRarityOk(rarity, n, kind, mapId){ const cap = roadRarityCap(n, kind, mapId); return !cap || roadRarityStep(rarity) <= roadRarityStep(cap); }
function rarityRevealedForPlayer(r, reach){
  const k = ROAD_RARITY_STEPS[roadRarityStep(r)], at = RARITY_INTRO[k] || 0;
  if(reach == null){ try{ reach = trackMapReached(); }catch(e){ reach = 0; } }
  const side = Object.keys(SIDE_RARITY_INTRO).find(id=> SIDE_RARITY_INTRO[id] === k);
  if(roadNever(r)) return false;
  if(side){ if(reach >= (ROAD_MAIN_FROM[k] || ROAD_EPIC_HEROIC_FROM)) return true; try{ return typeof conquestMapCleared === 'function' && conquestMapCleared(side); }catch(e){ return false; } }
  return reach >= at;
}
function editionRootId(d){ return (d && d.hallOfFame && d.hallOfFame.baseId) || (d && d.id); }
function deckRankLabel(rank){ const rd = typeof RARITY_DEFS !== 'undefined' && RARITY_DEFS.find(r=> r.key === rank); return rd ? rd.label : rank; }
function deckRankLimitText(b){ return b.rank === 'legendary' ? TX('ui.dr-limit-legendary', {n: b.cap}) : b.rank === 'mythic' ? TX('ui.dr-limit-mythic', {n: b.cap}) : TX('ui.dr-limit-rank', {n: b.cap, rank: _t(deckRankLabel(b.rank))}); }
function splashEffectDef(key){ return SPLASH_EFFECT_DEFS.find(s=>s.key===key) || SPLASH_EFFECT_DEFS[0]; }
function liveAmountValue(mode, liveCard){
  if(!liveCard) return null;
  if(mode==='attack') return liveCard.atk;
  if(mode==='health') return liveCard.hp;
  return null;
}
function kwPopHide(){ if(kwPopEl) kwPopEl.classList.remove('on'); kwPopFor = null; }
function abilityListHTML(lines, extra){
  const {lines: ls, gloss} = keywordizeLines(lines);
  const more = (extra || []).join('');
  return `<ul>${ls.map(l=>`<li>${l}</li>`).join('')}</ul>` + (gloss.length || more ? `<div class="kw-gloss" role="note">${gloss.map(kw=> `<div>${kw.c ? `<b class="kw" style="--kw:${kw.c}">${kw.name}</b>` : `<b class="kw kw-term">${kw.name}</b>`}: ${kw.text}</div>`).join('')}${more}</div>` : '');
}
function sleepSkillText(v){ const c = Array.isArray(v) ? Number(v[0])||0 : 0, d = Array.isArray(v) ? Math.max(1, Number(v[1])||1) : 1, s = d === 1 ? '' : 's';
  return !c ? procSkillText('put the target to Sleep')(v) : c >= 100 ? TX('ui.sk-sleep-sure', {n: d, s, m: d + 1}) : TX('ui.sk-sleep-chance', {c, n: d, s, m: d + 1}); }
function sknew2Mine(ev){ try{ const m = matchState; return !!m && ev.side === (viewerHandPid(m) === 2 ? 'B' : 'A'); }catch(e){ return false; } }
function amoreLiveState(c){ const lc = c ? (currentCardByUidSafe(c.uid) || c) : null; return !lc ? 'single' : lc.amoreBroken ? 'broken' : lc.amoreWith != null ? 'love' : 'single'; }
function pounceWords(v){ const m = pounceMode(v); return m === 'attack' ? '&lt;Att&gt;' : m === 'health' ? '&lt;Hp&gt;' : String(numOr(Array.isArray(v) ? v[1] : v, 1)); }
function skTextHas(k){ return typeof txHas === 'function' && txHas(k); }
function skillRevealSave(st){ try{ localStorage.setItem(SKILL_REVEAL_KEY, JSON.stringify(st)); }catch(e){} skillRevealMemo = null; }
function noteMapEnteredForReveal(mapId){ let n = null; try{ const em = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS.find(x=> x.id === mapId) : null; if(!(em && em.endless && !em.sub)) n = mapNumberOf(mapId); }catch(e){} if(n == null) return;
  const st = skillRevealState(); if(n > st.maxMap) st.maxMap = n;
  try{ const mp = CONQUEST_MAPS.find(x=> x.id === mapId); if(DARK_MAPS.has(mapId) || (mp && subMapIsDark(mp))) Object.keys(SKILL_REVEAL_MAP).forEach(k=>{ if(SKILL_REVEAL_MAP[k].darkMap && !st.keys.includes(k)) st.keys.push(k); }); }catch(e){}
  st.fresh = (st.fresh || []).filter(x=> !x.seen);
  Object.keys(SKILL_REVEAL).forEach(k=>{ if(SKILL_REVEAL[k] <= n && !st.keys.includes(k)){ st.keys.push(k); if(!SKILL_NEW_SKIP.has(k) && !st.fresh.some(x=> x.k === k)) st.fresh.push({k, seen:false}); } }); skillRevealSave(st); }
function skillHiddenNow(key){ try{ if((matchState && matchState.mode === 'rogue') || document.body.classList.contains('play-ex')  ) return false; }catch(e){}   if(key && !TUT12_SHOWN.has(key) && revealTut12()) return true;   return hiddenSkillSet().has(key); }
function skillQChipHTML(){ return `<span class="skill-q" title="${escapeAttr(SKILL_Q_TIP)}" aria-label="${escapeAttr(SKILL_Q_TIP)}">?</span>`; }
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
function cheat2Build(){ try{ return (typeof BUILD_ID !== 'undefined' && !String(BUILD_ID).startsWith('__')) ? BUILD_ID : 'dev'; }catch(e){ return 'dev'; } }
function cheat2Flag(kind, detail){
  const st = cheat2State(), now = Date.now();
  if(st.flags.some(f=> f.k === kind && now - f.at < CHEAT2_REPEAT_MS)) return null;
  const f = {k: kind, d: detail || {}, at: now, b: cheat2Build()};
  st.flags.push(f); st.flags = st.flags.slice(-50); cheat2Put(st); cheat2SoonReport();
  return f;
}
function cheat2NoteGrant(kind, amount){ if(CHEAT2_GAIN_CAP[kind] != null && amount > 0) cheat2Mem.granted[kind] = (cheat2Mem.granted[kind] || 0) + amount; }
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
function bwCleanReload(){ let went = false; const go = ()=>{ if(!went){ went = true; location.reload(); } }; bwSwOff().then(go, go); setTimeout(go, 1500); }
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
function standardPoolIds(){
  const defs = buildStandardDefs();
  return Object.keys(defs).filter(id=>{ const d = defs[id]; return !d.token && !d.test && !d.hero && !d.hallOfFame && d.cardType!=='materia' && !(SPELLS_SHELVED && d.cardType==='spell') && !/^dev|^event/.test(d.rarity||''); });
}
function saveStandardDeck(c){ try{ localStorage.setItem(STANDARD_DECK_KEY, JSON.stringify(c)); }catch(e){} }
function openStandardDeckBuilder(onDone){
  let counts = loadStandardDeck(), q = '';
  const defs = buildStandardDefs(), pool = standardPoolIds().sort((a,b)=> (defs[a].name||a).localeCompare(defs[b].name||b));
  let ov = document.getElementById('stdDeckOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'stdDeckOverlay'; ov.className = 'modal-overlay std-deck-overlay'; document.body.appendChild(ov); }
  const cap = id=> maxCopiesForRarity(defs[id].rarity);
  const rankBlock = id=> deckRankBlockFor(counts, id, defs, deckLeaderIds());
  const row = id=>{ const d = defs[id], n = counts[id]||0, rb = rankBlock(id);
    return `<div class="std-row ${n?'is-in':''}"><span class="std-name">${escapeHtml(d.name||id)}</span><span class="std-meta">${escapeHtml(d.rarity||'common')} · ${d.attack!=null?d.attack:'–'}/${d.health!=null?d.health:'–'} · ⏳${d.wait!=null?d.wait:'?'}${d.cost?` · 🪵${d.cost}`:''}</span>
      <span class="std-ctl"><button type="button" class="btn small" data-std-dec="${id}" ${n?'':'disabled'} aria-label="Remove one">−</button><b>${n}</b><button type="button" class="btn small" data-std-inc="${id}" ${n>=cap(id) || rb?'disabled':''} ${rb ? `title="${escapeAttr(deckRankLimitText(rb))}"` : ''} aria-label="Add one">+</button>${rb && n < cap(id) ? `<small class="std-limit">${escapeHtml(deckRankLimitText(rb))}</small>` : ''}</span></div>`; };
  const draw = ()=>{
    const tot = deckTotal(counts), list = pool.filter(id=> !q || (defs[id].name||id).toLowerCase().includes(q));
    const inDeck = pool.filter(id=> counts[id]);
    ov.innerHTML = `<div class="modal std-deck-modal" role="dialog" aria-labelledby="stdTitle">
      <div class="modal-head-row"><h2 id="stdTitle">🃏 Standard deck</h2><button class="modal-close-btn" id="stdClose" aria-label="Close">✕</button></div>
      <p class="panel-sub">Every card, all at Level 1. No foils or shinies. <b class="${tot===DECK_SIZE?'std-ok':'std-bad'}">${tot} / ${DECK_SIZE}</b></p>
      <div class="std-in">${inDeck.length ? inDeck.map(row).join('') : '<p class="panel-sub">Empty. Add cards below.</p>'}</div>
      <input data-text-filter autocomplete="off" type="search" class="std-search" id="stdSearch" placeholder="Search all cards" value="${escapeHtml(q)}">
      <div class="std-pool">${list.filter(id=>!counts[id]).slice(0, 400).map(row).join('')}</div>
      <div class="auth-actions"><button type="button" class="btn" id="stdCopy">Copy my Collection deck</button><button type="button" class="btn primary" id="stdDone">Done</button></div></div>`;
    ov.hidden = false;
    const close = ()=>{ saveStandardDeck(counts); ov.hidden = true; ov.innerHTML = ''; if(onDone) onDone(); };
    ov.querySelector('#stdClose').onclick = close; ov.querySelector('#stdDone').onclick = close;
    ov.querySelector('#stdCopy').onclick = ()=>{ counts = {}; Object.keys(myDeckCounts||{}).forEach(id=>{ if(id!==HERO_ID && defs[id]) counts[id] = myDeckCounts[id]; }); draw(); };
    ov.querySelectorAll('[data-std-inc]').forEach(b=> b.onclick = ()=>{ const id = b.dataset.stdInc; if(deckTotal(counts)>=DECK_SIZE){ showToast(TX('toast.a-deck-is-exactly-cards', {DECK_SIZE}), 'warn'); return; } { const rb = rankBlock(id); if(rb){ showToast(deckRankLimitText(rb), 'warn'); return; } } counts[id] = Math.min(cap(id), (counts[id]||0)+1); draw(); });
    ov.querySelectorAll('[data-std-dec]').forEach(b=> b.onclick = ()=>{ const id = b.dataset.stdDec; counts[id] = (counts[id]||0)-1; if(counts[id]<=0) delete counts[id]; draw(); });
    const se = ov.querySelector('#stdSearch'); se.oninput = ()=>{ q = se.value.trim().toLowerCase(); const pos = se.selectionStart; draw(); const s2 = ov.querySelector('#stdSearch'); s2.focus(); try{ s2.setSelectionRange(pos,pos); }catch(e){} };
  };
  draw();
}
function ui23CardTagsHTML(seenNew, got, cls){ return (seenNew ? `<span class="${cls}" aria-hidden="true">${escapeHtml(TX('results.new'))}</span>` : '') + (got ? `<span class="${cls} ui23-get${seenNew ? ' ui23-late' : ''}" aria-hidden="true">${escapeHtml(TX('ui.ui23-get'))}</span>` : ''); }
function cardMapUsage(){
  if(_mapUsageCache) return _mapUsageCache;
  const use = {};
  (typeof CONQUEST_MAPS!=='undefined' ? CONQUEST_MAPS : []).forEach(map=> (map.nodes||[]).forEach(n=> Object.keys(n.deck||{}).forEach(id=>{ if(!use[id]) use[id] = map.id; })));
  return (_mapUsageCache = use);
}
function mysteryEggPick(rng){ rng = rng || Math.random; const defs = getCardDefs(), ids = EASTER_EGG_IDS.filter(id=> defs[id]); return ids.length ? ids[Math.floor(rng() * ids.length)] : null; }
function easterEggsShown(){ return !!adminModeEnabled; }
function rw3AllIds(){ return [...new Set(rw3Keys().flatMap(rw3List))]; }
function rw3MapOf(id){ return rw3Keys().find(k=> rw3List(k).includes(id)) || ''; }
function basicPackTier0(d){ packsetOff = true; try{ return basicPackTierOf(d); } finally { packsetOff = false; } }
function packTierCardIds(t, defs){ defs = defs || getCardDefs(); return Object.keys(defs).filter(id=> basicPackTierOf(defs[id]) === t); }
function cardWhereToGetText(d){
  if(isEasterEgg(d)) return easterEggsShown() ? TX('ui.ee-where') : 'Not obtainable yet';
  if(isUnattainable(d)) return 'Not obtainable yet';
  const src = cardSourceOf(d);
  if(src.kind==='base') return src.tutorialReward ? 'Reward for winning the tutorial' : 'Available from the start';
  if(src.kind==='map' && src.node){ const f = findConquestNode(src.id, src.node); return f ? `Win ${f.node.name} in ${f.map.name} (Conquest)` : 'A Conquest reward'; }
  if(src.kind==='pack' && d.faction === 'base') return TX('ui.codex-base-tip');
  if(src.kind==='pack' && Number(src.tier)===98) return TX('ui.packs4a-where-hamper');
  if(src.kind==='pack' && (Number(src.tier)===99 || Number(src.tier) >= 11)) return Number(src.tier)===99 ? 'The Mystery Booster (from the wandering trader)' : TX('ui.rp-where-faction')  ;
  if(typeof rw3IsReward === 'function' && rw3IsReward(d)) return TX('ui.rw3-elsewhere', {code: rw3CodeOf(d.derivedFrom || d.id)}); if(typeof rw3IsBaby === 'function' && rw3IsBaby(d)) return TX('ui.rw3-where-general');
  { const pt = basicPackTierOf(d); if(pt) return packTierName(pt) ? TX('ui.rw5-where-pack', {name: packTierName(pt)})   : TX('ui.rw5-where-pack-later'); }
  if(src.kind==='nest') return `The Nest: set ${({woodland:'a Woodland Egg', bird:'a Speckled Egg', otter:'a River Bundle', scaly:'a Leathery Egg', bug:'a Cocoon', water:'a Roe Pearl', beast:'a Den Bundle'})[src.egg] || 'an egg of this kind'} in a nest to get this egg card`;
  if(src.kind==='event') return `Event: ${(src.name||src.theme||'coming soon')}`;
  if(src.kind==='smith') return 'The Blacksmith: craft it at the Forge';
  if(src.kind==='secret') return 'A secret somewhere on the road';
  if(src.kind==='starpath') return TX('ui.c18-where-starpath', {path: c18StarPathName(src.path)});
  if(src.kind==='quest') return src.id === 'scale-trail' ? 'A hidden trail: follow the Dragon Scales' : 'A hidden quest on the road';
  if(src.kind==='raid'){ const r = (typeof allRaidDefs === 'function' ? allRaidDefs() : []).find(x=> x.id === src.id); return TX('ui.rc-source-raid', {name: r ? r.name : TX('ui.rc-a-raid'), shards: r ? raidShardName(r) : TX('ui.rc-trophy-shards')}); }
  if(typeof pzRewardOf === 'function' && pzRewardOf(d.id)) return TX('ui.pz-from');
  return 'Not obtainable yet';
}
function mapIndexOf(mapId){ return (typeof CONQUEST_MAPS!=='undefined' ? CONQUEST_MAPS : []).findIndex(m=>m.id===mapId); }
function codexSectionOf(d){
  const src = packViewSourceOf(d);
  const split = baseGameBeaten();
  const mapTier = idx=> idx < BASE_GAME_MAPS ? 1 : 2 + Math.floor((idx - BASE_GAME_MAPS)/10);
  if(src.kind==='materia') return {key:'materia', order:[9990,0,0,''], label:TX('ui.cx-sec-materia'), tip:TX('ui.cx-sec-materia-tip')};
  if(src.kind==='smith') return codexSmithSection();
  if(src.kind==='starpath') return c18StarPathSection();
  if(!split && (src.kind==='base' || src.kind==='map' || src.kind==='pack')) return {key:'1-0', order:[1,0,0,''], label:codexTierName(1), tier:1};
  if(src.kind==='base') return {key:'1-0', order:[1,0,0,''], label:codexTierName(1), tip:TX('ui.cx-sec-maps-tip', {n: 1, to: BASE_GAME_MAPS}), tier:1};
  if(src.kind==='map'){
    const idx = Math.max(0, mainConquestMaps().findIndex(m=> m.id===src.id || m.id===(CONQUEST_MAPS.find(x=> x.id===src.id)||{}).parent));
    const tier = mapTier(idx);
    return {key:`${tier}-0`, order:[tier,0,0,''], label:codexTierName(tier), tip: tier===1 ? TX('ui.cx-sec-maps-tip', {n: 1, to: BASE_GAME_MAPS}) : TX('ui.cx-sec-maps-tip', {n: BASE_GAME_MAPS + (tier-2)*10 + 1, to: BASE_GAME_MAPS + (tier-1)*10}), tier};
  }
  if(src.kind==='pack'){
    const tier = Math.max(1, Number(src.tier)||1);
    return {key:`${tier}-1`, order:[tier,1,0,''], label:TX('ui.cx-sec-packs'), tip:codexTierName(tier), tier};
  }
  if(src.kind==='event'){
    const theme = (src.theme||'Event').trim(), name = (src.name||'').trim();
    return {key:`ev-${theme}`, order:[9998,0,0,theme.toLowerCase()], label:theme, tip:TX('ui.cx-sec-events'), event:true, eventName:name};
  }
  return {key:'unsorted', order:[9997,0,0,''], label: adminModeEnabled ? 'Unassigned' : TX('ui.cx-sec-other'), tip: adminModeEnabled ? 'Not obtainable yet: set where to get it in the card’s detail view' : ''};
}
function codexSmithSection(){ return {key:'smith', order:[9991,0,0,''], label:TX('ui.cx-sec-smith'), tip:TX('ui.cx-sec-smith-tip')}; }
function codexGrouped(){ return codexSeparate == null ? adminModeEnabled : codexSeparate; }
function speciesIcon(sp){ return PHYLUM_ICON[speciesPhylum(sp)] || '🧬'; }
function phylaUnlocked(){
  if(adminModeEnabled) return true;
  try{ const sp = FEATURE_SPOTS.find(x=> x.key==='codex'), n = sp ? mapNumberOf(sp.map) : null; return n != null && playerMapReach() >= n + 5; }catch(e){ return false; }
}
function packSectionOf(src, pre){ const t = Number(src.tier) || 1; const k = t === 99 || t === 98 ? t : (t >= 11 && t <= 13) ? 11 : (t >= 1 && t <= 10 && typeof packTierName === 'function' && packTierName(t)) ? t : 10;
  return Object.assign({key: pre + '-pk-' + k, order: k === 11 ? [-1, 0, 0, ''] : [2, k >= 98 ? k - 87 : k, 0, '']}, packPoolSection(k)); }
function easterEggSectionOf(){ return {key:'easteregg', order:[9989,0,0,''], label:TX('ui.cx-sec-eggs'), tip:TX('ui.cx-sec-eggs-tip')}; }
function cardPowerScore(d){
  const e = d.effects || {};
  const skills = Object.keys(e).filter(k=> k!=='triggers' && e[k]).length + (Array.isArray(e.triggers) ? e.triggers.length : 0);
  return (Number(d.attack)||0) + (Number(d.health)||0)/3 + skills*1.5 - (Number(d.wait)||0)*0.5;
}
function antiqueCheck(d, defs){
  const hof = d.hallOfFame || {};
  if(!hof.improvement || !String(hof.improvement).trim()) return {ok:false, reason:'Antique needs an "improvement" note describing what was improved.'};
  if(maxCopiesForRarity(d.rarity) > 1) return {ok:false, reason:'Antique must use a 1-copy rarity (Unique/Legendary/Mythic/Ancient) so it can’t be stacked.'};
  const peers = Object.values(defs).filter(x=> x.id!==d.id && !x.test && !x.token && !isHofVariant(x) && (x.cost||0)===(d.cost||0)).map(cardPowerScore).sort((a,b)=>a-b);
  if(peers.length){
    const median = peers[Math.floor(peers.length/2)];
    const p = cardPowerScore(d);
    if(p > median) return {ok:false, reason:`Too strong for an Antique (power ${p.toFixed(1)} vs median ${median.toFixed(1)} at cost ${d.cost||0}). Antiques err on the lousy side.`};
  }
  return {ok:true};
}
function cloudCardData0(r){ return keepNewBaselineFields(r && r.id, dropCataphractOnReady(r && r.id, cloudCardData00(r))); }
function keepNewBaselineFields(id, d){
  const base = id && CARD_DEFS_BASELINE[id]; if(!d || !base) return d;
  const add = BASELINE_ONLY_FIELDS.filter(k=> base[k] != null && d[k] == null); if(!add.length) return d;
  const out = Object.assign({}, d); add.forEach(k=> out[k] = base[k]); return out;
}
function cloudCardData00(r){
  const d0 = r && r.data; if(!d0 || !d0.__patch) return migrateWorthyToBounty(dropStaleArtPath(r && r.id, d0));
  const d = d0;
  const base = CARD_DEFS_BASELINE[r.id]; if(!base) return null;
  const out = Object.assign({}, base);
  Object.keys(d).forEach(k=>{ if(k !== '__patch' && k !== '__ledger') out[k] = d[k]; });
  return migrateWorthyToBounty(out);
}
function persistMapLayouts(){ try{ localStorage.setItem(MAP_LAYOUT_KEY, JSON.stringify(mapLayoutOverrides)); }catch(e){} }
async function publishMapLayout(mapId){
  const positions = mapLayoutOverrides[mapId] || null;
  persistMapLayouts();
  const row = positions ? {data:{kind:'map-layout', mapId, positions}, deleted:false, deleted_snapshot:null}
                        : {data:null, deleted:true, deleted_snapshot:null};
  return cloudWriteCardOverride(`__cfg:map-layout:${mapId}`, row);
}
async function saveCard(def){
  const before = rawCardDef(def.id) || getCardDefs()[def.id] || null;
  const action = before ? 'edited' : 'created';
  if(!dbHandle){
    const published = await cloudWriteCardOverride(def.id, {data:def, deleted:false, deleted_snapshot:null});
    if(published) showToast(TX('toast.published-live-for-every-player', {v1: def.name || def.id}), 'ok');
    liveCards[def.id]=def;
    delete liveDeletes[def.id]; delete liveTombstones[def.id];
    persistLocalCardOverlay();
    onCardsChanged();
    await logTxn({action, cardId:def.id, cardName:def.name, icon:def.icon, before, after:def});
    return published;
  }
  await dbHandle.collection('cards').doc(def.id).set(def);
  await logTxn({action, cardId:def.id, cardName:def.name, icon:def.icon, before, after:def});
  return true;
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
function setMusicLevel(key, v){ try{ localStorage.setItem(key, String(Math.max(0, Math.min(1, v)))); }catch(e){} }
function ui53StatusHTML(uid){ const c = currentCardByUid(uid); return c ? liveStatusGlossHTML(c) : ''; }
function liveStatusGlossHTML(c){
  if(!c) return '';
  const rows = [];
  LIVE_STATUS_ROWS.forEach(([f, k, name, text, showN])=>{
    const v = c[f]; if(!(v === true || Number(v) > 0)) return;
    const n = v === true ? 0 : Number(v) || 0, kw = k ? STATUS_KEYWORDS.find(x=> x.k === k) : null;
    const head = `${name}${showN && n ? ' ' + n : ''}`;
    const rounds = !showN && n > 0 && LIVE_STATUS_ROUNDS.has(f) ? ` <small>(${n} round${n === 1 ? '' : 's'})</small>` : '';
    let t = ''; try{ t = text(n, c); }catch(e){ t = kw ? kw.text : ''; }
    rows.push(`<div>${kw && kw.c ? `<b class="kw" style="--kw:${kw.c}">${head}</b>` : `<b class="kw kw-term">${head}</b>`}${rounds}: ${escapeHtml(t)}</div>`);
  });
  { const dn = (c.daunts || []).reduce((t, x)=> t + (x.n || 0), 0); if(dn > 0) rows.push(`<div><b class="kw kw-term">Daunted ${dn}</b>: deals ${dn} less Attack until the end of next round.</div>`); }
  if(c.amoreWith != null) rows.push(c.amoreBroken ? `<div><b class="kw" style="--kw:#8a5a3b">Heartbroken</b>: its partner died. It keeps +0/+3; Regenerate 3 is gone.</div>` : `<div><b class="kw" style="--kw:#d6457a">In love</b>: +0/+3 and Regenerate 3 while its partner lives.</div>`);
  try{ ui32CounterRows(c).forEach(r=> rows.push(r)); }catch(e){}
  return rows.length ? `<div class="kw-gloss live-status-gloss" role="note" aria-label="Its statuses right now">${rows.join('')}</div>` : '';
}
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
function eng28LaterSkillsHTML(d){
  try{ const tip = TX('ui.lvl11-grows');
    const rows = lvl11LaterRows(d); if(!rows.length) return '';
    const say = TX('ui.bt3-learns-level', {n: Math.min(...rows.map(x=> x.lvl))}), t =   adminModeEnabled ? `${tip} (${rows.map(x=> `${(skillDefOf(x.key) || {}).label || x.key}, ${TX('ui.codex-skill-lvl', {n: x.lvl})}`).join('; ')})` : tip;
    return `<div class="eng28-later-row"><span class="skill-q eng28-later" title="${escapeAttr(t)}" aria-label="${escapeAttr(say)}">?</span><span class="uiq1-q-text">${escapeHtml(say)}</span></div>`;
  }catch(e){ return ''; }
}
function cardPopTextHTML(d){
  let lines = []; try{ lines = describeEffects(d, null, {terse:true}); }catch(e){}
  return `<div class="cp-text">${lines.length ? abilityListHTML(lines) : ''}${d.flavor ? `<div class="flavor">${d.flavor}</div>` : ''}</div>`;
}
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
function liveCardFromHoverEl(el){
  const m = matchState; if(!m) return null;
  const uidEl = el.closest('[data-uid]'); if(!uidEl) return null;
  const uid = Number(uidEl.getAttribute('data-uid'));
  for(const pid of [1,2]){
    const pl = m.players[pid]; if(!pl) continue;
    for(const side of ['left','center','right']){
      const found = (pl.row[side]||[]).find(c=>c.uid===uid);
      if(found) return found;
    }
  }
  return null;
}
function fieldHoverHTML(){
  const m = matchState; if(!m || !m.engine || !m.engine.getField) return '';
  const f = m.engine.getField(); if(!f) return '';
  const node = m.conquestNode && (()=>{ try{ return findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId).node; }catch(e){ return null; } })(), r = (node && node.rules) || {};
  const extra = [];
  let rowsHTML = '';
  if(f.id === 'frozen' && (r.frostWait || r.frostCount || r.frostbite || (r.frostResist||[]).length)){ rowsHTML = `<ul class="fcr-list">${fieldRowsListHTML(fieldConditionRows(r).filter(x=> /^frost/.test(x.key)))}</ul>`; extra.push('Units that resist cold are never chilled.'); }
  else if(f.id === 'frozen'){
    { const n = Math.max(1, Number(r.frostCount)||1, Number(r.frostWait)||1); extra.push(`Each round ${n > 1 ? n + ' random units' : 'one random unit'} on each side ${n > 1 ? 'get' : 'gets'} +1 Wait. Units weak to cold also take 1 damage.`); }
    if(r.frostResist && r.frostResist.length) extra.push(`Their ${r.frostResist.join(', ')} units are used to the cold: the frost never touches them.`);
    if(r.frostbite) extra.push(`Frostbite: an enemy the frost chills gains +${r.frostbite}/+${r.frostbite}.`);
    extra.push('Units that resist cold are never chilled.');
  }
  const left = f.rounds != null ? `${f.rounds} ${f.rounds===1 ? 'round' : 'rounds'} left, then it clears.` : '';
  return `<div class="field-hover"><div class="fh-head"><span class="fh-ico" aria-hidden="true">${f.icon}</span><b>${escapeHtml(fieldGradeName(f.name, weatherGradeOf(f.id, matchFieldRules(m))))}</b></div><p>${keywordizeHTML(escapeHtml(f.text))}</p>${rowsHTML}${extra.map(t=> `<p>${keywordizeHTML(escapeHtml(t))}</p>`).join('')}${left ? `<p class="fh-left">${escapeHtml(left)}</p>` : ""}<p class="fh-note">A field card played by either side replaces it for a few rounds.</p></div>`;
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
function stickyControls(page, ids){
  const saved = uiSticky(page);
  ids.forEach(id=>{ const el = document.getElementById(id); if(!el || el.matches(TEXT_FILTER_SEL)) return;
    const v = saved[id];
    if(v != null){ if(el.type === 'checkbox') el.checked = !!v; else if(el.tagName === 'SELECT'){ if([...el.options].some(o=> o.value === String(v))) el.value = String(v); } else el.value = String(v); }
    const save = ()=> uiStickySave(page, {[id]: el.type === 'checkbox' ? el.checked : el.value});
    el.addEventListener('input', save); el.addEventListener('change', save); });
}
function cardKindOf(d){ if(!d) return 'base'; if(d.kind === 'baby') return 'baby'; return isFactionPoolDef(d) ? 'faction' : 'base'; }
function cardSeriesLabel(k){ return k === 'factions' ? TX('ui.packs4c-factions') : /^series\d+$/.test(k) ? TX('ui.packs4c-series-n', {n: k.slice(6)}) : ''; }
function subfactionOf(d){ return d && d.subfaction && SUBFACTIONS[d.subfaction] ? d.subfaction : ''; }
function cardKindTip(k){ return k === 'baby' ? TX('ui.ui13-kind-tip-baby') : k === 'faction' ? TX('ui.ui13-kind-tip-faction') : TX('ui.ui13-kind-tip-base'); }
function cardKindChipHTML(d){ const k = cardKindOf(d); return `<span class="cd-chip cd-kind kind-${k}" title="${escapeAttr(cardKindTip(k))}">${CARD_KIND_ICON[k]} ${escapeHtml(cardKindLabel(k))}</span>`; }
function advancementKey(d){
  const src = packViewSourceOf(d) || {}  , pad = n=> String(Math.max(0, Math.min(9999, n|0))).padStart(4, '0');
  if(src.kind==='base') return '0';
  if(src.kind==='map'){ const m = CONQUEST_MAPS.find(x=> x.id===src.id), num = mapNumberOf(src.id) ?? 999; const ni = m ? m.nodes.findIndex(n=> n.key===src.node) : 999;
    return '1' + pad(num) + (m && m.sub ? '1' : '0') + pad(ni < 0 ? 999 : ni); }
  if(src.kind==='pack'){ const t = Number(src.tier) || 1; return (t === 99 ? '3' : '2') + pad(t); }
  if(src.kind==='event') return '4' + String(src.name || src.theme || '').toLowerCase();
  return '9';
}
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
function setFxStyle(v){
  try{ localStorage.setItem(FX_STYLE_KEY, FX_STYLES.includes(v) ? v : 'classic'); }catch(e){}
  fxStyleCache = null; applyFxLevel(); applyFxStyle();
  try{ if(typeof battleWeather !== 'undefined' && battleWeather && !shadersEnabled()){ battleWeather.destroy(); battleWeather = null; } }catch(e){}
}
function codexPageTurn(dir){
  if(!fxAtLeast('low') || fxLevel()==='low') return;
  if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const body = document.getElementById('codexBody'); if(!body) return;
  body.classList.remove('page-turn-fwd', 'page-turn-back'); void body.offsetWidth;
  body.classList.add('page-turn-' + dir);
  try{ SoundKit.pageTurn && SoundKit.pageTurn(); }catch(e){}
  setTimeout(()=> body.classList.remove('page-turn-' + dir), 560);
}
function codexStatsHTML(defs){
  const list = Object.values(defs);
  const n = list.length || 1;
  if(!codexStatsOpen) return codexStatsBoxHTML(n, '');
  const mechArchCounts = {};
  list.forEach(d=>{ const label = MECH_LINE_LABEL[inferMechanicLine(d)] || 'None'; mechArchCounts[label] = (mechArchCounts[label]||0)+1; });
  const animalCounts = {};
  list.forEach(d=>{
    const match = archetypesOf(d).find(t=>ANIMAL_TYPE_ARCHETYPES.includes(t));
    const label = match || 'None (no broad animal type)';
    animalCounts[label] = (animalCounts[label]||0)+1;
  });
  const geoCounts = {};
  list.forEach(d=>{
    const match = archetypesOf(d).find(t=>GEO_TYPE_ARCHETYPES.includes(t));
    const label = match || 'None (no geographical type)';
    geoCounts[label] = (geoCounts[label]||0)+1;
  });
  const waitCounts = {};
  list.forEach(d=>{ const w = d.wait||0; const label = w>=4 ? '4+' : String(w); waitCounts[label]=(waitCounts[label]||0)+1; });
  const atkBucket = v=> v<=2?'0–2' : v<=5?'3–5' : v<=8?'6–8' : v<=12?'9–12' : '13+';
  const atkCounts = {}; list.forEach(d=>{ const b=atkBucket(d.attack||0); atkCounts[b]=(atkCounts[b]||0)+1; });
  const costCounts = {}; list.forEach(d=>{ const c=d.cost||0; const label = c>=5?'5+':String(c); costCounts[label]=(costCounts[label]||0)+1; });
  const goldBucket = v=> v<=0?'0 (none)' : v<=2?'1–2' : v<=5?'3–5' : '6+';
  const goldCounts = {}; list.forEach(d=>{ const g=(d.effects&&d.effects.bounty)||0; const b=goldBucket(g); goldCounts[b]=(goldCounts[b]||0)+1; });
  const ratioBucket = v=> v<0.25?'<0.25' : v<0.5?'0.25–0.5' : v<1?'0.5–1' : v<1.5?'1–1.5' : '1.5+';
  const ratioCounts = {}; list.forEach(d=>{ const r=(d.attack||0)/Math.max(1,d.health||1); const b=ratioBucket(r); ratioCounts[b]=(ratioCounts[b]||0)+1; });
  const skillCounts = {};
  list.forEach(d=>{
    const eff = d.effects||{};
    SKILL_DEFS.forEach(s=>{
      const v = s.get(eff);
      const has = Array.isArray(v) ? v.length>0 : (v!==undefined && v!==null && v!==false && v!=='');
      if(has) skillCounts[s.label] = (skillCounts[s.label]||0)+1;
    });
    if(Array.isArray(eff.triggers) && eff.triggers.length) skillCounts['Custom Trigger(s)'] = (skillCounts['Custom Trigger(s)']||0)+1;
  });
  const skillEntries = Object.entries(skillCounts).sort((a,b)=>b[1]-a[1]);
  const topSkills = {}; let otherTotal=0;
  skillEntries.forEach(([k,v],i)=>{ if(i<11) topSkills[k]=v; else otherTotal+=v; });
  if(otherTotal>0) topSkills['Other (long tail)'] = otherTotal;
  const rarityCounts = {}; list.forEach(d=>{ const r = (RARITY_DEFS.find(x=> x.key===(d.rarity||'common'))||{label:d.rarity||'Common'}).label; rarityCounts[r]=(rarityCounts[r]||0)+1; });
  const hpBucket = v=> v<=3?'1–3' : v<=6?'4–6' : v<=10?'7–10' : v<=20?'11–20' : '21+';
  const hpCounts = {}; list.forEach(d=>{ const b=hpBucket(d.health||0); hpCounts[b]=(hpCounts[b]||0)+1; });
  const PEOPLE_LABEL = {legion:'Rivergate Legion', tribes:'Sunfeathers', road:'Road-folk', beast:'Beasts', hive:'The Hive', deep:'The Deep', folk:'Woodland folk'};
  const peopleCounts = {}; list.forEach(d=>{ const ps = [...peopleOfCard(d)]; const label = PEOPLE_LABEL[ps[0]] || 'Woodland folk'; peopleCounts[label]=(peopleCounts[label]||0)+1; });
  const SOURCE_LABEL = {base:'Starter / base', map:'Conquest maps', pack:'Card packs', event:'Events', unsorted:'Not obtainable yet'};
  const sourceCounts = {}; list.forEach(d=>{ const k = (cardSourceOf(d)||{}).kind || 'unsorted'; const label = SOURCE_LABEL[k] || k; sourceCounts[label]=(sourceCounts[label]||0)+1; });
  const CHARTS = [
    ['rarity','Rarity', rarityCounts], ['people','People', peopleCounts], ['source','Where to get them', sourceCounts],
    ['attack','Attack', atkCounts], ['health','Health', hpCounts], ['cost','Cost', costCounts], ['wait','Wait Time', waitCounts],
    ['ratio','Attack / Health Ratio', ratioCounts], ['skills','Skills / Passive Abilities', topSkills],
    ['animal','Type — Animal (broad classes)', animalCounts], ['geo','Type — Geographical', geoCounts],
    ['arch','Archetype (Ecclesia / Scrapper / Devilry)', mechArchCounts], ['bounty','Lumber Given (Reward) on Kill', goldCounts],
  ];
  const avg = k=> (list.reduce((t,d)=> t + (d[k]||0), 0) / n).toFixed(1);
  const pctOf = f=> Math.round(list.filter(f).length / n * 100) + '%';
  const facts = [['Cards', list.length], ['Avg attack', avg('attack')], ['Avg health', avg('health')], ['Avg cost', avg('cost')],
    ['Flying', pctOf(d=> (d.effects||{}).flying)], ['With abilities', pctOf(d=> Object.keys(d.effects||{}).some(k=> k!=='triggers') || ((d.effects||{}).triggers||[]).length)],
    ['Unlocked by you', pctOf(d=> !d.locked && !isCardHiddenForPlayer(d))]];
  const pick = CHARTS.find(c=> c[0]===codexStatsChart) || CHARTS[0];
  return codexStatsBoxHTML(n, `<div class="cx-facts">${facts.map(([k,v])=> `<div class="cx-fact"><b>${v}</b><span>${k}</span></div>`).join('')}</div>
      <label class="cx-chart-pick">Chart <select onchange="setCodexStatsChart(this.value)" aria-label="Choose a chart">${CHARTS.map(c=> `<option value="${c[0]}" ${c===pick?'selected':''}>${escapeHtml(c[1])}</option>`).join('')}</select></label>
      <div class="pie-one">${svgPieChart(pick[1], pick[2])}</div>`);
}
function refreshCodexStats(){ const box = document.getElementById('codexStatsBox'); if(box) box.outerHTML = codexStatsHTML(codexStatsDefs || getCardDefs()); }
function saveCodexFilters(){ const o = Object.assign({}, codexFilter); delete o.showTest; uiStickySave('codex', o); }
function codexReloadSticky(){ try{ const o = uiSticky('codex'); delete o.showTest; Object.assign(codexFilter, o); codexViewMode = codexViewModeStored(); codexSeparate = codexSeparateStored(); codexFlatById = localStorage.getItem('bramblewood_codex_flat_v1') === '1'; }catch(e){} }
function codexCardKind(d){
  if(!d) return 'creature';
  if(d.cardType === 'equipment') return 'equipment';
  if(d.cardType === 'spell' || d.field) return 'spell';
  if(d.isCastle || (d.archetypes || []).includes('Castle')) return 'bramble';
  if(isStructure(d)) return 'structure';
  return 'creature';
}
function codexKindCounts(ids, defs, brambles){
  const out = {creature:0, structure:0, spell:0, equipment:0, bramble: brambles | 0};
  (ids || []).forEach(id=>{ const k = codexCardKind(defs[id]); out[k] = (out[k] || 0) + 1; });
  return out;
}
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
function codexClearFilters(){
  Object.assign(codexFilter, {archetype:'', animal:'', phylum:'', rarity:'', series:'', sub:'', mechLine:'', kind:'', skills:[]});
  ['cxArch', 'cxAnimal', 'cxPhylum', 'cxRarity', 'cxSeries', 'cxSub', 'cxMechLine'].forEach(id=>{ const e = document.getElementById(id); if(e){ e.value = ''; u4MarkSelect(e); } });
  document.querySelectorAll('[data-cxkind]').forEach(x=>{ const on = x.dataset.cxkind === ''; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
  try{ codexSkillUI(); }catch(e){}
  codexFilterBadge(); renderCodexGrid();
}
function renderCodexGrid(keepPage){
  if(keepPage !== true) codexPage = 0;
  saveCodexFilters();
  const defs = getCardDefs();
  let ids = Object.keys(defs);
  ids = ids.filter(id=> !!defs[id].test === !!codexFilter.showTest);
  if(codexFilter.q){ const q = codexFilter.q.toLowerCase(); ids = ids.filter(id=> defs[id].name.toLowerCase().includes(q) || (defs[id].animal || '').includes(q)); }
  if(codexFilter.archetype) ids = ids.filter(id=> taxIsA(defs[id], codexFilter.archetype));
  if(codexFilter.mechLine) ids = ids.filter(id=> inferMechanicLine(defs[id])===codexFilter.mechLine);
  if(codexFilter.phylum && phylaUnlocked()) ids = ids.filter(id=> phylumOf(defs[id]).split(' & ').includes(codexFilter.phylum));
  if(codexFilter.animal) ids = ids.filter(id=> animalGroupOf(defs[id].animal) === codexFilter.animal);
  if(codexFilter.rarity) ids = ids.filter(id=> (defs[id].rarity || 'common') === codexFilter.rarity);
  if(codexFilter.sub) ids = ids.filter(id=> defs[id].subfaction === codexFilter.sub);
  if(codexFilter.series) ids = ids.filter(id=> cardSeriesOf(defs[id]) === codexFilter.series);
  { const want = codexSkillsChosen(); if(want.length){ ids = ids.filter(id=> want.every(k=> ui18CardMatchesPick(defs[id], k))); } }
  const keyMemo = new Map(), memoKey = (kind, id, f)=>{ const k = kind + id; let v = keyMemo.get(k); if(v === undefined){ v = f(defs[id]); keyMemo.set(k, v); } return v; };
  const numCmp = cfSortFn(codexFilter.sort, codexFilter.dir === 'asc' ? 'asc' : 'desc', defs);
  function cmp(a,b){
    const A=defs[a], B=defs[b];
    let base;
    if(codexFilter.sort==='name') base = A.name.localeCompare(B.name);
    else if(codexFilter.sort==='phylum') base = (memoKey('p', a, phylumOf)||'~').localeCompare(memoKey('p', b, phylumOf)||'~') || ((A.species||[])[0]||'').localeCompare((B.species||[])[0]||'') || A.name.localeCompare(B.name);
    else if(codexFilter.sort==='advance') base = memoKey('a', b, advancementKey).localeCompare(memoKey('a', a, advancementKey)) || B.name.localeCompare(A.name);
    else return numCmp(a, b);
    return codexFilter.dir==='asc' ? -base : base;
  }
  const visMemo = new Map();
  const codexVisible = id=>{ let v = visMemo.get(id); if(v === undefined){ v = defs[id].cardType !== 'materia' && !(SPELLS_SHELVED && defs[id].cardType === 'spell') && (isEasterEgg(defs[id]) ? (easterEggsShown() || easterEggOwned(id)) : ((adminModeEnabled && codexShowUnseen) || (!isCardHiddenForPlayer(defs[id]) && codexRevealedForPlayer(id, defs[id])))); visMemo.set(id, v); } return v; };
  if(codexFilter.q || codexSkillsChosen().length) ids = ids.filter(id=> !easterEggMasked(defs[id]));
  ids = ids.filter(id=> !isHofVariant(defs[id]) && codexVisible(id));
  const eggsOnly = !adminModeEnabled && !Object.keys(defs).some(id=> !defs[id].test && !isHofVariant(defs[id]) && !isEasterEgg(defs[id]) && codexVisible(id));
  if(eggsOnly) ids = ids.filter(id=> !easterEggMasked(defs[id]));
  { let nb = 0; try{ nb = Object.keys(CHARACTER_DEFS).length; }catch(e){}
    codexKindRowUpdate(codexKindCounts(ids, defs, nb), ids.length);
    if(codexFilter.kind && codexFilter.kind !== 'bramble') ids = ids.filter(id=> codexCardKind(defs[id]) === codexFilter.kind); }
  const totalVisible = Object.keys(defs).filter(id=> !defs[id].test && !isHofVariant(defs[id]) && codexVisible(id) && !(eggsOnly && easterEggMasked(defs[id]))).length;
  const unlockedCount = ids.filter(id=>!defs[id].locked).length;
  document.getElementById('codexResultCount').textContent = `${ids.length} of ${totalVisible} cards (${unlockedCount} unlocked)`;
  codexLadderUpdate(defs, Object.keys(defs), codexVisible); filterSheetSync(ids.length);
  const view = !(codexGrouped() && codexSeparateAllowed()) ? 'all' : adminModeEnabled ? (codexFilter.groupBy || 'advance') : 'bands';
  const groups = new Map();
  ids.forEach(id=>{
    const sec = codexViewSectionOf(defs[id], view);
    if(!sec) return;
    if(!groups.has(sec.key)) groups.set(sec.key, {sec, ids:[]});
    groups.get(sec.key).ids.push(id);
  });
  if(view==='skirmish' && adminModeEnabled && !codexFilter.q){
    CONQUEST_MAPS.forEach((map, mi)=> map.nodes.forEach((node, ni)=>{
      if(node.virtual || !node.deck) return;
      const key = `sk-${map.id}-${node.key}`;
      if(!groups.has(key)) groups.set(key, {sec:{key, order:[mi,ni,0,''], label:conquestNodeLabel(map.id, node.key), mapId:map.id, nodeKey:node.key}, ids:[]});
    }));
  }
  if(codexFlatById){ groups.clear(); groups.set('all-by-id', {sec:{key:'all-by-id', order:[0], label:'All cards by number', bare:true}, ids:ids.slice()}); }
  const ordered = [...groups.values()].sort((a,b)=> cmpOrder(a.sec.order, b.sec.order));
  let tileEnv = ''; try{ tileEnv = (adminModeEnabled ? 'A' : '-') + EmojiStyle.active() + '|' + ((window.BramblewoodI18n && window.BramblewoodI18n.current()) || 'en') + '|' + [...hiddenSkillSet()].join(',') + '|'; }catch(e){ tileEnv = String(Math.random()); }
  const tileFor = id=>{
    const d = codexShownDef(id, defs[id]);
    const owned = (myCardCopies[id]||[]).length > 0;
    let sig = ''; try{ const ra = cardRevealAfter(d); sig = tileEnv + (owned ? 'o' : '-') + (liveCards[id] ? 'e' : '-') + (ra ? (revealAfterMet(ra) ? 'R' : 'r') : '-') + '|' + ui18LateSkillFlags(id, d) + '|' + JSON.stringify(d); }catch(e){ sig = ''; }
    if(easterEggMasked(d) && easterEggsShown()){ let mh = `<div class="cx-tile-wrap cx-unowned cx-ee-mask" title="${escapeAttr(TX('ui.ee-mask-tip'))}">${cardTileHTML(easterEggMaskDef(d), {lazyArt:true, extraClass:'ee-masked', size:'full'})}</div>`; try{ mh = EmojiStyle.htmlBlock(mh); }catch(e){} return mh; }
    const hit = sig && codexTileCache.get(id);
    if(hit && hit.sig === sig) return hit.html;
    const tags = [];
    if(adminModeEnabled && isEasterEgg(d)) tags.push(`<span class="cx-tag cx-tag-unob cx-tag-sym" title="${escapeAttr(TX('ui.ee-admin-tip'))}" aria-label="${escapeAttr(TX('ui.ee-tag'))}">🥚<span class="cx-tag-words"> ${escapeHtml(TX('ui.ee-tag'))}</span></span>`);
    else if(adminModeEnabled && isUnattainable(d)) tags.push('<span class="cx-tag cx-tag-unob cx-tag-sym" title="Not obtainable yet: the card editor\'s Obtainable box" aria-label="Not obtainable">🚫<span class="cx-tag-words"> Not obtainable</span></span>');
    const lateFlags = ui18LateSkillFlags(id, d);
    const src = d.source && d.source.kind==='event' && d.source.name ? `<span class="cx-tag cx-tag-event">${escapeHtml(d.source.name)}</span>` : '';
    let html = `<div class="cx-tile-wrap${owned ? '' : ' cx-unowned'}${d.locked ? ' cx-locked' : ''}">${cardTileHTML(d, {editable:true, lazyArt:true, extraClass:'cx-editable' + (owned ? p3TileCls(id, 'tile') : '')  , size:'full'  })}${d.locked ? '<span class="cx-lock" aria-label="Locked">🔒</span>' : ''}${tags.join('')}${src}${lateFlags}</div>`;
    try{ html = EmojiStyle.htmlBlock(html); }catch(e){}
    if(sig) codexTileCache.set(id, {sig, html});
    return html;
  };
  { const gEl = document.getElementById('codexGrid'), album = codexViewMode === 'album';
    gEl.classList.toggle('grid-view', !album); gEl.classList.toggle('al-host', album);
    if(album){
      const sortG = g=> g.ids.slice().sort(codexFlatById ? ((x, y)=> (Number(defs[x].numericId)||1e9) - (Number(defs[y].numericId)||1e9) || x.localeCompare(y)) : cmp);
      const gIds = {}; ordered.forEach(g=>{ gIds[g.sec.key] = g.ids; });
      { const al = ordered.map(g=> ({sec:g.sec, ids:sortG(g), all:g.ids})); codexNavIds = al.flatMap(g=> g.ids);   codexDrawAlbum(gEl, al, tileFor, gIds, keepPage === true); }
      return;
    }
    codexTurnFn = null; codexAlbumState = null; }
  const pages = [];
  { let cur = [], n = 0;
    ordered.forEach(g=>{
      const sorted = g.ids.slice().sort(codexFlatById ? ((x, y)=> (Number(defs[x].numericId)||1e9) - (Number(defs[y].numericId)||1e9) || x.localeCompare(y)) : cmp);
      if(g.sec.bare || sorted.length > CODEX_PAGE_SIZE){ for(let i = 0; i < sorted.length; i += CODEX_PAGE_SIZE){ if(cur.length){ pages.push(cur); cur = []; n = 0; } pages.push([{sec:g.sec, ids:sorted.slice(i, i + CODEX_PAGE_SIZE), all:g.ids, cont:i > 0}]); } if(!sorted.length) cur.push({sec:g.sec, ids:[], all:g.ids}); return; }
      if(cur.length && n + sorted.length > CODEX_PAGE_SIZE){ pages.push(cur); cur = []; n = 0; }
      cur.push({sec:g.sec, ids:sorted, all:g.ids}); n += sorted.length; });
    if(cur.length) pages.push(cur); }
  if(codexPage >= pages.length) codexPage = Math.max(0, pages.length - 1);
  codexNavIds = pages.flat().flatMap(g=> g.ids || []);
  const {first: firstN, step: stepN} = codexChunkSizes(document.getElementById('codexGrid'));
  const items = [];
  (pages[codexPage] || []).forEach(({sec, ids:gIds, all, cont})=>{
    const un = all.filter(id=>!defs[id].locked);
    const editBtn = adminModeEnabled && sec.nodeKey ? `<button type="button" class="btn small ghost cx-edit-rewards" data-map="${escapeAttr(sec.mapId)}" data-node="${escapeAttr(sec.nodeKey)}">✏️ Edit rewards</button>` : '';
    const getAll = adminModeEnabled && all.length ? `<button type="button" class="btn small ghost cx-get-all" data-getall="${escapeAttr(sec.key)}" title="Admin: add one copy of every card in this section to your collection">🎁 Get all</button>` : '';
    if(!sec.bare){ const head = `<div class="cx-section-head${sec.event?' cx-section-event':''}"><span${sec.tip ? ` title="${escapeAttr(sec.tip)}"` : ''  }>${escapeHtml(sec.label)}${cont ? ' (cont.)' : ''}</span><span class="cx-section-right">${all.length ? `<span class="cx-section-count">${un.length}/${all.length} unlocked</span>` : '<span class="cx-section-count">No reward cards yet</span>'}${editBtn}${getAll}</span></div>`; items.push({tiles:0, html:()=> head}); }
    gIds.forEach(id=> items.push({tiles:1, html:()=> tileFor(id)}));
  });
  const chunks = [];
  { let cur = [], n = 0, lim = firstN;
    items.forEach(it=>{ if(it.tiles && n >= lim){ chunks.push(cur); cur = []; n = 0; lim = stepN; } cur.push(it); n += it.tiles; });
    if(cur.length) chunks.push(cur); }
  const chunkHTML = c=> c.map(it=> it.html()).join('');
  const pagerHTML = (where)=> pages.length > 1 ? `<div class="cx-pager cx-pager-${where}" role="navigation" aria-label="Codex pages${where === 'top' ? ' (top)' : ''}"><button type="button" class="btn small" data-cxpage="${codexPage - 1}" ${codexPage === 0 ? 'disabled' : ''}>‹ Back</button>${pages.map((_, i)=> `<button type="button" class="btn small ${i === codexPage ? 'primary' : 'ghost'}" data-cxpage="${i}" aria-current="${i === codexPage ? 'page' : 'false'}">${i + 1}</button>`).join('')}<button type="button" class="btn small" data-cxpage="${codexPage + 1}" ${codexPage >= pages.length - 1 ? 'disabled' : ''}>Next ›</button></div>` : '';
  let html = '';
  if(items.length) html = pagerHTML('top') + chunkHTML(chunks[0]) + (chunks.length > 1 ? '<div class="cx-more" aria-hidden="true"></div>' : '') + pagerHTML('bottom');
  const groupIds = {}; ordered.forEach(g=>{ groupIds[g.sec.key] = g.ids; });
  const hints = {
    skirmish: 'Cards here are granted the first time a player clears that node. Edit a node with ✏️ Edit rewards, or set a card’s source in its detail view.',
    pack: 'Shop packs can only unlock cards placed in a pack. Set a card’s source to Pack in its detail view.',
    event: 'Event cards are grouped by theme. There’s no live event system yet, so these aren’t obtainable until one exists.',
    unassigned: 'These locked cards can’t be obtained anywhere yet. Open one to choose where it comes from.',
  };
  const hint = adminModeEnabled && hints[view] ? `<div class="cx-view-hint">${hints[view]}</div>` : '';
  const gridEl = document.getElementById('codexGrid');
  if(gridEl._cxMore){ try{ gridEl._cxMore(); }catch(e){} gridEl._cxMore = null; }
  gridEl.innerHTML = hint + (html ? html : `<div class="cx-view-hint">No cards in this view yet.</div>`);
  const tok = gridEl._cxTok = (gridEl._cxTok || 0) + 1;
  codexWireGridClick(gridEl);
  wireCodexGrid(groupIds);
  if(chunks.length > 1) codexDrawRest(gridEl, tok, chunks.slice(1).map(c=> ()=> chunkHTML(c)), groupIds, Math.ceil(12 / stepN));
}
function codexDrawRest(gridEl, tok, parts, groupIds, perIdle){
  const marker = gridEl.querySelector('.cx-more'); if(!marker) return;
  perIdle = Math.max(1, perIdle || 1);
  let io = null, idleId = null, waitId = null, stopped = false;
  const live = ()=> !stopped && gridEl._cxTok === tok && gridEl.isConnected && marker.isConnected;
  const ric = window.requestIdleCallback ? (f=> window.requestIdleCallback(f, {timeout: 1000})) : (f=> setTimeout(()=> f(null), 200));
  const stop = ()=>{ stopped = true; try{ if(io) io.disconnect(); }catch(e){} try{ clearTimeout(waitId); if(idleId != null) (window.cancelIdleCallback || clearTimeout)(idleId); }catch(e){} };
  gridEl._cxMore = stop;
  const drawOne = ()=>{
    if(!live()) return false;
    const p = parts.shift(); if(p){ marker.insertAdjacentHTML('beforebegin', p()); wireCodexGrid(groupIds); }
    if(!parts.length){ stop(); try{ marker.remove(); }catch(e){} return false; }
    return true;
  };
  const onIdle = deadline=>{ idleId = null; if(!live()) return;
    if(deadline && !deadline.didTimeout && deadline.timeRemaining() < 10){ idleId = ric(onIdle); return; }
    let more = drawOne(); for(let i = 1; more && i < perIdle; i++) more = drawOne();
    if(more) idleId = ric(onIdle); };
  if(typeof IntersectionObserver === 'function'){
    io = new IntersectionObserver(ents=>{
      if(!live() || !ents.some(e=> e.isIntersecting)) return;
      if(drawOne()){ io.unobserve(marker); io.observe(marker); }
    }, {rootMargin: '0px 0px ' + CODEX_AHEAD_PX + 'px 0px'});
    io.observe(marker);
  }
  waitId = setTimeout(()=>{ if(live() && idleId == null) idleId = ric(onIdle); }, 900);
}
function codexSkillsChosen(){ return Array.isArray(codexFilter.skills) ? codexFilter.skills.filter(k=> typeof k === 'string') : []; }
function cardHasSkill(d, key, p){
  const e = (d && d.effects) || {}; p = p === undefined ? skillDefOf(key) : p;
  try{ return p && p.get ? p.get(e) !== undefined : (e[key] != null && e[key] !== false); }catch(_){ return false; }
}
function ui18SeenSkillKeys(){ try{
  const now = Date.now(), q = (adminModeEnabled ? 'A' : '-') + seenCardIds().size + ':' + coachSeen.size + ':' + Object.keys(myCardCopies || {}).length + ':' + Object.keys(liveCards || {}).length;
  if(ui18SeenMemo && ui18SeenMemo.q === q && now - ui18SeenMemo.at < 400) return ui18SeenMemo.set;
  const set = new Set(skillBookKeys()); ui18SeenMemo = {q, at: now, set}; return set; }catch(e){ return new Set(); } }
function ui18MysteryCount(){ try{ if(adminModeEnabled) return 0; const defs = getCardDefs(), seen = ui18SeenSkillKeys(); let n = 0;
  Object.keys(defs).forEach(id=>{ const d = defs[id]; if(!d || d.test || d.token || easterEggMasked(d)) return; if(ui18CardHasMystery(d, seen)) n++; }); return n; }catch(e){ return 0; } }
function ui18CardMatchesPick(d, pick){
  if(pick === UI18_MYSTERY) return ui18CardHasMystery(d);
  const m = maskHiddenSkills(d); if(cardMatchesSkillPick(m, pick)) return true;
  if(!d || !d.levelSkills || m._revealGated) return false;
  const fx = Object.assign({}, m.effects || {}); let any = false;
  Object.keys(d.levelSkills).forEach(L=>{ const o = d.levelSkills[L] || {}; Object.keys(o).forEach(k=>{ if(!UI18_NOT_SKILL.has(k) && !skillHiddenNow(k) && skillValOn(o[k]) && !(k in fx)){ fx[k] = o[k]; any = true; } }); });
  return any && cardMatchesSkillPick(Object.assign({}, m, {effects: fx}), pick);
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
function codexSkillPanelHTML(){
  const list = codexSkillChoices(), on = new Set(codexSkillsChosen());
  return `<div class="cx-skill-head"><small>${escapeHtml(TX('ui.codex-skill-hint'))}</small><button type="button" class="btn small ghost" data-cxskillclear ${on.size ? '' : 'disabled'}>${escapeHtml(TX('ui.codex-skill-clear'))}</button></div>`
    + skillPickerChipsHTML(list, on);
}
function codexSetSkills(list){ codexFilter.skills = [...new Set(list)]; codexSkillUI(); renderCodexGrid(); }
function wireCodexSkillFilter(){
  const btn = document.getElementById('cxSkillBtn'), panel = document.getElementById('cxSkillPanel'), act = document.getElementById('cxSkillActive');
  if(btn && panel) btn.addEventListener('click', ()=>{
    if(!panel.dataset.built){ panel.innerHTML = codexSkillPanelHTML(); panel.dataset.built = '1'; }
    panel.hidden = !panel.hidden; btn.setAttribute('aria-expanded', !panel.hidden); });
  const onClick = e=>{ const t = e.target && e.target.closest ? e.target : null; if(!t) return;
    const chip = t.closest('[data-cxskill]'), off = t.closest('[data-cxskilloff]'), clr = t.closest('[data-cxskillclear]');
    if(chip){ const k = chip.dataset.cxskill, cur = codexSkillsChosen(); codexSetSkills(cur.includes(k) ? cur.filter(x=> x !== k) : cur.concat(k)); }
    else if(off) codexSetSkills(codexSkillsChosen().filter(x=> x !== off.dataset.cxskilloff));
    else if(clr) codexSetSkills([]); };
  if(panel) panel.addEventListener('click', onClick); if(act) act.addEventListener('click', onClick);
  codexSkillUI();
}
function txTypeOptionsHTML(defs, sel){
  const sig = Object.keys(defs || {}).length + '|' + (adminModeEnabled ? 'A' : '-');
  if(!txTypeMemo || txTypeMemo.sig !== sig) txTypeMemo = {sig, g: txTypeGroups(defs)};
  const g = txTypeMemo.g, opt = o=> `<option value="${escapeAttr(o.name)}" ${sel===o.name?'selected':''}>${ARCHETYPE_ICON[o.name] || PHYLUM_ICON[o.name] || (TAXO && TAXO.isHabitat(o.name) ? '🗺️' : '🌰')} ${escapeHtml(o.name)} (${o.n})</option>`;
  return `<option value="">${escapeHtml(TX('ui.tx-all-types'))}</option>`
    + [['habitats', ()=> TX('ui.tx-type-habitats')], ['animals', ()=> TX('ui.tx-type-animals')], ['other', ()=> TX('ui.tx-type-other')]].map(([k, key])=> g[k].length ? `<optgroup label="${escapeAttr(key())}">${g[k].map(opt).join('')}</optgroup>` : '').join('');
}
function skillFamilies(){
  if(skillFamMemo) return skillFamMemo;
  const all = PASSIVE_DEFS.concat(SKILL_DEFS.filter(s=> !PASSIVE_DEFS.some(p=> p.key === s.key))), byKey = new Map(), byLabel = new Map(), fam = new Map();
  const B = typeof BramblewoodBudget !== 'undefined' ? BramblewoodBudget : {}, shotFams = [B.ARROW_FAMILY, B.BOLT_FAMILY, B.POWDER_FAMILY  ];
  all.forEach(p=>{ if(!p || !p.key) return;
    const base = /^(.+?)(Grant|When|Count|Hp|N|Who)$/.exec(p.key), lab = skillBareLabel(p.label);
    let id = base && all.some(x=> x.key === base[1]) ? base[1] : (lab && byLabel.has(lab) ? byLabel.get(lab) : p.key);
    if(byKey.has(id)) id = byKey.get(id);
    const shotFam = shotFams.find(f=> f && f.includes(p.key)); if(shotFam) id = shotFam[0];
    byKey.set(p.key, id); if(lab && !byLabel.has(lab)) byLabel.set(lab, id);
    if(!fam.has(id)) fam.set(id, []); fam.get(id).push(p.key); });
  skillFamMemo = {byKey, fam}; return skillFamMemo;
}
function skillFamilyKeys(key){ const id = skillFamilyId(key); return skillFamilies().fam.get(id) || [id]; }
function skillAggregateMembers(){
  if(skillAggMemo) return skillAggMemo;
  const text = p=>{ let t = (p.label || '') + ' ' + p.key.replace(/([A-Z])/g, ' $1'); try{ t += ' ' + skillText(p, p.kind === 'number' ? 1 : p.kind === 'twoNumber' ? [1, 1] : true, {}); }catch(e){ try{ t += ' ' + p.desc(1); }catch(_){} } return t.replace(/<[^>]*>/g, ' '); };
  const all = PASSIVE_DEFS.concat(SKILL_DEFS.filter(s=> !PASSIVE_DEFS.some(p=> p.key === s.key))).filter(p=> p && p.key && p.label && !p.reserved);
  const out = {}; SKILL_AGGREGATES.forEach(a=> out[a.id] = {skills:new Set(), actions:new Set()});
  all.forEach(p=>{ const t = text(p); SKILL_AGGREGATES.forEach(a=>{ if(a.re.test(t)) out[a.id].skills.add(p.key); }); });
  (typeof ACTION_DEFS !== 'undefined' ? ACTION_DEFS : []).forEach(x=>{ if(!x || !x.key || x.key === 'gain') return; const t = (x.label || '') + ' ' + x.key + ' ' + (typeof x.desc === 'string' ? x.desc : '');
    SKILL_AGGREGATES.forEach(a=>{ if(a.re.test(t)) out[a.id].actions.add(x.key); }); });
  skillAggMemo = out; return out;
}
function skillAggregateOf(id){ return SKILL_AGGREGATES.find(a=> a.id === id) || null; }
function cardInSkillAggregate(d, id){
  const a = skillAggregateOf(id); if(!a || !d) return false;
  let m = cardAggMemo && cardAggMemo.get(d); if(m && id in m) return m[id];
  const M = skillAggregateMembers()[id], e = d.effects || {};
  let hit = [...M.skills].some(k=> cardHasSkill(d, k));
  if(!hit) hit = (Array.isArray(e.triggers) ? e.triggers : []).some(t=> t && (M.actions.has(t.do) || (t.do === 'gain' && a.re.test(String(t.resource || '') + ' gain'))));
  if(cardAggMemo){ if(!m){ m = {}; cardAggMemo.set(d, m); } m[id] = hit; }
  return hit;
}
function cardMatchesSkillPick(d, pick){
  if(typeof pick !== 'string' || !d) return false;
  if(pick.startsWith('agg:')) return cardInSkillAggregate(d, pick.slice(4));
  return skillFamilyKeys(pick).some(k=> cardHasSkill(d, k));
}
function skillPickName(k){ if(k === UI18_MYSTERY) return TX('ui.codex-skill-mystery'); if(String(k).startsWith('agg:')){ const a = skillAggregateOf(k.slice(4)); return a ? a.label() : k; } return codexFamilyName(skillFamilyId(k)); }
function skillPickIcon(k){ if(k === UI18_MYSTERY) return '?'; if(String(k).startsWith('agg:')){ const a = skillAggregateOf(k.slice(4)); return a ? a.icon : '✨'; } return SKILL_ICON[skillFamilyId(k)] || '✨'; }
function skillPickerChipsHTML(list, on){
  return `<div class="cx-skill-groups"><b>${escapeHtml(TX('ui.tx-skill-groups'))}</b><small>${escapeHtml(TX('ui.tx-skill-groups-hint'))}</small></div>`
    + `<div class="cx-skill-chips is-groups">${(ui18MysteryCount() || on.has(UI18_MYSTERY)) ? `<button type="button" class="chip cx-sk-chip is-group is-mystery" data-cxskill="${UI18_MYSTERY}" aria-pressed="${on.has(UI18_MYSTERY)}" title="${escapeAttr(TX('ui.codex-skill-mystery-tip'))}">? ${escapeHtml(TX('ui.codex-skill-mystery'))}</button>` : ''}${SKILL_AGGREGATES.map(a=> `<button type="button" class="chip cx-sk-chip is-group" data-cxskill="agg:${a.id}" aria-pressed="${on.has('agg:' + a.id)}">${a.icon} ${escapeHtml(a.label())}</button>`).join('')}</div>`
    + (list.length ? `<div class="cx-skill-chips">${list.map(s=> `<button type="button" class="chip cx-sk-chip" data-cxskill="${escapeAttr(s.key)}" aria-pressed="${on.has(s.key)}">${s.icon} ${s.key === 'fireBolt'   ? escapeHtml(s.name) : skillNameHTML(s.key, s.name)}</button>`).join('')}</div>` : `<p class="cx-skill-none">${escapeHtml(TX('ui.codex-skill-none'))}</p>`);
}
function cardLevelForSort(id){ try{ return Number(getCardLevel(id)) || 0; }catch(e){ return 0; } }
function cfSortFn(sort, dir, defs){
  defs = defs || getCardDefs(); const sgn = dir === 'asc' ? 1 : -1, memo = new Map();
  const val = id=>{ let v = memo.get(id); if(v === undefined){ v = cfSortValue(sort, id, defs[id] || {}); memo.set(id, v); } return v; };
  return (a, b)=>{ const A = defs[a], B = defs[b]; if(!A || !B) return 0;
    if(sort === 'name') return -sgn * (A.name || '').localeCompare(B.name || '') || 0;
    return sgn * (val(a) - val(b)) || ((A.cost||0) - (B.cost||0)) || (A.name || '').localeCompare(B.name || ''); };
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
function albumPageHTML(p, i, side){
  if(!p) return `<section class="al-page pg-${side} is-blank" aria-hidden="true"></section>`;
  const S = codexAlbumState, per = S.L.cols * S.L.rows, parts = p.parts || [p], cols = S.L.cols;
  let rowsUsed = 0; parts.forEach((q, k)=>{ rowsUsed += Math.ceil(q.ids.length / cols) + (k ? .5 : 0); });
  const body = parts.map((q, k)=>{
    const sec = q.sec, owned = q.all.filter(id=> (myCardCopies[id]||[]).length).length, last = k === parts.length - 1;
    const editBtn = adminModeEnabled && sec.nodeKey ? `<button type="button" class="btn small ghost cx-edit-rewards" data-map="${escapeAttr(sec.mapId)}" data-node="${escapeAttr(sec.nodeKey)}">✏️ Edit rewards</button>` : '';
    const getAll = adminModeEnabled && q.all.length ? `<button type="button" class="btn small ghost cx-get-all" data-getall="${escapeAttr(sec.key)}" title="Admin: add one copy of every card in this section to your collection">🎁 Get all</button>` : '';
    const title = sec.bare ? TX('ui.codex-album-title') : sec.label + (q.cont ? ' ' + TX('ui.codex-cont') : '');
    const rowEnd = Math.ceil(q.ids.length / cols) * cols - q.ids.length;
    const fill = !last ? rowEnd : parts.length === 1 ? per - q.ids.length : rowEnd + Math.max(0, Math.floor(S.L.rows - rowsUsed)) * cols;
    const sleeves = q.ids.map(id=> `<div class="al-sleeve">${S.tileFor(id)}</div>`).join('') + '<div class="al-slot" aria-hidden="true"></div>'.repeat(Math.max(0, fill));
    return `<header class="al-head${k ? ' al-head-next' : ''}"><span class="al-sec"${sec.tip ? ' title="' + escapeAttr(sec.tip) + '"' : ''  }>${escapeHtml(title)}</span><span class="al-count">${escapeHtml(TX('ui.codex-section-seen', {n: q.all.length, count: owned}))}</span>${editBtn}${getAll}</header>
    <div class="al-grid" style="--al-cols:${cols}; --al-sar:${codexSleeveAR[S.L.key] || .66}">${sleeves}</div>`;
  }).join('');
  return `<section class="al-page pg-${side}" aria-label="${escapeAttr(TX('ui.codex-page-of', {n: i + 1, total: S.pages.length}))}">${body}<footer class="al-foot">${i + 1}</footer></section>`;
}
function albumDraw(){
  const S = codexAlbumState; if(!S || !S.gridEl.isConnected) return;
  const {pages, L, gridEl} = S;
  codexPage = Math.max(0, Math.min(codexPage, pages.length - 1)); codexPage -= codexPage % L.pages;
  if(!pages.length){ gridEl.innerHTML = `<div class="cx-view-hint">${escapeHtml(TX('ui.codex-no-cards'))}</div>`; codexTurnFn = null; return; }
  const sides = L.pages === 2 ? ['left', 'right'] : ['single'];
  const sections = []; pages.forEach((p, i)=> (p.parts || [p]).forEach(q=>{ if(!q.cont && !q.sec.bare && !sections.some(s=> s.key === q.sec.key)) sections.push({key:q.sec.key, label:q.sec.label, page:i}); }));
  gridEl.innerHTML = codexPagerNavHTML('album', codexPage, L.pages, pages.length, sections)
    + `<div class="al-album pg-book al-${sides.length === 2 ? 'two' : 'one'}">${sides.map((sd, k)=> albumPageHTML(pages[codexPage + k], codexPage + k, sd)).join(sides.length === 2 ? '<div class="al-spine" aria-hidden="true"></div>' : '')}${codexEdgeTabsHTML(codexPage, L.pages, pages.length)}</div>`;
  const measureAR = ()=>{
  try{ const sl = gridEl.querySelector('.al-sleeve'); if(sl){ const q = sl.getBoundingClientRect(); if(q.width > 20 && q.height > 20){ const ar = Math.round(q.width / q.height * 1000) / 1000; if(Math.abs((codexSleeveAR[L.key] || 0) - ar) > .004){ codexSleeveAR[L.key] = ar; try{ localStorage.setItem('bramblewood_sleeve_ar_v1', JSON.stringify(codexSleeveAR)); }catch(e){} gridEl.querySelectorAll('.al-grid').forEach(g=> g.style.setProperty('--al-sar', String(ar))); } } } }catch(e){}
  };
  if(!codexSleeveAR[L.key] && gridEl.querySelector('.al-slot')) measureAR(); else (window.requestAnimationFrame || (f=> setTimeout(f, 16)))(()=>{ if(codexAlbumState === S && gridEl.isConnected) measureAR(); });
  gridEl.querySelectorAll('[data-turn]').forEach(b=> b.addEventListener('click', ()=> albumTurn(b.dataset.turn)));
  { const j = gridEl.querySelector('[data-pgjump]'); if(j) j.addEventListener('change', ()=>{ if(j.value !== '') albumGo(+j.value); }); }
  wireCodexGrid(S.groupIds);
  codexTurnFn = albumTurn;
  const ahead = pages.slice(codexPage + L.pages, codexPage + 2 * L.pages), ric = window.requestIdleCallback || (f=> setTimeout(f, 200));
  if(ahead.length) ric(()=>{ if(codexAlbumState !== S) return; ahead.forEach(p=> p.ids.forEach(id=>{ try{ S.tileFor(id); }catch(e){} })); });
}
function albumGo(page){
  const S = codexAlbumState; if(!S) return; const to = page - (page % S.L.pages); if(to === codexPage){ albumDraw(); return; }
  codexLeafTurn(S.gridEl, to > codexPage ? 1 : -1, ()=>{ codexPage = to; albumDraw(); codexKeepInView(S.gridEl); });
}
function codexEdgeTabsHTML(first, per, total){
  const atStart = first <= 0, atEnd = first + per >= total;
  const tab = (turn, cls, glyph, label, off)=> `<button type="button" class="pg-tab ${cls}" data-turn="${turn}" ${off ? 'disabled' : ''} aria-label="${escapeAttr(label)}" title="${escapeAttr(label)}"><span aria-hidden="true">${glyph}</span></button>`;
  const grp = 'role="group" aria-label="' + escapeAttr(TX('ui.codex-page-nav')) + '"';
  return `<div class="pg-edge pg-edge-l" ${grp}><div class="pg-edge-in">${tab(-1, 'pg-corner pg-prev', '‹', TX('ui.codex-prev-page'), atStart)}${tab('first', 'pg-corner pg-first', '«', TX('ui.codex-first-page'), atStart)}</div></div>`
    + `<div class="pg-edge pg-edge-r" ${grp}><div class="pg-edge-in">${tab(1, 'pg-corner pg-next', '›', TX('ui.codex-next-page'), atEnd)}${tab('last', 'pg-corner pg-last', '»', TX('ui.codex-last-page'), atEnd)}</div></div>`;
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
function shinyHue(id){ let h = 0; for(const ch of String(id||'')) h = (h*31 + ch.charCodeAt(0)) >>> 0; return 90 + (h % 181); }
function poisonTagHTML(d){
  const p = (d.effects||{}).poison;
  return p ? `<span class="poison-tag" title="Venomous: its hits add Poison">☠${p}</span>` : '';
}
function ui3SightBlindNow(e, lv){
  try{ const m = (typeof matchState !== 'undefined') ? matchState : null; if(!m || m.over || !m.engine || !dayNightOn(m)) return false;
    const ph = m.engine.getPhase(); if(!((ph === 'day' && e.sunshy) || (ph === 'night' && e.nightblind))) return false;
    if(e.trueStrike) return false;
    const pl = lv && m.players[lv.pid]; if(!pl) return true;
    const defs = getCardDefs(), lit = [].concat(pl.row.left || [], pl.row.center || [], pl.row.right || []).some(c=> c && c.hp > 0 && defs[c.defId] && defs[c.defId].effects && (defs[c.defId].effects.illuminate || defs[c.defId].effects.lantern));
    return !lit;
  }catch(err){ return false; }
}
function eng27HelmetGone(bopts){ try{ const lv = bopts && bopts.live; if(!lv || lv.uid == null) return false; const lc = currentCardByUidSafe(lv.uid); return !!((lc && lc.helmetGone) || lv.helmetGone); }catch(e){ return false; } }
function pips3Zeit(m){ try{ return !(m.engine && m.engine.zeitPhase) || !!m.engine.zeitPhase(); }catch(e){ return true; } }
function skillBookSig(){
  try{ return [adminModeEnabled ? 'A' : '-', seenCardIds().size, Object.keys(myCardCopies || {}).length, coachSeen.size, (loadConquestProgress().completed || []).length,
    localStorage.getItem(FIELD_ROWS_KEY) || '', [...hiddenSkillSet()].join(','), (window.BramblewoodI18n && window.BramblewoodI18n.current()) || 'en', Object.keys(liveCards || {}).length].join('|'); }catch(e){ return String(Math.random()); }
}
function plannedSkillEntries(){
  return PLANNED_SKILLS.slice().sort((a, b)=> a.name.localeCompare(b.name)).map(p=>{ const txt = p.tbc ? TX('ui.codexsk1-tbc') + ' ' + TX('ui.codexsk1-' + p.tbc) : TX('ui.codexsk1-' + p.id);
    return {ch:'pl', key:'planned-' + p.id, planned:true, fav:!!p.fav, icon:'🧭', name:p.name, html:escapeHtml(txt), ans:'', find:(p.name + ' ' + TX('ui.codexsk1-tag') + ' ' + txt).toLowerCase()}; });
}
function bookLayout(){ const host = document.getElementById('codexBody'), w = (host && host.clientWidth) || window.innerWidth || 1200; return w >= 900 ? {pages:2, key:'2'} : {pages:1, key:'1'}; }
function skmapParse(s, sep){ const o = {}; s.split(' | ').forEach(p=>{ const m = /^(\d+) ?(.*)$/.exec(p.trim()); if(m) o[m[1]] = m[2].split(sep).map(x=> x.trim()).filter(Boolean); }); return o; }
function skmapRows(){
  const src = Object.assign({}, CARD_DEFS_BASELINE, liveCards); Object.keys(liveDeletes || {}).forEach(id=>{ delete src[id]; });
  const seen = new Set();
  return mainConquestMaps().slice(0, 21).map((m, n)=>{
    const ids = mpEntry(m.id).cards.filter(id=> src[id]), skills = {};
    ids.forEach(id=>{ const e = src[id].effects || {}; Object.keys(e).forEach(k=>{ if(k !== 'triggers' && skillValOn(e[k])) skills[k] = (skills[k] || 0) + 1; }); });
    const isNew = new Set(Object.keys(skills).filter(k=> !seen.has(k))); Object.keys(skills).forEach(k=> seen.add(k));
    return {n, id: m.id, name: m.name, cards: ids.length, skills, isNew};
  });
}
function skmapHTML(){
  const rows = skmapRows(), past = SKMAP_PAST.map(p=> ({label: p[0], by: skmapParse(p[1], ',')})), picks = rows.map(r=> mapFocusKeys(r.n));
  const nm = k=> codexSkillName(k), low = s=> String(s).toLowerCase();
  let nPicks = 0, nNew = 0;
  const body = rows.map(r=>{
    const have = new Set(Object.keys(r.skills).map(k=> low(nm(k)))); nNew += r.isNew.size;
    const keys = Object.keys(r.skills).sort((a, b)=> r.skills[b] - r.skills[a] || nm(a).localeCompare(nm(b)));
    const fk = new Set(mapFocusKeys(r.n));
    const chips = keys.map(k=> `<span class="skm-chip${fk.has(k) ? ' is-focus' : ''}${r.isNew.has(k) ? ' is-new' : ''}"${r.isNew.has(k) ? ` title="${escapeAttr(TX('ui.skmap1-new-tip'))}"` : ''}>${escapeHtml(nm(k))} ×${r.skills[k]}</span>`).join('');
    const pastHTML = past.map(p=> { const l = p.by[r.n] || []; return l.length ? `<div class="skm-src"><b>${escapeHtml(p.label)}</b>${l.map(x=> { const hit = x.split('/').some(y=> have.has(low(y.trim()))); return `<span class="skm-chip skm-past${hit ? ' is-hit' : ''}">${hit ? '✓ ' : ''}${escapeHtml(x)}</span>`; }).join('')}</div>` : ''; }).join('');
    const pk = picks[r.n] || []; nPicks += pk.length;
    const pickHTML = pk.length ? pk.map(k=> { const on = r.skills[k] != null, fresh = r.isNew.has(k), bad = !on ? TX('ui.skmap1-gone') : !fresh ? TX('ui.skmap1-old') : '';
      return `<span class="skm-chip skm-pick${bad ? ' is-bad' : ''}"${bad ? ` title="${escapeAttr(bad)}"` : ''}>${escapeHtml(nm(k))}</span>`; }).join('') : `<span class="skm-none">${escapeHtml(TX('ui.skmap1-none'))}</span>`;
    return `<section class="skm-row" data-skm-map="${r.n}"><h3>${escapeHtml(TX('ui.skmap1-head', {n: r.n, name: r.name, cards: r.cards}))}</h3>
      <div class="skm-part"><h4>${escapeHtml(TX('ui.skmap1-cards'))}</h4><div class="skm-chips">${chips || '—'}</div></div>
      <div class="skm-part"><h4>${escapeHtml(TX('ui.skmap1-past'))}</h4>${pastHTML || '—'}</div>
      <div class="skm-part"><h4>${escapeHtml(TX('ui.skmap1-picks'))}</h4><div class="skm-chips">${pickHTML}</div></div></section>`; }).join('');
  return `<div class="modal skm-modal" role="dialog" aria-modal="true" aria-labelledby="skmTitle"><div class="modal-head-row"><h2 id="skmTitle">🗺️ ${escapeHtml(TX('ui.skmap1-btn'))}</h2><button type="button" class="modal-close-btn" id="skmClose" aria-label="${escapeAttr(TX('ui.skmap1-close'))}">✕</button></div>
    <p class="panel-sub" id="skmTotals">${escapeHtml(TX('ui.skmap1-totals', {picks: nPicks, maps: rows.length, fresh: nNew}))}</p><div class="skm-body">${body}</div></div>`;
}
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
function openSkillDetails(key){
  const S = skillDetails(key); if(!S) return;
  if(!cxSideWide()){
    bwSheet({title: S.e.name, body: skillDetailsHTML(S), onOpen: ov=>{
      ov.classList.add('sd-ov'); ov.querySelector('.bws-head h2').innerHTML = skillNameHTML(S.e.key, S.e.name);
      skillDetailsWire(ov);
      try{ wireCardTileFlourish(ov); }catch(_){}
    }});
    return;
  }
  bwSheetClose();
  const fresh = !cxSide;
  if(fresh){
    document.querySelectorAll('.cx-side').forEach(x=> x.remove());
    const el = document.createElement('aside'); el.className = 'cx-side sd-ov'; document.body.appendChild(el);
    skillDetailsWire(el); cxSide = {el};
  }
  cxSide.key = S.e.key;
  const el = cxSide.el; el.setAttribute('aria-label', S.e.name);
  el.innerHTML = `<header class="bws-head"><h2>${skillNameHTML(S.e.key, S.e.name)}</h2><button type="button" class="modal-close-btn" data-cxclose aria-label="${escapeAttr(_t('Close'))}">✕</button></header><div class="cx-side-body">${skillDetailsHTML(S)}</div>`;
  try{ wireCardTileFlourish(el); }catch(_){}
  if(fresh){ void el.offsetWidth; document.documentElement.classList.add('cx-side-open'); cxSideRelayout(); }
  el.querySelector('[data-cxclose]').focus({preventScroll: true});
  cxSideMark();
}
function cxSideMark(){ document.querySelectorAll('#bkBook [data-bkopen]').forEach(b=>{ const on = !!cxSide && b.dataset.bkopen === cxSide.key; b.classList.toggle('is-open', on); b.setAttribute('aria-expanded', on); }); }
function cxSideRelayout(key){
  const wrap = document.getElementById('appWrap'); let done = false;
  const run = ()=>{ if(done) return; done = true; wrap.removeEventListener('transitionend', end);
    const B = codexBookState; if(!B || !B.pages || !document.getElementById('bkBook')) return;
    const want = cxSide ? cxSide.key : key;
    bookBuild(true);
    const i = B.pages.findIndex(pg=> (pg.items || []).some(n=> B.items[n].e && B.items[n].e.key === want));
    if(i >= 0){ skillBookPage = i; bookDraw(); }
    if(!cxSide && key){ const o = document.querySelector('#bkBook [data-bkopen="' + CSS.escape(key) + '"]'); if(o) o.focus({preventScroll: true}); } };
  const end = e=>{ if(e.target === wrap && e.propertyName === 'padding-right') run(); };
  if(cxSideStill()) setTimeout(run, 0); else { wrap.addEventListener('transitionend', end); setTimeout(run, 900); }
}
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
function bookSpreadHTML(pages, first, per, tabs){
  const S = codexBookState, sides = per === 2 ? ['left', 'right'] : ['single'];
  const page = (pg, i, side)=>{
    if(!pg) return `<section class="bk-page pg-${side} is-blank" aria-hidden="true"></section>`;
    let head = '', inner = '';
    if(pg.none) inner = `<p class="bk-intro">${escapeHtml(skillCodexQuery.trim() ? TX('ui.book-no-match') : TX('ui.book-empty'))}</p>`;
    else if(pg.items){ const it0 = S.items[pg.items[0]], ch = BOOK_CHAPTERS.find(c=> c.ch === it0.ch); head = ch ? ch.title() : ''; inner = pg.items.map(i=> S.items[i].html).join(''); }
    return `<section class="bk-page pg-${side}" aria-label="${escapeAttr(TX('ui.codex-page-of', {n: i + 1, total: S && S.pages ? S.pages.length : 1}))}"><header class="bk-run">${escapeHtml(head)}</header><div class="bk-body">${inner}</div><footer class="bk-foot">${pg.blank ? '' : i + 1}</footer></section>`;
  };
  const shown = []; for(let k = 0; k < sides.length; k++) shown.push(pages[first + k]);
  return `<div class="bk-spread pg-book bk-${per === 2 ? 'two' : 'one'}">${shown.map((pg, k)=> page(pg, first + k, sides[k])).join(per === 2 ? '<div class="bk-spine" aria-hidden="true"></div>' : '')}${tabs && S && S.pages ? codexEdgeTabsHTML(first, per, S.pages.length) : ''  }</div>`;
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
function bookGo(page){
  const S = codexBookState; if(!S || !S.pages) return; const per = S.L.pages, to = page - (page % per);
  if(to === skillBookPage) return; codexLeafTurn(document.getElementById('bkBook'), to > skillBookPage ? 1 : -1, ()=>{ skillBookPage = to; bookDraw(); });
}
function mcxWorldOf(n){ return n != null && n > MCX_LAST_W1 ? 2 : 1; }
function mcxFirstMaps(){
  if(mcxFirstMemo) return mcxFirstMemo; const out = new Map();
  mainConquestMaps().forEach(m=>{ const n = mapNumberOf(m.id); if(n == null) return; try{ mpEntry(m.id).cards.forEach(id=>{ if(!out.has(id) || out.get(id) > n) out.set(id, n); }); }catch(e){} });
  return (mcxFirstMemo = out);
}
function mcxMaps(){
  const pr = loadConquestProgress(), all = CONQUEST_MAPS.filter(m=> !m.reserved && m.nodes.length && !m.endless), shown = m=> adminModeEnabled || isMapUnlocked(m, pr);
  const subs = {}; all.filter(m=> m.sub && shown(m)).forEach(m=>{ (subs[m.parent] = subs[m.parent] || []).push(m); });
  return {pr, mains: all.filter(m=> !m.sub && shown(m)), subs};
}
function mcxFights(m, pr){ const f = m.nodes.filter(n=> n.kind !== 'tutorial'); return {n: f.length, done: f.filter(n=> pr.completed.includes(conquestNodeId(m.id, n.key))).length}; }
function mcxCurrent(S){
  const ids = S.mains.map(m=> m.id); if(ids.includes(mcxAt)) return mcxAt;
  const open = S.mains.find(m=>{ const f = mcxFights(m, S.pr); return f.done < f.n; });
  return (mcxAt = adminModeEnabled && open ? open.id : ids[ids.length - 1] || null);
}
function mcxArtClass(id){ const a = MAP_ART_ALIAS[id]; return `map-theme-${id}${a ? ' map-theme-' + a : ''}`; }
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
function mcxShow(panel, id, dir){
  const S = mcxMaps(); if(!S.mains.some(m=> m.id === id)) return;
  mcxAt = id; const host = panel.querySelector('.mx-one'); host.innerHTML = mcxOneHTML(S);
  mcxStripScroll(host);
  if(dir && panel.classList.contains('mx-anim')){ host.classList.remove('is-fwd', 'is-back'); void host.offsetWidth; host.classList.add(dir > 0 ? 'is-fwd' : 'is-back'); }
  try{ if(dir && typeof SoundKit !== 'undefined' && SoundKit.mapUnroll) SoundKit.mapUnroll(); }catch(e){}
}
function txnRowHTML(t){
  const when = t.at ? new Date(t.at).toLocaleString() : '';
  const icon = {created:'🆕', edited:'✏️', deleted:'🗑', restored:'♻', reverted:'↺'}[t.action] || '•';
  const cls = {created:'gold', edited:'', deleted:'exile', restored:'grace'}[t.action] || '';
  let detail = '';
  if(t.action==='edited' && t.before && t.after) detail = ' — ' + diffSummary(t.before, t.after);
  return `<div class="log-row ${cls}">${icon} <b>${t.action}</b> ${t.icon||''} ${t.cardName||t.cardId} <span style="color:var(--ink-muted); font-size:11px;">(${t.source||'Codex'} · ${when})</span>${detail}</div>`;
}
function diffSummary(before, after){
  const fields = [['cost','Cost'],['wait','Wait'],['attack','Attack'],['health','Health'],['name','Name'],['archetype','Archetype']];
  const changes = [];
  fields.forEach(([k,label])=>{ if(JSON.stringify(before[k])!==JSON.stringify(after[k])) changes.push(`${label} ${before[k]}→${after[k]}`); });
  if(JSON.stringify(before.effects||{})!==JSON.stringify(after.effects||{})) changes.push('abilities changed');
  return changes.length ? changes.join(', ') : 'no stat changes';
}
function ui14BroodEggHop(a, b, delayMs){
  const egg = document.createElement('div'); egg.className = 'sfx ui14-brood-egg'; egg.setAttribute('aria-hidden', 'true'); egg.textContent = '🐣'; document.body.appendChild(egg);
  const s = {t: 0}, peak = Math.min(a.y, b.y) - 60, dur = .42;
  gsap.set(egg, {x: a.x, y: a.y, xPercent: -50, yPercent: -50, scale: .5, opacity: 0});
  const tl = gsap.timeline({delay: (delayMs || 0) / 1000, onComplete: ()=> egg.remove()});
  tl.to(egg, {opacity: 1, scale: 1, duration: .08})
    .to(s, {t: 1, duration: dur, ease: 'none', onUpdate: ()=>{ const q = s.t, x = a.x + (b.x - a.x) * q, y = (1-q)*(1-q)*a.y + 2*(1-q)*q*peak + q*q*b.y; gsap.set(egg, {x, y, rotation: (b.x >= a.x ? 1 : -1) * 220 * q}); }}, 0)
    .to(egg, {scaleX: 1.35, scaleY: .7, duration: .07, ease: 'power2.out'}, dur)
    .to(egg, {scaleX: 1, scaleY: 1.1, opacity: 0, duration: .22, ease: 'power1.in'}, dur + .07);
  egg.dataset.landMs = String(Math.round((dur + (delayMs || 0) / 1000) * 1000));
  setTimeout(()=> egg.remove(), 1600 + (delayMs || 0));
  return Math.round(dur * 1000) + (delayMs || 0);
}
function cardUsageStatsHTML(defId){
  const s = cardUsageStats(defId);
  if(!s.available){
    if(s.reason==='signedout') return document.querySelector('.fxv-chest, .fxf-rcs') ? ''   : `<button type="button" class="btn small" id="cdSignInStatsBtn">Sign in to view stats</button>`;
    const msg = s.reason==='loading' ? 'Loading your match history…' : 'Not played in a recorded match yet.';
    return `<p class="panel-sub cd-stat-note">${msg}</p>`;
  }
  if(!s.everPlayed){
    return `<p class="panel-sub cd-stat-note">Not played in any of your last ${s.matchesTotal} recorded matches yet.</p>`;
  }
  return `<div class="cd-stat-row">
      <div class="cd-stat"><div class="cd-stat-n">${s.timesPlayed}</div><div class="cd-stat-l">Times played</div></div>
      <div class="cd-stat"><div class="cd-stat-n">${s.winRate}%</div><div class="cd-stat-l">Win rate</div></div>
      <div class="cd-stat"><div class="cd-stat-n">${s.contribution!=null?s.contribution+'%':'—'}</div><div class="cd-stat-l">Contribution</div></div>
    </div>`;
}
function cardStatsTrim(r){ const a = (Array.isArray(r) ? r : []).map(x=> Math.max(0, Math.round(Number(x)) || 0)); let n = a.length; while(n && !a[n-1]) n--; return a.slice(0, n); }
function cardSocketDetailHTML(defId, d, one){
  let ok = false; try{ ok = cardHasSocket(d); }catch(e){} if(!ok) return '';
  const a = one ? [] : (myCardCopies[defId] || []).filter(c=> c && c.uid); let parts = [];
  if(one && one.gem){ const k = socketKind(one.gem); parts.push(`<span class="h1-cd-gem mk-${escapeAttr(one.gem)}">${k ? k.icon : '💎'} ${escapeHtml(socketGemName(one.gem))} <small>${escapeHtml(socketGemFx(one.gem))}</small></span>`); }
  else if(a.length){ const n = {}; let empty = 0; a.forEach(c=>{ const g = socketGemOfCopy(defId, c); if(g) n[g] = (n[g] || 0) + 1; else empty++; });
    parts = Object.keys(n).map(g=>{ const k = socketKind(g); return `<span class="h1-cd-gem mk-${escapeAttr(g)}">${k ? k.icon : '💎'} ${escapeHtml(socketGemName(g))}${a.length > 1 ? ' ×' + n[g] : ''} <small>${escapeHtml(socketGemFx(g))}</small></span>`; });
    if(empty) parts.push(`<span class="h1-cd-empty">${escapeHtml(a.length > 1 ? TX('ui.h1-detail-empty-n', {n: empty}) : TX('ui.h1-socket-empty'))}</span>`); }
  else parts.push(`<span class="h1-cd-empty">${escapeHtml(TX('ui.h1-socket-empty'))}</span>`);
  return `<div class="cd-where cd-socket"${one ? '' : ` title="${escapeAttr(TX('ui.h1-detail-how'))}"`}><span class="cd-where-k">💎 ${escapeHtml(TX('ui.h1-detail-socket'))}</span> ${parts.join(' ')}</div>`;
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
function neInspectDetailHTML(d){
  let lines = []; try{ lines = describeEffects(d, null, {terse:true}); }catch(e){}
  const rar = rarityLabelOf(d.rarity || 'common');
  const chips = [`<span class="cd-chip cd-rar rar-${escapeAttr(String(d.rarity || 'common'))}">${escapeHtml(rar)}</span>`, cardSeriesOf(d) === 'series0' ? '' : cardSeriesChipHTML(d)]
    .concat((d.species || []).slice(0, 2).map(sp=> `<span class="cd-chip cd-species">${speciesIcon(sp)} ${escapeHtml(sp)}</span>`)).join('');
  let where = ''; try{ where = cardWhereToGetText(d); }catch(e){}
  let wherePill = ''; try{ const src = packViewSourceOf(d)  , tier = Number(src && src.tier) || 0;
    if(src && src.kind === 'pack' && d.faction !== 'base' && tier >= 1 && tier <= 6){ const nm = typeof packTierName === 'function' ? packTierName(tier) : '';
      wherePill = `<span class="pl2-where-pill" title="${escapeAttr(nm || where)}">📦 ${escapeHtml(TX('ui.pl2-pack-n', {n: tier}))}</span>`; }
    else if(src && src.kind === 'starpath') wherePill = `<span class="pl2-where-pill c18-sp-pill" title="${escapeAttr(where)}">⭐ ${escapeHtml(TX('ui.c18-pill-starpath'))}</span>`;
    else if(where) wherePill = `<span class="pl2-where-pill is-text">${escapeHtml(where)}</span>`; }catch(e){}
  return `<aside class="ci-detail" aria-label="${escapeAttr(d.name || '')}">
    <div class="cd-chips">${chips}</div>
    <div class="cd-abilities"><h3>Abilities</h3>${lines.length ? abilityListHTML(lines) : '<p class="panel-sub">No special abilities — a plain stat card.</p>'}</div>
    ${d.flavor ? `<div class="flavor">${d.flavor}</div>` : ''}
    ${wherePill ? `<div class="pl2-where" aria-label="${escapeAttr(where)}">${wherePill}</div>` : ''}
  </aside>`;
}
function detailBarHTML(d, st, o){
  o = o || {};
  const finishes = adminModeEnabled ? [''].concat(CI_FINISHES) : [];
  const skins = st.skins || [];
  return `<div class="ci-bar dc-bar">
      ${o.name ? `<b class="ci-name">${escapeHtml(d.name || '')}</b>` : ''}
      <div class="ci-actions">${st.slow ? ''   : `<button type="button" class="btn small ci-spinbtn" data-dc-spin><span aria-hidden="true">↻</span> <span>${escapeHtml(_t('Spin'))}</span></button><button type="button" class="btn small ci-spinbtn" data-dc-flip><span aria-hidden="true">⇋</span> <span>${escapeHtml(TX('ui.csc-flip'))}</span></button>`}${skins.length ? '<button type="button" class="btn small ci-spinbtn ci-fxbtn">▶ Attack</button>' : ''}</div>
      ${finishes.length > 1 ? `<div class="ci-finishes" role="group" aria-label="${'Finish'}">${finishes.map(f=> `<button type="button" class="ci-fin${f === st.finish ? ' is-on' : ''}" data-fin="${f}">${escapeHtml(CI_FINISH_NAMES[f] || f)}</button>`).join('')}</div>` : ''}
      ${skins.length ? `<div class="ci-finishes ci-skins" role="group" aria-label="Skin"><button type="button" class="ci-fin ci-skin${!st.skin ? ' is-on' : ''}" data-skin="">Default</button>${skins.map(k=> `<button type="button" class="ci-fin ci-skin${k.id === st.skin ? ' is-on' : ''}" data-skin="${escapeAttr(k.id)}" title="${escapeAttr(k.blurb || '')}">${escapeHtml(k.icon || '')} ${escapeHtml(k.name)}${k.owned ? '' : ' 🔒'}</button>`).join('')}</div>` : ''}
      <small class="ci-hint ci-skin-msg" aria-live="polite">${st.slow ? '' : escapeHtml(TX('ui.csc-hint'))}</small>
    </div>`;
}
function mountDetailView(host, d, st){
  const defId = d.id;
  st.skins = st.skins || (window.UnitFX ? UnitFX.skinsFor(defId) : []);
  if(st.skin === undefined) st.skin = window.UnitFX ? UnitFX.equippedSkin(defId) : null;
  const faceHTML = ()=>{ const skinCls = st.skin && window.UnitFX && UnitFX.SKINS[st.skin] ? ' has-skin ' + (UnitFX.SKINS[st.skin].tileClass || '') : '';
    return cardTileHTML(Object.assign({}, d, {locked:false}), {editable:false, size:'detail', extraClass:'ci-tile dc-tile' + (st.finish ? ' is-holo ' + st.finish + (st.finish === 'holo-cosmos' ? ' holo-starlight' : '') : '') + (st.shiny ? ' is-shiny' : '') + skinCls + (st.theirs ? '' : p3TileCls(defId, 'detail'))  }) + '<span class="ci-sheen" aria-hidden="true"></span>'; };
  host.querySelector('.dc-slot').innerHTML = detailCardHTML(d, {tile: faceHTML(), shadow: true, cls: 'dc-main', alias: {stage: 'ci-stage-in', spin: 'ci-spin', face: 'ci-face', front: 'ci-front', back: 'ci-back'}});
  const ctl = mountDetailCard(host.querySelector('.dc-slot'), {slow: st.slow});
  const front = host.querySelector('.dc-front');
  const redraw = ()=>{ ctl.setFront(faceHTML()); if(st.finish) try{ decorateHolo(front); }catch(e){} };
  if(st.finish) try{ decorateHolo(front); }catch(e){}
  host.querySelectorAll('[data-dc-spin]').forEach(b=> b.addEventListener('click', ()=> ctl.spinOnce()));
  host.querySelectorAll('[data-dc-flip]').forEach(b=> b.addEventListener('click', ()=> ctl.flip(1)));
  host.querySelectorAll('.ci-fin:not(.ci-skin)').forEach(b=> b.addEventListener('click', ()=>{ st.finish = b.dataset.fin || ''; host.querySelectorAll('.ci-fin:not(.ci-skin)').forEach(x=> x.classList.toggle('is-on', x === b)); ctl.show('front'); redraw(); }));
  host.querySelectorAll('.ci-skin').forEach(b=> b.addEventListener('click', ()=>{
    const id = b.dataset.skin || null, msg = host.querySelector('.ci-skin-msg'), k = id && st.skins.find(x=> x.id === id);
    if(k && !k.owned && adminModeEnabled){ UnitFX.grantSkin(id); k.owned = true; b.textContent = EmojiStyle.textOf(b).replace(/ 🔒️?/u, ''); }
    st.skin = id; host.querySelectorAll('.ci-skin').forEach(x=> x.classList.toggle('is-on', x === b)); ctl.show('front'); redraw();
    if(!k || k.owned){ UnitFX.equipSkin(defId, id); if(msg) msg.textContent = id ? `You own ${k.name}: it dresses one copy. Put that copy in your deck at the Camp.` : 'The default look.'; }
    else if(msg) msg.textContent = `Preview only: you don't own ${k.name} yet.`; }));
  const fxb = host.querySelector('.ci-fxbtn');
  if(fxb) fxb.addEventListener('click', ()=>{
    const fx = UnitFX.resolve(Object.assign({}, d), false), sk = st.skin && UnitFX.SKINS[st.skin], tile = front.querySelector('.card-tile');
    const kind = (sk && sk.fx && sk.fx.attack) || fx.attack, hit = (sk && sk.fx && sk.fx.hit) || fx.hit;
    const r = ctl.el.getBoundingClientRect(), tgt = document.createElement('div');
    tgt.style.cssText = `position:fixed; left:${Math.min(innerWidth - 60, r.right + 40)}px; top:${r.top + r.height * 0.3}px; width:40px; height:52px; pointer-events:none;`;
    document.body.appendChild(tgt); setTimeout(()=> tgt.remove(), 1200);
    ctl.show('front');
    if(kind){ UnitFX.attackFx(kind, tile, tgt, 600); if(SoundKit[kind]) SoundKit[kind](600); }
    else if(hit && hit !== 'blunt'){ UnitFX.hitMark(hit, tile); if(SoundKit[hit]) SoundKit[hit](); } });
  return ctl;
}
function neInspectFlyIn(ov, from){
  if(reducedMotion() || !from || !from.getBoundingClientRect) return;
  const st = ov.querySelector('.ci-stage'), fr = from.getBoundingClientRect(); if(!st || !fr.width) return;
  const tr = st.getBoundingClientRect(); if(!tr.width) return;
  const s = Math.max(.12, Math.min(1, fr.width / tr.width)), dx = (fr.left + fr.width / 2) - (tr.left + tr.width / 2), dy = (fr.top + fr.height / 2) - (tr.top + tr.height / 2);
  try{ st.animate([{transform:`translate(${dx}px, ${dy}px) scale(${s})`, opacity:.85}, {transform:'none', opacity:1}], {duration:460, easing:'cubic-bezier(.2,.8,.25,1)'}); }catch(e){}
  const dt = ov.querySelector('.ci-detail'); if(dt) try{ dt.animate([{transform:'translateX(28px)', opacity:0}, {transform:'translateX(28px)', opacity:0, offset:.45}, {transform:'none', opacity:1}], {duration:620, easing:'ease-out'}); }catch(e){}
  const bar = ov.querySelector('.ci-bar'); if(bar) try{ bar.animate([{opacity:0}, {opacity:0, offset:.5}, {opacity:1}], {duration:560, easing:'ease-out'}); }catch(e){}
}
function openCardInspector(defId, opts){
  opts = opts || {};
  const d = getCardDefs()[defId]; if(!d) return;
  if(!opts.pull && !opts.over && document.getElementById('cardDetailOverlay')){ openCardDetail(defId, {returnFocus: opts.returnFocus}); return; }
  if(cardInspectStop) cardInspectStop();
  const st = {finish: opts.foil ? holoClass(d).replace('is-holo','').trim().split(/\s+/)[0] : '', shiny: !!(opts.pull && opts.pull.shiny)};
  if(opts.pull){ st.finish = opts.pull.foil ? ((copyFinishClass(d, {foil:true, finish: opts.pull.finish}).match(/holo-[a-z]+/) || [''])[0]) : ''; }
  const ov = document.createElement('div');
  ov.className = 'card-inspect ci-split'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true');
  ov.setAttribute('aria-label', 'Inspect: ' + (d.name||''));
  ov.innerHTML = `<button type="button" class="ci-x" aria-label="${'Close'}">✕</button>
    <div class="ci-stage"><div class="dc-slot"></div></div>
    ${detailBarHTML(d, Object.assign(st, {skins: window.UnitFX ? UnitFX.skinsFor(defId) : [], skin: window.UnitFX ? UnitFX.equippedSkin(defId) : null}), {name: true})}${neInspectDetailHTML(d)}`;
  document.body.appendChild(ov);
  const ctl = mountDetailView(ov, d, st);
  neInspectFlyIn(ov, opts.returnFocus);
  const onKey = e=>{
    if(e.key === 'Escape'){ e.stopImmediatePropagation(); e.preventDefault(); close(); }
    else if((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !(e.target && e.target.closest && e.target.closest('.dc-stage'))){ e.preventDefault(); ctl.flip(e.key === 'ArrowLeft' ? -1 : 1); }
  };
  const unInert = bwInertOthers(ov);
  const close = ()=>{
    ctl.destroy(); window.removeEventListener('keydown', onKey, true); unInert(); ov.remove(); cardInspectStop = null;
    if(opts.returnFocus && opts.returnFocus.focus) opts.returnFocus.focus();
  };
  cardInspectStop = close;
  window.addEventListener('keydown', onKey, true);
  ov.querySelector('.ci-x').addEventListener('click', close);
  ov.addEventListener('click', e=>{ if(e.target === ov) close(); });
  ov.querySelector('.ci-x').focus();
}
function rawCardDef(id){ return JSON.parse(JSON.stringify(liveCards[id] || CARD_DEFS_BASELINE[id] || null)); }
function codexPlacementHTML(d){
  const raw = rawCardDef(d.id) || d;
  const src = raw.source || {};
  const auto = cardSourceOf(Object.assign({}, raw, {source:null}));
  const autoLabel = auto.kind==='base' ? (auto.tutorialReward ? 'auto: Tutorial reward' : 'auto: Base') : 'not obtainable';
  const mapOpt = m=> `<option value="${escapeAttr(m.id)}" ${src.kind==='map'&&src.id===m.id?'selected':''}>Map ${mapNumberOf(m.id) ?? '?'}${m.sub ? ' (side)' : ''} · ${escapeHtml(m.name)}</option>`;
  const bySeason = {}; CONQUEST_MAPS.forEach(m=>{ const b = mapBandOf(mapNumberOf(m.id) ?? 999); (bySeason[b.label] = bySeason[b.label] || []).push(m); });
  const maps = Object.entries(bySeason).map(([lab, ms])=> `<optgroup label="${escapeAttr(lab)}">${ms.sort((a,b)=> (mapNumberOf(a.id)??999) - (mapNumberOf(b.id)??999)).map(mapOpt).join('')}</optgroup>`).join('');
  return `<div class="panel cd-placement" id="cdPlacement">
    <h4>📂 From <span class="panel-sub-inline">(admin · where players get this card)</span></h4>
    <div class="cdp-row">
      <select id="cdpKind" aria-label="Source type">
        <option value="" ${!src.kind?'selected':''}>Unassigned (${escapeHtml(autoLabel)})</option>
        <option value="base" ${src.kind==='base'?'selected':''}>Tutorial & Base</option>
        <option value="map" ${src.kind==='map'?'selected':''}>Skirmish reward</option>
        <option value="pack" ${src.kind==='pack'?'selected':''}>Pack (Shop)</option>
        <option value="event" ${src.kind==='event'?'selected':''}>Event</option>
        ${src.kind==='starpath' ? `<option value="starpath" selected>Star path (${escapeHtml(c18StarPathName(src.path))}, mark ${escapeHtml(src.node || '?')})</option>` : ''  }
      </select>
      <select id="cdpMap" aria-label="Map" ${src.kind==='map'?'':'hidden'}>${maps}</select>
      <select id="cdpNode" aria-label="Skirmish" ${src.kind==='map'?'':'hidden'}>${nodeOptionsHTML(src.kind==='map' ? src.id : CONQUEST_MAPS[0].id, src.node)}</select>
      <select id="cdpPackTier" aria-label="Which pack pool" ${src.kind==='pack'?'':'hidden'}>${packPoolOptionsHTML(src.kind==='pack' ? (parseInt(src.tier,10)||1) : 1)}</select>
      <input id="cdpEventTheme" type="text" aria-label="Event theme" placeholder="Theme (e.g. Christmas)" value="${src.kind==='event'?escapeAttr(src.theme||''):''}" ${src.kind==='event'?'':'hidden'}>
      <input id="cdpEventName" type="text" aria-label="Event name" placeholder="Event (e.g. Winter Lights 2026)" value="${src.kind==='event'?escapeAttr(src.name||''):''}" ${src.kind==='event'?'':'hidden'}>
    </div>
    <label class="field-checkbox-row"><input type="checkbox" id="cdpHidden" ${raw.hidden === false ? '' : 'checked'}> Hidden — players don’t know it exists until they first see it</label>
    <p class="cdp-obtain ${isUnattainable(d) ? 'is-no' : 'is-yes'}">${isUnattainable(d) ? escapeHtml(cdpNotObtainableText(d)) : `✅ Obtainable: ${escapeHtml(cardWhereToGetText(d))}`}</p>
    <div class="cdp-actions"><button type="button" class="btn small primary" id="cdpSave">Save placement</button><span class="cdp-msg" id="cdpMsg"></span></div>
  </div>`;
}
function nodeOptionsHTML(mapId, selected){
  const map = CONQUEST_MAPS.find(m=>m.id===mapId); if(!map) return '';
  return map.nodes.filter(n=> !n.virtual && n.deck).map(n=>`<option value="${escapeAttr(n.key)}" ${n.key===selected?'selected':''}>${escapeHtml(n.key)} · ${escapeHtml(n.name)}</option>`).join('');
}
function wireCodexPlacement(defId){
  const kind = document.getElementById('cdpKind'); if(!kind) return;
  const show = ()=>{
    document.getElementById('cdpMap').hidden = kind.value!=='map';
    document.getElementById('cdpNode').hidden = kind.value!=='map';
    document.getElementById('cdpPackTier').hidden = kind.value!=='pack';
    document.getElementById('cdpEventTheme').hidden = kind.value!=='event';
    document.getElementById('cdpEventName').hidden = kind.value!=='event';
  };
  kind.addEventListener('change', show);
  document.getElementById('cdpMap').addEventListener('change', e=>{ document.getElementById('cdpNode').innerHTML = nodeOptionsHTML(e.target.value, null); });
  document.getElementById('cdpSave').addEventListener('click', async ()=>{
    const raw = rawCardDef(defId); if(!raw) return;
    const k = kind.value;
    if(!k) delete raw.source;
    else if(k==='base') raw.source = {kind:'base'};
    else if(k==='map'){
      const node = document.getElementById('cdpNode').value;
      if(!node){ document.getElementById('cdpMsg').textContent = 'Pick which skirmish rewards it.'; return; }
      const was = raw.source || {}; raw.source = {kind:'map', id: document.getElementById('cdpMap').value, node};
      if(was.challenge === true && was.kind === 'map' && was.id === raw.source.id && was.node === node) raw.source.challenge = true;
    }
    else if(k==='starpath'){ if(!(raw.source && raw.source.kind === 'starpath')) return; }
    else if(k==='pack') raw.source = {kind:'pack', tier: Math.max(1, parseInt(document.getElementById('cdpPackTier').value,10)||1)};
    else if(k==='event'){
      const theme = document.getElementById('cdpEventTheme').value.trim(), name = document.getElementById('cdpEventName').value.trim();
      if(!theme){ document.getElementById('cdpMsg').textContent = 'Give the event a theme first.'; return; }
      raw.source = {kind:'event', theme, name};
    }
    raw.hidden = document.getElementById('cdpHidden').checked;
    delete raw.unattainable;
    if(raw.hidden) delete raw.hidden;
    try{ if(typeof editingCard !== 'undefined' && editingCard && editingCard.id === defId){ if(raw.source) editingCard.source = JSON.parse(JSON.stringify(raw.source)); else delete editingCard.source; if(raw.hidden === false) editingCard.hidden = false; else delete editingCard.hidden; delete editingCard.unattainable; } }catch(e){}
    await saveCard(raw);
    const msg = document.getElementById('cdpMsg'); if(msg) msg.textContent = 'Saved ✓';
    const ob = document.querySelector('#cdPlacement .cdp-obtain'); if(ob){ const d2 = getCardDefs()[defId] || raw; ob.className = 'cdp-obtain ' + (isUnattainable(d2) ? 'is-no' : 'is-yes'); ob.textContent = isUnattainable(d2) ? cdpNotObtainableText(d2) : '✅ Obtainable: ' + cardWhereToGetText(d2); }
    if(currentTab==='codex') renderCodexGrid(true);
  });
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
function cardFirstMapHTML(c){
  if(!c || !c.id) return '';
  const all = cardMapListsOf(c), f = all[0], m = f ? mpMapById(f.loc) : null;
  if(!m) return `<span id="ceMapChips" class="ce-map-chips"><span class="ui52-first-map is-none">🗺️ ${escapeHtml(TX('ui.ui52-first-map-none'))}</span></span>`;
  const n = f.n;
  return `<span id="ceMapChips" class="ce-map-chips"><button type="button" class="btn small ghost ui52-first-map is-first" data-ui52-map="${escapeAttr(m.id)}" title="${escapeAttr(TX('ui.ui52-first-map-tip'))}">🗺️ ${escapeHtml(TX('ui.pg-map-n', {n}))} · ${escapeHtml((m.icon ? m.icon + ' ' : '') + m.name)}${f.kind ? ' (' + escapeHtml(TX(f.kind === 'side' ? 'ui.maplist1-side' : 'ui.maplist1-special')) + ')' : ''}</button>${cardOtherMapsHTML(all.slice(1))}</span>`;
}
function triggerRowHTML(t,i,withLv){
  const showFilter = FILTERABLE_TRIGGERS.includes(t.on);
  const filterHtml = showFilter ? `<span>filtered to</span><select data-t="filterArchetype" data-i="${i}" title="Only fires when the other card involved belongs to this Type/archetype. Leave on (any) for no filter.">
    <option value="" ${!t.filterArchetype?'selected':''}>(any)</option>
    ${cardTypeNames().map(a=>`<option value="${a}" ${t.filterArchetype===a?'selected':''}>${ARCHETYPE_ICON[a]||'🌰'} ${a}</option>`).join('')}
  </select>` : '';
  const family = familyOfTriggerKey(t.on);
  const familyVal = family ? family.familyKey : t.on;
  const topOptions = topLevelTriggerOptions(t.on);
  const onFamilyHtml = `<select data-t="onFamily" data-i="${i}" title="${escapeAttr(family ? family.desc : ((TRIGGER_DEFS.find(x=>x.key===t.on)||{}).desc||''))}">${[...topOptions].sort((a,b)=>a.label.localeCompare(b.label)).map(x=>`<option value="${x.value}" title="${escapeAttr(x.desc)}" ${familyVal===x.value?'selected':''}>${x.label}</option>`).join('')}</select>`;
  const trigParamHtml = Object.entries(TRIG_PARAMS[t.on] || {}).map(([f, opts])=> `<select data-t="${f}" data-i="${i}">${opts().map(([v, l])=> `<option value="${v}" ${String(t[f] == null ? '' : t[f]) === v ? 'selected' : ''}>${escapeHtml(l)}</option>`).join('')}</select>`).join('');
  const onSubHtml = family ? `<select data-t="onSub" data-i="${i}" title="${escapeAttr((TRIGGER_DEFS.find(x=>x.key===t.on)||{}).desc||'')}">${family.subs.map(s=>`<option value="${s.key}" title="${escapeAttr((TRIGGER_DEFS.find(x=>x.key===s.key)||{}).desc||'')}" ${t.on===s.key?'selected':''}>${s.sub}</option>`).join('')}</select>` : '';
  return `<div class="trigger-block">
  <div class="trigger-row">
    <span>On</span>${onFamilyHtml}${onSubHtml}${trigParamHtml}
    ${filterHtml}
    ${!TRIGGER_ALWAYS_ON.has(t.on) ? `<label class="trig-ready" title="Tick to let this trigger fire while the card is Waiting."><input type="checkbox" data-t="whileWaiting" data-i="${i}" ${t.whileWaiting?'checked':''}> also while Waiting</label>` : ''}
    <span>Pay</span><select data-t="cost" data-i="${i}" title="A cost paid first. With nothing to pay, the trigger doesn't go off."><option value="" ${!t.cost?'selected':''}>nothing</option><option value="burnLumber" ${t.cost==='burnLumber'?'selected':''}>Burn 1 Lumber</option></select>
    <span>Do</span><select data-t="do" data-i="${i}" title="${escapeAttr(GRANT_ACTS[t.do] ? TX(whoOfAction(t) === 'self' ? 'ui.act-gain-desc' : 'ui.act-grant-desc') : (ACTION_DEFS.find(x=>x.key===t.do)||{}).desc||'')}">${[{key:'@gain', label:TX('ui.act-gain'), desc:TX('ui.act-gain-desc')}, {key:'@grant', label:TX('ui.act-grant'), desc:TX('ui.act-grant-desc')}, ...ACTION_DEFS].filter(x=> !GRANT_ACTS[x.key] && (!x.retired || x.key === t.do)  ).sort((a,b)=>a.label.localeCompare(b.label)).map(x=>`<option value="${x.key}" title="${escapeAttr(x.desc)}" ${(GRANT_ACTS[t.do] ? (whoOfAction(t) === 'self' ? '@gain' : '@grant') : t.do)===x.key?'selected':''}>${x.label}</option>`).join('')}${t.do && !ACTION_DEFS.some(x=> x.key===t.do) ? `<option value="${escapeAttr(t.do)}" selected>${escapeHtml(t.do)}</option>`   : ''}</select>
    ${GRANT_ACTS[t.do] ? `<select data-t="doWhat" data-i="${i}">${Object.keys(GRANT_ACTS).map(k=> `<option value="${k}" title="${escapeAttr((ACTION_DEFS.find(x=> x.key === k) || {}).desc || '')}" ${t.do === k ? 'selected' : ''}>${escapeHtml(TX('ui.act-what-' + GRANT_ACTS[k]))}</option>`).join('')}</select>` : ''}
    ${actionFieldsHTML(t,i)}
    ${withLv ? `<span class="sk-lv" ${t.lv != null ? '' : 'hidden'} title="This skill arrives at this level"><span class="sk-lv-t">Lv</span> <select data-tlv="${i}" aria-label="Lv">${Array.from({length:12}, (_, k)=> k).filter(L=> L >= 1 || t.lv === 0).map(L=> `<option value="${L}" ${(t.lv != null ? t.lv : edit1DefaultLv())===L?'selected':''}>${L}</option>`).join('')}</select>${t.lv != null && t.lv > 0 ? `<button type="button" class="btn small ghost sk-rm-lv" data-tlvrm="${i}" aria-label="${escapeAttr(TX('ui.edit1-rm-lv'))}" title="${escapeAttr(TX('ui.edit1-rm-lv'))}">✕</button>` : ''}</span>${t.lv != null ? '' : `<button type="button" class="btn small ghost sk-add-lv" data-tlvadd="${i}" aria-label="${escapeAttr(TX('ui.edit1-add-lv'))}" title="${escapeAttr(TX('ui.edit1-add-lv'))}">${escapeHtml(TX('ui.ux8-lvl-btn'))}</button>`}` : ''}
    <button class="btn small danger rm" data-rm="${i}" aria-label="Remove this trigger" title="Remove this trigger">✕</button>
  </div>
  <div class="trigger-preview" data-preview-i="${i}">${escapeHtml(triggerPreviewText(t))}</div>
  </div>`;
}
function liveFirstSeat(round){ return round % 2 === 0 ? 1 : 2; }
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
async function trimMatchHistory(){
  if(!sbClient || !cloudUserId) return;
  try{
    const { data } = await sbClient.from('match_history').select('id').eq('profile_id', cloudUserId).order('played_at', {ascending:false});
    if(!data || data.length<=30) return;
    const staleIds = data.slice(30).map(r=>r.id);
    if(staleIds.length) await sbClient.from('match_history').delete().in('id', staleIds);
  }catch(e){   }
}
function claimAchievement(id){
  const def = ACHIEVEMENT_DEFS.find(a=>a.id===id);
  if(!def) return false;
  const ctx = achievementContext();
  const {complete, claimed} = achievementStatus(def, ctx);
  if(!complete || claimed) return false;
  Object.keys(def.reward).forEach(kind=> grantCurrency(kind, def.reward[kind]));
  try{ const fn = achievementFactionCards(id); if(fn){ const got = grantFactionRewardCards(fn); if(got.length){ ui27AchvCardsPending.push(...got); ui36SaveAchvCards(id, got);   } } }catch(e){}
  myClaimedAchievements.add(id);
  saveClaimedAchievements();
  try{ cos2Granted(BramblewoodCosmetics.grantEvent({kind: 'achievement', id})); }catch(e){}
  return true;
}
function ui27RevealAchvCards(){
  const got = [...new Set(ui27AchvCardsPending.splice(0))].filter(id=>{ try{ return !!getCardDefs()[id]; }catch(e){ return false; } });
  if(!got.length) return Promise.resolve(0);
  const rich = fxAtLeast('low') && !reducedMotion() && hasGsap();
  const shown = rich ? playRewardReveal({rewardCardIds: got}).then(full=> full ? 0 : ui27StillCardsReveal(got))   : ui27StillCardsReveal(got);
  return Promise.resolve(shown).catch(()=>{}).then(()=>{ try{ showToast(TX('toast.card-added-to-your-collection', {n: got.length, s: got.length===1?'':'s'}), 'ok'); }catch(e){} return got.length; });
}
function ui27StillCardsReveal(ids){
  return new Promise(res=>{
    const defs = getCardDefs(), ov = document.createElement('div'); ov.className = 'pass-overlay ui27-cards-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    const title = TX(ids.length === 1 ? 'ui.ui27-new-card' : 'ui.ui27-new-cards'); ov.setAttribute('aria-label', title);
    ov.innerHTML = `<div class="pass-card ui27-cards-card"><h2>${escapeHtml(title)}</h2><div class="ui27-cards-row">${ids.map(id=> cardTileHTML(defs[id], {size:'full'})).join('')}</div><div class="winloss-actions"><button type="button" class="btn primary" data-ui27-ok>${escapeHtml(TX('ui.ui27-continue'))}</button></div></div>`;
    document.body.appendChild(ov);
    const close = ()=>{ ov.remove(); document.removeEventListener('keydown', onKey, true); res(); }, onKey = e=>{ if(e.key === 'Escape' || e.key === 'Enter'){ e.preventDefault(); close(); } };
    ov.querySelector('[data-ui27-ok]').addEventListener('click', close); document.addEventListener('keydown', onKey, true);
    try{ ov.querySelector('[data-ui27-ok]').focus(); }catch(e){}
  });
}
function ui36SaveAchvCards(id, ids){ try{ const o = ui36AchvCards(); o[id] = (o[id] || []).concat(ids); localStorage.setItem(UI36_CARDS_KEY, JSON.stringify(o)); }catch(e){} }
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
function wireAchievementsPanel(){
  const redraw = ()=>{ const panel = document.querySelector('.achievements-panel'); if(panel) panel.outerHTML = achievementsPanelHTML(); wireAchievementsPanel(); };
  document.querySelectorAll('[data-achv-filter]').forEach(b=> b.onclick = ()=>{ achvFilter = b.dataset.achvFilter; redraw(); });
  { const t = document.getElementById('achvTierSel'), w = document.getElementById('achvRewardSel'); if(t) t.onchange = ()=>{ achvTier = t.value; redraw(); }; if(w) w.onchange = ()=>{ achvReward = w.value; redraw(); }; }
  { const all = document.getElementById('achvClaimAll'); if(all) all.onclick = ()=>{ if(all.getAttribute('aria-disabled')){ denyShake(all); try{ SoundKit.deny(); }catch(e){} showToast(TX('ui.pg-map-n', {n: ACHV_CLAIM_ALL_MAP}), 'warn'); return; } let n = 0; const sum = {}, ids = []; ACHIEVEMENT_DEFS.forEach(d=>{ if(claimAchievement(d.id)){ n++; ids.push(d.id); Object.entries(d.reward||{}).forEach(([k, v])=> sum[k] = (sum[k]||0) + v); } }); if(!n) return;
    const r = all.getBoundingClientRect(), rush = ()=>{ rewardRush(r, sum, {big:true}); showToast(TX('toast.claimed-achievements', {n}), 'ok'); }, afterStamp = ()=>{ redraw(); ui27RevealAchvCards();   };
    if(!dopa2AchvStamp(ids, rush, afterStamp)){ rush(); afterStamp(); } }; }
  document.querySelectorAll('.achv-claim-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const id = btn.getAttribute('data-achv');
      if(!claimAchievement(id)) return;
      const def = ACHIEVEMENT_DEFS.find(a=> a.id===id), r = btn.getBoundingClientRect(), rush = ()=> rewardRush(r, def ? def.reward : {});
      const afterStamp = ()=>{ const panel = document.querySelector('.achievements-panel'); if(panel) panel.outerHTML = achievementsPanelHTML(); wireAchievementsPanel();
        ui27RevealAchvCards(); };
      btn.disabled = true;
      if(dopa2AchvStamp([id], rush, afterStamp)) return;
      SoundKit.achievement();
      rush(); afterStamp();
    });
  });
}
function cloudAuthBusyAdd(d){ cloudAuthBusy = Math.max(0, cloudAuthBusy + d); if(d > 0) cloudAuthBusyAt = Date.now(); cloudPendingChanged(); }
function ui12ScheduleCloudRetry(uid){
  const wait = ui12CloudRetryN < 6 ? 15000 : 60000; ui12CloudRetryN++;
  setTimeout(()=>{ if(cloudUserId === uid && !cloudSyncSettled() && cloudSessionUser && cloudSessionUser.id === uid) applySessionIdentity(cloudSessionUser).then(()=>{ if(cloudSyncSettled()) fix3AfterSignIn(true); }); }, wait);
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
async function walletRead(){
  const uid = cloudUserId; if(!sbClient || !isSignedIn() || !cloudSyncSettled()) return;
  try{ await walletIdle(); const { data, error } = await walletAsk(uid);
    if(error || !data || uid !== cloudUserId || cloudCurPushInFlight) return;
    await walletSettle(data, uid); }catch(e){}
}
async function walletBooked(ask, did){ try{ cloudPushCurrencies(); await walletIdle(); }catch(e){} const r = await ask(); if(did(r)) await walletRead(); return r; }
function cloudBlossomsColumnMissing(error){ return !!error && /blossoms/i.test(error.message || ''); }
function deckSyncNetError(error){ return !error || error.name === 'TypeError' || /fetch|network|timeout|offline|Load failed/i.test(String(error.message || error)) || error.status === 0; }
function deckSyncRetrySoon(){ if(deckSyncRetryTimer) return; deckSyncRetryTimer = setTimeout(()=>{ deckSyncRetryTimer = null; if(isSignedIn()) deckSyncPull('retry'); }, DECK_SYNC_RETRY_MS); }
function fix3SetSignupPending(uid){ try{ if(uid) localStorage.setItem(FIX3_SIGNUP_PENDING_KEY, String(uid)); else localStorage.removeItem(FIX3_SIGNUP_PENDING_KEY); }catch(e){} }
function fix3AuthRedirectUrl(){ try{ return location.href.split('#')[0].split('?')[0]; }catch(e){ return undefined; } }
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
function gsiRandomNonce(){ const a = new Uint8Array(16); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i)=>{ a[i] = Math.floor(Math.random() * 256); }); return [...a].map(b=> b.toString(16).padStart(2, '0')).join(''); }
async function gsiSha256Hex(text){ const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)); return [...new Uint8Array(buf)].map(b=> b.toString(16).padStart(2, '0')).join(''); }
function fix3RememberAuthReturn(){ try{ const sp = fix3AuthSpot(); if(sp) sessionStorage.setItem(FIX3_AUTH_RETURN_KEY, JSON.stringify(sp)); }catch(e){} }
function authFormHTML(prefix){
  const online = isHostedOnline();
  return `<div class="auth-form" id="${prefix}AuthForm">
    <p class="auth-lede">Signing in unlocks online play and syncs your data across devices.</p>
    <div class="gsi-host" id="${prefix}GsiHost" ${online ? '' : 'hidden'}></div>
    <button type="button" class="gsi-btn" id="${prefix}GoogleBtn" ${online?'':'disabled'} title="${online?'':'Google sign-in only works on the hosted site.'}">${GOOGLE_G_SVG}<span>Sign in with Google</span></button>
    <div class="auth-or"><span>or</span></div>
    <form class="auth-email-form" id="${prefix}EmailForm" autocomplete="on" novalidate>
      <input id="${prefix}Email" type="email" placeholder="Email" autocomplete="email" aria-label="Email">
      <input id="${prefix}Password" type="password" placeholder="Password (8+ characters for new accounts)" autocomplete="current-password" aria-label="Password">
      <div class="auth-actions">
        <button type="submit" class="btn primary" id="${prefix}LoginBtn">Login</button>
        <button type="button" class="btn" id="${prefix}CreateBtn">Create account</button>
      </div>
      <div class="cloud-link-msg" id="${prefix}Msg" role="status" hidden></div>
    </form>
  </div>`;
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
function wireAuthGateModal(){
  const overlay = document.getElementById('authGateOverlay');
  const closeBtn = document.getElementById('authGateCloseBtn');
  if(closeBtn) closeBtn.addEventListener('click', closeAuthGateModal);
  const laterBtn = document.getElementById('authGateLaterBtn');
  if(laterBtn) laterBtn.addEventListener('click', closeAuthGateModal);
  if(overlay) overlay.addEventListener('click', e=>{ if(e.target===overlay) closeAuthGateModal(); });
  wireAuthForm('authGate', ()=>{
    const fn = authGatePendingAction; authGatePendingAction = null;
    closeAuthGateModal();
    if(fn) fn();
    refreshAuthGateUI(); fix3AfterSignIn(true);
  });
}
function updateRatingForRaid(rating, bossStrength, won){
  const oppRating = RANK_MEAN + ((bossStrength-7)/6) * (2*RANK_SD);
  const K = 24;
  const expected = 1/(1+Math.pow(10, (oppRating-rating)/400));
  const delta = Math.round(K * ((won?1:0) - expected));
  return {newRating: rating + delta, delta};
}
function grantCurrency(kind, amount){
  walletAdopt();
  if(!CURRENCY_META[kind] || !(amount>0)) return;
  if(kind === 'kroon' && KROONI_RETIRED) return;
  myCurrencies[kind] = (myCurrencies[kind]||0) + amount; walletGranted(kind, amount);
  try{ if(typeof cheat2NoteGrant === 'function') cheat2NoteGrant(kind, amount); }catch(e){}
  saveCurrencies();
}
function econPay(src, kind, n){
  n = Number(n) || 0; if(n <= 0) return 0; const m = econMult(src, kind); if(m === 1) return Math.round(n);
  let c = {}; try{ c = JSON.parse(localStorage.getItem(ECON_CARRY_KEY) || '{}') || {}; }catch(e){}
  const v = n * m + (Number(c[kind]) || 0), out = Math.floor(v + 1e-9); c[kind] = Math.max(0, Math.min(0.999, v - out));
  try{ localStorage.setItem(ECON_CARRY_KEY, JSON.stringify(c)); }catch(e){}
  return out;
}
function blossomWinPay(mapId, node){
  const k = node && node.kind, base = BRAMBLE_WIN_BLOSSOMS[k] || BRAMBLE_WIN_BLOSSOMS[typeof baseKind === 'function' ? baseKind(k) : k] || BRAMBLE_WIN_BLOSSOMS.skirmish;
  let n = 0; try{ n = mapNumberOf(mapId) || 0; }catch(e){}
  return Math.round(base * (1 + BRAMBLE_MAP_STEP * Math.max(0, n)));
}
function staminaAffordable(c){ return !!c && (myCurrencies.dust||0) >= (c.dust||0) && Object.entries(c.mats||{}).every(([id, n])=> ownedCount(id) >= n); }
function buyStamina(where){
  const P = STAMINA_PLACES[where]; if(!P) return 'none';
  const k = placeStamina(where); if(k >= P.costs.length) return 'full'; if(staminaLockedBy(where)) return 'locked';
  const c = P.costs[k]; if(!staminaAffordable(c)) return 'cost';
  myCurrencies.dust -= (c.dust||0); saveCurrencies(); Object.entries(c.mats||{}).forEach(([id, n])=> spendCopies(id, n));
  try{ localStorage.setItem(P.key, String(k + 1)); }catch(e){} return 'ok';
}
function energyMarksEarned(){ return Math.min(ENERGY_UPGRADE_MAX, Math.floor(energyClears() / 20)); }
function energyUpgradeCost(){ return UPGRADE_COSTS.energyUpgradeStep * (energyUpgradesBought() + 1); }
function addEnergyCapsules(n){ try{ localStorage.setItem(ENERGY_CAPSULE_KEY, String(Math.max(0, energyCapsules() + n))); }catch(e){} }
function ui2EnergyPill(){ return ['energyPillPlay', 'energyPill'].map(k=> document.getElementById(k)).find(e=> e && e.offsetParent && e.getBoundingClientRect().width > 0) || null; }
function ui2EnergyPulse(pill){ if(!pill) return; pill.classList.remove('ui2-energy-pulse'); void pill.offsetWidth; pill.classList.add('ui2-energy-pulse'); clearTimeout(pill._ui2T); pill._ui2T = setTimeout(()=> pill.classList.remove('ui2-energy-pulse'), 520); }
function ui2EnergyZap(fromRect, count){
  const pill = ui2EnergyPill(); if(!pill) return 0;
  const calm = reducedMotion() || !fxAtLeast('med') || !document.body.animate;
  if(calm){ ui2EnergyPulse(pill); return 0; }
  const to = pill.getBoundingClientRect(), tx = to.left + to.width * 0.35, ty = to.top + to.height / 2;
  const fx = fromRect && fromRect.width ? fromRect.left + fromRect.width / 2 : innerWidth / 2, fy = fromRect && fromRect.height ? fromRect.top + fromRect.height / 2 : innerHeight / 2;
  const n = Math.max(3, Math.min(8, count || 5)); let landed = 0;
  for(let i = 0; i < n; i++){
    const s = document.createElement('span'); s.className = 'ui2-zap'; s.textContent = '⚡'; s.setAttribute('aria-hidden', 'true');
    s.style.left = fx + 'px'; s.style.top = fy + 'px'; document.body.appendChild(s);
    const ang = (i / n) * Math.PI * 2 + Math.random() * 0.6, r = 26 + Math.random() * 22, bx = Math.cos(ang) * r, by = Math.sin(ang) * r - 10;
    const dx = tx - fx, dy = ty - fy, mx = dx * 0.5 + bx * 1.4 + (Math.random() - 0.5) * 60, my = Math.min(dy * 0.5, dy * 0.5 - 70) + by;
    const a = s.animate([
      {transform:'translate(-50%,-50%) translate(0px,0px) scale(.4) rotate(0deg)', opacity:0},
      {transform:`translate(-50%,-50%) translate(${bx}px,${by}px) scale(1.25) rotate(${(i % 2 ? 1 : -1) * 18}deg)`, opacity:1, offset:.22},
      {transform:`translate(-50%,-50%) translate(${mx}px,${my}px) scale(1) rotate(0deg)`, opacity:1, offset:.6},
      {transform:`translate(-50%,-50%) translate(${dx}px,${dy}px) scale(.45) rotate(0deg)`, opacity:.9}
    ], {duration: 820 + i * 70, delay: i * 55, easing:'cubic-bezier(.45,.05,.4,1)', fill:'forwards'});
    const end = ()=>{ s.remove(); landed++; ui2EnergyPulse(pill); if(landed === 1){ try{ SoundKit.at ? SoundKit.at(pill, ()=> SoundKit.pickup && SoundKit.pickup()) : (SoundKit.pickup && SoundKit.pickup()); }catch(e){} } };
    a.onfinish = end; a.oncancel = ()=> s.remove();
    setTimeout(()=>{ if(s.isConnected){ s.remove(); } }, 2200);
  }
  return n;
}
function clockText(ms){ const sec = Math.max(0, Math.ceil((ms||0)/1000)), h = Math.floor(sec/3600), m = Math.floor(sec%3600/60), s = sec%60; return h ? `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}` : `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`; }
function levelStatMultiplier(level){
  const L = Math.max(0, Math.min(10, level||0));
  return 1 + 0.01*L + 0.0005*L*L;
}
function eng52AtBaseLevel(defs){ const out = Object.assign({}, defs);
  Object.keys(out).forEach(id=>{ const b = out[id]; if(!b) return; const L = cardBaseLevel(b); if(b.levelSkills || L < 1) out[id] = Object.assign({}, b, {effects: effectsAtLevel(b, L)}); });
  return out; }
function getCardPrestige(defId){ return Math.max(0, Math.min(PRESTIGE_TIERS.length, myCardPrestige[defId]||0)); }
function canAffordPrestige(defId){
  const tier = nextPrestigeTier(defId);
  if(!tier) return false;
  return myCurrencies.dust>=tier.cost.dust && myCurrencies.gold>=tier.cost.gold;
}
function maybeLeaderRuleLesson(haveAny){
  if(loadDialogueFlags()[LEADER_RULE_FLAG]) return; setDialogueFlag(LEADER_RULE_FLAG, true);
  DIALOGUES.lesson_leader_rule = leaderRuleScript(haveAny);
  try{ playDialogue('lesson_leader_rule', {force:true}); }catch(e){}
}
function maybeRarityLesson(){
  if(loadDialogueFlags()[RARITY_LESSON_FLAG]) return;
  if(typeof matchState !== 'undefined' && matchState && !matchState.over) return;
  if(typeof currentTab !== 'undefined' && currentTab !== 'codex') return; if(typeof codexSubTab !== 'undefined' && codexSubTab === 'forge') return;
  const d = rarityLessonPick(); if(!d) return;
  setDialogueFlag(RARITY_LESSON_FLAG, true);
  DIALOGUES.lesson_rarity = rarityLessonScript(d);
  try{ playDialogue('lesson_rarity', {force:true}); }catch(e){}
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
function receiveLockedCard(id, source){
  if(!id || myUnlockedCardIds.has(id) || myLockedReceivedCardIds.has(id)) return false;
  noteSighted([id]);
  myLockedReceivedCardIds.add(id);
  saveLockedReceivedCardIds();
  const d = getCardDefs()[id] || {};
  logTxn({action:'receivedLocked', cardId:id, cardName:d.name, icon:d.icon, source: source||'Trade', before:null, after:null});
  return true;
}
function setCopyLevel(id, uid, L){
  copyModelSync(id); const c = copyByUid(id, uid); if(!c) return false;
  const was = copyLevel(id, c);
  c.level = Math.max(0, Math.min(LIMIT_BREAK_LEVEL, L|0)); if(c.level > 0) delete c.hatch;
  if(c.level > was) try{ queueEggChoice(id, c.uid); }catch(e){}
  if(c.free && c.free > c.level) c.free = c.level;
  syncBestLevel(id); saveCardCopies(); saveCardLevels(); try{ invalidateCardDefs(); }catch(e){} return true;
}
function copyCreditOf(c){ const cr = (c && c.cr) || {}; return {dust: Math.max(0, cr.dust|0), gold: Math.max(0, cr.gold|0)}; }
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
function bestCopyClass(id, d){
  const copies = myCardCopies[id] || [];
  const foil = copies.find(c=> c && c.foil && c.finish) || copies.find(c=> c && c.foil);
  return [ownsShiny(id) ? 'is-shiny' : '', copyFinishClass(d, foil)].filter(Boolean).join(' ');
}
function canDisenchantCard(d){ if(!d || d.token || d.hero || d.cardType === 'materia') return false; const r = d.rarity || 'common'; return !(cardSourceOf(d).kind === 'base' || isFactionPoolDef(d)   || r === 'starter' || r === 'quest' || r === 'questunique' || isEventCard(d) || (d.source && d.source.kind === 'quest')); }
function disenchantSummary(){
  const defs = getCardDefs(); let copies = 0, dust = 0; const per = [];
  Object.keys(myCardCopies).forEach(id=>{ const idx = disenchantableCopies(id); if(!idx.length) return; const d = defs[id]; const each = idx.reduce((t, i)=> t + disenchantValue(d, myCardCopies[id][i]), 0); copies += idx.length; dust += each; per.push({id, n:idx.length, dust:each}); });
  return {copies, dust, per};
}
function meltCardValue(id, uid){
  const d = getCardDefs()[id]; if(!d || !canDisenchantCard(d) || myCardPrestige[id]) return null;
  const copies = myCardCopies[id] || []; if(!copies.length) return null;
  const base = cardBaseLevel(forgeBaseDef(id));
  if(!copyModelOn()) return null;
  copyModelSync(id);
  const c = copyByUid(id, uid), L = copyLevel(id, c), cr = forgeCreditOf(id), spare = disenchantableCopies(id, c && c.uid);
  const spent = forgeSpentOn(id, L);
  const copiesDust = spare.reduce((t, i)=> t + disenchantValue(d, copies[i]), 0);
  const v = {dust: copiesDust + Math.round((spent.dust + cr.dust) * 0.97), gold: Math.round((spent.gold + cr.gold) * 0.97), copies: spare.length, level: L, base, uid: c && c.uid};
  return (v.dust || v.gold) ? v : null;
}
function disenchantAllExtras(){
  const sum = disenchantSummary(); if(!sum.copies) return sum;
  sum.per.forEach(({id})=>{ const drop = new Set(disenchantableCopies(id)); myCardCopies[id] = (myCardCopies[id]||[]).filter((c, i)=> !drop.has(i)); });
  saveCardCopies(); grantCurrency('dust', sum.dust); saveCurrencies();
  return sum;
}
function cardRarityTier(d){ if(!d) return 'common'; const r = d.rarity || 'common'; if(LEVEL_COST_MULT[r] != null && r !== 'starter') return r; const as = (RARITY_DEFS.find(x=> x.key===r) || {}).as; return as || (r === 'starter' ? 'common' : 'common'); }
function playerLevelCap(defId){ const d = forgeBaseDef(defId); return (d && d.kind === 'baby') ? 10   : isBaseLevelCapped(d) ? BASE_CARD_LEVEL_CAP : 10; }
function levelCostTierMult(defId){ return LEVEL_COST_MULT[cardRarityTier(forgeBaseDef(defId))] || 1; }
function levelCostMult(defId){
  const d = forgeBaseDef(defId); if(!d) return 1;
  let k = levelCostTierMult(defId);
  if(d.hero) k *= UPGRADE_COSTS.modifiers.hero; else if(isEventCard(d)) k *= UPGRADE_COSTS.modifiers.event; else if(isBaseLevelCapped(d)) k *= (UPGRADE_COSTS.modifiers.base != null ? UPGRADE_COSTS.modifiers.base : 1);   else if(isQuestOrBaseCard(d)) k *= UPGRADE_COSTS.modifiers.questBase;
  return k;
}
function forgeCreditOf(id, uid){ try{ copyModelOn(); }catch(e){} const c = myForgeCredit[id] || {}; return {dust: Math.max(0, c.dust||0), gold: Math.max(0, c.gold||0)}; }
function addForgeCredit(id, v){ const c = forgeCreditOf(id); myForgeCredit[id] = {dust: c.dust + Math.max(0, v.dust|0), gold: c.gold + Math.max(0, v.gold|0)}; saveForgeCredit(); }
function feedDuplicate(id, uid){
  const d = forgeBaseDef(id); if(!d || d.token || isFactionPoolDef(d)  ) return false;
  const i = spareCopyIndex(id, uid); if(i < 0) return false;
  const target = copyByUid(id, uid); if(!target || target === myCardCopies[id][i]) return false;
  const v = duplicateValue(id);
  myCardCopies[id].splice(i, 1);
  addForgeCredit(id, v); saveCardCopies();
  noteDuplicateFed(id);
  return Object.assign({}, v, {uid: target.uid, level: copyLevel(id, target)});
}
function limitBreakDupsNeeded(d){ const r = (d && d.rarity) || 'common'; if(LIMIT_BREAK_DUPS[r] != null) return LIMIT_BREAK_DUPS[r]; const as = (RARITY_DEFS.find(x=> x.key===r) || {}).as; return LIMIT_BREAK_DUPS[as] || 10; }
function duplicatesFed(id){ return myDupsFed[id]|0; }
function canLimitBreakDef(d){ return !!(d && !d.token && !d.hero && !d.test && d.cardType !== 'materia' && cardMaxLevel(d) === 10 && !isBaseLevelCapped(d)); }
function limitBreakCost(defId, uid){ const road = forgeSpentOn(defId, 10), raw = {dust: road.dust * LIMIT_BREAK_COST_MULT, gold: road.gold * LIMIT_BREAK_COST_MULT}, cr = forgeCreditOf(defId, uid); return {dust: Math.max(0, raw.dust - cr.dust), gold: Math.max(0, raw.gold - cr.gold), raw, credit: {dust: Math.min(cr.dust, raw.dust), gold: Math.min(cr.gold, raw.gold)}}; }
function levelGateMap(toLevel){ return toLevel >= 11 ? 50 : toLevel >= 10 ? 31 : toLevel >= 9 ? 26 : toLevel >= 5 ? 16 : 0; }
function levelGateNeed(toLevel){ if(adminModeEnabled) return 0; const need = levelGateMap(toLevel); return need && playerMapReach() < need ? need : 0; }
function limitBreakState(defId, uid){
  const d = forgeBaseDef(defId), L = forgeCopyLevel(defId, uid), dups = lifetimeDuplicates(defId), dupsNeed = limitBreakDupsNeeded(d);
  if(!canLimitBreakDef(d)) return {ok:false, why:'none'};
  const base = {dups, dupsNeed};
  if(L >= LIMIT_BREAK_LEVEL) return Object.assign({ok:false, why:'done'}, base);
  if(levelGateNeed(LIMIT_BREAK_LEVEL)) return Object.assign({ok:false, why:'map', need: levelGateNeed(LIMIT_BREAK_LEVEL)}, base);
  if(L < 10) return Object.assign({ok:false, why:'level'}, base);
  if(dups < dupsNeed) return Object.assign({ok:false, why:'dups'}, base);
  const c = limitBreakCost(defId, uid);
  return Object.assign({ok: (myCurrencies.dust||0) >= c.dust && (myCurrencies.gold||0) >= c.gold, why: 'cost', cost: c}, base);
}
function resetForgeProgress(){
  try{ copyModelOn(); }catch(e){}
  const ids = new Set(Object.keys(myCardLevels || {}).concat(Object.keys(myCardCopies || {})));
  let cards = 0, zero = 0;
  ids.forEach(id=>{ if(id === HERO_ID) return;
    const base = cardBaseLevel(copyBaseDef(id)), a = myCardCopies[id] || [], was = getCardLevel(id);
    const L = a.some(c=> c && (c.tut || c.lv0 || c.hatch)) ? 0 : base;
    a.forEach(c=>{ if(!c || typeof c !== 'object') return; c.level = L; delete c.cr; delete c.free; if(L < base) c.hatch = 1; else delete c.hatch; });
    delete myCardLevels[id];
    if(L < base){ hatchlingIds().add(id); zero++; }
    if(was !== L) cards++; });
  Object.keys(myForgeCredit || {}).forEach(k=> delete myForgeCredit[k]);
  Object.keys(myCardPrestige || {}).forEach(k=> delete myCardPrestige[k]);
  saveCardCopies(); saveCardLevels(); saveForgeCredit(); saveCardPrestige(); saveHatchlings();
  try{ invalidateCardDefs(); }catch(e){}
  return {cards, zero};
}
function strangeMateriaSourceText(){
  const nums = Object.keys(STRANGE_MATERIA_DROPS), known = nums.filter(n=> mapIsCharted(+n)), more = known.length < nums.length;
  const many = known.length > 1 || more, list = known.length > 1 ? known.slice(0, -1).join(', ') + ' and ' + known[known.length - 1] : known.join('');
  const who = [known.length ? `the boss${known.length > 1 ? 'es' : ''} of Map${known.length > 1 ? 's' : ''} ${list}` : '', more ? 'bosses beyond the charted maps' : ''].filter(Boolean).join(', and ');
  return `Strange Materia (${who} drop${many ? '' : 's'} it on the first clear)`;
}
function applyCloudForgeTiers(r){ const ed = (r.deleted || !r.data) ? {} : (r.data.edits || {}); try{ localStorage.setItem(FORGE_TIER_EDITS_KEY, JSON.stringify(ed)); }catch(e){} applyForgeTierEdits(ed); }
function forgeTier(){
  let t = 0; try{ t = +localStorage.getItem(FORGE_TIER_KEY) || 0; }catch(e){}
  if(!t){
    let hi = 0; try{ Object.keys(myCardCopies||{}).forEach(id=>{ const L = getCardLevel(id)||0; if(L > hi) hi = L; }); }catch(e){}
    t = (FORGE_TIERS.find(x=> x.cap >= Math.min(10, hi)) || FORGE_TIERS[FORGE_TIERS.length-1]).tier;
    try{ localStorage.setItem(FORGE_TIER_KEY, String(t)); }catch(e){}
  }
  return Math.max(1, Math.min(FORGE_TIERS.length, t));
}
function forgeTierInfo(t){ return FORGE_TIERS[(t || forgeTier()) - 1]; }
function canUpgradeForge(){
  const next = FORGE_TIERS[forgeTier()]; if(!next) return {ok:false, why:'max'};
  if(!adminModeEnabled && playerMapReach() < next.map) return {ok:false, why:'map', next};
  if((myCurrencies.gold||0) < next.cost.gold || (myCurrencies.dust||0) < next.cost.dust || (myCurrencies.metal||0) < (next.metal||0)) return {ok:false, why:'cost', next};
  if(!adminModeEnabled && next.strange && ownedCount('strange-materia') < next.strange) return {ok:false, why:'strange', next};
  return {ok:true, next};
}
function upgradeForge(){
  const c = canUpgradeForge(); if(!c.ok) return false;
  myCurrencies.gold -= c.next.cost.gold; myCurrencies.dust -= c.next.cost.dust; myCurrencies.metal = Math.max(0, (myCurrencies.metal||0) - (c.next.metal||0)); try{ saveCurrencies(); }catch(e){}
  if(c.next.strange && !adminModeEnabled) try{ spendCopies('strange-materia', c.next.strange); }catch(e){}
  try{ localStorage.setItem(FORGE_TIER_KEY, String(c.next.tier)); }catch(e){}
  try{ logTxn({action:'forgeUpgrade', source:'Forge', before: c.next.tier - 1, after: c.next.tier}); }catch(e){}
  fxHook('forgeTierUp', c.next);
  return c.next;
}
function canAffordLevelUp(currentLevel, defId, uid){
  if((currentLevel||0) >= playerLevelCap(defId)) return false;
  if(levelGateNeed((currentLevel||0) + 1)) return false;
  if(forgeTierFor(defId, (currentLevel||0) + 1)) return false;
  const cost = levelUpCost(currentLevel, defId, uid);
  return myCurrencies.dust>=cost.dust && myCurrencies.gold>=cost.gold && Object.entries(cost.mats||{}).every(([id, n])=> ownedCount(id) >= n);
}
function ownedDropCastles(){ try{ return new Set(JSON.parse(localStorage.getItem(CASTLES_OWNED_KEY)||'[]')); }catch(e){ return new Set(); } }
function grantDropCastle(id){ const s = ownedDropCastles(); if(s.has(id)){ addCastleDuplicate(id, 1); return 'spare'; } s.add(id); try{ localStorage.setItem(CASTLES_OWNED_KEY, JSON.stringify([...s])); }catch(e){} return 'new'; }
function mapEnderNodeOf(mapId){ const m = CONQUEST_MAPS.find(x=> x.id===mapId); return m ? (m.nodes.find(n=> n.ender) || m.nodes.find(n=> n.kind==='boss' || n.kind==='finalboss') || null) : null; }
function castleUnlocked(ch){
  if(ch && ch.drop) return ownedDropCastles().has(ch.id);
  if(!ch || !ch.unlockMap) return true;
  try{ const m = CONQUEST_MAPS.find(x=> x.id===ch.unlockMap); const b = mapEnderNodeOf(ch.unlockMap); return !!(b && (loadConquestProgress().completed||[]).includes(conquestNodeId(m.id, b.key))); }catch(e){ return false; }
}
function castleLevelMats(L){ const out = {}; if(L >= CASTLE_MAX_LEVEL){ out['ember-core'] = 1 + Math.floor((L - CASTLE_MAX_LEVEL) / 2); if(L === CASTLE_LIMIT_MAX - 1) out['dragon-scale'] = 1; } return out; }
function castleDupsOf(id){ return Math.max(0, (loadJSONKey(CASTLE_DUPS_KEY)[id])|0); }
function castleRoadCost(id){ let blossoms = 0, dust = 0, gold = 0; for(let L = 0; L < CASTLE_MAX_LEVEL; L++){ const c = castleLevelUpCost(L, id); blossoms += c.blossoms || 0; dust += c.dust; gold += c.gold; } return {blossoms, dust, gold}; }
function fuseCastleDuplicates(id){
  const n = castleDupsOf(id); if(!n) return null;
  const road = castleRoadCost(id), v = {n, blossoms: Math.round(road.blossoms/8)*n, dust: Math.round(road.dust/8)*n, gold: Math.round(road.gold/8)*n};
  const d = loadJSONKey(CASTLE_DUPS_KEY); d[id] = 0; try{ localStorage.setItem(CASTLE_DUPS_KEY, JSON.stringify(d)); }catch(e){}
  const c = castleCreditOf(id); castleCreditSave(id, {blossoms: c.blossoms + v.blossoms, dust: c.dust + v.dust, gold: c.gold + v.gold});
  return v;
}
function spareDuplicatesTotal(){ if(!copyModelOn()) return 0; let n = 0; const defs = getCardDefs(); Object.keys(myCardCopies||{}).forEach(id=>{ const d = defs[id]; if(!d || d.token) return; copyModelSync(id); n += fuseAllCountFor(id, maxCopiesForRarity(d.rarity)); }); return n; }
function fuseAllPlan(){
  const defs = getCardDefs(), per = []; let copies = 0, dust = 0, gold = 0;
  if(!copyModelOn()) return {copies, dust, gold, per};
  Object.keys(myCardCopies||{}).forEach(id=>{ const d = defs[id]; if(!d || d.token) return; copyModelSync(id);
    const n = fuseAllCountFor(id, maxCopiesForRarity(d.rarity)); if(!n) return;
    const v = duplicateValue(id), to = myCardCopies[id][bestCopyIdx(id)];
    per.push({id, n, dust: v.dust*n, gold: v.gold*n, to: copyLevel(id, to), toUid: to.uid}); copies += n; dust += v.dust*n; gold += v.gold*n; });
  per.sort((a, b)=> b.n - a.n || b.dust - a.dust);
  return {copies, dust, gold, per};
}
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
function forgeCastlesHTML(){ return forgeReinforceHTML(); }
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
function wireDeckTop(){
  { const st = document.querySelector('#deckHeroBanner [data-deck-stats]'); if(st) st.onclick = ()=>{ deckStatsOn = !deckStatsOn; refreshDeckHeroBanner(); const n = document.querySelector('#deckHeroBanner [data-deck-stats]'); if(n) n.focus({preventScroll: true}); }; }
  document.querySelectorAll('#deckHeroBanner [data-loadout]').forEach(b=> b.addEventListener('click', ()=> openLoadoutPicker(b.dataset.loadout)));
  const nm = document.querySelector('#deckHeroBanner [data-rename-deck]');
  if(nm){ nm.addEventListener('click', ()=> startDeckRename(nm, nm.dataset.renameDeck));
    nm.addEventListener('keydown', e=>{ if((e.key==='Enter' || e.key===' ') && !nm.querySelector('input')){ e.preventDefault(); startDeckRename(nm, nm.dataset.renameDeck); } }); }
}
function characterDescHTML(ch){
  const e = ch.effects||{};
  const bits = [];
  if(e.startGold) bits.push(`Start with +${e.startGold} 🪵`);
  if(e.firstUnitAtkBonus) bits.push(`1st unit played: +${e.firstUnitAtkBonus} ⚔`);
  if(e.unitHpBonus) bits.push(`Every unit played: +${e.unitHpBonus} ❤`);
  if(e.unitAtkBonus) bits.push(TX('ui.eng27-unit-atk-desc', {n: e.unitAtkBonus}));
  if(e.flyerAtkBonus) bits.push(`Flying units played: +${e.flyerAtkBonus} ⚔`);
  if(e.habitatBonus && typeof e.habitatBonus === 'object'){ const hb = e.habitatBonus; bits.push(TX('ui.c18-habitat-desc', {kin: [].concat(hb.kin || []).map(k=> _t(k)).join(' / '), a: hb.atk || 0, h: hb.hp || 0})); }
  if(e.leaderBoon){ const b = e.leaderBoon === true ? {atk:2, hp:3} : e.leaderBoon; bits.push(TX('ui.eng26-leader-boon-desc', {a: b.atk||0, h: b.hp||0})); }
  if(e.castleRegen) bits.push(TX('ui.en8-castle-regen', {n: e.castleRegen}));
  if(e.enemyWaitBonus) bits.push(`The enemy's first 3 units arrive with +${e.enemyWaitBonus} ⏳ Wait`);
  if(e.castleBolt) bits.push(`Each round a ballista bolt hits a random enemy unit for ${e.castleBolt}`);
  if(e.aimedBolt) bits.push(TX('ui.eng23-bolt-desc', {n: e.aimedBolt}));
  if(e.feed){ const f = eng23FeedCfgApp(e.feed); bits.push(TX('ui.eng23-feed-desc', {n: f.repair, a: f.attack, k: f.feeds})); }
  if(e.castleLumberEvery) bits.push(`+${Number(e.castleLumberAmount) > 0 ? Math.round(e.castleLumberAmount) : 1} 🪵 every ${e.castleLumberEvery} rounds`);
  if(e.castleThorns) bits.push(`A unit that hits this bramble takes ${e.castleThorns}`);
  if(e.herbRefinery){ const hb = Object.assign({heal:3, damage:2, lumber:1}, typeof e.herbRefinery === 'object' ? e.herbRefinery : {}); bits.push(TX('ui.eng28-herb-line', {heal: hb.heal, n: hb.damage, lumber: hb.lumber})); }
  if(e.castleSpawn){ const sp = e.castleSpawn, d = getCardDefs()[sp.defId]; bits.push(`${(sp.count||1) > 1 ? (sp.count + '× ') : ''}${d ? d.name : sp.defId} join${(sp.count||1) > 1 ? '' : 's'} you on round ${sp.first||2}${sp.every ? ' and every ' + sp.every + ' rounds after' : ''}`); }
  return bits.length ? bits.join(' · ') : 'No passive — a plain, sturdy baseline.';
}
function brambleFxKeys(e){
  const fx = (e && e.ch && e.ch.effects) || {}, out = BRAMBLE_FX.map(x=> x.key).filter(k=> k !== 'smack' && k !== 'sweep' && k !== 'none' && fx[k]);
  ((e && e.attacks) || []).forEach(a=>{ const k = a && a.pattern === 'frontRow' ? 'sweep' : 'smack'; if(!out.includes(k)) out.push(k); });
  return out.length ? out : ['none'];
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
function brambleCounts(list){
  const o = {}, fx = {}; (list || []).forEach(e=>{ (e.origins || []).forEach(k=>{ o[k] = (o[k] || 0) + 1; }); brambleFxKeys(e).forEach(k=>{ fx[k] = (fx[k] || 0) + 1; }); });
  return {origins: o, fx};
}
function brambleRaidEntries(){
  const out = [], byName = new Map();
  let defs = []; try{ defs = liveRaidDefs(); }catch(e){ defs = []; }
  defs.forEach(def=> (def.parts || []).forEach(p=>{ let br = null; try{ br = raidBrambleOf(def, p.id); }catch(e){ br = null; } if(!br) return;
    let atks = []; try{ atks = (TrenchM.trenchConfig(def, p, null) || {}).attacks || []; }catch(e){ atks = (p.trench && p.trench.attacks) || []; }
    let e = byName.get(br.name);
    if(!e){ e = {ch: {id: 'raid-bramble-' + out.length, name: br.name, icon: br.icon, art: br.art, health: 0, rarity: 'mythic', archetypes: ['Castle'], effects: {}}, origins: ['raid'], owned: false, attacks: [], parts: [], raid: def.name || ''}; byName.set(br.name, e); out.push(e); }
    e.ch.health = Math.max(e.ch.health, Number((p.fight || {}).castleHp) || 0); e.parts.push(p.name || p.id);
    atks.forEach(a=>{ if(!e.attacks.some(x=> x.pattern === a.pattern && x.every === a.every && x.dmg === a.dmg && x.name === a.name)) e.attacks.push(a); }); }));
  return out;
}
function renderBrambleGrid(){
  const grid = document.getElementById('brGrid'), cnt = document.getElementById('brCount'); if(!grid) return;
  const all = brambleCodexEntries(), shown = brambleFilterList(all, brambleFilter);
  if(cnt) cnt.textContent = TX('ui.ux2-br-count', {n: shown.length, total: all.length});
  grid.innerHTML = shown.length ? shown.map(brambleCardHTML).join('')
    : `<div class="ux2-br-empty"><p>${escapeHtml(TX('ui.ux2-br-empty'))}</p><button type="button" class="btn small" id="brClear">${escapeHtml(TX('ui.ux2-br-clear'))}</button></div>`;
  const cl = document.getElementById('brClear'); if(cl) cl.onclick = ()=>{ brambleFilter = {q:'', origin:'', fx:'', own:'', sort:''}; uiStickySave('brambles', brambleFilter); renderCodex(); };
  try{ wireCardTileFlourish(grid); }catch(e){}
}
function switchActiveDeck(id){
  const d = myDecks.find(x=>x.id===id);
  if(!d) return;
  activeDeckId = id; saveActiveDeckId();
  myDeckCounts = Object.assign({}, d.counts||{}); myDeckLooks = d.looks ? JSON.parse(JSON.stringify(d.looks)) : legacyDeckLooks(myDeckCounts);
  myCharacterId = d.characterId || 'castle';
  myLeaderId = deckLeaderIdOf(d);
  deckGlobalsLoading = true;
  try{ saveMyDeck(); saveMyCharacter(); saveMyLeader(); } finally { deckGlobalsLoading = false; }
}
function deckSlotsOwned(){
  let n = 0; try{ n = parseInt(localStorage.getItem(DECK_SLOTS_KEY) || '0', 10) || 0; }catch(e){}
  const have = (typeof myDecks !== 'undefined' && myDecks) ? myDecks.length : 1;
  if(n < Math.max(1, have)){ n = Math.max(1, have); try{ localStorage.setItem(DECK_SLOTS_KEY, String(n)); }catch(e){} }
  return n;
}
function deckSlotFree(){ return adminModeEnabled || myDecks.length < deckSlotsOwned(); }
function deckSlotAffordable(step){ const c = step && step.cost; return !!c && (myCurrencies.dust||0) >= (c.dust||0) && (myCurrencies.gold||0) >= (c.gold||0) && Object.entries(c.mats||{}).every(([id, n])=> ownedCount(id) >= n); }
function buyDeckSlot(){
  const st = nextDeckSlotStep(); if(!st) return 'full'; if(deckSlotMapGate(st)) return 'locked'; if(!deckSlotAffordable(st)) return 'cost';
  const c = st.cost; myCurrencies.dust -= (c.dust||0); myCurrencies.gold -= (c.gold||0); saveCurrencies(); Object.entries(c.mats||{}).forEach(([id, n])=> spendCopies(id, n));
  try{ localStorage.setItem(DECK_SLOTS_KEY, String(st.slot)); }catch(e){} return 'ok';
}
function wireDeckSlots(root, rerender){ (root || document).querySelectorAll('[data-deck-slot-buy]').forEach(b=> b.onclick = ()=>{ const r = buyDeckSlot();
  if(r === 'ok'){ neSlotJustOpened = Date.now(); setTimeout(()=>{ neSlotJustOpened = 0; }, 1500); showToast(TX('toast.ui4-slot-bought', {n: deckSlotsOwned()}), 'ok'); try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){} rerender && rerender(); }
  else { denyShake(b); showToast(r === 'locked' ? TX('toast.ui4-slot-locked') : TX('toast.ui4-slot-cost'), 'warn'); } }); }
function createNewDeck(){
  const n = myDecks.length + 1;
  const d = {id: genDeckId(), name: `Deck ${n}`, characterId: 'castle', leaderId: null, counts: {}};
  myDecks.push(d); saveMyDecks();
  switchActiveDeck(d.id);
  return d;
}
function renameDeck(id, name){
  const d = myDecks.find(x=>x.id===id); if(!d) return;
  d.name = (name||'').trim().slice(0,40) || d.name;
  saveMyDecks();
}
function saveHero(){ try{ localStorage.setItem(HERO_KEY, JSON.stringify(myHero)); }catch(e){} try{ soonCheckMilestones(); }catch(e){} }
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
function heroPointsSpent(h){ return h.alloc.atk*HERO_COSTS.atk + h.alloc.hp*HERO_COSTS.hp + h.alloc.speed*HERO_COSTS.speed; }
function heroPointsFree(h){ return heroPointsForLevel(heroLevelOf(h).level) - heroPointsSpent(h); }
function heroSkillOffer(h, atLevel){
  const pool = HERO_PEOPLES[h.people].skills.filter(k=> !Object.values(h.picks).includes(k) && heroSkillDef(k));
  let seed = (h.created||1) % 100000 + atLevel*7919; const rnd = ()=> (seed = (seed*16807) % 2147483647) / 2147483647;
  const a = pool.slice(); for(let i = a.length-1; i > 0; i--){ const j = Math.floor(rnd()*(i+1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, 3);
}
function heroGainXp(n, why, src){
  if(!myHero || !(n > 0)) return;
  heroXpMigrate(myHero);
  const before = heroLevelOf(myHero).level;
  myHero.xp += n; if(src === 'materia') myHero.xpM = (Number(myHero.xpM) || 0) + n; else myHero.xpB = (Number(myHero.xpB) || 0) + n; saveHero();
  const after = heroLevelOf(myHero).level;
  if(after > before){
    try{ SoundKit.heroLevel(); }catch(e){}
    heroLevelUpPending = after;
    const pts = heroPointsFree(myHero), skill = HERO_SKILL_LEVELS.some(l=> l > before && l <= after);
    setTimeout(()=> showToast(TX('toast.reached-level-deck-hero', {name: escapeHtml(myHero.name), after, v3: pts>0 ? ` ${pts} stat point${pts===1?'':'s'} to spend` : '', v4: skill ? ' · a new skill to pick' : ''}), 'ok'), 700);
  } else if(why) showToast(TX('toast.hero-xp', {n, why}), 'ok');
}
function materiaBurstVfx(kind){
  if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const btn = document.querySelector('#heroCraftBtn, [data-fmb="craft"]'); if(!btn) return;
  const r = btn.getBoundingClientRect();
  const el = document.createElement('div'); el.className = 'materia-burst mk-' + kind.id; el.setAttribute('aria-hidden', 'true');
  el.style.left = (r.left + r.width/2) + 'px'; el.style.top = (r.top - 8) + 'px';
  el.innerHTML = `<span class="mb-gem">${kind.icon}</span>` + Array.from({length:10}, (_, i)=> `<i style="--a:${i*36}deg; --d:${(i%3)*40}ms"></i>`).join('');
  document.body.appendChild(el); setTimeout(()=> el.remove(), 1400);
}
function heroHallLevelFlourish(body){
  if(!heroLevelUpPending) return; heroLevelUpPending = 0;
  if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const card = body.querySelector('.hero-card-big'); if(!card) return;
  card.classList.remove('is-levelling'); void card.offsetWidth; card.classList.add('is-levelling');
  setTimeout(()=> card.classList.remove('is-levelling'), 1500);
}
function reloadCardSockets(){ try{ const o = JSON.parse(localStorage.getItem(SOCKETS_KEY)||'{}'); myCardSockets = o && typeof o === 'object' ? o : {}; }catch(e){ myCardSockets = {}; } }
function gemFuseProblem(kind){ if(!MATERIA_KINDS.some(m=> m.id === kind)) return 'no-gem'; if((materiaStore()[kind]||0) < 2) return 'few'; if(!canAffordCost(GEM_FUSE_COST)) return 'short'; return null; }
function socketKind(k){ const m = MATERIA_KINDS.find(x=> x.id === k); if(m) return m; const p = gemParts(k);
  if(p.length > 1) return socketKind(p[0]); const b = /^(\w+)2$/.exec(k || ''), bm = b && MATERIA_KINDS.find(x=> x.id === b[1]); return bm ? {id: k, icon: bm.icon, name: bm.name, greater: true, base: bm.id} : null; }
function socketedCopies(id){ socketsNormalize(id); const a = myCardCopies[id] || []; return copyOrder(id).map(i=> a[i]).filter(c=> socketGemOfCopy(id, c)); }
function socketPay(cost){ if(!canAffordCost(cost)) return false; myCurrencies.dust = (myCurrencies.dust||0) - (cost.dust||0); myCurrencies.gold = (myCurrencies.gold||0) - (cost.gold||0); saveCurrencies(); return true; }
function socketCopyOf(id, uid){ const a = myCardCopies[id] || []; return uid ? a.find(x=> x && x.uid === uid) || null : (a[bestCopyIdx(id)] || null); }
function socketApply(id, uid, kind){
  if(socketApplyProblem(id, uid, kind)) return null;
  const d = getCardDefs()[id], c = socketCopyOf(id, uid), cost = socketCost(d, 'apply');
  if(!socketPay(cost)) return null;
  const st = materiaStore(); st[kind]--; saveMateria();
  (myCardSockets[id] = myCardSockets[id] || {})[c.uid] = gemParts(copySocketGem(id, c.uid)).concat(kind).join('+'); saveCardSockets(); invalidateCardDefs();
  return {id, uid: c.uid, kind, cost};
}
function socketRemove(id, uid){
  if(socketRemoveProblem(id, uid)) return null;
  const d = getCardDefs()[id], c = socketCopyOf(id, uid), cost = socketCost(d, 'remove'), gems = gemParts(copySocketGem(id, c.uid)), kind = gems.pop();
  if(!socketPay(cost)) return null;
  if(gems.length) myCardSockets[id][c.uid] = gems.join('+'); else delete myCardSockets[id][c.uid]; if(!Object.keys(myCardSockets[id]).length) delete myCardSockets[id]; saveCardSockets();
  if(SOCKET_REMOVE_RETURNS){ const st = materiaStore(); st[kind] = (st[kind]||0) + 1; saveMateria(); }
  invalidateCardDefs();
  return {id, uid: c.uid, kind, cost, returned: SOCKET_REMOVE_RETURNS};
}
function enchantCard(id, kind, uid){ return !!socketApply(id, uid || null, kind); }
function refineStepOpen(st){ return !!st && res3ForgeTabOpen('refine', st.map); }
function bestCopyIndex(id){
  const copies = myCardCopies[id] || []; let best = -1, rank = -1;
  copies.forEach((c, i)=>{ const r = copyRefineRank(c) + (c && c.shiny ? 0.5 : 0); if(r > rank){ rank = r; best = i; } });
  return best;
}
function canAffordCost(c){ return (myCurrencies.dust||0) >= (c.dust||0) && (myCurrencies.gold||0) >= (c.gold||0) && (myCurrencies.gems||0) >= (c.gems||0); }
function refineCard(id, idx){
  const i = idx != null && idx >= 0 ? idx : bestCopyIndex(id); if(i < 0 || !(myCardCopies[id]||[])[i]) return null;
  const c = myCardCopies[id][i], r = copyRefineRank(c), next = REFINE_LADDER[r+1];
  if(!next || !refineStepOpen(next) || !canAffordCost(next.cost)) return null;
  myCurrencies.dust -= next.cost.dust||0; myCurrencies.gold -= next.cost.gold||0; myCurrencies.gems -= next.cost.gems||0; saveCurrencies();
  c.foil = true; if(next.key === 'auto') delete c.finish; else c.finish = next.key;
  saveCardCopies();
  return next;
}
function craftMateria(){
  if((myCurrencies.dust||0) < MATERIA_DUST_COST){ showToast(TX('toast.need-magic-dust-to-craft-materia', {MATERIA_DUST_COST})); return false; }
  myCurrencies.dust -= MATERIA_DUST_COST; saveCurrencies();
  const k = MATERIA_KINDS[Math.floor(Math.random()*MATERIA_KINDS.length)];
  const st = materiaStore(); st[k.id] = (st[k.id]||0) + 1; saveMateria();
  if(myHero) heroGainXp(MATERIA_HERO_XP, `crafted ${k.icon} ${k.name} Materia`, 'materia');
  try{ SoundKit.materiaForm(); }catch(e){}
  try{ materiaBurstVfx(k); }catch(e){}
  return k;
}
function deckSignature(d){
  const defs = getCardDefs(), counts = d.counts || {};
  let n = 0, atk = 0, hp = 0, cost = 0; const arch = {};
  Object.entries(counts).forEach(([id, c])=>{
    const x = defs[id]; if(!x || !(c > 0)) return;
    n += c; atk += (x.attack||0)*c; hp += (x.health||0)*c; cost += (x.cost||0)*c;
    (x.archetypes||[]).forEach(a=>{ if(a && a!=='Misc') arch[a] = (arch[a]||0) + c; });
  });
  const archetypes = Object.entries(arch).sort((a,b)=> b[1]-a[1]).filter(([,c])=> c >= Math.max(3, n*0.15)).slice(0,3).map(([a])=> a);
  const fmt = v=> n ? (Math.round(v/n*10)/10).toFixed(1) : '–';
  return {n, archetypes, avgAtk: fmt(atk), avgHp: fmt(hp), avgCost: fmt(cost)};
}
function deckCardsStripHTML(d){
  const defs = getCardDefs(), counts = d.counts || {};
  const ids = Object.keys(counts).filter(id=> defs[id] && counts[id] > 0).sort((a,b)=> (defs[a].cost||0)-(defs[b].cost||0) || (defs[a].name||'').localeCompare(defs[b].name||''));
  if(!ids.length) return '<p class="panel-sub dm-empty">No cards yet. Edit the deck to add some.</p>';
  return `<div class="dm-cards" aria-label="Cards in this deck">${ids.map(id=> cardChipHTML(defs[id], {n: counts[id], extraClass:'dm-card'})).join('')}</div>`;
}
function deckTypeEmojisHTML(d, sig){
  const defs = getCardDefs(), counts = (d && d.counts) || {}; sig = sig || deckSignature(d);
  const icons = (sig.archetypes || []).slice(0, 2).map(a=>{ let best = null, bn = 0;
    Object.entries(counts).forEach(([id, n])=>{ const c = defs[id]; if(c && n > bn && (c.archetypes || []).includes(a) && c.icon){ best = c; bn = n; } });
    return best ? {a, icon: best.icon} : null; }).filter(Boolean);
  return icons.length ? `<div class="dmp-types" aria-hidden="true">${icons.map(x=> `<span class="dmp-type-emo" title="${escapeAttr(x.a)}">${escapeHtml(x.icon)}</span>`).join('')}</div>` : '';
}
function deckShowcaseHTML(d, opts){
  opts = opts || {};
  const defs = getCardDefs();
  const castle = CHARACTER_DEFS[d.characterId] || CHARACTER_DEFS.castle;
  const leader = d.leaderId && defs[d.leaderId];
  const sig = deckSignature(d);
  const total = deckTotal(d.counts||{});
  const castleTile = matchCastleTileHTML(castle, castle ? castle.health : 30, castle ? castle.health : 30, 'preview', '');
  const leaderTile = leader ? cardTileHTML(leader, {inPlay:true, size:'full'  }) : `<div class="ds-empty-leader">👑<small>No leader yet</small></div>`;
  return `<div class="deck-showcase ${opts.compact?'is-compact':''}">
    <div class="ds-pair">
      <figure class="ds-slot"><div class="ds-tile">${castleTile}</div><figcaption>🏰 ${escapeHtml(castle ? castle.name : 'Bramble')}</figcaption></figure>
      <figure class="ds-slot"><div class="ds-tile">${leaderTile}</div><figcaption>👑 ${leader ? escapeHtml(leader.name) : 'Leader'}</figcaption></figure>
    </div>
    <div class="ds-info">
      <div class="ds-arch">${sig.archetypes.length ? sig.archetypes.map(a=> `<span class="ds-arch-chip">${escapeHtml(a)}</span>`).join('') : '<span class="ds-arch-chip is-mixed">Mixed</span>'}</div>
      <div class="ds-stats">
        <span title="Average attack"><b>${sig.avgAtk}</b><small>⚔ avg atk</small></span>
        <span title="Average health"><b>${sig.avgHp}</b><small>❤ avg hp</small></span>
        <span title="Average cost (Lumber)"><b>${sig.avgCost}</b><small>🪵 avg cost</small></span>
      </div>
      <div class="ds-meta">${total===DECK_SIZE ? '' : `<span class="short" title="A deck needs exactly ${DECK_SIZE} cards to play">🃏 ${total}/${DECK_SIZE}</span>`}<span title="Battle rating: how strong this deck plays overall">⚔ ${mainDeckLevel(d.counts||{}, d.leaderId)}</span>${(()=>{ const t = Object.entries(d.counts||{}).reduce((a, [id, n])=>{ const c = defs[id]; if(c && n > 0){ a.atk += (c.attack||0) * n; a.hp += (c.health||0) * n; } return a; }, {atk:0, hp:0}); return `<span title="Total Attack of the cards in this deck">🗡️ ${t.atk}</span><span title="Total Health of the cards in this deck">❤️ ${t.hp}</span>`; })()}</div>
    </div>
  </div>`;
}
function enemyDeckLevel(node){
  if(!node || !node.deck) return 0;
  const defs = getCardDefs(); let road = 0;
  try{ road = roadEnemyLevel(edRealNode(node)); }catch(e){}
  const lv = id=>{ const set = node.cardLevels && node.cardLevels[id]; const b = cardBaseLevel(CARD_DEFS_BASELINE[id] || defs[id]); return set != null && set !== '' ? Number(set) : Math.max(b, road || b); };
  const n = Object.values(node.deck).reduce((a, b)=> a + (b||0), 0) || 1;
  const leaders = skirmishLeadersOf(node);
  const cap = node.levelCap || 11;
  const body = deckLevelFrom(node.deck, lv, [], cap) * (DECK_SIZE / n), lead = deckLevelFrom({}, lv, leaders, cap);
  return Math.round(body + lead);
}
function b64EncodeUnicode(str){ return btoa(unescape(encodeURIComponent(str))); }
function b64DecodeUnicode(str){ return decodeURIComponent(escape(atob(str))); }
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
function wireDeckListDrop(){
  const listEl = document.getElementById('myDeckList');
  if(!listEl) return;
  listEl.addEventListener('dragover', e=>{ e.preventDefault(); listEl.classList.add('dragover'); });
  listEl.addEventListener('dragleave', ()=> listEl.classList.remove('dragover'));
  listEl.addEventListener('drop', e=>{
    e.preventDefault(); listEl.classList.remove('dragover');
    const defId = e.dataTransfer.getData('text/plain');
    const defs = getCardDefs();
    if(!defId || !defs[defId] || defs[defId].locked) return;
    if(editionCapReached(myDeckCounts, defId, defs) || defId === myLeaderId || (myDeckCounts[defId]||0) >= ownedCopiesOf(defId)){
      denyShake(listEl);
      try{ fxHook('deckFull', listEl); }catch(e){}
      return;
    }
    { const rb = deckRankBlockFor(myDeckCounts, defId, defs, deckLeaderIds());
      if(rb){ denyShake(listEl); floatText(listEl, deckRankLimitText(rb), 'debuff'); try{ fxHook('deckFull', listEl); }catch(e){} return; } }
    myDeckCounts[defId] = (myDeckCounts[defId]||0) + 1;
    saveMyDeck();
    renderMyDeckPanels();
    try{ vis4CapTip(defId, myDeckCounts, '#myDeckList'); }catch(e){}
  });
}
function saveGauntletStreak(n){ try{ localStorage.setItem(GAUNTLET_STREAK_KEY, String(n)); }catch(e){} }
function saveGauntletBest(n){ try{ localStorage.setItem(GAUNTLET_BEST_KEY, String(n)); }catch(e){} }
function renderArenaSubTabIfOpen(){
  if(document.getElementById('playSubBody') && playSubTab==='arena' && !matchState) renderArenaSubTab(document.getElementById('playSubBody'));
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
async function replayLiveIntent(intent){
  const m = matchState;
  if(!m || m.mode!=='liveRanked' || m.liveRole!=='host' || !intent) return;
  if(activePlayerId(m) !== intent.fromSeat){ broadcastLiveState(); return; }
  m.liveReplaying = true;
  try{
    if(intent.type==='playCard') await playCardByUid(intent.uid, intent.side, intent.dropPoint, intent.onto != null ? {onto: intent.onto} : intent.parasiteOn != null ? {parasiteOn: intent.parasiteOn} : undefined);
    else if(intent.type==='discardCard') await discardCardByUid(intent.uid);
    else if(intent.type==='skipTurn') await skipTurn();
    else if(intent.type==='summonLeader') await attemptSummonLeader(intent.preferredLane);
  } finally { m.liveReplaying = false; }
  broadcastLiveState();
}
function applyLiveStateSnapshot(snapshot){
  const m = matchState;
  if(!m || m.mode!=='liveRanked' || m.liveRole!=='peer' || !snapshot) return;
  const wasOver = m.over;
  m.players = snapshot.players; m.stats = snapshot.stats || {}; m.log = snapshot.log || [];
  m.round = snapshot.round || m.round; m.active = snapshot.active || m.active;
  m.turnDone = snapshot.turnDone || m.turnDone; m.over = !!snapshot.over; m.winner = snapshot.winner || 0;
  m.deckTotals = snapshot.deckTotals || m.deckTotals;
  if(m.over && !wasOver && !m.liveFriendly) liveReportResult(m);
  lastBoardSig = {1:null, 2:null};
  renderPlay();
}
function cleanupLiveMatch(){
  if(liveMatchSub){ try{ sbClient.removeChannel(liveMatchSub); }catch(e){} liveMatchSub = null; }
}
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
function liveDisputeWatch(m){ setTimeout(()=> liveDisputeCheck(m), LIVE_DISPUTE_POLL_MS); }
function saveAsyncGhosts(list){ try{ localStorage.setItem(ASYNC_GHOSTS_KEY, JSON.stringify(list)); }catch(e){} }
function settleAsyncRunAfterMatch(m){
  if(!Ghosts) return;
  const run = loadAsyncRun() || Ghosts.newAsyncRun(Date.now());
  const won = m.winner===1;
  const stage = (m.asyncStage!=null) ? m.asyncStage : run.wins;
  if(won){
    run.wins++;
    saveAsyncGhosts(Ghosts.recordAsyncGhost(loadAsyncGhosts(), {owner: myGhostOwnerId(), name: (myProfile && myProfile.name) || 'You', avatar: loadAvatar(), deck: Object.assign({}, myDeckCounts), leaders: deckLeaderIds(), stage, at: Date.now(), source:'player'}));
    const g = econPay('ghostRun', 'gold', 12 + stage*6), d = econPay('ghostRun', 'dust', 2 + stage);
    grantCurrency('gold', g); grantCurrency('dust', d);
    m.asyncRewardEarned = {gold:g, dust:d};
  } else run.losses++;
  m.asyncRunAfter = {wins: run.wins, losses: run.losses};
  if(Ghosts.asyncRunOver(run)){
    if(run.wins >= Ghosts.ASYNC.MAX_WINS){ const bg = econPay('ghostRun', 'gold', 150), bmt = econPay('ghostRun', 'metal', 2); grantCurrency('gold', bg); grantCurrency('metal', bmt); m.asyncRewardEarned = Object.assign({gold:0, dust:0}, m.asyncRewardEarned); m.asyncRewardEarned.gold += bg; m.asyncRewardEarned.metal = bmt; }
    m.asyncRunComplete = true;
    saveAsyncRun(null);
  } else saveAsyncRun(run);
}
async function liveRefreshGhosts(mode, force){
  if(!sbClient || LiveData.available===false) return false;
  if(!force && LiveData.ghostsAt[mode] && Date.now() - LiveData.ghostsAt[mode] < LIVE_GHOST_TTL_MS) return false;
  LiveData.ghostsAt[mode] = Date.now();
  try{
    const since = new Date(Date.now() - 14*24*3600*1000).toISOString();
    const { data, error } = await sbClient.from('ghost_decks').select('owner_id, mode, stage, display_name, avatar, payload, recorded_at').eq('mode', mode).gte('recorded_at', since).order('recorded_at', {ascending:false}).limit(1500);
    if(error){ if(liveTableMissing(error)) LiveData.available = false; return false; }
    LiveData.available = true;
    LiveData.ghosts[mode] = (data||[]).map(r=> liveRowToGhost(mode, r));
    return true;
  }catch(e){ return false; }
}
function livePushGhost(mode, stage, payload){
  if(!liveCanWrite()) return;
  if(payload && payload.deck) payload = Object.assign({}, payload, {deck: publicDeck(payload.deck)});
  sbClient.from('ghost_decks').upsert({owner_id: cloudUserId, mode, stage, display_name: (myProfile && myProfile.name) || 'Player', avatar: loadAvatar(), payload, recorded_at: new Date().toISOString()}, {onConflict:'owner_id,mode,stage'})
    .then(({error})=>{ if(liveTableMissing(error)) LiveData.available = false; }, ()=>{});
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
function livePushRaidAttempt(a, onDone){
  if(!liveCanWrite()){ onDone && onDone(false); return; }
  sbClient.from('raid_week_attempts').insert({boss_id: a.bossId, cycle: a.cycle, owner_id: cloudUserId, display_name: a.name, avatar: a.avatar, deck: publicDeck(a.deck), damage: Math.max(0, Math.min(10000, a.damage|0)), won: !!a.won})
    .then(({error})=>{ if(liveTableMissing(error)) LiveData.available = false; onDone && onDone(!error); }, ()=> onDone && onDone(false));
}
function progressUnionCloud(cloud){
  let ahead = false;
  Object.keys(PROGRESS_MERGE_KEYS).forEach(k=>{ try{
    const mine = localStorage.getItem(k), theirs = cloud && typeof cloud[k] === 'string' ? cloud[k] : null;
    const m = theirs == null ? mine : PROGRESS_MERGE_KEYS[k](mine, theirs);
    if(m != null && m !== mine){ localStorage.setItem(k, m); expeditionSaveChanged(k); }
    if(m != null && m !== theirs) ahead = true; }catch(e){} });
  try{ myDiscoveredCardIds = new Set(JSON.parse(localStorage.getItem(DISCOVERED_KEY)||'[]')); }catch(e){}
  mySeenCardIds = null;
  return ahead;
}
function setDialogueSpeed(v){ try{ localStorage.setItem(DIALOGUE_SPEED_KEY, DIALOGUE_SPEEDS[v] ? v : 'medium'); }catch(e){} }
function dialogueSpeedMul(){ return DIALOGUE_SPEEDS[dialogueSpeed()] || 1; }
function dialogueWait(ms){ return new Promise(res=>{ let t = 0, left = ms; const done = tapped=>{ clearTimeout(t); if(dialogueAdvance === done) dialogueAdvance = null; res(!!tapped); };
  const step = ()=>{ const d = Math.min(250, left); t = setTimeout(()=>{ if(!dlgHeld()) left -= d; if(left > 0) step(); else done(false); }, d); }; step(); dialogueAdvance = done; }); }
function dialogueMaxLines(){ return window.innerWidth < 700 ? 1 : 2; }
function expandDialogueDock(){ if(!dialogueDockCollapsed) return; dialogueDock(); const dock = document.getElementById('dialogueDock'); if(dock && dock._setCollapsed) dock._setCollapsed(false); else dialogueDockCollapsed = false; }
function speakerPortraitHTML(sp){
  if(sp.art) return `<img class="dlg-portrait" src="${sp.art}" alt="">`;
  const d = sp.card && getCardDefs()[sp.card];
  return d && d.art ? `<img class="dlg-portrait" src="${d.art}" alt="">` : `<span class="dlg-portrait dlg-portrait-ico">${sp.icon||'💬'}</span>`;
}
function afkLineFor(who){ let h = 0; String(who||'').split('').forEach(ch=> h = (h*31 + ch.charCodeAt(0)) >>> 0); return AFK_LINES[h % AFK_LINES.length]; }
function performDialogueAct(act){
  if(!act || (typeof matchState !== 'undefined' && matchState && !matchState.over)) return;
  try{ fxHook('dialogueAct', act); }catch(e){}
  const [k, v] = String(act).split(':');
  try{
    if(k === 'tab') switchTab(v);
    else if(k === 'sub'){ playSubTab = v; switchTab('play'); }
    else if(k === 'quests'){ if(noticeBoardUnlocked()) openQuestsModal(v || undefined); else { try{ SoundKit.dullTap(); }catch(e){} showToast(TX('ui.map-locked-for-now'), 'warn'); } }
    else if(k === 'tavern') openTavern();
    else if(k === 'forge'){ codexSubTab = 'forge'; switchTab('codex'); }
    else if(k === 'codex'){ codexSubTab = v || 'browse'; switchTab('codex'); }
    else if(k === 'map'){
      const tm = CONQUEST_MAPS.find(m=> m.id === v); if(!tm) return;
      if(!isMapUnlocked(tm, loadConquestProgress()) && !adminModeEnabled){ showToast('🔒 ' + mapLockReason(tm), 'warn'); return; }
      playSubTab = 'conquest'; conquestSelectedMap = v; conquestSelectedNodeKey = null; switchTab('play'); }
    else if(k === 'spot'){ const sp = FEATURE_SPOTS.find(x=> x.key === v); if(sp && featureUnlocked(sp.key)) sp.go(); }
  }catch(e){}
}
function dialogueScript(id){
  const base = DIALOGUES[id]; if(!base) return null; const ed = dialogueEdits[id]; if(!ed) return base;
  return Object.assign({}, base, {lines: base.lines.map((l, i)=>{ const e = ed[i]; if(!e) return l; const o = Object.assign({}, l); if(e.text != null) o.text = e.text; if(e.who) o.who = e.who;
    if(e.options && Array.isArray(o.options)) o.options = o.options.map((op, k)=> e.options[k] != null ? Object.assign({}, op, {label: e.options[k]}) : op); return o; })});
}
function dlgTipPlace(on){ const d = document.getElementById('dialogueDock'); if(!d) return; d.classList.toggle('is-tip', on); if(on){ d.style.removeProperty('top'); d.style.removeProperty('bottom'); } document.body.classList.toggle('dlg-tip', on);
  if(on && !d._ro){ d._ro = new ResizeObserver(()=> document.body.style.setProperty('--dlg-tip-h', Math.ceil(d.getBoundingClientRect().bottom) + 'px')); d._ro.observe(d); } }
function setStoryScenesMode(v){ try{ localStorage.setItem(STORY_SCENES_KEY, STORY_SCENES_MODES.includes(v) ? v : 'full'); }catch(e){} }
async function storyStagePlay(script, id){
  const mode = storyScenesMode(), run = storyStageRun(script);
  if(mode === 'off' || !run.length || !window.StoryUI || !StoryUI.stage || (matchState && !matchState.over)) return 0;
  const sc = (StoryUI.scenes || {})[String(id).split('@')[0]] || {};
  const r = await StoryUI.stage(storyStageLines(mode === 'short' ? run.slice(0, 1) : run), {kind: (script.scene || sc.scene) === 'boss' ? 'boss' : 'story', mul: dialogueSpeedMul(), readMs: dialogueReadMs,
    label: TX('ui.story1stage-label'), skipLabel: TX('ui.story1stage-skip')});
  return r && r.dismissed ? -1 : r && r.shown ? run.length : 0;
}
function s1lSeen(k){ return !!loadDialogueFlags()['s1l:' + k]; }
function s1lAt(row, map){ const n = map.sub ? null : mapNumberOf(map.id), w = row[3]; return w === 'far' ? S1L_FAR.includes(n) : (Array.isArray(w) ? w : [w]).some(x=> typeof x === 'number' ? x === n : x === map.id); }
function s1lBusy(){ try{ return !!(storyWindowUp() || mapTitleHold() || window.__pl2MapReturnBusy || (matchState && !matchState.over) || (window.StoryUI && StoryUI.staging && StoryUI.staging()) || dialoguesPending.size); }catch(e){ return false; } }
function storyGuideEnder(map, node){
  try{ const e = node && mapEnderNodeOf(map.id); if(!e || e.key !== node.key || s1lRun || !loadTutorialDone()) return; if(s1lEnderDone(map) || storyTwoHere(map.id)) return;
    const fl = loadDialogueFlags(), rows = S1L.filter(r=> r[2] === 'end' && s1lAt(r, map) && !fl['s1l:' + r[0]]); if(rows.length) s1lPlay(map, rows); }catch(err){}
}
function s1lBaronScript(){ DIALOGUES.s1l_baron = {scene:'boss', lines:[{who:'thistle-baron', text:s1lTx('bp1'), mood:'shout'}, {who:'thistle-baron', text:s1lTx('bp2')}]}; return 's1l_baron'; }
function storyBaronDue(round, every){ return round >= 2 && (round + 1) % every === 0; }
function storyTwoKind(n){ return STORY2_SIZES[n] || ''; }
function storyTwoHere(mapId){ if(storyTwoDown) return ''; const m = CONQUEST_MAPS.find(x=> x.id === mapId), n = m && !m.sub ? mapNumberOf(mapId) : 0, k = loadDialogueFlags()['s2:' + n] === 'old' ? '' : storyTwoKind(n), mode = storyScenesMode(); return mode === 'full' || (mode === 'short' && k === 'big') ? k : ''; }
function storyBanterHere(mapId, node){ const m = CONQUEST_MAPS.find(x=> x.id === mapId), e = m && mapEnderNodeOf(mapId); return !!e && e.key === node.key && !storyTwoHere(mapId) && !S1L.some(r=> r[2] === 'end' && s1lAt(r, m)); }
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
function storyTwoShelf(body){ if(Object.keys(loadDialogueFlags()).some(k=> /^s2:\d/.test(k))) ensureGroup('story2').then(()=> BramblewoodStory2.shelf(body)).catch(()=>{}); }
function mapIsCharted(n){ try{ const m = mainConquestMaps()[n]; return !!(m && !m.reserved && m.nodes && m.nodes.length); }catch(e){ return false; } }
function activateSpot(spot, gifts){
  if(spot.needs && !featureUnlocked(spot.needs)) return;
  const first = !featureUnlocked(spot.key);
  if(first){ unlockFeature(spot.key); try{ if(SoundKit.unlock) SoundKit.unlock(); }catch(e){}
    if(spot.key === 'deck') setTimeout(()=>{ try{ const n = releaseHeldPacks(); if(n) fxHook('heldPacks', n); }catch(e){} }, 1200);
    pzCall('waySpot', spot, gifts); return; }
  spot.go();
}
function tutorialLessonOn(){ try{ return !!(coachOpen || tutorialLock || coachShield); }catch(e){ return false; } }
function npcDialogueActive(){ try{ if(tutorialLessonOn()) return false; for(const id of dialoguesPending){ if(!EN5_LESSON_DIALOGUE.test(String(id))) return true; } return false; }catch(e){ return false; } }
function noticeBoardUnlocked(){ try{ return featureUnlocked('quests'); }catch(e){ return true; } }
function lockedTileTap(el, label){
  if(!el) return;
  try{ SoundKit.dullTap(); }catch(e){}
  el.classList.remove('tile-dull-shake'); void el.offsetWidth; el.classList.add('tile-dull-shake'); setTimeout(()=> el.classList.remove('tile-dull-shake'), 420);
  if(label){ el.querySelectorAll('.map-lock-label').forEach(x=> x.remove()); const l = document.createElement('span'); l.className = 'map-lock-label'; l.textContent = label; l.setAttribute('role', 'status'); el.appendChild(l); setTimeout(()=> l.remove(), 1700); }
}
function areaSpriteOf(key){ return AREA_SPRITE_OF[key] || (/^coop-/.test(String(key)) ? 'dungeon' : null); }
function mapOnlyZoom(lay, from, to, ox, oy, ms, ease, hold){
  const list = lay.querySelector(':scope > .conquest-maps'), N = 18, ks = [], lk = [];
  const lo = list ? {x: list.offsetLeft, y: list.offsetTop} : null;
  for(let k = 0; k <= N; k++){ const t = k / N, sc = from + (to - from) * ease(t);
    ks.push({transform:`scale(${sc})`, transformOrigin:`${ox}px ${oy}px`, offset:t});
    if(list) lk.push({transform:`scale(${1/sc})`, transformOrigin:`${ox - lo.x}px ${oy - lo.y}px`, offset:t}); }
  const o = {duration:ms, easing:'linear', fill: hold ? 'forwards' : 'none'};
  const a = lay.animate(ks, o);
  if(list){ list.style.zIndex = '3'; if(Math.min(from, to) < 1) lay.style.overflow = 'visible'; const b = list.animate(lk, o); const done = ()=>{ list.style.zIndex = ''; lay.style.overflow = ''; };
    a.addEventListener('finish', ()=> setTimeout(()=>{ try{ b.cancel(); }catch(e){} done(); }, 0)); a.addEventListener('cancel', ()=>{ try{ b.cancel(); }catch(e){} done(); }); }
  return a;
}
function subMapIris(rect, cx, cy){
  document.querySelectorAll('.submap-iris').forEach(e=> e.remove());
  const w = document.createElement('div'); w.className = 'submap-iris'; w.setAttribute('aria-hidden', 'true');
  w.style.cssText = `left:${rect.left}px; top:${rect.top}px; width:${rect.width}px; height:${rect.height}px;`;
  w.innerHTML = `<span style="left:${cx}px; top:${cy}px;"></span>`;
  document.body.appendChild(w); return w;
}
function curioIf(c){ if(!c) return true; if(c[0] === '!') return !curioIf(c.slice(1)); const [k, v] = c.split('='); if(k === 'wins') return (loadLifetimeStats().wins || 0) >= +v; const f = loadDialogueFlags()[k]; return v === undefined ? !!f : f === v; }
function curioArt(c){ const f = loadDialogueFlags(); return c.paint && c.paint[f['cur:' + c.key]] || f['seen:' + c.dialogue] && c.then || c.key; }
function fix3QuietTip(el, icon, name, flag){ try{ if(flag) setDialogueFlag(flag, true); }catch(e){} if(el) el.classList.remove('is-new'); try{ fadeNewBang(el); }catch(e){}
  showSpeechBubble(el, `${icon || ''} ${name || ''}`.trim(), 'fix3-quiet-tip', {hold: 2.2}); }
function wandererDealPack(){ const on = getShopPacks().filter(packOnSale); return on[on.length - 1] || null; }
function wandererDealCost(p){ return {gold: Math.round((p.cost.gold||0)*(1 - WANDERER_DISCOUNT)), gems: Math.round((p.cost.gems||0)*(1 - WANDERER_DISCOUNT))}; }
function visitWanderer(el){
  const w = wanderingMerchantToday(); if(!w) return;
  const st = wandererState(), first = !st.found;
  if(first){ st.found = true; st.where = w.mapName; saveWandererState(st); try{ SoundKit.merchantBell(); }catch(e){} }
  const bang = el && el.querySelector('.map-spot-new'); if(bang) bang.remove();
  if(el) el.classList.add('is-found');
  showSpeechBubble(el, `${w.icon} ${w.line}`);
  setTimeout(()=> openWandererDeal(w), first ? 700 : 200);
}
function visitSmallCave(el){
  if(!mapTapGate(el, 2600)) return;
  pzCall('waySmallCave', el);
}
function cpuAiAutoLevel(mapId, node){
  if(!node) return 1;
  if(node.tower) return CPU_AI_MAX;
  const n = mapNumberOf(mapId); if(n == null) return 1;
  if(n >= CPU_SMARTEST_FROM_MAP) return 2;
  return n >= CPU_SMART_FROM_MAP && CPU_SMART_KINDS.has(node.kind || 'skirmish') ? 1 : 0;
}
function cpuAiLevelForNode(mapId, node){ const k = node && CPU_AI_KEYS.indexOf(node.ai); return k >= 0 ? k : cpuAiAutoLevel(mapId, node); }
function nodePatchFor(mapId, key){ const e = nodeEdits[mapId] = nodeEdits[mapId] || {}; e.patches = e.patches || {}; e._localAt = Date.now(); return e; }
function nodeCastleId(node){
  if(!node) return null; if(node.characterId) return node.characterId;
  const m = mapOfNode(node); if(!m) return null;
  if(!m.sub && m.id === 'm1') return null;
  const id = (m.sub && MAP_CASTLE[m.id]) || MAP_CASTLE[m.sub ? m.parent : m.id];
  return id && CHARACTER_DEFS[id] ? id : null;
}
function shieldRuleMult(kind){ const k = kind || 'skirmish'; return SHIELD_RULE_MULT[k] != null ? SHIELD_RULE_MULT[k] : (SHIELD_RULE_MULT[baseKind(k)] != null ? SHIELD_RULE_MULT[baseKind(k)] : 1); }
function raidDefScaled(def){ if(!def) return def; const R = (typeof RaidM !== 'undefined' && RaidM) || {}, ok = v=> v != null && v !== '' && isFinite(Number(v));
  const sh = v=> Number(v) > 0 ? brambleHp(Number(v)) : Number(v);
  return Object.assign({}, def, def.bossHpBonusMax ? {bossHpBonusMax: brambleHp(def.bossHpBonusMax)} : {},
    {shield: sh(ok(def.shield) ? def.shield : (R.RAID_SHIELD_DEFAULT != null ? R.RAID_SHIELD_DEFAULT : 50))},
    Array.isArray(def.parts) ? {parts: def.parts.map(p=> p && ok(p.shield) ? Object.assign({}, p, {shield: sh(p.shield)}) : p)} : {}); }
function armourLayersOf(node, total){
  const raw = Array.isArray(node && node.armourLayers) ? node.armourLayers.map(n=> Math.max(0, Math.round(Number(n)||0))) : null;
  if(raw && raw.length){ const out = []; for(const n of raw.slice(0, ARMOUR_LAYER_MAX)){ if(!(n > 0)) break; out.push(n); } return out; }
  return total > 0 ? [total] : [];
}
function armourLayerNow(layers, left){
  if(!layers || !layers.length) return {k:0, inLayer:left, size:Math.max(1, left)};
  let below = 0;
  for(let k = 0; k < layers.length; k++){ if(left <= below + layers[k]) return {k, inLayer: left - below, size: layers[k]}; below += layers[k]; }
  const k = layers.length - 1; return {k, inLayer: layers[k], size: layers[k]};
}
function earlyHomeBramble(node, ch){
  const m = mapOfNode(node), no = m && !m.sub ? mapNumberOf(m.id) : null; if(!ch || no == null || no > EARLY_BRAMBLE_LAST_MAP) return ch;
  const total = skirmishCastle(node).total;
  if(node.homeBrambleLead != null) return Object.assign({}, ch, {health: total + (Number(node.homeBrambleLead) || 0)});
  const h = earlyBrambleHp(ch.health, total); return h > (Number(ch.health) || 0) ? Object.assign({}, ch, {health: h}) : ch;
}
function castleLineText(node){ const sc = skirmishCastle(node); return `🏰 ${sc.hp} HP${sc.shield ? ` · 🔷 ${sc.shield} ${_t('Armour')}` : ''}`; }
function castleLineHTML(node, adminEdit){ const sc = skirmishCastle(node), L = sc.layers || [], k = L.length - 1;
  const gem = k >= 0 ? `<b class="cl-num">${L[k]}</b><i class="armour-gem" style="--g1:${ARMOUR_LAYER_COLOURS[k][0]}; --g2:${ARMOUR_LAYER_COLOURS[k][1]}" title="${escapeAttr(k > 0 ? `Armour layer ${k+1} (${sc.shield} in all)` : 'Armour')}" aria-label="Armour"></i>` : '';
  if(adminEdit) return `<button type="button" class="castle-line is-admin-edit" data-bramble-edit="1" title="Admin: edit this bramble's Health and effect" aria-label="Edit this bramble"><b class="cl-num">${sc.hp}</b><span class="cl-heart" aria-hidden="true">❤️</span>${gem}<span class="cl-pencil" aria-hidden="true">✏️</span></button>`;
  return `<span class="castle-line"><b class="cl-num">${sc.hp}</b><span class="cl-heart" title="Bramble Health" aria-label="Health">❤️</span>${gem}</span>`; }
function brambleEffectText(ch){ try{ const d = document.createElement('div'); d.innerHTML = ch ? characterDescHTML(ch) : ''; return (d.textContent || '').replace(/\s+/g, ' ').trim(); }catch(e){ return ''; } }
function prepareLeaderGrants(node){
  const g = node && (node.leaderGrant || (node.rules && node.rules.leaderGrant)); if(!g || !Object.keys(g).length) return null;
  const defs = getCardDefs(), map = {};
  skirmishLeadersOf(node).forEach(id=>{ const d = defs[id]; if(!d) return; const did = id + '~grant';
    matchDefsOverlay[did] = Object.assign({}, d, {id: did, derivedFrom: id, effects: Object.assign({}, d.effects || {}, g), granted: Object.keys(g), locked: false});
    map[id] = did; });
  return map;
}
function applySkirmishSetup(players, node){
  const sc = skirmishCastle(node);
  players[2].hq.shield = sc.shield; players[2].hq.maxShield = sc.shield; players[2].hq.shieldLayers = sc.layers;
  const defs = getCardDefs();
  const leaders = skirmishLeadersOf(node).map(id=> (matchLeaderGrantMap && matchLeaderGrantMap[id]) || id).filter(id=> defs[id]);
  if(leaders.length) players[2].reserveLeaders = leaders.slice();
  if(node && baseKind(node.kind || '') === 'elite' && node.kind !== 'dungeon') players[2].openingExtra = node.kind === 'miniboss' ? 2 : 1;
}
function skirmishTargetWinRate(mapId, node){
  const rc = roadCurveTarget(mapId, node); if(rc) return rc.t;
  const bk = baseKind(node.kind); if(bk==='elite') return .45; if(bk==='boss' || bk==='finalboss') return .35; if(bk==='raidboss') return .2;
  const map = CONQUEST_MAPS.find(m=> m.id===mapId), sk = map ? map.nodes.filter(n=> n.kind==='skirmish') : [];
  const i = Math.max(0, sk.findIndex(n=> n.key===node.key));
  return .85 - .25 * (i / Math.max(1, sk.length - 1));
}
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
function volcanoEruptionHit(r){ const n = Number(r && r.eruption); return n > 0 ? Math.min(3, n) : 2; }
function fieldKindDefsOf(...counts){ const d = getCardDefs(); return [...new Set(counts.flatMap(c=> Object.keys(c || {})))].map(id=> d[id]).filter(Boolean); }
function matchFieldKindDefs(m){ try{ return m && m.players ? fieldKindDefsOf(m.players[1] && m.players[1].deckCounts, m.players[2] && m.players[2].deckCounts) : null; }catch(e){ return null; } }
function boonCountLine(st){ return st ? TX(st.on ? 'ui.df3-on' : 'ui.df3-off', {have: st.have, total: st.total, need: st.need}) : ''; }
function boonCountOfMatch(m){ try{ return m && m.engine && m.engine.boonState ? m.engine.boonState(m.players) : null; }catch(e){ return null; } }
function boonTheme(id){ return TX('ui.pl1-boon-theme-' + id); }
function boonShortText(id){ return TX('ui.pl1-boon-' + id) + ' ' + TX('ui.pl1-boon-theirs', {theme: boonTheme(id)}); }
function boonRowWithCount(row, st){ if(!row || !st) return row; row.short = row.selfish ? boonTheme(row.selfish)     : boonCountLine(st); row.boonOn = !!st.on; return row; }
function fieldUnrevealedMap(mapId){ try{ return mapId != null && mapNumberOf(mapId) === 0; }catch(e){ return false; } }
function revealGateTip(ra){ try{ if(!ra) return '';
  if(ra.mapNum != null) return Number(ra.mapNum) > 20 ? TX('ui.rel2-gate-later') : TX('ui.reveal-gate-mapnum', {n: Number(ra.mapNum)});
  if(ra.map){ const n = mapNumberOf(ra.map); return n != null && n > 20 ? TX('ui.rel2-gate-later') : TX('ui.reveal-gate-map', {n: n != null ? n : ra.map}); } }catch(e){} return ''; }
function skirmishFieldHTML(mapId, node){
  if(!node || node.virtual) return ''; let r = null; try{ r = fightRules(mapId, node); }catch(e){ return ''; }
  let fkDefs = null; try{ fkDefs = fieldKindDefsOf(node.deck, myDeckCounts); }catch(e){}
  const rows = fieldConditionRows(r, fkDefs); rows.forEach(row=>{ if(row.selfish) boonRowWithCount(row, boonCountOf(node.deck, row.selfish)); });
  const chal = node.challenge ? `<li class="cnp-fpill is-challenge" tabindex="0" aria-expanded="false"><span>${escapeHtml(TX('ui.df3-challenge'))}</span><span class="sr-only">: ${escapeHtml(TX('ui.df3-challenge-tip'))}</span><span class="tp-tip" role="tooltip">${pillTipHTML(TX('ui.df3-challenge'), [TX('ui.df3-challenge-tip')])}</span></li>` : '';
  if(!rows.length && !chal) return '';
  return `<ul class="cnp-field cnp-field-pills" role="note" aria-label="Field">${chal}${rows.map(row=>{ const hid = fieldRowHidden(row.key), st = hid ? 'unknown' : fieldRowState(row.key);
    const tip = hid ? TX('ui.uxh-field-q')   : (row.tip ? row.tip + ' ' : '') + (row.text || '');
    return `<li class="cnp-fpill ${hid ? 'is-unknown' : ''} ${st === 'new' ? 'is-new' : ''}${row.selfish ? ' is-selfish' : ''}" tabindex="0" aria-expanded="false"><span>${row.icon} ${escapeHtml(row.name)}</span>${hid ? '<b class="fcr-q" aria-hidden="true">?</b>' : ''}${res3FieldNewHTML(row.key)}<span class="sr-only">: ${escapeHtml(tip)}</span><span class="tp-tip" role="tooltip">${pillTipHTML(row.name, [tip])}</span></li>`; }).join('')}</ul>`;
}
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
function refPreparedSight(mapId, node, no, deck){
  let r = null; try{ r = fightRules(mapId, node); }catch(e){} if(!r || r.dark !== 'absolute') return null;
  const defs = referenceBaseDefs(), first = id=> { const f = cardFirstMapList(defs[id]); return f ? f.n : Infinity; };
  const add = REF_PREPARED_SIGHT.cards.filter(id=> defs[id] && !deck[id] && first(id) <= no).slice(0, REF_PREPARED_SIGHT.max); if(!add.length) return null;
  const out = Object.assign({}, deck), score = id=> skirmishCardScore(defs[id] || {});
  add.forEach(id=>{ const low = Object.keys(out).filter(x=> !add.includes(x)).sort((a, b)=> score(a) - score(b) || (a < b ? -1 : 1))[0]; if(!low) return; if(!--out[low]) delete out[low]; out[id] = 1; });
  return {deck: out, add};
}
function referencePlayerDeck(deck, level, base, overlay){ return refPartsDeck(levelMixDeck(deck, level), base, overlay); }
function playReferenceGame(ctx, g, maxMs){
  const engine = makeSimEngine(ctx.defs, seededRng(ctx.seed0 + g * 37), {recordEvents:false, battleMode: ctx.mode, rules: ctx.rules, aiAim:true, aiLevel: ctx.cpu});
  const sideOf = id=> id===1?'A':'B', stats = {};
  const P = {1: engine.newPlayer(1, ctx.mine, ctx.myCastle), 2: engine.newPlayer(2, ctx.enemyDeck, ctx.sc.character)};
  P[1].loopCards = [];
  P[2].loopCards = []; Object.assign(P[2].hq, ctx.setup.hq); if(ctx.setup.hq.shieldLayers) P[2].hq.shieldLayers = ctx.setup.hq.shieldLayers.slice(); if(ctx.setup.reserveLeaders) P[2].reserveLeaders = ctx.setup.reserveLeaders.slice();
  if(ctx.setup.openingExtra) P[2].openingExtra = ctx.setup.openingExtra;
  if(ctx.ref && ctx.ref.leader) dealPlayerLeader(P[1], ctx.ref.leader, ctx.defs);
  if(ctx.node.floor > 1 && !ctx.node.tower) P[2].perks = Object.assign({}, P[2].perks || {}, {floorPct: (ctx.node.floor - 1) * ENDLESS_FLOOR_CURVE.floorPct});
  engine.draw(P[1], 3, 'A', stats, null); engine.draw(P[2], 3, 'B', stats, null);
  const t0 = maxMs ? Date.now() : 0; let r = 1, over = false, lastSig = null, stalled = 0, timedOut = false;
  for(; r <= DRAW_ROUND_CAP && !over; r++){
    engine.setSuddenDeath(r >= SUDDEN_DEATH_ROUND, r >= SUDDEN_DEATH_CASTLE_ROUND ? 2 : 1);
    [1,2].forEach(p=>{ P[p].playedThisTurn = false; P[p].discardUsedThisTurn = false; });
    if(r > 1) engine.roundStart(P, r, sideOf, stats, null);
    engine.setAiLevel(1); engine.aiTakeTurn(P, sideOf, 1, stats, null); engine.setAiLevel(ctx.cpu); engine.aiTakeTurn(P, sideOf, 2, stats, null);
    over = engine.resolveCombat(P, sideOf, stats, null, r % 2 === 0 ? 1 : 2); if(over) break;
    const sig = boardSignature(P); stalled = (sig === lastSig && noActionsLeft(P)) ? stalled + 1 : 0; lastSig = sig; if(stalled >= 2 && r >= STALL_DRAW_FROM_ROUND) break;
    if(maxMs && Date.now() - t0 > maxMs){ timedOut = true; break; }
    engine.draw(P[1], 1, 'A', stats, null); engine.draw(P[2], 1, 'B', stats, null);
  }
  const a = P[1].hq.hp <= 0, b = P[2].hq.hp <= 0;
  return {win: !!(over && b && !a), loss: !!(over && a && !b), rounds: r, hpLeft: Math.max(0, P[1].hq.hp) / P[1].hq.maxHp, timedOut};
}
function refSetIds(){ const sets = REF_DECK_SETS || {}, multi = Object.keys(sets).filter(id=> sets[id].perMap), one = Object.keys(sets).filter(id=> !sets[id].perMap);
  return [].concat(...multi.map(id=> [id].concat(Array.from({length: sets[id].n || 0}, (_, i)=> id + '-' + (i + 1))))).concat(['map'], one); }
function refMultiOf(setId){ const sets = REF_DECK_SETS || {}; if(sets[setId] && sets[setId].perMap) return {set: sets[setId], id: setId, pick: null};
  const m = /^(.+)-(\d+)$/.exec(String(setId || '')); if(m && sets[m[1]] && sets[m[1]].perMap && +m[2] >= 1 && +m[2] <= (sets[m[1]].n || 0)) return {set: sets[m[1]], id: m[1], pick: +m[2]}; return null; }
function refMultiMapNo(mapId, node, r){ const m = mapOfNode(node) || CONQUEST_MAPS.find(x=> x.id === mapId) || null; if(m && m.sub && !m.tower){ const u = mapUnlockNumberOf(m.id); if(u != null) return u; } return r.mapNo; }
function refDeckName(name){ if(!name || !name.lead) return '';
  let lead = name.lead; try{ const d = getCardDefs()[name.lead]; if(d && d.name) lead = d.name; }catch(e){}
  const word = typeof TX === 'function' ? TX('ui.bal13-tactic-' + name.tactic) : name.tactic, roman = ['', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII', ' IX', ' X'][(name.n || 1) - 1] || '';
  return (typeof TX === 'function' ? TX('ui.bal13-deck-name', {lead, tactic: word}) : lead + ' ' + word) + roman; }
function refSetCopyLevels(set, mapNo, base){
  base = base || referenceBaseDefs();
  const copies = []; Object.keys(set.counts || {}).forEach(id=>{ for(let i = 0; i < (set.counts[id] | 0); i++) copies.push({id, bump: 0}); });
  const sc = set.schedule || {}, from = sc.fromMap != null ? sc.fromMap : 1, per = sc.perMap != null ? sc.perMap : 5, n = Math.max(0, Math.floor(Number(mapNo) || 0));
  const capOf = id=>{ const b = base[id]; if(!b) return 0; return Math.max(0, (isBaseLevelCapped(b) ? BASE_CARD_LEVEL_CAP : cardMaxLevel(b)) - cardBaseLevel(b)); };
  for(let m = from; m <= n; m++){
    const rnd = seededRng(hashStr(String(sc.seed || set.id) + ':map' + m)), open = copies.map((c, i)=> i).filter(i=> copies[i].bump < capOf(copies[i].id));
    let k = 0; for(; k < per && open.length; k++){ const j = Math.floor(rnd() * open.length); copies[open[j]].bump++; open.splice(j, 1); }
    for(; k < per; k++){ const room = copies.map((c, i)=> i).filter(i=> copies[i].bump < capOf(copies[i].id)); if(!room.length) break; copies[room[Math.floor(rnd() * room.length)]].bump++; }
  }
  return copies;
}
function skirmishCurveErrText(e){
  if(e && e.unknownCards) return `Couldn't check this fight: its deck names cards the game doesn't know (${e.unknownCards.join(', ')}). A real fight here would fail too.`;
  return `Couldn't check this fight: ${(e && e.message) || e}.`;
}
function applyArtReview(card, rejected, reason, at){
  if(!card) return card;
  if(rejected) card.artReview = {status:'rejected', reason: String(reason || '').trim().slice(0, 300), at: at || new Date().toISOString(), art: artSig(card.art)};
  else delete card.artReview;
  return card;
}
function artReviewDetailHTML(d){
  const r = artReviewOf(d);
  return `<div class="cd-where ed-art-review"><span class="cd-where-k">${escapeHtml(TX('ui.ed-art-review'))}</span>${r ? `<span class="ed-art-reason">🚫 ${escapeHtml(TX('ui.ed-art-rejected'))}: ${escapeHtml(r.reason || '-')}</span>` : ''}
    <button type="button" class="btn small ghost" id="edArtReject">🚫 ${escapeHtml(r ? TX('ui.ed-art-change') : TX('ui.ed-art-reject-btn'))}</button>${r ? `<button type="button" class="btn small ghost" id="edArtClear">${escapeHtml(TX('ui.ed-art-clear-btn'))}</button>` : ''}</div>`;
}
function wireArtReviewDetail(defId, reopen){
  const rj = document.getElementById('edArtReject'), cl = document.getElementById('edArtClear');
  if(rj) rj.addEventListener('click', async ()=>{ const cur = artReviewOf(getCardDefs()[defId]);
    const reason = await bwTextDialog({title: TX('ui.ed-art-rejected'), body: TX('ui.ed-art-reason-body'), value: cur ? cur.reason : '', placeholder: TX('ui.ed-art-reason-ph'), okLabel: TX('ui.ed-art-reject-btn')});
    if(reason == null) return; await saveArtReview(defId, true, reason); if(reopen) reopen(); });
  if(cl) cl.addEventListener('click', async ()=>{ await saveArtReview(defId, false); if(reopen) reopen(); });
}
function adminArtRejectedGridHTML(){
  const defs = getCardDefs(), ids = artRejectedIds(); if(!ids.length) return `<p class="panel-sub">${escapeHtml(TX('ui.ed-art-filter-none'))}</p>`;
  return `<div class="grid-view admin-manage-grid">${ids.map(id=> `<div class="ed-art-wrap">${cardTileHTML(defs[id], {extraClass:'admin-manage-tile'})}<small class="ed-art-why">🚫 ${escapeHtml(artReviewOf(defs[id]).reason || '-')}</small></div>`).join('')}</div>`;
}
function matchResultPending(m){ return !!(m && m.resultDecided && !matchRewardSettled(m) && !(m.resultDecidedAt && Date.now() - m.resultDecidedAt > 15000)); }
function persistMapPools(){ try{ localStorage.setItem(MAP_POOLS_KEY, JSON.stringify(mapPoolEdits)); }catch(e){} }
function mpChanged(kind){ if(kind !== 'status') packIndexReset();   mpListeners.forEach(fn=>{ try{ fn(kind); }catch(e){} }); }
function mpSubsOf(top){ return CONQUEST_MAPS.filter(m=> m.sub && m.parent === top && !m.reserved); }
function pl2QueueMapMoment(mapId, key, rank){ if(!mapId || !key) return; const l = pl2LoadMoments().filter(x=> !(x.map === mapId && x.key === key)); l.push({map: mapId, key, rank: rank || null, at: Date.now()}); pl2SaveMoments(l); }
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
function dopaItemGot(ids, delay){
  const level = dopaFxLevel(), items = ids.filter(id=> ITEM_DEFS[id]).map(id=> ({icon: ITEM_DEFS[id].icon, name: ITEM_DEFS[id].name, color: ITEM_TINT[id]}));
  const tap = dopaTap && performance.now() - dopaTap.t < 4000 ? {x: dopaTap.x, y: dopaTap.y} : null;
  setTimeout(()=>{ if(level === 'none'){ try{ showToast(TX('toast.field-kit', {v1: items.map(it=> it.icon + ' ' + it.name).join(', ')}), 'ok'); }catch(e){} return; }
    if(dopaItems){ dopaItems.push(...items); return; }
    dopaItems = items.slice();
    if(!dopaQueue('item', ()=>{ const list = dopaItems; dopaItems = null; return FX.V.itemGet(list, {at: tap, level}); })) dopaItems = null; }, delay);
}
function dopa2On(fn){ return dopaFxLevel() !== 'none' && !!(window.FX && FX.V && typeof FX.V[fn] === 'function'); }
function dopa2AchvStamp(ids, rush, done){
  if(!dopa2On('achvStamp')) return false;
  const level = dopaFxLevel(), sr = ids.map(id=> (ACHIEVEMENT_DEFS.find(d=> d.id === id) || {}).title || id).join(', ');
  return dopaQueue('claim', ()=>{ const rows = ids.map(id=>{ const t = document.querySelector(`.achv-tile[data-achv-tile="${CSS.escape(id)}"]`), d = ACHIEVEMENT_DEFS.find(a=> a.id === id);
      return t && d ? {el: t.querySelector('.achv-medal'), tile: t, icon: d.icon, tier: d.tier || 1} : null; }).filter(Boolean);
    return FX.V.achvStamp(rows, {level, sr, onImpact: rush, onDone: done}); });
}
function dopa2NoticeSeal(kind, id, r, res){
  if(!res || !dopa2On('sealCrack')) return false;
  const x = kind === 'daily' ? (loadQuestState().dailyList || []).find(n=> n.id === id) : null, rank = x && QUEST_SHOWN_RANKS.has(x.rank) ? x.rank : null;
  const level = dopaFxLevel(), icon = x ? (QUEST_ICON[x.counter] || '📜') : '📜';
  return dopaQueue('claim', ()=>{ const n = document.querySelector(`#authGateOverlay [data-qid="${CSS.escape((kind === 'daily' ? 'd:' : 'w:') + id)}"]`), nr = n && n.getBoundingClientRect();
    const on = nr && nr.width && nr.bottom > 0 && nr.top < innerHeight, at = on ? nr : r;
    return FX.V.sealCrack(at, {level, rank, icon, paper: on ? n : null, sr: res.title, onImpact: ()=> questRewardFlight(at, res)}); });
}
function questsDoneNow(){ try{ const q = loadQuestState(), out = new Set();
  q.dailyList.forEach(x=>{ if(!q.claimedDaily.includes(x.id) && dailyNoticeProgress(q, x) >= x.goal) out.add('d:' + x.id); });
  visibleQuestTiers('weekly', q).forEach(t=> t.quests.forEach(x=>{ if(!q.claimedWeekly.includes(x.id) && (q.weekly[x.counter]||0) >= x.goal) out.add('w:' + x.id); }));
  return out; }catch(e){ return new Set(); } }
function questDoneDrop(n){
  if(!(n > 0)) return;
  questDonePending += n; clearTimeout(questDoneTimer);
  const go = ()=>{ const k = questDonePending; questDonePending = 0; try{ const F = window.FX && window.FX.F; if(!F || !F.errandOffer || reducedMotion() || fxLevel() === 'none') return;
    const b = (currentTab === 'home' && document.getElementById('homeChipClaim')) || document.querySelector('.topbar-wrap'), on = b && b.offsetParent;
    F.errandOffer(on ? b : null, {text: k > 1 ? `${k} quests done!` : 'Quest done!'}); try{ SoundKit.pageTurn && SoundKit.pageTurn(); }catch(e){} }catch(e){} };
  questDoneTimer = setTimeout(go, (typeof matchState !== 'undefined' && matchState) ? 2200 : 300);
}
function errandProgressSnapshot(counter){ const out = {}; try{ if(!errandsOpen()) return out; loadErrands().active.forEach(x=>{ if(x.counter === counter) out[x.id] = errandProgress(x); }); }catch(e){} return out; }
function noteErrandProgress(before, counter){
  try{ if(!errandsOpen()) return; let any = false;
    loadErrands().active.forEach(x=>{ if(x.counter !== counter || !(x.id in before)) return; const v = errandProgress(x); if(v <= before[x.id]) return;
      const t = ERRAND_TEMPLATES.find(z=> z.id === x.tid) || {};
      errandToastPending[x.id] = {title: t.title || x.label, v, g: x.goal}; any = true; });
    if(!any) return;
    clearTimeout(errandToastTimer);
    errandToastTimer = setTimeout(flushErrandToasts, (typeof matchState !== 'undefined' && matchState) ? 1800 : 350);
  }catch(e){}
}
function kitDropChance(energy){ return Math.max(0, Math.min(1, Math.round(KIT_DROP_PER_ENERGY * (Number(energy) || 0) * 10000) / 10000)); }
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
function nextNoticeMs(){ const n = new Date(), h = n.getHours(); const nh = DAILY_QUEST_SLOTS.find(x=> x > h); if(nh == null) return null; const t = new Date(n.getFullYear(), n.getMonth(), n.getDate(), nh); return t - n; }
function rewardRushTally(){
  if(_rrTally && _rrTally.isConnected) return _rrTally;
  _rrTally = document.createElement('div'); _rrTally.className = 'rr-tally'; _rrTally.setAttribute('aria-hidden', 'true');
  document.body.appendChild(_rrTally); requestAnimationFrame(()=> _rrTally && _rrTally.classList.add('is-in'));
  return _rrTally;
}
function rewardRushRow(kind, glyph, startVal){
  const t = rewardRushTally(); let row = t.querySelector(`[data-rr="${kind}"]`);
  if(!row){ row = document.createElement('div'); row.className = 'rr-row'; row.dataset.rr = kind; row.innerHTML = `<i>${glyph}</i><b>${fmtRushNum(startVal)}</b><small></small>`; row._val = startVal; row._gain = 0; t.appendChild(row); }
  return row;
}
function fmtRushNum(n){ return Math.round(n).toLocaleString(); }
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
function questRewardFlight(fromRect, res){
  if(!res) return;
  const items = Object.entries(res.reward||{}).map(([k, v])=> ({glyph: (CURRENCY_META[k]||{}).glyph || '🎁', text: `+${v}`, label: (CURRENCY_META[k]||{label:k}).label}));
  if(res.xp) items.push({glyph:'⭐', text:`+${res.xp}`, label:'XP'});
  const live = document.createElement('div'); live.className = 'sr-only'; live.setAttribute('role', 'status'); live.textContent = `${res.title} ${items.map(i=> i.text + ' ' + i.label).join(', ')}`; document.body.appendChild(live); setTimeout(()=> live.remove(), 4000);
  try{ SoundKit.rewardClaim(); }catch(e){}
  const cx = fromRect.left + fromRect.width/2, cy = fromRect.top + fromRect.height/2;
  try{ if(window.starFallVfx){ const o = document.createElement('div'); o.style.cssText = `position:fixed; left:${fromRect.left}px; top:${fromRect.top}px; width:${fromRect.width}px; height:${fromRect.height}px; pointer-events:none`; document.body.appendChild(o); starFallVfx.celebrate(o, 5); setTimeout(()=> o.remove(), 2500); } }catch(e){}
  const rib = document.createElement('div'); rib.className = 'qf-ribbon'; rib.textContent = '🏆 ' + res.title; rib.style.left = cx + 'px'; rib.style.top = (cy - 30) + 'px'; document.body.appendChild(rib);
  setTimeout(()=> rib.remove(), 1900);
  rewardRush(fromRect, res.reward || {}, {xp: res.xp});
}
function errandsOpen(){ return featureUnlocked('questboard') || (typeof adminModeEnabled !== 'undefined' && adminModeEnabled); }
function errandReward(t){ const k = ERRAND_PAY_MULT; return {dust: econScale('errands', 'dust', Math.round(MU(t.mu) * k)), gold: econScale('errands', 'gold', Math.round(MATERIA_UNIT.gold * t.mu * k))}; }
function errandProgress(x){ const st = loadLifetimeStats(); return Math.max(0, Math.min(x.goal, (st[x.counter]||0) - (x.base||0))); }
function pickErrandTemplate(e){ const busy = new Set(e.active.map(x=> x.tid).concat(e.offers.map(x=> x.tid))); const pool = ERRAND_TEMPLATES.filter(t=> !busy.has(t.id)); return pool.length ? pool[Math.floor(Math.random()*pool.length)] : null; }
function abandonErrand(id){ const e = loadErrands(); e.active = e.active.filter(x=> x.id !== id); saveErrands(e); }
function errandScript(t){
  DIALOGUES['errand:' + t.id] = {lines:[
    {who:t.who, text:t.ask, options:[{label:'I’ll do it.', goto:'yes'}, {label:'Not now.', goto:'no'}], silent:'no'},
    {label:'yes', who:t.who, text:'Thank you! I’ll pin it on the Notices so you don’t forget.', goto:'__end'},
    {label:'no', who:t.who, text:'I’ll leave a note on the Quest Board, in case you change your mind.'},
  ]};
}
function questSeenSet(){ try{ const a = JSON.parse(localStorage.getItem(QUEST_SEEN_KEY) || '[]'); return new Set(Array.isArray(a) ? a : []); }catch(e){ return new Set(); } }
function questsModalHTML(){
  const q = loadQuestState(), st = loadLifetimeStats();
  const resetIn = (ms)=>{ const h = Math.floor(ms/3600000), d = Math.floor(h/24); return d ? `${d}d ${h%24}h` : `${h}h ${Math.floor((ms%3600000)/60000)}m`; };
  const now = new Date(), nextMon = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (7 - ((now.getDay()+6)%7)));
  const rewardChips = r=> Object.entries(r).map(([k,v])=> `<span class="qn-rw" title="${escapeAttr((CURRENCY_META[k]||{label:k}).label)}">${(CURRENCY_META[k]||{}).glyph||''} ${v}</span>`).join('');
  let noteN = 0; const seenQ = questSeenSet();
  const dailyBoard = ()=>{
    const nx = nextNoticeMs();
    const notes = q.dailyList.slice().sort((a,b)=> a.slot - b.slot).map(x=>{
      const v = dailyNoticeProgress(q, x), done = v >= x.goal, got = q.claimedDaily.includes(x.id), rot = ((noteN++ * 37) % 5) - 2;
      const rw = QUEST_RANK_REWARD[x.rank] || QUEST_RANK_REWARD.C, shown = QUEST_SHOWN_RANKS.has(x.rank);
      const canSwap = !q.swapUsed && !done && !got;
      return `<div class="qn-note ${got?'is-claimed':done?'is-ready':''} ${shown ? 'rank-' + x.rank : ''}" style="--rot:${rot*0.7}deg" data-qid="${escapeAttr('d:' + x.id)}" ${done && !got ? `data-claim-kind="daily" data-claim-id="${x.id}" role="button" tabindex="0" aria-label="Claim reward"` : ''}>
        <span class="qn-pin" aria-hidden="true"></span>${got ? '' : questNewTag('d:' + x.id, seenQ)}
        ${shown ? `<span class="qn-rank qn-rank-${x.rank}" title="${escapeAttr(TX('ui.rw-rare-notice'))}">${x.rank}</span>` : ''}
        <div class="qn-ico" aria-hidden="true">${QUEST_ICON[x.counter] || '📜'}</div>
        <div class="qn-label">${escapeHtml(x.label)}</div>
        <div class="qn-prog"><span class="qn-bar"><span style="width:${Math.round(v/x.goal*100)}%"></span></span><b>${v}/${x.goal}</b></div>
        <div class="qn-note-rw">${rewardChips(Object.fromEntries(Object.entries(rw).filter(([k])=> k !== 'xp')))}<span class="qn-rw" title="Experience">⭐ ${rw.xp}</span></div>
        <div class="qn-foot">${got ? '<span class="qn-stamp" aria-label="Claimed">Claimed</span>' : done ? '<span class="qn-claimhint" aria-hidden="true">🎁 Claim</span>' : ''}
          ${canSwap ? `<button type="button" class="qn-swap" data-swap-id="${x.id}" title="Swap this notice for another, free once a day">🔄 Swap</button>` : ''}</div>
      </div>`; }).join('');
    return `<section class="qn-board qn-daily">
      <div class="qn-sign"><b>Daily</b><span>${nx != null ? `next notice in ${resetIn(nx)}` : `new notices in ${resetIn(msUntilLocalMidnight())}`}${q.swapUsed ? ' · swap used' : ' · 1 free swap'}</span></div>
      <div class="qn-notes">${notes}</div>
    </section>`;
  };
  const section = (kind, title, ms)=>{
    const counts = q[kind], claimed = kind==='daily' ? q.claimedDaily : q.claimedWeekly;
    const tiers = visibleQuestTiers(kind, q);
    const hidden = QUEST_TIERS[kind].length - tiers.length;
    return `<section class="qn-board qn-${kind}">
      <div class="qn-sign"><b>${title}</b><span>resets in ${resetIn(ms)}</span></div>
      ${tiers.map((t,ti)=> `<div class="qn-tier"><div class="qn-tier-k">Tier ${ti+1}</div>
        <div class="qn-notes">${t.quests.map(x=>{ const v = Math.min(x.goal, counts[x.counter]||0), done = v>=x.goal, got = claimed.includes(x.id); const rot = ((noteN++ * 37) % 5) - 2;
          return `<div class="qn-note ${got?'is-claimed':done?'is-ready':''}" style="--rot:${rot*0.7}deg" data-qid="${escapeAttr('w:' + x.id)}" ${done && !got ? `data-claim-kind="${kind}" data-claim-id="${x.id}" role="button" tabindex="0" aria-label="Claim reward"` : ''}>
            <span class="qn-pin" aria-hidden="true"></span>${got ? '' : questNewTag('w:' + x.id, seenQ)}
            <div class="qn-ico" aria-hidden="true">${QUEST_ICON[x.counter] || '📜'}</div>
            <div class="qn-label">${escapeHtml(x.label)}</div>
            <div class="qn-prog"><span class="qn-bar"><span style="width:${Math.round(v/x.goal*100)}%"></span></span><b>${v}/${x.goal}</b></div>
            <div class="qn-note-rw">${rewardChips(t.reward)}${kind === 'weekly' ? `<span class="qn-rw-each" title="${escapeAttr(TX('ui.econ3-each-tip'))}">${escapeHtml(TX('ui.econ3-each'))}</span>` : ''  }</div>
            ${got ? '<span class="qn-stamp" aria-label="Claimed">Claimed</span>' : done ? '<span class="qn-claimhint" aria-hidden="true">🎁 Claim</span>' : ''}
          </div>`; }).join('')}</div>
      </div>`).join('')}
      ${hidden>0 ? `<div class="qn-more">🔒 ${hidden} more tier${hidden===1?'':'s'} pinned underneath, revealed when this one is done</div>` : ''}
    </section>`;
  };
  return questsModalShellHTML(dailyBoard, section, nextMon, now);
}
function medalsGridHTML(){
  const st = loadLifetimeStats();
  return STAT_MEDALS.map(m=>{ const v = st[m.counter]||0, t = medalTier(m.counter, v), next = m.steps[t+1];
    const pct = next!=null ? Math.round(Math.min(1, v/next)*100) : 100;
    return `<div class="qn-medal tier-${t}" title="${next!=null ? `Next: ${MEDAL_NAMES[t+1]} at ${next.toLocaleString()}` : 'Top medal reached'}">
      <span class="qn-medallion" style="--p:${pct}"><span>${t>=0 ? MEDAL_ICONS[t] : m.icon}</span></span>
      <span class="qn-medal-l">${escapeHtml(m.label)}</span><span class="qn-medal-v">${v.toLocaleString()}${next!=null ? `<small> / ${next.toLocaleString()}</small>` : ''}</span></div>`; }).join('');
}
function noticeQuestListHTML(q){
  const rows = [], bar = (v, g)=> `<span class="qn-bar"><span style="width:${Math.round(Math.min(1, v / Math.max(1, g))*100)}%"></span></span>`;
  q.dailyList.slice().sort((a, b)=> a.slot - b.slot).forEach(x=>{ if(q.claimedDaily.includes(x.id)) return; const v = dailyNoticeProgress(q, x); rows.push({k:'Daily', ico: QUEST_ICON[x.counter] || '📜', label:x.label, v, g:x.goal, go:'.qn-daily'}); });
  visibleQuestTiers('weekly', q).forEach(t=> t.quests.forEach(x=>{ if(q.claimedWeekly.includes(x.id)) return; rows.push({k:'Weekly', ico: QUEST_ICON[x.counter] || '📜', label:x.label, v:Math.min(x.goal, q.weekly[x.counter]||0), g:x.goal, go:'.qn-weekly'}); }));
  try{ if(journeysOpen() && !JOURNEYS_HIDDEN){ const st = loadJourneys(); Object.keys(SUBFACTION_JOURNEYS).forEach(k=>{ const j = SUBFACTION_JOURNEYS[k], n = st[k]|0, next = j.steps[n]; if(next) rows.push({k:'Journey', ico:j.icon, label:`${j.name}: ${next[2]}`, v:n, g:j.steps.length, go:'.qn-journeys', journey:true}); }); } }catch(e){}
  if(!rows.length) return `<section class="qn-quests"><div class="qn-sign"><b>Your dailies</b><span>all done for now</span></div></section>`;
  return `<section class="qn-quests"><div class="qn-sign"><b>Your dailies</b><span>${rows.length} going</span></div>
    <ul class="qn-qlist">${rows.map(r=>{ const done = !r.journey && r.v >= r.g; return `<li><button type="button" class="qn-qrow ${done ? 'is-done' : ''}" data-qn-go="${r.go}"><span class="qn-qk">${r.k}</span><span class="qn-qico" aria-hidden="true">${r.ico}</span><span class="qn-ql">${escapeHtml(r.label)}</span><span class="qn-prog">${bar(r.v, r.g)}<b>${done ? 'Claim!' : `${r.v}/${r.g}`}</b></span></button></li>`; }).join('')}</ul></section>`;
}
function questsModalShellHTML(dailyBoard, section, nextMon, now){
  const q = loadQuestState(), erOpen = errandsOpen();
  const stShown = scaleTrailTabShown();
  if(noticesSubTab === 'scales' && !stShown) noticesSubTab = 'notices';
  const onSt = noticesSubTab === 'scales';
  if(noticesSubTab === 'errands' && !erOpen) noticesSubTab = 'notices';
  const onErr = noticesSubTab === 'errands';
  let erBadge = '';
  if(erOpen){ try{ const e = loadErrands(), ready = claimableErrandCount(), n = e.active.length + e.offers.length;
    erBadge = ready ? `<span class="qn-tab-n is-ready" title="${ready} ready to claim">${ready}</span>` : n ? `<span class="qn-tab-n">${n}</span>` : ''; }catch(e){} }
  const tabs = `<div class="qn-tabs" role="tablist" aria-label="Notices">
      <button type="button" role="tab" class="qn-tab ${onErr || onSt ? '' : 'is-on'}" data-qn-tab="notices" aria-selected="${!onErr && !onSt}">📅 Dailies</button>
      ${erOpen ? `<button type="button" role="tab" class="qn-tab ${onErr ? 'is-on' : ''}" data-qn-tab="errands" aria-selected="${onErr}">📜 Quests${erBadge}</button>` : ''}
      ${stShown ? `<button type="button" role="tab" class="qn-tab ${onSt ? 'is-on' : ''}" data-qn-tab="scales" aria-selected="${onSt}" aria-label="Scale Trail">🐉 <span class="st-tab-long">Scale </span>Trail${scaleTrailTabBadge()}</button>` : ''}
    </div>`;
  const body = onSt ? scaleTrailJournalHTML() : onErr
    ? `<div class="qn-cork er-cork">${errandsBoardHTML()}</div>`
    : `${''  }
       <div class="qn-cork">
         ${dailyBoard()}
         ${section('weekly', 'Weekly', nextMon - now)}
         ${journeysHTML()}
       </div>`;
  return `<div class="modal quests-modal qn-modal" role="dialog" aria-labelledby="qsTitle">
    <div class="modal-head-row qn-head"><h2 id="qsTitle">📌 Notices</h2><button class="modal-close-btn" id="qsClose" aria-label="Close">✕</button></div>
    ${tabs}
    ${body}
  </div>`;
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
function questNoteFall(g){
  if(!g || !g.animate){ if(g) g.remove(); return null; }
  const h = g.offsetHeight || 160, side = Math.random() < .5 ? -1 : 1;
  g.classList.add('qn-falling'); g.style.transformOrigin = '50% 4%';
  const a = g.animate([
    {transform:'translate(0, 0) rotate(0deg)', opacity:1, offset:0},
    {transform:`translate(${side*4}px, 2px) rotate(${side*7}deg)`, opacity:1, offset:.18},
    {transform:`translate(${side*-3}px, ${h*.12}px) rotate(${side*-5}deg)`, opacity:1, offset:.34},
    {transform:`translate(${side*26}px, ${h*1.5}px) rotate(${side*24}deg)`, opacity:0, offset:1},
  ], {duration: ECON3_NOTE_FALL_MS, easing:'cubic-bezier(.45,0,.75,.4)', fill:'forwards'});
  const done = ()=>{ try{ g.remove(); }catch(e){} };
  a.onfinish = done; a.oncancel = done;
  const t0 = Date.now(), iv = setInterval(()=>{ if(!g.isConnected){ clearInterval(iv); return; } const st = a.playState;
    if(st === 'finished' || st === 'idle' || (st !== 'paused' && Date.now() - t0 > ECON3_NOTE_FALL_MS + 600)){ clearInterval(iv); done(); } }, 250);
  try{ SoundKit.pageTurn && SoundKit.pageTurn(); }catch(e){}
  return a;
}
function saveAbRun(run){ try{ if(run) localStorage.setItem(AB_RUN_KEY, JSON.stringify(run)); else localStorage.removeItem(AB_RUN_KEY); }catch(e){} }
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
function abHeartsHTML(run){ let h = ''; for(let i=0;i<AutoB.AB.START_HP;i++) h += i < run.hp ? '❤️' : '🖤'; return `<span class="ab-hearts" title="${run.hp} health left">${h}</span>`; }
function abStatusBarHTML(run){
  const goal = AutoB.AB.WIN_GOAL;
  return `<div class="ab-status">
    ${abHeartsHTML(run)}
    <span class="ab-stat" title="Wins this run">🏆 <b>${run.wins}</b>${run.endless ? ' · ♾️ Endless' : ` / ${goal}`}</span>
    <span class="ab-stat" title="Fights played">⚔️ Fight ${run.fights + (run.phase==='prep'?1:0)}</span>
    <span class="ab-stat ab-penalty" title="Health lost on a loss">Loss costs ${AutoB.lossPenalty(run.fights+1)} ❤️</span>
    ${run.leader ? `<span class="ab-stat" title="Deck level: card rarity × level; leaders count double.">📈 Deck Lv <b>${AutoB.runDeckLevel(getCardDefs(), run)}</b></span>` : ''}
  </div>`;
}
function abCardChip(run, id, n, where){
  const d = abDisplayDef(run, id); if(!d) return '';
  const lvl = (run.levels||{})[AutoB.baseId(id)] || 1;
  const canMove = run.phase==='prep' && (where==='deck' ? AutoB.deckTotal(run.bench||{}) < AutoB.AB.BENCH_SIZE : AutoB.deckTotal(run.deck) < AutoB.AB.DECK_SIZE);
  return `<div class="ab-deck-card ${(run.patches||{})[AutoB.baseId(id)]?'is-boosted':''}">${cardTileHTML(d, {inPlay:true})}<div class="ab-cap"><span class="ab-cap-lvl">Lv ${lvl}</span><span>×${n}</span></div>
    ${run.phase==='prep' ? `<button type="button" class="btn small ab-move" data-move-${where==='deck'?'bench':'deck'}="${escapeAttr(id)}" ${canMove?'':'disabled'} title="${where==='deck'?'Move one copy to the bench':'Move one copy into the deck'}">${where==='deck'?'⬇ Bench':'⬆ Deck'}</button>` : ''}</div>`;
}
function abDeckSummaryHTML(run){
  const ids = Object.keys(run.deck||{}), bench = Object.keys(run.bench||{});
  if(!ids.length && !bench.length) return '';
  return `<div class="ab-deck"><div class="ab-deck-h">Deck · ${AutoB.deckTotal(run.deck)} / ${AutoB.AB.DECK_SIZE} cards <span class="ab-note">+ 2 leaders</span></div>
    <div class="ab-deck-grid">${ids.map(id=> abCardChip(run, id, run.deck[id], 'deck')).join('')}</div>
    <div class="ab-deck-h ab-bench-h">Bench · ${AutoB.deckTotal(run.bench||{})} / ${AutoB.AB.BENCH_SIZE} <span class="ab-note">stored cards don't fight — swap them in between fights</span></div>
    <div class="ab-deck-grid ab-bench">${bench.length ? bench.map(id=> abCardChip(run, id, run.bench[id], 'bench')).join('') : '<div class="ab-note">Empty — duplicates land here when your deck is full.</div>'}</div></div>`;
}
function wireAbDeckMoves(body, run){
  body.querySelectorAll('[data-move-bench]').forEach(b=> b.onclick = ()=>{ AutoB.moveToBench(run, b.dataset.moveBench); saveAbRun(run); renderAutobattleSubTab(body); });
  body.querySelectorAll('[data-move-deck]').forEach(b=> b.onclick = ()=>{ if(!AutoB.moveToDeck(run, b.dataset.moveDeck, getCardDefs())){ const df = getCardDefs(), rb = deckRankBlockFor(Object.assign({}, run.deck), AutoB.baseId(b.dataset.moveDeck), df, [run.leader, run.subLeader].filter(Boolean)); if(rb) showToast(deckRankLimitText(rb), 'warn'); } saveAbRun(run); renderAutobattleSubTab(body); });
}
function openFightReplay(res, names){
  const steps = fightReplaySteps(res.frames || []); if(!steps.length) return;
  const defs = getCardDefs();
  let ov = document.getElementById('fightReplayOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'fightReplayOverlay'; ov.className = 'modal-overlay'; document.body.appendChild(ov); }
  let i = 0, playing = true, speed = 1, timer = null;
  const maxHp = res.maxHp;
  const tile = (c, st)=>{
    const d = defs[c.id] || {}, hp = st.kind==='hit' ? st.hpOf(c) : c.hp, lost = st.kind==='hit' ? c.hp - hp : 0, dead = st.kind==='hit' && st.dead(c);
    const art = d.art ? `<img src="${escapeAttr(d.art)}" alt="" loading="lazy">` : `<span>${escapeHtml(d.icon||'❔')}</span>`;
    return `<div class="rp-card${st.kind==='play' && st.isNew(c.uid) ? ' is-new' : ''}${dead ? ' is-dead' : ''}${lost>0 ? ' is-hit' : ''}" title="${escapeAttr(d.name||c.id)}">
      <span class="rp-art">${art}</span><b class="rp-atk">${c.atk}</b><b class="rp-hp${hp < c.maxHp ? ' hurt' : ''}">${Math.max(0,hp)}</b>${c.wait>0 && st.kind==='play' ? `<i class="rp-wait">⏳${c.wait}</i>` : ''}${lost>0 ? `<em class="rp-dmg">−${lost}</em>` : ''}</div>`;
  };
  const bar = (k, st)=>{ const hp = Math.max(0, st.hq[k]), was = st.hqBefore ? Math.max(0, st.hqBefore[k]) : hp;
    return `<div class="rp-castle ${k?'theirs':'mine'}"><span class="rp-name">${escapeHtml(k ? names.opp : names.me)}</span><div class="ab-castle-bar ${k?'theirs':'mine'}"><div class="ab-castle-fill" style="width:${Math.round(hp/maxHp[k]*100)}%"></div><span>${hp} / ${maxHp[k]}</span></div>${was>hp ? `<em class="rp-dmg rp-castle-dmg">−${was-hp}</em>` : ''}</div>`; };
  const draw = ()=>{
    const st = steps[i], cols = st.layout.sides.flat().map(c=> c.col), lo = Math.min(0, ...cols), hi = Math.max(0, ...cols);
    const row = k=> `<div class="rp-row" style="grid-template-columns:repeat(${hi-lo+1}, var(--rp-w))">${st.layout.sides[k].map(c=> `<div style="grid-column:${c.col-lo+1}">${tile(c, st)}</div>`).join('')}</div>`;
    const last = i===steps.length-1, outcome = res.winner===1 ? 'Victory!' : res.winner===2 ? 'Defeat' : 'Draw';
    ov.innerHTML = `<div class="modal fight-replay" role="dialog" aria-modal="true" aria-label="Fight replay">
      <div class="modal-head-row"><h2>▶ ${escapeHtml(names.me)} vs ${escapeHtml(names.opp)}</h2><button type="button" class="modal-close-btn" id="rpClose" aria-label="Close">✕</button></div>
      <div class="rp-stage">${bar(1, st)}${row(1)}<div class="rp-mid">${last ? `<b class="rp-outcome ${res.winner===1?'win':res.winner===2?'loss':''}">${outcome}</b>` : `Round ${st.round} · ${st.kind==='play' ? 'plays' : 'combat'}`}</div>${row(0)}${bar(0, st)}</div>
      <div class="rp-controls">
        <button type="button" class="btn small ghost" id="rpStart" aria-label="Back to the start">⏮</button>
        <button type="button" class="btn small ghost" id="rpPrev" aria-label="Step back">◀</button>
        <button type="button" class="btn small primary" id="rpPlay">${playing && !last ? '⏸ Pause' : '▶ Play'}</button>
        <button type="button" class="btn small ghost" id="rpNext" aria-label="Step forward">▶</button>
        <button type="button" class="btn small ghost" id="rpSpeed" title="Playback speed">${speed}×</button>
        <input type="range" id="rpScrub" min="0" max="${steps.length-1}" value="${i}" aria-label="Position in the fight">
        <span class="rp-count">Round ${st.round} / ${steps[steps.length-1].round}</span>
      </div></div>`;
    ov.hidden = false;
    if(st.kind==='hit') try{ fxHook('replayHits', ov); }catch(e){}
    if(st.kind==='hit' && (st.layout.sides.flat().some(c=> st.hpOf(c) < c.hp) || st.hq.some((h,k)=> h < st.hqBefore[k]))) try{ SoundKit.hit && SoundKit.hit(); }catch(e){}
    const go = n=>{ i = Math.max(0, Math.min(steps.length-1, n)); draw(); };
    document.getElementById('rpClose').onclick = close;
    document.getElementById('rpStart').onclick = ()=>{ playing = false; go(0); };
    document.getElementById('rpPrev').onclick = ()=>{ playing = false; go(i-1); };
    document.getElementById('rpNext').onclick = ()=>{ playing = false; go(i+1); };
    document.getElementById('rpPlay').onclick = ()=>{ if(last){ i = 0; } playing = !(playing && !last); draw(); };
    document.getElementById('rpSpeed').onclick = ()=>{ speed = speed===1 ? 2 : speed===2 ? 4 : 1; draw(); };
    document.getElementById('rpScrub').oninput = ev=>{ playing = false; go(+ev.target.value); };
    clearTimeout(timer);
    if(playing && !last) timer = setTimeout(()=> go(i+1), (st.kind==='hit' ? 950 : 650) / speed);
  };
  const close = ()=>{ clearTimeout(timer); ov.hidden = true; ov.innerHTML = ''; };
  ov.onclick = ev=>{ if(ev.target===ov) close(); };
  ov.onkeydown = ev=>{ if(ev.key==='Escape'){ ev.stopPropagation(); close(); } else if(ev.key===' '){ ev.preventDefault(); const b = document.getElementById('rpPlay'); if(b) b.click(); } else if(ev.key==='ArrowRight'){ const b = document.getElementById('rpNext'); if(b) b.click(); } else if(ev.key==='ArrowLeft'){ const b = document.getElementById('rpPrev'); if(b) b.click(); } };
  ov.tabIndex = -1;
  draw(); setTimeout(()=> ov.focus(), 30);
}
function msUntilNextPvpTicket(){ const t = loadPvpTickets(); return t.count >= PVP_TICKETS_PER_DAY ? null : Math.max(0, (t.at||Date.now()) + PVP_TICKET_REGEN_MS - Date.now()); }
function usePvpTicket(){ const t = loadPvpTickets(); if(t.count <= 0) return false; if(t.count >= PVP_TICKETS_PER_DAY) t.at = Date.now(); t.count--; savePvpTickets(t); bumpQuestCounter('pvpTickets', 1); return true; }
function msUntilLocalMidnight(){ const n = new Date(); const m = new Date(n.getFullYear(), n.getMonth(), n.getDate()+1); return m - n; }
function myPvpDeckLevel(){ return deckPowerLevel(myDeckCounts, myLeaderId) || 1; }
function pickPvpStranger(seed, std){
  let recent = []; try{ recent = JSON.parse(localStorage.getItem(PVP_RECENT_KEY)||'[]'); }catch(e){}
  const lvl = std ? (deckPowerLevel(std, null) || 1) : myPvpDeckLevel();
  const res = Ghosts.matchPvp({rating: rankPoolRating()  , deckLevel: lvl}, pvpCandidates(std ? true : false), seed, recent);
  if(res.opponent){ recent = [res.opponent.owner].concat(recent.filter(o=> o!==res.opponent.owner)).slice(0, 5); try{ localStorage.setItem(PVP_RECENT_KEY, JSON.stringify(recent)); }catch(e){} }
  return res;
}
function pvpOpponentPool(){ return {decks: pvpCandidates()}; }
function pvpTileHTML(){
  const left = pvpTicketsLeft(), nx = msUntilNextPvpTicket();
  const mn = nx==null ? 0 : Math.ceil(nx/60000);
  return `<button class="btn primary big arena-mode-btn pvp-mode-btn" id="startPvpBtn" ${left?'':'disabled'}>
    ${pvpPortentHTML()}
    <span class="amb-ico">⚔️</span><span class="amb-lbl">PvP</span>
    <span class="amb-sub">A stranger's deck from your tier</span>
    <span class="async-run-line">🏅 ${escapeHtml(rankLabel('collection'))} · your deck Lv ${myPvpDeckLevel()}</span>
    <span class="async-run-line"><b>${left}/${PVP_TICKETS_PER_DAY}</b>🎟️${nx==null ? '' : ` ${clockText(nx)}`}</span>
  </button>`;
}
function saveAsyncMatchState(){
  if(!matchState || matchState.mode!=='async' || matchState.over || matchState.resultDecided) return;
  try{
    localStorage.setItem(ASYNC_MATCH_KEY, JSON.stringify({
      players: matchState.players, stats: matchState.stats, log: matchState.log, round: matchState.round,
      selectedUid: matchState.selectedUid, deckTotals: matchState.deckTotals,
      leaderDefId: matchState.leaderDefId, leaderUid: matchState.leaderUid,
      asyncGhost: matchState.asyncGhost || null, asyncStage: matchState.asyncStage, opponentName: matchState.opponentName,
    }));
  }catch(e){   }
}
function clearAsyncMatchState(){ try{ localStorage.removeItem(ASYNC_MATCH_KEY); }catch(e){} }
function saveAndExitAsyncMatch(){ if(matchResultPending(matchState)){ showToast(TX('toast.ed-result-saving')); return; } if(matchState && matchState.resultDecided && !matchState.over){ endMatch(); return; }   SoundKit.stopAll(); saveAsyncMatchState(); matchState = null; renderPlay(); }
function raidResumeEngineOpts(snap){ return Object.assign({recordEvents:true, suddenDeathCastles:false, rules: snap.raidFieldRules || undefined}, snap.raidFull ? {aiAim:true, battleMode:'open', reserveRows:2, reserveActs:true} : {}); }
function arenaStateHTML(kind){
  if(kind === 'loading') return `<section class="ar3-panel ar3-state is-loading" role="status" aria-live="polite"><div class="ar3-skel" aria-hidden="true"><span></span><span></span></div><div class="ar3-skel-cards" aria-hidden="true"><i></i><i></i><i></i></div><p class="ar3-state-msg">${escapeHtml(TX('ui.ar-loading'))}</p></section>`;
  return `<section class="ar3-panel ar3-state is-error" role="alert"><span class="ar3-state-ico" aria-hidden="true">🏟️</span><h3>${escapeHtml(TX('ui.ar-error'))}</h3><p class="panel-sub">${escapeHtml(TX('ui.ar-error-hint'))}</p><button type="button" class="btn primary" id="arenaRetryBtn">↻ ${escapeHtml(TX('ui.stomp-retry'))}</button></section>`;
}
function arenaFieldShowcaseHTML(rs){
  const rows = arenaAllRows(rs);
  if(!rows.length) return `<p class="ar3-classic">${escapeHtml(TX('ui.ar-classic'))}</p>`;
  return rows.map((row, i)=>{
    const artKey = row.art || fieldArtKeyOfRow(row, (rs && rs.rules) || {});
    const def = {id:'__fieldcond', name: row.name.replace(/ · .*$/, ''), icon: row.icon, art: fieldArtOf(artKey), rarity:'common', field:{label:'🌿 <span class="fl-w">Environment</span>', title: row.text}};
    const card = matchFieldTileHTML(def, `field-cond env-card biome-${fieldEnvBiome(String(row.key).replace(/^field:/, ''))}`, `aria-hidden="true" style="--i:${i}"`, `<div class="env-line">${escapeHtml(row.short || '')}</div><div class="env-ribbon" aria-hidden="true">Environment</div>`);
    return `<div class="ar3-field" tabindex="0" role="button" aria-expanded="false" data-ar3-field aria-label="${escapeAttr(row.name + ': ' + row.text)}" style="--i:${i}">
      ${card}
      <span class="ar3-tip" role="tooltip"><b>${row.icon} ${escapeHtml(row.name)}</b><span class="ar3-tip-t">${keywordizeHTML(escapeHtml(row.text))}</span></span></div>`;
  }).join('');
}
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
function arenaFormatToggleHTML(std){
  return `<div class="arena-format ar3-format" role="radiogroup" aria-label="Deck format" title="${escapeAttr(std ? 'Every card at Level 1, no foils. Applies to Quick Battle, Pass & Play, Gauntlet and friend invites.' : 'Your own cards, levels and foils.')}">
    <button type="button" class="tk-speed-btn ${std?'':'is-on'}" role="radio" aria-checked="${!std}" data-arena-format="collection">📚 Collection</button>
    <button type="button" class="tk-speed-btn ${std?'is-on':''}" role="radio" aria-checked="${std}" data-arena-format="standard">🃏 Standard</button></div>`;
}
function c13ApplyTexts(m){
  if(typeof TX !== 'function' || !m || m.id !== 'mdg') return;
  m.name = TX('map.c13-name'); m.blurb = TX('map.c13-blurb'); if(m.entry) m.entry.label = TX('map.c13-entry');
  const T = {'SK-1': ['map.c13-1-name', 'map.c13-1-flavor'], 'SK-2': ['map.c13-2-name', 'map.c13-2-flavor']};
  (m.nodes || []).forEach(n=>{ const t = T[n.key]; if(t){ n.name = TX(t[0]); n.flavor = TX(t[1]); } });
}
function persistNodeEdits(){ try{ localStorage.setItem(NODE_EDITS_KEY, JSON.stringify(nodeEdits)); }catch(e){} }
function ambushDeck(foe){
  const defs = getCardDefs(), want = foe === 'hummingbirds' ? 'tribes' : '';
  { const fixed = AMBUSH_DECKS[foe === 'hummingbirds' ? 'hummingbirds' : 'otters']; if(fixed && Object.keys(fixed).every(id=> defs[id])) return Object.assign({}, fixed); }
  let ids = Object.keys(defs).filter(id=>{ const d = defs[id]; if(!d || d.token || d.test || d.hero) return false; const src = cardSourceOf(d) || {};
    return src.kind === 'pack' && (parseInt(src.tier, 10)||1) === 11 && (src.side||'') === want && ['common','uncommon','starter'].includes(d.rarity||'common'); });
  if(ids.length < 3){ try{ ids = Object.keys(tutorialDecksFor(1, foe).mine).filter(id=> defs[id]); }catch(e){} }
  const AMBUSH_DECK_SIZE = ambushDeckSize(), deck = {}, pick = ids.slice(0, 7); let n = 0; pick.forEach(id=>{ const k = Math.min(3, maxCopiesForRarity((defs[id] || {}).rarity), AMBUSH_DECK_SIZE.target - n); if(k > 0){ deck[id] = k; n += k; } });
  for(let pass = 0; pass < 5 && n < AMBUSH_DECK_SIZE.min; pass++) pick.forEach(id=>{ if(n < AMBUSH_DECK_SIZE.target && (deck[id] || 0) < maxCopiesForRarity((defs[id] || {}).rarity)){ deck[id] = (deck[id] || 0) + 1; n++; } });
  return deck;
}
function ambushPending(){ const st = ambushState(); return !!st.triggered && !(loadConquestProgress().completed || []).includes(conquestNodeId((ambushMap()||{}).id, 'ambush')); }
function ambushLinks(map){ const at = map && map.nodes.find(n=> !n.ambush && skirmishCode(map.id, n.key) === AMBUSH_AT); return at && Array.isArray(at.requires) ? at.requires.slice() : []; }
function stripRuntimeNodeFields(o){ if(o && typeof o === 'object') Object.keys(o).forEach(k=>{ if(k.charAt(0) === '_') delete o[k]; }); return o; }
function markHiddenPopped(keys){ if(!keys.length) return; const st = hiddenState(); keys.forEach(k=> st.popped[k] = Date.now()); saveHiddenState(st); }
function saveJumperState(s){ try{ localStorage.setItem(JUMPER_KEY, JSON.stringify(s)); }catch(e){} }
function ambushTheftCap(){ let n = 0; try{ n = Math.max(0, furthestMapReached()); }catch(e){} return Math.min(100, 15 + 5*n); }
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
function rankExplain(rank, m){
  const hq = m && m.players && m.players[1] && m.players[1].hq, pct = hq && hq.maxHp ? Math.round(Math.max(0, hq.hp)/hq.maxHp*100) : null;
  const mult = RANK_MULT[rank] != null ? ` Repeat rewards ×${RANK_MULT[rank]}.` : '';
  if(rank === 'SSS') return `No damage taken, and none of your units fell.${mult}`;
  if(rank === 'SS') return `No damage taken.${mult}`;
  if(rank === 'FFF') return 'Lost; their bramble took 1 damage or less (Armour included).';
  if(rank === 'FF') return 'Lost; their bramble took 2 damage or less (Armour included).';
  if(rank === 'F') return 'Lost.';
  return pct != null ? `Won with ${pct}% of your bramble's Health left.${mult}` : `Graded on your bramble's Health left.${mult}`;
}
function conquestRankFor(m, node){
  const hq = m.players[1].hq, frac = hq.maxHp > 0 ? Math.max(0, hq.hp)/hq.maxHp : 0;
  const base = rankForHqFraction(frac);
  const dg = node && node.kind === 'dungeon' ? (m.dungeon ? m.dungeon.cfg : dungeonConfig(node)) : null;
  const bossy = dg ? ['elite','boss'].includes(dg.tier) : /elite|boss/.test(baseKind((node && node.kind) || ''));
  if(base !== 'S' || !bossy || hq.hp < hq.maxHp) return base;
  let lost = 0; Object.values(m.stats||{}).forEach(st=>{ if(st && st.side==='A') lost += (st.deaths||0); });
  return lost === 0 ? 'SSS' : 'SS';
}
function conquestDeckNeed(node){ const r = node && node.revealDeck; return (r && r !== 'win' && rankAtLeast(r, 'B')) ? r : 'B'; }
function mfxPlay(cue, el, arg, key){
  if(!mfxSoundOk(key || cue)) return false;
  try{ if(SoundKit[cue]) SoundKit.at(el || 0, ()=> SoundKit[cue](arg)); }catch(e){}
  return true;
}
function mfxVisual(){ try{ return !reducedMotion() && fxAtLeast('low'); }catch(e){ return false; } }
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
async function moverLoop(el, spots, kind, token, cur, posStore, idx, resumed){
  const alive = ()=> token===mapMoverToken && el.isConnected;
  const track = ()=>{ if(posStore) posStore[idx] = {x: cur.x, y: cur.y}; };
  await sleep(resumed ? 200 + Math.random()*600 : Math.random()*1500);
  while(alive()){
    const idle = Math.random()<0.35 || !spots.length;
    const tgt = idle ? {x: Math.max(3, Math.min(97, cur.x + (Math.random()*16-8))), y: Math.max(5, Math.min(95, cur.y + (Math.random()*12-6)))} : spots[Math.floor(Math.random()*spots.length)];
    const dist = Math.hypot(tgt.x-cur.x, tgt.y-cur.y);
    const speed = kind==='fish' ? 5 : kind==='bird' ? 14 : kind==='bat' ? 12 : kind==='firefly' ? 3 : 7;
    const dur = Math.max(1.2, dist/speed);
    gsap.set(el, {scaleX: emojiFacing(el.textContent, tgt.x < cur.x)});
    const wob = kind==='fish' ? 4 : kind==='firefly' ? 10 : 14;
    const cv = el.parentElement, cw = (cv && cv.clientWidth) || 0, ch = (cv && cv.clientHeight) || 0, dx = (tgt.x - cur.x)/100*cw, dy = (tgt.y - cur.y)/100*ch, from = cur, prog = {p:0};
    el.style.left = from.x+'%'; el.style.top = from.y+'%';
    const leg = gsap.to(prog, {p:1, duration: dur, ease:'sine.inOut', onUpdate: ()=>{ el.style.translate = (dx*prog.p).toFixed(1)+'px '+(dy*prog.p).toFixed(1)+'px'; if(posStore) posStore[idx] = {x: from.x + (tgt.x-from.x)*prog.p, y: from.y + (tgt.y-from.y)*prog.p}; }, onComplete: ()=>{ if(!alive()) return; el.style.left = tgt.x+'%'; el.style.top = tgt.y+'%'; el.style.translate = ''; }});
    gsap.to(el, {y: -wob, duration: .28, repeat: Math.max(1, Math.round(dur/.28)), yoyo:true, ease:'sine.inOut'});
    if(kind==='firefly') gsap.to(el, {opacity:.25, duration:.6, repeat: Math.round(dur/.6), yoyo:true});
    await leg;
    if(!alive()) return;
    gsap.to(el, {y:0, opacity:1, duration:.15});
    cur = tgt; track();
    if(kind==='butterfly') gsap.to(el, {scaleY:.7, duration:.18, repeat:5, yoyo:true});
    const rest = 1200 + Math.random()*3200;
    if((kind==='butterfly' || kind==='firefly') && fxAtLeast('low')){
      await sleep(950); if(!alive()) return;
      const loopMs = Math.max(600, rest - 950), dir = Math.random() < .5 ? -1 : 1, R = kind==='firefly' ? 7 : 11, a = R*0.32, k = 5, turns = Math.max(1, loopMs/2600);
      const o = {t:0};
      gsap.to(o, {t:1, duration: loopMs/1000, ease:'none', onUpdate: ()=>{
        if(!alive()) return;
        const th = dir * o.t * turns * Math.PI*2, env = Math.sin(Math.PI*o.t), r = env*(R + a*Math.sin(k*th));
        gsap.set(el, {x: r*Math.cos(th), y: r*Math.sin(th)*0.65 - env*6, scaleX: emojiFacing(el.textContent, Math.cos(th + dir*Math.PI/2) < 0)});
      }, onComplete: ()=>{ if(alive()) gsap.set(el, {x:0, y:0}); }});
      await sleep(loopMs);
    } else await sleep(rest);
  }
}
function wireRewardZoom(root){
  if(!root) return;
  const show = el=>{
    hide();
    const z = document.createElement('div'); z.className = 'cnp-rw-zoom'; z.setAttribute('aria-hidden', 'true');
    if(el.dataset.zoomTip){ const [t1, t2] = el.dataset.zoomTip.split('|'); z.classList.add('cnp-rw-tip'); z.innerHTML = `<b>${escapeHtml(t1||'')}</b>${t2 ? `<small>${escapeHtml(t2)}</small>` : ''}`; }
    else { const d = el.dataset.zoomBase ? eng23MapDef(el.dataset.zoom) : getCardDefs()[el.dataset.zoom]; if(!d) return; z.innerHTML = cardTileHTML(d, {inPlay:true, size:'full'  })
        + cardPopTextHTML(d); z.classList.add('cp-sheet');
      if(el.dataset.zoomWhy) z.insertAdjacentHTML('beforeend', `<span class="cnp-rw-why">${escapeHtml(el.dataset.zoomWhy)}</span>`); }
    if(el.closest && el.closest('.modal-overlay')) z.classList.add('cnp-rw-above');
    document.body.appendChild(z);
    const r = el.getBoundingClientRect(), zw = z.offsetWidth, zh = z.offsetHeight;
    let left = Math.max(8, Math.min(innerWidth - zw - 8, r.left + r.width/2 - zw/2));
    let top = r.top - zh - 10 >= 8 ? r.top - zh - 10 : Math.min(innerHeight - zh - 8, r.bottom + 10);
    if(r.top - zh - 10 < 8 && r.bottom + 10 + zh > innerHeight - 8){
      const right = r.right + 10, leftSide = r.left - zw - 10;
      if(right + zw <= innerWidth - 8) left = right; else if(leftSide >= 8) left = leftSide;
      top = Math.max(8, Math.min(innerHeight - zh - 8, r.top + r.height / 2 - zh / 2)); }
    top = Math.max(8, top);
    z.style.left = left + 'px'; z.style.top = top + 'px';
    requestAnimationFrame(()=> z.classList.add('is-in'));
  };
  const hide = ()=> document.querySelectorAll('.cnp-rw-zoom').forEach(z=> z.remove());
  root.querySelectorAll('[data-zoom], [data-zoom-tip]').forEach(el=>{
    el.addEventListener('pointerenter', ()=> show(el)); el.addEventListener('pointerleave', hide);
    el.addEventListener('focus', ()=> show(el)); el.addEventListener('blur', hide);
  });
}
function fmtDropPct(p){ const v = p * 100; return (v >= 10 ? Math.round(v) : Math.round(v * 100) / 100) + '%'; }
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
function mapGatePos(taken, from){
  let at = from, best = -Infinity;
  for(let y = 10; y <= 90; y += 8) for(let x = 10; x <= 90; x += 8){ const s = 4 * Math.min(22, ...taken.map(q=> Math.hypot(x - q.x, (y - q.y) * .8))) - Math.hypot(x - from.x, (y - from.y) * .8); if(s > best){ best = s; at = {x, y}; } }
  return at;
}
function mapGateUnlock(el){
  return el._run || (el._run = (async ()=>{
    const lay = document.getElementById('conquestLayout'), lock = el.querySelector('.mg-lock'), r = el.getBoundingClientRect(), l = lay.getBoundingClientRect(), dark = document.createElement('div'), all = [];
    dark.className = 'mg-dark'; dark.style.setProperty('--x', r.left + r.width / 2 - l.left + 'px'); dark.style.setProperty('--y', r.top + r.height / 2 - l.top + 'px'); lay.appendChild(dark);
    const go = (e, frames, o)=>{ const a = e.animate(frames, Object.assign({fill: 'forwards'}, o)); all.push(a); return a; }, snd = (k, at)=> setTimeout(()=>{ try{ if(el.isConnected) SoundKit[k](); }catch(e){} }, at);
    go(dark, [{opacity: 0}, {opacity: 1, offset: .2}, {opacity: 1, offset: .8}, {opacity: 0}], {duration: 2100});
    go(lock, [{rotate: '0deg'}, {rotate: '-11deg'}, {rotate: '10deg'}, {rotate: '-7deg'}, {rotate: '0deg'}], {duration: 420, delay: 480}); snd('woodKnock', 480);
    go(lock.querySelector('.mgl-shackle'), [{transform: 'none'}, {transform: 'translateY(-6px)', offset: .4}, {transform: 'translateY(-6px) rotate(38deg)'}], {duration: 380, delay: 940, easing: 'cubic-bezier(.3,1.6,.5,1)'}); snd('nodeUnlock', 940);
    go(lock, [{translate: '0 0', opacity: 1}, {translate: '0 34px', opacity: 0}], {duration: 380, delay: 1420, easing: 'ease-in'});
    go(el, [{scale: 1}, {scale: 1.28}, {scale: 1}], {duration: 460, delay: 1420, easing: 'ease-out'}); snd('unlockChime', 1420);
    const skip = e=>{ if(!e.target.closest('.map-gate')) all.forEach(a=>{ try{ a.finish(); }catch(_){} }); };   lay.addEventListener('pointerdown', skip, {once: true, capture: true});
    await Promise.race([Promise.allSettled(all.map(a=> a.finished)), sleep(2600)]);
    lay.removeEventListener('pointerdown', skip, true); dark.remove(); lock.remove(); el.classList.remove('is-opening'); setDialogueFlag('gate:' + el.dataset.gate, true);
  })());
}
function completeConquestNode(node, rank){
  if(node && c13NodeIsAdminTest(node.mapId)) return;
  const progress = loadConquestProgress();
  const id = conquestNodeId(node.mapId, node.nodeId);
  const cos2Was = {first: !progress.completed.includes(id), mapCleared: conquestMapCleared(node.mapId)};
  if(!progress.completed.includes(id) || (rank && !rankAtLeast(progress.ranks[id], rank))){ try{ if(!node.adminTest) pl2QueueMapMoment(node.mapId, node.nodeId, rank || progress.ranks[id] || null); }catch(e){} }
  if(!progress.completed.includes(id)) progress.completed.push(id);
  if(!progress.clearedAt) progress.clearedAt = {}; if(!progress.clearedAt[id]) progress.clearedAt[id] = Date.now();
  if(node.kind==='raidboss' && !progress.raidUnlocked.includes(id)) progress.raidUnlocked.push(id);
  if(rank && !rankAtLeast(progress.ranks[id], rank)) progress.ranks[id] = rank;
  try{ const map = CONQUEST_MAPS.find(m=> m.id===node.mapId); if(map){ progress.found = progress.found || [];
    map.nodes.filter(n=> n.chance > 0 && !progress.found.includes(conquestNodeId(map.id, n.key))).forEach(n=>{
      const rq = n.requires||[], ok = !rq.length || rq[nodeNeedsAllLinks(n) ? 'every' : 'some'](k=> progress.completed.includes(conquestNodeId(map.id, k)));
      if(ok && Math.random() < n.chance) progress.found.push(conquestNodeId(map.id, n.key)); }); } }catch(e){}
  saveConquestProgress(progress);
  steamCheckProgress();
  try{ cos2AfterClear(node, cos2Was); }catch(e){}
}
function bal24PillHTML(key){ const m = adminModeEnabled ? bal24Mark(key) : null; if(!m || !m.flag) return '';
  const r = BAL24_PRO_MARKS.rule || {}, tip = TX(m.flag === 'weak' ? 'ui.bal24-sk-tip' : 'ui.bal24-wk-tip', {key, decks: (m.flagDecks || []).join(', '), pct: Math.round((m.flagRef != null ? m.flagRef : m.mapRef) * 100), cut: Math.round((m.flag === 'weak' ? r.skEasy : r.wkStrong) * 100)});
  return `<span class="bal24-pill" data-flag="${m.flag}" title="${escapeAttr(tip)}">${escapeHtml(TX(m.flag === 'weak' ? 'ui.bal24-too-weak' : 'ui.bal24-too-strong'))}</span>`; }
function bal24RefLineHTML(key, weak, m){
  m = m || bal24Mark(key); if(!m || m.mapRef == null) return '';
  const r = BAL24_PRO_MARKS.rule || {}, cut = Math.round((weak ? r.wkStrong : r.skEasy) * 100), pct = Math.round(m.mapRef * 100), bad = !!m.flag, gen = String(BAL24_PRO_MARKS.generated || '').slice(0, 10);
  const tip = TX('ui.ui35-ref-tip', {date: gen || '?'});
  return `<span class="bal24-refline" data-flag="${bad ? m.flag : ''}" data-ref-pct="${pct}" title="${escapeAttr(tip)}"><b>${escapeHtml(TX(weak ? 'ui.ui35-ref-wk' : 'ui.ui35-ref-sk', {pct}))}</b> <span class="bal24-band">${escapeHtml(TX(weak ? 'ui.ui35-ref-cut-wk' : 'ui.ui35-ref-cut-sk', {cut}))}${bad && m.flagRef != null ? ' · ' + escapeHtml(TX('ui.ui35-ref-worst', {pct: Math.round(m.flagRef * 100)})) : ''}</span>${gen ? ` <small class="ui35-ref-date">${escapeHtml(gen)}</small>` : ''}</span>`;
}
function skirmYou(){ if(!adminModeEnabled) return refDefaultSet(); let v = null; try{ v = localStorage.getItem(SKIRM_YOU_KEY); }catch(e){}
  return v === 'my' ? 'my' : (v && refSetIds().includes(v) ? v : refDefaultSet()); }
function setSkirmYou(v){ try{ localStorage.setItem(SKIRM_YOU_KEY, v || refDefaultSet()); }catch(e){} skirmDraw = null; }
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
function skirmRankHTML(r, of){ if(r == null) return '';
  const tip = TX('ui.ui12-deck-rank-tip', {r: skirmRankLabel(r), n: of || '?'});
  return `<span class="ui12-drank" data-rank="${r >= 5 ? '5' : r}" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}"><i aria-hidden="true"></i><b>${escapeHtml(skirmRankLabel(r))}</b></span>`; }
function refPlayPrefs(){ let o = null; try{ o = JSON.parse(localStorage.getItem(REF_PLAY_KEY) || 'null'); }catch(e){} o = o || {}; const set = o.v === 2 ? o.set : null; return {on: !!o.on, set: refSetIds().includes(set) ? set : refDefaultSet()}; }
function refSetLabelTX(id){ if(!id || id === 'map') return TX('ui.pref-set-map'); const mu = refMultiOf(id); if(mu) return mu.pick == null ? TX('ui.ref5-random') : refMultiLabel(mu.pick, mu.set.n || 0); return (REF_DECK_SETS[id] || {}).label || id; }
function xrefVsFor(entId){ const list = proEntriesOf(proMapEntries()[entId]); let v = null; try{ v = (JSON.parse(localStorage.getItem(XREF_VS_KEY) || '{}') || {})[entId]; }catch(e){}
  return list.some(e=> e.id === v) ? v : ((list[0] || {}).id || null); }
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
function abandonMapLayoutEdit(){
  if(!conquestLayoutEdit) return;
  if(mapLayoutSnapshotMap){ if(mapLayoutSnapshot) mapLayoutOverrides[mapLayoutSnapshotMap] = mapLayoutSnapshot; else delete mapLayoutOverrides[mapLayoutSnapshotMap]; }
  conquestLayoutEdit = false; mapLayoutSnapshot = null; mapLayoutSnapshotMap = null;
}
function adminCompleteNodes(mapId, keys, opts){
  if(!adminModeEnabled) return; try{ cardRewardsClaimed(); }catch(e){} const p = loadConquestProgress(); let n = 0;
  const firstTime = new Set(keys.filter(k=> !p.completed.includes(conquestNodeId(mapId, k))));
  keys.forEach(k=>{ const id = conquestNodeId(mapId, k); if(!p.completed.includes(id)){ p.completed.push(id); n++; } if(!p.ranks[id]) p.ranks[id] = 'S'; });
  saveConquestProgress(p); try{ maybeOpenPitching(); }catch(e){}
  let got = 0; keys.forEach(k=>{ const id = conquestNodeId(mapId, k); if(cardRewardsClaimed().has(id)) return; nodeFirstClearCardIds(mapId, k).forEach(cid=>{ try{ if(unlockCardForPlayer(cid, 'reward') !== false) got++; }catch(e){} }); markCardRewardsClaimed(id); });
  const pay = {gold:0, dust:0}; let packs = 0;
  if(opts && opts.allRewards){
    const map = CONQUEST_MAPS.find(mm=> mm.id === mapId);
    keys.forEach(k=>{ const node = map && map.nodes.find(nn=> nn.key === k); if(!node || node.kind === 'tutorial') return;
      const tier = nodeRewardTier(node, map), first = firstTime.has(k);
      if(tier){ [first ? tier.first : null, tier.repeat].forEach(t=>{ if(!t) return; pay.gold += t.gold || 0; pay.dust += t.dust || 0; }); }
      if(!first) return;
      try{ if(node.firstFactionPack){ const fid = FACTION_PACKS[node.firstFactionPack] ? node.firstFactionPack : myFactionPackId(); if(fid && (grantFactionPack(fid, 1) || []).length) packs++; } }catch(e){}
      try{ if(grantMapFreePack(mapId, k, true)) packs++; }catch(e){}
      try{ const dr = rollConquestPackDrops(node, true); got += (dr.cards || []).length; }catch(e){}
    });
    if(pay.gold > 0) grantCurrency('gold', pay.gold);
    if(pay.dust > 0) grantCurrency('dust', pay.dust);
  }
  const extra = [got ? `${got} card${got===1?'':'s'}` : '', pay.gold ? `${pay.gold} Maple Leaves` : '', pay.dust ? `${pay.dust} Dust` : '', packs ? `${packs} pack${packs===1?'':'s'}` : ''].filter(Boolean).join(', ');
  showToast(n || extra ? `✅ ${n} fight${n===1?'':'s'} marked cleared${extra ? `, won ${extra}` : ''}.` : 'Already cleared.', 'ok');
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
function mapPawnRoute(graph, positions, map, fromKey, toKey){
  if(fromKey === toKey) return {path:[fromKey], len:0};
  const len = pts=>{ let s = 0; for(let i = 1; i < pts.length; i++) s += Math.hypot(pts[i].x - pts[i-1].x, pts[i].y - pts[i-1].y); return s; };
  const dist = {[fromKey]:0}, prev = {}, done = new Set();
  for(;;){
    let u = null; Object.keys(dist).forEach(k=>{ if(!done.has(k) && (u === null || dist[k] < dist[u])) u = k; });
    if(u === null) return null; if(u === toKey) break; done.add(u);
    (graph[u] || []).forEach(e=>{ const nd = dist[u] + len(e.pts); if(dist[e.to] == null || nd < dist[e.to]){ dist[e.to] = nd; prev[e.to] = u; } });
  }
  const path = [toKey]; while(path[0] !== fromKey) path.unshift(prev[path[0]]);
  return {path, len: dist[toKey]};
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
function dungeonRunOpen(mapId){ return dungeonFloorProgress(CONQUEST_MAPS.find(m=> m.id === mapId) || {nodes:[]}).done > 0; }
function dungeonNextTicketMs(){ const d = new Date(); d.setHours(24, 0, 0, 0); return d.getTime() - Date.now(); }
function dungeonGoldLeavesFor(mapId, floor, firstClear){
  const map = CONQUEST_MAPS.find(m=> m.id === mapId); if(!isDailyDungeonMap(map) || !(floor > 0)) return 0;
  const dd = DAILY_DUNGEONS.find(x=> x.mapId === mapId);
  return (firstClear ? 10 : 0) + (dd && dd.goldLeavesEveryClear ? econScale('dungeonEvery', 'gems', 20 + floor) : 0);
}
function dungeonGateOk(mapId){ return loadDungeonTickets().n > 0; }
function dungeonSweepBtnHTML(map){
  const node = dungeonSweepNode(map); if(!node) return '';
  if(!isPremiumPlayer()) return `<button type="button" class="btn dg-sweep is-locked" data-dungeon-sweep="${escapeAttr(map.id)}" aria-disabled="true" title="${escapeAttr(TX('ui.dungeon-sweep-locked'))}">${escapeHtml(TX('ui.dungeon-sweep'))} <span class="premium-badge">${escapeHtml(TX('ui.premium-badge'))}</span></button>`;
  if(dungeonTicketsLeft() <= 0) return `<button type="button" class="btn dg-sweep is-nokeys" data-dungeon-sweep="${escapeAttr(map.id)}" data-nokeys="1" aria-disabled="true" title="${escapeAttr(dungeonNoKeysText())}">${escapeHtml(TX('ui.dungeon-sweep'))}</button>`;
  return `<button type="button" class="btn dg-sweep" data-dungeon-sweep="${escapeAttr(map.id)}" aria-haspopup="true" title="${escapeAttr(TX('ui.dungeon-sweep-tip', {floor: node.floor, e: nodeEnergyCost(map, node) || 1}))}">${escapeHtml(TX('ui.dungeon-sweep'))}</button>`;
}
function dungeonNoKeys(btn){ try{ denyShake(btn); }catch(e){} try{ SoundKit.deny && SoundKit.deny(); }catch(e){} showToast('🗝️ ' + dungeonNoKeysText(), 'warn'); }
function dungeonStakeKey(mapId){ const s = loadDungeonTickets(); if(s.n <= 0) return false; s.n -= 1; saveDungeonTickets(s); return true; }
function dungeonRunLost(mapId){
  const map = CONQUEST_MAPS.find(m=> m.id === mapId); if(!isDailyDungeonMap(map)) return 0;
  const best = dungeonBestFloor(mapId), s = loadDungeonTickets(); s.best = s.best || {}; s.best[mapId] = best; saveDungeonTickets(s);
  const p = loadConquestProgress(), ids = new Set(map.nodes.map(n=> conquestNodeId(map.id, n.key))), before = p.completed.length;
  p.completed = p.completed.filter(id=> !ids.has(id)); const wiped = before - p.completed.length;
  if(wiped) saveConquestProgress(p); return wiped;
}
function dungeonFloorProgress(map, progress){
  progress = progress || loadConquestProgress();
  const done = map.nodes.filter(n=> progress.completed.includes(conquestNodeId(map.id, n.key))).length;
  return {done, total: map.nodes.length};
}
function dungeonTicketLineHTML(map){
  const s = loadDungeonTickets(), f = dungeonFloorProgress(map), best = dungeonBestFloor(map.id), h = Math.max(1, Math.round(dungeonNextTicketMs() / 3600000));
  return `<p class="dungeon-ticket-line ${s.n > 0 ? '' : 'is-empty'}" title="${escapeAttr(dungeonKeyRuleText())}"><span>${escapeHtml(TX('ui.dungeon-keys-count', {n: s.n, cap: dungeonKeyCap()}))}</span> · ${f.done ? `<span class="dtl-run">${escapeHtml(TX('ui.dungeon-keep-climbing', {floor: f.done + 1}))}</span>` : `<span>${escapeHtml(TX('ui.dungeon-each-floor-key'))}</span>`}${best ? ` · <span>${escapeHtml(TX('ui.dungeon-best-floor', {floor: best}))}</span>` : ''} · <span>${escapeHtml(TX('ui.dungeon-refill-in', {h}))}</span></p>`;
}
function fix9DungeonMembers(){ let n = 0; try{ if(dailyDungeonsOpen()) n += (DAILY_DUNGEONS || []).length; }catch(e){} try{ if(groupDungeonCardHTML()) n += 1; }catch(e){} return n; }
function sw2ArenaPane(){ return pl2ArenaPane === 'casual' ? 'casual' : 'modes'; }
function gdThemedName(id){ id = id || 'hollow'; const d = CoopM && CoopM.DUNGEONS[id], k = GD_THEMED_NAME[id] || (d && d.nameKey); return k ? TX(k) : TX('ui.ar-group-name'); }
function gdType(id){ return CoopM ? CoopM.typeOf(id || GD.typeId || 'hollow') : null; }
function gdLocalPeerId(){ try{ let id = sessionStorage.getItem(GD_PEER_KEY); if(!id){ id = 'tab-' + Math.random().toString(36).slice(2, 10); sessionStorage.setItem(GD_PEER_KEY, id); } return id; }catch(e){ return 'tab-' + Math.random().toString(36).slice(2, 10); } }
function gdCastleHp(){ try{ const ch = brambleChar(CHARACTER_DEFS[myCharacterId] || CHARACTER_DEFS['castle']); return Math.max(1, Number(ch && ch.health) || 20); }catch(e){ return 20; } }
function gdDefs(){ if(!GD.defs){ GD.defs = Object.assign({}, buildStandardDefs()); GD.defsHash = CoopM.defsHash(GD.defs, Object.keys(GD.defs)); } return GD.defs; }
function gdDefOf(id){ return gdDefs()[id] || (matchState && matchState.coop && matchState.coop.T.defs[id]) || null; }
function gdNameOf(d){ return d ? (d.nameKey ? TX(d.nameKey) : (d.name || d.id || '?')) : '?'; }
function gdPlayers(id){ return CoopM ? CoopM.playersOf(id || GD.typeId || 'hollow') : 2; }
function gdPartCount(id){ return gdType(id).floors.length; }
function gdPartyCastle(seats){
  const first = (seats || []).find(s=> s && !s.cpu && s.castle) || {};
  return mergeRaidCastles((seats || []).map(s=> brambleChar(CHARACTER_DEFS[(s && !s.cpu && s.castle) || first.castle || 'castle'] || CHARACTER_DEFS['castle'])));
}
function gdDeps(){ return {makeSimEngine, defs: gdDefs(), defsHash: GD.defsHash, partyCastle: gdPartyCastle, brambleHp}; }
function gdSeatName(i){ const r = GD.s && GD.s.room, x = r && r.seats[i]; if(!x) return TX('ui.ar3-seat-empty'); return x.cpu ? TX('ui.coop2-cpu-name') : (x.name || TX('ui.ar3-you')); }
function gdPeopleHTML(opt){ opt = opt || {}; const size = opt.size || gdPlayers(); let icons = '', label;
  if(opt.fixed){ icons = Array.from({length: size}, ()=> '<i class="gd-p is-on">👤</i>').join(''); label = TX('ui.coop2-players-n', {n: size}); }
  else { const humans = opt.humans || 0, cpu = opt.cpu || 0;
    for(let i = 0; i < size; i++) icons += i < humans ? '<i class="gd-p is-on">👤</i>' : i < humans + cpu ? '<i class="gd-p is-cpu">🤖</i>' : '<i class="gd-p is-free">👤</i>';
    label = TX('ui.en5-gd-players-in', {n: humans + cpu, size}); }
  return `<span class="gd-people" role="img" aria-label="${escapeAttr(label)}" title="${escapeAttr(label)}">${icons}<small>${escapeHtml(opt.fixed ? label : `${(opt.humans || 0) + (opt.cpu || 0)} / ${size}`)}</small></span>`; }
function groupDungeonCardsHTML(){ const ids = gdOpenTypes(); return (ids.length ? ids : ['hollow']).map(id=> groupDungeonCardHTML(id)).join(''); }
function gdEnergyOk(){ if(currentEnergy() >= gdCost()) return true; showToast(TX('ui.ar3-no-energy', {n: gdCost()}), 'warn'); return false; }
function gdCodeClean(v){ return String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); }
function gdRoomKey(code){ return String(code || '').padEnd(6, '0'); }
function gdLocalTaken(key){ return !!gdLocalCodes()[key]; }
function gdLocalTake(key){ try{ const o = gdLocalCodes(); o[key] = Date.now() + 30 * 60000; localStorage.setItem(GD_LOCAL_CODES_KEY, JSON.stringify(o)); }catch(e){} }
function gdNote(msg){ const e = document.getElementById('gdPrivErr'); if(e){ e.textContent = msg; return; } if(GD.priv){ gdPrivateOpen(GD.priv.typeId, GD.priv.code, msg); return; } showToast(msg, 'warn'); }
async function gdCreate(solo, typeId, custom){
  if(!CoopM) return; if(GD.s) return gdShow();
  if(solo && expeditionGuardStart(()=> gdCreate(solo, typeId, custom))) return;
  GD.typeId = CoopM.DUNGEONS[typeId] ? typeId : 'hollow';
  if(!gdDeckOk() || !gdEnergyOk()) return;
  const code = custom || CoopM.newRoomCode(), key = gdRoomKey(code);
  let kind = solo ? 'solo' : gdWantLocal() ? 'local' : 'live';
  if(custom && kind === 'local' && gdLocalTaken(key)) return gdNote(TX('ui.up1-code-taken'));
  if(kind === 'live'){
    try{ if(custom) try{ await sbClient.rpc('free_coop_code', {p_code: key}); }catch(e0){}
      const { data, error } = await sbClient.from('coop_rooms').insert({code: key, casual: false, plan_seconds: 30}).select('id').maybeSingle(); if(error) throw error; GD.roomId = data && data.id; await gdProbeServer4p(); }
    catch(e){ if(custom && e && (e.code === '23505' || /duplicate|unique/i.test(String(e.message || '')))) return gdNote(TX('ui.up1-code-taken'));   console.warn('coop_rooms', e); kind = 'local'; showToast(TX('ui.ar3-live-off'), 'warn'); }
  }
  if(custom && kind === 'local') gdLocalTake(key);
  gdBegin(kind, code, true, {key});
}
async function gdJoin(code){
  if(!CoopM) return; if(GD.s) return gdShow();
  if(!/^[A-Z0-9]{4,6}$/.test(code)){ gdNote(TX('ui.up1-code-bad')); return; }
  const key = gdRoomKey(code);
  if(!gdDeckOk()) return;
  let kind = gdWantLocal() ? 'local' : 'live';
  if(kind === 'live'){
    let res; try{ res = await sbClient.rpc('join_coop_room_v2', {p_code: key}); if(res.error && rpcMissing(res.error)){ GD.server4p = false; res = await sbClient.rpc('join_coop_room', {p_code: key}); } else if(!res.error) GD.server4p = true; }catch(e){ res = {error: e}; }
    if(res && res.error){ const m = String(res.error.message || '');
      if(/friends only/i.test(m)) return gdNote(TX('ui.ar3-friends-only'));
      if(/full/i.test(m)) return gdNote(TX('ui.ar3-full'));
      if(/sign in/i.test(m)) return requireSignIn(TX('ui.ar-group-name'), ()=> gdJoin(code));
      if(/not found/i.test(m)) kind = 'local';
      else return showToast(TX('ui.ar3-live-off'), 'warn'); }
    else GD.roomId = res && res.data;
  }
  GD.typeId = 'hollow';
  gdBegin(kind, code, false, {key});
}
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
function gdLeaveRun(){
  const S = GD.s; if(!S || GD.phase !== 'fight') return gdClose(true);
  S.leave(); gdRunEnded('left'); const won = GD.endInfo && GD.endInfo.cleared > 0;
  if(!won) return gdClose();
  if(matchState && matchState.coop) endMatch({coopKeep: true}); gdShow();
}
async function gdLeaveAsk(){
  const m = matchState; if(await bwConfirm({title: TX('ui.ar3-leave'), body: TX('ui.rp1-leave-run'), okLabel: TX('ui.ar3-leave'), focusCancel: true, centre: true}) && matchState === m && !m.over && !m.resultDecided) gdLeaveRun();
}
function gdPayEnergy(seed){ const was = gdLedger()[seed]; if(was && was.energy != null){ GD.energyPaid = was.energy; return; } GD.energyPaid = spendEnergy(gdCost()) ? gdCost() : 0; gdLedgerSet(seed, {energy: GD.energyPaid}); }
function gdDefsDiffer(){ const st = GD.s.startMsg, was = st && gdLedger()[st.seed >>> 0]; if(was && was.energy && !was.paid){ GD.startSeed = st.seed >>> 0; GD.energyPaid = was.energy; gdEnergyBack(true); } showToast(TX('ui.coop2-defs-differ'), 'warn'); gdClose(true); }
function gdNameOfPeer(id){ const r = GD.s && GD.s.room; const i = r ? r.seats.findIndex(x=> x && x.peerId === id) : -1; return i >= 0 ? gdSeatName(i) : 'Player'; }
function dungeon2Clear(m){
  const a = m.coop.T.lastAdvance, list = (a && a.cleared) || []; if(!list.length) return Promise.resolve();
  list.forEach((c, i)=> setTimeout(()=>{ if(matchState === m) fightSafe(()=> deathVfx(c.uid), 'deathVfx'); }, i * 90));
  return sleep(animMs().death + list.length * 90 + 200);
}
function dungeon2Recycle(m){
  const a = m.coop.T.lastAdvance, r = a && (a.recycled || [])[m.coop.seat]; if(!r || !r.ids.length) return Promise.resolve();
  const exile = r.from === 'exile', from = document.getElementById(exile ? 'deckWidgetBottom' : 'dropDiscard'), to = document.getElementById(exile ? 'dropDiscard' : 'deckWidgetBottom');
  fightSafe(()=> battleToast(TX(exile ? 'ui.dungeon2-exile-back' : 'ui.dungeon2-deck-back', {n: r.ids.length}), 'ok', 'recycle'), 'battleToast');
  const fr = from && from.getBoundingClientRect(), tr = to && to.getBoundingClientRect();
  if(!fr || !tr || !(fr.width > 0) || !(tr.width > 0) || !document.body.animate || reducedMotion() || fxLevel() === 'none') return Promise.resolve();
  const dx = tr.left - fr.left + (tr.width - fr.width) / 2, dy = tr.top - fr.top + (tr.height - fr.height) / 2, k = 1 / Math.max(.25, Number(m.speedMult) || 1);
  return Promise.all(r.ids.map((id, i)=> new Promise(res=>{
    const c = document.createElement('div'); c.className = 'overdraw-fly ' + cardBackClass(id); c.innerHTML = '<span>🌰</span>'; c.setAttribute('aria-hidden', 'true');
    Object.assign(c.style, {left: (fr.left + fr.width / 2 - 28) + 'px', top: (fr.top + fr.height / 2 - 38) + 'px'}); document.body.appendChild(c);
    const an = c.animate([{transform: 'translate(0,0) scale(.85)', opacity: 0}, {transform: `translate(${dx / 2}px, ${dy / 2 - 70}px) scale(1)`, opacity: 1, offset: .45}, {transform: `translate(${dx}px, ${dy}px) scale(.8)`, opacity: .9}],
      {duration: Math.round(620 * k), delay: Math.round(i * 160 * k), easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'both'});
    const end = ()=>{ c.remove(); res(); }; an.onfinish = end; an.oncancel = end; })));
}
function dungeon1StrikeRow(ev){ return ev.type === 'fieldTick' ? (ev.fromSide || '') + ':' + (ev.row || 0) : (ev.side || '') + ':' + (ev.volley ? ev.row || 0 : 0); }
function dungeon1GapMs(ev, nx, current, speed, low){
  if(!raidStrikeEv(ev)) return current;
  const sp = Math.max(0.25, Number(speed) || 1), base = low ? RAID_COLUMN_STAGGER_LOW_MS : RAID_COLUMN_STAGGER_MS;
  const same = raidStrikeEv(nx) && raidStrikerOf(nx) !== raidStrikerOf(ev) && dungeon1StrikeRow(nx) === dungeon1StrikeRow(ev);
  const want = base * (same ? DUNGEON1_PACE.sameRow : DUNGEON1_PACE.nextRow), single = low ? DUNGEON1_PACE.singleBeatLow : DUNGEON1_PACE.singleBeat;
  return Math.max(current, Math.max(18, Math.round(Math.min(want, single) / sp)));
}
function gdMyDone(m){ const S = GD.s; if(!m || !m.coop || !S) return false; return CoopM.seatDone(m.coop.T, m.coop.seat) || Object.values(S.pending).some(p=> p.kind === 'pass' || p.kind === 'play'); }
function gdClaimPlay(uid, side, dropPoint, popts){
  const m = matchState, S = GD.s; if(!m || !m.coop || !S || m.over || m.resolving) return;
  const T = m.coop.T, me = m.players[1], hc = me.hand.find(h=> h.uid === uid), d = hc && gdDefOf(hc.defId);
  const tile = document.querySelector(`.card-tile[data-handuid="${uid}"]`);
  if(!hc) return;
  if(CoopM.unsupportedCard(d)){ denyShake(tile); battleToast(TX('ui.coop2-unsupported'), 'warn'); return; }
  const row = popts && popts.reserve ? Number(popts.reserve) : 0;
  let act;
  if(CoopM.noSlotCard(d)) act = {kind: 'play', uid};
  else { let slot = typeof side === 'number' ? side : null;
    if(slot == null){ const legal = CoopM.rowLegalSlots(T, row, m.coop.seat)  , want = side === 'left' ? -1 : side === 'right' ? 1 : 0;
      const pick = legal.filter(sl=> !want || sl === 0 || Math.sign(sl) === want).sort((a, b)=> Math.abs(a) - Math.abs(b) || a - b); slot = pick.length ? pick[0] : (legal[0] != null ? legal[0] : null); }
    if(slot == null){ denyShake(tile); return; }
    act = {kind: 'play', uid, row, slot}; }
  const r = S.claim(act);
  if(!r || !r.ok){ denyShake(tile);
    const why = r && r.why; battleToast(why === 'cost' ? TX('ui.coop2-need-lumber') : why === 'done' || why === 'pending' ? TX('ui.coop2-one-play') : why === 'taken' || why === 'cell' ? TX('ui.coop2-taken-anon') : TX('ui.coop2-refused'), 'warn'); return; }
  if(tile){ const hr = tile.getBoundingClientRect(); m.coop.origins[uid] = dropPoint ? {x: dropPoint.x, y: dropPoint.y, kind: 'hand'} : {x: hr.left + hr.width / 2, y: hr.top + hr.height / 2, kind: 'hand', fromTile: true, w: hr.width}; }
  if(m.selectedUid === uid) m.selectedUid = null;
  lastBoardSig = {1: null, 2: null}; fightSafe(renderHand, 'renderHand'); fightSafe(renderBoard, 'renderBoard'); fightSafe(updateControlsDisabled); gdRenderCoopBar();
}
function gdClaim(c){
  const m = matchState, S = GD.s; if(!m || !m.coop || !S || m.over || m.resolving) return;
  const r = S.claim(c); if(!r || !r.ok){ if(c.kind === 'pitch') denyShake(document.querySelector(`.card-tile[data-handuid="${c.uid}"]`) || document.getElementById('dropDiscard')); if(r && r.why === 'done' && c.kind === 'pass') return; if(c.kind === 'pitch' && r && r.why === 'pitched') return; battleToast(TX('ui.coop2-refused'), 'warn'); return; }
  fightSafe(renderHand, 'renderHand'); fightSafe(updateControlsDisabled); gdRenderCoopBar();
}
function gdApply(act, T, S){
  const m = matchState;
  if(!m || !m.coop || m.coop.T !== T) return CoopM.applyHeadless(T, act);
  if(act.kind === 'round') return gdRoundOnPage(m);
  const mine = act.seat === m.coop.seat, events = [];
  try{ const st = S && S.room && S.room.seats[act.seat]; if(st && st.cpu && act.kind !== 'round') (GD.cpuLog = GD.cpuLog || []).push({seat: act.seat, kind: act.kind, round: T.round, ms: Math.round(performance.now() - (GD.turnAt || 0))}); }catch(e){}
  const res = CoopM.applyAct(T, act, events);
  if(!res.ok) return res;
  try{
    if(act.kind === 'play'){
      if(mine && res.uid != null && m.coop.origins[act.uid]){ pendingEntranceOrigins.set(String(res.uid), m.coop.origins[act.uid]); delete m.coop.origins[act.uid]; }
      if(mine && res.uid != null) try{ carryCardLook(m, act.uid, res.uid, res.defId); }catch(e){}
      fightSafe(()=> SoundKit.play());
    }
    events.forEach(ev=> fightSafe(()=>{ pushLog(ev); renderVfxForEvent(ev); }, 'coop event ' + ev.type));
    fightSafe(renderBoard, 'renderBoard'); fightSafe(renderHand, 'renderHand'); fightSafe(renderHUD, 'renderHUD'); fightSafe(updateControlsDisabled);
    if(act.kind === 'play' && !mine && res.uid != null) fightSafe(()=> allyPlayFx(res.uid, {row: act.row || 0, mode: 'coop', name: gdSeatName(act.seat), defId: res.defId}), 'allyPlayFx');
    if(act.kind === 'play' && mine && res.uid != null) setTimeout(()=>{ fightSafe(()=> maybeEmote(res.uid, 'summon')); }, 400);
  }catch(e){ try{ console.error('[coop] apply look', e); }catch(_){} }
  gdRenderCoopBar();
  return res;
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
function gdPayMult(cleared, allHuman){
  const left = gdFullPaysLeft(), mult = (left > 0 ? 1 : GD_REPEAT_PAY_MULT) * (allHuman ? GD_DUO_PAY_MULT : 1);
  if(cleared && left > 0) try{ localStorage.setItem(GD_PAY_DAY_KEY, JSON.stringify({day: localDayKey(), n: GD_FULL_PAY_PER_DAY - left + 1})); }catch(e){}
  return mult;
}
function gdPayFloor(d){
  const m = matchState, T = d && d.T; if(!T) return null;
  const key = GD.startSeed + ':run'; if(GD.paid.some(p=> p.key === key)) return GD.paid.find(p=> p.key === key);
  if((gdLedger()[GD.startSeed] || {}).paid){ const p0 = {key, idx: T.floorIdx, won: false, dealt: 0, gold: 0, dust: 0, rank: null}; GD.paid.push(p0); return p0; } gdLedgerSet(GD.startSeed, {paid: 1});
  const run = CoopM.runPay(T.typeId, T.partLog || []), last = (T.partLog || []).find(r=> r.idx === T.floorIdx) || {};
  const c = gdRoomCounts(), payMult = m && m.adminWin ? 1 : gdPayMult(run.cleared, !!(c && c.size >= 2 && c.humans === c.size));
  const pay = Object.assign({key, idx: T.floorIdx, won: run.cleared, dealt: last.dealt || 0, run, payMult}, econPayAll('coopDungeon', {gold: Math.round(run.gold * payMult), dust: Math.round(run.dust * payMult)}), {rank: last.rank || null});
  if(m && m.adminWin){ pay.gold = pay.dust = 0; pay.admin = true; }
  else { if(pay.gold > 0) grantCurrency('gold', pay.gold); if(pay.dust > 0) grantCurrency('dust', pay.dust);
    const band = run.won ? (run.cleared ? 1 : run.factor / (run.won / run.total)) : 0;
    try{ const pool = CoopM.cardPool(T.typeId, getCardDefs());
      (T.partLog || []).filter(r=> r.won).forEach(r=>{ if(pay.card || !pool.length) return; const chance = (RaidM && RaidM.raidFightDropChance ? RaidM.raidFightDropChance({killed: true, survived: true, rank: r.rank}) : 0) * band;
        if(Math.random() < chance){ const id = pool[Math.floor(Math.random() * pool.length)]; unlockCardForPlayer(id, 'groupDungeon'); pay.card = id; } }); }catch(e){}
    if(run.cleared) try{ const egg = rollEggDrop({kind: 'raidWin', deck: CoopM.floorDef(T.typeId, T.floorIdx).deck}, null, true); if(egg) pay.egg = egg; }catch(e){} }
  GD.paid.push(pay); return pay;
}
function gdClose(silent, keepRun){
  const S = GD.s;
  if(S && S.T && GD.phase === 'fight' && !keepRun && !S.T.over){ try{ S.leave(); }catch(e){} gdRunEnded('left'); }
  if(S && S.isHost && GD.kind === 'local' && GD.code) gdLocalFree(gdRoomKey(GD.code));
  const toArena = !silent && !!S && (GD.phase === 'end' || GD.phase === 'floorEnd' || GD.phase === 'fight');
  if(S){ try{ S.leave(); }catch(e){} if(GD.kind === 'live' && GD.roomId && GD.server4p) try{ sbClient.rpc('leave_coop_room', {p_room: GD.roomId}).then(()=>{}, ()=>{}); }catch(e){} if(GD.kind === 'live' && S.isHost && GD.roomId && S.room && S.room.status === 'lobby') try{ sbClient.from('coop_rooms').update({status: 'closed', updated_at: new Date().toISOString()}).eq('id', GD.roomId).then(()=>{}, ()=>{}); }catch(e){} }
  clearTimeout(GD.joinTimer); GD.s = null; GD.hub = null; GD.phase = 'closed'; GD.roomId = null; gdRewardsClose();
  gdHide(); const bar = document.getElementById('coopBar'); if(bar) bar.remove();
  if(matchState && matchState.coop) endMatch({coopKeep: true, keepResume: !!keepRun});
  try{ const body = document.getElementById('playSubBody'); if(body && currentTab === 'play' && playSubTab === 'dungeons' && !matchState) renderDungeonsSubTab(body); }catch(e){}
  if(toArena){ try{ const mid = gdMapId(GD.typeId); if(mid){ conquestSelectedMap = mid; conquestSelectedNodeKey = null; conquestWorldView = false; } playSubTab = 'conquest'; }catch(e){} try{ exitConquestImmersive(); }catch(e){} try{ if(currentTab !== 'play') switchTab('play'); else renderPlay(); }catch(e){} }
}
function gdHide(){ const ov = document.getElementById('gdOverlay'); if(ov){ ov.hidden = true; ov.innerHTML = ''; } document.body.classList.remove('gd-open'); }
function gdRender(){
  const ov = document.getElementById('gdOverlay'); if(!ov || ov.hidden) return;
  const S = GD.s;
  const html = !S ? '' : GD.phase === 'connecting' ? gdConnectingHTML() : GD.phase === 'lobby' ? gdLobbyHTML() : GD.phase === 'floorEnd' ? gdFloorEndHTML() : GD.phase === 'end' ? gdEndHTML() : '';
  ov.innerHTML = `<div class="gd-shell gd-phase-${GD.phase}">${html}</div>`;
}
function gdKindLine(){ const k = GD.kind; return `<span class="gd-kind gd-kind-${k}">${escapeHtml(TX(k === 'live' ? 'ui.ar3-live-tag' : k === 'solo' ? 'ui.ar3-solo-tag' : 'ui.ar3-local-tag'))}</span>`; }
function gdFriendsHTML(){
  let list = []; try{ list = socialBuckets().friends; }catch(e){}
  if(!list.length) return `<p class="gd-note">✉️ ${escapeHtml(TX('ui.ar3-no-friends'))}</p>`;
  return `<div class="gd-friends"><b>✉️ ${escapeHtml(TX('ui.ar3-invite'))}</b>${list.slice(0, 12).map(f=> `<span class="gd-friend">${Social.online.has(f.other.id) ? '🟢' : '⚪'} ${escapeHtml(f.other.display_name || 'Player')} <button type="button" class="btn small" data-gd-act="invite" data-id="${escapeAttr(f.other.id)}" data-name="${escapeAttr(f.other.display_name || 'Player')}">${escapeHtml(TX('ui.ar3-invite-btn'))}</button></span>`).join('')}</div>`;
}
function gdRowLabel(m, r){ const s = CoopM.seatOfRow(m.coop.T.typeId, r); return s == null ? '' : (s === m.coop.seat ? TX('ui.coop2-row-yours') : TX('ui.coop2-row-of', {name: gdSeatName(s)})); }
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
function gdRewardsClose(){ document.querySelectorAll('.gd-rw-overlay').forEach(e=> e.remove()); chest1Stop(); }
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
function cardRewardsClaimed(){ try{ const raw = localStorage.getItem(CARD_REWARD_CLAIMED_KEY); if(raw) return new Set(JSON.parse(raw)); }catch(e){}
  const s0 = new Set((loadConquestProgress().completed||[])); try{ localStorage.setItem(CARD_REWARD_CLAIMED_KEY, JSON.stringify([...s0])); }catch(e){} return s0; }
function cardRewardGotMap(){ try{ const o = JSON.parse(localStorage.getItem(CARD_REWARD_GOT_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } }
function cardRewardGotIds(nid){ const a = cardRewardGotMap()[nid]; return Array.isArray(a) ? a : []; }
function cardRewardIsGot(nid, id){ return cardRewardsClaimed().has(nid) || cardRewardGotIds(nid).includes(id); }
function rankEmblemHTML(rank, cls){ return rank ? `<span class="rank-hex rank-${escapeAttr(rank)} ${cls || ''}" role="img" aria-label="${escapeAttr(TX('ui.rw-needs-rank', {rank}))}"><i aria-hidden="true"></i><b aria-hidden="true">${escapeHtml(rank)}</b></span>` : ''; }
function teachingKeyOf(id){ const d = getCardDefs()[id] || {}; return TEACH_KEYS.find(k=> d.effects && d.effects[k] != null) || null; }
function swapOutAllowed(outId, newId, chosen){
  const defs = getCardDefs(), o = defs[outId], d = defs[newId]; if(!o || !d || outId === newId || o.isLeader || o.hero) return false;
  if(swapRarityIndex(o.rarity) > swapRarityIndex(d.rarity)) return false;
  { const after = Object.assign({}, myDeckCounts); after[outId] = (after[outId]||0) - 1; if(deckRankBlockFor(after, newId, defs, deckLeaderIds())) return false; }
  if((myDeckCounts[newId]||0) >= deckCopyLimit(newId, defs)) return false;
  return !!chosen || starterDeckCardIds().has(outId) || (o.attack||0) + (o.health||0) <= 3 || o.rarity === 'starter' || o.rarity === 'basic' || !!o.tutorial;
}
function weakestDeckCard(exceptId, opts){
  const defs = getCardDefs(), ids = Object.keys(myDeckCounts).filter(k=> myDeckCounts[k] > 0 && defs[k] && k !== exceptId && !defs[k].isLeader && (!exceptId || (swapOutAllowed(k, exceptId) && swapClearlyBetter(defs[exceptId], defs[k], opts))));
  const one = d=> (d.attack||0) <= 1 || (d.health||0) <= 1 ? 0 : 1;
  return ids.sort((a, b)=> one(defs[a]) - one(defs[b]) || ((defs[a].attack||0) + (defs[a].health||0)) - ((defs[b].attack||0) + (defs[b].health||0)) || (defs[a].cost||0) - (defs[b].cost||0))[0] || null;
}
function swapMuchBetterOn(){ try{ return furthestMapReached() >= SWAP_MUCH_BETTER_FROM_MAP; }catch(e){ return false; } }
function swapClearlyBetter(d, o, opts){
  if(!d || !o || d.id === o.id || typeof d.attack !== 'number' || typeof o.attack !== 'number') return false;
  if(!(opts && opts.anyCost) && swapCostBracket(d) > swapCostBracket(o)) return false;
  if((+d.wait || 0) > (+o.wait || 0)) return false;
  const a = swapStrength(d), b = swapStrength(o); if(!(a > b)) return false;
  if(!(opts && opts.legacy) && swapMuchBetterOn()) return a - b >= Math.max(SWAP_MUCH_BETTER_MIN_GAIN, b * SWAP_MUCH_BETTER_MARGIN);
  return strictlyDominates(d, o) || a - b >= Math.max(1, b * SWAP_CLEAR_MARGIN);
}
function openDeckSwapSheet(outId){
  const el = document.createElement('div'); el.className = 'deck-swap'; const skip = [];
  const card = (id, cls, label)=> `<figure class="ds2-card ${cls}"><figcaption>${escapeHtml(label)}</figcaption>${cardTileHTML(getCardDefs()[id], {inPlay:true, size:'full'})}</figure>`;
  const pair = s=> `<div class="ds2-pair">${card(s.out, 'is-out', TX('ui.deck2-out'))}<span class="ds2-arrow" aria-hidden="true">→</span>${card(s.in, 'is-in', TX('ui.deck2-in'))}</div>`;
  const btn = (act, key, cls)=> `<button type="button" class="btn ${cls}" data-ds="${act}">${escapeHtml(TX(key))}</button>`;
  let cur = null, undo = null;
  const draw = ()=>{ cur = deckSwapSuggestion(outId, skip);
    el.innerHTML = cur.none ? `<p class="ds2-why">${escapeHtml(TX(skip.length ? 'ui.deck2-no-more' : 'ui.deck2-none'))}</p>`
      : pair(cur) + `<p class="ds2-why">${escapeHtml(TX('ui.deck2-why-' + cur.reason))}</p><div class="ds2-acts">${btn('swap', 'ui.deck2-swap', 'primary')}${btn('next', 'ui.deck2-next', '')}</div>`; };
  el.addEventListener('click', e=>{ const b = e.target.closest('[data-ds]'); if(!b) return; const act = b.dataset.ds;
    if(act === 'next'){ skip.push(cur.key); draw(); }
    else if(act === 'swap'){ undo = deckSwapApply(cur); el.innerHTML = pair(cur) + `<p class="ds2-why" role="status">✓ ${escapeHtml(TX('ui.deck2-swapped'))}</p><div class="ds2-acts">${btn('undo', 'ui.deck2-undo', '')}</div>`; }
    else if(act === 'undo'){ undo(); draw(); }
    const f = el.querySelector('[data-ds]'); if(f) f.focus(); });
  draw();
  return bwSheet({title: TX('ui.deck2-suggest'), body: el});
}
function swapEligibleDef(d){ return !!(d && !d.token && !d.test && !d.hero && !d.isLeader && !isEggRewardCard(d)   && (!d.cardType || d.cardType === 'unit') && d.id !== 'wandering-traveller' && typeof d.attack === 'number' && (d.health || 0) > 0); }
function queueDeckSwap(item){
  if(!item || !item.id) return; pendingDeckSwap = pendingDeckSwap || [];
  const had = pendingDeckSwap.find(x=> (typeof x === 'string' ? x : x.id) === item.id);
  if(had && typeof had === 'object'){ if(item.forced) Object.assign(had, item); return; }
  if(had) return;
  pendingDeckSwap.push(item);
}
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
function pl1SwappedOut(){ try{ return new Set(JSON.parse(localStorage.getItem(PL1_SWAPPED_OUT_KEY) || '[]')); }catch(e){ return new Set(); } }
function pl1NoteSwappedOut(id){ try{ const s0 = pl1SwappedOut(); s0.add(id); localStorage.setItem(PL1_SWAPPED_OUT_KEY, JSON.stringify([...s0].slice(-200))); }catch(e){} }
function openSweepMenu(anchor, map, node, energyCost, body, how){
  document.getElementById('sweepMenu')?.remove();
  const dgKeys = isDailyDungeonMap(map) ? dungeonTicketsLeft() : null;
  const most = Math.max(0, Math.min(20, Math.floor(currentEnergy() / energyCost), dgKeys != null ? dgKeys : Infinity)), idle = idleSweepTarget(), idleHere = idle && idle.mapId === map.id && idle.nodeKey === node.key;
  const opts = [...new Set([1, 3, 5, 10, most].filter(n=> n >= 1 && n <= most))].sort((a, b)=> a - b);
  const m = document.createElement('div'); m.id = 'sweepMenu'; m.className = 'sweep-menu'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'Auto-sweep');
  m.innerHTML = `<div class="sm-q">🧹 Auto-sweep how many times?</div><div class="sm-opts">${opts.length ? opts.map(n=> `<button type="button" class="btn small ${n === most ? 'primary' : ''}" data-sweepn="${n}">${n === most && n > 1 ? `All ${n}` : n + '×'}</button>`).join('') : dgKeys === 0 ? `<span class="panel-sub sm-nokeys">🗝️ ${escapeHtml(dungeonNoKeysText())}</span>` : `<span class="panel-sub">Needs ${energyCost}⚡ a run.</span>`}</div>
    <div class="sm-foot">${energyCost}⚡ a run${dgKeys != null ? ` · <span>${escapeHtml(TX('ui.sweep-key-a-run', {n: dgKeys}))}</span>` : ''  }${autoTier('idleSweep') && !(how && how.noIdle) ? ` · <label class="cnp-idle"><input type="checkbox" id="smIdle" ${idleHere ? 'checked' : ''}> Keep auto-sweeping here</label>` : ''}</div>`;
  document.body.appendChild(m);
  const r = anchor.getBoundingClientRect(); m.style.left = Math.max(8, Math.min(innerWidth - m.offsetWidth - 8, r.left + r.width/2 - m.offsetWidth/2)) + 'px'; m.style.top = (r.bottom + 8) + 'px';
  const close = ()=>{ m.remove(); document.removeEventListener('pointerdown', away, true); };
  const away = e=>{ if(!m.contains(e.target) && e.target !== anchor) close(); };
  setTimeout(()=> document.addEventListener('pointerdown', away, true), 0);
  m.querySelectorAll('[data-sweepn]').forEach(b=> b.onclick = ()=>{ const n = +b.dataset.sweepn; close(); anchor.disabled = true; anchor.textContent = 'Auto-sweeping…';
    setTimeout(()=>{ const r2 = runSweep(map.id, node.key, n); if(how && how.after) how.after(); else renderConquestSubTab(body); if(r2) showSweepResults(r2, map.id, node.key); }, 30); });
  const ib = m.querySelector('#smIdle'); if(ib) ib.onchange = ()=>{ setIdleSweepTarget(ib.checked ? map.id : null, node.key); showToast(ib.checked ? TX('toast.keep-auto-sweeping-here-spare-energy') : TX('toast.stopped-auto-sweeping-here'), 'ok'); };
}
function mapBossMarkSeen(seen, id){ try{ seen[id] = 1; localStorage.setItem(MAP_BOSS_SEEN_KEY, JSON.stringify(seen)); }catch(e){} }
function openMapSheet(map, node, body){
  const key = node.key; let fought = false, details = false;
  const sh = bwSheet({title: map.name || '', body: fightSheetHTML(map, node, {id: 'mapSheetFight'}), actions: [{label: _t('Details'), ghost: true, keepOpen: false, onClick: ()=>{ details = true; }}],
    onClose: ()=>{ if(fought || matchState) return; if(details){ conquestDetailsKey = key; } else if(conquestSelectedNodeKey === key) conquestSelectedNodeKey = null; if(currentTab === 'play') try{ renderConquestSubTab(body); }catch(e){} }});
  const fb = sh.el.querySelector('#mapSheetFight'); if(fb) fb.addEventListener('click', ()=>{ fought = true; sh.close(); startConquestMatch(map.id, key, {stage: true}); });
  storyBossPrefetch(map.id, node);
}
function raidBossIconHTML(b, fallback){ const art = raidBossArt(b); return art ? `<img class="raid-boss-art" src="${escapeAttr(art)}" alt="">` : ((b && b.icon) || fallback || '🐲'); }
function saveRaidAttempts(list){ try{ localStorage.setItem(RAID_ATTEMPTS_KEY, JSON.stringify(list)); }catch(e){} }
function raidRespawnAt(def, state, cycleMs){ if(state && Number(state.respawnAt) > 0) return Number(state.respawnAt); const c = Number(state && state.cycle) || 0; return (c + 1) * (cycleMs || RaidM.CYCLE_MS); }
function raidSpanText(ms){ ms = Math.max(0, ms); const d = Math.floor(ms / 86400000), h = Math.floor(ms % 86400000 / 3600000), mi = Math.floor(ms % 3600000 / 60000);
  return d ? `${d}d ${h}h` : h ? `${h}h ${mi}m` : `${Math.max(1, mi)}m`; }
function raidRespawnHTML(def, state, cycleMs, cls){ const at = raidRespawnAt(def, state, cycleMs); let when = ''; try{ when = new Date(at).toLocaleString([], {weekday:'short', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'}); }catch(e){ when = new Date(at).toString(); }
  return `<span class="${cls || 'r2-days'} r2-respawn" title="${escapeAttr(TX('ui.raid-respawn-title', {when}))}">${escapeHtml(TX('ui.raid-returns-in', {name: (def && def.name) || 'The raid', span: raidSpanText(at - Date.now())}))}</span>`; }
function settleOfflineRaidAfterMatch(m){
  const dealt = Math.max(0, (m.raidCastleStart||0) - Math.max(0, m.players[2].hq.hp));
  const attempt = {bossId: m.raidBoss.id, cycle: m.raidCycle, owner: myGhostOwnerId(), name: (myProfile && myProfile.name) || 'You', avatar: loadAvatar(), deck: Object.assign({}, myDeckCounts), damage: dealt, won: m.winner===1, at: Date.now(), source:'player'};
  saveRaidAttempts(Ghosts.recordRaidAttempt(loadRaidAttempts(), attempt));
  livePushRaidAttempt(attempt, ok=>{ if(!ok) return; const list = loadRaidAttempts(); const mine = list.find(x=> x.at===attempt.at && x.bossId===attempt.bossId); if(mine){ mine.pushed = true; saveRaidAttempts(list); } const k = attempt.bossId+':'+attempt.cycle; if(LiveData.raid[k]){ LiveData.raid[k].rows.push(Object.assign({}, attempt, {owner: cloudUserId, live:true})); } _raidStateCache = null; });
  _raidStateCache = null;
  const after = currentOfflineRaid();
  m.raidDamageDealt = dealt;
  bumpQuestCounter('raidDamage', dealt);
  m.raidRemainingAfter = after ? after.remaining : 0;
  const strength = m.raidBoss.strength || 1;
  const g = econPay('raids', 'gold', Math.round(dealt/4) + (m.winner===1 ? 20 + strength*8 : 0)), d = econPay('raids', 'dust', 3 * (Math.round(dealt/25) + (m.winner===1 ? 3 + strength : 0)));
  if(g>0) grantCurrency('gold', g);
  if(d>0) grantCurrency('dust', d);
  m.raidRewardEarned = {gold:g, dust:d};
}
function raidTabLabel(){ const live = liveRaidDefs(); return live.length >= 2 ? 'Raids' : (live[0] && live[0].name) || 'Raid'; }
async function liveRefreshRaidParts(raidId, cycle){
  if(!sbClient || LiveData.available===false) return false;
  const key = raidId+':'+cycle, cur = liveRaidParts[key];
  if(cur && Date.now() - cur.at < 60*1000) return false;
  liveRaidParts[key] = Object.assign({}, cur || {}, {at: Date.now(), rows: cur ? cur.rows : []});
  try{
    const inst = myRaidInstance({id: raidId}, cycle), data = []; let error = null;
    const since = net1RaidSince(cur, inst, Date.now());
    for(let from = 0; from < RAID_LIVE_MAX_ROWS; from += RAID_LIVE_PAGE){
      let q = sbClient.from('raid_week_attempts').select('id, boss_id, owner_id, display_name, damage, fought_at').eq('cycle', cycle);
      q = inst > 1 ? q.like('boss_id', raidId + ':%@' + inst) : q.like('boss_id', raidId + ':%').not('boss_id', 'like', '%@%');
      if(since) q = q.gte('fought_at', since);
      const res = await q.order('fought_at', {ascending:true}).order('id', {ascending:true}).range(from, from + RAID_LIVE_PAGE - 1);
      if(res.error){ error = res.error; break; } (res.data || []).forEach(r=> data.push(r)); if(!res.data || res.data.length < RAID_LIVE_PAGE) break;
    }
    if(error && !data.length){ if(liveTableMissing(error)) LiveData.available = false; if(!cur || !cur.full){ liveRaidParts[key].failed = (Number(liveRaidParts[key].failed) || 0) + 1; return true; } return false; }
    LiveData.available = true;
    const got = (data||[]).map(r=>{ const k = RaidM.parsePartKey(r.boss_id); return {raidId, part: k.part, instance: k.instance, cycle, owner: r.owner_id, name: r.display_name, contribution: r.damage, at: Date.parse(r.fought_at)||0, live:true, sid: r.id}; });
    const rows = since ? net1RaidMerge(cur.rows, got) : got;
    liveRaidParts[key] = {at: Date.now(), rows, inst, full: since ? cur.full : Date.now(), maxAt: rows.reduce((m, r)=> r.sid && r.at > m ? r.at : m, 0)};
    try{ await Promise.all([liveRefreshRaidRestarts(raidId, cycle), liveRaidInstance({id: raidId}, cycle, false)]); }catch(e){}
    if(myRaidInstance({id: raidId}, cycle) !== inst) liveRaidParts[key].at = 0;
    return true;
  }catch(e){ if(!cur || !cur.full){ liveRaidParts[key].failed = (Number(liveRaidParts[key].failed) || 0) + 1; return true; } return false; }
}
async function liveRefreshRaidRestarts(raidId, cycle){
  if(typeof sbClient === 'undefined' || !sbClient) return false;
  const key = raidId + ':' + cycle, cur = liveRaidRestarts[key];
  if(cur && Date.now() - cur.at < 60*1000) return false;
  liveRaidRestarts[key] = {at: Date.now(), rows: cur ? cur.rows : [], ok: cur ? cur.ok : false};
  try{
    const { data, error } = await sbClient.from('raid_restarts').select('instance, restarted_at').eq('raid_id', raidId).eq('cycle', cycle).limit(200);
    if(error) return false;
    const rows = (data || []).map(r=> ({instance: r.instance == null ? null : (r.instance | 0), at: Date.parse(r.restarted_at) || 0}));
    const changed = JSON.stringify(rows) !== JSON.stringify(cur ? cur.rows : []);
    liveRaidRestarts[key] = {at: Date.now(), rows, ok: true};
    return changed;
  }catch(e){ return false; }
}
function setMyRaidInstance(def, cycle, n){ const m = raidInstanceMap(); m[def.id + ':' + cycle] = Math.max(1, n | 0);
  Object.keys(m).forEach(k=>{ if(+k.split(':').pop() < cycle - 2) delete m[k]; }); try{ localStorage.setItem(RAID_INSTANCE_KEY, JSON.stringify(m)); }catch(e){} }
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
function raidAutoOpen(def){ return !!(def && RaidM && RaidM.autoUnlocked(raidAutoDone(), def.id)); }
function raidNoTicketsText(){ const ms = msUntilNextRaidPointTick(); return TX('toast.raid-no-tickets', {span: raidSpanText(ms == null ? 0 : ms)}); }
function payRaidAttempt(def, partId, st){
  const c = RaidM.attemptCost(def, partId, st && st.stage);
  if(c.tickets && currentRaidPoints() < c.tickets){ showToast(raidNoTicketsText(), 'error'); return null; }
  if(!spendEnergy(c.energy)){ energyShortToast(c.energy); return null; }
  if(c.tickets) spendRaidPoint(c.tickets);
  try{ liveRaidInstance(def, st ? st.cycle : RaidM.cycleOf(Date.now()), true).catch(()=>{}); }catch(e){}
  return c;
}
function raidRowsRead(def, cycle){ const c = liveRaidParts[def.id + ':' + cycle]; if(c && c.full) return 'yes'; return typeof sbClient !== 'undefined' && sbClient && LiveData.available !== false && !(c && c.failed >= RAID_READ_TRIES) ? 'wait' : 'no'; }
function raidStageFieldRules(k){
  const f = fieldEffectById(k) || FIELD_EFFECTS.find(x=> x.rules && Object.keys(x.rules)[0] === k);
  return f && f.rules ? Object.assign({}, f.rules) : null;
}
function raidStageFieldName(k){ try{ const row = fieldConditionRows({[k]: true})[0]; return row ? String(row.name).replace(/ · .*$/, '') : ''; }catch(e){ return ''; } }
function raidBarsHTML(ps, o){ o = o || {};
  const p = ps.def, bars = Math.max(1, p.bars|0), total = ps.total || bars * (p.barHp||0), left = Math.max(0, Math.ceil(ps.remaining));
  const frac = total ? Math.max(0, Math.min(1, ps.remaining / total)) : 0, phase = raidPhaseOf(ps);
  const ticks = bars > 1 ? Array.from({length: bars - 1}, (_, i)=> `<i class="rp-tick" style="left:${((i + 1) / bars * 100).toFixed(3)}%"></i>`).join('') : '';
  const tip = bars > 1 ? `${p.name} has ${bars} phases of ${(p.barHp||0).toLocaleString(raidLocale())} HP: the marks on its bar. Phase ${phase} of ${bars} now.` : '';
  return `<div class="rp-bars is-single" role="meter" aria-label="${escapeAttr(p.name)} health" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${left}"${tip ? ` title="${escapeAttr(tip)}"` : ''}><span class="rp-bar"><span style="width:${(frac*100).toFixed(2)}%"></span>${ticks}</span></div>
    <div class="rp-legend"><span class="rp-left">❤️ <b>${left.toLocaleString(raidLocale())}</b> / ${total.toLocaleString(raidLocale())} <small>HP left</small></span>${bars > 1 && !o.simple ? `<span class="rp-phase" title="${escapeAttr(tip)}">Phase ${phase} of ${bars}</span>` : ''}</div>`;
}
function raidClaimKey(def, c, gen, inst){ return def.id + ':' + c + (gen ? ':g' + gen : '') + (inst > 1 ? ':i' + inst : ''); }
function raidShardName(def){ return (def && def.shardName) || TX('ui.rc-shard-name', {name: String((def && (def.name || def.id)) || '').replace(/^the\s+/i, '')}); }
function raidShardIcon(def){ return (def && def.shardIcon) || '🏆'; }
function grantRaidShards(raidId, n){
  if(!raidId || !(n > 0)) return 0;
  myCurrencies.raidShards = Object.assign({}, myCurrencies.raidShards || {}); myCurrencies.raidShards[raidId] = raidShardsOf(raidId) + Math.round(n);
  saveCurrencies(); return Math.round(n);
}
function raidFightCardDrop(def, o){
  const chance = RaidM.raidFightDropChance ? RaidM.raidFightDropChance(o || {killed: true}) : 1;
  if(!(Math.random() < chance)) return null;
  const pools = raidRewardPools(def || {});
  if(pools.raid.length && Math.random() < RaidM.RAID_CARD_DROP_CHANCE){ const got = RaidM.rollRaidRewardCards({cards:0, raidCardChance:1}, pools); if(got.raid[0]){ unlockCardForPlayer(got.raid[0], 'cardDrop'); return got.raid[0]; } }
  const want = cardDropRarity('raidWin'), exact = pools.pack.filter(id=> pools.rarityOf(id) === want);
  const got = RaidM.rollRaidRewardCards({cards:1}, Object.assign({}, pools, {pack: exact.length ? exact : pools.pack}));
  const id = got.pack[0]; if(id){ unlockCardForPlayer(id, 'raidReward'); return id; }
  return null;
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
function raidClaimScreenReady(){ return !!(typeof document !== 'undefined' && document.body && window.FX && window.FX.F && typeof window.FX.F.raidClaimScreen === 'function'); }
function raidClaimScreenSpec(def, claim, all, cardsGot, xp, shards){
  const rw = claim.reward, defs = getCardDefs(), name = def.name || '', rewards = [];
  rewards.push({kind:'xp', icon:'⭐', amount:'+' + xp, label:TX('results.raid-claim-xp'), weight:1});
  Object.entries(all).forEach(([k, v])=>{ if(!(v > 0) || !CURRENCY_META[k]) return;
    rewards.push({kind:'currency', id:k, icon:CURRENCY_META[k].glyph, amount:'+' + v.toLocaleString(raidLocale()), label:CURRENCY_META[k].label, weight:RAID_CLAIM_CUR_WEIGHT[k] || 2}); });
  if(shards > 0) rewards.push({kind:'currency', id:'raidShards', icon: raidShardIcon(def), amount:'+' + shards.toLocaleString(raidLocale()), label: raidShardName(def), weight:3});
  (cardsGot || []).forEach(c=>{ const id = typeof c === 'string' ? c : c.id, from = typeof c === 'string' ? 'raid' : c.from, d = defs[id]; if(!d) return;
    const ci = raidRewardCardInfo(id, from) || {};
    rewards.push({kind:'card', id, icon:cardTileHTML(d, {inPlay:true}), amount:'', label: raidRewardFromLabel(from), name: ci.name || d.name || id, rarity: ci.rarity || '', rarityColor: ci.color || '', open: id, tip: ci.tip || '', weight:RAID_CLAIM_CARD_WEIGHT[d.rarity || 'common'] || 3}); });
  if(rw.extra && rw.extra.title) rewards.push({kind:'title', icon:'🏷️', amount:`“${rw.extra.title}”`, label:TX('results.raid-claim-title'), weight:5});
  const kill = rw.kind === 'kill';
  const rk = claim.rank && claim.rank.rank ? {letter: claim.rank.rank, emblem: !!claim.rank.won, label: TX('results.raid-rank', {rank: claim.rank.rank}), tip: claim.rank.won ? TX('results.raid-rank-won-tip') : TX('results.raid-rank-tip')} : null;
  return {kind: kill ? 'kill' : 'compensation', tier: rw.tier, contribution: claim.mine || 0, boss:{name, art: raidBossArt(def), icon: def.icon || '🐙'}, rewards, rank: rk,
    totalRankHTML: `<small class="fix3-rcs-total-lbl">${escapeHtml(TX('ui.fix3-overall-raid-rank'))}</small>${raidTotalRankBadgeHTML(claim.mine || 0, {none: true})}`,
    text:{kicker:TX('results.raid-claim-kicker'), title: kill ? TX('results.raid-claim-fell', {name}) : TX('results.raid-claim-held', {name}),
      sub: kill ? TX('results.raid-claim-sub-kill') : TX('results.raid-claim-sub-comp'), tier: raidClaimTierLabel(rw.tier) + (rw.leading ? ' · ' + TX('results.raid-leading') : rw.strong ? ' · ' + TX('results.raid-strong') : ''), damage:TX('results.raid-claim-damage'),
      collect:TX('results.raid-claim-collect'), skip:TX('results.tap-to-skip')}};
}
function showRaidClaimScreen(spec){
  if(!raidClaimScreenReady()) return Promise.resolve();
  const calm = reducedMotion() || !fxAtLeast('med') || !hasGsap();
  try{ return window.FX.F.raidClaimScreen(spec, {calm, locale: raidLocale(), openCard: openRaidRewardCard, covered: raidRewardCardOpen  , sound:(n, ...a)=>{ try{ if(typeof SoundKit[n] === 'function') SoundKit[n](...a); }catch(e){} }}); }catch(e){ console.warn('raid claim screen', e); return Promise.resolve(); }
}
function raidRewardFromLabel(from){ return from === 'pack' ? TX('results.rc-claim-pack-card') : from === 'faction' ? TX('results.rc-claim-faction-card') : TX('results.raid-claim-card'); }
function raidRewardCardInfo(id, from){
  const d = getCardDefs()[id]; if(!d) return null;
  const r = rarityDef(d.rarity || 'common') || {}, name = d.name || id, rarity = r.label || d.rarity || '', fromLabel = raidRewardFromLabel(from);
  return {d, name, rarity, color: r.color || '', fromLabel, aria: [name, rarity, fromLabel].filter(Boolean).join(' · '), tip: TX('results.rw3-card-open')};
}
function raidDropFrom(m, id){ try{ return m && m.raidDef && raidCardIds(m.raidDef).includes(id) ? 'raid' : 'pack'; }catch(e){ return 'pack'; } }
function openRaidRewardCard(id){
  if(!id || !getCardDefs()[id]) return;
  try{ openCardDetail(id); }catch(e){ return; }
  const ov = document.getElementById('cardDetailOverlay'); if(!ov || ov.hidden || !document.querySelector('.fxf-rcs')) return;
  ov.classList.add('rw3-over');
  const mo = new MutationObserver(()=>{ if(ov.hidden){ ov.classList.remove('rw3-over'); mo.disconnect(); } }); mo.observe(ov, {attributes:true, attributeFilter:['hidden']});
}
function raidRewardCardOpen(){ const ov = typeof document !== 'undefined' && document.getElementById('cardDetailOverlay'); return !!(ov && !ov.hidden && ov.classList.contains('rw3-over')); }
function raidTicketChipHTML(tickets, nextMs){
  return `<span class="r3-chip r3-tickets${tickets <= 0 ? ' is-empty' : ''}${tickets > RAID_POINTS_MAX ? ' is-over'   : ''}" title="${escapeAttr(TX('ui.raid-tickets-tip', {cap: RAID_POINTS_MAX}))}"><small>${escapeHtml(TX('ui.raid-tickets'))}</small><b>${tickets}/${RAID_POINTS_MAX} 🎫</b>${nextMs != null ? `<small class="r3-next">${escapeHtml(TX('ui.raid-ticket-next', {span: raidSpanText(nextMs)}))}</small>` : ''}</span>`;
}
function raidClaimRowHTML(c, i, raidId){
  const kill = c.reward.kind === 'kill';
  return `<div class="r2-claim">🎁 ${escapeHtml(kill ? TX('ui.raid-claim-kill') : TX('ui.raid-claim-held'))}${c.reward.strong ? ` <span class="r2-strong">${escapeHtml(TX(c.reward.leading ? 'ui.raid-leading' : 'ui.raid-strong'))}</span>` : ''}${c.rank ? ' ' + raidRankBadgeHTML(c.rank.rank, c.rank.won) : ''}${raidTotalRankBadgeHTML(c.mine) ? ' ' + raidTotalRankBadgeHTML(c.mine) : ''  } <button type="button" class="btn small primary" data-raid-claim="${i}"${raidId ? ` data-raid-id="${escapeAttr(raidId)}"` : ''}>${escapeHtml(TX('ui.raid-claim'))}</button></div>`;
}
function trenchAttackText(a){
  return a.pattern==='column' ? `${escapeHtml(a.name||'Column attack')}: ${a.trenchDmg != null ? a.trenchDmg : (a.dmg||0)  } to a whole column every ${a.every} turn${a.every===1?'':'s'} (telegraphed)`
       : a.pattern==='frontRow' ? `${escapeHtml(a.name||'Sweep')}: ${a.dmg} to every card in the front row every ${a.every} turn${a.every===1?'':'s'}` : escapeHtml(a.name||a.id);
}
function openTrenchSetup(def, partId){
  const st = currentRaidStateFor(def);
  const f = RaidM.fightFor(def, st, partId);
  const cfg = TrenchM.trenchConfig(def, f.part, st.stage);
  cfg.wallHp = brambleHp(guildScaledBramble(cfg.wallHp, 0));
  if(cfg.castleHp) cfg.castleHp = brambleHp(cfg.castleHp);
  const seed = (Math.floor(Math.random()*0xFFFFFFFF))>>>0;
  let allies = trenchAllies(def, [], seed);
  let overlay = document.getElementById('trenchOverlay');
  if(!overlay){ overlay = document.createElement('div'); overlay.id = 'trenchOverlay'; overlay.className = 'modal-overlay'; document.body.appendChild(overlay); }
  const close = ()=>{ overlay.hidden = true; overlay.innerHTML = ''; };
  const cost = def.cost || {};
  const rules = [];
  cfg.attacks.forEach(a=> rules.push(trenchAttackText(a)));
  if(cfg.entities.length) rules.push(`${cfg.entities.map(e=> escapeHtml(e.name)).join(' / ')} guard it${cfg.shieldWhileEntities ? ' — its bramble can’t be hit until they fall' : ''}`);
  if(cfg.rules.waitDelta) rules.push(`Your units enter with +${cfg.rules.waitDelta} Wait`);
  if(cfg.rules.illusory) rules.push(`Its units dodge ${Math.round(cfg.rules.illusory*100)}% of attacks`);
  if(cfg.strip) rules.push('EXPOSED: it has lost every ability');
  const alliesHTML = ()=> `Fighting alongside: ${allies.map(a=> `<b>${escapeHtml(a.name)}</b> <span class="ts-lvl">deck Lv ${a.level}${a.real ? '' : ' · default deck'}</span>`).join(' and ')}`;
  overlay.innerHTML = `<div class="modal trench-setup" role="dialog" aria-label="Choose your trench">
    <div class="modal-head-row"><h2>${escapeHtml(f.part.icon||'')} ${escapeHtml(f.part.name)} — the trenches</h2><button class="modal-close-btn" id="tsClose" aria-label="Close">✕</button></div>
    <p class="panel-sub">You play your row; two raiders' decks hold the others. Boss hits land on the front row first and roll through gaps. ${cfg.rounds} turns · wall ${cfg.wallHp} HP.</p>
    <ul class="ts-rules">${rules.map(r=> `<li>${r}</li>`).join('')}${guildRaidBonusText() ? `<li class="gsk-raid">🌳 ${escapeHtml(guildRaidBonusText())}</li>` : ''  }</ul>
    <div class="ts-rows">${[0,1,2].map(i=> `<button type="button" class="ts-row" data-row="${i}">
      <span class="ts-row-name">${TrenchM.ROW_NAMES[i]}</span>
      <span class="ts-row-hint">${i===0 ? 'Takes the hits' : i===1 ? 'Hit through front gaps' : 'Safest'}</span>
      <span class="ts-row-cta">Take the ${TrenchM.ROW_NAMES[i].toLowerCase()}</span></button>`).join('')}</div>
    <p class="ts-allies" id="tsAllies">${alliesHTML()}</p>
    <p class="r2-rules">Costs ${RaidM.attemptCost(def, partId, st.stage).tickets}🎫 + ${RaidM.attemptCost(def, partId, st.stage).energy}⚡.</p>
  </div>`;
  overlay.hidden = false;
  liveFetchRaidAllies(def, st.cycle).then(rows=>{ if(!rows.length) return; allies = trenchAllies(def, rows, seed); const el = document.getElementById('tsAllies'); if(el) el.innerHTML = alliesHTML(); });
  overlay.querySelector('#tsClose').onclick = close;
  overlay.onclick = ev=>{ if(ev.target===overlay) close(); };
  overlay.querySelectorAll('[data-row]').forEach(b=> b.onclick = ()=>{
    if(!deckSizeOkOrWarn()) return;
    if(!payRaidAttempt(def, partId, st)) return;
    bumpQuestCounter('raidsJoined', 1);
    const myRow = +b.dataset.row;
    const me = {name: (myProfile && myProfile.name) || 'You', deck: Object.assign({}, myDeckCounts), mine:true};
    const order = [allies[0], allies[1]]; order.splice(myRow, 0, me);
    const T = TrenchM.createTrench({makeSimEngine, defs: getCardDefs(), seed, rows: order.map(o=> ({deck:o.deck, name:o.name, mine:!!o.mine})), cfg, bossName: f.part.name, myRow}).start();
    openTrenchMatch(def, partId, f.part, cfg, T, order, myRow, st.cycle);
  });
}
function trenchTileHTML(c, defs, extra){
  const d = defs[c.defId] || {name:c.defId, icon:'❔'};
  const pct = Math.max(0, Math.min(100, Math.round(c.hp / Math.max(1, c.maxHp) * 100)));
  return `<div class="tr-card ${c.entity?'is-entity':''} ${extra||''}" data-uid="${c.uid}" title="${escapeAttr(d.name)} — ${c.atk}/${c.hp}${c.wait?` · Wait ${c.wait}`:''}">
    <div class="tr-ico">${cardIcoHTML(d)}</div><div class="tr-stats"><span class="tr-atk">${c.atk}</span><span class="tr-hp">${c.hp}</span></div>
    ${c.wait ? `<span class="tr-wait">${c.wait}</span>` : ''}<span class="tr-hpbar"><span style="width:${pct}%"></span></span></div>`;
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
function startRaidFullBattle(def, partId, f, st){
  if(!deckSizeOkOrWarn()) return;
  { const lc = raidLeaderCapCheck(def, matchLeaderId()); if(!lc.ok){ showToast(lc.text, 'error'); return; } }
  if(!payRaidAttempt(def, partId, st)) return;
  bumpQuestCounter('raidsJoined', 1);
  const rng = nextMatchRng(), raidRand = seededRng((currentMatchSeed ^ 0x5A1DF00D) >>> 0);
  const allies = (m0=> m0)(trenchAllies(def, [], (raidRand()*0xFFFFFFFF)>>>0)).slice(0, 2).map((a, i)=> raidAllyOf(a, i, raidRand));
  const b = buildRaidFullFight(def, partId, f, st, {rng, rand: raidRand, allies, myCastle: myCastleDef(), myDeck: ownedDeckForMatch(myDeckCounts), leaderId: matchLeaderId()});
  matchDefsOverlay = b.overlay;
  const {engine, players, sideOf, stats, cfg, mine} = b, bossHpBonus = b.bossHpBonus;
  storyBeforeFight();
  matchState = {engine, players, sideOf, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false, battleMode:'open',
    mode:'raidOffline', active:1, turnDone:{1:false,2:false}, awaitingPass:false, deckTotals: b.deckTotals, speedMult:1, raidFull:true,
    raidBoss: {id: def.id+':'+partId, name: `${def.name} — ${f.part.name}`, strength: 6, deck: f.deck}, raidDef: def, raidPart: partId, raidCycle: st.cycle,
    raidCastleStart: cfg.castleHp, raidRoundCap: f.rounds || cfg.rounds, opponentName: f.part.name, leaderDefId: matchLeaderId(), leaderUid: b.leaderUid,
    raidAttacks: cfg.attacks || [], raidPending: {}, raidAllies: allies, raidCastleNames: [mine.name || 'Your bramble'].concat(allies.map(a=> a.castle.name)),
    raidFieldRules: b.raidRules, raidCommonPool: b.commonPool, raidBossUnitId: b.bossUnitId, raidBossHpBonus: bossHpBonus, raidBossRowDecks: b.rowDecks,
    raidStage: f.stage || null, raidStageText: st.stage ? raidStageText(st.stage) : '', raidExtraVolley: f.extraVolley || 0,
    raidSeed: currentMatchSeed, raidRand};
  if(allies.length) matchState._alliesOpening = true;
  (cfg.attacks||[]).forEach((a, i)=>{ if(a.pattern === 'column' && 2 % Math.max(1, a.every||1) === 0) matchState.raidPending[i] = raidSmackTarget(matchState, 2, i, a); });
  lastBoardSig = {1:null, 2:null}; knownBoardUids = new Set();
  const me = {name: (myProfile && myProfile.name) || 'You', deck: (getActiveDeck()||{}).name || 'My Deck', avatar: loadAvatar(), allies};
  const m0 = matchState;
  let bossBR = null, sideBR = null; try{ bossBR = raidBossBR(def, f, b); sideBR = raidSideBR(mainDeckLevel(myDeckCounts, matchLeaderId()), allies); allies.forEach((a, i)=>{ a.level = sideBR.allies[i]; });
    m0.raidBossBR = bossBR; m0.raidSideBR = sideBR; Object.assign(me, {level: sideBR.total, brLabel: TX('ui.raid-br-side'), brTip: TX('ui.raid-br-side-tip')});
    me.raidSide = sideBR; }catch(e){} saveResumeSnapshot();
  const vsBramble = raidBrambleOf(def, f.part && f.part.id);
  showVsScreen(me, Object.assign({name: `${f.part.icon||''} ${f.part.name}`, deck: `${def.name}${f.stage ? ' · ' + String(f.stage).toUpperCase() : ''} · three rows a side · bramble ${cfg.castleHp} · ${f.rounds || cfg.rounds} turns`, avatar: {character:'otter', color:'night', title:'newcomer'}, art: raidBossArt(def),
    bramble: vsBramble ? {name: vsBramble.name, icon: vsBramble.icon, lines: raidBrambleAbilityLines(cfg.attacks), shield: b.raidShield && b.raidShield.shield > 0 ? TX('ui.mx-raid-shield', {n: b.raidShield.shield}) : '', shieldTip: TX('ui.mx-raid-shield-tip')} : null},
    bossBR ? {level: bossBR.total, brLabel: TX('ui.raid-br-boss'), brTip: TX('ui.raid-br-boss-tip')} : {})).then(()=>{ renderPlay(); raidScrollToHand(m0); setTimeout(()=>{ if(matchState === m0) raidAlliesTurn(m0, null, true); }, 700); setTimeout(()=>{ try{ u3TurnFlash(m0); }catch(e){} }, 600);
      setTimeout(()=>{ try{ if(matchState === m0) fxHook('raidEntrance', def); }catch(e){} }, 350); });
}
function raidShieldNow(def, st){ if(!RaidM || !RaidM.raidShield || !def) return 0; let n = 0;
  ((st && st.parts) || []).forEach(ps=>{ if(ps.locked || ps.defeated) return; n = Math.max(n, RaidM.raidShield(raidDefScaled(def), st, ps.id).shield); }); return n; }
function buildRaidFullFight(def, partId, f, st, opts){
  opts = opts || {}; const rand = opts.rand || Math.random, allies = opts.allies || [];
  const cfg = TrenchM.trenchConfig(def, f.part, st.stage);
  cfg.castleHp = brambleHp(f.castleHp || cfg.castleHp);
  const partShare = RaidM.weakenShare ? RaidM.weakenShare(st, partId) : 1;
  const weaken = RaidM.bossWeakening ? RaidM.bossWeakening(def, partShare) : 1, wk = d=> RaidM.weakenCard ? RaidM.weakenCard(d, weaken) : d;
  const bAtk = raidTune(def, 'bossAtkPct'), bHp = raidTune(def, 'bossHpPct');
  const defs = Object.assign({}, getCardDefs()), illusory = (cfg.rules && cfg.rules.illusory) || 0, bossDeck = {};
  Object.keys(cfg.deck).forEach(id=>{ if(!defs[id]) return;
    const nid = id + (cfg.strip ? '~exposed' : illusory ? '~illusory' : '~raid'), src = defs[id];
    defs[nid] = wk(RaidM.stageCard(Object.assign({}, src, {id:nid, attack: Math.max(1, Math.round((src.attack||0) * bAtk)), health: Math.max(1, Math.round((src.health||1) * bHp)), effects: cfg.strip ? {} : illusory ? Object.assign({}, src.effects || {}, {illusory}) : (src.effects || {})}), f));
    bossDeck[nid] = cfg.deck[id]; });
  const entIds = cfg.entities.map((e, i)=>{ const id = 'raid-ent-' + (e.id || i); const fx = {armor: e.armor || 0}; if(illusory) fx.illusory = illusory;
    defs[id] = wk(RaidM.stageCard({id, name: e.name || 'Guard', icon: e.icon || '🦑', attack: e.attack || 0, health: e.health || 20, wait:0, cost:0, token:true, effects:fx, rarity:'common'}, f)); return id; });
  const commonPool = (RaidM.raidCommonPool ? RaidM.raidCommonPool(def, f.part, defs) : []).map(id=>{ const nid = id + '~raid', src = defs[id];
    if(!defs[nid]) defs[nid] = wk(RaidM.stageCard(Object.assign({}, src, {id:nid, attack: Math.max(1, Math.round((src.attack||0) * bAtk)), health: Math.max(1, Math.round((src.health||1) * bHp)), effects: cfg.strip ? {} : (src.effects || {})}), f));
    return nid; });
  let bossUnitId = null; { const ids = Object.keys(bossDeck).filter(id=> defs[id]).sort((a, b)=> ((defs[b].attack||0) + (defs[b].health||0)) - ((defs[a].attack||0) + (defs[a].health||0)));
    if(ids.length){ const src = defs[ids[0]], base = String(ids[0]).replace(/~\w+$/, ''); let r = 1; try{ const ps = st.byId[String(partId)]; if(ps && ps.total) r = Math.max(0, Math.min(1, ps.remaining / ps.total)); }catch(e){}
      bossUnitId = base + '~boss'; defs[bossUnitId] = Object.assign({}, src, {id: bossUnitId, name: raidBossUnitName(base, src.name), attack: (src.attack||0) + 1, health: Math.max(1, Math.round((src.health||1) * (1.5 + 1.5 * r))), bossUnitOf: base, rarity: 'epic'}); } }
  const bossHpBonus = (bossUnitId && RaidM.bossHpBonus) ? RaidM.bossHpBonus(raidDefScaled(def), st, defs[bossUnitId].health).bonus : 0;
  const raidRules = f.fieldRules || raidFieldRulesOf(def, f.part);
  const engine = makeSimEngine(defs, opts.rng || seededRng(1), {recordEvents: opts.recordEvents !== false, aiAim:true, battleMode:'open', reserveRows:2, reserveActs:true, suddenDeathCastles:false, rules: raidRules});
  const sideOf = id=> id===1?'A':'B';
  const mine = opts.myCastle || {}, merged = mergeRaidCastles([mine].concat(allies.map(a=> brambleChar(a.castle))));
  const myHp = guildScaledBramble(Math.max(merged.health || brambleHp(30), brambleHp(cfg.wallHp || 45) * 2), f.castleHpPct) + brambleHp(raidTune(def, 'raiderCastleBonus') || 0);
  const bramble = typeof raidBrambleOf === 'function' ? raidBrambleOf(def, partId) : null;
  const players = {1: engine.newPlayer(1, opts.myDeck || {}, Object.assign({}, merged, {health: myHp})), 2: engine.newPlayer(2, bossDeck, Object.assign({id:'raid-'+def.id+'-'+partId, name: f.part.name, health: cfg.castleHp, effects:{}},
    bramble ? {name: bramble.name, icon: bramble.icon, art: bramble.art || undefined, raidBramble: true, partName: f.part.name} : {}))};
  players[2].loopCards = [];
  const raidShield = (RaidM && RaidM.raidShield) ? RaidM.raidShield(raidDefScaled(def), st, partId) : {max:0, share:1, shield:0};
  { const q = players[2].hq; q.shield = raidShield.shield; q.maxShield = raidShield.shield; q.shieldLayers = raidShield.shield > 0 ? [raidShield.shield] : []; }
  const order = [0, -1, 1, -2, 2, -3, 3], stats = {};
  entIds.forEach((id, i)=> engine.debugSpawnCard(players, sideOf, 2, id, order[i], stats, []));
  const pool = Object.keys(bossDeck).flatMap(id=> Array(Math.max(1, bossDeck[id]|0)).fill(id));
  const take = ()=> pool.length ? pool.splice(Math.floor(rand()*pool.length), 1)[0] : null;
  if(!entIds.length){ [0, -1, 1].forEach(sl=>{ const id = take(); if(id) engine.debugSpawnCard(players, sideOf, 2, id, sl, stats, []); }); }
  const rowDecks = {};
  { const ids = Object.keys(bossDeck), n = ids.reduce((t, id)=> t + Math.max(0, bossDeck[id]|0), 0), size = 20;
    [1, 2].forEach(r=>{ const out = [];
      if(n) ids.forEach(id=>{ const k = Math.max(0, Math.round((bossDeck[id]|0) * size / n)); for(let i = 0; i < k; i++) out.push(id); });
      for(let k = out.length - 1; k > 0; k--){ const j = Math.floor(rand() * (k + 1)); [out[k], out[j]] = [out[j], out[k]]; }
      rowDecks[r] = out; }); }
  if(cfg.shieldWhileEntities && entIds.length) players[2].onHqHit = ()=> engine.allBoardCards(players[2]).some(c=> c.hp > 0 && entIds.includes(c.defId)) ? 0 : undefined;
  const deckTotals = {1: players[1].deck.length, 2: players[2].deck.length};
  engine.draw(players[1], 3, 'A', stats, []); engine.draw(players[2], 3, 'B', stats, []);
  let leaderUid = null;
  try{ const lid = opts.leaderId, E = engine; if(lid && defs[lid]){ const ev = []; E.debugSpawnCard(players, sideOf, 1, lid, 0, stats, ev); const c = E.allBoardCards(players[1]).find(x=> x.defId === lid);
      if(c){ c.isLeader = true; leaderUid = c.uid; } }
    allies.forEach((a, i)=>{ const id = raidAllyLeaderOf(a); if(!id) return; const c = E.fillReserve(players[1], a.row, i === 0 ? -1 : 1, id); if(c){ c.allyOf = a.name; c.allyRow = a.row; c.holdRow = true; c.isLeader = true; a.leaderId = id; } }); }catch(e){}
  const overlay = {}; Object.keys(defs).forEach(id=>{ if(/~(raid|exposed|illusory|boss|cp\d+(?:g[a-z]+)?)$/.test(id) || id.startsWith('raid-ent-')) overlay[id] = defs[id]; });
  return {engine, players, sideOf, stats, deckTotals, cfg, mine, overlay, raidRules, commonPool, bossUnitId, bossHpBonus, leaderUid, rowDecks, weaken, partShare, raidShield};
}
function leaderCostPoints(d){ return d ? Math.max(0, Number(d.cost) || 0) + 2 * Math.max(0, Number(d.stoneCost) || 0) + 3 * Math.max(0, Number(d.metalCost) || 0) : 0; }
function raidLeaderCapCheck(def, leaderId){
  const cap = raidLeaderCapOf(def), d = leaderId ? getCardDefs()[leaderId] : null, cost = leaderCostPoints(d);
  if(!cap || !d || cost <= cap) return {ok:true, cap, cost};
  return {ok:false, cap, cost, text: TX('ui.raid-leader-too-costly', {cost, cap})};
}
function raidPartBR(def, partId, st){
  if(!def || !def.trench || typeof TrenchM === 'undefined' || !TrenchM || !RaidM) return null;
  const f = RaidM.fightFor(def, st, partId, raidStageOpts()); if(!f || f.locked || f.defeated) return null;
  const key = [def.id, partId, st.cycle, f.stage || '', RaidM.bossHpBonus ? RaidM.bossHpBonus(def, st).bonus : 0, JSON.stringify(def.tuning || {})].join('|');
  if(raidBRCache.has(key)) return raidBRCache.get(key);
  let out = null;
  try{ const b = buildRaidFullFight(def, partId, f, st, {rng: seededRng(1), rand: seededRng(7), recordEvents:false, allies: [], myDeck: {}});
    const ds = (def.allyDecks || []).filter(d=> d.deck && Object.keys(d.deck).every(id=> getCardDefs()[id]));
    const ally = ds.length ? ds.reduce((t, d, i)=>{ const a = raidAllyOf({name: d.name, deck: d.deck}, i % 2); a.leaderId = raidAllyLeaderOf(a); return t + raidAllyBR(a); }, 0) / ds.length : 0;
    out = {boss: raidBossBR(def, f, b), allyAvg: Math.round(ally)}; }catch(e){ out = null; }
  if(raidBRCache.size > 40) raidBRCache.clear(); raidBRCache.set(key, out); return out;
}
function raidPartBRLine(def, partId, st){
  const r = raidPartBR(def, partId, st); if(!r) return '';
  let mine = 0; try{ mine = mainDeckLevel(myDeckCounts, matchLeaderId()); }catch(e){}
  const side = mine + 2 * r.allyAvg, cls = deckLevelGapClass(r.boss.total, side);
  return `<span class="r2-note r3-br ${cls}" title="${escapeAttr(TX('ui.raid-br-boss-tip') + ' ' + TX('ui.raid-br-side-tip') + ' · ' + deckLevelGapTip(cls))}">⚔ ${escapeHtml(TX('ui.raid-br-line', {boss: r.boss.total.toLocaleString(raidLocale()), side: side.toLocaleString(raidLocale())}))}</span>`;
}
function raidAllyOf(a, i, rand){
  const defs = getCardDefs(), ids = Object.entries(a.deck||{}).filter(([id])=> defs[id]).flatMap(([id, n])=> Array(Math.max(1, n|0)).fill(id)), rnd = rand || Math.random;
  for(let k = ids.length - 1; k > 0; k--){ const j = Math.floor(rnd()*(k + 1)); [ids[k], ids[j]] = [ids[j], ids[k]]; }
  const castles = Object.values(CHARACTER_DEFS).filter(ch=> ch.id !== 'castle' && ch.health), h = [...String(a.name||'')].reduce((t, ch)=> t + ch.charCodeAt(0), 0);
  const castle = castles.length ? castles[(h + i*5) % castles.length] : CHARACTER_DEFS.castle;
  return {name: a.name, level: a.level || 0, real: !!a.real, deck: ids, played: 0, row: i + 1, castle: Object.assign({}, castle)};
}
function raidBossCommons(m, events){
  if(!m || !m.raidFull || m.over || !(m.raidCommonPool||[]).length || !RaidM || !RaidM.bossReinforce) return;
  const got = RaidM.bossReinforce(m.engine, m.players[2], m.raidCommonPool, m.raidRand || Math.random  , Object.assign({}, ((m.raidDef || {}).tuning || {}).reinforce || {}, {round: m.round}));
  if(!got.length) return;
  got.forEach(g=>{ g.card.bossCommon = true; });
  (events || []).push({type:'raidCommons', side:'B', defIds: got.map(g=> g.defId), rows: got.map(g=> g.row), uids: got.map(g=> g.card.uid)});
}
function raidStaggerMs(){ return Math.max(18, Math.round((raidLowFx() ? RAID_COLUMN_STAGGER_LOW_MS : RAID_COLUMN_STAGGER_MS) / raidSpeedOf())); }
function raidStrikeEv(ev){
  if(!ev) return false;
  if(ev.type === 'fieldTick') return ev.field === 'volleyHit' || ev.field === 'volleyCastle';
  if(ev.type !== 'hit' && ev.type !== 'hitHQ' && ev.type !== 'evaded') return false;
  return ev.attUid != null && !ev.ranged && !ev.sweep && !ev._cleave && ev.forkSwing == null && !ev.quake && !ev.pounce && !ev._bolt && !ev.source;
}
function raidStrikerOf(ev){ return String(ev && ev.type === 'fieldTick' ? ev.fromUid : ev && ev.attUid); }
function raidReplayReserveCard(m, pid, r, sl, like){
  const rows = m.replayReserve && m.replayReserve[pid], o = rows && rows[r - 1];
  if(!o){ const pl = m.players[pid]; return pl && pl.reserve && pl.reserve[r - 1] ? pl.reserve[r - 1][sl] : null; }
  const uid = o[sl]; if(uid == null) return null; const rc = m.replayCards && m.replayCards[uid]; if(!rc) return null;
  return Object.assign({}, rc.reserveCard || rc, (like && like(uid)) || {}, {slot: Number(sl)});
}
function mergeRaidCastles(list){
  const first = list.find(Boolean) || {};
  const out = {id: first.id || 'raid-castles', name: (first.name || 'Your bramble') + ' & Co.', icon: first.icon || '🏰', art: first.art, rarity: first.rarity, raidMerged:true, health:0, effects:{}};
  if(!out.art) delete out.art; if(!out.rarity) delete out.rarity;
  list.forEach(c=>{ if(!c) return; out.health += (c.health || c.hp || 30);
    Object.entries(c.effects||{}).forEach(([k, v])=>{ if(typeof v === 'number' && typeof out.effects[k] === 'number') out.effects[k] += v; else if(out.effects[k] === undefined) out.effects[k] = v; }); });
  return out;
}
function raidAlliesTurn(m, events, first){
  if(m && first){ if(m._alliesOpening === false) return; m._alliesOpening = false; }
  if(!m || !m.raidFull || m.over || !(m.raidAllies||[]).length) return;
  const n = Math.max(1, Math.min(m.raidAllies.length, Math.round(raidTune(m.raidDef, 'alliesPerTurn')) || 1));
  for(let k = 0; k < n; k++) raidAllyPlays(m, m.raidAllies[(m.round - 1 + k) % m.raidAllies.length], events);
}
function raidAllyPlays(m, a, events){
  const pl = m.players[1], E = m.engine, defs = getCardDefs();
  if(!a || !Array.isArray(a.deck) || !a.deck.length) return;
  if(a.played >= a.deck.length){ const ids = a.deck.slice(), rnd = m.raidRand || Math.random  ; for(let k = ids.length - 1; k > 0; k--){ const j = Math.floor(rnd()*(k + 1)); [ids[k], ids[j]] = [ids[j], ids[k]]; } a.deck = ids; a.played = 0; a.cycles = (a.cycles || 0) + 1; }
  if(!defs[a.deck[a.played]]) { a.played++; return; }
  let sl = RaidM.allySlot ? RaidM.allySlot(E, pl, a.row) : null, swapped = null;
  if(sl == null && pl.reserve && pl.reserve[a.row - 1]){
    const defWorth = x=>{ const d = defs[x] || {}; return 3 * (Number(d.attack) || 0) + (Number(d.health) || 0); };
    const r = pl.reserve[a.row - 1], worth = c=> defWorth(c.defId) * Math.max(0, Math.min(1, (Number(c.hp) || 0) / Math.max(1, Number(c.maxHp) || Number(c.hp) || 1)));
    const weak = Object.keys(r).map(k=> r[k]).filter(c=> c && c.allyOf === a.name && !c.isLeader && Number.isInteger(c.slot)).sort((x, y)=> worth(x) - worth(y) || x.slot - y.slot)[0];
    let best = -1; for(let k = a.played; k < Math.min(a.deck.length, a.played + 3); k++) if(defs[a.deck[k]] && (best < 0 || defWorth(a.deck[k]) > defWorth(a.deck[best]))) best = k;
    if(weak && best >= 0 && worth(weak) < defWorth(a.deck[best])){ [a.deck[a.played], a.deck[best]] = [a.deck[best], a.deck[a.played]];
      delete r[weak.slot]; sl = weak.slot; swapped = {defId: weak.defId, uid: weak.uid}; } }
  const id = a.deck[a.played];
  const placed = sl == null ? null : E.fillReserve(pl, a.row, sl, id), where = a.row === 1 ? 'middle row' : 'back row';
  if(!placed) return;
  a.played++;
  if(swapped){ a.swaps = (a.swaps || 0) + 1; a.lastSwap = swapped; placed.fix9SwappedFor = swapped.defId; }
  placed.allyOf = a.name; placed.allyRow = a.row; placed.holdRow = true; m.raidAllyNew = placed.uid;
  const ev = {type:'raidAlly', name:a.name, defId:id, where, row:a.row, slot:sl};
  if(events) events.push(ev); else { pushLog(ev); try{ if(typeof document !== 'undefined' && !reserveSlotPut(m, 1, a.row, sl)) renderBoard(); }catch(e){} }
  allyPlayFx(placed.uid, {row: a.row, mode: 'raid', name: a.name, defId: id});
}
function raidSmackKind(round, a){ const n = Math.floor((round|0) / Math.max(1, (a && a.every)|0 || 1)); return n % 2 === 1 ? 'column' : 'row'; }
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
function raidSmackRow(m, round, i){ return raidSmackBack(m, round, i) ? (raidSmackRoll(m, round, i, 2) < 0.5 ? 1 : 2) : 0; }
function raidScrollToHand(m){
  if(!m || m._handScrolled) return; m._handScrolled = true;
  let userMoved = false; const evs = ['wheel', 'touchstart', 'keydown', 'mousedown'], onUser = ()=>{ userMoved = true; };
  const done = ()=> evs.forEach(t=> window.removeEventListener(t, onUser, true));
  evs.forEach(t=> window.addEventListener(t, onUser, {capture:true, passive:true}));
  const y0 = window.scrollY;
  setTimeout(()=>{
    const hand = document.getElementById('handStrip') || document.querySelector('.hand-area');
    if(!hand || matchState !== m || userMoved || Math.abs(window.scrollY - y0) > 4){ done(); return; }
    let sc = hand.parentElement; while(sc && sc !== document.body && !(sc.scrollHeight > sc.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
    const page = !sc || sc === document.body, el = page ? (document.scrollingElement || document.documentElement) : sc;
    const view = page ? {top:0, bottom: window.innerHeight} : sc.getBoundingClientRect(), r = hand.getBoundingClientRect();
    const need = r.bottom + 12 - view.bottom; if(need <= 1){ done(); return; }
    const from = el.scrollTop, to = Math.min(el.scrollHeight - el.clientHeight, from + Math.min(need, Math.max(0, r.top - view.top - 8)));
    if(to <= from + 1){ done(); return; }
    m._handScrollTo = to;
    if(reducedMotion()){ el.scrollTop = to; done(); return; }
    const t0 = performance.now(), D = 600, ease = t=> t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2;
    const step = now=>{ if(userMoved || matchState !== m){ done(); return; } const k = Math.min(1, (now - t0) / D); el.scrollTop = from + (to - from) * ease(k); if(k < 1) requestAnimationFrame(step); else done(); };
    requestAnimationFrame(step);
  }, 260);
}
function raidLastTurnBanner(m){
  if(!m) return;
  battleNotice(`<span class="ic-ico" aria-hidden="true">🌊</span><span class="ic-txt">${m.coop ? `<b>${escapeHtml(TX('ui.rb2-last-turn'))}</b>` : `<b>Last turn</b><small>The tide turns after turn ${m.raidRoundCap}: the raid ends then, whatever the brambles’ Health.</small>`}</span>`, {key:'raid', kind:'warn', ms:2600});
}
function raidRankEmblemHTML(rank, won, size){
  if(!rank) return '';
  const tip = won ? TX('results.raid-rank-won-tip') : TX('results.raid-rank-tip'), big = ['S', 'SS', 'SSS'].includes(rank);
  const curls = [0, 45, 90, 135, 180, 225, 270, 315].map(a=> `<path transform="rotate(${a} 60 60)" d="M60 3 C67 7 68 15 62 19 C58 21 55 17 58 14"/>`).join('');
  return `${size === 'md' ? '' : '<div class="re-row">'}<span class="raid-emblem rank-${escapeAttr(rank)} re-${size === 'md' ? 'md' : 'lg'}${won ? ' is-won' : ''}${big ? ' is-high' : ''}" role="img" title="${escapeAttr(tip)}" aria-label="${escapeAttr(TX('results.raid-rank', {rank}))}">
    <i class="re-glow" aria-hidden="true"></i>${big ? '<i class="re-shock" aria-hidden="true"></i>' : ''}
    <svg class="re-ring" viewBox="0 0 120 120" aria-hidden="true"><circle class="re-ring-outer" cx="60" cy="60" r="50"/><circle class="re-ring-inner" cx="60" cy="60" r="43"/><circle class="re-ring-dots" cx="60" cy="60" r="46.5"/><g class="re-curls">${curls}</g></svg>
    <span class="rank-hex re-hex rank-${escapeAttr(rank)}" aria-hidden="true"><i></i><b>${escapeHtml(rank)}</b></span>
    ${won ? '<i class="re-crest" aria-hidden="true">✦</i>' : ''}
  </span>${size === 'md' ? '' : '</div>'}`;
}
function raidDamageCalcHTML(m){
  if(!m || m.raidBrambleDealt == null) return '';
  const n = Number(m.raidDamageDealt) || 0, fmt = v=> Math.round(Number(v) || 0).toLocaleString(raidLocale());
  let t, cap = '';
  if(m.raidOverwhelmed) t = TX('results.nv-raid-calc-win', {n: fmt(n)});
  else {
    const mult = m.raidRankMult || 1, raw = Math.round(Math.round(m.raidBrambleDealt * m.raidPerHp) * mult);
    t = mult !== 1 ? TX('results.nv-raid-calc-rank', {dealt: fmt(m.raidBrambleDealt), per: fmt(m.raidPerHp), mult: String(mult), rank: m.raidRank, n: fmt(n)})
      : TX('results.nv-raid-calc', {dealt: fmt(m.raidBrambleDealt), per: fmt(m.raidPerHp), n: fmt(n)});
    if(raw > n) cap = TX('results.nv-raid-capped', {cap: fmt(n)});
  }
  return `<span class="nv-raid-calc" title="${escapeAttr(TX('results.nv-raid-calc-tip'))}">${escapeHtml(t)}${cap ? ` <small class="nv-raid-cap">${escapeHtml(cap)}</small>` : ''}</span>`;
}
function raidBestRankOf(def, cycle, g){
  let best = null, won = false; const me = myGhostOwnerId();
  raidOwnAttempts(def, cycle).forEach(a=>{ if(a.owner && a.owner !== me) return; const t = Number(a.at) || 0; if(g && (t < g.start || t >= g.end)) return;
    if(a.overwhelmed) won = true; if(a.rank && (!best || RANK_ORDER.indexOf(a.rank) > RANK_ORDER.indexOf(best))) best = a.rank; });
  return best ? {rank: best, won} : null;
}
function settleRaidPartAfterMatch(m){
  const def = m.raidDef;
  m.raidCycle = Math.max(m.raidCycle | 0, RaidM.cycleOf(Date.now()));
  const dealt = Math.max(0, (m.raidCastleStart||0) - Math.max(0, m.players[2].hq.hp));
  const overwhelmed = m.players[2].hq.hp <= 0 && m.endReason!=='forfeit';
  m.raidRank = m.raidFull ? raidFightRank(m) : null;
  { const part = (def.parts||[]).find(p=> p.id===m.raidPart), sc = Object.assign({}, def.scoring || {}, (part && part.scoring) || {});
    m.raidBrambleDealt = dealt; m.raidPerHp = sc.perInFightHp || 50; m.raidCap = sc.cap || 5000; m.raidRankMult = (RaidM.raidRankMult ? RaidM.raidRankMult(m.raidRank) : 1); }
  if(m.adminWin){ m.raidAdminTest = true; m.raidDamageDealt = RaidM.contributionFor(def, dealt, overwhelmed, (def.parts||[]).find(p=> p.id===m.raidPart), m.raidRank); m.raidOverwhelmed = overwhelmed;
    try{ m.raidRemainingAfter = Math.round((currentRaidStateFor(def).byId[m.raidPart]||{remaining:0}).remaining); }catch(e){ m.raidRemainingAfter = 0; }
    try{ m.raidTotalAfter = Math.round((currentRaidStateFor(def).contributors || {})[myGhostOwnerId()] || 0); }catch(e){}
    return; }
  const r = recordRaidAttempt(def, m.raidPart, m.raidCycle, dealt, overwhelmed, m.raidRank);
  m.raidRewardEarned = {gold:r.gold, dust:r.dust}; m.raidInk = r.ink; m.raidBelow = r.below; m.raidMinDamage = r.minDamage;
  { const hq = m.players[1].hq, mine = hq.hp > 0 && m.endReason !== 'forfeit';
    const o = {killed: m.winner === 1, survived: m.winner !== 2 && mine, rank: m.raidRank || (mine ? rankForHqFraction(hq.maxHp > 0 ? hq.hp / hq.maxHp : 0) : null)};
    if(o.killed || o.survived){ try{ const cd = raidFightCardDrop(def, o); if(cd) m.raidCardDrop = cd; }catch(e){} } }
  if(m.winner === 1){ try{ const egg = rollEggDrop({kind:'raidWin', deck: (m.raidBoss||{}).deck || {}}, null, true); if(egg) m.raidEggDrop = egg; }catch(e){} }
  m.raidDamageDealt = r.contribution; m.raidOverwhelmed = overwhelmed;
  m.raidRemainingAfter = r.remainingAfter;
  m.raidTotalAfter = r.myTotal;
}
function saveTutorialDone(){ try{ localStorage.setItem('bramblewood_arena_tutorial_done', '1'); }catch(e){} }
function saveTutorial2Done(){ try{ localStorage.setItem(TUTORIAL2_KEY, '1'); }catch(e){} }
function sharedBasicIds(){ const defs = getCardDefs(); return Object.keys(defs).filter(id => defs[id].basic && defs[id].basicSet==='shared').sort(); }
function starterTopUpList(cfg){ const t = cfg && Array.isArray(cfg.starterTopUp) ? cfg.starterTopUp : null;
  return !t || JSON.stringify(t) === JSON.stringify(PG_STARTER_TOP_UP) ? STARTER_CFG_DEFAULT.starterTopUp : t; }
function starterDeckTarget(pick){ let r = 0; try{ r = typeof TUTORIAL_FACTION_REWARDS !== 'undefined' && TUTORIAL_FACTION_REWARDS ? TUTORIAL_FACTION_REWARDS[0] + TUTORIAL_FACTION_REWARDS[1]   : tutorialRewardIds().length + tutorialRewards2(pick || 'both').length; }catch(e){} return Math.max(STARTER_SHOWN, DECK_SIZE - r); }
function tutorialRewardIds(forGrant){ if(TUTORIAL_FACTION_REWARDS) return tutorialFactionRewards(1, forGrant);
  const cfg = (typeof tutorialCfg!=='undefined' && tutorialCfg) || STARTER_CFG_DEFAULT; const later = new Set(Object.values(tutorialRewards2Cfg()).flat());
  return (Array.isArray(cfg.rewards) ? cfg.rewards : STARTER_CFG_DEFAULT.rewards).filter(id=> getCardDefs()[id] && !later.has(id) && !TUTORIAL_REWARD_RETIRED.has(id)); }
function rivalOf(pick){ return pick==='otters' ? 'hummingbirds' : (pick==='hummingbirds' ? 'otters' : 'both'); }
function tutorialBasicsByWait(pick, wantWait){
  const defs = getCardDefs();
  const forFaction = f => [...basicCardIds(f), ...sharedBasicIds()].filter(id => (defs[id].wait||0)===wantWait);
  if(pick!=='both') return forFaction(pick);
  const o = forFaction('otters'), h = forFaction('hummingbirds');
  return o.slice(0, Math.ceil(o.length/2)).concat(h.slice(0, Math.ceil(h.length/2)));
}
function quitTutorialToHome(){
  const stage = (matchState && matchState.tutorialStage) || loadTutorialStage();
  endMatch();
  switchTab('home');
  showToast(TX('toast.tutorial-paused-tap-start-the-tutorial'));
}
function saveTutorialCfg(){ try{ localStorage.setItem(TUTORIAL_CFG_KEY, JSON.stringify(tutorialCfg)); }catch(e){} }
function applyCloudTutorialCfg(r){
  if(r.deleted || !r.data || !r.data.cfg) tutorialCfg = Object.assign({}, TUTORIAL_CFG_DEFAULT);
  else tutorialCfg = Object.assign({}, TUTORIAL_CFG_DEFAULT, r.data.cfg);
  saveTutorialCfg();
}
async function publishTutorialCfg(){
  saveTutorialCfg();
  if(!cloudCardAdmin) return false;
  try{ await cloudWriteCardOverride('__cfg:tutorial', {data:{kind:'tutorial', cfg: tutorialCfg}, deleted:false, deleted_snapshot:null}); return true; }catch(e){ return false; }
}
function openTutorialRewardsEditor(mapId, nodeKey, node){
  let overlay = document.getElementById('nodeRewardsOverlay');
  if(!overlay){ overlay = document.createElement('div'); overlay.id = 'nodeRewardsOverlay'; overlay.className = 'modal-overlay'; document.body.appendChild(overlay); }
  const st = node.stage === 2 ? 2 : 1, sides = st === 2 ? ['otters', 'hummingbirds', 'both'] : [null];
  let q = '', side = st === 2 ? (loadFactionChoice() || 'both') : null;
  const listOf = sd=> st === 1 ? (tutorialRewardIds('peek') || []).slice() : (tutorialRewards2Cfg()[sd] || []).filter(id=> getCardDefs()[id]);
  const save = async (sd, ids)=>{ const next = Object.assign({}, tutorialCfg);
    if(st === 1) next.rewards = ids; else next.rewards2 = Object.assign({}, tutorialRewards2Cfg(), {[sd]: ids});
    tutorialCfg = Object.assign({}, TUTORIAL_CFG_DEFAULT, next); const pub = await publishTutorialCfg();
    showToast(pub ? TX('toast.tu2-tut-rewards-published') : TX('toast.tu2-tut-rewards-saved'), 'ok'); };
  const close = ()=>{ overlay.hidden = true; overlay.innerHTML = ''; if(currentTab === 'play' && !matchState) renderPlay(); };
  const render = ()=>{
    const defs = getCardDefs(), cur = listOf(side);
    const matches = q.trim().length < 2 ? [] : Object.keys(defs).filter(id=> !defs[id].test && !defs[id].token && !isEquipmentDef(defs[id]) && !isEasterEgg(defs[id]) && !cur.includes(id) && defs[id].name.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 24);
    overlay.innerHTML = `<div class="modal node-rewards-modal tu2-tut-rewards" role="dialog" aria-label="${escapeAttr(TX('ui.tu2-tut-rw-title', {name: node.name}))}">
      <div class="modal-head-row"><h2>✏️ ${escapeHtml(TX('ui.tu2-tut-rw-title', {name: node.name}))}</h2><button class="modal-close-btn" id="nrClose" aria-label="Close">✕</button></div>
      <p class="panel-sub">${escapeHtml(conquestNodeLabel(mapId, nodeKey))}. ${escapeHtml(st === 1 ? TX('ui.tu2-tut-rw-sub1') : TX('ui.tu2-tut-rw-sub2'))} ${escapeHtml(cloudCardAdmin ? TX('ui.tu2-tut-rw-live') : TX('ui.tu2-tut-rw-local'))}</p>
      ${st === 2 ? `<div class="facility-tabs" role="tablist">${sides.map(sd=> `<button type="button" role="tab" class="chip facility-tab ${sd === side ? 'on' : ''}" data-tu2-side="${sd}" aria-selected="${sd === side}">${escapeHtml(({otters: TX('ui.tu2-tut-rw-side-otters'), hummingbirds: TX('ui.tu2-tut-rw-side-hummingbirds'), both: TX('ui.tu2-tut-rw-side-both')})[sd])}</button>`).join('')}</div>` : ''}
      <div class="nr-current">${cur.length ? cur.map((id, i)=>`<div class="nr-card">${cardTileHTML(defs[id], {inPlay:true})}<button type="button" class="btn small ghost nr-remove" data-i="${i}">Remove</button></div>`).join('') : `<p class="panel-sub">${escapeHtml(TX('ui.tu2-tut-rw-none'))}</p>`}</div>
      <input data-text-filter autocomplete="off" type="text" id="nrSearch" placeholder="Search a card to add…" value="${escapeAttr(q)}">
      <div class="nr-results">${matches.map(id=>`<button type="button" class="nr-result" data-id="${escapeAttr(id)}"><span>${defs[id].icon||''} ${escapeHtml(defs[id].name)}</span></button>`).join('')}</div>
    </div>`;
    overlay.hidden = false;
    overlay.querySelector('#nrClose').onclick = close;
    overlay.querySelectorAll('[data-tu2-side]').forEach(b=> b.onclick = ()=>{ side = b.dataset.tu2Side; render(); });
    const search = overlay.querySelector('#nrSearch');
    search.addEventListener('input', ()=>{ q = search.value; const pos = search.selectionStart; render(); const s2 = overlay.querySelector('#nrSearch'); s2.focus(); s2.setSelectionRange(pos, pos); });
    overlay.querySelectorAll('.nr-result').forEach(b=> b.onclick = async ()=>{ await save(side, listOf(side).concat(b.dataset.id)); q = ''; render(); });
    overlay.querySelectorAll('.nr-remove').forEach(b=> b.onclick = async ()=>{ const a = listOf(side); a.splice(+b.dataset.i, 1); await save(side, a); render(); });
  };
  overlay.onclick = e=>{ if(e.target === overlay) close(); };
  render();
}
function tutorialKeepSkills(st){
  const cfg = tutorialCfg || {}, k = st >= 2 ? cfg.keepSkills2 : cfg.keepSkills1;
  return Array.isArray(k) ? k : (st >= 2 ? ['swarm', 'hiveMind'] : []);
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
function tutorialLeaderJoin(m){
  if(!m || matchState !== m || m.over || !m.pendingLeaderId) return;
  const id = m.pendingLeaderId, d = getCardDefs()[id] || {name:TX('tutorial.your-leader'), icon:'👑'};
  let ov = document.getElementById('npcPromptOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'npcPromptOverlay'; ov.className = 'modal-overlay npc-prompt-overlay'; document.body.appendChild(ov); }
  ov.innerHTML = `<div class="npc-prompt" role="dialog" aria-modal="true" aria-label="${escapeAttr(d.name)}">
    <div class="npc-face">${d.art ? `<img src="${d.art}" alt="">` : `<span>${d.icon||'👑'}</span>`}</div>
    <div class="npc-body"><b class="npc-name">${escapeHtml(d.name)}</b>
      <p>${TX('tutorial.you-look-like-you-need-help')}</p>
      <button type="button" class="btn primary" id="npcPromptOk">${TX('tutorial.okay')}</button></div></div>`;
  ov.hidden = false;
  try{ SoundKit.unlock && SoundKit.unlock(); }catch(e){}
  const ok = document.getElementById('npcPromptOk'); setTimeout(()=>{ try{ ok.focus(); }catch(e){} }, 30);
  ov.onkeydown = ev=>{ if(ev.key === 'Escape'){ ev.preventDefault(); ev.stopPropagation(); } };
  ok.onclick = ()=>{
    ov.hidden = true; ov.innerHTML = '';
    if(matchState !== m || m.over) return;
    m.leaderDefId = id; m.pendingLeaderId = null;
    const wrap = document.getElementById('leaderWidgetWrap');
    if(wrap){ wrap.innerHTML = leaderWidgetHTML(m); try{ wireLeaderWidget(); }catch(e){} wrap.classList.remove('is-new-slot'); void wrap.offsetWidth; wrap.classList.add('is-new-slot'); setTimeout(()=> wrap.classList.remove('is-new-slot'), 2400); }
    try{ SoundKit.leaderFanfare && SoundKit.leaderFanfare(); }catch(e){}
    setTimeout(()=>{ if(matchState !== m) return; const w = document.getElementById('leaderWidget'); if(!w) return;
      try{ markCoachSeen('leader'); }catch(e){}
      if(m.mode === 'tutorial'){ maybeShowCoachTip(); return; }
      showCoachTip({id:'leader-slot', text:TX('coach.your-leader-goes-here-you-always')}, w); }, 1500);
  };
}
function ssFlyTile(t, br, vars){
  const r = t.getBoundingClientRect();
  const fly = t.cloneNode(true); fly.classList.add('ss-fly'); fly.setAttribute('aria-hidden', 'true');
  Object.assign(fly.style, {position:'fixed', left:r.left+'px', top:r.top+'px', width:r.width+'px', height:r.height+'px', margin:'0', zIndex:'10050', pointerEvents:'none'});
  document.body.appendChild(fly);
  gsap.set(t, {opacity:0});
  const done = vars.onComplete;
  gsap.to(fly, Object.assign({}, vars, {x: br.left + br.width/2 - (r.left + r.width/2), y: br.top + br.height/2 - (r.top + r.height/2),
    onComplete:()=>{ fly.remove(); done && done(); }}));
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
function grantTutorialSeriesRewardsPreview(pick){ return tutorialRewardIds(); }
function grantTutorialSeriesRewards(pick){
  const rewardIds = tutorialRewardIds(true);
  rewardIds.forEach(id=> unlockCardForPlayer(id, 'tutorialReward'));
  return rewardIds;
}
function tutorialMarkLevel0(id, c){
  if(typeof tutorialCopyKeepsLevel === 'function' && tutorialCopyKeepsLevel(id)) return;
  const d = copyBaseDef(id); if(!d || !c) return;
  c.level = 0; c.tut = 1; if(cardBaseLevel(d) > 0) c.hatch = 1;
}
function tutorialCopyLevel0(id){
  try{ if(!copyModelOn()) return; const a = myCardCopies[id] || [], c = a[a.length - 1]; if(!c) return;
    tutorialMarkLevel0(id, c); tutorialHatchlingIfAllZero(id); saveCardCopies(); }catch(e){}
}
function tutorialCopyKeepsLevel(id){ try{ const bd = copyBaseDef(id); if(isBabyLevelDef(bd)) return false;   return !FACTION_COPY_LEVEL0 && isFactionPoolDef(bd); }catch(e){ return false; } }
function isFactionLevel0Def(d){ return !!(d && d.faction && d.id !== 'wandering-traveller' && !d.token && d.cardType !== 'materia' && d.cardType !== 'equipment'); }
function eggChoiceQueue(){ try{ const q = JSON.parse(localStorage.getItem(EGG_CHOICE_KEY) || '[]'); return Array.isArray(q) ? q : []; }catch(e){ return []; } }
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
function pickGladiatorLeader(deckCounts, preferredId, targetPower){
  const defs = getCardDefs();
  if(preferredId && defs[preferredId]) return {defId:preferredId, fromDeck:false};
  let best = null, bestScore = -Infinity;
  const target = targetPower ? targetPower*1.15 : null;
  Object.keys(deckCounts||{}).forEach(id=>{
    const d = defs[id]; if(!d || !(!d.cardType || d.cardType === 'unit') || !(deckCounts[id]>0)) return;
    const p = gladiatorPower(d);
    const score = target==null ? p + (d.attack||0)/100 : -Math.abs(p - target) + p/1000;
    if(score>bestScore){ bestScore = score; best = id; }
  });
  return best ? {defId:best, fromDeck:true} : null;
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
function takeFightTicket(mode, nodeKey){
  try{ if(typeof cheat2FightStart === 'function') cheat2FightStart(typeof myDeckCounts !== 'undefined' ? myDeckCounts : null); }catch(e){}
  const key = mode + '|' + (nodeKey||''); const t = fightTickets[key];
  if(!t || t.pending || !t.id) return null;
  delete fightTickets[key];
  forcedNextSeed = t.seed;
  return t.id;
}
function fightPayPut(v){ try{ if(Object.keys(v).length) localStorage.setItem(FIGHT_PAY_KEY, JSON.stringify(v)); else localStorage.removeItem(FIGHT_PAY_KEY); }catch(e){} }
function fightPayTake(id){ const v = fightPayRead(); if(!v[id]) return false; delete v[id]; fightPayPut(v); return !fightPayRead()[id]; }
function advanceDungeonWave(m, carry){
  const d = m.dungeon, P2 = m.players[2], E = m.engine; if(!d) return;
  d.wave++; d.startRound = m.round + 1;
  const w = d.waves[d.wave];
  P2.hq.maxHp = w.hp + (carry||0); P2.hq.hp = P2.hq.maxHp; P2.hq.shield = w.shield || 0; P2.hq.maxShield = P2.hq.shield;
  { const wd = fitEnemyDeckRankCaps(null, (d.cfg.waveDecks||[])[d.wave]); const ids = []; if(wd) Object.entries(wd).forEach(([id, n])=>{ if(getCardDefs()[id]) for(let i = 0; i < (n|0); i++) ids.push(id); });
    const waveRand = seededRng(((typeof currentMatchSeed === 'number' ? currentMatchSeed : 0) ^ (0x0D0E0A00 + (d.wave|0))) >>> 0);
    if(ids.length){ for(let i = ids.length - 1; i > 0; i--){ const j = Math.floor(waveRand()*(i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
      P2.graveyard = (P2.graveyard||[]).concat(P2.hand.map(h=> ({defId: h.defId}))); P2.hand = []; P2.deck = ids; } }
  const plan = planWaveSummons(P2, d.cfg.setupTurns, d.cfg.pitches, ()=> E.draw(P2, 1, 'B', m.stats, []));
  P2.graveyard = (P2.graveyard||[]).concat(plan.pitchedCards.map(h=> ({defId: h.defId})));
  const defs = getCardDefs();
  const fresh = plan.plays.map(p=>{ const c = E.makeBoardCard(p.card.defId);
    c.wait = Math.max(0, (c.wait||0) - (d.cfg.setupTurns - p.turn));
    if(P2.unitHpBonus){ c.hp += P2.unitHpBonus; c.maxHp += P2.unitHpBonus; }
    if(P2.unitAtkBonus){ c.atk += P2.unitAtkBonus; c.baseAtk += P2.unitAtkBonus; }
    const fx = (defs[c.defId]||{}).effects || {}; if(P2.flyerAtkBonus && fx.flying){ c.atk += P2.flyerAtkBonus; c.baseAtk += P2.flyerAtkBonus; }
    try{ if(E.c18HabitatBonus) E.c18HabitatBonus(P2, c); }catch(e){}
    return c; });
  const oldC = P2.row.center.slice(), oldL = P2.row.left.slice(), oldR = P2.row.right.slice();
  const newC = fresh.length ? [fresh[0]] : oldC.splice(0, 1), newL = [], newR = [];
  fresh.slice(1).forEach((c, i)=> (i % 2 === 0 ? newL : newR).push(c));
  oldC.forEach((c, i)=> (i % 2 === 0 ? newL : newR).push(c));
  P2.row.center = newC; P2.row.left = newL.concat(oldL); P2.row.right = newR.concat(oldR);
  P2.row.center.forEach(c=> c.slot = 0); P2.row.left.forEach((c, i)=> c.slot = -(i + 1)); P2.row.right.forEach((c, i)=> c.slot = i + 1);
  try{ E.syncSlots(P2); }catch(e){}
  E.draw(P2, d.cfg.drawAfter, 'B', m.stats, []);
  d.justSpawned = fresh.map(c=> c.uid);
  d.lastCarry = carry || 0;
}
function dungeonChipHTML(m){ const d = m && m.dungeon; if(!d) return ''; return `🗝️ ${_t('Bramble')} ${d.wave + 1}/${d.waves.length}${d.wave < d.waves.length - 1 ? ` · ${Math.max(0, d.cfg.roundLimit - (m.round - d.startRound))} ${_t('rounds left')}` : ''}`; }
function dungeonWaveVfx(m){
  const d = m.dungeon; if(!d) return;
  try{ battleToast(`🗝️ ${_t('A new bramble rises')}: ${d.wave + 1}/${d.waves.length}${d.lastCarry ? ` (+${d.lastCarry} ${_t('Health carried over')})` : ''}`, 'ok', 'wave'); }catch(e){}
  try{ SoundKit.bossRumble && SoundKit.bossRumble(); }catch(e){}
  const castle = document.querySelector('[data-hq="B"]'); if(castle){ castle.classList.remove('castle-pop'); void castle.offsetWidth; castle.classList.add('castle-pop'); }
  (d.justSpawned||[]).forEach((uid, i)=>{ const el = boardCardEl(uid); if(!el || typeof gsap === 'undefined' || reducedMotion()) return;
    gsap.fromTo(el, {y: -260, opacity: 0, rotation: (i % 2 ? 6 : -6)}, {y: 0, opacity: 1, rotation: 0, duration: .9, delay: .15 + i*.18, ease: 'power3.out', clearProps: 'transform,opacity'}); });
  d.justSpawned = null;
}
function legacyStatsAt(b, Lstep){ const g = legacyCardGain(b, Lstep), r = v=> v==null ? v : Math.max(v > 0 ? 1 : 0, Math.round(v * (1 + g))); return {attack: r(b.attack), health: r(b.health)}; }
function legacyLevelForGain(g){ if(!(g > 0)) return 1; const pts = LEGACY_LEVEL_GAIN;
  for(let i = 1; i < pts.length; i++) if(g <= pts[i][0]) return pts[i-1][1] + (g - pts[i-1][0]) / (pts[i][0] - pts[i-1][0]) * (pts[i][1] - pts[i-1][1]); return 11; }
function bosslvl1Bonus(no){ return bosslvl1StepDust(no >= 1 ? 2 + Math.floor((no - 1) / 10) : 2); }
function bosslvl1Exp(L){ let e = 0, l = 0; for(; l + 1 <= L; l++) e += bosslvl1StepDust(l); return e + (L - l) * bosslvl1StepDust(l); }
function bosslvl1LevelOf(e){ let l = 0; while(l < 10 && e >= bosslvl1StepDust(l)){ e -= bosslvl1StepDust(l); l++; } return l >= 10 ? 10 : Math.round((l + e / bosslvl1StepDust(l)) * 100) / 100; }
function bosslvl1Boss(node){
  let m = null; try{ m = node && mapOfNode(node); }catch(e){} if(!m || m.sub || m.endless || m.tower || m.reserved) return null; const no = mapNumberOf(m.id); if(no == null) return null;
  const fl = roadCurveFights(m), hard = fl.filter(n=> roadFightHardness(n) === 1), boss = hard.filter(n=> baseKind(n.kind || 'skirmish') !== 'skirmish').pop() || hard.pop(); if(!boss || boss.key !== node.key) return null;
  const sk = fl.filter(n=> n !== boss && baseKind(n.kind || 'skirmish') === 'skirmish'); if(!sk.length) return null;
  const avg = sk.reduce((t, n)=> t + (roadEnemyLevelExact(n) || 0), 0) / sk.length, lead = skirmishLeadersOf(node, m.id);
  return {ids: lead.length ? lead : [nodeShowcaseId(node)].filter(Boolean), level: Math.max(roadEnemyLevelExact(node) || 0, bosslvl1LevelOf(bosslvl1Exp(avg) + bosslvl1Bonus(no))), avg};
}
function fitEnemyDeckRankCaps(node, deck){
  if(!deck || typeof Ghosts === 'undefined' || !Ghosts || !Ghosts.fitDeckToRankCaps) return deck;
  try{ const defs = Object.assign({}, CARD_DEFS_BASELINE, liveCards), leaders = skirmishLeadersOf(node).filter(Boolean);
    if(!BramblewoodBudget.deckRankOver(deck, defs, leaders).length) return deck;
    return Ghosts.fitDeckToRankCaps(defs, deck, leaders).deck;
  }catch(e){ return deck; }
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
function expeditionFoeNode(run){
  const R = BramblewoodRogue, p = run.pending, f = p && p.foe; if(!f) return null;
  if(f.ghost != null){ const [lo, hi] = R.EX.ACT_MAPS[run.act - 1], m = mainConquestMaps()[lo + Math.floor((hi - lo + 1) * (Math.max(1, run.row) - 1) / 3)]; if(!m) return null;
    const node = {key: 'rival', kind: 'skirmish', name: TX('ui.ex-rival'), deck: BramblewoodGhosts.generateGhostDeck(referenceBaseDefs(), f.ghost, p.seed >>> 0), enemyLevel: R.armyLevel(run)};
    NODE_MAP_HINT.set(node, m.id); return {mapId: m.id, node}; }
  const find = g=>{ const m = g && CONQUEST_MAPS.find(x=> x.id === g.id), node = m && (m.nodes || []).find(n=> n.key === g.node); return node ? {mapId: m.id, node} : null; };
  return find(f) || find(R.foeFor({road: R.roadFrom(mainConquestMaps(), ()=> [])}, run, p.kind, run.row, run.lane));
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
function expeditionFightRule(run, snap){
  const p = run && !run.over && run.pending; if(!p || p.k !== 'fight') return null;
  if(!p.live) return 'start';
  return snap && snap.mode === 'rogue' && snap.matchUid === p.live ? 'resume' : 'lost';
}
function expeditionFightLost(runId){ return expeditionUpdate(s=> !!s.run && s.run.id === runId && BramblewoodRogue.fightDone(expeditionCtx(), s.run, false, 0, Date.now())) ? 'lost' : false; }
function expeditionDecideNow(m){
  if(!m || m.mode !== 'rogue' || m.resultDecided) return false;
  const a = m.players[1].hq.hp <= 0, b = m.players[2].hq.hp <= 0; m.winner = m.forcedWinner != null ? m.forcedWinner : (a && b ? 0 : a ? 2 : 1);
  noteMatchResultDecided(m); settleExpeditionFight(m); return true;
}
function expeditionV4Foe(runId){
  const R = BramblewoodRogue;
  expeditionUpdate(s=>{ const r = s.run, p = r && r.pending; if(!r || r.id !== runId || !p || p.k !== 'fight' || p.kind !== 'fight' || p.foe) return false;
    const ctx = expeditionCtx(); return R.setFoe(r, R.pickFoe(r, R.poolFor(ctx, r, [], 'me'))); });
  const run = expeditionLoad().run; return run && run.id === runId && run.pending ? run.pending.foe : null;
}
function expeditionV4Deal(engine, f, stats, events){
  const P = {1: engine.newPlayer(1, f.A.deck, f.castle(f.hpA)), 2: engine.newPlayer(2, f.B.deck, f.castle(f.hpB))}, side = id=> id === 1 ? 'A' : 'B';
  if(f.boss){ Object.assign(P[2].hq, f.hqB); if(f.hqB.shieldLayers) P[2].hq.shieldLayers = f.hqB.shieldLayers.slice(); if(f.B.openingExtra) P[2].openingExtra = f.B.openingExtra; P[2].loopCards = []; }
  if(f.B.leader){ P[2].reserveLeaders = [f.B.leader]; P[2].leaderPlan = true; } else if(f.B.reserve && f.B.reserve.length) P[2].reserveLeaders = f.B.reserve.slice();
  [[1, f.fmA, f.fmB, f.me], [2, f.fmB, f.fmA, f.foe]].forEach(([id, fm, other, s])=>{ const pl = P[id];
    if(fm.arm) pl.hqArmor = (pl.hqArmor || 0) + fm.arm; if(fm.sh){ pl.hq.shield = (pl.hq.shield || 0) + fm.sh; pl.hq.maxShield = Math.max(pl.hq.maxShield || 0, pl.hq.shield); }
    if(fm.lumber) pl.lumber = (pl.lumber || 0) + fm.lumber;
    engine.draw(pl, Math.max(1, 3 + (fm.draw || 0) - (other.foeHand || 0)), side(id), stats, events);
    if(s) applyPerkRanks(BramblewoodRogue.relicRanks(s), engine, pl, stats); });
  if(f.boss && f.node.rules && f.node.rules.actions > 1 && engine.applySecondPlayerBonus) engine.applySecondPlayerBonus(P[2], 'B', stats, events);
  return P;
}
function peopleOfDeck(deck){
  const defs = getCardDefs(), tally = {};
  let otters = 0;
  Object.entries(deck||{}).forEach(([id, n])=>{ const d = defs[id]; if(d && (d.archetypes||[]).includes('Otter')) otters += n; });
  Object.entries(deck||{}).forEach(([id, n])=>{
    const d = defs[id]; if(!d) return;
    peopleOfCard(d).forEach(p=>{
      if(p==='legion' && !(d.archetypes||[]).includes('Otter') && !otters) p = 'deep';
      tally[p] = (tally[p]||0) + n;
    });
  });
  const best = Object.entries(tally).sort((a,b)=> b[1]-a[1])[0];
  return best ? best[0] : 'folk';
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
function cd1BossMap(node){ try{ const all = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : [], mid = matchState && matchState.conquestNode && matchState.conquestNode.mapId;
  return all.find(m=> (m.nodes || []).includes(node)) || all.find(m=> mid && m.id === mid) || null; }catch(e){ return null; } }
function cd1BossLife(card, ms){
  let gone = false; const skip = ()=> end(true);
  const end = fast=>{ if(gone) return; gone = true; document.removeEventListener('pointerdown', skip, true);
    if(fast && card.animate && !reducedMotion()){ const a = card.animate([{opacity:0, transform:'translateX(10%)'}], {duration:180, easing:'ease-in', fill:'forwards'}); a.onfinish = a.oncancel = ()=> card.remove(); setTimeout(()=> card.remove(), 800); }
    else card.remove(); };
  document.addEventListener('pointerdown', skip, true); setTimeout(()=> end(false), ms);
  return end;
}
function lf2ListOf(ent, secKey){ return secKey === 'cards' ? ent.cards : secKey === 'special' ? ent.special : (ent.submaps[String(secKey).replace(/^sub:/, '')] || []); }
function rv2Update(ov){
  ov.querySelectorAll('.pk1-mc-sec.has-rv1').forEach(sec=>{
    let x = 0, y = 0, xu = 0, yu = 0, un = 0;
    sec.querySelectorAll('.rv1-tile').forEach(t=>{ if(t.dataset.rvKind === 'added' || t.dataset.rvKind === 'egg' || t.dataset.rvBaby === '1') return;
      const want = t.dataset.rvKind === 'chosen' ? !t.classList.contains('is-flipped') : t.classList.contains('is-flipped'); if(!want) return;
      const c = t.dataset.rvCarried === '1'; if(c) y++; else x++; if(t.dataset.rvUnlikely === '1'){ un++; return; } if(c) yu++; else xu++; });
    const tg = sec.dataset.rvN ? {n: +sec.dataset.rvN, m: +sec.dataset.rvM} : null, txt = rv2CountText(x, y, tg) + (un ? ' · ' + TX('ui.ui13-count-wo-unlikely', {counts: rv2CountText(xu, yu, tg)}) : '');
    ov.querySelectorAll(`[data-rv2-count="${sec.dataset.rvI}"] .rv2-ct`).forEach(el=>{ el.textContent = txt; });
  });
}
function rvAddedOf(top){ const a = rvSpecialAdd[top]; return Array.isArray(a) ? a.filter(x=> typeof x === 'string') : []; }
function ui13RefreshTile(ov, tile){
  if(!tile || !tile.isConnected) return;
  const defs = getCardDefs(), id = tile.dataset.rvId, sec = tile.dataset.rvSec, kind = tile.dataset.rvKind, tmp = document.createElement('div');
  let fresh = null;
  if(kind === 'egg' || kind === 'added' || kind === 'ui39'){ const card = tile.querySelector('.vis4-mc-card'), why = card ? card.getAttribute('data-zoom-why') || '' : ''; if(!card || !defs[id]) return;
    tmp.innerHTML = vis4MapCardTilesHTML([id], defs, kind === 'egg' ? {large: true, why} : kind === 'ui39' ? {packs: true, large: true, power: true, why} : {packs: true, large: true}); fresh = tmp.firstElementChild; card.replaceWith(fresh); }
  else { const e = rvTileEntries.get(sec + '|' + id + '|' + kind); if(!e || !defs[id]) return; tmp.innerHTML = rv1TileHTML(e, kind, defs, sec); fresh = tmp.firstElementChild; tile.replaceWith(fresh); }
  rv2Update(ov); try{ if(fresh) wireRewardZoom(fresh.matches('[data-zoom]') ? fresh.parentNode : fresh); }catch(e){}
}
function ui19McEarlierSkillKeys(top, defs, ok){
  const n = mapNumberOf(top), keys = new Set(); keys.uses = new Map(); if(n === null) return keys;
  (typeof mainConquestMaps === 'function' ? mainConquestMaps() : []).forEach(mm=>{ const k = mapNumberOf(mm.id); if(k === null || k >= n) return;
    let secs = []; try{ secs = mapPoolSections(mm.id); }catch(e){}
    secs.filter(s=> s.key === 'cards').forEach(s=>{ const ids = (s.ids || []).filter(ok).filter(id=> defs[id]);
      if(typeof ui28SkillMeet !== 'function'){ ids.forEach(id=> ui18CardSkillKeys(defs[id]).forEach(x=> keys.add(x.key))); return; }
      ui19McSkillRows(ids, defs).forEach(r=>{ if(ui28SkillMeet(r, defs, k).met){ keys.add(r.key); if(typeof ui35UseSigs === 'function') r.ids.forEach(id=>{ const u = ui35UseSigs(defs[id]).get(r.key); if(u){ if(!keys.uses.has(r.key)) keys.uses.set(r.key, new Set()); u.forEach(x=> keys.uses.get(r.key).add(x)); } }); } }); }); });
  return keys;
}
function ui28PowerBadgeHTML(id){
  const r = ui28PowerOf(id); if(!r) return '';
  const sg = n=> n > 0 ? '+' + n : String(n), tip = TX('ui.ui24-power', {n: sg(r.n)}) + (r.adv != null ? ' · ' + TX('ui.ui28-power-adv', {n: sg(r.adv)}) : '') + (r.date ? ' · ' + TX('ui.ui24-power-date', {date: r.date}) : '');
  let mk = ''; try{ const b0 = (typeof liveCards !== 'undefined' && liveCards[id]) || CARD_DEFS_BASELINE[id]; mk = ui32PowerMarkHTML(b0); }catch(e){}
  return `<b class="ui28-pow ${r.n > 0 ? 'is-up' : r.n < 0 ? 'is-down' : 'is-zero'}" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">${escapeHtml(sg(r.n))}</b>`.replace(/^(.*)$/, m=> mk ? `<span class="ui32-pw">${m}${mk}</span>` : m);
}
function ui32DefAtLevel(b0, measuredAt){
  if(!b0) return null;
  const k = b0.source && b0.source.kind, lv0 = !!(b0.basic || b0.rarity === 'starter' || b0.tutorial || b0.quest || k === 'quest' || k === 'errand' || k === 'base' || b0.id === 'wandering-traveller');
  let a = b0.attack, h = b0.health;
  if(lv0 && measuredAt !== 0){ const ov = b0.levelStats && (b0.levelStats[1] || b0.levelStats['1']), r = v=> v == null ? v : Math.max(v > 0 ? 1 : 0, Math.round(v * 1.10));
    a = ov && ov.attack != null ? ov.attack : r(a); h = ov && ov.health != null ? ov.health : r(h); }
  return {attack: a || 0, health: h || 0, effects: b0.effects || {}};
}
function ui32FxMap(fx){ const m = {}; if(typeof eng35Expand === 'function') fx = eng35Expand(fx); Object.keys(fx || {}).forEach(k=>{ if(k === 'triggers' || k === 'hatchling') return;   const v = fx[k]; if(v === false || v == null || v === 0) return; m[k] = v === true ? 1 : (Number(v) || 1); }); return m; }
function ui32SkillText(m){ const ks = Object.keys(m); if(!ks.length) return TX('ui.ui32-no-skills'); return ks.map(k=>{ const p = skillDefOf(k); return (p && p.label ? p.label : k) + (m[k] > 1 ? ' ' + m[k] : ''); }).join(', '); }
function ui24McRecs(mapId, defs){
  const m = mpMapById(mapId); if(!m) return [];
  const out = [];
  SKILL_RECS.forEach(r=>{ if(r.mapName !== m.name || !r.fx) return; const d = defs[r.card];
    const have = new Set(d ? ui18CardSkillKeys(d).map(x=> x.key) : []);
    Object.keys(r.fx).forEach(k=>{ const p = skillDefOf(k); if(!p || have.has(k)) return; out.push({key: k, p, card: d ? (d.name || r.cardName) : r.cardName, why: r.why, fx: r.fx}); }); });
  return out;
}
function ui35UseSigs(d){
  const out = new Map(); if(!d || typeof eng35FusedKey !== 'function') return out;
  const add = (k0, v)=>{ if(!skillValOn(v)) return; const f = eng35FusedKey(k0), gk = typeof eng35GivesKeyOf === 'function' ? eng35GivesKeyOf(f) : null; if(f === k0 && !(gk === k0 || (v && typeof v === 'object'))) return; if(!out.has(f)) out.set(f, new Set()); out.get(f).add(k0 + ':' + JSON.stringify(v)); };
  const e = d.effects || {}; Object.keys(e).forEach(k=> add(k, e[k]));
  const ls = d.levelSkills || {}; Object.keys(ls).forEach(L=>{ const o = ls[L] || {}; Object.keys(o).forEach(k=> add(k, o[k])); });
  return out;
}
function ui30McSugg(mapId){
  try{ if(!mapId || (typeof mpIsSub === 'function' && mpIsSub(mapId))) return new Map(); const src = (typeof MAP_INTRO_SUGG !== 'undefined' && MAP_INTRO_SUGG) ? MAP_INTRO_SUGG : {};
    const out = new Map(); (src[mapId] || []).forEach(e=>{ if(e && e.skill && !out.has(e.skill) && (typeof skillDefOf !== 'function' || skillDefOf(e.skill))) out.set(e.skill, e.why || ''); }); return out; }catch(e){ return new Map(); }
}
function ui28SugPillHTML(tip, isNew){ const t = isNew ? TX('ui.fp1-sug-new-tip') + ' · ' + tip : tip;
  return ` <i class="ui28-sug${isNew ? ' is-sug-new' : ''}" title="${escapeAttr(t)}" aria-label="${escapeAttr(t)}">${escapeHtml(TX(isNew ? 'ui.fp1-sug-new' : 'ui.ui28-suggested'))}</i>`; }
function ui30SuggPillHTML(key, sugg, early){
  if(!sugg || !sugg.has(key)) return ''; const why = sugg.get(key), tip = TX('ui.ui30-sugg-intro-tip') + (why ? ': ' + why : '');
  return ui28SugPillHTML(tip, !!early && !early.has(key));
}
function ui30SuggTilesHTML(sugg, shown, early, arr){
  if(!sugg || !sugg.size) return ''; let h = '';
  sugg.forEach((why, key)=>{ if(shown.has(key)) return; const p = skillDefOf(key); if(!p) return; let text = ''; try{ text = ui19McSkillText({key, fx: {[key]: true}}); }catch(e){}
    const ctx = TX('ui.ui30-sugg-missing') + (why ? ' (' + why + ')' : '');
    h += `<li class="ui19-sk ui30-sugg-tile${early && !early.has(key) ? ' is-sug-new' : ''}" data-ui19-skill="${escapeAttr(key)}" data-ui30-sugg="1" ${typeof eng35TileAttrs === 'function' ? eng35TileAttrs(key, p.label, text, ctx) : `title="${escapeAttr(p.label + (text ? ': ' + text : '') + (why ? ' (' + why + ')' : ''))}"`}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml((typeof SKILL_ICON !== 'undefined' && SKILL_ICON[key]) || '•')}</span><span class="ui19-sk-main"><b>${escapeHtml(p.label)}</b>${ui30SuggPillHTML(key, sugg, early)}</span></li>`;
    if(arr) arr.push({key, html: h.slice(h.lastIndexOf('<li'))}); });
  return h;
}
function ui31GreyQHTML(lvl){
  const tip = lvl > 0 ? TX('ui.eng28-later') + ' (' + TX('ui.codex-skill-lvl', {n: lvl}) + ')' : SKILL_Q_TIP;
  return ` <span class="skill-q${lvl > 0 ? ' eng28-later' : ''} ui31-grey-q" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">?</span>`;
}
function eng35AliasOf(k){ const L = eng35Lib(); return L ? L.aliasOf(k) : null; }
function eng35FamilyOf(k){ const L = eng35Lib(); return L ? L.familyOf(k) : null; }
function eng35GivesText(o){
  if(o == null || typeof o !== 'object' || Array.isArray(o)) return Array.isArray(o) ? '[' + o.join(', ') + ']' : String(o);
  const ks = Object.keys(o);
  if(ks.length && ks.every(k=> o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]))) return ks.map(k=> k + ' ' + eng35GivesText(o[k])).join(' · ');
  const parts = []; if('attack' in o || 'health' in o) parts.push('+' + (Number(o.attack) || 0) + '/+' + (Number(o.health) || 0));
  ks.filter(k=> k !== 'attack' && k !== 'health').forEach(k=>{ let lb = k; try{ const p = skillDefOf(k); if(p && p.label) lb = p.label; }catch(e){} parts.push(lb + (o[k] === true ? '' : ' ' + (typeof o[k] === 'object' ? eng35GivesText(o[k]) : o[k]))); });
  return '{' + parts.join(', ') + '}';
}
function eng35DeliveryOf(key){ try{ return typeof skillDeliveryOf === 'function' ? skillDeliveryOf(key) : 'none'; }catch(e){ return 'none'; } }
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
function eng35TipHide(t){ if(eng35TipEl) eng35TipEl.hidden = true; if(t && t.removeAttribute) t.removeAttribute('aria-describedby'); }
function ms1Done(){ try{ return JSON.parse(localStorage.getItem(MS1_KEY) || '{}') || {}; }catch(e){ return {}; } }
function mapui2Range(mapId){
  try{ const n = mapNumberOf(mapId); if(n == null || n < 0) return null; const lv = [referencePlayerLevel(n)], e = EARLY_ENEMY_LEVEL[n];
    if(e) lv.push(...e); else if(n >= ROAD_LEVEL_CURVE.enemySchedule.firstMap) lv.push(roadEnemyScheduleLevel(n, 0), roadEnemyScheduleLevel(n, 1));
    return {lo: Math.floor(Math.min(...lv)), hi: Math.min(MAPUI2_TOP, Math.ceil(Math.max(...lv)))};
  }catch(e){ return null; }
}
function mapui2LvOf(mapId){ const r = mapui2Range(mapId); return !r ? null : mapui2Lv && mapui2Lv.mapId === mapId ? mapui2Lv.lv : r.hi; }
function mapui2AtLevel(r, defs, lv){
  if(lv == null) return r; const keysOf = typeof ux8CardSkillKeys === 'function' ? ux8CardSkillKeys : ui18CardSkillKeys;
  return Object.assign({}, r, {ids: r.ids.filter(id=>{ const d = defs[id], x = d && keysOf(d).find(q=> q.key === r.key); return !!x && x.lvl <= Math.max(lv, typeof cardBaseLevel === 'function' ? cardBaseLevel(d) : 0); })});
}
function mapskClash(top){ const own = mapTableSet(top), fit = mapskAff(top), keep = MAPSK_KEEP[top] || [], n = mapNumberOf(top); return new Set((MAPSK_CLASH[MAP_BIOME_OF[top]] || []).filter(k=> !own.has(k) && !fit.has(k) && !keep.includes(k)).concat(n != null && n <= 40 ? Object.keys(MAPSK_DNI) : [])); }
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
function mapskAff(top){
  const score = new Map(), rules = new Set(), fm = typeof MAP_FIELDS_BASE !== 'undefined' && MAP_FIELDS_BASE.maps && MAP_FIELDS_BASE.maps[top];
  if(fm) Object.values(fm.fights || {}).forEach(f=> Object.keys(f.rules || {}).forEach(k=>{ if(f.rules[k]) rules.add(k); }));
  [MAPSK_AFF.biome[MAP_BIOME_OF[top]] || []].concat([...rules].map(r=> MAPSK_AFF.field[r] || [])).forEach(l=> l.forEach((k, i)=> score.set(k, (score.get(k) || 0) + 20 - i)));
  return score;
}
function mapskUnique(key){ const C = SKILL_CLASSES || {}, has = l=> (l || []).some(e=> (e && e.id || e) === key); return has(C.lord) ? 'lord' : has(C.signature) ? 'sig' : ''; }
function mapskSuggestLord(n){ const o = (SKILL_CLASSES && SKILL_CLASSES.suggestLord) || null, out = new Map(); if(!o) return out;
  if(Array.isArray(o)) o.forEach(e=>{ if(e && e.map === n) out.set(e.id, e); }); else (o[n] || []).forEach(e=> out.set(e && e.id || e, e && e.id ? e : {id: e})); return out; }
function mapskLordRank(k){ const i = ((SKILL_CLASSES && SKILL_CLASSES.ranked) || []).indexOf(k); return i < 0 ? 99 : i; }
function mapskDecorate(html, cls, pills){ return html.replace('class="ui19-sk', 'class="ui19-sk ' + cls).replace(/<\/span><\/li>$/, (pills || '') + '</span></li>'); }
function ui19McSkillsHTML(top, ids, defs, ok, mapId, otherIds){
  const LV = typeof mapui2LvOf === 'function' ? mapui2LvOf(mapId || top) : null;
  const uniq = [...new Set(ids)], rows = ui19McSkillRows(uniq, defs).map(r=> typeof mapui2AtLevel === 'function' ? mapui2AtLevel(r, defs, LV) : r).filter(r=> r.ids.length), mainKeys = new Set(rows.map(r=> r.key));
  const focus = typeof mapFocusSet === 'function' ? mapFocusSet(mapId || top) : new Set();
  const tbl0 = typeof mapTableSet === 'function' ? mapTableSet(mapId || top) : new Set();
  const uniqO = [...new Set((otherIds || []).filter(id=> !uniq.includes(id)))], rowsO = ui19McSkillRows(uniqO, defs).map(r=> typeof mapui2AtLevel === 'function' ? mapui2AtLevel(r, defs, LV) : r).filter(r=> r.ids.length && !mainKeys.has(r.key) && !focus.has(r.key) && !tbl0.has(r.key)), early = ui19McEarlierSkillKeys(top, defs, ok), kw = (typeof MAP_KEYWORDS !== 'undefined' ? MAP_KEYWORDS : {})[mapId || top];
  const mapN = (()=>{ try{ return mapNumberOf(top); }catch(e){ return null; } })();
  const recs0 = typeof ui24McRecs === 'function' ? ui24McRecs(mapId || top, defs) : [];
  const sugg = typeof ui30McSugg === 'function' && !tbl0.size ? ui30McSugg(mapId || top) : new Map()  , sp = k=> '';
  const flagOf = (arr, isMain)=> arr.map(r=>{ const mt = typeof ui28SkillMeet === 'function' ? ui28SkillMeet(r, defs, mapN, LV) : {met: true, lvl: 0};
    return Object.assign(r, {isNew: isMain && mt.met && !early.has(r.key), p: skillDefOf(r.key), grey: !mt.met, greyLvl: mt.lvl, outside: !isMain, late: !mt.met && mt.lvl > 0, lateBaby: !mt.met && mt.lvl > 0 && r.ids.every(id=> cardKindOf(defs[id]) === 'baby')}); }).filter(r=> r.p).map(r=> Object.assign(r, {isFocus: isMain && focus.has(r.key) && !r.grey})).sort((a, b)=> (ux7Rank(a) - ux7Rank(b)) || (b.ids.length - a.ids.length) || String(a.p.label).localeCompare(String(b.p.label)));
  function ux7Rank(r){ return r.outside ? 0 : r.isNew ? 0 : r.isFocus ? 1 : r.grey ? 3 : 2; }
  const flaggedMain = flagOf(rows, true), flaggedOther = flagOf(rowsO, false), flagged = flaggedMain.concat(flaggedOther);
  const tipA = (key, label, text, ctx, aria)=> typeof eng35TileAttrs === 'function' ? eng35TileAttrs(key, label, text, ctx, aria) : `title="${escapeAttr(label + ': ' + text + (ctx ? ' (' + ctx + ')' : ''))}"`;
  const pill = (cls, key, tipKey, tipArgs)=> ` <i class="ui35-pill is-${cls}" title="${escapeAttr(TX(tipKey, tipArgs))}">${escapeHtml(TX(key))}</i>`;
  const cxo = typeof ui35CodexOf === 'function' ? ui35CodexOf(mapId || top) : null, cx = k=> cxo && cxo.map.has(k) ? pill('cx', 'ui.mapui2-pill-codex', 'ui.ui35-pill-cx' + cxo.map.get(k) + '-tip') : '';
  const sugNew = k=> !early.has(k), sugCls = k=> sugNew(k) ? ' is-sug-new' : '';
  const sugPill = (tip, k)=> typeof ui28SugPillHTML === 'function' ? ui28SugPillHTML(tip, sugNew(k)) : ` <i class="ui28-sug" title="${escapeAttr(tip)}">${escapeHtml(TX('ui.ui28-suggested'))}</i>`;
  const rmTbl = tbl0, rmSp = new Set((((typeof MAP_SPECIAL_SKILL_NAMES !== 'undefined' ? MAP_SPECIAL_SKILL_NAMES : {})[mapNumberOf(mapId || top)]) || []).map(x=> x.toLowerCase()));
  const isRm = r=> !!(rmTbl.size && r.isNew && !r.outside && !rmTbl.has(r.key) && !rmSp.has(String(r.p && r.p.label || '').toLowerCase()));
  try{ mapskPrem = typeof mapskPremiere === 'function' ? mapskPremiere(defs, ok) : null; }catch(e){ mapskPrem = null; }
  flaggedMain.forEach(r=>{ if(!rmTbl.size || mapN == null || r.late || rmTbl.has(r.key) || early.has(r.key) || rmSp.has(String(r.p.label).toLowerCase()) || !(r.isNew || r.grey)) return;
    const gate = typeof SKILL_REVEAL !== 'undefined' ? Number(SKILL_REVEAL[r.key]) : NaN, plan = mapskPrem && mapskPrem.plan.get(r.key);
    r.isNew = true; r.grey = false; r.until = plan > mapN ? plan : gate > mapN ? gate : null; });
  const li = r=>{ const rm = isRm(r), why = r.grey ? (r.greyLvl > 0 ? TX('ui.ui28-grey-lvl', {n: r.greyLvl}) : TX('ui.ui28-grey-hidden')) : '';
    return `<li class="ui19-sk${r.grey ? ' is-grey' : r.isNew ? ' is-new' + (rm ? ' is-focus-remove' : '') : r.outside ? ' is-other' : ' is-carried'}${r.isFocus ? ' is-focus' : ''}${r.late ? ' is-late' : ''}" data-ui19-skill="${escapeAttr(r.key)}" ${tipA(r.key, r.p.label, ui19McSkillText(r), TX('ui.ui19-mc-count', {n: r.ids.length, total: uniq.length}) + (rm ? ' - ' + TX('ui.mc3-on', {cards: r.ids.map(id=> defs[id].name).join(', ')}) : '') + (why ? ' - ' + why : ''))}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml(SKILL_ICON[r.key] || '•')}</span><span class="ui19-sk-main"><b>${escapeHtml(r.p.label)}</b>${r.grey && typeof ui31GreyQHTML === 'function' ? ui31GreyQHTML(r.greyLvl) : ''}${r.lateBaby ? pill('baby', 'ui.ui13-tag-baby', 'ui.ux8-late-baby-tip') : rm ? ` <i class="ui35-pill is-remove" title="${escapeAttr(TX('ui.ux7-focus-remove-tip'))}">${escapeHtml(TX('ui.ux7-focus-remove'))}</i>` : r.isNew ? ` <i class="ui19-new" title="${escapeAttr(TX('ui.ui19-mc-new-tip'))}">${escapeHtml(TX('ui.ui19-mc-new'))}</i>` : ''}${rm && r.until ? `<small class="mc3-until">${escapeHtml(TX('ui.mc3-until', {n: r.until}))}</small>` : ''}</span></li>`; };
  const focusAdd = [...new Set([...focus, ...(typeof mapTableSet === 'function' ? mapTableSet(mapId || top) : [])])].filter(k=> !mainKeys.has(k) && skillDefOf(k));
  const have = new Set(rows.concat(rowsO).map(r=> r.key).concat(focusAdd)), seenRec = new Set();
  let ctr = []; try{ ctr = typeof ui34CounterRows === 'function' ? ui34CounterRows(flaggedMain, defs, have) : []; }catch(e){ ctr = []; }
  const ctrKeys = new Set(ctr.map(r=> r.key));
  const recs = recs0.filter(r=>{ if(have.has(r.key) || ctrKeys.has(r.key) || seenRec.has(r.key)) return false; seenRec.add(r.key); return true; });
  const rli = r=> `<li class="ui19-sk is-rec${sugCls(r.key)}" data-ui24-rec="${escapeAttr(r.key)}" ${tipA(r.key, r.p.label, ui19McSkillText(r), TX('ui.ui24-rec-tip', {card: r.card}) + (r.why ? ' (' + r.why + ')' : ''), r.p.label + ': ' + TX('ui.ui24-rec-for', {card: r.card}))}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml(SKILL_ICON[r.key] || '•')}</span><span class="ui19-sk-main"><b>${escapeHtml(r.p.label)}</b>${sugPill(TX('ui.ui24-rec-tip', {card: r.card}) + (r.why ? ' (' + r.why + ')' : ''), r.key)}</span></li>`;
  const kwMissing = kw && !have.has(kw) && !ctrKeys.has(kw) && skillDefOf(kw) ? `<li class="ui19-sk is-sugg${sugCls(kw)}" data-ui19-skill="${escapeAttr(kw)}" ${tipA(kw, skillDefOf(kw).label, ui19McSkillText({key: kw, fx: {[kw]: true}}), TX('ui.ui24-intro-missing'))}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml(SKILL_ICON[kw] || '•')}</span><span class="ui19-sk-main"><b>${escapeHtml(skillDefOf(kw).label)}</b>${sugPill(TX('ui.ui24-intro-missing'), kw)}</span></li>` : '';
  const suggShown = new Set([...have, ...ctrKeys, ...(kwMissing ? [kw] : []), ...recs.map(r=> r.key)]);
  const suggArr = [], suggTiles = typeof ui30SuggTilesHTML === 'function' ? ui30SuggTilesHTML(sugg, suggShown, early, suggArr) : '';
  const suggMissingN = [...sugg.keys()].filter(k=> !suggShown.has(k) && skillDefOf(k)).length, blueRoom = Math.max(0, 15 - recs.length - (kwMissing ? 1 : 0) - suggMissingN);
  let picks = []; try{ picks = typeof ui34ClaudePicks === 'function' && blueRoom ? ui34ClaudePicks(mapId || top, defs, new Set([...suggShown, ...sugg.keys(), ...(kw ? [kw] : [])]), blueRoom) : []; }catch(e){ picks = []; }
  const pickTiles = picks.map(r=> `<li class="ui19-sk is-rec is-claude-pick${sugCls(r.key)}" data-ui34-pick="${escapeAttr(r.key)}" ${tipA(r.key, r.p.label, ui19McSkillText({key: r.key, fx: {[r.key]: true}}), TX('ui.ui34-pick-tip', {card: r.card, theme: r.theme || '-'}), r.p.label + ': ' + TX('ui.ui24-rec-for', {card: r.card}))}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml(SKILL_ICON[r.key] || '•')}</span><span class="ui19-sk-main"><b>${escapeHtml(r.p.label)}</b>${sugPill(TX('ui.ui34-pick-tip', {card: r.card, theme: r.theme || '-'}), r.key)}</span></li>`);
  const cxShown = new Set([...suggShown, ...sugg.keys(), ...picks.map(r=> r.key)]);
  const cxKeys = cxo ? [...cxo.map.keys()].filter(k=> !cxShown.has(k)) : [], cxTiles = cxKeys.map(k=>{ const p = skillDefOf(k); let text = ''; try{ text = ui19McSkillText({key: k, fx: {[k]: true}}); }catch(e){}
    const ctx = TX('ui.ui35-codex-ctx'); return `<li class="ui19-sk is-rec ui35-codex-tile" data-ui35-codex="${escapeAttr(k)}" data-ui19-skill="${escapeAttr(k)}" ${typeof eng35TileAttrs === 'function' ? eng35TileAttrs(k, p.label, text, ctx) : `title="${escapeAttr(p.label + (text ? ': ' + text : ''))}"`}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml((typeof SKILL_ICON !== 'undefined' && SKILL_ICON[k]) || '•')}</span><span class="ui19-sk-main"><b>${escapeHtml(p.label)}</b>${cx(k)}</span></li>`; });
  const addTiles = focusAdd.map(k=>{ const p = skillDefOf(k); let text = ''; try{ text = ui19McSkillText({key: k, fx: {[k]: true}}); }catch(e){}
    return `<li class="ui19-sk${focus.has(k) ? ' is-focus' : ''} is-focus-add" data-ux7-focus-add="${escapeAttr(k)}" data-ui19-skill="${escapeAttr(k)}" ${tipA(k, p.label, text, TX('ui.ux7-focus-add-tip'))}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml(SKILL_ICON[k] || '•')}</span><span class="ui19-sk-main"><b>${escapeHtml(p.label)}</b> <i class="ui35-pill is-focus" title="${escapeAttr(TX('ui.ux7-focus-add-tip'))}">${escapeHtml(TX('ui.ux7-focus-add'))}</i></span></li>`; });
  const sugSet = new Set([...sugg.keys(), ...recs0.map(r=> r.key), ...(kw ? [kw] : [])]);
  const ctrTiles = ctr.map(r=> typeof ui34CounterTileHTML === 'function' ? ui34CounterTileHTML(r, defs, null, tipA, k=> sugSet.has(k) ? sugPill(TX('ui.ui30-sugg-intro-tip'), k) : '') : '')
  const newN = flaggedMain.filter(r=> r.isNew).length;
  ;
  const T = [], put = (cat, key, html, own)=>{ T.push({cat, key, html, own: own || 0}); }, sc = k=> sugNew(k) ? 1 : 6;
  const xp = (cls, label, tip)=> ` <i class="ui35-pill is-${cls}" title="${escapeAttr(tip)}">${escapeHtml(label)}</i>`;
  flaggedMain.forEach(r=> put(r.late ? 5.5 : r.isNew ? (isRm(r) ? 3 : 0) : 5, r.key, li(r), r.ids.length));
  flaggedOther.forEach(r=> put(r.late ? 5.5 : 5, r.key, li(r), r.ids.length));
  focusAdd.forEach((k, i)=> put(2, k, addTiles[i]));
  const sheetOnly = tbl0.size > 0, ideaFrom = T.length;
  ctr.forEach((r, i)=>{ if(ctrTiles[i]) put(sugSet.has(r.key) ? sc(r.key) : 6, r.key, ctrTiles[i]); });
  if(kwMissing) put(sc(kw), kw, kwMissing);
  suggArr.forEach(e=> put(sc(e.key), e.key, e.html));
  recs.forEach(r=> put(sc(r.key), r.key, rli(r)));
  picks.forEach((r, i)=> put(sc(r.key), r.key, pickTiles[i]));
  cxKeys.forEach((k, i)=> put(6, k, cxTiles[i]));
  const hasMs = typeof mapskDecorate === 'function', dec = hasMs ? mapskDecorate : h=> h, sugLord = hasMs ? mapskSuggestLord(mapN) : new Map(), dniOf = k=> hasMs && mapN != null && mapN <= 40 ? MAPSK_DNI[k] || '' : '';
  sugLord.forEach((e, k)=>{ const p = skillDefOf(k) || {label: e.name || k}; if(!T.some(t=> t.key === k)){ let text = ''; try{ text = skillDefOf(k) ? ui19McSkillText({key: k, fx: {[k]: true}}) : ''; }catch(x){}
    put(1, k, `<li class="ui19-sk is-rec" data-ui19-skill="${escapeAttr(k)}" ${tipA(k, p.label, text || e.why || '', e.why && text ? e.why : '')}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml(SKILL_ICON[k] || e.mark || '•')}</span><span class="ui19-sk-main"><b>${escapeHtml(p.label)}</b></span></li>`); } });
  if(sheetOnly) T.slice(ideaFrom).forEach(t=> { t.idea = true; });
  const clash = hasMs && typeof mapskClash === 'function' ? mapskClash(top) : new Set();
  T.forEach(t=>{ const dni = dniOf(t.key), u = hasMs ? mapskUnique(t.key) : '', sl = sugLord.has(t.key) ? xp('sug-lord', TX('ui.mapsk-sug-lord'), TX('ui.mapsk-sug-lord')) : '';
    if(dni){ t.cat = 4; t.html = dec(t.html, 'is-dni', xp('dni', TX('ui.mapsk-dni'), TX(dni))); return; }
    if((t.cat === 5 || t.cat === 5.5) && !t.idea && clash.has(t.key)){ t.cat = 4.5; t.html = dec(t.html, 'is-notsug', xp('notsug', TX('ui.em-not'), TX('ui.em-not-tip'))); return; }
    if(t.cat === 1 && !/^<li class="[^"]*is-sug-new/.test(t.html)) t.html = dec(t.html, 'is-sug-new', '');
    if(u || sl){ t.cat = 7; t.html = dec(t.html, 'is-' + (u || 'lord'), sl); } });
  const aff = hasMs ? mapskAff(top) : new Map(), lab = k=>{ try{ return String(skillDefOf(k).label); }catch(e){ return k; } };
  const lr = k=> hasMs ? mapskLordRank(k) : 0;
  T.sort((a, b)=> (a.cat - b.cat) || (a.cat === 7 ? lr(a.key) - lr(b.key) : 0) || ((aff.get(b.key) || 0) - (aff.get(a.key) || 0)) || (b.own - a.own) || lab(a.key).localeCompare(lab(b.key)));
  const legend = [['new', TX('ui.uiq2-leg-new')], ['sugnew', TX('ui.fp1-leg-sug-new')], ['add', TX('ui.mapui2-leg-add')], ['rem', TX('ui.mapui2-leg-rem')], ['sugg', TX('ui.uiq2-leg-sugg')], ['carried', TX('ui.uiq2-leg-carried')], ...(T.some(t=> t.cat === 4.5) ? [['notsug', TX('ui.em-not')]] : [])].filter(([k])=> !sheetOnly || (k !== 'sugnew' && k !== 'sugg'));
  const mainT = T.filter(t=> !t.idea), ideaT = T.filter(t=> t.idea), tileN = mainT.length;
  return `<section class="pk1-mc-sec ui19-mc-skills" id="ui19McSkills"><h3>${escapeHtml(TX('ui.ui19-mc-skills'))} <small>${flagged.length}</small> <small class="ui35-newn${newN ? ' has-new' : ''}" data-ui35-new="${newN}" title="${escapeAttr(TX('ui.ui35-new-count-tip'))}">${escapeHtml(TX('ui.ui35-new-count', {n: newN}))}</small></h3>${tileN ? `<p class="uiq2-legend">${legend.map(([k, t])=> `<span class="is-${k}">${escapeHtml(t)}</span>`).join('')}</p><ul class="ui19-sk-list">${mainT.map(t=> t.html).join('')}</ul>` : `<p class="panel-sub">${escapeHtml(TX('ui.ui19-mc-none'))}</p>`}${ideaT.length ? `<details class="ui19-ideas" id="ui19McIdeas"><summary>${escapeHtml(TX('ui.skalign1-ideas', {n: ideaT.length}))}</summary><ul class="ui19-sk-list">${ideaT.map(t=> t.html).join('')}</ul></details>` : ''}${typeof mapui2BarHTML === 'function' ? mapui2BarHTML(mapId || top) : ''}${typeof ms1SwapsHTML === 'function' ? ms1SwapsHTML(mapId || top, defs) : ''}</section>`;
}
function ui34CountersOf(key){
  const T = (typeof SKILL_COUNTER_TABLE !== 'undefined' && SKILL_COUNTER_TABLE) || {}, out = [], c = (T.counters || {})[key], st = (T.applies || {})[key];
  if(c) (c.counters || []).forEach(x=> out.push({skill: x.skill, why: x.why, unc: !!x.uncertain}));
  if(st){ const sc = (T.statuses || {})[st]; if(sc) (sc.counters || []).forEach(x=> out.push({skill: x.skill, why: x.why, unc: !!x.uncertain}));
    out.push({skill: 'status:' + st, why: TX('ui.ui34-resist-why', {name: TX('ui.eng36-st-' + st)}), unc: false}); }
  return out;
}
function ui34ClaudePicks(mapId, defs, exclude, room){
  const maps = typeof ui22McMaps === 'function' ? ui22McMaps(mapId).filter(Boolean) : [], cn = (typeof CLAUDE_NEW !== 'undefined' && CLAUDE_NEW) || {}, picks = [], seen = new Set();
  const add = (id, theme)=>{ const d = defs[id]; if(id && !seen.has(id) && d && !d.token && !d.test){ seen.add(id); picks.push({id, d, theme: theme || ''}); } };
  maps.forEach(m=> ((cn.theme5 || {})[m.id] || []).forEach(e=> add(e.id, '')));
  const labels = new Set(maps.map(m=>{ if(!m.sub){ const n = mapNumberOf(m.id); return n == null ? '' : String(n); } const k = ((m.nodes || [])[0] || {}).key || ''; return k.replace(/-[^-]+$/, ''); }).filter(Boolean));
  Object.keys(cn.skillrec || {}).filter(l=> labels.has(l)).forEach(l=> cn.skillrec[l].forEach(e=> add(e.id, '')));
  maps.forEach(m=>{ const e = (cn.content17 || {})[m.id]; ((e && e.groups) || []).slice().sort((a, b)=> (b.current ? 1 : 0) - (a.current ? 1 : 0)).forEach(g=> (g.picks || []).forEach(q=> add(q.id, g.theme))); });
  const by = new Map();
  picks.forEach(pk=> ui18CardSkillKeys(pk.d).forEach(({key})=>{ if(exclude.has(key) || !ui34DefOk(key)) return; let e = by.get(key); if(!e){ e = {key, p: skillDefOf(key), n: 0, card: pk.d.name || pk.id, theme: pk.theme, at: by.size}; by.set(key, e); } e.n++; }));
  return [...by.values()].sort((a, b)=> (b.n - a.n) || (a.at - b.at)).slice(0, Math.max(0, room || 0));
}
function ui22McMaps(mapId){ const top = mpTopOf(mapId); return mpIsSub(mapId) ? [mpMapById(mapId)] : [mpMapById(top)].concat(mpSubsOf(top)); }
function ui22McRewardsHTML(mapId, defs, ok){
  const roleLabel = {reward: TX('ui.ui22-role-reward'), first: TX('ui.ui22-role-first'), challenge: TX('ui.ui22-role-challenge')};
  const fights = [];
  [mpIsSub(mapId) ? mpMapById(mapId) : mpMapById(mpTopOf(mapId))].filter(Boolean).forEach(map=> (map.nodes || []).forEach(node=>{
    const own = nodeRewardCardIds(map.id, node.key).concat(rw3NodeIds(map.id, node.key)).filter(ok), pack = nodeFirstPackCardIds(map.id, node.key).filter(id=> ok(id) && !own.includes(id));
    const items = own.map(id=> ({id, role: cardRewardIsChallenge(map.id, node, id) ? 'challenge' : 'reward'})).concat(pack.map(id=> ({id, role: 'first'})));
    if(items.length) fights.push({code: skirmishCode(map.id, node.key), name: node.name || '', icon: node.icon || '', items});
  }));
  const body = fights.length ? `<div class="vis4-mc-row rv1-row ui40-row ui22-row">${fights.map(f=> f.items.map(x=> ui22McTile(x.id, defs, x.role, roleLabel[x.role], f)).join('')).join('')}</div>` : '';
  return `<section class="pk1-mc-sec rv2-panel ui22-rewards" id="ui22McRewards"><h3>${escapeHtml(TX('ui.ui22-rewards-title'))} <small>${fights.length}</small></h3>${body || `<p class="panel-sub">–</p>`}</section>`;
}
function ui47AdminOf(top){ const l = UI47_ADMIN_ADD[top]; return Array.isArray(l) ? l.filter(x=> typeof x === 'string' && x) : []; }
function rw3Fights(key){ const m = mpMapById(key); return ((m && m.nodes) || []).filter(n=> (n.kind || 'skirmish') === 'skirmish' && !n.tower && !n.virtual); }
function rw3NodeOf(id){
  const k = rw3MapOf(id); if(!k) return ''; const set = (rw3State.node || {})[id]; if(set) return set;
  const fights = rw3Fights(k), list = rw3List(k), i = list.indexOf(id); if(!fights.length) return '';
  return k + ':' + fights[Math.min(fights.length - 1, Math.floor((i + 0.5) * fights.length / Math.max(list.length, 2)))].key;
}
function rw3Publish(){
  clearTimeout(rw3Timer);
  rw3Timer = setTimeout(async ()=>{ let ok = false; try{ ok = (typeof cloudCardAdmin !== 'undefined' && cloudCardAdmin) ? await cloudWriteCardOverride('__cfg:reward3', {data: rw3Row(), deleted: false, deleted_snapshot: null}) : false; }catch(x){ ok = false; }
    ui37Status = {ok, at: Date.now()}; const s = document.getElementById('ui37Status'); if(s) s.textContent = ui37StatusText(); }, 700);
}
function applyCloudReward3(r){
  const localAt = rw3State.localAt || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) rw3Publish(); }, 4000); return; }
  const d = (!r.deleted && r.data) || {}, o = x=> (x && typeof x === 'object' && !Array.isArray(x)) ? x : {}, lists = x=>{ const out = {}; Object.entries(o(x)).forEach(([k, l])=>{ if(Array.isArray(l)) out[k] = l.filter(i=> typeof i === 'string' && i); }); return out; };
  rw3State = {r: lists(d.r), f: lists(d.f), node: o(d.node), n: o(d.n), localAt: 0};
  try{ localStorage.setItem(RW3_KEY, JSON.stringify(rw3State)); }catch(e){} rw3Refresh();
}
function rw3Refresh(){
  try{ ui37Notify(); }catch(e){}
  try{ const ov = document.getElementById('pk1MapCardsOverlay'), c = ov && !ov.hidden && ov._ui32Skills; if(c){ const defs = getCardDefs();
    [['ui22McRewards', ui22McRewardsHTML(c.mapId, defs, c.ok)], ['rw3Free', rw3FreeHTML(c.mapId, defs)]].forEach(([id, html])=>{ const old = ov.querySelector('#' + id); if(!old || !html) return; const t = document.createElement('div'); t.innerHTML = html; old.replaceWith(t.firstElementChild); wireRewardZoom(t); }); } }catch(e){}
  try{ if(packsetLive) packsetLive.draw(); }catch(e){}
}
function rw3Commit(){ rw3State.localAt = Date.now(); try{ localStorage.setItem(RW3_KEY, JSON.stringify(rw3State)); }catch(e){} rw3Publish(); rw3Refresh(); }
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
function rw3FreeRows(defs){ const fi = rw3FightIndex(); return rw3FreeIds(defs).map(id=> ({id, src: rw3FreeSource(id, defs[id], fi)})); }
function rw3FreeTileHTML(r, defs){
  const d = defs[r.id], s = r.src, pill = (cls, t, tip)=> `<b class="rv2-pill ${cls}"${tip ? ` title="${escapeAttr(tip)}"` : ''}>${t}</b>`;
  const chip = !s ? pill('rw3-none', '⚠ ' + escapeHtml(TX('ui.rw3-no-free'))) : s.general ? pill('rw3-src', '🍼 ' + escapeHtml(TX('ui.rw3-general')), TX('ui.rw3-where-general')) : s.code ? pill('rw3-src', '📍 ' + escapeHtml(s.code), TX('ui.rw3-elsewhere', {code: s.code})) : pill('rw3-src', escapeHtml(s.txt), s.tip || s.txt);
  const add = s ? '' : `<button type="button" class="btn small rw3-add" data-rw3-free="${escapeAttr(r.id)}">➕ ${escapeHtml(TX('ui.rw3-add'))}</button>`;
  return `<div class="ui37-tile ui39-tile rw3-ftile${s ? '' : ' is-noFree'}" data-rw3-fid="${escapeAttr(r.id)}">${ui39PlainTileHTML(r.id, defs, '')}<span class="ui37-pills">${chip}</span>${add}${rw3IsReward(d) || rw3IsBaby(d) ? rw3CtlHTML(RW3_FREE_MAP, r.id, d, true) : ''}</div>`;
}
function rw3FreeHTML(mapId, defs){
  if(!adminModeEnabled || (mapId !== RW3_FREE_MAP && mapId !== 'mtut')) return '';
  const rows = rw3FreeRows(defs).sort((a, b)=> (a.src ? 1 : 0) - (b.src ? 1 : 0) || String(defs[a.id].name).localeCompare(defs[b.id].name)), none = rows.filter(r=> !r.src).length;
  return `<section class="pk1-mc-sec rv2-panel rw3-free" id="rw3Free"><h3>${escapeHtml(TX('ui.rw3-free-title'))} <small>${rows.length}</small>${none ? ` <small class="rw3-none-n">⚠ ${none}</small>` : ''}</h3><div class="vis4-mc-row rv1-row ui40-row">${rows.map(r=> rw3FreeTileHTML(r, defs)).join('')}</div></section>`;
}
function ui37Save(){ try{ localStorage.setItem(UI37_KEY, JSON.stringify(ui37Picks)); }catch(e){} }
function ui37Ent(top){ const e = ui37Picks[top] || {}; return {yes: ui37Arr(e.yes), no: ui37Arr(e.no), t: (e.t && typeof e.t === 'object') ? e.t : {}, after: typeof e.after === 'string' ? e.after : ''  , localAt: e.localAt || 0}; }
function ui37FlagOf(top, id){ const e = ui37Ent(top); return e.yes.includes(id) ? 'yes' : e.no.includes(id) ? 'no' : ui47IsAdminAdded(top, id) ? 'yes' : ''; }
function mc3DeckCards(){
  const out = new Map(), add = (id, l)=>{ if(!out.has(id)) out.set(id, new Set()); out.get(id).add(l); };
  ['otters', 'hummingbirds', 'both'].forEach(f=>{ [1, 2].forEach(st=>{ try{ Object.keys(tutorialDecksFor(st, f).mine || {}).forEach(id=> add(id, 'T-' + st)); }catch(e){} }); try{ Object.keys(starterDeckParts(f).all).forEach(id=> add(id, TX('ui.ux8-tag-starter'))); }catch(e){} });
  return out;
}
function mc3Flag(top, id){ return ui37FlagOf(top, id) || (mapNumberOf(top) === 0 && mc3TutSet().has(id) ? 'yes' : ''); }
function mc3Go(v){ if(v === 'T') mc3OpenTutorial(); else pk1OpenMapCards(v); }
function mc3OpenTutorial(){
  const ov = document.getElementById('pk1MapCardsOverlay'); if(!ov || !adminModeEnabled) return;
  const defs = getCardDefs(), decks = mc3DeckCards(), ids = mc3TutList().filter(id=> defs[id] && !defs[id].token && !defs[id].test);
  ids.sort((a, b)=> roadRarityStep(defs[a].rarity) - roadRarityStep(defs[b].rarity) || String(defs[a].name).localeCompare(String(defs[b].name)));
  ui38Css(); ui47Css(); ui37Live = null; mapui2Show = null; ov._ui32Skills = null; ov.oncontextmenu = null;
  const tile = id=> `<div class="ui37-tile ui39-tile" data-ui37-id="${escapeAttr(id)}">${ui39PlainTileHTML(id, defs, '')}<span class="ui37-pills">${[...(decks.get(id) || [])].filter(l=> l.startsWith('T-')).map(l=> `<b class="ui37-from">${l}</b>`).join('')}</span></div>`;
  ov.innerHTML = `<div class="modal pk1-mc-modal" data-ui39="1" role="dialog" aria-modal="true" aria-labelledby="pk1McTitle"><div class="modal-head-row"><h2 id="pk1McTitle">${escapeHtml(TX('ui.pk1-map-cards-title', {name: 'T · ' + TX('tutorial.tutorial')}))}</h2><button type="button" class="modal-close-btn" id="pk1McClose" aria-label="Close">✕</button></div>`
    + `<div class="ui37-head">${mc3MapSelectHTML('T')}</div><p class="mc3-line">${escapeHtml(TX('ui.mc3-tut-line'))}</p><section class="pk1-mc-sec ui39-list"><div class="vis4-mc-row rv1-row ui37-row">${ids.map(tile).join('')}</div></section></div>`;
  ov.hidden = false;
  const close = ()=>{ ov.hidden = true; ov.innerHTML = ''; };
  ov.onchange = e=>{ if(e.target.matches('[data-mc3-map]')) mc3Go(e.target.value); };
  ov.onclick = e=>{ if(e.target === ov || e.target.closest('#pk1McClose')) return close(); const c = e.target.closest('.rv1-tile .vis4-mc-card'); if(c){ e.stopPropagation(); ui13EditFromGallery(ov, c.closest('.rv1-tile')); } };
  try{ wireRewardZoom(ov); }catch(e){}
}
function ui37MapsData(){
  return mainConquestMaps().filter(m=> !m.reserved).map(m=>{ const e = ui37Ent(m.id); let list = []; try{ list = mpEntry(m.id).cards; }catch(x){} return {id: m.id, n: mapNumberOf(m.id), name: m.name, icon: m.icon || '', list, yes: ui47YesList(m.id)  , no: e.no}; }).filter(x=> x.n != null);
}
function ui37StatusText(){ return !ui37Status ? '' : ui37Status.ok ? '☁️ ' + TX('ui.ui37-saved-cloud') : '💾 ' + TX('ui.ui37-saved-local'); }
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
function ui39PlainTileHTML(id, defs, why, x){
  const dd = defs[id], pt = dd ? basicPackTierOf(dd) : 0; x = x || {};
  const pack = pt && !(!adminModeEnabled && isCardHiddenForPlayer(dd)) ? `<b class="rv2-pill is-pack" title="${escapeAttr(packTierName(pt) || TX('ui.rw5-where-pack-later'))}">📦 ${escapeHtml(TX('ui.pk1-in-pack', {n: pt}))}</b>` : '';
  return `<span class="rv1-tile is-ui39${x.cls ? ' ' + x.cls : ''}" data-rv-id="${escapeAttr(id)}" data-rv-sec="ui39" data-rv-kind="ui39"${x.attrs || ''}${x.title ? ` title="${escapeAttr(x.title)}"` : ''}>${x.mark || ''}${vis4MapCardTilesHTML([id], defs, {packs: true, large: true, power: true, why})}<span class="rv2-pills">${ui13IsBaby(id, defs) ? `<b class="rv2-pill is-baby" title="${escapeAttr(TX('ui.ui13-tip-baby'))}">${escapeHtml(TX('ui.ui13-tag-baby'))}</b>` : ''}${ux8IsStarter(id, defs) ? `<b class="rv2-pill is-starter" title="${escapeAttr(TX('ui.ux8-tip-starter'))}">${escapeHtml(TX('ui.ux8-tag-starter'))}</b>` : ''}${pack}${rw3PillHTML(id, dd)}${x.pills || ''}</span></span>`;
}
function ar1Save(){ try{ localStorage.setItem(AR1_KEY, JSON.stringify(ar1Local)); }catch(e){} }
function ar1Publish(mapId){
  clearTimeout(ar1Timers[mapId]);
  ar1Timers[mapId] = setTimeout(async ()=>{ try{ if(typeof cloudCardAdmin !== 'undefined' && cloudCardAdmin) await cloudWriteCardOverride('__cfg:card-wants:' + mapId, {data: {kind: 'card-wants', mapId, mapNo: mapNumberOf(mapId), wants: ar1WantsOf(mapId)}, deleted: false, deleted_snapshot: null}); }catch(e){} }, 500);
}
function ui44ProsSubs(){ return (typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []).filter(m=> ui44IsSub(m.id)); }
function ui29Ok(defs){ return id=>{ const d = defs[id]; return !!d && !d.token && !d.test && !d.derivedFrom && !/@(lv|p)\d/.test(id) && (adminModeEnabled || !isEasterEgg(d)); }; }
function ui29Sort(ids, defs){ return ids.slice().sort((a, b)=> roadRarityStep(defs[a].rarity) - roadRarityStep(defs[b].rarity) || String(defs[a].name).localeCompare(String(defs[b].name))); }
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
function ui29LiveIndex(){
  const defs = getCardDefs(), out = {};
  ui29Lists().forEach(x=>{ if(x.adv || !(x.kind === 'shop' || x.kind === 'unsold') || !(x.pool >= 1 && x.pool <= 10)) return; ui29ListCards(x, defs).forEach(id=>{ if(!out[id]) out[id] = x.plan; }); });
  return out;
}
function packfac1Outside(defs){
  const ok = ui29Ok(defs), out = [];
  Object.keys(defs).forEach(id=>{ if(!ok(id)) return; const s = cardSourceOf(defs[id]); if(s.kind === 'pack' && Number(s.tier) === 11) return; out.push(id); });
  return out;
}
function packfac1SkillsHTML(l, live, defs){
  const rows = ui19McSkillRows(live, defs).filter(r=> skillDefOf(r.key)), outRows = new Map(ui19McSkillRows(packfac1Outside(defs), defs).map(r=> [r.key, r.ids.length]));
  if(!rows.length) return '';
  const lab = r=> String(skillDefOf(r.key).label), tile = r=>{ const n = outRows.get(r.key) || 0, p = skillDefOf(r.key);
    const pill = n ? ` <i class="ui35-pill is-faction-also" data-packfac1-also="${n}" title="${escapeAttr(TX('ui.packfac1-also-tip', {n}))}">${escapeHtml(TX('ui.packfac1-also', {n, s: n === 1 ? '' : 's'}))}</i>` : '';
    return `<li class="ui19-sk ${n ? 'is-carried' : 'is-new'}" data-ui19-skill="${escapeAttr(r.key)}" data-packfac1="${n ? 'carried' : 'only'}" ${eng35TileAttrs(r.key, p.label, ui19McSkillText(r), TX('ui.ui19-mc-count', {n: r.ids.length, total: live.length}))}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml(SKILL_ICON[r.key] || '•')}</span><span class="ui19-sk-main"><b>${escapeHtml(p.label)}</b>${pill}</span></li>`; };
  const un = r=> outRows.get(r.key) ? 0 : 1;
  rows.sort((a, b)=> un(b) - un(a) || b.ids.length - a.ids.length || lab(a).localeCompare(lab(b))); const only = rows.filter(r=> !outRows.get(r.key)).length;
  return `<section class="pk1-mc-sec rv2-panel ui29-sec ui19-mc-skills" data-ui29-sec="skills" data-packfac1-only="${only}"><h3>${escapeHtml(TX('ui.ui19-mc-skills'))} <small>${rows.length}</small> <small>${escapeHtml(TX('ui.packfac1-only-n', {n: only}))}</small></h3><p class="uiq2-legend"><span class="is-new">${escapeHtml(TX('ui.packfac1-leg-only'))}</span><span class="is-carried">${escapeHtml(TX('ui.packfac1-leg-also'))}</span></p><ul class="ui19-sk-list">${rows.map(tile).join('')}</ul></section>`;
}
function ui29MainHTML(l){
  const defs = getCardDefs(), P = ui29Plan(), live = ui29ListCards(l, defs), pr = ui29Proposal(l, live), pk = pr.pk, starterBy = l.kind === 'starter' ? ui29StarterPicks() : null;
  const picks = ui29PicksOf(l.plan), added = picks.added.filter(id=> defs[id] && !live.includes(id)), sug = pr.sug.filter(s=> defs[s.id]);
  const mine = live.length - picks.cut.filter(id=> live.includes(id)).length + picks.accept.filter(id=> sug.some(s=> s.id === id)).length + added.length;
  const zone = (P.zones || []).find(z=> z.pack === l.plan);
  const info = [];
  if((l.kind === 'shop' || l.kind === 'unsold') && l.pool >= 1 && l.pool <= 10) info.push(ui29MapsLine(l.pool));
  if(zone) info.push(`<p class="panel-sub ui29-zone" data-ui29-zone="${escapeAttr(zone.id)}">${escapeHtml(TX('ui.ui29-zone', {id: zone.id, a: zone.maps[0], b: zone.maps[1], name: zone.name}))}${zone.submaps && zone.submaps.length ? ' · ' + escapeHtml(TX('ui.ui29-side-maps', {maps: zone.submaps.join(', ')})) : ''}</p>`);
  if(pk && pk.rule) info.push(`<p class="panel-sub ui29-rule">${escapeHtml(pk.rule)}</p>`);
  if(pk && pk.note) info.push(`<p class="panel-sub ui29-rule">${escapeHtml(pk.note)}</p>`);
  if(!P.packs || !Object.keys(P.packs).length) info.push(`<p class="panel-sub">${escapeHtml(TX('ui.ui29-no-plan'))}</p>`);
  const counts = TX('ui.ui29-counts', {now: live.length, mine, proposed: pk && pk.proposed != null ? pk.proposed : '–'});
  const tiles = live.map(id=> ui29TileHTML(l, id, defs, 'in', pr.out[id], starterBy)).join('');
  const sTiles = sug.map(s=> ui29TileHTML(l, s.id, defs, 'sug', s)).join('');
  const aTiles = added.map(id=> ui29TileHTML(l, id, defs, 'added', null)).join('');
  return `<div class="ui29-head"><h3 id="ui29ListTitle">${escapeHtml(l.icon + ' ' + l.name)}</h3><span class="ui29-counts" id="ui29Counts">${escapeHtml(counts)}</span></div>${info.join('')}
    <section class="pk1-mc-sec rv2-panel ui29-sec" data-ui29-sec="in"><h3>${escapeHtml(TX('ui.ui29-in-list'))} <small>${live.length}</small></h3><div class="vis4-mc-row rv1-row">${tiles || `<span class="panel-sub">${escapeHtml(TX('ui.ui29-empty'))}</span>`}</div></section>
    ${l.kind === 'faction' ? packfac1SkillsHTML(l, live, defs) : ''}
    ${sug.length ? `<section class="pk1-mc-sec rv2-panel ui29-sec ui29-sug-sec" data-ui29-sec="sug"><h3>${escapeHtml(TX('ui.ui28-suggested'))} <small>${sug.length}</small></h3><p class="panel-sub">${escapeHtml(TX('ui.ui29-suggested-sub'))}</p><div class="vis4-mc-row rv1-row">${sTiles}</div></section>` : ''}
    <section class="pk1-mc-sec rv2-panel ui29-sec" data-ui29-sec="special" data-rv-special="1"><h3>${escapeHtml(TX('ui.ui29-special-title'))} <small>${added.length}</small></h3><div class="ui28-sp-add"><button type="button" class="btn small" id="ui29Add" title="${escapeAttr(TX('ui.ui29-add-tip'))}">${escapeHtml(TX('ui.ff9-add-special'))}</button></div><div class="vis4-mc-row rv1-row">${aTiles || `<span class="panel-sub">–</span>`}</div></section>`;
}
function ui29NavHTML(cur){
  const L = ui29Lists(), btn = l=> `<button type="button" class="ui29-nav-btn${l.key === cur ? ' is-on' : ''}" data-ui29-list="${escapeAttr(l.key)}" aria-pressed="${l.key === cur}"><span aria-hidden="true">${escapeHtml(l.icon)}</span> ${escapeHtml(l.name)}</button>`;
  return `<h4>${escapeHtml(TX('ui.ui29-nav-shop'))}</h4>${L.filter(l=> l.kind === 'shop' || l.kind === 'unsold').map(btn).join('')}<h4>${escapeHtml(TX('ui.ui29-nav-other'))}</h4>${L.filter(l=> l.kind !== 'shop' && l.kind !== 'unsold').map(btn).join('')}`;
}
function ui29KeyForMap(mapId){
  try{ const n = mapUnlockNumberOf(mapId), t = packTierOfMapNumber(n); const l = ui29Lists().find(x=> x.kind === 'shop' && !x.adv && x.pool === t) || ui29Lists().find(x=> x.pool === t); return l ? l.key : ''; }catch(e){ return ''; }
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
function ui29Draw(ov, key, keepPicker){
  const L = ui29Lists(), l = L.find(x=> x.key === key) || L[0]; if(!l) return;
  ov.dataset.ui29Cur = l.key;
  const nav = ov.querySelector('#ui29Nav'), main = ov.querySelector('#ui29Main'); if(!nav || !main) return;
  nav.innerHTML = ui29NavHTML(l.key);
  const keep = main.scrollTop; main.innerHTML = ui29MainHTML(l); if(keepPicker) main.scrollTop = keep;
  if(!keepPicker) ov.querySelectorAll('.ff9-picker').forEach(e=> e.remove());
  const ad = main.querySelector('#ui29Add'); if(ad) ad.onclick = ()=> ui29OpenPicker(ov, l);
  try{ wireRewardZoom(main); }catch(e){}
  try{ const on = nav.querySelector('.is-on'); if(on && on.scrollIntoView && nav.scrollWidth > nav.clientWidth) on.scrollIntoView({block: 'nearest', inline: 'center'}); }catch(e){}
}
function ui29ShopBarHTML(){ return adminModeEnabled ? `<div class="ui29-shop-bar"><button type="button" class="btn small" data-ui29-open="starter" title="${escapeAttr(TX('ui.ui29-btn-tip'))}">${escapeHtml(TX('ui.ui29-shop-btn'))}</button></div>` : ''; }
function flairLairNodeHTML(){ return '<span class="fl1-node-ring" aria-hidden="true"></span><span class="fl1-node-crown" aria-hidden="true">👑<i>🔥</i></span>'; }
function flairLairEntranceHTML(){ return '<span class="fl1-entry-ring" aria-hidden="true"></span><span class="fl1-entry-crown" aria-hidden="true">👑</span>'; }
function flairLairBannerHTML(){ return `<div class="fl1-banner" aria-hidden="true"><span class="fl1-kicker">${escapeHtml(TX('ui.fl1-kicker'))}</span><b class="fl1-title">${escapeHtml(TX('ui.fl1-title'))}</b><span class="fl1-sub">${escapeHtml(TX('ui.fl1-sub'))}</span></div>`; }
function ccLevel1(d){ if(cardBaseLevel(d) >= 1) return d; const s = statsAtLevel(d, 1); return Object.assign({}, d, {attack: s.attack, health: s.health}); }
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
function sbPriceS(d, cfg){ const T = sbCanon(), e = (d && d.effects) || {};
  if(!T) return {S: sbSkillCost(e, cfg), missing: []};
  sbFbSkills = (cfg && cfg.skills) || null; let r; try{ r = T.cardS(e, d || {}); }finally{ sbFbSkills = null; }
  return {S: r.S, missing: [...new Set(r.missing)]}; }
function sbRitualPts(d){ const r = d && d.effects && d.effects.ritual; return r && typeof r === 'object' ? Object.values(r).reduce((a, b)=> a + (Number(b)||0), 0) : 0; }
function sbLoad(){ const def = Object.assign({}, SB_V3_DEFAULTS, {skills:SB_DEFAULT_SKILLS, halfMiss:SB_HALF_MISS});
  let saved = null; try{ saved = JSON.parse(localStorage.getItem(SB_KEY)||'null'); }catch(e){}
  if(!saved){ for(const k of [SB_KEY_V5, SB_KEY_V3, SB_KEY_V2]){ try{ const old = JSON.parse(localStorage.getItem(k)||'null'); if(old){ saved = {}; if(old.skills) saved.skills = old.skills; if(old.halfMiss) saved.halfMiss = old.halfMiss; break; } }catch(e){} } }
  const out = Object.assign(def, saved && typeof saved === 'object' ? saved : {});
  if(Array.isArray(SKILL_COSTS_TABLE.halfMiss)) out.halfMiss = SKILL_COSTS_TABLE.halfMiss.slice();
  return out; }
function sbSkillCost(effects, cfg){
  let t = 0; Object.entries(effects||{}).forEach(([k, v])=>{
    const BB = typeof BramblewoodBudget !== 'undefined' ? BramblewoodBudget : null;
    if(BB && BB.contextFlagCovered && BB.contextFlagCovered(k, effects)) return;
    { const cx = BB && BB.contextS ? BB.contextS(k, v, inner=> sbSkillCost(inner, cfg)) : null; if(cx){ t += cx.S; return; } }
    const rule = cfg.skills[k] !== undefined ? cfg.skills[k] : SB_DEFAULT_SKILLS[k], num = typeof v === 'number' ? v : (Array.isArray(v) ? v.reduce((a, b)=> a + (+b||0), 0) : 0);
    if(rule === 'v') t += Math.max(1, num); else if(rule === '-v') t -= Math.max(1, v === true ? (SB_PAY_DEF[k] || 1) : num);   else if(typeof rule === 'number') t += rule; else t += 1 + (num > 1 ? Math.floor(num / 2) : 0); });
  return t;
}
function sbBudgetAt(d, cfg, lv){
  const g = k=> cfg[k] == null ? SB_V3_DEFAULTS[k] : cfg[k], L = Math.max(0, Number(lv)||0), c = {};
  ['base', 'perRarity', 'perWait', 'perWait2', 'perLumber', 'perLumber2', 'perRitual', 'perMap', 'levelLinDiv', 'levelDiv', 'zeroPenalty', 'scale', 'plainBonus', 'lightBonus', 'fragileUse'  ].forEach(k=> c[k] = g(k));
  let om = 0; try{ om = cardObtainMap(d); }catch(e){}
  return Math.round(BramblewoodBudget.nAt(BramblewoodBudget.baseOf(Object.assign({}, d, {obtainMap: om}), c), L, c) * BramblewoodBudget.nMultOf((d && d.effects) || {}, c) * 100) / 100;
}
function sbNMultLine(d, warnOnly){ const B = BramblewoodBudget, cfg = Object.assign({}, SB_V3_DEFAULTS, (typeof sbLoad === 'function' ? sbLoad() : {})), e = (d && d.effects) || {}, a = B.abilitiesOf(e), g = k=> cfg[k] == null ? SB_V3_DEFAULTS[k] : cfg[k], out = [];
  if(!a.length) out.push(TX('ui.budget-nmult-plain', {k: g('plainBonus')})); else if(a.every(x=> B.LIGHT.includes(x))) out.push(TX('ui.budget-nmult-light', {k: g('lightBonus')}));
  const n2 = B.skillCountOf ? B.skillCountOf(e) : a.length, warn = n2 > 2 ? `<small style="color:var(--danger, #c0392b); display:block">${escapeHtml(TX('ui.budget-two-skills', {n: n2}))}</small>` : '';
  return (out.length && !warnOnly ? `<small style="color:var(--ink-muted); display:block">${escapeHtml(out.join(' '))}</small>` : '') + warn; }
function decoDefaults(){ return {card:'', finish:'ice', frame:'default', rarity:'', biome:'auto', palette:'default', op:0.45, hue:0, sat:1, lines:0.9, angle:115, glare:1}; }
function decoLoad(){ try{ return Object.assign(decoDefaults(), JSON.parse(localStorage.getItem(DECO_KEY)||'{}')); }catch(e){ return decoDefaults(); } }
function decoGradient(st){
  const pal = DECO_PALETTES[st.palette]; if(!pal || !pal.stops) return '';
  const n = pal.stops.length - 1; return `repeating-linear-gradient(${st.angle}deg, ${pal.stops.map((c, i)=> `${c} ${Math.round(i*36/n)}%`).join(', ')})`;
}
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
function sandboxResolveRound(){
  const m = matchState; if(!m || m.mode!=='sandbox' || m.resolving || m.over) return;
  resolveRound();
}
function testKitSavePrefs(){
  if(!testKit) return;
  try{ localStorage.setItem(TESTKIT_PREFS_KEY, JSON.stringify({sel:testKit.sel, attack:testKit.attack, health:testKit.health, dmgType:testKit.dmgType, skills:testKit.skills, extraEffects:testKit.extraEffects, triggers:testKit.triggers, others:testKit.others, speed:testKit.speed})); }catch(e){}
}
function testKitSkillDefs(){ return Registry.skills().filter(sd=> TESTKIT_SKILL_KINDS.has(sd.kind) && !sd.retired); }
function testKitPickFiller(pool){
  if(testKit.others==='dummy' || !pool.length) return TESTKIT_DUMMY_ID;
  return pool[Math.floor(Math.random()*pool.length)];
}
function testKitSig(m){ return [1,2].map(pid=> testKitAllCards(m,pid).map(c=>`${c.uid}:${c.hp}:${c.atk}:${c.poison||0}:${c.bleed||0}:${c.decay||0}`).join(',')).join('|'); }
function testKitResetReason(m, beforeSig){
  const mine = testKitAllCards(m,1), theirs = testKitAllCards(m,2);
  const subjectAlive = mine.some(c=> c.uid===testKit.subjectUid);
  const others = mine.filter(c=> c.uid!==testKit.subjectUid).length + theirs.length;
  if(!subjectAlive) return 'Test card died';
  if(others===0) return 'All other cards died';
  if(!theirs.length) return 'Enemy side wiped out';
  testKit.stall = (testKitSig(m)===beforeSig) ? testKit.stall+1 : 0;
  if(testKit.stall>=TESTKIT_STALL_ROUNDS) return 'Stalemate';
  if(testKit.round>=TESTKIT_ROUND_CAP) return `Round cap (${TESTKIT_ROUND_CAP})`;
  return '';
}
function testKitStatusHTML(){
  const m = matchState;
  const pending = testKit.pendingReset ? `<div class="tk-pending">↻ Applying after this round…</div>` : '';
  const tally = Object.keys(testKit.counts).map(k=>`${escapeHtml(k)} ×${testKit.counts[k]}`).join(' · ');
  const subj = getCardDefs()[testKit.sel];
  return `<div class="tk-status-main"><b>Field #${testKit.fieldNo}</b> · ${subj?escapeHtml(subj.name):''} <span class="tk-subject-key">(gold ring)</span></div>
    <div class="tk-status-sub">Round ${testKit.round}${testKit.stall?` · idle ${testKit.stall}/${TESTKIT_STALL_ROUNDS}`:''}${testKit.running?'':' · ⏸ paused'}</div>
    ${testKit.lastReason?`<div class="tk-status-sub">Last reset: ${escapeHtml(testKit.lastReason)}</div>`:''}
    ${tally?`<div class="tk-status-sub">${tally}</div>`:''}${pending}`;
}
function testKitPanelHTML(){
  const isTest = testKit.sel===TESTKIT_CARD_ID;
  return `<aside class="testkit-panel" id="testKitPanel" aria-label="Test Kit controls">
    <div class="tk-head"><h2>🧪 Test Kit</h2></div>
    <div class="tk-transport" id="tkTransport">${testKitTransportHTML()}</div>
    <div class="tk-status" id="tkStatus" aria-live="polite">${testKitStatusHTML()}</div>
    ${testKitManualHTML()}
    <section class="tk-section">
      <h3>Card under test</h3>
      <div class="tk-combo">
        <input data-text-filter autocomplete="off" type="search" id="tkSearch" placeholder="Filter cards…" value="${escapeAttr(testKit.search)}" role="combobox" aria-controls="tkOptions" aria-expanded="true">
        <div class="tk-options" id="tkOptions" role="listbox" aria-label="Cards">${testKitPickerRowsHTML()}</div>
      </div>
      <div id="tkSummary">${isTest ? '' : testKitSelectedSummaryHTML()}</div>
      ${isTest ? '' : `<button type="button" class="btn small" id="tkCloneBtn" title="Copy this card's stats and skills into the Test Card so you can tweak them">✏️ Tweak as Test Card</button>`}
    </section>
    ${isTest ? `<section class="tk-section" id="tkTestEditor">
      <h3>Test Card</h3>
      <div class="tk-stat-row">
        <label>⚔ Attack <input type="number" id="tkAtk" min="0" value="${testKit.attack}"></label>
        <label>❤ Health <input type="number" id="tkHp" min="1" value="${testKit.health}"></label>
        <label>Damage <select id="tkDmg">${Registry.damageTypes().map(t=>`<option value="${t}" ${testKit.dmgType===t?'selected':''}>${t}</option>`).join('')}</select></label>
      </div>
      ${Object.keys(testKit.extraEffects||{}).length ? `<div class="tk-extra">+ copied extras: ${Object.keys(testKit.extraEffects).map(escapeHtml).join(', ')} <button type="button" class="tk-link" id="tkClearExtra">clear</button></div>` : ''}
      <div class="tk-skill-head"><span>Skills <small id="tkSkillCount">(${Object.keys(testKit.skills).length} on)</small></span>${Object.keys(testKit.skills).length?'<button type="button" class="tk-link" id="tkClearSkills">clear all</button>':''}</div>
      ${testKitTourHTML()}
      <input data-text-filter autocomplete="off" type="search" id="tkSkillSearch" placeholder="Filter skills…" value="${escapeAttr(testKit.skillSearch)}">
      <div class="tk-skills" id="tkSkills">${testKitSkillListHTML()}</div>
      ${testKitTriggersHTML()}
    </section>` : ''}
    <section class="tk-section">
      <h3>Everyone else</h3>
      <div class="tk-seg" role="radiogroup" aria-label="Other cards">
        <button type="button" class="tk-speed-btn ${testKit.others==='random'?'is-on':''}" role="radio" aria-checked="${testKit.others==='random'}" data-tkothers="random">🎲 Random cards</button>
        <button type="button" class="tk-speed-btn ${testKit.others==='dummy'?'is-on':''}" role="radio" aria-checked="${testKit.others==='dummy'}" data-tkothers="dummy">🎯 Training dummies</button>
      </div>
      <p class="tk-hint">1 ally + 3 enemies around your card. Brambles are practice walls (they never fall). The field resets when your card dies, everything else dies, nothing changes for ${TESTKIT_STALL_ROUNDS} rounds, or after ${TESTKIT_ROUND_CAP} rounds.</p>
    </section>
  </aside>`;
}
function testKitRefreshStatus(){ const el = document.getElementById('tkStatus'); if(el && testKit) el.innerHTML = testKitStatusHTML(); }
function testKitLogDivider(text){ pushLog({type:'tkDivider', text}); }
function scrollKeyOf(el, root){ if(el.id) return '#' + el.id; const cls = (el.className && typeof el.className === 'string') ? el.className.trim().split(/\s+/)[0] : el.tagName; const all = [...root.querySelectorAll(el.id ? '#' + el.id : '.' + cls)]; return '.' + cls + ':' + all.indexOf(el); }
function testKitRerenderPanel(focusId){
  const old = document.getElementById('testKitPanel'); if(!old) return;
  const saved = captureScrolls(old);
  const sel = focusId && document.getElementById(focusId); const caret = sel && sel.selectionStart;
  const tmp = document.createElement('div'); tmp.innerHTML = testKitPanelHTML();
  old.replaceWith(tmp.firstElementChild);
  wireTestKitPanel();
  const panel = document.getElementById('testKitPanel'); restoreScrolls(panel, saved);
  if(focusId){ const f = document.getElementById(focusId); if(f){ f.focus({preventScroll:true}); try{ if(caret!=null) f.setSelectionRange(caret, caret); }catch(e){} } }
}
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
function testKitTourHTML(){
  const all = testKitSkillDefs(), i = testKit.tour, cur = i >= 0 && all[i];
  return `<div class="tk-tour"><span class="tk-tour-label">One at a time</span><button type="button" class="btn small" id="tkTourPrev" aria-label="Previous skill">◀</button><span class="tk-tour-name">${cur ? `${i+1}/${all.length} · ${escapeHtml(cur.label)}` : `${all.length} skills`}</span><button type="button" class="btn small" id="tkTourNext" aria-label="Next skill">▶</button></div>`;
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
function fxlRetype(v, to){ const T = fxlKnownTypes(); if(typeof v === 'string') return T.has(v) ? to : v; if(Array.isArray(v)) return v.map(x=> fxlRetype(x, to)); if(v && typeof v === 'object'){ const o = {}; Object.keys(v).forEach(k=> o[k] = fxlRetype(v[k], to)); return o; } return v; }
function fxlSkillEffects(sd){
  const e = {}; let from = null;
  const real = fxlRealSkillValue(sd);
  const chance = (()=>{ try{ return /%/.test(String(sd.desc(50, 1, {}))); }catch(_){ return false; } })();
  if(FXL_CHANCE_TWO.has(sd.key)) sd.apply(e, [100, 2]);
  else if(sd.key === 'explode') sd.apply(e, [1, 5]);
  else if(real){ Object.assign(e, fxlRetype(real.raw, sd.key === 'defiance' ? FXL_FOE_TYPE : FXL_MY_TYPE)); from = real.from; if(chance && sd.kind === 'number') e[sd.key] = 100; }
  else {
    const opts = (()=>{ try{ const o = typeof sd.selectOptions === 'function' ? sd.selectOptions() : sd.selectOptions; return Array.isArray(o) ? o : []; }catch(_){ return []; } })();
    const v = sd.kind === 'boolean' ? true : sd.kind === 'number' ? (chance ? 100 : (FXL_NUMBER_DEFAULTS[sd.key] || 3)) : sd.kind === 'twoNumber' ? [2, 2] : sd.kind === 'select' ? ((opts[0] && opts[0].value) || true)
      : sd.kind === 'grant' ? (sd.key === 'diurnalGrant' ? 'evasive, thorns 1' : sd.key === 'nocturnalGrant' ? 'evasive, regen 2' : 'regen 2, thorns 2') : sd.kind === 'grant2' ? ['+2/+2, evasive', 'armor 2']   : sd.kind === 'transform' ? ['', 'night', 'regen 2, thorns 2'] : sd.kind === 'ritual' ? [1, 1, 1]
      : sd.kind === 'selectNumber' ? [(opts[0] && opts[0].value) || 'damage', 3] : sd.kind === 'text' ? (()=>{ const pd = PASSIVE_DEFS.find(p=> p.key === sd.key); return pd && pd.placeholder ? String(pd.placeholder).split('·')[0].trim() : undefined; })() : sd.kind === 'types' ? [sd.key === 'defiance' ? FXL_FOE_TYPE : FXL_MY_TYPE] : sd.kind === 'cardCount' ? {defId: FXL_IDS.ally2, count: 1} : undefined;
    if(v === undefined) return {e, from, unsupported:`No card uses it yet and its value (${sd.kind}) can't be guessed.`};
    try{ sd.apply(e, v, 2); }catch(err){ return {e, from, unsupported:'Its value could not be applied.'}; }
  }
  if(!Object.keys(e).length) return {e, from, unsupported:'It writes nothing onto a card.'};
  return {e, from};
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
function fxlSig(events){ return events.map(ev=> Object.keys(ev).filter(k=> !/uid|slot/i.test(k) && ev[k] != null && typeof ev[k] !== 'object').sort().map(k=> k + '=' + ev[k]).join(',')).join('|'); }
function fxlPrepare(entry){
  const sc = fxlScenario(entry);
  if(!sc.unsupported && sc.steps && sc.steps[0] && sc.steps[0].spawn === 'subject' && !sc.withhold) sc.withhold = 'subject';
  if(!sc.unsupported && !(entry.field && (!sc.rules || !Object.keys(sc.rules).length || entry.field.visual))){
    const seeds = [4242, 777, 1234]; let same = true;
    for(const s of seeds){ const w = fxlProbe(sc, false, null, s), wo = entry.field ? fxlProbe(Object.assign({}, sc, {rules:null}), false, null, s) : fxlProbe(sc, true, null, s); if(w.error){ sc.unsupported = 'The engine threw: ' + w.error.message; break; } if(w.both !== wo.both){ same = false; break; } }
    if(!sc.unsupported && same) sc.quiet = true;
  }
  return sc;
}
function fxlRequest(fn){ if(!fxLib) return; if(fxLib.busy){ fxLib.pending = fn; fxlRenderControls(); return; } fn(); }
function closeEffectsLibrary(){
  if(!fxLib) return;
  if(fxLib.busy){ fxLib.pending = closeEffectsLibrary; fxLib.token++; return; }
  fxlSweep(); fxLib.token++;
  matchDefsOverlay = {}; invalidateCardDefs();
  if(matchState && matchState.fxLib){ matchState = null; }
  try{ if(battleWeather){ battleWeather.destroy(); battleWeather = null; } }catch(e){}
  const root = document.getElementById('view-play'); if(root) root.classList.remove('fxlib-mode');
  fxLib = null;
  switchTab('admin');
}
async function fxlRunStep(m, step){
  const E = m.engine, P = m.players, so = m.sideOf, roles = fxLib.roles, sc = fxLib.sc;
  if(step === 'round'){ await resolveRound(); return; }
  if(step.spawn){
    const u = [...sc.mine.map(x=> [1, x]), ...sc.foes.map(x=> [2, x])].find(([, x])=> x.role === step.spawn); if(!u) return;
    const events = [];
    const c = fxlPlace(E, P, so, u[0], step.spawn, u[1].slot, m.stats, events); if(!c) return;
    roles[step.spawn] = c.uid; c.wait = sc.wait[step.spawn] != null ? sc.wait[step.spawn] : 0;
    SoundKit.play();
    renderBoard(); renderHUD();
    await sleep(Math.round(500 / (m.speedMult||1)));
    for(const ev of events){ pushLog(ev); try{ renderVfxForEvent(ev); }catch(e){} await sleep(delayForEvent(ev, null)); }
    renderBoard(); renderHand(); renderHUD();
    await sleep(Math.round(400 / (m.speedMult||1)));
    return;
  }
  await resolveRound({manual:true, run: events=>{
    if(step.kill) E.debugDamage(P, so, roles[step.kill], 99999, m.stats, events);
    else if(step.dmg) E.debugDamage(P, so, roles[step.dmg], step.n || 5, m.stats, events);
    else if(step.heal) E.debugHeal(P, so, roles[step.heal], step.n || 3, m.stats, events);
    else if(step.attack) E.debugAttack(P, so, roles[step.attack], m.stats, events);
    else if(step.fire) E.debugFireTrigger(P, so, roles.subject, step.fire, m.stats, events);
    return false;
  }});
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
function packsetRecompute(){
  const st = packsetState, defs = getCardDefs(); st.tiers = {};
  if(!(st.cuts && Object.keys(st.cuts).length) && !(st.yes || []).length) return;
  Object.keys(PACKSET_PANELS).forEach(pk=>{ const m = packsetModel(pk), starts = packsetStarts(pk, m.seq), P = PACKSET_PANELS[pk];
    m.seq.forEach((x, i)=>{ let j = 0; while(j + 1 < starts.length && i >= starts[j + 1]) j++; const d = defs[x.id]; if(d && (basicPackTier0(d) || (st.yes || []).includes(x.id))) st.tiers[x.id] = P.tiers[j]; }); });
}
function packsetSetMap(id, mapId){ const st = packsetState; st.map = Object.assign({}, st.map); if(mapId) st.map[id] = mapId; else delete st.map[id]; packsetCommit(); }
function adminu1Level(r){ if(r.tutorial_done === false) return 0; if(r.xp == null || isNaN(Number(r.xp))) return null; try{ return levelFromXp(Number(r.xp)).level; }catch(e){ return null; } }
function adminu1Map(r){
  const ids = Array.isArray(r.maps_cleared) ? r.maps_cleared : []; let best = -1, map = null;
  (typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []).forEach((m, i)=>{ if(ids.includes(m.id) && i > best){ best = i; map = m; } });
  return {idx: best, label: map ? (map.icon || '') + ' ' + map.name : ''};
}
function ui17OverviewSince(now){
  const d = new Date(now); d.setHours(0, 0, 0, 0);
  return {online: new Date(now - UI17_ONLINE_MIN * 60000).toISOString(), hour: new Date(now - 3600e3).toISOString(),
    day: new Date(now - 86400e3).toISOString(), week: new Date(now - 7 * 86400e3).toISOString(), today: d.toISOString()};
}
function ui17NeedsSql(err){ const t = String((err && (err.code + ' ' + err.message)) || err || ''); return /PGRST202|42883|does not exist|not find the function|schema cache/i.test(t); }
async function ui17LoadOverview(client){
  const now = Date.now(), since = ui17OverviewSince(now), d = {at: now, net: Object.assign({}, ui17Net())};
  d.build = (typeof BUILD_ID !== 'undefined' && !String(BUILD_ID).startsWith('__')) ? BUILD_ID : 'dev';
  try{ d.presence = (typeof Social !== 'undefined' && Social.presence && Social.online) ? Social.online.size : null; }catch(e){ d.presence = null; }
  const site = (async ()=>{ const t0 = performance.now();
    try{ const r = await fetch('version.json?t=' + now, {cache: 'no-store'}); d.site = r.ok ? Math.round(performance.now() - t0) : -1;
      const id = r.headers && r.headers.get('x-vercel-id'); if(id) d.edge = String(id).split('::')[0];
      if(r.ok){ try{ const j = await r.json(); d.liveBuild = j && j.build; }catch(e){} } }catch(e){ d.site = -1; } })();
  if(!client){ await site; return d; }
  const count = async (key, table, col, gte)=>{ try{ let q = client.from(table).select('id', {count: 'exact', head: true}); if(col) q = q.gte(col, gte);
    const r = await q; d[key] = r.error ? 'err' : (r.count ?? 0); }catch(e){ d[key] = 'err'; } };
  const ping = (async ()=>{ const t0 = performance.now(); try{ const r = await client.from('profiles').select('id').limit(1); d.ping = r.error ? -1 : Math.round(performance.now() - t0); }catch(e){ d.ping = -1; } })();
  const server = (async ()=>{ try{ const r = await client.rpc('admin_overview'); d.server = r.error ? (ui17NeedsSql(r.error) ? 'sql' : 'err') : ((Array.isArray(r.data) ? r.data[0] : r.data) || {}); }catch(e){ d.server = 'err'; } })();
  await Promise.all([site, ping, server,
    count('online', 'profiles', 'last_seen_at', since.online), count('hour', 'profiles', 'last_seen_at', since.hour),
    count('day', 'profiles', 'last_seen_at', since.day), count('week', 'profiles', 'last_seen_at', since.week),
    count('total', 'profiles'), count('today', 'profiles', 'created_at', since.today),
    count('raids', 'raid_week_attempts', 'fought_at', since.hour)]);
  d.net = Object.assign({}, ui17Net());
  return d;
}
function ui17StartOverview(ov){
  const box = ov && ov.querySelector('.ui17-ov'); if(!box) return null;
  let busy = false, timer = null;
  const paint = d=>{ box.innerHTML = ui17OverviewHTML(d); const b = box.querySelector('[data-ov-refresh]'); if(b) b.onclick = load; };
  const load = async ()=>{ if(busy || !box.isConnected) return; busy = true;
    try{ paint(await ui17LoadOverview(typeof sbClient !== 'undefined' && sbClient && isSignedIn() ? sbClient : null)); }catch(e){ console.error('[Bramblewood] admin overview', e); }
    busy = false; };
  paint({net: ui17Net()});
  timer = setInterval(()=>{ if(!box.isConnected){ clearInterval(timer); return; } if(!document.hidden) load(); }, UI17_OV_REFRESH_MS);
  load();
  return {load, stop: ()=> clearInterval(timer)};
}
function onlineRaidBossCardHTML(boss){
  const deckLine = boss.stats && boss.stats.deck ? Object.keys(boss.stats.deck).length + ' card types' : '';
  const locked = !isSignedIn();
  const maxHp = (boss.stats&&boss.stats.hqHp) || 200;
  const curHp = boss.current_hp!=null ? boss.current_hp : maxHp;
  const hpPct = Math.max(0, Math.min(100, Math.round((curHp/maxHp)*100)));
  return `<div class="conquest-node kind-raidboss online-raid-node" data-bossid="${escapeHtml(boss.id)}">
    <div class="cn-ico">${raidBossIconHTML(boss, '🐲')}</div>
    <div class="cn-kind">Strength ${boss.strength}</div>
    <div class="cn-name">${escapeHtml(boss.name)}</div>
    <div class="cn-hp">🏰 ${curHp}/${maxHp} HP</div>
    <div class="raid-boss-hp-bar" title="${curHp}/${maxHp} HP remaining"><div class="raid-boss-hp-bar-fill" style="width:${hpPct}%"></div></div>
    <div class="rp-blurb">${escapeHtml(boss.blurb||'')}</div>
    <button class="btn small primary cn-fight" data-bossid="${escapeHtml(boss.id)}">${locked?'🔒 Sign in to fight':`⚔️ Fight (${escapeHtml(rankLabel('collection'))})`}</button>
  </div>`;
}
function logRaidAttempt(boss, won, rounds, damageDealt){
  if(!sbClient) return;
  const row = {
    boss_id: boss.id,
    profile_id: cloudUserId || null,
    placeholder_deck_id: null,
    deck_snapshot: myDeckCounts,
    result: won ? 'win' : 'loss',
    rounds: rounds || null,
    damage_dealt: damageDealt || 0,
    reward: won ? {gold:true, dust:true, metal:1} : {},
  };
  sbClient.from('raid_attempts').insert(row).then(()=>{}, ()=>{});
  if(damageDealt>0){
    sbClient.rpc('decrement_raid_boss_hp', {p_boss_id: boss.id, p_amount: damageDealt}).then(({data})=>{
      if(typeof data==='number' && Array.isArray(cloudRaidBosses)){
        const cached = cloudRaidBosses.find(b=>b.id===boss.id);
        if(cached) cached.current_hp = data;
        if(document.getElementById('onlineRaidNodeList') && playSubTab==='raid' && !matchState) renderRaidSubTab(document.getElementById('playSubBody'));
      }
    }, ()=>{});
  }
}
function ownedForDeck(id){
  const d = getCardDefs()[id]; if(!d) return false; if(id === HERO_ID || id === 'wandering-traveller') return true;
  if((myDeckCounts||{})[id] > 0) return true;
  return (myCardCopies[id]||[]).length > 0 || !!(myUnlockedCardIds && myUnlockedCardIds.has(id));
}
function deckCopyLimit(id, defs){
  defs = defs || getCardDefs(); const d = defs[id]; if(!d) return 0;
  return Math.max(0, Math.min(maxCopiesForRarity(((defs[editionRootId(d)] || d).rarity)), maxCopiesForRarity(d.rarity), ownedCopiesOf(id)));
}
function clampDeckToLimits(counts, leaderId){
  const defs = getCardDefs(), out = {}, cut = [];
  Object.keys(counts || {}).forEach(id=>{ const n = Math.max(0, Math.round(Number(counts[id]) || 0)); if(!n || !defs[id]) return;
    const lim = id === leaderId ? 0 : deckCopyLimit(id, defs); const k = Math.min(n, lim); if(k < n) cut.push({id, from: n, to: k}); if(k > 0) out[id] = k; });
  return {counts: out, cut};
}
function lookLabel(id, key){ if(key === 'shiny') return '✦ Shiny'; const sk = key.slice(5), k = window.UnitFX && UnitFX.SKINS[sk]; return '🎨 ' + ((k && k.name) || 'Alt art'); }
function deckLookCount(l){ return Object.values(l || {}).reduce((a, b)=> a + (b|0), 0); }
function lookTileClass(id, key){ if(key === 'shiny') return 'is-shiny'; if(key && key.startsWith('skin:')){ const k = window.UnitFX && UnitFX.SKINS[key.slice(5)]; return 'has-skin ' + ((k && k.tileClass) || ''); } return ''; }
function stackHTML(tile, depth, badge, extra, limitChip){
  const d = Math.max(1, Math.min(3, depth));
  return `<div class="pool-stack depth-${d} ${extra||''}">${tile}${badge ? `<b class="ps-count">${badge}</b>` : ''}${limitChip || ''}</div>`;
}
function deckLimitChipHTML(id, used){
  const d = getCardDefs()[id]; if(!d || id === HERO_ID) return '';
  const cap = maxCopiesForRarity(d.rarity), tip = TX('ui.pg-limit-tip', {n: used | 0, cap, rarity: _t(rarityDef(d.rarity || 'common').label), owned: ownedCopiesOf(id)});
  return `<span class="pg-limit ${(used|0) >= cap ? 'is-max' : ''}" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">${used|0}/${cap}</span>`;
}
function neDeckUsed(id){ return (myDeckCounts[id] | 0) + (id && id === myLeaderId ? 1 : 0); }
function neDeckFull(id, defs){
  defs = defs || getCardDefs(); const d = defs[id]; if(!d || id === HERO_ID) return false;
  if(id === myLeaderId) return true;
  const owned = ownedCopiesOf(id); if(owned !== Infinity && (myDeckCounts[id] | 0) >= owned) return true;
  try{ if(editionCapReached(myDeckCounts, id, defs)) return true; }catch(e){}
  try{ if(deckRankBlockFor(myDeckCounts, id, defs, deckLeaderIds())) return true; }catch(e){}
  return false;
}
function neDeckPoolStackHTML(id, defs){
  const d = defs[id], owned = ownedCopiesOf(id), used = neDeckUsed(id), left = owned === Infinity ? Infinity : Math.max(0, owned - used), full = neDeckFull(id, defs);
  const fan = neFanCopies(id).length > 1 || neFanSkins(id).length > 0;
  const tile = cardTileHTML(d, {magnetic:true, size:'full'  , extraClass: owned ? p3TileCls(id, 'tile') : ''  });
  const st = stackHTML(tile, owned === Infinity ? 3 : owned, owned === Infinity ? '' : `${left}/${owned}`, (full ? 'is-spent ne-full' : '') + (fan ? ' ne-fan-host' : ''), deckLimitChipHTML(id, used));
  return fan ? st.replace('<div class="pool-stack', `<div data-ne-fan="${escapeAttr(id)}" class="pool-stack`) : st;
}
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
function neFanRefresh(){
  if(!neFanState || !neFanState.el || !neFanState.el.isConnected){ neFanState = null; return; }
  const host = document.querySelector(`#myDeckPool [data-ne-fan="${cssEsc(neFanState.id)}"]`); if(!host){ neFanClose(); return; }
  neFanState.host = host; neFanState.el.innerHTML = neFanHTML(neFanState.id); try{ decorateHolo(neFanState.el); }catch(e){} neFanPlace(neFanState.el, host);
}
function neWirePoolFan(pool){
  if(!pool) return;
  pool.querySelectorAll('[data-ne-fan]').forEach(host=>{ const id = host.dataset.neFan; let lp = null, sx = 0, sy = 0;
    host.addEventListener('pointerenter', e=>{ if(e.pointerType !== 'mouse') return; if(neFanState && neFanState.id === id){ clearTimeout(neFanState.t); return; }
      clearTimeout(host._neT); host._neT = setTimeout(()=> neFanOpen(id, host), 260); });
    host.addEventListener('pointerleave', e=>{ if(e.pointerType !== 'mouse') return; clearTimeout(host._neT); if(neFanState && neFanState.id === id) neFanLater(); });
    host.addEventListener('pointerdown', e=>{ if(e.pointerType === 'mouse') return; sx = e.clientX; sy = e.clientY; clearTimeout(lp);
      lp = setTimeout(()=>{ lp = null; host._neLP = Date.now(); neFanOpen(id, host); try{ navigator.vibrate && navigator.vibrate(12); }catch(_){} }, 450); });
    host.addEventListener('pointermove', e=>{ if(lp && Math.hypot(e.clientX - sx, e.clientY - sy) > 10){ clearTimeout(lp); lp = null; } });
    ['pointerup', 'pointercancel'].forEach(k=> host.addEventListener(k, ()=>{ clearTimeout(lp); lp = null; }));
    host.addEventListener('click', e=>{ if(Date.now() - (host._neLP || 0) < 700){ e.stopPropagation(); e.preventDefault(); } }, true);
    host.addEventListener('contextmenu', e=>{ if(Date.now() - (host._neLP || 0) < 1500){ e.stopPropagation(); e.preventDefault(); } }, true); });
}
function neShiftHintHTML(){ return `<button type="button" class="btn small ghost ne-shift-hint ${neShowLimits ? 'is-on' : ''}" id="neShiftHint" aria-pressed="${neShowLimits}" title="${escapeAttr(TX('ui.ne-shift-tip'))}">${REL2_TOUCH ? escapeHtml(TX('ui.editor-show-limits')) : '<kbd>⇧</kbd> ' + escapeHtml(TX('ui.ne-shift-hint'))}</button>`; }
function ui35PoolTileHTML(id, defs){
  const d = defs[id], owned = ownedCopiesOf(id), used = neDeckUsed(id), left = owned === Infinity ? Infinity : Math.max(0, owned - used), full = neDeckFull(id, defs);
  const tip = d.name + (owned === Infinity ? '' : ' \u00b7 ' + TX('ui.ui35-pool-left', {left, owned})) + ' \u00b7 ' + TX('ui.ui35-pool-how');
  return `<button type="button" class="ui35-pool-tile${full ? ' is-spent ne-full' : ''}${(myDeckCounts[id] | 0) > 0 ? ' has-in' : ''}" draggable="true" data-defid="${escapeAttr(id)}" title="${escapeAttr(tip)}" aria-label="${escapeAttr(d.name + (owned === Infinity ? '' : ', ' + TX('ui.ui35-pool-left', {left, owned})))}">${cardChipHTML(d, {noDefid: true})}<b class="ui35-n">\u00d7${left === Infinity ? '\u221e' : left}</b></button>`;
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
function arenaRuleCardsHTML(rs){
  const rows = arenaAllRows(rs); if(!rows.length) return '<p class="panel-sub">Classic rules today.</p>';
  return rows.map((row, i)=> `<figure class="ar2-rule">${envCardHTML(row, i, row.art || fieldArtKeyOfRow(row, (rs && rs.rules) || {}))}<figcaption><b>${row.icon} ${escapeHtml(row.name)}</b><span>${keywordizeHTML(escapeHtml(row.text))}</span></figcaption></figure>`).join('');
}
function arenaRulesetPillHTML(rs){
  if(!rs) return '';
  return `<div class="arena-rules-pill" title="${escapeAttr(rs.name + ': ' + rs.text)}"><span aria-hidden="true">${rs.icon}</span><b>${escapeHtml(rs.name)}</b><small>${escapeHtml(rs.text)}</small></div>`;
}
async function attemptSummonLeader(preferredLane){
  const m = matchState; if(!m||m.resolving) return;
  if(m.awaitingPass) return;
  recordFightAction(m, {a:'leader', lane: preferredLane||null});
  if(m.mode==='liveRanked'){
    if(m.liveRole==='peer'){
      if(activePlayerId(m)!==m.liveMySeat) return;
      sendLiveIntent({type:'summonLeader', fromSeat:m.liveMySeat, preferredLane});
      return;
    }
    if(!m.liveReplaying && activePlayerId(m)!==m.liveMySeat) return;
  }
  const widgetEl = document.getElementById('leaderWidget');
  if(!m.leaderDefId || m.leaderUid!=null){ denyShake(widgetEl); return; }
  if(m.caged){ denyShake(widgetEl); battleToast(TX('toast.your-leader-is-caged-on-the'), 'warn'); return; }
  const activePid = activePlayerId(m);
  const me = m.players[activePid];
  const openLanes = me.row.center.length===0 ? ['center'] : ['left','right'];
  let lane;
  if(isSlotMatch(m)){
    const legal = m.engine.legalSlots(me);
    if(!legal.length){ denyShake(widgetEl); battleToast(TX('ui.fh1-row-full'), 'warn', 'drop'); return; }
    lane = (preferredLane!=null && preferredLane!=='') ? preferredLane : legal[Math.floor(Math.random()*legal.length)];
  } else if(preferredLane){
    const effectiveLane = me.row.center.length===0 ? 'center' : preferredLane;
    if(!openLanes.includes(effectiveLane)){ denyShake(widgetEl); return; }
    lane = effectiveLane;
  } else {
    lane = openLanes[Math.floor(Math.random()*openLanes.length)];
  }
  const events = [];
  let leaderOrigin = null;
  try{ const ld = window.__bwLastDrop, gc = window.__bwDropCenter || (ld && performance.now() - ld.t < 60 && (ld.x || ld.y) ? ld : null), face = widgetEl && (widgetEl.querySelector('.card-tile') || widgetEl), fr = face && face.getBoundingClientRect();
    if(gc) leaderOrigin = {x:gc.x, y:gc.y, kind:'hand', leader:true, rotate: window.__bwDropTilt != null ? window.__bwDropTilt : undefined, w: window.__bwDropW || (fr && fr.width) || null};
    else if(fr && fr.width) leaderOrigin = {x:fr.left + fr.width/2, y:fr.top + fr.height/2, kind:'hand', leader:true, fromTile:true, w:fr.width}; }catch(e){}
  const ok = m.engine.summonLeader(m.players, m.sideOf, activePid, m.leaderDefId, lane, m.stats, events);
  if(!ok){ denyShake(widgetEl); battleToast(unplayableReason(me, getCardDefs()[m.leaderDefId]), 'warn', 'drop');   return; }
  const playEv = events.find(ev=>ev.type==='play' && ev.leader);
  if(playEv) m.leaderUid = playEv.uid;
  if(playEv && leaderOrigin) pendingEntranceOrigins.set(String(playEv.uid), leaderOrigin);
  SoundKit.play();
  events.forEach(ev=>{ pushLog(ev); renderVfxForEvent(ev); });
  const wrap = document.getElementById('leaderWidgetWrap');
  if(wrap){ wrap.innerHTML = leaderWidgetHTML(m); wireLeaderWidget(); }
  if(m.leaderUid != null){ const lu = m.leaderUid;
    const fromHand = !!leaderOrigin && hasGsap() && !reducedMotion(), at = fromHand ? Math.round(handFlightSec(true)*1000) : Math.round(animMs().strike || 380);
    noteMatchFx(at + LEADER_THRONE_WAIT_MS, m);
    setTimeout(()=> leaderThroneVfx(lu, {defId: m.leaderDefId, fromHand}), at); }
  setTimeout(()=> settleStrayBoardCards(), 1600); setTimeout(()=> settleStrayBoardCards(), 3000);
  await afterPlayerAction(activePid);
}
function u3TurnFlash(m){
  if(!m || m.over || !m.raidRoundCap || matchState !== m) return;
  const off = m.coopRoundOffset | 0  , cap = (m.raidRoundCap|0) - off, n = Math.max(1, Math.min(cap, (m.round || 1) - off)); if(m._u3TurnSeen === n) return;
  const from = m._u3TurnSeen; m._u3TurnSeen = n;
  const pill = document.querySelector('.battlefield .bf-hp[data-hpribbon="B"] .bf-turn-pill.raid-clock'); if(!pill || !pill.getClientRects().length) return;
  const r = pill.getBoundingClientRect();
  document.querySelectorAll('.u3-turn-flash').forEach(e=> e.remove());
  const left = cap - n + 1, warn = left > 3 ? '' : left <= 1 ? TX('ui.u3-last-turn') : TX('ui.u3-turns-left', {n: left});
  const roll = from != null && from !== n && !reducedMotion();
  const el = document.createElement('div'); el.className = 'u3-turn-flash' + (left <= 1 ? ' is-last' : ''); el.setAttribute('role', 'status');
  el.innerHTML = `<span class="u3tf-pill"><span class="u3tf-roll">${roll ? `<span class="u3tf-old">${escapeHtml(TX('ui.u3-turn', {n: from}))}</span>` : ''}<span class="u3tf-new">${escapeHtml(TX('ui.u3-turn', {n}))}</span></span></span>${warn ? `<span class="u3tf-warn">${escapeHtml(warn)}</span>` : ''}`;
  el.style.left = (r.left + r.width/2).toFixed(1) + 'px'; el.style.top = (r.top + r.height/2 - 11).toFixed(1) + 'px';
  document.body.appendChild(el);
  const total = 260 + 420 + U3_TURN_HOLD_MS + 380;
  if(!el.animate){ el.style.opacity = '1'; setTimeout(()=> el.remove(), total); return; }
  const fade = el.animate([{opacity:0}, {opacity:1, offset:260/total}, {opacity:1, offset:(total - 380)/total}, {opacity:0}], {duration:total, easing:'linear', fill:'forwards'});
  fade.onfinish = ()=> el.remove();
  if(roll){ const o = el.querySelector('.u3tf-old'), nw = el.querySelector('.u3tf-new'), pl = el.querySelector('.u3tf-pill');
    o.animate([{transform:'translateY(0)', opacity:1}, {transform:'translateY(0)', opacity:1, offset:.45}, {transform:'translateY(-110%)', opacity:0}], {duration:620, easing:'ease-in', fill:'forwards'});
    nw.animate([{transform:'translateY(110%)', opacity:0}, {transform:'translateY(110%)', opacity:0, offset:.45}, {transform:'translateY(0)', opacity:1}], {duration:620, easing:'cubic-bezier(.2,1.4,.4,1)', fill:'forwards'});
    pl.animate([{transform:'scale(1)'}, {transform:'scale(1)', offset:.55}, {transform:'scale(1.16)', offset:.75}, {transform:'scale(1)'}], {duration:820, easing:'ease-out'}); }
}
function boardOrderOf(m, pid){
  const pl = m.players[pid];
  if(isSlotMatch(m)) return allCardsOnBoard(pl).slice().sort((a,b)=> (a.slot||0)-(b.slot||0)).map(c=> ({uid:c.uid, p:c.slot||0}));
  const list = [...pl.row.left].reverse().concat(pl.row.center, pl.row.right).filter(c=> c.hp>0);
  return list.map((c,k)=> ({uid:c.uid, p:(k+1) - list.length/2}));
}
function facingOf(m, uid){
  for(const pid of [1,2]){
    const mine = boardOrderOf(m, pid), me = mine.find(x=> String(x.uid)===String(uid)); if(!me) continue;
    const foes = boardOrderOf(m, pid===1?2:1).filter(x=> Math.abs(x.p - me.p) < 0.75);
    return {pid, foes: foes.map(x=> x.uid)};
  }
  return null;
}
function clearFacing(){
  document.querySelectorAll('.board-card.is-facing-src, .board-card.is-faced').forEach(e=> e.classList.remove('is-facing-src','is-faced'));
  document.querySelectorAll('.bf-hp.is-faced').forEach(e=> e.classList.remove('is-faced'));
  const svg = document.getElementById('facingSvg'); if(svg) svg.innerHTML = '';
}
function stampedeExpected(atk, hp, armor){ return Math.max(0, (Number(atk)||0) - Math.max(0, Number(armor)||0) - Math.max(0, Number(hp)||0)); }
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
function facingCardBusy(c){
  const t = c.querySelector('.card-tile');
  return c.matches('.landing-impact, .bee-landing, .is-entering, .entering, .ghost-preview') || c.style.position==='absolute'
    || !!(window.gsap && (gsap.isTweening(c) || (t && gsap.isTweening(t))));
}
function tryFacingHover(c, n){
  clearTimeout(facingRetryT);
  if(!c || !c.isConnected || facingHoverUid !== c.dataset.uid) return;
  if(!facingCardBusy(c)){ showFacing(c.dataset.uid); return; }
  if(n < FACING_RETRY_MAX) facingRetryT = setTimeout(()=>{ const cur = facingHoverUid != null ? boardCardEl(facingHoverUid) : null; tryFacingHover(cur && cur.matches(':hover') ? cur : null, n + 1); }, FACING_RETRY_MS);
}
function autoplayBtnInner(on){ return on ? '⏸<span class="trc-lbl"> Auto-play on</span>' : '🤖<span class="trc-lbl"> Auto-play</span>'; }
function nearestSlotTarget(rowEl, clientX){
  let best = null, bestD = Infinity;
  rowEl.querySelectorAll('.slot-target').forEach(el=>{
    const r = el.getBoundingClientRect(); const d = Math.abs((r.left + r.width/2) - clientX);
    if(d < bestD){ bestD = d; best = el; }
  });
  return best;
}
function highlightSlotTarget(rowEl, el){
  rowEl.querySelectorAll('.slot-target.slot-hover').forEach(x=>{ if(x!==el) x.classList.remove('slot-hover'); });
  if(el) el.classList.add('slot-hover');
}
function boardDropWhy(m, d, onBoard, foeHalf){
  if(onBoard && eqIsHazardDef(d)) return TX('toast.eq-hz-no');
  return onBoard && foeHalf && m.engine.isParasiteDef && m.engine.isParasiteDef(d) ? TX('toast.eq2-para-no') : null;
}
function dragToRow(row, type, e){ const ev = new Event(type, {bubbles: true, cancelable: true}); ev.dataTransfer = e.dataTransfer; ev.clientX = e.clientX; ev.clientY = e.clientY; ev.relatedTarget = e.relatedTarget; if(!row.dispatchEvent(ev)) e.preventDefault(); }
function speedLockedHints(){
  if(adminModeEnabled) return [];
  const have = speedSteps();
  return SPEED_GATES.filter(g=> !have.includes(g.speed) && (typeof mapIsCharted !== 'function' || mapIsCharted(g.map)))
    .map(g=> TX('ui.speed-locked', {speed: g.speed, n: g.map}));
}
function speedFallback(keep, steps){ return steps.includes(keep) ? keep : Math.max(1, ...steps.filter(x=> x <= keep)); }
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
function mb2FitRaidCards(m, battlefield, inner){
  const app = document.getElementById('appWrap');
  if(!app || !battlefield || !inner || !m || !m.raidFull) return null;
  const phone = mb2IsPhone(), k = phone ? 'phone' : 'pc', win = mb2SpanWindow(m);
  const gap = phone ? 4 : 8, padX = 4;
  const rowsA = MB2_RAID.frontRows + MB2_RAID.reserveRows*MB2_RAID.reserveScale;
  inner.style.transform = '';
  app.classList.remove('battlefield-zoomed');
  let bh = parseFloat(app.style.getPropertyValue('--mb2-bh')) || (phone ? 80 : 90);
  let ch = parseFloat(app.style.getPropertyValue('--mb2-ch')) || (phone ? 81 : 110);
  let rgap = 0, all = false;
  const th = ()=> Math.max(MB2_RAID.topMinH[k], Math.round(ch*MB2_RAID.topScale));
  const write = ()=>{
    app.style.setProperty('--mb2-bh', bh.toFixed(2) + 'px'); app.style.setProperty('--mb2-gap', gap + 'px');
    app.style.setProperty('--mb2-rgap', rgap.toFixed(2) + 'px');
    app.style.setProperty('--mb2-ch', ch.toFixed(2) + 'px'); app.style.setProperty('--mb2-th', th() + 'px');
  };
  for(let pass = 0; pass < 5; pass++){
    write();
    const cs = getComputedStyle(battlefield);
    const availH = battlefield.clientHeight - (parseFloat(cs.paddingTop)||0) - (parseFloat(cs.paddingBottom)||0);
    const availW = inner.clientWidth;
    const fixedH = Math.max(0, inner.offsetHeight - rowsA*bh - 12*rgap);
    const cols = mb2ColumnsFor(m, win, n=> ((availW - padX - (n - 1)*gap) / n) / 0.8);
    const hFromH = (availH - fixedH) / rowsA;
    let nbh = Math.max(MB2_RAID.minH[k], Math.min(MB2_RAID.maxH[k], cols.wV, hFromH));
    nbh = Math.floor(nbh*2)/2;
    all = cols.wN >= nbh - 0.5;
    const spare = Math.max(0, availH - fixedH - rowsA*nbh);
    const nrgap = Math.min(spare/12, nbh*0.22);
    const last = pass >= 4;
    const nch = last ? ch : Math.max(MB2_RAID.handMinH[k], nbh);
    const done = Math.abs(nbh - bh) < 0.6 && Math.abs(nch - ch) < 0.6 && Math.abs(nrgap - rgap) < 0.6;
    bh = nbh; rgap = nrgap; ch = last ? ch : pass < 3 ? (ch + nch)/2 : nch;
    if(done || last) break;
  }
  write();
  const N = 2*Math.max(1, m._slotRange|0) + 1;
  return {win, cols: all ? N : win.hi - win.lo + 1, mid: all ? 0 : (win.lo + win.hi)/2, pitch: bh*0.8 + gap};
}
function rzSaved(){ try{ const k = parseFloat(localStorage.getItem(RZ_SAVE_KEY)); return k >= 0 && k < 0.97 ? k : null; }catch(e){ return null; } }
function rzBackRow(m){ const rs = m && m.coop && m.players && m.players[2].reserve; if(!rs || !rs.length) return 0; const rw = rs[rs.length - 1]; return Object.keys(rw).some(k=> rw[k] && rw[k].hp > 0) ? rs.length : 0; }
function bfEffScale(){ const m = matchState, z = m && m._rz && m._rz.z > 0 ? m._rz.z : 1; return (battlefieldScale > 0 ? battlefieldScale : 1) * z; }
function rzClamp(g, z, tx, ty){
  z = Math.max(g.lo > 0 ? g.lo : 1, Math.min(g.zmax, z)); const F = g.F, O = g.O;
  const lim = (lo, hi, F0, F1, t, c)=>{ const a = F1 - O[c] - z * (hi - O[c]), b = F0 - O[c] - z * (lo - O[c]); return (hi - lo) * z <= (F1 - F0) ? (a + b) / 2 : Math.max(a, Math.min(b, t)); };
  return {z, tx: lim(g.L, g.R, F.l, F.l + F.w, tx, 'x'), ty: lim(g.T, g.B, F.t, F.t + F.h, ty, 'y')};
}
function rzWrite(m){
  const inner = document.getElementById('battlefieldInner'), bf = document.getElementById('battlefieldEl'), s = m && m._rz; if(!inner || !bf || !s) return;
  if(Math.abs(s.z - 1) > 0.001){ inner.style.scale = String(s.z.toFixed(4)); inner.style.translate = `${s.tx.toFixed(1)}px ${s.ty.toFixed(1)}px`; } else { inner.style.scale = ''; inner.style.translate = ''; }
  bf.classList.toggle('rz-zoomed', s.z > 1.001);
  const b = bf.querySelector(':scope > .rz-btn'); if(b){ const lo = s.lo || 1, inn = s.z > lo + (s.max - lo) / 2; b.classList.toggle('is-in', inn); b.setAttribute('aria-pressed', inn ? 'true' : 'false'); const t = TX(inn ? 'ui.raid2-zoom-out' : 'ui.raid2-zoom-in'); b.title = t; b.setAttribute('aria-label', t); }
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
function rzOutView(g){ return g.lo === 1 ? {z: 1, tx: 0, ty: 0} : rzFocus(g, g.lo); }
function rzWire(bf){
  if(bf.dataset.rzWired) return; bf.dataset.rzWired = '1';
  { const m0 = matchState; if(m0 && m0._rz) m0._rz.gesture = false; }
  const pts = new Map(); let pan = null, pinch = null, moved = false;
  const gz = ()=>{ const m = matchState; return rzActive(m) && m._rz ? {m, s: m._rz, g: rzGeom(m)} : null; };
  const apply = (c, z, focal)=>{
    const {m, s, g} = c; if(!g) return; const O = g.O, nz = Math.max(g.lo, Math.min(g.zmax, z));
    const tx = (focal.x - O.x) - nz * (focal.x - O.x - s.tx) / s.z, ty = (focal.y - O.y) - nz * (focal.y - O.y - s.ty) / s.z;
    const r = rzClamp(g, nz, tx, ty); s.z = r.z; s.tx = r.tx; s.ty = r.ty; s.touched = true; rzWrite(m);
    clearTimeout(rzRemember._t); rzRemember._t = setTimeout(()=> rzRemember(s), 300); };
  bf.addEventListener('wheel', ev=>{
    if(!(ev.ctrlKey || ev.metaKey)) return; const c = gz(); if(!c || !c.g || !rzUsable(c.g)) return;
    ev.preventDefault(); cancelAnimationFrame(rzTween); apply(c, c.s.z * Math.exp(-ev.deltaY * (ev.deltaMode === 1 ? 0.04 : 0.0045)), {x: ev.clientX, y: ev.clientY}); }, {passive: false});
  bf.addEventListener('pointerdown', ev=>{
    if(ev.target.closest && ev.target.closest('.rz-btn')) return; const c = gz(); if(!c || !c.g || !rzUsable(c.g)) return;
    if(!pts.size) moved = false;
    pts.set(ev.pointerId, {x: ev.clientX, y: ev.clientY});
    if(pts.size === 2){ cancelAnimationFrame(rzTween); const [a, b] = [...pts.values()]; pinch = {d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: c.s.z}; pan = null; c.s.gesture = true; moved = true;
      try{ bf.setPointerCapture(ev.pointerId); }catch(e){} }
    else if(pts.size === 1 && c.s.z > 1.02 && !(ev.target.closest && ev.target.closest('[draggable="true"], button, a, input, select, textarea'))) pan = {x: ev.clientX, y: ev.clientY, tx: c.s.tx, ty: c.s.ty, on: false, id: ev.pointerId};
  });
  bf.addEventListener('pointermove', ev=>{
    if(!pts.has(ev.pointerId)) return; pts.set(ev.pointerId, {x: ev.clientX, y: ev.clientY}); const c = gz(); if(!c || !c.g) return;
    if(pinch && pts.size >= 2){ const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y) || 1; apply(c, pinch.z * d / pinch.d, {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2}); ev.preventDefault(); return; }
    if(pan && ev.pointerId === pan.id){ const dx = ev.clientX - pan.x, dy = ev.clientY - pan.y;
      if(!pan.on){ if(Math.hypot(dx, dy) < 8) return; pan.on = true; moved = true; c.s.gesture = true; cancelAnimationFrame(rzTween); c.s.touched = true; try{ bf.setPointerCapture(ev.pointerId); }catch(e){} bf.classList.add('rz-panning'); }
      const r = rzClamp(c.g, c.s.z, pan.tx + dx, pan.ty + dy); c.s.tx = r.tx; c.s.ty = r.ty; rzWrite(c.m); ev.preventDefault(); }
  });
  const up = ev=>{ if(!pts.delete(ev.pointerId)) return; const m = matchState;
    if(pts.size < 2) pinch = null; if(!pts.size){ pan = null; bf.classList.remove('rz-panning'); if(m && m._rz) setTimeout(()=>{ if(m._rz && !pts.size) m._rz.gesture = false; }, 0); }
    else if(pts.size === 1){ const [p] = [...pts.entries()]; const c = gz(); if(c && c.s.z > 1.02){ pan = {x: p[1].x, y: p[1].y, tx: c.s.tx, ty: c.s.ty, on: true, id: p[0]}; } } };
  bf.addEventListener('pointerup', up); bf.addEventListener('pointercancel', up);
  bf.addEventListener('click', ev=>{ if(moved){ moved = false; ev.stopPropagation(); ev.preventDefault(); } }, true);
  if(!rzWired){ rzWired = true; window.addEventListener('resize', ()=>{ clearTimeout(rzSync._t); rzSync._t = setTimeout(()=>{ try{ rzSync(); }catch(e){} }, 220); }); }
}
function rt1Live(c){ const m = matchState; if(!c || !m || !m.players) return null; if(c.ritualBase) return c;
  return [m.players[1], m.players[2]].flatMap(pl=> pl ? [...pl.row.left, ...pl.row.center, ...pl.row.right] : []).find(x=> x && x.uid === c.uid) || null; }
function rt1Corners(n){ const cy = n === 3 ? 50 : 42, rx = 27, ry = 20;
  return Array.from({length: n}, (_, i)=>{ const t = -Math.PI / 2 + i * 2 * Math.PI / Math.max(1, n); return n === 2 ? [50 + (i ? rx : -rx), cy] : [50 + rx * Math.cos(t), cy + ry * Math.sin(t)]; }); }
function rt1RiteMarkup(conds, o){ o = o || {}; const n = conds.length, pts = rt1Corners(n), T = 1000 + 250 * (n - 1), f = v=> v.toFixed(1);
  const shape = n >= 3 ? `<polygon points="${pts.map(p=> f(p[0]) + ',' + f(p[1])).join(' ')}"/>` : n === 2 ? `<line x1="${f(pts[0][0])}" y1="${f(pts[0][1])}" x2="${f(pts[1][0])}" y2="${f(pts[1][1])}"/>` : '';
  const candles = conds.map((q, i)=>{ const le = (o.litEl || [])[i]; return `<i class="rt1-candle${q.met ? ' is-lit' : ''}${q.met && le != null ? ' rt1-catch' : ''}" data-k="${q.k}" style="left:${f(pts[i][0])}%; top:${f(pts[i][1])}%; --i:${i}${q.met && le != null ? `; --rt1-lit-el:${-Math.round(le)}ms` : ''}">${EN20_CANDLE_SVG}<b class="rt1-flame"></b></i>`; }).join('');
  return `<div class="rt1-rite${o.enterEl != null ? ' rt1-enter' : ''}" data-sig="${conds.map(q=> q.met ? 1 : 0).join('')}" style="--rt1-n:${n}; --rt1-t:${T}ms; --rt1-el:${-Math.round(o.enterEl || 0)}ms" aria-hidden="true"><i class="rt1-veil"></i><svg class="rt1-shape" viewBox="0 0 100 100" preserveAspectRatio="none">${shape}</svg>${candles}</div>`; }
function liveEngineCardByUid(uid){ const m = matchState; if(!m || !m.players) return null; for(const pid of [1,2]){ const pl = m.players[pid]; if(!pl || !pl.row) continue; const c = [...pl.row.left, ...pl.row.center, ...pl.row.right].find(x=> x && x.uid === uid); if(c) return c; } return null; }
function fb2PermafrostChip(c){ const t = TX('ui.fb2-permafrost-tip', {n: c.permafrost}); return `<span class="abadge permafrost" title="${escapeAttr(t)}" aria-label="${escapeAttr(t)}">🧊${c.permafrost}</span>`; }
function fogPeekGet(m, c, d){
  if(!m._fogPeek) m._fogPeek = new Map();
  if(m._fogPeek.has(c.uid)) return m._fogPeek.get(c.uid);
  const eff = {}; Object.keys((d && d.effects) || {}).forEach(k=>{ if(d.effects[k] && PASSIVE_DEFS.some(p=> p.key === k)) eff[k] = d.effects[k]; });
  let roll = null; try{ roll = fogPeekRoll(currentMatchSeed || 1, c.uid, {effects: eff}); }catch(e){}
  m._fogPeek.set(c.uid, roll); return roll;
}
function fogVeilHTML(f){
  const cls = f.hidden ? (f.entering != null ? ' is-entering' : '') : ' is-clearing', t = f.hidden ? f.entering : f.clearing;
  return `<span class="fog-veil${cls}"${t != null ? ` style="animation-delay:-${Math.round(t)}ms"` : ''} aria-hidden="true"></span>`;
}
function fogScrubCard(el){
  [...el.classList].forEach(k=>{ if(/^(pl1-lethal|is-(poisoned|bled|stunned|chained|frozen|asleep|paralyzed|blind|tipsy|confused|shocked|corroded|staggered|bound|invisible|invincible|toxic|petrified|low-hp|desperado)|has-shield)$/.test(k)) el.classList.remove(k); });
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
function ui11ShieldSet(chip, n){ chip.dataset.shield = String(n); const b = chip.querySelector('.shield-n'); if(b) b.textContent = String(n); chip.classList.toggle('is-one', n === 1); chip.title = chip.title.replace(/\d+/, String(n)); }
function vis4ShieldRect(el, cls){ const t = el.querySelector('.card-tile') || el, c = en2Ctr(t), r = en2Layer('', 'vis4-shield-rect ' + (cls || ''));
  gsap.set(r, {x:c.x, y:c.y, xPercent:-50, yPercent:-50, width:c.w, height:c.h, opacity:0, scale:1}); return {r, c}; }
function ui7PoisonChip(c){ const t = escapeAttr(TX('ui.ui7-poison-tip', {n: c.poison})); return `<span class="abadge poison${ui30TickCls(c.uid, 'poison')}" title="${t}" aria-label="${t}">☠${c.poison}</span>`; }
function ui30BleedChip(c){ const t = escapeAttr(TX('ui.ui30-bleed-tip', {n: c.bleed})); return `<span class="abadge bleed${ui30TickCls(c.uid, 'bleed')}" title="${t}" aria-label="${t}">🩸${c.bleed}</span>`; }
function ui30TickOn(){ try{ if(typeof reducedMotion === 'function' && reducedMotion()) return false; return !(typeof fxLevel === 'function' && fxLevel() === 'none'); }catch(e){ return true; } }
function ui30StackGo(uid, kind, left){
  if(!(left > 0) && ui30TickOn()){ try{ if(kind === 'bleed') bleedFadeDropVfx(uid); else { const el = boardCardEl(uid); if(el && window.FX && FX.D && FX.D.poisonDrop) FX.D.poisonDrop(el, {pip: true}); } }catch(e){} }
  try{ updateCardStatusDisplay(uid); }catch(e){}
  if(left > 0) ui30StackTick(uid, kind); }
function isEvoluteCardApp(d){ const e = (d && d.effects) || {}; return !!(e.evolute || e.evoluteAlpha || e.evoluteOmega); }
function evoLegalBaseUids(m, defId){ try{ const pl = m.players[viewerHandPid(m)]; return (m.engine.evoBasesFor ? m.engine.evoBasesFor(pl, defId) : []).map(c=> c.uid); }catch(e){ return []; } }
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
function trSetCrown(uid, on){ const m = matchState, rc = m && m.replayCards && m.replayCards[uid]; if(rc) rc.crowned = !!on;
  const el = boardCardEl(uid); if(!el) return null; el.classList.toggle('is-crowned', !!on);
  const old = el.querySelector(':scope > .crown-badge'); if(!on){ if(old) old.remove(); return el; }
  if(!old){ const d = getCardDefs()[(rc && rc.defId) || el.getAttribute('data-defid')] || {}; el.insertAdjacentHTML('beforeend', trCrownHTML({crowned: true}, d)); }
  return el; }
function trCrownVfx(ev){
  const calm = reducedMotion() || !fxAtLeast('low'), fromEl = ev.fromUid != null ? boardCardEl(ev.fromUid) : null, toEl = ev.uid != null ? boardCardEl(ev.uid) : null;
  if(ev.kind === 'drop'){
    const src = toEl || fromEl; if(src) trSetCrown(Number(src.getAttribute('data-uid')), false);
    try{ SoundKit.itemDrop(); }catch(e){}
    if(!src || calm) return; const r = src.getBoundingClientRect(), sp = trCrownSprite(r); sp.classList.add('is-dropping');
    if(hasGsap()) gsap.timeline({onComplete:()=> sp.remove()}).to(sp, {y: r.height * 0.55, rotation: 70, duration: .38, ease: 'power2.in'}).to(sp, {y: r.height * 0.42, rotation: 95, duration: .14, ease: 'power1.out'})
      .to(sp, {y: r.height * 0.55, rotation: 100, duration: .16, ease: 'bounce.out'}).to(sp, {opacity: 0, duration: .45, delay: .5});
    else setTimeout(()=> sp.remove(), 1400);
    return; }
  if(ev.kind === 'fade'){ if(fromEl) trSetCrown(ev.fromUid, false);
    const pill = document.getElementById(trGoldPillId(ev.side)), at = fromEl || pill;
    if(at && !calm){ const r = at.getBoundingClientRect(), sp = trCrownSprite(r); sp.classList.add('is-fading');
      if(hasGsap()) gsap.to(sp, {y: -24, scale: 1.4, opacity: 0, filter: 'blur(3px)', duration: .9, ease: 'power1.out', onComplete:()=> sp.remove()}); else setTimeout(()=> sp.remove(), 900); }
    if(ev.gold > 0) setTimeout(()=>{ const p = document.getElementById(trGoldPillId(ev.side)); if(p){ p.classList.remove('bing'); void p.offsetWidth; p.classList.add('bing'); setTimeout(()=> p.classList.remove('bing'), 400); floatText(p, `+${ev.gold}`, 'gold'); } else if(at) floatText(at, `+${ev.gold} 🪙`, 'gold'); }, 420);
    try{ SoundKit.gold(); }catch(e){}
    return; }
  if(fromEl && fromEl !== toEl) trSetCrown(ev.fromUid, false);
  const land = ()=>{ const el = trSetCrown(ev.uid, true); if(!el) return; const b = el.querySelector(':scope > .crown-badge');
    if(b && !calm && hasGsap()) gsap.fromTo(b, {scale: 2.2, y: -18, opacity: 0}, {scale: 1, y: 0, opacity: 1, duration: .5, ease: 'back.out(2.4)'});
    if(b){ b.classList.remove('crown-shine'); void b.offsetWidth; b.classList.add('crown-shine'); }
    try{ floatText(el, ev.kind === 'steal' ? TX('ui.crown-stolen') : TX('ui.crown-crowned'), 'gold'); }catch(e){} };
  try{ SoundKit.unlockChime(); }catch(e){}
  if(fromEl && toEl && fromEl !== toEl && !calm && hasGsap()){ const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect(), sp = trCrownSprite(a);
    gsap.timeline({onComplete:()=>{ sp.remove(); land(); }}).to(sp, {y: -30, scale: 1.3, duration: .22, ease: 'power2.out'})
      .to(sp, {x: (b.left + b.width / 2) - (a.left + a.width / 2), y: b.top - a.top - 6, scale: 1, duration: .55, ease: 'power2.inOut'}); }
  else land();
}
function dangerQuota(step){ return step + 2; }
function saveDangerState(st){ try{ localStorage.setItem(DANGER_STATE_KEY, JSON.stringify(st)); }catch(e){} }
function dangerLevel(){ return dangerState().step; }
function setDangerFrom(v){ try{ localStorage.setItem(DANGER_FROM_KEY, v); localStorage.removeItem(DANGER_STATE_KEY); }catch(e){} }
function fix9WetShown(){ try{ return document.documentElement.classList.contains('fix9-show-wet'); }catch(e){ return false; } }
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
function pitchValueStatDisplay(c){
  const {resource, amount} = editorPitchYieldOf(c);
  const meta = PITCH_RESOURCE_META[resource] || PITCH_RESOURCE_META.lumber;
  let out = `+${amount} ${meta.glyph}`;
  const coreEvilBonus = (c.effects && c.effects.coreEvil) ? 1 : 0;
  const devilryBonus = inferMechanicLine(c)==='devilry' ? 1 : 0;
  const bonus = coreEvilBonus + devilryBonus;
  if(bonus>0) out += ` +${bonus} ${PITCH_RESOURCE_META.devilry.glyph}`;
  return out;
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
function showResourceTipAbove(targetEl, defId, cx, cy){
  if(!pitchAllowedIn(typeof matchState!=='undefined' ? matchState : null)){ try{ hideResourceTip(); }catch(e){} return; }
  const tip = document.getElementById('graveyardDragTip');
  if(!tip || !defId || (!targetEl && cx==null)) return;
  const {resource, amount} = pitchYieldOf(defId);
  const meta = PITCH_RESOURCE_META[resource] || PITCH_RESOURCE_META.lumber;
  const spent = pitchSpentNow();
  tip.classList.toggle('is-spent', spent);
  tip.innerHTML = spent ? `<b>+${amount} ${meta.glyph}</b><small>${_t('Already pitched this turn')}</small>` : `<b>+${amount} ${meta.glyph}</b><small>${escapeHtml(RESOURCE_LABEL[resource] || 'Lumber')}</small>`;
  tip.hidden = false;
  positionResourceTipAbove(targetEl, cx, cy);
}
function hideResourceTip(){
  const tip = document.getElementById('graveyardDragTip');
  if(tip) tip.hidden = true;
  const z = document.getElementById('dropDiscard'); if(z) z.classList.remove('pitch-hot');
}
function refreshDiscardZone(){
  const m = matchState; if(!m) return;
  const zone = document.getElementById('dropDiscard'); if(!zone) return;
  const me = m.players[viewerHandPid(m)];
  const hc = m.selectedUid!=null ? me.hand.find(c=>c.uid===m.selectedUid) : null;
  zone.innerHTML = `<span class="dz-ico">💀</span><span>Graveyard</span><span class="dz-sub">${me.graveyard.length} cards</span>`;
  zone.title = discardZoneTitle(hc?hc.defId:null);
  hideResourceTip();
  if(hc) showPitchBadge(hc.defId); else hidePitchBadge();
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
async function eng23AfterAct(m, pid){
  const me = m.players[pid], foe = m.players[pid === 1 ? 2 : 1];
  if((foe && foe.hq.hp <= 0) || (me.hand.length === 0 && !leaderSummonableNow(m, me))){ await afterPlayerAction(pid); return; }
  fightSafe(renderHand, 'renderHand'); fightSafe(renderBoard, 'renderBoard'); fightSafe(updateControlsDisabled); fightSafe(renderHUD, 'renderHUD');
  try{ updateHqHpDisplay(); }catch(e){}
  if(m.mode !== 'sandbox') maybeAutoSkip();
}
function autoTier(t){ return adminModeEnabled || mapsPassed() >= AUTO_TIERS[t]; }
function autoSNodes(){ try{ return new Set(JSON.parse(localStorage.getItem(AUTO_S_KEY) || '[]')); }catch(e){ return new Set(); } }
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
function autoplayLeaderOn(m, me){
  if(!m || !me || !m.leaderDefId || m.leaderUid != null || m.caged || me.reserveLeaders) return null;
  return dealPlayerLeader(me, m.leaderDefId, getCardDefs()) ? m.leaderDefId : null;
}
function autoplayLeaderOff(m, me, lead, ev){
  if(!lead) return; delete me.reserveLeaders; delete me.leaderPlan;
  const pe = (ev || []).find(e=> e && e.type === 'play' && e.leader && e.side === m.sideOf(1)); if(!pe) return;
  m.leaderUid = pe.uid;
  try{ const wrap = document.getElementById('leaderWidgetWrap'); if(wrap){ wrap.innerHTML = leaderWidgetHTML(m); wireLeaderWidget(); } }catch(e){}
  try{ const lu = pe.uid, at = Math.round(animMs().strike || 380); noteMatchFx(at + LEADER_THRONE_WAIT_MS, m); setTimeout(()=> leaderThroneVfx(lu, {defId: m.leaderDefId}), at); }catch(e){}
}
function dbgLoad(){ try{ const a = JSON.parse(localStorage.getItem(DBGJ_KEY) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
function dbgSideCards(p){ if(p && p.deckCounts) return Object.assign({}, p.deckCounts); const out = {}, seen = new Set(); try{ JSON.stringify(p, (k, v)=>{ if(v && typeof v === 'object' && v.defId && v.uid != null && !seen.has(v.uid)){ seen.add(v.uid); out[v.defId] = (out[v.defId] || 0) + 1; } return v; }); }catch(e){} return out; }
function dbgStart(m){
  const game = matchUidOf(m); if(dbgCur && dbgCur.game === game) return;
  const old = dbgLoad().find(g=> g && g.game === game);
  if(old){ dbgCur = old; dbgCur.log.push([Date.now() - old.t0, 'resume', m.round || 0, '', {seed: currentMatchSeed}]); return; }
  const mine = dbgSideCards(m.players[1]), defs = {}; Object.keys(mine).forEach(id=>{ if(/[~@]/.test(id) && matchDefsOverlay[id]) defs[id] = Object.assign({}, matchDefsOverlay[id], {art: undefined}); });
  let castle = null; try{ castle = myCastleDef(); }catch(e){}
  dbgCur = {v: 1, game, at: new Date().toISOString(), t0: Date.now(), build: BUILD_ID, mode: m.mode, node: m.conquestNode ? m.conquestNode.mapId + ':' + m.conquestNode.nodeId : null,
    seed: currentMatchSeed, bm: m.battleMode || null, leader: m.leaderDefId || null, castle, sides: {1: mine, 2: dbgSideCards(m.players[2])}, defs, log: []};
}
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
function ui31WasFrozen(ev, rc, el){ if(ev._ui31Was == null) ev._ui31Was = rc ? (rc.frozen|0) > 0 : !!(el && el.classList.contains('is-frozen')); return ev._ui31Was; }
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
function isFireDef(d){ return !!(d && !isMagicDef(d) && (d.dmgType === 'heat' || d.dmgType === 'fire')); }
function eng21InspNumFx(uid, kind){
  try{ if(typeof fxAtLeast === 'function' && !fxAtLeast('low')) return; const el = boardCardEl(uid), a = el && el.querySelector('.stats .atk'); if(!a) return;
    if(!document.getElementById('eng21InspCss')){ const st = document.createElement('style'); st.id = 'eng21InspCss'; st.textContent = ENG21_INSP_CSS; (document.head || document.documentElement).appendChild(st); }
    const cls = reducedMotion() ? 'eng21-insp-still' : kind === 'spend' ? 'eng21-insp-spend' : 'eng21-insp-gain';
    a.classList.remove('eng21-insp-gain', 'eng21-insp-spend', 'eng21-insp-still'); void a.offsetWidth; a.classList.add(cls);
    setTimeout(()=>{ try{ a.classList.remove(cls); }catch(e){} }, cls === 'eng21-insp-still' ? 700 : 800);
  }catch(e){}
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
function fxShown(e){ try{ Object.defineProperty(e, 'offsetParent', {value: document.body, configurable: true}); }catch(err){} return e; }
function biomePuff(el){
  let glyphs = null;
  try{ const m = matchState, mid = m && m.conquestNode && m.conquestNode.mapId; const k = mid && typeof ShaderM !== 'undefined' && ShaderM.MAP_KIND ? ShaderM.MAP_KIND[mid] : null; if(k != null) glyphs = BIOME_PUFF[k]; }catch(e){}
  if(!glyphs && matchState && fieldEffectOf(matchState)==='frozen') glyphs = BIOME_PUFF[5];
  leafPuff(el, glyphs);
}
function deckRiffleFx(deck){
  if(!deck || !deck.isConnected || deck.classList.contains('is-empty') || !hasGsap() || typeof Flip === 'undefined' || !window.ProcFX || !ProcFX.flipShuffle) return false;
  if(!fxAtLeast('med') || reducedMotion()) return false;
  const r = deck.getBoundingClientRect(); if(r.width < 8 || r.height < 8) return false;
  const N = 5, w = r.width, h = r.height, step = Math.min(30, w*0.42), rowW = w + step*(N - 1), cs = getComputedStyle(deck);
  const row = document.createElement('div'); row.className = 'deck-riffle'; row.setAttribute('aria-hidden', 'true');
  row.style.cssText = `left:${(r.left + r.width/2 - rowW/2).toFixed(1)}px; top:${r.top.toFixed(1)}px; width:${rowW.toFixed(1)}px; height:${h.toFixed(1)}px; --ov:${(step - w).toFixed(1)}px;`;
  for(let i = 0; i < N; i++){ const c = document.createElement('div'); c.className = 'deck-riffle-card' + (deck.classList.contains('bw-back') ? ' ' + [...deck.classList].filter(k=> k === 'bw-back' || /^(bk-|p3b)/.test(k)).join(' ') : '');
    c.style.cssText = `width:${w.toFixed(1)}px; height:${h.toFixed(1)}px; background:${cs.background}; border:${cs.border}; border-radius:${cs.borderRadius};`;
    row.appendChild(c); }
  document.body.appendChild(row);
  const cards = [...row.children], mid = (N - 1)/2;
  let gone = false; const cleanup = ()=>{ if(gone) return; gone = true; try{ gsap.killTweensOf(cards); }catch(e){} row.remove(); };
  setTimeout(cleanup, 1600);
  const stackBack = ()=>{
    if(gone) return; const rr = row.getBoundingClientRect(), cx = rr.left + rr.width/2;
    gsap.to(row.children, {x:(i, el)=>{ const b = el.getBoundingClientRect(); return cx - (b.left + b.width/2); }, rotation:0, duration:.16, ease:'power2.in', stagger:.015,
      onComplete:()=>{ cleanup(); if(deck.isConnected) gsap.fromTo(deck, {y:0}, {y:-2, duration:.07, yoyo:true, repeat:1, ease:'power1.out', clearProps:'y'}); }});
  };
  try{ SoundKit.riffle(); }catch(e){}
  gsap.from(cards, {x:(i)=> (mid - i)*step, rotation:(i)=> (i - mid)*-2, duration:.16, ease:'power2.out', onComplete:()=>{
    if(gone) return;
    let tl = null; try{ tl = ProcFX.flipShuffle(row, {onDone: stackBack}); }catch(e){ tl = null; }
    if(tl) tl.timeScale(1.25); else stackBack();
    setTimeout(()=>{ try{ SoundKit.riffle(); }catch(e){} }, 260);
  }});
  return true;
}
function featherBurst(el){
  if(!fxAtLeast('med')) return;
  if(!el || !hasGsap() || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  const r = el.getBoundingClientRect();
  const ps = []; for(let i = 0; i < 5; i++){ const p = document.createElement('span'); p.className = 'feather-puff'; p.textContent = '🪶'; p.setAttribute('aria-hidden','true'); p.style.opacity = '1'; document.body.appendChild(p); ps.push(fxShown(p)); }
  fix3GsapPrime(ps);
  for(let i = 0; i < 5; i++){
    const p = ps[i];
    const x = r.left + r.width*(0.25 + Math.random()*0.5), y = r.top + r.height*(0.3 + Math.random()*0.3), dir = Math.random() < .5 ? -1 : 1;
    gsap.set(p, {x, y, opacity:1, rotation:Math.random()*360, scale:.7 + Math.random()*.4});
    gsap.to(p, {x:`+=${dir*(30 + Math.random()*40)}`, y:`-=${15 + Math.random()*25}`, rotation:`+=${dir*90}`, duration:.35, ease:'power2.out'});
    gsap.to(p, {x:`+=${-dir*(20 + Math.random()*20)}`, y:`+=${55 + Math.random()*35}`, rotation:`+=${-dir*140}`, opacity:0, duration:1.1, delay:.33, ease:'sine.inOut', onComplete:()=> p.remove()});
  }
}
function pixelShatterVfx(el, ms){
  if(!fxAtLeast('med')) return false;
  if(!el || !hasGsap() || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return false;
  const t = el.querySelector('.card-tile'); if(!t) return false;
  const r = t.getBoundingClientRect(); if(!r.width) return false;
  const COLS = 4, ROWS = 5, w = r.width/COLS, h = r.height/ROWS;
  const img = t.querySelector('.ico img'), cs = getComputedStyle(t);
  const ca = (cs.getPropertyValue('--rarity-a') || '#8a7a5a').trim(), cb = (cs.getPropertyValue('--rarity-b') || '#4a3f2c').trim();
  const frag = document.createDocumentFragment(), bits = [];
  for(let row = 0; row < ROWS; row++) for(let col = 0; col < COLS; col++){
    const bit = document.createElement('div'); bit.className = 'shatter-bit'; bit.setAttribute('aria-hidden','true');
    const bg = img && img.src ? `url("${img.src}") ${(-col*w).toFixed(1)}px ${(-row*h).toFixed(1)}px / ${r.width.toFixed(1)}px ${r.height.toFixed(1)}px no-repeat, ${ca}`
      : `linear-gradient(160deg, ${ca}, ${cb}) ${(-col*w).toFixed(1)}px ${(-row*h).toFixed(1)}px / ${r.width.toFixed(1)}px ${r.height.toFixed(1)}px`;
    bit.style.cssText = `left:${r.left + col*w}px; top:${r.top + row*h}px; width:${Math.ceil(w)}px; height:${Math.ceil(h)}px; background:${bg};`;
    frag.appendChild(bit); bits.push([bit, row, col]);
  }
  document.body.appendChild(frag);
  for(const [bit, row, col] of bits){
    const dx = (col - (COLS-1)/2) * (18 + Math.random()*26), dy = (row - (ROWS-1)/2) * (10 + Math.random()*16) + 30;
    gsap.to(bit, {x:dx, y:dy, rotation:(Math.random()*2 - 1)*60, scale:.5, opacity:0, duration:(ms/1000)*(0.7 + Math.random()*0.4), delay:Math.random()*0.08, ease:'power2.out', onComplete:()=> bit.remove()});
  }
  gsap.set(el, {opacity:0});
  return true;
}
function irrSkillName(p){ if(!p) return 'a skill'; if(p.key === 'trigger') return 'a trigger'; const pd = PASSIVE_DEFS.find(x=> x.key === p.key); return pd ? pd.label : p.key; }
function matchHasMoonCards(m){ return matchHasDefWhere(m, '_hasMoon', e=> e.moonborn || e.fullMoon || e.fullMoonGrant || (e.transform && transformCondsOf(e.transform).includes('fullmoon'))); }
function skyStepFamily(t){ return (t === 'dawn' || t === 'day' || t === 'dusk') ? 'day' : t === 'night' ? 'night' : null; }
function skyStepApply(sky, cls, elapsed){
  const d = SKY_STEP_MS + 'ms steps(24)';
  sky.style.transition = `background-color ${d}, box-shadow ${d}`; sky.style.transitionDelay = elapsed > 0 ? `-${Math.round(elapsed)}ms` : '0ms';
  sky.className = cls;
  setTimeout(()=>{ if(sky.className === cls){ sky.style.transition = ''; sky.style.transitionDelay = ''; } if(skyStepEase && skyStepEase.to === cls && performance.now() - skyStepEase.t0 >= SKY_STEP_MS) skyStepEase = null; }, Math.max(0, SKY_STEP_MS - (elapsed||0)) + 120);
}
function phaseTipLines(phase, m){
  if(phase === 'night') return [skillHiddenNow('nocturnal') ? 'Night falls over the field.' : 'Nocturnal units get stronger at night.'];
  if(phase === 'twilight') return [skillHiddenNow('nocturnal') || skillHiddenNow('diurnal') ? 'Neither day nor night.' : 'Nocturnal and Diurnal units are both strong.'];
  if(phase === 'dawn') return ['Both sides draw a card.'];
  return [skillHiddenNow('diurnal') ? 'The sun is up.' : 'Diurnal units get stronger in the Day.'];
}
function syncWindBadges(){
  try{ const bf = document.getElementById('battlefieldEl'); if(!bf) return; const defs = getCardDefs();
    bf.querySelectorAll('.board-card[data-uid][data-defid]').forEach(el=>{ const e0 = (defs[el.dataset.defid] || {}).effects || {}; if(!e0.flying) return;
      const u = el.dataset.uid, e = quickLiveFx(e0, currentCardByUidSafe(/^\d+$/.test(u) ? +u : u));
      const wing = el.querySelector('.badges .ab-wing'); if(!wing) return;
      const pid = el.closest('#rowMine, [data-respid="1"]') ? 1 : el.closest('#rowEnemy, [data-respid="2"]') ? 2 : null, lw = liveWindState(pid);
      const slot = wing.closest('.abadge, .bc-item'); if(!slot) return;
      const nx = slot.nextElementSibling; if(nx && nx.classList.contains('abadge') && nx.querySelector(':scope > .ab-quick')) nx.remove();
      const pips = flyerWindPips(e, lw);
      if(slot.classList.contains('bc-item')){ slot.innerHTML = pips.join(''); return; }
      slot.innerHTML = pips[0] || '';
      if(pips[1]) slot.insertAdjacentHTML('afterend', `<span class="abadge">${pips[1]}</span>`); });
  }catch(err){}
}
function liveTideState(e){
  const s = liveTideState0(e); if(!s) return s;
  try{ if(tideEvadeLive(matchState) && !/Evasive/.test(s.bonus || '')) return Object.assign({}, s, {bonus: (s.bonus ? s.bonus + ', ' : '') + 'Evasive vs non-Tide (test)'}); }catch(err){}
  return s;
}
function liveTideState0(e){
  try{ const m = (typeof matchState !== 'undefined') ? matchState : null; if(!m || !m.engine || !m.engine.getTide || !matchHasTide(m)) return null;
    const t = m.engine.getTide(); if(!t) return null;
    if(e && e.tideGrant && typeof e.tideGrant === 'object' && !e.supremeTide){ const fl = grantText(e.tideGrant.flood) || 'nothing', eb = grantText(e.tideGrant.ebb) || 'nothing';
      return t === 'ebb' ? {k:'ebb', name:'Ebb', bonus:eb} : t === 'high' ? {k:'high', name:'High Tide', bonus: fl + ', ' + eb} : {k:'flow', name:'Flood', bonus:fl}; }
    const tn = typeof eng25TideN === 'function' ? eng25TideN(e) : 1;
    const sw = e && e.swimmer ? (e.swimmer === true ? 'extraAttack' : e.swimmer) : null, up = (t === 'high' ? 2 : 1) * tn;
    const rising = sw === 'extraAttack' ? [`+${up + 1} Attack`] : [`+${up} Attack`].concat(sw === 'quickAttack' ? ['Quick Attack'] : sw === 'evade' ? ['Evasive'] : []);
    if(sw && e.swimmerGrant && typeof e.swimmerGrant === 'object' && Object.keys(e.swimmerGrant).length) rising.push(grantText(e.swimmerGrant));
    if(t === 'ebb') return {k:'ebb', name:'Ebb', bonus:'+' + tn + ' Armor'};
    if(t === 'high') return {k:'high', name:'High Tide', bonus: rising.concat('+' + (2 * tn) + ' Armor').join(', ')};
    return {k:'flow', name:'Flood', bonus: rising.join(', ')};
  }catch(err){ return null; }
}
function tideEvadeLive(m){ try{ return !!(m && m.engine && m.engine.tideEvadeOn && m.engine.tideEvadeOn()); }catch(e){ return false; } }
function mistHidesMoon(m){ try{ return !!(m && matchHasMoonCards(m)); }catch(e){ return false; } }
function refreshBfPills(m){ const el = document.getElementById('bfPills'); if(!el || !m) return; const t = document.createElement('div'); t.innerHTML = bfPillsHTML(m); const n = t.firstElementChild; if(n) el.innerHTML = n.innerHTML; }
function fieldCondHoverHTML(key){
  const m = matchState; if(!m) return '';
  const fr = matchFieldRules(m) || {}, rows = matchFieldCondRows(m, fr).filter(r=> !key || r.key === key);
  if(!rows.length) return '';
  const head = rows.length === 1 ? `${rows[0].icon} ${rows[0].name}` : 'Environment';
  const r0 = rows[0], card1 = rows.length === 1 ? `<div class="env-hover-card">${matchFieldTileHTML({id:'__fieldcond', name: r0.name.replace(/ · .*$/, ''), icon: r0.icon, art: fieldArtOf(fieldArtKeyOfRow(r0, fr)), rarity:'common', field:{label:'🌿 <span class="fl-w">Environment</span>', title: ''}}, `field-cond env-card biome-${fieldEnvBiome(r0.key)}`, 'aria-hidden="true"', `<div class="env-ribbon" aria-hidden="true">Environment</div>`)}</div>` : '';
  return `<div class="field-hover env-hover">${card1}<div class="fh-head"><span class="fh-ico" aria-hidden="true">🌿</span><b>${escapeHtml(head.trim())}</b></div><ul class="fcr-list">${fieldRowsListHTML(rows)}</ul></div>`;
}
function frostLevelOf(m){
  try{ const node = m && m.conquestNode && findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId).node; const w = Number(node && node.rules && node.rules.frostWait) || 1; return Math.max(1, Math.min(3, w)); }catch(e){ return 1; }
}
function coldWaveVfx(m){
  const bf = document.getElementById('battlefieldEl'); if(!bf || reducedMotion() || !fxAtLeast('low')) return 0;
  const w = document.createElement('div'); w.className = 'cold-wave frost-lv' + frostLevelOf(m); w.setAttribute('aria-hidden', 'true');
  bf.appendChild(w); setTimeout(()=> w.remove(), 900);
  try{ SoundKit.swipeTone && SoundKit.swipeTone(); }catch(e){}
  return 480;
}
function tideSceneY(k){ return k === 'ebb' ? `calc(100% - ${12 - TIDE_EBB_OFFSET}px)` : (k === 'flow' || k === 'high') ? `-${TIDE_FLOOD_LIFT}px` : TIDE_SCENE_Y[k]; }
function showDrawOffer(m){
  document.querySelectorAll('.draw-offer').forEach(x=> x.remove());
  const el = document.createElement('div');
  el.className = 'draw-offer'; el.setAttribute('role','dialog'); el.setAttribute('aria-label','Draw offer');
  el.innerHTML = `<div class="do-ico">🤝</div><div class="do-body"><div class="do-title">${escapeHtml(m.opponentName || 'The enemy')} offers a draw</div>
    <div class="do-sub">They've run out of moves. Close this to keep fighting — the offer stays in the ⚙️ menu.</div></div>
    <div class="do-actions"><button type="button" class="btn small ghost" id="doClose">Keep fighting</button><button type="button" class="btn small primary" id="doAccept">Accept draw</button></div>`;
  document.body.appendChild(el);
  el.querySelector('#doClose').onclick = ()=> el.remove();
  el.querySelector('#doAccept').onclick = ()=>{ el.remove(); acceptDrawOffer(); };
}
function coachBoardEl(pred, pid){
  const m = matchState; if(!m) return null; const defs = getCardDefs();
  for(const p of (pid ? [pid] : [1,2])){ const r = m.players[p].row; const c = [...r.left, ...r.center, ...r.right].find(c=> c.hp>0 && defs[c.defId] && pred(defs[c.defId], c)); if(c) return boardCardEl(c.uid); }
  return null;
}
function tutLessonBoard(m){
  if(!m || m.mode !== 'tutorial' || (m.tutorialStage||1) >= 2 || m._aiActedRound !== m.round) return false;
  const mine = allCardsOnBoard(m.players[1]).filter(c=> c.hp > 0 && !c.gap); if(mine.length < 2) return false;
  let faced = 0, open = 0; mine.forEach(c=>{ const f = facingOf(m, c.uid); if(f && f.foes.length) faced++; else open++; });
  return faced >= 1 && open >= 1;
}
function matchNumberOf(m){
  if(m._matchNo) return m._matchNo;
  let n = 0; try{ n = +localStorage.getItem(MATCH_NO_KEY) || 0; }catch(e){}
  n++; try{ localStorage.setItem(MATCH_NO_KEY, String(n)); }catch(e){}
  return (m._matchNo = n);
}
function toughestEnemyCard(m){
  const r = m.players[2].row, defs = getCardDefs();
  const all = [...r.left, ...r.center, ...r.right].filter(c=> c.hp > 0 && !((defs[c.defId]||{}).archetypes||[]).includes('Structure'));
  const val = c=>{ const d = defs[c.defId] || {}; return (c.atk||0)*1.5 + (c.hp||0) + Object.keys(d.effects||{}).length*2 + (d.cost||0); };
  return all.sort((a, b)=> val(b) - val(a))[0] || null;
}
function pitchLessonMine(m){ return m.players[viewerHandPid(m)]; }
function pitchLessonSpare(m){
  const me = pitchLessonMine(m), defs = getCardDefs(), costly = me.hand.find(h=> defs[h.defId] && (defs[h.defId].cost||0) > (me.lumber||0));
  const others = me.hand.filter(h=> h !== costly); if(!others.length) return null;
  const pick = others.find(h=> m.engine.canPlay && m.engine.canPlay(me, h.defId, h.uid)) || others[0];
  return document.querySelector(`#handStrip [data-handuid="${pick.uid}"]`) || true;
}
function pitchLessonTip(m){
  if(!m || m.mode==='tutorial' || m.mode==='sandbox' || m.adminTest || !pitchAllowedIn(m)) return null;
  const next = PITCH_LESSON.find(t=> !coachSeen.has(t.id)); if(!next) return null;
  if(activePlayerId(m) !== viewerHandPid(m) || m.awaitingPass) return null;
  const me = pitchLessonMine(m);
  if(next.id === 'pl-need'){
    if(me.discardUsedThisTurn || !me.hand.length) return null;
    if(!pitchLessonCostly(m)) return null;
    if(!m._toldPitch){ m._toldPitch = true; try{ playDialogue(loadFactionChoice() === 'hummingbirds' ? 'pitch_lesson_h' : 'pitch_lesson_o'); }catch(e){} }
  }
  if(next.id === 'pl-do' && me.discardUsedThisTurn){ markCoachSeen('pl-do'); return PITCH_LESSON[2]; }
  if(next.id === 'pl-do' && !me.hand.length) return null;
  if(next.id === 'pl-do' && !pitchLessonSpare(m)){ if(m._plWaitRound === m.round) return null; m._plWaitRound = m.round; return PITCH_WAIT_TIP; }
  return next;
}
function triggerLessonTip(m){
  if(!m || m.over || m.mode === 'tutorial' || m.mode === 'sandbox' || m.adminTest || m.fxLib) return null;
  const next = TRIGGER_LESSON.find(t=> !coachSeen.has(t.id)); if(!next) return null;
  return triggerLessonChip(m) ? next : null;
}
function skipTriggerLesson(){ TRIGGER_LESSON.forEach(t=> markCoachSeen(t.id)); markCoachSeen('tl-when'); markCoachSeen('trig-off'); markCoachSeen('trig-on'); }
function basicTutorialTipIds(){ return GUIDED_STEPS.concat(PITCH_LESSON, TRIGGER_LESSON, [PITCH_WAIT_TIP, PEEK_GATE]).map(t=> t.id).concat(['wait', 'leader', 'handLimit', 'castle-passive', 'tl-when', 'trig-off', 'trig-on']); }
function peekGateTip(m){
  if(coachSeen.has(PEEK_GATE.id) || m.mode==='tutorial' || m.adminTest) return null;
  return firstUncommonEnemy(m) ? PEEK_GATE : null;
}
function battleEditCardId(el){
  const defs = getCardDefs(); let id = el && el.getAttribute('data-defid'); if(!id) return null;
  if(!defs[id]){ const ov = (typeof matchDefsOverlay !== 'undefined' && matchDefsOverlay && matchDefsOverlay[id]) || null; id = (ov && ov.derivedFrom) || String(id).split('~')[0]; }
  return defs[id] ? id : null;
}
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
function ui16LookPickerHTML(av){
  const row = kind=> `<div class="inv-label">${escapeHtml(TX('ui.ui16-label-' + kind))}</div>
    <div class="ui16-picks" data-ui16-kind="${kind}">${UI16_LOOKS[kind].map(o=>{ const open = ui16LookUnlocked(o), on = ui16LookOf(kind, av[kind]).id === o.id;
      const swatch = kind === 'bg' || kind === 'border' || kind === 'font' ? `<i class="ui16-sw is-${kind}" data-ui16-${kind}="${o.id}" aria-hidden="true">${kind === 'font' ? 'Aa' : ''}</i>` : '';
      return `<button type="button" class="ui16-pick${on ? ' is-on' : ''}" data-ui16-pick="${kind}:${o.id}" ${open ? '' : 'disabled'} aria-pressed="${on}" title="${escapeAttr(open ? ui16LookName(kind, o.id) : '🔒 ' + ui16LookHint(o))}">${swatch}<span>${open ? '' : '🔒 '}${escapeHtml(ui16LookName(kind, o.id))}</span></button>`; }).join('')}</div>`;
  return `<div class="ui16-looks">${row('font')}${row('prefix')}${row('suffix')}</div>`;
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
function cos2HighestMap(){ let h = -1; try{ mainConquestMaps().forEach((m, i)=>{ if(conquestMapCleared(m.id)) h = i; }); }catch(e){} return h; }
function cos2RarColor(r){ const d = RARITY_DEFS.find(x=> x.key === r); return d ? d.color : '#8a8f98'; }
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
function cos2AchvChipsHTML(achvId){
  return COS.items().filter(it=> it.source.kind === 'achievement' && it.source.achievement === achvId)
    .map(it=> `<span class="hud-pill cos2-achv-chip" style="--cos-r:${cos2RarColor(it.rarity)}" role="img" aria-label="${escapeAttr(_t(it.name))}" title="${escapeAttr(_t(it.name))}">${cos2GlyphHTML(it)}</span>`).join('');
}
function cos2CloseWardrobe(){ const ov = document.getElementById('cos2Overlay'); if(!ov) return; ov.hidden = true; ov.innerHTML = ''; if(currentTab === 'profile') renderProfile(); }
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
function cos2SetGrad(g){ COS.setProfile({nameGrad: g}); cos2SyncAvatar(); try{ livePushProgress(false); }catch(e){} }
function cos2WardrobeClick(e){
  const ov = cos2Host(); if(ov && ov.id === 'cos2Overlay' && e.target === ov){ cos2CloseWardrobe(); return; }
  const b = e.target.closest('button'); if(!b || b.disabled) return;
  if(b.hasAttribute('data-cos2-close')){ cos2CloseWardrobe(); return; }
  if(b.hasAttribute('data-cos2-editor')){ cos2CloseWardrobe(); openCharacterEditor(); return; }
  if(b.dataset.cos2Tab){ cos2Tab = b.dataset.cos2Tab; cos2Sel = null; cos2RenderWardrobe(); const t = ov.querySelector('.cos2-tab.is-on'); if(t){ try{ t.scrollIntoView({block: 'nearest', inline: 'nearest'}); }catch(e){} t.focus({preventScroll: true}); } return; }
  if(b.dataset.cos2Gpre){ cos2SetGrad(COS2_GRAD_PRESETS[+b.dataset.cos2Gpre].slice()); cos2RenderWardrobe(); return; }
  if(b.hasAttribute('data-cos2-greset')){ cos2SetGrad(null); cos2RenderWardrobe(); return; }
  if(b.dataset.cos2Slot){ cos2DecorSlot = b.dataset.cos2Slot; cos2RenderWardrobe(); return; }
  if(b.dataset.cos2Badge || b.dataset.cos2Stat){ const prof = COS.profile(), k = b.dataset.cos2Badge ? 'badges' : 'statLines', id = b.dataset.cos2Badge || b.dataset.cos2Stat;
    COS.setProfile({[k]: prof[k].includes(id) ? prof[k].filter(x=> x !== id) : prof[k].concat(id)}); try{ livePushProgress(false); }catch(e){} cos2RenderWardrobe(); return; }
  const id = b.dataset.cosId; if(!id) return;
  const it = COS.item(id); cos2Sel = id;
  if(it && COS.isOwned(id)){ const slot = it.category === 'decor' ? cos2DecorSlot : it.category === 'card-skin' ? COS.skinSlot(it.card) : (COS2_SLOT_OF[it.category] || it.category), canOff = ['decor', 'pet', 'card-skin', 'foil'].includes(it.category);
    if(canOff && (it.category === 'foil' ? COS.load().worn.foil : COS.worn(slot)) === id) COS.wear(slot, null); else COS.wear(slot, id);
    cos2SyncAvatar(); try{ livePushProgress(false); }catch(e){} }
  cos2RenderWardrobe();
  const t = ov.querySelector(`.cos2-tile[data-cos-id="${CSS.escape(id)}"]`); if(t) t.focus({preventScroll: true});
  if(t && it && COS.isOwned(id)) p3Preview(t, it);
}
function cos2WardrobeChange(e){
  const el = e.target;
  if(el.matches('[data-cos2-coll]')) COS.setProfile({showCollectionLevel: !!el.checked});
  else if(el.matches('[data-cos2-gstop],[data-cos2-gthree]')){ const ov = document.getElementById('cos2Overlay'), vals = [...ov.querySelectorAll('[data-cos2-gstop]')].map(x=> x.value), three = ov.querySelector('[data-cos2-gthree]').checked;
    cos2SetGrad(three ? vals : vals.slice(0, 2)); cos2RenderWardrobe(); return; }
  else if(el.matches('[data-cos2-showcase]')) COS.setProfile({showcaseCard: el.value || null});
  else return;
  try{ livePushProgress(false); }catch(err){}
}
function p3FxOpts(){ return {level: fxAtLeast('med') ? '' : 'low', speed: (matchState && matchState.speedMult) || 1}; }
function p3Farewell(el){
  const f = el && fxAtLeast('low') && !reducedMotion() ? (p3SideLook(el) || {}).farewell : null; if(!f || !window.FX || !FX.V || !FX.V.cardFarewell) return -1;
  const c = FX.V.centre(el.querySelector('.card-tile') || el); if(!c.w) return -1;
  const now = performance.now(), at = Math.max(now, p3FarewellAt), wait = Math.round(at - now); p3FarewellAt = at + 500;
  FX.V.later(()=> FX.V.cardFarewell(c, p3Slug(f), p3FxOpts()), wait); return wait; }
function p3RivalLookIn(p){
  const m = matchState; if(!m || m.mode !== 'liveRanked' || !p || typeof p !== 'object') return;
  m.rivalLook = p; m._p3Rival = null; if(!p.reply) p3SendLook(liveMatchSub, true);
  try{ if(!m.resolving && !m.over) renderMatchUI(); }catch(e){} }
function p3Preview(el, it){ if(!el || !it || !fxAtLeast('low') || reducedMotion() || !window.FX || !FX.V || !FX.V.cardArrival) return;
  if(it.category === 'arrival') FX.V.cardArrival(el, p3Slug(it)); else if(it.category === 'farewell') FX.V.cardFarewell(el, p3Slug(it)); }
function evNamesUid(e, u){
  if(!e) return false;
  if(String(e.uid) === u || String(e.targetUid) === u || String(e.attUid) === u || String(e.nearUid) === u || String(e.fromUid) === u || String(e.thrownBy) === u) return true;
  if(Array.isArray(e.uids) && e.uids.some(x=> String(x) === u)) return true;
  if(Array.isArray(e.placements) && e.placements.some(p=> p && String(p.uid) === u)) return true;
  return false;
}
function unlockedMapIds(){ const p = loadConquestProgress(); return CONQUEST_MAPS.filter(m=> isMapUnlocked(m, p)).map(m=>m.id); }
function avatarUnlockIds(){
  try{ return [...Registry.avatarCharacters().filter(c=>c.isUnlocked && c.unlocked).map(c=>'char:'+c.id), ...Registry.avatarTitles().filter(t=>t.isUnlocked && t.unlocked).map(t=>'title:'+t.id)]; }catch(e){ return []; }
}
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
function res3EggCardId(kind){ const id = 'egg-' + (EGG_KINDS[kind] ? kind : 'woodland'); return getCardDefs()[id] ? id : null; }
function chest1Item(html, rarity, n, label, card){ return {card: card || '', isNew: !!card && (myCardCopies[card] || []).length <= 1 && !myCardDupsLifetime[card], html, n: n || 0, color: rarityStops(rarity || 'common')[0], tier: chest1Tier(rarity), rank: roadRarityStep(rarity), label: label || ''}; }
function chest1NodeOf(m){ return m.conquestNode && ((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId) || {}).node || m.conquestNode); }
function creativityTip(n){ return TX('ui.creativity-tip', {n}); }
function prayerTokenTip(n){ return TX('ui.prayer-token-tip', {n}); }
function exposedTip(n){ return TX('ui.exposed-tip', {n, s: n === 1 ? '' : 's'}); }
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
function handFlightProxy(el, uid, origin){
  if(!el || !origin || !hasGsap() || reducedMotion() || playGoTo()) return false;
  const tile = el.querySelector('.card-tile'); if(!tile) return false;
  try{ applySkinClasses(el); }catch(e){}
  const w0 = tile.offsetWidth, h0 = tile.offsetHeight; if(!w0 || !h0) return false;
  const leader = !!origin.leader, fl = handFlightSec(leader);
  const p = tile.cloneNode(true); p.removeAttribute('id'); p.querySelectorAll('[id]').forEach(n=> n.removeAttribute('id'));
  p.classList.remove('holo-active', 'holo-tilt'); p.classList.add('hand-flight-proxy'); p.setAttribute('aria-hidden', 'true');
  [['position','fixed'], ['left','0'], ['top','0'], ['margin','0'], ['width', w0 + 'px'], ['height', h0 + 'px'], ['box-sizing','border-box'], ['pointer-events','none'], ['z-index','1300'], ['transition','none'], ['animation','none']]
    .forEach(([k, v])=> p.style.setProperty(k, v, 'important'));
  document.body.appendChild(fxShown(p));
  let back = null; if(origin.flip){ back = document.createElement('div'); back.className = 'ally-card-back'; back.setAttribute('aria-hidden', 'true'); p.appendChild(back); }
  let trailAt = 0;
  const s0 = origin.w ? Math.max(.4, Math.min(1.6, origin.w / w0)) : .7, r0 = origin.rotate != null ? origin.rotate : (Math.random()*14 - 7);
  const key = String(uid), land = leader ? 1.16 : 1.08;
  let last = tile.getBoundingClientRect(), cur = el;
  handFlightsLive.add(key);
  const st = {k:0};
  const hide = c=>{ if(c && c.style.visibility !== 'hidden') c.style.visibility = 'hidden'; };
  const place = ()=>{
    const c = boardCardEl(uid); if(c && c !== cur){ if(cur) cur.style.visibility = ''; cur = c; } hide(cur);
    const ct = cur && cur.isConnected && cur.querySelector('.card-tile'); if(ct){ const q = ct.getBoundingClientRect(); if(q.width) last = {left:q.left + q.width/2 - q.width*land/2, top:q.top + q.height/2 - q.height*land/2, width:q.width*land, height:q.height*land}; }
    const k = st.k, tx = last.left + last.width/2, ty = last.top + last.height/2, s1 = last.width / w0;
    const x = origin.x + (tx - origin.x)*k, y = origin.y + (ty - origin.y)*k - (leader ? Math.sin(Math.max(0, Math.min(1, k))*Math.PI)*28 : 0);
    gsap.set(p, {x: x - w0/2, y: y - h0/2, scale: s0 + (s1 - s0)*k, rotation: r0*(1 - Math.max(0, Math.min(1, k))), transformOrigin:'50% 50%', opacity: origin.fadeIn ? Math.max(0, Math.min(1, k / origin.fadeIn)) : 1});
    if(back){ const f = Math.max(0, Math.min(1, (k - 0.3) / 0.3)), sc = s0 + (s1 - s0)*k;
      gsap.set(p, {scaleX: sc * Math.max(0.04, Math.abs(Math.cos(f * Math.PI))), scaleY: sc}); back.style.opacity = f < 0.5 ? '1' : '0'; }
    if(origin.trail && k > 0.04 && k < 0.97){ const now = performance.now(); if(now - trailAt > 34){ trailAt = now; allyTrailDot(x, y); } }
  };
  let done = false; const gone = landed=>{ if(done) return; done = true; try{ gsap.killTweensOf(st); }catch(e){} p.remove(); handFlightsLive.delete(key);
    const c = boardCardEl(uid) || cur; if(!c) return; c.style.visibility = '';
    if(!landed || !c.isConnected) return;
    const t = c.querySelector('.card-tile'); if(t){ const sq = gsap.fromTo(t, {scale:land}, {scale:1, duration: leader ? .32 : .2, ease: leader ? 'back.out(5)' : 'back.out(4)', clearProps:'scale'});
      handFlightDue.set(key + ':squash', {due: performance.now() + (leader ? 320 : 200) + 250, land: ()=>{ try{ if(sq.progress() < 1){ sq.progress(1); return true; } }catch(e){} return false; }, squash: true}); }
    try{ playLandingImpact(uid); playHandSummonGlow(uid); if(leader) pushNeighborCards(c, {distance:16, durationMs:300}); if(origin.dust) impactDust(c); }catch(e){} };
  place();
  const tw = gsap.to(st, {k:1, duration:fl, paused:true, ease: leader ? 'back.in(1.6)' : (sharpBoard() ? 'power3.in' : 'power2.in'), onUpdate:place, onComplete:()=>{ place(); gone(true); }});
  handFlightDue.set(key, {due: performance.now() + 1500 + fl*1000 + 250, land: ()=>{ if(done) return; st.k = 1; try{ place(); }catch(e){} gone(true); }});
  armOnFrames(()=>{ if(done) return; try{ tw.play(0); }catch(e){} const f = handFlightDue.get(key); if(f) f.due = performance.now() + fl*1000 + 250; });
  setTimeout(()=>{ handFlightDue.delete(key); gone(false); }, 1500 + fl*1000 + 800);
  return true;
}
function allyTrailDot(x, y){
  const d = document.createElement('i'); d.className = 'ally-trail-dot'; d.setAttribute('aria-hidden', 'true');
  d.style.cssText = `left:${x}px; top:${y}px;`; document.body.appendChild(d); setTimeout(()=> d.remove(), 520);
}
function reserveSlotPut(m, pid, row, slot){
  if(!m || typeof document === 'undefined') return null;
  const rowEl = document.querySelector(`#battlefieldInner .reserve-row[data-respid="${pid}"][data-resrow="${row}"]`); if(!rowEl) return null;
  const range = m._slotRange || 0, cells = rowEl.querySelectorAll(':scope > .board-card'), i = slot + range;
  if(!range || cells.length !== 2 * range + 1 || i < 0 || i >= cells.length) return null;
  const pl = m.players[pid], c = pl && pl.reserve && pl.reserve[row - 1] && pl.reserve[row - 1][slot]; if(!c) return null;
  const tmp = document.createElement('div'); tmp.innerHTML = boardCardHTML(c, getCardDefs(), {pid, extraClass:'is-reserve'});
  const el = tmp.firstElementChild; if(!el) return null;
  cells[i].replaceWith(el); try{ knownBoardUids.add(String(c.uid)); }catch(e){}
  try{ applySkinClasses(el); }catch(e){}
  return el;
}
function bossRowPlayFx(uid, i){
  const lvl = (typeof fxLevel === 'function') ? fxLevel() : 'high'; if(lvl === 'none' || typeof document === 'undefined') return;
  const el = boardCardEl(uid); if(!el) return;
  if(reducedMotion() || lvl === 'low' || !hasGsap()){ const t = el.querySelector('.card-tile') || el; t.style.transition = 'opacity .22s ease-out'; t.style.opacity = '0';
    requestAnimationFrame(()=> requestAnimationFrame(()=>{ t.style.opacity = ''; setTimeout(()=>{ t.style.transition = ''; }, 260); })); return; }
  const re = document.getElementById('rowEnemy'), r = re ? re.getBoundingClientRect() : null; if(!r) return;
  const tile = el.querySelector('.card-tile'), w = tile ? tile.getBoundingClientRect().width * 0.6 : 0;
  el.style.visibility = 'hidden';
  setTimeout(()=>{ const c = boardCardEl(uid) || el; if(!handFlightProxy(c, uid, {x: r.left + r.width/2 + (i ? 30 : -30), y: Math.max(-60, r.top - 150), kind:'hand', w: w || null, rotate: i ? 8 : -8})) c.style.visibility = ''; }, 90 * (i + 1));
}
function playEarthquake(tier){
  const el = document.querySelector('.battlefield');
  if(!el) return;
  el.classList.remove('earthquake', 'earthquake-big'); void el.offsetWidth;
  el.classList.add('earthquake'); if(tier >= 4) el.classList.add('earthquake-big');
  setTimeout(()=> el.classList.remove('earthquake', 'earthquake-big'), 500);
}
function bleedFadeDropVfx(uid){
  if(typeof fxLevel === 'function' && fxLevel() === 'none') return null;
  const el = boardCardEl(uid); if(!el) return null;
  const pip0 = el.querySelector('.abadge.bleed'), pip = pip0 && ui23Rect(pip0.getBoundingClientRect()) ? pip0 : null, r = (pip || el).getBoundingClientRect(), cr = el.getBoundingClientRect(); if(!ui23Rect(cr)) return null;
  const d = document.createElement('span'); d.className = 'bleed-drop'; d.textContent = '🩸'; d.setAttribute('aria-hidden', 'true');
  const fs = pip ? Math.max(17, Math.min(24, r.height * 1.15)) : 18, x0 = pip ? r.left + 1 : r.left + r.width / 2 - fs / 2, y0 = pip ? r.top : r.top + r.height * 0.3;
  d.style.cssText = `position:fixed; left:${x0}px; top:${y0}px; font-size:${fs}px; line-height:1; filter:grayscale(1) brightness(1.05) drop-shadow(0 1px 2px rgba(0,0,0,.55)); opacity:.95; pointer-events:none; z-index:71;`;
  document.body.appendChild(d);
  const fall = Math.max(20, cr.bottom - y0 + 6), dx = (pip && r.left > cr.left + cr.width / 2 ? 1 : -1) * Math.max(6, fs * 0.6);
  if(reducedMotion() || !d.animate){ d.style.transition = 'opacity .5s'; requestAnimationFrame(()=> d.style.opacity = '0'); setTimeout(()=> d.remove(), 600); return d; }
  const a = d.animate([
    {transform: 'translate(0, 0) rotate(0deg)', opacity: .9},
    {transform: `translate(${dx * .7}px, ${fall}px) rotate(${dx > 0 ? 30 : -30}deg)`, opacity: .85, offset: .62},
    {transform: `translate(${dx * .9}px, ${fall - fs * .45}px) rotate(${dx > 0 ? 38 : -38}deg)`, opacity: .8, offset: .76},
    {transform: `translate(${dx}px, ${fall}px) rotate(${dx > 0 ? 44 : -44}deg) scaleY(.75)`, opacity: .7, offset: .88},
    {transform: `translate(${dx}px, ${fall + 2}px) rotate(${dx > 0 ? 44 : -44}deg) scaleY(.4)`, opacity: 0}], {duration: 1100, easing: 'cubic-bezier(.5,0,.85,.55)', fill: 'forwards'});
  a.onfinish = ()=> d.remove(); setTimeout(()=> d.remove(), 1600); return d; }
function uip1DefOf(el){ const q = el && (el.dataset && el.dataset.defid ? el : el.querySelector && el.querySelector('[data-defid]')); return q ? q.dataset.defid : null; }
function uip1RiseSound(el){ try{ const d = getCardDefs()[uip1DefOf(el)]; if(!d || !uip1Riser(d.id)) return; (d.subtype === 'undead' && SoundKit.boneClatter ? SoundKit.boneClatter : SoundKit.bushRustle || SoundKit.skitterPatter)(); }catch(e){} }
function FX7_C(x, y, sc, op){ return {transform:`translate(${x}px, ${y}px) scale(${sc})`, opacity:op}; }
function fx9CardHost(el, ms, cls){
  const card = el && el.closest ? (el.closest('.board-card') || el) : null; if(!card || !card.isConnected) return null;
  const h = document.createElement('div'); h.className = 'fx9-host' + (cls ? ' ' + cls : ''); h.setAttribute('aria-hidden', 'true');
  card.appendChild(h); setTimeout(()=> h.remove(), ms || 1200); return h;
}
function fx9Piece(host, cls, css){ const i = document.createElement('i'); i.className = 'fx9 fx9-' + cls; if(css) i.style.cssText = css; host.appendChild(i); return i; }
function afterSettle(uid, fn){ const el0 = boardCardEl(uid), r0 = el0 ? ui23Rect(el0.getBoundingClientRect()) : null, row0 = el0;
  setTimeout(()=>{ const el = boardCardEl(uid), r = el && ui23Rect(el.getBoundingClientRect()); if(r) fn(el, r); else if(r0) fn(null, r0, row0); }, 60); }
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
function cometFall(ev, k, host, r){
  const delay = Math.min(1400, k * 110);
  const mult = (matchState && matchState.speedMult) || 1, d = Math.round(delay / Math.max(.5, mult));
  const impact = ()=>{ try{ dnFloat(host, ev.dmg, {type:'heat', mods: ev.mods, fit:true}); }catch(e){}
    const el = boardCardEl(ev.uid); if(el){ el.classList.remove('comet-hit'); void el.offsetWidth; el.classList.add('comet-hit'); setTimeout(()=> el.classList.remove('comet-hit'), 700); try{ shakeEl(el); }catch(e){} }
    try{ const F = window.SkillFX; if(F && F.burst) F.burst(r.left + r.width/2, r.top + r.height*.45, -90, 'fire', 8); }catch(e){}
    try{ SoundKit.hitAt ? SoundKit.hitAt(ev.dmg||2, false) : null; }catch(e){} };
  if(reducedMotion() || !fxAtLeast('low')){ setTimeout(impact, d); return; }
  const c = document.createElement('div'); c.className = 'bw-comet'; c.setAttribute('aria-hidden', 'true');
  const tx = r.left + r.width/2, ty = r.top + r.height*.45, dx = 150 + (k % 3) * 30, dy = 260;
  c.style.cssText = `left:${tx}px; top:${ty}px; --dx:${dx}px; --dy:${dy}px; animation-delay:${d}ms;`;
  document.body.appendChild(c);
  setTimeout(impact, d + 380); setTimeout(()=> c.remove(), d + 900);
}
function fix3GsapBatch(el, start){
  fix3GsapQueue.push([el, start]); if(fix3GsapQueue.length > 1) return;
  const flush = ()=>{ const q = fix3GsapQueue.splice(0); fix3GsapPrime(q.map(x=> x[0])); q.forEach(([e, fn])=>{ try{ if(e.isConnected) fn(e); }catch(err){} }); };
  if(typeof queueMicrotask === 'function') queueMicrotask(flush); else Promise.resolve().then(flush);
}
function deckCardClick(e, id, counts, poolSel, deckListSel, onChange, enforceRarityLimit){
  const remove = !!e.shiftKey;
  if(remove && (counts[id]||0)<=0) return;
  const poolTileEl = document.querySelector(`${poolSel} [data-defid="${id}"]`);
  const chipEl = document.querySelector(`${deckListSel} [data-defid="${id}"]`);
  const deckListEl = document.querySelector(deckListSel);
  if(!remove && enforceRarityLimit){
    if(id === myLeaderId){ const el = poolTileEl || chipEl; denyShake(el); if(el) floatText(el, '👑 Your leader', 'debuff'); return; }
    const owned = ownedCopiesOf(id);
    if(owned !== Infinity && (counts[id]||0) >= owned){ const el = poolTileEl || chipEl; denyShake(el); if(el) floatText(el, _t('You own {n}', {n:owned}), 'debuff'); return; }
    const def = getCardDefs()[id];
    if(def && editionCapReached(counts, id, getCardDefs())){
      const el = poolTileEl || chipEl;
      denyShake(el); if(el) floatText(el, _t('Max {n} per deck', {n:maxCopiesForRarity(def.rarity)}), 'debuff');
      try{ fxHook('deckFull', el); }catch(e){}
      try{ vis4CapTip(id, counts, deckListSel); }catch(e){}
      return;
    }
    { const rb = deckRankBlockFor(counts, id, getCardDefs(), deckLeaderIds());
      if(rb){ const el = poolTileEl || chipEl; denyShake(el); if(el) floatText(el, deckRankLimitText(rb), 'debuff'); try{ fxHook('deckFull', el); }catch(e){} return; } }
  }
  const fromRect = (remove ? chipEl : poolTileEl) ? (remove ? chipEl : poolTileEl).getBoundingClientRect() : null;
  const toRectFallback = remove ? (poolTileEl && poolTileEl.getBoundingClientRect()) : ((chipEl||deckListEl) && (chipEl||deckListEl).getBoundingClientRect());
  counts[id] = Math.max(0, (counts[id]||0) + (remove?-1:1));
  onChange();
  if(fromRect && toRectFallback){
    const defs = getCardDefs();
    flyBetweenRects(fromRect, toRectFallback, (defs[id]&&defs[id].icon)||'🌰');
  }
  try{ fxHook('deckCardMoved', id, remove, poolSel, deckListSel); }catch(e){}
  if(!remove && enforceRarityLimit) try{ vis4CapTip(id, counts, deckListSel); }catch(e){}
}
function vis4CapTip(id, counts, listSel){
  const defs = getCardDefs(), d = defs[id]; if(!d || !counts || !editionCapReached(counts, id, defs)) return;
  const cap = Math.min(maxCopiesForRarity(((defs[editionRootId(d)] || d).rarity)), maxCopiesForRarity(d.rarity));
  const rare = cap < maxCopiesForRarity('common'), key = rare ? 'vis4-cap-rare' : 'vis4-cap';
  if(coachSeen.has(key) || coachOpen) return;
  const find = ()=> document.querySelector(`${listSel} [data-defid="${id}"]`) || document.querySelector(listSel);
  setTimeout(()=>{ const el = find(); if(!el || coachSeen.has(key) || coachOpen) return; markCoachSeen(key);
    showCoachTip({id: key, text: TX(rare ? 'ui.vis4-cap-tip-rare' : 'ui.vis4-cap-tip', {n: cap}), anchor: find}, el); }, 120);
}
function arrowFlightMs(){ const mult = (matchState && matchState.speedMult) || 1; return Math.max(120, Math.round(380 / mult)); }
function spawnArrowProjectile(fromEl, toEl, fire){
  if(!fromEl || !toEl) return;
  const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
  const sx = a.left + a.width/2, sy = a.top + a.height/2;
  const ex = b.left + b.width*(0.38 + Math.random()*0.24), ey = b.top + b.height*(0.36 + Math.random()*0.28);
  const ang = Math.atan2(ey - sy, ex - sx) * 180 / Math.PI;
  const el = document.createElement('div'); el.className = 'arrow-proj' + (fire ? ' is-fire' : ''); el.setAttribute('aria-hidden', 'true');
  const src = fire ? (FIRE_ARROW_PNG || ARROW_PNG) : ARROW_PNG;
  el.innerHTML = src ? `<img src="${src}" alt="">` : '<span class="arrow-fallback">➶</span>';
  document.body.appendChild(el);
  const ms = arrowFlightMs(), W = 53, H = 19;
  if(!hasGsap()){ setTimeout(()=> el.remove(), ms); return; }
  gsap.set(el, {x:sx - W/2, y:sy - H/2, rotation:ang, opacity:1, scaleX:.7});
  const tl = gsap.timeline({onComplete:()=> el.remove()});
  tl.to(el, {x:ex - W*0.85, y:ey - H/2, scaleX:1.12, duration:ms/1000, ease:'power2.in'})
    .set(el, {scaleX:1})
    .to(el, {rotation: ang + (Math.random()*10 - 5), duration:.06, ease:'power1.out'})
    .to(el, {opacity:0, duration:.32, delay:.22, ease:'power1.in'});
  if(fire){
    for(let i = 0; i < 6; i++){
      const e = document.createElement('span'); e.className = 'arrow-ember'; document.body.appendChild(e);
      const t = (i + 1) / 7;
      gsap.set(e, {x: sx + (ex - sx)*t - 3, y: sy + (ey - sy)*t - 3, opacity:0, scale:1});
      gsap.to(e, {opacity:1, duration:.05, delay: ms/1000*t});
      gsap.to(e, {y:`-=${14 + Math.random()*14}`, x:`+=${Math.random()*10 - 5}`, opacity:0, scale:.3, duration:.45, delay: ms/1000*t + .05, ease:'power1.out', onComplete:()=> e.remove()});
    }
  }
}
function flashShield(el){
  if(!el) return;
  SoundKit.shield();
  const s = document.createElement('div');
  s.className = 'shield-flash';
  s.textContent = '🛡';
  el.appendChild(s);
  setTimeout(()=> s.remove(), 650);
}
function flashDodge(el, reason){
  if(!el) return;
  SoundKit.dodge();
  if(el.dataset && el.dataset.sfxDodge){ delete el.dataset.sfxDodge; return; }
  el.classList.add('dodge');
  setTimeout(()=> el.classList.remove('dodge'), 400);
  missCallout(el, reason);
}
function impactSquash(el, dmg){
  if(!el || !hasGsap() || reducedMotion()) return;
  const uid = el.getAttribute && el.getAttribute('data-uid');
  if(uid && attackingUids.has(String(uid))) return;
  if(el.classList.contains('sfx-evhit')) return;
  const tile = el.querySelector('.card-tile'); if(!tile) return;
  const bf = document.getElementById('battlefieldEl'); const r = el.getBoundingClientRect(), b = bf ? bf.getBoundingClientRect() : null;
  const away = b ? ((r.top + r.height/2) < (b.top + b.height/2) ? -1 : 1) : 1;
  const k = Math.min(1, 0.45 + (dmg||1)/10);
  gsap.timeline()
    .to(tile, {scaleX:1 + 0.07*k, scaleY:1 - 0.09*k, y:away*6*k, duration:0.06, ease:'power2.out'})
    .to(tile, {scaleX:1, scaleY:1, y:0, duration:0.38, ease:'elastic.out(1, 0.45)', clearProps:'transform'});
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
function dnCritTint(cls){
  if(!cls) return null; if(cls in dnCritTintCache) return dnCritTintCache[cls];
  let out = null;
  try{ const p = document.createElement('div'); p.className = 'dmg-float ' + cls; p.style.cssText = 'position:fixed; left:-999px; top:-999px; visibility:hidden;';
    document.body.appendChild(p); const cs = getComputedStyle(p), g1 = cs.getPropertyValue('--g1').trim(), g2 = cs.getPropertyValue('--g2').trim(), edge = cs.getPropertyValue('--edge').trim(); p.remove();
    if(g2) out = {g1: dnCritShift(g1 || g2, cls), g2: dnCritShift(g2, cls), edge, glow: g2};   }catch(e){}
  return (dnCritTintCache[cls] = out);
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
function killFeedOf(defId){
  const e = ((getCardDefs()[defId] || {}).effects) || {};
  if(Array.isArray(e.triggers) && e.triggers.some(t=> t && t.on === 'onKill')) return 'trigger';
  return (e.momentum || e.midas || e.slashBurn) ? 'skill' : null;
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
function cleaveSlots(evL, evM, evR){
  const Mel = evM && boardCardEl(evM.targetUid); if(!Mel) return null;
  const c = el=>{ const r = el.getBoundingClientRect(); return {x:r.left + r.width/2, y:r.top + r.height/2, w:r.width, h:r.height}; };
  const mc = c(Mel), row = Mel.parentElement, sib = d=>{ const e = d < 0 ? Mel.previousElementSibling : Mel.nextElementSibling; return e && e.classList.contains('board-card') ? e : null; };
  const side = (ev, d)=>{ const t = ev && ev.targetUid!=null ? boardCardEl(ev.targetUid) : null;
    const el = (t && t.parentElement === row) ? t : sib(d);
    if(el){ const p = c(el); if(p.w > 4 && Math.abs(p.y - mc.y) < mc.h*0.5) return p; }
    return {x:mc.x + d*(mc.w + 8), y:mc.y, w:mc.w, h:mc.h}; };
  return [side(evL, -1), mc, side(evR, 1)];
}
function raidTideEv(ev){ return !!ev && (ev.type === 'tide' || (ev.type === 'fieldTick' && (ev.field === 'crushingDepths' || ev.field === 'crushingHit'))); }
function bossGimmickRowKey(id){ return 'boss-' + id; }
function vfx5TideSame(m, ev){ const was = m._vfx5Tide; m._vfx5Tide = ev.tide; return was === ev.tide; }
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
function fix3StandIn(t){ try{ const r = t.getBoundingClientRect(); if(!r.width) return null; const p = document.createElement('div'); p.className = 'fix3-portal-standin'; p.setAttribute('aria-hidden', 'true');
  p.style.cssText = `position:fixed; left:${r.left}px; top:${r.top}px; width:${r.width}px; height:${r.height}px; pointer-events:none; z-index:1;`; document.body.appendChild(p);
  setTimeout(()=> p.remove(), 1600); return p; }catch(e){ return null; } }
function shakeStrengthForHit(dmg){ dmg = Number(dmg)||0; return dmg > 15 ? Math.min(1, (dmg - 15) / 85) : 0; }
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
function electricityImpactMs(ev){ const n = Math.max(1, electricChain(ev).length - 1); return (n - 1)*152 + 70; }
function vis5HzArm(ev){
  try{ const m = matchState; if(!m || !ev || !(ev.n > 0) || (ev.hidden && tiles1Hidden(ev.bySide === 'B' ? 2 : 1))) return;
    const e = m.vis5Hz[k] || (m.vis5Hz[k] = {h: {}, t: 0}); e.h[ev.kind] = ev.n; e.t = Date.now();
    const cell = w2CellEl(ev.pid, ev.slot);
    if(cell && !cell.querySelector('.w2-hazard-mark.' + ev.kind)){ cell.insertAdjacentHTML('beforeend', w2HazardMark({[ev.kind]: ev.n})); cell.classList.add('w2-hazard'); if(ev.kind === 'scorch') cell.classList.add('w2-scorch'); cell.removeAttribute('aria-hidden'); }
  }catch(e){}
}
function vis5HzDisarm(ev, el){
  try{ const m = matchState, k = ev.pid + ':s' + ev.slot, e = m && m.vis5Hz && m.vis5Hz[k]; if(e){ delete e.h[ev.kind]; if(!Object.keys(e.h).length) delete m.vis5Hz[k]; }
    const cell = w2CellEl(ev.pid, ev.slot);
    [el, cell].forEach(host=>{ if(!host) return; host.querySelectorAll('.w2-hazard-mark.' + ev.kind).forEach(x=> x.remove()); if(ev.kind === 'trap') host.querySelectorAll('.vis3-trap-ring').forEach(x=> x.remove()); });
  }catch(e){}
}
function eqIsHazardDef(d){ return !!(d && d.cardType === 'spell' && d.hazard); }
function eqGrantText(grant){ return grant ? Object.entries(grant).map(([k, v])=>{ const rs = eqResistText(k, v); if(rs) return rs; const pd = PASSIVE_DEFS.find(p=> p.key === k); return (pd ? pd.label : k) + valSuffix(v); }).join(', ') : ''; }
function eqResistText(k, v){ if(k !== 'resist' || !Array.isArray(v)) return ''; return v.map(t=> t === 'heat' || t === 'fire' ? TX('ui.fx4-fire-resistance') : TX('ui.fx4-resist-x', {x: t})).join(', '); }
function eqDetailLine(liveCard){
  const m = matchState, u = liveCard ? (eqLiveUnit(m, liveCard.uid) || liveCard) : null; if(!u || !u.equipment) return null;
  const d = getCardDefs()[u.equipment] || {}, g = eqGrantText((d.equip || {}).grant);
  return u.equipOn ? TX('ui.eq-equipped', {name: d.name || u.equipment, a: d.attack || 0, h: d.health || 0, grant: g ? ', ' + g : ''}) : TX('ui.eq-equipping', {name: d.name || u.equipment});
}
function tiles1UnitAt(pid, slot){ const m = matchState, pl = m && m.players && m.players[pid]; if(!pl || !pl.row) return null; return [...pl.row.left, ...pl.row.center, ...pl.row.right].find(c=> c && !c.gap && c.hp > 0 && c.slot === slot) || null; }
function eqPlayHazardAt(uid, cell, dropPoint){
  const m = matchState; if(!m || uid == null || !cell) return false;
  const [tp, sl] = String(cell.getAttribute('data-hzcell')).split(':').map(Number);
  const ok = (m.engine.hazardTargets(m.players, activePlayerId(m), (m.players[activePlayerId(m)].hand.find(h=> h.uid === uid) || {}).defId) || []).some(t=> t.pid === tp && t.slot === sl);
  if(!ok){ battleToast(TX('toast.eq-hz-no'), 'warn'); return true; }
  playCardByUid(uid, sl, dropPoint, {hazardPid: tp}); return true;
}
function eq2DurMax(defId){ const d = getCardDefs()[defId] || {}; try{ if(typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.equipDurOf) return BramblewoodBudget.equipDurOf(d); }catch(e){} return 3; }
function eq2PipsHTML(n, max){ let s = ''; for(let i = 0; i < max; i++) s += `<i class="eq2-pip${i < n ? ' on' : ''}"></i>`; return `<span class="eq2-pips" aria-hidden="true">${s}</span>`; }
function eq2Rc(uid){ const m = matchState; return m && m.replayCards && uid != null ? m.replayCards[uid] : null; }
function eq2Shatter(el, icon){
  if(!el || (typeof fxAtLeast === 'function' && !fxAtLeast('low'))) return;
  const s = document.createElement('span'); s.className = 'eq2-shatter'; s.setAttribute('aria-hidden', 'true');
  s.innerHTML = `<b>${icon || '⚒️'}</b>` + [0, 1, 2, 3, 4].map(i=> `<i style="--a:${i * 72 + 20}deg"></i>`).join('');
  el.appendChild(s); setTimeout(()=> s.remove(), 900);
}
function en7DiveMarksHTML(c){
  if(c.diveMode === 'ground'){ const tg = TX('ui.eng32-tip-ground'); return `<span class="en7-shadow eng32-gshadow" aria-hidden="true"></span><span class="en7-dive-tag" title="${escapeAttr(tg)}" aria-label="${escapeAttr(tg)}">⤵️</span>`; }
  const under = c.diveMode === 'tide', tip = TX(under ? 'ui.en7-tip-under' : 'ui.en7-tip-aloft');
  return under ? `<span class="en7-water" aria-hidden="true"><i></i><i></i></span><span class="en7-dive-tag" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">🌊</span>`
    : `<span class="en7-shadow" aria-hidden="true"></span><span class="en7-dive-tag" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">☁️</span>`;
}
function en7Rc(uid){ const m = matchState; return m && m.replayCards && uid != null ? m.replayCards[uid] : null; }
function eng32DiveCls(c){ const m = c && c.diveMode; return m === 'tide' ? 'en7-under' : m === 'ground' ? 'eng32-ground eng32-t' + eng32Tilt(c.uid) : 'en7-aloft'; }
function en7Anim(t, frames, ms){ if(!t || reducedMotion() || !fxAtLeast('low')) return null; try{ return t.animate(frames, {duration: ms, easing: 'cubic-bezier(.3,.7,.4,1)'}); }catch(e){ return null; } }
function w2BrokeName(k){ if(!k) return ''; if(W2_BROKE_NAME[k]) return W2_BROKE_NAME[k]; const pd = PASSIVE_DEFS.find(p=> p.key === k); return pd ? pd.label : k; }
function funkyBanner(){
  const bf = document.getElementById('battlefieldEl'); if(!bf || !fxAtLeast('low')) return;
  const b = document.createElement('div'); b.className = 'tfx-banner tfx-funky'; b.setAttribute('aria-hidden', 'true');
  b.innerHTML = `${FIELD2.funkySpores.icon} ${textFxHTML(FIELD2.funkySpores.name, 'dance')}`;
  bf.appendChild(b); setTimeout(()=> b.remove(), (window.FX && FX.V ? FX.V.FUNKY_WARP_MS : 900) + 700);
}
function tf20Rings(ev, color, mud){
  if(!vfx7Draws()) return; const cols = ev.cols || [];
  cols.forEach((sl, i)=> [1, 2].forEach(pid=>{ const u = tiles1UnitAt(pid, sl), el = w2CellEl(pid, sl) || (u && boardCardEl(u.uid)); if(!el) return;
    if(mud){ if(!u) cd1MudSplat(el); return; }
    tf20Ring(el, color, 90*i + 40*(pid - 1)); }));
}
function w2Later(ms, fn){ setTimeout(()=>{ try{ fn(); }catch(e){} }, ms); }
function devilPulse(el){
  if(!el || typeof el.getBoundingClientRect !== 'function' || reducedMotion() || fxLevel() === 'none') return;
  const r = el.getBoundingClientRect(); if(!(r.width > 0)) return;
  const d = document.createElement('div'); d.className = 'devil-pay-pulse'; d.setAttribute('aria-hidden', 'true'); d.textContent = '⛧';
  Object.assign(d.style, {position:'fixed', left:(r.left + r.width/2) + 'px', top:(r.top + r.height/2) + 'px', zIndex:9990, pointerEvents:'none', font:'900 46px/1 system-ui',
    color:'#b04fd0', textShadow:'0 0 10px #6b1f8a, 0 0 22px #3a0a52', transform:'translate(-50%,-50%)'});
  document.body.appendChild(d);
  const ring = document.createElement('div'); ring.setAttribute('aria-hidden', 'true');
  Object.assign(ring.style, {position:'fixed', left:(r.left + r.width/2) + 'px', top:(r.top + r.height/2) + 'px', width:Math.max(40, Math.min(r.width, 140)) + 'px', height:Math.max(40, Math.min(r.width, 140)) + 'px',
    borderRadius:'50%', border:'3px solid #8b3fbf', boxShadow:'0 0 14px #6b1f8a, inset 0 0 12px #6b1f8a', zIndex:9989, pointerEvents:'none', transform:'translate(-50%,-50%)'});
  document.body.appendChild(ring);
  const done = ()=>{ d.remove(); ring.remove(); };
  try{
    d.animate([{opacity:0, transform:'translate(-50%,-140%) scale(1.6) rotate(-40deg)'}, {opacity:1, transform:'translate(-50%,-50%) scale(1) rotate(0deg)', offset:.45}, {opacity:0, transform:'translate(-50%,-50%) scale(.4) rotate(30deg)'}], {duration:900, easing:'ease-in'});
    ring.animate([{opacity:0, transform:'translate(-50%,-50%) scale(1.5)'}, {opacity:.9, transform:'translate(-50%,-50%) scale(.9)', offset:.5}, {opacity:0, transform:'translate(-50%,-50%) scale(.3)'}], {duration:900, easing:'ease-in'});
    setTimeout(done, 950);
  }catch(e){ done(); }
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
function enemySurrendersNow(m){ const e = m.players[2], me = m.players[1]; return !e.deck.length && !e.hand.some(h=> m.engine.canPlay(e, h.defId, h.uid)) && !w2LiveCreatures(e) && w2LiveCreatures(me); }
function en2Snap(cl, at, tl){ tl.to(cl.top, {rotation:-26, svgOrigin:'12 26', duration:.08, ease:'power2.out'}, at).to(cl.bot, {rotation:22, svgOrigin:'12 26', duration:.08, ease:'power2.out'}, at)
  .to([cl.top, cl.bot], {rotation:0, svgOrigin:'12 26', duration:.07, ease:'power3.in'}, at + .1); }
function en2CrabClack(el){
  if(!el || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  const t = el.querySelector('.card-tile') || el, c = en2Ctr(el), cl = en2Claw(c.x + c.w*.48, c.y - c.h*.08, Math.max(34, c.w*.62), false);
  gsap.set(cl.el, {opacity:0, scale:.6});
  const tl = gsap.timeline({onComplete:()=> cl.el.remove()});
  tl.to(cl.el, {opacity:1, scale:1, duration:.12, ease:'back.out(2)'}, 0);
  [0, .24, .48, .72].forEach((at, i)=>{ const side = i % 2 ? 1 : -1; tl.to(t, {x:side*7, rotation:side*4, duration:.12, ease:'sine.inOut'}, at); en2Snap(cl, at + .04, tl);
    tl.add(()=>{ try{ SoundKit.clang(); }catch(e){} }, at + .12); });
  tl.to(t, {x:0, rotation:0, duration:.16, ease:'sine.out', clearProps:'transform'}, .88).to(cl.el, {opacity:0, scale:.7, duration:.14}, .86);
  floatText(el, '🦀 Clack!', 'quick');
}
function en2CrabClawHit(attEl, targetEl, impactMs){
  if(targetEl && !reducedMotion() && fxAtLeast('low') && window.FX && FX.H && FX.H.crabSnap) FX.H.crabSnap(targetEl, {from:attEl, impactMs, speed:(matchState && matchState.speedMult) || 1}); }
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
function en4ImpactMs(){ const am = animMs(); return am.windup + am.impactPad; }
function en4HemorrhageVfx(ev){
  const rc = matchState.replayCards && matchState.replayCards[ev.targetUid]; if(rc) rc.bleed = ev.total|0;
  setTimeout(()=>{ const el = boardCardEl(ev.targetUid); if(!el) return; try{ updateCardStatusDisplay(ev.targetUid); }catch(e){}
    try{ floatText(el, TX('ui.en4-float-hemorrhage'), 'bleed'); tintPulse(el, 'en4-hemo-pulse'); SoundKit.bleedApply && SoundKit.bleedApply(); }catch(e){}
    if(hasGsap() && !reducedMotion() && fxAtLeast('low')){ const c = en2Ctr(el);
      [-1, 1].forEach(dir=>{ const d = en2Layer('🩸', 'en4-hemo-drop'); gsap.set(d, {x:c.x, y:c.y - c.h*.1, xPercent:-50, yPercent:-50, scale:.6, opacity:0});
        gsap.timeline({onComplete:()=> d.remove()}).to(d, {opacity:1, scale:1, duration:.1}).to(d, {x:c.x + dir * c.w * .32, y:c.y + c.h * .18, rotation:dir * 25, duration:.36, ease:'power2.out'}).to(d, {opacity:0, y:'+=10', duration:.24}); }); } }, en4ImpactMs());
}
function en4GreaterPoisonVfx(ev){
  const rc = matchState.replayCards && matchState.replayCards[ev.targetUid]; if(rc){ rc.gpoison = ev.total|0; rc.poison = ev.poison|0; }
  setTimeout(()=>{ const el = boardCardEl(ev.targetUid); if(!el) return; try{ updateCardStatusDisplay(ev.targetUid); }catch(e){}
    try{ floatText(el, ev.converted > 0 ? TX('ui.en4-float-gp-conv', {n: ev.converted}) : TX('ui.en4-float-gp', {n: ev.amount||1}), 'poison'); tintPulse(el, 'en4-gp-pulse'); SoundKit.poisonApply && SoundKit.poisonApply(); }catch(e){}
    if(hasGsap() && !reducedMotion() && fxAtLeast('low')){ const c = en2Ctr(el), sk = en2Layer('💀', 'en4-gp-skull'); gsap.set(sk, {x:c.x, y:c.y, xPercent:-50, yPercent:-50, scale:.3, opacity:0});
      gsap.timeline({onComplete:()=> sk.remove()}).to(sk, {scale:1.2, opacity:1, duration:.16, ease:'back.out(2.2)'}).to(sk, {scale:1, duration:.1}).to(sk, {opacity:0, y:'-=14', duration:.34, delay:.2}); } }, en4ImpactMs());
}
function en4ShoreUpVfx(ev){
  setTimeout(()=>{ const src = boardCardEl(ev.uid); if(!src) return; try{ floatText(src, TX('ui.en4-float-shore-up'), 'buff'); }catch(e){}
    if(!hasGsap() || reducedMotion() || !fxAtLeast('low')) return; const a = en2Ctr(src);
    (ev.targets || []).forEach((u, i)=>{ const t = boardCardEl(u); if(!t) return; const b = en2Ctr(t), sh = en2Layer('🛡️', 'en4-shore-shield');
      gsap.set(sh, {x:a.x, y:a.y, xPercent:-50, yPercent:-50, scale:.5, opacity:0});
      const mid = {x:(a.x + b.x) / 2, y:Math.min(a.y, b.y) - Math.max(26, a.h * .3)};
      gsap.timeline({delay: i * .06, onComplete:()=>{ sh.remove(); try{ en2Ring(b.x, b.y, 54); }catch(e){} }})
        .to(sh, {opacity:1, scale:.9, duration:.08})
        .to(sh, {keyframes:[{x:mid.x, y:mid.y, duration:.17, ease:'power1.out'}, {x:b.x, y:b.y, duration:.17, ease:'power1.in'}]})
        .to(sh, {scale:1.15, duration:.06}).to(sh, {opacity:0, scale:.8, duration:.16}); }); }, en4ImpactMs());
}
function en5BreachVfx(ev){
  const m = matchState, side = ev.targetSide;
  setTimeout(()=>{ if(matchState !== m) return; const hq = hqTileEl(side);
    try{ SoundKit.pierceTone && SoundKit.pierceTone(); }catch(e){}
    if(hq){ try{ flashHqDamage(hq); hq.classList.remove('en5-breach-hit'); void hq.offsetWidth; hq.classList.add('en5-breach-hit'); setTimeout(()=> hq.classList.remove('en5-breach-hit'), 600); }catch(e){} }
    { const at = hqRibbonFloatAnchor(side) || hq; if(at) try{ dnFloat(at, ev.dmg, {addCls:'hq-big en5-breach-num', fit:false}); }catch(e){} }
    try{ displayHqDamage(m, side, ev.dmg); }catch(e){}
    const src = boardCardEl(ev.attUid);
    if(src && hq && hasGsap() && !reducedMotion() && fxAtLeast('low')){ const a = en2Ctr(src), b = en2Ctr(hq), chip = en2Layer('🧱', 'en5-breach-chip');
      gsap.set(chip, {x:a.x, y:a.y, xPercent:-50, yPercent:-50, scale:.5, opacity:0});
      gsap.timeline({onComplete:()=>{ chip.remove(); try{ en2Ring(b.x, b.y, 70); }catch(e){} }})
        .to(chip, {opacity:1, scale:1, duration:.08})
        .to(chip, {x:b.x, y:b.y, rotation:200, duration:.32, ease:'power2.in'})
        .to(chip, {scale:1.4, opacity:0, duration:.14}); }
  }, en4ImpactMs());
}
function en5StateVfx(ev){
  const m = matchState, rc = m.replayCards && m.replayCards[ev.targetUid];
  if(rc){ const on = String(rc.en5On || '').split(',').filter(Boolean).filter(k=> k !== ev.name); if(ev.on) on.push(ev.name); rc.en5On = on.join(','); }
  const el = boardCardEl(ev.targetUid); try{ updateCardStatusDisplay(ev.targetUid); }catch(e){}
  if(!el) return; const s = EN5_STATE_KEYS[ev.name] || {ico:'✨'};
  try{ floatText(el, `${s.ico} ${en5StateName(ev.name)}`, ev.on ? 'buff' : 'faded'); }catch(e){}
  if(ev.on){ try{ tintPulse(el, 'en5-state-pulse'); }catch(e){} try{ SoundKit.unlock && SoundKit.unlock(); }catch(e){}
    if(hasGsap() && !reducedMotion() && fxAtLeast('low') && !(window.FX && FX.V && FX.V.owns && FX.V.owns(ev))  ){ const c = en2Ctr(el), ic = en2Layer(s.ico, 'en5-state-ico'); gsap.set(ic, {x:c.x, y:c.y, xPercent:-50, yPercent:-50, scale:.4, opacity:0});
      gsap.timeline({onComplete:()=> ic.remove()}).to(ic, {opacity:1, scale:1.5, duration:.2, ease:'back.out(2)'}).to(ic, {y:c.y - c.h * .45, scale:.8, opacity:0, duration:.5, delay:.15}); try{ en2Ring(c.x, c.y, c.w * 1.2); }catch(e){} } }
}
function fx1206Later(fn, ms){ const run = ()=>{ try{ fn(); }catch(e){} }; if(typeof gsap !== 'undefined') gsap.delayedCall(Math.max(0, ms || 0)/1000, run); else setTimeout(run, Math.max(0, ms || 0)); }
function fx1206Ring(x, y, kind, s1, ms, delay, flat){ const f = flat ? .32 : 1, S = v=> `scale(${v}, ${(v*f).toFixed(2)})`;
  const e = fx1206Node('fx1206-ring', x, y, [{transform:S(.35), opacity:0}, {transform:S(.8), opacity:1, offset:.25}, {transform:S(s1), opacity:0}], ms, delay); e.style.setProperty('--c', FX1206[kind].c); return e; }
function fx1206Flash(el, kind){ const t = fx1206Pip(el, kind) || (el && el.querySelector && el.querySelector('.badges:not(.only-bounty)')) || el; if(!t || !t.classList) return;
  t.style.setProperty('--f12c', FX1206[kind].c); t.classList.add('fxv-f12-flash'); fx1206Later(()=>{ t.classList.remove('fxv-f12-flash'); t.style.removeProperty('--f12c'); }, 250); }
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
function vfx7Death(el){
  if(!el || !vfx7Draws()) return 0; const n = fxAtLeast('high') ? 3 : 1;
  vfx7Later(el, r=>{ const x = r.left + r.width/2, y = r.top + r.height/2, sp = vfx7Speed(), S = v=> `scale(${v}, ${(v*.32).toFixed(2)})`;
    fx1206Node('fx1206-ring', x, r.bottom - r.height*.06, [{transform:S(.4), opacity:0}, {transform:S(.9), opacity:.8, offset:.2}, {transform:S(2.6), opacity:0}], 420/sp, 0).style.setProperty('--c', '#cbb89a');
    for(let i = 0; i < n; i++){ const dx = (i - (n - 1)/2)*r.width*.22, up = r.height*(.5 + (i%3)*.15);
      fx1206Node('vfx7-mote', x + dx, y + r.height*.2, [{transform:'translateY(0) scale(.5)', opacity:0}, {transform:`translateY(${(-up*.4).toFixed(0)}px) scale(1)`, opacity:.9, offset:.3}, {transform:`translateY(${(-up).toFixed(0)}px) scale(.4)`, opacity:0}], (700 + i*80)/sp, i*40/sp, '', 'ease-out'); } });
  return n;
}
function cd1Slam(ev, el, kill){
  if(!el || !cd1IsSlam(ev, kill)) return 0;
  if(!cd1Calm()) hitStop(cd1StopMs(ev.dmg, kill));
  if(vfx7Draws()){ cd1Flash(el, kill); cd1Kick(el, ev.dmg, kill); }
  return 1;
}
function cd1TileHTML(kind){ return CD1_TILE_LIVE[kind] ? `<span class="cd1-tile cd1-t-${kind}" aria-hidden="true"></span>` : ''; }
function cd1TrapSnap(el){
  if(!el || !vfx7Draws()) return 0;
  vfx7Later(el, r=>{ const x = r.left + r.width/2, y = r.bottom - r.height*.26, sp = vfx7Speed(), z = Math.max(.8, r.width/100).toFixed(2);
    [-1, 1].forEach(u=>{ const T = (dy, rot, dx)=> `translate(${dx || 0}px, ${(dy*z).toFixed(1)}px) rotate(${rot}deg) scale(${z})`;
      fx1206Node('cd1-jaw' + (u < 0 ? ' is-up' : ''), x, y, [{transform:T(u*13, u*24), opacity:0}, {transform:T(u*13, u*24), opacity:1, offset:.05, easing:'cubic-bezier(.7,0,1,.6)'}, {transform:T(0, 0), opacity:1, offset:.14},
        {transform:T(0, 0, -2), opacity:1, offset:.22}, {transform:T(0, 0, 2), opacity:1, offset:.3}, {transform:T(0, 0), opacity:1, offset:.72}, {transform:T(u*-3, 0), opacity:0}], 640/sp, 0, '', 'linear'); });
    fx1206Node('fx1206-ring', x, y, [{transform:'scale(.3)', opacity:0}, {transform:'scale(.3)', opacity:0, offset:.13}, {transform:'scale(.9)', opacity:1, offset:.2}, {transform:'scale(2)', opacity:0}], 640/sp, 0).style.setProperty('--c', '#e8eef5'); });
  return 3;
}
function vfxcN(cls, x, y, pts, ms, delay, o){
  vfxcLive.a = vfxcLive.a.filter(e=> e.isConnected); if(vfxcLive.a.length >= 28) return null;
  const n = pts.length, kf = pts.map((p, i)=>({transform:`translate(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px) rotate(${p[4] || 0}deg) scale(${p[2] == null ? 1 : p[2]})`, opacity:p[3] == null ? 1 : p[3], offset:i/(n - 1)}));
  const e = fx1206Node(cls, x, y, kf, ms, delay, o && o.text, 'ease-out'); if(o){ if(o.c) e.style.setProperty('--c', o.c); if(o.w) e.style.width = o.w + 'px'; if(o.h) e.style.height = o.h + 'px'; }
  vfxcLive.a.push(e); return e;
}
function vfxcTag(el, text, c, ms){
  if(!el || !fxAtLeast('low') || document.hidden || !document.body.animate) return null; const t = (el.querySelector && el.querySelector('.card-tile')) || el, r = t.getBoundingClientRect(); if(!r.width) return null;
  vfxcLive.a = vfxcLive.a.filter(x=> x.isConnected); if(vfxcLive.a.length >= 28) return null;
  const sp = vfx7Speed(), still = reducedMotion(), lane = vfxcLane(el, still), top0 = el.closest && el.closest('#rowEnemy, [data-row="enemy"]') ? .12 : .4;
  const kf = VFXC_RISE.map(([o, y], i)=> ({transform:`translateY(${still ? 0 : -y}px) scale(${i ? i === 1 ? 1.08 : 1 : .6})`, opacity:i && i < VFXC_RISE.length - 1 ? 1 : 0, offset:o}));
  const e = fx1206Node('vfxc-tag', r.left + r.width/2 + (lane % 2 ? 1 : -1)*Math.ceil(lane/2)*10, r.top + r.height*top0 + vfxcLaneY(el) + 10, kf, 870/sp, 0, text, 'linear');
  e.style.setProperty('--c', c); vfxcLive.a.push(e); return e;
}
function vfxcCaveEcho(el, crit){
  if(!crit || !el || !vfx7Draws()) return 0; const m = matchState, ids = (m && (m._vfx7 || (m._vfx7 = vfx7LooksFor(m)))) || [];
  if(!(vfxcMapNo() === 33 || ids.includes('echoes') || ids.includes('caveIn'))) return 0;
  vfx7Later(el, r=>{ const [x, y] = vfxcMid(r); vfxcN('fx1206-ring', x, y, [[0, 0, .6, 0], [0, 0, 1.4, .8], [0, 0, 5, 0]], 760/vfx7Speed(), 140/vfx7Speed(), {c:'#c9d4ff'}); }); return 1;
}
function vfxdGlints(el, k){
  if(!el || !vfx7Draws()) return 0;
  vfx7Later(el, r=>{ const sp = vfx7Speed(), z = Math.max(11, r.width*.11); for(let i = 0; i < k; i++){ const last = i === k - 1;
    vfxcN('vfxd-glint', r.right - r.width*.05, r.top + r.height*(.62 - .12*i), [[0, 0, .3, 0, 0], [0, 0, last ? 1.5 : 1, 1, 45], [0, 0, last ? 1.1 : .7, 0, 90]], (last ? 640 : 460)/sp, (200 + i*70)/sp, {w:z, h:z}); } });
  return k;
}
function vfxfLook(fam, a, t, bonus, hit){
  const L = VFXF_LOOKS[fam]; if(!L || !a || !t || !vfx7Draws()) return 0;
  const n = vfxcK(Math.min(16, 4 + 2*Math.max(0, bonus || 0))), sp = vfx7Speed(), T = Math.min(520, Math.max(120, hit || 420)); let ra = null;
  vfx7Later(a, r=>{ ra = r; }); vfx7Later(t, rb=>{ if(ra) L(ra, rb, n, T, sp, Math.min(1.5, Math.max(1, rb.width/80))); });
  return n;
}
function av1CineArrivalIdx(events, m){ return (events || []).findIndex(e=> av1CinePlan(m, av1CineOf(e))); }
function matchLogKind(o){ return MATCH_LOG_PVP_MODES.has(o && o.mode) ? 'pvp' : 'pve'; }
function openMatchDeckView(pid){
  const m = matchState; if(!m) return;
  const pl = m.players[pid], defs = getCardDefs(); if(!pl) return;
  const real = id=> defs[id] && !defs[id].token;
  const tally = list=>{ const t = {}; list.forEach(id=>{ if(real(id)) t[id] = (t[id]||0) + 1; }); return t; };
  const left = tally(pl.deck || []);
  const outIds = [].concat((pl.hand||[]).map(c=> c.defId), (allCardsOnBoard(pl)||[]).filter(c=> !c.isLeader && !c.leader).map(c=> c.defId), (pl.graveyard||[]).map(g=> g.defId), (pl.exile||[]).map(g=> g.defId))
    .filter(id=> id && id !== m.leaderDefId);
  const out = tally(outIds);
  const order = ids=> ids.sort((a,b)=> (defs[a].cost||0)-(defs[b].cost||0) || (defs[a].name||'').localeCompare(defs[b].name||''));
  const nLeft = (pl.deck||[]).length;
  const tile = (id, n, gone)=> `<div class="mdv-card ${gone?'is-gone':''}">${cardTileHTML(defs[id], {inPlay:true, size:'full'  })}${n>1?`<span class="ro-x">×${n}</span>`:''}</div>`;
  let overlay = document.getElementById('matchDeckOverlay');
  if(!overlay){ overlay = document.createElement('div'); overlay.id = 'matchDeckOverlay'; overlay.className = 'modal-overlay'; document.body.appendChild(overlay); }
  overlay.innerHTML = `<div class="modal ro-deck-modal mdv-modal" role="dialog" aria-label="Your deck">
    <div class="modal-head-row"><h2>🃏 Your deck</h2><button class="modal-close-btn" id="mdvClose" aria-label="Close">✕</button></div>
    <p class="panel-sub"><b>${nLeft}</b> card${nLeft===1?'':'s'} left, in no particular order. Cards you've already drawn are greyed out.</p>
    <div class="pool-grid ro-deck-grid">${order(Object.keys(left)).map(id=> tile(id, left[id], false)).join('')}${order(Object.keys(out)).map(id=> tile(id, out[id], true)).join('')}</div>
  </div>`;
  overlay.hidden = false;
  const close = ()=>{ overlay.hidden = true; overlay.innerHTML = ''; document.removeEventListener('keydown', onKey, true); };
  const onKey = e=>{ if(e.key==='Escape'){ e.stopImmediatePropagation(); close(); } };
  document.addEventListener('keydown', onKey, true);
  overlay.querySelector('#mdvClose').onclick = close;
  overlay.onclick = e=>{ if(e.target===overlay) close(); };
}
function openRecentOpponentDeck(i){
  const o = loadRecentOpponents()[i]; if(!o) return;
  const defs = getCardDefs();
  let overlay = document.getElementById('roDeckOverlay');
  if(!overlay){ overlay = document.createElement('div'); overlay.id = 'roDeckOverlay'; overlay.className = 'modal-overlay'; document.body.appendChild(overlay); }
  const ids = Object.keys(o.deck).filter(id=> defs[id]).sort((a,b)=> (defs[a].cost||0)-(defs[b].cost||0) || defs[a].name.localeCompare(defs[b].name));
  overlay.innerHTML = `<div class="modal ro-deck-modal" role="dialog" aria-label="Opponent deck">
    <div class="modal-head-row"><h2>${escapeHtml(o.name||'Opponent')}</h2><button class="modal-close-btn" id="roClose" aria-label="Close">✕</button></div>
    <p class="panel-sub">${RECENT_OPP_MODE_LABEL[o.mode]||o.mode} · ${o.result==='win'?'you won':o.result==='loss'?'you lost':'draw'} · ${deckTotal(o.deck)} cards</p>
    <div class="pool-grid ro-deck-grid">${ids.map(id=> `<div class="ro-deck-card">${cardTileHTML(defs[id], {inPlay:true, size:'full'})}<span class="ro-x">×${o.deck[id]}</span></div>`).join('')}</div>
  </div>`;
  overlay.hidden = false;
  const close = ()=>{ overlay.hidden = true; overlay.innerHTML = ''; };
  overlay.querySelector('#roClose').onclick = close;
  overlay.onclick = e=>{ if(e.target===overlay) close(); };
}
function renderSim(){
  const root = document.getElementById('view-sim');
  root.innerHTML = recentOpponentsPanelHTML() + `
    <div class="panel"><h2>Run the simulation</h2>
      <p class="panel-sub" id="simDeckSummary">Deck A: ${deckTotal(simDecks.A)} cards vs Deck B: ${deckTotal(simDecks.B)} cards</p>
      <div class="run-row">
        <label>Games: <input type="number" id="nInput" value="10000" min="1" max="2000000"></label>
        <button class="btn small" data-preset="1000" aria-label="1,000 games">1k</button>
        <button class="btn small" data-preset="10000" aria-label="10,000 games">10k</button>
        <button class="btn small" data-preset="100000" aria-label="100,000 games">100k</button>
        <button class="btn primary" id="runBtn">▶ Run</button>
      </div>
      <p class="run-error" id="simRunError" hidden></p>
      <progress id="runProgress" value="0" max="1" hidden></progress>
      <div id="resultsPanel" hidden>
        <div class="win-bar" id="winBar"></div>
        <p id="resultsSummary" style="font-size:13px; color:var(--ink-muted);"></p>
        <p class="hint-text">Win% Played / Influence are colored by how extreme they are — near-50% (or near-0 Influence) is normal; the further toward either 0% or 100% a card's number gets, the stronger the color, and a genuine outlier (≥90% or ≤10% Win% Played) goes rainbow. Click a column header to sort.</p>
        <div class="table-wrap"><table class="results" id="resultsTable"></table></div>
      </div>
    </div>
    <div class="panel"><h2>🥊 Solo Power Test</h2>
      <p class="panel-sub">Tests every card on a typical 3v3 board. <b>Effective Score</b> = combat impact (damage dealt + damage soaked, plus lethality/bramble-pressure/lumber bonuses) ÷ lumber cost — higher is better value.</p>
      <div class="run-row">
        <label>Rounds/trial: <input type="number" id="ptRounds" value="10" min="5" max="50" class="w-56"></label>
        <label>Trials/card: <input type="number" id="ptTrials" value="15" min="1" max="200" class="w-56"></label>
        <button class="btn primary" id="ptRunBtn">🥊 Run Power Test (all cards)</button>
      </div>
      <progress id="ptProgress" value="0" max="1" hidden></progress>
      <div id="ptResultsPanel" hidden>
        <div class="run-row" style="margin-top:4px;">
          <label>Type filter: <select id="ptFilterType"><option value="">All types</option>${cardTypeNames().map(a=>`<option value="${a}">${ARCHETYPE_ICON[a]||'🌰'} ${a}</option>`).join('')}</select></label>
          <label>Availability: <select id="ptFilterLock"><option value="">All cards</option><option value="locked">Locked only</option><option value="unlocked">Unlocked only</option></select></label>
        </div>
        <p class="hint-text">Effective Score color scale: pink below 25, green at 25, trending red toward 100, trending black toward 999. Click a column header to sort.</p>
        <div class="table-wrap"><table class="results" id="ptResultsTable"></table></div>
      </div>
    </div>
    <div class="panel"><h2>Deck builders</h2>
      <!-- 2026-09-16 follow-up: "Run Myriad Simulation" relabeled to "Set Myriad Deck" (all
           it actually does is POPULATE both decks with one of every draftable card — running
           the simulation itself is still the ▶ Run button above) and moved down here to sit
           with the deck editor, alongside each deck's own Reset button, since both are
           deck-CONTENT actions rather than simulation-RUN actions. -->
      <div class="run-row" style="margin-bottom:10px;">
        <button class="btn primary" id="myriadBtn">🌌 Set Myriad Deck</button>
        <!-- Item #1 (2026-09-18): "Set Myriad Deck should have a toggle 'unlocked' only or
             'all'" — a plain two-option select next to the button; getMyriadIds() reads
             myriadIncludeLocked, so re-clicking "Set Myriad Deck" after flipping this re-fills
             both decks against the new roster (it doesn't auto-refill on its own — same
             one-shot-action convention the button itself already has). -->
        <label style="font-size:12px;">Roster: <select id="myriadLockFilter">
          <option value="unlocked"${myriadIncludeLocked?'':' selected'}>Unlocked only</option>
          <option value="all"${myriadIncludeLocked?' selected':''}>All cards</option>
        </select></label>
        <span class="hint-text">Fills BOTH decks below with one copy of every ${myriadIncludeLocked?'':'unlocked '}draftable card, for a full-roster simulation run.</span>
      </div>
      <div class="deck-cols">
        ${simDeckColHTML('A','Deck A')}
        ${simDeckColHTML('B','Deck B')}
      </div>
    </div>`;
  document.getElementById('myriadBtn').addEventListener('click', ()=>{ applyMyriad(); updateSimDeckSummary(); });
  const myriadLockFilter = document.getElementById('myriadLockFilter');
  if(myriadLockFilter) myriadLockFilter.addEventListener('change', (e)=>{
    const wasMyriadActive = simMyriadActive();
    myriadIncludeLocked = e.target.value==='all';
    if(wasMyriadActive){ applyMyriad(); updateSimDeckSummary(); } else { renderSim(); }
  });
  document.querySelectorAll('[data-reset-deck]').forEach(b=> b.addEventListener('click', ()=>{
    const side = b.getAttribute('data-reset-deck');
    simDecks[side] = {};
    renderSimPools();
  }));
  document.querySelectorAll('[data-pvp-test-deck]').forEach(sel=> sel.addEventListener('change', ()=>{ const d = sel.value === '' ? null : PVP_TEST_DECKS[+sel.value]; if(!d) return; simDecks[sel.dataset.pvpTestDeck] = Object.assign({}, d.cards); renderSimPools(); updateSimDeckSummary(); }));
  document.querySelectorAll('[data-preset]').forEach(b=> b.addEventListener('click', ()=>{ document.getElementById('nInput').value = b.getAttribute('data-preset'); }));
  document.getElementById('runBtn').addEventListener('click', runSimulation);
  wireRecentOpponents();
  document.getElementById('ptRunBtn').addEventListener('click', runPowerTest);
  const ptFilterType = document.getElementById('ptFilterType'), ptFilterLock = document.getElementById('ptFilterLock');
  if(ptFilterType) ptFilterType.addEventListener('change', renderPowerResults);
  if(ptFilterLock) ptFilterLock.addEventListener('change', renderPowerResults);
  if(powerResults) renderPowerResults();
  renderSimPools();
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
function powerRowsHTML(rows){
  return rows.map(r=>`<tr>
    <td>${r.icon} ${r.name}</td>
    <td>${r.archetypes.map(a=>ARCHETYPE_ICON[a]||'').join(' ')} ${r.archetypes.join(' / ')}</td>
    <td>${r.locked?'🔒 Locked':'🔓 Unlocked'}</td>
    <td style="background:${effectiveScoreColor(r.score)}; color:#fff; font-weight:700; text-align:center; border-radius:6px;">${r.score.toFixed(1)}</td>
    <td>${r.cost}</td>
    <td>${r.lumberGen.toFixed(1)}</td>
    <td>${r.dmgDone.toFixed(1)}</td>
    <td>${r.dmgTaken.toFixed(1)}</td>
    <td>${r.lethalityPct.toFixed(1)}%</td>
    <td>${r.castleDmgT5.toFixed(1)}</td>
  </tr>`).join('');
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
function simDeckColHTML(side, label){
  return `<div class="deck-col">
    <h3 style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">${label} <span style="font-weight:400; font-size:12px; color:var(--ink-muted);" id="count${side}">${deckTotal(simDecks[side])} cards</span>
      <button class="btn small ghost" data-reset-deck="${side}" title="Clear this deck back to empty" style="margin-left:auto;">↺ Reset</button>
    </h3>
    ${PVP_TEST_DECKS.length ? `<select data-pvp-test-deck="${side}" aria-label="PvP test deck" style="width:100%; margin-bottom:8px;"><option value="">PvP test deck…</option>${PVP_TEST_DECKS.map((d, i)=> `<option value="${i}">${escapeHtml(d.id + ' · ' + d.name)}</option>`).join('')}</select>` : ''  }
    <div class="deck-list-mini" id="deckList${side}"></div>
    <input data-text-filter autocomplete="off" type="text" placeholder="Filter pool…" id="poolFilter${side}" style="width:100%; margin-bottom:8px; padding:6px 8px; border:1px solid var(--surface-border); border-radius:8px;">
    <div class="pool-grid" id="pool${side}"></div>
  </div>`;
}
function simMyriadActive(){
  const ids = getMyriadIds();
  if(!ids.length) return false;
  return ['A','B'].every(side=> ids.every(id=> simDecks[side][id]===1) && Object.keys(simDecks[side]).length===ids.length);
}
function updateSimDeckSummary(){
  const el = document.getElementById('simDeckSummary');
  if(el) el.textContent = `Deck A: ${deckTotal(simDecks.A)} cards vs Deck B: ${deckTotal(simDecks.B)} cards`;
}
function showSimRunError(msg){
  const el = document.getElementById('simRunError'); if(!el) return;
  el.textContent = msg; el.hidden = false;
  shakeEl(el);
}
function statColorClassForWinPct(frac){
  const pct = frac*100;
  if(pct>=90 || pct<=10) return 'stat-rainbow';
  if(pct>=75) return 'stat-great';
  if(pct>=60) return 'stat-good';
  if(pct>=52) return 'stat-mild-good';
  if(pct>=48) return 'stat-normal';
  if(pct>=40) return 'stat-mild-bad';
  if(pct>=25) return 'stat-bad';
  return 'stat-terrible';
}
function statColorClassForInfluence(frac){
  const pp = frac*100;
  const a = Math.abs(pp);
  if(a>=20) return 'stat-rainbow';
  if(pp>=10) return 'stat-great';
  if(pp>=5) return 'stat-good';
  if(pp>=1.5) return 'stat-mild-good';
  if(pp>=-1.5) return 'stat-normal';
  if(pp>=-5) return 'stat-mild-bad';
  if(pp>=-10) return 'stat-bad';
  return 'stat-terrible';
}
function renderSimResults(){
  const {wins, n, aggregate, cardDefs} = simResults;
  const pctA = (100*wins[1]/n).toFixed(1), pctB = (100*wins[2]/n).toFixed(1), pctD = (100*wins[0]/n).toFixed(1);
  document.getElementById('resultsPanel').hidden = false;
  document.getElementById('winBar').innerHTML = `
    <div style="width:${pctA}%; background:var(--p1);">Deck A ${pctA}%</div>
    <div style="width:${pctB}%; background:var(--p2);">Deck B ${pctB}%</div>
    ${wins[0]?`<div style="width:${pctD}%; background:var(--grave);">Draw ${pctD}%</div>`:''}`;
  document.getElementById('resultsSummary').textContent = `${n.toLocaleString()} games simulated.`;
  const rows = Object.values(aggregate).map(s=>{
    const overallWinPct = s.side==='A' ? wins[1]/n : wins[2]/n;
    const winWhenPlayed = s.gamesWithPlay ? s.gamesWonWithPlay/s.gamesWithPlay : 0;
    const influence = s.gamesWithPlay ? (winWhenPlayed-overallWinPct) : 0;
    return Object.assign({}, s, {winWhenPlayed, influence, name: (cardDefs[s.defId]||{}).name || s.defId, icon:(cardDefs[s.defId]||{}).icon||''});
  }).sort((a,b)=> b.influence-a.influence);
  const cols = [['name','Card'],['side','Side'],['drawn','Drawn'],['played','Played'],['dealt','Dealt'],['taken','Taken'],['faceDamage','Face Dmg'],['kills','Kills'],['deaths','Deaths'],['lumberGenerated','Lumber'],['graceGenerated','Grace'],['exiled','Exiled'],['winWhenPlayed','Win% Played'],['influence','Influence']];
  const table = document.getElementById('resultsTable');
  table.innerHTML = `<thead><tr>${cols.map(([k,l])=>`<th data-sort="${k}">${l}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(simResultsRowHTML).join('')}</tbody>`;
  table.querySelectorAll('th').forEach(th=> th.addEventListener('click', ()=>{
    const key = th.getAttribute('data-sort');
    rows.sort((a,b)=> typeof a[key]==='string' ? String(a[key]).localeCompare(String(b[key])) : (b[key]-a[key]));
    document.getElementById('resultsTable').querySelector('tbody').innerHTML = rows.map(simResultsRowHTML).join('');
  }));
}
function forgeUid(id){ if(!id || forgeCopyPick.id !== id || !forgeCopyPick.uid) return null; return (myCardCopies[id]||[]).some(c=> c && c.uid === forgeCopyPick.uid) ? forgeCopyPick.uid : null; }
function forgeCopyDef(id, sel){ if(!sel || !copyModelOn() || !(myCardCopies[id]||[]).length) return sel; const uid = forgeUid(id), L = forgeCopyLevel(id, uid); let gem; try{ gem = socketGemOfCopy(id, copyByUid(id, uid)); }catch(e){ gem = undefined; } const d = copyDefAt(id, L, gem); return d ? Object.assign({}, d, {id}) : sel; }
function forgeCopyPickerHTML(id){
  if(!copyModelOn()) return ''; const a = myCardCopies[id] || []; if(a.length < 2) return '';
  const groups = forgeCopyGroups(id), cur = forgeAnvilCopyUid(id), g = groups.find(x=> x.uids.includes(cur)) || groups[0];
  if(forgeMode !== 'refine' && forgeMode !== 'upgrade' && forgeMode !== 'enchant') return `<div class="forge-copy-picker ux-fcp" role="group" aria-label="${escapeAttr(TX('ui.nf-copies-title'))}">
    <span class="ux-fcp-k"><b>${escapeHtml(TX('ui.nf-copies-title'))}</b> <b class="ux-fcp-n">×${a.length}</b></span>
    <span class="ux-fcp-cur"><b>${escapeHtml(TX('ui.fg-copies-all-level', {n: g ? g.level : forgeCopyLevel(id, null)}))}</b> <small>${escapeHtml(forgeCopyBreakdown(id))}</small></span>
    <button type="button" class="btn small ux-fcp-open" data-forge-copy-sheet="${escapeAttr(id)}" aria-haspopup="dialog">🃏 ${escapeHtml(TX('ui.ux-copy-change'))}</button></div>`;
  return `<div class="forge-copy-picker ux-fcp" role="group" aria-label="${escapeAttr(TX('ui.nf-copies-title'))}">
    <span class="ux-fcp-k"><b>${escapeHtml(TX('ui.nf-copies-title'))}</b> <b class="ux-fcp-n">×${a.length}</b></span>
    ${g ? `<span class="ux-fcp-cur"><small>${escapeHtml(TX('ui.ux-copy-on-anvil'))}</small> <b>${escapeHtml(TX('ui.nf-copy-level', {n: g.level}))}</b> <small>${escapeHtml(g.label)}</small></span>` : ''}
    <button type="button" class="btn small ux-fcp-open" data-forge-copy-sheet="${escapeAttr(id)}" aria-haspopup="dialog">🃏 ${escapeHtml(TX('ui.ux-copy-change'))}</button></div>`;
}
function forgeCopyBreakdown(id){
  const m = new Map(); ((typeof myCardCopies !== 'undefined' && myCardCopies[id]) || []).forEach(c=>{ const t = forgeCopyTreatment(c); m.set(t, (m.get(t) || 0) + 1); });
  return [...m.entries()].sort((x, y)=> y[1] - x[1]).map(([t, n])=> t + ' ×' + n).join(', ');
}
function wireForgeCountBadges(root){
  if(!root) return;
  root.querySelectorAll('[data-ux-count]').forEach(b=>{ if(b._ux) return; b._ux = 1; let t = null;
    const show = ()=>{ try{ showSpeechBubble(b, b.getAttribute('aria-label'), 'ux-count-bubble', {hold: 2.4}); }catch(e){} };
    b.addEventListener('pointerdown', e=>{ if(e.pointerType === 'mouse') return; clearTimeout(t); t = setTimeout(()=>{ t = null; b._lp = Date.now(); show(); }, 420); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(k=> b.addEventListener(k, ()=>{ clearTimeout(t); t = null; }));
    b.addEventListener('contextmenu', e=> e.preventDefault());
    b.addEventListener('click', e=>{ e.stopPropagation(); if(Date.now() - (b._lp || 0) < 600) return; show(); });
    b.addEventListener('keydown', e=>{ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); show(); } });
  });
}
function openForgeCopySheet(id){
  const defs = getCardDefs(), d = defs[id], a = myCardCopies[id] || []; if(!d || a.length < 2) return;
  const groups = forgeCopyGroups(id); if(!groups.length) return;
  document.querySelectorAll('.ux-fcs-ov').forEach(x=> x.remove());
  const cur = forgeAnvilCopyUid(id);
  let inDeck = 0; try{ inDeck = Math.max(0, ((myDecks||[]).find(x=> x.id === mainDeckId) || getActiveDeck() || {counts: myDeckCounts}).counts[id] | 0); }catch(e){ inDeck = (myDeckCounts||{})[id] | 0; }
  const deckUids = new Set(copyOrder(id).slice(0, inDeck).map(i=> a[i] && a[i].uid));
  const tile = g=>{ let td = null; try{ td = copyDefAt(id, g.level, socketGemOfCopy(id, g.copy)); }catch(e){ td = null; }
    const show = Object.assign({}, td || d, {id}), cls = [copyFinishClass(d, g.copy), g.copy.shiny ? 'is-shiny' : ''].filter(Boolean).join(' '), on = g.uids.includes(cur);
    return `<button type="button" class="ux-fcs-g ${on ? 'on' : ''}" data-fcs="${escapeAttr(g.key)}" aria-pressed="${on}">
      <span class="ux-fcs-tile">${cardTileHTML(show, {inPlay:true, extraClass: cls})}</span>
      <span class="ux-fcs-lbl"><b>${escapeHtml(TX('ui.nf-copy-level', {n: g.level}))}</b><small>${escapeHtml(g.label)}</small></span>
      ${g.uids.length > 1 ? `<b class="ux-fcs-n">×${g.uids.length}</b>` : ''}${g.uids.some(u=> deckUids.has(u)) ? `<em class="ux-fcs-deck" title="${escapeAttr(TX('ui.nf-copy-deck'))}">⭐</em>` : ''}</button>`; };
  const ov = document.createElement('div'); ov.className = 'modal-overlay bw-centre-dialog ux-fcs-ov';
  ov.innerHTML = `<div class="modal ux-fcs" role="dialog" aria-modal="true" aria-labelledby="uxFcsTitle">
    <div class="modal-head-row"><h2 id="uxFcsTitle">${escapeHtml(d.name)} <small class="ux-fcs-total">×${a.length}</small></h2><button type="button" class="modal-close-btn" data-x aria-label="${escapeAttr(TX('ui.ux-close'))}">✕</button></div>
    <p class="panel-sub ux-fcs-sub"><b>${escapeHtml(TX('ui.nf-copies-title'))}</b> · ${escapeHtml(TX('ui.fg-copies-help'))}</p>
    <div class="ux-fcs-grid">${groups.map(tile).join('')}</div></div>`;
  document.body.appendChild(ov);
  try{ decorateHolo(ov); }catch(e){}
  let closed = false;
  const close = ()=>{ if(closed) return; closed = true; document.removeEventListener('keydown', onKey, true); if(!reducedMotion()){ ov.classList.add('is-out'); setTimeout(()=> ov.remove(), 240); } else ov.remove(); };
  const onKey = e=>{ if(e.key === 'Escape'){ e.stopPropagation(); close(); } };
  document.addEventListener('keydown', onKey, true);
  ov.querySelectorAll('[data-x]').forEach(b=> b.onclick = close);
  ov.onclick = e=>{ if(e.target === ov) close(); };
  ov.querySelectorAll('[data-fcs]').forEach(b=> b.onclick = ()=>{ const g = groups.find(x=> x.key === b.dataset.fcs); if(!g || forgeBusy) return;
    forgeCopyPick = {id, uid: g.uids.includes(cur) ? cur : g.pick}; forgeMeltArmed = null; try{ SoundKit.gadget && SoundKit.gadget(); }catch(e){}
    close(); renderForge(); });
  setTimeout(()=>{ const f = ov.querySelector('.ux-fcs-g.on') || ov.querySelector('.ux-fcs-g'); if(f) try{ f.focus({preventScroll:false}); f.scrollIntoView({block:'nearest'}); }catch(e){} }, 30);
}
function forgeSortCmp(defs, rIdx){ const nm = (a, b)=> defs[a].name.localeCompare(defs[b].name);
  return (a, b)=>{ const A = defs[a], B = defs[b];
    switch(forgeSort){
      case 'level': return getCardLevel(b) - getCardLevel(a) || nm(a, b);
      case 'rarity': return rIdx(b) - rIdx(a) || nm(a, b);
      case 'cost': return (A.cost||0) - (B.cost||0) || nm(a, b);
      case 'wait': return (A.wait||0) - (B.wait||0) || (A.cost||0) - (B.cost||0) || nm(a, b);
      case 'attack': return (B.attack||0) - (A.attack||0) || nm(a, b);
      case 'health': return (B.health||0) - (A.health||0) || nm(a, b);
      default: return nm(a, b);
    } }; }
function forgeStatsAt(id, level){
  const b = forgeBaseDef(id) || {}; const st = statsAtLevel(b, level);
  return {attack: b.attack!=null ? st.attack : null, health: b.health!=null ? st.health : null};
}
function dressForgePlace(root){
  root.classList.add('forge-scene');
  root.dataset.sign = '⚒️ ' + (window.i18 ? i18('The Forge') : 'The Forge');
  if(!root.querySelector(':scope > .forge-sparks')) root.insertAdjacentHTML('afterbegin', '<div class="forge-sparks" aria-hidden="true">' + Array.from({length:12}, (_, k)=> `<i style="left:${(k*37)%92 + 4}%; animation-delay:${(k*0.53)%4}s; animation-duration:${3 + (k*0.71)%2.5}s"></i>`).join('') + '</div>');
  try{ Ambience.play('forge'); }catch(e){}
  scheduleForgeFlareUp();
  if(!forgeEnteredAt){
    forgeEnteredAt = Date.now();
    if(!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) placeOverlay('forge-flare', '', 900);
  }
}
function scheduleForgeFlareUp(){
  if(forgeFlareTimer) return;
  forgeFlareTimer = setTimeout(()=>{ forgeFlareTimer = null; if(forgeOnScreen()){ forgeFlareUp(); scheduleForgeFlareUp(); } }, 45000 + Math.random()*30000);
}
function forgeMateriaBenchHTML(){
  const n = MATERIA_KINDS.map(k=> fgTagHTML(k.icon, materiaStore()[k.id]||0, 'common', k.name)).join('');
  const heroLine = myHero ? ` and +${MATERIA_HERO_XP} XP for ${escapeHtml(myHero.name)}` : '';
  return `<div class="forge-materia-bench"><span class="fmb-icon">💎</span><div class="fmb-text"><b>Materia bench</b><small>${MATERIA_DUST_COST} ✨ → one random crystal${heroLine}</small><span class="fg-tags">${n}</span></div><button type="button" class="btn primary small" data-fmb="craft" ${(myCurrencies.dust||0) < MATERIA_DUST_COST ? 'disabled' : ''}>💎 Craft · ${MATERIA_DUST_COST} ✨</button></div>`;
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
function claimScaleTrailFinale(){
  if(!scaleTrailClaimable()) return null;
  const r = SCALE_TRAIL_FINALE_REWARD || {}, out = {card:null, currencies:{}};
  if(r.card){ const before = copiesOwned(r.card); unlockCardForPlayer(r.card, 'scaleTrail');
    if(copiesOwned(r.card) <= before){ try{ console.warn('Scale Trail: could not give ' + r.card + ' (is it obtainable?)'); }catch(e){} return null; }
    out.card = r.card; }
  setDialogueFlag(SCALE_TRAIL_DONE_FLAG, Date.now());
  steamUnlock('SCALE_TRAIL_COMPLETE');
  Object.keys(r).forEach(k=>{ if(k !== 'card' && (r[k]|0) > 0 && typeof CURRENCY_META !== 'undefined' && CURRENCY_META[k]){ grantCurrency(k, r[k]|0); out.currencies[k] = r[k]|0; } });
  try{ refreshQuestBadge(); }catch(e){}
  return out;
}
function scaleTrailEggFx(el){
  const F = (typeof window !== 'undefined' && window.FX) ? window.FX.F : null, g = typeof gsap !== 'undefined' ? gsap : null;
  if(!F || !g || !el || !F.layer || !F.pt || reducedMotion() || fxLevel() === 'none') return Promise.resolve();
  const c = F.pt(el), h = F.layer('fxf-degg', ''), s = {a:0, r:120}, n = DRAGON_SCALE_NODES.length; h.style.zIndex = 10070;
  const sc = Array.from({length:n}, ()=>{ const e = document.createElement('i'); e.className = 'fxf-scale'; h.appendChild(e); return e; });
  return new Promise(res=> g.timeline({onComplete:()=>{ h.remove(); res(); }})
    .to(s, {a:Math.PI*3, r:6, duration:1.3, ease:'power2.in', onUpdate:()=> sc.forEach((e, i)=>{ const a = s.a + i/n*Math.PI*2; g.set(e, {x:c.x - 17 + Math.cos(a)*s.r, y:c.y - 21 + Math.sin(a)*s.r, scale:.6}); })})
    .add(()=>{ try{ if(F.vignette) F.vignette('rgba(160,20,0,.6)', {peak:.7}); if(F.ring) F.ring(c.x, c.y, {color:'#ff3b1a', size:160}); if(F.burst) F.burst(c.x, c.y, {n:16, colors:['#ff6a2a', '#ffcf6a'], dist:[40, 110], glow:true, size:5}); }catch(e){} }, 1.3)
    .to(sc, {opacity:0, duration:.1}, 1.3));
}
function spendableCount(id){ return spendableCopyIdx(id).length; }
function spendCopies(id, n){
  const take = spendableCopyIdx(id).slice(0, n); if(take.length < n) return false;
  myCardCopies[id] = (myCardCopies[id]||[]).filter((c, i)=> !take.includes(i)); saveCardCopies(); return true;
}
function smithRecipeVisible(r){
  if(adminModeEnabled) return true;
  if(!Object.keys(r.needs).every(id=> myUnlockedCardIds.has(id) || ownedCount(id) > 0)) return false;
  return !craftNeedsHeld(r.out);
}
function recipeReady(r){ return canCraftCard(r.out) && Object.entries(r.needs).every(([id, n])=> spendableCount(id) >= n) && canAffordCost(r.cost); }
function fuseCandidates(){
  const defs = getCardDefs();
  return Object.keys(myCardCopies).filter(id=> defs[id] && ownedCount(id) > FUSE_COPIES && spendableCount(id) >= FUSE_COPIES   && cardSourceOf(defs[id]).kind !== 'base' && !isFactionPoolDef(defs[id])   && defs[id].cardType !== 'materia' && fuseTargetRarity(defs[id].rarity))
    .sort((a,b)=> ownedCount(b) - ownedCount(a));
}
function fuseTargetRarity(r){ const i = FUSE_LADDER.indexOf(r || 'common'); return i >= 0 && i < FUSE_LADDER.length - 1 ? FUSE_LADDER[i + 1] : null; }
function blacksmithHTML(){
  const vis = visibleSmithIdx(); if(vis.length && !vis.includes(smithSel)) smithSel = vis[0];
  const defs = getCardDefs(), r = SMITH_RECIPES[Math.min(smithSel, SMITH_RECIPES.length - 1)], out = vis.length ? defs[r.out] : null;
  const mat = ['iron-shard','river-pearl','tempering-stone','ember-core','dragon-scale'].map(id=> defs[id] ? fgTagHTML(defs[id].icon, ownedCount(id), defs[id].rarity, defs[id].name, '', true) : '').join('');
  const lack = x=> Object.entries(x.needs).map(([id, n])=> ({id, n: n - spendableCount(id)})).filter(q=> q.n > 0);
  const list = vis.length ? vis.filter(i=> defs[SMITH_RECIPES[i].out]).sort((a, b)=> recipeReady(SMITH_RECIPES[b]) - recipeReady(SMITH_RECIPES[a]) || lack(SMITH_RECIPES[a]).length - lack(SMITH_RECIPES[b]).length).map(i=>{ const x = SMITH_RECIPES[i], d = defs[x.out], ok = recipeReady(x), has = ownedCount(x.out);
    return `<button type="button" class="sm-recipe ${i===smithSel ? 'on' : ''} ${ok ? 'is-ready' : ''}" data-smith="${i}" aria-pressed="${i===smithSel}" style="--band:${rarityDef(d.rarity||'common').color}" title="${escapeAttr(rarityDef(d.rarity||'common').label)}"><span class="sm-ico">${d.icon}</span><span><b>${escapeHtml(d.name)}</b><small>${lack(x).map(q=> `${(defs[q.id]||{}).icon || '❔'} −${q.n}`).join(' ')}${has ? ` ×${has}` : ''}</small></span>${ok ? '<i class="sm-dot" title="You can craft this">●</i>' : ''}</button>`; }).join('') : '<p class="panel-sub">No recipes yet. Collect Materia and cards on the road, and recipes that use them appear here.</p>';
  const needs = out ? Object.entries(r.needs).map(([id, n])=>{ const d = defs[id] || {name:id, icon:'❔'}; const have = spendableCount(id);
    return fgTagHTML(d.icon||'', `${Math.min(have, n)}/${n}`, d.rarity, d.name, ` sm-need ${have >= n ? 'ok' : 'short'}" data-defid="${escapeAttr(id)}`, true); }).join('') : '';
  const fz = fuseCandidates();
  return `<section class="smithy" aria-label="Blacksmith">
    <div class="sm-mats fg-tags" aria-label="Your Materia">${mat}<small class="sm-mats-hint">Materia comes from Elite and Boss first clears, the odd repeat win, and high ranks.</small></div>
    <div class="sm-layout">
      <div class="sm-list" role="listbox" aria-label="Recipes">${list}</div>
      <div class="sm-anvil" id="smithAnvil">
        <div class="sm-stage"><div class="sm-sparks" aria-hidden="true"></div>${out ? `<div class="sm-card" id="smithCard">${cardTileHTML(out, {size:'full', extraClass:'forge-preview', inPlay:true})}</div>` : ''}</div>
        <h3 class="forge-name">${out ? escapeHtml(out.name) : ''}</h3>
        <div class="sm-needs">${needs}</div>
        ${out ? `<button type="button" class="btn primary forge-act" id="smithCraftBtn" ${recipeReady(r) ? '' : 'aria-disabled="true"'}${craftNeedsHeld(r.out) ? ` data-needs-held="1" title="${escapeAttr(CRAFT_NEEDS_HELD_TIP)}"` : ''}>⚒️ Craft ${out ? escapeHtml(out.name) : ''}${btnCostHTML(r.cost)}</button>` : ''}
        ${out && craftNeedsHeld(r.out) ? `<p class="forge-note forge-gate">🔒 ${escapeHtml(CRAFT_NEEDS_HELD_TIP)}</p>` : ''}
      </div>
    </div>
    <div class="sm-fuse"><h3>🔥 Fuse</h3><p class="panel-sub">Melt ${FUSE_COPIES} spare copies of a card into one random card a rarity higher (up to Epic). You always keep at least one copy.</p>
      <div class="sm-fuse-list">${fz.length ? fz.slice(0, 18).map(id=> `<button type="button" class="sm-fuse-btn" data-fuse="${escapeAttr(id)}" title="Fuse ${FUSE_COPIES} into a random ${escapeAttr(rarityDef(fuseTargetRarity(defs[id].rarity)).label)}">${defs[id].icon||''} ${escapeHtml(defs[id].name)} <small>×${ownedCount(id)} → ${escapeHtml(rarityDef(fuseTargetRarity(defs[id].rarity)).label)}</small></button>`).join('') : '<small class="panel-sub">Nothing to fuse yet: you need more than 3 copies of a card from a map or a pack.</small>'}</div></div>
  </section>`;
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
function dropRankOk(node, mapId, id, opts){
  if(!opts || opts.rank === undefined) return true;
  const need = cardRewardRankFor(mapId, node, id); return !need || rankAtLeast(opts.rank, need);
}
function skirmishDropApplies(node, mapId){
  if(!node || node.tower || node.virtual || baseKind(node.kind || 'skirmish') !== 'skirmish') return false;
  if(nodeRewardCardIds(mapId, node.key).length) return false;
  if(cardRewardTokens(node).length) return false;
  if(nodeFirstClearPacks(mapId, node).length) return false;
  return true;
}
function skirmishDropRarityRoll(mapNo, rng){
  rng = rng || Math.random;
  const row = SKIRMISH_DROP_RARITY.find(([from])=> (mapNo || 0) >= from)[1], ladder = RARITY_DEFS.filter(r=> !r.as && r.key !== 'starter').map(r=> r.key);
  let base = row[0][0], r = rng(); for(const [k, p] of row){ if(r < p){ base = k; break; } r -= p; }
  const i0 = ladder.indexOf(base), s = rng(); let i = i0;
  if(s < SKIRMISH_DROP_SHIFT) i = Math.max(0, i0 - 1); else if(s < 2 * SKIRMISH_DROP_SHIFT){ i = i0 + 1; if(rng() < SKIRMISH_DROP_SHIFT) i++; }
  return {base, rar: ladder[Math.min(i, ladder.length - 1)]};
}
function fightDropEnergy(kind){
  kind = kind || 'skirmish'; if(kind === 'tutorial') return 0;
  return ENERGY_COST[kind] != null ? ENERGY_COST[kind] : ENERGY_COST[baseKind(kind)] != null ? ENERGY_COST[baseKind(kind)] : ENERGY_COST.skirmish;
}
function dropShieldBonus(kind){ kind = kind || 'skirmish'; const b = DROP_SHIELD_BONUS[kind] != null ? DROP_SHIELD_BONUS[kind] : DROP_SHIELD_BONUS[baseKind(kind)]; return b || 0; }
function fightCardDropChance(kind){ const e = fightDropEnergy(kind); if(!e) return 0; return Math.round((DROP_PER_ENERGY_RW3 * e + dropShieldBonus(kind)) * 10000) / 10000; }
function isTicketedDungeonFight(mapId){ try{ return isDailyDungeonMap(CONQUEST_MAPS.find(m=> m.id === mapId)); }catch(e){ return false; } }
function skirmishOwnDropIds(node, mapId){
  if(!node || node.tower || node.virtual || baseKind(node.kind || 'skirmish') !== 'skirmish') return [];
  try{ const defs = getCardDefs(); return nodeFirstClearCardIds(mapId, node.key).filter(id=> typeof rw3IsReward !== 'function' || !rw3IsReward(defs[id]) || copiesOwned(id) < rw3Want(defs[id])); }catch(e){ return []; }
}
function nodeCardDropChance(mapId, node, o){
  if(!node || node.kind === 'tutorial') return 0;
  const kind = node.kind || 'skirmish';
  if(isTicketedDungeonFight(mapId)) return ticketedDungeonDropChance(kind);
  if(baseKind(kind) === 'skirmish'){
    if(node.tower || node.virtual) return skirmishDropApplies(node, mapId) ? fightCardDropChance(kind) : 0;
    const c = fightCardDropChance(kind);
    return o && o.repeat && skirmishOwnDropIds(node, mapId).length ? Math.min(1, Math.round((SKIRMISH_OWN_REPEAT_DROP + (1 - SKIRMISH_OWN_REPEAT_DROP) * c) * 10000) / 10000) : c;
  }
  return fightCardDropChance(kind);
}
function skirmishOwnDropOdds(mapId, node){
  const ids = skirmishOwnDropIds(node, mapId); if(!ids.length) return null;
  const all = nodeCardDropChance(mapId, node, {repeat:true});
  const own = ids.map(id=> ({id, p: SKIRMISH_OWN_REPEAT_DROP / ids.length}));
  return {all, own, pack: Math.max(0, all - own.reduce((t, x)=> t + x.p, 0))};
}
function res3ForgeTabOpen(k, mapOverride){
  if((typeof adminModeEnabled !== 'undefined' && adminModeEnabled) || (typeof devModeEnabled !== 'undefined' && devModeEnabled)) return true;
  const need = mapOverride != null ? mapOverride : RES3_FORGE_TAB_MAP[k]; if(need == null) return true;
  let reach = 999; try{ reach = playerMapReach(); }catch(e){} return reach >= need;
}
function forgeReadyFor(id){
  if(forgeMode==='smith' || forgeMode==='facility' || forgeMode==='raid') return false;
  if(forgeMode==='fuse'){ const d = getCardDefs()[id]; return !!d && fuseAllCountFor(id, maxCopiesForRarity(d.rarity)) > 0; }
  if(forgeMode==='refine'){ const i = bestCopyIndex(id); if(i < 0) return false; const nx = REFINE_LADDER[copyRefineRank(myCardCopies[id][i]) + 1]; return !!(nx && refineStepOpen(nx) && canAffordCost(nx.cost)); }
  if(forgeMode==='enchant'){ const d = getCardDefs()[id]; if(!d || !cardHasSocket(d)) return false; socketsNormalize(id); const st = materiaStore(), m = myCardSockets[id] || {};
    const cap = socketSlotsOf(d); return (myCardCopies[id]||[]).some(c=> c && c.uid && gemParts(m[c.uid]).length < cap) && socketGemChoices().some(k=> (st[k.id]||0) > 0) && canAffordCost(socketCost(d, 'apply')); }
  const L = getCardLevel(id); return L < 10 ? canAffordLevelUp(L, id) : (limitBreakState(id).ok || (nextPrestigeTier(id) ? canAffordPrestige(id) : false));
}
function raidRecipeOf(raid, id){ const d = getCardDefs()[id] || {}; return RaidM.raidRecipeFor(raid, id, d.rarity || 'common'); }
function raidRecipeReady(raid, id){ const d = getCardDefs()[id]; return !!d && raidCardRevealed(id, d) && !RaidM.raidRecipeShort(myCurrencies, raid.id, raidRecipeOf(raid, id)).length; }
function forgeRaidCostHTML(raid, cost){
  const sh = raidShardsOf(raid.id);
  return btnCostHTML({dust: cost.dust, gold: cost.gold}, [{icon: raidShardIcon(raid), need: cost.shards, have: sh, label: raidShardName(raid)}]);
}
function forgeRefineIdx(id){ const uid = forgeUid(id); return uid ? copyIndexByUid(id, uid) : bestCopyIndex(id); }
function socketGemName(k){ const p = gemParts(k); if(p.length > 1) return p.map(socketGemName).join(' + '); const m = socketKind(k); return m ? TX('ui.h1-gem-' + m.id) : String(k || ''); }
function gemFuseHTML(){ const st = materiaStore();
  return `<div class="c3-fuse"><p class="forge-note"><b>${escapeHtml(TX('ui.c3-fuse-title'))}</b> ${escapeHtml(TX('ui.c3-fuse-how'))}</p><div class="ench-grid">${MATERIA_KINDS.map(m=>{ const into = socketKind(m.id + '2');
    return `<button type="button" class="ench-opt" data-gem-fuse="${m.id}" ${gemFuseProblem(m.id) ? 'aria-disabled="true"' : ''}><span class="eo-ico">${m.icon}${m.icon}</span><b>${escapeHtml(TX('ui.c3-fuse-into', {gem: socketGemName(into.id)}))}</b><small>${escapeHtml(socketGemFx(into.id))}</small><span class="eo-have">${escapeHtml(TX('ui.c3-fuse-have', {n: st[m.id]||0, g: st[into.id]||0}))}</span></button>`; }).join('')}</div>
    <p class="forge-note h1-cost-line">${escapeHtml(TX('ui.c3-fuse-cost'))}${btnCostHTML(GEM_FUSE_COST)}</p></div>`; }
function forgeGemFuse(btn){
  if(forgeBusy) return; const kind = btn.dataset.gemFuse, r = btn.getAttribute('aria-disabled')==='true' ? null : gemFuse(kind);
  if(!r){ denyShake(btn); return; }
  try{ SoundKit.materiaForm(); materiaBurstVfx(socketKind(kind)); }catch(e){}
  renderForge();
  showToast(TX('toast.c3-fused', {gem: socketGemName(r.into)}), 'ok');
}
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
function fuseSpareCount(id){ try{ if(!copyModelOn() || isFactionPoolDef(getCardDefs()[id])  ) return 0; copyModelSync(id); return copySpareIdx(id).length; }catch(e){ return 0; } }
function fuseCreditReach(id, L, credit){
  const c = {dust: Math.max(0, (credit && credit.dust) | 0), gold: Math.max(0, (credit && credit.gold) | 0)}; let to = L | 0;
  if(to < 1) return {to, pct: 0};
  while(to < 10){ const raw = levelUpCostRaw(to, id);
    if(c.dust >= raw.dust && c.gold >= raw.gold){ c.dust -= raw.dust; c.gold -= raw.gold; to++; continue; }
    return {to, pct: Math.max(0, Math.min(1, Math.min(raw.dust ? c.dust / raw.dust : 1, raw.gold ? c.gold / raw.gold : 1)))}; }
  return {to, pct: 0};
}
function fusePreview(id, n){
  const a = (myCardCopies && myCardCopies[id]) || []; if(!a.length) return null;
  const d = getCardDefs()[id] || {}, spares = fuseSpareCount(id), cap = maxCopiesForRarity(d.rarity), extras = Math.min(spares, copiesBeyondCap(a.length, cap));
  const k = Math.max(0, Math.min(spares, n == null ? extras : n | 0)), per = duplicateValue(id), now = forgeCreditOf(id);
  const after = {dust: now.dust + per.dust * k, gold: now.gold + per.gold * k}, L = forgeCopyLevel(id, null);
  const r0 = fuseCreditReach(id, L, now), r1 = fuseCreditReach(id, L, after);
  return {id, level: L, owned: a.length, cap, spares, extras, n: k, per, creditNow: now, creditAfter: after, reachNow: r0.to, paysTo: r1.to, nextPct: r1.pct, keeps: a.length - k};
}
function fuseCreditText(c){ return `✨${c.dust} · 🍁${c.gold}`; }
function fuseReachText(p){
  if(p.level >= 10) return TX('ui.fg-fuse-lb');
  if(p.paysTo > p.level) return TX('ui.fg-fuse-pays', {from: p.level, to: p.paysTo}) + (p.paysTo < 10 && p.nextPct > 0 ? ' · ' + TX('ui.fg-fuse-part', {pct: Math.round(p.nextPct * 100), next: p.paysTo + 1}) : '');
  return TX('ui.fg-fuse-part', {pct: Math.round(p.nextPct * 100), next: p.level + 1});
}
function fuseStageAnimation(n){
  return new Promise(resolve=>{
    const stage = document.getElementById('anvilStage'), target = stage && stage.querySelector('.forge-preview-wrap .card-tile');
    const chips = stage ? [...stage.querySelectorAll('.fg-fuse-chip')].reverse().slice(0, Math.max(1, Math.min(6, n | 0))) : [];
    if(!stage || !target || !chips.length || reducedMotion() || !target.animate){ resolve(); return; }
    stage.classList.add('is-fusing');
    const tr = target.getBoundingClientRect(), step = 170;
    chips.forEach((ch, k)=> setTimeout(()=>{
      const r = ch.getBoundingClientRect(), s = r.width / Math.max(1, ch.offsetWidth) || 1;
      const dx = ((tr.left + tr.width / 2) - (r.left + r.width / 2)) / s, dy = ((tr.top + tr.height / 2) - (r.top + r.height / 2)) / s;
      ch.animate([{transform:'translate(0,0) scale(1)', opacity:1}, {transform:`translate(${dx * .6}px, ${dy * .6 - 24}px) scale(.8)`, opacity:1, offset:.55}, {transform:`translate(${dx}px, ${dy}px) scale(.3)`, opacity:0}], {duration: 420, easing:'cubic-bezier(.5,0,.6,1)', fill:'forwards'})
        .onfinish = ()=>{ target.animate([{transform:'scale(1)', filter:'brightness(1)'}, {transform:'scale(1.07)', filter:'brightness(1.6)'}, {transform:'scale(1)', filter:'brightness(1)'}], {duration: 260, easing:'ease-out'}); try{ SoundKit.materiaForm && SoundKit.materiaForm(); }catch(e){} };
    }, k * step));
    setTimeout(()=>{ stage.classList.remove('is-fusing'); stage.classList.add('is-fused'); setTimeout(()=>{ stage.classList.remove('is-fused'); resolve(); }, 520); }, chips.length * step + 420);
  });
}
function reinforceList(){ return Object.values(CHARACTER_DEFS).filter(ch=> ch && (castleUnlocked(ch) || adminModeEnabled)); }
function reinforcePreview(id){
  const ch = CHARACTER_DEFS[id]; if(!ch) return null;
  const L = castleLevelOf(id), atMax = L >= CASTLE_LIMIT_MAX, breaking = !atMax && L >= CASTLE_MAX_LEVEL;
  const now = castleLeveled(ch, L), next = atMax ? now : castleLeveled(ch, L + 1);
  const cost = atMax ? null : castleNetCost(L, id), gate = !atMax && L >= 20 ? (levelGateNeed(LIMIT_BREAK_LEVEL) || 0) : 0, short = [];
  if(cost){
    if((myCurrencies.blossoms || 0) < (cost.blossoms || 0)) short.push({kind:'blossoms', need: cost.blossoms, have: myCurrencies.blossoms || 0});
    if((myCurrencies.dust || 0) < cost.dust) short.push({kind:'dust', need: cost.dust, have: myCurrencies.dust || 0});
    if((myCurrencies.gold || 0) < cost.gold) short.push({kind:'gold', need: cost.gold, have: myCurrencies.gold || 0});
    Object.entries(cost.mats || {}).forEach(([m, n])=>{ const h = ownedCount(m); if(h < n) short.push({kind: m, need: n, have: h}); });
  }
  return {id, L, cap: L >= CASTLE_MAX_LEVEL ? CASTLE_LIMIT_MAX : CASTLE_MAX_LEVEL, atMax, breaking, health: {now: now.health, next: next.health},
    cost, credit: cost ? cost.credit : {blossoms: 0, dust: 0, gold: 0}, gate, short, ok: !atMax && !gate && !short.length, dups: castleDupsOf(id)};
}
function reinforcePickId(list){ list = list || reinforceList(); if(reinforcePick && list.some(ch=> ch.id === reinforcePick)) return reinforcePick; const mine = list.find(ch=> ch.id === myCharacterId); return (mine || list[0] || {}).id || null; }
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
function reinforceStageAnimation(afterHTML, lvText){
  return new Promise(resolve=>{
    const st = document.getElementById('rfStage'), big = st && st.querySelector('.fg-rf-big');
    const swap = ()=>{ if(big && afterHTML){ big.innerHTML = afterHTML; } const lv = st && st.querySelector('.fg-rf-lv'); if(lv && lvText) lv.textContent = lvText; };
    if(!st || !big || reducedMotion() || !big.animate){ swap(); resolve(); return; }
    const w = big.offsetWidth, h = big.offsetHeight;
    const spots = [[.12, .05], [.88, .08], [.05, .48], [.95, .55], [.3, .96], [.72, .96]];
    spots.forEach(([fx, fy], k)=> setTimeout(()=>{
      const b = document.createElement('i'); b.className = 'fg-rf-stone'; b.style.left = (fx * w) + 'px'; b.style.top = (fy * h) + 'px'; big.appendChild(b);
      b.animate([{transform:'translate(-50%, -220%) rotate(-25deg)', opacity:0}, {transform:'translate(-50%, -50%) rotate(4deg)', opacity:1, offset:.7}, {transform:'translate(-50%, -50%) rotate(0deg)', opacity:1}], {duration: 300, easing:'cubic-bezier(.5,0,.8,.4)', fill:'forwards'})
        .onfinish = ()=>{ big.animate([{transform:'translateY(0)'}, {transform:'translateY(3px)'}, {transform:'translateY(0)'}], {duration: 140});
          const p = document.createElement('i'); p.className = 'fg-rf-dust'; p.style.left = b.style.left; p.style.top = b.style.top; big.appendChild(p);
          p.animate([{transform:'translate(-50%, -50%) scale(.3)', opacity:.9}, {transform:'translate(-50%, -50%) scale(1.8)', opacity:0}], {duration: 520, easing:'ease-out', fill:'forwards'}).onfinish = ()=> p.remove();
          try{ SoundKit.clang && SoundKit.clang(); }catch(e){} };
    }, k * 150));
    setTimeout(()=>{ big.querySelectorAll('.fg-rf-stone').forEach(x=> x.animate([{opacity:1}, {opacity:0}], {duration: 300, fill:'forwards'})); st.classList.add('is-set'); }, spots.length * 150 + 300);
    setTimeout(()=>{ swap(); st.classList.remove('is-set'); resolve(); }, spots.length * 150 + 700);
  });
}
function raidRecipeRows(raid, id){
  const cost = raidRecipeOf(raid, id), sh = raidShardsOf(raid.id);
  return [{kind:'shards', icon: raidShardIcon(raid), name: raidShardName(raid), need: cost.shards, have: sh},
    {kind:'dust', icon:'✨', name: TX('ui.fg-dust'), need: cost.dust, have: myCurrencies.dust || 0},
    {kind:'gold', icon: mapleLeafIconHTML(), name: TX('ui.fg-leaves'), need: cost.gold, have: myCurrencies.gold || 0, html: true}].filter(r=> r.need > 0);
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
function promotionTargets(id){ const d = getCardDefs()[id], defs = getCardDefs(); return d && Array.isArray(d.promotesTo) ? d.promotesTo.filter(t=> defs[t]) : []; }
function forgePromotionHTML(id, sel, L){
  const targets = promotionTargets(id); if(!targets.length) return '';
  if(!PROMOTION_PAGE_LIVE) return `<div class="forge-promote is-soon"><div class="fp-head">⬆ ${escapeHtml(TX('ui.tu2-promo-title'))} <span class="tu2-soon-chip">${escapeHtml(TX('ui.tu2-coming-soon'))}</span></div><p class="forge-note">${escapeHtml(TX('ui.tu2-promo-forge-note'))}</p><button type="button" class="btn small" data-go-promotion>${escapeHtml(TX('ui.tu2-promo-open'))}</button></div>`;
  const defs = getCardDefs(), at = Math.max(1, Number(sel.promoteAt)||3);
  if(L < at) return `<div class="forge-promote is-locked"><div class="fp-head">⬆ ${escapeHtml(_t('Promotion at Lv {n}', {n:at}))}</div><p class="forge-note">${targets.map(t=> `${defs[t].icon||''} ${escapeHtml(defs[t].name)}`).join(' · ')}</p></div>`;
  if(!targets.includes(forgePromotePick)) forgePromotePick = null;
  const afford = myCurrencies.gold >= PROMOTE_COST.gold && myCurrencies.dust >= PROMOTE_COST.dust;
  const pick = forgePromotePick && defs[forgePromotePick];
  return `<div class="forge-promote">
    <div class="fp-head">⬆ ${escapeHtml(_t('Promote'))}</div>
    <p class="forge-note">${escapeHtml(_t('Pick what it becomes. Your decks get the new card; this one goes back to level 0.'))}</p>
    <div class="fp-choices">${targets.map(t=> `<button type="button" class="fp-choice ${t===forgePromotePick?'selected':''}" data-promote="${escapeAttr(t)}" aria-pressed="${t===forgePromotePick}">${cardTileHTML(defs[t], {inPlay:true})}${myUnlockedCardIds.has(t) ? '<span class="fp-owned">✓</span>' : ''}</button>`).join('')}</div>
    <button type="button" class="btn primary forge-act" id="forgePromoteBtn" ${pick && afford ? '' : 'aria-disabled="true"'}>⬆ ${pick ? escapeHtml(_t('Promote to {name}', {name:pick.name})) : escapeHtml(_t('Pick a promotion'))}${btnCostHTML(PROMOTE_COST)}</button>
  </div>`;
}
function adminReelOpen(){
  if(!adminModeEnabled) return Promise.resolve();
  return ensureGroup('vfxreel').then(()=>{ if(adminModeEnabled && window.BwVfxReel) BwVfxReel.open(); }).catch(()=> showToast('The effects reel did not load.', 'warn'));
}
function itemDay(t){ const d = new Date(t || Date.now()); return Math.floor((d.getTime() - d.getTimezoneOffset()*60000) / 86400000); }
function renameTickets(){ try{ return Math.max(0, Math.floor(Number(localStorage.getItem(RENAME_TICKET_KEY)) || 0)); }catch(e){ return 0; } }
function shopTicketOnShelf(){ return adminModeEnabled || (tabOpen('guild') && ownsGuild()); }
function shopTicketFull(){ return renameTickets() >= RENAME_TICKET_CAP; }
function shopTicketShelfHTML(i, selected){
  const k = 'ticket:1', full = shopTicketFull(), tilt = ((i*37) % 7) - 3;
  return `<button type="button" class="shelf-item is-kit ${full?'is-off':''} ${k===selected?'is-selected':''}" data-shelfitem="${k}" aria-pressed="${k===selected}" aria-label="${escapeAttr(RENAME_TICKET.name)}"><span class="shelf-kit" aria-hidden="true"><span class="sk-ico">${RENAME_TICKET.icon}</span></span><span class="shelf-tape" style="--tilt:${tilt}deg">${escapeHtml(RENAME_TICKET.name)}</span><span class="shelf-tag">${full ? escapeHtml(TX('ui.rename-ticket-full-tag')) : shelfPriceHTML({gold:RENAME_TICKET_PRICE, gems:0})}</span></button>`;
}
function addRaidBonusTickets(n){ const v = Math.max(0, raidBonusTickets() + Math.round(Number(n) || 0)); try{ localStorage.setItem(RAID_BONUS_TICKET_KEY, String(v)); }catch(e){} return v; }
function addRaidTicketItems(n){ const v = Math.max(0, raidTicketItems() + Math.round(Number(n) || 0)); try{ localStorage.setItem(RAID_TICKET_ITEM_KEY, String(v)); }catch(e){} return v; }
function shopRaidTicketDayRoll(day){ let h = hashStr('shopraidticket:' + day); h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
function shopRaidTicketInStockDay(day){ return shopRaidTicketDayRoll(day) < RAID_TICKET_SHOP_CHANCE; }
function shopRaidTicketOnShelf(){ if(adminModeEnabled) return true; if(!tabOpen('raid')) return false; return shopRaidTicketInStockDay(itemDay()); }
function shopRaidTicketFull(){ return raidTicketItems() >= RAID_TICKET_ITEM_CAP || shopRaidTicketStock() < 1; }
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
function itemFlight(id, from, rects){
  if(!from || !rects.length || reducedMotion() || !fxAtLeast('low')) return 0;
  const d = ITEM_DEFS[id], sx = from.left + from.width/2, sy = from.top + from.height/2, dur = 440;
  rects.slice(0, 8).forEach((tr, i)=>{
    const ex = tr.left + tr.width/2, ey = tr.top + tr.height/2, lift = Math.min(160, 60 + Math.abs(ex - sx) * .25);
    const f = document.createElement('div'); f.className = 'item-fly'; f.setAttribute('aria-hidden', 'true'); f.textContent = d.icon;
    f.style.setProperty('--ik', ITEM_TINT[id] || '#ffd36a');
    document.body.appendChild(f);
    const mx = (sx + ex)/2, my = Math.min(sy, ey) - lift;
    const at = (x, y, s, rot)=> `translate(${(x - 18).toFixed(1)}px, ${(y - 18).toFixed(1)}px) scale(${s}) rotate(${rot}deg)`;
    try{ f.animate([{transform: at(sx, sy, .6, 0), opacity:.0}, {transform: at(sx, sy - 10, 1.15, -8), opacity:1, offset:.12}, {transform: at(mx, my, 1.35, 140), opacity:1, offset:.55}, {transform: at(ex, ey, .9, 330), opacity:1}],
      {duration: dur, delay: i * 55, easing: 'cubic-bezier(.35,.1,.45,1)', fill: 'both'}); }catch(e){}
    setTimeout(()=> f.remove(), dur + i * 55 + 30);
  });
  return dur + Math.min(rects.length, 8) * 55 - 55;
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
function itemCallout(id, text){
  const d = ITEM_DEFS[id]; if(!d) return;
  battleNotice(`<span class="ic-ico" aria-hidden="true">${d.icon}</span><span class="ic-txt"><b>${escapeHtml(d.name)}</b><small>${escapeHtml(text)}</small></span>`, {key:'item', kind:'ok', ms:1800});
}
function saveInvSeen(o){ try{ localStorage.setItem(INV_SEEN_KEY, JSON.stringify(o)); }catch(e){} }
function invVisible(items, seen){
  const out = []; let changed = false;
  items.forEach(it=>{ const st = seen[it.key] || 0;
    if(it.count > 0 && st < 2){ out.push(Object.assign({isNew:true}, it)); seen[it.key] = 2; changed = true; }
    else if(it.count > 0 || st > 0) out.push(Object.assign({isNew:false}, it)); });
  return {list: out, changed};
}
function wildpathsLogoSVG(size){
  size = size || 40;
  return `<svg class="wp-logo" width="${size}" height="${size}" viewBox="0 0 64 64" role="img" aria-label="Wildpaths">
    <defs><radialGradient id="wpLg" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#3b2f5c"/><stop offset="1" stop-color="#160f24"/></radialGradient></defs>
    <circle cx="32" cy="32" r="30" fill="url(#wpLg)" stroke="#d9b56a" stroke-width="2.5"/>
    <circle cx="32" cy="32" r="25.5" fill="none" stroke="#d9b56a" stroke-opacity=".35" stroke-width="1" stroke-dasharray="2 3"/>
    <path d="M14 46 C 22 44, 20 34, 28 32 S 38 26, 36 18 M28 32 C 36 34, 42 40, 50 38" fill="none" stroke="#f3dca0" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="1 0"/>
    <path d="M36 18 C 40 15, 44 16, 47 13" fill="none" stroke="#9fd07a" stroke-width="2" stroke-linecap="round"/>
    <path d="M47 13 c 3 -2, 6 -1, 6 2 c -3 1, -5 0, -6 -2z" fill="#9fd07a"/>
    <g fill="#fff3c8" stroke="#d9b56a" stroke-width="1"><circle cx="14" cy="46" r="3.2"/><circle cx="28" cy="32" r="3.6"/><circle cx="36" cy="18" r="3"/><circle cx="50" cy="38" r="3"/></g>
    <circle cx="28" cy="32" r="7" fill="none" stroke="#fff3c8" stroke-opacity=".5" stroke-width="1"/>
  </svg>`;
}
function c18SpMarkName(n){ return TX('ui.c18-sp-mark-name', {name: c18SpCardName(n)}); }
function c18SpMarkDesc(n){ return TX('ui.c18-sp-mark-desc', {name: c18SpCardName(n)}); }
function c18StarPathGrant(n){ if(!n || !n.card) return false; let got = false; try{ got = unlockCardForPlayer(n.card, 'starpath'); }catch(e){}
  try{ ui27AchvCardsPending.push(n.card); ui27RevealAchvCards(); }catch(e){} return got; }
function applyPerkRanks(rk, engine, pl, stats){
  if(!pl || !rk || !Object.keys(rk).length) return;
  const r = id=> rk[id] || 0, perks = {};
  if(r('r1')){ pl.hq.hp += 2*r('r1'); pl.hq.maxHp += 2*r('r1'); }
  if(r('b1')) pl.lumber = (pl.lumber||0) + r('b1');
  if(r('b2')) engine.draw(pl, 1, 'A', stats, []);
  if(r('r3')) perks.sapMending = true;
  if(r('r6')) perks.ward = true;
  if(r('r7')) perks.heartwood = true;
  if(r('b7')) perks.everbloom = true;
  if(r('r2')) perks.barkSkin = true;
  if(r('r4')) perks.hedgeWall = r('r4');
  if(r('r5')) perks.oldGrowth = true;
  if(r('t1')) perks.briars = r('t1');
  if(r('t2')) perks.lightFeet = true;
  if(r('t5')) perks.fletcher = true;
  if(r('t6')) perks.brambleStorm = true;
  if(r('b5')) perks.pollen = r('b5');
  if(r('t3')) perks.thornbite = true;
  if(r('t4')) perks.weakSpots = r('t4');
  if(r('t7')) perks.crown = true;
  if(r('b4')) perks.secondPitch = true;
  if(r('b6')) perks.echo = true;
  if(Object.keys(perks).length) pl.perks = perks;
}
function wildpathSpent(){ const r = wildpathRanks(); let t = 0; WILDPATH_TREES.forEach(tr=> tr.nodes.forEach(n=>{ t += (r[n.id]||0) * wildpathCost(n); })); return t; }
function wildpathCanLearn(n){ const r = wildpathRanks(); if((r[n.id]||0) >= (n.ranks||1)) return 'max'; if(!(n.req||[]).every(q=> (r[q]||0) > 0) && (n.req||[]).length) return 'locked'; return wildpathAvailable() >= wildpathCost(n) ? 'ok' : 'points'; }
function wildpathLearn(id){ const n = WILDPATH_TREES.flatMap(t=> t.nodes).find(x=> x.id === id); if(!n || wildpathCanLearn(n) !== 'ok') return false; const r = wildpathRanks(); r[id] = (r[id]||0) + 1; try{ localStorage.setItem(WILDPATH_KEY, JSON.stringify(r)); }catch(e){} if(n.card) c18StarPathGrant(n);   return true; }
function wildpathTreeSVG(tree){
  const byId = Object.fromEntries(tree.nodes.map(n=> [n.id, n]));
  const seed = str=> [...str].reduce((a, ch)=> (a*31 + ch.charCodeAt(0)) % 9973, 7);
  const ink = (a, b)=>{ const k = seed(a.id + b.id), mx = (a.x + b.x)/2 + ((k % 41) - 20), my = (a.y + b.y)/2 + ((k % 23) - 11);
    return `M${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`; };
  const links = tree.nodes.flatMap(n=> (n.req||[]).map(r=> byId[r] ? `<path class="wp-ink" d="${ink(byId[r], n)}" style="--len:${Math.round(Math.hypot(n.x - byId[r].x, n.y - byId[r].y) * 1.15)}"/>` : ''));
  const nodes = tree.nodes.map((n, i)=> `<g class="wp-node${n.capstone ? ' is-cap' : ''}${n.card ? ' c18-sp-card-mark' : ''}${i === 0 ? ' is-start' : ''}${wildpathSel === n.id ? ' is-sel' : ''}" data-wp="${n.id}" tabindex="0" role="button" aria-label="${escapeAttr(n.name + ': ' + n.desc)}" transform="translate(${n.x} ${n.y})" style="--i:${i}">
      <circle class="wp-halo" r="${n.capstone ? 26 : 20}"/><circle class="wp-dot" r="${n.capstone ? 19 : 15}"/><text class="wp-ico" text-anchor="middle" dominant-baseline="central">${n.icon}</text>
      ${n.ranks ? `<text class="wp-rank" x="${n.capstone ? 18 : 14}" y="${n.capstone ? -16 : -12}" text-anchor="middle">${wildpathRanks()[n.id]||0}/${n.ranks}</text>` : ''}</g>`);
  return `<svg class="wp-tree-svg" viewBox="0 0 300 430" style="--tint:${tree.tint}" aria-label="${escapeAttr(tree.name)} path">${links.join('')}${nodes.join('')}</svg>`;
}
function wildpathTipHTML(n, all){
  const r = wildpathRanks()[n.id] || 0, st = wildpathCanLearn(n), c = wildpathCost(n);
  const need = (n.req||[]).length ? 'Comes after ' + n.req.map(q=> (all.find(x=> x.id === q) || {}).name || q).join(' or ') + '.' : 'A starting mark.';
  const state = st === 'max' ? 'Learned.' : st === 'locked' ? 'Learn the one before first.' : st === 'points' ? `Needs ✦ ${c}; you have ✦ ${wildpathAvailable()}.` : 'Ready to learn.';
  return `<b>${n.icon} ${escapeHtml(n.name)}</b>${n.capstone ? ' <small>capstone</small>' : ''}<span>${escapeHtml(n.desc)}</span><small>✦ ${c} a rank${n.ranks ? ` · ${r}/${n.ranks} learned` : ''}</small><small>${escapeHtml(need)} ${escapeHtml(state)}</small>`;
}
function tavernOffers(){ const st = tavernWeek(), defs = getCardDefs(); return st.ids.filter(id=> defs[id] && !(st.taken||[]).includes(id)); }
function tavernRecruitCost(id){ const d = getCardDefs()[id] || {}; return TAVERN_RECRUIT_COST[d.rarity || 'common'] || TAVERN_RECRUIT_COST.common; }
function tavernBeerHTML(){ const b = myCurrencies.beer||0;
  return `<div class="tv-beer" aria-label="Beer: ${b} of ${BEER_CAP}">${Array.from({length: BEER_CAP}, (_, i)=> `<i class="${i < b ? 'on' : ''}" aria-hidden="true">🍺</i>`).join('')} <span>${b}/${BEER_CAP} Beer</span></div>
    <p class="panel-sub" style="text-align:center; margin:0 0 4px;"><small>A Beer every Monday, and one for each of the first two weekly quest tiers you finish.</small></p>`; }
function tavernRecruitHTML(){
  const offers = tavernOffers(), defs = getCardDefs();
  return `<section class="tavern-recruit" aria-label="Recruit"><h3>🤝 Recruit <small>a card of your own for a Beer and a few resources · new faces every Monday</small></h3>
    ${offers.length ? `<div class="tr-offers">${offers.map(id=>{ const d = defs[id]; const c = tavernRecruitCost(id), ok = tavernCanRecruit(id);
      return `<div class="tr-offer">${cardTileHTML(d, {inPlay:true})}<button type="button" class="btn small primary" data-tv-recruit="${escapeAttr(id)}" ${ok ? '' : 'aria-disabled="true"'}>Recruit${btnCostHTML(c, [{icon:'🍺', need:1, have:myCurrencies.beer||0, label:'Beer'}])}</button></div>`; }).join('')}</div>`
      : '<p class="tr-empty"><b>No one at the bar today.</b><br><small>Cards you meet on the road may turn up here.</small></p>'}</section>`;
}
function adminEntryVisible(){
  if(LAUNCH_BUILD && !isDevHost()) return false;
  return !!(cloudCardAdmin || devModeEnabled || adminModeEnabled || /^(file:|https?:\/\/(localhost|127\.0\.0\.1))/.test(location.href));
}
function commitDeckDraft(){
  deckDraftOn = false;
  try{ saveMyDeck(); saveMyCharacter(); saveMyLeader(); } finally { deckDraftOn = !!deckEditingId; }
  deckDirty = false; refreshDeckSaveBar();
  try{ SoundKit.deckSave(); }catch(e){}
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
function stompStateHTML(kind){
  if(kind === 'loading') return `<section class="panel stomp-state is-loading" role="status" aria-live="polite"><div class="ss-skel" aria-hidden="true"><span class="ss-card"></span><span class="ss-lines"><i></i><i></i><i></i></span></div><p class="ss-msg">${escapeHtml(TX('ui.stomp-loading'))}</p></section>`;
  return `<section class="panel stomp-state is-error" role="alert"><span class="ss-ico" aria-hidden="true">🐾</span><h3>${escapeHtml(TX('ui.stomp-error'))}</h3><p class="panel-sub">${escapeHtml(TX('ui.stomp-error-hint'))}</p><button type="button" class="btn primary" id="stompRetryBtn">↻ ${escapeHtml(TX('ui.stomp-retry'))}</button></section>`;
}
function renderStomp(){
  const root = document.getElementById('view-stomp'); if(!root) return;
  root.classList.add('stomp-scene', 'map-theme-marena');
  const title = TX('ui.stomp-title');
  root.dataset.sign = '🐾 ' + (window.i18 ? i18(title) : title);
  if(!root.querySelector(':scope > #stompBody')){
    root.innerHTML = `<div class="stomp-dust" aria-hidden="true">${Array.from({length:12}, (_, k)=> `<i style="left:${(k*37)%94 + 3}%; animation-delay:${-((k*1.3)%7).toFixed(1)}s; animation-duration:${7 + (k*0.9)%5}s"></i>`).join('')}</div>
      <header class="stomp-head"><h2 class="sr-only">🐾 ${escapeHtml(title)}</h2><p class="stomp-sub">${escapeHtml(TX('ui.stomp-sub'))}</p></header>
      <div id="stompBody"></div>`;
  }
  const body = document.getElementById('stompBody');
  if(!stompDataReady()){
    body.innerHTML = stompStateHTML(stompLoadTries < 20 ? 'loading' : 'error');
    if(stompLoadTries++ < 20) setTimeout(()=>{ if(typeof currentTab !== 'undefined' && currentTab === 'stomp') renderStomp(); }, 250);
    else { const rb = document.getElementById('stompRetryBtn'); if(rb) rb.onclick = ()=>{ stompLoadTries = 0; renderStomp(); }; }
    return;
  }
  stompLoadTries = 0;
  try{ renderHeroHall(body); }
  catch(e){
    try{ console.error('[Bramblewood] Stomping Grounds failed to draw:', e); }catch(_){}
    body.innerHTML = stompStateHTML('error');
    const rb = document.getElementById('stompRetryBtn'); if(rb) rb.onclick = ()=>{ root.innerHTML = ''; renderStomp(); };
  }
}
function heroPreviewDef(k){
  const P = HERO_PEOPLES[k], ad = CARD_DEFS_BASELINE[P.art] || {};
  return {id:HERO_ID, name:P.label, icon:P.icon, art:ad.art || '', hero:true, heroLevel:1, attack:P.base.attack, health:P.base.health,
    cost:1, wait:1, rarity:heroRarityForLevel(1), archetypes:P.archetypes.slice(), effects:{}, locked:false};
}
function renderHeroHall(body){
  if(!body) return;
  if(!myHero){
    body.innerHTML = `<section class="panel hero-hall hero-create stomp-stage">
      <div class="stomp-intro"><span class="si-ico" aria-hidden="true">🦸</span><div><h2>🦸 Raise a Hero</h2>
      <p class="panel-sub">Your own card. It levels up from battles and from crafting Materia in the Forge, to Level 100. You spend its stat points and pick its skills.</p></div></div>
      <h3 class="stomp-kicker">${escapeHtml(TX('ui.stomp-choose-people'))}</h3>
      <div class="hero-peoples" role="radiogroup" aria-label="${escapeAttr(TX('ui.stomp-choose-people'))}">${Object.entries(HERO_PEOPLES).map(([k, P])=> `<button type="button" class="hero-people ${k===heroCreatePeople?'on':''}" data-people="${k}" role="radio" aria-checked="${k===heroCreatePeople}">
        <span class="hp-card">${cardTileHTML(heroPreviewDef(k), {extraClass:'is-hero-card'})}</span>
        <span class="hp-text"><b>${P.icon} ${escapeHtml(P.label)}</b><small>${escapeHtml(P.blurb)}</small><small class="hp-base">Starts ⚔${P.base.attack} ❤${P.base.health}</small></span></button>`).join('')}</div>
      <div class="stomp-create-row"><label class="hero-name-row">Name <input id="heroNameInput" maxlength="24" placeholder="${escapeAttr(HERO_PEOPLES[heroCreatePeople].label)}"></label>
      <button type="button" class="btn primary big" id="heroCreateBtn">🦸 Raise my Hero</button></div>
    </section>`;
    body.querySelectorAll('[data-people]').forEach(b=> b.addEventListener('click', ()=>{ heroCreatePeople = b.dataset.people; renderHeroHall(body); }));
    document.getElementById('heroCreateBtn').addEventListener('click', ()=>{
      const name = (document.getElementById('heroNameInput').value || '').trim().slice(0, 24) || HERO_PEOPLES[heroCreatePeople].label;
      myHero = {people: heroCreatePeople, name, xp:0, xpv:2, lvBase:1, xpB:0, xpM:0  , alloc:{atk:0,hp:0,speed:0}, picks:{}, materia:{}, battles:0, wins:0, created: Date.now()};
      saveHero(); showToast(TX('toast.joins-your-cause-add-them-to', {name: escapeHtml(name)}), 'ok');
      heroHallRerender();
    });
    return;
  }
  const h = myHero, P = HERO_PEOPLES[h.people], lv = heroLevelOf(h), L = lv.level, d = heroDef();
  const free = heroPointsFree(h), inDeck = (myDeckCounts && myDeckCounts[HERO_ID] > 0);
  const statRow = (key, label, now, step, note, max)=> `<div class="hero-stat" data-stat="${key}"><span class="hs-label">${label}</span><b class="hs-val">${now}</b>
      <span class="hs-cost">${HERO_COSTS[key]} pts ${note}</span>
      <button type="button" class="btn small" data-hstat="${key}" data-dir="-1" ${h.alloc[key]<=0?'disabled':''} aria-label="Less ${escapeAttr(label)}">−</button>
      <button type="button" class="btn small primary" data-hstat="${key}" data-dir="1" ${free < HERO_COSTS[key] || (max!=null && h.alloc[key]>=max) ?'disabled':''} aria-label="More ${escapeAttr(label)}">+</button></div>`;
  const skIco = k=> `<span class="hk-ico" aria-hidden="true">${(k && skillIconHTML(k)) || '✦'}</span>`;
  const skills = HERO_SKILL_LEVELS.map(at=>{
    const picked = h.picks[at];
    if(picked){ const sd = heroSkillDef(picked); return `<div class="hero-skill is-picked">${skIco(picked)}<span class="hk-lv">Lv ${at}</span><b>${escapeHtml(sd ? sd.label : picked)}</b><small>${escapeHtml(sd && sd.desc ? sd.desc(heroSkillValue(L)) : '')}</small></div>`; }
    if(L < at) return `<div class="hero-skill is-locked"><span class="hk-ico" aria-hidden="true">🔒</span><span class="hk-lv">Lv ${at}</span><small>A new skill at Level ${at}</small></div>`;
    return `<div class="hero-skill is-choose"><span class="hk-ico" aria-hidden="true">✨</span><span class="hk-lv">Lv ${at}</span><b>Pick one</b><div class="hk-choices">${heroSkillOffer(h, at).map(k=>{ const sd = heroSkillDef(k); return `<button type="button" class="btn small" data-hpick="${at}" data-skill="${k}" title="${escapeAttr(sd.desc ? sd.desc(heroSkillValue(L)) : '')}"><span class="hkc-ico" aria-hidden="true">${skillIconHTML(k) || '✦'}</span> ${escapeHtml(sd.label)}</button>`; }).join('')}</div></div>`;
  }).join('');
  const noSkills = !Object.keys(h.picks || {}).length && L < HERO_SKILL_LEVELS[0];
  const mats = materiaStore(), noMats = !MATERIA_KINDS.some(k=> (mats[k.id]||0) > 0);
  body.innerHTML = `<section class="panel hero-hall stomp-stage">
    <div class="hero-top">
      <div class="stomp-plinth"><div class="hero-card-big has-dc">${detailCardHTML(d, {extraClass:'is-hero-card', tileOpts:{size:'detail'}})  }</div></div>
      <div class="hero-info">
        <h2>🦸 ${escapeHtml(d.name)} <small>${escapeHtml(P.label)}</small></h2>
        <div class="hero-level"><b>Level ${L}</b>${L < HERO_MAX_LEVEL ? heroXpBarHTML(h) : '<small>Max level</small>'}</div>
        ${(()=>{ const r = rarityDef(d.rarity), nx = heroNextRarity(L); return `<div class="hero-rarity"><span class="hr-now" style="--hr:${r.color||'#eab308'}">${escapeHtml(_t(r.label))}</span>${nx ? `<small>${escapeHtml(_t('{rarity} at Level {n}', {rarity:_t(rarityDef(nx.rarity).label), n:nx.level}))}</small>` : `<small>${escapeHtml(_t('Top rarity'))}</small>`}</div>`; })()}
        <div class="hero-facts"><span>🪵 Costs ${d.cost}</span><span>⏳ Wait ${d.wait}</span><span>⚔ ${h.battles||0} battles · ${h.wins||0} wins</span></div>
        <div class="hero-deck-row">${inDeck ? '<span class="hero-in-deck">✓ In your active deck</span><button type="button" class="btn small ghost" id="heroDeckBtn">Take out of deck</button>' : '<button type="button" class="btn primary" id="heroDeckBtn">🃏 Add to my deck</button>'}</div>
        <p class="panel-sub hero-howto">XP: win with your Hero in the deck <b>+30</b> (+10 if it took the field), lose or draw <b>+10</b>, craft Materia <b>+${MATERIA_HERO_XP}</b>. Live and online matches don't carry your Hero yet.</p>
        <p class="panel-sub hero-xp-rule">${escapeHtml(TX('ui.sx-xp-rule', {n: Math.round((1 - HERO_XP_EITHER_BATTLE) * 100)}))}</p>${''  }
      </div>
    </div>
  </section>
  <div class="hero-cols">
      <section class="panel hero-block"><h3><span class="hb-ico" aria-hidden="true">🏋️</span>Stat points <span class="hero-free ${free>0?'has':''}">${free} free</span></h3>
        ${statRow('atk', '⚔ Attack', d.attack, 1, '/ +1')}
        ${statRow('hp', '❤ Health', d.health, 1, '/ +1')}
        ${statRow('speed', '⏳ Swiftness', d.wait===0 ? 'Wait 0' : 'Wait 1', 1, '/ Wait −1', 1)}
        <button type="button" class="btn small ghost" id="heroRespecBtn" ${heroPointsSpent(h)?'':'disabled'}>↺ Reset points (free for now)</button>
      </section>
      <section class="panel hero-block"><h3><span class="hb-ico" aria-hidden="true">📘</span>Skills</h3>${noSkills ? `<p class="empty-hint stomp-empty">${escapeHtml(TX('ui.stomp-no-skills', {n: HERO_SKILL_LEVELS[0]}))}</p>` : ''}${skills}</section>
      <section class="panel hero-block"><h3><span class="hb-ico" aria-hidden="true">💎</span>Materia</h3>
        <p class="panel-sub">Craft a crystal from ${MATERIA_DUST_COST} ✨ Dust. Your Hero gains ${MATERIA_HERO_XP} XP each time. Crystals are kept for socketing, coming later.</p>
        <div class="hero-materia">${MATERIA_KINDS.map(k=> `<span class="mk-${k.id} ${(mats[k.id]||0) ? '' : 'is-none'}" title="${escapeAttr(k.name)}">${k.icon} ${mats[k.id]||0}</span>`).join('')}</div>
        ${noMats ? `<p class="empty-hint stomp-empty">${escapeHtml(TX('ui.stomp-no-materia'))}</p>` : ''}
        <button type="button" class="btn primary" id="heroCraftBtn" ${(myCurrencies.dust||0) < MATERIA_DUST_COST ? 'disabled' : ''}>💎 Craft Materia · ${MATERIA_DUST_COST} ✨</button>
        <small class="hero-dust">You have ${myCurrencies.dust||0} ✨</small>
      </section>
  </div>`;
  { const hc = body.querySelector('.hero-card-big.has-dc'); if(hc) mountDetailCard(hc, {}); }
  body.querySelectorAll('[data-hstat]').forEach(b=> b.addEventListener('click', ()=>{
    const k = b.dataset.hstat, dir = +b.dataset.dir;
    if(dir > 0 && heroPointsFree(myHero) < HERO_COSTS[k]) return;
    myHero.alloc[k] = Math.max(0, myHero.alloc[k] + dir); saveHero(); heroHallRerender();
    try{ fxHook('heroStat', k, dir); }catch(e){}
  }));
  body.querySelectorAll('[data-hpick]').forEach(b=> b.addEventListener('click', ()=>{ myHero.picks[b.dataset.hpick] = b.dataset.skill; saveHero(); showToast(TX('toast.learned', {v1: escapeHtml(heroSkillDef(b.dataset.skill).label)}), 'ok'); heroHallRerender(); }));
  body.querySelectorAll('[data-hpick]').forEach(b=> b.addEventListener('click', ()=>{ try{ fxHook('heroSkillPick', b.dataset.hpick); }catch(e){} }));
  const rs = document.getElementById('heroRespecBtn'); if(rs) rs.addEventListener('click', ()=>{ myHero.alloc = {atk:0,hp:0,speed:0}; saveHero(); heroHallRerender(); });
  document.getElementById('heroDeckBtn').addEventListener('click', ()=>{
    if(inDeck){ delete myDeckCounts[HERO_ID]; }
    else { myDeckCounts[HERO_ID] = 1; if(deckTotal(myDeckCounts) > DECK_SIZE){ deckHeroView = false; showToast(TX('toast.your-hero-takes-a-deck-slot', {DECK_SIZE})); } }
    try{ saveMyDeck(); }catch(e){}
    heroHallRerender();
  });
  document.getElementById('heroCraftBtn').addEventListener('click', ()=>{ if(craftMateria()) heroHallRerender(); });
  heroHallLevelFlourish(body);
}
function addTentPoles(root){ if(root && !root.querySelector(':scope > .tent-pole')) root.insertAdjacentHTML('afterbegin', '<span class="tent-pole left" aria-hidden="true"></span><span class="tent-pole right" aria-hidden="true"></span>'); }
function dlFourCards(d, defs){
  const counts = d.counts || {}, lead = d.leaderId && defs[d.leaderId] ? d.leaderId : null;
  const rest = Object.keys(counts).filter(id=> counts[id] > 0 && defs[id] && id !== lead).sort((a, b)=> counts[b] - counts[a] || swapStrength(defs[b]) - swapStrength(defs[a]) || a.localeCompare(b));
  return (lead ? [lead] : []).concat(rest).slice(0, 3);
}
function dlTileHTML(d){
  const defs = getCardDefs(), main = d.id === mainDeckId, total = deckTotal(d.counts||{}), leader = d.leaderId && defs[d.leaderId];
  const ch = CHARACTER_DEFS[d.characterId] || CHARACTER_DEFS.castle, lc = castleLeveled(ch, castleLevelOf(ch.id));
  const cards = [matchCastleTileHTML(lc, lc.health, lc.health, 'preview', '')].concat(dlFourCards(d, defs).map(id=> cardTileHTML(defs[id], {inPlay:true})));
  const four = [0, 1, 2, 3].map(i=> `<span class="dl-c${i ? '' : ' is-bramble'}">${cards[i] || '<i class="dl-blank"></i>'}</span>`).join('');
  const star = TX(main ? 'ui.ui4-main-deck' : 'ui.deck2-make-main');
  return `<div class="dl-row ${main ? 'is-main' : ''}" data-deckrow="${escapeAttr(d.id)}">
    <div class="dl-acts"><button type="button" data-dl-share>📤 ${escapeHtml(TX('ui.deck2-share'))}</button><button type="button" class="dl-del" data-dl-del>🗑 ${escapeHtml(TX('ui.ui51-deck-delete'))}</button></div>
    <div class="dl-face">
      <button type="button" class="dl-open" data-editdeck="${escapeAttr(d.id)}" aria-label="${escapeAttr((main ? TX('ui.ui4-main-deck') + ': ' : '') + TX('ui.deck2-edit') + ' ' + d.name)}">
        <b class="dl-name">${escapeHtml(d.name)}</b>
        <span class="dl-four" aria-hidden="true">${four}</span>
        <span class="dl-meta">${total === DECK_SIZE ? `<span>🃏 ${total}/${DECK_SIZE}</span>` : `<em class="dl-short">🃏 ${total}/${DECK_SIZE}</em>`}<span title="${escapeAttr(TX('ui.deck2-rating'))}">⚔ ${mainDeckLevel(d.counts||{}, d.leaderId)}</span>${deckTypeEmojisHTML(d, deckSignature(d))}</span>
        <span class="dl-lead">${leader ? '👑 ' + escapeHtml(leader.name) : '&nbsp;'}</span>
      </button>
      <button type="button" class="dl-star" data-dl-main aria-pressed="${main}" aria-label="${escapeAttr(star)}" title="${escapeAttr(star)}">${main ? '★' : '☆'}</button>
      <button type="button" class="dl-more" data-dl-more aria-expanded="false" aria-label="${escapeAttr(TX('ui.deck2-more', {name: d.name}))}">⋯</button>
    </div>
  </div>`;
}
function wireDeckRows(grid){
  let shown = null;
  const set = (row, on)=>{ row.classList.toggle('is-open', on); row.dlMore.setAttribute('aria-expanded', on); };
  const open = (row, on)=>{ if(shown && shown !== row) set(shown, false); set(row, on); shown = on ? row : null; };
  grid.querySelectorAll('[data-deckrow]').forEach(row=>{
    const id = row.dataset.deckrow, face = row.querySelector('.dl-face'), deck = ()=> myDecks.find(d=> d.id === id);
    row.dlMore = row.querySelector('[data-dl-more]');
    let x0 = null, y0 = 0, x = 0, y = 0, raf = 0, swiped = false;
    const swipe = ()=>{ cancelAnimationFrame(raf); raf = 0; const dx = x - x0; if(x0 == null || Math.abs(dx) < 30 || Math.abs(dx) < Math.abs(y - y0)) return; swiped = true; x0 = null; open(row, dx < 0); };
    face.addEventListener('pointerdown', e=>{ swiped = false; if(e.pointerType !== 'mouse'){ x = x0 = e.clientX; y = y0 = e.clientY; } });
    face.addEventListener('pointermove', e=>{ if(x0 == null) return; x = e.clientX; y = e.clientY; if(!raf) raf = requestAnimationFrame(swipe); }, {passive: true});
    ['pointerup', 'pointercancel'].forEach(t=> face.addEventListener(t, ()=>{ if(raf) swipe(); x0 = null; }));
    face.addEventListener('click', e=>{ const more = e.target.closest('[data-dl-more]');
      if(swiped){ swiped = false; return; }
      if(more){ open(row, !row.classList.contains('is-open')); return; }
      if(e.target.closest('[data-dl-main]')){ if(id !== mainDeckId){ setMainDeck(id); renderDeckSection(); } return; }
      if(row.classList.contains('is-open')){ open(row, false); return; }
      deckHeroView = false; deckEditingId = id; deckShowList = false; renderDeckSection(); });
    row.addEventListener('keydown', e=>{ if(e.key === 'Escape' && row.classList.contains('is-open')){ open(row, false); row.querySelector('[data-dl-more]').focus(); } });
    row.querySelector('[data-dl-share]').addEventListener('click', e=>{ const d = deck(); if(d) exportDeckCode(d, e.currentTarget); });
    armDeckDelete(row.querySelector('[data-dl-del]'), id, ()=> renderDeckSection());
  });
}
function bwConfirm({title, body, list, okLabel, focusCancel, centre}){
  return new Promise(resolve=>{
    const ov = document.createElement('div'); ov.className = 'modal-overlay bw-text-dialog' + (centre ? ' bw-centre-dialog' : '');
    ov.innerHTML = `<div class="modal" role="alertdialog" aria-modal="true" aria-label="${escapeAttr(title)}">
      <div class="modal-head-row"><h2>${escapeHtml(title)}</h2><button type="button" class="modal-close-btn" data-x aria-label="Close">✕</button></div>
      <p class="panel-sub">${escapeHtml(body||'')}</p>
      ${list && list.length ? `<ul class="bwc-list">${list.map(x=> `<li>${escapeHtml(x)}</li>`).join('')}</ul>` : ''}
      <div class="modal-actions"><button type="button" class="btn ghost" data-x>Cancel</button><button type="button" class="btn primary" data-ok>${escapeHtml(okLabel||'OK')}</button></div></div>`;
    document.body.appendChild(ov);
    let closed = false;
    const done = v=>{ if(closed) return; closed = true; resolve(v);
      if(centre && !reducedMotion()){ ov.classList.add('is-out'); setTimeout(()=> ov.remove(), 260); } else ov.remove(); };
    ov.querySelectorAll('[data-x]').forEach(b=> b.onclick = ()=> done(false));
    ov.onclick = e=>{ if(e.target === ov) done(false); };
    ov.onkeydown = e=>{ if(e.key==='Escape'){ e.stopPropagation(); done(false); } };
    ov.querySelector('[data-ok]').onclick = ()=> done(true);
    setTimeout(()=> ov.querySelector(focusCancel ? '.modal-actions [data-x]' : '[data-ok]').focus(), 30);
  });
}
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
function packNumberOf(p){ if(!p) return null; const n = p.packNo != null ? +p.packNo : PACK_NUMBER_OF[p.baseId || p.id]; return n > 0 ? n : null; }
function packCommonShare(no){ if(!(no > 0)) return null; return no < PACK_COMMON_SHARE.length ? PACK_COMMON_SHARE[no] : 30; }
function applyCloudShopPacks(r){
  cloudShopPacks = (!r.deleted && r.data && Array.isArray(r.data.packs) && r.data.packs.length) ? r.data.packs : null;
  packIndexReset();
  try{ if(currentTab==='shop') renderShop(); }catch(e){}
}
function packMerchant(p){ return p ? FEATURE_SPOTS.find(sp=> sp.merchant && sp.pack === p.id) || null : null; }
function packMerchantLocked(p){ const sp = packMerchant(p); return !!(sp && !featureUnlocked(sp.key)); }
function world1Open(){ return adminModeEnabled || conquestMapCleared(mapIdAt(WORLD1_FROM_MAP)); }
function packOnSale(p){ if(p && p.id === 'world1') return world1Open() && p.available !== false; if(p && p.id === 'hamper' && world1Open()) return false;   if(p && p.id === MYSTERY_PACK_ID && !p.anytime) return mysteryPacksLeft() > 0; return p && (packMerchant(p) || !(p.comingSoon === undefined ? SHOP_PACKS_COMING_SOON.has(p.id) : p.comingSoon))   && p.available!==false && !packMerchantLocked(p); }
function shopPacksAll(){ const base = getShopPacks(); return base.concat(advancedPacksOpen().map(advancedPackOf)); }
function canAffordPack(pack){ return (myCurrencies.gold||0)>=(pack.cost.gold||0) && (myCurrencies.gems||0)>=(pack.cost.gems||0); }
function packCostHTML(pack){
  const bits = [];
  if(pack.cost.gold) bits.push(`${mapleLeafIconHTML()}${pack.cost.gold}`);
  if(pack.cost.gems) bits.push(`🍂${pack.cost.gems}`);
  return bits.join(' ');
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
function shopKitToday(){
  if(!featureUnlockedSafe('fieldkit') && !adminModeEnabled) return null;
  const day = itemDay(), on = seededUnit('shopkit:' + day) < SHOP_KIT_CHANCE; if(!on && !adminModeEnabled) return null;
  const ids = Object.keys(ITEM_DEFS), id = ids[Math.floor(seededUnit('shopkit-item:' + day) * ids.length) % ids.length];
  return {id, day, def: ITEM_DEFS[id], price: SHOP_KIT_PRICE[id] || 100, adminOnly: !on};
}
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
function boosterHTML(p, cls){
  return `<span class="booster ${cls||''} ${p.advanced ? 'is-advanced' : ''}" style="--tint:${p.tint || PACK_TINT[p.baseId || p.id] || '#6b5a3a'}" aria-hidden="true"><span class="booster-crimp"></span><span class="booster-ico">${p.icon}</span><span class="booster-band">${escapeHtml(p.name)}</span><span class="booster-crimp is-b"></span></span>`;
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
function ensureMarketStreet(){
  if(document.getElementById('marketStreet')) return;
  const el = document.createElement('div'); el.id = 'marketStreet'; el.className = 'market-street'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = marketStreetHTML(); document.body.appendChild(el);
}
function cartDoodadsHTML(){
  return `<div class="cart-doodads" aria-hidden="true"><i class="cd-lantern is-l"></i><i class="cd-lantern is-r"></i>
    <div class="cd-floor"><i class="cd-crate"></i><i class="cd-sack"></i><span class="cd-folk">${pixelSpriteSVG('mouse')}</span><i class="cd-barrel"></i><i class="cd-crate is-r"></i></div></div>`;
}
function nav1ShopTabsHTML(){ const prem = shopMode === 'premium';
  return `<div class="nav1-shop-tabs" role="tablist" aria-label="${escapeAttr(TX('ui.nav1-shop-tabs'))}">${[['normal', '🛒', TX('ui.shop1-normal')], ['premium', '🍂', TX('ui.shop1-premium')]].map(([k, ico, name])=> { const on = prem === (k === 'premium');
    return `<button type="button" class="btn small ${on ? 'primary' : ''}" role="tab" data-nav1shop="${k}" aria-selected="${on}"><span aria-hidden="true">${ico}</span> ${escapeHtml(name)}</button>`; }).join('')}</div>`; }
function nurseMasteryOf(id){ const p = nurseMasteryParts(id); return p ? p.total : 0; }
function nurseTimeFactor(){ const n = nestState().nurse; if(!n) return 1; return 1 - Math.min(NURSE_SPEED_CAP, nurseMasteryOf(n) * NURSE_SPEED_PER_POINT); }
function nurseMasteryTip(id){ const p = nurseMasteryParts(id); if(!p) return '';
  return `Nursing mastery ${p.total}: Rarity ${p.rarity} + Level ${p.level}${p.nursing ? ' + Nursing 5' : ''}${p.bonus ? ' + 3 for reaching 10' : ''}. As Nurse master it makes the Nest ${Math.round(Math.min(NURSE_SPEED_CAP, p.total * NURSE_SPEED_PER_POINT) * 100)}% faster.`; }
function nestLegacyReached(num){ try{ const m = CONQUEST_MAPS.find(x=> x.id === mapIdAt(num)); return !!(m && isMapUnlocked(m, loadConquestProgress())); }catch(e){ return false; } }
function nestBuiltCount(n){
  n = n || nestState();
  if(n.built == null){
    let reach = 0; for(let i = 1; i < NEST_LEGACY_MAPS.length && nestLegacyReached(NEST_LEGACY_MAPS[i]); i++) reach = i;
    n.built = Math.max(0, Math.min(reach, nestPlaced(n).length - 1)); saveNestState(n);
  }
  return Math.max(0, Math.min(NEST_UNLOCKS.length - 1, n.built | 0));
}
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
function buildNextNest(){
  const n = nestState(), nx = nextNestUnlock(n); if(!nx) return 'full'; if(!nx.reached) return 'locked'; if(!nx.affordable) return 'cost';
  myCurrencies.gold = (myCurrencies.gold||0) - (nx.cost.gold||0); myCurrencies.dust = (myCurrencies.dust||0) - (nx.cost.dust||0); saveCurrencies();
  n.built = nestBuiltCount(n) + 1; saveNestState(n); return 'ok';
}
function nestPoolFor(type){
  const t = NEST_TYPES[type] || NEST_TYPES.woodland, defs = getCardDefs();
  return Object.values(defs).filter(d=> d && !d.token && !d.test && !d.hero && !d.cardType && ['common','uncommon','rare'].includes(d.rarity || 'common') && ['map','pack'].includes(cardSourceOf(d).kind) && t.test(d));
}
function rollEggDrop(node, mapId, firstClear){
  const p = eggChanceFor(node, mapId, firstClear); if(!(p > 0) || Math.random() >= p) return null;
  const kind = eggKindForNode(node);
  grantEgg(kind, (node && node.key) || 'raid'); return kind;
}
function grantEgg(kind, from){ const n = nestState(); const k = EGG_KINDS[kind] ? kind : 'woodland'; const now = Date.now();
  n.eggs.push({id:'egg'+now.toString(36)+Math.floor(Math.random()*1e4), kind:k, laidAt:now, hatchAt:null, placed:false, from: from||''}); saveNestState(n);
  void k; }
function nestPlaced(n){ return (n || nestState()).eggs.filter(e=> e.placed !== false); }
function nestSlotFor(n, slot){
  const L = nestSlotLayout(n);
  if(slot == null || slot === ''){ const i = L.slots.indexOf(null); return i >= 0 ? {ok:true, slot:i} : {ok:false, why:'full'}; }
  slot = Number(slot); if(!Number.isInteger(slot) || slot < 0 || slot >= NEST_SLOTS) return {ok:false, why:'locked'};
  if(slot >= L.open) return {ok:false, why:'locked'};
  if(L.slots[slot]) return {ok:false, why:'taken'};
  return {ok:true, slot};
}
function nestRefusalText(why){ return why === 'taken' ? TX('ui.nf-nest-taken') : why === 'locked' ? TX('ui.nf-nest-locked') : TX('ui.nf-nest-full'); }
function placeEggInNest(eggId, slot){ const n = nestState(), e = n.eggs.find(x=> x.id === eggId); if(!e || e.placed !== false) return false;
  const at = nestSlotFor(n, slot); if(!at.ok) return at.why;
  nestPinSlots(n); e.slot = at.slot;
  const now = Date.now(); e.placed = true; e.laidAt = now; e.hatchAt = now + Math.round((EGG_KINDS[e.kind] || EGG_KINDS.woodland).hatchHours*3600e3*nurseTimeFactor()); saveNestState(n);   if(e.kind !== 'baby') grantEggCardFor(e.kind); return true; }
function nestSpeciesOf(id){ const d = getCardDefs()[id]; return (d && (d.species||[])[0]) || id; }
function nurtureCostFor(id){ const n = id ? (nestSpeciesCounts()[nestSpeciesOf(id)] || 0) : 0; return Object.assign({}, NURTURE_COST, {kibble: Math.min(NURTURE_KIBBLE_CAP, NURTURE_COST.kibble + n)}); }
function canAffordNurture(id){ const c = nurtureCostFor(id); return Object.keys(c).every(k=> (myCurrencies[k]||0) >= c[k]); }
function nurtureCandidates(){ const defs = getCardDefs(), busy = new Set(nestState().eggs.filter(e=> e.kind === 'nurture').map(e=> e.cardId));
  return Object.keys(defs).filter(id=> defs[id] && !defs[id].token && !defs[id].test && defs[id].cardType !== 'materia' && (myCardCopies[id]||[]).length && nestHasLevel0Copy(id) && !busy.has(id)); }
function nestHasLevel0Copy(id){ if(getCardLevel(id) === 0) return true; if(!copyModelOn()) return false; copyModelSync(id); return (myCardCopies[id]||[]).some(c=> copyLevel(id, c) === 0); }
function startNurture(cardId, slot){ const n = nestState(); const at = nestSlotFor(n, slot); if(!at.ok) return at.why;
  if(!canAffordNurture(cardId)) return 'cost';
  const cost = nurtureCostFor(cardId); Object.keys(cost).forEach(k=> myCurrencies[k] = (myCurrencies[k]||0) - cost[k]); saveCurrencies(); noteNestSpecies(cardId);
  nestPinSlots(n);
  const now = Date.now(); n.eggs.push({id:'nur'+now.toString(36)+Math.floor(Math.random()*1e4), kind:'nurture', cardId, laidAt:now, hatchAt: now + Math.round(NURTURE_HOURS*3600e3*nurseTimeFactor()), placed:true, slot: at.slot}); saveNestState(n); return 'ok'; }
function neWalletHTML(kinds){
  return `<div class="ne-wallet" role="group" aria-label="${escapeAttr(TX('ui.ne-wallet-label'))}"><small class="ne-wallet-k">${escapeHtml(TX('ui.ne-wallet-label'))}</small>${(kinds || []).filter(k=> CURRENCY_META[k]).map(k=> currencyPillHTML(k, 'forge-cur-' + k)).join('')}</div>`;
}
function nestNeedToast(text){
  document.querySelectorAll('.np-need-toast').forEach(t=> t.remove());
  const t = document.createElement('div'); t.className = 'np-need-toast'; t.setAttribute('role', 'status'); t.textContent = text;
  document.body.appendChild(t); setTimeout(()=> t.remove(), 2000);
}
function babyRewardInfo(type){ const t = NEST_TYPES[type] ? type : 'woodland', d = NEST_TYPES[t]; return {type: t, icon: d.icon, name: d.name}; }
function rescueBaby(type, from){ const n = nestState(); const t = babyRewardInfo(type).type; const now = Date.now();
  n.eggs.push({id:'baby'+now.toString(36)+Math.floor(Math.random()*1e4), kind:'baby', type:t, laidAt:now, hatchAt: now + Math.round(BABY_GROW_HOURS*3600e3*nurseTimeFactor()), from: from||''}); saveNestState(n);
  try{ const bi = babyRewardInfo(t); showToast(TX('toast.you-rescued-a-little-baby-it', {v1: bi.icon, v2: bi.name.toLowerCase()}), 'ok'); }catch(e){} }
function nestPicDef(e){ const defs = getCardDefs(); return e.kind === 'baby' ? defs[NEST_BABY_ART[e.type] || NEST_BABY_ART.woodland] : defs['egg-' + (EGG_KINDS[e.kind] ? e.kind : 'woodland')]; }
function nestPicHTML(d, fallback){ return d && d.art ? `<img class="nest-pic" src="${escapeAttr(d.art)}" alt="" draggable="false">` : escapeHtml(fallback || ''); }
function nestItemType(e){ return e.kind==='baby' ? (e.type || 'woodland') : ((EGG_KINDS[e.kind]||EGG_KINDS.woodland).type); }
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
function hatchEgg(eggId){
  const n = nestState(); const egg = n.eggs.find(e=> e.id===eggId); if(!egg || Date.now() < egg.hatchAt) return null;
  let pool = nestPoolFor(nestItemType(egg)); if(!pool.length) pool = nestPoolFor('woodland');
  if(!pool.length) return null;
  const w = d=> ({common:6, uncommon:3, rare:1})[d.rarity || 'common'] || 1, tot = pool.reduce((a, d)=> a + w(d), 0);
  let r = Math.random()*tot, d = pool[pool.length-1]; for(const x of pool){ r -= w(x); if(r <= 0){ d = x; break; } }
  n.eggs = n.eggs.filter(e=> e.id!==eggId); saveNestState(n);
  const isNew = !myUnlockedCardIds.has(d.id) && !(myCardCopies[d.id]||[]).length, wasLevelled = myCardLevels[d.id] > 0;
  unlockCardForPlayer(d.id, 'egg'); try{ noteNestSpecies(d.id); }catch(e){}
  if(isNew && cardBaseLevel(d) > 0 && !wasLevelled){ if(myCardLevels[d.id] === cardBaseLevel(d)) delete myCardLevels[d.id];
    try{ const a = myCardCopies[d.id] || [], c = a[a.length - 1]; if(c && copyModelOn()){ c.level = 0; c.hatch = 1; c.lv0 = 1; saveCardCopies(); } }catch(e){} }
  if(egg.kind === 'baby'){ myCurrencies.kibble = (myCurrencies.kibble||0) + 2; saveCurrencies(); }
  return d.id;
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
function rollPackCards(pack, opts){
  if(Array.isArray(pack.slots)){ const rows = getShopPacks(); return pack.slots.flatMap(([pool, n])=> rollPackCards(Object.assign({}, rows.find(p=> !p.slots && PACK_TIER_POOL[p.id] === pool) || {pool, rarityWeights: pack.rarityWeights}, {cards: n}), opts)); }
  const defs = getCardDefs(), pool = packCardPool(defs, pack.pool||1, false, !!(opts && opts.gated));
  if(!pool.length) return [];
  const weights = Object.assign({}, PACK_RARITY_WEIGHT, pack.rarityWeights||{});
  const recent = {};
  const w = id=>{ const v = weights[defs[id].rarity||'common']; const base = v === undefined ? 4 : Math.max(0, +v||0); return base * Math.pow(0.35, recent[id] || 0); };
  const pickW = list=>{ const tot = list.reduce((t,id)=> t + w(id), 0); if(!(tot > 0)) return list[Math.floor(Math.random()*list.length)]; let r = Math.random()*tot; for(const id of list){ r -= w(id); if(r<=0) return id; } return list[list.length-1]; };
  const shares = packRarityShares(pack, defs);
  const pick = !shares ? pickW : list=>{ const cls = {}; list.forEach(id=>{ const k = packRarityClass(defs[id].rarity); if(shares[k] > 0) (cls[k] = cls[k] || []).push(id); });
    const keys = Object.keys(cls); if(!keys.length) return pickW(list);
    const tot = keys.reduce((t, k)=> t + shares[k], 0); let r = Math.random()*tot, k0 = keys[keys.length - 1]; for(const k of keys){ r -= shares[k]; if(r <= 0){ k0 = k; break; } }
    const sub = cls[k0], tw = sub.reduce((t, id)=> t + Math.pow(0.35, recent[id] || 0), 0); let q = Math.random()*tw; for(const id of sub){ q -= Math.pow(0.35, recent[id] || 0); if(q <= 0) return id; } return sub[sub.length - 1]; };
  const out = [];
  const n = pack.cards||PACK_DEFAULT_CARDS, cap = Math.max(1, Math.ceil(n / Math.max(1, pool.length)));
  let guard = 0;
  while(out.length < n && guard++ < 500){ let left = pool.filter(id=> out.filter(x=> x===id).length < cap); if(!left.length) break;
    if(opts && opts.newFirst){ const fresh = left.filter(id=> !out.includes(id) && !copiesOwned(id) && !myUnlockedCardIds.has(id)); if(fresh.length) left = fresh;
      else {
        const nr = left.filter(id=> !out.includes(id)); if(nr.length) left = nr; const low = Math.min(...left.map(id=> copiesOwned(id))); left = left.filter(id=> copiesOwned(id) === low); } }
    out.push(pick(left)); }
  while(out.length < n) out.push(pick(pool));
  return out.sort(()=> Math.random()-0.5);
}
function rollPackFoils(pack, n){
  if(pack.advanced && pack.mainCards){ const main = Math.min(n, pack.mainCards); return rollPackFoils(Object.assign({}, pack, {advanced:false, foilChance: pack.mainFoilChance}), main).concat(rollPackFoils(Object.assign({}, pack, {advanced:false}), n - main)); }
  const out = Array.from({length:n}, ()=> Math.random() < (+pack.foilChance||0) ? pickFoilFinish(pack) : null);
  if(pack.foilGuaranteed && n && !out.some(Boolean)) out[Math.floor(Math.random()*n)] = pickFoilFinish(pack);
  return out;
}
function rollPackGlow(results, defs){
  const tierOf = id=> RARITY_TIER_BANDS.indexOf((defs[id] && defs[id].rarity) || 'common');
  const best = Math.max(0, ...results.map(r=> tierOf(r.id)));
  if(Math.random() >= PACK_GLOW_CHANCE) return null;
  const shifts = [[0, 50], [1, 18], [2, 8], [-1, 16], [-2, 8]];
  let r = Math.random()*100, sh = 0; for(const [k, w] of shifts){ r -= w; if(r <= 0){ sh = k; break; } }
  const g = Math.max(1, Math.min(RARITY_TIER_BANDS.length - 1, best + sh));
  return {tier:g, rarity:RARITY_TIER_BANDS[g]};
}
function rollBonusCopy(r, source){
  const d = r && getCardDefs()[r.id]; if(!d || isFactionPoolDef(d)   || Math.random() >= bonusCopyChance(d.rarity)) return false;
  try{ unlockCardForPlayer(r.id, source, {foil: !!r.foil, finish: r.finish || undefined, shiny: !!r.shiny}); }catch(e){ return false; }
  r.bonusCopy = true; return true;
}
function purchasePackOnce(pack, prepaid, opts){
  let pulls = rollPackCards(pack, opts);
  if(!pulls.length) return null;
  let jackpot = false;
  { const defs = getCardDefs(), pno = packNumberOf(pack), top = (pno && pno <= 3) ? []   : packCardPool(defs, pack.pool||1).filter(id=> RARITY_TIER_BANDS.indexOf(defs[id].rarity||'common') >= RARITY_TIER_BANDS.indexOf('legendary'));
    if(top.length && Math.random() < PACK_JACKPOT_CHANCE){ jackpot = true; pulls = pulls.map(()=> top[Math.floor(Math.random()*top.length)]); } }
  if(!prepaid){ myCurrencies.gold -= (pack.cost.gold||0); myCurrencies.gems -= (pack.cost.gems||0); }
  { const pct = PACK_MATERIA_PCT[pack.id] || 0; if(pct > 0) grantCurrency('dust', econPay('packDust', 'dust', MU(pct / 100))); }
  if(pack.metal) grantCurrency('metal', pack.metal);
  if(pack.kroon) grantCurrency('kroon', pack.kroon);
  const foils = rollPackFoils(pack, pulls.length);
  const eggAt = new Set();
  if((pack.baseId || pack.id) === MYSTERY_PACK_ID) pulls = pulls.map((id, i)=>{ if(Math.random() >= MYSTERY_EGG_CHANCE) return id; const e = mysteryEggPick(); if(!e) return id; eggAt.add(i); return e; });
  const results = pulls.map((id, i)=>{ const wasNew = !myUnlockedCardIds.has(id) && !(myCardCopies[id]||[]).length, seenNew = !seenCardIds().has(id)  ; const finish = foils[i]; unlockCardForPlayer(id, eggAt.has(i) ? 'mysteryEgg' : 'shopPack', finish ? {foil:true, finish} : null); return {id, isNew: wasNew, seenNew, shiny: lastGrantWasShiny, foil: !!finish, finish}; });
  results.forEach(r=> rollBonusCopy(r, 'shopPack'));
  let leveledId = null;
  if(Math.random() < (pack.levelChance||0)){
    leveledId = ui9PackLevelPick(); if(leveledId) myCardLevels[leveledId] = getCardLevel(leveledId)+1;
  }
  const glow = jackpot ? {tier:RARITY_TIER_BANDS.length - 1, rarity:RARITY_TIER_BANDS[RARITY_TIER_BANDS.length - 1], jackpot:true} : rollPackGlow(results, getCardDefs());
  return {results, leveledId, glow, jackpot};
}
function ui9PackLevelPick(){
  try{ const defs = getCardDefs(), ok = id=> defs[id] && !defs[id].locked && !defs[id].token && getCardLevel(id) < 10;
    const owned = [...myUnlockedCardIds].filter(ok); if(!owned.length) return null;
    const md = (myDecks || []).find(d=> d.id === mainDeckId) || getActiveDeck(), counts = (md && md.counts) || {};
    const inDeck = owned.filter(id=> (counts[id] | 0) > 0), pool = inDeck.length ? inDeck : owned;
    return pool[Math.floor(Math.random() * pool.length)]; }catch(e){ return null; }
}
function legendaryHeldBack(d){ try{ return !!d && roadRarityStep(d.rarity) >= roadRarityStep('legendary') && trackMapReached() < 21; }catch(e){ return false; } }
function saveFactionPacks(o){ try{ localStorage.setItem(FACTION_PACKS_KEY, JSON.stringify(o)); }catch(e){} }
function grantFactionPack(id, n, opts){ if(!FACTION_PACKS[id]) return []; const out = [];
  for(let i = 0; i < (n||1); i++){ const c = creditFactionPack(id); if(!c){ const o = loadFactionPacks(); o[id] = (o[id]||0) + 1; saveFactionPacks(o); continue; } out.push(c); if(!(opts && opts.silent)) queuePackReveal(c.pack, c.o); }
  return out; }
function queuePackReveal(pack, o){ packRevealQueue.push({pack, o}); schedulePackReveals(); }
function holdPacksForReplay(){ if(packRevealQueue.length) packHoldForReplay = Date.now(); }
function factionPackPool(fp, which){
  const defs = getCardDefs();
  if(which === 'general') return packCardPool(defs, 'basic', false, true  ).filter(id=> !(fp.own && packPoolOf(defs[id]) === fp.own));
  if(fp.kind === 'faction') return faction2SideIds(fp.faction);
  const ofPeople = id=>{ try{ const ps = peopleOfCard(defs[id]); return fp.people === 'folk' ? (ps.size === 0 || ps.has('folk')) : ps.has(fp.people); }catch(e){ return false; } };
  return packCardPool(defs, 'basic', false, true).filter(ofPeople);
}
function rollFactionPackCards(fp, rnd){
  rnd = rnd || Math.random;
  const defs = getCardDefs(), w = id=> legendaryHeldBack(defs[id]) ? 0 : Math.max(0, +(PACK_RARITY_WEIGHT[defs[id].rarity||'common'] ?? 4)||0);
  const pick = list=>{ const tot = list.reduce((t,id)=> t + w(id), 0); if(!list.length || tot <= 0) return list[0] || null; let r = rnd()*tot; for(const id of list){ r -= w(id); if(r <= 0) return id; } return list[list.length-1]; };
  const out = [], gen = factionPackPool(fp, 'general');
  const basicPick = ()=>{ let g = gen.filter(id=> !out.some(o=> o.id === id)); if(!g.length) g = gen; if(REWARD_NEW_FIRST){ const nw = g.filter(id=> !copiesOwned(id)); if(nw.length) g = nw; } return pick(g); };
  if(fp.kind === 'faction'){
    const st = loadFactionPool(), map = trackMapReached(), owed = faction2Owed(st), got = [];
    const own = faction2SideIds(fp.faction), other = faction2SideIds(fp.faction === 'hummingbirds' ? 'otters' : 'hummingbirds'), ford = faction2SideIds('generic');
    const openPick = ()=>{ for(const l of (rnd() < 0.5 ? [ford, other] : [other, ford])){ const id = faction2Draw(st, l, rnd, map, owed, got); if(id) return id; } return null; };
    const slot = (first, from)=>{ let id = first(), f = from; if(!id && from === 'own'){ id = openPick(); f = 'open'; } if(!id){ id = basicPick(); f = 'general'; } if(id){ got.push(id); out.push({id, from: f}); } };
    for(let i = 0; i < FACTION_PACK_OWN; i++) slot(()=> faction2Draw(st, own, rnd, map, owed, got), 'own');
    for(let i = 0; i < FACTION_PACK_GENERAL; i++) slot(openPick, 'open');
    saveFactionPool(st);
    return {pulls: out, bonus: null};
  }
  const own = factionPackPool(fp, 'own');
  for(let i = 0; i < FACTION_PACK_OWN; i++){ const id = pick(own); if(id) out.push({id, from:'own'}); }
  for(let i = 0; i < FACTION_PACK_GENERAL; i++){ const id = basicPick(); if(id) out.push({id, from:'general'}); }
  return {pulls: out, bonus: null};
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
function trackMapReached(){ try{ const prog = loadConquestProgress(); const mains = mainConquestMaps(); let hi = 0; mains.forEach((m, i)=>{ if(!m.endless   && (prog.completed||[]).some(cid=> cid.indexOf(m.id + ':') === 0)) hi = i; }); return hi; }catch(e){ return 0; } }
function factionTrackPool(){ const fp = FACTION_PACKS[myFactionPackId()]; return fp ? factionPackPool(fp, 'own') : []; }
function factionReceived(st){ st = st || loadFactionPool(); return Math.max(0, +st.received || 0); }
function factionRarityOpen(rarity, ctx){
  if(roadNever(rarity)) return false;
  const g = FACTION_RARITY_GATES[factionRarityKey(rarity)]; if(!g) return false;
  const map = ctx && ctx.map != null ? ctx.map : trackMapReached();
  if(!(map >= g.map)) return false;
  if(!g.side) return true;
  if(ctx && Array.isArray(ctx.sides)) return ctx.sides.includes(g.side);
  try{ return typeof conquestMapCleared === 'function' && conquestMapCleared(g.side); }catch(e){ return false; }
}
function factionOpenRarities(ctx){ return Object.keys(FACTION_RARITY_GATES).filter(k=> factionRarityOpen(k, ctx)); }
function noteFactionReceived(n, st){ const own = !st; st = st || loadFactionPool(); st.received = factionReceived(st) + Math.max(0, n|0); if(own) saveFactionPool(st); return st.received; }
function faction2Choice(){ let ch = null; try{ ch = loadFactionChoice(); }catch(e){} return ch === 'hummingbirds' || ch === 'both' ? ch : 'otters'; }
function faction2Copies(d){ return (d && d.rarity || 'common') === 'common' ? 2 : 1; }
function faction2Owed(st, r, choice){ const out = {}, defs = getCardDefs(); faction2TrackAhead(r || faction2Reached(st), choice).forEach(e=>{ out[e.id] = (out[e.id] || 0) + faction2Copies(defs[e.id]); }); return out; }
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
function saveFactionPool(st){ try{ localStorage.setItem(FACTION_POOL_KEY, JSON.stringify(st)); }catch(e){} }
function rarityClass(r){ r = r || 'common'; return (r === 'common' || r === 'uncommon' || r === 'rare') ? r : (r === 'starter' ? 'common' : 'high'); }
function factionTakeOut(st, id){ st.left[id] -= 1; st.collected = (st.collected|0) + 1; st.given = st.given || {}; st.given[id] = (st.given[id] || 0) + 1; noteFactionReceived(1, st); }
function cardRewardTokens(node){ return ((node && node.rewardTokens) || []).filter(t=> REWARD_TOKENS[t] && !REWARD_TOKENS[t].item); }
function grantRewardTokens(node){ const out = []; cardRewardTokens(node).forEach(t=>{ const id = REWARD_TOKENS[t].run(); if(id) out.push(id); }); return out; }
function saveNodeField(mapId, nodeKey, field, value){
  const e = nodePatchFor(mapId);
  if(isAddedNode(mapId, nodeKey)) e.added = e.added.map(n=> n.key === nodeKey ? Object.assign({}, n, {[field]: value}) : n);
  else e.patches[nodeKey] = Object.assign({}, e.patches[nodeKey] || {}, {[field]: value});
  nodeEdits[mapId]._localAt = Date.now(); persistNodeEdits(); applyNodeEdits(); try{ publishNodeEdits(mapId); }catch(e){}
}
function journeysOpen(){ if(JOURNEYS_HIDDEN && !journeysAdminOnly()) return false; const i = mainConquestMaps().findIndex(m=> m.id === 'ml'); try{ return i >= 0 && isMapUnlocked(mainConquestMaps()[i], loadConquestProgress()); }catch(e){ return false; } }
function journeyStepFor(mapId, nodeKey){ const st = loadJourneys(); return Object.keys(SUBFACTION_JOURNEYS).find(k=>{ const j = SUBFACTION_JOURNEYS[k], n = st[k]|0, step = j.steps[n]; return step && step[0] === mapId && step[1] === nodeKey; }) || null; }
function subfactionTrackPool(id){ const fp = FACTION_PACKS[id]; return fp ? factionPackPool(fp, 'own') : []; }
function saveFreePacks(o){ try{ localStorage.setItem(FREE_PACKS_KEY, JSON.stringify(o)); }catch(e){} }
function grantFreePack(id, n, opts){ const out = [];
  for(let i = 0; i < (n||1); i++){ const c = creditFreePack(id); if(!c){ const o = loadFreePacks(); o[id] = (o[id]|0) + 1; saveFreePacks(o); continue; } out.push(c); if(!(opts && opts.silent)) queuePackReveal(c.pack, c.o); }
  return out; }
function rewardPackBoosterHTML(info, cls){ return info ? boosterHTML({id:info.id, name:info.name.replace(/^Free /, ''), icon:info.icon, tint:info.tint}, cls) : ''; }
function grantMapFreePack(mapId, nodeKey, isFirstClear){
  if(!isFirstClear) return null;
  { const m0 = CONQUEST_MAPS.find(m=> m.id === mapId), n0 = m0 && m0.nodes.find(n=> n.key === nodeKey); if(n0 && n0.firstPack){
    if(!armouryOpen()){ holdPackForArmoury({kind:'free', id:n0.firstPack}); return {held:true, id:n0.firstPack}; }
    grantFreePack(n0.firstPack, 1); return n0.firstPack; } }
  const idx = mainConquestMaps().findIndex(m=> m.id === mapId); if(idx < 0) return null;
  const pid = MAP_FREE_PACKS[idx], map = mainConquestMaps()[idx];
  if(mapRewardNodeKey(map) === nodeKey) try{ lastMapEndPacks = grantMapEndPacks(idx); }catch(e){ lastMapEndPacks = null; }
  if(!pid || mapRewardNodeKey(map) !== nodeKey) return null;
  if(idx > 20) setDialogueFlag('boss:pack' + idx, true);
  grantFreePack(pid, 1);
  return pid;
}
function mapEndPackId(idx){ const t = packTierOfMapNumber(Math.max(0, idx)) || 1, ids = Object.keys(PACK_TIER_POOL).filter(id=> PACK_TIER_POOL[id] <= t).sort((a, b)=> PACK_TIER_POOL[b] - PACK_TIER_POOL[a]);
  let have = null; try{ have = new Set(getShopPacks().map(p=> p.id)); }catch(e){} return ids.find(id=> !have || have.has(id)) || 'bronze'; }
function grantMapEndPacks(idx){
  if(!MAP_END_PACKS) return null; const map = mainConquestMaps()[idx]; if(!map) return null;
  const refs = mapEndPackRefs(map.id, map.nodes.find(n=> n.key === mapRewardNodeKey(map)));
  if(!armouryOpen()){ refs.forEach(holdPackForArmoury); return refs; }
  refs.forEach(ref=>{ if(ref.kind === 'end') grantEndPack(ref.id); else grantFactionPack(myFactionPackId(), 1); });
  return refs;
}
function endPackOf(id){ const p = getShopPacks().find(x=> x.id === id); return p ? Object.assign({}, p, {cards: MAP_END_PACK_CARDS, metal:0, kroon:0, endReward:true, name: p.name  }) : null; }
function openFreePack(id){
  const busy = document.getElementById('packOpenOverlay'); if(busy && !busy.hidden) return false;
  const inv = loadFreePacks(); if(!((inv[id]|0) > 0)) return false;
  const c = creditFreePack(id); if(!c) return false;
  inv[id] = (inv[id]|0) - 1; saveFreePacks(inv);
  queuePackReveal(c.pack, c.o);
  return true;
}
function baseCardBossGrowth(node, isFirstClear){
  if(!isFirstClear || !node) return null;
  const kind = baseKind(node.kind||'skirmish'), out = {levels:[], copies:[], dust:0, dustSlots:[]};
  if(['boss','finalboss','raidboss'].includes(kind)){
    const ids = deckBaseCardIds().filter(id=> getCardLevel(id) < playerLevelCap(id)).sort((a, b)=> getCardLevel(a) - getCardLevel(b));
    const maxed = deckBaseCardIds().filter(id=> getCardLevel(id) >= playerLevelCap(id));
    for(let i = 0; i < BASE_GROWTH_PER_BOSS; i++){
      const id = ids[i];
      if(id){ const L = getCardLevel(id); myCardLevels[id] = L + 1; out.levels.push({id, to:L + 1}); }
      else { const c = levelUpCostRaw(5, 'otter-kit'), d = Math.max(1, c.dust); out.dust += d; out.dustSlots.push({id: maxed[out.dustSlots.length % Math.max(1, maxed.length)] || null, dust:d}); }
    }
    if(out.levels.length) saveCardLevels();
  } else if(kind === 'elite'){
    const ids = deckBaseCardIds();
    if(ids.length){ const id = ids[Math.floor(Math.random()*ids.length)]; unlockCardForPlayer(id, 'baseGrowth'); out.copies.push(id); }
    else { const d = duplicateValue('otter-kit').dust || 20; out.dust += d; out.dustSlots.push({id:null, dust:d}); }
  } else return null;
  if(out.dust) grantCurrency('dust', out.dust);
  return (out.levels.length || out.copies.length || out.dust) ? out : null;
}
function packPressFeedback(pack, faceK){
  let ov = document.getElementById('packOpenOverlay'); if(!ov){ ov = document.createElement('div'); ov.id = 'packOpenOverlay'; document.body.appendChild(ov); }
  document.documentElement.classList.add('po2-open');
  const a = packCoverArt(pack, faceK) || packCoverArt(pack);
  ov.className = 'pack-open-overlay po2'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Opening ' + pack.name);
  ov.innerHTML = `<div class="po2-top"><span class="po2-count">${escapeHtml(pack.name)}</span></div><div class="po2-stage"><div class="po2-pile-wrap"><div class="po2-pack is-pending" id="poPack"><span class="po2-shadow" aria-hidden="true"></span><div class="po2-body"><div class="po2-art" style="${a ? `background-image:url('${escapeAttr(a)}')` : ''}"></div><div class="po2-label"><span class="po2-ico">${pack.icon}</span><b>${escapeHtml(pack.name)}</b></div></div></div></div></div>`;
  ov.hidden = false; document.documentElement.classList.add('po2-open');
}
function buyPack(packId, btnEl, qty, opts){
  qty = Math.max(1, qty|0 || 1);
  const busy = document.getElementById('packOpenOverlay'); if(busy && !busy.hidden) return;
  let pack = shopPacksAll().find(p=>p.id===packId);
  const wander = !!(opts && opts.wanderer);
  if(wander){ const ws = wandererState(); if(!pack || !ws.found || ws.bought){ if(btnEl) denyShake(btnEl); return; } pack = Object.assign({}, pack, {cost: wandererDealCost(pack)}); qty = 1; }
  if(pack && pack.id === MYSTERY_PACK_ID && !pack.anytime) qty = Math.min(qty, mysteryPacksLeft());
  if(!pack || !qty || !packOnSale(pack) || !isSignedIn() || !canAffordPacks(pack, qty)){ if(btnEl) denyShake(btnEl); return; }
  if(!packPoolReady(pack)){ showToast(TX('toast.this-pack-has-only-card-you', {v1: packCardPool(null, pack.pool||1).length, v2: packCardPool(null, pack.pool||1).length===1?'':'s'}), 'error'); if(btnEl) denyShake(btnEl); return; }
  const faceK0 = Math.floor(Math.random() * 8);
  packPressFeedback(pack, faceK0);
  try{ SoundKit.coinRegister(); }catch(e){}
  let ran = false;
  const run = ()=>{
    if(!packOnSale(pack) || !isSignedIn() || !canAffordPacks(pack, qty) || (wander && (wandererState().bought || !wandererState().found))){ packPressClose(); return; }
    const opened = [];
    if(qty > 1){ const c = packSetCost(pack, qty); myCurrencies.gold -= c.gold; myCurrencies.gems -= c.gems; }
    for(let i=0; i<qty; i++){ const o = purchasePackOnce(pack, qty > 1); if(!o) break; opened.push(o); }
    saveCurrencies();
    if(opened.some(o=> o.leveledId)) saveCardLevels();
    if((pack.pool||1) !== 99) opened.forEach(()=>{ const pc = rollPackCastle(); if(pc){ const ch = CHARACTER_DEFS[pc.id]; setTimeout(()=>{ try{ showToast(`🏰 ${pc.kind === 'new' ? TX('toast.a-new-castle-in-the-pack') : TX('toast.a-spare-castle')}: ${ch.icon} ${ch.name}!`, 'ok'); }catch(e){} }, 2500); } });
    try{ bumpQuestCounter('packsOpened', opened.length); }catch(e){}
    if(pack.id === MYSTERY_PACK_ID && !pack.anytime && opened.length) noteMysteryBought(opened.length);
    if(wander && opened.length){ const ws = wandererState(); ws.bought = true; saveWandererState(ws); const wb = document.querySelector('[data-wander-buy]'); if(wb){ wb.outerHTML = '<button type="button" class="btn" disabled>Bought today</button>'; } }
    refreshShopAfford();
    try{ if((pack.pool||1)===99) setTimeout(()=>{ try{ SoundKit.mysteryBoing(); }catch(e){} }, 380); }catch(e){}
    if(!opened.length){ packPressClose(); return; }
    if(opened[0] && opened[0].faceK == null) opened[0].faceK = faceK0;
    Promise.resolve(openPackAnimation(pack, opened, {bundle: qty > 1 ? qty : 0, buyAgain: wander || !opened.length ? null : {packId: pack.id, qty}})).catch(e=>{ console.error('[Bramblewood] pack opener did not load', e); packPressClose(); });
  };
  const go = ()=>{ if(ran) return; ran = true; try{ run(); }catch(e){ console.error('[Bramblewood] pack buy', e); packPressClose(); } };
  if(document.hidden) setTimeout(go, 0); else { requestAnimationFrame(()=> setTimeout(go, 0)); setTimeout(go, 1500); }
}
function holdToDo(btn, done){
  let t0 = 0, raf = 0;
  const set = p=> btn.style.setProperty('--hold', p), off = ()=>{ t0 = 0; cancelAnimationFrame(raf); btn.classList.remove('is-holding'); };
  const frame = ()=>{ const p = Math.min(1, (performance.now() - t0) / HOLD_MS); set(p); if(p < 1) raf = requestAnimationFrame(frame); else { off(); done(); } };
  const start = ()=>{ if(t0) return; t0 = performance.now(); btn.classList.add('is-holding'); raf = requestAnimationFrame(frame); };
  const end = ()=>{ if(!t0) return; off(); set(0); denyShake(btn); };
  let pressed = 0;
  btn.addEventListener('pointerdown', e=>{ if(e.button) return; pressed = 1; try{ btn.setPointerCapture(e.pointerId); }catch(_){} start(); });
  btn.addEventListener('pointerup', end); btn.addEventListener('pointercancel', end); btn.addEventListener('contextmenu', e=> e.preventDefault());
  btn.addEventListener('keydown', e=>{ if(e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); if(e.repeat) return; start();
    const eat = x=>{ if(x.key !== e.key) return; x.preventDefault(); if(x.type === 'keyup'){ removeEventListener('keydown', eat, true); removeEventListener('keyup', eat, true); end(); } }; addEventListener('keydown', eat, true); addEventListener('keyup', eat, true); });
  btn.addEventListener('blur', end);
  btn.addEventListener('click', ()=>{ if(!pressed) done(); pressed = 0; });
}
function guildNameProblem(raw, current){
  const name = String(raw == null ? '' : raw).trim().replace(/\s+/g, ' '), n = Array.from(name).length;
  if(n < GUILD_NAME_MIN || n > GUILD_NAME_MAX) return {name, err: TX('ui.guild-name-length', {min: GUILD_NAME_MIN, max: GUILD_NAME_MAX, n})};
  if(current != null && name === String(current)) return {name, err: TX('ui.guild-name-unchanged')};
  return {name, err: ''};
}
async function renameGuild(guildId, rawName, currentName){
  if(!sbClient || !cloudUserId) return {error: TX('net.guild-rename-sign-in')};
  const chk = guildNameProblem(rawName, currentName); if(chk.err) return {error: chk.err};
  if(renameTickets() < 1) return {error: TX('ui.guild-rename-no-ticket', {price: RENAME_TICKET_PRICE})};
  let res;
  try{ res = await sbClient.rpc('rename_guild', {p_guild: guildId, p_name: chk.name}); }catch(e){ return {error: TX('net.guild-rename-failed', {err: netErrText(e)})}; }
  const { data, error } = res || {};
  if(error){
    if(guildRenameRpcMissing(error)) return {error: TX('net.guild-rename-not-on'), notOn: true};
    const m = String(error.message || '');
    if(error.code === '23505' || /name_taken|duplicate|unique/i.test(m)) return {error: TX('net.guild-name-taken')};
    if(error.code === '42501' || /not_owner/i.test(m)) return {error: TX('net.guild-rename-not-owner')};
    if(/bad_length|guilds_name_len/i.test(m)) return {error: TX('ui.guild-name-length', {min: GUILD_NAME_MIN, max: GUILD_NAME_MAX, n: Array.from(chk.name).length})};
    return {error: TX('net.guild-rename-failed', {err: netErrText(error)})};
  }
  spendRenameTicket();
  return {ok: true, name: (typeof data === 'string' && data) ? data : chk.name};
}
function guildBrambleHpPct(){ return GuildM ? GuildM.brambleHpPct(guildRaidLevels().levels) : 0; }
function guildRaidBonusText(){ const pct = guildBrambleHpPct(); if(!pct) return ''; return TX('ui.gskill-raid-bonus', {pct}) + (guildRaidLevels().preview ? ' ' + TX('ui.gskill-admin-tag') : ''); }
function guildSkillText(s){
  switch(s.id){
    case 'rooted_walls': return {name: TX('ui.gskill-rooted-walls-name'), desc: TX('ui.gskill-rooted-walls-desc', {pct: s.perLevel})};
    case 'sharp_thorns': return {name: TX('ui.gskill-sharp-thorns-name'), desc: TX('ui.gskill-sharp-thorns-desc')};
    case 'second_wind': return {name: TX('ui.gskill-second-wind-name'), desc: TX('ui.gskill-second-wind-desc')};
    case 'sap_return': return {name: TX('ui.gskill-sap-return-name'), desc: TX('ui.gskill-sap-return-desc')};
    case 'guild_chest': return {name: TX('ui.gskill-guild-chest-name'), desc: TX('ui.gskill-guild-chest-desc')};
    case 'ally_banners': return {name: TX('ui.gskill-ally-banners-name'), desc: TX('ui.gskill-ally-banners-desc')};
    case 'seed_satchel': return {name: TX('ui.gskill-seed-satchel-name'), desc: TX('ui.gskill-seed-satchel-desc')};
  }
  return {name: s.id, desc: ''};
}
function savePersonal(p){ try{ localStorage.setItem(PERSONAL_KEY, JSON.stringify(p)); }catch(e){} try{ livePushProgress(true); }catch(e){} }
function collectionStats(){
  const defs = getCardDefs();
  const ids = Object.keys(defs).filter(id=> { const d = defs[id]; return d && !d.token && !d.test && !d.hero && d.cardType !== 'materia' && !isHofVariant(d) && !d.derivedFrom && !(SPELLS_SHELVED && d.cardType === 'spell'); });
  const owned = ids.filter(id=> (!defs[id].locked && !isCardHiddenForPlayer(defs[id])) || (myCardCopies[id]||[]).length);
  const levelSum = owned.reduce((t, id)=> t + getCardLevel(id), 0);
  const SKINS_PER_CARD = 2;
  const skins = owned.length + owned.filter(id=> (myCardCopies[id]||[]).some(c=> c && c.foil)).length;
  return {total: ids.length, owned: owned.length, levelSum, levelMax: ids.length*10, skins, skinTotal: ids.length*SKINS_PER_CARD};
}
function res3LevelRewardIcon(k){ if(k === 'leaves') return '🍁';   return k === 'card' ? '🃏' : k === 'faction' ? ((FACTION_PACKS[myFactionPackIdSafe()] || {}).icon || '🦦') : ((getShopPacks().find(p=> p.id === res4LevelPackId(k)) || {}).icon || '📦'); }
function res3LevelRewardName(k){ if(k === 'card') return TX('ui.res3-lt-card'); if(k === 'faction') return (FACTION_PACKS[myFactionPackIdSafe()] || {}).name || TX('ui.res3-lt-faction');
  if(k === 'leaves') return TX('ui.res4-lt-leaves', {gold: RES4_LEVEL_LEAVES.gold, dust: RES4_LEVEL_LEAVES.dust});
  const p = getShopPacks().find(x=> x.id === res4LevelPackId(k)); return p ? p.name : k; }
function myFactionPackIdSafe(){ try{ const f = loadFactionChoice(); return f === 'hummingbirds' ? 'hummingbird' : 'otter'; }catch(e){ return 'otter'; } }
function res4MonthName(key){ try{ const [y, m] = String(key).split('-').map(Number); return new Date(y, m - 1, 1).toLocaleString(undefined, {month:'long'}); }catch(e){ return key; } }
function res4TrailOnNotice(rank, claimedToday){
  const st = res4TrailState(); res4TrailEarn(st, TRAIL_NOTICE_PTS[rank] || TRAIL_NOTICE_PTS.C, 'ui.res4-why-notice', {rank});
  TRAIL_DAY_TIERS.forEach((t, i)=>{ if(claimedToday >= t.notices && !st.dayTiers.includes(i)){ st.dayTiers.push(i); res4TrailEarn(st, t.pts, 'ui.res4-why-day', {n: i + 1}); } });
}
function res4TrailOnCounter(counter, q){
  const st = res4TrailState();
  if(counter === 'wins' && st.winDay !== st.day){ st.winDay = st.day; res4TrailEarn(st, TRAIL_FIRST_WIN, 'ui.res4-why-win'); }
  res4TrailPayChallenges(st, q);
}
function res4TrailChallengeLabel(c){ return TX(c.label, {n: c.goal}); }
function res4TrailNoteDeckWin(deckId){
  if(!deckId) return; const st = res4TrailState(); if(st.decks.includes(deckId)) return;
  st.decks.push(deckId); res4TrailSave(st); bumpQuestCounter('decksWon', 1);
}
function res4TrailRewardParts(r){
  const out = [], cur = k=> (CURRENCY_META[k] || {});
  ['gold', 'dust', 'kibble', 'metal'].forEach(k=>{ if(r[k]) out.push({k, icon: k === 'gold' ? '🍁' : cur(k).glyph || '', n: r[k], name: r[k] + ' ' + (window.i18 ? i18(cur(k).label || k) : (cur(k).label || k))}); });
  if(r.kit) out.push({k:'kit', icon:'🧰', n: r.kit, name: TX('ui.res4-rw-kit', {n: r.kit})});
  if(r.capsule) out.push({k:'capsule', icon:'🔋', n: 0, name: TX('ui.res4-rw-capsule', {n: ENERGY_CAPSULE_AMOUNT})});
  if(r.ticket) out.push({k:'ticket', icon:'🎫', n: 0, name: TX('ui.res4-rw-ticket')});
  if(r.pack){ const p = getShopPacks().find(x=> x.id === res4PackTierId()) || {}; out.push({k:'pack', icon: p.icon || '📦', n: 0, name: TX('ui.res4-rw-pack', {name: p.name || ''})}); }
  if(r.faction){ const f = FACTION_PACKS[myFactionPackIdSafe()] || {}; out.push({k:'faction', icon: f.icon || '🦦', n: 0, name: f.name || TX('ui.res3-lt-faction')}); }
  if(r.chest){ const p = getShopPacks().find(x=> x.id === 'silver') || {}; out.push({k:'chest', icon: p.icon || '🐚', n: 0, name: TX('ui.res4-rw-chest', {name: p.name || ''})}); }
  if(r.title) out.push({k:'title', icon:'🏷️', n: 0, name: TX('ui.res4-rw-title')});
  return out;
}
function res4TrailGrantPack(kind){
  if(!armouryOpen()){ holdPackForArmoury({kind:'res4trail', id: kind}); return; }
  if(kind === 'faction'){ grantFactionPack(myFactionPackId(), 1); return; }
  const base = getShopPacks().find(p=> p.id === (kind === 'chest' ? 'silver' : res4PackTierId())); if(!base) return;
  const name = kind === 'bonus' ? TX('ui.res4-trail-chest') : TX('ui.res4-tr-pack-name', {name: base.name});
  const pack = Object.assign({}, base, {cards: kind === 'chest' ? 5 : 3, metal:0, kroon:0, endReward:true, name});
  const o = purchasePackOnce(pack, true, {newFirst: true, gated: true}); if(!o) return;
  saveCurrencies(); if(o.leveledId) saveCardLevels(); try{ bumpQuestCounter('packsOpened', 1); }catch(e){}
  queuePackReveal(pack, o);
}
function res4TrailClaimChest(){
  const st = res4TrailState(); if((st.chests || 0) >= res4TrailChestsReached(st.pts)) return false;
  st.chests = (st.chests || 0) + 1; res4TrailSave(st); res4TrailGrantPack('bonus'); try{ res4TrailRefreshBadges(); }catch(e){} return true;
}
function res4TrailClaimAll(){
  const st = res4TrailState(), out = {}; for(let t = 1; t <= res4TrailTier(st.pts); t++){ if(st.claimed.includes(t)) continue; const c = res4TrailClaim(t) || {}; Object.entries(c).forEach(([k, v])=> out[k] = (out[k] || 0) + v); }
  while(res4TrailClaimChest()){} return out;
}
function res4TrailStopHTML(t, st, reached){
  const parts = res4TrailRewardParts(TRAIL_FREE[t - 1] || {}), got = st.claimed.includes(t), ready = t <= reached && !got;
  const label = parts.map(p=> p.name).join(' + '), state = got ? 'is-got' : ready ? 'is-ready' : t <= reached + 1 ? 'is-next' : 'is-ahead';
  const big = [5, 10, 15, 20, 25, 30].includes(t);
  return `<button type="button" class="tr-stop ${state}${big ? ' is-big' : ''}${res4TrailPick === t ? ' is-picked' : ''}" data-tr-tier="${t}" style="grid-column:${t + 1}" title="${escapeAttr(TX('ui.res4-tr-tier', {n: t}) + ': ' + label)}" aria-label="${escapeAttr(TX('ui.res4-tr-tier', {n: t}) + ': ' + label + (got ? ' · ' + TX('ui.res4-tr-got') : ready ? ' · ' + TX('ui.res4-tr-claim') : ''))}">
    <span class="tr-stop-ico" aria-hidden="true">${parts.map(p=> `<i>${p.icon}</i>`).join('')}</span>${parts[0] && parts[0].n ? `<b class="tr-stop-n" aria-hidden="true">${parts[0].n}</b>` : ''}${got ? '<span class="tr-tick" aria-hidden="true">✓</span>' : ''}</button>`;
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
function adminWipeProgress(){ try{ Object.keys(localStorage).filter(k=> /^(bramblewood|bw_)/.test(k) && !DEVICE_SETTING_KEYS.test(k) && !RESET_KEEP.test(k)).forEach(k=> localStorage.removeItem(k)); sessionStorage.clear(); }catch(e){}
  try{ localStorage.setItem(PROGRESS_SHRINK_OK_KEY, '1'); }catch(e){} }
function adminResetAll(){ adminWipeProgress(); location.reload(); }
function adminResetCodex(){
  try{ localStorage.removeItem(SEEN_KEY); localStorage.removeItem(DISCOVERED_KEY); }catch(e){}
  mySeenCardIds = new Set(); myDiscoveredCardIds = new Set(); try{ localStorage.setItem(SEEN_KEY, '[]'); }catch(e){}
  showToast('📖 The Codex forgot every card you had seen. Cards you own still show.', 'ok');
}
function adminResetToMap(n){
  n = Math.max(0, Math.floor(+n || 0)); const fac = loadFactionChoice();
  adminWipeProgress();
  try{ localStorage.setItem(PENDING_MAP_RESET_KEY, JSON.stringify({n, fac})); }catch(e){}
  location.reload();
}
function ui17ResetKeys(keys){ return keys.filter(k=> /^(bramblewood|bw_)/.test(k) && !DEVICE_SETTING_KEYS.test(k) && !UI17_RESET_KEEP.test(k)); }
function socialErrText(err){
  const raw = (err && (err.message || err.details)) || '';
  if(/relation .* does not exist|could not find the function|schema cache/i.test(raw)) return 'Friends & Market aren’t switched on yet — the database update still needs to be applied.';
  return raw || 'Something went wrong — try again.';
}
async function net1RefreshFriendsSeen(force){
  if(!sbClient || !Social.ready || (!force && Date.now() - (Social.seenAt || 0) < 60000)) return;
  Social.seenAt = Date.now();
  const ids = socialBuckets().friends.map(f=> f.other.id).filter(Boolean);
  try{
    for(let i = 0; i < ids.length; i += 100){
      const { data, error } = await sbClient.from('profiles').select('id, last_seen_at').in('id', ids.slice(i, i + 100));
      if(error) return;
      (data || []).forEach(p=>{ const c = Registry.users._cache.get(p.id); if(c) c.last_seen_at = p.last_seen_at; });
    }
  }catch(e){ return; }
  Social.online = net1OnlineFromSeen(ids.map(id=> Registry.users._cache.get(id)), Date.now());
  if(currentTab==='friends') renderFriendsListOnly();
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
function saveNpcFriends(a){ try{ localStorage.setItem(NPC_FRIENDS_KEY, JSON.stringify(a)); }catch(e){} }
function friendsExtrasHTML(realFriends){
  const mine = loadNpcFriends(), offer = NPC_FRIEND_PICKS.filter(p=> !mine.includes(p.who));
  const nobody = !realFriends && !mine.length;
  const woodland = mine.length ? `<section class="fr-section"><h3>Woodland friends <span class="fr-count">${mine.length}</span></h3>${mine.map(k=> npcFriendRowHTML(k, true)).join('')}</section>` : '';
  const suggest = offer.length && !realFriends ? `<section class="fr-section fr-suggest ${nobody && !npcSuggestRevealed ? 'is-waiting' : ''}" id="frSuggest" ${nobody && !npcSuggestRevealed ? 'hidden' : ''}>
      <h3>${nobody ? 'No one yet? These folk would like a friend' : 'More folk to befriend'}</h3>${offer.slice(0, 4).map(p=> npcFriendRowHTML(p.who, false)).join('')}</section>` : '';
  const seen = new Set(), recent = loadRecentOpponents().map((o, i)=> Object.assign({i}, o)).filter(o=>{ const n = (o.name || '').trim(); if(!n || seen.has(n)) return false; seen.add(n); return true; }).slice(0, 6);
  const defs = getCardDefs();
  const recentSec = `<section class="fr-section fr-recent"><h3>🕑 Recently played</h3>${recent.length ? recent.map(o=>{ const top = Object.keys(o.deck || {}).sort((a, b)=> o.deck[b] - o.deck[a]).slice(0, 4).map(id=> defs[id] ? defs[id].icon : '').join('');
      return `<div class="fr-row"><div class="fr-avatar" aria-hidden="true">${escapeHtml((o.name || '?').trim().charAt(0).toUpperCase())}</div>
        <div class="fr-main"><div class="fr-name">${escapeHtml(o.name || 'Opponent')}</div><div class="fr-sub"><span class="ro-res ${o.result || ''}">${o.result==='win' ? 'Won' : o.result==='loss' ? 'Lost' : 'Draw'}</span> · ${escapeHtml(RECENT_OPP_MODE_LABEL[o.mode] || o.mode || '')} · ${relTime(new Date(o.at || Date.now()).toISOString())} <span aria-hidden="true">${top}</span></div></div>
        <div class="fr-actions"><button type="button" class="btn small ghost" data-fr-ro="${o.i}">🃏 Deck</button></div></div>`; }).join('')
    : '<p class="fr-empty">Nobody yet. The players and decks you face show up here.</p>'}</section>`;
  return woodland + suggest + recentSec;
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
function renderFriends(){
  const root = document.getElementById('view-friends'); if(!root) return;
  if(!isSignedIn()){
    root.innerHTML = `<div class="panel fr-panel"><h2>👥 Friends</h2><p class="panel-sub">Add friends, see who’s online, and invite them to private matches.</p><button type="button" class="btn primary" id="frSignInBtn">Sign in to use Friends</button>
      <div id="frExtras">${friendsExtrasHTML(0)}</div></div>`;
    document.getElementById('frSignInBtn').onclick = ()=> requireSignIn('to use Friends', ()=>{ switchTab('friends'); });
    wireFriendsExtras(root);
    return;
  }
  if(!Social.ready){
    const notReady = !Social.checked ? '<p class="panel-sub">Connecting…</p>'
      : Social.initError==='network' ? netErrorHTML(TX('net.friends-failed'), 'friends', ()=>{ Social.checked = false; Social.initError = null; renderFriends(); })
      : '<p class="panel-sub">Friends aren’t switched on yet — the database update still needs to be applied.</p>';
    root.innerHTML = `<div class="panel fr-panel"><h2>👥 Friends</h2>${notReady}<div id="frExtras">${friendsExtrasHTML(0)}</div></div>`;
    wireFriendsExtras(root);
    if(!Social.checked) socialInit().then(()=>{ if(currentTab==='friends') renderFriends(); });
    return;
  }
  socialLive(); cloudLook(10000);
  net1RefreshFriendsSeen();
  root.innerHTML = `<div class="panel fr-panel">
      <div class="fr-head"><h2>👥 Friends</h2>
        <div class="fr-code" title="Share this so friends can add you">Your code <b id="frMyCode">${escapeHtml(Social.myCode||'——')}</b> <button type="button" class="btn small ghost" id="frCopyCode">Copy</button></div></div>
      <form class="fr-search" id="frSearchForm" role="search">
        <input data-text-filter autocomplete="off" type="search" id="frSearchInput" placeholder="Friend code or player name" value="${escapeAttr(Social.searchTerm)}" aria-label="Friend code or player name">
        <button type="submit" class="btn primary">Search</button>
      </form>
      <div id="frSearchResults">${searchResultsHTML()}</div>
      <div id="frLists">${friendsListHTML()}</div>
      ${Social.outgoingInvite ? `<div class="fr-waiting" id="frWaiting">⏳ Waiting for <b>${escapeHtml(((Registry.users._cache.get(Social.outgoingInvite.to_id)||{}).display_name)||'your friend')}</b> to accept… <button type="button" class="btn small ghost" id="frCancelInvite">Cancel invite</button></div>` : ''}
      <div id="frExtras">${friendsExtrasHTML(socialBuckets().friends.length)}</div>
    </div>`;
  wireFriends();
  wireFriendsExtras(root);
}
function renderFriendsListOnly(){ const el = document.getElementById('frLists'); if(el){ el.innerHTML = friendsListHTML(); } }
async function socialRemove(otherId){
  const r = Social.rows.find(r=> (r.requester_id===otherId && r.addressee_id===cloudUserId) || (r.addressee_id===otherId && r.requester_id===cloudUserId));
  if(!r) return;
  const { error } = await sbClient.from('friendships').delete().eq('id', r.id); if(error) throw error;
}
async function onMyInviteUpdated(inv){
  if(!inv || !Social.outgoingInvite || inv.id!==Social.outgoingInvite.id || inv.status==='pending') return;
  Social.outgoingInvite = null; clearTimeout(myInvitePoll);
  const name = ((Registry.users._cache.get(inv.to_id)||{}).display_name) || 'Your friend';
  if(inv.status==='accepted' && inv.match_id){
    let row = null;
    for(let i = 0; i < 2 && !row; i++){ try{ ({ data: row } = await sbClient.from('live_matches').select('*').eq('id', inv.match_id).maybeSingle()); }catch(e){ row = null; } }
    if(row){ showToast(TX('toast.accepted-match-starting', {name}), 'ok'); switchTab('play'); await enterLiveMatch(row); return; }
    showToast(TX('toast.accepted-but-match-failed', {name}), 'error');
  }
  if(inv.status==='declined') showToast(TX('toast.declined-the-invite', {name}));
  if(inv.status==='expired') showToast(TX('toast.your-invite-expired'));
  if(currentTab==='friends') renderFriends();
}
async function cancelMyInvite(){
  const inv = Social.outgoingInvite; if(!inv) return;
  Social.outgoingInvite = null; clearTimeout(myInvitePoll);
  let err = null;
  try{ ({ error: err } = await sbClient.rpc('cancel_match_invite', {p_id: inv.id})); }catch(e){ err = e; }
  if(err){ Social.outgoingInvite = inv; pollMyInvite(); showToast(TX('toast.couldn-t-cancel-the-invite', {err: netErrText(err)}), 'error'); }
  if(currentTab==='friends') renderFriends();
}
function marketCurrencies(){ return Object.keys(CURRENCY_META).filter(k=> k==='gold' || k==='gems').map(k=> Object.assign({id:k}, CURRENCY_META[k])); }
function marketNet(price){ return Math.max(1, Math.floor((Math.floor(Number(price)||0) * Math.round((1-MARKET_FEE)*100)) / 100)); }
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
function marketGrantBought(l, data){
  const esc = marketEscrowOf(data), n0 = (myCardCopies[l.card_id] || []).length, h0 = loadPitchHeld().length;
  unlockCardForPlayer(l.card_id, 'market', esc ? {shiny: !!esc.s} : undefined);
  if(esc) return marketTakeCopy(l.card_id, esc, n0, h0);
  const c = myCardCopies[l.card_id]; if(l.foil && c && c.length){ c[c.length-1].foil = true; saveCardCopies(); }
}
async function marketClaimProceeds(){
  try{
    const { data, error } = await walletBooked(()=> sbClient.rpc('claim_market_proceeds'), r=> !r.error && (r.data || []).length > 0); if(error) throw error;
    (data||[]).forEach(l=>{ const net = marketNet(l.price); const d = Registry.card(l.card_id); showToast(TX('toast.sold-for', {v1: d?d.name:'a card', net, v3: (CURRENCY_META[l.currency]||{}).label||l.currency}), 'ok'); });
  }catch(e){}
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
function ownedForSale(){
  return Object.keys(myCardCopies).filter(id=> (myCardCopies[id]||[]).length>1 && Registry.card(id) && marketSellIdx(id) >= 0).sort((a,b)=> Registry.card(a).name.localeCompare(Registry.card(b).name));
}
function marketSellHTML(){
  if(!isSignedIn()) return `<p class="fr-empty">Sign in to sell cards.</p><button type="button" class="btn primary" id="mkSignIn">Sign in</button>`;
  const owned = ownedForSale();
  if(!owned.length) return '<p class="fr-empty">You don’t own any cards to sell yet. Cards you win or open in packs show up here.</p>';
  if(!Market.sellId || !owned.includes(Market.sellId)) Market.sellId = owned[0];
  const copies = myCardCopies[Market.sellId]||[]; const d = Registry.card(Market.sellId);
  const inDeck = (myDeckCounts[Market.sellId]||0) > 0 && copies.length<=1;
  return `<form class="mk-sell" id="mkSellForm">
    <label class="inv-label" for="mkSellCard">Card</label>
    <select id="mkSellCard">${owned.map(id=>`<option value="${escapeAttr(id)}" ${id===Market.sellId?'selected':''}>${escapeHtml(Registry.card(id).name)} (×${myCardCopies[id].length})</option>`).join('')}</select>
    <div class="mk-sell-preview">${cardTileHTML(d, {inPlay:true, size:'full'})}</div>
    ${inDeck ? '<p class="inv-deck is-bad">⚠️ This is your only copy and it’s in your deck — selling it removes it from your collection.</p>' : ''}
    <div class="mk-sell-row">
      <label>Price <input type="number" id="mkSellPrice" min="1" max="100000" value="${Market.sellPrice}"></label>
      <label>Currency <select id="mkSellCur">${marketCurrencies().map(c=>`<option value="${c.id}" ${c.id===Market.sellCurrency?'selected':''}>${escapeHtml(c.label)}</option>`).join('')}</select></label>
    </div>
    <p class="tk-hint" id="mkNet">You’ll receive ${marketNet(Market.sellPrice)} after the ${Math.round(MARKET_FEE*100)}% market fee. The card leaves your collection while it’s listed; cancel any time to get it back.</p>
    <button type="submit" class="btn primary">List for sale</button>
  </form>`;
}
function placeOverlay(cls, html, ms){
  const f = document.createElement('div'); f.className = cls; f.setAttribute('aria-hidden','true'); f.innerHTML = html || '';
  document.body.appendChild(f); setTimeout(()=> f.remove(), ms || 900);
}
function goHome(){
  playSubTab = 'conquest';
  switchTab('home');
}
function ui12EnterAfterSignIn(){
  ui12WhenCloudSettles(()=>{
    const splash = document.getElementById('splashScreen');
    if(!isSignedIn() || entranceStarted || !splash || splash.hidden) { try{ renderEntranceAuth(); }catch(e){} return; }
    if(!(myProfile && myProfile.name)){ const g = cloudUserLabel && cloudUserLabel !== cloudUserEmail ? cloudUserLabel.split(' ')[0].slice(0, 24) : '';
      saveMyProfile(Object.assign({}, myProfile || {}, {name: nameLongEnough(g) ? g : 'Woodland Warrior'}));
      if(nameLongEnough(g) && cloudSyncSettled() && sbClient) try{ sbClient.from('profiles').update({display_name: g}).eq('id', cloudUserId).then(()=>{}, ()=>{}); }catch(e){} }
    try{ renderEntranceAuth(); }catch(e){}
    triggerEntranceAnimation();
  });
}
function caveMapCleared(map){ try{ const p = loadConquestProgress(); const f = map.nodes.filter(n=> n.kind!=='tutorial'); return f.length > 0 && f.every(n=> p.completed.includes(conquestNodeId(map.id, n.key))); }catch(e){ return false; } }
function setCaveMask(el, img, comp){ el.classList.add('is-masked'); el.style.webkitMaskImage = el.style.maskImage = img;
  el.style.webkitMaskComposite = comp ? comp.split(', ').map(c=> c === 'add' ? 'source-over' : 'source-in').join(', ') : 'source-in'; el.style.maskComposite = comp || 'intersect'; }
function caveScreenHole(cr, clip){
  const r = clip ? {left: Math.max(cr.left, clip.left), top: Math.max(cr.top, clip.top), right: Math.min(cr.right, clip.right), bottom: Math.min(cr.bottom, clip.bottom)} : cr;
  if(!r || !(r.right - r.left > 0) || !(r.bottom - r.top > 0)) return null;
  const px = v=> v.toFixed(1) + 'px';
  return {img: [`linear-gradient(to bottom, #000 ${px(r.top)}, transparent ${px(r.top)})`, `linear-gradient(to bottom, transparent ${px(r.bottom)}, #000 ${px(r.bottom)})`,
    `linear-gradient(to right, #000 ${px(r.left)}, transparent ${px(r.left)})`, `linear-gradient(to right, transparent ${px(r.right)}, #000 ${px(r.right)})`], comp: ['add', 'add', 'add', 'add']};
}
function caveSeeded(str){ let h = 2166136261 >>> 0; for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ()=>{ h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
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
function ui13MountTorch(canvas, map){
  canvas.querySelectorAll(':scope > .ui13-torch').forEach(e=> e.remove());
  if(!map || map.id !== UI13_TORCH.map || !getCardDefs()[UI13_TORCH.card]) return;
  const pits = [...canvas.querySelectorAll(':scope > .cave-fire')].filter(f=> isFinite(parseFloat(f.style.top))), pit = pits.sort((a, b)=> parseFloat(b.style.top) - parseFloat(a.style.top))[0]; if(!pit) return;
  const x = parseFloat(pit.style.left), y = parseFloat(pit.style.top); if(!isFinite(x) || !isFinite(y)) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'ui13-torch';
  b.style.left = Math.max(3, Math.min(97, x + (x > 90 ? -3.2 : 3.2))).toFixed(2) + '%'; b.style.top = Math.max(6, y - 2.4).toFixed(2) + '%';
  b.dataset.pitNode = pit.dataset.fireNode || '';
  b.innerHTML = '<i class="ut-bracket" aria-hidden="true"></i><i class="ut-stick" aria-hidden="true">🔥</i>';
  canvas.appendChild(b);
  const sync = ()=>{
    if(!b.isConnected) return;
    const taken = ui13TorchTaken(), litNow = pit.classList.contains('is-lit') && !pit.classList.contains('is-out');
    b.classList.toggle('is-taken', taken); b.classList.toggle('is-lit', litNow && !taken);
    b.disabled = !litNow && !taken;
    const tip = taken ? TX('map.ui13-torch-taken') : litNow ? TX('map.ui13-torch-tip') : TX('map.ui13-torch-dark');
    b.title = tip; b.setAttribute('aria-label', tip);
  };
  sync();
  try{ new MutationObserver(sync).observe(pit, {attributes: true, attributeFilter: ['class']}); }catch(e){}
  b.addEventListener('click', e=>{
    e.stopPropagation(); sync(); if(b.disabled) return;
    if(!mapTapGate(b, 1600)) return;
    if(ui13TorchTaken()){ showSpeechBubble(b, TX('map.ui13-torch-taken')); return; }
    if(!(pit.classList.contains('is-lit') && !pit.classList.contains('is-out'))) return;
    setDialogueFlag(UI13_TORCH.flag, true);
    try{ unlockCardForPlayer(UI13_TORCH.card, 'secret'); }catch(err){}
    try{ invalidateCardDefs(); }catch(err){}
    try{ SoundKit.fireIgnite && SoundKit.fireIgnite(); SoundKit.unlock && SoundKit.unlock(); }catch(err){}
    try{ showToast(TX('toast.ui13-torch-got', {name: (getCardDefs()[UI13_TORCH.card] || {}).name || 'Torch'}), 'ok'); }catch(err){}
    sync();
  });
}
function rainChanceFor(mapId, season){
  if(!mapIsOutdoors(mapId)) return 0;
  const b = RAIN_BIOME_CHANCE[MAP_BIOME_OF[mapId]]; return Math.min(.9, (b == null ? .12 : b) * (RAIN_SEASON_MULT[season] || 1));
}
function rainAtRound(seed, mapId, season, round){
  const chance = rainChanceFor(mapId, season), roll = r=> seededRng(((seed >>> 0) ^ Math.imul(r + 1, 0x9e3779b1)) >>> 0)();
  let rain = roll(1) < chance;
  for(let r = 2; r <= round; r++){ const u = roll(r); rain = rain ? u >= .3 : u < chance * .4; }
  return rain;
}
function mapIsOutdoors(mapId){ const k = (typeof ShaderM !== 'undefined' && ShaderM) ? ShaderM.MAP_KIND[mapId] : 0; return k !== 3 && k !== 6; }
function emptyFieldPoint(bf){
  const b = bf.getBoundingClientRect();
  const cards = [...bf.querySelectorAll('.board-card:not(.slot-target):not(.empty-slot):not(.center-slot-empty)')].map(c=> c.getBoundingClientRect()).filter(r=> r.width);
  for(let t = 0; t < 40; t++){
    const x = b.left + b.width*(0.08 + Math.random()*0.84), y = b.top + b.height*(0.15 + Math.random()*0.7);
    if(cards.every(r=> x < r.left - 30 || x > r.right + 30 || y < r.top - 20 || y > r.bottom + 20)) return {x, y, b};
  }
  return null;
}
function setShadersEnabled(on){
  try{ localStorage.setItem(SHADER_KEY, on ? 'on' : 'off'); }catch(e){}
  if(!on){ if(ShaderM) ShaderM.destroyAll(); return; }
  mountEntranceShaders();
  try{ if(currentTab==='home') mountSceneShader(document.querySelector('#view-home .hs-back'), {scale: 0.5, intensity: 0.8});
       if(currentTab==='play' && playSubTab==='conquest' && !matchState && !conquestWorldView) mountMapShader(conquestShaderHost(), conquestSelectedMap); }catch(e){}
}
function maybeSpeakHQ(side, bank, opts){
  if(side!=='A' && side!=='B') return;
  const lines = SPEECH_BANKS[bank]; if(!lines || !lines.length) return;
  const force = !!(opts && opts.force);
  const key = 'hq-'+side;
  const now = Date.now();
  if(!force){
    if(voiceLinesMode() === 'off') return;
    const last = lastSpokeAt.get(key)||0;
    if(now - last < SPEECH_COOLDOWN_MS) return;
    if(Math.random() > SPEECH_CHANCE) return;
  }
  const el = hqTileEl(side); if(!el) return;
  if(!chatterAllow(side, force, force)) return;
  lastSpokeAt.set(key, now);
  const line = lines[Math.floor(Math.random()*lines.length)];
  { const h = {handled:false}; fxHook('castleSpeech', el, line, h); if(!h.handled) showSpeechBubble(el, line); }
  SoundKit.voiceTone(side==='A' ? 1000 : 2000);
}
function barkVoiceFor(d){
  d = d || {}; const arch = d.archetypes || [], sp = d.species || [];
  let v = null; for(const a of arch){ if(BARK_VOICE_BY_ARCH[a]){ v = BARK_VOICE_BY_ARCH[a]; break; } }
  if(!v) for(const s of sp){ if(BARK_VOICES[s]){ v = BARK_VOICES[s]; break; } }
  v = Object.assign({base:360, rate:12, wave:'triangle', spread:.2, formant:2.4}, v || {});
  let h = 0; const id = String(d.id || d.name || ''); for(let i = 0; i < id.length; i++) h = (h*31 + id.charCodeAt(i)) >>> 0;
  v.base = v.base * (0.93 + (h % 15) / 100);
  return v;
}
function barkShow(item){
  const now = Date.now();
  if(now < barkBusyUntil && !(item.forced && !(barkCurrent && barkCurrent.forced))){
    if(!item.forced) return false;
    if(barkQueue.length < 3) barkQueue.push(item);
    setTimeout(barkDrain, barkBusyUntil - now + 60); return true;
  }
  if(item.kind === 'play' && (item.waits = (item.waits || 0) + 1) <= 24 && document.querySelector('.throne-crown')){ setTimeout(()=> barkShow(item), 160); return true; }
  const el = boardCardEl(item.uid);
  if(!el || !el.isConnected){
    if(item.kind === 'play' && item.tries < 8){ item.tries++; setTimeout(()=> barkShow(item), 160); return true; }
    return false;
  }
  if(barkCurrent && barkCurrent.bubble && barkCurrent.bubble.isConnected) barkCurrent.bubble.remove();
  if(!chatterAllow(chatterSideOf(el), item.forced, item.forced)) return false;
  showSpeechBubble(el, item.text, 'is-bark' + (/^\s*\*/.test(item.text) ? ' is-sound' : ''), {hold:BARK_HOLD_S});
  item.bubble = el._bubble; barkCurrent = item; barkBusyUntil = now + BARK_SHOW_MS; lastSpokeAt.set(item.uid, now);
  try{ SoundKit.at(el, ()=> SoundKit.barkBabble(item.text, item.voice)); }catch(e){}
  return true;
}
function removeDragGhost(g){ if(!g) return; const h = g.__host; if(g.isConnected) g.remove(); if(h && h.isConnected) h.remove(); }
function rankSave(s){ try{ localStorage.setItem(RANK_KEY, JSON.stringify(s)); }catch(e){} }
function rankText(sh, place){
  const L = BramblewoodRank.config().ladder;
  if(!sh || sh.placement || sh.lv === 0) return '?';
  if(sh.top) return _t(L.top.name) + (place ? ' #' + place : '');
  return _t(L.names[sh.tier - 1]) + (sh.step ? ' ' + sh.step : '');
}
function rankPtsLabel(pts){ return rankText(BramblewoodRank.rankOf(Math.max(0, pts))); }
function rankPoolRating(){ return rankToRating(rankSeek('collection')); }
function rankTake(kind, s, d){
  const note = d.status === 'unknown' ? 'offline' : d.draw ? 'draw' : d.refused === 'fast' ? 'fast' : d.refused || d.status === 'lapsed' ? 'lapsed' : null;
  const out = note || !d.state ? {note: note || 'lapsed'} : rankOut(kind, rankState(kind, s), d.state, d);
  if(d.state) s[kind] = d.state; delete rankHomeAt[kind]; return rankLast(kind, s, out);
}
function rankGone(kind, s, g){
  const out = g.free ? {note: 'gone-free', n: g.n | 0, max: g.max | 0} : g.delta == null ? {note: 'gone-place'} : {note: 'gone', d: Math.round(g.delta)}; rankLast(kind, s, out);
  try{ showToast(rankNoteText(out), g.free ? 'ok' : 'warn'); }catch(e){}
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
function rankOutHTML(o){
  if(!o) return ''; if(RANK_NOTE[o.note]) return `<span class="rank2-out" role="status">${escapeHtml(rankNoteText(o))}</span>`;
  const a = o.a; if(!a) return '';
  if(!a.lv) return `<span class="rank2-out"><b>${escapeHtml(TX(a.final ? 'ui.rank2-final' : 'ui.rank2-place', {n: a.n | 0, max: a.max | 0}))}</b>${rankPips(a.n, a.max)}</span>`;
  const d = rankNum(o.d), sg = rankSg;
  return `<span class="rank2-out">${rankHex(a.lv)}<b>${escapeHtml(rankText(a))}</b>${d == null ? '' : `<span class="rank2-d ${d >= 0 ? 'raid-rating-up' : 'raid-rating-down'}" aria-label="${escapeAttr(TX('ui.rank2-pts', {n: sg(d)}))}">${d >= 0 ? '▲' : '▼'} <b>${Math.abs(d)}</b></span>`}</span>${
    Array.isArray(o.why) && o.why.length > 1 ? `<span class="rank2-why">${o.why.filter(w=> RANK_WHY[w[0]]).map(w=> `<span>${escapeHtml(_t(TX(RANK_WHY[w[0]])))  } ${sg(Number(w[1]) || 0)}</span>`).join('')}</span>` : ''}`;
}
async function rankHomeLoad(kind){
  if(!rankOnline() || rankHomeAt[kind] === 'busy') return; rankHomeAt[kind] = 'busy'; await rankFlush(kind); const d = await rankCall('rank_home', {p_kind: kind}); rankHomeAt[kind] = Date.now(); rankHomeErr[kind] = !!d.err && !rankMissing;
  if(!d.err){ rankHome[kind] = d; const s = rankLoad(); s.srv = 1; if(d.me && d.me.state) s[kind] = d.me.state; rankSave(s); }
  if(currentTab === 'ranking') renderRanking();
}
function rankBoardHTML(kind, sh){
  const h = rankHome[kind], say = k=> `<div class="empty-hint">${escapeHtml(TX(k))}</div>`;
  if(rankHomeErr[kind] || (!h && typeof navigator !== 'undefined' && navigator.onLine === false)) return netErrorHTML(TX('net.leaderboard-failed'), 'leaderboard', ()=>{ rankHomeErr[kind] = false; rankWaited = false; delete rankHomeAt[kind]; renderRanking(); });
  if(!h) return say('ui.rank2-loading');
  if(rankTab === 'world') return rankRowsHTML(h.world || []);
  return h.group ? rankRowsHTML(h.group.rows || []) : say(sh.placement ? 'ui.rank2-g-place' : 'ui.rank2-g-soft');
}
function rankRunDone(run){
  if(!run || !(run.fights > 0) || run.rank) return; const id = run.id;
  try{ run.rank = rankFinish('expedition', id, Math.max(0, Math.min(10, run.wins | 0)), null, out=>{ expeditionUpdate(s=>{ if(!s.run || s.run.id !== id) return false; s.run.rank = out; return true; }); try{ expeditionOnSaveChanged(); }catch(e){} }); }catch(e){ console.warn('rank', e); }
}
function expSkillText(k, v){ return EXP_KW_N.has(k) ? TX('ui.ex-kw-' + k, {n: v}) : TX('ui.ex-kw-' + k); }
function expIsV4(run){ return !!run && run.v === BramblewoodRogue.ROUND_V; }
__bwLateIn.appl02=1;
