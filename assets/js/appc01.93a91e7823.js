
function legacyNodeKey(mapId, key){
  if(mapId === 'mm'){ const m = /^6-MM-(\d+)$/.exec(String(key)); return m ? `mm-${m[1]}` : key; }
  const r = LEGACY_NODE_KEYS_REV[mapId]; return (r && Object.prototype.hasOwnProperty.call(r, key)) ? r[key] : key;
}
function chargeParts(c){ if(!c || typeof c !== 'object') return null; const n = Math.max(1, Math.floor(Number(c.n)||1)); const act = c.do && typeof c.do === 'object' ? c.do : c; return act && act.do ? {n, act} : {n, act:null}; }
function triggerDetailText(t){ let p = ''; try{ p = triggerPreviewText(t); }catch(e){ return ''; } const i = p.indexOf(', '); const d = i >= 0 ? p.slice(i + 2) : p; return d.charAt(0).toUpperCase() + d.slice(1); }
function chargeLabel(c){ const cp = chargeParts(c) || {n:1, act:null}; return `Charge ${cp.n} - ${cp.act ? triggerDetailText(Object.assign(cp.act.do === 'damage' ? {dmgType:'physical'} : {}, cp.act, {on:'onSpawn'})).replace(/\.$/, '') : '?'}`; }
function wireLongPressLabel(b){
  let t = null, pressed = false;
  const bubble = ()=>{ pressed = true; const e = document.createElement('div'); e.className = 'ib-bubble'; e.setAttribute('role', 'status'); e.textContent = b.getAttribute('aria-label'); b.appendChild(e); setTimeout(()=> e.remove(), 1400); };
  b.addEventListener('pointerdown', ()=>{ pressed = false; clearTimeout(t); t = setTimeout(bubble, 450); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev=> b.addEventListener(ev, ()=> clearTimeout(t)));
  b.addEventListener('contextmenu', e=>{ if(pressed) e.preventDefault(); });
  return ()=>{ const was = pressed; pressed = false; return was; };
}
function filterSheetSync(n){ const c = filterSheetCur; if(c && c.btn && c.btn.isConnected){ c.n = n; c.btn.textContent = TX('ui.uiux1b-show', {n}); } }
function bloomCopyLabel(bc){ return TX('ui.bl-head', {when: bloomCopyWhenText(bc)}); }
function parseBloomCopyText(v){ if(v && typeof v === 'object' && !Array.isArray(v)) return v.when ? v : null;
  let t = String(v||'').toLowerCase().replace(/full moon/g, 'fullmoon').replace(/poison\s*kill\w*/g, ' poisonkill ').replace(/\b(another dies|a unit dies|dies)\b/g, ' death ').replace(/\b(killed an enemy|killed|kills?)\b/g, ' kill ');
  const lm = t.match(/(\d+)\s*lumber/); t = t.replace(lm ? lm[0] : '', ' ');
  const when = Object.keys(BLOOM_COPY_COND_NAMES).filter(k=> new RegExp('\\b' + k + '\\b').test(t)); if(!when.length) return null;
  const out = {when, mode: /\bor\b/.test(t) ? 'or' : 'and'}; if(lm && Number(lm[1]) > 0) out.lumber = Number(lm[1]); return out; }
function transformCondsOf(tf){ const w = tf && (tf.when != null ? tf.when : TRANSFORM_PRESETS_APP[tf.name]); return (Array.isArray(w) ? w : [w]).filter(Boolean).map(x=> String(x).toLowerCase().replace(/\s+/g, '')); }
function transformHead(tf){ const when = '{' + transformWhenText(tf) + '}', gain = grantBraceText(transformGainOfApp(tf));
  if(tf && tf.name === 'matured') return TX('ui.tf-head-stem', {name: transformPresetName(tf.name), when, gain});
  return tf && tf.name ? TX('ui.tf-head-named', {name: transformPresetName(tf.name), when, gain}) : TX('ui.tf-head', {when, gain}); }
function valSuffix(v){ return (v === true || v === 1 || v === '1' || v == null) ? '' : ' ' + v; }
function swimmerBonusText(e, t){
  e = e || {}; const sw = (e.swimmer === true || !e.swimmer) ? 'extraAttack' : e.swimmer, up = t === 'high' ? 2 : 1;
  const parts = sw === 'extraAttack' ? [`+${up + 1} Attack`] : [`+${up} Attack`, sw === 'quickAttack' ? 'Quick Attack' : sw === 'evade' ? 'Evasive' : '+1 Attack'];
  if(e.swimmerGrant && typeof e.swimmerGrant === 'object' && Object.keys(e.swimmerGrant).length) parts.push(grantText(e.swimmerGrant));
  if(t === 'high') parts.push('+2 Armor');
  return parts.join(', ');
}
function swimmerLine(e){ return `Swimmer – On Tide, ${swimmerBonusText(e, 'flow')}. On Ebb, +1 Armor.`; }
function parseGrantText(v){
  if(v && typeof v === 'object') return v;
  const out = {};
  String(v||'').replace(/[{}]/g, '').split(/[,;]+/).map(x=> x.trim()).filter(Boolean).forEach(part=>{
    const st = part.match(/^(?:gain\s+)?\+?(-?\d+)\s*\/\s*\+?(-?\d+)$/i); if(st){ out.attack = Number(st[1]); out.health = Number(st[2]); return; }
    const m = part.match(/^(.*?)(?:\s+(-?\d+(?:\.\d+)?))?$/); if(!m) return;
    const name = m[1].trim().toLowerCase().replace(/\s+/g, ' ');
    const pd = (typeof PASSIVE_DEFS !== 'undefined' ? PASSIVE_DEFS : []).find(p=> p.key.toLowerCase() === name.replace(/ /g, '') || String(p.label||'').toLowerCase() === name);
    const key = pd ? pd.key : name.replace(/ (\w)/g, (_, c)=> c.toUpperCase());
    if(key) out[key] = m[2] != null ? Number(m[2]) : true;
  });
  return out;
}
function giHunterHead(p, e){ const h = giHunterParts(null, e); return `${p.label} ${h.n} (${GI_HUNTER_WORD[h.vs]()})`; }
function e22BuildSize(v){ let a = SK2_UI.fortifyAtk, h = SK2_UI.fortifyHp;
  if(v && typeof v === 'object'){ if(v.attack != null) a = Number(v.attack)||0; if(v.health != null) h = Number(v.health)||1; }
  else if(typeof v === 'string'){ const m = /(\d+)\s*\/\s*(\d+)/.exec(v); if(m){ a = Number(m[1]); h = Number(m[2]); } }
  return {atk: Math.max(0, Math.round(a)), hp: Math.max(1, Math.round(h))}; }
function musterWhat(t){ const f = t.fit || {}, n = Math.max(1, t.count | 0), any = !Object.keys(f).length;
  const conds = Object.keys(MUSTER_NUMS).filter(k=> f[k]).map(k=>{ const m = /^(<=|>=|==)(\d+)$/.exec(f[k]) || []; return `${MUSTER_NUMS[k]} ${MUSTER_OPS[m[1]] || ''} ${m[2] || ''}`; });
  if(f.skill) conds.push((PASSIVE_DEFS.find(p=> p.key === f.skill) || {}).label || f.skill);
  const unit = n > 1 ? (f.type ? TX('ui.muster-n-type', {n, type: f.type}) : TX('ui.muster-n', {n})) : any ? TX('ui.muster-any') : f.type ? TX('ui.muster-type', {type: f.type}) : TX('ui.muster-unit');
  return unit + (conds.length ? ` (${conds.join(', ')})` : ''); }
function eng33StatOnly(k, g){ const keys = Object.keys(g || {}); return ENG33_STAT_FORM[k].armor ? keys.every(x=> x === 'armor') : keys.every(x=> x === 'attack' || x === 'health'); }
function e22FortifyParts(v){ const out = {}; if(!v) return out;
  if(typeof v === 'object'){ E22_FP.forEach(k=>{ const n = Math.round(Number(v[k])||0); if(n > 0) out[k] = n; }); return out; }
  String(v).split(/[,;&]/).forEach(x=>{ const t = x.trim().toLowerCase(); if(!t) return; const m = /([+-]?\d+)/.exec(t), n = m ? Math.abs(Number(m[1])) : 1;
    const k = /health|hp/.test(t) ? 'health' : /thorn/.test(t) ? 'thorns' : /regen/.test(t) ? 'regen' : /bolt/.test(t) ? 'bolt' : /shield/.test(t) ? 'shield' : /armou?r/.test(t) ? 'armor' : null;
    if(k && n > 0) out[k] = (out[k]||0) + n; }); return out; }
function e22ResName(r){ return ({lumber:()=> TX('ui.e22-res-lumber'), stone:()=> TX('ui.e22-res-stone'), metal:()=> TX('ui.e22-res-metal'), uranium:()=> TX('ui.e22-res-uranium'), pearl:()=> TX('ui.e22-res-pearl'), gold:()=> TX('ui.e22-res-gold'), grace:()=> TX('ui.e22-res-grace')}[r] || (()=> TX('ui.e22-res-lumber')))(); }
function bloom2TinyLeft(m, pl){ try{ return !!(m && pl && pl.hand && pl.hand.some(h=> bloom2IsTiny(h.defId) && m.engine.canPlay(pl, h.defId, h.uid))); }catch(e){ return false; } }
function eng23MigrateDelivery(d){ const e = d && d.effects; if(!e || !(e.stockpile || e.onReadyGold || e.pearl || e.pearlBed) || e.delivery || e.deliveryEvery) return d;
  const fx = Object.assign({}, e); if(fx.stockpile){ fx.delivery = fx.stockpile === true ? 1 : fx.stockpile; delete fx.stockpile; }
  if(fx.onReadyGold){ fx.deliveryEvery = fx.onReadyGold === true ? 1 : fx.onReadyGold; delete fx.onReadyGold; }
  if(fx.pearl){ fx.delivery = fx.pearl === true ? 1 : fx.pearl; fx.deliveryRes = 'pearl'; delete fx.pearl; }
  else if(fx.pearlBed){ fx.deliveryEvery = fx.pearlBed === true ? 1 : fx.pearlBed; fx.deliveryRes = 'pearl'; delete fx.pearlBed; }
  return Object.assign({}, d, {effects: fx}); }
function enMigrateCard(c){
  const e = c && c.effects; if(!e || !(e.spellshield != null || (e.transform && typeof e.transform === 'object' && e.transform.name === 'enraged'))) return c;
  const ne = Object.assign({}, e);
  if(ne.spellshield != null){ if(ne.spellshield && ne.spellward == null) ne.spellward = ne.spellshield; delete ne.spellshield; }
  if(ne.transform && ne.transform.name === 'enraged'){ const g = ne.transform.gain; delete ne.transform; ne.rage = true; if(g && typeof g === 'object' && Object.keys(g).length) ne.rageGrant = g; }
  return Object.assign({}, c, {effects: ne});
}
function cardTypeNames(){ return cardTypes().list; }
function rarityPartsOf(r){ return typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.rarityParts ? BramblewoodBudget.rarityParts(r) : {flag:null, rank:r || 'common'}; }
function roadRevealedCap(n){ let top = 'common'; ROAD_RARITY_STEPS.forEach(k=>{ if(ROAD_NEVER.includes(k)) return; const at = ROAD_MAIN_FROM[k] != null ? ROAD_MAIN_FROM[k] : RARITY_INTRO[k]; if(at != null && n >= at) top = k; }); return top; }
function roadSkirmishCap(n, side){ return n >= 70 ? 'mythic' : n >= 60 ? 'legendary' : n >= 50 ? 'unique' : n >= 40 ? 'heroic' : n >= 30 ? 'epic' : n >= 20 ? 'superrare' : n >= (side ? 10 : 15) ? 'veryrare' : n >= (side ? 5 : 10) ? 'rare' : n >= 2 ? 'uncommon' : 'common'; }
function deckLeaderIds(){ try{ const l = matchLeaderId(); return l ? [l] : []; }catch(e){ return []; } }
function deckRankOkOrWarn(counts, leaders){ const t = deckRankProblemText(counts, leaders); if(!t) return true; showToast(t, 'warn'); try{ SoundKit.deny && SoundKit.deny(); }catch(e){} return false; }
function keywordizeLines(lines){
  const seen = new Map();
  const out = lines.map(l=> keywordizeHTML(l, seen));
  if(out.some(l=> /\bkw-legendary\b/.test(l))) seen.set('legendary', {name: TX('ui.legendary-ability'), c: LEGENDARY_GOLD, text: TX('ui.legendary-ability-desc')});
  return {lines: out, gloss: [...seen.values()]};
}
function swarmWhat(t){ const k = String(t).startsWith('skill:') ? String(t).slice(6) : '', d = k && skillDefOf(k); return k ? (d && d.label) || k : String(t); }
function sk3SpellText(sp){
  if(sp.do === 'graveCall') return TX('ui.spell3-grave-call', {cap: sp.cap || 10});
  if(sp.do === 'smokeScreen') return TX('ui.spell3-smoke-screen', {n: sp.amount || 2});
  if(sp.do === 'magnet') return TX('ui.spell3-magnet', {n: sp.amount || 2});
  return null; }
function sknew1WhoText(k, w){ return TX('ui.sknew1-who-' + (w === 'random' ? (SKNEW1_TOK[k].buff ? 'random-ally' : 'random-foe') : w)); }
function sknew2Vfx(ev){
  if(!ev || !matchState || ev.type !== 'statusFx' || (ev.kind !== 'sweepWide' && ev.kind !== 'excavate')) return; const el = boardCardEl(ev.attUid); if(!el) return;
  if(ev.kind === 'sweepWide'){ try{ floatText(el, '🧹 ' + TX('ui.skn-sweep') + '!', 'quick'); SoundKit.sweepTone(); }catch(e){} return; }
  try{ floatText(el, ev.from === 'none' ? '⛏️ …' : '⛏️ ' + (ev.from === 'deck' ? '🦴 ' : '') + (sknew2Mine(ev) ? cardName(ev.drewDefId) : '+1 🂠'), 'buff'); SoundKit.excavateDig && SoundKit.excavateDig(); }catch(e){} }
function skillNewTagHTML(key){ const k = skillNewKey(); if(!k || k !== key) return '';
  try{ const st = skillRevealState(), f = (st.fresh || []).find(x=> x.k === k); if(f && !f.seen){ f.seen = true; skillRevealSave(st); } }catch(e){}
  return ` <span class="sk-new">${escapeHtml(TX('results.new'))}</span>`; }
function skillNameOnlyNow(key){ const r = SKILL_REVEAL_MAP[key]; if(!r || r.nameFrom == null) return false; if(typeof adminModeEnabled !== 'undefined' && adminModeEnabled) return false;
  try{ if(skillRevealState().keys.includes(key) || ui27Ungated(key)) return false;   const far = furthestMapReached(); return far >= r.nameFrom && far < r.from; }catch(e){ return false; } }
function premiereMapOf(k){ if(BT3_TRIGGER_KEY.test(k)) return 2; const base = k.replace(/(Grant|Hp)$/, '');
  for(let n = 0; n < 60; n++){ const row = (mapFocusCfg && mapFocusCfg[n]) || MAP_FOCUS_SKILLS[n]; if(row && row.includes(base)) return n; }
  return SKILL_REVEAL_MAP[base] ? SKILL_REVEAL_MAP[base].from : 0; }
function persistLocalTxns(){
  const slim = d=> d && typeof d.art==='string' && d.art.startsWith('data:') ? Object.assign({}, d, {art:'__uploaded__'}) : d;
  try{ localStorage.setItem(TXNS_KEY, JSON.stringify(localTxns.slice(0,120).map(t=> Object.assign({}, t, {before:slim(t.before), after:slim(t.after)})))); }catch(e){}
}
function cheat2FightEnd(m){
  if(!m || m.mode !== 'conquest' || m.adminTest || m.adminWin || m.cheat2Flags) return [];
  const f = cheat2Mem.fight, now = Date.now(), out = [];
  if(f) m.cheat2Ms = now - f.at;
  if(m.winner === 1){
    if(f && now - f.at < CHEAT2_FIGHT_MIN_MS) out.push(['fight-too-fast', {ms: now - f.at, round: m.round}]);
    if(!(m.round >= 1 && m.round <= CHEAT2_ROUNDS_MAX)) out.push(['fight-rounds', {round: m.round}]);
    cheat2Mem.wins = cheat2Mem.wins.filter(t=> now - t < CHEAT2_WINS_MS).concat(now);
    if(cheat2Mem.wins.length > CHEAT2_WINS_MAX) out.push(['win-streak', {n: cheat2Mem.wins.length}]);
    if(f && f.missing.length) out.push(['deck-unowned', {ids: f.missing.slice(0, 10)}]);
  }
  const node = m.conquestNode ? m.conquestNode.mapId + ':' + m.conquestNode.nodeId : null;
  out.forEach(([k, d])=> cheat2Flag(k, Object.assign({node}, d)));
  return (m.cheat2Flags = out.map(x=> x[0]));
}
function cheat2FightRecord(m){
  const f = cheat2Mem.fight || {}; let hash = ''; try{ hash = typeof currentCardDataHash === 'function' ? currentCardDataHash() : ''; }catch(e){}
  return {v: 1, seed: typeof currentMatchSeed === 'number' ? currentMatchSeed >>> 0 : null, build: cheat2Build(), cardsHash: hash,
    node: m && m.conquestNode ? m.conquestNode.mapId + ':' + m.conquestNode.nodeId : null, bm: (m && m.battleMode) || null, leader: (m && m.leaderDefId) || null,
    deck: f.deck || null, lv: f.lv || null, ms: m && m.cheat2Ms != null ? m.cheat2Ms : null, round: m ? m.round : null, winner: m ? m.winner : null,
    acts: m && Array.isArray(m.transcript) ? m.transcript.length : 0, flags: (m && m.cheat2Flags) || []};
}
function ui27UpdateRec(){ try{ return JSON.parse(sessionStorage.getItem(UI27_UPDATE_KEY) || 'null'); }catch(e){ return null; } }
function setStandardFormat(on){ try{ localStorage.setItem(STANDARD_FORMAT_KEY, on ? '1' : '0'); }catch(e){} }
function loadStandardDeck(){
  try{ const raw = localStorage.getItem(STANDARD_DECK_KEY); if(raw) return JSON.parse(raw)||{}; }catch(e){}
  const out = {}; Object.keys(myDeckCounts||{}).forEach(id=>{ if(id!==HERO_ID) out[id] = myDeckCounts[id]; }); return out;
}
function ui23Owned(id){ return !!((myUnlockedCardIds && myUnlockedCardIds.has(id)) || (myCardCopies[id] || []).length); }
function easterEggMasked(d){ return isEasterEgg(d) && !easterEggSeen(d.id) && !(adminModeEnabled && codexShowUnseen); }
function easterEggOwned(id){ try{ return !!((myCardCopies[id]||[]).length || (myUnlockedCardIds && myUnlockedCardIds.has(id))); }catch(e){ return false; } }
function creatureRankText(d){
  const r = d && Number(d.creatureRank); if(!r || !CREATURE_RANK_TEXT[r]) return '';
  const fam = (d.archetypes || [])[0] || '';
  return (fam ? fam + ' — ' : '') + CREATURE_RANK_TEXT[r];
}
function tutSideGateFightCode(node){
  try{ const n = TUT_SIDE_GATE[node && node.key]; const m = n ? mainConquestMaps()[n - 1] : null; const k = m && mapRewardNodeKey(m);
    return k ? skirmishCode(m.id, k) : ''; }catch(e){ return ''; }
}
function baseGameBeaten(){
  try{ const mains = mainConquestMaps().slice(0, BASE_GAME_MAPS + 1); return mains.length > 0 && mains.every(m=> conquestMapCleared(m.id)); }catch(e){ return false; }
}
function packViewSourceOf(d){
  const s = cardSourceOf(d), pt = basicPackTierOf(d);
  if(isBasicPackSource(s)) return pt ? Object.assign({}, s, {tier: pt}) : {kind:'unsorted', auto:true, packless:true};
  if(pt && s.kind === 'unsorted') return {kind:'pack', tier: pt, extra:true};
  return s;
}
function packPoolSection(k){ const row = k >= 1 && k <= 10 && typeof PACK_SCHEDULE !== 'undefined' ? PACK_SCHEDULE[k - 1] : null;
  return k === 11 ? {label:TX('ui.cx-sec-factions'), tip:TX('ui.cx-sec-factions-tip')} : k === 99 ? {label:TX('ui.cx-sec-mystery'), tip:TX('ui.cx-sec-mystery-tip')} : k === 98 ? {label:TX('ui.packs4a-cx-hamper'), tip:TX('ui.packs4a-cx-hamper-tip')}
  : row && typeof packTierName === 'function' && packTierName(k) ? {label:TX('ui.rw5-cx-pack', {n: k, name: packTierName(k)}), tip:TX('ui.rw5-cx-pack-tip', {from: row.from, to: row.to})}
  : row ? {label:TX('ui.rw5-cx-pack-later'), tip:TX('ui.rw5-cx-pack-later-tip')} : {label:TX('ui.cx-sec-packs'), tip:TX('ui.cx-sec-packs-tip')}; }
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
function cmpOrder(a,b){ for(let i=0;i<4;i++){ if(a[i]<b[i]) return -1; if(a[i]>b[i]) return 1; } return 0; }
function onCardsChanged(){
  invalidateCardDefs();
  if(currentTab==='codex') renderCodex();
  if(currentTab==='deck' && deckSubTab==='sim') { renderSimPools(); }
  if(currentTab==='play') { renderHand(); renderBoard(); }
}
async function logTxn(entry){
  entry.at = nowIso();
  entry.source = entry.source || 'Codex';
  if(!dbHandle){ localTxns.unshift(entry); if(localTxns.length>300) localTxns.pop(); persistLocalTxns(); return; }
  try{ await dbHandle.collection('txns').add(entry); }catch(e){   }
}
function dropStaleArtPath(id, d){
  if(!d || typeof d.art !== 'string') return d;
  const m = /^assets\/cards\/([^/?.]+)\.(png|webp|jpe?g)(\?|$)/.exec(d.art);
  if(!m || m[1] !== id) return d;
  const base = CARD_DEFS_BASELINE[id]; if(!base || !base.art) return d;
  return Object.assign({}, d, {art: base.art});
}
function net1OvrSlim(r){ return r.deleted ? r : {id: r.id, data: r.data, deleted: r.deleted, deleted_snapshot: null, updated_at: r.updated_at}; }
function applyCloudNodeEdits(mapId, r){
  const localAt = (nodeEdits[mapId] && nodeEdits[mapId]._localAt) || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) publishNodeEdits(mapId); }, 4000); return; }
  if(r.deleted || !r.data || !r.data.edits) delete nodeEdits[mapId]; else nodeEdits[mapId] = migrateNodeEditSet(mapId, r.data.edits);
  persistNodeEdits();
  try{ applyNodeEdits(); if(document.getElementById('conquestCanvas') && !conquestLayoutEdit) renderPlay(); }catch(e){}
}
async function publishNodeEdits(mapId){
  persistNodeEdits();
  const edits = nodeEdits[mapId];
  const row = edits ? {data:{kind:'map-nodes', mapId, edits}, deleted:false, deleted_snapshot:null} : {data:null, deleted:true, deleted_snapshot:null};
  return cloudWriteCardOverride(`__cfg:map-nodes:${mapId}`, row);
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
function eng27PaintFort(side){ const t = hqTileEl(side); if(!t) return; paintArmorRow(t, armorRowHTML(castleArmorNow(side), 0, 0, 0)); const old = t.querySelector('.eng27-fort'); if(old) old.remove(); const h = eng27FortPipsHTML(side); if(h) t.insertAdjacentHTML('beforeend', h); }
function uiStickySave(page, obj){ try{ const all = uiStickyAll(); all[page] = uiStickyNoText(Object.assign({}, all[page] || {}, obj)); localStorage.setItem(UI_FILTERS_KEY, JSON.stringify(all)); }catch(e){} }
function animalGroupOf(a){ return a ? (ANIMAL_GROUPS[a] || String(a).split(' ').pop()) : ''; }
function animalSubtypeLabel(st){
  return ({ghost: TX('ui.subtype-ghost'), spirit: TX('ui.subtype-spirit'), elemental: TX('ui.subtype-elemental'), undead: TX('ui.subtype-undead'),
    construct: TX('ui.subtype-construct'), structure: TX('ui.subtype-structure'), fiend: TX('ui.subtype-fiend'), conjured: TX('ui.subtype-conjured'),
    plant: TX('ui.subtype-plant'), fungus: TX('ui.subtype-fungus'), mythic: TX('ui.subtype-mythic'), changeling: TX('ui.subtype-changeling'),
    were: TX('ui.subtype-were'), mutant: TX('ui.subtype-mutant'), glitch: TX('ui.subtype-glitch')})[st] || st;
}
function animalChipsHTML(d){
  const out = [];
  if(d && d.animal){
    const sp = (d.species || []).map(x=> x.toLowerCase());
    if(!/^(plant|fungus|structure)$/.test(d.subtype) && !sp.includes(d.animal) && !sp.includes('plant')) out.push(`<span class="cd-chip cd-animal" title="${escapeAttr(TX('ui.codex-animal-tip', {animal: d.animal}))}">🐾 ${escapeHtml(animalCap(d.animal))}</span>`);
    if(d.subtype && !sp.includes(d.subtype) && d.subtype !== d.rarity) out.push(`<span class="cd-chip cd-subtype" title="${escapeAttr(TX('ui.codex-subtype-tip', {subtype: animalSubtypeLabel(d.subtype), animal: d.animal}) + (d.subtype === 'undead' ? ' ' + TX('ui.eng26-undead-rule') : ''))}">${ANIMAL_SUBTYPE_ICON[d.subtype] || '✨'} ${escapeHtml(animalSubtypeLabel(d.subtype))}</span>`);
  }
  if(d && (d.subtype === 'undead' || (d.species || []).includes('Undead') || (d.effects || {}).undead  )) out.push(`<span class="cd-chip cd-undead-rule" title="${escapeAttr(TX('ui.eng26-undead-rule'))}">🧟 ${escapeHtml(TX('ui.eng26-undead-rule'))}</span>`);
  if(d && d.faction === 'base' && d.kind === 'baby' && d.rarity !== 'starter') out.push(`<span class="cd-chip cd-base" title="${escapeAttr(TX('ui.codex-base-tip'))}">🌰 ${escapeHtml(TX('ui.codex-base-chip'))}</span>`);
  return out;
}
function cardSeriesChipHTML(d){ const k = cardSeriesOf(d); return k ? `<span class="cd-chip cd-series" title="${escapeAttr(TX('ui.packs4c-chip-tip'))}">${escapeHtml(cardSeriesLabel(k))}</span>` : ''; }
function cardKindLabel(k){ return k === 'baby' ? TX('ui.ui13-kind-baby') : k === 'faction' ? TX('ui.ui13-kind-faction') : TX('ui.ui13-kind-base'); }
function cxTab(key, em, label){ const on = codexSubTab === key, l = _t(label);
  return `<button class="btn small cx-tab ${on ? 'primary' : ''}" data-codextab="${key}" aria-label="${escapeAttr(l)}" title="${escapeAttr(l)}"${on ? ' aria-current="page"' : ''}>${em}${on ? ` <span>${escapeHtml(l)}</span>` : ''}</button>`; }
function setFxLevel(l){
  try{ localStorage.setItem(FX_KEY, l); }catch(e){}
  applyFxLevel();
  try{ if(typeof battleWeather !== 'undefined' && battleWeather && !shadersEnabled()){ battleWeather.destroy(); battleWeather = null; } }catch(e){}
  try{ if(typeof ShaderM !== 'undefined' && ShaderM && !shadersEnabled() && ShaderM.destroyAll) ShaderM.destroyAll(); }catch(e){}
}
function codexStatsBoxHTML(n, body){
  return `<div class="codex-stats ${codexStatsOpen?'is-open':''}" id="codexStatsBox">
    <div class="section-divider group-header" style="margin-top:22px;"><span class="st-label">Codex Stats</span><span class="st-sub">Breakdowns across the ${n} cards in the Codex.</span>
      <button type="button" class="btn small ${codexStatsOpen?'ghost':''}" onclick="toggleCodexStats()" aria-expanded="${codexStatsOpen}">${codexStatsOpen ? 'Hide' : '📊 Reveal stats'}</button></div>
    ${codexStatsOpen ? body : ''}
  </div>`;
}
function codexLevelMode(){ try{ return localStorage.getItem(CODEX_LEVEL_KEY) === 'best' ? 'best' : 'base'; }catch(e){ return 'base'; } }
function u4MarkSelect(sel){ if(sel && sel.options && sel.options.length) sel.classList.toggle('u4-set', sel.selectedIndex > 0); }
function codexLadderHTML(defs){
  const have = new Set(Object.values(defs).filter(d=> !d.test).map(d=> d.rarity || 'common'));
  return `<div class="cx-ladder" role="group" aria-label="${escapeAttr(TX('ui.codex-all-rarities'))}">${RARITY_DEFS.filter(r=> !r.special && have.has(r.key)).map(r=> `<button type="button" class="cx-rung" data-rung="${r.key}" style="--g:${r.color}" aria-pressed="${codexFilter.rarity === r.key}" aria-label="${escapeAttr(r.label)}" title="${escapeAttr(r.label)}"><i class="cx-gem" aria-hidden="true"></i><span class="cx-rn" aria-hidden="true"></span><span class="cx-bar" aria-hidden="true"><b></b></span><span class="cx-rl">${escapeHtml(r.label)}</span></button>`).join('')}</div>`;
}
function codexLadderUpdate(defs, ids, visible){
  const row = document.querySelector('.cx-ladder'); if(!row) return;
  const tot = {}, own = {};
  ids.forEach(id=>{ const d = defs[id]; if(d.test || isHofVariant(d) || !visible(id)) return; const r = d.rarity || 'common'; tot[r] = (tot[r] | 0) + 1; if(!d.locked) own[r] = (own[r] | 0) + 1; });
  row.querySelectorAll('[data-rung]').forEach(b=>{ const k = b.dataset.rung, t = tot[k] | 0, o = own[k] | 0;
    b.querySelector('.cx-rn').textContent = o + '/' + t; b.querySelector('.cx-bar b').style.width = (t ? Math.round(100 * o / t) : 0) + '%';
    b.setAttribute('aria-pressed', codexFilter.rarity === k); b.setAttribute('aria-label', rarityLabelOf(k) + ' ' + o + '/' + t); b.classList.toggle('is-empty', !t); b.hidden = !t && codexFilter.rarity !== k; });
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
function ui18CardHasMystery(d, seenSet){ if(adminModeEnabled || !d) return false; const seen = seenSet || ui18SeenSkillKeys();
  return ui18CardSkillKeys(d).some(x=> !seen.has(x.key)); }
function codexShowCardsWithSkill(key){
  if(!key) return; codexFilter.skills = [key]; codexFilter.q = ''; codexPage = 0;
  try{ saveCodexFilters(); }catch(e){}
  codexSubTab = 'browse'; neKeepFiltersOnce = true;   renderCodex(); try{ codexPageTurn('back'); }catch(e){}
}
function taxIsA(d, T){ if(!d || !T) return false; if(TAXO) return TAXO.isA(d, T); return archetypesOf(d).includes(T) || (d.species||[]).includes(T); }
function txTypeGroups(defs){
  const list = Object.values(defs || {}).filter(d=> d && !d.test && !d.hallOfFame);
  const own = new Set(list.flatMap(d=> archetypesOf(d)));
  const names = new Set(own);
  if(TAXO){ const groups = new Set(Object.values(ANIMAL_GROUPS).map(g=> TAXO.key(g)));
    TAXO.parentNodes().forEach(n=>{ if(!groups.has(TAXO.key(n))) names.add(n); });
    list.forEach(d=> (d.species||[]).forEach(s=> names.add(TAXO.name(s)))); }
  const out = {habitats:[], animals:[], other:[]};
  const pre = TAXO ? list.map(d=> ({chg: TAXO.isChangeling(d), shape: TAXO.isShapeshifter(d), set: TAXO.typeSet(d)})) : null;
  const tc = n=> pre ? (()=>{ const kk = TAXO.key(n), st = kk === 'structure'; let c = 0; for(let i = 0; i < pre.length; i++){ const q = pre[i]; if(q.chg || (q.shape && st) || q.set.has(kk)) c++; } return c; })() : list.filter(d=> taxIsA(d, n)).length;
  [...names].filter(n=> n && n !== 'Misc').sort((a, b)=> a.localeCompare(b)).forEach(n=>{
    const k = tc(n); if(!k) return;
    const isNode = TAXO && (TAXO.PARENTS[TAXO.key(n)] || TAXO.parentNodes().includes(n));
    (TAXO && TAXO.isHabitat(n) ? out.habitats : isNode ? out.animals : out.other).push({name:n, n:k}); });
  return out;
}
function cfSortValue(key, id, d){
  if(key === 'cost') return Number(d.cost) || 0; if(key === 'wait') return Number(d.wait) || 0; if(key === 'attack') return Number(d.attack) || 0;
  if(key === 'health') return Number(d.health) || 0; if(key === 'rarity') return RARITY_TIER_BANDS.indexOf(d.rarity || 'common');
  if(key === 'level') return cardLevelForSort(id); if(key === 'br') return cardBR(id, d); return 0;
}
function cfActiveCount(f){ return [f.archetype, f.animal, f.phylum, f.rarity, f.mechLine, (f.skills||[]).length ? 1 : ''].filter(Boolean).length; }
function cfMatch(d, f){
  if(!d || !f) return true;
  if(f.archetype && !taxIsA(d, f.archetype)) return false;
  if(f.animal && animalGroupOf(d.animal) !== f.animal) return false;
  if(f.phylum && !phylumOf(d).split(' & ').includes(f.phylum)) return false;
  if(f.rarity && (d.rarity || 'common') !== f.rarity) return false;
  if(f.mechLine && inferMechanicLine(d) !== f.mechLine) return false;
  const sk = (f.skills || []).filter(k=> typeof k === 'string'); if(sk.length && (easterEggMasked(d) || !sk.every(k=> ui18CardMatchesPick(d, k)))) return false;
  return true;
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
function albumPaginate(groups, per, cols){
  const pages = [], rowsMax = Math.round(per / cols); let cur = null, used = 0;
  const mk = part=> ({parts:[part], sec:part.sec, ids:part.ids.slice(), all:part.all, cont:part.cont});
  groups.forEach(g=>{
    if(!g.ids.length){ if(!g.sec.bare) pages.push(mk({sec:g.sec, ids:[], all:g.all, cont:false})); cur = null; return; }
    for(let i = 0; i < g.ids.length; i += per){
      const part = {sec:g.sec, ids:g.ids.slice(i, i + per), all:g.all, cont:i > 0}, rows = Math.ceil(part.ids.length / cols);
      if(cur && used + rows + .5 <= rowsMax){ cur.parts.push(part); cur.ids.push(...part.ids); used += rows + .5; }
      else { cur = mk(part); pages.push(cur); used = rows; }
    }
  });
  return pages;
}
function codexDrawAlbum(gridEl, groups, tileFor, groupIds, keepPage){
  if(gridEl._cxMore){ try{ gridEl._cxMore(); }catch(e){} gridEl._cxMore = null; }
  const L = albumLayout(), pages = albumPaginate(groups, L.cols * L.rows, L.cols);
  const prev = codexAlbumState, firstId = keepPage && prev && prev.L.key !== L.key && prev.pages[codexPage] ? prev.pages[codexPage].ids[0] : null;
  if(!keepPage) codexPage = 0;
  if(firstId){ const i = pages.findIndex(p=> p.ids.includes(firstId)); if(i >= 0) codexPage = i; }
  codexAlbumState = {pages, L, tileFor, groupIds, groups, gridEl};
  codexWireGridClick(gridEl); codexWireSwipe(gridEl);
  albumDraw();
}
function codexPagerNavHTML(kind, first, per, total, sections){
  const last = Math.min(total, first + per);
  const label = last - first > 1 ? TX('ui.codex-pages-of', {n: first + 1, to: last, total}) : TX('ui.codex-page-of', {n: first + 1, total});
  const jump = sections && sections.length > 1 ? `<select class="pg-jump" data-pgjump aria-label="${escapeAttr(TX('ui.codex-go-to-section'))}"><option value="">${escapeHtml(TX('ui.codex-go-to-section'))}</option>${sections.map(s=> `<option value="${s.page}">${escapeHtml(s.label)}</option>`).join('')}</select>` : '';
  if(kind === 'album' && !jump && total <= per) return '';
  return `<div class="pg-info pg-info-${kind}"><span class="pg-of" aria-live="polite">${escapeHtml(label)}</span>${jump}</div>`;
}
function codexWireSwipe(el){
  if(!el || el._cxSwipe) return; el._cxSwipe = 1;
  let x0 = null, y0 = 0, t0 = 0;
  el.addEventListener('pointerdown', e=>{ if(!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return; if(e.target && e.target.closest && e.target.closest('input, select, textarea')) return; x0 = e.clientX; y0 = e.clientY; t0 = Date.now(); });
  el.addEventListener('pointercancel', ()=>{ x0 = null; });
  el.addEventListener('pointerup', e=>{ if(x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if(Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.5 && Date.now() - t0 < 900 && codexTurnFn){ codexSwipedAt = Date.now(); codexTurnFn(dx < 0 ? 1 : -1); } });
}
function saveBattlefieldBgOverride(v){ try{ localStorage.setItem(BATTLEFIELD_BG_KEY, v); }catch(e){} }
function triggerSpent(t, live, trs){
  if(!live) return false;
  if(t.on === 'onSpawn' || t.on === 'onPlay' || t.on === 'onDiscard') return true;
  if(t.on === 'onReady') return (live.wait|0) <= 0;
  if(t.once){ const i = trs.filter(x=> x.on === t.on).indexOf(t); return !!(live.firedOnce && live.firedOnce['once:' + t.on + ':' + i]); }
  return false;
}
function ui11BloomImpossible(bw, bopts){
  try{ if(!(bopts && bopts.live) || !matchState || matchState.over || bopts.live.inBloom || !bw || typeof bw !== 'object') return false;
    const when = (Array.isArray(bw.when) ? bw.when : [bw.when]).filter(Boolean); if(!when.length) return false;
    const can = k=> (k === 'tide' || k === 'ebb') ? !!matchHasTide(matchState) : true, oks = when.map(can);
    return bw.mode === 'or' ? !oks.some(Boolean) : !oks.every(Boolean);
  }catch(e){ return false; }
}
function en20RememberSpent(bopts){ try{ const lv = bopts && bopts.live; if(!lv || lv.uid == null) return false; const lc = currentCardByUidSafe(lv.uid); return !!((lc && lc.rememberSpent) || lv.rememberSpent); }catch(e){ return false; } }
function pips4Res(m, lv, res, k){ return pips4Eng(m, e=> !!e.resourceInFight(m.players, (lv && lv.pid) || 1, res)[k]); }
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
function cp1Prog(players, pid, c, k){ try{ const eng = matchState && matchState.engine; return eng && eng.pipProgress && players ? (eng.pipProgress(players, pid, c).find(x=> x.key === k) || null) : null; }catch(err){ return null; } }
function cp1HandPip(k, d, html){ try{ if(!CP1_COUNT.has(k) || !d || !matchState || matchState.over) return html; const r = cp1Prog(matchState.players, viewerHandPid(matchState), {defId: d.id, uid: -1}, k); if(!r) return html; const o = cp1Out(k, r);
  return `<span class="p2-pip p2-cnt ${o.on ? 'p2-on' : 'p2-off'}${o.inl ? ' p2-col' : ''}" data-p2="${k}" title="${escapeAttr(o.tip)}" aria-label="${escapeAttr(o.tip)}">${html.replace(/ (title|aria-label)="[^"]*"/g, '')}${o.inl ? `<b class="p2-n">${o.inl}</b>` : ''}</span>`; }catch(err){ return html; } }
function skillsByMapHTML(){
  const defs = getCardDefs(), skills = Registry.skills().filter(sd=> !sd.retired), seenMap = {}, order = [];
  const progress = (()=>{ try{ return loadConquestProgress(); }catch(e){ return {completed:[]}; } })();
  CONQUEST_MAPS.filter(m=> !m.reserved).forEach(m=>{
    const here = [];
    m.nodes.forEach(n=> Object.keys(n.deck||{}).forEach(id=>{ const d = defs[id]; if(!d || !d.effects) return;
      skills.forEach(sd=>{ if(seenMap[sd.key]) return; let v; try{ v = sd.get(d.effects); }catch(e){} if(v!==undefined && v!==false && v!==0){ seenMap[sd.key] = m.id; here.push(sd); } }); }));
    if(here.length) order.push({m, here});
  });
  const rows = order.map(({m, here})=>{
    const num = mapNumberOf(m.id), open = (()=>{ try{ return isMapUnlocked(m, progress); }catch(e){ return true; } })();
    const chips = here.map(sd=>{
      const hid = skillHiddenNow(sd.key), met = coachSeen.has('skill-'+sd.key) && !hid, icon = SKILL_ICON[sd.key] || '✨';
      if(hid) return open ? `<span class="sbm-chip" title="${escapeAttr(SKILL_Q_TIP)}">?</span>` : '';
      if(met){ const desc = (()=>{ try{ return skillText(sd, 1, {});   }catch(e){ return ''; } })(); return `<span class="sbm-chip is-met" title="${escapeAttr(desc)}">${icon} ${escapeHtml(sd.label)}</span>`; }
      return open ? `<span class="sbm-chip" title="You haven't met this one yet">${icon} ?</span>` : '';
    }).join('');
    const label = open ? escapeHtml(m.name || m.id) : 'Further along the road';
    return `<div class="sbm-row ${open ? '' : 'is-locked'}"><span class="sbm-map">${num!=null ? `<b>${m.sub ? num+'-A' : num}</b>` : ''} ${label}</span><span class="sbm-chips">${open ? chips : `<span class="sbm-chip"><b>${here.length}</b> <span>to find</span></span>`}</span></div>`;
  }).join('');
  return `<div class="panel sbm"><h3 class="ref-heading">Skills along the road</h3><p class="panel-sub">Where each skill first turns up. Hover one you've met to read it again.</p>${rows}</div>`;
}
function skillBookEntries(){
  const sig = skillBookSig();
  if(skillBookMemo && skillBookMemo.sig === sig) return skillBookMemo.list;
  const list = skillBookEntriesNow(); skillBookMemo = {sig, list}; return list;
}
function bookPaginate(heights, cap, gap, brk){
  const pages = []; let cur = [], h = 0;
  heights.forEach((x, i)=>{
    const add = (cur.length ? gap : 0) + x;
    if(cur.length && ((brk && brk[i]) || h + add > cap)){ pages.push(cur); cur = []; h = 0; }
    h += (cur.length ? gap : 0) + x; cur.push(i);
  });
  if(cur.length) pages.push(cur);
  return pages;
}
function mapFocusSet(mapId){ try{ if(mpIsSub(mapId)) return new Set(); const n = mapNumberOf(mapId); return new Set(n == null ? [] : mapFocusKeys(n)); }catch(e){ return new Set(); } }
function mapTableSet(mapId){ try{ if(mpIsSub(mapId)) return new Set(); const n = mapNumberOf(mapId), c = mapFocusCfg && mapFocusCfg[n]; return new Set(n == null ? [] : (Array.isArray(c) ? c : MAP_FOCUS_SKILLS[n] || [])); }catch(e){ return new Set(); } }
function bookFirstMapHTML(e){
  if(!skillMapsShown || !adminModeEnabled || e.ch !== 'sk' || e.hint) return '';
  const n = skillFirstMaps()[e.key];
  return `<small class="bk-firstmap">🗺️ ${escapeHtml(n == null ? TX('ui.ui52-first-map-none') : TX('ui.pg-map-n', {n}))}</small>`;
}
function bookEntryHTML(e, letter){
  const open = e.hint ? '' : ' role="button" tabindex="0" data-bkopen="' + escapeAttr(e.key || '') + '"', kind = bookKindOf(e);
  return `<article class="bk-entry${e.hint ? ' is-hint' : ''}${letter != null ? ' has-az' : ''}"${open}>${letter != null ? `<i class="bk-letter" aria-hidden="true">${escapeHtml(letter)}</i>` : ''}<div class="bk-ico" data-sk="${escapeAttr(e.key || '')}" aria-hidden="true">${e.icon || '?'}</div><div class="bk-txt"><h4>${skillNameHTML(e.key, e.name)}${legendaryTagHTML(e)  }${e.planned ? `<span class="bk-planned">${e.fav ? `<span class="bk-fav" aria-hidden="true">★</span> ` : ''}${escapeHtml(TX('ui.codexsk1-tag'))}</span>` : ''}${kind ? `<small class="bk-kind">${kind.icon} ${escapeHtml(kind.label())}</small>` : ''}${bookFirstMapHTML(e)}</h4><p>${e.html}</p></div></article>`;
}
function skillDetailsHTML(S){
  const e = S.e, defs = getCardDefs(), kind = bookKindOf(e);
  const chips = list=> list.map(x=> `<button type="button" class="chip sd-chip" data-bkopen="${escapeAttr(x.key)}">${x.icon} ${skillNameHTML(x.key, x.name)}</button>`).join('');
  const skTx = pre=>{ const k = pre + e.key; if(typeof BW_TEXT === 'undefined' || !BW_TEXT[k]) return '';
    const p = pre === 'ui.sklong-' && typeof skillLongText === 'function' && skillDefOf(e.key);
    return keywordizeHTML(escapeHtml(p ? skillLongText(p, S.values[0]) : TX(k, {n: S.values[0] || 'N'}))); };
  const long = skTx('ui.sklong-'), weak = skTx('ui.skweak-'), combo = skTx('ui.skcombo-'), line = h=> h ? `<p class="sd-line-tx">${h}</p>` : '';
  const sec = (title, body)=> body ? `<section class="sd-sec"><h3>${escapeHtml(title)}</h3>${body}</section>` : '';
  const tiles = ids=> ids.length ? `<div class="sd-cards">${ids.slice(0, SKILL_DETAIL_CARDS).map(id=> `<button type="button" class="sd-card" data-sdcard="${escapeAttr(id)}" aria-label="${escapeAttr(defs[id].name)}">${cardTileHTML(defs[id], {noDefid: true})}</button>`).join('')}</div>${ids.length > SKILL_DETAIL_CARDS ? `<small class="sd-more">+${ids.length - SKILL_DETAIL_CARDS}</small>` : ''}` : '';
  const facts = [kind ? `${kind.icon} ${kind.label()}` : '', S.delivery, S.values.length ? TX('ui.codex2-values', {v: S.values.join(' · ')}) : ''].filter(Boolean);
  const q = S.hidden ? `<span class="sd-q" title="${escapeAttr(TX('ui.codex2-unmet'))}" aria-label="${escapeAttr(TX('ui.codex2-unmet'))}">? ×${S.hidden}</span>` : '';
  return `<div class="sd" data-sdkey="${escapeAttr(e.key)}">
    <div class="sd-head"><span class="bk-ico" data-sk="${escapeAttr(e.key)}" aria-hidden="true">${e.icon}</span>${facts.length ? `<p class="sd-facts">${facts.map(f=> `<span>${escapeHtml(f)}</span>`).join('')}</p>` : ''}${legendaryTagHTML(e)}</div>
    <p class="sd-text">${long || e.html}</p>
    ${kind && kind.id === 'damage' ? `<details class="sd-key"><summary>${escapeHtml(TX('ui.codex-dmg-key-title'))}</summary><p>${escapeHtml(TX('ui.codex-dmg-key'))}</p></details>` : ''}
    ${sec(e.ch === 'st' ? TX('ui.codex2-answers') : TX('ui.codex3-weak'), line(weak) + (S.answers.length || S.hidden ? `<div class="sd-chips">${chips(S.answers)}${q}</div>` : ''))}
    ${sec(TX('ui.codex2-beats'), S.beats.length ? `<div class="sd-chips">${chips(S.beats)}</div>` : '')}
    ${sec(e.ch === 'st' ? TX('ui.codex2-applied') : TX('ui.codex2-combos'), line(combo) + (S.combos.length ? `<div class="sd-chips">${chips(S.combos)}</div>` : ''))}
    ${sec(TX('ui.ui54-cards'), tiles(S.cards))}
    ${sec(TX('ui.codex2-givers'), tiles(S.givers))}
    ${S.cards.length ? `<button type="button" class="btn small sd-show" data-bkskill="${escapeAttr(e.key)}">🔎 ${escapeHtml(TX('ui.book-show-cards'))}</button>` : ''}
  </div>`;
}
function skillDetailsWire(root){
  root.addEventListener('click', ev=>{
    const chip = ev.target.closest('[data-bkopen]'), card = ev.target.closest('[data-sdcard]'), show = ev.target.closest('[data-bkskill]');
    if(ev.target.closest('[data-cxclose]')) cxSideClose();
    else if(chip) openSkillDetails(chip.dataset.bkopen);
    else if(card){ bwSheetClose(); openCardDetail(card.dataset.sdcard, {generic:true}); }
    else if(show){ bwSheetClose(); cxSideClose(true); codexShowCardsWithSkill(show.dataset.bkskill); }
  });
}
function mcxStep(panel, d){ const S = mcxMaps(), i = S.mains.findIndex(m=> m.id === mcxCurrent(S)), m = S.mains[i + d]; if(m) mcxShow(panel, m.id, d); }
function mapCodexHTML(){
  mcxFirstMemo = null; const S = mcxMaps();
  return `<div class="panel mx-panel${fxAtLeast('med') && !reducedMotion() ? ' mx-anim' : ''}"><div class="mx-one">${mcxOneHTML(S)}</div></div>`;
}
function wireMapCodex(root){
  const panel = root.querySelector('.mx-panel'); if(!panel) return;
  mcxStripScroll(panel);
  codexWireSwipe(panel.querySelector('.mx-one'));
  codexTurnFn = d=>{ if(d === 'first' || d === 'last'){ const S = mcxMaps(), m = S.mains[d === 'first' ? 0 : S.mains.length - 1]; if(m) mcxShow(panel, m.id, d === 'first' ? -1 : 1); } else mcxStep(panel, d); };
  panel.addEventListener('click', ev=>{
    const chip = ev.target.closest('[data-mxcard]'); if(chip){ try{ openCardDetail(chip.getAttribute('data-mxcard'), {generic:true}); }catch(e){} return; }
    const step = ev.target.closest('[data-mxstep]'); if(step){ mcxStep(panel, +step.dataset.mxstep); return; }
    const go = ev.target.closest('[data-mxgo]'); if(go){ mcxShow(panel, go.dataset.mxgo, 1); return; }
    const btn = ev.target.closest('.mx-roll'); if(!btn) return;
    const el = btn.parentElement, id = el.getAttribute('data-mxs'), open = !el.classList.contains('is-open'), inner = el.querySelector(':scope > .mx-fold > .mx-in');
    if(open){ mcxOpen.add(id); if(!inner.firstChild){ const m = mpMapById(id.slice(2)); if(m) inner.innerHTML = mcxMapBody(m, mcxMaps()); } }
    else mcxOpen.delete(id);
    el.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', open);
    try{ if(typeof SoundKit !== 'undefined' && SoundKit.mapUnroll) SoundKit.mapUnroll(); }catch(e){}
  });
}
function renderDeletedTab(body){
  const entries = Object.values(liveTombstones).filter(t=>t.deletedSnapshot).sort((a,b)=> (b.deletedAt||'').localeCompare(a.deletedAt||''));
  body.innerHTML = `
    <div class="panel"><h2>🗑 Deleted</h2><p class="panel-sub">Any card removed from the live roster — restoring puts it back exactly as it was the moment it was deleted, whether it started life as a roster card or a custom one.</p>
      ${entries.length? `<div class="grid-view">${entries.map(t=>deletedTileHTML(t)).join('')}</div>` : '<div class="empty-hint">Nothing deleted yet.</div>'}
    </div>`;
  body.querySelectorAll('[data-restore]').forEach(btn=> btn.addEventListener('click', async ()=>{
    btn.disabled = true; btn.textContent = 'Restoring…';
    await restoreCard(btn.getAttribute('data-restore'));
    renderCodex();
  }));
}
function renderTxnsTab(body){
  body.innerHTML = `
    <div class="panel"><h2>🧾 Log</h2><p class="panel-sub">Every create, edit, delete, and restore made through the Codex editor, newest first. This view has no sign-in, so entries record what changed and when, not who made the change.</p>
      <div id="txnList" class="empty-hint">Loading…</div>
    </div>`;
  fetchTxns().then(txns=>{
    const list = document.getElementById('txnList');
    if(!list) return;
    if(!txns.length){ list.innerHTML = '<div class="empty-hint">No transactions logged yet.</div>'; return; }
    list.className = '';
    list.innerHTML = `<div class="battle-log" style="max-height:520px;">${txns.map(txnRowHTML).join('')}</div>`;
  });
}
function spawnerOrigin(ev){
  try{
    let el = null;
    if(ev.nearUid != null) el = boardCardEl(ev.nearUid);
    if(!el && ev.fromUid != null) el = boardCardEl(ev.fromUid);
    if(!el && ev.side) el = hqTileEl(ev.side);
    const r = el && el.getBoundingClientRect(); if(!r || !r.width) return null;
    return {x: r.left + r.width/2, y: r.top + r.height/2, rotate: Math.random()*16 - 8, kind: ev.kind === 'bulwark' ? 'rise' : 'spawn'  };
  }catch(e){ return null; }
}
function cardUsageStats(defId){
  if(!isSignedIn()) return {available:false, reason:'signedout'};
  if(matchHistoryList===null) return {available:false, reason:'loading'};
  if(!matchHistoryList.length) return {available:false, reason:'empty'};
  let timesPlayed=0, matchesWith=0, winsWith=0, totalWins=0;
  matchHistoryList.forEach(row=>{
    if(row.result==='win') totalWins++;
    const plays = (row.log||[]).filter(ev=>ev.type==='play' && ev.side===1 && ev.defId===defId);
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
function addCardStats(add){
  if(!add || !Object.keys(add).length) return;
  const store = loadCardStats();
  Object.keys(add).forEach(id=>{ const a = add[id], cur = Array.isArray(store[id]) ? store[id].slice() : [];
    for(let i = 0; i < a.length; i++) cur[i] = (Number(cur[i]) || 0) + (Number(a[i]) || 0);
    store[id] = cardStatsTrim(cur); });
  try{ localStorage.setItem(CARD_STATS_KEY, JSON.stringify(store)); }catch(e){}
}
function recordCardStatsForMatch(m){
  if(!m || m._cardStatsDone) return; m._cardStatsDone = true;
  const lists = m._csEv || []; m._csEv = null;
  if(m.mode === 'sandbox' || m.mode === 'rogue'   || m.fxLib || m.testKit || m.adminTest) return;
  const side = (m.mode === 'liveRanked' && m.liveMySeat === 2) ? 'B' : 'A', stats = m.stats;
  cardStatsLater(()=> addCardStats(tallyCardStats(side, stats, lists)));
}
function card2LevelsHTML(v){
  if(v.kind !== 'card' || !(v.hi > v.lo)) return '';
  let out = ''; for(let L = v.lo; L <= v.hi; L++) out += `<button type="button" data-cdlv="${L}" aria-pressed="${L === v.level}" aria-label="${escapeAttr(TX('ui.nf-copy-level', {n: L}))}">${L}</button>`;
  return `<div class="c2-levels" role="group" aria-label="${escapeAttr(TX('ui.card2-levels'))}"><span aria-hidden="true">${escapeHtml(TX('ui.card2-levels'))}</span>${out}</div>`;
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
function packPoolOptionsHTML(sel){
  const packs = getShopPacks(), pools = [...new Set(packs.map(p=> p.pool||1).concat([11, sel]))].filter(n=> n !== WORLD1_POOL  ).sort((a,b)=> a-b);
  const next = Math.max(...pools) + 1;
  return pools.map(n=>{ const names = n === 11 ? ['Factions pool: faction rewards, in no pack']   : packs.filter(p=> (p.pool||1)===n).map(p=> p.name); return `<option value="${n}" ${n===sel?'selected':''}>Pool ${n}${names.length ? ': ' + escapeHtml(names.join(', ')) : ' (no pack uses it yet)'}</option>`; }).join('') + `<option value="${next}">Pool ${next} (new)</option>`;
}
function cdpNotObtainableText(d){ try{ if(isBasicPackSource(cardSourceOf(d)) && !basicPackTierOf(d)) return '⛔ ' + TX('ui.pk1-not-in-pack'); }catch(e){} return '⛔ Not obtainable: no source yet. Pick one above.'; }
function cardMapListsOf(c){
  const id = c.derivedFrom || c.id, out = [];
  try{ const picked = (loc)=>{ const e = ui37Picks && ui37Picks[loc]; return e ? ui37Ent(loc) : null; };
    const inMain = (loc, list)=>{ const p = picked(loc); return p ? p.yes.includes(id) && !p.no.includes(id) : list.includes(id); };
    Object.keys((MAP_POOLS_BASE || {}).maps || {}).concat(Object.keys(mapPoolEdits || {})).filter((t, i, a)=> a.indexOf(t) === i).forEach(top=>{
      const e = mpEntry(top), add = (loc, kind)=>{ if(packListSkipped(mpMapById(loc))) return; const n = mapUnlockNumberOf(loc); if(n != null) out.push({loc, kind, n}); };
      if(inMain(top, e.cards)) add(top, ''); if(e.special.includes(id)) add(top, 'special'); Object.keys(e.submaps).forEach(sm=>{ if(inMain(sm, e.submaps[sm])) add(sm, 'side'); }); });
  }catch(e){ return []; }
  return out.sort((a, b)=> a.n - b.n || (a.kind > b.kind ? 1 : -1));
}
function ceRefreshMapChips(kind){
  if(kind === 'status' || typeof editingCard === 'undefined' || !editingCard) return;
  const box = document.getElementById('ceMapChips'); if(!box || !box.closest('#editorOverlay')) return;
  const t = document.createElement('template'); let h = cardFirstMapHTML(editingCard).trim(); try{ h = EmojiStyle.htmlBlock(h); }catch(e){}   t.innerHTML = h; const nb = t.content.firstElementChild; if(!nb) return;
  box.replaceWith(nb); ceBindMapChips(nb);
}
function cardOtherMapsHTML(list){
  return list.map(o=>{ const m = mpMapById(o.loc); if(!m) return '';
    return `<button type="button" class="btn small ghost ui52-first-map is-also" data-ui52-map="${escapeAttr(m.id)}" title="${escapeAttr(TX('ui.maplist1-also-tip'))}">${escapeHtml(TX('ui.pg-map-n', {n: o.n}))} · ${escapeHtml((m.icon ? m.icon + ' ' : '') + m.name)}${o.kind ? ' (' + escapeHtml(TX(o.kind === 'side' ? 'ui.maplist1-side' : 'ui.maplist1-special')) + ')' : ''}</button>`; }).join('');
}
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
function readTriggerRow(row){
  const on = readOnValue(row);
  const pick = row.querySelector('[data-t="do"]').value, whatEl = row.querySelector('[data-t="doWhat"]');
  const t = {on, do: pick[0] === '@' ? (whatEl ? whatEl.value : 'buff') : pick};
  if(pick === '@gain') t.who = 'self'; else if(pick === '@grant') t.who = 'ally';
  const amountEl = row.querySelector('[data-t="amount"]');
  if(amountEl && amountEl.value!=='') t.amount = Number(amountEl.value);
  const amtModeEl = row.querySelector('[data-t="amtMode"]');
  if(amtModeEl && amtModeEl.value!=='custom') t.amount = amtModeEl.value;
  const amount2El = row.querySelector('[data-t="amount2"]');
  if(amount2El && amount2El.value!=='') t.amount2 = Number(amount2El.value);
  const nameMatchEl = row.querySelector('[data-t="nameMatch"]');
  if(nameMatchEl && nameMatchEl.value.trim()) t.nameMatch = nameMatchEl.value.trim();
  const matchModeEl = row.querySelector('[data-t="matchMode"]');
  if(matchModeEl) t.matchMode = matchModeEl.value;
  const filterArchEl = row.querySelector('[data-t="filterArchetype"]');
  if(filterArchEl && filterArchEl.value) t.filterArchetype = filterArchEl.value;
  Object.keys(TRIG_PARAMS[on] || {}).forEach(f=>{ const el = row.querySelector(`[data-t="${f}"]`); if(el && el.value) t[f] = /^\d+$/.test(el.value) ? Number(el.value) : el.value; });
  const whileWaitingEl = row.querySelector('[data-t="whileWaiting"]');
  if(whileWaitingEl && whileWaitingEl.checked) t.whileWaiting = true;
  { const x = row.querySelector('[data-t="times"]'); if(x && Number(x.value) > 1) t.times = Math.min(8, Math.floor(Number(x.value))); }
  const countEl = row.querySelector('[data-t="count"]');
  if(countEl && countEl.value!=='') t.count = Number(countEl.value)||1;
  const dmgEl = row.querySelector('[data-t="dmgType"]');
  if(dmgEl) t.dmgType = dmgEl.value;
  if(row.querySelector('[data-t="musterWho"]')){ const g = f=>{ const x = row.querySelector(`[data-t="${f}"]`); return x ? x.value : ''; }, fit = {}; if(g('musterWho')) t.who = 'enemy';
    Object.keys(MUSTER_NUMS).forEach(k=>{ const op = g('fit-' + k); if(op) fit[k] = op + Math.max(0, Math.floor(Number(g('fitn-' + k)) || 0)); }); ['type', 'skill'].forEach(k=>{ if(g('fit-' + k)) fit[k] = g('fit-' + k); });
    if(Object.keys(fit).length) t.fit = fit; if(t.count === 1) delete t.count; }
  const resourceEl = row.querySelector('[data-t="resource"]');
  if(resourceEl) t.resource = resourceEl.value;
  { const tk = row.querySelector('[data-t="tileKind"]'); if(tk) t.kind = tk.value; }
  const whoEl = pick === '@gain' ? null : row.querySelector('[data-t="who"]');
  if(whoEl) t.who = whoEl.value;
  const subEl = pick === '@gain' ? null : row.querySelector('[data-t="sub"]');
  if(subEl) t.sub = subEl.value;
  const targetsEl = row.querySelector('[data-t="targets"]');
  if(targetsEl && Number(targetsEl.value) > 1 && t.who !== 'self' && t.sub !== 'all') t.targets = Math.min(8, Math.floor(Number(targetsEl.value)));
  { const g = row.querySelector('[data-t="grantSkill"]'), n = row.querySelector('[data-t="grantN"]'); if(g && g.value){ t.skill = g.value; t[g.value] = n ? Math.max(1, Number(n.value) || 1) : true; } }
  const defIdEl = row.querySelector('[data-t="defId"]');
  if(defIdEl && defIdEl.value.trim()) t.defId = defIdEl.value.trim();
  { const brEl = row.querySelector('[data-t="bramble"]'); if(brEl && brEl.checked && EN6_BRAMBLE_ACTS.includes(t.do)) t.bramble = true; }
  ['withPoison', 'withBleed'].forEach(f=>{ const x = row.querySelector(`[data-t="${f}"]`); if(x && x.checked && EN7_TIP_ACTS.includes(t.do)) t[f] = true; });
  const costEl = row.querySelector('[data-t="cost"]');
  if(costEl && costEl.value) t.cost = costEl.value;
  return t;
}
function rewardCountSpan(n){
  return `<span class="reward-count" data-target="${n}">+${n}</span>`;
}
function saveClaimedAchievements(){ try{ localStorage.setItem('bramblewood_arena_achievements', JSON.stringify(Array.from(myClaimedAchievements))); }catch(e){} }
function ui36AchvCardCount(def){ return achievementFactionCards(def.id) + (Array.isArray(def.cardIds) ? def.cardIds.length : 0); }
async function cloudSignOut(){
  if(sbClient){ try{ await sbClient.auth.signOut({scope:'local'}); }catch(e){} }
  try{ Object.keys(localStorage).filter(k=> /^sb-.*-auth-token/.test(k)).forEach(k=> localStorage.removeItem(k)); }catch(e){}
  resetCloudIdentity();
  refreshAuthGateUI();
}
async function signOutAndSwitch(){
  const real = isSignedIn();
  await cloudSignOut();
  if(real){ try{ Object.keys(localStorage).filter(k=> /^(bramblewood|bw_)/.test(k) && !DEVICE_SETTING_KEYS.test(k)).forEach(k=> localStorage.removeItem(k)); sessionStorage.clear(); }catch(e){} }
  location.reload();
}
function cloudShardsRefused(error){ return !!error && error.code !== 'PGRST204' && error.code !== '42703' && /raid_shards/i.test(error.message || '') && !/could not find|column/i.test(error.message || ''); }
async function sync2ReadBeforeSpend(ids){
  try{ if(!(sbClient && isSignedIn() && cloudSyncSettled() && cloudCopiesColumn !== false && copyModelReady && ids && ids.length)) return;
    const read = sync2BeforePush(ids).catch(()=> false); let late = true;
    await Promise.race([read.then(()=>{ late = false; }), new Promise(r=> setTimeout(r, SYNC2_SPEND_WAIT_MS))]);
    if(late) read.then(ok=>{ if(ok && typeof cloudPushCardLevels === 'function') cloudPushCardLevels(); }); }catch(e){}
}
function deckSyncTomb(id, now){ if(!id) return; const t = deckSyncRead(deckSyncKey(DECK_SYNC_TOMBS_KEY)); t[id] = now || Date.now(); deckSyncWrite(deckSyncKey(DECK_SYNC_TOMBS_KEY), t); }
async function gsiHandleCredential(response, rawNonce){
  if(!sbClient) throw new Error('Cloud sync is not available right now.');
  if(!response || !response.credential) throw new Error('Google did not send a sign-in. Try again.');
  cloudAuthBusyAdd(1);
  try{
    const { data, error } = await sbClient.auth.signInWithIdToken({ provider: 'google', token: response.credential, nonce: rawNonce });
    if(error) throw error;
    const user = data && (data.user || (data.session && data.session.user));
    if(user && cloudSyncSettledUid !== user.id) await applySessionIdentity(user);
    else if(cloudIdentityJob) await cloudIdentityJob;
    cloudReady = true;
  } finally { cloudAuthBusyAdd(-1); }
}
function userHasPasswordIdentity(){
  try{ const u = cloudSessionUser; return !!(u && (u.identities||[]).some(i=>i.provider==='email')); }catch(e){ return true; }
}
function openAuthGateModal(reason, opts){
  const overlay = document.getElementById('authGateOverlay');
  if(!overlay) { if(authGatePendingAction){ const fn=authGatePendingAction; authGatePendingAction=null; fn(); } return; }
  overlay.innerHTML = authGateModalHTML(reason, opts);
  overlay.hidden = false;
  wireAuthGateModal();
}
function econPayAll(src, obj){ const o = {}; Object.keys(obj || {}).forEach(k=>{ o[k] = typeof obj[k] === 'number' && ECON_HALVED_KINDS.indexOf(k) >= 0 ? econPay(src, k, obj[k]) : obj[k]; }); return o; }
function blossomLossPay(winPay, dealt, maxHp){ if(!(dealt > 0) || !(maxHp > 0) || !(winPay > 0)) return 0; return Math.max(1, Math.round(winPay * BRAMBLE_LOSS_SHARE * Math.min(1, dealt / maxHp))); }
function staminaLockedBy(where){ const i = STAMINA_ORDER.indexOf(where); for(let j = 0; j < i; j++){ const w = STAMINA_ORDER[j]; if(placeStamina(w) < STAMINA_PLACES[w].costs.length) return w; } return null; }
function staminaPanelHTML(where){
  const P = STAMINA_PLACES[where]; if(!P) return '';
  const k = placeStamina(where), steps = P.costs.length, full = k >= steps, lock = staminaLockedBy(where), c = staminaCost(where);
  const blurb = {nest:'Rest in the down of the Nest: +5 max Energy a step, from 20 up to 30.', forge:'Temper your stamina at the Forge: +5 max Energy a step, from 30 up to 50.', tavern:'A hearty meal at the Tavern: +2 max Energy a step, from 50 up to 60.'}[where];
  const done = {nest:'Done: 30 from the Nest. The Forge takes it to 50.', forge:'Done: 50 from the Forge. The Tavern takes it to 60.', tavern:'Done: 60. More will come from elsewhere.'}[where];
  return `<section class="stamina-panel" aria-label="Max Energy"><h3>⚡ Max Energy <b>${energyMax()}</b></h3>
    <p>${blurb}</p>
    <div class="wp-stam-row"><span class="wp-stam-pips" role="img" aria-label="${k} of ${steps}">${Array.from({length: steps}, (_, i)=> `<i class="${i < k ? 'on' : ''}"></i>`).join('')}</span>
    ${full ? `<small>${done}</small>` : lock ? `<small>Raise it to ${STAMINA_PLACES[lock].to} in the ${STAMINA_PLACES[lock].label} first.</small>` : `<button type="button" class="btn small primary" data-stamina-buy="${where}" ${staminaAffordable(c) ? '' : 'aria-disabled="true"'}>Raise to ${energyMax() + P.each}${btnCostHTML(c)}</button>`}</div></section>`;
}
function staminaReady(where){ const P = STAMINA_PLACES[where]; if(!P || placeStamina(where) >= P.costs.length || staminaLockedBy(where)) return false; return staminaAffordable(staminaCost(where)); }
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
function facilityTabsHTML(place, current, tabs){
  return `<div class="facility-tabs" role="tablist" aria-label="${escapeAttr(place)}">${tabs.map(([k, label])=> `<button type="button" role="tab" class="chip facility-tab ${current === k ? 'on' : ''} ${k === 'upgrades' && facilityUpgradeState(place).ready ? 'has-ready' : ''}" data-facility-tab="${escapeAttr(place)}:${k}" aria-selected="${current === k}">${escapeHtml(label)}</button>`).join('')}</div>`;
}
function openFacilityUpgrades(place){
  if(place === 'forge'){ forgeMode = 'facility'; codexSubTab = 'forge'; switchTab('codex'); }
  else if(place === 'nest'){ nestTab = 'upgrades'; switchTab('nest'); }
  else if(place === 'tavern'){ tavernTab = 'upgrades'; openTavern(); }
}
function wireStamina(root, rerender){ root.querySelectorAll('[data-stamina-buy]').forEach(b=> b.onclick = ()=>{ const where = b.dataset.staminaBuy, from = energyMax(), r = buyStamina(where);
  if(r === 'ok'){ showToast(TX('toast.max-energy-is-now', {energyMax: energyMax()}), 'ok'); if(where !== 'forge') try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){} try{ refreshEnergyHud(); }catch(e){} rerender();
    if(where === 'forge') energyForgeCelebrate(from, energyMax()); }
  else if(r === 'cost'){ showToast(TX('toast.not-enough-to-raise-it-yet'), 'warn'); denyShake(b); } }); }
function energyForgeCelebrate(from, to){
  const panel = document.querySelector('#forgeUpgradesTab .stamina-panel') || document.querySelector('#view-forge .stamina-panel');
  const calm = reducedMotion() || !fxAtLeast('med') || !hasGsap();
  const sound = (n, ...a)=>{ try{ if(typeof SoundKit[n] === 'function') SoundKit[n](...a); }catch(e){} };
  if(!panel || !window.FX || !FX.D || !FX.D.energyForge){ sound('unlockChime'); return Promise.resolve(); }
  const hud = ['energyPill', 'energyPillPlay'].map(k=> document.getElementById(k)).find(e=> e && e.offsetParent) || null;
  const play = ()=>{ try{ return FX.D.energyForge(panel, {from, to, max: STAMINA_PLACES.tavern.to, calm, hud, sound, label: TX('ui.nf-energy-forged', {n: to})}) || Promise.resolve(); }catch(e){ sound('unlockChime'); return Promise.resolve(); } };
  if(calm || typeof forgeCentreStage !== 'function') return play();
  return forgeCentreStage(play, {el: panel, hold: 450});
}
function buyEnergyUpgrade(){
  if(!energyUpgradesReady()) return 'none';
  const c = energyUpgradeCost(); if((myCurrencies.gold||0) < c) return 'cost';
  myCurrencies.gold -= c; saveCurrencies();
  try{ localStorage.setItem(ENERGY_UPGRADES_KEY, String(energyUpgradesBought() + 1)); }catch(e){}
  return 'ok';
}
function energyNextStepText(){ const w = STAMINA_ORDER.find(x=> placeStamina(x) < STAMINA_PLACES[x].costs.length); if(!w) return 'Max Energy 60: more will come later.';
  const P = STAMINA_PLACES[w]; return `The ${P.label} raises max Energy from ${P.from} to ${P.to}.`; }
function ui17SetInfiniteEnergy(on){
  if(on && !adminAllowed()) return false;
  try{ localStorage.setItem(UI17_INF_ENERGY_KEY, on ? '1' : '0'); }catch(e){}
  try{ refreshEnergyHud(); refreshEnergyButtons(); }catch(e){}
  return true;
}
function energyCapsules(){ try{ return Number(localStorage.getItem(ENERGY_CAPSULE_KEY)) || 0; }catch(e){ return 0; } }
function freeEnergyClaimedToday(){ try{ return localStorage.getItem(FREE_ENERGY_KEY) === todayKey(); }catch(e){ return false; } }
function openEnergyPanel(anchor){
  closeEnergyPanel();
  const s = settleEnergy(), isAdmin = adminModeEnabled || (typeof cloudCardAdmin!=='undefined' && cloudCardAdmin) || (typeof adminAllowed==='function' && adminAllowed()), claimed = freeEnergyClaimedToday();
  const pop = document.createElement('div'); pop.className = 'energy-panel'; pop.id = 'energyPanel'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Energy');
  const capN = energyCapsules(), capTip = capN ? TX('ui.rw4-capsules', {n: capN}) + ' · ' + TX('ui.rw4-capsule-each', {n: ENERGY_CAPSULE_AMOUNT}) : '';
  pop.innerHTML = `<b class="ep-count" title="${escapeAttr(energyNextStepText())}">⚡ ${s.ui17Inf ? '∞'   : `${s.current}/${energyMax()}`}</b><small>Refills 1 every ${Math.round(ENERGY_REGEN_MS/60000)} minutes. Fights cost 1–5.</small>
    <div class="ep-row"><button type="button" class="btn primary small" id="epFree" ${claimed ? 'disabled' : ''}>${claimed ? 'Free Energy claimed today' : `+${FREE_ENERGY_AMOUNT} free Energy`}</button>${capN ? `<button type="button" class="btn small ep-cap-btn" id="epCapsule" title="${escapeAttr(capTip)}" aria-label="${escapeAttr(capTip + ' · ' + TX('ui.rw4-use'))}"><span aria-hidden="true">🔋×${capN}</span> ${escapeHtml(TX('ui.rw4-use'))}</button>` : ''}</div>
    ${isAdmin ? `<div class="ep-admin" role="group" aria-label="Admin Energy controls"><span class="ep-admin-h">🚨 Admin</span>
      <div class="ep-admin-row"><button type="button" class="btn small" data-ep="-5" aria-label="Take 5 Energy">−5</button><button type="button" class="btn small" data-ep="-1" aria-label="Take 1 Energy">−1</button><button type="button" class="btn small" data-ep="1" aria-label="Give 1 Energy">+1</button><button type="button" class="btn small" data-ep="5" aria-label="Give 5 Energy">+5</button></div>
      <div class="ep-admin-row"><button type="button" class="btn small" data-ep="empty">Empty</button><button type="button" class="btn small primary" id="epRefill">Fill</button><input type="number" min="0" max="999" class="w-60" id="epSet" value="${s.current}" aria-label="Set Energy"><button type="button" class="btn small" data-ep="set">Set</button></div>
      <div class="ep-admin-row"><button type="button" class="btn small" data-ep="tick">Next refill now</button></div>
      ${adminAllowed() ? `<label class="ep-admin-row ui17-inf-row"><input type="checkbox" id="epInfinite" ${ui17InfEnergyStored() ? 'checked' : ''} ${adminModeEnabled ? '' : 'disabled'}> ${escapeHtml(TX('ui.ui17-inf-energy'))}</label>` : ''  }</div>` : ''}`;
  document.body.appendChild(pop);
  const r = anchor.getBoundingClientRect(), w = Math.min(isAdmin ? 290 : 260, innerWidth - 24);
  pop.style.width = w + 'px'; pop.style.top = Math.min(innerHeight - (isAdmin ? 290 : 160), r.bottom + 8) + 'px'; pop.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width/2 - w/2)) + 'px';
  const done = msg=>{ refreshEnergyHud(); try{ refreshEnergyButtons(); }catch(e){} closeEnergyPanel(); showToast(msg, 'ok'); };
  const fb = pop.querySelector('#epFree'); if(fb) fb.onclick = ()=>{ if(freeEnergyClaimedToday()) return; const st = settleEnergy(); st.current += FREE_ENERGY_AMOUNT; saveEnergyState(st); try{ localStorage.setItem(FREE_ENERGY_KEY, todayKey()); }catch(e){} try{ SoundKit.energyRefill(); }catch(e){} done(`⚡ +${FREE_ENERGY_AMOUNT} Energy. Come back tomorrow for more.`); };
  const cb = pop.querySelector('#epCapsule'); if(cb) cb.onclick = ()=>{ const from = cb.getBoundingClientRect(); if(useEnergyCapsule()){ try{ SoundKit.energyRefill(); }catch(e){} done(`🔋 +${ENERGY_CAPSULE_AMOUNT} Energy from a capsule.`); try{ ui2EnergyZap(from); }catch(e){} } };
  pop.addEventListener('click', e=>{ const b = e.target.closest && e.target.closest('#epFree:not([disabled]), #epCapsule'); if(b) try{ fxHook('energyRefill', b.id === 'epCapsule' ? ENERGY_CAPSULE_AMOUNT : FREE_ENERGY_AMOUNT, b.id, b.getBoundingClientRect()); }catch(_){} }, true);
  const inf = pop.querySelector('#epInfinite'); if(inf) inf.onchange = ()=>{ ui17SetInfiniteEnergy(inf.checked); const head = pop.querySelector('.ep-count'); const st = settleEnergy(); if(head) head.textContent = st.ui17Inf ? '⚡ ∞' : `⚡ ${st.current}/${energyMax()}`; };
  const rb = pop.querySelector('#epRefill'); if(rb) rb.onclick = ()=>{ const st = settleEnergy(); st.current = Math.max(st.current, energyMax()); saveEnergyState(st); done('⚡ Energy full.'); };
  pop.querySelectorAll('[data-ep]').forEach(b=> b.onclick = ()=>{
    const st = settleEnergy(), k = b.dataset.ep;
    if(k === 'empty') st.current = 0;
    else if(k === 'set'){ const v = Math.max(0, Math.min(999, Math.round(Number((pop.querySelector('#epSet')||{}).value)||0))); st.current = v; }
    else if(k === 'tick'){ st.current += 1; st.lastRegenAt = Date.now(); }
    else st.current = Math.max(0, st.current + (Number(k)||0));
    saveEnergyState(st); refreshEnergyHud(); try{ refreshEnergyButtons(); }catch(e){}
    const head = pop.querySelector('.ep-count'); if(head) head.textContent = `⚡ ${st.current}/${energyMax()}`;   const inp = pop.querySelector('#epSet'); if(inp) inp.value = st.current;
  });
  setTimeout(()=> document.addEventListener('pointerdown', closeEnergyPanelOutside, true), 0);
}
function formatEnergyCountdown(ms){
  const total = Math.ceil(ms/1000);
  const m = Math.floor(total/60), sec = total%60;
  return `${m}:${String(sec).padStart(2,'0')}`;
}
function msUntilNextRaidPointTick(){
  const RM = raidTicketModel(); if(!RM) return null; settleRaidPoints();
  return RM.nextTicketIn(raidTicketBox(), Date.now(), {cap: RAID_POINTS_MAX, regenMs: RAID_POINTS_REGEN_MS});
}
function nextPrestigeTier(defId){
  const cur = getCardPrestige(defId);
  return cur<PRESTIGE_TIERS.length ? PRESTIGE_TIERS[cur] : null;
}
function maybeOpenPitching(){
  const held = loadPitchHeld(); if(!pitchingUnlocked()) return;
  if(!held.length) return;
  try{ localStorage.removeItem(PITCH_HELD_KEY); }catch(e){}
  held.forEach(h=>{ try{ unlockCardForPlayer(h.id, h.source || 'reward'); }catch(e){} });
  const defs = getCardDefs();
  held.forEach(h=>{ const d = defs[h.id]; if(d && swapEligibleDef(d)) try{ queueDeckSwap({id:h.id, forced:true, teach:'lumber'}); }catch(e){} });
}
function leaderRuleScript(haveAny){ return {lines:[{who:'traveller', text:LEADER_RULE_TEXT},
  {who:'traveller', text: haveAny ? TX('tutorial.you-have-one-already-tap-it') : TX('tutorial.you-don-t-have-one-yet')}]}; }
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
function pl1LeaderLessonWaitSave(id){ try{ if(id) localStorage.setItem(PL1_LEADER_LESSON_KEY, id); else localStorage.removeItem(PL1_LEADER_LESSON_KEY); }catch(e){} }
function copyPaidLevels(id, c){ return Math.max(0, copyLevel(id, c) - copyBaseLevelOf(id)); }
function bestCopyIdx(id){ const o = copyOrder(id); return o.length ? o[0] : -1; }
function copyIndexByUid(id, uid){ const a = myCardCopies[id] || []; if(uid){ const i = a.findIndex(c=> c && c.uid === uid); if(i >= 0) return i; } return bestCopyIdx(id); }
function copyByUid(id, uid){ const i = copyIndexByUid(id, uid); return i >= 0 ? myCardCopies[id][i] : null; }
function copiesBeyondCap(owned, cap){ return Math.max(0, (owned | 0) - Math.max(1, cap | 0)); }
function fuseAllCountFor(id, cap){ if(isFactionPoolDef(getCardDefs()[id])) return 0;   const a = myCardCopies[id] || []; return Math.min(copySpareIdx(id).length, copiesBeyondCap(a.length, cap)); }
function copyFinishClass(d, copy){
  const p3 = p3WornFinish(d, copy); if(p3) return p3;
  if(!copy || !copy.foil) return '';
  return copy.finish && copy.finish !== 'auto' ? 'is-holo holo-' + copy.finish + (copy.finish === 'cosmos' ? ' holo-starlight' : '') : holoClass(d);
}
function disenchantValue(d, copy){ const base = DISENCHANT_DUST[cardRarityTier(d)] || DISENCHANT_DUST.common; return Math.max(1, Math.round(base * (1 + copyTreatmentBonus(d, copy)))); }
function disenchantableCopies(id, keepUid){
  const d = getCardDefs()[id], copies = myCardCopies[id] || [];
  if(!d || copies.length < 2 || !canDisenchantCard(d)) return [];
  if(myCardPrestige[id]) return [];
  const extra = copiesBeyondCap(copies.length, maxCopiesForRarity(d.rarity)); if(!extra) return [];
  if(!copyModelOn()){ const keepIdx = Math.max(0, copies.findIndex(c=> c && (c.shiny || c.foil))); return copies.map((c, i)=> i).filter(i=> i !== keepIdx && !(copies[i].shiny || copies[i].foil || copies[i].skin)).slice(0, extra); }
  copyModelSync(id);
  return copySpareIdx(id, keepUid ? copyIndexByUid(id, keepUid) : -1).slice(0, extra);
}
function meltCard(id, uid){
  const v = meltCardValue(id, uid); if(!v) return null;
  const drop = new Set(disenchantableCopies(id, v.uid));
  myCardCopies[id] = (myCardCopies[id]||[]).filter((x, i)=> !drop.has(i));
  delete myForgeCredit[id]; saveForgeCredit(); { const c = copyByUid(id, v.uid); if(c) delete c.free; } setCopyLevel(id, v.uid, v.base);
  try{ invalidateCardDefs(); }catch(e){}
  grantCurrency('dust', v.dust); if(v.gold) grantCurrency('gold', v.gold); saveCurrencies();
  return v;
}
function setAdminMode(on){
  if(on && !adminAllowed()){ try{ showToast('Admin tools need an admin account.', 'warn'); }catch(e){} adminModeEnabled = false; syncTestRules(); try{ c13SyncAdminSubMaps(); }catch(e){} return; }
  const was = adminModeEnabled; adminModeEnabled = !!on;
  try{ localStorage.setItem(ADMIN_MODE_KEY, adminModeEnabled?'1':'0'); }catch(e){}
  syncTestRules();
  try{ c13SyncAdminSubMaps(); }catch(e){}
  bwAdminWarm();
  if(was !== adminModeEnabled){ try{ document.body.classList.toggle('is-admin', adminModeEnabled); }catch(e){}
    try{ const cd = document.getElementById('cdCloseXBtn'); if(cd) cd.click(); }catch(e){}
    try{ if(!adminModeEnabled) codexShowUnseen = false; }catch(e){}
    try{ if(!matchState && typeof switchTab === 'function' && currentTab) switchTab(currentTab); }catch(e){} }
}
function setTestRule(k, on){
  const s = testRulesStored(); s[k] = !!on; try{ localStorage.setItem('bramblewood_test_rules_v1', JSON.stringify(s)); }catch(e){}
  syncTestRules();
  try{ const r = TEST_RULE_DEFS.find(x=> x.key === k); showToast(`${r ? r.icon + ' ' + r.name : k} (test) ${testRuleOn(k) ? 'on' : 'off'}.`, 'ok'); }catch(e){}
  try{ if(typeof matchState !== 'undefined' && matchState && typeof renderHUD === 'function') renderHUD(); }catch(e){}
}
function isEventCard(d){ return !!(d && (/^event/.test(d.rarity||'') || (d.source && d.source.kind==='event'))); }
function levelUpCostRaw(currentLevel, defId){
  if((currentLevel||0) <= 0 && typeof MATERIA_MOTE !== 'undefined') return {dust: MATERIA_MOTE.dust, gold: MATERIA_MOTE.gold, mote:true};
  const L = Math.max(1, Math.min(9, currentLevel||0)), k = levelCostMult(defId), dust = FORGE_STEP_DUST[L];
  return {dust: Math.round(dust * k), gold: Math.round(dust * 2 / 3 * k)};
}
function forgeSpentOn(defId, toLevel){ const d = forgeBaseDef(defId), from = cardBaseLevel(d); let dust = 0, gold = 0; for(let L = from; L < Math.min(10, toLevel); L++){ const c = levelUpCostRaw(L, defId); dust += c.dust; gold += c.gold; } if(toLevel > 10){ const lb = forgeSpentOn(defId, 10); dust += lb.dust * LIMIT_BREAK_COST_MULT; gold += lb.gold * LIMIT_BREAK_COST_MULT; } return {dust, gold}; }
function noteDuplicateFed(id){ myDupsFed[id] = (myDupsFed[id]|0) + 1; try{ localStorage.setItem(DUPS_FED_KEY, JSON.stringify(myDupsFed)); }catch(e){} }
function forgeCopyLevel(defId, uid){ if(copyModelOn() && (myCardCopies[defId] || []).length){ copyModelSync(defId); return copyLevel(defId, copyByUid(defId, uid)); } return getCardLevel(defId); }
function playerMapReach(){ try{ const p = loadConquestProgress(); let hi = 0; mainConquestMaps().forEach(m=>{ if(!m.reserved && !m.endless   && isMapUnlocked(m, p)){ const n = mapNumberOf(m.id); if(n != null && n > hi) hi = n; } }); return hi; }catch(e){ return 999; } }
function limitBreakCard(defId, uid){
  const st = limitBreakState(defId, uid); if(!st.ok) return false;
  const c = st.cost; myCurrencies.dust -= c.dust; myCurrencies.gold -= c.gold; saveCurrencies();
  if(c.credit.dust || c.credit.gold) spendForgeCredit(defId, c.credit, uid);
  forgeSetCopyLevel(defId, uid, LIMIT_BREAK_LEVEL);
  try{ logTxn({action:'limitBreak', cardId:defId, cardName:(getCardDefs()[defId]||{}).name, source:'Forge limit break', before:10, after:LIMIT_BREAK_LEVEL}); }catch(e){}
  return true;
}
function levelUpCost(currentLevel, defId, uid){
  const raw = levelUpCostRaw(currentLevel, defId), cr = forgeCreditOf(defId, uid);
  return {dust: Math.max(0, raw.dust - cr.dust), gold: Math.max(0, raw.gold - cr.gold), mats: levelUpMats(currentLevel, defId), raw, credit: {dust: Math.min(cr.dust, raw.dust), gold: Math.min(cr.gold, raw.gold)}};
}
function forgeSetCopyLevel(defId, uid, L){
  if(copyModelOn()){ if(!(myCardCopies[defId] || []).length) materializeCopies(defId, 1); if(setCopyLevel(defId, uid, L)) return true; }
  myCardLevels[defId] = L; saveCardLevels(); return true;
}
function openForgeTierEditor(){
  let ov = document.getElementById('forgeTierEditOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'forgeTierEditOverlay'; ov.className = 'modal-overlay std-deck-overlay'; document.body.appendChild(ov); }
  const rows = FORGE_TIERS.filter(t=> t.cost).map(t=> `<tr><th scope="row">${t.tier}. ${escapeHtml(t.name)}</th>${['gold','dust','strange','map'].map(k=> `<td><input type="number" min="0" class="w-60" data-ft="${t.tier}" data-k="${k}" value="${k==='gold'||k==='dust' ? t.cost[k] : (t[k]||0)}" aria-label="${escapeAttr(t.name + ' ' + k)}"></td>`).join('')}</tr>`).join('');
  ov.innerHTML = `<div class="modal" role="dialog" aria-labelledby="ftTitle" style="max-width:620px">
    <div class="modal-head-row"><h2 id="ftTitle">🏭 Forge tier prices</h2><button class="modal-close-btn" id="ftClose" aria-label="Close">✕</button></div>
    <div style="overflow-x:auto"><table class="ft-table"><thead><tr><th>Tier</th><th>🪙 Gold</th><th>✨ Dust</th><th>🔮 Strange</th><th>🗺️ Map</th></tr></thead><tbody>${rows}</tbody></table></div>
    <div class="auth-actions"><button type="button" class="btn" id="ftReset">Reset to defaults</button><button type="button" class="btn primary" id="ftSave">Save for everyone</button></div></div>`;
  ov.hidden = false;
  const close = ()=>{ ov.hidden = true; ov.innerHTML = ''; };
  const save = async ed=>{ try{ localStorage.setItem(FORGE_TIER_EDITS_KEY, JSON.stringify(ed)); }catch(e){} applyForgeTierEdits(ed); close(); try{ renderForge(); }catch(e){}
    const ok = await cloudWriteCardOverride('__cfg:forge-tiers', Object.keys(ed).length ? {data:{kind:'forge-tiers', edits: ed}, deleted:false, deleted_snapshot:null} : {data:null, deleted:true, deleted_snapshot:null});
    showToast(ok ? '🏭 Forge prices saved and published.' : '🏭 Forge prices saved in this browser. Sign in as an admin to publish them.', ok ? 'ok' : 'warn'); };
  ov.querySelector('#ftClose').onclick = close;
  ov.querySelector('#ftReset').onclick = ()=> save({});
  ov.querySelector('#ftSave').onclick = ()=>{ const ed = {}; ov.querySelectorAll('[data-ft]').forEach(i=>{ (ed[i.dataset.ft] = ed[i.dataset.ft] || {})[i.dataset.k] = Math.max(0, Math.round(+i.value || 0)); }); save(ed); };
}
function forgeRarityOK(defId){
  if(adminModeEnabled) return true;
  const d = getCardDefs()[defId] || {}, band = RARITY_TIER_BANDS.indexOf(d.rarity || 'common');
  return band <= RARITY_TIER_BANDS.indexOf(forgeTierInfo().upTo);
}
function forgeUpgradeHTML(){
  const cur = forgeTierInfo(), next = FORGE_TIERS[cur.tier], c = canUpgradeForge();
  const rarName = k=> ((RARITY_DEFS.find(r=> r.key===k)||{}).label || k);
  return `<div class="forge-upgrade" role="group" aria-label="Forge upgrade">
    ${
''}
    <div class="fu-now" title="${escapeAttr(cur.name + ': tempers to Lv ' + cur.cap + ', cards up to ' + rarName(cur.upTo))}"><b>🏭 Forge</b> <small>Tier ${cur.tier}</small></div>
    ${next ? `<div class="fu-next"><span>Next: <b>${escapeHtml(next.name)}</b>, Lv ${next.cap} and up to ${escapeHtml(rarName(next.upTo))}</span>
      ${c.why === 'map' ? `<span class="fu-gate">🗺️ ${mapLockText(next.map, `Opens at Map ${next.map}`)  }</span>` : ''}
      <button type="button" class="btn small primary" id="forgeUpgradeBtn" ${c.ok ? '' : 'aria-disabled="true"'}>⬆️ Upgrade the Forge${btnCostHTML(Object.assign({}, next.cost, next.metal ? {metal: next.metal} : {})  , next.strange ? [{icon:'🔮', need:next.strange, have:ownedCount('strange-materia'), label:strangeMateriaSourceText()}] : [])}</button></div>` : `<div class="fu-next"><span>Fully upgraded. 🔥</span></div>`}
    ${adminModeEnabled ? `<button type="button" class="btn small ghost" id="forgeTierEditBtn">✏️ Edit tier prices</button>` : ''}
  </div>`;
}
function saveMyCharacter(){ if(deckDraftActive()) return markDeckDirty(); try{ localStorage.setItem('bramblewood_arena_character', myCharacterId); }catch(e){} if(typeof syncActiveDeckFromGlobals==='function') syncActiveDeckFromGlobals(); }
function castleLevelUpCost(L, id){
  const raw = castleLevelUpCostRaw(L, id), out = {blossoms: Math.round(raw.dust * BRAMBLE_COST.blossomsPerDust), dust: Math.round(raw.dust * BRAMBLE_COST.normalShare), gold: Math.round(raw.gold * BRAMBLE_COST.normalShare)};
  if(raw.mats) out.mats = raw.mats; return out;
}
function castleLevelUpCostRaw(L, id){
  L = Math.max(0, Math.min(CASTLE_LIMIT_MAX - 1, L|0));
  const ch = id && CHARACTER_DEFS[id], r = (ch && ch.rarity) || 'common', k = LEVEL_COST_MULT[r] || LEVEL_COST_MULT[(RARITY_DEFS.find(x=> x.key===r) || {}).as] || 1;
  if(L >= CASTLE_MAX_LEVEL){ const f = 4 * (1 + (L - CASTLE_MAX_LEVEL) * 0.25); return {dust: Math.round((15 + 9*12) * k * f), gold: Math.round((10 + 9*8) * k * f), mats: castleLevelMats(L)}; }
  const step = L < 10 ? L : L - 10, f = L < 10 ? 1 : 3;
  return {dust: Math.round((15 + step*12) * k * f), gold: Math.round((10 + step*8) * k * f)};
}
function addCastleDuplicate(id, n){ const d = loadJSONKey(CASTLE_DUPS_KEY); d[id] = ((d[id])|0) + (n||1); try{ localStorage.setItem(CASTLE_DUPS_KEY, JSON.stringify(d)); }catch(e){} }
function castleCreditMigrate(){
  const cr = loadJSONKey(CASTLE_CREDIT_KEY); let ch = false;
  Object.keys(cr).forEach(id=>{ const c = cr[id]; if(!c || c.v === 2) return; ch = true;
    cr[id] = {v: 2, blossoms: Math.round((c.dust|0) * BRAMBLE_COST.blossomsPerDust), dust: Math.round((c.dust|0) * BRAMBLE_COST.normalShare), gold: Math.round((c.gold|0) * BRAMBLE_COST.normalShare)}; });
  if(ch) try{ localStorage.setItem(CASTLE_CREDIT_KEY, JSON.stringify(cr)); }catch(e){}
  return cr;
}
function castleCreditOf(id){ const c = castleCreditMigrate()[id] || {}; return {blossoms: c.blossoms|0, dust: c.dust|0, gold: c.gold|0}; }
function castleCreditSave(id, c){ const cr = castleCreditMigrate(); cr[id] = {v: 2, blossoms: Math.max(0, c.blossoms|0), dust: Math.max(0, c.dust|0), gold: Math.max(0, c.gold|0)}; try{ localStorage.setItem(CASTLE_CREDIT_KEY, JSON.stringify(cr)); }catch(e){} }
function castleNetCost(L, id){ const c = castleLevelUpCost(L, id), cr = castleCreditOf(id), b = c.blossoms || 0, cb = cr.blossoms || 0;
  return Object.assign({}, c, {blossoms: Math.max(0, b - cb), dust: Math.max(0, c.dust - (cr.dust||0)), gold: Math.max(0, c.gold - (cr.gold||0)), credit:{blossoms: Math.min(cb, b), dust: Math.min(cr.dust||0, c.dust), gold: Math.min(cr.gold||0, c.gold)}}); }
function fuseAllDuplicates(){
  const out = {count:0, cards:0, dust:0};
  if(!copyModelOn()) return out;
  Object.keys(myCardCopies||{}).forEach(id=>{ const d = getCardDefs()[id]; if(!d || d.token) return; copyModelSync(id); let n = fuseAllCountFor(id, maxCopiesForRarity(d.rarity)), fed = 0;
    const uid = (myCardCopies[id][bestCopyIdx(id)] || {}).uid;
    while(n-- > 0){ const v = feedDuplicate(id, uid); if(!v) break; fed++; out.dust += v.dust; }
    if(fed){ out.count += fed; out.cards++; } });
  return out;
}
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
function deckIsLegal(d){ return !!d && deckTotal(d.counts||{}) === DECK_SIZE; }
function restoreMainDeck(){ if(mainDeckId && activeDeckId !== mainDeckId && myDecks.find(d=> d.id===mainDeckId)) switchActiveDeck(mainDeckId); }
function deckSlotMapGate(step){ if(!step || !step.map || adminModeEnabled) return null; const m = mainConquestMaps().find(x=> mapNumberOf(x.id) === step.map); return m && conquestMapCleared(m.id) ? null : step.map; }
function heroXpToNext(L){ return Math.round(10 + 1.5*L + 0.04*L*L); }
function heroLevelFromXp(xp){ let L = 1, left = xp; while(L < HERO_MAX_LEVEL && left >= heroXpToNext(L)){ left -= heroXpToNext(L); L++; } return {level:L, into:left, need: L < HERO_MAX_LEVEL ? heroXpToNext(L) : 0}; }
function heroXpSections(L){ const need = heroXpToNext(L), a = Math.round(need / 3); return {need, battle: a, materia: a, either: need - 2 * a}; }
function heroPointsForLevel(L){ return (L-1) + 3*Math.floor(L/10); }
function heroSkillDef(key){ return [...PASSIVE_DEFS, ...ACTIVE_PRESETS].find(p=> p.key===key); }
function heroRarityForLevel(L){ let r = 'common'; HERO_RARITY_STEPS.forEach(([at, k])=>{ if(L >= at) r = k; }); return r; }
function statKeyFor(side, defId){ return side + '|' + defId; }
function materiaStore(){
  if(!myMateria){ myMateria = {}; try{ if(typeof myHero!=='undefined' && myHero && myHero.materia) Object.assign(myMateria, myHero.materia); }catch(e){} saveMateria(); }
  return myMateria;
}
function gemEnchant(k){ const p = gemParts(k).filter(x=> ENCHANTS[x]); if(!p.length) return null;
  const o = {atk:0, hp:0}; p.forEach(x=>{ const e = ENCHANTS[x]; o.atk += e.atk || 0; o.hp += e.hp || 0; if(e.fx) o.fx = Object.assign({}, o.fx || {}, e.fx); }); return o; }
function gemFuse(kind){ if(gemFuseProblem(kind)) return null; if(!socketPay(GEM_FUSE_COST)) return null;
  const st = materiaStore(); st[kind] -= 2; st[kind + '2'] = (st[kind + '2'] || 0) + 1; saveMateria(); return {kind, into: kind + '2'}; }
function socketCost(d, what){ const t = ((typeof UPGRADE_COSTS !== 'undefined' && UPGRADE_COSTS.materiaSocket) || {})[socketRankOf(d)], c = t && t[what];
  return {dust: c ? Math.max(0, c.dust|0) : 0, gold: c ? Math.max(0, c.gold|0) : 0}; }
function publicDeck(counts){ const out = Object.assign({}, counts||{}); delete out[HERO_ID]; return out; }
function deckPreviewPillsHTML(d){
  const defs = getCardDefs();
  const castle = CHARACTER_DEFS[d.characterId] || CHARACTER_DEFS.castle;
  const leader = d.leaderId && defs[d.leaderId];
  const total = deckTotal(d.counts||{});
  return `<div class="deck-preview-pills">
    <span class="deck-pill deck-pill-castle" title="Bramble">${castle?castle.icon:'🏰'} ${escapeHtml(castle?castle.name:'Bramble')}</span>
    <span class="deck-pill deck-pill-leader" title="Leader">👑 ${leader?escapeHtml(leader.name):'No Leader'}</span>
    <span class="deck-pill deck-pill-count ${total===DECK_SIZE?'ok':''}" title="Deck size">🃏 ${total}/${DECK_SIZE}</span>
    <span class="deck-pill deck-pill-level" title="Battle rating: card rarity × level; the leader counts double.">⚔ Rating ${mainDeckLevel(d.counts||{}, d.leaderId)}</span>
  </div>`;
}
function mapParRating(mapNo){ return 12 * Math.pow((400/1.4)/12, (Math.max(1, mapNo) - 1) / 19); }
function mainDeckLevel(counts, leaderId){
  if(copyModelOn()){ const defs = getCardDefs(); let t = 0;
    Object.keys(counts||{}).forEach(id=>{ const n = counts[id]|0, d = defs[String(id).split('~')[0]]; if(n <= 0 || !d) return; const w = ratingWeightOf(d);
      const ls = (myCardCopies[id]||[]).length ? deckCopyLevels(id, n) : null; for(let k = 0; k < n; k++) t += w * ratingLevelFactor(ls ? ls[k] : getCardLevel(id)); });
    if(leaderId && defs[leaderId]) t += 2 * ratingWeightOf(defs[leaderId]) * ratingLevelFactor(getCardLevel(leaderId));
    return Math.max(0, Math.round(t)); }
  return deckLevelFrom(counts, id=> getCardLevel(id), leaderId ? [leaderId] : []);
}
function deckPowerLevel(counts, leaderId){
  if(typeof BramblewoodAutobattle==='undefined') return 0;
  return BramblewoodAutobattle.deckLevelOf(getCardDefs(), counts, id=> Math.max(1, (myCardLevels||{})[id]||0), leaderId ? [leaderId] : []);
}
function clearMyProfile(){ try{ localStorage.removeItem('bramblewood_arena_profile'); }catch(e){} myProfile = null; }
function renderPlayerSubTab(body){
  const defs = getCardDefs();
  const archetypes = [...new Set(getDraftableIds().flatMap(id=>archetypesOf(defs[id])))].sort();
  body.innerHTML = `
    <div class="panel deckbuilder-panel">
      ${deckHeroBannerHTML()}
      ${''  }
      <div class="de-deck">
      <div class="deck-count-row"><p class="panel-sub deck-count-line"><span id="myDeckSizeBadge">${deckSizeBadgeHTML(myDeckCounts)}</span></p><button type="button" class="btn small" id="deckSwapBtn">⇄ ${escapeHtml(TX('ui.deck2-suggest'))}</button><button type="button" class="btn small ghost" id="deckAllBtn" aria-pressed="false" aria-label="${escapeAttr(TX('ui.editor-whole-deck'))}" title="${escapeAttr(TX('ui.editor-whole-deck'))}">▾</button>${deckDraftOn ? deckSaveBarHTML() : ''}</div>
      <div class="deck-list-mini" id="myDeckList"></div>
      </div>
      <div class="de-pool">
      <div class="codex-toolbar deck-toolbar">
        <input data-text-filter autocomplete="off" id="deckSearch" type="search" placeholder="🔍 ${escapeAttr(TX('ui.deck2-add-cards'))}" aria-label="${escapeAttr(TX('ui.deck2-add-cards'))}">
        ${cfBarHTML(deckCfState, 'dk', defs)  }
        <select id="deckKindFilter"><option value="">All kinds</option><option>Structure</option><option>Unit</option></select>
        <select id="deckLevelFilter" title="Card level — levels only show while this filter is on"><option value="">Any level</option><option value="1">Lv 1+</option><option value="3">Lv 3+</option><option value="5">Lv 5+</option><option value="10">Lv 10+</option><option value="sort">Sort by level</option></select>
        ${ui35DeckViewBarHTML()  }
        ${neShiftHintHTML()  }
      </div>
      <div class="pool-grid" id="myDeckPool"></div>
      </div>
    </div>
`;
  { const pn = document.getElementById('dkPanel'); if(pn){ pn.prepend(document.getElementById('dkSort'), document.getElementById('dkSortDir')); pn.append(...body.querySelectorAll('#deckKindFilter, #deckLevelFilter, .ui35-view, #neShiftHint')); } }
  stickyControls('camp', ['deckSearch', 'deckKindFilter', 'deckLevelFilter']);
  renderMyDeckPanels();
  wireCardTileFlourish(body);
  body.querySelectorAll('.char-card').forEach(el=> el.addEventListener('click', ()=>{
    myCharacterId = el.getAttribute('data-charid'); saveMyCharacter();
    refreshDeckHeroBanner();
    body.querySelectorAll('.char-card').forEach(c=> c.classList.toggle('selected', c.getAttribute('data-charid')===myCharacterId));
  }));
  cfWire(body, deckCfState, 'dk', ()=>{ deckCfSave(); renderMyDeckPanels(); });
  body.querySelectorAll('[data-ui35-view]').forEach(b=> b.addEventListener('click', ()=>{ ui35SetDeckView(b.getAttribute('data-ui35-view')); body.querySelectorAll('[data-ui35-view]').forEach(x=> x.setAttribute('aria-pressed', String(x.getAttribute('data-ui35-view') === deckCardView))); renderMyDeckPanels(); }));
  document.getElementById('deckSearch').addEventListener('input', renderMyDeckPanels);
  document.getElementById('deckKindFilter').addEventListener('change', renderMyDeckPanels);
  document.getElementById('deckLevelFilter').addEventListener('change', renderMyDeckPanels);
  { const sh = document.getElementById('neShiftHint'); if(sh) sh.addEventListener('click', ()=>{ neShowLimits = !neShowLimits; sh.classList.toggle('is-on', neShowLimits); sh.setAttribute('aria-pressed', neShowLimits); const pool = document.getElementById('myDeckPool'); if(pool) pool.classList.toggle('ne-show-limits', neShowLimits); }); }
  document.getElementById('deckAllBtn').addEventListener('click', e=> e.currentTarget.setAttribute('aria-pressed', document.getElementById('myDeckList').classList.toggle('is-all')));
  document.getElementById('deckSwapBtn').addEventListener('click', ()=> openDeckSwapSheet(null));
  wireDeckTop();
  wireDeckListDrop();
}
function loadGauntletStreak(){ try{ return Number(localStorage.getItem(GAUNTLET_STREAK_KEY))||0; }catch(e){ return 0; } }
function loadGauntletBest(){ try{ return Number(localStorage.getItem(GAUNTLET_BEST_KEY))||0; }catch(e){ return 0; } }
function clearDungeonRun(){ try{ localStorage.removeItem(DUNGEON_RUN_KEY); }catch(e){} }
function cancelLiveRankedQueue(){
  liveQueueing = false; pollLiveQueue.fails = 0;
  if(liveQueuePollTimer){ clearTimeout(liveQueuePollTimer); liveQueuePollTimer = null; }
  if(sbClient) sbClient.rpc('cancel_ranked_queue', {}).then(()=>{}, ()=>{});
  renderArenaSubTabIfOpen();
}
function liveDeckErrors(deck, leader){ return Ghosts ? Ghosts.validateDeck(getCardDefs(), liveKnownDeck(deck), leader ? [leader] : [], true) : []; }
function liveCopyOkOrWarn(counts){ const t = liveCopyProblemText(counts); if(t) showToast(t, 'warn'); return !t; }
function liveQueueDeckOk(){
  if(deckTotal(myDeckCounts)!==DECK_SIZE){ showToast(TX('toast.your-main-deck-has-cards-it-2', {v1: deckTotal(myDeckCounts), DECK_SIZE}), 'warn'); return false; }
  return deckRankOkOrWarn(myDeckCounts, deckLeaderIds()) && liveCopyOkOrWarn(myDeckCounts);
}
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
function handlePeerAbandoned(){
  const m = matchState;
  if(!m || m.mode!=='liveRanked' || m.over) return;
  showToast(TX('dialog.your-opponent-left-the-match'), 'warn');
  cleanupLiveMatch();
  matchState = null;
  renderPlay();
}
function liveTakeRating(m, r){
  if(m.liveRankAfter) return;
  m.liveRatingDelta = Math.round(r - myRating); myRating = r; saveRatingLocal(); m.liveRankAfter = rankForRating(myRating);
}
function liveResultRefresh(m){ try{ const el = matchState === m && document.querySelector('.winloss-card .live-result'); if(el) el.outerHTML = liveResultHTML(m); }catch(e){} }
async function liveDispute(m){
  if(matchState !== m || m.over || m.liveReported) return;
  const d = await liveDisputeSend(m);
  if(matchState !== m) return;
  showToast(d && d.status === 'done' && !d.winner_id ? TX('toast.secrev3-disputed') : TX('dialog.your-opponent-left-the-match'), 'warn');
  cleanupLiveMatch(); matchState = null; renderPlay();
}
function saveAsyncRun(r){ try{ if(r) localStorage.setItem(ASYNC_RUN_KEY, JSON.stringify(r)); else localStorage.removeItem(ASYNC_RUN_KEY); }catch(e){} }
function asyncStagePool(stage){
  const rec = loadAsyncGhosts().filter(g=> g.owner!==myGhostOwnerId());
  return Ghosts.buildStagePool(getCardDefs(), stage, rec, Date.now());
}
function asyncRunSummaryHTML(){
  if(!Ghosts) return '';
  const run = loadAsyncRun();
  const stage = run ? run.wins : 0;
  const pool = asyncStagePool(stage);
  return `<span class="async-run-line">${run ? `Run: <b>${run.wins}W–${run.losses}L</b> · Stage ${stage+1}/${Ghosts.ASYNC.MAX_WINS}` : `New run · up to ${Ghosts.ASYNC.MAX_WINS} wins, ${Ghosts.ASYNC.MAX_LOSSES} losses ends it`} · ${pool.active} decks at this stage</span>`;
}
function expeditionSaveChanged(k){ try{ const f = typeof SYNC3_RELOAD !== 'undefined' && SYNC3_RELOAD[k]; if(f) f(); }catch(e){}   try{ if(typeof BramblewoodRogue !== 'undefined' && k === BramblewoodRogue.KEY && typeof expeditionOnSaveChanged === 'function') expeditionOnSaveChanged(); }catch(e){} }
function dlgHeld(){ stackSync(); return stackBusy(); }
function speakerFor(who){
  if(DIALOGUE_SPEAKERS[who]) return DIALOGUE_SPEAKERS[who];
  const defs = getCardDefs(), w = String(who||'').trim(), lw = w.toLowerCase();
  const id = defs[w] ? w : defs[lw] ? lw : Object.keys(defs).find(k=> (defs[k].name||'').toLowerCase() === lw);
  return id ? {name: defs[id].name, card: id, icon: defs[id].icon || '💬'} : {name: w || '…', icon:'💬'};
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
function storyStageRun(script){ const out = []; for(const l of (script && script.lines) || []){ if(l.options || l.act || l.goto || l.label) break; out.push(l); } return out; }
function bossBanterId(){ const base = dialogueScript('boss_banter'); if(!base) return null; if(factionVoice() !== 'aurelia') return 'boss_banter';
  const swap = {shieldback:'aurelia', swiftpaw:'vesper'}; DIALOGUES['boss_banter@birds'] = Object.assign({}, base, {lines: base.lines.map(l=> Object.assign({}, l, {who: swap[l.who] || l.who}))}); return 'boss_banter@birds'; }
function s1lWho(w){ return factionVoice() === 'aurelia' ? ({shieldback:'aurelia', swiftpaw:'vesper'}[w] || w) : w; }
async function s1lWhenFree(map, hold){ for(let i = 0; i < 75; i++){ if(currentTab !== 'play' || playSubTab !== 'conquest' || conquestSelectedMap !== map.id) return false; if(hold && hold()) i--; else if(!s1lBusy()) return true; await sleep(400); } return false; }
async function s1lPlay(map, rows, o){
  if(s1lRun) return; s1lRun = true;
  try{ for(const grp of [rows.filter(r=> r[4]), rows.filter(r=> !r[4])]){ if(!grp.length) continue;
      if(!(o && o.now) && !(await s1lWhenFree(map))) return;
      const ok = grp.filter(r=>{ const t = s1lTx(r[0]); return t && t.indexOf('ui.s1l-') !== 0; });
      if(!ok.length) continue;
      const id = 's1l:' + ok.map(r=> r[0]).join(','); DIALOGUES[id] = {lines: ok.map(r=> ({who: s1lWho(r[1]), text: s1lTx(r[0])}))};
      const res = await playDialogue(id, {force:true, stage: !!grp[0][4]});
      if(res && !res.interrupted) ok.forEach(r=> setDialogueFlag('s1l:' + r[0], true)); else return; } }
  finally{ s1lRun = false; }
}
function storyResultsHTML(m){
  try{ if(!m || !m.over || !m.conquestNode || m.conquestNode.mapId !== 'mf' || m.conquestNode.nodeId !== '1-5' || (m.winner !== 1 && m.winner !== 2)) return '';
    if(m._s1lRes == null){ const fk = m.winner === 1 ? 'win' : 'loss'; m._s1lRes = '';
      if(!s1lSeen('res:' + fk)){ setDialogueFlag('s1l:res:' + fk, true);
        m._s1lRes = (m.winner === 1 ? ['bw', 'bh'] : ['bl']).map(k=>{ const sp = speakerFor(k === 'bh' ? 'hedgehog' : 'thistle-baron'); return `<div class="s1l-chip">${speakerPortraitHTML(sp)}<div><b>${escapeHtml(sp.name)}</b><span>${escapeHtml(s1lTx(k))}</span></div></div>`; }).join(''); } }
    return m._s1lRes ? `<div class="s1l-res" role="note">${m._s1lRes}</div>` : ''; }catch(e){ return ''; }
}
function storyTwoHold(){ try{ return packRevealBusy() || !!(pl1XpPending && Date.now() - pl1XpPending.at < 15000) || dopaQ.length > 0 || !!(window.FX && FX.V && FX.V.dopaState && FX.V.dopaState().open)   || !!document.querySelector('.pl1-xp-float, .fxf-lvlh, #deckSwapOverlay')  ; }catch(e){ return false; } }
function mapLockText(n, chartedText){ return mapIsCharted(n) ? chartedText : UNCHARTED_LOCK; }
function unlockFeature(key){ const u = loadUnlocks() || {unlocked:{}}; u.unlocked[key] = true; saveUnlocks(u); try{ nav3Sync(); }catch(e){} }
function decorGateNote(map, key, fallback){
  if(!decorEditing()) return '';
  const a0 = decorAfter(map.id, key, fallback), a = Array.isArray(a0) ? a0[a0.length - 1] : a0, n = a && map.nodes.find(x=> x.key === a);
  return n ? ` · appears after ${skirmishCode(map.id, a) || a} ${n.name}` : ' · always there';
}
function mapTapGate(el, ms){
  if(!el) return true; const now = Date.now();
  if(el._tapUntil && now < el._tapUntil) return false;
  el._tapUntil = now + (ms || 2600); return true;
}
function fadeNewBang(el){
  if(!el) return; el.classList.remove('is-new');
  el.querySelectorAll('.map-spot-new').forEach(b=>{ b.classList.add('is-fading'); setTimeout(()=> b.remove(), 450); });
}
function mapCampfireHTML(){
  return `<span class="map-campfire" style="left:11%; top:16%;" aria-hidden="true"><i class="mcf-glow"></i><b class="mcf-fire">🔥</b><span class="mcf-logs"></span>${Array.from({length:7}, (_, k)=> `<i class="mcf-spark" style="--sx:${(k*13)%22 - 11}px; animation-delay:${(k*0.37).toFixed(2)}s; animation-duration:${(1.6 + (k%3)*0.45).toFixed(2)}s"></i>`).join('')}</span>`;
}
function enterSubMap(id, el, body){
  const sm = CONQUEST_MAPS.find(m=> m.id===id); if(!sm || !isMapUnlocked(sm, loadConquestProgress())) return;
  try{ setDialogueFlag('submap_seen:'+id, true); }catch(e){}
  abandonMapLayoutEdit();
  const mainEl = document.getElementById('conquestMain');
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go = ()=>{ if(UIP1_JUNGLE_MAPS.has(id)) try{ uip1Zoom('jungle'); }catch(e){}   conquestSelectedMap = id; conquestSelectedNodeKey = null; conquestSubZoom = reduce ? null : 'in'; renderConquestSubTab(body); };
  if(!mainEl || reduce || !mainEl.animate || !el) return go();
  const mr = mainEl.getBoundingClientRect(), r = el.getBoundingClientRect();
  if(!subMapIsDark(sm)){
    const lay = document.getElementById('conquestLayout') || mainEl, lr = lay.getBoundingClientRect();
    try{ SoundKit.mapUnroll(); }catch(e){}
    document.documentElement.classList.add('submap-zooming');
    const za = mapOnlyZoom(lay, 1, SUBMAP_PUSH_ZOOM, r.left + r.width/2 - lr.left, r.top + r.height/2 - lr.top, 480, t=> t*t, true);
    za.onfinish = ()=>{ conquestVeiledMap = id;
      conquestSelectedMap = id; conquestSelectedNodeKey = null; conquestSubZoom = 'grow'; renderConquestSubTab(body); try{ za.cancel(); }catch(e){} };
    setTimeout(()=> document.documentElement.classList.remove('submap-zooming'), 2200);
    return;
  }
  mainEl.style.transformOrigin = `${r.left + r.width/2 - mr.left}px ${r.top + r.height/2 - mr.top}px`;
  try{ SoundKit.mapUnroll(); }catch(e){}
  const vw = window.innerWidth, vh = window.innerHeight, scr = {left:0, top:0, width:vw, height:vh};
  const cx = r.left + r.width/2, cy = r.top + r.height/2;
  const iris = subMapIris(scr, cx, cy);
  const big = 2 * Math.hypot(Math.max(cx, vw-cx), Math.max(cy, vh-cy));
  iris.firstChild.animate([{width:big+'px', height:big+'px'}, {width:'0px', height:'0px'}], {duration:470, easing:'ease-in', fill:'forwards'});
  const a = mainEl.animate([{transform:'none', filter:'none'}, {transform:'scale(5)', filter:'brightness(0)'}], {duration:470, easing:'cubic-bezier(.6,0,.9,.4)', fill:'forwards'});
  a.onfinish = ()=>{ mainEl.style.transformOrigin = ''; go();
    const m2 = document.getElementById('conquestMain'); const nr = m2 ? m2.getBoundingClientRect() : mr;
    const W = window.innerWidth, H = window.innerHeight, ox = nr.left + nr.width/2, oy = nr.top + nr.height/2;
    iris.style.left = '0px'; iris.style.top = '0px'; iris.style.width = W+'px'; iris.style.height = H+'px';
    iris.firstChild.style.left = ox+'px'; iris.firstChild.style.top = oy+'px';
    const big2 = 2 * Math.hypot(Math.max(ox, W-ox), Math.max(oy, H-oy)) * 1.05;
    const o = iris.firstChild.animate([{width:'0px', height:'0px'}, {width:big2+'px', height:big2+'px'}], {duration:600, easing:'cubic-bezier(.4,0,.3,1)', fill:'forwards'});
    o.onfinish = ()=> iris.remove(); setTimeout(()=> iris.remove(), 900);
  };
}
function fix3MapZeroQuiet(mapId){ try{ return mapId === 'm1' && mapsPassed() >= 10; }catch(e){ return false; } }
function visitCuriosity(key, el){
  const c = MAP_CURIOSITIES.find(x=> x.key === key); if(!c) return;
  if(!mapTapGate(el, 2600)) return;
  if(fix3MapZeroQuiet(c.map)){ try{ fxHook('curioBubble', el); }catch(e){} fix3QuietTip(el, c.icon, c.name, 'seen:' + c.dialogue); return; }
  pzCall('wayCurio', c, el);
}
function mapCaveHTML(){
  const m2 = CONQUEST_MAPS.find(m=> m.id==='m2'), gate = firstFightKey(m2);
  if(!decorShown('m2', '~cave', gate)) return '';
  const n = Number(loadDialogueFlags()['cave_m2_talks']||0), done = n >= CAVE_M2_LINES.length;
  const p = decorPos('m2', '~cave', {x:22, y:30}), gated = !decorRevealed('m2', '~cave', gate);
  return `<button type="button" class="map-cave ${done ? 'is-done' : 'is-new'} ${gated ? 'is-gated' : ''}" id="mapCave" data-lkey="~cave" style="left:${p.x}%; top:${p.y}%;" title="${escapeAttr('A small cave' + (m2 ? decorGateNote(m2, '~cave', gate) : ''))}" aria-label="A small cave">
    ${waySpriteHTML(done ? 'dweller' : 'cave', '🕳️')}${n ? '' : '<span class="map-spot-new">!</span>'}</button>`;
}
function openWandererDeal(w){
  w = w || wanderingMerchantToday(); if(!w) return;
  const st = wandererState(), p = wandererDealPack(), mp = wandererMysteryPack();
  let ov = document.getElementById('npcPromptOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'npcPromptOverlay'; ov.className = 'modal-overlay npc-prompt-overlay'; document.body.appendChild(ov); }
  const close = ()=>{ ov.hidden = true; ov.innerHTML = ''; ov.classList.remove('way-scene'); };
  const rows = [];
  if(p) rows.push({pack:p, cost:wandererDealCost(p), name:`${p.icon} <b>${escapeHtml(p.name)}</b>`, was:packCostHTML(p), sold:!!st.bought, soldText:'Bought today', buy:()=> buyPack(p.id, null, 1, {wanderer:true})});
  if(mp) rows.push({pack:mp, cost:mp.cost, name:wandererMysteryLineHTML(), sold:!mysteryPacksLeft(), soldText:'Sold out', buy:()=> buyPack(mp.id, null, 1)});
  if(!rows.length){ ov.innerHTML = `<div class="npc-prompt" role="dialog" aria-label="${escapeAttr(w.name)}"><div class="npc-face"><span>${w.icon}</span></div><div class="npc-body"><b class="npc-name">${escapeHtml(w.name)}</b><p>Nothing on the barrow for you today, friend. Come find me tomorrow.</p><button type="button" class="btn primary" data-wd-close>Bye</button></div></div>`; ov.hidden = false; ov.querySelector('[data-wd-close]').onclick = close; pzCall('wayBarrow', ov, w); return; }
  const priceOf = c=> [c.gold ? `${mapleLeafIconHTML()} ${c.gold}` : '', c.gems ? `🍂 ${c.gems}` : ''].filter(Boolean).join(' · ');
  const canPay = r=> canAffordPacks(Object.assign({}, r.pack, {cost:r.cost}), 1), live = rows.filter(r=> !r.sold);
  const have = `${mapleLeafIconHTML()} ${myCurrencies.gold||0}${(live.some(r=> r.cost.gems) ? ` · 🍂 ${myCurrencies.gems||0}` : '')}`;
  const speech = !p ? `“${escapeHtml(w.line)}”` : st.bought ? 'Already sold you my best today. Same road tomorrow, maybe.' : `“${escapeHtml(w.line)} One ${escapeHtml(p.name)}, a quarter off. Just the one, mind.”`;
  ov.innerHTML = `<div class="npc-prompt wander-deal" role="dialog" aria-label="${escapeAttr(w.name)}">
    <div class="npc-face"><span>${w.icon}</span></div>
    <div class="npc-body"><b class="npc-name">${escapeHtml(w.name)}</b>
      <p>${speech}</p>
      ${rows.map((r, i)=> `<div class="wd-offer${r.sold ? ' is-sold' : ''}"><span class="wd-pack">${r.name}</span><span class="wd-price">${r.was ? `<s>${r.was}</s> ` : ''}<b>${priceOf(r.cost)}</b></span>
        ${r.sold ? `<button type="button" class="btn" disabled>${r.soldText}</button>` : `<button type="button" class="btn primary" data-wd-buy="${i}" ${canPay(r) ? '' : 'aria-disabled="true"'}>Buy it · ${priceOf(r.cost)}</button>`}</div>`).join('')}
      ${live.length ? `<small class="wd-have">You have ${have}${live.some(canPay) ? '' : ' (not enough)'}</small>` : ''}
      <div class="wd-actions"><button type="button" class="btn ${live.length ? 'ghost' : 'primary'}" data-wd-close>${live.length ? 'Not today' : 'Bye'}</button></div>
    </div></div>`;
  ov.hidden = false;
  ov.querySelectorAll('[data-wd-close]').forEach(b=> b.onclick = close);
  ov.querySelectorAll('[data-wd-buy]').forEach(b=> b.onclick = ()=>{ if(b.getAttribute('aria-disabled') === 'true'){ denyShake(b); return; } close(); requireSignIn('to buy packs', ()=> rows[+b.dataset.wdBuy].buy()); });
  setTimeout(()=>{ try{ (ov.querySelector('[data-wd-buy]') || ov.querySelector('[data-wd-close]')).focus(); }catch(e){} }, 40);
  pzCall('wayBarrow', ov, w);
}
function wandererMysteryPack(){ const mp = getShopPacks().find(x=> x.id === MYSTERY_PACK_ID); return mp && !mp.anytime && (mysteryPacksLeft() || (wandererState().mystery||0)) ? mp : null; }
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
function leavesRevealToMap(){
  playSubTab = 'conquest'; conquestSelectedMap = 'm1'; conquestSelectedNodeKey = null;
  switchTab('play');
  const cover = document.createElement('div');
  cover.className = 'leaves-cover'; cover.setAttribute('aria-hidden','true');
  const glyphs = ['🌿','🍂','🍁','🌿','🍂','🌱'];
  const rnd = seededRng(20261003);
  let html = '';
  for(let i=0;i<160;i++){ const gx = i%16, gy = Math.floor(i/16); const x = Math.min(99, (gx + rnd())*6.4 - 1), y = Math.min(99, (gy + rnd())*10.4 - 2); html += `<span class="lc-leaf" style="left:${x}%; top:${y}%; font-size:${46 + (i*7)%40}px; transform:rotate(${(i*47)%360}deg)" data-side="${x<50?-1:1}">${glyphs[i%glyphs.length]}</span>`; }
  cover.innerHTML = html;
  document.body.appendChild(cover);
  const done = ()=>{ cover.remove(); Promise.resolve(storyGuideArrive(CONQUEST_MAPS.find(x=> x.id === 'm1'), {now:true})).catch(()=>{}).then(()=> playDialogue('outskirts_reveal', {once:true})); };
  if(!hasGsap()){ setTimeout(done, 400); return; }
  try{ if(SoundKit.shift) SoundKit.shift(); }catch(e){}
  const tl = gsap.timeline({delay:.5, onComplete: done});
  cover.querySelectorAll('.lc-leaf').forEach(l=>{ const side = +l.dataset.side; tl.to(l, {x: side*(window.innerWidth*0.75 + Math.random()*200), y: (Math.random()-.5)*240, rotation: '+=' + (side*(180+Math.random()*240)), duration: 1.3 + Math.random()*.5, ease: 'power3.in'}, Math.random()*.25); });
  tl.to(cover, {backgroundColor: 'rgba(20,40,16,0)', duration: 1.1, ease: 'power2.in'}, .2);
}
function cpuAiPillHTML(level){ const k = level == null ? 'smart' : cpuAiKeyOf(level); return `<div class="vs-ai-pill is-${k}" title="How the CPU plays this fight">🧠 ${CPU_AI_LABEL[k]} CPU</div>`; }
function isAddedNode(mapId, key){ return ((nodeEdits[mapId]||{}).added||[]).some(n=> n.key===key); }
function cpuBramblePassive(node, cid){ const m = mapOfNode(node); return !!(m && cid && CPU_BRAMBLE_PASSIVE[m.id] === cid); }
function nodeCastleLevel(node){ if(node && node.castleLevel != null && node.castleLevel !== '') return Math.max(0, Math.min(20, Number(node.castleLevel)||0)); if(baseBrambleHp(node) != null) return 0;   return KIND_CASTLE_LEVEL[baseKind((node && node.kind) || 'skirmish')] || 0; }
function sideMapAhead(m){ if(!m || !m.sub || m.tower) return 0; const a = Number(m.aheadMaps); return Math.max(1, Number.isFinite(a) && m.aheadMaps != null ? Math.round(a) : SIDE_MAP_AHEAD); }
function shieldOverrideOf(node){
  const o = node && node.shieldOverride; if(o == null || o === '') return null;
  const raw = Array.isArray(o) ? o : [o], out = [];
  for(const v of raw.slice(0, ARMOUR_LAYER_MAX)){ const n = Math.max(0, Math.round(Number(v)||0)); if(!(n > 0)) break; out.push(n); }
  return out;
}
function leadersShownFor(node, mapId){
  if(!node || node.virtual || node.kind === 'tutorial') return [];
  const own = Array.isArray(node.leaders) || node.leaderId;
  if(!own && !LEADER_KINDS.includes(baseKind(node.kind || 'skirmish'))) return [];
  try{ const defs = getCardDefs(); return skirmishLeadersOf(node, mapId).filter(id=> defs[id]); }catch(e){ return []; }
}
function skirmishCastle(node){
  const cid = nodeCastleId(node), lvl = cid ? nodeCastleLevel(node) : 0;
  const base = (cid && castleLeveled(CHARACTER_DEFS[cid], lvl)) || CHARACTER_DEFS.castle || {health:30};
  const baseHp = Number(base.health) || 30;
  let hp = Number(node.hqHp) > 0 ? Math.min(baseHp, Math.round(Number(node.hqHp))) : baseHp;
  const early = baseBrambleHp(node); if(early != null) hp = Math.min(hp, early);
  const ov = shieldOverrideOf(node), rule = brambleHp(ruleShieldOf(node)); hp = brambleHp(hp);
  { const bo = Math.round(Number(node.brambleHealth)); if(bo > 0) hp = Math.min(999, bo); }
  const layers = (ov ? ov.map(brambleHp) : null) || (rule > 0 ? [rule] : []), shield = layers.reduce((a, b)=> a + b, 0);
  const character = cid ? Object.assign({}, base, {health:hp, level:lvl}, (typeof cpuBramblePassive === 'function' && cpuBramblePassive(node, cid)) ? {effects:{}, cpuPassive:true} : {})   : {id:'conquest-enemy', name:node.name, health:hp, effects:{}};
  return {character, hp, shield, total: hp + shield, layers, rule, overridden: !!ov};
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
function mapIdOfNode(node){ if(!node) return null; const m = CONQUEST_MAPS.find(mp=> (mp.nodes||[]).includes(node)); return m ? m.id : null; }
function fightSerial(){ try{ return Number(localStorage.getItem(FIGHT_SERIAL_KEY)) || 0; }catch(e){ return 0; } }
function bumpFightSerial(){ try{ localStorage.setItem(FIGHT_SERIAL_KEY, String(fightSerial() + 1)); }catch(e){} }
function fieldRowsSeen(){ try{ return JSON.parse(localStorage.getItem(FIELD_ROWS_KEY) || '{}') || {}; }catch(e){ return {}; } }
function fieldRowHidden(key){ return fieldRowState(key) === 'unknown' && !(typeof adminModeEnabled !== 'undefined' && adminModeEnabled); }
function fieldGradeName(name, g){ g = Math.round(Number(g) || 1); if(!(g > 1)) return name; return g <= 3 ? TX('ui.tf20-grade-' + g, {name}) : name + ' ' + (['IV', 'V', 'VI'][g - 4] || g); }
function fieldAsActive(key){ try{ const r = key && matchState && matchFieldRules(matchState), id = r && r[key + 'As']; return (id && FIELD_AS[id]) || null; }catch(e){ return null; } }
function fieldRowQTip(row){ return fieldRowGateTip(row) || (row && row.qTip) || 'Shows what it does once it first happens'; }
function res3FieldNewStore(){ try{ const o = JSON.parse(localStorage.getItem(RES3_FIELD_NEW_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } }
function res3FieldNewHTML(key, alias){
  if(!key) return ''; const o = res3FieldNewStore(), now = Date.now();
  if(o[key] == null){
    let before = false; try{ const seen = fieldRowsSeen(); before = seen[alias || key] != null && !(matchState && !matchState.over && seen[alias || key] === fightSerial()); }catch(e){}
    o[key] = before ? 0 : now; try{ localStorage.setItem(RES3_FIELD_NEW_KEY, JSON.stringify(o)); }catch(e){}
    if(before) return '';
  }
  const age = now - (o[key] || 0); if(!(o[key] > 0) || age >= RES3_FIELD_NEW_MS) return '';
  return `<b class="res3-fnew" aria-hidden="true" style="animation-delay:-${Math.max(0, age)}ms">${escapeHtml(TX('results.new'))}</b>`;
}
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
function simulateSkirmishVsDeckSeeded(node, deckCounts, playerChar, seed){
  const defs = getCardDefs(), engine = makeSimEngine(defs, seededRng(seed), {recordEvents:false, battleMode: node.battleMode || CONQUEST_DEFAULT_MODE, rules: fightRules(null, node)});
  const sideOf = id=> id===1?'A':'B', stats = {};
  const P = {1: engine.newPlayer(1, deckCounts, playerChar || brambleChar(CHARACTER_DEFS.castle)), 2: engine.newPlayer(2, node.deck||{}, skirmishCastle(node).character)};
  P[2].loopCards = []; applySkirmishSetup(P, node);
  engine.draw(P[1], 3, 'A', stats, null); engine.draw(P[2], 3, 'B', stats, null);
  let over = false, lastSig = null, stalled = 0;
  for(let r = 1; r<=DRAW_ROUND_CAP && !over; r++){
    engine.setSuddenDeath(r >= SUDDEN_DEATH_ROUND, r >= SUDDEN_DEATH_CASTLE_ROUND ? 2 : 1);
    [1,2].forEach(p=>{ P[p].playedThisTurn = false; P[p].discardUsedThisTurn = false; });
    if(r > 1) engine.roundStart(P, r, sideOf, stats, null);
    engine.aiTakeTurn(P, sideOf, 1, stats, null); engine.aiTakeTurn(P, sideOf, 2, stats, null);
    over = engine.resolveCombat(P, sideOf, stats, null, r%2===0 ? 1 : 2); if(over) break;
    const sig = boardSignature(P); stalled = (sig===lastSig && noActionsLeft(P)) ? stalled+1 : 0; lastSig = sig; if(stalled>=2 && r >= STALL_DRAW_FROM_ROUND) break;
    engine.draw(P[1], 1, 'A', stats, null); engine.draw(P[2], 1, 'B', stats, null);
  }
  const a = P[1].hq.hp<=0, b = P[2].hq.hp<=0;
  return {win: over && b && !a, castleLeft: P[1].hq.hp / P[1].hq.maxHp};
}
function forgeGainShift(mapNo){ const pL = referencePlayerLevel(mapNo); return pL > 0 ? Math.max(0, gainOfLevel(pL) - legacyGainOfLevel(pL)) : 0; }
function levelMix(level){
  const L = Math.max(0, Number(level) || 0);
  if(Math.abs(L - Math.round(L)) < 1e-6) return {lo: Math.round(L), hi: Math.round(L), frac: 0};
  let lo = 0, hi = 11; for(const s of LEVEL_STAT_STEPS){ if(s <= L) lo = s; if(s > L){ hi = s; break; } }
  return {lo, hi, frac: (L - lo) / Math.max(1e-9, hi - lo)};
}
function refPartsDeck(parts, base, overlay){
  const out = {};
  (parts || []).forEach(([id, k, level])=>{ const b = base[id]; if(b && isBaseLevelCapped(b) && level > BASE_CARD_LEVEL_CAP) level = BASE_CARD_LEVEL_CAP;
    if(!b || cardBaseLevel(b) >= level || (b.attack == null && b.health == null)){ out[id] = (out[id] || 0) + k; return; }
    const did = id + '@p' + level;
    if(!overlay[did]){ const st = statsAtLevel(b, level), o = Object.assign({}, b, {id: did, derivedFrom: id, attack: st.attack, health: st.health, level, baseLevel: cardBaseLevel(b), locked: false});
      if(b.levelSkills || b.levelBonus || level < 1) o.effects = effectsAtLevel(b, level, b.levelSkills ? null : o.effects);
      overlay[did] = o; }
    out[did] = (out[did] || 0) + k; });
  return out;
}
function referenceFightSetup(mapId, node, opts){
  opts = opts || {};
  if(node && !mapOfNode(node) && mapId) NODE_MAP_HINT.set(node, mapId);
  const ref = referenceDeckFor(mapId, node);
  if(opts.refSet && opts.refSet !== 'map' && !opts.deck){ const rs = refSetFor(opts.refSet, mapId, node); if(rs){ ref.stage = 'ref:' + rs.set; ref.deck = rs.deck; ref.parts = rs.parts; ref.level = rs.level; ref.leader = rs.leader; } }
  if(opts.deck){ ref.stage = 'trial'; ref.deck = opts.deck; } if(opts.level != null){ ref.level = opts.level; delete ref.parts; }
  if(opts.noLeader) ref.leader = null; else if(opts.leader) ref.leader = opts.leader;
  const savedOverlay = matchDefsOverlay, savedGrant = matchLeaderGrantMap;
  try{
    matchDefsOverlay = {};
    const enemyDeck = levelledEnemyDeck(node, node.deck || {}), grantMap = prepareLeaderGrants(node);
    matchLeaderGrantMap = grantMap;
    const setup = {2: {hq: {}}}; applySkirmishSetup(setup, node);
    const overlay = matchDefsOverlay, base = referenceBaseDefs(), mine = ref.parts ? refPartsDeck(ref.parts, base, overlay) : referencePlayerDeck(ref.deck, ref.level, base, overlay);
    const defs = Object.assign(eng52AtBaseLevel(base), overlay);
    const missing = [...new Set(Object.keys(enemyDeck).concat(Object.keys(mine)).filter(id=> !defs[id]))];
    if(missing.length){ const e = new Error('unknown cards: ' + missing.join(', ')); e.unknownCards = missing; throw e; }
    return {mapId, node, ref, defs, mine, enemyDeck, setup: setup[2], seed0: opts.seed0 || 9100, rules: fightRules(mapId, node), cpu: cpuAiLevelForNode(mapId, node),
      mode: node.battleMode || CONQUEST_DEFAULT_MODE, sc: skirmishCastle(node), myCastle: earlyHomeBramble(node, brambleChar(CHARACTER_DEFS.castle || {id:'castle', health:30}))};
  } finally { matchDefsOverlay = savedOverlay; matchLeaderGrantMap = savedGrant; invalidateCardDefs(); }
}
function refSetFor(setId, mapId, node, opts){
  const r = referenceDeckFor(mapId, node);
  if(!setId || setId === 'map') return {set: 'map', label: 'Map reference', mapNo: r.mapNo, deck: r.deck, parts: levelMixDeck(r.deck, r.level), level: r.level, leader: null};
  const multi = refMultiOf(setId);
  if(multi){
    let k = null, list = [];
    if(multi.set.byMapId){
      const mm = mapOfNode(node) || CONQUEST_MAPS.find(x=> x.id === mapId) || null, D = multi.set.decks || {}, mo = multi.set.mainOf || {};
      if(mm && D[mm.id]) k = mm.id; else if(mm && mm.parent && D[mm.parent]) k = mm.parent;
      else { const want = refMultiMapNo(mapId, node, r), nums = Object.keys(mo).map(Number).filter(Number.isFinite).sort((a, b)=> a - b); if(!nums.length) return null; const kn = nums.filter(x=> x <= want).pop(); k = mo[kn != null ? kn : nums[0]]; }
      list = D[k] || []; if(!list.length) return null;
    } else {
    const want = refMultiMapNo(mapId, node, r), keys = Object.keys(multi.set.decks || {}).map(Number).filter(Number.isFinite).sort((a, b)=> a - b); if(!keys.length) return null;
    k = keys.filter(x=> x <= want).pop(); list = multi.set.decks[k != null ? k : keys[0]] || []; if(!list.length) return null; k = k != null ? k : keys[0];
    }
    const i = multi.pick != null ? Math.min(list.length, multi.pick) : 1 + Math.floor(((opts && opts.rnd) || Math.random)() * list.length), e = list[i - 1];
    const parts = (e.parts || []).map(p=> [p[0], p[1] | 0, +p[2] || 0]), n = parts.reduce((t, p)=> t + p[1], 0);
    return {set: setId, multi: multi.id, pick: i, of: list.length, label: refMultiLabel(i, list.length, e.name), name: e.name || null, mapNo: r.mapNo, deckMap: k, deck: Object.assign({}, e.counts), parts,
      level: n ? Math.round(parts.reduce((t, p)=> t + p[1] * p[2], 0) / n * 100) / 100 : 0, leader: e.leader || null, bramble: e.bramble || null};
  }
  const set = (REF_DECK_SETS || {})[setId]; if(!set) return null;
  const base = referenceBaseDefs(), copies = refSetCopyLevels(set, r.mapNo, base), by = new Map();
  copies.forEach(c=>{ const L = cardBaseLevel(base[c.id]) + c.bump, k = c.id + '|' + L; by.set(k, (by.get(k) || 0) + 1); });
  const parts = [...by.entries()].map(([k, n])=>{ const i = k.lastIndexOf('|'); return [k.slice(0, i), n, +k.slice(i + 1)]; });
  const gained = copies.reduce((t, c)=> t + c.bump, 0);
  return {set: setId, label: set.label || setId, mapNo: r.mapNo, deck: Object.assign({}, set.counts), parts, level: copies.length ? Math.round(gained / copies.length * 100) / 100 : 0, gained, leader: set.leader || null, bramble: set.bramble || null  };
}
function skirmishCurveSig(mapId, n, games){
  const ref = referenceDeckFor(mapId, n), lc = typeof liveCards !== 'undefined' ? Object.keys(liveCards).length : 0;
  return JSON.stringify([mapId, n.key, n.deck, n.rules || null, n.battleMode || null, n.hqHp, n.characterId || null, n.castle || null, n.castleLevel != null ? n.castleLevel : null,
    n.shieldOverride != null ? n.shieldOverride : null, n.brambleHealth != null ? n.brambleHealth : null  , n.kind || null, n.setup || null, skirmishLeadersOf(n, mapId)  , n.leaderGrant || null, n.cardLevels || null, n.ai || null, n.floor || null, ref.deckMap, ref.level, games, lc]);
}
async function saveArtReview(defId, rejected, reason){
  const raw = rawCardDef(defId); if(!raw) return false;
  applyArtReview(raw, rejected, reason);
  try{ if(typeof editingCard !== 'undefined' && editingCard && editingCard.id === defId) applyArtReview(editingCard, rejected, reason, raw.artReview && raw.artReview.at); }catch(e){}
  await saveCard(raw);
  try{ showToast(TX('ui.ed-art-saved', {name: raw.name || defId}), 'ok'); }catch(e){}
  return true;
}
function edCodexCreateBtn(body){
  const deck = document.getElementById('codexToDeckBtn');
  if(!body || !adminModeEnabled || !deck || document.getElementById('edCodexCreateCard')) return;
  const tip = escapeAttr(TX('ui.ed-create-card-tip')), lbl = TX('ui.ed-create-card');
  deck.insertAdjacentHTML('beforebegin', `<button type="button" class="btn primary small ed-cx-create" id="edCodexCreateCard" title="${tip}" aria-label="${escapeAttr(lbl)}">🆕<span class="ed-cx-lbl"> ${escapeHtml(lbl)}</span></button>`);
  document.getElementById('edCodexCreateCard').addEventListener('click', ()=>{ cardEditorHooks = {closed: ()=>{ try{ if(currentTab === 'codex') renderCodexGrid(true); }catch(e){} }}; openCardEditor(null); });
}
function noteMatchResultDecided(m){
  if(!m) return true; if(m.resultDecided) return !m.rewardDuplicate;
  const uid = matchUidOf(m), was = matchAlreadyResolved(uid);
  m.resultDecided = true; m.resultDecidedAt = Date.now(); m.rewardDuplicate = was;
  if(!was){ try{ const a = resolvedMatchIds().filter(x=> x !== uid); a.push(uid); localStorage.setItem(RESOLVED_MATCH_KEY, JSON.stringify(a.slice(-60))); }catch(e){} }
  try{ const snap = JSON.parse(localStorage.getItem(RESUME_KEY) || 'null'); if(snap && (!snap.matchUid || snap.matchUid === uid)) clearResumeSnapshot(); }catch(e){}
  if(m.mode === 'async') try{ clearAsyncMatchState(); }catch(e){}
  return !was;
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
function xpBarSpec(from, to){
  from = Math.max(0, from || 0); to = Math.max(from, to || 0);
  const a = levelFromXp(from), b = levelFromXp(to), segs = [], labels = {}, ups = {};
  let start = a.into / a.need;
  for(let L = a.level; L < b.level && segs.length < 30; L++){ segs.push({level:L, from:start, to:1, up:L + 1}); start = 0; }
  segs.push({level:b.level, from:start, to:b.into / b.need});
  segs.forEach(sg=>{ labels[sg.level] = TX('results.xp-level', {n: sg.level}); if(sg.up){ labels[sg.up] = TX('results.xp-level', {n: sg.up}); ups[sg.up] = TX('results.xp-level-up', {n: sg.up}); } });
  return {from, to, segs, labels, ups, gainText: to > from ? TX('results.xp-gain', {n: Math.round(to - from)}) : '', aria: TX('results.xp-aria', {n: b.level, into: Math.round(b.into), need: b.need})};
}
function xpBarReady(){ return !!(window.FX && window.FX.F && typeof window.FX.F.xpBarHTML === 'function' && typeof window.FX.F.xpBarFill === 'function'); }
function resultsShowXpBar(m){ return !!(m && m.over && m.winner === 1 && m.xpBefore != null && m.mode !== 'pc' && m.mode !== 'tutorial' && m.mode !== 'sandbox' && !m.fxLib && xpBarReady()); }
function pl1XpOnMap(m){ return !!m && !ARENA_FIGHT_MODES.has(m.mode); }
function res3XpScreenReady(){
  if(typeof matchState !== 'undefined' && matchState) return false;
  if(typeof currentTab === 'undefined' || !currentTab || document.visibilityState === 'hidden') return false;
  if(currentTab === 'play' && playSubTab === 'conquest'){ const cv = document.getElementById('conquestCanvas'); return !!(cv && cv.offsetParent); }
  return true;
}
function pl2StackAttrs(label){ return ' tabindex=0 role=group aria-label="' + escapeAttr(label) + '"'; }
function pl2SaveMoments(l){ try{ if(l.length) localStorage.setItem(PL2_MOMENTS_KEY, JSON.stringify(l.slice(-30))); else localStorage.removeItem(PL2_MOMENTS_KEY); }catch(e){} }
function pl2TakeMapMoments(mapId){ const l = pl2LoadMoments(), mine = l.filter(x=> x.map === mapId); if(mine.length) pl2SaveMoments(l.filter(x=> x.map !== mapId)); return mine; }
function dopaFxLevel(){ const f = fxLevel(); return f === 'none' ? 'none' : reducedMotion() ? 'reduced' : f; }
function dopaFree(kind, j){
  if(document.hidden || (window.FX && FX.V && FX.V.dopaState && FX.V.dopaState().open) || rel3MomentOn()) return false;
  if(kind === 'level' && j && document.querySelector('.fxf-lvlh')) j.star = 2;
  const card = document.querySelector('.winloss-card'), up = !!(card && card.getClientRects().length), inMatch = document.body.classList.contains('bw-in-match');
  dopaResultsAt = up ? (dopaResultsAt || performance.now()) : 0;
  const ok = kind === 'rank' ? (up ? performance.now() - dopaResultsAt > 2200 : !inMatch) : (!up && !inMatch);
  const sel = kind === 'claim' ? DOPA_BUSY : DOPA_BUSY + ', ' + DOPA_SOFT + (kind === 'level' ? ', ' + DOPA_AFTER_LEVEL : '');
  const free = ok && ![...document.querySelectorAll(sel)].some(e=> !e.hidden && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
  if(kind !== 'level' || !j) return free;
  let packs = 1; try{ packs = packRevealQueue.length; }catch(e){}
  if(!free || (pl1XpPending && Date.now() - pl1XpPending.at < 15000) || packs){ j.freeAt = 0; return false; }
  const now = performance.now(); j.freeAt = j.freeAt || now;
  return j.star !== 1 || now - j.freeAt > 1500;
}
function dopaPump(){
  clearTimeout(dopaQT); if(!dopaQ.length) return;
  const i = dopaQ.findIndex(j=> dopaFree(j.kind, j)); if(i < 0){ dopaQT = setTimeout(dopaPump, 400); return; }
  const j = dopaQ.splice(i, 1)[0]; let p = null; dopaCurJob = j; try{ p = j.play(); }catch(e){}
  const next = ()=>{ if(dopaCurJob === j) dopaCurJob = null; dopaQT = setTimeout(dopaPump, 350); }; Promise.resolve(p).then(next, next);
}
function dopaRankNote(a, b, big){
  const level = dopaFxLevel(), labels = {title: TX('ui.dopa1-rank-up'), tierUp: TX('ui.dopa1-new-tier'), skip: TX('results.tap-to-skip')};
  if(level === 'none'){ showToast(labels.title + ' ' + b.label, 'ok'); return; }
  dopaQueue('rank', ()=> FX.V.rankUp({from: a, to: b, big: !!big, level, labels}));
}
function dopa2ForgeCount(bd, ad){
  if(!bd || !ad || !dopa2On('statCount')) return;
  const card = document.querySelector('#anvilStage .forge-preview-wrap .card-tile'), level = dopaFxLevel();
  const stats = [['atk', atkGlyphOf(ad), 'attack'], ['hp', '❤', 'health']].map(([k, icon, f])=> ({k, icon, from: Number(bd[f]) || 0, to: Number(ad[f]) || 0})).filter(s=> s.to > s.from);
  if(card && stats.length) dopaQueue('claim', ()=> FX.V.statCount(card, stats, {level}));
}
function flushErrandToasts(){
  const list = Object.values(errandToastPending); errandToastPending = {};
  list.forEach((p, i)=> setTimeout(()=>{ try{
    if(p.v >= p.g) showToast(TX('toast.errand-complete-claim-it-on-the', {title: p.title}), 'ok');
    else showToast(TX('toast.errand', {title: p.title, v: p.v, g: p.g}));
  }catch(e){} }, i * 450));
}
function grantKitItems(n){
  if(!n || !featureUnlockedSafe('fieldkit')) return [];
  const o = loadItems(), ids = Object.keys(ITEM_DEFS), got = [];
  for(let i = 0; i < n; i++){ const id = ids[Math.floor(Math.random()*ids.length)]; if((o.counts[id]||0) >= ITEM_CAP) continue; o.counts[id] = (o.counts[id]||0) + 1; got.push(id); }
  saveItems(o);
  if(got.length) dopaItemGot(got, 1200);
  return got;
}
function dailyNoticeProgress(q, x){ return Math.max(0, Math.min(x.goal, ((q.daily||{})[x.counter]||0) - (x.base||0))); }
function rewardRushStars(cx, cy, n){
  const glyphs = ['★', '✦', '✧', '★', '✶'];
  for(let i = 0; i < n; i++){
    const st = document.createElement('span'); st.className = 'rr-star'; st.textContent = glyphs[i % glyphs.length];
    st.style.left = cx + 'px'; st.style.top = cy + 'px'; st.style.fontSize = (12 + Math.random()*16) + 'px';
    if(i % 3 === 0) st.style.color = '#fff7d1';
    document.body.appendChild(st);
    const ang = (i / n) * Math.PI * 2 + Math.random()*0.5, dist = 70 + Math.random()*110;
    const a = st.animate([{transform:'translate(-50%,-50%) scale(.2) rotate(0deg)', opacity:1},
      {transform:`translate(calc(-50% + ${Math.cos(ang)*dist*0.7}px), calc(-50% + ${Math.sin(ang)*dist*0.7}px)) scale(1.2) rotate(${180 + Math.random()*180}deg)`, opacity:1, offset:.55},
      {transform:`translate(calc(-50% + ${Math.cos(ang)*dist}px), calc(-50% + ${Math.sin(ang)*dist + 30}px)) scale(.5) rotate(${360 + Math.random()*180}deg)`, opacity:0}],
      {duration:850 + Math.random()*350, easing:'cubic-bezier(.15,.8,.3,1)', fill:'forwards'});
    a.onfinish = ()=> st.remove();
  }
  const ring = document.createElement('span'); ring.className = 'rr-ring'; ring.style.left = cx + 'px'; ring.style.top = cy + 'px'; document.body.appendChild(ring);
  setTimeout(()=> ring.remove(), 900);
}
function saveErrands(e){ try{ localStorage.setItem(ERRANDS_KEY, JSON.stringify(e)); }catch(_){} }
function acceptErrand(tid){
  const e = loadErrands(), t = ERRAND_TEMPLATES.find(x=> x.id===tid); if(!t || e.active.length >= ERRANDS_MAX || e.active.some(x=> x.tid===tid)) return false;
  e.offers = e.offers.filter(x=> x.tid !== tid);
  e.active.push({id:'er-' + Date.now().toString(36), tid, who:t.who, counter:t.counter, goal:t.goal, base:(loadLifetimeStats()[t.counter]||0), label:t.label, at:Date.now()});
  saveErrands(e); try{ refreshQuestBadge(); }catch(_){} return true;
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
function refreshQuestBadge(){
  const n = claimableQuestCount();
  document.querySelectorAll('#homeQuestsBtn .home-badge').forEach(b=> b.remove());
  if(n>0) document.querySelectorAll('#homeQuestsBtn').forEach(btn=>{ const s = document.createElement('span'); s.className = 'home-badge'; s.textContent = n; btn.appendChild(s); });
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
function abNextPhaseAfterResult(run){ return run.over ? 'over' : (run.wins >= AutoB.AB.WIN_GOAL && !run.endless ? 'goal' : 'boon'); }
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
function pvpStageForRating(r){ const max = Ghosts ? Ghosts.ASYNC.MAX_WINS-1 : 6; return Math.max(0, Math.min(max, Math.round(((r||RANK_MEAN) - 1300) / 70))); }
function loadPvpDecks(){ try{ return JSON.parse(localStorage.getItem(PVP_DECKS_KEY)||'[]') || []; }catch(e){ return []; } }
function pvpGhostIsStd(g){ return !!g && (g.format === 'standard' || (g.stage | 0) >= PVP_STD_STAGE); }
function recordMyPvpDeck(stdDeck){
  if(!Ghosts) return;
  const mine = rankPoolRating(), tier = Ghosts.tierIndexForRating(mine);
  if(stdDeck){
    const se = {owner: myGhostOwnerId(), name: (myProfile && myProfile.name) || 'You', avatar: loadAvatar(), deck: Object.assign({}, stdDeck), leaders: [], stage: tier, rating: mine, deckLevel: deckPowerLevel(stdDeck, null) || 1, at: Date.now(), source:'player', format:'standard'};
    try{ localStorage.setItem(PVP_STD_DECKS_KEY, JSON.stringify(Ghosts.recordAsyncGhost(loadPvpStdDecks(), se, 200))); }catch(e){}
    livePushGhost('pvp', PVP_STD_STAGE + tier, {deck: se.deck, rating: se.rating, deckLevel: se.deckLevel, format:'standard'});
    return;
  }
  const entry = {owner: myGhostOwnerId(), name: (myProfile && myProfile.name) || 'You', avatar: loadAvatar(), deck: Object.assign({}, myDeckCounts), leaders: deckLeaderIds(), stage: tier, rating: mine, deckLevel: myPvpDeckLevel(), at: Date.now(), source:'player'};
  try{ localStorage.setItem(PVP_DECKS_KEY, JSON.stringify(Ghosts.recordAsyncGhost(loadPvpDecks(), entry, 200))); }catch(e){}
  livePushGhost('pvp', tier, {deck: entry.deck, rating: entry.rating, deckLevel: entry.deckLevel});
}
function loadAsyncMatchState(){
  try{ const raw = localStorage.getItem(ASYNC_MATCH_KEY); return raw ? JSON.parse(raw) : null; }catch(e){ return null; }
}
function clearResumeSnapshot(){ try{ localStorage.removeItem(RESUME_KEY); }catch(e){} }
function resumeAbandonedMatchNow(){
  const snap = loadResumeSnapshot(); if(!snap) return false;
  if(snap.mode === 'coop') return gdResumeRun(snap);
  try{
    standardMatchActive = !!snap.standard; _stdDefsCache = null;
    resumeDerivedDefs(snap);
    const rogueRn = snap.rogue ? snap.rogue.rn | 0 : 0, rogueRng = snap.rogue ? expeditionRng(snap.rogue) : null;
    const engine = makeSimEngine(getCardDefs(), rogueRng || nextMatchRng(), snap.mode === 'raidOffline' ? raidResumeEngineOpts(snap) : {recordEvents:true, battleMode: snap.battleMode || 'open', rules: (snap.arenaRuleset && snap.arenaRuleset.rules) || (snap.rogue && snap.rogue.rules) || (snap.conquestNode && fightRules(snap.conquestNode.mapId, (findConquestNode(snap.conquestNode.mapId, snap.conquestNode.nodeId)||{node:{}}).node)) || undefined});
    storyBeforeFight();
    matchState = Object.assign({engine, sideOf:id=> id===1?'A':'B', over:false, winner:0, log:snap.log||[], resolving:false, active:1, turnDone:{1:false,2:false}, awaitingPass:false, speedMult:1}, snap);
    engine.resumeAt(matchState.players, matchState.mode === 'tutorial' ? 0 : matchState.round);
    if(rogueRng){ rogueRng.round(snap.round || 1, rogueRn); matchState._rogueRng = rogueRng; }
    if(snap.mode === 'raidOffline') raidResumeWire(matchState);
    if(matchState.mode === 'rogue' && matchState.rogue && matchState.rogue.v4) expeditionWatch(matchState);
    delete matchState.savedAt; delete matchState.coin; delete matchState.defsOverlay; if(engine.setCoin) engine.setCoin(snap.coin || ((snap.round || 1) % 2 === 0 ? 1 : 2));
    if(matchState.proFight || matchState.refDeck || (matchState.conquestNode && c13NodeIsAdminTest(matchState.conquestNode.mapId))) matchState.adminTest = true;
    lastBoardSig = {1:null, 2:null}; knownBoardUids = new Set();
    switchTab('play');
    if(matchState.raidFull && (matchState._alliesOpening || matchState._raidAlliesDue)){ const m = matchState, first = !!m._alliesOpening; m._raidAlliesDue = false; raidAlliesTurn(m, null, first); saveResumeSnapshot(); }
    showToast(TX('toast.picking-up-your-unfinished-match-where', {n: matchState.round}));
    return true;
  }catch(e){ console.error('[Bramblewood] resume failed', e); clearResumeSnapshot(); matchState = null; return false; }
}
function renderArenaSubTab(body){
  if(!body) return;
  const title = TX('ui.ar-title');
  if(!arenaDataReady()){
    body.innerHTML = `<div class="ar3-scene map-theme-marena" data-sign="${escapeAttr('🏟️ ' + (window.i18 ? i18(title) : title))}"><i class="ar2-bunting" aria-hidden="true"></i>${arenaStateHTML(arenaLoadTries < 20 ? 'loading' : 'error')}</div>`;
    if(arenaLoadTries++ < 20) setTimeout(()=> renderArenaSubTabIfOpen(), 250);
    else { const rb = document.getElementById('arenaRetryBtn'); if(rb) rb.onclick = ()=>{ arenaLoadTries = 0; renderArenaSubTab(body); }; }
    return;
  }
  arenaLoadTries = 0;
  try{ renderArenaSubTabInner(body, title); }
  catch(e){
    try{ console.error('[Bramblewood] the Arena failed to draw:', e); }catch(_){}
    body.innerHTML = `<div class="ar3-scene map-theme-marena" data-sign="${escapeAttr('🏟️ ' + (window.i18 ? i18(title) : title))}"><i class="ar2-bunting" aria-hidden="true"></i>${arenaStateHTML('error')}</div>`;
    const rb = document.getElementById('arenaRetryBtn'); if(rb) rb.onclick = ()=> renderArenaSubTab(body);
  }
}
function renderPracticeSubTab(body){
  if(!body) return;
  const title = TX('ui.sw2-practice'), std = standardFormatOn();
  body.innerHTML = `<div class="ar3-scene map-theme-marena" data-sign="${escapeAttr('🤖 ' + (window.i18 ? i18(title) : title))}">
      <i class="ar2-bunting" aria-hidden="true"></i>
      <h2 class="sr-only">🤖 ${escapeHtml(title)}</h2>
      <section class="ar3-panel ar3-tent" aria-label="${escapeAttr(title)}">
        ${arenaFormatToggleHTML(std)}
        <div class="ar3-modes">
          ${arenaModeTile('startVsAiBtn', '🤖', 'Quick Battle', "You vs the computer, under today's rules · costs no Energy", '', 'is-hero')}
          ${tabOpen('gauntlet') ? arenaModeTile('startGauntletBtn', '🏅', 'Gauntlet', `Win ${GAUNTLET_GOAL} in a row; one loss starts you over`, `<span class="ar3-mode-line">🔥 ${loadGauntletStreak()}/${GAUNTLET_GOAL}</span>`) : ''}
          ${arenaModeTile('startCagedAiBtn', '⛓️', 'Caged Fight', 'Your leader is caged on the enemy board, 4 slots to the right. Break the cage to free it. · vs the computer')}
          ${tabOpen('autobattle') ? arenaModeTile('openAutobattleBtn', '🧩', 'Autobattler', 'Draft a team, then watch it fight') : ''}
        </div>
      </section>
    </div>`;
  arenaWireModes(body, ()=> renderPracticeSubTab(body));
}
function saveAmbushState(st){ try{ localStorage.setItem(AMBUSH_KEY, JSON.stringify(st)); }catch(e){} }
function ambushFoe(){ const f = (typeof loadFactionChoice === 'function') ? loadFactionChoice() : 'otters'; return f === 'hummingbirds' ? 'otters' : 'hummingbirds'; }
function ambushDeckSize(){ return {min: 16, target: 18, max: 20}; }
function saveHiddenState(s){ try{ localStorage.setItem(HIDDEN_KEY, JSON.stringify(s)); }catch(e){} }
function ambushTheftRoll(){ const cap = ambushTheftCap(), lo = Math.min(10, cap); return lo + Math.floor(Math.random() * (cap - lo + 1)); }
function ambushPopHTML(hb){ return `<div class="ambush-pop-card"><div class="ambush-pop-ico" aria-hidden="true">${hb ? '🐦' : '🦦'}⚔️</div><h3>Ambush!</h3><p>${hb ? 'A Sunfeather war-band drops out of the canopy.' : 'A Rivergate shield-line rises out of the shallows.'}</p><small>Lose, and they run off with some of your Maple Leaves.</small></div>`; }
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
function lossRankHeadlineHTML(m){
  if(!m || m.mode !== 'conquest' || m.winner === 1 || !/^F+$/.test(m.conquestRankEarned || '')) return '';
  const d = (()=>{ try{ return lossCastleDamage(m); }catch(e){ return null; } })();
  const note = d ? `Their bramble took ${d.total} damage${d.shield ? ` (${d.shield} of it to its Armour)` : ''}.` : '';
  return `<div class="wl-loss-rank" title="${escapeAttr(rankExplain(m.conquestRankEarned, m))}"><span class="rank-hex wl-rank rank-${m.conquestRankEarned}" role="img" aria-label="${escapeAttr(TX('results.rank', {conquestRankEarned: m.conquestRankEarned}))}"><i aria-hidden="true"></i><b aria-hidden="true">${m.conquestRankEarned}</b></span>${ ''}${note ? `<small>${escapeHtml(note)}</small>` : ''}</div>`;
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
function findCrystalPixels(url, cb){
  if(crystalSpots[url]){ cb(crystalSpots[url]); return; }
  const img = new Image(); img.onload = ()=>{ try{
    const w = img.naturalWidth, h = img.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', {willReadFrequently:true}); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, w, h).data, out = [];
    for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ const i = (y*w + x)*4, r = d[i], gg = d[i+1], b = d[i+2];
      const purple = b > 150 && r > 110 && gg < 150 && b - gg > 60, cyan = b > 170 && gg > 150 && r < 140, pale = r > 200 && gg > 200 && b > 225;
      if(purple || cyan || pale) out.push([x, y]); }
    crystalSpots[url] = {w, h, pts: out}; cb(crystalSpots[url]);
  }catch(e){ cb(null); } }; img.src = url;
}
function uiFlag(k){ try{ const f = JSON.parse(localStorage.getItem(UI_FLAGS_KEY) || '{}'); if(f[k] != null) return !!f[k]; }catch(e){} return !!UI_FLAG_DEFAULTS[k]; }
function res3GotMark(){ return '<i class="res3-got" aria-hidden="true">✓</i>'; }
function cnpDropsLineHTML(mapId, node, done){
  if(!node || node.kind === 'tutorial' || node.virtual || c13NodeIsAdminTest(mapId)  ) return '';
  let egg = 0, card = 0; try{ egg = eggChanceFor(node, mapId, !done) || 0; }catch(e){} try{ card = nodeCardDropChance(mapId, node, {repeat: !!done}) || 0; }catch(e){}
  if(!(egg > 0) && !(card > 0)) return '';
  const parts = [];
  if(egg > 0) parts.push(`<span class="cnp-drop" role="img" aria-label="${escapeAttr(TX('ui.rw-drop-egg', {p: fmtDropPct(egg)}))}"><span aria-hidden="true">🥚 ${fmtDropPct(egg)}</span></span>`);
  let odds = null; try{ odds = done && card > 0 ? skirmishOwnDropOdds(mapId, node) : null; }catch(e){}
  if(odds){ const defs = getCardDefs();
    odds.own.forEach(o=>{ const d = defs[o.id]; if(!d) return; let need = null; try{ need = cardRewardRankFor(mapId, node, o.id); }catch(e){}
      const tile = isCardHiddenForPlayer(d) ? `<span class="cnp-drop-tile is-mystery" aria-hidden="true">${cardChipHTML(d, {mystery:true})}</span>` : `<span class="cnp-drop-tile" data-zoom="${escapeAttr(o.id)}" tabindex="0" aria-hidden="true">${cardChipHTML(d, {noDefid:true})}</span>`;
      parts.push(`<span class="cnp-drop cnp-drop-own" role="img" aria-label="${escapeAttr(TX('ui.gd-drop-own', {name: isCardHiddenForPlayer(d) ? '?' : d.name, p: fmtDropPct(o.p)}))}">${tile}<span aria-hidden="true">${fmtDropPct(o.p)}</span></span>${rankEmblemHTML(need, 'rw-mini')}`); });
    if(odds.pack > 0){ let need = null; try{ need = cardRewardRankFor(mapId, node, null); }catch(e){}
      parts.push(`<span class="cnp-drop" role="img" aria-label="${escapeAttr(TX('ui.rw-drop-card', {p: fmtDropPct(odds.pack)}))}"><span aria-hidden="true"><i class="cnp-drop-back bw-back bk-unit"></i> ${fmtDropPct(odds.pack)}</span></span>${rankEmblemHTML(need, 'rw-mini')}`); }
  } else
  if(card > 0){ let need = null; try{ need = cardRewardRankFor(mapId, node, null); }catch(e){}
    parts.push(`<span class="cnp-drop" role="img" aria-label="${escapeAttr(TX('ui.rw-drop-card', {p: fmtDropPct(card)}))}"><span aria-hidden="true"><i class="cnp-drop-back bw-back bk-unit"></i> ${fmtDropPct(card)}</span></span>${rankEmblemHTML(need, 'rw-mini')}`); }
  return `<div class="cnp-drops"><span class="cnp-drops-l">${escapeHtml(TX('ui.rw-drops'))  }</span> ${parts.join('<span class="cnp-drops-sep" aria-hidden="true"> · </span>')}</div>`;
}
function faction2TrackLineHTML(mapId, node){
  if(!node || node.kind === 'tutorial' || node.virtual || !factionMilestone(node)) return '';
  let nx = null; try{ nx = faction2TrackNext(); }catch(e){} const d = nx && getCardDefs()[nx.id]; if(!d) return '';
  const where = typeof nx.step === 'number' ? TX('ui.pg-map-n', {n: nx.step}) : TX('tutorial.tutorial'), tip = TX('ui.fx2-track') + '|' + TX('ui.fx2-track-tip');
  return `<div class="cnp-drops fx2-track"><span class="cnp-drops-l" tabindex="0" data-zoom-tip="${escapeAttr(tip)}">🧭 ${escapeHtml(TX('ui.fx2-track'))}</span> <span class="cnp-drop" role="img" aria-label="${escapeAttr(d.name + (nx.copies > 1 ? ' ×' + nx.copies : '') + ', ' + where)}"><span class="cnp-drop-tile" data-zoom="${escapeAttr(nx.id)}" tabindex="0" aria-hidden="true">${cardChipHTML(d, {noDefid:true})}</span><span aria-hidden="true">${nx.copies > 1 ? '×' + nx.copies + ' ' : ''}· ${escapeHtml(where)}</span></span></div>`;
}
function skirmRankLabel(r){ return r == null ? '' : (r >= 5 ? '5+' : String(r)); }
function skirmRefRating(parts){ const defs = getCardDefs(); return (parts || []).reduce((t, p)=>{ const d = defs[String(p[0]).split('~')[0]]; return t + (d ? (p[1] | 0) * ratingWeightOf(d) * ratingLevelFactor(+p[2] || 0) : 0); }, 0); }
function findProFight(key){
  key = String(key || '').replace(/-(?:B?PRO-\d+|REF)$/, '-SK');
  for(const id of Object.keys(proMapEntries())){ const ent = proMapEntries()[id], e = proEntriesOf(ent).find(x=> x.id === key);
    if(e){ const map = CONQUEST_MAPS.find(m=> m.id === id); if(map) return {map, node: proNodeOf(id, e, ent), entry: e}; } }
  return null;
}
function refDefaultSet(){ const ids = refSetIds(); return ids.find(id=> (REF_DECK_SETS[id] || {}).perMap) || 'map'; }
function setXrefVs(entId, proId){ let o = {}; try{ o = JSON.parse(localStorage.getItem(XREF_VS_KEY) || '{}') || {}; }catch(e){} o[entId] = proId; try{ localStorage.setItem(XREF_VS_KEY, JSON.stringify(o)); }catch(e){} }
function pl2ProNodeOn(map, key){ if(!map || !PRO_KEY_RE.test(key || '')) return null; const f = findProFight(key); if(!f || f.map.id !== map.id) return null;
  if(f.node.skirm && !(skirmDraw && skirmDraw.key === f.node.key && skirmDraw.choice === skirmYou())){ skirmDrawFor(f.map, f.entry, f.node); const f2 = findProFight(key); return f2 ? f2.node : f.node; }
  return f.node; }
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
function mapEditList(map){
  const e = nodeEdits[map.id] || {}, out = [];
  const nodeName = k=> { const n = map.nodes.find(x=> x.key===k); return n ? `${n.icon||''} ${n.name}`.trim() : k; };
  (e.added||[]).forEach(n=> out.push({type:'added', key:n.key, label:`${n.icon||''} ${n.name}`.trim(), detail:'Added skirmish'}));
  Object.keys(e.patches||{}).filter(k=> !isAddedNode(map.id, k)).forEach(k=> out.push({type:'patch', key:k, label:nodeName(k), detail:'Changed: ' + Object.keys(e.patches[k]).map(f=> SE_FIELD_LABEL[f]||f).join(', ')}));
  if(mapLayoutOverrides[map.id]) out.push({type:'layout', key:'', label:'📐 Layout', detail:'Skirmishes moved by hand'});
  return out;
}
function wireMapLayoutEditor(map, body){
  const rerender = ()=> renderConquestSubTab(body);
  const on = (id, fn)=>{ const el = document.getElementById(id); if(el) el.addEventListener('click', fn); };
  on('mlNewSkirmish', ()=> addSkirmishToMap(map.id));
  on('mlMapCards', ()=> openMapCardsEditor(map.id));
  on('mlPacks', ()=>{ if(typeof ui29OpenPackEditor === 'function') ui29OpenPackEditor(ui29KeyForMap(map.id)); });
  on('mlClearMap', ()=>{ adminCompleteNodes(map.id, map.nodes.filter(n=> n.kind!=='tutorial').map(n=> n.key), {allRewards:true}); rerender(); });
  on('mlUnclearMap', ()=>{ adminUnclearMap(map.id); rerender(); });
  on('mlEdits', ()=> openMapEditsList(map.id));
  on('mlPlayers', ()=> openAdminUserList());
  on('mlLinks', ()=>{ conquestLinkEdit = true; conquestLinkFrom = null; rerender(); });
  on('mlLinksDone', ()=>{ conquestLinkEdit = false; conquestLinkFrom = null; rerender(); });
  if(conquestLinkEdit){
    const cv = document.getElementById('conquestCanvas');
    if(cv && !cv.dataset.linkWired){ cv.dataset.linkWired = '1';
      cv.classList.add('link-editing');
      if(conquestLinkFrom){ const f = cv.querySelector(`[data-lkey="${conquestLinkFrom}"]`); if(f) f.classList.add('link-from'); }
      cv.addEventListener('click', async ev=>{
        if(!conquestLinkEdit) return;
        const t = ev.target.closest('[data-lkey]'); if(!t) return;
        ev.stopPropagation(); ev.preventDefault();
        const key = t.getAttribute('data-lkey');
        if(t.classList.contains('is-ambush')) return;
        if(key.startsWith('~')){
          if(!conquestLinkFrom || conquestLinkFrom.startsWith('~')){ showToast('Click a skirmish first, then the map tile it should reveal.', 'warn'); return; }
          const from = conquestLinkFrom; conquestLinkFrom = null;
          await setDecorGate(map, key, from); rerender(); return;
        }
        if(!conquestLinkFrom || conquestLinkFrom === key){ conquestLinkFrom = conquestLinkFrom === key ? null : key; cv.querySelectorAll('.link-from').forEach(x=> x.classList.remove('link-from')); if(conquestLinkFrom) t.classList.add('link-from'); return; }
        const from = conquestLinkFrom; conquestLinkFrom = null;
        await toggleNodeLink(map, from, key); rerender();
      }, true);
    }
  }
  on('mlEdit', ()=>{
    conquestLayoutEdit = true;
    mapLayoutSnapshotMap = map.id;
    mapLayoutSnapshot = mapLayoutOverrides[map.id] ? JSON.parse(JSON.stringify(mapLayoutOverrides[map.id])) : null;
    rerender();
  });
  if(!conquestLayoutEdit) return;
  const exit = ()=>{ conquestLayoutEdit = false; mapLayoutSnapshot = null; mapLayoutSnapshotMap = null; rerender(); };
  on('mlCancel', ()=>{ abandonMapLayoutEdit(); rerender(); });
  on('mlReset', ()=>{ delete mapLayoutOverrides[map.id]; rerender(); });
  on('mlSave', async ()=>{
    const published = await publishMapLayout(map.id);
    showToast(published ? `☁️ ${map.name} layout published — live for every player.` : `📐 ${map.name} layout saved in this browser.`, 'ok');
    exit();
  });
  document.querySelectorAll('[data-mlgrid]').forEach(b=> b.addEventListener('click', ()=>{ mapLayoutGrid = +b.getAttribute('data-mlgrid'); rerender(); }));
  const canvas = document.getElementById('conquestCanvas');
  if(!canvas) return;
  const snap = v=> mapLayoutGrid ? Math.round(v/mapLayoutGrid)*mapLayoutGrid : Math.round(v*10)/10;
  const clamp = v=> Math.max(3, Math.min(97, v));
  const ensureLayout = ()=>{
    if(mapLayoutOverrides[map.id]) return mapLayoutOverrides[map.id];
    const pos = mapNodePositions(map), lay = JSON.parse(JSON.stringify(mapLayoutFileOf(map.id) || {}));
    map.nodes.forEach((n,i)=>{ if(n.ambush || lay[n.key]) return;   lay[n.key] = {x:+pos[i].x.toFixed(1), y:+pos[i].y.toFixed(1)}; });
    return (mapLayoutOverrides[map.id] = lay);
  };
  const place = (el, key, x, y)=>{
    x = clamp(snap(x)); y = clamp(snap(y));
    { const L = ensureLayout(); L[key] = Object.assign({}, L[key], {x, y}); }
    el.style.left = x+'%'; el.style.top = y+'%';
    { const am = canvas.querySelector('.map-node.is-ambush'); if(am){ const sp = ambushRoadSpot(map, mapNodePositionsRaw(map)); if(sp){ am.style.left = sp.x + '%'; am.style.top = sp.y + '%'; } } }
    canvas.querySelectorAll(`line[data-a="${key}"]`).forEach(l=>{ l.setAttribute('x1', x); l.setAttribute('y1', y); });
    canvas.querySelectorAll(`line[data-b="${key}"]`).forEach(l=>{ l.setAttribute('x2', x); l.setAttribute('y2', y); });
    canvas.querySelectorAll(`path[data-a="${key}"], path[data-b="${key}"]`).forEach(pa=>{ const m = (pa.getAttribute('d') || '').match(/M\s*([-\d.]+)\s+([-\d.]+)\s*Q\s*([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)/); if(!m) return;
      const a = pa.dataset.a === key ? [x, y] : [m[1], m[2]], b = pa.dataset.b === key ? [x, y] : [m[5], m[6]];
      pa.setAttribute('d', `M ${a[0]} ${a[1]} Q ${m[3]} ${m[4]} ${b[0]} ${b[1]}`); });
  };
  canvas.querySelectorAll('[data-lkey]').forEach(el=>{
    const key = el.getAttribute('data-lkey');
    if(el.classList.contains('is-ambush')){ el.title = TX('ui.rv2-ambush-fixed'); return; }
    el.setAttribute('tabindex', '0');
    el.removeAttribute('aria-hidden');
    el.title = 'Drag to move';
    el.addEventListener('pointerdown', ev=>{
      ev.preventDefault();
      el.focus({preventScroll:true});
      el.setPointerCapture(ev.pointerId);
      el.classList.add('ml-dragging');
      const move = e=>{
        const r = canvas.getBoundingClientRect();
        place(el, key, (e.clientX - r.left)/r.width*100, (e.clientY - r.top)/r.height*100);
      };
      const up = ()=>{ el.classList.remove('ml-dragging'); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
    });
    el.addEventListener('keydown', ev=>{
      const d = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]}[ev.key];
      if(!d) return;
      ev.preventDefault();
      const step = mapLayoutGrid || (ev.shiftKey ? 2 : 0.5);
      const cur = ensureLayout()[key];
      place(el, key, cur.x + d[0]*step, cur.y + d[1]*step);
    });
  });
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
function openConquestWorld(body){
  abandonMapLayoutEdit();
  const go = ()=>{ conquestWorldView = true; conquestSelectedNodeKey = null; renderConquestSubTab(body || document.getElementById('playSubBody'));
    const w = document.getElementById('conquestMain'); if(w && w.animate && !reducedMotion()) w.animate([{transform:'scale(1.35)', opacity:0, filter:'blur(6px)'}, {transform:'none', opacity:1, filter:'blur(0px)'}], {duration:380, easing:'cubic-bezier(.2,.8,.3,1)'}); };
  const mainEl = document.getElementById('conquestMain');
  if(conquestWorldView || !mainEl || !mainEl.animate || reducedMotion()){ go(); return; }
  mainEl.animate([{transform:'none', opacity:1, filter:'blur(0px)'}, {transform:'scale(.6)', opacity:0, filter:'blur(8px)'}], {duration:280, easing:'ease-in', fill:'forwards'});
  setTimeout(go, 270);
}
function mapTravelMs(steps){
  let t = 250;
  for(let k = 1; k <= Math.max(1, steps); k++) t += 100 + 200*Math.pow(0.72, k - 1);
  return Math.round(Math.min(t, 2600));
}
function compassDiamondSVG(mapId, locked){
  const g = 'cd-' + mapId;
  return `<svg class="compass-diamond" viewBox="0 0 100 100" aria-hidden="true">
    <defs><radialGradient id="${g}" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="var(--mt-a)"/><stop offset=".55" stop-color="var(--mt-b)"/><stop offset="1" stop-color="var(--mt-c)"/></radialGradient></defs>
    <polygon points="50,3 97,50 50,97 3,50" fill="${locked ? '#55585c' : `url(#${g})`}" stroke="#e9c46a" stroke-width="3.5"/>
    <polygon points="50,11 89,50 50,89 11,50" fill="none" stroke="rgba(255,240,200,.45)" stroke-width="1.2"/>
    <polygon points="50,16 56,44 84,50 56,56 50,84 44,56 16,50 44,44" fill="rgba(255,240,200,.16)" stroke="rgba(255,240,200,.55)" stroke-width="1"/>
    <circle cx="50" cy="50" r="19" fill="rgba(10,14,18,.55)" stroke="rgba(255,240,200,.6)" stroke-width="1.2"/>
    <text x="50" y="9.5" text-anchor="middle" font-size="7" font-weight="700" fill="#2b1d08">N</text>
  </svg>`;
}
function dungeonKeyCapNext(){ const cap = dungeonKeyCap(); return DUNGEON_KEY_CAP_STEPS.find(x=> x.cap === cap + 1) || null; }
function dungeonNoKeysText(){ return TX('ui.dungeon-no-keys', {h: Math.max(1, Math.round(dungeonNextTicketMs() / 3600000)), cap: dungeonKeyCap()}); }
function dungeonSweepLocked(btn){ try{ denyShake(btn); }catch(e){} try{ SoundKit.deny && SoundKit.deny(); }catch(e){} showToast(TX('ui.dungeon-sweep-locked'), 'warn'); }
function dungeonKeyRuleText(){ return TX('ui.dungeon-key-rule', {cap: dungeonKeyCap()}); }
function pl2ArenaTabsHTML(){
  let open = false; try{ open = gdPlayerOpen(); }catch(e){}
  const pane = sw2ArenaPane(), on = pane === 'coop', b = (k, ico, label, sel)=> `<button type="button" class="tab-btn ${sel ? 'active' : ''}" role="tab" aria-selected="${sel}" data-pl2-arena="${k}"><span class="tab-emoji" aria-hidden="true">${ico}</span> ${escapeHtml(label)}</button>`;
  return `<div class="pl2-arena-tabs" role="tablist">${b('modes', '🏅', TX('ui.sw2-ranked'), pane === 'modes')}${b('casual', '👥', TX('ui.sw2-casual'), pane === 'casual')}</div>`;
}
function dungeonKeyBtnHTML(id){
  if(!dailyDungeonsOpen()) return '';
  const k = dungeonKeyBadge(dungeonTicketsLeft());
  return `<button class="home-nav-btn dungeon-key-btn ${typeof playSubTab !== 'undefined' && playSubTab === 'dungeons' && currentTab === 'play' ? 'is-here' : ''}${k.empty ? ' is-empty' : ''}" id="${id}" type="button" title="${escapeAttr(k.tip)}" aria-label="${escapeAttr(k.tip)}"><span class="tab-emoji">🗝️</span><span class="dk-n" aria-hidden="true">${k.text}</span></button>`;
}
function openDungeonsFromKey(){
  if(typeof matchState !== 'undefined' && matchState && !matchState.over) return;
  if(!dailyDungeonsOpen() && !tabOpen('raid')) return;
  if(nav4Of(currentTab) === 'dungeons') return;
  try{ SoundKit.woodKnock(); }catch(e){}
  playSubTab = dailyDungeonsOpen() ? 'dungeons' : 'raid'; try{ exitConquestImmersive(); }catch(e){}
  if(currentTab !== 'play') switchTab('play'); else renderPlay();
}
function gdFillerDeck(seed, seat){
  try{
    if(!Ghosts || !Ghosts.generateGhostDeck) return null;
    const all = gdDefs(), defs = {}; Object.keys(all).forEach(id=>{ const d = all[id]; if(d && !d.token && !d.test && !CoopM.unsupportedCard(d) && !CoopM.noSlotCard(d)) defs[id] = d; });
    return Ghosts.generateGhostDeck(defs, 1  , ((seed >>> 0) + 7919 * (seat + 1)) >>> 0);
  }catch(e){ return null; }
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
function gdDeckOk(){ try{ return deckSizeOkOrWarn(); }catch(e){ return true; } }
function gdLocalCodes(){ try{ const o = JSON.parse(localStorage.getItem(GD_LOCAL_CODES_KEY) || '{}'), now = Date.now(); Object.keys(o).forEach(k=>{ if(!(o[k] > now)) delete o[k]; }); return o; }catch(e){ return {}; } }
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
function gdOnEvent(kind, d){
  const S = GD.s; if(!S) return;
  if(kind === 'roster'){ if(d && d.typeId && CoopM.DUNGEONS[d.typeId]) GD.typeId = d.typeId;   if(GD.phase === 'connecting'){ GD.phase = 'lobby'; clearTimeout(GD.joinTimer); GD.priv = null; gdPrivateClose(); } if(GD.phase === 'lobby') gdRender(); else gdRenderCoopBar(); return; }
  if(kind === 'full'){ showToast(TX('ui.ar3-full'), 'warn'); gdClose(true); return; }
  if((kind === 'floor' && !d.T) || (kind === 'caughtUp' && d.refused)) return gdDefsDiffer();
  if(kind === 'start'){ if(S.defsOk === false) return; GD.startSeed = d.seed >>> 0; gdFillCpuSeats(d);
    gdPayEnergy(GD.startSeed);
    if(GD.kind === 'live' && S.isHost && GD.roomId) try{ sbClient.from('coop_rooms').update({status: 'playing', updated_at: new Date().toISOString()}).eq('id', GD.roomId).then(()=>{}, ()=>{}); }catch(e){}
    return; }
  if(kind === 'floor'){ GD.floorEnd = null; gdStartFloorMatch(d.T); return; }
  if(kind === 'caughtUp'){ try{ gdFillCpuSeats(S.startMsg); }catch(e){} if(GD.kind !== 'solo' && S.startMsg && !d.ended){ GD.startSeed = S.startMsg.seed >>> 0; if(!GD.energyPaid) gdPayEnergy(GD.startSeed); }   if(d.T && !d.T.over){ GD.floorEnd = null; gdStartFloorMatch(d.T); } else if(d.ended){ gdRunEnded(d.ended); gdShow(); } return; }
  if((kind === 'act' || kind === 'round') && GD.kind === 'solo') setTimeout(()=>{ if(matchState && matchState.coop && GD.s === S) saveResumeSnapshot(); }, 0);
  if(kind === 'act' || kind === 'pending' || kind === 'part'){ gdRenderCoopBar(); return; }
  if(kind === 'reject'){ const by = d.by != null && d.by !== S.mySeat() ? gdSeatName(d.by) : null;
    showToast(d.why === 'taken' || d.why === 'cell' ? (by ? TX('ui.coop2-taken', {name: by}) : TX('ui.coop2-taken-anon')) : TX('ui.coop2-refused'), 'warn');
    const m = matchState; if(m && m.coop){ delete m.coop.origins[d.act && d.act.uid]; lastBoardSig = {1: null, 2: null}; fightSafe(renderHand, 'renderHand'); fightSafe(renderBoard, 'renderBoard'); fightSafe(updateControlsDisabled); } gdRenderCoopBar(); return; }
  if(kind === 'desync'){ try{ console.warn('[coop] out of step', d); }catch(e){} window.__bwCoopDesyncs = (window.__bwCoopDesyncs || 0) + 1; return; }
  if(kind === 'floorEnd'){ GD.floorEnd = Object.assign({}, d, {pay: gdPayFloor(d)}); GD.phase = 'floorEnd'; setTimeout(()=>{ if(GD.s && (GD.phase === 'floorEnd' || GD.phase === 'end')){ if(GD.phase === 'floorEnd') gdShow(); gdRewardsShow(); } }, 900); return; }
  if(kind === 'end'){ gdRunEnded(d.how); setTimeout(()=>{ if(GD.s) gdShow(); }, 900); return; }
  if(kind === 'hostChanged'){ if(d.hostId === S.me.peerId && GD.kind === 'live' && GD.roomId && GD.server4p) try{ sbClient.rpc('promote_coop_host', {p_room: GD.roomId}).then(()=>{}, ()=>{}); }catch(e){}
    showToast(d.hostId === S.me.peerId ? TX('ui.ar3-you-host') : TX('ui.ar3-host-now', {name: gdNameOfPeer(d.hostId)}), 'ok'); gdRender(); gdRenderCoopBar(); return; }
  if(kind === 'hostLost'){ gdRenderCoopBar(); return; }
}
function gdLedgerSet(seed, v){ const o = gdLedger(); o[seed] = Object.assign({}, o[seed], v, {at: Date.now()}); const k = Object.keys(o).sort((a, b)=> o[b].at - o[a].at); k.slice(30).forEach(x=>{ delete o[x]; }); try{ localStorage.setItem(GD_LEDGER_KEY, JSON.stringify(o)); }catch(e){} }
function gdEnergyBack(quiet){ const n = GD.energyPaid; if(!n) return; GD.energyPaid = 0; gdLedgerSet(GD.startSeed, {energy: null}); try{ const s = settleEnergy(); s.current += n; saveEnergyState(s); refreshEnergyHud(); if(!quiet) showToast(TX('ui.ar3-energy-back', {n}), 'ok'); }catch(e){} }
function gdStartFloorMatch(T){
  const S = GD.s; if(!S || !T) return;
  if(matchState) endMatch({coopKeep: true, keepResume: true});
  standardMatchActive = true; _stdDefsCache = null;
  { const sd = buildStandardDefs(), ov = CoopM.allOverlays(T.typeId, sd); Object.keys(ov).forEach(id=>{ sd[id] = Object.assign({}, ov[id], {name: gdNameOf(ov[id])}); }); }
  const seat = S.mySeat() != null ? S.mySeat() : 0;
  T.dgStart = T.players[2].hq.maxHp;
  try{ if(T.players[2].character) T.players[2].character.name = gdFloorName(T.floorIdx, T.typeId); }catch(e){}
  storyBeforeFight();
  matchState = {engine: T.W, players: T.players, sideOf: id=> id === 1 ? 'A' : 'B', stats: T.stats, over: false, winner: 0, selectedUid: null, log: [], round: T.round, resolving: false,
    mode: 'coop', active: 1, turnDone: {1: false, 2: false}, awaitingPass: false, deckTotals: {1: CoopM.seatData(T, seat).deck.length + 3, 2: T.players[2].deck.length + 3}, speedMult: 1,
    battleMode: 'open', leaderDefId: null, leaderUid: T.leaderUids[seat] != null ? T.leaderUids[seat] : null, raidRoundCap: T.cap, coopRoundOffset: (T.partStart || 1) - 1  , opponentName: gdFloorName(T.floorIdx, T.typeId),
    aiLevel: T.aiLevel, playRows: 'any', standard: true, enemyBehaviour: null, coop: {T, seat, origins: {}}};
  lastBoardSig = {1: null, 2: null}; knownBoardUids = new Set();
  if(!(T.floorIdx > 0) && !(T.round > 1)) try{ uip1Zoom('skull'); }catch(e){}
  GD.phase = 'fight'; gdHide(); gdRewardsClose(); GD.turnAt = performance.now(); centreFieldInFs._gdN = 0;
  try{ if(currentTab !== 'play') switchTab('play'); }catch(e){}
  renderPlay(); gdRenderCoopBar();
  dungeon1PartBanner(T);
}
function gdPendingUid(m, uid){ const S = GD.s; return !!(m && m.coop && S && Object.values(S.pending).some(p=> p.uid === uid)); }
function gdFullPaysLeft(){ let s = null; try{ s = JSON.parse(localStorage.getItem(GD_PAY_DAY_KEY) || 'null'); }catch(e){} return Math.max(0, GD_FULL_PAY_PER_DAY - (s && s.day === localDayKey() ? s.n | 0 : 0)); }
function gdRunEnded(how){
  const S = GD.s, cleared = S ? S.results.filter(x=> x === 'won').length : 0, total = gdPartCount(S && S.T ? S.T.typeId : GD.typeId);
  GD.phase = 'end'; GD.endInfo = {how, cleared, total};
  if(S && S.T && cleared && !GD.paid.some(p=> p.key === GD.startSeed + ':run')) try{ gdPayFloor({T: S.T}); }catch(e){}
  if(!cleared) gdEnergyBack();
  if(how === 'hostLeft') showToast(TX('ui.ar3-host-left'), 'warn');
  if(how !== 'left' && GD.kind === 'live' && S && S.isHost && GD.roomId) try{ sbClient.from('coop_rooms').update({status: 'done', updated_at: new Date().toISOString()}).eq('id', GD.roomId).then(()=>{}, ()=>{}); }catch(e){}
}
function gdMapId(id){ try{ const d = CoopM && CoopM.DUNGEONS[id || 'hollow']; return mapIdAt(id === 'hollow' || !id ? GD_OPEN_AFTER_MAP : d && d.mapNumber); }catch(e){ return null; } }
function gdHeadHTML(title, sub){
  return `<header class="gd-head"><div class="gd-title"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</div>
    <button type="button" class="btn small gd-leave ${GD.leaveArm > Date.now() ? 'is-armed' : ''}" data-gd-act="leave">${escapeHtml(GD.leaveArm > Date.now() ? TX('ui.ar3-leave-sure') : TX('ui.ar3-leave'))}</button></header>`;
}
function gdConnectingHTML(){ return gdHeadHTML(`👥 ${escapeHtml(gdThemedName(GD.typeId))}`, escapeHtml(TX('ui.ar3-room-title', {code: GD.code}))) + `<p class="gd-wait">${escapeHtml(TX('ui.ar3-connecting'))}</p>`; }
function dungeon1PayLineHTML(p){ const r = p && p.run; if(!r) return ''; return `<p class="gd-note dg1-pay-line">${escapeHtml(TX('ui.dungeon1-run-pay', {won: r.won, n: r.total, pct: Math.round(r.factor * 1000) / 10}))}</p>`; }
function gdWireOverlay(ov){
  ov.addEventListener('click', e=>{
    const S = GD.s; if(!S) return;
    const t = e.target, act = t.closest('[data-gd-act]');
    if(!act) return;
    const a = act.dataset.gdAct, seat = S.mySeat();
    if(a === 'leave'){ if(GD.leaveArm > Date.now() || GD.phase === 'end'){ gdClose(); } else { GD.leaveArm = Date.now() + 3000; gdRender(); setTimeout(()=>{ if(GD.s) gdRender(); }, 3100); } return; }
    if(a === 'close') return gdClose();
    if(a === 'copy'){ bwCopy(GD.code, TX('ui.ar3-copied')); return; }
    if(a === 'invite') return gdInvite(act.dataset.id, act.dataset.name);
    if(a === 'ready'){ const mine = seat != null && S.room.seats[seat]; if(!(mine && mine.ready) && (!gdDeckOk() || !gdEnergyOk())) return; return S.setReady(!(mine && mine.ready), publicDeck(myDeckCounts), matchLeaderId()); }
    if(a === 'start'){ if(!S.canStart()){ showToast(TX('ui.ar3-need-ready'), 'warn'); return; } if(!gdDeckOk() || !gdEnergyOk()) return; if(S.room.seats[0]){ S.room.seats[0].deck = publicDeck(myDeckCounts); S.room.seats[0].leader = matchLeaderId(); } return S.start(); }
    if(a === 'next') return S.nextFloor();
    if(a === 'switch'){ const t = act.dataset.type; if(!t || t === GD.typeId) return;
      if(!S.isHost || !S.setType(t)){ showToast(TX('ui.ar3-waiting-host'), 'warn'); return; } GD.typeId = t; try{ SoundKit.woodKnock(); }catch(err){} return gdRender(); }
  });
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
function worldDungeonStopsHTML(maps, pts, narrow, progress, firstLocked){
  const admin = typeof adminModeEnabled !== 'undefined' && adminModeEnabled;
  return DAILY_DUNGEONS.filter(dd=> dd.mapId).map(dd=>{
    const map = CONQUEST_MAPS.find(m=> m.id === dd.mapId); if(!map) return '';
    const open = !map.preview && isMapUnlocked(map, progress);
    if(!open && !admin) return '';
    const i = maps.findIndex(m=> m.id === map.parent); if(i < 0) return '';
    const p = pts[i], wx = p.x <= 50 ? Math.min(88, p.x + 48) : Math.max(12, p.x - 48), x = narrow ? (p.x < 50 ? 86 : 14) : wx, y = p.y + (narrow ? -60 : -Math.round(Math.max(0, 48 - Math.abs(wx - p.x)) * 2.5));
    const f = dungeonFloorProgress(map, progress), here = map.id === conquestSelectedMap, go = open || admin;
    const note = open ? ` · floor ${Math.min(f.total, f.done + 1)}/${f.total}` : map.preview ? ' · 🛠️ admin preview' : ' · 🛠️ locked for players';
    return `<svg class="world-branch" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="top:${Math.min(p.y, y)}px; height:${Math.max(2, Math.abs(p.y - y))}px"><line x1="${p.x}" y1="${p.y <= y ? 0 : 100}" x2="${x}" y2="${p.y <= y ? 100 : 0}"/></svg>
      <div class="world-stop is-side is-dungeon map-theme-${map.id} ${open ? '' : 'is-locked is-admin-mark'} ${here ? 'is-here' : ''}" style="left:${x}%; top:${y}px">
        <button type="button" class="world-diamond" ${go ? `data-world-map="${map.id}"` : 'disabled'} title="${escapeAttr(map.name + ' (' + TX('ui.ui6-dailies') + ')')}" aria-label="${escapeAttr((open ? '' : 'Admin, locked for players: ') + map.name + ' (' + TX('ui.ui6-dailies') + ')')}">${compassDiamondSVG(map.id, !open)}<span class="wd-ico">${map.icon}</span><span class="wd-tag" aria-hidden="true">🗝️</span></button>
        <div class="world-card"><div class="wc-name">${escapeHtml(map.name)}</div><div class="wc-sub">🗝️ ${escapeHtml(TX('ui.ui6-dailies'))}${note}</div></div>
      </div>`;
  }).join('');
}
function renderConquestWorld(mainEl, body, progress){
  const maps = mainConquestMaps();
  const narrow = (mainEl.clientWidth || innerWidth) < 600;
  const lanes = narrow ? [30, 70] : [50, 74, 50, 26];
  const ROW = narrow ? 132 : 168;
  const TOP = 200;
  const WM_BREAKS = [21, 41].filter(b=> maps.length > b), GAP = ROW, tierOf = i=> i > 40 ? 3 : i >= 21 ? 2 : 1, shift = i=> GAP * WM_BREAKS.filter(b=> i >= b).length;
  const pts = maps.map((m,i)=> ({x: lanes[i % lanes.length], y: TOP + i*ROW + shift(i)}));
  const h = TOP + (maps.length-1)*ROW + shift(maps.length - 1) + 110;
  const seg = (q, p)=>{ const my = (q.y + p.y)/2; return ` C ${q.x} ${my}, ${p.x} ${my}, ${p.x} ${p.y}`; };
  let d = '', d2 = '';
  pts.forEach((p,i)=>{ if(!i){ d = `M 50 110 C 50 ${(110 + p.y)/2}, ${p.x} ${(110 + p.y)/2}, ${p.x} ${p.y}`; return; } const q = pts[i-1], brk = WM_BREAKS.includes(i), cur = i < WM_BREAKS[0] ? 'd' : 'd2';
    if(!brk){ if(cur === 'd') d += seg(q, p); else d2 += seg(q, p); return; }
    const xs = narrow ? [12, 56, 14, 52] : [12, 60, 16, 64, 22], via = xs.map((x, k)=> ({x, y: q.y + (p.y - q.y) * (k + 1) / (xs.length + 1)}));
    if(i === WM_BREAKS[0]) d2 = `M ${q.x} ${q.y}`; let a = q; via.concat([p]).forEach(b=>{ d2 += seg(a, b); a = b; }); });
  const firstLocked = maps.findIndex(m=> !isMapUnlocked(m, progress));
  mainEl.className = 'conquest-main conquest-world';
  mainEl.innerHTML = `<button type="button" class="conquest-fs-btn" id="conquestFsBtn" aria-label="${document.body.classList.contains('conquest-immersive') ? 'Exit full screen' : 'Full-screen map'}">${document.body.classList.contains('conquest-immersive') ? '✕' : '⛶'}</button>
    <div class="conquest-scrim conquest-headline"><h3>🧭 The World</h3><p class="panel-sub">Every map at once. Pick a diamond to travel there.</p><div class="world-band tier-1"><span>${escapeHtml(TX('ui.wm1-tier1'))}</span></div></div>
    <div class="world-atlas" style="height:${h}px">
      <svg class="world-trail" viewBox="0 0 100 ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" />${d2 ? `<path class="tier-2" d="${d2}" />` : ''}</svg>
      <button type="button" class="world-home" id="worldHomeBtn" style="left:50%; top:70px" title="Back to Home" aria-label="Back to Home"><svg class="wh-compass" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="rgba(20,14,8,.35)" stroke="#e9c46a" stroke-width="2"/><polygon points="50,4 57,43 96,50 57,57 50,96 43,57 4,50 43,43" fill="rgba(255,240,200,.25)" stroke="#e9c46a" stroke-width="1.5"/><polygon points="50,20 54,46 80,50 54,54 50,80 46,54 20,50 46,46" fill="rgba(233,196,106,.35)"/><text x="50" y="13" text-anchor="middle" font-size="9" font-weight="800" fill="#f3e3bf">N</text></svg><span class="wh-nut">🌰</span><span class="wh-label">Home</span></button>
      ${maps.map((m,i)=>{
        const open = isMapUnlocked(m, progress);
        const hidden = !open && i > firstLocked;
        const here = m.id===conquestSelectedMap;
        return `<div class="world-stop tier-${tierOf(i)} map-theme-${m.id} ${open?'':'is-locked'} ${hidden?'is-fog':''} ${here?'is-here':''} ${(pts[i].x>60 || (pts[i].x===50 && i%4===2))?'label-left':''}" data-stop="${i}" style="left:${pts[i].x}%; top:${pts[i].y}px">
          <button type="button" class="world-diamond" ${open?`data-world-map="${m.id}"`:'disabled'} aria-label="${escapeAttr(TX('ui.mapsk-map', {n: i}) + ' · ' + (open?'':'Locked: ') + (hidden?'Unknown map':m.name))}">
            ${compassDiamondSVG(m.id, !open)}<span class="wd-ico">${open ? m.icon : (hidden ? '❔' : '🔒')}</span><b class="wd-num" aria-hidden="true">${i}</b>
          </button>
          <div class="world-card" data-lazy="${i}"></div>
        </div>`;
      }).join('')}
      ${worldDungeonStopsHTML(maps, pts, narrow, progress, firstLocked)}
    </div>`;
  const fb = document.getElementById('conquestFsBtn'); if(fb) fb.onclick = ()=> toggleConquestImmersive(body);
  { const hb = document.getElementById('worldHomeBtn'); if(hb) hb.onclick = ()=>{ try{ SoundKit.woodKnock(); }catch(e){} exitConquestImmersive(); switchTab('home'); }; }
  mainEl.querySelectorAll('[data-world-map]').forEach(b=> b.addEventListener('click', ()=>{
    const id = b.dataset.worldMap;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const go = ()=>{ conquestWorldView = false; conquestSelectedMap = id; conquestSelectedNodeKey = null; conquestZoomIn = !reduce; renderConquestSubTab(body); };
    if(reduce){ go(); return; }
    const r = b.getBoundingClientRect(), mr = mainEl.getBoundingClientRect();
    mainEl.style.transformOrigin = `${r.left + r.width/2 - mr.left}px ${r.top + r.height/2 - mr.top + mainEl.scrollTop}px`;
    mainEl.classList.add('world-zoom-out'); setTimeout(go, 260);
  }));
  const fill = el=>{
    const i = +el.dataset.lazy, m = maps[i]; if(el.dataset.filled) return; el.dataset.filled = '1';
    const open = isMapUnlocked(m, progress);
    if(!open){ const mn = `<div class="wc-num">${escapeHtml(TX('ui.mapsk-map', {n: i}))}</div>`;
      el.innerHTML = i > firstLocked ? `${mn}<div class="wc-name">Uncharted</div>` : `${mn}<div class="wc-name">${escapeHtml(m.name)}</div><div class="wc-sub">🔒 Clear the map before it</div>`; return; }
    const fightable = m.nodes.filter(n=> n.kind!=='raidboss' && n.kind!=='tutorial');
    const doneN = fightable.filter(n=> progress.completed.includes(conquestNodeId(m.id, n.key))).length;
    el.innerHTML = `<div class="wc-num">${escapeHtml(TX('ui.mapsk-map', {n: i}))  }</div><div class="wc-name">${escapeHtml(m.name)}</div>
      <div class="wc-bar"><span style="width:${fightable.length ? Math.round(100*doneN/fightable.length) : 0}%"></span></div>
      <div class="wc-sub">${doneN===fightable.length ? '✓ Cleared' : `${doneN}/${fightable.length} cleared`}${m.id===conquestSelectedMap ? ' · you are here' : ''}</div>`;
  };
  const cards = [...mainEl.querySelectorAll('[data-lazy]')];
  if('IntersectionObserver' in window){
    const io = new IntersectionObserver(es=> es.forEach(e=>{ if(e.isIntersecting){ fill(e.target); io.unobserve(e.target); } }), {root: mainEl.scrollHeight > mainEl.clientHeight ? mainEl : null, rootMargin: '200px 0px'});
    cards.forEach(c=> io.observe(c));
  } else cards.forEach(fill);
  const here = mainEl.querySelector('.world-stop.is-here');
  if(here) requestAnimationFrame(()=>{ const sc = mainEl.scrollHeight > mainEl.clientHeight ? mainEl : null; const top = here.offsetTop - 160; if(sc) sc.scrollTop = Math.max(0, top); else here.scrollIntoView({block:'center'}); });
  cqMapPillMount(mainEl, '🧭 ' + _t('World'));
  fxHook('mapWorldShown', mainEl);
}
function markCardRewardGot(nid, ids){ try{ const o = cardRewardGotMap(); o[nid] = [...new Set((o[nid] || []).concat(ids))]; localStorage.setItem(CARD_REWARD_GOT_KEY, JSON.stringify(o)); }catch(e){} }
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
function noteSwapOfferShown(){ try{ localStorage.setItem(SWAP_OFFERS_KEY, String(swapOffersShown() + 1)); }catch(e){} }
function swapCostBracket(d){ const c = (+(d && d.cost) || 0) + 2 * (+(d && d.stoneCost) || 0) + 3 * (+(d && d.metalCost) || 0); return c <= 0 ? 0 : c <= 2 ? 1 : c <= 4 ? 2 : 3; }
function deckSwapApply(s){
  const was = [s.out, s.in].map(id=> ({id, n: myDeckCounts[id] | 0, picks: deckCopyPicks(id)}));
  myDeckCounts[s.out]--; if(myDeckCounts[s.out] <= 0) delete myDeckCounts[s.out];
  myDeckCounts[s.in] = (myDeckCounts[s.in] | 0) + 1;
  setDeckCopyPicks(s.out, was[0].picks.slice(0, myDeckCounts[s.out] | 0));
  saveMyDeck(); renderMyDeckPanels();
  return ()=>{ was.forEach(w=>{ if(w.n) myDeckCounts[w.id] = w.n; else delete myDeckCounts[w.id]; setDeckCopyPicks(w.id, w.picks); }); saveMyDeck(); renderMyDeckPanels(); };
}
function noteGainedForSwap(id, source){
  try{
    if(SWAP_SKIP_SOURCES.has(source) || adminModeEnabled) return;
    if(swapOffersShown() >= SWAP_OFFERS_MAX || !swapTutorialDone()) return;
    if(!dominatedDeckCard(id)) return;
    queueDeckSwap({id, natural:true, strict:true});
  }catch(e){}
}
function ds2CrossSwap(root, pairs){
  try{
    if(!pairs){ const a = root.querySelector('.ds2-old'), b = root.querySelector('.ds2-new'); pairs = a && b ? [{a, b}] : []; }
    pairs.forEach(({a, b})=>{ if(!a || !b) return; const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      const dx = (rb.left + rb.width / 2) - (ra.left + ra.width / 2), dy = (rb.top + rb.height / 2) - (ra.top + ra.height / 2);
      if(reducedMotion() || !hasGsap()){ a.style.transform = `translate(${dx}px, ${dy}px) scale(.88)`; b.style.transform = `translate(${-dx}px, ${-dy}px) scale(1.08)`; return; }
      a.style.transition = b.style.transition = 'none'; b.style.zIndex = '3'; b.style.position = 'relative';
      gsap.timeline().to(b, {duration:.62, ease:'power2.inOut', keyframes:[{x:-dx / 2, y:-dy / 2 - 34, scale:1.14}, {x:-dx, y:-dy, scale:1.08}]}, 0)
        .to(a, {duration:.62, ease:'power2.inOut', keyframes:[{x:dx / 2, y:dy / 2 + 22, scale:.9}, {x:dx, y:dy, scale:.88}]}, 0);
    });
  }catch(e){}
}
function mapBossBusy(){ try{ return !!(s1lBusy() || document.querySelector('.fxf-lvlh, .fxf-lvl')); }catch(e){ return false; } }
function raidBossArt(b){ if(!b) return ''; if(b.art) return b.art; const c = RAID_BOSSES.find(x=> x.id === b.id); return (c && c.art) || ''; }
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
function net1RaidMerge(held, got){
  const seen = new Set(), out = [];
  (held || []).forEach(r=>{ if(r && r.sid && !seen.has(r.sid)){ seen.add(r.sid); out.push(r); } });
  (got || []).forEach(r=>{ if(r && r.sid && !seen.has(r.sid)){ seen.add(r.sid); out.push(r); } });
  return out.sort((a, b)=> (a.at - b.at) || (a.sid < b.sid ? -1 : a.sid > b.sid ? 1 : 0));
}
function markRaidCompleted(def){ const d = raidAutoDone(); if(!def || d[def.id]) return false; d[def.id] = Date.now(); try{ localStorage.setItem(RAID_AUTO_KEY, JSON.stringify(d)); }catch(e){} return true; }
async function confirmAdminRestartRaid(def){
  if(!adminModeEnabled || !def) return false;
  const go = await bwConfirm({title: TX('dialog.raid-restart-title', {name: def.name}), body: TX('dialog.raid-restart-body'), okLabel: TX('ui.raid-restart'), centre: true});
  if(!go) return false;
  const r = await adminRestartRaid(def);
  showToast(r.live ? TX('toast.raid-restarted-live', {name: def.name}) : TX('toast.raid-restarted-local', {name: def.name}), 'ok');
  return true;
}
function raidOwnAttempts(def, cycle){ const me = myGhostOwnerId(); return loadRaidPartAttempts().filter(a=> a.raidId === def.id && a.cycle === cycle).map(a=> a.owner === 'local-player' && me !== a.owner ? Object.assign({}, a, {owner: me}) : a); }
function raidPhaseOf(ps){ const bars = Math.max(1, ps.def.bars|0); return ps.defeated ? bars : Math.max(1, Math.min(bars, bars - Math.ceil(ps.barsLeft - 1e-9) + 1)); }
function raidShardsOf(raidId){ return Math.max(0, Number(((myCurrencies && myCurrencies.raidShards) || {})[raidId]) || 0); }
function raidRewardPools(def){
  const defs = getCardDefs(), w = id=> legendaryHeldBack(defs[id]) ? 0 : Math.max(0, +(PACK_RARITY_WEIGHT[defs[id].rarity || 'common'] ?? 4) || 0);
  let faction = []; try{ faction = factionTrackPool(); }catch(e){}
  return {pack: packCardPool(defs, 'basic', false, true  ), faction, raid: raidCardIds(def), rarityOf: id=> (defs[id] || {}).rarity || 'common', weight: w};
}
function grantRaidRewardCards(def, rw){
  const got = RaidM.rollRaidRewardCards(Object.assign({packFloor:'common', factionChance:0, raidCardChance:0}, rw), raidRewardPools(def));
  const out = [];
  got.pack.forEach(id=>{ unlockCardForPlayer(id, 'raidReward'); out.push({id, from:'pack'}); });
  got.faction.forEach(id=>{ unlockCardForPlayer(id, 'raidReward'); out.push({id, from:'faction'}); });
  got.raid.forEach(id=>{ unlockCardForPlayer(id, 'cardDrop'); out.push({id, from:'raid'}); });
  return out;
}
function raidRewardCardHTML(id, from){
  const c = raidRewardCardInfo(id, from); if(!c) return '';
  return `<button type="button" class="rw3-card" data-rw3-card="${escapeAttr(id)}" aria-label="${escapeAttr(c.aria + '. ' + c.tip)}" title="${escapeAttr(c.tip)}">`
    + `<span class="rw3-tile">${cardTileHTML(c.d, {inPlay:true})}</span>`
    + `<span class="rw3-txt"><b class="rw3-name">${escapeHtml(c.name)}</b><span class="rw3-rarity"><i style="background:${escapeAttr(c.color)}" aria-hidden="true"></i>${escapeHtml(c.rarity)}</span><span class="rw3-from">🃏 ${escapeHtml(c.fromLabel)}</span></span></button>`;
}
function raidParticipationText(p){
  if(p.leading) return TX('ui.raid-leading');
  if(p.strong) return TX('ui.raid-strong');
  if(p.participant) return TX('ui.raid-in');
  return TX('ui.raid-part-progress', {fights: p.fights, nf: p.rules.fights, damage: p.damage.toLocaleString(raidLocale()), nd: p.rules.damage.toLocaleString(raidLocale())});
}
function raidLastCycle(def, cyc){ const c = cyc - 1; if(raidRowsRead(def, c) === 'yes' || !raidOwnAttempts(def, c).length) return Promise.resolve(false);
  return liveRefreshRaidParts(def.id, c).then(ch=>{ if(ch && raidRowsRead(def, c) === 'wait') setTimeout(()=>{ if(playSubTab === 'raid' && !matchState && document.querySelector('.raid-hub, .raid2-panel')) renderRaidSubTab(document.getElementById('playSubBody')); }, 61000); return ch; }); }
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
async function adminRaidDamage(def, frac){
  const now = Date.now(), cycle = RaidM.cycleOf(now), plan = [], fake = [], inst = myRaidInstance(def, cycle);
  let st = currentRaidStateFor(def, now), left = Math.round(st.total * Math.max(0, Math.min(1, frac)));
  for(let guard = 0; left > 0 && guard < 20; guard++){
    const ps = st.parts.find(x=> !x.locked && !x.defeated); if(!ps) break;
    const n = Math.min(left, Math.ceil(ps.remaining)); if(!(n > 0)) break;
    plan.push({part: ps.id, n}); left -= n;
    fake.push({raidId: def.id, part: ps.id, cycle, instance: inst, owner:'admin', contribution: n, at: now});
    st = currentRaidStateFor(def, now, {extra: fake});
  }
  let live = false, dealt = 0;
  for(const step of plan){
    let ok = false;
    if(typeof sbClient !== 'undefined' && sbClient && cloudCardAdmin){
      try{ const { error } = await sbClient.rpc('admin_raid_damage', {p_boss_id: RaidM.partKey(def.id, step.part, inst), p_cycle: cycle, p_amount: step.n}); ok = !error; }catch(e){ ok = false; } }
    if(ok){ live = true; delete liveRaidParts[def.id + ':' + cycle]; }
    else { const l = loadRaidPartAttempts(); l.push({raidId: def.id, part: step.part, cycle, instance: inst, owner:'admin', name:'Admin', contribution: step.n, dealt: 0, overwhelmed: false, at: Date.now(), admin: true}); saveRaidPartAttempts(l); }
    dealt += step.n;
  }
  if(live) try{ await liveRefreshRaidParts(def.id, cycle); }catch(e){}
  return {dealt, live, steps: plan.length};
}
function trenchAllies(def, liveRows, seed){
  const defs = getCardDefs(), mine = [myGhostOwnerId(), cloudUserId].filter(Boolean);
  const out = [], seen = new Set(mine);
  (liveRows||[]).forEach(r=>{
    if(out.length >= 2 || seen.has(r.owner_id) || !r.deck || !Object.keys(r.deck).length) return;
    if(Object.keys(r.deck).some(id=> !defs[id])) return;
    seen.add(r.owner_id);
    out.push({owner: r.owner_id, name: r.display_name || 'Raider', deck: r.deck, level: Ghosts.simpleDeckLevel(defs, r.deck), real: true});
  });
  const defaults = (def.allyDecks||[]).filter(d=> d.deck && Object.keys(d.deck).every(id=> defs[id]));
  let k = 0;
  while(out.length < 2){
    if(defaults.length){ const d = defaults[(seed + k*7) % defaults.length]; k++; if(out.some(o=> o.name===d.name) && k < 20) continue; out.push({owner:'default-'+d.name, name: d.name, deck: d.deck, level: Ghosts.simpleDeckLevel(defs, d.deck), real:false}); }
    else { const deck = Ghosts.generateGhostDeck(defs, 3, (seed+k)>>>0); k++; out.push({owner:'stand-in-'+k, name: (Ghosts.ghostIdentity(seed+k)||{}).name || 'Stand-in', deck, level: Ghosts.simpleDeckLevel(defs, deck), real:false}); }
  }
  return out;
}
function guildScaledBramble(hp, stagePct){
  let g = 0; try{ g = guildBrambleHpPct(); }catch(e){ g = 0; }
  return (typeof BramblewoodGuild !== 'undefined') ? BramblewoodGuild.scaleBramble(hp, stagePct, g) : RaidM.scaleCastle(hp, stagePct);
}
function raidLeaderCapOf(def){ const n = Math.round(Number(def && def.leaderCostCap) || 0); return n > 0 ? n : 0; }
function raidBossUnitName(base, name){ return RAID_BOSS_UNIT_NAMES[base] || ('Great ' + String(name || base).replace(/^(The|A) /, '')); }
function raidBrambleOf(def, partId){
  const base = RAID_BRAMBLES[def && def.id] || {}, own = (def && def.bramble) || {};
  const b = Object.assign({}, base, own, (partId && base.parts && base.parts[partId]) || {}, (partId && own.parts && own.parts[partId]) || {});
  let name = b.name || ''; if(!name && b.nameTx) try{ name = b.nameTx(); }catch(e){ name = ''; }
  return name ? {name, icon: b.icon || '🏰', art: b.art || ''} : null;
}
function raidBrambleAbilityLines(attacks){
  return (attacks || []).map(a=>{ const v = {name: a.name || (a.pattern === 'frontRow' ? 'Tail Sweep' : 'Tentacle Smack'), every: Math.max(1, a.every || 1), dmg: raidAtkDmgText(a)};
    return a.pattern === 'column' ? TX('ui.u3-smack-desc', {name: v.name, every: v.every, dmg: v.dmg}) : a.pattern === 'frontRow' ? TX('ui.u3-sweep-desc', {name: v.name, every: v.every, dmg: v.dmg}) : a.pattern === 'single' ? TX('ui.eq2-strike-desc', {name: v.name, every: v.every, dmg: v.dmg})   : ''; }).filter(Boolean);
}
function raidBrambleAbsHTML(lines, notes){
  return lines.length ? `<ul class="u3-bramble-abs">${lines.map((t, i)=> `<li>${/^Tail/.test(t) ? '🌊' : '🦑'} ${escapeHtml(t)}${notes && notes[i] ? ` <small>(${escapeHtml(notes[i])})</small>` : ''}</li>`).join('')}</ul>` : '';
}
function raidSpeedOf(){ return (matchState && matchState.speedMult) || 1; }
function raidDeathBeatMs(){ return Math.max(18, Math.round((raidLowFx() ? 300 : 560) / raidSpeedOf())); }
function raidStaggerNext(ev, nx, over){
  if(!raidStrikeEv(ev) || !raidStrikeEv(nx) || raidStrikerOf(ev) === raidStrikerOf(nx)) return 0;
  if(over && (ev.type === 'hitHQ' || ev.field === 'volleyCastle')) return 0;
  return raidStaggerMs();
}
function raidStrikeVfx(ev){
  const m = matchState; if(!m || !ev) return;
  const castle = ev.field === 'volleyCastle', isMine = ev.fromSide === 'A', simple = raidLowFx();
  const from = boardCardEl(ev.fromUid);
  let target = null; try{ target = castle ? hqTileEl(ev.side) : boardCardEl(ev.uid); }catch(e){}
  const am = animMs(), impact = simple ? Math.max(30, am.impactPad) : am.windup + am.impactPad;
  if(from){ if(m.movedUids) m.movedUids.add(String(ev.fromUid));
    if(!simple){ let leanX = 0;
      if(target && !castle){ const a = from.getBoundingClientRect(), t = target.getBoundingClientRect(); leanX = Math.max(-16, Math.min(16, ((t.left + t.width/2) - (a.left + a.width/2)) * 0.12)); }
      try{ animateAttacker(ev.fromUid, isMine, {leanX, toCastle: castle}); }catch(e){} }
    else { from.classList.remove('raid-strike-flash'); void from.offsetWidth; from.classList.add('raid-strike-flash'); setTimeout(()=> from.classList.remove('raid-strike-flash'), 420); } }
  try{ panCameraToShowUid(ev.fromUid); }catch(e){}
  let done; const pr = new Promise(res=> done = res); pr.landed = false;
  if(!castle && ev.uid != null){ const pi = m._pendingImpacts || (m._pendingImpacts = {}); pi[String(ev.uid)] = pr; }
  setTimeout(()=>{
    try{ if(matchState === m){
      if(castle){ if(target){ dnFloat(hqRibbonFloatAnchor(ev.side) || target, ev.dmg, {type: ev.dmgType, crit: ev.crit, addCls:'hq-big', fit:false});   if(!simple) try{ shakeEl(target); }catch(e){} }
        if(ev.dmg > 0) displayHqDamage(m, ev.side, ev.dmg); }
      else { const rc = m.replayCards && m.replayCards[ev.uid]; if(rc && ev.dmg > 0) rc.hp = Math.max(0, (rc.hp||0) - ev.dmg);
        try{ updateCardHpDisplay(ev.uid); }catch(e){}
        const el = boardCardEl(ev.uid); if(el){ dnFloat(el, ev.dmg, {type: ev.dmgType, crit: ev.crit, mods: ev.mods, blocked: ev.armorBlocked});   if(!simple){ try{ impactSquash(el, ev.dmg||0); }catch(e){} try{ shakeEl(el); }catch(e){} } } }
      if(target) SoundKit.at(target, ()=> SoundKit.hitAt(ev.dmg||0, castle)); } }catch(e){}
    pr.landed = true; done(); }, impact);
}
function raidReplayReserveSpawn(m, pid, p, ev, from){
  const rows = m && m.replayReserve && m.replayReserve[pid], r = +p.row, sl = +p.slot, u = p.uid;
  if(!rows || !rows[r - 1] || !Number.isInteger(sl) || u == null) return null;
  rows[r - 1][sl] = u;
  if(!m.replayCards) m.replayCards = {};
  if(!m.replayCards[u]){
    let live = null; ((m.players[pid] || {}).reserve || []).forEach(rw=> Object.keys(rw).forEach(k=>{ if(rw[k] && String(rw[k].uid) === String(u)) live = rw[k]; }));
    if(!live){ const d = getCardDefs()[(ev && ev.defId)] || {};
      live = {uid: u, defId: ev && ev.defId, slot: sl, atk: d.attack || 0, baseAtk: d.attack || 0, hp: d.health || 1, maxHp: d.health || 1, wait: d.wait || 0, effects: d.effects || {}}; }
    m.replayCards[u] = Object.assign({}, live, {slot: sl, reserveCard: live}); (m._replayResUids = m._replayResUids || []).push(u);
  }
  if(typeof document === 'undefined') return null;
  const rowEl = document.querySelector(`#battlefieldInner .reserve-row[data-respid="${pid}"][data-resrow="${r}"]`); if(!rowEl) return null;
  const range = m._slotRange || 0, cells = rowEl.querySelectorAll(':scope > .board-card'), i = sl + range;
  if(!range || cells.length !== 2 * range + 1 || i < 0 || i >= cells.length) return null;
  const rc = m.replayCards[u], c = Object.assign({}, rc.reserveCard || rc, {hp: rc.hp, maxHp: rc.maxHp, atk: rc.atk, slot: sl});
  const tmp = document.createElement('div'); tmp.innerHTML = boardCardHTML(c, getCardDefs(), {pid, extraClass: 'is-reserve'});
  const el = tmp.firstElementChild; if(!el) return null;
  cells[i].replaceWith(el); try{ knownBoardUids.add(String(u)); }catch(e){} try{ applySkinClasses(el); }catch(e){}
  try{ window.__bwRowSpawns = (window.__bwRowSpawns || 0) + 1; }catch(e){}
  const lvl = (typeof fxLevel === 'function') ? fxLevel() : 'high';
  if(from && hasGsap() && !reducedMotion() && lvl !== 'none' && lvl !== 'low'){ const er = el.getBoundingClientRect();
    if(er.width) gsap.from(el, {x: from.x - (er.left + er.width / 2), y: from.y - (er.top + er.height / 2), scale: .45, opacity: 0, rotation: from.rotate || 0, duration: .38, ease: 'back.out(1.5)', clearProps: 'transform,opacity'}); }
  return el;
}
function raidSmackRoll(m, round, i, salt){
  const s = ((Number(m && m.raidSeed) >>> 0) ^ Math.imul((round|0) + 1, 0x9E3779B1) ^ Math.imul((i|0) + 1, 0x85EBCA77) ^ Math.imul(salt|0, 0xC2B2AE3D)) >>> 0;
  return seededRng(s)();
}
function raidSmackBack(m, round, i){ return raidSmackRoll(m, round, i, 0) < RAID_SMACK_BACK_CHANCE; }
function raidSpecials(m, events){
  for(let k = 0; k < Math.min(3, m.raidExtraVolley || 0) && m.engine.reserveVolley; k++){ m.engine.reserveVolley(m.players, m.sideOf, 2, m.stats, events); m.engine.removeDeadCards(m.players, m.sideOf, {}, m.stats, events); }
  const atks = m.raidAttacks || []; if(!atks.length) return;
  const pl = m.players[1], E = m.engine, round = m.round; m.raidPending = m.raidPending || {};
  atks.forEach((a, i)=>{
    const every = Math.max(1, a.every||1); if(round % every !== 0) return;
    if(a.pattern === 'column'){
      const p = m.raidPending[i] && m.raidPending[i].kind ? m.raidPending[i] : raidSmackTarget(m, round, i, a); delete m.raidPending[i];
      const dmg = raidSmackDmg(m, round, i, a);
      let hit = [], ev;
      if(p.kind === 'row'){
        const row = [p.row, 0, 1, 2].find(r=> raidRowUnits(pl, E, r).length); hit = row == null ? [] : raidRowUnits(pl, E, row);
        ev = {type:'raidSmack', kind:'row', name:a.name || 'Smack', row: row == null ? p.row : row, col:null, dmg, hits:hit.length};
      } else {
        const col = p.col != null ? p.col : raidPickColumn(m, round, i); hit = col == null ? [] : raidColUnits(pl, E, col);
        ev = {type:'raidSmack', kind:'column', name:a.name || 'Smack', col, row:null, dmg, hits:hit.length};
      }
      ev.rolled = raidAtkRange(a).hi > raidAtkRange(a).lo || undefined;
      ev.struck = hit.map(c=>{ const d = E.damageCardFlat(c, dmg, 'physical', null); return {uid: c.uid, dmg: d, mods: E.hitModsFor ? E.hitModsFor(c.uid) : undefined}; });
      if(!hit.length) pl.hq.hp = Math.max(0, pl.hq.hp - dmg);
      (pl.reserve||[]).forEach(row=> Object.keys(row).forEach(sl=>{ if(row[sl].hp <= 0) delete row[sl]; }));
      events.push(ev);
    } else if(a.pattern === 'single'){
      const units = [0, 1, 2].flatMap(r=> raidRowUnits(pl, E, r)), dmg = a.dmg || 0, name = a.name || 'Strike';
      if(!units.length){ pl.hq.hp = Math.max(0, pl.hq.hp - dmg); events.push({type:'raidStrike', name, dmg, uid:null}); return; }
      const atkOf = c=> (c.atk || 0) + (c.phaseAtk || 0), top = Math.max(...units.map(atkOf)), best = units.filter(c=> atkOf(c) === top);
      const aim = best[Math.min(best.length - 1, Math.floor(raidSmackRoll(m, round, i, 4) * best.length))], tgt = (E.redirectToGuardian ? E.redirectToGuardian(pl, aim) : aim) || aim;
      const d = E.damageCardFlat(tgt, dmg, 'physical', null);
      events.push({type:'raidStrike', name, dmg:d, uid:tgt.uid, defId:tgt.defId, aimUid:aim.uid, aimDefId:aim.defId, guard: tgt !== aim, mods: E.hitModsFor ? E.hitModsFor(tgt.uid) : undefined});
      (pl.reserve||[]).forEach(row=> Object.keys(row).forEach(sl=>{ if(row[sl].hp <= 0) delete row[sl]; }));
    } else if(a.pattern === 'frontRow'){
      const hit = E.allBoardCards(pl).filter(c=> c.hp > 0), struck = hit.map(c=>{ const d = E.damageCardFlat(c, a.dmg||0, 'physical', null); return {uid: c.uid, dmg: d, mods: E.hitModsFor ? E.hitModsFor(c.uid) : undefined}; });
      events.push({type:'raidSmack', name:a.name || 'Sweep', col:null, dmg:a.dmg||0, hits:hit.length, front:true, struck});
    }
  });
  E.removeDeadCards(m.players, m.sideOf, {}, m.stats, events);
  atks.forEach((a, i)=>{ if(a.pattern === 'column' && (round + 1) % Math.max(1, a.every||1) === 0) m.raidPending[i] = raidSmackTarget(m, round + 1, i, a); });
}
function recordRaidAttempt(def, partId, cycle, dealt, overwhelmed, rank){
  const part = (def.parts||[]).find(p=> p.id===partId);
  const contribution = RaidM.contributionFor(def, dealt, overwhelmed, part, rank);
  const m = {raidPart: partId, raidCycle: cycle}, inst = myRaidInstance(def, cycle);
  const attempt = {raidId: def.id, part: m.raidPart, cycle: m.raidCycle, instance: inst, owner: myGhostOwnerId(), name: (myProfile && myProfile.name) || 'You', contribution, dealt, overwhelmed, rank: rank || null, at: Date.now()};
  const list = loadRaidPartAttempts(); list.push(attempt); saveRaidPartAttempts(list);
  livePushRaidAttempt({bossId: RaidM.partKey(def.id, m.raidPart, inst), cycle: m.raidCycle, name: attempt.name, avatar: loadAvatar(), deck: Object.assign({}, myDeckCounts), damage: contribution, won: overwhelmed}, ok=>{
    if(!ok) return; const l = loadRaidPartAttempts(); const x = l.find(a=> a.at===attempt.at); if(x){ x.pushed = true; saveRaidPartAttempts(l); }
    const k = def.id+':'+m.raidCycle; if(liveRaidParts[k]) liveRaidParts[k].rows.push(Object.assign({}, attempt, {owner: cloudUserId, live:true}));
  });
  bumpQuestCounter('raidDamage', contribution);
  const minDamage = Number(def.minDamage) || 120, below = dealt < minDamage;
  const g = econPay('raids', 'gold', below ? 8 : Math.round(contribution/RAID_ATTEMPT_PAY.goldPer)), d = econPay('raids', 'dust', below ? 6 : 3 * Math.round(contribution/RAID_ATTEMPT_PAY.dustPer));
  if(g>0) grantCurrency('gold', g); if(d>0) grantCurrency('dust', d);
  const ink = below ? 1 : 1 + Math.min(4, Math.floor(dealt / (minDamage * 2))); for(let i = 0; i < ink; i++) try{ unlockCardForPlayer('abyssal-ink', 'materia'); }catch(e){}
  const after = currentRaidStateFor(def);
  return {contribution, gold:g, dust:d, ink, below, minDamage, remainingAfter: Math.round((after.byId[partId]||{remaining:0}).remaining),
    myTotal: Math.round((after.contributors || {})[myGhostOwnerId()] || 0)};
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
function tutorialRewards2Cfg(){ const cfg = (typeof tutorialCfg!=='undefined' && tutorialCfg) || {}; return Object.assign({}, STARTER_CFG_DEFAULT.rewards2, cfg.rewards2 || {}); }
function tutorialRewards2(pick, forGrant){ if(TUTORIAL_FACTION_REWARDS) return tutorialFactionRewards(2, forGrant);
  const r = tutorialRewards2Cfg(); return (r[pick] || r.both || []).filter(id=> getCardDefs()[id]); }
function countsFromIds(ids, copies){ const c={}; ids.forEach(id=> c[id]=(c[id]||0)+copies); return c; }
function tutorialCuratedPool(pick){
  const wait0 = tutorialBasicsByWait(pick, 0), wait1 = tutorialBasicsByWait(pick, 1);
  return wait0.slice(0, 5).concat(wait1.slice(0, 5));
}
function tutorialSummaryNode(node){
  if(!node || node.kind !== 'tutorial') return node;
  const st = node.stage === 2 ? 2 : 1;
  let rival = {}; try{ rival = tutorialDecksFor(st, loadFactionChoice() || 'both').rival || {}; }catch(e){ rival = {}; }
  let hp = Number(node.tutHp) || 0; try{ if(!hp && tutorialCfg && tutorialCfg.rivalHp) hp = tutorialCfg.rivalHp + (st >= 2 ? 2 : 0); }catch(e){}
  const sc = !node.showcase ? tutorialShowcaseId(node) : null;
  return Object.assign({}, node, {deck: rival}, hp > 0 ? {hqHp: hp} : {}, sc ? {tutShowcase: sc} : {});
}
function showTutorialDeckPicker(){
  const el = document.getElementById('tutorialDeckPickerScreen');
  if(!el){ startTutorialMatch(3, null); return; }
  const pick = loadFactionChoice() || 'both';
  const pool = tutorialCuratedPool(pick);
  const defs = getCardDefs();
  tutorialPickerSelected = new Set(pool.slice(0,6));
  const MIN_PICKS = 4;
  function renderPicker(){
    const startBtn = document.getElementById('tdpStartBtn');
    const countEl = document.getElementById('tdpCount');
    if(countEl) countEl.textContent = `${tutorialPickerSelected.size} selected`;
    if(startBtn) startBtn.disabled = tutorialPickerSelected.size < MIN_PICKS;
    el.querySelectorAll('.tdp-card').forEach(tile=>{
      tile.classList.toggle('selected', tutorialPickerSelected.has(tile.getAttribute('data-cardid')));
    });
  }
  el.querySelector('.tdp-list').innerHTML = pool.map(id=>{
    const d = defs[id] || {};
    return `<button type="button" class="tdp-card" data-cardid="${id}">
      <span class="tdp-ico">${d.icon||'🃏'}</span>
      <span class="tdp-name">${d.name||id}</span>
      <span class="tdp-stats">⚔️${d.attack||0} ❤️${d.health||0}${d.wait?` ⏳${d.wait}`:''}${d.cost?` 🪵${d.cost}`:''}</span>
    </button>`;
  }).join('');
  el.querySelectorAll('.tdp-card').forEach(tile=>{
    tile.addEventListener('click', ()=>{
      const id = tile.getAttribute('data-cardid');
      if(tutorialPickerSelected.has(id)) tutorialPickerSelected.delete(id); else tutorialPickerSelected.add(id);
      renderPicker();
    });
  });
  const startBtn = document.getElementById('tdpStartBtn');
  if(startBtn) startBtn.onclick = ()=>{
    if(tutorialPickerSelected.size < MIN_PICKS) return;
    el.hidden = true;
    startTutorialMatch(3, Array.from(tutorialPickerSelected));
  };
  renderPicker();
  el.hidden = false;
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
function tutorialHatchlingIfAllZero(id){
  const d = copyBaseDef(id); if(!d || cardBaseLevel(d) <= 0 || topCopyLevel(id) > 0 || (myCardLevels[id] | 0) > cardBaseLevel(d)) return;
  if(myCardLevels[id] === cardBaseLevel(d)){ delete myCardLevels[id]; try{ saveCardLevels(); }catch(e){} }
  if(!hatchlingIds().has(id)){ hatchlingIds().add(id); saveHatchlings(); }
}
function tutorialStarterCopiesLevel0(deck){
  try{ const ready = copyModelOn();
    Object.entries(deck || {}).forEach(([id, n])=>{ if((typeof HERO_ID !== 'undefined' && id === HERO_ID) || id === 'wandering-traveller') return;
      const a = myCardCopies[id] = myCardCopies[id] || [];
      while(a.length < (n | 0)){ const c = {foil:false, m:1, uid: newCopyUid()}; if(ready) tutorialMarkLevel0(id, c); a.push(c); }
      if(ready) tutorialHatchlingIfAllZero(id); });
    saveCardCopies(); }catch(e){}
}
function saveEggChoiceQueue(q){ try{ localStorage.setItem(EGG_CHOICE_KEY, JSON.stringify(q.slice(-20))); }catch(e){} }
function eggChoiceDialog(id, uid){
  return new Promise(resolve=>{
    const defs = getCardDefs(), d = defs[id] || {}, c = copyByUid(id, uid), lv = c ? copyLevel(id, c) : 0, pool = eggHatchPool(d);
    const fixed = d.hatchInto && d.hatchInto.defId ? defs[d.hatchInto.defId] : null;
    const adult = fixed ? fixed.name : TX('ui.egg-choice-random', {kind: (()=>{ try{ return eggKindLabel(d); }catch(e){ return ''; } })()});
    const title = TX('ui.egg-choice-title'), body = pool.length ? TX('ui.egg-choice-body', {name: d.name || id, lv, adult}) : TX('ui.egg-choice-body-nohatch', {name: d.name || id, lv});
    let tile = ''; try{ tile = cardTileHTML(d, {size:'full'}); }catch(e){}
    const ov = document.createElement('div'); ov.className = 'modal-overlay bw-text-dialog egg-choice-ov';
    ov.innerHTML = `<div class="egg-choice-bg" aria-hidden="true">${tile}</div><div class="modal egg-choice-modal" role="alertdialog" aria-modal="true" aria-label="${escapeAttr(title)}">
      <div class="modal-head-row"><h2>🥚 ${escapeHtml(title)}</h2></div>
      <p class="panel-sub">${escapeHtml(body)}</p>
      <div class="modal-actions"><button type="button" class="btn ghost" data-k="stay">${escapeHtml(TX('ui.egg-choice-stay'))}</button>${pool.length ? `<button type="button" class="btn primary" data-k="hatch">🐣 ${escapeHtml(TX('ui.egg-choice-hatch'))}</button>` : ''}</div></div>`;
    document.body.appendChild(ov);
    const done = k=>{ ov.remove(); resolve(k); };
    ov.querySelectorAll('[data-k]').forEach(b=> b.onclick = ()=> done(b.dataset.k));
    ov.onkeydown = e=>{ if(e.key === 'Escape'){ e.stopPropagation(); done('stay'); } };
    setTimeout(()=>{ try{ (ov.querySelector('.btn.primary') || ov.querySelector('button')).focus(); }catch(e){} }, 30);
  });
}
function winTitle(m){ return ((m && (m.round||0)) % 4 === 3) ? 'Hurrah!' : 'Victory!'; }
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
function minusOne(counts, id){ const c = Object.assign({}, counts); if(c[id]>0){ c[id]-=1; if(!c[id]) delete c[id]; } return c; }
function fightGrant(m, kind, amount){
  if(!(amount > 0)) return;
  if(m && m.fightReward && !m.fightReward.settled){ m.fightReward.local[kind] = (m.fightReward.local[kind]||0) + amount; return; }
  grantCurrency(kind, amount);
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
function planWaveSummons(pl, turns, pitches, drawOne, defs){
  defs = defs || getCardDefs();
  const val = id=>{ const d = defs[id] || {}; return (d.attack||0) + (d.health||0)*0.5 + Object.keys(d.effects||{}).length*2 + (d.cost||0)*1.5; };
  const costOf = id=> Math.max(0, Number((defs[id]||{}).cost)||0);
  const playable = id=>{ const d = defs[id]; return !!d && !d.test && !d.token && !(d.graceCost > 0) && !(d.devilryCost > 0) && !(d.exileCost && d.exileCost.count) && d.attack != null && !/Spell|Field|Castle/.test((d.archetypes||[]).join(' ')) && d.type !== 'spell'; };
  let pitched = 0; const plays = [], pitchedCards = [];
  for(let t = 0; t < turns; t++){
    drawOne();
    const best = budget=> pl.hand.filter(h=> playable(h.defId) && costOf(h.defId) <= budget).sort((a,b)=> val(b.defId) - val(a.defId))[0] || null;
    let now = best(pl.lumber);
    if(pitched < pitches && pl.hand.length >= 2){
      const withPitch = best(pl.lumber + 1);
      const worth = withPitch && (!now || val(withPitch.defId) > val(now.defId)*1.25);
      if(worth || !now){
        const weakest = pl.hand.filter(h=> h !== withPitch).sort((a,b)=> val(a.defId) - val(b.defId))[0];
        if(weakest){ pl.hand.splice(pl.hand.indexOf(weakest), 1); pitchedCards.push(weakest); pitched++; pl.lumber += 1; now = best(pl.lumber); }
      }
    }
    if(now){ pl.hand.splice(pl.hand.indexOf(now), 1); pl.lumber -= costOf(now.defId); plays.push({card: now, turn: t}); }
  }
  pl.lumber = Math.max(0, pl.lumber);
  return {plays, pitchedCards};
}
function deckStatGain(deck, L, defs, legacy){
  const metric = ROAD_LEVEL_CURVE.paceMetric || 'ah', ww = metric === 'sum' ? (s=> 2 * (s.attack || 0) + (s.health || 0)) : (s=> ((s.attack || 0) + 1) * Math.max(1, s.health || 0));
  let w0 = 0, w = 0, n = 0;
  for(const [id, k] of Object.entries(deck || {})){ const b = defs[id]; if(!b || (b.attack == null && b.health == null) || !(k > 0)) continue;
    const p = ww(b); if(!(p > 0)) continue; let a, c, f;
    if(legacy && Math.abs(L - Math.round(L)) < 1e-6){ a = c = ww(legacyStatsAt(b, Math.round(L))); f = 0; }
    else if(legacy){ const steps = [0, 1, 3, 6, 9, 10, 11]; let i = 0; while(i < steps.length - 1 && steps[i + 1] <= L) i++; const lo = steps[i], hi = steps[Math.min(steps.length - 1, i + 1)];
      f = hi > lo ? (L - lo) / (hi - lo) : 0; a = ww(legacyStatsAt(b, lo)); c = f > 0 ? ww(legacyStatsAt(b, hi)) : a; }
    else { const base = cardBaseLevel(b), lo = Math.floor(L); f = L - lo; a = ww(statsAtLevel(b, Math.max(base, lo))); c = f > 0 ? ww(statsAtLevel(b, Math.max(base, lo + 1))) : a; }
    const v = a + f * (c - a);
    if(metric === 'sum'){ w0 += k * p; w += k * v; } else { w += k * (v / p); n += k; } }
  if(metric === 'sum') return w0 > 0 ? w / w0 - 1 : null;
  return n > 0 ? w / n - 1 : null;
}
function enemyLevelKeepingPace(node, g, cap){
  const map = mapOfNode(node); if(!map || !node.deck) return null;
  let ref = null; try{ ref = referenceDeckFor(map.id, node); }catch(e){} if(!ref) return null;
  const defs = referenceBaseDefs(), key = JSON.stringify([node.deck, g, cap, ref.level, ref.deck]);
  if(ENEMY_PACE_CACHE.has(key)) return ENEMY_PACE_CACHE.get(key);
  const Lold = legacyLevelForGain(g), eOld = deckStatGain(node.deck, Lold, defs, true);
  const pNew = ref.level > 0 ? deckStatGain(ref.deck, ref.level, defs, false) : 0, pOld = ref.level > 0 ? deckStatGain(ref.deck, ref.level, defs, true) : 0;
  let out = null;
  if(eOld != null && pNew != null && pOld != null){
    const want = (1 + eOld) * (1 + pNew) / (1 + pOld) - 1, at = L=> deckStatGain(node.deck, L, defs, false);
    let lo = 1, hi = cap; if(at(hi) <= want) out = hi; else if(at(lo) >= want) out = lo; else { for(let i = 0; i < 24; i++){ const mid = (lo + hi) / 2; if(at(mid) < want) lo = mid; else hi = mid; } out = (lo + hi) / 2; }
    out = Math.round(out * 100) / 100;
  }
  if(ENEMY_PACE_CACHE.size > 4000) ENEMY_PACE_CACHE.clear(); ENEMY_PACE_CACHE.set(key, out);
  return out;
}
function roadEnemyLevel(node){ return Math.round(roadEnemyLevelExact(node)); }
function expQuestSay(){ if(!(matchState && !matchState.over)) expQuestMet.splice(0).forEach(x=> showToast(TX('ui.exl-q-met', {name: expQuestName(x)}), 'good')); }
function expQuestAdd(add){ const P = typeof BramblewoodExProgress !== 'undefined' ? BramblewoodExProgress : null; if(!P) return; let raw = null; try{ raw = localStorage.getItem(P.KEY); }catch(e){}
  const p = P.parse(raw), met = P.questAdd(p, dungeonDayIndex(), add); if(raw == null) P.catchUp(p, expeditionLoad().meta); try{ localStorage.setItem(P.KEY, JSON.stringify(p)); }catch(e){} expQuestMet.push(...met); expQuestSay(); }
function expeditionCount(s){
  const R = BramblewoodRogue, day = dungeonDayIndex(), P = typeof BramblewoodExProgress !== 'undefined' ? BramblewoodExProgress : null;
  let raw = null; try{ raw = P && localStorage.getItem(P.KEY); }catch(e){} const p = P ? P.parse(raw) : null; if(p && raw == null) P.catchUp(p, s.meta);
  const rec = R.finishRun(s.meta, s.run, day); if(!P || !rec || typeof rec !== 'object') return;
  rankRunDone(s.run);
  const lead = s.run.leader, out = P.apply(p, P.recordOf(s.run, referenceBaseDefs()), {day, mastery: lead ? {[lead]: R.mastery(s.meta, lead).rarity} : {}, ledger: {relics: s.meta.ledger.relics.length, boons: s.meta.ledger.boons.length}});
  if(!out) return; try{ localStorage.setItem(P.KEY, JSON.stringify(p)); }catch(e){}
  expCosSync(p);
  s.run.prog = {xp: out.xp, fresh: out.fresh, from: out.levelFrom, to: out.levelTo, leaders: out.leaders, bundles: out.bundles, ach: out.ach, items: out.items.length};
}
function expeditionFightSetup(run){
  const foe = run && run.pending && run.pending.k === 'fight' ? expeditionFoeNode(run) : null; if(!foe) return null;
  const {mapId, node} = foe;
  matchDefsOverlay = {};
  let enemyDeck = levelledEnemyDeck(node, node.deck || {}); matchLeaderGrantMap = prepareLeaderGrants(node);
  const setup = {2: {hq: {}}}; applySkirmishSetup(setup, node);
  const mine = expeditionArmyDeck(run, referenceBaseDefs(), matchDefsOverlay); invalidateCardDefs();
  const share = (BramblewoodRogue.EX.FOE || {})[run.pending.kind], sc = skirmishCastle(node), k = Number(Array.isArray(share) ? share[run.act - 1] : share) || 1, part = v=> Math.max(1, Math.round(v * k));
  if(k !== 1){ const defs = getCardDefs(), tag = '~fo' + Math.round(k * 100), weak = id=>{ const d = defs[id]; if(!d || (d.attack == null && d.health == null)) return id;
      const o = matchDefsOverlay[id + tag] = Object.assign({}, d, {id: id + tag, derivedFrom: d.derivedFrom || id, locked: false});
      if(d.attack != null) o.attack = Math.round(d.attack * k); if(d.health != null) o.health = part(d.health); return id + tag; };
    enemyDeck = Object.keys(enemyDeck).reduce((o, id)=>{ const w = weak(id); o[w] = (o[w] || 0) + enemyDeck[id]; return o; }, {});
    if(setup[2].reserveLeaders) setup[2].reserveLeaders = setup[2].reserveLeaders.map(weak);
    sc.character = Object.assign({}, sc.character, {health: part(sc.character.health)}); sc.hp = sc.character.health;
    const hq = setup[2].hq; if(hq.shieldLayers) hq.shieldLayers = hq.shieldLayers.map(part); hq.shield = hq.maxShield = (hq.shieldLayers || []).reduce((a, b)=> a + b, 0); sc.shield = hq.shield; sc.total = sc.hp + sc.shield;
    invalidateCardDefs(); }
  const fm = BramblewoodRogue.fightMods(run);
  if(fm.foeHp > 0){ sc.character = Object.assign({}, sc.character, {health: Math.max(1, Math.round(sc.character.health * (1 - fm.foeHp / 100)))}); sc.hp = sc.character.health; sc.total = sc.hp + (sc.shield || 0); }
  return {mapId, node, kind: run.pending.kind, mine, enemyDeck, setup: setup[2], rules: BramblewoodRogue.fieldRules(fightRules(mapId, node), run), cpu: cpuAiLevelForNode(mapId, node), fm,
    mode: node.battleMode && node.battleMode !== 'gladiator' ? node.battleMode : CONQUEST_DEFAULT_MODE, sc,
    myCastle: Object.assign({}, CHARACTER_DEFS.castle || {id: 'castle', name: 'Bramble'}, {health: run.maxHp, effects: {}}), seed: run.pending.seed >>> 0};
}
function settleExpeditionFight(m){
  if(!m || m.mode !== 'rogue' || !m.rogue || m.rogue.settled || m.rewardDuplicate || typeof BramblewoodRogue === 'undefined') return null;
  m.rogue.settled = true;
  const v4 = !!m.rogue.v4, won = m.winner === 1, res = v4 ? (won ? true : m.winner === 2 ? false : 'draw') : won, hp = won ? Math.max(0, m.players[1].hq.hp) : 0, facts = v4 ? expeditionFacts(m) : null; let out = null;
  expeditionUpdate(s=>{ const run = s.run, p = run && run.pending;
    if(!run || run.id !== m.rogue.run || !p || p.k !== 'fight' || p.live !== m.matchUid || !BramblewoodRogue.fightDone(expeditionCtx(), run, res, hp, Date.now(), facts)) return false;
    out = {won, res, hp: run.hp, over: run.over}; return true; });
  if(v4 && out && facts && m.endReason !== 'forfeit') expQuestAdd({matches: 1, wins: won ? 1 : 0, kills: facts.kills, cards: facts.played, clean: won && !facts.lost ? 1 : 0, quick: won && facts.turns <= 6 ? 1 : 0});
  return (m.rogueResult = out);
}
function expV4Side(x, round){ return {v: BramblewoodRogue.ROUND_V, round, army: Object.assign({}, x.army || {}), patches: x.patches || {}, relics: x.relics || [], field: x.field || [], fx: x.fx || [],
  br: x.br || {}, hp: Number.isFinite(x.hp) ? x.hp : BramblewoodRogue.EX.HP, maxHp: Number.isFinite(x.maxHp) ? x.maxHp : BramblewoodRogue.EX.HP, rest: x.rest | 0, twist: x.twist || null, leader: x.leader || null, boons: [], levels: {}}; }
function expV4Rules(base, a, b){
  const R = BramblewoodRogue, fxs = s=> R.fxList(s), strip = f=>{ const o = Object.assign({}, f); delete o.fk; delete o.phase; delete o.army; return o; };
  const r = R.fieldRules(base, {relics: [], field: [], fx: fxs(a).concat(b ? fxs(b) : []).map(strip)});
  const ph = s=> fxs(s).filter(f=> f.phase).map(f=> f.phase).pop(), pa = ph(a), pb = b ? ph(b) : undefined, p = pa && pb && pa !== pb ? null : pa || pb;
  if(p && !r.crushingDepths) r.phase = p;
  const kA = R.fieldRules({}, a).fieldKinds || [], kB = b ? (R.fieldRules({fieldKindsHome: 'A'}, b).fieldKinds || []).map(e=> Object.assign({}, e, {id: e.id + 'Foe'})) : [];
  if(kA.length || kB.length) r.fieldKinds = [].concat(r.fieldKinds || [], kA, kB);
  return r;
}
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
function expFoeName(f){ const d = f && f.leader && referenceBaseDefs()[f.leader]; return f && f.bot ? TX('ui.ex4-wanderer') : d ? d.name : TX('ui.ex-rival'); }
function peopleOfCard(d){
  const out = new Set();
  (d.archetypes||[]).forEach(a=>{ const p = PEOPLE_OF_ARCHETYPE[a]; if(p) out.add(p); });
  if(!out.size){ const hit = PEOPLE_NAME_HINTS.find(([, re])=> re.test(d.id||'')); if(hit) out.add(hit[0]); }
  return out;
}
function textFxHTML(text, kind){
  const t = String(text == null ? '' : text);
  if(!TEXT_FX.includes(kind)) return escapeHtml(t);
  if(kind !== 'dance') return `<span class="tfx tfx-${kind}">${escapeHtml(t)}</span>`;
  const parts = typeof Intl !== 'undefined' && Intl.Segmenter ? [...new Intl.Segmenter().segment(t)].map(x=> x.segment) : [...t];
  return `<span class="tfx tfx-dance"><span class="sr-only">${escapeHtml(t)}</span>${parts.map((ch, i)=> `<span aria-hidden="true" style="--i:${i}">${ch === ' ' ? '&nbsp;' : escapeHtml(ch)}</span>`).join('')}</span>`;
}
function cd1BossTheme(node){
  const map = cd1BossMap(node), G = window.FX && FX.G; if(!map || !G || !G.THEMES || !G.themeOf) return '';
  const B = typeof MAP_BIOME_OF !== 'undefined' ? MAP_BIOME_OF : {}, own = G.themeOf({id: map.id, biome: B[map.id]}), k = own === 'forest' && map.parent ? G.themeOf({id: map.parent, biome: B[map.parent]}) : own, t = G.THEMES[k];
  return t ? `--bt-a:${t.a}; --bt-b:${t.b}; --bt-trim:${t.trim}; --bt-glow:${t.glow}; --bt-ink:${t.ink};` : '';
}
function eng23MapDef(id, defs, lv){
  defs = defs || getCardDefs(); const d = defs[id]; if(!d) return null;
  const raw = (typeof liveCards !== 'undefined' && liveCards[id]) || CARD_DEFS_BASELINE[id]; if(!raw || raw.attack == null) return d;
  const b = cardBaseLevel(raw), hatch = b > 0 && isHatchling(id), L = hatch ? 0 : lv != null ? Math.max(b, lv) : b, st = statsAtLevel(raw, L);
  const out = Object.assign({}, d, {attack: st.attack, health: st.health, level: L, baseLevel: b, effects: (raw.levelSkills || raw.levelBonus || L < 1) ? effectsAtLevel(raw, L, raw.levelSkills ? null : (raw.effects || d.effects)) : (raw.effects || d.effects)});
  delete out.socketGem; delete out.enchant; delete out.prestigeTier; delete out.prestigeClass; delete out.prestigeIcon; delete out.prestigeLabel; return out; }
function rv1ReviewOf(sec, top){
  const M = (MAP_REVIEW && MAP_REVIEW.maps) || {}, k = sec.key === 'cards' ? top : sec.key === 'special' ? top + ':special' : sec.sub;
  const r = M[k]; return r && ((r.chosen || []).length || (r.cut || []).length || (r.maybe || []).length) ? r : null;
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
function ui19McSkillText(r){
  { const gk = typeof eng35GivesKeyOf === 'function' ? eng35GivesKeyOf(r.key) : null, gp = gk && r.fx && r.fx[gk] != null && typeof r.fx[gk] === 'object' ? skillDefOf(gk) : null;
    if(gp) try{ return String(skillText(gp, r.fx[gk], r.fx) || ''); }catch(e){} }
  const p = skillDefOf(r.key); if(!p) return '';
  try{ const v = p.get ? p.get(r.fx) : r.fx[r.key]; return String(skillText(p, v === undefined ? true : v, r.fx) || ''); }catch(e){ try{ return String(p.desc(true, undefined, r.fx) || ''); }catch(e2){ return ''; } }
}
function ui28SkillMeet(r, defs, n, lv){
  let met = false, minLvl = Infinity;
  const keysOf = typeof ux8CardSkillKeys === 'function' ? ux8CardSkillKeys : ui18CardSkillKeys, baseOf = d=> Math.max(typeof cardBaseLevel === 'function' ? cardBaseLevel(d) : 0, lv || 0);
  (r.ids || []).forEach(id=>{ const d = defs[id]; if(!d) return; const x = keysOf(d).find(q=> q.key === r.key); if(!x) return;
    if(x.lvl > baseOf(d)) minLvl = Math.min(minLvl, x.lvl); else if(!ui28SkillHiddenOnMap(r.key, d, n)) met = true; });
  return {met, lvl: Number.isFinite(minLvl) ? minLvl : 0};
}
function eng35FusedKey(k){ const L = eng35Lib(); return L ? L.fusedKey(k) : k; }
function eng35TileAttrs(key, label, text, ctx, aria){
  return `data-eng35-key="${escapeAttr(key)}" data-eng35-text="${escapeAttr(text || '')}" data-eng35-ctx="${escapeAttr(ctx || '')}" tabindex="0" aria-label="${escapeAttr(aria || (label + (text ? ': ' + text : '') + (ctx ? ' (' + ctx + ')' : '')))}"`;
}
function eng35TipShow(t){
  if(!t || !t.dataset) return; if(!eng35TipEl){ eng35TipEl = document.createElement('div'); eng35TipEl.className = 'eng35-sk-tip'; eng35TipEl.setAttribute('role', 'tooltip'); eng35TipEl.id = 'eng35SkTip'; document.body.appendChild(eng35TipEl); }
  eng35TipEl.innerHTML = eng35SkillTipHTML(t.dataset.eng35Key, t.dataset.eng35Text, t.dataset.eng35Ctx); eng35TipEl.hidden = false; t.setAttribute('aria-describedby', 'eng35SkTip');
  const r = t.getBoundingClientRect(), w = Math.min(340, window.innerWidth - 16); eng35TipEl.style.maxWidth = w + 'px';
  const h = eng35TipEl.offsetHeight, below = r.bottom + 6 + h <= window.innerHeight || r.top - 6 - h < 0;
  eng35TipEl.style.top = Math.max(8, below ? r.bottom + 6 : r.top - 6 - h) + 'px';
  eng35TipEl.style.left = Math.max(8, Math.min(window.innerWidth - eng35TipEl.offsetWidth - 8, r.left)) + 'px';
}
function ui47YesIds(top, mapId, ok){
  try{ if(!adminModeEnabled) return null; const isSub = ui44IsSub(mapId);
    if(!isSub && (mpIsSub(mapId) || !ui37MapsData().some(m=> m.id === top))) return null;
    const defs = getCardDefs(); return [...new Set(ui47YesList(isSub ? mapId : top).concat(!isSub && mapNumberOf(top) === 0 ? [...mc3TutSet()].filter(id=> mc3Flag(top, id) === 'yes') : []))].filter(id=> defs[id] && ok(id));
  }catch(e){ return null; }
}
function ms1Rows(mapId){
  const m = ((MAP_SWAPS && MAP_SWAPS.maps) || []).find(x=> x.id === mapId), rows = []; if(!m) return rows;
  m.add.forEach(a=>{ if(a.cards.length) a.cards.forEach(c=> rows.push({sid: m.n + ':a:' + a.key + ':' + c.id, kind: 'add', skill: a.skill, id: c.id, why: c.why, yes: [[m.id, c.id]], no: []}));
    else if(a.concept) rows.push({sid: m.n + ':a:' + a.key + ':' + a.concept.id, kind: 'concept', skill: a.skill, id: a.concept.id, concept: a.concept, why: a.concept.role, yes: [[m.id, a.concept.id]], no: []}); });
  m.remove.forEach(r=> rows.push({sid: m.n + ':r:' + r.card, kind: r.kind === 'stuck' ? 'drop' : r.kind, to: r.to, skill: r.skill, id: r.card, why: r.text + '. ' + r.why, yes: r.yes, no: r.no}));
  if(m.replace) m.replace.cards.forEach(c=> rows.push({sid: m.n + ':p:' + c.id, kind: 'rep', skill: '', id: c.id, why: c.why, yes: [[m.id, c.id]], no: []}));
  const on = (mid, id)=>{ try{ return ui37FlagOf(mid, id) === 'yes' || mpEntry(mid).cards.includes(id); }catch(e){ return false; } };
  const matched = r=> r.kind !== 'keep' && r.yes.every(([mid, id])=> on(mid, id)) && r.no.every(([mid, id])=> !on(mid, id));
  const done = ms1Done(); return rows.filter(r=> !done[r.sid] && !matched(r));
}
function ms1SwapsHTML(mapId, defs){
  try{ if(!adminModeEnabled || mpIsSub(mapId)) return ''; const rows = ms1Rows(mapId).filter(r=> r.concept || defs[r.id]); if(!rows.length) return '';
    return `<div class="ms1-sec" id="ms1Swaps"><h4>${escapeHtml(TX('ui.ms1-title'))} <small>${rows.length}</small></h4><ul class="ms1-list">${rows.map(r=> `<li class="ms1-row is-${r.kind}" data-ms1-sid="${escapeAttr(r.sid)}" data-ms1-map="${escapeAttr(mapId)}"><span class="ms1-tile">${r.concept ? ui38ConceptChipHTML(r.concept) : ui39PlainTileHTML(r.id, defs, '')}</span><span class="ms1-main"><b><i class="ui35-pill">${escapeHtml(MS1_KIND[r.kind]())}${r.kind === 'move' ? ' ' + escapeHtml(TX('ui.ms1-to', {n: r.to})) : ''}</i> ${escapeHtml(r.skill)}</b><small>${escapeHtml(r.why)}</small></span><span class="ui37-yn"><button type="button" class="ui37-yn-b is-yes" data-ms1-act="yes">${escapeHtml(TX('ui.ui37-yes'))}</button><button type="button" class="ui37-yn-b is-no" data-ms1-act="no">${escapeHtml(TX('ui.ui37-no'))}</button></span></li>`).join('')}</ul></div>`;
  }catch(e){ return ''; }
}
function mapui2BarHTML(mapId){
  const r = mapui2Range(mapId), cur = mapui2LvOf(mapId); if(!r) return '';
  return `<div class="mui2-lv" role="group" aria-label="${escapeAttr(TX('ui.mapui2-lv'))}"><b class="mui2-lv-t">${escapeHtml(TX('ui.mapui2-lv'))}</b>${Array.from({length: MAPUI2_TOP + 1}, (_, L)=> `<button type="button" class="mui2-lv-b${L < 1 || L > 10 ? ' is-dim' : ''}${L >= r.lo && L <= r.hi ? ' is-gold' : ''}${L === cur ? ' is-on' : ''}" data-mui2-lv="${L}" aria-pressed="${L === cur}" title="${escapeAttr(TX('ui.mapui2-lv-tip'))}">${L}</button>`).join('')}</div>`;
}
function ui34PseudoDef(key){
  const s = ui34StatusId(key); if(!s) return null;
  const st = (typeof ENG36_STATUS_LIST !== 'undefined' && ENG36_STATUS_LIST[s]) || {}, name = TX('ui.eng36-st-' + s);
  return {key, label: TX('ui.ui34-resist-of', {name}), icon: st.icon || '🛡️', text: TX('ui.ui34-resist-text', {name})};
}
function ui34DefOk(key){ try{ if(ui34StatusId(key)) return !!ui34PseudoDef(key); const p = skillDefOf(key); return !!(p && p.label && !p.retired); }catch(e){ return false; } }
function ui34CounterRows(rows, defs, exclude){
  const by = new Map();
  (rows || []).forEach(r=>{ const list = ui34CountersOf(r.key); if(!list.length) return;
    (r.ids || []).forEach(id=> list.forEach(x=>{ if((exclude && exclude.has(x.skill)) || x.skill === r.key) return;
      let e = by.get(x.skill); if(!e){ e = {key: x.skill, cards: new Set(), sure: new Set(), threats: new Set(), pairs: []}; by.set(x.skill, e); }
      e.cards.add(id); e.threats.add(r.key); if(!x.unc) e.sure.add(id); e.pairs.push({id, threat: r.key, why: x.why, unc: x.unc}); })); });
  const label = k=>{ try{ return (ui34StatusId(k) ? ui34PseudoDef(k) : skillDefOf(k)).label || k; }catch(e){ return k; } };
  return [...by.values()].filter(e=> ui34DefOk(e.key)).sort((a, b)=> (b.cards.size - a.cards.size) || (b.sure.size - a.sure.size) || (b.threats.size - a.threats.size) || String(label(a.key)).localeCompare(String(label(b.key)))).slice(0, UI34_COUNTER_MAX);
}
function ui34CounterTileHTML(r, defs, kw, tipA, sp){
  const p = ui34StatusId(r.key) ? null : skillDefOf(r.key), ps = p ? null : ui34PseudoDef(r.key); if(!p && !ps) return '';
  const label = p ? p.label : ps.label, ico = p ? ((typeof SKILL_ICON !== 'undefined' && SKILL_ICON[r.key]) || '•') : ps.icon;
  let text = ps ? ps.text : ''; if(p) try{ text = ui19McSkillText({key: r.key, fx: {[r.key]: true}}); }catch(e){}
  const names = [...r.cards].map(id=> (defs[id] && defs[id].name) || id), shown = names.slice(0, 6).join(', ') + (names.length > 6 ? ' +' + (names.length - 6) : '');
  const seen = new Set(), why = []; r.pairs.forEach(x=>{ if(seen.has(x.threat) || why.length >= 4) return; seen.add(x.threat); let tl = x.threat; try{ tl = skillDefOf(x.threat).label || tl; }catch(e){}
    why.push(tl + ': ' + x.why + (x.unc ? ' (' + TX('ui.ui34-unsure') + ')' : '')); });
  const ctx = TX('ui.ui34-counter-ctx', {n: names.length, cards: shown}) + ' - ' + why.join(' | ') + (seen.size < r.threats.size ? ' | +' + (r.threats.size - seen.size) : '');
  return `<li class="ui19-sk is-counter" data-ui34-counter="${escapeAttr(r.key)}" ${tipA(r.key, label, text, ctx)}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml(ico)}</span><span class="ui19-sk-main"><b>${escapeHtml(label)}</b> <i class="ui35-pill is-counter" title="${escapeAttr(TX('ui.ui35-pill-counter-tip'))}">${escapeHtml(TX('ui.ui35-pill-counter'))}</i>${r.key === kw ? ` <i class="ui35-pill is-intro" title="${escapeAttr(TX('ui.uiq2-pill-intro-tip'))}">${escapeHtml(TX('ui.uiq2-pill-intro'))}</i>` : ''}<i class="ui34-cn" title="${escapeAttr(TX('ui.ui34-cn-tip', {n: names.length}))}">${names.length}</i>${typeof sp === 'function' ? sp(r.key) : ''}</span></li>`;
}
function ui47IsAdminAdded(top, id){ return ui47AdminOf(top).includes(id); }
function ui47YesList(top){ const e = ui37Ent(top), no = e.no || []; return [...new Set(e.yes.concat(ui47AdminOf(top).filter(x=> !no.includes(x))))]; }
function rw3GeneralIds(defs){ return Object.keys(defs).filter(id=>{ const d = defs[id]; return !d.derivedFrom && rw3IsBaby(d) && copiesOwned(id) < rw3Want(d); }); }
function rw3Row(){ const s = rw3State, o = x=> (x && typeof x === 'object' && !Array.isArray(x)) ? x : {}; return {kind: 'reward3', r: o(s.r), f: o(s.f), node: o(s.node), n: o(s.n)}; }
function rw3SetNode(id, v){ rw3State.node = Object.assign({}, rw3State.node, {[id]: v}); rw3Commit(); }
function rw3SetN(id, v){ const n = v === '' ? 1 : Math.max(0, Math.min(9, Math.round(Number(v)) || 0)); rw3State.n = Object.assign({}, rw3State.n, {[id]: n}); rw3Commit(); }
function rw3CtlHTML(key, id, d, free){
  const rew = rw3IsReward(d), mine = rew && rw3MapOf(id) === key, gen = rw3IsBaby(d), A = ' data-ps1-menu="rw3"';
  if(!key && !gen) return '';
  const tog = key ? `<label class="rw3-chk"><input type="checkbox" data-rw3-t${A}${mine ? ' checked' : ''}> 🎁 ${escapeHtml(TX('ui.ui22-role-reward'))}</label>` : '';
  const sel = mine ? `<select data-rw3-node${A} aria-label="${escapeAttr(TX('ui.rw3-fight'))}" title="${escapeAttr(TX('ui.rw3-fight'))}">${rw3Fights(key).map(n=>{ const v = key + ':' + n.key; return `<option value="${escapeAttr(v)}"${v === rw3NodeOf(id) ? ' selected' : ''}>${escapeHtml(skirmishCode(key, n.key))}</option>`; }).join('')}</select>` : '';
  const cap = maxCopiesForRarity(d.rarity || 'common'), nn = (rw3State.n || {})[id];
  const num = rew || gen ? `<label class="rw3-n" title="${escapeAttr(TX('ui.rw3-count-tip', {cap}))}">×<input type="number" min="0" max="9" inputmode="numeric" data-rw3-n${A} value="${nn == null ? 1 : nn}" aria-label="${escapeAttr(TX('ui.rw3-count-tip', {cap}))}"></label>` : '';
  return `<span class="rw3-ctl" data-rw3-id="${escapeAttr(id)}" data-rw3-key="${escapeAttr(key || '')}"${free ? ' data-rw3-fr="1"' : ''}>${tog}${sel}${num}</span>`;
}
function rw3KeyFor(id){ try{ const f = (packIndex().first || {})[id]; return rw3MapOf(id) || (packsetState.map || {})[id] || (f && f.loc ? mpTopOf(f.loc) : ''); }catch(e){ return ''; } }
function rw3PillHTML(id, d){ return rw3IsReward(d) ? `<b class="rv2-pill is-rw3" title="${escapeAttr(TX('ui.rw3-elsewhere', {code: rw3CodeOf(id)}))}">🎁 ${escapeHtml(TX('ui.ui22-role-reward'))}</b>` : ''; }
function rw3FightIndex(){
  const out = new Map();
  (typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []).forEach(m=>{ if(m.tower || m.endless || m.reserved) return; const no = mapNumberOf(m.id); if(no == null) return;
    (m.nodes || []).forEach(n=>{ let ids = []; try{ ids = nodeFirstClearCardIds(m.id, n.key); }catch(e){} ids.forEach(id=>{ if(!out.has(id)) out.set(id, []); out.get(id).push({code: skirmishCode(m.id, n.key), no, top: mpTopOf(m.id)}); }); }); });
  out.forEach(l=> l.sort((a, b)=> a.no - b.no));
  return out;
}
function rw3FreeIds(defs){
  const ids = new Set(Object.keys(defs).filter(id=> defs[id].kind === 'baby'));
  [STARTER_CFG_DEFAULT, TUTORIAL_CFG_DEFAULT, (typeof tutorialCfg !== 'undefined' && tutorialCfg) || {}].forEach(c=>{
    ['starterShared', 'starterOtters', 'starterHummingbirds', 'starterBoth', 'starterFiller'].forEach(k=> Object.keys((c && c[k]) || {}).forEach(id=> ids.add(id))); ((c && c.starterTopUp) || []).forEach(id=> ids.add(id)); });
  ['otters', 'hummingbirds', 'both'].forEach(f=>{ try{ Object.keys(starterDeckParts(f).all).forEach(id=> ids.add(id)); }catch(e){} });
  try{ ui43TutorialCards().forEach(id=> ids.add(id)); }catch(e){}
  return [...ids].filter(id=>{ const d = defs[id]; return d && !d.token && !d.test && !d.derivedFrom && !isEasterEgg(d); });
}
function mc3TutSet(){ if(!mc3TutMemo || Date.now() - mc3TutMemo.at > 400) mc3TutMemo = {at: Date.now(), set: new Set(mc3TutList())}; return mc3TutMemo.set; }
function mc3MapSelectHTML(cur){
  const opt = (v, t)=> `<option value="${escapeAttr(v)}"${v === cur ? ' selected' : ''}>${escapeHtml(t)}</option>`, label = m=> (m.icon ? m.icon + ' ' : '') + m.name, seen = new Set();
  const mains = mainConquestMaps().filter(m=> !m.reserved && mapNumberOf(m.id) != null).sort((a, b)=> mapNumberOf(a.id) - mapNumberOf(b.id)).map(m=> opt(m.id, mapNumberOf(m.id) + ' · ' + label(m)) + mpSubsOf(m.id).filter(x=> ui44IsSub(x.id)).map(x=>{ seen.add(x.id); return opt(x.id, '\u00a0\u00a0\u00a0↳ ' + label(x)); }).join('')).join('');
  return `<select class="mc3-map" data-mc3-map aria-label="${escapeAttr(TX('ui.mc3-map'))}">${opt('T', 'T · ' + TX('tutorial.tutorial'))}${mains}${ui44ProsSubs().filter(x=> !seen.has(x.id)).map(x=> opt(x.id, label(x))).join('')}</select>`;
}
function ar1WantsOf(mapId){ const e = ar1Local[mapId]; return e && Array.isArray(e.wants) ? e.wants.filter(w=> w && typeof w.skill === 'string' && w.skill) : []; }
function ar1ApplyRow(mapId, r){
  const localAt = (ar1Local[mapId] && ar1Local[mapId].localAt) || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) ar1Publish(mapId); }, 4000); return; }
  if(r.deleted || !r.data) delete ar1Local[mapId]; else ar1Local[mapId] = {wants: Array.isArray(r.data.wants) ? r.data.wants : []};
  ar1Save(); try{ if(ar1Live) ar1Live.draw(); }catch(e){}
}
function ui29Plan(){ const p = (typeof PACK_PLAN !== 'undefined' && PACK_PLAN) || null; return p && p.packs ? p : {packs: {}, sources: {}, zones: [], achievements: {}}; }
function ui29StarterPicks(){
  const by = {}; ['otters', 'hummingbirds', 'both'].forEach(p=>{ let ids = []; try{ ids = Object.keys(starterDeckParts(p).all || {}); }catch(e){ ids = ((ui29Plan().packs.starter || {}).byPick || {})[p] || []; } ids.forEach(id=> (by[id] = by[id] || []).push(p)); });
  return by;
}
function ui29ListCards(l, defs){
  const ok = ui29Ok(defs);
  if(l.kind === 'shop' || l.kind === 'unsold') return ui29Sort([...new Set(packCardPool(defs, l.pool, true))].filter(ok), defs);
  if(l.kind === 'faction'){ const want = {otters: '', hummingbirds: 'tribes', shared: 'shared'}[l.key];
    return ui29Sort(Object.keys(defs).filter(id=>{ if(!ok(id) || isUnattainable(defs[id])) return false; const s = cardSourceOf(defs[id]); if(s.kind !== 'pack' || Number(s.tier) !== 11) return false; const side = s.side === 'tribes' || s.side === 'shared' ? s.side : ''; return side === want; }), defs); }
  if(l.kind === 'starter') return ui29Sort(Object.keys(ui29StarterPicks()).filter(ok), defs);
  if(l.kind === 'base') return ui29Sort(Object.keys(defs).filter(id=> ok(id) && cardSourceOf(defs[id]).kind === 'base' && defs[id].cardType !== 'spell' && defs[id].cardType !== 'field'), defs);
  return [];
}
function ui29SrcHTML(id){
  const s = (ui29Plan().sources || {})[id]; if(!s) return '';
  const now = Array.isArray(s) ? s[0] : s, pr = Array.isArray(s) ? s[1] : null;
  const lab = k=> ({pack: TX('ui.ui29-src-pack'), 'pack-unique': TX('ui.ui29-src-pack-unique'), 'skirmish-unique': TX('ui.ui29-src-skirmish-unique'), achievement: TX('ui.ui29-src-achievement'), starter: TX('ui.ui29-src-starter'), base: TX('ui.ui29-src-base'), faction: TX('ui.ui29-src-faction'), reward: TX('ui.ui29-src-reward'), special: TX('ui.ui29-src-special'), none: TX('ui.ui29-src-none')})[k] || k;
  const tip = pr ? TX('ui.ui29-src-tip2', {now: lab(now), proposed: lab(pr)}) : TX('ui.ui29-src-tip', {now: lab(now)});
  return `<b class="rv2-pill ui29-src is-${escapeAttr(String(pr || now).replace(/[^a-z-]/g, ''))}" title="${escapeAttr(tip)}" data-ui29-src="${escapeAttr(now)}"${pr ? ` data-ui29-src-proposed="${escapeAttr(pr)}"` : ''}>${escapeHtml(pr ? lab(now) + ' → ' + lab(pr) : lab(now))}</b>`;
}
function ui29AddedOf(key){ const a = ui29Added[key]; return Array.isArray(a) ? a.filter(x=> typeof x === 'string') : []; }
function ui29PicksOf(key){
  const out = {cut: [], accept: [], reject: [], added: ui29AddedOf(key)};
  Object.keys(ui29Picks).forEach(k=>{ const i = k.indexOf('|'); if(i < 0 || k.slice(0, i) !== key) return; const v = ui29Picks[k]; if(out[v]) out[v].push(k.slice(i + 1)); });
  return out;
}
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
function sbRarityRank(k){ const ladder = RARITY_DEFS.filter(r=> !r.as).map(r=> r.key), d = RARITY_DEFS.find(r=> r.key === k); return Math.max(0, ladder.indexOf(d && d.as ? d.as : (k || 'common'))); }
function sbBudget(d, cfg){ return sbBudgetAt(d, cfg, cardBaseLevel(d)); }
function sbContextLine(d, cfg){ const B = BramblewoodBudget, e = (d && d.effects) || {}, f1 = v=> Math.round(v * 10) / 10;
  const own = Object.keys(e).map(k=>{ const cx = B.contextS && B.contextS(k, e[k], inner=> sbPriceS({effects: inner, attack: d && d.attack}, cfg).S  ); if(!cx) return ''; const sd = SKILL_DEFS.find(x=> x.key === k);
    return TX('ui.budget-context-card', {skill: sd ? sd.label : k, k: cx.mult, inner: f1(cx.inner), s: f1(cx.S)}); }).filter(Boolean);
  return `<small style="color:var(--ink-muted); display:block">${escapeHtml(TX('ui.budget-context', {k: B.CONTEXT_MULT}))}${own.length ? ' ' + escapeHtml(own.join(' · ')) : ''}</small>`; }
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
function decoSave(st){ try{ localStorage.setItem(DECO_KEY, JSON.stringify(st)); }catch(e){} }
function testKitDefaultState(){
  return {
    sel: TESTKIT_CARD_ID, search: '', attack: 1, health: 100, dmgType: 'physical',
    skills: {}, extraEffects: {}, skillSearch: '', others: 'random', speed: 1,
    running: true, fieldNo: 0, round: 0, lastReason: '', counts: {}, busy: false, token: 0,
    stall: 0, subjectUid: null, triggers: [], tour: -1, manualTarget: 'subject', hook: 'perTurn',
  };
}
function testKitSkillDefault(sd){
  if(sd.kind==='boolean') return true;
  if(sd.kind==='number') return sd.key === 'reflect' ? 50 : sd.key === 'stunOnHit' ? 1 : 2;
  if(sd.kind==='twoNumber') return sd.key==='explode' ? [2, 5] : sd.key==='dynamite' ? [3, 5] : FXL_CHANCE_TWO.has(sd.key) ? [50, 1] : [2, 2];
  if(sd.kind==='selectNumber'){ const o = testKitSelectOpts(sd); return [(o[0]&&o[0].value)||'damage', 3]; }
  return null;
}
function testKitSelectOpts(sd){ const o = typeof sd.selectOptions==='function' ? sd.selectOptions() : sd.selectOptions; return Array.isArray(o) ? o : []; }
function testKitBuildDefs(){
  const e = JSON.parse(JSON.stringify(testKit.extraEffects||{}));
  testKitSkillDefs().forEach(sd=>{ if(testKit.skills[sd.key]!==undefined){ try{ sd.apply(e, testKit.skills[sd.key]); }catch(err){} } });
  if((testKit.triggers||[]).length) e.triggers = [...(e.triggers||[]), ...JSON.parse(JSON.stringify(testKit.triggers))];
  testKitDefsOverlay = {
    [TESTKIT_CARD_ID]: {id:TESTKIT_CARD_ID, name:'Test Card', icon:'🧪', attack:Math.max(0, Number(testKit.attack)||0), health:Math.max(1, Number(testKit.health)||1), cost:0, wait:0, rarity:'common', dmgType:testKit.dmgType||'physical', effects:e, token:true, test:true, flavor:'Built in the Test Kit.'},
    [TESTKIT_DUMMY_ID]: {id:TESTKIT_DUMMY_ID, name:'Training Dummy', icon:'🎯', attack:0, health:30, cost:0, wait:0, rarity:'common', dmgType:'physical', effects:{}, token:true, test:true, flavor:'Takes hits. Never hits back.'},
  };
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
function testKitAllCards(m, pid){ const r = m.players[pid].row; return [...r.left, ...r.center, ...r.right].filter(c=>c.hp>0); }
async function testKitLoop(token){
  while(testKit && testKit.token===token){
    const m = matchState; if(!m || !m.testKit) return;
    if(testKit.running && !testKit.busy && !m.resolving){ await testKitPlayRound(token); await sleep(Math.max(60, 300/(m.speedMult||1))); }
    else await sleep(120);
  }
}
function testKitPickerRowsHTML(){
  const defs = getCardDefs();
  const q = (testKit.search||'').trim().toLowerCase();
  let ids = Object.keys(defs).filter(id=> id!==TESTKIT_CARD_ID && id!==TESTKIT_DUMMY_ID && !isHofVariant(defs[id]));
  if(q) ids = ids.filter(id=> (defs[id].name||'').toLowerCase().includes(q) || id.includes(q));
  ids.sort((a,b)=> defs[a].name.localeCompare(defs[b].name));
  const shown = ids.slice(0, 80);
  const testRow = `<div class="tk-opt tk-opt-test ${testKit.sel===TESTKIT_CARD_ID?'is-sel':''}" role="option" aria-selected="${testKit.sel===TESTKIT_CARD_ID}" data-tkid="${TESTKIT_CARD_ID}" tabindex="-1"><span class="tk-opt-ico">🧪</span><span class="tk-opt-name">Test Card <small>(custom)</small></span><span class="tk-opt-stats">⚔${testKit.attack} ❤${testKit.health}</span></div>`;
  const rows = shown.map(id=>{ const d = defs[id];
    return `<div class="tk-opt ${testKit.sel===id?'is-sel':''}" role="option" aria-selected="${testKit.sel===id}" data-tkid="${escapeAttr(id)}" tabindex="-1"><span class="tk-opt-ico">${cardIcoHTML(d)}</span><span class="tk-opt-name">${escapeHtml(d.name)}${d.locked?' 🔒':''}</span><span class="tk-opt-stats">⚔${d.attack||0} ❤${d.health||0}</span></div>`; }).join('');
  const more = ids.length>shown.length ? `<div class="tk-more">…${ids.length-shown.length} more — keep typing to narrow it down.</div>` : (!ids.length ? `<div class="tk-more">No cards match “${escapeHtml(testKit.search)}”.</div>` : '');
  return testRow + rows + more;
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
function testKitSkillListHTML(){
  const q = (testKit.skillSearch||'').trim().toLowerCase();
  const all = testKitSkillDefs();
  const active = all.filter(sd=> testKit.skills[sd.key]!==undefined);
  const rest = all.filter(sd=> testKit.skills[sd.key]===undefined && (!q || sd.label.toLowerCase().includes(q) || sd.key.toLowerCase().includes(q)));
  return active.map(testKitSkillRowHTML).join('') + (active.length && rest.length ? '<div class="tk-skill-sep"></div>' : '') + rest.map(testKitSkillRowHTML).join('')
    + (!rest.length && q ? `<div class="tk-more">No skills match “${escapeHtml(testKit.skillSearch)}”.</div>` : '');
}
function testKitTransportHTML(){
  return `<button type="button" class="btn small ${testKit.running?'':'primary'}" id="tkPlayBtn" aria-pressed="${testKit.running}" title="${testKit.running?'Pause (Space)':'Resume (Space)'}">${testKit.running?'⏸ Pause':'▶ Play'}</button>
    <button type="button" class="btn small" id="tkStepBtn" ${testKit.running?'disabled':''} title="Play exactly one round (→)">⏭ Step</button>
    <button type="button" class="btn small" id="tkResetBtn" title="New field with fresh opponents (R)">↻ Reset</button>
    <div class="tk-speed-row"><span class="tk-speed-label">Speed</span><div class="tk-speed" role="radiogroup" aria-label="Speed">${TESTKIT_SPEEDS.map(s=>`<button type="button" class="tk-speed-btn ${testKit.speed===s?'is-on':''}" role="radio" aria-checked="${testKit.speed===s}" data-tkspeed="${s}">${s}×</button>`).join('')}</div></div>`;
}
function testKitRestoreFocus(keep){
  const panel = document.getElementById('testKitPanel'); if(panel) panel.scrollTop = keep.scroll||0;
  const log = document.getElementById('battleLog'); if(log) log.scrollTop = battleLogPinned ? log.scrollHeight : (keep.logScroll||0);
  if(keep.focus){ const f = document.getElementById(keep.focus.id); if(f){ f.focus({preventScroll:true}); try{ if(keep.focus.start!=null) f.setSelectionRange(keep.focus.start, keep.focus.end); }catch(e){} } }
}
function captureScrolls(root){ const out = {}; if(!root) return out; [root, ...root.querySelectorAll('*')].forEach(el=>{ if(el.scrollTop > 0 || el.scrollLeft > 0) out[el===root ? ':root' : scrollKeyOf(el, root)] = [el.scrollTop, el.scrollLeft]; }); return out; }
function restoreScrolls(root, saved){ if(!root || !saved) return; Object.entries(saved).forEach(([k, [t, l]])=>{ let el = null;
  if(k === ':root') el = root; else if(k[0] === '#') el = root.querySelector(k); else { const [cls, i] = k.slice(1).split(':'); el = root.querySelectorAll('.' + cls)[Number(i)]; }
  if(el){ el.scrollTop = t; el.scrollLeft = l; } }); }
function wireTestKitTransport(){
  const m = matchState;
  const play = document.getElementById('tkPlayBtn'); if(play) play.onclick = ()=>{ testKit.running = !testKit.running; testKitRefreshTransport(); testKitRefreshStatus(); };
  const step = document.getElementById('tkStepBtn'); if(step) step.onclick = ()=>{ if(!testKit.running) testKitPlayRound(testKit.token); };
  const reset = document.getElementById('tkResetBtn'); if(reset) reset.onclick = ()=> testKitRequestReset('Manual reset');
  document.querySelectorAll('[data-tkspeed]').forEach(b=> b.onclick = ()=>{
    testKit.speed = Number(b.getAttribute('data-tkspeed')); if(matchState) matchState.speedMult = testKit.speed; testKitSavePrefs(); testKitRefreshTransport();
  });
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
function closeTkMenu(){ const m = document.getElementById('tkCtxMenu'); if(m) m.remove(); }
function fxlKnownTypes(){ if(fxLib && fxLib.types) return fxLib.types; const defs = getCardDefs(), s = new Set(); Object.values(defs).forEach(d=> (d && d.archetypes || []).forEach(t=> s.add(t))); if(fxLib) fxLib.types = s; return s; }
function fxlDefs(sc, bare){
  const out = {};
  Object.keys(FXL_IDS).forEach(role=>{ const d = fxlBaseDef(role), o = sc.defOver[role] || {};
    Object.assign(d, o, {effects: Object.assign({}, d.effects, o.effects || {}), id: FXL_IDS[role]});
    if(role === 'subject' && !bare){ Object.assign(d.effects, sc.subjectFx || {}); if(sc.triggers) d.effects.triggers = JSON.parse(JSON.stringify(sc.triggers)); }
    if(role === 'subject' && bare && sc.subjectFx && sc.triggers) Object.assign(d.effects, sc.subjectFx);
    if(role === 'subject' && sc.helperFx) Object.assign(d.effects, sc.helperFx);
    out[FXL_IDS[role]] = d; });
  return out;
}
function fxlProbe(sc, bare, steps, seed){
  try{
    const {E, P} = fxlNewEngine(sc, fxlDefs(sc, bare), seededRng(seed || 4242)), so = id=> id===1?'A':'B', stats = {}, roles = fxlPopulate(E, P, so, stats, sc, []);
    let round = 1; for(let i = 0; i < (sc.pre||0); i++){ round++; E.roundStart(P, round, so, stats, []); }
    const ev = []; (steps || sc.steps).forEach(st=>{ round = fxlStepSilent(E, P, so, stats, roles, st, round, ev, sc); });
    const state = [1, 2].map(pid=> E.allBoardCards(P[pid]).map(c=> Object.keys(c).filter(k=> !/uid/i.test(k) && c[k] != null && typeof c[k] !== 'object' && typeof c[k] !== 'function').sort().map(k=> k + '=' + c[k]).join(',')).sort().join(';')).join('||');
    return {ev, sig: fxlSig(ev), state, both: fxlSig(ev) + '##' + state};
  }catch(e){ return {ev:[], sig:'error:' + e.message, error:e}; }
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
function fxlRenderLog(events){
  if(!fxLib || !fxLib.ui) return;
  const box = fxLib.ui.log;
  if(events == null){ box.innerHTML = `<h3>Log</h3><p class="panel-sub">Press ▶ Play to see what the engine sends.</p>`; return; }
  if(!events.length){ box.innerHTML = `<h3>Log</h3><p class="panel-sub">${fxLib.busy ? 'Playing…' : 'The engine reported nothing.'}</p>`; return; }
  const defs = getCardDefs(), nm = id=> id && defs[id] ? defs[id].name : (id || '');
  const hurt = {};
  events.forEach(ev=>{ const n = Number(ev.dmg); if(!(n > 0)) return; const who = ev.type === 'hitHQ' ? (ev.targetSide === 'A' || ev.side === 'B' ? 'Your bramble' : 'Enemy bramble') : nm(ev.targetDefId || ev.defId) || 'a unit'; hurt[who] = (hurt[who]||0) + n; });
  const total = Object.values(hurt).reduce((a, b)=> a + b, 0);
  const rows = events.map(ev=>{
    if(ev.type === 'error') return `<li class="is-err"><b>error</b> ${escapeHtml(ev.text)}</li>`;
    const who = [ev.attDefId ? nm(ev.attDefId) : '', ev.targetDefId ? '→ ' + nm(ev.targetDefId) : (ev.defId && !ev.attDefId ? nm(ev.defId) : '')].filter(Boolean).join(' ');
    const extra = Object.keys(ev).filter(k=> !FXL_LOG_SKIP.has(k) && ev[k] != null && ev[k] !== false && ev[k] !== 0 && ev[k] !== '' && typeof ev[k] !== 'object').map(k=> `${k}=${ev[k]}`).join(' · ');
    let said = ''; try{ const r = logText(ev); said = r && (r.text || (typeof r === 'string' ? r : '')) || ''; }catch(e){}
    return `<li class="${Number(ev.dmg) > 0 ? 'is-hurt' : ''}"><b>${escapeHtml(ev.type)}</b> ${escapeHtml(who)}${extra ? ` <span class="fxl-kv">${escapeHtml(extra)}</span>` : ''}${said && said !== ev.type ? `<div class="fxl-said">${escapeHtml(said)}</div>` : ''}</li>`; }).join('');
  box.innerHTML = `<h3>Log <small>${events.length} event${events.length === 1 ? '' : 's'}</small></h3>
    <div class="fxl-hurt">${total ? `💥 Damage dealt: <b>${total}</b> — ${Object.entries(hurt).map(([k, v])=> `${escapeHtml(k)} −${v}`).join(', ')}` : 'No damage dealt.'}</div>
    <ol class="fxl-events">${rows}</ol>`;
}
function fxlArrangeLayout(root){
  if(!fxLib || !fxLib.ui) return;
  root.classList.add('fxlib-mode');
  const stage = document.createElement('div'); stage.className = 'fxl-stage';
  ['.top-play-row', '.battlefield', '.bottom-play-row'].forEach(sel=>{ const el = root.querySelector(':scope > ' + sel); if(el) stage.appendChild(el); });
  const main = document.createElement('div'); main.className = 'fxl-main';
  main.append(fxLib.ui.info, fxLib.ui.controls, stage, fxLib.ui.log);
  const layout = document.createElement('div'); layout.className = 'fxl-layout';
  layout.append(fxLib.ui.list, main);
  root.insertBefore(layout, root.firstChild);
}
function rarityLabelOf(k){ const r = RARITY_DEFS.find(x=> x.key===k); return r ? r.label : k; }
function packsetSugList(){ return (PACKSET_SUG && PACKSET_SUG.bonus) || []; }
function packsetSave(){ try{ localStorage.setItem(PACKSET_KEY, JSON.stringify(packsetState)); }catch(e){} }
function packsetStatusText(){ return !packsetStatus ? '' : packsetStatus.ok ? '☁️ ' + TX('ui.ui37-saved-cloud') : '💾 ' + TX('ui.ui37-saved-local'); }
function packsetMapNo(mapId){ try{ return mapId ? mapNumberOf(mapId) : null; }catch(e){ return null; } }
function packsetModel(pk){
  const P = PACKSET_PANELS[pk], st = packsetState, defs = getCardDefs(), yes = new Set(st.yes || []), ov = st.map || {}, all = ui37MapsData().sort((a, b)=> a.n - b.n);
  const subs = ui44ProsSubs(), home = new Map(), bonusIds = new Set();
  all.forEach(m=> m.yes.concat(...subs.filter(s=> mpTopOf(s.id) === m.id).map(s=> ui47YesList(s.id))).forEach(id=>{ if(defs[id] && !home.has(id)) home.set(id, m.id); }));
  const sug = packsetSugList().filter(b=> defs[b.id]), sugBy = {}; sug.forEach(b=> { sugBy[b.id] = b; });
  sug.forEach(b=>{ if(yes.has(b.id) && !home.has(b.id)){ home.set(b.id, b.map); bonusIds.add(b.id); } });
  Object.keys(ov).forEach(id=>{ if(home.has(id) && mpMapById(ov[id])) home.set(id, ov[id]); });
  const seen = new Set(), secs = all.filter(m=> m.n >= P.lo && m.n <= P.hi).map(m=>{ const ids = [...home.entries()].filter(([, mm])=> mm === m.id).map(([id])=> id).sort((a, b)=> (bonusIds.has(a) ? 1 : 0) - (bonusIds.has(b) ? 1 : 0));
    return {key: m.id, title: (m.icon ? m.icon + ' ' : '') + m.name, n: m.n, ids}; });
  const seq = []; secs.forEach(s=> s.ids.forEach(id=>{ if(!seen.has(id)){ seen.add(id); seq.push({id, n: s.n}); } }));
  const bonus = sug.map(b=>{ const map = mpMapById(ov[b.id]) ? ov[b.id] : b.map; return Object.assign({}, b, {map, mapNo: packsetMapNo(map)}); }).filter(b=> b.mapNo != null && b.mapNo >= P.lo && b.mapNo <= P.hi);
  return {secs, seq, bonus, bonusIds};
}
function packsetStarts(pk, seq){
  const cuts = packsetState.cuts || {}, out = [0];
  PACKSET_PANELS[pk].tiers.slice(1).forEach(t=>{ const c = cuts[String(t)]; let i = c === '~' ? seq.length : c ? seq.findIndex(x=> x.id === c) : -1;
    if(i < 0){ const lo = packMapRange(t)[0]; i = seq.findIndex(x=> x.n >= lo); if(i < 0) i = seq.length; }
    out.push(Math.max(i, out[out.length - 1])); });
  return out;
}
function packsetCommit(){ packsetState.localAt = Date.now(); packsetRecompute(); packsetSave(); packsetPublish(); packIndexReset(); try{ if(packsetLive) packsetLive.draw(); }catch(e){} }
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
function ui17OverviewHTML(d){
  const cell = x=> x === null ? '…' : x === 'sql' ? `<span class="ui17-sql" title="${escapeAttr(TX('ui.ui17-ov-needs-sql-tip'))}">${escapeHtml(TX('ui.ui17-ov-needs-sql'))}</span>` : x === 'err' ? '?' : escapeHtml(String(x));
  const tiles = ui17OverviewTiles(d).map(([k, t, val, sub])=> `<div class="ui17-tile" data-ov="${k}"><b>${cell(val)}</b><span>${escapeHtml(TX(t))}</span>${sub ? `<small>${escapeHtml(sub)}</small>` : ''}</div>`).join('');
  const n = d.net || {req:0, err:0, last:null};
  const health = [
    d.ping == null ? '' : d.ping < 0 ? TX('ui.ui17-ov-ping-fail') : TX('ui.ui17-ov-ping', {ms: d.ping}),
    TX('ui.ui17-ov-errors', {n: n.err, req: n.req}) + (n.last ? ' (' + (n.last.status || 'net') + ' ' + String(n.last.path || '').replace(/^\/rest\/v1\//, '') + ')' : ''),
    d.site == null ? '' : d.site < 0 ? TX('ui.ui17-ov-site-fail') : TX('ui.ui17-ov-site', {ms: d.site}) + (d.edge ? ' · ' + d.edge : ''),
    TX('ui.ui17-ov-build', {v: d.build || 'dev'}) + (d.liveBuild && d.liveBuild !== d.build ? ' · ' + TX('ui.ui17-ov-live-build', {v: d.liveBuild}) : ''),
  ].filter(Boolean);
  const bad = (d.ping != null && d.ping < 0) || n.err > 0;
  return `<div class="ui17-ov-head"><h3>📈 ${escapeHtml(TX('ui.ui17-ov-title'))}</h3><button type="button" class="btn small ghost" data-ov-refresh>↻ ${escapeHtml(TX('ui.adminu1-refresh'))}</button></div>
    <div class="ui17-tiles">${tiles}</div>
    <p class="ui17-health ${bad ? 'is-bad' : 'is-ok'}"><b>${escapeHtml(TX('ui.ui17-ov-health'))}</b> ${health.map(h=> `<span>${escapeHtml(h)}</span>`).join('')}</p>
    <p class="ui17-ov-at">${d.at ? escapeHtml(TX('ui.ui17-ov-updated', {t: new Date(d.at).toLocaleTimeString(), s: UI17_OV_REFRESH_MS / 1000})) : ''}</p>`;
}
function skinsOwnedFor(id){ try{ return window.UnitFX ? UnitFX.skinsFor(id).filter(k=> k.owned) : []; }catch(e){ return []; } }
function legacyDeckLooks(counts){
  const o = {};
  Object.keys(counts || {}).forEach(id=>{ const n = counts[id] | 0; if(n <= 0) return; const l = {};
    const sh = Math.min(n, shinyCopiesOwned(id)); if(sh) l.shiny = sh;
    let sk = null; try{ sk = window.UnitFX && UnitFX.equippedSkin(id); }catch(e){} if(sk && n - sh > 0) l['skin:' + sk] = 1;
    if(Object.keys(l).length) o[id] = l; });
  return o;
}
function setDeckLook(id, key, delta){
  const all = deckLooksAll(), l = Object.assign({}, deckLooksFor(id)); l[key] = Math.max(0, (l[key]|0) + delta); if(!l[key]) delete l[key];
  if(Object.keys(l).length) all[id] = l; else delete all[id];
}
function carryCardLook(m, handUid, boardUid, defId){
  if(!m || handUid == null || boardUid == null || !defId || !lookModeOk(m)) return '';
  const look = cardLookOf(m, handUid, defId);
  delete m.cardLooks[String(handUid)];
  m.cardLooks[String(boardUid)] = {d: defId, l: look};
  return look;
}
function carryLooksAfterPlays(m, pid, handBefore, events){
  if(!m || !lookModeOk(m) || pid !== localPid(m) || !Array.isArray(handBefore) || !Array.isArray(events)) return;
  const pl = m.players && m.players[pid]; if(!pl) return;
  const side = m.sideOf ? m.sideOf(pid) : (pid === 1 ? 'A' : 'B');
  const still = new Set((pl.hand || []).map(h=> h.uid)), gone = handBefore.filter(h=> h && !still.has(h.uid));
  events.forEach(ev=>{
    if(!ev || ev.type !== 'play' || ev.leader || ev.side !== side || ev.uid == null) return;
    const looks = m.cardLooks || {};
    let i = gone.findIndex(h=> h.defId === ev.defId && looks[String(h.uid)]); if(i < 0) i = gone.findIndex(h=> h.defId === ev.defId);
    if(i < 0) return;
    const [h] = gone.splice(i, 1); carryCardLook(m, h.uid, ev.uid, ev.defId);
  });
}
function copyGroupsOf(id){
  const copies = myCardCopies[id] || [], groups = new Map();
  copies.forEach(c=>{ const k = c && c.foil ? (c.finish || 'auto') : 'plain'; if(!groups.has(k)) groups.set(k, {key:k, copy:c, n:0}); groups.get(k).n++; });
  if(!groups.size) groups.set('plain', {key:'plain', copy:null, n:0});
  return [...groups.values()].sort((a,b)=> (a.key==='plain' ? -1 : b.key==='plain' ? 1 : a.key.localeCompare(b.key)));
}
function deckCopyPicks(id){ const all = deckLooksAll(), p = all['~picks'] && all['~picks'][id]; const a = myCardCopies[id] || [];
  return Array.isArray(p) ? p.filter(u=> a.some(c=> c && c.uid === u)) : []; }
function deckCopyUidsFor(id, n){
  const a = myCardCopies[id] || [], out = deckCopyPicks(id).slice(0, Math.max(0, n));
  copyOrder(id).forEach(i=>{ if(out.length < n && a[i] && a[i].uid && !out.includes(a[i].uid)) out.push(a[i].uid); });
  return out;
}
function neFanSkins(id){ return skinsOwnedFor(id); }
function neFanOpen(id, host){
  if(neFanState && neFanState.id === id && neFanState.el && neFanState.el.isConnected){ neFanState.host = host; clearTimeout(neFanState.t); return; }
  neFanClose();
  const f = document.createElement('div'); f.className = 'ne-fan'; f.setAttribute('role', 'dialog'); f.setAttribute('aria-label', TX('ui.ne-fan-title', {name: (getCardDefs()[id] || {}).name || id}));
  f.innerHTML = neFanHTML(id); document.body.appendChild(f); try{ decorateHolo(f); }catch(e){}
  neFanState = {id, host, el: f, t: 0}; neFanPlace(f, host);
  f.addEventListener('pointerenter', ()=>{ if(neFanState) clearTimeout(neFanState.t); });
  f.addEventListener('pointerleave', e=>{ if(e.pointerType === 'mouse') neFanLater(); });
  f.addEventListener('click', e=>{ e.stopPropagation(); const b = e.target.closest('[data-ne-copy], [data-ne-skin]'); if(!b || !neFanState) return;
    const fid = neFanState.id;
    if(b.classList.contains('is-in')){ denyShake(b); floatText(b, TX('ui.ne-fan-in-deck'), 'debuff'); return; }
    if(b.dataset.neSkin){ if(neLookClick) neLookClick({}, fid, b.dataset.neSkin); return; }
    if(neFanAddCopy) neFanAddCopy(fid, b.dataset.neCopy, b); });
}
function neFanLater(){ if(!neFanState) return; clearTimeout(neFanState.t); neFanState.t = setTimeout(neFanClose, 260); }
function ui35SetDeckView(v){ deckCardView = v === 'compact' ? 'compact' : 'full'; try{ localStorage.setItem(UI35_DECK_VIEW_KEY, deckCardView); }catch(e){} }
function ui35DeckViewBarHTML(){
  const b = (k, key)=> `<button type="button" class="ui35-view-btn" data-ui35-view="${k}" aria-pressed="${deckCardView === k}">${escapeHtml(TX(key))}</button>`;
  return `<span class="ui35-view" role="group" aria-label="${escapeAttr(TX('ui.ui35-view-label'))}">${b('full', 'ui.ui35-view-full')}${b('compact', 'ui.ui35-view-compact')}</span>`;
}
function ui35DeckChipHTML(id, d, look, k){
  const tip = d.name + (look ? ' (' + lookLabel(id, look) + ')' : '') + ' \u00d7' + k + ': click to add one, Shift+click to take one out';
  return `<span class="dchip ui35-dchip ${look ? 'is-look' : ''}" draggable="true" data-defid="${id}" ${look ? `data-look="${escapeAttr(look)}"` : ''} title="${escapeAttr(tip)}">${cardChipHTML(d, {noDefid: true, label: d.name + ' \u00d7' + k})}<b class="ui35-n">\u00d7${k}</b>${look ? `<span class="look-tag" aria-hidden="true">${look === 'shiny' ? '\u2726' : '\ud83c\udfa8'}</span>` : ''}<button type="button" class="dchip-minus" data-minus="${id}" ${look ? `data-minus-look="${escapeAttr(look)}"` : ''} aria-label="Take one ${escapeAttr(d.name)} out" title="Take one out">\u2212</button></span>`;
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
function showFacingAll(uids){ clearFacing(); (uids || []).forEach(u=> showFacing(u, {keep:true})); }
function tutCombatLines(){
  const m = matchState, bf = document.getElementById('battlefieldEl'); if(!m || !bf) return;
  const uids = allCardsOnBoard(m.players[1]).filter(c=> c.hp > 0 && !c.gap).map(c=> c.uid);
  const rr = el=>{ const r = el.getBoundingClientRect(); return `${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.width)}`; };
  const sig = uids.join('.') + '|' + rr(bf) + '|' + [...bf.querySelectorAll('.board-card[data-uid], [data-hpribbon]')].map(rr).join(';');
  const svg = document.getElementById('facingSvg');
  if(sig === tutCombatLinesSig && svg && svg.childElementCount) return;
  tutCombatLinesSig = sig; showFacingAll(uids);
}
function leaderSummonableNow(m, me){
  try{ if(!m || !me || !m.leaderDefId || m.leaderUid!=null || m.caged) return false; if(me.id && me.id !== myPidInMatch(m)) return false;
    return m.engine.canPlay(me, m.leaderDefId, null); }catch(e){ return false; }
}
function ownRowCenterEmpty(m){
  if(!m) return false;
  const pid = viewerHandPid(m);
  return m.players[pid].row.center.length===0;
}
function boardDrag(e){
  const m = matchState, d = m && !m.over ? heldCardDef() : null, bf = document.getElementById('battlefieldEl'), row = ownRowEl(m), el = e.target; if(!d || !bf || !row || !el || !el.closest) return null;
  const f = bf.getBoundingClientRect(), on = e.clientX > f.left - 24 && e.clientX < f.right + 24 && e.clientY > f.top && e.clientY < f.bottom && !el.closest('#handStrip, #leaderWidgetWrap, .discardzone, .reserve-row');
  const why = boardDropWhy(m, d, on, e.clientY < f.top + f.height / 2); return {m, d, row, why, send: on && !why && !row.contains(el)};
}
function showPlacementPreview(row, side){
  const m = matchState; if(!m) return;
  if(isSlotMatch(m)) return;
  const draggedTile = document.querySelector('#handStrip .card-tile.dragging, #leaderWidget.dragging');
  if(!draggedTile) return;
  const defs = getCardDefs(), d = defs[draggedTile.getAttribute('data-defid')];
  if(!d) return;
  if(placementPreview && placementPreview.row===row && placementPreview.side===side) return;
  if(placementPreview){ if(placementPreview.ghostEl && placementPreview.ghostEl.parentElement) placementPreview.ghostEl.remove(); placementPreview = null; }
  const me = m.players[viewerHandPid(m)];
  const actualSide = me.row.center.length===0 ? 'center' : side;
  const doFlip = hasGsap() && typeof Flip!=='undefined';
  let flipState = null;
  if(doFlip) flipState = Flip.getState(row.querySelectorAll('.board-card[data-flip-id]'), {props:'opacity'});
  const ghost = document.createElement('div');
  ghost.className = 'board-card ghost-preview';
  ghost.setAttribute('data-flip-id', '__placement_ghost__');
  const [rA, rB] = rarityStops(d.rarity||'common');
  ghost.innerHTML = `<div class="card-tile ${rarityTierClass(d.rarity)} ${biomeClass(d)}" style="--rarity-a:${rA}; --rarity-b:${rB}">
    ${d.wait>0?`<div class="waitbadge" title="Wait — turns before it can act after being played">${pipsHTML('⏳', d.wait, 'wait')}</div>`:''}
    <div class="ico">${cardIcoHTML(d)}</div><div class="rarity-band"></div>${nmHTML(d.name||'', null, d.wait)  }
    <div class="stats"><span class="atk${atkPlateCls(d)}${(Number(d.attack)||0) <= 0 ? ' is-atk-zero' : ''}">${atkGlyphOf(d)}${d.attack}</span><span class="hp">❤${d.health}</span>${armorRowOf(d)}</div>
  </div>`;
  if(actualSide==='center'){
    const centerSlot = row.querySelector('.center-slot-empty');
    if(centerSlot) centerSlot.replaceWith(ghost); else row.appendChild(ghost);
  } else if(actualSide==='left'){
    row.insertBefore(ghost, row.firstChild);
  } else {
    row.appendChild(ghost);
  }
  placementPreview = {row, ghostEl:ghost, side};
  if(doFlip) Flip.from(flipState, {duration:.22, ease:'power2.out'});
}
function syncFightTimeScale(m){ try{ if(hasGsap()){ gsap.globalTimeline.timeScale(m && m.finishing ? 20 : 1); gsap.ticker.lagSmoothing(m && m.resolving ? 0 : 500, 33); } }catch(e){} }
function spawnEntranceSettleMs(count, mult){
  const dur = entranceCardTweenDur(mult);
  const sharp = sharpBoard();
  const perCardTweenSec = sharp ? Math.max(.14, dur*0.85) + Math.max(.08, dur*0.25) - 0.02 : Math.max(.2, dur*0.85) + Math.max(.12, dur*0.4) - 0.02;
  const staggerTailSec = Math.max(0, (count||1)-1) * (sharp ? 0.03 : 0.05);
  return Math.round((staggerTailSec + perCardTweenSec) * 1000);
}
function fightPaletteFromArt(url){
  return new Promise(res=>{
    const img = new Image(); img.decoding = 'async';
    img.onload = ()=>{ try{ const c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d', {willReadFrequently:true}); g.drawImage(img, 0, 0, 8, 8);
      const d = g.getImageData(0, 0, 8, 8).data, avg = (y0, y1)=>{ const s = [0, 0, 0]; let n = 0; for(let y = y0; y < y1; y++) for(let x = 0; x < 8; x++){ const i = (y*8 + x)*4; s[0] += d[i]; s[1] += d[i+1]; s[2] += d[i+2]; n++; } return s.map(v=> v/n).concat(1); };
      res([avg(0, 4), avg(4, 8)]); }catch(e){ res(null); } };
    img.onerror = ()=> res(null); img.src = url; });
}
function rzOpenZ(g){ const k = rzSaved(); return k == null ? g.zmax : g.lo + k * (g.zmax - g.lo); }
function rzGeom(m){
  const inner = document.getElementById('battlefieldInner'), bf = document.getElementById('battlefieldEl'); if(!inner || !bf) return null;
  const s0 = inner.style.scale, t0 = inner.style.translate; inner.style.scale = ''; inner.style.translate = '';
  try{
    const br = bf.getBoundingClientRect(), F = {l: br.left + bf.clientLeft, t: br.top + bf.clientTop, w: bf.clientWidth, h: bf.clientHeight};
    const cs = getComputedStyle(bf); F.t += parseFloat(cs.paddingTop) || 0; F.h -= (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    const ir = inner.getBoundingClientRect(), O = {x: br.left + bf.clientLeft + inner.offsetLeft + inner.offsetWidth / 2, y: br.top + bf.clientTop + inner.offsetTop};
    const r = id=>{ const e = document.getElementById(id); if(!e) return null; const q = e.getBoundingClientRect(); return q.height ? q : null; };
    const re = r('rowEnemy'), rm = r('rowMine'), e1 = r('resEnemy1'), m1 = r('resMine1');
    let top = ir.top, bot = ir.bottom;
    const has2 = e=> !!(e && e.querySelector && e.querySelector('.board-card')), g1 = document.getElementById('resEnemy1'), g2 = document.getElementById('resMine1');
    if(re && rm){ top = re.top - (has2(g1) ? 0.5 * (e1 ? e1.height : re.height) : 0); bot = rm.bottom + (has2(g2) ? 0.5 * (m1 ? m1.height : rm.height) : 0); }
    { const k = rzBackRow(m), eb = k ? r('resEnemy' + k) : null; if(eb) top = Math.min(top, eb.top); }
    const xs = [...document.querySelectorAll('#battlefieldInner .board-card[data-uid]')].map(c=>{ const q = c.getBoundingClientRect(); return q.width ? q.left + q.width / 2 : null; }).filter(v=> v != null);
    const xc = xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : ir.left + ir.width / 2;
    const band = Math.max(40, bot - top), fit = Math.min(RZ_MAXZ, F.h / band), lo = m.raidFull ? RZ_RAID_OUT : rzBackRow(m) ? Math.max(RZ_MINZ, Math.min(1, fit)) : 1;
    return {F, O, L: ir.left, R: ir.right, T: ir.top, B: ir.bottom, top, bot, xc, zmax: Math.max(lo, fit), lo};
  } finally { inner.style.scale = s0; inner.style.translate = t0; }
}
function rzToggle(m){
  const g = rzGeom(m), s = m._rz; if(!g || !s) return; s.touched = true; s.max = g.zmax;
  const out = s.z > g.lo + (g.zmax - g.lo) / 2; rzTo(m, out ? rzOutView(g) : rzFocus(g, g.zmax), RZ_MS);
  rzRemember({z: out ? g.lo : g.zmax, lo: g.lo, max: g.zmax});
}
function rzUsable(g){ return g.zmax >= g.lo * RZ_MINZ_GAIN; }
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
function chargeBadgeHTML(c, d){
  const cp = chargeParts((d && d.effects || {}).charge); if(!cp || !cp.act || !c || c.wait > 0 || c.frozen > 0) return '';
  const lc = c.chargeLeft != null ? c : liveEngineCardByUid(c.uid); const left = lc && lc.chargeLeft != null ? lc.chargeLeft : null; if(left == null) return '';
  const r = 8, circ = 2*Math.PI*r, off = (circ * (1 - Math.max(0, Math.min(1, left / cp.n)))).toFixed(2);
  return `<div class="chargebadge" data-charge-n="${cp.n}" title="${escapeAttr(chargeLabel(d.effects.charge))}: ${left} more upkeep${left===1?'':'s'}">
      <svg class="wait-ring" viewBox="0 0 20 20" aria-hidden="true"><circle class="wait-ring-bg" cx="10" cy="10" r="${r}"></circle><circle class="wait-ring-fg" cx="10" cy="10" r="${r}" style="stroke-dasharray:${circ.toFixed(2)}; stroke-dashoffset:${off}"></circle></svg>
      <span class="wait-num">${left}</span></div>`;
}
function isFieryDef(d){ return !!(d && (d.dmgType==='heat' || (d.archetypes||[]).includes('Volcanic'))); }
function fogWrapClasses(f){ const k = f.peek && f.peek.kind; return 'is-fogged' + (k === 'atk' ? ' fog-show-atk' : '') + (k === 'hp' ? ' fog-show-hp' : '') + (k === 'skill' ? ' fog-show-skill' : ''); }
function fogTileOpts(f){ const k = f.peek && f.peek.kind; return {atk: k === 'atk', hp: k === 'hp', skill: k === 'skill' ? f.peek.skill : null}; }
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
function ui11ShieldChipGone(chip){ try{ const pg = chip.closest('.bc-item'); if(pg){ pg.innerHTML = ''; pg.classList.add('is-empty'); return; }   const slot = chip.closest('.abadge') || chip, strip = slot.parentElement; slot.remove(); if(strip && strip.classList.contains('badges') && !strip.querySelector('.abadge, .badge-cycle')) strip.remove(); }catch(e){} }
function vis4ShieldCount(el, from, to, gone){
  if(!el) return; if(el._vis4t) clearInterval(el._vis4t);
  const steps = Math.max(1, from - to), ms = Math.max(40, Math.min(60, Math.round(350 / steps))); let n = from;
  const fin = ()=>{ ui11ShieldSet(el, to); el.classList.toggle('is-one', to === 1 || (!!gone && from <= 1));   el.classList.remove('vis3-shield-pop'); void el.offsetWidth; el.classList.add('vis3-shield-pop');
    if(gone){ el.classList.add('vis4-shield-zero'); setTimeout(()=>{ el.classList.remove('vis3-shield-pop'); el.classList.add('vis4-shield-out'); setTimeout(()=> ui11ShieldChipGone(el), 470); }, 420); } };
  if(reducedMotion() || steps <= 1){ fin(); return; }
  el._vis4t = setInterval(()=>{ n -= 1; if(n <= to){ clearInterval(el._vis4t); el._vis4t = null; fin(); return; } ui11ShieldSet(el, n); }, ms);
}
function vis4ShieldBreak(el){
  if(!el || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  const {r, c} = vis4ShieldRect(el, 'is-break');
  const tl = gsap.timeline({onComplete:()=> r.remove()}); tl.to(r, {opacity:1, scale:1.03, duration:.07}).to(r, {opacity:0, duration:.1, delay:.12});
  tl.add(()=>{ const N = 6; for(let i = 0; i < N; i++){ const col = i % 3, row = Math.floor(i / 3), pw = c.w / 3, ph = c.h / 2, px = c.x - c.w/2 + pw * (col + .5), py = c.y - c.h/2 + ph * (row + .5);
      const p = en2Layer('', 'vis4-shield-pane'); gsap.set(p, {x:px, y:py, xPercent:-50, yPercent:-50, width:pw - 3, height:ph - 3, opacity:.95, rotation:0});
      const ang = Math.atan2(py - c.y, px - c.x), dist = Math.max(c.w, c.h) * (.22 + Math.random() * .12);
      gsap.to(p, {x: px + Math.cos(ang) * dist, y: py + Math.sin(ang) * dist + c.h * .12, rotation: (Math.random() * 2 - 1) * 28, opacity:0, scale:.8, duration:.55, ease:'power2.out', onComplete:()=> p.remove()}); }
    try{ const t = el.querySelector('.card-tile') || el; t.animate([{filter:'brightness(1.5)'}, {filter:'brightness(1)'}], {duration:220}); }catch(e){} }, .12);
}
function ui4CastleShieldHit(el, opts){
  opts = opts || {}; const tile = el && (el.querySelector ? (el.matches && el.matches('.card-tile') ? el : el.querySelector('.card-tile')) : null) || el;
  if(!tile || !tile.isConnected) return Promise.resolve();
  try{ opts.broken ? SoundKit.iceShatter() : SoundKit.shield(); }catch(e){}
  if(!hasGsap() || reducedMotion() || !fxAtLeast('low')) return Promise.resolve();
  const c = en2Ctr(tile), r = en2Layer('', 'ui4-shield-ring');
  gsap.set(r, {x:c.x, y:c.y + (opts.fromBelow ? c.h * .3 : -c.h * .3), xPercent:-50, yPercent:-50, width:10, height:10, opacity:.95, borderRadius:'50%', border:'3px solid #bfe8ff', boxShadow:'0 0 8px rgba(120,200,255,.7)', position:'fixed', left:0, top:0, pointerEvents:'none', zIndex:60});
  gsap.to(r, {width:c.w * (opts.broken ? 1.1 : .9), height:c.w * (opts.broken ? .66 : .54), opacity:0, duration:.4, ease:'power2.out', onComplete:()=> r.remove()});
  try{ const b = tile.querySelector(':scope > .castle-shield'); if(b) b.animate([{transform:'scale(1)', filter:'brightness(1)'}, {transform:'scale(1.3)', filter:'brightness(1.6)', offset:.3}, {transform:'scale(1)', filter:'brightness(1)'}], {duration: opts.broken ? 420 : 300, easing:'ease-out'}); }catch(e){}
  return new Promise(res=> setTimeout(res, 450));
}
function eng15CowerChip(e, on){
  const v = e && e.cower, n = typeof v === 'number' && v > 0 ? Math.round(v) : 0;
  const tip = n ? TX(on ? 'ui.eng15-cower-live' : 'ui.eng15-cower-tip', {n}) : `Cower (${v === 'flee' ? 'Flee' : 'Shell'}): hit last turn, it ${v === 'flee' ? 'backs off' : 'hides'} this turn`;
  const lit = on ? ' style="color:#2a7fc0;background:rgba(90,180,255,.28);border-radius:999px;box-shadow:0 0 0 1.5px rgba(108,200,255,.9),0 0 8px rgba(108,200,255,.6);padding:0 2px"' : '';
  return `<span class="ab-cower${on ? ' cower-live' : ''}" title="${escapeAttr(tip)}"${lit}>${iconHTML('cower', '🫣')}${on && n ? `<small class="cower-n">🛡${n}</small>` : ''}</span>`;
}
function eng33PlayingDeadChip(){ const t = escapeAttr(TX('ui.eng33-playing-dead')); return `<span class="abadge playing-dead" title="${t}" aria-label="${t}">😵</span>`; }
function ui30StackTick(uid, kind){ UI30_TICK[uid + ':' + kind] = Date.now(); if(!ui30TickOn() || typeof boardCardEl !== 'function') return false;
  const el = boardCardEl(uid), pip = el && el.querySelector('.abadge.' + kind); if(!pip) return false;
  pip.classList.remove('ui30-tick'); void pip.offsetWidth; pip.classList.add('ui30-tick'); setTimeout(()=> pip.classList.remove('ui30-tick'), 460); return true; }
function isAngelDef(d){ if(!d) return false; const all = [].concat(d.archetypes || [], d.species || [], d.subtype || [], d.subtypes || [], d.type || []);
  return all.some(x=> /^(arch)?angel(s|ic)?$/i.test(String(x).trim())); }
function bountyBubbleHTML(c, d, pid){
  const n = bountyN(d.effects);
  if(!n || !matchState || pid==null || pid===viewerHandPid(matchState)) return '';
  return `<div class="bounty-bubble is-short" aria-hidden="true"><b>+${n > 1 ? n : ''}🪵</b></div>`;
}
function bountyPeek(){
  clearTimeout(bountyPeekTimer);
  document.body.classList.add('bounty-peek');
  bountyPeekTimer = setTimeout(()=> document.body.classList.remove('bounty-peek'), 3000);
}
function devilryDropOnto(targetUid, handUid){
  const m = matchState; if(!m || m.over || m.resolving || m.mode==='liveRanked') return false;
  const pid = myPidInMatch(m), pl = m.players[pid], defs = getCardDefs();
  const tgt = [...pl.row.left, ...pl.row.center, ...pl.row.right].find(c=> c.uid===targetUid); if(!tgt) return false;
  const h = pl.hand.find(x=> x.uid===handUid); if(!h) return false;
  const td = defs[tgt.defId] || {}, hd = defs[h.defId] || {}, te = td.effects || {};
  const ev = [];
  let done = false;
  if(hd.cardType==='equipment'){
    if(m.engine.equip(m.players, m.sideOf, pid, targetUid, handUid, m.stats, ev)){
      ev.forEach(x=>{ pushLog(x); try{ renderVfxForEvent(x); }catch(e){} });
      try{ SoundKit.anvil ? SoundKit.anvil() : (SoundKit.coin && SoundKit.coin()); }catch(e){}
      setTimeout(()=>{ const el = boardCardEl(targetUid); if(el){ floatText(el, `⚒️ ${hd.name}`, 'buff'); try{ if(window.SkillFX && SkillFX.shieldUp) SkillFX.shieldUp(el); }catch(e){} } }, 60);
      m.selectedUid = null; renderMatchUI(); return true;
    }
    battleToast(tgt.equipment ? TX('toast.already-carries', {name: td.name, v2: (defs[tgt.equipment]||{}).name || 'equipment'}) : pl.playedThisTurn ? TX('toast.equipping-uses-your-play-for-the') : TX('toast.not-enough-lumber-to-equip', {name: hd.name}), 'warn');
    return true;
  }
  if(hd.darkSummon && te.sacrifice) done = m.engine.sacrificeSummon(m.players, m.sideOf, pid, handUid, targetUid, m.stats, ev);
  else if(te.devour && !tgt.devoured) done = m.engine.devour(m.players, m.sideOf, pid, targetUid, handUid, m.stats, ev);
  if(!done){
    if(te.devour && tgt.devoured) battleToast(TX('toast.has-already-devoured', {name: td.name}), 'warn');
    else if(te.devour && pl.playedThisTurn) battleToast(TX('toast.devouring-uses-your-play-for-the'), 'warn');
    else if(te.sacrifice && hd.darkSummon) battleToast(TX('toast.can-t-summon-over-right-now', {name: hd.name, name2: td.name}), 'warn');
    return te.devour || (te.sacrifice && hd.darkSummon);
  }
  ev.forEach(x=>{ pushLog(x); try{ renderVfxForEvent(x); }catch(e){} });
  if(ev.some(x=> x.type==='devour')){ try{ SoundKit.coin && SoundKit.coin(); }catch(e){} setTimeout(()=>{ const el = boardCardEl(targetUid); if(el){ floatText(el, ev.find(x=> x.type==='devour').attack ? `🫦 +${ev.find(x=> x.type==='devour').attack}/+${ev.find(x=> x.type==='devour').health}` : '🫦', 'gold'); shakeEl(el); } }, 60); }
  renderMatchUI();
  return true;
}
function beatenCards(){ try{ return new Set(JSON.parse(localStorage.getItem(BEATEN_KEY) || '[]')); }catch(e){ return new Set(); } }
function vis5DangerPlate(bf, name, rl){
  bf.querySelectorAll('.danger-warn').forEach(x=> x.remove());
  const el = document.createElement('div'); el.className = 'danger-warn vis5-danger' + (fxAtLeast('med') && !reducedMotion() ? '' : ' is-calm'); el.setAttribute('role', 'alert');
  el.innerHTML = `<i class="dw-edge" aria-hidden="true"></i><i class="dw-sweep" aria-hidden="true"></i><div class="dw-plate"><span class="dw-sign" aria-hidden="true">⚠️</span><span class="dw-txt"><b class="dw-head">${escapeHtml(TX('ui.vis5-danger'))}</b><span class="dw-name">${escapeHtml(name)} is here!<small>${escapeHtml(rl)} · watch out</small></span></span><span class="dw-sign" aria-hidden="true">⚠️</span></div>`;
  bf.appendChild(el); setTimeout(()=> el.remove(), 1500);
  try{ SoundKit.dangerSting ? SoundKit.dangerSting() : (SoundKit.blindTone && SoundKit.blindTone()); }catch(e){}
}
function emptyFieldDustPuff(row){
  if(!row || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  const r = row.getBoundingClientRect(); if(!r.width) return;
  const cx = r.left + r.width/2, cy = r.top + r.height*0.62;
  try{ SoundKit.whoosh ? SoundKit.whoosh() : null; }catch(e){}
  for(let i = 0; i < 7; i++){
    const p = document.createElement('div'); p.className = 'empty-dust'; p.setAttribute('aria-hidden', 'true');
    const s = 34 + Math.random()*40;
    p.style.cssText = `position:fixed; left:0; top:0; width:${s}px; height:${s}px; border-radius:50%; pointer-events:none; z-index:60; filter:blur(4px);
      background:radial-gradient(circle, rgba(222,206,176,.55), rgba(222,206,176,.18) 45%, rgba(222,206,176,0) 70%);`;
    document.body.appendChild(p);
    const dx = (i - 3)*14 + (Math.random()*16 - 8), up = 16 + Math.random()*30;
    gsap.set(p, {x:cx - s/2 + (i - 3)*6, y:cy - s/2, scale:.35, opacity:0});
    gsap.timeline({delay:i*0.05, onComplete:()=> p.remove()})
      .to(p, {opacity:.32, scale:.9, duration:.3, ease:'power2.out'})
      .to(p, {x:`+=${dx*2.2}`, y:`-=${up}`, scale:1.7, duration:1.3, ease:'power1.out'}, 0)
      .to(p, {opacity:0, duration:.7, ease:'power1.in'}, .55);
  }
}
function needsPrayerOffer(m, pl, hc){
  const E = m && m.engine; if(!E || !E.prayerOf || !pl || !hc) return false;
  return !E.canPlay(pl, hc.defId, hc.uid) && E.isEcclesiaDef(hc.defId) && E.prayerOfferReady(pl) && pl.hand.length > 1 && E.canPlay(pl, hc.defId, hc.uid, 0, 1);
}
function showPrayerOfferPicker(pl, uid, onPick){
  const defs = getCardDefs(), hc = pl.hand.find(h=> h.uid===uid), d = hc && defs[hc.defId]; if(!d) return;
  let ov = document.getElementById('prayerOfferOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'prayerOfferOverlay'; ov.className = 'modal-overlay'; document.body.appendChild(ov); }
  const others = pl.hand.filter(h=> h.uid!==uid);
  ov.innerHTML = `<div class="modal prayer-offer" role="dialog" aria-label="Offer a card">
    <div class="modal-head-row"><h2>🙏 Offer a card</h2><button class="modal-close-btn" data-po-close aria-label="Cancel">✕</button></div>
    <p class="panel-sub">${escapeHtml(TX('ui.prayer-offer-sub', {name: d.name, need: d.prayerReq, have: matchState.engine.prayerOf(pl)}))}</p>
    <div class="pray-grid">${others.map(h=> `<button type="button" class="pray-card" data-po="${h.uid}" title="Exile ${escapeAttr((defs[h.defId]||{}).name||'')}">${cardTileHTML(defs[h.defId], {inPlay:true})}</button>`).join('')}</div>
  </div>`;
  ov.hidden = false;
  const close = ()=>{ ov.hidden = true; ov.innerHTML = ''; };
  ov.querySelector('[data-po-close]').onclick = close;
  ov.onclick = e=>{ if(e.target===ov) close(); };
  ov.querySelectorAll('[data-po]').forEach(b=> b.onclick = ()=>{ const off = Number(b.dataset.po); close(); onPick(off); });
}
function showPitchBadge(defId){
  const z = document.getElementById('dropDiscard'); if(!z || !defId) return;
  if(!pitchAllowedIn(matchState)) return;
  z.classList.add('pitch-ready');
  const {resource, amount} = pitchYieldOf(defId);
  const meta = PITCH_RESOURCE_META[resource] || PITCH_RESOURCE_META.lumber;
  let b = z.querySelector('.pitch-badge');
  if(!b){ b = document.createElement('span'); b.className = 'pitch-badge'; b.setAttribute('aria-hidden','true'); z.appendChild(b); }
  const spent = pitchSpentNow(); b.classList.toggle('is-spent', spent); z.classList.toggle('pitch-spent', spent);
  b.innerHTML = spent ? `<b>+${amount} ${meta.glyph}</b><small>${_t('Already pitched')}</small>` : `<b>+${amount} ${meta.glyph}</b><small>${escapeHtml(RESOURCE_LABEL[resource] || 'Lumber')}</small>`;
}
function pitchSpentNow(){ const m = matchState; if(!m || !m.players) return false; const me = m.players[viewerHandPid(m)]; return !!(me && me.discardUsedThisTurn); }
function eng23FeedCfgApp(v){ const d = {feeds: 3, repair: 3, attack: 1}; const o = (v && typeof v === 'object') ? v : (v === true ? {} : {feeds: Number(v)});
  ['feeds', 'repair', 'attack'].forEach(k=>{ if(o[k] != null && Number.isFinite(Number(o[k]))) d[k] = Math.max(0, Math.round(Number(o[k]))); }); return d; }
function eng23TurnOk(m){ return !!(eng23ActsOn(m) && !m.resolving && !m.awaitingPass && !m._committing && !m._upkeep && activePlayerId(m) === viewerHandPid(m)); }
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
function eng23OpenBoltPicker(btn){
  const m = matchState; if(!eng23TurnOk(m)) return; const pid = activePlayerId(m), pl = m.players[pid], foe = m.players[pid === 1 ? 2 : 1];
  if(!m.engine.eng23CanAim(pl)){ denyShake(btn); return; }
  document.querySelectorAll('.eng23-bolt-pick').forEach(x=> x.remove());
  const defs = getCardDefs(), units = [...foe.row.left, ...foe.row.center, ...foe.row.right].filter(c=> c && !c.gap && c.hp > 0 && !rc1InRitual(c)  ).sort((a, b)=> a.slot - b.slot);
  const used = new Set(units.map(c=> c.slot)), open = [0, -1, 1, -2, 2].find(s=> !used.has(s));
  const rows = units.map(c=> `<button type="button" class="btn small" data-eng23-slot="${c.slot}">${escapeHtml((defs[c.defId] || {}).name || c.defId)} <small>❤${c.hp}</small></button>`);
  if(open != null && units.length < 3) rows.push(`<button type="button" class="btn small" data-eng23-slot="${open}">🏰 ${escapeHtml(TX('ui.eng23-bolt-bramble'))}</button>`);
  const box = document.createElement('div'); box.className = 'eng23-bolt-pick'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', TX('ui.eng23-bolt-pick'));
  box.style.cssText = 'position:fixed;z-index:700;background:var(--panel,#2a2218);color:var(--ink,#f3e9d2);border:1px solid rgba(255,255,255,.25);border-radius:10px;padding:8px;display:flex;flex-wrap:wrap;gap:6px;max-width:min(92vw,420px)';
  box.innerHTML = `<b style="width:100%">🎯 ${escapeHtml(TX('ui.eng23-bolt-pick'))}</b>${rows.join('') || `<span>${escapeHtml(TX('ui.eng23-bolt-none'))}</span>`}<button type="button" class="btn small" data-eng23-cancel="1">✕</button>`;
  document.body.appendChild(box); const r = btn.getBoundingClientRect(); box.style.left = Math.max(8, Math.min(innerWidth - box.offsetWidth - 8, r.left)) + 'px'; box.style.top = Math.max(8, r.top - box.offsetHeight - 8) + 'px';
  box.addEventListener('click', async e=>{ const b = e.target.closest('button'); if(!b) return; box.remove(); if(b.dataset.eng23Slot != null) await eng23AimedBolt(Number(b.dataset.eng23Slot)); });
}
function sweepAllowed(mapId, nodeKey){ const nid = conquestNodeId(mapId, nodeKey); if(!nodeBestRankS(mapId, nodeKey)) return false;
  return (autoTier('sweep') && autoSNodes().has(nid)) || autoTier('autoSweep'); }
function dbgSave(){ dbgSaveT = 0; if(!dbgCur) return; try{
  let s = JSON.stringify(dbgCur); while(s.length > DBGJ_DEVICE_MAX && dbgCur.log.length > 200){ dbgCur.log.splice(100, Math.ceil(dbgCur.log.length / 4)); s = JSON.stringify(dbgCur); }
  const all = dbgLoad().filter(g=> g && g.game !== dbgCur.game); all.unshift(dbgCur); localStorage.setItem(DBGJ_KEY, JSON.stringify(all.slice(0, DBGJ_KEEP))); }catch(e){} }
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
    const id = data && data[0] && data[0].id;
    const r = await sbClient.from('feedback').select('id, created_at, game:context->>game').eq('user_id', cloudUserId).eq('context->>kind', 'debug-game').order('created_at', {ascending: false}).limit(200);
    const rows = (r && r.data) || [], mine = rows.filter(x=> x.id !== id && x.game === j.game), rest = rows.filter(x=> x.id === id || x.game !== j.game);
    const drop = mine.concat(rest.slice(DBGJ_ROWS)).map(x=> x.id);
    if(drop.length) await sbClient.from('feedback').delete().in('id', drop);
    return true;
  }catch(e){ return false; } finally{ dbgUpBusy = false; if(dbgUpNext){ const nx = dbgUpNext; dbgUpNext = null; setTimeout(()=> dbgUpload(nx.why, nx.j), 0); } }
}
function fieldResourcesHTML(m){ return fieldResSideHTML(m, true) + fieldResSideHTML(m, false); }
function toggleGravePeek(pid, anchor){
  const m = matchState; if(!m || !anchor) return;
  const open = document.querySelector('.grave-peek');
  if(open && open.dataset.pid === String(pid)){ closeGravePeek(); return; }
  closeGravePeek();
  const pl = m.players[pid]; if(!pl) return;
  const mine = pid === viewerHandPid(m), grave = pl.graveyard || [], exile = pl.exile || [];
  const el = document.createElement('div'); el.className = 'grave-peek' + (mine ? ' is-mine' : ' is-theirs'); el.dataset.pid = String(pid);
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', (mine ? 'Your' : 'Enemy') + ' Graveyard');
  el.innerHTML = `<div class="gpk-body">
    <div class="gpk-grid">${grave.length ? zonePeekGroup(grave) : '<span class="gpk-empty" aria-label="Empty">💀</span>'}</div>
    ${exile.length ? `<div class="gpk-sep" role="separator" aria-label="${escapeAttr(EXILE_ZONE_NAME || 'Removal Zone')}" title="${escapeAttr(EXILE_ZONE_NAME || 'Removal Zone')}"><span>🌫</span></div><div class="gpk-grid">${zonePeekGroup(exile)}</div>` : ''}</div><span class="gpk-tail" aria-hidden="true"></span>`;
  { const most = Math.max(1, ...[...el.querySelectorAll('.gpk-grid')].map(g=> g.querySelectorAll('.gpk-mini').length)); el.style.setProperty('--gpk-cols', String(Math.min(6, most))); }
  document.body.appendChild(el);
  const r = anchor.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight, w = el.offsetWidth, h = el.offsetHeight;
  const left = Math.max(8, Math.min(r.left + r.width/2 - w/2, vw - w - 8));
  let top = mine ? r.top - h - 14 : r.bottom + 14; if(top < 8) top = Math.min(vh - h - 8, r.bottom + 14); if(top + h > vh - 8) top = Math.max(8, r.top - h - 14);
  el.style.left = left + 'px'; el.style.top = top + 'px';
  el.classList.toggle('tail-down', top + h <= r.top + 2);
  el.style.setProperty('--tail-x', Math.max(14, Math.min(w - 14, r.left + r.width/2 - left)) + 'px');
  if(!reducedMotion() && el.animate) el.animate([{opacity:0, transform:`translateY(${mine ? 6 : -6}px) scale(.96)`}, {opacity:1, transform:'none'}], {duration:160, easing:'ease-out'});
}
function isLowHp(c){ return !!(c && c.maxHp>0 && c.hp/c.maxHp<=0.25); }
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
function currentCardByUid(uid){
  const m = matchState; if(!m) return null;
  const live = loose=>{ for(const pid of [1,2]){ const pl = m.players[pid]; if(!pl) continue;
    for(const side of ['left','center','right']){ const c = (pl.row[side]||[]).find(x=> loose ? String(x.uid)===String(uid) : x.uid===uid); if(c) return c; } } return null; };
  if(m.replayCards && m.replayCards[uid]){ if(m.replayRows) return m.replayCards[uid]; return live(true) || m.replayCards[uid]; }
  if(!m.replayRows && (m._arrivalShown || m._arrivalHold)){ const k = String(uid), s = m._arrivalShown && m._arrivalShown.get(k); if(s) return s;
    const lv = live(false); if(lv) return lv; const h = m._arrivalHold && m._arrivalHold.get(k); return (h && h.card) || null; }
  return live(false);
}
function pl2StatNum(el){ const m = /(-?\d+)\s*$/.exec((el && el.textContent || '').trim()); return m ? Number(m[1]) : null; }
function pl2SetStat(el, html, opts){
  if(!el) return; opts = opts || {};
  const before = pl2StatNum(el), prev = PL2_BOUNCE.get(el);
  if(prev){ try{ prev.kill(); }catch(e){} PL2_BOUNCE.delete(el); }
  const write = ()=>{ el.innerHTML = html; };
  const tmp = document.createElement('span'); tmp.innerHTML = html; const after = pl2StatNum(tmp);
  const bounce = !opts.quiet && before != null && after != null && after !== before && (opts.any || after > before)
    && hasGsap() && !reducedMotion() && (typeof fxAtLeast !== 'function' || fxAtLeast('low')) && el.isConnected;
  if(!bounce){ write(); return; }
  const old = pl2WrapNum(el); if(!old){ write(); return; }
  const g = gsap, tl = g.timeline({onComplete: ()=> PL2_BOUNCE.delete(el)});
  PL2_BOUNCE.set(el, tl);
  tl.to(old, {scale:.78, duration:.08, ease:'power2.in', transformOrigin:'50% 60%'});
  tl.add(()=>{ write(); const nu = pl2WrapNum(el); if(!nu){ tl.kill(); PL2_BOUNCE.delete(el); return; }
    el.classList.remove('pl2-bump'); void el.offsetWidth; el.classList.add('pl2-bump'); setTimeout(()=> el.classList.remove('pl2-bump'), 650);
    g.timeline().set(nu, {scale:.78, transformOrigin:'50% 60%'})
      .to(nu, {scale:1.38, duration:.11, ease:'power2.out'})
      .to(nu, {scale:.9, duration:.11, ease:'sine.inOut'})
      .to(nu, {scale:1.12, duration:.1, ease:'sine.inOut'})
      .to(nu, {scale:.97, duration:.1, ease:'sine.inOut'})
      .to(nu, {scale:1, duration:.12, ease:'sine.out', clearProps:'transform'}); });
}
function pl2InspireBurst(card, opts){
  opts = opts || {};
  const tile = card && (card.querySelector('.card-tile') || card); if(!tile || !tile.isConnected) return null;
  if(typeof fxAtLeast === 'function' && !fxAtLeast('low') && !opts.force) return null;
  const host = document.createElement('div'); host.className = 'pl2-insp'; host.setAttribute('aria-hidden', 'true');
  host.innerHTML = '<i class="pl2-insp-ring"></i><b class="pl2-insp-horn">📯</b><i class="pl2-insp-note">♪</i><i class="pl2-insp-note">♫</i><i class="pl2-insp-note">♪</i>';
  document.body.appendChild(host);
  const place = ()=>{ if(!tile.isConnected) return; const r = tile.getBoundingClientRect(); host.style.transform = `translate(${(r.left + r.width/2).toFixed(1)}px, ${(r.top - Math.min(30, r.height*.2)).toFixed(1)}px)`; };
  place();
  const horn = host.querySelector('.pl2-insp-horn'), ring = host.querySelector('.pl2-insp-ring'), notes = [...host.querySelectorAll('.pl2-insp-note')];
  if(!hasGsap() || reducedMotion()){ host.classList.add('is-still'); setTimeout(()=> host.remove(), 650); return host; }
  const g = gsap, tl = g.timeline({onUpdate: place, onComplete: ()=> host.remove()});
  tl.fromTo(horn, {scale:.3, opacity:0, rotation:-8, y:4}, {scale:1, opacity:1, rotation:0, y:0, duration:.09, ease:'back.out(3)'}, 0);
  tl.to(horn, {keyframes:[{rotation:-17, duration:.06}, {rotation:15, duration:.07}, {rotation:-12, duration:.07}, {rotation:9, duration:.07}, {rotation:-5, duration:.06}, {rotation:0, duration:.05}]}, .09);
  tl.to(horn, {scale:1.95, y:-10, duration:.38, ease:'sine.inOut'}, .09);
  tl.to(horn, {scale:2.25, y:-24, opacity:0, duration:.22, ease:'power1.in'}, .47);
  tl.fromTo(ring, {scale:.25, opacity:.9}, {scale:1.7, opacity:0, duration:.5, ease:'power2.out'}, .06);
  notes.forEach((n, i)=>{ const a = (-150 + i*60) * Math.PI / 180, d = 30 + i*5;
    tl.fromTo(n, {x:0, y:0, opacity:0, scale:.5, rotation:0}, {x:Math.cos(a)*d, y:Math.sin(a)*d - 6, opacity:1, scale:1, rotation:(i - 1)*25, duration:.26, ease:'power2.out'}, .12 + i*.03);
    tl.to(n, {y:'-=12', opacity:0, duration:.26, ease:'power1.in'}, .38 + i*.03); });
  return host;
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
function fightRecoverRound(m, r0){
    if(!m || matchState !== m) return;
    m._rrGen = (m._rrGen || 0) + 1;
    m.resolving = false; m._upkeep = false; m._coachWait = false; m.replayRows = null; m.ending = false; try{ raidReplayReserveEnd(m); }catch(e){}
    try{ document.documentElement.classList.remove('bw-resolving', 'bw-upkeep', 'bw-coach-wait'); hideUpkeepChip(); syncFightTimeScale(m); }catch(_){}
    if(!m._rrCombatDone) m._rrFails = (m._rrFails||0) + 1;
    if(m.over || !m._rrCombatDone || m.round !== r0) { fightSafe(renderMatchUI, 'renderMatchUI'); return; }
    const dead = [1, 2].filter(p=> m.players[p] && m.players[p].hq && m.players[p].hq.hp <= 0);
    if(dead.length && m.forcedWinner == null && !m.dungeon){
      m.forcedWinner = dead.length === 2 ? 0 : (dead[0] === 1 ? 2 : 1);
      setTimeout(()=>{ if(matchState === m && !m.over) resolveRound({manual:true, run:()=> true}); }, 0);
      return;
    }
    [1, 2].forEach(p=>{ m.players[p].playedThisTurn = false; m.players[p].discardUsedThisTurn = false; });
    if(m.mode==='pc' || m.mode==='liveRanked'){ m.turnDone = {1:false, 2:false}; m.active = m.mode==='liveRanked' ? liveFirstSeat(m.round + 1) : 1; }
    m.round += 1;
    const ev = [];
    fightSafe(()=>{ if(m.engine.roundStart && m.mode!=='tutorial' && m.mode!=='liveRanked') m.engine.roundStart(m.players, m.round, m.sideOf || (id=> id===1?'A':'B'), m.stats, ev); }, 'roundStart');
    fightSafe(()=>{ m.engine.draw(m.players[1], 1, 'A', m.stats, ev); m.engine.draw(m.players[2], 1, 'B', m.stats, ev); }, 'draw');
    if(m._rogueRng) m._rogueRng.round(m.round);
    ev.forEach(x=> fightSafe(()=> pushLog(x)));
    fightSafe(renderMatchUI, 'renderMatchUI');
}
function roundEndClear(){ document.querySelectorAll('.dmg-float').forEach(e=> e.remove()); document.querySelectorAll('.env-card.is-firing, .env-card.is-firing-out').forEach(c=> c.classList.remove('is-firing', 'is-firing-out')); document.querySelectorAll('.env-shine').forEach(e=> e.remove()); }
function skyClassFor(tone, shade){ return 'sky-fx tone-' + tone + (shade ? ' nstep-' + shade : ''); }
function tideTipLines(k){ return (skillHiddenNow('tide') ? TIDE_TIPS_HIDDEN : TIDE_TIPS)[k] || []; }
function fieldPipOf(row){ if(!row) return ''; if(FIELD_PIP[row.key]) return FIELD_PIP[row.key]; if(row.fkOn) return row.fkOn === 'round' ? '⏱' : row.fkOn === 'spawn' ? '⬆️' : '';   const g = row.bossGimmick && bossGimmickDefOf(row.bossGimmick); return g && g.every ? '⏱' : ''; }
function showSuddenDeathBanner(m, stage){
  stage = stage || 1;
  try{ const bf = document.getElementById('battlefieldEl'); if(bf) bf.classList.add('sudden-death'); }catch(e){}
  const raid = m.mode==='raidOnline' || m.mode==='raidOffline';
  const el = document.createElement('div');
  el.className = 'sudden-death-sign'; el.setAttribute('role','status');
  try{ SoundKit.suddenDeathSting(); Ambience.duck(0.3, 1400); }catch(e){}
  if(raid && stage >= 2) return;
  el.innerHTML = stage >= 2 ? `<div class="sds-title">☠️ Sudden death II</div><div class="sds-sub">Any damage to a bramble now destroys it.</div>`
    : `<div class="sds-title">☠️ Sudden death</div><div class="sds-sub">Any hit now kills a unit, even through Armor.${raid ? '' : ` From round ${SUDDEN_DEATH_CASTLE_ROUND}, any damage to a bramble destroys it.`}</div>`;
  document.body.appendChild(el);
  setTimeout(()=> el.classList.add('out'), 2600); setTimeout(()=> el.remove(), 3200);
}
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
function markCoachSeen(id){ try{ if(matchState && /^(g-|pl-|leader|wait)/.test(id)) matchState._lastGuidedRound = matchState.round; }catch(e){} if(id === 'g-hand') setTimeout(()=> document.querySelectorAll('#handStrip .card-tile.tut-hl-cand').forEach(el=> el.classList.add('tut-highlight')), 0); { const i = GUIDED_STEPS.findIndex(st=> st.id===id); if(i >= 0 && matchState && matchState.mode==='tutorial' && !matchState.adminTest){ const tp = loadTutorialProgress(); if((tp.stepIndex||0) < i+1) noteTutorialProgress({level:2, step:id, stepIndex:i+1}); } }
  coachSeen.add(id); if(id === 'tl-what') ['tl-when', 'trig-off', 'trig-on'].forEach(k=> coachSeen.add(k));   try{ localStorage.setItem(COACH_SEEN_KEY, JSON.stringify([...coachSeen])); }catch(e){} }
function coachHandEl(pred){
  const m = matchState; if(!m) return null;
  const me = m.players[1]; const defs = getCardDefs();
  const hc = me.hand.find(h=> defs[h.defId] && pred(defs[h.defId], h));
  return hc ? document.querySelector(`[data-handuid="${hc.uid}"]`) : null;
}
function tutLeaderCard(m){ if(!m || m.leaderUid == null) return null; const r = m.players[1].row; return [...r.left, ...r.center, ...r.right].find(c=> c.uid === m.leaderUid && c.hp > 0) || null; }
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
    const desc = (()=>{ const p = PASSIVE_DEFS.find(x=> x.key === sd.key), at = v=>{ try{ return p ? skillText(p, v, {}) : sd.desc(v); }catch(e){ try{ return sd.desc(v); }catch(_){ return ''; } } }; return ui23NoNumbers(at(1), at(2)); })();
    const dayNightLesson = /^(diurnal|nocturnal|crepuscular)/.test(sd.key);
    out.push({id:'skill-'+sd.key, text:`✨ ${sd.label}: ${desc}`, anchor:()=> (dayNightLesson && !phasePillShows(m)) ? null : coachBoardEl(d=> d.effects && sd.get(d.effects)!==undefined)});
  });
  STATUS_TIPS.forEach(t=> out.push({id:t.id, text:t.text, anchor:()=>{
    for(const p of [1,2]){ const r = m.players[p].row; const c = [...r.left,...r.center,...r.right].find(c=> c.hp>0 && t.test(c)); if(c) return boardCardEl(c.uid); }
    return null; }}));
  return out;
}
function firstUncommonEnemy(m){
  const r = m.players[2].row, defs = getCardDefs(), unc = RARITY_TIER_BANDS.indexOf('uncommon');
  return [...r.left, ...r.center, ...r.right].find(c=> c.hp > 0 && !c.gap && defs[c.defId] && defs[c.defId].cardType !== 'structure' && !((defs[c.defId].archetypes||[]).includes('Structure')) && RARITY_TIER_BANDS.indexOf(defs[c.defId].rarity || 'common') >= unc) || null;
}
function triggerLessonChip(m){
  if(m._tlChip && m._tlChip.isConnected && !m._tlChip.classList.contains('is-spent')) return m._tlChip;
  const hand = document.querySelector('#handStrip [data-handuid] .ab-trig:not(.is-spent)'); if(hand) return (m._tlChip = hand);
  for(const p of [2, 1]){ const r = m.players[p].row;
    for(const c of [...r.left, ...r.center, ...r.right]){ if(!(c.hp > 0)) continue; const el = boardCardEl(c.uid), chip = el && el.querySelector('.ab-trig:not(.is-spent)'); if(chip) return (m._tlChip = chip); } }
  return null;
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
function avatarHTML(av, size, extraCls){
  const ch = AVATAR_CHARACTERS.find(c=>c.id===av.character) || AVATAR_CHARACTERS[0];
  const col = (AVATAR_COLORS.find(c=>c.id===av.color) || AVATAR_COLORS[0]).hex;
  const px = size || 56;
  return `<span class="bw-avatar ${extraCls||''}" style="--av:${col}; width:${px}px; height:${px}px; font-size:${Math.round(px*0.56)}px;" aria-hidden="true">${ch.emoji}</span>`;
}
function ui16LookAttrs(av, kinds){
  av = av || {}; const want = kinds || ['bg', 'border', 'font'];
  return want.map(k=> `data-ui16-${k}="${escapeAttr(ui16LookOf(k, av[k]).id)}"`).join(' ');
}
function cos2Granted(ids){
  ids = (ids || []).filter(Boolean); if(!ids.length) return;
  showToast(ids.length === 1 ? TX('ui.cos2-toast-new', {name: _t(COS.item(ids[0]).name)}) : TX('ui.cos2-toast-new-n', {n: ids.length}), 'ok');
}
function cos2AfterClear(node, was){
  if(!node || node.adminTest || !was) return;
  const map = CONQUEST_MAPS.find(m=> m.id === node.mapId), n = mapNumberOf(node.mapId); if(!map || n == null) return;
  const f = findConquestNode(node.mapId, node.nodeId), bk = baseKind(((f && f.node) || node).kind || 'skirmish');
  let got = [];
  if(was.first && bk === 'skirmish') got = got.concat(COS.grantEvent({kind: 'skirmish', map: n}));
  if(was.first && !map.sub && (bk === 'boss' || bk === 'finalboss')) got = got.concat(COS.grantEvent({kind: 'bossFirst', map: n}));
  if(!map.sub && !was.mapCleared && conquestMapCleared(node.mapId)){
    got = got.concat(COS.grantEvent({kind: 'mapClear', map: n}));
    const pk = COS.openPack(n); if(pk && pk.fresh){ cos2Pending.push({id: pk.id, kind: 'pack'}); cos2ShowSoon(); }
  }
  cos2Granted(got);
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
function cos2GlyphHTML(it){
  if(COS2_ART[it.category]) return cos2Art(it.id) || escapeHtml(it.glyph);
  if(it.category === 'banner') return `<i class="ui16-sw is-bg cos2-sw" data-ui16-bg="${escapeAttr(it.legacy)}"></i>`;
  if(it.category === 'border') return `<i class="ui16-sw is-border cos2-sw" data-ui16-border="${escapeAttr(it.legacy)}"></i>`;
  if(it.category === 'name-effect') return cos2NameFxHTML({nameFx: it.legacy}, 'Aa');
  if(it.category === 'card-back') return `<i class="cos2-sw cos2-back bw-back bk-unit${it.source.kind === 'default' ? '' : p3BackCls({back: it})}"></i>`;
  return escapeHtml(it.glyph);
}
function cos2StatValue(id){
  const st = COS.stats(), ms = loadMatchStats(), defs = getCardDefs(), num = x=> Math.round(Number(x) || 0).toLocaleString();
  switch(id){
    case 'wins': return num(Math.max(ms.wins || 0, st.wins));
    case 'highestMap': { const n = cos2HighestMap(); return n >= 0 ? _t('Map {n}', {n}) : '-'; }
    case 'favouriteCard': { const c = COS.topOf(st.cardUse); return c && defs[c] ? _t(defs[c].name) : '-'; }
    case 'favouriteTribe': { const t = COS.topOf(st.tribeWins); return t ? t.charAt(0).toUpperCase() + t.slice(1) : '-'; }
    case 'arenaRating': return rankLabel('collection');
    case 'bestStreak': return num(Math.max(ms.bestWinStreak || 0, st.bestStreak));
    default: return num(st[id]);
  }
}
function econ4ShelfHTML(){
  const c = COS.load(), have = econ4Laurels(), items = COS.shelf().sort((a, b)=> a.source.price - b.source.price);
  if(!items.length) return '';
  const tiles = items.map(it=>{ const own = COS.isOwned(it.id, c), on = own && COS.worn(cos2SlotFor(it, cos2Ctx()), c) === it.id, price = it.source.price, short = !own && have < price, ask = econ4Pend === it.id;
    const sub = own ? (on ? TX('ui.cos2-worn') : TX('ui.cos2-wear-it')) : short ? TX('ui.econ4-need', {n: price - have}) : ask ? TX('ui.econ4-again') : `${CURRENCY_META.laurels.glyph} ${price}`;
    return `<button type="button" class="cos2-tile${own ? '' : short ? ' is-locked' : ''}${on ? ' is-on' : ''}" data-econ4-id="${escapeAttr(it.id)}" style="--cos-r:${cos2RarColor(it.rarity)}" ${short ? 'aria-disabled="true"' : ''} aria-label="${escapeAttr(`${it.name}, ${rarityLabelOf(it.rarity)}, ${own ? sub : price + ' ' + CURRENCY_META.laurels.label}`)}">
      <span class="cos2-glyph" aria-hidden="true">${cos2GlyphHTML(it)}</span><span class="cos2-nm">${escapeHtml(_t(it.name))}</span><small>${escapeHtml(sub)}</small></button>`; }).join('');
  return `<section class="ar3-panel ar3-shelf" aria-label="${escapeAttr(TX('ui.econ4-shelf'))}"><div class="ar3-today-head"><h3>${CURRENCY_META.laurels.glyph} ${escapeHtml(TX('ui.econ4-shelf'))}</h3><span class="ar3-chip"><span aria-hidden="true">${CURRENCY_META.laurels.glyph}</span> <b>${have}</b></span></div><div class="cos2-grid">${tiles}</div></section>`;
}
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
function cos2PinnedBadgesHTML(ctx, ep){ const earned = cos2EarnedBadges(ep), html = COS.profile().badges.map(id=> earned.find(d=> d.id === id)).filter(Boolean).slice(0, COS.badgeSlots(ctx))
  .map(d=> `<span class="cos2-badge" title="${escapeAttr(_t(d.title))}" aria-label="${escapeAttr(_t(d.title))}">${escapeHtml(d.icon || '🏅')}</span>`).join('');
  return html ? `<span class="cos2-badges">${html}</span>` : ''; }
function cos2GradPickerHTML(c){
  const it = COS.item(COS.worn('nameEffect', c)); if(!it || !it.fx || it.fx.kind !== 'gradient') return '';
  const cur = COS.profile().nameGrad, stops = cur || (it.fx.colors || []).filter(x=> /^#[0-9a-f]{6}$/i.test(x)).slice(0, 3), three = stops.length > 2, v = i=> stops[i] || stops[0] || '#ffd56e';
  const inp = i=> `<input type="color" data-cos2-gstop="${i}" value="${escapeAttr(v(i))}" aria-label="${escapeAttr(TX('ui.uq3-grad-stop', {n: i + 1}))}"${i === 2 && !three ? ' hidden' : ''}>`;
  return `<h4 class="cos2-sub">${escapeHtml(TX('ui.uq3-grad'))}</h4><div class="cos2-picks cos2-grad">${COS2_GRAD_PRESETS.map((g, i)=> `<button type="button" class="cos2-pick cos2-gpre" data-cos2-gpre="${i}" aria-label="${escapeAttr(TX('ui.uq3-grad-preset', {n: i + 1}))}" style="background:linear-gradient(90deg, ${g.join(', ')})"></button>`).join('')}
    ${inp(0)}${inp(1)}${inp(2)}<label class="cos2-check"><input type="checkbox" data-cos2-gthree ${three ? 'checked' : ''}> ${escapeHtml(TX('ui.uq3-grad-third'))}</label>
    <button type="button" class="btn small" data-cos2-greset ${cur ? '' : 'disabled'}>${escapeHtml(TX('ui.uq3-grad-reset'))}</button></div>`;
}
function p3WornFinish(d, copy){
  const f = COS.myLook().finish, id = d && d.id, own = id ? (myCardCopies[id] || []) : []; if(!f || (copy && !own.includes(copy))) return '';
  return (copy ? copy.foil || copyLevel(id, copy) >= 5 : own.some(c=> c && c.foil) || topCopyLevel(id) >= 5) ? 'is-holo holo-' + f.finish : ''; }
function p3SendLook(ch, reply){ try{ if(ch) ch.send({type: 'broadcast', event: 'look', payload: Object.assign({reply: !!reply}, COS.publicLook())}); }catch(e){} }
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
function pushLog(ev){ if(typeof fxLib!=='undefined' && fxLib && fxLib.cap && matchState && matchState.fxLib) fxLib.cap.push(ev);   if(!matchState || ev.type==='triggerFired') return; if(ev && ev._round == null) ev._round = matchState.round || 0;   try{ tallyMatchStat(matchState, ev); }catch(e){}   matchState.log.push(ev); if(matchState.log.length>200) matchState.log.shift(); renderLogLine(ev); }
function visibleFightKeys(){
  const p = loadConquestProgress(); const out = [];
  CONQUEST_MAPS.forEach(map=>{ if(!isMapUnlocked(map, p)) return; map.nodes.forEach((n,i)=>{ if(n.kind!=='tutorial' && isNodeVisible(map, n, i, p)) out.push(map.id+'|'+n.key); }); });
  return out;
}
function towerAscentHTML(m){
  const f = towerResultsFloor(m), top = f >= TOWER_FLOORS, lit = top ? 4 : 1;
  const line = top ? TX('results.tower-step-top', {n: f}) : TX('results.tower-step-up', {n: f, next: f + 1});
  return `<div class="wl-ascent${top ? ' is-top' : ''}" role="status"><span class="wl-ascent-tower" aria-hidden="true">${[0, 1, 2, 3, 4].map(i=> `<i class="${i === lit ? 'is-lit' : !top && i === 2 ? 'is-next' : ''}"></i>`).join('')}<b class="wl-ascent-beam"></b></span><span class="wl-ascent-txt"><b>${escapeHtml(line)}</b><small>${escapeHtml(TX('results.tower-step-sub'))}</small></span></div>`;
}
function bossEmbersHTML(){ return `<div class="wl-embers" aria-hidden="true">${Array.from({length:14}, (_, k)=> `<i style="left:${(k*31 + 5)%100}%; --dx:${((k%5) - 2)*14}px; animation-delay:-${(k*0.55).toFixed(2)}s; animation-duration:${(4.5 + (k*1.3)%3.5).toFixed(1)}s"></i>`).join('')}</div>`; }
function rewardWorthDeckPrompt(id, level){
  const d = getCardDefs()[id]; if(!d || isEggRewardCard(d)) return false;
  if(level === undefined){ try{ level = collectionStats().levelSum; }catch(e){ level = 0; } }
  return Math.max(0, RARITY_TIER_BANDS.indexOf(d.rarity || 'common')) >= collectionRarityFloor(level);
}
function rewardCastleCardHTML(x){
  const ch = CHARACTER_DEFS[x.id], spare = x.kind !== 'new';
  const tip = spare ? TX('results.spare-bramble-tip', {name: ch.name}) : x.why === 'ender' ? TX('ui.brunlock2-new', {name: ch.name}) : TX('results.now-in-your-collection', {v1: ch.name});
  return `<div class="rw-card is-unlock rw-castle is-first-seen${spare ? ' is-spare' : ''}" data-castle="${escapeAttr(ch.id)}" data-tip="${escapeAttr(tip)}"${x.why === 'ender' ? ` aria-label="${escapeAttr(tip)}"` : ''}>${cardTileHTML(Object.assign({}, ch, {icon: ch.icon || '🏰'}), {isCastle:true, inPlay:true, size:'full'  })}<span class="rw-lock" aria-hidden="true"><i class="l">🔒</i></span><span class="rw-new${spare ? ' rw-spare' : ''}" aria-hidden="true">${spare ? TX('results.spare') : TX('results.new')}</span></div>`;
}
function lockedCardChipsHTML(m, cls){
  const w = Array.isArray(m.conquestCardsNeedRank) ? m.conquestCardsNeedRank : [];
  return w.filter(x=> x && x.rank).map(x=> `<span class="${cls} rw-locked-card" tabindex="0" data-tip="${escapeAttr(TX('ui.rw-card-waits'))}"><span aria-hidden="true">🔒 🃏</span>${rankEmblemHTML(x.rank, 'rw-mini')}</span>`).join('');
}
function raidersTookHTML(m){
  const r = m.raidersTook || {}, n = r.n || 0, glyph = (CURRENCY_META.gold || {}).glyph || '🍁';
  const coins = n > 0 ? Array.from({length:9}, (_, k)=>{ const a = (k / 9) * Math.PI * 2 + 0.4, d = 46 + (k % 3) * 14; return `<i style="--dx:${(Math.cos(a)*d).toFixed(0)}px; --dy:${(Math.sin(a)*d*0.6 - 10).toFixed(0)}px; --d:${(k*0.04).toFixed(2)}s">${glyph}</i>`; }).join('') : '';
  return `<p class="wl-raiders">${n > 0 ? `🏃 The raiders ran off with <b>${n}</b> ${glyph} Maple Leaves.` : '🏃 The raiders found your purse empty and ran off.'}${coins ? `<span class="wl-raid-coins" aria-hidden="true">${coins}</span>` : ''}</p>`;
}
function uxgLegendHTML(){ if(uxgSeen('legend', 3)) return ''; uxgBump('legend'); return `<p class="uxg-legend">${escapeHtml(TX('ui.uxg-stats-legend'))}</p>`; }
function chest1Tier(rarity){ const t = RARITY_TIER_BANDS.indexOf(rarity || 'common'); return t >= 11 ? 3 : t >= 7 ? 2 : t >= 4 ? 1 : 0; }
function chest1Stop(){ try{ if(window.FX && FX.V && FX.V.chestStop) FX.V.chestStop(); }catch(e){} }
function chest1ForMatch(m){ if(!(m && m.mode === 'conquest')) return false; if(m.dungeonOutcome && m.dungeonOutcome.won) return true;
  const n = chest1NodeOf(m);
  return !!(n && n.chest && !m.dungeonOutcome && !m.adminTest && chest1ItemsOfMatch(m).length >= 2); }
function loot1Gather(m){
  const L = m && m.loot1; if(!L || L.paid || !L.drops.length || m.rewardDuplicate) return Promise.resolve(false);
  L.paid = true;
  if(L.gold > 0) grantCurrency('gold', L.gold);
  if(L.shards > 0){ for(let i = 0; i < L.shards; i++) unlockCardForPlayer(LOOT1.shardId, 'materia');
    m.conquestMateriaEarned = Object.assign({}, m.conquestMateriaEarned || {}, {[LOOT1.shardId]: ((m.conquestMateriaEarned || {})[LOOT1.shardId] || 0) + L.shards}); }
  const pts = [];
  L.drops.forEach(d=>{ const h = LOOT1_EL.get(d); if(!h) return; if(h.isConnected){ const r = h.getBoundingClientRect(); if(r.width) pts.push({x: r.left + r.width/2, y: r.top + r.height/2}); } h.remove(); LOOT1_EL.delete(d); });
  if(fxLevel() === 'none' || !pts.length || !(L.gold > 0)) return Promise.resolve(true);
  return Promise.resolve(rewardRush({left: pts[0].x, top: pts[0].y, width: 0, height: 0}, {gold: L.gold}, {litter: pts})).then(()=> true, ()=> true);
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
function tut12LogMask(r){
  if(!r || typeof r.text !== 'string' || !r.text) return r;
  const names = new Set(); try{ (typeof SKILL_DEFS !== 'undefined' ? SKILL_DEFS : []).concat(typeof PASSIVE_DEFS !== 'undefined' ? PASSIVE_DEFS : []).forEach(sd=>{ if(sd && typeof sd.label === 'string' && sd.label.length > 2 && !TUT12_SHOWN.has(sd.key)) names.add(sd.label); }); }catch(e){}
  if(!names.size) return r;
  const esc = x=> x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), re = new RegExp('(^|[^\\p{L}])(' + [...names].sort((a, b)=> b.length - a.length).map(esc).join('|') + ')(?![\\p{L}])', 'gu');
  const t = r.text.replace(re, '$1?'); return t === r.text ? r : Object.assign({}, r, {text: t}); }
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
function fix3PinLogSoon(log){
  fix3LogPinEl = log; if(fix3LogPinRaf) return;
  const run = ()=>{ fix3LogPinRaf = 0; const lg = fix3LogPinEl; fix3LogPinEl = null; if(!lg || !lg.isConnected) return; battleLogSync(lg); pinBattleLog(lg); };
  fix3LogPinRaf = (typeof requestAnimationFrame === 'function' && !(typeof document !== 'undefined' && document.hidden)) ? requestAnimationFrame(run) : setTimeout(run, 0);
}
function battleLogAtBottom(log){ return log.scrollHeight - log.scrollTop - log.clientHeight < BATTLE_LOG_PIN_PX; }
function layoutSpeedFor(mult){
  const T = LAYOUT_SPEEDS, g = Math.max(T[0][0], Math.min(T[T.length - 1][0], Number(mult) || 1)), i = T.findIndex(([s])=> s >= g);
  const [s1, k1] = T[i], [s0, k0] = T[Math.max(0, i - 1)];
  return s1 === s0 ? k1 : k0 + (k1 - k0) * (g - s0) / (s1 - s0);
}
function settleRestPose(el, n){
  if(!el || !el.isConnected || !hasGsap()) return;
  const parts = [el, el.querySelector('.card-tile')].filter(Boolean);
  if(el.matches('.falling, .burning, .bleeding, .dying, .is-scattering')) return;
  if(parts.some(x=> gsap.isTweening(x)) || el.style.position || el.matches('.is-entering, .is-attacking, .landing-impact, .ready-pulse')){ if((n || 0) < 15) setTimeout(()=> settleRestPose(el, (n || 0) + 1), 120); return; }
  parts.forEach(x=>{ if(x.style.transform || x.style.scale || x.style.translate || x.style.rotate) gsap.set(x, {clearProps:'transform,translate,rotate,scale'}); });
}
function matchPlayRows(m){ if(!m) return 'any'; if(m.raidFull) return 'own'; return PLAY_ROWS.includes(m.playRows) ? m.playRows : 'any'; }
function playRowsNoteText(v){ return v === 'any' ? TX('ui.play-rows-any-note') : TX('ui.play-rows-own-note'); }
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
function uip1Riser(defId){ try{ const d = getCardDefs()[defId]; return !!d && (uip1Bones(d) || /worm|grub|maggot|mole|larva|burrow|meerkat|skeleton|revenant|ghoul|lich\b/i.test(String(d.animal || '') + ' ' + defId)); }catch(e){ return false; } }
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
function ironWillVfx(el){ fx7Run(el, 1100, (add, r)=>{ add('rim', '--c:#b4c2d8;', [{opacity:0, transform:'scale(1.06)'}, {opacity:1, transform:'scale(1)', offset:.35}, {opacity:.5, offset:.75}, {opacity:0}], {still:true, ms:950, peak:.85});
  add('sheen', `left:${-r.width*.3}px; width:${r.width*.28}px;`, [{transform:'translateX(0) skewX(-18deg)', opacity:0}, {opacity:.9, offset:.25}, {transform:`translateX(${r.width*1.2}px) skewX(-18deg)`, opacity:0}], {ms:650, delay:80, ease:'ease-in-out'}); }); }
function fx9GuardCls(c){ const up = fx9GuardUp(c), was = fx9GuardMem(c, up), anim = was !== up && fxLevel() !== 'none';
  return (up ? '' : 'guard-down') + (anim ? (up ? ' gp-rise' : ' gp-fall') : ''); }
function fx9ShellBreakVfx(el){
  const card = el && el.closest ? (el.closest('.board-card') || el) : null; if(!card || !card.isConnected || !card.animate || !fxAtLeast('low')) return Promise.resolve();
  const calm = reducedMotion() || !fxAtLeast('med'), W = card.offsetWidth || 80, H = card.offsetHeight || 100, h = fx9CardHost(card, 1150, 'fx9-shellbox'); if(!h) return Promise.resolve();
  try{ SoundKit.shellCrackTone(); }catch(e){}
  if(calm){ fx9Piece(h, 'plate', `background-image:${FX9_SHELL.art};`).animate([{opacity:0}, {opacity:.95, offset:.25}, {opacity:.95, offset:.5}, {opacity:0}], {duration:900, fill:'forwards'}); return new Promise(res=> setTimeout(res, 900)); }
  FX9_SHELL.pieces.forEach((p, i)=>{ const q = fx9Piece(h, 'plate', `background-image:${FX9_SHELL.art}; clip-path:${p.clip}; transform-origin:${p.cx.toFixed(1)}% ${p.cy.toFixed(1)}%;`);
    const ux = (p.cx - 50)/50, uy = (p.cy - 50)/50, dx = ux*W*.45 + (i % 2 ? 4 : -4), dy = uy*H*.2 + H*(.5 + (i % 3)*.12), rot = (ux >= 0 ? 1 : -1)*(25 + (i*17) % 45), j = i % 2 ? 1.5 : -1.5;
    q.animate([{opacity:0, transform:'translate(0,0) scale(1.1)'}, {opacity:1, transform:'translate(0,0) scale(1)', offset:.14, easing:'ease-in'}, {transform:'translate(0,0)', offset:.3}, {transform:`translate(${j}px,0)`, offset:.34}, {transform:`translate(${-j}px,0)`, offset:.38}, {opacity:1, transform:'translate(0,0) rotate(0deg)', offset:.44, easing:'cubic-bezier(.5,0,.9,.6)'}, {opacity:0, transform:`translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${rot}deg)`}],
      {duration:1000 + (i % 3)*50, fill:'forwards'}); });
  fx9Piece(h, 'plate', `background-image:${FX9_SHELL.crack};`).animate([{opacity:0}, {opacity:0, offset:.28}, {opacity:1, offset:.32}, {opacity:1, offset:.42}, {opacity:0, offset:.5}, {opacity:0}], {duration:1000, fill:'forwards'});
  return new Promise(res=> setTimeout(res, 1100));
}
function fx9StampedeVfx(from, castle){
  if(!fxAtLeast('low')) return Promise.resolve();
  const side = castle && castle.getAttribute ? castle.getAttribute('data-hq') : null, bf = (from && from.closest && from.closest('.battlefield')) || document.getElementById('battlefieldEl');
  const bar = bf && side ? bf.querySelector(`.bf-hp[data-hpribbon="${side}"]`) : null; if(!bar || !(bf.offsetWidth > 0)) return Promise.resolve();
  const B = bf.getBoundingClientRect(), e = B.width / bf.offsetWidth || 1, R = (bar.querySelector('.bf-hp-track') || bar).getBoundingClientRect(); if(!(R.width > 0)) return Promise.resolve();
  const fc = from && from.isConnected ? (from.closest('.board-card') || from).getBoundingClientRect() : null, up = R.top + R.height/2 < B.top + B.height/2;
  const x = (Math.max(R.left + 8, Math.min(R.right - 8, fc && fc.width > 0 ? fc.left + fc.width/2 : R.left + R.width/2)) - B.left)/e, y1 = (R.top + R.height/2 - B.top)/e;
  const y0 = fc && fc.width > 0 ? (fc.top + fc.height/2 - B.top)/e : y1 + (up ? 1 : -1)*B.height*.45/e, h = document.createElement('div'); h.className = 'fx9-run'; h.setAttribute('aria-hidden', 'true'); bf.appendChild(h); setTimeout(()=> h.remove(), 1300);
  const puff = (dx, dy, delay, s0, s1, ms)=> fx9Piece(h, 'dust', `left:${x.toFixed(0)}px; top:${y1.toFixed(0)}px;`).animate([{opacity:0, transform:`translate(-50%, -50%) scale(${s0})`}, {opacity:.85, transform:`translate(calc(-50% + ${(dx*.5).toFixed(0)}px), calc(-50% + ${(dy*.5).toFixed(0)}px)) scale(${(s0 + s1)/2})`, offset:.3}, {opacity:0, transform:`translate(calc(-50% + ${dx.toFixed(0)}px), calc(-50% + ${dy.toFixed(0)}px)) scale(${s1})`}], {duration:ms || 650, delay, easing:'ease-out', fill:'forwards'});
  if(reducedMotion() || !fxAtLeast('med')){ fx9Piece(h, 'dust', `left:${x.toFixed(0)}px; top:${y1.toFixed(0)}px; transform:translate(-50%, -50%) scale(1.6);`).animate([{opacity:0}, {opacity:.8, offset:.3}, {opacity:0}], {duration:700, fill:'forwards'}); return new Promise(res=> setTimeout(res, 700)); }
  const dy = y1 - y0, sg = up ? -1 : 1, rot = up ? 0 : 180;
  for(let i = 0; i < 8; i++){ const k = (i + .5)/8, hy = y0 + dy*k;
    fx9Piece(h, 'hoof', `left:${(x + (i % 2 ? 7 : -7)).toFixed(0)}px; top:${hy.toFixed(0)}px; transform:translate(-50%, -50%) rotate(${rot}deg);`).animate([{opacity:0}, {opacity:.8, offset:.1}, {opacity:.8, offset:.55}, {opacity:0}], {duration:650, delay:i*45, fill:'forwards'}); }
  for(let i = 0; i < 4; i++) fx9Piece(h, 'dust', `left:${(x + (i - 1.5)*9).toFixed(0)}px; top:${y0.toFixed(0)}px;`).animate([{opacity:0, transform:'translate(-50%, -50%) scale(.6)'}, {opacity:.85, offset:.15}, {opacity:.75, transform:`translate(-50%, calc(-50% + ${(dy*.92).toFixed(0)}px)) scale(1.5)`, offset:.85}, {opacity:0, transform:`translate(-50%, calc(-50% + ${dy.toFixed(0)}px)) scale(1.8)`}], {duration:460, delay:i*35, easing:'ease-in', fill:'forwards'});
  for(let i = 0; i < 7; i++){ const sd = i % 2 ? 1 : -1; puff(sd*(14 + (i >> 1)*16), sg*-(4 + (i % 3)*5), 420 + i*12, .5, 1.9, 700); }
  fx9Piece(h, 'ring', `left:${x.toFixed(0)}px; top:${y1.toFixed(0)}px;`).animate([{opacity:.9, transform:'translate(-50%, -50%) scale(.3, .12)'}, {opacity:0, transform:'translate(-50%, -50%) scale(1.6, .55)'}], {duration:480, delay:420, easing:'ease-out', fill:'forwards'});
  setTimeout(()=>{ if(bar.isConnected) bar.animate([{translate:'0 0'}, {translate:`0 ${-sg*5}px`}, {translate:`0 ${sg*3}px`}, {translate:'0 0'}], {duration:360, easing:'ease-out'}); }, 430);
  return new Promise(res=> setTimeout(res, 1100));
}
function fix3GsapPrime(els){ try{ els.forEach(e=>{ if(e && e.isConnected) gsap.getProperty(e, 'x'); }); }catch(e){} }
function itemDropVfx(uid, glyph){
  const el = boardCardEl(uid);
  if(!el) return;
  SoundKit.itemDrop();
  const d = document.createElement('div');
  d.className = 'item-drop';
  d.textContent = glyph || '🪙';
  const dx = Math.random()*70-35, rot = Math.random()*50-25;
  el.appendChild(d);
  if(hasGsap()){
    gsap.set(d, {position:'absolute', left:'50%', top:6, xPercent:-50, x:0, y:0, rotate:0, opacity:1});
    gsap.timeline({onComplete:()=> d.remove()})
      .to(d, {y:34, x:dx*0.5, rotate:rot*0.6, duration:.22, ease:'power1.out'})
      .to(d, {y:64, x:dx, rotate:rot, duration:.4, ease:'bounce.out'})
      .to(d, {opacity:0, duration:.18, ease:'power1.in'}, '>-0.02');
  } else {
    d.style.setProperty('--dx', dx.toFixed(1)+'px');
    d.style.setProperty('--rot', rot.toFixed(1)+'deg');
    setTimeout(()=> d.remove(), 900);
  }
}
function tintPulse(el, cls){
  if(!el) return;
  el.classList.remove(cls); void el.offsetWidth;
  el.classList.add(cls);
  setTimeout(()=> el.classList.remove(cls), 460);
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
function flyBetweenRects(fromRect, toRect, glyph){
  if(!fromRect || !toRect) return;
  const startX = fromRect.left+fromRect.width/2, startY = fromRect.top+fromRect.height/2;
  const endX = toRect.left+toRect.width/2, endY = toRect.top+toRect.height/2;
  const p = document.createElement('div');
  p.className = 'deck-fly-chip';
  p.textContent = glyph || '🌰';
  p.style.transform = `translate(${startX-10}px, ${startY-10}px) scale(1)`;
  p.style.opacity = '1';
  document.body.appendChild(p);
  requestAnimationFrame(()=>{
    p.style.transform = `translate(${endX-10}px, ${endY-10}px) scale(.35)`;
    p.style.opacity = '0.05';
  });
  setTimeout(()=> p.remove(), 400);
}
function dnLogNum(n, ev, mods){ ev = ev || {}; const md = mods !== undefined ? mods : (ev.mods || (ev.bulwark > 0 ? ['armor'] : null)), blocked = !!(ev.armorBlocked || ev.bulwark > 0) && mods === undefined;
  const mk = dnModKey(md, blocked, n), crit = !!ev.crit && !ev.ambush && !(blocked && !(n > 0));
  return (crit ? DN_CRIT_MARK : '') + n + (mk ? DN_MOD_GLYPH[mk] : ''); }
function dnCritShift(c, cls){ const x = dnHsl(c); if(!x) return c;
  const o = (cls && DMG_CRIT_BY_CLASS[cls]) || {}, dh = o.hue != null ? o.hue : DMG_CRIT_HUE, dl = o.lighten != null ? o.lighten : DMG_CRIT_LIGHTEN;
  const h = ((x.h + dh) % 360 + 360) % 360, l = Math.min(1, x.l + dl);
  return `hsl(${h.toFixed(1)} ${(x.s * 100).toFixed(1)}% ${(l * 100).toFixed(1)}%)`; }
function dnMarkSound(el, key){
  const cue = key && DN_MARK_CUE[key]; if(!cue || typeof SoundKit === 'undefined' || !SoundKit[cue]) return;
  const now = (typeof performance !== 'undefined' ? performance.now() : Date.now());
  if(dnMarkLast[key] && now - dnMarkLast[key] < 45) return; dnMarkLast[key] = now;
  try{ SoundKit.at ? SoundKit.at(el, ()=> SoundKit[cue]()) : SoundKit[cue](); }catch(e){}
}
function statPillPulse(uid, dir, which){
  const el = boardCardEl(uid); if(!el) return;
  const pill = el.querySelector(which === 'hp' ? '.stats .hp' : '.stats .atk'); if(!pill) return;
  const cls = dir === 'up' ? 'stat-pump' : 'stat-drain';
  pill.classList.remove('stat-pump', 'stat-drain'); void pill.offsetWidth; pill.classList.add(cls);
  setTimeout(()=> pill.classList.remove(cls), 900);
}
function statChangeVfx(uid, dAtk, dHp){
  const rc = matchState && matchState.replayCards && matchState.replayCards[uid];
  if(rc){ if(dAtk) rc.atk = Math.max(0, (rc.atk||0) + dAtk); if(dHp > 0){ rc.hp += dHp; rc.maxHp += dHp; } else if(dHp < 0){ rc.maxHp = Math.max(1, rc.maxHp + dHp); rc.hp = Math.max(1, Math.min(rc.hp, rc.maxHp)); } }
  try{ updateCardAtkDisplay(uid); }catch(e){} try{ updateCardHpDisplay(uid); }catch(e){}
  const el = boardCardEl(uid); if(!el) return;
  const up = (dAtk||0) + (dHp||0) >= 0, fmt = n=> (n > 0 ? '+' : '−') + Math.abs(n);
  const txt = [dAtk ? fmt(dAtk) + '⚔' : '', dHp ? fmt(dHp) + '❤' : ''].filter(Boolean).join(' ');
  if(txt) floatText(el, txt, up ? 'gold stat-up' : 'debuff stat-down');
  if(dAtk) statPillPulse(uid, dAtk > 0 ? 'up' : 'down', 'atk');
  if(dHp) statPillPulse(uid, dHp > 0 ? 'up' : 'down', 'hp');
}
function noteCastleShot(ev){
  if(castleShotKinds.size > 200) castleShotKinds.clear();
  if(ev && ev.type === 'statusFx' && (ev.kind === 'herbBane' || ev.kind === 'castleBolt') && ev.targetUid != null) castleShotKinds.set(String(ev.targetUid), ev.kind === 'herbBane' ? 'bane' : 'bolt');
}
function castleShotMs(ev){
  if(!ev || ev.type !== 'hit' || ev.attDefId !== 'castle' || !ev.ranged) return null;
  return Math.max(60, Math.round(440 / ((matchState && matchState.speedMult) || 1)));
}
function raidTideDown(events){ const t = (events || []).find(ev=> ev && ev.type === 'tide'); return !!(t && t.tide === 'ebb'); }
function scorchSweepVfx(ev){
  const m = matchState; if(!m) return;
  const bf = document.getElementById('battlefieldEl'), still = reducedMotion() || !fxAtLeast('low');
  if(ev.field === 'scorchedSweep' || ev.field === 'wildfireSweep'){
    const r = bf ? bf.getBoundingClientRect() : null; const ms = scorchSweepMs(m);
    scorchSweepNow = r && r.width && !still ? {t0: performance.now(), ms, left: r.left, width: r.width} : null;
    if(scorchSweepNow){ try{ const B = window.FX && window.FX.B; if(B && B.wildfire) B.wildfire(bf, {host: bf, duration: ms / 1000}); }catch(e){} }
    try{ SoundKit.fireIgnite ? SoundKit.fireIgnite() : SoundKit.boom && SoundKit.boom(); }catch(e){}
    return;
  }
  const el0 = boardCardEl(ev.uid), r0 = el0 ? el0.getBoundingClientRect() : null, sw = scorchSweepNow;
  const land = ()=>{ const el = boardCardEl(ev.uid), r = el ? el.getBoundingClientRect() : r0; if(!r) return;
    const host = fxHostAt(el || el0, 1900, r);
    try{ dnFloat(host, ev.dmg, {type:'heat', mods: ev.mods, fit:true}); }catch(e){}
    if(el){ try{ const F = window.SkillFX; if(F && F.scorchMark && !still) F.scorchMark(el); }catch(e){} try{ updateCardHpDisplay(ev.uid); }catch(e){} } };
  const gap = Number(ev._fxGap) || 0;
  if(!sw || !r0){ if(gap) setTimeout(land, gap); else land(); return; }
  const at = Math.max(0, Math.min(1, (r0.left + r0.width / 2 - sw.left) / sw.width)) * sw.ms - (performance.now() - sw.t0);
  setTimeout(land, Math.max(gap, Math.round(at)));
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
function boonFireVfx(ev){
  const m = matchState; if(!m || !ev) return;
  envCardsFire([ev], m);
  const el = boardCardEl(ev.uid), b = boonDefOf(ev.boon); if(el && b){ try{ floatText(el, b.icon + ' ' + boonName(ev.boon), 'debuff'); }catch(e){} el.classList.add('boon-touched'); setTimeout(()=> el.classList.remove('boon-touched'), 900); }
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
function fix3PortalOver(F, t){ const p = fix3StandIn(t); if(p) F.summonPortal(p); }
function battlefieldShake(t){
  if(!(t > 0) || !hasGsap() || reducedMotion()) return false;
  const lv = fxLevel(); if(lv === 'low' || lv === 'none') return false;
  const now = performance.now(); if(now - lastBigShakeAt < 150) return false;
  const bf = document.querySelector('.battlefield') || document.getElementById('battlefieldEl'); if(!bf) return false;
  lastBigShakeAt = now;
  const k = lv === 'med' ? 0.6 : 1;
  const amp = (1 + 9*Math.min(1, t))*k, rot = (0.15 + 0.85*Math.min(1, t))*k, dur = 0.25 + 0.35*Math.min(1, t);
  const n = Math.max(5, Math.round(dur / 0.045)), kf = [];
  for(let i = 0; i < n; i++){ const k = 1 - i/n; kf.push({x:(Math.random()*2 - 1)*amp*k, y:(Math.random()*2 - 1)*amp*0.6*k, rotation:(Math.random()*2 - 1)*rot*k, duration:dur/n}); }
  gsap.killTweensOf(bf, 'x,y,rotation');
  gsap.to(bf, {keyframes:kf.concat([{x:0, y:0, rotation:0, duration:.05}]), clearProps:'transform'});
  return true;
}
function bigBlowShake(ev){
  if(!ev) return;
  if(ev.type==='hit' || ev.type==='hitHQ') return;
  let hp = 0;
  const defs = getCardDefs();
  if(ev.type==='play' && !ev.reserve){ const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid]; hp = (rc && rc.maxHp) || ((defs[ev.defId]||{}).health) || 0; }
  else if(ev.type==='spawn'){ hp = (defs[ev.defId]||{}).health || 0; }
  else if(ev.type==='hatch'){ hp = ev.hp || ((defs[ev.defId]||{}).health) || 0; }
  if(hp > 20) battlefieldShake(shakeStrengthForArrival(hp));
}
function applyReplayMovesFor(ev){
  const m = matchState, pid = ev.targetSide==='A' ? 1 : 2, rr = m && m.replayRows && m.replayRows[pid];
  if(ev.slotMode){
    if(m && m.replayCards) (ev.moves||[]).forEach(mv=>{ if(m.replayCards[mv.uid]) m.replayCards[mv.uid].slot = mv.to; });
    if(rr){ const all = ['left','center','right'].flatMap(ln=> rr[ln]);
      const slotOf = u=>{ const rc = m.replayCards && m.replayCards[u]; return rc && rc.slot!=null ? rc.slot : 0; };
      rr.center = all.filter(u=> slotOf(u)===0); rr.left = all.filter(u=> slotOf(u)<0).sort((a,b)=> Math.abs(slotOf(a))-Math.abs(slotOf(b))); rr.right = all.filter(u=> slotOf(u)>0).sort((a,b)=> slotOf(a)-slotOf(b)); }
  } else if(rr){ (ev.swaps||[]).forEach(([a, b])=>{ let aL=null, aI=-1, bL=null, bI=-1;
      ['left','center','right'].forEach(ln=>{ const ia = rr[ln].indexOf(a); if(ia!==-1){ aL=ln; aI=ia; } const ib = rr[ln].indexOf(b); if(ib!==-1){ bL=ln; bI=ib; } });
      if(aL && bL){ const t = rr[aL][aI]; rr[aL][aI] = rr[bL][bI]; rr[bL][bI] = t; } }); }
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
function ui9TrapSnap(host){
  try{ if(!host || !host.animate || reducedMotion() || !fxAtLeast('low')) return null; const low = !fxAtLeast('med'), D = low ? 350 : 520;
    const w = document.createElement('span'); w.className = 'ui9-trap-snap'; w.setAttribute('aria-hidden', 'true'); w.innerHTML = '<b class="t"></b><b class="u"></b>'; const hr = host.getBoundingClientRect(); if(!hr.width) return null; w.style.cssText = `left:${hr.left}px; top:${hr.top}px; width:${hr.width}px; height:${hr.height}px;`; document.body.appendChild(w);
    const bars = w.querySelectorAll('b'), ease = 'cubic-bezier(.55,0,.9,.4)';
    bars[0].animate([{transform:'translateY(-120%)', opacity:0, offset:0}, {opacity:.75, offset:.2}, {transform:'translateY(150%)', opacity:.85, offset:1}], {duration:D, easing:ease, fill:'forwards'});
    bars[1].animate([{transform:'translateY(120%)', opacity:0, offset:0}, {opacity:.75, offset:.2}, {transform:'translateY(-150%)', opacity:.85, offset:1}], {duration:D, easing:ease, fill:'forwards'});
    const end = ()=>{ try{ w.animate([{opacity:1}, {opacity:0}], {duration:low ? 60 : 120, fill:'forwards'}).onfinish = ()=> w.remove(); }catch(e){ w.remove(); } };
    if(low){ setTimeout(end, D); return w; }
    setTimeout(()=>{ try{ (host.isConnected ? host : w).animate([{transform:'translate(0,0)'}, {transform:'translate(-1.5px,1px)'}, {transform:'translate(1.5px,-1px)'}, {transform:'translate(-1px,0)'}, {transform:'translate(0,0)'}], {duration:160}); }catch(e){} end(); }, D);
    return w; }catch(e){ return null; }
}
function vis5HzJolt(el, kind){
  const tile = (el.querySelector && el.querySelector('.card-tile')) || el;
  if(!hasGsap() || reducedMotion() || !fxAtLeast('low')){
    try{ tile.classList.add('vis5-hz-flash'); setTimeout(()=> tile.classList.remove('vis5-hz-flash'), 520); }catch(e){} return; }
  const mode = kind === 'trap' && Math.random() < 0.5 ? 'hook' : 'launch'; try{ tile.dataset.ui9Hit = mode; }catch(e){}
  gsap.killTweensOf(tile, 'y,rotation,scale');
  const tl = gsap.timeline({onComplete:()=> gsap.set(tile, {clearProps:'transform'})});
  if(mode === 'hook') tl.to(tile, {y:8, duration:.1, ease:'power3.in'}).to(tile, {y:0, duration:.35, ease:'back.out(2.2)'});
  else { const tilt = (Math.random() < .5 ? -1 : 1) * 6; tl.to(tile, {y:-20, rotation:tilt, duration:.16, ease:'power2.out'}).to(tile, {y:0, rotation:0, duration:.29, ease:'back.out(1.7)'}); }
  if(!fxAtLeast('med')) return;
  try{ const q = el.getBoundingClientRect(); if(!q.width) return; const stars = [0, 1, 2].map(i=>{ const s = document.createElement('i'); s.className = 'vis5-dizzy' + (kind === 'trap' ? '' : ' is-fire'); s.setAttribute('aria-hidden', 'true'); s.textContent = kind === 'trap' ? '💫' : '🔥'; document.body.appendChild(s); return s; });
    const cx = q.left + q.width / 2, cy = q.top + q.height * 0.12, o = {a: 0, k: 0};
    gsap.to(o, {a: Math.PI * 4, k: 1, duration: 1.0, ease:'none', onUpdate:()=>{ stars.forEach((s, i)=>{ const th = o.a + i * 2.094; s.style.left = (cx + Math.cos(th) * q.width * 0.36) + 'px'; s.style.top = (cy + Math.sin(th) * q.height * 0.07) + 'px'; s.style.opacity = String(o.k < .15 ? o.k / .15 : o.k > .75 ? (1 - o.k) / .25 : 1); s.style.zIndex = Math.sin(th) > 0 ? '1105' : '1100'; }); },
      onComplete:()=> stars.forEach(s=> s.remove())});
  }catch(e){}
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
function eq2PlayParasiteOn(uid, cell, dropPoint){
  const m = matchState; if(!m || uid == null || !cell) return false; const host = Number(cell.getAttribute('data-parauid'));
  const tgt = (m.engine.parasiteTargets(m.players, viewerHandPid(m)) || []).find(c=> c.uid === host);
  if(!tgt){ battleToast(TX('toast.eq2-para-no'), 'warn'); return true; }
  playCardByUid(uid, tgt.slot, dropPoint, {parasiteOn: host}); return true;
}
function en7SyncEl(uid, aloft, mode){ const el = boardCardEl(uid); if(!el) return null;
  eng32DiveToggle(el, !!aloft, mode, uid); try{ eq2Refresh(uid); }catch(e){} return el; }
function eng32Tilt(uid){ const u = Math.abs(Math.round(Number(uid) || 0)); return u % ENG32_TILTS.length; }
function en7Strike(ev){
  const rc = en7Rc(ev.attUid), mode = ev.mode || (rc && rc.diveMode) || 'fly'; if(rc) rc.diveAloft = null;
  const el = en7SyncEl(ev.attUid, false, mode), t = en7Tile(el); if(!el) return;
  if(mode === 'tide'){ en7Anim(t, [{top:'18px', opacity:.75, transform:'scale(.96)'}, {top:'-10px', opacity:1, transform:'scale(1.06)', offset:.55}, {top:'0px', opacity:1, transform:'none'}], 420);
    try{ SoundKit.splash && SoundKit.splash(); }catch(e){} if(hasGsap() && fxAtLeast('low') && !reducedMotion()){ const c = en2Ctr(el); en2Ring(c.x, c.y + c.h * .3, c.w * 1.1); } }
  else if(mode === 'ground'){ const deg = ENG32_TILTS[eng32Tilt(ev.attUid)]; en7Anim(t, [{top:'4px', transform:'scale(.95) rotate(' + deg + 'deg)'}, {top:'-12px', transform:'scale(1.06)', offset:.45}, {top:'0px', transform:'none'}], 360); }
  else { en7Anim(t, [{top:'-30px', transform:'scale(1.05) rotate(-5deg)'}, {top:'6px', transform:'scale(.98) rotate(3deg)', offset:.6}, {top:'0px', transform:'none'}], 400);
    try{ SoundKit.featherFlutter(); }catch(e){} }
  el.classList.remove('eq2-diving'); void el.offsetWidth; el.classList.add('eq2-diving'); setTimeout(()=> el.classList.remove('eq2-diving'), 700);
  try{ floatText(el, ev.bonus > 0 ? TX('ui.eq2-dive-float', {n: ev.bonus}) : '⤵️ ' + TX('ui.skn-dive'), 'quick'); }catch(e){}
  setTimeout(()=>{ try{ const e2 = boardCardEl(ev.attUid); if(e2) floatText(e2, TX('ui.en7-float-exposed'), 'debuff'); }catch(e){} }, 380);
}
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
function field2Vfx(ev){
  if(!ev || !matchState) return; const m = matchState, F = window.SkillFX, bf = document.getElementById('battlefieldEl');
  const fx = lvl=> !reducedMotion() && fxAtLeast(lvl || 'low');
  const fl = (el, txt, cls)=>{ if(el) try{ floatText(el, txt, cls); }catch(e){} };
  const snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} };
  const rcOf = u=> m.replayCards && u != null ? m.replayCards[u] : null;
  const at = el=>{ const r = el.getBoundingClientRect(); return {x:r.left + r.width/2, y:r.top + r.height/2}; };
  if(ev.type === 'fieldTick'){
    const h = FIELD2_HIT[ev.field];
    if(h){ const el = boardCardEl(ev.uid), rc = rcOf(ev.uid); if(rc && ev.dmg > 0) rc.hp = Math.max(0, (rc.hp||0) - ev.dmg); try{ updateCardHpDisplay(ev.uid); }catch(e){}
      if(!el) return; if(ev.atheist){ fl(el, '✴️ Atheist', 'quick'); return; }
      try{ dnFloat(el, ev.dmg, {type: ev.dmgType || (ev.field === 'lavaSpoutHit' ? 'heat' : null), mods: ev.mods}); }catch(e){} try{ shakeEl(el); }catch(e){}
      if(!F || !fx()) return; const c = at(el);
      if(ev.field === 'hailHit' && F.burst) F.burst(c.x, c.y - 20, 270, 'ice', 6);
      else if(ev.field === 'glassHit' && F.burst) F.burst(c.x, c.y, Math.random()*360, 'zap', 5);
      else if(ev.field === 'landslideHit' && F.burst) F.burst(c.x, c.y - 24, 270, 'wood', 7);
      else if(ev.field === 'crushingHit' && F.ring) F.ring(c.x, c.y, 'sfx-water', 110, 520);
      else if(ev.field === 'lavaSpoutHit'){ try{ eruptionGeyserVfx(el); }catch(e){} }
      else if(ev.field === 'leylinesHit' && F.ring) F.ring(c.x, c.y, 'sfx-violet', 90, 480);
      return; }
    switch(ev.field){
      case 'landslide': snd('boom'); if(fx()){ const cards = (ev.uids || []).map(u=> boardCardEl(u)).filter(Boolean);
        if(cards.length && window.FX && FX.A && FX.A.landslide) try{ FX.A.landslide(cards, {host:bf}); }catch(e){} } break;
      case 'crushingDepths': snd('splash'); if(bf && fx()){ bf.classList.remove('crush-press'); void bf.offsetWidth; bf.classList.add('crush-press'); setTimeout(()=> bf.classList.remove('crush-press'), 900); } break;
      case 'hail': snd('freezeChime'); if(fx()) boardSweepVfx('hail', 'A'); break;
      case 'glassStorm': snd('swipeTone'); if(fx()) boardSweepVfx('glass', Math.random() < .5 ? 'A' : 'B'); break;
      case 'leylines': snd('curse'); if(fx()) boardSweepVfx('leylines', 'A'); break;
      case 'lavaSpout': snd('boom'); break;
      case 'consternation': if(ev.side === 'A'){ const hs = document.getElementById('handStrip'); fl(hs, `😰 −${ev.amount}/−${ev.amount}`, 'debuff'); try{ renderHand(); }catch(e){} } break;
      case 'sulphurFumes': snd('swipeTone'); if(fx()) boardSweepVfx('glass', 'B'); break;
      case 'ashRain': snd('boom'); if(fx()) boardSweepVfx('hail', 'A'); break;
      case 'ashy': snd('boom'); if(bf && fx()){ bf.classList.remove('erupt-rumble'); void bf.offsetWidth; bf.classList.add('erupt-rumble'); setTimeout(()=> bf.classList.remove('erupt-rumble'), 700); } break;
      case 'arrowSlits': if(!ev.none) snd('swipeTone'); break;
      case 'awash': if(!ev.none){ const el = boardCardEl(ev.uid); fl(el, '〰️ ' + TX('ui.fxaud2-float-currents-n', {n: ev.n}), 'quick'); } break;
      case 'volleyHit': case 'volleyCastle': { raidStrikeVfx(ev); break; }
      case 'mirage': if(ev.illusionUid != null) setTimeout(()=>{ const el = boardCardEl(ev.illusionUid); if(!el) return; el.classList.add('mirage-shimmer'); fl(el, '🪞 Illusion', 'quick'); setTimeout(()=> el.classList.remove('mirage-shimmer'), 1200); }, 420); break;
    }
    return;
  }
  if(ev.type === 'statusFx' && ev.kind === 'frightened'){ const el = boardCardEl(ev.targetUid), rc = rcOf(ev.targetUid); if(rc) rc.frightRound = (m.engine && m.engine.turnNo) ? m.engine.turnNo() : rc.frightRound;
    fl(el, (fieldAsActive('haunted') || {icon:'👻'}).icon + ' Frightened', 'debuff');   if(el && F && F.fearShiver && fx()) F.fearShiver(el); try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} return; }
  if(ev.type === 'slipFizzle'){ fl(boardCardEl(ev.uid), '⛸️ Slipped', 'quick'); return; }
  if(ev.type === 'statusFx' && ev.kind === 'choking'){ fl(boardCardEl(ev.targetUid), `💨 −${ev.amount}`, 'debuff'); return; }
  if(ev.type === 'evaded' && ev.reason === 'ashy'){ fl(boardCardEl(ev.attUid), '🌫️ Lost in ash', 'quick'); return; }
  if(ev.type === 'evaded' && ev.reason === 'slippery'){ fl(boardCardEl(ev.attUid), '⛸️ Slip!', 'quick'); return; }
  if(ev.type === 'hit' && (ev.laneBonus > 0 || ev.tallGrass)){ const el = boardCardEl(ev.targetUid); const fr = matchFieldRules(m) || {};
    const t = ev.tallGrass ? '🌾 ×2' : ''; const ln = ev.laneBonus > 0 ? `${ev.lane === 'bishop' ? '♝' : ev.lane === 'rook' ? '♜' : (fr.bishopPath ? '♝' : '♜')} +${ev.laneBonus}` : '';
    setTimeout(()=> fl(el, [ln, t].filter(Boolean).join(' '), 'quick'), 160); return; }
}
function field3LogText(ev, nm){
  if(!ev || ev.field !== 'funkySpores' && ev.field !== 'icefall' && ev.field !== 'icefallHit') return null;
  if(ev.type === 'fieldTick'){
    if(ev.field === 'icefall') return {cls:'', text:TX('ui.f3-log-icefall')};
    if(ev.field === 'icefallHit') return {cls:'', text:TX('ui.f3-log-icefall-hit', {name: nm(ev.defId), n: dnLogNum(ev.dmg, ev)})};
    return ev.uid == null ? {cls:'', text:TX('ui.f3-log-funky')} : {cls:'poison', text:TX('ui.f3-log-spore-green', {name: nm(ev.defId)})}; }
  if(ev.type === 'statusFx') return {cls:'', text: ev.kind === 'wakeful' ? TX('ui.c3-log-wakeful', {name: nm(ev.targetDefId)}) : TX(ev.kind === 'sleep' ? 'ui.f3-log-spore-blue' : 'ui.f3-log-spore-pink', {name: nm(ev.targetDefId)})};
  return null;
}
function sk2StatusBadges(c, badges){
  const e = ((getCardDefs()[c.defId] || {}).effects) || {};
  const b = sk2Val(c, 'sk2Berries'), sc = sk2Val(c, 'sk2Scavenge'), sv = sk2Val(c, 'sk2Salvage');
  if(b > 0) badges.push(`<span class="abadge sk2-berries" title="${escapeAttr(TX('ui.sk2-berries-tip', {n: b, b: SK2_UI.foragingBerries}))}">🫐${b}</span>`);
  if(sc > 0) badges.push(`<span class="abadge sk2-scavenge" title="${escapeAttr(TX('ui.sk2-scavenge-tip', {n: sc, m: sk2ScavengeEvery(e)}))}">🦝${sc}</span>`);
  if(sv > 0) badges.push(`<span class="abadge sk2-salvage" title="${escapeAttr(TX('ui.sk2-salvage-tip', {n: sv, m: sk2SalvageEvery(e)}))}">🏚️${sv}</span>`);
}
function sk2Vfx(ev){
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
function eng36FloatUp(el){ try{ if(!el || reducedMotion() || !fxAtLeast('low') || document.hidden) return; el.classList.remove('eng36-floatup'); void el.offsetWidth; el.classList.add('eng36-floatup'); setTimeout(()=>{ try{ el.classList.remove('eng36-floatup'); }catch(e){} }, 900); }catch(e){} }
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
    case 'spawn': if(ev.kind === 'crystal') return {cls:'', text:`💎 ${nm(ev.defId)} forms where it fell.`}; if(ev.kind === 'relic') return {cls:'', text:TX('ui.relic-log', {name: nm(ev.defId)})}; break;
    case 'statusEnd': if(ev.status === 'invisible' && ev.attacked) return {cls:'', text:`${nm(ev.defId)} attacks and gives itself away. 🫥`}; break;
  }
  return null;
}
function w2CellEl(pid, slot){ const bf = document.getElementById('battlefieldEl'); return bf ? bf.querySelector(`[data-w2cell="${pid}:s${slot}"]`) : null; }
function rebuildLogText(ev, nm){
  const pc = matchState && matchState.mode === 'pc', whose = pc ? (ev.side === 'A' ? "Player 1's" : "Player 2's") : (ev.side === 'A' ? 'your' : "the enemy's");
  const who = ev.defId ? nm(ev.defId) : 'A builder', part = ev.n > ev.amount ? ` (${ev.amount} of ${ev.n}: it is back to full)` : '';
  return {cls:'heal', text:`🔨🏰 ${who} rebuilds ${whose} bramble: +${ev.amount} Health${part}.`};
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
function witherSmokeVfx(el){
  if(!el || fxLevel() === 'none') return;
  const r = el.getBoundingClientRect(), n = fxLevel() === 'low' ? 2 : 5;
  for(let i = 0; i < n; i++){ const p = document.createElement('div'); p.className = 'wither-smoke' + (i === 0 ? ' skull' : ''); p.textContent = i === 0 ? '💀' : ''; p.setAttribute('aria-hidden', 'true');
    Object.assign(p.style, {left:(r.left + r.width*(0.25 + Math.random()*0.5)) + 'px', top:(r.top + r.height*0.6) + 'px'}); document.body.appendChild(p);
    if(!hasGsap() || reducedMotion()){ setTimeout(()=> p.remove(), 500); continue; }
    gsap.fromTo(p, {y:0, opacity:.85, scale:.6}, {y:-40 - Math.random()*30, x:(Math.random()*2 - 1)*14, opacity:0, scale:1.4, duration:.9 + Math.random()*.4, delay:i*0.08, ease:'power1.out', onComplete:()=> p.remove()}); }
}
function en2Layer(html, cls){ const e = document.createElement('div'); e.className = 'sfx ' + (cls || 'sfx-boomerang'); e.setAttribute('aria-hidden', 'true'); e.innerHTML = html; document.body.appendChild(e);
  try{ Object.defineProperty(e, 'offsetParent', {value: document.body, configurable: true}); }catch(err){}
  return e; }
function en2BoomCastleThrow(thrower, castle, o){
  o = o || {}; if(!hasGsap() || reducedMotion() || !fxAtLeast('low')){ o.onImpact && o.onImpact(); return; }
  const a = en2Ctr(thrower), b = en2Ctr(castle), dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, out = (o.flight || 520)/1000, v = L / out;
  const D = Math.max(innerWidth, innerHeight) * 1.1, far = {x:b.x + dx/L*D, y:b.y + dy/L*D}, bm = en2Layer('🪃');
  if(o.key != null) EN2_BOOM[String(o.key)] = {ux:dx/L, uy:dy/L};
  gsap.set(bm, {x:a.x, y:a.y, xPercent:-50, yPercent:-50});
  gsap.timeline({onComplete:()=> bm.remove()})
    .to(bm, {x:b.x, y:b.y, duration:out, ease:'none'})
    .to(bm, {rotation:`+=${360*5}`, duration:out + D/v, ease:'none'}, 0)
    .add(()=>{ en2Knock(castle, dy < 0 ? -90 : 90, .8); en2Ring(b.x, b.y, 60); o.onImpact && o.onImpact(); }, out)
    .to(bm, {x:far.x, y:far.y, duration:D/v, ease:'none'}, out);
}
function en2BoomCastleReturn(home, castle, unitEl, o){
  o = o || {}; if(!hasGsap() || reducedMotion() || !fxAtLeast('low') || !home){ o.onImpact && o.onImpact(); return; }
  const a = en2Ctr(home), b = en2Ctr(castle), key = o.key != null ? String(o.key) : null, th = key ? EN2_BOOM[key] : null;
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, ux = th ? th.ux : dx/L, uy = th ? th.uy : dy/L, D = Math.max(innerWidth, innerHeight) * 1.1;
  const fin = !!o.finale;
  const out = (o.flight || 520)/1000, v = L / out, inT = Math.min(.45, D / v), u = unitEl ? en2Ctr(unitEl) : null, toU = u ? Math.max(.12, Math.hypot(u.x - b.x, u.y - b.y) / v) : 0, homeT = out * 1.1 * (fin ? 3.4 : 1);
  const bm = en2Layer('🪃', fin ? 'sfx-boomerang ui14-boom-finale' : null); gsap.set(bm, {x:b.x + ux*D, y:b.y + uy*D, xPercent:-50, yPercent:-50});
  if(fin){ bm.dataset.ui14Finale = '1'; window.__ui14BoomFinale = {at: Date.now(), homeMs: Math.round(homeT * 1000)}; }
  if(key) EN2_BOOM_FLIGHTS[key] = Date.now() + Math.round((inT + toU + homeT + .5)*1000);
  const tl = gsap.timeline({onComplete:()=>{ bm.remove(); if(key){ delete EN2_BOOM_FLIGHTS[key]; delete EN2_BOOM[key]; } }});
  tl.to(bm, {x:b.x, y:b.y, duration:inT, ease:'none'})
    .to(bm, {rotation:`+=${360*(fin ? 12 : 7)}`, duration:inT + toU + homeT, ease:'none'}, 0)
    .add(()=>{ en2Knock(castle, uy < 0 ? 90 : -90, fin ? 1.3 : .8); en2Ring(b.x, b.y, fin ? 120 : 60); if(fin){ try{ hitStop(110); }catch(e){} } o.onImpact && o.onImpact(); }, inT);
  let t0 = inT;
  if(u){ tl.to(bm, {x:u.x, y:u.y, duration:toU, ease:'none'}, t0).add(()=>{ en2Knock(unitEl, uy < 0 ? 90 : -90, .9); }, t0 + toU); t0 += toU; }
  const from = u || b, m1 = {x:(from.x + a.x)/2 + (a.y - from.y)*0.22, y:(from.y + a.y)/2 - (a.x - from.x)*0.22}, s = {t:0};
  tl.to(s, {t:1, duration:homeT, ease:'power1.out', onUpdate:()=>{ const q = s.t, x = (1-q)*(1-q)*from.x + 2*(1-q)*q*m1.x + q*q*a.x, y = (1-q)*(1-q)*from.y + 2*(1-q)*q*m1.y + q*q*a.y; gsap.set(bm, {x, y}); }}, t0)
    .add(()=>{ en2Ring(a.x, a.y, 54); en2Knock(home, 90, .45); }, t0 + homeT).to(bm, {scale:.55, opacity:0, duration:.16}, t0 + homeT);
}
function vis3RampartStep(ev, hitAt, dies){
  const u = boardCardEl(ev.uid), c = hqTileEl(ev.side); if(!u || !c || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  const ur = u.getBoundingClientRect(), cr = c.getBoundingClientRect(), sc = en2Local(u);
  let dx = (cr.left + cr.width/2) - (ur.left + ur.width/2), dy = (cr.top + cr.height/2) - (ur.top + ur.height/2); const L = Math.hypot(dx, dy) || 1;
  const k = Math.min(Math.max(24, ur.width * .45), L / 2.5) / L;
  dx *= k; dy *= k;
  const pos0 = getComputedStyle(u).position, moveMs = Math.min(240, Math.max(140, hitAt * .45));
  setTimeout(()=>{ u.classList.add('vis3-blocking'); u.style.zIndex = '30'; if(pos0 === 'static') u.style.position = 'relative';
    gsap.to(u, {left: (dx/sc) + 'px', top: (dy/sc) + 'px', duration: moveMs/1000, ease:'power2.out'}); }, Math.max(0, hitAt - moveMs));
  setTimeout(()=> vis3BlockPulse(u), hitAt);
  if(!dies) setTimeout(()=>{ gsap.to(u, {left:'0px', top:'0px', duration:.34, ease:'sine.inOut', onComplete:()=>{ u.style.left = ''; u.style.top = ''; if(pos0 === 'static') u.style.position = ''; u.style.zIndex = ''; u.classList.remove('vis3-blocking'); }}); }, hitAt + 540);
}
function EN3_STACK_DROP_MS(){ return Math.max(160, Math.round(520 / ((matchState && matchState.speedMult) || 1))); }
function en3Vfx(ev){
  if(!ev || !matchState) return; en3PatchGuardPull();
  if(ev.type === 'boomerangThrow' && ev.miss) en3BoomMissThrow(ev);
  if(ev.type === 'rampart') en3RampartVfx(ev);
  if(ev.type === 'brambleArmor') en3BrambleArmorVfx(ev);
}
function en5StateName(k){ const s = EN5_STATE_KEYS[k]; return s ? TX('ui.skn-' + s.tx) : k; }
function en6LogText(ev, nm){
  if(!ev) return null;
  if(ev.type === 'statusFx' && ev.kind === 'hibernate') return {cls:'', text:TX(ev.on ? 'ui.en6-log-hib-on' : 'ui.en6-log-hib-off', {name: nm(ev.targetDefId)})};
  if(ev.type === 'heal' && ev.cause === 'hibernate') return {cls:'heal', text:TX('ui.en6-log-hib-heal', {name: nm(ev.targetDefId), n: ev.amount})};
  if(ev.type === 'season') return {cls:'gold', text:TX('ui.en6-log-season', {season: en6SeasonName(ev.season)})};
  if(ev.type === 'brambleShot') return {cls:'', text:TX(ev.targetSide === 'B' ? 'ui.en6-log-bramble-foe' : 'ui.en6-log-bramble-you', {name: nm(ev.defId), d: ev.amount})};
  return null;
}
function fx1206Cue(name, at){ try{ const S = fx1206Install(SoundKit); if(S && typeof S[name] === 'function'){ if(at && S.at) S.at(at, ()=> S[name]()); else S[name](); } }catch(e){} }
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
function vfx7Land(el, hp){
  if(!el || !vfx7Draws()) return 0;
  vfx7Later(el, r=>{ const x = r.left + r.width/2, y = r.bottom - r.height*.06, sp = vfx7Speed(), big = hp > 15 ? 3.4 : 2.4, S = v=> `scale(${v}, ${(v*.32).toFixed(2)})`;
    fx1206Node('fx1206-ring', x, y, [{transform:S(.4), opacity:0}, {transform:S(.9), opacity:.9, offset:.2}, {transform:S(big), opacity:0}], 380/sp, 60/sp).style.setProperty('--c', '#e6d6b4');
    if(fxAtLeast('high')) for(let i = 0; i < 2; i++){ const dx = (i ? 1 : -1)*r.width*.45;
      fx1206Node('vfx7-dust', x, y, [{transform:'translate(0,0) scale(.5)', opacity:0}, {transform:`translate(${(dx*.5).toFixed(1)}px, -6px) scale(1)`, opacity:.9, offset:.3}, {transform:`translate(${dx.toFixed(1)}px, -2px) scale(1.3)`, opacity:0}], 420/sp, 60/sp, '', 'ease-out'); } });
  try{ if(((vfxcDef(el.getAttribute('data-defid')) || {}).effects || {}).mountainClimber) vfxdScree(el); }catch(e){}
  return 1;
}
function vfx7Feeble(el){
  if(!el || !fxAtLeast('low') || reducedMotion() || document.hidden || !document.body.animate) return 0; const t = el.querySelector && el.querySelector('.card-tile'), r = t && t.getBoundingClientRect(); if(!r || !r.width) return 0;
  const sp = vfx7Speed(); try{ t.animate([{translate:'0 0', scale:'1 1'}, {translate:'0 4px', scale:'1.04 .9', offset:.35}, {translate:'0 1px', scale:'1.02 .96', offset:.7}, {translate:'0 0', scale:'1 1'}], {duration:560/sp, easing:'ease-in-out'}); }catch(e){}
  if(fxAtLeast('med')) fx1206Node('vfx7-feather', r.left + r.width/2, r.top + r.height*.3, [{transform:'translate(0,0) rotate(0deg)', opacity:0}, {transform:'translate(6px, 8px) rotate(30deg)', opacity:.95, offset:.25}, {transform:'translate(-4px, 22px) rotate(-20deg)', opacity:.9, offset:.6}, {transform:'translate(5px, 36px) rotate(25deg)', opacity:0}], 800/sp, 120/sp, '', 'linear');
  return 1;
}
function vfx7End(kind, battlefield, tiles){
  if(!vfx7Draws()) return 0; const sp = vfx7Speed(); let n = 0;
  const r = battlefield && battlefield.getBoundingClientRect(); if(r && r.width && (kind === 'victory' || kind === 'defeat')) n += vfx7Burst(kind === 'victory' ? 'win' : 'lose', r, {level:fxLevel(), speed:sp, salt:7});
  (tiles || []).forEach(t=>{ const b = t && t.getBoundingClientRect(); if(b && b.width) n += vfx7Burst('castleDust', b, {level:fxLevel(), speed:sp, salt:9}); });
  return n;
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
function cd1Fells(ev){
  const m = matchState; if(!m || !ev || ev.type !== 'hitHQ' || !m.displayHqHp || !m.players) return false;
  const pid = ev.targetSide === 'A' ? 1 : 2, hq = m.players[pid] && m.players[pid].hq, shown = m.displayHqHp[ev.targetSide];
  if(!hq || hq.hp > 0 || !(shown > 0)) return false;
  const sh = (m.displayHqShield && m.displayHqShield[ev.targetSide]) || 0;
  return shown - Math.max(0, (ev.dmg || 0) - sh) <= 0;
}
function vfxcPackmates(uid, side){
  const m = matchState, pl = m && m.players && m.players[side === 'A' ? 1 : 2]; if(!pl || !pl.row) return [];
  return [].concat(pl.row.left || [], pl.row.center || [], pl.row.right || []).filter(c=>{ const e = c && c.uid !== uid && c.hp > 0 && (vfxcDef(c.defId) || {}).effects; return e && (e.pack || e.packLeader); }).map(c=> boardCardEl(c.uid)).filter(Boolean);
}
function vfxcRise(age){ const t = Math.min(1, Math.max(0, age/870)); for(let i = 1; i < VFXC_RISE.length; i++){ const [t0, y0] = VFXC_RISE[i - 1], [t1, y1] = VFXC_RISE[i]; if(t <= t1) return y0 + (y1 - y0)*(t - t0)/(t1 - t0); } return 54; }
function vfxcLaneKey(el){ const c = el && el.closest && el.closest('.board-card[data-uid]'); return c ? 'u' + c.getAttribute('data-uid') : el; }
function vfxcLaneY(el){ const a = vfxcLanes.get(vfxcLaneKey(el)); return a && a.length ? a[a.length - 1].y : 0; }
function vfxcChain(ev){
  if(!ev || ev.type !== 'chainLightning' || !Array.isArray(ev.uids) || !ev.uids.length) return 0;
  return vfxcTag(boardCardEl(ev.targetUid), 'Chain ×' + (ev.uids.length + 1), '#d9a400', 1100) ? 1 : 0;
}
function vfxcMapNo(){ try{ const m = matchState, mid = m && m.conquestNode && m.conquestNode.mapId; return mid ? (mapNumberOf(mid) | 0) : 0; }catch(e){ return 0; } }
function vfxdStill(m){ return !!(m && !m.over && !m.resolving && !m.ending && !m.testKit) && vfx7Draws(); }
function vfxdScree(el){
  if(!el || !vfx7Draws()) return 0;
  vfx7Later(el, r=>{ const sp = vfx7Speed(), x = r.left + r.width/2, y = r.bottom - 2, z = Math.max(6, r.width*.08);
    for(let i = 0; i < vfxcK(5); i++){ const s = i % 2 ? 1 : -1, dx = s*r.width*(.3 + .1*(i >> 1)); vfxcN('vfxc-chip', x + s*r.width*.1, y, [[0, 0, .5, 0, 0], [dx*.5, -6 - 3*i, 1, 1, s*90], [dx, 14 + 3*i, .8, 0, s*220]], 560/sp, (40 + i*25)/sp, {c:'#8b7f70', w:z, h:z*.8}); }
    vfxcN('vfxd-puff', x, y, [[0, 0, .8, 0], [0, -4, 2.4, .9], [0, -10, 3.4, 0]], 600/sp, 60/sp); });
  return 1;
}
function vfxfP(cls, x, y, kf, ms, delay, c){
  vfxcLive.a = vfxcLive.a.filter(e=> e.isConnected); if(vfxcLive.a.length >= 28) return null;
  const e = fx1206Node(cls, x, y, kf.map(([o, dx, dy, s, op, r])=> ({offset:o, transform:`translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${Math.round(r)}deg) scale(${s.toFixed(2)})`, opacity:op})), ms, delay, '', 'linear');
  if(c) e.style.setProperty('--c', c); vfxcLive.a.push(e); return e;
}
function vfxfSwarm(ev, a, t){ const f = ev && vfxfFamily(ev.attDefId); return f ? vfxfLook(f, a, t, liveSwarmBonus({uid: ev.attUid}), eighthHitAtMs(ev)) : 0; }
function av1CineOf(ev){
  if(!ev) return null;
  if(ev.type === 'bossGimmick') return AV1_CINE_GIMMICK[ev.gimmick] || null;
  if(ev.type === 'fieldTick') return AV1_CINE_FIELD[ev.field] || null;
  if(ev.type === 'earthquake') return ev.landslide ? null : 'earthquake';
  return {meteor:'meteor', tsunami:'tidalWave', absoluteZero:'blizzard', overwhelmHQ:'stampede'}[ev.type] || null;
}
function wireMatchLogPanel(root){
  const box = (root || document).querySelector('#matchLogPanel'); if(!box) return;
  box.querySelectorAll('[data-ml-tab]').forEach(b=> b.addEventListener('click', ()=>{
    matchLogTab = b.dataset.mlTab;
    box.querySelectorAll('[data-ml-tab]').forEach(t=>{ const on = t.dataset.mlTab === matchLogTab; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', String(on)); });
    box.querySelectorAll('[data-ml-list]').forEach(l=>{ l.hidden = l.dataset.mlList !== matchLogTab; });
  }));
  box.querySelectorAll('[data-ro-view]').forEach(b=> b.addEventListener('click', ()=> openRecentOpponentDeck(+b.dataset.roView)));
}
function effectiveScoreOf(agg, cost){
  const lethalityPct = agg.hitsLanded>0 ? (agg.kills/agg.hitsLanded)*100 : 0;
  const raw = (agg.dmgDone + agg.dmgTaken*0.4) + lethalityPct*1.5 + agg.castleDmgT5*2 + agg.lumberGen*4;
  return raw / Math.max(1, cost);
}
function getMyriadIds(){
  const defs = getCardDefs();
  return getDraftableIds().filter(id=> myriadIncludeLocked || !defs[id].locked);
}
function applyMyriad(){
  const ids = getMyriadIds();
  ['A','B'].forEach(side=>{ simDecks[side] = {}; ids.forEach(id=> simDecks[side][id]=1); });
  renderSimPools();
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
function forgeCopyGroups(id){
  const a = (typeof myCardCopies !== 'undefined' && myCardCopies[id]) || []; if(!a.length) return [];
  try{ copyModelSync(id); }catch(e){}
  const groups = [], byKey = new Map();
  copyOrder(id).forEach(i=>{ const c = a[i]; if(!c) return; const L = copyLevel(id, c);
    const key = [L, c.shiny ? 1 : 0, c.foil ? (c.finish || 'auto') : '', c.skin || '', (()=>{ try{ return socketGemOfCopy(id, c) || ''; }catch(e){ return ''; } })()].join('|');
    let g = byKey.get(key); if(!g){ g = {key, level: L, copy: c, label: forgeCopyTreatment(c), uids: [], pick: c.uid, credit: false}; byKey.set(key, g); groups.push(g); }
    g.uids.push(c.uid); const cr = copyCreditOf(c); if((cr.dust || cr.gold) && !g.credit){ g.credit = true; g.pick = c.uid; } });
  return groups;
}
function forgeCopiesWorthASheet(id){ return (forgeMode === 'upgrade' || forgeMode === 'refine' || forgeMode === 'enchant') && copyModelOn() && forgeCopyGroups(id).length > 1; }
function forgeDeckIds(scope){
  const set = new Set(), add = d=>{ if(!d) return; Object.entries(d.counts||{}).forEach(([id, n])=>{ if(n > 0) set.add(id); }); if(d.leaderId) set.add(d.leaderId); };
  if(scope === 'main') add(myDecks.find(d=> d.id === mainDeckId) || getActiveDeck()); else (myDecks||[]).forEach(add);
  return set;
}
function forgeOnScreen(){ const v = document.getElementById('view-forge') || document.querySelector('.forge-scene'); return !!(v && v.offsetParent && !document.hidden); }
function forgeFlareUp(){
  const host = document.querySelector('.forge-scene'); if(!host || !fxAtLeast('low') || reducedMotion()) return;
  const b = document.createElement('div'); b.className = 'forge-flareup'; b.setAttribute('aria-hidden','true');
  const x = 8 + Math.random()*84; b.style.left = x + '%';
  b.innerHTML = Array.from({length:5}, (_, k)=> `<i class="ff-tongue" style="--o:${(k-2)*14}px; --h:${70 + Math.random()*90}px; animation-delay:${(k*0.06).toFixed(2)}s"></i>`).join('');
  host.appendChild(b);
  const n = fxAtLeast('high') ? 22 : 12;
  for(let i = 0; i < n; i++){
    const sp = document.createElement('i'); sp.className = 'ff-spark'; b.appendChild(sp);
    const ang = (-90 + (Math.random()*110 - 55)) * Math.PI/180, dist = 90 + Math.random()*170;
    if(sp.animate) sp.animate([{transform:'translate(0,0) scale(1)', opacity:1}, {transform:`translate(${(Math.cos(ang)*dist).toFixed(0)}px, ${(Math.sin(ang)*dist).toFixed(0)}px) scale(.3)`, opacity:0}], {duration: 700 + Math.random()*700, delay: Math.random()*250, easing:'cubic-bezier(.2,.7,.4,1)', fill:'forwards'});
  }
  try{ SoundKit.burnAway ? SoundKit.burnAway() : null; }catch(e){}
  setTimeout(()=> b.remove(), 1700);
}
function forgeDisBtnHTML(){ const ds = disenchantSummary(); return `<button type="button" class="btn small ghost" id="forgeDisBtn" ${ds.copies ? '' : 'aria-disabled="true"'} title="${escapeAttr(TX('ui.fg-dis-tip', {c: maxCopiesForRarity('common'), u: maxCopiesForRarity('uncommon'), r: maxCopiesForRarity('rare')}))}">♻️ ${escapeHtml(TX('ui.fg-dis-btn'))}${ds.copies ? ` · ${ds.copies} → ✨ ${ds.dust}` : ''}</button>`; }
function rollDragonScale(mapId, key, rank){
  const n = scaleNodeAt(mapId, key); if(!n || !rankAtLeast(rank, 'S')) return null;
  if(loadDialogueFlags()[scaleFlagKey(n)]) return null;
  setDialogueFlag(scaleFlagKey(n), true); unlockCardForPlayer('dragon-scale', 'scale');
  const found = scalesFound().length, total = DRAGON_SCALE_NODES.length;
  fxHook('dragonScaleFound', {index: found, total});
  if(found >= total) scaleTrailFinaleSoon();
  return {index: found, total, line: n.line, complete: found >= total};
}
function scaleTrailRewarded(){ return !!loadDialogueFlags()[SCALE_TRAIL_DONE_FLAG]; }
function scaleTrailScreenFree(){
  try{
    if(typeof matchState !== 'undefined' && matchState) return false;
    if(document.querySelector('.winloss-overlay')) return false;
    if(packRevealBusy()) return false;
    const ag = document.getElementById('authGateOverlay'); if(ag && !ag.hidden) return false;
    return true;
  }catch(e){ return false; }
}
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
function scaleTrailTabBadge(){ try{ if(scaleTrailClaimable()) return '<span class="qn-tab-n is-ready" title="Ready to claim">!</span>'; const n = scalesFound().length; return n ? `<span class="qn-tab-n">${n}/${DRAGON_SCALE_NODES.length}</span>` : ''; }catch(e){ return ''; } }
function spendableCopyIdx(id){ const a = myCardCopies[id]||[], b = copyBaseLevelOf(id), mat = (copyBaseDef(id) || {}).cardType === 'materia';
  return a.map((c, i)=> ({i, L: copyLevel(id, c), w: (c && c.shiny ? 4 : 0) + (c && c.foil ? 2 : 0)})).filter(x=> mat || x.L <= b).sort((x, y)=> x.w - y.w || x.L - y.L).map(x=> x.i); }
function craftNeedsHeld(id){
  if(adminModeEnabled || !id) return false;
  const d = getCardDefs()[id]; if(!d || d.cardType === 'materia') return false;
  if(cardSourceOf(d).kind === 'smith' || (d.source && d.source.kind === 'smith')) return false;
  return !myUnlockedCardIds.has(id);
}
function cardDropRarity(kind){
  const t = [['heroic', /boss|worldboss/.test(kind) ? 0.01 : 0], ['epic', kind === 'worldboss' || kind === 'raidWin' ? 0.01 : 0], ['superrare', 0.02], ['veryrare', 0.05], ['rare', 0.10], ['uncommon', 0.30]];
  let r = Math.random(); for(const [rar, p] of t){ if(r < p) return rar; r -= p; } return 'common';
}
function skirmishDropPick(node, rar, rng, tier){
  rng = rng || Math.random;
  const defs = getCardDefs(), ladder = RARITY_DEFS.filter(r=> !r.as && r.key !== 'starter').map(r=> r.key), base = id=> String(id).replace(/~(raid|exposed|illusory)$/, '');
  const poolIds = (tier === 4 || tier === 5 ? packCardPool(defs, tier, true, true)   : packCardPool(defs, 'basic', false, true  )).concat(typeof rw3GeneralIds === 'function' ? rw3GeneralIds(defs) : []).filter(id=>{ const d = defs[id]; return d && !d.hero && d.cardType !== 'materia' && !isEquipmentDef(d) && !isEasterEgg(d) && !(d.archetypes||[]).includes('Castle'); }), inPool = new Set(poolIds);
  const deckPack = [...new Set(Object.keys(node.deck || {}).map(base))].filter(id=> inPool.has(id)), at = (ids, r)=> ids.filter(id=> (defs[id].rarity === 'starter' ? 'common' : (defs[id].rarity || 'common')) === r), pick0 = a=> a[Math.floor(rng() * a.length)];
  const pick = a=>{ let f = []; try{ if(typeof REWARD_NEW_FIRST !== 'undefined' && REWARD_NEW_FIRST && typeof copiesOwned === 'function') f = a.filter(id=> !copiesOwned(id)); }catch(e){} return pick0(f.length ? f : a); };
  for(let i = ladder.indexOf(rar); i >= 0; i--){
    const own = at(deckPack, ladder[i]); if(own.length && rng() < SKIRMISH_OWN_SHARE) return pick(own);
    let rest = at(poolIds, ladder[i]).filter(id=> !own.includes(id)); if(!rest.length) rest = own.length ? own : at(poolIds, ladder[i]);
    if(rest.length) return pick(rest);
  }
  return null;
}
function rollSkirmishCardDrop(node, mapId, opts, chance){
  if(Math.random() >= (chance != null ? chance : SKIRMISH_DROP_CHANCE)) return null;
  const r = skirmishDropRoll(node, mapId); if(!r.id || !dropRankOk(node, mapId, r.id, opts)) return null;
  unlockCardForPlayer(r.id, 'cardDrop'); return r.id;
}
function skirmishOwnDropShare(rarity){
  const rd = RARITY_DEFS.find(r=> r.key === rarity), k = rd && rd.as ? rd.as : (rarity === 'starter' || !rd ? 'common' : rarity);
  const ladder = RARITY_DEFS.filter(r=> !r.as && !r.special && r.key !== 'starter').map(r=> r.key), i = Math.max(0, ladder.indexOf(k));
  return SKIRMISH_OWN_DROP_BY_RARITY[Math.min(i, SKIRMISH_OWN_DROP_BY_RARITY.length - 1)];
}
function rollCardDrop(node, mapId, opts, rng){
  if(!node) return null;
  rng = rng || Math.random;
  const repeat = !!(opts && opts.firstClear === false);
  const chance = nodeCardDropChance(mapId, node, {repeat}); if(!(chance > 0)) return null;
  const ids = repeat ? skirmishOwnDropIds(node, mapId) : [];
  if(ids.length){
    if(rng() < SKIRMISH_OWN_REPEAT_DROP){ const id = ids[Math.floor(rng() * ids.length)], d = getCardDefs()[id];
      if(d){ if(!dropRankOk(node, mapId, id, opts)) return null; unlockCardForPlayer(id, 'cardDrop'); return id; } }
    return rollSkirmishCardDrop(node, mapId, opts, fightCardDropChance(node.kind || 'skirmish'));
  }
  return rollSkirmishCardDrop(node, mapId, opts, chance);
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
function forgeRaidAnyReady(){ try{ return allRaidDefs().some(r=> raidCardIds(r).some(id=> raidRecipeReady(r, id))); }catch(e){ return false; } }
function socketGemFx(k){ const p = gemParts(k); if(p.length > 1) return p.map(socketGemFx).join(' · '); return ENCHANTS[k] ? TX('ui.h1-gem-fx-' + k) : ''; }
function socketGemChoices(){ const st = materiaStore(); return MATERIA_KINDS.concat(MATERIA_KINDS.map(m=> socketKind(m.id + '2')).filter(k=> k && (st[k.id]||0) > 0)); }
function enchantAnvilHTML(id, sel){
  const st = materiaStore(), base = getCardDefs()[id] || sel;
  if(!cardHasSocket(base)) return `<div class="anvil-stage" id="anvilStage"><div class="forge-glow" aria-hidden="true"></div><div class="forge-preview-wrap">${cardTileHTML(sel, {size:'full', extraClass:'forge-preview'})}</div></div>
    <h3 class="forge-name">${escapeHtml(sel.name)}</h3><p class="forge-note">${escapeHtml(TX('ui.h1-no-socket'))}</p>`;
  const copy = copyByUid(id, forgeUid(id)), uid = copy && copy.uid, cur = socketGemOfCopy(id, copy), cap = socketSlotsOf(base), gemsIn = gemParts(cur), full = gemsIn.length >= cap;
  let show = sel; try{ const d = copyDefAt(id, copyLevel(id, copy), cur); if(d) show = Object.assign({}, d, {id}); }catch(e){}
  const apply = socketCost(base, 'apply'), remove = socketCost(base, 'remove'), k = cur && socketKind(cur);
  return `
    <div class="anvil-stage" id="anvilStage">
      <div class="forge-glow" aria-hidden="true"></div>
      <div class="forge-preview-wrap">${cardTileHTML(show, {size:'full', extraClass:'forge-preview'})}</div>
    </div>
    <h3 class="forge-name">${escapeHtml(sel.name)}</h3>
    ${forgeCopyPickerHTML(id)}
    <div class="h1-socket-state ${full ? 'is-full' : 'is-empty'}" data-h1-socket="${full ? 'full' : cur ? 'some' : 'empty'}">
      <span class="h1-socket-big ${cur ? 'mk-' + cur : ''}" aria-hidden="true">${k ? `<span>${k.icon}</span>` : ''}</span>
      <div class="h1-socket-txt">${cur ? `<b>${escapeHtml(TX('ui.h1-socket-filled', {gem: socketGemName(cur)}))}</b><small>${escapeHtml(socketGemFx(cur))}</small>` : `<b>${escapeHtml(TX('ui.h1-socket-empty'))}</b><small>${escapeHtml(TX('ui.h1-socket-pick'))}</small>`}</div>
    </div>
    ${cur ? `<button type="button" class="btn forge-act h1-remove" id="forgeSocketRemoveBtn" ${socketRemoveProblem(id, uid) ? 'aria-disabled="true"' : ''} title="${escapeAttr(TX(SOCKET_REMOVE_RETURNS ? 'ui.h1-remove-tip' : 'ui.h1-remove-tip-lost'))}">⛏️ ${escapeHtml(TX('ui.h1-remove'))}${btnCostHTML(remove)}</button>
      <p class="forge-note">${escapeHtml(cap > 1 ? TX('ui.c3-socket-n-note', {n: gemsIn.length, cap}) : TX('ui.h1-socket-full-note'))}</p>` : ''}
    <div class="ench-grid ${full ? 'is-locked' : ''}">${socketGemChoices().map(m=> `<button type="button" class="ench-opt ${gemsIn.includes(m.id)?'is-on':''}" data-enchant="${m.id}" ${socketApplyProblem(id, uid, m.id) ? 'aria-disabled="true"' : ''}><span class="eo-ico">${m.icon}</span><b>${escapeHtml(socketGemName(m.id))}</b><small>${escapeHtml(socketGemFx(m.id))}</small><span class="eo-have">${escapeHtml(_t('you have {n}', {n:st[m.id]||0}))}</span></button>`).join('')}</div>
    ${full ? '' : `<p class="forge-note h1-cost-line">${escapeHtml(TX('ui.h1-cost-apply'))}${btnCostHTML(apply)}</p>`}
    ${gemFuseHTML()}`;
}
function forgeEnchant(btn){
  if(forgeBusy || !forgeSelectedId) return;
  const id = forgeSelectedId, kind = btn.dataset.enchant, copy = copyByUid(id, forgeUid(id));
  const r = btn.getAttribute('aria-disabled')==='true' ? null : socketApply(id, copy && copy.uid, kind);
  if(!r){ denyShake(btn); return; }
  if(r.uid) forgeCopyPick = {id, uid: r.uid};
  try{ SoundKit.materiaForm(); materiaBurstVfx(socketKind(kind)); }catch(e){}
  renderForge();
  showToast(TX('toast.h1-socket-set', {name: getCardDefs()[id].name, gem: socketGemName(kind), fx: socketGemFx(kind)}), 'ok');
}
function forgeSocketRemove(btn){
  if(forgeBusy || !forgeSelectedId) return;
  const id = forgeSelectedId, copy = copyByUid(id, forgeUid(id));
  const r = btn.getAttribute('aria-disabled')==='true' ? null : socketRemove(id, copy && copy.uid);
  if(!r){ denyShake(btn); return; }
  if(r.uid) forgeCopyPick = {id, uid: r.uid};
  try{ SoundKit.materiaForm(); }catch(e){}
  renderForge();
  showToast(TX(r.returned ? 'toast.h1-socket-removed' : 'toast.h1-socket-removed-lost', {name: getCardDefs()[id].name, gem: socketGemName(r.kind)}), 'ok');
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
async function forgeReinforce(btn){
  if(forgeBusy) return;
  const id = btn && btn.dataset.rfId, ch = CHARACTER_DEFS[id], p = id && reinforcePreview(id);
  if(!ch || !p || !p.ok || !temperCastle(id)){ denyShake(btn); return; }
  forgeBusy = true; btn.disabled = true;
  const L = castleLevelOf(id), after = cardTileHTML(Object.assign({}, castleLeveled(ch, L), {icon: ch.icon || '🏰'}), {isCastle:true, inPlay:true, extraClass:'fg-rf-tile'});
  let centred = false;
  try{ centred = await forgeCentreStage(()=> reinforceStageAnimation(after, TX('ui.nf-copy-level', {n: L})), {el: document.getElementById('rfStage'), burst: {kind: 'levelUp', text: TX('ui.fg-rf-burst', {n: L})}, hold: 800}); }catch(e){}
  forgeBusy = false; renderForge(); try{ refreshDeckHeroBanner(); }catch(e){}
  if(!centred) metaFx('levelUp', '#rfStage .card-tile', {text: TX('ui.fg-rf-burst', {n: L})});
  showToast(TX('toast.fg-reinforced', {name: ch.name, n: L, hp: castleLeveled(ch, L).health}), 'ok');
}
function forgeRaidState(){
  const raids = allRaidDefs().filter(r=> r && r.id && raidCardIds(r).length); if(!raids.length) return null;
  const raid = raids.find(r=> r.id === forgeRaidPick.raid) || raids[0], defs = getCardDefs();
  const order = id=> RARITY_TIER_BANDS.indexOf((defs[id] || {}).rarity || 'common');
  const ids = raidCardIds(raid).sort((a, b)=> order(a) - order(b) || String(defs[a].name).localeCompare(String(defs[b].name)));
  const id = ids.includes(forgeRaidPick.id) ? forgeRaidPick.id : (ids.find(x=> raidCardRevealed(x, defs[x])) || ids[0]);
  return {raids, raid, ids, id};
}
function forgeRaidHTML(){
  const S = forgeRaidState(), defs = getCardDefs();
  if(!S) return `<div class="forge-raid"><p class="panel-sub">${escapeHtml(TX('ui.rc-forge-none'))}</p></div>`;
  const {raids, raid, ids, id} = S, d = defs[id], seen = raidCardRevealed(id, d), cost = raidRecipeOf(raid, id), ready = seen && raidRecipeReady(raid, id);
  const tb = RaidM.RAID_REWARD_TABLE || {}, p = ((raid.rewards || {}).shards != null ? Number(raid.rewards.shards) : (tb.participant || {}).shards) || 0, l = p * ((tb.leading || {}).shardMult || 1);
  const rar = (typeof rarityLabelOf === 'function' ? rarityLabelOf(d.rarity || 'common') : (d.rarity || 'common'));
  const back = `<span class="fr-back bw-back bk-unit" role="img" aria-label="${escapeAttr(TX('ui.rc-forge-unknown'))}"><b aria-hidden="true">?</b></span>`;
  const look = seen ? bestCopyClass(id, d) : '', foil = /is-holo|is-shiny/.test(look);
  const groups = seen ? forgeCopyGroups(id) : [], owned = (myCardCopies[id] || []).length;
  return `<div class="forge-raid fg-raid">
    ${raids.length > 1 ? `<div class="forge-chips fg-raid-raids" role="group" aria-label="${escapeAttr(TX('ui.fg-raid-pick-raid'))}">${raids.map(r=> `<button type="button" class="chip forge-chip ${r.id === raid.id ? 'on' : ''}" data-rc-raidpick="${escapeAttr(r.id)}" aria-pressed="${r.id === raid.id}">${escapeHtml(r.icon || '🐙')} ${escapeHtml(r.name || r.id)}</button>`).join('')}</div>` : ''}
    <div class="fr-head"><h3>${escapeHtml(raid.icon || '🐙')} ${escapeHtml(raid.name || raid.id)}</h3>
      <span class="forge-coin fr-shards" title="${escapeAttr(TX('ui.rc-forge-raid-sub', {name: raid.name || raid.id, p, l}))}">${escapeHtml(TX('ui.rc-shards-count', {icon: raidShardIcon(raid), n: raidShardsOf(raid.id), name: raidShardName(raid)}))}</span></div>
        <div class="fg-rstrip" role="group" aria-label="${escapeAttr(TX('ui.fg-raid-strip'))}">${ids.map(x=>{ const dx = defs[x], sx = raidCardRevealed(x, dx), rx = sx && raidRecipeReady(raid, x), on = x === id;
      return `<button type="button" class="fg-rs ${on ? 'on' : ''} ${sx ? '' : 'is-unseen'} ${rx ? 'is-ready' : ''}" data-rc-pick="${escapeAttr(x)}" aria-pressed="${on}" aria-label="${escapeAttr(sx ? dx.name : TX('ui.rc-forge-unknown'))}">${sx ? cardTileHTML(dx, {inPlay:true}) : back}${rx ? '<span class="forge-ready-badge" aria-hidden="true">🔨</span>' : ''}</button>`; }).join('')}</div>
    <div class="fg-raid-main">
      <div class="fg-rv" id="raidViewer" tabindex="0" role="img" aria-roledescription="${escapeAttr(TX('ui.fg-rv-hint'))}" aria-label="${escapeAttr(seen ? d.name : TX('ui.rc-forge-unknown'))}">
        <div class="fg-rv-spot" aria-hidden="true"></div>
        <div class="fg-rv-float"><div class="fg-rv-card ${foil ? 'is-foil' : ''}">
          <div class="fg-rv-face fg-rv-front">${seen ? cardTileHTML(d, {inPlay:true, extraClass: look}) : back}</div>
          <div class="fg-rv-face fg-rv-back" aria-hidden="true"><span class="bw-back bk-unit"></span></div>
          <span class="fg-rv-glare" aria-hidden="true"></span>
        </div></div>
        <div class="fg-rv-hint"><button type="button" class="btn small ghost" data-rv-turn>↻ ${escapeHtml(TX('ui.fg-rv-turn'))}</button></div>
      </div>
      <div class="fg-raid-side">
        <h3 class="fg-raid-name">${escapeHtml(seen ? d.name : TX('ui.rc-forge-unknown'))} <small class="fr-rar">${escapeHtml(String(rar))}</small></h3>
        ${seen ? '' : `<p class="forge-note fr-unseen-note">${escapeHtml(TX('ui.rc-forge-unseen'))}</p>`}
        <div class="fg-recipe" role="table" aria-label="${escapeAttr(TX('ui.fg-recipe'))}"><div class="fg-rc-head" role="row"><b role="columnheader">${escapeHtml(TX('ui.fg-recipe'))}</b></div>
          ${raidRecipeRows(raid, id).map(r=>{ const ok = r.have >= r.need; return `<div class="fg-rc-row ${ok ? 'is-ok' : 'is-short'}" role="row"><span class="ic" role="cell" aria-hidden="true">${r.html ? r.icon : escapeHtml(r.icon)}</span><span class="nm" role="cell">${escapeHtml(r.name)}</span><b class="need" role="cell">${r.need}</b><small class="have" role="cell">${escapeHtml(TX('ui.fg-recipe-have', {n: r.have}))}</small><i class="mk" role="cell" aria-hidden="true">${ok ? '✓' : '✗'}</i></div>`; }).join('')}</div>
        <button type="button" class="btn ${ready ? 'primary' : ''} forge-act fg-raid-craft" data-rc-craft="${escapeAttr(id)}" data-rc-raid="${escapeAttr(raid.id)}" ${ready ? '' : 'aria-disabled="true"'}>🔨 ${escapeHtml(TX('ui.rc-forge-craft'))}${forgeRaidCostHTML(raid, cost)}</button>
        <div class="fg-owned"><b>${escapeHtml(owned ? TX('ui.rc-forge-owned', {n: owned}) : TX('ui.fg-owned-none'))}</b>${groups.length ? `<div class="fg-owned-list">${groups.map(g=> `<span class="fg-chip">${escapeHtml(TX('ui.nf-copy-level', {n: g.level}))} · ${escapeHtml(g.label)}${g.uids.length > 1 ? ` ×${g.uids.length}` : ''}</span>`).join('')}</div>` : ''}</div>
      </div>
    </div>
  </div>`;
}
function raidCraftAnimation(v, raid){
  return new Promise(resolve=>{
    const card = v && v.querySelector('.fg-rv-card');
    if(!card || reducedMotion() || !card.animate){ resolve(); return; }
    v.classList.add('is-crafting');
    for(let k = 0; k < 8; k++){ const s = document.createElement('i'); s.className = 'fg-rv-shard'; s.textContent = raidShardIcon(raid); v.appendChild(s);
      const a = (k / 8) * Math.PI * 2, R = 170;
      s.animate([{transform:`translate(-50%, -50%) translate(${(Math.cos(a) * R).toFixed(0)}px, ${(Math.sin(a) * R).toFixed(0)}px) scale(1)`, opacity:0}, {opacity:1, offset:.25}, {transform:'translate(-50%, -50%) translate(0, 0) scale(.3)', opacity:0}], {duration: 700, delay: k * 60, easing:'cubic-bezier(.5,0,.7,1)', fill:'forwards'}).onfinish = ()=> s.remove(); }
    setTimeout(()=>{ card.animate([{filter:'brightness(1)'}, {filter:'brightness(2.2)'}, {filter:'brightness(1)'}], {duration: 600, easing:'ease-out'}); try{ SoundKit.clang && SoundKit.clang(); }catch(e){} }, 760);
    setTimeout(()=>{ v.classList.remove('is-crafting'); resolve(); }, 1400);
  });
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
function itemCount(id){ return (loadItems().counts[id]||0); }
function spendRenameTicket(){ if(renameTickets() < 1) return false; addRenameTickets(-1); return true; }
function shopTicketDetailHTML(){
  return `<b class="sd-name">${RENAME_TICKET.icon} ${escapeHtml(RENAME_TICKET.name)}</b><span class="sd-line">${escapeHtml(TX('ui.rename-ticket-shop-line'))}</span><span class="sd-line">${escapeHtml(TX('ui.rename-ticket-you-carry', {n: renameTickets(), cap: RENAME_TICKET_CAP}))}</span><span class="sd-price">${shelfPriceHTML({gold:RENAME_TICKET_PRICE, gems:0})}</span>${shopTicketFull() ? `<span class="sd-why">${escapeHtml(TX('ui.rename-ticket-full', {cap: RENAME_TICKET_CAP}))}</span>` : ''}`;
}
function raidTicketItemName(){ return TX('ui.raid-ticket-item-name'); }
function raidBonusTicketIcon(){ return '<span class="rk-tk-ico is-bonus">🎫<i aria-hidden="true">🐙</i></span>'; }
function raidBonusTickets(){ try{ return Math.max(0, Math.floor(Number(localStorage.getItem(RAID_BONUS_TICKET_KEY)) || 0)); }catch(e){ return 0; } }
function raidTicketsHeld(){ return raidTicketItems() + raidBonusTickets(); }
function adminSetRaidTickets(n){
  if(!adminAllowed()) return null;
  settleRaidPoints();
  const before = Number(myCurrencies.raidPoints) || 0, after = Math.max(0, Math.min(999, Math.round(Number(n) || 0)));
  myCurrencies.raidPoints = after;
  if(after >= RAID_POINTS_MAX || !myCurrencies.raidPointsUpdatedAt) myCurrencies.raidPointsUpdatedAt = new Date().toISOString();
  saveCurrencies();
  try{ logTxn({action:'adminRaidTickets', source:'Admin', before, after}); }catch(e){}
  return after;
}
function raidTicketUseBtnHTML(cls){
  const n = raidTicketsHeld(); if(!n) return '';
  return `<button type="button" class="btn small ${cls || ''}" data-raid-use-ticket>${raidBonusTickets() ? raidBonusTicketIcon() : raidTicketItemIcon()} ${escapeHtml(TX('ui.raid-ticket-use', {n}))}</button>`;
}
function shopRaidTicketStock(){ const day = itemDay(); if(!shopRaidTicketInStockDay(day)) return 0; return shopRaidTicketSoldDay() === day ? 0 : 1; }
function shopRaidTicketSoldOut(){ const day = itemDay(); return shopRaidTicketInStockDay(day) && shopRaidTicketSoldDay() === day; }
function shopRaidTicketDetailHTML(){
  return `<b class="sd-name">${raidTicketItemIcon()} ${escapeHtml(raidTicketItemName())}</b><span class="sd-line">${escapeHtml(TX('ui.raid-ticket-shop-line', {cap: RAID_POINTS_MAX}))}</span><span class="sd-line">${escapeHtml(TX('ui.rename-ticket-you-carry', {n: raidTicketItems(), cap: RAID_TICKET_ITEM_CAP}))}</span><span class="sd-line">${escapeHtml(TX('ui.rw3-rt-stock', {n: shopRaidTicketStock()}))}</span><span class="sd-price">${shelfPriceHTML(RAID_TICKET_ITEM_COST)  }</span>${shopRaidTicketStock() < 1 ? `<span class="sd-why">${escapeHtml(TX(shopRaidTicketSoldOut() ? 'ui.rw3-rt-sold-out-why' : 'ui.rw3-rt-not-today-why'))}</span>` : shopRaidTicketFull() ? `<span class="sd-why">${escapeHtml(TX('ui.rename-ticket-full', {cap: RAID_TICKET_ITEM_CAP}))}</span>` : ''}`;
}
function kitSpent(m){ return kitUsesUsed(m) >= kitUsesMax(m); }
function openPackPopover(btn){
  let pop = document.getElementById('packPop'); if(pop){ pop.remove(); return; }
  const m = matchState; if(!itemsUsableIn(m)) return;
  const c = loadItems().counts, nUsed = kitUsesUsed(m), max = kitUsesMax(m), used = nUsed >= max;
  pop = document.createElement('div'); pop.id = 'packPop'; pop.className = 'pack-pop' + (used ? ' is-used' : ''); pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Field kit');
  const seen = loadInvSeen(), vis = invVisible(Object.keys(ITEM_DEFS).map(id=> ({key:'kit:' + id, id, count:c[id]||0})), seen); if(vis.changed) saveInvSeen(seen);
  pop.innerHTML = `<b class="pack-pop-h">🎒 Field kit <small class="pack-pop-uses${nUsed ? ' has-used' : ''}">${escapeHtml(TX('ui.kit-head-sub', {n: nUsed, max}))}</small></b>${kitGrantsItemNode(m) ? `<p class="pack-pop-boss">${escapeHtml(TX('ui.kit-boss-bonus'))}</p>` : ''}${used ? `<p class="pack-pop-why">${escapeHtml(TX('ui.kit-spent', {max}))}</p>` : ''}${vis.list.map(it=>{ const id = it.id, d = ITEM_DEFS[id], why = used ? 'used' : itemBlockReason(id, matchState), hard = why === 'used' || why === 'none';
    return `<button type="button" class="pack-item ${it.isNew ? 'is-new' : ''} ${why ? 'is-blocked' : ''}" data-item="${id}" ${hard ? 'disabled' : why ? 'aria-disabled="true"' : ''}><span class="pack-ico">${d.icon}</span><span class="pack-txt"><b>${escapeHtml(d.name)}${it.isNew ? ' <span class="inv-new is-inline">New!</span>' : ''}</b><small>${escapeHtml(d.desc)}</small>${why && !hard ? `<small class="pack-why">${escapeHtml(why)}</small>` : ''}</span><span class="pack-n">×${c[id]||0}</span></button>`; }).join('')}`;
  document.body.appendChild(pop);
  const r = btn.getBoundingClientRect(); pop.style.left = Math.max(8, Math.min(innerWidth - pop.offsetWidth - 8, r.left + r.width/2 - pop.offsetWidth/2)) + 'px'; pop.style.top = Math.max(8, r.top - pop.offsetHeight - 8) + 'px';
  pop.addEventListener('click', e=>{ const b = e.target.closest('[data-item]'); if(!b) return;
    if(useItem(b.dataset.item)){ pop.remove(); return; }
    b.classList.remove('is-shake'); void b.offsetWidth; b.classList.add('is-shake'); setTimeout(()=> b.classList.remove('is-shake'), 420); });
  setTimeout(()=> document.addEventListener('pointerdown', function off(e){ if(!pop.contains(e.target) && e.target !== btn && !(btn.contains && btn.contains(e.target))){ pop.remove(); document.removeEventListener('pointerdown', off); } }), 0);
}
function c18SpCardName(n){ try{ const d = getCardDefs()[n.card]; return d ? d.name : n.card; }catch(e){ return n.card; } }
function applyWildpathPerks(engine, pl, stats){ applyPerkRanks(wildpathRanks(), engine, pl, stats); }
function wildpathRanks(){ try{ return JSON.parse(localStorage.getItem(WILDPATH_KEY) || '{}') || {}; }catch(e){ return {}; } }
function wildpathAvailable(){ return Math.max(0, wildpathPoints().total - wildpathSpent()); }
function wildpathPoints(){
  const pr = loadConquestProgress(), done = new Set(pr.completed || []), ranks = pr.ranks || {};
  let maps = 0, sRanks = 0;
  mainConquestMaps().filter((m, i)=> !m.reserved && i >= WILDPATH_FROM_MAP).forEach(m=>{
    const key = mapRewardNodeKey(m); if(!key) return; const id = conquestNodeId(m.id, key);
    if(done.has(id)) maps++;
    if(done.has(id) && rankAtLeast(ranks[id], 'S')) sRanks++;
  });
  return {maps, sRanks, fromMaps: maps * WILDPATH_PER_MAP, fromS: sRanks * WILDPATH_PER_BOSS_S, total: maps * WILDPATH_PER_MAP + sRanks * WILDPATH_PER_BOSS_S};
}
function tavernRecruitPool(){
  const defs = getCardDefs(), seen = seenCardIds();
  return Object.keys(defs).filter(id=>{ const d = defs[id]; const have = (myCardCopies[id]||[]).length; if(!d || !(seen.has(id) || have)) return false;
    if(have && have >= maxCopiesForRarity(d.rarity)) return false;
    if(d.token || d.hero || d.test || d.basic || d.cardType === 'materia' || d.cardType === 'item' || isHofVariant(d) || d.derivedFrom) return false;
    try{ if(isUnattainable(d)) return false; }catch(e){}
    return TAVERN_RECRUIT_RARITIES.includes(d.rarity || 'common'); });
}
function tavernMarkTaken(id){ const st = tavernWeek(); st.taken = (st.taken||[]).concat([id]); try{ localStorage.setItem(TAVERN_WEEK_KEY, JSON.stringify(st)); }catch(e){} }
function renderSettingsLinks(){
  const el = document.getElementById('settingsLinks'); if(!el) return;
  el.innerHTML = `<button type="button" class="btn ghost small" id="settingsWorkshopBtn">✏️ Workshop</button>${adminEntryVisible() ? `<button type="button" class="btn ghost small" id="settingsAdminBtn">🛠️ Admin</button>` : ''}`;
  const w = document.getElementById('settingsWorkshopBtn'); if(w) w.onclick = ()=>{ closeAnyOpenSettingsPanel(); openWorkshopPage(); };
  const a = document.getElementById('settingsAdminBtn'); if(a) a.onclick = ()=>{ closeAnyOpenSettingsPanel(); switchTab('admin'); };
}
function deckDraftActive(){ return deckDraftOn; }
function refreshDeckSaveBar(){
  const bar = document.getElementById('deckSaveBar'); if(!bar) return;
  bar.classList.toggle('is-dirty', deckDirty);
  bar.querySelector('.dsb-state').textContent = deckDirty ? 'Unsaved changes' : 'All changes saved';
  bar.querySelectorAll('button').forEach(b=> b.disabled = !deckDirty);
}
function stompDataReady(){ try{ return typeof CARD_DEFS_BASELINE !== 'undefined' && Object.keys(CARD_DEFS_BASELINE).length > 0 && typeof HERO_PEOPLES !== 'undefined'; }catch(e){ return false; } }
function renderDeckSectionInner(){
  const root = document.getElementById('view-deck'); pageBackOverride = null;
  setTimeout(()=> addTentPoles(root), 0);
  if(!deckEditingId && !deckShowList && deckSubTab==='list' && myDecks.some(d=> d.id===activeDeckId)) deckEditingId = activeDeckId;
  if(deckEditingId){
    if(activeDeckId!==deckEditingId){ endDeckDraft(); switchActiveDeck(deckEditingId); }
    deckDraftOn = true;
    document.getElementById('deckSaveBar')?.remove();
    root.innerHTML = `<div class="play-subtabs-row deck-switch-row">
        <div class="deck-switcher" role="tablist" aria-label="Your decks">
          ${myDecks.map(d=> `<button type="button" class="deck-chip ${d.id===deckEditingId?'on':''}" data-switchdeck="${d.id}" role="tab" aria-selected="${d.id===deckEditingId}"${d.id===deckEditingId?' title="Click to rename"':''}>${d.id===mainDeckId?'<span class="dc-star" title="Main deck: the one you play with">★</span>':''}${escapeHtml(d.name)}${deckIsLegal(d)?'':'<span class="dc-warn" title="Not ready to play: needs exactly '+DECK_SIZE+' cards">!</span>'}</button>`).join('')}
          <button type="button" class="deck-chip deck-chip-new" id="deckNewChip" title="New deck" aria-label="New deck">➕</button>
        </div>
        <div class="play-subtabs-actions">
          ${deckEditingId===mainDeckId ? `<span class="deck-main-tag ne-main-tag" title="${escapeAttr(TX('ui.ui4-main-deck-sub'))}"><b>★ ${escapeHtml(TX('ui.ui4-main-deck'))}</b><small>${escapeHtml(TX('ui.ui4-main-deck-sub'))}</small></span>`   : '<button type="button" class="btn small" id="deckMakeMainBtn" title="Play with this deck">★ Make main deck</button>'}
          <button type="button" class="btn small ghost" id="deckListBtn" title="${escapeAttr(TX('ui.deck2-my-decks'))}" aria-label="${escapeAttr(TX('ui.deck2-my-decks'))}">☰</button>
          ${(()=>{ const only = myDecks.length <= 1, tip = TX(only ? 'ui.ui51-deck-delete-only' : 'ui.ui51-deck-delete-tip'); return `<button type="button" class="btn small ghost dm-delete" id="deckDeleteBtn" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}"${only ? ' aria-disabled="true"' : ''}>🗑</button>`; })()  }
        </div>
      </div>
      <div id="deckBuilderBody"></div>`;
    root.querySelectorAll('[data-switchdeck]').forEach(b=> b.addEventListener('click', ()=>{ if(b.dataset.switchdeck === deckEditingId){ startDeckRename(b, b.dataset.switchdeck); return; } deckLeaveGuard(()=>{ endDeckDraft(); deckEditingId = b.dataset.switchdeck; renderDeckSection(); }); }));
    document.getElementById('deckNewChip').addEventListener('click', e=>{ if(deckSlotDenied(e.currentTarget)) return;   deckLeaveGuard(()=>{ endDeckDraft(); const d = createNewDeck(); deckEditingId = d.id; renderDeckSection(); }); });
    const mm = document.getElementById('deckMakeMainBtn');
    if(mm) mm.addEventListener('click', ()=>{ if(deckDirty) commitDeckDraft(); setMainDeck(deckEditingId); SoundKit.codeImport && SoundKit.codeImport(); renderDeckSection(); });
    armDeckDelete(document.getElementById('deckDeleteBtn'), deckEditingId, ()=>{ deckEditingId = null; deckShowList = true; renderDeckSection(); }, ()=>{ discardDeckDraft(); endDeckDraft(); });
    pageBackOverride = ()=> deckLeaveGuard(()=>{ endDeckDraft(); deckEditingId = null; deckShowList = true; deckHeroView = false; renderDeckSection(); });
    document.getElementById('deckListBtn').addEventListener('click', pageBackOverride);
    renderPlayerSubTab(document.getElementById('deckBuilderBody'));
    { const sv = document.getElementById('deckSaveBtn'), dc = document.getElementById('deckDiscardBtn');
      if(sv) sv.addEventListener('click', ()=>{ commitDeckDraft(); showToast(TX('toast.deck-saved'), 'ok'); renderDeckSection(); });
      if(dc) dc.addEventListener('click', ()=>{ discardDeckDraft(); renderDeckSection(); }); }
    return;
  }
  endDeckDraft();
  root.innerHTML = '<div id="deckSubBody"></div>';
  const body = document.getElementById('deckSubBody');
  if(deckSubTab==='sim' && !adminEntryVisible()) deckSubTab = 'list';
  if(deckSubTab==='sim'){ body.innerHTML = '<div id="view-sim"></div>'; renderSim(); return; }
  renderDeckListTab(body);
}
function bwChoice({title, body, choices}){
  return new Promise(resolve=>{
    const ov = document.createElement('div'); ov.className = 'modal-overlay bw-text-dialog';
    ov.innerHTML = `<div class="modal" role="alertdialog" aria-modal="true" aria-label="${escapeAttr(title)}">
      <div class="modal-head-row"><h2>${escapeHtml(title)}</h2></div>
      <p class="panel-sub">${escapeHtml(body||'')}</p>
      <div class="modal-actions">${choices.map(c=> `<button type="button" class="btn ${c.primary?'primary':c.ghost?'ghost':''}" data-k="${escapeAttr(c.key)}">${escapeHtml(c.label)}</button>`).join('')}</div></div>`;
    document.body.appendChild(ov);
    const done = k=>{ ov.remove(); resolve(k); };
    ov.querySelectorAll('[data-k]').forEach(b=> b.onclick = ()=> done(b.dataset.k));
    ov.onkeydown = e=>{ if(e.key==='Escape'){ e.stopPropagation(); done('stay'); } };
    setTimeout(()=> (ov.querySelector('.btn.primary') || ov.querySelector('button')).focus(), 30);
  });
}
function bwSheet({title, body, actions, onClose, onOpen}){
  bwSheetClose();
  const ov = document.createElement('div'); ov.className = 'modal-overlay bw-sheet-ov';
  ov.innerHTML = `<section class="bw-sheet" role="dialog" aria-modal="true" aria-label="${escapeAttr(title || '')}"><div class="bws-grab" aria-hidden="true"></div>
    <header class="bws-head"><h2>${escapeHtml(title || '')}</h2><button type="button" class="modal-close-btn" data-x aria-label="${escapeAttr(_t('Close'))}">✕</button></header>
    <div class="bws-body"></div>${actions && actions.length ? `<div class="bws-actions">${actions.map((a, i)=> `<button type="button" class="btn ${a.primary ? 'primary' : a.ghost ? 'ghost' : ''}" data-a="${i}">${escapeHtml(a.label)}</button>`).join('')}</div>` : ''}</section>`;
  const bd = ov.querySelector('.bws-body'); if(body && body.nodeType) bd.appendChild(body); else bd.innerHTML = body || '';
  document.body.appendChild(ov);
  const undo = bwInertOthers(ov), opener = document.activeElement; let closed = false;
  const close = ()=>{ if(closed) return; closed = true; bwSheetCur = null; undo(); ov.remove(); try{ if(opener && opener.isConnected && opener !== document.body) opener.focus(); }catch(e){} try{ if(onClose) onClose(); }catch(e){} };
  bwSheetCur = close;
  ov.addEventListener('click', e=>{ if(e.target === ov || e.target.closest('[data-x]')){ close(); return; } const b = e.target.closest('[data-a]'); if(!b) return; const a = actions[+b.dataset.a]; if(a.onClick) a.onClick(); if(!a.keepOpen) close(); });
  ov.addEventListener('keydown', e=>{ if(e.key === 'Escape'){ e.stopPropagation(); close(); return; }
    if(e.key === 'Tab'){ const f = [...ov.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter(x=> !x.disabled && x.getClientRects().length); if(!f.length) return;
      if(e.shiftKey && document.activeElement === f[0]){ e.preventDefault(); f[f.length - 1].focus(); } else if(!e.shiftKey && document.activeElement === f[f.length - 1]){ e.preventDefault(); f[0].focus(); } } });
  if(onOpen) onOpen(ov);
  setTimeout(()=>{ if(!closed) (ov.querySelector('.bws-body button, .bws-actions .primary, [data-x]')).focus(); }, 30);
  return {close, el: ov};
}
function bwTextDialog({title, body, value, placeholder, okLabel, readonly}){
  return new Promise(resolve=>{
    const ov = document.createElement('div'); ov.className = 'modal-overlay bw-text-dialog';
    ov.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${escapeAttr(title)}">
      <div class="modal-head-row"><h2>${escapeHtml(title)}</h2><button type="button" class="modal-close-btn" data-x aria-label="Close">✕</button></div>
      ${body ? `<p class="panel-sub">${escapeHtml(body)}</p>` : ''}
      <textarea rows="3" spellcheck="false" ${readonly ? 'readonly' : ''} placeholder="${escapeAttr(placeholder||'')}">${escapeHtml(value||'')}</textarea>
      <p class="btd-msg" aria-live="polite"></p>
      <div class="modal-actions"><button type="button" class="btn ghost" data-x>${readonly ? 'Close' : 'Cancel'}</button>
        <button type="button" class="btn primary" data-ok>${escapeHtml(okLabel || (readonly ? '📋 Copy' : 'OK'))}</button></div></div>`;
    document.body.appendChild(ov);
    const ta = ov.querySelector('textarea'), msg = ov.querySelector('.btd-msg');
    const done = v=>{ ov.remove(); resolve(v); };
    ov.querySelectorAll('[data-x]').forEach(b=> b.onclick = ()=> done(null));
    ov.onclick = e=>{ if(e.target === ov) done(null); };
    ov.onkeydown = e=>{ if(e.key==='Escape'){ e.stopPropagation(); done(null); } else if(e.key==='Enter' && !e.shiftKey && !readonly){ e.preventDefault(); ov.querySelector('[data-ok]').click(); } };
    ov.querySelector('[data-ok]').onclick = ()=>{
      if(readonly){ ta.select(); let ok = false; try{ ok = document.execCommand('copy'); }catch(e){} msg.textContent = ok ? '📋 Copied!' : 'Selected: press Ctrl/⌘ + C to copy.'; if(ok) setTimeout(()=> done(ta.value), 600); return; }
      done(ta.value);
    };
    setTimeout(()=>{ ta.focus(); if(readonly) ta.select(); }, 30);
  });
}
function mysteryPacksLeft(){ try{ if(!wanderingMerchantToday() || !wandererState().found) return 0; if(FEATURE_SPOTS.some(sp=> sp.key==='wanderer') && !featureUnlocked('wanderer')) return 0; return Math.max(0, MYSTERY_PER_VISIT - (wandererState().mystery||0)); }catch(e){ return 0; } }
function noteMysteryBought(n){ const ws = wandererState(); ws.mystery = (ws.mystery||0) + n; saveWandererState(ws); }
function adminCurrencyTapNext(n){ n = Math.max(0, Math.floor(Number(n) || 0)); return Math.min(ADMIN_RESOURCE_MAX, n < ADMIN_CUR_TAP_STEP ? n + ADMIN_CUR_TAP_STEP : n * 2); }
function shopKitSold(day){ try{ return localStorage.getItem(SHOP_KIT_KEY) === String(day); }catch(e){ return false; } }
function shelfStatus(p){
  if(packOnSale(p)) return null;
  if(p.id === MYSTERY_PACK_ID && !p.anytime) return {tape:'🧭 Wandering trader', why: (wanderingMerchantToday() && wandererState().found && (wandererState().mystery||0) >= MYSTERY_PER_VISIT) ? `Sold out: ${MYSTERY_PER_VISIT} a visit. The trader comes back another day.` : `Only the wandering trader sells these, ${MYSTERY_PER_VISIT} a visit. Find their barrow on the map.`};
  const sp = packMerchantLocked(p) ? packMerchant(p) : null;
  if(sp) return {tape:`${sp.icon} ${sp.name}`, why:`Arrives with the ${sp.name}, further along the Conquest map.`};
  return {tape:'Coming soon', why:'Not on sale yet.'};
}
function shelfPriceHTML(c){ return [c.gold ? `${mapleLeafIconHTML()}${c.gold}` : '', c.gems ? `🍂${c.gems}` : ''].filter(Boolean).join(' '); }
function nav4DeckGo(sub){ deckSubTab = sub; if(currentTab === 'deck'){ renderDeckSection(); refreshPageBar('deck'); } else switchTab('deck'); }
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
function renderShop(){
  try{ (window.requestIdleCallback || setTimeout)(()=>{ ensureGroup('pack').catch(()=>{}); }); }catch(e){}
  const root = document.getElementById('view-shop'); if(currentTab === 'shop') try{ refreshPageBar('shop'); }catch(e){}
  try{ ensureMarketStreet(); }catch(e){}
  const signedInShop = isSignedIn();
  const prem = shopMode === 'premium';
  const merchants = merchantsUnlocked();
  root.innerHTML = `${cartDoodadsHTML()}<div class="panel"><h2 class="sr-only">${merchants.length >= 2 ? '🏮' : '🛒'} ${shopsTitle()}</h2>${nav1ShopTabsHTML()  }
      <details class="uxd-info"><summary aria-label="${escapeAttr(TX('ui.uxd-more'))}"><span>${escapeHtml(TX('ui.uxd-shop-short'))}</span><i aria-hidden="true">ⓘ</i></summary><p class="panel-sub">${merchants.length >= 2 ? `${merchants.map(sp=> sp.icon + ' ' + escapeHtml(sp.name)).join(' and ')} share a counter. ` : ''}${escapeHtml(TX('ui.rw5-shop-sub'))}</p></details><!-- 2026-12-07 (UXD): one short line, the long explainer behind an info toggle --> <!-- 2026-10-23 (package RW5): each pack its own pool; was "Packs of cards from Pack 1 (N cards)" -->
      ${signedInShop ? '' : `<div class="shop-guest-cta"><span>🔒 ${Number(myCurrencies && myCurrencies.gold) > 0 ? escapeHtml(TX('ui.econ4-guest-leaves', {n: Math.floor(Number(myCurrencies.gold)).toLocaleString()})) : "Sign in to open packs — it's free."}</span><button type="button" class="btn" id="shopSignInBtn">Sign in</button></div>`}
      <div class="forge-currency-row" id="shopCurrencyRow">${shopCurrencyRowInnerHTML()}</div>${typeof ui29ShopBarHTML === 'function' ? ui29ShopBarHTML() : ''  }
    </div>
    <div class="shop-pack-grid" id="shopPackGrid"></div>
    ${prem ? '' : wanderingMerchantShopHTML()  }
    <div class="panel shop-reveal-panel" id="shopRevealPanel" hidden>
      <div class="forge-preview-wrap" id="shopRevealMount"></div>
      <p id="shopRevealText"></p>
    </div>
    <!-- Flea Market: originally shipped 2026-09-25 as a deliberately disabled "Coming Soon"
         stub button (per that day's request). Reverted 2026-09-29 — the live game should never
         tell a player a feature isn't live yet, so a real-but-inert stub is no longer the right
         call. Trading still isn't implemented, so the panel is hidden entirely until it is,
         rather than shown as a greyed-out promise. See receiveLockedCard()'s own comment for the
         "arrives locked" data model this would eventually feed into. -->
    `;
  root.classList.toggle('is-premium-shop', prem);
  root.querySelectorAll('[data-nav1shop]').forEach(b=> b.onclick = ()=>{ if(shopMode === b.dataset.nav1shop) return; try{ SoundKit.woodKnock && SoundKit.woodKnock(); }catch(e){} placeSwap('shop', shopMode === 'premium' ? 'premium' : 'shop', ()=>{ shopMode = b.dataset.nav1shop; shopSelected = null; renderShop(); }, {repeat: true}); });
  if(prem){
    const g = document.getElementById('shopPackGrid'), has = shelfRows().length > 0;
    if(!has) g.innerHTML = `<div class="panel"><p class="panel-sub">${escapeHtml(TX('ui.shop1-premium-empty'))}</p></div>`; else renderShopShelves(g, isSignedIn());
    const sib2 = document.getElementById('shopSignInBtn'); if(sib2) sib2.onclick = ()=> requireSignIn('to open packs', ()=> renderShop());
    return;
  }
  const grid = document.getElementById('shopPackGrid');
  const signedIn = isSignedIn();
  const pool = packCardPool();
  if(!pool.length){ grid.innerHTML = `<div class="panel"><p class="panel-sub">New packs are coming soon.</p></div>`; wireWanderingMerchantShop(root); return; }
  renderShopShelves(grid, signedIn);
  try{ if(typeof ui29WireShop === 'function') ui29WireShop(root); }catch(e){}
  const sib = document.getElementById('shopSignInBtn'); if(sib) sib.onclick = ()=> requireSignIn('to open packs', ()=> renderShop());
  wireWanderingMerchantShop(root);
}
function nurseChipHTML(id){ const v = nurseMasteryOf(id); return `<span class="nurse-chip${v >= 13 ? ' is-high' : ''}" title="${escapeAttr(nurseMasteryTip(id))}" aria-label="${escapeAttr('Nursing mastery ' + v)}">${NURSE_ICON}<b>${v}</b></span>`; }
function eggChanceFor(node, mapId, firstClear){
  if(!node) return 0; const k = node.kind === 'raidWin' ? 'raidWin' : (EGG_FIRST_CHANCE[node.kind] != null ? node.kind : baseKind(node.kind || 'skirmish'));
  if(k === 'raidWin' || k === 'raidboss') return 0.01;
  if(firstClear) return EGG_FIRST_CHANCE[k] != null ? EGG_FIRST_CHANCE[k] : EGG_FIRST_CHANCE.skirmish;
  let energy = 1; try{ energy = nodeEnergyCost(mapId, node) || 1; }catch(e){}
  return Math.min(1, 0.001 * energy * (EGG_REPEAT_MULT[k] || 1));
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
function nestSlotLayout(n){
  n = n || nestState(); const open = nestSlotsOpen(n), slots = new Array(open).fill(null), rest = [], waiting = [];
  nestPlaced(n).forEach(e=>{ const s = e.slot; if(Number.isInteger(s) && s >= 0 && s < open && !slots[s]) slots[s] = e; else rest.push(e); });
  rest.forEach(e=>{ const i = slots.indexOf(null); if(i >= 0) slots[i] = e; else waiting.push(e); });
  return {slots, waiting, open};
}
function finishNurture(itemId){ const n = nestState(), e = n.eggs.find(x=> x.id === itemId); if(!e || e.kind !== 'nurture' || Date.now() < e.hatchAt) return null;
  n.eggs = n.eggs.filter(x=> x.id !== itemId); saveNestState(n);
  let done = false; if(copyModelOn()){ copyModelSync(e.cardId); const a = myCardCopies[e.cardId] || [], i = a.findIndex(c=> copyLevel(e.cardId, c) === 0); if(i >= 0){ a[i].level = 1; delete a[i].hatch; syncBestLevel(e.cardId); saveCardCopies(); done = true; try{ queueEggChoice(e.cardId, a[i].uid); }catch(err){}   } }
  if(!done) myCardLevels[e.cardId] = Math.max(1, myCardLevels[e.cardId]||0);
  saveCardLevels(); if(hatchlingIds().delete(e.cardId)) saveHatchlings(); return e.cardId; }
function nestLockedPing(b){
  if(!b) return; denyShake(b); try{ SoundKit.deny && SoundKit.deny(); }catch(e){}
  const old = b.querySelector('.ne-lock-label'); if(old) old.remove();
  const l = document.createElement('span'); l.className = 'ne-lock-label'; l.setAttribute('role', 'status'); l.textContent = TX('ui.ui21-nest-discovery'); b.appendChild(l);
  setTimeout(()=>{ try{ l.remove(); }catch(e){} }, 2200);
}
function openNestPicker(slot, tab){
  if(slot != null && typeof slot === 'object') slot = null;
  const defs = getCardDefs(), eggs = nestPackedEggs(), kids = nurtureCandidates();
  if(tab !== 'eggs' && tab !== 'young') tab = (!eggs.length && kids.length) || nestNurturePrefill ? 'young' : 'eggs';
  const ov = document.createElement('div'); ov.className = 'modal-overlay'; ov.setAttribute('role', 'dialog');
  ov.innerHTML = `<div class="modal nest-picker" aria-label="${escapeAttr(TX('ui.ne-pick-title'))}"><div class="modal-head-row"><h2>🪺 ${escapeHtml(TX('ui.ne-pick-title'))}</h2><button class="modal-close-btn" data-close aria-label="Close">✕</button></div>
    ${neWalletHTML(['kibble', 'dust', 'gold'])}
    <div class="facility-tabs ne-pick-tabs" role="tablist" aria-label="${escapeAttr(TX('ui.ne-pick-title'))}"><button type="button" role="tab" class="chip facility-tab ${tab === 'eggs' ? 'on' : ''}" data-np-tab="eggs" aria-selected="${tab === 'eggs'}">🥚 ${escapeHtml(TX('ui.ne-pick-tab-eggs'))} <small>${eggs.length}</small></button><button type="button" role="tab" class="chip facility-tab ${tab === 'young' ? 'on' : ''}" data-np-tab="young" aria-selected="${tab === 'young'}">🌱 ${escapeHtml(TX('ui.ne-pick-tab-young'))} <small>${kids.length}</small></button></div>
    <div class="ne-pick-pane" data-np-pane="eggs" ${tab === 'eggs' ? '' : 'hidden'}>${eggs.length ? `<div class="np-grid">${eggs.map(e=>{ const k = EGG_KINDS[e.kind] || EGG_KINDS.woodland, t = NEST_TYPES[k.type] || NEST_TYPES.woodland;
      return `<button type="button" class="np-item" data-np-egg="${escapeAttr(e.id)}"><span class="np-ico">${nestPicHTML(nestPicDef(e), k.icon)}</span><b>${escapeHtml(k.name)}</b><small>${t.icon} ${escapeHtml(t.name)} · hatches in ${k.hatchHours}h</small></button>`; }).join('')}</div>` : '<p class="panel-sub">No eggs in your pack. They turn up on the road.</p>'}</div>
    <div class="ne-pick-pane" data-np-pane="young" ${tab === 'young' ? '' : 'hidden'}><p class="panel-sub">${escapeHtml(TX('ui.ne-young-help', {h: NURTURE_HOURS}))}</p>
    ${kids.length ? `<div class="np-grid np-cards">${kids.map(id=>{ const ok = canAffordNurture(id); return `<button type="button" class="np-item np-card ${ok ? '' : 'is-short'} ${nestNurturePrefill === id ? 'is-pre' : ''}" data-np-card="${escapeAttr(id)}" aria-label="${escapeAttr(defs[id].name + (ok ? '' : ': not enough to train yet'))}">${cardTileHTML(defs[id], {inPlay:true, size:'full'  })}<b>${escapeHtml(defs[id].name)}</b></button>`; }).join('')}</div>
      <div class="np-confirm" hidden></div>` : `<p class="panel-sub">${escapeHtml(TX('ui.ne-young-none'))}</p>`}</div></div>`;
  document.body.appendChild(ov); nestNurturePrefill = null;
  ov.querySelectorAll('[data-np-tab]').forEach(b=> b.addEventListener('click', e=>{ e.stopPropagation(); const k = b.dataset.npTab;
    ov.querySelectorAll('[data-np-tab]').forEach(x=>{ const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); });
    ov.querySelectorAll('[data-np-pane]').forEach(p=> p.hidden = p.dataset.npPane !== k); try{ SoundKit.shelfPick && SoundKit.shelfPick(); }catch(_){} }));
  const close = ()=> ov.remove();
  const conf = ov.querySelector('.np-confirm');
  const train = id=>{ const r = startNurture(id, slot); if(r === 'locked' || r === 'taken' || r === 'full'){ nestNeedToast(nestRefusalText(r)); return false; } if(r === 'ok'){ try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(_){} close(); renderNest(); try{ fxHook('nestTrain', id); }catch(_){} showToast(TX('toast.is-in-training-back-in-h', {v1: defs[id].name, NURTURE_HOURS}), 'ok'); return true; } return false; };
  ov.addEventListener('click', e=>{ if(e.target === ov || e.target.closest('[data-close]')) return close();
    const eg = e.target.closest('[data-np-egg]'), cd = e.target.closest('[data-np-card]'), go = e.target.closest('[data-np-train]'), no = e.target.closest('[data-np-cancel]');
    if(eg){ const r = placeEggInNest(eg.dataset.npEgg, slot); if(r === true){ try{ SoundKit.shelfPick(); }catch(_){} close(); renderNest(); try{ fxHook('nestEggPlaced', eg.dataset.npEgg); }catch(_){} } else { denyShake(eg); if(r) nestNeedToast(nestRefusalText(r)); } }
    else if(go){ if(!train(go.dataset.npTrain)) denyShake(go); }
    else if(e.target.closest('[data-np-tab]')) return;
    else if(no){ conf.hidden = true; ov.querySelectorAll('.np-card.is-picked').forEach(x=> x.classList.remove('is-picked')); }
    else if(cd){ const id = cd.dataset.npCard;
      if(!canAffordNurture(id)){ denyShake(cd); nestNeedToast('Need ' + nurtureShortfall(id).join(' and ')); return; }
      { const at = nestSlotFor(nestState(), slot); if(!at.ok){ denyShake(cd); nestNeedToast(nestRefusalText(at.why)); return; } }
      ov.querySelectorAll('.np-card.is-picked').forEach(x=> x.classList.remove('is-picked')); cd.classList.add('is-picked');
      conf.innerHTML = `<span class="np-conf-name">🌱 ${escapeHtml(defs[id].name)} <small>to Level 1 in ${NURTURE_HOURS}h</small></span><button type="button" class="btn ghost small" data-np-cancel>Cancel</button><button type="button" class="btn primary" data-np-train="${escapeAttr(id)}">🌱 Train${btnCostHTML(nurtureCostFor(id))}</button>`;
      conf.hidden = false; try{ conf.querySelector('[data-np-train]').focus({preventScroll:true}); conf.scrollIntoView({block:'nearest'}); }catch(_){} } });
}
function hatchCrackSvg(){
  return `<svg class="he-cracks" viewBox="0 0 100 100" aria-hidden="true"><defs><filter id="heGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter></defs>${HATCH_CRACKS.map((ps, i)=> `<g class="he-crack-g c${i + 1}">${ps.map(d=> `<path class="he-light" d="${d}" pathLength="1" filter="url(#heGlow)"/><path class="he-split" d="${d}" pathLength="1"/>`).join('')}</g>`).join('')}</svg>`;
}
function renderPromotionPage(){
  const root = document.getElementById('view-promotion'); if(!root) return;
  root.innerHTML = `<div class="panel tu2-promo-page"><h2>⬆ ${escapeHtml(TX('ui.tu2-promo-title'))} <span class="tu2-soon-chip">${escapeHtml(TX('ui.tu2-coming-soon'))}</span></h2>
    <div class="tu2-promo-art" aria-hidden="true"><span>🃏</span><i>→</i><span>✨</span></div>
    <p>${escapeHtml(TX('ui.tu2-promo-p1'))}</p>
    <p class="panel-sub">${escapeHtml(TX('ui.tu2-promo-p2'))}</p></div>`;
}
function cssEsc(s){ return (window.CSS && CSS.escape) ? CSS.escape(String(s)) : String(s).replace(/["\\]/g, '\\$&'); }
function packPoolReady(pack){ return adminModeEnabled || packCardPool(null, pack.pool||1).length >= Math.min(pack.cards||PACK_DEFAULT_CARDS, 5); }
function pickFoilFinish(pack){
  const f = pack.foilFinishes || PACK_FOIL_FINISHES_DEFAULT;
  const keys = Object.keys(f).filter(k=> (+f[k]||0) > 0);
  if(!keys.length) return 'auto';
  let r = Math.random() * keys.reduce((t,k)=> t + (+f[k]), 0);
  for(const k of keys){ r -= +f[k]; if(r <= 0) return k; }
  return keys[keys.length-1];
}
function packRarityClass(r){ r = r || 'common'; return r === 'starter' ? 'common' : (ROAD_RARITY_ALIAS[r] || r); }
function packSetCost(pack, qty){
  const d = PACK_BUNDLE_DISCOUNT[qty] || 0, c = pack.cost || {};
  return {gold: Math.round((c.gold||0)*qty*(1-d)), gems: Math.round((c.gems||0)*qty*(1-d)), discount:d};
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
function bonusCopyChance(rarity){
  let i = BONUS_COPY_LADDER.indexOf(BONUS_COPY_ALIAS[rarity] || rarity || 'common'); if(i < 0) i = BONUS_COPY_LADDER.indexOf('legendary');
  return i <= 4 ? (5 - i) / 100 : 0.01 * Math.pow(0.5, i - 4);
}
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
function schedulePackReveals(){
  if(packRevealTimer) return;
  const tick = ()=>{ packRevealTimer = null; if(!packRevealQueue.length) return;
    if(!packRevealReady()){ packRevealTimer = setTimeout(tick, 300); return; }
    const first = packRevealQueue[0], same = [], rest = [];
    packRevealQueue.splice(0).forEach(b=> (b.pack.id === first.pack.id ? same : rest).push(b));
    packRevealQueue.push(...rest);
    packRevealInFlight = true;
    if(!pl1PackSession) pl1PackSession = []; pl1PackSession.push({pack: first.pack, opened: same.map(b=> b.o)});
    const prior = !rest.length && pl1PackSession.length > 1 ? pl1PackSession.slice(0, -1) : null;
    const open = ()=>{ { const ov = document.getElementById('packOpenOverlay'); if(ov && !ov.hidden){ setTimeout(open, 300); return; } } try{ SoundKit.tapeRip && SoundKit.tapeRip(); }catch(e){}
      try{ openPackAnimation(first.pack, same.map(b=> b.o), {bundle: same.length > 1 ? same.length : 0, oneByOne:true, moreAfter: rest.length, priorOpened: prior, earlier: pl1PackSession.slice(0, -1),
        takeRest: ()=>{ const g = []; packRevealQueue.splice(0).forEach(b=>{ const x = g.find(y=> y.pack.id === b.pack.id); if(x) x.opened.push(b.o); else g.push({pack: b.pack, opened: [b.o]}); }); return g; },
        onClose: ()=>{ packRevealInFlight = false; if(!packRevealQueue.length) pl1PackSession = null; schedulePackReveals(); if(!packRevealQueue.length) setTimeout(()=>{ try{ maybeOfferDeckSwap(); }catch(e){} }, 400); }}); }
      catch(e){ packRevealInFlight = false; console.error('[Bramblewood] pack reveal', e); schedulePackReveals(); } };
    floatRewardPackUp(open); };
  packRevealTimer = setTimeout(tick, 80);
}
function myFactionPackId(){ const f = (typeof loadFactionChoice === 'function') ? loadFactionChoice() : 'otters'; if(f === 'hummingbirds') return 'hummingbird'; if(f === 'both') return (Math.random() < 0.5 ? 'otter' : 'hummingbird'); return 'otter'; }
function factionPackForNode(node){
  if(node && node.packDrop && FACTION_PACKS[node.packDrop]) return node.packDrop;
  const kind = baseKind(node.kind||'skirmish');
  if(kind === 'boss' || kind === 'finalboss' || kind === 'raidboss') return myFactionPackId();
  let people = null; try{ people = node.people || peopleOfDeck(node.deck); }catch(e){}
  const sub = Object.values(FACTION_PACKS).find(fp=> fp.kind==='sub' && fp.people === people);
  return sub ? sub.id : myFactionPackId();
}
function copiesOwned(id){ return ((myCardCopies && myCardCopies[id]) || []).length; }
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
function baseTrackPool(){ return packCardPool(getCardDefs(), 'basic', true, true); }
function isPlainCard(d){ return !!d && !Object.keys(d.effects || {}).length; }
function faction2StepDone(step, r){ return step === 'T1' ? r.tut >= 1 : step === 'T2' ? r.tut >= 2 : step <= r.hi; }
function factionPoolCopiesOf(d){ return !d ? 0 : maxCopiesForRarity(d.rarity === 'starter' ? 'common' : d.rarity); }
function loadFactionPool(){
  let st; try{ st = JSON.parse(localStorage.getItem(FACTION_POOL_KEY) || 'null'); }catch(e){ st = null; }
  st = st && typeof st === 'object' ? st : {left:{}, collected:0, growth:[], seen:{}}; st.left = st.left || {}; st.growth = st.growth || []; st.seen = st.seen || {};
  const defs = getCardDefs();
  if(st.v !== 3){ Object.keys(st.left).forEach(id=>{ if(defs[id]) st.left[id] = Math.max(0, Math.min(st.left[id] | 0, factionPoolCopiesOf(defs[id]) - copiesOwned(id))); }); st.v = 3; }
  const mine = new Set(factionCardsOfMine());
  factionPoolCardIds().forEach(id=>{ if(st.seen[id] || !defs[id]) return; st.seen[id] = 1;
    let own = 0; try{ own = copiesOwned(id); }catch(e){} st.left[id] = Math.max(0, factionPoolCopiesOf(defs[id]) - own);
    if(mine.has(id)) st.growth.push(id); });
  if(typeof st.received !== 'number'){ try{ st.received = Object.keys(st.seen).reduce((t, id)=> t + copiesOwned(id), 0); }catch(e){ st.received = 0; } }
  return st;
}
function faction2Drawable(st, id, map, owed){ const d = getCardDefs()[id]; if(!d || !isFactionPoolDef(d) || faction2MapOf(id) > map || !factionRarityOpen(d.rarity, {map})) return 0; return Math.max(0, (st.left[id] | 0) - ((owed && owed[id]) | 0)); }
function faction2Draw(st, ids, rnd, map, owed, taken){
  if(map == null) map = trackMapReached(); if(!owed) owed = faction2Owed(st);
  const live = ids.filter(id=> faction2Drawable(st, id, map, owed) > 0); if(!live.length) return null;
  let pool = live; if(REWARD_NEW_FIRST){ const fresh = live.filter(id=> !copiesOwned(id) && !(st.given && st.given[id]) && !(taken || []).includes(id)); if(fresh.length) pool = fresh; }
  const id = factionTrackPick(pool, rnd || Math.random, {map}, x=> faction2Drawable(st, x, map, owed)); if(!id) return null;
  factionTakeOut(st, id); return id;
}
function saveJourneys(o){ try{ localStorage.setItem(JOURNEYS_KEY, JSON.stringify(o)); }catch(e){} }
function journeysAdminOnly(){ return JOURNEYS_HIDDEN && typeof adminModeEnabled !== 'undefined' && !!adminModeEnabled; }
function journeysHTML(){
  if(!journeysOpen()) return '';
  const st = loadJourneys();
  const rows = Object.keys(SUBFACTION_JOURNEYS).map(k=>{ const j = SUBFACTION_JOURNEYS[k], n = st[k]|0, next = j.steps[n];
    const where = next ? (()=>{ const f = findConquestNode(next[0], next[1]); return f ? conquestNodeLabel(next[0], next[1]) : next[0]; })() : '';
    const tail = next ? `<div class="jr-next"><b>Next:</b> ${escapeHtml(next[2])} <span class="jr-where">${escapeHtml(where)}</span></div>` : `<div class="jr-next">${j.ends ? `${(FACTION_PACKS[k]||{}).name ? 'The ' + escapeHtml(FACTION_PACKS[k].name.replace(/ Bundle$/, '')) + ' walk with you now.' : 'Finished.'}` : 'The trail goes on past the Sundered Peak.'}</div>`;
    return `<div class="jr-row ${next ? '' : 'is-done'}"><span class="jr-ico" aria-hidden="true">${j.icon}</span><div class="jr-body"><div class="jr-name">${escapeHtml(j.name)} <span class="jr-count">${n}/${j.steps.length}${j.ends ? '' : '+'}</span></div>${tail}</div></div>`; }).join('');
  return `<section class="qn-board qn-journeys ${journeysAdminOnly() ? 'is-admin-hidden' : ''}"><div class="qn-sign"><b>Journeys</b><span>${journeysAdminOnly() ? '🙈 hidden from players (Admin only)' : 'each step wins you two cards'}</span></div>${rows}</section>`;
}
function rollConquestPackDrops(node, isFirstClear){
  const out = {pack:null, food:0, newSub:false};
  if(!node || node.kind === 'tutorial') return out;
  const bigFight = ['elite','boss','raidboss','finalboss'].includes(baseKind(node.kind||'skirmish'));
  if(isFirstClear && cardRewardTokens(node).length) out.cards = grantRewardTokens(node);
  else if(bigFight && isFirstClear){ out.cards = []; const b = trackPick(baseTrackPool()); if(b && grantOne(b, 'progressTrack')) out.cards.push(b); }
  if(isFirstClear && factionMilestone(node)){ const m = mapOfNode(node); out.cards = (out.cards || []).concat(faction2TrackGrant(m ? mapNumberOf(m.id) : null)); }
  try{ const fx = factionTrackOnWin(node, isFirstClear); if(fx.length) out.cards = (out.cards || []).concat(fx); }catch(e){}
  return out;
}
function pl1HeldPackCount(){ try{ return (JSON.parse(localStorage.getItem(HELD_PACKS_KEY) || '[]') || []).length; }catch(e){ return 0; } }
function releaseHeldPacks(){
  let a = []; try{ a = JSON.parse(localStorage.getItem(HELD_PACKS_KEY) || '[]'); localStorage.removeItem(HELD_PACKS_KEY); }catch(e){}
  (a || []).forEach(ref=>{ try{ if(ref.kind === 'faction') grantFactionPack(ref.id === 'mine' ? myFactionPackId() : ref.id, 1); else if(ref.kind === 'end') grantEndPack(ref.id)  ; else if(ref.kind === 'res3level') res3GrantLevelReward(ref.id, ref.level)  ; else if(ref.kind === 'res4trail') res4TrailGrantPack(ref.id)  ; else grantFreePack(ref.id, 1); }catch(e){} });
  return (a || []).length;
}
function isBaseCardDef(d){ return !!(d && !d.token && !d.hero && cardBaseLevel(d) === 0); }
function packPressClose(){ const ov = document.getElementById('packOpenOverlay'); if(ov && !ov.querySelector('#poStrip')){ ov.hidden = true; ov.innerHTML = ''; document.documentElement.classList.remove('po2-open'); } }
function resetGuildSkills(){ guildSkills = {guildId: null, status: 'idle', levels: {}, seeds: 0, at: Date.now()}; }
function setGuildSkillPreview(levels){ try{ if(levels) localStorage.setItem(GUILD_SKILL_PREVIEW_KEY, JSON.stringify(levels)); else localStorage.removeItem(GUILD_SKILL_PREVIEW_KEY); }catch(e){} }
function guildSkillsPanelHTML(guild, members){
  if(!GuildM) return '';
  const mine = members.find(m=> m.profile_id === cloudUserId);
  const can = GuildM.canUpgrade(guild, mine, cloudUserId);
  const st = guildSkills.guildId === guild.id ? guildSkills : {status: 'loading', levels: {}, seeds: 0};
  const live = st.status === 'live', pv = guildSkillPreview();
  const note = st.status === 'missing' ? `<p class="gsk-note">${escapeHtml(TX('ui.gskill-preview-note'))}</p>`
    : st.status === 'error' ? netErrorHTML(TX('net.gskill-load-failed'), 'guildSkills', ()=>{ loadGuildSkills(guild.id).then(()=>{ if(currentTab === 'guild') renderGuild(); }); })
    : st.status === 'loading' ? `<div class="empty-hint">${escapeHtml(TX('ui.gskill-loading'))}</div>` : '';
  const rows = GuildM.SKILLS.filter(s=> !s.soon || GUILD_SKILLS_SHOW_SOON).map(s=>{
    const t = guildSkillText(s);
    if(s.soon) return `<li class="gsk is-soon" aria-disabled="true"><span class="gsk-ico" aria-hidden="true">${s.icon}</span><div class="gsk-body"><b>${escapeHtml(t.name)}</b><span>${escapeHtml(t.desc)}</span></div><span class="gsk-tag">🔒 ${escapeHtml(TX('ui.gskill-coming-soon'))}</span></li>`;
    const lv = live ? (st.levels[s.id] || 0) : 0, cost = GuildM.nextCost(s.id, lv);
    const now = lv ? TX('ui.gskill-rooted-walls-now', {pct: GuildM.effectAt(s.id, lv)}) : '';
    const act = !live ? '' : cost == null ? `<span class="gsk-tag">${escapeHtml(TX('ui.gskill-maxed'))}</span>`
      : can ? `<button type="button" class="btn small primary" data-gskill-up="${escapeAttr(s.id)}" data-gskill-from="${lv}"${st.seeds < cost ? ' aria-disabled="true"' : ''}>${escapeHtml(TX('ui.gskill-upgrade', {cost}))}</button>`
      : `<span class="gsk-tag">${escapeHtml(TX('ui.gskill-next-cost', {cost}))}</span>`;
    const pvl = pv ? (pv[s.id] || 0) : null;
    const admin = adminModeEnabled ? `<span class="gsk-admin" role="group" aria-label="${escapeAttr(TX('ui.gskill-admin-preview'))}"><button type="button" class="btn small" data-gskill-prev="${escapeAttr(s.id)}" data-d="-1" aria-label="−1">−</button><small>${escapeHtml(TX('ui.gskill-admin-level', {n: pvl == null ? '–' : pvl}))}</small><button type="button" class="btn small" data-gskill-prev="${escapeAttr(s.id)}" data-d="1" aria-label="+1">+</button></span>` : '';
    return `<li class="gsk"><span class="gsk-ico" aria-hidden="true">${s.icon}</span><div class="gsk-body"><b>${escapeHtml(t.name)} <small>${escapeHtml(TX('ui.gskill-level', {n: lv, max: s.maxLevel}))}</small></b><span>${escapeHtml(t.desc)}</span>${now ? `<span class="gsk-now">${escapeHtml(now)}</span>` : ''}</div><div class="gsk-act">${act}${admin}</div></li>`;
  }).join('');
  return `<div class="panel guild-skills">
      <h2>🌱 ${escapeHtml(TX('ui.gskill-title'))}${live ? ` <span class="panel-sub-inline gsk-seeds">${escapeHtml(TX('ui.gskill-seeds', {n: st.seeds.toLocaleString()}))}</span>` : ''}</h2>
      <p class="panel-sub">${escapeHtml(TX('ui.gskill-sub', {per: GuildM.SEEDS_PER_DAMAGE.toLocaleString(), cap: GuildM.SEED_WEEK_CAP}))}${live && !can ? ' ' + escapeHtml(TX('ui.gskill-owner-only')) : ''}</p>
      ${note}
      <ul class="gsk-list">${rows}</ul>
      ${adminModeEnabled ? `<p class="gsk-note gsk-admin-note">🛠️ ${escapeHtml(TX('ui.gskill-admin-preview'))}${pv ? ` <button type="button" class="btn small" id="gskPrevClear">${escapeHtml(TX('ui.gskill-admin-clear'))}</button>` : ''}</p>` : ''}
    </div>`;
}
function wireGuildSkills(root){
  if(!GuildM || !myGuild) return;
  root.querySelectorAll('[data-gskill-up]').forEach(b=> b.addEventListener('click', async ()=>{
    const id = b.getAttribute('data-gskill-up'), from = +b.getAttribute('data-gskill-from') || 0, cost = GuildM.nextCost(id, from);
    if(b.getAttribute('aria-disabled') === 'true'){ showToast(TX('net.gskill-no-seeds', {cost: cost || 0, n: guildSkills.seeds}), 'error'); denyShake(b); return; }
    if(b.disabled) return; b.disabled = true;
    const g = myGuild, res = await upgradeGuildSkill(g.id, id, from);
    if(res.error){ b.disabled = false; showToast(res.error, 'error'); if(res.stale || res.notOn){ await loadGuildSkills(g.id); if(currentTab === 'guild') renderGuild(); } return; }
    if(guildSkills.guildId === g.id){ guildSkills.levels = Object.assign({}, guildSkills.levels, {[id]: res.level}); guildSkills.seeds = res.seeds; guildSkills.at = Date.now(); }
    showToast(TX('toast.gskill-upgraded', {name: guildSkillText(GuildM.byId(id)).name, n: res.level}), 'ok');
    if(currentTab === 'guild') renderGuild();
  }));
  root.querySelectorAll('[data-gskill-prev]').forEach(b=> b.addEventListener('click', ()=>{
    if(!adminModeEnabled) return;
    const id = b.getAttribute('data-gskill-prev'), s = GuildM.byId(id); if(!s) return;
    const pv = Object.assign({}, guildSkillPreview() || {}); pv[id] = Math.max(0, Math.min(s.maxLevel, (pv[id] || 0) + (+b.getAttribute('data-d') || 0)));
    setGuildSkillPreview(pv); renderGuild();
  }));
  const clr = root.querySelector('#gskPrevClear'); if(clr) clr.addEventListener('click', ()=>{ setGuildSkillPreview(null); renderGuild(); });
}
function guildBrowseCreatePanelHTML(){
  return `<div class="panel">
      <h2>🛡️ Create a Guild</h2>
      <p class="panel-sub">You're not in a guild yet. Start your own, or join one below.</p>
      <form id="guildCreateForm" class="cloud-link-form">
        <input id="guildNameInput" placeholder="Guild name (3-24 characters)" minlength="3" maxlength="24" required>
        <input id="guildTagInput" placeholder="Tag (2-5 characters, e.g. OAK)" minlength="2" maxlength="5" required>
        <input id="guildIconInput" placeholder="Icon emoji (optional, default 🛡️)" maxlength="4">
        <button type="submit" class="btn primary">Create Guild</button>
        <div class="panel-sub" id="guildCreateMsg"></div>
      </form>
    </div>
    <div class="panel">
      <h2>🔍 Join a Guild</h2>
      <div id="guildBrowseList">${guildBrowseList===null ? '<div class="empty-hint">Loading guilds…</div>'
        : guildBrowseError ? netErrorHTML(TX('net.guild-list-failed'), 'guildList', ()=>{ guildBrowseList = null; guildBrowseError = false; renderGuild(); })
        : guildBrowseListHTML(guildBrowseList)}</div>
    </div>`;
}
function playerPreviewHTML(){
  const d = myDecks.find(x=> x.id===activeDeckId) || myDecks[0];
  return `<div class="player-preview-panel">
    <div class="pp-card">
      <div class="pp-banner ui16-pp" ${ui16LookAttrs(loadAvatar())  }>
        <div class="pp-avatar">${avatarHTML(loadAvatar(), 60)}</div>
        <div class="pp-who"><div class="pp-name ui16-name">${ui16NameHTML(loadAvatar(), myProfile ? myProfile.name : 'Guest')}</div><div class="pp-title">${escapeHtml(avatarTitleLabel(loadAvatar()))}</div></div>
        <span class="conquest-rank-badge pp-rank">${escapeHtml(rankLabel('collection'))}</span>
      </div>
      ${d ? deckShowcaseHTML(d) : '<p class="panel-sub">No deck yet.</p>'}
      ${tabOpen('deck') ? '<button type="button" class="btn small" id="ppEditDeckBtn">🃏 Edit this deck</button>' : ''}
    </div>
  </div>`;
}
function openRivalsView(){
  bwSheet({title: TX('ui.pf-others'), body: playerPreviewHTML(), onOpen: ov=>{ const b = ov.querySelector('#ppEditDeckBtn'); if(b) b.onclick = ()=>{ bwSheetClose(); deckOpenBuilderOnce = true; deckShowList = false; deckEditingId = null; switchTab('deck'); }; }});
}
function collectionScoreInfo(){
  const c = collectionStats();
  let brambles = 0, bramblesTotal = 0, achv = 0, achvTotal = 0, ready = 0;
  try{ Object.values(CHARACTER_DEFS).forEach(ch=>{ if(!ch) return; bramblesTotal++; if(castleUnlocked(ch)) brambles++; }); }catch(e){}
  try{ achvTotal = ACHIEVEMENT_DEFS.length; achv = ACHIEVEMENT_DEFS.filter(d=> myClaimedAchievements.has(d.id)).length;
    const ctx = achievementContext(); ready = ACHIEVEMENT_DEFS.filter(d=>{ const st = achievementStatus(d, ctx); return st.claimable && !st.claimed; }).length; }catch(e){}
  return {score: c.levelSum, max: c.levelMax, pct: c.levelMax ? Math.round(c.levelSum / c.levelMax * 100) : 0, owned: c.owned, total: c.total, brambles, bramblesTotal, achv, achvTotal, ready};
}
function profileCollectionCardHTML(){
  const c = collectionScoreInfo();
  return `<button type="button" class="panel pf-achv-card pf-score-card" id="pfScoreBtn" title="${escapeAttr(TX('ui.score-open-codex'))}">
    <span class="pf-achv-ico" aria-hidden="true">📚</span>
    <span class="pf-achv-body"><b>${escapeHtml(TX('ui.score-title'))}: ${c.score} / ${c.max}</b><small>${escapeHtml(TX('ui.score-cards', {n: c.owned, total: c.total}))} · ${escapeHtml(TX('ui.score-brambles', {n: c.brambles, total: c.bramblesTotal}))}</small>
      <span class="pf-tile-bar"><span style="width:${c.pct}%"></span></span></span>
    <span class="pf-go" aria-hidden="true">›</span>
  </button>`;
}
function res3LevelRewardsAt(L){
  L = L | 0; if(L < 1) return []; let row = null;
  RES3_LEVEL_TRACK.forEach(r=>{ if(L >= r.from) row = r; });
  if(!row) return []; const next = RES3_LEVEL_TRACK[RES3_LEVEL_TRACK.indexOf(row) + 1];
  if(next && L >= next.from) return [];
  return (row.give[(L - row.from) % row.give.length] || []).slice();
}
function res3GrantLevelReward(k, L, quiet){
  if(k === 'leaves'){ Object.entries(RES4_LEVEL_LEAVES).forEach(([c, v])=> grantCurrency(c, v)); if(!quiet) try{ showToast('⭐ ' + TX('ui.res4-lt-leaves-toast', {n: L, gold: RES4_LEVEL_LEAVES.gold, dust: RES4_LEVEL_LEAVES.dust}), 'ok'); }catch(e){} return; }
  if(!armouryOpen()){ holdPackForArmoury({kind:'res3level', id:k, level:L}); return; }
  if(k === 'faction'){ grantFactionPack(myFactionPackId(), 1); return; }
  const base = getShopPacks().find(p=> p.id === res4LevelPackId(k)); if(!base) return;
  const pack = Object.assign({}, base, {cards: k === 'card' ? 1 : 3, metal:0, kroon:0, endReward:true, name: TX('ui.res3-lt-pack-name', {n: L, name: k === 'card' ? TX('ui.res3-lt-card') : base.name})});
  const o = purchasePackOnce(pack, true, {newFirst: true, gated: true}); if(!o) return;
  saveCurrencies(); if(o.leveledId) saveCardLevels(); try{ bumpQuestCounter('packsOpened', 1); }catch(e){}
  if(k === 'card'){ if(!quiet || document.querySelector('.winloss-overlay')) ui23LevelCardShown(o.results || [], L); return (o.results || []).map(r=> r && r.id).filter(Boolean); }
  queuePackReveal(pack, o);
}
function ui23LevelCardShown(results, L){
  const defs = getCardDefs(), list = results.filter(r=> r && defs[r.id]); if(!list.length) return;
  const wl = document.querySelector('.winloss-overlay');
  if(!wl){ list.forEach(r=>{ try{ showToast('⭐ ' + TX('ui.ui23-level-card', {n: L, name: defs[r.id].name}), 'ok'); }catch(e){} }); return; }
  const tiles = list.map(r=> `<div class="rw-card is-unlock unlocked shown ui23-level-card" data-tip="${escapeAttr(TX('ui.ui23-level-card', {n: L, name: defs[r.id].name}))}">${cardTileHTML(defs[r.id], {inPlay:true, size:'full'})}${ui23CardTagsHTML(!!r.seenNew, !!r.isNew, 'rw-new')}</div>`).join('');
  const fan = wl.querySelector('.rw-unlocks .res3-fan');
  if(fan) fan.insertAdjacentHTML('beforeend', tiles);
  else { const first = wl.querySelector('.rw-sec'); const html = `<div class="rw-sec rw-unlocks"><div class="rw-head">${TX('results.cards-won')}</div><div class="res3-fan">${tiles}</div></div>`; if(first) first.insertAdjacentHTML('beforebegin', html); else list.forEach(r=>{ try{ showToast('⭐ ' + TX('ui.ui23-level-card', {n: L, name: defs[r.id].name}), 'ok'); }catch(e){} }); }
}
function res4TrailChallengeProgress(c, q){ q = q || loadQuestState(); return Math.min(c.goal, (q.weekly || {})[c.counter] || 0); }
function res4TrailGrantTier(t, st, month){
  const r = TRAIL_FREE[t - 1] || {}, cur = {};
  ['gold', 'dust', 'kibble', 'metal'].forEach(k=>{ if(r[k]){ grantCurrency(k, r[k]); cur[k] = (cur[k] || 0) + r[k]; } });
  if(r.kit){ const got = featureUnlockedSafe('fieldkit') ? grantKitItems(r.kit) : []; const miss = r.kit - got.length; if(miss > 0){ grantCurrency('gold', miss * TRAIL_KIT_FALLBACK_GOLD); cur.gold = (cur.gold || 0) + miss * TRAIL_KIT_FALLBACK_GOLD; } }
  if(r.capsule){ addEnergyCapsules(r.capsule); setTimeout(()=>{ try{ showToast(TX('toast.you-found-an-energy-capsule-tap', {ENERGY_CAPSULE_AMOUNT}), 'ok'); }catch(e){} }, 1200); }
  if(r.ticket) grantRaidTicketItems(r.ticket);
  if(r.pack) res4TrailGrantPack('tier');
  if(r.faction) res4TrailGrantPack('faction');
  if(r.chest) res4TrailGrantPack('chest');
  if(r.title && st){ const label = TX('ui.res4-title', {month: res4MonthName(month || st.month)}); st.titles = (st.titles || []).filter(x=> x !== label).concat([label]); res4TrailSave(st); }
  return cur;
}
function res4TrailPickHTML(st, reached){
  const t = res4TrailPick; if(!t) return `<p class="tr-pick-hint">${escapeHtml(TX('ui.res4-tr-pick-hint'))}</p>`;
  const parts = res4TrailRewardParts(TRAIL_FREE[t - 1] || {}), got = st.claimed.includes(t), ready = t <= reached && !got, need = t * TRAIL_TIER_COST - st.pts;
  return `<div class="tr-pick"><b>${escapeHtml(TX('ui.res4-tr-tier', {n: t}))}</b><span class="tr-pick-rw">${parts.map(p=> `<span><i aria-hidden="true">${p.icon}</i> ${escapeHtml(p.name)}</span>`).join('')}</span>
    ${got ? `<span class="tr-pick-state">✓ ${escapeHtml(TX('ui.res4-tr-got'))}</span>` : ready ? `<button type="button" class="btn primary small" data-tr-claim="${t}">🎁 ${escapeHtml(TX('ui.res4-tr-claim'))}</button>` : `<span class="tr-pick-state">🏷️ ${escapeHtml(TX('ui.res4-tr-need', {n: need}))}</span>`}
    <span class="tr-pick-prem">🔒 ${TRAIL_PREMIUM[t - 1] || ''} ${escapeHtml(TX('ui.res4-tr-premium'))}</span></div>`;
}
function profileAchievementsCardHTML(){
  const ctx = achievementContext();
  const claimed = ACHIEVEMENT_DEFS.filter(d=> myClaimedAchievements.has(d.id)).length;
  const ready = ACHIEVEMENT_DEFS.filter(d=> { const st = achievementStatus(d, ctx); return st.claimable && !st.claimed; }).length;
  return `<button type="button" class="panel pf-achv-card" id="pfAchvBtn">
    <span class="pf-achv-ico">🏆</span>
    <span class="pf-achv-body"><b>Achievements</b><small>${claimed}/${ACHIEVEMENT_DEFS.length} claimed${ready ? ` · <em>${ready} ready to claim</em>` : ''}</small>
      <span class="pf-tile-bar"><span style="width:${Math.round(claimed/ACHIEVEMENT_DEFS.length*100)}%"></span></span></span>
    <span class="pf-go" aria-hidden="true">›</span>
  </button>`;
}
function openCharacterEditor(){
  let ov = document.getElementById('pfCharOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'pfCharOverlay'; ov.className = 'modal-overlay'; document.body.appendChild(ov); }
  ov.innerHTML = `<div class="modal pf-char-modal" role="dialog" aria-label="Your character"><button type="button" class="modal-close-btn" id="pfCharClose" aria-label="Close">✕</button>${avatarCustomizerHTML()}</div>`;
  ov.hidden = false;
  wireAvatarCustomizer();
  const close = ()=>{ ov.hidden = true; ov.innerHTML = ''; document.removeEventListener('keydown', onKey, true); if(currentTab==='profile') renderProfile(); };
  const onKey = e=>{ if(e.key==='Escape'){ e.stopImmediatePropagation(); close(); } };
  document.addEventListener('keydown', onKey, true);
  ov.querySelector('#pfCharClose').onclick = close;
  ov.onclick = e=>{ if(e.target===ov) close(); };
}
function adminProfileToolsHTML(){
  if(!adminModeEnabled) return '';
  const top = Math.max(0, mainConquestMaps().length - 1);
  return `<div class="panel pf-admin"><h3>🚨 Admin: resets</h3><p class="panel-sub">Your card and map edits, NPC speeches and settings are kept.</p>
    <div class="pf-admin-row"><button type="button" class="btn small danger" id="pfResetAll">Reset all</button><span>Start this device over as a new player.</span></div>
    <div class="pf-admin-row"><button type="button" class="btn small" id="pfResetCodex">Reset Codex</button><span>Forget every card seen (owned cards stay).</span></div>
    <div class="pf-admin-row"><button type="button" class="btn small danger" id="pfResetForge">${escapeHtml(TX('ui.fg-reset-forge'))}</button><span>${escapeHtml(TX('ui.fg-reset-forge-help'))}</span></div>
    <div class="pf-admin-row"><button type="button" class="btn small" id="pfResetMap">Reset to Map</button><input type="number" id="pfResetMapN" min="0" max="${top}" value="${Math.min(top, playerMapReach())}" aria-label="Map number"><span>Maps before it cleared, their features open.</span></div>
    <div class="pf-admin-row"><button type="button" class="btn small danger" id="pfFullReset">🧨 ${escapeHtml(TX('ui.ui17-fr-btn'))}</button><span>${escapeHtml(TX('ui.ui17-fr-help'))}</span></div>
    <p class="pf-admin-confirm" id="pfAdminConfirm" hidden></p></div>`;
}
function ui17LocalReset(store, session, opts){
  opts = opts || {};
  const keys = []; for(let i = 0; i < store.length; i++) keys.push(store.key(i));
  const gone = ui17ResetKeys(keys); gone.forEach(k=> store.removeItem(k));
  try{ session && session.clear(); }catch(e){}
  store.setItem(PROGRESS_SHRINK_OK_KEY, '1');
  if(opts.adminMode) store.setItem(ADMIN_MODE_KEY, '1');
  store.setItem(UI17_INF_ENERGY_KEY, '1');
  if(opts.note) store.setItem(UI17_RESET_NOTE_KEY, opts.note);
  return gone;
}
async function ui17FullReset(){
  if(!adminAllowed()) return false;
  const adminMode = adminModeEnabled;
  let failed = [];
  if(typeof sbClient !== 'undefined' && sbClient && cloudUserId && isSignedIn()) failed = await ui17CloudReset(sbClient, cloudUserId);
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
function wireTutorialReset(root){
  root.querySelectorAll('[data-tutreset]').forEach(btn=>{ const label = btn.textContent; btn.addEventListener('click', ()=>{
    if(!btn.dataset.armed){ btn.dataset.armed = '1'; btn.textContent = TX('ui.mp-reset-confirm'); setTimeout(()=>{ if(btn.isConnected){ delete btn.dataset.armed; btn.textContent = label; } }, 4000); return; }
    delete btn.dataset.armed; btn.textContent = label; resetTutorials(btn.dataset.tutreset === 'all'); showToast(TX('ui.ui52-reset-done'), 'ok'); }); });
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
function wireFriends(){
  const root = document.getElementById('view-friends'); if(!root) return;
  const copy = document.getElementById('frCopyCode');
  if(copy) copy.onclick = ()=>{ bwCopy(Social.myCode || '', TX('toast.friend-code-copied')); };
  const form = document.getElementById('frSearchForm');
  if(form) form.onsubmit = async e=>{
    e.preventDefault();
    Social.searchTerm = document.getElementById('frSearchInput').value.trim(); if(!Social.searchTerm) return;
    Social.searching = true; document.getElementById('frSearchResults').innerHTML = searchResultsHTML();
    try{ Social.searchResults = await Registry.users.search(Social.searchTerm); }
    catch(err){ Social.searchResults = []; showToast(socialErrText(err), 'error'); }
    Social.searching = false; document.getElementById('frSearchResults').innerHTML = searchResultsHTML();
  };
  const cancelInv = document.getElementById('frCancelInvite');
  if(cancelInv) cancelInv.onclick = cancelMyInvite;
  root.onclick = async e=>{
    const t = e.target.closest('button'); if(!t) return;
    const run = async (fn, ok)=>{ t.disabled = true; try{ await fn(); if(ok) showToast(ok, 'ok'); await socialRefresh(); }catch(err){ showToast(socialErrText(err), 'error'); } finally{ t.disabled = false; } };
    if(t.dataset.frAdd) return run(async ()=>{ const { data, error } = await sbClient.rpc('send_friend_request', {p_target: t.dataset.frAdd}); if(error) throw error; showToast(data==='accepted' ? TX('toast.you-re-now-friends') : (data==='already_friends' ? TX('toast.already-friends') : TX('toast.friend-request-sent')), 'ok'); });
    if(t.dataset.frAccept) return run(async ()=>{ const { error } = await sbClient.rpc('respond_friend_request', {p_id: t.dataset.frAccept, p_accept: true}); if(error) throw error; }, '👥 Friend added!');
    if(t.dataset.frDecline) return run(async ()=>{ const { error } = await sbClient.rpc('respond_friend_request', {p_id: t.dataset.frDecline, p_accept: false}); if(error) throw error; });
    if(t.dataset.frRemove) return run(()=> socialRemove(t.dataset.frRemove));
    if(t.dataset.frInvite) return openInviteModal(t.dataset.frInvite);
    if(t.dataset.frMenu){
      const id = t.dataset.frMenu; const p = Registry.users._cache.get(id) || {};
      const nm = p.display_name || 'Player';
      const choice = await bwChoice({title: nm, body: '', choices: [{key:'remove', label: TX('ui.mp-remove'), primary:true}, {key:'block', label: TX('ui.modesweep1-block')}, {key:'stay', label: TX('ui.guild-rename-cancel'), ghost:true}]});
      if(choice === 'remove' && await bwAsk(TX('dialog.remove-from-your-friends', {v1: nm}))) return run(()=> socialRemove(id), 'Removed.');
      if(choice === 'block' && await bwAsk(TX('dialog.block-they-won-t-be-able', {v1: nm}))) return run(async ()=>{ const { error } = await sbClient.rpc('block_player', {p_target: id}); if(error) throw error; }, 'Blocked.');
    }
  };
}
function openInviteModal(friendId){
  const p = Registry.users._cache.get(friendId) || {display_name:'your friend'};
  const overlay = document.getElementById('authGateOverlay'); if(!overlay) return;
  const modes = liveBattleModes();
  if(!inviteSettings.battleMode || !modes.some(m=>m.id===inviteSettings.battleMode)) inviteSettings.battleMode = modes[0] ? modes[0].id : Registry.defaultBattleMode();
  const std = standardFormatOn(), inviteDeck = std ? loadStandardDeck() : myDeckCounts;
  const rankProblem = deckTotal(inviteDeck)===DECK_SIZE ? (deckRankProblemText(inviteDeck, deckLeaderIds()) || liveCopyProblemText(inviteDeck)) : '';
  const deckOk = deckTotal(inviteDeck)===DECK_SIZE && !rankProblem;
  const modeHTML = ()=> modes.map(m=> `<button type="button" class="tk-speed-btn ${m.id===inviteSettings.battleMode?'is-on':''}" role="radio" aria-checked="${m.id===inviteSettings.battleMode}" data-inv-mode="${m.id}">${m.icon} ${escapeHtml(m.label)}</button>`).join('');
  overlay.innerHTML = `<div class="modal invite-modal" role="dialog" aria-labelledby="invTitle">
    <div class="modal-head-row"><h2 id="invTitle">⚔️ Invite ${escapeHtml(p.display_name||'friend')}</h2><button class="modal-close-btn" id="invClose" aria-label="Close">✕</button></div>
    <p class="panel-sub">A private, friendly match — no rating change.</p>
    <div class="inv-field"><div class="inv-label">Arena type</div><div class="tk-seg inv-modes" role="radiogroup" aria-label="Arena type">${modeHTML()}</div>
      <p class="inv-blurb" id="invBlurb">${escapeHtml((Registry.battleMode(inviteSettings.battleMode)||{}).blurb||'')}</p></div>
    <div class="inv-field"><div class="inv-label">Your deck</div><div class="inv-deck ${deckOk?'':'is-bad'}">${deckOk ? `✅ ${std?'🃏 Standard deck (all Level 1)':'Active deck'} · ${DECK_SIZE} cards` : rankProblem ? `⚠️ ${escapeHtml(rankProblem)}` : `⚠️ Your ${std?'Standard ':''}deck has ${deckTotal(inviteDeck)} cards — it needs exactly ${DECK_SIZE}. Fix it in Deck first.`}</div></div>
    <div class="auth-actions"><button type="button" class="btn" id="invCancel">Cancel</button><button type="button" class="btn primary" id="invSend" ${deckOk?'':'disabled'}>Send invite</button></div>
  </div>`;
  overlay.hidden = false;
  const close = ()=>{ overlay.hidden = true; overlay.innerHTML = ''; };
  document.getElementById('invClose').onclick = close; document.getElementById('invCancel').onclick = close;
  overlay.onclick = e=>{ if(e.target===overlay) close(); };
  overlay.querySelectorAll('[data-inv-mode]').forEach(b=> b.onclick = ()=>{
    inviteSettings.battleMode = b.dataset.invMode;
    overlay.querySelectorAll('[data-inv-mode]').forEach(x=>{ x.classList.toggle('is-on', x===b); x.setAttribute('aria-checked', x===b); });
    document.getElementById('invBlurb').textContent = (Registry.battleMode(inviteSettings.battleMode)||{}).blurb||'';
  });
  document.getElementById('invSend').onclick = async ()=>{
    const btn = document.getElementById('invSend'); btn.disabled = true;
    try{
      const { data, error } = await sbClient.rpc('send_match_invite', {p_to: friendId, p_settings: {battleMode: inviteSettings.battleMode, friendly: true, format: std ? 'standard' : 'collection'}, p_deck: publicDeck(inviteDeck), p_character: myCharacterId, p_leader: matchLeaderId() || null});
      if(error) throw error;
      Social.outgoingInvite = data; close();
      showToast(TX('toast.invite-sent-to', {v1: p.display_name||'your friend'}), 'ok');
      if(currentTab==='friends') renderFriends();
      pollMyInvite();
    }catch(err){ btn.disabled = false; showToast(socialErrText(err), 'error'); }
  };
}
async function marketLoad(){
  if(!sbClient){ Market.listings = []; return; }
  Market.loading = true;
  try{
    if(isSignedIn()) await marketClaimProceeds();
    let q = sbClient.from('market_listings').select('*').eq('status','active');
    q = Market.sort==='new' ? q.order('created_at', {ascending:false}) : q.order('price', {ascending: Market.sort!=='dear'});
    const { data, error } = await q.limit(200); if(error) throw error;
    Market.listings = data || []; Market.error = null;
    await Registry.users.get(Market.listings.map(l=>l.seller_id));
    if(isSignedIn()){
      const { data: mine, error: mineErr } = await sbClient.from('market_listings').select('*').eq('seller_id', cloudUserId).order('created_at', {ascending:false}).limit(60);
      Market.mine = mine || []; Market.mineError = !!mineErr;
      marketCopiesBack(Market.mine);
    }
  }catch(err){ Market.listings = []; Market.error = socialErrText(err); }
  Market.loading = false;
}
function marketRetry(){ const mount = document.getElementById('marketMount'); Market.error = null; Market.mineError = false; Market.listings = null;
  if(mount) renderMarketInto(mount);
  marketLoad().then(()=>{ const m = document.getElementById('marketMount'); if(m) renderMarketInto(m); }); }
function renderFleaMarket(){
  const root = document.getElementById('view-market'); if(!root) return;
  root.innerHTML = `<div class="panel mk-panel"><h2>🧺 Flea Market</h2>
      <p class="panel-sub">Buy cards from other players and sell the ones you don't need.</p>
      <div class="forge-currency-row" id="shopCurrencyRow">${shopCurrencyRowInnerHTML()}</div></div>
    <div id="marketMount"></div>`;
  const mount = document.getElementById('marketMount');
  renderMarketInto(mount);
  marketLoad().then(()=>{ if(currentTab==='market' && document.getElementById('marketMount')===mount) renderMarketInto(mount); });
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
function caveMaskImage(lamp, pools, pos){
  const L = pos(lamp.x*100, lamp.y*100), r = lamp.r;
  const parts = [`radial-gradient(circle at ${L}, transparent 0, transparent ${(r*.45).toFixed(1)}px, rgba(0,0,0,.58) ${(r*.9).toFixed(1)}px, rgba(0,0,0,.96) ${(r*1.6).toFixed(1)}px, #000 ${(r*2.6).toFixed(1)}px)`];
  pools.forEach(q=> parts.push(`radial-gradient(circle at ${pos(q.x, q.y)}, transparent 0, transparent ${(q.r*.38).toFixed(1)}px, rgba(0,0,0,.62) ${(q.r*.85).toFixed(1)}px, #000 ${(q.r*1.35).toFixed(1)}px)`));
  return parts.join(', ');
}
function caveFireSpots(mapId, nodes){
  const out = [], taken = nodes.map(n=> ({x:n.x, y:n.y}));
  nodes.forEach(n=>{ const rnd = caveSeeded(mapId + ':' + n.key + ':fire'), count = Math.floor(rnd() * 3);
    for(let k = 0; k < count; k++) for(let t = 0; t < 10; t++){
      const a = rnd() * Math.PI * 2, d = 6 + rnd() * 5, x = n.x + Math.cos(a) * d, y = n.y + Math.sin(a) * d * 1.4;
      if(x < 4 || x > 96 || y < 7 || y > 93 || taken.some(q=> Math.hypot(q.x - x, (q.y - y) / 1.4) < 4.6)) continue;
      out.push({x, y, key: n.key}); taken.push({x, y}); break; } });
  if(out.length <= CAVE_FIRES_MAX) return out;
  const step = out.length / CAVE_FIRES_MAX; return Array.from({length: CAVE_FIRES_MAX}, (_, k)=> out[Math.floor(k * step + step / 2)]);
}
function settingsFlagSync(){ document.body.classList.toggle('settings-open', SETTINGS_OPEN.size > 0); }
function flagFirstFieldFlash(side){
  const rowEl = document.getElementById(side==='A' ? 'rowMine' : 'rowEnemy');
  if(!rowEl) return;
  rowEl.classList.remove('goes-first-flash'); void rowEl.offsetWidth;
  rowEl.classList.add('goes-first-flash');
  setTimeout(()=> rowEl.classList.remove('goes-first-flash'), 1100);
  const rect = rowEl.getBoundingClientRect();
  if(rect.width<=0 || rect.height<=0) return;
  const LEAVES = ['🍁','🍂','🍃'];
  const layer = (window.autumnWeather && window.autumnWeather.layerFront) || document.body;
  const count = 6 + Math.floor(Math.random()*3);
  for(let i=0;i<count;i++){
    const leaf = document.createElement('span');
    leaf.className = 'field-first-leaf';
    leaf.textContent = LEAVES[Math.floor(Math.random()*LEAVES.length)];
    leaf.style.left = (rect.left + Math.random()*rect.width) + 'px';
    leaf.style.top = (rect.top + rect.height*0.3 + Math.random()*rect.height*0.4) + 'px';
    leaf.style.fontSize = (16 + Math.random()*10) + 'px';
    leaf.style.setProperty('--pop-x', (Math.random()*80-40).toFixed(0)+'px');
    leaf.style.setProperty('--pop-rot', (Math.random()*300-150).toFixed(0)+'deg');
    leaf.style.animationDelay = (Math.random()*0.15) + 's';
    layer.appendChild(leaf);
    setTimeout(()=> leaf.remove(), 1400);
  }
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
function bubbleFollowWrite(f){
  const r = f.r; if(!r) return;
  const l = Math.round(Math.max(4, Math.min(innerWidth - f.bw - 4, r.left + r.width/2 - f.bw/2)))  , t = Math.round(Math.max(4, r.top - f.bh - 6));
  if(l !== f.l){ f.l = l; f.b.style.left = l + 'px'; }
  if(t !== f.t){ f.t = t; f.b.style.top = t + 'px'; }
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
function setVoiceLinesMode(v){ try{ localStorage.setItem(VOICE_LINES_KEY, v); }catch(e){} }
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
function rankMerge(a, b){
  const A = rankParse(a), B = rankParse(b), n = st=> !st ? -1 : (st.games | 0) + (st.pts != null ? 9 : st.placement.games.length);
  if(A.srv !== B.srv) return JSON.stringify(A.srv ? A : B);
  RANK_KINDS.forEach(k=>{ const x = A[k], y = B[k]; if(y && (!x || y.season > x.season || y.season === x.season && n(y) > n(x))){ A[k] = y; if(B.last[k]) A.last[k] = B.last[k]; } });
  return JSON.stringify(A);
}
async function rankOpenNow(kind, ref, opponent, wins){
  if(rankEnded.has(ref)) return;
  const put = (how, d)=>{ const s = rankLoad(), o = s.open[kind]; if(o && o.ref === ref) o.how = how; if(d){ s.srv = 1; if(d.state) s[kind] = d.state; if(d.gone) rankGone(kind, s, d.gone); } rankSave(s); };
  await rankFlush(kind);
  { const s = rankLoad(); s.open[kind] = {ref, how: isSignedIn() && !rankMissing ? 'ask' : 'local'}; rankSave(s); }
  if(!rankOnline()) return; if(rankLoad().wait[kind] || rankEnded.has(ref) || wins >= 10) return put(rankLoad().srv ? 'fail' : 'local');
  const d = await rankCall('rank_start', {p_kind: kind, p_ref: ref, p_opponent: /^[0-9a-f-]{36}$/i.test(opponent || '') ? opponent : null, p_wins: Math.max(0, wins | 0)});
  if(!d.err) put('open', d); else if(rankMissing) put('local');
}
function renderRanking(){
  const kind = 'collection', RK = BramblewoodRank, L = RK.config().ladder, names = L.names.concat(L.top.name), root = document.getElementById('view-ranking'), save = rankLoad(), st = rankState(kind, save);
  const guest = !isSignedIn(), known = save.srv || rankHome[kind] || rankHomeErr[kind], board = !guest && !rankMissing && !!known, h = board ? rankHome[kind] : null;
  const place = h && h.me && h.me.place, sh = RK.shown(st, {place: h && place <= h.top ? place : 0}), lv = rankLv(sh), tier = lv ? sh.tier : 0, pts = lv && !sh.soft ? Math.floor(st.pts) : null;
  const mine = rankTab === 'group' ? ((h && h.group && h.group.rows || []).find(r=> r.me) || {}).n : place;
  const nextAt = lv && !sh.soft && !sh.top ? tier * 100 : null, next = nextAt == null ? '' : names[tier], now = new Date();
  const days = Math.ceil((Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1) - now) / 864e5), last = save.last[kind], lp = st.lastPeak, m = rankMonth();
  const fresh = lp && lp.end > 0 && !(last && last.m === m), turned = fresh ? TX(lv ? 'ui.rank2-month' : 'ui.rank2-month-place', {a: _t(names[lp.end - 1]), b: lv ? _t(names[lv - 1]) : ''}) : '';
  const you = !lv ? `<h2>?</h2><b>${escapeHtml(TX(sh.final ? 'ui.rank2-final' : 'ui.rank2-place', {n: sh.count, max: sh.need}))}</b>${rankPips(sh.count, sh.need)}<span>${escapeHtml(TX('ui.rank2-place-d', {n: sh.need}))}</span>`
    : `<h2>${rankHex(lv)}${escapeHtml(rankText(sh, sh.place))}</h2>${pts == null ? '' : `<b>${escapeHtml(TX('ui.rank2-pts', {n: pts}))}</b>`}${next ? `<span class="uwr-bar" aria-hidden="true"><i style="width:${Math.max(4, Math.min(100, pts - (tier - 1) * 100))}%"></i></span><span>${escapeHtml(TX('ui.uiswarm1-rank-next', {n: Math.max(1, Math.ceil(nextAt - st.pts)), tier: _t(next)}))}</span>` : sh.top ? `<span>${escapeHtml(TX('ui.uiswarm1-rank-top'))}</span>` : ''}`;
  const ladder = `<ol class="uwr-ladder" aria-label="${escapeAttr(TX('ui.uiswarm1-rank-ladder'))}">${names.map((t, k)=>{ const me = lv === k + 1; return `<li class="map-theme-${RANK_PLACES[Math.min(9, k)]}${me ? ' is-me' : k + 1 < lv ? ' is-past' : ''}"${me ? ' aria-current="true"' : ''}>${rankHex(k + 1)}<b>${escapeHtml(_t(t))}</b><small>${k * 100}+</small></li>`; }).reverse().join('')}</ol><p class="rank2-foot">${escapeHtml(TX('ui.rank2-no-reward'))}</p>`;
  root.innerHTML = `<div class="uwr${board ? '' : ' no-board'}">
    <div class="uwr-side">
      <section class="uwr-you map-theme-${RANK_PLACES[lv ? tier - 1 : 0]}">${you}
        ${turned ? `<div class="rank2-last"><span class="rank2-out" role="status">${escapeHtml(turned)}</span></div>` : last ? `<div class="rank2-last">${rankOutHTML(last.a && !last.a.lv ? null : last)}</div>` : ''}
        <button type="button" class="btn primary" id="uwrPlay">⚔️ ${escapeHtml(TX('ui.uiswarm1-rank-play'))}</button>
        <small><span>⏳ ${escapeHtml(TX('ui.ex5-days', {n: days, s: days === 1 ? '' : 's'}))}</span></small>
      </section>
      <div class="uwr-me">${board ? `<p><em>${mine ? '#' + mine : '–'}</em><span>${escapeHtml(TX('ui.uiswarm1-rank-you'))}</span><b>${pts == null ? '' : pts}</b></p>` : guest ? `<div class="uwr-guest">${escapeHtml(TX('ui.uiswarm1-rank-guest'))} <button type="button" class="btn small" id="uwrSignIn">${escapeHtml(TX('ui.uiswarm1-rank-signin'))}</button></div>` : rankMissing ? `<div class="uwr-guest">${escapeHtml(TX('ui.rank2-soon'))}</div>` : ''}</div>
      ${board ? ladder : ''}
    </div>
    <section class="uwr-board">${board ? `
      <div class="rank2-tabs" role="group" aria-label="${escapeAttr(_t('Ranking'))}">${[['group', '👥', 'ui.rank2-group'], ['world', '🌍', 'ui.rank2-world']].map(([k, i, t])=> `<button type="button" class="btn${rankTab === k ? ' primary' : ''}" data-rank2-tab="${k}" aria-pressed="${rankTab === k}">${i} ${escapeHtml(TX(t))}</button>`).join('')}</div>
      <div id="leaderboardBody">${rankBoardHTML(kind, sh)}</div>` : ladder}
    </section>
  </div>`;
  document.getElementById('uwrPlay').onclick = ()=>{ pl2ArenaPane = 'modes'; playSubTab = 'arena'; switchTab('play'); };
  root.querySelectorAll('[data-rank2-tab]').forEach(b=> b.onclick = ()=>{ rankTab = b.dataset.rank2Tab; renderRanking(); const f = root.querySelector(`[data-rank2-tab="${rankTab}"]`); if(f) f.focus({preventScroll: true}); });
  const si = document.getElementById('uwrSignIn'); if(si) si.onclick = async ()=>{ try{ await cloudSignInWithGoogle(); }catch(err){ showToast(authErrorText(err), 'warn'); } };
  const ask = !guest && !rankMissing;
  if(!cloudReady || ask && !sbClient) rankWaitOnce(kind);
  else if(ask && !rankHomeErr[kind] && (!rankHomeAt[kind] || rankHomeAt[kind] !== 'busy' && Date.now() - rankHomeAt[kind] > 30000)) rankHomeLoad(kind);
}
function expLegend(on){ const m = document.querySelector('.ex8-map, .ex-board'); if(m) m.classList.toggle('show', on == null ? !m.classList.contains('show') : on); }
function expeditionBack(){ const body = document.getElementById('playSubBody'); if(!body) return false;
  if(expView === 'front'){ homeGo('home'); return true; }
  if(expView === 'play' && expMapOpen && (((expeditionLoad().run || {}).pending) || {}).k === 'shop') expMapOpen = false; else { expView = expView === 'card' ? 'profile' : 'front'; expSelect = null; expArmyOpen = false; }
  renderExpeditionSubTab(body); return true; }