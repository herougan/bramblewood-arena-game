
function chargeLabel(c){ const cp = chargeParts(c) || {n:1, act:null}; return `Charge ${cp.n} - ${cp.act ? triggerDetailText(Object.assign(cp.act.do === 'damage' ? {dmgType:'physical'} : {}, cp.act, {on:'onSpawn'})).replace(/\.$/, '') : '?'}`; }
function chargeToText(c){ const cp = chargeParts(c); if(!cp || !cp.act) return ''; const a = cp.act; return [cp.n + ',', a.do, a.amount, a.who, a.sub].filter(x=> x != null && x !== '').join(' '); }
function parseChargeText(v){ const m = String(v||'').trim().match(/^(\d+)\s*[,:\-]?\s*(.*)$/); if(!m) return null; const toks = m[2].split(/[\s,]+/).filter(Boolean); if(!toks.length) return null;
  const ad = (typeof ACTION_DEFS !== 'undefined' ? ACTION_DEFS : []).find(a=> a.key.toLowerCase() === toks[0].toLowerCase() || String(a.label||'').toLowerCase() === toks[0].toLowerCase()); if(!ad) return null;
  const act = {do: ad.key}; toks.slice(1).forEach(t=>{ const lt = t.toLowerCase(); if(/^-?\d+$/.test(t)) act.amount = Number(t); else if(['self','ally','enemy','kin','any'].includes(lt)) act.who = lt;   else if(['adjacent','random','furthest','all'].includes(lt)) act.sub = lt; else if(['attack','health'].includes(lt)) act.amount = lt; });
  return {n: Math.max(1, Number(m[1])||1), do: act}; }
function wireLongPressLabel(b){
  let t = null, pressed = false;
  const bubble = ()=>{ pressed = true; const e = document.createElement('div'); e.className = 'ib-bubble'; e.setAttribute('role', 'status'); e.textContent = b.getAttribute('aria-label'); b.appendChild(e); setTimeout(()=> e.remove(), 1400); };
  b.addEventListener('pointerdown', ()=>{ pressed = false; clearTimeout(t); t = setTimeout(bubble, 450); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev=> b.addEventListener(ev, ()=> clearTimeout(t)));
  b.addEventListener('contextmenu', e=>{ if(pressed) e.preventDefault(); });
  return ()=>{ const was = pressed; pressed = false; return was; };
}
function filterSheetSync(n){ const c = filterSheetCur; if(c && c.btn && c.btn.isConnected){ c.n = n; c.btn.textContent = TX('ui.uiux1b-show', {n}); } }
function bloomCopyToText(bc){ bc = bc || {}; const w = (Array.isArray(bc.when) ? bc.when : [bc.when]).filter(Boolean).map(k=> k === 'kill' ? 'Kill' : k === 'poisonkill' ? 'Poison kill'   : k === 'death' ? 'Death'   : (BLOOM_COND_NAMES[k] || k)); const L = Math.max(0, Math.round(Number(bc.lumber) || 0));
  return (w.join(bc.mode === 'or' ? ' or ' : ' & ')) + (L ? ` + ${L} Lumber` : ''); }
function transformPresetName(k){ return k === 'lycanthropy' ? TX('ui.tf-lycanthropy') : (TRANSFORM_GAIN_APP[k] ? TX('ui.tf-' + k) : (k || '')); }
function transformFromVals(v){ if(v && typeof v === 'object' && !Array.isArray(v)) return (v.gain || TRANSFORM_GAIN_APP[v.name]) ? v : null;
  const [name, cond, g] = Array.isArray(v) ? v : ['', '', v], gain = parseGrantText(g); if(!Object.keys(gain).length && !TRANSFORM_GAIN_APP[name]) return null;
  const nm = TRANSFORM_PRESETS_APP[name] ? name : '', c = String(cond || '').toLowerCase().replace(/\s+/g, '') || (nm ? TRANSFORM_PRESETS_APP[nm] : 'night');
  const out = {when: [c]}; if(Object.keys(gain).length) out.gain = gain; if(nm) out.name = nm; return out; }
function transformHead(tf){ const when = '{' + transformWhenText(tf) + '}', gain = grantBraceText(transformGainOfApp(tf));
  if(tf && tf.name === 'matured') return TX('ui.tf-head-stem', {name: transformPresetName(tf.name), when, gain});
  return tf && tf.name ? TX('ui.tf-head-named', {name: transformPresetName(tf.name), when, gain}) : TX('ui.tf-head', {when, gain}); }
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
function espritWhoOf(v, e){ return (Array.isArray(v) && v[2] === 'any') || (e && e.espritWho === 'any') ? 'any' : 'kin'; }
function eng23CrepText(v){ const [da, dh, na, nh] = eng23CrepVals(v);
  if(da === na && dh === nh) return TX('ui.sk-crepuscular', {a: da, h: dh});
  if(!(da || dh)) return TX('ui.eng23-crep-night-only', {a: na, h: nh});
  return TX('ui.eng23-crep-parts', {da, dh, na, nh}); }
function giHunterHead(p, e){ const h = giHunterParts(null, e); return `${p.label} ${h.n} (${GI_HUNTER_WORD[h.vs]()})`; }
function e22BuildSize(v){ let a = SK2_UI.fortifyAtk, h = SK2_UI.fortifyHp;
  if(v && typeof v === 'object'){ if(v.attack != null) a = Number(v.attack)||0; if(v.health != null) h = Number(v.health)||1; }
  else if(typeof v === 'string'){ const m = /(\d+)\s*\/\s*(\d+)/.exec(v); if(m){ a = Number(m[1]); h = Number(m[2]); } }
  return {atk: Math.max(0, Math.round(a)), hp: Math.max(1, Math.round(h))}; }
function e22BuildText(v){ const z = e22BuildSize(v); return `${z.atk}/${z.hp} Palisade`; }
function familyOfTriggerKey(key){
  return TRIGGER_FAMILIES.find(f=> f.subs.some(s=>s.key===key));
}
function musterWhat(t){ const f = t.fit || {}, n = Math.max(1, t.count | 0), any = !Object.keys(f).length;
  const conds = Object.keys(MUSTER_NUMS).filter(k=> f[k]).map(k=>{ const m = /^(<=|>=|==)(\d+)$/.exec(f[k]) || []; return `${MUSTER_NUMS[k]} ${MUSTER_OPS[m[1]] || ''} ${m[2] || ''}`; });
  if(f.skill) conds.push((PASSIVE_DEFS.find(p=> p.key === f.skill) || {}).label || f.skill);
  const unit = n > 1 ? (f.type ? TX('ui.muster-n-type', {n, type: f.type}) : TX('ui.muster-n', {n})) : any ? TX('ui.muster-any') : f.type ? TX('ui.muster-type', {type: f.type}) : TX('ui.muster-unit');
  return unit + (conds.length ? ` (${conds.join(', ')})` : ''); }
function CHAIN_BREAK_OPTIONS(){
  return [
    {value:'damage', label:'Takes more than N damage in one hit'},
    {value:'enemySpawn', label:'Opponent plays any new card'},
  ];
}
function eng33StatOnly(k, g){ const keys = Object.keys(g || {}); return ENG33_STAT_FORM[k].armor ? keys.every(x=> x === 'armor') : keys.every(x=> x === 'attack' || x === 'health'); }
function en6SeasonOfApp(e){ const v = e && e.season, k = typeof v === 'string' ? v.toLowerCase() : 'winter'; return EN6_SEASONS_APP.includes(k) ? k : 'winter'; }
function en8Mystery(def, k){ return !!(def && Array.isArray(def.mysterySkills) && def.mysterySkills.includes(k)) && (!SKILL_REVEAL_MAP[k] || skillHiddenNow(k)); }
function eng27UnfortifyText(v){ const p = eng27UnfortifyParts(v); return [p.vulnerable ? TX('ui.eng27-fp-vulnerable', {n: p.vulnerable}) : '', p.health ? TX('ui.eng27-fp-minus-health', {n: p.health}) : ''].filter(Boolean).join(', '); }
function eng27GrantOf(v){ if(v && typeof v === 'object' && v.skills) return v; const t = String(v || ''); const m = /(?:^|,)\s*(\d+)\s*$/.exec(t);
  const skills = parseGrantText(m ? t.slice(0, m.index) : t); return Object.keys(skills).length ? {skills, n: m ? Number(m[1]) : 2} : null; }
function bloom2TinyLeft(m, pl){ try{ return !!(m && pl && pl.hand && pl.hand.some(h=> bloom2IsTiny(h.defId) && m.engine.canPlay(pl, h.defId, h.uid))); }catch(e){ return false; } }
function eng30NOf(v){ const n = Math.round(Number(v)); return v === true || !(n > 0) ? 1 : n; }
function pvpStrangerLevel(ghost, myBR){
  if(!ghost || !ghost.deck) return null; const at1 = deckLevelFrom(ghost.deck, ()=> 1, ghost.leaders || []); if(!(at1 > 0) || !(myBR > 0)) return null;
  return Math.max(1, Math.min(10, Math.round((1 + (myBR / at1 - 1) / 0.31) * 100) / 100)); }
function pvpLevelStranger(ghost, myBR){ const L = pvpStrangerLevel(ghost, myBR); if(L == null) return ghost;
  let deck = ghost.deck; try{ deck = levelledEnemyDeck({key: 'pvp', leaders: (ghost.leaders || []).slice(), enemyLevel: L, levelCap: 10}, ghost.deck); }catch(e){ deck = ghost.deck; }
  return Object.assign({}, ghost, {deck, pvpLevel: L, deckAtLevel1: ghost.deck}); }
function eng25TribeOf(v){ return typeof v === 'string' && v.trim() ? v.trim() : 'Bee'; }
function cardTypeNames(){ return cardTypes().list; }
function roadRevealedCap(n){ let top = 'common'; ROAD_RARITY_STEPS.forEach(k=>{ if(ROAD_NEVER.includes(k)) return; const at = ROAD_MAIN_FROM[k] != null ? ROAD_MAIN_FROM[k] : RARITY_INTRO[k]; if(at != null && n >= at) top = k; }); return top; }
function roadSkirmishCap(n, side){ return n >= 70 ? 'mythic' : n >= 60 ? 'legendary' : n >= 50 ? 'unique' : n >= 40 ? 'heroic' : n >= 30 ? 'epic' : n >= 20 ? 'superrare' : n >= (side ? 10 : 15) ? 'veryrare' : n >= (side ? 5 : 10) ? 'rare' : n >= 2 ? 'uncommon' : 'common'; }
function roadStepCap(n, up, side){ return ROAD_RARITY_STEPS[Math.min(roadRarityStep(roadSkirmishCap(n, side)) + up, roadRarityStep(roadRevealedCap(n)))]; }
function editionCapReached(counts, id, defs){
  const d = defs[id]; if(!d) return false;
  if(d.effects && d.effects.dictator) return true;
  const root = editionRootId(d);
  const base = defs[root] || d;
  let together = 0;
  Object.keys(counts||{}).forEach(k=>{ if(defs[k] && editionRootId(defs[k])===root) together += counts[k]||0; });
  if(together >= maxCopiesForRarity(base.rarity)) return true;
  return (counts[id]||0) >= maxCopiesForRarity(d.rarity);
}
function displayTypesOf(d){ return archetypesOf(d).filter(a=> !TYPE_HIDDEN.has(a)); }
function speciesLine(def){
  const sp = (def && def.species) || []; if(!sp.length) return '';
  const ph = [...new Set(sp.map(speciesPhylum))];
  const aq = TAXO && sp.some(x=> TAXO.ancestors(x).has('aquatic')) ? ' · 🌊 Aquatic' : '';
  const shown = sp.map(x=> TAXO ? TAXO.name(x) : x);
  return `🧬 ${shown.join(' & ')}${ph.length && !(ph.length===1 && ph[0]===sp[0]) ? ' · ' + ph.join(' & ') : ''}${aq}`;
}
function kwPopShow(w){
  const g = kwGlossOf(w.dataset.kw); if(!g) return kwPopHide();
  if(!kwPopEl){ kwPopEl = document.createElement('div'); kwPopEl.id = 'kwPop'; kwPopEl.setAttribute('role', 'tooltip'); document.body.appendChild(kwPopEl); }
  kwPopFor = w; kwPopEl.textContent = '';
  const nm = document.createElement('b'); nm.textContent = g.name; if(g.c) nm.style.color = g.c; kwPopEl.append(nm, ' ' + g.text);
  const r = w.getBoundingClientRect(), pw = kwPopEl.offsetWidth, ph = kwPopEl.offsetHeight, vw = document.documentElement.clientWidth, vh = window.innerHeight;
  const left = Math.max(6, Math.min(vw - pw - 6, r.left + r.width / 2 - pw / 2)), below = r.bottom + 8 + ph < vh || r.top - 8 - ph < 0;
  kwPopEl.style.left = left + 'px'; kwPopEl.style.top = (below ? r.bottom + 8 : r.top - 8 - ph) + 'px';
  kwPopEl.style.transformOrigin = (r.left + r.width / 2 - left) + 'px ' + (below ? '0' : '100%');
  kwPopEl.classList.add('on');
}
function keywordizeLines(lines){
  const seen = new Map();
  const out = lines.map(l=> keywordizeHTML(l, seen));
  if(out.some(l=> /\bkw-legendary\b/.test(l))) seen.set('legendary', {name: TX('ui.legendary-ability'), c: LEGENDARY_GOLD, text: TX('ui.legendary-ability-desc')});
  return {lines: out, gloss: [...seen.values()]};
}
function legendaryTagHTML(p){ return p && p.legendary ? ` <b class="kw kw-legendary" title="${escapeAttr(TX('ui.legendary-ability-desc'))}">${TX('ui.legendary-tag')}</b>` : ''; }
function ui33TriggerGloss(eff, usedFn){
  try{ const ts = eff && Array.isArray(eff.triggers) ? eff.triggers : []; const rows = [];
    ts.forEach(t=>{ const tDef = t && TRIGGER_DEFS.find(x=> x.key === t.on); if(!tDef || t.on === 'onSacrifice' || t.on === 'onPitch') return;
      const pv = (()=>{ try{ return triggerPreviewText(t); }catch(e){ return ''; } })(), ci = pv.indexOf(', '), det = ci >= 0 ? pv.slice(ci + 2) : pv; if(!det) return;
      const used = !!(usedFn && usedFn(t)), body = `${escapeHtml(i18nHtmlText(tDef.desc))} — ${escapeHtml(i18nHtmlText(det.replace(/\.$/, '')))}.`;
      rows.push(`<div class="ui33-trg"><b class="kw kw-term">${escapeHtml(i18nHtmlText(triggerName(t)))}</b>: ${used ? `<span class="sk-used">${body}</span> <b class="sk-used-tag">${escapeHtml(TX('ui.eng20-used'))}</b>` : body}</div>`); });
    return rows;
  }catch(e){ return []; }
}
function swarmWhat(t){ const k = String(t).startsWith('skill:') ? String(t).slice(6) : '', d = k && skillDefOf(k); return k ? (d && d.label) || k : String(t); }
function skillTextVars(p, v, e){
  const vars = {}, T0 = TX, root = typeof window !== 'undefined' ? window : globalThis;
  root.TX = (k, o)=>{ if(o) Object.keys(o).forEach(x=>{ if(!(x in vars)) vars[x] = o[x]; }); return T0(k, o); };
  try{ skillText(p, v, e || {}); }catch(_){} finally{ root.TX = T0; }
  if(vars.n == null) vars.n = numOr(v, p.defaultValue != null ? p.defaultValue : 1);
  return vars;
}
function skillLongText(p, v, e){
  if(!p) return '';
  if(v === undefined || (v === true && p.kind === 'number')) v = p.kind === 'number' ? (p.defaultValue != null ? p.defaultValue : 1) : true;
  if(skTextHas('ui.sklong-' + p.key)) return TX('ui.sklong-' + p.key, skillTextVars(p, v, e));
  let t = ''; try{ t = skillText(p, v, e || {}); }catch(_){}
  if(p.codexNote) t += ' ' + p.codexNote;
  const cx = typeof SKILL_CODEX_NOTE !== 'undefined' && SKILL_CODEX_NOTE[p.key]; if(cx) t += ' ' + cx();
  return t;
}
function skillNewKey(){ try{ const st = skillRevealState(); const f = (st.fresh || [])[0]; return f && !SKILL_NEW_SKIP.has(f.k) && !hiddenSkillSet().has(f.k) ? f.k : ''; }catch(e){ return ''; } }
function skillNewTagHTML(key){ const k = skillNewKey(); if(!k || k !== key) return '';
  try{ const st = skillRevealState(), f = (st.fresh || []).find(x=> x.k === k); if(f && !f.seen){ f.seen = true; skillRevealSave(st); } }catch(e){}
  return ` <span class="sk-new">${escapeHtml(TX('results.new'))}</span>`; }
function skillNameOnlyNow(key){ const r = SKILL_REVEAL_MAP[key]; if(!r || r.nameFrom == null) return false; if(typeof adminModeEnabled !== 'undefined' && adminModeEnabled) return false;
  try{ if(skillRevealState().keys.includes(key) || ui27Ungated(key)) return false;   const far = furthestMapReached(); return far >= r.nameFrom && far < r.from; }catch(e){ return false; } }
function premiereMapOf(k){ if(BT3_TRIGGER_KEY.test(k)) return 2; const base = k.replace(/(Grant|Hp)$/, '');
  for(let n = 0; n < 60; n++){ const row = (mapFocusCfg && mapFocusCfg[n]) || MAP_FOCUS_SKILLS[n]; if(row && row.includes(base)) return n; }
  return SKILL_REVEAL_MAP[base] ? SKILL_REVEAL_MAP[base].from : 0; }
function darkMissLine(liveCard){
  const m = typeof matchState !== 'undefined' ? matchState : null; if(!liveCard || !m || m.over || !m.engine || !m.engine.darkMissOf || !m.players) return '';
  const lc = currentCardByUidSafe(liveCard.uid) || liveCard; let pid = null;
  [1, 2].forEach(p=>{ const pl = m.players[p]; if(pl && pl.row && [...pl.row.left, ...pl.row.center, ...pl.row.right].some(c=> c && c.uid === lc.uid)) pid = p; });
  if(pid == null) return '';
  const x = m.engine.darkMissOf(lc, pid, m.players); if(!(x > 0)) return '';
  return x >= 1 ? TX('ui.dark-miss-all') : TX('ui.dark-miss-share', {share: x >= 0.5 ? '1/2' : '1/4'});
}
function cheat2Flags(){ return cheat2State().flags.slice(); }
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
function cheat2SoonReport(){ if(cheat2Mem.timer || typeof setTimeout !== 'function') return; cheat2Mem.timer = setTimeout(()=>{ cheat2Mem.timer = null; cheat2Report(); }, 20000); }
async function bwSwOff(){ bwSwStop = true; try{ for(const r of await navigator.serviceWorker.getRegistrations()){ if(r.active) r.active.postMessage('off'); await r.unregister(); } for(const n of await caches.keys()) if(n.startsWith('bw-')) await caches.delete(n); }catch(e){} }
function ui27UpdateRec(){ try{ return JSON.parse(sessionStorage.getItem(UI27_UPDATE_KEY) || 'null'); }catch(e){ return null; } }
function ui27GoUpdate(serverBuild){
  const r = ui27UpdateRec(), tries = r && r.to === serverBuild ? (r.tries | 0) + 1 : 1;
  try{ sessionStorage.removeItem(VERSION_SEEN_KEY); sessionStorage.setItem(UI27_UPDATE_KEY, JSON.stringify({to: serverBuild, from: BUILD_ID, at: Date.now(), tries})); }catch(e){}
  const u = new URL(location.href); u.searchParams.set('v', serverBuild);
  let went = false; const go = ()=>{ if(went) return; went = true; try{ location.replace(u.toString()); }catch(e){ location.reload(); } };
  try{ fetch(location.pathname, {cache: 'reload', credentials: 'same-origin'}).then(go, go); setTimeout(go, 2500); }catch(e){ go(); }
}
function setStandardFormat(on){ try{ localStorage.setItem(STANDARD_FORMAT_KEY, on ? '1' : '0'); }catch(e){} }
function standardDeckOk(){ return deckTotal(loadStandardDeck())===DECK_SIZE; }
function ui23Owned(id){ return !!((myUnlockedCardIds && myUnlockedCardIds.has(id)) || (myCardCopies[id] || []).length); }
function ui23NoNumbers(a, b){ const A = String(a || '').split(/(\d+)/), B = String(b || '').split(/(\d+)/); if(A.length !== B.length) return String(a || '').replace(/\d+/g, 'N');
  return A.map((t, i)=> i % 2 && t !== B[i] ? 'N' : t).join(''); }
function easterEggSeen(id){ try{ return !!((myUnlockedCardIds && myUnlockedCardIds.has(id)) || (myCardCopies[id]||[]).length || seenCardIds().has(id)); }catch(e){ return false; } }
function easterEggMasked(d){ return isEasterEgg(d) && !easterEggSeen(d.id) && !(adminModeEnabled && codexShowUnseen); }
function easterEggOwned(id){ try{ return !!((myCardCopies[id]||[]).length || (myUnlockedCardIds && myUnlockedCardIds.has(id))); }catch(e){ return false; } }
function easterEggMaskDef(d){ return {id:'ee-mask', name:'???', icon:'🥚', cost:0, wait:0, attack:0, health:0, effects:{}, archetypes:[], species:[], rarity:d.rarity, flavor:'', locked:true}; }
function creatureRankText(d){
  const r = d && Number(d.creatureRank); if(!r || !CREATURE_RANK_TEXT[r]) return '';
  const fam = (d.archetypes || [])[0] || '';
  return (fam ? fam + ' — ' : '') + CREATURE_RANK_TEXT[r];
}
function conquestNodeLabel(mapId, nodeKey){
  const f = findConquestNode(mapId, nodeKey);
  const mi = mapNumberOf(mapId);
  return f ? `${skirmishCode(mapId, nodeKey)} · Map ${mi} · ${f.map.name} — ${f.node.name}` : `${mapId} / ${nodeKey}`;
}
function tutSideGateFightCode(node){
  try{ const n = TUT_SIDE_GATE[node && node.key]; const m = n ? mainConquestMaps()[n - 1] : null; const k = m && mapRewardNodeKey(m);
    return k ? skirmishCode(m.id, k) : ''; }catch(e){ return ''; }
}
function baseGameBeaten(){
  try{ const mains = mainConquestMaps().slice(0, BASE_GAME_MAPS + 1); return mains.length > 0 && mains.every(m=> conquestMapCleared(m.id)); }catch(e){ return false; }
}
function codexTierName(tier){ return CODEX_TIER_THEMES[tier-1] || `Further lands ${tier}`; }
function packViewSourceOf(d){
  const s = cardSourceOf(d), pt = basicPackTierOf(d);
  if(isBasicPackSource(s)) return pt ? Object.assign({}, s, {tier: pt}) : {kind:'unsorted', auto:true, packless:true};
  if(pt && s.kind === 'unsorted') return {kind:'pack', tier: pt, extra:true};
  return s;
}
function c18StarPathSection(){ return {key:'starpath', order:[9992,0,0,''], label:TX('ui.c18-pill-starpath'), tip:TX('ui.c18-sec-starpath-tip')}; }
function phylumOf(d){ const sp = (d && d.species) || []; const ph = [...new Set(sp.map(speciesPhylum))]; return ph.join(' & ') || ''; }
function codexSeparateAllowed(){ return adminModeEnabled || playerMapReach() >= 10; }
function mapBandOf(num){
  const band = (key, order, label, n, to)=> ({key, order, label, tip:TX('ui.cx-sec-maps-tip', {n, to})});
  if(num < 0) return {key:'band-base', order:[0,-1,0,''], label:TX('ui.cx-sec-base'), tip:TX('ui.codex-base-tip')};
  if(num <= 5) return band('band-0', [0,0,0,''], TX('ui.cx-sec-season-1'), 0, 5);
  if(num <= 10) return band('band-6', [1,6,0,''], TX('ui.cx-sec-season-2'), 6, 10);
  if(num <= 15) return band('band-11', [1,11,0,''], TX('ui.cx-sec-season-3'), 11, 15);
  if(num <= 20) return band('band-16', [1,16,0,''], TX('ui.cx-sec-season-4'), 16, 20);
  if(num <= 40) return band('band-21', [1,21,0,''], TX('ui.cx-sec-maps', {n: 21, to: 40}), 21, 40);
  const lo = 41 + Math.floor((num - 41)/10)*10;
  return band('band-' + lo, [1,lo,0,''], TX('ui.cx-sec-maps', {n: lo, to: lo + 9}), lo, lo + 9);
}
function packPoolSection(k){ const row = k >= 1 && k <= 10 && typeof PACK_SCHEDULE !== 'undefined' ? PACK_SCHEDULE[k - 1] : null;
  return k === 11 ? {label:TX('ui.cx-sec-factions'), tip:TX('ui.cx-sec-factions-tip')} : k === 99 ? {label:TX('ui.cx-sec-mystery'), tip:TX('ui.cx-sec-mystery-tip')} : k === 98 ? {label:TX('ui.packs4a-cx-hamper'), tip:TX('ui.packs4a-cx-hamper-tip')}
  : row && typeof packTierName === 'function' && packTierName(k) ? {label:TX('ui.rw5-cx-pack', {n: k, name: packTierName(k)}), tip:TX('ui.rw5-cx-pack-tip', {from: row.from, to: row.to})}
  : row ? {label:TX('ui.rw5-cx-pack-later'), tip:TX('ui.rw5-cx-pack-later-tip')} : {label:TX('ui.cx-sec-packs'), tip:TX('ui.cx-sec-packs-tip')}; }
function packTierName(t){ const id = Object.keys(PACK_TIER_POOL).find(k=> PACK_TIER_POOL[k] === t); const p = id && SHOP_PACKS_DEFAULT.find(x=> x.id === id); return p ? p.name : null; }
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
async function publishNodeEdits(mapId){
  persistNodeEdits();
  const edits = nodeEdits[mapId];
  const row = edits ? {data:{kind:'map-nodes', mapId, edits}, deleted:false, deleted_snapshot:null} : {data:null, deleted:true, deleted_snapshot:null};
  return cloudWriteCardOverride(`__cfg:map-nodes:${mapId}`, row);
}
async function restoreCard(id){
  const tomb = liveTombstones[id];
  const snapshot = tomb && tomb.deletedSnapshot;
  if(!snapshot){ showToast(TX('dialog.couldn-t-find-what-this-card'), 'warn'); return; }
  if(!dbHandle){
    await cloudWriteCardOverride(id, {data:snapshot, deleted:false, deleted_snapshot:null});
    liveCards[id]=snapshot; delete liveDeletes[id]; delete liveTombstones[id];
    persistLocalCardOverlay();
    onCardsChanged();
    await logTxn({action:'restored', cardId:id, cardName:snapshot.name, icon:snapshot.icon, before:null, after:snapshot});
    return;
  }
  await dbHandle.collection('cards').doc(id).set(snapshot);
  await logTxn({action:'restored', cardId:id, cardName:snapshot.name, icon:snapshot.icon, before:null, after:snapshot});
}
function sandGustPlan(rand, G){
  G = G || SAND_GUST; const r = (a, b)=> a + rand() * (b - a);
  return {gap: r(G.gapMin, G.gapMax), dur: r(G.durMin, G.durMax), gain: r(G.gainMin, G.gainMax), rate: r(G.rateMin, G.rateMax), freq: r(1500, 2600), pan: r(-0.6, 0.6)};
}
function eng27PaintFort(side){ const t = hqTileEl(side); if(!t) return; paintArmorRow(t, armorRowHTML(castleArmorNow(side), 0, 0, 0)); const old = t.querySelector('.eng27-fort'); if(old) old.remove(); const h = eng27FortPipsHTML(side); if(h) t.insertAdjacentHTML('beforeend', h); }
function ui32CounterRows(c){
  if(!c) return []; const out = [], N = k=> Number(c[k]) || 0;
  const add = (ico, n, tip)=>{ if(n > 0 && tip) out.push(`<div class="ui32-ctr"><b class="kw kw-term">${ico} ${n}</b>: ${escapeHtml(tip)}</div>`); };
  if(N('water') > 0) out.push(`<div class="ui32-ctr"><b class="kw kw-term">💧</b>: ${escapeHtml(TX('ui.eng20-water-tip'))}</div>`);
  add('🔥', N('burn'), TX('ui.eng20-burn-tip', {n: N('burn')}));
  add('⏩', N('ffCounters'), TX('ui.eng23-ff-tip', {n: N('ffCounters')}));
  add('🎨', N('creativity'), creativityTip(N('creativity')));
  add('📿', N('prayerTokens'), prayerTokenTip(N('prayerTokens')));
  add('📯', N('inspTokens'), TX('ui.eng21-insp-tip', {n: N('inspTokens'), atk: c.inspired != null ? c.inspired : N('inspTokens')}));
  add('😨', N('dauntN'), TX('ui.en8-daunt-badge', {n: N('dauntN')}));
  add('🪟', N('brittle'), TX('ui.brittle-tip', {n: N('brittle')}));
  add('🗻', N('hardened'), TX('ui.focus2-hardened-tip', {n: N('hardened')})); add('💪', N('emboldened'), TX('ui.focus2-emboldened-tip', {n: N('emboldened')}));
  { const e = ((getCardDefs()[c.defId] || {}).effects) || {};
    add('🫐', sk2Val(c, 'sk2Berries'), n1BerryTip(c, sk2Val(c, 'sk2Berries')));
    add('🦝', sk2Val(c, 'sk2Scavenge'), TX('ui.sk2-scavenge-tip', {n: sk2Val(c, 'sk2Scavenge'), m: sk2ScavengeEvery(e)}));
    add('🏚️', sk2Val(c, 'sk2Salvage'), TX('ui.sk2-salvage-tip', {n: sk2Val(c, 'sk2Salvage'), m: sk2SalvageEvery(e)})); }
  { const a = N('sk1Atk'); if(a > 0) add('🔗', a, TX('ui.aura-formation-tip', {n: a})); else if(a < 0) add('🏝️', -a, TX('ui.aura-isolation-tip', {n: -a})); }
  add('🌵', N('thornsBonus'), TX('ui.ui32-ctr-thorns', {n: N('thornsBonus')}));
  return out;
}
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
function cardSeriesOf(d){
  if(!d) return '';
  if(d.series != null && d.series !== '') return /^\d+$/.test(String(d.series)) ? 'series' + d.series : String(d.series);
  if(isFactionPoolDef(d)) return 'factions';
  if(d.token || d.hero || d.test || d.cardType === 'materia' || isEasterEgg(d) || isUnattainable(d)) return '';
  return cardObtainMap(d) <= 40 ? 'series0' : '';
}
function cardSeriesChipHTML(d){ const k = cardSeriesOf(d); return k ? `<span class="cd-chip cd-series" title="${escapeAttr(TX('ui.packs4c-chip-tip'))}">${escapeHtml(cardSeriesLabel(k))}</span>` : ''; }
function cardKindLabel(k){ return k === 'baby' ? TX('ui.ui13-kind-baby') : k === 'faction' ? TX('ui.ui13-kind-faction') : TX('ui.ui13-kind-base'); }
function codexAnimalOptionsHTML(defs){
  const n = {}; Object.values(defs).forEach(d=>{ if(!d || d.test || !d.animal) return; const g = animalGroupOf(d.animal); n[g] = (n[g] || 0) + 1; });
  return Object.keys(n).sort().map(g=> `<option value="${escapeAttr(g)}" ${codexFilter.animal===g?'selected':''}>${escapeHtml(animalCap(g))} (${n[g]})</option>`).join('');
}
function cxTab(key, em, label){ const on = codexSubTab === key, l = _t(label);
  return `<button class="btn small cx-tab ${on ? 'primary' : ''}" data-codextab="${key}" aria-label="${escapeAttr(l)}" title="${escapeAttr(l)}"${on ? ' aria-current="page"' : ''}>${em}${on ? ` <span>${escapeHtml(l)}</span>` : ''}</button>`; }
function setFxLevel(l){
  try{ localStorage.setItem(FX_KEY, l); }catch(e){}
  applyFxLevel();
  try{ if(typeof battleWeather !== 'undefined' && battleWeather && !shadersEnabled()){ battleWeather.destroy(); battleWeather = null; } }catch(e){}
  try{ if(typeof ShaderM !== 'undefined' && ShaderM && !shadersEnabled() && ShaderM.destroyAll) ShaderM.destroyAll(); }catch(e){}
}
function svgPieChart(title, counts){
  const entries = Object.entries(counts).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]);
  const total = entries.reduce((s,[,v])=>s+v,0) || 1;
  const R=58, CX=64, CY=64;
  const palette = ['#6366f1','#22d3ee','#f97316','#eab308','#dc2626','#16a34a','#a855f7','#ec4899','#14b8a6','#64748b','#84cc16','#f43f5e'];
  let angle = -90;
  const toXY = a=>{ const rad=(a*Math.PI)/180; return [CX+R*Math.cos(rad), CY+R*Math.sin(rad)]; };
  const slices = entries.map(([label,count],i)=>{
    const frac = count/total;
    const start = angle, end = angle + frac*360; angle = end;
    const [x1,y1] = toXY(start), [x2,y2] = toXY(end);
    const largeArc = (end-start)>180 ? 1 : 0;
    const color = palette[i%palette.length];
    const path = frac>=0.999
      ? `M ${CX-R} ${CY} A ${R} ${R} 0 1 1 ${CX+R} ${CY} A ${R} ${R} 0 1 1 ${CX-R} ${CY} Z`
      : `M ${CX} ${CY} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${R} ${R} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
    return {path, color, label, count, pct:(frac*100).toFixed(1)};
  });
  const svg = `<svg class="pie-svg" viewBox="-6 -4 140 142" width="150" height="152" role="img" aria-label="${escapeAttr(title)}"><defs><filter id="pieShadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="4" stdDeviation="3.5" flood-color="#000" flood-opacity=".38"/></filter><radialGradient id="pieSheen" cx="38%" cy="28%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".55" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></radialGradient></defs><g filter="url(#pieShadow)">${slices.map(s=>`<path class="pie-slice" d="${s.path}" fill="${s.color}" stroke="var(--surface)" stroke-width="1"><title>${escapeHtml(s.label)}: ${s.count} (${s.pct}%)</title></path>`).join('')}</g><circle cx="${CX}" cy="${CY}" r="${R}" fill="url(#pieSheen)" pointer-events="none"/></svg>`;
  const legend = slices.map(s=>`<div class="pie-legend-row"><span class="pie-swatch" style="background:${s.color}"></span>${escapeHtml(s.label)} — ${s.count} (${s.pct}%)</div>`).join('');
  return `<div class="pie-card"><h4>${escapeHtml(title)}</h4><div class="pie-flex">${svg}<div class="pie-legend">${legend}</div></div></div>`;
}
function codexStatsBoxHTML(n, body){
  return `<div class="codex-stats ${codexStatsOpen?'is-open':''}" id="codexStatsBox">
    <div class="section-divider group-header" style="margin-top:22px;"><span class="st-label">Codex Stats</span><span class="st-sub">Breakdowns across the ${n} cards in the Codex.</span>
      <button type="button" class="btn small ${codexStatsOpen?'ghost':''}" onclick="toggleCodexStats()" aria-expanded="${codexStatsOpen}">${codexStatsOpen ? 'Hide' : '📊 Reveal stats'}</button></div>
    ${codexStatsOpen ? body : ''}
  </div>`;
}
function toggleCodexStats(){ codexStatsOpen = !codexStatsOpen; refreshCodexStats(); }
function setCodexStatsChart(v){ codexStatsChart = v; refreshCodexStats(); }
function codexLevelMode(){ try{ return localStorage.getItem(CODEX_LEVEL_KEY) === 'best' ? 'best' : 'base'; }catch(e){ return 'base'; } }
function setCodexLevelMode(m){ const v = m === 'best' ? 'best' : 'base'; try{ localStorage.setItem(CODEX_LEVEL_KEY, v); }catch(e){} return v; }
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
function wireCodexIconBar(body){
  const $ = id=> document.getElementById(id), lab = id=>{ const e = $(id); return e && e.closest('label'); };
  const n = ()=> codexNavIds.length;
  requestAnimationFrame(()=>{ const l = document.querySelector('.cx-ladder'); if(l) l.classList.toggle('has-more', l.scrollWidth > l.clientWidth + 2); });
  wireIconBar(body, {
    sort: ()=> filterSheet({title: TX('ui.uiux1b-sort'), n: n(), sections: [{nodes: [$('cxSort'), $('cxSortDir')]}]}),
    filters: ()=> { try{ track('filter_used', {screen: 'codex'}); }catch(e){} filterSheet({title: TX('ui.uiux1b-filters'), n: n(), onClear: codexClearFilters, sections: [
      {nodes: [$('cxArch'), $('cxAnimal'), $('cxPhylum'), $('cxRarity'), $('cxSeries'), $('cxSub'), $('cxMechLine')]},
      {nodes: [document.querySelector('#cxKindRow .ux-kind-chips')], cls: 'fs-kinds'}, {nodes: [$('cxSkillBtn'), $('cxSkillPanel')]}]}); },
    overflow: ()=> filterSheet({title: TX('ui.uiux1a-more'), n: n(), sections: [{nodes: window.matchMedia('(max-width:560px)').matches ? [$('cxSort'), $('cxSortDir')] : []}, {nodes: [document.querySelector('#cxKindRow .ux-cx-level'), $('cxSeparate'), $('cxGroupBy'), lab('cxShowUnseen'), lab('cxFlatById'), $('cxViewMode'), lab('cxShowTest')]}]})
  });
  body.querySelectorAll('[data-rung]').forEach(b=> b.addEventListener('click', ()=>{
    codexFilter.rarity = codexFilter.rarity === b.dataset.rung ? '' : b.dataset.rung; const sel = $('cxRarity'); if(sel){ sel.value = codexFilter.rarity; u4MarkSelect(sel); }
    codexFilterBadge(); renderCodexGrid(); }));
}
function codexKindRowHTML(){
  const k = codexFilter.kind || '', lv = codexLevelMode();
  const chip = (key, icon, label)=> `<button type="button" class="chip ux-kind ${k === key ? 'on' : ''}" data-cxkind="${key}" aria-pressed="${k === key}">${icon} ${escapeHtml(label)} <b class="ux-kind-n" data-kn="${key || 'all'}"></b></button>`;
  return `<div class="ux-cx-kinds" id="cxKindRow"><div class="ux-kind-chips" role="group" aria-label="${escapeAttr(TX('ui.ux-kind-label'))}">${chip('', '🗂️', TX('ui.ux-kind-all'))}${CODEX_KINDS.map(x=> chip(x.key, x.icon, x.label())).join('')}</div>
    <span class="ux-cx-level" role="group" aria-label="${escapeAttr(TX('ui.ux-level-label'))}" title="${escapeAttr(TX('ui.ux-level-tip'))}"><button type="button" class="chip ux-lv ${lv === 'base' ? 'on' : ''}" data-cxlevel="base" aria-pressed="${lv === 'base'}" aria-label="${escapeAttr(TX('ui.ux-level-base'))}">🌱 <span class="ux-lv-t">${escapeHtml(TX('ui.ux-level-base'))}</span></button><button type="button" class="chip ux-lv ${lv === 'best' ? 'on' : ''}" data-cxlevel="best" aria-pressed="${lv === 'best'}" aria-label="${escapeAttr(TX('ui.ux-level-best'))}">⭐ <span class="ux-lv-t">${escapeHtml(TX('ui.ux-level-best'))}</span></button></span></div>`;
}
function codexKindRowUpdate(counts, all){
  if(!document.getElementById('cxKindRow')) return;
  document.querySelectorAll('#cxKindRow [data-kn], .bw-sheet [data-kn]').forEach(b=>{ const key = b.dataset.kn, n = key === 'all' ? all : (counts[key] | 0); b.textContent = n;
    const chip = b.closest('.ux-kind'); if(chip){ chip.classList.toggle('is-empty', !n); if(!n) chip.title = TX('ui.ux-kind-empty'); else chip.removeAttribute('title'); } });
  const br = document.querySelector('[data-cxkind="bramble"]'); if(br) br.title = TX('ui.ux-kind-bramble-tip');
}
function wireCodexKindRow(){
  const row = document.getElementById('cxKindRow'); if(!row) return;
  { const chips = row.querySelector('.ux-kind-chips'), on = row.querySelector('.ux-kind.on'); if(chips && on && on !== chips.firstElementChild   && on.offsetLeft + on.offsetWidth > chips.clientWidth) chips.scrollLeft = on.offsetLeft - 8; }
  row.querySelectorAll('[data-cxkind]').forEach(b=> b.addEventListener('click', ()=>{
    const k = b.dataset.cxkind;
    if(k === 'bramble'){ bwSheetClose(); codexSubTab = 'brambles'; renderCodex(); try{ codexPageTurn('fwd'); }catch(e){} return; }
    codexFilter.kind = k; document.querySelectorAll('[data-cxkind]').forEach(x=>{ const on = x.dataset.cxkind === k; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    renderCodexGrid(); }));
  row.querySelectorAll('[data-cxlevel]').forEach(b=> b.addEventListener('click', ()=>{
    const v = setCodexLevelMode(b.dataset.cxlevel); document.querySelectorAll('[data-cxlevel]').forEach(x=>{ const on = x.dataset.cxlevel === v; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    renderCodexGrid(true); }));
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
function wireCodexGrid(groupIds){
  const fresh = sel=> [...document.querySelectorAll('#codexGrid ' + sel)].filter(el=>{ if(el._cxw) return false; el._cxw = 1; return true; });
  fresh('.cx-edit-rewards').forEach(b=> b.addEventListener('click', e=>{ e.stopPropagation(); openNodeRewardsEditor(b.getAttribute('data-map'), b.getAttribute('data-node')); }));
  fresh('[data-cxpage]').forEach(b=> b.addEventListener('click', ()=>{ codexPage = +b.dataset.cxpage; renderCodexGrid(true); const g = document.getElementById('codexToolbar'); if(g) g.scrollIntoView({block:'start', behavior: reducedMotion() ? 'auto' : 'smooth'}); }));
  fresh('[data-getall]').forEach(b=> b.addEventListener('click', ()=>{ const list = groupIds[b.dataset.getall] || []; let n = 0; list.forEach(id=>{ try{ unlockCardForPlayer(id, 'admin'); n++; }catch(e){} }); noteSighted(list); showToast(TX('toast.card-added-to-your-collection', {n, s: n===1?'':'s'}), 'ok'); renderCodexGrid(true); }));
  fresh('.codexShopLink').forEach(shopLink=> shopLink.addEventListener('click', (e)=>{ e.preventDefault(); e.stopPropagation(); switchTab('shop'); }));
}
function codexWireGridClick(gridEl){
  if(gridEl._cxClick) return; gridEl._cxClick = true;
  gridEl.addEventListener('click', e=>{ if(Date.now() - codexSwipedAt < 400) return; const t = e.target && e.target.closest && e.target.closest('.card-tile, .mat-tile'); if(t && gridEl.contains(t)) openCardDetail(t.getAttribute('data-defid'), {codex:true}); });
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
function codexSkillChoices(){ try{ const seen = new Set(); return skillBookEntries().filter(e=> e.ch === 'sk' && !e.hint).map(e=> ({key:skillFamilyId(e.key), icon:SKILL_ICON[skillFamilyId(e.key)] || e.icon, name: ['arrow', 'fireBolt', 'sleepPowder'  ].includes(skillFamilyId(e.key)) ? codexFamilyName(skillFamilyId(e.key)) : e.name})).filter(e=>{ if(seen.has(e.key)) return false; seen.add(e.key); return true; }); }catch(e){ return []; } }
function codexSkillUI(){
  const want = codexSkillsChosen(), btn = document.getElementById('cxSkillBtn'), act = document.getElementById('cxSkillActive'), panel = document.getElementById('cxSkillPanel');
  if(btn){ const b = btn.querySelector('.cx-fcount'); if(b){ b.textContent = want.length; b.hidden = !want.length; } btn.classList.toggle('primary', !!want.length); }
  if(panel && panel.dataset.built){ const on = new Set(want); panel.querySelectorAll('[data-cxskill]').forEach(c=> c.setAttribute('aria-pressed', on.has(c.dataset.cxskill))); const cl = panel.querySelector('[data-cxskillclear]'); if(cl) cl.disabled = !want.length; }
  if(act){ act.hidden = !want.length;
    act.innerHTML = want.length ? `<span>${escapeHtml(TX('ui.codex-skill-active'))}</span>${want.map(k=> `<button type="button" class="chip cx-sk-chip is-on" data-cxskilloff="${escapeAttr(k)}" aria-label="${escapeAttr(TX('ui.codex-skill-remove'))}: ${escapeAttr(skillPickName(k))}">${skillPickIcon(k)} ${escapeHtml(skillPickName(k))} <i aria-hidden="true">✕</i></button>`).join('')}<button type="button" class="btn small ghost" data-cxskillclear>${escapeHtml(TX('ui.codex-skill-clear'))}</button>` : ''; }
  codexFilterBadge();
}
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
function skillFamilyId(key){ return skillFamilies().byKey.get(key) || key; }
function cardBR(id, d){ try{ return Math.round(ratingWeightOf(d) * ratingLevelFactor(getCardLevel(id)) * 10) / 10; }catch(e){ return 0; } }
function cfSortValue(key, id, d){
  if(key === 'cost') return Number(d.cost) || 0; if(key === 'wait') return Number(d.wait) || 0; if(key === 'attack') return Number(d.attack) || 0;
  if(key === 'health') return Number(d.health) || 0; if(key === 'rarity') return RARITY_TIER_BANDS.indexOf(d.rarity || 'common');
  if(key === 'level') return cardLevelForSort(id); if(key === 'br') return cardBR(id, d); return 0;
}
function cfSortOptionsHTML(sel, extra){
  return CF_SORTS.concat(extra || []).map(([k, key])=> `<option value="${k}" ${sel===k?'selected':''}>${escapeHtml(key())}</option>`).join('');
}
function cfDirLabel(dir){ return dir === 'asc' ? '↑ ' + TX('ui.tx-low-high') : '↓ ' + TX('ui.tx-high-low'); }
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
function vs1Shelf(){ return codexViewMode === 'album' && !codexFlatById && (codexFilter.shelf === 'map' || codexFilter.shelf === 'pack') ? codexFilter.shelf : ''; }
function vs1Unfiltered(){ const f = codexFilter; return !(f.q || f.archetype || f.mechLine || f.phylum || f.animal || f.rarity || f.sub || f.series || f.kind || f.showTest || codexSkillsChosen().length); }
function vs1Shelves(defs, shelf, visible){
  const progress = loadConquestProgress(), reach = playerMapReach(), slots = new Map(), miss = new Map();
  Object.keys(defs).forEach(id=>{
    const d = defs[id];
    if(d.test || d.token || d.cardType === 'materia' || (SPELLS_SHELVED && d.cardType === 'spell') || isEasterEgg(d) || isHofVariant(d)) return;
    const seen = visible(id); if(!seen && [null, 'secret'].includes(cardObtainableFrom(d))) return;
    const sec = vs1Section(d, shelf, progress, reach); if(!sec || (!seen && !sec.place)) return;
    if(!slots.has(sec.key)) slots.set(sec.key, sec);
    if(!seen && !adminModeEnabled){ if(!miss.has(sec.key)) miss.set(sec.key, []); miss.get(sec.key).push({id:'?' + id, where:sec.where, rank:sec.rank + '|' + String(d.numericId || 0).padStart(6, '0')}); }
  });
  miss.forEach(l=> l.sort((a, b)=> a.rank.localeCompare(b.rank, undefined, {numeric:true})));
  return {slots:[...slots.values()].sort((a, b)=> cmpOrder(a.order, b.order)), miss};
}
function vs1RibbonsHTML(slots, sections, shown){
  return `<nav class="cx-ribbons" aria-label="${escapeAttr(TX('ui.codex-go-to-section'))}"><div class="cx-ribbons-in">${slots.map(s=>{ const at = sections.find(x=> x.key === s.key);
    if(!at) return '<span class="cx-rb-gap" aria-hidden="true"></span>';
    const on = shown.includes(s.key);
    return `<button type="button" class="cx-rb${on ? ' cx-rb-on' : ''}" data-ribbon="${at.page}" title="${escapeAttr(s.label)}" aria-label="${escapeAttr(s.label)}"${on ? ' aria-current="true"' : ''}><span aria-hidden="true">${escapeHtml(s.sign || '✦')}</span><b aria-hidden="true">${s.no == null ? '' : s.no}</b></button>`; }).join('')}</div></nav>`;
}
function vs1SealCue(gridEl){
  const seals = gridEl.querySelectorAll('[data-seal]'); if(!seals.length) return;
  let had = []; try{ had = JSON.parse(localStorage.getItem('bramblewood_codex_sealed_v1')) || []; }catch(e){}
  const fresh = [...seals].filter(el=> !had.includes(el.dataset.seal)); if(!fresh.length) return;
  fresh.forEach(el=>{ el.classList.add('al-seal-new'); had.push(el.dataset.seal); });
  try{ localStorage.setItem('bramblewood_codex_sealed_v1', JSON.stringify([...new Set(had)])); }catch(e){}
  try{ SoundKit.woodKnock(); }catch(e){}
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
function codexDrawAlbum(gridEl, groups, tileFor, groupIds, keepPage, slots){
  if(gridEl._cxMore){ try{ gridEl._cxMore(); }catch(e){} gridEl._cxMore = null; }
  const L = albumLayout(), pages = albumPaginate(groups, L.cols * L.rows, L.cols);
  const prev = codexAlbumState, firstId = keepPage && prev && prev.L.key !== L.key && prev.pages[codexPage] ? prev.pages[codexPage].ids[0] : null;
  if(!keepPage) codexPage = 0;
  if(firstId){ const i = pages.findIndex(p=> p.ids.includes(firstId)); if(i >= 0) codexPage = i; }
  codexAlbumState = {pages, L, tileFor, groupIds, groups, gridEl, slots};
  codexWireGridClick(gridEl); codexWireSwipe(gridEl);
  albumDraw();
}
function albumTurn(dir){
  const S = codexAlbumState; if(!S || !S.gridEl.isConnected) return;
  if(dir === 'first' || dir === 'last'){ albumGo(dir === 'first' ? 0 : S.pages.length - 1); return; }
  dir = +dir; const next = codexPage + dir * S.L.pages; if(next < 0 || next >= S.pages.length) return;
  codexLeafTurn(S.gridEl, dir, ()=>{ codexPage = next; albumDraw(); codexKeepInView(S.gridEl); });
}
function codexKeepInView(el){ try{ const r = el.getBoundingClientRect(); if(r.top < 0) el.scrollIntoView({block:'start', behavior: reducedMotion() ? 'auto' : 'smooth'}); }catch(e){} }
function codexPagerNavHTML(kind, first, per, total, sections){
  const last = Math.min(total, first + per);
  const label = last - first > 1 ? TX('ui.codex-pages-of', {n: first + 1, to: last, total}) : TX('ui.codex-page-of', {n: first + 1, total});
  const jump = sections && sections.length > 1 ? `<select class="pg-jump" data-pgjump aria-label="${escapeAttr(TX('ui.codex-go-to-section'))}"><option value="">${escapeHtml(TX('ui.codex-go-to-section'))}</option>${sections.map(s=> `<option value="${s.page}">${escapeHtml(s.label)}</option>`).join('')}</select>` : '';
  if(kind === 'album' && !jump && total <= per) return '';
  return `<div class="pg-info pg-info-${kind}"><span class="pg-of" aria-live="polite">${escapeHtml(label)}</span>${jump}</div>`;
}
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
function codexWireSwipe(el){
  if(!el || el._cxSwipe) return; el._cxSwipe = 1;
  let x0 = null, y0 = 0, t0 = 0;
  el.addEventListener('pointerdown', e=>{ if(!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return; if(e.target && e.target.closest && e.target.closest('input, select, textarea')) return; x0 = e.clientX; y0 = e.clientY; t0 = Date.now(); });
  el.addEventListener('pointercancel', ()=>{ x0 = null; });
  el.addEventListener('pointerup', e=>{ if(x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if(Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.5 && Date.now() - t0 < 900 && codexTurnFn){ codexSwipedAt = Date.now(); codexTurnFn(dx < 0 ? 1 : -1); } });
}
function bwArtFail(img){
  const f = img.nextElementSibling; img.style.display = 'none'; img.style.visibility = ''; if(f) f.style.display = 'flex';
  if(!img.isConnected) return; const n = +img.dataset.artTry || 0; img.dataset.artTry = n + 1; bwArtRetry.add(img);
  if(n < 3) setTimeout(bwArtRetryAll, 2000 * Math.pow(3, n));
}
function raidGroundOf(m){
  const def = m && (m.raidDef || m.raidBoss) || {}; if(def.ground && MAP_BATTLEFIELD_CLASS[def.ground]) return def.ground;
  const id = String(def.id || '').split(':')[0]; if(RAID_GROUND[id]) return RAID_GROUND[id];
  const t = (id + ' ' + (def.name || '')).toLowerCase();
  return /sea|ocean|drown|orca|kraken|deep|tide|reef|whale/.test(t) ? 'mabyss' : /frost|ice|glaci|snow/.test(t) ? 'm6' : /cave|troll/.test(t) ? 'm4' : /fire|ember|magma|phoenix/.test(t) ? 'm11' : 'mabyss';
}
function saveBattlefieldBgOverride(v){ try{ localStorage.setItem(BATTLEFIELD_BG_KEY, v); }catch(e){} }
function triggerSpent(t, live, trs){
  if(!live) return false;
  if(t.on === 'onSpawn' || t.on === 'onPlay' || t.on === 'onDiscard') return true;
  if(t.on === 'onReady') return (live.wait|0) <= 0;
  if(t.once){ const i = trs.filter(x=> x.on === t.on).indexOf(t); return !!(live.firedOnce && live.firedOnce['once:' + t.on + ':' + i]); }
  return false;
}
function en20RememberSpent(bopts){ try{ const lv = bopts && bopts.live; if(!lv || lv.uid == null) return false; const lc = currentCardByUidSafe(lv.uid); return !!((lc && lc.rememberSpent) || lv.rememberSpent); }catch(e){ return false; } }
function eng28DeckLeaderLive(bopts){ try{ const lv = bopts && bopts.live; if(!lv || lv.uid == null) return false;
  const c = (typeof liveEngineCardByUid === 'function' && liveEngineCardByUid(lv.uid)) || lv; return boardIsLeader(c); }catch(e){ return false; } }
function pips4Eng(m, f){ try{ const e = m.engine; return !(e && e.fieldActive) || !!f(e); }catch(err){ return true; } }
function pips4Res(m, lv, res, k){ return pips4Eng(m, e=> !!e.resourceInFight(m.players, (lv && lv.pid) || 1, res)[k]); }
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
function cp1Prog(players, pid, c, k){ try{ const eng = matchState && matchState.engine; return eng && eng.pipProgress && players ? (eng.pipProgress(players, pid, c).find(x=> x.key === k) || null) : null; }catch(err){ return null; } }
function cp1Out(k, r){ const sd = (typeof skillDefOf === 'function' && skillDefOf(k)) || {}, skill = sd.label || k;
  return {on: r.on, inl: r.on || !r.left ? undefined : '\u2212' + r.left, tip: r.on ? TX('ui.countpip1-on', {skill}) : TX('ui.countpip1-tip', {skill, n: r.left, what: TX('ui.countpip1-w-' + k)})}; }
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
function skillIntroMaps(keys){
  const defs = getCardDefs(), want = new Map(), out = {};
  keys.forEach(k=>{ const sd = SKILL_DEFS.find(x=> x.key === k) || PASSIVE_DEFS.find(x=> x.key === k); if(sd) want.set(k, sd); });
  for(const m of CONQUEST_MAPS){ if(m.reserved) continue;
    for(const n of m.nodes) for(const id of Object.keys(n.deck || {})){ const d = defs[id]; if(!d || !d.effects) continue;
      want.forEach((sd, k)=>{ if(out[k]) return; let v; try{ v = sd.get ? sd.get(d.effects) : d.effects[k]; }catch(e){} if(v !== undefined && v !== null && v !== false && v !== 0) out[k] = m; }); }
    if(Object.keys(out).length === want.size) break; }
  return out;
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
function skillBookEntries(){
  const sig = skillBookSig();
  if(skillBookMemo && skillBookMemo.sig === sig) return skillBookMemo.list;
  const list = skillBookEntriesNow(); skillBookMemo = {sig, list}; return list;
}
function skillBookEntriesNow(){
  const met = skillBookSeen(), shown = p=> p.label && !p.retired && !p.eng35Rider   && !skillHiddenNow(p.key) && (adminModeEnabled || met.has(p.key));
  const list = PASSIVE_DEFS.filter(shown).concat(SKILL_DEFS.filter(s=> shown(s) && !PASSIVE_DEFS.some(p=> p.key === s.key))).sort((a, b)=> a.label.localeCompare(b.label));
  const ic = k=> SKILL_ICON[k] ? SKILL_ICON[k] + ' ' : '';
  const out = list.map(p=>{ let txt = ''; try{ txt = skillText(p, p.kind === 'number' && !p.blankOk   ? 1 : true, {}); }catch(e){ try{ txt = p.desc(1); }catch(_){ txt = ''; } }
    const ans = (SKILL_COUNTERS[p.key]||[]).map(k=>{ const pd = PASSIVE_DEFS.find(x=> x.key===k); return pd ? `${ic(k)}${escapeHtml(pd.label)}` : escapeHtml(SKILL_COUNTER_EXTRA[k] || k); });
    if(p.codexNote) txt += ' ' + p.codexNote;
    { const cx = typeof SKILL_CODEX_NOTE !== 'undefined' && SKILL_CODEX_NOTE[p.key]; if(cx) txt += ' ' + cx(); }
    return {ch:'sk', key:p.key, icon:(ZONE_SK[p.key] && zoneSignHTML(ZONE_SK[p.key][0])) || SKILL_ICON[p.key] || '✨', name:p.label, legendary:!!p.legendary  , html:keywordizeHTML(escapeHtml(txt)), ans:ans.join(', '),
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
  { const zn = Object.keys(EQ_KIND_NAME).filter(k=> k !== 'scorch').map(k=>{ const sk = Object.keys(ZONE_SK).find(x=> ZONE_SK[x][0] === k), n = zoneN0(k); if(!(adminModeEnabled || coachSeen.has('zone-' + k) || (sk && met.has(sk)))) return null;
      const full = ZONE_LOOK[k] || sk ? zoneRule(k, n) : EQ_FLOOR_RULE[k]({n}), p = sk && PASSIVE_DEFS.find(x=> x.key === sk);
      const txt = full + (['fragile', 'spikes', 'acidSlime', 'web', 'puddle', 'poison', 'lava', 'mud', 'deepWater'].includes(k) ? ' ' + TX('ui.zones2-flyers') : '') + (p ? ' ' + TX('ui.zones2-from', {skill: p.label}) : '') + (k === 'curse' ? ' ' + TX('ui.zones2-curse') + ': ' + TX('ui.zones2-curse-what') : '');
      return {ch:'zn', key:'zone-' + k, icon:zoneSignHTML(k) || EQ_FLOOR_ICON[k], name:EQ_KIND_NAME[k](), html:keywordizeHTML(escapeHtml(txt)), ans:'', find:(EQ_KIND_NAME[k]() + ' ' + txt).toLowerCase()}; }).filter(Boolean).sort((a, b)=> a.name.localeCompare(b.name));
    if(zn.length) out.push({ch:'zn', key:'zone-life', icon:'⏳', name:TX('ui.zones2-life'), html:escapeHtml(TX('ui.zones2-about')), ans:'', find:(TX('ui.zones2-life') + ' ' + TX('ui.zones2-about')).toLowerCase()}, ...zn); }
  const pr = loadConquestProgress(), rows = new Map();
  CONQUEST_MAPS.filter(m=> !m.reserved && !m.endless && (adminModeEnabled || isMapUnlocked(m, pr))).forEach(m=> m.nodes.forEach(n=>{ if(n.kind === 'tutorial') return;
    let r = null; try{ r = fightRules(m.id, n); }catch(e){} fieldConditionRows(r).forEach(row=>{ if(!rows.has(row.key) && (adminModeEnabled || fieldRowState(row.key) !== 'unknown')) rows.set(row.key, row); }); }));
  [...rows.values()].sort((a, b)=> a.name.localeCompare(b.name)).forEach(row=> out.push({ch:'fx', key:row.key, icon:row.icon, name:row.name, html:keywordizeHTML(escapeHtml(row.text + (row.codex ? ' ' + row.codex : '')))  , ans:'', find:(row.name + ' ' + row.text).toLowerCase()}));
  plannedSkillEntries().forEach(e=> out.push(e));
  return out;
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
function skillFirstMaps(){
  let sig = ''; try{ sig = Object.keys(liveCards).length + ':' + Object.keys(liveDeletes).length; }catch(e){}
  if(skillFirstMapMemo && skillFirstMapMemo.sig === sig) return skillFirstMapMemo.map;
  const out = {};
  try{ const src = Object.assign({}, CARD_DEFS_BASELINE, liveCards); Object.keys(liveDeletes || {}).forEach(id=>{ delete src[id]; });
    Object.values(src).forEach(d=>{ if(!d || d.token || d.test || d.hero || d.hallOfFame || isUnattainable(d)) return; const e = d.effects || {}; let om = null;
      Object.keys(e).forEach(k=>{ if(k === 'triggers' || !skillValOn(e[k])) return; if(om == null) om = cardObtainMap(d); if(out[k] == null || om < out[k]) out[k] = om; }); }); }catch(e){}
  skillFirstMapMemo = {sig, map: out}; return out;
}
function mapFocusKeys(n){ const c = mapFocusCfg && mapFocusCfg[n]; return (Array.isArray(c) ? c : MAP_FOCUS_SKILLS[n] || []).slice(0, 3); }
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
function bookKindOf(e){
  if(e.ch !== 'sk' || e.hint) return null;
  try{ const groups = ['damage', 'heal', 'status', 'defense', 'summon', 'movement', 'cards', 'resources', 'daynight', 'tide'].map(skillAggregateOf).filter(Boolean), keys = skillFamilyKeys(e.key);
    const named = groups.find(a=> a.re.test(e.name)); if(named) return named;
    const M = skillAggregateMembers(); return groups.find(a=> keys.some(k=> M[a.id].skills.has(k))) || null; }catch(_){ return null; }
}
function skillDetailsHTML(S){
  const e = S.e, defs = getCardDefs(), kind = bookKindOf(e);
  const chips = list=> list.map(x=> `<button type="button" class="chip sd-chip" data-bkopen="${escapeAttr(x.key)}">${x.icon} ${skillNameHTML(x.key, x.name)}</button>`).join('');
  const skTx = pre=>{ const k = pre + e.key; if(!skTextHas(k)) return '';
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
function renderSkillBook(body){
  body.innerHTML = `<div class="bk${adminModeEnabled ? ' is-admin' : ''}${adminModeEnabled && skillMapsShown ? ' has-skm' : ''}" id="bkWrap">
    <div class="bk-bar">
      <div class="sk-filter bk-filter"><input data-text-filter type="search" id="skFilterInput" placeholder="${escapeAttr(TX('ui.book-filter'))}" aria-label="${escapeAttr(TX('ui.book-filter'))}" autocomplete="off" value="${escapeAttr(skillCodexQuery)}"><small id="skFilterCount" aria-live="polite"></small></div>
      <div class="bk-pager" id="bkPager"></div><div class="bk-az" id="bkAz"></div></div>${adminModeEnabled ? `<button type="button" class="btn small bk-maps-toggle${skillMapsShown ? ' is-on' : ''}" id="bkMapsBtn" aria-pressed="${skillMapsShown}" title="${escapeAttr(TX('ui.ui52-skill-maps-tip'))}" aria-label="${escapeAttr(TX('ui.ui52-skill-maps-tip'))}">🗺️</button>` : ''}
    ${adminModeEnabled ? `<div class="bk-skm-row"${skillMapsShown ? '' : ' hidden'}><button type="button" class="btn small" id="bkSkMapBtn" title="${escapeAttr(TX('ui.skmap1-btn'))}" aria-label="${escapeAttr(TX('ui.skmap1-btn'))}">📋</button></div>` : ''}<div class="bk-book" id="bkBook"></div></div>`; 
  const all = skillBookEntries();
  codexBookState = {all, entries:null, pages:null, items:null, L:null};
  { const mb = body.querySelector('#bkMapsBtn'); if(mb) mb.addEventListener('click', ()=>{ skillMapsShown = !skillMapsShown; mb.classList.toggle('is-on', skillMapsShown); mb.setAttribute('aria-pressed', skillMapsShown); const sr = body.querySelector('.bk-skm-row'); if(sr) sr.hidden = !skillMapsShown; document.getElementById('bkWrap').classList.toggle('has-skm', skillMapsShown); bookBuild(true); }); }
  { const sb = body.querySelector('#bkSkMapBtn'); if(sb) sb.addEventListener('click', openSkillsByMap); }
  const inp = body.querySelector('#skFilterInput'); let t = null;
  inp.addEventListener('input', ()=>{ clearTimeout(t); t = setTimeout(()=>{ skillCodexQuery = inp.value; uiStickySave('skills', {q: inp.value}); skillBookPage = 0; bookBuild(); }, 120); });
  codexWireSwipe(document.getElementById('bkBook'));
  bookBuild(true);
}
function bookTurn(dir){
  const S = codexBookState, book = document.getElementById('bkBook'); if(!S || !book || !S.pages) return;
  if(dir === 'first' || dir === 'last'){ bookGo(dir === 'first' ? 0 : S.pages.length - 1); return; }
  dir = +dir; const next = skillBookPage + dir * S.L.pages; if(next < 0 || next >= S.pages.length) return;
  codexLeafTurn(book, dir, ()=>{ skillBookPage = next; bookDraw(); });
}
function mcxScrollHTML(m, S, open){
  const num = mapNumberOf(m.id), f = mcxFights(m, S.pr);
  return `<article class="mx-scroll map-theme-${escapeAttr(m.id)}${open ? ' is-open' : ''}" data-mxs="m:${escapeAttr(m.id)}"><button type="button" class="mx-roll" aria-expanded="${!!open}">
    <span class="mx-thumb" aria-hidden="true">${m.icon}</span><span class="mx-t"><b>${escapeHtml(m.name)}</b><small>${escapeHtml(m.sub ? TX('ui.ui54-side') : TX('ui.pg-map-n', {n: num ?? '?'}))} · ${escapeHtml(TX('ui.ui54-cleared', {n: f.done, total: f.n}))}</small></span><i class="mx-rod" aria-hidden="true"></i></button>
    <div class="mx-fold"><div class="mx-in">${open ? mcxMapBody(m, S) : ''}</div></div></article>`;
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
  const facts = (bn ? `<li><span>${escapeHtml(_t(bossWordOf(bn, m.id) || 'Boss'))}</span><b>${beaten || adminModeEnabled ? `${bn.icon || '👑'} ${escapeHtml(bn.name || '')}` : '?'}</b></li>` : '') + (un ? `<li><span>${escapeHtml(TX('ui.ui54-opens', {name: un}))}</span></li>` : '');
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
function referenceHTML(){
  return `
  ${skillsByMapHTML()}
  <div class="panel"><h2>📚 Ability &amp; Trigger Reference</h2><p class="panel-sub">Every keyword, preset, trigger, and action the card editor can use — kept in sync automatically, since the editor reads from this same list.</p></div>
  <!-- 2026-09-30: Rarity picked up a real gameplay effect alongside its cosmetic tile-ring color
       -- a per-card copy limit in a built deck (see RARITY_MAX_COPIES/maxCopiesForRarity). This
       panel's copy used to say "purely cosmetic... doesn't affect gameplay," which is no longer
       true, so it's rewritten here and each entry now shows its actual cap. Starter/Quest/
       Quest-Unique are called out as aliasing their base tier's limit rather than getting their
       own row, matching how maxCopiesForRarity treats them. -->
  <div class="panel"><h3 class="ref-heading">Rarity</h3><p class="panel-sub">Sets the ring color around a card's tile everywhere it's shown (Codex, hand, board), AND caps how many copies of that card can go in one built deck — shown below each tier. Starter aliases Common's cap, Quest aliases Uncommon's, Quest-Unique aliases Unique's.</p>
    <div class="ref-grid">${RARITY_DEFS.filter(r=> !r.derived  ).map(r=>{ const [a,b]=rarityStops(r.key); const cap=maxCopiesForRarity(r.key); return `<div class="ref-card" style="display:flex; align-items:center; gap:10px;"><span style="flex-shrink:0; width:20px; height:20px; border-radius:50%; background:linear-gradient(135deg, ${a}, ${b}); border:1px solid var(--surface-border);"></span><b style="margin:0; flex:1;">${r.label}</b><span class="panel-sub" style="margin:0;">max ${cap}/deck</span></div>`; }).join('')}
  </div></div>
  <!-- Splash Effect (2026-09-19, open-items #107): its own reference panel now that it's an
       independent field from Rarity rather than a slot inside it — see the SPLASH_EFFECT_DEFS/
       fSplashEffect comments for the full split-out writeup. -->
  <div class="panel"><h3 class="ref-heading">Splash Effect</h3><p class="panel-sub">An independent print-variant layered on top of a card's Rarity — a card can be both Rare and Foil, for example. Also purely cosmetic.</p>
    <div class="ref-grid">${SPLASH_EFFECT_DEFS.filter(s=>s.key!=='none').map(s=>{ const [a,b]=s.gradient; return `<div class="ref-card" style="display:flex; align-items:center; gap:10px;"><span style="flex-shrink:0; width:20px; height:20px; border-radius:50%; background:linear-gradient(135deg, ${a}, ${b}); border:1px solid var(--surface-border);"></span><b style="margin:0;">${s.label}</b></div>`; }).join('')}
  </div></div>
  <!-- 2026-09-22, explicit correction ("On Death: Spawn is NOT a passive ability... the only
       thing I imagine that is not really passive is Rally, Expose, Paralyse, Reload... etc."):
       every SKILL_DEFS/PASSIVE_DEFS entry already carries its own category:'evergreen'|'passive'
       tag (evergreen = a bundled trigger+action shorthand the generic Custom Triggers system could
       build by hand; passive = a modifier woven directly into core combat math with no generic-
       trigger equivalent) -- but this single shared heading used to lump BOTH categories under one
       "Passive abilities" label regardless of tag, which is exactly what made an evergreen skill
       like On Death: Spawn read as "passive" here. Split into two panels driven by that same
       category field instead of re-tagging entries individually. -->
  <div class="panel"><h3 class="ref-heading">Elemental Damage Types</h3><p class="panel-sub">A card's Element (set on the main form) drives its Resist/Weakness math — and each of the five below has its own signature status, one clean skill per element, all still fully independent "+ Add Skill" entries (nothing here is automatic; a Cold card doesn't get Frozen for free, it has to carry the Freeze skill too). Poison and Decay are the two exceptions — see the two cards after this list for what makes them different.</p><div class="ref-grid">${ELEMENTAL_STATUS_MAP.map(e=>`<div class="ref-card"><span class="kind">${e.dmgType}</span><b>${e.icon} ${e.statusLabel}</b><p>${e.desc}</p></div>`).join('')}
    <div class="ref-card"><span class="kind">venomous (element)</span><b>☠ Damage → Poison stacks</b><p>Unlike the other four, a Venomous-element attack is automatic and deterministic, not a chance roll: its ENTIRE damage number converts into Poison stacks on the target instead of landing as HP loss that instant — the stacks tick for real damage at the start of the next round instead (see the Venomous passive skill below for a card that stacks extra Poison on top of this). A hit that reaches the bramble instead of a card always deals its normal, unconverted damage.</p></div>
    <div class="ref-card"><span class="kind">decay (element)</span><b>🦠 Damage + Attack drain</b><p>A Decay-element attack deals its normal HP damage AND reduces the target's own Attack by that same amount (floored at 0) — both happen on every landed hit, automatically. Like Venomous, a hit that reaches the bramble instead of a card deals normal, unconverted damage.</p></div>
  </div></div>
  <div class="panel"><h3 class="ref-heading">Evergreen abilities (the "+ Add Skill" list)</h3><p class="panel-sub">A bundled trigger + action shorthand — the same thing you could build by hand with Custom Triggers, just packaged as one named skill with fewer clicks.</p><div class="ref-grid">${SKILL_DEFS.filter(p=>p.category==='evergreen' && !p.retired).map(p=>`<div class="ref-card"><span class="kind">Evergreen</span><b>${p.label}</b><p>${p.desc(p.kind==='number'?'N':(p.kind==='twoNumber'?['N','N']:(p.kind==='cardCount'?['','N']:'N')))}</p>${p.longDesc ? `<p class="ref-long">${p.longDesc}</p>` : ''}</div>`).join('')}
  </div></div>
  <div class="panel"><h3 class="ref-heading">Passive abilities (the "+ Add Skill" list)</h3><p class="panel-sub">A modifier woven directly into core combat math — always active while the card is in play, with no generic Custom Trigger equivalent.</p><div class="ref-grid">${SKILL_DEFS.filter(p=>p.category!=='evergreen' && !p.retired).map(p=>`<div class="ref-card"><span class="kind">Skill</span><b>${p.label}</b><p>${p.desc(p.kind==='number'?'N':(p.kind==='twoNumber'?['N','N']:(p.kind==='cardCount'?['','N']:'N')))}</p>${p.longDesc ? `<p class="ref-long">${p.longDesc}</p>` : ''}</div>`).join('')}
    <div class="ref-card"><span class="kind">Passive</span><b>Lumber Given (Bounty)</b><p>Its owner gains this much Lumber when it is played, and the opponent gains the same when it dies. Set on the main form.</p></div>
  </div></div>
  <div class="panel"><h3 class="ref-heading">Resistance &amp; Weaknesses</h3><p class="panel-sub">Its own dedicated area on the card form (2026-09-16) — a Resistance box and a Weakness box, side by side, separate from the "+ Add Skill" list. Each can hold any number of match-keys: a damage type, an archetype/type-tag the attacker belongs to, or another ability the attacker has.</p><div class="ref-grid">
    <div class="ref-card"><span class="kind">Resistance</span><b>Resistance</b><p>Takes half damage (min 1) from anything matching an entry in this box.</p></div>
    <div class="ref-card"><span class="kind">Weakness</span><b>Weakness</b><p>Takes DOUBLE damage from anything matching an entry in this box — the mirror of Resistance, same matching rules. Putting the same match-key in both boxes multiplies out to a net 1x (self-cancelling).</p></div>
  </div></div>
  <div class="panel"><h3 class="ref-heading">Triggers — the "On" half of a custom trigger</h3><div class="ref-grid">${TRIGGER_DEFS.filter(t=> !t.retired).map(t=>`<div class="ref-card"><span class="kind">Trigger</span><b>${trigLeadIcon({on: t.key})} ${t.label}</b><p>Fires ${t.desc}.</p></div>`).join('')}</div></div>
  <div class="panel"><h3 class="ref-heading">Actions — the "Do" half of a custom trigger</h3><div class="ref-grid">${[{label:TX('ui.act-gain'), desc:TX('ui.act-gain-desc')}, {label:TX('ui.act-grant'), desc:TX('ui.act-grant-desc')}, ...ACTION_DEFS.filter(a=> !a.retired && !GRANT_ACTS[a.key])].map(a=>`<div class="ref-card"><span class="kind">Action</span><b>${a.label}</b><p>${a.desc}</p></div>`).join('')}</div></div>
  <div class="panel"><h3 class="ref-heading">New zones &amp; resources</h3><div class="ref-grid">
    <div class="ref-card"><span class="kind">Zone</span><b>🌫 Removal Zone</b><p>Cards here can't be drawn again. Each card sent here gives its owner 1 Echo 🕯️; a Remember card here returns to the board once you have enough Echoes.</p></div>
    <div class="ref-card"><span class="kind">Resource</span><b>🕊️ Grace</b><p>A second currency. On Emerge/Ready → Gain Grace generates it; Grace Cost spends it.</p></div>
    <div class="ref-card mech-devilry-swatch"><span class="kind">Resource</span><b>😈 Devilry — ★ Dark Points</b><p>A third currency, mirroring Grace exactly. Its abilities show in a dark, blood-red box. 😈 marks the Devilry archetype itself; ★ is the resource symbol — you'll see it on any card with a "Gain Dark Points" ability, and in the HUD. Discarding a Devilry-line card (imps, demons, and other Devilry units) grants a bonus +1 Dark Point on top of its normal discard yield.</p></div>
    <div class="ref-card"><span class="kind">Resource</span><b>🪨 Stone</b><p>Dormant for now — discarding a card no longer grants it (see Lumber). Only a card's own "Gain stone" custom trigger can produce any; the HUD pill only appears while one is in play.</p></div>
    <div class="ref-card"><span class="kind">Resource</span><b>🪵 Lumber</b><p>Earned by pitching ANY card from hand (Structure or not) — the basic discard resource. Also the fuel the Refine action consumes.</p></div>
    <div class="ref-card"><span class="kind">Resource</span><b>✨ Elemental Energy</b><p>The advanced resource — not pitchable directly. Only the Refine action produces it, by consuming 1 Lumber per proc (pair Refine with the Every Turn trigger).</p></div>
    <div class="ref-card"><span class="kind">Metadata</span><b>Archetype</b><p>Optionally Grace (Ecclesia), Exile (Scrapper), or Devilry — unlocks that line's cost field and color treatment.</p></div>
    <div class="ref-card"><span class="kind">Metadata</span><b>Type Tags</b><p>Freeform-ish labels (animal type, geography, and Structure) — shown on hover, matched by name-based synergy triggers. A card with no "Structure" tag is a Unit.</p></div>
  </div></div>
  `;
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
function deletedTileHTML(t){
  const d = t.deletedSnapshot;
  const when = t.deletedAt ? new Date(t.deletedAt).toLocaleString() : '';
  return `<div class="card-tile" style="cursor:default;">
    <div class="ico">${d.icon||'❔'}</div>
    ${nmHTML(d.name||t.id)}
    <div class="stats"><span class="atk${(Number(d.attack)||0) <= 0 ? ' is-atk-zero' : ''}"><i class="sg">⚔</i>${d.attack||0}</span><span class="hp"><i class="sg">❤</i>${d.health||1}</span></div>
    <div style="font-size:10px; color:var(--ink-muted); text-align:center; margin-top:4px;">${when}</div>
    <button class="btn small primary" style="width:100%; margin-top:6px;" data-restore="${t.id}">♻ Restore</button>
  </div>`;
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
function resolveLazyOrigin(o){
  if(!o || o.lazyFrom == null || o.x != null) return o;
  const el = boardCardEl(o.lazyFrom), r = el && el.getBoundingClientRect(); if(!r || !r.width) return null;
  return Object.assign({}, o, {x: r.left + r.width/2, y: r.top + r.height/2});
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
function addCardStats(add){
  if(!add || !Object.keys(add).length) return;
  const store = loadCardStats();
  Object.keys(add).forEach(id=>{ const a = add[id], cur = Array.isArray(store[id]) ? store[id].slice() : [];
    for(let i = 0; i < a.length; i++) cur[i] = (Number(cur[i]) || 0) + (Number(a[i]) || 0);
    store[id] = cardStatsTrim(cur); });
  try{ localStorage.setItem(CARD_STATS_KEY, JSON.stringify(store)); }catch(e){}
}
function cardRecordHTML(defId){
  const r = loadCardStats()[defId]; if(!Array.isArray(r) || !r.some(x=> x > 0)) return '';
  const tiles = CARD_STATS_FIELDS.map((f, i)=> (r[i] > 0) ? `<div class="cd-rec" title="${escapeAttr(f.label)}"><b>${Number(r[i]).toLocaleString('en-US')}</b><small>${f.icon} ${escapeHtml(f.label)}</small></div>` : '').join('');
  return `<div class="cd-record"><h3>Your record</h3><div class="cd-rec-grid">${tiles}</div></div>`;
}
function card2MaxLevel(id){
  const b = copyBaseDef(id); if(!b) return 0;
  if(adminModeEnabled) return cardMaxLevel(b) === 10 ? LIMIT_BREAK_LEVEL : cardMaxLevel(b);
  if(b.token) return cardBaseLevel(b);
  return (myCardCopies[id] || []).filter(Boolean).reduce((m, c)=> Math.max(m, copyLevel(id, c)), getCardLevel(id));
}
function card2LevelsHTML(v){
  if(v.kind !== 'card' || !(v.hi > v.lo)) return '';
  let out = ''; for(let L = v.lo; L <= v.hi; L++) out += `<button type="button" data-cdlv="${L}" aria-pressed="${L === v.level}" aria-label="${escapeAttr(TX('ui.nf-copy-level', {n: L}))}">${L}</button>`;
  return `<div class="c2-levels" role="group" aria-label="${escapeAttr(TX('ui.card2-levels'))}"><span aria-hidden="true">${escapeHtml(TX('ui.card2-levels'))}</span>${out}</div>`;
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
function ceBindMapChips(box){ if(box && !box._ceBound){ box._ceBound = 1; box.addEventListener('click', e=>{ const b = e.target.closest('[data-ui52-map]'); if(b) pk1OpenMapCards(b.dataset.ui52Map); }); } }
function cardOtherMapsHTML(list){
  return list.map(o=>{ const m = mpMapById(o.loc); if(!m) return '';
    return `<button type="button" class="btn small ghost ui52-first-map is-also" data-ui52-map="${escapeAttr(m.id)}" title="${escapeAttr(TX('ui.maplist1-also-tip'))}">${escapeHtml(TX('ui.pg-map-n', {n: o.n}))} · ${escapeHtml((m.icon ? m.icon + ' ' : '') + m.name)}${o.kind ? ' (' + escapeHtml(TX(o.kind === 'side' ? 'ui.maplist1-side' : 'ui.maplist1-special')) + ')' : ''}</button>`; }).join('');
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
  { const tk = row.querySelector('[data-t="tileKind"]'); if(tk) t.kind = tk.value; const tl = row.querySelector('[data-t="tileLife"]'); if(tl && tl.value) t.rounds = Number(tl.value) || tl.value; }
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
  if(aDef.fields.includes('tileLife')) html += `<select data-t="tileLife" data-i="${i}" title="${escapeAttr(TX('ui.zones2-life'))}" aria-label="${escapeAttr(TX('ui.zones2-life'))}"><option value="">–</option>${ZONE_LIVES.map(l=> `<option value="${l}" ${String(t.rounds) === String(l) ? 'selected' : ''}>${escapeHtml(zoneLifeText(l))}</option>`).join('')}</select>`;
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
function rewardCountSpan(n){
  return `<span class="reward-count" data-target="${n}">+${n}</span>`;
}
function currencyShown(k){ if(k === 'blossoms') return blossomsShown();   return !(k === 'kroon' && KROONI_RETIRED && !(typeof adminModeEnabled !== 'undefined' && adminModeEnabled)); }
function saveClaimedAchievements(){ try{ localStorage.setItem('bramblewood_arena_achievements', JSON.stringify(Array.from(myClaimedAchievements))); }catch(e){} }
function achievementRewardChipsHTML(reward, achvId){
  return Object.keys(reward).map(kind=>{
    const meta = CURRENCY_META[kind]; if(!meta) return '';
    return `<span class="hud-pill forge-cur-${kind}">${meta.glyph} +${reward[kind]}</span>`;
  }).join('') + cos2AchvChipsHTML(achvId);
}
function achievementFactionCards(achvId){ try{ return (FACTION_REWARD_TRACK.achievements || {})[achvId] | 0; }catch(e){ return 0; } }
function ui36AchvCards(){ try{ const o = JSON.parse(localStorage.getItem(UI36_CARDS_KEY) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; }catch(e){ return {}; } }
function ui36AchvCardCount(def){ return achievementFactionCards(def.id) + (Array.isArray(def.cardIds) ? def.cardIds.length : 0); }
function achvRewardKinds(def){ return Object.keys(def.reward).concat(ui36AchvCardCount(def) ? ['cards'] : [], cos2AchvChipsHTML(def.id) ? ['cosmetics'] : []); }
function achvRewardName(kind){ return kind === 'cards' || kind === 'cosmetics' ? TX('ui.achv2-' + kind) : _t((CURRENCY_META[kind] || {}).label || kind); }
function packsOpen(){ return isSignedIn() || !BW.signIn; }
async function sync2ReadBeforeSpend(ids){
  try{ if(!(sbClient && isSignedIn() && cloudSyncSettled() && cloudCopiesColumn !== false && copyModelReady && ids && ids.length)) return;
    const read = sync2BeforePush(ids).catch(()=> false); let late = true;
    await Promise.race([read.then(()=>{ late = false; }), new Promise(r=> setTimeout(r, SYNC2_SPEND_WAIT_MS))]);
    if(late) read.then(ok=>{ if(ok && typeof cloudPushCardLevels === 'function') cloudPushCardLevels(); }); }catch(e){}
}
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
async function gsiMountButton(host, onDone, onError, onStart){
  if(host && !sbClient) await cloudLib();
  if(!host || !sbClient) return false;
  let g; try{ g = await gsiLoad(); }catch(e){ return false; }
  try{
    const raw = gsiRandomNonce(), hashed = await gsiSha256Hex(raw);
    g.accounts.id.initialize({client_id: GOOGLE_CLIENT_ID, nonce: hashed, callback: async resp=>{ onStart && onStart();   try{ await gsiHandleCredential(resp, raw); onDone && onDone(); }catch(err){ onError && onError(err); } }});
    host.innerHTML = ''; g.accounts.id.renderButton(host, {type: 'standard', theme: 'outline', size: 'large', text: 'signin_with', shape: 'pill', logo_alignment: 'left', width: Math.max(200, Math.min(400, Math.round(host.getBoundingClientRect().width) || 320))});
    return true;
  }catch(e){ return false; }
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
function closeAuthGateModal(){
  const overlay = document.getElementById('authGateOverlay');
  if(!overlay) return;
  overlay.hidden = true;
  overlay.innerHTML = '';
  authGatePendingAction = null;
}
function rankForRating(rating){
  const r = Number(rating); const zz = isFinite(r) ? (r - RANK_MEAN) / RANK_SD : 0;
  let tierIdx = RANK_Z_EDGES.findIndex(e=> zz < e);
  if(tierIdx === -1) tierIdx = RANK_Z_EDGES.length;
  const bandWidth = 0.75;
  const lo = tierIdx===0 ? RANK_Z_EDGES[0]-bandWidth : RANK_Z_EDGES[tierIdx-1];
  const hi = tierIdx===RANK_Z_EDGES.length ? RANK_Z_EDGES[RANK_Z_EDGES.length-1]+bandWidth : RANK_Z_EDGES[tierIdx];
  const frac = Math.min(0.999, Math.max(0, (zz-lo)/(hi-lo)));
  const sub = Math.min(5, Math.floor(frac*5)+1);
  const tier = RANK_TIERS[tierIdx];
  return {tier, tierIndex:tierIdx, sub, label:`${tier} ${sub}`};
}
function econPayAll(src, obj){ const o = {}; Object.keys(obj || {}).forEach(k=>{ o[k] = typeof obj[k] === 'number' && ECON_HALVED_KINDS.indexOf(k) >= 0 ? econPay(src, k, obj[k]) : obj[k]; }); return o; }
function blossomsOpen(){ try{ return res3ForgeTabOpen('castles'); }catch(e){ return true; } }
function blossomLossPay(winPay, dealt, maxHp){ if(!(dealt > 0) || !(maxHp > 0) || !(winPay > 0)) return 0; return Math.max(1, Math.round(winPay * BRAMBLE_LOSS_SHARE * Math.min(1, dealt / maxHp))); }
function staminaLockedBy(where){ const i = STAMINA_ORDER.indexOf(where); for(let j = 0; j < i; j++){ const w = STAMINA_ORDER[j]; if(placeStamina(w) < STAMINA_PLACES[w].costs.length) return w; } return null; }
function staminaCost(where){ const P = STAMINA_PLACES[where], k = placeStamina(where); return P && P.costs[k] ? P.costs[k] : null; }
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
function energyClears(){ try{ return (loadConquestProgress().completed||[]).filter(id=> !/:tutorial2?$/.test(id)).length; }catch(e){ return 0; } }
function energyUpgradesBought(){ try{ return Math.max(0, Math.min(ENERGY_UPGRADE_MAX, parseInt(localStorage.getItem(ENERGY_UPGRADES_KEY)||'0', 10) || 0)); }catch(e){ return 0; } }
function energyUpgradesReady(){ return Math.max(0, energyMarksEarned() - energyUpgradesBought()); }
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
function useEnergyCapsule(){ if(energyCapsules() < 1) return false; addEnergyCapsules(-1); const st = settleEnergy(); st.current += ENERGY_CAPSULE_AMOUNT; saveEnergyState(st); return true; }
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
function closeEnergyPanel(){ const p = document.getElementById('energyPanel'); if(p) p.remove(); document.removeEventListener('pointerdown', closeEnergyPanelOutside, true); }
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
function formatEnergyCountdown(ms){
  const total = Math.ceil(ms/1000);
  const m = Math.floor(total/60), sec = total%60;
  return `${m}:${String(sec).padStart(2,'0')}`;
}
function msUntilNextRaidPointTick(){
  const RM = raidTicketModel(); if(!RM) return null; settleRaidPoints();
  return RM.nextTicketIn(raidTicketBox(), Date.now(), {cap: RAID_POINTS_MAX, regenMs: RAID_POINTS_REGEN_MS});
}
function formatRaidPointCountdown(ms){
  const totalMin = Math.ceil(ms/60000);
  const h = Math.floor(totalMin/60), m = totalMin%60;
  return h>0 ? `${h}h ${m}m` : `${m}m`;
}
function spendRaidPoint(cost){
  const RM = raidTicketModel(); settleRaidPoints();
  if(!RM){ if(myCurrencies.raidPoints < cost) return false; myCurrencies.raidPoints -= cost; saveCurrencies(); return true; }
  const s = RM.spendTickets(raidTicketBox(), cost, Date.now(), {cap: RAID_POINTS_MAX, regenMs: RAID_POINTS_REGEN_MS});
  if(!s) return false;
  storeRaidTicketBox(s);
  return true;
}
function saveCardPrestige(){ try{ invalidateCardDefs(); }catch(e){} try{ localStorage.setItem('bramblewood_arena_prestige', JSON.stringify(myCardPrestige)); }catch(e){} }
function nextPrestigeTier(defId){
  const cur = getCardPrestige(defId);
  return cur<PRESTIGE_TIERS.length ? PRESTIGE_TIERS[cur] : null;
}
function prestigeUpCard(defId){
  const tier = nextPrestigeTier(defId);
  if(!tier || getCardLevel(defId)<10 || !canAffordPrestige(defId)) return false;
  myCurrencies.dust -= tier.cost.dust; myCurrencies.gold -= tier.cost.gold; saveCurrencies();
  myCardPrestige[defId] = getCardPrestige(defId)+1; saveCardPrestige();
  return true;
}
function saveHatchlings(){ try{ localStorage.setItem('bramblewood_hatchlings_v1', JSON.stringify([...hatchlingIds()])); }catch(e){} try{ invalidateCardDefs(); }catch(e){} }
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
function rarityLessonPick(){
  const defs = getCardDefs(); let n = 0, best = null, bestI = -1;
  const floor = RARITY_TIER_BANDS.indexOf('veryrare');
  myUnlockedCardIds.forEach(id=>{ const d = defs[id]; if(!d || d.token || d.test || d.hero || d.cardType === 'materia') return; n++;
    const i = RARITY_TIER_BANDS.indexOf(d.rarity || 'common'); if(i >= floor && i > bestI){ best = d; bestI = i; } });
  return n > RARITY_LESSON_MIN_CARDS && best ? best : null;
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
function saveLockedReceivedCardIds(){ try{ localStorage.setItem('bramblewood_arena_locked_received', JSON.stringify(Array.from(myLockedReceivedCardIds))); }catch(e){} }
function ownsShiny(id){ return (myCardCopies[id]||[]).some(c=> c && c.shiny); }
function copyIndexByUid(id, uid){ const a = myCardCopies[id] || []; if(uid){ const i = a.findIndex(c=> c && c.uid === uid); if(i >= 0) return i; } return bestCopyIdx(id); }
function copyByUid(id, uid){ const i = copyIndexByUid(id, uid); return i >= 0 ? myCardCopies[id][i] : null; }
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
function copiesBeyondCap(owned, cap){ return Math.max(0, (owned | 0) - Math.max(1, cap | 0)); }
function fuseAllCountFor(id, cap){ if(isFactionPoolDef(getCardDefs()[id])) return 0;   const a = myCardCopies[id] || []; return Math.min(copySpareIdx(id).length, copiesBeyondCap(a.length, cap)); }
function copyFinishClass(d, copy){
  const p3 = p3WornFinish(d, copy); if(p3) return p3;
  if(!copy || !copy.foil) return '';
  return copy.finish && copy.finish !== 'auto' ? 'is-holo holo-' + copy.finish + (copy.finish === 'cosmos' ? ' holo-starlight' : '') : holoClass(d);
}
function copyTreatmentBonus(d, copy){
  let b = 0; copy = copy || {};
  if(copy.foil){ const f = copy.finish && copy.finish !== 'auto' ? copy.finish : ((holoClass(d).match(/holo-(\w+)/) || [])[1] || 'rainbow'); b += FINISH_BONUS[f] || 1; }
  if(copy.shiny) b += 1;
  if(copy.skin) b += 1;
  if(d && d.artExtended) b += 1;
  return b;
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
function setTestRule(k, on){
  const s = testRulesStored(); s[k] = !!on; try{ localStorage.setItem('bramblewood_test_rules_v1', JSON.stringify(s)); }catch(e){}
  syncTestRules();
  try{ const r = TEST_RULE_DEFS.find(x=> x.key === k); showToast(`${r ? r.icon + ' ' + r.name : k} (test) ${testRuleOn(k) ? 'on' : 'off'}.`, 'ok'); }catch(e){}
  try{ if(typeof matchState !== 'undefined' && matchState && typeof renderHUD === 'function') renderHUD(); }catch(e){}
}
function isEventCard(d){ return !!(d && (/^event/.test(d.rarity||'') || (d.source && d.source.kind==='event'))); }
function isQuestOrBaseCard(d){ if(!d) return false; const r = d.rarity || ''; return r === 'starter' || r === 'quest' || r === 'questunique' || d.basic || cardSourceOf(d).kind === 'base' || (d.source && (d.source.kind==='quest' || d.source.kind==='map')); }
function isBaseLevelCapped(d){ if(!d || d.hero || d.token) return false; const r = d.rarity || ''; return r === 'starter' || !!d.basic || !!d.tutorial || cardSourceOf(d).kind === 'base'; }
function levelUpMats(currentLevel, defId){
  const k = levelCostTierMult(defId), to = (currentLevel||0) + 1, out = {};
  if(k >= LEVEL_COST_MULT.epic && to >= 7) out['tempering-stone'] = 1;
  if(k >= LEVEL_COST_MULT.mythic && to === 10) out['dragon-scale'] = 1;
  return out;
}
function levelUpCostRaw(currentLevel, defId){
  if((currentLevel||0) <= 0 && typeof MATERIA_MOTE !== 'undefined') return {dust: MATERIA_MOTE.dust, gold: MATERIA_MOTE.gold, mote:true};
  const L = Math.max(1, Math.min(9, currentLevel||0)), k = levelCostMult(defId), dust = FORGE_STEP_DUST[L];
  return {dust: Math.round(dust * k), gold: Math.round(dust * 2 / 3 * k)};
}
function forgeSpentOn(defId, toLevel){ const d = forgeBaseDef(defId), from = cardBaseLevel(d); let dust = 0, gold = 0; for(let L = from; L < Math.min(10, toLevel); L++){ const c = levelUpCostRaw(L, defId); dust += c.dust; gold += c.gold; } if(toLevel > 10){ const lb = forgeSpentOn(defId, 10); dust += lb.dust * LIMIT_BREAK_COST_MULT; gold += lb.gold * LIMIT_BREAK_COST_MULT; } return {dust, gold}; }
function duplicateValue(defId){ const full = forgeSpentOn(defId, 10), n = DUPLICATE_DIVISOR[cardRarityTier(forgeBaseDef(defId))] || 18.75; return {dust: Math.round(full.dust / n), gold: Math.round(full.gold / n)}; }
function spareCopyIndex(id, uid){ if(!copyModelOn()) return -1; copyModelSync(id); const s = copySpareIdx(id, uid ? copyIndexByUid(id, uid) : -1); return s.length ? s[0] : -1; }
function noteDuplicateFed(id){ myDupsFed[id] = (myDupsFed[id]|0) + 1; try{ localStorage.setItem(DUPS_FED_KEY, JSON.stringify(myDupsFed)); }catch(e){} }
function forgeCopyLevel(defId, uid){ if(copyModelOn() && (myCardCopies[defId] || []).length){ copyModelSync(defId); return copyLevel(defId, copyByUid(defId, uid)); } return getCardLevel(defId); }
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
function spendForgeCredit(defId, used, uid){
  const c = forgeCreditOf(defId); myForgeCredit[defId] = {dust: Math.max(0, c.dust - (used.dust||0)), gold: Math.max(0, c.gold - (used.gold||0))}; if(!myForgeCredit[defId].dust && !myForgeCredit[defId].gold) delete myForgeCredit[defId]; saveForgeCredit(); }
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
function forgeTierFor(defId, toLevel){
  if(adminModeEnabled) return 0;
  const d = getCardDefs()[defId] || {}, band = RARITY_TIER_BANDS.indexOf(d.rarity || 'common');
  const need = FORGE_TIERS.find(x=> x.cap >= Math.min(10, toLevel) && RARITY_TIER_BANDS.indexOf(x.upTo) >= band);
  return need && need.tier > forgeTier() ? need.tier : 0;
}
function forgeUpgradeHTML(){
  const cur = forgeTierInfo(), next = FORGE_TIERS[cur.tier], c = canUpgradeForge();
  const rarName = k=> ((RARITY_DEFS.find(r=> r.key===k)||{}).label || k);
  return `<div class="forge-upgrade" role="group" aria-label="Forge upgrade">
    ${
''}
    <div class="fu-now" title="${escapeAttr(cur.name + ': tempers to Lv ' + cur.cap + ', cards up to ' + rarName(cur.upTo))}"><b>🏭 Forge</b> <small>Tier ${cur.tier}</small></div>
    ${next ? `<div class="fu-next"><span>Next: <b>${escapeHtml(next.name)}</b>, <span>${escapeHtml(TX('ui.fg3-tier-gain', {n: next.cap, rarity: rarName(next.upTo)}))}</span></span>
      ${c.why === 'map' ? `<span class="fu-gate">🗺️ ${mapLockText(next.map, `Opens at Map ${next.map}`)  }</span>` : ''}
      <button type="button" class="btn small primary" id="forgeUpgradeBtn" ${c.ok ? '' : 'aria-disabled="true"'}>⬆️ Upgrade the Forge${btnCostHTML(Object.assign({}, next.cost, next.metal ? {metal: next.metal} : {})  , next.strange ? [{icon: matIconHTML('strange-materia', {size: 'sm', tap: false}), need:next.strange, have:ownedCount('strange-materia'), label:strangeMateriaSourceText()}] : [])}</button></div>` : `<div class="fu-next"><span>Fully upgraded. 🔥</span></div>`}
    ${adminModeEnabled ? `<button type="button" class="btn small ghost" id="forgeTierEditBtn">✏️ Edit tier prices</button>` : ''}
  </div>`;
}
function rollCastleDrop(mapId, node){
  const map = CONQUEST_MAPS.find(m=> m.id === mapId); if(!map || !node) return null;
  const home = map.sub ? map.parent : map.id, k = baseKind(node.kind || 'skirmish');
  if(Math.random() >= (CASTLE_DROP_CHANCE[k] || 0)) return null;
  const owned = ownedDropCastles(), pool = Object.values(CHARACTER_DEFS).filter(ch=> ch && ch.drop && ch.drop.map === home); if(!pool.length) return null;
  const fresh = pool.filter(ch=> !owned.has(ch.id)), pick = (fresh.length ? fresh : pool)[Math.floor(Math.random() * (fresh.length || pool.length))];
  return {id: pick.id, kind: grantDropCastle(pick.id)};
}
function rollPackCastle(){
  if(Math.random() >= 0.03) return null;
  const pr = loadConquestProgress(), pool = Object.values(CHARACTER_DEFS).filter(ch=>{ if(!ch || !ch.drop) return false; const m = CONQUEST_MAPS.find(x=> x.id === ch.drop.map); return m && isMapUnlocked(m, pr); });
  if(!pool.length) return null; const pick = pool[Math.floor(Math.random() * pool.length)];
  return {id: pick.id, kind: grantDropCastle(pick.id)};
}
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
function deckMiniChartsHTML(counts){
  const defs = getCardDefs(), XS = ['0','1','2','3','4+'], bin = v=> Math.min(4, Math.max(0, v|0));
  const cost = [0,0,0,0,0], wait = [0,0,0,0,0], atkSum = [0,0,0,0,0];
  Object.entries(counts||{}).forEach(([id, n])=>{ const d = defs[id]; if(!d || !(n>0)) return; cost[bin(d.cost||0)] += n; wait[bin(d.wait||0)] += n; atkSum[bin(d.wait||0)] += (d.attack||0)*n; });
  const avgAtk = atkSum.map((a, i)=> wait[i] ? a / wait[i] : 0);
  const W = 170, H = 74, P = {l:16, r:6, t:8, b:16}, iw = W - P.l - P.r, ih = H - P.t - P.b;
  const x = i=> P.l + (i + 0.5) * iw / XS.length, y = (v, max)=> P.t + ih - (max ? v / max : 0) * ih;
  const axis = XS.map((t, i)=> `<text x="${x(i)}" y="${H-4}" text-anchor="middle">${t}</text>`).join('') + `<line x1="${P.l}" x2="${W-P.r}" y1="${P.t+ih}" y2="${P.t+ih}" class="ax"/>`;
  const m1 = Math.max(1, ...cost, ...wait);
  const line = (vals, cls)=> `<polyline class="${cls}" points="${vals.map((v, i)=> `${x(i).toFixed(1)},${y(v, m1).toFixed(1)}`).join(' ')}"/>` + vals.map((v, i)=> `<circle class="${cls}" cx="${x(i).toFixed(1)}" cy="${y(v, m1).toFixed(1)}" r="2.6"><title>${v} card${v===1?'':'s'}</title></circle>`).join('');
  const m2 = Math.max(1, ...avgAtk), bw = iw / XS.length * 0.56;
  const bars = avgAtk.map((v, i)=> `<rect class="atk" x="${(x(i) - bw/2).toFixed(1)}" y="${y(v, m2).toFixed(1)}" width="${bw.toFixed(1)}" height="${(P.t + ih - y(v, m2)).toFixed(1)}" rx="2"><title>Wait ${XS[i]}: ${wait[i]} card${wait[i]===1?'':'s'}, avg attack ${v.toFixed(1)}</title></rect>`).join('');
  return `<figure class="dt-chart"><figcaption><i class="sw cost"></i>Cost <i class="sw wait"></i>Wait <small>cards per value</small></figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Cards by cost and by wait">${axis}${line(cost, 'cost')}${line(wait, 'wait')}</svg></figure>
    <figure class="dt-chart"><figcaption><i class="sw atk"></i>Attack by Wait <small>average</small></figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Average attack at each wait">${axis}${bars}</svg></figure>`;
}
function ed2Watch(){
  const head = document.getElementById('deckHeroBanner'), view = document.getElementById('view-deck');
  ed2Mini();
  if(ed2IO) ed2IO.disconnect();
  if(head && window.IntersectionObserver){ ed2IO = new IntersectionObserver(([e])=>{ const s = document.querySelector('#view-deck .de-deck'); if(s) s.classList.toggle('is-stuck', !e.isIntersecting && e.boundingClientRect.top < 0); }); ed2IO.observe((n=> n && n.getClientRects().length ? n : head)(document.getElementById('ed2Head'))); }
  if(view) u3WireChipPeek(view, '#deckSwapBtn, #deckAllBtn, #deckListBtn, #deckDeleteBtn, .ed2-lead, [data-deck-stats]');
}
function deckHeroBannerHTML(){
  const defs = getCardDefs();
  const castle = CHARACTER_DEFS[myCharacterId] || Object.values(CHARACTER_DEFS)[0];
  const leader = myLeaderId && defs[myLeaderId];
  const active = (myDecks||[]).find(d=> d.id===activeDeckId) || {};
  const d = {counts: myDeckCounts||{}, characterId: myCharacterId, leaderId: myLeaderId};
  const sig = deckSignature(d), total = deckTotal(d.counts), lvl = mainDeckLevel(d.counts, myLeaderId);
  const castleTile = matchCastleTileHTML(castle, castle ? castle.health : 30, castle ? castle.health : 30, 'preview', '');
  const leaderTile = leader ? cardTileHTML(leader, {inPlay:true, size:'full'  }) : `<span class="dt-empty-leader">👑<small>Tap to choose</small></span>`;
  const hero = (d.counts[HERO_ID] > 0 && typeof myHero !== 'undefined' && myHero) ? myHero : null;
  const info = `${total}/${DECK_SIZE} cards · Battle rating ${lvl} · ${castle ? escapeAttr(castle.name) : 'Bramble'} ${castle ? castle.health : 30} HP${leader ? ' · Leader ' + escapeAttr(leader.name) : ''}`;
  return `<div class="deck-top${deckStatsOn ? ' is-stats' : ''}" id="deckHeroBanner">
    <div class="dt-smear" aria-hidden="true"><div class="l">${castleTile}</div>${leader ? `<div class="r">${cardTileHTML(leader, {inPlay:true})}</div>` : ''}</div>
    <div class="dt-pair">
      <button type="button" class="dt-slot" data-loadout="castle" title="${escapeAttr((castle ? castle.name : 'Bramble') + ' · ' + (castle ? castle.health : 30) + ' HP — choose your bramble')}" aria-label="${escapeAttr((castle ? castle.name : 'Bramble') + ' · ' + (castle ? castle.health : 30) + ' HP — choose your bramble')}"><span class="dt-tile">${castleTile}</span><span class="dt-cap"><b>${escapeHtml(castle ? castle.name : '—')}</b></span><span class="dt-change">Change</span></button>
      <button type="button" class="dt-slot" data-loadout="leader" title="${escapeAttr(leader ? leader.name + ' — choose your leader' : 'Choose your leader')}" aria-label="${escapeAttr(leader ? leader.name + ' — choose your leader' : 'Choose your leader')}"><span class="dt-tile">${leaderTile}</span><span class="dt-cap"><b>${leader ? escapeHtml(leader.name) : 'No leader'}</b></span><span class="dt-change">${leader ? 'Change' : 'Choose'}</span></button>
    </div>
    <div class="dt-info">
      <h2 class="dt-name" tabindex="0" role="button" title="Rename this deck" aria-label="Deck name: ${escapeAttr(active.name || 'My deck')}. Click to rename" data-rename-deck="${escapeAttr(active.id || '')}">${escapeHtml(active.name || 'My deck')}<span class="dt-edit" aria-hidden="true">✎</span></h2>
      <div class="dt-name-row"><button type="button" class="dt-info-tip dt-stats-btn" data-deck-stats aria-pressed="${deckStatsOn}" title="${escapeAttr(TX('ui.deck2-stats'))}" aria-label="${escapeAttr(TX('ui.deck2-stats'))}">📊 <span class="ed2-txt">${escapeHtml(TX('ui.deck2-stats'))}</span></button>${total!==DECK_SIZE ? `<span class="dt-short">⚠ ${total}/${DECK_SIZE} cards</span>` : ''}</div>
      ${deckStatsOn ? `<div class="dt-stats-sec"><div class="dt-name-row"><button type="button" class="dt-info-tip" title="${info}" aria-label="Deck details: ${info}" data-deckinfo="${info}">ℹ️ Details</button></div>
      <div class="ds-arch">${sig.archetypes.length ? sig.archetypes.map(a=> `<span class="ds-arch-chip">${escapeHtml(a)}</span>`).join('') : '<span class="ds-arch-chip is-mixed">Mixed</span>'}</div>
      <div class="dt-stats">
        <span><b>${sig.avgAtk}</b><small>⚔ avg attack</small></span>
        <span><b>${sig.avgHp}</b><small>❤ avg health</small></span>
        <span><b>${sig.avgCost}</b><small>🪵 avg cost</small></span>
      </div>
      <details class="dt-charts-fold" open><summary>📊 ${escapeHtml(TX('ui.rel2-charts'))}</summary><div class="dt-charts">${deckMiniChartsHTML(d.counts)}</div></details>${''  }</div>` : ''}
      ${hero ? `<div class="dt-hero">🦸 <b>${escapeHtml(hero.name)}</b> rides with this deck · Lv ${heroLevelOf(hero).level}</div>` : ''}
    </div>
    <div class="ed2-head" id="ed2Head"></div>
  </div>`;
}
function refreshDeckHeroBanner(){
  const el = document.getElementById('deckHeroBanner');
  if(!el) return;
  el.outerHTML = deckHeroBannerHTML();
  wireDeckTop();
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
function characterPickerHTML(){
  return `<div class="char-picker">${Object.values(CHARACTER_DEFS).map(ch=>`
    <div class="char-card ${ch.id===myCharacterId?'selected':''}" data-charid="${ch.id}">
      ${cardTileHTML(ch, {isCastle:true, magnetic:true, extraClass:'castle-picker-tile'})}
      <div class="desc">${characterDescHTML(ch)}</div>
    </div>`).join('')}</div>`;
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
function wireBramblesTab(body){
  if(!body) return;
  const save = ()=>{ uiStickySave('brambles', brambleFilter); renderBrambleGrid(); };
  const s = body.querySelector('#brSearch'); if(s){ let t = null; s.addEventListener('input', ()=>{ brambleFilter.q = s.value; clearTimeout(t); t = setTimeout(save, 100); }); }
  [['brFx', 'fx'], ['brOwn', 'own'], ['brSort', 'sort']].forEach(([id, k])=>{ const el = body.querySelector('#' + id); if(el) el.addEventListener('change', ()=>{ brambleFilter[k] = el.value; save(); }); });
  body.querySelectorAll('[data-brorigin]').forEach(b=> b.addEventListener('click', ()=>{ brambleFilter.origin = b.dataset.brorigin;
    body.querySelectorAll('[data-brorigin]').forEach(x=>{ const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); save(); }));
  u4WireToggles(body.querySelector('.ux2-br-bar'));
  renderBrambleGrid();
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
function nextDeckSlotStep(){ const n = deckSlotsOwned(); return DECK_SLOT_STEPS.find(s=> s.slot === n + 1) || null; }
function deckSlotMapGate(step){ if(!step || !step.map || adminModeEnabled) return null; const m = mainConquestMaps().find(x=> mapNumberOf(x.id) === step.map); return m && conquestMapCleared(m.id) ? null : step.map; }
function deckSlotPanelHTML(where){
  const n = deckSlotsOwned(), used = myDecks.length, st = nextDeckSlotStep(), gate = deckSlotMapGate(st);
  if(where === 'camp' && !st) return '';
  const pips = Array.from({length: Math.max(n, DECK_SLOT_STEPS[DECK_SLOT_STEPS.length - 1].slot)}, (_, i)=> `<i class="${i < used ? 'is-used' : i < n ? 'on' : ''}"></i>`).join('');
  return `<section class="deck-slot-panel ${where === 'camp' ? 'is-camp' : ''}" id="${where === 'camp' ? 'campDeckSlots' : 'tavernDeckSlots'}" aria-label="${escapeAttr(TX('ui.ui4-slots-title'))}">
    <h3>🗂 ${escapeHtml(TX('ui.ui4-slots-title'))} <b>${used}/${n}</b></h3>${where === 'camp' && st && !gate ? neWalletHTML(['dust', 'gold']) : ''  }
    <div class="wp-stam-row"><span class="wp-stam-pips ds-slot-pips" role="img" ${where === 'camp' ? 'hidden' : ''} aria-label="${escapeAttr(TX('ui.ui4-slots-aria', {used, n}))}">${pips}</span>
    ${!st ? `<small>${escapeHtml(TX('ui.ui4-slots-full'))}</small>` : gate ? `<small>${escapeHtml(TX('ui.ui4-slots-gate', {slot: st.slot, map: gate}))}</small>`
      : `<button type="button" class="btn small" data-deck-slot-buy="${where}" ${deckSlotAffordable(st) ? '' : 'aria-disabled="true"'}>${escapeHtml(TX('ui.ui4-slots-buy', {slot: st.slot}))}${btnCostHTML(st.cost)}</button>`}</div></section>`;
}
function neEmptySlotsHTML(){
  const free = adminModeEnabled ? 1 : Math.max(0, deckSlotsOwned() - myDecks.length); if(!free) return '';
  return Array.from({length: free}, (_, i)=> `<button type="button" class="dmp-btn ne-slot ${neSlotJustOpened && i === free - 1 ? 'is-new' : ''}" data-ne-slot="1" aria-label="${escapeAttr(TX('ui.ne-slot-empty'))}"><span class="ne-slot-case" aria-hidden="true"><i class="ne-slot-stitch"></i><span class="ne-slot-clasp"></span></span><span class="ne-slot-txt"><b>${escapeHtml(TX('ui.ne-slot-empty'))}</b><small>${escapeHtml(TX('ui.ne-slot-tap'))}</small></span></button>`).join('');
}
function deckSlotDenied(btn){
  if(deckSlotFree()) return false;
  try{ if(btn) denyShake(btn); }catch(e){}
  { const n = deckSlotsOwned(); showToast(n === 1 ? TX('toast.ui4-slot-needed-1') : TX('toast.ui4-slot-needed', {n}), 'warn'); }
  const p = document.getElementById('campDeckSlots'); if(p){ p.classList.remove('is-ping'); void p.offsetWidth; p.classList.add('is-ping'); try{ p.scrollIntoView({block:'nearest', behavior: reducedMotion() ? 'auto' : 'smooth'}); }catch(e){} }
  return true;
}
function deleteDeck(id){
  if(myDecks.length<=1) return false;
  const idx = myDecks.findIndex(x=>x.id===id);
  if(idx<0) return false;
  myDecks.splice(idx,1);
  try{ deckSyncTomb(id); }catch(e){}
  saveMyDecks();
  if(mainDeckId===id) setMainDeck(myDecks[0].id);
  if(activeDeckId===id) switchActiveDeck(mainDeckId || myDecks[0].id);
  return true;
}
function heroXpBarHTML(h){
  const st = heroXpState(h); if(st.max) return '';
  const s = st.sec, f = st.fill, pct = (n, of)=> of > 0 ? Math.max(0, Math.min(100, n / of * 100)).toFixed(1) : '0', r = n=> Math.floor(n + 1e-9);
  const rule = TX('ui.sx-xp-rule', {n: Math.round((1 - HERO_XP_EITHER_BATTLE) * 100)});
  const seg = (k, w, title, inner)=> `<span class="hx-seg hx-${k}" style="flex:${w} 1 0" title="${escapeAttr(title)}">${inner}</span>`;
  const bar = seg('battle', s.battle, TX('ui.sx-xp-battle', {n: r(f.battle), max: s.battle}), `<span class="hx-fill" style="width:${pct(f.battle, s.battle)}%"></span><i aria-hidden="true">⚔</i>`)
    + seg('materia', s.materia, TX('ui.sx-xp-materia', {n: r(f.materia), max: s.materia}), `<span class="hx-fill" style="width:${pct(f.materia, s.materia)}%"></span><i aria-hidden="true">💎</i>`)
    + seg('either', s.either, TX('ui.sx-xp-either', {n: r(f.eitherM + f.eitherB), max: s.either, m: r(f.eitherM), b: r(f.eitherB)}),
      `<span class="hx-fill hx-fm" style="width:${pct(f.eitherM, s.either)}%"></span><span class="hx-fill hx-fb" style="left:${pct(f.eitherM, s.either)}%; width:${pct(f.eitherB, s.either)}%"></span><i aria-hidden="true">⚔/💎</i>`);
  const wait = [st.wait.battle >= 1 ? TX('ui.sx-xp-wait-battle', {n: r(st.wait.battle)}) : '', st.wait.materia >= 1 ? TX('ui.sx-xp-wait-materia', {n: r(st.wait.materia)}) : ''].filter(Boolean);
  return `<span class="hero-xp3" role="progressbar" aria-valuemin="0" aria-valuemax="${s.need}" aria-valuenow="${r(st.into)}" aria-label="${escapeAttr(rule)}" title="${escapeAttr(rule)}">${bar}</span>`
    + `<small class="hx-num">${r(st.into)} / ${s.need} XP</small>` + (wait.length ? `<small class="hx-wait">${wait.map(escapeHtml).join(' · ')}</small>` : '');
}
function heroPointsForLevel(L){ return (L-1) + 3*Math.floor(L/10); }
function heroNextRarity(L){ const n = HERO_RARITY_STEPS.find(([at])=> at > L); return n ? {level:n[0], rarity:n[1]} : null; }
function statKeyFor(side, defId){ return side + '|' + defId; }
function gemFuse(kind){ if(gemFuseProblem(kind)) return null; if(!socketPay(GEM_FUSE_COST)) return null;
  const st = materiaStore(); st[kind] -= 2; st[kind + '2'] = (st[kind + '2'] || 0) + 1; saveMateria(); return {kind, into: kind + '2'}; }
function socketCost(d, what){ const t = ((typeof UPGRADE_COSTS !== 'undefined' && UPGRADE_COSTS.materiaSocket) || {})[socketRankOf(d)], c = t && t[what];
  return {dust: c ? Math.max(0, c.dust|0) : 0, gold: c ? Math.max(0, c.gold|0) : 0}; }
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
function encodeDeckCode(d){
  const payload = { n: (d.name||'Deck').slice(0,40), c: d.characterId||'castle', l: d.leaderId||null, d: Object.assign({}, d.counts||{}) };
  return DECK_CODE_PREFIX + b64EncodeUnicode(JSON.stringify(payload));
}
function decodeDeckCode(str){
  const raw = (str||'').trim();
  if(!raw) return {ok:false, reason:'Empty code.'};
  if(!raw.startsWith(DECK_CODE_PREFIX)) return {ok:false, reason:'Not a Bramblewood deck code (missing the "'+DECK_CODE_PREFIX+'" prefix).'};
  let payload;
  try{ payload = JSON.parse(b64DecodeUnicode(raw.slice(DECK_CODE_PREFIX.length))); }
  catch(e){ return {ok:false, reason:'Could not read that code — it looks corrupted or truncated.'}; }
  if(!payload || typeof payload!=='object') return {ok:false, reason:'Could not read that code — it looks corrupted or truncated.'};
  const warnings = [];
  const defs = getCardDefs();
  const characterId = (payload.c && CHARACTER_DEFS[payload.c]) ? payload.c : (warnings.push('Unknown bramble — defaulted to the starting bramble.'), 'castle');
  let leaderId = null;
  if(payload.l){
    if(defs[payload.l]) leaderId = payload.l;
    else warnings.push('The Leader card in this code no longer exists — imported with no Leader.');
  }
  const counts = {};
  let droppedCards = 0;
  Object.keys(payload.d||{}).forEach(id=>{
    const n = Math.max(0, Math.min(60, Math.round(Number(payload.d[id])||0)));
    if(n<=0) return;
    if(!defs[id]){ droppedCards++; return; }
    counts[id] = n;
  });
  if(droppedCards>0) warnings.push(`${droppedCards} card${droppedCards===1?'':'s'} in this code no longer exist${droppedCards===1?'s':''} and were skipped.`);
  const name = (typeof payload.n==='string' && payload.n.trim()) ? payload.n.trim().slice(0,40) : 'Imported Deck';
  return {ok:true, deck:{name, characterId, leaderId, counts}, warnings};
}
function renderPlayerSubTab(body){
  const defs = getCardDefs();
  const archetypes = [...new Set(getDraftableIds().flatMap(id=>archetypesOf(defs[id])))].sort();
  body.innerHTML = `
    <div class="panel deckbuilder-panel">
      ${deckHeroBannerHTML()}
      ${''  }
      <div class="de-deck">
      <div class="deck-count-row"><p class="panel-sub deck-count-line"><span id="myDeckSizeBadge">${deckSizeBadgeHTML(myDeckCounts)}</span></p><span class="ed2-mini" id="ed2Mini"></span><button type="button" class="btn small" id="deckSwapBtn" aria-label="${escapeAttr(TX('ui.deck2-suggest'))}" title="${escapeAttr(TX('ui.deck2-suggest'))}">⇄ <span class="ed2-txt">${escapeHtml(TX('ui.deck2-suggest'))}</span></button><button type="button" class="btn small ghost" id="deckAllBtn" aria-pressed="false" aria-label="${escapeAttr(TX('ui.editor-whole-deck'))}" title="${escapeAttr(TX('ui.editor-whole-deck'))}">▾</button>${deckDraftOn ? deckSaveBarHTML() : ''}</div>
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
function saveDungeonRun(run){ try{ localStorage.setItem(DUNGEON_RUN_KEY, JSON.stringify(run)); }catch(e){} }
function clearDungeonRun(){ try{ localStorage.removeItem(DUNGEON_RUN_KEY); }catch(e){} }
function dungeonDeckCount(run){ return Object.values(run.deckCounts).reduce((a,b)=>a+b, 0); }
function cancelLiveRankedQueue(){
  liveQueueing = false; pollLiveQueue.fails = 0;
  if(liveQueuePollTimer){ clearTimeout(liveQueuePollTimer); liveQueuePollTimer = null; }
  if(sbClient) sbClient.rpc('cancel_ranked_queue', {}).then(()=>{}, ()=>{});
  renderArenaSubTabIfOpen();
}
function liveKnownDeck(deck){ const defs = getCardDefs(), out = {}; Object.keys(deck || {}).forEach(id=>{ const n = Math.min(DECK_SIZE, Math.floor(Number(deck[id]) || 0)); if(Object.prototype.hasOwnProperty.call(defs, id) && n > 0) out[id] = n; }); return out; }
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
function liveMatchChannel(matchId){
  if(!sbClient) return null;
  const ch = sbClient.channel('live-match-'+matchId, {config:{broadcast:{self:false}}});
  ch.on('broadcast', {event:'intent'}, ({payload})=>{ replayLiveIntent(netClean(payload)); });
  ch.on('broadcast', {event:'state'}, ({payload})=>{ applyLiveStateSnapshot(netClean(payload)); });
  ch.on('broadcast', {event:'abandon'}, ()=>{ handlePeerAbandoned(); });
  ch.on('broadcast', {event:'emote'}, ({payload})=>{ const m = matchState; if(m && m.mode === 'liveRanked') castleEmoteIn(m.liveMySeat === 1 ? 'B' : 'A', netClean(payload)); });
  ch.on('broadcast', {event:'look'}, ({payload})=>{ p3RivalLookIn(payload); });
  ch.subscribe(st=>{ if(st === 'SUBSCRIBED') p3SendLook(ch, false); });
  return ch;
}
function sendLiveIntent(intent){
  if(!liveMatchSub) return;
  if(matchState && matchState.liveNetSeat === 2) intent = Object.assign({}, intent, {fromSeat: 2});
  liveMatchSub.send({type:'broadcast', event:'intent', payload: intent});
}
function broadcastLiveState(){
  const m = matchState;
  if(!m || m.mode!=='liveRanked' || m.liveRole!=='host' || !liveMatchSub) return;
  liveMatchSub.send({type:'broadcast', event:'state', payload: {
    players: m.players, stats: m.stats, log: m.log, round: m.round,
    active: m.active, turnDone: m.turnDone, over: m.over, winner: m.winner, deckTotals: m.deckTotals,
  }});
}
function handlePeerAbandoned(){
  const m = matchState;
  if(!m || m.mode!=='liveRanked' || m.over) return;
  showToast(TX('dialog.your-opponent-left-the-match'), 'warn');
  cleanupLiveMatch();
  matchState = null;
  renderPlay(); duelAfter();
}
function leaveLiveMatch(){
  const m = matchState;
  if(m && m.mode==='liveRanked' && !m.over){
    if(liveMatchSub) liveMatchSub.send({type:'broadcast', event:'abandon', payload:{}});
    if(sbClient && m.liveMatchId && !m.duel) (m.liveDisputeAt && !m.liveReported ? liveDisputeSend(m) : sbClient.rpc('abandon_live_match', {p_match_id: m.liveMatchId})).then(()=>{}, ()=>{});
  }
  cleanupLiveMatch();
}
function liveReportAnswer(m, d, again){
  if(d.status === 'waiting'){
    m.liveResultNote = again ? null : 'waiting';
    if(!again){ liveReportCancel(); liveReportTimer = setTimeout(()=>{ liveReportTimer = null; if(!matchState || matchState === m) liveReportResult(m, true); }, LIVE_REPORT_RETRY_MS); }
  } else {
    m.liveResultNote = d.note || null;
    const mine = (m.liveNetSeat || m.liveMySeat)===1 ? d.player1_rating : d.player2_rating;
    if(mine != null && isFinite(Number(mine))) liveTakeRating(m, Number(mine));
    else if(d.already && d.winner_id && sbClient && cloudUserId) return sbClient.from('profiles').select('rating').eq('id', cloudUserId).maybeSingle()
      .then(({data})=>{ if(data && data.rating != null && isFinite(Number(data.rating))) liveTakeRating(m, Number(data.rating)); liveResultRefresh(m); }, ()=>{});
  }
  liveResultRefresh(m);
}
function liveTakeRating(m, r){
  if(m.liveRankAfter) return;
  m.liveRatingDelta = Math.round(r - myRating); myRating = r; saveRatingLocal(); m.liveRankAfter = rankForRating(myRating);
}
function liveResultRefresh(m){ try{ const el = matchState === m && document.querySelector('.winloss-card .live-result'); if(el) el.outerHTML = liveResultHTML(m); }catch(e){} }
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
function liveDisputeSend(m){
  m.liveReported = true; liveReportCancel();
  return sbClient.rpc('dispute_live_match', {p_match_id: m.liveMatchId}).then(r=> r.error && rpcMissing(r.error)
    ? sbClient.rpc('report_live_match_result_v2', {p_match_id: m.liveMatchId, p_winner_id: null}) : r)
    .then(r=> r && !r.error ? r.data : null, ()=> null);
}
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
function liveRowToGhost(mode, r){
  const base = {owner: r.owner_id, name: r.display_name || 'Player', avatar: r.avatar || null, stage: r.stage, at: Date.parse(r.recorded_at)||0, source:'player'};
  return mode==='pvp' ? Object.assign(base, {deck: (r.payload||{}).deck || {}, rating: (r.payload||{}).rating, deckLevel: (r.payload||{}).deckLevel, format: (r.payload||{}).format || undefined  }) : Object.assign({}, r.payload||{}, base);
}
function dialogueReadMs(text){ return Math.round(Math.min(DIALOGUE_READ_MAX_MS, Math.max(1800, 1000 + String(text||'').length * 55)) * dialogueSpeedMul()); }
function dlgHeld(){ stackSync(); return stackBusy(); }
function speakerFor(who){
  if(DIALOGUE_SPEAKERS[who]) return DIALOGUE_SPEAKERS[who];
  const defs = getCardDefs(), w = String(who||'').trim(), lw = w.toLowerCase();
  const id = defs[w] ? w : defs[lw] ? lw : Object.keys(defs).find(k=> (defs[k].name||'').toLowerCase() === lw);
  return id ? {name: defs[id].name, card: id, icon: defs[id].icon || '💬'} : {name: w || '…', icon:'💬'};
}
function factionVoice(){ const f = loadFactionChoice(); return f === 'hummingbirds' ? 'aurelia' : f === 'otters' ? 'shieldback' : (Math.random() < 0.5 ? 'shieldback' : 'aurelia'); }
function playFactionWarning(text){ const id = 'warn:' + text.slice(0, 24); DIALOGUES[id] = {lines:[{who:factionVoice(), text}]}; return playDialogue(id); }
function storyStageRun(script){ const out = []; for(const l of (script && script.lines) || []){ if(l.options || l.act || l.goto || l.label) break; out.push(l); } return out; }
function storyStageLines(lines){ const defs = getCardDefs(); return lines.map(l=>{ const sp = speakerFor(l.who), d = sp.card && defs[sp.card];
  return {who: DIALOGUE_SPEAKERS[l.who] ? l.who : (sp.card || String(l.who || '')), card: sp.card, name: sp.name, text: l.text, mood: l.mood, src: sp.art || (d && d.art) || ''}; }); }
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
function s1lTx(k){ return TX('ui.s1l-' + k); }
function s1lWho(w){ return factionVoice() === 'aurelia' ? ({shieldback:'aurelia', swiftpaw:'vesper'}[w] || w) : w; }
function s1lEnderDone(map){ const e = mapEnderNodeOf(map.id); return !!(e && (loadConquestProgress().completed || []).includes(conquestNodeId(map.id, e.key))); }
function storyTwoHold(){ try{ return packRevealBusy() || !!(pl1XpPending && Date.now() - pl1XpPending.at < 15000) || dopaQ.length > 0 || !!(window.FX && FX.V && FX.V.dopaState && FX.V.dopaState().open)   || !!document.querySelector('.pl1-xp-float, .fxf-lvlh, #deckSwapOverlay')  ; }catch(e){ return false; } }
function mapLockText(n, chartedText){ return mapIsCharted(n) ? chartedText : UNCHARTED_LOCK; }
function mapTileBlocked(el, needs){
  if(needs && needs === 'quests' && !noticeBoardUnlocked()){ lockedTileTap(el, TX('ui.map-locked-for-now')); return true; }
  if(npcDialogueActive()){ lockedTileTap(el, null); return true; }
  return false;
}
function fix3SpotAgain(b){
  const now = Date.now(), again = !!(b._fix3At && now - b._fix3At < FIX3_AGAIN_MS); b._fix3At = now;
  if(!again) return false;
  const sp = FEATURE_SPOTS.find(x=> x.key === b.dataset.spot); if(!sp || !featureUnlocked(sp.key) || (sp.needs && !featureUnlocked(sp.needs))) return false;
  b._fix3At = 0; try{ sp.go(); }catch(e){ return false; } return true;
}
function mapTapGate(el, ms){
  if(!el) return true; const now = Date.now();
  if(el._tapUntil && now < el._tapUntil) return false;
  el._tapUntil = now + (ms || 2600); return true;
}
function mapCampfireHTML(){
  return `<span class="map-campfire" style="left:11%; top:16%;" aria-hidden="true"><i class="mcf-glow"></i><b class="mcf-fire">🔥</b><span class="mcf-logs"></span>${Array.from({length:7}, (_, k)=> `<i class="mcf-spark" style="--sx:${(k*13)%22 - 11}px; animation-delay:${(k*0.37).toFixed(2)}s; animation-duration:${(1.6 + (k%3)*0.45).toFixed(2)}s"></i>`).join('')}</span>`;
}
function mapSkullHTML(){
  return `<span class="map-skull" style="left:31%; top:46%;" aria-hidden="true"><svg viewBox="0 0 40 28" width="40" height="28"><ellipse cx="20" cy="25" rx="16" ry="2.6" fill="rgba(70,45,20,.3)"/><path d="M9 14 C4 12 3 7 5 3 M31 14 C36 12 37 7 35 3" stroke="#efe6d0" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M9 15 C9 8 31 8 31 15 C31 20 27 22 24 22 L16 22 C13 22 9 20 9 15Z" fill="#f6efdd"/><path d="M9 15 C9 11 14 9 20 9 C14 11 12 14 13 19 C10 18 9 17 9 15Z" fill="#fffaf0" opacity=".7"/><ellipse cx="15" cy="15.5" rx="2.4" ry="2.8" fill="#5b4630"/><ellipse cx="25" cy="15.5" rx="2.4" ry="2.8" fill="#5b4630"/><path d="M20 18 L18.8 20.4 L21.2 20.4Z" fill="#5b4630"/><path d="M16.5 22 V24 M20 22 V24.4 M23.5 22 V24" stroke="#d9cdb0" stroke-width="1.2"/></svg></span>`;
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
function msToLocalMidnight(){ const n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0); return m - n; }
function fmtCountdown(ms){ const m = Math.max(0, Math.round(ms/60000)), h = Math.floor(m/60); return h ? `${h}h ${m%60}m` : `${m}m`; }
function saveWandererState(w){ try{ localStorage.setItem(WANDERER_KEY, JSON.stringify(w)); }catch(e){} }
function openWandererDeal(w){
  w = w || wanderingMerchantToday(); if(!w) return;
  const st = wandererState(), p = wandererDealPack(), mp = wandererMysteryPack();
  let ov = document.getElementById('npcPromptOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'npcPromptOverlay'; ov.className = 'modal-overlay npc-prompt-overlay'; document.body.appendChild(ov); }
  const close = ()=>{ ov.hidden = true; ov.innerHTML = ''; ov.classList.remove('way-scene'); };
  const rows = [];
  if(p) rows.push({pack:p, cost:wandererDealCost(p), name:`${boosterHTML(p, 'is-mini')} <b>${escapeHtml(p.name)}</b>`, was:packCostHTML(p), sold:!!st.bought, soldText:'Bought today', buy:()=> buyPack(p.id, null, 1, {wanderer:true})});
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
function wandererMysteryLineHTML(){ return `${boosterHTML({id:MYSTERY_PACK_ID}, 'is-mini')} Mystery Boosters: <b>${mysteryPacksLeft()} of ${MYSTERY_PER_VISIT}</b> left this visit`; }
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
    : `<button type="button" class="btn primary" data-wander-buy="${p.id}" ${packsOpen() && !canAffordPacks(Object.assign({}, p, {cost:c}), 1) ? 'disabled' : ''}>Buy ${escapeHtml(p.name)}</button>`;
  return `<div class="wander-card" id="wanderCard"><span class="wc-ico" aria-hidden="true">${w.icon}</span>
    <div class="wc-body"><b>${escapeHtml(w.name)}</b><span>At ${escapeHtml(w.mapName)}, ${left}.</span>
      <span class="wc-deal">${boosterHTML(p, 'is-mini')} ${escapeHtml(p.name)} <s>${was}</s> <b>${price}</b> <em>25% off, once today</em></span>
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
function skirmishCardScore(d){ return ((d.attack||0)*1.6 + (d.health||0)*0.6 + Object.keys(d.effects||{}).length*2) / (1 + (d.cost||0)*0.9 + (d.devilryCost||0)*1.2 + (d.prayerReq||0)*0.4 + (d.wait||0)*0.5) * ((d.effects||{}).ritual ? 0.35 : 1); }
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
function roadCurveSeries(mapNo){ const n = Number(mapNo) || 0; return ROAD_CURVE_SERIES.find(s=> n >= s.from && n <= s.to) || null; }
function roadCurveTarget(mapId, node){
  const map = CONQUEST_MAPS.find(m=> m.id === mapId);
  if(!map || !node || map.endless || map.tower || map.reserved || ROAD_CURVE_SKIP.has(map.id)) return null;
  const list = roadCurveFights(map); if(!list.some(n=> n.key === node.key)) return null;
  const ender = list.find(n=> n.ender) || (ROAD_CURVE_ENDER[map.id] && list.find(n=> n.key === ROAD_CURVE_ENDER[map.id])) || list[list.length - 1];
  if(!mapOfNode(node)) NODE_MAP_HINT.set(node, map.id);
  const ahead = map.sub ? Math.max(0, fightMapNumber(node) - nodeMapNumber(node)) : 0;
  const C = ROAD_CURVE_LINE, L = roadCurveLine(nodeMapNumber(node)), band = t=> ({t, lo: Math.max(C.floor, t - ROAD_CURVE_TOL), hi: Math.min(1, t + ROAD_CURVE_TOL)});
  const sh = v=> ahead ? Math.max(C.floor, Math.round(1000 / (1 + Math.exp(-(Math.log(v / (1 - v)) - ROAD_CURVE_SIDE_DR * ahead)))) / 1000) : v, side = ahead ? {ahead} : {};
  if(node.key === ender.key){ if(L.x) return Object.assign(band(sh(L.boss)), {role: 'boss'}, side);
    const t = mapNumberOf(map.id) === 0 && !map.sub ? C.map0Boss : L.boss; return Object.assign({t: sh(t), lo: sh(L.bossLo), hi: sh(L.bossHi), role: 'boss'}, side); }
  if(ROAD_CURVE_BOSSY.has(node.kind)) return Object.assign(band(sh(L.miniboss)), {role: 'miniboss'}, side);
  const line = list.filter(n=> n.key !== ender.key && !ROAD_CURVE_BOSSY.has(n.kind)), j = Math.max(0, line.findIndex(n=> n.key === node.key));
  const ovT = Number(node.curveTarget), elite = baseKind(node.kind) === 'elite', drop = Math.round((L.first - L.last) * 1000) / 1000;
  const t = ovT > 0 && ovT < 1 ? ovT : sh(Math.round((L.first - drop * (j / Math.max(1, line.length - 1))) * 1000) / 1000);
  return Object.assign(band(t), {role: elite ? 'elite' : 'skirmish', pos: j + 1, of: line.length}, side);
}
function skirmishTargetBand(mapId, node){
  const rc = roadCurveTarget(mapId, node); if(rc) return Object.assign({curve: true}, rc);
  const t = skirmishTargetWinRate(mapId, node); return {t, lo: Math.max(0, t - .12), hi: Math.min(1, t + .12), role: baseKind(node.kind) || 'skirmish', curve: false};
}
function mapIdOfNode(node){ if(!node) return null; const m = CONQUEST_MAPS.find(mp=> (mp.nodes||[]).includes(node)); return m ? m.id : null; }
function bumpFightSerial(){ try{ localStorage.setItem(FIGHT_SERIAL_KEY, String(fightSerial() + 1)); }catch(e){} }
function fieldRowHidden(key){ return fieldRowState(key) === 'unknown' && !(typeof adminModeEnabled !== 'undefined' && adminModeEnabled); }
function slipPctOf(v){ return Math.min(100, v === true ? 50 : (Number(v) > 0 ? Number(v) : (v ? 50 : 0))); }
function tf20RowN(k, v){ const d = TF20_N[k][1], n = v === true ? d : Math.round(Number(v)) || d; return k === 'stalactites' || k === 'timberfall' ? Math.min(100, n) : Math.max(1, Math.min(5, n)); }
function weatherGradeOf(id, r){ r = r || {}; if(id === 'heatwave') return Math.max(1, Math.min(3, Number(r.heatLevel) || 1)); if(id === 'frozen') return Math.max(1, Number(r.frostCount) || 1, Number(r.frostWait) || 1); if(id === 'fog') return Number(r.fogOdds) >= 50 ? 2 : 1; return 1; }
function fieldGradeName(name, g){ g = Math.round(Number(g) || 1); if(!(g > 1)) return name; return g <= 3 ? TX('ui.tf20-grade-' + g, {name}) : name + ' ' + (['IV', 'V', 'VI'][g - 4] || g); }
function fkIcon(id){ return (FIELD_KIND_LOOK[id] || ['🌿'])[0]; }
function boonDefOf(id){ try{ return (typeof SELFISH_BOONS !== 'undefined' && SELFISH_BOONS[id]) || null; }catch(e){ return null; } }
function boonCountOf(deck, id){ try{ return boonDefOf(id) ? selfishBoonCount(getCardDefs(), deck || {}, id) : null; }catch(e){ return null; } }
function fieldRowGateTip(row){ try{ return row && fieldRowGated(row.key) ? revealGateTip(FIELD2[row.key].revealAfter) : ''; }catch(e){ return ''; } }
function fieldRowQTip(row){ return fieldRowGateTip(row) || (row && row.qTip) || 'Shows what it does once it first happens'; }
function fieldRowsListHTML(rows){
  return rows.map(row=>{ const st = fieldRowState(row.key);
    if(fieldRowHidden(row.key)) return `<li class="fcr is-unknown" aria-label="${escapeAttr(row.name + ': not seen yet')}"${row.tip ? ` title="${escapeAttr(row.tip)}"` : ''}><span class="fcr-h">${row.icon} ${escapeHtml(row.name)}</span><span class="fcr-q" title="${escapeAttr(fieldRowQTip(row))}">?</span></li>`;
    return `<li class="fcr ${st==='new' ? 'is-new' : ''}"${row.tip ? ` title="${escapeAttr(row.tip)}"` : ''}><span class="fcr-h">${row.icon} ${escapeHtml(row.name)}${st==='new' ? ' <b class="fcr-new">New!</b>' : ''}</span><span class="fcr-t">${keywordizeHTML(escapeHtml(row.text))}</span></li>`; }).join('');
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
function gainTableAt(pts, L){ L = Number(L) || 0; if(L <= pts[0][1]) return 0;
  for(let i = 1; i < pts.length; i++) if(L <= pts[i][1]) return pts[i-1][0] + (L - pts[i-1][1]) / (pts[i][1] - pts[i-1][1]) * (pts[i][0] - pts[i-1][0]);
  return pts[pts.length - 1][0]; }
function gainOfLevel(L){ return gainTableAt(FORGE_MEAN_GAIN, L); }
function levelForGain(g){
  if(!(g > 0)) return 1;
  const pts = FORGE_MEAN_GAIN;
  for(let i = 1; i < pts.length; i++) if(g <= pts[i][0]) return pts[i-1][1] + (g - pts[i-1][0]) / (pts[i][0] - pts[i-1][0]) * (pts[i][1] - pts[i-1][1]);
  return 11;
}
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
  } finally { matchDefsOverlay = savedOverlay; matchLeaderGrantMap = savedGrant; invalidateCardDefs(true); }
}
function dealPlayerLeader(pl, leaderId, defs){
  if(!pl || !leaderId || (defs && !defs[leaderId])) return false;
  pl.reserveLeaders = [leaderId]; pl.leaderPlan = true; return true;
}
function bwCardNotesApply(notes){ Object.keys(notes || {}).forEach(id=>{ const d = CARD_DEFS_BASELINE[id]; if(d && d.creatorNote == null) d.creatorNote = notes[id]; }); invalidateCardDefs(); }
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
function skirmishCurveChipHTML(mapId, n, currentKey){
  const k = mapId + ':' + n.key, v = skirmishCurveCache[k], note = skirmishCurveNote[k], b = skirmishTargetBand(mapId, n), t = b.t, pc = x=> Math.round(x * 100);
  const mark = note && note.mark, cls = mark === '!' ? 'err' : mark ? 'skip' : v == null ? '' : v > b.hi + 1e-9 ? 'easy' : v < b.lo - 1e-9 ? 'hard' : 'ok';
  const where = b.curve ? (b.role === 'boss' ? 'the boss fight' : b.role === 'miniboss' ? 'a mini-boss' : `${b.role === 'elite' ? 'an elite, ' : ''}fight ${b.pos} of ${b.of} before the boss`) : 'off the road curve';
  const title = `${n.name || n.key} · target ~${pc(t)}% (green ${pc(b.lo)}–${pc(b.hi)}%, ${where})${note && note.why ? ' · ' + note.why : ''}`;
  return `<span class="se-curve-chip ${cls} ${n.key===currentKey?'is-here':''}" data-curve-key="${escapeAttr(n.key)}" title="${escapeAttr(title)}"><i>${n.icon||'⚔️'}</i><b>${mark || (v==null ? '–' : Math.round(v*100)+'%')}</b></span>`;
}
function artSig(a){ a = String(a || ''); let h = 5381; for(let i = 0; i < a.length; i++) h = ((h * 33) ^ a.charCodeAt(i)) >>> 0; return a.length + ':' + h.toString(36); }
async function saveArtReview(defId, rejected, reason){
  const raw = rawCardDef(defId); if(!raw) return false;
  applyArtReview(raw, rejected, reason);
  try{ if(typeof editingCard !== 'undefined' && editingCard && editingCard.id === defId) applyArtReview(editingCard, rejected, reason, raw.artReview && raw.artReview.at); }catch(e){}
  await saveCard(raw);
  try{ showToast(TX('ui.ed-art-saved', {name: raw.name || defId}), 'ok'); }catch(e){}
  return true;
}
function edEditCardBtnHTML(id){ return `<button type="button" class="ed-edit-card" data-ed-edit="${escapeAttr(id)}" title="${escapeAttr(TX('ui.ed-edit-card-tip'))}" aria-label="${escapeAttr(TX('ui.ed-edit-card'))}">✏️</button>`; }
function edCodexCreateBtn(body){
  const deck = document.getElementById('codexToDeckBtn');
  if(!body || !adminModeEnabled || !deck || document.getElementById('edCodexCreateCard')) return;
  const tip = escapeAttr(TX('ui.ed-create-card-tip')), lbl = TX('ui.ed-create-card');
  deck.insertAdjacentHTML('beforebegin', `<button type="button" class="btn primary small ed-cx-create" id="edCodexCreateCard" title="${tip}" aria-label="${escapeAttr(lbl)}">🆕<span class="ed-cx-lbl"> ${escapeHtml(lbl)}</span></button>`);
  document.getElementById('edCodexCreateCard').addEventListener('click', ()=>{ cardEditorHooks = {closed: ()=>{ try{ if(currentTab === 'codex') renderCodexGrid(true); }catch(e){} }}; openCardEditor(null); });
}
function edSetStackCount(stackEl, depth, badge){
  if(!stackEl) return; const ps = stackEl.classList.contains('pool-stack') ? stackEl : stackEl.querySelector('.pool-stack'); if(!ps) return;
  const d = Math.max(1, Math.min(3, depth|0)); ps.classList.remove('depth-1', 'depth-2', 'depth-3'); ps.classList.add('depth-' + d);
  let b = ps.querySelector(':scope > .ps-count');
  if(badge){ if(!b){ b = document.createElement('b'); b.className = 'ps-count'; ps.appendChild(b); } b.textContent = badge; } else if(b) b.remove();
}
function tutorialShowcaseId(node){
  if(!node || node.kind !== 'tutorial' || node.stage !== 2) return null;
  let id = null; try{ id = tutorialHighlightId(2, loadFactionChoice() || 'both'); }catch(e){}
  return id && getCardDefs()[id] ? id : null;
}
function mapPoolSections(top){
  const ent = mpEntry(top), out = [{key: 'cards', ids: ent.cards, label: TX('ui.mp-t-map')}];
  mpSubsOf(top).forEach(sm=>{ const nm = (sm.icon ? sm.icon + ' ' : '') + sm.name, ex = Object.keys(MP_EXTRA_LISTS).filter(k=> MP_EXTRA_LISTS[k].map === sm.id);
    ex.forEach(k=> out.push({key: 'sub:' + k, sub: k, ids: ent.submaps[k] || [], label: TX('ui.mp-t-submap', {name: nm + ' ' + MP_EXTRA_LISTS[k].label})}));
    out.push({key: 'sub:' + sm.id, sub: sm.id, ids: ent.submaps[sm.id] || [], label: TX('ui.mp-t-submap', {name: nm + (ex.length ? ' ' + MP_EXTRA_LISTS[ex[0]].rest : '')})}); });
  out.push({key: 'special', ids: ent.special, label: TX('ui.mp-t-special')});
  return out;
}
async function publishMapPools(top){
  persistMapPools();
  const e = mapPoolEdits[top], row = e ? {data: {kind: 'map-pools', mapId: top, pool: e.pool}, deleted: false, deleted_snapshot: null} : {data: null, deleted: true, deleted_snapshot: null};
  const ok = await cloudWriteCardOverride(`__cfg:map-pools:${top}`, row);
  mpStatus = {ok, at: Date.now()}; mpChanged('status');
  return ok;
}
function xpBarReady(){ return !!(window.FX && window.FX.F && typeof window.FX.F.xpBarHTML === 'function' && typeof window.FX.F.xpBarFill === 'function'); }
function pl2SaveXpPending(){ try{ if(pl1XpPending) localStorage.setItem(PL2_XP_KEY, JSON.stringify(pl1XpPending)); else localStorage.removeItem(PL2_XP_KEY); }catch(e){} }
function pl1NoteXpForMap(m){
  try{ if(!m || !pl1XpOnMap(m) || m.winner !== 1 || m.xpBefore == null || m.rewardDuplicate || !resultsShowXpBar(Object.assign({}, m, {over:true}))) return;
    const now = loadXp().xp; if(!(now > m.xpBefore) && !pl1XpPending) return;
    pl1XpPending = {from: pl1XpPending ? Math.min(pl1XpPending.from, m.xpBefore) : m.xpBefore, at: Date.now()}; pl2SaveXpPending();
    pl1XpOnMapSoon(); }catch(e){}
}
function pl2StackAttrs(label){ return ' tabindex=0 role=group aria-label="' + escapeAttr(label) + '"'; }
function pl2SaveMoments(l){ try{ if(l.length) localStorage.setItem(PL2_MOMENTS_KEY, JSON.stringify(l.slice(-30))); else localStorage.removeItem(PL2_MOMENTS_KEY); }catch(e){} }
function pl2TakeMapMoments(mapId){ const l = pl2LoadMoments(), mine = l.filter(x=> x.map === mapId); if(mine.length) pl2SaveMoments(l.filter(x=> x.map !== mapId)); return mine; }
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
function steamUnlock(id){
  try{
    const steam = typeof window !== 'undefined' && window.bwDesktop && window.bwDesktop.steam;
    if(!steam || typeof steam.unlock !== 'function' || steamAchTried.has(id) || !STEAM_ACHIEVEMENTS.some(a=> a.id === id)) return;
    if(typeof adminModeEnabled !== 'undefined' && adminModeEnabled) return;
    const done = ()=>{ try{ const d = JSON.parse(localStorage.getItem(STEAM_ACH_KEY) || '[]'); return Array.isArray(d) ? d : []; }catch(e){ return []; } };
    if(done().includes(id)) return;
    steamAchTried.add(id);
    Promise.resolve(steam.unlock(id)).then(ok=>{ if(!ok) return; const d = done(); if(!d.includes(id)){ d.push(id); try{ localStorage.setItem(STEAM_ACH_KEY, JSON.stringify(d)); }catch(e){} } }).catch(()=>{});
  }catch(e){}
}
function flushErrandToasts(){
  const list = Object.values(errandToastPending); errandToastPending = {};
  list.forEach((p, i)=> setTimeout(()=>{ try{
    if(p.v >= p.g) showToast(TX('toast.errand-complete-claim-it-on-the', {title: p.title}), 'ok');
    else showToast(TX('toast.errand', {title: p.title, v: p.v, g: p.g}));
  }catch(e){} }, i * 450));
}
function skirmishKitLeftToday(){
  if(!featureUnlockedSafe('fieldkit')) return 0;
  const o = loadItems(); return o.winDay === itemDay() ? Math.max(0, SKIRMISH_KIT_PER_DAY - (o.winCount||0)) : SKIRMISH_KIT_PER_DAY;
}
function swapDailyNotice(id){
  const q = loadQuestState(); if(q.swapUsed) return false;
  const i = q.dailyList.findIndex(x=> x.id === id); if(i < 0) return false;
  const old = q.dailyList[i]; if(q.claimedDaily.includes(id) || dailyNoticeProgress(q, old) >= old.goal) return false;
  const nq = rollDailyQuest(q.day, old.slot, (old.roll||0) + 1); nq.base = q.daily[nq.counter]||0;
  q.dailyList[i] = nq; q.swapUsed = true; saveQuestState(q); return true;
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
function dismissErrandOffer(tid){ const e = loadErrands(); e.offers = e.offers.filter(x=> x.tid !== tid); saveErrands(e); }
function claimErrand(id){
  const e = loadErrands(), x = e.active.find(a=> a.id===id); if(!x || errandProgress(x) < x.goal) return false;
  const t = ERRAND_TEMPLATES.find(z=> z.id===x.tid) || {mu:0.05}, rw = errandReward(t);
  grantCurrency('dust', rw.dust); grantCurrency('gold', rw.gold);
  if(t.shard){ try{ unlockCardForPlayer('iron-shard', 'errand'); }catch(_){} }
  e.active = e.active.filter(a=> a.id !== id); e.done++; saveErrands(e);
  try{ awardXp(20, 'quest'); }catch(_){}
  const sp = DIALOGUE_SPEAKERS[x.who] || {};
  showToast(TX('toast.dust-maple-leaves', {v1: sp.icon||'📌', v2: t.thanks || 'Quest done!', dust: rw.dust, gold: rw.gold, v5: t.shard ? ', an Iron Shard' : ''}), 'ok');
  try{ refreshQuestBadge(); }catch(_){}
  return {dust: rw.dust, gold: rw.gold};
}
function maybeOfferErrand(force){
  if(!errandsOpen()) return null;
  const e = loadErrands(); if(!force && (e.active.length >= ERRANDS_MAX || e.offers.length >= 2 || Math.random() >= ERRAND_OFFER_CHANCE)) return null;
  const t = pickErrandTemplate(e); if(!t) return null;
  e.offers.push({tid:t.id, at:Date.now()}); saveErrands(e);
  return t.id;
}
function questMarkSeen(id){ if(!id) return; try{ const st = questSeenSet(); if(st.has(id)) return; st.add(id); localStorage.setItem(QUEST_SEEN_KEY, JSON.stringify([...st].slice(-400))); }catch(e){} }
function questNewTag(id, seen){ return seen.has(id) ? '' : `<span class="qn-new" data-new-for="${escapeAttr(id)}" aria-label="New">NEW!</span>`; }
function errandsBoardHTML(){
  if(!errandsOpen()) return '';
  const e = loadErrands(), defs = getCardDefs(), seenQ = questSeenSet();
  const portrait = sp=> sp.art ? `<img src="${escapeAttr(sp.art)}" alt="" loading="lazy" decoding="async">` : `<span>${sp.icon||'📌'}</span>`;
  const rwChips = t=>{ const rw = errandReward(t); return `<span class="er-rw-chip" title="Dust">✨ ${rw.dust}</span><span class="er-rw-chip" title="Maple Leaves">${(CURRENCY_META.gold||{}).glyph||'🍁'} ${rw.gold}</span><span class="er-rw-chip" title="Experience">⭐ 20</span>${t.shard ? `<span class="er-rw-chip" title="Iron Shard">${matIconHTML('iron-shard', {size: 'sm', tap: false})} Iron Shard</span>` : ''}`; };
  const day = at=>{ try{ return new Date(at).toLocaleDateString(undefined, {day:'numeric', month:'short'}); }catch(_){ return ''; } };
  const writ = (t, who, cls, status, inner, foot, qid, claimId)=>{ const sp = DIALOGUE_SPEAKERS[who] || {};
    return `<article class="er-writ ${cls}" data-qid="${escapeAttr(qid || '')}" ${claimId ? `data-errand-claim="${escapeAttr(claimId)}" role="button" tabindex="0" aria-label="Claim reward"` : ''}>
      <header class="er-band"><span class="er-kind">📜 Quest</span>${qid ? questNewTag(qid, seenQ) : ''}<span class="er-status">${status}</span></header>
      <div class="er-top"><span class="er-portrait" aria-hidden="true">${portrait(sp)}</span>
        <div class="er-titles"><h3 class="er-title">${escapeHtml(t.title || t.label || '')}</h3><div class="er-by">Asked by <b>${escapeHtml(sp.name || who || '')}</b></div></div></div>
      <blockquote class="er-ask">“<span>${escapeHtml(t.ask || '')}</span>”</blockquote>
      ${inner}
      <div class="er-reward"><span class="er-k">Reward</span><span class="er-rw-chips">${rwChips(t)}</span></div>
      <footer class="er-foot">${foot}</footer>
    </article>`; };
  const act = e.active.map(x=>{ const t = ERRAND_TEMPLATES.find(z=> z.id===x.tid) || {mu:0.05, label:x.label}, v = errandProgress(x), done = v >= x.goal;
    const inner = `<div class="er-task"><span class="er-k">Task</span><span class="er-task-l">${escapeHtml(x.label)}</span></div>
      <div class="er-prog" role="progressbar" aria-valuemin="0" aria-valuemax="${x.goal}" aria-valuenow="${v}" aria-label="${escapeAttr(x.label)}"><span class="er-bar"><span style="width:${Math.round(v/x.goal*100)}%"></span></span><b>${v}<small>/${x.goal}</small></b></div>`;
    const foot = done ? `<span class="er-meta">Taken ${escapeHtml(day(x.at))}</span><span class="er-claimhint" aria-hidden="true">🎁 Claim</span>`
      : `<span class="er-meta">Taken ${escapeHtml(day(x.at))}</span><button type="button" class="er-drop" data-errand-drop="${x.id}" title="Give up this quest">✕ Drop</button>`;
    return writ(t, x.who, done ? 'is-ready' : '', done ? 'Done: claim it' : '', inner, foot, 'er:' + x.id, done ? x.id : ''); }).join('');
  const offers = e.offers.map(o=>{ const t = ERRAND_TEMPLATES.find(z=> z.id===o.tid); if(!t) return '';
    const inner = `<div class="er-task"><span class="er-k">Task</span><span class="er-task-l">${escapeHtml(t.label)}</span></div>`;
    const full = e.active.length >= ERRANDS_MAX;
    const foot = `<span class="er-meta">${full ? `You have ${ERRANDS_MAX} quests already` : 'Open until midnight'}</span><span class="er-acts"><button type="button" class="er-drop" data-errand-skip="${t.id}">Not now</button><button type="button" class="er-seal is-take" data-errand-take="${t.id}" ${full ? 'disabled title="Finish or drop one first"' : ''}>📌 Take it</button></span>`;
    return writ(t, t.who, 'is-offer', 'Offered', inner, foot, 'eo:' + t.id, ''); }).join('');
  return `<section class="qn-board qn-errands er-board" id="qnErrands">
    <div class="qn-sign"><b>Quests</b><span>${e.active.length}/${ERRANDS_MAX} taken${e.done ? ` · ${e.done} done` : ''}</span></div>
    ${act ? `<div class="er-writs">${act}</div>` : ''}
    ${offers ? `<div class="er-sub">Offered on the road</div><div class="er-writs">${offers}</div>` : ''}
    ${!act && !offers ? '<p class="er-empty">No quests yet. Folk on the road ask for favours after a fight now and then: say yes, and their writ goes up here.</p>' : ''}
  </section>`;
}
function noticeDoorsHTML(){
  const L = noticeDoors(); return L.length ? `<nav class="vl-doors${L.length > 2 ? ' is-many' : ''}" aria-label="${escapeAttr(TX('ui.uiux1c-places'))}">${L.map(x=> `<button type="button" class="vl-door" data-vl-door="${x.k}"${x.lit ? ` aria-label="${escapeAttr(vlT('lit', {place: _t(x.name)}))}"` : ''}><span class="vl-door-art" aria-hidden="true">${x.art}</span><span><b>${escapeHtml(_t(x.name))}</b>${x.lit ? '<small class="is-lit">Claim</small>' : x.sub ? `<small>${escapeHtml(x.sub)}</small>` : ''}</span>${x.lit ? VL_LAMP : ''}</button>`).join('')}</nav>` : '';
}
function noticesClearableFirst(root){
  clearInterval(noticeShakeT);
  const hot = [...root.querySelectorAll('.qn-note.is-ready, .er-writ.is-ready')];
  hot.reverse().forEach(n=>{ n.classList.add('is-clearable'); n.parentElement.prepend(n); });
  if(!hot.length || reducedMotion()) return;
  const shake = ()=>{ if(!root.isConnected || root.hidden){ clearInterval(noticeShakeT); return; }
    root.querySelectorAll('.is-clearable').forEach(n=>{ n.classList.remove('is-shaking'); void n.offsetWidth; n.classList.add('is-shaking'); }); };
  shake(); noticeShakeT = setInterval(shake, 8000);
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
  overlay.querySelectorAll('[data-vl-door]').forEach(b=> b.addEventListener('click', ()=>{ const d = noticeDoors().find(x=> x.k === b.dataset.vlDoor); close(); if(d) d.go(); }));
  if(!opening && villageOn()) villageLamps();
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
function abDisplayDef(run, id){
  const base = getCardDefs()[AutoB.baseId(id)]; if(!base) return null;
  const side = AutoB.sideDefs(getCardDefs(), 'view', run.patches);
  return side.extra[side.idFor(AutoB.baseId(id))] || base;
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
function renderAbResult(body, run){
  const {res, opp, hpBefore} = abLastFight;
  const defs = getCardDefs();
  const won = res.winner===1, draw = res.winner===0;
  const me = {name:(myProfile && myProfile.name) || 'You', avatar: loadAvatar()};
  const bar = (hp, max, cls)=> `<div class="ab-castle-bar ${cls}"><div class="ab-castle-fill" style="width:100%" data-to="${Math.round(Math.max(0,hp)/max*100)}"></div><span>${Math.max(0,hp)} / ${max}</span></div>`;
  body.innerHTML = `<div class="panel ab-panel ab-center ab-result">
    <div class="ab-vs"><div class="ab-vs-side">${avatarHTML(me.avatar, 64)}<div>${escapeHtml(me.name)}</div>${bar(res.hp[0], res.maxHp[0], 'mine')}</div>
      <div class="ab-vs-mid">${TX('results.vs')}</div>
      <div class="ab-vs-side">${avatarHTML(opp.avatar || {character:'mouse', color:'night'}, 64)}<div>${escapeHtml(opp.name)}</div>${bar(res.hp[1], res.maxHp[1], 'theirs')}</div></div>
    <h2 class="ab-outcome ${won?'win':draw?'draw':'loss'}">${won?'Victory!':draw?'Draw':'Defeat'}</h2>
    <p class="ab-final">${TX('results.rounds', {rounds: res.rounds, v2: res.mvp && defs[res.mvp] ? ` ${TX('results.mvp-damage', {v1: defs[res.mvp].icon, v2: escapeHtml(defs[res.mvp].name), mvpDamage: res.mvpDamage})}` : '', v3: !won && !draw ? ` · −${hpBefore - run.hp} ❤️` : ''})}</p>
    ${abStatusBarHTML(run)}
    <div class="ab-actions">${res.frames && res.frames.length ? ('<button class="btn big" id="abWatchBtn">' + TX('results.watch-the-fight') + '</button>') : ''}<button class="btn primary big" id="abContinueBtn">${TX('results.continue')}</button></div></div>`;
  const wb = document.getElementById('abWatchBtn'); if(wb) wb.onclick = ()=> openFightReplay(res, {me: me.name, opp: opp.name});
  if(hasGsap()) body.querySelectorAll('.ab-castle-fill').forEach(el=> gsap.to(el, {width: el.dataset.to + '%', duration: 1.1, delay: .3, ease:'power2.out'}));
  else body.querySelectorAll('.ab-castle-fill').forEach(el=> el.style.width = el.dataset.to + '%');
  document.getElementById('abContinueBtn').onclick = ()=>{ abLastFight = null; run.phase = abNextPhaseAfterResult(run); saveAbRun(run); renderAutobattleSubTab(body); };
}
function savePvpTickets(t){ try{ localStorage.setItem(PVP_TICKETS_KEY, JSON.stringify(t)); }catch(e){} }
function pvpTicketsLeft(){ return Math.max(0, loadPvpTickets().count); }
function pvpStageForRating(r){ const max = Ghosts ? Ghosts.ASYNC.MAX_WINS-1 : 6; return Math.max(0, Math.min(max, Math.round(((r||RANK_MEAN) - 1300) / 70))); }
function pvpGhostIsStd(g){ return !!g && (g.format === 'standard' || (g.stage | 0) >= PVP_STD_STAGE); }
function pvpCandidates(std){
  const defs = getCardDefs(), mine = myGhostOwnerId();
  liveRefreshGhosts('pvp');
  const tierOf = g=> std ? Math.max(0, (g.stage | 0) - PVP_STD_STAGE) : (g.stage || 0);
  const fill = g=> Object.assign({}, g, {stage: tierOf(g), rating: g.rating!=null ? g.rating : Ghosts.tierMidRating(Math.min(5, Math.round(tierOf(g)*5/6))), deckLevel: g.deckLevel!=null ? g.deckLevel : Ghosts.simpleDeckLevel(defs, g.deck)});
  const live = LiveData.ghosts.pvp.filter(g=> pvpGhostIsStd(g) === !!std);
  const real = live.concat(std ? loadPvpStdDecks() : loadPvpDecks()).filter(g=> g.owner!==mine && g.owner!==cloudUserId && g.deck && !Ghosts.validateDeck(defs, g.deck, g.leaders).length).map(fill);
  const epoch = Math.floor(Date.now()/(7*24*3600*1000)) + (std ? 7919 : 0);
  const seeds = []; for(let t=0; t<=5; t++) seeds.push(...Ghosts.seedPvpStrangers(defs, t, 8, epoch));
  return real.concat(seeds);
}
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
function raidResumeWire(m){
  if(!m.raidFull) return; m.raidRand = seededRng(((m.raidSeed >>> 0) ^ 0x5A1DF00D ^ Math.imul(m.round | 0, 0x9E3779B1)) >>> 0);
  const part = ((m.raidDef || {}).parts || []).find(p=> p.id === m.raidPart), cfg = part && TrenchM ? TrenchM.trenchConfig(m.raidDef, part, null) : null;
  if(cfg && cfg.shieldWhileEntities && (cfg.entities || []).length) m.players[2].onHqHit = ()=> m.engine.allBoardCards(m.players[2]).some(c=> c.hp > 0 && /^raid-ent-/.test(c.defId)) ? 0 : undefined;
}
function resumeDerivedDefs(snap){
  matchDefsOverlay = Object.assign({}, snap.defsOverlay); Object.keys(matchDefsOverlay).forEach(id=>{ matchDefsOverlay[id] = eng35ExpandDef(matchDefsOverlay[id]); });
  const found = snap.conquestNode && findConquestNode(snap.conquestNode.mapId, snap.conquestNode.nodeId), node = found && found.node;
  if(node) matchLeaderGrantMap = prepareLeaderGrants(node);
  invalidateCardDefs(true); let defs = getCardDefs(), n = 0;
  const ids = new Set((JSON.stringify(snap.players || {}).match(/"[a-z0-9][\w-]*(?:@lv\d+|~[\w-]+)"/g) || []).map(s=> s.slice(1, -1)));
  ids.forEach(id=>{ if(defs[id]) return; const root = id.split(/[~@]/)[0]; let mm, d = null;
    try{ if((mm = /^(.+)@lv(\d+)$/.exec(id)) && node){ levelledEnemyDeck(Object.assign({}, node, {cardLevels: {[mm[1]]: +mm[2]}}), {[mm[1]]: 1}); d = matchDefsOverlay[id]; }
      else if((mm = /^(.+)~cp(\d+)(?:g(.+))?$/.exec(id))) d = copyDefAt(mm[1], +mm[2], mm[3] == null ? undefined : mm[3] === 'x' ? null : mm[3]); }catch(e){}
    if(!d && defs[root]) d = Object.assign({}, defs[root], {id, derivedFrom: root, locked: false});
    if(d){ matchDefsOverlay[id] = d; n++; } });
  invalidateCardDefs(true); defs = getCardDefs();
  Object.values(matchDefsOverlay).forEach(d=>{ if(d && d.art == null && defs[d.derivedFrom]) d.art = defs[d.derivedFrom].art; });
  return n;
}
function arenaDataReady(){ try{ return typeof CARD_DEFS_BASELINE !== 'undefined' && Object.keys(CARD_DEFS_BASELINE).length > 0 && typeof todaysArenaRuleset === 'function'; }catch(e){ return false; } }
function arenaPvpPairHTML(){
  const left = pvpTicketsLeft(), nx = msUntilNextPvpTicket(), sd = loadStandardDeck(), sdN = deckTotal(sd);
  const tk = `<span class="ar3-tk" title="${escapeAttr(TX('ui.ar-tickets-tip', {cap: PVP_TICKETS_PER_DAY}))}"><b>${left}/${PVP_TICKETS_PER_DAY}</b> 🎟️${nx == null ? '' : ` <small>+1 ${clockText(nx)}</small>`}</span>`;
  const paid = [['laurels', 3], ['gold', Math.floor(4 * econMult('arena', 'gold'))]];
  const pay = `<p class="ar3-pay" role="img" aria-label="${escapeAttr('🏆 ' + paid.map(([k, n])=> '+' + n + ' ' + CURRENCY_META[k].label).join(', '))}">🏆 ${paid.map(([k, n])=> `<b>+${n} ${CURRENCY_META[k].glyph}</b>`).join(' ')}</p>`;
  return `<div class="ar3-pvp" role="group" aria-label="PvP">
    <div class="ar3-pvp-row">
      <button type="button" class="btn primary big ar3-pvp-btn is-collection" id="startPvpBtn" ${left ? '' : 'disabled'} title="${escapeAttr(TX('ui.ar-pvp-collection-tip'))}">
        <span class="ar3-pvp-ico" aria-hidden="true">📚</span><span class="ar3-pvp-lbl">${escapeHtml(TX('ui.ar-pvp-collection'))}</span><span class="ar3-pvp-sub">${escapeHtml(TX('ui.ar-pvp-collection-sub'))}</span></button>
      <button type="button" class="btn primary big ar3-pvp-btn is-standard" id="startPvpStdBtn" ${left ? '' : 'disabled'} title="${escapeAttr(TX('ui.ar-pvp-standard-tip'))}">
        <span class="ar3-pvp-ico" aria-hidden="true">🃏</span><span class="ar3-pvp-lbl">${escapeHtml(TX('ui.ar-pvp-standard'))}</span><span class="ar3-pvp-sub">${escapeHtml(TX('ui.ar-pvp-standard-sub'))}</span></button>
    </div>
    ${pay}
    <div class="ar3-pvp-foot">${tk}<button type="button" class="ar3-chip ar3-chip-btn" data-uwr-go title="${escapeAttr(_t('Ranking'))}">🏅 <b>${escapeHtml(rankLabel('collection'))}</b></button>
      <button type="button" class="btn small ghost ar3-std-deck ${sdN === DECK_SIZE ? '' : 'is-short'}" id="stdDeckBtn" title="${escapeAttr(TX('ui.ar-std-deck-tip'))}">🃏 ${escapeHtml(TX('ui.ar-std-deck', {n: sdN, size: DECK_SIZE}))}</button></div>
  </div>`;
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
function renderArenaSubTabInner(body, title){
  const resumable = !!loadAsyncMatchState();
  const rs = todaysArenaRuleset();
  const msDay = 86400000 - ((Date.now() - new Date().getTimezoneOffset()*60000) % 86400000), hrsLeft = Math.max(1, Math.round(msDay / 3600000));
  let tomorrow = null; try{ tomorrow = dailyPortent(arenaDayNumber() + 1); }catch(e){}
  const std = standardFormatOn();
  const head = rs.portent && rs.portent.holiday ? rs.portent.holidayIcon + ' ' + rs.portent.holiday : rs.portent && rs.portent.strange ? '✷ ' + TX('ui.ar-strange-day') : TX('ui.ar-today');
  const pane = sw2ArenaPane(), coop = pane === 'coop';
  const asking = liveQueueing && Date.now() - (pollLiveQueue.startedAt || 0) >= LIVE_QUEUE_ASK_MS;
  const friendTile = sbClient || (BW.server && !BW.packed) ? arenaModeTile('duelOpenBtn', '🤝', escapeHtml(TX('ui.multi1-friend')), TX('ui.multi1-fine')) : '';
  const live = liveQueueing ? `<div class="ar3-modes m1-queue"><div class="ar3-mode live-queue-status" id="liveQueueStatus"><span class="ar3-mode-ico" aria-hidden="true">🔎</span><span class="ar3-mode-lbl">${asking ? escapeHtml(TX('ui.multi1-nobody')) : 'Searching…'}</span><span class="ar3-mode-line">${asking ? escapeHtml(TX('ui.multi1-still')) : 'Matching by rating'}</span>${asking ? `<span class="m1-queue-acts"><button type="button" class="btn primary" id="liveQueueNowBtn">⚔️ ${escapeHtml(TX(pvpTicketsLeft() ? 'ui.multi1-team' : 'ui.multi1-cpu'))}</button><button type="button" class="btn" id="duelOpenBtn">🤝 ${escapeHtml(TX('ui.multi1-friend'))}</button></span>` : ''}<button type="button" class="btn small ghost" id="cancelLiveQueueBtn">Cancel</button></div></div>`
    : `<div class="ar3-modes">${arenaModeTile('startLiveRankedBtn', '⚡', 'Ranked Live', 'Real players, real time · classic rules')}${friendTile}</div>`;
  const tent = coop ? '' : `<section class="ar3-panel ar3-tent" aria-label="${escapeAttr(title)}">
        <div class="ar3-chips">
          <span class="ar3-chip" title="${escapeAttr(CURRENCY_META.laurels.label + ': the Arena’s own reward')}"><span aria-hidden="true">${CURRENCY_META.laurels.glyph}</span> <b>${Number((myCurrencies && myCurrencies.laurels) || 0)}</b></span>
          <span class="ar3-chip ar3-deckchip">${deckSizeBadgeHTML(myDeckCounts)}</span>
          <button type="button" class="ar3-chip ar3-chip-btn" id="arenaAchvBtn" title="Achievements" aria-label="Achievements">🏆</button>
        </div>
        ${resumable ? `<button type="button" class="btn primary ar3-continue" id="continueAsyncBtn"><span aria-hidden="true">▶️</span> Continue <small>Your saved match</small></button>` : ''}
        ${pane === 'casual' ? arenaFormatToggleHTML(std) + `<div class="ar3-modes">${friendTile}${arenaModeTile('startVsPcBtn', '👥', 'Pass &amp; Play', 'Two players, one device')}${arenaModeTile('startCagedPcBtn', '⛓️', 'Caged Fight', 'Both leaders are caged on the enemy board, 4 slots to the right. Break the cage to free yours.')}</div>`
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
  on('duelOpenBtn', ()=>{ if(liveQueueing) cancelLiveRankedQueue(); duelOpen(); });
  on('liveQueueNowBtn', ()=>{ cancelLiveRankedQueue(); if(pvpTicketsLeft()) startMatch('pvp', {standard:false}); else startMatch('ai'); });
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
function designedNodeBase(mapId, key){
  const b = (CONQUEST_MAPS_BASELINE.find(m=> m.id === mapId) || C13_ADMIN_BASE.find(m=> m.id === mapId)   || {nodes:[]}).nodes.find(n=> n.key === key);
  if(b){ const j = JUMPER_SKIRMISHES.find(x=> x.map === mapId && x.before === key);
    if(!j) return b; const c = JSON.parse(JSON.stringify(b)); c.requires = jumperBeforeLinks(c.requires, j); return c; }
  const s = secretEntryOf(mapId, key); if(!s) return {};
  return Object.assign(JSON.parse(JSON.stringify(s.e.node)), {requires: secretDesignedLinks(mapId, key)});
}
function hiddenJustRevealed(key){ const st = hiddenState(); return !!st.found[key] && !st.popped[key]; }
function ambushTheftRoll(){ const cap = ambushTheftCap(), lo = Math.min(10, cap); return lo + Math.floor(Math.random() * (cap - lo + 1)); }
function ambushPopHTML(hb){ return `<div class="ambush-pop-card"><div class="ambush-pop-ico" aria-hidden="true">${hb ? '🐦' : '🦦'}⚔️</div><h3>Ambush!</h3><p>${hb ? 'A Sunfeather war-band drops out of the canopy.' : 'A Rivergate shield-line rises out of the shallows.'}</p><small>Lose, and they run off with some of your Maple Leaves.</small></div>`; }
function showAmbushPop(hb){ document.querySelectorAll('.ambush-pop').forEach(x=> x.remove()); const el = document.createElement('div'); el.className = 'ambush-pop'; el.setAttribute('role', 'alertdialog'); el.setAttribute('aria-label', 'Ambush!'); el.innerHTML = ambushPopHTML(hb); document.body.appendChild(el); pzCall('wayAmbush', el, hb, conquestSelectedMap);   return el; }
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
function deckLevelGapTip(cls){
  return ({'lv-darkred':'Far above your battle rating (75%+ higher)', 'lv-red':'Well above your battle rating (25%+ higher)', 'lv-orange':'A little above your battle rating (10%+ higher)',
    'lv-green':'About your battle rating or below', 'lv-ltgreen':'Your battle rating is twice theirs', 'lv-pink':TX('ui.i2-br-times-n', {n: 2.5}), 'lv-ltpink':TX('ui.i2-br-times-n', {n: 3})})[cls] || '';
}
function mfxSoundOk(key){
  const now = performance.now(); mfxState.stamps = mfxState.stamps.filter(t=> now - t < 1500);
  if(now - mfxState.last < 110 || mfxState.stamps.length >= 5) return false;
  if(key){ if(mfxState.per[key] && now - mfxState.per[key] < 260) return false; mfxState.per[key] = now; }
  mfxState.last = now; mfxState.stamps.push(now); return true;
}
function mfxPlacePatch(layer, el, G, px, py){
  const w = el._w * G.s, h = el._h * G.s, ox = (G.L.width - G.dw) / 2, oy = (G.L.height - G.dh) / 2, left = ox + px / 100 * G.dw - w / 2, top = oy + py / 100 * G.dh - h / 2, layers = layer._bgLayers || [];
  el.style.left = left.toFixed(1) + 'px'; el.style.top = top.toFixed(1) + 'px'; el.style.width = w.toFixed(1) + 'px'; el.style.height = h.toFixed(1) + 'px';
  el.style.backgroundImage = layers.join(', ');
  el.style.backgroundSize = layers.map(l=> /url\(/.test(l) ? `${G.dw.toFixed(1)}px ${G.dh.toFixed(1)}px` : `${G.L.width.toFixed(1)}px ${G.L.height.toFixed(1)}px`).join(', ');
  el.style.backgroundPosition = layers.map(l=> /url\(/.test(l) ? `${(ox - left).toFixed(1)}px ${(oy - top).toFixed(1)}px` : `${(-left).toFixed(1)}px ${(-top).toFixed(1)}px`).join(', ');
}
function mfxSmoke(f){
  for(let i = 0; i < 3; i++){ const s = document.createElement('i'); s.className = 'mfx-smoke'; s.style.setProperty('--dx', ((i - 1) * 6 + (Math.random() - 0.5) * 4).toFixed(1) + 'px'); s.style.animationDelay = (i * 0.14) + 's'; f.appendChild(s); setTimeout(()=> s.remove(), 1900); }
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
function setUiFlag(k, v){ try{ const f = JSON.parse(localStorage.getItem(UI_FLAGS_KEY) || '{}'); f[k] = !!v; localStorage.setItem(UI_FLAGS_KEY, JSON.stringify(f)); }catch(e){} }
function newSkillRibbonHTML(node){
  if(!node || !node.deck || !uiFlag('newSkillRibbon')) return '';
  const defs = getCardDefs(), seenSet = (typeof coachSeen !== 'undefined') ? coachSeen : new Set(), keys = new Set();
  let skills = []; try{ skills = Registry.skills().filter(sd=> !sd.retired && !skillHiddenNow(sd.key)); }catch(e){ return ''; }
  Object.keys(node.deck).forEach(id=>{ const e = (defs[id] && defs[id].effects) || {}; skills.forEach(sd=>{ try{ if(sd.get(e) !== undefined && !seenSet.has('skill-' + sd.key)) keys.add(sd.key); }catch(err){} }); });
  if(!keys.size) return '';
  const list = [...keys].slice(0, 4).map(k=>{ const sd = skills.find(x=> x.key===k); const d = (()=>{ try{ return skillText(sd, 1, {});   }catch(e){ return ''; } })();
    return `<span class="nsr-skill" title="${escapeAttr(d)}">${SKILL_ICON[k] ? SKILL_ICON[k] + ' ' : ''}${escapeHtml(sd.label)}</span>`; });
  return `<div class="new-skill-ribbon" aria-label="${escapeAttr(_t('New skills in this fight'))}"><b>✨ ${escapeHtml(_t('New skill'))}${keys.size > 1 ? 's' : ''}</b>${list.join('')}${keys.size > 4 ? `<small>+${keys.size - 4}</small>` : ''}</div>`;
}
function cnpDropsLineHTML(mapId, node, done){
  if(!node || node.kind === 'tutorial' || node.virtual || c13NodeIsAdminTest(mapId)  ) return '';
  let egg = 0, card = 0; try{ egg = eggChanceFor(node, mapId, !done) || 0; }catch(e){} try{ card = nodeCardDropChance(mapId, node, {repeat: !!done}) || 0; }catch(e){}
  const clan = clanOfMap(mapId), clanP = clan ? clanTokenChance(mapId, node, !done) : 0;
  if(!(egg > 0) && !(card > 0) && !(clanP > 0)) return '';
  const parts = [];
  if(clanP > 0) parts.push(`<span class="cnp-drop" role="img" title="${escapeAttr(CLAN_TOKENS[clan].token())}" aria-label="${escapeAttr(CLAN_TOKENS[clan].token() + ' ' + fmtDropPct(clanP))}"><span aria-hidden="true">${CLAN_TOKENS[clan].icon} ${fmtDropPct(clanP)}</span></span>`);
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
function mapPaidNote(m){ const r = m.conquestRewardEarned || {};
  try{ localStorage.setItem(MAP_PAID_KEY, JSON.stringify({map: m.openedMap, xp: m.xpBefore == null ? 0 : loadXp().xp - m.xpBefore, gold: r.gold || 0, gems: m.conquestGemsEarned || 0})); }catch(e){} }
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
function bal24WinLineHTML(key, weak){ const m = adminModeEnabled ? bal24Mark(key) : null; if(!m || m.win == null) return '';
  const b = (BAL24_PRO_MARKS.rule || {}).band || [0.15, 0.30], inBand = m.win >= b[0] && m.win <= b[1], lo = Math.round(b[0] * 100), hi = Math.round(b[1] * 100);
  return `<p class="panel-sub bal24-winline" data-band="${inBand ? 'in' : 'out'}"><b>${escapeHtml(TX(weak ? 'ui.bal24-wpro-win' : 'ui.bal24-pro-win', {pct: Math.round(m.win * 100)}))}</b> <span class="bal24-band">${escapeHtml(TX(inBand ? 'ui.bal24-band-in' : 'ui.bal24-band-out', {lo, hi}))}</span>${m.flag ? ' ' + bal24PillHTML(key) : ''}${bal24RefLineHTML(key, weak, m)}</p>`; }
function ref6LabelHTML(mapId, node){
  const R = REF6_LABELS, f = adminModeEnabled && node && R && R.fights ? R.fights[mapId + ':' + node.key] : null; if(!f || f[0] == null) return '';
  const pc = x=> Math.round(x), more = [f[3] != null ? TX('ui.ref6-mapref', {pct: pc(f[3])}) : '', f[4] != null ? TX('ui.ref6-ref2', {pct: pc(f[4])}) : ''].filter(Boolean);
  const tip = TX('ui.ref6-tip', {tag: R.tag, date: String(R.generated || '').slice(0, 10), k: R.players, g: f[5] != null ? f[5] : '?', n: R.games, m: R.refGames});
  return `<p class="panel-sub ref6-label" data-ref6-mean="${pc(f[0])}" title="${escapeAttr(tip)}"><b>${escapeHtml(TX('ui.ref6-label', {k: R.players, pct: pc(f[0]), lo: pc(f[1]), hi: pc(f[2])}))}</b>${more.map(t=> ` · <span style="white-space:nowrap">${escapeHtml(t)}</span>`).join('')  }</p>`;
}
function drawSkirmEnemy(mapId, entry, rnd){
  rnd = rnd || Math.random; const list = (entry && entry.decks) || []; if(!list.length) return null;
  const d = list[Math.floor(rnd() * list.length)], deck = Object.assign({}, d.deck || {}); let special = null;
  try{
    const defs = getCardDefs(), cap = Math.max(1, ((PRO_SKIRMISHES && PRO_SKIRMISHES.rule) || {}).maxCopies || 4);
    const pool = (mpEntry(mpTopOf(mapId)).special || []).filter(id=> defs[id] && (deck[id] || 0) < cap && !(defs[id].effects && defs[id].effects.leader));
    if(pool.length && !(entry && entry.weak) && rnd() < SKIRM_SPECIAL_ODDS){
      const copies = Object.keys(deck).flatMap(id=> Array(deck[id] | 0).fill(id));
      if(copies.length){ const out = copies[Math.floor(rnd() * copies.length)], sp = pool[Math.floor(rnd() * pool.length)];
        deck[out]--; if(deck[out] <= 0) delete deck[out]; deck[sp] = (deck[sp] || 0) + 1; special = sp; } }
  }catch(e){}
  return {id: d.id, deck, special};
}
function skirmRankLabel(r){ return r == null ? '' : (r >= 5 ? '5+' : String(r)); }
function skirmEnemyRank(list, id){
  const sorted = (list || []).map((d, i)=> ({id: d.id, s: d.source && d.source.score != null ? +d.source.score : null, i}))
    .sort((a, b)=> (a.s == null || b.s == null) ? a.i - b.i : (b.s - a.s) || (a.i - b.i));
  const k = sorted.findIndex(x=> x.id === id); return k < 0 ? null : k + 1;
}
function skirmRefRating(parts){ const defs = getCardDefs(); return (parts || []).reduce((t, p)=>{ const d = defs[String(p[0]).split('~')[0]]; return t + (d ? (p[1] | 0) * ratingWeightOf(d) * ratingLevelFactor(+p[2] || 0) : 0); }, 0); }
function findProFight(key){
  key = String(key || '').replace(/-(?:B?PRO-\d+|REF)$/, '-SK');
  for(const id of Object.keys(proMapEntries())){ const ent = proMapEntries()[id], e = proEntriesOf(ent).find(x=> x.id === key);
    if(e){ const map = CONQUEST_MAPS.find(m=> m.id === id); if(map) return {map, node: proNodeOf(id, e, ent), entry: e}; } }
  return null;
}
function saveRefPlayPrefs(p){ try{ localStorage.setItem(REF_PLAY_KEY, JSON.stringify({on: !!p.on, set: p.set || refDefaultSet(), v: 2})); }catch(e){} }
function setXrefVs(entId, proId){ let o = {}; try{ o = JSON.parse(localStorage.getItem(XREF_VS_KEY) || '{}') || {}; }catch(e){} o[entId] = proId; try{ localStorage.setItem(XREF_VS_KEY, JSON.stringify(o)); }catch(e){} }
function findXrefFight(key){
  for(const id of Object.keys(proMapEntries())){ if(xrefKeyOf(id) !== key) continue;
    const ent = proMapEntries()[id], vs = xrefVsFor(id), e = proEntriesOf(ent).find(x=> x.id === vs), map = CONQUEST_MAPS.find(m=> m.id === id); if(!e || !map) return null;
    const ck = id + ':REF:' + e.id; let n = PRO_NODE_CACHE.get(ck);
    if(!n){ const pn = proNodeOf(id, e, ent); n = Object.assign({}, pn, {key, name: key + ' vs ' + e.id, icon: '🎯', xref: true, xrefVs: e.id, rules: Object.assign({}, pn.rules), deck: Object.assign({}, pn.deck), leaders: (pn.leaders || []).slice()});
      NODE_MAP_HINT.set(n, id); PRO_NODE_CACHE.set(ck, n); }
    return {map, node: n, entry: e, xref: true}; }
  return null;
}
function xrefPanelHTML(map, node){
  const cur = skirmYou(), ids = refSetIds(), f = findProFight(node.key), dr = f && f.entry ? skirmDrawFor(map, f.entry, node) : null;
  const defs = getCardDefs(), en = dr && dr.enemy, yo = dr && dr.you;
  const sp = en && en.special && defs[en.special] ? ` · ${escapeHtml(TX('ui.ui12-skirm-special', {name: defs[en.special].name}))}` : '';
  const pickHTML = adminModeEnabled ? ` <select data-skirm-you aria-label="${escapeAttr(TX('ui.pref-xref-you'))}"><option value="my" ${cur === 'my' ? 'selected' : ''}>${escapeHtml(TX('ui.ui10-my-deck'))}</option>${ids.map(sid=> `<option value="${escapeAttr(sid)}" ${sid === cur ? 'selected' : ''}>${escapeHtml(refSetLabelTX(sid))}</option>`).join('')}</select>` : '';
  return `<div class="pref-xref skirm-you ui12-skirm" style="margin:6px 0;">
    <p class="panel-sub skirm-enemy ui12-skirm-row" data-skirm-side="enemy">${escapeHtml(TX('ui.pref-xref-vs'))} ${en ? `<b class="ui12-skirm-id">${escapeHtml(en.id)}</b> ${skirmRankHTML(en.rank, en.of)}` : ''} <span>${escapeHtml(TX(node.weak ? 'ui.bal11-wk-enemy' : 'ui.ui10-skirm-enemy'))}</span>${sp}</p>
    <p class="panel-sub ui12-skirm-row" data-skirm-side="you"><label>${escapeHtml(TX('ui.pref-xref-you'))}${pickHTML}</label> ${yo ? `<b class="ui12-skirm-id">${escapeHtml(yo.label)}</b> ${skirmRankHTML(yo.rank, yo.of)}` : ''}</p>
    ${bal24WinLineHTML(node.key, node.weak)  }
  </div>`; 
}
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
async function setDecorGate(map, lkey, fromKey){
  const o = Object.assign({}, (mapLayoutOf(map.id)||{})[lkey] || {});
  const spot = lkey.startsWith('~spot:') ? FEATURE_SPOTS.find(sp=> '~spot:' + sp.key === lkey) : null;
  const cur = lkey.startsWith('~spot:') ? (spot ? spotAfter(spot) : null) : decorAfter(map.id, lkey, null);
  o.after = cur === fromKey ? '' : fromKey;
  if(!mapLayoutOverrides[map.id]) mapLayoutOverrides[map.id] = JSON.parse(JSON.stringify(mapLayoutFileOf(map.id) || {}));
  mapLayoutOverrides[map.id][lkey] = o;
  const published = await publishMapLayout(map.id);
  const n = map.nodes.find(x=> x.key === fromKey);
  showToast(o.after ? TX('toast.it-now-appears-after', {v1: n ? n.name : fromKey, v2: published ? ' · published' : ''}) : TX('toast.it-s-always-there-now', {v1: published ? ' · published' : ''}), 'ok');
}
function tutPairCentred(map, pos){
  const idx = map.nodes.map((n, i)=> n.kind === 'tutorial' ? i : -1).filter(i=> i >= 0 && pos[i]);
  if(!idx.length) return pos;
  const out = pos.slice();
  idx.forEach(i=>{ out[i] = {x: map.nodes[i].stage === 2 ? 64 : 36, y: 52}; });
  return out;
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
function dungeonKeyRingHTML(){
  try{ if(!dailyDungeonsOpen()) return ''; }catch(e){ return ''; }
  const cap = dungeonKeyCap(), next = dungeonKeyCapNext(), c = canRaiseDungeonKeyCap();
  return `<div class="forge-upgrade forge-keyring" role="group" aria-label="${escapeAttr(TX('ui.keyring-title'))}">
    <div class="fu-now" title="${escapeAttr(TX('ui.keyring-tip'))}"><b>${escapeHtml(TX('ui.keyring-title'))}</b> <small>${escapeHtml(TX('ui.keyring-holds', {cap}))}</small></div>
    ${next ? `<div class="fu-next"><span>${escapeHtml(TX('ui.keyring-next', {cap: next.cap}))}</span>
      <button type="button" class="btn small primary" id="forgeKeyCapBtn" ${c.ok ? '' : 'aria-disabled="true"'}>${escapeHtml(TX('ui.keyring-btn'))}${btnCostHTML(next.cost, next.strange ? [{icon: matIconHTML('strange-materia', {size: 'sm', tap: false}), need:next.strange, have:ownedCount('strange-materia'), label:strangeMateriaSourceText()}] : [])}</button></div>`
      : `<div class="fu-next"><span>${escapeHtml(TX('ui.keyring-max', {cap}))}</span></div>`}
  </div>`;
}
function isPremiumPlayer(){
  if((typeof adminModeEnabled !== 'undefined' && adminModeEnabled) || (typeof adminAllowed === 'function' && adminAllowed())) return true;
  try{ return cloudPremium === true; }catch(e){ return false; }
}
function dungeonSweepableFloor(map, node){ return !!(map && node && isDailyDungeonMap(map) && node.floor > 0 && node.floor <= dungeonBestFloor(map.id)); }
function dungeonSweepNode(map){ if(!isDailyDungeonMap(map)) return null; const best = Math.min(map.nodes.length, dungeonBestFloor(map.id)); return best > 0 ? map.nodes[best - 1] : null; }
function dungeonNoKeysText(){ return TX('ui.dungeon-no-keys', {h: Math.max(1, Math.round(dungeonNextTicketMs() / 3600000)), cap: dungeonKeyCap()}); }
function dungeonSweepLocked(btn){ try{ denyShake(btn); }catch(e){} try{ SoundKit.deny && SoundKit.deny(); }catch(e){} showToast(TX('ui.dungeon-sweep-locked'), 'warn'); }
function dungeonBestFloor(mapId){ const s = loadDungeonTickets(), map = CONQUEST_MAPS.find(m=> m.id === mapId);
  return Math.max((s.best && s.best[mapId]) | 0, map ? dungeonFloorProgress(map).done : 0); }
function dungeonFloorWon(mapId, floor){ const best = dungeonBestFloor(mapId), s = loadDungeonTickets(); s.best = s.best || {};
  s.best[mapId] = Math.max(best, floor | 0); saveDungeonTickets(s); }
function dungeonKeyRuleText(){ return TX('ui.dungeon-key-rule', {cap: dungeonKeyCap()}); }
function pl2CoopPaneOn(){ try{ return pl2ArenaPane === 'coop' && gdPlayerOpen(); }catch(e){ return false; } }
function pl2ArenaTabsHTML(){
  let open = false; try{ open = gdPlayerOpen(); }catch(e){}
  const pane = sw2ArenaPane(), on = pane === 'coop', b = (k, ico, label, sel)=> `<button type="button" class="tab-btn ${sel ? 'active' : ''}" role="tab" aria-selected="${sel}" data-pl2-arena="${k}"><span class="tab-emoji" aria-hidden="true">${ico}</span> ${escapeHtml(label)}</button>`;
  return `<div class="pl2-arena-tabs" role="tablist">${b('modes', '🏅', TX('ui.sw2-ranked'), pane === 'modes')}${b('casual', '👥', TX('ui.sw2-casual'), pane === 'casual')}</div>`;
}
function pl2OpenCoopPop(id){
  id = id || 'hollow';
  document.querySelectorAll('.pl2-coop-pop').forEach(x=> x.remove());
  const w = document.createElement('div'); w.className = 'pl2-coop-pop'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', gdThemedName(id));
  w.innerHTML = `<div class="pl2-coop-back" data-pl2-coop-close></div><div class="panel dungeons-panel pl2-coop-box"><button type="button" class="pl2-coop-x" data-pl2-coop-close aria-label="✕">✕</button><div class="dg-list">${groupDungeonCardHTML(id)}</div></div>`;
  document.body.appendChild(w);
  w.addEventListener('click', e=>{ if(e.target.closest('[data-pl2-coop-close]') || e.target.closest('[data-gd-open]')) setTimeout(()=> w.remove(), 0); });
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
function gdMyName(){ return (myProfile && myProfile.name) || TX('ui.ar3-you'); }
function gdFloorName(idx, id){ const f = gdType(id).floors[idx]; return f ? TX(f.nameKey) : ''; }
function gdCost(){ return CoopM ? CoopM.ENERGY_COST : 5; }
function gdFillerDeck(seed, seat){
  try{
    if(!Ghosts || !Ghosts.generateGhostDeck) return null;
    const all = gdDefs(), defs = {}; Object.keys(all).forEach(id=>{ const d = all[id]; if(d && !d.token && !d.test && !CoopM.unsupportedCard(d) && !CoopM.noSlotCard(d)) defs[id] = d; });
    return Ghosts.generateGhostDeck(defs, 1  , ((seed >>> 0) + 7919 * (seat + 1)) >>> 0);
  }catch(e){ return null; }
}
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
function gdDeckOk(){ try{ return deckSizeOkOrWarn(); }catch(e){ return true; } }
async function gdProbeServer4p(){
  if(GD.server4p != null || !sbClient) return GD.server4p;
  try{ const { error } = await sbClient.rpc('join_coop_room_v2', {p_code: 'ZZZZZZ'}); GD.server4p = !(error && rpcMissing(error)); }catch(e){ GD.server4p = false; }
  return GD.server4p;
}
function gdCodeValid(v){ return /^[A-Z0-9]{4,6}$/.test(String(v || '')); }
function gdLocalCodes(){ try{ const o = JSON.parse(localStorage.getItem(GD_LOCAL_CODES_KEY) || '{}'), now = Date.now(); Object.keys(o).forEach(k=>{ if(!(o[k] > now)) delete o[k]; }); return o; }catch(e){ return {}; } }
function gdLocalFree(key){ try{ const o = gdLocalCodes(); delete o[key]; localStorage.setItem(GD_LOCAL_CODES_KEY, JSON.stringify(o)); }catch(e){} }
function gdPrivateClose(){ document.querySelectorAll('.gd-priv').forEach(x=> x.remove()); }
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
function gdFindBeat(){ const F = GD.find; if(!F || !F.net || F.met) return; F.beat = Date.now(); F.net.send({t: 'look', from: F.me, since: F.t0, typeId: F.typeId, hash: GD.defsHash}); }
function gdFindStop(){ const F = GD.find; if(!F) return; clearInterval(F.timer); if(F.net) try{ F.net.close(); }catch(e){} GD.find = null; }
function gdFindStart(){ const S = GD.s; if(!S || !S.canStart()) return; S.room.seats[0].deck = publicDeck(myDeckCounts); S.room.seats[0].leader = matchLeaderId(); S.start(); }
async function gdFindCpu(){
  const F = GD.find; if(!F) return; const typeId = F.typeId; gdFindStop(); if(GD.s){ try{ GD.s.leave(); }catch(e){} GD.s = null; } GD.phase = 'closed';
  await gdCreate(true, typeId); if(GD.s && GD.kind === 'solo') gdFindStart(); else if(!GD.s) gdHide();
}
function gdFindLost(){
  const F = GD.find; if(!F) return; if(F.met) gdFindDrop(); if(F.net) try{ F.net.close(); }catch(e){} F.net = null; F.why = 'lost'; F.ask = true; gdRender();
}
function gdFindAct(a){
  if(!GD.find) return;
  if(a === 'leave') return gdClose(true);
  if(a === 'cpu') return gdFindCpu();
  if(a === 'keep'){ GD.find.ask = false; GD.find.kept = true; if(!GD.find.net) gdFindListen(); return gdRender(); }
}
function gdCpuDelay(T, seat){ const first = !T || (T.round | 0) <= 1, ms = Math.round(first ? 500 + Math.random() * 1000 : 500 + Math.random() * 2500); try{ (GD.cpuDrawn = GD.cpuDrawn || []).push({round: T ? T.round : 0, seat, ms}); if(GD.cpuDrawn.length > 60) GD.cpuDrawn.shift(); }catch(e){} return ms; }
function gdBegin(kind, code, host, opts){
  opts = opts || {};
  let transport = opts.transport || (kind === 'live' ? CoopM.supabaseTransport(sbClient, opts.key || code, {private: !!GD.server4p, clean: netClean  }) : kind === 'local' ? CoopM.broadcastChannelTransport(opts.key || code) : null);
  if(!transport){ if(!host){ gdNote(TX('ui.ar3-not-found')); return; } GD.hub = CoopM.createHub(); kind = 'solo'; }
  const peerId = opts.peerId || (kind === 'live' ? cloudUserId : gdLocalPeerId());
  if(!transport) transport = GD.hub.connect(peerId);
  GD.net = transport; transport.onMessage(castleEmoteNet);
  Object.assign(GD, {kind, code, paid: [], energyPaid: 0, floorEnd: null, endInfo: null, leaveArm: 0, note: ''});
  const maxHumans = opts.maxHumans   || (kind === 'live' ? (GD.server4p ? 4 : GD_LIVE_MAX_BEFORE_SQL) : kind === 'solo' ? 1 : 4);
  gdDefs();
  GD.s = CoopM.createSession({transport, me: {peerId, name: gdMyName(), deck: publicDeck(myDeckCounts), leader: matchLeaderId(), castle: myCharacterId, castleHp: gdCastleHp(), avatar: (()=>{ try{ return loadAvatar(); }catch(e){ return null; } })()  }, host, code,
    typeId: GD.typeId || 'hollow'  , deps: gdDeps(), maxHumans, onEvent: gdOnEvent, apply: gdApply, batchMs: opts.batchMs, cpuDelay: opts.cpuDelay || gdCpuDelay});
  GD.phase = host ? 'lobby' : 'connecting'; gdPrivateClose(); if(host) GD.priv = null;
  if(!host && !opts.auto  ){ clearTimeout(GD.joinTimer); GD.joinTimer = setTimeout(()=>{ if(GD.phase === 'connecting'){ gdClose(true); gdNote(TX('ui.ar3-not-found')); } }, 6000); }
  if(!opts.restore) gdShow();
}
function gdOnEvent(kind, d){
  const S = GD.s; if(!S) return;
  if(kind === 'roster'){ if(d && d.typeId && CoopM.DUNGEONS[d.typeId]) GD.typeId = d.typeId;   if(GD.phase === 'connecting'){ GD.phase = 'lobby'; clearTimeout(GD.joinTimer); GD.priv = null; gdPrivateClose(); } if(GD.phase === 'lobby') gdRender(); else gdRenderCoopBar(); return; }
  if(kind === 'full'){ showToast(TX('ui.ar3-full'), 'warn'); gdClose(true); return; }
  if((kind === 'floor' && !d.T) || (kind === 'caughtUp' && d.refused)) return gdDefsDiffer();
  if(kind === 'start'){ gdFindStop();   if(S.defsOk === false) return; GD.startSeed = d.seed >>> 0; gdFillCpuSeats(d);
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
function gdLedger(){ try{ const o = JSON.parse(localStorage.getItem(GD_LEDGER_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } }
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
function gdFullPaysLeft(){ let s = null; try{ s = JSON.parse(localStorage.getItem(GD_PAY_DAY_KEY) || 'null'); }catch(e){} return Math.max(0, GD_FULL_PAY_PER_DAY - (s && s.day === localDayKey() ? s.n | 0 : 0)); }
function gdPayLineHTML(){ return `<span class="mp1-gd-pay">💰 ${escapeHtml(TX(gdFullPaysLeft() > 0 ? 'ui.mp1-gd-pay-full' : 'ui.mp1-gd-pay-used'))}</span>`; }
function gdRunEnded(how){
  const S = GD.s, cleared = S ? S.results.filter(x=> x === 'won').length : 0, total = gdPartCount(S && S.T ? S.T.typeId : GD.typeId);
  GD.phase = 'end'; GD.endInfo = {how, cleared, total};
  if(S && S.T && cleared && !GD.paid.some(p=> p.key === GD.startSeed + ':run')) try{ gdPayFloor({T: S.T}); }catch(e){}
  if(!cleared) gdEnergyBack();
  if(how === 'hostLeft') showToast(TX('ui.ar3-host-left'), 'warn');
  if(how !== 'left' && GD.kind === 'live' && S && S.isHost && GD.roomId) try{ sbClient.from('coop_rooms').update({status: 'done', updated_at: new Date().toISOString()}).eq('id', GD.roomId).then(()=>{}, ()=>{}); }catch(e){}
}
function gdMapId(id){ try{ const d = CoopM && CoopM.DUNGEONS[id || 'hollow']; return mapIdAt(id === 'hollow' || !id ? GD_OPEN_AFTER_MAP : d && d.mapNumber); }catch(e){ return null; } }
function gdShow(){
  let ov = document.getElementById('gdOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'gdOverlay'; ov.className = 'gd-overlay'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); document.body.appendChild(ov); gdWireOverlay(ov); }
  if(GD.phase === 'fight'){ gdHide(); return; }
  ov.hidden = false; document.body.classList.add('gd-open');
  gdRender();
}
function gdHeadHTML(title, sub){
  return `<header class="gd-head"><div class="gd-title"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</div>
    <button type="button" class="btn small gd-leave ${GD.leaveArm > Date.now() ? 'is-armed' : ''}" data-gd-act="leave">${escapeHtml(GD.leaveArm > Date.now() ? TX('ui.ar3-leave-sure') : TX('ui.ar3-leave'))}</button></header>`;
}
function gdConnectingHTML(){ return gdHeadHTML(`👥 ${escapeHtml(gdThemedName(GD.typeId))}`, escapeHtml(TX('ui.ar3-room-title', {code: GD.code}))) + `<p class="gd-wait">${escapeHtml(TX('ui.ar3-connecting'))}</p>`; }
function gdLobbyHTML(){
  const S = GD.s, r = S.room || {seats: []}, me = S.me.peerId, host = S.isHost, mySeat = S.mySeat(), id = CoopM.DUNGEONS[r.typeId] ? r.typeId : GD.typeId, dg = gdType(id);
  const seatTile = (x, i)=>{
    const label = `<span class="gd-seat-where">${escapeHtml(TX('ui.coop2-seat-' + i))}</span>`;
    if(!x) return `<div class="gd-seat seat-${i} is-empty">${label}<span class="dg1-seat-plus" aria-hidden="true">＋</span><b>${escapeHtml(TX('ui.ar3-seat-empty'))}</b><small>${escapeHtml(TX('ui.ui3-seat-cpu-start'))}</small></div>`;
    if(x.cpu) return `<div class="gd-seat seat-${i} is-cpu">${label}<span class="dg1-seat-plus" aria-hidden="true">🤖</span><b>${escapeHtml(TX('ui.coop2-cpu-name'))}</b><small>${escapeHtml(TX('ui.ui3-cpu-random'))}</small></div>`;
    const isHost = x.peerId === r.hostId, isMe = x.peerId === me;
    const state = isHost ? `👑 ${escapeHtml(TX('ui.ar3-host'))}` : !x.connected ? `📴 ${escapeHtml(TX('ui.ar3-away'))}` : x.ready ? `✅ ${escapeHtml(TX('ui.ar3-ready'))}` : `⏳ ${escapeHtml(TX('ui.ar3-not-ready'))}`;
    const look = isMe ? loadAvatar() : (x.avatar && typeof x.avatar === 'object' ? x.avatar : null);
    return `<div class="gd-seat seat-${i} ${isMe ? 'is-me' : ''} ${x.ready || isHost ? 'is-ready' : ''}${look ? ' ui16-seat' : ''}" ${look ? ui16LookAttrs(look) : ''}>${label}${look ? `<span class="ui16-seat-av">${avatarHTML(look, 30)}</span>` : ''}<b class="ui16-name">${look ? ui16NameHTML(look, x.name || '?') : escapeHtml(x.name || '?')}${isMe && x.name !== TX('ui.ar3-you') ? ` <em>(${escapeHtml(TX('ui.ar3-you'))})</em>` : ''}</b><small class="dg1-seat-state">${state}</small></div>`;
  };
  const mine = mySeat != null && r.seats[mySeat];
  const waiting = host && !S.canStart();
  const friends = GD.kind === 'live' && host ? gdFriendsHTML() : '';
  const kindNote = TX(GD.kind === 'live' ? 'ui.coop2-kind-live' : GD.kind === 'solo' ? 'ui.coop2-kind-solo' : 'ui.ar3-kind-local');
  const art = dg.art ? fieldArtOf(dg.art) : '', n = dg.floors.length;
  const types = gdOpenTypes(), others = types.length > 1 ? `<nav class="dg1-switch" aria-label="${escapeAttr(TX('ui.dungeon1-switch'))}"><span>${escapeHtml(TX('ui.dungeon1-switch'))}</span>${types.map(t=>{ const d = CoopM.DUNGEONS[t], on = t === id;
      return `<button type="button" class="dg1-switch-btn${on ? ' is-on' : ''}" data-gd-act="switch" data-type="${escapeAttr(t)}" ${on ? 'aria-current="true"' : ''} ${!host && !on ? `aria-disabled="true" title="${escapeAttr(TX('ui.ar3-waiting-host'))}"` : ''}>${d.icon} ${escapeHtml(gdThemedName(t))}</button>`; }).join('')}</nav>` : '';
  const track = `<ol class="dg1-track" style="--dg1-n:${n}" aria-label="${escapeAttr(TX('ui.coop2-group-facts', {floors: n, n: dg.players, energy: gdCost()}))}">${dg.floors.map((f, i)=> `<li class="dg1-part${f.boss ? ' is-boss' : ''}"><span class="dg1-stop"><i>${i + 1}</i></span><span class="dg1-part-ico" aria-hidden="true">${f.icon}</span><b>${escapeHtml(TX(f.nameKey))}</b><small>${f.boss ? escapeHtml(TX(f.boss.nameKey)) + ' · ' : ''}${escapeHtml(TX('ui.rb2-turns', {n: CoopM.partTurns(id, i)}))  }</small></li>`).join('')}</ol>`;
  const pay = Array.from({length: n}, (_, k)=> n - k).map(w=> `<span class="dg1-pay-cell"><b>${w}/${n}</b> ${Math.round(CoopM.runFactor(w, n) * 1000) / 10}%</span>`).join('');
  return gdHeadHTML(`👥 ${escapeHtml(TX('ui.ar-group-name'))}`, '') + `
    <div class="gd-lobby dg1-room" style="--dg1-a:${escapeAttr(dg.tint ? dg.tint[0] : '#2a2018')}; --dg1-b:${escapeAttr(dg.tint ? dg.tint[1] : '#140e0a')}">
      <section class="dg1-banner">${art ? `<img class="dg1-banner-art" src="${escapeAttr(art)}" alt="">` : ''}<span class="dg1-banner-ico" aria-hidden="true">${dg.icon}</span>
        <div class="dg1-banner-text"><h2>${escapeHtml(gdThemedName(id))}</h2>${dg.blurbKey ? `<p>${escapeHtml(TX(dg.blurbKey))}</p>` : ''}
          <p class="dg1-facts">${gdKindLine()}<span>${escapeHtml(TX('ui.coop2-group-facts', {floors: n, n: dg.players, energy: gdCost()}))}</span>${gdPayLineHTML()}</p></div></section>
      ${others}
      ${track}
      <div class="gd-seats-grid coop2-seats dg1-seats" style="--dg1-seats:${r.seats.length}" aria-label="${escapeAttr(TX('ui.ar3-seats'))}">
        ${r.seats.map(seatTile).join('')}
      </div>
      <p class="gd-people-line" id="gdPeople">${gdPeopleHTML(gdRoomCounts() || {fixed: true})} <span class="gd-note">${escapeHtml(kindNote)}</span></p>
      ${GD.kind === 'solo' ? '' : `<div class="gd-code-row"><span>${escapeHtml(TX('ui.ar3-code-label'))}</span><b class="gd-code" id="gdCode">${escapeHtml(GD.code)}</b><button type="button" class="btn small" data-gd-act="copy">📋 ${escapeHtml(TX('ui.ar3-copy'))}</button></div>`}
      <p class="dg1-rules">${escapeHtml(TX('ui.dungeon1-rules'))}</p>
      <details class="dg1-more"><summary>${escapeHtml(TX('ui.dungeon1-more'))}</summary>${''  }
        <h4 class="dg1-more-h">${escapeHtml(TX('ui.fp1-dungeon-rules'))}</h4>
        <ul><li>${escapeHtml(TX('ui.dungeon1-carry'))}</li><li>${escapeHtml(TX('ui.dungeon1-arrive', {min: CoopM.FREE_TURNS[0], max: CoopM.FREE_TURNS[1]}))}</li><li>${escapeHtml(TX('ui.dungeon1-rows'))}</li><li>${escapeHtml(TX('ui.rb2-how-turns'))}</li><li>${escapeHtml(TX('ui.dungeon2-clear'))  }</li>
          <li class="gd-deckline">🃏 ${escapeHtml(TX('ui.ar3-deck-line', {n: deckTotal(publicDeck(myDeckCounts))}))} · ⚡ ${escapeHtml(TX('ui.ar3-energy-line', {n: gdCost()}))}</li></ul>
        <p class="dg1-pay"><span>${escapeHtml(TX('ui.dungeon1-pay-title'))}</span>${pay}</p>
        <h4 class="dg1-more-h">${escapeHtml(TX('ui.fp1-multiplayer-rules'))}</h4>
        <ul><li class="coop2-how">${escapeHtml(TX('ui.coop2-how'))}</li></ul></details>
      ${friends}
    </div>
    <footer class="gd-foot">
      ${host ? `<button type="button" class="btn primary" data-gd-act="start" ${waiting ? 'aria-disabled="true"' : ''}>⚔️ ${escapeHtml(TX('ui.ar3-start'))}</button>${waiting ? `<small>${escapeHtml(TX('ui.ar3-need-ready'))}</small>` : ''}`
        : `<button type="button" class="btn ${mine && mine.ready ? '' : 'primary'}" data-gd-act="ready">${escapeHtml(mine && mine.ready ? TX('ui.ar3-not-ready-btn') : TX('ui.ar3-ready'))}</button><small>${escapeHtml(TX('ui.ar3-waiting-host'))}</small>`}
    </footer>`;
}
function gdInvite(id, name){
  if(!sbClient || !id) return;
  try{ const ch = sbClient.channel('bw-coop-inv-' + id); ch.subscribe(st=>{ if(st !== 'SUBSCRIBED') return; ch.send({type: 'broadcast', event: 'invite', payload: {code: GD.code, from: cloudUserId, name: gdMyName()}}); setTimeout(()=>{ try{ sbClient.removeChannel(ch); }catch(e){} }, 4000); });
    showToast(TX('ui.ar3-invite-sent', {v1: name}), 'ok'); }catch(e){}
}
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
function gdDecorateBoard(m){
  const S = GD.s; if(!m || !m.coop || !S) return;
  const range = m._slotRange || 0, defs = getCardDefs();
  Object.values(S.pending).forEach(p=>{ if(p.kind !== 'play' || p.row == null) return;
    const rowEl = p.row ? document.querySelector(`#battlefieldInner .reserve-row[data-respid="1"][data-resrow="${p.row}"]`) : document.getElementById('rowMine'); if(!rowEl) return;
    const cells = rowEl.querySelectorAll(':scope > .board-card'), el = cells[p.slot + range]; if(!el || el.dataset.uid) return;
    const hc = m.players[1].hand.find(h=> h.uid === p.uid), d = hc && defs[hc.defId]; if(!d) return;
    el.className = 'board-card coop-pending'; el.removeAttribute('data-slot'); el.innerHTML = `<span class="coop-ghost">${cardIcoHTML(d)}</span><span class="coop-lock" aria-hidden="true">🔒</span>`; el.title = TX('ui.coop2-pending'); });
  const front = document.getElementById('rowMine'); if(front) front.dataset.coopOwner = gdRowLabel(m, 0);
}
function dungeon1PayLineHTML(p){ const r = p && p.run; if(!r) return ''; return `<p class="gd-note dg1-pay-line">${escapeHtml(TX('ui.dungeon1-run-pay', {won: r.won, n: r.total, pct: Math.round(r.factor * 1000) / 10}))}</p>`; }
function gdRewardsShow(){
  const fe = GD.floorEnd, S = GD.s; if(!fe || !S) return; gdRewardsClose();
  const p = fe.pay || {}, won = fe.result === 'won', total = gdPartCount(GD.typeId), nextIdx = (fe.idx | 0) + 1, more = won && nextIdx < total;
  if(!fe.chest1){ fe.chest1 = true; const loot = chest1Items({gold: p.gold, dust: p.dust, cards: p.card ? [p.card] : [], egg: p.egg}); loot.slots = true;
    loot.moment = won && !more;
    if(loot.length){ chest1Play(loot).then(()=>{ if(GD.floorEnd === fe && GD.s) gdRewardsShow(); }); return; } }
  const title = won ? TX('ui.dungeon1-run-cleared', {name: gdThemedName(GD.typeId)}) : fe.reason === 'time' ? TX('ui.ar3-floor-time') : TX('ui.ar3-floor-lost');
  const rank = p.rank ? `<span class="rank-hex rw-mini gd-rank dg2-award rank-${escapeAttr(p.rank)}" aria-label="${escapeAttr(TX('ui.coop2-rank-aria', {rank: p.rank}))}"><i></i><b>${escapeHtml(p.rank)}</b></span>` : '';
  let rewards = '';
  try{ rewards = rewardsPanelHTML({conquestRewardEarned: {gold: p.gold || 0, dust: p.dust || 0}, rewardCardIds: p.card ? [p.card] : [], discoveredThisMatch: [], conquestEggDrop: p.egg || null, conquestRankEarned: p.rank || null}); }catch(e){ rewards = ''; }
  const next = more && S.isHost ? `<button type="button" class="btn primary big" data-gd-rw="next">⬇️ ${escapeHtml(TX('ui.ar3-continue'))} · ${escapeHtml(gdFloorName(nextIdx))}</button>` : '';
  const ov = document.createElement('div'); ov.className = 'pass-overlay winloss-overlay gd-rw-overlay'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', title);
  ov.innerHTML = `<div class="pass-card winloss-card ${won ? 'is-glory' : 'is-fallen'}">
    ${won ? '<div class="wl-rays-clip" aria-hidden="true"><div class="wl-rays"></div></div>' : ''}
    <div class="pass-ico" aria-hidden="true">${won ? '🏆' : '🌊'}</div>
    <h2 class="wl-title">${escapeHtml(title)} ${rank}</h2>
    <p class="winloss-reason">${escapeHtml(TX('ui.ar3-floor', {n: (fe.idx | 0) + 1, total}))} · ${escapeHtml(gdFloorName(fe.idx | 0))} · ${escapeHtml(TX('ui.coop2-dealt', {n: p.dealt || 0}))}</p>${dungeon1PayLineHTML(p)}
    ${rewards}
    ${more && !S.isHost ? `<p class="gd-note">${escapeHtml(TX('ui.ar3-wait-host-next'))}</p>` : ''}
    <div class="winloss-actions">${next}<button type="button" class="btn ${next ? '' : 'primary'} big" data-gd-rw="collect">${escapeHtml(TX('results.raid-claim-collect'))}</button></div></div>`;
  document.body.appendChild(ov);
  ov.addEventListener('click', e=>{ const b = e.target.closest('[data-gd-rw]'); if(!b) return; const a = b.dataset.gdRw; gdRewardsClose(); if(a === 'next' && GD.s) GD.s.nextFloor(); });
  try{ wireWinLossRewardAnim(); }catch(e){}
  setTimeout(()=>{ try{ (ov.querySelector('[data-gd-rw="next"]') || ov.querySelector('[data-gd-rw]')).focus(); }catch(e){} }, 60);
}
function gdWireOverlay(ov){
  ov.addEventListener('click', e=>{
    const f = e.target.closest('[data-gd-find]'); if(f) return gdFindAct(f.dataset.gdFind);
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
function freeRetryNote(m){ const c = m.conquestNode, id = conquestNodeId(c.mapId, c.nodeId), n = mainConquestMaps().findIndex(x=> x.id === c.mapId), was = freeRetryLost(); if((n === 0 || n === 1) && !was.includes(id)) try{ localStorage.setItem(FREE_RETRY_KEY, JSON.stringify(was.concat(id))); }catch(e){} }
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
function markCardRewardsClaimed(nid){ const s0 = cardRewardsClaimed(); s0.add(nid); try{ localStorage.setItem(CARD_REWARD_CLAIMED_KEY, JSON.stringify([...s0])); }catch(e){} }
function markCardRewardGot(nid, ids){ try{ const o = cardRewardGotMap(); o[nid] = [...new Set((o[nid] || []).concat(ids))]; localStorage.setItem(CARD_REWARD_GOT_KEY, JSON.stringify(o)); }catch(e){} }
function teachingCardPick(){
  if(typeof PLAIN_REWARDS_UPTO_MAP === 'number' && PLAIN_REWARDS_UPTO_MAP >= 1) return null;
  const f = loadDialogueFlags(), defs = getCardDefs(), fac = loadFactionChoice(), arch = fac === 'hummingbirds' ? 'Hummingbird' : fac === 'otters' ? 'Otter' : null;
  for(const k of TEACH_KEYS){
    if(f['teach:' + k]) continue;
    if(skillHiddenNow(k)) continue;
    const ok = id=>{ const d = defs[id]; return d && d.effects && d.effects[k] != null && !d.token && !d.test && !isEquipmentDef(d) && !d.hidden && !d.tutorial && !(d.cost > 0) && !isUnattainable(d) && !isClanOwn(d)   && ['common','starter','basic'].includes(d.rarity || 'common') && (d.attack||0) + (d.health||0) <= 9 && !(myDeckCounts[id] > 0); };
    const pool = Object.keys(defs).filter(ok); if(!pool.length) continue;
    const mine = arch ? pool.filter(id=> (defs[id].archetypes||[]).includes(arch)) : [];
    const from0 = mine.length ? mine : pool;
    let better = []; try{ better = from0.filter(id=> weakestDeckCard(id)); }catch(e){}
    const from = better.length ? better : from0; return from[Math.floor(Math.random() * from.length)];
  }
  return null;
}
function noteSwapOfferShown(){ try{ localStorage.setItem(SWAP_OFFERS_KEY, String(swapOffersShown() + 1)); }catch(e){} }
function cardSkillCount(d){ const e = (d && d.effects) || {}; return Object.keys(e).filter(k=> e[k] != null && e[k] !== false && e[k] !== 0 && e[k] !== '').length; }
function strictlyDominates(d, o){
  if(!d || !o || d.id === o.id) return false;
  const c = x=> +x.cost || 0, w = x=> +x.wait || 0, a = x=> +x.attack || 0, h = x=> +x.health || 0;
  if(c(d) > c(o) || w(d) > w(o) || a(d) < a(o) || h(d) < h(o) || cardSkillCount(d) < cardSkillCount(o)) return false;
  return c(d) < c(o) || w(d) < w(o) || a(d) > a(o) || h(d) > h(o);
}
function swapOptsFor(item){ return item && item.teach === 'lumber' ? {anyCost: true, legacy: true} : item && item.forced ? {legacy: true} : null; }
function deckSwapSuggestion(outId, skip){
  const defs = getCardDefs();
  const pool = getDraftableIds().filter(id=> defs[id] && !defs[id].locked && ownedForDeck(id) && (!(defs[id].cost > 0) || pitchingUnlocked()) && !pl1SwapNeverOffer(id, defs));
  return window.BramblewoodDeckCheck.suggest(myDeckCounts, pool, {defs, swapClearlyBetter, swapOutAllowed: (o, i)=> swapOutAllowed(o, i, !!outId), strength: swapStrength,
    eligible: swapEligibleDef, copyLimit: id=> deckCopyLimit(id, defs), costBracket: swapCostBracket, levelOf: getCardLevel, leaderId: myLeaderId, only: outId}, skip);
}
function deckSwapApply(s){
  const was = [s.out, s.in].map(id=> ({id, n: myDeckCounts[id] | 0, picks: deckCopyPicks(id)}));
  myDeckCounts[s.out]--; if(myDeckCounts[s.out] <= 0) delete myDeckCounts[s.out];
  myDeckCounts[s.in] = (myDeckCounts[s.in] | 0) + 1;
  setDeckCopyPicks(s.out, was[0].picks.slice(0, myDeckCounts[s.out] | 0));
  saveMyDeck(); renderMyDeckPanels();
  return ()=>{ was.forEach(w=>{ if(w.n) myDeckCounts[w.id] = w.n; else delete myDeckCounts[w.id]; setDeckCopyPicks(w.id, w.picks); }); saveMyDeck(); renderMyDeckPanels(); };
}
function multiSwapCandidates(inId, deckLeft, defs){
  const dIn = defs[inId]; if(!swapEligibleDef(dIn)) return [];
  const pw = k=> (defs[k].attack||0) + (defs[k].health||0);
  return Object.keys(deckLeft).filter(k=> deckLeft[k] > 0 && defs[k] && swapEligibleDef(defs[k]) && swapOutAllowed(k, inId) && (swapMuchBetterOn() ? swapClearlyBetter(dIn, defs[k], {anyCost:true}) : (swapClearlyBetter(dIn, defs[k], {anyCost:true}) || swapStrength(dIn) > swapStrength(defs[k]))))
    .sort((a, b)=> (swapClearlyBetter(dIn, defs[b]) ? 1 : 0) - (swapClearlyBetter(dIn, defs[a]) ? 1 : 0) || pw(a) - pw(b) || (defs[a].cost||0) - (defs[b].cost||0) || a.localeCompare(b));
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
function saveRaidPartAttempts(l){ try{ localStorage.setItem(RAID_PART_ATTEMPTS_KEY, JSON.stringify(l.slice(-500))); }catch(e){} }
function net1RaidSince(cur, inst, now){
  if(!cur || cur.inst !== inst || !cur.full || !(now - cur.full < NET1_RAID_FULL_MS) || !(cur.maxAt > 0) || !Array.isArray(cur.rows)) return '';
  return new Date(Math.floor((cur.maxAt - NET1_RAID_OVERLAP_MS) / 60e3) * 60e3).toISOString();
}
function markRaidCompleted(def){ const d = raidAutoDone(); if(!def || d[def.id]) return false; d[def.id] = Date.now(); try{ localStorage.setItem(RAID_AUTO_KEY, JSON.stringify(d)); }catch(e){} return true; }
async function adminRestartRaid(def){
  const now = Date.now(), cycle = RaidM.cycleOf(now);
  let live = false;
  if(typeof sbClient !== 'undefined' && sbClient && cloudCardAdmin){
    try{ const { error } = await sbClient.rpc('admin_restart_raid', {p_raid_id: def.id, p_instance: null}); live = !error; }catch(e){ live = false; } }
  if(live){ delete liveRaidRestarts[def.id + ':' + cycle]; try{ await liveRefreshRaidRestarts(def.id, cycle); }catch(e){} }
  else { const l = loadRaidLocalRestarts().filter(r=> r.cycle >= cycle - 1); l.push({raidId: def.id, cycle, instance: null, at: now}); try{ localStorage.setItem(RAID_RESTARTS_KEY, JSON.stringify(l.slice(-50))); }catch(e){} }
  return {live, at: now};
}
async function confirmAdminRestartRaid(def){
  if(!adminModeEnabled || !def) return false;
  const go = await bwConfirm({title: TX('dialog.raid-restart-title', {name: def.name}), body: TX('dialog.raid-restart-body'), okLabel: TX('ui.raid-restart'), centre: true});
  if(!go) return false;
  const r = await adminRestartRaid(def);
  showToast(r.live ? TX('toast.raid-restarted-live', {name: def.name}) : TX('toast.raid-restarted-local', {name: def.name}), 'ok');
  return true;
}
async function checkRaidFalls(){
  try{ if(typeof sbClient === 'undefined' || !sbClient || LiveData.available === false) return false;
    const live = liveRaidDefs(); if(!live.length) return true; const hardest = live[live.length - 1]; let all = true;
    for(const def of live){ const cycle = RaidM.cycleOf(Date.now()), inst = myRaidInstance(def, cycle);
      if(!(await liveRefreshRaidParts(def.id, cycle)) || !(liveRaidParts[def.id + ':' + cycle] || {}).full) all = false;
      const st = currentRaidStateFor(def); if(!st.defeated) continue;
      const key = 'raidFall:' + def.id + ':' + cycle + (st.gen ? ':g' + st.gen : '') + (inst > 1 ? ':i' + inst : ''); if(loadDialogueFlags()[key]) continue;
      setDialogueFlag(key, true);
      const rows = ((liveRaidParts[def.id + ':' + cycle] || {}).rows || []).slice().sort((a, b)=> (b.at||0) - (a.at||0)), last = rows[0];
      const fresh = last && Date.now() - (last.at||0) < NET1_WORLD_MS + 60e3;
      showToast(TX('toast.has-fallen', {name: def.name, v2: last && last.name ? ` The last blow: ${last.name}.` : ''}), 'ok');
      if(fresh && def === hardest){ grantCurrency('dust', econPay('raids', 'dust', 5)); grantCurrency('gold', econPay('raids', 'gold', 4));   setTimeout(()=> showToast(TX('toast.for-being-there-when-it-fell'), 'ok'), 2600); }
    } return all; }catch(e){ return false; }
}
function raidStageOpts(extra){ return Object.assign({fieldRules: raidStageFieldRules, fieldName: raidStageFieldName}, extra || {}); }
function raidLocale(){ try{ const c = (window.BramblewoodI18n && window.BramblewoodI18n.current && window.BramblewoodI18n.current()) || 'en';
  return (typeof Intl !== 'undefined' && Intl.NumberFormat.supportedLocalesOf([c]).length) ? c : undefined; }catch(e){ return undefined; } }
function raidNum(n){ return Math.round(Number(n) || 0).toLocaleString(raidLocale()); }
function raidPhaseOf(ps){ const bars = Math.max(1, ps.def.bars|0); return ps.defeated ? bars : Math.max(1, Math.min(bars, bars - Math.ceil(ps.barsLeft - 1e-9) + 1)); }
function raidClaimTierLabel(t){ return t === 'top1' ? TX('ui.i2-top-n', {n: 1}) : t === 'top10' ? TX('ui.i2-top-n', {n: 10}) : t === 'top50' ? TX('ui.i2-top-n', {n: 50})   : TX('results.raid-tier-participant'); }
function raidRewardCardHTML(id, from){
  const c = raidRewardCardInfo(id, from); if(!c) return '';
  return `<button type="button" class="rw3-card" data-rw3-card="${escapeAttr(id)}" aria-label="${escapeAttr(c.aria + '. ' + c.tip)}" title="${escapeAttr(c.tip)}">`
    + `<span class="rw3-tile">${cardTileHTML(c.d, {inPlay:true})}</span>`
    + `<span class="rw3-txt"><b class="rw3-name">${escapeHtml(c.name)}</b><span class="rw3-rarity"><i style="background:${escapeAttr(c.color)}" aria-hidden="true"></i>${escapeHtml(c.rarity)}</span><span class="rw3-from">🃏 ${escapeHtml(c.fromLabel)}</span></span></button>`;
}
function raidFieldCardsHTML(rules){
  const rows = fieldConditionRows(rules || {}); if(!rows.length) return '<p class="panel-sub">No field effects.</p>';
  return rows.map((row, i)=>{ const hidden = fieldRowHidden(row.key);
    const def = {id:'__fieldcond', name: row.name.replace(/ · .*$/, ''), icon: row.icon, art: hidden ? '' : fieldArtOf(fieldArtKeyOfRow(row, rules)), rarity:'common', field:{label:'🌿 <span class="fl-w">Environment</span>', title: hidden ? '?' : row.text}};
    const card = matchFieldTileHTML(def, `field-cond env-card biome-${fieldEnvBiome(row.key)}`, `tabindex="0" role="img" style="--i:${i}" title="${escapeAttr(row.name + ': ' + (hidden ? fieldRowQTip(row) : row.text))}" aria-label="${escapeAttr('Environment: ' + row.name + '. ' + (hidden ? fieldRowQTip(row) : row.text))}"`,
      `<div class="env-line">${hidden ? '?' : escapeHtml(row.short || '')}</div><div class="env-ribbon" aria-hidden="true">Environment</div>`);
    return `<figure class="ar2-rule">${card}<figcaption><b>${row.icon} ${escapeHtml(row.name)}</b><span>${hidden ? (fieldRowGateTip(row) ? `<i>? ${escapeHtml(fieldRowGateTip(row))}</i>` : '<i>? You learn what it does the first time it happens in a fight.</i>') : keywordizeHTML(escapeHtml(row.text))}</span></figcaption></figure>`; }).join('');
}
function raidParticipationText(p){
  if(p.leading) return TX('ui.raid-leading');
  if(p.strong) return TX('ui.raid-strong');
  if(p.participant) return TX('ui.raid-in');
  return TX('ui.raid-part-progress', {fights: p.fights, nf: p.rules.fights, damage: p.damage.toLocaleString(raidLocale()), nd: p.rules.damage.toLocaleString(raidLocale())});
}
function raidHubCardHTML(def){
  const st = currentRaidStateFor(def), me = myGhostOwnerId(), p = RaidM.participationOf(def, st, me);
  const pct = st.total ? Math.ceil(st.remaining / st.total * 100) : 0;
  const status = st.defeated ? raidRespawnHTML(def, st, null, 'rh-status')
    : `<span class="rh-status"><span class="rh-hp" aria-hidden="true"><span style="width:${Math.max(0, Math.min(100, st.fraction * 100)).toFixed(1)}%"></span></span><b>${pct}%</b> ${escapeHtml(TX('ui.raid-hub-hp-left'))}</span>`;
  const costs = (def.parts || []).map(x=> RaidM.attemptCost(def, x.id, st.stage)), en = costs.map(c=> c.energy), lo = Math.min(...en), hi = Math.max(...en);
  return `<button type="button" class="rh-card${st.defeated ? ' is-down' : ''}${p.participant ? ' is-in' : ''} map-theme-${escapeAttr(raidGroundOf({raidDef: def}))}" data-raid-open="${escapeAttr(def.id)}" aria-label="${escapeAttr(TX('ui.raid-hub-open', {name: def.name || def.id}))}">
    <span class="rh-art">${raidBossIconHTML(def, def.icon || '🐙')}</span>
    <span class="rh-body">
      <span class="rh-name"><b>${escapeHtml(def.name || def.id)}</b>${st.stage && !st.defeated ? ` <span class="r2-stage">${escapeHtml(st.stage.name)}</span>` : ''}</span>
      ${status}
      ${p.fights ? `<span class="rh-me"><small>${escapeHtml(TX('ui.raid-taking-part'))}</small> ${escapeHtml(raidParticipationText(p))}</span>` : ''}
      ${p.fights ? `<span class="rh-rank">${raidTotalRankBadgeHTML(p.damage, {none: true})}${(()=>{ const nx = RaidM.raidTotalRankNext(p.damage); return nx ? ` <small>${escapeHtml(TX('ui.raid-total-rank-next', {n: Math.round(nx.need).toLocaleString(raidLocale()), nextRank: nx.rank}))}</small>` : ''; })()}</span>` : ''  }
      <span class="rh-tags">${st.instance > 1 ? `<span class="rh-tag">${escapeHtml(TX('ui.raid-instance', {n: st.instance}))}</span>` : ''}${raidAutoOpen(def) ? `<span class="rh-tag is-auto">🤖 ${escapeHtml(TX('ui.raid-auto-open'))}</span>` : ''}</span>
    </span>
    ${st.defeated ? '' : `<span class="rh-go" aria-hidden="true">⚔️ ${escapeHtml(TX('ui.raid2-fight'))} · ${costs[0].tickets} 🎫 ${lo === hi ? lo : lo + '–' + hi} ⚡</span>`}</button>`;
}
function raidLastCycle(def, cyc){ const c = cyc - 1; if(raidRowsRead(def, c) === 'yes' || !raidOwnAttempts(def, c).length) return Promise.resolve(false);
  return liveRefreshRaidParts(def.id, c).then(ch=>{ if(ch && raidRowsRead(def, c) === 'wait') setTimeout(()=>{ if(playSubTab === 'raid' && !matchState && document.querySelector('.raid-hub, .raid2-panel')) renderRaidSubTab(document.getElementById('playSubBody')); }, 61000); return ch; }); }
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
async function liveFetchRaidAllies(def, cycle){
  const key = def.id+':'+cycle, cur = raidAllyCache[key];
  if(cur && Date.now() - cur.at < 2*60*1000) return cur.rows;
  if(!sbClient || LiveData.available===false) return [];
  try{
    const { data, error } = await sbClient.from('raid_week_attempts').select('owner_id, display_name, deck, fought_at').like('boss_id', def.id+':%').eq('cycle', cycle).order('fought_at', {ascending:false}).limit(60);
    if(error){ if(liveTableMissing(error)) LiveData.available = false; return []; }
    raidAllyCache[key] = {at: Date.now(), rows: data || []};
    return raidAllyCache[key].rows;
  }catch(e){ return []; }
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
function raidShieldLineHTML(def, st){ const n = raidShieldNow(def, st); if(!(n > 0)) return '';
  return `<p class="r3-note mx-raid-shield" title="${escapeAttr(TX('ui.mx-raid-shield-tip'))}"><span aria-hidden="true">🔷</span> ${escapeHtml(TX('ui.mx-raid-shield', {n}))}</p>`; }
function raidLeaderCapOf(def){ const n = Math.round(Number(def && def.leaderCostCap) || 0); return n > 0 ? n : 0; }
function raidTune(def, k){ const v = def && def.tuning && def.tuning[k]; return (typeof v === 'number' && isFinite(v)) ? v : RAID_TUNE_DEFAULTS[k]; }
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
function raidLowFx(){ return reducedMotion() || !fxAtLeast('low'); }
function raidStrikeBeatMs(){ return Math.max(18, Math.round((raidLowFx() ? 420 : 900) / raidSpeedOf())); }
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
function raidReplayReserveDrop(m, side, uid){
  const pid = side === 'A' ? 1 : 2, rows = m && m.replayReserve && m.replayReserve[pid]; if(!rows) return false;
  let hit = false; rows.forEach(o=> Object.keys(o).forEach(sl=>{ if(String(o[sl]) === String(uid)){ delete o[sl]; hit = true; } }));
  if(hit && typeof document !== 'undefined'){ const el = boardCardEl(uid); if(el && el.closest('.reserve-row')){ const e = document.createElement('div'); e.className = 'board-card empty-slot'; e.setAttribute('aria-hidden', 'true'); el.replaceWith(e); } }
  return hit;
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
function raidSmackTarget(m, round, i, a){ return raidSmackKind(round, a) === 'column' ? {kind:'column', col: raidPickColumn(m, round, i)} : {kind:'row', row: raidSmackRow(m, round, i)}; }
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
function raidRankBadgeHTML(rank, won){
  if(!rank) return '';
  const tip = won ? TX('results.raid-rank-won-tip') : TX('results.raid-rank-tip');
  return `<span class="conquest-rank-badge rank-${escapeAttr(rank)} raid-rank${won ? ' is-emblem' : ''}" title="${escapeAttr(tip)}">${won ? '<i class="raid-rank-crest" aria-hidden="true">✦</i>' : ''}${escapeHtml(TX('results.raid-rank', {rank}))}</span>`;
}
function raidTotalRankBadgeHTML(total, opts){
  opts = opts || {}; if(!RaidM || !RaidM.raidTotalRank) return '';
  const t = Math.max(0, Math.round(Number(total) || 0)), rank = RaidM.raidTotalRank(t), next = RaidM.raidTotalRankNext(t);
  if(!rank && !opts.none) return '';
  const fmt = n=> Math.round(n).toLocaleString(raidLocale());
  const tip = TX('ui.raid-total-rank-tip', {n: fmt(t), next: next ? TX('ui.raid-total-rank-next', {n: fmt(next.need), nextRank: next.rank}) : TX('ui.raid-total-rank-top')});
  const cls = rank ? 'rank-' + rank + (/^U+$/.test(rank) ? ' is-u' : '') : 'is-none';
  return `<span class="conquest-rank-badge raid-total-rank ${escapeAttr(cls)}" title="${escapeAttr(tip)}">${escapeHtml(rank ? TX('ui.raid-total-rank', {raidRank: rank}) : TX('ui.raid-total-rank-none'))}</span>`;
}
function raidReplayPart(m){
  if(!m || m.mode !== 'raidOffline' || !m.raidDef || m.raidPart == null) return null;
  const id = m.raidDef.id, part = m.raidPart, old = m.raidDef;
  return ()=>{ let def = null; try{ def = liveRaidDefs().find(d=> d.id === id) || null; }catch(e){} startRaidPartMatch(def || old, part); };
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
function tutorialPairDone(){
  try{ const done = (loadConquestProgress().completed || []).map(String);
    return (loadTutorialDone() || done.includes('mtut:tutorial')) && (loadTutorial2Done() || done.includes('mtut:tutorial2'));
  }catch(e){ return false; }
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
function countsFromIds(ids, copies){ const c={}; ids.forEach(id=> c[id]=(c[id]||0)+copies); return c; }
function tutorialCuratedPool(pick){
  const wait0 = tutorialBasicsByWait(pick, 0), wait1 = tutorialBasicsByWait(pick, 1);
  return wait0.slice(0, 5).concat(wait1.slice(0, 5));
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
function tutorialStageOpponentDeck(stage, pick){
  const rival = rivalOf(pick);
  const ownOnly = (f, w)=>{ const d = getCardDefs(), by = x=> basicCardIds(x).filter(id=> (d[id].wait||0)===w); return f==='both' ? [...by('otters'), ...by('hummingbirds')] : by(f); };
  const rWait0 = ownOnly(rival, 0), rWait1 = ownOnly(rival, 1);
  if(stage===2){
    const defs = getCardDefs();
    const aggressive = rWait0.filter(id => (defs[id].attack||0) >= 2);
    return countsFromIds(aggressive.length ? aggressive : rWait0, 3);
  }
  if(stage===6) return countsFromIds(rWait0.concat(rWait1), 2);
  const defs = getCardDefs();
  const weak = ids=> ids.slice().sort((a,b)=> ((defs[a].attack||0)-(defs[b].attack||0)) || ((defs[a].health||0)-(defs[b].health||0)) || (a<b?-1:1));
  const flies = id=> !!((defs[id].effects||{}).flying);
  const calm = id=> { const fx = defs[id].effects||{}; return !fx.quick && !fx.swarm && !fx.antiAir && !fx.boomerang; };
  if(pick==='otters'){
    const tot = ids=> ids.slice().sort((a,b)=> ((defs[a].attack||0)+(defs[a].health||0)) - ((defs[b].attack||0)+(defs[b].health||0)) || (a<b?-1:1));
    const ground = tot([...new Set([...ownOnly('otters', 0), ...sharedBasicIds().filter(id=> (defs[id].wait||0)===0)])].filter(id=> !flies(id) && calm(id)));
    const ids = weak(rWait0.filter(flies)).slice(0,1).concat(ground.slice(0,2));
    if(ids.length >= 2) return countsFromIds(ids, 3);
  }
  const pool = [...new Set([...rWait0, ...sharedBasicIds().filter(id=> (defs[id].wait||0)===0)])].filter(calm);
  const three = weak(pool.length >= 3 ? pool : rWait0).slice(0,3);
  const counts = countsFromIds(three, 3);
  three.forEach(id=>{ if(flies(id) && three[0] !== id){ const cut = (counts[id]||0) - 1; if(cut > 0){ counts[id] = 1; counts[three[0]] = (counts[three[0]]||0) + cut; } } });
  return counts;
}
function tutorialPlainDeckStripped(deck, st){
  const keep = new Set(tutorialKeepSkills(st)), defs = getCardDefs(), out = {};
  Object.entries(deck||{}).forEach(([id, n])=>{
    const d = defs[id];
    const eff = d && d.effects ? d.effects : {}, drop = Object.keys(eff).filter(k=> !keep.has(k));
    if(!d || !drop.length){ out[id] = (out[id]||0) + n; return; }
    const did = id + '~tut' + st, kept = {}; Object.keys(eff).forEach(k=>{ if(keep.has(k)) kept[k] = eff[k]; });
    matchDefsOverlay[did] = Object.assign({}, d, {id: did, derivedFrom: id, effects: kept, locked: false});
    out[did] = (out[did]||0) + n;
  });
  return out;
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
function popTutorialRewardStep(open, onFail){
  tutorialRewardPopPending = true;
  const go = ()=>{ tutorialRewardPopPending = false; try{ open(); }catch(e){ console.error('[Bramblewood] tutorial reward window', e); if(onFail) try{ onFail(); }catch(_){} } };
  setTimeout(go, reducedMotion() ? 150 : 750);
}
function tutRewardOverlay(cls){
  const ov = document.createElement('div'); ov.className = 'modal-overlay starter-step tut-reward ' + (cls || '');
  if(!reducedMotion()) ov.classList.add('is-popping');
  return ov;
}
function tutRewardClose(ov, done){
  let fin = false; const end = ()=>{ if(fin) return; fin = true; ov.remove(); done && done(); };
  if(reducedMotion() || !ov.isConnected){ end(); return; }
  ov.classList.remove('is-popping'); ov.classList.add('is-closing');
  ov.addEventListener('animationend', e=>{ if(e.target === ov) end(); });
  setTimeout(end, 400);
}
function openStarterDeckStep(pick, onDone){
  const defs = getCardDefs(), counts = Object.assign({}, starterDeckParts(pick).all);
  const rewards = grantTutorialSeriesRewardsPreview(pick).filter(id=> defs[id]);
  rewards.forEach(id=> counts[id] = (counts[id]||0) + 1);
  const ids = Object.keys(counts).filter(id=> defs[id]).sort((a,b)=> (rewards.includes(b) - rewards.includes(a)) || (defs[a].cost||0)-(defs[b].cost||0) || defs[a].name.localeCompare(defs[b].name));
  const ov = tutRewardOverlay('is-first-deck');
  ov.innerHTML = `<div class="modal starter-modal" role="dialog" aria-modal="true" aria-label="Your starter deck">
    <div class="tr-rays" aria-hidden="true"></div>
    <p class="tr-kicker">Tutorial complete</p>
    <h2>🃏 ${_t('Your first deck')}</h2>
    <p class="panel-sub">${escapeHtml(TX('ui.rel3-deck-line', {n: deckTotal(counts)}))}</p>
    <div class="ss-grid">${ids.map((id, i)=> `<div class="ss-card is-dealt${rewards.includes(id) ? ' is-reward' : ''}" style="--i:${i}"><span class="ss-face">${cardTileHTML(defs[id], {inPlay:true})}${counts[id]>1?`<b class="dm-x">×${counts[id]}</b>`:''}</span><span class="ss-name">${escapeHtml(defs[id].name)}</span>${rewards.includes(id) ? '<span class="ss-gift" title="Tutorial reward">🎁</span>' : ''}</div>`).join('')}</div>
    <div class="tr-moment" data-moment="tutorial-xp" aria-live="polite"></div>
    <div class="ss-foot"><div class="ss-deckbox" aria-hidden="true">🌰<small>Deck</small><b class="ss-count"></b></div>
      <button type="button" class="btn primary big" id="ssAdd">🌰 ${escapeHtml(TX('ui.uxf-take-deck'))}</button></div>
  </div>`;
  document.body.appendChild(ov);
  rel3PaintMoment();
  const btn = ov.querySelector('#ssAdd'), box = ov.querySelector('.ss-deckbox'), countEl = ov.querySelector('.ss-count');
  setTimeout(()=> btn.focus(), 40);
  btn.onclick = ()=>{
    btn.disabled = true; ov.classList.remove('is-popping');
    const tiles = [...ov.querySelectorAll('.ss-card')], total = deckTotal(counts), br = box.getBoundingClientRect();
    let added = 0;
    const finish = ()=>{ try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){}
      btn.textContent = '✓ Deck ready'; rel3Moment.xp = 0; rel3Moment.lvl = 0; setTimeout(()=> tutRewardClose(ov, onDone), 700); };
    if(!hasGsap() || reducedMotion()){ finish(); return; }
    tiles.forEach((t, i)=>{
      const id = ids[i];
      ssFlyTile(t, br, {scale:.25, opacity:0, duration:.45, delay:i*0.05, ease:'power2.in',
        onComplete:()=>{ added += counts[id] || 1; box.classList.remove('is-bump'); void box.offsetWidth; box.classList.add('is-bump'); try{ SoundKit.draw && SoundKit.draw(); }catch(e){} if(i === tiles.length - 1) finish(); }});
    });
  };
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
function tutorialStarterCopiesLevel0(deck){
  try{ const ready = copyModelOn();
    Object.entries(deck || {}).forEach(([id, n])=>{ if((typeof HERO_ID !== 'undefined' && id === HERO_ID) || id === 'wandering-traveller') return;
      const a = myCardCopies[id] = myCardCopies[id] || [];
      while(a.length < (n | 0)){ const c = {foil:false, m:1, uid: newCopyUid()}; if(ready) tutorialMarkLevel0(id, c); a.push(c); }
      if(ready) tutorialHatchlingIfAllZero(id); });
    saveCardCopies(); }catch(e){}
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
function battleModePickerHTML(nid){
  const cur = conquestBattleModePick[nid] || CONQUEST_DEFAULT_MODE;
  return `<div class="battle-mode-picker" role="radiogroup" aria-label="Battle type">
    <div class="bmp-label">Battle type</div>
    <div class="bmp-options">${Registry.battleModes().map(v=>
      `<button type="button" class="btn small ${v.id===cur?'primary':'ghost'}" role="radio" aria-checked="${v.id===cur}" data-battlemode="${v.id}">${v.icon} ${v.label}</button>`).join('')}</div>
    <div class="bmp-blurb">${(Registry.battleMode(cur)||{}).blurb||''}</div>
  </div>`;
}
function gladiatorPower(d){ return (d.attack||0) + (d.health||0); }
function minusOne(counts, id){ const c = Object.assign({}, counts); if(c[id]>0){ c[id]-=1; if(!c[id]) delete c[id]; } return c; }
async function handInFight(m){
  if(!m || !m.fightSession || m.fightHandedIn) return;
  m.fightHandedIn = true;
  try{
    const result = {v:1, winner: m.winner, round: m.round, hp: {1: m.players[1].hq.hp, 2: m.players[2].hq.hp}, rank: m.conquestRankEarned || null, firstClear: !!m.fightFirstClear, cardsHash: currentCardDataHash(), seed: currentMatchSeed};
    let rec = null; try{ if(typeof cheat2FightRecord === 'function') rec = cheat2FightRecord(m); }catch(e){}
    const { data, error } = await sbClient.rpc('submit_fight', {p_session: m.fightSession, p_transcript: rec ? {v:1, actions: m.transcript || [], rec} : {v:1, actions: m.transcript || []}, p_result: result});
    m.fightHandIn = error ? 'error' : data;
  }catch(e){ m.fightHandIn = 'error'; }
  if(m.fightReward && !m.fightReward.settled){
    if(/accepted|already handed in/.test(m.fightHandIn)) await settleFightReward(m); else fightRewardPayLocal(m);
  }
}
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
function fightRewardPayLocal(m){
  const fr = m && m.fightReward; if(!fr || fr.settled || fr.asked) return;
  fr.settled = true; fr.by = 'browser'; if(fr.noted && !fightPayTake(m.fightSession)) return;
  Object.entries(fr.local).forEach(([k, v])=> grantCurrency(k, v));
}
function fightPayNote(m){ const fr = m.fightReward, v = fightPayRead(); if(fr.noted && !v[m.fightSession]) return; v[m.fightSession] = {uid: cloudUserId, pay: fr.local, r: {v: 1, winner: 1, round: m.round, rank: m.conquestRankEarned || null, firstClear: !!m.fightFirstClear}}; fightPayOwn.add(m.fightSession); Object.keys(v).slice(0, -20).forEach(k=> delete v[k]); fightPayPut(v);
  fr.noted = walletNum((fightPayRead()[m.fightSession] || {}).pay) === walletNum(fr.local); }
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
function dungeonConfig(node){
  const d = Object.assign({}, DUNGEON_DEFAULTS, (node && node.dungeon) || {});
  const sc = skirmishCastle(node);
  if(d.shieldLast == null) d.shieldLast = sc.shield; if(d.shieldFirst == null) d.shieldFirst = Math.round(sc.shield * 0.25);
  d.rounds = Math.max(2, Math.min(8, d.rounds|0)); d.full = sc.hp;
  return d;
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
function legacyCardGain(b, L){ const base = cardBaseLevel(b), cum = l=>{ let g = 0; for(let x = base + 1; x <= l; x++) g += LEGACY_STEP[x] || 0; return g; };
  const steps = [0, 1, 3, 6, 9, 10, 11]; if(L >= 11) return cum(11); let i = 0; while(i < steps.length - 1 && steps[i + 1] <= L) i++;
  const a = steps[i], c = steps[i + 1], f = (L - a) / (c - a); return cum(a) + f * (cum(c) - cum(a)); }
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
function expeditionUpdate(fn){
  const R = BramblewoodRogue, s = expeditionLoad(), out = fn(s); if(!out) return out;
  if(s.run && s.run.over && !s.run.counted) expeditionCount(s);
  try{ localStorage.setItem(R.KEY, JSON.stringify(s)); }catch(e){}
  return out;
}
function expQuestAdd(add){ const P = typeof BramblewoodExProgress !== 'undefined' ? BramblewoodExProgress : null; if(!P) return; let raw = null; try{ raw = localStorage.getItem(P.KEY); }catch(e){}
  const p = P.parse(raw), met = P.questAdd(p, dungeonDayIndex(), add); if(raw == null) P.catchUp(p, expeditionLoad().meta); try{ localStorage.setItem(P.KEY, JSON.stringify(p)); }catch(e){} expQuestMet.push(...met); expQuestSay(); }
function expeditionCount(s){
  const R = BramblewoodRogue, day = dungeonDayIndex(), P = typeof BramblewoodExProgress !== 'undefined' ? BramblewoodExProgress : null;
  let raw = null; try{ raw = P && localStorage.getItem(P.KEY); }catch(e){} const p = P ? P.parse(raw) : null; if(p && raw == null) P.catchUp(p, s.meta);
  const rec = R.finishRun(s.meta, s.run, day); if(!P || !rec || typeof rec !== 'object') return;
  if(!R.isWilds(s.run)) rankRunDone(s.run);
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
  const mine = expeditionArmyDeck(run, referenceBaseDefs(), matchDefsOverlay); invalidateCardDefs(true);
  const share = (BramblewoodRogue.EX.FOE || {})[run.pending.kind], sc = skirmishCastle(node), k = Number(Array.isArray(share) ? share[run.act - 1] : share) || 1, part = v=> Math.max(1, Math.round(v * k));
  if(k !== 1){ const defs = getCardDefs(), tag = '~fo' + Math.round(k * 100), weak = id=>{ const d = defs[id]; if(!d || (d.attack == null && d.health == null)) return id;
      const o = matchDefsOverlay[id + tag] = Object.assign({}, d, {id: id + tag, derivedFrom: d.derivedFrom || id, locked: false});
      if(d.attack != null) o.attack = Math.round(d.attack * k); if(d.health != null) o.health = part(d.health); return id + tag; };
    enemyDeck = Object.keys(enemyDeck).reduce((o, id)=>{ const w = weak(id); o[w] = (o[w] || 0) + enemyDeck[id]; return o; }, {});
    if(setup[2].reserveLeaders) setup[2].reserveLeaders = setup[2].reserveLeaders.map(weak);
    sc.character = Object.assign({}, sc.character, {health: part(sc.character.health)}); sc.hp = sc.character.health;
    const hq = setup[2].hq; if(hq.shieldLayers) hq.shieldLayers = hq.shieldLayers.map(part); hq.shield = hq.maxShield = (hq.shieldLayers || []).reduce((a, b)=> a + b, 0); sc.shield = hq.shield; sc.total = sc.hp + sc.shield;
    invalidateCardDefs(true); }
  const fm = BramblewoodRogue.fightMods(run);
  if(fm.foeHp > 0){ sc.character = Object.assign({}, sc.character, {health: Math.max(1, Math.round(sc.character.health * (1 - fm.foeHp / 100)))}); sc.hp = sc.character.health; sc.total = sc.hp + (sc.shield || 0); }
  return {mapId, node, kind: run.pending.kind, mine, enemyDeck, setup: setup[2], rules: BramblewoodRogue.fieldRules(fightRules(mapId, node), run), cpu: cpuAiLevelForNode(mapId, node), fm,
    mode: node.battleMode && node.battleMode !== 'gladiator' ? node.battleMode : CONQUEST_DEFAULT_MODE, sc,
    myCastle: Object.assign({}, CHARACTER_DEFS.castle || {id: 'castle', name: 'Bramble'}, {health: run.maxHp, effects: {}}), seed: run.pending.seed >>> 0};
}
function expeditionRng(rg){ let cur = null; const rnd = ()=>{ rg.rn = (rg.rn || 0) + 1; return cur(); };
  rnd.round = (r, skip)=>{ cur = seededRng(hashStr(rg.seed + ':' + r)); rg.rn = 0; for(let i = 0; i < (skip | 0); i++) rnd(); }; rnd.round(0); return rnd; }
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
function expResultRunHTML(m){ const run = m.rogue && m.rogue.v4 && (m.rogue.kind !== 'boss' || BramblewoodRogue.isWilds(expeditionLoad().run)) ? expeditionLoad().run : null; if(!run) return '';
  if(BramblewoodRogue.isWilds(run)) return `<p class="ex4-res" role="status">${escapeHtml(run.over ? TX(run.over === 'cleared' ? 'ui.ex-end-cleared' : 'ui.exm-fell') : expRunNote(run))}</p>`;   const k = m.winner === 1 ? 'w' : m.winner === 2 ? 'l' : 'd', max = BramblewoodRogue.EX.HEARTS;
  return `<p class="ex4-res" role="status"><span aria-hidden="true">${'❤️'.repeat(run.hearts)}${'🤍'.repeat(Math.max(0, max - run.hearts))}</span> ${escapeHtml(TX('ui.exs-res-' + k, {n: run.wins, max: BramblewoodRogue.EX.WIN}))}</p>${k === 'l' && !run.over ? `<p class="ex4-restip"><span aria-hidden="true">💡</span> ${escapeHtml(TX('ui.exs-tip'))}</p>` : ''}${run.healed ? `<p class="ex4-restip">❤️ ${escapeHtml(TX('ui.exs-heart-back'))}</p>` : ''}`; }
function expV4Side(x, round){ return {v: BramblewoodRogue.ROUND_V, round, army: Object.assign({}, x.army || {}), patches: x.patches || {}, relics: x.relics || [], field: x.field || [], fx: x.fx || [],
  br: x.br || {}, hp: Number.isFinite(x.hp) ? x.hp : BramblewoodRogue.EX.HP, maxHp: Number.isFinite(x.maxHp) ? x.maxHp : BramblewoodRogue.EX.HP, rest: x.rest | 0, twist: x.twist || null, leader: x.leader || null, boons: [], levels: {}}; }
function expV4Deck(s, tag, ov){
  const army = Object.assign({}, s.army), base = referenceBaseDefs(); if(s.leader && base[s.leader]) army[s.leader] = (army[s.leader] || 0) + 1;
  const levels = {}; Object.keys(army).forEach(id=> levels[id] = EXP_LEVEL);
  const tmp = {}, raw = expeditionArmyDeck(Object.assign({}, s, {army, levels}), base, tmp), deck = {}; let leader = null;
  Object.keys(raw).sort().forEach(did=>{ const id = did + tag, d = tmp[did]; ov[id] = Object.assign({}, d, {id});
    if(d.derivedFrom === s.leader && !leader){ leader = id; if(raw[did] > 1) deck[id] = raw[did] - 1; } else deck[id] = raw[did]; });
  return {deck, leader};
}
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
  matchDefsOverlay = {}; matchLeaderGrantMap = null; const ov = matchDefsOverlay, me = expV4Side(run, run.round), fmA = R.fightMods(me), A = expV4Deck(me, '', ov), boss = p.kind === 'boss' && !p.foe.army, wild = R.isWilds(run);
  let B, foe = null, fmB = {arm: 0, sh: 0, lumber: 0, draw: 0, foeHp: 0, foeHand: 0, hp: 0}, rules, mode = CONQUEST_DEFAULT_MODE, hqB = {}, node = null, mapId = null, cpu = EXP_CPU;
  if(boss){ const m = CONQUEST_MAPS.find(x=> x.id === p.foe.id); node = m && (m.nodes || []).find(n=> n.key === p.foe.node); if(!node) return null;
    mapId = m.id; NODE_MAP_HINT.set(node, m.id); matchLeaderGrantMap = prepareLeaderGrants(node); const s = {2: {hq: {}}}; applySkirmishSetup(s, node); hqB = s[2].hq;
    invalidateCardDefs(true); const lead = id=> expV4Deck(expV4Side({leader: (getCardDefs()[id] || {}).derivedFrom || id}), '~boss', ov).leader || id;
    B = {deck: expV4Deck(expV4Side({army: node.deck || {}}), '~boss', ov).deck, leader: null, reserve: (s[2].reserveLeaders || []).map(lead), openingExtra: s[2].openingExtra};
    rules = expV4Rules(fightRules(m.id, node), me, null); if(node.battleMode && node.battleMode !== 'gladiator') mode = node.battleMode; }
  else { foe = expV4Side(p.foe, run.round); fmB = R.fightMods(foe); const d = expV4Deck(foe, '~fo', ov); B = {deck: d.deck, leader: d.leader, reserve: d.leader ? [d.leader] : null};
    const m = mainConquestMaps()[p.map]; mapId = m ? m.id : null; node = m && (m.nodes || []).find(n=> n.kind === 'skirmish') || null;
    rules = R.skyRules(expV4Rules(m ? fightRules(m.id, {key: 'expedition', kind: 'skirmish'}) : {}, me, foe), p.sky);   if(p.foe.rule) rules.bossGimmick = p.foe.rule; }
  invalidateCardDefs(true);
  const hpOf = (fm, other)=> Math.max(1, Math.round((p.hp + (fm.hp || 0)) * (1 - Math.min(R.EX.FOE_HP_CAP, other.foeHp || 0) / 100)));
  const castle = hp=> Object.assign({}, CHARACTER_DEFS.castle || {id: 'castle', name: 'Bramble'}, {health: hp, effects: {}});
  return {A, B, fmA, fmB, me, foe, rules, mode, hqB, node, mapId, boss, cpu, hpA: wild ? run.maxHp : hpOf(fmA, fmB), hpNow: wild ? run.hp : null, hpB: wild ? hpOf({}, fmA) : boss ? hpOf(fmB, fmA) : R.aidIn(p.foe, false, hpOf(fmB, fmA), ov[B.leader]), castle, kind: p.kind, first: R.coinOf(p),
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
function expFoeName(f){ const d = f && (f.wild || f.leader) && referenceBaseDefs()[f.wild || f.leader];   return f && f.bot ? TX('ui.ex4-wanderer') : d ? d.name : TX('ui.ex-rival'); }
function expRunNote(run){ const R = BramblewoodRogue; return expIsV4(run) && !R.isWilds(run) ? TX('ui.ex4-note', {r: run.round, w: run.wins, max: R.EX.WIN})
  : TX('ui.ex-note-run', {act: run.act, stop: Math.min(R.rowsOf(run), run.row + (!run.pending || run.pending.k === 'map' || !run.row ? 1 : 0)), hp: run.hp, max: run.maxHp}); }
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
function bossFace(node){ try{ const defs = getCardDefs(), m = matchState, id = leadersShownFor(node, m && m.conquestNode && m.conquestNode.mapId)[0] || node.showcase; return (defs[id] && defs[id].art) || ''; }catch(e){ return ''; } }
function bossKicker(node){ const m = typeof matchState !== 'undefined' && matchState, w = typeof bossWordOf === 'function' ? bossWordOf(node, m && m.conquestNode && m.conquestNode.mapId) : ''; const s = w || (KIND_LABEL[node.kind] || 'Boss').replace(/^\S+\s/, ''); return typeof _t === 'function' ? _t(s) : s; }
function vis4MapCardsHTML(map, node){
  try{
    if(!map || !node || node.virtual || node.pro || node.kind === 'tutorial') return '';
    const defs = getCardDefs(), ids = mapPoolIds(map.id).filter(id=>{ const d = defs[id]; return d && !d.token && !d.test && !isEasterEgg(d); }); if(!ids.length) return '';
    const reach = adminModeEnabled ? Infinity : trackMapReached();
    const shown = ids.filter(id=> adminModeEnabled || rarityRevealedForPlayer(defs[id].rarity, reach)), lockedN = ids.length - shown.length;
    const tiles = vis4MapCardTilesHTML(shown, defs);
    const lock = lockedN ? `<span class="vis4-mc-locked" tabindex="0" data-zoom-tip="${escapeAttr(TX('ui.vis4-map-cards-locked', {n: lockedN}))}" aria-label="${escapeAttr(TX('ui.vis4-map-cards-locked', {n: lockedN}))}">🔒 +${lockedN}</span>` : '';
    return `<details class="vis4-map-cards" ${window.innerWidth > 700 ? 'open' : ''}><summary class="vis4-mc-h">${escapeHtml(TX('ui.vis4-map-cards'))}</summary><div class="vis4-mc-row">${tiles}${lock}</div></details>`;
  }catch(e){ return ''; }
}
function eng23MapDef(id, defs, lv){
  defs = defs || getCardDefs(); const d = defs[id]; if(!d) return null;
  const raw = (typeof liveCards !== 'undefined' && liveCards[id]) || CARD_DEFS_BASELINE[id]; if(!raw || raw.attack == null) return d;
  const b = cardBaseLevel(raw), hatch = b > 0 && isHatchling(id), L = hatch ? 0 : lv != null ? Math.max(b, lv) : b, st = statsAtLevel(raw, L);
  const out = Object.assign({}, d, {attack: st.attack, health: st.health, level: L, baseLevel: b, effects: (raw.levelSkills || raw.levelBonus || L < 1) ? effectsAtLevel(raw, L, raw.levelSkills ? null : (raw.effects || d.effects)) : (raw.effects || d.effects)});
  delete out.socketGem; delete out.enchant; delete out.prestigeTier; delete out.prestigeClass; delete out.prestigeIcon; delete out.prestigeLabel; return out; }
function vis4MapCardTilesHTML(ids, defs, opts){
  defs = defs || getCardDefs(); const packs = !!(opts && opts.packs);
  { const base = {}, lv = typeof mapui2Show !== 'undefined' ? mapui2Show : null; ids.forEach(id=>{ const b = eng23MapDef(id, defs, lv); if(b) base[id] = b; }); defs = Object.assign({}, defs, base); }
  const big = !!(opts && opts.large);
  return ids.slice().sort((a, b)=> roadRarityStep(defs[a].rarity) - roadRarityStep(defs[b].rarity) || String(defs[a].name).localeCompare(String(defs[b].name))).map(id=>{ const d = defs[id];
    if(!adminModeEnabled && isCardHiddenForPlayer(d)) return big ? `<span class="vis4-mc-card is-mystery is-large" role="img" aria-label="A mystery card"><span class="cnp-rw-back bw-back bk-unit">❓</span></span>`
      : `<span class="vis4-mc-card is-chip is-mystery" role="img" aria-label="A mystery card">${cardChipHTML(d, {mystery:true})}</span>`;
    const pt = packs && !big ? basicPackTierOf(d) : 0, tag = pt ? `<small class="pk1-mc-pack" title="${escapeAttr(packTierName(pt) || TX('ui.rw5-where-pack-later'))}">📦 ${escapeHtml(TX('ui.pk1-in-pack', {n: pt}))}</small>` : '';
    return `<span class="vis4-mc-card${big ? ' is-large' : ' is-chip'}${tag ? ' has-pk1-tag' : ''}" role="img" tabindex="0" data-zoom="${escapeAttr(id)}" data-zoom-base="1"${opts && opts.why ? ` data-zoom-why="${escapeAttr(opts.why)}"` : ''} aria-label="${escapeAttr(d.name)}">${big ? cardTileHTML(d, {inPlay:true, size:'full'}) : cardChipHTML(d, {noDefid:true})}${tag}${opts && opts.power && typeof ui28PowerBadgeHTML === 'function' ? ui28PowerBadgeHTML(id)   : ''}</span>`; }).join('');
}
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
function ui13IsBaby(id, defs){ const d = (defs || getCardDefs())[id]; return cardKindOf(d) === 'baby'; }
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
function rv2CountText(x, y, tg){
  if(!tg) return TX('ui.rv2-count-free', {x, y});
  return tg.m ? TX('ui.rv2-count', {x, n: tg.n, y, m: tg.m}) : TX('ui.rv2-count-new', {x, n: tg.n});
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
function ux8CardSkillKeys(d){
  const base = ui18CardSkillKeys(d), ls = (d && d.levelSkills) || {}, first = new Map(), fk = k=> typeof eng35FusedKey === 'function' ? eng35FusedKey(k) : k;
  Object.keys(ls).map(Number).sort((a, b)=> a - b).forEach(L=>{ const o = ls[L] || ls[String(L)] || {}; Object.keys(o).forEach(k=>{ if(skillValOn(o[k]) && !first.has(fk(k))) first.set(fk(k), L); }); });
  return base.map(x=> ({key: x.key, lvl: first.has(x.key) ? first.get(x.key) : x.lvl}));
}
function ui19McSkillRows(ids, defs){
  const by = new Map(), keysOf = typeof ux8CardSkillKeys === 'function' ? ux8CardSkillKeys : ui18CardSkillKeys;
  [...new Set(ids)].forEach(id=>{ const d = defs[id]; if(!d) return;
    keysOf(d).forEach(({key, lvl})=>{ let r = by.get(key); if(!r){ r = {key, ids: [], lvl, fx: lvl > 0 ? (((d.levelSkills || {})[lvl]) || {}) : (d.effects || {})}; by.set(key, r); } r.ids.push(id); }); });
  return [...by.values()];
}
function ui19McSkillText(r){
  { const gk = typeof eng35GivesKeyOf === 'function' ? eng35GivesKeyOf(r.key) : null, gp = gk && r.fx && r.fx[gk] != null && typeof r.fx[gk] === 'object' ? skillDefOf(gk) : null;
    if(gp) try{ return String(skillText(gp, r.fx[gk], r.fx) || ''); }catch(e){} }
  const p = skillDefOf(r.key); if(!p) return '';
  try{ const v = p.get ? p.get(r.fx) : r.fx[r.key]; return String(skillText(p, v === undefined ? true : v, r.fx) || ''); }catch(e){ try{ return String(p.desc(true, undefined, r.fx) || ''); }catch(e2){ return ''; } }
}
function ui28PowerOf(id){
  try{ const cp = (typeof CARD_POWER !== 'undefined') ? CARD_POWER : null; if(!cp || !cp.wr || !id || !Object.prototype.hasOwnProperty.call(cp.wr, id)) return null;
    const wr = Number(cp.wr[id]); if(!Number.isFinite(wr)) return null;
    const rel = v=>{ const n = Math.round(v - 50); return n === 0 ? 0 : n; }, a = cp.advRate || cp.adv;
    const adv = a && typeof a === 'object' && Object.prototype.hasOwnProperty.call(a, id) && a[id] != null && Number.isFinite(Number(a[id])) ? rel(Number(a[id])) : null;
    return {n: rel(wr), adv, date: cp.date || ''};
  }catch(e){ return null; }
}
function ui32PowerChange(b0){
  try{ const cp = (typeof CARD_POWER !== 'undefined') ? CARD_POWER : null, id = b0 && b0.id, fp = cp && cp.fp && id && cp.fp[id]; if(!fp) return null;
    const cur = ui32DefAtLevel(b0, fp[3]); if(!cur) return null;
    const A = Number(fp[0]) || 0, H = Number(fp[1]) || 0, cA = Number(cur.attack) || 0, cH = Number(cur.health) || 0, was = ui32FxMap(fp[2]), now = ui32FxMap(cur.effects);
    const hasTrig = !!(cur.effects && Array.isArray(cur.effects.triggers) && cur.effects.triggers.length);
    let up = false, down = false;
    const dA = cA - A, dH = cH - H; if(dA > 0 || dH > 0) up = true; if(dA < 0 || dH < 0) down = true;
    Object.keys(now).forEach(k=>{ if(!(k in was) || now[k] > was[k]) up = true; else if(now[k] < was[k]) down = true; });
    Object.keys(was).forEach(k=>{ if(!(k in now)) down = true; });
    if(hasTrig !== !!fp[4]){ if(hasTrig) up = true; else down = true; }
    if(!up && !down) return null;
    const skillsSame = !Object.keys(now).some(k=> !(k in was) || now[k] !== was[k]) && !Object.keys(was).some(k=> !(k in now)) && hasTrig === !!fp[4];
    const smallUp = skillsSame && ((dA === 1 && dH === 0) || (dA === 0 && dH >= 1 && dH <= 2)), smallDown = skillsSame && ((dA === -1 && dH === 0) || (dA === 0 && dH <= -1 && dH >= -2));
    const mark = up && down ? '~' : up ? (smallUp ? '^' : '^^') : (smallDown ? 'v' : 'vv');
    const trig = on=> on ? ' + ' + TX('ui.ui32-triggers') : '';
    const tip = TX('ui.ui32-edited', {was: A + '/' + H + ' ' + ui32SkillText(was) + trig(!!fp[4]), now: cA + '/' + cH + ' ' + ui32SkillText(now) + trig(hasTrig)});
    return {mark, tip, up, down};
  }catch(e){ return null; }
}
function ui32PowerMarkHTML(b0){
  const r = ui32PowerChange(b0); if(!r) return '';
  return `<b class="ui32-edit ${r.up && r.down ? 'is-mix' : r.up ? 'is-up' : 'is-down'}" title="${escapeAttr(r.tip)}" aria-label="${escapeAttr(r.tip)}">${escapeHtml(r.mark)}</b>`;
}
function ui28SkillHiddenOnMap(key, d, n){
  if(n == null) return false;
  try{ const sr = (typeof SKILL_REVEAL !== 'undefined' && SKILL_REVEAL) ? SKILL_REVEAL[key] : null; if(sr != null && Number(sr) > n) return true;
    const ra = typeof cardRevealAfter === 'function' ? cardRevealAfter(d) : null;
    if(ra){ if(ra.mapNum != null && Number(ra.mapNum) > n) return true; if(ra.map){ const k = mapNumberOf(ra.map); if(k != null && k >= n) return true; } } }catch(e){}
  return false;
}
function ui28SkillMeet(r, defs, n, lv){
  let met = false, minLvl = Infinity;
  const keysOf = typeof ux8CardSkillKeys === 'function' ? ux8CardSkillKeys : ui18CardSkillKeys, baseOf = d=> Math.max(typeof cardBaseLevel === 'function' ? cardBaseLevel(d) : 0, lv || 0);
  (r.ids || []).forEach(id=>{ const d = defs[id]; if(!d) return; const x = keysOf(d).find(q=> q.key === r.key); if(!x) return;
    if(x.lvl > baseOf(d)) minLvl = Math.min(minLvl, x.lvl); else if(!ui28SkillHiddenOnMap(r.key, d, n)) met = true; });
  return {met, lvl: Number.isFinite(minLvl) ? minLvl : 0};
}
function ui35CodexOf(mapId){ try{ const e = UI35_CODEX[mapId]; if(!e) return null; const m = new Map(); (e.sig || []).forEach(k=>{ if(skillDefOf(k)) m.set(k, 'sig'); }); (e.side || []).forEach(k=>{ if(skillDefOf(k) && !m.has(k)) m.set(k, 'side'); }); return {map: m, e}; }catch(x){ return null; } }
function eng35FusedKey(k){ const L = eng35Lib(); return L ? L.fusedKey(k) : k; }
function eng35GivesKeyOf(k){ const f = eng35FamilyOf(k); return (f && f.key === k && f.params && f.params.gives) || null; }
function eng35ShapeText(v){
  if(v == null) return '';
  if(typeof v !== 'object') return String(v);
  if(Array.isArray(v)) return '[' + v.join(', ') + ']';
  return Object.keys(v).map(f=> f + ' ' + (f === 'gives' ? eng35GivesText(v[f]) : eng35ShapeText(v[f]))).join(' · ');
}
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
function ui47YesIds(top, mapId, ok){
  try{ if(!adminModeEnabled) return null; const isSub = ui44IsSub(mapId);
    if(!isSub && (mpIsSub(mapId) || !ui37MapsData().some(m=> m.id === top))) return null;
    const defs = getCardDefs(); return [...new Set(ui47YesList(isSub ? mapId : top).concat(!isSub && mapNumberOf(top) === 0 ? [...mc3TutSet()].filter(id=> mc3Flag(top, id) === 'yes') : []))].filter(id=> defs[id] && ok(id));
  }catch(e){ return null; }
}
function ui32McRefreshSkills(ov){
  try{ const c = ov && ov._ui32Skills, old = ov && ov.querySelector('#ui19McSkills'); if(!c) return;
    const defs = getCardDefs(), g = ui32McSkillIds(c.top, c.mapId, c.ok), tmp = document.createElement('div'); tmp.innerHTML = ui19McSkillsHTML(c.top, g.main, defs, c.ok, c.mapId, g.other);
    const fresh = tmp.firstElementChild; if(!fresh) return; if(old) old.replaceWith(fresh); else { const body = ov.querySelector('.pk1-mc-body'); if(body) body.parentNode.insertBefore(fresh, body); }
  }catch(e){}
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
function ui34StatusId(key){ return typeof key === 'string' && key.indexOf('status:') === 0 ? key.slice(7) : null; }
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
function ui22McTile(id, defs, role, label, fight){
  return ui39PlainTileHTML(id, defs, '', {cls: `ui40-tile ui22-rwt is-${role}`, pills: `<b class="ui47-used ui22-fight" title="${escapeAttr(fight.name)}" aria-label="${escapeAttr(fight.code + ' ' + fight.name)}" data-ui22-fight="${escapeAttr(fight.code)}">${escapeHtml(fight.code)}</b><b class="ui22-pill ui47-role is-${role}" data-ui22-role="${role}">${escapeHtml(label)}</b>`});
}
function ui47IsAdminAdded(top, id){ return ui47AdminOf(top).includes(id); }
function ui47YesList(top){ const e = ui37Ent(top), no = e.no || []; return [...new Set(e.yes.concat(ui47AdminOf(top).filter(x=> !no.includes(x))))]; }
function rw3CodeOf(id){ const at = rw3NodeOf(id), i = at.indexOf(':'); return i < 0 ? '' : skirmishCode(at.slice(0, i), at.slice(i + 1)); }
function rw3GeneralIds(defs){ return Object.keys(defs).filter(id=>{ const d = defs[id]; return !d.derivedFrom && rw3IsBaby(d) && copiesOwned(id) < rw3Want(d); }); }
function rw3Row(){ const s = rw3State, o = x=> (x && typeof x === 'object' && !Array.isArray(x)) ? x : {}; return {kind: 'reward3', r: o(s.r), f: o(s.f), node: o(s.node), n: o(s.n)}; }
function rw3Toggle(key, id, on, free){
  const st = rw3State, drop = f=>{ const o = {}; Object.keys(st[f] || {}).forEach(k=>{ const l = st[f][k].filter(x=> x !== id); if(l.length) o[k] = l; }); st[f] = o; };
  if(on && !free && ((st.r || {})[key] || []).filter(x=> x !== id).length >= RW3_MAX){ showToast(TX('ui.rw3-max', {n: RW3_MAX}), 'warn'); return false; }
  drop('r'); drop('f');
  if(on){ const f = free ? 'f' : 'r'; st[f][key] = (st[f][key] || []).concat(id); } else if(st.node){ st.node = Object.assign({}, st.node); delete st.node[id]; }
  rw3Commit(); return true;
}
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
function ui43TutorialCards(){ const s = new Set(); try{ const sec = mapPoolSections(mpTopOf('mtut')).find(x=> x.sub === 'mtut12'); ((sec && sec.ids) || []).forEach(id=> s.add(id)); }catch(e){} return [...s]; }
function mc3TutList(){ return [...new Set(ui43TutorialCards().concat([...mc3DeckCards().keys()]))]; }
function mc3TutSet(){ if(!mc3TutMemo || Date.now() - mc3TutMemo.at > 400) mc3TutMemo = {at: Date.now(), set: new Set(mc3TutList())}; return mc3TutMemo.set; }
function mc3MapSelectHTML(cur){
  const opt = (v, t)=> `<option value="${escapeAttr(v)}"${v === cur ? ' selected' : ''}>${escapeHtml(t)}</option>`, label = m=> (m.icon ? m.icon + ' ' : '') + m.name, seen = new Set();
  const mains = mainConquestMaps().filter(m=> !m.reserved && mapNumberOf(m.id) != null).sort((a, b)=> mapNumberOf(a.id) - mapNumberOf(b.id)).map(m=> opt(m.id, mapNumberOf(m.id) + ' · ' + label(m)) + mpSubsOf(m.id).filter(x=> ui44IsSub(x.id)).map(x=>{ seen.add(x.id); return opt(x.id, '\u00a0\u00a0\u00a0↳ ' + label(x)); }).join('')).join('');
  return `<select class="mc3-map" data-mc3-map aria-label="${escapeAttr(TX('ui.mc3-map'))}">${opt('T', 'T · ' + TX('tutorial.tutorial'))}${mains}${ui44ProsSubs().filter(x=> !seen.has(x.id)).map(x=> opt(x.id, label(x))).join('')}</select>`;
}
function ar1WantsOf(mapId){ const e = ar1Local[mapId]; return e && Array.isArray(e.wants) ? e.wants.filter(w=> w && typeof w.skill === 'string' && w.skill) : []; }
function ui44IsSub(id){ const m = id ? mpMapById(id) : null; return !!(m && m.sub && !m.reserved && !m.endless && !m.tower && m.id !== 'mtut'); }
function ui38ConceptChipHTML(c){
  const tip = c.name + '|' + TX('ui.ui38-concept-tip', {animal: c.animal, element: c.element, rarity: c.rarity}) + ' ' + String(c.role || '').replace(/\|/g, '/');
  return `<span class="vis4-mc-card is-chip ui38-concept" role="img" tabindex="0" data-zoom-tip="${escapeAttr(tip)}" aria-label="${escapeAttr(c.name)}">${cardChipHTML({name: c.name, rarity: c.rarity, icon: ' '}, {noDefid: true, extraClass: 'ui38-cchip'})}</span>`;
}
function ui29Save(){ try{ localStorage.setItem(UI29_PICKS_KEY, JSON.stringify(ui29Picks)); localStorage.setItem(UI29_ADD_KEY, JSON.stringify(ui29Added)); }catch(e){} }
function ui29Plan(){ const p = (typeof PACK_PLAN !== 'undefined' && PACK_PLAN) || null; return p && p.packs ? p : {packs: {}, sources: {}, zones: [], achievements: {}}; }
function ui29OtherName(k){ return ({starter: TX('ui.ui29-list-starter'), base: TX('ui.ui29-list-base'), otters: TX('ui.ui29-list-otters'), hummingbirds: TX('ui.ui29-list-hummingbirds'), shared: TX('ui.ui29-list-shared')})[k] || k; }
function ui29Lists(){
  const out = [], seen = new Set(); let packs = []; try{ packs = shopPacksAll(); }catch(e){}
  packs.forEach(p=>{ if(!p || !p.id || seen.has(p.id)) return; seen.add(p.id); out.push({key: p.id, plan: p.baseId || p.id, kind: 'shop', name: p.name, icon: p.icon || '📦', pool: +p.pool || 1, adv: !!p.advanced}); });
  if(!packs.some(p=> (+p.pool || 1) === 4)) out.push({key: 'pack4', plan: 'pack4', kind: 'unsold', name: TX('ui.ui29-pack4'), icon: '📦', pool: 4});
  UI29_OTHER.forEach(([k, ic])=> out.push({key: k, plan: k, kind: k === 'starter' || k === 'base' ? k : 'faction', name: ui29OtherName(k), icon: ic}));
  return out;
}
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
function ui29PicksOf(key){
  const out = {cut: [], accept: [], reject: [], added: ui29AddedOf(key)};
  Object.keys(ui29Picks).forEach(k=>{ const i = k.indexOf('|'); if(i < 0 || k.slice(0, i) !== key) return; const v = ui29Picks[k]; if(out[v]) out[v].push(k.slice(i + 1)); });
  return out;
}
function ui29MapsLine(t){
  const [a, b] = packMapRange(t), inR = n=> n != null && n >= a && n <= b;
  const mains = mainConquestMaps().filter(m=> inR(mapNumberOf(m.id))).map(m=> m.name);
  const subs = (typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []).filter(m=> m.sub && !packListSkipped(m) && inR((()=>{ try{ return mapUnlockNumberOf(m.id); }catch(e){ return null; } })())).map(m=> m.name);
  return `<p class="panel-sub ui29-maps" data-ui29-maps="${a}-${b}">${escapeHtml(TX('ui.ui29-draws', {a, b, maps: mains.join(', ')}))}${subs.length ? '<br>' + escapeHtml(TX('ui.ui29-side-maps', {maps: subs.join(', ')})) : ''}</p>`;
}
function ui29ShelfEditHTML(p){ return adminModeEnabled && p && p.id ? `<span class="ui29-shelf-edit" role="button" tabindex="0" data-ui29-open="${escapeAttr(p.id)}" title="${escapeAttr(TX('ui.ui29-edit-tip'))}" aria-label="${escapeAttr(TX('ui.ui29-edit-tip') + ': ' + p.name)}">${escapeHtml(TX('ui.ui29-edit'))}</span>` : ''; }
function ui29WireShop(root){
  if(!root || root.__ui29) return; root.__ui29 = true;
  const go = e=>{ const el = e.target && e.target.closest && e.target.closest('[data-ui29-open]'); if(!el || !adminModeEnabled) return false; e.preventDefault(); e.stopPropagation(); ui29OpenPackEditor(el.dataset.ui29Open); return true; };
  root.addEventListener('click', go, true);
  root.addEventListener('keydown', e=>{ if(e.key === 'Enter' || e.key === ' '){ const el = e.target && e.target.closest && e.target.closest('.ui29-shelf-edit'); if(el) go(e); } }, true);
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
function cardCheckPool(upTo){
  const defs = getCardDefs();
  return Object.keys(defs).filter(id=>{ const d = defs[id]; if(!d || d.token || d.test || d.hero || d.cardType === 'materia' || d.cardType === 'spell' || isHofVariant(d) || d.derivedFrom) return false;
    const src = cardSourceOf(d);
    if(src.kind === 'base' || d.rarity === 'starter' || d.basic) return true;
    if(src.kind === 'map'){ const n = mapNumberOf(src.id); return n != null && n <= upTo; }
    if(src.kind === 'pack' && (parseInt(src.tier, 10)||1) === 11) return true;
    if(src.kind === 'pack' && Number(src.tier) !== 99){ if(isUnattainable(d)) return false;   const n = cardObtainMap(d); return n != null && n <= upTo; }
    return false; }).sort((a, b)=> (defs[a].name||a).localeCompare(defs[b].name||b));
}
function sbCanon(){ if(SB_SC == null){ try{ SB_SC = typeof SkillCosts !== 'undefined' && SkillCosts.make ? SkillCosts.make(SKILL_COSTS_TABLE, {fallback: (k, v)=> sbSkillCost({[k]: v}, {skills: sbFbSkills || SB_DEFAULT_SKILLS}), tokenDef: id=> (typeof liveCards !== 'undefined' && liveCards[id]) || CARD_DEFS_BASELINE[id]  }) : false; }catch(e){ SB_SC = false; } } return SB_SC || null; }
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
function sandboxSpawn(defId){
  const m = matchState; if(!m || m.mode!=='sandbox' || m.resolving || m.over) return;
  if(!getCardDefs()[defId]) return;
  const events = [];
  const ok = m.engine.debugSpawnCard(m.players, m.sideOf, sandboxTarget.pid, defId, sandboxTarget.side, m.stats, events);
  if(!ok) return;
  SoundKit.play();
  events.forEach(ev=>{ pushLog(ev); renderVfxForEvent(ev); });
  renderBoard(); renderHand(); updateControlsDisabled(); renderHUD();
}
function sandboxClearBoard(){
  const m = matchState; if(!m || m.mode!=='sandbox' || m.resolving || m.over) return;
  if(!confirm('Clear every card off both boards? Bramble health and the battle log stay as they are.')) return;
  [1,2].forEach(pid=>{ m.players[pid].row = {left:[], center:[], right:[]}; });
  lastBoardSig = {1:null, 2:null};
  renderBoard(); renderHUD();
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
function testKitDefaultState(){
  return {
    sel: TESTKIT_CARD_ID, search: '', attack: 1, health: 100, dmgType: 'physical',
    skills: {}, extraEffects: {}, skillSearch: '', others: 'random', speed: 1,
    running: true, fieldNo: 0, round: 0, lastReason: '', counts: {}, busy: false, token: 0,
    stall: 0, subjectUid: null, triggers: [], tour: -1, manualTarget: 'subject', hook: 'perTurn',
  };
}
function testKitLoadPrefs(){
  const s = testKitDefaultState();
  try{ const p = JSON.parse(localStorage.getItem(TESTKIT_PREFS_KEY)||'null'); if(p && typeof p==='object') ['sel','attack','health','dmgType','skills','extraEffects','others','speed','triggers'].forEach(k=>{ if(p[k]!==undefined) s[k]=p[k]; }); }catch(e){}
  if(!TESTKIT_SPEEDS.includes(s.speed)) s.speed = 1;
  return s;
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
function testKitAllCards(m, pid){ const r = m.players[pid].row; return [...r.left, ...r.center, ...r.right].filter(c=>c.hp>0); }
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
function testKitSelectedSummaryHTML(){
  const d = getCardDefs()[testKit.sel]; if(!d) return '';
  const lines = (()=>{ try{ return describeEffects(d).filter(l=>!/^Costs /.test(l)).map(escapeHtml).join('<br>'); }catch(e){ return ''; } })();
  return `<div class="tk-summary"><div class="tk-summary-ico">${cardIcoHTML(d)}</div><div><div class="tk-summary-name">${escapeHtml(d.name)}</div><div class="tk-summary-stats">⚔ ${d.attack||0} · ❤ ${d.health||0}${d.dmgType && d.dmgType!=='physical' ? ' · '+escapeHtml(d.dmgType) : ''}</div>${lines?`<div class="tk-summary-fx">${lines}</div>`:''}</div></div>`;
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
function testKitRefreshTransport(){ const el = document.getElementById('tkTransport'); if(el && testKit){ el.innerHTML = testKitTransportHTML(); wireTestKitTransport(); } }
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
function testKitTriggersHTML(){
  const list = testKit.triggers || [];
  return `<div class="tk-skill-head"><span>Custom triggers <small>(${list.length})</small></span>${list.length ? '<button type="button" class="tk-link" id="tkClearTrigs">clear all</button>' : ''}</div>
    <div class="tk-trigs" id="tkTrigs">${list.map((t,i)=> `<div class="tk-trig" data-tki="${i}">${triggerRowHTML(t,i)}</div>`).join('') || '<p class="tk-hint">None yet. A trigger is "On (something), Do (something)", e.g. On Struck, Do Heal 2.</p>'}</div>
    <button type="button" class="btn small" id="tkAddTrig">＋ Add trigger</button>`;
}
function testKitEnemyFacingUid(m){
  const mine = testKitAllCards(m, 1), theirs = testKitAllCards(m, 2); if(!theirs.length) return null;
  const subj = mine.find(c=> c.uid===testKit.subjectUid);
  if(subj && Number.isInteger(subj.slot)){ const best = theirs.slice().sort((a,b)=> Math.abs((a.slot||0)-subj.slot) - Math.abs((b.slot||0)-subj.slot))[0]; return best.uid; }
  const i = Math.max(0, mine.findIndex(c=> c.uid===testKit.subjectUid));
  return theirs[Math.min(theirs.length-1, Math.round(i * (theirs.length-1) / Math.max(1, mine.length-1)))].uid;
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
function openTkMenu(x, y){
  closeTkMenu();
  const n = Math.max(1, testKit.ctxN || 1);
  const menu = document.createElement('div'); menu.id = 'tkCtxMenu'; menu.className = 'tk-ctx'; menu.setAttribute('role', 'menu');
  menu.innerHTML = `<button type="button" class="tk-ctx-btn is-dmg" data-ctx="dmg" role="menuitem" title="Deal damage, then click a card">⚔ Damage</button>
    <label class="tk-ctx-n"><span class="sr-only">Amount</span><button type="button" data-ctxstep="-1" aria-label="Less">−</button><input type="number" min="1" max="999" value="${n}" id="tkCtxN" aria-label="Amount"><button type="button" data-ctxstep="1" aria-label="More">+</button></label>
    <button type="button" class="tk-ctx-btn is-heal" data-ctx="heal" role="menuitem" title="Heal, then click a card">💚 Heal</button>`;
  document.body.appendChild(menu);
  const r = menu.getBoundingClientRect();
  menu.style.left = Math.max(8, Math.min(window.innerWidth - r.width - 8, x - r.width/2)) + 'px';
  menu.style.top = Math.max(8, Math.min(window.innerHeight - r.height - 8, y + 10)) + 'px';
  const inp = menu.querySelector('#tkCtxN');
  menu.querySelectorAll('[data-ctxstep]').forEach(b=> b.onclick = e=>{ e.stopPropagation(); inp.value = Math.max(1, (Number(inp.value)||1) + Number(b.dataset.ctxstep)); testKit.ctxN = Number(inp.value); });
  inp.oninput = ()=>{ testKit.ctxN = Math.max(1, Number(inp.value)||1); };
  menu.querySelectorAll('[data-ctx]').forEach(b=> b.onclick = e=>{ e.stopPropagation();
    tkPending = {act: b.dataset.ctx, n: Math.max(1, Number(inp.value)||1)}; closeTkMenu();
    document.body.classList.add('tk-picking'); showToast(TX('toast.click-a-card-to', {v1: tkPending.act==='dmg' ? 'deal ' + tkPending.n + ' damage' : 'heal ' + tkPending.n})); });
  menu.addEventListener('click', e=> e.stopPropagation());
}
function wireTestKitExtras(){
  const on = (id, f)=>{ const el = document.getElementById(id); if(el) el.onclick = f; };
  on('tkTourPrev', ()=> testKitTourGo(-1)); on('tkTourNext', ()=> testKitTourGo(1));
  document.querySelectorAll('#tkManual [data-tkact]').forEach(b=> b.onclick = ()=> testKitManual(b.dataset.tkact, Number(b.dataset.n)||0));
  document.querySelectorAll('#tkManual [data-tktarget]').forEach(b=> b.onclick = ()=>{ testKit.manualTarget = b.dataset.tktarget; document.querySelectorAll('#tkManual [data-tktarget]').forEach(x=>{ x.classList.toggle('is-on', x===b); x.setAttribute('aria-checked', x===b); }); });
  { const h = document.getElementById('tkHook'); if(h) h.onchange = ()=>{ testKit.hook = h.value; }; }
  on('tkAddTrig', ()=>{ testKit.triggers = [...(testKit.triggers||[]), {on:'onAttacked', do:'heal', amount:2, who:'self'}]; testKitRerenderPanel(); testKitSkillsChanged(); });
  on('tkClearTrigs', ()=>{ testKit.triggers = []; testKitRerenderPanel(); testKitSkillsChanged(); });
  const box = document.getElementById('tkTrigs'); if(!box) return;
  box.addEventListener('change', e=>{
    const wrap = e.target.closest('.tk-trig'); if(!wrap) return;
    const i = Number(wrap.dataset.tki), row = wrap.querySelector('.trigger-row'); if(!row) return;
    let t; try{ t = readTriggerRow(row); }catch(err){ return; }
    const fam = TRIGGER_FAMILIES.find(f=> f.familyKey===t.on); if(fam) t.on = fam.subs[0].key;
    if(e.target.matches('[data-t="do"], [data-t="doWhat"]')){ const keep = {on:t.on, do:t.do}; if(GRANT_ACTS[t.do]) keep.who = t.who; if(t.filterArchetype) keep.filterArchetype = t.filterArchetype; Object.keys(TRIG_PARAMS[t.on] || {}).forEach(f=>{ if(t[f]) keep[f] = t[f]; }); if(t.whileWaiting) keep.whileWaiting = true; t = keep; }
    testKit.triggers[i] = t; testKitRerenderPanel(); testKitSkillsChanged();
  });
  box.addEventListener('click', e=>{ const rm = e.target.closest('[data-rm]'); if(!rm) return; e.preventDefault(); const wrap = rm.closest('.tk-trig'); if(!wrap) return; testKit.triggers.splice(Number(wrap.dataset.tki), 1); testKitRerenderPanel(); testKitSkillsChanged(); });
}
function fxlBaseDef(role){
  const mine = role === 'subject' || role === 'ally' || role === 'ally2';
  const base = {subject:{name:'Specimen', icon:'🔬', attack:3, health:20}, ally:{name:'Sparring Partner', icon:'🪵', attack:2, health:20}, ally2:{name:'Second Partner', icon:'🪵', attack:2, health:20},
    foe:{name:'Training Dummy', icon:'🎯', attack:5, health:20}, foe2:{name:'Training Dummy', icon:'🎯', attack:5, health:20}, foe3:{name:'Training Dummy', icon:'🎯', attack:5, health:20}}[role];
  return Object.assign({id:FXL_IDS[role], cost:0, wait:0, rarity:'common', dmgType:'physical', effects:{}, archetypes:[mine ? FXL_MY_TYPE : FXL_FOE_TYPE], token:true, test:true, flavor:'A stand-in from the Effects library.'}, base);
}
function fxlEntries(){
  if(fxLib && fxLib.entries) return fxLib.entries;
  const out = [];
  Registry.skills().filter(sd=> !sd.retired).forEach(sd=> out.push({id:'skill:' + sd.key, group: sd.category === 'evergreen' ? 'evergreen' : 'passive', icon: SKILL_ICON[sd.key] || '✨', iconHTML: SKILL_ICON_HTML[sd.key] || '', name: sd.label || sd.key, key: sd.key, sd}));
  TRIGGER_DEFS.filter(t=> !t.retired).forEach(t=> out.push({id:'on:' + t.key, group:'on', icon:'🎬', name:t.label, key:t.key, desc:t.desc}));
  out.push({id:'on:onDeathKiller', group:'on', icon:'🎬', name:'On Perish → the killer', key:'onDeathKiller', desc:'An On Perish action aimed at the unit whose hit killed it (Who: Killer). Nothing happens if it died some other way.'});
  ACTION_DEFS.filter(a=> !a.retired).forEach(a=> out.push({id:'do:' + a.key, group:'do', icon:'⚙️', name:a.label, key:a.key, desc:a.desc}));
  FXL_FIELDS.forEach(f=> out.push({id:'field:' + f.key, group:'field', icon:f.icon, name:f.name, key:f.key, field:f}));
  if(fxLib) fxLib.entries = out;
  return out;
}
function fxlRealSkillValue(sd){
  const defs = getCardDefs(), seen = {};
  const probe = {}; try{ sd.apply(probe, sd.kind === 'boolean' ? true : sd.kind === 'twoNumber' ? [2, 2] : sd.kind === 'types' ? ['X'] : sd.kind === 'grant' ? 'evasive' : sd.kind === 'grant2' ? ['evasive', 'armor 2'] : sd.kind === 'transform' ? ['', 'night', 'regen 2'] : sd.kind === 'ritual' ? [1, 1, 1] : 2, 2); }catch(e){}
  const keys = [...new Set([sd.key, ...Object.keys(probe), sd.numberKey].filter(Boolean))];
  Object.keys(defs).forEach(id=>{ const d = defs[id]; if(!d || !d.effects || String(id).startsWith('__')) return; let v; try{ v = sd.get(d.effects); }catch(e){} if(v === undefined || v === false || v === 0) return;
    const raw = {}; keys.forEach(k=>{ if(d.effects[k] !== undefined) raw[k] = d.effects[k]; }); const sig = JSON.stringify(raw); seen[sig] = seen[sig] || {raw, n:0, from:d.name}; seen[sig].n++; });
  const best = Object.values(seen).sort((a, b)=> b.n - a.n)[0];
  return best ? {raw: JSON.parse(JSON.stringify(best.raw)), from: best.from} : null;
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
function fxlHqFill(P, sc){ [1, 2].forEach(pid=>{ const hq = P[pid].hq; hq.hp = (pid === 1 && sc && sc.hqHurt > 0) ? Math.max(1, Math.min(hq.hp, hq.maxHp)) : hq.maxHp; }); }
function fxlProbe(sc, bare, steps, seed){
  try{
    const {E, P} = fxlNewEngine(sc, fxlDefs(sc, bare), seededRng(seed || 4242)), so = id=> id===1?'A':'B', stats = {}, roles = fxlPopulate(E, P, so, stats, sc, []);
    let round = 1; for(let i = 0; i < (sc.pre||0); i++){ round++; E.roundStart(P, round, so, stats, []); }
    const ev = []; (steps || sc.steps).forEach(st=>{ round = fxlStepSilent(E, P, so, stats, roles, st, round, ev, sc); });
    const state = [1, 2].map(pid=> E.allBoardCards(P[pid]).map(c=> Object.keys(c).filter(k=> !/uid/i.test(k) && c[k] != null && typeof c[k] !== 'object' && typeof c[k] !== 'function').sort().map(k=> k + '=' + c[k]).join(',')).sort().join(';')).join('||');
    return {ev, sig: fxlSig(ev), state, both: fxlSig(ev) + '##' + state};
  }catch(e){ return {ev:[], sig:'error:' + e.message, error:e}; }
}
function fxlProbeTiming(sc){
  const arrive = Object.assign({}, sc, {withhold:'subject'});
  const a1 = fxlProbe(arrive, false, [{spawn:'subject'}]), a0 = fxlProbe(arrive, true, [{spawn:'subject'}]);
  if(a1.sig !== a0.sig) return {steps:[{spawn:'subject'}, 'round'], note:'It acts when it arrives, so ▶ Play brings the Specimen in, then fights a round.', withhold:true};
  const d1 = fxlProbe(sc, false, [{kill:'subject'}]), d0 = fxlProbe(sc, true, [{kill:'subject'}]);
  if(d1.sig !== d0.sig) return {steps:[{kill:'subject'}], note:'It acts when it dies, so ▶ Play kills the Specimen.'};
  const r1 = fxlProbe(sc, false, ['round']), r0 = fxlProbe(sc, true, ['round']);
  if(r1.sig !== r0.sig) return {steps:['round']};
  const t1 = fxlProbe(sc, false, ['round', 'round']), t0 = fxlProbe(sc, true, ['round', 'round']);
  if(t1.both !== t0.both) return {steps:['round', 'round'], note:'Two rounds: it only shows from the second.'};
  return {steps:['round']};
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
function fxlSweep(){
  try{ clearTimeout(lightningTimer); lightningTimer = null; }catch(e){}
  try{ SoundKit.stopAll(); }catch(e){}
  if(!fxLib || !fxLib.bodyKids) return;
  [...document.body.children].forEach(el=>{ if(!fxLib.bodyKids.has(el) && el.getAttribute('aria-hidden') === 'true' && !el.id) el.remove(); });
  document.documentElement.classList.remove('bw-resolving');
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
function fxlRenderControls(){
  if(!fxLib || !fxLib.ui) return;
  const off = !fxLib.sc || fxLib.sc.unsupported;
  fxLib.ui.controls.innerHTML = `<button type="button" class="btn primary" id="fxlPlay" ${fxLib.busy || off ? 'disabled' : ''}>${fxLib.busy ? '⏳ Playing…' : '▶ Play'}</button>
    <button type="button" class="btn" id="fxlReset" ${fxLib.busy ? 'disabled' : ''}>↻ Reset</button>
    <div class="tk-speed" role="radiogroup" aria-label="Speed">${[0.5, 1].map(s=> `<button type="button" class="tk-speed-btn ${fxLib.speed === s ? 'is-on' : ''}" role="radio" aria-checked="${fxLib.speed === s}" data-fxlspeed="${s}">${s}×</button>`).join('')}</div>
    ${fxLib.pending ? '<span class="panel-sub">Switching after this play…</span>' : ''}`;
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
function adminPoolGridHTML(){
  const ids = adminPoolCardIds(); if(!ids.length) return `<p class="panel-sub">${escapeHtml(TX('ui.admin-pool-none'))}</p>`;
  const maps = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : [], groups = [];
  ids.forEach(id=>{ const m = POOL_CARD_DEFS[id].poolMap; let g = groups[groups.length - 1]; if(!g || g.m !== m){ g = {m, ids:[]}; groups.push(g); } g.ids.push(id); });
  return groups.map(g=>{ const mp = maps.find(x=> x.id === g.m), n = mapNumberOf(g.m);
    const head = `${mp ? escapeHtml(mp.icon || '') + ' ' : ''}${n == null ? '' : escapeHtml(TX('ui.admin-pool-map', {n})) + ' · '}${escapeHtml(mp ? mp.name : (g.m || '?'))} <small>(${g.ids.length})</small>`;
    return `<h4 class="admin-pool-head">${head}</h4><div class="grid-view admin-manage-grid">${g.ids.map(id=>{ const d = POOL_CARD_DEFS[id];
      return `<div class="admin-pool-wrap" title="${escapeAttr(d.creatorNote || '')}"><span class="admin-pool-tag">${escapeHtml(TX('ui.admin-pool-tag'))}${d.poolSlot ? ' · ' + escapeHtml(d.poolSlot === 'pack' ? TX('ui.admin-pool-slot-pack') : TX('ui.admin-pool-slot-skirmish')) : ''}</span>${cardTileHTML(d, {extraClass:'admin-manage-tile is-pool-card'})}</div>`; }).join('')}</div>`; }).join('');
}
function packsetSugList(){ return (PACKSET_SUG && PACKSET_SUG.bonus) || []; }
function packsetPublish(){
  clearTimeout(packsetTimer);
  packsetTimer = setTimeout(async ()=>{ let ok = false;
    try{ ok = (typeof cloudCardAdmin !== 'undefined' && cloudCardAdmin) ? await cloudWriteCardOverride('__cfg:pack-set', {data: packsetRow(), deleted: false, deleted_snapshot: null}) : false; }catch(x){ ok = false; }
    packsetStatus = {ok}; const s = document.getElementById('ps1Status'); if(s) s.textContent = packsetStatusText(); }, 700);
}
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
function adminu1ErrorText(err){
  const s = String((err && (err.message || err.code)) || err || '');
  if(/PGRST202|42883|does not exist|not find the function|schema cache/i.test(s) || (err && err.code === 'PGRST202')) return TX('ui.adminu1-missing');
  if(/42501|not allowed|permission denied/i.test(s)) return TX('ui.adminu1-denied');
  return TX('ui.adminu1-error', {msg: s || '?'});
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
async function openAdminUserList(){
  if(!adminAllowed() || !adminModeEnabled) return null;
  document.querySelectorAll('.adminu1-overlay').forEach(o=> o.remove());
  const ov = document.createElement('div'); ov.className = 'modal-overlay adminu1-overlay';
  ov.innerHTML = `<div class="modal adminu1-modal" role="dialog" aria-modal="true" aria-label="${escapeAttr(TX('ui.adminu1-title'))}">
    <div class="modal-head-row"><h2>👥 ${escapeHtml(TX('ui.adminu1-title'))}</h2><button type="button" class="modal-close-btn" data-x aria-label="${escapeAttr(TX('ui.adminu1-close'))}">✕</button></div>
    <section class="ui17-ov" aria-label="${escapeAttr(TX('ui.ui17-ov-title'))}"></section>
    <p class="panel-sub">${escapeHtml(TX('ui.adminu1-sub'))}</p>
    <div class="adminu1-bar"><input data-text-filter autocomplete="off" type="search" class="adminu1-search" placeholder="${escapeAttr(TX('ui.adminu1-search'))}" aria-label="${escapeAttr(TX('ui.adminu1-search'))}" autocomplete="off"><span class="adminu1-count" aria-live="polite"></span><button type="button" class="btn small ghost" data-refresh>↻ ${escapeHtml(TX('ui.adminu1-refresh'))}</button></div>
    <div class="adminu1-body"></div></div>`;
  document.body.appendChild(ov);
  const body = ov.querySelector('.adminu1-body'), search = ov.querySelector('.adminu1-search'), count = ov.querySelector('.adminu1-count');
  ui17StartOverview(ov);
  let rows = [], sortKey = 'seen', dir = -1;
  const close = ()=> ov.remove();
  ov.querySelectorAll('[data-x]').forEach(b=> b.onclick = close);
  ov.onclick = e=>{ if(e.target === ov) close(); };
  ov.onkeydown = e=>{ if(e.key === 'Escape'){ e.stopPropagation(); close(); } };
  const say = txt=>{ body.innerHTML = `<p class="panel-sub adminu1-msg">${escapeHtml(txt)}</p>`; count.textContent = ''; };
  const draw = ()=>{
    const q = search.value.trim().toLowerCase();
    const shown = adminu1Sorted(rows.filter(r=> !q || (r.display_name||'').toLowerCase().includes(q)), sortKey, dir);
    count.textContent = TX('ui.adminu1-count', {shown: shown.length, total: rows.length});
    body.innerHTML = `<div class="adminu1-scroll"><table class="admin-pl adminu1-table"><thead><tr>${ADMINU1_COLS.map(c=> `<th><button type="button" class="adminu1-sort" data-k="${c.k}" aria-sort="${c.k === sortKey ? (dir > 0 ? 'ascending' : 'descending') : 'none'}">${escapeHtml(TX(c.t))}${c.k === sortKey ? (dir > 0 ? ' ▲' : ' ▼') : ''}</button></th>`).join('')}</tr></thead><tbody>
      ${shown.map(r=> `<tr>${ADMINU1_COLS.map(c=> `<td class="adminu1-c-${c.k}">${c.h(r)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${ADMINU1_COLS.length}" class="adminu1-none">${escapeHtml(TX('ui.adminu1-none'))}</td></tr>`}</tbody></table></div>`;
    body.querySelectorAll('.adminu1-sort').forEach(b=> b.onclick = ()=>{ const k = b.dataset.k; if(k === sortKey) dir = -dir; else { sortKey = k; dir = (k === 'name' ? 1 : -1); } draw(); });
  };
  const load = async ()=>{
    if(!sbClient || !isSignedIn()){ say(TX('ui.adminu1-signin')); return; }
    say(TX('ui.adminu1-loading'));
    let data = null, err = null;
    try{ const r = await sbClient.rpc('admin_user_list'); data = r.data; err = r.error; }catch(e){ err = e; }
    if(err){ say(adminu1ErrorText(err)); return; }
    rows = Array.isArray(data) ? data : []; draw();
  };
  search.oninput = ()=>{ if(rows.length || body.querySelector('table')) draw(); };
  ov.querySelector('[data-refresh]').onclick = load;
  setTimeout(()=> search.focus(), 30);
  await load();
  return ov;
}
function skinsOwnedFor(id){ try{ return window.UnitFX ? UnitFX.skinsFor(id).filter(k=> k.owned) : []; }catch(e){ return []; } }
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
function setDeckLook(id, key, delta){
  const all = deckLooksAll(), l = Object.assign({}, deckLooksFor(id)); l[key] = Math.max(0, (l[key]|0) + delta); if(!l[key]) delete l[key];
  if(Object.keys(l).length) all[id] = l; else delete all[id];
}
function lookStyle(id, key){ return key === 'shiny' ? `--shiny-hue:${shinyHue(id)}deg;` : ''; }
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
function deckCopyUidsFor(id, n){
  const a = myCardCopies[id] || [], out = deckCopyPicks(id).slice(0, Math.max(0, n));
  copyOrder(id).forEach(i=>{ if(out.length < n && a[i] && a[i].uid && !out.includes(a[i].uid)) out.push(a[i].uid); });
  return out;
}
function neFanSkins(id){ return skinsOwnedFor(id); }
function neFanClose(){ if(!neFanState) return; clearTimeout(neFanState.t); const f = neFanState.el; neFanState = null; if(f){ f.classList.add('is-out'); setTimeout(()=> f.remove(), reducedMotion() ? 0 : 140); } }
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
function deckSwapCornerHTML(id, d){ return swapEligibleDef(d) && id !== myLeaderId ? `<button type="button" class="dchip-swap" data-swap="${id}" aria-label="${escapeAttr(TX('ui.deck2-suggest-for', {name: d.name}))}" title="${escapeAttr(TX('ui.deck2-suggest-for', {name: d.name}))}">⇄</button>` : ''; }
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
  ed2Mini();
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
function portentRuleset(p){
  const rules = {}; let battleMode = 'open';
  p.effects.forEach(f=>{ if(f.rules) Object.assign(rules, f.rules); if(f.terrain) rules.terrain = f.terrain; if(f.battleMode) battleMode = f.battleMode; });
  const name = (p.holiday ? p.holiday + ': ' : p.strange ? 'Strange day: ' : '') + p.effects.map(f=> f.name).join(' · ');
  return {id:'daily-' + p.day, icon: p.effects.map(f=> f.icon).join(''), name, text: p.effects.map(f=> f.text.replace(/\.?$/, '.')).join(' ') + ' Whoever plays second starts with +1 Shield on its bramble.',
    rules, secondDraw:1, battleMode, portent: p};
}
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
function envCardHTML(row, i, artKey){
  const def = {id:'__fieldcond', name: row.name.replace(/ · .*$/, ''), icon: row.icon, art: fieldArtOf(artKey), rarity:'common', field:{label:'🌿 <span class="fl-w">Environment</span>', title: row.text}};
  return matchFieldTileHTML(def, `field-cond env-card biome-${fieldEnvBiome(String(row.key).replace(/^field:/, ''))}`, `tabindex="0" role="img" style="--i:${i}" title="${escapeAttr(row.name + ': ' + row.text)}" aria-label="${escapeAttr('Environment: ' + row.name + '. ' + row.text)}"`,
    `<div class="env-line">${escapeHtml(row.short || '')}</div><div class="env-ribbon" aria-hidden="true">Environment</div>`);
}
function leaveMatchResumable(){
  const m = matchState;
  if(m && m.puzzle) return endMatch();
  if(m && m.coop && !m.over && !m.resultDecided && GD.kind !== 'solo') return gdLeaveAsk();
  if(m && m.resultDecided){ if(matchResultPending(m)){ showToast(TX('toast.ed-result-saving')); return; } endMatch(); return; }
  if(m && !m.over && !m.resolving) saveResumeSnapshot();
  if(m && m.coop) gdClose(true, true); else endMatch({keepResume:true});
  if(m && m.mode === 'rogue'){ expView = 'front'; homeGo('play', 'expedition'); showToast(TX('ui.exl-saved'), 'good'); return; }
  switchTab('home');
  showToast(TX('toast.fight-saved-press-continue-on-home'), 'ok');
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
  if(!(opts && opts.keepResume)){ const sn = loadResumeSnapshot(); if(!(sn && ['rogue', 'raidOffline', 'coop'  ].includes(sn.mode) && matchState && sn.matchUid !== matchState.matchUid)) clearResumeSnapshot(); }
  try{ pl1NoteXpForMap(matchState); }catch(e){}
  if(matchState && matchState.testKit) stopTestKit();
  if(matchState && matchState.mode==='async') clearAsyncMatchState();
  if(matchState && matchState.mode==='liveRanked') leaveLiveMatch();
  matchState = null; syncDungeonChip();   renderPlay();
  restoreMatchReturnSpot(); duelAfter();
}
function raidClockPillHTML(m){ const off = m.coopRoundOffset | 0  , cap = (m.raidRoundCap|0) - off, n = Math.max(1, Math.min(cap, (m.round || 1) - off)), last = n >= cap;
  return `<span class="bf-turn-pill raid-clock${last ? ' is-last' : ''}" aria-hidden="true">${escapeHtml(TX('ui.u3-turn', {n: m.coop ? n + '/' + cap : n  }))}</span>`; }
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
function trcMenuOpen(){
  try{
    const row = document.querySelector('#view-play .top-row-controls'), btn = document.getElementById('trcMoreBtn'); if(!row || !btn) return;
    if(document.querySelector('.trc-pop')){ trcMenuClose(); return; }
    const stack = row.closest('.top-right-stack') || row, pop = document.createElement('div'); pop.className = 'trc-pop'; pop.setAttribute('role', 'menu');
    TRC_EXTRA_IDS.forEach(id=>{ const real = document.getElementById(id); if(!real) return;
      const lab = real.getAttribute('aria-label') || real.getAttribute('title') || real.textContent.trim(), icoEl = real.querySelector('.trc-ico'), ico = icoEl ? icoEl.textContent : ({fsBtn:'⤢', forfeitMatchBtn:'🏳️', adminWinBtn:'👑', adminEditModeBtn:'✏️', autoplayBtn: real.classList.contains('is-on') ? '⏸' : '🤖'})[id] || '•';
      const it = document.createElement('button'); it.type = 'button'; it.className = 'trc-item' + (real.classList.contains('is-on') ? ' is-on' : ''); it.setAttribute('role', 'menuitem');
      it.innerHTML = `<span class="trc-item-ico" aria-hidden="true">${escapeHtml(ico)}</span><span>${escapeHtml(lab)}</span>`;
      it.addEventListener('click', ()=>{ trcMenuClose(); real.click(); }); pop.appendChild(it); });
    stack.appendChild(pop); btn.setAttribute('aria-expanded', 'true');
    const away = e=>{ if(!pop.isConnected){ document.removeEventListener('pointerdown', away, true); return; } if(!pop.contains(e.target) && e.target !== btn && !btn.contains(e.target)){ trcMenuClose(); document.removeEventListener('pointerdown', away, true); } };
    setTimeout(()=> document.addEventListener('pointerdown', away, true), 0);
    const esc = e=>{ if(e.key === 'Escape'){ trcMenuClose(); btn.focus(); document.removeEventListener('keydown', esc, true); } }; document.addEventListener('keydown', esc, true);
    const first = pop.querySelector('.trc-item'); if(first) first.focus();
  }catch(e){}
}
function leaderSummonableNow(m, me){
  try{ if(!m || !me || !m.leaderDefId || m.leaderUid!=null || m.caged) return false; if(me.id && me.id !== myPidInMatch(m)) return false;
    return m.engine.canPlay(me, m.leaderDefId, null); }catch(e){ return false; }
}
function gravitySideAt(rowEl, x){
  const m = matchState; const rect = rowEl.getBoundingClientRect(); let mid = rect.left + rect.width/2;
  try{ const pl = m && m.players[viewerHandPid(m)]; const kids = [...rowEl.querySelectorAll(':scope > .board-card')];
    const c = pl && kids[pl.row.left.length]; if(c){ const r = c.getBoundingClientRect(); if(r.width) mid = r.left + r.width/2; } }catch(e){}
  return x < mid ? 'left' : 'right';
}
function ownRowCenterEmpty(m){
  if(!m) return false;
  const pid = viewerHandPid(m);
  return m.players[pid].row.center.length===0;
}
function heldCardDef(){ const t = document.querySelector('#handStrip .card-tile.dragging, #leaderWidget.dragging'); return t ? getCardDefs()[t.getAttribute('data-defid')] || {} : null; }
function boardDrag(e){
  const m = matchState, d = m && !m.over ? heldCardDef() : null, bf = document.getElementById('battlefieldEl'), row = ownRowEl(m), el = e.target; if(!d || !bf || !row || !el || !el.closest) return null;
  const f = bf.getBoundingClientRect(), on = e.clientX > f.left - 24 && e.clientX < f.right + 24 && e.clientY > f.top && e.clientY < f.bottom && !el.closest('#handStrip, #leaderWidgetWrap, .discardzone, .reserve-row');
  const why = boardDropWhy(m, d, on, e.clientY < f.top + f.height / 2); return {m, d, row, why, send: on && !why && !row.contains(el)};
}
function clearPlacementPreview(opts){
  if(!placementPreview) return;
  const {row, ghostEl} = placementPreview;
  placementPreview = null;
  if(!ghostEl || !ghostEl.parentElement) return;
  const doFlip = !(opts&&opts.instant) && hasGsap() && typeof Flip!=='undefined';
  let flipState = null;
  if(doFlip) flipState = Flip.getState(row.querySelectorAll('.board-card[data-flip-id]'), {props:'opacity'});
  ghostEl.remove();
  if(doFlip) Flip.from(flipState, {duration:.22, ease:'power2.out'});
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
  ghost.innerHTML = `<div class="card-tile ${cardFrameClasses(d, {})} ${rarityTierClass(d.rarity)} ${biomeClass(d)}" style="--rarity-a:${rA}; --rarity-b:${rB}">
    ${d.wait>0?`<div class="waitbadge" title="Wait — turns before it can act after being played">${pipsHTML('⏳', d.wait, 'wait')}</div>`:''}
    <div class="ico">${cardIcoHTML(d)}</div><div class="rarity-band"></div>${nmHTML(d.name||'', null, d.wait)  }
    <div class="stats"><span class="atk${atkPlateCls(d)}${(Number(d.attack)||0) <= 0 ? ' is-atk-zero' : ''}"><i class="sg">${atkGlyphOf(d)}</i>${cfNum(d.attack)}</span><span class="hp"><i class="sg">❤</i>${cfNum(d.health)}</span>${armorRowOf(d)}</div>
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
function speedUnlockNews(steps){
  let seen = []; try{ seen = JSON.parse(localStorage.getItem(SPEED_ANNOUNCED_KEY) || '[]') || []; }catch(e){ seen = []; }
  const fresh = (steps || []).filter(s=> s > 1 && !seen.includes(s)); if(!fresh.length) return null;
  try{ localStorage.setItem(SPEED_ANNOUNCED_KEY, JSON.stringify([...new Set(seen.concat(fresh))])); }catch(e){}
  return Math.max(...fresh);
}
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
function cancelBattlefieldRecenter(){
  if(battlefieldPanRecenterTimer){ clearTimeout(battlefieldPanRecenterTimer); battlefieldPanRecenterTimer = null; }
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
function rzFocus(g, z){
  const F = g.F, O = g.O, yc = (g.top + g.bot) / 2;
  return rzClamp(g, z, F.l + F.w / 2 - O.x - z * (g.xc - O.x), F.t + F.h / 2 - O.y - z * (yc - O.y));
}
function rzToggle(m){
  const g = rzGeom(m), s = m._rz; if(!g || !s) return; s.touched = true; s.max = g.zmax;
  const out = s.z > g.lo + (g.zmax - g.lo) / 2; rzTo(m, out ? rzOutView(g) : rzFocus(g, g.zmax), RZ_MS);
  rzRemember({z: out ? g.lo : g.zmax, lo: g.lo, max: g.zmax});
}
function rzUsable(g){ return g.zmax >= g.lo * RZ_MINZ_GAIN; }
function rt1Conds(c){ try{ const m = matchState, live = rt1Live(c); if(!m || !m.engine || !m.engine.ritualProgress || !live) return null;
  const pl = [m.players[1], m.players[2]].find(p=> p && [...p.row.left, ...p.row.center, ...p.row.right].includes(live)); const pr = pl && m.engine.ritualProgress(pl, live); if(!pr) return null;
  return RITUAL_CONDS.filter(q=> pr[q.k] && pr[q.k][1] > 0).map(q=>{ const [have, need] = pr[q.k]; return {k: q.k, ico: q.ico, have: Math.min(have, need), need, met: have >= need}; }); }catch(e){ return null; } }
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
function noteShinySpawn(m, ev){
  if(!m || ev.kind === 'muster') return;
  const src = ev.nearUid != null ? ev.nearUid : ev.fromUid;
  if(src == null) return;
  const mine = ev.side === (localPid(m)===1 ? 'A' : 'B');
  const rc = m.replayCards && m.replayCards[src];
  const srcShiny = (m.shinyUids && m.shinyUids.has(src)) || (mine && rc && isShinyUnit(m, {uid:src, defId:rc.defId}, localPid(m)));
  if(!srcShiny) return;
  m.shinyUids = m.shinyUids || new Set();
  (ev.uids || (ev.placements||[]).map(p=> p.uid)).forEach(u=> m.shinyUids.add(u));
}
function fogWrapClasses(f){ const k = f.peek && f.peek.kind; return 'is-fogged' + (k === 'atk' ? ' fog-show-atk' : '') + (k === 'hp' ? ' fog-show-hp' : '') + (k === 'skill' ? ' fog-show-skill' : ''); }
function fogTileOpts(f){ const k = f.peek && f.peek.kind; return {atk: k === 'atk', hp: k === 'hp', skill: k === 'skill' ? f.peek.skill : null}; }
function fogChipsHTML(d, skillKey){
  const q = `<span class="abadge"><span class="skill-q fog-q" title="${escapeAttr(TX('ui.fog-hidden'))}">?</span></span>`;
  let one = '';
  if(skillKey){ const v = ((d && d.effects) || {})[skillKey]; one = `<span class="abadge fog-peek-chip"><span class="ab-sk" data-sk="${escapeAttr(skillKey)}">${iconHTML(skillKey, SKILL_ICON[skillKey] || '✦')}${typeof v === 'number' && v > 1 ? v : ''}</span></span>`; }
  return `<div class="badges badge-slots fog-chips">${one}${q}</div>`;
}
function fogPopHTML(boardEl){
  const m = matchState, d0 = getCardDefs()[boardEl.getAttribute('data-defid')], uid = Number(boardEl.getAttribute('data-uid'));
  if(!d0) return '';
  const c = liveCardFromHoverEl(boardEl), peek = m && m._fogPeek && m._fogPeek.get(uid);
  const numOf = sel=>{ const t = String(((boardEl.querySelector(sel) || {}).textContent) || '').replace(/[^\d]/g, ''); return t === '' ? '?' : t; };
  const shownAtk = numOf('.stats .atk'), shownHp = numOf('.stats .hp');
  const showAtk = peek && peek.kind === 'atk', showHp = peek && peek.kind === 'hp', skillName = peek && peek.kind === 'skill' ? ((PASSIVE_DEFS.find(p=> p.key === peek.skill) || {}).label || peek.skill) : '';
  const vis = Object.assign({}, d0, {locked:false, field:null, effects:{}, _hiddenSkills:1, _revealGated:true, wait:0,
    attack: showAtk ? shownAtk : '?', health: showHp ? shownHp : '?'});
  const row = (k, v)=> `<li><b>${escapeHtml(TX(k))}</b> <span>${escapeHtml(v)}</span></li>`;
  return `<div class="card-pop-visual fog-pop-visual">${cardTileHTML(vis, {extraClass:'card-pop-visual-tile fog-pop-tile'})}</div>
    <div class="tagrow"><span class="tag fog-tag">🌫️ ${escapeHtml(TX('ui.fog-hidden'))}</span></div>
    <ul class="fog-pop-rows">${row('ui.fog-row-atk', showAtk ? shownAtk : '?')}${row('ui.fog-row-hp', showHp ? shownHp : '?')}${row('ui.fog-row-wait', '?')}${row('ui.fog-row-skills', skillName ? skillName + ', ?' : '?')}</ul>
    <div class="flavor">${escapeHtml(peek ? TX('ui.fog-glimpse') : TX('ui.fog-hidden-tip'))}</div>`;
}
function nodeTreatmentKind(node){ const k = node ? baseKind(node.kind||'') : ''; return (k==='boss' || k==='finalboss' || k==='raidboss') ? 'boss' : k==='elite' ? 'elite' : ''; }
function ui11ShieldChipGone(chip){ try{ const pg = chip.closest('.bc-item'); if(pg){ pg.innerHTML = ''; pg.classList.add('is-empty'); return; }   const slot = chip.closest('.abadge') || chip, strip = slot.parentElement; slot.remove(); if(strip && strip.classList.contains('badges') && !strip.querySelector('.abadge, .badge-cycle')) strip.remove(); }catch(e){} }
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
function ui30TickCls(uid, kind){ const t = uid != null && UI30_TICK[uid + ':' + kind]; return (t && Date.now() - t < 450 && ui30TickOn()) ? ' ui30-tick' : ''; }
function ui30StackTick(uid, kind){ UI30_TICK[uid + ':' + kind] = Date.now(); if(!ui30TickOn() || typeof boardCardEl !== 'function') return false;
  const el = boardCardEl(uid), pip = el && el.querySelector('.abadge.' + kind); if(!pip) return false;
  pip.classList.remove('ui30-tick'); void pip.offsetWidth; pip.classList.add('ui30-tick'); setTimeout(()=> pip.classList.remove('ui30-tick'), 460); return true; }
function ui14ChipCount(b){ return String(b).replace(/([^\d+\-−])1<\/span>$/, '$1</span>'); }
function isAngelDef(d){ if(!d) return false; const all = [].concat(d.archetypes || [], d.species || [], d.subtype || [], d.subtypes || [], d.type || []);
  return all.some(x=> /^(arch)?angel(s|ic)?$/i.test(String(x).trim())); }
function bountyPeek(){
  clearTimeout(bountyPeekTimer);
  document.body.classList.add('bounty-peek');
  bountyPeekTimer = setTimeout(()=> document.body.classList.remove('bounty-peek'), 3000);
}
function trSideMine(side){ try{ return !!matchState && side === matchState.sideOf(viewerHandPid(matchState)); }catch(e){ return true; } }
function trGoldPillId(side){ return 'hudGoldPill' + (trSideMine(side) ? '' : 'Enemy'); }
function trCrownSprite(r){ const sp = document.createElement('div'); sp.className = 'crown-fly'; sp.textContent = '👑'; sp.setAttribute('aria-hidden', 'true');
  sp.style.left = (r.left + r.width / 2) + 'px'; sp.style.top = (r.top + 2) + 'px'; document.body.appendChild(sp); return sp; }
function trTransformVfx(ev){
  const m = matchState, rc = m && m.replayCards && m.replayCards[ev.attUid]; if(rc) rc.transformed = true;
  const el = boardCardEl(ev.attUid), nm = ev.name; if(!el || !nm || !TRANSFORM_ICON[nm] || nm === 'lycanthropy') return;
  el.classList.add('tf-on', 'tf-' + nm); if(nm === 'gilded' && !el.querySelector(':scope > .tf-sheen')) el.insertAdjacentHTML('beforeend', TR_SHEEN); el.classList.remove('tf-burst'); void el.offsetWidth; el.classList.add('tf-burst'); setTimeout(()=> el.classList.remove('tf-burst'), 1300);
  setTimeout(()=>{ try{ const e2 = boardCardEl(ev.attUid); if(e2) floatText(e2, TRANSFORM_ICON[nm] + ' ' + transformPresetName(nm), 'quick'); }catch(e){} }, 650);
  try{ SoundKit.growthSwell(); }catch(e){}
  if(nm === 'gilded' && !reducedMotion() && fxAtLeast('low') && hasGsap()){ const r = el.getBoundingClientRect();
    for(let i = 0; i < 9; i++){ const f = document.createElement('div'); f.className = 'gild-leaf'; f.setAttribute('aria-hidden', 'true'); f.style.left = (r.left + r.width * (0.15 + 0.7 * Math.random())) + 'px'; f.style.top = (r.top - 6) + 'px'; document.body.appendChild(f);
      gsap.to(f, {y: r.height * (0.5 + 0.5 * Math.random()), x: (Math.random() - .5) * 30, rotation: (Math.random() - .5) * 540, opacity: 0, duration: 1 + Math.random() * .6, delay: i * .05, ease: 'power1.in', onComplete:()=> f.remove()}); } }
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
function markBeaten(ids){ const b = beatenCards(); let ch = false; (ids||[]).forEach(id=>{ if(id && !b.has(id)){ b.add(id); ch = true; } }); if(ch) try{ localStorage.setItem(BEATEN_KEY, JSON.stringify([...b])); }catch(e){} }
function en20CandleVfx(el){
  if(!el || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  try{ const b = el.getBoundingClientRect(); if(!b.width) return;
    const w = Math.max(26, Math.min(46, b.width * 0.38)), h = w * 1.8, c = document.createElement('div'); c.className = 'en20-candle'; c.setAttribute('aria-hidden', 'true');
    c.style.cssText = `position:fixed; left:0; top:0; width:${w}px; height:${h}px; pointer-events:none; z-index:62; filter:drop-shadow(0 0 10px rgba(255,190,90,.75));`;
    c.innerHTML = EN20_CANDLE_SVG; document.body.appendChild(c);
    gsap.set(c, {x: b.left + b.width/2 - w/2, y: b.top - h*0.55, opacity:0, scale:.6, transformOrigin:'50% 100%'});
    const fl = c.querySelector('.en20-flame'); if(fl) gsap.set(fl, {transformOrigin:'50% 90%', scale:0});
    const tl = gsap.timeline({onComplete: ()=> c.remove()});
    tl.to(c, {opacity:1, scale:1, y:'-=10', duration:.35, ease:'back.out(1.6)'});
    if(fl) tl.to(fl, {scale:1, duration:.25, ease:'power2.out'}).to(fl, {scaleY:1.18, scaleX:.9, duration:.12, yoyo:true, repeat:5, ease:'sine.inOut'});
    tl.to(c, {opacity:0, y:'-=14', duration:.45, ease:'power1.in'}, '+=.15');
    gsap.fromTo(el, {filter:'brightness(1) sepia(0)'}, {filter:'brightness(1.25) sepia(.35)', duration:.4, yoyo:true, repeat:1, ease:'sine.inOut', clearProps:'filter'});
  }catch(e){} }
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
function pitchYieldPreviewHTML(defId){
  const {resource, amount} = pitchYieldOf(defId);
  const meta = PITCH_RESOURCE_META[resource] || PITCH_RESOURCE_META.lumber;
  return `+${amount} ${meta.glyph}`;
}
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
async function eng23AimedBolt(slot){
  const m = matchState; if(!eng23TurnOk(m)) return; const pid = activePlayerId(m);
  recordFightAction(m, {a:'aimedBolt', slot});
  const ev = [], r = m.engine.aimedBolt(m.players, m.sideOf, pid, slot, m.stats, ev); if(!r) return;
  fightSafe(()=>{ ev.forEach(x=>{ try{ pushLog(x); renderVfxForEvent(x); }catch(e){} }); }, 'aimed bolt presentation');
  await eng23AfterAct(m, pid);
}
async function adminAutoWin(){
  const m = matchState; if(!m || m.over || m.resultDecided || !adminModeEnabled) return;
  if(m.resolving){ setTimeout(adminAutoWin, 300); return; }
  m.players[2].hq.shield = 0; m.players[2].hq.hp = 0; m.forcedWinner = 1; m.endReason = null;
  m.adminWin = true;
  if(m.dungeon) m.dungeon.wave = m.dungeon.waves.length - 1;
  await resolveRound({manual:true, run: ()=> true});
}
function noteAutoS(nid){ const s = autoSNodes(); if(s.has(nid)) return; s.add(nid); try{ localStorage.setItem(AUTO_S_KEY, JSON.stringify([...s])); }catch(e){} }
function sweepAllowed(mapId, nodeKey){ const nid = conquestNodeId(mapId, nodeKey); if(!nodeBestRankS(mapId, nodeKey)) return false;
  return (autoTier('sweep') && autoSNodes().has(nid)) || autoTier('autoSweep'); }
function fightAnimating(){ try{
  if(window.gsap && gsap.globalTimeline.getChildren(true, true, false).some(t=> t.isActive() && t.repeat() !== -1)) return true;
  return document.getAnimations().some(a=> a.playState === 'running' && isFinite(a.effect && a.effect.getComputedTiming().endTime)); }catch(e){ return false; } }
function dbgPhase(m){ return !m ? '' : m.over ? 'over' : m._upkeep ? 'upkeep' : m.resolving ? 'fight' : m._coachWait ? 'lesson' : m._committing ? 'commit' : 'turn'; }
function dbgLock(m){ const now = performance.now(); return !m ? null : {resolving: !!m.resolving, upkeep: !!m._upkeep, lesson: !!m._coachWait, awaitingPass: !!m.awaitingPass, autoBusy: !!m._autoBusy,
  committingMs: m._committing ? Math.round(now - (m._committingAt || now)) : 0, quietMs: m.resolving ? Math.round(now - (m._rrBeat || now)) : 0, step: m._replayIdx,
  prompt: [...document.querySelectorAll('.coach-tip, #npcPromptOverlay:not([hidden]), .dialogue-overlay:not([hidden]), .modal-overlay:not([hidden]), .vs-screen')].map(e=> e.id || String(e.className).slice(0, 60)).slice(0, 4)}; }
function dbgSave(){ dbgSaveT = 0; if(!dbgCur) return; try{
  let s = JSON.stringify(dbgCur); while(s.length > DBGJ_DEVICE_MAX && dbgCur.log.length > 200){ dbgCur.log.splice(100, Math.ceil(dbgCur.log.length / 4)); s = JSON.stringify(dbgCur); }
  const all = dbgLoad().filter(g=> g && g.game !== dbgCur.game); all.unshift(dbgCur); localStorage.setItem(DBGJ_KEY, JSON.stringify(all.slice(0, DBGJ_KEEP))); }catch(e){} }
async function dbgRowContext(j){
  const head = {kind: 'debug-game', v: 1, game: j.game, build: j.build, node: j.node, seed: j.seed, mode: j.mode, at: j.at};
  let log = j.log, cut = 0;
  for(let i = 0; i < 12; i++){
    const body = JSON.stringify(Object.assign({}, j, {log, trimmed: cut || undefined}));
    const ctx = typeof CompressionStream === 'function' ? Object.assign({}, head, {z: await dbgGzip(body), trimmed: cut || undefined}) : Object.assign({}, head, {j: JSON.parse(body)});
    if(JSON.stringify(ctx).length <= DBGJ_ROW_MAX) return ctx;
    const keep = Math.floor(log.length / 2); if(keep < 20) break; cut = j.log.length - keep - 10; log = j.log.slice(0, 10).concat(j.log.slice(-keep));
  }
  return Object.assign({}, head, {j: {log: j.log.slice(-20)}, trimmed: j.log.length - 20});
}
function zonePeekGroup(list){ const order = [], cnt = new Map(); list.slice().reverse().forEach(e=>{ const id = e && (e.defId || e); if(!id) return; if(!cnt.has(id)){ cnt.set(id, 0); order.push(id); } cnt.set(id, cnt.get(id) + 1); }); return order.map(id=> zonePeekMiniHTML(id, cnt.get(id))).join(''); }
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
function playChainBreakFlourish(uid){
  const el = boardCardEl(uid); if(!el) return;
  const chainEl = el.querySelector('.chain-overlay'); if(!chainEl){ el.classList.remove('is-chained'); return; }
  chainEl.classList.add('chain-breaking');
  setTimeout(()=>{ chainEl.remove(); el.classList.remove('is-chained'); }, 520);
}
function pl2WrapNum(el){
  const sp = el.querySelector('.amend-up, .amend-down, .d3'); if(sp){
    let i = sp.querySelector('.pl2-num'); if(!i){ i = document.createElement('span'); i.className = 'pl2-num'; i.textContent = sp.textContent; sp.textContent = ''; sp.appendChild(i); } return i; }
  const tn = [...el.childNodes].reverse().find(n=> n.nodeType === 3 && /\d/.test(n.nodeValue)); if(!tn) return null;
  const s = document.createElement('span'); s.className = 'pl2-num'; s.textContent = tn.nodeValue; el.replaceChild(s, tn); return s;
}
function pl2InspireFx(ev, rc){
  const m = matchState; if(!ev) return;
  const key = String(ev.attUid), now = performance.now(); let b = PL2_INSPIRE_BURSTS.get(key);
  const scale = (hasGsap() && gsap.globalTimeline.timeScale()) || 1;
  if(!b || now - b.t0 > 900 / scale){ b = {t0: now}; PL2_INSPIRE_BURSTS.set(key, b);
    try{ SoundKit.rallyHorn ? SoundKit.rallyHorn() : SoundKit.curse(); }catch(e){}
    pl2InspireBurst(boardCardEl(ev.attUid)); }
  const apply = ()=>{ if(matchState !== m) return; const r = (m && m.replayCards && m.replayCards[ev.targetUid]) || rc; if(r){ r.inspired = (r.inspired||0) + (ev.amount||0); r.inspTokens = ev.total != null ? ev.total : (r.inspTokens||0) + (ev.tokens||0); }
    try{ updateCardAtkDisplay(ev.targetUid); }catch(e){} try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} eng21InspNumFx(ev.targetUid, 'gain'); };
  const wait = Math.max(0, PL2_INSPIRE_LAG - (now - b.t0) / 1000 * scale);
  if(wait > 0.01 && hasGsap()) gsap.delayedCall(wait, apply); else apply();
}
function pl2InspireSpent(ev){
  try{ const m = matchState, rc = m && m.replayCards && m.replayCards[ev.attUid]; if(!rc || !(rc.inspired > 0 || rc.inspTokens > 0)) return;
    eng21InspNumFx(ev.attUid, 'spend'); rc.inspired = Math.max(0, (rc.inspired||0) - (ev.amount||0)); rc.inspTokens = Math.max(0, (rc.inspTokens||0) - (ev.tokens||0)); updateCardAtkDisplay(ev.attUid);   try{ updateCardStatusDisplay(ev.attUid); }catch(e){} }catch(e){}
}
function eng21InspPip(c){ const n = c.inspTokens||0; return `<span class="abadge inspired eng21-insp" title="${escapeAttr(TX('ui.eng21-insp-tip', {n, atk: c.inspired != null ? c.inspired : n  }))}" aria-label="${escapeAttr(TX('ui.eng21-insp-tip', {n, atk: c.inspired != null ? c.inspired : n  }))}">📯${n}</span>`; }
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
function impactDust(el){
  if(!el || !hasGsap() || !fxAtLeast('low')) return;
  const r = el.getBoundingClientRect();
  const d = document.createElement('span'); d.className = 'impact-dust'; d.setAttribute('aria-hidden','true');
  d.style.cssText = `left:${r.left + r.width/2}px; top:${r.bottom - 6}px; width:${r.width*1.1}px;`;
  document.body.appendChild(fxShown(d));
  gsap.fromTo(d, {scaleX:.4, opacity:.75}, {scaleX:1.5, opacity:0, duration:.55, ease:'power2.out', onComplete:()=> d.remove()});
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
    const gtl = gsap.globalTimeline; gtl.timeScale(1);
    try{ SoundKit.castleCollapse ? SoundKit.castleCollapse() : (SoundKit.thud && SoundKit.thud()); }catch(e){}
    await Promise.race([FX.C.castleSink(el, {host: document.querySelector('.battlefield')}), sleep(3200)]).catch(()=>{});
    if(gtl.timeScale() === 1) gtl.timeScale(fightClock(matchState));
    el.classList.add('castle-fallen'); noteCastleGone(el.getAttribute('data-hq') || (el.closest('[data-hq]') || {getAttribute:()=>null}).getAttribute('data-hq')); await sleep(250); return; }
  if(window.ProcFX && ProcFX.crumble){ const tile = el.classList.contains('card-tile') ? el : el.querySelector('.card-tile');
    if(tile){ try{ SoundKit.thud ? SoundKit.thud() : (SoundKit.quick && SoundKit.quick()); }catch(e){}
      const gtl = window.gsap && gsap.globalTimeline, t0 = performance.now();
      if(gtl) gtl.timeScale(1);
      await new Promise(res=>{ let done = false; const fin = ()=>{ if(!done){ done = true; res(); } };
        try{ ProcFX.crumble(tile, {seed: tile.dataset.pfxSeed || 'castle', duration: 1.8, onDone: fin}); }catch(e){ fin(); } setTimeout(fin, 3200); });
      const left = 2400 - (performance.now() - t0); if(left > 0) await sleep(left);
      if(gtl && gtl.timeScale() === 1) gtl.timeScale(fightClock(matchState));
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
function skyClassFor(tone, shade){ return 'sky-fx tone-' + tone + (shade ? ' nstep-' + shade : ''); }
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
function bfPillHTML(cls, ico, name, small, tipHTML, aria, newKey, newAlias){
  return `<button type="button" class="phase-pill bf-pill ${cls}" aria-expanded="false" aria-label="${escapeAttr(aria || name)}"><span aria-hidden="true">${ico}</span>${small ? `<small>${escapeHtml(small)}</small>` : ''}${newKey ? res3FieldNewHTML(newKey, newAlias)   : ''}<span class="tp-tip" role="tooltip">${tipHTML}</span></button>`;
}
function tideTipLines(k){ return (skillHiddenNow('tide') ? TIDE_TIPS_HIDDEN : TIDE_TIPS)[k] || []; }
function mistLines(m){ return [MISTY_TEXT].concat(mistHidesMoon(m) ? [MISTY_MOON_TEXT] : []); }
function phasePillShows(m){ return !!(dayNightOn(m) && matchPhaseMatters(m) && m.engine.getPhase()); }
function matchFieldTileHTML(def, cls, attrs, badges){
  const html = cardTileHTML(def, {inPlay:true, size:'compact'  , extraClass:'match-field-tile ' + cls, extraAttrs: attrs});
  return badges ? html.replace(/<\/div>\s*$/, badges + '</div>') : html;
}
function fieldArtOf(key){ const a = key && FIELD_ART[key]; return a && a.art && !/^art\//.test(a.art) ? a.art : ''; }
function fieldPipOf(row){ if(!row) return ''; if(FIELD_PIP[row.key]) return FIELD_PIP[row.key]; if(row.fkOn) return row.fkOn === 'round' ? '⏱' : row.fkOn === 'spawn' ? '⬆️' : '';   const g = row.bossGimmick && bossGimmickDefOf(row.bossGimmick); return g && g.every ? '⏱' : ''; }
function tideMotionPx(k){ return k === 'ebb' ? TIDE_EBB_MOTION : (k === 'flow' || k === 'high') ? TIDE_FLOOD_MOTION : TIDE_MOTION_BASE; }
function tideSwellHTML(){ try{ return (window.FX && FX.B && FX.B.tideSwellHTML) ? FX.B.tideSwellHTML() : ''; }catch(e){ return ''; } }
function tideLiftCards(bf, kind){
  const cards = [...bf.querySelectorAll(TIDE_BOARD_CARDS)].filter(c=> !c.classList.contains('is-flying') && c.querySelector('.card-tile'));
  if(!cards.length) return;
  const bl = bf.getBoundingClientRect().left, rs = cards.map(c=> c.getBoundingClientRect()), w = rs[0].width || 100;
  const cols = rs.map(r=> Math.max(0, Math.round((r.left - bl) / w))), c0 = Math.min(...cols), cls = kind === 'ebb' ? 'tide-lift-ebb' : 'tide-lift';
  cards.forEach((c, i)=>{ c.classList.remove('tide-lift', 'tide-lift-ebb'); c.style.setProperty('--tl-d', (.25 + (cols[i] - c0)*.1).toFixed(2) + 's'); c.classList.add(cls); });
  const last = .25 + (Math.max(...cols) - c0)*.1;
  setTimeout(()=> cards.forEach(c=> c.classList.remove(cls)), Math.round((last + 1)*1000));
}
function icePulseVfx(uid){
  const el = boardCardEl(uid); if(!el) return;
  const tile = el.querySelector('.card-tile') || el;
  try{ floatText(el, '❄ +1 Wait', 'debuff'); }catch(e){}
  if(reducedMotion() || !fxAtLeast('low')) return;
  const p = document.createElement('span'); p.className = 'ice-pulse'; p.setAttribute('aria-hidden','true');
  tile.appendChild(p);
  setTimeout(()=> p.remove(), 900);
}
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
function enemyIsSpent(m, events){
  const e = m.players[2];
  if(e.deck.length) return false;
  if(e.hand.some(h=> m.engine.canPlay(e, h.defId, h.uid))) return false;
  if(events.some(ev=> (ev.type==='hit' || ev.type==='hitHQ' || ev.type==='thorns') && ev.side==='B' && (ev.dmg||ev.amount||0) > 0)) return false;
  if(['left','center','right'].some(s=> e.row[s].some(c=> c && !c.gap && c.hp>0 && (c.wait||0) > 0))) return false;
  return true;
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
function coachHandEl(pred){
  const m = matchState; if(!m) return null;
  const me = m.players[1]; const defs = getCardDefs();
  const hc = me.hand.find(h=> defs[h.defId] && pred(defs[h.defId], h));
  return hc ? document.querySelector(`[data-handuid="${hc.uid}"]`) : null;
}
function tutLeaderCard(m){ if(!m || m.leaderUid == null) return null; const r = m.players[1].row; return [...r.left, ...r.center, ...r.right].find(c=> c.uid === m.leaderUid && c.hp > 0) || null; }
function tutLeaderWaitEl(){ const c = tutLeaderCard(matchState); const b = c && boardCardEl(c.uid); return (b && b.querySelector('.wait-ring, .waitbadge, [class*="wait"]')) || b || null; }
function statusTipText(emo, k){ const s = STATUS_KEYWORDS.find(x=> x.k === k); return emo + ' ' + _t(s.name) + ': ' + _t(s.text); }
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
    const desc = ()=>{ const p = PASSIVE_DEFS.find(x=> x.key === sd.key), at = v=>{ try{ return p ? skillText(p, v, {}) : sd.desc(v); }catch(e){ try{ return sd.desc(v); }catch(_){ return ''; } } }; return ui23NoNumbers(_t(at(1)), _t(at(2))); };
    const dayNightLesson = /^(diurnal|nocturnal|crepuscular)/.test(sd.key);
    out.push({id:'skill-'+sd.key, get text(){ return `✨ ${_t(sd.label)}: ${desc()}`; }, anchor:()=> (dayNightLesson && !phasePillShows(m)) ? null : coachBoardEl(d=> d.effects && sd.get(d.effects)!==undefined)});
  });
  STATUS_TIPS.forEach(t=> out.push({id:t.id, get text(){ return typeof t.text === 'function' ? t.text() : t.text; }, anchor:()=>{
    for(const p of [1,2]){ const r = m.players[p].row; const c = [...r.left,...r.center,...r.right].find(c=> c.hp>0 && t.test(c)); if(c) return boardCardEl(c.uid); }
    return null; }}));
  return out;
}
function firstUncommonEnemy(m){
  const r = m.players[2].row, defs = getCardDefs(), unc = RARITY_TIER_BANDS.indexOf('uncommon');
  return [...r.left, ...r.center, ...r.right].find(c=> c.hp > 0 && !c.gap && defs[c.defId] && defs[c.defId].cardType !== 'structure' && !((defs[c.defId].archetypes||[]).includes('Structure')) && RARITY_TIER_BANDS.indexOf(defs[c.defId].rarity || 'common') >= unc) || null;
}
function pitchLessonCostly(m){ const me = pitchLessonMine(m); return coachHandEl(d=> (d.cost||0) > (me.lumber||0)); }
function triggerLessonChip(m){
  if(m._tlChip && m._tlChip.isConnected && !m._tlChip.classList.contains('is-spent')) return m._tlChip;
  const hand = document.querySelector('#handStrip [data-handuid] .ab-trig:not(.is-spent)'); if(hand) return (m._tlChip = hand);
  for(const p of [2, 1]){ const r = m.players[p].row;
    for(const c of [...r.left, ...r.center, ...r.right]){ if(!(c.hp > 0)) continue; const el = boardCardEl(c.uid), chip = el && el.querySelector('.ab-trig:not(.is-spent)'); if(chip) return (m._tlChip = chip); } }
  return null;
}
function resetTutorials(all){
  if(all) coachSeen.clear(); else basicTutorialTipIds().forEach(id=> coachSeen.delete(id));
  try{ localStorage.setItem(COACH_SEEN_KEY, JSON.stringify([...coachSeen])); }catch(e){}
  try{ const f = loadDialogueFlags(); Object.keys(f).forEach(k=>{ if(all ? /^lesson:/.test(k) : k === LUMBER_LESSON_FLAG) f[k] = false; });
   localStorage.setItem(DIALOGUE_FLAGS_KEY, JSON.stringify(f)); }catch(e){}
  if(all) try{ localStorage.removeItem(LUMBER_NUDGE_KEY); }catch(e){}
}
function coachHighlightTile(){
  const m = typeof matchState !== 'undefined' ? matchState : null;
  return (m && m._tutHlUid != null && !m._tutHlDone && document.querySelector(`#handStrip .card-tile[data-handuid="${m._tutHlUid}"]`)) || document.querySelector('#handStrip .card-tile.tut-highlight') || null;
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
function expLook(cat){ const it = COS.item(COS.worn(cat)); return it ? it.glyph : ''; }
function expLvChipHTML(p){ const n = BramblewoodExProgress.levelOf(p.xp).level, label = TX('ui.ex5-lv', {n});
  return `<span class="cos2-chip ex5-lvchip" role="img" title="${escapeAttr(label)}" aria-label="${escapeAttr(label)}"><span class="ex5-frame" aria-hidden="true">${escapeHtml(expLook('ex-badge-frame'))}</span> <b>${n}</b></span>`; }
function cos2EarnedBadges(ep){ return ACHIEVEMENT_DEFS.filter(d=> myClaimedAchievements.has(d.id)).concat(ep ? BramblewoodExProgress.DATA.achievements.filter(a=> ep.ach[a.id]).map(a=> ({id: 'ex:' + a.id, icon: a.icon, title: a.name})) : []); }
function cos2PinnedBadgesHTML(ctx, ep){ const earned = cos2EarnedBadges(ep), html = COS.profile().badges.map(id=> earned.find(d=> d.id === id)).filter(Boolean).slice(0, COS.badgeSlots(ctx))
  .map(d=> `<span class="cos2-badge" title="${escapeAttr(_t(d.title))}" aria-label="${escapeAttr(_t(d.title))}">${escapeHtml(d.icon || '🏅')}</span>`).join('');
  return html ? `<span class="cos2-badges">${html}</span>` : ''; }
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
function p3Slug(it){ return it ? it.id.split(':')[1] : ''; }
function p3WornFinish(d, copy){
  const f = COS.myLook().finish, id = d && d.id, own = id ? (myCardCopies[id] || []) : []; if(!f || (copy && !own.includes(copy))) return '';
  return (copy ? copy.foil || copyLevel(id, copy) >= 5 : own.some(c=> c && c.foil) || topCopyLevel(id) >= 5) ? 'is-holo holo-' + f.finish : ''; }
function p3TileFinish(id){ const d = getCardDefs()[id], own = myCardCopies[id] || []; if(!d) return '';
  const m = copyFinishClass(d, own.find(c=> c && c.foil && c.finish) || own.find(c=> c && c.foil)).match(/\bholo-([a-z]+)/); return m ? m[1] : ''; }
function p3SendLook(ch, reply){ try{ if(ch) ch.send({type: 'broadcast', event: 'look', payload: Object.assign({reply: !!reply}, COS.publicLook())}); }catch(e){} }
function deckNameFromCounts(counts, rnd){
  const defs = getCardDefs(); const ids = Object.keys(counts||{}).filter(id=> defs[id]).sort((a,b)=> (counts[b]-counts[a]) || ((defs[b].attack||0)+(defs[b].health||0)) - ((defs[a].attack||0)+(defs[a].health||0)));
  const head = ids[0] ? defs[ids[0]].name.split(' ').slice(-1)[0] : 'Grove';
  return `${head} ${VS_DECK_STYLES[Math.floor((rnd||Math.random)()*VS_DECK_STYLES.length)]}`;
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
function openWorkshopPage(){
  const overlay = document.getElementById('authGateOverlay'); if(!overlay) return;
  overlay.innerHTML = `<div class="modal workshop-modal" role="dialog" aria-labelledby="wsTitle">
    <div class="modal-head-row"><h2 id="wsTitle">✏️ Card Workshop</h2><button class="modal-close-btn" id="wsClose" aria-label="Close">✕</button></div>
    <p class="panel-sub">Invent your own card — and maybe see it in the game.</p>
    <ol class="ws-steps">
      <li><b>Design</b> — pick a creature, its stats and up to three skills, and write its flavour text.</li>
      <li><b>Vote</b> — each season, players vote designs through rounds until a few finalists remain.</li>
      <li><b>Release</b> — the winning designs are balanced and added to the game, credited to their designer.</li>
      <li><b>Champions</b> — tournament champions design a one-of-one card that only they will ever own.</li>
    </ol>
    <button type="button" class="btn primary big" disabled aria-disabled="true">🎨 Start designing</button>
  </div>`;
  overlay.hidden = false;
  const close = ()=>{ overlay.hidden = true; overlay.innerHTML = ''; };
  document.getElementById('wsClose').onclick = close; overlay.onclick = e=>{ if(e.target===overlay) close(); };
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
function lethalDeathFollows(events, i){
  const ev = events[i]; if(!ev || ev.targetUid == null) return false;
  for(let j = i + 1; j < Math.min(events.length, i + 7); j++){ const e = events[j]; if(!e) continue;
    if(e.type === 'death') { if(String(e.uid) === String(ev.targetUid)) return true; continue; }
    if(e.type === 'hit' || e.type === 'hitHQ' || e.type === 'evaded' || e.type === 'sweepWhiff' || e.type === 'blindMiss' || e.type === 'spawn' || e.type === 'collapseIn' || e.type === 'tipsySwing' || e.type === 'arrow' || e.type === 'bolt') return false; }
  return false;
}
function visibleFightKeys(){
  const p = loadConquestProgress(); const out = [];
  CONQUEST_MAPS.forEach(map=>{ if(!isMapUnlocked(map, p)) return; map.nodes.forEach((n,i)=>{ if(n.kind!=='tutorial' && isNodeVisible(map, n, i, p)) out.push(map.id+'|'+n.key); }); });
  return out;
}
function diffUnlocks(before, after, m){
  const fights = after.fights.filter(k=> !before.fights.includes(k)).map(k=>{ const [mapId, key] = k.split('|'); const r = findConquestNode(mapId, key); return r ? {mapId, key, node:r.node, mapName:r.map ? r.map.name : ''} : null; }).filter(Boolean);
  const acts = [];
  after.maps.filter(id=> !before.maps.includes(id)).forEach(id=>{ const map = CONQUEST_MAPS.find(x=>x.id===id); if(map) acts.push({icon:map.icon, label:map.name, mapId:map.id  , tip:TX('results.new-conquest-region', {blurb: map.blurb})}); });
  after.av.filter(id=> !before.av.includes(id)).forEach(id=>{
    const [kind, key] = id.split(':');
    if(kind==='char'){ const c = AVATAR_CHARACTERS.find(x=>x.id===key); if(c) acts.push({icon:c.emoji, label:`${c.name} character`, tip:TX('results.a-new-character-you-can-play')}); }
    else { const t = AVATAR_TITLES.find(x=>x.id===key); if(t) acts.push({icon:'🏷️', label:`“${_t(t.label)}”`  , tip:TX('results.a-new-title-to-show-under')}); }
  });
  return {fights, acts};
}
function pickNextBattle(m, newFights){
  if(newFights && newFights.length) return newFights[0];
  const mapId = m.conquestNode && m.conquestNode.mapId; if(!mapId) return null;
  const map = CONQUEST_MAPS.find(x=>x.id===mapId); const p = loadConquestProgress();
  for(let i=0;i<map.nodes.length;i++){ const n = map.nodes[i]; if(n.kind==='tutorial') continue; if(isNodeVisible(map, n, i, p) && !p.completed.includes(conquestNodeId(map.id, n.key))) return {mapId, key:n.key, node:n}; }
  return null;
}
function defeatQuoteHTML(m){
  const i = Math.abs(((currentMatchSeed||0) ^ ((m && m.round)||0) * 2654435761) >>> 0) % DEFEAT_QUOTES.length;
  const [q, who] = DEFEAT_QUOTES[i];
  return `<figure class="wl-quote"><blockquote>“${escapeHtml(_t(q))}”</blockquote><figcaption>— ${escapeHtml(who)}</figcaption></figure>`;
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
function eggCardRewardNote(){
  let where = '';
  try{ if(!featureUnlocked('nest')){ const sp = FEATURE_SPOTS.find(x=> x.key === 'nest'), mp = sp && CONQUEST_MAPS.find(x=> x.id === sp.map);
    where = ' ' + TX('results.egg-nest-on-map', {n: sp ? sp.mapNumber : 4, where: mp ? ` (${mp.name})` : ''}); } }catch(e){}
  return TX('results.egg-card-hatch') + where;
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
function lockShards(lock){
  const r = lock.getBoundingClientRect();
  const x0 = r.left + r.width/2, y0 = r.top + r.height/2;
  ['🔒','✨','✨','·','✨'].forEach((g, i)=>{
    const p = document.createElement('span'); p.className = 'lock-shard'; p.textContent = g; p.setAttribute('aria-hidden','true'); document.body.appendChild(p);
    const ang = (i/5)*Math.PI*2 + Math.random()*.5, d = 30 + Math.random()*30, sc = i ? .7 : .55, rot = (Math.random()*2-1)*180;
    if(!p.animate){ p.remove(); return; }
    p.animate([{transform:`translate(${x0.toFixed(1)}px, ${y0.toFixed(1)}px) scale(${sc})`, opacity:1},
      {transform:`translate(${(x0 + Math.cos(ang)*d).toFixed(1)}px, ${(y0 + Math.sin(ang)*d + 30).toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scale(${sc})`, opacity:0}],
      {duration:750, easing:'cubic-bezier(.33,1,.68,1)', fill:'forwards'}).onfinish = ()=> p.remove();
  });
}
function chest1Tier(rarity){ const t = RARITY_TIER_BANDS.indexOf(rarity || 'common'); return t >= 11 ? 3 : t >= 7 ? 2 : t >= 4 ? 1 : 0; }
function chest4Face(kind, id){
  if(kind === 'currency') return (CURRENCY_META[id] || {}).glyph || '';
  if(kind === 'egg') return escapeHtml((EGG_KINDS[id] || {}).icon || '🥚');
  if(kind === 'materia') return matIconHTML(id, {tap: false});
  const d = getCardDefs()[id]; if(!d) return '';
  return d.art ? `<img src="${escapeAttr(d.art)}" alt="" draggable="false" decoding="async" data-ico="${escapeAttr(d.icon || (kind === 'materia' ? '💠' : '🃏'))}" onerror="this.replaceWith(this.dataset.ico)">` : escapeHtml(d.icon || (kind === 'materia' ? '💠' : '🃏'));
}
function chest1Items(r){
  r = r || {}; const out = [], defs = getCardDefs();
  Object.keys(CHEST1_CUR_RARITY).forEach(k=>{ const n = Math.round(+r[k] || 0); if(n <= 0) return; const meta = CURRENCY_META[k] || {};
    out.push(chest1Item(chest4Face('currency', k), CHEST1_CUR_RARITY[k], n, (k === 'blossoms' ? TX('ui.econ1-blossoms') : _t(meta.label || k)) + ' +' + n)); });
  (r.cards || []).forEach(id=>{ const d = defs[id]; if(d) out.push(chest1Item(chest4Face('card', id), d.rarity, 0, d.name, id)); });
  Object.entries(r.materia || {}).forEach(([id, n])=>{ const d = defs[id]; n = Math.round(+n || 0); if(d && n > 0) out.push(chest1Item(chest4Face('materia', id), d.rarity, n, d.name + ' +' + n)); });
  if(r.egg) out.push(chest1Item(chest4Face('egg', r.egg), 'epic', 0, TX('ui.rw4-got-egg')));
  return out;
}
function chest1Play(items){
  const slots = !!(items && items.slots), moment = !!(items && items.moment); items = (items || []).filter(Boolean); const V = window.FX && window.FX.V;
  if(!items.length || !V || typeof V.chestOpen !== 'function' || fxLevel() === 'none') return Promise.resolve(false);
  const level = reducedMotion() ? 'reduced' : fxAtLeast('high') ? 'high' : fxAtLeast('med') ? 'med' : 'low';
  let unInert = null;
  const play = slots && typeof V.chestSlots === 'function' ? V.chestSlots : V.chestOpen;
  const kinds = {wood: TX('ui.chest3-wood'), iron: TX('ui.chest3-iron'), gilded: TX('ui.chest3-gilded'), bramble: TX('ui.chest3-bramble')};
  const ladder = ROAD_RARITY_STEPS.map(k=>{ const d = rarityDef(k); return {name: _t(d.label), color: d.color}; });
  return play(items, {level, moment, labels: {aria: TX('ui.ar3-chest'), skip: TX('results.tap-to-skip'), collect: TX('results.raid-claim-collect'), kinds, ladder}, onMount: root=>{ unInert = bwInertOthers(root); }})
    .then(r=> !!(r && r.shown), ()=> false).finally(()=>{ if(unInert) unInert(); });
}
function chest1Stop(){ try{ if(window.FX && FX.V && FX.V.chestStop) FX.V.chestStop(); }catch(e){} }
function chest1ForMatch(m){ if(!(m && m.mode === 'conquest')) return false; if(m.dungeonOutcome && m.dungeonOutcome.won) return true;
  const n = chest1NodeOf(m);
  return !!(n && n.chest && !m.dungeonOutcome && !m.adminTest && chest1ItemsOfMatch(m).length >= 2); }
function chest1ItemsOfMatch(m){ const r = m.conquestRewardEarned || {}, n = chest1NodeOf(m);
  const out = chest1Items({gold: r.gold, dust: r.dust, gems: m.conquestGemsEarned, blossoms: m.conquestBlossomsEarned, metal: m.conquestMetalEarned, food: m.conquestFoodEarned, cards: [...new Set(m.rewardCardIds || m.conquestCardsEarned || [])], materia: m.conquestMateriaEarned, egg: m.conquestEggDrop}); out.slots = true;
  out.moment = !!(n && (/boss$/.test(n.kind || '') || n.kind === 'dungeon')); return out; }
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
function replayGuardSnap(c){ c = c || {}; return {shield:c.shield||0, tempHp:c.tempHp||0, shellUntil:c.shellUntil, shellArmor:c.shellArmor||0, thornsBonus:c.thornsBonus||0, smoke:c.smoke||0, exposed:c.exposed||0}; }
function battleLogAtBottom(log){ return log.scrollHeight - log.scrollTop - log.clientHeight < BATTLE_LOG_PIN_PX; }
function handFlightSec(leader){
  const mult = (matchState && matchState.speedMult) || 1, hd = Math.max(0.12, entranceCardTweenDur(mult)*0.62);
  const lowFx = (typeof fxLevel === 'function' && fxLevel() === 'low') ? 0.6 : 1;
  return (leader ? Math.max(.3, hd*1.25) : Math.max(.12, hd*.82)) * lowFx;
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
function playRowsOf(cfg){ const v = cfg && cfg.playRows; return PLAY_ROWS.includes(v) ? v : PLAY_ROWS_DEFAULT; }
function matchPlayRows(m){ if(!m) return 'any'; if(m.raidFull) return 'own'; return PLAY_ROWS.includes(m.playRows) ? m.playRows : 'any'; }
function playRowsNoteText(v){ return v === 'any' ? TX('ui.play-rows-any-note') : TX('ui.play-rows-own-note'); }
function playRowsSelectHTML(id, v){ v = PLAY_ROWS.includes(v) ? v : PLAY_ROWS_DEFAULT;
  return `<select id="${escapeAttr(id)}"><option value="own"${v === 'own' ? ' selected' : ''}>${escapeHtml(TX('ui.play-rows-own'))}</option><option value="any"${v === 'any' ? ' selected' : ''}>${escapeHtml(TX('ui.play-rows-any'))}</option></select>`; }
function hitExplosionVfx(uid, dmgType, attDefId, drawn){
  const el = boardCardEl(uid); if(!el) return;
  const burst = document.createElement('div');
  const elemGlyph = ELEMENTAL_BURST_GLYPH[dmgType];
  let fencer = false; try{ const ad = attDefId && getCardDefs()[attDefId]; fencer = !!(ad && ad.effects && ad.effects.fencing); }catch(e){}
  if(drawn && !fencer) return;
  burst.className = 'fx-burst hit-burst' + (elemGlyph ? ` fx-burst-elemental fx-burst-${dmgType}` : '');
  burst.textContent = elemGlyph || (fencer ? '🤺' : '💥');
  burst.style.left = (25 + Math.random()*50).toFixed(1)+'%';
  burst.style.top = (25 + Math.random()*50).toFixed(1)+'%';
  el.appendChild(burst);
  setTimeout(()=> burst.remove(), 500);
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
function flashHqDamage(el){
  if(!el) return;
  el.classList.add('hq-hit-flash');
  setTimeout(()=> el.classList.remove('hq-hit-flash'), 420);
}
function bloomCopyVfx(srcUid, copyUid){
  if(!fxAtLeast('low') || ui27Away()) return;
  setTimeout(()=>{ const el = boardCardEl(copyUid), src = boardCardEl(srcUid); if(!el) return;
    const r = el.getBoundingClientRect(), d = (getCardDefs()[(currentCardByUidSafe(copyUid) || {}).defId] || getCardDefs()[(src && src.dataset && src.dataset.defId) || ''] || {});
    const kind = d.subtype === 'fungus' ? 'spore' : d.animal === 'algae' ? 'algae' : 'petal', glyphs = kind === 'spore' ? ['🍄', '·', '•', '✨'] : kind === 'algae' ? ['🌿', '🫧', '·', '✨'] : ['🌸', '🌸', '🌼', '✨'];
    el.classList.add('is-blooming'); setTimeout(()=> el.classList.remove('is-blooming'), 1300);
    if(reducedMotion() || !el.animate){ el.animate && el.animate([{opacity: 0}, {opacity: 1}], {duration: 400}); return; }
    el.animate([{clipPath: 'circle(6% at 50% 55%)', filter: 'brightness(1.9) saturate(1.7)', opacity: .6}, {clipPath: 'circle(48% at 50% 55%)', filter: 'brightness(1.35) saturate(1.3)', opacity: 1, offset: .55}, {clipPath: 'circle(80% at 50% 55%)', filter: 'none', opacity: 1}], {duration: 900, easing: 'cubic-bezier(.2,.7,.3,1)'});
    const host = fxHostAt(el, 1600, r); host.classList.add('bloom-host');
    const ring = document.createElement('span'); ring.className = 'bloom-ring'; host.appendChild(ring);
    ring.animate([{transform: 'translate(-50%, -50%) scale(.2)', opacity: .95}, {transform: 'translate(-50%, -50%) scale(1.25)', opacity: 0}], {duration: 900, easing: 'ease-out', fill: 'forwards'});
    const sr = src ? src.getBoundingClientRect() : r, sx = sr.left + sr.width / 2 - r.left, sy = sr.top + sr.height / 2 - r.top;
    for(let i = 0; i < 10; i++){ const p = document.createElement('span'); p.className = 'bloom-petal'; p.textContent = glyphs[i % glyphs.length]; host.appendChild(p);
      const ex = r.width * (.15 + .7 * ((i * 37) % 10) / 10), ey = r.height * (.2 + .6 * ((i * 53) % 10) / 10), lift = 18 + (i % 4) * 8;
      p.animate([{transform: `translate(${sx}px, ${sy}px) scale(.5) rotate(0deg)`, opacity: 0}, {transform: `translate(${(sx + ex) / 2}px, ${(sy + ey) / 2 - lift}px) scale(1) rotate(${i % 2 ? 90 : -90}deg)`, opacity: 1, offset: .45},
        {transform: `translate(${ex}px, ${ey}px) scale(.6) rotate(${i % 2 ? 160 : -160}deg)`, opacity: 0}], {duration: 850 + (i % 3) * 120, delay: i * 25, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards'}); }
  }, 70); }
function fx7Run(el, ms, build){
  if(!el || !el.isConnected || !fxAtLeast('low') || !el.animate) return;
  const r = ui23Rect(el.getBoundingClientRect()); if(!r) return;
  const calm = reducedMotion() || !fxAtLeast('med'), host = fxHostAt(el, ms, r), dir = host.dataset.row === 'enemy' ? 1 : -1;
  const add = (cls, css, frames, o)=>{ o = o || {}; if(calm && !o.still) return;
    const i = document.createElement('i'); i.className = 'fx7 fx7-' + cls; if(css) i.style.cssText = css; host.appendChild(i);
    i.animate(calm ? [{opacity:0}, {opacity:o.peak || .85, offset:.3}, {opacity:0}] : frames, {duration:calm ? 800 : o.ms || 800, delay:calm ? 0 : o.delay || 0, easing:o.ease || 'ease-out', fill:'forwards'}); };
  build(add, r, dir); }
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
function cometRainVfx(){
  cometSeq = 0;
  const bf = document.getElementById('battlefieldEl'); if(!bf || reducedMotion() || !fxAtLeast('low')) return;
  bf.classList.remove('comet-sky'); void bf.offsetWidth; bf.classList.add('comet-sky'); setTimeout(()=> bf.classList.remove('comet-sky'), 2600);
}
function cometStrikeVfx(ev){
  if(!boardCardEl(ev.uid)) return;
  const k = cometSeq++; afterSettle(ev.uid, (el1, r, row0)=> cometFall(ev, k, fxHostAt(el1 || row0, 2600, r), r));
}
function fix3GsapPrime(els){ try{ els.forEach(e=>{ if(e && e.isConnected) gsap.getProperty(e, 'x'); }); }catch(e){} }
function dmgGlyph(dmgType){
  switch(dmgType){
    case 'cold': return '❄';
    case 'heat': return '🔥';
    case 'acid': return '🧪';
    case 'poison': return '☠';
    case 'decay': return '🦠';
    case 'magic': return '🪄';
    case 'water': return '💧';
    case 'shock': return '⚡';
    case 'stone': return '🪨';
    case 'metal': return '⚙️';
    default: return '➶';
  }
}
function bnHost(){
  const bf = document.getElementById('battlefieldEl'); if(!bf) return null;
  let h = bf.querySelector(':scope > .bn-host');
  if(!h){ h = document.createElement('div'); h.className = 'bn-host'; h.id = 'battleNoticeHost'; h.setAttribute('role', 'status'); h.setAttribute('aria-live', 'polite'); bf.appendChild(h); }
  if(BN.cur && BN.cur.el.parentNode !== h) h.appendChild(BN.cur.el);
  return h;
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
function pitchCallout(gains, def){
  if(!document.getElementById('battlefieldEl')) return;
  const names = {lumber:'Lumber', grace:'Grace', stone:'Stone', devilry:'Dark Points'};
  const label = gains.map(g=>{ const key = Object.keys(PITCH_RESOURCE_META).find(k=> PITCH_RESOURCE_META[k].pillId===g.pillId); return `<span class="pc-gain">+${g.amount} ${g.glyph}<small>${names[key]||''}</small></span>`; }).join('');
  battleNotice(`<span class="pc-from">${def ? escapeHtml(def.name) + ' pitched' : 'Pitched'}</span>${label}`, {key:'pitch', kind:'ok', ms:1150});
  try{ SoundKit.pitchChime(); }catch(e){}
  gains.forEach(g=>{ const pill = document.getElementById(g.pillId); if(pill){ pill.classList.remove('pill-gain-pulse'); void pill.offsetWidth; pill.classList.add('pill-gain-pulse'); setTimeout(()=> pill.classList.remove('pill-gain-pulse'), 900); } });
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
function dnCritShift(c, cls){ const x = dnHsl(c); if(!x) return c;
  const o = (cls && DMG_CRIT_BY_CLASS[cls]) || {}, dh = o.hue != null ? o.hue : DMG_CRIT_HUE, dl = o.lighten != null ? o.lighten : DMG_CRIT_LIGHTEN;
  const h = ((x.h + dh) % 360 + 360) % 360, l = Math.min(1, x.l + dl);
  return `hsl(${h.toFixed(1)} ${(x.s * 100).toFixed(1)}% ${(l * 100).toFixed(1)}%)`; }
function flashDmg(uid, dmg, blocked, dmgType, crit, mods, attDefId, slam, drawn){
  const el = boardCardEl(uid);
  if(!el) return;
  recoilEl(el, blocked ? 0.6 : crit ? 1.5 : 0.8 + Math.min(0.6, (dmg||1)/10));
  dnFloat(el, dmg, {type: dmgType, crit, mods, blocked, fit: true, slam});
  hitExplosionVfx(uid, dmgType, attDefId, drawn);
  try{ const c = currentCardByUid(uid), d = c && getCardDefs()[c.defId]; if(d && d.effects && d.effects.flying && !blocked){ featherBurst(el); SoundKit.featherFlutter(); } }catch(e){}
}
function statPillPulse(uid, dir, which){
  const el = boardCardEl(uid); if(!el) return;
  const pill = el.querySelector(which === 'hp' ? '.stats .hp' : '.stats .atk'); if(!pill) return;
  const cls = dir === 'up' ? 'stat-pump' : 'stat-drain';
  pill.classList.remove('stat-pump', 'stat-drain'); void pill.offsetWidth; pill.classList.add(cls);
  setTimeout(()=> pill.classList.remove(cls), 900);
}
function statChangeVfx(uid, dAtk, dHp, quiet){
  const rc = matchState && matchState.replayCards && matchState.replayCards[uid];
  if(rc){ if(dAtk) rc.atk = Math.max(0, (rc.atk||0) + dAtk); if(dHp > 0){ rc.hp += dHp; rc.maxHp += dHp; } else if(dHp < 0){ rc.maxHp = Math.max(1, rc.maxHp + dHp); rc.hp = Math.max(1, Math.min(rc.hp, rc.maxHp)); } }
  try{ updateCardAtkDisplay(uid); }catch(e){} try{ updateCardHpDisplay(uid); }catch(e){}
  const el = boardCardEl(uid); if(!el) return;
  const v3 = quiet ? 0 : vrLook('statUp', el, {atk: dAtk, hp: dHp}), one = !dAtk || !dHp || dAtk === dHp;
  const say = (n, ic)=>{ if(n && el.isConnected) floatText(el, (n > 0 ? '+' : '−') + Math.abs(n) + (v3 && one && n > 0 ? '' : ic), n > 0 ? 'gold stat-up' + (v3 ? ' v3up' : '') : 'debuff stat-down', {noIcon: true}); };
  if(one) say(dAtk || dHp, dAtk === dHp ? '⚔❤' : dAtk ? '⚔' : '❤'); else { say(dAtk, '⚔'); setTimeout(()=> say(dHp, '❤'), 260); }
  if(dAtk) statPillPulse(uid, dAtk > 0 ? 'up' : 'down', 'atk');
  if(dHp) statPillPulse(uid, dHp > 0 ? 'up' : 'down', 'hp');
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
function cleaveSwingStart(ev, isMine){
  const att = boardCardEl(ev.attUid), A = animMs(), step = (matchState && matchState._cl && matchState._cl.step) || Math.round(200 / ((matchState && matchState.speedMult) || 1));
  if(att && window.SkillFX && SkillFX.cleaveSwing && hasGsap() && !reducedMotion() && fxAtLeast('low') && ev._cleaveSlots){
    attackingUids.add(String(ev.attUid)); att.classList.add('is-attacking');
    SkillFX.cleaveSwing(att, ev._cleaveSlots, {windup:A.windup, step});
    setTimeout(()=>{ attackingUids.delete(String(ev.attUid)); att.classList.remove('is-attacking'); }, A.windup + step*2 + 450);
  } else animateAttacker(ev.attUid, isMine, {sweep:true});
  try{ if(att) setTimeout(()=> floatText(att, '🪓 Cleave!', 'quick'), Math.round(A.windup*0.4)); setTimeout(()=>{ try{ SoundKit.sweepTone(); }catch(e){} }, Math.max(0, A.windup - 80)); }catch(e){}
}
function castleShotKind(ev){ return (ev && ev.targetUid != null && castleShotKinds.get(String(ev.targetUid))) || null; }
function raidTideDown(events){ const t = (events || []).find(ev=> ev && ev.type === 'tide'); return !!(t && t.tide === 'ebb'); }
function scorchSweepMs(m){ return Math.max(450, Math.round(SCORCH_SWEEP_MS / Math.max(1, (m && m.speedMult) || 1))); }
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
function boonFireVfx(ev){
  const m = matchState; if(!m || !ev) return;
  envCardsFire([ev], m); fxBatchVfx(ev);
  const el = boardCardEl(ev.uid), b = boonDefOf(ev.boon); if(el && b){ try{ floatText(el, b.icon + ' ' + boonName(ev.boon), 'debuff'); }catch(e){} el.classList.add('boon-touched'); setTimeout(()=> el.classList.remove('boon-touched'), 900); }
}
function bossGimmickDefOf(id){ try{ return (typeof BOSS_GIMMICKS !== 'undefined' && BOSS_GIMMICKS[id]) || null; }catch(e){ return null; } }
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
function hideUpkeepChip(){ document.querySelectorAll('#upkeepChip, .upkeep-chip').forEach(e=> e.remove()); }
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
  if(!vrShakeFree(Math.min(1, t), 250 + 350*Math.min(1, t))) return false; lastBigShakeAt = now;
  const k = lv === 'med' ? 0.6 : 1;
  const amp = (1 + 9*Math.min(1, t))*k, rot = (0.15 + 0.85*Math.min(1, t))*k, dur = 0.25 + 0.35*Math.min(1, t);
  const n = Math.max(5, Math.round(dur / 0.045)), kf = [];
  for(let i = 0; i < n; i++){ const k = 1 - i/n; kf.push({x:(Math.random()*2 - 1)*amp*k, y:(Math.random()*2 - 1)*amp*0.6*k, rotation:(Math.random()*2 - 1)*rot*k, duration:dur/n}); }
  gsap.killTweensOf(bf, 'x,y,rotation');
  gsap.to(bf, {keyframes:kf.concat([{x:0, y:0, rotation:0, duration:.05}]), clearProps:'transform'});
  return true;
}
function boardSweepVfx(kind, fromSide){
  if(!hasGsap() || reducedMotion() || fxLevel() === 'none') return;
  const bf = document.querySelector('.battlefield') || document.getElementById('battlefieldEl'); if(!bf) return;
  const r = bf.getBoundingClientRect(); if(!(r.width > 0)) return;
  const d = document.createElement('div'); d.className = 'bw-sweep bw-sweep-' + kind; d.setAttribute('aria-hidden', 'true');
  Object.assign(d.style, {left:r.left + 'px', top:r.top + 'px', width:r.width + 'px', height:r.height + 'px'});
  document.body.appendChild(d);
  const band = document.createElement('div'); band.className = 'bw-sweep-band'; d.appendChild(band);
  const vertical = kind === 'avalanche', down = fromSide !== 'B';
  if(vertical) gsap.fromTo(band, {yPercent: down ? -120 : 120, opacity:.95}, {yPercent: down ? 120 : -120, duration:.75, ease:'power2.in', onComplete:()=> d.remove()});
  else gsap.fromTo(band, {xPercent: fromSide === 'B' ? 120 : -120, opacity:.95}, {xPercent: fromSide === 'B' ? -120 : 120, duration:.7, ease:'power1.inOut', onComplete:()=> d.remove()});
  setTimeout(()=>{ try{ d.remove(); }catch(e){} }, 1600);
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
function positionBeamVfx(ev){
  if(!ev || ev.type !== 'positionBeam' || !hasGsap() || reducedMotion() || !fxAtLeast('med')) return 0;
  const el = boardCardEl(ev.uid), tile = el && el.querySelector('.card-tile'); if(!tile) return 0;
  const lane = POSITION_BEAM_AIM_MS[ev.lane] ? ev.lane : 'centre';
  const mult = (matchState && matchState.speedMult) || 1, s = 1/Math.max(0.5, mult);
  const r = el.getBoundingClientRect(), cx = r.left + r.width/2, cy = r.top + r.height/2;
  const pts = (ev.targetUids || []).map(u=> boardCardEl(u)).filter(Boolean); if(ev.hq){ const h = hqTileEl(ev.targetSide); if(h) pts.push(h); }
  let dx = 0, dy = 0; pts.forEach(p=>{ const q = p.getBoundingClientRect(); dx += (q.left + q.width/2 - cx)/pts.length; dy += (q.top + q.height/2 - cy)/pts.length; });
  const fw = Math.abs(dy) > 4 ? Math.sign(dy) : (ev.side === 'A' ? -1 : 1);
  const sx = Math.abs(dx) > 4 ? Math.sign(dx) : (Math.sign(-(ev.col || 0)) || 1);
  const nHit = Math.max(1, (ev.targetUids || []).length + (ev.hq ? 1 : 0)), hold = Math.min(7.2, 0.2 + 0.64*nHit)*s;
  const uid = String(ev.uid), out = Math.min(4, Math.abs(ev.col || 0));
  gsap.killTweensOf(tile, 'y,x,rotation,scale,scaleX,scaleY');
  attackingUids.add(uid); el.classList.add('is-attacking');
  const tl = gsap.timeline({onComplete:()=>{ attackingUids.delete(uid); el.classList.remove('is-attacking'); }});
  ev._pbTl = tl;
  if(lane === 'centre'){
    tl.to(tile, {y:-fw*18, scaleY:1.13, scaleX:.95, rotation:-5, duration:.34*s, ease:'power2.out'})
      .to(tile, {y:fw*14, scaleY:.93, scaleX:1.05, rotation:3, duration:.28*s, ease:'power3.in'})
      .to(tile, {y:-fw*3, scaleY:1.03, scaleX:.98, rotation:0, duration:.09*s, ease:'power2.out'})
      .to(tile, {y:fw*8, scaleY:.97, scaleX:1.02, duration:hold, ease:'sine.out'});
  } else if(lane === 'side'){
    const rot = sx*(15 + 3*out);
    tl.to(tile, {rotation:rot*1.15, x:sx*9, y:-9, scaleX:1.06, scaleY:1.06, duration:.34*s, ease:'power2.out'})
      .to(tile, {rotation:rot, x:sx*7, y:-7, duration:.18*s, ease:'sine.inOut'})
      .to(tile, {x:sx*2, y:-11, scaleX:1.1, scaleY:1.1, duration:.08*s, ease:'power2.out'})
      .to(tile, {rotation:rot - sx*4, x:sx*6, y:-8, scaleX:1.06, scaleY:1.06, duration:hold/2, ease:'sine.inOut'})
      .to(tile, {rotation:rot + sx*3, x:sx*8, y:-7, duration:hold/2, ease:'sine.inOut'});
  } else {
    tl.to(tile, {rotation:-sx*9, x:-sx*5, scaleX:.97, scaleY:.97, duration:.2*s, ease:'power2.out'})
      .to(tile, {rotation:sx*62, x:sx*14, y:-8, scaleX:1.08, scaleY:1.08, duration:.56*s, ease:'back.out(1.4)'})
      .to(tile, {x:sx*10, scaleX:1.12, scaleY:1.12, duration:.08*s, ease:'power2.out'})
      .to(tile, {rotation:sx*74, x:sx*20, scaleX:1.08, scaleY:1.08, duration:hold, ease:'sine.inOut'});
  }
  tl.to(tile, {rotation:0, x:0, y:0, scaleX:1, scaleY:1, duration:.45*s, ease:lane === 'edge' ? 'power2.inOut' : 'back.out(1.6)', clearProps:'transform'});
  try{ SoundKit.beamTurn && SoundKit.beamTurn(); }catch(e){}
  ev._pbMs = POSITION_BEAM_AIM_MS[lane];
  return ev._pbMs;
}
function electricChain(ev){
  const pe = matchState && matchState.pendingElectric, a = boardCardEl(ev.attUid), t = boardCardEl(ev.targetUid);
  const mid = ev.arc && pe && String(pe.attUid) === String(ev.attUid) && pe.targetUid != null && String(pe.targetUid) !== String(ev.targetUid) ? boardCardEl(pe.targetUid) : null;
  return [a, mid, t].filter(Boolean);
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
function ui9TrapLaid(ev){
  try{ const m = matchState; if(!m || ev.srcUid == null) return; m.ui9Laid = m.ui9Laid || {}; m.ui9Laid[ev.srcUid] = true;
    const el = boardCardEl(ev.srcUid); if(!el) return;
    el.querySelectorAll('.ab-w2.ab-trap').forEach(x=>{ try{ x.style.transition = 'opacity .3s ease'; x.style.opacity = '0'; setTimeout(()=> x.remove(), 340); }catch(e){} }); }catch(e){}
}
function vis5HzSprung(ev, tries){
  tries = tries || 0;
  const el = boardCardEl(ev.uid);
  if(!el){ if(tries < 14) setTimeout(()=> vis5HzSprung(ev, tries + 1), 150); else vis5HzDisarm(ev, null); return; }
  if((el.classList.contains('is-entering') || document.querySelector('.hand-flight-proxy')) && tries < 40){ setTimeout(()=> vis5HzSprung(ev, tries + 1), 100); return; }
  vis5HzDisarm(ev, el);
  try{ dnFloat(el, ev.dmg, {type: ev.dmgType || (ev.kind === 'trap' ? 'physical' : 'heat'), mods: ev.mods}); }catch(e){}
  try{ SoundKit[ev.kind === 'trap' ? 'bite' : 'burnAway'](); }catch(e){}
  vis5HzJolt(el, ev.kind);
  if(ev.kind === 'trap') cd1TrapSnap(el);
}
function tiles1Hidden(by){ const m = matchState; return by != null && !!m && by !== viewerHandPid(m); }
function eqLiveUnit(m, uid){ if(!m || uid == null) return null; for(const pid of [1,2]){ const pl = m.players && m.players[pid]; if(!pl || !pl.row) continue; const c = [...pl.row.left, ...pl.row.center, ...pl.row.right].find(x=> x && x.uid === uid); if(c) return c; } return null; }
function zoneGroundHTML(k){ const z = ZONE_LOOK[k]; try{ return z && window.FX && FX.V && FX.V.zoneGround && FX.V.zoneGround(k, z.c, z.good) ? `<span class="zn-ground zn-g-${k}" aria-hidden="true"></span>` : ''; }catch(e){ return ''; } }
function zoneFellAt(uid){ const el = boardCardEl(uid), r = el && el.getBoundingClientRect(); return r && r.width ? r : ((matchState && matchState._fellAt) || {})[uid] || null; }
function zoneHp(uid, d){ const m = matchState, c = m && m.replayRows && m.replayCards && m.replayCards[uid]; if(c) c.hp = Math.max(0, d > 0 ? Math.min(Math.max(c.maxHp || 0, c.hp), c.hp + d) : c.hp + d); try{ updateCardHpDisplay(uid); }catch(e){} }
function zoneFxPay(ev){ const u = ev.uid != null ? ev.uid : ev.fromUid; try{ return ZONE_FX.pay(zoneFellAt(u), ev); }catch(e){ return false; } }
function zoneFx(moment, kind, el, ev){ const fn = ZONE_FX[kind + '.' + moment] || ZONE_FX[moment]; if(fn && el) try{ fn(el, ev); }catch(e){} }
function eq2HpParts(c, d){ const base = Math.max(1, c.baseHp != null ? c.baseHp : ((d && d.health) || 1)), hp = Math.max(0, c.hp || 0), max = Math.max(1, c.maxHp || hp);
  const bonus = Math.max(0, max - base), temp = Math.max(0, (c.tempHpR || 0) + (c.tempHp || 0)); return {base, hp, max, bonus, temp, total: max + temp}; }
function eq2PlayParasiteOn(uid, cell, dropPoint){
  const m = matchState; if(!m || uid == null || !cell) return false; const host = Number(cell.getAttribute('data-parauid'));
  const tgt = (m.engine.parasiteTargets(m.players, viewerHandPid(m)) || []).find(c=> c.uid === host);
  if(!tgt){ battleToast(TX('toast.eq2-para-no'), 'warn'); return true; }
  playCardByUid(uid, tgt.slot, dropPoint, {parasiteOn: host}); return true;
}
function en7SyncEl(uid, aloft, mode){ const el = boardCardEl(uid); if(!el) return null;
  eng32DiveToggle(el, !!aloft, mode, uid); try{ eq2Refresh(uid); }catch(e){} return el; }
function en7Tile(el){ return el ? el.querySelector('.card-tile') : null; }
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
function tf20Ring(el, color, delay){
  if(!el || !vfx7Draws()) return 0;
  vfx7Later(el, r=>{ const x = r.left + r.width/2, y = r.bottom - r.height*.12, sp = vfx7Speed();
    fx1206Node('fx1206-ring', x, y, [{transform:'scale(.3, .12)', opacity:0}, {transform:'scale(1, .38)', opacity:.9, offset:.25}, {transform:'scale(2.2, .8)', opacity:0}], 620/sp, (delay || 0)/sp).style.setProperty('--c', color); });
  return 1;
}
function eng36FloatUp(el){ try{ if(!el || reducedMotion() || !fxAtLeast('low') || document.hidden) return; el.classList.remove('eng36-floatup'); void el.offsetWidth; el.classList.add('eng36-floatup'); setTimeout(()=>{ try{ el.classList.remove('eng36-floatup'); }catch(e){} }, 900); }catch(e){} }
function w2CellEl(pid, slot){ const bf = document.getElementById('battlefieldEl'); return bf ? bf.querySelector(`[data-w2cell="${pid}:s${slot}"]`) : null; }
function rebuildLogText(ev, nm){
  const pc = matchState && matchState.mode === 'pc', whose = pc ? (ev.side === 'A' ? "Player 1's" : "Player 2's") : (ev.side === 'A' ? 'your' : "the enemy's");
  const who = ev.defId ? nm(ev.defId) : 'A builder', part = ev.n > ev.amount ? ` (${ev.amount} of ${ev.n}: it is back to full)` : '';
  return {cls:'heal', text:`🔨🏰 ${who} rebuilds ${whose} bramble: +${ev.amount} Health${part}.`};
}
function en2Local(el){ const s = (el && el.closest && el.closest('#battlefieldInner') && typeof battlefieldScale === 'number' && battlefieldScale > 0) ? bfEffScale() : 1; return s; }
function en2Ctr(el){ const r = el.getBoundingClientRect(); return {x:r.left + r.width/2, y:r.top + r.height/2, w:r.width, h:r.height}; }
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
function en3BrambleArmorVfx(ev){
  const am = animMs(); setTimeout(()=>{ const c = hqTileEl(ev.side); if(!c) return; try{ floatText(c, TX('ui.en3-float-bramble-armor'), 'buff'); }catch(e){}
    try{ SoundKit.markArmor ? SoundKit.markArmor() : SoundKit.clang(); }catch(e){}
    if(hasGsap() && !reducedMotion() && fxAtLeast('low')){ const b = en2Ctr(c), s = en2Layer('🛡️', 'en3-bramble-ting'); gsap.set(s, {x:b.x, y:b.y, xPercent:-50, yPercent:-50, scale:.4, opacity:0});
      gsap.timeline({onComplete:()=> s.remove()}).to(s, {scale:1.15, opacity:1, duration:.14, ease:'back.out(2.4)'}).add(()=> en2Ring(b.x, b.y, 70)).to(s, {scale:1, duration:.08}).to(s, {opacity:0, y:'-=10', duration:.32, delay:.22}); } }, am.windup + am.impactPad + 40);
}
function EN3_STACK_DROP_MS(){ return Math.max(160, Math.round(520 / ((matchState && matchState.speedMult) || 1))); }
function en4GreaterPoisonTickVfx(ev){
  const m = matchState, rc = m.replayCards && m.replayCards[ev.uid]; if(rc) rc.hp = Math.max(0, rc.hp - (ev.dmg||0)); m.lastHurtBy = m.lastHurtBy || {}; m.lastHurtBy[ev.uid] = 'poison';
  const el = boardCardEl(ev.uid); try{ SoundKit.bubble(); }catch(e){}
  if(el){ try{ shakeEl(el); tintPulse(el, 'en4-gp-pulse'); dnFloat(el, ev.dmg, {type:'poison', mods: ev.mods, cls:'poison-tick'}); }catch(e){} }
  try{ updateCardHpDisplay(ev.uid); }catch(e){}
  if(ev.decay){ const u = ev.uid; setTimeout(()=>{ const rc2 = m.replayCards && m.replayCards[u]; if(rc2) rc2.gpoison = Math.max(0, (rc2.gpoison||0) - 1); const e2 = boardCardEl(u);
    if(e2) try{ floatText(e2, '💀−1', 'faded'); }catch(e){} try{ updateCardStatusDisplay(u); }catch(e){} }, EN3_STACK_DROP_MS()); }
}
function en5StateName(k){ const s = EN5_STATE_KEYS[k]; return s ? TX('ui.skn-' + s.tx) : k; }
function en5CanopyVfx(ev){
  setTimeout(()=>{ const el = boardCardEl(ev.targetUid); if(!el) return; try{ tintPulse(el, 'en5-canopy-pulse'); }catch(e){}
    if(!hasGsap() || reducedMotion() || !fxAtLeast('low')) return; const c = en2Ctr(el);
    for(let i = 0; i < 5; i++){ const lf = en2Layer(i % 2 ? '🍃' : '🌿', 'en5-canopy-leaf'), ang = -150 + i * 30, r = c.w * .55;
      gsap.set(lf, {x:c.x + Math.cos(ang * Math.PI / 180) * r * .3, y:c.y - c.h * .35, xPercent:-50, yPercent:-50, scale:.5, opacity:0, rotation:ang});
      gsap.timeline({delay:i * .03, onComplete:()=> lf.remove()}).to(lf, {opacity:1, scale:1, duration:.08})
        .to(lf, {x:c.x + Math.cos(ang * Math.PI / 180) * r, y:c.y + Math.sin(ang * Math.PI / 180) * r * .5 + c.h * .2, rotation:ang + 90, duration:.5, ease:'sine.out'}).to(lf, {opacity:0, duration:.2}); } }, en4ImpactMs());
}
function fx1206Cue(name, at){ try{ const S = fx1206Install(SoundKit); if(S && typeof S[name] === 'function'){ if(at && S.at) S.at(at, ()=> S[name]()); else S[name](); } }catch(e){} }
function fx1206Squash(pip, sp){ if(pip && pip.animate) try{ pip.animate([{scale:'1'}, {scale:'1.6 .7', offset:.22}, {scale:'.8 1.35', offset:.48}, {scale:'1.15 .92', offset:.74}, {scale:'1'}], {duration:440/(sp || 1), easing:'cubic-bezier(.5,1.75,.75,1.25)'}); }catch(e){} }
function fx1206Pip(el, kind){ if(!el || !el.querySelector) return null; for(const k of FX1206[kind].sk){ const p = el.querySelector(k[0] === '.' ? k : `[data-sk="${k}"]`); if(p) return p.closest('.abadge') || p; } return null; }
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
function vfx7Feeble(el){
  if(!el || !fxAtLeast('low') || reducedMotion() || document.hidden || !document.body.animate) return 0; const t = el.querySelector && el.querySelector('.card-tile'), r = t && t.getBoundingClientRect(); if(!r || !r.width) return 0;
  const sp = vfx7Speed(); try{ t.animate([{translate:'0 0', scale:'1 1'}, {translate:'0 4px', scale:'1.04 .9', offset:.35}, {translate:'0 1px', scale:'1.02 .96', offset:.7}, {translate:'0 0', scale:'1 1'}], {duration:560/sp, easing:'ease-in-out'}); }catch(e){}
  if(fxAtLeast('med')) fx1206Node('vfx7-feather', r.left + r.width/2, r.top + r.height*.3, [{transform:'translate(0,0) rotate(0deg)', opacity:0}, {transform:'translate(6px, 8px) rotate(30deg)', opacity:.95, offset:.25}, {transform:'translate(-4px, 22px) rotate(-20deg)', opacity:.9, offset:.6}, {transform:'translate(5px, 36px) rotate(25deg)', opacity:0}], 800/sp, 120/sp, '', 'linear');
  return 1;
}
function vrBlow(ev, el, kill){
  if(!el || ev.type !== 'hit') return 0; const blocked = !!ev.armorBlocked || !(ev.dmg > 0), stop = cd1StopMs(blocked ? 1 : ev.dmg, kill), calm = cd1Calm(), up = !!(el.closest && el.closest('#rowEnemy, [data-row="enemy"]'));
  if(!calm) hitStop(stop); if(!blocked && vfx7Draws()) cd1Flash(el, kill, ev.dmgType, ev.dmg);
  if(!blocked && !calm && ev.dmg >= 8 && fxAtLeast('high')) try{ pushNeighborCards(el, {distance: 5, durationMs: 200}); }catch(e){}
  return vrLook('contact', el, {dmg: ev.dmg, type: ev.dmgType, crit: ev.crit && !ev.ambush, kill, blocked, up, stop: calm ? 0 : stop});
}
function cd1Flash(el, kill, type, dmg){
  const t = (el.querySelector && el.querySelector('.card-tile')) || el; if(!t || !t.animate) return 0;
  const f = document.createElement('span'); f.className = 'cd1-flash'; f.setAttribute('aria-hidden', 'true'); if(VR_FLASH[type]) f.style.backgroundColor = VR_FLASH[type]; (t.querySelector(':scope > .ico') || t).appendChild(f);
  const o = kill ? .95 : dmg >= 8 ? .8 : dmg >= 4 ? .65 : .5, a = f.animate([{opacity:o}, {opacity:o, offset:.55}, {opacity:0}], {duration: 60});
  a.onfinish = a.oncancel = ()=> f.remove(); setTimeout(()=> f.remove(), 1000);
  return 1;
}
function vrShakeFree(s, ms){ const now = performance.now(); if(now < cd1KickAt.t && s <= cd1KickAt.s) return false; cd1KickAt.t = now + ms; cd1KickAt.s = s; return true; }
function cd1Kick(el, dmg, kill){
  const bf = document.querySelector('.battlefield'); if(!bf || !bf.animate) return 0;
  const d = Math.max(0, dmg || 0), big = shakeStrengthForHit(d), k = fxAtLeast('high') ? 1 : .6, up = el.closest && el.closest('#rowEnemy, [data-row="enemy"]') ? 1 : -1;
  const a = Math.min(10, 1.5 + .15*Math.min(d, 15) + 7.5*big + (kill ? 1 : 0))*k, sx = (Math.random() < .5 ? -1 : 1)*a*.35, P = (x, y)=> `${x.toFixed(1)}px ${y.toFixed(1)}px`; if(!vrShakeFree(a/10, 180 + 8*Math.min(d, 15) + 250*big)) return 0;
  bf.animate([{translate:'0px 0px'}, {translate:P(sx, up*a), offset:.18}, {translate:P(-sx*.6, -up*a*.55), offset:.42}, {translate:P(sx*.3, up*a*.25), offset:.68}, {translate:'0px 0px'}],
    {duration: 180 + 8*Math.min(d, 15) + 250*big, easing:'ease-out', composite:'add'});
  return 1;
}
function cd1MudSplat(el){
  if(!el || !vfx7Draws()) return 0; const n = fxAtLeast('high') ? 6 : 4;
  vfx7Later(el, r=>{ const x = r.left + r.width/2, y = r.bottom - r.height*.06, sp = vfx7Speed(), z = Math.max(.8, r.width/100), S = v=> `scale(${v}, ${(v*.34).toFixed(2)})`;
    fx1206Node('fx1206-ring', x, y, [{transform:S(.3), opacity:0}, {transform:S(1), opacity:.95, offset:.18}, {transform:S(2.4), opacity:0}], 420/sp, 0).style.setProperty('--c', '#7a5230');
    for(let i = 0; i < n; i++){ const a = Math.PI*(1.1 + .8*i/(n - 1)), d = (24 + 10*(i % 2))*z, dx = Math.cos(a)*d, dy = Math.sin(a)*d*.7;
      fx1206Node('cd1-mud', x, y - 4, [{transform:'translate(0px, 0px) scale(.4)', opacity:0}, {transform:`translate(${(dx*.6).toFixed(1)}px, ${(dy - 10*z).toFixed(1)}px) scale(1)`, opacity:1, offset:.4},
        {transform:`translate(${dx.toFixed(1)}px, ${(dy*.3 + 6).toFixed(1)}px) scale(.7, .45)`, opacity:0}], 480/sp, 20*i/sp, '', 'cubic-bezier(.3,.6,.5,1)'); } });
  return n;
}
function vfxcLook(id, el, el2){
  const L = VFXC_LOOKS[id]; if(!L || !el || !vfx7Draws()) return 0;
  const now = performance.now(), q = vfxcAt.a; while(q.length && now - q[0] > 400) q.shift(); if(q.length >= 6) return 0; q.push(now);
  vfx7Later(el, r=>{ const t = el2 && ((el2.querySelector && el2.querySelector('.card-tile')) || el2), r2 = t && t.getBoundingClientRect(); L(r, r2 && r2.width ? r2 : null, vfx7Speed(), vfxcK); });
  return 1;
}
function vfxcPackmates(uid, side){
  const m = matchState, pl = m && m.players && m.players[side === 'A' ? 1 : 2]; if(!pl || !pl.row) return [];
  return [].concat(pl.row.left || [], pl.row.center || [], pl.row.right || []).filter(c=>{ const e = c && c.uid !== uid && c.hp > 0 && (vfxcDef(c.defId) || {}).effects; return e && (e.pack || e.packLeader); }).map(c=> boardCardEl(c.uid)).filter(Boolean);
}
function vfxcRise(age){ const t = Math.min(1, Math.max(0, age/870)); for(let i = 1; i < VFXC_RISE.length; i++){ const [t0, y0] = VFXC_RISE[i - 1], [t1, y1] = VFXC_RISE[i]; if(t <= t1) return y0 + (y1 - y0)*(t - t0)/(t1 - t0); } return 54; }
function vfxcMapNo(){ try{ const m = matchState, mid = m && m.conquestNode && m.conquestNode.mapId; return mid ? (mapNumberOf(mid) | 0) : 0; }catch(e){ return 0; } }
function vfxdIdle(kind, el){
  const ico = el && el.querySelector && el.querySelector('.ico'); if(!ico || !VFXD_WAIT[kind] || ico.querySelector('.vfxd-host')) return 0;
  const h = document.createElement('i'); h.className = 'vfxd-host'; h.setAttribute('aria-hidden', 'true'); ico.appendChild(h);
  const art = ico.querySelector('img, .ico-emoji-fallback'), R = (a, b)=> a + (b - a)*Math.random(); let end = 0;
  const P = (cls, x, y, kf, ms, d, c)=>{ const e = document.createElement('i'); e.className = 'vfxd-p vfxd-' + cls; e.style.left = x.toFixed(1) + '%'; e.style.top = y.toFixed(1) + '%'; if(c) e.style.setProperty('--c', c); h.appendChild(e);
    end = Math.max(end, ms + d); const done = ()=>{ e.remove(); if(!h.childElementCount) h.remove(); }; try{ const a = e.animate(kf, {duration:ms, delay:d, easing:'ease-out', fill:'both'}); a.onfinish = a.oncancel = done; }catch(err){ done(); } };
  const A = (kf, ms)=>{ end = Math.max(end, ms); if(art) try{ art.animate(kf, {duration:ms, easing:'ease-in-out'}); }catch(err){} };
  if(kind === 'sea') for(let i = 0; i < vfxcK(4); i++){ const w = R(-3, 3).toFixed(1);
    P('bub', R(34, 66), 84, [{transform:'translate(0, 0) scale(.5)', opacity:0}, {transform:`translate(${w}cqw, -18cqh) scale(1)`, opacity:.95, offset:.2}, {transform:`translate(${-w}cqw, -50cqh) scale(1.1)`, opacity:.85, offset:.7}, {transform:`translate(${w/2}cqw, -70cqh) scale(1.25)`, opacity:0}], R(1500, 2100), i*260); }
  else if(kind === 'bird'){
    A([{scale:'1 1', translate:'0 0'}, {scale:'1.04 1.03', translate:'0 -1px', offset:.18}, {scale:'.985 1.01', translate:'0 0', offset:.32}, {scale:'1.035 1.025', translate:'0 -1px', offset:.48}, {scale:'.995 1', translate:'0 0', offset:.7}, {scale:'1 1', translate:'0 0'}], 900);
    for(let i = 0; i < vfxcK(3); i++){ const s = i % 2 ? 1 : -1; P('down', 50 + s*R(16, 24), R(36, 54), [{transform:'translate(0, 0) rotate(0deg)', opacity:0}, {transform:`translate(${s*6}cqw, -4cqh) rotate(${s*40}deg)`, opacity:1, offset:.25}, {transform:`translate(${s*14}cqw, 12cqh) rotate(${-s*20}deg)`, opacity:0}], 1100, 160 + i*140); } }
  else if(kind === 'lizard'){
    A([{translate:'0 0', rotate:'0deg'}, {translate:'0 -1px', rotate:'-.5deg', offset:.1}, {translate:'0 0', rotate:'0deg', offset:.2}, {translate:'0 -1px', rotate:'.5deg', offset:.32}, {translate:'0 0', rotate:'0deg', offset:.44}, {translate:'0 0', rotate:'-1.4deg', offset:.6}, {translate:'0 0', rotate:'1deg', offset:.72}, {translate:'0 0', rotate:'0deg'}], 1100);
    for(let i = 0; i < vfxcK(4); i++) P('grain', R(70, 80), 76, [{transform:'translate(0, 0)', opacity:0}, {transform:`translate(${6 + i*3}cqw, ${-8 - i*2}cqh)`, opacity:1, offset:.35}, {transform:`translate(${12 + i*4}cqw, 4cqh)`, opacity:0}], 460, 640 + i*40, '#e8c98e'); }
  else if(kind === 'swamp'){
    P('lid', 0, 0, [{transform:'scaleY(0)', opacity:0}, {transform:'scaleY(1)', opacity:.8, offset:.3}, {transform:'scaleY(1)', opacity:.8, offset:.45}, {transform:'scaleY(0)', opacity:0}], 1000, 0);
    for(let i = 0; i < vfxcK(2); i++) P('ripple', 50, 76, [{transform:'translate(-50%, -50%) scale(.3)', opacity:0}, {transform:'translate(-50%, -50%) scale(.8)', opacity:.85, offset:.2}, {transform:'translate(-50%, -50%) scale(1.8)', opacity:0}], 1300, 700 + i*380); }
  setTimeout(()=> h.remove(), end*3 + 3000);
  return end;
}
function vfxdScree(el){
  if(!el || !vfx7Draws()) return 0;
  vfx7Later(el, r=>{ const sp = vfx7Speed(), x = r.left + r.width/2, y = r.bottom - 2, z = Math.max(6, r.width*.08);
    for(let i = 0; i < vfxcK(5); i++){ const s = i % 2 ? 1 : -1, dx = s*r.width*(.3 + .1*(i >> 1)); vfxcN('vfxc-chip', x + s*r.width*.1, y, [[0, 0, .5, 0, 0], [dx*.5, -6 - 3*i, 1, 1, s*90], [dx, 14 + 3*i, .8, 0, s*220]], 560/sp, (40 + i*25)/sp, {c:'#8b7f70', w:z, h:z*.8}); }
    vfxcN('vfxd-puff', x, y, [[0, 0, .8, 0], [0, -4, 2.4, .9], [0, -10, 3.4, 0]], 600/sp, 60/sp); });
  return 1;
}
function vfxdStreak(el, impact){
  if(!el || !vfx7Draws()) return 0; const sp = vfx7Speed(), fall = Math.max(160, Math.min(impact || 380/sp, 380/sp)), t0 = Math.max(0, (impact || 0) - fall);
  vfx7Later(el, r=>{ const bf = document.getElementById('battlefieldEl'), top = bf ? bf.getBoundingClientRect().top : r.top - 240, x = r.left + r.width/2, y = r.top + r.height*.45, H = Math.max(40, y - top), L = Math.min(90, H*.5);
    const e = fx1206Node('vfxd-streak', x, y - L/2, [{transform:`translateY(${(-H).toFixed(0)}px)`, opacity:0}, {transform:`translateY(${(-H*.9).toFixed(0)}px)`, opacity:1, offset:.1, easing:'ease-in'}, {transform:'translateY(0)', opacity:1, offset:.9}, {transform:'translateY(0) scaleY(.15)', opacity:0}], fall/.9, t0, '', 'linear');
    e.style.height = L.toFixed(0) + 'px'; });
  return 1;
}
function vfxdOre(ev){
  const m = matchState; if(!m) return 0; const st = m._vfxd || (m._vfxd = {next:new Map(), ore:new Map()}); let n = 0;
  document.querySelectorAll((trSideMine(ev.side) ? '#rowMine' : '#rowEnemy') + ' .board-card[data-uid]').forEach(c=>{ if(!((vfxcDef(c.getAttribute('data-defid')) || {}).effects || {}).heavyMetal) return;
    const u = c.getAttribute('data-uid'), k = Math.min(5, (st.ore.get(u) || 0) + 1); st.ore.set(u, k); n += vfxdGlints(c, k); });
  return n;
}
function vfxfFamily(defId){
  if(vfxfFams.has(defId)) return vfxfFams.get(defId);
  const d = vfxcDef(defId) || {}, sw = (d.effects || {}).swarm, X = typeof BramblewoodTaxonomy !== 'undefined' ? BramblewoodTaxonomy : null, picked = new Set();
  (Array.isArray(sw) ? sw : (sw && sw.v) || []).forEach(t=> X ? X.ancestors(t).forEach(k=> picked.add(k)) : picked.add(String(t).toLowerCase()));
  const of = s=> (VFXF_FAMILIES.find(f=> f[1].some(k=> s.has(k))) || [])[0] || null, f = of(picked) || (X ? of(X.typeSet(d)) : null);
  vfxfFams.set(defId, f); return f;
}
function vfxfP(cls, x, y, kf, ms, delay, c){
  vfxcLive.a = vfxcLive.a.filter(e=> e.isConnected); if(vfxcLive.a.length >= 28) return null;
  const e = fx1206Node(cls, x, y, kf.map(([o, dx, dy, s, op, r])=> ({offset:o, transform:`translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${Math.round(r)}deg) scale(${s.toFixed(2)})`, opacity:op})), ms, delay, '', 'linear');
  if(c) e.style.setProperty('--c', c); vfxcLive.a.push(e); return e;
}
function vfxfSwarm(ev, a, t){ const f = ev && vfxfFamily(ev.attDefId); return f ? vfxfLook(f, a, t, liveSwarmBonus({uid: ev.attUid}), eighthHitAtMs(ev)) : 0; }
function av1CineSeen(){ try{ const a = JSON.parse(localStorage.getItem(AV1_CINE_SEEN_KEY) || '[]'); return new Set(Array.isArray(a) ? a : []); }catch(e){ return new Set(); } }
function recentOpponentsPanelHTML(){
  const list = loadRecentOpponents(), defs = getCardDefs();
  return `<div class="panel recent-opps"><h2>🕑 Decks you've fought recently</h2>
    <p class="panel-sub">Pick one to see how your active deck does against it over 1,000 simulated games — or load it into Deck B and tweak.</p>
    ${list.length ? `<div class="ro-list">${list.map((o,i)=>{ const top = Object.keys(o.deck).sort((a,b)=> o.deck[b]-o.deck[a]).slice(0,4).map(id=> defs[id] ? defs[id].icon : '').join('');
      return `<div class="ro-row"><span class="ro-res ${o.result||''}">${o.result==='win'?'W':o.result==='loss'?'L':'D'}</span>
        <span class="ro-name"><b>${escapeHtml(o.name||'Opponent')}</b><span class="ro-meta">${RECENT_OPP_MODE_LABEL[o.mode]||o.mode} · ${deckTotal(o.deck)} cards · ${top}</span></span>
        <button type="button" class="btn small primary" data-ro-sim="${i}">▶ Simulate vs my deck</button>
        <button type="button" class="btn small" data-ro-load="${i}">Load as Deck B</button></div>`; }).join('')}</div>`
      : `<div class="empty-hint">No fights yet — play a match and the opponent's deck shows up here.</div>`}
  </div>`;
}
function wireRecentOpponents(){
  const list = loadRecentOpponents();
  const load = i=>{ const o = list[i]; if(!o) return false; simDecks.A = Object.assign({}, myDeckCounts); simDecks.B = Object.assign({}, o.deck); simAnyDeckSize = true; return true; };
  document.querySelectorAll('[data-ro-load]').forEach(b=> b.onclick = ()=>{ if(load(+b.dataset.roLoad)){ renderSim(); showToast(TX('toast.loaded-your-deck-as-a-their'), 'ok'); } });
  document.querySelectorAll('[data-ro-sim]').forEach(b=> b.onclick = ()=>{ if(!load(+b.dataset.roSim)) return; renderSim(); const n = document.getElementById('nInput'); if(n) n.value = 1000; runSimulation(); });
}
function effectiveScoreOf(agg, cost){
  const lethalityPct = agg.hitsLanded>0 ? (agg.kills/agg.hitsLanded)*100 : 0;
  const raw = (agg.dmgDone + agg.dmgTaken*0.4) + lethalityPct*1.5 + agg.castleDmgT5*2 + agg.lumberGen*4;
  return raw / Math.max(1, cost);
}
function effectiveScoreColor(score){
  const clamp01 = x=> Math.max(0, Math.min(1, x));
  const lerp = (a,b,t)=> Math.round(a+(b-a)*t);
  const mix = (c1,c2,t)=> `rgb(${lerp(c1[0],c2[0],t)},${lerp(c1[1],c2[1],t)},${lerp(c1[2],c2[2],t)})`;
  const PINK=[219,39,119], GREEN=[22,163,74], RED=[220,38,38], BLACK=[23,23,23];
  if(score<25) return mix(PINK, GREEN, clamp01(score/25));
  if(score<=100) return mix(GREEN, RED, clamp01((score-25)/75));
  return mix(RED, BLACK, clamp01((score-100)/899));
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
function applyMyriad(){
  const ids = getMyriadIds();
  ['A','B'].forEach(side=>{ simDecks[side] = {}; ids.forEach(id=> simDecks[side][id]=1); });
  renderSimPools();
}
async function buildWorkerBlobURL(){
  const src = (await window.__bwEngineText()) + `
self.onmessage = function(e){
  const msg = e.data;
  if(msg.type !== 'run') return;
  const {n, deckA, deckB, seed, cardDefs} = msg;
  const rnd = mulberry32(seed >>> 0);
  const wins = {0:0, 1:0, 2:0};
  let totalRounds = 0;
  const aggregate = {};
  const CHUNK = 1500;
  let i = 0;
  function ensureAgg(key, side, defId){
    if(!aggregate[key]) aggregate[key] = {side, defId, drawn:0, played:0, dealt:0, taken:0, faceDamage:0, kills:0, deaths:0, lumberGenerated:0, graceGenerated:0, poisonApplied:0, spawnedTokens:0, thornsDealt:0, exiled:0, gamesWithPlay:0, gamesWonWithPlay:0};
    return aggregate[key];
  }
  while(i < n){
    const end = Math.min(n, i + CHUNK);
    for(; i < end; i++){
      const r = simulateOneMatch(cardDefs, deckA, deckB, {rnd});
      wins[r.winner]++;
      totalRounds += r.rounds;
      for(const key in r.stats){
        const s = r.stats[key];
        const agg = ensureAgg(key, s.side, s.defId);
        agg.drawn+=s.drawn; agg.played+=s.played; agg.dealt+=s.dealt; agg.taken+=s.taken;
        agg.faceDamage+=s.faceDamage; agg.kills+=s.kills; agg.deaths+=s.deaths;
        agg.lumberGenerated+=s.lumberGenerated; agg.graceGenerated+=s.graceGenerated||0; agg.poisonApplied+=s.poisonApplied;
        agg.spawnedTokens+=s.spawnedTokens; agg.thornsDealt+=s.thornsDealt||0; agg.exiled+=s.exiled||0;
        if(s.played > 0){
          agg.gamesWithPlay += 1;
          const sidePlayerId = s.side==='A' ? 1 : 2;
          if(r.winner === sidePlayerId) agg.gamesWonWithPlay += 1;
        }
      }
    }
    self.postMessage({type:'progress', done:i});
  }
  self.postMessage({type:'done', wins, totalRounds, aggregate});
};`;
  const blob = new Blob([src], {type:'application/javascript'});
  return URL.createObjectURL(blob);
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
function statSpan(text, cls){ return `<span class="${cls}">${text}</span>`; }
function simResultsRowHTML(r){
  return `<tr><td>${r.icon} ${r.name}</td><td>${r.side}</td><td>${r.drawn}</td><td>${r.played}</td><td>${r.dealt}</td><td>${r.taken}</td><td>${r.faceDamage}</td><td>${r.kills}</td><td>${r.deaths}</td><td>${r.lumberGenerated}</td><td>${r.graceGenerated}</td><td>${r.exiled}</td><td>${statSpan((r.winWhenPlayed*100).toFixed(1)+'%', statColorClassForWinPct(r.winWhenPlayed))}</td><td>${statSpan((r.influence*100).toFixed(1)+'%', statColorClassForInfluence(r.influence))}</td></tr>`;
}
function forgeCopyTreatment(c){
  const parts = [];
  if(c && c.shiny) parts.push('✦ ' + TX('ui.nf-copy-shiny'));
  if(c && c.foil){ let st = null; try{ st = REFINE_LADDER[copyRefineRank(c)] || REFINE_LADDER[1]; }catch(e){} parts.push('✨ ' + _t((st && st.label) || 'Foil')); }
  if(c && c.skin) parts.push('🎨 ' + TX('ui.ux-copy-alt-art'));
  { let g = null; try{ g = c && c.uid && typeof socketGemByUid === 'function' ? socketGemByUid(c.uid) : null; }catch(e){} const k = g && socketKind(g); if(k) parts.push(k.icon + ' ' + TX('ui.h1-gem-' + k.id)); }
  return parts.length ? parts.join(' · ') : TX('ui.nf-copy-plain');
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
function forgeAnvilCopyUid(id){
  const a = myCardCopies[id] || []; let c = null;
  try{ c = forgeMode === 'refine' ? a[forgeRefineIdx(id)] : copyByUid(id, forgeUid(id)); }catch(e){ c = null; }
  return c ? c.uid : null;
}
function forgeCountBadgeHTML(id){
  const n = ((typeof myCardCopies !== 'undefined' && myCardCopies[id]) || []).length; if(!n) return '';
  const tip = TX('ui.ux-copy-count-tip', {n, list: forgeCopyBreakdown(id)});
  return `<span class="ux-copy-count${n > 1 ? ' is-many' : ''}" data-ux-count="${escapeAttr(id)}" tabindex="0" role="note" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">×${n}</span>`;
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
function matLootMoment(from, key, count){
  if(fxLevel() === 'none' || !from || !from.getBoundingClientRect) return;
  const r = from.getBoundingClientRect(), field = document.getElementById('battlefieldInner'), f = field && field.getBoundingClientRect(); if(!r.width || !f) return;
  const chip = document.createElement('div'); chip.className = 'mat-loot'; chip.setAttribute('aria-hidden', 'true'); chip.innerHTML = matIconHTML(key, {size: 'lg', tap: false, n: count});
  chip.style.left = Math.min(innerWidth - 62, f.right - 62) + 'px'; chip.style.top = Math.max(8, f.top + 8) + 'px'; document.body.appendChild(chip);
  let fly = null; const runs = [], done = ()=>{ removeEventListener('pointerdown', done, true); runs.forEach(a=> a.cancel()); if(fly) fly.remove(); chip.remove(); };
  addEventListener('pointerdown', done, true);
  try{ if(SoundKit.lootPop) SoundKit.lootPop(5); }catch(e){}
  if(reducedMotion() || !chip.animate){ setTimeout(done, 1400); return; }
  const c = chip.getBoundingClientRect(), x = r.left + r.width/2 - c.width/2, y = r.top + r.height/2 - c.height/2, at = (dx, dy, s)=> `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${s})`;
  fly = document.createElement('div'); fly.className = 'mat-fly'; fly.setAttribute('aria-hidden', 'true'); fly.innerHTML = matIconHTML(key, {size: 'lg', tap: false}); document.body.appendChild(fly);
  runs.push(fly.animate([{transform: at(x, y, .4), opacity: 0}, {transform: at(x, y - 54, 1.6), opacity: 1, offset: .3}, {transform: at(x, y - 60, 1.5), opacity: 1, offset: .62}, {transform: at(c.left, c.top, 1), opacity: 1}], {duration: 1050, easing: 'ease-in-out', fill: 'forwards'}));
  runs.push(chip.animate([{opacity: 0}, {opacity: 0, offset: .5}, {opacity: 1, scale: '1', offset: .72}, {opacity: 1, scale: '1.25', offset: .8}, {opacity: 1, scale: '1', offset: .88}, {opacity: 1}], {duration: 1450, fill: 'both'}));
  runs[0].onfinish = ()=>{ if(fly) fly.remove(); try{ if(SoundKit.coin) SoundKit.coin(); }catch(e){} };
  runs[1].onfinish = done;
}
function fgTagHTML(icon, count, rarity, name, extra, show){ return `<span class="fg-tag${extra || ''}" style="--band:${rarityDef(rarity || 'common').color}" title="${escapeAttr(name)}" aria-label="${escapeAttr(name + ' ' + count)}"><i aria-hidden="true">${icon}</i>${show ? `<span>${escapeHtml(name)}</span>` : ''}<b>${count}</b></span>`; }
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
function scaleTrailFinaleSoon(){
  if(scaleTrailFinaleTimer || typeof document === 'undefined') return;
  const tick = ()=>{ scaleTrailFinaleTimer = null; if(!scaleTrailClaimable()) return;
    if(!scaleTrailScreenFree()){ scaleTrailFinaleTimer = setTimeout(tick, 1000); return; }
    playDialogue('scale_trail_finale', {expand:true, force:true, onDone: ()=>{ const res = claimScaleTrailFinale(); if(res) showScaleTrailReward(res); }}); };
  scaleTrailFinaleTimer = setTimeout(tick, 2500);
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
function scaleTrailTabShown(){ try{ return scalesFound().length > 0 || (typeof adminModeEnabled !== 'undefined' && !!adminModeEnabled); }catch(e){ return false; } }
function scaleTrailJournalHTML(){
  const f = loadDialogueFlags(), defs = getCardDefs(), total = DRAGON_SCALE_NODES.length;
  const found = DRAGON_SCALE_NODES.filter(n=> f[scaleFlagKey(n)]).length, done = found >= total, rewarded = !!f[SCALE_TRAIL_DONE_FLAG];
  const rw = SCALE_TRAIL_FINALE_REWARD || {}, rd = rw.card ? defs[rw.card] : null;
  const mapName = id=>{ const m = (typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []).find(x=> x.id === id); return m ? m.name : ''; };
  const rows = DRAGON_SCALE_NODES.map((n, i)=>{
    if(f[scaleFlagKey(n)]){ let where = mapName(n.map); try{ const fn = findConquestNode(n.map, n.key); if(fn) where = `${skirmishCode(n.map, n.key)} ${fn.node.name} · ${fn.map.name}`; }catch(e){}
      return `<li class="st-entry is-found"><span class="st-ico" aria-hidden="true">🐉</span><div class="st-body"><b class="st-where">${escapeHtml(where)}</b><p class="st-line">${escapeHtml(n.line)}</p></div></li>`; }
    return `<li class="st-entry"><span class="st-ico" aria-hidden="true">❔</span><div class="st-body"><b class="st-where">Scale ${i + 1}: not found yet</b><p class="st-hint">${escapeHtml(n.hint || mapName(n.map))}</p></div></li>`;
  }).join('');
  const chip = !done ? '<span class="er-rw-chip" title="Find all eight to learn what it is">❔ Something old and warm</span>'
    : `<span class="er-rw-chip">${rd ? `${rd.icon || '🎁'} ${escapeHtml(rd.name)}` : '🎁 A reward'}</span>`;
  const when = rewarded ? (()=>{ try{ return new Date(f[SCALE_TRAIL_DONE_FLAG]).toLocaleDateString(undefined, {day:'numeric', month:'short'}); }catch(e){ return ''; } })() : '';
  const foot = rewarded ? `<span class="er-meta">Finished${when ? ' ' + escapeHtml(when) : ''}. The dragons are only sleeping.</span>`
    : done ? '<span class="er-meta">All eight found</span><button type="button" class="er-seal" data-scale-claim="1">🎁 Claim reward</button>'
    : `<span class="er-meta">${TX('ui.rw-scale-meta', {emblem: rankEmblemHTML('S', 'rw-mini rw-inline')})}</span>`;
  return `<p class="qn-sub">${TX('ui.rw-scale-sub', {emblem: rankEmblemHTML('S', 'rw-mini rw-inline')})}</p>
    <div class="qn-cork er-cork"><section class="qn-board er-board st-board">
      <article class="er-writ st-writ ${done && !rewarded ? 'is-ready' : ''} ${rewarded ? 'is-done' : ''}">
        <header class="er-band"><span class="er-kind">🐉 Hidden trail</span><span class="er-status">${rewarded ? 'Complete' : done ? 'Done: claim it' : 'In progress'}</span></header>
        <div class="er-top"><span class="er-portrait" aria-hidden="true"><span>🐉</span></span>
          <div class="er-titles"><h3 class="er-title">The Scale Trail</h3><div class="er-by">Eight scales, one dragon</div></div></div>
        <div class="er-prog" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${found}" aria-label="Dragon Scales found"><span class="er-bar"><span style="width:${Math.round(found/total*100)}%"></span></span><b>${found}<small>/${total}</small></b></div>
        <ol class="st-list">${rows}</ol>
        <div class="er-reward"><span class="er-k">Reward</span><span class="er-rw-chips">${chip}</span></div>
        <footer class="er-foot">${foot}</footer>
      </article>
    </section></div>`;
}
function scaleTrailTabBadge(){ try{ if(scaleTrailClaimable()) return '<span class="qn-tab-n is-ready" title="Ready to claim">!</span>'; const n = scalesFound().length; return n ? `<span class="qn-tab-n">${n}/${DRAGON_SCALE_NODES.length}</span>` : ''; }catch(e){ return ''; } }
function ownedCount(id){ return (myCardCopies[id]||[]).length; }
function spendableCopyIdx(id){ const a = myCardCopies[id]||[], b = copyBaseLevelOf(id), mat = (copyBaseDef(id) || {}).cardType === 'materia';
  return a.map((c, i)=> ({i, L: copyLevel(id, c), w: (c && c.shiny ? 4 : 0) + (c && c.foil ? 2 : 0)})).filter(x=> mat || x.L <= b).sort((x, y)=> x.w - y.w || x.L - y.L).map(x=> x.i); }
function craftNeedsHeld(id){
  if(adminModeEnabled || !id) return false;
  const d = getCardDefs()[id]; if(!d || d.cardType === 'materia') return false;
  if(cardSourceOf(d).kind === 'smith' || (d.source && d.source.kind === 'smith')) return false;
  return !myUnlockedCardIds.has(id);
}
function canCraftCard(id){ return !craftNeedsHeld(id); }
function visibleSmithIdx(){ return SMITH_RECIPES.map((r, i)=> smithRecipeVisible(r) ? i : -1).filter(i=> i >= 0); }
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
function skirmishDropRoll(node, mapId, rng){ const no = mapNumberOf(mapId), rr = skirmishDropRarityRoll(no, rng), id = skirmishDropPick(node, rr.rar, rng, no != null && typeof packTierOfMapNumber === 'function' ? packTierOfMapNumber(no) : null); return {id, base: rr.base, rar: rr.rar}; }
function rollSkirmishCardDrop(node, mapId, opts, chance){
  if(Math.random() >= (chance != null ? chance : SKIRMISH_DROP_CHANCE)) return null;
  const r = skirmishDropRoll(node, mapId); if(!r.id || !dropRankOk(node, mapId, r.id, opts)) return null;
  unlockCardForPlayer(r.id, 'cardDrop'); return r.id;
}
function ticketedDungeonDropChance(kind){ return Math.min(DROP_CHANCE_CAP, Math.round(DROP_CHANCE_PER_ENERGY * fightDropEnergy(kind) * 10000) / 10000); }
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
function raidCardRevealed(id, d){ return !!d && (adminModeEnabled || (!isCardHiddenForPlayer(d) && codexRevealedForPlayer(id, d))); }
function forgeRaidAnyReady(){ try{ return allRaidDefs().some(r=> raidCardIds(r).some(id=> raidRecipeReady(r, id))); }catch(e){ return false; } }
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
function btnCostHTML(cost, extra){
  cost = cost || {}; const defs = getCardDefs(), parts = [];
  const part = (glyph, need, have, label)=>{ if(!need) return; const short = have < need; parts.push(`<span class="bc ${short ? 'is-short' : ''}" title="${escapeAttr(label)}: need ${need}, you have ${have}">${glyph} ${need}</span>`); };
  part(CURRENCY_META.blossoms.glyph, cost.blossoms, myCurrencies.blossoms||0, TX('ui.econ1-blossoms'));
  part(mapleLeafIconHTML(), cost.gold, myCurrencies.gold||0, 'Maple Leaves');
  part('✨', cost.dust, myCurrencies.dust||0, 'Magic Dust');
  part('🦴', cost.kibble, myCurrencies.kibble||0, 'Kibble');
  part('🍂', cost.gems, myCurrencies.gems||0, 'Gold Leaves');
  part(CURRENCY_META.metal.glyph, cost.metal, myCurrencies.metal||0, TX('ui.econ3-metal'));
  Object.entries(cost.mats||{}).forEach(([id, n])=>{ if(defs[id]) part(matIconHTML(id, {size: 'sm', tap: false}) || defs[id].icon, n, ownedCount(id), defs[id].name); });
  (extra||[]).forEach(x=> part(x.icon, x.need, x.have, x.label));
  return parts.length ? `<span class="btn-cost"><span class="bc-sep" aria-hidden="true">·</span>${parts.join('')}</span>` : '';
}
function refineAnvilHTML(id, sel){
  const i = forgeRefineIdx(id), copy = (myCardCopies[id]||[])[i], r = copyRefineRank(copy), next = REFINE_LADDER[r+1];
  const nowCls = copyFinishClass(sel, copy) + (copy && copy.shiny ? ' is-shiny' : '');
  const ladder = REFINE_LADDER.map((st, k)=> `<span class="rf-step ${k<=r?'on':''} ${k===r+1?'next':''}" title="${escapeAttr(st.label)}">${escapeHtml(st.label)}</span>`).join('<i aria-hidden="true">›</i>');
  return `
    <div class="anvil-stage refine-stage" id="anvilStage">
      <div class="forge-glow" aria-hidden="true"></div>
      ${''  }
      <div class="forge-preview-wrap">${cardTileHTML(sel, {size:'full', extraClass:'forge-preview ' + nowCls})}</div>
      ${next ? `<span class="rf-arrow" aria-hidden="true">→</span><div class="forge-preview-wrap rf-next">${cardTileHTML(sel, {size:'full', extraClass:'forge-preview ' + copyFinishClass(sel, {foil:true, finish:next.key}) + (copy && copy.shiny ? ' is-shiny' : '')})}</div>` : ''}
    </div>
    <h3 class="forge-name">${escapeHtml(sel.name)}${copy && copy.shiny ? ' <span class="forge-prestige-tag">✦ Shiny</span>' : ''}</h3>
    ${forgeCopyPickerHTML(id)}
    <div class="rf-ladder" aria-label="Finish ladder">${ladder}</div>
    <p class="forge-note">${(myCardCopies[id]||[]).length > 1 ? escapeHtml(TX('ui.fg-finish-this-copy', {n:(myCardCopies[id]||[]).length})) : escapeHtml(TX('ui.fg-finish-only-copy'))} ${copy && copy.shiny ? 'It stays Shiny.' : ''}</p>
    ${next ? `
      ${refineStepOpen(next) ? '' : `<p class="forge-note">${escapeHtml(TX('ui.finish11-locked', {finish: _t(next.label), n: next.map}))}</p>`}
      <button type="button" class="btn primary forge-act" id="forgeRefineBtn" ${canAffordCost(next.cost) && refineStepOpen(next) ? '' : 'aria-disabled="true"'}>✨ <span class="fg-refine-verb">${escapeHtml(TX('ui.fg-refine-name'))}</span> → <span>${escapeHtml(_t(next.label))}</span>${btnCostHTML(next.cost)}</button>
    ` : `<p class="forge-note forge-done">The finest finish there is. 🏆</p>`}`;
}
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
      <span class="h1-socket-big ${cur ? 'is-mat mk-' + cur : ''}" aria-hidden="true">${k ? matIconHTML(cur, {size: 'lg', tap: false}) : ''}</span>
      <div class="h1-socket-txt">${cur ? `<b>${escapeHtml(TX('ui.h1-socket-filled', {gem: socketGemName(cur)}))}</b><small>${escapeHtml(socketGemFx(cur))}</small>` : `<b>${escapeHtml(TX('ui.h1-socket-empty'))}</b><small>${escapeHtml(TX('ui.h1-socket-pick'))}</small>`}</div>
    </div>
    ${cur ? `<button type="button" class="btn forge-act h1-remove" id="forgeSocketRemoveBtn" ${socketRemoveProblem(id, uid) ? 'aria-disabled="true"' : ''} title="${escapeAttr(TX(SOCKET_REMOVE_RETURNS ? 'ui.h1-remove-tip' : 'ui.h1-remove-tip-lost'))}">⛏️ ${escapeHtml(TX('ui.h1-remove'))}${btnCostHTML(remove)}</button>
      <p class="forge-note">${escapeHtml(cap > 1 ? TX('ui.c3-socket-n-note', {n: gemsIn.length, cap}) : TX('ui.h1-socket-full-note'))}</p>` : ''}
    <div class="ench-grid ${full ? 'is-locked' : ''}">${socketGemChoices().map(m=> `<button type="button" class="ench-opt ${gemsIn.includes(m.id)?'is-on':''}" data-enchant="${m.id}" ${socketApplyProblem(id, uid, m.id) ? 'aria-disabled="true"' : ''}><span class="eo-ico">${matIconHTML(m.id, {tap: false})}</span><b>${escapeHtml(socketGemName(m.id))}</b><small>${escapeHtml(socketGemFx(m.id))}</small><span class="eo-have">${escapeHtml(_t('you have {n}', {n:st[m.id]||0}))}</span></button>`).join('')}</div>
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
  let gainAt = 0; if(noGain) for(let l = L + 2; l <= 10; l++){ const s = forgeStatsAt(id, l); if(s.attack !== now.attack || s.health !== now.health){ gainAt = l; break; } }
  return `
    <div class="anvil-stage" id="anvilStage">
      <div class="forge-glow" aria-hidden="true"></div>
      <div class="forge-preview-wrap">${cardTileHTML(sel, {size:'full', extraClass:'forge-preview'})}</div>
      <div class="anvil-art" aria-hidden="true"></div>
      <span class="forge-hammer" aria-hidden="true">🔨</span>
    </div>
    <h3 class="forge-name">${escapeHtml(sel.name)}${sel.prestigeLabel?` <span class="forge-prestige-tag">${sel.prestigeIcon} ${escapeHtml(sel.prestigeLabel)}</span>`:''}${!maxed && L > 0 ? ` <small class="fg3-step">Lv ${L} → ${L+1}</small>` : ''}</h3>
    <div class="forge-stats">${delta(now.attack, next.attack, 'atk', '⚔')}${delta(now.health, next.health, 'hp', '❤')}</div>
    ${noGain ? `<p class="forge-note fg3-same">${escapeHtml(gainAt ? TX('ui.fg3-next-gain', {n: gainAt}) : TX('ui.fg3-same'))}</p>` : ''}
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
    `}
    ${forgeCopyPickerHTML(id)}
    <div class="forge-level-row"><span class="forge-level-label">Lv ${L}${L>=LIMIT_BREAK_LEVEL?' · Limit broken':maxed?' · Max':''}</span><span class="forge-pips" role="img" aria-label="Level ${L} of 10">${pips}</span></div>
    ${forgeCurveStripHTML(id, L)}
    ${forgeDupMeltHTML(id, L)}${forgePromotionHTML(id, sel, L)}`;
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
function fuseAnvilHTML(id, sel){
  const d = getCardDefs()[id], one = fusePreview(id, 1), all = fusePreview(id, null);
  if(!d || !one) return `<div class="forge-anvil-empty"><p>${escapeHtml(TX('ui.fg-fuse-pick'))}</p></div>`;
  const a = myCardCopies[id] || [], best = a[bestCopyIdx(id)] || {}, spareIdx = copySpareIdx(id);
  const showDef = forgeCopyDef(id, sel) || sel, cls = [copyFinishClass(d, best), best.shiny ? 'is-shiny' : ''].filter(Boolean).join(' ');
  const pile = spareIdx.slice(0, 5).map((i, k)=> `<span class="fg-fuse-chip" style="--k:${k}">${cardTileHTML(showDef, {inPlay:true})}</span>`).join('');
  const row = (label, p, btn)=> `<div class="fg-fuse-row"><b class="fg-fr-k">${escapeHtml(label)}</b><span class="fg-fr-cr">${escapeHtml(TX('ui.fg-fuse-credit', {from: fuseCreditText(p.creditNow), to: fuseCreditText(p.creditAfter)}))}</span><span class="fg-fr-reach">${escapeHtml(fuseReachText(p))}</span>${btn}</div>`;
  return `
    <div class="anvil-stage fg-fuse-stage" id="anvilStage">
      <div class="forge-glow" aria-hidden="true"></div>
      <div class="fg-fuse-pile" aria-hidden="true">${pile}${one.spares > 5 ? `<b class="fg-fuse-more">+${one.spares - 5}</b>` : ''}</div>
      ${one.spares ? '<span class="fg-fuse-arrow" aria-hidden="true">➜</span>' : ''}
      <div class="forge-preview-wrap">${cardTileHTML(showDef, {size:'full', extraClass:'forge-preview ' + cls})}</div>
    </div>
    <h3 class="forge-name">${escapeHtml(sel.name)}</h3>
    ${forgeCopyPickerHTML(id)}
    <div class="fg-fuse-counts"><span class="fg-chip">🧩 ${escapeHtml(TX('ui.fg-fuse-spares', {n: one.spares}))}</span><span class="fg-chip ${all.extras ? 'is-extra' : ''}">${escapeHtml(TX('ui.fg-fuse-extras', {n: all.extras, cap: all.cap}))}</span></div>
    <div class="fg-fuse-result" aria-live="polite">
      <div class="fg-fuse-head">${escapeHtml(TX('ui.fg-fuse-result'))}<small>${escapeHtml(TX('ui.fg-fuse-keeps', {level: one.level, look: forgeCopyTreatment(best)}))}</small></div>
      ${one.spares ? row(TX('ui.fg-fuse-one'), one, `<button type="button" class="btn primary small forge-act" id="fgFuseOneBtn">🧩 ${escapeHtml(TX('ui.fg-fuse-one'))} <small>+✨${one.per.dust}</small></button>`) : ''}
      ${all.extras ? row(TX('ui.fg-fuse-all-card', {n: all.extras}), all, `<button type="button" class="btn small forge-act" id="fgFuseAllBtn">🧩 ${escapeHtml(TX('ui.fg-fuse-all-card', {n: all.extras}))} <small>+✨${all.per.dust * all.extras}</small></button>`) : ''}
    </div>
    ${!one.spares ? `<p class="forge-note">${escapeHtml(isFactionPoolDef(d) ? TX('ui.fx2-limited')   : TX('ui.fg-fuse-no-spare'))}</p>` : !all.extras ? `<p class="forge-note">${escapeHtml(TX('ui.fg-fuse-all-none', {cap: all.cap}))}</p>` : ''}
    ${(one.creditNow.dust || one.creditNow.gold) ? `<p class="forge-note">🧩 ${escapeHtml(TX('ui.fg-card-credit', {dust: one.creditNow.dust, gold: one.creditNow.gold}))}</p>` : ''}`;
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
function wireForgeRaid(root){
  root.querySelectorAll('[data-rc-raidpick]').forEach(b=> b.addEventListener('click', ()=>{ if(forgeBusy) return; forgeRaidPick = {raid: b.dataset.rcRaidpick, id: null}; renderForge(); }));
  root.querySelectorAll('[data-rc-pick]').forEach(b=> b.addEventListener('click', ()=>{ if(forgeBusy) return; const S = forgeRaidState(); forgeRaidPick = {raid: S && S.raid.id, id: b.dataset.rcPick}; try{ SoundKit.gadget && SoundKit.gadget(); }catch(e){} renderForge(); }));
  wireRaidViewer(root.querySelector('#raidViewer'));
  root.querySelectorAll('[data-rc-craft]').forEach(b=> b.addEventListener('click', async ()=>{
    if(forgeBusy) return;
    const raid = allRaidDefs().find(r=> r.id === b.dataset.rcRaid), id = b.dataset.rcCraft, d = getCardDefs()[id];
    const v = craftRaidCard(b.dataset.rcRaid, id);
    if(!v){ denyShake(b);
      if(raid && d){ const short = RaidM.raidRecipeShort(myCurrencies, raid.id, raidRecipeOf(raid, id)).map(x=> `${x.kind === 'shards' ? raidShardIcon(raid) : x.kind === 'dust' ? '✨' : '🍁'} ${x.need - x.have}`).join(' ');
        if(short) showToast(TX('toast.rc-cant-afford', {name: d.name, short}), 'error'); }
      return; }
    forgeBusy = true; b.disabled = true;
    const viewer = document.getElementById('raidViewer'); let centred = false;
    try{ centred = await forgeCentreStage(()=> raidCraftAnimation(viewer, raid), {el: viewer, burst: {kind: 'levelUp', text: TX('ui.fg-raid-burst')}, hold: 650}); }catch(e){}
    forgeBusy = false; renderForge(); if(!centred) try{ SoundKit.clang && SoundKit.clang(); }catch(e){}
    showToast(TX('toast.rc-crafted', {name: d.name, level: v.level}), 'ok');
  }));
}
function forgeSmithAnimation(beforeHTML, afterHTML, heavy){
  return new Promise(resolve=>{
    const stage = document.getElementById('anvilStage');
    const mountEl = stage && stage.querySelector('.forge-preview-wrap');
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(!stage || !mountEl || reduce || !hasGsap()){ resolve(); return; }
    const card = mountEl.querySelector('.card-tile'), hammer = stage.querySelector('.forge-hammer');
    stage.classList.add('is-hot');
    setTimeout(()=>{ stage.classList.remove('is-hot', 'is-quench'); resolve(); }, 5000);
    const sparks = ()=>{
      for(let k=0;k<10;k++){
        const sp = document.createElement('span'); sp.className = 'forge-spark'; stage.appendChild(sp);
        const ang = -Math.PI*(0.1 + Math.random()*0.8), d = 40 + Math.random()*70;
        gsap.fromTo(sp, {x:0, y:0, opacity:1, scale:1}, {x:Math.cos(ang)*d*(Math.random()<.5?-1:1), y:Math.sin(ang)*d, opacity:0, scale:.3, duration:.45+Math.random()*.3, ease:'power2.out', onComplete:()=> sp.remove()});
      }
    };
    const tl = gsap.timeline();
    tl.set(hammer, {opacity:1, rotation:-55, y:-30, x:40});
    const strikes = heavy ? 4 : 3;
    for(let k=0;k<strikes;k++){
      tl.to(hammer, {rotation:-55, y:-34, duration:.16, ease:'power2.out'})
        .to(hammer, {rotation:10, y:6, duration:.09, ease:'power3.in', onComplete:()=>{ try{ SoundKit.clang(); }catch(e){} sparks(); }})
        .to(card, {scaleY:.93, scaleX:1.04, duration:.05, yoyo:true, repeat:1, ease:'power1.out'}, '<');
    }
    tl.to(hammer, {opacity:0, y:-50, duration:.2})
      .add(()=>{
        stage.classList.remove('is-hot'); stage.classList.add('is-quench');
        for(let k=0;k<6;k++){ const st = document.createElement('span'); st.className = 'forge-steam'; stage.appendChild(st);
          gsap.fromTo(st, {x:(Math.random()-0.5)*80, y:0, opacity:.7, scale:.5}, {y:-90-Math.random()*40, opacity:0, scale:1.6, duration:1+Math.random()*.4, ease:'power1.out', onComplete:()=> st.remove()}); }
        try{ SoundKit.coin && SoundKit.coin(); }catch(e){}
      })
      .add(()=>{
        const flip = flipRevealCard(mountEl, {frontHTML: beforeHTML, backHTML: afterHTML, onFlipped: ()=>{ const c = mountEl.querySelector('.forge-preview'); if(c) starFallVfx.celebrate(c, heavy ? 3+Math.floor(Math.random()*5) : 1+Math.floor(Math.random()*4)); }});
        if(flip) flip.reveal();
        setTimeout(()=>{ stage.classList.remove('is-quench'); resolve(); }, 760);
      }, '+=0.15');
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
function cobbleSay(key){ try{ playDialogue('forge_cobble_' + key, {force:true}); }catch(e){} }
function cobbleWhyNot(L, id, uid){
  if(levelGateNeed((L||0) + 1)) return cobbleSay('gate');
  if(forgeTierFor(id, (L||0) + 1)) return cobbleSay('tier');
  const c = levelUpCost(L, id, uid);
  if((myCurrencies.dust||0) < c.dust) return cobbleSay('dust');
  if((myCurrencies.gold||0) < c.gold) return cobbleSay('gold');
  if(Object.entries(c.mats||{}).some(([m, n])=> ownedCount(m) < n)) return cobbleSay('mats');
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
function homeRibbonHTML(nf){
  const art = nf.map.id && (MAP_ART_ALIAS[nf.map.id] || nf.map.id), bg = MAP_ART_IDS.has(art) ? `style="background-image:url('${escapeAttr(artUrl('maps/' + art))}')"` : '';
  return `<section class="hv2-ribbon" ${bg} aria-label="${escapeAttr(nf.map.name || '')}"><ol class="hv2-stops">${nf.stops.map((n, i)=> `<li class="hv2-stop${i === 0 ? ' is-next' : ''}${n.hidden ? ' is-hidden' : ''}"${i === 0 ? ' aria-current="step"' : ''}><span class="hv2-dot" aria-hidden="true">${n.hidden ? '?' : escapeHtml(n.icon || '⚔️')}</span>${n.hidden ? '' : `<b>${escapeHtml(n.name || '')}</b>`}</li>`).join('')}</ol></section>`;
}
function homeTrayHTML(places){
  const sp = {arena: 'arena', raid: 'raid', dungeon: 'dungeon', camp: 'nest', shop: 'market', forge: 'forge'};
  return `<nav class="hv2-tray" aria-label="${escapeAttr(TX('ui.uiux1c-places'))}">${places.map(p=> `<button type="button" class="hv2-place" ${p.id ? `id="${p.id}"` : `data-hometab="${p.tab}"`} aria-label="${escapeAttr(p.label)}" title="${escapeAttr(p.label)}">${areaSpriteHTML(sp[p.art], p.ico)}</button>`).join('')}<button type="button" class="hv2-place hv2-more" id="homeMoreBtn" aria-label="${escapeAttr(TX('ui.uiux1a-more'))}" title="${escapeAttr(TX('ui.uiux1a-more'))}"><span aria-hidden="true">⋯</span></button></nav>`;
}
function homeV2HTML(o){
  const nf = homeNextFight(), places = [], add = (tab, art, ico, label)=>{ if(tabOpen(tab)) places.push({tab, art, ico, label}); };
  if(o.arenaHome) places.push({id: 'homeArenaBtn', art: 'arena', ico: '🏟️', label: _t('Arena')});
  if(o.raidHome || o.dgHome) places.push({id: 'homeRaidBtn', art: o.raidHome ? 'raid' : 'dungeon', ico: '🐲', label: o.drLabel});
  if(nav3Layout() === 'C' && tabOpen('forge')) places.push({id: 'homeForgeBtn', art: 'forge', ico: '🔨', label: _t('Forge')});
  add('deck', 'camp', '⛺', _t('Camp')); add('shop', 'shop', '🛒', _t(merchantsUnlocked().length >= 2 ? 'Shops' : 'Shop')); add('codex', 'codex', '📖', _t('Codex'));
  const cont = `<section class="hv2-sheet"><button type="button" class="btn primary hv2-fight home-play home-tile" id="homeRejoinBtn"><span>${escapeHtml(_t('Continue'))} ▶️</span><small>${escapeHtml(o.rejoin || '')}</small></button></section>`;
  const play = o.rejoin ? cont : nf ? fightSheetHTML(nf.map, nf.node)
    : `<section class="hv2-sheet"><button type="button" class="btn primary hv2-fight home-play home-tile" data-hometab="play"><span>${escapeHtml(_t('Play'))} ⚔️</span></button></section>`;
  return `<div class="hv2">${nf ? homeRibbonHTML(nf) : ''}${play}${homeChipsHTML()}${homeTrayHTML(places)}</div>`;
}
function expMenuLine(){ if(typeof bwLateIn === 'function' && !bwLateIn(['mods'])){ bwWhenLate(()=>{ if(currentTab === 'home' && document.getElementById('homeAscendBtn')) renderHome(); }, ['mods']); return ''; }
  try{ const R = BramblewoodRogue, run = expeditionLoad().run;
  if(run && !run.over && expIsV4(run)) return expRunNote(run);
  const tw = expTwistInfo(R.dayOf(dungeonDayIndex()).twist); return tw.icon + ' ' + tw.name + ' · ' + expChangesIn(); }catch(e){ return ''; } }
function villageDoor(spot){ const k = villageOn() && Object.keys(VL).find(x=> VL[x].spot === spot.key); if(!k || !villageState().won.includes(k)) return false; villageDoorK = k; exitConquestImmersive(); switchTab('home'); return true; }
function villageYouRows(){ const r = homeReadyCount(), t = k=> COMMUNITY_TABS.find(x=> x[0] === k);
  return [['🏅', _t('Achievements'), ()=> homeGo('achievements'), r.a], ...['friends', 'ranking', 'guild'].filter(k=> tabOpen(k)).map(k=> [t(k)[1], _t(t(k)[2]), ()=> switchTab(k)]),
    ...(expeditionOpen() && !tabOpen('deck') ? [['🌲', TX('ui.ex-title'), VL.gate.go]] : []), ...(res4TrailOpen() && !tabOpen('quests') ? [['🚐', TX('ui.res4-trail-name'), ()=> switchTab('trail'), res4TrailClaimable()]] : []),
    ...(adminModeEnabled ? [['🎬', 'Effects reel', adminReelOpen]] : [])]; }
function itemCount(id){ return (loadItems().counts[id]||0); }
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
function raidTicketAffordable(){ return (myCurrencies.gold||0) >= RAID_TICKET_ITEM_COST.gold && (myCurrencies.gems||0) >= RAID_TICKET_ITEM_COST.gems; }
function raidTicketItemName(){ return TX('ui.raid-ticket-item-name'); }
function raidTicketItemIcon(){ return '<span class="rk-tk-ico">🎫<i aria-hidden="true">🐙</i></span>'; }
function raidBonusTicketName(){ return TX('ui.tu2-bonus-ticket-name'); }
function raidBonusTicketIcon(){ return '<span class="rk-tk-ico is-bonus">🎫<i aria-hidden="true">🐙</i></span>'; }
function raidBonusTickets(){ try{ return Math.max(0, Math.floor(Number(localStorage.getItem(RAID_BONUS_TICKET_KEY)) || 0)); }catch(e){ return 0; } }
function raidTicketsHeld(){ return raidTicketItems() + raidBonusTickets(); }
function useRaidTicketItem(){
  if(raidTicketsHeld() < 1) return false;
  settleRaidPoints(); if(raidBonusTickets() > 0) addRaidBonusTickets(-1); else addRaidTicketItems(-1);
  myCurrencies.raidPoints = (Number(myCurrencies.raidPoints) || 0) + 1;
  if(myCurrencies.raidPoints >= RAID_POINTS_MAX) myCurrencies.raidPointsUpdatedAt = new Date().toISOString();
  saveCurrencies();
  return true;
}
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
function shopRaidTicketSoldDay(){ try{ return Number(localStorage.getItem(RAID_TICKET_SHOP_KEY)); }catch(e){ return NaN; } }
function shopRaidTicketStock(){ const day = itemDay(); if(!shopRaidTicketInStockDay(day)) return 0; return shopRaidTicketSoldDay() === day ? 0 : 1; }
function shopRaidTicketSoldOut(){ const day = itemDay(); return shopRaidTicketInStockDay(day) && shopRaidTicketSoldDay() === day; }
function shopRaidTicketDetailHTML(){
  return `<b class="sd-name">${raidTicketItemIcon()} ${escapeHtml(raidTicketItemName())}</b><span class="sd-line">${escapeHtml(TX('ui.raid-ticket-shop-line', {cap: RAID_POINTS_MAX}))}</span><span class="sd-line">${escapeHtml(TX('ui.rename-ticket-you-carry', {n: raidTicketItems(), cap: RAID_TICKET_ITEM_CAP}))}</span><span class="sd-line">${escapeHtml(TX('ui.rw3-rt-stock', {n: shopRaidTicketStock()}))}</span><span class="sd-price">${shelfPriceHTML(RAID_TICKET_ITEM_COST)  }</span>${shopRaidTicketStock() < 1 ? `<span class="sd-why">${escapeHtml(TX(shopRaidTicketSoldOut() ? 'ui.rw3-rt-sold-out-why' : 'ui.rw3-rt-not-today-why'))}</span>` : shopRaidTicketFull() ? `<span class="sd-why">${escapeHtml(TX('ui.rename-ticket-full', {cap: RAID_TICKET_ITEM_CAP}))}</span>` : ''}`;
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
function kitUsesMax(m){ return KIT_USES_PER_FIGHT + (kitGrantsItemNode(m) ? 1 : 0); }
function kitSpent(m){ return kitUsesUsed(m) >= kitUsesMax(m); }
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
function useItem(id){
  const m = matchState; if(!itemsUsableIn(m)) return false;
  const why = itemBlockReason(id, m);
  if(why){ if(why !== 'none' && why !== 'used'){ battleToast(why, 'warn'); try{ SoundKit.deny(); }catch(e){} } return false; }
  const o = loadItems();
  const me = m.players[1], E = m.engine, d = ITEM_DEFS[id];
  const packBtn = document.getElementById('hudPackBtn'), from = packBtn ? packBtn.getBoundingClientRect() : null;
  const r = {n:0, k:0, dead:0}; let targetUids = [], targetEls = [], deaths = [];
  if(id === 'draught'){ r.old = me.hq.hp; const h = Math.min(5, me.hq.maxHp - me.hq.hp); me.hq.hp += h; r.n = h; if(m.displayHqHp) m.displayHqHp.A = me.hq.hp; }
  else if(id === 'kindling'){ if(E.addLumber) E.addLumber(me, 1); else me.lumber = (me.lumber||0) + 1; r.n = 1; }
  else if(id === 'scoutmap'){ const h0 = me.hand.length; E.draw(me, 2, 'A', m.stats, []); r.n = Math.max(0, me.hand.length - h0); }
  else if(id === 'firepot'){ const foes = E.allBoardCards(m.players[2]).filter(c=> c.hp > 0 && !c.cageOf);
    targetUids = foes.map(t=> t.uid); r.k = foes.length;
    r.hit = {}; foes.forEach(t=>{ const d = E.damageCardFlat(t, 3, 'heat'); r.hit[t.uid] = {d, mods: E.hitModsFor ? E.hitModsFor(t.uid) : null}; });
    E.removeDeadCards(m.players, m.sideOf, {}, m.stats, deaths); r.dead = deaths.filter(ev=> ev.type === 'death').length; }
  else if(id === 'honeycake'){ const mine = E.allBoardCards(me).filter(c=> c.hp > 0 && c.hp < c.maxHp);
    r.per = {}; mine.forEach(c=>{ const h = Math.min(2, c.maxHp - c.hp); c.hp += h; r.n += h; r.per[c.uid] = h; }); targetUids = mine.map(c=> c.uid); r.k = mine.length; }
  else if(id === 'whetstone'){ const mine = E.allBoardCards(me).filter(c=> c.hp > 0 && !c.cageOf); mine.forEach(c=>{ c.inspired = (c.inspired||0) + 1; }); targetUids = mine.map(c=> c.uid); r.k = mine.length; }
  else if(id === 'caltrops'){ const w = E.allBoardCards(m.players[2]).filter(c=> c.hp > 0 && (c.wait||0) > 0); w.forEach(c=>{ c.wait += 1; }); targetUids = w.map(c=> c.uid); r.k = w.length; }
  o.counts[id] -= 1; saveItems(o); m.itemsUsed = kitUsesUsed(m) + 1;
  if(kitSpent(m)){ m.kitSpentAt = Date.now(); setTimeout(()=>{ if(matchState === m){ try{ document.getElementById('packPop')?.remove(); renderHUD(); }catch(e){} } }, KIT_FADE_MS + 60); }
  try{ SoundKit.pickup(); }catch(e){}
  try{ renderHUD(); }catch(e){}
  if(id === 'draught') try{ updateHqHpDisplay('A', r.old); }catch(e){}
  const pb = document.getElementById('hudPackBtn'); if(pb && !kitSpent(m)){ pb.classList.remove('is-bump');   void pb.offsetWidth; pb.classList.add('is-bump'); setTimeout(()=> pb.classList.remove('is-bump'), 520); }
  if(targetUids.length) targetEls = targetUids.map(u=> boardCardEl(u)).filter(Boolean);
  else if(id === 'draught') targetEls = [hqTileEl('A')].filter(Boolean);
  else if(id === 'kindling') targetEls = [document.getElementById('hudLumberPill') || hqTileEl('A')].filter(Boolean);
  else if(id === 'scoutmap') targetEls = [document.getElementById('handStrip')].filter(Boolean);
  const targets = targetEls.map(el=> ({el, rect: el.getBoundingClientRect(), uid: el.dataset ? el.dataset.uid : null}));
  const land = ()=>{ if(matchState !== m) return; itemLanded(m, id, r, targets, deaths); };
  const flyMs = itemFlight(id, from, targets.map(t=> t.rect));
  if(flyMs > 0) setTimeout(land, flyMs); else land();
  return true;
}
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
function openInventory(){
  if(matchState && !matchState.over) return;
  if(!tabOpen('inventory') || tutorialGateBlocks('inventory')){ showToast(TX('toast.that-opens-up-later-keep-pushing')); return; }
  const el = document.createElement('div'); el.className = 'inv-bag'; invSel = null;
  bwSheet({title: TX('ui.nav4-chest'), body: el, onOpen: ov=> ov.classList.add('inv-ov')});
  renderInventory();
}
function renderInventory(){
  const root = document.querySelector('.inv-bag'); if(!root) return;
  const invSeen = loadInvSeen(); let invSeenChanged = false;
  const shown = (items, sk)=>{ const r = invVisible(items.map(it=> Object.assign({}, it, {key: sk + ':' + it.key})), invSeen); if(r.changed) invSeenChanged = true; return r.list; };
  const defs = getCardDefs(), n = nestState(), st = materiaStore();
  const go = (key, label)=> `<button type="button" class="btn small primary" data-inv-go="${key}">${label}</button>`, line = t=> `<p>${escapeHtml(t)}</p>`;
  const belts = [];
  if(featureUnlockedSafe('fieldkit')){
    const ic = loadItems().counts, left = skirmishKitLeftToday();
    const use = line(TX('ui.uiswarm1-inv-use')) + line(TX('ui.eb-kit-src', {pct: Math.round(KIT_DROP_PER_ENERGY * 100), n: SKIRMISH_KIT_PER_DAY}) + ' ' + (left ? TX('ui.eb-kit-left', {n: left}) : TX('ui.eb-kit-done')));
    belts.push(['🎒 Field kit', shown(Object.entries(ITEM_DEFS).map(([id, d])=> ({key:id, icon:d.icon, count:ic[id]||0, of:ITEM_CAP, name:d.name, html: line(d.desc) + use})), 'kit')]);
  }
  const cap = shown([{key:'capsule', icon:'🔋', count:energyCapsules(), name:'Energy capsule', html: line(TX('results.eb-capsule-tip', {n: ENERGY_CAPSULE_AMOUNT}))}], 'en');
  const tk = shown([{key:'rename', icon:RENAME_TICKET.icon, count:renameTickets(), name:RENAME_TICKET.name, html: line(RENAME_TICKET.desc)},
    {key:'raid', icon:raidTicketItemIcon(), count:raidTicketItems(), name:raidTicketItemName(), html: line(TX('ui.raid-ticket-item-desc', {cap: RAID_POINTS_MAX})) + raidTicketUseBtnHTML('primary')},
    {key:'raidbonus', icon:raidBonusTicketIcon(), count:raidBonusTickets(), name:raidBonusTicketName(), html: line(TX('ui.tu2-bonus-ticket-desc')) + raidTicketUseBtnHTML('primary')}], 'tk');
  belts.push(['🎫 Tickets', cap.concat(tk)]);
  const mat = shown(['iron-shard','river-pearl','tempering-stone','ember-core','dragon-scale','abyssal-ink','strange-materia'].filter(id=> defs[id]).map(id=> ({key:id, mat:true, icon:matIconHTML(id, {n: ownedCount(id), size: 'lg', tap: false}), count:ownedCount(id), name:defs[id].name, html: line(matInfo(id).use) + go('smith', '⚒️ Blacksmith')})), 'mat');
  const cry = shown(MATERIA_KINDS.map(k=> ({key:k.id, mat:true, icon:matIconHTML(k.id, {n: st[k.id]||0, size: 'lg', tap: false}), count:st[k.id]||0, name:k.name + ' crystal', html: line(socketGemFx(k.id)) + go('enchant', '💎 Enchant')})), 'cry');
  belts.push(['💠 Materia', mat.concat(cry)]);
  const nest = featureUnlockedSafe('nest') ? go('nest', '🪺 Nest') : line(eggNeedsNestNote());
  belts.push(['🪺 In the Nest', Object.keys(NEST_TYPES).map(t=> ({key:'egg:' + t, icon:NEST_TYPES[t].icon, count:n.eggs.filter(e=> e.kind !== 'nurture' && nestItemType(e)===t).length, name:NEST_TYPES[t].name, html: line('eggs & babies') + nest})).filter(it=> it.count)]);
  const items = belts.flatMap(b=> b[1]);
  const pouch = it=> `<button type="button" class="inv-slot ${it.count ? '' : 'is-empty'} ${it.isNew ? 'is-new' : ''}${it.mat ? ' is-mat' : ''}" data-inv="${it.key}" aria-pressed="false" title="${escapeAttr(it.name)}" aria-label="${escapeAttr(it.name + ': ' + it.count + (it.isNew ? ', new' : ''))}"><span class="inv-slot-ico" aria-hidden="true">${it.icon}</span>${it.mat ? '' : `<b class="inv-slot-n" aria-hidden="true">${it.count}</b>`}${it.isNew ? '<span class="inv-new" aria-hidden="true">New!</span>' : ''}</button>`;
  const coins = Object.keys(CURRENCY_META).filter(currencyShown  ).map(k=> `<span class="inv-cell" data-cur-kind="${k}" title="${escapeAttr(CURRENCY_META[k].label)}" aria-label="${escapeAttr(CURRENCY_META[k].label)}">${CURRENCY_META[k].glyph} <b class="inv-n">${myCurrencies[k]||0}</b></span>`).join('');
  root.innerHTML = `<div class="inv-win" aria-live="polite"></div>
    ${belts.filter(b=> b[1].length).map(b=> `<div class="inv-belt" role="group" aria-label="${escapeAttr(b[0])}">${b[1].map(pouch).join('')}</div>`).join('') || '<p class="inv-none">Nothing in the kit yet. Win a Conquest fight to find one.</p>'}
    <div class="inv-coins">${coins}</div>`;
  if(invSeenChanged) saveInvSeen(invSeen);
  const win = root.querySelector('.inv-win');
  const open = key=>{ const it = items.find(x=> x.key === key); invSel = it ? key : null;
    root.querySelectorAll('[data-inv]').forEach(b=> b.setAttribute('aria-pressed', String(b.dataset.inv === invSel)));
    win.innerHTML = it ? `<div class="inv-flap"><span class="inv-flap-ico" aria-hidden="true">${it.icon}</span><h3>${escapeHtml(it.name)}</h3>${it.mat ? '' : `<b>${it.count}${it.of ? ' / ' + it.of : ''}</b>`}${it.html}</div>` : '<span class="inv-kit-pack" aria-hidden="true"></span>';
    win.querySelectorAll('[data-inv-go]').forEach(b=> b.onclick = ()=>{ const g = b.dataset.invGo;
      if(g==='smith' || g==='enchant'){ forgeMode = g; codexSubTab = 'forge'; switchTab('codex'); } else switchTab(g); }); };
  root.querySelectorAll('[data-inv]').forEach(b=> b.onclick = ()=> open(b.dataset.inv));
  open(invSel);
}
function c18StarPathName(pathId){ try{ const t = WILDPATH_TREES.find(x=> x.id === pathId); return t ? t.name : String(pathId || ''); }catch(e){ return String(pathId || ''); } }
function c18SpCardName(n){ try{ const d = getCardDefs()[n.card]; return d ? d.name : n.card; }catch(e){ return n.card; } }
function applyWildpathPerks(engine, pl, stats){ applyPerkRanks(wildpathRanks(), engine, pl, stats); }
function wildpathCost(n){ return n.capstone ? 25 : n.y >= 380 ? 5 : n.y >= 290 ? 10 : n.y >= 200 ? 15 : 20; }
function wildpathRanks(){ try{ return JSON.parse(localStorage.getItem(WILDPATH_KEY) || '{}') || {}; }catch(e){ return {}; } }
function wildpathAvailable(){ return Math.max(0, wildpathPoints().total - wildpathSpent()); }
function wildpathsOpen(){
  try{ const m20 = mainConquestMaps()[WILDPATH_FROM_MAP - 1]; if(!m20) return false; const key = mapRewardNodeKey(m20);
    return !!key && (loadConquestProgress().completed || []).includes(conquestNodeId(m20.id, key)); }catch(e){ return false; }
}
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
function settleWeeklyBeer(){ try{ if(!featureUnlockedSafe('tavern')) return 0; const wk = weekKey(); if(localStorage.getItem(BEER_WEEK_KEY) === wk) return 0; localStorage.setItem(BEER_WEEK_KEY, wk); return grantBeer(1); }catch(e){ return 0; } }
function tavernRecruitPool(){
  const defs = getCardDefs(), seen = seenCardIds();
  return Object.keys(defs).filter(id=>{ const d = defs[id]; const have = (myCardCopies[id]||[]).length; if(!d || !(seen.has(id) || have)) return false;
    if(have && have >= maxCopiesForRarity(d.rarity)) return false;
    if(d.token || d.hero || d.test || d.basic || d.cardType === 'materia' || d.cardType === 'item' || isHofVariant(d) || d.derivedFrom) return false;
    try{ if(isUnattainable(d) || isClanOwn(d)  ) return false; }catch(e){}
    return TAVERN_RECRUIT_RARITIES.includes(d.rarity || 'common'); });
}
function tavernWeek(){ const wk = weekKey(); let st = null; try{ st = JSON.parse(localStorage.getItem(TAVERN_WEEK_KEY) || 'null'); }catch(e){}
  if(!st || st.wk !== wk || !Array.isArray(st.ids)) st = {wk, ids:[], taken:[]};
  if(st.ids.length < 3){
    const weight = id=> (myCardCopies[id]||[]).length ? TAVERN_OWNED_WEIGHT : 1;
    const draw = tavernRecruitPool().filter(id=> !st.ids.includes(id)).map(id=> [-Math.log(((hashStr(wk + ':' + id) >>> 0) % 1000003 + 1) / 1000004) / weight(id), id]).sort((a, b)=> a[0] - b[0]);
    const add = draw.slice(0, 3 - st.ids.length).map(x=> x[1]);
    if(add.length){ st.ids = st.ids.concat(add); try{ localStorage.setItem(TAVERN_WEEK_KEY, JSON.stringify(st)); }catch(e){} }
  }
  return st;
}
function tavernMarkTaken(id){ const st = tavernWeek(); st.taken = (st.taken||[]).concat([id]); try{ localStorage.setItem(TAVERN_WEEK_KEY, JSON.stringify(st)); }catch(e){} }
function tavernCanRecruit(id){ const c = tavernRecruitCost(id); return (myCurrencies.beer||0) >= 1 && canAffordCost(c) && Object.entries(c.mats||{}).every(([m, n])=> ownedCount(m) >= n); }
function tavernRecruit(id){
  if(!tavernOffers().includes(id)) return 'gone'; if((myCurrencies.beer||0) < 1) return 'beer'; if(!tavernCanRecruit(id)) return 'cost';
  const c = tavernRecruitCost(id);
  myCurrencies.beer -= 1; myCurrencies.dust -= (c.dust||0); myCurrencies.gold -= (c.gold||0); saveCurrencies();
  Object.entries(c.mats||{}).forEach(([m, n])=> spendCopies(m, n));
  unlockCardForPlayer(id, 'tavern'); tavernMarkTaken(id); setDialogueFlag('vl:recruit', 1);
  return 'ok';
}
function renderSettingsLinks(){
  const el = document.getElementById('settingsLinks'); if(!el) return;
  el.innerHTML = `<button type="button" class="btn ghost small" id="settingsWorkshopBtn">✏️ Workshop</button>${adminEntryVisible() ? `<button type="button" class="btn ghost small" id="settingsAdminBtn">🛠️ Admin</button>` : ''}`;
  const w = document.getElementById('settingsWorkshopBtn'); if(w) w.onclick = ()=>{ closeAnyOpenSettingsPanel(); openWorkshopPage(); };
  const a = document.getElementById('settingsAdminBtn'); if(a) a.onclick = ()=>{ closeAnyOpenSettingsPanel(); switchTab('admin'); };
}
function deckSaveBarHTML(){ return `<div class="deck-savebar ${deckDirty?'is-dirty':''}" id="deckSaveBar" role="status"><span class="dsb-state">${deckDirty?'Unsaved changes':'All changes saved'}</span><button type="button" class="btn small ghost" id="deckDiscardBtn" ${deckDirty?'':'disabled'}>Discard</button><button type="button" class="btn small primary" id="deckSaveBtn" ${deckDirty?'':'disabled'}>💾 Save deck</button></div>`; }
function refreshDeckSaveBar(){
  const bar = document.getElementById('deckSaveBar'); if(!bar) return;
  bar.classList.toggle('is-dirty', deckDirty);
  bar.querySelector('.dsb-state').textContent = deckDirty ? 'Unsaved changes' : 'All changes saved';
  bar.querySelectorAll('button').forEach(b=> b.disabled = !deckDirty);
}
function discardDeckDraft(){
  const id = activeDeckId;
  deckDraftOn = false; deckDirty = false;
  try{ switchActiveDeck(id); } finally { deckDraftOn = !!deckEditingId; }
}
function heroHallRerender(){ if(typeof currentTab !== 'undefined' && currentTab === 'stomp') renderStomp(); else renderDeckSection(); }
function stompDataReady(){ try{ return typeof CARD_DEFS_BASELINE !== 'undefined' && Object.keys(CARD_DEFS_BASELINE).length > 0 && typeof HERO_PEOPLES !== 'undefined'; }catch(e){ return false; } }
function armDeckDelete(btn, id, after, before){
  const label = btn.innerHTML;
  btn.addEventListener('click', ()=>{ if(myDecks.length <= 1){ showToast(TX('ui.ui51-deck-delete-only'), 'warn'); return; }
    if(!btn.dataset.armed){ btn.dataset.armed = '1'; btn.textContent = TX('ui.ui51-deck-delete-again'); setTimeout(()=>{ if(btn.isConnected){ delete btn.dataset.armed; btn.innerHTML = label; } }, 4000); return; }
    const d = myDecks.find(x=> x.id === id), name = d ? d.name : ''; if(before) before();
    if(deleteDeck(id)){ showToast(TX('ui.ui51-deck-deleted', {name}), 'ok'); after(); } });
}
function renderDeckListTab(body){
  body.innerHTML = `<div class="dl-page">
      <div class="dl-head"><h2>${escapeHtml(TX('ui.deck2-my-decks'))}</h2><button type="button" class="btn small" id="importDeckCodeBtn">📥 Import Deck Code</button></div>
      <div class="dl-list" id="deckMenuGrid"></div>
    </div>`;
  const grid = document.getElementById('deckMenuGrid');
  grid.innerHTML = myDecks.slice().sort((a, b)=> (b.id === mainDeckId) - (a.id === mainDeckId)).map(dlTileHTML).join('')
    + neEmptySlotsHTML() + deckSlotPanelHTML('camp');
  wireDeckSlots(body, ()=> renderDeckSection());
  wireDeckRows(grid);
  grid.querySelectorAll('[data-ne-slot]').forEach(b=> b.addEventListener('click', e=>{ if(deckSlotDenied(e.currentTarget)) return; deckHeroView = false; const d = createNewDeck(); deckEditingId = d.id; deckShowList = false; renderDeckSection(); }));
  document.getElementById('importDeckCodeBtn').addEventListener('click', ()=> importDeckCodeFlow(document.getElementById('importDeckCodeBtn')));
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
function bwCopy(text, okText){ const bad = ()=> bwTextDialog({title: TX('ui.modesweep1-copy-title'), value: text, readonly: true}); try{ navigator.clipboard.writeText(text).then(()=> showToast(okText, 'ok'), bad); }catch(e){ bad(); } }
function exportDeckCode(d, btnEl){
  const code = encodeDeckCode(d);
  const onCopied = ()=>{ SoundKit.codeCopy(); if(btnEl) floatText(btnEl, '📋 Copied!', 'heal'); };
  const fallback = ()=> bwTextDialog({title:'Deck code', body:'Copy this code and share it. Anyone can import it as a new deck.', value:code, readonly:true});
  if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(onCopied, fallback);
  else fallback();
}
function shopFeaturedFirst(packs){ return world1Open() ? packs.filter(p=> p.id === 'world1').concat(packs.filter(p=> p.id !== 'world1')) : packs; }
function mysteryPacksLeft(){ try{ if(!wanderingMerchantToday() || !wandererState().found) return 0; if(FEATURE_SPOTS.some(sp=> sp.key==='wanderer') && !featureUnlocked('wanderer')) return 0; return Math.max(0, MYSTERY_PER_VISIT - (wandererState().mystery||0)); }catch(e){ return 0; } }
function noteMysteryBought(n){ const ws = wandererState(); ws.mystery = (ws.mystery||0) + n; saveWandererState(ws); }
function advancedPackOf(p){
  const n = p.cards||PACK_DEFAULT_CARDS, foil = Math.min(0.9, (+p.foilChance||0.02) * 10);
  const cc = p.collectorCost || {gold: Math.round((p.cost.gold||0) * 6), gems: Math.round((p.cost.gems||0) * 6)};
  return Object.assign({}, p, {id: p.id + '-adv', baseId: p.id, advanced:true, name: TX('ui.rw5-collector-pack', {name: p.name})  , cards: RES3_COLLECTOR_CARDS, mainCards: RES3_COLLECTOR_CARDS, mainFoilChance: foil,
    cost: {gold: cc.gold || 0, gems: cc.gems || 0}, newGuaranteed: p.newGuaranteed, comingSoon:false});
}
function advancedPacksOpen(){ return []; }
function adminCurrencyTapNext(n){ n = Math.max(0, Math.floor(Number(n) || 0)); return Math.min(ADMIN_RESOURCE_MAX, n < ADMIN_CUR_TAP_STEP ? n + ADMIN_CUR_TAP_STEP : n * 2); }
function shopCurrencyRowInnerHTML(){
  return ['gold','gems'].map(k=> currencyPillHTML(k, 'forge-cur-'+k)).join('');
}
function packPicId(p){ const id = String((p && (p.pic   || p.baseId || p.id)) || '').replace(/^fp-/, ''); return PACK_TINT[id] ? id : 'plain'; }
function packTint(p){ return PACK_TINT[packPicId(p)]; }
function shopBreadSold(){ try{ return localStorage.getItem(SHOP_BREAD_KEY) === '1'; }catch(e){ return false; } }
function shopKitSold(day){ try{ return localStorage.getItem(SHOP_KIT_KEY) === String(day); }catch(e){ return false; } }
function shelfStatus(p){
  if(packOnSale(p)) return null;
  if(p.id === MYSTERY_PACK_ID && !p.anytime) return {tape:'🧭 Wandering trader', why: (wanderingMerchantToday() && wandererState().found && (wandererState().mystery||0) >= MYSTERY_PER_VISIT) ? `Sold out: ${MYSTERY_PER_VISIT} a visit. The trader comes back another day.` : `Only the wandering trader sells these, ${MYSTERY_PER_VISIT} a visit. Find their barrow on the map.`};
  const sp = packMerchantLocked(p) ? packMerchant(p) : null;
  if(sp) return {tape:`${sp.icon} ${sp.name}`, why:`Arrives with the ${sp.name}, further along the Conquest map.`};
  return {tape:'Coming soon', why:'Not on sale yet.'};
}
function shelfPriceHTML(c){ return [c.gold ? `${mapleLeafIconHTML()}${c.gold}` : '', c.gems ? `🍂${c.gems}` : ''].filter(Boolean).join(' '); }
function shelfDetailHTML(p, qty){
  const st = shelfStatus(p), c = shelfPrice(p, qty), poolN = packCardPool(null, p.pool||1).length;
  const what = p.advanced ? `🃏 <b>${p.cards || RES3_COLLECTOR_CARDS} cards</b> at 10× the foil chance`   : `🃏 <b>${p.cards||PACK_DEFAULT_CARDS} cards</b> each${''  }${p.metal ? ` · ${TX('ui.ore1-n', {n: p.metal})}` : ''}${p.kroon && currencyShown('kroon')   ? ` · 👑 ${p.kroon} Krooni` : ''}`;
  const from = p.slots ? TX('ui.packs4a-shelf-from', {n: poolN})   : p.pool === WORLD1_POOL ? TX('ui.packfac1-shelf-from', {n: poolN})   : (p.pool||1)===99 ? `Strange cards that come out of no other pack (${poolN}).` : `From Pack ${p.pool||1} (${poolN} cards).`;
  return `<b class="sd-name">${escapeHtml(p.name)}${qty > 1 ? ` ×${qty}` : ''}</b>
    <span class="sd-line">${what}</span><span class="sd-line">${from}${p.foilChance ? ` ${fmtDropPct(+p.foilChance)} foil per card.` : ''}</span>
    <span class="sd-price">${shelfPriceHTML(c)}${c.discount ? ` <small>(${Math.round(c.discount*1000)/10}% off)</small>` : ''}</span>${st ? `<span class="sd-why">${escapeHtml(st.why)}</span>` : ''}`;
}
function renderShopShelves(grid, signedIn){
  const rows = shelfRows(), all = rows.flatMap(r=> r.items);
  const keyOf = it=> it.bread ? 'bread:1' : it.ticket ? 'ticket:1' : it.raidTicket ? 'raidticket:1'   : it.kit ? 'kit:' + it.kit.id : it.pack.id + ':' + it.qty;
  if(!shopSelected || !all.some(it=> keyOf(it)===shopSelected)){ const first = all.find(it=> it.pack && packOnSale(it.pack)) || all[0]; shopSelected = first ? keyOf(first) : null; }
  let propN = 0; const prop = ()=> `<span class="shelf-prop" aria-hidden="true">${SHELF_PROPS[(propN++ * 5 + rows.length) % SHELF_PROPS.length]}</span>`;
  const itemHTML = (it, i)=>{
    if(it.ticket) return shopTicketShelfHTML(i, shopSelected);
    if(it.raidTicket) return shopRaidTicketShelfHTML(i, shopSelected);
    if(it.kit){ const K = it.kit, sold = shopKitSold(K.day), full = shopKitFull(K.id), k = 'kit:' + K.id, tilt = ((i*37) % 7) - 3;
      return `<button type="button" class="shelf-item is-kit ${sold||full?'is-off':''} ${k===shopSelected?'is-selected':''}" data-shelfitem="${k}" aria-pressed="${k===shopSelected}" aria-label="${escapeAttr(K.def.name + (sold ? ', sold out' : ''))}"><span class="shelf-kit" aria-hidden="true"><span class="sk-ico">${K.def.icon}</span><span class="sk-today">Today</span></span><span class="shelf-tape" style="--tilt:${tilt}deg">${escapeHtml(K.def.name)}</span><span class="shelf-tag">${sold ? 'Sold out' : full ? 'Pack full' : shelfPriceHTML({gold:K.price, gems:0})}</span></button>`; }
    if(it.bread){ const sold = shopBreadSold(), k = 'bread:1', tilt = ((i*37) % 7) - 3;
      return `<button type="button" class="shelf-item is-bread ${sold?'is-off':''} ${k===shopSelected?'is-selected':''}" data-shelfitem="${k}" aria-pressed="${k===shopSelected}" aria-label="A loaf of bread"><span class="shelf-loaf" aria-hidden="true">🍞</span><span class="shelf-tape" style="--tilt:${tilt}deg">Bread</span><span class="shelf-tag">${sold ? 'Sold out' : shelfPriceHTML({gold:1, gems:0})}</span></button>`; }
    const st = shelfStatus(it.pack), k = keyOf(it), tilt = ((i*37) % 7) - 3;
    return `<button type="button" class="shelf-item ${it.qty>=50?'is-crate':it.qty>1?'is-bundle':''} ${st?'is-off':''} ${k===shopSelected?'is-selected':''}" data-shelfitem="${k}" aria-pressed="${k===shopSelected}" aria-label="${escapeAttr(it.pack.name + (it.qty>1 ? ' ×' + it.qty : '') + (st ? ' — ' + st.tape : ''))}">
      ${shelfGoodsHTML(it.pack, it.qty)}
      <span class="shelf-tape" style="--tilt:${tilt}deg">${it.pack.id === 'world1' && !st ? '⭐ ' : ''}${escapeHtml(it.qty>1 ? it.pack.name + ' ×' + it.qty : it.pack.name)}</span>
      <span class="shelf-tag">${st ? escapeHtml(st.tape) : shelfPriceHTML(shelfPrice(it.pack, it.qty))}</span>${it.qty === 1 && typeof ui29ShelfEditHTML === 'function' ? ui29ShelfEditHTML(it.pack) : ''  }
    </button>`;
  };
  const rowHTML = (r, ri)=>{
    if(r.kind==='stepped'){
      const half = Math.ceil(r.items.length/2), a = r.items.slice(0, half), b = r.items.slice(half);
      return `<div class="shelf-row is-stepped"><div class="shelf-step"><div class="shelf-items">${a.map((it, i)=> itemHTML(it, i + ri*10)).join('')}${prop()}</div><div class="shelf-plank"></div></div>
        <div class="shelf-step is-high"><div class="shelf-items">${prop()}${b.map((it, i)=> itemHTML(it, i + half + ri*10)).join('')}</div><div class="shelf-plank"></div></div></div>`;
    }
    const items = r.items.map((it, i)=> itemHTML(it, i + ri*10));
    const narrow = window.matchMedia && matchMedia('(max-width:560px)').matches;
    if(!narrow){ if(items.length < 5) items.splice(Math.min(1, items.length), 0, prop()); items.push(prop()); }
    return `<div class="shelf-row is-${r.kind}"><div class="shelf-items">${items.join('')}</div><div class="shelf-plank"></div></div>`;
  };
  grid.className = 'shop-pack-grid shelf-shop';
  grid.innerHTML = `<div class="shelf-wall" tabindex="-1">${rows.map(rowHTML).join('')}<div class="shelf-hover" role="tooltip" hidden></div></div>
    <div class="shop-stall"><span class="shop-keeper" aria-hidden="true">${pixelSpriteSVG('mouse')}</span><div class="shop-counter" id="shopCounter" aria-live="polite"></div></div>`; 
  const wall = grid.querySelector('.shelf-wall'), hover = grid.querySelector('.shelf-hover');
  const find = k=> all.find(it=> keyOf(it)===k);
  const breadHTML = ()=> `<b class="sd-name">Bread</b><span class="sd-line">A warm loaf from the baker next door. It does nothing at all.</span><span class="sd-price">${shelfPriceHTML({gold:1, gems:0})}</span>${shopBreadSold() ? '<span class="sd-why">Sold out. The baker only makes one.</span>' : ''}`;
  const showHover = btn=>{
    const it = find(btn.dataset.shelfitem); if(!it) return;
    hover.innerHTML = it.bread ? breadHTML() : it.ticket ? shopTicketDetailHTML() : it.raidTicket ? shopRaidTicketDetailHTML()   : it.kit ? kitHTML(it.kit) : shelfDetailHTML(it.pack, it.qty); hover.hidden = false;
    const wr = wall.getBoundingClientRect(), br = btn.getBoundingClientRect();
    const x = Math.max(8, Math.min(wr.width - hover.offsetWidth - 8, br.left - wr.left + br.width/2 - hover.offsetWidth/2));
    const above = br.top - wr.top + wall.scrollTop - hover.offsetHeight - 10;
    hover.style.left = x + 'px'; hover.style.top = (above < wall.scrollTop + 4 ? br.bottom - wr.top + wall.scrollTop + 8 : above) + 'px';
  };
  const hideHover = ()=>{ hover.hidden = true; };
  const kitHTML = K=> `<b class="sd-name">${K.def.icon} ${escapeHtml(K.def.name)}</b><span class="sd-line">🎒 Field kit item: ${escapeHtml(K.def.desc)} ${escapeHtml(TX('ui.kit-shop-rule', {max: KIT_USES_PER_FIGHT}))  }</span><span class="sd-line">You carry ${itemCount(K.id)} of ${ITEM_CAP}.</span><span class="sd-price">${shelfPriceHTML({gold:K.price, gems:0})}</span>${shopKitSold(K.day) ? '<span class="sd-why">Sold out. The cart only brings one a day, and not every day.</span>' : shopKitFull(K.id) ? `<span class="sd-why">Your pack already holds ${ITEM_CAP}, the most it carries.</span>` : '<span class="sd-why">In stock today only.</span>'}${K.adminOnly ? '<span class="sd-why">🚨 Admin preview: not on sale to players today.</span>' : ''}`;
  const renderCounter = ()=>{
    const el = grid.querySelector('#shopCounter'), it = find(shopSelected);
    if(!el || !it) return;
    if(it.ticket){ shopTicketCounter(el); return; }
    if(it.raidTicket){ shopRaidTicketCounter(el); return; }
    if(it.kit){ const K = it.kit, sold = shopKitSold(K.day), full = shopKitFull(K.id), afford = (myCurrencies.gold||0) >= K.price;
      el.innerHTML = `<div class="counter-goods"><span class="shelf-kit is-big" aria-hidden="true"><span class="sk-ico">${K.def.icon}</span></span></div><div class="counter-info">${kitHTML(K)}</div><div class="counter-act">${sold || full ? '' : `<button class="btn primary" id="shopBuyKit" ${afford?'':'aria-disabled="true"'}>${afford ? 'Buy' : `Need ${K.price - (myCurrencies.gold||0)} more 🍁`}</button>`}</div>`;
      const kb = el.querySelector('#shopBuyKit'); if(kb) kb.onclick = ()=>{
        if(shopKitSold(K.day) || shopKitFull(K.id) || (myCurrencies.gold||0) < K.price){ denyShake(kb); try{ SoundKit.deny && SoundKit.deny(); }catch(e){} return; }
        myCurrencies.gold -= K.price; saveCurrencies();
        const o = loadItems(); o.counts[K.id] = Math.min(ITEM_CAP, (o.counts[K.id]||0) + 1); saveItems(o);
        try{ localStorage.setItem(SHOP_KIT_KEY, String(K.day)); }catch(e){}
        try{ SoundKit.shelfPick(); SoundKit.gold && SoundKit.gold(); }catch(e){}
        showToast(TX('toast.packed-use-it-from-the-in', {icon: K.def.icon, name: K.def.name}), 'ok');
        renderShop(); };
      return; }
    if(it.bread){ const sold = shopBreadSold(), afford = (myCurrencies.gold||0) >= 1;
      el.innerHTML = `<div class="counter-goods"><span class="shelf-loaf is-big" aria-hidden="true">🍞</span></div><div class="counter-info">${breadHTML()}</div><div class="counter-act">${sold ? '' : `<button class="btn primary" id="shopBuyBread" ${afford?'':'disabled'}>${afford ? 'Buy' : 'Need 1 🍁'}</button>`}</div>`;
      const bb = el.querySelector('#shopBuyBread'); if(bb) bb.onclick = ()=>{ if(shopBreadSold() || (myCurrencies.gold||0) < 1){ denyShake(bb); return; } myCurrencies.gold -= 1; saveCurrencies(); try{ localStorage.setItem(SHOP_BREAD_KEY, '1'); }catch(e){} try{ SoundKit.shelfPick(); }catch(e){} showToast(TX('toast.you-bought-the-bread-it-smells'), 'ok'); renderShop(); };
      return; }
    const consolidated = it.qty === 1 && shelfRows().every(r=> r.items.every(x=> x.bread || x.qty === 1)) && shopPacksAll().filter(p=> packOnSale(p)).length >= 2 && shopBundlesOpen();
    const opts = consolidated ? packQtyOptions(it.pack) : [it.qty];
    if(!opts.includes(shopQty[it.pack.id])) shopQty[it.pack.id] = 1;
    const st = shelfStatus(it.pack), qty = consolidated ? shopQty[it.pack.id] : it.qty, afford = canAffordPacks(it.pack, qty);
    const short = ()=>{ const c = shelfPrice(it.pack, qty); const g = Math.max(0, c.gold-(myCurrencies.gold||0)), m = Math.max(0, c.gems-(myCurrencies.gems||0)); return 'Need ' + [g?`${g} more 🍁`:'', m?`${m} more 🍂`:''].filter(Boolean).join(' + '); };
    packPreload(it.pack);
    const label = `<span>${qty > 1 ? `Open ${qty} packs` : 'Open'}</span> <span class="btn-price">${shelfPriceHTML(shelfPrice(it.pack, qty))}</span>`;
    el.innerHTML = `<button type="button" class="counter-goods pk-look" title="${escapeAttr(TX('ui.pk-inside'))}" aria-label="${escapeAttr(it.pack.name + ': ' + TX('ui.pk-inside'))}">${boosterHTML(it.pack)}<i aria-hidden="true">↻</i></button>
      <div class="counter-info">${shelfDetailHTML(it.pack, qty)}</div>
      <div class="counter-act">${!st && opts.length > 1 ? `<div class="pack-qty" role="group" aria-label="How many packs">${opts.map(q=> `<button type="button" class="pq-opt${q===qty?' is-on':''}" data-pq="${q}" aria-pressed="${q===qty}">×${q}</button>`).join('')}</div>` : ''}${st ? '' : `<button class="btn primary" data-buypack="${it.pack.id}" ${qty>1?`data-qty="${qty}"`:''} ${(signedIn && !afford)?'disabled':''}>${signedIn ? (afford ? label : short()) : '🔒 Sign in to open'}</button>`}</div>`;
    el.querySelector('.pk-look').onclick = ()=> openPackView(it.pack);
    el.querySelectorAll('[data-pq]').forEach(b=> b.onclick = ()=>{ shopQty[it.pack.id] = +b.dataset.pq; try{ SoundKit.shelfPick && SoundKit.shelfPick(); }catch(e){} renderCounter(); });
    el.querySelectorAll('[data-buypack]').forEach(btn=> btn.addEventListener('click', ()=> requireSignIn('to buy packs', ()=> buyPack(btn.getAttribute('data-buypack'), btn, +(btn.dataset.qty||1)))));
  };
  grid.querySelectorAll('[data-shelfitem]').forEach(btn=>{
    btn.addEventListener('pointerenter', e=>{ if(e.pointerType !== 'touch') showHover(btn); });
    btn.addEventListener('pointerleave', hideHover);
    btn.addEventListener('focus', ()=> showHover(btn)); btn.addEventListener('blur', hideHover);
    btn.addEventListener('click', ()=>{
      shopSelected = btn.dataset.shelfitem;
      grid.querySelectorAll('[data-shelfitem]').forEach(b=>{ const on = b===btn; b.classList.toggle('is-selected', on); b.setAttribute('aria-pressed', on); });
      renderCounter(); try{ SoundKit.shelfPick(); }catch(e){}
      const c = grid.querySelector('#shopCounter'); if(c){ c.classList.remove('is-new'); void c.offsetWidth; c.classList.add('is-new');
        shopCounterIntoView(c); }
    });
  });
  wall.addEventListener('scroll', hideHover, {passive:true});
  renderCounter();
}
function nav4DeckGo(sub){ deckSubTab = sub; if(currentTab === 'deck'){ renderDeckSection(); refreshPageBar('deck'); } else switchTab('deck'); }
function nav1InCamp(tab){ return PAGE_SHORTCUTS.some(x=> x.here(tab)); }
function nav3SetLayout(v){ try{ localStorage.setItem(NAV3_KEY, v); }catch(e){} nav3Apply(); try{ if(currentTab === 'home') renderHome(); refreshPageBar(); }catch(e){} }
function nav3MoreSheet(){
  const rows = currentTab === 'home' ? [] : NAV3_TABS.filter(t=> !t.vl && t.cls && t.cls.includes('n3-rail'));
  const pl = homePlaces();
  bwSheet({title: TX('ui.uiux1a-more'), body: `<div class="n3-more-list">${rows.map(t=> `<button type="button" class="n3-more-it${nav3Locked(t) ? ' is-locked" aria-disabled="true' : ''}" data-n3m="${t.k}"><span aria-hidden="true">${t.ico}</span>${escapeHtml(t.label())}</button>`).join('')}${pl.map(p=> `<button type="button" class="n3-more-it${p.clear ? ' is-clearable is-shaking' : ''}" data-n3p="${p.k}"><span aria-hidden="true">${p.ico}</span>${escapeHtml(_t(p.label))}${p.n ? `<b class="n3-more-n">${p.n}</b>` : ''}</button>`).join('')}</div>`,
    onOpen: root=> root.addEventListener('click', e=>{ const pb = e.target.closest('[data-n3p]'); if(pb){ const p = pl.find(x=> x.k === pb.dataset.n3p); bwSheetClose(); setTimeout(p.go, 0); return; }
      const b = e.target.closest('[data-n3m]'); if(!b) return; const t = NAV3_TABS.find(x=> x.k === b.dataset.n3m);
      bwSheetClose(); if(nav3Locked(t)){ showToast(TX('toast.that-opens-up-later-keep-pushing')); return; } setTimeout(t.go, 0); })});
}
function fightPassEl(){ const b = document.getElementById('n3fPass'); return (b && !b.hidden && document.documentElement.dataset.layout !== 'B') ? b : document.getElementById('skipZone'); }
function nav3Apply(){ document.querySelectorAll('select[id^="layoutSelect"]').forEach(x=>{ x.value = nav3Layout(); }); document.querySelectorAll('select[id^="menuSelect"]').forEach(x=>{ x.value = villageMenuValue(); }); nav3Sync(); }
function marketStreetHTML(){
  const house = (x, w, h, wall, roof, o)=> `<div class="ms-house" style="left:${x}%; width:${w}px; height:${h}px; --wall:${wall}; --roof:${roof};">
      <i class="ms-roof"></i>${o.chimney ? '<i class="ms-chimney"><b></b><b></b></i>' : ''}
      ${(o.wins||[]).map(([l, t])=> `<i class="ms-win" style="left:${l}%; top:${t}%;"></i>`).join('')}
      <i class="ms-door${o.ajar ? ' is-ajar' : ''}" style="left:${o.door}%"><b></b></i>${o.sign ? `<i class="ms-sign" style="left:${o.door + 30}%"><span>${o.sign}</span></i>` : ''}</div>`;
  const lanterns = Array.from({length:14}, (_, k)=> `<i class="ms-lantern" style="left:${3 + k*7}%; --d:${(k*0.37 % 1.6).toFixed(2)}s; --h:${18 + (k*13 % 22)}px"></i>`).join('');
  return `<div class="ms-sky"></div><div class="ms-row">
      ${house(0, 150, 300, '#7a5a3c', '#4b3a5c', {door:30, wins:[[18, 22], [62, 22]], chimney:true, sign:'🧵'})}
      ${house(9, 120, 250, '#8c6a46', '#5a3b2a', {door:24, wins:[[58, 30]], ajar:true})}
      ${house(77, 140, 280, '#6e5236', '#37506a', {door:56, wins:[[16, 24], [16, 54]], chimney:true, sign:'🍄'})}
      ${house(88, 160, 320, '#856345', '#5c2f2f', {door:28, wins:[[60, 20], [60, 50]]})}
    </div>
    <div class="ms-stall is-l"><i class="ms-awn"></i><i class="ms-counter"><span>🍎</span><span>🧀</span><span>🫐</span></i><span class="ms-folk is-mouse">${pixelSpriteSVG('mouse')}</span></div>
    <div class="ms-stall is-r"><i class="ms-awn"></i><i class="ms-counter"><span>🕯️</span><span>🧶</span><span>🪶</span></i><span class="ms-folk is-hog">${pixelSpriteSVG('hedgehog')}</span></div>
    <span class="ms-folk is-door">${pixelSpriteSVG('hedgehog')}</span>
    <i class="ms-crate" style="left:2%"></i><i class="ms-barrel" style="left:7%"></i><i class="ms-crate is-small" style="right:3%"></i><i class="ms-barrel" style="right:8%"></i>
    <div class="ms-string">${lanterns}</div><div class="ms-cobbles"></div>`;
}
function nurseMasteryParts(id){
  const d = getCardDefs()[id]; if(!d) return null; const e = d.effects || {};
  const rarity = sbRarityRank(d.rarity || 'common');
  const level = d.hero ? Math.floor((Number(d.heroLevel)||1) / 10) : (typeof getCardLevel === 'function' ? getCardLevel(id) : 0);
  const leader = e.leader ? 1 : 0, nursing = e.nursing ? 5 : 0, base = rarity + level + leader + nursing, bonus = base >= 10 ? 3 : 0;
  return {rarity, level, leader, nursing, base, bonus, total: base + bonus};
}
function nurseChipHTML(id){ const v = nurseMasteryOf(id); return `<span class="nurse-chip${v >= 13 ? ' is-high' : ''}" title="${escapeAttr(nurseMasteryTip(id))}" aria-label="${escapeAttr('Nursing mastery ' + v)}">${NURSE_ICON}<b>${v}</b></span>`; }
function nurseEligible(id){ const d = getCardDefs()[id]; if(!d || d.token || d.test) return false; return id === 'wandering-traveller' || RARITY_TIER_BANDS.indexOf(d.rarity||'common') >= RARITY_TIER_BANDS.indexOf('unique'); }
function nestMapReached(num){ try{ return conquestMapCleared(mapIdAt(num)); }catch(e){ return false; } }
function eggChanceFor(node, mapId, firstClear){
  if(!node) return 0; const k = node.kind === 'raidWin' ? 'raidWin' : (EGG_FIRST_CHANCE[node.kind] != null ? node.kind : baseKind(node.kind || 'skirmish'));
  if(k === 'raidWin' || k === 'raidboss') return 0.01;
  if(firstClear) return EGG_FIRST_CHANCE[k] != null ? EGG_FIRST_CHANCE[k] : EGG_FIRST_CHANCE.skirmish;
  let energy = 1; try{ energy = nodeEnergyCost(mapId, node) || 1; }catch(e){}
  return Math.min(1, 0.001 * energy * (EGG_REPEAT_MULT[k] || 1));
}
function eggKindForNode(node){
  const defs = getCardDefs(), tally = {};
  Object.entries((node && node.deck) || {}).forEach(([id, k])=>{ const d = defs[id]; if(d) Object.keys(EGG_KINDS).forEach(t=>{ if(t!=='woodland' && NEST_TYPES[t] && NEST_TYPES[t].test(d)) tally[t] = (tally[t]||0) + k; }); });
  return Object.keys(tally).sort((a,b)=> tally[b]-tally[a])[0] || 'woodland';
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
function nestSlotLayout(n){
  n = n || nestState(); const open = nestSlotsOpen(n), slots = new Array(open).fill(null), rest = [], waiting = [];
  nestPlaced(n).forEach(e=>{ const s = e.slot; if(Number.isInteger(s) && s >= 0 && s < open && !slots[s]) slots[s] = e; else rest.push(e); });
  rest.forEach(e=>{ const i = slots.indexOf(null); if(i >= 0) slots[i] = e; else waiting.push(e); });
  return {slots, waiting, open};
}
function nestPinSlots(n){ const L = nestSlotLayout(n); L.slots.forEach((e, i)=>{ if(e) e.slot = i; }); return L; }
function nestSpeciesCounts(){ try{ return JSON.parse(localStorage.getItem(NEST_SPECIES_KEY) || '{}') || {}; }catch(e){ return {}; } }
function noteNestSpecies(id){ const c = nestSpeciesCounts(), k = nestSpeciesOf(id); c[k] = (c[k]||0) + 1; try{ localStorage.setItem(NEST_SPECIES_KEY, JSON.stringify(c)); }catch(e){} }
function nurtureShortfall(id){ const c = nurtureCostFor(id), names = {kibble:'Kibble', dust:'Dust', gold:'Maple Leaves'};
  return Object.keys(c).filter(k=> (myCurrencies[k]||0) < c[k]).map(k=> `${c[k] - (myCurrencies[k]||0)} more ${names[k]}`); }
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
function rollBabyRescue(node){
  if(!node || !node.deck || node.kind==='tutorial' || Math.random() >= 0.06) return null;
  const defs = getCardDefs(), tally = {};
  Object.entries(node.deck).forEach(([id, k])=>{ const d = defs[id]; if(!d) return; Object.keys(NEST_TYPES).forEach(t=>{ if(t !== 'woodland' && NEST_TYPES[t].test(d)) tally[t] = (tally[t]||0) + k; }); });
  const type = Object.keys(tally).sort((a,b)=> tally[b] - tally[a])[0] || 'woodland';
  rescueBaby(type, node.key); return type;
}
function renderNest(){
  const root = document.getElementById('view-nest');
  const defs = getCardDefs();
  if(nestTab === 'recruits'){ nestTab = 'eggs'; nestOpenYoungOnce = true; }
  if(nestTab !== 'upgrades') nestTab = 'eggs';
  const ground = NEST_GROUNDS[nestState().ground] ? nestState().ground : 'meadow', art = g=> `url(${artUrl('battlefields/' + NEST_GROUNDS[g][0])})`;
  root.style.setProperty('--ground', art(ground));
  root.innerHTML = `<div class="panel"><h2 class="sr-only">🪺 The Nest</h2>
      <div class="nest-top">${neWalletHTML(['gold', 'dust', 'kibble'])}<div class="nest-grounds">${Object.keys(NEST_GROUNDS).map(g=> `<button type="button" data-ground="${g}" aria-pressed="${g === ground}" aria-label="${escapeAttr(TX(NEST_GROUNDS[g][1]))}" title="${escapeAttr(TX(NEST_GROUNDS[g][1]))}" style="background-image:${art(g)}"></button>`).join('')}</div></div>
      ${facilityTabsHTML('nest', nestTab, [['eggs', '🪺 ' + TX('ui.ne-nest-tab-hatchery')], ['upgrades', '⬆️ ' + TX('ui.upgrades-tab')]])  }
      ${nestTab === 'upgrades' ? `<div class="facility-upgrades" id="nestUpgradesTab">${staminaPanelHTML('nest')  }${nestBuildRowHTML()}</div>` : nestKeeperHTML()}
      <!-- 2026-10-12 (user: "The disenchant extras button shouldnt exist anywhere but the forge"): moved to the Forge. -->
    </div>
    <div class="grid-view" id="nestGrid" hidden></div>`;
  root.querySelectorAll('[data-ground]').forEach(b=> b.onclick = ()=>{ const s = nestState(); s.ground = b.dataset.ground; saveNestState(s); renderNest(); });
  if(nestTab === 'upgrades'){ wireStamina(root, renderNest); root.querySelectorAll('[data-nest-build]').forEach(b=> b.onclick = ()=>{ const r = buildNextNest();
    if(r === 'ok'){ try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){} renderNest(); showToast(TX('toast.a-new-nest-is-built', {open: nestSlotsOpen()}), 'ok'); }
    else { denyShake(b); showToast(TX('toast.not-enough-to-build-this-nest'), 'warn'); } }); return; }
  wireStamina(root, renderNest);
  { const nb = root.querySelector('#nestNurseBtn'); if(nb) nb.onclick = openNursePicker; }
  root.querySelectorAll('[data-nest-empty]').forEach(b=> b.onclick = ()=> openNestPicker(+b.dataset.nestEmpty));
  root.querySelectorAll('[data-nest-locked]').forEach(b=> b.onclick = ()=> nestLockedPing(b));
  if(nestOpenYoungOnce){ nestOpenYoungOnce = false; setTimeout(()=> openNestPicker(null, 'young'), 120); }
  root.querySelectorAll('[data-nest-build]').forEach(b=> b.onclick = ()=>{ const r = buildNextNest();
    if(r === 'ok'){ try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){} renderNest(); showToast(TX('toast.a-new-nest-is-built', {open: nestSlotsOpen()}), 'ok'); }
    else { denyShake(b); showToast(TX('toast.not-enough-to-build-this-nest'), 'warn'); } });
  root.querySelectorAll('[data-nurture]').forEach(b=> b.onclick = ()=>{ if(b.getAttribute('aria-disabled')==='true'){ denyShake(b); return; }
    const id = finishNurture(b.dataset.nurture); if(!id) return; renderNest(); try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){}
    const d = getCardDefs()[id] || {}; showToast(TX('toast.grew-to-level-1', {v1: d.name || 'Your card'}), 'ok'); });
  if(nestNurturePrefill) setTimeout(openNestPicker, 200);
  root.querySelectorAll('[data-egg]').forEach(b=> b.onclick = ()=>{ if(b.getAttribute('aria-disabled')==='true'){ denyShake(b); return; }
    const egg = nestState().eggs.find(e=> e.id === b.dataset.egg), icon = egg ? (egg.kind === 'baby' ? (NEST_TYPES[nestItemType(egg)]||{}).icon : (EGG_KINDS[egg.kind]||{}).icon) : '🥚';
    const pic = egg ? nestPicHTML(nestPicDef(egg), '') : '', id = hatchEgg(b.dataset.egg); if(id){ renderNest(); hatchRevealVfx(id, pic || escapeHtml(icon || '🥚')); } });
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
function packSetCost(pack, qty){
  const d = PACK_BUNDLE_DISCOUNT[qty] || 0, c = pack.cost || {};
  return {gold: Math.round((c.gold||0)*qty*(1-d)), gems: Math.round((c.gems||0)*qty*(1-d)), discount:d};
}
function canAffordPacks(pack, qty){ const c = qty > 1 ? packSetCost(pack, qty) : {gold:(pack.cost.gold||0), gems:(pack.cost.gems||0)}; return (myCurrencies.gold||0) >= c.gold && (myCurrencies.gems||0) >= c.gems; }
function collectSubfaction(id){ const s = loadSubfactions(); if(s.has(id)) return false; s.add(id); try{ localStorage.setItem(SUBFACTIONS_KEY, JSON.stringify([...s])); }catch(e){} return true; }
function packPreload(pack){ new Image().src = packPic(packPicId(pack)); }
function factionPackForNode(node){
  if(node && node.packDrop && FACTION_PACKS[node.packDrop]) return node.packDrop;
  const kind = baseKind(node.kind||'skirmish');
  if(kind === 'boss' || kind === 'finalboss' || kind === 'raidboss') return myFactionPackId();
  let people = null; try{ people = node.people || peopleOfDeck(node.deck); }catch(e){}
  const sub = Object.values(FACTION_PACKS).find(fp=> fp.kind==='sub' && fp.people === people);
  return sub ? sub.id : myFactionPackId();
}
function factionRarityKey(r){ r = r || 'common'; if(r === 'starter') return 'common'; if(FACTION_RARITY_GATES[r] && r !== 'high') return r; return roadRarityStep(r) >= roadRarityStep('unique') ? 'high' : (FACTION_RARITY_GATES[ROAD_RARITY_ALIAS[r]] ? ROAD_RARITY_ALIAS[r] : 'common'); }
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
function factionTrackOnWin(node, isFirstClear){
  if(!isFirstClear || !node || node.kind === 'tutorial' || node.ambush) return [];
  const st = loadFactionPool(); st.wins = (st.wins|0) + 1; saveFactionPool(st);
  const k = Math.max(1, FACTION_REWARD_TRACK.everyWins|0); if(st.wins % k) return [];
  const id = factionReward(); return id ? [id] : [];
}
function factionMilestone(node){ return !!(node && node.ender && (FACTION_REWARD_TRACK.milestone | 0) > 0); }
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
function faction2TrackNext(){ let st = null; try{ st = loadFactionPool(); }catch(e){} const e = faction2TrackAhead(faction2Reached(st))[0]; return e ? {id: e.id, step: e.step, copies: faction2Copies(getCardDefs()[e.id])} : null; }
function faction2OwnSides(choice){ choice = choice || faction2Choice(); return choice === 'both' ? ['otters', 'hummingbirds'] : [choice]; }
function factionTier(st){ st = st || loadFactionPool(); let t = 0; FACTION_TIER_AT.forEach(n=>{ if(st.collected >= n) t++; }); return t; }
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
function advanceJourney(mapId, nodeKey){
  if(!journeysOpen()) return null;
  const k = journeyStepFor(mapId, nodeKey); if(!k) return null;
  const j = SUBFACTION_JOURNEYS[k], st = loadJourneys(), n = (st[k]|0) + 1; st[k] = n; saveJourneys(st);
  const cards = grantTrackCards('journey', subfactionTrackPool(k));
  const done = n >= j.steps.length; if(done && j.ends) collectSubfaction(k);
  return {journey:k, step:n, done, cards};
}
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
function rewardPackInfo(ref){
  if(!ref) return null;
  if(ref.kind === 'faction'){
    const pick = loadFactionChoice() || 'both';
    const id = ref.id !== 'mine' ? ref.id : pick === 'hummingbirds' ? 'hummingbird' : pick === 'otters' ? 'otter' : null;
    const fp = id && FACTION_PACKS[id];
    if(fp) return {id:'fp-' + fp.id, name:fp.name, icon:fp.icon, cards: FACTION_PACK_OWN + FACTION_PACK_GENERAL, kind:'faction'};
    return {id:'fp-both', name:'Faction Pack', icon:'🦦🌺', cards: FACTION_PACK_OWN + FACTION_PACK_GENERAL, kind:'faction'};
  }
  const p = getShopPacks().find(x=> x.id === ref.id); if(!p) return null;
  if(ref.kind === 'end') return {id:p.id, name: p.name  , icon:p.icon || '🎁', cards: MAP_END_PACK_CARDS, kind:'free'};
  return {id:p.id, name: 'Free ' + p.name, icon:p.icon || '🎁', cards:p.cards || PACK_DEFAULT_CARDS, kind:'free'};
}
function releaseHeldPacks(){
  let a = []; try{ a = JSON.parse(localStorage.getItem(HELD_PACKS_KEY) || '[]'); localStorage.removeItem(HELD_PACKS_KEY); }catch(e){}
  (a || []).forEach(ref=>{ try{ if(ref.kind === 'faction') grantFactionPack(ref.id === 'mine' ? myFactionPackId() : ref.id, 1); else if(ref.kind === 'end') grantEndPack(ref.id)  ; else if(ref.kind === 'res3level') res3GrantLevelReward(ref.id, ref.level)  ; else if(ref.kind === 'res4trail') res4TrailGrantPack(ref.id)  ; else grantFreePack(ref.id, 1); }catch(e){} });
  return (a || []).length;
}
function isBaseCardDef(d){ return !!(d && !d.token && !d.hero && cardBaseLevel(d) === 0); }
function deckBaseCardIds(){ const defs = getCardDefs(); return Object.keys(myDeckCounts||{}).filter(id=> (myDeckCounts[id]|0) > 0 && isBaseCardDef(forgeBaseDef(id) || defs[id])); }
function packLabelHTML(pack, small){ return `<span class="po2-label">${packPicId(pack) === 'plain' ? `<span class="po2-ico">${pack.icon}</span>` : ''}<b>${escapeHtml(pack.name)}</b>${small ? `<small>${small}</small>` : ''}</span>`; }
function packPressClose(){ const ov = document.getElementById('packOpenOverlay'); if(ov && !ov.querySelector('#poStrip')){ ov.hidden = true; ov.innerHTML = ''; document.documentElement.classList.remove('po2-open'); } }
function guildRenameRpcMissing(err){
  const code = String((err && err.code) || ''), msg = String((err && (err.message || err.details || err.hint)) || '');
  return code === 'PGRST202' || code === '42883' || /could not find the function|function\b[^]*\bdoes not exist/i.test(msg);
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
function setGuildSkillPreview(levels){ try{ if(levels) localStorage.setItem(GUILD_SKILL_PREVIEW_KEY, JSON.stringify(levels)); else localStorage.removeItem(GUILD_SKILL_PREVIEW_KEY); }catch(e){} }
function guildRaidLevels(){
  const pv = guildSkillPreview(); if(pv) return {levels: pv, preview: true};
  if(guildSkills.status === 'live' && guildSkills.guildId) return {levels: guildSkills.levels, preview: false};
  return {levels: {}, preview: false};
}
async function upgradeGuildSkill(guildId, skillId, fromLevel){
  if(!sbClient || !cloudUserId) return {error: TX('net.gskill-sign-in')};
  if(!GuildM) return {error: TX('net.gskill-not-on'), notOn: true};
  let res;
  try{ res = await sbClient.rpc('upgrade_guild_skill', {p_guild: guildId, p_skill: skillId, p_from_level: fromLevel}); }catch(e){ return {error: TX('net.gskill-failed', {err: netErrText(e)})}; }
  const { data, error } = res || {};
  if(error){
    const m = String(error.message || '');
    if(GuildM.notAppliedError(error)) return {error: TX('net.gskill-not-on'), notOn: true};
    if(error.code === '42501' || /not_owner/i.test(m)) return {error: TX('net.gskill-not-owner')};
    if(/not_enough_seeds/i.test(m)) return {error: TX('net.gskill-no-seeds', {cost: GuildM.nextCost(skillId, fromLevel) || 0, n: guildSkills.seeds})};
    if(/level_changed/i.test(m)) return {error: TX('net.gskill-changed'), stale: true};
    if(/max_level/i.test(m)) return {error: TX('net.gskill-maxed'), stale: true};
    return {error: TX('net.gskill-failed', {err: netErrText(error)})};
  }
  const row = Array.isArray(data) ? data[0] : data;
  if(!row || row.level == null) return {error: TX('net.gskill-failed', {err: TX('net.something-went-wrong')})};
  return {ok: true, level: row.level | 0, seeds: Math.max(0, row.seeds | 0)};
}
function guildBrowseListHTML(list){
  if(!list.length) return '<div class="empty-hint">No guilds exist yet — be the first to create one!</div>';
  return `<div class="guild-browse-list">${list.map(g=>`
    <div class="guild-browse-row">
      <span>${escapeHtml(g.icon)} <b>${escapeHtml(g.name)}</b> <span class="panel-sub-inline">[${escapeHtml(g.tag)}]</span></span>
      <button class="btn small" data-joinguild="${escapeAttr(g.id)}">Join</button>
    </div>`).join('')}</div>`;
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
function collectionScoreInfo(){
  const c = collectionStats(), s = collLoad(), score = collScore(c.ids, s), level = collLevel(score), from = level ? collAt(level) : 0, next = collAt(level + 1);
  let brambles = 0, bramblesTotal = 0, achv = 0, achvTotal = 0, ready = 0;
  try{ Object.values(CHARACTER_DEFS).forEach(ch=>{ if(!ch) return; bramblesTotal++; if(castleUnlocked(ch)) brambles++; }); }catch(e){}
  try{ achvTotal = ACHIEVEMENT_DEFS.length; achv = ACHIEVEMENT_DEFS.filter(d=> myClaimedAchievements.has(d.id)).length;
    const ctx = achievementContext(); ready = ACHIEVEMENT_DEFS.filter(d=>{ const st = achievementStatus(d, ctx); return st.claimable && !st.claimed; }).length; }catch(e){}
  return {score, level, next, pct: Math.max(0, Math.min(100, Math.round((score - from) / (next - from) * 100))), owned: c.owned, total: c.total, brambles, bramblesTotal, achv, achvTotal, ready};
}
function collectionScoreBarHTML(){
  const c = collectionScoreInfo();
  return `<div class="cx-score" role="group" aria-label="${escapeAttr(TX('ui.score-title'))}"><span class="cx-score-ico" aria-hidden="true">📚</span>
    <div class="cx-score-main"><span class="cx-score-k">${escapeHtml(TX('ui.score-title'))}</span><span class="cx-score-n"><b>${c.score}</b> ${collNextHTML(c)}</span>
      <span class="pf-tile-bar"><span style="width:${c.pct}%"></span></span><small>${escapeHtml(TX('ui.score-sub'))}</small></div>
    <ul class="cx-score-facts"><li>🗂️ ${escapeHtml(TX('ui.score-cards', {n: c.owned, total: c.total}))}</li><li>🏰 ${escapeHtml(TX('ui.score-brambles', {n: c.brambles, total: c.bramblesTotal}))}</li>
      <li><button type="button" class="cx-score-achv" data-goachv>🏆 ${escapeHtml(TX('ui.score-achievements', {n: c.achv, total: c.achvTotal}))}${c.ready ? ` · <em>${escapeHtml(TX('ui.score-ready', {n: c.ready}))}</em>` : ''}</button></li></ul></div>`;
}
function wireCollectionScoreBar(root){ const b = root.querySelector('[data-goachv]'); if(b) b.addEventListener('click', ()=> switchTab('achievements')); }
function res4TrailDaysLeft(now){ now = now || new Date(); const next = new Date(now.getFullYear(), now.getMonth() + 1, 1); return Math.max(1, Math.ceil((next - now) / 86400000)); }
function res4TrailEarn(st, n, why, vars){
  if(!(n > 0)) return; const before = res4TrailTier(st.pts);
  st.pts += n; st.log = [{n, why, vars: vars || null, t: Date.now()}].concat(st.log || []).slice(0, 8); res4TrailSave(st);
  const after = res4TrailTier(st.pts);
  if(after > before) setTimeout(()=>{ try{ showToast('🚐 ' + TX('ui.res4-tr-reached', {n: after}), 'ok'); }catch(e){} }, 900);
  try{ res4TrailRefreshBadges(); }catch(e){}
}
function res4TrailOnWeeklyTier(idx){
  const st = res4TrailState(); if(st.weekTiers.includes(idx)) return; st.weekTiers.push(idx); res4TrailEarn(st, TRAIL_WEEK_TIER_PTS[idx] || 0, 'ui.res4-why-week', {n: idx + 1});
}
function res4TrailChallengeProgress(c, q){ q = q || loadQuestState(); return Math.min(c.goal, (q.weekly || {})[c.counter] || 0); }
function res4TrailPayChallenges(st, q){
  q = q || loadQuestState();
  (st.ch || []).forEach(id=>{ const c = TRAIL_CHALLENGES.find(x=> x.id === id); if(!c || st.chPaid.includes(id) || res4TrailChallengeProgress(c, q) < c.goal) return;
    st.chPaid.push(id); res4TrailEarn(st, TRAIL_CH_POINTS, 'ui.res4-why-ch', {name: res4TrailChallengeLabel(c)}); });
}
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
function res4TrailClaim(t){
  const st = res4TrailState(); if(t > res4TrailTier(st.pts) || st.claimed.includes(t)) return null;
  st.claimed.push(t); res4TrailSave(st); const cur = res4TrailGrantTier(t, st); try{ res4TrailRefreshBadges(); }catch(e){} return cur;
}
function res4TrailPickHTML(st, reached){
  const t = res4TrailPick; if(!t) return `<p class="tr-pick-hint">${escapeHtml(TX('ui.res4-tr-pick-hint'))}</p>`;
  const parts = res4TrailRewardParts(TRAIL_FREE[t - 1] || {}), got = st.claimed.includes(t), ready = t <= reached && !got, need = t * TRAIL_TIER_COST - st.pts;
  return `<div class="tr-pick"><b>${escapeHtml(TX('ui.res4-tr-tier', {n: t}))}</b><span class="tr-pick-rw">${parts.map(p=> `<span><i aria-hidden="true">${p.icon}</i> ${escapeHtml(p.name)}</span>`).join('')}</span>
    ${got ? `<span class="tr-pick-state">✓ ${escapeHtml(TX('ui.res4-tr-got'))}</span>` : ready ? `<button type="button" class="btn primary small" data-tr-claim="${t}">🎁 ${escapeHtml(TX('ui.res4-tr-claim'))}</button>` : `<span class="tr-pick-state">🏷️ ${escapeHtml(TX('ui.res4-tr-need', {n: need}))}</span>`}
    <span class="tr-pick-prem">🔒 ${TRAIL_PREMIUM[t - 1] || ''} ${escapeHtml(TX('ui.res4-tr-premium'))}</span></div>`;
}
async function ui17CloudReset(client, uid){
  const failed = [];
  if(!client || !uid) return failed;
  const run = async (label, q)=>{ try{ const r = await q; if(r && r.error) failed.push(label); }catch(e){ failed.push(label); } };
  const now = new Date().toISOString();
  await Promise.all([
    run('player_card_unlocks', client.from('player_card_unlocks').delete().eq('profile_id', uid)),
    run('player_decks', client.from('player_decks').delete().eq('profile_id', uid)),
    run('match_history', client.from('match_history').delete().eq('profile_id', uid)),
    run('player_currencies', client.from('player_currencies').update(Object.assign({}, UI17_NEW_CURRENCIES, {raid_points_updated_at: now, updated_at: now})).eq('profile_id', uid)),
    run('profiles', client.from('profiles').update({display_name: 'Woodland Warrior'}).eq('id', uid)),
    run('player_progress', client.from('player_progress').update({data: {bw_progress_shrink_ok: '1'}, updated_at: now}).eq('profile_id', uid)),
  ]);
  try{ await client.from('player_currencies').update({raid_shards: {}}).eq('profile_id', uid); }catch(e){}
  try{ await client.from('player_currencies').update({blossoms: 0}).eq('profile_id', uid); }catch(e){}
  return failed;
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
function relTime(iso){
  if(!iso) return 'a while ago';
  const s = Math.max(0, (Date.now() - new Date(iso).getTime())/1000);
  if(s<90) return 'just now'; if(s<3600) return Math.round(s/60)+'m ago'; if(s<86400) return Math.round(s/3600)+'h ago';
  return Math.round(s/86400)+'d ago';
}
function friendsListHTML(){
  if(Social.listError) return netErrorHTML(TX('net.friends-list-failed'), 'friendsList', ()=>{ socialRefresh(); });
  const b = socialBuckets();
  const sec = (title, items, kind, empty)=> items.length || empty ? `<section class="fr-section"><h3>${title}${items.length?` <span class="fr-count">${items.length}</span>`:''}</h3>${items.length ? items.map(i=>friendRowHTML(i, kind)).join('') : `<p class="fr-empty">${empty}</p>`}</section>` : '';
  return sec('Requests', b.incoming, 'incoming', '')
    + sec('Friends', b.friends, 'friend', 'No friends yet — share your friend code or search for a player above.')
    + sec('Sent', b.outgoing, 'outgoing', '')
    + sec('Blocked', b.blocked, 'blocked', '');
}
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
function liveBattleModes(){ return Registry.battleModes().filter(m=> m.live!==false); }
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
function pollMyInvite(){
  clearTimeout(myInvitePoll);
  const inv = Social.outgoingInvite; if(!inv || !sbClient) return;
  myInvitePoll = setTimeout(async ()=>{
    try{ const { data } = await sbClient.from('match_invites').select('*').eq('id', inv.id).maybeSingle(); if(data) await onMyInviteUpdated(data); }catch(e){}
    if(Social.outgoingInvite && Social.outgoingInvite.id===inv.id) pollMyInvite();
  }, 4000);
}
function priceHTML(price, cur){ const c = CURRENCY_META[cur] || {}; return `<span class="mk-price" title="${escapeAttr(c.label||cur)}">${c.glyph||''} ${price}</span>`; }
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
function marketErrText(err){
  const raw = String((err && (err.message || err.details)) || '');
  if(/you do not own this card/i.test(raw)) return 'The market can’t see this card in your saved collection yet. Wait a moment for it to sync, then try again.';
  if(/not enough leaves/i.test(raw)) return 'The market says you don’t have enough Leaves saved. Wait a moment for your balance to sync, then try again.';
  if(/price out of range/i.test(raw)) return 'Pick a price from 1 to 100,000.';
  if(/sign in required|not authenticated/i.test(raw)) return 'Sign in to use the Flea Market.';
  return socialErrText(err);
}
function marketCreateListing(args, uid){
  if(marketEscrowOff) return rpcV2('create_listing', args);
  return sbClient.rpc('create_listing_v3', Object.assign({p_copy: uid || null}, args)).then(r=>{
    if(r.error && rpcMissing(r.error)){ marketEscrowOff = true; return rpcV2('create_listing', args); } return r; });
}
function marketEscrowOf(row){ const e = row && row.escrow; return e && typeof e === 'object' && typeof e.u === 'string' && /^[\w-]{1,40}$/.test(e.u) ? e : null; }
function marketTakeCopy(id, esc, n0, h0){
  const a = myCardCopies[id] || (myCardCopies[id] = []), fresh = a.slice(n0);
  if(h0 != null){ const held = loadPitchHeld(); if(held.length > h0){ held.splice(h0); try{ localStorage.setItem(PITCH_HELD_KEY, JSON.stringify(held)); }catch(e){} } }
  if(a.some(c=> c && c.uid === esc.u)) fresh.forEach(c=> a.splice(a.indexOf(c), 1));
  else if(fresh.length) marketCopyFrom(id, esc, fresh[0]);
  else a.push(marketCopyFrom(id, esc));
  if(!myUnlockedCardIds.has(id)){ myUnlockedCardIds.add(id); saveUnlockedCardIds(); }
  saveCardCopies();
}
function marketCopiesBack(rows){
  const ids = (rows || []).filter(l=> l && l.status === 'expired' && marketEscrowOf(l) && !marketBackSeen.has(l.id)).map(l=>{ marketBackSeen.add(l.id); return l.card_id; });
  if(ids.length) try{ sync2ReadBeforeSpend(Array.from(new Set(ids))); }catch(e){}
}
function marketMineHTML(){
  if(!isSignedIn()) return '<p class="fr-empty">Sign in to see your listings.</p>';
  if(Market.error || Market.mineError) return netErrorHTML(Market.error || TX('net.market-mine-failed'), 'marketMine', marketRetry);
  const mine = Market.mine||[];
  if(!mine.length) return '<p class="fr-empty">You haven’t listed anything yet.</p>';
  const label = {active:'For sale', sold:'Sold', cancelled:'Cancelled', expired: TX('ui.secrev3-expired')  };
  return mine.map(l=>{ const d = Registry.card(l.card_id) || {name:l.card_id, icon:'❔'};
    return `<div class="fr-row"><div class="fr-avatar">${cardIcoHTML(d)}</div><div class="fr-main"><div class="fr-name">${escapeHtml(d.name)}${l.foil?' ✨':''}</div><div class="fr-sub">${label[l.status]||l.status} · ${priceHTML(l.price, l.currency)}${l.status==='sold'?' · '+relTime(l.sold_at):''}</div></div>
      <div class="fr-actions">${l.status==='active'?`<button type="button" class="btn small" data-mk-cancel="${l.id}">Cancel</button>`:''}</div></div>`; }).join('');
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
function renderMarketInto(body){
  body.innerHTML = `<div class="panel mk-panel">
    <div class="mk-tabs tk-seg" role="tablist">
      ${[['browse','🛍️ Browse'],['sell','🏷️ Sell'],['mine','📋 My listings']].map(([k,l])=>`<button type="button" class="tk-speed-btn ${Market.tab===k?'is-on':''}" role="tab" aria-selected="${Market.tab===k}" data-mk-tab="${k}">${l}</button>`).join('')}
    </div>
    ${Market.tab==='browse' ? `<div class="mk-filters">
      <input data-text-filter autocomplete="off" type="search" id="mkQ" placeholder="Search cards…" value="${escapeAttr(Market.q)}" aria-label="Search cards">
      <select id="mkRarity" aria-label="Rarity"><option value="">All rarities</option>${Registry.rarities().map(r=>`<option value="${escapeAttr(r.key)}" ${Market.rarity===r.key?'selected':''}>${escapeHtml(r.label)}</option>`).join('')}</select>
      <select id="mkSort" aria-label="Sort"><option value="cheap" ${Market.sort==='cheap'?'selected':''}>Cheapest first</option><option value="dear" ${Market.sort==='dear'?'selected':''}>Priciest first</option><option value="new" ${Market.sort==='new'?'selected':''}>Newest first</option></select>
    </div><div id="mkBody">${marketBrowseHTML()}</div>` : Market.tab==='sell' ? `<div id="mkBody">${marketSellHTML()}</div>` : `<div id="mkBody">${marketMineHTML()}</div>`}
  </div>`;
  body.onclick = async e=>{
    const t = e.target.closest('button'); if(!t) return;
    if(t.dataset.mkTab){ Market.tab = t.dataset.mkTab; renderMarketInto(body); return; }
    if(t.id==='mkSignIn'){ requireSignIn('to use the Flea Market', ()=>{ renderFleaMarket(); }); return; }
    if(t.dataset.mkBuy){
      if(!isSignedIn()){ requireSignIn('to buy from the Flea Market', ()=>{ renderFleaMarket(); }); return; }
      const l = (Market.listings||[]).find(x=>x.id===t.dataset.mkBuy); if(!l) return;
      const d = Registry.card(l.card_id);
      if((myCurrencies[l.currency]||0) < l.price){ showToast((TX('toast.not-enough') + ' ')+((CURRENCY_META[l.currency]||{}).label||l.currency)+'.', 'error'); return; }
      if(!(await bwAsk(TX('dialog.buy-for', {v1: d?d.name:'this card', price: l.price, v3: (CURRENCY_META[l.currency]||{}).label||''})))) return;
      t.disabled = true;
      try{
        const buy = ()=> walletBooked(()=> rpcV2('buy_listing', {p_id: l.id}), r=> !r.error);
        let { data, error } = await buy();
        if(error && /not enough leaves/i.test(String(error.message||''))) ({ data, error } = await buy());
        if(error) throw error;
        marketGrantBought(l, data);
        showToast(TX('toast.bought-it-s-in-your-nest', {v1: d?d.name:'a card'}), 'ok');
        await marketLoad(); renderMarketInto(body); { const row = document.getElementById('shopCurrencyRow'); if(row) row.innerHTML = shopCurrencyRowInnerHTML(); }
      }catch(err){ t.disabled = false; showToast(marketErrText(err), 'error'); await marketLoad(); renderMarketInto(body); }
      return;
    }
    if(t.dataset.mkCancel){
      t.disabled = true;
      try{
        const { data, error } = await sbClient.rpc('cancel_listing', {p_id: t.dataset.mkCancel}); if(error) throw error;
        if(!myCardCopies[data.card_id]) myCardCopies[data.card_id] = [];
        const esc = marketEscrowOf(data);
        if(esc) marketTakeCopy(data.card_id, esc, myCardCopies[data.card_id].length); else { myCardCopies[data.card_id].push({foil: !!data.foil}); saveCardCopies(); }
        showToast(TX('toast.listing-cancelled-the-card-is-back'));
        await marketLoad(); renderMarketInto(body);
      }catch(err){ t.disabled = false; showToast(socialErrText(err), 'error'); }
    }
  };
  const q = document.getElementById('mkQ'); if(q) q.oninput = ()=>{ Market.q = q.value; uiStickySave('market', {q: Market.q}); document.getElementById('mkBody').innerHTML = marketBrowseHTML(); };
  const r = document.getElementById('mkRarity'); if(r) r.onchange = ()=>{ Market.rarity = r.value; uiStickySave('market', {rarity: Market.rarity}); document.getElementById('mkBody').innerHTML = marketBrowseHTML(); };
  const so = document.getElementById('mkSort'); if(so) so.onchange = async ()=>{ Market.sort = so.value; uiStickySave('market', {sort: Market.sort}); await marketLoad(); renderMarketInto(body); };
  const card = document.getElementById('mkSellCard'); if(card) card.onchange = ()=>{ Market.sellId = card.value; renderMarketInto(body); };
  const price = document.getElementById('mkSellPrice'); if(price) price.oninput = ()=>{ Market.sellPrice = Math.max(1, Math.floor(Number(price.value)||1)); const n = document.getElementById('mkNet'); if(n) n.firstChild && (n.textContent = `You’ll receive ${marketNet(Market.sellPrice)} after the ${Math.round(MARKET_FEE*100)}% market fee. The card leaves your collection while it’s listed; cancel any time to get it back.`); };
  const cur = document.getElementById('mkSellCur'); if(cur) cur.onchange = ()=>{ Market.sellCurrency = cur.value; };
  const form = document.getElementById('mkSellForm');
  if(form) form.onsubmit = async e=>{
    e.preventDefault();
    const id = Market.sellId; const copies = myCardCopies[id]||[]; if(copies.length < 2) return;
    const idx = marketSellIdx(id); if(idx < 0) return; const uid = copies[idx].uid, foil = !!copies[idx].foil;
    const btn = form.querySelector('button[type=submit]'); btn.disabled = true;
    try{
      const args = {p_card: id, p_foil: foil, p_price: Market.sellPrice, p_currency: Market.sellCurrency};
      let { error } = await marketCreateListing(args, uid);
      if(error && /you do not own this card/i.test(String(error.message||''))){ net1CardSent().delete(id);   await cloudPushCardLevels(); ({ error } = await marketCreateListing(args, uid)); }
      if(error) throw error;
      myCardCopies[id] = (myCardCopies[id]||[]).filter((c, i)=> uid ? !c || c.uid !== uid : i !== idx); saveCardCopies();
      showToast(TX('toast.listed-for', {v1: Registry.card(id).name, sellPrice: Market.sellPrice}), 'ok');
      Market.tab = 'mine'; await marketLoad(); renderMarketInto(body);
    }catch(err){ btn.disabled = false; showToast(marketErrText(err), 'error'); }
  };
}
async function setGameLanguage(code){
  if(!I18nM) return;
  const got = await I18nM.set(code);
  document.querySelectorAll('select.lang-select').forEach(s=> s.value = got);
  try{ if(!matchState) switchTab(currentTab); else I18nM.translateNow(); }catch(e){}
  if(got !== code) showToast(TX('toast.that-language-isn-t-available-yet'));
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
function syncCaveScreen(){
  const canvas = document.getElementById('conquestCanvas');
  const on = !!(canvas && canvas.isConnected && canvas.querySelector(':scope > .cave-dark') && typeof currentTab !== 'undefined' && currentTab === 'play' && !matchState);
  if(!on) caveScreenOff();
  return on;
}
function caveLampBaseR(){ const m = CONQUEST_MAPS.find(x=> x.id === conquestSelectedMap); return (m && mapBlotsOut(m) && caveMapCleared(m)) ? 195 : 150; }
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
function pickCustomSpeechLine(defId, triggerKey){
  if(defId==null || !triggerKey) return null;
  const def = getCardDefs()[defId];
  const slots = def && def.speeches && def.speeches[triggerKey];
  if(!Array.isArray(slots)) return null;
  const filled = slots.filter(s=> s && s.trim());
  if(!filled.length) return null;
  if(Math.random() > CUSTOM_SPEECH_CHANCE) return null;
  return filled[Math.floor(Math.random()*filled.length)];
}
function setVoiceLinesMode(v){ try{ localStorage.setItem(VOICE_LINES_KEY, v); }catch(e){} }
function barkDrain(){
  if(Date.now() < barkBusyUntil || !barkQueue.length) return;
  const item = barkQueue.shift(); if(Date.now() - item.at > 4000) return barkDrain();
  barkShow(item);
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
  try{ barkSay(text, barkVoiceFor(d), d); }catch(e){}
  return true;
}
function mountDragGhost(ghost, srcEl){
  const chain = []; let a = srcEl && srcEl.parentElement;
  while(a && a !== document.body && a !== document.documentElement){ chain.unshift(a); a = a.parentElement; }
  let top = null, cur = null;
  chain.forEach(anc=>{ const w = document.createElement(anc.tagName === 'BUTTON' ? 'div' : anc.tagName.toLowerCase() === 'section' ? 'div' : 'div');
    w.className = anc.className && typeof anc.className === 'string' ? anc.className : '';
    const st = anc.getAttribute('style'); if(st) w.setAttribute('style', st);
    w.style.display = 'contents'; w.setAttribute('aria-hidden', 'true'); w.classList.add('drag-ghost-host');
    if(cur) cur.appendChild(w); else top = w; cur = w; });
  if(cur){ cur.appendChild(ghost); document.body.appendChild(top); ghost.__host = top; }
  else document.body.appendChild(ghost);
  return ghost;
}
function rankLabel(kind){ return rankText(BramblewoodRank.shown(rankState(kind))); }
function rankSeek(kind){ const st = rankState(kind); return st.pts != null ? st.pts : BramblewoodRank.placementNext(st).pts; }
async function rankCall(fn, args){
  try{ const {data, error} = await Promise.race([sbClient.rpc(fn, args), new Promise(r=> setTimeout(r, 15000, {error: {message: 'timeout'}}))]); if(!error) return data || {}; if(rpcMissing(error)) rankMissing = true; return {err: error}; }
  catch(e){ return {err: e}; }
}
function rankOpen(kind, id, opponent, wins){
  const ref = rankRef(id), was = rankLoad().open[kind]; if(!ref || was && was.ref === ref && was.how === 'open') return Promise.resolve();
  return rankStarts[ref] || (rankStarts[ref] = rankLine(kind, ()=> rankOpenNow(kind, ref, opponent, wins).catch(()=>{}).then(()=>{ delete rankStarts[ref]; rankEnded.delete(ref); })));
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
function rankOut(kind, st0, st1, r){
  const RK = BramblewoodRank, small = sh=>{ const lv = rankLv(sh); return lv ? {lv, tier: sh.tier, step: sh.step || null, soft: !!sh.soft, top: !!sh.top} : {lv: 0, n: sh.count, max: sh.need, final: !!sh.final}; };
  const out = {b: small(RK.shown(st0)), a: small(RK.shown(st1)), best: st0.best | 0}; if(r.delta == null || !out.b.lv || !out.a.lv) return out;
  const n = v=> Math.round(Number(v) || 0), d = n(st1.pts) - n(st0.pts), climb = n(r.drift), bonus = n(r.bonus), guard = n(r.delta - (r.elo + r.drift + r.bonus)), res = d - climb - bonus - guard;
  out.d = d; out.why = [[kind === 'expedition' ? 'run' : r.elo >= 0 ? 'win' : 'loss', res], [climb >= 0 ? 'climb' : 'high', climb], ['bonus', bonus], [guard < 0 ? 'cap' : 'guard', guard]].filter((x, i)=> i === 0 || x[1]);
  return out;
}
function rankMoment(o){
  const a = o && o.a, b = o && o.b; if(!a || !a.lv) return; const step = x=> x.lv * 20 + (x.step || 0); if(b.lv && step(a) <= step(b)) return;
  const as = x=> ({tierIndex: Math.max(0, x.lv - 1), sub: x.step || 0, subs: 10, tier: x.lv ? rankText(x).replace(/ \d+$/, '') : '?', label: rankText(x)});
  dopaRankNote(as(b), as(a), a.lv > Math.max(o.best, b.lv));
}
function rankRowsHTML(rows){
  if(!rows.length) return `<div class="empty-hint">${escapeHtml(TX('ui.rank2-empty'))}</div>`;
  const li = p=>{ const sh = p.shown || {}, t = rankText(sh, sh.top ? p.n : 0); return `<li class="${p.me ? 'is-me' : ''}"><em>${p.n <= 3 ? ['🥇','🥈','🥉'][p.n - 1] : p.n}</em>${rankHex(sh.lv, t)}<span translate="no">${escapeHtml(p.name || 'Woodland Warrior')}</span><b>${Number(p.pts) || 0}</b></li>`; };
  return `<ol class="uwr-podium">${rows.slice(0, 3).map(li).join('')}</ol><ol class="uwr-list" start="4">${rows.slice(3).map(li).join('')}</ol>`;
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
function rankWaitOnce(kind){
  if(rankWaitT || rankWaited) return;
  rankWaitT = setTimeout(()=>{ rankWaitT = null; rankWaited = true; if(!sbClient && isSignedIn()) rankHomeErr[kind] = true; if(currentTab === 'ranking') renderRanking(); }, 2500);
}
function expWhoText(f){ return TX('ui.ex-who-' + (/^skill:/.test(f) ? f.slice(6) : f)); }
function expFxLines(fx){
  const live = expeditionLoad().run; fx = BramblewoodRogue.fxOf(live && !live.over ? live : {loop: BramblewoodRogue.LOOP_V}, fx);
  const out = [], n = k=> Number(fx[k]) || 0, say = (k, v)=> out.push(TX('ui.ex-fx-' + k, {n: v}));
  ['hp', 'heal', 'shells'].forEach(k=>{ if(n(k)) say(k, n(k)); }); if(n('floor')) say('floor', -n('floor'));
  if(n('off')) out.push(TX('ui.exs-off', {n: n('off')}));
  ['lvRand', 'lvAll', 'twin', 'picks', 'price', 'winShells', 'winHeal', 'skip', 'rest', 'options', 'arm', 'sh', 'lumber', 'draw', 'foeHp', 'foeHand'].forEach(k=>{ if(n(k)) say(k, n(k)); });
  if(n('addCard')) out.push(TX('ui.ex-fx-addCard')); if(n('scout')) out.push(TX(live && !live.over && !BramblewoodRogue.isLoop(live) ? 'ui.ex-r-oldmap-d' : 'ui.exs-scout'));
  if(fx.phase) out.push(TX(fx.phase === 'night' ? 'ui.ex-fx-night' : 'ui.ex-fx-day')); ['clear', 'calm', 'tide'].forEach(k=>{ if(fx[k]) out.push(TX('ui.ex-fx-' + k)); });
  [].concat(fx.fk || []).forEach(k=> out.push(TX('ui.fk-' + BramblewoodRogue.fkId(k))));
  const m = fx.army; if(m){ const who = expWhoText(m.f);
    if(m.atk && m.hp) out.push(TX('ui.ex-fx-army-ah', {who, n: m.atk, v: m.hp})); else if(m.atk) out.push(TX('ui.ex-fx-army-a', {who, n: m.atk})); else if(m.hp) out.push(TX('ui.ex-fx-army-h', {who, n: m.hp}));
    Object.keys(m.add || {}).forEach(k=> out.push(TX('ui.ex-fx-army-k', {who, skill: expSkillText(k, m.add[k])}))); }
  return out;
}
function expTwistInfo(id){ const fx = BramblewoodRogue.TWISTS[id] || {}; return {icon: EXP_TWIST_ICON[id] || '🧭', name: TX('ui.ex-op-' + id), lines: expFxLines(fx)}; }
function expLegend(on){ const m = document.querySelector('.ex8-map, .ex-board'); if(m) m.classList.toggle('show', on == null ? !m.classList.contains('show') : on); }
function expeditionBack(){ const body = document.getElementById('playSubBody'); if(!body) return false; if(expSceneEnd) return expSceneEnd(), true;
  if(expView === 'front'){ homeGo('home'); return true; }
  if(expView === 'play' && expMapOpen && (((expeditionLoad().run || {}).pending) || {}).k === 'shop') expMapOpen = false; else { expView = expView === 'card' ? 'profile' : 'front'; expSelect = null; expArmyOpen = false; }
  renderExpeditionSubTab(body); return true; }
__bwLateIn.appl03=1;
