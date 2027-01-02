
function chargeParts(c){ if(!c || typeof c !== 'object') return null; const n = Math.max(1, Math.floor(Number(c.n)||1)); const act = c.do && typeof c.do === 'object' ? c.do : c; return act && act.do ? {n, act} : {n, act:null}; }
function currentCardByUidSafe(u){ try{ return typeof currentCardByUid === 'function' ? currentCardByUid(u) : null; }catch(e){ return null; } }
function kwGlossOf(key){
  if(_kwG.has(key)) return _kwG.get(key);
  const kw = keywordRegistry().list.find(x=> x.key === key); let g = null;
  if(kw && kw.gloss) g = {name: kw.gloss.name, c: kw.gloss.c || kw.c, text: kw.gloss.text};
  else if(kw && key.indexOf('res:') === 0 && KW_RES_TIP[key.slice(4)]) g = {name: key.slice(4), c: kw.c, text: TX(KW_RES_TIP[key.slice(4)])};
  _kwG.set(key, g); return g;
}
function sknew1LogText(ev, nm){
  if(!ev || ev.type !== 'statusFx') return null;
  if(ev.kind === 'haste') return {cls:'', text:TX('ui.sknew1-log-haste', {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.amount||1})};
  if(ev.kind === 'temper' || ev.kind === 'sharpen') return {cls:'', text:TX('ui.sknew1-log-' + ev.kind, {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.total||ev.amount||1})};
  if(ev.kind === 'endurance') return {cls:'heal', text:TX('ui.sknew1-log-endurance', {name: nm(ev.targetDefId)})};
  if(ev.kind === 'hibernateWake') return {cls:'heal', text:TX('ui.sknew1-log-hib-wake', {name: nm(ev.targetDefId)})};
  return null; }
function sknew1Vfx(ev){
  if(!ev || !matchState || ev.type !== 'statusFx') return; const m = matchState, rc = m.replayCards && ev.targetUid != null ? m.replayCards[ev.targetUid] : null, el = boardCardEl(ev.targetUid);
  const fl = (txt, cls)=>{ if(el) try{ floatText(el, txt, cls); }catch(e){} }, snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} }, refresh = ()=>{ try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} };
  if(ev.dart){ const from = boardCardEl(ev.attUid); if(from && el) try{ spawnProjectile(from, el, '🎯'); }catch(e){} }
  if(ev.kind === 'haste'){ if(rc) rc.hastened = ev.total != null ? ev.total : Math.min(3, (rc.hastened||0) + (ev.amount||1)); fl(`🥾 +${ev.amount||1}`, 'quick'); snd('rallyTone'); refresh(); return; }
  if(ev.kind === 'temper'){ if(rc) rc.tempered = ev.total||0; if(ev.amount > 0) fl(`🛡️ +${ev.amount}`, 'buff'); snd('shieldTone'); refresh(); return; }
  if(ev.kind === 'sharpen'){ if(rc){ rc.sharp = ev.total||0; rc.atk = (rc.atk||0) + (ev.amount||0); } if(ev.amount > 0) fl(`⚔️ +${ev.amount}`, 'buff'); snd('rallyTone'); refresh(); return; }
  if(ev.kind === 'endurance'){ if(rc) rc.hp = 1; fl('❤️‍🩹 1', 'heal'); snd('healTone'); refresh(); return; }
  if(ev.kind === 'hibernateWake'){ if(rc){ rc.hibernating = false; rc.asleep = 0; if(ev.atk != null) rc.atk = ev.atk; if(ev.maxHp != null) rc.maxHp = ev.maxHp; if(ev.hp != null) rc.hp = ev.hp; } if(el) el.classList.remove('en6-hib-pulse'); fl(`🛌 +${ev.amount||1}/+${ev.amount||1}`, 'heal'); snd('healTone'); refresh(); return; }
}
function sknew1StatusBadges(c, badges){
  if(c.hastened > 0) badges.push(`<span class="abadge hastened" title="${escapeAttr(TX('ui.sknew1-hastened-tip', {n: c.hastened}))}">🥾${c.hastened}</span>`);
  if(c.tempered > 0) badges.push(`<span class="abadge tempered" title="${escapeAttr(TX('ui.sknew1-tempered-tip', {n: c.tempered}))}">🛡️${c.tempered}</span>`);
  if(c.sharp > 0) badges.push(`<span class="abadge sharp" title="${escapeAttr(TX('ui.sknew1-sharp-tip', {n: c.sharp}))}">⚔️${c.sharp}</span>`); }
function sknew2LogText(ev, nm){
  if(!ev || ev.type !== 'statusFx') return null;
  if(ev.kind === 'sweepWide') return {cls:'', text:TX('ui.sknew2-log-sweep', {name: nm(ev.attDefId)})};
  if(ev.kind === 'excavate') return {cls:'', text: ev.from === 'none' ? TX('ui.sknew2-log-excavate-none', {name: nm(ev.attDefId)}) : sknew2Mine(ev) ? TX('ui.sknew2-log-excavate', {name: nm(ev.attDefId), card: nm(ev.drewDefId)}) : TX('ui.sknew2-log-excavate-foe', {name: nm(ev.attDefId)})};
  return null; }
function sknew2Vfx(ev){
  if(!ev || !matchState || ev.type !== 'statusFx' || (ev.kind !== 'sweepWide' && ev.kind !== 'excavate')) return; const el = boardCardEl(ev.attUid); if(!el) return;
  if(ev.kind === 'sweepWide'){ try{ floatText(el, '🧹 ' + TX('ui.skn-sweep') + '!', 'quick'); SoundKit.sweepTone(); }catch(e){} return; }
  try{ floatText(el, ev.from === 'none' ? '⛏️ …' : '⛏️ ' + (ev.from === 'deck' ? '🦴 ' : '') + (sknew2Mine(ev) ? cardName(ev.drewDefId) : '+1 🂠'), 'buff'); SoundKit.excavateDig && SoundKit.excavateDig(); }catch(e){} }
function noteMapEnteredForReveal(mapId){ let n = null; try{ const em = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS.find(x=> x.id === mapId) : null; if(!(em && em.endless && !em.sub)) n = mapNumberOf(mapId); }catch(e){} if(n == null) return;
  const st = skillRevealState(); if(n > st.maxMap) st.maxMap = n;
  try{ const mp = CONQUEST_MAPS.find(x=> x.id === mapId); if(DARK_MAPS.has(mapId) || (mp && subMapIsDark(mp))) Object.keys(SKILL_REVEAL_MAP).forEach(k=>{ if(SKILL_REVEAL_MAP[k].darkMap && !st.keys.includes(k)) st.keys.push(k); }); }catch(e){}
  st.fresh = (st.fresh || []).filter(x=> !x.seen);
  Object.keys(SKILL_REVEAL).forEach(k=>{ if(SKILL_REVEAL[k] <= n && !st.keys.includes(k)){ st.keys.push(k); if(!SKILL_NEW_SKIP.has(k) && !st.fresh.some(x=> x.k === k)) st.fresh.push({k, seen:false}); } }); skillRevealSave(st); }
function skillHiddenNow(key){ try{ if((matchState && matchState.mode === 'rogue') || document.body.classList.contains('play-ex')  ) return false; }catch(e){}   if(key && !TUT12_SHOWN.has(key) && revealTut12()) return true;   return hiddenSkillSet().has(key); }
function ui23DarkBlindPip(c){ try{ const m = matchState; if(!c || !m || m.over || !m.engine || !m.engine.darkMissOf || !m.players) return '';
  let pid = null; [1, 2].forEach(p=>{ const pl = m.players[p]; if(pl && pl.row && [...pl.row.left, ...pl.row.center, ...pl.row.right].some(x=> x && x.uid === c.uid)) pid = p; }); if(pid == null) return '';
  const x = m.engine.darkMissOf(c, pid, m.players); if(!(x > 0)) return '';
  const tip = x >= 1 ? TX('ui.dark-miss-all') : TX('ui.dark-miss-share', {share: x >= 0.5 ? '1/2' : '1/4'});
  return `<span class="abadge blind ui23-darkblind" title="${escapeAttr(tip)}">${iconHTML('blind-now', '🕶️')}</span>`; }catch(e){ return ''; } }
function cheat2FightStart(deck){
  const d = {}, lv = {}, missing = [], hero = typeof HERO_ID !== 'undefined' ? HERO_ID : 'hero', defs = typeof getCardDefs === 'function' ? getCardDefs() : {};
  Object.keys(deck || {}).forEach(id=>{ const n = deck[id] | 0; if(n <= 0) return; d[id] = n; if(id === hero || /[~@]/.test(id)) return;
    try{ if(typeof deckCopyEntries === 'function') lv[id] = deckCopyEntries(id, n).map(e=> e.gem ? [e.L, e.gem] : e.L); }catch(e){}
    try{ if(typeof ownedCopiesOf === 'function' && defs[id] && ownedCopiesOf(id) === 0
      && !(typeof isUnlimitedCard === 'function' && isUnlimitedCard(id))) missing.push(id); }catch(e){} });
  cheat2Mem.fight = {at: Date.now(), deck: d, lv, missing};
}
function standardFormatOn(){ try{ return localStorage.getItem(STANDARD_FORMAT_KEY)==='1'; }catch(e){ return false; } }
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
function sk1LogText(ev, nm){
  if(ev && ev.type === 'feed') return {cls:'', text:TX('ui.eng23-log-feed', {name: nm(ev.eatenDefId), n: ev.repair||0, a: ev.attack||0, left: ev.left||0})};
  if(ev && ev.type === 'statusFx' && ev.kind === 'aimedBolt') return {cls:'', text: ev.castle ? TX('ui.eng23-log-bolt-bramble', {n: ev.amount||0}) : TX('ui.eng23-log-bolt', {name: nm(ev.targetDefId), n: ev.amount||0})};
  if(ev && ev.type === 'statusFx' && ev.kind === 'skitter') return {cls:'', text:TX('ui.eng23-log-skitter', {name: nm(ev.attDefId)})};
  if(ev && ev.type === 'statusFx' && ev.kind === 'grantFastForward') return {cls:'', text:TX('ui.eng23-log-ff', {name: nm(ev.targetDefId), n: ev.amount||1})};
  if(ev && ev.type === 'statusFx' && ev.kind === 'prepare') return {cls:'', text:TX('ui.eng1202-log-prepare', {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.amount||1})};
  if(ev && ev.type === 'statusFx' && ev.kind === 'miasma') return {cls:'poison', text:TX('ui.engsk1208-log-miasma', {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.amount||1})};
  if(!ev || ev.type !== 'statusFx') return null;
  const s = n=> n === 1 ? '' : 's';
  if(ev.kind === 'spellward' || ev.kind === 'spellshield') return {cls:'', text:TX('ui.log-spellward', {att: nm(ev.attDefId), name: nm(ev.targetDefId)})};
  if(ev.kind === 'expose') return {cls:'', text:TX('ui.log-expose-rounds', {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.amount||1, s: s(ev.amount||1)})};
  if(ev.kind === 'exploit') return {cls:'', text:TX('ui.log-exploit', {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.amount||1, s: s(ev.amount||1)})};
  if(ev.kind === 'exploitHit') return {cls:'', text:TX('ui.log-exploit-hit', {name: nm(ev.targetDefId), b: ev.bonus||1, n: ev.amount||0})};
  if(ev.kind === 'exploitFade') return {cls:'', text:TX('ui.log-exploit-fade', {name: nm(ev.targetDefId)})};
  if(ev.kind === 'rend') return {cls:'', text:TX('ui.log-brittle', {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.amount||1})};
  if(ev.kind === 'vulnHit') return {cls:'', text:TX('ui.log-vuln-hit', {name: nm(ev.targetDefId), n: ev.amount||0})};
  if(ev.kind === 'enfeeble') return {cls:'', text:TX('ui.log-enfeeble', {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.amount||1})};
  if(ev.kind === 'feebleHit') return {cls:'', text:TX('ui.log-feeble-hit', {name: nm(ev.targetDefId), n: ev.amount||0})};
  if(ev.kind === 'scared') return {cls:'', text:TX('ui.skin3-log-scared', {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.amount||1})};
  if(ev.kind === 'harden' || ev.kind === 'embolden') return {cls:'', text:TX('ui.focus2-log-' + ev.kind, {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.amount||1})};
  if(ev.kind === 'grant') return {cls:'gold', text:TX('ui.log-grant', {att: nm(ev.attDefId), name: nm(ev.targetDefId), skill: (ev.skills || []).map(k=> (PASSIVE_DEFS.find(p=> p.key === k) || {}).label || k).join(', ')})};
  if(ev.kind === 'poisonPulse') return {cls:'poison', text:TX('ui.log-poison-pulse', {att: nm(ev.attDefId), name: nm(ev.targetDefId)})};
  if(ev.kind === 'punish') return {cls:'', text:TX('ui.log-punish', {att: nm(ev.attDefId), name: nm(ev.targetDefId), dmg: ev.dmg||0})};
  if(ev.kind === 'sk1Aura'){ if(ev.atk > 0) return {cls:'', text:TX('ui.log-formation', {name: nm(ev.targetDefId), n: ev.atk})};
    if(ev.atk < 0) return {cls:'', text:TX('ui.log-isolation', {name: nm(ev.targetDefId), n: -ev.atk})}; return {cls:'', text:TX('ui.log-aura-off', {name: nm(ev.targetDefId)})}; }
  return null;
}
function sk1Vfx(ev){
  if(!ev || !matchState) return; const m = matchState;
  const fl = (el, txt, cls)=>{ if(el) try{ floatText(el, txt, cls); }catch(e){} };
  const snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} };
  const rcOf = u=> m.replayCards && u != null ? m.replayCards[u] : null;
  const refresh = u=>{ try{ updateCardStatusDisplay(u); }catch(e){} };
  if(ev.type === 'triggerFired' && ev.hook === 'onEnemyEnter'){ fl(boardCardEl(ev.uid), TX('ui.float-sentry'), 'quick'); snd('ambushTone'); return; }
  if(ev.type === 'feed'){ (ev.uids || []).forEach(u=>{ const r = rcOf(u); if(r) r.atk = (r.atk||0) + (ev.attack||0); fl(boardCardEl(u), `🍖 +${ev.attack||0}⚔`, 'buff'); refresh(u); }); try{ const h = hqTileEl(ev.side); if(h) floatText(h, `🍖 +${ev.repair||0}❤`, 'heal'); }catch(e){} snd('healTone'); return; }
  if(ev.type === 'fastForward'){ const r = rcOf(ev.uid); if(r) r.ffCounters = 0; refresh(ev.uid); return; }
  if(ev.type === 'statusEnd' && ['vulnerable'  , 'feeble', 'hardened', 'emboldened', 'scared'  , 'hastened'  ].includes(ev.status)){ const r = rcOf(ev.uid); if(r) r[ev.status] = 0; refresh(ev.uid); return; }
  if(ev.type !== 'statusFx') return;
  const rc = rcOf(ev.targetUid), el = boardCardEl(ev.targetUid);
  if(ev.kind === 'grantFastForward'){ if(rc) rc.ffCounters = (rc.ffCounters||0) + (ev.amount||1); fl(el, `⏩ +${ev.amount||1}`, 'quick'); refresh(ev.targetUid); return; }
  if(ev.kind === 'prepare'){ if(rc) rc.wait = ev.wait; fl(el, `⏳ -${ev.amount||1}`, 'quick'); snd('waitTickTone'); try{ updateCardWaitDisplay(ev.targetUid, ev.wait); }catch(e){} return; }
  if(ev.kind === 'miasma'){ if(rc && ev.totals) Object.keys(ev.totals).forEach(k=>{ rc[k] = ev.totals[k]; }); fl(el, `🤮 +${ev.amount||1}`, 'poison'); snd('poisonApply'); refresh(ev.targetUid); return; }
  if(ev.kind === 'skitter'){ fl(el, `🐾 ${TX('ui.eng23-skitter-name')}`, 'quick'); return; }
  if(ev.kind === 'aimedBolt'){ const from = hqTileEl(ev.side), to = ev.castle ? hqTileEl(ev.targetSide) : el; if(from && to) try{ spawnProjectile(from, to, '🏹'); }catch(e){} return; }
  if(ev.kind === 'exploit'){ if(rc) rc.exploit = (rc.exploit||0) + (ev.amount||1); fl(el, TX('ui.float-exploit'), 'debuff'); snd('exposeTone'); refresh(ev.targetUid); return; }
  if(ev.kind === 'exploitHit'){ if(rc) rc.exploit = ev.amount||0; fl(el, `🩻 +${ev.bonus||1}`, 'debuff'); refresh(ev.targetUid); return; }
  if(ev.kind === 'exploitFade'){ if(rc) rc.exploit = 0; refresh(ev.targetUid); return; }
  const tok3 = (f, n)=>{ if(rc) rc[f] = ev.total != null ? ev.total : Math.min(3, (rc[f]||0) + (n||1)); };
  if(ev.kind === 'rend'){ tok3('brittle', ev.amount); fl(el, TX('ui.float-brittle'), 'debuff'); snd('rendMarkTone'); refresh(ev.targetUid); return; }
  if(ev.kind === 'vulnHit'){ if(rc) rc.vulnerable = ev.amount||0; fl(el, '💔 ×2', 'debuff'); snd('vulnTick'); refresh(ev.targetUid); return; }
  if(ev.kind === 'enfeeble'){ tok3('feeble', ev.amount); fl(el, TX('ui.float-feeble'), 'debuff'); snd('enfeebleTone'); refresh(ev.targetUid); return; }
  if(ev.kind === 'harden' || ev.kind === 'embolden'){ tok3(ev.kind === 'harden' ? 'hardened' : 'emboldened', ev.amount); fl(el, TX('ui.focus2-float-' + ev.kind), 'buff'); snd(ev.kind === 'harden' ? 'shieldTone' : 'rallyTone'); refresh(ev.targetUid); return; }
  if(ev.kind === 'scared'){ if(rc) rc.scared = Math.max(rc.scared||0, ev.amount||1); fl(el, TX('ui.skin3-float-scared', {n: ev.amount||1}), 'debuff'); snd('enfeebleTone'); refresh(ev.targetUid); return; }
  if(ev.kind === 'feebleHit'){ if(rc) rc.feeble = ev.amount||0; fl(el, '🪶 ×½', 'debuff'); snd('feebleTick'); refresh(ev.targetUid); return; }
  if(ev.kind === 'grant'){ fl(el, `🎁 ${(ev.skills || []).map(k=> (PASSIVE_DEFS.find(p=> p.key === k) || {}).label || k).join(', ')}`, 'buff'); snd('rallyTone'); return; }
  if(ev.kind === 'punish'){ fl(el, TX('ui.float-punish'), 'debuff'); snd('ambushTone'); return; }
  if(ev.kind === 'spellward' || ev.kind === 'spellshield'){ const se = boardCardEl(ev.attUid); if(se){ fl(se, '🪬', 'buff'); try{ flashShield(se); }catch(e){} } return; }
  if(ev.kind === 'sk1Aura'){ if(rc){ rc.sk1Atk = ev.atk||0; if(ev.maxHpNow != null){ rc.maxHp = ev.maxHpNow; rc.hp = ev.hpNow; } }
    if(ev.dAtk) fl(el, ev.dAtk > 0 ? `${ev.atk > 0 ? '🔗' : '🏝️'} +${ev.dAtk}/+${ev.dHp}` : `${ev.atk >= 0 && !ev.isolation ? '🔗' : '🏝️'} ${ev.dAtk}/${ev.dHp}`, ev.dAtk > 0 ? 'buff' : 'debuff');
    refresh(ev.targetUid); return; }
}
function sk1StatusBadges(c, badges){
  if(c.ffCounters > 0) badges.push(`<span class="abadge ff-tokens" data-ff="${c.ffCounters}" title="${escapeAttr(TX('ui.eng23-ff-tip', {n: c.ffCounters}))}">⏩${c.ffCounters}</span>`);
  if(c.exploit > 0) badges.push(`<span class="abadge exploit" title="${escapeAttr(TX('ui.exploit-tip', {n: c.exploit, s: c.exploit === 1 ? '' : 's'}))}">🩻${c.exploit}</span>`);
  if(c.vulnerable > 0) badges.push(`<span class="abadge exploit vulnerable" title="${escapeAttr(TX('ui.vulnerable-tip', {n: c.vulnerable, s: c.vulnerable === 1 ? '' : 's'}))}">💔${c.vulnerable}</span>`);
  if(c.feeble > 0) badges.push(`<span class="abadge exploit feeble" title="${escapeAttr(TX('ui.feeble-tip', {n: c.feeble, s: c.feeble === 1 ? '' : 's'}))}">🪶${c.feeble}</span>`);
  if(c.scared > 0) badges.push(`<span class="abadge exploit scared" title="${escapeAttr(TX('ui.skin3-scared-tip', {n: c.scared}))}">😱${c.scared}</span>`);
  if(c.hardened > 0) badges.push(`<span class="abadge hardened" title="${escapeAttr(TX('ui.focus2-hardened-tip', {n: c.hardened}))}">🗻${c.hardened}</span>`);
  if(c.emboldened > 0) badges.push(`<span class="abadge emboldened" title="${escapeAttr(TX('ui.focus2-emboldened-tip', {n: c.emboldened}))}">💪${c.emboldened}</span>`);
  const a = c.sk1Atk || 0; if(a > 0) badges.push(`<span class="abadge formation" title="${escapeAttr(TX('ui.aura-formation-tip', {n: a}))}">🔗+${a}</span>`);
  else if(a < 0) badges.push(`<span class="abadge isolation" title="${escapeAttr(TX('ui.aura-isolation-tip', {n: -a}))}">🏝️${a}</span>`);
}
function en5StatusBadges(c, badges){ const on = String((c && (c.en5On != null ? c.en5On : c._en5On)) || '').split(',').filter(k=> EN5_STATE_KEYS[k] && !ENG25_STATE_CHIPS.has(k));
  on.forEach(k=> badges.push(`<span class="abadge en5-state" data-en5="${k}" title="${escapeAttr(TX('ui.en5-state-on-tip', {skill: TX('ui.skn-' + EN5_STATE_KEYS[k].tx)}))}">${EN5_STATE_KEYS[k].ico}</span>`)); }
function en4StatusBadges(c, badges){ if(c && c.gpoison > 0) badges.push(`<span class="abadge gpoison" title="${escapeAttr(TX('ui.en4-gp-tip', {n: c.gpoison, d: c.gpoison}))}">💀${c.gpoison}</span>`); }
function animalGroupOf(a){ return a ? (ANIMAL_GROUPS[a] || String(a).split(' ').pop()) : ''; }
function art19Cls(id, m){
  try{ art19Css(); }catch(e){}
  id = ART19_REUSE[id] || id;
  const fr = ART19_FRAME[id] ? ' bff bff-' + ART19_FRAME[id] : '';
  if(!ART19_BF.has(id)) return sceneCls(id) + fr;
  const n = 1 + (ART19_BF_ALT[id] || 0);
  if(n > 1 && m && !m.bf19v) m.bf19v = 1 + Math.floor(performance.now()) % n;
  const v = n > 1 && m ? m.bf19v : 1;
  return ' bf19 bf19-' + id + (v > 1 ? '-' + v : '') + (ART_V['grounds/' + id] || TENT_FLOOR.has(id) ? ' bfg bfg-' + id : '') + fr;
}
function shieldSVG(cls, magic){ const mark = (cls === 'amend-up' ? SHIELD_MARK.up : cls === 'amend-down' ? SHIELD_MARK.down : '') || (magic ? SHIELD_MARK.magic : '');
  return `<svg class="sh${cls ? ' ' + cls : ''}" viewBox="0 0 20 22" aria-hidden="true"><path d="M10 1.2 18.8 3.6V11c0 4.9-3.7 8.2-8.8 10-5.1-1.8-8.8-5.1-8.8-10V3.6z"/><path class="half" d="M10 1.2 18.8 3.6V11c0 4.9-3.700 8.200-8.800 10z"/>${mark}</svg>`; }
function liveArmorOf(c){ const m = matchState; try{ return m && m.engine && m.engine.armorNow && c ? m.engine.armorNow(c, m.players) : null; }catch(e){ return null; } }
function paintArmorRow(tile, html){ const st = tile && tile.querySelector(':scope > .stats'); if(!st) return; const old = st.querySelector('.armor-row'); if((old ? old.outerHTML : '') === html) return; if(old) old.remove(); if(html) st.insertAdjacentHTML('beforeend', html); }
function cardChipHTML(d, opts){
  opts = opts || {}; d = d || {}; const [rA, rB] = rarityStops(d.rarity || 'common');
  const nm = opts.mystery ? '?' : (d.name || d.id || '');
  const disc = opts.mystery ? '<span class="cc-disc is-back" data-ico="❓" aria-hidden="true"></span>'
    : `<span class="cc-disc" aria-hidden="true"${d.art ? '' : ` data-ico="${escapeAttr(d.icon || '🃏')}"`}>${d.art ? `<img class="cc-art" src="${escapeAttr(d.art)}" alt="" draggable="false" decoding="async" loading="lazy">` : ''}</span>`;
  const st = opts.stat && !opts.mystery && d.health != null ? `<span class="cc-st" aria-hidden="true">⚔${d.attack || 0} ❤${d.health}</span>` : '';
  const n = opts.n > 1 ? `<b class="cc-n" aria-hidden="true">×${opts.n}</b>` : '';
  return `<span class="card-chip ${rarityTierClass(d.rarity)}${opts.mystery ? ' is-mystery' : ''} ${opts.extraClass || ''}" data-size="chip"${opts.noDefid || opts.mystery || !d.id ? '' : ` data-defid="${escapeAttr(d.id)}"`} role="img" aria-label="${escapeAttr(opts.label || (nm + (opts.n > 1 ? ' ×' + opts.n : '')))}" style="--rarity-a:${rA}; --rarity-b:${rB}" ${opts.attrs || ''}>${disc}<span class="cc-nm">${escapeHtml(nm)}</span>${st}${n}</span>`;
}
function cardChipEl(d, opts){ const t = document.createElement('template'); t.innerHTML = cardChipHTML(d, opts); return t.content.firstElementChild; }
function cp1Prog(players, pid, c, k){ try{ const eng = matchState && matchState.engine; return eng && eng.pipProgress && players ? (eng.pipProgress(players, pid, c).find(x=> x.key === k) || null) : null; }catch(err){ return null; } }
function cp1HandPip(k, d, html){ try{ if(!CP1_COUNT.has(k) || !d || !matchState || matchState.over) return html; const r = cp1Prog(matchState.players, viewerHandPid(matchState), {defId: d.id, uid: -1}, k); if(!r) return html; const o = cp1Out(k, r);
  return `<span class="p2-pip p2-cnt ${o.on ? 'p2-on' : 'p2-off'}${o.inl ? ' p2-col' : ''}" data-p2="${k}" title="${escapeAttr(o.tip)}" aria-label="${escapeAttr(o.tip)}">${html.replace(/ (title|aria-label)="[^"]*"/g, '')}${o.inl ? `<b class="p2-n">${o.inl}</b>` : ''}</span>`; }catch(err){ return html; } }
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
function noteSpawnOrigins(events){
  try{ (events || []).forEach(ev=>{
    if(!ev) return;
    const uids = ev.type === 'play' ? ((ev.leader || ev.reserve || ev.uid == null) ? [] : [ev.uid]) : ev.type === 'spawn' && ev.cause !== 'shieldCall' ? (ev.placements ? ev.placements.map(p=> p.uid) : (ev.uids || [])) : [];
    const fresh = uids.filter(u=> u != null && !pendingEntranceOrigins.has(String(u)));
    if(!fresh.length) return;
    const o = spawnerOrigin(ev); if(o) fresh.forEach(u=> pendingEntranceOrigins.set(String(u), Object.assign({}, o, {rotate: Math.random()*16 - 8})));
  }); }catch(e){}
}
function musterFromHand(ev){
  const m = matchState, u = ev && ev.type === 'spawn' && ev.kind === 'muster' ? (ev.uids || [])[0] : null; if(!m || u == null) return false;
  if((ev.side === 'A' ? 1 : 2) === localPid(m)) try{ carryCardLook(m, ev.handUid, u, ev.defId); }catch(e){}
  const t = document.querySelector(`.card-tile[data-handuid="${ev.handUid}"]`), r = t && t.getBoundingClientRect();
  const o = r && r.width ? {x: r.left + r.width/2, y: r.top + r.height/2, kind: 'hand', fromTile: true, w: r.width} : spawnerOrigin({side: ev.side});
  if(o) pendingEntranceOrigins.set(String(u), o);
  if(m.selectedUid === ev.handUid) m.selectedUid = null;
  if(t) t.remove();
  return true;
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
function addCardStats(add){
  if(!add || !Object.keys(add).length) return;
  const store = loadCardStats();
  Object.keys(add).forEach(id=>{ const a = add[id], cur = Array.isArray(store[id]) ? store[id].slice() : [];
    for(let i = 0; i < a.length; i++) cur[i] = (Number(cur[i]) || 0) + (Number(a[i]) || 0);
    store[id] = cardStatsTrim(cur); });
  try{ localStorage.setItem(CARD_STATS_KEY, JSON.stringify(store)); }catch(e){}
}
function cardStatsLater(fn){ try{ if(typeof requestIdleCallback === 'function'){ requestIdleCallback(()=>{ try{ fn(); }catch(e){} }, {timeout:4000}); return; } }catch(e){} setTimeout(()=>{ try{ fn(); }catch(e){} }, 900); }
function recordCardStatsForMatch(m){
  if(!m || m._cardStatsDone) return; m._cardStatsDone = true;
  const lists = m._csEv || []; m._csEv = null;
  if(m.mode === 'sandbox' || m.mode === 'rogue'   || m.fxLib || m.testKit || m.adminTest) return;
  const side = (m.mode === 'liveRanked' && m.liveMySeat === 2) ? 'B' : 'A', stats = m.stats;
  cardStatsLater(()=> addCardStats(tallyCardStats(side, stats, lists)));
}
function bwInertOthers(keep){
  const done = [];
  [...document.body.children].forEach(el=>{ if(el === keep || el.inert || /^(SCRIPT|STYLE|LINK)$/.test(el.tagName)) return; el.inert = true; done.push(el); });
  return ()=> done.forEach(el=>{ el.inert = false; });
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
function saveMatchStats(s){ try{ localStorage.setItem('bramblewood_arena_stats', JSON.stringify(s)); }catch(e){} }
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
function newAchievementsChipHTML(m){
  try{
    if(!m || !m.over) return '';
    if(m.mode==='tutorial' || m.duel  ) return '';
    if(!m.newAchv){
      let seen; try{ seen = new Set(JSON.parse(localStorage.getItem(ACHV_ANNOUNCED_KEY) || '[]')); }catch(e){ seen = new Set(); }
      const ctx = achievementContext();
      const ready = ACHIEVEMENT_DEFS.filter(d=> achievementStatus(d, ctx).claimable);
      m.newAchv = ready.filter(d=> !seen.has(d.id));
      ready.forEach(d=> seen.add(d.id)); try{ localStorage.setItem(ACHV_ANNOUNCED_KEY, JSON.stringify([...seen])); }catch(e){}
    }
    if(!m.newAchv.length) return '';
    const names = m.newAchv.slice(0, 2).map(d=> (d.icon ? d.icon + " " : "") + escapeHtml(d.title || d.id)).join(', ') + (m.newAchv.length > 2 ? ` +${m.newAchv.length - 2}` : '');
    return `<div class="winloss-achv" role="status"><span class="wa-ico">🏆</span><span><b>${m.newAchv.length === 1 ? _t('New achievement') : _t('New achievements')}</b> ${names}</span></div>`;
  }catch(e){ return ''; }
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
function spendEnergy(cost){
  if(ui17InfiniteEnergy()){ try{ refreshEnergyHud(); }catch(e){} return true; }
  const s = settleEnergy();
  if(s.current < cost) return false;
  s.current -= cost;
  saveEnergyState(s);
  refreshEnergyHud();
  try{ fxHook('energySpend', cost); }catch(e){}
  return true;
}
function playAgainEnergyAttrs(m){
  if(!m || m.mode !== 'conquest' || !m.conquestNode || m.proFight || (m.refDeck && refPlayActive())) return '';
  const f = findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId); if(!f) return '';
  const c = fightEnergyCost(f.map, f.node), short = currentEnergy() < c;
  if(!m.adminTest && isDailyDungeonMap(f.map) && dungeonTicketsLeft() <= 0) return `data-energy-cost="${c}" data-no-keys="1" aria-disabled="true" title="${escapeAttr(dungeonNoKeysText())}"`;
  return `data-energy-cost="${c}" ${short ? 'aria-disabled="true"' : ''} title="${escapeAttr(short ? `Needs ${c}⚡; you have ${currentEnergy()}⚡.` : `Fight ${f.node.name} again · ${c}⚡`)}"`;
}
function lumberDrawNudges(m){
  if(!m || m.over || m.adminTest || m.mode==='sandbox' || !pitchAllowedIn(m) || m.players[1] == null) return;
  const me = m.players[viewerHandPid(m)] || m.players[1], defs = getCardDefs();
  const costly = me.hand.filter(h=> ((defs[h.defId]||{}).cost||0) > (me.lumber||0));
  if(!costly.length) return;
  if(!loadDialogueFlags()[LUMBER_LESSON_FLAG] && !adminModeEnabled){ if(!PITCH_LESSON.every(t=> coachSeen.has(t.id))) return; setDialogueFlag(LUMBER_LESSON_FLAG, true); }
  let n = 0; try{ n = +localStorage.getItem(LUMBER_NUDGE_KEY) || 0; }catch(e){}
  if(n >= 8) return;
  m._lumberNudged = m._lumberNudged || new Set();
  costly.forEach(h=>{ if(m._lumberNudged.has(h.uid)) return; const el = document.querySelector(`#handStrip [data-handuid="${h.uid}"]`); if(!el) return;
    m._lumberNudged.add(h.uid); n++; try{ localStorage.setItem(LUMBER_NUDGE_KEY, String(n)); }catch(e){}
    const tag = document.createElement('span'); tag.className = 'lumber-nudge'; tag.setAttribute('aria-hidden', 'true'); tag.textContent = '🪵 Needs Lumber';
    el.appendChild(tag); setTimeout(()=> tag.remove(), 3600); });
}
function isUnlimitedCard(id){ return false; }
function deckCopyLevels(id, n){
  copyModelOn(); copyModelSync(id); const a = myCardCopies[id] || [], o = copyOrder(id), out = [];
  let picks = []; try{ picks = typeof deckCopyPicks === 'function' ? deckCopyPicks(id) : []; }catch(e){ picks = []; }
  if(picks.length){ const uids = deckCopyUidsFor(id, n); uids.forEach(u=>{ const c = a.find(x=> x && x.uid === u); out.push(c ? copyLevel(id, c) : copyBaseLevelOf(id)); });
    while(out.length < n) out.push(copyBaseLevelOf(id)); return out.sort((x, y)=> y - x); }
  for(let k = 0; k < n; k++) out.push(k < o.length ? copyLevel(id, a[o[k]]) : copyBaseLevelOf(id));
  return out;
}
function deckCopyEntries(id, n){
  copyModelOn(); copyModelSync(id); const a = myCardCopies[id] || [], o = copyOrder(id), out = [], gemOf = c=>{ try{ return socketGemOfCopy(id, c); }catch(e){ return null; } };
  let picks = []; try{ picks = typeof deckCopyPicks === 'function' ? deckCopyPicks(id) : []; }catch(e){ picks = []; }
  if(picks.length){ deckCopyUidsFor(id, n).forEach(u=>{ const c = a.find(x=> x && x.uid === u); out.push(c ? {L: copyLevel(id, c), gem: gemOf(c)} : {L: copyBaseLevelOf(id), gem: null}); }); }
  else for(let k = 0; k < n && k < o.length; k++) out.push({L: copyLevel(id, a[o[k]]), gem: gemOf(a[o[k]])});
  while(out.length < n) out.push({L: copyBaseLevelOf(id), gem: null});
  return out.map((x, i)=> [x, i]).sort((x, y)=> y[0].L - x[0].L || x[1] - y[1]).map(x=> x[0]);
}
function ownedDeckForMatch(counts, engineDefs){
  if(!counts || (typeof standardMatchActive !== 'undefined' && standardMatchActive)) return counts;
  if(!copyModelOn()) return counts;
  Object.keys(matchDefsOverlay || {}).forEach(k=>{ if(k.includes('~cp')) delete matchDefsOverlay[k]; });
  const out = {}; let any = false;
  Object.keys(counts).forEach(id=>{ const n = counts[id] | 0;
    if(n <= 0 || id === HERO_ID || /[~@]/.test(String(id))){ out[id] = (out[id] || 0) + (counts[id] || 0); return; }
    if(isUnlimitedCard(id)) materializeCopies(id, n);
    if(!(myCardCopies[id] || []).length){ out[id] = (out[id] || 0) + n; return; }
    const lv = deckCopyEntries(id, n), top = lv[0].L, bc = myCardCopies[id][bestCopyIdx(id)], best = (myCardCopies[id] || []).length ? copyLevel(id, bc) : top;
    let bestGem = null; try{ bestGem = socketGemOfCopy(id, bc); }catch(e){}
    lv.forEach(({L, gem})=>{ const d = L === top && top === best && gem === bestGem ? null : copyDefAt(id, L, gem);
      if(!d){ out[id] = (out[id] || 0) + 1; return; }
      matchDefsOverlay[d.id] = d; if(engineDefs) engineDefs[d.id] = d; out[d.id] = (out[d.id] || 0) + 1; any = true; }); });
  try{ invalidateCardDefs(true); }catch(e){}
  return out;
}
function copyFinishClass(d, copy){
  const p3 = p3WornFinish(d, copy); if(p3) return p3;
  if(!copy || !copy.foil) return '';
  return copy.finish && copy.finish !== 'auto' ? 'is-holo holo-' + copy.finish + (copy.finish === 'cosmos' ? ' holo-starlight' : '') : holoClass(d);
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
function heroAwardBattle(m){
  if(!myHero || !m || !(myDeckCounts && myDeckCounts[HERO_ID] > 0)) return;
  let inFight = !!(m.stats && m.stats[statKeyFor('A', HERO_ID)]);
  if(!inFight){ try{ inFight = /"hero"/.test(JSON.stringify(m.players && m.players[1] || {})); }catch(e){} }
  if(!inFight) return;
  const played = !!(m.stats && m.stats[statKeyFor('A', HERO_ID)] && m.stats[statKeyFor('A', HERO_ID)].played > 0);
  const won = m.winner === 1;
  myHero.battles = (myHero.battles||0) + 1; if(won) myHero.wins = (myHero.wins||0) + 1;
  heroGainXp((won ? 30 : 10) + (won && played ? 10 : 0), won ? 'victory' : 'experience', 'battle');
}
function deckLevelFrom(counts, levelOf, leaders, cap){
  const defs = getCardDefs();
  const one = id=>{ const k = String(id).split('~')[0], d = defs[k]; if(!d) return 0; return ratingWeightOf(d) * ratingLevelFactor(levelOf(k), cap); };
  let t = 0;
  Object.keys(counts||{}).forEach(id=>{ t += (counts[id]||0) * one(id); });
  (leaders||[]).filter(Boolean).forEach(id=>{ t += 2 * one(id); });
  return Math.max(0, Math.round(t));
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
function ui23MyBR(){ const m = matchState;
  if(m && m.refDeck && m.players && m.players[1]){ const p1 = m.players[1], counts = {}; (p1.deck || []).concat(p1.hand || []).forEach(c=>{ const id = typeof c === 'string' ? c : c && c.defId; if(id) counts[id] = (counts[id] || 0) + 1; });
    return deckLevelFrom(counts, ()=> m.refDeck.level || 0, [m.leaderDefId]); }
  return mainDeckLevel(myDeckCounts, myLeaderId); }
function mainDeckLevel(counts, leaderId){
  if(copyModelOn()){ const defs = getCardDefs(); let t = 0;
    Object.keys(counts||{}).forEach(id=>{ const n = counts[id]|0, d = defs[String(id).split('~')[0]]; if(n <= 0 || !d) return; const w = ratingWeightOf(d);
      const ls = (myCardCopies[id]||[]).length ? deckCopyLevels(id, n) : null; for(let k = 0; k < n; k++) t += w * ratingLevelFactor(ls ? ls[k] : getCardLevel(id)); });
    if(leaderId && defs[leaderId]) t += 2 * ratingWeightOf(defs[leaderId]) * ratingLevelFactor(getCardLevel(leaderId));
    return Math.max(0, Math.round(t)); }
  return deckLevelFrom(counts, id=> getCardLevel(id), leaderId ? [leaderId] : []);
}
function liveRoundBefore(m){ return m.mode === 'liveRanked' && m.liveRole === 'host' && liveMatchSub && m.forcedWinner == null ? JSON.stringify(liveStateOf(m, true)) : ''; }
function dlgHeld(){ stackSync(); return stackBusy() || dlgResultsUp(); }
function dlgResultsUp(){ return !!document.querySelector('.winloss-overlay'); }
function speakerFor(who){
  if(DIALOGUE_SPEAKERS[who]) return DIALOGUE_SPEAKERS[who];
  const defs = getCardDefs(), w = String(who||'').trim(), lw = w.toLowerCase();
  const id = defs[w] ? w : defs[lw] ? lw : Object.keys(defs).find(k=> (defs[k].name||'').toLowerCase() === lw);
  return id ? {name: defs[id].name, card: id, icon: defs[id].icon || '💬'} : {name: w || '…', icon:'💬'};
}
function speakerPortraitHTML(sp){
  if(sp.art) return `<img class="dlg-portrait" src="${sp.art}" alt="">`;
  const d = sp.card && getCardDefs()[sp.card];
  return d && d.art ? `<img class="dlg-portrait" src="${d.art}" alt="">` : `<span class="dlg-portrait dlg-portrait-ico">${sp.icon||'💬'}</span>`;
}
function dialogueScript(id){
  const base = DIALOGUES[id]; if(!base) return null; const ed = dialogueEdits[id]; if(!ed) return base;
  return Object.assign({}, base, {lines: base.lines.map((l, i)=>{ const e = ed[i]; if(!e) return l; const o = Object.assign({}, l); if(e.text != null) o.text = e.text; if(e.who) o.who = e.who;
    if(e.options && Array.isArray(o.options)) o.options = o.options.map((op, k)=> e.options[k] != null ? Object.assign({}, op, {label: e.options[k]}) : op); return o; })});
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
  const fight0 = typeof matchState !== 'undefined' && matchState && !matchState.over ? matchState : null, map0 = !fight0 && dlgMapNow();
  const stale = ()=> fight0 ? matchState !== fight0 || !!fight0.over : !!(map0 && dlgMapNow() && dlgMapNow() !== map0);
  const run0 = async ()=>{
    if(stale()){ if(opts.onDone) opts.onDone([]); return {replies:[], interrupted:true}; }
    dlgStale = stale;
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
      if(stale()) dialogueEpoch++;
      if(epoch0 !== dialogueEpoch) break;
      dock.appendChild(b);
      while(dock.children.length > dialogueMaxLines()) dock.firstElementChild.remove();
      const st = window.StoryUI ? StoryUI.line(b, line, {id, sp, script}) : null;
      if(!st && hasGsap()) gsap.from(b, {x: -40, opacity: 0, duration: .35, ease: 'power3.out'});
      if(opts.onLine) try{ opts.onLine(i, document.getElementById('dialogueDock')); }catch(e){}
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
  const run = async ()=>{ try{ return await run0(); } finally { dialoguesPending.delete(id); try{ if(window.StoryUI) StoryUI.end(id); }catch(e){} dlgStale = null;   if(tip){ dlgTipPlace(false); const h = document.getElementById('playSubBody'); if(gone && h && currentTab === 'play' && playSubTab === 'expedition' && !matchState) renderExpeditionSubTab(h);   } } };
  const p = dialogueQueue.then(run, run);
  dialogueQueue = p.catch(()=>{});
  return p;
}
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
function storyResultsHTML(m){
  try{ if(!m || !m.over || !m.conquestNode || m.conquestNode.mapId !== 'mf' || m.conquestNode.nodeId !== '1-5' || (m.winner !== 1 && m.winner !== 2)) return '';
    if(m._s1lRes == null){ const fk = m.winner === 1 ? 'win' : 'loss'; m._s1lRes = '';
      if(!s1lSeen('res:' + fk)){ setDialogueFlag('s1l:res:' + fk, true);
        m._s1lRes = (m.winner === 1 ? ['bw', 'bh'] : ['bl']).map(k=>{ const sp = speakerFor(k === 'bh' ? 'hedgehog' : 'thistle-baron'); return `<div class="s1l-chip">${speakerPortraitHTML(sp)}<div><b>${escapeHtml(sp.name)}</b><span>${escapeHtml(s1lTx(k))}</span></div></div>`; }).join(''); } }
    return m._s1lRes ? `<div class="s1l-res" role="note">${m._s1lRes}</div>` : ''; }catch(e){ return ''; }
}
function cpuAiAutoLevel(mapId, node){
  if(!node) return 1;
  if(node.tower) return CPU_AI_MAX;
  const n = mapNumberOf(mapId); if(n == null) return 1;
  if(n >= CPU_SMARTEST_FROM_MAP) return 2;
  return n >= CPU_SMART_FROM_MAP && CPU_SMART_KINDS.has(node.kind || 'skirmish') ? 1 : 0;
}
function cpuAiLevelForNode(mapId, node){ const k = node && CPU_AI_KEYS.indexOf(node.ai); return k >= 0 ? k : cpuAiAutoLevel(mapId, node); }
function cpuAiLevelOfMatch(m){ if(!m) return 1; if(m.aiLevel != null) return m.aiLevel; if(m.mode === 'tutorial') return 0;
  if(m.conquestNode){ try{ const f = findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId); if(f && f.node) return cpuAiLevelForNode(m.conquestNode.mapId, f.node); }catch(e){} }
  return 1; }
function earlyHomeBramble(node, ch){
  const m = mapOfNode(node), no = m && !m.sub ? mapNumberOf(m.id) : null; if(!ch || no == null || no > EARLY_BRAMBLE_LAST_MAP) return ch;
  const total = skirmishCastle(node).total;
  if(node.homeBrambleLead != null) return Object.assign({}, ch, {health: total + (Number(node.homeBrambleLead) || 0)});
  const h = earlyBrambleHp(ch.health, total); return h > (Number(ch.health) || 0) ? Object.assign({}, ch, {health: h}) : ch;
}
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
function bumpFightSerial(){ try{ localStorage.setItem(FIGHT_SERIAL_KEY, String(fightSerial() + 1)); }catch(e){} }
function fieldRowHidden(key){ return fieldRowState(key) === 'unknown' && !(typeof adminModeEnabled !== 'undefined' && adminModeEnabled); }
function fieldRowGated(key){ try{ const f = FIELD2[key]; return !!(f && f.revealAfter && !revealAfterMet(f.revealAfter)); }catch(e){ return false; } }
function fieldRowState(key){ if(key === 'boon' || /^fk-/.test(key)){ const v = fieldRowsSeen()[key]; return v === fightSerial() && matchState && !matchState.over ? 'new' : 'known'; }   if(matchState && matchState.mode === 'rogue') return 'known';   if(fieldRowGated(key)) return 'unknown'; const v = fieldRowsSeen()[key]; return v == null ? 'unknown' : (v === fightSerial() && matchState && !matchState.over ? 'new' : 'known'); }
function weatherGradeOf(id, r){ r = r || {}; if(id === 'heatwave') return Math.max(1, Math.min(3, Number(r.heatLevel) || 1)); if(id === 'frozen') return Math.max(1, Number(r.frostCount) || 1, Number(r.frostWait) || 1); if(id === 'fog') return Number(r.fogOdds) >= 50 ? 2 : 1; return 1; }
function fieldGradeName(name, g){ g = Math.round(Number(g) || 1); if(!(g > 1)) return name; return g <= 3 ? TX('ui.tf20-grade-' + g, {name}) : name + ' ' + (['IV', 'V', 'VI'][g - 4] || g); }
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
function noteFieldEvent(ev){
  const m = matchState; if(!m || !ev) return;
  if(matchFieldUnrevealed(m)) return;
  const r = matchFieldRules(m) || {}; let hit = null;
  if(ev.type === 'fieldTick' && ev.field === 'frozen'){ hit = markFieldRow('frost'); }
  else if(ev.type === 'statusFx' && ev.kind === 'frostbite') hit = markFieldRow('frostbite');
  else if(ev.type === 'fieldTick' && (ev.field === 'eruption' || ev.field === 'lavaTide' || ev.field === 'petrify')) hit = markFieldRow(ev.field);
  else if(ev.type === 'fieldTick' && ev.field === 'scorched') hit = markFieldRow('eruption');
  else if(ev.type === 'fieldTick' && (ev.field === 'wildfire' || ev.field === 'wildfireSweep')) hit = markFieldRow('wildfire');
  else if(ev.type === 'wind' && ev.windy) hit = markFieldRow(r.wind === 'gale' ? 'gale' : 'wind');
  else if(ev.type === 'blindMiss' && r.dark) hit = markFieldRow('dark');
  else if(ev.type === 'darkCast' && ev.on) hit = markFieldRow('dark');
  else if(ev.type === 'tide' && (ev.tide === 'high' || ev.to === 'high')) hit = markFieldRow('highTide');
  else if(ev.type === 'fieldTick' && ev.field === 'tideSpout') hit = markFieldRow('tideSpout');
  else if(ev.type === 'fieldTick' && (ev.field === 'swampFever' || ev.field === 'freezing')) hit = markFieldRow(ev.field);
  else if(ev.type === 'evaded' && ev.reason === 'sandstorm') hit = markFieldRow('sandstorm');
  else if(ev.type === 'phase' && (ev.phase === 'twilight' || ev.to === 'twilight')) hit = markFieldRow('twilight');
  else if(ev.type === 'fieldTick' && ['landslide', 'crushingDepths', 'hail', 'glassStorm', 'lavaSpout', 'consternation', 'mirage', 'haunted', 'sporeCloud', 'thunderstorm', 'tangledRoots', 'graspingBriars'  , 'quicksand'  ].includes(ev.field)) hit = markFieldRow(ev.field);
  else if(ev.type === 'fieldTick' && (ev.field === 'funkySpores' || ev.field === 'icefall')) hit = markFieldRow(ev.field);
  else if(ev.type === 'fieldTick' && ['stalactites', 'timberfall', 'mudFlats', 'desertChill', 'gatorChannels', 'highBranches'].includes(ev.field)) hit = markFieldRow(ev.field);
  else if(ev.type === 'fieldTick' && ev.field === 'leylines') hit = markFieldRow('leylines3');
  else if(ev.type === 'lumber' && ev.leylines && r.leylines2) hit = markFieldRow('leylines2');
  else if(ev.type === 'tide' && r.tide) hit = markFieldRow('tide');
  else if((ev.type === 'evaded' && ev.reason === 'slippery') || ev.type === 'slipFizzle') hit = markFieldRow('slippery');
  else if(ev.type === 'fieldTick' && ['sulphurFumes', 'ashRain', 'arrowSlits', 'awash'].includes(ev.field)) hit = markFieldRow(ev.field);
  else if(ev.type === 'fieldTick' && ev.field === 'ashy') hit = markFieldRow('ashyAfter');
  else if(ev.type === 'evaded' && ev.reason === 'ashy') hit = markFieldRow(r.ashy ? 'ashy' : 'ashyAfter');
  else if((ev.type === 'psychic' && ev.dampened) || ev.type === 'dampened') hit = markFieldRow('psychicDampener');
  else if(ev.type === 'quiet') hit = markFieldRow('quietContemplation');
  else if(ev.type === 'lumber' && ev.rule && !ev.fieldKind && r.lumberEvery) hit = markFieldRow('lumberEvery');
  if(hit){ const p = document.getElementById('fieldCondCard'); if(p){ p.classList.add('has-new'); try{ fxHook('fieldReveal', p); }catch(e){} } }
}
function levelMix(level){
  const L = Math.max(0, Number(level) || 0);
  if(Math.abs(L - Math.round(L)) < 1e-6) return {lo: Math.round(L), hi: Math.round(L), frac: 0};
  let lo = 0, hi = 11; for(const s of LEVEL_STAT_STEPS){ if(s <= L) lo = s; if(s > L){ hi = s; break; } }
  return {lo, hi, frac: (L - lo) / Math.max(1e-9, hi - lo)};
}
function levelMixDeck(deck, level){
  const mx = levelMix(level), out = []; let carry = 0;
  Object.entries(deck || {}).forEach(([id, k])=>{ k = k | 0; if(k <= 0) return;
    if(!mx.frac){ out.push([id, k, mx.lo]); return; }
    const want = k * mx.frac + carry, hiN = Math.max(0, Math.min(k, Math.round(want))); carry = want - hiN;
    if(k - hiN > 0) out.push([id, k - hiN, mx.lo]); if(hiN > 0) out.push([id, hiN, mx.hi]); });
  return out;
}
function noteMatchResultDecided(m){
  if(!m) return true; if(m.resultDecided) return !m.rewardDuplicate;
  if(m.duel){ m.resultDecided = true; m.resultDecidedAt = Date.now(); m.rewardDuplicate = false; return true; }
  const uid = matchUidOf(m), was = matchAlreadyResolved(uid);
  m.resultDecided = true; m.resultDecidedAt = Date.now(); m.rewardDuplicate = was;
  if(!was){ try{ const a = resolvedMatchIds().filter(x=> x !== uid); a.push(uid); localStorage.setItem(RESOLVED_MATCH_KEY, JSON.stringify(a.slice(-60))); }catch(e){} }
  try{ const snap = JSON.parse(localStorage.getItem(RESUME_KEY) || 'null'); if(snap && (!snap.matchUid || snap.matchUid === uid)) clearResumeSnapshot(); }catch(e){}
  if(m.mode === 'async') try{ clearAsyncMatchState(); }catch(e){}
  return !was;
}
function matchRewardSettled(m){ return !m || !m.resultDecided || !!m.rewardRecorded; }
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
function pl1NoteXpForMap(m){
  try{ if(!m || !pl1XpOnMap(m) || m.winner !== 1 || m.xpBefore == null || m.rewardDuplicate || !resultsShowXpBar(Object.assign({}, m, {over:true}))) return;
    const now = loadXp().xp; if(!(now > m.xpBefore) && !pl1XpPending) return;
    pl1XpPending = {from: pl1XpPending ? Math.min(pl1XpPending.from, m.xpBefore) : m.xpBefore, at: Date.now()}; pl2SaveXpPending();
    pl1XpOnMapSoon(); }catch(e){}
}
function rewardXpBarHTML(m){
  if(!resultsShowXpBar(m) || pl1XpOnMap(m)) return '';
  const shown = m.xpShown != null ? m.xpShown : m.xpBefore, spec = xpBarSpec(m.xpBefore, shown);
  const at = xpBarSpec(shown, shown); at.gainText = spec.gainText; at.gainShown = m.xpShown != null;
  return `<div class="wl-xp">${window.FX.F.xpBarHTML(at)}</div>`;
}
function lossRankHeadlineHTML(m){
  if(!m || m.mode !== 'conquest' || m.winner === 1 || !/^F+$/.test(m.conquestRankEarned || '')) return '';
  const d = (()=>{ try{ return lossCastleDamage(m); }catch(e){ return null; } })();
  const note = d ? `Their bramble took ${d.total} damage${d.shield ? ` (${d.shield} of it to its Armour)` : ''}.` : '';
  return `<div class="wl-loss-rank" title="${escapeAttr(rankExplain(m.conquestRankEarned, m))}"><span class="rank-hex wl-rank rank-${m.conquestRankEarned}" role="img" aria-label="${escapeAttr(TX('results.rank', {conquestRankEarned: m.conquestRankEarned}))}"><i aria-hidden="true"></i><b aria-hidden="true">${m.conquestRankEarned}</b></span>${ ''}${note ? `<small>${escapeHtml(note)}</small>` : ''}</div>`;
}
function deckLevelGapClass(enemy, mine){
  enemy = Math.max(0, +enemy||0); mine = Math.max(0, +mine||0);
  if(mine > 0 && enemy > 0){
    if(mine >= enemy*3) return 'lv-ltpink';
    if(mine >= enemy*2.5) return 'lv-pink';
    if(mine >= enemy*2) return 'lv-ltgreen';
  }
  const base = Math.max(mine, 0.0001);
  if(enemy > base*1.75) return 'lv-darkred';
  if(enemy > base*1.25) return 'lv-red';
  if(enemy > base*1.10) return 'lv-orange';
  return 'lv-green';
}
function mapPawnStop(){ try{ if(mapPawnTl) mapPawnTl.kill(); }catch(e){} mapPawnTl = null; mapPawnTimers.forEach(t=> clearTimeout(t)); mapPawnTimers = []; }
function mapPawnGraph(map, positions){
  const idx = {}; map.nodes.forEach((n, i)=> idx[n.key] = i);
  const adj = {}; const add = (a, b, pts)=> (adj[a] = adj[a] || []).push({to:b, pts});
  map.nodes.forEach((n, i)=>{
    const reqs = Array.isArray(n.requires) ? n.requires : (i > 0 ? [map.nodes[i-1].key] : []);
    reqs.forEach(rk=>{ const j = idx[rk]; if(j === undefined || !positions[i] || !positions[j]) return;
      const A = positions[j], B = positions[i], dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1;
      const blocked = positions.some((P, k)=>{ if(k===i || k===j || !P) return false; const t = ((P.x-A.x)*dx + (P.y-A.y)*dy) / (L*L); if(t < 0.08 || t > 0.92) return false; return Math.abs((P.x-A.x)*dy - (P.y-A.y)*dx) / L < 4.5; });
      let pts = [A, B];
      if(blocked){ const nx = -dy / L, ny = dx / L, bow = Math.min(18, 6 + L*0.18), cx = (A.x+B.x)/2 + nx*bow*(ny > 0 ? -1 : 1), cy = (A.y+B.y)/2 + ny*bow*(ny > 0 ? -1 : 1);
        const q = t=> ({x:(1-t)*(1-t)*A.x + 2*t*(1-t)*cx + t*t*B.x, y:(1-t)*(1-t)*A.y + 2*t*(1-t)*cy + t*t*B.y}); pts = [A, q(.25), q(.5), q(.75), B]; }
      add(rk, n.key, pts); add(n.key, rk, pts.slice().reverse()); });
  });
  return adj;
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
function raidReplayReserveEnd(m){
  if(!m) return; m.replayReserve = null;
  (m._replayResUids || []).forEach(u=>{ if(m.replayCards) delete m.replayCards[u]; }); m._replayResUids = [];
}
function lossTitle(m){
  try{ const h = m.players[2].hq; if(h.hp / h.maxHp <= 0.25) return TX('results.better-luck-next-time'); }catch(e){}
  return 'Defeat!';
}
function tutorialWinLossTitle(m){
  const stage = m.tutorialStage || 1;
  if(m.winner!==1) return TX('tutorial.not-this-time-try-again');
  return TX('tutorial.tutorial-complete');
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
function takeFightTicket(mode, nodeKey){
  try{ if(typeof cheat2FightStart === 'function') cheat2FightStart(typeof myDeckCounts !== 'undefined' ? myDeckCounts : null); }catch(e){}
  const key = mode + '|' + (nodeKey||''); const t = fightTickets[key];
  if(!t || t.pending || !t.id) return null;
  delete fightTickets[key];
  forcedNextSeed = t.seed;
  return t.id;
}
function recordFightAction(m, a){ dbgJ('act', a);   if(m && Array.isArray(m.transcript) && m.transcript.length < 2000) m.transcript.push(Object.assign({r: m.round||0}, a)); }
function roadEnemyLevel(node){ return Math.round(roadEnemyLevelExact(node)); }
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
function expQuestSay(){ if(!(matchState && !matchState.over)) expQuestMet.splice(0).forEach(x=> showToast(TX('ui.exl-q-met', {name: expQuestName(x)}), 'good')); }
function peopleOfCard(d){
  const out = new Set();
  (d.archetypes||[]).forEach(a=>{ const p = PEOPLE_OF_ARCHETYPE[a]; if(p) out.add(p); });
  if(!out.size){ const hit = PEOPLE_NAME_HINTS.find(([, re])=> re.test(d.id||'')); if(hit) out.add(hit[0]); }
  return out;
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
function ui16VsArtStageHTML(map, node, enemyChar){
  let leaders = []; try{ leaders = leadersShownFor(node, map && map.id).slice(0, 2); }catch(e){}
  const defs = getCardDefs(), br = enemyChar || null, brArt = br && br.art ? String(br.art) : '';
  if(!leaders.length && !brArt) return '';
  const fig = (kind, name, art, icon)=> `<figure class="ui16-vs-fig is-${kind}" role="img" aria-label="${escapeAttr(TX(kind === 'leader' ? 'ui.ui16-vs-leader' : 'ui.ui16-vs-bramble') + (name ? ': ' + name : ''))}" title="${escapeAttr(name || '')}"><span class="ui16-vs-pic${art ? '' : ' is-emoji'}"${art ? ` style="background-image:url('${escapeAttr(art)}')"` : ''} aria-hidden="true">${art ? '' : escapeHtml(icon || '🏰')}</span></figure>`;
  const out = leaders.map(id=> fig('leader', defs[id].name, defs[id].art || '', defs[id].icon || '👑'));
  const brName = br && br.id !== 'conquest-enemy' ? br.name : '';
  out.push(fig('bramble', brName, brArt, (br && br.icon) || '🏰'));
  return `<div class="ui16-vs-art n${out.length}">${out.join('')}</div>`;
}
function sandboxResultsHTML(){
  const defs = getCardDefs();
  const q = sandboxSearch.trim().toLowerCase();
  let ids = Object.keys(defs);
  if(q) ids = ids.filter(id=> defs[id].name.toLowerCase().includes(q) || id.toLowerCase().includes(q));
  ids.sort((a,b)=> defs[a].name.localeCompare(defs[b].name));
  const shown = ids.slice(0, 60);
  if(!shown.length) return `<div class="empty-hint">No cards match "${escapeHtml(sandboxSearch)}".</div>`;
  const tiles = shown.map(id=>{
    const d = defs[id];
    const flags = [d.locked?'🔒':'', d.token?'🔁':'', d.test?'🧪':''].filter(Boolean).join('');
    return `<div class="sbx-pick" role="button" tabindex="0" data-sbxdef="${escapeAttr(d.id)}" title="Spawn ${escapeAttr(d.name)} for ${sandboxTarget.pid===1?'Mine':'Enemy'} (${sandboxTarget.side})">${cardTileHTML(d, {inPlay:true})}${flags ? `<span class="sbx-flags" aria-hidden="true">${flags}</span>` : ''}</div>`;
  }).join('');
  const moreNote = ids.length>shown.length ? `<div class="empty-hint sbx-more">…and ${ids.length-shown.length} more — narrow your search.</div>` : '';
  return tiles + moreNote;
}
function renderSandboxResults(){
  const el = document.getElementById('sbxResults'); if(!el) return;
  el.innerHTML = sandboxResultsHTML();
  el.querySelectorAll('.sbx-pick').forEach(row=>{
    row.addEventListener('click', ()=> sandboxSpawn(row.getAttribute('data-sbxdef')));
    row.addEventListener('keydown', e=>{ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); sandboxSpawn(row.getAttribute('data-sbxdef')); } });
  });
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
function wireSandboxPanel(){
  const m = matchState; if(!m || m.mode!=='sandbox') return;
  document.querySelectorAll('#sandboxPanel [data-sbxpid]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      sandboxTarget = {pid:Number(btn.getAttribute('data-sbxpid')), side:btn.getAttribute('data-sbxside')};
      document.querySelectorAll('#sandboxPanel [data-sbxpid]').forEach(b=> b.classList.toggle('primary', b===btn));
    });
  });
  const searchEl = document.getElementById('sbxSearch');
  if(searchEl) searchEl.addEventListener('input', e=>{ sandboxSearch = e.target.value; renderSandboxResults(); });
  renderSandboxResults();
  const clearBtn = document.getElementById('sbxClearBtn');
  if(clearBtn) clearBtn.addEventListener('click', sandboxClearBoard);
  const resolveBtn = document.getElementById('sbxResolveBtn');
  if(resolveBtn) resolveBtn.addEventListener('click', sandboxResolveRound);
  document.querySelectorAll('#sandboxPanel [data-sbxrule]').forEach(chk=> chk.addEventListener('change', ()=> setTestRule(chk.getAttribute('data-sbxrule'), chk.checked)));
}
function skinsOwnedFor(id){ try{ return window.UnitFX ? UnitFX.skinsFor(id).filter(k=> k.owned) : []; }catch(e){ return []; } }
function shinyCopiesOwned(id){ return (myCardCopies[id]||[]).filter(c=> c && c.shiny).length; }
function lookStock(id){
  const total = ownedCopiesOf(id), shiny = Math.min(shinyCopiesOwned(id), total === Infinity ? 99 : total), skins = {};
  skinsOwnedFor(id).forEach(k=> skins[k.id] = 1);
  return {total, shiny, skins, plain: total === Infinity ? Infinity : Math.max(0, total - shiny)};
}
function deckLooksFor(id, counts){
  counts = counts || myDeckCounts || {};
  const n = counts[id] | 0, st = lookStock(id), raw = deckLooksAll()[id] || {}, out = {};
  if(n <= 0) return out;
  let left = n;
  const sh = Math.min(raw.shiny | 0, st.shiny, left); if(sh) out.shiny = sh; left -= sh;
  let plainRoom = st.plain;
  Object.keys(raw).filter(k=> k.startsWith('skin:')).forEach(k=>{ const skId = k.slice(5); if(!st.skins[skId] || left <= 0 || plainRoom <= 0) return; out[k] = 1; left--; plainRoom--; });
  if(left > plainRoom && st.shiny > (out.shiny|0)){ const more = Math.min(left - plainRoom, st.shiny - (out.shiny|0)); out.shiny = (out.shiny|0) + more; left -= more; }
  return out;
}
function groundEffect(biome, tier){ void biome; void tier; return null; }
function dailyPortent(day){
  const dt = new Date(day * 86400000), mmdd = String(dt.getUTCMonth() + 1).padStart(2, '0') + '-' + String(dt.getUTCDate()).padStart(2, '0');
  const hol = PORTENT_HOLIDAYS[mmdd];
  if(hol) return {day, holiday: hol.name, holidayIcon: hol.icon, strange: false, effects: hol.fx.map(fieldEffectById).filter(Boolean)};
  const r = seededRng(hashStr('portent:' + day));
  const strange = r() < 1/7, maxWeird = strange ? 4 : 3;
  const x = r(); let slots = x < 0.2 ? 1 : x < 0.8 ? 2 : 3;
  const pool = FIELD_EFFECTS.filter(f=> !f.editorOnly && f.weird <= maxWeird)
    .concat(PORTENT_GROUNDS.map(b=> groundEffect(b, r() < 0.6 ? 1 : 2))).filter(Boolean);
  const picks = [], groups = new Set();
  const take = f=>{ picks.push(f); groups.add(f.group); slots -= f.cost; };
  if(strange){ const w4 = pool.filter(f=> f.weird === 4); take(w4[Math.floor(r() * w4.length)]); slots = Math.max(slots, 1); }
  for(let tries = 0; slots > 0 && tries < 40; tries++){
    const f = pool[Math.floor(r() * pool.length)];
    if(!f || groups.has(f.group) || f.cost > slots || (!strange && f.weird === 4)) continue;
    take(f);
  }
  if(!picks.length) take(fieldEffectById('daynight'));
  return {day, holiday: null, strange, effects: picks};
}
function portentRuleset(p){
  const rules = {}; let battleMode = 'open';
  p.effects.forEach(f=>{ if(f.rules) Object.assign(rules, f.rules); if(f.terrain) rules.terrain = f.terrain; if(f.battleMode) battleMode = f.battleMode; });
  const name = (p.holiday ? p.holiday + ': ' : p.strange ? 'Strange day: ' : '') + p.effects.map(f=> f.name).join(' · ');
  return {id:'daily-' + p.day, icon: p.effects.map(f=> f.icon).join(''), name, text: p.effects.map(f=> f.text.replace(/\.?$/, '.')).join(' ') + ' Whoever plays second starts with +1 Shield on its bramble.',
    rules, secondDraw:1, battleMode, portent: p};
}
function arenaThemeFor(day){ return portentRuleset(dailyPortent(day)); }
function arenaDayNumber(d){ return Math.floor(((d || new Date()).getTime() - new Date().getTimezoneOffset()*60000) / 86400000); }
function todaysArenaRuleset(d){
  const day = arenaDayNumber(d);
  try{ const forced = localStorage.getItem('bramblewood_arena_ruleset'); const f = ARENA_RULESETS.find(r=> r.id===forced); if(f) return Object.assign({battleMode:'open'}, f); }catch(e){}
  return arenaThemeFor(day);
}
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
function startMatchInner(mode, opts, standardDeck){
  const myDeckCounts = standardDeck || window.__bwMainDeck();
  if(deckTotal(myDeckCounts)!==DECK_SIZE){
    showToast(TX('toast.your-main-deck-has-cards-it-3', {v1: deckTotal(myDeckCounts), DECK_SIZE}), 'warn');
    return;
  }
  if(!deckRankOkOrWarn(myDeckCounts, deckLeaderIds())) return;
  const arenaRuleset = todaysArenaRuleset();
  const arenaMode = opts.caged ? 'open' : (arenaRuleset.battleMode || 'open');
  const myFightDeck = standardDeck ? myDeckCounts : ownedDeckForMatch(myDeckCounts);
  let asyncGhost = null, asyncStage = null;
  if(mode==='pvp'){
    if(!Ghosts) return;
    if(!usePvpTicket()){ if(standardDeck){ standardMatchActive = false; _stdDefsCache = null; } showToast(TX('toast.no-pvp-tickets-left-one-comes', {PVP_TICKETS_PER_DAY}), 'warn'); return; }
    asyncStage = pvpStageForRating(rankPoolRating());
    try{ fxHook('pvpTicketUsed'); }catch(e){}
    try{ dialogueDock(); const dk = document.getElementById('dialogueDock'); if(dk && dk._setCollapsed) dk._setCollapsed(true); }catch(e){}
    setDialogueFlag('rel2_pvp_seen', true);
    asyncGhost = pickPvpStranger(currentMatchSeed, standardDeck || null).opponent;
    if(asyncGhost && !standardDeck) asyncGhost = pvpLevelStranger(asyncGhost, mainDeckLevel(myDeckCounts, matchLeaderId()));
    recordMyPvpDeck(standardDeck || null);
  }
  if(mode==='async' && Ghosts){
    const run = loadAsyncRun() || Ghosts.newAsyncRun(Date.now());
    asyncStage = run.wins;
    asyncGhost = Ghosts.pickOpponent(asyncStagePool(asyncStage), currentMatchSeed, run.faced);
    if(asyncGhost){ run.faced = (run.faced||[]).concat([asyncGhost.owner]); saveAsyncRun(run); }
  }
  const engine = makeSimEngine(getCardDefs(), nextMatchRng(), {recordEvents:true, rules: arenaRuleset.rules, battleMode: arenaMode});
  const sideOf = id=> id===1?'A':'B';
  const myCharacter = myCastleDef();
  const DEFAULT_DECK = {'otter-centurion':3,'bee-knight':5,'bee-drone':3,'dolphin-knight':3,'caustic-scorpion':3,'ent':1,'yeti':1,'scraper-of-skies':1}  ;
  const players = {
    1: engine.newPlayer(1, myFightDeck, myCharacter),
    2: null,
  };
  players[2] = engine.newPlayer(2, (mode==='ai'||mode==='gauntlet') ? randomAiDeck() : (asyncGhost ? asyncGhost.deck : DEFAULT_DECK), brambleChar(CHARACTER_DEFS['castle']));
  if(asyncGhost && Array.isArray(asyncGhost.leaders) && asyncGhost.leaders.length && canLeadDef(getCardDefs()[asyncGhost.leaders[0]])) dealPlayerLeader(players[2], asyncGhost.leaders[0], getCardDefs());
  const deckTotals = {1: players[1].deck.length, 2: players[2].deck.length};
  const stats = {};
  engine.draw(players[1], 3, 'A', stats, []);
  engine.draw(players[2], 3, 'B', stats, []);
  if(arenaRuleset.secondDraw || (arenaRuleset.rules && arenaRuleset.rules.actions > 1)){ const second = mode==='pvp' ? 1 : 2; engine.applySecondPlayerBonus(players[second], second===1 ? 'A' : 'B', stats, []); }
  let caged = null;
  if(opts.caged){
    const myLeader = matchLeaderId() || 'wandering-traveller';
    const enemyCounts = Object.fromEntries(players[2].deck.concat(players[2].hand.map(h=> h.defId)).reduce((mm, id)=> mm.set(id, (mm.get(id)||0)+1), new Map()));
    const A = mainDeckLevel(myDeckCounts, myLeader), B = deckLevelFrom(enemyCounts, id=> cardBaseLevel(CARD_DEFS_BASELINE[id] || getCardDefs()[id]), []);
    const level = Math.max(0, Math.min(10, Math.round((A + B) / 100))), hp = engine.cageHpForLevel(level);
    engine.placeCage(players, id=> id===1?'A':'B', 2, 1, 4, myLeader, hp, []);
    if(mode==='pc') engine.placeCage(players, id=> id===1?'A':'B', 1, 2, -4, 'wandering-traveller', hp, []);
    caged = {level, hp, A, B};
  }
  storyBeforeFight();
  matchState = {engine, players, sideOf, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false, arenaRuleset, caged, battleMode: arenaMode,
    mode: mode==='pc' ? 'pc' : (mode==='async' ? 'async' : (mode==='pvp' ? 'pvp' : (mode==='gauntlet' ? 'gauntlet' : 'ai'))), active:1, turnDone:{1:false,2:false}, awaitingPass:false, deckTotals, speedMult:1,
    standard: !!standardDeck, leaderDefId: standardDeck ? null : matchLeaderId(), leaderUid: null, asyncGhost, asyncStage, pvpGhost: mode==='pvp' ? asyncGhost : null, pvpStage: mode==='pvp' ? asyncStage : null};
  if(mode==='pvp') rankOpen('collection', matchUidOf(matchState), asyncGhost && asyncGhost.source === 'player' ? asyncGhost.owner : null);
  lastBoardSig = {1:null, 2:null};
  knownBoardUids = new Set();
  if(mode==='async' || mode==='pc' || mode==='ai' || mode==='gauntlet' || mode==='pvp'){
    const r = seededRng(currentMatchSeed ^ 0x5eed);
    const me = {name: (myProfile && myProfile.name) || 'You', deck: (getActiveDeck()||{}).name || 'My Deck', avatar: loadAvatar()};
    if(standardDeck) try{ me.level = deckLevelFrom(standardDeck, id=> cardBaseLevel(CARD_DEFS_BASELINE[id] || getCardDefs()[id]), []); me.deck = 'Standard deck'; }catch(e){}
    const oppDeckCounts = Object.fromEntries(matchState.players[2].deck.concat(matchState.players[2].hand).map(c=> typeof c==='string' ? c : c.defId).reduce((mm,id)=> mm.set(id,(mm.get(id)||0)+1), new Map()));
    const opp = mode==='pc'
      ? {name:'Player 2', deck: deckNameFromCounts(DEFAULT_DECK, r), avatar: randomOpponentAvatar(r)}
      : asyncGhost ? {name: asyncGhost.name, deck: deckNameFromCounts(asyncGhost.deck, r) + (mode==='pvp' && asyncGhost.rating ? ` · ${rankPtsLabel(rankFromRating(asyncGhost.rating))} · Lv ${asyncGhost.deckLevel||'?'}` : ''), avatar: asyncGhost.avatar || randomOpponentAvatar(r)}
      : {name: (mode==='ai'||mode==='gauntlet') ? 'Computer' : VS_OPPONENT_NAMES[Math.floor(r()*VS_OPPONENT_NAMES.length)], deck: deckNameFromCounts((mode==='ai'||mode==='gauntlet') ? oppDeckCounts : DEFAULT_DECK, r), avatar: randomOpponentAvatar(r)};
    if(mode==='pc') me.name = (myProfile && myProfile.name) ? myProfile.name+' (P1)' : 'Player 1';
    matchState.opponentName = opp.name;
    showVsScreen(me, opp).then(()=>{ if(matchState && matchState.mode==='pvp') aiActNow(); renderPlay(); const mm = matchState; if(mm && mm.aiArrivalEvents) waitForBoardEntrances(1400).then(()=> replayAiArrivalEvents(mm)); });
    return;
  }
  renderPlay();
}
function endMatch(opts){
  if(matchState && matchState.fxLib){ closeEffectsLibrary(); return; }
  if(matchState && matchState.coop && !(opts && opts.coopKeep)){ try{ gdClose(true); }catch(e){} return; }
  if(matchState && !matchState.puzzle) villageLost = matchState.winner === 1 ? 0 : -1;
  try{ packHoldForReplay = 0; }catch(e){}
  standardMatchActive = false;
  if(matchState && matchState.openedMap) mapPaidNote(matchState);
  try{ battleNoticeClear(); document.body.classList.remove('ex4-fight'); }catch(e){}
  if(!(opts && opts.keepResume) && matchState && matchState.mode !== 'tutorial') bumpFightSerial();
  try{ EMOTE_LAST_HIT.clear(); castleEmoteClear(); }catch(e){}
  try{ document.querySelectorAll('body > .speech-bubble').forEach(b=> b.remove()); barkCurrent = null; }catch(e){}
  SoundKit.stopAll();
  document.documentElement.classList.remove('bw-resolving'); document.body.classList.remove('match-ended'); syncFightTimeScale(null);
  if(coachOpen && coachOpen.tip && !coachSeen.has(coachOpen.tip.id)) coachPendingId = coachOpen.tip.id;
  hideCoachTip(); { const np = document.getElementById('npcPromptOverlay'); if(np && !np.hidden && np.querySelector('#npcPromptOk')){ np.hidden = true; np.innerHTML = ''; } }
  if(!(opts && opts.keepResume) && !(matchState && matchState.duel)  ){ const sn = loadResumeSnapshot(); if(!(sn && ['rogue', 'raidOffline', 'coop'  ].includes(sn.mode) && matchState && sn.matchUid !== matchState.matchUid)) clearResumeSnapshot(); }
  try{ pl1NoteXpForMap(matchState); }catch(e){}
  if(matchState && matchState.testKit) stopTestKit();
  if(matchState && matchState.mode==='async') clearAsyncMatchState();
  if(matchState && matchState.mode==='liveRanked') leaveLiveMatch();
  matchState = null; syncDungeonChip();   renderPlay();
  restoreMatchReturnSpot(); duelAfter();
}
function restoreMatchReturnSpot(){
  const s = matchReturnSpot; if(!s) return;
  const apply = ()=>{ if(matchState) return;
    matchReturnSpot = null;
    if(currentTab !== s.tab || playSubTab !== s.sub || (s.map && conquestSelectedMap !== s.map)) return;
    const main = document.querySelector('#view-play .conquest-main'), sub = document.querySelector('#playSubBody');
    if(main && s.mainTop != null){ main.scrollTop = s.mainTop; main.scrollLeft = s.mainLeft || 0; }
    if(sub && s.subTop != null) sub.scrollTop = s.subTop;
    window.scrollTo(0, s.y); };
  setTimeout(()=> requestAnimationFrame(apply), 30);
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
async function waitForBoardEntrances(max){
  const t0 = performance.now();
  await sleep(60);
  while(performance.now() - t0 < (max||1400)){
    const busy = !!document.querySelector('.hand-flight-proxy') || [...document.querySelectorAll('#rowEnemy .board-card, #rowMine .board-card')].some(el=> el.classList.contains('is-entering') || el.classList.contains('landing-impact') || (hasGsap() && el.style.position==='absolute' && gsap.isTweening(el)) || (hasGsap() && el.querySelector('.card-tile') && gsap.isTweening(el.querySelector('.card-tile'))));
    if(!busy) return;
    await sleep(50);
  }
}
async function afterPlayerAction(actingPid, opts){
  const m = matchState; if(!m) return;
  if(m._alliesOpening) try{ raidAlliesTurn(m, null, true); }catch(e){}
  if(m._committing && performance.now() - (m._committingAt||0) < 20000) return;
  const tok = {}; m._committing = tok; m._committingAt = performance.now();
  try{ await afterPlayerActionCore(m, actingPid, opts); }
  catch(e){ try{ console.error('[fight] afterPlayerAction failed', e); }catch(_){} }
  finally{ if(m._committing === tok) m._committing = null; }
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
function finalTurnPillHTML(m){ const n = Math.max(1, m.round || 1); return `<span class="bf-turn-pill" title="The fight ended on turn ${n}">Turn ${n}</span>`; }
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
function pl2RibbonNum(n, side, prevHp, hp, max){
  const m = matchState; m._ribNum = m._ribNum || {}; const st = m._ribNum[side] = m._ribNum[side] || {shown: null, raf: 0};
  const from = st.shown != null ? st.shown : (prevHp != null ? prevHp : hp);
  const put = v=>{ n.innerHTML = `${v}<small>/${max}</small>`; };
  cancelAnimationFrame(st.raf);
  if(reducedMotion() || from === hp){ st.shown = hp; put(hp); return; }
  const t0 = performance.now(), numMs = ribEaseMs(hp - from);
  const step = now=>{ const k = Math.min(1, (now - t0) / numMs), e = 1 - Math.pow(1 - k, 3), v = Math.round(from + (hp - from) * e);
    if(!n.isConnected){ const n2 = document.querySelector(`[data-hpribbon="${side}"] .bf-hp-num`); if(n2) n = n2; }
    st.shown = v; put(v); if(k < 1) st.raf = requestAnimationFrame(step); };
  put(from); st.raf = requestAnimationFrame(step);
}
function allCardsOnBoard(pl){ return [...pl.row.left, ...pl.row.center, ...pl.row.right]; }
function noteCastleGone(side){ try{ const m = matchState; if(!m) return; (m._castleGone = m._castleGone || {})[side] = true; const t = hqTileEl(side); if(t) t.classList.add('castle-fallen'); }catch(e){} }
function speedUnlockNews(steps){
  let seen = []; try{ seen = JSON.parse(localStorage.getItem(SPEED_ANNOUNCED_KEY) || '[]') || []; }catch(e){ seen = []; }
  const fresh = (steps || []).filter(s=> s > 1 && !seen.includes(s)); if(!fresh.length) return null;
  try{ localStorage.setItem(SPEED_ANNOUNCED_KEY, JSON.stringify([...new Set(seen.concat(fresh))])); }catch(e){}
  return Math.max(...fresh);
}
function speedUnlockPlate(steps, ffBtn){
  const sp = speedUnlockNews(steps); if(!sp) return;
  const b = document.createElement('div'); b.className = 'rw5-speed-banner'; b.setAttribute('role', 'status');
  b.innerHTML = `<b>${escapeHtml(TX('ui.rw5-speed-unlocked', {speed: sp}))}</b><small>${escapeHtml(TX('ui.rw5-speed-unlocked-tip'))}</small>`;
  document.body.appendChild(b);
  try{ if(ffBtn) ffBtn.classList.add('rw5-ff-new'); }catch(e){}
  setTimeout(()=>{ b.classList.add('is-out'); setTimeout(()=>{ b.remove(); try{ ffBtn && ffBtn.classList.remove('rw5-ff-new'); }catch(e){} }, 700); }, 3200);
}
function fightClock(m){ return m && m.finishing ? 20 : 1; }
function syncFightTimeScale(m){ try{ if(hasGsap()){ gsap.globalTimeline.timeScale(fightClock(m)); gsap.ticker.lagSmoothing(m && m.resolving ? 0 : 500, 33); } }catch(e){} }
function fightPaletteFromArt(url){
  return new Promise(res=>{
    const img = new Image(); img.decoding = 'async';
    img.onload = ()=>{ try{ const c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d', {willReadFrequently:true}); g.drawImage(img, 0, 0, 8, 8);
      const d = g.getImageData(0, 0, 8, 8).data, avg = (y0, y1)=>{ const s = [0, 0, 0]; let n = 0; for(let y = y0; y < y1; y++) for(let x = 0; x < 8; x++){ const i = (y*8 + x)*4; s[0] += d[i]; s[1] += d[i+1]; s[2] += d[i+2]; n++; } return s.map(v=> v/n).concat(1); };
      res([avg(0, 4), avg(4, 8)]); }catch(e){ res(null); } };
    img.onerror = ()=> res(null); img.src = url; });
}
function ritualChipHTML(c, pid){
  try{ const m = matchState; if(!m || !m.engine.ritualProgress || c.ritualDone) return '';
    const pr = m.engine.ritualProgress(m.players[pid || 1], c); if(!pr) return '';
    const part = (ico, [have, need])=> need ? `<span class="${have>=need ? 'ok' : ''}">${ico}${Math.min(have, need)}/${need}</span>` : '';
    return `<div class="ritual-chip" title="Ritual: it acts once these are met (counted since it arrived): units perished, cards drawn, bramble damage dealt">${part('☠', pr.perished)}${part('🂠', pr.drawn)}${part('🏰', pr.castleDamage)}</div>`;
  }catch(e){ return ''; }
}
function rc1InRitual(c){ try{ const m = matchState; if(!c || !m || !m.engine || !m.engine.inRitual || !m.players) return false;
  const d = getCardDefs()[c.defId]; if(!(d && d.effects && d.effects.ritual)) return false;
  const live = c.ritualBase ? c : [m.players[1], m.players[2]].flatMap(pl=> pl ? [...pl.row.left, ...pl.row.center, ...pl.row.right] : []).find(x=> x && x.uid === c.uid);
  return !!(live && live.ritualBase && m.engine.inRitual(live, m.players)); }catch(e){ return false; } }
function rc1ChainPipsHTML(c){ const n = c && c.chained ? Math.max(0, c.chains || 0) : 0; if(!n) return '';
  return `<div class="shell-up chain-pips" title="${escapeAttr(TX('ui.rc1-chain-tip', {n}))}">${'<i></i>'.repeat(Math.min(6, n))}</div>`; }
function rc1SyncChainPips(el, c){ const old = el.querySelector('.chain-pips'), html = rc1ChainPipsHTML(c);
  if(!html){ if(old) old.remove(); return; } if(old && old.children.length === Math.min(6, c.chains)) return;
  const t = document.createElement('div'); t.innerHTML = html; if(old) old.replaceWith(t.firstChild); else { const tile = el.querySelector('.card-tile') || el; tile.appendChild(t.firstChild); } }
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
function rt1Sync(el, c){ const tile = el && el.querySelector('.card-tile'); if(!tile) return; const old = tile.querySelector(':scope > .rt1-rite'), html = rt1RiteHTML(c);
  if(!html){ if(old) old.remove(); return; } const sig = (html.match(/data-sig="(\d*)"/) || [])[1]; if(old && old.dataset.sig === sig) return;
  const t = document.createElement('div'); t.innerHTML = html; if(old) old.replaceWith(t.firstChild); else tile.insertBefore(t.firstChild, tile.querySelector(':scope > .ritual-chip')); }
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
function chargeBadgeHTML(c, d){
  const cp = chargeParts((d && d.effects || {}).charge); if(!cp || !cp.act || !c || c.wait > 0 || c.frozen > 0) return '';
  const lc = c.chargeLeft != null ? c : liveEngineCardByUid(c.uid); const left = lc && lc.chargeLeft != null ? lc.chargeLeft : null; if(left == null) return '';
  const r = 8, circ = 2*Math.PI*r, off = (circ * (1 - Math.max(0, Math.min(1, left / cp.n)))).toFixed(2);
  return `<div class="chargebadge" data-charge-n="${cp.n}" title="${escapeAttr(chargeLabel(d.effects.charge))}: ${left} more upkeep${left===1?'':'s'}">
      <svg class="wait-ring" viewBox="0 0 20 20" aria-hidden="true"><circle class="wait-ring-bg" cx="10" cy="10" r="${r}"></circle><circle class="wait-ring-fg" cx="10" cy="10" r="${r}" style="stroke-dasharray:${circ.toFixed(2)}; stroke-dashoffset:${off}"></circle></svg>
      <span class="wait-num">${left}</span></div>`;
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
function isFieryDef(d){ return !!(d && (d.dmgType==='heat' || (d.archetypes||[]).includes('Volcanic'))); }
function isShinyUnit(m, c, pid){
  if(!m || !c) return false;
  if(m.shinyUids && m.shinyUids.has(c.uid)) return true;
  if(pid == null || pid !== localPid(m)) return false;
  const d = getCardDefs()[c.defId];
  return !!(d && !d.token && cardLookOf(m, c.uid, c.defId) === 'shiny');
}
function fogCardState(m, c, d, pid){
  const F = m && m._fog; if(!F || !c || pid !== F.foe) return null;
  const now = performance.now(), hidden = F.fogged.has(c.uid);
  const clr = m._fogClear && m._fogClear[c.uid], ent = m._fogEnter && m._fogEnter[c.uid];
  const clearing = !hidden && clr != null && now - clr < FOG_CLEAR_MS ? now - clr : null;
  const entering = hidden && ent != null && now - ent < FOG_CLEAR_MS ? now - ent : null;
  if(!hidden && clearing == null) return null;
  return {hidden, clearing, entering, peek: hidden && F.peekOn ? fogPeekGet(m, c, d) : null, uid: c.uid};
}
function changelingDisguiseFor(c, defs, ownerPid){
  const m = matchState; if(!m || !c || c.cageOf) return null;
  const d = defs[c.defId]; if(!d || !d.effects || !d.effects.changeling) return null;
  const viewer = viewerHandPid(m); if(!ownerPid || ownerPid === viewer) return null;
  if(m.unmasked && m.unmasked.has(String(c.uid))) return null;
  const mine = m.players && m.players[viewer];
  if(mine && ['left','center','right'].some(l=> (mine.row[l]||[]).some(x=> x.hp>0 && ((defs[x.defId]||{}).effects||{}).keenEye))) return null;
  if(!changelingDisguisePool){
    changelingDisguisePool = Object.values(defs).filter(x=> x && x.rarity==='common' && !x.cardType && !(x.effects && (x.effects.changeling || x.effects.leader)) && !(x.archetypes||[]).some(a=> a==='Structure' || a==='Leader') && x.art && x.id.indexOf('ghost')<0).map(x=> x.id).sort();
  }
  const pool = changelingDisguisePool; if(!pool.length) return null;
  let h = 7; String(c.uid).split('').forEach(ch=> h = (h*31 + ch.charCodeAt(0)) >>> 0);
  return pool[h % pool.length];
}
function nodeTreatmentKind(node){ const k = node ? baseKind(node.kind||'') : ''; return (k==='boss' || k==='finalboss' || k==='raidboss') ? 'boss' : k==='elite' ? 'elite' : ''; }
function fightTreatedDef(d, pid){ return (d && d.art && fightTreatmentKind(pid)==='boss') ? Object.assign({}, d, {artExtended:true}) : d; }
function fightTreatmentClass(pid){ return fightTreatmentKind(pid)==='elite' ? 'elite-polish' : ''; }
function ui23HeartOf(c, extra){ return Math.max(0, (Number(c.hp) || 0) + (extra || 0)) + vis3ShieldAmount(c); }
function vis3ShieldAmount(c){ return c ? Math.max(0, (Number(c.shield) || 0) + (Number(c.tempHp) || 0) + (Number(c.tempHpR) || 0)) : 0; }
function ui11ShieldChip(tile){ return tile ? tile.querySelector('.badges .ab-unit-shield.is-live:not(.vis4-shield-out)') : null; }
function vis3ShieldRefresh(el, c){
  try{ const tile = el && el.querySelector('.card-tile'); if(!tile) return; const old = ui11ShieldChip(tile), to = vis3ShieldAmount(c);
    if(!(to > 0)){ if(old) vis4ShieldCount(old, Number(old.dataset.shield) || 0, 0, true); return; }
    if(old){ const from = Number(old.dataset.shield) || 0; if(from !== to){ if(to < from && !reducedMotion()) vis4ShieldCount(old, from, to, false); else { ui11ShieldSet(old, to); old.classList.remove('vis3-shield-pop'); void old.offsetWidth; old.classList.add('vis3-shield-pop'); } } return; }
    tile.querySelectorAll('.badges .ab-unit-shield.vis4-shield-out').forEach(ui11ShieldChipGone);
    let strip = tile.querySelector('.badges'); if(!strip){ strip = document.createElement('div'); strip.className = 'badges badge-slots'; const nm = tile.querySelector('.stats'); if(nm && nm.nextSibling) tile.insertBefore(strip, nm.nextSibling); else tile.appendChild(strip); }
    const slot = document.createElement('span'); slot.className = 'abadge'; slot.innerHTML = vis3ShieldHTML(c, to); strip.insertBefore(slot, strip.firstChild); slot.firstElementChild.classList.add('vis3-shield-pop'); }catch(e){}
}
function boardCardHTML(c, defs, opts){
  opts = opts || {};
  { const disg = changelingDisguiseFor(c, defs, opts.pid); if(disg) c = Object.assign({}, c, {defId: disg, disguised: true}); }
  const shinyU = isShinyUnit(matchState, c, opts.pid);
  const caged = !!c.cageOf; const cagedDef = caged ? (defs[c.cageOf]||{}) : null;
  const d0 = caged ? Object.assign({}, cagedDef, {id: c.cageOf, name: (cagedDef.name||'Leader'), effects:{}, wait:0}) : (defs[c.defId]||{}), d = matchState && opts.pid != null && opts.pid !== viewerHandPid(matchState) ? bt3Foe(d0) : d0;   const raging = (d.effects&&d.effects.rage) && (c.hp/c.maxHp)<0.5;
  const [rA, rB] = rarityStops(d.rarity||'common');
  const fogC = caged ? null : fogCardState(matchState, c, d, opts.pid), fog = fogC && fogC.hidden ? fogC : null;
  const statusClasses = [
    ui7IsHeld(c) ? 'is-held' : '',
    c.poison>0 ? 'is-poisoned' : '', pl1PoisonLethal(c) ? 'pl1-lethal' : '',
    c.bleed>0 ? 'is-bled' : '',
    c.stunned ? 'is-stunned' : '',
    c.chained ? 'is-chained' : '',
    rc1InRitual(c) ? 'is-ritual' : '',
    c.frozen>0 ? 'is-frozen' : '',
    c.frozen>0 && c.permafrost>0 ? 'is-permafrost' : '',
    c.asleep>0 ? 'is-asleep' : '',
    c.paralyzed>0 ? 'is-paralyzed' : '',
    c.blind>0 ? 'is-blind' : '',
    c.tipsy>0 ? 'is-tipsy' : '',
    c.confused>0 ? 'is-confused' : '',
    c.shocked>0 ? 'is-shocked' : '',
    c.corrode>0 ? 'is-corroded' : '',
    c.allyOf ? 'is-ally-card' : '',
    c.staggered>0 ? 'is-staggered' : '',
    d.crystalOf ? 'is-crystal' : '',
    d.relicOf ? 'is-relic' : '',
    c.bound>0 ? 'is-bound' : '', (c.playingDead != null && c.playingDead !== false) ? 'is-playing-dead' : ''  , c.invisible>0 ? 'is-invisible' : '', c.invincible>0 ? 'is-invincible' : '', c.toxin>0 ? 'is-toxic' : '',
    c.diveAloft != null ? eng32DiveCls(c) : '',
    c.petrified ? 'is-petrified' : '',
    c.crowned ? 'is-crowned' : '', (c.transformed && trTfName(d)) ? ('tf-on tf-' + trTfName(d)) : '',
    vis3ShieldAmount(c) > 0 ? 'has-shield' : '',
    isLowHp(c) ? 'is-low-hp' : '',
    vfxgDesperado(c, d) ? 'is-desperado' : '',
    opts.dance ? 'is-dancing' : '',
    opts.scatter ? 'is-scattering' : '',
    boardIsLeader(c) ? 'is-leader' : '',
    (c.phaseAtk || c.phaseHp) ? ('phase-aura ' + ((matchState && matchState.engine && ((matchState.engine.zeitPhase ? matchState.engine.zeitPhase() : matchState.engine.getPhase && matchState.engine.getPhase()) === 'night')  ) ? 'phase-night' : 'phase-day')) : '',
  ].filter(Boolean).join(' ');
  const tideNow = (isTideDefApp(d) && !((d.effects||{}).tideGrant && !(d.effects||{}).supremeTide) && matchState && matchState.engine && matchState.engine.getTide && matchHasTide(matchState)) ? matchState.engine.getTide() : null;
  let effAtk = c.atk + (c.rallyBonus||0) + (c.worshipBonus||0) + (c.phaseAtk||0) + (c.sk1Atk||0)   + pl1AuraAtk(c)   + (c.inspired||0) + (tideNow==='flow' ? 1 : tideNow==='high' ? 2 : 0) + (((d.effects||{}).swarm) ? liveSwarmBonus(c) : 0);
  if(raging) effAtk *= 2;
  const atkLabel = atkLabelHTML(effAtk, d.attack, d);
  const printedAtk = Number(d.attack)||0;
  const atkZero = printedAtk <= 0 && effAtk <= 0;
  const badges = [];
  if(c.playingDead != null && c.playingDead !== false) badges.push(eng33PlayingDeadChip());
  if(c.poison>0) badges.push(ui7PoisonChip(c));
  if(c.bleed>0) badges.push(ui30BleedChip(c));
  if(c.scar>0) badges.push(`<span class="abadge scar">🗡${c.scar}</span>`);
  if(c.exposed>0) badges.push(`<span class="abadge exposed" title="${escapeAttr(exposedTip(c.exposed))}">🎯${c.exposed}</span>`);
  if(c.creativity>0) badges.push(`<span class="abadge creativity" title="${escapeAttr(creativityTip(c.creativity))}">🎨${c.creativity}</span>`);
  if(c.prayerTokens>0) badges.push(`<span class="abadge prayer" title="${escapeAttr(prayerTokenTip(c.prayerTokens))}">📿${c.prayerTokens}</span>`);
  if(c.inspTokens>0) badges.push(eng21InspPip(c));
  if(c.frozen>0 && c.permafrost>0) badges.push(fb2PermafrostChip(c));
  if(c.asleep>0) badges.push(`<span class="abadge sleep">💤${c.asleep}</span>`);
  if(c.paralyzed>0) badges.push(`<span class="abadge paralyze">⚡${c.paralyzed}</span>`);
  if(c.blind>0) badges.push(`<span class="abadge blind" title="${escapeAttr(TX('ui.blind-pill', {n: c.blind}))}">${iconHTML('blind-now', '🕶️')}${c.blind}</span>`);
  else { const db = ui23DarkBlindPip(c); if(db) badges.push(db); }
  if(c.smoke>0) badges.push(`<span class="abadge smoke" title="Smoke: attacks at it miss 1 in 2">🌫️</span>`);
  if(c.tipsy>0) badges.push(`<span class="abadge tipsy" title="Tipsy">🍺</span>`);
  if(c.confused>0) badges.push(`<span class="abadge confused" title="Confused">❓</span>`);
  if(c.shocked>0) badges.push(`<span class="abadge shock">🌩${c.shocked}</span>`);
  if(c.corrode>0) badges.push(`<span class="abadge corrode">🧪${c.corrode}</span>`); w2StatusBadges(c, badges); en20StatusBadges(c, badges);
  eng16DauntPips(c, badges);
  if(c.staggered>0) badges.push(`<span class="abadge stagger">💢${c.staggered}</span>`);
  const abilityBadgeHTML = abilityBadges(d, {live: c});
  const flies = !!((d.effects||{}).flying) && !fog;
  const floats = !flies && isTideDefApp(d) && !caged && !fog;
  if(c.thornsBonus > 0) badges.push(`<span class="abadge durian-thorns" title="Durian: Thorns +${c.thornsBonus} from the durians it ate">🌵+${c.thornsBonus}</span>`);
  if(c.irradiation > 0) badges.push(`<span class="abadge irradiation" title="Irradiated: ${c.irradiation} token${c.irradiation===1?'':'s'}. Each takes 1 Health, Attack or skill point at the next upkeep, then one wears off.">☢️${c.irradiation}</span>`);
  const overlaysHTML = `      ${''  }${c.shellUntil!=null ? `<div class="shell-up" title="${escapeAttr(TX('ui.fix9-shell-tip', {n: c.shellArmor||0}))  }">${'<i></i>'.repeat(Math.max(1, Math.min(6, c.shellArmor||0)))}</div>` : ''}${raging ? `<div class="rage-shield" title="Raging: Attack doubled, and it takes half damage">🛡<small>½</small></div>` : ''}${''  }
      ${c.stunned?`<div class="status-overlay stun-overlay stun-halo">${STUN_HALO_INNER}</div>`:''}
      ${''  }${rc1ChainPipsHTML(c)}
      ${c.frozen>0?FROST_FLAKES_HTML:''}
      ${c.asleep>0?FX9_ZZZ_HTML  :''}
      ${c.paralyzed>0?`<div class="status-overlay paralyze-overlay">⚡</div>`:''}
      ${c.blind>0?`<div class="status-overlay blind-overlay">👁</div>`:''}
      ${c.smoke>0?`<div class="status-overlay smoke-overlay" aria-hidden="true">${SMOKE_BILLOWS_HTML}</div>`:''}
      ${c.shocked>0?`<div class="status-overlay shock-overlay">🌩</div>`:''}
      ${c.staggered>0?`<div class="status-overlay stagger-overlay">💢</div>`:''}
      ${isFieryDef(d)?'<span class="heat-haze" aria-hidden="true"><i></i><i></i></span>':''}
      ${''  }${rt1RiteHTML(c)  }${ritualChipHTML(c, opts.pid)}${caged ? `<div class="cage-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><div class="cage-tag">⛓️ Caged</div>` : ''}`;
  const cageCls = caged ? `is-caged ${c.cageOwner === viewerHandPid(matchState) ? 'is-mine-caged' : ''}` : '';
  const guards = !!((d.effects||{}).guardian) && !fog, winged = !!((d.effects||{}).undead) && !c.revivedOnce && !fog;
  if(guards) ui53PlatesOn();
  const guardHTML = guards ? '<span class="guard-plates" aria-hidden="true"><i class="gp-l"></i><i class="gp-r"></i></span>' : '';
  const lightKind = unitLightKindOf(c, d);
  const lightHTML = lightKind && !fog ? `<span class="unit-light ul-${lightKind}" aria-hidden="true"></span>` : '';
  const angelic = winged && isAngelDef(d);
  const wingHTML = !winged ? '' : angelic ? '<span class="angel-wings" aria-hidden="true"><i class="aw-l"></i><i class="aw-r"></i></span>'
    : `<span class="revive-mark" aria-hidden="true"><i class="rm-ring"></i><i class="rm-feather">${REVIVE_FEATHER_SVG}</i></span>`;
  const statusClassesShown = fog ? statusClasses.split(' ').filter(k=> /^(is-dancing|is-scattering|is-leader)$/.test(k)).join(' ') : statusClasses;
  return withOwnerEdgeInTile(`<div class="board-card ${fog ? fogWrapClasses(fog) : ''} ${cageCls} ${raging && !fog ?'raging':''} ${flies?'is-flying':''} ${floats?'is-floating':''} ${lightHTML?'has-light ':''}${guards?'has-guard ' + fx9GuardCls(c)  :''} ${angelic?'has-wings':winged?'has-revive':''}${statusClassesShown} ${(d.token || c.token || c.bloomCopy || c.undeadToken)?'is-token':''} ${opts.extraClass||''} ${(matchState && matchState.testKit && testKit && c.uid===testKit.subjectUid)?'tk-subject':''}${c.evoStack && c.evoStack.length ? ' has-evo-stack' : ''}" data-defid="${c.defId}" data-uid="${c.uid}" data-flip-id="${c.uid}"${opts.danceStyle||''}>
    ${fog ? '' : evoStackHTML(c, defs)}${fog ? '' : trCrownHTML(c, d)}${leaderMarkHTML(c, d, opts.pid)}${(!fog && c.transformed && trTfName(d) === 'gilded') ? TR_SHEEN : ''}${c.fuse > 0 && !fog ? `<div class="fuse-badge${c.fuse === 1 ? ' is-last' : ''}" title="Dynamite: it blows up in ${c.fuse} round${c.fuse===1?'':'s'}" aria-label="Dynamite fuse ${c.fuse}">🧨${c.fuse}</div>` : ''}<span class="fx-under" aria-hidden="true"></span>${lightHTML}${guardHTML}${wingHTML}${flies?'<span class="fly-shadow" aria-hidden="true"></span><div class="fly-body">':floats?'<span class="fly-shadow is-float" aria-hidden="true"></span><div class="fly-body float-body">':''}${cardTileHTML(fightTreatedDef(d.id ? d : Object.assign({id:c.defId}, d), opts.pid), {inPlay:true, size:'compact'  , fog: fog ? fogTileOpts(fog) : null, extraClass: (shinyU ? 'is-shiny ' : '') + (matchState && opts.pid === viewerHandPid(matchState) ? chromaCls(c.defId) : '') + fightTreatmentClass(opts.pid) + (fog || caged || !lookModeOk(matchState) ? '' : p3TileCls(c.defId, 'board', opts.pid))  , live:{
      armor: liveArmorOf(c), waitHTML: c.frozen>0 ? waitBadgeHTML((c.wait||0) + c.frozen, d.wait, c.frozen) : c.wait>0 ? waitBadgeHTML(c.wait, d.wait) : chargeBadgeHTML(c, d), wait: c.wait||0,   uid: c.uid, firedOnce: c.firedOnce || null, stunned: !!c.stunned, frozen: c.frozen||0, asleep: c.asleep||0, speed: c.speed != null ? c.speed : null, _hasteQuick: !!c._hasteQuick, diveAloft: c.diveAloft != null ? c.diveAloft : null  , inBloom: !!c.inBloom, bloomed: !!c.bloomed, bloomCopy: !!c.bloomCopy  , packChain: c.packChain||0, packChainBonus: c.packChainBonus||0, pid: opts.pid, blind: c.blind||0  , shieldAmt: vis3ShieldAmount(c)  , cowering: !!c.cowering  , en5On: c.en5On != null ? c.en5On : (c._en5On || ''), ctxOn: c.ctxOn != null ? c.ctxOn : (c._ctxOn || '')  , atkLabel, atkZero, hp: hpStatHTML(ui23HeartOf(c), c.hp, c.maxHp, ownDefOf(d).health)  , fallbackName: c.defId,
      overlaysHTML: fog ? '' : overlaysHTML,
      bottomHTML: fog ? '' : statusChipsHTML(badges),
    }})}${(flies || floats)?'</div>':''}${fog ? '' : bountyBubbleHTML(c, d, opts.pid)}${(opts.pid===2 && matchState && matchState.newSeenUntil && matchState.newSeenUntil[c.defId] > Date.now()) ? (()=>{ const e = Math.max(0, (Date.now() - (matchState.newSeenUntil[c.defId] - 4500)) / 1000); return `<span class="seen-new" style="animation-delay:${(-e).toFixed(2)}s,${(3.9 - e).toFixed(2)}s" aria-label="First time seen">NEW!</span>`; })() : ''}${(c.phaseAtk || c.phaseHp) && !fog ? `<span class="phase-spores" aria-hidden="true">${'<i></i>'.repeat(7)}</span>` : ''}${fogC ? fogVeilHTML(fogC) : ''}
  </div>`);
}
function withOwnerEdgeInTile(html){ return html.replace(/(<div class="card-tile[^>]*>)/, '$1<span class="owner-edge" aria-hidden="true"></span>'); }
function ui7IsHeld(c){ return !!c && HELD_STATUSES.some(k=> c[k] > 0); }
function en20StatusBadges(c, badges){ if(!c || !badges) return;
  if(c.water > 0){ const t = escapeAttr(TX('ui.eng20-water-tip')); badges.push(`<span class="abadge en20-water" title="${t}" aria-label="${t}">💧</span>`); }
  if(c.burn > 0){ const t = escapeAttr(TX('ui.eng20-burn-tip', {n: c.burn})); badges.push(`<span class="abadge en20-burn" title="${t}" aria-label="${t}">🔥${c.burn}</span>`); } }
function statusChipsHTML(badges){
  if(!badges || !badges.length) return '';
  badges = badges.map(ui14ChipCount);
  const n = badges.filter(b=> !/abadge en20-water/.test(b)).length, over = STATUS_CHIP_SLOTS.filter(k=> n > k);
  const more = over.length ? `<span class="sc-more" aria-hidden="true" ${over.map(k=> `data-m${k}="+${n - k + 1}"`).join(' ')}></span>` : '';
  return `<div class="badges-bottom status-chips${over.map(k=> ' o' + k).join('')}">${badges.join('')}${more}</div>`;
}
function bountyN(e){ e = e || {}; return Math.max(0, Number(e.bounty)||0); }
function bountyBubbleHTML(c, d, pid){
  const n = bountyN(d.effects);
  if(!n || !matchState || pid==null || pid===viewerHandPid(matchState)) return '';
  return `<div class="bounty-bubble is-short" aria-hidden="true"><b>+${n > 1 ? n : ''}🪵</b></div>`;
}
function unitLightKindOf(c, d){
  const e = (d && d.effects) || {};
  if(Number(e.immolation) > 0) return 'fire';
  if(e.illuminate || e.lantern) return 'aura';
  if(c && (c.isLeader || c.gladiatorLeader || (matchState && c.uid === matchState.leaderUid))) return 'leader';
  return null;
}
function myPidInMatch(m){ return m.mode==='pc' ? (m.active||1) : (m.mode==='liveRanked' ? (m.liveMySeat||1) : 1); }
function evoStackHTML(c, defs){
  const st = c && c.evoStack; if(!st || !st.length) return '';
  const nm = id=> (defs[id] || {}).name || id, names = st.map(nm).concat([nm(c.defId)]);
  const tip = TX('ui.evo-stack', {n: names.length, cards: names.join(' → ')});
  return `<span class="evo-stack" aria-hidden="true">${'<i></i>'.repeat(Math.min(3, st.length))}</span><span class="evo-stack-badge" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">×${names.length}</span>`;
}
function boardIsLeader(c){ return !!c && !!(c.isLeader || c.gladiatorLeader || (matchState && matchState.leaderUid != null && String(c.uid) === String(matchState.leaderUid))); }
function leaderMarkHTML(c, d, pid){ if(!boardIsLeader(c)) return '';
  const tip = TX('ui.ui16-vs-leader');
  return `<span class="leader-mark" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">👑</span>`; }
function trCrownHTML(c, d){ if(!c || !c.crowned) return '';
  const tip = TX('ui.crown-badge', {skills: grantText(kinglyOfApp((d && d.effects) || {}))});
  return `<span class="crown-badge" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">👑</span>`; }
function unplayableReason(pl, d){
  if(d.cardType==='equipment') return pl.playedThisTurn ? 'Already played this turn' : ((d.cost||0) > (pl.lumber||0) ? `Need ${(d.cost||0) - (pl.lumber||0)} more 🪵 Lumber · drag onto a unit to equip` : '⚒️ Drag onto one of your units to equip it');
  if(d.cardType==='materia') return 'Materia: for crafting only';
  if((pl.skipTurns||0) > 0) return '🔔 Stunned: you skip this turn';
  if(d.darkSummon) return (pl.darkUsed||0) >= 1 && (pl.devilry||0) >= (d.devilryCost||0) ? 'Dark Summon already used this turn' : `Need ${Math.max(0, (d.devilryCost||0) - (pl.devilry||0))} more ★ Darkness`;
  if(pl.playedThisTurn) return pl.hugeLock ? TX('ui.bloom2-why-huge')   : 'Already played this turn';
  const need = [], short = (want, have, glyph, word)=>{ if((want||0) > (have||0)) need.push(`${want - (have||0)} more ${word || glyph}`); };
  { const pr = Math.max(0, pl.pearls||0), gl = Math.max(0, (d.cost||0) - (pl.lumber||0)), gs = Math.max(0, (d.stoneCost||0) - (pl.stone||0));
    if(pr > 0 && gl + gs > 0){ if(gl + gs > pr) need.push(TX('ui.en8-need-pearls', {n: gl + gs - pr})); }
    else { short(d.cost, pl.lumber, '🪵', 'Lumber'); short(d.stoneCost, pl.stone, '🪨', 'Stone'); } }
  short(d.graceCost, pl.grace, '🕊️', 'Grace');
  try{ const pr = matchState.engine.prayerOf(pl); if((d.prayerReq||0) > pr) need.push(`${d.prayerReq - pr} more 🙏 Prayer`); }catch(e){}
  short(d.devilryCost, pl.devilry, '★', 'Darkness ★');
  short(d.metalCost, pl.metal, '🔩', 'Metal');
  short(d.uraniumCost, pl.uranium, '☢️', 'Uranium');
  if(need.length) return `Need ${need.join(' + ')}`;
  if(isEvoluteCardApp(d)) return '🧬 ' + TX('ui.evo-no-base');
  return 'Can’t play this right now';
}
function eng19DrawShown(ev){ const m = matchState; if(!m || !m._eng19HandHold || ev.uid == null || !m._eng19HandHold.has(ev.uid)) return;
  m._eng19HandHold.delete(ev.uid); try{ renderHand(); }catch(e){} }
function dangerFrom(){ return 'uncommon'; }
function dangerState(){ let st = null; try{ st = JSON.parse(localStorage.getItem(DANGER_STATE_KEY) || 'null'); }catch(e){} return (st && typeof st === 'object') ? st : {step: Math.max(0, DANGER_LADDER.indexOf(dangerFrom())), used: 0}; }
function beatenCards(){ try{ return new Set(JSON.parse(localStorage.getItem(BEATEN_KEY) || '[]')); }catch(e){ return new Set(); } }
function rarityStep(r){ const i = DANGER_LADDER.indexOf(r || 'common'); if(i >= 0) return i; const b = RARITY_TIER_BANDS.indexOf(r || 'common'); if(b < 0) return -1; const k = DANGER_LADDER.findIndex(x=> RARITY_TIER_BANDS.indexOf(x) >= b); return k < 0 ? -1 : (RARITY_TIER_BANDS.indexOf(DANGER_LADDER[k]) === b ? k : k - 1); }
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
function boardPosSnapshot(m){
  const out = new Map(); if(!m || !m.players) return out;
  [1,2].forEach(pid=>{ const pl = m.players[pid]; if(!pl || !pl.row) return;
    ['left','center','right'].forEach(lane=> (pl.row[lane]||[]).forEach((c, idx)=>{ if(c && !c.gap && c.uid != null) out.set(String(c.uid), {pid, lane, idx, card:c, hp:c.hp  }); })); });
  return out;
}
function clearArrivalHold(m){ if(m){ m._arrivalHold = null; m._arrivalCollapse = null; m._arrivalShown = null  ; } }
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
function needsPrayerOffer(m, pl, hc){
  const E = m && m.engine; if(!E || !E.prayerOf || !pl || !hc) return false;
  return !E.canPlay(pl, hc.defId, hc.uid) && E.isEcclesiaDef(hc.defId) && E.prayerOfferReady(pl) && pl.hand.length > 1 && E.canPlay(pl, hc.defId, hc.uid, 0, 1);
}
function discardZoneTitle(defId){
  if(defId){
    const {resource, amount} = pitchYieldOf(defId);
    return `Discard this card for +${amount} ${RESOURCE_LABEL[resource]||resource}`;
  }
  const generic = pitchYieldOf(null);
  return `Drag a card here to discard it for +${generic.amount} ${RESOURCE_LABEL[generic.resource]||generic.resource}. Discarded cards pile up here as your Graveyard.` + (pitchAllowedIn(matchState) ? ' ' + TX('ui.ui2-pitch-shift') : '');
}
function nodeBestRankS(mapId, nodeKey){ try{ return rankAtLeast(loadConquestProgress().ranks[conquestNodeId(mapId, nodeKey)], 'S'); }catch(e){ return false; } }
async function dbgUpload(why, jj){
  const j = jj || dbgCur; if(!dbgOn() || !j || typeof sbClient === 'undefined' || !sbClient || !isSignedIn() || !cloudUserId) return false;
  if(dbgUpBusy){ if(why !== 'hidden') dbgUpNext = {why, j}; return false; }
  if(why === 'hidden' && Date.now() - dbgUpAt < 20000) return false;
  dbgUpBusy = true; dbgUpAt = Date.now(); dbgSave();
  try{
    const ctx = await dbgRowContext(j), m = typeof matchState !== 'undefined' ? matchState : null;
    const text = `[debug-game] ${j.node || j.mode} round ${(m && m.round) || '?'}: ${why}`.slice(0, 4000);
    const { data, error } = await sbClient.from('feedback').insert({category: 'other', text, context: ctx, user_id: cloudUserId}).select('id');
    if(error) return false;
    const id = data && data[0] && data[0].id; if(!id) return true;
    let l = null; try{ l = JSON.parse(localStorage.getItem(DBGJ_MINE_KEY) || 'null'); }catch(e){}
    if(!Array.isArray(l)){ const r = await sbClient.from('feedback').select('id, game:context->>game').eq('user_id', cloudUserId).eq('context->>kind', 'debug-game').order('created_at', {ascending: false}).limit(200); l = ((r && r.data) || []).filter(x=> x.id !== id); }
    l = [{id, game: j.game}].concat(l); const drop = l.filter((x, i)=> i >= DBGJ_ROWS || l.findIndex(y=> y.game === x.game) < i).map(x=> x.id);
    if(drop.length >= 5){ const { error: e2 } = await sbClient.from('feedback').delete().in('id', drop); if(!e2) l = l.filter(x=> !drop.includes(x.id)); }
    try{ localStorage.setItem(DBGJ_MINE_KEY, JSON.stringify(l.slice(0, 200))); }catch(e){}
    return true;
  }catch(e){ return false; } finally{ dbgUpBusy = false; if(dbgUpNext){ const nx = dbgUpNext; dbgUpNext = null; setTimeout(()=> dbgUpload(nx.why, nx.j), 0); } }
}
function battle1Finishing(m, on){ if(!!m.finishing === on) return; if(on){ m._finishSpeed = m.speedMult; m.speedMult = 20; } else m.speedMult = m._finishSpeed; m.finishing = on; syncFightTimeScale(m); }
function fieldResourcesHTML(m){ return fieldResSideHTML(m, true) + fieldResSideHTML(m, false); }
function renderFieldResources(m){
  try{ updateEnemyHandCount(m); }catch(e){}
  const a = document.getElementById('fieldResMine'), b = document.getElementById('fieldResEnemy');
  if(!a || !b){ const bf = document.getElementById('battlefieldEl'); if(bf){ bf.insertAdjacentHTML('beforeend', fieldResourcesHTML(m)); } return; }
  const tmp = document.createElement('div'); tmp.innerHTML = fieldResourcesHTML(m);
  a.innerHTML = tmp.children[0].innerHTML; b.innerHTML = tmp.children[1].innerHTML;
}
function isLowHp(c){ return !!(c && c.maxHp>0 && c.hp/c.maxHp<=0.25); }
function vfxgDesperado(c, d){ if(!c || c.cageOf || !(c.hp > 0)) return false; d = d || (getCardDefs()[c.defId] || {}); return !!((d.effects || {}).desperado && isLowHp(c)); }
function pfxCastleCracks(tile, hp, maxHp, grow){
  try{ const F = window.ProcFX; if(!F || !tile || !(maxHp > 0)) return false;
    const m = matchState, side = tile.closest('[data-hq]') ? tile.closest('[data-hq]').dataset.hq : (tile.closest('#hqA, .hq-a') ? 'A' : 'B');
    if(!tile.dataset.pfxSeed) tile.dataset.pfxSeed = 'castle:' + side + ':' + ((m && m.startedAt) || 0);
    F.castleDamage(tile, Math.max(0, hp)/maxHp, {grow: !!grow && !reducedMotion()}); tile.classList.add('has-pfx-cracks'); return true;
  }catch(e){ return false; }
}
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
function hqFillEndX(rib, bar){
  const fill = rib && rib.querySelector('.bf-hp-fill');
  let pct = fill ? parseFloat(fill.style.width) : NaN;
  if(!Number.isFinite(pct) && fill && fill.getClientRects().length) pct = fill.getBoundingClientRect().width / Math.max(1, bar.width) * 100;
  if(!Number.isFinite(pct)) return bar.left + bar.width/2;
  pct = Math.max(0, Math.min(100, pct)) / 100;
  let fromRight = false;
  try{ if(fill && fill.getClientRects().length){ const fr = fill.getBoundingClientRect(); fromRight = fr.width > 1 && Math.abs(fr.right - bar.right) < 1.5 && Math.abs(fr.left - bar.left) > 1.5; } }catch(e){}
  return fromRight ? bar.right - bar.width*pct : bar.left + bar.width*pct;
}
function u3ClampOnBar(anchor, f, big){
  try{ const ax = anchor.getBoundingClientRect().left, half = (f.offsetWidth || 0) * (big || 1) / 2 + 6, W = document.documentElement.clientWidth || innerWidth;
    const lo = half - ax, hi = W - half - ax; return Math.round(lo > hi ? lo : Math.min(hi, Math.max(lo, 0))); }catch(e){ return 0; }
}
function ui31FrostSync(el, now){
  const was = el.classList.contains('is-frozen') && !el.classList.contains('frost-thaw');
  if(now === was) return;
  const quiet = ui27Away() || (typeof fxLevel === 'function' && fxLevel() === 'none');
  clearTimeout(el._ui31FrostT); el.classList.remove('frost-in', 'frost-thaw', 'frost-refresh');
  if(now){ el.classList.add('is-frozen'); if(!quiet){ void el.offsetWidth; el.classList.add('frost-in'); el._ui31FrostT = setTimeout(()=> el.classList.remove('frost-in'), 950); } return; }
  if(quiet){ el.classList.remove('is-frozen'); return; }
  void el.offsetWidth; el.classList.add('frost-thaw');
  el._ui31FrostT = setTimeout(()=>{ el.classList.remove('frost-thaw', 'is-frozen'); }, 950);
}
function eng16DauntPips(c, badges){
  const dn = (c.daunts||[]).reduce((t, x)=> t + (x.n||0), 0); if(dn > 0) badges.push(`<span class="abadge daunt" title="Daunted: −${dn} Attack until the end of next round">😨${dn}</span>`);
  if(c.dauntN > 0) badges.push(`<span class="abadge daunt en8-daunt" title="${escapeAttr(TX('ui.en8-daunt-badge', {n: c.dauntN}))}">😨${c.dauntN}</span>`);
}
function currentCardByUid(uid){
  const m = matchState; if(!m) return null;
  const live = loose=>{ for(const pid of [1,2]){ const pl = m.players[pid]; if(!pl) continue;
    for(const side of ['left','center','right']){ const c = (pl.row[side]||[]).find(x=> loose ? String(x.uid)===String(uid) : x.uid===uid); if(c) return c; } } return null; };
  if(m.replayCards && m.replayCards[uid]){ if(m.replayRows) return m.replayCards[uid]; return live(true) || m.replayCards[uid]; }
  if(!m.replayRows && (m._arrivalShown || m._arrivalHold)){ const k = String(uid), s = m._arrivalShown && m._arrivalShown.get(k); if(s) return s;
    const lv = live(false); if(lv) return lv; const h = m._arrivalHold && m._arrivalHold.get(k); return (h && h.card) || null; }
  return live(false);
}
function atkLabelHTML(eff, base, d){ return `<i class="sg">${atkGlyphOf(d)}</i>${amendNum(eff, base)}`; }
function pl2StatNum(el){ const m = /(-?\d+)\s*$/.exec((el && el.textContent || '').trim()); return m ? Number(m[1]) : null; }
function pl1PoisonLethal(c){ return !!(c && c.hp > 0 && (c.poison|0) > 0 && (c.poison|0) >= c.hp); }
function hpLabelHTML(c, n, held){ const own = ownDefOf(getCardDefs()[c.defId] || {}).health; return '<i class="sg">❤</i>' + hpStatHTML(n, (c.hp||0) + (held||0), c.maxHp != null ? c.maxHp : own, own != null ? own : c.maxHp); }
function playReadyFlourish(uid){
  const el = boardCardEl(uid); if(!el) return;
  const badge = el.querySelector('.waitbadge'); if(!badge) return;
  const numEl = badge.querySelector('.wait-num');
  if(numEl) numEl.textContent = '0';
  badge.classList.add('ready-flourish');
  setTimeout(()=> badge.remove(), 660);
}
function waterRippleAt(el){
  if(!fxAtLeast('med')) return;
  try{
    if(!el || !battleWeather || !battleWeather.wave || !WATER_KINDS.has(battleWeather.kindId)) return;
    const bf = document.getElementById('battlefieldEl'); if(!bf) return;
    const b = bf.getBoundingClientRect(), r = el.getBoundingClientRect();
    battleWeather.wave((r.left + r.width/2 - b.left)/b.width, (r.top + r.height*0.9 - b.top)/b.height, [0.55, 0.8, 1], 0.45, 1000);
  }catch(e){}
}
function glideBoardCardsBatch(rowIds, fromRects){
  if(!hasGsap()) return;
  const els = [];
  rowIds.forEach(id=>{ const row = document.getElementById(id); if(!row) return;
    row.querySelectorAll('.board-card[data-uid]').forEach(el=>{ const f = fromRects.get(el.getAttribute('data-uid')); if(f && !el.classList.contains('is-entering')) els.push([el, f]); }); });
  if(!els.length) return;
  const tos = els.map(([el])=> el.getBoundingClientRect());
  els.forEach(([el])=>{ try{ gsap.getProperty(el, 'x'); }catch(e){} });
  els.forEach(([el, from], i)=> glideBoardCardFrom(el, from, tos[i]));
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
    el.classList.remove('falling', 'v4-dying'); const ft = el.querySelector('.card-tile'); if(ft && ft.getAnimations) ft.getAnimations().forEach(a=>{ if(a.id === 'v4die') a.cancel(); });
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
function pl2ReconcileRow(row, html){
  try{
    const tmp = document.createElement('div'); tmp.innerHTML = html;
    const fresh = [...tmp.children], old = [...row.children];
    if(!old.length) return false;
    const byUid = new Map(); old.forEach(od=>{ const u = od.getAttribute('data-uid'); if(u && !od.matches('.falling, .burning, .is-scattering')) byUid.set(u, od); });
    const kept = [];
    const want = fresh.map((nu, i)=>{
      const nuU = nu.getAttribute('data-uid');
      if(nuU && byUid.has(nuU)){ const od = byUid.get(nuU); byUid.delete(nuU); kept.push(nuU); return od; }
      const od = old[i]; if(!nuU && od && !od.getAttribute('data-uid') && od.outerHTML === nu.outerHTML) return od;
      return nu;
    });
    const keep = new Set(want);
    old.forEach(od=>{ if(!keep.has(od)) od.remove(); });
    want.forEach((el, i)=>{ const cur = row.children[i]; if(cur !== el) row.insertBefore(el, cur || null); });
    while(row.children.length > want.length) row.lastElementChild.remove();
    kept.forEach(u=>{ try{ updateCardHpDisplay(u); updateCardAtkDisplay(u); updateCardStatusDisplay(u); eq2Refresh(u); }catch(e){} });
    return true;
  }catch(e){ return false; }
}
function revealBoardCardsAtEnd(){
  const m = matchState; if(!m) return;
  const alive = new Set(); [1,2].forEach(pid=> ['left','center','right'].forEach(sd=> (m.players[pid].row[sd]||[]).forEach(c=>{ if(c.hp > 0) alive.add(String(c.uid)); })));
  document.querySelectorAll('#rowMine .board-card[data-uid], #rowEnemy .board-card[data-uid]').forEach(el=>{
    if(!alive.has(String(el.dataset.uid))) return;
    const t = el.querySelector('.card-tile');
    const wasEntering = el.classList.contains('is-entering') || (hasGsap() && gsap.isTweening(el));
    el.classList.remove('is-entering');
    try{ if(hasGsap()){ gsap.killTweensOf(el); if(t) gsap.killTweensOf(t); } }catch(e){}
    if(wasEntering){ try{ if(hasGsap()){ gsap.set(el, {clearProps:'position,left,top,width,height,transform,x,y,rotation,scale,opacity'}); if(t) gsap.set(t, {clearProps:'transform,opacity,filter'}); } else { el.style.transform = ''; el.style.position = ''; } }catch(e){} }
    if(parseFloat(getComputedStyle(el).opacity) < 0.95 && !el.classList.contains('is-scattering')){ el.style.opacity = '1'; }
    if(t && parseFloat(getComputedStyle(t).opacity) < 0.95){ t.style.opacity = '1'; }
    if(el.style.visibility === 'hidden') el.style.visibility = '';
  });
}
async function fightFallAndSign(m, p1dead, p2dead){
  let castleFall = null;
  if(m.winner===1 && p2dead && m.forcedWinner==null && m.mode!=='sandbox'){ try{ castleFall = castleCrumble(hqTileEl('B')).catch(()=>{}); m._crumbling = 'B'; await sleep(380); }catch(e){} }
  else if(m.winner===2 && p1dead && m.forcedWinner==null && m.mode!=='sandbox'){ const h = {wait:0}; fxHook('castleFallMine', hqTileEl('A'), h); if(h.wait){ castleFall = sleep(h.wait); m._crumbling = 'A'; await sleep(Math.min(h.wait, 380)); } }
  if(m.mode!=='sandbox') await showEndSign(m);
  if(castleFall){ await castleFall; if(m._crumbling) noteCastleGone(m._crumbling); m._crumbling = null; }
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
  const peer = !!(opts && opts.settle), before = liveRoundBefore(m);
  let over = (m.forcedWinner!=null) ? true : (opts && opts.run) ? !!opts.run(events) : m.engine.resolveCombat(m.players, m.sideOf, m.stats, events, firstPidOf(m));
  if(m.puzzle){ m.puzzleEnd = BramblewoodPuzzle.fight.state(m.puzzle, m.players, m.round); over = !!m.puzzleEnd; }
  if(over && m.mode === 'rogue') expeditionDecideNow(m);
  if(before) liveRoundSend(m, before, events, over);
  m._eng19HandHold = new Set(((m.players[eng19HandPid] || {}).hand || []).map(h=> h.uid).filter(u=> !eng19Before.has(u)));
  m._rrCombatDone = true; m._needsCommit = false; m._rrFails = 0;
  if(QUEST_COUNTING_MODES.has(m.mode) && !m.duel && !peer) bumpQuestCounter('unitsDefeated', events.filter(ev=> ev.type==='death' && ev.side==='B').length);
  if(!peer) fightSafe(()=> loot1Roll(m, events), 'loot1Roll');
  if(QUEST_COUNTING_MODES.has(m.mode) && !peer && events.some(ev=> ev.type==='hatch' && ev.side==='A' && ev.fromDefId==='egg-red-dragon')) steamUnlock('RED_DRAGON_HATCHED');
  if(m.mode !== 'sandbox' && !peer) (m._csEv || (m._csEv = [])).push(events);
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
    else if(ev.type==='burnTick') m.lastHurtBy[ev.uid] = 'heat';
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
        lastDeathOrigin = {x:r.left+r.width/2, y:r.top+r.height/2}; (m._fellAt || (m._fellAt = {}))[ev.uid] = r;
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
  if(peer) return opts.settle(over);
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
  if(over && m.puzzle){ await pzCall('pzFightEnd', m); return; }
  if(over){
    noteMatchResultDecided(m);
    const p1dead = m.players[1].hq.hp<=0, p2dead = m.players[2].hq.hp<=0;
    m.winner = (m.forcedWinner!=null) ? m.forcedWinner : ((p1dead&&p2dead)?0:(p1dead?2:1));
    if(m.mode === 'rogue') settleExpeditionFight(m);
    dbgJ('end', {winner: m.winner, reason: m.endReason || null}); dbgUpload('end');
    if(m.xpBefore == null) m.xpBefore = loadXp().xp;
    try{ if(!m.resultLogged){ m.resultLogged = true; pushLog({type:'matchResult', winner:m.winner, reason:m.endReason || null, castle: m.forcedWinner==null && (p1dead || p2dead)}); } }catch(e){}
    await fightFallAndSign(m, p1dead, p2dead);
    m.over = true; expQuestSay();
    if(!m.duel) try{ cos2FightEnd(m); }catch(e){}
    if(!m.duel) try{ recordCardStatsForMatch(m); }catch(e){}
    setTimeout(revealBoardCardsAtEnd, 60); setTimeout(revealBoardCardsAtEnd, 700);
    if(m.reopenSkirmishEditor) pendingSkirmishReopen = m.reopenSkirmishEditor;
    if(!m.duel && m.mode!=='pc' && m.mode!=='sandbox' && m.mode!=='tutorial' && m.mode!=='coop' && m.mode!=='rogue'   && !(m.mode==='conquest' && (m.adminTest || m.proFight))) recordMatchResult(m.winner, m.mode);
    try{ if(!['pc','sandbox','tutorial','liveRanked','rogue'].includes(m.mode) && !m.adminTest && !m.towerReplay && !m.rewardDuplicate && !(m.freeRetry && m.winner !== 1)) heroAwardBattle(m); }catch(e){}
    if(QUEST_COUNTING_MODES.has(m.mode) && m.mode!=='liveRanked'){
      try{ recordRecentOpponent({name: m.opponentName || (m.conquestNode && m.conquestNode.name) || (m.raidBoss && m.raidBoss.name) || 'Computer', mode: m.mode, deck: opponentDeckFromMatch(m), result: m.winner===1 ? 'win' : (m.winner===2 ? 'loss' : 'draw'), standard: !!m.standard || undefined, myDeck: m.standard ? 'Standard deck' : ((getActiveDeck() || {}).name || undefined)}); }catch(e){}
    }
    if(!m.duel && m.winner===1 && QUEST_COUNTING_MODES.has(m.mode) && !m.towerReplay && !m.rewardDuplicate && !m.proFight){
      awardXp(3);
      bumpQuestCounter('wins', 1);
      if(m.mode==='conquest') bumpQuestCounter('conquestWins', 1);
      if(m.mode==='pvp') bumpQuestCounter('pvpWins', 1);
      try{ const nd = m.mode==='conquest' && m.conquestNode, bk = nd ? baseKind(nd.kind || 'skirmish') : '';
        if(nd && nd.challenge) bumpQuestCounter('challengeClears', 1);
        if(bk === 'elite' || bk === 'boss' || bk === 'finalboss') bumpQuestCounter('bossWins', 1);
        res4TrailNoteDeckWin(activeDeckId); }catch(e){}
    }
    if(!m.duel && m.winner!==1 && QUEST_COUNTING_MODES.has(m.mode) && !m.towerReplay && !m.rewardDuplicate && !m.proFight && !m.adminTest && !m.freeRetry  ) awardXp(1);
    if(!m.duel && m.mode!=='pc' && m.mode!=='conquest' && m.mode!=='sandbox' && m.mode!=='tutorial' && m.mode!=='coop' && m.mode!=='rogue'  ) logMatchHistory(m);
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
    if(m.mode==='conquest' && m.conquestNode && !m.adminTest && m.hint1 === undefined) try{ m.hint1 = hint1Note(m); }catch(e){ m.hint1 = null; }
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
      try{ const ct = rollClanToken(m.conquestNode.mapId, (findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || m.conquestNode, !!isFirstClear, m.energyPaid); if(ct) m.conquestClanToken = ct; }catch(e){}
      if(!opening) try{ const cd = rollCardDrop((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || m.conquestNode, m.conquestNode.mapId, {rank, firstClear: !!isFirstClear});   if(cd){ m.conquestCardsEarned = (m.conquestCardsEarned||[]).concat(cd); m.conquestCardDrop = cd; } }catch(e){}
      try{ lastMapEndPacks = null; const fp = grantMapFreePack(m.conquestNode.mapId, m.conquestNode.nodeId, isFirstClear); if(fp && fp.held) m.conquestPackHeld = fp.id; else if(fp) m.conquestFreePack = fp; if(lastMapEndPacks) m.conquestEndPacks = lastMapEndPacks;   }catch(e){}
      try{ const bx = baseCardBossGrowth((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || m.conquestNode, isFirstClear); if(bx) m.conquestBaseGrowth = bx; }catch(e){}
      setTimeout(()=>{ try{ maybeOfferErrand(); }catch(e){} }, 2600);
      setTimeout(()=>{ try{ maybeOpenPitching(); }catch(e){} }, 3400);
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
      if(sbClient && m.liveMatchId && !m.duel) sbClient.rpc('report_live_match_result', {p_match_id: m.liveMatchId, p_winner_id: m.winner===0 ? null : (m.winner===m.liveMySeat ? cloudUserId : m.liveOpponentId), p_player1_new_rating: null, p_player2_new_rating: null}).then(()=>{}, ()=>{});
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
  if(!m.over && vfx7Draws() && !reducedMotion()) try{ const L = document.querySelectorAll('#handStrip [data-handuid]:not(.is-new)'); if(L.length && window.FX && FX.V && FX.V.handWake) FX.V.handWake([...L].filter(c=> !c.querySelector('.draw-back')), {speed:vfx7Speed()}); }catch(e){}
  if(!m.over) fightSafe(()=> ui14TurnGlow(), 'ui14TurnGlow');
  if(!m.over) [1, 2].forEach(p=>{ if((m.players[p].skipTurns||0) > 0) fxHook('turnSkipped', p===1 ? 'A' : 'B'); });
  if(!m.over && m.raidRoundCap) try{ u3TurnFlash(m); }catch(e){}
  if(!m.over && document.querySelector('.bounty-bubble')) bountyPeek();
  syncBountyHolding();
}
function roundEndPauseMs(m){ try{ if(!m || m.mode === 'sandbox' || m.testKit) return 0; if(navigator.webdriver && !window.__bwRoundPause) return 0; }catch(e){} return Math.round(ROUND_END_PAUSE_MS / Math.max(0.25, (m && m.speedMult) || 1)); }
function roundEndClear(){ document.querySelectorAll('.dmg-float').forEach(e=> e.remove()); document.querySelectorAll('.env-card.is-firing, .env-card.is-firing-out').forEach(c=> c.classList.remove('is-firing', 'is-firing-out')); document.querySelectorAll('.env-shine').forEach(e=> e.remove()); }
async function roundEndSettle(m){
  const t0 = performance.now(), cap = Math.round(ROUND_END_SETTLE_MS / Math.max(0.25, m.speedMult || 1));
  while(matchState === m && performance.now() - t0 < cap && document.querySelector('.dmg-float')) await sleep(60);
  try{ roundEndClear(); }catch(e){}
  const pause = roundEndPauseMs(m); if(pause > 0 && matchState === m) await sleep(pause);
}
function isTideDefApp(d){ const e = d && d.effects; return !!(e && (e.tide || e.swimmer)); }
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
function skyShadeOf(m, ph, tone){
  if(tone !== 'night') return '';
  try{ const pm = m.engine.getPhaseMode ? m.engine.getPhaseMode() : 'cycle'; if(pm !== 'cycle' && pm !== 'nightFirst') return '';
    const PL = m.engine.getPhaseLen ? m.engine.getPhaseLen() : 3; if(PL < 2) return '';
    const zs = m.engine.getZeitStart ? m.engine.getZeitStart() : null, rr0 = zs != null ? Math.max(0, (m.round||1) - zs) : Math.max(1, m.round||1) - 1, rip = (rr0 % PL) + 1;
    return rip === 1 ? '1' : rip === PL ? '3' : '2'; }catch(e){ return ''; }
}
function skyClassFor(tone, shade){ return 'sky-fx tone-' + tone + (shade ? ' nstep-' + shade : ''); }
function skyStepFamily(t){ return (t === 'dawn' || t === 'day' || t === 'dusk') ? 'day' : t === 'night' ? 'night' : null; }
function bfPillHTML(cls, ico, name, small, tipHTML, aria, newKey, newAlias){
  return `<button type="button" class="phase-pill bf-pill ${cls}" aria-expanded="false" aria-label="${escapeAttr(aria || name)}"><span aria-hidden="true">${ico}</span>${small ? `<small>${escapeHtml(small)}</small>` : ''}${newKey ? res3FieldNewHTML(newKey, newAlias)   : ''}<span class="tp-tip" role="tooltip">${tipHTML}</span></button>`;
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
function phasePillShows(m){ return !!(dayNightOn(m) && matchPhaseMatters(m) && m.engine.getPhase()); }
function matchFieldTileHTML(def, cls, attrs, badges){
  const html = cardTileHTML(def, {inPlay:true, size:'compact'  , extraClass:'match-field-tile ' + cls, extraAttrs: attrs});
  return badges ? html.replace(/<\/div>\s*$/, badges + '</div>') : html;
}
function fieldEnvBiome(key){ if(FIELD2_BIOME[key]) return FIELD2_BIOME[key]; if(/^fk-/.test(key)) return (FIELD_KIND_LOOK[key.slice(3)] || [0, 'forest'])[1];   return key === 'dark' ? 'cave' : (key === 'gale' || key === 'wind') ? 'alpine' : /tide|Spout/i.test(key) ? 'water' : /frost/.test(key) ? 'tundra' : (key === 'night' || key === 'twilight' || key === 'misty') ? 'cave' : 'ash'; }
function fieldArtKeyOfRow(row, fr){
  fr = fr || {}; const k = row && row.key;
  if(row && row.as) return (FIELD_AS[row.as] || {}).art || null;
  if(k === 'dark') return fr.dark === 'absolute' ? 'absolute' : fr.dark === 'pitch' ? 'pitch' : 'darkness';
  if(k === 'permaTide') return fr.rapids ? 'rapids' : 'permatide';
  if(k === 'boon' && row.selfish) return String(row.selfish).toLowerCase();
  if(k === 'lumberEvery' && /every 2 rounds/.test(row.text || '')) return 'lumberrush';
  const map = {gale:'gale', wind:'wind', cloudy:'cloudy', misty:'misty', night:'night', twilight:'twilight', highTide:'hightide', tideSpout:'tidespout',
    swampFever:'swampfever', freezing:'freezing', frost:'frost', frostbite:'frostbite', sandstorm:'sandstorm', heatwave:'scorching', scorching:'scorching',
    eruption:'eruption', lavaTide:'lavatide', petrify:'petrify', bossSurge:'surge', enemyOre:'mines', ashyAfter:'ashy', volcanoGlow:'volcanoglow', awash:'awash',
    lumberEvery:'timber', midsummer:'midsummer', dusk:'dusk', restless:'restless', firstBlood:'firstblood', actions:'doubletime', collapse:'collapse'};
  if(FIELD2[k]) return FIELD2[k].editor;
  if(k === 'eruption'){ let v = false; try{ v = volcanoRulesOn(fr); }catch(e){} if(!v) return 'scorched'; }
  return map[k] || null;
}
function fieldArtOf(key){ const a = key && FIELD_ART[key]; return a && a.art && !/^art\//.test(a.art) ? a.art : ''; }
function fieldPipOf(row){ if(!row) return ''; if(FIELD_PIP[row.key]) return FIELD_PIP[row.key]; if(row.fkOn) return row.fkOn === 'round' ? '⏱' : row.fkOn === 'spawn' ? '⬆️' : '';   const g = row.bossGimmick && bossGimmickDefOf(row.bossGimmick); return g && g.every ? '⏱' : ''; }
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
function enemyIsSpent(m, events){
  const e = m.players[2];
  if(e.deck.length) return false;
  if(e.hand.some(h=> m.engine.canPlay(e, h.defId, h.uid))) return false;
  if(events.some(ev=> (ev.type==='hit' || ev.type==='hitHQ' || ev.type==='thorns') && ev.side==='B' && (ev.dmg||ev.amount||0) > 0)) return false;
  if(['left','center','right'].some(s=> e.row[s].some(c=> c && !c.gap && c.hp>0 && (c.wait||0) > 0))) return false;
  return true;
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
async function showFightSign(){
  const battlefield = document.querySelector('.battlefield');
  if(!battlefield) return;
  const el = document.createElement('div');
  el.className = 'fight-sign';
  el.textContent = 'FIGHT!';
  battlefield.appendChild(el);
  const mult = (matchState && matchState.speedMult) || 1;
  const ms = Math.max(220, Math.round(560/mult));
  await sleep(ms);
  el.classList.add('fight-sign-out');
  setTimeout(()=> el.remove(), 220);
}
function coachHandEl(pred){
  const m = matchState; if(!m) return null;
  const me = m.players[1]; const defs = getCardDefs();
  const hc = me.hand.find(h=> defs[h.defId] && pred(defs[h.defId], h));
  return hc ? document.querySelector(`[data-handuid="${hc.uid}"]`) : null;
}
function coachBoardEl(pred, pid){
  const m = matchState; if(!m) return null; const defs = getCardDefs();
  for(const p of (pid ? [pid] : [1,2])){ const r = m.players[p].row; const c = [...r.left, ...r.center, ...r.right].find(c=> c.hp>0 && defs[c.defId] && pred(defs[c.defId], c)); if(c) return boardCardEl(c.uid); }
  return null;
}
function tutorialScriptedCpuPlay(m, events){
  if(!m || m.mode !== 'tutorial' || (m.tutorialStage||1) >= 2 || coachSeen.has('g-combat') || !isSlotMatch(m)) return false;
  const eng = m.engine, ai = m.players[2], defs = getCardDefs(); if(!eng || !eng.legalSlots || !eng.placeCard) return false;
  const mySlots = allCardsOnBoard(m.players[1]).filter(c=> c.hp > 0 && !c.gap && Number.isInteger(c.slot)).map(c=> c.slot);
  if(mySlots.length < 2) return false;
  const foeSlots = new Set(allCardsOnBoard(ai).filter(c=> c.hp > 0 && !c.gap).map(c=> c.slot));
  const open = mySlots.filter(s=> !foeSlots.has(s)), faced = mySlots.filter(s=> foeSlots.has(s));
  if(!open.length) return false;
  const legal = eng.legalSlots(ai); let want = null;
  const gap = s=> Math.min(...open.map(o=> Math.abs(o - s)));
  if(faced.length){ const away = legal.filter(s=> !open.includes(s)).sort((a, b)=> (mySlots.includes(a) - mySlots.includes(b)) || gap(b) - gap(a) || Math.abs(a) - Math.abs(b) || a - b); want = away[0]; }
  else { const block = legal.filter(s=> mySlots.includes(s)).sort((a, b)=> Math.abs(a) - Math.abs(b) || a - b); want = block[0]; }
  if(want == null) return false;
  const units = ai.hand.filter(h=>{ const d = defs[h.defId]; return d && !d.field && (!d.cardType || d.cardType === 'unit') && eng.canPlay(ai, h.defId, h.uid); });
  if(!units.length) return false;
  const pw = h=> (defs[h.defId].health||0) + (defs[h.defId].attack||0);
  const pick = units.slice().sort((a, b)=> pw(b) - pw(a))[0];
  return !!eng.placeCard(m.players, m.sideOf, 2, pick.uid, want, m.stats, events);
}
function passiveTipCandidates(){
  const m = matchState; if(!m) return [];
  const defs = getCardDefs(); const out = [];
  const me = m.players[1];
  out.push({id:'wait', html:'⏳ <b class="kw-jargon">Wait</b>: rounds until this card can attack. It goes down by 1 each round.', text:TX('coach.wait-rounds-until-this-card-can'),
    anchor:()=>{ const b = coachBoardEl(d=> (d.wait||0)>0, 1); const bw = b && b.querySelector('.wait-ring, .waitbadge, [class*="wait"]'); if(bw) return bw; const h = coachHandEl(d=> (d.wait||0)>0); return (h && h.querySelector('.waitbadge')) || b || h; }});
  out.push({id:'castle-passive', html:'🗼 Their bramble has a <b class="kw-jargon">passive</b> of its own. Rest your pointer on it (or press and hold) to read what it does.', text:TX('coach.their-castle-has-a-passive-of'),
    anchor:()=>{ const c = m.players[2] && m.players[2].character; return (c && c.effects && Object.keys(c.effects).length) ? hqTileEl('B') : null; }});
  out.push({id:'leader', text:TX('coach.your-leader-drag-it-onto-the'), anchor:()=> document.querySelector('#leaderWidget.summonable')});
  out.push({id:'handLimit', text:TX('coach.you-can-hold-5-cards-extra'), anchor:()=> me.hand.length>=5 ? document.getElementById('handStrip') : null});
  Registry.skills().filter(sd=> sd.key !== 'leader' && !sd.retired && !skillHiddenNow(sd.key)).forEach(sd=>{
    let shown = null;
    const desc = ()=>{ const p = PASSIVE_DEFS.find(x=> x.key === sd.key), at = (v, e)=>{ try{ return p ? skillText(p, v, e || {}) : sd.desc(v); }catch(_e){ try{ return sd.desc(v); }catch(_){ return ''; } } }; return shown ? _t(at(sd.get(shown), shown)) : ui23NoNumbers(_t(at(1)), _t(at(2))); };
    const dayNightLesson = /^(diurnal|nocturnal|crepuscular)/.test(sd.key);
    out.push({id:'skill-'+sd.key, get text(){ return `✨ ${_t(sd.label)}: ${desc()}`; }, anchor:()=> (dayNightLesson && !phasePillShows(m)) ? null : coachBoardEl(d=> !!(d.effects && sd.get(d.effects)!==undefined && (shown = d.effects)))});
  });
  STATUS_TIPS.forEach(t=> out.push({id:t.id, get text(){ return typeof t.text === 'function' ? t.text() : t.text; }, anchor:()=>{
    for(const p of [1,2]){ const r = m.players[p].row; const c = [...r.left,...r.center,...r.right].find(c=> c.hp>0 && t.test(c)); if(c) return boardCardEl(c.uid); }
    return null; }}));
  return out;
}
function matchNumberOf(m){
  if(m._matchNo) return m._matchNo;
  let n = 0; try{ n = +localStorage.getItem(MATCH_NO_KEY) || 0; }catch(e){}
  n++; try{ localStorage.setItem(MATCH_NO_KEY, String(n)); }catch(e){}
  return (m._matchNo = n);
}
function firstUncommonEnemy(m){
  const r = m.players[2].row, defs = getCardDefs(), unc = RARITY_TIER_BANDS.indexOf('uncommon');
  return [...r.left, ...r.center, ...r.right].find(c=> c.hp > 0 && !c.gap && defs[c.defId] && defs[c.defId].cardType !== 'structure' && !((defs[c.defId].archetypes||[]).includes('Structure')) && RARITY_TIER_BANDS.indexOf(defs[c.defId].rarity || 'common') >= unc) || null;
}
function pitchLessonMine(m){ return m.players[viewerHandPid(m)]; }
function pitchLessonCostly(m){ const me = pitchLessonMine(m); return coachHandEl(d=> (d.cost||0) > (me.lumber||0)); }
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
function triggerLessonChip(m){
  if(m._tlChip && m._tlChip.isConnected && !m._tlChip.classList.contains('is-spent')) return m._tlChip;
  const hand = document.querySelector('#handStrip [data-handuid] .ab-trig:not(.is-spent)'); if(hand) return (m._tlChip = hand);
  for(const p of [2, 1]){ const r = m.players[p].row;
    for(const c of [...r.left, ...r.center, ...r.right]){ if(!(c.hp > 0)) continue; const el = boardCardEl(c.uid), chip = el && el.querySelector('.ab-trig:not(.is-spent)'); if(chip) return (m._tlChip = chip); } }
  return null;
}
function triggerLessonTip(m){
  if(!m || m.over || m.mode === 'tutorial' || m.mode === 'sandbox' || m.adminTest || m.fxLib) return null;
  const next = TRIGGER_LESSON.find(t=> !coachSeen.has(t.id)); if(!next) return null;
  return triggerLessonChip(m) ? next : null;
}
function peekGateTip(m){
  if(coachSeen.has(PEEK_GATE.id) || m.mode==='tutorial' || m.adminTest) return null;
  return firstUncommonEnemy(m) ? PEEK_GATE : null;
}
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
function avatarHTML(av, size, extraCls){
  const ch = AVATAR_CHARACTERS.find(c=>c.id===av.character) || AVATAR_CHARACTERS[0];
  const col = (AVATAR_COLORS.find(c=>c.id===av.color) || AVATAR_COLORS[0]).hex;
  const px = size || 56;
  return `<span class="bw-avatar ${extraCls||''}" style="--av:${col}; width:${px}px; height:${px}px; font-size:${Math.round(px*0.56)}px;" aria-hidden="true">${ch.emoji}</span>`;
}
function avatarTitleLabel(av){ return (AVATAR_TITLES.find(t=>t.id===av.title) || AVATAR_TITLES[0]).label; }
function ui16LookOf(kind, id){ const L = UI16_LOOKS[kind] || []; return L.find(x=> x.id === id) || L[0]; }
function ui16LookAttrs(av, kinds){
  av = av || {}; const want = kinds || ['bg', 'border', 'font'];
  return want.map(k=> `data-ui16-${k}="${escapeAttr(ui16LookOf(k, av[k]).id)}"`).join(' ');
}
function ui16NameHTML(av, name){
  av = av || {}; const p = ui16LookOf('prefix', av.prefix), s = ui16LookOf('suffix', av.suffix);
  return `${p.id !== 'none' ? `<span class="ui16-pre">${escapeHtml(TX('ui.ui16-prefix-' + p.id))}</span> ` : ''}<span class="ui16-nm">${cos2NameFxHTML(av, name || '')  }</span>${s.id !== 'none' ? ` <span class="ui16-suf">${escapeHtml(TX('ui.ui16-suffix-' + s.id))}</span>` : ''}`;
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
function cos2NameFxHTML(av, name){
  const it = av && typeof av.nameFx === 'string' ? COS.item('name-effect:' + av.nameFx) : null, fx = it && it.fx;
  if(!fx) return escapeHtml(name);
  let c = fx.colors || [];
  if(fx.kind === 'gradient' && Array.isArray(av.nameGrad)){ const g = av.nameGrad.filter(x=> typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x)).slice(0, 3); if(g.length > 1) c = g; }
  const cc = c.length === 2 ? [c[0], c[1], c[0]] : c;
  const vars = cc.length === 1 ? `color:${cc[0]}` : cc.map((x, i)=> `--tfx-g${i + 1}:${x}`).join(';');
  return vars ? `<span class="cos2-nfx" style="${vars}">${textFxHTML(name, fx.kind)}</span>` : textFxHTML(name, fx.kind);
}
function p3WornFinish(d, copy){
  const f = COS.myLook().finish, id = d && d.id, own = id ? (myCardCopies[id] || []) : []; if(!f || (copy && !own.includes(copy))) return '';
  return (copy ? copy.foil || copyLevel(id, copy) >= 5 : own.some(c=> c && c.foil) || topCopyLevel(id) >= 5) ? 'is-holo holo-' + f.finish : ''; }
function p3TileFinish(id){ const d = getCardDefs()[id], own = myCardCopies[id] || []; if(!d) return '';
  const m = copyFinishClass(d, own.find(c=> c && c.foil && c.finish) || own.find(c=> c && c.foil)).match(/\bholo-([a-z]+)/); return m ? m[1] : ''; }
function p3TileCls(id, where, pid, m){
  const dw = drawnCls(id, where, pid, m); if(dw) return dw;
  const mineL = COS.myLook(), L = where === 'board' ? p3LookOf(pid, m) : mineL, sk = L.skins[id], f = L === mineL && where !== 'detail' ? p3TileFinish(id) : '';
  if(where === 'board') return (sk || f ? ' p3-rim' : '') + (sk ? ' p3-skin p3s-' + sk.fx + (sk.art ? ' p3a-' + p3Slug(sk) : '') : '') + (f ? ' p3f-' + f : '');
  const move = !!sk && where === 'detail' && sk.tier !== 'S1' && fxAtLeast('med') && !reducedMotion();
  return (sk ? ' p3s p3s-' + sk.fx + (sk.art ? ' p3a-' + p3Slug(sk) : '') + (move ? ' p3s-move' : '') : '') + (f ? ' p3-sheen holo-' + f : ''); }
function p3SideLook(el){ const pid = el.closest('#rowMine') ? 1 : el.closest('#rowEnemy') ? 2 : 0; return pid && lookModeOk(matchState) ? p3LookOf(pid) : null; }
function p3Landed(el){
  if(matchState && matchState.drawn && window.dr1Landed) dr1Landed(el);
  if(!el || !fxAtLeast('low') || reducedMotion()) return;
  const t = el.querySelector('.card-tile.p3-skin'); if(t){ t.classList.remove('p3-pulse'); void t.offsetWidth; t.classList.add('p3-pulse'); setTimeout(()=> t.classList.remove('p3-pulse'), 400); }
  const a = (p3SideLook(el) || {}).arrival; if(a && window.FX && FX.V && FX.V.cardArrival) FX.V.cardArrival(el, p3Slug(a), p3FxOpts()); }
function deckNameFromCounts(counts, rnd){
  const defs = getCardDefs(); const ids = Object.keys(counts||{}).filter(id=> defs[id]).sort((a,b)=> (counts[b]-counts[a]) || ((defs[b].attack||0)+(defs[b].health||0)) - ((defs[a].attack||0)+(defs[a].health||0)));
  const head = ids[0] ? defs[ids[0]].name.split(' ').slice(-1)[0] : 'Grove';
  return `${head} ${VS_DECK_STYLES[Math.floor((rnd||Math.random)()*VS_DECK_STYLES.length)]}`;
}
function randomOpponentAvatar(rnd){
  const r = rnd || Math.random; const chars = AVATAR_CHARACTERS.slice(0,3);
  return {character: chars[Math.floor(r()*chars.length)].id, color: AVATAR_COLORS[Math.floor(r()*AVATAR_COLORS.length)].id, title: AVATAR_TITLES[Math.floor(r()*3)].id};
}
function showVsScreen(left, right){
  return new Promise(resolve=>{
    const el = document.createElement('div');
    const raid = !!(left.allies && left.allies.length), bossy = raid || !!right.art;
    el.className = 'vs-screen vs2' + (raid ? ' is-raid' : '') + (bossy ? ' is-boss' : ''); el.setAttribute('role','dialog'); el.setAttribute('aria-label', `${left.name} versus ${right.name}`);
    const rowName = r=> r === 2 ? TX('ui.nv-vs-row-back') : r === 1 ? TX('ui.nv-vs-row-middle') : TX('ui.nv-vs-row-front');
    const sideBR = left.raidSide || null, br = n=> `⚔ ${Math.max(0, Math.round(Number(n) || 0)).toLocaleString()}`;
    const allyHTML = (a, i)=>{ const defs = getCardDefs(), ld = a.leaderId && defs[a.leaderId], av = randomOpponentAvatar(seededRng(hashStr('ally:' + (a.name || ''))));
      const top = [...new Set(a.deck || [])].filter(id=> defs[id]).sort((x, y)=> ((defs[y].attack||0) + (defs[y].health||0)) - ((defs[x].attack||0) + (defs[x].health||0))).slice(0, 3);
      const n = sideBR && sideBR.allies ? sideBR.allies[i] : a.level;
      return `<li class="vs2-sb-row"><span class="vs2-sb-av">${avatarHTML(av, 38)}</span><span class="vs2-sb-txt"><b>${escapeHtml(a.name)}</b><small class="vs-ally-row">${escapeHtml(rowName(a.row))}${top.length ? ' · ' + top.map(id=> defs[id].icon || '').join('') : ''}</small>${ld ? `<small>${escapeHtml(TX('ui.nv-vs-ally-leader', {name: ld.name}))}</small>` : ''}<small>${escapeHtml(TX('ui.nv-vs-ally-bramble', {name: (a.castle || {}).name || ''}))}</small></span><b class="vs2-sb-br">${br(n)}</b></li>`; };
    const sidePanel = ()=>{ if(!raid) return '';
      const mine = sideBR ? sideBR.mine : null, parts = [mine].concat(left.allies.map((a, i)=> sideBR && sideBR.allies ? sideBR.allies[i] : a.level)).map(v=> Math.max(0, Number(v) || 0));
      const total = sideBR ? sideBR.total : parts.reduce((t, v)=> t + v, 0), sum = parts.reduce((t, v)=> t + v, 0) || 1;
      return `<div class="vs2-sidebr" title="${escapeAttr(TX('ui.raid-br-side-tip'))}">
        <div class="vs2-sb-head">${escapeHtml(TX('ui.nv-vs-side'))}</div>
        <div class="vs2-sb-bar" aria-hidden="true">${parts.map((v, i)=> `<i class="${i ? 'is-ally' : 'is-you'}" style="flex:${Math.max(0.02, v / sum).toFixed(3)}"></i>`).join('')}</div>
        <ul class="vs2-sb-list">
          <li class="vs2-sb-row is-you"><span class="vs2-sb-av">${avatarHTML(left.avatar, 38)}</span><span class="vs2-sb-txt"><b>${escapeHtml(TX('ui.nv-vs-you'))}</b><small class="vs-ally-row">${escapeHtml(rowName(0))}</small></span><b class="vs2-sb-br">${br(mine)}</b></li>
          ${left.allies.map(allyHTML).join('')}
        </ul>
        <div class="vs2-sb-total"><span>${escapeHtml(TX('ui.nv-vs-side-total'))}</span><b>${br(total)}</b></div>
        <small class="vs2-sb-note">${escapeHtml(TX('ui.nv-vs-leaders-x2'))}</small>
      </div>`; };
    const pLook = p=> !p.art && p.avatar ? ' ' + ui16LookAttrs(p.avatar) : '';
    const card = (p, cls)=> `<div class="vs-side ${cls}"><div class="vs2-card${pLook(p) ? ' ui16-vs2' : ''}"${pLook(p)}>
        ${p.art ? `<span class="vs2-boss-frame"><img class="vs-boss-art" src="${escapeAttr(p.art)}" alt=""></span>` : `<span class="vs2-portrait">${avatarHTML(p.avatar, 110)}</span>`}
        <div class="vs2-id">${p.art ? `<div class="vs2-kicker">${escapeHtml(raid ? TX('ui.nv-vs-raid-boss') : TX('ui.nv-vs-boss'))}</div>` : ''}<div class="vs-name ui16-name">${p.avatar && !p.art ? ui16NameHTML(p.avatar, p.name) : escapeHtml(p.name)}</div>${p.avatar && p.avatar.title && !p.art ? `<div class="avatar-title-chip">${escapeHtml(avatarTitleLabel(p.avatar))}</div>`:''}<div class="vs-deck">🃏 ${escapeHtml(p.deck)}</div>${p.bramble ? `<div class="u3-bramble-line">${p.bramble.icon || '🏰'} ${escapeHtml(TX('ui.u3-bramble-vs', {name: p.bramble.name}))}</div>${raidBrambleAbsHTML(p.bramble.lines || [])}${p.bramble.shield ? `<div class="u3-bramble-line mx-raid-shield" title="${escapeAttr(p.bramble.shieldTip || '')}"><span aria-hidden="true">🔷</span> ${escapeHtml(p.bramble.shield)}</div>` : ''  }` : ''  }</div>
      </div>${cls === 'vs-left' ? sidePanel() : ''}</div>`;
    const waitMs = raid ? 9000 : 2800;
    el.innerHTML = `${card(left,'vs-left')}<div class="vs-mid"><span class="vs-word">VS</span></div>${card(right,'vs-right')}<button type="button" class="vs-start"><i class="vs-start-fill" style="animation-duration:${waitMs}ms" aria-hidden="true"></i><span class="vs-start-txt">⚔️ ${escapeHtml(TX('ui.nv-vs-start'))}</span></button>`;
    try{
      const m = matchState, defs = getCardDefs();
      const mine = left.level != null ? left.level : ui23MyBR();
      let theirs = right.level;
      if(theirs == null && m && m.players && m.players[2]){ const p2 = m.players[2], counts = {}; (p2.deck||[]).concat(p2.hand||[]).forEach(c=>{ const id = typeof c === 'string' ? c : c && c.defId; if(id) counts[id] = (counts[id]||0) + 1; }); theirs = deckLevelFrom(counts, id=> cardBaseLevel(CARD_DEFS_BASELINE[id] || defs[id]), []); }
      const chip = (n, cls, who, p)=> p.brLabel ? `<div class="vs-lvl ${cls}" title="${escapeAttr(p.brTip || '')}"><small>${escapeHtml(p.brLabel)}</small><b>⚔ ${typeof n === 'number' ? n.toLocaleString() : n}</b></div>`
        : `<div class="vs-lvl ${cls}" title="${who} battle rating"><small>${who} BR</small><b>⚔ ${n}</b></div>`;
      const myChip = raid && sideBR ? `<div class="vs-lvl is-mine vs2-you" title="${escapeAttr(TX('ui.nv-vs-you-tip'))}"><small>${escapeHtml(TX('ui.nv-vs-your-br'))}</small><b>${br(sideBR.mine)}</b><span class="vs-row-tag">${escapeHtml(rowName(0))} · ${escapeHtml(TX('ui.nv-vs-you'))}</span></div>` : chip(mine || '?', 'is-mine', 'Your', left);
      el.querySelector('.vs-left .vs2-id').insertAdjacentHTML('beforeend', myChip);
      if(theirs) el.querySelector('.vs-right .vs2-id').insertAdjacentHTML('beforeend', chip(theirs, deckLevelGapClass(theirs, mine), 'Their', right));
    }catch(e){}
    document.body.appendChild(el);
    const placeSeam = ()=>{ try{ const w = el.querySelector('.vs-word'); if(!w) return; const r = w.getBoundingClientRect(), b = el.getBoundingClientRect(); el.style.setProperty('--vs-split', Math.round(r.top - b.top + el.scrollTop + r.height / 2) + 'px'); }catch(e){} };
    placeSeam(); requestAnimationFrame(placeSeam);
    let done = false, timer = null;
    const finish = ()=>{ if(done) return; done = true; clearTimeout(timer); el.classList.add('vs-out'); setTimeout(()=>{ el.remove(); resolve(); }, 320); };
    el.addEventListener('click', finish);
    if(raid) el.addEventListener('scroll', ()=>{ if(done) return; clearTimeout(timer); timer = setTimeout(finish, waitMs); const f = el.querySelector('.vs-start-fill'); if(f){ f.style.animation = 'none'; void f.offsetWidth; f.style.animation = ''; } }, {passive:true});
    if(hasGsap()){
      gsap.from(el.querySelector('.vs-left'), {x:-260, opacity:0, duration:.5, ease:'power3.out'});
      gsap.from(el.querySelector('.vs-right'), {x:260, opacity:0, duration:.5, ease:'power3.out'});
      gsap.from(el.querySelector('.vs-word'), {scale:3, opacity:0, rotation:-12, duration:.45, delay:.35, ease:'back.out(2)'});
    }
    timer = setTimeout(finish, waitMs);
  });
}
function victoryParade(rowId, upOverride){
  if(!fxAtLeast('low') || reducedMotion()) return 0;
  const row = typeof rowId === 'string' ? document.getElementById(rowId) : rowId; if(!row) return 0;
  const cards = [...row.querySelectorAll(':scope .board-card')].filter(c=> c.querySelector('.card-tile') && !c.classList.contains('falling') && !c.classList.contains('burning') && !c.classList.contains('bleeding'))
    .sort((a, b)=> a.getBoundingClientRect().left - b.getBoundingClientRect().left);
  const n = cards.length;
  if(!n) return 0;
  cards.forEach((c, i)=>{
    const t = c.querySelector('.card-tile'); if(!t.animate) return;
    const h = c.getBoundingClientRect().height || 120;
    const lift = -(0.32 + Math.random()*0.18) * h;
    const away = (i - (n - 1)/2) * 6 + (Math.random()*10 - 5);
    const spin = (Math.random() < 0.5 ? -1 : 1) * (10 + Math.random()*14);
    const knock = (Math.random() < 0.5 ? -1 : 1) * (6 + Math.random()*8);
    const px = v=> v.toFixed(1) + 'px', dg = v=> v.toFixed(1) + 'deg';
    try{
      t.animate([
        {translate:'0px 0px', rotate:'0deg', scale:'1 1', offset:0},
        {translate:`0px ${px(h*0.04)}`, rotate:'0deg', scale:'1.06 .9', offset:0.08},
        {translate:`${px(away*0.6)} ${px(lift)}`, rotate:dg(spin), scale:'.96 1.06', offset:0.3},
        {translate:`${px(away + knock)} ${px(lift*0.7)}`, rotate:dg(-spin*0.6), scale:'1 1', offset:0.42},
        {translate:`${px(away*0.4)} 0px`, rotate:dg(spin*0.25), scale:'1.08 .88', offset:0.58},
        {translate:`${px(away*0.2)} ${px(lift*0.28)}`, rotate:dg(-spin*0.2), scale:'.98 1.03', offset:0.72},
        {translate:'0px 0px', rotate:'0deg', scale:'1.03 .96', offset:0.86},
        {translate:'0px 0px', rotate:'0deg', scale:'1 1', offset:1},
      ], {duration:1250, delay:250 + i*110, easing:'cubic-bezier(.25,.7,.35,1)', composite:'add'});
    }catch(e){}
    if(i === 0 || Math.random() < 0.5) setTimeout(()=>{ try{ SoundKit.woodKnock && SoundKit.woodKnock(); }catch(e){} }, 250 + i*110 + 720);
    if(i % 2 === 0 && typeof maybeEmote === 'function') setTimeout(()=>{ try{ maybeEmote(c.getAttribute('data-uid') || ('toss' + i), 'win', {force:true, el:c}); }catch(e){} }, 250 + i*110 + 1150);
  });
  return 250 + (n - 1)*110 + 1250;
}
function ui27FlashContext(m, kind){
  let ctx = 'day';
  try{
    const dk = typeof matchDarkLevel === 'function' ? matchDarkLevel(m) : null;
    let ph = null; try{ if(m && m.engine && m.engine.getPhase && (typeof dayNightOn !== 'function' || dayNightOn(m))) ph = m.engine.getPhase(); }catch(e){}
    let field = null; try{ const r = matchFieldRulesBase(m); field = r && r.field; }catch(e){}
    if(dk) ctx = dk === 'absolute' ? 'absolute' : dk === 'pitch' ? 'pitch' : 'dark';
    else if(field === 'heatwave') ctx = 'sun';
    else if(field === 'frozen') ctx = 'frost';
    else if(field === 'rain' || field === 'fog') ctx = 'grey';
    else if(field === 'moon' || ph === 'night') ctx = 'night';
    else if(ph === 'dusk' || ph === 'dawn') ctx = 'dusk';
  }catch(e){}
  try{ const de = document.documentElement; de.dataset.ui27Flash = ctx; de.dataset.ui27FlashRes = kind || ''; }catch(e){}
  return ctx;
}
async function showEndSign(m){
  const battlefield = document.querySelector('.battlefield'); if(!battlefield) return;
  const mySeat = m.mode==='liveRanked' ? m.liveMySeat : 1;
  const kind = m.winner===0 ? 'draw' : (m.mode==='pc' || m.watch ? 'victory' : (m.winner===mySeat ? 'victory' : 'defeat'));
  try{ ui27FlashContext(m, kind); }catch(e){}
  let text = m.mode==='pc' && m.winner!==0 ? `PLAYER ${m.winner} WINS!` : ({victory:'VICTORY!', defeat:'DEFEAT', draw:'DRAW'})[kind];
  if(m.watch && m.winner) text = TX('ui.multi2-wins', {name: m.watch.names[m.winner - 1]}).toUpperCase();
  if(m.endReason === 'raidTime') text = 'THE TIDE TURNS';
  ['A','B'].forEach(side=>{
    const hq = m.players[side==='A' ? 1 : 2].hq; if(!hq || hq.hp > 0) return;
    if(m._crumbling === side) return;
    const tile = hqTileEl(side); if(!tile) return;
    if(tile.classList.contains('castle-fallen')) return;
    if(!(window.FX && FX.C && FX.C.castleSink) || !fxAtLeast('med') || reducedMotion() || !hasGsap()){ noteCastleGone(side); return; }
    if(window.FX && FX.C && FX.C.castleSink){ try{ FX.C.castleSink(tile, {host: battlefield}).then(()=> noteCastleGone(side)); SoundKit.castleCollapse(); }catch(e){} return; }
    shakeEl(tile);
    const r = tile.getBoundingClientRect(), br = battlefield.getBoundingClientRect();
    for(let i = 0; i < 7; i++){
      const d = document.createElement('span'); d.className = 'castle-dust'; d.setAttribute('aria-hidden','true');
      d.style.left = (r.left - br.left + r.width*(0.1 + i*0.13)) + 'px'; d.style.top = (r.top - br.top + r.height*0.82) + 'px';
      d.style.animationDelay = (i*45) + 'ms'; battlefield.appendChild(d); setTimeout(()=> d.remove(), 1500);
    }
    setTimeout(()=> burnAwayVfx(tile, 1100), 180);
    try{ SoundKit.castleCollapse(); }catch(e){}
  });
  const el = document.createElement('div');
  el.className = 'fight-sign end-sign end-'+kind; el.textContent = text;
  if(kind === 'victory' && flairLairMatch(m)){
    el.classList.add('end-lair'); el.textContent = '';
    const t = document.createElement('span'); t.className = 'fl1-win-title'; t.textContent = TX('ui.fl1-win'); el.appendChild(t);
    const sb = document.createElement('small'); sb.className = 'end-sign-sub fl1-win-sub'; sb.textContent = TX(m.fightFirstClear ? 'ui.fl1-win-first' : 'ui.fl1-win-again'); el.appendChild(sb);
  }
  if(m.endReason === 'raidTime'){ el.classList.add('end-raid-time'); const sub = document.createElement('small'); sub.className = 'end-sign-sub'; sub.textContent = m.coop ? TX('ui.ar3-floor-time') : `The raid ends after ${m.raidRoundCap} turns.`; el.appendChild(sub); }
  battlefield.appendChild(el);
  try{ vfx7End(kind, battlefield, ['A', 'B'].filter(sd=> m.players[sd === 'A' ? 1 : 2].hq && m.players[sd === 'A' ? 1 : 2].hq.hp <= 0).map(hqTileEl)); }catch(e){}
  try{ if(kind==='victory') Songbook.sting('victory'); else if(kind==='defeat') Songbook.sting('defeat'); }catch(e){}
  let tossMs = 0;
  if(m.winner===1 || m.winner===2) try{ tossMs = victoryParade(m.winner===1 ? 'rowMine' : 'rowEnemy') || 0; }catch(e){}
  if(m.winner===1 || m.winner===2) try{ const lose = document.getElementById(m.winner===1 ? 'rowEnemy' : 'rowMine');
    const moved = m.movedUids || new Set(); let n = 0;
    [...(lose ? lose.querySelectorAll('.board-card[data-uid]') : [])].forEach(c=>{ const u = c.getAttribute('data-uid'); if(n >= 3) return;
      if(Math.random() < (moved.has(String(u)) ? .2 : .85)){ const i = n++; setTimeout(()=> maybeEmote(u, 'loss', {el:c, force:true}), 600 + i*260); } }); }catch(e){}
  if(kind==='victory' && hasGsap()){
    const r = battlefield.getBoundingClientRect();
    const frag = document.createDocumentFragment(), leaves = [];
    for(let i=0;i<28;i++){
      const p = document.createElement('span'); p.className = 'end-confetti';
      p.textContent = ['🍂','🍁','✨','⭐','🌰'][i%5];
      p.style.left = '50%'; p.style.top = '50%'; p.style.transform = 'translate(-50%, -50%) scale(.4)';
      frag.appendChild(p);
      const ang = Math.random()*Math.PI*2, dist = 120 + Math.random()*Math.min(r.width, 520)*0.5;
      leaves.push([p, Math.cos(ang)*dist, Math.sin(ang)*dist*0.6 - 40, Math.random()*360-180, 1+Math.random()*.6, 900 + Math.random()*500]);
    }
    battlefield.appendChild(frag);
    leaves.forEach(([p, dx, dy, rot, sc, ms])=>{
      if(!p.animate){ p.remove(); return; }
      const tf = (e, y)=> `translate(-50%, -50%) translate(${(dx*e).toFixed(1)}px, ${(dy*e + y).toFixed(1)}px) rotate(${(rot*e).toFixed(1)}deg) scale(${(.4 + (sc - .4)*e).toFixed(2)})`;
      const total = 950 + 700, e = 1 - Math.pow(1 - Math.min(1, 950 / ms), 2);
      const a = p.animate([
        {offset:0, transform: tf(0, 0), opacity:1, easing:'cubic-bezier(.33,1,.68,1)'},
        {offset: 950 / total, transform: tf(e, 0), opacity:1, easing:'cubic-bezier(.55,.085,.68,.53)'},
        {offset:1, transform: tf(1, 90), opacity:0}], {duration: total, fill:'forwards'});
      a.onfinish = ()=> p.remove();
    });
  }
  const mult = Math.min(2, m.speedMult || 1);
  await sleep(Math.max(Math.round((m.endReason === 'forfeit' ? 1300 : 1400)/mult), tossMs - 300));
  el.classList.add('fight-sign-out');
  await sleep(220); el.remove();
}
async function showNextTurnBanner(){
  const battlefield = document.querySelector('.battlefield');
  if(!battlefield) return;
  const el = document.createElement('div');
  el.className = 'next-turn-sign vr2-sign';
  { const b = document.createElement('b'); b.textContent = 'NEXT TURN'; el.appendChild(b); }
  battlefield.appendChild(el);
  const mult = (matchState && matchState.speedMult) || 1;
  const ms = Math.max(500, Math.round(900/mult));
  await Promise.race([sleep(ms), new Promise(res=>{ document.addEventListener('pointerdown', res, {capture:true, once:true}); setTimeout(()=> document.removeEventListener('pointerdown', res, true), ms + 50); })]);
  el.classList.add('next-turn-sign-out');
  setTimeout(()=> el.remove(), 220);
}
function vfxKindOf(ev){
  return ev.type==='statusFx' ? ('statusFx:'+ev.kind) : ev.type;
}
function groupForkLines(events){
  if(!Array.isArray(events)) return events;
  for(let i = 0; i < events.length; i++){ const e = events[i]; if(!e || e.forkSwing == null || !FORK_LINE_TYPES.has(e.type)) continue;
    let at = i + 1;
    for(let j = i + 1; j < Math.min(events.length, i + 60); j++){ const f = events[j]; if(!f) continue;
      if(f.type === 'forkSwing' || f.type === 'death') break;
      if(f.forkSwing === e.forkSwing && FORK_LINE_TYPES.has(f.type)){ if(j !== at){ events.splice(j, 1); events.splice(at, 0, f); } at++; } }
    i = at - 1; }
  return events;
}
function forkLaterLine(ev){ return !!(ev && ev.forkSwing != null && matchState && matchState._forkLunge === ev.forkSwing); }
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
function settleDeathsEarly(events){
  if(!Array.isArray(events)) return events;
  for(let d = 0; d < events.length; d++){
    const ev = events[d]; if(!ev || ev.type !== 'death' || ev.uid == null) continue;
    const u = String(ev.uid); let h = -1;
    for(let j = d - 1; j >= Math.max(0, d - 80); j--){ const e = events[j]; if(evNamesUid(e, u) || (e && (SETTLE_BLOW_TYPES.has(e.type) || e.type === 'death'))){ h = j; break; } }
    if(h >= 0 && h < d - 1){ events.splice(d, 1); events.splice(h + 1, 0, ev); }
  }
  return events;
}
function vis4AvalancheBeat(ev, base){
  if(!ev) return base;
  if(ev.type === 'avalanche'){ VIS4_AVA = {att: String(ev.attUid), hits: new Set((ev.hits||[]).map(String))}; return base; }
  if(!VIS4_AVA) return base;
  const same = String(ev.attUid) === VIS4_AVA.att && VIS4_AVA.hits.has(String(ev.targetUid));
  if(same && ((ev.type === 'statusFx' && ev.kind === 'avalancheWait') || ((ev.type === 'hit' || ev.type === 'evaded') && ev.ranged))) return Math.round(base * 0.3);
  if(ev.type !== 'death') VIS4_AVA = null;
  return base;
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
  else if(ev.type==='revenge') base = 620; else if(ev.type==='injury' && ev.deadly) base = 700;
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
function pushLog(ev){ if(typeof fxLib!=='undefined' && fxLib && fxLib.cap && matchState && matchState.fxLib) fxLib.cap.push(ev);   if(!matchState || ev.type==='triggerFired') return; if(ev && ev._round == null) ev._round = matchState.round || 0;   try{ tallyMatchStat(matchState, ev); }catch(e){}   matchState.log.push(ev); if(matchState.log.length>200) matchState.log.shift(); renderLogLine(ev); }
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
function computeMatchStats(m){
  if(m && m.statTally) return JSON.parse(JSON.stringify(m.statTally.totals));
  return computeMatchStatsFromLog(m && m.log).totals;
}
function computeMatchStatsFromLog(log){
  const totals = {A:{dealt:0, taken:0, biggestHit:0}, B:{dealt:0, taken:0, biggestHit:0}}, perUnitRound = {};
  (log||[]).forEach(ev=>{ if(ev && (ev.type==='hit' || ev.type==='hitHQ')) addMatchStatHit(totals, perUnitRound, ev); });
  return {totals, perUnitRound};
}
function addMatchStatHit(totals, perUnitRound, ev){
  {
    const side = ev.side, other = side==='A' ? 'B' : 'A';
    if(!totals[side]) return;
    const dmg = ev.dmg||0;
    totals[side].dealt += dmg;
    totals[other].taken += dmg;
    const who = ev.attUid != null ? ev.attUid : (ev.uid != null ? ev.uid : null);
    const k = who != null ? side + ':' + who + ':' + (ev._round != null ? ev._round : '?') : null;
    const tot = k ? (perUnitRound[k] = (perUnitRound[k] || 0) + dmg) : dmg;
    if(tot > totals[side].biggestHit) totals[side].biggestHit = tot;
  }
}
function eng24DefeatAdviceOk(){ try{ const sp = FEATURE_SPOTS.find(x=> x.key === 'deck'); return tabOpen('deck') || (loadTutorialDone() && spotAvailable(sp, loadConquestProgress())); }catch(e){ return true; } }
function hint1Wire(m){
  const box = document.querySelector('.winloss-card .hint1-body'); if(!box) return;
  box.addEventListener('click', e=>{ const b = e.target.closest('[data-h1]'), h = m.hint1; if(!b || !h) return; const act = b.dataset.h1;
    if(act === 'later'){ const s = hint1Load(); s.no = Date.now(); hint1Save(s); m.hint1 = null; box.closest('.loss-tip').remove(); return; }
    if(act === 'undo'){ h.undo(); h.undo = null; }
    else if(JSON.stringify(myDeckCounts) === h.was && !deckDraftActive()) h.undo = deckSwapApply({outs: h.out, in: h.card, n: 3});
    else return;
    box.innerHTML = hint1BodyHTML(h); const f = box.querySelector('[data-h1]'); if(f) f.focus({preventScroll: true});
  });
}
function lossTipHTML(m){
  if(m.hint1) return `<div class="loss-tip hint1"><div class="loss-tip-body"><div class="hint1-body">${hint1BodyHTML(m.hint1)}</div>${'<button type="button" class="btn small" id="wlReworkDeckBtn">' + TX('results.rework-my-deck') + '</button>'}</div></div>`;
  const enemy = m.players[2].hq, mine = m.players[1].hq;
  const enemyLeft = enemy.maxHp ? enemy.hp / enemy.maxHp : 1;
  let tip; const canDeck = eng24DefeatAdviceOk();
  if(!canDeck) tip = TX((m.round||0) <= 6 ? 'results.fh1-early' : enemyLeft < 0.25 ? 'results.fh1-close' : 'results.fh1-far');
  else if(enemyLeft > 0.7) tip = TX('results.your-cards-barely-reached-their-castle');
  else if((m.round||0) <= 6) tip = TX('results.fh1-early');
  else if(enemyLeft < 0.25) tip = TX('results.so-close-swap-your-two-or');
  else tip = TX('results.try-building-a-new-deck-around');
  return `<div class="loss-tip"><span class="loss-tip-ico" aria-hidden="true">💡</span><div class="loss-tip-body"><div>${tip}</div>${canDeck ? ('<button type="button" class="btn small" id="wlReworkDeckBtn">' + TX('results.rework-my-deck') + '</button>') : ''}</div></div>`;
}
function defeatQuoteHTML(m){
  const i = Math.abs(((currentMatchSeed||0) ^ ((m && m.round)||0) * 2654435761) >>> 0) % DEFEAT_QUOTES.length;
  const [q, who] = DEFEAT_QUOTES[i];
  return `<figure class="wl-quote"><blockquote>“${escapeHtml(_t(q))}”</blockquote><figcaption>— ${escapeHtml(who)}</figcaption></figure>`;
}
function rankLessonHTML(m){
  return '';
  if(!m || m.mode !== 'conquest' || !m.conquestRankEarned || m.adminTest) return '';
  if(m._rankLesson === undefined){
    m._rankLesson = null;
    const r = m.conquestRankEarned, L = /^F+$/.test(r) ? null : RANK_LESSONS[r];
    const flags = loadDialogueFlags();
    if(L && !flags['rankLesson:' + r]){
      m._rankLesson = r;
      const ladder = ['A','S','SS','SSS'], at = ladder.indexOf(r);
      (at >= 0 ? ladder.slice(0, at + 1) : [r]).forEach(x=> setDialogueFlag('rankLesson:' + x, true));
    }
  }
  const r = m._rankLesson; if(!r) return '';
  const L = RANK_LESSONS[r];
  return `<div class="wl-rank-lesson ${L.cheer ? 'is-cheer' : ''}" role="status"><div><b>${L.cheer ? '🎉 ' : ''}${escapeHtml(L.t)}</b><p>${escapeHtml(L.d)}</p></div></div>`;
}
function isBossResults(m){ return !!(m && m.winner === 1 && !m.raidFull && m.mode !== 'pc' && m.mode !== 'tutorial' && m.conquestNode && CRIMSON_RESULT_KINDS.has(m.conquestNode.kind) && !towerResultsFloor(m)); }
function isTowerResults(m){ return !!(m && m.winner === 1 && !m.towerReplay && !m.raidFull && m.mode === 'conquest' && towerResultsFloor(m) > 0); }
function gloryBadgesHTML(m){
  if(!m.conquestRankEarned || m.winner!==1) return '';
  const reward = m.conquestRewardEarned;
  return `<div class="wl-glory">
    <span class="an36-perch"><span class="rank-hex wl-rank rank-${m.conquestRankEarned}" title="${escapeAttr(rankExplain(m.conquestRankEarned, m))}" aria-label="${escapeAttr(TX('results.rank', {conquestRankEarned: m.conquestRankEarned}))}"><i aria-hidden="true"></i><b>${m.conquestRankEarned}</b></span><i class="an36 an36-star" aria-hidden="true"></i></span>
    ${reward && reward.isFirstClear ? `<span class="wl-firstclear" title="${escapeAttr(TX('results.first-time-clearing-this-fight-a'))}"><span>${TX('results.first-clear')}</span></span>` : ''}
  </div>`;
}
function rewardCastleDrops(m){ return ((m && m.conquestCastleDrops) || []).filter(x=> x && CHARACTER_DEFS[x.id]); }
function res3FanHTML(tiles, kind){
  const order = [], by = new Map();
  (tiles || []).forEach(t=>{ if(!by.has(t.key)){ by.set(t.key, []); order.push(t.key); } by.get(t.key).push(t); });
  const groups = order.map(k=>{ const g = by.get(k), n = g.length;
    if(n === 1) return `<div class="res3-g">${g[0].html}</div>`;
    const behind = Math.min(n - 1, 3), copy = g[0].copy || '';
    return `<div class="res3-g is-stack" style="--c:${behind}" role="group" aria-label="${escapeAttr(g[0].name + ' ×' + n)}">${Array.from({length: behind}, (_, i)=> `<div class="res3-copy" style="--k:${behind - i}" aria-hidden="true">${copy}</div>`).join('')}${g[0].html}<b class="res3-n" aria-hidden="true">×${n}</b></div>`; });
  return `<div class="rw-cards res3-fan res3-fan-${kind}" style="--g:${groups.length}">${groups.join('')}</div>`;
}
function rewardsPanelHTML(m){
  const secs = [];
  const reward = m.conquestRewardEarned;
  const wonIds = m.rewardCardIds || m.conquestCardsEarned || [];
  const eggCards = wonIds.filter(id=> isEggRewardCard(getCardDefs()[id]));
  const cards = wonIds.filter(id=> !eggCards.includes(id));
  const baseCopyIds = ((m.conquestBaseGrowth && m.conquestBaseGrowth.copies) || []).filter(id=> getCardDefs()[id]);
  const firstSeen = m._ui23Seen ? new Set(wonIds.filter(id=> !m._ui23Seen.has(id))) : new Set(m.discoveredThisMatch || []);
  const firstGot = new Set(m._ui23Owned ? wonIds.filter(id=> !m._ui23Owned.has(id)) : []);
  const castles = rewardCastleDrops(m);
  const pl2Mat = Object.entries(m.conquestMateriaEarned || {}).filter(([id])=> getCardDefs()[id]);
  const res3EggId = m.conquestEggDrop ? res3EggCardId(m.conquestEggDrop) : null, res3Baby = m.conquestBabyEarned ? res3BabyCardDef(m.conquestBabyEarned) : null;
  if(cards.length || castles.length || baseCopyIds.length || eggCards.length || pl2Mat.length || res3EggId || res3Baby){
    const defs = getCardDefs();
    const deckable = cards.filter(id=> rewardWorthDeckPrompt(id));
    const rr = m.conquestRankEarned && /^[A-Z]+$/.test(m.conquestRankEarned) ? m.conquestRankEarned : 'S', rankWon = new Set([m.conquestRareFind, m.conquestCardDrop].filter(Boolean));
    const ribbon = `<span class="pl2-rr" aria-label="${escapeAttr(TX('ui.pl2-rank-reward', {rank: rr}))}"><span class="rank-hex rank-${rr}" aria-hidden="true"><i></i><b>${rr}</b></span><span aria-hidden="true">${escapeHtml(TX('ui.pl2-reward'))}</span></span>`;
    const tiles = [];
    const add = (key, d, html)=> tiles.push({key, name: d ? d.name : key, html, copy: d ? cardTileHTML(d, {inPlay:true, size:'full'}) : ''});
    cards.slice().sort((x, y)=> (rankWon.has(y) ? 1 : 0) - (rankWon.has(x) ? 1 : 0)).forEach(id=>{ if(!defs[id]) return; const special = rankWon.has(id);
      add(id, defs[id], `<div class="rw-card is-unlock${firstSeen.has(id) || firstGot.has(id) ? ' is-first-seen' : ''}${special ? ' pl2-rank-reward' : ''}" data-tip="${escapeAttr(TX('results.now-in-your-collection', {v1: escapeAttr(defs[id].name)}))}">${cardTileHTML(defs[id], {inPlay:true, size:'full'})}<span class="rw-lock" aria-hidden="true"><i class="l">🔒</i></span>${ui23CardTagsHTML(firstSeen.has(id), firstGot.has(id), 'rw-new')}${special ? ribbon : ''}</div>`); });
    baseCopyIds.forEach(id=> add(id, defs[id], `<div class="rw-card is-unlock rw-base-copy" data-tip="${escapeAttr(TX('results.now-in-your-collection', {v1: escapeAttr(defs[id].name)}))}">${cardTileHTML(defs[id], {inPlay:true, size:'full'})}</div>`));
    castles.forEach(c=> add('castle:' + c.id, CHARACTER_DEFS[c.id], rewardCastleCardHTML(c)));
    eggCards.forEach(id=>{ const d = defs[id]; if(d) add(id, d, `<div class="rw-card pl2-won rw-egg-card res3-nest-card is-egg" data-tip="${escapeAttr(eggCardRewardNote())}">${cardTileHTML(d, {inPlay:true, size:'full'})}</div>`); });
    if(res3EggId){ const d = defs[res3EggId]; add('egg:' + m.conquestEggDrop, d, `<div class="rw-card pl2-won res3-nest-card is-egg" data-tip="${escapeAttr(eggNeedsNestNote() || TX('results.it-s-in-your-pack-place'))}">${cardTileHTML(d, {inPlay:true, size:'full'})}</div>`); }
    if(res3Baby){ const bi = babyRewardInfo(m.conquestBabyEarned); add('baby:' + bi.type, res3Baby, `<div class="rw-card pl2-won res3-nest-card is-baby" data-baby-type="${escapeAttr(bi.type)}" data-tip="${escapeAttr(escapeHtml(bi.icon) + ' ' + TX('results.fix3-rescued-baby', {type: bi.name.toLowerCase()}) + '. ' + TX('results.it-s-safe-in-your-nest', {v1: bi.name}))}">${cardTileHTML(res3Baby, {inPlay:true, size:'full'})}</div>`); }
    pl2Mat.forEach(([id, n])=> tiles.push({key: id, name: defs[id].name, copy: '', html: `<div class="rw-card pl2-won rw-materia-card">${matTileHTML(defs[id], {n: Math.max(1, n|0)})}</div>`}));
    secs.push(`<div class="rw-sec rw-unlocks"><div class="rw-head">${TX('results.cards-won')}</div>${res3FanHTML(tiles, 'won')}
      ${tabOpen('deck') && deckable.length ? `<button type="button" class="btn small rw-to-deck" id="wlToDeckBtn" title="${escapeAttr(TX('results.open-your-deck-to-swap-in', {plural_them: deckable.length===1?'it':'them'}))}">${TX('results.put-in-my-deck', {plural_them: deckable.length===1?'it':'them'})}</button>` : ''}</div>`);
  }
  const seen = (m.discoveredThisMatch||[]).filter((id, i, a)=> a.indexOf(id)===i && !wonIds.includes(id));
  const openRows = [], newMaps = [];
  if(m.mode==='tutorial' && m.winner===1){
    const t2 = (m.tutorialStage||1) >= 2;
    openRows.push(`<span class="rw-act">${t2 ? TX('results.conquest-map') : TX('results.tutorial-part-2')}</span>`);
  } else (m.unlockedActivities||[]).forEach(a=>{ if(a.mapId){ newMaps.push(a.mapId); return; } openRows.push(`<span class="rw-act" tabindex="0" data-tip="${escapeAttr(a.tip)}">${a.icon} ${escapeHtml(a.label)}</span>`); });
  const mapBanners = newMaps.map(id=> res3MapBannerHTML(id, (m.unlockedFights||[]).filter(f=> f.mapId === id).length)).join('');
  const fightsShown = (m.unlockedFights||[]).filter(f=> !newMaps.includes(f.mapId));
  const fightRow = fightsShown.length && m.mode!=='tutorial' ? fightsShown.map(f=>{ const n = f.node; const e = n.kind === 'tutorial' ? 0 : fightEnergyCost(f.mapId, n);
      return `<span class="rw-node kind-${n.kind}" tabindex="0" data-tip="${escapeAttr(TX('results.hp', {name: n.name, v2: kindLabelOf(n, f.mapId), hqHp: skirmishCastle(n).total, v4: e?` · ${e}⚡`:'', v5: n.flavor?'. '+n.flavor:''}))}"><span>${n.icon}</span></span>`; }).join('') : '';
  if(seen.length){
    const defs = getCardDefs(), tiles = seen.filter(id=> defs[id]).map(id=> ({key:id, name:defs[id].name, copy:'', html:`<div class="rw-card is-seen" data-tip="${escapeAttr(TX('results.now-in-your-codex', {v1: escapeAttr(defs[id].name)}))}">${cardTileHTML(defs[id], {inPlay:true, size:'compact'  })}<span class="rw-new" aria-hidden="true">${TX('results.new')}</span></div>`}));
    if(tiles.length) secs.push(`<div class="rw-sec rw-seen-cards"><div class="rw-head">${TX('results.new-cards-seen')}</div>${res3FanHTML(tiles, 'seen')}</div>`);
  }
  if(openRows.length || fightRow || mapBanners){
    secs.push(`<div class="rw-sec rw-seen"><div class="rw-head">${TX('results.unlocked')}</div>${mapBanners}${openRows.length || fightRow ? `<div class="rw-row rw-open-row">${openRows.join('')}${fightRow}</div>` : ''}</div>`);
  }
  const packRefs = [];
  if(m.conquestFactionPack) packRefs.push({kind:'faction', id:m.conquestFactionPack});
  if(m.conquestPackEarned && FACTION_PACKS[m.conquestPackEarned]) packRefs.push({kind:'faction', id:m.conquestPackEarned});
  if(m.conquestFreePack) packRefs.push({kind:'free', id:m.conquestFreePack});
  (m.conquestEndPacks || []).forEach(r=> packRefs.push(r));
  const packInfos = packRefs.map(rewardPackInfo).filter(Boolean);
  const heldInfo = m.conquestPackHeld ? rewardPackInfo({kind:'free', id:m.conquestPackHeld}) : null;
  const packGroups = []; packInfos.forEach(pi=>{ const g = packGroups.find(x=> x.pi.id === pi.id && x.pi.name === pi.name); if(g) g.n++; else packGroups.push({pi, n: 1}); });
  const packRow = (packInfos.length || heldInfo) ? `<div class="rw-pack-row">${packGroups.map(({pi, n})=> `<div class="rw-pack-art${n > 1 ? ' ui23-pack-stack' : ''}" style="--n:${Math.min(3, n - 1)}" data-n="${Math.min(3, n - 1)}" data-tip="${escapeAttr(TX('ui.ui23-pack-tip', {name: pi.name.replace(/^Free /, '')}))}">${rewardPackBoosterHTML(pi)}<b>${escapeHtml(pi.name.replace(/^Free /, '') + (n > 1 ? ` (${n})` : ''))}</b></div>`).join('')}${heldInfo ? `<div class="rw-pack-art is-held" data-tip="${escapeAttr(TX('results.packs-open-once-the-armoury-camp'))}">${TX('results.opens-with-the-armoury', {v1: rewardPackBoosterHTML(heldInfo), name: escapeHtml(heldInfo.name)})}</div>` : ''}</div>` : '';
  const cur = [];
  if(reward && reward.gold>0) cur.push(['gold', reward.gold]);
  if(reward && reward.dust>0) cur.push(['dust', reward.dust]);
  if(m.conquestGemsEarned) cur.push(['gems', m.conquestGemsEarned]);
  if(m.conquestMetalEarned) cur.push(['metal', m.conquestMetalEarned]);
  if(m.conquestBlossomsEarned) cur.push(['blossoms', m.conquestBlossomsEarned]);
  if(m.conquestFoodEarned) cur.push(['food', m.conquestFoodEarned]);
  const bg = m.conquestBaseGrowth, bgDust = (bg && bg.dust) || 0;
  if(bgDust && !cur.some(c=> c[0]==='dust')) cur.push(['dust', 0]);
  for(let i = cur.length - 1; i >= 0; i--) if(!(+cur[i][1] > 0) && !(cur[i][0] === 'dust' && bgDust)) cur.splice(i, 1);
  const acts = [];
  if(m.loot1 && m.loot1.paid && m.loot1.gold > 0) acts.push(`<span class="rw-act rw-loot1" role="img" aria-label="${escapeAttr(TX('results.loot1-tip') + ': ' + _t(CURRENCY_META.gold.label) + ' +' + m.loot1.gold)}" data-tip="${escapeAttr(TX('results.loot1-tip'))}"><span aria-hidden="true">🧲 ${CURRENCY_META.gold.glyph} +${m.loot1.gold}</span></span>`);
  if(m.conquestClanToken && CLAN_TOKENS[m.conquestClanToken.id]) acts.push(clanTokenChipHTML(m.conquestClanToken));
  if(m.conquestKibbleEarned) acts.push(`<span class="rw-act rw-kibble" data-tip="${escapeAttr(TX('results.res3-kibble-tip'))  }">${TX('results.kibble-2', {conquestKibbleEarned: m.conquestKibbleEarned})}</span>`);
  if(m.conquestKitItem && ITEM_DEFS[m.conquestKitItem.id]){ const kd = ITEM_DEFS[m.conquestKitItem.id];
    acts.push(`<span class="rw-act rw-kit rw-icon-only" role="img" aria-label="${escapeAttr(kd.name)}" data-tip="${escapeAttr(kd.name + ': ' + kd.desc)}"><span class="rw-kit-bag" aria-hidden="true"></span>${kd.icon}</span>`); }
  (m.conquestItemTokens || []).forEach(t=>{ const T = REWARD_TOKENS[t]; if(!T) return;
    { const nm = t === 'energyCapsule' ? TX('results.eb-capsule', {n: ENERGY_CAPSULE_AMOUNT}) : _t(T.label);
      acts.push(`<span class="rw-act rw-kit rw-token rw-icon-only" role="img" aria-label="${escapeAttr(nm)}" data-tip="${escapeAttr(nm + ': ' + (t === 'energyCapsule' ? TX('results.eb-capsule-tip', {n: ENERGY_CAPSULE_AMOUNT}) : TX('results.eb-ticket-tip')))}">${T.icon}</span>`); } });
  if(m.conquestBossKitItem && ITEM_DEFS[m.conquestBossKitItem.id]){ const kd = ITEM_DEFS[m.conquestBossKitItem.id];
    acts.push(`<span class="rw-act rw-kit rw-icon-only" role="img" aria-label="${escapeAttr(kd.name)}" data-tip="${escapeAttr(kd.name + ': ' + kd.desc)  }"><span class="rw-kit-bag" aria-hidden="true"></span>${kd.icon}</span>`); }
  if(m.conquestEggDrop && !res3EggId){ const ek = EGG_KINDS[m.conquestEggDrop] || {}, noNest = eggNeedsNestNote();
    acts.push(`<span class="rw-act rw-egg" data-tip="${escapeAttr(noNest || TX('results.it-s-in-your-pack-place'))}">${ek.icon || '🥚'} ${escapeHtml(TX('ui.rw4-got-egg'))}</span>`); }
  if(m.dungeonOutcome && m.dungeonOutcome.won) acts.push(`<span class="rw-act rw-dkey" data-tip="${escapeAttr(dungeonKeyRuleText())}">${escapeHtml(TX('ui.dungeon-keys-left', {n: dungeonTicketsLeft()}))}</span>`);
  const itemsHTML = `${bgDust ? `<span class="rw-dust-cards" data-tip="${escapeAttr(TX('results.your-base-cards-had-nothing-left'))}">${(bg.dustSlots && bg.dustSlots.length ? bg.dustSlots : [{id:null, dust:bgDust}]).map(s=>{ const d = s.id && getCardDefs()[s.id]; return `<span class="rw-dust-card" data-dust="${s.dust}">${d ? cardTileHTML(d, {inPlay:true}) : '<span class="rw-dust-back bw-back bk-unit" aria-hidden="true"></span>'}</span>`; }).join('')}</span>` : ''}${''  }${m.conquestScaleEarned ? `<span class="hud-pill rank-bonus-pill rw-scale" data-tip="${escapeAttr(m.conquestScaleEarned.line)}">${TX('results.dragon-scale', {index: m.conquestScaleEarned.index, total: m.conquestScaleEarned.total})}</span>` : ''}${m.conquestMateriaEarned ? Object.entries(m.conquestMateriaEarned).filter(([id])=> !getCardDefs()[id]  ).map(([id, n])=>{ const md = getCardDefs()[id] || {}; return `<span class="hud-pill rw-materia" data-tip="${escapeAttr(TX('results.materia-for-the-blacksmith-forge'))}">${md.icon||'💠'} ${n} ${escapeHtml(md.name||id)}</span>`; }).join('') : ''}${m.conquestBaseGrowth ? (()=>{ const g = m.conquestBaseGrowth, defs = getCardDefs(); return g.levels.map(x=> `<span class="hud-pill rw-base-grow" data-tip="${escapeAttr(TX('results.a-base-card-in-your-deck'))}">${TX('results.lv', {v1: escapeHtml((defs[x.id]||{}).name||x.id), to: x.to})}</span>`).join('')  ; })() : ''}`;
  const eggNote = eggCards.length ? eggCardRewardNote() : m.conquestEggDrop ? eggNeedsNestNote() : '';
  if(packRow) secs.push(`<div class="rw-sec rw-packs">${packRow}</div>`);
  if(cur.length || acts.length || itemsHTML){
    secs.push(`<div class="rw-sec rw-cheer rw-rewards"><div class="rw-head">${TX('results.rewards')}</div>${cur.length ? `<div class="rw-row rw-cur-row">${cur.map(([k,n])=>{ const meta = CURRENCY_META[k]||{}; return `<span class="hud-pill cur-pill rw-cur" data-cur="${escapeAttr(k)}" data-tip="${k === 'blossoms' ? escapeAttr(TX(m.conquestBlossomsLoss ? 'results.econ1-blossoms-loss' : 'results.econ1-blossoms-win'))   : escapeAttr(meta.label||k)}${reward&&k!=='metal'&&k!=='blossoms'?(reward.isFirstClear?(' ' + TX('results.first-clear-bonus')):(' ' + TX('results.repeat-clear-payout'))):''}">${meta.glyph||''} ${k==='dust' && bgDust ? `<span class="reward-count" data-target="${n}" data-bonus="${bgDust}">+${n}</span>` : rewardCountSpan(n)}<span class="cur-label">${escapeHtml(k === 'blossoms' ? TX('ui.econ1-blossoms') : (meta.label||k))}</span></span>`; }).join('')}</div>` : ''}${itemsHTML || acts.length ? `<div class="rw-row rw-item-row">${itemsHTML}${acts.join('')}</div>` : ''}${eggNote ? `<p class="panel-sub rw-egg-note">${escapeHtml(eggNote)}</p>` : ''}</div>`);
  }
  if(!secs.length) return '';
  const isCardSec = x=> x.startsWith('<div class="rw-sec rw-unlocks"') || x.startsWith('<div class="rw-sec rw-seen-cards"') || x.startsWith('<div class="rw-sec rw-packs"');
  { const g = collGainHTML(m._ui23Owned ? [...firstGot].filter(id=> !eggCards.includes(id)) : cards.filter(id=> (myCardCopies[id] || []).length === 1)); if(g) secs.splice(1, 0, `<div class="rw-sec rw-packs" data-coll>${g}</div>`); }
  const cardSecs = secs.filter(isCardSec), rest = secs.filter(x=> !isCardSec(x));
  if(cardSecs.length && rest.length){
    return `<div class="rw-panel winloss-conquest-rewards has-split"><div class="rw-half rw-half-cards res3-col">${cardSecs.join('')}</div><div class="rw-half rw-half-side">${rest.join('')}</div></div>`;
  }
  return `<div class="rw-panel winloss-conquest-rewards">${secs.join('')}</div>`;
}
function nextBattleButtonHTML(m){
  if(m.openedMap && m.winner === 1) return `<button class="btn primary big" id="wlNextMapBtn">${TX('results.next', {name: escapeHtml(CONQUEST_MAPS.find(x=> x.id === m.openedMap).name)}).replace(/\s*⚔️/, '')}</button>`;
  const nb = m.nextBattle; if(!nb || m.winner!==1) return '';
  const e = fightEnergyCost(nb.mapId, nb.node);
  if(m.mode==='tutorial') return '';
  if(isDailyDungeonMap(CONQUEST_MAPS.find(x=> x.id === nb.mapId)) && dungeonTicketsLeft() <= 0) return `<button class="btn primary big is-nokeys" id="wlNextBattleBtn" data-energy-cost="${e||0}" data-no-keys="1" aria-disabled="true" title="${escapeAttr(dungeonNoKeysText())}">${TX('results.next', {name: escapeHtml(nb.node.name)})}</button>`;
  return `<button class="btn primary big" id="wlNextBattleBtn" data-energy-cost="${e||0}" ${currentEnergy() < (e||0) ? 'aria-disabled="true"' : ''} title="${escapeAttr(nb.node.name + (currentEnergy() < (e||0) ? ` ${TX('results.needs-you-have', {e, currentEnergy: currentEnergy()})}` : ''))}">${TX('results.next', {name: escapeHtml(nb.node.name)})}</button>`;
}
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
function liveResultHTML(m){
  if(m.mode!=='liveRanked' || m.duel) return '';
  const note = m.liveResultNote === 'waiting' ? 'results.secdb1-waiting' : m.liveResultNote === 'disputed' ? 'results.secdb1-disputed' : null;
  return `<div class="winloss-conquest-rewards live-result">${m.liveRankAfter ? `
      <span class="hud-pill" role="status">${escapeHtml(TX('ui.rank2-live'))}</span>
      ${m.liveOpponentName ? `<span class="hud-pill" title="${escapeAttr(TX('results.who-you-played'))}">${TX('results.vs-2', {liveOpponentName: escapeAttr(m.liveOpponentName)})}</span>` : ''}` : note ? `
      <span class="hud-pill" role="status">${TX(note)}</span>` : `
      <span class="hud-pill" role="status">${escapeHtml(TX('ui.rank2-live'))}</span>`}
    </div>`;
}
function matchStatsHTML(m){
  const totals = computeMatchStats(m);
  const rows = [
    {label:TX('results.total-damage-dealt'), key:'dealt', higherIsBetter:true},
    {label:TX('results.total-damage-taken'), key:'taken', higherIsBetter:false},
    {label:TX('results.biggest-hit'), key:'biggestHit', higherIsBetter:true},
  ];
  const cellCls = (r)=>{
    const a = totals.A[r.key], b = totals.B[r.key];
    if(a===b) return {A:'', B:''};
    const aWins = r.higherIsBetter ? a>b : a<b;
    return {A: aWins?'wls-best':'', B: aWins?'':'wls-best'};
  };
  const reward = m.conquestRewardEarned;
  const rewardsHTML = m.conquestRankEarned ? `<div class="winloss-conquest-rewards">
      <span class="conquest-rank-badge rank-${m.conquestRankEarned}" title="${escapeAttr(rankExplain(m.conquestRankEarned, m))}">${TX('results.rank', {conquestRankEarned: m.conquestRankEarned})}</span>
      ${reward && reward.isFirstClear ? `<span class="conquest-firstclear-badge" title="${escapeAttr(TX('results.first-time-clearing-this-node-a'))}">${TX('results.first-clear-2')}</span>` : ''}
      ${reward && reward.gold>0 ? `<span class="hud-pill forge-cur-gold" title="${reward.isFirstClear?TX('results.first-clear-bonus-2'):TX('results.repeat-clear-payout-2')}">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(reward.gold)})}</span>` : ''}
      ${reward && reward.dust>0 ? `<span class="hud-pill forge-cur-dust" title="${reward.isFirstClear?TX('results.first-clear-bonus-2'):TX('results.repeat-clear-payout-2')}">${TX('results.dust', {v1: rewardCountSpan(reward.dust)})}</span>` : ''}
      ${''  }
      ${m.conquestMetalEarned ? `<span class="hud-pill forge-cur-metal" title="${escapeAttr(TX('results.defeating-a-named-conquest-leader-boss'))}">${TX('results.metal', {v1: rewardCountSpan(m.conquestMetalEarned)})}</span>` : ''}
      ${m.conquestFoodEarned ? `<span class="hud-pill" title="${escapeAttr(TX('results.food-tokens-buy-sunfeather-packs-in'))}">${TX('results.food', {conquestFoodEarned: m.conquestFoodEarned})}</span>` : ''}
      ${m.conquestPackEarned && FACTION_PACKS[m.conquestPackEarned] ? `<span class="hud-pill rank-bonus-pill" title="${escapeAttr(TX('results.opened-its-cards-are-already-in'))}">${FACTION_PACKS[m.conquestPackEarned].icon} ${escapeHtml(FACTION_PACKS[m.conquestPackEarned].name)}${m.conquestSubCollected ? (' ' + TX('results.new-subfaction')) : ''}</span>` : ''}
      ${(m.conquestCardsEarned||[]).map(id=>{ const cd = getCardDefs()[id]; return cd ? `<span class="hud-pill" title="${escapeAttr(TX('results.new-card-unlocked'))}">🃏 ${escapeHtml(cd.name)}</span>` : ''; }).join('')}
    </div>` : '';
  const raidReward = m.raidRewardEarned;
  const raidHTML = (m.mode==='raidOnline' && m.raidRankAfter) ? `<div class="winloss-conquest-rewards">
      <span class="conquest-rank-badge" title="${escapeAttr(TX('results.your-ranked-tier-after-this-fight'))}">${m.raidRankAfter.label}</span>
      <span class="hud-pill ${m.raidRatingDelta>=0?'raid-rating-up':'raid-rating-down'}" title="${escapeAttr(TX('results.rating-change-from-this-fight'))}">${TX('results.rating', {v1: m.raidRatingDelta>=0?'▲':'▼', raidRatingDelta: Math.abs(m.raidRatingDelta)})}</span>
      ${raidReward && raidReward.gold>0 ? `<span class="hud-pill forge-cur-gold" title="${escapeAttr(TX('results.raid-win-payout'))}">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(raidReward.gold)})}</span>` : ''}
      ${raidReward && raidReward.dust>0 ? `<span class="hud-pill forge-cur-dust" title="${escapeAttr(TX('results.raid-win-payout'))}">${TX('results.dust', {v1: rewardCountSpan(raidReward.dust)})}</span>` : ''}
      ${raidReward && raidReward.metal>0 ? `<span class="hud-pill forge-cur-metal" title="${escapeAttr(TX('results.raid-win-payout'))}">${TX('results.metal', {v1: rewardCountSpan(raidReward.metal)})}</span>` : ''}
    </div>` : '';
  const pReward = m.pvpRewardEarned;
  const pvpHTML = (m.mode==='pvp' && pReward) ? `<div class="winloss-conquest-rewards">
      <div class="rank2-res">${rankOutHTML(m.rankOut)}</div>
      <span class="hud-pill forge-cur-gold">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(pReward.gold)})}</span>
      ${pReward.laurels ? `<span class="hud-pill cur-laurels" title="${escapeAttr(TX('results.laurels-earned-only-in-arena-fights'))}">${TX('results.laurels', {v1: rewardCountSpan(pReward.laurels)})}</span>` : ''}
      ${pReward.dust ? `<span class="hud-pill forge-cur-dust">${TX('results.dust', {v1: rewardCountSpan(pReward.dust)})}</span>` : ''}
      <span class="hud-pill ticket-pill">${TX('results.tickets-left', {pvpTicketsLeft: pvpTicketsLeft(), PVP_TICKETS_PER_DAY})}</span>
    </div>` : '';
  const aReward = m.asyncRewardEarned;
  const asyncHTML = (m.mode==='async' && m.asyncRunAfter) ? `<div class="winloss-conquest-rewards">
      ${m.asyncRunComplete ? `<span class="conquest-rank-badge">${m.asyncRunAfter.wins>=Ghosts.ASYNC.MAX_WINS ? TX('results.perfect-run') : TX('results.run-over')} · ${m.asyncRunAfter.wins}W–${m.asyncRunAfter.losses}L</span>` : `<span class="conquest-rank-badge" title="${escapeAttr(TX('results.this-async-arena-run'))}">${TX('results.run-w-l', {wins: m.asyncRunAfter.wins, losses: m.asyncRunAfter.losses})}</span>`}
      ${aReward && aReward.gold>0 ? `<span class="hud-pill forge-cur-gold">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(aReward.gold)})}</span>` : ''}
      ${aReward && aReward.dust>0 ? `<span class="hud-pill forge-cur-dust">${TX('results.dust', {v1: rewardCountSpan(aReward.dust)})}</span>` : ''}
      ${aReward && aReward.metal>0 ? `<span class="hud-pill forge-cur-metal">${TX('results.metal', {v1: rewardCountSpan(aReward.metal)})}</span>` : ''}
    </div>` : '';
  const orReward = m.raidRewardEarned;
  const raidOfflineHTML = (m.mode==='raidOffline' && m.raidDamageDealt!=null) ? `<div class="winloss-conquest-rewards raid-results">
      ${raidRankEmblemHTML(m.raidRank, m.raidOverwhelmed, 'lg')  }<span class="conquest-rank-badge raid-dmg-pill">${m.raidAdminTest ? TX('results.nv-raid-admin-damage', {n: raidNum(m.raidDamageDealt), name: escapeHtml(m.raidBoss.name)}) : m.raidOverwhelmed ? TX('results.nv-raid-overwhelm', {n: raidNum(m.raidDamageDealt), name: escapeHtml(m.raidBoss.name)}) : TX('results.nv-raid-damage', {n: raidNum(m.raidDamageDealt), name: escapeHtml(m.raidBoss.name)})}</span>${m.raidTotalAfter != null ? raidTotalRankBadgeHTML(m.raidTotalAfter, {none: true}) : ''  }
      ${adminModeEnabled ? raidDamageCalcHTML(m) : ''  }${m.raidAdminTest ? `<span class="hud-pill nv-admin-test">${escapeHtml(TX('results.nv-admin-win'))}</span>` : ''}
      <span class="hud-pill" title="${escapeAttr(TX('results.shared-raid-hp-left-this-week'))}">${TX('results.hp-left', {raidRemainingAfter: raidNum(m.raidRemainingAfter), v2: m.raidRemainingAfter<=0?' — defeated!':''})  }</span>
      ${m.raidInk ? `<span class="hud-pill" title="${escapeAttr(TX('results.raid-materia-everyone-who-joins-brings'))}">${TX('results.abyssal-ink', {raidInk: m.raidInk}).replace('🦑', matIconHTML('abyssal-ink', {size: 'sm', tap: false}))}</span>` : ''}${m.raidEggDrop ? `<span class="hud-pill rank-bonus-pill" title="${escapeAttr(TX('results.an-egg-found-after-the-raid'))}">${TX('results.an-egg-2', {v1: (EGG_KINDS[m.raidEggDrop]||{}).icon || '🥚'})}</span>` : ''}${''  }${m.raidBelow ? `<span class="hud-pill" title="${escapeAttr(TX('results.nv-full-reward-tip', {min: m.raidMinDamage}))}">${escapeHtml(TX('results.nv-full-reward-from', {min: m.raidMinDamage, dealt: m.raidBrambleDealt != null ? m.raidBrambleDealt : 0}))}</span>` : ''}
      ${orReward && orReward.gold>0 ? `<span class="hud-pill forge-cur-gold">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(orReward.gold)})}</span>` : ''}
      ${orReward && orReward.dust>0 ? `<span class="hud-pill forge-cur-dust">${TX('results.dust', {v1: rewardCountSpan(orReward.dust)})}</span>` : ''}
      ${m.raidCardDrop && getCardDefs()[m.raidCardDrop] ? `<div class="rw3-drop" title="${escapeAttr((m.winner === 1 ? TX('results.a-card-dropped-for-winning-the') : TX('results.rw2-raid-card-survived'))  )}"><div class="rw-head">${TX('results.cards-won')}</div>${raidRewardCardHTML(m.raidCardDrop, raidDropFrom(m, m.raidCardDrop))}</div>` : ''  }
    </div>` : '';
  const gReward = m.gauntletRewardEarned;
  const gauntletHTML = (m.mode==='gauntlet' && m.gauntletStreakAfter!=null) ? `<div class="winloss-conquest-rewards">
      ${m.gauntletRunComplete ? `<span class="conquest-rank-badge" title="${escapeAttr(TX('results.you-won-in-a-row', {GAUNTLET_GOAL}))}">${TX('results.run-complete')}</span>` : `<span class="conquest-rank-badge" title="${escapeAttr(TX('results.current-gauntlet-win-streak'))}">${TX('results.streak', {gauntletStreakAfter: m.gauntletStreakAfter, GAUNTLET_GOAL})}</span>`}
      <span class="hud-pill" title="${escapeAttr(TX('results.best-gauntlet-streak-so-far'))}">${TX('results.best', {gauntletBestAfter: m.gauntletBestAfter})}</span>
      ${gReward && gReward.gold>0 ? `<span class="hud-pill forge-cur-gold" title="${escapeAttr(TX('results.gauntlet-win-payout'))}">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(gReward.gold)})}</span>` : ''}
      ${gReward && gReward.dust>0 ? `<span class="hud-pill forge-cur-dust" title="${escapeAttr(TX('results.gauntlet-win-payout'))}">${TX('results.dust', {v1: rewardCountSpan(gReward.dust)})}</span>` : ''}
      ${gReward && gReward.metal>0 ? `<span class="hud-pill forge-cur-metal" title="${escapeAttr(TX('results.run-complete-bonus'))}">${TX('results.metal', {v1: rewardCountSpan(gReward.metal)})}</span>` : ''}
    </div>` : '';
  const liveHTML = liveResultHTML(m);
  const dReward = m.dungeonRewardEarned;
  const dungeonHTML = (m.mode==='dungeon') ? `<div class="winloss-conquest-rewards">
      ${m.dungeonRunComplete ? `<span class="conquest-rank-badge" title="${escapeAttr(TX('results.you-cleared-all-dungeon-fights', {DUNGEON_STAGE_COUNT}))}">${TX('results.dungeon-cleared')}</span>`
        : m.dungeonRunFailed ? `<span class="conquest-rank-badge" title="${escapeAttr(TX('results.the-run-ends-here'))}">${TX('results.run-failed-stage', {dungeonStageReached: m.dungeonStageReached, DUNGEON_STAGE_COUNT})}</span>`
        : `<span class="conquest-rank-badge" title="${escapeAttr(TX('results.on-to-the-next-dungeon-fight'))}">${TX('results.stage-next', {dungeonStageAfter: m.dungeonStageAfter, DUNGEON_STAGE_COUNT})}</span>`}
      ${!m.dungeonRunFailed && !m.dungeonRunComplete ? `<span class="hud-pill" title="${escapeAttr(TX('results.cards-remaining-in-this-run-s'))}">${TX('results.cards-left', {dungeonDeckLeft: m.dungeonDeckLeft})}</span>` : ''}
      ${dReward && dReward.gold>0 ? `<span class="hud-pill forge-cur-gold" title="${escapeAttr(TX('results.full-clear-payout'))}">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(dReward.gold)})}</span>` : ''}
      ${dReward && dReward.dust>0 ? `<span class="hud-pill forge-cur-dust" title="${escapeAttr(TX('results.full-clear-payout'))}">${TX('results.dust', {v1: rewardCountSpan(dReward.dust)})}</span>` : ''}
      ${dReward && dReward.metal>0 ? `<span class="hud-pill forge-cur-metal" title="${escapeAttr(TX('results.full-clear-payout'))}">${TX('results.metal', {v1: rewardCountSpan(dReward.metal)})}</span>` : ''}
    </div>` : '';
  return `<div class="winloss-stats">
    ${(m.mode==='conquest' || m.mode==='tutorial') ? rewardsPanelHTML(m) : rewardsHTML}${raidHTML}${raidOfflineHTML}${pvpHTML}${asyncHTML}${gauntletHTML}${liveHTML}${dungeonHTML}${newAchievementsChipHTML(m)}
    <div class="wls-compact" aria-label="${escapeAttr(TX('results.fight-stats'))}">
      <span role="button" tabindex="0" title="${escapeAttr(m.mode==='raidOffline' ? TX('results.nv-dealt-side-tip', {dealt: totals.B.dealt}) : TX('results.damage-you-dealt-enemy', {dealt: totals.B.dealt}))}">${TX('results.dealt', {dealt: totals.A.dealt})}</span>${m.mode==='raidOffline' && m.raidBrambleDealt != null ? `<span role="button" tabindex="0" title="${escapeAttr(TX('results.nv-bramble-dealt-tip'))}">${TX('results.nv-bramble-dealt', {n: m.raidBrambleDealt})}</span>` : ''  }
      <span role="button" tabindex="0" title="${escapeAttr(TX('results.damage-you-took-enemy-took', {taken: totals.B.taken}))}">${TX('results.taken', {taken: totals.A.taken})}</span>
      <span role="button" tabindex="0" title="${escapeAttr(TX('results.your-biggest-single-hit-enemy', {biggestHit: totals.B.biggestHit}))}">${TX('results.best-hit', {biggestHit: totals.A.biggestHit})}</span>
    </div>${m.hint1 ? '' : uxgLegendHTML()  }
  </div>`;
}
function uxgSeen(k, max){ try{ const o = JSON.parse(localStorage.getItem(UXG_KEY) || '{}'); return (o[k] || 0) >= (max || 1); }catch(e){ return false; } }
function uxgBump(k){ try{ const o = JSON.parse(localStorage.getItem(UXG_KEY) || '{}'); o[k] = (o[k] || 0) + 1; localStorage.setItem(UXG_KEY, JSON.stringify(o)); }catch(e){} }
function uxgLegendHTML(){ if(uxgSeen('legend', 3)) return ''; uxgBump('legend'); return `<p class="uxg-legend">${escapeHtml(TX('ui.uxg-stats-legend'))}</p>`; }
function wireWinLossRewardAnim(){
  const rewardsEl = document.querySelector('.winloss-conquest-rewards');
  if(!rewardsEl) return;
  const pieces = Array.from(rewardsEl.children);
  if(!pieces.length) return;
  if(pieces[0].animate) pieces.forEach((el, i)=> el.animate([{opacity:0, transform:'translateY(10px) scale(.5)'}, {opacity:1, transform:'none'}], {duration:500, delay:500 + i*130, easing:'cubic-bezier(.34,2.1,.64,1)', fill:'backwards'}));
  const counts = [];
  pieces.forEach((el, i)=> el.querySelectorAll('.reward-count').forEach((countEl, j)=>{ const t = parseInt(countEl.getAttribute('data-target'), 10); if(t){ countEl.textContent = '+0'; counts.push({countEl, target:t, order: counts.length}); } }));
  const startCounts = ()=> counts.forEach(({countEl, target, order})=>{
    const counter = {n:0}; let last = 0;
    gsap.to(counter, {n:target, duration: Math.min(2.2, 1 + Math.log10(target + 1) * 0.45), delay: .35 + order*.18, ease:'power2.out',
      onUpdate: ()=>{ const v = Math.round(counter.n); if(v !== last){ last = v; countEl.textContent = '+'+v; if(v % Math.max(1, Math.ceil(target/12)) === 0){ try{ SoundKit.waitTickTone && SoundKit.waitTickTone(); }catch(e){} } } },
      onComplete: ()=>{ countEl.textContent = '+'+target; countEl.classList.remove('is-counting'); countEl.classList.add('is-counted'); }});
    countEl.classList.add('is-counting');
  });
  { let waited = 0; const wait = ()=>{ if(document.querySelector('.rr-stage') && waited < 5000  ){ waited += 120; setTimeout(wait, 120); } else { startCounts(); setTimeout(baseDustBurst, 2400 + counts.length*180); } }; setTimeout(wait, 500); }
  rewardsCheer();
  try{ rewardCardsReveal(); }catch(e){}
}
function baseDustBurst(){
  const countEl = document.querySelector('.winloss-conquest-rewards .reward-count[data-bonus]'); if(!countEl || countEl.dataset.bursted) return;
  countEl.dataset.bursted = '1';
  const base = parseInt(countEl.getAttribute('data-target'), 10) || 0, cards = [...document.querySelectorAll('.winloss-conquest-rewards .rw-dust-card')];
  let total = base; const pill = countEl.closest('.rw-cur') || countEl;
  const rich = hasGsap() && fxAtLeast('low') && !reducedMotion();
  const add = n=>{ total += n; countEl.textContent = '+' + total; countEl.classList.add('is-counted'); if(rich){ gsap.fromTo(pill, {scale:1.14}, {scale:1, duration:.35, ease:'back.out(3)'}); } try{ SoundKit.waitTickTone && SoundKit.waitTickTone(); }catch(e){} };
  if(!rich || !cards.length){ cards.forEach(c=> c.classList.add('is-dusted')); add(parseInt(countEl.dataset.bonus, 10) || 0); return; }
  cards.forEach((card, i)=> setTimeout(()=>{
    card.classList.add('is-dusted'); try{ SoundKit.gold && SoundKit.gold(); }catch(e){}
    const a = card.getBoundingClientRect(), b = pill.getBoundingClientRect(), share = parseInt(card.dataset.dust, 10) || 0, N = 12;
    let landed = 0;
    for(let k = 0; k < N; k++){
      const p = document.createElement('span'); p.className = 'rw-dust-mote'; p.textContent = k % 3 ? '✦' : '✨'; p.setAttribute('aria-hidden', 'true'); document.body.appendChild(p);
      const sx = a.left + a.width*(0.2 + Math.random()*0.6), sy = a.top + a.height*(0.2 + Math.random()*0.6), ex = b.left + 18 + Math.random()*10, ey = b.top + b.height/2;
      gsap.set(p, {x:sx, y:sy, opacity:0, scale:.6});
      gsap.timeline({delay:k*0.03, onComplete:()=>{ p.remove(); if(++landed === N) add(share); }})
        .to(p, {opacity:1, scale:1.2, x:sx + (Math.random()*40 - 20), y:sy - 12 - Math.random()*22, duration:.22, ease:'power2.out'})
        .to(p, {x:ex, y:ey, scale:.5, duration:.45, ease:'power2.in'})
        .to(p, {opacity:0, duration:.08});
    }
  }, i*420));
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
    gsap.set(card.querySelector('.card-tile, .mat-tile'), {filter:'grayscale(.8) brightness(.7)'});
    const tl = gsap.timeline({delay:at}); tl.timeScale(1/pace);
    tl.add(()=>{ splash(card, 'Card unlocked!', 'is-unlock'); try{ SoundKit.newCard(); }catch(e){} });
    if(lock) tl.to(lock, {rotation:-14, duration:.06, repeat:5, yoyo:true, ease:'sine.inOut'}, .1)
      .add(()=>{ lock.classList.add('broken'); try{ SoundKit.lockBreak && SoundKit.lockBreak(); }catch(e){} lockShards(lock); }, .5);
    tl.to(card.querySelector('.card-tile, .mat-tile'), {filter:'grayscale(0) brightness(1.35)', duration:.25, ease:'power2.out'}, .5)
      .to(card.querySelector('.card-tile, .mat-tile'), {filter:'grayscale(0) brightness(1)', duration:.4, ease:'power1.out', clearProps:'filter'}, .75)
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
function loot1Eligible(m){ if(!m || m.mode !== 'conquest' || !m.conquestNode || m.adminTest || m.towerReplay || m.rewardDuplicate || m.coop || m.raidFull) return false; const n = chest1NodeOf(m); return !(n && n.kind === 'tutorial'); }
function sk3Snap(c){ const o = {}; if(c) ['silenced', 'stymied', 'exhaust', 'petrifyLeft', 'grounded', 'stench', 'curse'  ].forEach(k=>{ if(c[k] > 0) o[k] = c[k]; }); return o; }
function sk3StatusBadges(c, badges){
  if(c.curse > 0) badges.push(`<span class="abadge zn-curse" style="color:#6d28d9" title="${escapeAttr(TX('ui.zones2-curse') + ' ' + c.curse + ': ' + TX('ui.zones2-curse-tip', {n: c.curse}))}">${zoneSignHTML('curse')}${c.curse}</span>`);
  if(c.silenced > 0) badges.push(`<span class="abadge sk3-silenced" title="${escapeAttr(TX('ui.sk3-tip-silenced', {n: c.silenced}))}">🚫${c.silenced}</span>`);
  if(c.stymied > 0) badges.push(`<span class="abadge sk3-stymied" title="${escapeAttr(TX('ui.sk3-tip-stymied', {n: c.stymied}))}">⏸️${c.stymied}</span>`);
  if(c.exhaust > 0) badges.push(`<span class="abadge sk3-exhaust" title="${escapeAttr(TX('ui.sk3-tip-exhaust', {n: c.exhaust}))}">😫${c.exhaust}</span>`);
  if(c.petrifyLeft > 0) badges.push(`<span class="abadge sk3-petrify" title="${escapeAttr(TX('ui.sk3-tip-petrified', {n: c.petrifyLeft}))}">🪨${c.petrifyLeft}</span>`);
  if(c.grounded > 0) badges.push(`<span class="abadge sk3-grounded" title="${escapeAttr(TX('ui.sk3-tip-grounded', {n: c.grounded}))}">🧲${c.grounded}</span>`);
  if(c.stench > 0) badges.push(`<span class="abadge sk3-stench" style="color:#4d7c0f;text-decoration:underline wavy #65a30d" title="${escapeAttr(TX('ui.sk3-tip-stench', {n: Math.min(3, c.stench)}))}">🦨${c.stench}</span>`);
}
function sk3LogText(ev, nm){
  if(!ev || ev.type !== 'statusFx') return null; const t = ()=> nm(ev.targetDefId), n = ev.amount;
  switch(ev.kind){
    case 'duplicate': return {cls:'', text:TX('ui.log3-duplicate', {att: nm(ev.attDefId), name: t()})};
    case 'corpsefeed': return {cls:'gold', text:TX('ui.log3-corpsefeed', {name: t(), n})};
    case 'silence': return {cls:'', text:TX('ui.log3-silence', {name: t(), n})};
    case 'stymie': return {cls:'', text:TX('ui.log3-stymie', {name: t(), n})};
    case 'exhaust': return {cls:'', text:TX('ui.log3-exhaust', {name: t(), n})};
    case 'exhaustSpent': return {cls:'', text:TX('ui.log3-exhaust-spent', {name: t()})};
    case 'petrify': return {cls:'', text:TX('ui.log3-petrify', {name: t(), n})};
    case 'vulnerable': return {cls:'', text:TX('ui.log3-vulnerable', {name: t(), n})};
    case 'barrage': return {cls:'', text:TX('ui.log3-barrage', {name: nm(ev.attDefId)})};
    case 'smokeScreen': return {cls:'', text: ev.ink ? TX('ui.echo1-log-ink', {name: t()}) : TX('ui.log3-smoke', {name: t()})};
    case 'magnet': return {cls:'', text:TX('ui.log3-magnet', {name: t()})};
    case 'stench': return {cls:'', text:TX('ui.log3-stench', {name: t(), n: ev.total || n})};
    case 'stenchWash': return {cls:'', text:TX('ui.log3-stench-wash', {name: t(), n})};
    case 'graveCall': return {cls:'gold', text:TX('ui.log3-grave-call', {name: t(), n})};
  }
  return null;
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
function tut12LogMask(r){
  if(!r || typeof r.text !== 'string' || !r.text) return r;
  const names = new Set(); try{ (typeof SKILL_DEFS !== 'undefined' ? SKILL_DEFS : []).concat(typeof PASSIVE_DEFS !== 'undefined' ? PASSIVE_DEFS : []).forEach(sd=>{ if(sd && typeof sd.label === 'string' && sd.label.length > 2 && !TUT12_SHOWN.has(sd.key)) names.add(sd.label); }); }catch(e){}
  if(!names.size) return r;
  const esc = x=> x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), re = new RegExp('(^|[^\\p{L}])(' + [...names].sort((a, b)=> b.length - a.length).map(esc).join('|') + ')(?![\\p{L}])', 'gu');
  const t = r.text.replace(re, '$1?'); return t === r.text ? r : Object.assign({}, r, {text: t}); }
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
    case 'penance': if(ev.lupus) return {cls:'poison', text:TX(ev.side === 'A' ? 'ui.lupus-debt-you' : 'ui.lupus-debt-foe', {n: ev.dmg})}; return {cls:'poison', text:`⛧ Penance for ${nm(ev.defId)}: ${ev.side==='A' ? 'your' : 'the enemy'} bramble pays ${ev.dmg != null ? ev.dmg : ev.amount}.`};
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
function logChipify(row, text, ev){
  try{
    const defs = getCardDefs(), ids = [...new Set(LOG_CHIP_KEYS.map(k=> ev && ev[k]).filter(id=> typeof id === 'string' && defs[id] && defs[id].name))];
    if(!ids.length) return;
    const hits = [];
    ids.sort((a, b)=> defs[b].name.length - defs[a].name.length).forEach(id=>{ const nm = defs[id].name, ic = defs[id].icon ? defs[id].icon + ' ' : '';
      for(let i = text.indexOf(nm); i >= 0; i = text.indexOf(nm, i + nm.length)){ const pre = ic && text.slice(Math.max(0, i - ic.length), i) === ic ? ic : '', s = i - pre.length;
        if(!hits.some(h=> s < h[1] && i + nm.length > h[0])) hits.push([s, i + nm.length, id, pre]); } });
    if(!hits.length) return;
    hits.sort((a, b)=> a[0] - b[0]); row.textContent = ''; let at = 0;
    hits.forEach(([a, b, id, pre])=>{ if(a > at) row.appendChild(document.createTextNode(text.slice(at, a))); const c = cardChipEl(defs[id], {extraClass:'is-inline'});
      if(c && pre){ const h = document.createElement('span'); h.className = 'cc-pre'; h.textContent = pre; c.insertBefore(h, c.querySelector('.cc-nm')); }
      row.appendChild(c || document.createTextNode(text.slice(a, b))); at = b; });
    if(at < text.length) row.appendChild(document.createTextNode(text.slice(at)));
  }catch(e){ row.textContent = text; }
}
function elTintLog(row){
  if(kwLang() !== 'en') return;
  const reg = keywordRegistry(), names = reg.logNames || (reg.logNames = reg.list.filter(x=> x.key.startsWith('el:')));
  const re = reg.logRe || (reg.logRe = new RegExp(['\\b(?:' + Object.keys(LOG_EL_WORDS).join('|') + ')\\b'].concat(names.map(x=> x.nb ? x.src : `\\b(?:${x.src})\\b`)).join('|'), 'gi'));
  [...row.childNodes].forEach(n=>{ if(n.nodeType !== 3) return; const t = n.textContent, out = []; let at = 0;
    for(const m of t.matchAll(re)){ const el = LOG_EL_WORDS[m[0].toLowerCase()] || (names.find(x=> new RegExp('^(?:' + x.src.replace(/\(\?=.*$/, '') + ')$', 'i').test(m[0])) || {}).el; if(!el) continue;
      const b = document.createElement('b'); b.className = 'kw el el-' + el; b.textContent = m[0]; out.push(t.slice(at, m.index), b); at = m.index + m[0].length; }
    if(out.length) n.replaceWith(...out, t.slice(at)); });
}
function logIsHeadline(ev){ return !!ev && (LOG_PLAY_TYPES.has(ev.type) || (LOG_ATTACK_TYPES.has(ev.type) && !ev.ranged && !ev.source)); }
function renderLogLine(ev){
  const log = document.getElementById('battleLog'); if(!log) return;
  if(ev.type==='waitTick') return;
  if(ev.type==='tkDivider'){ const d = document.createElement('div'); d.className = 'log-row tk-log-divider'; d.textContent = ev.text; log.appendChild(d); fix3PinLogSoon(log); return; }
  const lt = logText(ev); if(!lt || !lt.text) return;
  if(lt.fieldKey){ if(ui32LastFieldKey === lt.fieldKey) return; ui32LastFieldKey = lt.fieldKey; } else ui32LastFieldKey = null;
  const {cls,text} = lt;
  const row = document.createElement('div');
  row.className = 'log-row '+cls+(logIsHeadline(ev) ? ' log-head' : ' log-sub');
  row.textContent = text;
  logChipify(row, text, ev);
  elTintLog(row);
  log.appendChild(row);
  fix3PinLogSoon(log);
}
function fix3PinLogSoon(log){
  fix3LogPinEl = log; if(fix3LogPinRaf) return;
  const run = ()=>{ fix3LogPinRaf = 0; const lg = fix3LogPinEl; fix3LogPinEl = null; if(!lg || !lg.isConnected) return; battleLogSync(lg); pinBattleLog(lg); };
  fix3LogPinRaf = (typeof requestAnimationFrame === 'function' && !(typeof document !== 'undefined' && document.hidden)) ? requestAnimationFrame(run) : setTimeout(run, 0);
}
function battleLogSync(log){
  if(!log || !log.clientHeight) return;
  if(battleLogPinned && log._setTop != null && log.scrollTop < log._setTop - 2 && !battleLogAtBottom(log)) battleLogPinned = false;
  else if(!battleLogPinned && battleLogAtBottom(log)) battleLogPinned = true;
  if(!battleLogPinned && log._setTop != null) battleLogScrollTop = log.scrollTop;
}
function animMs(){
  const mult = (matchState && matchState.speedMult) || 1;
  const sd = (ms, floor)=> Math.max(floor||40, Math.round(ms/mult));
  const k2 = typeof ANIM2_NOW !== 'undefined' && ANIM2_NOW ? ANIM2_K : {windup: 1, strike: 1};
  return { windup: sd(390*k2.windup, 50*k2.windup), strike: sd(570*k2.strike, 70*k2.strike), projectile: sd(690,70), impactPad: sd(180,30), death: sd(Math.round((sharpBoard() ? 320 : 480) * (typeof fxStyle === 'function' && fxStyle() === 'minimal' ? 0.6 : 1)),120) };
}
function layoutSpeedFor(mult){
  const T = LAYOUT_SPEEDS, g = Math.max(T[0][0], Math.min(T[T.length - 1][0], Number(mult) || 1)), i = T.findIndex(([s])=> s >= g);
  const [s1, k1] = T[i], [s0, k0] = T[Math.max(0, i - 1)];
  return s1 === s0 ? k1 : k0 + (k1 - k0) * (g - s0) / (s1 - s0);
}
function layoutSec(sec){ return sec / layoutSpeedFor(matchState && matchState.speedMult); }
function playGoTo(){ return ((matchState && matchState.speedMult) || 1) >= PLAY_GOTO_SPEED; }
function settleRestPose(el, n){
  if(!el || !el.isConnected || !hasGsap()) return;
  const parts = [el, el.querySelector('.card-tile')].filter(Boolean);
  if(el.matches('.falling, .burning, .bleeding, .dying, .is-scattering')) return;
  if(parts.some(x=> gsap.isTweening(x)) || el.style.position || el.matches('.is-entering, .is-attacking, .landing-impact, .ready-pulse')){ if((n || 0) < 15) setTimeout(()=> settleRestPose(el, (n || 0) + 1), 120); return; }
  parts.forEach(x=>{ if(x.style.transform || x.style.scale || x.style.translate || x.style.rotate) gsap.set(x, {clearProps:'transform,translate,rotate,scale'}); });
}
function pushNeighborCards(el, opts){
  opts = opts || {};
  if(!hasGsap() || !el) return;
  const row = el.closest('.board-row'); if(!row) return;
  const cards = [...row.querySelectorAll('.board-card[data-uid]')];
  const idx = cards.indexOf(el);
  const mult = (matchState && matchState.speedMult) || 1;
  const dist = opts.distance || 8;
  const dur = Math.max(.06, (opts.durationMs||220)/mult/1000);
  const shove = (target, dir)=>{
    const shoveUid = target.getAttribute && target.getAttribute('data-uid');
    if(shoveUid && flippingEls.has(shoveUid)) return;
    gsap.killTweensOf(target, 'x');
    if(shoveUid) shovedUids.add(shoveUid);
    gsap.timeline({
      onComplete: ()=>{ if(shoveUid) shovedUids.delete(shoveUid); settleRestPose(target);   },
    })
      .to(target, {x: dir*dist, duration:dur*0.42, ease:'power2.out'})
      .to(target, {x:0, duration:dur*0.7, ease:'back.out(2.4)', clearProps:'x'});
  };
  if(idx>0) shove(cards[idx-1], -1);
  if(idx>=0 && idx<cards.length-1) shove(cards[idx+1], 1);
}
function playLandingImpact(uid){
  try{ window.snapGuardWake && window.snapGuardWake(); }catch(e){}
  const el = boardCardEl(uid); if(!el) return;
  const rcL = matchState && matchState.replayCards && matchState.replayCards[uid] || currentCardByUid(uid) || currentCardByUid(+uid)  , hpL = rcL ? Math.max(rcL.hp || 0, rcL.maxHp || 0) : 0, w = vrWeight(hpL);
  el.style.setProperty('--lx', [1.06, 1.12, 1.18, 1.25][w]); el.style.setProperty('--ly', [.93, .84, .76, .68][w]);
  el.classList.add('landing-impact');
  setTimeout(()=>{ el.classList.remove('landing-impact'); settleRestPose(el);   }, 300);
  pushNeighborCards(el, {distance: [4, 7, 12, 18][w], durationMs:220});
  waterRippleAt(el);
  if(w > 1 && !cd1Calm()) hitStop(w > 2 ? 90 : 45);
  if(hpL > 20) battlefieldShake(shakeStrengthForArrival(hpL));
  try{ vfx7Land(el, hpL, vrLook('land', el, {w, ground: vrGround()})); }catch(e){}
  try{ p3Landed(el); }catch(e){}
}
function armOnFrames(fn){ try{ requestAnimationFrame(()=> requestAnimationFrame(()=>{ try{ fn(); }catch(e){} })); }catch(e){ try{ fn(); }catch(_){} } }
function vrWeight(hp){ return hp > 20 ? 3 : hp > 14 ? 2 : hp > 5 ? 1 : 0; }
function vrGround(){ try{ const k = ShaderM.MAP_KIND[matchState.conquestNode.mapId]; return k === 5 ? 'snow' : k === 1 || k === 6 ? 'water' : 'dust'; }catch(e){ return 'dust'; } }
function playHandSummonGlow(uid){
  const el = boardCardEl(uid); if(!el || el.querySelector(':scope > .fxv-film')) return;
  const ring = document.createElement('div');
  ring.className = 'fx-burst summon-glow-ring';
  el.appendChild(ring);
  setTimeout(()=> ring.remove(), 520);
  ['-16%','116%'].forEach((left, i)=>{
    const spark = document.createElement('div');
    spark.className = 'fx-burst summon-spark';
    spark.textContent = '✨';
    spark.style.left = left;
    spark.style.animationDelay = (i*40)+'ms';
    el.appendChild(spark);
    setTimeout(()=> spark.remove(), 560);
  });
}
function hqHitTier(dmg){ const d = Number(dmg)||0; return d < 5 ? 1 : d < 10 ? 2 : d < 20 ? 3 : 4; }
function pl2BrambleTile(el){ return el && (el.classList.contains('card-tile') ? el : (el.querySelector('.card-tile') || el)); }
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
function pl2BrambleHitFx(el, tier, blocks){
  const tile = pl2BrambleTile(el); if(!tile || reducedMotion()) return;
  if(typeof fxAtLeast !== 'function' || fxAtLeast('low')){
    const f = document.createElement('span'); f.className = 'pl2-hq-flash'; f.setAttribute('aria-hidden', 'true'); tile.appendChild(f);
    const a = f.animate ? f.animate([{opacity: .85}, {opacity: 0}], {duration: 220 + 40 * (tier || 1), easing: 'ease-out', fill: 'forwards'}) : null;
    if(a) a.onfinish = ()=> f.remove(); else setTimeout(()=> f.remove(), 300);
  }
  if(!blocks) pl2BrambleChips(tile, {n: 2 + 2 * Math.min(4, tier || 1), dir: 'out'});
}
function uip1Bones(d){ return !!d && (d.subtype === 'undead' || (d.species || []).includes('Undead')); }
function uip1Riser(defId){ try{ const d = getCardDefs()[defId]; return !!d && (uip1Bones(d) || /worm|grub|maggot|mole|larva|burrow|meerkat|skeleton|revenant|ghoul|lich\b/i.test(String(d.animal || '') + ' ' + defId)); }catch(e){ return false; } }
function fx9GuardUp(c){ return !!c && !(c.wait > 0) && !c.stunned && !(c.frozen > 0) && !(c.asleep > 0) && !(c.playingDead != null && c.playingDead !== false) && !c.petrified && !(c.bound > 0) && !c.chained && !c.hibernating && c.diveAloft == null; }
function fx9GuardMem(c, up){ const m = typeof matchState !== 'undefined' ? matchState : null; if(!m || !c || c.uid == null) return up;
  const mem = m._fx9Guard || (m._fx9Guard = new Map()), k = String(c.uid), was = mem.has(k) ? mem.get(k) : up; mem.set(k, up); return was; }
function fx9GuardCls(c){ const up = fx9GuardUp(c), was = fx9GuardMem(c, up), anim = was !== up && fxLevel() !== 'none';
  return (up ? '' : 'guard-down') + (anim ? (up ? ' gp-rise' : ' gp-fall') : ''); }
function ui53Plate(t){ if(!t.classList.contains('card-tile')) return; const b = t.closest('.board-card.has-guard'); if(!b) return;
  for(const gp of b.children) if(gp.classList.contains('guard-plates')){ const v = t.style.transform || ''; if(gp.style.transform !== v) gp.style.transform = v; return; } }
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
function animateAttacker(attUid, isMine, opts){
  opts = opts || {};
  if(attUid==null) return;
  const el = boardCardEl(attUid);
  if(!el) return;
  const {windup, strike, impactPad} = animMs();
  const tile = el.querySelector('.card-tile') || el;
  if(hasGsap()){
    const dir = isMine ? 1 : -1;
    gsap.killTweensOf(tile, 'y,x,rotation,scale,scaleX,scaleY');
    try{ const sx = +gsap.getProperty(tile, 'scaleX'), sy = +gsap.getProperty(tile, 'scaleY'); if(Math.abs(sx - sy) > 0.001) gsap.set(tile, {scaleX:(sx + sy)/2, scaleY:(sx + sy)/2}); }catch(e){}
    attackingUids.add(String(attUid));
    el.classList.add('is-attacking');
    if(opts.sweep){
      const wagDir = opts.leanX>=0 ? 1 : -1;
      gsap.killTweensOf(tile);
      gsap.timeline({onComplete:()=> { attackingUids.delete(String(attUid)); el.classList.remove('is-attacking'); }})
        .to(tile, {y:dir*5, x:wagDir*8, rotation:wagDir*-6, scale:.97, duration:0.07, ease:'power2.in'})
        .to(tile, {y:dir*-12, x:wagDir*-16, rotation:wagDir*9, scale:1.06, duration:0.1, ease:'power3.out'})
        .to(tile, {y:0, x:0, rotation:0, scale:1, duration:0.12, ease:'power2.out', clearProps:'transform'});
    } else {
      const leanX = opts.leanX || 0;
      const rot = opts.toCastle ? Math.max(-10, Math.min(10, leanX*0.18)) : 0;
      const tl = gsap.timeline({onComplete:()=> { attackingUids.delete(String(attUid)); el.classList.remove('is-attacking'); }});
      if(opts.scared){ try{ floatText(el, '😨', 'debuff'); }catch(e){} tl.to(tile, {keyframes:[{x:-4, rotation:-3},{x:4, rotation:3},{x:-3, rotation:-2},{x:3, rotation:2},{x:0, rotation:0}], duration:Math.max(.25, windup/1000), ease:'none'}); }
      if(el.classList.contains('is-flying') && !opts.scared){ try{ if(window.SkillFX && SkillFX.flyDescend) SkillFX.flyDescend(el, {dir, leanX, windup, strike}); }catch(e){} }
      if(opts.short){
        if(reducedMotion()){ tl.kill(); attackingUids.delete(String(attUid)); el.classList.remove('is-attacking'); return; }
        const sl = Math.max(-10, Math.min(10, leanX));
        tl.to(tile, {y:dir*4, x:sl*0.2, scale:.97, duration:(windup*0.4)/1000, ease:'power2.in'})
          .to(tile, {y:dir*-8, x:sl*0.7, scale:1.03, duration:(strike*0.3)/1000, ease:'back.out(2.5)'})
          .to(tile, {y:0, x:0, rotation:0, scale:1, duration:(strike*0.3)/1000, ease:'power2.out', clearProps:'transform'});
        return;
      }
      tl
        .to(tile, {y:dir*11, x:leanX*-0.25, rotation:rot*-0.3, scale:.94, duration:windup/1000, ease:'power3.out'})
        .to(tile, {y:dir*-(opts.reach || 20), x:leanX, rotation:rot, scale:opts.toCastle?1.1:1.06, duration:(impactPad*.92)/1000, ease:'power3.in'})
        .to(tile, {y:0, x:0, rotation:0, scale:1, duration:Math.max(.08, (strike - impactPad*.92)/1000), ease:'power2.inOut', clearProps:'transform'});
    }
  } else {
    const windupCls = isMine ? 'windup-mine' : 'windup-enemy';
    const strikeCls = isMine ? 'strike-mine' : 'strike-enemy';
    tile.classList.remove('windup-mine','windup-enemy','strike-mine','strike-enemy');
    tile.classList.add(windupCls);
    el.classList.add('is-attacking');
    setTimeout(()=>{
      tile.classList.remove(windupCls);
      tile.classList.add(strikeCls);
      setTimeout(()=> { tile.classList.remove(strikeCls); el.classList.remove('is-attacking'); }, strike);
    }, windup);
  }
}
function bnHost(){
  const bf = document.getElementById('battlefieldEl'); if(!bf) return null;
  let h = bf.querySelector(':scope > .bn-host');
  if(!h){ h = document.createElement('div'); h.className = 'bn-host'; h.id = 'battleNoticeHost'; h.setAttribute('role', 'status'); h.setAttribute('aria-live', 'polite'); bf.appendChild(h); }
  if(BN.cur && BN.cur.el.parentNode !== h) h.appendChild(BN.cur.el);
  return h;
}
function bnNext(){
  clearTimeout(BN.t); BN.cur = null;
  const n = BN.q.shift(); if(!n) return;
  const h = bnHost(); if(!h) return;
  const el = document.createElement('div'); el.className = 'bn-pill bn-' + (n.kind || 'info'); el.innerHTML = n.html;
  h.textContent = ''; h.appendChild(el); BN.cur = {el, key: n.key};
  const k = Math.max(0.5, (typeof matchState !== 'undefined' && matchState && matchState.speedMult) || 1), ms = Math.max(800, Math.round((n.ms || 1400) / Math.sqrt(k)));
  BN.t = setTimeout(()=>{ el.classList.add('bn-out'); BN.t = setTimeout(()=>{ el.remove(); bnNext(); }, 200); }, ms);
}
function battleNotice(html, opts){
  opts = opts || {}; const m = typeof matchState !== 'undefined' ? matchState : null;
  if(!m || m.over || !document.getElementById('battlefieldEl')){ if(opts.text) showToast(opts.text, opts.kind); return false; }
  const key = opts.key || opts.kind || 'info';
  BN.q = BN.q.filter(x=> x.key !== key);
  const n = {html, key, kind: opts.kind, ms: opts.ms};
  if(BN.cur && BN.cur.key === key){ BN.q.unshift(n); bnNext(); }
  else { BN.q.push(n); if(BN.q.length > 3) BN.q.shift(); if(!BN.cur) bnNext(); }
  return true;
}
function battleNoticeClear(){ clearTimeout(BN.t); BN.q = []; BN.cur = null; document.querySelectorAll('.bn-host').forEach(e=> e.remove()); }
function pitchCallout(gains, def){
  if(!document.getElementById('battlefieldEl')) return;
  const names = {lumber:'Lumber', grace:'Grace', stone:'Stone', devilry:'Dark Points'};
  const label = gains.map(g=>{ const key = Object.keys(PITCH_RESOURCE_META).find(k=> PITCH_RESOURCE_META[k].pillId===g.pillId); return `<span class="pc-gain">+${g.amount} ${g.glyph}<small>${names[key]||''}</small></span>`; }).join('');
  battleNotice(`<span class="pc-from">${def ? escapeHtml(def.name) + ' pitched' : 'Pitched'}</span>${label}`, {key:'pitch', kind:'ok', ms:1150});
  try{ SoundKit.pitchChime(); }catch(e){}
  gains.forEach(g=>{ const pill = document.getElementById(g.pillId); if(pill){ pill.classList.remove('pill-gain-pulse'); void pill.offsetWidth; pill.classList.add('pill-gain-pulse'); setTimeout(()=> pill.classList.remove('pill-gain-pulse'), 900); } });
}
function updateEnemyHandCount(m){
  const el = document.getElementById('enemyHandCount'); if(!el || !m || !m.players || !m.players[2]) return;
  const n = (m.players[2].hand || []).length, txt = `${n} 🃏`; if(EmojiStyle.textOf(el) === txt) return;
  el.textContent = txt; el.classList.toggle('is-zero', !n); el.title = `Cards in the enemy's hand: ${n}`; el.setAttribute('aria-label', `Enemy hand: ${n} card${n===1?'':'s'}`);
  el.classList.remove('ehc-bump'); void el.offsetWidth; el.classList.add('ehc-bump');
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
function enemyPitchVfx(ev){
  const m = matchState; if(!m || !ev || m.mode === 'pc') return;
  const pid = ev.side === 'A' ? 1 : 2; if(pid === viewerHandPid(m)) return;
  const res = PITCH_PILL_IDS[ev.resource] ? ev.resource : 'lumber', amt = Math.max(1, Number(ev.amount) || 1);
  m._resHold = m._resHold || {}; const hold = m._resHold[pid] = m._resHold[pid] || {}; hold[res] = (hold[res] || 0) + amt;
  try{ renderFieldResources(m); }catch(e){}
  let done = false;
  const land = ()=>{ if(done) return; done = true;
    if(m._resHold && m._resHold[pid]){ m._resHold[pid][res] = Math.max(0, (m._resHold[pid][res] || 0) - amt); if(!m._resHold[pid][res]) delete m._resHold[pid][res]; }
    if(matchState !== m) return;
    try{ renderFieldResources(m); }catch(e){}
    const pill = document.getElementById(PITCH_PILL_IDS[res] + 'Enemy');
    if(pill){ pill.classList.remove('bing', 'pill-gain-pulse'); void pill.offsetWidth; pill.classList.add('bing', 'pill-gain-pulse');
      setTimeout(()=>{ pill.classList.remove('bing'); }, 400); setTimeout(()=> pill.classList.remove('pill-gain-pulse'), 900);
      try{ floatText(pill, `+${amt}`, 'quick'); }catch(e){} }
    try{ SoundKit.gold(); }catch(e){}
  };
  setTimeout(land, 4000);
  const box = document.getElementById('fieldResEnemy'), bf = document.getElementById('battlefieldEl');
  if(!box || !bf || !fxAtLeast('low') || reducedMotion()){ land(); return; }
  const br = bf.getBoundingClientRect(), r = box.getBoundingClientRect(), phone = window.innerWidth < 700, w = phone ? 44 : 60, h = Math.round(w * 1.25);
  const x0 = (r.width > 0 ? r.left : br.left + 12) + w * 0.6, y0 = (r.height > 0 ? r.bottom : br.top + 36) + 10 + h;
  const d = getCardDefs()[ev.defId] || {name: ev.defId};
  const names = {lumber:'Lumber', stone:'Stone', metal:'Metal', grace:'Grace', devilry:'Dark Points'};
  const glyph = ({lumber:'🪵', stone:'🪨', metal:'⚙️', grace:'🕊️', devilry:'★'})[res] || '🪵';
  enemyPitchSlotFx(cardTileHTML(d, {inPlay:true}), {x: x0, y: y0}, {w, speed: m.speedMult || 1, gain:{amount: amt, glyph, name: names[res] || ''}, onLand: land});
}
function resourceGainVfx(fromRect, gains){
  if(!fromRect || !gains || !gains.length) return;
  gains.forEach((g, i)=>{
    setTimeout(()=>{
      const pillEl = document.getElementById(g.pillId);
      if(pillEl){
        if(g.glyph === '🪵' && matchState){ const pid = viewerHandPid(matchState); if(v4Logs(fromRect, matchState.sideOf(/Enemy$/.test(g.pillId) ? 3 - pid : pid), g.amount)) return; }
        pillEl.classList.remove('bing'); void pillEl.offsetWidth;
        pillEl.classList.add('bing');
        setTimeout(()=> pillEl.classList.remove('bing'), 400);
        floatText(pillEl, `+${g.amount}`, 'quick');
        flyBetweenRects(fromRect, pillEl.getBoundingClientRect(), g.glyph);
      }
    }, i*100);
  });
}
function hitStop(ms){
  if(!hasGsap() || reducedMotion()) return;
  if(matchState && (matchState.speedMult||1) > 1) return;
  if(typeof fxStyle === 'function' && fxStyle() === 'minimal') return;
  const now = performance.now(); if(now < hitStopUntil) return;
  hitStopUntil = now + ms + 120;
  gsap.globalTimeline.timeScale(0.06); const tok = ++hitStopTok;
  setTimeout(()=>{ if(tok === hitStopTok) gsap.globalTimeline.timeScale(1); }, ms);
}
function dmgLogText(dmg, dmgType, ev){ const di = DMG_ICON[dmgType], w = DMG_NAME[dmgType], n = ev ? dnLogNum(dmg, ev) : dmg; return di && w ? `${n} ${di[0]} ${w} damage` : String(n); }
function dnLogNum(n, ev, mods){ ev = ev || {}; const md = mods !== undefined ? mods : (ev.mods || (ev.bulwark > 0 ? ['armor'] : null)), blocked = !!(ev.armorBlocked || ev.bulwark > 0) && mods === undefined;
  const mk = dnModKey(md, blocked, n), crit = !!ev.crit && !ev.ambush && !(blocked && !(n > 0));
  return (crit ? DN_CRIT_MARK : '') + n + (mk ? DN_MOD_GLYPH[mk] : ''); }
function dnModKey(mods, blocked, dmg){
  const m = Array.isArray(mods) ? mods : [];
  if(m.includes('immune') && !(dmg > 0)) return 'immune';
  if(blocked && !(dmg > 0)) return 'blocked';
  if(m.includes('fragile')) return 'fragile';
  if(m.includes('weak') || m.includes('shocked') || m.includes('vulnerable')  ) return 'weak';
  if(m.some(k=> DN_REDUCED.includes(k))) return 'reduced';
  return null;
}
function dnTypeGlyph(dmgType){
  const k = dmgType === 'fire' ? 'heat' : dmgType;
  return ATK_ELEM_GLYPH[k] || (DMG_ICON[k] && DMG_ICON[k][0]) || '';
}
function dnTypeGlyphAny(dmgType){ return dnTypeGlyph(dmgType) || DN_TICK_GLYPH[dmgType] || ''; }
function dmgFloatParts(dmg, dmgType, crit, mods, blocked, glyph){
  const t = dmgType === 'fire' ? 'heat' : dmgType;
  const g = glyph != null ? glyph : dnTypeGlyphAny(t), di = DMG_ICON[t], mk = dnModKey(mods, blocked, dmg);
  const zero = blocked && !(dmg > 0), critOn = !!crit && !zero, critEl = critOn && !!g;
  const pre = critEl ? (DMG_CRIT_FIST_ON_ELEMENT ? DN_CRIT_MARK : '') + g : (critOn ? DN_CRIT_MARK : '') + g;
  const cls = zero ? 'blocked' : critOn ? 'crit' + (di ? ' ' + di[1] : '') : (di ? di[1] : '');
  return {text: (pre ? pre + ' ' : '') + String(dmg || 0), cls, post: mk ? DN_MOD_GLYPH[mk] : '', mod: mk, critEl: critEl ? {glyph: g, cls: di ? di[1] : (t || '')} : null};
}
function dnMarkSoundKey(mods, blocked, dmg){
  const m = Array.isArray(mods) ? mods : [], k = dnModKey(m, blocked, dmg);
  if(!k) return null;
  if(k === 'blocked') return m.includes('shield') && !m.includes('armor') ? 'shield' : 'blocked';
  if(k === 'weak') return m.includes('weak') || m.includes('vulnerable') ? 'weak' : 'shocked';
  if(k === 'reduced') return DN_MARK_REDUCED_ORDER.find(x=> m.includes(x)) || 'armor';
  return k;
}
function dnMarkSound(el, key){
  const cue = key && DN_MARK_CUE[key]; if(!cue || typeof SoundKit === 'undefined' || !SoundKit[cue]) return;
  const now = (typeof performance !== 'undefined' ? performance.now() : Date.now());
  if(dnMarkLast[key] && now - dnMarkLast[key] < 45) return; dnMarkLast[key] = now;
  try{ SoundKit.at ? SoundKit.at(el, ()=> SoundKit[cue]()) : SoundKit[cue](); }catch(e){}
}
function keywordCuesForHit(ev, attEl, targetEl){
  const defs = getCardDefs();
  const attDef = defs[ev.attDefId] || {};
  const targetDef = ev.targetDefId ? (defs[ev.targetDefId]||{}) : null;
  const ae = attDef.effects||{}, te = (targetDef&&targetDef.effects)||{};
  if(ae.quick && attEl){ SoundKit.quick(); floatText(attEl, '⚡ Speed 2!', 'quick'); }
  if(ae.swift && attEl){ (SoundKit.swiftZip || SoundKit.quick)(); floatText(attEl, '💨 Swift!', 'quick'); }
  if(ae.rage && attEl && attEl.classList.contains('raging')) SoundKit.growl();
  if(ev.type==='hitHQ' && ae.stealth && targetEl){ SoundKit.stealthTone(); floatText(targetEl, '👻 Stealth!', 'debuff'); }
  if(ae.reload && attEl){ setTimeout(()=> { SoundKit.reloadTone(); floatText(attEl, '🔄 Reloading', ''); }, animMs().strike+40); }
  if(ev.ambush && attEl){ setTimeout(()=> { SoundKit.ambushTone(); floatText(attEl, '🗡 Ambush!', 'quick'); try{ ambushEcho(attEl); }catch(e){} }, animMs().windup-40); }
  if(ev.type==='hitHQ' && ev.siege && targetEl){ setTimeout(()=> { SoundKit.siegeTone(); floatText(targetEl, '🏰 Siege!', 'debuff'); }, 60); }
  if(ev.type==='hitHQ' && ev.bulwark>0 && targetEl){ setTimeout(()=> { SoundKit.bulwarkTone(); floatText(targetEl, '🛡 -'+ev.bulwark+' blocked', ''); }, 140); }
  if(ev.crit && !ev.ambush && (targetEl||attEl)){ setTimeout(()=> { SoundKit.critTone(); }, Math.max(0, animMs().windup-20)); }
  if(ev.pierced && targetEl){ setTimeout(()=> { SoundKit.rendTone(); floatText(targetEl, '🗡 Pierced!', 'debuff'); }, 100); }
  if(ev.festerBonus>0 && targetEl){ setTimeout(()=> { SoundKit.festerBite(); floatText(targetEl, '+'+ev.festerBonus+'☠ Fester', 'poison'); }, 170); }
  if(ev.ruptureBonus>0 && targetEl){ setTimeout(()=> { SoundKit.ruptureBite(); floatText(targetEl, '+'+ev.ruptureBonus+'🩸 Rupture', 'bleed'); }, 170); }
  if((ev.type==='hit' || ev.type==='hitHQ') && (ev.fork || ev.swipe || ev.sweep) && targetEl && !ev._cleave && ev.forkSwing == null){
    const label = ev.sweep ? '🪓 Cleave!' : ev.prong==='octolash' ? '🐙 Lash!' : ev.prong==='bulldoze' ? '🚜 Bulldoze!'   : ev.prong==='trident' ? '🔱 Trident!' : ev.prong==='pitchfork' ? '🔱 Pitchfork!' : '⇔ Fork!';
    const am = animMs(), at = ev.ranged ? am.windup + am.projectile : am.windup + am.impactPad;
    setTimeout(()=> { (ev.sweep ? SoundKit.sweepTone() : SoundKit.swipeTone()); floatText(targetEl, label, 'quick'); }, Math.max(0, at - 100));
  }
}
function cleaveIsSide(ev){ return !!ev && (ev.type==='sweepWhiff' || ((ev.type==='hit' || ev.type==='evaded') && !!ev.sweep)); }
function quickImpactMs(ev){
  try{ if(!ev || !['hit', 'hitHQ', 'evaded', 'blindMiss'].includes(ev.type) || ev.ranged || ev._cleave || ev.sweep || ev.fork || ev.swipe || ev.pounce || ev.source) return null;
    if(ev.type === 'blindMiss' && ev.targetKind && ev.targetKind !== 'card' && ev.targetKind !== 'hq') return null;
    if(!window.SkillFX || !SkillFX.quickStrike || reducedMotion() || !fxAtLeast('med')) return null;
    const d = getCardDefs()[ev.attDefId]; if(!d || !(d.effects||{}).quick) return null;
    return 150;
  }catch(e){ return null; } }
function noteCastleShot(ev){
  if(castleShotKinds.size > 200) castleShotKinds.clear();
  if(ev && ev.type === 'statusFx' && (ev.kind === 'herbBane' || ev.kind === 'castleBolt') && ev.targetUid != null) castleShotKinds.set(String(ev.targetUid), ev.kind === 'herbBane' ? 'bane' : 'bolt');
}
function castleShotMs(ev){
  if(!ev || ev.type !== 'hit' || ev.attDefId !== 'castle' || !ev.ranged) return null;
  return Math.max(60, Math.round(440 / ((matchState && matchState.speedMult) || 1)));
}
function upkeepHoldMs(events, m){
  let ms = 0;
  (events || []).forEach(ev=>{ if(!ev || ev.type === 'draw') return;
    ms = Math.max(ms, (ev.type === 'hit' || ev.type === 'hitHQ') ? (fightSafe(()=> eighthHitAtMs(ev)) || 600) + 360 : ev.type === 'wave' ? 1250
      : ev.type === 'fieldTick' && ev.field === 'scorched' ? GROUND_BOIL_MS : ev.type === 'fieldTick' && ev.uid != null ? 900 : 650); });
  const mult = (m && m.speedMult) || 1;
  const sweep = (events || []).some(ev=> ev && ev.type === 'fieldTick' && (ev.field === 'wildfireSweep' || ev.field === 'scorchedSweep')) ? scorchSweepMs(m) + Math.round(450 / mult) : 0;
  const gap = fieldGapMaxMs(events, m);
  return ms ? Math.max(sweep, Math.max(120, Math.round(Math.min(1600, ms) / mult)) + gap) : 0;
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
function fieldGapStamp(events, m){
  const seen = {}, mult = Math.max(1, (m && m.speedMult) || 1);
  (events || []).forEach(ev=>{ if(!ev || ev.type !== 'fieldTick' || ev.uid == null || /Sweep$/.test(ev.field || '')) return;
    if(!(Number(ev.dmg) > 0) && !(Number(ev.roll) > 0)) return;
    const k = String(ev.uid), n = seen[k] || 0; seen[k] = n + 1; ev._fxGap = n ? Math.round(n * FIELD_GAP_MS / mult) : 0; });
  return events;
}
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
function envCardsFire(events, m){
  if(!m || matchState !== m) return; const r = matchFieldRules(m) || {}, keys = new Set();
  (events || []).forEach(ev=>{ const k = fieldTickRowKey(ev, r); if(k && !(ev.type === 'tide' && vfx5TideSame(m, ev))) keys.add(k); });
  if(!keys.size) return;
  const hold = Math.max(700, upkeepHoldMs(events, m) || 0), back = Math.max(380, hold - ENV_FIRE_BACK_MS);
  const cards = [];
  keys.forEach(k=>{ const c = document.querySelector('#fieldCondCard .env-card[data-fieldhover="cond:' + k + '"]'); if(c) cards.push(c); });
  if(['heatwave', 'rain', 'frost', 'fog'].some(k=> keys.has(k))){ const w = document.querySelector('.field-weather.env-card'); if(w) cards.push(w); }
  cards.forEach(c=>{ c.classList.remove('is-firing', 'is-firing-out'); c.querySelectorAll('.env-shine').forEach(x=> x.remove()); void c.offsetWidth; c.classList.add('is-firing');
    const sh = document.createElement('i'); sh.className = 'env-shine'; sh.setAttribute('aria-hidden', 'true'); c.appendChild(sh);
    setTimeout(()=>{ c.classList.add('is-firing-out'); c.classList.remove('is-firing'); sh.remove(); setTimeout(()=> c.classList.remove('is-firing-out'), 340); }, back); });
}
function vfx5EnvLive(ev){
  const m = matchState; if(!m || !ev || m.mode === 'tutorial') return; const k = fieldTickRowKey(ev, matchFieldRules(m) || {}); if(!k || !(VFX5_LIVE.has(k) || (/^fk-/.test(k) && (ev.hook === 'spawn' || (ev.type !== 'fieldTick' && ev.uid != null))))) return;
  const lit = m._vfx5Lit || (m._vfx5Lit = {}), now = performance.now(); if(lit[k] && now - lit[k] < 600) return; lit[k] = now;
  envCardsFire([ev], m);
}
function fieldGapMaxMs(events){ let g = 0; (events || []).forEach(ev=>{ if(ev && ev._fxGap > g) g = ev._fxGap; }); return g; }
function showUpkeepChip(){
  hideUpkeepChip();
  const host = document.getElementById('battlefieldEl'); if(!host) return;
  const c = document.createElement('div'); c.className = 'upkeep-chip'; c.id = 'upkeepChip'; c.setAttribute('role', 'status');
  c.textContent = '⏳ Upkeep'; host.appendChild(c);
}
function hideUpkeepChip(){ document.querySelectorAll('#upkeepChip, .upkeep-chip').forEach(e=> e.remove()); }
function labSkillFx(ev){
  const F = window.SkillFX; if(!F || !ev || reducedMotion() || !fxAtLeast('med')) return;
  const defs = getCardDefs(), el = uid=> uid == null ? null : boardCardEl(uid), fxOf = id=> ((defs[id]||{}).effects)||{};
  const bf = document.getElementById('battlefieldEl');
  switch(ev.type){
    case 'heal': break;
    case 'poisonTick': if(window.FX && FX.V && FX.V.poisonBite) break;   if(F.poisonCloud && skillFxOnce('poison' + ev.uid)){ const t = el(ev.uid); if(t) F.poisonCloud(t); } break;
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
      setTimeout(()=>{ const t2 = el(ev.targetUid) || t, v3 = vrLook('sidestep', t2, {fromLeft}); F.evasiveDodge(t2, {fromLeft, word: !!v3}); }, Math.max(0, evadeImpactMs(ev) - 90)); } }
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
function bigBlowShake(ev){
  if(!ev) return;
  if(ev.type==='hit' || ev.type==='hitHQ') return;
  let hp = 0;
  const defs = getCardDefs();
  if(ev.type==='spawn'){
 hp = (defs[ev.defId]||{}).health || 0; }
  else if(ev.type==='hatch'){ hp = ev.hp || ((defs[ev.defId]||{}).health) || 0; }
  if(hp > 20) battlefieldShake(shakeStrengthForArrival(hp));
}
function fifthPassVfx(ev){
  if(!ev || !matchState) return;
  const F = window.SkillFX || null;
  const sfx = name=>{ try{ SoundKit[name] && SoundKit[name](); }catch(e){} };
  if(ev.type==='tornado'){
    boardSweepVfx('tornado', ev.side); sfx('boomerangWhirr');
    applyReplayMovesFor(ev);
    try{ renderBoard({collapseLandingUids:[]}); }catch(e){}
    (ev.hits||[]).forEach((u, i)=>{ const el = boardCardEl(u); if(!el) return; try{ floatText(el, '🌪️', 'quick'); }catch(e){}
      if(hasGsap() && !reducedMotion()) gsap.fromTo(el, {rotation:-200, scale:.8}, {rotation:0, scale:1, duration:.55, delay:i*0.06, ease:'back.out(1.6)', clearProps:'transform'}); });
  }
  if(ev.type==='avalanche'){
    boardSweepVfx('avalanche', ev.side); sfx('freezeChime');
    (ev.hits||[]).forEach(u=>{ const el = boardCardEl(u); if(!el) return; try{ const c = el.getBoundingClientRect(); if(F && F.ring) F.ring(c.left + c.width/2, c.top + c.height/2, 'sfx-frost', 90, 600); if(F && F.burst) F.burst(c.left + c.width/2, c.top + c.height/3, 90, 'ice', 8); }catch(e){} });
  }
  if(ev.type==='statusFx' && ev.kind==='avalancheWait'){ const rc = matchState.replayCards && matchState.replayCards[ev.targetUid]; if(rc) rc.wait = (rc.wait||0) + (ev.amount||1); const el = boardCardEl(ev.targetUid); if(el) try{ floatText(el, '🏔️ +1 Wait', 'debuff'); }catch(e){} }
  if(ev.type==='tsunami'){
    boardSweepVfx('tsunami', ev.side); sfx('splash');
    (ev.pushed||[]).forEach(u=>{ const el = boardCardEl(u); if(el && hasGsap() && !reducedMotion()) gsap.fromTo(el, {y: ev.side==='A' ? -14 : 14}, {y:0, duration:.5, ease:'elastic.out(1, .5)', clearProps:'transform'}); });
  }
  if(ev.type==='wash' && ev.tsunami){ const rc = matchState.replayCards && matchState.replayCards[ev.targetUid]; if(rc) rc.wait = (rc.wait||0) + 1; }
  if(ev.type==='dragonLightning'){
    matchState.pendingStrike = {kind:'dragonLightning', attUid: ev.attUid, n: (ev.uids||[]).length};
    if(!(ev.uids||[]).length) sfx('shockTone');
  }
  if(ev.type==='chainLightning'){
    matchState.pendingStrike = {kind:'chainLightning', attUid: ev.attUid, n: (ev.uids||[]).length};
    if(!(ev.uids||[]).length) sfx('shockTone');
  }
  if(ev.type==='statusFx' && ev.kind==='wither'){ const el = boardCardEl(ev.targetUid); if(el){ try{ floatText(el, '💀 Wither', 'debuff'); }catch(e){} witherSmokeVfx(el); } }
  if(ev.type==='burnTick'){ const rc = matchState.replayCards && matchState.replayCards[ev.uid]; if(rc){ rc.hp = Math.max(0, (rc.hp||0) - (ev.dmg||0)); rc.burn = ev.left|0; }
    try{ updateCardHpDisplay(ev.uid); updateCardStatusDisplay(ev.uid); }catch(e){} const el = boardCardEl(ev.uid); if(el){ try{ floatText(el, '🔥' + (ev.dmg||0), 'debuff'); }catch(e){} } }
  if(ev.type==='witherTick'){ const rc = matchState.replayCards && matchState.replayCards[ev.uid]; if(rc){ rc.maxHp = Math.max(0, (rc.maxHp||0) - ev.n); rc.hp = Math.max(0, Math.min(rc.maxHp, (rc.hp||0) - ev.n)); }
    try{ updateCardHpDisplay(ev.uid); }catch(e){} const el = boardCardEl(ev.uid); if(el){ try{ floatText(el, '💀 −' + ev.n, 'debuff'); }catch(e){} witherSmokeVfx(el); } }
  if(ev.type==='evolve'){
    const rc = matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc){ rc.defId = ev.defId; rc.atk = ev.atk; rc.hp = ev.hp; rc.maxHp = ev.maxHp; rc.wait = ev.wait; rc.evoStack = (ev.stack || []).slice(); }
    try{ renderBoard({collapseLandingUids:[]}); }catch(e){}
    const el = boardCardEl(ev.uid);
    if(el){ const nmKey = ev.stage === 3 ? 'ui.skn-evolute-omega' : ev.stage === 2 ? 'ui.skn-evolute-alpha' : 'ui.skn-evolute';
      try{ floatText(el, '🧬 ' + TX(nmKey), 'quick'); }catch(e){}
      el.classList.add('evo-evolved'); setTimeout(()=> el.classList.remove('evo-evolved'), 900);
      try{ if(window.FX && window.FX.A && window.FX.A.supremeSparkle && !reducedMotion() && fxAtLeast('low')) window.FX.A.supremeSparkle(el); }catch(e){}
      if(hasGsap() && !reducedMotion()) gsap.fromTo(el, {scale:1.14}, {scale:1, duration:.45, ease:'back.out(2)', clearProps:'transform'}); }
    try{ sfx('unlockChime'); }catch(e){}
  }
  if(ev.type==='mimic'){
    const rc = matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc){ rc.defId = ev.defId; rc.atk = ev.atk; rc.hp = ev.hp; rc.maxHp = ev.maxHp; }
    try{ renderBoard({collapseLandingUids:[]}); }catch(e){}
    const el = boardCardEl(ev.uid); if(el){ try{ floatText(el, '🪞 ' + TX('ui.skn-mimic'), 'quick'); }catch(e){} }
  }
  if(ev.type==='hatch'){
    const rc = matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc){ rc.defId = ev.defId; rc.hp = rc.maxHp = ev.hp; rc.atk = ev.atk; rc.wait = 0; }
    const el0 = boardCardEl(ev.uid); let at = null; if(el0){ const r = el0.getBoundingClientRect(); at = {x:r.left + r.width/2, y:r.top + r.height/2}; }
    try{ renderBoard({collapseLandingUids:[]}); }catch(e){}
    const el = boardCardEl(ev.uid);
    if(at) eggCrackVfx(at.x, at.y);
    if(el){ try{ floatText(el, '🐣 Hatched!', ''); }catch(e){} el.classList.add('egg-hatched'); setTimeout(()=> el.classList.remove('egg-hatched'), 800);
      if(hasGsap() && !reducedMotion()) gsap.fromTo(el, {scale:.4, opacity:.2}, {scale:1, opacity:1, duration:.5, ease:'back.out(2)', clearProps:'transform,opacity'}); }
    sfx('unlockChime');
  }
}
function sixthPassVfx(ev){
  if(!ev || !matchState) return;
  const F = window.SkillFX || null, rcs = matchState.replayCards || {};
  const sfx = name=>{ try{ SoundKit[name] && SoundKit[name](); }catch(e){} };
  if(ev.type==='fireball'){
    const a = boardCardEl(ev.attUid), t = ev.castle ? hqTileEl(ev.targetSide) : boardCardEl(ev.targetUid), sides = (ev.uids||[]).filter(u=> u !== ev.targetUid).map(boardCardEl).filter(Boolean);
    if(F && F.fireball && a && t) F.fireball(a, t, {sides}); else if(t) try{ floatText(t, '🟠 Fireball!', 'dmg'); }catch(e){}
    sfx('burnAway');
  }
  if(ev.type==='meteor'){
    const t = ev.castle ? hqTileEl(ev.targetSide) : boardCardEl(ev.targetUid), sides = (ev.sideUids||[]).map(boardCardEl).filter(Boolean);
    if(F && F.meteor && t) F.meteor(t, {sides, host:null}); else if(t) try{ floatText(t, '☄️ Meteor!', 'dmg'); }catch(e){}
    try{ battlefieldShake(Math.min(1, 0.35 + (ev.n||20)/60)); }catch(e){}
    if(t && !ev.castle){ t.classList.add('meteor-crater'); matchState.meteorCraters = Object.assign(matchState.meteorCraters || {}, {[ev.targetUid]: true}); }
    sfx('knockOut');
  }
  if(ev.type==='meteorBurn'){
    const el = ev.uid != null ? boardCardEl(ev.uid) : null;
    if(el){ try{ dnFloat(el, ev.dmg, {type:'heat', mods: ev.mods}); }catch(e){}   if(F && F.scorch && fxAtLeast('low') && !ui27Away())   try{ F.scorch(el, {}); }catch(e){} }
    if(!ev.left){ const c = boardCardEl(ev.craterUid); if(c) c.classList.remove('meteor-crater'); if(el) el.classList.remove('meteor-crater'); if(matchState.meteorCraters) delete matchState.meteorCraters[ev.craterUid]; }
  }
  if(ev.type==='banana'){
    const me = boardCardEl(ev.uid);
    if(ev.action === 'eat'){ if(F && F.munch && me) F.munch(me, {glyph:'🍌'}); if(me) try{ floatText(me, ev.bananarang ? '🍌🪃 Munch!' : '🍌 Munch!', 'heal'); }catch(e){} }
    else { const t = ev.castle ? hqTileEl(ev.targetSide) : boardCardEl(ev.targetUid); if(F && F.bananaThrow && me && t) F.bananaThrow(me, t, {}); sfx('boomerangWhirr'); }
  }
  if(ev.type==='durian'){
    const rc = rcs[ev.uid]; if(rc) rc.thornsBonus = ev.bonus; try{ updateCardStatusDisplay(ev.uid); }catch(e){}
    const el = boardCardEl(ev.uid); if(el){ if(F && F.munch) F.munch(el, {glyph:'<i class="ico-durian big"></i>'}); try{ floatText(el, '🌵 Thorns +1', 'buff'); }catch(e){} }
  }
  if(ev.type==='psychic'){
    const t = boardCardEl(ev.targetUid);
    if(t){ if(F && F.mindWave) try{ F.mindWave(boardCardEl(ev.attUid), t, {immune:!!ev.immune}); }catch(e){} try{ dnFloat(t, ev.immune ? 0 : ev.dmg, {type:'psychic', mods: ev.immune ? ['immune'] : ev.dampened ? ['resist'] : null}); }catch(e){} }
    if(!ev.immune){ const rc = rcs[ev.targetUid]; if(rc) rc.hp = Math.max(0, (rc.hp||0) - (ev.dmg||0)); try{ updateCardHpDisplay(ev.targetUid); }catch(e){} }
  }
  if(ev.type==='smokeBomb'){
    const me = boardCardEl(ev.uid), t = boardCardEl(ev.targetUid), rc = rcs[ev.targetUid];
    if(rc){ if(ev.effect === 'smoke') rc.smoke = 1; else if(ev.effect === 'blind') rc.blind = Math.max(rc.blind||0, 1); }
    const land = ()=>{ try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} if(t) try{ floatText(t, ev.effect === 'smoke' ? '🌫️ Smoke' : ev.effect === 'blind' ? '👁 Blinded' : '👃 Sniffs it off', ev.effect === 'blind' ? 'debuff' : 'buff'); }catch(e){} };
    const C = window.FX && FX.C;
    if(C && C.smokeBomb && me && t && fxAtLeast('med') && !reducedMotion()) C.smokeBomb(me, t, {onImpact: land, effect: ev.effect});
    else if(F && F.smokeBomb && me && t) F.smokeBomb(me, t, {onImpact: land}); else land();
    sfx('boomerangWhirr');
  }
  if(ev.type==='statusFx' && ev.kind==='unitShield'){
    const rc = rcs[ev.targetUid]; if(rc) rc.shield = ev.total; try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} try{ SoundKit.shieldTone(); }catch(e){}
    const el = boardCardEl(ev.targetUid); if(el){ const v3 = vrLook('shieldPix', el, {n: ev.amount});   try{ v3 ? floatText(el, '+' + ev.amount, 'v3sh', {noIcon: true}) : floatText(el, '💠 +' + ev.amount, 'buff'); }catch(e){} if(!v3 && F && F.shieldUp) try{ F.shieldUp(el, {}); }catch(e){} }
  }
  if(ev.type==='shieldSoak'){
    vis4PatchShieldFx(); const am = animMs(), at = matchState.resolving ? am.windup + am.impactPad : 0;
    const rc = rcs[ev.uid]; if(rc) rc.shield = ev.left;
    setTimeout(()=>{ try{ updateCardStatusDisplay(ev.uid); }catch(e){}
      const el = boardCardEl(ev.uid), v3 = vrLook('shieldPix', el, {how: ev.left ? 'hit' : 'break', n: ev.soaked}); if(el) try{ if(v3) floatText(el, '-' + ev.soaked, 'v3sh', {noIcon: true}); else floatText(el, ev.left ? '💠 -' + ev.soaked : '💠 Shield breaks', 'debuff'); }catch(e){}
      try{ ev.left ? SoundKit.shield() : SoundKit.iceShatter(); }catch(e){} }, at);
  }
  if(ev.type==='electricity'){
    matchState.pendingElectric = {attUid: ev.attUid, targetUid: ev.targetUid};
    if(ev.arcUid == null) sfx('shockTone');
  }
}
function lightningBoltOf(ev){
  if(!ev || !matchState) return null;
  if(ev._bolt !== undefined) return ev._bolt;
  if(!(ev.type==='hit' || ev.type==='hitHQ' || ev.type==='evaded') || !ev.ranged || ev.quake){ ev._bolt = null; return null; }
  const el = u=> u == null ? null : boardCardEl(u);
  const tgt = ev.type==='hitHQ' ? hqTileEl(ev.targetSide) : el(ev.targetUid);
  const src = el(ev.attUid) || hqTileEl(ev.side);
  const pb = matchState.pendingBolt, ps = matchState.pendingStrike;
  const strikeMore = kind=> !!(ps && ps.kind === kind && String(ps.attUid) === String(ev.attUid) && (ev.jump||0) < (ps.n||0) - 1);
  let chain, cls = '', sky = false, more = false, kind;
  if(ev.electricity){ kind = 'electricity'; cls = 'sfx-bolt-electric';
    chain = ev.viaUid != null && String(ev.viaUid) !== String(ev.targetUid) ? [src, el(ev.viaUid), tgt] : electricChain(ev); }
  else if(ev.chainLightning){ kind = 'chainLightning'; chain = ev.jump ? [el(ev.viaUid), tgt] : [src, el(ev.viaUid), tgt]; more = strikeMore('chainLightning'); }
  else if(ev.dragonLightning){ kind = 'dragonLightning'; cls = 'sfx-bolt-red'; chain = ev.jump ? [el(ev.viaUid), tgt] : [src, tgt]; more = strikeMore('dragonLightning'); }
  else if(ev.skyBolt){ kind = 'sky'; sky = true; chain = [tgt]; }
  else if(ev.positionBeam){ kind = 'beam'; cls = 'sfx-bolt-beam'; chain = [src, tgt]; }
  else if(pb && pb.element === 'shock' && String(pb.uid) === String(ev.attUid)){ kind = 'shockBolt'; chain = [src, tgt]; }
  else if(ev.dmgType === 'shock'){ kind = 'shock'; chain = [src, tgt]; }
  else { ev._bolt = null; return null; }
  chain = chain.filter(Boolean);
  const jumps = sky ? 1 : Math.max(1, chain.length - 1);
  ev._bolt = {kind, chain, cls, sky, more, ms: (jumps - 1)*152 + 70};
  return ev._bolt;
}
function eighthHitAtMs(ev){
  { const lb = lightningBoltOf(ev); if(lb) return lb.ms; }
  const am = animMs(), pa = matchState && matchState.pendingArrow;
  if(ev._cleave) return am.windup;
  { const q = quickImpactMs(ev); if(q != null) return q; }
  { const c = castleShotMs(ev); if(c != null) return c; }
  if(ev.ranged && pa && String(pa.uid) === String(ev.attUid)) return Math.round(am.windup*0.6) + arrowFlightMs();
  return ev.ranged ? am.windup + am.projectile : am.windup + am.impactPad;
}
function eighthPassVfx(ev){
  const F = window.SkillFX; if(!F || !F.swoop || !ev || !matchState || reducedMotion() || !fxAtLeast('med')) return;
  const defs = getCardDefs(), el = uid=> uid == null ? null : boardCardEl(uid), fxOf = id=> ((defs[id]||{}).effects)||{};
  const degFrom = (from, to)=>{ if(!from || !to) return -90; const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(); return Math.atan2((a.top + a.height/2) - (b.top + b.height/2), (a.left + a.width/2) - (b.left + b.width/2))*57.3; };
  const at = (ms, fn)=> setTimeout(()=>{ try{ fn(); }catch(e){} }, Math.max(0, ms|0));
  const myPill = id=> document.getElementById(id) || document.getElementById('fieldResMine');
  if(ev.type === 'hit' && !ev.quake){
    const ae = fxOf(ev.attDefId), te = fxOf(ev.targetDefId), a = el(ev.attUid), t = el(ev.targetUid), hitMs = eighthHitAtMs(ev);
    if(ev.attUid != null && ev.targetUid != null) (matchState._lastHitOf = matchState._lastHitOf || {})[ev.attUid] = ev.targetUid;
    if(a && t && ev.fork && ev.forkSwing == null && skillFxOnce('fork' + ev.attUid + ':' + ev.targetUid)) at(hitMs - 140, ()=>{ const a2 = el(ev.attUid), t2 = el(ev.targetUid); if(t2){ if(ev.prong === 'bulldoze') F.bulldozeShove(t2, {fromAbove: ev.targetSide === 'B'});   else F.forkProngs(a2, [t2], {kind: ev.prong}); } });
    if(t && ev.pierced) at(hitMs, ()=>{ const t2 = el(ev.targetUid); if(t2) F.pierceThrough(t2, {from: degFrom(el(ev.attUid), t2)}); });
    else if(t && (ev.armorBlocked || (Number(te.armor) > 0 && (ev.dmg||0) >= 0)) && (ev.armorBlocked || skillFxOnce('armor' + ev.targetUid)))
      at(hitMs, ()=>{ const t2 = el(ev.targetUid); if(t2) F.armorBlock(t2, {from: degFrom(el(ev.attUid), t2), partial: !ev.armorBlocked}); });
  }
  if(ev.type === 'hitHQ' && !ev.source){ const ae = fxOf(ev.attDefId);
    if(ae.stealth && skillFxOnce('stealth' + ev.attUid)){ const a = el(ev.attUid), c = hqTileEl(ev.targetSide); if(a) F.stealthSlip(a, c); } }
  if(ev.type === 'pierceHQ'){ const c = hqTileEl(ev.targetSide); if(c) F.pierceThrough(c, {from: ev.targetSide === 'B' ? 90 : -90}); }
  if(ev.type === 'kingSlayer') at(150, ()=>{ const t = el(ev.targetUid); if(t) F.crownCrack(t); });
  if(ev.type === 'reflect'){ const d = el(ev.fromUid), a = el(ev.targetUid); if(d) F.mirrorFlash(d, a); }
  if(ev.type === 'sap' && skillFxOnce('sap' + ev.attUid)){ const to = el(ev.attUid), from = el(matchState._lastHitOf && matchState._lastHitOf[ev.attUid]); if(to && from) F.lifeDrain(from, to); }
  if(ev.type === 'heal' && ev.attUid != null && ev.attUid !== ev.targetUid && fxOf(ev.attDefId).bloom && skillFxOnce('bloom' + ev.attUid)){ const t = el(ev.targetUid); if(t) F.bloomPollen(el(ev.attUid), t); }
  if(ev.type === 'revive' && !v3Has()){ const t = el(ev.uid); if(t) F.reviveRise(t); }
  if(ev.type === 'render'){ const t = el(ev.targetUid); if(t) at(animMs().windup, ()=> F.curseDrain(t)); }
  if(ev.type === 'curseTick' && skillFxOnce('curse' + ev.uid)){ const t = el(ev.uid); if(t) F.curseDrain(t); }
  if(ev.type === 'frenzy' && !(ev.desperado && window.FX && FX.V && FX.V.lastStand)   && !(ev.coffee && window.FX && FX.V && FX.V.coffeeJolt)   && skillFxOnce('frenzy' + ev.attUid)){ const t = el(ev.attUid); if(t) F.rageFlare(t); }
  if(ev.type === 'gash' && F.bleedDrip && !(window.FX && FX.V && FX.V.owns && FX.V.owns(ev))){ const t = el(ev.targetUid); if(t) F.bleedDrip(t); }
  if(ev.type === 'spawn' && ev.kind !== 'lupus'   && !(ev.kind === 'revive' && v3Has())   && ev.cause !== 'shieldCall' && ev.kind !== 'bloom'   && ev.kind !== 'bulwark'   && ev.kind !== 'brood'   && ev.kind !== 'muster'   && !(ev.fossil && fx1206Draws())   && !(window.FX && FX.C && FX.C.ownsSpawn && FX.C.ownsSpawn(ev)) && !(window.FX && FX.V && FX.V.owns && FX.V.owns(ev))  ){ const uids = (ev.uids || (ev.placements||[]).map(p=> p.uid) || []).slice(0, 4);
    const m5 = matchState, popped = m5 ? (m5._fix3Popped || (m5._fix3Popped = new Set())) : new Set(), fresh = uids.filter(u=> !popped.has(u));
    fresh.forEach(u=> popped.add(u));
    at(140, ()=> fresh.forEach((u, i)=> at(i*60, ()=>{ const t = el(u); if(t) fix3PortalOver(F, t); }))); }
  if(ev.type === 'lumber' && ev.uid != null && (ev.amount||0) > 0 && !(window.FX && FX.V && FX.V.lumberGained)   && !(ev.cause === 'forestry' && window.FX && FX.H && FX.H.forestryLog)   && skillFxOnce('loot' + ev.uid)){
    const src = el(ev.uid), dest = ev.side === 'A' ? myPill('hudLumberPill') : hqTileEl(ev.side);
    const arc = ()=> F.lootArc(src, dest, {glyph:'🪵', n: Math.min(4, ev.amount)}); if(src && dest){ if(ev.cause === 'delivery') at(Math.round(380 / Math.min(3, matchState.speedMult || 1)), arc); else arc(); } }
  if(ev.type === 'play' && !ev.reserve && (Number(fxOf(ev.defId).prayer) > 0)) at(500, ()=>{ const t = el(ev.uid); if(t) F.prayerLight(t); });
  if(ev.type === 'tide' && ev.tide !== 'ebb' && !ev.moonpull && skillFxOnce('swimTide')){
    const sw = Object.keys(matchState.replayCards || {}).filter(u=>{ const rc = matchState.replayCards[u]; return rc && rc.hp > 0 && fxOf(rc.defId).swimmer; }).slice(0, 6);
    sw.forEach((u, i)=> at(350 + i*70, ()=>{ const x = el(u); if(x) F.splash(x); })); }
  if(ev.type === 'grace' && ev.uid != null && skillFxOnce('grace' + ev.uid)){ const t = el(ev.uid); if(t) F.prayerLight(t); }
  if(ev.type === 'namedBuff' && !(ev.broodkeeper && window.FX && FX.V && FX.V.broodTend) && !v3Has()     && (ev.amount||0) + (ev.amount2||0) > 0 && (ev.amount > 0 || fxAtLeast('med'))){ const t = el(ev.targetUid); if(t) F.espritAura(t); }
  if(ev.type === 'statusFx'){
    const t = el(ev.targetUid), self = el(ev.attUid), k = ev.kind;
    if(STATUS_ORBIT[k] && t && !((k === 'stun' || k === 'stunOnHit') && v3Has())  ) F.stunStars(t, {glyph: STATUS_ORBIT[k]});
    else if(k === 'freeze' && t){ if(!ui31WasFrozen(ev, matchState && matchState.replayCards && matchState.replayCards[ev.targetUid], t) && !v3Has()) F.freezeEncase(t); }
    else if((k === 'sleep' || k === 'coffeeCrash') && t) F.sleepZzz(t);
    else if(k === 'paralyze' && t) F.paralyzeSpark(t);
    else if((k === 'corrode' || k === 'ichor') && t) F.acidCorrode(t);
    else if(k === 'armorShred' && t) F.armorBlock(t, {shatter:true, partial:true});
    else if((k === 'daunt' || k === 'cower') && t && skillFxOnce('fear' + ev.targetUid)) F.fearShiver(t);
    else if(k === 'debuffAttack' && t) F.curseDrain(t);
    else if(k === 'expose' && t) F.targetMark(t);
    else if(k === 'blind' && t) F.blindInk(t);
    else if((k === 'scar' || k === 'wound') && t && skillFxOnce(k + ev.targetUid)) F.scarMark(t, {fromLeft: self ? self.getBoundingClientRect().left < t.getBoundingClientRect().left : true});
    else if(k === 'addWait' && t) F.clockTick(t, {dir:1});
    else if(k === 'coffee' && t) F.clockTick(t, {dir:-1});
    else if(k === 'counter' && self && t) F.parry(self, t);
    else if(k === 'tailwind' && t) F.gust(t, {dir: ev.side === 'A' ? 1 : -1});
    else if(k === 'swimmer' && t) F.splash(t);
    else if((k === 'esprit' || k === 'grit') && self && skillFxOnce(k + ev.attUid)){ if(!vrLook('statUp', self, {atk: ev.amount, hp: ev.hp})) F.espritAura(self); }
    else if(k === 'berserk' && self) F.rageFlare(self);
  }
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
function w2StatusBadges(c, badges){
  try{ en4StatusBadges(c, badges); }catch(e){}
  try{ en5StatusBadges(c, badges); }catch(e){}
  try{ en6StatusBadges(c, badges); }catch(e){}
  try{ sk3StatusBadges(c, badges); }catch(e){}
  try{ giStatusBadges(c, badges); }catch(e){}
  try{ sk1StatusBadges(c, badges); }catch(e){}
  try{ sknew1StatusBadges(c, badges); }catch(e){}
  try{ sk2StatusBadges(c, badges); }catch(e){}
  if(c.constricted>0){ const t36 = escapeAttr(TX('ui.eng36-constricted-pip')); badges.push(`<span class="abadge constricted" title="${t36}" aria-label="${t36}">🐍</span>`); }
  if(c.bound>0) badges.push(`<span class="abadge bound" title="Bound: can't attack for ${c.bound} more round${c.bound === 1 ? '' : 's'}">🪢${c.bound}</span>`);
  if(c.pinDown>0) badges.push(`<span class="abadge pinned" title="${escapeAttr(TX('ui.e14-stn-pinned') + ': ' + TX('ui.e14-ls-pinned'))}">📌</span>`);
  if(c.lassoed>0) badges.push(`<span class="abadge lassoed" title="${escapeAttr(TX('ui.eng15-stn-lassoed') + ': ' + TX('ui.eng15-ls-lassoed'))}">➰</span>`);
  if(c.webbed>0) badges.push(`<span class="abadge webbed" title="Webbed: can't dodge or move for ${c.webbed} more round${c.webbed === 1 ? '' : 's'}">🕸️${c.webbed}</span>`);
  if(c.toxin>0) badges.push(`<span class="abadge toxin" title="Toxin: ${c.toxin} damage every round; it never wears off and can't be cured">☣️${c.toxin}</span>`);
  if(c.invisible>0) badges.push(`<span class="abadge invisible" title="Invisible: attacks and enemy skills can't find it until it attacks">🫥</span>`);
  if(c.invincible>0) badges.push(`<span class="abadge invincible" title="Invincible: takes no damage this round">🌟</span>`);
  try{ const tn = matchState && matchState.engine && matchState.engine.turnNo ? matchState.engine.turnNo() : null; if(c.frightRound != null && c.frightRound === tn) badges.push(`<span class="abadge frightened" title="Frightened: it won't attack this round (Haunted)">👻</span>`); }catch(e){}
  if(c.consterned > 0) badges.push(`<span class="abadge consterned" title="Consternation: it lost ${c.consterned}/${c.consterned} in the hand, for good">😰</span>`);
}
function vis3PipOffset(img){
  const e = /emoji-(\S+) emo e-(\S+)/.exec(img.className), key = e ? e[0] : img.complete && img.naturalWidth ? img.currentSrc || img.src : undefined;
  if(key === undefined || VIS3_PIP_OFF.has(key)) return VIS3_PIP_OFF.get(key);
  let off = null; const far = (fx, fy)=> Math.abs(fx) >= .04 || Math.abs(fy) >= .04 ? [fx, fy] : null;
  if(e){ const t = EMOJI_ATLAS && EMOJI_ATLAS[e[1]], q = t && t.off && t.off[e[2]]; if(q) off = far(-q[0], -q[1]); }
  else try{ const N = 48, cv = document.createElement('canvas'); cv.width = N; cv.height = N; const g = cv.getContext('2d', {willReadFrequently: true}); g.drawImage(img, 0, 0, N, N);
    const d = g.getImageData(0, 0, N, N).data; let x0 = N, y0 = N, x1 = -1, y1 = -1;
    for(let y = 0; y < N; y++) for(let x = 0; x < N; x++) if(d[(y * N + x) * 4 + 3] > 60){ if(x < x0) x0 = x; if(x > x1) x1 = x; if(y < y0) y0 = y; if(y > y1) y1 = y; }
    if(x1 >= 0) off = far((x0 + x1 + 1) / 2 / N - .5, (y0 + y1 + 1) / 2 / N - .5); }catch(err){}
  VIS3_PIP_OFF.set(key, off); return off;
}
function eqLogText(ev, nm){
  switch(ev.type){
    case 'equip': return ev.pending ? {cls:'gold', text: TX('ui.eq-log-equip-pending', {unit: nm(ev.defId), item: nm(ev.equipDefId)})} : null;
    case 'equipReady': return {cls:'gold', text: TX('ui.eq-log-equip-ready', {unit: nm(ev.defId), item: nm(ev.equipDefId), a: ev.attack, h: ev.health})};
    case 'equipLaid': return {cls:'', text: TX('ui.eq-log-laid', {side: sideLabel(ev.side), item: nm(ev.equipDefId)})};
    case 'equipDrop': return {cls:'', text: TX('ui.eq-log-drop', {item: nm(ev.equipDefId), unit: nm(ev.fromDefId)})};
    case 'floorSet': return ev.hidden && tiles1Hidden(ev.side === 'B' ? 2 : 1) ? {cls:'', text:''} : ev.once ? {cls:'', text: `${EQ_FLOOR_ICON[ev.kind] || '⚠️'} ${sideLabel(ev.side)}: ${EQ_KIND_NAME[ev.kind]()} 1×`}   : {cls:'', text: ev.rounds == null ? TX('ui.tiles1-log-set-all', {icon: EQ_FLOOR_ICON[ev.kind] || '⚠️', side: sideLabel(ev.side), kind: (EQ_KIND_NAME[ev.kind] || EQ_KIND_NAME.rubble)()}) : TX('ui.eq-log-floor-set', {icon: EQ_FLOOR_ICON[ev.kind] || '⚠️', side: sideLabel(ev.side), kind: (EQ_KIND_NAME[ev.kind] || EQ_KIND_NAME.rubble)(), r: ev.rounds})};
    case 'teleport': return {cls:'', text: `🌀 ${EQ_KIND_NAME.teleport()}: ${ev.moves.map(x=> nm(x.defId)).join(' ⇄ ')}`};
    case 'curseBurst': return {cls:'', text: `🔮 ${nm(ev.defId)}: ${ev.hits.map(x=> `${nm(x.defId)} −${dnLogNum(x.dmg, x)}`).join(', ')}`};
    case 'floorTick': { const icon = EQ_FLOOR_ICON[ev.kind] || '⚠️', unit = nm(ev.defId), kind = (EQ_KIND_NAME[ev.kind] || EQ_KIND_NAME.rubble)();
      if(ev.heal || ev.off || ev.curse || (ev.status && ev.status !== 'wet' && ev.status !== 'confused')) return {cls: ev.heal ? 'heal' : '', text: `${icon} ${kind}: ${unit}${ev.heal ? ' +' + ev.heal : ev.curse ? ' ' + ev.total : ''}`};
      if(ev.action === 'status') return {cls:'', text: ev.status === 'wet' ? TX('ui.tiles1-log-wet', {icon, unit, kind}) : TX('ui.tiles1-log-confused', {icon, unit, kind})};
      if(ev.action === 'wait') return {cls:'', text: TX('ui.tiles1-log-wait', {icon, unit, kind, n: ev.wait})};
      return ev.dmg != null ? {cls:'', text: TX('ui.eq-log-tick-dmg', {icon, unit, n: ev.dmg, kind})} : {cls:'poison', text: TX('ui.eq-log-tick-poison', {icon, unit, n: ev.poison || ev.bleed || 0, kind})}; }
    case 'floorSlide': return {cls:'', text: TX('ui.eq-log-slide', {unit: nm(ev.defId)})};
    case 'floorEnd': return {cls:'', text: ev.why === 'wind' ? TX('ui.tiles1-log-wind', {kind: (EQ_KIND_NAME[ev.kind] || EQ_KIND_NAME.rubble)()}) : TX('ui.eq-log-end', {icon: EQ_FLOOR_ICON[ev.kind] || '⚠️', kind: (EQ_KIND_NAME[ev.kind] || EQ_KIND_NAME.rubble)()})};
  }
  return null;
}
function eqVfx(ev){
  if(ev.type === 'floorTick' && (ev.off || ev.curse || ev.bleed || ev.status)) zoneReplay(ev);
  if(ev.type === 'equipReady'){ const el = boardCardEl(ev.uid); if(el) floatText(el, `⚒️ +${ev.attack}/+${ev.health}`, 'buff'); }
  else if(ev.type === 'floorTick' && ev.dmg > 0){ const el = boardCardEl(ev.uid); if(el) dnFloat(el, ev.dmg, {type: ev.dmgType, mods: ev.mods}); if(ZONE_LOOK[ev.kind]){ zoneFilm(el, ev.kind, 'act'); zoneSnd(ev.kind); } }
  else if(ev.type === 'floorTick' && ZONE_LOOK[ev.kind] && !ev.dmg && !ev.poison) zoneFx('act', ev.kind, boardCardEl(ev.uid), ev);
  else if(ev.type === 'teleport') zoneTeleport(ev);
  else if(ev.type === 'curseBurst'){ zoneFilm(null, 'curse', 'burst', zoneFellAt(ev.uid)); zoneCue('zoneCurse'); ev.hits.forEach(x=> zoneFx('burst', 'curse', boardCardEl(x.uid), x)); }
  else if(ev.type === 'floorTick' && ev.poison > 0){ const el = boardCardEl(ev.uid); if(el) floatText(el, `${EQ_FLOOR_ICON[ev.kind] || ''} ☠${ev.poison}`, 'poison'); }
  else if(ev.type === 'floorSlide'){ const el = boardCardEl(ev.uid); if(el) floatText(el, '⛸️', 'buff'); }
  else if(ev.type === 'floorTick' && (ev.action === 'status' || ev.action === 'wait')){ const el = boardCardEl(ev.uid); if(el) floatText(el, `${EQ_FLOOR_ICON[ev.kind] || ''} ${ev.status === 'wet' ? '💧' : ev.status === 'confused' ? '😵‍💫' : '⏳+' + (ev.wait || 1)}`, 'debuff');
    if(el && ev.kind === 'mud' && ev.action === 'wait'){ cd1MudSplat(el); try{ SoundKit.at(el, ()=> SoundKit.mudSplat()); }catch(e){} } }
  else if(ev.type === 'floorSet' && !(ev.hidden && tiles1Hidden(ev.side === 'B' ? 2 : 1))){ const el = w2CellEl(ev.pid, ev.slot) || boardCardEl((tiles1UnitAt(ev.pid, ev.slot) || {}).uid) || boardCardEl(ev.uid); if(el && fxAtLeast('low') && !ZONE_LOOK[ev.kind]) floatText(el, EQ_FLOOR_ICON[ev.kind] || '⚠️', 'buff'); zoneFx('lay', ev.kind, el, ev); try{ if(!coachSeen.has('zone-' + ev.kind)) markCoachSeen('zone-' + ev.kind); }catch(e){} }
  else if(ev.type === 'floorEnd' && ZONE_LOOK[ev.kind] && ev.why !== 'wind') zoneFx('end', ev.kind, w2CellEl(ev.pid, ev.slot) || boardCardEl((tiles1UnitAt(ev.pid, ev.slot) || {}).uid), ev);
  else if(ev.type === 'floorEnd' && ev.why === 'wind'){ const el = w2CellEl(ev.pid, ev.slot) || boardCardEl((tiles1UnitAt(ev.pid, ev.slot) || {}).uid); if(el && fxAtLeast('low')) floatText(el, '🌬️', 'buff'); try{ SoundKit.swipeTone(); }catch(e){} }
}
function pl1AuraSnap(c){ c = c || {}; return {kinBonus: c.kinBonus || 0, natureBonus: c.natureBonus || 0, packBonus: c.packBonus || 0}; }
function pl1AuraAtk(c){ return c ? (c.kinBonus || 0) + (c.natureBonus || 0) + (c.packBonus || 0) : 0; }
function eq2Snap(c){ c = c || {}; const p = c.parasite; return {diveAloft: c.diveAloft != null ? c.diveAloft : null, diveMode: c.diveMode || null  , equipment: c.equipment || null, equipOn: !!c.equipOn, equipDur: c.equipDur != null ? c.equipDur : null, equipLives: c.equipLives != null ? c.equipLives : null  , tempHpR: c.tempHpR || 0, baseHp: c.baseHp != null ? c.baseHp : null,
  parasite: p ? {uid: p.uid, defId: p.defId, atk: p.atk || 0, hp: p.hp || 0, maxHp: p.maxHp || 0, wait: p.wait || 0} : null}; }
function eq2HpBarHTML(c, d){
  if(!VIS3_UNIT_HPBAR) return '';
  const p = eq2HpParts(c, d); if(!(p.bonus > 0) && !(p.temp > 0)) return '';
  const pc = x=> (Math.max(0, x) / p.total * 100).toFixed(1) + '%';
  const tip = [TX('ui.eq2-hp-line', {hp: p.hp, max: p.max}), p.bonus > 0 ? TX('ui.eq2-hp-bonus', {n: p.bonus}) : '', p.temp > 0 ? TX('ui.eq2-hp-temp', {n: p.temp}) : ''].filter(Boolean).join(' · ');
  return `<span class="eq2-hpbar" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}"><i class="eq2-hb-base" style="width:${pc(Math.min(p.hp, p.base))}"></i><i class="eq2-hb-bonus" style="width:${pc(p.hp - p.base)}"></i><i class="eq2-hb-temp" style="width:${pc(p.temp)}"></i></span>`;
}
function eq2MarksHTML(pid, c){
  if(!c || c.uid == null) return ''; const defs = getCardDefs(), d = defs[c.defId] || {}; let out = '';
  if(c.equipment){ const e = defs[c.equipment] || {}, max = eq2DurMax(c.equipment), dur = c.equipDur != null ? c.equipDur : max, g = eqGrantText((e.equip || {}).grant);
    const tip = (c.equipOn ? TX('ui.eq-equipped', {name: e.name || c.equipment, a: e.attack || 0, h: e.health || 0, grant: g ? ', ' + g : ''}) : TX('ui.eq-equipping', {name: e.name || c.equipment})) + ' ' + TX('ui.eq2-dur', {n: dur, max});
    const lmax = eqHardyOf(e), lv = c.equipLives != null ? c.equipLives : lmax;
    const rings = lmax > 1 ? `<span class="e10-rings" aria-hidden="true" style="display:block; line-height:1; font-size:7px; color:#ffd56a; letter-spacing:-1px;">${'◯'.repeat(Math.max(0, lv))}</span>` : '';
    out += `<span class="eq-under${c.equipOn ? '' : ' is-equipping'}${dur <= 1 ? ' is-worn' : ''}" title="${escapeAttr(tip + (lmax > 1 ? ' ' + TX('ui.e10-hardy-left', {n: lv, max: lmax}) : ''))}">${rings}${e.icon || '⚒️'}${eq2PipsHTML(dur, max)}</span>`; }
  out += eq2HpBarHTML(c, d);
  if(c.diveAloft != null) out += en7DiveMarksHTML(c);
  if(c.parasite){ const pd = defs[c.parasite.defId] || {};
    out += `<span class="eq2-para" title="${escapeAttr(TX('ui.eq2-para-tip', {name: pd.name || c.parasite.defId, a: c.parasite.atk, h: c.parasite.hp}))}">${pd.icon || '🪱'}<small>${c.parasite.atk}</small></span>`; }
  const m = matchState; if(m && pid != null && pid !== viewerHandPid(m)) out += `<span class="eq2-para-drop" data-parauid="${c.uid}" title="${escapeAttr(TX('ui.eq2-para-target'))}" aria-hidden="true"></span>`;
  return `<span class="eq2-marks" data-eq2pid="${pid}">${out}</span>`;
}
function eq2Refresh(uid){
  const m = matchState; if(!m || uid == null) return; const el = boardCardEl(uid); const old = el && el.querySelector(':scope > .eq2-marks'); if(!old) return;
  const rc = m.replayCards && m.replayCards[uid], src = rc || eqLiveUnit(m, uid); if(!src) return;
  const pid = Number(old.getAttribute('data-eq2pid'));
  try{ old.outerHTML = eq2MarksHTML(pid, Object.assign({}, src, {uid, defId: src.defId})); }catch(e){}
  pl2SeatHpBar(el);
}
function pl2SeatHpBar(el){
  try{
    if(!el || !el.matches('.board-card.is-flying, .board-card.is-floating')) return;
    const body = el.querySelector(':scope > .fly-body'); if(!body) return;
    const nu = el.querySelector(':scope > .eq2-marks > .eq2-hpbar'), cur = body.querySelector(':scope > .eq2-hpbar');
    if(!nu){ if(cur) cur.remove(); return; }
    if(cur && cur.children.length === nu.children.length){
      [...nu.children].forEach((ch, i)=>{ cur.children[i].style.width = ch.style.width; });
      cur.title = nu.title; cur.setAttribute('aria-label', nu.getAttribute('aria-label') || ''); nu.remove(); return; }
    if(cur) cur.remove(); body.appendChild(nu);
  }catch(e){}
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
function eng32Tilt(uid){ const u = Math.abs(Math.round(Number(uid) || 0)); return u % ENG32_TILTS.length; }
function eng32DiveToggle(el, on, mode, uid){ if(!el) return; const t = eng32Tilt(uid);
  el.classList.toggle('en7-aloft', !!on && mode !== 'tide' && mode !== 'ground'); el.classList.toggle('en7-under', !!on && mode === 'tide'); el.classList.toggle('eng32-ground', !!on && mode === 'ground');
  ENG32_TILTS.forEach((x, i)=> el.classList.toggle('eng32-t' + i, !!on && mode === 'ground' && i === t)); }
function en7Vfx(ev){
  if(!ev || !matchState) return; const fl = (el, t, cls)=>{ if(el) try{ floatText(el, t, cls); }catch(e){} };
  if(ev.type === 'diveRise'){ const rc = en7Rc(ev.uid); if(rc){ rc.diveAloft = 1; rc.diveMode = ev.mode; }
    const el = en7SyncEl(ev.uid, true, ev.mode), t = en7Tile(el); if(!el) return;
    if(ev.mode === 'tide'){ en7Anim(t, [{top:'0px', opacity:1}, {top:'-6px', opacity:1, offset:.3}, {top:'18px', opacity:.75}], 520);   try{ SoundKit.splash && SoundKit.splash(); }catch(e){}
      if(hasGsap() && fxAtLeast('low') && !reducedMotion()){ const c = en2Ctr(el); en2Ring(c.x, c.y + c.h * .3, c.w); } fl(el, TX('ui.en7-float-under'), 'quick'); }
    else if(ev.mode === 'ground'){ const deg = ENG32_TILTS[eng32Tilt(ev.uid)]; en7Anim(t, [{top:'0px', transform:'none'}, {top:'-6px', transform:'scale(1.02)', offset:.3}, {top:'0px', transform:'scale(.96) rotate(' + deg + 'deg)'}], 460); fl(el, TX('ui.eng32-float-ground'), 'quick'); }
    else { en7Anim(t, [{top:'0px', transform:'none'}, {top:'4px', transform:'scale(.97)', offset:.2}, {top:'-30px', transform:'none'}], 560); try{ featherBurst(el); SoundKit.featherFlutter(); }catch(e){} fl(el, TX('ui.en7-float-aloft'), 'quick'); }
    return; }
  if(ev.type === 'diveLand'){ const rc = en7Rc(ev.uid); if(rc) rc.diveAloft = null; const el = en7SyncEl(ev.uid, false, ev.mode);
    en7Anim(en7Tile(el), ev.mode === 'tide' ? [{top:'18px', opacity:.75}, {top:'0px', opacity:1}] : ev.mode === 'ground' ? [{transform:'scale(.96) rotate(' + ENG32_TILTS[eng32Tilt(ev.uid)] + 'deg)'}, {transform:'none'}] : [{top:'-30px'}, {top:'0px'}], 360); fl(el, TX('ui.en7-float-land'), 'faded'); return; }
  if(ev.type === 'evaded' && (ev.reason === 'aloft' || ev.reason === 'under')){ fl(boardCardEl(ev.targetUid), TX('ui.en7-float-miss'), 'quick'); return; }
  if(ev.type === 'evaded' && ev.reason === 'ritual') return;
  if(ev.type === 'parasiteAttach' && ev.bloom){ const from = boardCardEl(ev.fromUid), to = boardCardEl(ev.targetUid);
    try{ SoundKit.bloomTone && SoundKit.bloomTone(); }catch(e){}
    if(from && to && fxAtLeast('low') && !reducedMotion()) try{ spawnProjectile(from, to, (getCardDefs()[ev.defId] || {}).icon || '🪱'); }catch(e){}
    setTimeout(()=> fl(boardCardEl(ev.targetUid), '🌸 +1/+1', 'buff'), 260); }
}
function en7LogText(ev, nm){
  if(ev.type === 'diveRise') return {cls:'', text: TX(ev.mode === 'tide' ? 'ui.en7-log-under' : ev.mode === 'ground' ? 'ui.eng32-log-ground' : 'ui.en7-log-aloft', {unit: nm(ev.defId)})};
  if(ev.type === 'diveLand') return {cls:'', text: TX('ui.en7-log-land', {unit: nm(ev.defId)})};
  if(ev.type === 'dive' && ev.strike){ const b = ev.bonus > 0;
    return {cls:'', text: ev.targetDefId ? TX(b ? 'ui.eq2-log-dive' : 'ui.eng32-log-dive0', {unit: nm(ev.attDefId), target: nm(ev.targetDefId), n: ev.bonus}) : TX(b ? 'ui.en7-log-strike-none' : 'ui.eng32-log-dive0-bramble', {unit: nm(ev.attDefId), n: ev.bonus})}; }
  if(ev.type === 'evaded' && (ev.reason === 'aloft' || ev.reason === 'under')) return {cls:'', text: TX('ui.en7-log-miss', {att: nm(ev.attDefId), unit: nm(ev.targetDefId)})};
  if(ev.type === 'evaded' && ev.reason === 'ritual') return {cls:'', text: TX('ui.rc1-log-ritual', {att: nm(ev.attDefId), unit: nm(ev.targetDefId)})};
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
function giVfx(ev){
  if(!ev || !matchState) return; const m = matchState;
  const fl = (el, txt, cls)=>{ if(el) try{ floatText(el, txt, cls); }catch(e){} };
  const snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} };
  const rcOf = u=> m.replayCards && u != null ? m.replayCards[u] : null;
  const refresh = u=>{ try{ updateCardStatusDisplay(u); }catch(e){} };
  if(ev.type === 'statusFx' && ev.kind === 'detonate'){ const rc = rcOf(ev.targetUid), u = ev.targetUid, ticks = Array.isArray(ev.ticks) ? ev.ticks : [ev.amount || 0];
    if(rc){ rc.hp = Math.max(0, (rc.hp || 0) - (ev.amount || 0)); rc.poison = ev.left != null ? ev.left : 0; }
    try{ updateCardHpDisplay(u); }catch(e){} snd('boom');
    ticks.forEach((d, i)=> setTimeout(()=>{ fl(boardCardEl(u), `🎆 ${d}`, 'poison'); try{ if(i) SoundKit.bubble(); }catch(e){} }, i * ((()=>{ try{ return reducedMotion(); }catch(e){ return true; } })() ? 0 : 240)));
    refresh(u); return; }
  if(ev.type === 'statusFx' && ev.kind === 'wetChain'){ const uids = ev.uids || [], dm = ev.dmgs || [];
    uids.forEach((u, i)=>{ const rc = rcOf(u); if(rc) rc.hp = Math.max(0, (rc.hp || 0) - (dm[i] || 0)); try{ updateCardHpDisplay(u); }catch(e){} fl(boardCardEl(u), `${ev.arc && !ev.wet ? '⚡' : '⚡💧'} ${dm[i] || 0}`, 'debuff'); });
    try{ const from = boardCardEl(ev.fromUid), to = uids.map(boardCardEl).filter(Boolean); if(window.FX && FX.V && FX.V.owns && FX.V.owns(ev)){   }
      else if(from && to.length && !reducedMotion() && window.SkillFX && SkillFX.lightning) SkillFX.lightning(from, to, {}); else SoundKit.shockTone && SoundKit.shockTone(); }catch(e){}
    return; }
  if(ev.type === 'statusFx' && ev.kind === 'warningColours'){ (ev.uids || []).forEach(u=> fl(boardCardEl(u), '⚠️', 'debuff')); snd('poisonApply'); return; }
  if(ev.type === 'statusFx' && ev.kind === 'wcAvoid'){ fl(boardCardEl(ev.attUid), '⚠️', 'faded'); return; }
  if(ev.type === 'statusFx' && ev.kind === 'proliferate'){ const rc = rcOf(ev.targetUid); if(rc) rc.poison = ev.total != null ? ev.total : (rc.poison||0) + 1; fl(boardCardEl(ev.targetUid), '🧫 +1☠', 'poison'); snd('poisonApply'); refresh(ev.targetUid); return; }
  if(ev.type === 'statusFx' && ev.kind === 'brittle'){ const rc = rcOf(ev.targetUid); if(rc) rc.brittle = Math.max(rc.brittle||0, ev.amount||1); fl(boardCardEl(ev.targetUid), TX('ui.float-brittle'), 'debuff'); snd('freezeChime'); refresh(ev.targetUid); return; }
  if(ev.type === 'statusEnd' && ev.status === 'brittle'){ const rc = rcOf(ev.uid); if(rc) rc.brittle = 0; refresh(ev.uid); return; }
  if(ev.type === 'fieldBreak'){ fl(boardCardEl(ev.uid), TX('ui.float-field-break'), 'quick'); snd(SoundKit.fieldSnap ? 'fieldSnap' : 'swipeTone'); return; }
  if(ev.type === 'fieldTick' && ev.field === 'sporeCloud'){ snd('sleepTone'); return; }
  if(ev.type === 'statusFx' && ev.field === 'sporeCloud' && ev.kind === 'sleep'){ try{ sporePuffVfx(boardCardEl(ev.targetUid)); }catch(e){} }
  if(ev.type === 'fieldTick' && ev.field === 'thunderstorm'){ snd('boom'); const bf = document.getElementById('battlefieldEl'); if(bf && !reducedMotion() && fxAtLeast('low')){ bf.classList.remove('erupt-rumble'); void bf.offsetWidth; bf.classList.add('erupt-rumble'); setTimeout(()=> bf.classList.remove('erupt-rumble'), 700); } return; }
  if(ev.type === 'fieldTick' && ev.field === 'tangledRoots'){ snd('curse'); return; }
  if(ev.type === 'fieldTick' && ev.field === 'graspingBriars'){ snd('curse'); return; }
  if(ev.type === 'fieldTick' && ev.field === 'quicksand'){ snd('thud'); return; }
  if(ev.type === 'fieldTick' && ev.field === 'quicksandSink'){ const el = boardCardEl(ev.uid), rc = rcOf(ev.uid); if(rc) rc.hp = 0; fl(el, TX('ui.qs-float'), 'debuff');
    if(el && !reducedMotion()){ el.classList.remove('qs-sink'); void el.offsetWidth; el.classList.add('qs-sink'); } try{ updateCardHpDisplay(ev.uid); }catch(e){} return; }
  if(ev.type === 'statusFx' && ev.kind === 'sunder'){ fl(boardCardEl(ev.targetUid), '🪓', 'debuff'); snd('konk'); return; }
  if(ev.type === 'statusFx' && ev.kind === 'dismantle'){ fl(boardCardEl(ev.attUid), ev.ok ? '🧰✓' : '🧰✗', ev.ok ? 'buff' : 'faded'); return; }
}
function giStatusBadges(c, badges){
  try{ const qn = qsSinkN(c); if(qn) badges.push(`<span class="abadge qs-pip" title="${escapeAttr(TX('ui.qs-pip-tip', {n: qn}))}">⏬</span>`); }catch(e){}
  if(c.brittle > 0) badges.push(`<span class="abadge brittle" title="${escapeAttr(TX('ui.brittle-tip', {n: c.brittle}))}">🪟${c.brittle}</span>`);
  const e = ((getCardDefs()[c.defId] || {}).effects) || {};
  if(e.prayerWard && (c.prayerTokens||0) > 0) badges.push(`<span class="abadge prayer-ward" title="${escapeAttr(TX('ui.prayer-ward-tip', {n: numOr(e.prayerWard, 1)}))}">🧿${numOr(e.prayerWard, 1)}</span>`);
}
function qsSinkN(c){ if(!c || !(c.hp > 0) || !matchState || matchState.over) return 0; const fr = matchFieldRules(matchState) || {}; if(!fr.quicksand) return 0;
  const n = fr.quicksand === true ? 2 : (Number(fr.quicksand) > 0 ? Number(fr.quicksand) : 2); if(c.hp >= n) return 0;
  const d = getCardDefs()[c.defId] || {}, e = d.effects || {}; if(e.flying || (Array.isArray(d.archetypes) && d.archetypes.includes('Structure')) || d.type === 'Structure' || d.cardType === 'structure') return 0; return n; }
function field3LogText(ev, nm){
  if(!ev || ev.field !== 'funkySpores' && ev.field !== 'icefall' && ev.field !== 'icefallHit') return null;
  if(ev.type === 'fieldTick'){
    if(ev.field === 'icefall') return {cls:'', text:TX('ui.f3-log-icefall')};
    if(ev.field === 'icefallHit') return {cls:'', text:TX('ui.f3-log-icefall-hit', {name: nm(ev.defId), n: dnLogNum(ev.dmg, ev)})};
    return ev.uid == null ? {cls:'', text:TX('ui.f3-log-funky')} : {cls:'poison', text:TX('ui.f3-log-spore-green', {name: nm(ev.defId)})}; }
  if(ev.type === 'statusFx') return {cls:'', text: ev.kind === 'wakeful' ? TX('ui.c3-log-wakeful', {name: nm(ev.targetDefId)}) : TX(ev.kind === 'sleep' ? 'ui.f3-log-spore-blue' : 'ui.f3-log-spore-pink', {name: nm(ev.targetDefId)})};
  return null;
}
function field3Vfx(ev){
  if(!ev || ev.type !== 'fieldTick' || !matchState) return; const m = matchState, rc = ev.uid != null && m.replayCards ? m.replayCards[ev.uid] : null;
  if(ev.field === 'funkySpores' && ev.uid == null){ try{ if(fxAtLeast('low')) Songbook.warp(window.FX && FX.V ? FX.V.FUNKY_WARP_MS : 900); }catch(e){} try{ funkyBanner(); }catch(e){} return; }
  if(ev.field === 'funkySpores'){ const el = boardCardEl(ev.uid); if(rc) rc.poison = ev.total != null ? ev.total : (rc.poison||0) + 1;
    if(el) try{ floatText(el, TX('ui.en7-float-poison', {n: 1}), 'poison'); SoundKit.poisonApply(); if(window.FX && FX.V && !reducedMotion()) FX.V.fieldMark(el, {kind:'poison', level: fxAtLeast('med') ? 'high' : 'low'}); }catch(e){}
    try{ updateCardStatusDisplay(ev.uid); }catch(e){} return; }
  if(ev.field === 'icefall'){ try{ SoundKit.iceFall ? SoundKit.iceFall() : SoundKit.freezeChime(); }catch(e){} const cards = (ev.uids || []).map(u=> boardCardEl(u)).filter(Boolean);
    if(cards.length && !reducedMotion() && fxAtLeast('low') && window.FX && FX.A && FX.A.landslide) try{ FX.A.landslide(cards, {host: document.getElementById('battlefieldEl'), ice: true}); }catch(e){} return; }
  if(ev.field === 'icefallHit'){ const el = boardCardEl(ev.uid); if(rc && ev.dmg > 0) rc.hp = Math.max(0, (rc.hp||0) - ev.dmg); try{ updateCardHpDisplay(ev.uid); }catch(e){}
    if(el) try{ dnFloat(el, ev.dmg, {type:'cold', mods: ev.mods}); shakeEl(el); }catch(e){} }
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
function sk2Val(c, k){ if(!c) return 0; if(k in c) return Number(c[k]) || 0; const rc = matchState && matchState.replayCards && matchState.replayCards[c.uid]; return rc ? (Number(rc[k]) || 0) : 0; }
function sk2StatusBadges(c, badges){
  const e = ((getCardDefs()[c.defId] || {}).effects) || {};
  const b = sk2Val(c, 'sk2Berries'), sc = sk2Val(c, 'sk2Scavenge'), sv = sk2Val(c, 'sk2Salvage');
  if(b > 0) badges.push(`<span class="abadge sk2-berries" title="${escapeAttr(n1BerryTip(c, b))}">🫐${b}</span>`);
  if(sc > 0) badges.push(`<span class="abadge sk2-scavenge" title="${escapeAttr(TX('ui.sk2-scavenge-tip', {n: sc, m: sk2ScavengeEvery(e)}))}">🦝${sc}</span>`);
  if(sv > 0) badges.push(`<span class="abadge sk2-salvage" title="${escapeAttr(TX('ui.sk2-salvage-tip', {n: sv, m: sk2SalvageEvery(e)}))}">🏚️${sv}</span>`);
}
function sk2LogText(ev, nm){
  if(!ev) return null;
  if(ev.type === 'sk2'){ const name = nm(ev.defId);
    if(ev.kind === 'harvest') return {cls:'gold', text: ev.forced ? TX('ui.sk2-log-harvest-forced', {name, n: ev.amount}) : TX('ui.sk2-log-harvest', {name, n: ev.amount})};
    if(ev.kind === 'pickpocket') return {cls:'', text:TX('ui.sk2-log-pickpocket', {name, n: ev.amount, target: nm(ev.targetDefId)})};
    if(ev.kind === 'pickpocketRes') return {cls:'gold', text:TX('ui.sk2-log-pickpocket-res', {name, list: sk2ResList(ev.taken)})};
    if(ev.kind === 'sabotage') return {cls:'', text:TX('ui.sk2-log-sabotage', {name, list: sk2ResList(ev.lost)})};
    if(ev.kind === 'arson') return {cls:'', text:TX('ui.sk2-log-arson', {name, n: ev.amount})};
    if(ev.kind === 'plunder') return {cls:'gold', text:TX(ev.res === 'lumber' ? 'ui.econ-log-plunder-lumber' : 'ui.econ-log-plunder', {name, n: ev.amount})};
    if(ev.kind === 'fortify') return {cls:'', text:TX('ui.sk2-log-fortify', {name})};
    if(ev.kind === 'noRoom') return {cls:'', text:TX('ui.sk2-log-no-room', {name})};
    if(ev.kind === 'disarmFull') return {cls:'', text:TX('ui.sk2-log-disarm-full', {name})};
    if(ev.kind === 'disarm') return {cls:'gold', text: ev.lone ? TX('ui.sk2-log-disarm', {name, item: nm(ev.equipDefId)}) : TX('ui.sk2-log-disarm-from', {name, item: nm(ev.equipDefId), target: nm(ev.targetDefId)})};
    if(ev.kind === 'pay') return {cls:'', text:TX('ui.sk2-log-pay', {name, list: sk2ResList(ev.price)})};
    if(ev.kind === 'cantPay') return {cls:'', text:TX('ui.sk2-log-cant-pay', {name, list: sk2ResList(ev.price)})};
    return null; }
  if(ev.type === 'statusFx' && (ev.kind === 'sk2Scavenge' || ev.kind === 'sk2Salvage')){ const name = nm(ev.attDefId), stone = ev.kind === 'sk2Salvage';
    if(ev.gain > 0) return {cls:'gold', text: stone ? TX('ui.sk2-log-salvage-stone', {name, n: ev.gain}) : TX('ui.sk2-log-scavenge-lumber', {name, n: ev.gain})};
    return {cls:'', text: stone ? TX('ui.sk2-log-salvage', {name, total: ev.total}) : TX('ui.sk2-log-scavenge', {name, total: ev.total})}; }
  if(ev.type === 'equipLaid' && ev.forged) return {cls:'', text:TX('ui.sk2-log-forge', {name: nm(ev.byDefId), item: nm(ev.equipDefId)})};
  if(ev.type === 'statusFx' && ev.kind === 'transform') return {cls:'gold', text: ev.name && ev.name !== 'lycanthropy' && TRANSFORM_ICON[ev.name] ? TX('ui.log-tf-named', {name: nm(ev.attDefId), title: transformPresetName(ev.name)}) : TX('ui.log-transform', {name: nm(ev.attDefId)})};
  if(ev.type === 'crown'){ const who = ev.defId ? nm(ev.defId) : '', from = ev.fromDefId ? nm(ev.fromDefId) : '';
    if(ev.kind === 'take') return {cls:'gold', text:TX('ui.log-crown-take', {name: who})};
    if(ev.kind === 'drop') return {cls:'', text: who ? TX('ui.log-crown-drop', {name: who}) : TX('ui.log-crown-drop-gone')};
    if(ev.kind === 'pickup') return {cls:'gold', text:TX('ui.log-crown-pickup', {name: who})};
    if(ev.kind === 'liege') return {cls:'gold', text:TX('ui.log-crown-liege', {name: who})};
    if(ev.kind === 'steal') return {cls:'gold', text:TX('ui.log-crown-steal', {name: who, from})};
    if(ev.kind === 'fade') return {cls:'gold', text:TX('ui.log-crown-fade', {n: ev.gold || 0})};
    return null; }
  if(ev.type === 'gold' && ev.why === 'bounty') return {cls:'gold', text:`🪙 ${EQ_KIND_NAME.bounty()}: ${nm(ev.fromDefId)} → ${sideLabel(ev.side)} +${ev.amount} 🪙`};
  if(ev.type === 'gold') return ev.why === 'tribute' ? {cls:'gold', text:TX('ui.log-tribute', {name: nm(ev.defId), n: ev.amount})} : ev.defId ? {cls:'gold', text:TX('ui.log-econ-gold', {name: nm(ev.defId), n: ev.amount})} : null;
  if(ev.type === 'statusFx' && ev.kind === 'sk2Berry') return {cls:'', text:TX('ui.sk2-log-berry', {name: nm(ev.attDefId), total: ev.total})};
  if(ev.type === 'statusFx' && (ev.kind === 'sk2BerryEat' || ev.kind === 'n1Berry' || ev.kind === 'n1Parcel')) return {cls:'', text:''};
  if(ev.type === 'revenge') return {cls:'', text:TX('ui.n1-log-revenge', {name: nm(ev.attDefId), target: nm(ev.targetDefId), n: ev.dmg})};
  if(ev.type === 'heal' && ev.cause === 'repair') return {cls:'heal', text:TX('ui.sk2-log-repair', {name: nm(ev.attDefId), target: nm(ev.targetDefId), n: ev.amount})};
  if(ev.type === 'heal' && ev.cause === 'forage') return {cls:'heal', text:TX('ui.sk2-log-forage', {name: nm(ev.attDefId), target: nm(ev.targetDefId), n: ev.amount})};
  if(ev.type === 'rebuild' && ev.repair) return {cls:'heal', text:TX('ui.sk2-log-repair-bramble', {name: nm(ev.defId), n: ev.amount})};
  if(ev.type === 'skipTurn' && ev.reason === 'milling') return {cls:'', text:TX('ui.sk2-log-mill-holds', {name: nm(ev.defId)})};
  return null;
}
function sk2Vfx(ev){
  if(ev && ev.type === 'revenge' && matchState) return n1RevengeVfx(ev);
  if(ev && ev.type === 'statusFx' && (ev.kind === 'n1Berry' || ev.kind === 'n1Parcel') && matchState){ const rc = matchState.replayCards && matchState.replayCards[ev.attUid]; if(rc) rc.sk2Berries = ev.total || 0; try{ updateCardStatusDisplay(ev.attUid); }catch(e){} return; }
  if(!ev || !matchState) return; const m = matchState;
  const fl = (el, txt, cls)=>{ if(el) try{ floatText(el, txt, cls); }catch(e){} };
  const snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} };
  const rcOf = u=> m.replayCards && u != null ? m.replayCards[u] : null;
  const refresh = u=>{ try{ updateCardStatusDisplay(u); }catch(e){} };
  if(ev.type === 'statusFx' && (ev.kind === 'sk2Scavenge' || ev.kind === 'sk2Salvage' || ev.kind === 'sk2Berry' || ev.kind === 'sk2BerryEat')){
    const fld = ev.kind === 'sk2Scavenge' ? 'sk2Scavenge' : ev.kind === 'sk2Salvage' ? 'sk2Salvage' : 'sk2Berries', u = ev.attUid, rc = rcOf(u); if(rc) rc[fld] = ev.total || 0;
    const el = boardCardEl(u);
    if(ev.kind === 'sk2BerryEat') fl(el, '🫐 → 💚', 'heal');
    else if(ev.gain > 0){ fl(el, `+${ev.gain}${ev.res === 'stone' ? '🪨' : '🪵'}`, 'gold'); snd('coin'); }
    else fl(el, `${ev.kind === 'sk2Berry' ? '🫐' : ev.kind === 'sk2Salvage' ? '🏚️' : '🦝'} +${ev.amount || 1}`, 'buff');
    refresh(u); return; }
  if(ev.type !== 'sk2') return;
  const el = boardCardEl(ev.uid);
  if(ev.kind === 'harvest'){ fl(el, `🌽 +${ev.amount}🪵`, 'gold'); snd('coin'); return; }
  if(ev.kind === 'pickpocket'){ const tr = rcOf(ev.targetUid), me = rcOf(ev.uid); (ev.taken || []).forEach(t=>{ if(tr) tr[t.key] = t.left; if(me) me[t.key] = t.total; });
    fl(el, `👛 +${ev.amount}`, 'gold'); refresh(ev.uid); refresh(ev.targetUid); snd('coin'); return; }
  if(ev.kind === 'pickpocketRes'){ const from = hqTileEl(ev.targetSide); if(from && el){ try{ spawnProjectile(from, el, '🪵'); }catch(e){} } fl(el, `👛 +${ev.amount}`, 'gold'); snd('coin'); return; }
  if(ev.kind === 'sabotage'){ fl(hqTileEl(ev.targetSide), `🪫 −${ev.amount}`, 'debuff'); snd('curse'); return; }
  if(ev.kind === 'arson'){ fl(hqTileEl(ev.targetSide), `🔥 −${ev.amount}🪵`, 'debuff'); snd('curse'); return; }
  if(ev.kind === 'plunder'){ const from = hqTileEl(ev.targetSide); if(from && el && !(window.FX && FX.H && FX.H.plunderCoins && fxAtLeast('med') && !reducedMotion())  ){ try{ spawnProjectile(from, el, '🪙'); }catch(e){} } fl(el, `🏴‍☠️ +${ev.amount}🪙`, 'gold'); snd('coin'); return; }
  if(ev.kind === 'fortify'){ fl(el, '🏰', 'quick'); return; }
  if(ev.kind === 'pay'){ fl(el, '−' + (ev.price || []).map(x=> x.n + (x.res === 'stone' ? '🪨' : x.res === 'metal' ? '🔩' : '🪵')).join(' '), 'debuff'); return; }
  if(ev.kind === 'cantPay' || ev.kind === 'noRoom' || ev.kind === 'disarmFull'){ fl(el, '🚫', 'quick'); return; }
  if(ev.kind === 'disarm'){ fl(el, '🫴 ' + ((getCardDefs()[ev.equipDefId] || {}).icon || '⚒️'), 'gold'); snd(SoundKit.pocketSnatch ? 'pocketSnatch' : 'swipeTone');
    const rc = rcOf(ev.targetUid); if(rc){ rc.equipment = null; rc.equipOn = false; rc.equipping = 0; if(ev.atk != null) rc.atk = ev.atk; if(ev.hp != null) rc.hp = ev.hp; if(ev.maxHp != null) rc.maxHp = ev.maxHp; try{ updateCardAtkDisplay(ev.targetUid); updateCardHpDisplay(ev.targetUid); }catch(e){} refresh(ev.targetUid); } return; }
}
function w2LogText(ev, nm){
  { const d = devilPayLogText(ev, nm); if(d) return d; }
  if(ev.type === 'statusFx'){
    const t = nm(ev.targetDefId), a = nm(ev.attDefId);
    switch(ev.kind){
      case 'venom': return {cls:'poison', text:`${a}'s venom gets into ${t} (+${ev.amount} ☠) 🦂`};
      case 'thanatosis': return {cls:'', text: TX('ui.eng33-log-thanatosis', {name: t})};
      case 'thanatosisWake': return {cls:'', text: TX('ui.eng33-log-wake', {name: t, n: ev.hp || 1})};
      case 'constrict': return {cls:'', text: TX('ui.eng36-log-constrict', {a, t, n: ev.strangle || 0})};
      case 'eng36Resist': return {cls:'', text: TX(ev.immune ? 'ui.eng36-log-immune' : 'ui.eng36-log-resist', {name: t, status: TX('ui.eng36-st-' + ev.status)})};
      case 'poisonous': return {cls:'poison', text: TX('ui.eng33-log-poisonous', {name: a, t, n: ev.amount || 0})};
      case 'toxin': return {cls:'poison', text:`${a} leaves Toxin in ${t} (+${ev.amount}, ${ev.total} in all; it never wears off) ☣️`};
      case 'weaken': return {cls:'', text:`🪓 ${a} weakens ${t}: −${ev.amount} Attack for good`};
      case 'wilting': return {cls:'', text:`${t} wilts: −${ev.amount} Attack 🥀`};
      case 'tangled': return {cls:'', text: TX('ui.eng9-log-tangled', {a, t, n: ev.amount||1})};
      case 'poison': if(ev.via === 'barbs') return {cls:'poison', text: TX('ui.eng9-log-barbs', {a, t, n: ev.amount||0})}; break;
      case 'bound': return {cls:'', text: ev.strangle ? `${a} wraps ${t} up: Bound, and squeezed for ${ev.strangle} next round 🪢` : `${a} tangles ${t}: Bound for ${ev.amount} round${ev.amount === 1 ? '' : 's'} 🪢`};
      case 'cure': if(ev.wound) return {cls:'heal', text:`${a} cures ${t} (🩹) 💊`}; return {cls:'heal', text:`${a} cures ${t}${ev.poison ? ` (−${ev.poison} ☠` : ' ('}${ev.bleed ? `${ev.poison ? ', ' : ''}−${ev.bleed} 🩸` : ''}) 💊`};
      case 'wound': return {cls:'', text: TX('ui.m1e-log-wound', {a, t, n: ev.amount||1, s: (ev.amount||1) === 1 ? '' : 's'})};
      case 'taunted': return {cls:'', text:`${a} taunts ${t}: it has to attack the ${(getCardDefs()[ev.attDefId] || {}).name || 'taunter'} 📢`};
      case 'reachAim': return {cls:'', text: TX('ui.eng37-log-reach', {a, t})};
      case 'bludgeon': return {cls:'', text:`${a} bludgeons ${t}${ev.atkLost ? ': −1 Attack' : ''}${ev.broke ? `${ev.atkLost ? ',' : ':'} its ${w2BrokeName(ev.broke)} is broken` : ''} 🔨`};
      case 'shed': if(ev.molt) return {cls:'heal', text:`${nm(ev.attDefId)} molts: +${ev.amount}/+${ev.amount}, and +1 Wait while the new shell hardens 🦀`}; break;
    }
    return null;
  }
  switch(ev.type){
    case 'toxinTick': return {cls:'poison', text:`☣️ ${nm(ev.defId)} takes ${dnLogNum(ev.dmg, ev)} from Toxin.`};
    case 'strangleTick': return {cls:'', text:`🪢 ${nm(ev.defId)} is squeezed for ${dnLogNum(ev.dmg, ev)}.`};
    case 'hazardSet': return ev.hidden && tiles1Hidden(ev.bySide === 'B' ? 2 : 1) ? {cls:'', text:''} : {cls:'', text: ev.kind === 'trap' ? TX('ui.tiles1-log-trap-set', {who: ev.srcDefId ? nm(ev.srcDefId) : sideLabel(ev.bySide || ev.side), n: ev.n}) : TX('ui.tiles1-log-scorch-set', {unit: nm(ev.srcDefId), n: ev.n})};
    case 'hazardSprung': return {cls:'', text: ev.kind === 'trap' ? TX('ui.tiles1-log-trap-sprung', {unit: nm(ev.defId), dmg: dnLogNum(ev.dmg, ev)}) : TX('ui.tiles1-log-scorch-sprung', {unit: nm(ev.defId), dmg: dnLogNum(ev.dmg, ev)})};
    case 'poisonGas': return {cls:'poison', text:`😷 ${nm(ev.defId)} lets out a poison gas: ${ev.hits.length} enemy unit${ev.hits.length === 1 ? '' : 's'} +${ev.n} ☠.`};
    case 'absoluteZero': return {cls:'', text:`🧊 Absolute Zero! ${nm(ev.defId)} freezes ${ev.hits.length} enemy unit${ev.hits.length === 1 ? '' : 's'} for the round.`};
    case 'nova': return {cls:'', text:`🔮 ${nm(ev.defId)} bursts into a Nova: ${ev.n} magic damage to every enemy unit.`};
    case 'evaded': if(ev.reason === 'invisible') return {cls:'', text:`${nm(ev.attDefId)} can't find the invisible ${nm(ev.targetDefId)}. 🫥`}; if(ev.reason === 'playingDead') return {cls:'', text: TX('ui.eng33-log-miss-playing-dead', {a: nm(ev.attDefId), t: nm(ev.targetDefId)})}; break;
    case 'spawn': if(ev.kind === 'lupus') return {cls:'gold', text:TX('ui.lupus-log')}; if(ev.kind === 'crystal') return {cls:'', text:`💎 ${nm(ev.defId)} forms where it fell.`}; if(ev.kind === 'relic') return {cls:'', text:TX('ui.relic-log', {name: nm(ev.defId)})}; break;
    case 'statusEnd': if(ev.status === 'invisible' && ev.attacked) return {cls:'', text:`${nm(ev.defId)} attacks and gives itself away. 🫥`}; break;
  }
  return null;
}
function s17LogText(ev, nm){
  if(ev.type === 'reflectShot') return {cls:'', text: ev.fireball ? `🪞 ${nm(ev.defId)} reflects the fireball back!` : ev.castle ? `🪞 ${nm(ev.defId)} reflects the shot into the bramble!` : `🪞 ${nm(ev.defId)} reflects the shot at ${nm(ev.targetDefId)}!`};
  if(ev.type === 'bloodlustLeap') return {cls:'', text:`🩸 ${nm(ev.defId)} smells blood and leaps ${ev.to > ev.from ? 'right' : 'left'} to face ${nm(ev.targetDefId)}!`};
  if(ev.type === 'sentry') return {cls:'', text:`🗼 ${nm(ev.defId)} is on watch: it strikes ${nm(ev.targetDefId)} as it comes in.`};
  if(ev.type === 'vanguard') return {cls:'', text:`🎖️ Vanguard: ${nm(ev.defId)} moves to the front of ${ev.side === 'A' ? 'your' : "the enemy's"} hand${ev.discardDefId ? ` (${nm(ev.discardDefId)} is discarded)` : ''}.`};
  if(ev.type === 'statusFx'){
    if(ev.kind === 'pinDown') return {cls:'', text:'📌 ' + TX('ui.e14-log-pinned', {att: nm(ev.attDefId), name: nm(ev.targetDefId)})};
    if(ev.kind === 'lasso') return {cls:'', text:'➰ ' + TX('ui.eng15-log-lassoed', {att: nm(ev.attDefId), name: nm(ev.targetDefId)})};
    if(ev.kind === 'webbed') return {cls:'', text:`🕸️ ${nm(ev.attDefId)} webs ${nm(ev.targetDefId)}: it can't dodge or move for ${ev.amount} round${ev.amount === 1 ? '' : 's'}.`};
    if(ev.kind === 'carrion') return {cls:'heal', text:`🦴 ${nm(ev.attDefId)} feeds on the fallen: +${ev.amount}.`};
    if(ev.kind === 'vanguard') return {cls:'', text:`🎖️ ${nm(ev.attDefId)} leads the way as the first card played: +${ev.amount}/+${ev.amount}.`};
  }
  if(ev.type === 'statusEnd' && ev.status === 'webbed') return {cls:'', text:`🕸️ ${nm(ev.defId)} breaks free of the web.`};
  if(ev.type === 'statusEnd' && ev.status === 'pinDown') return {cls:'', text:'📌 ' + TX('ui.e14-log-pinned-end', {name: nm(ev.defId)})};
  if(ev.type === 'statusEnd' && ev.status === 'lassoed') return {cls:'', text:'➰ ' + TX('ui.eng15-log-lassoed-end', {name: nm(ev.defId)})};
  return null;
}
function devilPayLogText(ev, nm){
  const yours = ev.side === 'A' ? 'your' : 'the enemy\'s', mode = matchState && matchState.mode === 'pc';
  const who = mode ? (ev.side === 'A' ? "Player 1's" : "Player 2's") : yours;
  if(ev.type === 'penance' && ev.lupus) return {cls:'', text:TX(ev.side === 'A' ? 'ui.lupus-debt-you' : 'ui.lupus-debt-foe', {n: ev.dmg})};
  if(ev.type === 'penance') return {cls:'', text:`⛧ Penance: ${nm(ev.defId)} is paid for with ${who} bramble (−${ev.dmg}${ev.dmg < ev.amount ? ` of ${ev.amount}: a bramble never pays below 1` : ''}).`};
  if(ev.type === 'bloodTithe') return {cls:'', text: ev.castle ? `⛧ Blood Tithe: no ally to pay for ${nm(ev.defId)}, so ${who} bramble pays (−${ev.dmg}).` : `⛧ Blood Tithe: ${nm(ev.targetDefId)} pays for ${nm(ev.defId)} in blood (−${ev.dmg}).`};
  if(ev.type === 'injury') return {cls:'', text: TX(ev.deadly ? 'ui.n1-log-deadly' : 'ui.injury1-log', {unit: nm(ev.defId), n: ev.dmg})};
  if(ev.type === 'ambush') return {cls:'', text:`👀 ${nm(ev.defId)} ambushes ${nm(ev.targetDefId)} as it ${ev.moved ? 'moves in' : 'arrives'} (${ev.amount}).`};
  if(ev.type === 'amore') return {cls:'heal', text:`💕 ${nm(ev.defId)} and ${nm(ev.mateDefId)} fall in love: +0/+${ev.hp} and Regenerate ${ev.regen} each.`};
  if(ev.type === 'amoreBroken') return {cls:'', text:`🤎 ${nm(ev.defId)} is heartbroken: ${nm(ev.deadDefId)} is gone. It keeps +0/+3, but loses Regenerate 3.`};
  if(ev.type === 'lumberBurn') return {cls:'', text:`🔥 ${nm(ev.defId)} burns 1 Lumber (${ev.left} left).`};
  if(ev.type === 'fireHit') return {cls:'', text: ev.castle ? `🔥 ${nm(ev.attDefId)}'s hit burns ${ev.targetSide === 'A' ? 'your' : "the enemy's"} bramble for ${ev.dmg} more.` :`🔥 ${nm(ev.attDefId)}'s hit burns ${nm(ev.targetDefId)} for ${ev.dmg} more fire damage.`};
  return null;
}
function fxBatchVfx(ev){
  const FX = window.FX; if(!FX || !ev) return;
  if(ev.type === 'powder' && (reducedMotion() || fxLevel() === 'none')){ try{ if(FX.H && FX.H.powder1Event) FX.H.powder1Event(ev, fxEnv()); }catch(e){} return; }
  if(reducedMotion() && fxLevel() !== 'none' && FX.V && FX.V.rmEvent){ try{ FX.V.rmEvent(ev, fxEnv()); }catch(e){} }
  if((reducedMotion() && ev.type !== 'raidSmack') || fxLevel() === 'none') return;
  let env = null;
  FX_BATCHES.forEach(k=>{ const M = FX[k]; if(!M || typeof M.onEvent !== 'function') return;
    try{ M.onEvent(ev, env || (env = fxEnv())); }catch(e){ if(window.__fxDebug) console.warn('FX.' + k + '.onEvent', e); } });
}
function emptyHealEvent(ev){
  if(!ev) return false;
  const none = v=> !(Number(v) > 0);
  switch(ev.type){
    case 'heal': case 'sap': case 'rebuild': case 'castleRegen': return none(ev.amount);
    case 'fieldTick': return ev.field === 'rain' && none(ev.heal) && none(ev.dmg);
    case 'statusFx': return (ev.kind === 'herbHeal' || ev.kind === 'carrion' || ev.kind === 'stanch' || ev.kind === 'cure' || ev.kind === 'healPoison') && none(ev.amount);
  }
  return false;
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
function en3Vfx(ev){
  if(!ev || !matchState) return; en3PatchGuardPull();
  if(ev.type === 'boomerangThrow' && ev.miss) en3BoomMissThrow(ev);
  if(ev.type === 'rampart') en3RampartVfx(ev);
  if(ev.type === 'brambleArmor') en3BrambleArmorVfx(ev);
}
function en4LogText(ev, nm){
  if(!ev) return null;
  if(ev.type === 'statusFx' && ev.kind === 'hemorrhage') return {cls:'bleed', text:TX('ui.en4-log-hemorrhage', {att: nm(ev.attDefId), name: nm(ev.targetDefId), from: ev.from||0, n: ev.total||0})};
  if(ev.type === 'statusFx' && ev.kind === 'greaterPoison') return {cls:'poison', text: ev.converted > 0 ? TX('ui.en4-log-greater-poison-conv', {att: nm(ev.attDefId), name: nm(ev.targetDefId), c: ev.converted, n: ev.total||0}) : TX('ui.en4-log-greater-poison', {att: nm(ev.attDefId), name: nm(ev.targetDefId), a: ev.amount||1, n: ev.total||0})};
  if(ev.type === 'greaterPoisonTick') return {cls:'poison', text:TX('ui.en4-log-gp-tick', {name: nm(ev.defId), d: dnLogNum(ev.dmg, ev)})};
  if(ev.type === 'shoreUp') return {cls:'', text:TX('ui.en4-log-shore-up', {name: nm(ev.defId)})};
  return null;
}
function en4Vfx(ev){
  if(!ev || !matchState) return;
  if(ev.type === 'statusFx' && ev.kind === 'hemorrhage') en4HemorrhageVfx(ev);
  if(ev.type === 'statusFx' && ev.kind === 'greaterPoison') en4GreaterPoisonVfx(ev);
  if(ev.type === 'statusFx' && ev.kind === 'cure' && ev.gpoison > 0){ const rc = matchState.replayCards && matchState.replayCards[ev.targetUid]; if(rc) rc.gpoison = Math.max(0, (rc.gpoison||0) - ev.gpoison); try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} }
  if(ev.type === 'greaterPoisonTick') en4GreaterPoisonTickVfx(ev);
  if(ev.type === 'shoreUp') en4ShoreUpVfx(ev);
}
function en5LogText(ev, nm){
  if(!ev) return null;
  if(ev.type === 'breachHQ'){ const mine = ev.targetSide === 'B'; return {cls:'', text:TX(mine ? 'ui.en5-log-breach-foe' : 'ui.en5-log-breach-you', {att: nm(ev.attDefId), d: ev.dmg})}; }
  if(ev.type === 'evaded' && ev.reason === 'canopyCover') return {cls:'', text:TX('ui.en5-log-canopy', {name: nm(ev.targetDefId), att: nm(ev.attDefId)})};
  if(ev.type === 'statusFx' && ev.kind === 'stateSkill') return {cls: ev.on ? 'gold' : '', text:TX(ev.on ? 'ui.en5-log-state-on' : 'ui.en5-log-state-off', {name: nm(ev.targetDefId), skill: en5StateName(ev.name)})};
  return null;
}
function en5Vfx(ev){
  if(!ev || !matchState) return;
  if(ev.type === 'breachHQ') en5BreachVfx(ev);
  if(ev.type === 'evaded' && ev.reason === 'canopyCover') en5CanopyVfx(ev);
  if(ev.type === 'statusFx' && ev.kind === 'stateSkill') en5StateVfx(ev);
  if(ev.type === 'statusFx' && ev.kind === 'ctxSkill'){ const rc = matchState.replayCards && matchState.replayCards[ev.targetUid]; if(rc) rc.ctxOn = ev.ctxOn || '';
    const el = boardCardEl(ev.targetUid), on = String(ev.ctxOn || '').split(','); if(el) ['loyal', 'usurper', 'liege'].forEach(k=> el.querySelectorAll(`[data-sk="${k}"]`).forEach(x=>{ x.classList.toggle('zeit-live', on.includes(k)); if(k === 'usurper') x.classList.toggle('ab-sk', on.includes(k)); })); }
}
function en8LogText(ev, nm){
  if(!ev) return null; const who = s=> s === 'A' ? TX('ui.en8-you') : TX('ui.en8-foe');
  if(ev.type === 'lumber' && ev.cause === 'windfall') return {cls:'gold', text:'🍃 ' + TX('ui.en8-log-windfall', {n: ev.amount, side: who(ev.side)})};
  if(ev.type === 'lumber' && ['scavenge', 'salvage', 'coppice', 'driftwood'].includes(ev.cause)) return {cls:'gold', text:TX('ui.en8-log-' + ev.cause, {name: nm(ev.defId), n: ev.amount})};
  if(ev.type === 'pearl') return {cls:'gold', text:TX('ui.en8-log-pearl', {name: nm(ev.defId), n: ev.amount})};
  if(ev.type === 'heal' && ev.cause === 'brambleMend') return {cls:'heal', text:TX('ui.en8-log-mend', {name: nm(ev.targetDefId), n: ev.amount, side: who(ev.side)})};
  return null;
}
function en6StatusBadges(c, badges){ if(!c || !c.hibernating) return; badges.push(`<span class="abadge en6-hib" title="${escapeAttr(TX('ui.en6-hib-tip'))}">🛌</span>`); }
function en6LogText(ev, nm){
  if(!ev) return null;
  if(ev.type === 'statusFx' && ev.kind === 'hibernate') return {cls:'', text:TX(ev.on ? 'ui.en6-log-hib-on' : 'ui.en6-log-hib-off', {name: nm(ev.targetDefId)})};
  if(ev.type === 'heal' && ev.cause === 'hibernate') return {cls:'heal', text:TX('ui.en6-log-hib-heal', {name: nm(ev.targetDefId), n: ev.amount})};
  if(ev.type === 'season') return {cls:'gold', text:TX('ui.en6-log-season', {season: en6SeasonName(ev.season)})};
  if(ev.type === 'brambleShot') return {cls:'', text:TX(ev.targetSide === 'B' ? 'ui.en6-log-bramble-foe' : 'ui.en6-log-bramble-you', {name: nm(ev.defId), d: ev.amount})};
  return null;
}
function en6Vfx(ev){
  if(!ev || !matchState) return; const m = matchState;
  if(ev.type === 'statusFx' && ev.kind === 'hibernate'){ const rc = m.replayCards && m.replayCards[ev.targetUid]; if(rc){ rc.hibernating = !!ev.on; rc.asleep = ev.on ? Math.max(1, rc.asleep || 0) : 0; }
    try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} const el = boardCardEl(ev.targetUid); if(!el) return;
    try{ floatText(el, ev.on ? `🛌 ${TX('ui.en6-float-hib')}` : TX('ui.en6-float-wake'), ev.on ? 'buff' : 'faded'); }catch(e){}
    if(ev.on){ try{ tintPulse(el, 'en6-hib-pulse'); }catch(e){} } else el.classList.remove('en6-hib-pulse'); }
  if(ev.type === 'season'){ const bf = document.getElementById('battlefieldEl') || document.body; try{ floatText(bf, `${EN6_SEASON_ICO[ev.season] || '🍂'} ${en6SeasonName(ev.season)}`, 'buff', {big: true}); }catch(e){} }
  if(ev.type === 'brambleShot'){ setTimeout(()=>{ if(matchState !== m) return; const src = boardCardEl(ev.uid), hq = hqTileEl(ev.targetSide); if(!src || !hq || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
    const a = en2Ctr(src), b = en2Ctr(hq), ar = en2Layer('🏹', 'en6-bramble-arrow'); gsap.set(ar, {x:a.x, y:a.y, xPercent:-50, yPercent:-50, scale:.7, opacity:0, rotation:Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + 45});
    gsap.timeline({onComplete:()=>{ ar.remove(); try{ en2Ring(b.x, b.y, 60); }catch(e){} }}).to(ar, {opacity:1, duration:.06}).to(ar, {x:b.x, y:b.y, duration:.3, ease:'power1.in'}).to(ar, {opacity:0, scale:1.2, duration:.1}); }, 60); }
}
function fx10Vfx(ev){
  const F = window.SkillFX, m = matchState; if(!ev || !m || document.hidden) return;
  const el = uid=> uid == null ? null : boardCardEl(uid);
  const go = (fn, uid, cue, pre)=>{ const t0 = performance.now(); requestAnimationFrame(()=>{ if(performance.now() - t0 > 600) return; const e = el(uid), r = e && e.isConnected ? e.getBoundingClientRect() : null;
    if(cue) try{ SoundKit.at(r ? ((r.left + r.width/2)/Math.max(1, innerWidth))*2 - 1 : 0, ()=> SoundKit[cue]()); }catch(err){}
    if(!r || !(r.width > 0) || !F || !F[fn] || !fxAtLeast('low') || matchState !== m) return;
    try{ const x = pre ? pre(e) : null; F[fn](e, Object.assign({host: fxHostAt(e, 1500, r), rect: r, speed: m.speedMult || 1, calm: !fxAtLeast('med') || reducedMotion()}, x)); }catch(err){} }); };
  const box = uid=>{ const e = el(uid), r = e && e.isConnected ? e.getBoundingClientRect() : null; return r && r.width > 0 ? r : null; };
  const t = ev.type, k = ev.kind;
  if(t === 'statusFx' && k === 'avalancheWait') go('snowBury', ev.targetUid, skillFxOnce('fx10snow' + ev.attUid) ? 'snowThump' : null);
  else if(t === 'statusFx' && k === 'en20Ignite') go('igniteFlare', ev.targetUid, 'igniteWhoosh');
  else if(t === 'burnTick') setTimeout(()=>{ const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid]; if(rc && !(rc.hp > 0) && window.FX && FX.V && FX.V.deathBy) return;   go('burnLick', ev.uid, 'burnCrackle'); }, 60);
  else if(t === 'skillSpent'){ const sel = (ev.keys || []).map(s=> /^triggers/.test(s) ? '.ab-trig' : /^\w+$/.test(s) ? `[data-sk="${s}"], .ab-${s}` : '').filter(Boolean).join(', ');
    go('spentPuff', ev.uid, 'spentPuff', e=>{ let c = null; try{ c = (sel && e.querySelector(sel)) || e.querySelector('.badges'); }catch(err){} return {chipRect: c ? c.getBoundingClientRect() : null}; }); }
  else if(t === 'spawn' && k === 'brood') (ev.uids || []).slice(0, 3).forEach((u, i)=>{ if(skillFxOnce('fx10brood' + u)) setTimeout(()=> go('broodDrop', u, null, ()=> ({fromRect: box(ev.nearUid)})), 140 + i*60); });
  else if(t === 'statusFx' && k === 'confuse') go('confuseSpin', ev.targetUid);
  else if(t === 'statusFx' && k === 'carrion') go('carrionFeed', ev.targetUid, 'carrionCaw', ()=> ({fromRect: box(ev.fromUid)}));
  else if(ev.cause === 'delivery' && ev.uid != null && /^(lumber|stone|metal|uranium|pearl|grace)$/.test(t)) go('deliveryCrate', ev.uid, 'crateThunk');
  else if(t === 'statusFx' && k === 'skitter') go('skitterDash', ev.attUid, 'skitterPatter');
  else if(t === 'statusFx' && k === 'thanatosis') go('playDead', ev.targetUid, 'playDeadFlop');
}
function fx1206Vfx(ev){
  const m = matchState; if(!ev || !m || FX1206_SEEN.has(ev)) return;
  const T = ev.type, defs = getCardDefs(), fx = d=> (defs[d] && defs[d].effects) || {}, el = u=> u == null ? null : boardCardEl(u), n1 = v=> v === true ? 1 : Number(v) || 0;
  const s = m._fx1206 || (m._fx1206 = {sky:new Map(), ally:null});
  if(T === 'triggerFired'){ s.ally = ev.hook === 'onAllyPlayed' ? String(ev.uid) : null;
    if(ev.action === 'missile' && ev.uid != null && (fx(ev.defId).triggers || []).some(t=> t && t.do === 'missile' && t.on === ev.hook && !t.bramble)) s.sky.set(String(ev.uid), m.round); return; }
  if((T === 'play' || T === 'spawn') && fx(ev.defId).skyfall) (T === 'play' ? [ev.uid] : ev.uids || []).forEach(u=>{ if(u != null) s.sky.set(String(u), m.round); });
  let kind = null;
  if((T === 'hit' || T === 'hitHQ' || T === 'evaded') && ev.ranged && ev.attUid != null && s.sky.get(String(ev.attUid)) === m.round){ const pa = m.pendingArrow, pb = m.pendingBolt;
    if(ev._bolt || (pa && String(pa.uid) === String(ev.attUid)) || (pb && String(pb.uid) === String(ev.attUid))) return;
    s.sky.delete(String(ev.attUid)); kind = 'skyfall';
    if(fx1206Draws()){ const tag = m.pendingBolt = {uid:ev.attUid, element:'skyfall'}; Promise.resolve().then(()=>{ if(m.pendingBolt === tag) m.pendingBolt = null; }); } }
  else if(T === 'equipLaid' && ev.forged && ev.byUid != null) kind = 'forge';
  else if(T === 'spawn' && ev.kind === 'revive' && ev.fossil) kind = 'excavate';
  else if(T === 'namedBuff' && ev.attUid != null && ev.targetUid != null && String(ev.attUid) !== String(ev.targetUid)){ const f = fx(ev.attDefId);
    if(s.ally === String(ev.attUid) && f.kinRally && ev.amount > 0 && ev.amount === ev.amount2) kind = 'kinRally';
    else if((f.armourer && !(ev.amount > 0) && ev.amount2 > 0) || (f.weaponsmith && ev.amount > 0 && !(ev.amount2 > 0))) kind = 'armourer'; }
  else if(T === 'statusFx' && ev.kind === 'grant' && ev.attUid != null && ev.targetUid != null && String(ev.attUid) !== String(ev.targetUid)) kind = 'grant';
  else if(T === 'devilry' && ev.pitch && fx(ev.defId).coreEvil) kind = 'coreEvil';
  else if(T === 'devilry' && !ev.pitch && ev.uid != null && fx(ev.defId).inherentDarkness && Number(ev.amount) === n1(fx(ev.defId).inherentDarkness)) kind = 'darkness';
  else if((T === 'stone' || T === 'metal') && ev.bonus > 0) kind = 'heavyMetal';
  else if(T === 'climb' && ev.uid != null){ const seen = s.climb || (s.climb = new Set()), ck = ev.uid + ':' + m.round; if(seen.has(ck)) return; seen.add(ck); kind = 'climb'; }
  if(!kind) return;
  FX1206_SEEN.add(ev); if(fxLevel() === 'none' || document.hidden) return;
  const k = FX1206[kind], sp = Math.max(1, m.speedMult || 1), rm = reducedMotion(), o = {level:fxLevel(), speed:sp, toAlly: (kind === 'grant' && s.ally !== String(ev.attUid)) || kind === 'armourer'  };
  let cueAt = k.at/sp;
  if(kind === 'skyfall'){ o.impact = eighthHitAtMs(ev); cueAt = Math.max(0, o.impact - Math.max(160, Math.min(o.impact, 380/sp))); }
  fx1206Later(()=>{ if(matchState !== m) return; let a = null, b = null;
    if(kind === 'forge'){ a = el(ev.byUid); b = document.querySelector(`[data-w2cell="${ev.pid}:s${ev.slot}"]`); }
    else if(kind === 'skyfall'){ a = el(ev.attUid); b = T === 'hitHQ' ? hqTileEl(ev.targetSide) : el(ev.targetUid); }
    else if(kind === 'excavate'){ a = el(ev.nearUid); b = (ev.uids || []).map(el).filter(Boolean); }
    else if(kind === 'coreEvil') a = (ev.side === 'A' ? 1 : 2) === viewerHandPid(m) ? document.getElementById('dropDiscard') : fx1206FoeSlot();
    else if(kind === 'darkness' || kind === 'climb') a = el(ev.uid);
    else if(kind === 'heavyMetal'){ b = [...document.querySelectorAll((trSideMine(ev.side) ? '#rowMine' : '#rowEnemy') + ' .board-card[data-uid]')].filter(c=> fx(c.getAttribute('data-defid')).heavyMetal); a = b[0]; }
    else { a = el(ev.attUid); b = el(ev.targetUid); }
    const pt = a && a.isConnected === undefined;
    if(kind === 'excavate' ? !b.length : !(a && (a.isConnected || pt)) || (/^(kinRally|armourer|grant|skyfall)$/.test(kind) && !(b && b.isConnected))) return;
    fx1206Later(()=>{ fx1206Cue(k.cue, pt ? null : a || b[0]); if(rm) fx1206Flash(pt ? document.getElementById('fieldResEnemy') : a || b[0], kind); }, cueAt);
    if(rm) return;
    if(kind === 'excavate') b.forEach((f, i)=> fx1206Later(()=>{ if(f.isConnected) fx1206Look(kind, a, f, Object.assign({noPip: i > 0}, o)); }, i*90/sp));
    else if(kind === 'heavyMetal') b.forEach(c=> fx1206Look(kind, c, null, Object.assign({ore:T}, o)));
    else fx1206Look(kind, a, b, o); }, kind === 'excavate' ? 140/sp : 0);
}
function vfx2MindControlRows(ev){
  const m = matchState; if(!m || !ev || ev.type !== 'mindControl' || ev.targetUid == null) return;
  const u = ev.targetUid, old = boardCardEl(u), rows = m.replayRows; if(old) ev._fromRect = old.getBoundingClientRect();
  const mine = rows && rows[ev.side==='A' ? 1 : 2], foe = rows && rows[ev.side==='A' ? 2 : 1];
  if(mine && foe){ ['left','center','right'].forEach(ln=>{ foe[ln] = foe[ln].filter(x=> String(x) !== String(u)); });
    const rc = m.replayCards && m.replayCards[u]; if(rc && ev.slot != null) rc.slot = ev.slot;
    if(isSlotMatch(m)){ const all = ['left','center','right'].flatMap(ln=> mine[ln]).concat([u]), sl = x=>{ const c = m.replayCards && m.replayCards[x]; return c && c.slot != null ? c.slot : 0; };
      mine.center = all.filter(x=> sl(x)===0); mine.left = all.filter(x=> sl(x)<0).sort((a,b)=> Math.abs(sl(a))-Math.abs(sl(b))); mine.right = all.filter(x=> sl(x)>0).sort((a,b)=> sl(a)-sl(b)); }
    else (mine.center.length ? mine.right : mine.center).push(u); }
  try{ SoundKit.confuseWarble(); }catch(e){}
  renderBoard({collapseLandingUids:[]});
}
function vfx7Draws(){ return fxAtLeast('med') && !reducedMotion() && !!document.body.animate && !document.hidden; }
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
function vfx1207Round(ev){
  const m = matchState; if(!ev || ev.type !== 'roundStart' || !m || m.testKit || m.over || !vfx7Draws()) return;
  const ids = m._vfx7 || (m._vfx7 = vfx7LooksFor(m)); if(!ids.length) return;
  const isMap = i=> /^map\d+$/.test(i), atmo = isMap(ids[0]) ? [ids[0]] : [], fields = ids.filter(i=> !isMap(i)), k = Math.max(0, (ev.round || 1) - 1), pick = [];
  for(let j = 0; j < Math.min(2, fields.length); j++) pick.push(fields[(k*2 + j) % fields.length]);
  const run = atmo.concat(pick.filter((v, i, a)=> a.indexOf(v) === i)), sp = Math.max(1, m.speedMult || 1);
  run.forEach((id, i)=> fx1206Later(()=>{ if(matchState !== m || !vfx7Draws()) return; const bf = document.getElementById('battlefieldEl'), r = bf && bf.getBoundingClientRect(); if(r && r.width) vfx7Burst(id, r, {level:fxLevel(), speed:sp, salt:ev.round | 0}); }, 250 + i*350/sp));
}
function vfx7Land(el, hp, drawn){
  if(!el || !vfx7Draws()) return 0;
  if(!drawn) vfx7Later(el, r=>{ const x = r.left + r.width/2, y = r.bottom - r.height*.06, sp = vfx7Speed(), big = hp > 15 ? 3.4 : 2.4, S = v=> `scale(${v}, ${(v*.32).toFixed(2)})`;
    fx1206Node('fx1206-ring', x, y, [{transform:S(.4), opacity:0}, {transform:S(.9), opacity:.9, offset:.2}, {transform:S(big), opacity:0}], 380/sp, 60/sp).style.setProperty('--c', '#e6d6b4');
    if(fxAtLeast('high')) for(let i = 0; i < 2; i++){ const dx = (i ? 1 : -1)*r.width*.45;
      fx1206Node('vfx7-dust', x, y, [{transform:'translate(0,0) scale(.5)', opacity:0}, {transform:`translate(${(dx*.5).toFixed(1)}px, -6px) scale(1)`, opacity:.9, offset:.3}, {transform:`translate(${dx.toFixed(1)}px, -2px) scale(1.3)`, opacity:0}], 420/sp, 60/sp, '', 'ease-out'); } });
  try{ if(((vfxcDef(el.getAttribute('data-defid')) || {}).effects || {}).mountainClimber) vfxdScree(el); }catch(e){}
  return 1;
}
function vfx7End(kind, battlefield, tiles){
  if(!vfx7Draws()) return 0; const sp = vfx7Speed(); let n = 0;
  const r = battlefield && battlefield.getBoundingClientRect(); if(r && r.width && (kind === 'victory' || kind === 'defeat')) n += vfx7Burst(kind === 'victory' ? 'win' : 'lose', r, {level:fxLevel(), speed:sp, salt:7});
  (tiles || []).forEach(t=>{ const b = t && t.getBoundingClientRect(); if(b && b.width) n += vfx7Burst('castleDust', b, {level:fxLevel(), speed:sp, salt:9}); });
  return n;
}
function cd1Calm(){ return !hasGsap() || reducedMotion() || fxStyle() === 'minimal' || ((matchState && matchState.speedMult) || 1) > 1; }
function cd1Kill(ev){ const rc = ev && ev.type === 'hit' && matchState && matchState.replayCards && matchState.replayCards[ev.targetUid]; return !!(rc && rc.hp > 0 && (ev.dmg || 0) > 0 && rc.hp - ev.dmg <= 0); }
function cd1IsSlam(ev, kill){ const d = (ev && ev.dmg) || 0; return !!(ev && ev.type === 'hit' && !ev.armorBlocked && d > 0 && (d >= CD1_SLAM_DMG || kill)); }
function cd1StopMs(dmg, kill){ const d = dmg || 0; return (d >= 8 ? Math.min(150, 110 + (d - 8)*8) : d >= 4 ? 80 : 50) + (kill ? 15 : 0); }
function v4Logs(from, side, n, wait){
  const m = matchState, V = window.FX && FX.V; if(!m || !V || !V.pileOf || !(n > 0)) return 0; const pid = side === 'A' ? 1 : 2, mine = pid === viewerHandPid(m), id = 'hudLumberPill' + (mine ? '' : 'Enemy');
  return vrLook('lumberGained', V.pileOf(mine), {from, n, wait, land: (i, k)=>{ if(matchState !== m) return; if(!document.getElementById(id)) renderFieldResources(m); const pill = document.getElementById(id); if(!pill) return;
    const t = [...pill.childNodes].find(x=> x.nodeType === 3 && /\d/.test(x.data)), cur = t ? parseInt(t.data, 10) : NaN,   max = m.players[pid].lumber | 0; if(cur < max) t.data = ' ' + Math.min(max, cur + (i < k - 1 ? 1 : n - k + 1)); if(i === k - 1) floatText(pill, '+' + n, 'v4sp', {noIcon: true}); }}); }
function cd1Fells(ev){
  const m = matchState; if(!m || !ev || ev.type !== 'hitHQ' || !m.displayHqHp || !m.players) return false;
  const pid = ev.targetSide === 'A' ? 1 : 2, hq = m.players[pid] && m.players[pid].hq, shown = m.displayHqHp[ev.targetSide];
  if(!hq || hq.hp > 0 || !(shown > 0)) return false;
  const sh = (m.displayHqShield && m.displayHqShield[ev.targetSide]) || 0;
  return shown - Math.max(0, (ev.dmg || 0) - sh) <= 0;
}
function cd1Finale(ev){
  const m = matchState; if(!cd1Fells(ev) || m._cd1Fin === m.round) return 0; m._cd1Fin = m.round;
  if(cd1Calm() || (ev.boomerang && ui14BoomLethal(ev))) return 0;
  const g = gsap.globalTimeline, S = CD1_SLOW, all = S.stop + S.ms, tok = ++hitStopTok, own = vfx7Draws() ? cd1Vignette(all, ev.targetSide) : []; let slowed = [];
  hitStopUntil = performance.now() + all + 120; g.timeScale(0.06);
  requestAnimationFrame(()=>{ try{ slowed = document.getAnimations().filter(a=> a.playState === 'running' && a.playbackRate === 1 && !own.includes(a) && !(window.CSSAnimation && a instanceof CSSAnimation) && !(window.CSSTransition && a instanceof CSSTransition)); slowed.forEach(a=> a.updatePlaybackRate(S.rate)); }catch(e){} });
  m._cd1Hold = new Promise(res=> setTimeout(()=>{ if(tok === hitStopTok && g.timeScale() === 0.06) g.timeScale(S.rate);
    setTimeout(()=>{ if(tok === hitStopTok && g.timeScale() === S.rate) g.timeScale(1); slowed.forEach(a=>{ try{ if(a.playState === 'running') a.updatePlaybackRate(1); }catch(e){} }); res(); }, S.ms); }, S.stop));
  try{ SoundKit.finalBlow(); }catch(e){} try{ Ambience.duck(0.3, all + 300); }catch(e){}
  return 2;
}
function cd1Vignette(ms, side){
  const v = document.createElement('div'); v.className = 'cd1-vignette'; v.setAttribute('aria-hidden', 'true'); v.innerHTML = side === 'A' ? '<i class="cd1-bar"></i>' : '<i class="cd1-bar is-low"></i>'; document.body.appendChild(v);
  const T = ms + 250, hold = (a, b)=> [a, Object.assign({}, b, {offset:.2}), Object.assign({}, b, {offset:.72}), a];
  const out = [v.animate([{opacity:0}, {opacity:1, offset:.15}, {opacity:1, offset:.7}, {opacity:0}], {duration:T, easing:'ease-out'})];
  v.querySelectorAll('.cd1-bar').forEach((b, i)=> out.push(b.animate(hold({translate:`0 ${b.classList.contains('is-low') ? 100 : -100}%`}, {translate:'0 0'}), {duration:T, easing:'ease-in-out'})));
  out[0].onfinish = out[0].oncancel = ()=> v.remove(); setTimeout(()=> v.remove(), ms + 2000);
  const inner = document.getElementById('battlefieldInner'); if(!inner || !inner.animate) return out;
  const s = CD1_SLOW.push, dy = side === 'A' ? -(s - 1)*inner.getBoundingClientRect().height : 0;
  out.push(inner.animate(hold({scale:'1', translate:'0px 0px'}, {scale:String(s), translate:`0px ${dy.toFixed(1)}px`}), {duration:T, easing:'ease-in-out'}));
  return out;
}
function cd1FinaleHold(m){ const h = m && m._cd1Hold; if(!h) return Promise.resolve(); m._cd1Hold = null; return Promise.race([h, sleep(1500)]); }
function vfxcSkillVfx(ev){
  if(!ev || !vfx7Draws()) return; const fx = id=> (vfxcDef(id) || {}).effects || {}, T = ev.type;
  if(T === 'overwhelmHQ') vfxcLook('stampede', boardCardEl(ev.attUid), hqTileEl(ev.targetSide));
  else if(T === 'statusFx'){ if(ev.kind === 'momentum' || ev.kind === 'recoil' || ev.kind === 'bulwark') vfxcLook(ev.kind, boardCardEl(ev.attUid)); else if(ev.kind === 'shed' && ev.molt) vfxcLook('molting', boardCardEl(ev.attUid)); }
  else if(T === 'fieldTick' && ev.field === 'landslide') (ev.uids || []).slice(0, 3).forEach(u=> vfxcLook('landslide', boardCardEl(u)));
  else if(T === 'blindMiss'){ const e = fx(ev.attDefId); if(e.sunshy) vfxcLook('sunshy', boardCardEl(ev.attUid)); else if(e.purblind) vfxcLook('purblind', boardCardEl(ev.attUid)); }
  else if(T === 'play'){ const e = fx(ev.defId); if(e.pack || e.packLeader){ const mates = vfxcPackmates(ev.uid, ev.side), me = boardCardEl(ev.uid); if(me){ fx1206Later(()=>{ const m2 = mates.slice(0, e.packLeader ? 3 : 1); if(!m2.length) vfxcLook(e.packLeader ? 'packLeader' : 'pack', boardCardEl(ev.uid)); m2.forEach(o=> vfxcLook(e.packLeader ? 'packLeader' : 'pack', boardCardEl(ev.uid), o)); }, 450/vfx7Speed()); } } }
}
function vfxcImpact(ev){
  if(!ev || !vfx7Draws()) return; const fx = id=> (vfxcDef(id) || {}).effects || {};
  if(ev.type === 'hitHQ'){ const t = hqTileEl(ev.targetSide); if(ev.siege) vfxcLook('siege', t); if(ev.bulwark > 0) vfxcLook('bulwark', t); return; }
  if(ev.type !== 'hit') return; const t = boardCardEl(ev.targetUid);
  if(ev.ambush) vfxcLook('ambush', t); else if(fx(ev.attDefId).fencing) vfxcLook('fencing', t);
}
function vfxcLaneKey(el){ const c = el && el.closest && el.closest('.board-card[data-uid]'); return c ? 'u' + c.getAttribute('data-uid') : el; }
function vfxcLane(el, still){ const now = performance.now(), key = vfxcLaneKey(el), step = vfxcSmall && vfxcSmall.matches ? 48 : 72;
  vfxcLanes.forEach((a, k)=>{ if(now - a[a.length - 1].t > 900) vfxcLanes.delete(k); });
  const a = (vfxcLanes.get(key) || []).filter(p=> now - p.t < 900), low = a.reduce((m, p)=> Math.max(m, p.y - p.k*vfxcRise(now - p.t)), -1e9);
  a.push({t:now, k:still ? 0 : 1, y:a.length ? Math.min(4*step, Math.max(0, low + step)) : 0}); vfxcLanes.set(key, a); return a.filter(p=> now - p.t < 450).length - 1; }
function vfxcLaneY(el){ const a = vfxcLanes.get(vfxcLaneKey(el)); return a && a.length ? a[a.length - 1].y : 0; }
function vfxcChain(ev){
  if(!ev || ev.type !== 'chainLightning' || !Array.isArray(ev.uids) || !ev.uids.length) return 0;
  return vfxcTag(boardCardEl(ev.targetUid), 'Chain ×' + (ev.uids.length + 1), '#d9a400', 1100) ? 1 : 0;
}
function vfxcRoundTag(ev){
  const m = matchState; if(!ev || ev.type !== 'roundStart' || !m || m.testKit || m.over || !vfx7Draws()) return null;
  const bf = document.getElementById('battlefieldEl'), r = bf && bf.getBoundingClientRect(); if(!r || !r.width) return null;
  const w = VFXC_WASH[currentTimeOfDay()] || VFXC_WASH.day, sp = vfx7Speed();
  const e = vfxcN('vfxc-tag', r.left + r.width/2, r.top + 20, [[0, -8, .7, 0], [0, 0, 1.05, 1], [0, 0, 1, 1], [0, 4, 1, 0]], 1300/sp, 120/sp, {c:w[0], text:'Round ' + (ev.round | 0)});
  if(e){ e.style.background = `linear-gradient(90deg, ${w[0]}, ${w[1]})`; e.dataset.tod = currentTimeOfDay(); } return e;
}
function vfxdKind(defId){
  if(vfxdKinds.has(defId)) return vfxdKinds.get(defId);
  const d = vfxcDef(defId) || {}, s = d.species || [], a = d.archetypes || [], any = l=> l.some(x=> a.includes(x));
  const k = !s.length ? null : s.includes('Reptile') && a.includes('Desert') && !any(['Snake', 'Turtle']) ? 'lizard' : s.includes('Reptile') && any(['Swamp', 'Mangrove']) ? 'swamp'
    : s.includes('Bird') ? (any(['Mountain', 'Coastal', 'Ocean', 'Eagle', 'Vulture']) ? 'bird' : null) : any(['Ocean', 'Coral Reef']) ? 'sea' : null;
  vfxdKinds.set(defId, k); return k;
}
function vfxdStill(m){ return !!(m && !m.over && !m.resolving && !m.ending && !m.testKit) && vfx7Draws(); }
function vfxdTick(){
  vfxdT.t = 0; const m = matchState; if(!m || m.over) return;
  vfxdT.t = setTimeout(vfxdTick, 1400 + Math.random()*1800);
  if(!vfxdStill(m) || document.querySelectorAll('.vfxd-host').length >= (fxAtLeast('high') ? 2 : 1)) return;
  const now = performance.now(), nx = (m._vfxd || (m._vfxd = {next:new Map(), ore:new Map()})).next, ready = [];
  document.querySelectorAll('#rowMine .board-card[data-uid], #rowEnemy .board-card[data-uid]').forEach(e=>{ const k = vfxdKind(e.getAttribute('data-defid')), u = e.getAttribute('data-uid'); if(!k) return;
    if(!nx.has(u)) nx.set(u, now + Math.random()*VFXD_WAIT[k][1]); else if(nx.get(u) <= now) ready.push([e, k, u]); });
  if(!ready.length) return; const [e, k, u] = ready[Math.floor(Math.random()*ready.length)], w = VFXD_WAIT[k];
  if(vfxdIdle(k, e)) nx.set(u, now + w[0] + Math.random()*(w[1] - w[0]));
}
function vfxdVfx(ev){
  if(!ev || VFXD_SEEN.has(ev)) return; VFXD_SEEN.add(ev); if(!vfxdT.t && matchState && !matchState.over) vfxdT.t = setTimeout(vfxdTick, 1500);
  const T = ev.type;
  if((T === 'hit' || T === 'hitHQ' || T === 'evaded') && ev.ranged && FX1206_SEEN.has(ev)) vfxdStreak(T === 'hitHQ' ? hqTileEl(ev.targetSide) : boardCardEl(ev.targetUid), eighthHitAtMs(ev));
  else if((T === 'stone' || T === 'metal') && ev.bonus > 0) vfxdOre(ev);
}
function av1CineOf(ev){
  if(!ev) return null;
  if(ev.type === 'bossGimmick') return AV1_CINE_GIMMICK[ev.gimmick] || null;
  if(ev.type === 'fieldTick') return AV1_CINE_FIELD[ev.field] || null;
  if(ev.type === 'earthquake') return ev.landslide ? null : 'earthquake';
  return {meteor:'meteor', tsunami:'tidalWave', absoluteZero:'blizzard', overwhelmHQ:'stampede'}[ev.type] || null;
}
function av1CinePlan(m, name){
  if(!av1CineFight(m) || !name || !BramblewoodCinematic[name] || (m._av1Played && m._av1Played.has(name)) || fxLevel() === 'none') return null;
  const sp = m.speedMult || 1; if(sp > 2) return null;
  return sp > 1 || av1CineSeen().has(name) ? 'cut' : 'full';
}
function av1CinePlay(ev, m){
  const name = av1CineOf(ev), none = {climax: Promise.resolve(), done: Promise.resolve(), on: false};
  if(!name || !av1CineFight(m) || (m._av1Played && m._av1Played.has(name))) return none;
  const plan = av1CinePlan(m, name), host = document.getElementById('battlefieldEl'); (m._av1Played || (m._av1Played = new Set())).add(name); BramblewoodCinematic.omenEnd(host);
  if(!plan || !host) return none;
  let hit; const climax = new Promise(r=> hit = r), reduced = reducedMotion();
  const p = BramblewoodCinematic[name](host, {cut: plan === 'cut', speed: Math.max(1, m.speedMult || 1), reduced, onImpact: hit, passive: !m.resolving});
  if(plan === 'full' && !reduced){ const s = av1CineSeen(); s.add(name); try{ localStorage.setItem(AV1_CINE_SEEN_KEY, JSON.stringify([...s])); }catch(e){} }
  m._rrBeat = performance.now();
  return {climax: Promise.race([climax, p, sleep(plan === 'cut' ? 2500 : 5000)]), done: Promise.race([p, sleep(8000)]), on: true, name, plan, p};
}
function av1CineUpkeep(events, m){ const ev = (events || []).find(e=> av1CinePlan(m, av1CineOf(e))); return ev ? av1CinePlay(ev, m) : av1CinePlay(null, m); }
function renderVfxForEvent(ev){
  if(emptyHealEvent(ev)) return;
  if(ev && ev.type === 'forkSwing'){ try{ forkSwingVfx(ev); }catch(e){} return; }
  try{ lightningBoltOf(ev); }catch(e){}
  ANIM2_NOW = !!(ev && ev._anim2 === 'swing'); if(ANIM2_NOW) Promise.resolve().then(()=>{ ANIM2_NOW = false; });
  try{ en2Vfx(ev); }catch(e){}
  try{ en3Vfx(ev); }catch(e){}
  try{ en4Vfx(ev); }catch(e){}
  if(ev && ev.type === 'boonFire'){ try{ boonFireVfx(ev); }catch(e){} return; }
  if(ev && ev.type === 'bossGimmick'){ try{ bossGimmickVfx(ev); }catch(e){} return; }
  try{ en5Vfx(ev); }catch(e){}
  try{ en6Vfx(ev); }catch(e){}
  try{ en7Vfx(ev); }catch(e){}
  if(ev && (ev.type === 'fieldTick' || ev.field === 'funkySpores'  ) && ev._fxGap > 0 && !ev._fxGapDone && ev.field !== 'wildfire'){ ev._fxGapDone = true; setTimeout(()=>{ floatDetachDepth++; try{ renderVfxForEvent(ev); }catch(e){} finally { floatDetachDepth--; } }, ev._fxGap); return; }
  try{ noteCastleShot(ev); }catch(e){}
  try{ noteFieldEvent(ev); }catch(e){}
  try{ vfx5EnvLive(ev); }catch(e){}
  try{ if(typeof FxAutoLower !== 'undefined') FxAutoLower.poke(); }catch(e){}
  try{ bigBlowShake(ev); }catch(e){}
  try{ fifthPassVfx(ev); }catch(e){}
  try{ sixthPassVfx(ev); }catch(e){}
  try{ labSkillFx(ev); }catch(e){}
  try{ ninthPassVfx(ev); }catch(e){}
  try{ w2SkillVfx(ev); }catch(e){}
  try{ s17SkillVfx(ev); }catch(e){}
  try{ rebuildVfx(ev); }catch(e){}
  try{ sk3Vfx(ev); }catch(e){}
  try{ giVfx(ev); }catch(e){}
  try{ field3Vfx(ev); }catch(e){}
  try{ fkVfx(ev); }catch(e){}
  try{ tf20Vfx(ev); }catch(e){}
  try{ sk1Vfx(ev); }catch(e){}
  try{ sknew1Vfx(ev); }catch(e){}
  try{ sknew2Vfx(ev); }catch(e){}
  try{ eng27Vfx(ev); }catch(e){}
  try{ eqVfx(ev); }catch(e){}
  try{ eq2Vfx(ev); }catch(e){}
  try{ sk2Vfx(ev); }catch(e){}
  try{ field2Vfx(ev); }catch(e){}
  try{ eighthPassVfx(ev); }catch(e){}
  try{ fx1206Vfx(ev); }catch(e){}
  try{ vfx2MindControlRows(ev); }catch(e){}
  try{ fxBatchVfx(ev); }catch(e){}
  try{ fx10Vfx(ev); }catch(e){}
  try{ vfx1207Round(ev); }catch(e){}
  try{ vfxcSkillVfx(ev); }catch(e){}
  try{ vfxcChain(ev); vfxcRoundTag(ev); }catch(e){}
  try{ vfxdVfx(ev); }catch(e){}
  if(ev && ev.type==='statusFx' && ['esprit','berserk','grit','momentum','chilli','bloodlust'].includes(ev.kind)){
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.attUid];
    if(rc){ rc.atk = (rc.atk||0) + (ev.amount||0); if(ev.kind==='esprit' && ev.hp){ rc.hp += ev.hp; rc.maxHp += ev.hp; } if(ev.hiveMind){ rc.hp += 1; rc.maxHp += 1; } }
    try{ updateCardAtkDisplay(ev.attUid); }catch(e){}
    statPillPulse(ev.attUid, (ev.amount||0) >= 0 ? 'up' : 'down', 'atk'); if(ev.kind==='esprit' && ev.hp) statPillPulse(ev.attUid, 'up', 'hp');
  }
  if(!matchState) return;
  const isMine = ev.side==='A';
  if(ev.type==='roundStart'){
    const firstSide = firstPidOf(matchState || {}, ev.round) === 1 ? 'A' : 'B';
    flagFirstFieldFlash(firstSide);
  }
  if(ev.type==='triggerFired'){ triggerFiredVfx(ev); return; }
  if(ev.quake && (ev.type==='hit' || ev.type==='evaded')){
    const targetEl = boardCardEl(ev.targetUid);
    setTimeout(()=>{
      if(!targetEl) return;
      if(ev.type==='evaded'){ flashDodge(targetEl, ev.reason); return; }
      const tile = targetEl.querySelector('.card-tile') || targetEl;
      tile.classList.remove('quake-jolt'); void tile.offsetWidth; tile.classList.add('quake-jolt'); setTimeout(()=> tile.classList.remove('quake-jolt'), 420);
      SoundKit.at(targetEl, ()=> SoundKit.hitAt(ev.dmg||0, false));
      if(ev.armorBlocked) SoundKit.clang();
      flashDmg(ev.targetUid, ev.dmg, ev.armorBlocked, ev.dmgType, false, ev.mods);
      const rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid];
      if(rc) rc.hp = Math.max(0, rc.hp - ev.dmg);
      updateCardHpDisplay(ev.targetUid); updateCardStatusDisplay(ev.targetUid);
    }, 40);
    return;
  }
  if(ev.type==='hit' || ev.type==='hitHQ' || ev.type==='evaded'){
    const attEl = boardCardEl(ev.attUid);
    const targetEl = ev.type==='hitHQ' ? hqTileEl(ev.targetSide) : boardCardEl(ev.targetUid);
    let leanX = 0, reach = 0;
    if(attEl && targetEl){
      if(ev.type==='hitHQ'){
        leanX = 0;
      } else {
        const attRect = attEl.getBoundingClientRect(), targetRect = targetEl.getBoundingClientRect();
        const dx = (targetRect.left+targetRect.width/2) - (attRect.left+attRect.width/2);
        leanX = Math.max(-16, Math.min(16, dx*0.12));
        const vrK = attEl.offsetWidth ? attRect.width/attEl.offsetWidth : 1, gap = Math.abs((targetRect.top + targetRect.bottom - attRect.top - attRect.bottom)/2) - (attRect.height + targetRect.height)/2; reach = Math.max(16, Math.min(90, gap/(vrK || 1)));
      }
    }
    const scaredOf = (()=>{ try{ const td = ev.targetDefId && getCardDefs()[ev.targetDefId]; return !!(td && td.effects && (td.effects.scare || td.effects.intimidate  )) && ev.type!=='hitHQ'; }catch(e){ return false; } })();
    if(ev._cleave === 'L') cleaveSwingStart(ev, isMine);
    else if(ev.pounce && !ev.ranged && attEl && targetEl && window.SkillFX && SkillFX.pounceOnto && hasGsap() && !reducedMotion() && fxAtLeast('low')){
      const am0 = animMs(); attackingUids.add(String(ev.attUid)); attEl.classList.add('is-attacking', 'is-pouncing');
      SkillFX.pounceOnto(attEl, targetEl, {impact: am0.windup + am0.impactPad, scale: attEl.closest('#battlefieldInner') && battlefieldScale > 0 ? bfEffScale() : 1});
      setTimeout(()=>{ attackingUids.delete(String(ev.attUid)); attEl.classList.remove('is-attacking', 'is-pouncing'); }, am0.windup + am0.impactPad + 700);
    }
    else if(!ev.ranged && !ev._cleave && quickImpactMs(ev) == null && !forkLaterLine(ev)) animateAttacker(ev.attUid, isMine, {leanX, reach, sweep: !!ev.sweep, toCastle: ev.type==='hitHQ', scared: scaredOf, short: !!ev.ambush  });
    const {windup, projectile, impactPad} = animMs();
    const pa = matchState.pendingArrow;
    const arrowShot = !!(ev.ranged && pa && String(pa.uid)===String(ev.attUid));
    if(arrowShot){ matchState.pendingArrow = null; ev._arrowShot = true; }
    const pb = matchState.pendingBolt, boltShot = !!(ev.ranged && !arrowShot && pb && String(pb.uid)===String(ev.attUid));
    if(boltShot) matchState.pendingBolt = null;
    const arrowWind = Math.round(windup*0.6);
    const quickAt = quickImpactMs(ev);
    const castleAt = castleShotMs(ev);
    const bolt = lightningBoltOf(ev);
    const impactDelay = (ev.ambush && !ev.ranged && quickAt == null) ? Math.round(windup*0.5 + impactPad*0.5)   : quickAt != null ? quickAt : castleAt != null ? castleAt : ev._cleave ? windup : arrowShot ? arrowWind + arrowFlightMs() : bolt ? bolt.ms : windup + (ev.ranged ? projectile : impactPad);
    try{ const h = ev.type==='hit' && matchState._arrivalHold && matchState._arrivalHold.get(String(ev.targetUid)); if(h && h.card) h.card.hp = Math.max(0, (h.card.hp||0) - (ev.dmg||0)); }catch(e){}
    if(ev.type==='hit' && matchState._arrivalShown && ev.targetUid != null){ const s = matchState._arrivalShown.get(String(ev.targetUid)); if(s){ const live = s; setTimeout(()=>{ try{ live.hp = Math.max(0, (live.hp||0) - (ev.dmg||0)); }catch(e){} }, Math.max(0, impactDelay - 5)); } }
    if(ev.attDefId) keywordCuesForHit(ev, attEl, targetEl);
    const ufx = (window.UnitFX && ev.attDefId && ev.type==='hit') ? (()=>{ const o = UnitFX.resolve(getCardDefs()[ev.attDefId], false), look = isMine ? cardLookOf(matchState, ev.attUid, ev.attDefId) : '', sk = look && look.startsWith('skin:') ? UnitFX.SKINS[look.slice(5)] : null;
      if(sk){ Object.assign(o, sk.fx || {}); o.skin = look.slice(5); } return o; })() : null;
    if(ufx && ufx.attack && !ev.ranged && fxAtLeast('med') && !reducedMotion()){
      const atkEl = attEl || boardCardEl(ev.attUid);
      setTimeout(()=>{ try{ UnitFX.attackFx(ufx.attack, atkEl, targetEl, windup + impactPad); if(SoundKit[ufx.attack]) SoundKit.at(atkEl, ()=> SoundKit[ufx.attack](windup + impactPad)); }catch(e){} }, Math.round(windup*0.5));
    }
    else if(ufx && ufx.attack && !ev.ranged && SoundKit[ufx.attack]){ const atkEl = attEl || boardCardEl(ev.attUid);
      setTimeout(()=>{ try{ SoundKit.at(atkEl, ()=> SoundKit[ufx.attack](windup + impactPad)); }catch(e){} }, Math.round(windup*0.5)); }
    if(ev.ranged){
      if(!arrowShot && !boltShot && !bolt) SoundKit.launch();
      if(arrowShot){
        const shooter = boardCardEl(ev.attUid);
        try{ SoundKit.bowDraw(pa.fire, arrowWind); }catch(e){}
        setTimeout(()=>{ try{ SoundKit.arrowLoose(pa.fire); }catch(e){} }, arrowWind);
        setTimeout(()=>{ try{ if(ev.type!=='evaded') SoundKit.arrowThunk(pa.fire); }catch(e){} }, arrowWind + arrowFlightMs());
        if(pa.style === 'drop' && bxDropStone(shooter, targetEl, arrowWind, arrowFlightMs())){}
        else if(!pa.odd && window.FX && FX.H && FX.H.arrowShot && fxLevel() !== 'none' && FX.H.arrowShot(shooter || hqTileEl(ev.side), targetEl, {variant: FX.H.arrowVariant(pa, (getCardDefs()[ev.attDefId] || {}).effects), draw: arrowWind, flight: arrowFlightMs(),
          miss: ev.type === 'evaded', twin: pa.twin, plunge: pa.volley, archer: pa.archer, dmg: ev.dmg, castle: ev.type === 'hitHQ'})){}
        else if(window.SkillFX){ SkillFX.setImages(ARROW_PNG, FIRE_ARROW_PNG); SkillFX.bowShot(shooter || hqTileEl(ev.side), targetEl, {fire: pa.fire, draw: arrowWind, flight: arrowFlightMs(),
          light: (x, y, rgb, big)=>{ try{ const bfEl = document.getElementById('battlefieldEl'); if(battleWeather && battleWeather.flash && bfEl){ const b = bfEl.getBoundingClientRect(); battleWeather.flash((x - b.left)/b.width, (y - b.top)/b.height, rgb, big ? 0.9 : 0.55, big ? 0.5 : 0.3, big ? 800 : 500); } }catch(e){} }}); }
        else setTimeout(()=> spawnArrowProjectile(shooter || hqTileEl(ev.side), targetEl, pa.fire), arrowWind);
      }
      else if(bolt) drawLightningBolt(ev);
      else if(boltShot){   }
      else if(castleAt != null){ const bane = castleShotKind(ev) === 'bane';
        if(!(fxAtLeast('med') && window.FX && FX.C && FX.C.castleHerbBane)) castleThrowVfx(hqTileEl(ev.side), targetEl, bane ? '🧪' : dmgGlyph(ev.dmgType), castleAt); }
      else setTimeout(()=> spawnProjectile(boardCardEl(ev.attUid) || hqTileEl(ev.side), targetEl, dmgGlyph(ev.dmgType)), windup);
    }
    setTimeout(()=>{
      if(ev.type==='evaded'){ flashDodge(targetEl, ev.reason); maybeEmote(ev.targetUid, 'dodge'); return; }
      try{ battleLightAt(targetEl, ev.dmgType, ev.type==='hitHQ' || (ev.dmg||0) >= 8); }catch(e){}
      SoundKit.at(targetEl, ()=> SoundKit.hitAt(ev.dmg||0, ev.type==='hitHQ' || (ev.dmg||0) >= 8));
      if(ufx && !ev.ranged && !ev.armorBlocked && ufx.hit && ufx.hit!=='blunt'){
        try{ if(!reducedMotion() && fxAtLeast('low')) UnitFX.hitMark(ufx.hit, targetEl); if(SoundKit[ufx.hit]) SoundKit.at(targetEl, ()=> SoundKit[ufx.hit]()); }catch(e){}
      }
      const cd1K = cd1Kill(ev), cd1S = cd1IsSlam(ev, cd1K);
      const vrC = ev.type==='hit' ? vrBlow(ev, targetEl, cd1K) : 0, cd1K2 = cd1Fells(ev);
      { const heavy = ev.type==='hitHQ' || (ev.dmg||0) >= 8;
        if(ev.type==='hit') impactSquash(targetEl, ev.dmg||0);
        const cd1 = ev.type==='hit' ? cd1Slam(ev, targetEl, cd1K) : cd1Finale(ev);
        if(ev.type==='hitHQ' && !cd1) hitStop(cd1StopMs(Math.max(4, ev.dmg || 0)));
        if(heavy && cd1 !== 2) try{ Ambience.duck(0.45, 350); }catch(e){} }
      if(ev.type==='hit' || ev.type==='hitHQ') maybeEmote(ev.attUid, 'attack');
      if(ev.type==='hit' && ev.targetUid!=null) EMOTE_LAST_HIT.set(String(ev.targetUid), {by:ev.attUid, round:(matchState && matchState.round) || 0});
      if(ev.type==='hit') maybeSpeak(ev.attUid, 'onAttack');
      if(ev.type==='hit') maybeSpeak(ev.targetUid, null, 'onHit');
      if(ev.type==='hit'){ try{ const tc = currentCardByUid(ev.targetUid), td = tc && getCardDefs()[tc.defId], mx = (tc && (tc.maxHp || (td && td.health))) || 0;
        if(tc && tc.hp > 0) maybeEmote(ev.targetUid, ev.armorBlocked && !(ev.dmg>0) ? 'blocked' : (ev.dmgType==='heat' && Math.random()<0.5) ? 'burning' : (tc && mx && tc.hp > 0 && tc.hp <= mx*0.25) ? 'lowHp' : (ev.crit || (ev.dmg||0) >= 8) ? 'hurtBig' : 'hurt'); }catch(e){} }
      if(ev.armorBlocked) SoundKit.clang();
      if(ev.type==='hitHQ'){
        hqHitBigVfx(targetEl, ev.dmg, ev, cd1K2);
        const rib = hqRibbonFloatAnchor(ev.targetSide); if(rib) vrLook('contact', rib, {dmg: Math.max(8, ev.dmg || 0), type: ev.dmgType, crit: ev.crit, kill: !!cd1K2, stop: 90, up: ev.targetSide !== 'A', px: innerWidth < 700 ? 2 : 3, y: '0px'});
        dnFloat(rib || targetEl, ev.dmg, {type: ev.dmgType, crit: ev.crit, mods: ev.bulwark > 0 ? ['armor'] : null, blocked: ev.bulwark > 0, addCls:'hq-big', fit:false});
        try{ vfxcImpact(ev); }catch(e){}
        const mm = matchState;
        displayHqDamage(mm, ev.targetSide, ev.dmg);
        if((ev.dmg||0) >= 6) castleFoeMoment(ev.targetSide === 'B' ? 'theirs' : 'yours');   if(typeof maybeSpeakHQ==='function' && (ev.dmg||0) >= 8) maybeSpeakHQ(ev.targetSide, 'castleOnHit');
      }
      else {
        { const bon = ev.type === 'hit' ? fightSafe(()=> ui14HitBonus(ev), 'ui14HitBonus') : null;
          const vn = ev.type === 'hit' ? fightSafe(()=> ui32VenomOnly(ev), 'ui32VenomOnly') : 0;
          if(vn > 0){ const tel = boardCardEl(ev.targetUid); if(tel){ try{ recoilEl(tel, 0.6); floatText(tel, TX('ui.en7-float-poison', {n: vn}), 'poison'); SoundKit.poisonApply(); }catch(e){} } }
          else flashDmg(ev.targetUid, bon ? ev.dmg - bon.n : ev.dmg, ev.armorBlocked, ev.dmgType, ev.crit && !ev.ambush, ev.mods, ev.attDefId, cd1S ? (cd1K ? 'kill' : 1) : 0, vrC);
          if(vn <= 0 && ev.type === 'hit' && Array.isArray(ev.mods) && ev.mods.includes('feeble')) try{ vfx7Feeble(boardCardEl(ev.attUid)); }catch(e){}
          if(vn <= 0) try{ vfxcImpact(ev); }catch(e){}
          if(vn <= 0 && ev.crit && !ev.ambush) try{ vfxcCaveEcho(boardCardEl(ev.targetUid), true); }catch(e){}
          if(bon) ui14BonusHitVfx(ev.targetUid, bon); }
        armorBadgeGlow(targetEl, ev);
        const rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid];
        if(rc){
          rc.hp = Math.max(0, rc.hp - ev.dmg);
          if(rc.hp>0){
            const adf = (getCardDefs()[ev.attDefId]||{}).effects || {};
            const tdf = getCardDefs()[rc.defId || ev.targetDefId] || {};
            if(adf.poison && (ev.dmg > 0 || ev.elementalAmount > 0) && !ev.sweep && !(tdf.archetypes||[]).includes('Structure')) rc.poison = (rc.poison||0) + adf.poison;
            if(adf.bleed) rc.bleed = (rc.bleed||0) + adf.bleed;
          }
          else if(!ev.ranged && !ev.source && ev.attUid != null && killFeedOf(ev.attDefId)) fightSafe(()=> killMarkVfx(targetEl, ev.attUid), 'killMark');
        }
        updateCardHpDisplay(ev.targetUid); updateCardStatusDisplay(ev.targetUid);
      }
      if(ev.guardianRedirect) flashShield(targetEl);
    }, impactDelay);
    if(ev.type==='hit' && ev.targetUid!=null){ const pi = matchState._pendingImpacts || (matchState._pendingImpacts = {});
      let done; const pr = new Promise(res=> done = res); pr.landed = false; pi[String(ev.targetUid)] = pr;
      setTimeout(()=>{ pr.landed = true; done(); }, impactDelay + 20); }
  }
  if(ev.type==='render'){
    animateAttacker(ev.attUid, isMine);
    const oppEl = boardCardEl(ev.targetUid);
    SoundKit.curse();
    { const rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid]; if(rc && ev.daunt) rc.dauntN = ev.total != null ? ev.total : (rc.dauntN||0) + ev.amount; }
    setTimeout(()=> floatText(oppEl, ev.daunt ? '😨 '+ev.amount : '-'+ev.amount+'⚔', 'debuff'), animMs().windup+60);
  }
  if(ev.type==='statusFx' && ev.kind==='dauntFade'){ const rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid]; if(rc) rc.dauntN = ev.left; }
  if(ev.type==='positionBeam'){ const el = boardCardEl(ev.uid); if(el) floatText(el, `🌈 ${TX('ui.act-position-beam')} ${ev.amount}`, 'gold'); fightSafe(()=> positionBeamVfx(ev), 'positionBeam'); }
  if(ev.type==='pounce'){
    const el = boardCardEl(ev.uid);
    if(el){ floatText(el, `🐾 Pounce ${ev.amount}`, 'gold'); }
  }
  if(ev.type==='rally'){
    const el = boardCardEl(ev.uid);
    SoundKit.rallyTone();
    (ev.uids || []).forEach(u=>{ const rc = matchState && matchState.replayCards && matchState.replayCards[u]; if(rc){ rc.rallyBonus = (rc.rallyBonus || 0) + (ev.amount || 0); try{ updateCardAtkDisplay(u); }catch(e){} } });
    if(el){
      floatText(el, `🚩 Rally! +${ev.amount}/+0`, 'gold');
      el.classList.add('rally-pulse');
      setTimeout(()=> el.classList.remove('rally-pulse'), 700);
    }
  }
  if(ev.type==='arrow'){ matchState.pendingArrow = {uid: ev.uid, fire: !!ev.fire, style: ev.style || null, ice: !!ev.ice, twin: !!ev.twin, volley: !!ev.volley, archer: !!ev.archer, odd: !!(ev.bola || ev.lasso)}; }
  if(ev.type==='earthquake'){
    const el = boardCardEl(ev.uid);
    SoundKit.earthquakeTone();
    playEarthquake(4);
    if(el) floatText(el, '🌋 Earthquake!', 'debuff');
  }
  if(ev.type==='hit' && ev.backstab){ const el = boardCardEl(ev.targetUid), at = boardCardEl(ev.attUid); try{ SoundKit.backstabSlice(); }catch(e){} if(el) floatText(el, `🗡️ Backstab +${ev.backstab}`, 'debuff');
    try{ if(el && window.SkillFX && SkillFX.backstab){ const fromLeft = at ? at.getBoundingClientRect().left < el.getBoundingClientRect().left : true; SkillFX.backstab(el, fromLeft); } }catch(e){} }
  if(ev.type==='hit' && !ev.source){ try{ const defs = getCardDefs(), ad = defs[ev.attDefId], td = defs[ev.targetDefId];
    if(ad && td && ad.effects && (ad.effects.boomerang || ad.effects.bananarang || Number(ad.effects.antiAir) > 0) && window.SkillFX && SkillFX.boomerang){ const a = boardCardEl(ev.attUid), t = boardCardEl(ev.targetUid); if(a && t && !ev.viaCastle  ){ SoundKit.boomerangWhirr(); const key = String(ev.attUid); if((ev.boomerang && !ev.friendly) || (matchState && matchState.boomerangBack === key)){ if(matchState) matchState.boomerangBack = null; (SkillFX.boomerangReturn || SkillFX.boomerang)(a, t, {flight:420, key}); } else (SkillFX.boomerangThrow || SkillFX.boomerang)(a, t, {flight:420, key}); } } }catch(e){} }
  if(ev.type==='hitHQ' && !ev.source){ try{ const ad = getCardDefs()[ev.attDefId]; if(ad && ad.effects && (ad.effects.boomerang || ad.effects.bananarang || Number(ad.effects.antiAir) > 0) && window.SkillFX && SkillFX.boomerangCastle){ const a = boardCardEl(ev.attUid), c = hqTileEl(ev.targetSide || 'B'); if(a && c){ SoundKit.boomerangWhirr(); const key = String(ev.attUid); if(ev.boomerang || (matchState && matchState.boomerangBack === key)){ if(matchState) matchState.boomerangBack = null; en2BoomCastleReturn(a, c, ev.thenUid != null ? boardCardEl(ev.thenUid) : null, {flight:420, key, finale: ui14BoomLethal(ev)});   } else en2BoomCastleThrow(a, c, {flight:420, key}); }   } }catch(e){} }
  if(ev.type==='boomerangReturn'){ const el = boardCardEl(ev.uid); if(el) floatText(el, '🪃 Boomerang returns!', 'quick'); if(matchState) matchState.boomerangBack = String(ev.uid); }
  if(ev.type==='tide' && matchState && matchHasTide(matchState)) tideWaveVfx(ev.tide);
  if(ev.type==='tide' && matchState && matchHasTide(matchState)) setTimeout(()=>{ try{ if(matchState && !matchState.over) renderHand(); }catch(e){} }, 0);
  if(ev.type==='advance'){ clearTimeout(window.__bwAdvT); window.__bwAdvT = setTimeout(()=>{ try{ renderBoard(); }catch(e){} const el = boardCardEl(ev.uid); if(el) floatText(el, '⬆', 'quick'); }, 60); }
  if(ev.type==='boomerangWhiff'){ const el = boardCardEl(ev.uid); if(el) missCallout(el, 'whiff'); try{ SoundKit.boomerangWhirr && SoundKit.boomerangWhirr(); }catch(e){}
    try{ const key = String(ev.uid); if(el && matchState && matchState.boomerangBack === key && window.SkillFX && SkillFX.boomerangReturn){ matchState.boomerangBack = null; SkillFX.boomerangReturn(el, null, {flight:420, key, whiff:true}); } }catch(e){} }
  if(ev.type==='boomerangCaught'){ const el = boardCardEl(ev.uid); if(el) floatText(el, '🪃 Caught!', 'quick'); }
  if(ev.type==='kingSlayer'){
    const el = boardCardEl(ev.targetUid);
    SoundKit.kingSlayerTone();
    if(el) floatText(el, `🗡️ King Slayer! +${ev.amount}`, 'debuff');
  }
  if(ev.type==='frenzy'){
    const el = boardCardEl(ev.attUid);
    if(ev.desperado && SoundKit.lastStand) SoundKit.lastStand();   else if(ev.coffee){}
    else if(ev.twin && SoundKit.twinShing) SoundKit.twinShing(); else SoundKit.frenzyTone();
    if(el && !ev.coffee) floatText(el, ev.desperado ? `🤠 ${TX('ui.skn-desperado')}!` : ev.twin ? '⚔⚔ Twin Strike!' : '🔥 Frenzy!', 'quick');
  }
  if(ev.type==='sweepWhiff' && ev._cleave){
    if(ev._cleave === 'L') cleaveSwingStart(ev, ev.side==='A');
    const p = ev._cleaveSlot;
    if(p) setTimeout(()=>{ try{ const ft = document.createElement('div'); ft.className = 'sweep-whiff-label'; ft.textContent = 'whoosh';
      ft.style.cssText = `left:${p.x}px; top:${p.y - (p.w || 90)*0.3}px;`; document.body.appendChild(ft); setTimeout(()=> ft.remove(), 900); }catch(e){} }, animMs().windup);
  }
  else if(ev.type==='sweepWhiff'){
    const near = boardCardEl(ev.nearUid), att = boardCardEl(ev.attUid);
    if(near){
      const r = near.getBoundingClientRect(), gap = Math.max(8, r.width * 0.12), sign = ev.dir === 'left' ? -1 : 1;
      const x = r.left + r.width/2 + sign * (r.width + gap), y = r.top + r.height/2;
      animateAttacker(ev.attUid, ev.side==='A', {leanX: sign * 16, sweep:true});
      setTimeout(()=>{
        try{ SoundKit.sweepTone && SoundKit.sweepTone(); }catch(e){}
        const sl = document.createElement('div'); sl.className = 'sweep-whiff' + (sign < 0 ? ' is-left' : ''); sl.setAttribute('aria-hidden','true');
        sl.style.cssText = `left:${x}px; top:${y}px; --sw:${Math.round(r.width*0.9)}px; --sh:${Math.round(r.height*0.75)}px;`;
        document.body.appendChild(sl); setTimeout(()=> sl.remove(), 650);
        const ft = document.createElement('div'); ft.className = 'sweep-whiff-label'; ft.textContent = 'whoosh'; ft.style.cssText = `left:${x}px; top:${y - r.height*0.2}px;`;
        document.body.appendChild(ft); setTimeout(()=> ft.remove(), 900);
      }, animMs().windup);
    }
  }
  if(ev.type==='fastForward'){
    const el = boardCardEl(ev.uid);
    if(el){ floatText(el, `⏩ ×${ev.n}`, 'quick'); el.classList.remove('ff-blur'); void el.offsetWidth; el.classList.add('ff-blur'); setTimeout(()=> el.classList.remove('ff-blur'), 800); }
    try{ SoundKit.swipeTone && SoundKit.swipeTone(); setTimeout(()=>{ try{ SoundKit.swipeTone(); }catch(e){} }, 90); }catch(e){}
  }
  if(ev.type==='swipeLumber'){
    const from = hqTileEl(ev.targetSide), to = boardCardEl(ev.attUid);
    try{ SoundKit.coin && SoundKit.coin(); }catch(e){}
    if(from && to){ try{ spawnProjectile(from, to, '🪵'); }catch(e){} }
    if(to) setTimeout(()=> floatText(to, `🫳 +${ev.amount}🪵`, 'gold'), 380);
  }
  if(ev.type==='converge'){
    const pid = ev.targetSide==='A' ? 1 : 2, m = matchState, rr = m && m.replayRows && m.replayRows[pid];
    const src = boardCardEl(ev.uid); if(src) floatText(src, '🧲 Converge!', 'quick');
    try{ SoundKit.shift && SoundKit.shift(); }catch(e){}
    if(m && m.replayCards) (ev.moves||[]).forEach(mv=>{ if(m.replayCards[mv.uid]) m.replayCards[mv.uid].slot = mv.to; });
    if(rr){
      const all = ['left','center','right'].flatMap(ln=> rr[ln]);
      const slotOf = u=>{ const mv = (ev.moves||[]).find(x=> String(x.uid)===String(u)); if(mv) return mv.to; const rc = m.replayCards && m.replayCards[u]; return rc && rc.slot!=null ? rc.slot : 0; };
      rr.center = all.filter(u=> slotOf(u)===0); rr.left = all.filter(u=> slotOf(u)<0).sort((a,b)=> Math.abs(slotOf(a))-Math.abs(slotOf(b))); rr.right = all.filter(u=> slotOf(u)>0).sort((a,b)=> slotOf(a)-slotOf(b));
    }
    try{ renderBoard({}); }catch(e){}
  }
  if(ev.type==='statusFx'){
    try{ maybeBark(ev.attUid, 'trigger'); }catch(e){}
    maybeSpeak(ev.attUid, null, 'onSkill');
    { const ON_TARGET = {poison:'poisoned', freeze:'frozen', bleed:'hurt', expose:'hurt', stun:'dazed', stunOnHit:'dazed', stagger:'dazed', paralyze:'dazed', sleep:'sleepy', blind:'blinded', tipsy:'dazed', confuse:'dazed', shock:'shocked', cleanse:'healed', addWait:'sleepy'};
      const ON_SELF = {berserk:'rage', momentum:'pumped', grit:'pumped', esprit:'pumped'};
      if(ev.targetUid!=null && ON_TARGET[ev.kind]) maybeEmote(ev.targetUid, ON_TARGET[ev.kind]);
      else if(ON_SELF[ev.kind]) maybeEmote(ev.attUid, ON_SELF[ev.kind]); }
    const el = boardCardEl(ev.targetUid);
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid];
    en20StatusFx(ev, el, rc);
    if(ev.kind==='hugeLock') bloom2HugeLockFx(ev, el);
    if(ev.kind==='poison'){ if(ev.via === 'barbs' && SoundKit.barbsSting) SoundKit.barbsSting(); else SoundKit.poisonApply();   if(el) floatText(el, TX('ui.en7-float-poison', {n: ev.amount}), 'poison')  ; if(rc) rc.poison = (rc.poison||0) + ev.amount; }
    if(ev.kind==='thaw'){ try{ SoundKit.thawTone(); }catch(e){} if(rc){ rc.frozen = Math.max(0, ev.left|0); if(!ev.left) rc.permafrost = 0; } if(!ev.left) try{ SoundKit.iceFall(); }catch(e){} if(!vrLook('iceOut', el, {left: ev.left|0}) && el && !ev.left) floatText(el, '❄ Thawed', 'heal'); updateCardStatusDisplay(ev.targetUid); }
    if(ev.kind==='permafrost'){ if(rc) rc.permafrost = Math.max(0, ev.left|0); if(el) floatText(el, TX('ui.fb2-permafrost-float'), 'debuff'); try{ SoundKit.freezeChime(); }catch(e){} updateCardStatusDisplay(ev.targetUid); }
    if(ev.kind==='nullify'){ try{ SoundKit.stunTone(); }catch(e){} if(el){ floatText(el, '🚫 Nullified', 'debuff'); el.classList.remove('nullify-flash'); void el.offsetWidth; el.classList.add('nullify-flash'); setTimeout(()=> el.classList.remove('nullify-flash'), 700); } }
    if(ev.kind==='sacrificed'){ const se = boardCardEl(ev.attUid); if(se){ floatText(se, '🦷 Sacrifice', 'debuff'); se.classList.add('sac-chomp'); setTimeout(()=> se.classList.remove('sac-chomp'), 700); } }
    if(ev.kind==='leaderBoon'){ setTimeout(()=>{ const e2 = boardCardEl(ev.targetUid); if(e2){ floatText(e2, `🚩 +${ev.atk}/+${ev.hp}`, 'heal slow'); e2.classList.add('surge-glow'); setTimeout(()=> e2.classList.remove('surge-glow'), 1400); } }, 450); }
    if(ev.kind==='surge'){ try{ SoundKit.rageRoar ? SoundKit.rageRoar() : SoundKit.swipeTone(); }catch(e){} if(el){ floatText(el, `🌋 +${ev.atk}/+${ev.hp}`, 'heal slow'); el.classList.add('surge-glow'); setTimeout(()=> el.classList.remove('surge-glow'), 1400); } }
    else if(ev.kind==='shellUp'){ if(rc){ rc.shellUntil = 1; rc.shellArmor = ev.amount; if(!ev.armorOnly) rc.tempHp = ev.amount;   } try{ updateCardStatusDisplay(ev.targetUid); }catch(e){}   try{ if(!ui27Away()) SoundKit.shellUp(); }catch(e){}   ui31ShellPop(el); if(el){ el.classList.remove('shell-sweep'); void el.offsetWidth; el.classList.add('shell-sweep'); setTimeout(()=> el.classList.remove('shell-sweep'), 900); setTimeout(()=> floatText(el, '🐢 Shell!', 'heal slow'), 450); } }
    else if(ev.kind==='shellDown'){ if(rc){ rc.shellUntil = null; rc.shellArmor = 0; rc.tempHp = 0; } try{ updateCardStatusDisplay(ev.targetUid); }catch(e){}   }
    else if(ev.kind==='swimmer'){ try{ SoundKit.splash ? SoundKit.splash() : SoundKit.swipeTone(); }catch(e){} if(el) floatText(el, '🏊 Quick!', 'quick'); }
    else if(ev.kind==='tailwind'){ try{ SoundKit.swipeTone(); }catch(e){} if(el) floatText(el, ev.heavy ? '🪁 ' + TX('ui.eng20-float-heavy-tail') : ev.quick ? '🪁 Tailwind: Speed 2!' : '🪁 Tailwind!', 'quick'); }
    else if(ev.kind==='bludgeon'){ const t = boardCardEl(ev.targetUid); if(t) shakeEl(t); if(t) floatText(t, '🔨 ' + [ev.atkLost ? '−1⚔' : '', ev.broke ? w2BrokeName(ev.broke) + ' broken' : ''].filter(Boolean).join(' · '), 'debuff'); if(ev.atkLost && rc && rc.atk != null){ rc.atk = Math.max(0, rc.atk - ev.atkLost); try{ updateCardAtkDisplay(ev.targetUid); }catch(e){} } }
    else if(ev.kind==='shed'){ try{ SoundKit.shedTone(); }catch(e){} if(el) floatText(el, ev.molt ? `🦀 +${ev.amount||1}/+${ev.amount||1} · ⏪ +1 Wait` : '🐍 +1/+1', 'heal'); if(ev.molt && rc){ rc.wait = (rc.wait||0) + 1; try{ updateCardWaitDisplay(ev.targetUid, rc.wait); }catch(e){} } }
    else if(ev.kind==='rocket'){ if(el) floatText(el, '🚀 Rocket!', 'quick'); }
    else if(ev.kind==='coffee'){ try{ SoundKit.coffeeTone(); }catch(e){} if(el) floatText(el, ev.twice ? '☕ ×2' : `☕ −${ev.amount} ⏳`, 'quick'); }
    else if(ev.kind==='chilli'){ try{ SoundKit.chilliTone(); }catch(e){} if(el) floatText(el, `🌶️ +${ev.amount}⚔ 🔥`, 'buff'); }
    else if(ev.kind==='chilliBurn'){ if(el) dnFloat(el, ev.amount, {type:'chilli', mods: ev.mods}); }
    else if(ev.kind==='coffeeCrash'){ if(el) floatText(el, '😴 Crash', 'stun'); }
    else if(ev.kind==='inspiredSpent'){ pl2InspireSpent(ev); }
    else if(ev.kind==='inspired'){ pl2InspireFx(ev, rc); }
    else if(ev.kind==='frostbite'){ if(el) floatText(el, `🥶 Frostbite +${ev.amount}/+${ev.amount}`, 'buff'); try{ SoundKit.freezeChime(); }catch(e){} }
    else if(ev.kind==='firstBlood'){ if(el) floatText(el, `🩸 First blood +${ev.amount}`, 'debuff'); try{ SoundKit.backstabSlice ? SoundKit.backstabSlice() : null; }catch(e){} }
    else if(ev.kind==='octolash'){ if(el) floatText(el, `🐙 Octolash ×${ev.amount}`, 'quick'); }
    else if(ev.kind==='creativity'){ if(el) floatText(el, `🎨 +${ev.amount||1}`, 'buff'); if(rc){ rc.creativity = ev.total != null ? ev.total : (rc.creativity||0) + (ev.amount||1); try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} } }
    else if(ev.kind==='prayer'){ try{ SoundKit.prayerTone(); }catch(e){} if(el) floatText(el, `📿 +${ev.amount||1}`, 'buff'); if(rc){ rc.prayerTokens = ev.total != null ? ev.total : (rc.prayerTokens||0) + (ev.amount||1); try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} } }
    else if(ev.kind==='expose'){ SoundKit.exposeTone(); if(el) floatText(el, '🎯 Exposed', 'debuff'); if(rc){ rc.exposed = Math.max(rc.exposed||0, ev.amount||1); try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} } }
    else if(ev.kind==='exposedHit'){ if(rc){ rc.exposed = ev.amount||0; try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} } }
    else if(ev.kind==='exposeFade'){ if(rc){ rc.exposed = 0; try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} } }
    else if(ev.kind==='stun'){ v3Stun(ev, el); if(rc) rc.stunned = true; }
    else if(ev.kind==='debuffAttack'){ SoundKit.curse(); statChangeVfx(ev.targetUid, -(ev.amount||0), -(ev.amount2||0)); }
    else if(ev.kind==='addWait'){ SoundKit.curse(); if(el) floatText(el, '+'+ev.amount+'⏳', 'debuff'); }
    else if(ev.kind==='daunt'){ try{ SoundKit.curse(); }catch(e){} if(el) floatText(el, '😨 −'+ev.amount+'⚔', 'debuff'); if(rc){ rc.daunts = (rc.daunts || []).concat({n:ev.amount}); } }
    else if(ev.kind==='recoil'){ try{ SoundKit.recoilTone(); }catch(e){} if(el){ dnFloat(el, ev.amount, {mods: ev.mods});   try{ recoilEl(el, 0.7); }catch(e){} } }
    else if(ev.kind==='ichor'){ if(el){ dnFloat(el, ev.amount, {type:'acid', mods: ev.mods}); if(ev.armor) floatText(el, '−1🛡', 'debuff');   try{ recoilEl(el, 0.6); }catch(e){} } if(rc){ rc.bleed = (rc.bleed||0) + 1; if(ev.armor) rc.armorLoss = (rc.armorLoss||0) + 1; } }
    else if(ev.kind==='cower'){ if(el) floatText(el, ev.mode === 'flee' ? `🫣 Backs off${ev.amount ? ' +' + ev.amount : ''}` : ev.mode === 'armor' ? `🫣 +${ev.armor||0}🛡` : '🫣 Hides', ev.mode === 'flee' && ev.amount ? 'heal' : 'debuff');
      if(rc){ rc.cowering = true; try{ const ce = boardCardEl(ev.targetUid); if(ce) ce.querySelectorAll('.ab-cower').forEach(x=> x.outerHTML = eng15CowerChip(getCardDefs()[rc.defId] && getCardDefs()[rc.defId].effects || {}, true)); }catch(e){} } }
    else if(ev.kind==='armorShred'){ try{ SoundKit.rendTone(); }catch(e){} if(el) floatText(el, '−'+ev.amount+'🛡 for good', 'debuff'); if(rc){ rc.armorLoss = (rc.armorLoss||0) + ev.amount - (ev.tempered||0); if(ev.tempered) rc.tempered = Math.max(0, (rc.tempered||0) - ev.tempered); } updateCardStatusDisplay(ev.targetUid);   }
    else if(ev.kind==='scar'){ SoundKit.scarMark(); if(el) floatText(el, '+'+ev.amount+'🗡', 'debuff'); if(rc) rc.scar = (rc.scar||0) + ev.amount; }
    else if(ev.kind==='cleanse'){ SoundKit.cleanseTone(); if(el){ floatText(el, ev.amount ? `✨ Cleansed ${ev.amount}` : '✨ Cleansed', 'heal'); cleanseVfx(el); } if(rc && !ev.amount){ rc.bleed=0; rc.scar=0; rc.exposed=0; rc.exploit=0; rc.vulnerable=0; rc.feeble=0;   rc.shocked=0; rc.corrode=0; rc.brittle=0; rc.staggered=0; rc.armorLoss=0; }   }
    else if(ev.kind==='stanch'){ try{ SoundKit.cleanseTone(); }catch(e){} if(el){ floatText(el, `🩹 -${ev.amount} 🩸`, 'heal'); cleanseVfx(el); } if(rc) rc.bleed = Math.max(0, (rc.bleed||0) - (ev.amount||0)); }
    else if(ev.kind==='grit'){ SoundKit.gritUp(); if(el) floatText(el, '+'+ev.amount+'⚔', 'gold'); }
    else if(ev.kind==='freeze'){
      if(ui31WasFrozen(ev, rc, el)) ui31FrostRefresh(el); else { SoundKit.freezeChime(); if(el){ shakeEl(el); if(!vrLook('iceIn', el)) floatText(el, '❄ Frozen', 'debuff'); } }
      if(rc) rc.frozen = (rc.frozen||0) + 1; }
    else if(ev.kind==='sleep'){ SoundKit.sleepTone(); if(el) floatText(el, '💤 Asleep', 'debuff'); if(rc) rc.asleep = ev.left != null ? ev.left : (rc.asleep||0) + 1; }
    else if(ev.kind==='paralyze'){ SoundKit.paralyzeBuzz(); if(el){ shakeEl(el); floatText(el, '⚡ Paralyzed', 'debuff'); } if(rc) rc.paralyzed = (rc.paralyzed||0) + 1; }
    else if(ev.kind==='stunOnHit'){ v3Stun(ev, el); if(rc) rc.stunned = true; }
    else if(ev.kind==='blind'){ SoundKit.blindTone(); if(el) floatText(el, '👁 Blinded', 'debuff'); if(rc) rc.blind = (rc.blind||0) + 1; }
    else if(ev.kind==='tipsy'){ SoundKit.blindTone(); if(el) floatText(el, '🍺 Tipsy', 'debuff'); if(rc) rc.tipsy = (rc.tipsy||0) + 1; }
    else if(ev.kind==='confuse'){ SoundKit.confuseWarble();   if(el) floatText(el, '❓ Confused', 'debuff'); if(rc) rc.confused = (rc.confused||0) + 1; }
    else if(ev.kind==='shock'){ SoundKit.shockTone(); if(el){ shakeEl(el); glitchVfx(el); floatText(el, '🌩 Shocked', 'debuff'); } if(rc) rc.shocked = (rc.shocked||0) + 1; }
    else if(ev.kind==='corrode'){ SoundKit.corrodeTone(); if(el) floatText(el, '-'+ev.amount+'⚔ 🧪', 'debuff'); if(rc) rc.corrode = ev.total != null ? ev.total : Math.max(rc.corrode||0, ev.amount||0); }
    else if(ev.kind==='stagger'){ SoundKit.staggerTone(); if(el){ shakeEl(el); floatText(el, '💢 Staggered', 'debuff'); } if(rc) rc.staggered = (rc.staggered||0) + 1; }
    else if(ev.kind==='berserk'){ const attEl = boardCardEl(ev.attUid); SoundKit.berserkTone(); if(attEl){ shakeEl(attEl); floatText(attEl, '😡 Berserk! +'+ev.amount+'⚔', 'gold'); } }
    else if(ev.kind==='momentum'){ const attEl = boardCardEl(ev.attUid); SoundKit.momentumTone(); if(attEl) floatText(attEl, '⌰ +'+ev.amount+'⚔', 'gold'); }
    else if(ev.kind==='bloodlust'){ const attEl = boardCardEl(ev.attUid); try{ SoundKit.bleedTick(); }catch(e){} if(attEl) floatText(attEl, `🩸 Bloodlust +${ev.amount}⚔`, 'debuff'); }
    else if(ev.kind==='pack'){ setTimeout(()=>{ try{ statChangeVfx(ev.attUid, 0, ev.amount); const el = boardCardEl(ev.attUid); if(el) floatText(el, '🐺 Pack!', 'quick'); SoundKit.momentumTone && SoundKit.momentumTone(); }catch(e){} }, 420); }
    else if(ev.kind==='bleed'){ SoundKit.bleedApply(); if(el) floatText(el, TX('ui.en7-float-bleed', {n: ev.amount}), 'bleed')  ; if(rc) rc.bleed = (rc.bleed||0) + ev.amount; }
    else if(ev.kind==='esprit'){ const attEl = boardCardEl(ev.attUid); SoundKit.espritTone(); if(attEl) floatText(attEl, '🤝 +'+(ev.amount||0)+'⚔'+(ev.hp ? ' +'+ev.hp+'❤' : ''), 'gold'); }
    if(ev.kind==='poison' || ev.kind==='stun' || ev.kind==='scar' || ev.kind==='cleanse' || ev.kind==='freeze' || ev.kind==='sleep' || ev.kind==='paralyze' || ev.kind==='stunOnHit' || ev.kind==='blind' || ev.kind==='shock' || ev.kind==='corrode' || ev.kind==='bleed' || ev.kind==='stagger' || ev.kind==='daunt'  ) updateCardStatusDisplay(ev.targetUid);
  }
  if(ev.type==='statusFx' && ev.kind==='healPoison'){
    const el = boardCardEl(ev.targetUid), rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid], n = ev.amount|0, end = Math.max(0, ev.left|0);
    const step = last=>{ if(rc) rc.poison = last ? end : Math.max(end, (rc.poison||0) - 1); try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} };
    try{ SoundKit.cleanseTone(); }catch(e){}
    if(el && n > 0 && window.SkillFX && SkillFX.poisonPop && fxAtLeast('low') && !reducedMotion()) SkillFX.poisonPop(el, n, {onEach:(i, last)=> step(last)});
    else step(true);
    if(el && n > 0) try{ floatText(el, `-${n} ☠`, 'heal'); }catch(e){}
  }
  if(ev.type==='heal'){
    const el = boardCardEl(ev.targetUid); maybeEmote(ev.targetUid, 'healed');
    const isBloom = ev.attUid !== ev.targetUid && (getCardDefs()[ev.attDefId]||{}).effects && (getCardDefs()[ev.attDefId]||{}).effects.bloom;
    if(isBloom){
      SoundKit.bloomTone();
      const srcEl = boardCardEl(ev.attUid);
      if(srcEl) floatText(srcEl, '🌸', 'heal');
    } else {
      SoundKit.healTone();
    }
    const regenSelf = !!(el && ev.attUid != null && String(ev.attUid) === String(ev.targetUid) && ((getCardDefs()[ev.attDefId]||{}).effects||{}).regen
      && window.SkillFX && SkillFX.regen && fxAtLeast('med') && !reducedMotion() && skillFxOnce('regen' + ev.targetUid));
    if(regenSelf){ const amt = ev.amount, uid = ev.targetUid; try{ SkillFX.regen(el, {onDone:()=>{ const e2 = boardCardEl(uid) || el; if(e2 && e2.isConnected) floatText(e2, '➕'+amt, 'heal'); }}); }catch(e){ floatText(el, '➕'+ev.amount, 'heal'); } }
    else if(el){ floatText(el, '➕'+ev.amount, 'heal'); try{ if(window.SkillFX && SkillFX.healPlus && fxAtLeast('low') && !reducedMotion()) SkillFX.healPlus(el, {n:ev.amount}); }catch(e){} }
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid];
    if(rc){ rc.hp = Math.min(rc.maxHp||(rc.hp+ev.amount), rc.hp + ev.amount); }
    updateCardHpDisplay(ev.targetUid);
  }
  if(ev.type==='sap'){
    const el = boardCardEl(ev.attUid);
    SoundKit.sapDrain();
    if(el) floatText(el, '➕'+ev.amount, 'heal');
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.attUid];
    if(rc){ rc.hp = Math.min(rc.maxHp||(rc.hp+ev.amount), rc.hp + ev.amount); }
    updateCardHpDisplay(ev.attUid);
  }
  if(ev.type==='explode'){
    const el = boardCardEl(ev.uid);
    SoundKit.boom();
    if(el){ shakeEl(el); floatText(el, '💣 Boom!', 'debuff'); }
  }
  if(ev.type==='namedBuff'){
    if(ev.broodkeeper && SoundKit.broodTend) SoundKit.broodTend(); else SoundKit.buffUp(); if(!ev.broodkeeper && (ev.amount||0) + (ev.amount2||0) >= 6) SoundKit.growthSwell();
    statChangeVfx(ev.targetUid, ev.amount||0, ev.amount2||0, !!ev.broodkeeper);
  }
  if(ev.type==='thorns'){
    SoundKit.thornsTone(); flashDmg(ev.targetUid, ev.dmg, false);
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid];
    if(rc) rc.hp = Math.max(0, rc.hp - ev.dmg);
    updateCardHpDisplay(ev.targetUid);
  }
  if(ev.type==='reflect'){
    SoundKit.reflectTone(); flashDmg(ev.targetUid, ev.dmg, false);
    const el = boardCardEl(ev.targetUid); if(el) floatText(el, '🪞', 'quick');
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid];
    if(rc) rc.hp = Math.max(0, rc.hp - ev.dmg);
    updateCardHpDisplay(ev.targetUid);
  }
  if(ev.type==='pierceHQ'){
    const el = hqTileEl(ev.targetSide);
    SoundKit.pierceTone();
    if(el) flashHqDamage(el);
    { const at = hqRibbonFloatAnchor(ev.targetSide) || el; if(at) dnFloat(at, ev.dmg, {addCls:'hq-big', fit:false}); }
    const mm = matchState;
    displayHqDamage(mm, ev.targetSide, ev.dmg);
  }
  if(ev.type==='overwhelmHQ'){
    const el = hqTileEl(ev.targetSide);
    SoundKit.overwhelmTone();
    if(el){ shakeEl(el); flashHqDamage(el); }
    { const at = hqRibbonFloatAnchor(ev.targetSide) || el; if(at) dnFloat(at, ev.dmg, {addCls:'hq-big', fit:false}); }
    const mm = matchState;
    displayHqDamage(mm, ev.targetSide, ev.dmg);
  }
  if(ev.type==='wave'){
    const el = boardCardEl(ev.targetUid); try{ SoundKit.splash(); }catch(e){}
    const rideFx = !!(window.SkillFX && SkillFX.waveRide && hasGsap() && !reducedMotion() && fxAtLeast('low'));
    const sc = (()=>{ try{ const w = el && el.offsetWidth, r = w ? el.getBoundingClientRect().width / w : 1; return r > .05 && r < 20 ? r : 1; }catch(e){ return 1; } })();
    if(el) floatText(el, ev.blocked ? (ev.bob ? '〰️ Bob' : ev.awash ? '〰️ ' + TX('ui.fxaud2-float-currents') : '〰️ Wave!') : `〰️ ${ev.dir === 'left' ? '←' : '→'}${ev.cols > 1 ? ' ' + ev.cols : ''}`, 'quick');
    if(ev.blocked && el && rideFx && SkillFX.waveBob) SkillFX.waveBob(el, {dir:ev.dir, scale:sc, speed:(matchState && matchState.speedMult) || 1, touch:(ev.touchUids || []).map(u=> boardCardEl(u)).filter(Boolean)});
    const fromRect = el && !ev.blocked ? el.getBoundingClientRect() : null;
    if(!ev.blocked){ const m = matchState, pid = ev.targetSide==='A' ? 1 : 2, rr = m && m.replayRows && m.replayRows[pid];
      if(!ev.slotMode && rr && Array.isArray(ev.order)){ const L = rr.left.length, C = rr.center.length, o = ev.order;
        rr.left = o.slice(0, L).reverse(); rr.center = o.slice(L, L + C); rr.right = o.slice(L + C); }
      else if(ev.slotMode){
        if(m && m.replayCards) (ev.moves||[]).forEach(mv=>{ if(m.replayCards[mv.uid]) m.replayCards[mv.uid].slot = mv.to; });
        if(rr){ const all = ['left','center','right'].flatMap(ln=> rr[ln]);
          const slotOf = u=>{ const mv = (ev.moves||[]).find(x=> String(x.uid)===String(u)); if(mv) return mv.to; const rc = m.replayCards && m.replayCards[u]; return rc && rc.slot!=null ? rc.slot : 0; };
          rr.center = all.filter(u=> slotOf(u)===0); rr.left = all.filter(u=> slotOf(u)<0).sort((a,b)=> Math.abs(slotOf(a))-Math.abs(slotOf(b))); rr.right = all.filter(u=> slotOf(u)>0).sort((a,b)=> slotOf(a)-slotOf(b)); }
      } else if(rr && ev.aUid != null){ let aL=null, aI=-1, bL=null, bI=-1;
        ['left','center','right'].forEach(ln=>{ const ia = rr[ln].indexOf(ev.aUid); if(ia!==-1){ aL=ln; aI=ia; } const ib = rr[ln].indexOf(ev.bUid); if(ib!==-1){ bL=ln; bI=ib; } });
        if(aL && bL){ const t = rr[aL][aI]; rr[aL][aI] = rr[bL][bI]; rr[bL][bI] = t; } }
      try{ renderBoard({collapseLandingUids:[]}); }catch(e){}
      const e2 = boardCardEl(ev.targetUid);
      if(e2 && fromRect && rideFx) SkillFX.waveRide(e2, {from:fromRect, dir:ev.dir, scale:sc, speed:(matchState && matchState.speedMult) || 1, touch:[ev.swapUid, ev.crashUid].filter(u=> u != null).map(u=> boardCardEl(u)).filter(Boolean)}); }
  }
  if(ev.type==='charge'){ updateChargeBadge(ev.uid, ev.left, !!ev.fired); if(ev.fired){ const el = boardCardEl(ev.uid); if(el) floatText(el, '⏲️ Charge!', 'gold'); try{ SoundKit.gritUp(); }catch(e){} } }
  if(ev.type==='restless'){ const m = matchState, pid = ev.side==='A' ? 1 : 2, rr = m && m.replayRows && m.replayRows[pid];
    const moves = [{uid:ev.uid, to:ev.to}].concat(ev.swapUid != null ? [{uid:ev.swapUid, to:ev.from}] : []);
    if(m && m.replayCards) moves.forEach(mv=>{ if(m.replayCards[mv.uid]) m.replayCards[mv.uid].slot = mv.to; });
    if(rr){ const all = ['left','center','right'].flatMap(ln=> rr[ln]); const slotOf = u=>{ const mv = moves.find(x=> String(x.uid)===String(u)); if(mv) return mv.to; const rc = m.replayCards && m.replayCards[u]; return rc && rc.slot!=null ? rc.slot : 0; };
      rr.center = all.filter(u=> slotOf(u)===0); rr.left = all.filter(u=> slotOf(u)<0).sort((a,b)=> Math.abs(slotOf(a))-Math.abs(slotOf(b))); rr.right = all.filter(u=> slotOf(u)>0).sort((a,b)=> slotOf(a)-slotOf(b)); }
    try{ renderBoard({collapseLandingUids:[]}); }catch(e){}
    const el = boardCardEl(ev.uid); if(el) floatText(el, '👣', 'quick'); }
  if(ev.type==='swapPositions'){
    SoundKit.shift();
    const targetPid = ev.targetSide==='A' ? 1 : 2;
    const rr = matchState.replayRows && matchState.replayRows[targetPid];
    if(rr){
      let aLane=null, aIdx=-1, bLane=null, bIdx=-1;
      ['left','center','right'].forEach(lane=>{
        const ia = rr[lane].indexOf(ev.aUid); if(ia!==-1){ aLane=lane; aIdx=ia; }
        const ib = rr[lane].indexOf(ev.bUid); if(ib!==-1){ bLane=lane; bIdx=ib; }
      });
      if(aLane && bLane){
        const tmp = rr[aLane][aIdx];
        rr[aLane][aIdx] = rr[bLane][bIdx];
        rr[bLane][bIdx] = tmp;
      }
    }
    const elA = boardCardEl(ev.aUid), elB = boardCardEl(ev.bUid);
    if(elA) floatText(elA, '🔀 Scurry!', '');
    if(elB) floatText(elB, '🔀 Scurry!', '');
    renderBoard({collapseLandingUids:[]});
  }
  if(ev.type==='gash'){
    const el = boardCardEl(ev.targetUid);
    SoundKit.gashTone();
    if(el) floatText(el, TX('ui.en7-float-bleed', {n: ev.amount}), 'bleed');
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid];
    if(rc) rc.bleed = (rc.bleed||0) + ev.amount;
    updateCardStatusDisplay(ev.targetUid);
  }
  if(ev.type==='tipsySwing'){ const el = boardCardEl(ev.attUid); if(el){ el.classList.remove('tipsy-lurch'); void el.offsetWidth; el.style.setProperty('--lurch', (ev.drift<0 ? -1 : 1)*14 + 'px'); el.classList.add('tipsy-lurch'); setTimeout(()=> el.classList.remove('tipsy-lurch'), 700); if(ev.miss) setTimeout(()=> floatText(el, '🍺 Miss!', 'debuff'), animMs().windup); } }
  if(ev.type==='confusedWhiff'){ const el = boardCardEl(ev.uid); if(el){ floatText(el, '❓ Fizzle', 'debuff'); } }
  if(ev.type==='dynamite'){ const el = boardCardEl(ev.uid); const bf = document.getElementById('battlefieldEl');
    try{ SoundKit.siegeTone ? SoundKit.siegeTone() : (SoundKit.thud && SoundKit.thud()); }catch(e){}
    if(el && !reducedMotion()){ const r = el.getBoundingClientRect(), b = document.createElement('div'); b.className = 'dyn-blast'; b.setAttribute('aria-hidden', 'true'); b.style.left = (r.left + r.width/2) + 'px'; b.style.top = (r.top + r.height/2) + 'px'; document.body.appendChild(b); setTimeout(()=> b.remove(), 900); }
    if(bf && !reducedMotion()){ bf.classList.remove('dyn-shake'); void bf.offsetWidth; bf.classList.add('dyn-shake'); setTimeout(()=> bf.classList.remove('dyn-shake'), 600); } }
  if(ev.type==='deflect'){ const el = boardCardEl(ev.uid); if(el) try{ floatText(el, '🪖 Deflect!', 'buff'); }catch(e){} }
  if(ev.type==='fuse'){ const el = boardCardEl(ev.uid); const fb = el && el.querySelector('.fuse-badge'); if(fb){ fb.textContent = '🧨' + ev.left; fb.classList.toggle('is-last', ev.left === 1); if(!ev.left) fb.remove(); } }
  if(ev.type==='blindMiss'){
    const el = boardCardEl(ev.attUid), tgt = ev.targetUid != null ? boardCardEl(ev.targetUid) : (ev.night && ev.targetKind === 'hq' ? hqTileEl(ev.side === 'A' ? 'B' : 'A') : null);
    if(quickImpactMs(ev) == null && !forkLaterLine(ev) && !ev.ranged  ) animateAttacker(ev.attUid, ev.side==='A');
    setTimeout(()=>{ SoundKit.blindTone(); const on = (ev.night && tgt && tgt.isConnected ? tgt : null) || el; if(on) floatText(on, (ev.night && window.FX && FX.B && FX.B.missText && FX.B.missText(ev, matchState)) || (ev.night ? 'Miss!' : '👁 Miss!'), 'debuff'); }, quickImpactMs(ev) != null ? quickImpactMs(ev) : animMs().windup);
  }
  if(ev.type==='poisonTick'){
    SoundKit.bubble(); const el = boardCardEl(ev.uid); shakeEl(el); tintPulse(el, 'poison-tint-pulse');
    if(!vrLook('poisonBite', el, {n:ev.dmg})) poisonBubbleBurstVfx(ev.uid);
    dnFloat(el, ev.dmg, {type:'poison', mods: ev.mods, cls:'poison-tick'});
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc) rc.hp = Math.max(0, rc.hp - ev.dmg);
    updateCardHpDisplay(ev.uid);
    if(ev.decay){ const u = ev.uid; setTimeout(()=>{
      const rc2 = matchState && matchState.replayCards && matchState.replayCards[u]; if(rc2) rc2.poison = Math.max(0, (rc2.poison||0) - 1);
      const left = rc2 ? rc2.poison : ((currentCardByUid(u) || {}).poison || 0);
      ui30StackGo(u, 'poison', left); }, EN3_STACK_DROP_MS()); }
  }
  if(ev.type==='undeadHeal'){
    try{ SoundKit.bleedTick(); }catch(e){} const el = boardCardEl(ev.uid); shakeEl(el); tintPulse(el, 'bleed-tint-pulse');
    if(el) floatText(el, TX('ui.eng26-float-undead-heal'), 'debuff slow');
    dnFloat(el, ev.dmg, {type:'true', cls:'bleed-tick'});
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc) rc.hp = Math.max(0, rc.hp - ev.dmg);
    updateCardHpDisplay(ev.uid);
  }
  if(ev.type==='undeadCure'){
    const el = boardCardEl(ev.uid); tintPulse(el, 'bleed-tint-pulse');
    if(el) floatText(el, TX('ui.eng26-float-undead-cure', {n: ev.bleed}), 'debuff');
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc) rc.bleed = (rc.bleed||0) + (ev.bleed||0);
    try{ updateCardStatusDisplay(ev.uid); }catch(e){}
  }
  if(ev.type==='bleedTick'){
    SoundKit.bleedTick(); const el = boardCardEl(ev.uid); shakeEl(el); tintPulse(el, 'bleed-tint-pulse');
    dnFloat(el, ev.dmg, {type:'bleed', mods: ev.mods, cls:'bleed-tick'});
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc){ rc.hp = Math.max(0, rc.hp - ev.dmg); if(ev.decay) rc.bleed = Math.max(0, (rc.bleed||0) - 1); }
    updateCardHpDisplay(ev.uid);
    if(ev.decay) ui30StackGo(ev.uid, 'bleed', rc ? rc.bleed : ((currentCardByUid(ev.uid) || {}).bleed || 0));
    else { try{ updateCardStatusDisplay(ev.uid); }catch(e){} }
  }
  if(ev.type==='washCrash'){
    try{ SoundKit.thud ? SoundKit.thud() : (SoundKit.quick && SoundKit.quick()); }catch(e){}
    [[ev.uid, ev.dmg, ev.mods], [ev.otherUid, ev.otherDmg, ev.otherMods]].forEach(([u, d, md])=>{ const el = boardCardEl(u); if(el){ shakeEl(el); dnFloat(el, d, {mods: md, cls:'bleed-tick'}); }
      const rc = matchState && matchState.replayCards && matchState.replayCards[u]; if(rc) rc.hp = Math.max(0, rc.hp - (d|0)); updateCardHpDisplay(u); });
  }
  if(ev.type==='bleedFade'){
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc) rc.bleed = Math.max(0, ev.left|0);
    ui30StackGo(ev.uid, 'bleed', Math.max(0, ev.left|0));
  }
  if(ev.type==='bloom' && ev.failed){
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc){ rc.atk = (rc.atk||0) + (ev.atk||0); rc.maxHp = (rc.maxHp||0) + (ev.hp||0); rc.hp = (rc.hp||0) + (ev.hp||0); rc.bloomed = true; }
    const el = boardCardEl(ev.uid); const done = ()=>{ try{ if(el) floatText(el, `🥀 +${ev.atk||1}/+${ev.hp||1}`, 'buff'); updateCardHpDisplay(ev.uid); updateCardAtkDisplay(ev.uid); }catch(e){} };
    try{ if(el && window.SkillFX && SkillFX.bloomFail) SkillFX.bloomFail(el, {onDone: done}); else done(); }catch(e){ done(); }
  }
  if(ev.type==='bloom' && !ev.parasite && !ev.failed){
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc){ rc.atk = (rc.atk||0) + (ev.atk||0); rc.maxHp = (rc.maxHp||0) + (ev.hp||0); rc.hp = (rc.hp||0) + (ev.hp||0); }
    try{ SoundKit.bloomTone(); }catch(e){}
    setTimeout(()=> afterSettle(boardCardEl(ev.copyUid) ? ev.copyUid : ev.uid, (el, r, row0)=>{ try{ floatText(el || fxHostAt(row0, 1900, r), ev.clone ? '🌸' : `🌸 +${ev.copyAtk != null ? ev.copyAtk : 1}/+${ev.copyHp != null ? ev.copyHp : 1}`, 'buff');   }catch(e){} }), 90);
    try{ updateCardHpDisplay(ev.uid); updateCardAtkDisplay(ev.uid); }catch(e){}
  }
  if(ev.type==='decayTick'){
    SoundKit.corrodeTone(); const el = boardCardEl(ev.uid); shakeEl(el); tintPulse(el, 'bleed-tint-pulse');
    dnFloat(el, ev.dmg, {type:'decay', mods: ev.mods, cls:'bleed-tick'}); if(ev.atk) setTimeout(()=>{ try{ floatText(el, '−'+ev.atk+'⚔', 'debuff'); }catch(e){} }, 220);
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc){ rc.hp = Math.max(0, rc.hp - ev.dmg); if(rc.atk!=null) rc.atk = Math.max(0, rc.atk - ev.atk); }
    updateCardHpDisplay(ev.uid); try{ updateCardAtkDisplay(ev.uid); }catch(e){}
  }
  if(ev.type==='revive'){
    const el = boardCardEl(ev.uid);
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid], v3 = v3Arise(el, rc); v3 ? SoundKit.growthSwell() : SoundKit.buffUp();
    if(rc){ rc.hp = ev.hp || 1; rc.poison = 0; rc.stunned = false; rc.revivedOnce = true; }
    if(el){ if(!v3) floatText(el, '✨ Revived!', 'gold'); el.classList.remove('has-wings', 'has-revive'); el.querySelectorAll('.angel-wings, .revive-mark').forEach(x=> x.classList.add('is-spending')); el.querySelectorAll('.ab-revive').forEach(x=> x.classList.add('is-used')); }
    updateCardHpDisplay(ev.uid); updateCardStatusDisplay(ev.uid);
  }
  if(ev.type==='death'){ SoundKit.at(boardCardEl(ev.uid), ()=>{ SoundKit.death(); if(!ev.revives) deathVfx(ev.uid); });   try{ maybeBark(ev.uid, 'death'); }catch(e){} maybeSpeak(ev.uid, 'onDeath'); maybeEmote(ev.uid, 'death');
    { const k = EMOTE_LAST_HIT.get(String(ev.uid)); EMOTE_LAST_HIT.delete(String(ev.uid));
      if(k && k.by!=null && k.round === ((matchState && matchState.round) || 0)) setTimeout(()=>{ let said = false; try{ said = maybeBark(k.by, 'kill'); }catch(e){} if(!said) maybeEmote(k.by, 'kill'); }, 350); } }
  if(ev.type==='collapseIn'){ SoundKit.shift(); }
  if(ev.type==='spawn' && ev.kind==='bloom'){ try{ bloomCopyVfx(ev.nearUid, ev.uids && ev.uids[0]); }catch(e){} }
  if(ev.type==='spawn' && ev.kind==='revive' && !(ev.fossil && fx1206Draws())) (ev.uids || []).forEach((u, i)=> setTimeout(()=>{ if(v3Arise(boardCardEl(u), currentCardByUid(u), true)) try{ SoundKit.growthSwell(); }catch(e){} }, 140 + i*60));
  if(ev.type==='spawn'){ if(ev.cause==='shieldCall'){ try{ SoundKit.shieldDrop(); }catch(e){} setTimeout(()=>{ const el = boardCardEl(ev.uids && ev.uids[0]); if(el){ try{ if(window.SkillFX && SkillFX.shieldDrop) SkillFX.shieldDrop(el); }catch(e){} try{ floatText(el, '🛡️ Shield Call', 'buff'); }catch(e){} } }, 60); } else if(ev.kind === 'lupus'){}   else if(ev.kind === 'bulwark') SoundKit.constructTone();   else if(ev.kind === 'brood') SoundKit.silkDrop();   else if(ev.kind === 'muster'){ SoundKit.play(); const el = ev.byUid != null && boardCardEl(ev.byUid); if(el) try{ floatText(el, '🎺 ' + TX('ui.act-muster'), 'buff'); }catch(e){} }   else SoundKit.buzz();
    if(ev.cause === 'onDeathSpawn' && ev.kind !== 'crystal' && ev.kind !== 'relic' && ev.kind !== 'lupus'){ const u0 = (ev.placements && ev.placements[0] && ev.placements[0].uid) != null ? ev.placements[0].uid : (ev.uids || [])[0];   if(u0 != null) setTimeout(()=>{ try{ bugCrawlVfx(boardCardEl(u0)); }catch(e){} }, 200); } }
  const RESOURCE_FLOAT_CLASS = {hudPearlPill:'pearl'  , hudGracePill:'grace', hudDevilryPill:'devilry', hudStonePill:'stone', hudLumberPill:'lumber', hudElementalEnergyPill:'elementalenergy'};
  function floatResourceGain(ev, glyph, pillId, sound){
    const from = ev.uid != null ? boardCardEl(ev.uid) : ev.rule ? hqTileEl(ev.side) : null;
    if(pillId === 'hudLumberPill' && !['forestry', 'midas'].includes(ev.cause) && !ev.castle && !ev.perk && v4Logs(from, ev.side, ev.amount, ev.cause === 'delivery' ? 380   : 0)) return;
    sound();
    const flavorCls = RESOURCE_FLOAT_CLASS[pillId] || 'lumber';
    const cardEl = (ev.uid!=null && ev.cause !== 'worthyDeath') ? boardCardEl(ev.uid) : null;
    if(cardEl) floatText(cardEl, `+${ev.amount}${glyph}`, flavorCls, {top0: ((cardEl.closest('.top-play-row') || cardEl.closest('#rowEnemy')) ? 3 : 14)});
    const pillEl = document.getElementById(pillId);
    if(pillEl){
      pillEl.classList.remove('bing'); void pillEl.offsetWidth;
      pillEl.classList.add('bing');
      setTimeout(()=> pillEl.classList.remove('bing'), 400);
      if(!cardEl) floatText(pillEl, `+${ev.amount}`, flavorCls);
    }
  }
  if(ev.type==='gold') floatResourceGain(ev, '🪙', trGoldPillId(ev.side), SoundKit.gold);
  if(ev.type==='crown'){ try{ trCrownVfx(ev); }catch(e){} }
  if(ev.type==='statusFx' && ev.kind==='transform'){ try{ trTransformVfx(ev); }catch(e){} }
  if(ev.type==='grace') floatResourceGain(ev, '🕊️', 'hudGracePill', SoundKit.grace);
  if(ev.type==='devilry') floatResourceGain(ev, '★', 'hudDevilryPill', SoundKit.devilryTone);
  if(ev.type==='stone') floatResourceGain(ev, '🪨', 'hudStonePill', SoundKit.gold);
  if(ev.type==='lumber') floatResourceGain(ev, '🪵', 'hudLumberPill', SoundKit.gold);
  if(ev.type==='metal') floatResourceGain(ev, '🔩', 'hudMetalPill', SoundKit.gold);
  if(ev.type==='pearl') floatResourceGain(ev, '⚪', 'hudPearlPill', SoundKit.gold);
  if(ev.type==='uranium') floatResourceGain(ev, '☢️', 'hudUraniumPill', SoundKit.gold);
  if(ev.type==='friction'){ const el = boardCardEl(ev.targetUid), rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid];
    if(rc) rc.hp = Math.max(0, (rc.hp||0) - (ev.dmg||0)); try{ updateCardHpDisplay(ev.targetUid); }catch(e){}
    if(el){ shakeEl(el); dnFloat(el, ev.dmg, {mods: ev.mods}); }   try{ SoundKit.hitAt(ev.dmg||1, false); }catch(e){} }
  if(ev.type==='fieldTick' && ev.field==='tideSpout'){ try{ SoundKit.splash(); }catch(e){} if(ev.tideIn) try{ tideWaveVfx('flow'); }catch(e){} }
  if(ev.type==='irradiation'){ const el = boardCardEl(ev.uid), rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if((ev.points||[]).length) try{ SoundKit.radSizzle((ev.points||[]).length); }catch(e){}
    const lost = {hp:0, atk:0, sk:0}; (ev.points||[]).forEach(p=>{ if(p.kind==='hp') lost.hp++; else if(p.kind==='atk') lost.atk++; else lost.sk++; });
    if(rc){ rc.irradiation = ev.left; rc.maxHp = Math.max(0, (rc.maxHp||0) - lost.hp); if(rc.hp > rc.maxHp) rc.hp = rc.maxHp; rc.atk = Math.max(0, (rc.atk||0) - lost.atk); }
    try{ updateCardStatusDisplay(ev.uid); updateCardHpDisplay(ev.uid); }catch(e){}
    if(el) try{ floatText(el, `☢️${lost.hp ? ' −' + lost.hp + '❤' : ''}${lost.atk ? ' −' + lost.atk + '⚔' : ''}${lost.sk ? ' −' + lost.sk + ' skill' : ''}`, 'debuff'); el.classList.add('irradiate-pulse'); setTimeout(()=> el.classList.remove('irradiate-pulse'), 900); }catch(e){} }
  if(ev.type==='fieldTick' && ev.field==='cometRain') cometRainVfx();
  if(ev.type==='fieldTick' && ev.field==='comet') cometStrikeVfx(ev);
  if(ev.type==='fieldTick' && ev.field==='eruptionReset'){ try{ battleToast(TX('toast.the-mountain-settles-and-comets-will'), 'warn', 'field'); }catch(e){} }
  if(ev.type==='fieldTick' && (ev.field==='swampFever' || ev.field==='freezing')){ const el = boardCardEl(ev.uid), rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if(ev.field==='swampFever'){ if(rc) rc.poison = ev.total != null ? ev.total : (rc.poison||0) + 1; if(el) try{ floatText(el, TX('ui.en7-float-poison', {n: 1}), 'poison'); SoundKit.poisonApply(); }catch(e){} }
    else { if(rc) rc.frozen = Math.max(rc.frozen||0, 1); if(el) try{ floatText(el, '🧊 Frozen', 'debuff'); SoundKit.freezeChime && SoundKit.freezeChime(); }catch(e){} }
    try{ updateCardStatusDisplay(ev.uid); }catch(e){} }
  if(ev.type==='fieldTick' && (ev.field === 'scorchedSweep' || ev.field === 'wildfireSweep' || ev.field === 'wildfire')){ try{ scorchSweepVfx(ev); }catch(e){} }
  if(ev.type==='fieldTick' && ev.field === 'scorched'){ try{ groundBoilVfx(ev); }catch(e){} }
  if(ev.type==='fieldTick' && !['frozen', 'tideSpout', 'comet', 'cometRain', 'eruptionReset', 'swampFever', 'freezing', 'scorched', 'scorchedSweep', 'wildfire', 'wildfireSweep', 'fieldKind'  ].includes(ev.field) && !FIELD2_OWN_TICKS.has(ev.field)){ const el = boardCardEl(ev.uid);
    const fieldGlyph = {eruption:'🌋', lavaTide:'🌋', irradiated:'☢️', scorched:'🔥'}[ev.field] || '🔥';
    if(el) try{ ev.field === 'petrify' ? floatText(el, '🪨 Stone', 'debuff') : ev.field === 'irradiated' ? floatText(el, `☢️ +${ev.tokens||0}`, 'debuff') : (ev.dmg ? dnFloat(el, ev.dmg, {type: ev.dmgType || (ev.freeze ? 'cold' : 'heat'), mods: ev.mods}) : floatText(el, `🌧️+${ev.heal}`, 'heal')); }catch(e){}
    if(ev.field==='petrify' && el){ el.classList.add('is-petrified'); try{ SoundKit.thud ? SoundKit.thud() : null; }catch(e){} }
    if(ev.field==='lavaTide' && el){ el.classList.add('lava-tide-hit'); setTimeout(()=> el.classList.remove('lava-tide-hit'), 900); eruptionGeyserVfx(el); try{ SoundKit.boom ? SoundKit.boom() : null; }catch(e){} }
    if(ev.field==='irradiated'){ try{ (SoundKit.geigerSoft || SoundKit.geiger)(ev.tokens||1); }catch(e){} }
    if(ev.field==='irradiated'){ const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid]; if(rc) rc.irradiation = ev.total; try{ updateCardStatusDisplay(ev.uid); }catch(e){}
      const src = boardCardEl(ev.srcUid); if(src){ src.classList.add('irradiate-pulse'); setTimeout(()=> src.classList.remove('irradiate-pulse'), 900); } }
    if(ev.field==='scorched' && el){ el.classList.add('erupt-hit'); setTimeout(()=> el.classList.remove('erupt-hit'), 900); try{ const F = window.SkillFX; if(F && F.scorch && fxAtLeast('low')) F.scorch(el); }catch(e){} try{ SoundKit.boom ? SoundKit.boom() : null; }catch(e){} }
    if(ev.field==='eruption'){ try{ const bf = document.getElementById('battlefieldEl'); if(bf && fxAtLeast('low')){ bf.classList.remove('erupt-rumble'); void bf.offsetWidth; bf.classList.add('erupt-rumble'); setTimeout(()=> bf.classList.remove('erupt-rumble'), 700); } SoundKit.boom ? SoundKit.boom() : null; }catch(e){}
      if(el){ el.classList.add('erupt-hit'); setTimeout(()=> el.classList.remove('erupt-hit'), 900); eruptionGeyserVfx(el); } }
    if(ev.field==='immolation'){ const src = boardCardEl(ev.srcUid); if(src){ src.classList.add('immolate-pulse'); setTimeout(()=> src.classList.remove('immolate-pulse'), 900); } } }
  if(ev.type==='remember' && ev.uid != null){ const el = boardCardEl(ev.uid); const rcR = matchState && matchState.replayCards && matchState.replayCards[ev.uid]; if(rcR) rcR.rememberSpent = true;
    if(el){ try{ floatText(el, `🕯️ +${ev.spent}/+${ev.spent}`, 'gold'); }catch(e){} en20CandleVfx(el); } }
  if(ev.type==='cageBroken'){ try{ SoundKit.unlock && SoundKit.unlock(); }catch(e){} if(ev.owner==='A') battleToast(TX('toast.your-leader-is-free'), 'ok'); }
  if(ev.type==='curseTick'){ try{ SoundKit.curseTickTone(); }catch(e){} const el = boardCardEl(ev.uid); if(el) try{ dnFloat(el, ev.dmg, {type:'curse', mods: ev.mods}); }catch(e){} }
  if(ev.type==='exaltTick'){ const el = boardCardEl(ev.uid), rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid]; if(el) try{ floatText(el, `✨ +${ev.heal}`, 'heal'); }catch(e){}
    if(rc){ rc.hp = Math.min(rc.maxHp || (rc.hp + ev.heal), (rc.hp || 0) + ev.heal); } try{ updateCardHpDisplay(ev.uid); }catch(e){} }
  if(ev.type==='wash'){ try{ washPushVfx(ev); }catch(e){}
    if(ev.spout && ev.dmg){ const rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid]; if(rc) rc.hp = Math.max(0, (rc.hp||0) - ev.dmg); try{ updateCardHpDisplay(ev.targetUid); }catch(e){} } }
  if(ev.type==='phase' && matchState && matchPhaseMatters(matchState)){ try{ syncNightVeil(matchState, ev.phase); }catch(e){} }
  if(ev.type==='phase' || ev.type==='moon' || (ev.type==='statusFx' && (ev.kind==='stateSkill' || ev.kind==='phaseGrow' || ev.kind==='phaseFade'))) pl1HandPreviewSoon();
  if(ev.type==='wind'){ try{ const mine = ev.from === (matchState && matchState.sideOf ? matchState.sideOf(1) : 'A'); if(matchState) matchState._windNow = {windy: !!ev.windy, mine, kind: ev.kind || null  };
      if(matchState && ev.windy && ev.kind !== 'cross' && ev.kind !== 'heavyCross') matchState._windLastMine = mine;
      const bf = document.getElementById('battlefieldEl'); if(bf){ bf.classList.toggle('is-windy', !!ev.windy); refreshBfPills(matchState); } syncWindField(matchState); syncWindBadges(); }catch(e){} }
  if(ev.type==='moon' && matchState && matchHasMoonCards(matchState)){ try{ const mp = MOON_PHASES[ev.phase] || MOON_PHASES[0]; battleToast(`${mp[0]} ${mp[1]} tonight.`, 'ok', 'world'); }catch(e){} }
  if(ev.type==='phase' && matchState && matchPhaseMatters(matchState)){ try{ battleToast(ev.phase==='night' ? TX('toast.night-falls') : ev.phase==='twilight' ? TX('toast.twilight-day-and-night-creatures-are') : TX('toast.day-breaks'), 'ok', 'world'); }catch(e){}
    try{ if(ev.phase==='night'){ SoundKit.nightSwell(); if(fullMoonFieldUp(matchState)){ SoundKit.moonHowl(); moonHowlVfx(); } else SoundKit.wolfHowl(); } else if(ev.phase==='twilight') SoundKit.nightSwell(); else SoundKit.dawnChime(); }catch(e){} }
  if(ev.type==='fieldSet' && ev.field==='moon' && matchState){ setTimeout(()=>{ try{ SoundKit.moonHowl(); moonHowlVfx(); }catch(e){} }, 700); }
  if(ev.type==='statusFx' && (ev.kind==='phaseGrow' || ev.kind==='phaseFade')){
    const grow = ev.kind==='phaseGrow';
    statChangeVfx(ev.attUid, ev.amount||0, ev.hp||0, true);
    try{ if(grow) SoundKit.growthSwell(); }catch(e){}
    const el = boardCardEl(ev.attUid);
    if(el){ el.classList.toggle('phase-aura', grow); el.classList.toggle('phase-night', ev.phase==='night'); if(grow){ el.classList.remove('phase-burst'); void el.offsetWidth; el.classList.add('phase-burst'); setTimeout(()=> el.classList.remove('phase-burst'), 1400); } }
  }
  if(ev.type==='spell'){
    try{ SoundKit.trigger(); }catch(e){}
    try{ battleToast(`✨ ${(getCardDefs()[ev.defId]||{}).name || 'Spell'}: ${spellText(getCardDefs()[ev.defId])}`, 'ok', 'spell'); }catch(e){}
    const lbl = (ev.action==='hasten' || ev.action==='tailwind') ? n=> '−'+n+' ⏳' : ev.action==='mend' ? n=> '+'+n+' ❤' : n=> '−'+n+' ⚔';
    (ev.targets||[]).forEach((t, i)=> setTimeout(()=>{ const el = boardCardEl(t.uid); if(el){ floatText(el, lbl(t.amount), ev.action==='sap' ? 'debuff' : 'heal'); } }, i*90));
    setTimeout(()=>{ try{ renderBoard(); }catch(e){} }, 300);
  }
  if(ev.type==='fieldSet' && matchState){ matchState._vr2Field = ev.field; if(!reducedMotion() && fxAtLeast('low')) matchState._vr2Wait = performance.now() + 450;   else setTimeout(()=>{ try{ FX.V.fieldGround(document.getElementById('battlefieldEl'), ev.field); }catch(e){} }, 80); }
  if(ev.type==='fieldSet'){ try{ const F = matchState && matchState.engine && matchState.engine.FIELDS && matchState.engine.FIELDS[ev.field]; if(F) battleToast(`${F.icon} ${F.name}: ${F.text}`, 'ok', 'field'); }catch(e){} }
  if(ev.type==='elementalEnergy') floatResourceGain(ev, '✨', 'hudElementalEnergyPill', SoundKit.grace);
  const znPaid = ((ev.type==='bounty' && ev.zone) || (ev.type==='gold' && ev.why==='bounty')) && zoneFxPay(ev);
  if(ev.type==='bounty'){ const src = ev.uid ? boardCardEl(ev.uid) : null; if(znPaid){} else if(ev.uid) itemDropVfx(ev.uid, '🪵'); else SoundKit.gold();
    if(ev.amount > 0){ const pillId = 'hudLumberPill' + (matchState && ev.side === matchState.sideOf(viewerHandPid(matchState)) ? '' : 'Enemy');
      const from = src ? src.getBoundingClientRect() : null;
      setTimeout(()=>{ if(document.getElementById(pillId)) resourceGainVfx(from || document.getElementById(pillId).getBoundingClientRect(), [{amount:ev.amount, glyph:'🪵', pillId}]);
        else if(src && src.isConnected) floatText(src, `+${ev.amount} 🪵`, 'gold'); }, 380); } }
  if(ev.type==='exile') SoundKit.exile();
  if(ev.type==='draw'){ SoundKit.draw(); eng19DrawShown(ev); }
  if(ev.type==='overdraw'){ SoundKit.draw(); animateOverdraw(ev); }
  if(ev.type==='waitTick'){
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc) rc.wait = ev.waitRemaining;
    SoundKit.waitTickTone();
    updateCardWaitDisplay(ev.uid, ev.waitRemaining);
  }
  if(ev.type==='ready'){
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc) rc.wait = 0;
    SoundKit.readyChime();
    playReadyFlourish(ev.uid);
    try{ fx9GuardSync(boardCardEl(ev.uid), currentCardByUid(ev.uid)); }catch(e){}
    const readyEl = boardCardEl(ev.uid);
    if(readyEl){
      readyEl.classList.remove('ready-pulse'); void readyEl.offsetWidth;
      readyEl.classList.add('ready-pulse');
      setTimeout(()=>{ readyEl.classList.remove('ready-pulse'); settleRestPose(readyEl);   }, 460);
    }
    const readyDef = readyEl && getCardDefs()[readyEl.getAttribute('data-defid')];
    if(readyDef && ((readyDef.health||0)>20 || (readyDef.attack||0)>10)) playEarthquake();
  }
  if(ev.type==='chainBreak'){
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc){ rc.chained = false; rc.chains = 0; }
    { const el0 = boardCardEl(ev.uid), pp = el0 && el0.querySelector('.chain-pips'); if(pp) pp.remove(); }
    SoundKit.chainBreak();
    const el = boardCardEl(ev.uid);
    if(el) floatText(el, '⛓ Chain broken!', 'gold');
    playChainBreakFlourish(ev.uid);
  }
  if((ev.type==='play'||ev.type==='discard') && ev.side==='B') SoundKit.play();
  if(ev.type==='discard') try{ enemyPitchVfx(ev); }catch(e){}
  if(ev.type==='play' && ev.leader && !ev.gladiator && ev.side !== (viewerHandPid(matchState)===1 ? 'A' : 'B')){ const at = enemyLeaderLandMs(); noteMatchFx(at + LEADER_THRONE_WAIT_MS); setTimeout(()=> leaderThroneVfx(ev.uid, {enemy:true, defId:ev.defId, landed:true}), at); }
  if(ev.type==='play' && !ev.reserve && ev.uid != null){ const u = ev.uid, dId = ev.defId, lead = !!ev.leader; setTimeout(()=>{ try{ if(!maybeBark(u, 'play', {defId:dId, leader:lead})) arriveCall(u, getCardDefs()[dId]); }catch(e){} }, lead ? 380 + LEADER_THRONE_FX_MS + 200 : 650); }
}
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
function recordRecentOpponent(entry){
  if(!entry || !entry.deck || !Object.keys(entry.deck).length) return;
  const list = loadRecentOpponents();
  list.unshift(Object.assign({at: Date.now()}, entry));
  try{ localStorage.setItem(RECENT_OPP_KEY, JSON.stringify(list.slice(0, 40))); }catch(e){}
}
function kitGrantsItemNode(m){ try{ const f = m && m.mode === 'conquest' && m.conquestNode && findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId); return !!(f && f.node && f.node.grantsItem); }catch(e){ return false; } }
function kitUsesMax(m){ return KIT_USES_PER_FIGHT + (kitGrantsItemNode(m) ? 1 : 0); }
function kitUsesUsed(m){ return m ? (m.itemsUsed|0) : 0; }
function wildpathsOpen(){
  try{ const m20 = mainConquestMaps()[WILDPATH_FROM_MAP - 1]; if(!m20) return false; const key = mapRewardNodeKey(m20);
    return !!key && (loadConquestProgress().completed || []).includes(conquestNodeId(m20.id, key)); }catch(e){ return false; }
}
function packPicId(p){ const id = String((p && (p.pic   || p.baseId || p.id)) || '').replace(/^fp-/, ''); return PACK_TINT[id] ? id : 'plain'; }
function packTint(p){ return PACK_TINT[packPicId(p)]; }
function packPic(id, k){ return `assets/packs/${id}${k && !FACTION_PACKS[id] && !BW.packed   ? k : ''}.webp?v=${PACK_V}`; }
function fightPassEl(){ const b = document.getElementById('n3fPass'); return (b && !b.hidden && document.documentElement.dataset.layout !== 'B') ? b : document.getElementById('skipZone'); }
function packPreload(pack){ new Image().src = packPic(packPicId(pack)); }
function packRevealReady(){
  const ov = document.getElementById('packOpenOverlay'); if(ov && !ov.hidden) return false;
  { const ag = document.getElementById('authGateOverlay'); if((ag && !ag.hidden) || document.querySelector('.bw-sheet-ov, .cos2-reveal'  )) return false; }
  if(typeof matchState !== 'undefined' && matchState) return false;
  if(document.querySelector('.winloss-overlay')) return false;
  if(packHoldForReplay && Date.now() - packHoldForReplay < 6000) return false;
  try{ if(document.querySelector('.map-veil, .pl1-xp-float') || mapTitleHold() || (pl1XpPending && currentTab === 'play'   && Date.now() - pl1XpPending.at < 15000 && !(typeof matchState !== 'undefined' && matchState))) return false; }catch(e){}
  return true;
}
function floatRewardPackUp(then){
  const f = rewardPackFloat; rewardPackFloat = null;
  if(!f || Date.now() - f.at > 10000 || reducedMotion() || !hasGsap()){ then(); return; }
  const fly = document.createElement('div'); fly.className = 'rw-pack-fly'; fly.setAttribute('aria-hidden', 'true'); fly.innerHTML = f.html;
  Object.assign(fly.style, {left: f.rect.left + 'px', top: f.rect.top + 'px', width: f.rect.width + 'px', height: f.rect.height + 'px'});
  document.body.appendChild(fly);
  const tx = innerWidth/2 - (f.rect.left + f.rect.width/2), ty = innerHeight*0.46 - (f.rect.top + f.rect.height/2), sc = Math.min(3.2, (Math.min(innerHeight*0.56*0.64, innerWidth*0.7, 300)) / Math.max(1, f.rect.width));
  try{ SoundKit.pickup && SoundKit.pickup(); }catch(e){}
  gsap.timeline({onComplete:()=>{ then(); setTimeout(()=> fly.remove(), 200); }})
    .to(fly, {y:-18, scale:1.06, duration:.45, ease:'sine.out'})
    .to(fly, {x:tx, y:ty, scale:sc * 0.8, rotation:-2, duration:1.05, ease:'sine.inOut'})
    .to(fly, {opacity:0, duration:.16, ease:'none'}, '-=.02');
}
function factionRarityKey(r){ r = r || 'common'; if(r === 'starter') return 'common'; if(FACTION_RARITY_GATES[r] && r !== 'high') return r; return roadRarityStep(r) >= roadRarityStep('unique') ? 'high' : (FACTION_RARITY_GATES[ROAD_RARITY_ALIAS[r]] ? ROAD_RARITY_ALIAS[r] : 'common'); }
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
function isPlainCard(d){ return !!d && !Object.keys(d.effects || {}).length; }
function factionTrackPick(ids, rnd, ctx, weightOf){
  rnd = rnd || Math.random; const defs = getCardDefs();
  let pool = ids.filter(id=> defs[id] && !isEquipmentDef(defs[id]) && !isEasterEgg(defs[id]) && factionRarityOpen(defs[id].rarity, ctx));
  if(!pool.length) return null;
  const map = ctx && ctx.map != null ? ctx.map : trackMapReached();
  if(map <= PLAIN_REWARDS_UPTO_MAP){ const plain = pool.filter(id=> isPlainCard(defs[id])); if(plain.length) pool = plain; }
  const own = id=> ctx && ctx.owned ? (ctx.owned[id] || 0) : copiesOwned(id);
  const w = id=> (FACTION_RARITY_WEIGHT[factionRarityKey(defs[id].rarity)] || 1) * (own(id) ? 1 : FACTION_NEW_CARD_WEIGHT) * Math.max(0, weightOf ? +weightOf(id) || 0 : 1);
  const tot = pool.reduce((t, id)=> t + w(id), 0); if(!(tot > 0)) return null;
  let r = rnd() * tot; for(const id of pool){ r -= w(id); if(r <= 0) return id; } return pool[pool.length - 1];
}
function noteFactionReceived(n, st){ const own = !st; st = st || loadFactionPool(); st.received = factionReceived(st) + Math.max(0, n|0); if(own) saveFactionPool(st); return st.received; }
function faction2Choice(){ let ch = null; try{ ch = loadFactionChoice(); }catch(e){} return ch === 'hummingbirds' || ch === 'both' ? ch : 'otters'; }
function faction2Copies(d){ return (d && d.rarity || 'common') === 'common' ? 2 : 1; }
function faction2TrackAt(step, choice){
  choice = choice || faction2Choice(); const out = [];
  FACTION2_TRACK.otters.forEach(([k], p)=>{ if(String(k) !== String(step)) return;
    const side = choice === 'both' ? (p % 2 ? 'hummingbirds' : 'otters') : choice, e = (FACTION2_TRACK[side] || [])[choice === 'both' ? Math.floor(p / 2) : p]; if(e) out.push({side, id: e[1], step: k}); });
  return out;
}
function faction2Reached(st){
  let hi = -1, tut = 0;
  try{ const p = loadConquestProgress(); mainConquestMaps().forEach((m, i)=>{ const k = mapRewardNodeKey(m); if(k && (p.completed || []).includes(conquestNodeId(m.id, k))) hi = Math.max(hi, i); }); }catch(e){}
  if(st && st.trackTo != null) hi = st.trackTo;
  try{ const o = JSON.parse(localStorage.getItem(TUT_FACTION_RW_KEY) || '{}') || {}; tut = (hi >= 0 || loadTutorial2Done() || Array.isArray(o[2])) ? 2 : (loadTutorialDone() || Array.isArray(o[1])) ? 1 : 0; }catch(e){}
  return {tut, hi};
}
function faction2StepDone(step, r){ return step === 'T1' ? r.tut >= 1 : step === 'T2' ? r.tut >= 2 : step <= r.hi; }
function faction2TrackAhead(r, choice){ r = r || faction2Reached(); const out = []; FACTION2_TRACK.otters.forEach(([step])=>{ if(!faction2StepDone(step, r)) out.push(...faction2TrackAt(step, choice)); }); return out; }
function faction2Owed(st, r, choice){ const out = {}, defs = getCardDefs(); faction2TrackAhead(r || faction2Reached(st), choice).forEach(e=>{ out[e.id] = (out[e.id] || 0) + faction2Copies(defs[e.id]); }); return out; }
function faction2SideIds(side){ const want = side === 'hummingbirds' ? 'tribes' : side === 'generic' ? 'shared' : '', defs = getCardDefs(); return factionPoolCardIds().filter(id=> ((cardSourceOf(defs[id]).side) || '') === want); }
function factionTakeOut(st, id){ st.left[id] -= 1; st.collected = (st.collected|0) + 1; st.given = st.given || {}; st.given[id] = (st.given[id] || 0) + 1; noteFactionReceived(1, st); }
function faction2Drawable(st, id, map, owed){ const d = getCardDefs()[id]; if(!d || !isFactionPoolDef(d) || faction2MapOf(id) > map || !factionRarityOpen(d.rarity, {map})) return 0; return Math.max(0, (st.left[id] | 0) - ((owed && owed[id]) | 0)); }
function faction2Draw(st, ids, rnd, map, owed, taken){
  if(map == null) map = trackMapReached(); if(!owed) owed = faction2Owed(st);
  const live = ids.filter(id=> faction2Drawable(st, id, map, owed) > 0); if(!live.length) return null;
  let pool = live; if(REWARD_NEW_FIRST){ const fresh = live.filter(id=> !copiesOwned(id) && !(st.given && st.given[id]) && !(taken || []).includes(id)); if(fresh.length) pool = fresh; }
  const id = factionTrackPick(pool, rnd || Math.random, {map}, x=> faction2Drawable(st, x, map, owed)); if(!id) return null;
  factionTakeOut(st, id); return id;
}
function packFrontHTML(pack){ const id = packPicId(pack); return `<img class="pk-pic" src="${packPic(id)}" style="background:url(${packPic(id, '-s')}) 0 0/100% 100%" alt="" draggable="false">`; }
function packLabelHTML(pack, small){ return `<span class="po2-label">${packPicId(pack) === 'plain' ? `<span class="po2-ico">${pack.icon}</span>` : ''}<b>${escapeHtml(pack.name)}</b>${small ? `<small>${small}</small>` : ''}</span>`; }
function collGainHTML(ids){ let n = 0; [...new Set(ids)].forEach(id=>{ n += cardPoints(id); }); return n ? `<p class="coll-gain">${escapeHtml(TX('ui.col-gain', {n}))}</p>` : ''; }
function battleLightAt(el, dmgType, big){
  if(!battleWeather || !battleWeather.flash || !el) return;
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  const b = bf.getBoundingClientRect(), r = el.getBoundingClientRect();
  const x = Math.max(0, Math.min(1, (r.left + r.width/2 - b.left)/b.width));
  const y = Math.max(0, Math.min(1, (r.top + r.height/2 - b.top)/b.height));
  battleWeather.flash(x, y, LIGHT_COLORS[dmgType] || LIGHT_COLORS.physical, big ? 0.9 : 0.55, big ? 0.6 : 0.32, big ? 900 : 520);
  if(big && battleWeather.wave) battleWeather.wave(x, y, LIGHT_COLORS[dmgType] || LIGHT_COLORS.physical, 0.9, 760);
}
function bubbleFollowRead(f){
  let a = f.anchor;
  if(!a.isConnected && f.uid){ const fresh = document.querySelector(`.board-card[data-uid="${f.uid}"]`); if(fresh) a = fresh; }
  if(!a.isConnected && f.lkey){ const fresh = document.querySelector(`#conquestCanvas [data-lkey="${f.lkey}"]`); if(fresh){ a = fresh; a._bubble = f.b; } }
  f.anchor = a; f.r = a.isConnected ? a.getBoundingClientRect() : null;
}
function bubbleFollowWrite(f){
  const r = f.r; if(!r) return;
  const l = Math.round(Math.max(4, Math.min(innerWidth - f.bw - 4, r.left + r.width/2 - f.bw/2)))  , t = Math.round(Math.max(4, r.top - f.bh - 6));
  if(l !== f.l){ f.l = l; f.b.style.left = l + 'px'; }
  if(t !== f.t){ f.t = t; f.b.style.top = t + 'px'; }
}
function bubbleFollowTick(){
  const live = [];
  bubbleFollowers.forEach(f=>{ if(f.b.isConnected) live.push(f); else bubbleFollowers.delete(f); });
  live.forEach(bubbleFollowRead); live.forEach(bubbleFollowWrite);
  if(!bubbleFollowers.size){ bubbleFollowOn = false; if(hasGsap()) gsap.ticker.remove(bubbleFollowTick); return; }
  if(!hasGsap()) requestAnimationFrame(bubbleFollowTick);
}
function bubbleFollowStart(){
  if(bubbleFollowOn) return; bubbleFollowOn = true;
  if(hasGsap()) gsap.ticker.add(bubbleFollowTick, false, true); else requestAnimationFrame(bubbleFollowTick);
}
function showSpeechBubble(el, text, extraClass, opts){
  if(!el) return;
  const holdS = opts && opts.hold != null ? opts.hold : 1.4;
  if(el._bubble && el._bubble.isConnected) el._bubble.remove();
  const b = document.createElement('div'); el._bubble = b;
  b.className = 'speech-bubble' + (extraClass ? ' ' + extraClass : '');
  { const t = _t(text); b.textContent = t; if(t === text) b.translate = false; }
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
function chatterAllow(side, force, cut, now){
  now = now || Date.now(); const open = document.querySelector('body > .speech-bubble');
  if(open && !cut) return false;
  if(!force && now - (chatterLast[side] || 0) < CHATTER_GAP_MS) return false;
  if(open) document.querySelectorAll('body > .speech-bubble').forEach(b=> b.remove());
  chatterLast[side] = now; return true;
}
function chatterSideOf(el){
  try{ const bf = document.getElementById('battlefieldEl'), r = el.getBoundingClientRect(), b = bf.getBoundingClientRect(); return (r.top + r.height/2) < (b.top + b.height/2) ? 'B' : 'A'; }catch(e){ return 'A'; }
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
function maybeSpeak(uid, bank, customTriggerKey){
  if(uid==null) return;
  const trigKey = customTriggerKey || SPEECH_BANK_TO_CUSTOM_TRIGGER[bank];
  const now = Date.now();
  const last = lastSpokeAt.get(String(uid))||0;
  if(now - last < SPEECH_COOLDOWN_MS) return;
  if(voiceLinesMode() !== 'on' || now < barkBusyUntil) return;
  if((trigKey || bank) !== 'onDeath') return;
  const c = typeof currentCardByUid==='function' ? currentCardByUid(uid) : null;
  { const bk = SPEECH_TO_BARK_KIND[trigKey]; if(bk && c && barkLinesOf(getCardDefs()[c.defId], bk).length) return; }
  const customLine = trigKey ? pickCustomSpeechLine(c && c.defId, trigKey) : null;
  let line = customLine;
  if(!line){
    if(!bank) return;
    const lines = SPEECH_BANKS[bank]; if(!lines || !lines.length) return;
    if(Math.random() > SPEECH_CHANCE) return;
    line = lines[Math.floor(Math.random()*lines.length)];
  }
  const el = boardCardEl(uid); if(!el) return;
  if(!chatterAllow(chatterSideOf(el), false, false)) return;
  lastSpokeAt.set(String(uid), now); barkBusyUntil = now + 1900;
  showSpeechBubble(el, line);
  SoundKit.voiceTone(Number(uid)||0);
}
function castleEmoteMuted(){ try{ return localStorage.getItem(CASTLE_MUTE_KEY) === '1'; }catch(e){ return false; } }
function castleEmoteSide(m){ return localPid(m) === 2 ? 'B' : 'A'; }
function castleCastOfCard(id){ const d = id && getCardDefs()[id], g = d && d.animal ? animalGroupOf(d.animal) : ''; return CASTLE_CAST_OF[id] || (id in CASTLE_CAST ? id : '') || CASTLE_CAST_OF[d && d.animal] || CASTLE_CAST_OF[g] || ''; }
function castleFoeCast(m){ if(m._m1Cast) return m._m1Cast; const nd = m.conquestNode || {}, full = (()=>{ try{ const f = nd.mapId && findConquestNode(nd.mapId, nd.nodeId); return (f && f.node) || nd; }catch(e){ return nd; } })();
  const any = ['frog', 'beetle', 'hedgehog', 'smoke-raccoon', 'prospector-mole', 'snow-ermine', 'salvager-hermit-crab', 'courier-pigeon'];
  return m._m1Cast = castleCastOfCard(full.showcase) || any[hashStr('m1:' + castleFoeName(m)) % any.length]; }
function castleEmotePic(e, skin){ const it = skin && CASTLE_EMOTE_SKIN[skin] === e[0] ? COS.item('emote:' + skin) : null; return it ? cos2GlyphHTML(it) : e[1]; }
function castleEmotePaint(side){ const t = hqTileEl(side); if(!t) return; const b = t.querySelector('.m1-btn'); if(b) b.remove(); t.insertAdjacentHTML('beforeend', castleEmoteBtnHTML(side)); }
function castleEmoteClear(){ document.querySelectorAll('.m1-wheel, .m1-em').forEach(x=> x.remove()); clearTimeout(castleFoeSay.t); document.documentElement.classList.remove('m1-shift', 'm1-peek-A', 'm1-peek-B'); }
function castleCastSrc(who){ return `art/${CASTLE_CAST[who] ? 'portraits' : 'wayside'}/${who}.png`; }
function castleEmoteIn(side, p, name){
  const m = matchState, now = Date.now(); if(!m || !p || !castleEmotesOn() || castleEmoteMuted() || !castleEmoteOf(p.e) || ((m.over || m.resultDecided) && p.e === 'laugh')) return false;
  const k = name || side, at = m._m1In || (m._m1In = {}); if(now - (at[k] || 0) < CASTLE_EMOTE_GAP_MS - 400) return false; at[k] = now;
  if((side !== castleEmoteSide(m) || name) && !m._m1Heard){ m._m1Heard = true; castleEmotePaint(castleEmoteSide(m) === 'A' ? 'B' : 'A'); }
  const shown = castleEmoteShow(side, {e: p.e, who: Object.prototype.hasOwnProperty.call(CASTLE_CAST, p.who) ? p.who : 'courier', skin: CASTLE_EMOTE_SKIN[p.skin] === p.e ? p.skin : '', name});
  if(shown && (side !== castleEmoteSide(m) || name)){ m1Peek(side !== castleEmoteSide(m) ? side : side === 'A' ? 'B' : 'A'); if(name || m.mode === 'liveRanked') m1Hint(); }
  return shown;
}
function castleEmoteShow(side, o){
  const tile = hqTileEl(side), e = castleEmoteOf(o.e); if(!tile || !e || document.hidden) return false;
  const r = tile.getBoundingClientRect(); if(!r.width || r.bottom < 0 || r.top > innerHeight) return false;
  document.querySelectorAll(`.m1-em[data-side="${side}"]`).forEach(x=> x.remove());
  const s = Math.round(Math.max(56, Math.min(100, r.width * .9))), still = reducedMotion() || !fxAtLeast('low');
  const el = document.createElement('div'); el.className = `m1-em is-${o.e}${still ? ' is-still' : ''}`; el.dataset.side = side; el.setAttribute('role', 'status'); el.style.setProperty('--s', s + 'px');
  el.innerHTML = `<span class="m1-st">${o.name ? `<small translate="no">${escapeHtml(o.name)}</small>` : ''}<span class="m1-em-fig" aria-hidden="true"><img src="${castleCastSrc(o.who)}" alt=""><span class="m1-em-ico">${castleEmotePic(e, o.skin)}</span></span><b>${escapeHtml(o.say || TX(e[2]))}</b></span>`;
  document.body.appendChild(el); const at = m1Spot(r, el.offsetWidth, el.offsetHeight, side === 'A'); el.style.left = at.x + 'px'; el.style.top = at.y + 'px';
  try{ SoundKit.at(tile, ()=> SoundKit.castleEmote(o.e, side !== (matchState && castleEmoteSide(matchState)))); }catch(e2){}
  setTimeout(()=> el.remove(), CASTLE_EMOTE_SHOW_MS); return true;
}
function m1Spot(r, w, h, below){
  const no = [...document.querySelectorAll('#view-play :is(.board-card, .card-tile, .graveyard-pile, [id^="deckWidget"], button:not(.m1-btn), [role="button"])')].map(x=> x.getBoundingClientRect()).filter(q=> q.width && q.height);
  let best = null;
  for(const dy of [6, h * .5, r.height * .7, r.height * 1.3, -r.height]) for(const x0 of [r.left, r.right + 6, r.left + r.width / 2, r.right - w, r.right + r.width]){
    const x = Math.round(Math.max(4, Math.min(innerWidth - w - 4, x0))), y = Math.round(Math.max(4, Math.min(innerHeight - h - 4, below ? r.top - h - dy : r.bottom + dy)));
    const over = no.reduce((n, q)=> n + Math.max(0, Math.min(x + w, q.right) - Math.max(x, q.left)) * Math.max(0, Math.min(y + h, q.bottom) - Math.max(y, q.top)), 0), cost = over * 100 + Math.hypot(x + w / 2 - r.left - r.width / 2, y + h / 2 - r.top - r.height / 2);
    if(!best || cost < best.cost) best = {x, y, cost, over}; }
  return best;
}
function m1Peek(side){ const c = 'm1-peek-' + side, h = document.documentElement; h.classList.add(c); clearTimeout(M1[side]); M1[side] = setTimeout(()=> h.classList.remove(c), 4000); }
function m1Own(el){ return el.matches('.match-castle-tile') && castleEmoteMode(matchState) && el.dataset.hq === castleEmoteSide(matchState); }
function m1Hint(){ const k = 'bw_emote_hint_seen_v1'; try{ if(localStorage.getItem(k)) return; localStorage.setItem(k, '1'); }catch(e){} setTimeout(()=> showToast(TX(matchMedia('(pointer: coarse)').matches ? 'ui.friendui1-hint-hold' : 'ui.friendui1-hint-click'), 'ok'), CASTLE_EMOTE_SHOW_MS); }
function m1Input(e){
  const m = matchState, t = e.type, root = document.documentElement, tileAt = ()=> e.target && e.target.closest ? e.target.closest('.match-castle-tile[data-hq]') : null;
  if(t === 'keyup' || t === 'blur'){ if(e.key === 'Shift' || (t === 'blur' && e.target === window)) root.classList.remove('m1-shift'); return; }
  if(t === 'pointerup' || t === 'pointercancel' || (t === 'pointermove' && M1.hold && Math.hypot(e.clientX - M1.x, e.clientY - M1.y) > 10)){ clearTimeout(M1.hold); M1.hold = 0; return; }
  if(t === 'pointermove') return;
  if(t === 'click'){ if(M1.eat){ M1.eat = false; e.preventDefault(); e.stopPropagation(); } return; }
  if(t === 'pointerdown'){ clearTimeout(M1.hold); M1.eat = false; M1.touch = e.pointerType === 'touch' || e.pointerType === 'pen'; const tile = tileAt(); if(!M1.touch || !tile || !castleEmoteMode(m)) return;
    M1.x = e.clientX; M1.y = e.clientY; const side = tile.dataset.hq;
    M1.hold = setTimeout(()=>{ M1.hold = 0; if(matchState !== m) return; if(side !== castleEmoteSide(m)) return m1Peek(side); M1.eat = true; if(!document.querySelector('.m1-wheel')) castleWheelOpen(); try{ navigator.vibrate && navigator.vibrate(8); }catch(_){} }, 350); return; }
  if(t === 'contextmenu'){ const tile = tileAt(); if(!tile || !castleEmoteMode(m) || tile.dataset.hq !== castleEmoteSide(m)) return; e.preventDefault(); if(!M1.touch && !document.querySelector('.m1-wheel')) castleWheelOpen(); return; }
  if(e.key === 'Shift'){ root.classList.add('m1-shift'); return; }
  if(e.ctrlKey || e.metaKey || e.altKey || e.repeat || !castleEmoteMode(m) || (e.target.closest && e.target.closest('input, textarea, select, [contenteditable="true"]'))) return;
  const n = document.querySelector('.m1-wheel') && /^(?:Digit|Numpad)([1-6])$/.exec(e.code);
  if(n){ e.preventDefault(); e.stopPropagation(); castleWheelClose(); castleEmoteSend(CASTLE_EMOTES[n[1] - 1][0]); return; }
  if(e.code === 'KeyE' && !document.querySelector('.modal-overlay:not([hidden]) .modal, .m1-duel, .winloss-overlay, .dr1-page')){ e.preventDefault(); castleWheelOpen(); }
}
function duelDropOld(){ if(!duelOld) return; if(standsN()) try{ duelOld.net.send({t:'gone', from: duelOld.D.me}); }catch(e){} STANDS.clear(); try{ duelOld.net.close(); }catch(e){} duelOld = null; }
function duelAfter(){ if(!matchState && !DUEL) duelDropOld(); standsLeave(); if(!duelStart.on) return; duelStart.on = false; if(!loadTutorialDone()) switchTab('home'); if(duelStart.splash && !DUEL){ duelStart.splash = false; if(!(myProfile && myProfile.name)) showLoginScreen(); } }
function standsLeave(){ const S = STAND; if(!S || matchState) return; STAND = null; clearInterval(S.timer); try{ S.net.close(); }catch(e){} }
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
  return barkShow({uid:key, text, def:d, voice:barkVoiceFor(d), forced, kind, at:Date.now(), tries:0});
}
function arriveCall(uid, d){ const m = matchState, now = Date.now(); if(!m || !d || voiceLinesMode() === 'off') return false; if(arriveCalls.match !== m){ arriveCalls.match = m; arriveCalls.seen = new Set(); }
  const f = typeof Sound3 !== 'undefined' && Sound3.callOf(d); if(!f || arriveCalls.seen.has(f) || now - arriveCalls.at < 900 || now < barkBusyUntil) return false; const el = boardCardEl(uid); let ok = false; SoundKit.at(el, ()=>{ ok = barkCall(d); }); if(ok){ arriveCalls.seen.add(f); arriveCalls.at = now; } return ok; }
__bwLateIn.appl00=1;
