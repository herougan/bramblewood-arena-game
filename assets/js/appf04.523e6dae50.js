
function skillValSuffix(p, v){ return atSkillDefault(p, v) ? '' : valSuffix(v); }
function eng23CrepVals(v){ const n = x=> Math.max(0, Number(x)||0);
  if(Array.isArray(v)) return v.length >= 4 ? [n(v[0]), n(v[1]), n(v[2]), n(v[3])] : [n(v[0]), n(v[1]), n(v[0]), n(v[1])];
  return v === true ? [1, 0, 0, 1]   : [n(v), 0, n(v), 0]; }
function eng23CrepApply(e, vals){ const [da, dh, na, nh] = eng23CrepVals(vals); if(!(da || dh || na || nh)) return;
  delete e.crepuscularDay; delete e.crepuscularNight; delete e.crepuscularHp;
  if(da === na && dh === nh){ e.crepuscular = da; if(dh > 0) e.crepuscularHp = dh; return; }
  e.crepuscular = true; if(da === 1 && dh === 0 && na === 0 && nh === 1) return;
  if(da || dh) e.crepuscularDay = [da, dh]; if(na || nh) e.crepuscularNight = [na, nh]; }
function sk1Patch(list, key, patch){ const p = list.find(x=> x.key === key); if(p) Object.assign(p, patch); else if(patch && typeof patch.label === 'string') list.push(Object.assign({key}, patch)); else console.warn('sk1Patch: no skill ' + key); }
function en7TipsOn(e, base){ return ['poison', 'bleed'].filter(st=> Object.keys(EN7_TIP_APP).some(k=> EN7_TIP_APP[k].base === base && EN7_TIP_APP[k].st === st && e && e[k])); }
function bloom2HugeLockFx(ev, el){ try{ if(el) floatText(el, (ev.gorge ? '🍗 ' : '🦣 ') + TX('ui.bloom2-huge-pill'), 'faded');
  const m = matchState; if(m && ev.side === (viewerHandPid(m) === 2 ? 'B' : 'A')) battleToast(TX(ev.gorge ? 'ui.sknew1-toast-gorge' : 'ui.bloom2-toast-huge'), 'warn'); }catch(e){} }
function eng25TideN(e){ const v = e && e.tide; return (v === true || !v) ? 1 : Math.max(1, Math.floor(Number(v)) || 1); }
function stunRounds(v){ const n = v === true ? 1 : Number(v) || 0; return n > 5 ? 1 : Math.max(1, Math.round(n)); }
function cheat2Flag(kind, detail){
  const st = cheat2State(), now = Date.now();
  if(st.flags.some(f=> f.k === kind && now - f.at < CHEAT2_REPEAT_MS)) return null;
  const f = {k: kind, d: detail || {}, at: now, b: cheat2Build()};
  st.flags.push(f); st.flags = st.flags.slice(-50); cheat2Put(st); cheat2SoonReport();
  return f;
}
function cheat2AdminOn(){ try{ return typeof adminModeEnabled !== 'undefined' && !!adminModeEnabled && typeof adminAllowed === 'function' && !!adminAllowed(); }catch(e){ return false; } }
function cheat2NoteGrant(kind, amount){ if(CHEAT2_GAIN_CAP[kind] != null && amount > 0) cheat2Mem.granted[kind] = (cheat2Mem.granted[kind] || 0) + amount; }
function cheat2Clock(serverMs){
  const st = cheat2State(), now = Date.now(), out = [];
  if(st.clock && now < st.clock - CHEAT2_BACK_MS) out.push(['clock-back', {min: Math.round((st.clock - now) / 60e3)}]);
  if(serverMs && isFinite(serverMs) && Math.abs(now - serverMs) > CHEAT2_SKEW_MS) out.push(['time-skew', {min: Math.round((now - serverMs) / 60e3)}]);
  st.clock = out.some(x=> x[0] === 'clock-back') ? now : Math.max(st.clock, now); cheat2Put(st);
  out.forEach(([k, d])=> cheat2Flag(k, d));
  if(st.flags.some(f=> f.at > st.sent)) cheat2SoonReport();
  return out.map(x=> x[0]);
}
function cardDataIntact(){ return !BUILD_CARD_HASH || BUILD_CARD_HASH.startsWith('__') || !baselineCardHash() || baselineCardHash() === BUILD_CARD_HASH; }
function packListSkipped(m){ return !m || m.id === 'mtut' || !!m.endless || !!m.tower || !!m.reserved; }
function rw3IsReward(d){ return !!d && !!rw3State && rw3Keys().length > 0 && !!rw3MapOf(d.derivedFrom || d.id); }
function basicPackTier0(d){ packsetOff = true; try{ return basicPackTierOf(d); } finally { packsetOff = false; } }
function speciesIcon(sp){ return PHYLUM_ICON[speciesPhylum(sp)] || '🧬'; }
function cloudCardData(r){ const d = cloudCardData0(r); if(d && d.source && d.source.kind === 'map' && typeof d.source.node === 'string'){ const k = migrateNodeKey(d.source.id, d.source.node); if(k !== d.source.node) return Object.assign({}, d, {source: Object.assign({}, d.source, {node: k})}); } return d; }
function cloudCardData00(r){
  const d0 = r && r.data; if(!d0 || !d0.__patch) return migrateWorthyToBounty(dropStaleArtPath(r && r.id, d0));
  const d = d0;
  const base = CARD_DEFS_BASELINE[r.id]; if(!base) return null;
  const out = Object.assign({}, base);
  Object.keys(d).forEach(k=>{ if(k !== '__patch' && k !== '__ledger') out[k] = d[k]; });
  return migrateWorthyToBounty(out);
}
function eng27Vfx(ev){
  if(!ev || !matchState) return; const m = matchState; const fl = (el, txt, cls)=>{ if(el) try{ floatText(el, txt, cls); }catch(e){} };
  if(ev.type === 'fortify'){ (m.eng27Fort = m.eng27Fort || {})[ev.side] = ev.fort || null; eng27PaintFort(ev.side); fl(hqTileEl(ev.side), ev.neg ? `💔 ${eng27UnfortifyText(ev.parts)}` : `🏰 ${e22FortifyText(ev.parts)}`, ev.neg ? 'debuff' : 'buff'); return; }
  if(ev.type === 'brambleVulnerable'){ fl(hqTileEl(ev.side), `💔 +${ev.extra||1}`, 'debuff'); return; }
  if(ev.type === 'evaded' && ev.reason === 'mach'){ fl(boardCardEl(ev.targetUid), TX('ui.eng27-float-mach'), 'quick'); return; }
  if(ev.type === 'evaded' && ev.reason === 'antiAir'){ fl(boardCardEl(ev.attUid), TX('ui.eng27-float-antiair'), 'debuff'); return; }
  if(ev.type === 'frenzy' && ev.encore){ fl(boardCardEl(ev.attUid), `🔁 ${TX('ui.eng27-encore-name')}`, 'quick'); return; }
  if(ev.type === 'statusFx' && ev.kind === 'eng27Grant'){ (ev.targets || []).forEach(u=> fl(boardCardEl(u), `🎁 ${(ev.skills || []).map(k=> (PASSIVE_DEFS.find(p=> p.key === k) || {}).label || k).join(', ')}`, 'buff')); return; }
  if(ev.type === 'statusFx' && ev.kind === 'eng27Hype'){ fl(boardCardEl(ev.targetUid), `📣 ${TX('ui.eng27-hype-name')}`, 'quick'); return; }
}
function en4StatusBadges(c, badges){ if(c && c.gpoison > 0) badges.push(`<span class="abadge gpoison" title="${escapeAttr(TX('ui.en4-gp-tip', {n: c.gpoison, d: c.gpoison}))}">💀${c.gpoison}</span>`); }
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
function uiStickyNoText(o){ const out = Object.assign({}, o || {}); UI_STICKY_TEXT_KEYS.forEach(k=> delete out[k]); return out; }
function uiSticky(page){ const o = uiStickyAll()[page]; return o && typeof o === 'object' ? uiStickyNoText(o) : {}; }
function stickyControls(page, ids){
  const saved = uiSticky(page);
  ids.forEach(id=>{ const el = document.getElementById(id); if(!el || el.matches(TEXT_FILTER_SEL)) return;
    const v = saved[id];
    if(v != null){ if(el.type === 'checkbox') el.checked = !!v; else if(el.tagName === 'SELECT'){ if([...el.options].some(o=> o.value === String(v))) el.value = String(v); } else el.value = String(v); }
    const save = ()=> uiStickySave(page, {[id]: el.type === 'checkbox' ? el.checked : el.value});
    el.addEventListener('input', save); el.addEventListener('change', save); });
}
function fxStyle(){
  if(fxStyleCache) return fxStyleCache;
  let v = null; try{ v = localStorage.getItem(FX_STYLE_KEY); }catch(e){}
  return (fxStyleCache = FX_STYLES.includes(v) ? v : 'classic');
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
function cardMatchesSkillPick(d, pick){
  if(typeof pick !== 'string' || !d) return false;
  if(pick.startsWith('agg:')) return cardInSkillAggregate(d, pick.slice(4));
  return skillFamilyKeys(pick).some(k=> cardHasSkill(d, k));
}
function skillPickName(k){ if(k === UI18_MYSTERY) return TX('ui.codex-skill-mystery'); if(String(k).startsWith('agg:')){ const a = skillAggregateOf(k.slice(4)); return a ? a.label() : k; } return codexFamilyName(skillFamilyId(k)); }
function syncSceneFx(bf){
  if(!bf) return; const want = bf.classList.contains('map-mabyss') ? 'abyss' : bf.classList.contains('map-marena') ? 'arena' : bf.classList.contains('map-mpd') ? 'paledesert' : null;
  let el = bf.querySelector(':scope > .scene-fx'); if(el && el.dataset.k !== want){ el.remove(); el = null; }
  if(!want || el) return;
  el = document.createElement('div'); el.className = 'scene-fx scene-' + want; el.dataset.k = want; el.setAttribute('aria-hidden', 'true');
  const fall = Math.round((bf.clientHeight || 600) + 16);
  el.innerHTML = want === 'abyss' ? '<i class="ab-murk"></i>' + Array.from({length:16}, (_, k)=> `<i class="ab-dot" style="left:${(k * 37 + 11) % 100}%; --fall:${fall}px; animation-duration:${14 + (k * 7) % 13}s; animation-delay:-${(k * 3.7) % 20}s; opacity:${(.35 + ((k * 13) % 6) / 10).toFixed(2)}"></i>`).join('')
    : want === 'paledesert' ? '<i class="pd-sun"></i><i class="pd-haze" style="top:38%"></i><i class="pd-haze" style="top:68%; animation-delay:-5s"></i>'
    : '<i class="ar-bunting"></i>';
  bf.insertBefore(el, bf.firstChild);
}
function equipTimeBadgeHTML(d){ if(!d || d.cardType !== 'equipment') return '';
  const n = equipTimeOf(d), tip = TX('ui.c3-equip-time', {n}) + (d.equip && d.equip.tamperProof ? ' · ' + TX('ui.c3-tamper') : ''), spin = (()=>{ try{ return reducedMotion(); }catch(e){ return true; } })() ? '' : 'animation:c3EqSpin 6s linear infinite;';
  return `<span class="c3-eq-time" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}" role="img" style="position:absolute; z-index:5; top:3px; right:3px; display:flex; align-items:center; gap:1px; padding:1px 4px; border-radius:9px; background:#1d1a14d9; color:#ffe7a8; font:700 clamp(8px, 9cqw, 12px)/1.2 system-ui, sans-serif; box-shadow:0 0 0 1px #c9a24a;"><span style="display:inline-block; ${spin}">⚔️</span>${n}${d.equip && d.equip.tamperProof ? '🔒' : ''}</span>`; }
function amendCls(now, own){ now = Number(now)||0; own = Number(own)||0; return now > own ? 'amend-up' : now < own ? 'amend-down' : ''; }
function cardChipEl(d, opts){ const t = document.createElement('template'); t.innerHTML = cardChipHTML(d, opts); return t.content.firstElementChild; }
function pitchYieldBadgeHTML(d){
  if(!d || !d.id) return '';
  const {resource, amount} = pitchYieldOf(d.id);
  if(resource==='lumber' && amount===1) return '';
  if(resource!=='lumber' && !(amount>0)) return '';
  return `<div class="pitchbadge" title="Gives a bonus discard reward — open the card for details">🏆</div>`;
}
function triggerIsOff(t, live, d){ return !!(live && (live.wait>0 || live.stunned || live.frozen>0 || live.asleep>0) && !t.whileWaiting && !(d && d.effects && d.effects.primed) && !TRIGGER_ALWAYS_ON.has(t.on)); }
function eng28GenericPips(e, out, bopts, n1){
  try{ const params = (typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.PARAMS) || [];
    Object.keys(e || {}).forEach(k=>{ const v = e[k]; if(k === 'triggers' || !skillValOn(v) || ENG28_PIP_OPT_OUT.has(k) || params.includes(k) || UI18_NOT_SKILL.has(k)) return;
      const p = skillDefOf(k); if(!p || !p.label || p.retired || p.hidden || p.reserved) return;
      if(eng28PipHandled(k)) return;
      if(k === 'leader' && eng28DeckLeaderLive(bopts)) return;
      if(out.some(h=> String(h).includes(`data-ik="${k}"`) || String(h).includes(`ab-${k}"`))) return;
      const num = typeof v === 'number' || /^\d+$/.test(String(v)) ? n1(v) : '', tip = eng28PipTip(k, v, e, num);
      out.push(`<span class="ab-sk eng28-pip" data-sk="${k}" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">${iconHTML(k, SKILL_ICON[k] || '✦')}${num}</span>`); });
  }catch(err){}
}
function pips3Hazard(m){ try{ const r = matchFieldRules(m) || {}, f = String(r.field || ''), eng = m.engine, hz = ['hail', 'freezing', 'wildfire', 'lavaSpout', 'eruption', 'volcano', 'landslide', 'icefall', 'ashRain', 'quicksand', 'terrain', 'frostbite', 'hotMap', 'coldMap'];
  if(f === 'frozen' || f === 'heatwave' || hz.some(k=> r[k])) return true; if(eng && eng.getField){ const g = eng.getField(); if(g && (g.id === 'frozen' || g.id === 'heatwave')) return true; }
  return matchHasDefWhere(m, '_hasHazard', e=> e.landslide || e.earthquake || e.avalanche || e.scorchedGround); }catch(e){ return true; } }
function mcxWorldOf(n){ return n != null && n > MCX_LAST_W1 ? 2 : 1; }
function mcxFirstMaps(){
  if(mcxFirstMemo) return mcxFirstMemo; const out = new Map();
  mainConquestMaps().forEach(m=>{ const n = mapNumberOf(m.id); if(n == null) return; try{ mpEntry(m.id).cards.forEach(id=>{ if(!out.has(id) || out.get(id) > n) out.set(id, n); }); }catch(e){} });
  return (mcxFirstMemo = out);
}
function mcxCurrent(S){
  const ids = S.mains.map(m=> m.id); if(ids.includes(mcxAt)) return mcxAt;
  const open = S.mains.find(m=>{ const f = mcxFights(m, S.pr); return f.done < f.n; });
  return (mcxAt = adminModeEnabled && open ? open.id : ids[ids.length - 1] || null);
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
function cardStatsLater(fn){ try{ if(typeof requestIdleCallback === 'function'){ requestIdleCallback(()=>{ try{ fn(); }catch(e){} }, {timeout:4000}); return; } }catch(e){} setTimeout(()=>{ try{ fn(); }catch(e){} }, 900); }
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
function recordMatchResult(winner, mode){
  const s = loadMatchStats();
  s.played += 1;
  if(winner===1){
    s.wins += 1;
    s.curStreak = s.curStreakType==='win' ? s.curStreak+1 : 1;
    s.curStreakType = 'win';
    if(s.curStreak > s.bestWinStreak) s.bestWinStreak = s.curStreak;
    if(!mode || mode === 'ai'){ grantCurrency('gold', econPay('quickMatch', 'gold', 10)); grantCurrency('dust', econPay('quickMatch', 'dust', 2)); }
  } else if(winner===2){
    s.losses += 1;
    s.curStreak = s.curStreakType==='loss' ? s.curStreak+1 : 1;
    s.curStreakType = 'loss';
  } else {
    s.draws += 1;
    s.curStreak = 0; s.curStreakType = null;
  }
  saveMatchStats(s);
}
function ui36SaveAchvCards(id, ids){ try{ const o = ui36AchvCards(); o[id] = (o[id] || []).concat(ids); localStorage.setItem(UI36_CARDS_KEY, JSON.stringify(o)); }catch(e){} }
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
function net1CardSeed(rows){ const m = net1CardSent(); m.clear(); (rows || []).forEach(r=>{ if(r && r.card_id) m.set(r.card_id, net1CardRowKey(r)); }); }
function cloudPushDecks(now){
  if(!sbClient || !isSignedIn()) return;
  if(!cloudSyncSettled()){ deckSyncDirty = true; return; }
  deckSyncDirty = true; setDeckSyncState('syncing');
  if(deckSyncTimer){ clearTimeout(deckSyncTimer); deckSyncTimer = null; }
  if(now) return deckSyncFlush();
  deckSyncTimer = setTimeout(()=>{ deckSyncTimer = null; deckSyncFlush(); }, DECK_SYNC_DEBOUNCE_MS);
}
function fix3SignupPending(uid){ try{ const v = localStorage.getItem(FIX3_SIGNUP_PENDING_KEY); return !!v && !!uid && v === String(uid); }catch(e){ return false; } }
function authGateModalHTML(reason, opts){
  const reminder = !!(opts && opts.reminder);
  return `<div class="modal auth-gate-modal">
    <div class="modal-head-row"><h2>${reminder ? '🌰 Keep your progress safe' : `🔑 Sign in${reason ? ' '+escapeHtml(reason) : ''}`}</h2>
      <button class="modal-close-btn" id="authGateCloseBtn" aria-label="Close">✕</button></div>
    ${authFormHTML('authGate')}
    ${reminder ? '<button type="button" class="btn ghost small auth-gate-later" id="authGateLaterBtn">Maybe later</button>' : ''}
  </div>`;
}
function showSignInBanner(){
  hideSignInBanner();
  const bar = document.createElement('div');
  bar.id = 'signInBanner';
  bar.className = 'signin-banner';
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'Sign in reminder');
  bar.innerHTML = `<span class="signin-banner-text">🌰 Sign in to keep your progress safe and play online.</span>
    <span class="signin-banner-actions">
      <button type="button" class="btn small google-btn" id="signInBannerGoogle">🔵 Sign in with Google</button>
      <button type="button" class="btn small ghost" id="signInBannerLater">It's okay</button>
    </span>`;
  document.body.appendChild(bar);
  document.body.classList.add('has-signin-banner'); document.body.style.setProperty('--signin-h', (bar.offsetHeight + 90) + 'px');
  requestAnimationFrame(()=> bar.classList.add('show')); stackSync();
  try{ fxHook('banner', bar); }catch(e){}
  document.getElementById('signInBannerLater').addEventListener('click', ()=>{ try{ sessionStorage.setItem('bw_signin_later', '1'); }catch(e){} hideSignInBanner(); });
  document.getElementById('signInBannerGoogle').addEventListener('click', async ()=>{
    try{ await cloudSignInWithGoogle(); }
    catch(err){ showToast((err && err.message) || TX('toast.google-sign-in-failed-try-again'), 'error'); }
  });
}
function blossomsShown(){ try{ return blossomsOpen() || ((myCurrencies && myCurrencies.blossoms) || 0) > 0; }catch(e){ return false; } }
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
function levelStatMultiplier(level){
  const L = Math.max(0, Math.min(10, level||0));
  return 1 + 0.01*L + 0.0005*L*L;
}
function getCardPrestige(defId){ return Math.max(0, Math.min(PRESTIGE_TIERS.length, myCardPrestige[defId]||0)); }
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
function lifetimeDuplicates(id){ return Math.max(myCardDupsLifetime[id]|0, Math.max(0, (myCardCopies[id]||[]).filter(c=> !(c && c.m)).length - 1)); }
function copyCreditOf(c){ const cr = (c && c.cr) || {}; return {dust: Math.max(0, cr.dust|0), gold: Math.max(0, cr.gold|0)}; }
function disenchantSummary(){
  const defs = getCardDefs(); let copies = 0, dust = 0; const per = [];
  Object.keys(myCardCopies).forEach(id=>{ const idx = disenchantableCopies(id); if(!idx.length) return; const d = defs[id]; const each = idx.reduce((t, i)=> t + disenchantValue(d, myCardCopies[id][i]), 0); copies += idx.length; dust += each; per.push({id, n:idx.length, dust:each}); });
  return {copies, dust, per};
}
function levelGateMap(toLevel){ return toLevel >= 11 ? 50 : toLevel >= 10 ? 31 : toLevel >= 9 ? 26 : toLevel >= 5 ? 16 : 0; }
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
function strangeMateriaSourceText(){
  const nums = Object.keys(STRANGE_MATERIA_DROPS), known = nums.filter(n=> mapIsCharted(+n)), more = known.length < nums.length;
  const many = known.length > 1 || more, list = known.length > 1 ? known.slice(0, -1).join(', ') + ' and ' + known[known.length - 1] : known.join('');
  const who = [known.length ? `the boss${known.length > 1 ? 'es' : ''} of Map${known.length > 1 ? 's' : ''} ${list}` : '', more ? 'bosses beyond the charted maps' : ''].filter(Boolean).join(', and ');
  return `Strange Materia (${who} drop${many ? '' : 's'} it on the first clear)`;
}
function forgeTier(){
  let t = 0; try{ t = +localStorage.getItem(FORGE_TIER_KEY) || 0; }catch(e){}
  if(!t){
    let hi = 0; try{ Object.keys(myCardCopies||{}).forEach(id=>{ const L = getCardLevel(id)||0; if(L > hi) hi = L; }); }catch(e){}
    t = (FORGE_TIERS.find(x=> x.cap >= Math.min(10, hi)) || FORGE_TIERS[FORGE_TIERS.length-1]).tier;
    try{ localStorage.setItem(FORGE_TIER_KEY, String(t)); }catch(e){}
  }
  return Math.max(1, Math.min(FORGE_TIERS.length, t));
}
function ownedDropCastles(){ try{ return new Set(JSON.parse(localStorage.getItem(CASTLES_OWNED_KEY)||'[]')); }catch(e){ return new Set(); } }
function castleLevelOf(id){ return Math.max(0, Math.min(CASTLE_LIMIT_MAX, (myCastleLevels && myCastleLevels[id])|0)); }
function deckHeroHalfHTML(d, side){
  const fallbackIco = side==='left' ? '🏰' : '👑';
  if(!d) return `<div class="deck-hero-half deck-hero-half-${side} deck-hero-empty"><span class="deck-hero-ico">${fallbackIco}</span></div>`;
  const [rA, rB] = rarityStops(d.rarity||'common');
  const style = d.art ? `background-image:url('${d.art}');` : `background:linear-gradient(160deg, ${rA}, ${rB});`;
  return `<div class="deck-hero-half deck-hero-half-${side} ${d.art?'has-art':''}" style="${style}">
    ${d.art?'':`<span class="deck-hero-ico">${d.icon||fallbackIco}</span>`}
  </div>`;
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
function heroLevelOf(h){ const st = heroXpState(h); return {level: st.level, into: Math.floor(st.into), need: st.need}; }
function heroSkillOffer(h, atLevel){
  const pool = HERO_PEOPLES[h.people].skills.filter(k=> !Object.values(h.picks).includes(k) && heroSkillDef(k));
  let seed = (h.created||1) % 100000 + atLevel*7919; const rnd = ()=> (seed = (seed*16807) % 2147483647) / 2147483647;
  const a = pool.slice(); for(let i = a.length-1; i > 0; i--){ const j = Math.floor(rnd()*(i+1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, 3);
}
function cardHasSocket(d){ return socketSlotsOf(d) > 0; }
function socketsNormalize(id){
  const m = myCardSockets[id]; if(!m) return m; const a = myCardCopies[id] || [], have = new Set(a.map(c=> c && c.uid).filter(Boolean));
  let changed = false;
  Object.keys(m).forEach(u=>{ if(!gemValid(m[u])){ delete m[u]; changed = true; } });
  const orphans = Object.keys(m).filter(u=> !have.has(u));
  if(orphans.length && a.length){ const order = copyOrder(id);
    orphans.forEach(u=>{ const i = order.find(k=> a[k] && a[k].uid && !m[a[k].uid]); if(i == null) return; m[a[i].uid] = m[u]; delete m[u]; changed = true; }); }
  if(!Object.keys(m).length){ delete myCardSockets[id]; changed = true; }
  if(changed) saveCardSockets();
  return myCardSockets[id];
}
function socketGemOfBest(id){ socketsNormalize(id); const a = myCardCopies[id] || [], i = bestCopyIdx(id); return i >= 0 ? socketGemOfCopy(id, a[i]) : null; }
function socketGemByUid(uid){ if(!uid) return null; for(const id in myCardSockets){ const k = myCardSockets[id] && myCardSockets[id][uid]; if(k && gemValid(k)) return k; } return null; }
function socketCopyOf(id, uid){ const a = myCardCopies[id] || []; return uid ? a.find(x=> x && x.uid === uid) || null : (a[bestCopyIdx(id)] || null); }
function nav1PlayPage(){ return ['raid','dungeons'].includes(playSubTab) ? 'dr' : playSubTab === 'arena' ? 'arena' : 'conquest'; }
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
function loadAsyncRun(){ try{ const r = JSON.parse(localStorage.getItem(ASYNC_RUN_KEY)||'null'); return r && typeof r.wins==='number' ? r : null; }catch(e){ return null; } }
function myGhostOwnerId(){ return cloudUserId || 'local-player'; }
function progressScore(snap){
  snap = snap || {}; let s = 0;
  const j = k=>{ try{ return JSON.parse(snap[k] || 'null'); }catch(e){ return null; } };
  const cq = j('bramblewood_conquest_progress_v1'); if(cq && Array.isArray(cq.completed)) s += 10 * new Set(cq.completed).size;
  if(snap['bramblewood_arena_tutorial_done'] === '1') s += 5;
  if(snap['bramblewood_tutorial2_done_v1'] === '1') s += 5;
  const st = parseInt(snap['bramblewood_arena_tutorial_stage'] || '1', 10); if(st > 1 && st < 100) s += st - 1;
  const xp = j('bramblewood_player_xp_v1'); if(xp && typeof xp.xp === 'number' && xp.xp > 0) s += Math.floor(xp.xp / 50);
  return s;
}
function livePushProgress(force){
  if(!liveCanWrite()) return;
  if(!cloudSyncSettled()){ LiveData.progressPushPending = true; return; }
  const snap = progressSnapshot(), h = snapshotHash(snap);
  if(!force && h===LiveData.progressPushedHash) return;
  const uid = cloudUserId, score = progressScore(snap), shrinkOk = progressShrinkOk();
  const cloudScore = LiveData.cloudProgress && LiveData.cloudProgress.uid === uid ? LiveData.cloudProgress.score : 0;
  if(!progressPushAllowed(score, cloudScore, shrinkOk)){
    console.warn('[Bramblewood] progress push refused: this device holds less progress than the cloud (' + score + ' < ' + cloudScore + ')');
    if(Date.now() - ui12ProgressRepullAt > 60000){ ui12ProgressRepullAt = Date.now(); livePullProgress(); }
    return;
  }
  LiveData.progressPushPending = false;
  LiveData.progressPushedHash = h;
  const now = Date.now(); LiveData.progressPushAt = now;
  try{ localStorage.setItem(PROGRESS_LOCAL_AT_KEY, String(now)); }catch(e){}
  const mk = Object.keys(PROGRESS_MERGE_KEYS), forget = ()=>{ if(LiveData.progressPushedHash===h) LiveData.progressPushedHash = null; };
  const at = new Date(now).toISOString(), sf1 = typeof sf1ProgressMark === 'function';
  const landed = (sent, hs)=>{ if(!sf1 || uid !== cloudUserId) return; if(shrinkOk){ sf1ProgressMark(null); return; } sf1ProgressMark(uid, at, score, hs); LiveData.progressCloudBlob = {uid, at, data: sent}; };
  const full = ()=> (mk.length ? sbClient.from('player_progress').select(mk.map((k, i)=> 'm' + i + ':data->>' + k).join(',')).eq('profile_id', uid).maybeSingle() : Promise.resolve({data: null}))
    .then(({data: row, error: rerr})=>{
      if(rerr){ if(liveTableMissing(rerr)) LiveData.available = false; forget(); return; }
      if(row) progressUnionCloud(mk.reduce((o, k, i)=>{ o[k] = row['m' + i]; return o; }, {}));
      const snap2 = progressSnapshot(), h2 = snapshotHash(snap2); if(LiveData.progressPushedHash===h) LiveData.progressPushedHash = h2;
      sbClient.from('player_progress').upsert({profile_id: uid, data: (shrinkOk && score < cloudScore) ? Object.assign({}, snap2, {bw_progress_shrink_ok: '1'}) : snap2, updated_at: at})
        .then(({error})=>{ if(liveTableMissing(error)) LiveData.available = false; else if(error && LiveData.progressPushedHash===h2) LiveData.progressPushedHash = null;
            if(!error && uid === cloudUserId){ LiveData.cloudProgress = {uid, score}; landed(snap2, h2); if(shrinkOk) try{ localStorage.removeItem(PROGRESS_SHRINK_OK_KEY); }catch(e){} } },
          ()=>{ if(LiveData.progressPushedHash===h2) LiveData.progressPushedHash = null; });
    }, forget);
  const mark = sf1 && !shrinkOk ? sf1ProgressMarkOf(uid) : null;
  if(!mark){ full(); return; }
  const cb = LiveData.progressCloudBlob, base = cb && cb.uid === uid && cb.at === mark.at ? cb.data : null;
  const send = useDelta=>{ const d = useDelta ? sf1ProgressDelta(base, snap) : null;
    return (d ? sbClient.rpc('progress_patch_v2', {p_set: d.set, p_unset: d.unset, p_expect: mark.at, p_at: at})
      : sbClient.from('player_progress').update({data: snap, updated_at: at}).eq('profile_id', uid).eq('updated_at', mark.at).select('updated_at'))
      .then(({data: res, error})=>{
        if(error){ if(d && rpcMissing(error)){ sf1PatchMissing = true; return send(false); } if(liveTableMissing(error)) LiveData.available = false; forget(); return; }
        const stamp = d ? (typeof res === 'string' ? res : null) : (Array.isArray(res) && res[0] ? res[0].updated_at : null);
        if(stamp && Date.parse(stamp) === now){ LiveData.cloudProgress = {uid, score}; landed(snap, h); return; }
        sf1ProgressMark(null);
        if(stamp) forget(); else return full();
      }, forget); };
  try{ send(!sf1PatchMissing && !!base); }catch(e){ full(); }
}
function dialogueDock(){
  let dock = document.getElementById('dialogueDock');
  if(!dock){
    dock = document.createElement('div'); dock.id = 'dialogueDock'; dock.className = 'dialogue-dock'; dock.setAttribute('aria-live','polite');
    dock.innerHTML = `<button type="button" class="dlg-hide" title="Hide the conversation" aria-label="Hide the conversation">▾</button><button type="button" class="dlg-chip" title="Show the conversation" aria-label="Show the conversation">💬<b></b></button><div class="dlg-lines" id="dialogueLines"></div>`;
    document.body.appendChild(dock);
    let idleTimer = 0;
    const wake = ()=>{ dock.classList.remove('is-idle'); clearTimeout(idleTimer); idleTimer = setTimeout(()=> dock.classList.add('is-idle'), 20000); };
    dock._wake = wake; wake();
    const setCollapsed = on=>{ dialogueDockCollapsed = on; dock.classList.toggle('is-collapsed', on); if(!on) dock.querySelector('.dlg-chip b').textContent = ''; wake(); };
    dock._setCollapsed = setCollapsed;
    dock.querySelector('.dlg-hide').onclick = ()=> setCollapsed(true);
    dock.querySelector('.dlg-chip').onclick = ()=> setCollapsed(false);
    dock.classList.toggle('is-collapsed', dialogueDockCollapsed);
    const lines = dock.querySelector('.dlg-lines');
    new MutationObserver(muts=>{
      stackLater();
      dock.classList.toggle('has-lines', lines.children.length > 0);
      const max = dialogueMaxLines(); while(lines.children.length > max) lines.firstElementChild.remove();
      const chipB = dock.querySelector('.dlg-chip b');
      if(!lines.children.length) chipB.textContent = '';
      if(muts.some(mu=> mu.addedNodes.length)) wake();
      dock.classList.toggle('has-question', !!lines.querySelector('.dlg-to-you'));
    }).observe(lines, {childList:true, subtree:true, attributes:true, attributeFilter:['class']});
    let peekTimer = 0;
    const overLine = (x, y)=> [...lines.children].some(el=>{ const r = el.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
    const peek = (on, ms)=>{ clearTimeout(peekTimer); dock.classList.toggle('is-peek', on); if(on && ms) peekTimer = setTimeout(()=> dock.classList.remove('is-peek'), ms); };
    document.addEventListener('pointermove', e=>{ if(e.pointerType !== 'mouse' || !lines.children.length) return; const t = e.target; if(t && t.closest && t.closest('.dlg-reply, .dlg-hide, .dlg-chip')) return peek(false); peek(overLine(e.clientX, e.clientY)); }, {passive:true});
    document.addEventListener('pointerdown', e=>{ if(e.pointerType === 'mouse' || !lines.children.length) return; const t = e.target; if(t && t.closest && t.closest('.dlg-reply, .dlg-hide, .dlg-chip')) return; if(overLine(e.clientX, e.clientY)) peek(true, 2500); }, {passive:true, capture:true});
    let dragTimer = 0;
    const endDrag = ()=>{ clearTimeout(dragTimer); dock.classList.remove('is-dragging'); };
    document.addEventListener('dragstart', ()=>{ dock.classList.add('is-dragging'); clearTimeout(dragTimer); dragTimer = setTimeout(endDrag, 8000); }, true);
    ['dragend','drop','pointerup','pointerdown','touchend','mouseup'].forEach(ev=> document.addEventListener(ev, endDrag, true));
    document.addEventListener('mouseleave', ()=> peek(false));
    window.addEventListener('blur', ()=>{ peek(false); endDrag(); });
    dock.addEventListener('pointerdown', wake, true);
    document.addEventListener('click', e=>{ if(!lines.children.length || dock.classList.contains('is-collapsed')) return; const t = e.target; if(t && t.closest && t.closest('.dlg-reply, .dlg-hide, .dlg-chip')) return; if(!overLine(e.clientX, e.clientY)) return; if(window.StoryUI && StoryUI.complete()) return; if(dialogueAdvance) dialogueAdvance(true); }, true);
  }
  return dock.querySelector('.dlg-lines');
}
function dialogueScript(id){
  const base = DIALOGUES[id]; if(!base) return null; const ed = dialogueEdits[id]; if(!ed) return base;
  return Object.assign({}, base, {lines: base.lines.map((l, i)=>{ const e = ed[i]; if(!e) return l; const o = Object.assign({}, l); if(e.text != null) o.text = e.text; if(e.who) o.who = e.who;
    if(e.options && Array.isArray(o.options)) o.options = o.options.map((op, k)=> e.options[k] != null ? Object.assign({}, op, {label: e.options[k]}) : op); return o; })});
}
function s1lSeen(k){ return !!loadDialogueFlags()['s1l:' + k]; }
function storyGuideEnder(map, node){
  try{ const e = node && mapEnderNodeOf(map.id); if(!e || e.key !== node.key || s1lRun || !loadTutorialDone()) return; if(s1lEnderDone(map) || storyTwoHere(map.id)) return;
    const fl = loadDialogueFlags(), rows = S1L.filter(r=> r[2] === 'end' && s1lAt(r, map) && !fl['s1l:' + r[0]]); if(rows.length) s1lPlay(map, rows); }catch(err){}
}
function storyBaronBark(m){
  if(!m || !m.conquestNode || m.conquestNode.mapId !== 'mf' || m.conquestNode.nodeId !== '1-5') return;
  const g = bossGimmickDefOf('thistlePrick'), r = matchFieldRules(m) || {}, E = m.engine, side = r.bossSide === 'A' ? 'A' : 'B';
  const due = !m.over && !m.resolving && !!g && r.bossGimmick === 'thistlePrick' && storyBaronDue(m.round || 1, g.every);
  document.querySelectorAll('.s1l-prick').forEach(x=> x.classList.remove('s1l-prick'));
  if(!due || !E || !E.allBoardCards) return;
  const foe = m.players && m.players[side === 'A' ? 2 : 1], mine = foe ? E.allBoardCards(foe).filter(x=> x && !x.gap && x.hp > 0) : [], top = Math.max(0, ...mine.map(x=> x.hp | 0));
  mine.filter(x=> (x.hp | 0) === top).forEach(x=>{ const el = boardCardEl(x.uid); if(el) el.classList.add('s1l-prick'); });
  if(voiceLinesMode() === 'off' || m._s1lBark === m.round) return;
  const boss = m.players && m.players[side === 'A' ? 1 : 2];
  const c = boss && E.allBoardCards(boss).find(x=> x && !x.gap && x.defId === 'thistle-baron' && x.hp > 0), el = (c && boardCardEl(c.uid)) || hqTileEl(side); if(!el) return;
  m._s1lBark = m.round; showSpeechBubble(el, s1lTx('bark'), 's1l-bark', {hold: 2.2});
}
function storyBanterHere(mapId, node){ const m = CONQUEST_MAPS.find(x=> x.id === mapId), e = m && mapEnderNodeOf(mapId); return !!e && e.key === node.key && !storyTwoHere(mapId) && !S1L.some(r=> r[2] === 'end' && s1lAt(r, m)); }
function storyTwoShelf(body){ if(Object.keys(loadDialogueFlags()).some(k=> /^s2:\d/.test(k))) ensureGroup('story2').then(()=> BramblewoodStory2.shelf(body)).catch(()=>{}); }
function featureUnlocked(key){ const u = loadUnlocks(); if(key === 'backpack' && !u.pack1012){ migrateBackpack(u); } return !!u.unlocked[key]; }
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
function isCaveSubMap(map){ return !!(map && (map.cave || CAVE_SUBMAPS.has(map.id))); }
function subMapExitHTML(map, positions){
  if(!map.sub) return '';
  const tut = map.id === 'mtut';
  if(tut && !tutorialPairDone()) return '';
  const parent = CONQUEST_MAPS.find(m=> m.id === ((map.entry && map.entry.host) || map.parent)); if(!parent) return '';
  const idx = tut ? map.nodes.findIndex(n=> n.key === 'tutorial2') : map.nodes.findIndex(n=> n.kind !== 'tutorial'), base = positions[Math.max(0, idx)] || {x:50, y:50};
  const def = tut ? {x: Math.max(6, Math.min(94, base.x + 12)), y: Math.max(10, Math.min(90, base.y - 14))}
    : map.axis === 'x' ? {x: Math.max(1, base.x - 2.6), y: Math.max(10, Math.min(90, base.y + 24))}
    : {x: Math.max(6, Math.min(94, base.x - 12)), y: Math.max(10, Math.min(90, base.y + 16))};
  const p = decorPos(map.id, tut ? '~exit-t2' : '~exit', def), key = map.nodes[Math.max(0, idx)] && map.nodes[Math.max(0, idx)].key;
  const tip = tut ? TX('map.tu2-exit-tip', {n: mapNumberOf(parent.id) ?? 0, name: parent.name}) : 'Way out — back to ' + parent.name;
  return `<svg class="map-spot-links map-exit-link" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line ${key ? `data-a="${escapeAttr(key)}" data-b="~exit"` : ''} x1="${base.x}" y1="${base.y}" x2="${p.x}" y2="${p.y}"/></svg>
    <button type="button" class="map-cave map-subexit ${isCaveSubMap(map) ? 'is-cave' : 'is-open'}" id="mapSubExit" data-lkey="~exit" style="left:${p.x}%; top:${p.y}%;" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">
      ${isCaveSubMap(map) ? `<span class="mse-rays" aria-hidden="true"></span><span class="mc-rock" aria-hidden="true"></span><span class="mc-mouth mse-mouth" aria-hidden="true"></span><span class="mse-lamp" aria-hidden="true"></span>` : `<span class="mse-home" aria-hidden="true">${parent.icon || '🗺️'}</span>`}<span class="msc-name">${tut ? escapeHtml(TX('map.tu2-exit'))   : '↑ Way out'}</span></button>`;
}
function wandererState(){ const day = localDayKey(); try{ const w = JSON.parse(localStorage.getItem(WANDERER_KEY)||'{}'); return w && w.day === day ? w : {day}; }catch(e){ return {day}; } }
function nodePatchFor(mapId, key){ const e = nodeEdits[mapId] = nodeEdits[mapId] || {}; e.patches = e.patches || {}; e._localAt = Date.now(); return e; }
function nodeCastleId(node){
  if(!node) return null; if(node.characterId) return node.characterId;
  const m = mapOfNode(node); if(!m) return null;
  if(!m.sub && m.id === 'm1') return null;
  const id = (m.sub && MAP_CASTLE[m.id]) || MAP_CASTLE[m.sub ? m.parent : m.id];
  return id && CHARACTER_DEFS[id] ? id : null;
}
function nodeMapNumber(node){
  if(node && node.shieldMap != null && node.shieldMap !== '' && Number.isFinite(Number(node.shieldMap))) return Math.max(0, Math.round(Number(node.shieldMap)));
  const m = mapOfNode(node); if(!m) return 0;
  if(m.shieldMap != null && Number.isFinite(Number(m.shieldMap))) return Math.max(0, Math.round(Number(m.shieldMap)));
  if(m.id === 'mtut' && node && typeof TUT_SIDE_GATE !== 'undefined' && TUT_SIDE_GATE[node.key] != null) return TUT_SIDE_GATE[node.key];
  const n = mapNumberOf(m.id); return n == null ? 0 : n;
}
function shieldRuleMult(kind){ const k = kind || 'skirmish'; return SHIELD_RULE_MULT[k] != null ? SHIELD_RULE_MULT[k] : (SHIELD_RULE_MULT[baseKind(k)] != null ? SHIELD_RULE_MULT[baseKind(k)] : 1); }
function brambleChar(ch){ return ch && Number(ch.health) > 0 ? Object.assign({}, ch, {health: brambleHp(ch.health)}) : ch; }
function castleLineText(node){ const sc = skirmishCastle(node); return `🏰 ${sc.hp} HP${sc.shield ? ` · 🔷 ${sc.shield} ${_t('Armour')}` : ''}`; }
function fightRules(mapId, node){ const r = Object.assign({}, (node && node.rules) || {}); const mid = mapId || mapIdOfNode(node);
  const f3 = mapFieldsOf(mid, node); if(f3){ MAP_FIELDS_BASE.keys.forEach(k=>{ delete r[k]; }); Object.assign(r, f3.rules); }
  if(!r.phase) r.phase = mapDayNight(mid);
  if(mid && node && !f3){ try{ const mf = (CONQUEST_MAPS.find(m=> m.id === mid) || {}).mapField; if(mf) Object.keys(mf).forEach(k=>{ if(r[k] == null) r[k] = mf[k]; }); }catch(e){} }
  if(r.misty == null && MISTY_MAPS.has(mid) && node) r.misty = true;
  if(r.misty) r.phase = 'off';
  if(r.crushingDepths) r.phase = 'off';
  if(r.tideSpout == null && node && TIDESPOUT_NODES[mid] === node.key) r.tideSpout = true;
  if(r.permaTide == null && PERMATIDE_MAPS.has(mid) && node) r.permaTide = true;
  if(r.permaTide == null && RAPIDS_MAPS.has(mid) && node){ r.permaTide = true; if(r.rapids == null) r.rapids = true; }
  if(r.wet == null && mid && wetMap(mid)) r.wet = true;
  if(r.wind == null && WINDY_MAPS[mid]) r.wind = WINDY_MAPS[mid];
  const ENG20_WIND_FROM_MAP = 30, ENG20_WIND = {heavy: 0.25, cross: 0.15};
  if(r.wind && mid && node){ const mn = mapNumberOf(mid); if(mn != null && mn >= ENG20_WIND_FROM_MAP){ if(r.heavyWind == null) r.heavyWind = ENG20_WIND.heavy; if(r.crosswind == null) r.crosswind = ENG20_WIND.cross; } }
  if(r.dark == null && DARK_MAPS.has(mid)) r.dark = DARK_MAPS.get(mid);
  if(r.highTide == null && !r.permaTide && node && /boss|elite|champion/.test(node.kind || '') && (typeof MAP_MUSIC !== 'undefined' && MAP_MUSIC[mid] === 'map_water')) r.highTide = true;
  if(VOLCANO_MAPS.has(mid) && node){ const k = node.kind || '';
    if(r.eruption == null) r.eruption = /boss/.test(k) ? 3 : /elite|champion|dungeon/.test(k) ? 2 : 0;
    if(Number(r.eruption) > 0 && !(r.volcano || r.lavaTideChance != null || r.petrifyChance != null || r.eruptionChance != null) && r.field === 'heatwave' && !(node.rules && Number(node.rules.eruption) > 0)){ delete r.field; delete r.heatLevel; r.scorchedOverScorching = true;
      try{ const mf = (CONQUEST_MAPS.find(m=> m.id === mid) || {}).mapField; if(mf && mf.field) r.field = mf.field; }catch(e){} }
    if(r.bossSurge == null && /^(finalboss|boss|worldboss)$/.test(k)) r.bossSurge = {atk:2, hp:4};
    if(r.enemyOre == null && k === 'worldboss') r.enemyOre = {stone:1, metal:1, metalEvery:2};
    if((r.phase === 'cycle' || r.phase === 'nightFirst') && r.phaseDay == null && r.phaseNight == null && !r.phaseLen){ r.phaseDay = VOLCANO_GLOW.day; r.phaseNight = VOLCANO_GLOW.night; }
    if(r.ashyAfterEruption == null) r.ashyAfterEruption = true; }
  if(r.wildfire && node){ if(!(r.volcano || r.lavaTideChance != null || r.petrifyChance != null || r.eruptionChance != null) &&!(node.rules && Number(node.rules.eruption) > 0)) delete r.eruption; if(r.field === 'heatwave'){ delete r.field; delete r.heatLevel; } }
  if(r.terrain == null && node && mid){ const t = terrainFor(mid, node); if(t) r.terrain = t; }
  if(r.woods == null && mid){ try{ const mp = CONQUEST_MAPS.find(m=> m.id === mid), b = MAP_BIOME_OF[mid] || (mp && mp.parent && MAP_BIOME_OF[mp.parent]); if(b === 'forest') r.woods = true; }catch(e){} }
  if(mid){ try{ const mp = CONQUEST_MAPS.find(m=> m.id === mid), b = MAP_BIOME_OF[mid] || (mp && mp.parent && MAP_BIOME_OF[mp.parent]);
    if(r.hotMap == null && EN6_HOT_BIOMES.has(b)) r.hotMap = true; if(r.coldMap == null && EN6_COLD_BIOMES.has(b)) r.coldMap = true;
    if(r.saltMap == null && EN6_SALT_BIOMES.has(b)) r.saltMap = true; if(r.weatherMap == null && EN6_WEATHER_BIOMES.has(b)) r.weatherMap = true; }catch(e){} }
  if(r.beachMap == null && mid){ try{ const mp = CONQUEST_MAPS.find(m=> m.id === mid), b = MAP_BIOME_OF[mid] || (mp && mp.parent && MAP_BIOME_OF[mp.parent]); if(b === 'beach') r.beachMap = true; }catch(e){} }
  if(r.aiGuardLethal == null && mid && node){ try{ const no = mapNumberOf(mid); if(no != null && no >= 1) r.aiGuardLethal = true; }catch(e){} }
  if(r.windfall == null && mid && node && WINDY_MAPS[mid]){ try{ const no = mapNumberOf(mid); if(no != null && no <= 20) r.windfall = true; }catch(e){} }
  return r; }
function scorchedGroundText(){ return TX('ui.fx-scorched'); }
function boonName(id){ return TX('ui.df3-' + id + '-name'); }
function boonCountLine(st){ return st ? TX(st.on ? 'ui.df3-on' : 'ui.df3-off', {have: st.have, total: st.total, need: st.need}) : ''; }
function bwAdminTables(){ return {CARD_POWER, MAP_REVIEW, UI38_PROS, CLAUDE_NEW, PACK_PLAN, PACKSET_SUG, MAP_PICKS_BASE, MAP_SWAPS, UI44_SIDE, POOL_CARD_DEFS, BAL24_PRO_MARKS, REF6_LABELS, MAP_INTRO_SUGG, UI35_CODEX, SKILL_CLASSES, CARRY1_PICKS}; }
function refSetIds(){ const sets = REF_DECK_SETS || {}, multi = Object.keys(sets).filter(id=> sets[id].perMap), one = Object.keys(sets).filter(id=> !sets[id].perMap);
  return [].concat(...multi.map(id=> [id].concat(Array.from({length: sets[id].n || 0}, (_, i)=> id + '-' + (i + 1))))).concat(['map'], one); }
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
function applyArtReview(card, rejected, reason, at){
  if(!card) return card;
  if(rejected) card.artReview = {status:'rejected', reason: String(reason || '').trim().slice(0, 300), at: at || new Date().toISOString(), art: artSig(card.art)};
  else delete card.artReview;
  return card;
}
function edRealNode(node){ if(!node) return node; try{ if(mapOfNode(node)) return node; }catch(e){} try{ return CONQUEST_MAPS.flatMap(m=> m.nodes || []).find(n=> n.key === node.key) || node; }catch(e){ return node; } }
function lockResultButtonsUntilRecorded(m){
  if(matchRewardSettled(m)) return;
  const btns = [...document.querySelectorAll('.winloss-card .winloss-actions button, .winloss-card .wl-corner-btn')]; if(!btns.length) return;
  btns.forEach(b=>{ if(b.dataset.edLocked) return; b.dataset.edLocked = '1'; b.disabled = true; b.setAttribute('aria-busy', 'true'); });
  const card = document.querySelector('.winloss-card'); if(card && !card.querySelector('.ed-saving')) card.querySelector('.winloss-actions') && card.querySelector('.winloss-actions').insertAdjacentHTML('beforebegin', `<p class="ed-saving" role="status">${escapeHtml(TX('results.ed-saving'))}</p>`);
  const guard = e=>{ const t = e.target && e.target.closest && e.target.closest('[data-ed-locked]'); if(t){ e.stopImmediatePropagation(); e.preventDefault(); } };
  if(card) card.addEventListener('click', guard, true);
  const t0 = Date.now(), tick = ()=>{ if(matchState !== m){ if(card) card.removeEventListener('click', guard, true); return; }
    if(matchRewardSettled(m) || Date.now() - t0 > 15000){ btns.forEach(b=>{ if(!b.isConnected) return; b.disabled = false; b.removeAttribute('aria-busy'); delete b.dataset.edLocked; }); if(card) card.removeEventListener('click', guard, true); const s = document.querySelector('.winloss-card .ed-saving'); if(s) s.remove(); try{ refreshEnergyButtons(); }catch(e){} return; }
    btns.forEach(b=>{ if(b.isConnected && b.dataset.edLocked) b.disabled = true; });
    setTimeout(tick, 150); };
  setTimeout(tick, 150);
}
function weekKey(d){ d = d || new Date(); const m = new Date(d.getFullYear(), d.getMonth(), d.getDate()); m.setDate(m.getDate() - ((m.getDay()+6)%7)); return 'W'+localDayKey(m); }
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
function abFight(body, run){
  const pool = abPool(run.wins);
  const faced = run.history.map(h=> h.oppOwner).filter(Boolean);
  const opp = AutoB.pickOpponent(pool, AutoB.hashStr(run.id + ':' + run.fights), faced);
  const mySnap = AutoB.snapshotOf(run, myGhostOwnerId(), (myProfile && myProfile.name) || 'You', loadAvatar(), Date.now());
  try{ localStorage.setItem(AB_GHOSTS_KEY, JSON.stringify(AutoB.recordGhost(loadAbGhosts(), mySnap))); }catch(e){}
  livePushGhost('autobattle', run.wins, {castle: mySnap.castle, leader: mySnap.leader, subLeader: mySnap.subLeader, deck: mySnap.deck, patches: mySnap.patches, bench: mySnap.bench||{}});
  const res = AutoB.simulateFight({makeSimEngine, boardSignature, noActionsLeft}, getCardDefs(), CHARACTER_DEFS, run, opp, AutoB.hashStr(run.id + ':fight:' + run.fights));
  const hpBefore = run.hp;
  AutoB.afterFight(run, res, opp.name);
  run.history[run.history.length-1].oppOwner = opp.owner;
  if(res.winner===1){ bumpQuestCounter('wins', 1); awardXp(3); } else awardXp(1);
  { const st = loadLifetimeStats(); if((st.abBestWins||0) < run.wins){ st.abBestWins = run.wins; try{ localStorage.setItem(STATS_KEY, JSON.stringify(st)); }catch(e){} } }
  bumpQuestCounter('unitsDefeated', res.events.filter(e=> e.type==='death' && e.side==='B').length);
  { const st = res.stats, evs = res.events; cardStatsLater(()=> addCardStats(tallyCardStats('A', st, [evs]))); }
  abLastFight = {res, opp, hpBefore};
  recordRecentOpponent({name: opp.name, mode:'autobattle', deck: Object.fromEntries(Object.entries(opp.deck||{}).map(([k,v])=> [AutoB.baseId(k), v])), result: res.winner===1 ? 'win' : (res.winner===2 ? 'loss' : 'draw')});
  run.phase = 'result';
  saveAbRun(run);
  renderAutobattleSubTab(body);
}
function tryResumeAbandonedMatch(){
  return false;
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
function saveJumperState(s){ try{ localStorage.setItem(JUMPER_KEY, JSON.stringify(s)); }catch(e){} }
function conquestRankFor(m, node){
  const hq = m.players[1].hq, frac = hq.maxHp > 0 ? Math.max(0, hq.hp)/hq.maxHp : 0;
  const base = rankForHqFraction(frac);
  const dg = node && node.kind === 'dungeon' ? (m.dungeon ? m.dungeon.cfg : dungeonConfig(node)) : null;
  const bossy = dg ? ['elite','boss'].includes(dg.tier) : /elite|boss/.test(baseKind((node && node.kind) || ''));
  if(base !== 'S' || !bossy || hq.hp < hq.maxHp) return base;
  let lost = 0; Object.values(m.stats||{}).forEach(st=>{ if(st && st.side==='A') lost += (st.deaths||0); });
  return lost === 0 ? 'SSS' : 'SS';
}
function startMapAdornments(canvas, map){
  if(!canvas || !map || reducedMotion() || !hasGsap()) return;
  const token = mapMoverToken, alive = ()=> token === mapMoverToken && canvas.isConnected;
  const cave = isCaveMap(map), dark = isDarkMap(map);
  if(cave){
    const store = snailPos[map.id] = snailPos[map.id] || Array.from({length: 1 + (Math.random() < 0.6 ? 1 : 0)}, ()=> ({x: 15 + Math.random()*70, y: 20 + Math.random()*60, a: Math.random()*Math.PI*2}));
    store.forEach(sn=>{
      const el = document.createElement('span'); el.className = 'cave-snail'; el.textContent = '🐌'; el.setAttribute('aria-hidden', 'true'); canvas.appendChild(el);
      const SPEED = 0.18;
      let last = performance.now(), trailT = 0;
      const step = now=>{ if(!alive()) return; if(document.hidden || now - last < 200){ requestAnimationFrame(step); return; } const dt = Math.min(0.5, (now - last)/1000); last = now;
        sn.x += Math.cos(sn.a)*SPEED*dt; sn.y += Math.sin(sn.a)*SPEED*dt*1.6;
        if(sn.x < 4 || sn.x > 96 || sn.y < 6 || sn.y > 94){ sn.a = Math.atan2(50 - sn.y, 50 - sn.x) + (Math.random() - 0.5)*1.2; sn.x = Math.max(4, Math.min(96, sn.x)); sn.y = Math.max(6, Math.min(94, sn.y)); }
        el.style.left = sn.x + '%'; el.style.top = sn.y + '%'; el.style.transform = `translate(-50%,-50%) scaleX(${Math.cos(sn.a) < 0 ? 1 : -1})`;
        trailT += dt; if(trailT > 1.4){ trailT = 0; const t = document.createElement('i'); t.className = 'snail-trail'; t.style.left = sn.x + '%'; t.style.top = (sn.y + 0.9) + '%'; canvas.appendChild(t); setTimeout(()=> t.remove(), 26000); }
        requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
    const layout = document.getElementById('conquestLayout'), art = layout ? getComputedStyle(layout).getPropertyValue('--map-art') : '';
    const m = art && art.match(/url\(["']?([^"')]+)["']?\)/);
    if(m) findCrystalPixels(m[1], info=>{
      if(!info || !info.pts.length) return;
      const tick = ()=>{ if(!alive()) return;
        const [ix, iy] = info.pts[Math.floor(Math.random()*info.pts.length)], p = mapArtPointToCanvas(layout, canvas, ix, iy, info.w, info.h);
        if(p.x > 1 && p.x < 99 && p.y > 1 && p.y < 99){ const sp = document.createElement('i'); sp.className = 'crystal-sparkle'; sp.style.left = p.x + '%'; sp.style.top = p.y + '%'; canvas.appendChild(sp); setTimeout(()=> sp.remove(), 1100); }
        setTimeout(tick, 700 + Math.random()*2200); };
      setTimeout(tick, 1200);
    });
  }
  if(dark){
    const glint = ()=>{ if(!alive()) return;
      let x, y, tries = 0; do { x = 8 + Math.random()*84; y = 12 + Math.random()*76; tries++; } while(tries < 12 && Math.hypot((x/100 - caveLamp.x)*1.6, y/100 - caveLamp.y) < 0.32);
      const e = document.createElement('span'); e.className = 'pred-eyes' + (Math.random() < 0.35 ? ' is-red' : ''); e.setAttribute('aria-hidden', 'true'); e.innerHTML = '<i></i><i></i>'; e.style.left = x + '%'; e.style.top = y + '%'; canvas.appendChild(e);
      setTimeout(()=> e.remove(), 3200);
      setTimeout(glint, 7000 + Math.random()*9000); };
    setTimeout(glint, 3500 + Math.random()*4000);
  }
}
function healMapProgress(){
  try{
    const p = loadConquestProgress(); let changed = false;
    if(Array.isArray(p.completed)){ const fixed = [...new Set(p.completed.map(id=> migrateNodeIdString(String(id))))];
      if(fixed.length !== p.completed.length || fixed.some((id, i)=> id !== p.completed[i])){ p.completed = fixed; changed = true; } }
    ['ranks', 'clearedAt'].forEach(f=>{ const o = p[f]; if(!o || typeof o !== 'object') return;
      Object.keys(o).forEach(k=>{ const nk = migrateNodeIdString(k); if(nk === k) return; changed = true;
        if(o[nk] == null || (f === 'ranks' && rankAtLeast(o[k], o[nk])) || (f === 'clearedAt' && o[k] < o[nk])) o[nk] = o[k]; delete o[k]; }); });
    if(changed) saveConquestProgress(p);
    const done = new Set(p.completed || []), cleared = m=>{ const f = (m.nodes || []).filter(n=> n.kind !== 'tutorial' && !/raidboss|worldboss|megaraid/.test(n.kind || '') && !(n.chance > 0) && !n.secret && !n.ambush); return f.length > 0 && f.every(n=> done.has(m.id + ':' + n.key)); };
    let far = null; for(const m of mainConquestMaps()){ if(m.reserved || m.endless || !isMapUnlocked(m, p)) continue; if(!cleared(m)) return m; far = m; }
    return far;
  }catch(e){ return null; }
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
function skirmDrawFor(map, entry, node){
  const choice = skirmYou();
  if(skirmDraw && skirmDraw.key === node.key && skirmDraw.choice === choice) return skirmDraw;
  const pick = drawSkirmEnemy(map.id, entry); if(!pick) return null;
  skirmDraw = {key: node.key, choice, enemy: Object.assign({}, pick, {rank: skirmEnemyRank(entry.decks, pick.id), of: (entry.decks || []).length}), you: null};
  skirmDraw.you = skirmYouDraw(map, node, choice);
  return skirmDraw;
}
function refSetLabelTX(id){ if(!id || id === 'map') return TX('ui.pref-set-map'); const mu = refMultiOf(id); if(mu) return mu.pick == null ? TX('ui.ref5-random') : refMultiLabel(mu.pick, mu.set.n || 0); return (REF_DECK_SETS[id] || {}).label || id; }
function autoMapNodePositions(map){
  const tIdx = map.nodes.findIndex(n=>n.kind==='tutorial');
  if(tIdx<0) return layoutNodePositions(map.nodes, map.id);
  const others = map.nodes.filter(n=>n.kind!=='tutorial');
  const pos = layoutNodePositions(others, map.id).map(p=> ({x: 24 + (p.x/100)*72, y: p.y}));
  const out = []; let k = 0;
  const opening = map.id === 'm1' && !loadTutorial2Done();
  map.nodes.forEach((n,i)=>{ out[i] = n.kind==='tutorial' ? (opening ? {x: n.stage === 2 ? 64 : 36, y:52} : {x:8, y: n.stage === 2 ? 62 : 38}) : pos[k++]; });
  return out;
}
function dungeonHiddenFromPlayer(map){ return !!(map && map.preview) && !(typeof adminModeEnabled !== 'undefined' && adminModeEnabled); }
function dungeonKeyCap(){ let c = 0; try{ c = parseInt(localStorage.getItem(DUNGEON_KEY_CAP_KEY), 10) || 0; }catch(e){} return Math.max(DUNGEON_TICKETS_CAP, Math.min(DUNGEON_KEY_CAP_MAX, c)); }
function dungeonsAdminView(){ return (typeof adminModeEnabled !== 'undefined' && adminModeEnabled) || (typeof devModeEnabled !== 'undefined' && devModeEnabled); }
function gdLocalPeerId(){ try{ let id = sessionStorage.getItem(GD_PEER_KEY); if(!id){ id = 'tab-' + Math.random().toString(36).slice(2, 10); sessionStorage.setItem(GD_PEER_KEY, id); } return id; }catch(e){ return 'tab-' + Math.random().toString(36).slice(2, 10); } }
function gdPlayers(id){ return CoopM ? CoopM.playersOf(id || GD.typeId || 'hollow') : 2; }
function gdRoomKey(code){ return String(code || '').padEnd(6, '0'); }
function gdSaveRun(m){
  const S = GD.s, T = S && S.T; if(!m || !m.coop || GD.kind !== 'solo' || !T || !S.startMsg || S.closed) return;
  if(m.over || m.resultDecided || T.over){ const sn = loadResumeSnapshot(); if(sn && sn.mode === 'coop') clearResumeSnapshot(); return; }
  try{ localStorage.setItem(RESUME_KEY, JSON.stringify({savedAt: Date.now(), matchUid: matchUidOf(m), mode: 'coop', players: {}, round: Math.max(1, T.round - (T.partStart || 1) + 1),
    gd: {typeId: T.typeId, code: GD.code, energyPaid: GD.energyPaid, start: S.startMsg, log: S.log}})); }catch(e){}
}
function gdPayEnergy(seed){ const was = gdLedger()[seed]; if(was && was.energy != null){ GD.energyPaid = was.energy; return; } GD.energyPaid = spendEnergy(gdCost()) ? gdCost() : 0; gdLedgerSet(seed, {energy: GD.energyPaid}); }
function dungeon1GapMs(ev, nx, current, speed, low){
  if(!raidStrikeEv(ev)) return current;
  const sp = Math.max(0.25, Number(speed) || 1), base = low ? RAID_COLUMN_STAGGER_LOW_MS : RAID_COLUMN_STAGGER_MS;
  const same = raidStrikeEv(nx) && raidStrikerOf(nx) !== raidStrikerOf(ev) && dungeon1StrikeRow(nx) === dungeon1StrikeRow(ev);
  const want = base * (same ? DUNGEON1_PACE.sameRow : DUNGEON1_PACE.nextRow), single = low ? DUNGEON1_PACE.singleBeatLow : DUNGEON1_PACE.singleBeat;
  return Math.max(current, Math.max(18, Math.round(Math.min(want, single) / sp)));
}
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
function gdRenderCoopBar(){
  const m = matchState, S = GD.s;
  let bar = document.getElementById('coopBar');
  if(!m || !m.coop || !S || m.over){ if(bar) bar.remove(); return; }
  if(!bar){ bar = document.createElement('div'); bar.id = 'coopBar'; bar.className = 'coop-bar'; bar.setAttribute('role', 'status'); bar.setAttribute('aria-live', 'polite'); document.body.appendChild(bar); }
  const T = m.coop.T, room = S.room || {seats: []};
  const chips = room.seats.map((x, i)=>{ const done = CoopM.seatDone(T, i), away = x && !x.cpu && x.connected === false;
    return `<span class="coop-chip ${i === m.coop.seat ? 'is-me' : ''} ${done ? 'is-done' : ''} ${away ? 'is-away' : ''}"><i>${escapeHtml(TX('ui.coop2-seat-short-' + i))}</i>${escapeHtml(gdSeatName(i))}${x && x.cpu ? ' 🤖' : ''}${away ? ' 📴' : done ? ' ✓' : ''}</span>`; }).join('');
  const waitingFor = room.seats.map((x, i)=> i).filter(i=> !CoopM.seatDone(T, i) && room.seats[i] && !room.seats[i].cpu && room.seats[i].connected !== false && i !== m.coop.seat);
  const myDone = gdMyDone(m), pend = Object.values(S.pending).length;
  const line = m.resolving ? '' : pend && !CoopM.seatDone(T, m.coop.seat) ? TX('ui.coop2-pending') : myDone ? (waitingFor.length ? TX('ui.coop2-waiting', {names: waitingFor.map(gdSeatName).join(', ')}) : '') : TX('ui.coop2-your-turn');
  const part = `<span class="coop-chip dg1-part-chip">${escapeHtml(TX('ui.ar3-floor', {n: T.floorIdx + 1, total: gdPartCount(T.typeId)}))} · ${escapeHtml(TX('ui.u3-turn', {n: Math.max(1, T.round - (T.partStart || 1) + 1) + '/' + CoopM.partTurns(T.typeId, T.floorIdx)}))  } · ${escapeHtml(gdFloorName(T.floorIdx, T.typeId))}</span>`;
  bar.innerHTML = `<span class="coop-chips">${part}${chips}</span>${line ? `<small class="coop-line">${escapeHtml(line)}</small>` : ''}`;
}
function grantClearedBossLeaders(){
  try{
    const pr = loadConquestProgress(), defs = getCardDefs(), done = new Set(pr.completed || []);
    Object.values(defs).forEach(d=>{ const src = d && d.source; if(!src || src.kind !== 'map' || !(d.archetypes||[]).includes('Leader')) return;
      if(done.has(conquestNodeId(src.id, src.node)) && !myUnlockedCardIds.has(d.id) && !(myCardCopies[d.id]||[]).length){ if(loadDialogueFlags()['leaderGrant:' + d.id]) return; setDialogueFlag('leaderGrant:' + d.id, true);
        unlockCardForPlayer(d.id, 'conquestReward'); if(myUnlockedCardIds.has(d.id) || (myCardCopies[d.id]||[]).length) try{ showToast(TX('toast.joins-you-for-beating-that-map', {name: d.name}), 'ok'); }catch(e){} } });
  }catch(e){}
}
function weakestDeckCard(exceptId, opts){
  const defs = getCardDefs(), ids = Object.keys(myDeckCounts).filter(k=> myDeckCounts[k] > 0 && defs[k] && k !== exceptId && !defs[k].isLeader && (!exceptId || (swapOutAllowed(k, exceptId) && swapClearlyBetter(defs[exceptId], defs[k], opts))));
  const one = d=> (d.attack||0) <= 1 || (d.health||0) <= 1 ? 0 : 1;
  return ids.sort((a, b)=> one(defs[a]) - one(defs[b]) || ((defs[a].attack||0) + (defs[a].health||0)) - ((defs[b].attack||0) + (defs[b].health||0)) || (defs[a].cost||0) - (defs[b].cost||0))[0] || null;
}
function swapMuchBetterOn(){ try{ return furthestMapReached() >= SWAP_MUCH_BETTER_FROM_MAP; }catch(e){ return false; } }
function mapUsesSheet(map, node){ return !!node && !adminModeEnabled && conquestDetailsKey !== node.key && !node.pro && !node.virtual && node.kind !== 'tutorial' && !map.endless && !map.tower && !isDailyDungeonMap(map) && !node.skirm && !c13NodeIsAdminTest(map.id); }
function raidBossIconHTML(b, fallback){ const art = raidBossArt(b); return art ? `<img class="raid-boss-art" src="${escapeAttr(art)}" alt="">` : ((b && b.icon) || fallback || '🐲'); }
function raidRestartsFor(def, cycle, inst){
  const live = (liveRaidRestarts[def.id + ':' + cycle] || {}).rows || [], local = loadRaidLocalRestarts().filter(r=> r.raidId === def.id && r.cycle === cycle);
  return live.concat(local).filter(r=> r.instance == null || (r.instance | 0) === (inst || 1)).map(r=> r.at);
}
function raidNoTicketsText(){ const ms = msUntilNextRaidPointTick(); return TX('toast.raid-no-tickets', {span: raidSpanText(ms == null ? 0 : ms)}); }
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
function raidShardName(def){ return (def && def.shardName) || TX('ui.rc-shard-name', {name: String((def && (def.name || def.id)) || '').replace(/^the\s+/i, '')}); }
function grantRaidShards(raidId, n){
  if(!raidId || !(n > 0)) return 0;
  myCurrencies.raidShards = Object.assign({}, myCurrencies.raidShards || {}); myCurrencies.raidShards[raidId] = raidShardsOf(raidId) + Math.round(n);
  saveCurrencies(); return Math.round(n);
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
function raidStrikeEv(ev){
  if(!ev) return false;
  if(ev.type === 'fieldTick') return ev.field === 'volleyHit' || ev.field === 'volleyCastle';
  if(ev.type !== 'hit' && ev.type !== 'hitHQ' && ev.type !== 'evaded') return false;
  return ev.attUid != null && !ev.ranged && !ev.sweep && !ev._cleave && ev.forkSwing == null && !ev.quake && !ev.pounce && !ev._bolt && !ev.source;
}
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
function loadFactionChoice(){ try{ return localStorage.getItem('bramblewood_arena_faction') || null; }catch(e){ return null; } }
function saveTutorialStage(n){ try{ localStorage.setItem('bramblewood_arena_tutorial_stage', String(n)); }catch(e){} }
function sharedBasicIds(){ const defs = getCardDefs(); return Object.keys(defs).filter(id => defs[id].basic && defs[id].basicSet==='shared').sort(); }
function tutorialBasicsByWait(pick, wantWait){
  const defs = getCardDefs();
  const forFaction = f => [...basicCardIds(f), ...sharedBasicIds()].filter(id => (defs[id].wait||0)===wantWait);
  if(pick!=='both') return forFaction(pick);
  const o = forFaction('otters'), h = forFaction('hummingbirds');
  return o.slice(0, Math.ceil(o.length/2)).concat(h.slice(0, Math.ceil(h.length/2)));
}
function loadTutorialProgress(){ try{ const p = JSON.parse(localStorage.getItem(TUTORIAL_PROGRESS_KEY)||'null'); if(p && typeof p==='object') return p; }catch(e){} return {level: loadTutorialDone() ? 4 : 0}; }
function tutorialLevel0Def(id){
  const d = getCardDefs()[id], b = copyBaseDef(id) || d; if(!d || !b || (b.attack == null && b.health == null)) return null;
  const base = cardBaseLevel(b), lvl = Number.isFinite(d.level) ? d.level : base, ls = b.levelSkills || d.levelSkills || {}, fx = Object.assign({}, d.effects || {});
  let later = 0; Object.keys(ls).map(Number).filter(k=> k > 0).forEach(k=> Object.keys(ls[k] || {}).forEach(x=>{ if(x in fx){ delete fx[x]; later++; } }));
  ['hatchling', 'regen'].forEach(x=>{ if(x in fx){ delete fx[x]; later++; } });
  if(lvl <= 0 && !later) return null;
  const st0 = statsAtLevel(b, 0), o = Object.assign({}, d, {id: id + '~tut0', derivedFrom: id, attack: st0.attack, health: st0.health, level: 0, baseLevel: base, effects: fx, locked: false});
  delete o.socketGem; delete o.enchant; if(base > 0) o.hatchling = true; return o; }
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
function tutorialCopyLevel0(id){
  try{ if(!copyModelOn()) return; const a = myCardCopies[id] || [], c = a[a.length - 1]; if(!c) return;
    tutorialMarkLevel0(id, c); tutorialHatchlingIfAllZero(id); saveCardCopies(); }catch(e){}
}
function takeFightTicket(mode, nodeKey){
  try{ if(typeof cheat2FightStart === 'function') cheat2FightStart(typeof myDeckCounts !== 'undefined' ? myDeckCounts : null); }catch(e){}
  const key = mode + '|' + (nodeKey||''); const t = fightTickets[key];
  if(!t || t.pending || !t.id) return null;
  delete fightTickets[key];
  forcedNextSeed = t.seed;
  return t.id;
}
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
function bosslvl1Exp(L){ let e = 0, l = 0; for(; l + 1 <= L; l++) e += bosslvl1StepDust(l); return e + (L - l) * bosslvl1StepDust(l); }
function rvAddedOf(top){ const a = rvSpecialAdd[top]; return Array.isArray(a) ? a.filter(x=> typeof x === 'string') : []; }
function ui28PowerBadgeHTML(id){
  const r = ui28PowerOf(id); if(!r) return '';
  const sg = n=> n > 0 ? '+' + n : String(n), tip = TX('ui.ui24-power', {n: sg(r.n)}) + (r.adv != null ? ' · ' + TX('ui.ui28-power-adv', {n: sg(r.adv)}) : '') + (r.date ? ' · ' + TX('ui.ui24-power-date', {date: r.date}) : '');
  let mk = ''; try{ const b0 = (typeof liveCards !== 'undefined' && liveCards[id]) || CARD_DEFS_BASELINE[id]; mk = ui32PowerMarkHTML(b0); }catch(e){}
  return `<b class="ui28-pow ${r.n > 0 ? 'is-up' : r.n < 0 ? 'is-down' : 'is-zero'}" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">${escapeHtml(sg(r.n))}</b>`.replace(/^(.*)$/, m=> mk ? `<span class="ui32-pw">${m}${mk}</span>` : m);
}
function eng35GivesText(o){
  if(o == null || typeof o !== 'object' || Array.isArray(o)) return Array.isArray(o) ? '[' + o.join(', ') + ']' : String(o);
  const ks = Object.keys(o);
  if(ks.length && ks.every(k=> o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]))) return ks.map(k=> k + ' ' + eng35GivesText(o[k])).join(' · ');
  const parts = []; if('attack' in o || 'health' in o) parts.push('+' + (Number(o.attack) || 0) + '/+' + (Number(o.health) || 0));
  ks.filter(k=> k !== 'attack' && k !== 'health').forEach(k=>{ let lb = k; try{ const p = skillDefOf(k); if(p && p.label) lb = p.label; }catch(e){} parts.push(lb + (o[k] === true ? '' : ' ' + (typeof o[k] === 'object' ? eng35GivesText(o[k]) : o[k]))); });
  return '{' + parts.join(', ') + '}';
}
function eng35TipHide(t){ if(eng35TipEl) eng35TipEl.hidden = true; if(t && t.removeAttribute) t.removeAttribute('aria-describedby'); }
function mapskUnique(key){ const C = SKILL_CLASSES || {}, has = l=> (l || []).some(e=> (e && e.id || e) === key); return has(C.lord) ? 'lord' : has(C.signature) ? 'sig' : ''; }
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
function rw3Fights(key){ const m = mpMapById(key); return ((m && m.nodes) || []).filter(n=> (n.kind || 'skirmish') === 'skirmish' && !n.tower && !n.virtual); }
function rw3FreeTileHTML(r, defs){
  const d = defs[r.id], s = r.src, pill = (cls, t, tip)=> `<b class="rv2-pill ${cls}"${tip ? ` title="${escapeAttr(tip)}"` : ''}>${t}</b>`;
  const chip = !s ? pill('rw3-none', '⚠ ' + escapeHtml(TX('ui.rw3-no-free'))) : s.general ? pill('rw3-src', '🍼 ' + escapeHtml(TX('ui.rw3-general')), TX('ui.rw3-where-general')) : s.code ? pill('rw3-src', '📍 ' + escapeHtml(s.code), TX('ui.rw3-elsewhere', {code: s.code})) : pill('rw3-src', escapeHtml(s.txt), s.tip || s.txt);
  const add = s ? '' : `<button type="button" class="btn small rw3-add" data-rw3-free="${escapeAttr(r.id)}">➕ ${escapeHtml(TX('ui.rw3-add'))}</button>`;
  return `<div class="ui37-tile ui39-tile rw3-ftile${s ? '' : ' is-noFree'}" data-rw3-fid="${escapeAttr(r.id)}">${ui39PlainTileHTML(r.id, defs, '')}<span class="ui37-pills">${chip}</span>${add}${rw3IsReward(d) || rw3IsBaby(d) ? rw3CtlHTML(RW3_FREE_MAP, r.id, d, true) : ''}</div>`;
}
function mc3Go(v){ if(v === 'T') mc3OpenTutorial(); else pk1OpenMapCards(v); }
function ui37Notify(){ try{ if(ui37Live && ui37Live.ov && ui37Live.ov.isConnected && !ui37Live.ov.hidden) ui37Live.draw(); }catch(e){} }
function ar1Save(){ try{ localStorage.setItem(AR1_KEY, JSON.stringify(ar1Local)); }catch(e){} }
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
function flairLairNodeHTML(){ return '<span class="fl1-node-ring" aria-hidden="true"></span><span class="fl1-node-crown" aria-hidden="true">👑<i>🔥</i></span>'; }
function ui14OpenerHold(map, node, isBoss, isElite, lair){
  const key = (map ? map.id : '') + ':' + (node && node.key), now = Date.now(), last = showVersusOpener.last;
  const repeat = !!(last && last.key === key && now - last.t < 5*60*1000); showVersusOpener.last = {key, t: now}; ui14OpenerHold.repeat = repeat;
  return repeat ? 1200 : lair ? 5000 : isBoss ? 4200 : isElite ? 3800 : 3400;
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
function testKitRefreshStatus(){ const el = document.getElementById('tkStatus'); if(el && testKit) el.innerHTML = testKitStatusHTML(); }
function testKitLogDivider(text){ pushLog({type:'tkDivider', text}); }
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
function fxlBaseDefName(role){ const d = (matchDefsOverlay||{})[FXL_IDS[role]]; return d ? d.name : role; }
function packsetRow(){ const s = packsetState; return {kind: 'pack-set', yes: packsetArr(s.yes), no: packsetArr(s.no), map: s.map || {}, tyes: s.tyes || {}, cuts: s.cuts || {}, tiers: s.tiers || {}}; }
function adminu1Level(r){ if(r.tutorial_done === false) return 0; if(r.xp == null || isNaN(Number(r.xp))) return null; try{ return levelFromXp(Number(r.xp)).level; }catch(e){ return null; } }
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
function deckCopyLimit(id, defs){
  defs = defs || getCardDefs(); const d = defs[id]; if(!d) return 0;
  return Math.max(0, Math.min(maxCopiesForRarity(((defs[editionRootId(d)] || d).rarity)), maxCopiesForRarity(d.rarity), ownedCopiesOf(id)));
}
function deckLimitChipHTML(id, used){
  const d = getCardDefs()[id]; if(!d || id === HERO_ID) return '';
  const cap = maxCopiesForRarity(d.rarity), tip = TX('ui.pg-limit-tip', {n: used | 0, cap, rarity: _t(rarityDef(d.rarity || 'common').label), owned: ownedCopiesOf(id)});
  return `<span class="pg-limit ${(used|0) >= cap ? 'is-max' : ''}" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">${used|0}/${cap}</span>`;
}
function neFanCopies(id){ if(id === HERO_ID) return []; try{ if(copyModelOn()) copyModelSync(id); }catch(e){} const a = myCardCopies[id] || []; return copyOrder(id).map(i=> a[i]).filter(c=> c && c.uid); }
function neShiftHintHTML(){ return `<button type="button" class="btn small ghost ne-shift-hint ${neShowLimits ? 'is-on' : ''}" id="neShiftHint" aria-pressed="${neShowLimits}" title="${escapeAttr(TX('ui.ne-shift-tip'))}">${REL2_TOUCH ? escapeHtml(TX('ui.editor-show-limits')) : '<kbd>⇧</kbd> ' + escapeHtml(TX('ui.ne-shift-hint'))}</button>`; }
function ui35PoolTileHTML(id, defs){
  const d = defs[id], owned = ownedCopiesOf(id), used = neDeckUsed(id), left = owned === Infinity ? Infinity : Math.max(0, owned - used), full = neDeckFull(id, defs);
  const tip = d.name + (owned === Infinity ? '' : ' \u00b7 ' + TX('ui.ui35-pool-left', {left, owned})) + ' \u00b7 ' + TX('ui.ui35-pool-how');
  return `<button type="button" class="ui35-pool-tile${full ? ' is-spent ne-full' : ''}${(myDeckCounts[id] | 0) > 0 ? ' has-in' : ''}" draggable="true" data-defid="${escapeAttr(id)}" title="${escapeAttr(tip)}" aria-label="${escapeAttr(d.name + (owned === Infinity ? '' : ', ' + TX('ui.ui35-pool-left', {left, owned})))}">${cardChipHTML(d, {noDefid: true})}<b class="ui35-n">\u00d7${left === Infinity ? '\u221e' : left}</b></button>`;
}
function castleCharOf(m, pid){
  const pl = m.players[pid];
  const ldId = m.battleMode==='gladiator' && m.gladiatorLeaderDefs && m.gladiatorLeaderDefs[pid];
  const d = ldId && getCardDefs()[ldId];
  if(!d) return pl.character;
  return {...d, id:'gladiator-leader-'+pid, name:`👑 ${d.name} (Leader)`};
}
function ribShieldStackHTML(hq){
  const L = ribLayersOf(hq), f = ribLayerFractions(L, Math.max(0, (hq && hq.shield) || 0)); if(!L.length) return '';
  return `<span class="bf-sh-stack" aria-hidden="true">${L.map((n, k)=>{ const col = ARMOUR_LAYER_COLOURS[Math.min(ARMOUR_LAYER_COLOURS.length - 1, k)];
    return `<span class="bf-sh bf-sh-${k + 1}" data-k="${k}" style="width:${(f[k] * 100).toFixed(2)}%; --sh-a:${col[0]}; --sh-b:${col[1]}; --sh-alpha:${RIB_SH_ALPHA[k % RIB_SH_ALPHA.length]}"></span>`; }).join('')}</span>`;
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
function ribEaseMs(points){ const d = Math.abs(Number(points) || 0); const ms = d >= 10 ? 700 : d >= 5 ? 400 : 250; return (typeof fxLevel === 'function' && fxLevel() === 'low') ? Math.round(ms * 0.6) : ms; }
function boardDropWhy(m, d, onBoard, foeHalf){
  if(onBoard && eqIsHazardDef(d)) return TX('toast.eq-hz-no');
  return onBoard && foeHalf && m.engine.isParasiteDef && m.engine.isParasiteDef(d) ? TX('toast.eq2-para-no') : null;
}
function keptSpeed(){ if(!speedKeeps()) return 0; try{ return +localStorage.getItem(SPEED_KEEP_KEY) || 0; }catch(e){ return 0; } }
function _rgbOf(s){ let x = /rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?/.exec(s); if(x) return [+x[1], +x[2], +x[3], x[4] != null ? +x[4] : 1];
  x = /color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?/.exec(s); return x ? [x[1]*255, x[2]*255, x[3]*255, x[4] != null ? +x[4] : 1] : null; }
function scheduleBfDividerFit(){ if(_bfDivRaf) return; _bfDivRaf = requestAnimationFrame(()=>{ _bfDivRaf = 0; try{ fitBfDivider(); }catch(e){} }); }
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
function mb2SetSpanLean(sp, scale){
  const x = -sp.mid * sp.pitch * (scale || 1);
  battlefieldLeanX = Math.abs(x) < 0.5 ? 0 : x; battlefieldTilt = 0;
  battlefieldPanLo = Math.min(0, battlefieldLeanX); battlefieldPanHi = Math.max(0, battlefieldLeanX);
}
function rt1Live(c){ const m = matchState; if(!c || !m || !m.players) return null; if(c.ritualBase) return c;
  return [m.players[1], m.players[2]].flatMap(pl=> pl ? [...pl.row.left, ...pl.row.center, ...pl.row.right] : []).find(x=> x && x.uid === c.uid) || null; }
function rt1Corners(n){ const cy = n === 3 ? 50 : 42, rx = 27, ry = 20;
  return Array.from({length: n}, (_, i)=>{ const t = -Math.PI / 2 + i * 2 * Math.PI / Math.max(1, n); return n === 2 ? [50 + (i ? rx : -rx), cy] : [50 + rx * Math.cos(t), cy + ry * Math.sin(t)]; }); }
function liveEngineCardByUid(uid){ const m = matchState; if(!m || !m.players) return null; for(const pid of [1,2]){ const pl = m.players[pid]; if(!pl || !pl.row) continue; const c = [...pl.row.left, ...pl.row.center, ...pl.row.right].find(x=> x && x.uid === uid); if(c) return c; } return null; }
function fogScrubCard(el){
  [...el.classList].forEach(k=>{ if(/^(is-(poisoned|bled|stunned|chained|frozen|asleep|paralyzed|blind|tipsy|confused|shocked|corroded|staggered|bound|invisible|invincible|toxic|petrified|low-hp|desperado)|has-shield)$/.test(k)) el.classList.remove(k); });
}
function vis4ShieldRect(el, cls){ const t = el.querySelector('.card-tile') || el, c = en2Ctr(t), r = en2Layer('', 'vis4-shield-rect ' + (cls || ''));
  gsap.set(r, {x:c.x, y:c.y, xPercent:-50, yPercent:-50, width:c.w, height:c.h, opacity:0, scale:1}); return {r, c}; }
function syncBountyHolding(){
  if(bountySyncQueued) return; bountySyncQueued = true;
  requestAnimationFrame(()=>{ bountySyncQueued = false; document.body.classList.toggle('bw-holding', bountyHoldingNow()); try{ evoSyncTargets(); }catch(e){} try{ holdFrameSync(); }catch(e){} });
}
function myPidInMatch(m){ return m.mode==='pc' ? (m.active||1) : (m.mode==='liveRanked' ? (m.liveMySeat||1) : 1); }
function eng19DrawShown(ev){ const m = matchState; if(!m || !m._eng19HandHold || ev.uid == null || !m._eng19HandHold.has(ev.uid)) return;
  m._eng19HandHold.delete(ev.uid); try{ renderHand(); }catch(e){} }
function maybeDangerWarn(defId){
  if(dangerFrom() === 'off') return; const defs = getCardDefs(); const d = defs[defId]; if(!d || d.token) return;
  const base = d.derivedFrom || defId; if(beatenCards().has(base)) return;
  const m = matchState, node = m && m.conquestNode ? ((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || null) : null;
  const named = !!(node && (node.dangerCards||[]).includes(base));
  const st = dangerState(), step = rarityStep(d.rarity);
  if(!named){ if(step < 0 || step < st.step) return; if(step === st.step){ st.used += 1; if(st.used >= dangerQuota(st.step)){ st.step = Math.min(DANGER_LADDER.length - 1, st.step + 1); st.used = 0; } saveDangerState(st); } }
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  const rl = (RARITY_DEFS.find(r=> r.key === d.rarity) || {}).label || d.rarity;
  vis5DangerPlate(bf, d.name, rl);
}
function syncWindField(m){
  try{ const bf = document.getElementById('battlefieldEl'); if(!bf) return;
    const W = window.SkillFX; if(!W || !W.windField) return;
    if(!m || m.over){ W.windFieldClear(bf); return; }
    const w = m._windNow, rules = matchFieldRules(m) || {}, mode = rules.wind;
    if(bf.dataset.windTurning) return;
    const cross = !!(w && w.windy && (w.kind === 'cross' || w.kind === 'heavyCross'));
    const want = cross ? null : w && w.windy ? ['strong', w.mine ? 'north' : 'south'] : (mode === 'windy' && m._windLastMine != null) ? ['soft', m._windLastMine ? 'north' : 'south'] : null;
    const cur = bf.querySelector(':scope > .sfx-windfield:not(.is-out)'), curDir = cur && (cur.dataset.key || '').split(':')[1];
    const B = window.FX && FX.B;
    if(want && cur && curDir && curDir !== want[1] && B && B.windTurn && fxAtLeast('med') && !reducedMotion()){ B.windTurn(bf, {strength: want[0], dir: want[1]}); return; }
    if(want) W.windField(bf, want[0], want[1]);
    else W.windFieldClear(bf);
  }catch(e){}
}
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
async function replayAiArrivalEvents(m){
  const evs = [...((m && m.playerArrivalEvents) || []), ...((m && m.aiArrivalEvents) || [])]; if(!evs.length){ if(m && (m._arrivalHold || m._arrivalShown  )){ clearArrivalHold(m); fightSafe(renderBoard, 'renderBoard'); } return; } m.aiArrivalEvents = null; m.playerArrivalEvents = null;
  settleDeathsEarly(evs);
  let last = null;
  for(const ev of evs){
    if(matchState !== m) return;
    if(av1CineOf(ev)){ const a = av1CinePlay(ev, m); if(a.on){ await a.climax; if(matchState !== m) return; } }
    fightSafe(()=> pushLog(ev)); try{ renderVfxForEvent(ev); }catch(e){}
    await sleep(delayForEvent(ev, last)); last = vfxKindOf(ev);
    if(ev.type==='death' && releaseArrivalHold(m, ev.uid)) fightSafe(()=> renderBoard({collapseLandingUids:[]}), 'renderBoard');
  }
  clearArrivalHold(m);
  fightSafe(renderBoard, 'renderBoard'); fightSafe(renderHUD, 'renderHUD');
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
function eng23ActsOn(m){ return !!(m && m.engine && m.engine.feedBramble && !m.coop && m.mode !== 'liveRanked' && !m.over); }
function autoSNodes(){ try{ return new Set(JSON.parse(localStorage.getItem(AUTO_S_KEY) || '[]')); }catch(e){ return new Set(); } }
function processIdleSweep(){
  const t = idleSweepTarget(); if(!t || !autoTier('idleSweep') || !nodeBestRankS(t.mapId, t.nodeKey)) return null;
  const st = settleEnergy(); const bank = st.idleBank|0; if(bank <= 0) return null;
  const f = findConquestNode(t.mapId, t.nodeKey); if(!f) return null; const cost = nodeEnergyCost(f.map, f.node) || 1;
  const runs = Math.min(60, Math.floor(bank / cost)); if(!runs) return null;
  st.idleBank = bank - runs*cost; st.current += runs*cost; saveEnergyState(st);
  const r = runSweep(t.mapId, t.nodeKey, runs);
  if(r && r.played) setTimeout(()=>{ try{ showToast(TX('toast.while-you-were-away-auto-sweep', {played: r.played, s: r.played===1?'':'s', v3: conquestNodeLabel(t.mapId, t.nodeKey), wins: r.wins, gold: r.gold, v6: r.dust ? ', +' + r.dust + ' Dust' : ''}), 'ok'); }catch(e){} }, 2500);
  return r;
}
function autoplayLeaderOn(m, me){
  if(!m || !me || !m.leaderDefId || m.leaderUid != null || m.caged || me.reserveLeaders) return null;
  return dealPlayerLeader(me, m.leaderDefId, getCardDefs()) ? m.leaderDefId : null;
}
function atkLabelHTML(eff, base, d){ return `<i class="sg">${atkGlyphOf(d)}</i>${amendNum(eff, base)}`; }
function atkGlyphOf(d){ const k = atkElementOf(d); return k ? ATK_ELEM_GLYPH[k] : '⚔'; }
function vis5LeaderSlam(def, enemy, host){
  try{
    const bf = host || document.querySelector('.battlefield'); if(!bf) return;
    document.querySelectorAll('.leader-callout, .vis5-lead').forEach(x=> x.remove());
    const q = bf.getBoundingClientRect(), full = fxAtLeast('med') && !reducedMotion(), none = !fxAtLeast('low');
    const w = document.createElement('div'); w.className = 'vis5-lead' + (enemy ? ' is-enemy' : ' is-mine') + (full ? '' : ' is-calm') + (none ? ' is-bare' : ''); w.setAttribute('aria-hidden', 'true');
    w.style.left = q.left + 'px'; w.style.width = q.width + 'px'; w.style.top = (enemy ? q.top + q.height * 0.27 : q.bottom - q.height * 0.27) + 'px'; w.style.setProperty('--lead-ms', LEADER_CALLOUT_MS + 'ms');
    w.innerHTML = `<i class="vis5-lead-shock"></i>`;
    const b = document.createElement('div'); b.className = 'enemy-leader-banner leader-callout sr-only' + (enemy ? '' : ' is-mine'); b.setAttribute('role', 'status'); b.setAttribute('aria-hidden', 'false');
    b.textContent = `👑 ${def.name || (enemy ? 'Their leader' : 'Your leader')} joins the fight!`; b.style.animationDuration = LEADER_CALLOUT_MS + 'ms'; w.appendChild(b); document.body.appendChild(w); setTimeout(()=> w.remove(), LEADER_CALLOUT_MS);
    if(full) setTimeout(()=>{ try{ battlefieldShake(enemy ? 0.4 : 0.32); }catch(e){} }, Math.round(LEADER_CALLOUT_MS * 0.17));
  }catch(e){}
}
function glitchVfx(el){
  const t = el && (el.querySelector('.card-tile') || el); if(!t) return;
  t.querySelectorAll('.shock-arcs').forEach(n=> n.remove());
  const box = document.createElement('div'); box.className = 'shock-arcs'; box.setAttribute('aria-hidden', 'true');
  const n = 3 + Math.floor(Math.random()*2), hues = ['120,220,255', '170,140,255', '235,245,255', '90,200,255'];
  box.innerHTML = Array.from({length:n}, (_, i)=>{
    const x = (12 + Math.random()*76).toFixed(0), y = (10 + Math.random()*80).toFixed(0), rot = (Math.random()*180).toFixed(0);
    const a = (0.14 + Math.random()*0.12).toFixed(2), w = (50 + Math.random()*40).toFixed(0), d = (i*60 + Math.random()*60).toFixed(0);
    return `<i style="--x:${x}%; --y:${y}%; --r:${rot}deg; --a:${a}; --w:${w}%; --c:${hues[i % hues.length]}; animation-delay:${d}ms"></i>`;
  }).join('');
  t.appendChild(box);
  t.classList.remove('shock-jitter'); void t.offsetWidth; t.classList.add('shock-jitter');
  setTimeout(()=>{ box.remove(); t.classList.remove('shock-jitter'); }, 640);
}
function glideFromRect(el, from){
  if(!el || !from || !el.isConnected || !hasGsap()) return;
  const to = el.getBoundingClientRect();
  let dx = (from.left + from.width/2) - (to.left + to.width/2), dy = (from.top + from.height/2) - (to.top + to.height/2);
  if(Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
  const sc = (el.closest && el.closest('#battlefieldInner') && typeof battlefieldScale === 'number' && battlefieldScale > 0) ? bfEffScale() : 1;
  dx /= sc; dy /= sc;
  gsap.fromTo(el, {x:dx, y:dy}, {x:0, y:0, duration: layoutSec(sharpBoard() ? Math.min(.2, .08 + Math.hypot(dx, dy)/3200) : Math.min(.32, .12 + Math.hypot(dx, dy)/2200))  , ease: sharpBoard() ? 'power3.out' : 'power2.out', clearProps:'x,y'});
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
function dayNightOn(m){ return !!(m && m.engine && m.engine.getPhase && m.mode!=='tutorial' && m.mode!=='liveRanked' && m.engine.getPhase()); }
function liveTideState(e){
  const s = liveTideState0(e); if(!s) return s;
  try{ if(tideEvadeLive(matchState) && !/Evasive/.test(s.bonus || '')) return Object.assign({}, s, {bonus: (s.bonus ? s.bonus + ', ' : '') + 'Evasive vs non-Tide (test)'}); }catch(err){}
  return s;
}
function tideWaveVfx(kind){
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  const high = kind === 'high';
  try{ if(matchState){ tideSceneSet(matchState, TIDE_SCENE_Y[kind] ? kind : 'flow'); syncTideScene(matchState); } }catch(e){}
  if(high) kind = 'flow';
  if(reducedMotion() || !fxAtLeast('low')) return;
  try{ if(kind === 'flow' && SoundKit.splash) SoundKit.splash(); else if(SoundKit.swipeTone) SoundKit.swipeTone(); }catch(e){}
  if(fxAtLeast('med')) try{ tideLiftCards(bf, kind); }catch(e){}
}
function animateOverdraw(ev){
  const mine = ev.side==='A';
  const from = document.getElementById(mine ? 'deckWidgetBottom' : 'deckWidgetTop');
  if(!from) return;
  const to = mine ? document.getElementById('dropDiscard') : null;
  const fr = from.getBoundingClientRect();
  if(mine && matchState && to){ ui16PitchToGrave(matchState, null, {defId: ev.defId, gains: [{amount: ev.lumber||1, glyph: PITCH_RESOURCE_META.lumber.glyph, pillId: PITCH_RESOURCE_META.lumber.pillId}], at: {x: fr.left + fr.width/2, y: fr.top + fr.height/2}}); return; }
  const card = document.createElement('div');
  card.className = 'overdraw-fly ' + cardBackClass(ev.defId, mine ? 1 : 2);
  card.innerHTML = '<span>🌰</span>';
  Object.assign(card.style, {left:(fr.left + fr.width/2 - 28)+'px', top:(fr.top + fr.height/2 - 38)+'px'});
  document.body.appendChild(card);
  let dx, dy;
  if(to){ const tr = to.getBoundingClientRect(); dx = (tr.left + tr.width/2) - (fr.left + fr.width/2); dy = (tr.top + tr.height/2) - (fr.top + fr.height/2); }
  else { dx = 60; dy = -40; }
  const pop = ()=>{
    const r = card.getBoundingClientRect();
    const t = document.createElement('div');
    t.className = 'overdraw-gain'; t.textContent = `+${ev.lumber||1} 🪵`;
    Object.assign(t.style, {left:(r.left + r.width/2)+'px', top:(r.top)+'px'});
    document.body.appendChild(t);
    setTimeout(()=> t.remove(), 1200);
    card.remove();
  };
  if(hasGsap()){
    gsap.timeline({onComplete:pop})
      .fromTo(card, {scale:.6, opacity:0, rotation:0}, {scale:1, opacity:1, duration:.15})
      .to(card, {x:dx, y:dy, rotation:mine?-200:160, duration:.7, ease:'power2.inOut'})
      .to(card, {opacity:0, scale:.5, duration:.15});
  } else {
    card.style.transition = 'transform .7s ease-in-out, opacity .2s .6s';
    requestAnimationFrame(()=>{ card.style.transform = `translate(${dx}px,${dy}px) rotate(-200deg)`; card.style.opacity = '0'; });
    setTimeout(pop, 800);
  }
}
function cos2Host(){ const o = document.getElementById('cos2Overlay'); return o && !o.hidden ? o : document.getElementById('cos2Inline'); }
function p3TileCls(id, where, pid, m){
  const mineL = COS.myLook(), L = where === 'board' ? p3LookOf(pid, m) : mineL, sk = L.skins[id], f = L === mineL && where !== 'detail' ? p3TileFinish(id) : '';
  if(where === 'board') return (sk || f ? ' p3-rim' : '') + (sk ? ' p3-skin p3s-' + sk.fx : '') + (f ? ' p3f-' + f : '');
  const move = !!sk && where === 'detail' && sk.tier !== 'S1' && fxAtLeast('med') && !reducedMotion();
  return (sk ? ' p3s p3s-' + sk.fx + (move ? ' p3s-move' : '') : '') + (f ? ' p3-sheen holo-' + f : ''); }
function p3SideLook(el){ const pid = el.closest('#rowMine') ? 1 : el.closest('#rowEnemy') ? 2 : 0; return pid && lookModeOk(matchState) ? p3LookOf(pid) : null; }
function evNamesUid(e, u){
  if(!e) return false;
  if(String(e.uid) === u || String(e.targetUid) === u || String(e.attUid) === u || String(e.nearUid) === u || String(e.fromUid) === u || String(e.thrownBy) === u) return true;
  if(Array.isArray(e.uids) && e.uids.some(x=> String(x) === u)) return true;
  if(Array.isArray(e.placements) && e.placements.some(p=> p && String(p.uid) === u)) return true;
  return false;
}
function sideLabel(side){
  const isPc = matchState && matchState.mode==='pc';
  if(isPc) return side==='A' ? 'Player 1' : 'Player 2';
  return side==='A' ? 'You' : 'Enemy';
}
function tallyMatchStat(m, ev){
  if(!m || !ev || (ev.type!=='hit' && ev.type!=='hitHQ')) return;
  if(!m.statTally){ const t = computeMatchStatsFromLog(m.log); m.statTally = {totals: t.totals, perUnitRound: t.perUnitRound}; }
  addMatchStatHit(m.statTally.totals, m.statTally.perUnitRound, ev);
}
function unlockedMapIds(){ const p = loadConquestProgress(); return CONQUEST_MAPS.filter(m=> isMapUnlocked(m, p)).map(m=>m.id); }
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
function rewardCardsReveal(){
  const unlocks = [...document.querySelectorAll('.rw-card.is-unlock')], seen = [...document.querySelectorAll('.rw-card.is-seen')];
  if(!unlocks.length && !seen.length && !document.querySelector('.rw-card.res3-nest-card')) return;
  const rich = hasGsap() && fxAtLeast('low') && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  if(!rich){ unlocks.forEach(c=>{ c.classList.add('unlocked'); if(c.classList.contains('is-first-seen')) c.classList.add('shown'); }); seen.forEach(c=> c.classList.add('shown')); document.querySelectorAll('.rw-card.res3-nest-card').forEach(c=> c.classList.add('res3-popped')); return; }
  const splash = (card, text, cls)=>{
    const sp = document.createElement('span'); sp.className = 'rw-splash ' + cls; sp.innerHTML = `<i></i>${text ? `<b>${text}</b>` : ''}`; card.appendChild(sp);
    gsap.fromTo(sp.querySelector('i'), {scale:.2, opacity:.95}, {scale:2.1, opacity:0, duration:.75, ease:'power2.out'});
    const t = sp.querySelector('b'); if(t) gsap.timeline().fromTo(t, {scale:1.8, opacity:0, rotation:-8}, {scale:1, opacity:1, rotation:-4, duration:.35, ease:'back.out(2.2)'}).to(t, {opacity:0, y:-10, duration:.35, delay:.75});
    setTimeout(()=> sp.remove(), 1700);
  };
  const nCards = unlocks.length + seen.length, pace = nCards >= 3 ? 0.7 : nCards === 2 ? 0.85 : 1;
  let t0 = 0.55 * pace;
  unlocks.forEach((card, i)=>{
    const lock = card.querySelector('.rw-lock'), at = t0 + i*0.9*pace;
    gsap.set(card.querySelector('.card-tile'), {filter:'grayscale(.8) brightness(.7)'});
    const tl = gsap.timeline({delay:at}); tl.timeScale(1/pace);
    tl.add(()=>{ splash(card, 'Card unlocked!', 'is-unlock'); try{ SoundKit.newCard(); }catch(e){} });
    if(lock) tl.to(lock, {rotation:-14, duration:.06, repeat:5, yoyo:true, ease:'sine.inOut'}, .1)
      .add(()=>{ lock.classList.add('broken'); try{ SoundKit.lockBreak && SoundKit.lockBreak(); }catch(e){} lockShards(lock); }, .5);
    tl.to(card.querySelector('.card-tile'), {filter:'grayscale(0) brightness(1.35)', duration:.25, ease:'power2.out'}, .5)
      .to(card.querySelector('.card-tile'), {filter:'grayscale(0) brightness(1)', duration:.4, ease:'power1.out', clearProps:'filter'}, .75)
      .fromTo(card, {scale:1}, {scale:1.08, duration:.18, yoyo:true, repeat:1, ease:'power2.out', clearProps:'scale'}, .5)
      .add(()=>{ card.classList.add('unlocked'); if(card.classList.contains('is-first-seen')) card.classList.add('shown'); }, .8);
  });
  t0 += (unlocks.length*0.9 + (unlocks.length ? 0.3 : 0)) * pace;
  const nests = [...document.querySelectorAll('.rw-card.res3-nest-card')];
  nests.forEach((card, i)=>{
    const at = t0 + i*1.1*pace, rays = document.createElement('span'); rays.className = 'res3-nest-rays'; rays.setAttribute('aria-hidden', 'true'); card.prepend(rays);
    gsap.set(card, {scale:.6, opacity:0, y:14});
    gsap.timeline({delay:at})
      .to(card, {opacity:1, y:0, scale:1.14, duration:.42, ease:'back.out(2.4)'})
      .add(()=>{ card.classList.add('res3-popped'); splash(card, card.classList.contains('is-baby') ? TX('results.res3-baby-pop') : TX('results.res3-egg-pop'), 'is-unlock res3-nest-splash'); try{ SoundKit.unlockChime ? SoundKit.unlockChime() : SoundKit.quick && SoundKit.quick(); }catch(e){} })
      .to(card, {scale:1, duration:.5, ease:'elastic.out(1, .5)', clearProps:'scale,y'});
  });
  t0 += nests.length ? (nests.length*1.1 + 0.2) * pace : 0;
  const sp = pace * 0.65;
  seen.forEach((card, i)=>{
    const at = t0 + i*0.7*sp;
    gsap.timeline({delay:at}).timeScale(1/sp)
      .add(()=>{ splash(card, '', 'is-seen'); card.classList.add('shining'); try{ SoundKit.trigger && SoundKit.trigger(); }catch(e){} })
      .add(()=>{ card.classList.add('shown'); }, .45)
      .add(()=> card.classList.remove('shining'), 1.1);
  });
}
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
function pinBattleLog(log, force){ log = log || document.getElementById('battleLog'); if(force) battleLogPinned = true; if(log && battleLogPinned){ log.scrollTop = log.scrollHeight; log._setTop = log.scrollTop; } }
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
function shakeEl(el){
  if(!el) return;
  const uid = el.getAttribute && el.getAttribute('data-uid');
  const isFlipping = uid && flippingEls.has(uid);
  if(hasGsap() && !isFlipping){
    gsap.killTweensOf(el, 'x');
    const d = animMs().impactPad/1000/4;
    gsap.timeline()
      .to(el, {x:-6, duration:d, ease:'power1.inOut'})
      .to(el, {x:6, duration:d*1.6, ease:'power1.inOut'})
      .to(el, {x:-3, duration:d*1.2, ease:'power1.inOut'})
      .to(el, {x:0, duration:d, ease:'power1.inOut', clearProps:'x'});
  } else if(!hasGsap()){
    el.classList.add('shake');
    setTimeout(()=> el.classList.remove('shake'), 340);
  }
}
function rabidFrothVfx(el){ fx7Run(el, 1100, (add, r)=>{ add('rim', '--c:#d6402a;', [{opacity:0}, {opacity:.9, offset:.25}, {opacity:.35, offset:.5}, {opacity:.8, offset:.7}, {opacity:0}], {still:true, ms:850, peak:.7});
  for(let i = 0; i < 7; i++){ const w = 8 + (i % 3)*4, x = r.width*(.2 + ((i*37) % 60)/100);
    add('foam', `left:${x}px; top:${r.height*.55}px; width:${w}px; height:${w}px;`, [FX7_C(0, 0, .3, 0), Object.assign(FX7_C((i % 2 ? 6 : -6), -r.height*.12, 1, .95), {offset:.55}), FX7_C((i % 2 ? 10 : -10), -r.height*.24, 1.6, 0)], {ms:700, delay:i*60}); } }); }
function fx9GuardMem(c, up){ const m = typeof matchState !== 'undefined' ? matchState : null; if(!m || !c || c.uid == null) return up;
  const mem = m._fx9Guard || (m._fx9Guard = new Map()), k = String(c.uid), was = mem.has(k) ? mem.get(k) : up; mem.set(k, up); return was; }
function flashDodge(el, reason){
  if(!el) return;
  SoundKit.dodge();
  if(el.dataset && el.dataset.sfxDodge){ delete el.dataset.sfxDodge; return; }
  el.classList.add('dodge');
  setTimeout(()=> el.classList.remove('dodge'), 400);
  missCallout(el, reason);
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
function fix3StandIn(t){ try{ const r = t.getBoundingClientRect(); if(!r.width) return null; const p = document.createElement('div'); p.className = 'fix3-portal-standin'; p.setAttribute('aria-hidden', 'true');
  p.style.cssText = `position:fixed; left:${r.left}px; top:${r.top}px; width:${r.width}px; height:${r.height}px; pointer-events:none; z-index:1;`; document.body.appendChild(p);
  setTimeout(()=> p.remove(), 1600); return p; }catch(e){ return null; } }
function eqLogText(ev, nm){
  switch(ev.type){
    case 'equip': return ev.pending ? {cls:'gold', text: TX('ui.eq-log-equip-pending', {unit: nm(ev.defId), item: nm(ev.equipDefId)})} : null;
    case 'equipReady': return {cls:'gold', text: TX('ui.eq-log-equip-ready', {unit: nm(ev.defId), item: nm(ev.equipDefId), a: ev.attack, h: ev.health})};
    case 'equipLaid': return {cls:'', text: TX('ui.eq-log-laid', {side: sideLabel(ev.side), item: nm(ev.equipDefId)})};
    case 'equipDrop': return {cls:'', text: TX('ui.eq-log-drop', {item: nm(ev.equipDefId), unit: nm(ev.fromDefId)})};
    case 'floorSet': return ev.hidden && tiles1Hidden(ev.side === 'B' ? 2 : 1) ? {cls:'', text:''} : {cls:'', text: ev.rounds == null ? TX('ui.tiles1-log-set-all', {icon: EQ_FLOOR_ICON[ev.kind] || '⚠️', side: sideLabel(ev.side), kind: (EQ_KIND_NAME[ev.kind] || EQ_KIND_NAME.rubble)()}) : TX('ui.eq-log-floor-set', {icon: EQ_FLOOR_ICON[ev.kind] || '⚠️', side: sideLabel(ev.side), kind: (EQ_KIND_NAME[ev.kind] || EQ_KIND_NAME.rubble)(), r: ev.rounds})};
    case 'floorTick': { const icon = EQ_FLOOR_ICON[ev.kind] || '⚠️', unit = nm(ev.defId), kind = (EQ_KIND_NAME[ev.kind] || EQ_KIND_NAME.rubble)();
      if(ev.action === 'status') return {cls:'', text: ev.status === 'wet' ? TX('ui.tiles1-log-wet', {icon, unit, kind}) : TX('ui.tiles1-log-confused', {icon, unit, kind})};
      if(ev.action === 'wait') return {cls:'', text: TX('ui.tiles1-log-wait', {icon, unit, kind, n: ev.wait})};
      return ev.dmg != null ? {cls:'', text: TX('ui.eq-log-tick-dmg', {icon, unit, n: ev.dmg, kind})} : {cls:'poison', text: TX('ui.eq-log-tick-poison', {icon, unit, n: ev.poison || ev.bleed || 0, kind})}; }
    case 'floorSlide': return {cls:'', text: TX('ui.eq-log-slide', {unit: nm(ev.defId)})};
    case 'floorEnd': return {cls:'', text: ev.why === 'wind' ? TX('ui.tiles1-log-wind', {kind: (EQ_KIND_NAME[ev.kind] || EQ_KIND_NAME.rubble)()}) : TX('ui.eq-log-end', {icon: EQ_FLOOR_ICON[ev.kind] || '⚠️', kind: (EQ_KIND_NAME[ev.kind] || EQ_KIND_NAME.rubble)()})};
  }
  return null;
}
function eqPlayHazardAt(uid, cell, dropPoint){
  const m = matchState; if(!m || uid == null || !cell) return false;
  const [tp, sl] = String(cell.getAttribute('data-hzcell')).split(':').map(Number);
  const ok = (m.engine.hazardTargets(m.players, activePlayerId(m), (m.players[activePlayerId(m)].hand.find(h=> h.uid === uid) || {}).defId) || []).some(t=> t.pid === tp && t.slot === sl);
  if(!ok){ battleToast(TX('toast.eq-hz-no'), 'warn'); return true; }
  playCardByUid(uid, sl, dropPoint, {hazardPid: tp}); return true;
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
function en7Rc(uid){ const m = matchState; return m && m.replayCards && uid != null ? m.replayCards[uid] : null; }
function eng32DiveToggle(el, on, mode, uid){ if(!el) return; const t = eng32Tilt(uid);
  el.classList.toggle('en7-aloft', !!on && mode !== 'tide' && mode !== 'ground'); el.classList.toggle('en7-under', !!on && mode === 'tide'); el.classList.toggle('eng32-ground', !!on && mode === 'ground');
  ENG32_TILTS.forEach((x, i)=> el.classList.toggle('eng32-t' + i, !!on && mode === 'ground' && i === t)); }
function w2LiveCreatures(pl){ return ['left','center','right'].some(s=> (pl.row[s]||[]).some(c=> c && !c.gap && c.hp > 0 && !c.cageOf && !((getCardDefs()[c.defId]||{}).archetypes||[]).includes('Structure'))); }
function eggCrackVfx(x, y){
  if(fxLevel() === 'none') return;
  const mk = (txt, cls)=>{ const d = document.createElement('div'); d.className = 'egg-crack-bit ' + (cls||''); d.textContent = txt; d.setAttribute('aria-hidden', 'true'); Object.assign(d.style, {left:x + 'px', top:y + 'px'}); document.body.appendChild(d); return d; };
  const a = mk('🥚', 'half-l'), b = mk('🥚', 'half-r');
  if(!hasGsap() || reducedMotion()){ setTimeout(()=>{ a.remove(); b.remove(); }, 400); return; }
  gsap.to(a, {x:-34, y:-18, rotation:-60, opacity:0, duration:.6, ease:'power2.out', onComplete:()=> a.remove()});
  gsap.to(b, {x:34, y:-18, rotation:60, opacity:0, duration:.6, ease:'power2.out', onComplete:()=> b.remove()});
  for(let i = 0; i < 6; i++){ const c = mk('•', 'chip'); gsap.to(c, {x:(Math.random()*2 - 1)*50, y:-10 - Math.random()*40, opacity:0, duration:.5 + Math.random()*.3, ease:'power2.out', onComplete:()=> c.remove()}); }
}
function rainSync(m){
  const bf = document.getElementById('battlefieldEl'); if(!bf || !window.FX || !FX.V || !FX.V.rain) return;
  const covered = !!m && !m.testKit && shadersEnabled();
  const storm = fxAtLeast('med') && !!bf.querySelector(':scope > .fxv-f-storm');
  FX.V.rain(bf, !!m && !m.over && bf.classList.contains('is-raining') && fxAtLeast('low') && !reducedMotion() && !covered && !bf.classList.contains('has-shader') && !storm, m && m.resolving);
}
function en2Knock(el, ang, k){ if(!hasGsap() || !el) return; const t = el.querySelector('.card-tile') || el; k = k || 1; const dx = Math.cos(ang*Math.PI/180)*8*k, dy = Math.sin(ang*Math.PI/180)*8*k;
  gsap.timeline().to(t, {x:dx, y:dy, duration:.06, ease:'power2.out'}).to(t, {x:0, y:0, duration:.4, ease:'elastic.out(1, 0.45)', clearProps:'transform'}); }
function vis3BlockPulse(el){
  if(!el || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  const t = el.querySelector('.card-tile') || el, c = en2Ctr(t);
  try{ t.animate([{translate:'0 0'}, {translate:'-8px 0'}, {translate:'8px 0'}, {translate:'-7px 0'}, {translate:'7px 0'}, {translate:'-4px 0'}, {translate:'4px 0'}, {translate:'0 0'}], {duration:440, easing:'linear'}); }catch(e){}
  try{ t.animate([{filter:'brightness(1)'}, {filter:'brightness(1.5) saturate(1.2)'}, {filter:'brightness(1)'}], {duration:460, easing:'ease-out'}); }catch(e){}
  [0, .14].forEach((d, i)=>{ const a = en2Layer('', 'vis3-block-aura' + (i ? ' vis4-block-aura-2' : '')); gsap.set(a, {x:c.x, y:c.y, xPercent:-50, yPercent:-50, width:c.w, height:c.h, opacity:0, scale:1});
    gsap.timeline({onComplete:()=> a.remove()}).to(a, {opacity:1, duration:.05}, d).to(a, {scale: i ? 1.62 : 1.42, opacity:0, duration:.66, ease:'power2.out'}, d + .05); });
  try{ SoundKit.markArmor ? SoundKit.markArmor() : SoundKit.clang(); }catch(e){}
}
function en2Vfx(ev){
  if(!ev || !matchState) return; en2PatchInFlight();
  const defs = getCardDefs();
  if((ev.type === 'hit' || ev.type === 'hitHQ') && ev.liveAtk != null && ev.attUid != null && !ev.ranged){ const el = boardCardEl(ev.attUid), d = defs[ev.attDefId] || {};
    const a = el && el.querySelector('.stats .atk'); if(a && !(Number(d.attack) <= 0 && ev.liveAtk <= 0)) a.innerHTML = atkLabelHTML(ev.liveAtk, d.attack, d); }
  if((ev.type === 'hit' || ev.type === 'evaded'  ) && ev.guardianRedirect && ev.guardedUid != null) en2GuardStepIn(ev);
  if(ev.type === 'boomerangReturn' && ev.thrownBy == null){ if(matchState) matchState.boomerangBack = null; en2BoomOrphanFlight(ev); }
  if(ev.type === 'play' && !ev.reserve && ev.uid != null && ((defs[ev.defId] || {}).fx || {}).play === 'crabClack'){ const u = ev.uid; setTimeout(()=> en2CrabClack(boardCardEl(u)), 620); }
  if(ev.type === 'hit' && !ev.ranged && ((defs[ev.attDefId] || {}).fx || {}).attack === 'crabClaw'){ const am = animMs(); en2CrabClawHit(boardCardEl(ev.attUid), boardCardEl(ev.targetUid), am.windup + am.impactPad); }
}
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
function fx1206Flash(el, kind){ const t = fx1206Pip(el, kind) || (el && el.querySelector && el.querySelector('.badges:not(.only-bounty)')) || el; if(!t || !t.classList) return;
  t.style.setProperty('--f12c', FX1206[kind].c); t.classList.add('fxv-f12-flash'); fx1206Later(()=>{ t.classList.remove('fxv-f12-flash'); t.style.removeProperty('--f12c'); }, 250); }
function fx1206FoeSlot(){ const p = document.getElementById('hudDevilryPillEnemy'); if(p && p.getBoundingClientRect().width) return p;
  const bf = document.getElementById('battlefieldEl'), box = document.getElementById('fieldResEnemy'); if(!bf) return null; const br = bf.getBoundingClientRect(), r = box ? box.getBoundingClientRect() : {width:0, height:0}, w = innerWidth < 700 ? 44 : 60;
  return {x:(r.width > 0 ? r.left : br.left + 12) + w*.6, y:(r.height > 0 ? r.bottom : br.top + 36) + 10 + w*.62}; }
function av1CineOmenSync(m){
  if(!m || m.resolving) return;
  const host = document.getElementById('battlefieldEl'); if(!host) return;
  const name = av1CineOmenDue(m), cur = host.querySelector(':scope > .cn-omen');
  if(!name){ if(cur) cur.remove(); return; }
  if(cur && cur.dataset.cine === name && !cur.dataset.out) return;
  const key = (m.round || 1) + ':' + name, fresh = m._av1Omen !== key; m._av1Omen = key;
  BramblewoodCinematic.omen(name, host, {held: !fresh, quiet: !fresh, reduced: reducedMotion()});
}
function forgeCopyDef(id, sel){ if(!sel || !copyModelOn() || !(myCardCopies[id]||[]).length) return sel; const uid = forgeUid(id), L = forgeCopyLevel(id, uid); let gem; try{ gem = socketGemOfCopy(id, copyByUid(id, uid)); }catch(e){ gem = undefined; } const d = copyDefAt(id, L, gem); return d ? Object.assign({}, d, {id}) : sel; }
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
function scaleNodeAt(mapId, key){ return DRAGON_SCALE_NODES.find(n=> n.map===mapId && n.key===key) || null; }
function scaleTrailComplete(){ return scalesFound().length >= DRAGON_SCALE_NODES.length; }
function dropRankOk(node, mapId, id, opts){
  if(!opts || opts.rank === undefined) return true;
  const need = cardRewardRankFor(mapId, node, id); return !need || rankAtLeast(opts.rank, need);
}
function fightDropEnergy(kind){
  kind = kind || 'skirmish'; if(kind === 'tutorial') return 0;
  return ENERGY_COST[kind] != null ? ENERGY_COST[kind] : ENERGY_COST[baseKind(kind)] != null ? ENERGY_COST[baseKind(kind)] : ENERGY_COST.skirmish;
}
function fusePreview(id, n){
  const a = (myCardCopies && myCardCopies[id]) || []; if(!a.length) return null;
  const d = getCardDefs()[id] || {}, spares = fuseSpareCount(id), cap = maxCopiesForRarity(d.rarity), extras = Math.min(spares, copiesBeyondCap(a.length, cap));
  const k = Math.max(0, Math.min(spares, n == null ? extras : n | 0)), per = duplicateValue(id), now = forgeCreditOf(id);
  const after = {dust: now.dust + per.dust * k, gold: now.gold + per.gold * k}, L = forgeCopyLevel(id, null);
  const r0 = fuseCreditReach(id, L, now), r1 = fuseCreditReach(id, L, after);
  return {id, level: L, owned: a.length, cap, spares, extras, n: k, per, creditNow: now, creditAfter: after, reachNow: r0.to, paysTo: r1.to, nextPct: r1.pct, keeps: a.length - k};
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
async function forgePromote(btn){
  if(forgeBusy || !forgeSelectedId) return;
  const id = forgeSelectedId, to = forgePromotePick, defs = getCardDefs(), d = defs[id];
  const at = Math.max(1, Number(d && d.promoteAt)||3);
  const uid = forgeUid(id), cL = forgeCopyLevel(id, uid);
  if(!to || !promotionTargets(id).includes(to) || cL < at || myCurrencies.gold < PROMOTE_COST.gold || myCurrencies.dust < PROMOTE_COST.dust){ denyShake(btn); if(to && cL >= at){ if(myCurrencies.dust < PROMOTE_COST.dust) cobbleSay('dust'); else if(myCurrencies.gold < PROMOTE_COST.gold) cobbleSay('gold'); } return; }
  forgeBusy = true; btn.disabled = true;
  const beforeHTML = cardTileHTML(d, {size:'full', extraClass:'forge-preview'});
  myCurrencies.gold -= PROMOTE_COST.gold; myCurrencies.dust -= PROMOTE_COST.dust; saveCurrencies();
  unlockCardForPlayer(to, 'promotion');
  forgeSetCopyLevel(id, uid, 0);
  const swap = counts=>{ if(!counts || !counts[id]) return false; counts[to] = (counts[to]||0) + counts[id]; delete counts[id]; return true; };
  let changed = false;
  try{ (myDecks||[]).forEach(dk=> { if(swap(dk.counts)) changed = true; }); }catch(e){}
  if(swap(myDeckCounts)) changed = true;
  if(changed){ try{ saveMyDecks(); localStorage.setItem('bramblewood_arena_deck', JSON.stringify(myDeckCounts)); }catch(e){} }
  logTxn({action:'promoted', cardId:to, cardName:defs[to].name, icon:defs[to].icon, source:'Promotion from '+d.name, before:id, after:to});
  const afterHTML = cardTileHTML(defs[to], {size:'full', extraClass:'forge-preview'});
  try{ await forgeCentreStage(()=>{
    fxHook('forgeUpgrade', 'promote', document.getElementById('anvilStage'), {from: d.rarity, to: defs[to].rarity});
    return forgeSmithAnimation(beforeHTML, afterHTML, true); }); }catch(e){}
  forgeBusy = false; forgePromotePick = null; forgeSelectedId = to; renderForge();
  showToast(TX('toast.was-promoted-to', {name: escapeHtml(d.name), v2: escapeHtml(defs[to].name), v3: changed ? ' Your decks have the new card.' : ''}), 'ok');
}
function adminReelBtn(root){
  const host = adminModeEnabled && (root.querySelector('.n5-foot') || root.querySelector('.home-menu')); if(!host) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'hv2-chip'; b.id = 'adminReelBtn'; b.translate = false;
  b.innerHTML = '<span aria-hidden="true">🎬</span><b>Effects reel</b>'; b.addEventListener('click', adminReelOpen); host.appendChild(b);
}
function adminReelOpen(){
  if(!adminModeEnabled) return Promise.resolve();
  return ensureGroup('vfxreel').then(()=>{ if(adminModeEnabled && window.BwVfxReel) BwVfxReel.open(); }).catch(()=> showToast('The effects reel did not load.', 'warn'));
}
function itemDay(t){ const d = new Date(t || Date.now()); return Math.floor((d.getTime() - d.getTimezoneOffset()*60000) / 86400000); }
function adminRaidTicketsHTML(where){
  if(!adminAllowed()) return '';
  const n = currentRaidPoints();
  return `<div class="admin-rt ${where === 'hub' ? 'is-hub' : ''}" role="group" aria-label="${escapeAttr(TX('ui.raid-tickets'))}">
    <span class="admin-rt-k">🛠️ ${escapeHtml(TX('ui.raid-tickets'))}: <b data-admin-rt-now>${n}</b></span>
    <button type="button" class="btn small" data-admin-rt="1">+1</button><button type="button" class="btn small" data-admin-rt="5">+5</button>
    <label class="admin-rt-set"><span class="sr-only">${escapeHtml(TX('ui.ar-admin-rt-set'))}</span><input type="number" min="0" max="999" step="1" value="${n}" data-admin-rt-n aria-label="${escapeAttr(TX('ui.ar-admin-rt-set'))}"></label>
    <button type="button" class="btn small primary" data-admin-rt="set">${escapeHtml(TX('ui.ar-admin-rt-set'))}</button></div>`;
}
function shopRaidTicketFull(){ return raidTicketItems() >= RAID_TICKET_ITEM_CAP || shopRaidTicketStock() < 1; }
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
function tavernOffers(){ const st = tavernWeek(), defs = getCardDefs(); return st.ids.filter(id=> defs[id] && !(st.taken||[]).includes(id)); }
function deckLeaveGuard(then){
  if(!deckDirty){ then(); return true; }
  const d = getActiveDeck();
  bwChoice({title:TX('dialog.save-your-deck'), body:TX('dialog.you-changed-without-saving', {v1: d ? '“' + d.name + '”' : 'this deck'}),
    choices:[{key:'save', label:TX('dialog.save'), primary:true}, {key:'discard', label:TX('dialog.discard-changes')}, {key:'stay', label:TX('dialog.keep-editing'), ghost:true}]})
  .then(k=>{ if(k==='save'){ commitDeckDraft(); then(); } else if(k==='discard'){ discardDeckDraft(); then(); } });
  return false;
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
function shopPacksAll(){ const base = getShopPacks(); return base.concat(advancedPacksOpen().map(advancedPackOf)); }
function currencyPillHTML(kind, extraCls){
  const meta = CURRENCY_META[kind] || {glyph:'', label:kind};
  return `<span class="hud-pill cur-pill ${extraCls||''}" data-cur-kind="${escapeAttr(kind)}" title="${escapeAttr(meta.label)}">${meta.glyph} ${myCurrencies[kind]||0}<span class="cur-label">${escapeHtml(meta.label)}</span></span>`;
}
function shopKitToday(){
  if(!featureUnlockedSafe('fieldkit') && !adminModeEnabled) return null;
  const day = itemDay(), on = seededUnit('shopkit:' + day) < SHOP_KIT_CHANCE; if(!on && !adminModeEnabled) return null;
  const ids = Object.keys(ITEM_DEFS), id = ids[Math.floor(seededUnit('shopkit-item:' + day) * ids.length) % ids.length];
  return {id, day, def: ITEM_DEFS[id], price: SHOP_KIT_PRICE[id] || 100, adminOnly: !on};
}
function nav4Title(tab){ const f = NAV4_TITLE[nav4Of(tab || currentTab)]; return f ? f() : ''; }
function nav3FightSync(){ const fb = document.getElementById('nav3FightBar'); if(!fb) return; const ff = document.getElementById('ffBtn'), sk = document.getElementById('skipZone'), set = (id, f)=>{ const e = fb.querySelector('#' + id); if(e) f(e); };
  set('n3fSpeed', e=>{ e.innerHTML = ff ? ff.innerHTML : '⏩'; e.setAttribute('aria-label', ff ? ff.getAttribute('aria-label') || '' : ''); e.setAttribute('aria-disabled', String(!!ff && ff.getAttribute('aria-disabled') === 'true'));   e.hidden = !ff; });
  try{ fightRailSync(); }catch(e){} set('n3fPass', e=>{ e.textContent = sk ? sk.textContent.replace('⏭', '').trim() : ''; e.hidden = !sk; e.classList.toggle('disabled', !!(sk && sk.classList.contains('disabled'))); });
  fb.querySelectorAll('[data-real]').forEach(b=>{ const r = document.getElementById(b.dataset.real); if(b.id !== 'n3fSpeed' && b.id !== 'n3fPass'){ b.hidden = !r; if(r) b.setAttribute('aria-label', r.getAttribute('aria-label') || r.title || ''); } });
  try{ handCentre(); }catch(e){}   }
function nav3Sync(){
  try{ nav3Mount(); }catch(e){ console.error('[nav3]', e); }
  const L = nav3Layout(); document.documentElement.dataset.layout = L;
  const nav = document.getElementById('nav3Tabs'); if(nav) nav.querySelectorAll('[data-n3]').forEach(b=>{ const t = NAV3_TABS.find(x=> x.k === b.dataset.n3), on = !!t.here(), lock = nav3Locked(t);
    b.classList.toggle('is-here', on); b.classList.toggle('is-locked', !!lock); lock ? b.setAttribute('aria-disabled', 'true') : b.removeAttribute('aria-disabled'); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); b.querySelector('.n3l').textContent = t.label(); b.title = t.label(); });
  try{ nav3Coins(); nav3FightSync(); }catch(e){}
  { const t = document.getElementById('nav3Trek'), on = currentTab === 'trail'; if(t){ t.hidden = !(nav4Of(currentTab) === 'map' && res4TrailOpen()); t.classList.toggle('is-here', on); t.toggleAttribute('aria-current', on); } }
  document.body.classList.toggle('n6-named', NAV3_TABS.some(t=> !t.cls && t.here()));
  document.body.classList.toggle('n3-root', currentTab === 'home' || NAV3_TABS.some(t=> t.root && t.here() && currentTab !== 'trail' && !(currentTab === 'play' && playSubTab === 'autobattle')));
  document.querySelectorAll('.pb-shortcuts').forEach(n=>{ n.classList.toggle('n3-empty', L === 'A' && [...n.children].every(b=> ['arenaNavBtnPlay', 'forgeNavBtnPlay'].includes(b.id))); });
}
function ensureMarketStreet(){
  if(document.getElementById('marketStreet')) return;
  const el = document.createElement('div'); el.id = 'marketStreet'; el.className = 'market-street'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = marketStreetHTML(); document.body.appendChild(el);
}
function nurseTimeFactor(){ const n = nestState().nurse; if(!n) return 1; return 1 - Math.min(NURSE_SPEED_CAP, nurseMasteryOf(n) * NURSE_SPEED_PER_POINT); }
function buildNextNest(){
  const n = nestState(), nx = nextNestUnlock(n); if(!nx) return 'full'; if(!nx.reached) return 'locked'; if(!nx.affordable) return 'cost';
  myCurrencies.gold = (myCurrencies.gold||0) - (nx.cost.gold||0); myCurrencies.dust = (myCurrencies.dust||0) - (nx.cost.dust||0); saveCurrencies();
  n.built = nestBuiltCount(n) + 1; saveNestState(n); return 'ok';
}
function placeEggInNest(eggId, slot){ const n = nestState(), e = n.eggs.find(x=> x.id === eggId); if(!e || e.placed !== false) return false;
  const at = nestSlotFor(n, slot); if(!at.ok) return at.why;
  nestPinSlots(n); e.slot = at.slot;
  const now = Date.now(); e.placed = true; e.laidAt = now; e.hatchAt = now + Math.round((EGG_KINDS[e.kind] || EGG_KINDS.woodland).hatchHours*3600e3*nurseTimeFactor()); saveNestState(n);   if(e.kind !== 'baby') grantEggCardFor(e.kind); return true; }
function nestPicHTML(d, fallback){ return d && d.art ? `<img class="nest-pic" src="${escapeAttr(d.art)}" alt="" draggable="false">` : escapeHtml(fallback || ''); }
function nestItemType(e){ return e.kind==='baby' ? (e.type || 'woodland') : ((EGG_KINDS[e.kind]||EGG_KINDS.woodland).type); }
function openNursePicker(){
  const defs = getCardDefs(), n = nestState();
  const ids = Object.keys(defs).filter(id=> nurseEligible(id) && ((myCardCopies[id]||[]).length || id==='wandering-traveller'));
  const choice = ids.map(id=> ({id, label:`${defs[id].icon||''} ${defs[id].name}`})).sort((a, b)=> nurseMasteryOf(b.id) - nurseMasteryOf(a.id));
  if(!choice.length){ showToast(TX('toast.you-need-a-unique-card-or'), 'warn'); return; }
  const ov = document.createElement('div'); ov.className = 'modal-overlay'; ov.innerHTML = `<div class="modal" role="dialog" aria-label="Choose your Nurse master" style="max-width:420px"><h3>🧑‍🍼 Choose your Nurse master</h3><p class="panel-sub">Once you have one, you can swap but never go back to none. ${NURSE_ICON} is each card's Nursing mastery (Rarity + Level, +5 with Nursing, +3 once it reaches 10): the higher, the faster the nests work.</p><div class="lp-grid">${choice.map(c=> `<button type="button" class="lp-item ${c.id===n.nurse?'is-on':''}" data-nurse="${escapeAttr(c.id)}"><span class="lp-tile">${cardTileHTML(defs[c.id], {inPlay:true})}${nurseChipHTML(c.id)}</span><b>${escapeHtml(defs[c.id].name)}</b></button>`).join('')}</div><div class="modal-actions"><button type="button" class="btn" data-close>Close</button></div></div>`;
  document.body.appendChild(ov);
  ov.addEventListener('click', e=>{ const b = e.target.closest('[data-nurse]'); if(b){ const st = nestState(); st.nurse = b.dataset.nurse; saveNestState(st); ov.remove(); renderNest(); return; } if(e.target===ov || e.target.closest('[data-close]')) ov.remove(); });
}
function packCardPool(defs, pool, exact, gated){
  defs = defs || getCardDefs();
  if(pool === 97) return [...new Set([1, 2, 3, 4, 5, 98].flatMap(n=> packCardPool(defs, n, exact, gated)))];
  const ok = pool === 'basic' ? new Set(BASIC_PACK_TIERS) : (pool===1 && !exact) ? new Set(BASIC_PACK_POOLS) : null;
  const early = gated && !pitchingUnlocked() && !adminModeEnabled;
  const reach = !gated || adminModeEnabled ? Infinity : (()=>{ try{ return trackMapReached(); }catch(e){ return 0; } })();
  return Object.keys(defs).filter(id=>{ const d = defs[id]; if(d.derivedFrom || /@(lv|p)\d/.test(id)) return false;   if(d.token || d.test || isUnattainable(d) || isEasterEgg(d)   || hofBlocked(d, defs) || (SPELLS_SHELVED && d.cardType === 'spell') || isEquipmentDef(d)) return false; if(early && (d.cost||0) > 0) return false; if(!packCardReached(d, reach)) return false; const n = packPoolOf(d); return n && (!pool || (ok ? ok.has(n) : n === pool)); });
}
function packGlint(){ return ensureGroup("pack").then(()=> packGlint.apply(this, arguments)); }
function queuePackReveal(pack, o){ packRevealQueue.push({pack, o}); schedulePackReveals(); }
function packRevealReady(){
  const ov = document.getElementById('packOpenOverlay'); if(ov && !ov.hidden) return false;
  { const ag = document.getElementById('authGateOverlay'); if((ag && !ag.hidden) || document.querySelector('.bw-sheet-ov')) return false; }
  if(typeof matchState !== 'undefined' && matchState) return false;
  if(document.querySelector('.winloss-overlay')) return false;
  if(packHoldForReplay && Date.now() - packHoldForReplay < 6000) return false;
  try{ if(document.querySelector('.map-veil, .pl1-xp-float') || mapTitleHold() || (pl1XpPending && Date.now() - pl1XpPending.at < 15000 && !(typeof matchState !== 'undefined' && matchState))) return false; }catch(e){}
  return true;
}
function factionReceived(st){ st = st || loadFactionPool(); return Math.max(0, +st.received || 0); }
function loadJourneys(){ try{ const o = JSON.parse(localStorage.getItem(JOURNEYS_KEY) || '{}'); return (o && typeof o === 'object') ? o : {}; }catch(e){ return {}; } }
function journeyStepFor(mapId, nodeKey){ const st = loadJourneys(); return Object.keys(SUBFACTION_JOURNEYS).find(k=>{ const j = SUBFACTION_JOURNEYS[k], n = st[k]|0, step = j.steps[n]; return step && step[0] === mapId && step[1] === nodeKey; }) || null; }
function freePacksPayOwed(){ const done = loadConquestProgress().completed || [], f = loadDialogueFlags(), mains = mainConquestMaps();
  const due = [25, 30, 35, 40].filter(n=> mains[n] && !f['boss:pack' + n] && done.includes(conquestNodeId(mains[n].id, mapRewardNodeKey(mains[n]))));
  due.forEach(n=>{ setDialogueFlag('boss:pack' + n, true); holdPackForArmoury({kind:'free', id:MAP_FREE_PACKS[n]}); }); return due.length; }
function saveFreePacks(o){ try{ localStorage.setItem(FREE_PACKS_KEY, JSON.stringify(o)); }catch(e){} }
function rewardPackBoosterHTML(info, cls){ return info ? boosterHTML({id:info.id, name:info.name.replace(/^Free /, ''), icon:info.icon, tint:info.tint}, cls) : ''; }
function aboutYouHTML(){
  const p = loadPersonal(); const [bm, bd] = (p.birthday || '').split('-').map(Number);
  return `<div class="ay-row"><span>🎂 Birthday</span><select id="ayBMonth" aria-label="Birthday month"><option value="">Month</option>${MONTHS.map((m, i)=> `<option value="${i+1}" ${bm===i+1?'selected':''}>${m}</option>`).join('')}</select>
      <select id="ayBDay" aria-label="Birthday day"><option value="">Day</option>${Array.from({length:31}, (_, i)=> `<option value="${i+1}" ${bd===i+1?'selected':''}>${i+1}</option>`).join('')}</select></div>`;
}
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
function checkBirthdayGift(){
  const p = loadPersonal(); if(!p.birthday) return;
  const now = new Date(), today = `${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
  if(today !== p.birthday || p.giftYear === now.getFullYear()) return;
  p.giftYear = now.getFullYear(); savePersonal(p);
  Object.entries(BIRTHDAY_GIFT).forEach(([k, v])=> grantCurrency(k, v));
  try{ showToast(TX('toast.happy-birthday-the-bramblewood-left-you', {v1: cloudUserLabel ? ', ' + String(cloudUserLabel).split(' ')[0] : '', gold: BIRTHDAY_GIFT.gold, gems: BIRTHDAY_GIFT.gems}), 'ok'); SoundKit.win && SoundKit.win(); }catch(e){}
}
function res3LevelTrackState(){ try{ const v = JSON.parse(localStorage.getItem(RES3_LEVEL_TRACK_KEY) || 'null'); return v && typeof v.granted === 'number' ? v : null; }catch(e){ return null; } }
function res4TrailOnCounter(counter, q){
  const st = res4TrailState();
  if(counter === 'wins' && st.winDay !== st.day){ st.winDay = st.day; res4TrailEarn(st, TRAIL_FIRST_WIN, 'ui.res4-why-win'); }
  res4TrailPayChallenges(st, q);
}
function res4TrailChallengeLabel(c){ return TX(c.label, {n: c.goal}); }
function res4TrailRefreshBadges(){
  const n = res4TrailOpen() ? res4TrailClaimable() : 0;
  document.querySelectorAll('[data-trail-badge]').forEach(el=>{ el.querySelectorAll('.home-badge').forEach(b=> b.remove()); if(n > 0){ const s = document.createElement('span'); s.className = 'home-badge'; s.textContent = n; el.appendChild(s); } });
}
function profileAccountHTML(extra){
  const on = isSignedIn();
  const body = !on ? `<span class="sr-only" id="cloudSyncStatusLine"></span>${authFormHTML('profile')}` : `<p class="pf-acct-line">${cloudUserEmail ? escapeHtml(cloudUserEmail) + ' · ' : ''}<span id="cloudSyncStatusLine">Checking…</span></p>
    ${userHasPasswordIdentity() ? '' : `<details class="add-password"><summary>Add a password (to also log in with email)</summary>
      <form id="addPasswordForm" class="auth-email-form"><input id="addPasswordInput" type="password" placeholder="New password (8+ characters)" autocomplete="new-password" minlength="8"><div class="auth-actions"><button type="submit" class="btn primary">Save password</button></div><div class="cloud-link-msg" id="addPasswordMsg" hidden></div></form></details>`}`;
  return `<details class="panel pf-account" id="cloudAccountPanel"><summary><span class="pf-dot${on ? ' ok' : ''}" aria-hidden="true"></span>${on ? `<b>${escapeHtml(cloudUserLabel || 'Your account')}</b>` : `<b>${escapeHtml(TX('ui.pf-signin'))}</b>`}<span class="pf-go" aria-hidden="true">›</span></summary>
    ${body}${extra}
  </details>`;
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
function marketNet(price){ return Math.max(1, Math.floor((Math.floor(Number(price)||0) * Math.round((1-MARKET_FEE)*100)) / 100)); }
function rpcMissing(err){ const code = String((err && err.code) || ''), msg = String((err && (err.message || err.details)) || ''); return code === 'PGRST202' || code === '42883' || /could not find the function/i.test(msg); }
function placeOverlay(cls, html, ms){
  const f = document.createElement('div'); f.className = cls; f.setAttribute('aria-hidden','true'); f.innerHTML = html || '';
  document.body.appendChild(f); setTimeout(()=> f.remove(), ms || 900);
}
function splashArtURL(){
  const v = getComputedStyle(document.documentElement).getPropertyValue('--splash-art').trim();
  const m = v.match(/^url\((['"]?)(.*)\1\)$/); return m ? m[2] : '';
}
function caveSeeded(str){ let h = 2166136261 >>> 0; for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ()=>{ h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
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
function rankTake(kind, s, d){
  const note = d.status === 'unknown' ? 'offline' : d.draw ? 'draw' : d.refused === 'fast' ? 'fast' : d.refused || d.status === 'lapsed' ? 'lapsed' : null;
  const out = note || !d.state ? {note: note || 'lapsed'} : rankOut(kind, rankState(kind, s), d.state, d);
  if(d.state) s[kind] = d.state; delete rankHomeAt[kind]; return rankLast(kind, s, out);
}
function rankGone(kind, s, g){
  const out = g.free ? {note: 'gone-free', n: g.n | 0, max: g.max | 0} : g.delta == null ? {note: 'gone-place'} : {note: 'gone', d: Math.round(g.delta)}; rankLast(kind, s, out);
  try{ showToast(rankNoteText(out), g.free ? 'ok' : 'warn'); }catch(e){}
}