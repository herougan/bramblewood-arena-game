
function migrateNodeEditSet(mapId, ed){
  if(!ed || typeof ed !== 'object') return ed;
  const fixReq = o=> (o && Array.isArray(o.requires)) ? Object.assign({}, o, {requires: o.requires.map(k=> migrateNodeKey(mapId, k))}) : o;
  const out = Object.assign({}, ed);
  if(ed.patches && typeof ed.patches === 'object'){ out.patches = {}; Object.keys(ed.patches).forEach(k=>{ out.patches[migrateNodeKey(mapId, k)] = fixReq(ed.patches[k]); }); }
  if(Array.isArray(ed.added)) out.added = ed.added.map(n=> fixReq(n && typeof n === 'object' ? Object.assign({}, n, {key: migrateNodeKey(mapId, n.key)}) : n));
  if(Array.isArray(ed.removed)) out.removed = ed.removed.map(k=> migrateNodeKey(mapId, k));
  return out;
}
function migrateNodeIdsDeep(v){
  if(typeof v === 'string') return migrateNodeIdString(v);
  if(Array.isArray(v)) return v.map(migrateNodeIdsDeep);
  if(!v || typeof v !== 'object') return v;
  const out = {};
  Object.keys(v).forEach(k=>{ out[migrateNodeIdString(k)] = migrateNodeIdsDeep(v[k]); });
  if(typeof out.mapId === 'string') ['nodeKey', 'nodeId', 'key'].forEach(f=>{ if(typeof out[f] === 'string') out[f] = migrateNodeKey(out.mapId, out[f]); });
  if(out.kind === 'map' && typeof out.id === 'string' && typeof out.node === 'string') out.node = migrateNodeKey(out.id, out.node);
  return out;
}
function skillIconHTML(k){ return SKILL_ICON_HTML[k] || SKILL_ICON[k] || ''; }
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
function bloom2Out(v){ const b = bloom2Value(v), w = [...new Set(b.when.filter(k=> BLOOM2_CONDS.includes(k)))]; if(!w.length) return null;
  const o = {when: w, mode: b.mode}; if(b.lumber > 0) o.lumber = b.lumber; return o; }
function bloomLabel(bw){ bw = bw || {}; const w = (Array.isArray(bw.when) ? bw.when : [bw.when]).filter(Boolean).map(k=> BLOOM_COND_NAMES[k] || k), gr = bw.grant && typeof bw.grant === 'object' && Object.keys(bw.grant).length ? bw.grant : null;
  const a = bw.atk != null ? Number(bw.atk)||0 : (gr ? 0 : 2), h = bw.hp != null ? Number(bw.hp)||0 : (gr ? 0 : 2);
  return `Bloom (${w.join(bw.mode === 'or' ? ' or ' : ' & ') || '?'})${a || h || !gr ? `: +${a}/+${h}` : ''}${gr ? ' ' + grantBraceText(gr) : ''}`;
}
function atSkillDefault(p, v){ const d = p && p.defaultValue; if(d == null || v == null) return false;
  if(Array.isArray(d)){ const a = phaseVals(v); return d.every((x, i)=> (Number(a[i])||0) === (Number(x)||0)); }
  return v === true || Number(v) === Number(d); }
function eng23CrepHead(v){ const [da, dh, na, nh] = eng23CrepVals(v);
  if(da === 0 && dh === 0 && na === 0 && nh === 1) return 'Crepuscular'; if(da === na && dh === nh) return `Crepuscular +${da}/+${dh}`;
  return TX('ui.eng23-crep-head', {day: `+${da}/+${dh}`, night: `+${na}/+${nh}`}); }
function en6SeasonName(k){ return TX('ui.en6-season-' + (EN6_SEASONS_APP.includes(k) ? k : 'winter')); }
function eng17MigrateHatchling(c, baseline){
  if(!c) return c; const baby = c.kind === 'baby' || (!('kind' in c) && baseline && baseline.kind === 'baby');
  const e = c.effects || {}, ls = c.levelSkills || null, l1 = ls && (ls[1] || ls['1']), l0 = ls && (ls[0] || ls['0']);
  const hasFodderKey = e.fodder != null || !!(l1 && l1.fodder != null) || !!(l0 && l0.fodder != null);
  const babyStem = baby && l1 && l1.stem === true && !l1.stemGrant;
  const babyOld1 = baby && l1 && (l1.hatchling || l1.fodder != null);
  const needs = hasFodderKey || babyStem || (baby && !!(l0 && (l0.hatchling || l0.fodder != null))) || (baby && !(l1 && l1.hatchling));
  if(!needs) return c;
  const out = Object.assign({}, c), ne = Object.assign({}, e);
  if(ne.fodder != null){ if(ne.fodder) ne.hatchling = true; delete ne.fodder; } out.effects = ne;
  const nls = Object.assign({}, ls || {});
  if(baby){ const n1 = Object.assign({}, l1 || {}), n0 = Object.assign({}, l0 || {}); delete nls['1']; delete nls['0'];
    delete n1.fodder; if(n1.stem === true && !n1.stemGrant) delete n1.stem; delete n0.fodder; delete n0.hatchling;
    n1.hatchling = true; nls[1] = n1; if(Object.keys(n0).length) nls[0] = n0; out.levelSkills = nls; }
  else if(l1 && l1.fodder != null){ const n1 = Object.assign({}, l1); delete nls['1']; delete n1.fodder; n1.hatchling = true; nls[1] = n1; out.levelSkills = nls; }
  return out;
}
function eng27UnfortifyParts(v){ const out = {}; if(v === true) return {vulnerable: 1}; if(!v) return out;
  if(typeof v === 'object'){ ['vulnerable', 'health'].forEach(k=>{ const n = Math.abs(Math.round(Number(v[k])||0)); if(n > 0) out[k] = n; }); return out; }
  String(v).split(/[,;&]/).forEach(x=>{ const t = x.trim().toLowerCase(); if(!t) return; const m = /([+-]?\d+)/.exec(t), n = m ? Math.abs(Number(m[1])) : 1;
    const k = /health|hp/.test(t) ? 'health' : /vulnerab/.test(t) ? 'vulnerable' : null; if(k && n > 0) out[k] = (out[k]||0) + n; }); return out; }
function s3bAttuneHead(p, e){ const a = s3bAttune(null, e); return `${TX('ui.skn-attunement-' + a.el)} ${a.n}`; }
function bloom2HugePill(m, me){ if(!me || !(me.hugeLock || me.hugeOwed > 0)) return ''; const now = !!me.hugeLock && !(me.hugeOwed > 0);
  return `<span class="hud-pill bloom2-huge-pill" title="${escapeAttr(TX('ui.bloom2-huge-pill-tip'))}">🦣 ${escapeHtml(TX(now ? 'ui.bloom2-huge-pill' : 'ui.bloom2-huge-next-pill'))}</span>`; }
function eng24BarmorN(v){ const n = Math.round(Number(v)); return v === true || !(n > 0) ? 1 : n; }
function eng30GroundOf(m){ const none = {exalted:{1:0, 2:0}, cursed:{1:0, 2:0}, cancelled:false}; try{ return m && !m.over && m.engine && m.engine.eng30Ground && m.players ? m.engine.eng30Ground(m.players) : none; }catch(e){ return none; } }
function deckRankBlockFor(counts, id, defs, leaders){ try{ return BramblewoodBudget.deckRankBlock(counts, id, defs, leaders); }catch(e){ return null; } }
function cardFrameKind(d, opts){
  opts = opts || {};
  if(opts.frameKind && CARD_FRAMES[opts.frameKind]) return opts.frameKind;
  if(opts.isCastle) return 'castle';
  if(/\b(env-card|match-field-tile)\b/.test(opts.extraClass||'')) return 'field';
  return cardBackingKind(d);
}
function spellText(d){ const sp = (d && d.spell) || {}, n = sp.amount || 0;
  if(sp.do==='hazard' && d.hazard) return eqHazardText(d);
  if(sp.do==='hasten') return `Each of your units on the field loses ${n} Wait.`;
  { const s3 = sk3SpellText(sp); if(s3) return s3; }
  if(sp.do==='tailwind') return TX('ui.spell-tailwind', {n});
  if(sp.do==='mend') return `Heals each of your units by ${n}.`;
  if(sp.do==='sap') return `Each enemy unit loses ${n} Attack.`;
  return 'Changes the field.'; }
function waveParts(v, e){
  const pick = Array.isArray(v) ? v[0] : (e && e.wave != null ? e.wave : v), way = ['left', 'right', 'alternate'].includes(pick) ? pick : 'either';
  const raw = Array.isArray(v) ? v[1] : (e && Number(e.waveN)) || (e && typeof e.wave === 'number' ? e.wave : 0) || 1;
  return {way, n: raw === 'N' ? 'N' : Math.max(1, Math.round(Number(raw)) || 1)};
}
function ui27OwnedWithSkill(k){ if(!UI27_KEEP_GATE.has(k)) return false;
  try{ const defs = Object.assign({}, CARD_DEFS_BASELINE, liveCards); for(const id of Object.keys(myCardCopies || {})){ if(!(myCardCopies[id] || []).length) continue; const e = defs[id] && defs[id].effects; if(e && (skillValOn(e[k]) || (SKILL_REVEAL_MAP[k].parts || []).some(x=> skillValOn(e[x])))) return true; } }catch(e){}
  return false; }
function revealTut12(){
  if(typeof adminModeEnabled !== 'undefined' && adminModeEnabled) return false;
  try{ if(typeof matchState !== 'undefined' && matchState && matchState.mode === 'tutorial' && !matchState.fxLib) return true; }catch(e){}
  try{ if(typeof document !== 'undefined' && document && document.getElementById){ const f = document.getElementById('factionScreen'); if(f && !f.hidden) return true; } }catch(e){}
  return false; }
function skillRevealSave(st){ try{ localStorage.setItem(SKILL_REVEAL_KEY, JSON.stringify(st)); }catch(e){} skillRevealMemo = null; }
function furthestMapReached(){ let n = skillRevealState().maxMap; try{ (loadConquestProgress().completed||[]).forEach(id=>{ const mid = String(id).split(':')[0]; const em = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS.find(x=> x.id === mid) : null; if(em && em.endless && !em.sub) return;   const k = mapNumberOf(mid); if(k != null && k > n) n = k; }); }catch(e){} return n; }
function hiddenSkillSet(){
  if(typeof adminModeEnabled !== 'undefined' && adminModeEnabled) return new Set();
  const now = Date.now(), tut = revealInTutorial(), t12 = revealTut12(); if(skillRevealMemo && now - skillRevealMemo.at < 500 && skillRevealMemo.tut === tut && skillRevealMemo.t12 === t12) return skillRevealMemo.set;
  if(t12){ const all = new Set(Object.keys(SKILL_REVEAL));
    try{ if(typeof SKILL_DEFS !== 'undefined') SKILL_DEFS.forEach(sd=> sd && sd.key && all.add(sd.key)); }catch(e){}
    try{ if(typeof PASSIVE_DEFS !== 'undefined') PASSIVE_DEFS.forEach(pd=> pd && pd.key && all.add(pd.key)); }catch(e){}
    TUT12_SHOWN.forEach(k=> all.delete(k)); skillRevealMemo = {at: now, set: all, tut, t12}; return all; }
  const st = skillRevealState(), far = furthestMapReached(), set = new Set(); let grew = false;
  Object.keys(SKILL_REVEAL).forEach(k=>{ if(st.keys.includes(k)) return; if(far >= SKILL_REVEAL[k] || eng23SeenWithMet(SKILL_REVEAL_MAP[k])){ st.keys.push(k); grew = true; return; }
    if(ui27Ungated(k)) return;
    if(tut && SKILL_REVEAL_MAP[k] && SKILL_REVEAL_MAP[k].tutorials) return;
    if(SKILL_REVEAL_MAP[k] && SKILL_REVEAL_MAP[k].nameFrom != null && far >= SKILL_REVEAL_MAP[k].nameFrom) return;
    set.add(k); });
  if(grew) skillRevealSave(st);
  skillRevealMemo = {at: now, set, tut, t12}; return set;
}
function cheat2Boot(){
  try{ const ls = cheat2Ls(), raw = ls && ls.getItem(CHEAT2_SEALED[0]); if(raw) cheat2Rebase(JSON.parse(raw)); }catch(e){}
  cheat2SealCheck(); cheat2Clock(null);
}
function bwCleanReload(){ let went = false; const go = ()=>{ if(!went){ went = true; location.reload(); } }; bwSwOff().then(go, go); setTimeout(go, 1500); }
function codexRevealedForPlayer(id, d){
  if(myUnlockedCardIds && myUnlockedCardIds.has(id)) return true;
  if((myCardCopies[id]||[]).length) return true;
  if(seenCardIds().has(id)) return true;
  try{ const pool = packPoolOf(d); if(pool === 99) return featureUnlocked('wanderer'); if(pool) return featureUnlocked('shop'); }catch(e){}
  return false;
}
function seenCardIds(){
  if(mySeenCardIds && seenMigrated) return mySeenCardIds;
  if(!mySeenCardIds){ try{ const raw = localStorage.getItem(SEEN_KEY); if(raw) mySeenCardIds = new Set(JSON.parse(raw)); }catch(e){} }
  if(!mySeenCardIds) mySeenCardIds = new Set();
  let done = false; try{ done = localStorage.getItem(SEEN_MIGRATED_KEY) === '1'; }catch(e){}
  seenMigrated = true;
  if(done) return mySeenCardIds;
  const seen = mySeenCardIds;
  try{ myDiscoveredCardIds.forEach(id=> seen.add(id)); }catch(e){}
  try{ Object.keys(myCardCopies || {}).forEach(id=>{ if((myCardCopies[id] || []).length) seen.add(id); }); }catch(e){}
  try{ if(myUnlockedCardIds) myUnlockedCardIds.forEach(id=> seen.add(id)); }catch(e){}
  try{ const done = new Set(loadConquestProgress().completed || []); CONQUEST_MAPS.forEach(m=> m.nodes.forEach(n=>{ if(done.has(conquestNodeId(m.id, n.key))) Object.keys(n.deck||{}).forEach(id=> seen.add(id)); })); }catch(e){}
  try{ localStorage.setItem(SEEN_KEY, JSON.stringify([...seen])); localStorage.setItem(SEEN_MIGRATED_KEY, '1'); }catch(e){}
  return seen;
}
function cardObtainableFrom(d){
  if(isEasterEgg(d)) return null;
  if(typeof rw3IsReward === 'function' && (rw3IsReward(d) || (rw3IsBaby(d) && rw3Want(d) > 0))) return 'skirmish';
  const src = cardSourceOf(d);
  if(src.kind==='pack') return isBasicPackSource(src) && !basicPackTierOf(d) ? null : 'pack';
  if(src.kind==='map' && src.node) return 'skirmish';
  if(src.kind==='base') return 'base';
  if(src.kind==='raid') return 'raid';
  if(src.kind==='nest') return 'nest';
  if(src.kind==='smith') return 'smith';
  if(src.kind==='secret') return 'secret';
  if(src.kind==='quest') return 'quest';
  if(src.kind==='starpath') return 'starpath';
  if(basicPackTierOf(d)) return 'pack';
  return null;
}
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
function codexGrouped(){ return codexSeparate == null ? adminModeEnabled : codexSeparate; }
function packSectionOf(src, pre){ const t = Number(src.tier) || 1; const k = t === 99 || t === 98 ? t : (t >= 11 && t <= 13) ? 11 : (t >= 1 && t <= 10 && typeof packTierName === 'function' && packTierName(t)) ? t : 10;
  return Object.assign({key: pre + '-pk-' + k, order: k === 11 ? [-1, 0, 0, ''] : [2, k >= 98 ? k - 87 : k, 0, '']}, packPoolSection(k)); }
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
async function initUserAuth(){
  try{
    if(!window.claude || !window.claude.use) return;
    const user = await window.claude.use('user');
    if(!user) return;
    const pill = document.getElementById('userPill'), textEl = document.getElementById('userPillText');
    if(!pill || !textEl) return;
    const isOwner = (typeof user.isOwner==='function') && user.isOwner();
    let label = isOwner ? 'You (owner)' : 'Signed in';
    if(typeof user.id==='function' && typeof user.profiles==='function'){
      try{
        const myId = user.id();
        const profiles = await user.profiles([myId]);
        const name = profiles && profiles[myId] && profiles[myId].name;
        if(name) label = isOwner ? `${name} (owner)` : name;
      }catch(e){   }
    }
    textEl.textContent = label;
    pill.hidden = false;
    pill.title = isOwner
      ? "You're viewing this as its owner (Bramblewood Arena's real identity signal — not general-public Google sign-in; see the design notes)."
      : "Recognized via claude.ai's own per-organization identity, not a public Google account.";
  }catch(e){   }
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
function eng27FortPipsHTML(side){ const f = eng27FortOf(side); if(!f) return ''; const pips = ENG27_FORT_PIPS.filter(([k])=> f[k] > 0);
  return pips.length ? `<div class="eng27-fort" aria-label="${escapeAttr(TX('ui.eng27-fort-label'))}">${pips.map(([k, ic, tx])=> `<span class="abadge eng27-fp eng27-fp-${k}" title="${escapeAttr(TX(tx, {n: f[k]}))}">${ic}${f[k]}</span>`).join('')}</div>` : ''; }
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
function resetPageFilters(){
  const z = f=>{ try{ f(); }catch(e){} };
  z(()=>{ const all = uiStickyAll(); let ch = false; Object.keys(all).forEach(p=>{ const o = all[p]; if(o && typeof o === 'object') NE_FILTER_KEYS.forEach(k=>{ if(k in o){ delete o[k]; ch = true; } }); }); if(ch) localStorage.setItem(UI_FILTERS_KEY, JSON.stringify(all)); });
  z(()=>{ Object.assign(codexFilter, {archetype:'', animal:'', phylum:'', rarity:'', series:'', sub:'', mechLine:'', kind:'', skills:[]}); });
  z(()=>{ Object.assign(deckCfState, {archetype:'', animal:'', phylum:'', rarity:'', mechLine:'', skills:[]}); });
  z(()=>{ forgeFilter = 'all'; }); z(()=>{ forgeDeckScope = 'all'; });
  z(()=>{ Object.assign(brambleFilter, {origin:'', fx:'', own:''}); }); z(()=>{ Market.rarity = ''; });
}
function setFxStyle(v){
  try{ localStorage.setItem(FX_STYLE_KEY, FX_STYLES.includes(v) ? v : 'classic'); }catch(e){}
  fxStyleCache = null; applyFxLevel(); applyFxStyle();
  try{ if(typeof battleWeather !== 'undefined' && battleWeather && !shadersEnabled()){ battleWeather.destroy(); battleWeather = null; } }catch(e){}
}
function refreshCodexStats(){ const box = document.getElementById('codexStatsBox'); if(box) box.outerHTML = codexStatsHTML(codexStatsDefs || getCardDefs()); }
function codexKindCounts(ids, defs, brambles){
  const out = {creature:0, structure:0, spell:0, equipment:0, bramble: brambles | 0};
  (ids || []).forEach(id=>{ const k = codexCardKind(defs[id]); out[k] = (out[k] || 0) + 1; });
  return out;
}
function cardHasSkill(d, key, p){
  const e = (d && d.effects) || {}; p = p === undefined ? skillDefOf(key) : p;
  try{ return p && p.get ? p.get(e) !== undefined : (e[key] != null && e[key] !== false); }catch(_){ return false; }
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
function cardLevelForSort(id){ try{ return Number(getCardLevel(id)) || 0; }catch(e){ return 0; } }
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
function shinyHue(id){ let h = 0; for(const ch of String(id||'')) h = (h*31 + ch.charCodeAt(0)) >>> 0; return 90 + (h % 181); }
function cardTileHTML(d, opts){
  opts = opts||{};
  const isCustom = !!liveCards[d.id];
  const locked = !!d.locked && !opts.inPlay;
  const [rA, rB] = rarityStops(d.rarity||'common');
  const isCastle = !!opts.isCastle;
  const costParts = isCastle ? [] : costBadgeParts(d);
  const magnetic = !!opts.magnetic;
  const hasLiveHp = isCastle && opts.liveHp!=null;
  const hpBadgeText = hasLiveHp ? Math.max(0,opts.liveHp) : d.health;
  const crackCls = hasLiveHp ? (' crack-'+crackStage(opts.liveHp, d.health)) : '';
  const hpBarHTML = '';
  const live = opts.live || null, hand = opts.hand || null, inMatch = !!(live || hand);
  if(live){
    return `<div class="card-tile ${cardFrameClasses(d, opts)  } ${rarityTierClass(d.rarity)} ${d.art?(d.artExtended?'art-extended':'art-framed'):'no-art'} ${foilClass(d)} ${biomeClass(d)} ${isDevilryDef(d)?'is-devilry':''} ${(d.effects||{}).supreme?'is-supreme':''} ${d.prestigeClass||''} ${opts.extraClass||''}" data-defid="${d.id}"${cardSizeAttr(opts)  } style="--rarity-a:${rA}; --rarity-b:${rB}${/\bis-shiny\b/.test(opts.extraClass||'') ? `; --shiny-hue:${shinyHue(d.id)}deg` : ''}">
      ${live.waitHTML||''}${archMarkHTML(d, !!live.waitHTML, true)}
      ${''  }
      ${d.level > (d.baseLevel||0) && !opts.fog ?`<div class="levelbadge" title="Forged to Level ${d.level}">Lv${d.level}</div>`:''}
      ${d.prestigeTier?`<div class="prestigebadge" title="Prestige: ${d.prestigeLabel}">${d.prestigeIcon}</div>`:''}
      ${live.overlaysHTML||''}
      <div class="ico">${cardIcoHTML(d, !!opts.lazyArt)}</div>
      ${ui3TintHTML(d)}<div class="rarity-band"></div>${CARD_FRAME_HTML}
      ${nmHTML(d.name||live.fallbackName||'', costParts, live.waitHTML ? 0 : d.wait)  }
      <div class="stats"><span class="atk${live.atkZero && !opts.fog ? ' is-atk-zero' : ''}${opts.fog && !opts.fog.atk ? '' : atkPlateCls(d)}">${atkElementOf(d) && !(opts.fog && !opts.fog.atk) ? String(live.atkLabel).replace('<i class="sg">⚔</i>', `<i class="sg">${atkGlyphOf(d)}</i>`) : live.atkLabel}</span><span class="hp${ui23Unhealth(d)}"><i class="sg">❤</i>${live.hp}</span>${opts.fog ? '' : armorRowOf(d, live.armor)}</div>
      ${opts.fog ? fogChipsHTML(d, opts.fog.skill) : abilityBadges(d, {compact:true, live: {wait: live.wait||0, uid: live.uid, firedOnce: live.firedOnce, stunned: live.stunned, frozen: live.frozen, asleep: live.asleep, speed: live.speed, _hasteQuick: live._hasteQuick, diveAloft: live.diveAloft  , inBloom: live.inBloom, bloomed: live.bloomed, bloomCopy: live.bloomCopy  , packChain: live.packChain, packChainBonus: live.packChainBonus, pid: live.pid  , blind: live.blind  , shieldAmt: live.shieldAmt  , cowering: !!live.cowering  , en5On: live.en5On != null ? live.en5On : (live._en5On || ''), ctxOn: live.ctxOn != null ? live.ctxOn : (live._ctxOn || '')  }})}
      ${live.bottomHTML||''}
    </div>`;
  }
  return `<div class="card-tile ${cardFrameClasses(d, opts)  } ${d.field?'is-field':''} ${isDevilryDef(d)?'is-devilry':''} ${(d.effects||{}).supreme?'is-supreme':''} ${rarityTierClass(d.rarity)} ${locked?'locked':''} ${d.token && !inMatch?'is-token':''} ${d.art?(d.artExtended?'art-extended':'art-framed'):'no-art'} ${foilClass(d)} ${isCastle?'is-castle':''}${crackCls} ${magnetic?'card-tile-magnetic':''} ${biomeClass(d)} ${d.prestigeClass||''} ${opts.extraClass||''}" data-defid="${d.id}"${cardSizeAttr(opts)} ${opts.extraAttrs||''} style="--rarity-a:${rA}; --rarity-b:${rB}${/\bis-shiny\b/.test(opts.extraClass||'') ? `; --shiny-hue:${shinyHue(d.id)}deg` : ''}">
    ${hand && hand.whyNot?`<div class="whynot-tag">${escapeHtml(hand.whyNot)}</div>`:''}${hand && hasSacrificeTrigger(d) ? SAC_TEETH_HTML : ''}
    ${locked?'<div class="lockbadge">🔒</div>':''}
    ${''  }
    ${isCustom&&!hand&&adminModeEnabled  ?'<div class="editbadge" title="Edited from baseline">✎</div>':''}${hand ? '' : artReviewBadgeHTML(d)  }
    ${d.level > (d.baseLevel||0)?`<div class="levelbadge" title="Forged to Level ${d.level}">Lv${d.level}</div>`:''}
    ${d.prestigeTier?`<div class="prestigebadge" title="Prestige: ${d.prestigeLabel} — cosmetic only, no stat change">${d.prestigeIcon}</div>`:''}
    ${isCastle || hand ? '' : socketSlotHTML(d)  }
    ${isCastle ? '' : equipTimeBadgeHTML(d)  }${isCastle ? '' : e10HardyBadgeHTML(d)  }
    ${isCastle
      ? (opts.sideLabel?`<div class="castle-side-label" title="${escapeAttr(opts.sideLabel)} Bramble">${opts.sideLabel}</div>`:'')
      : `${costParts.length?`<div class="costbadge" title="Cost to play">${costParts.join('')  }</div>`:''}
    ${d.wait>0?`<div class="waitbadge" title="Wait — turns before it can act after being played">${pipsHTML('⏳', d.wait, 'wait')}</div>`:''}${archMarkHTML(d, d.wait>0, false)}
    ${d.darkSummon && !cardFrameArch(d, cardBackingKind(d))  ?`<div class="darkbadge" title="Dark Summon — uses your Dark Summon for the turn (1 a turn), not your normal play">⛧</div>`:''}`}
    <div class="ico">${cardIcoHTML(d, !!opts.lazyArt)  }</div>
    ${ui3TintHTML(d)}<div class="rarity-band"></div>${CARD_FRAME_HTML}
    ${nmHTML(d.name||'', costParts, d.wait)  }
    ${hasLiveHp?'<div class="castle-cracks" aria-hidden="true"></div>':''}${hpBarHTML}
    ${d.field ? `<div class="stats field-stats" title="${escapeAttr(d.field.title || `Field card: changes the whole battlefield for ${d.field.rounds||3} rounds`)}"><span class="fld">${d.field.label || `🌐 Field · ${d.field.rounds||3} rounds`}</span></div>` : d.cardType==='materia' ? `<div class="stats field-stats" title="Materia: a crafting material"><span class="fld">💠 Materia</span></div>` : d.cardType==='spell' ? `<div class="stats field-stats" title="${escapeAttr(spellText(d))}"><span class="fld">✨ Spell</span></div>` : d.cardType==='equipment' ? `<div class="stats eq-stats"><span class="atk${(Number(d.attack)||0) <= 0 ? ' is-atk-zero' : ''}"><i class="sg">⚔</i>+${d.attack||0}</span><span class="hp"><i class="sg">❤</i>+${d.health||0}</span>${armorRowOf(d)}</div>` : `<div class="stats">${isCastle?'':(atkElementOf(d) ? `<span class="atk${atkPlateCls(d)}${(Number(d.attack)||0) <= 0 ? ' is-atk-zero' : ''}" ${atkElementOf(d) === 'magic' ? ' title="Magic attack"' : ''}><i class="sg">${atkGlyphOf(d)}</i>` : `<span class="atk${(Number(d.attack)||0) <= 0 ? ' is-atk-zero' : ''}"><i class="sg">⚔</i>`)+(isCastle ? d.attack : amendNum(d.attack||0, ownDefOf(d).attack||0))+'</span>'}<span class="hp${ui23Unhealth(d)}"><i class="sg">❤</i>${hasLiveHp ? hpStatHTML(hpBadgeText, opts.liveHp, d.health, opts.ownHealth != null ? opts.ownHealth : d.health) : isCastle ? hpBadgeText : amendNum(d.health, ownDefOf(d).health)}</span>${isCastle ? (opts.armorRow || '') : armorRowOf(d)}</div>`}
    ${abilityBadges(d, {compact: !!(hand || inMatch), hand: !!hand  , live: (opts.live && opts.live.wait!=null) ? {wait: opts.live.wait} : null})}
    ${isCastle||hand?'':pitchYieldBadgeHTML(d)}${/\bp3s\b/.test(opts.extraClass||'') ? P3_FX_HTML : ''}${/\bp3-sheen\b/.test(opts.extraClass||'') ? P3_SHEEN_HTML : ''  }
  </div>`;
}
function poisonTagHTML(d){
  const p = (d.effects||{}).poison;
  return p ? `<span class="poison-tag" title="Venomous: its hits add Poison">☠${p}</span>` : '';
}
function cp1Sig(m, rows, pid){ try{ const eng = m.engine; if(!eng || !eng.pipProgress) return ''; let o = '';
  [].concat(rows.left, rows.center, rows.right).forEach(c=>{ if(c && c.hp > 0 && c.defId) o += eng.pipProgress(m.players, pid, c).map(r=> r.left).join(',') + ';'; }); return o.replace(/[;,]/g, '') ? o : ''; }catch(e){ return ''; } }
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
function bookGo(page){
  const S = codexBookState; if(!S || !S.pages) return; const per = S.L.pages, to = page - (page % per);
  if(to === skillBookPage) return; codexLeafTurn(document.getElementById('bkBook'), to > skillBookPage ? 1 : -1, ()=>{ skillBookPage = to; bookDraw(); });
}
function txnRowHTML(t){
  const when = t.at ? new Date(t.at).toLocaleString() : '';
  const icon = {created:'🆕', edited:'✏️', deleted:'🗑', restored:'♻', reverted:'↺'}[t.action] || '•';
  const cls = {created:'gold', edited:'', deleted:'exile', restored:'grace'}[t.action] || '';
  let detail = '';
  if(t.action==='edited' && t.before && t.after) detail = ' — ' + diffSummary(t.before, t.after);
  return `<div class="log-row ${cls}">${icon} <b>${t.action}</b> ${t.icon||''} ${t.cardName||t.cardId} <span style="color:var(--ink-muted); font-size:11px;">(${t.source||'Codex'} · ${when})</span>${detail}</div>`;
}
function loadCardStats(){ try{ const o = JSON.parse(localStorage.getItem(CARD_STATS_KEY) || 'null'); if(o && typeof o === 'object' && !Array.isArray(o)) return o; }catch(e){} return {}; }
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
function neInspectFlyIn(ov, from){
  if(reducedMotion() || !from || !from.getBoundingClientRect) return;
  const st = ov.querySelector('.ci-stage'), fr = from.getBoundingClientRect(); if(!st || !fr.width) return;
  const tr = st.getBoundingClientRect(); if(!tr.width) return;
  const s = Math.max(.12, Math.min(1, fr.width / tr.width)), dx = (fr.left + fr.width / 2) - (tr.left + tr.width / 2), dy = (fr.top + fr.height / 2) - (tr.top + tr.height / 2);
  try{ st.animate([{transform:`translate(${dx}px, ${dy}px) scale(${s})`, opacity:.85}, {transform:'none', opacity:1}], {duration:460, easing:'cubic-bezier(.2,.8,.25,1)'}); }catch(e){}
  const dt = ov.querySelector('.ci-detail'); if(dt) try{ dt.animate([{transform:'translateX(28px)', opacity:0}, {transform:'translateX(28px)', opacity:0, offset:.45}, {transform:'none', opacity:1}], {duration:620, easing:'ease-out'}); }catch(e){}
  const bar = ov.querySelector('.ci-bar'); if(bar) try{ bar.animate([{opacity:0}, {opacity:0, offset:.5}, {opacity:1}], {duration:560, easing:'ease-out'}); }catch(e){}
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
function nodeRewardCardIds(mapId, nodeKey){
  const defs = getCardDefs();
  return Object.keys(defs).filter(id=>{ const s = cardSourceOf(defs[id]); return s.kind==='map' && s.id===mapId && s.node===nodeKey && !isUnattainable(defs[id]) && !isEquipmentDef(defs[id]) && !isEasterEgg(defs[id]); });
}
function cardFirstMapHTML(c){
  if(!c || !c.id) return '';
  const all = cardMapListsOf(c), f = all[0], m = f ? mpMapById(f.loc) : null;
  if(!m) return `<span id="ceMapChips" class="ce-map-chips"><span class="ui52-first-map is-none">🗺️ ${escapeHtml(TX('ui.ui52-first-map-none'))}</span></span>`;
  const n = f.n;
  return `<span id="ceMapChips" class="ce-map-chips"><button type="button" class="btn small ghost ui52-first-map is-first" data-ui52-map="${escapeAttr(m.id)}" title="${escapeAttr(TX('ui.ui52-first-map-tip'))}">🗺️ ${escapeHtml(TX('ui.pg-map-n', {n}))} · ${escapeHtml((m.icon ? m.icon + ' ' : '') + m.name)}${f.kind ? ' (' + escapeHtml(TX(f.kind === 'side' ? 'ui.maplist1-side' : 'ui.maplist1-special')) + ')' : ''}</button>${cardOtherMapsHTML(all.slice(1))}</span>`;
}
function readEditorFormIntoCard(){ return ensureGroup("admin").then(()=> readEditorFormIntoCard.apply(this, arguments)); }
function liveFirstSeat(round){ return round % 2 === 0 ? 1 : 2; }
function ui27RevealAchvCards(){
  const got = [...new Set(ui27AchvCardsPending.splice(0))].filter(id=>{ try{ return !!getCardDefs()[id]; }catch(e){ return false; } });
  if(!got.length) return Promise.resolve(0);
  const rich = fxAtLeast('low') && !reducedMotion() && hasGsap();
  const shown = rich ? playRewardReveal({rewardCardIds: got}).then(full=> full ? 0 : ui27StillCardsReveal(got))   : ui27StillCardsReveal(got);
  return Promise.resolve(shown).catch(()=>{}).then(()=>{ try{ showToast(TX('toast.card-added-to-your-collection', {n: got.length, s: got.length===1?'':'s'}), 'ok'); }catch(e){} return got.length; });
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
function isSignedIn(){ return !!cloudUserId && !cloudIsAnonymous; }
function walletAny(){ let v = null; try{ v = JSON.parse(localStorage.getItem(WALLET_KEY) || 'null'); }catch(e){} return v || walletMem; }
function walletSame(w, b){ return Object.keys(w).every(k=> /_at$|_id$/.test(k) || (k in b && walletNum(w[k]) === walletNum(b[k]))); }
function walletStep(w, rec){ if(typeof cloudCardAdmin !== 'undefined' && cloudCardAdmin) return w;
  const up = k=> w[k] - Number(rec.b[k]), over = Object.keys(WALLET_CAP).filter(k=> k in w && rec.b[k] != null && up(k) > WALLET_CAP[k]); if(!over.length || over.some(k=> up(k) > WALLET_CAP[k] + (Number((rec.g || {})[k]) || 0))) return w;
  const o = Object.assign({}, w); over.forEach(k=>{ o[k] = Number(rec.b[k]) + WALLET_CAP[k]; }); return o; }
async function cloudPullState(){
  if(!sbClient || !cloudUserId) return false;
  let ok = true;
  try{
    const { data: cur, error: curErr } = await cloudAnswer('wallet', cloudUserId);
    if(curErr) ok = false;
    if(cur){
      if(await walletSettle(cur, cloudUserId, true) === null) return false;
      try{ if(typeof cheat2Rebase === 'function') cheat2Rebase(myCurrencies); }catch(e){}
      settleRaidPoints();
      saveCurrencies(true);
    }
    const uid = cloudUserId;
    let { data: unlocks, error: unlocksErr } = await cloudAnswer('unlocks', uid);
    if(unlocksErr && cloudCopiesColumn !== false && cloudCopiesColumnMissing(unlocksErr)){ cloudCopiesColumn = false; ({ data: unlocks, error: unlocksErr } = await cloudCardRows(uid, 'card_id, level')); }
    if(uid !== cloudUserId) return false;
    const base = !unlocksErr && typeof sync2BaseRead === 'function' ? sync2BaseRead(uid) : null;
    if(unlocksErr) ok = false;
    else if(typeof net1CardSeed === 'function') net1CardSeed(unlocks);
    let merged = !unlocksErr && Array.isArray(unlocks) && !unlocks.length;
    if(unlocks && unlocks.length){
      myUnlockedCardIds = new Set(unlocks.map(row=>row.card_id).concat(base ? Array.from(myUnlockedCardIds).filter(id=> !(id in base)) : []));
      const byCopies = typeof copyModelOn === 'function' && copyModelOn();
      if(byCopies) try{ const stale = typeof copiesOtherTab === 'function' && copiesOtherTab(); cloudApplyCopyLevels(unlocks, base); merged = !stale; }catch(e){}
      myCardLevels = {};
      unlocks.forEach(row=>{ if(row.level > 0 && !(byCopies && Array.isArray(row.copies) && row.copies.some(x=> x && (x.l | 0) >= row.level))) myCardLevels[row.card_id] = row.level; });
      try{ copyModelSyncAll(); }catch(e){}
      saveUnlockedCardIds(true); saveCardLevels(true);
    }
    if(merged && typeof sync2BaseHold === 'function') sync2BaseHold(unlocks, true, uid);
  } catch(e){ ok = false;   }
  try{ await deckSyncPull('load'); }catch(e){}
  return ok;
}
function cloudBlossomsColumnMissing(error){ return !!error && /blossoms/i.test(error.message || ''); }
function deckSyncTouch(decks, now){
  now = now || Date.now(); let n = 0; const next = {};
  (decks || []).forEach(d=>{ if(!d || !d.id) return; const h = deckContentHash(d);
    if(deckSyncHashes[d.id] !== h){ d.updatedAt = Math.max(now, (Number(d.updatedAt) || 0) + 1); n++; }
    next[d.id] = h; });
  deckSyncHashes = next; return n;
}
function deckSyncOnWake(){
  if(!isSignedIn() || (typeof document !== 'undefined' && document.hidden)) return;
  const t = Date.now(); if(t - deckSyncLastWake < DECK_SYNC_WAKE_MS) return; deckSyncLastWake = t;
  if(typeof cloudLook === 'function') return cloudLook();
  deckSyncPull('wake');
}
function fix3RememberAuthReturn(){ try{ const sp = fix3AuthSpot(); if(sp) sessionStorage.setItem(FIX3_AUTH_RETURN_KEY, JSON.stringify(sp)); }catch(e){} }
function grantCurrency(kind, amount){
  walletAdopt();
  if(!CURRENCY_META[kind] || !(amount>0)) return;
  if(kind === 'kroon' && KROONI_RETIRED) return;
  myCurrencies[kind] = (myCurrencies[kind]||0) + amount; walletGranted(kind, amount);
  try{ if(typeof cheat2NoteGrant === 'function') cheat2NoteGrant(kind, amount); }catch(e){}
  saveCurrencies();
}
function econMult(src, kind){ if(kind && ECON_HALVED_KINDS.indexOf(kind) < 0) return 1; const m = ECON_INCOME_MULT[src]; return m == null ? 1 : m; }
function econScaleTable(src, t){ const one = r=>{ if(r && typeof r === 'object') Object.keys(r).forEach(k=>{ if(typeof r[k] === 'number' && ECON_HALVED_KINDS.indexOf(k) >= 0) r[k] = econScale(src, k, r[k]); }); };
  if(Array.isArray(t)) t.forEach(one); else if(t && typeof t === 'object') Object.keys(t).forEach(k=> one(t[k])); return t; }
function econPay(src, kind, n){
  n = Number(n) || 0; if(n <= 0) return 0; const m = econMult(src, kind); if(m === 1) return Math.round(n);
  let c = {}; try{ c = JSON.parse(localStorage.getItem(ECON_CARRY_KEY) || '{}') || {}; }catch(e){}
  const v = n * m + (Number(c[kind]) || 0), out = Math.floor(v + 1e-9); c[kind] = Math.max(0, Math.min(0.999, v - out));
  try{ localStorage.setItem(ECON_CARRY_KEY, JSON.stringify(c)); }catch(e){}
  return out;
}
function energyMarksEarned(){ return Math.min(ENERGY_UPGRADE_MAX, Math.floor(energyClears() / 20)); }
function loadEnergyState(){
  try{
    const raw = localStorage.getItem(ENERGY_KEY);
    if(raw){
      const p = JSON.parse(raw);
      if(typeof p.current==='number' && typeof p.lastRegenAt==='number') return p;
    }
  }catch(e){}
  return {current: energyMax(), lastRegenAt: Date.now()};
}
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
function currentEnergy(){ return settleEnergy().current; }
function clockText(ms){ const sec = Math.max(0, Math.ceil((ms||0)/1000)), h = Math.floor(sec/3600), m = Math.floor(sec%3600/60), s = sec%60; return h ? `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}` : `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`; }
function pitchingUnlocked(){
  try{ if(localStorage.getItem(PITCH_OPEN_KEY) === '1') return true; }catch(e){}
  let open = false;
  try{ const p = loadConquestProgress(), m1 = CONQUEST_MAPS.find(m=> m.id==='m1'); const last = m1 && m1.nodes.filter(n=> n.kind!=='tutorial').slice(-1)[0];
    if(last && p.completed.includes(conquestNodeId('m1', last.key))) open = true;
    if(p.completed.some(id=> !String(id).startsWith('m1'))) open = true; }catch(e){ open = true; }
  try{ const defs = CARD_DEFS_BASELINE || {}; if([...myUnlockedCardIds].some(id=> ((liveCards[id] || defs[id] || {}).cost||0) > 0)) open = true; }catch(e){}
  if(open){ try{ localStorage.setItem(PITCH_OPEN_KEY, '1'); }catch(e){} }
  return open;
}
function loadPitchHeld(){ try{ return JSON.parse(localStorage.getItem(PITCH_HELD_KEY) || '[]'); }catch(e){ return []; } }
function loadCardCopies(){
  try{ const raw = localStorage.getItem('bramblewood_arena_card_copies'); if(raw){ const obj = JSON.parse(raw); if(obj && typeof obj==='object') return obj; } }catch(e){}
  return {};
}
function bestCopyClass(id, d){
  const copies = myCardCopies[id] || [];
  const foil = copies.find(c=> c && c.foil && c.finish) || copies.find(c=> c && c.foil);
  return [ownsShiny(id) ? 'is-shiny' : '', copyFinishClass(d, foil)].filter(Boolean).join(' ');
}
function testRuleOn(k){ try{ return !!(adminModeEnabled && testRulesStored()[k]); }catch(e){ return false; } }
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
function levelGateNeed(toLevel){ if(adminModeEnabled) return 0; const need = levelGateMap(toLevel); return need && playerMapReach() < need ? need : 0; }
function canAffordLevelUp(currentLevel, defId, uid){
  if((currentLevel||0) >= playerLevelCap(defId)) return false;
  if(levelGateNeed((currentLevel||0) + 1)) return false;
  if(forgeTierFor(defId, (currentLevel||0) + 1)) return false;
  const cost = levelUpCost(currentLevel, defId, uid);
  return myCurrencies.dust>=cost.dust && myCurrencies.gold>=cost.gold && Object.entries(cost.mats||{}).every(([id, n])=> ownedCount(id) >= n);
}
function matchLeaderId(){ const defs = getCardDefs(); return myLeaderId && canLeadDef(defs[myLeaderId]) ? myLeaderId : null; }
function castleLevelMats(L){ const out = {}; if(L >= CASTLE_MAX_LEVEL){ out['ember-core'] = 1 + Math.floor((L - CASTLE_MAX_LEVEL) / 2); if(L === CASTLE_LIMIT_MAX - 1) out['dragon-scale'] = 1; } return out; }
function myCastleDef(){ const base = CHARACTER_DEFS[myCharacterId] || CHARACTER_DEFS['castle']; return brambleChar(castleLeveled(base, castleLevelOf(base && base.id))); }
function fuseCastleDuplicates(id){
  const n = castleDupsOf(id); if(!n) return null;
  const road = castleRoadCost(id), v = {n, blossoms: Math.round(road.blossoms/8)*n, dust: Math.round(road.dust/8)*n, gold: Math.round(road.gold/8)*n};
  const d = loadJSONKey(CASTLE_DUPS_KEY); d[id] = 0; try{ localStorage.setItem(CASTLE_DUPS_KEY, JSON.stringify(d)); }catch(e){}
  const c = castleCreditOf(id); castleCreditSave(id, {blossoms: c.blossoms + v.blossoms, dust: c.dust + v.dust, gold: c.gold + v.gold});
  return v;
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
function deckSlotAffordable(step){ const c = step && step.cost; return !!c && (myCurrencies.dust||0) >= (c.dust||0) && (myCurrencies.gold||0) >= (c.gold||0) && Object.entries(c.mats||{}).every(([id, n])=> ownedCount(id) >= n); }
function heroPointsSpent(h){ return h.alloc.atk*HERO_COSTS.atk + h.alloc.hp*HERO_COSTS.hp + h.alloc.speed*HERO_COSTS.speed; }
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
function gemParts(k){ return k ? String(k).split('+').filter(x=> x) : []; }
function socketPay(cost){ if(!canAffordCost(cost)) return false; myCurrencies.dust = (myCurrencies.dust||0) - (cost.dust||0); myCurrencies.gold = (myCurrencies.gold||0) - (cost.gold||0); saveCurrencies(); return true; }
function canAffordCost(c){ return (myCurrencies.dust||0) >= (c.dust||0) && (myCurrencies.gold||0) >= (c.gold||0) && (myCurrencies.gems||0) >= (c.gems||0); }
function loadDungeonRun(){
  try{
    const raw = localStorage.getItem(DUNGEON_RUN_KEY);
    if(!raw) return null;
    const parsed = JSON.parse(raw);
    if(!parsed || typeof parsed.deckCounts!=='object' || !(parsed.stage>=1)) return null;
    return parsed;
  }catch(e){ return null; }
}
function cleanupLiveMatch(){
  if(liveMatchSub){ try{ sbClient.removeChannel(liveMatchSub); }catch(e){} liveMatchSub = null; }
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
function progressSnapshot(){ const d = {}; PROGRESS_KEYS.forEach(k=>{ try{ const v = localStorage.getItem(k); if(v!=null) d[k] = v; }catch(e){} }); return d; }
function sf1ProgressDelta(k, snap){
  const set = {}; Object.keys(snap).forEach(n=>{ if(sf1Print(snap[n]) !== k[n]) set[n] = snap[n]; });
  return {set, unset: PROGRESS_KEYS.filter(n=> k[n] && !(n in snap))};
}
function questsJoin(a, b){
  let A = null, B = null; try{ A = JSON.parse(a); B = JSON.parse(b); }catch(e){} if(!A || !B || typeof A !== 'object' || typeof B !== 'object') return a;
  const o = Object.assign({}, B, A), both = (x, y)=> Array.from(new Set([].concat(x || [], y || []))), later = (x, y)=> String(x || '') > String(y || ''), take = l=> l.forEach(k=>{ o[k] = B[k]; });
  if(later(B.week, A.week)) take(['week', 'weekly', 'claimedWeekly']);
  else if(A.week && A.week === B.week){ o.claimedWeekly = both(A.claimedWeekly, B.claimedWeekly); o.weekly = Object.assign({}, A.weekly); Object.entries(B.weekly || {}).forEach(([k, v])=>{ if(!(o.weekly[k] >= v)) o.weekly[k] = v; }); }
  if(later(B.day, A.day)) take(['day', 'daily', 'claimedDaily', 'dailyList', 'swapUsed']);
  else if(A.day && A.day === B.day){ const n = (q, x)=> (q.daily || {})[x.counter] || 0, done = (q, x)=> Math.max(0, Math.min(x.goal, n(q, x) - (x.base || 0))), at = (x, p)=> Object.assign({}, x, {base: n(A, x) - p}), L = (A.dailyList || []).slice();
    (B.dailyList || []).forEach(y=>{ const i = L.findIndex(x=> x.slot === y.slot), x = L[i];
      if(!x) L.push(at(y, done(B, y))); else if(x.id === y.id) L[i] = at(x, Math.max(done(A, x), done(B, y))); else if(!(A.claimedDaily || []).includes(x.id) && ((B.claimedDaily || []).includes(y.id) || (B.swapUsed && !A.swapUsed))) L[i] = at(y, done(B, y)); });
    o.dailyList = L; o.claimedDaily = both(A.claimedDaily, B.claimedDaily); o.swapUsed = !!(A.swapUsed || B.swapUsed); }
  return JSON.stringify(o);
}
async function sf1ProgressSend(uid, snap, h, now, shrinkOk){
  const T = ()=> sbClient.from('player_progress'), at = new Date(now).toISOString(), last = sf1ProgressMarkOf(uid, true), mark = shrinkOk ? null : sf1ProgressMarkOf(uid);
  const failed = e=>{ if(liveTableMissing(e)) LiveData.available = false; return false; };
  const landed = m=>{ if(uid === cloudUserId){ LiveData.cloudProgress = {uid, score: m.score}; sf1ProgressMark(m); } return true; };
  const put = async on=>{
    const d = sf1ProgressDelta(on.k, snap), m = {uid, at, score: progressScore(snap), h, k: sf1Prints(snap), x: on.x || [], w: sf1SavesNow(on.w, now)}; let r = null;
    if(!Object.keys(d.set).length && !d.unset.length) return landed(Object.assign(m, {at: on.at, w: on.w}));
    d.set[SF1_SAVES] = JSON.stringify(m.w);
    if(last) sf1ProgressMark(Object.assign({}, last, {p: sf1Open(last).concat(m).slice(-4)}));
    if(!sf1PatchMissing){ r = await sbClient.rpc('progress_patch_v2', {p_set: d.set, p_unset: d.unset.concat(PROGRESS_SHRINK_OK_KEY), p_expect: on.at, p_at: at}); if(r.error ? rpcMissing(r.error) : r.data && typeof r.data !== 'string'){ sf1PatchMissing = true; r = null; } }
    if(!r){ if(!on.data) return null; const o = {}; m.x.forEach(n=>{ o[n] = on.data[n]; }); r = await T().update({data: Object.assign(o, snap, {[SF1_SAVES]: d.set[SF1_SAVES]}), updated_at: at}).eq('profile_id', uid).eq('updated_at', on.at).select('updated_at'); }
    if(r.error) return failed(r.error);
    const t = Array.isArray(r.data) ? r.data[0] && r.data[0].updated_at : r.data; if(!t) return null;
    if(Date.parse(t) === now) return landed(m);
    sf1ProgressMark(null); return false;
  };
  let kept = LiveData.progressRow; LiveData.progressRow = null; if(kept && kept.uid !== uid) kept = null;
  if(mark && !kept){ const r = await put(mark); if(r !== null) return r; }
  if(!kept && matchState && !matchState.over) return false;
  for(let n = 0; n < 3; n++){
    let row = kept, there = {}; kept = null;
    if(!row){ const q = await T().select('data, updated_at').eq('profile_id', uid).maybeSingle(); if(q.error) return failed(q.error); row = q.data; }
    if(uid !== cloudUserId) return true;
    const had = row && row.data, score = had ? progressScore(row.data) : 0, was = h;
    if(had){ const cloud = sf1Now(row.data); progressUnionCloud(cloud); if(!shrinkOk) there = sf1Merge(cloud, last, sf1Known(sf1Last(last, row.data), score, progressScore(snap)), true); if(there.got){ progressReload(); try{ netRedraw(); }catch(e){} } snap = progressSnapshot(); h = snapshotHash(snap); if(LiveData.progressPushedHash === was) LiveData.progressPushedHash = h; }
    const mine = progressScore(snap);
    if(!had || shrinkOk){
      const { error } = await T().upsert({profile_id: uid, data: Object.assign({}, snap, {[SF1_SAVES]: JSON.stringify(sf1SavesNow({}, now))}, mine < score ? {[PROGRESS_SHRINK_OK_KEY]: '1'} : {}), updated_at: at}); if(error) return failed(error);
      landed({uid, at, score: mine, h, k: sf1Prints(snap), x: [], w: sf1SavesNow({}, now)}); if(shrinkOk && uid === cloudUserId){ sf1ProgressMark(null); try{ localStorage.removeItem(PROGRESS_SHRINK_OK_KEY); }catch(e){} } return true; }
    LiveData.cloudProgress = {uid, score}; if(mine < score) return false;
    const r = await put({at: row.updated_at, k: Object.assign(sf1Prints(row.data), there.stuck), x: sf1Foreign(row.data), w: sf1Saves(row.data), data: row.data}); if(r !== null) return r;
  }
  return false;
}
function stackBusy(){ const h = document.getElementById('toastHost'); return !!(h && h.firstElementChild) || !!document.querySelector('.coach-tip') || [...document.querySelectorAll('.modal-overlay:not([hidden]):not(#dialogueEditorOverlay), .way-scene, .pz-screen'  )].some(o=> o.getClientRects().length); }
function loadDialogueFlags(){ try{ return JSON.parse(localStorage.getItem(DIALOGUE_FLAGS_KEY)||'{}') || {}; }catch(e){ return {}; } }
function dialogueMaxLines(){ return window.innerWidth < 700 ? 1 : 2; }
function dlgTipPlace(on){ const d = document.getElementById('dialogueDock'); if(!d) return; d.classList.toggle('is-tip', on); if(on){ d.style.removeProperty('top'); d.style.removeProperty('bottom'); } document.body.classList.toggle('dlg-tip', on);
  if(on && !d._ro){ d._ro = new ResizeObserver(()=> document.body.style.setProperty('--dlg-tip-h', Math.ceil(d.getBoundingClientRect().bottom) + 'px')); d._ro.observe(d); } }
function setStoryScenesMode(v){ try{ localStorage.setItem(STORY_SCENES_KEY, STORY_SCENES_MODES.includes(v) ? v : 'full'); }catch(e){} }
function storyBossPending(mapId, node){ return !!node && !!storyFightScriptId(mapId, node)   && loadTutorialDone() && !loadDialogueFlags()['boss:' + mapId + ':' + node.key] && storyScenesMode() !== 'off'; }
function storyFightScriptId(mapId, node){ if(mapId === 'mf' && node && node.key === '1-5') return s1lBaronScript(); return node && /boss/.test(node.kind || '') && storyBanterHere(mapId, node) ? bossBanterId() : null; }
function mapIsCharted(n){ try{ const m = mainConquestMaps()[n]; return !!(m && !m.reserved && m.nodes && m.nodes.length); }catch(e){ return false; } }
function loadUnlocks(){
  try{ const u = JSON.parse(localStorage.getItem(UNLOCKS_KEY)||'null'); if(u && u.unlocked) return u.sched1012 ? u : migrateSchedule20261012(u); }catch(e){}
  return migrateFeatureUnlocks();
}
function curioArt(c){ const f = loadDialogueFlags(); return c.paint && c.paint[f['cur:' + c.key]] || f['seen:' + c.dialogue] && c.then || c.key; }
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
function armourLayersOf(node, total){
  const raw = Array.isArray(node && node.armourLayers) ? node.armourLayers.map(n=> Math.max(0, Math.round(Number(n)||0))) : null;
  if(raw && raw.length){ const out = []; for(const n of raw.slice(0, ARMOUR_LAYER_MAX)){ if(!(n > 0)) break; out.push(n); } return out; }
  return total > 0 ? [total] : [];
}
function castleLineHTML(node, adminEdit){ const sc = skirmishCastle(node), L = sc.layers || [], k = L.length - 1;
  const gem = k >= 0 ? `<b class="cl-num">${L[k]}</b><i class="armour-gem" style="--g1:${ARMOUR_LAYER_COLOURS[k][0]}; --g2:${ARMOUR_LAYER_COLOURS[k][1]}" title="${escapeAttr(k > 0 ? `Armour layer ${k+1} (${sc.shield} in all)` : 'Armour')}" aria-label="Armour"></i>` : '';
  if(adminEdit) return `<button type="button" class="castle-line is-admin-edit" data-bramble-edit="1" title="Admin: edit this bramble's Health and effect" aria-label="Edit this bramble"><b class="cl-num">${sc.hp}</b><span class="cl-heart" aria-hidden="true">❤️</span>${gem}<span class="cl-pencil" aria-hidden="true">✏️</span></button>`;
  return `<span class="castle-line"><b class="cl-num">${sc.hp}</b><span class="cl-heart" title="Bramble Health" aria-label="Health">❤️</span>${gem}</span>`; }
function eruptionGeyserVfx(el, water){
  if(!el || reducedMotion() || !fxAtLeast('low')) return;
  const r = el.getBoundingClientRect(), g = document.createElement('div');
  g.className = 'lava-geyser' + (water ? ' is-water' : ''); g.setAttribute('aria-hidden', 'true');
  g.style.left = (r.left + r.width / 2) + 'px'; g.style.top = (r.bottom - 6) + 'px'; g.style.setProperty('--h', Math.round(r.height * 1.25) + 'px');
  g.innerHTML = '<i class="lg-col"></i>' + Array.from({length: 12}, (_, k)=> `<b style="--x:${Math.round((Math.random() - .5) * r.width * 1.2)}px; --y:${-Math.round(r.height * (.6 + Math.random() * .8))}px; --d:${(k * (water ? 0.02 : 0.04)).toFixed(2)}s"></b>`).join('');
  document.body.appendChild(g); setTimeout(()=> g.remove(), water ? 750 : 1300);
  if(water) return;
  const bf = document.getElementById('battlefieldEl'); if(bf){ bf.classList.remove('erupt-flash'); void bf.offsetWidth; bf.classList.add('erupt-flash'); setTimeout(()=> bf.classList.remove('erupt-flash'), 800); }
}
function volcanoEruptionHit(r){ const n = Number(r && r.eruption); return n > 0 ? Math.min(3, n) : 2; }
function ui23DarkLevel(m){ try{ if(!m || m.over) return ''; const r = matchFieldRules(m), d = r && r.dark; return d ? (d === 'absolute' || d === 'pitch' ? d : 'dark') : ''; }catch(e){ return ''; } }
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
function bwData(name){
  if(bwDataReady(name)) return Promise.resolve();
  if(typeof __BW_DATA !== 'undefined' && __BW_DATA[name]){ bwDataApply(name); return Promise.resolve(); }
  return BW_DATA_PENDING[name] || (BW_DATA_PENDING[name] = new Promise((res, rej)=>{
    const get = q=>{ const s = document.createElement('script'); s.src = BW_DATA_URLS[name] + q;
      s.onload = ()=>{ try{ bwDataApply(name); res(); }catch(e){ delete BW_DATA_PENDING[name]; rej(e); } };
      s.onerror = ()=>{ s.remove(); if(!q) get('?r=' + Date.now()); else { delete BW_DATA_PENDING[name]; rej(new Error('data file did not load: ' + name)); } };
      document.head.appendChild(s); };
    get(''); }));
}
function ensureGroup(name, retry){
  if(!BW_GROUP_URLS[name]) return Promise.resolve();
  if(name === 'vfxreel') return bwFx().then(()=> bwGroupScript(name, retry));
  if(name === 'admin') return bwAdminGroupP || (bwAdminGroupP = Promise.all(['admin-data', 'pro-fights'].map(bwData)).then(()=> bwGroupScript(name, retry)).catch(e=>{ bwAdminGroupP = null; try{ showToast(TX('net.something-went-wrong'), 'warn'); }catch(x){} throw e; }));
  return bwGroupScript(name, retry);
}
function bwGroupScript(name, retry){
  return BW_GROUP_PENDING[name] || (BW_GROUP_PENDING[name] = new Promise((res, rej)=>{
    const s = document.createElement('script'); s.src = BW_GROUP_URLS[name] + (retry === 0 ? '?r=' + Date.now() : '');
    s.onload = ()=> res();
    s.onerror = ()=>{ delete BW_GROUP_PENDING[name]; s.remove(); if(retry === 0) rej(new Error('script group did not load: ' + name)); else setTimeout(()=> bwGroupScript(name, 0).then(res, rej), 700); };
    document.head.appendChild(s); }));
}
function refMultiOf(setId){ const sets = REF_DECK_SETS || {}; if(sets[setId] && sets[setId].perMap) return {set: sets[setId], id: setId, pick: null};
  const m = /^(.+)-(\d+)$/.exec(String(setId || '')); if(m && sets[m[1]] && sets[m[1]].perMap && +m[2] >= 1 && +m[2] <= (sets[m[1]].n || 0)) return {set: sets[m[1]], id: m[1], pick: +m[2]}; return null; }
async function checkSkirmishCurve(mapId, nodes, o){
  o = o || {};
  const games = o.games || SKIRMISH_CURVE_SIMS, now = o.now || (()=> Date.now()), pause = o.pause || (()=> sleep(0));
  const budget = o.budgetMs != null ? o.budgetMs : SKIRMISH_CURVE_BUDGET_MS, fightMs = o.fightMs != null ? o.fightMs : SKIRMISH_CURVE_FIGHT_MS, gameMs = o.gameMs != null ? o.gameMs : SKIRMISH_CURVE_GAME_MS;
  const cancelled = ()=> !!(o.cancelled && o.cancelled()), t0 = now(), out = []; let lastYield = now();
  for(let i = 0; i < nodes.length && !cancelled(); i++){
    const n = nodes[i], res = {key: n.key, v: null, games: 0, mark: null, why: ''}; out.push(res);
    try{
      if(now() - t0 > budget){ res.mark = '⏱'; res.why = `Not checked: the check stops after ${Math.round(budget / 1000)} s so the editor never freezes. Click again to carry on (fights already checked are kept).`; }
      else {
        const sig = skirmishCurveSig(mapId, n, games), hit = skirmishCurveSimCache.get(sig);
        if(hit != null){ res.v = hit; res.games = games; res.cached = true; }
        else {
          if(o.onStart) o.onStart(i, nodes.length);
          await pause(); lastYield = now();
          const ctx = referenceFightSetup(mapId, n), tf = now(); let wins = 0, played = 0, slow = 0;
          for(let g = 0; g < games; g++){
            const r = playReferenceGame(ctx, g, gameMs); played++; if(r.win) wins++; if(r.timedOut) slow++;
            if(now() - lastYield > 40){ await pause(); lastYield = now(); if(cancelled()) break; }
            if(now() - tf > fightMs || now() - t0 > budget) break;
          }
          res.v = wins / Math.max(1, played); res.games = played;
          if(played < games){ res.partial = true; res.why = `${played} of ${games} games: this fight is slow, so the check moved on.`; }
          if(slow){ res.partial = true; res.why = (res.why ? res.why + ' ' : '') + `${slow} game${slow === 1 ? '' : 's'} ran past ${Math.round(gameMs / 1000)} s and counted as draws.`; }
          if(!res.partial) skirmishCurveSimCache.set(sig, res.v);
        }
      }
    }catch(e){ res.mark = '!'; res.v = null; res.why = skirmishCurveErrText(e); }
    if(o.onFight) try{ o.onFight(i, res); }catch(e){}
  }
  return out;
}
function artReviewDetailHTML(d){
  const r = artReviewOf(d);
  return `<div class="cd-where ed-art-review"><span class="cd-where-k">${escapeHtml(TX('ui.ed-art-review'))}</span>${r ? `<span class="ed-art-reason">🚫 ${escapeHtml(TX('ui.ed-art-rejected'))}: ${escapeHtml(r.reason || '-')}</span>` : ''}
    <button type="button" class="btn small ghost" id="edArtReject">🚫 ${escapeHtml(r ? TX('ui.ed-art-change') : TX('ui.ed-art-reject-btn'))}</button>${r ? `<button type="button" class="btn small ghost" id="edArtClear">${escapeHtml(TX('ui.ed-art-clear-btn'))}</button>` : ''}</div>`;
}
function matchRewardSettled(m){ return !m || !m.resultDecided || !!m.rewardRecorded; }
function matchResultPending(m){ return !!(m && m.resultDecided && !matchRewardSettled(m) && !(m.resultDecidedAt && Date.now() - m.resultDecidedAt > 15000)); }
function persistMapPools(){ try{ localStorage.setItem(MAP_POOLS_KEY, JSON.stringify(mapPoolEdits)); }catch(e){} }
function mapPoolAdd(){ return ensureGroup("admin").then(()=> mapPoolAdd.apply(this, arguments)); }
function ui23InstallSkyFx(){ try{ const B = window.FX && window.FX.B; if(B && B.dusk && !B.dusk.ui23){ B.dusk = ()=> Promise.resolve(); B.dusk.ui23 = true; } }catch(e){} }
function pl2LoadMoments(){ try{ const v = JSON.parse(localStorage.getItem(PL2_MOMENTS_KEY) || '[]'); return Array.isArray(v) ? v : []; }catch(e){ return []; } }
function pl2QueueMapMoment(mapId, key, rank){ if(!mapId || !key) return; const l = pl2LoadMoments().filter(x=> !(x.map === mapId && x.key === key)); l.push({map: mapId, key, rank: rank || null, at: Date.now()}); pl2SaveMoments(l); }
function dopaQueue(kind, play, extra){
  if(kind === 'rank') dopaResultsAt = 0; if(dopaQ.length >= 6) return false;
  const j = Object.assign({kind, play}, extra);
  if(kind === 'claim'){ dopaQ.unshift(j); const st = window.FX && FX.V && FX.V.dopaState ? FX.V.dopaState() : null;
    if(st && st.open && !st.plan.modal){ const cut = dopaCurJob; if(cut && DOPA_AGAIN.has(cut.kind)) dopaQ.splice(1, 0, cut); FX.V.dopaStop(); } }
  else dopaQ.push(j);
  dopaPump(); return true;
}
function dopaItemGot(ids, delay){
  const level = dopaFxLevel(), items = ids.filter(id=> ITEM_DEFS[id]).map(id=> ({icon: ITEM_DEFS[id].icon, name: ITEM_DEFS[id].name, color: ITEM_TINT[id]}));
  const tap = dopaTap && performance.now() - dopaTap.t < 4000 ? {x: dopaTap.x, y: dopaTap.y} : null;
  setTimeout(()=>{ if(level === 'none'){ try{ showToast(TX('toast.field-kit', {v1: items.map(it=> it.icon + ' ' + it.name).join(', ')}), 'ok'); }catch(e){} return; }
    if(dopaItems){ dopaItems.push(...items); return; }
    dopaItems = items.slice();
    if(!dopaQueue('item', ()=>{ const list = dopaItems; dopaItems = null; return FX.V.itemGet(list, {at: tap, level}); })) dopaItems = null; }, delay);
}
function kitDropChance(energy){ return Math.max(0, Math.min(1, Math.round(KIT_DROP_PER_ENERGY * (Number(energy) || 0) * 10000) / 10000)); }
function claimableQuestCount(){
  const q = loadQuestState(); let n = 0;
  q.dailyList.forEach(x=>{ if(!q.claimedDaily.includes(x.id) && dailyNoticeProgress(q, x) >= x.goal) n++; });
  visibleQuestTiers('weekly', q).forEach(t=> t.quests.forEach(x=>{ if(!q.claimedWeekly.includes(x.id) && (q.weekly[x.counter]||0) >= x.goal) n++; }));
  return n + claimableErrandCount();
}
function rewardRushTally(){
  if(_rrTally && _rrTally.isConnected) return _rrTally;
  _rrTally = document.createElement('div'); _rrTally.className = 'rr-tally'; _rrTally.setAttribute('aria-hidden', 'true');
  document.body.appendChild(_rrTally); requestAnimationFrame(()=> _rrTally && _rrTally.classList.add('is-in'));
  return _rrTally;
}
function loadErrands(){
  let e = null; try{ e = JSON.parse(localStorage.getItem(ERRANDS_KEY)||'null'); }catch(_){}
  e = e && typeof e === 'object' ? e : {};
  e.active = Array.isArray(e.active) ? e.active : []; e.offers = Array.isArray(e.offers) ? e.offers : []; e.done = e.done|0;
  const today = (typeof localDayKey === 'function') ? localDayKey() : new Date().toDateString();
  if(e.offerDay !== today){ e.offers = []; e.offerDay = today; }
  return e;
}
function errandsOpen(){ return featureUnlocked('questboard') || (typeof adminModeEnabled !== 'undefined' && adminModeEnabled); }
function errandProgress(x){ const st = loadLifetimeStats(); return Math.max(0, Math.min(x.goal, (st[x.counter]||0) - (x.base||0))); }
function pickErrandTemplate(e){ const busy = new Set(e.active.map(x=> x.tid).concat(e.offers.map(x=> x.tid))); const pool = ERRAND_TEMPLATES.filter(t=> !busy.has(t.id)); return pool.length ? pool[Math.floor(Math.random()*pool.length)] : null; }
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
function abHeartsHTML(run){ let h = ''; for(let i=0;i<AutoB.AB.START_HP;i++) h += i < run.hp ? '❤️' : '🖤'; return `<span class="ab-hearts" title="${run.hp} health left">${h}</span>`; }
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
function raidResumeEngineOpts(snap){ return Object.assign({recordEvents:true, suddenDeathCastles:false, rules: snap.raidFieldRules || undefined}, snap.raidFull ? {aiAim:true, battleMode:'open', reserveRows:2, reserveActs:true} : {}); }
function ambushLinks(map){ const at = map && map.nodes.find(n=> !n.ambush && skirmishCode(map.id, n.key) === AMBUSH_AT); return at && Array.isArray(at.requires) ? at.requires.slice() : []; }
function nightOnClock(d){ const h = (d || new Date()).getHours(); return h >= 20 || h < 6; }
function ambushShouldTrigger(map, node){
  if(!map || !node || ambushState().triggered || !loadTutorialDone()) return false;
  const am = ambushMap(); return !!am && am.id === map.id && skirmishCode(map.id, node.key) === AMBUSH_AT;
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
function proMapEntries(){ return (PRO_SKIRMISHES && PRO_SKIRMISHES.maps) || {}; }
function refPlayPrefs(){ let o = null; try{ o = JSON.parse(localStorage.getItem(REF_PLAY_KEY) || 'null'); }catch(e){} o = o || {}; const set = o.v === 2 ? o.set : null; return {on: !!o.on, set: refSetIds().includes(set) ? set : refDefaultSet()}; }
function proMapNodesHTML(map, positions){
  if(!adminModeEnabled || !map || (map.sub && !proMapEntries()[map.id]) || map.endless || conquestLayoutEdit) return '';
  const ent = proMapEntries()[map.id]; if(!ent || !proEntriesOf(ent).length) return '';
  const key = mapRewardNodeKey(map), ni = map.nodes.findIndex(n=> n.key === key), base = (positions && positions[ni]) || {x:50, y:50};
  const dir = base.x > 62 ? -1 : 1, list = proEntriesOf(ent);
  const xk = xrefKeyOf(map.id), all = list.map(e=> ({id: e.id, ico: e.weak ? '🌱' : '🏆', tip: TX(e.weak ? 'ui.bal11-wk-node-tip' : 'ui.rw6-pro-node-tip', {key: e.id})}))  .concat(xk ? [{id: xk, ico: '🎯', tip: TX('ui.pref-xref-node-tip', {key: xk})}] : []);
  const room = dir > 0 ? 92 - (base.x + 9) : (base.x - 9) - 8, perRow = Math.max(3, Math.floor(Math.max(0, room) / 8) + 1), up = base.y > 70 ? -1 : 1;
  const free = ui14ProSpots(map, positions, base, all.length);
  return all.map((e, i)=>{ const col = i % perRow, row = Math.floor(i / perRow);
    const x = free[i] ? free[i].x : Math.max(8, Math.min(92, base.x + dir * (9 + col * 8))), y = free[i] ? free[i].y : Math.max(8, Math.min(90, base.y + up * (11 + row * 10)));
    return `<button type="button" class="map-pro" data-pro-start="${escapeAttr(e.id)}" data-lkey="~pro:${escapeAttr(e.id)}" style="left:${x}%; top:${y}%;" title="${escapeAttr(e.tip)}" aria-label="${escapeAttr(e.tip)}"><span class="mpr-ico" aria-hidden="true">${e.ico}</span><span class="mpr-code" aria-hidden="true">${escapeHtml(e.id)}</span>${bal24PillHTML(e.id)  }</button>`; }).join('');
}
function nodeNeedsAllLinks(node){ return !!(node && node.requiresAll && !node.requiresAny); }
function tutSideCentred(map, pos){
  try{
    if(!map || map.id !== 'mtut' || (typeof conquestLayoutEdit !== 'undefined' && conquestLayoutEdit)) return pos;
    if(!map.nodes.some(n=> tutSideNodeHidden(map, n))) return pos;
    return tutPairCentred(map, pos);
  }catch(e){ return pos; }
}
function exitConquestImmersive(){
  if(!document.body.classList.contains('conquest-immersive')) return;
  document.body.classList.remove('conquest-immersive');
  try{ if(document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(()=>{}); }catch(e){}
}
function dungeonNoKeys(btn){ try{ denyShake(btn); }catch(e){} try{ SoundKit.deny && SoundKit.deny(); }catch(e){} showToast('🗝️ ' + dungeonNoKeysText(), 'warn'); }
function fix9DungeonMembers(){ let n = 0; try{ if(dailyDungeonsOpen()) n += (DAILY_DUNGEONS || []).length; }catch(e){} try{ if(groupDungeonCardHTML()) n += 1; }catch(e){} return n; }
function dungeonTabLabel(progress){ const u = unlockedDailyDungeons(progress); return (u.length === 1 && fix9DungeonMembers() <= 1) ? u[0].name : TX('ui.ui6-dailies'); }
function gdCastleHp(){ try{ const ch = brambleChar(CHARACTER_DEFS[myCharacterId] || CHARACTER_DEFS['castle']); return Math.max(1, Number(ch && ch.health) || 20); }catch(e){ return 20; } }
function gdPartCount(id){ return gdType(id).floors.length; }
function gdPartyCastle(seats){
  const first = (seats || []).find(s=> s && !s.cpu && s.castle) || {};
  return mergeRaidCastles((seats || []).map(s=> brambleChar(CHARACTER_DEFS[(s && !s.cpu && s.castle) || first.castle || 'castle'] || CHARACTER_DEFS['castle'])));
}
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
function dungeon1Advance(m){
  const T = m && m.coop && m.coop.T; if(!T || !CoopM.hasNextPart(T)) return null;
  const adv = CoopM.advancePart(T); if(!adv) return null;
  m.raidRoundCap = T.cap; m.coopRoundOffset = T.partStart - 1; m.raidLastTurnShown = false; m._u3TurnSeen = null;
  m.opponentName = gdFloorName(T.floorIdx, T.typeId); try{ T.players[2].character.name = m.opponentName; }catch(e){}
  m.deckTotals = Object.assign({}, m.deckTotals, {2: T.players[2].deck.length + T.players[2].hand.length});
  T.dgStart = T.players[2].hq.maxHp;
  if(m.displayHqHp) m.displayHqHp.B = T.players[2].hq.hp;
  return adv;
}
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
function mapCentred(pos, shown){
  const on = pos.filter((p, i)=> p && shown(i)); if(!on.length) return pos;
  const mid = k=> (Math.min(...on.map(p=> p[k])) + Math.max(...on.map(p=> p[k]))) / 2, dx = 50 - mid('x'), dy = 50 - mid('y');
  return pos.map(p=> p && Object.assign({}, p, {x: Math.min(96, Math.max(4, p.x + dx)), y: Math.min(95, Math.max(5, p.y + dy))}));
}
function syncSubtabsFade(t){ if(!t) return; const f = ()=>{ const max = t.scrollWidth - t.clientWidth; t.classList.toggle('fade-r', max > 2 && t.scrollLeft < max - 2); t.classList.toggle('fade-l', max > 2 && t.scrollLeft > 2); };
  if(!t._fadeWired){ t._fadeWired = true; t.addEventListener('scroll', f, {passive: true}); } requestAnimationFrame(()=> requestAnimationFrame(f)); }
function swapOutAllowed(outId, newId, chosen){
  const defs = getCardDefs(), o = defs[outId], d = defs[newId]; if(!o || !d || outId === newId || o.isLeader || o.hero) return false;
  if(swapRarityIndex(o.rarity) > swapRarityIndex(d.rarity)) return false;
  { const after = Object.assign({}, myDeckCounts); after[outId] = (after[outId]||0) - 1; if(deckRankBlockFor(after, newId, defs, deckLeaderIds())) return false; }
  if((myDeckCounts[newId]||0) >= deckCopyLimit(newId, defs)) return false;
  return !!chosen || starterDeckCardIds().has(outId) || (o.attack||0) + (o.health||0) <= 3 || o.rarity === 'starter' || o.rarity === 'basic' || !!o.tutorial;
}
function swapOffersShown(){ try{ return +localStorage.getItem(SWAP_OFFERS_KEY) || 0; }catch(e){ return SWAP_OFFERS_MAX; } }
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
function queueDeckSwap(item){
  if(!item || !item.id) return; pendingDeckSwap = pendingDeckSwap || [];
  const had = pendingDeckSwap.find(x=> (typeof x === 'string' ? x : x.id) === item.id);
  if(had && typeof had === 'object'){ if(item.forced) Object.assign(had, item); return; }
  if(had) return;
  pendingDeckSwap.push(item);
}
function raidRespawnHTML(def, state, cycleMs, cls){ const at = raidRespawnAt(def, state, cycleMs); let when = ''; try{ when = new Date(at).toLocaleString([], {weekday:'short', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'}); }catch(e){ when = new Date(at).toString(); }
  return `<span class="${cls || 'r2-days'} r2-respawn" title="${escapeAttr(TX('ui.raid-respawn-title', {when}))}">${escapeHtml(TX('ui.raid-returns-in', {name: (def && def.name) || 'The raid', span: raidSpanText(at - Date.now())}))}</span>`; }
function activeRaidDef(){ const live = liveRaidDefs(); return live.find(d=> d.id === selectedRaidId) || live[0] || null; }
function raidTabLabel(){ const live = liveRaidDefs(); return live.length >= 2 ? 'Raids' : (live[0] && live[0].name) || 'Raid'; }
function raidAutoOpen(def){ return !!(def && RaidM && RaidM.autoUnlocked(raidAutoDone(), def.id)); }
function raidStageText(stage){ return RaidM && RaidM.describeStage ? RaidM.describeStage(stage, raidStageOpts()) : ''; }
function raidShardIcon(def){ return (def && def.shardIcon) || '🏆'; }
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
function raidClaimScreenReady(){ return !!(typeof document !== 'undefined' && document.body && window.FX && window.FX.F && typeof window.FX.F.raidClaimScreen === 'function'); }
function wireRaidPanel(){
  const def = activeRaidDef(); if(!def) return;
  document.querySelectorAll('[data-raid-part]').forEach(b=> b.addEventListener('click', ()=>{ if(b.classList.contains('is-blocked')){ showToast(raidNoTicketsText(), 'error'); return; } startRaidPartMatch(def, b.dataset.raidPart); }));
  document.querySelectorAll('.raid2-panel [data-raid-hub]').forEach(b=> b.addEventListener('click', ()=>{ raidView = 'hub'; renderRaidSubTab(document.getElementById('playSubBody')); }));
  document.querySelectorAll('.raid2-panel [data-raid-restart]').forEach(b=> b.addEventListener('click', async ()=>{ if(await confirmAdminRestartRaid(def)) renderRaidSubTab(document.getElementById('playSubBody')); }));
  document.querySelectorAll('[data-raid-leader]').forEach(b=> b.addEventListener('click', ()=> openLoadoutPicker('leader', {raidDef: def})));
  const claims = raidClaimsFor(def);
  document.querySelectorAll('.raid2-panel [data-raid-claim]').forEach(b=> b.addEventListener('click', ()=>{ claimRaidReward(def, claims[+b.dataset.raidClaim]); renderRaidSubTab(document.getElementById('playSubBody')); }));
  const eb = document.getElementById('raidEditBtn'); if(eb) eb.addEventListener('click', ()=> openRaidEditor(def.id));
  document.querySelectorAll('[data-raid-admin-dmg]').forEach(b=> b.addEventListener('click', async ()=>{ if(!adminModeEnabled) return; b.disabled = true;
    try{ const r = await adminRaidDamage(def, Number(b.dataset.raidAdminDmg)); showToast(TX('toast.admin-raid-damage-dealt', {toLocaleString: r.dealt.toLocaleString(raidLocale()), v2: r.live ? ' (live)' : ' (this browser only)'}), 'ok'); }catch(e){ showToast((TX('toast.admin-damage-failed') + ' ') + ((e && e.message) || e), 'error'); }
    renderRaidSubTab(document.getElementById('playSubBody')); }));
  try{ fxHook('raidPanel', document.querySelector('.raid2-panel'), def); }catch(e){}
}
function leaderCostPoints(d){ return d ? Math.max(0, Number(d.cost) || 0) + 2 * Math.max(0, Number(d.stoneCost) || 0) + 3 * Math.max(0, Number(d.metalCost) || 0) : 0; }
function raidBossCommons(m, events){
  if(!m || !m.raidFull || m.over || !(m.raidCommonPool||[]).length || !RaidM || !RaidM.bossReinforce) return;
  const got = RaidM.bossReinforce(m.engine, m.players[2], m.raidCommonPool, m.raidRand || Math.random  , Object.assign({}, ((m.raidDef || {}).tuning || {}).reinforce || {}, {round: m.round}));
  if(!got.length) return;
  got.forEach(g=>{ g.card.bossCommon = true; });
  (events || []).push({type:'raidCommons', side:'B', defIds: got.map(g=> g.defId), rows: got.map(g=> g.row), uids: got.map(g=> g.card.uid)});
}
function raidStrikerOf(ev){ return String(ev && ev.type === 'fieldTick' ? ev.fromUid : ev && ev.attUid); }
function starterTopUpList(cfg){ const t = cfg && Array.isArray(cfg.starterTopUp) ? cfg.starterTopUp : null;
  return !t || JSON.stringify(t) === JSON.stringify(PG_STARTER_TOP_UP) ? STARTER_CFG_DEFAULT.starterTopUp : t; }
function fadeInBattlefield(){ const v = document.getElementById('view-play'); if(!v || reducedMotion()) return; v.classList.remove('bf-fade-in'); void v.offsetWidth; v.classList.add('bf-fade-in'); setTimeout(()=> v.classList.remove('bf-fade-in'), 1200); }
function beginTutorialStage(stage, opts){
  saveTutorialStage(stage);
  startTutorialMatch(stage, null, opts);
}
function startTutorialMatch(stage, arrangedIds, opts){
  if(expeditionGuardStart(()=> startTutorialMatch(stage, arrangedIds, opts))) return;
  try{ if(coachOpen) hideCoachTip(); }catch(e){}
  const pick = loadFactionChoice() || 'both';
  const st = stage || loadTutorialStage();
  const cfg = tutorialCfg;
  forcedNextSeed = (cfg.seed>>>0) || TUTORIAL_SEED;
  matchDefsOverlay = {}; const tutDecks = tutorialDecksFor(st, pick);
  const deckCounts = tutorialPlainDeck(tutDecks.mine, st), rivalCounts = tutorialPlainDeck(tutDecks.rival, st); invalidateCardDefs(true);
  const engine = makeSimEngine(getCardDefs(), nextMatchRng(), {recordEvents:true, battleMode:'open'});
  const sideOf = id=> id===1?'A':'B';
  const myCharacter = Object.assign({}, myCastleDef(), {health: brambleHp(Math.min(TUTORIAL_MY_HP_MAX, cfg.myHp || TUTORIAL_MY_HP_MAX))});
  const validDeck = d=> d && Object.keys(d).some(id=> getCardDefs()[id] && d[id]>0) ? Object.fromEntries(Object.entries(d).filter(([id,n])=> getCardDefs()[id] && n>0)) : null;
  const rivalName = (cfg.rivalNames && cfg.rivalNames[pick]) || (pick==='hummingbirds' ? 'Rivergate Otter Scout' : 'Sunfeather Fledgling Guard');
  const tutNode = (()=>{ for(const mp of CONQUEST_MAPS){ const n = mp.nodes.find(x=> x.kind === 'tutorial' && (x.stage === 2 ? 2 : 1) === (st >= 2 ? 2 : 1)); if(n) return n; } return null; })();
  const chosen = tutNode && tutNode.characterId && CHARACTER_DEFS[tutNode.characterId];
  const watch = false;
  const rivalCharacter = Object.assign({}, chosen || watch || CHARACTER_DEFS['castle'], {id: chosen ? tutNode.characterId : watch ? 'outskirts-watchtower' : 'tutorial-rival', name: chosen ? chosen.name : watch ? watch.name : rivalName},
    tutNode && tutNode.tutHp ? {health: tutNode.tutHp} : cfg.rivalHp ? {health: (cfg.rivalHp + (st >= 2 ? 2 : 0))} : {}); rivalCharacter.health = brambleHp(rivalCharacter.health || 30);
  myCharacter.health = earlyBrambleHp(myCharacter.health, rivalCharacter.health);
  const players = {
    1: engine.newPlayer(1, deckCounts, myCharacter),
    2: engine.newPlayer(2, rivalCounts, rivalCharacter),
  };
  players[2].loopCards = [];
  const deckTotals = {1: players[1].deck.length, 2: players[2].deck.length};
  const stats = {};
  const hand = Math.max(1, Math.min(5, cfg.handSize||3));
  tutorialDealHighlight(players[1].deck, tutorialHighlightId(st, pick), hand);
  engine.draw(players[1], hand, 'A', stats, []);
  engine.draw(players[2], hand, 'B', stats, []);
  if(!(opts && opts.adminTest)){ const tp = loadTutorialProgress(); noteTutorialProgress({level:2, faction:pick, attempts:(tp.attempts||0) + 1, startedAt: tp.startedAt || Date.now()}); }
  storyBeforeFight();
  matchState = {engine, players, sideOf, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false,
    mode:'tutorial', active:1, turnDone:{1:false,2:false}, awaitingPass:false, deckTotals, speedMult:1,
    leaderDefId: null, pendingLeaderId: st >= 2 ? (matchLeaderId() || 'wandering-traveller') : null, leaderUid:null, tutorialFaction:pick, tutorialStage:st, adminTest: !!(opts && opts.adminTest),
    tutorialReplay: !!(opts && opts.replay), tutorialFirstPart2: st >= 2 && !loadTutorial2Done(), tutorialHighlight: tutorialHighlightId(st, pick)};
  lastBoardSig = {1:null, 2:null};
  knownBoardUids = new Set();
  switchTab('play');
  if(matchState.pendingLeaderId){ const m = matchState; setTimeout(()=> tutorialLeaderJoin(m), 1100); }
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
function fightPayTake(id){ const v = fightPayRead(); if(!v[id]) return false; delete v[id]; fightPayPut(v); return !fightPayRead()[id]; }
async function fightPayResume(){
  const uid = cloudUserId;
  for(const [id, e] of Object.entries(fightPayRead())){ if(!e || e.uid !== uid || fightPayOwn.has(id)) continue;
    let res = null; try{ const h = await sbClient.rpc('submit_fight', {p_session: id, p_transcript: {v: 1, actions: [], late: 1}, p_result: e.r || {v: 1, winner: 1}}); if(h.error && !h.error.code) return;
      const { data, error } = await walletBooked(()=> sbClient.rpc('claim_fight_reward', {p_session: id}), fightPaid); if(error && !error.code) return; res = data; }catch(e2){ return; }
    if(uid !== cloudUserId || !fightPayTake(id)) continue;
    if(!res || !res.decided) Object.entries(e.pay || {}).forEach(([k, n])=> grantCurrency(k, Number(n) || 0));
  }
}
function dungeonChipHTML(m){ const d = m && m.dungeon; if(!d) return ''; return `🗝️ ${_t('Bramble')} ${d.wave + 1}/${d.waves.length}${d.wave < d.waves.length - 1 ? ` · ${Math.max(0, d.cfg.roundLimit - (m.round - d.startRound))} ${_t('rounds left')}` : ''}`; }
function syncDungeonChip(){
  const m = typeof matchState !== 'undefined' ? matchState : null; let chip = document.getElementById('dungeonChip');
  if(!m || m.over || !m.dungeon){ if(chip) chip.remove(); return; }
  if(!chip){ chip = document.createElement('div'); chip.id = 'dungeonChip'; chip.className = 'dungeon-chip'; chip.setAttribute('role', 'status'); document.body.appendChild(chip); }
  chip.textContent = dungeonChipHTML(m);
}
function expeditionLoad(){ let raw = null; try{ raw = localStorage.getItem(BramblewoodRogue.KEY); }catch(e){} return BramblewoodRogue.parseSave(raw); }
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
function bossEntrance(node, lair){
  if(!node || !fxAtLeast('low')) return;
  try{ SoundKit.bossRumble && SoundKit.bossRumble(); }catch(e){}
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bf = document.getElementById('battlefieldEl');
  const card = document.createElement('div'); card.className = 'boss-title' + (lair ? ' is-lair' : ' cd1-bt'); card.setAttribute('role', 'status');
  if(!lair) card.style.cssText = cd1BossTheme(node);
  const fxName = k=> typeof textFxHTML === 'function' ? textFxHTML(node.name, k) : escapeHtml(node.name);
  card.innerHTML = lair ? `<span class="bt-kicker">${escapeHtml(TX('ui.fl1-title'))}</span><span class="bt-name">${escapeHtml(node.icon||'')} ${fxName('flicker')}</span><span class="bt-sub">${escapeHtml(TX('ui.fl1-sub'))}</span>`
    : `<span class="bt-kicker">${escapeHtml((KIND_LABEL[node.kind]||'Boss').replace(/^\S+\s/, ''))}</span><span class="bt-name">${escapeHtml(node.icon||'')} ${fxName('jiggle')}</span>`;
  (bf || document.body).appendChild(card); cd1BossLife(card, lair ? 3500 : CD1_BOSS_MS);
  try{ fxHook('bossEntrance', node, lair); }catch(e){}
  try{ fxHook('bossArrive', node, lair); }catch(e){}
  if(reduce || !hasGsap() || !fxAtLeast('med')) return;
  if(bf){ gsap.fromTo(bf, {x:0, y:0}, {keyframes:[{x:-9, y:4}, {x:8, y:-3}, {x:-5, y:2}, {x:3, y:-1}, {x:0, y:0}], duration:.6, delay:.16, ease:'none', clearProps:'x,y'}); }
  const castle = hqTileEl('B'); if(castle){
    const r = castle.getBoundingClientRect();
    for(let i = 0; i < 9; i++){
      const d = document.createElement('span'); d.className = 'castle-dust'; d.setAttribute('aria-hidden','true');
      const a = (i / 9) * Math.PI * 2;
      d.style.position = 'fixed'; d.style.left = (r.left + r.width/2 + Math.cos(a)*r.width*0.55) + 'px'; d.style.top = (r.top + r.height*0.75 + Math.sin(a)*r.height*0.18) + 'px';
      d.style.animationDelay = (i*30) + 'ms'; document.body.appendChild(d); setTimeout(()=> d.remove(), 1400);
    }
  }
  try{ if(battleWeather && battleWeather.wave){ const b = bf.getBoundingClientRect(), c = castle && castle.getBoundingClientRect(); if(c) battleWeather.wave((c.left + c.width/2 - b.left)/b.width, Math.max(0.05, (c.bottom - b.top)/b.height), [1, 0.7, 0.45], 1, 900); } }catch(e){}
}
function ui32FxMap(fx){ const m = {}; if(typeof eng35Expand === 'function') fx = eng35Expand(fx); Object.keys(fx || {}).forEach(k=>{ if(k === 'triggers' || k === 'hatchling') return;   const v = fx[k]; if(v === false || v == null || v === 0) return; m[k] = v === true ? 1 : (Number(v) || 1); }); return m; }
function ui24McRecs(mapId, defs){
  const m = mpMapById(mapId); if(!m) return [];
  const out = [];
  SKILL_RECS.forEach(r=>{ if(r.mapName !== m.name || !r.fx) return; const d = defs[r.card];
    const have = new Set(d ? ui18CardSkillKeys(d).map(x=> x.key) : []);
    Object.keys(r.fx).forEach(k=>{ const p = skillDefOf(k); if(!p || have.has(k)) return; out.push({key: k, p, card: d ? (d.name || r.cardName) : r.cardName, why: r.why, fx: r.fx}); }); });
  return out;
}
function ui30SuggTilesHTML(sugg, shown, early, arr){
  if(!sugg || !sugg.size) return ''; let h = '';
  sugg.forEach((why, key)=>{ if(shown.has(key)) return; const p = skillDefOf(key); if(!p) return; let text = ''; try{ text = ui19McSkillText({key, fx: {[key]: true}}); }catch(e){}
    const ctx = TX('ui.ui30-sugg-missing') + (why ? ' (' + why + ')' : '');
    h += `<li class="ui19-sk ui30-sugg-tile${early && !early.has(key) ? ' is-sug-new' : ''}" data-ui19-skill="${escapeAttr(key)}" data-ui30-sugg="1" ${typeof eng35TileAttrs === 'function' ? eng35TileAttrs(key, p.label, text, ctx) : `title="${escapeAttr(p.label + (text ? ': ' + text : '') + (why ? ' (' + why + ')' : ''))}"`}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml((typeof SKILL_ICON !== 'undefined' && SKILL_ICON[key]) || '•')}</span><span class="ui19-sk-main"><b>${escapeHtml(p.label)}</b>${ui30SuggPillHTML(key, sugg, early)}</span></li>`;
    if(arr) arr.push({key, html: h.slice(h.lastIndexOf('<li'))}); });
  return h;
}
function mapskAff(top){
  const score = new Map(), rules = new Set(), fm = typeof MAP_FIELDS_BASE !== 'undefined' && MAP_FIELDS_BASE.maps && MAP_FIELDS_BASE.maps[top];
  if(fm) Object.values(fm.fights || {}).forEach(f=> Object.keys(f.rules || {}).forEach(k=>{ if(f.rules[k]) rules.add(k); }));
  [MAPSK_AFF.biome[MAP_BIOME_OF[top]] || []].concat([...rules].map(r=> MAPSK_AFF.field[r] || [])).forEach(l=> l.forEach((k, i)=> score.set(k, (score.get(k) || 0) + 20 - i)));
  return score;
}
function rw3Commit(){ rw3State.localAt = Date.now(); try{ localStorage.setItem(RW3_KEY, JSON.stringify(rw3State)); }catch(e){} rw3Publish(); rw3Refresh(); }
function ui37Ent(top){ const e = ui37Picks[top] || {}; return {yes: ui37Arr(e.yes), no: ui37Arr(e.no), t: (e.t && typeof e.t === 'object') ? e.t : {}, after: typeof e.after === 'string' ? e.after : ''  , localAt: e.localAt || 0}; }
function ui37MapsData(){
  return mainConquestMaps().filter(m=> !m.reserved).map(m=>{ const e = ui37Ent(m.id); let list = []; try{ list = mpEntry(m.id).cards; }catch(x){} return {id: m.id, n: mapNumberOf(m.id), name: m.name, icon: m.icon || '', list, yes: ui47YesList(m.id)  , no: e.no}; }).filter(x=> x.n != null);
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
function flairLairMatch(m){ try{ const cn = m && m.mode === 'conquest' && m.conquestNode; if(!cn) return false; const map = CONQUEST_MAPS.find(x=> x.id === cn.mapId); return flairLairNode(map, map && map.nodes.find(n=> n.key === cn.nodeId)); }catch(e){ return false; } }
function flairLairEntranceHTML(){ return '<span class="fl1-entry-ring" aria-hidden="true"></span><span class="fl1-entry-crown" aria-hidden="true">👑</span>'; }
function flairLairBannerHTML(){ return `<div class="fl1-banner" aria-hidden="true"><span class="fl1-kicker">${escapeHtml(TX('ui.fl1-kicker'))}</span><b class="fl1-title">${escapeHtml(TX('ui.fl1-title'))}</b><span class="fl1-sub">${escapeHtml(TX('ui.fl1-sub'))}</span></div>`; }
function vis3NodeFrameHTML(node){
  const b = baseKind(node && node.kind || '');
  if(b === 'boss') return '<span class="vis3-skull-frame" aria-hidden="true"></span>';
  if(b === 'elite' && node.kind !== 'dungeon') return '<span class="vis3-elite-frame" aria-hidden="true"></span>';
  return '';
}
function ccLevel1(d){ if(cardBaseLevel(d) >= 1) return d; const s = statsAtLevel(d, 1); return Object.assign({}, d, {attack: s.attack, health: s.health}); }
function sbAttackMult(){ return ensureGroup("admin").then(()=> sbAttackMult.apply(this, arguments)); }
function renderStatBudget(){ return ensureGroup("admin").then(()=> renderStatBudget.apply(this, arguments)); }
function decoDefaults(){ return {card:'', finish:'ice', frame:'default', rarity:'', biome:'auto', palette:'default', op:0.45, hue:0, sat:1, lines:0.9, angle:115, glare:1}; }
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
function scrollKeyOf(el, root){ if(el.id) return '#' + el.id; const cls = (el.className && typeof el.className === 'string') ? el.className.trim().split(/\s+/)[0] : el.tagName; const all = [...root.querySelectorAll(el.id ? '#' + el.id : '.' + cls)]; return '.' + cls + ':' + all.indexOf(el); }
function closeEffectsLibrary(){
  if(!fxLib) return;
  if(fxLib.busy){ fxLib.pending = closeEffectsLibrary; fxLib.token++; return; }
  fxlSweep(); fxLib.token++;
  matchDefsOverlay = {}; invalidateCardDefs(true);
  if(matchState && matchState.fxLib){ matchState = null; }
  try{ if(battleWeather){ battleWeather.destroy(); battleWeather = null; } }catch(e){}
  const root = document.getElementById('view-play'); if(root) root.classList.remove('fxlib-mode');
  fxLib = null;
  switchTab('admin');
}
function packsetRecompute(){
  const st = packsetState, defs = getCardDefs(); st.tiers = {};
  if(!(st.cuts && Object.keys(st.cuts).length) && !(st.yes || []).length) return;
  Object.keys(PACKSET_PANELS).forEach(pk=>{ const m = packsetModel(pk), starts = packsetStarts(pk, m.seq), P = PACKSET_PANELS[pk];
    m.seq.forEach((x, i)=>{ let j = 0; while(j + 1 < starts.length && i >= starts[j + 1]) j++; const d = defs[x.id]; if(d && (basicPackTier0(d) || (st.yes || []).includes(x.id))) st.tiers[x.id] = P.tiers[j]; }); });
}
function ui17CountingFetch(input, init){
  if(typeof cloudTestOffline === 'function' && cloudTestOffline()) return Promise.reject(new TypeError('Failed to fetch (automated browser: the live project is not called)'));
  const n = ui17Net(); n.req++;
  const path = (()=>{ try{ return new URL(typeof input === 'string' ? input : input.url).pathname; }catch(e){ return ''; } })();
  let size = 0; if(init && typeof init.body === 'string' && !path.startsWith('/auth/')){ size = new Blob([init.body]).size; if(size + (n.keep || 0) > 60000) size = 0; else { n.keep = (n.keep || 0) + size; init = Object.assign({}, init, {keepalive: true}); } }
  return fetch(input, init).finally(()=>{ n.keep = (n.keep || 0) - size; }).then(r=>{ if(r && r.status >= 400){ n.err++; n.last = {status: r.status, path, at: Date.now()}; } return r; },
    e=>{ n.err++; n.last = {status: 0, path, at: Date.now()}; throw e; });
}
function ui17OverviewSince(now){
  const d = new Date(now); d.setHours(0, 0, 0, 0);
  return {online: new Date(now - UI17_ONLINE_MIN * 60000).toISOString(), hour: new Date(now - 3600e3).toISOString(),
    day: new Date(now - 86400e3).toISOString(), week: new Date(now - 7 * 86400e3).toISOString(), today: d.toISOString()};
}
function renderOnlineRaidFeed(){
  const el = document.getElementById('onlineRaidFeed');
  if(!el) return;
  const rows = cloudRecentRaidAttempts;
  el.innerHTML = (rows===null) ? `<div class="empty-hint">Loading recent attempts…</div>`
    : (rows.length ? rows.map(raidAttemptRowHTML).join('') : `<div class="empty-hint">No attempts logged yet — be the first!</div>`);
  if(rows && rows.length) try{ fxHook('raidFeed', el); }catch(e){}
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
function deckSizeOkOrWarn(){
  if(typeof restoreMainDeck==='function' && currentTab!=='deck') restoreMainDeck();
  if(deckTotal(myDeckCounts)===DECK_SIZE){ const cp = deckCopyProblem(myDeckCounts); if(cp){ showToast(deckCopyProblemText(cp), 'warn'); try{ SoundKit.deny && SoundKit.deny(); }catch(e){} return false; }
    return deckRankOkOrWarn(myDeckCounts, deckLeaderIds()); }
  showToast(TX('toast.your-main-deck-has-cards-it-3', {v1: deckTotal(myDeckCounts), DECK_SIZE}), 'warn');
  return false;
}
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
function noteCastleGone(side){ try{ const m = matchState; if(!m) return; (m._castleGone = m._castleGone || {})[side] = true; const t = hqTileEl(side); if(t) t.classList.add('castle-fallen'); }catch(e){} }
function highlightSlotTarget(rowEl, el){
  rowEl.querySelectorAll('.slot-target.slot-hover').forEach(x=>{ if(x!==el) x.classList.remove('slot-hover'); });
  if(el) el.classList.add('slot-hover');
}
function dragToRow(row, type, e){ const ev = new Event(type, {bubbles: true, cancelable: true}); ev.dataTransfer = e.dataTransfer; ev.clientX = e.clientX; ev.clientY = e.clientY; ev.relatedTarget = e.relatedTarget; if(!row.dispatchEvent(ev)) e.preventDefault(); }
function speedFallback(keep, steps){ return steps.includes(keep) ? keep : Math.max(1, ...steps.filter(x=> x <= keep)); }
function syncFightBackdrop(m){
  const bf = document.getElementById('battlefieldEl'); if(!bf || !m || matchState !== m) return;
  const cs = getComputedStyle(bf), art = (/url\("?([^")]+)"?\)/.exec(cs.backgroundImage) || [])[1] || '', key = bf.className.replace(/\s+/g, ' ') + '|' + art;
  const apply = pal=>{ if(!pal) return; document.body.style.setProperty('--fight-a', _rgbCss(pal[0])); document.body.style.setProperty('--fight-b', _rgbCss(pal[1])); document.body.classList.add('fight-bg'); };
  const bgId = ((/\bbf19-([a-z0-9]+)/.exec(bf.className) || [])[1] || ''), bgUrl = TENT_BG.has(bgId) ? artUrl('tentative/bg-' + bgId) : '';
  if(bgUrl){ document.body.style.setProperty('--fight-art', `url(${bgUrl})`); document.body.classList.add('fight-art');
    const hit = _fightPal.get('bg|' + bgId); if(hit) apply(hit); else fightPaletteFromArt(bgUrl).then(p=>{ if(p){ _fightPal.set('bg|' + bgId, p); if(matchState === m) apply(p); } }); return; }
  document.body.classList.remove('fight-art'); document.body.style.removeProperty('--fight-art');
  if(_fightPal.has(key)){ apply(_fightPal.get(key)); return; }
  const cssPal = fightPaletteFromCss(bf); _fightPal.set(key, cssPal); apply(cssPal);
  if(art) fightPaletteFromArt(art).then(p=>{ if(p){ _fightPal.set(key, p); if(matchState === m) apply(p); } });
}
function rzRemember(s){ const k = s.max > s.lo ? (s.z - s.lo) / (s.max - s.lo) : 1; try{ if(k >= 0.97) localStorage.removeItem(RZ_SAVE_KEY); else localStorage.setItem(RZ_SAVE_KEY, String(Math.max(0, Math.round(k * 100) / 100))); }catch(e){} }
function rzOutView(g){ return g.lo === 1 ? {z: 1, tx: 0, ty: 0} : rzFocus(g, g.lo); }
function fb2PermafrostChip(c){ const t = TX('ui.fb2-permafrost-tip', {n: c.permafrost}); return `<span class="abadge permafrost" title="${escapeAttr(t)}" aria-label="${escapeAttr(t)}">🧊${c.permafrost}</span>`; }
function ui11ShieldChip(tile){ return tile ? tile.querySelector('.badges .ab-unit-shield.is-live:not(.vis4-shield-out)') : null; }
function ui4PatchCastleShieldFx(){ try{ if(!(window.FX && FX.C) || FX.C.__ui4Shield) return; FX.C.__ui4Shield = true;
  FX.C.castleShield = function(el, opts){ return ui4CastleShieldHit(el, opts); };
  FX.C.castleShield_B = function(el, opts){ return ui4CastleShieldHit(el, Object.assign({}, opts, {broken:true})); }; }catch(e){} }
function ui30BleedChip(c){ const t = escapeAttr(TX('ui.ui30-bleed-tip', {n: c.bleed})); return `<span class="abadge bleed${ui30TickCls(c.uid, 'bleed')}" title="${t}" aria-label="${t}">🩸${c.bleed}</span>`; }
function ui30StackGo(uid, kind, left){
  if(!(left > 0) && ui30TickOn()){ try{ if(kind === 'bleed') bleedFadeDropVfx(uid); else { const el = boardCardEl(uid); if(el && window.FX && FX.D && FX.D.poisonDrop) FX.D.poisonDrop(el, {pip: true}); } }catch(e){} }
  try{ updateCardStatusDisplay(uid); }catch(e){}
  if(left > 0) ui30StackTick(uid, kind); }
function markLitFoes(bf){
  bf.querySelectorAll('.board-card.is-lit-by-foe').forEach(c=>{ c.classList.remove('is-lit-by-foe'); const sp = c.querySelector(':scope > .unit-light.ul-foelit'); if(sp) sp.remove(); });
  const rows = [bf.querySelector('#rowMine'), bf.querySelector('#rowEnemy')]; if(!rows[0] || !rows[1]) return;
  rows.forEach((row, i)=>{ const other = rows[1 - i];
    row.querySelectorAll('.board-card .unit-light.ul-aura').forEach(sp=>{ const card = sp.closest('.board-card'); if(!card || !row.contains(card)) return;
      const r = card.getBoundingClientRect(); if(!r.width) return; const cx = r.left + r.width/2; let best = null, bd = 1e9;
      other.querySelectorAll('.board-card').forEach(o=>{ const q = o.getBoundingClientRect(); if(!q.width) return; const d = Math.abs(q.left + q.width/2 - cx); if(d < bd){ bd = d; best = o; } });
      if(!best || bd > r.width*0.5) return; best.classList.add('is-lit-by-foe');
      if(!best.querySelector(':scope > .unit-light')){ const l = document.createElement('span'); l.className = 'unit-light ul-foelit ' + (i === 0 ? 'from-below' : 'from-above'); l.setAttribute('aria-hidden', 'true'); best.insertBefore(l, best.firstChild); } }); });
}
function evoLegalBaseUids(m, defId){ try{ const pl = m.players[viewerHandPid(m)]; return (m.engine.evoBasesFor ? m.engine.evoBasesFor(pl, defId) : []).map(c=> c.uid); }catch(e){ return []; } }
function boardIsLeader(c){ return !!c && !!(c.isLeader || c.gladiatorLeader || (matchState && matchState.leaderUid != null && String(c.uid) === String(matchState.leaderUid))); }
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
function dangerFrom(){ return 'uncommon'; }
function dangerQuota(step){ return step + 2; }
function fix9WetShown(){ try{ return document.documentElement.classList.contains('fix9-show-wet'); }catch(e){ return false; } }
function clearArrivalHold(m){ if(m){ m._arrivalHold = null; m._arrivalCollapse = null; m._arrivalShown = null  ; } }
function arrivalHoldRows(m, pl, slotView){
  const shown = m && m._arrivalShown;
  if(shown && shown.size && pl && pl.row){ const sw = arr=> (arr||[]).map(x=> (x && x.uid != null && shown.get(String(x.uid))) || x);
    pl = Object.assign({}, pl, {row: {left: sw(pl.row.left), center: sw(pl.row.center), right: sw(pl.row.right)}}); }
  const hold = m && m._arrivalHold, col = m && m._arrivalCollapse;
  if(!(hold && hold.size) || !pl || !pl.row) return pl.row;
  const mine = [...hold.values()].filter(h=> h.pid === pl.id); if(!mine.length) return pl.row;
  const rows = {left: (pl.row.left||[]).slice(), center: (pl.row.center||[]).slice(), right: (pl.row.right||[]).slice()};
  if(slotView){ mine.forEach(h=> rows.right.push(h.card)); return rows; }
  if(col) col.forEach((c, u)=>{ if(c.pid !== pl.id) return; const i = rows.center.findIndex(x=> String(x.uid) === u); if(i >= 0 && rows[c.fromSide]){ const [x] = rows.center.splice(i, 1); rows[c.fromSide].unshift(x); } });
  mine.forEach(h=>{ const ln = rows[h.lane] ? h.lane : 'center'; rows[ln].splice(Math.min(h.idx, rows[ln].length), 0, h.card); });
  return rows;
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
async function eng23AfterAct(m, pid){
  const me = m.players[pid], foe = m.players[pid === 1 ? 2 : 1];
  if((foe && foe.hq.hp <= 0) || (me.hand.length === 0 && !leaderSummonableNow(m, me))){ await afterPlayerAction(pid); return; }
  fightSafe(renderHand, 'renderHand'); fightSafe(renderBoard, 'renderBoard'); fightSafe(updateControlsDisabled); fightSafe(renderHUD, 'renderHUD');
  try{ updateHqHpDisplay(); }catch(e){}
  if(m.mode !== 'sandbox') maybeAutoSkip();
}
async function autoplayStep(){
  const m = matchState; if(!m || !m.autoplay || m.over || m.resolving || m._autoBusy || m.awaitingPass || m._alliesOpening) return;
  if(m.mode === 'rogue' && !m._auto3){ m._auto3 = true; m.speedMult = Math.max(3, m.speedMult || 1); }
  if(m.coop) return gdAutoStep(m);
  if(document.querySelector('.coach-tip.is-blocking, #npcPromptOverlay:not([hidden]), .dialogue-overlay:not([hidden])')) return;
  m._autoBusy = true;
  try{ const me = m.players[1]; me.loopCards = [];
    if(!me.playedThisTurn){ const ev = [], handBefore = (me.hand || []).map(h=> ({uid:h.uid, defId:h.defId})); const lead = autoplayLeaderOn(m, me);
      try{ m.engine.aiTakeTurn(m.players, m.sideOf, 1, m.stats, ev); } finally { autoplayLeaderOff(m, me, lead, ev); }
      try{ carryLooksAfterPlays(m, 1, handBefore, ev); }catch(e){}
      fightSafe(()=> ui16AutoHandFx(m, handBefore, ev), 'ui16AutoHandFx');
      ev.forEach(e=>{ try{ pushLog(e); renderVfxForEvent(e); }catch(_){} }); renderBoard(); renderHand(); renderHUD(); await sleep(Math.round(500 / Math.max(1, m.speedMult||1))); }
    if(matchState === m && m.autoplay && !m.over && !m.resolving) await afterPlayerAction(1, {pass: true});
  }catch(e){} finally{ m._autoBusy = false; }
}
function fightWatchdog(){
  const m = matchState; if(!m || m.over || m.fxLib || m.testKit || m.mode==='pc' || m.mode==='liveRanked') return;
  if(fightLockNet(m)) return;
  if(!m._needsCommit || m.resolving || m._committing || m._coachWait || m.awaitingPass){ m._stuckSince = 0; return; }
  const now = performance.now();
  if(!m._stuckSince){ m._stuckSince = now; return; }
  if(now - m._stuckSince < 2500) return;
  m._stuckSince = 0;
  try{ console.warn('[fight] a played turn never reached its round; starting the round'); }catch(e){}
  afterPlayerAction(activePlayerId(m));
}
function dbgSideCards(p){ if(p && p.deckCounts) return Object.assign({}, p.deckCounts); const out = {}, seen = new Set(); try{ JSON.stringify(p, (k, v)=>{ if(v && typeof v === 'object' && v.defId && v.uid != null && !seen.has(v.uid)){ seen.add(v.uid); out[v.defId] = (out[v.defId] || 0) + 1; } return v; }); }catch(e){} return out; }
function pfxCastleCracks(tile, hp, maxHp, grow){
  try{ const F = window.ProcFX; if(!F || !tile || !(maxHp > 0)) return false;
    const m = matchState, side = tile.closest('[data-hq]') ? tile.closest('[data-hq]').dataset.hq : (tile.closest('#hqA, .hq-a') ? 'A' : 'B');
    if(!tile.dataset.pfxSeed) tile.dataset.pfxSeed = 'castle:' + side + ':' + ((m && m.startedAt) || 0);
    F.castleDamage(tile, Math.max(0, hp)/maxHp, {grow: !!grow && !reducedMotion()}); tile.classList.add('has-pfx-cracks'); return true;
  }catch(e){ return false; }
}
function ui31WasFrozen(ev, rc, el){ if(ev._ui31Was == null) ev._ui31Was = rc ? (rc.frozen|0) > 0 : !!(el && el.classList.contains('is-frozen')); return ev._ui31Was; }
function eng16DauntPips(c, badges){
  const dn = (c.daunts||[]).reduce((t, x)=> t + (x.n||0), 0); if(dn > 0) badges.push(`<span class="abadge daunt" title="Daunted: −${dn} Attack until the end of next round">😨${dn}</span>`);
  if(c.dauntN > 0) badges.push(`<span class="abadge daunt en8-daunt" title="${escapeAttr(TX('ui.en8-daunt-badge', {n: c.dauntN}))}">😨${c.dauntN}</span>`);
}
function updateCardStatusDisplay(uid){
  const c = currentCardByUid(uid); if(!c) return;
  const el = boardCardEl(uid); if(!el) return;
  if(el.classList.contains('is-fogged')){ fogScrubCard(el); return; }
  const tile = el.querySelector('.card-tile'); if(!tile) return;
  el.classList.toggle('is-poisoned', c.poison>0); el.classList.toggle('pl1-lethal', pl1PoisonLethal(c));
  el.classList.toggle('is-bled', c.bleed>0);
  el.classList.toggle('is-stunned', !!c.stunned);
  el.classList.toggle('is-chained', !!c.chained); el.classList.toggle('is-ritual', rc1InRitual(c)); rc1SyncChainPips(el, c); rt1Sync(el, c);
  el.classList.toggle('is-permafrost', c.frozen > 0 && c.permafrost > 0);
  ui31FrostSync(el, c.frozen > 0);
  el.classList.toggle('is-asleep', c.asleep>0); fx9ZzzSync(tile, c.asleep>0);
  el.classList.toggle('is-paralyzed', c.paralyzed>0);
  el.classList.toggle('is-blind', c.blind>0); el.classList.toggle('is-tipsy', c.tipsy>0); el.classList.toggle('is-confused', c.confused>0);
  el.classList.toggle('is-shocked', c.shocked>0);
  paintArmorRow(tile, armorRowOf(getCardDefs()[c.defId] || {}, liveArmorOf(c)));
  updateCardHpDisplay(uid);
  el.classList.toggle('is-held', ui7IsHeld(c));
  vis3ShieldRefresh(el, c);
  el.classList.toggle('is-corroded', c.corrode>0);
  el.classList.toggle('is-staggered', c.staggered>0);
  el.classList.toggle('is-bound', c.bound>0); el.classList.toggle('is-invisible', c.invisible>0); el.classList.toggle('is-invincible', c.invincible>0); el.classList.toggle('is-toxic', c.toxin>0);
  el.classList.toggle('is-gpoisoned', c.gpoison>0);
  eng32DiveToggle(el, c.diveAloft != null, c.diveMode, c.uid);
  el.classList.toggle('is-playing-dead', c.playingDead != null && c.playingDead !== false);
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
  if(c.irradiation>0) badges.push(`<span class="abadge irradiation" title="Irradiated: ${c.irradiation} token${c.irradiation===1?'':'s'}">☢️${c.irradiation}</span>`);
  if(c.thornsBonus > 0) badges.push(`<span class="abadge durian-thorns" title="Durian: Thorns +${c.thornsBonus} from the durians it ate">🌵+${c.thornsBonus}</span>`);
  let badgesEl = tile.querySelector('.badges-bottom');
  if(badges.length){
    const wrap = document.createElement('div'); wrap.innerHTML = statusChipsHTML(badges); const fresh = wrap.firstElementChild;
    if(badgesEl){ badgesEl.className = fresh.className; badgesEl.innerHTML = fresh.innerHTML; } else tile.appendChild(fresh);
  } else if(badgesEl){
    badgesEl.remove();
  }
  let stunEl = tile.querySelector('.stun-overlay');
  if(c.stunned){
    if(!stunEl){ stunEl = document.createElement('div'); stunEl.className = 'status-overlay stun-overlay stun-halo'; stunEl.innerHTML = STUN_HALO_INNER; tile.insertBefore(stunEl, tile.firstChild); }
  } else if(stunEl){
    stunEl.remove();
  }
  syncFrostDisplay(tile, c);
  let blindEl = tile.querySelector('.blind-overlay');
  if(c.blind>0){
    if(!blindEl){ blindEl = document.createElement('div'); blindEl.className = 'status-overlay blind-overlay'; blindEl.textContent = '👁'; tile.insertBefore(blindEl, tile.firstChild); }
  } else if(blindEl){
    blindEl.remove();
  }
  let smokeEl = tile.querySelector(':scope > .smoke-overlay:not(.is-lifting)');
  if(c.smoke>0){ if(!smokeEl){ smokeEl = document.createElement('div'); smokeEl.className = 'status-overlay smoke-overlay is-new'; smokeEl.setAttribute('aria-hidden', 'true'); smokeEl.innerHTML = SMOKE_BILLOWS_HTML; tile.insertBefore(smokeEl, tile.firstChild); const se = smokeEl; setTimeout(()=> se.classList.remove('is-new'), 900); } }
  else if(smokeEl){ const se = smokeEl; se.classList.add('is-lifting'); setTimeout(()=> se.remove(), 750); }
  let shockEl = tile.querySelector('.shock-overlay');
  if(c.shocked>0){
    if(!shockEl){ shockEl = document.createElement('div'); shockEl.className = 'status-overlay shock-overlay'; shockEl.textContent = '🌩'; tile.insertBefore(shockEl, tile.firstChild); }
  } else if(shockEl){
    shockEl.remove();
  }
  let staggerEl = tile.querySelector('.stagger-overlay');
  if(c.staggered>0){
    if(!staggerEl){ staggerEl = document.createElement('div'); staggerEl.className = 'status-overlay stagger-overlay'; staggerEl.textContent = '💢'; tile.insertBefore(staggerEl, tile.firstChild); }
  } else if(staggerEl){
    staggerEl.remove();
  }
  fx9GuardSync(el, c);
  fxHook('cardStatusShown', el, c);
}
function atkElementOf(d){ if(!d) return null; if(isMagicDef(d)) return 'magic'; const t = d.dmgType === 'fire' ? 'heat' : d.dmgType; return t && ATK_ELEM_GLYPH[t] ? t : null; }
function updateCardAtkDisplay(uid){
  const el = boardCardEl(uid); const c = currentCardByUid(uid); if(!el || !c) return;
  const a = el.querySelector('.stats .atk'); if(!a) return;
  const d = getCardDefs()[c.defId] || {}; let tot = (c.atk||0) + (c.rallyBonus||0) + (c.worshipBonus||0) + (c.phaseAtk||0) + (c.sk1Atk||0) + (c.inspired||0) + ((d.effects||{}).swarm ? liveSwarmBonus(c.uid != null ? c : Object.assign({}, c, {uid})) : 0) + pl1AuraAtk(c)  ;
  const tideNow = (isTideDefApp(d) && !((d.effects||{}).tideGrant && !(d.effects||{}).supremeTide) && matchState && matchState.engine && matchState.engine.getTide && matchHasTide(matchState)) ? matchState.engine.getTide() : null;
  tot += tideNow === 'flow' ? 1 : tideNow === 'high' ? 2 : 0;
  if((d.effects||{}).rage && c.maxHp > 0 && c.hp / c.maxHp < 0.5) tot *= 2;
  pl2SetStat(a, atkLabelHTML(tot, d.attack, d), {any:true});
  a.classList.toggle('is-atk-zero', (Number(d.attack)||0) <= 0 && tot <= 0);
}
function fallDeathVfx(el, ms){
  if(!el || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return false;
  const t = el.querySelector('.card-tile') || el;
  if(el.classList.contains('is-flying')) return flyerFallVfx(el, t, ms);
  const oe0 = el.querySelector(':scope > .owner-edge'), oe = oe0 && oe0.getClientRects().length ? oe0 : null, parts = [t, oe].filter(Boolean);
  if(hasGsap()) fix3GsapPrime(parts);
  el.classList.add('falling'); el.style.setProperty('--fall-ms', ms + 'ms');
  if(hasGsap()){
    const fall = ms*1.25/1000;
    parts.forEach(x=>{ x.style.filter = 'grayscale(0) brightness(1)'; x.style.opacity = '1'; });
    const hinge = (i, target)=>{ if(target === t) return '50% 100%'; const tr = t.getBoundingClientRect(), r = target.getBoundingClientRect(), k = (target.offsetHeight && r.height) ? r.height / target.offsetHeight : 1;
      return `50% ${Math.round((tr.bottom - r.top) / (k || 1))}px`; };
    gsap.timeline()
      .fromTo([t, oe].filter(Boolean), {rotationX:0, y:0, filter:'grayscale(0) brightness(1)'},
        {rotationX:86, y:10, filter:'grayscale(.8) brightness(.75)', transformPerspective:560, transformOrigin:hinge, duration:fall, ease:'power2.in'})
      .fromTo([t, oe].filter(Boolean), {opacity:1}, {opacity:0, duration:fall, ease:'power4.in'}, 0)
      .add(()=>{ biomePuff(el); impactDust(el); try{ SoundKit.knockOut(); }catch(e){} }, fall*.94);
  }
  return true;
}
function tutBgZoom(z, animate, clear){
  const lay = document.getElementById('conquestLayout'), cv = document.getElementById('conquestCanvas'); if(!lay || !cv) return;
  if(clear){ lay.style.backgroundSize = ''; lay.style.backgroundPosition = ''; lay.style.transition = ''; return; }
  const m = /url\(["']?([^"')]+)["']?\)/.exec(getComputedStyle(lay).backgroundImage || ''); if(!m) return;
  const img = new Image(); img.onload = ()=>{ if(!lay.isConnected || !cv.isConnected) return;
    const L = lay.getBoundingClientRect(), C = cv.getBoundingClientRect(), W = L.width, H = L.height, sc = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    const iw = img.naturalWidth * sc, ih = img.naturalHeight * sc, ox = (W - iw)/2, oy = (H - ih)/2;
    const tx = parseFloat(cv.style.getPropertyValue('--tut-x')) || 50, ty = parseFloat(cv.style.getPropertyValue('--tut-y')) || 50;
    const px = C.left - L.left + C.width * tx/100, py = C.top - L.top + C.height * ty/100;
    const nx = px - (px - ox) * z, ny = py - (py - oy) * z;
    lay.style.transition = animate && !reducedMotion() ? 'background-size 1.8s cubic-bezier(.45,0,.2,1), background-position 1.8s cubic-bezier(.45,0,.2,1)' : 'none';
    lay.style.backgroundSize = `auto, auto, ${iw*z}px ${ih*z}px, auto`; lay.style.backgroundPosition = `center, center, ${nx}px ${ny}px, center`;
    if(animate && z === 1) setTimeout(()=>{ if(lay.isConnected) tutBgZoom(1, false, true); }, 2000);
  };
  img.src = m[1];
}
function bfPillsHTML(m){
  if(!m || !m.engine) return '';
  const rs = '';
  let inner = ''; try{ inner = phasePillHTML(m) + mistPillHTML(m) + fogPillHTML(m)   + windPillHTML(m) + tidePillHTML(m) + rs + suddenDeathPillHTML(m); }catch(e){}
  return `<div class="bf-pills" id="bfPills">${inner}</div>`;
}
function suddenDeathPillHTML(m){
  if(!m || m.over || !suddenDeathSky(m)) return '';
  const st = m.round >= SUDDEN_DEATH_CASTLE_ROUND && !(m.mode==='raidOnline' || m.mode==='raidOffline') ? 2 : 1;
  const lines = [_t('Any hit on a unit kills it, even one Armor would stop.')].concat(st >= 2 ? [_t('Any damage to a bramble destroys it.')] : [`From round ${SUDDEN_DEATH_CASTLE_ROUND}, any damage to a bramble destroys it.`]);
  const name = st >= 2 ? _t('Sudden death II') : _t('Sudden death');
  return bfPillHTML('sd-pill sd-' + st, st >= 2 ? '☠️☠️' : '☠️', name, '', pillTipHTML(name, lines), name, 'bf:sd' + st);
}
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
function fieldCondHoverHTML(key){
  const m = matchState; if(!m) return '';
  const fr = matchFieldRules(m) || {}, rows = matchFieldCondRows(m, fr).filter(r=> !key || r.key === key);
  if(!rows.length) return '';
  const head = rows.length === 1 ? `${rows[0].icon} ${rows[0].name}` : 'Environment';
  const r0 = rows[0], card1 = rows.length === 1 ? `<div class="env-hover-card">${matchFieldTileHTML({id:'__fieldcond', name: r0.name.replace(/ · .*$/, ''), icon: r0.icon, art: fieldArtOf(fieldArtKeyOfRow(r0, fr)), rarity:'common', field:{label:'🌿 <span class="fl-w">Environment</span>', title: ''}}, `field-cond env-card biome-${fieldEnvBiome(r0.key)}`, 'aria-hidden="true"', `<div class="env-ribbon" aria-hidden="true">Environment</div>`)}</div>` : '';
  return `<div class="field-hover env-hover">${card1}<div class="fh-head"><span class="fh-ico" aria-hidden="true">🌿</span><b>${escapeHtml(head.trim())}</b></div><ul class="fcr-list">${fieldRowsListHTML(rows)}</ul></div>`;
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
function pitchLessonMine(m){ return m.players[viewerHandPid(m)]; }
function peekGateTip(m){
  if(coachSeen.has(PEEK_GATE.id) || m.mode==='tutorial' || m.adminTest) return null;
  return firstUncommonEnemy(m) ? PEEK_GATE : null;
}
function ui16NameHTML(av, name){
  av = av || {}; const p = ui16LookOf('prefix', av.prefix), s = ui16LookOf('suffix', av.suffix);
  return `${p.id !== 'none' ? `<span class="ui16-pre">${escapeHtml(TX('ui.ui16-prefix-' + p.id))}</span> ` : ''}<span class="ui16-nm">${cos2NameFxHTML(av, name || '')  }</span>${s.id !== 'none' ? ` <span class="ui16-suf">${escapeHtml(TX('ui.ui16-suffix-' + s.id))}</span>` : ''}`;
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
function randomOpponentAvatar(rnd){
  const r = rnd || Math.random; const chars = AVATAR_CHARACTERS.slice(0,3);
  return {character: chars[Math.floor(r()*chars.length)].id, color: AVATAR_COLORS[Math.floor(r()*AVATAR_COLORS.length)].id, title: AVATAR_TITLES[Math.floor(r()*3)].id};
}
function lossTipHTML(m){
  const enemy = m.players[2].hq, mine = m.players[1].hq;
  const enemyLeft = enemy.maxHp ? enemy.hp / enemy.maxHp : 1;
  let tip; const canDeck = eng24DefeatAdviceOk();
  if(!canDeck) tip = TX((m.round||0) <= 6 ? 'results.fh1-early' : enemyLeft < 0.25 ? 'results.fh1-close' : 'results.fh1-far');
  else if(enemyLeft > 0.7) tip = TX('results.your-cards-barely-reached-their-castle');
  else if((m.round||0) <= 6) tip = TX('results.you-were-overrun-early-cheaper-cards');
  else if(enemyLeft < 0.25) tip = TX('results.so-close-swap-your-two-or');
  else tip = TX('results.try-building-a-new-deck-around');
  return `<div class="loss-tip"><span class="loss-tip-ico" aria-hidden="true">💡</span><div class="loss-tip-body"><div>${tip}</div>${canDeck ? ('<button type="button" class="btn small" id="wlReworkDeckBtn">' + TX('results.rework-my-deck') + '</button>') : ''}</div></div>`;
}
function isBossResults(m){ return !!(m && m.winner === 1 && !m.raidFull && m.mode !== 'pc' && m.mode !== 'tutorial' && m.conquestNode && CRIMSON_RESULT_KINDS.has(m.conquestNode.kind) && !towerResultsFloor(m)); }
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
    pl2Mat.forEach(([id, n])=>{ for(let k = 0; k < Math.max(1, n|0); k++) add(id, defs[id], `<div class="rw-card pl2-won rw-materia-card" data-tip="${escapeAttr(TX('results.materia-for-the-blacksmith-forge'))}">${cardTileHTML(defs[id], {inPlay:true, size:'full'})}</div>`); });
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
      return `<span class="rw-node kind-${n.kind}" tabindex="0" data-tip="${escapeAttr(TX('results.hp', {name: n.name, v2: KIND_LABEL[n.kind]||n.kind, hqHp: skirmishCastle(n).total, v4: e?` · ${e}⚡`:'', v5: n.flavor?'. '+n.flavor:''}))}"><span>${n.icon}</span></span>`; }).join('') : '';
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
  const cardSecs = secs.filter(isCardSec), rest = secs.filter(x=> !isCardSec(x));
  if(cardSecs.length && rest.length){
    return `<div class="rw-panel winloss-conquest-rewards has-split"><div class="rw-half rw-half-cards res3-col">${cardSecs.join('')}</div><div class="rw-half rw-half-side">${rest.join('')}</div></div>`;
  }
  return `<div class="rw-panel winloss-conquest-rewards">${secs.join('')}</div>`;
}
function uxgSeen(k, max){ try{ const o = JSON.parse(localStorage.getItem(UXG_KEY) || '{}'); return (o[k] || 0) >= (max || 1); }catch(e){ return false; } }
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
function sk3StatusBadges(c, badges){
  if(c.silenced > 0) badges.push(`<span class="abadge sk3-silenced" title="${escapeAttr(TX('ui.sk3-tip-silenced', {n: c.silenced}))}">🚫${c.silenced}</span>`);
  if(c.stymied > 0) badges.push(`<span class="abadge sk3-stymied" title="${escapeAttr(TX('ui.sk3-tip-stymied', {n: c.stymied}))}">⏸️${c.stymied}</span>`);
  if(c.exhaust > 0) badges.push(`<span class="abadge sk3-exhaust" title="${escapeAttr(TX('ui.sk3-tip-exhaust', {n: c.exhaust}))}">😫${c.exhaust}</span>`);
  if(c.petrifyLeft > 0) badges.push(`<span class="abadge sk3-petrify" title="${escapeAttr(TX('ui.sk3-tip-petrified', {n: c.petrifyLeft}))}">🪨${c.petrifyLeft}</span>`);
  if(c.grounded > 0) badges.push(`<span class="abadge sk3-grounded" title="${escapeAttr(TX('ui.sk3-tip-grounded', {n: c.grounded}))}">🧲${c.grounded}</span>`);
  if(c.stench > 0) badges.push(`<span class="abadge sk3-stench" style="color:#4d7c0f;text-decoration:underline wavy #65a30d" title="${escapeAttr(TX('ui.sk3-tip-stench', {n: Math.min(3, c.stench)}))}">🦨${c.stench}</span>`);
}
function pl2BrambleMendFx(el){
  const tile = pl2BrambleTile(el); if(!tile || reducedMotion()) return;
  pl2BrambleChips(tile, {n: 5, dir: 'in'});
  tile.classList.remove('pl2-hq-mend'); void tile.offsetWidth; tile.classList.add('pl2-hq-mend'); setTimeout(()=> tile.classList.remove('pl2-hq-mend'), 760);
}
function fx9CardHost(el, ms, cls){
  const card = el && el.closest ? (el.closest('.board-card') || el) : null; if(!card || !card.isConnected) return null;
  const h = document.createElement('div'); h.className = 'fx9-host' + (cls ? ' ' + cls : ''); h.setAttribute('aria-hidden', 'true');
  card.appendChild(h); setTimeout(()=> h.remove(), ms || 1200); return h;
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
function hitStop(ms){
  if(!hasGsap() || reducedMotion()) return;
  if(matchState && (matchState.speedMult||1) > 1) return;
  if(typeof fxStyle === 'function' && fxStyle() === 'minimal') return;
  const now = performance.now(); if(now < hitStopUntil) return;
  hitStopUntil = now + ms + 120;
  gsap.globalTimeline.timeScale(0.06); const tok = ++hitStopTok;
  setTimeout(()=>{ if(tok === hitStopTok) gsap.globalTimeline.timeScale(1); }, ms);
}
function applySkinClasses(root){
  if(!window.UnitFX) return;
  const m = matchState, uidOf = t=>{ const h = t.closest('[data-handuid]') || t; if(h.dataset && h.dataset.handuid != null) return h.dataset.handuid; const b = t.closest('.board-card[data-uid]'); return b ? b.dataset.uid : null; };
  (root || document).querySelectorAll('#handStrip .card-tile[data-defid]:not(.is-shiny)').forEach(t=>{
    if(cardLookOf(m, uidOf(t), t.dataset.defid) === 'shiny'){ t.classList.add('is-shiny'); t.style.setProperty('--shiny-hue', shinyHue(t.dataset.defid) + 'deg'); }
  });
  (root || document).querySelectorAll('#rowMine .card-tile[data-defid], #handStrip .card-tile[data-defid]').forEach(t=>{
    const look = cardLookOf(m, uidOf(t), t.dataset.defid), sk = look && look.startsWith('skin:') ? look.slice(5) : null, cls = sk && UnitFX.SKINS[sk] && UnitFX.SKINS[sk].tileClass;
    if(cls && !t.classList.contains(cls)){ t.classList.add(cls, 'has-skin'); t.dataset.skin = sk; }
  });
}
function cleaveIsSide(ev){ return !!ev && (ev.type==='sweepWhiff' || ((ev.type==='hit' || ev.type==='evaded') && !!ev.sweep)); }
function quickImpactMs(ev){
  try{ if(!ev || !['hit', 'hitHQ', 'evaded', 'blindMiss'].includes(ev.type) || ev.ranged || ev._cleave || ev.sweep || ev.fork || ev.swipe || ev.pounce || ev.source) return null;
    if(ev.type === 'blindMiss' && ev.targetKind && ev.targetKind !== 'card' && ev.targetKind !== 'hq') return null;
    if(!window.SkillFX || !SkillFX.quickStrike || reducedMotion() || !fxAtLeast('med')) return null;
    const d = getCardDefs()[ev.attDefId]; if(!d || !(d.effects||{}).quick) return null;
    return 150;
  }catch(e){ return null; } }
function showUpkeepChip(){
  hideUpkeepChip();
  const host = document.getElementById('battlefieldEl'); if(!host) return;
  const c = document.createElement('div'); c.className = 'upkeep-chip'; c.id = 'upkeepChip'; c.setAttribute('role', 'status');
  c.textContent = '⏳ Upkeep'; host.appendChild(c);
}
function eggKindLabel(d){ if(!d) return ''; if(d.hatchInto && d.hatchInto.defId){ const into = getCardDefs()[d.hatchInto.defId]; return into ? into.name : 'dragon'; } if(d.eggKind && EGG_HATCH_LABEL[d.eggKind]) return EGG_HATCH_LABEL[d.eggKind]; const h = d.hatchInto || {}; return h.any ? 'woodland' : [...(h.archetypes||[]), ...(h.species||[])].slice(0, 2).join(' or ') || 'beast'; }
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
    const el = boardCardEl(ev.targetUid); if(el){ try{ floatText(el, '💠 +' + ev.amount, 'buff'); }catch(e){} if(F && F.shieldUp) try{ F.shieldUp(el, {}); }catch(e){} }
  }
  if(ev.type==='shieldSoak'){
    vis4PatchShieldFx(); const am = animMs(), at = matchState.resolving ? am.windup + am.impactPad : 0;
    const rc = rcs[ev.uid]; if(rc) rc.shield = ev.left;
    setTimeout(()=>{ try{ updateCardStatusDisplay(ev.uid); }catch(e){}
      const el = boardCardEl(ev.uid); if(el) try{ floatText(el, ev.left ? '💠 -' + ev.soaked : '💠 Shield breaks', 'debuff'); }catch(e){}
      try{ ev.left ? SoundKit.shield() : SoundKit.iceShatter(); }catch(e){} }, at);
  }
  if(ev.type==='electricity'){
    matchState.pendingElectric = {attUid: ev.attUid, targetUid: ev.targetUid};
    if(ev.arcUid == null) sfx('shockTone');
  }
}
function vis3TrapRingHTML(){ let s = ''; for(let i = 0; i < 8; i++) s += `<i style="--a:${i * 45}deg; --d:${(i * 0.21).toFixed(2)}s"></i><b style="--a:${i * 45}deg; --d:${(i * 0.21 + 0.1).toFixed(2)}s"></b>`; return `<span class="vis3-trap-ring" aria-hidden="true">${s}</span>`; }
function eqResistText(k, v){ if(k !== 'resist' || !Array.isArray(v)) return ''; return v.map(t=> t === 'heat' || t === 'fire' ? TX('ui.fx4-fire-resistance') : TX('ui.fx4-resist-x', {x: t})).join(', '); }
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
function pl2SeatHpBars(root){ try{ (root || document).querySelectorAll('.board-card.is-flying, .board-card.is-floating').forEach(pl2SeatHpBar); }catch(e){} }
function en7Anim(t, frames, ms){ if(!t || reducedMotion() || !fxAtLeast('low')) return null; try{ return t.animate(frames, {duration: ms, easing: 'cubic-bezier(.3,.7,.4,1)'}); }catch(e){ return null; } }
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
function en2CrabClawHit(attEl, targetEl, impactMs){
  if(targetEl && !reducedMotion() && fxAtLeast('low') && window.FX && FX.H && FX.H.crabSnap) FX.H.crabSnap(targetEl, {from:attEl, impactMs, speed:(matchState && matchState.speedMult) || 1}); }
function en4HemorrhageVfx(ev){
  const rc = matchState.replayCards && matchState.replayCards[ev.targetUid]; if(rc) rc.bleed = ev.total|0;
  setTimeout(()=>{ const el = boardCardEl(ev.targetUid); if(!el) return; try{ updateCardStatusDisplay(ev.targetUid); }catch(e){}
    try{ floatText(el, TX('ui.en4-float-hemorrhage'), 'bleed'); tintPulse(el, 'en4-hemo-pulse'); SoundKit.bleedApply && SoundKit.bleedApply(); }catch(e){}
    if(hasGsap() && !reducedMotion() && fxAtLeast('low')){ const c = en2Ctr(el);
      [-1, 1].forEach(dir=>{ const d = en2Layer('🩸', 'en4-hemo-drop'); gsap.set(d, {x:c.x, y:c.y - c.h*.1, xPercent:-50, yPercent:-50, scale:.6, opacity:0});
        gsap.timeline({onComplete:()=> d.remove()}).to(d, {opacity:1, scale:1, duration:.1}).to(d, {x:c.x + dir * c.w * .32, y:c.y + c.h * .18, rotation:dir * 25, duration:.36, ease:'power2.out'}).to(d, {opacity:0, y:'+=10', duration:.24}); }); } }, en4ImpactMs());
}
function en5LogText(ev, nm){
  if(!ev) return null;
  if(ev.type === 'breachHQ'){ const mine = ev.targetSide === 'B'; return {cls:'', text:TX(mine ? 'ui.en5-log-breach-foe' : 'ui.en5-log-breach-you', {att: nm(ev.attDefId), d: ev.dmg})}; }
  if(ev.type === 'evaded' && ev.reason === 'canopyCover') return {cls:'', text:TX('ui.en5-log-canopy', {name: nm(ev.targetDefId), att: nm(ev.attDefId)})};
  if(ev.type === 'statusFx' && ev.kind === 'stateSkill') return {cls: ev.on ? 'gold' : '', text:TX(ev.on ? 'ui.en5-log-state-on' : 'ui.en5-log-state-off', {name: nm(ev.targetDefId), skill: en5StateName(ev.name)})};
  return null;
}
function vfx7Death(el){
  if(!el || !vfx7Draws()) return 0; const n = fxAtLeast('high') ? 3 : 1;
  vfx7Later(el, r=>{ const x = r.left + r.width/2, y = r.top + r.height/2, sp = vfx7Speed(), S = v=> `scale(${v}, ${(v*.32).toFixed(2)})`;
    fx1206Node('fx1206-ring', x, r.bottom - r.height*.06, [{transform:S(.4), opacity:0}, {transform:S(.9), opacity:.8, offset:.2}, {transform:S(2.6), opacity:0}], 420/sp, 0).style.setProperty('--c', '#cbb89a');
    for(let i = 0; i < n; i++){ const dx = (i - (n - 1)/2)*r.width*.22, up = r.height*(.5 + (i%3)*.15);
      fx1206Node('vfx7-mote', x + dx, y + r.height*.2, [{transform:'translateY(0) scale(.5)', opacity:0}, {transform:`translateY(${(-up*.4).toFixed(0)}px) scale(1)`, opacity:.9, offset:.3}, {transform:`translateY(${(-up).toFixed(0)}px) scale(.4)`, opacity:0}], (700 + i*80)/sp, i*40/sp, '', 'ease-out'); } });
  return n;
}
function cd1Calm(){ return !hasGsap() || reducedMotion() || fxStyle() === 'minimal' || ((matchState && matchState.speedMult) || 1) > 1; }
function vfxcN(cls, x, y, pts, ms, delay, o){
  vfxcLive.a = vfxcLive.a.filter(e=> e.isConnected); if(vfxcLive.a.length >= 28) return null;
  const n = pts.length, kf = pts.map((p, i)=>({transform:`translate(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px) rotate(${p[4] || 0}deg) scale(${p[2] == null ? 1 : p[2]})`, opacity:p[3] == null ? 1 : p[3], offset:i/(n - 1)}));
  const e = fx1206Node(cls, x, y, kf, ms, delay, o && o.text, 'ease-out'); if(o){ if(o.c) e.style.setProperty('--c', o.c); if(o.w) e.style.width = o.w + 'px'; if(o.h) e.style.height = o.h + 'px'; }
  vfxcLive.a.push(e); return e;
}
function vfxcTitle(mapNo, tries){
  if(!fxAtLeast('med') || reducedMotion() || document.hidden || !document.body.animate || (mapNo !== 22 && mapNo !== 4)) return 0;
  const n = document.querySelector('.fxg-title-stage .fxg-tc-name'); if(!n){ if((tries | 0) < 16) setTimeout(()=> vfxcTitle(mapNo, (tries | 0) + 1), 200); return 0; }
  if(n.dataset.vfxc) return 0; n.dataset.vfxc = '1';
  if(mapNo === 22){ n.animate([{textShadow:'0 0 0 rgba(235,250,255,0)'}, {textShadow:'0 -1px 0 #f4fcff, 0 1px 0 #cfeeff, 0 0 4px rgba(207,238,255,.9)', offset:.6}, {textShadow:'0 -1px 0 #f4fcff, 0 1px 0 #cfeeff, 0 0 6px rgba(207,238,255,.9)'}], {duration:1700, delay:900, fill:'both'}); return 1; }
  const txt = n.textContent; if(!txt || txt.length > 40 || n.children.length) return 0; n.textContent = '';
  [...txt].forEach((ch, i)=>{ const s = document.createElement('span'); s.textContent = ch; s.style.display = 'inline-block'; if(ch === ' ') s.style.whiteSpace = 'pre'; n.appendChild(s);
    try{ s.animate([{translate:'0 0'}, {translate:'0 -6px', offset:.35}, {translate:'0 1px', offset:.7}, {translate:'0 0'}], {duration:900, delay:1000 + i*70, easing:'ease-in-out'}); }catch(e){} });
  return 2;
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
    let leanX = 0;
    if(attEl && targetEl){
      if(ev.type==='hitHQ'){
        leanX = 0;
      } else {
        const attRect = attEl.getBoundingClientRect(), targetRect = targetEl.getBoundingClientRect();
        const dx = (targetRect.left+targetRect.width/2) - (attRect.left+attRect.width/2);
        leanX = Math.max(-16, Math.min(16, dx*0.12));
      }
    }
    const scaredOf = (()=>{ try{ const td = ev.targetDefId && getCardDefs()[ev.targetDefId]; return !!(td && td.effects && (td.effects.scare || td.effects.intimidate  )) && ev.type!=='hitHQ'; }catch(e){ return false; } })();
    if(ev._cleave === 'L') cleaveSwingStart(ev, isMine);
    else if(ev.pounce && !ev.ranged && attEl && targetEl && window.SkillFX && SkillFX.pounceOnto && hasGsap() && !reducedMotion() && fxAtLeast('low')){
      const am0 = animMs(); attackingUids.add(String(ev.attUid)); attEl.classList.add('is-attacking', 'is-pouncing');
      SkillFX.pounceOnto(attEl, targetEl, {impact: am0.windup + am0.impactPad, scale: attEl.closest('#battlefieldInner') && battlefieldScale > 0 ? bfEffScale() : 1});
      setTimeout(()=>{ attackingUids.delete(String(ev.attUid)); attEl.classList.remove('is-attacking', 'is-pouncing'); }, am0.windup + am0.impactPad + 700);
    }
    else if(!ev.ranged && !ev._cleave && quickImpactMs(ev) == null && !forkLaterLine(ev)) animateAttacker(ev.attUid, isMine, {leanX, sweep: !!ev.sweep, toCastle: ev.type==='hitHQ', scared: scaredOf, short: !!ev.ambush  });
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
          miss: ev.type === 'evaded', twin: pa.twin, plunge: pa.volley, archer: pa.archer, castle: ev.type === 'hitHQ'})){}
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
      { const heavy = ev.type==='hitHQ' || (ev.dmg||0) >= 8;
        if(ev.type==='hit') impactSquash(targetEl, ev.dmg||0);
        const cd1 = ev.type==='hit' ? cd1Slam(ev, targetEl, cd1K) : cd1Finale(ev);
        if(heavy && !cd1) hitStop(70);
        if(heavy && cd1 !== 2) try{ Ambience.duck(0.45, 350); }catch(e){} }
      if(ev.type==='hit' || ev.type==='hitHQ') maybeEmote(ev.attUid, 'attack');
      if(ev.type==='hit' && ev.targetUid!=null) EMOTE_LAST_HIT.set(String(ev.targetUid), {by:ev.attUid, round:(matchState && matchState.round) || 0});
      if(ev.type==='hit') maybeSpeak(ev.attUid, 'onAttack');
      if(ev.type==='hit') maybeSpeak(ev.targetUid, null, 'onHit');
      if(ev.type==='hit'){ try{ const tc = currentCardByUid(ev.targetUid), td = tc && getCardDefs()[tc.defId], mx = (tc && (tc.maxHp || (td && td.health))) || 0;
        if(tc && tc.hp > 0) maybeEmote(ev.targetUid, ev.armorBlocked && !(ev.dmg>0) ? 'blocked' : (ev.dmgType==='heat' && Math.random()<0.5) ? 'burning' : (tc && mx && tc.hp > 0 && tc.hp <= mx*0.25) ? 'lowHp' : (ev.crit || (ev.dmg||0) >= 8) ? 'hurtBig' : 'hurt'); }catch(e){} }
      if(ev.armorBlocked) SoundKit.clang();
      if(ev.type==='hitHQ'){
        hqHitBigVfx(targetEl, ev.dmg);
        dnFloat(hqRibbonFloatAnchor(ev.targetSide) || targetEl, ev.dmg, {type: ev.dmgType, crit: ev.crit, mods: ev.bulwark > 0 ? ['armor'] : null, blocked: ev.bulwark > 0, addCls:'hq-big', fit:false});
        try{ vfx7Hit(targetEl, ev.dmg, {crit: ev.crit, blocked: ev.bulwark > 0 && !(ev.dmg > 0), type: ev.dmgType, hq: true}); }catch(e){}
        try{ vfxcImpact(ev); }catch(e){}
        const mm = matchState;
        displayHqDamage(mm, ev.targetSide, ev.dmg);
        if(typeof maybeSpeakHQ==='function' && (ev.dmg||0) >= 8) maybeSpeakHQ(ev.targetSide, 'castleOnHit');
      }
      else {
        { const bon = ev.type === 'hit' ? fightSafe(()=> ui14HitBonus(ev), 'ui14HitBonus') : null;
          const vn = ev.type === 'hit' ? fightSafe(()=> ui32VenomOnly(ev), 'ui32VenomOnly') : 0;
          if(vn > 0){ const tel = boardCardEl(ev.targetUid); if(tel){ try{ recoilEl(tel, 0.6); floatText(tel, TX('ui.en7-float-poison', {n: vn}), 'poison'); SoundKit.poisonApply(); }catch(e){} } }
          else flashDmg(ev.targetUid, bon ? ev.dmg - bon.n : ev.dmg, ev.armorBlocked, ev.dmgType, ev.crit && !ev.ambush, ev.mods, ev.attDefId, cd1S ? (cd1K ? 'kill' : 1) : 0);
          if(vn <= 0 && ev.type === 'hit' && Array.isArray(ev.mods) && ev.mods.includes('feeble')) try{ vfx7Feeble(boardCardEl(ev.attUid)); }catch(e){}
          if(vn <= 0) try{ vfx7Hit(boardCardEl(ev.targetUid), ev.dmg, {crit: ev.crit && !ev.ambush, blocked: ev.armorBlocked, type: ev.dmgType}); }catch(e){}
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
    if(ev.kind==='thaw'){ try{ SoundKit.thawTone(); }catch(e){} if(rc){ rc.frozen = Math.max(0, ev.left|0); if(!ev.left) rc.permafrost = 0; } if(el && !ev.left) floatText(el, '❄ Thawed', 'heal'); updateCardStatusDisplay(ev.targetUid); }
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
    else if(ev.kind==='stun'){ SoundKit.stunTone(); if(el){ shakeEl(el); floatText(el, '💫 Stunned!', 'debuff'); } if(rc) rc.stunned = true; }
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
      if(ui31WasFrozen(ev, rc, el)) ui31FrostRefresh(el); else { SoundKit.freezeChime(); if(el){ shakeEl(el); floatText(el, '❄ Frozen', 'debuff'); } }
      if(rc) rc.frozen = (rc.frozen||0) + 1; }
    else if(ev.kind==='sleep'){ SoundKit.sleepTone(); if(el) floatText(el, '💤 Asleep', 'debuff'); if(rc) rc.asleep = ev.left != null ? ev.left : (rc.asleep||0) + 1; }
    else if(ev.kind==='paralyze'){ SoundKit.paralyzeBuzz(); if(el){ shakeEl(el); floatText(el, '⚡ Paralyzed', 'debuff'); } if(rc) rc.paralyzed = (rc.paralyzed||0) + 1; }
    else if(ev.kind==='stunOnHit'){ SoundKit.stunTone(); if(el){ shakeEl(el); floatText(el, '💫 Stunned!', 'debuff'); } if(rc) rc.stunned = true; }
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
    else if(el){ floatText(el, '➕'+ev.amount, 'heal'); try{ if(window.SkillFX && SkillFX.healPlus && fxAtLeast('low') && !reducedMotion()) SkillFX.healPlus(el); }catch(e){} }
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
    if(ev.broodkeeper && SoundKit.broodTend) SoundKit.broodTend(); else SoundKit.buffUp();
    statChangeVfx(ev.targetUid, ev.amount||0, ev.amount2||0);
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
    poisonBubbleBurstVfx(ev.uid);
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
    SoundKit.buffUp(); const el = boardCardEl(ev.uid);
    const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc){ rc.hp = 1; rc.poison = 0; rc.stunned = false; rc.revivedOnce = true; }
    if(el){ floatText(el, '✨ Revived!', 'gold'); el.classList.remove('has-wings', 'has-revive'); el.querySelectorAll('.angel-wings, .revive-mark').forEach(x=> x.classList.add('is-spending')); el.querySelectorAll('.ab-revive').forEach(x=> x.classList.add('is-used')); }
    updateCardHpDisplay(ev.uid); updateCardStatusDisplay(ev.uid);
  }
  if(ev.type==='death'){ SoundKit.at(boardCardEl(ev.uid), ()=>{ SoundKit.death(); if(!ev.revives) deathVfx(ev.uid); });   try{ maybeBark(ev.uid, 'death'); }catch(e){} maybeSpeak(ev.uid, 'onDeath'); maybeEmote(ev.uid, 'death');
    { const k = EMOTE_LAST_HIT.get(String(ev.uid)); EMOTE_LAST_HIT.delete(String(ev.uid));
      if(k && k.by!=null && k.round === ((matchState && matchState.round) || 0)) setTimeout(()=>{ let said = false; try{ said = maybeBark(k.by, 'kill'); }catch(e){} if(!said) maybeEmote(k.by, 'kill'); }, 350); } }
  if(ev.type==='collapseIn'){ SoundKit.shift(); }
  if(ev.type==='spawn' && ev.kind==='bloom'){ try{ bloomCopyVfx(ev.nearUid, ev.uids && ev.uids[0]); }catch(e){} }
  if(ev.type==='spawn'){ if(ev.cause==='shieldCall'){ try{ SoundKit.shieldDrop(); }catch(e){} setTimeout(()=>{ const el = boardCardEl(ev.uids && ev.uids[0]); if(el){ try{ if(window.SkillFX && SkillFX.shieldDrop) SkillFX.shieldDrop(el); }catch(e){} try{ floatText(el, '🛡️ Shield Call', 'buff'); }catch(e){} } }, 60); } else if(ev.kind === 'bulwark') SoundKit.constructTone();   else if(ev.kind === 'brood') SoundKit.silkDrop();   else if(ev.kind === 'muster'){ SoundKit.play(); const el = ev.byUid != null && boardCardEl(ev.byUid); if(el) try{ floatText(el, '🎺 ' + TX('ui.act-muster'), 'buff'); }catch(e){} }   else SoundKit.buzz();
    if(ev.cause === 'onDeathSpawn' && ev.kind !== 'crystal' && ev.kind !== 'relic'){ const u0 = (ev.placements && ev.placements[0] && ev.placements[0].uid) != null ? ev.placements[0].uid : (ev.uids || [])[0];   if(u0 != null) setTimeout(()=>{ try{ bugCrawlVfx(boardCardEl(u0)); }catch(e){} }, 200); } }
  const RESOURCE_FLOAT_CLASS = {hudPearlPill:'pearl'  , hudGracePill:'grace', hudDevilryPill:'devilry', hudStonePill:'stone', hudLumberPill:'lumber', hudElementalEnergyPill:'elementalenergy'};
  function floatResourceGain(ev, glyph, pillId, sound){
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
    statChangeVfx(ev.attUid, ev.amount||0, ev.hp||0);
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
  if(ev.type==='fieldSet'){ try{ const F = matchState && matchState.engine && matchState.engine.FIELDS && matchState.engine.FIELDS[ev.field]; if(F) battleToast(`${F.icon} ${F.name}: ${F.text}`, 'ok', 'field'); }catch(e){} }
  if(ev.type==='elementalEnergy') floatResourceGain(ev, '✨', 'hudElementalEnergyPill', SoundKit.grace);
  if(ev.type==='bounty'){ const src = ev.uid ? boardCardEl(ev.uid) : null; if(ev.uid) itemDropVfx(ev.uid, '🪵'); else SoundKit.gold();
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
  if(ev.type==='play' && !ev.reserve && ev.uid != null){ const u = ev.uid, dId = ev.defId, lead = !!ev.leader; setTimeout(()=>{ try{ maybeBark(u, 'play', {defId:dId, leader:lead}); }catch(e){} }, lead ? 380 + LEADER_THRONE_FX_MS + 200 : 650); }
}
function recordRecentOpponent(entry){
  if(!entry || !entry.deck || !Object.keys(entry.deck).length) return;
  const list = loadRecentOpponents();
  list.unshift(Object.assign({at: Date.now()}, entry));
  try{ localStorage.setItem(RECENT_OPP_KEY, JSON.stringify(list.slice(0, 40))); }catch(e){}
}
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
function updateSimDeckSummary(){
  const el = document.getElementById('simDeckSummary');
  if(el) el.textContent = `Deck A: ${deckTotal(simDecks.A)} cards vs Deck B: ${deckTotal(simDecks.B)} cards`;
}
function showSimRunError(msg){
  const el = document.getElementById('simRunError'); if(!el) return;
  el.textContent = msg; el.hidden = false;
  shakeEl(el);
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
function forgeStatsAt(id, level){
  const b = forgeBaseDef(id) || {}; const st = statsAtLevel(b, level);
  return {attack: b.attack!=null ? st.attack : null, health: b.health!=null ? st.health : null};
}
function forgeMateriaBenchHTML(){
  const n = MATERIA_KINDS.map(k=> fgTagHTML(k.icon, materiaStore()[k.id]||0, 'common', k.name)).join('');
  const heroLine = myHero ? ` and +${MATERIA_HERO_XP} XP for ${escapeHtml(myHero.name)}` : '';
  return `<div class="forge-materia-bench"><span class="fmb-icon">💎</span><div class="fmb-text"><b>Materia bench</b><small>${MATERIA_DUST_COST} ✨ → one random crystal${heroLine}</small><span class="fg-tags">${n}</span></div><button type="button" class="btn primary small" data-fmb="craft" ${(myCurrencies.dust||0) < MATERIA_DUST_COST ? 'disabled' : ''}>💎 Craft · ${MATERIA_DUST_COST} ✨</button></div>`;
}
function scaleFlagKey(n){ return 'scale:' + n.map + ':' + n.key; }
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
function recipeReady(r){ return canCraftCard(r.out) && Object.entries(r.needs).every(([id, n])=> spendableCount(id) >= n) && canAffordCost(r.cost); }
function fuseCandidates(){
  const defs = getCardDefs();
  return Object.keys(myCardCopies).filter(id=> defs[id] && ownedCount(id) > FUSE_COPIES && spendableCount(id) >= FUSE_COPIES   && cardSourceOf(defs[id]).kind !== 'base' && !isFactionPoolDef(defs[id])   && defs[id].cardType !== 'materia' && fuseTargetRarity(defs[id].rarity))
    .sort((a,b)=> ownedCount(b) - ownedCount(a));
}
function fightCardDropChance(kind){ const e = fightDropEnergy(kind); if(!e) return 0; return Math.round((DROP_PER_ENERGY_RW3 * e + dropShieldBonus(kind)) * 10000) / 10000; }
async function forgeLimitBreak(btn){
  if(forgeBusy || !forgeSelectedId) return;
  const id = forgeSelectedId, uid = forgeUid(id); if(!limitBreakState(id, uid).ok){ denyShake(btn); cobbleSay('limit'); return; }
  forgeBusy = true; btn.disabled = true;
  const keep = (copyByUid(id, uid) || {}).uid;
  const beforeHTML = cardTileHTML(forgeCopyDef(id, getCardDefs()[id]), {size:'full', extraClass:'forge-preview'});
  limitBreakCard(id, uid); if(keep) forgeCopyPick = {id, uid: keep};
  const afterHTML = cardTileHTML(forgeCopyDef(id, getCardDefs()[id]), {size:'full', extraClass:'forge-preview'});
  try{ await forgeCentreStage(()=>{
    fxHook('forgeUpgrade', 'limitBreak', document.getElementById('anvilStage'));
    return forgeSmithAnimation(beforeHTML, afterHTML, true); }); }catch(e){}
  forgeBusy = false; renderForge();
  showToast(TX('toast.broke-its-limit-level', {v1: getCardDefs()[id].name, LIMIT_BREAK_LEVEL}), 'ok');
}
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
function shopRaidTicketInStockDay(day){ return shopRaidTicketDayRoll(day) < RAID_TICKET_SHOP_CHANCE; }
function kitUsesUsed(m){ return m ? (m.itemsUsed|0) : 0; }
function itemCallout(id, text){
  const d = ITEM_DEFS[id]; if(!d) return;
  battleNotice(`<span class="ic-ico" aria-hidden="true">${d.icon}</span><span class="ic-txt"><b>${escapeHtml(d.name)}</b><small>${escapeHtml(text)}</small></span>`, {key:'item', kind:'ok', ms:1800});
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
function tavernRecruitCost(id){ const d = getCardDefs()[id] || {}; return TAVERN_RECRUIT_COST[d.rarity || 'common'] || TAVERN_RECRUIT_COST.common; }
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
function canAffordPack(pack){ return (myCurrencies.gold||0)>=(pack.cost.gold||0) && (myCurrencies.gems||0)>=(pack.cost.gems||0); }
function boosterHTML(p, cls){ const id = packPicId(p);
  return `<span class="booster ${cls||''} ${p.advanced ? 'is-advanced' : ''}" aria-hidden="true"><img src="${packPic(id, '-s')}" alt="" loading="lazy" decoding="async" draggable="false">${id === 'plain' ? `<span class="booster-ico">${p.icon}</span>` : ''}</span>`;
}
function nav4Tier1Sync(tab){
  const nav = document.getElementById('nav4Tier1'); if(!nav) return;
  const sec = nav4Of(tab), key = document.getElementById('dungeonKeyBtnTop');
  NAV4_T1.forEach(x=>{ let b = nav.querySelector('[data-t1="' + x.key + '"]');
    if(!b){ b = document.createElement('button'); b.type = 'button'; b.className = 'home-nav-btn ne-home-icon nav4-t1'; b.dataset.t1 = x.key; b.innerHTML = `<span class="tab-emoji" aria-hidden="true">${x.icon}</span>`; b.onclick = ()=>{ if(matchState && !matchState.over) return; try{ SoundKit.woodKnock(); }catch(e){} if(!b.classList.contains('is-here')) x.go(); }; nav.insertBefore(b, key); }
    let open = false; try{ open = x.open(); }catch(e){} const nm = x.name; b.hidden = !open; b.title = nm; b.setAttribute('aria-label', nm); b.classList.toggle('is-here', sec === x.key); b.toggleAttribute('aria-current', sec === x.key); });
  if(key) key.classList.toggle('is-here', sec === 'dungeons');
  requestAnimationFrame(()=>{ const cur = nav.querySelector('.is-here'); if(cur && nav.scrollWidth > nav.clientWidth) nav.scrollLeft += cur.getBoundingClientRect().left - nav.getBoundingClientRect().left - (nav.clientWidth - cur.offsetWidth) / 2; });
}
function nav4Items(tab){ return (NAV4_T2[nav4Of(tab)] || []).filter(x=>{ try{ return x.open(); }catch(e){ return false; } }); }
function fightRailSync(){
  const m = (typeof matchState !== 'undefined') ? matchState : null;
  if(!(m && m.players && document.querySelector('#battlefieldEl') && document.body.classList.contains('bw-in-match') && !m.over && currentTab === 'play')) return;
  handCentre();
  const bf = document.getElementById('battlefieldEl');
  if(bf && !bf._bwRO && window.ResizeObserver){ bf._bwRO = new ResizeObserver(()=>{ try{ fightRailSync(); }catch(e){} }); bf._bwRO.observe(bf); }
  { const mk = ()=>{ const bf2 = document.getElementById('battlefieldEl'); if(!bf2 || innerWidth < 900) return; const v = Math.max(10, Math.round(innerWidth - bf2.getBoundingClientRect().right - 82)) + 'px', st = document.documentElement.style; if(st.getPropertyValue('--rail-r') !== v) st.setProperty('--rail-r', v); }; mk(); requestAnimationFrame(mk); }
}
function nestLegacyReached(num){ try{ const m = CONQUEST_MAPS.find(x=> x.id === mapIdAt(num)); return !!(m && isMapUnlocked(m, loadConquestProgress())); }catch(e){ return false; } }
function rollEggDrop(node, mapId, firstClear){
  const p = eggChanceFor(node, mapId, firstClear); if(!(p > 0) || Math.random() >= p) return null;
  const kind = eggKindForNode(node);
  grantEgg(kind, (node && node.key) || 'raid'); return kind;
}
function grantEgg(kind, from){ const n = nestState(); const k = EGG_KINDS[kind] ? kind : 'woodland'; const now = Date.now();
  n.eggs.push({id:'egg'+now.toString(36)+Math.floor(Math.random()*1e4), kind:k, laidAt:now, hatchAt:null, placed:false, from: from||''}); saveNestState(n);
  void k; }
function nestSpeciesOf(id){ const d = getCardDefs()[id]; return (d && (d.species||[])[0]) || id; }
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
function rollPackFoils(pack, n){
  if(pack.advanced && pack.mainCards){ const main = Math.min(n, pack.mainCards); return rollPackFoils(Object.assign({}, pack, {advanced:false, foilChance: pack.mainFoilChance}), main).concat(rollPackFoils(Object.assign({}, pack, {advanced:false}), n - main)); }
  const out = Array.from({length:n}, ()=> Math.random() < (+pack.foilChance||0) ? pickFoilFinish(pack) : null);
  if(pack.foilGuaranteed && n && !out.some(Boolean)) out[Math.floor(Math.random()*n)] = pickFoilFinish(pack);
  return out;
}
function packOddsSummary(pack){
  const defs = getCardDefs(), pool = packCardPool(defs, pack.pool||1);
  const weights = Object.assign({}, PACK_RARITY_WEIGHT, pack.rarityWeights||{});
  const by = {}; let tot = 0;
  { const sh = packRarityShares(pack, defs); if(sh){ const n = pack.cards||PACK_DEFAULT_CARDS, fc = +pack.foilChance||0; Object.keys(sh).forEach(k=>{ by[k] = sh[k]; tot += sh[k]; });
    return {pool, tot, by, foils: pack.foilGuaranteed ? n*fc + Math.pow(1-fc, n) : n*fc, packNo: packNumberOf(pack), commonShare: packCommonShare(packNumberOf(pack))}; } }
  pool.forEach(id=>{ const r = defs[id].rarity||'common'; const v = Math.max(0, +(weights[r] ?? 4)||0); by[r] = (by[r]||0) + v; tot += v; });
  const n = pack.cards||PACK_DEFAULT_CARDS, fc = +pack.foilChance||0;
  const foils = pack.foilGuaranteed ? n*fc + Math.pow(1-fc, n) : n*fc;
  return {pool, tot, by, foils};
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
function purchasePackOnce(pack, prepaid, opts){
  let pulls = rollPackCards(pack, opts);
  if(!pulls.length) return null;
  let jackpot = false;
  { const top = packJackpotIds(pack, getCardDefs());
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
function saveFactionPacks(o){ try{ localStorage.setItem(FACTION_PACKS_KEY, JSON.stringify(o)); }catch(e){} }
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
function saveFactionPool(st){ try{ localStorage.setItem(FACTION_POOL_KEY, JSON.stringify(st)); }catch(e){} }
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
function endPackOf(id){ const p = getShopPacks().find(x=> x.id === id); return p ? Object.assign({}, p, {cards: MAP_END_PACK_CARDS, metal:0, kroon:0, endReward:true, name: p.name  }) : null; }
function openPackAnimation(){ return ensureGroup("pack").then(()=> openPackAnimation.apply(this, arguments)); }
async function myGuildRead(cols){
  const { data, error } = await sbClient.from('guild_members').select(`guild:guilds(${cols}levels:guild_skill_levels(skill,level),seeds:guild_seeds(seeds))`).eq('profile_id', cloudUserId).maybeSingle();
  if(error) throw error; if(!data || !data.guild) return null;
  const { levels, seeds, ...guild } = data.guild, s = Array.isArray(seeds) ? seeds[0] : seeds;
  if(GuildM) guildSkills = {guildId: guild.id, status: 'live', levels: GuildM.normaliseLevels(levels || []), seeds: Math.max(0, Number(s && s.seeds) || 0), at: Date.now()};
  return guild;
}
async function loadMyGuild(){
  guildDataLoaded = false; guildLoadError = false;
  if(!sbClient || !cloudUserId){ myGuild=null; myGuildMembers=null; guildDataLoaded=true; if(currentTab==='guild') renderGuild(); return; }
  try{
    const guild = await myGuildRead('*,members:guild_members(profile_id,role,joined_at,profiles(display_name,rating)),');
    if(!guild){
      myGuild = null; myGuildMembers = null; noteGuildOwner(false);
      resetGuildSkills();
      loadGuildBrowseList();
    } else {
      const { members, ...g } = guild; myGuild = g;
      myGuildMembers = (members || []).sort((x, y)=> String(x.joined_at) < String(y.joined_at) ? -1 : 1);
      const me = myGuildMembers.find(m=> m.profile_id===cloudUserId);
      noteGuildOwner(!!(me && me.role === 'owner'));
      if(me && me.role==='owner' && giftFounderRenameTicket(g)) setTimeout(()=>{ try{ showToast(TX('toast.rename-ticket-gift'), 'ok'); }catch(e){} }, 600);
    }
  }catch(e){ myGuild=null; myGuildMembers=null; guildLoadError = true; }
  guildDataLoaded = true;
  if(currentTab==='guild') renderGuild();
}
function guildNameProblem(raw, current){
  const name = String(raw == null ? '' : raw).trim().replace(/\s+/g, ' '), n = Array.from(name).length;
  if(n < GUILD_NAME_MIN || n > GUILD_NAME_MAX) return {name, err: TX('ui.guild-name-length', {min: GUILD_NAME_MIN, max: GUILD_NAME_MAX, n})};
  if(current != null && name === String(current)) return {name, err: TX('ui.guild-name-unchanged')};
  return {name, err: ''};
}
async function loadGuildSkills(guildId){
  if(!GuildM || !sbClient || !guildId){ guildSkills = {guildId: guildId || null, status: 'idle', levels: {}, seeds: 0, at: Date.now()}; return guildSkills; }
  guildSkills = Object.assign({}, guildSkills, {guildId, status: 'loading'});
  let next;
  try{
    const { data, error } = await sbClient.from('guild_skill_levels').select('skill, level').eq('guild_id', guildId);
    if(error) next = {guildId, status: GuildM.notAppliedError(error) ? 'missing' : 'error', levels: {}, seeds: 0};
    else {
      const s = await sbClient.from('guild_seeds').select('seeds').eq('guild_id', guildId).maybeSingle();
      next = {guildId, status: 'live', levels: GuildM.normaliseLevels(data || []), seeds: Math.max(0, Number(s && s.data && s.data.seeds) || 0)};
    }
  }catch(e){ next = {guildId, status: 'error', levels: {}, seeds: 0}; }
  guildSkills = Object.assign(next, {at: Date.now()});
  return guildSkills;
}
function res3SaveLevelTrack(v){ try{ localStorage.setItem(RES3_LEVEL_TRACK_KEY, JSON.stringify(v)); }catch(e){} }
function res4MonthKey(d){ d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
function res4TrailNoteDeckWin(deckId){
  if(!deckId) return; const st = res4TrailState(); if(st.decks.includes(deckId)) return;
  st.decks.push(deckId); res4TrailSave(st); bumpQuestCounter('decksWon', 1);
}
function adminResetAll(){ adminWipeProgress(); location.reload(); }
function socialErrText(err){
  const raw = (err && (err.message || err.details)) || '';
  if(/relation .* does not exist|could not find the function|schema cache/i.test(raw)) return 'Friends & Market aren’t switched on yet — the database update still needs to be applied.';
  return raw || 'Something went wrong — try again.';
}
function socialTeardown(){
  Social.seenAt = 0;
  ['presence','friendSub','inviteSub'].forEach(k=>{ try{ if(Social[k] && sbClient) sbClient.removeChannel(Social[k]); }catch(e){} Social[k] = null; });
  if(Social.heartbeat){ Social.heartbeat.stop(); Social.heartbeat = null; }
  try{ if(GD.inviteSub && sbClient) sbClient.removeChannel(GD.inviteSub); }catch(e){} try{ GD.inviteSub = null; GD.invites = []; }catch(e){}
  Social.rows = []; Social.online = new Set(); Social.incomingInvites = []; Social.myCode = null; Social.outgoingInvite = null; Social.listError = false;
  hideInviteBanner();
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
function hideInviteBanner(){ const el = document.getElementById('inviteBanner'); if(el) el.hidden = true; }
function marketCurrencies(){ return Object.keys(CURRENCY_META).filter(k=> k==='gold' || k==='gems').map(k=> Object.assign({id:k}, CURRENCY_META[k])); }
function ui14SyncMapNav(tab){
  const b = document.getElementById('ui14MapNavBtn'); if(!b) return;
  let open = true; try{ open = !!loadTutorialDone(); }catch(e){}
  const t = TX('ui.ui14-map-nav'); b.title = t; b.setAttribute('aria-label', t);
  b.hidden = !open; b.classList.toggle('is-here', nav4Of(tab) === 'map');
}
function shadersEnabled(){
  if(!ShaderM || !ShaderM.isSupported()) return false;
  if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if(fxExplicit() && FX_ORDER.indexOf(fxLevelSetting()) < 2) return false;
  let v = null; try{ v = localStorage.getItem(SHADER_KEY); }catch(e){}
  if(v) return v === 'on';
  const lowPower = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.connection && navigator.connection.saveData);
  return !lowPower;
}
function isCaveMap(map){ try{ const k = (typeof ShaderM !== 'undefined' && ShaderM && ShaderM.MAP_KIND) ? ShaderM.MAP_KIND[map.id] : null; return k === 3 || map.id === 'm4' || map.id === 'mg'; }catch(e){ return false; } }
function caveMapCleared(map){ try{ const p = loadConquestProgress(); const f = map.nodes.filter(n=> n.kind!=='tutorial'); return f.length > 0 && f.every(n=> p.completed.includes(conquestNodeId(map.id, n.key))); }catch(e){ return false; } }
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
function rainAtRound(seed, mapId, season, round){
  const chance = rainChanceFor(mapId, season), roll = r=> seededRng(((seed >>> 0) ^ Math.imul(r + 1, 0x9e3779b1)) >>> 0)();
  let rain = roll(1) < chance;
  for(let r = 2; r <= round; r++){ const u = roll(r); rain = rain ? u >= .3 : u < chance * .4; }
  return rain;
}
function scheduleLightning(m){
  clearTimeout(lightningTimer); lightningTimer = null;
  if(!m || m.over || m.testKit) return;
  const kind = battleWeatherKind(m); if(kind !== 10 && kind !== 11) return;
  const [lo, hi] = kind === 10 ? [9, 22] : [18, 40];
  lightningTimer = setTimeout(()=>{ lightningStrike(m); scheduleLightning(matchState); }, (lo + Math.random()*(hi-lo))*1000);
}
function bubbleFollowStart(){
  if(bubbleFollowOn) return; bubbleFollowOn = true;
  if(hasGsap()) gsap.ticker.add(bubbleFollowTick, false, true); else requestAnimationFrame(bubbleFollowTick);
}
function rankParse(raw){
  let o = null; try{ o = JSON.parse(raw || 'null'); }catch(e){} const isO = x=> !!x && typeof x === 'object' && !Array.isArray(x), out = {last: {}, open: {}, wait: {}, srv: isO(o) && o.srv ? 1 : 0};
  if(!isO(o)) return out;
  RANK_KINDS.forEach(k=>{ const st = o[k];
    if(isO(st) && st.kind === k && /^\d{4}-\d{2}$/.test(st.season || '') && (rankNum(st.pts) != null ? st.pts >= 0 : isO(st.placement) && Array.isArray(st.placement.games) && st.placement.games.length < 5 && st.placement.games.every(isO) && isO(st.placement.prior))) out[k] = st;
    if(isO(o.last) && isO(o.last[k])) out.last[k] = o.last[k]; ['open', 'wait'].forEach(f=>{ if(isO(o[f]) && isO(o[f][k])) out[f][k] = o[f][k]; }); });
  return out;
}
function rankPtsLabel(pts){ return rankText(BramblewoodRank.rankOf(Math.max(0, pts))); }
function expSkillText(k, v){ return EXP_KW_N.has(k) ? TX('ui.ex-kw-' + k, {n: v}) : TX('ui.ex-kw-' + k); }