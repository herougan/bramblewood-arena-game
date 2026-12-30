
function chargeToText(c){ const cp = chargeParts(c); if(!cp || !cp.act) return ''; const a = cp.act; return [cp.n + ',', a.do, a.amount, a.who, a.sub].filter(x=> x != null && x !== '').join(' '); }
function parseChargeText(v){ const m = String(v||'').trim().match(/^(\d+)\s*[,:\-]?\s*(.*)$/); if(!m) return null; const toks = m[2].split(/[\s,]+/).filter(Boolean); if(!toks.length) return null;
  const ad = (typeof ACTION_DEFS !== 'undefined' ? ACTION_DEFS : []).find(a=> a.key.toLowerCase() === toks[0].toLowerCase() || String(a.label||'').toLowerCase() === toks[0].toLowerCase()); if(!ad) return null;
  const act = {do: ad.key}; toks.slice(1).forEach(t=>{ const lt = t.toLowerCase(); if(/^-?\d+$/.test(t)) act.amount = Number(t); else if(['self','ally','enemy','kin','any'].includes(lt)) act.who = lt;   else if(['adjacent','random','furthest','all'].includes(lt)) act.sub = lt; else if(['attack','health'].includes(lt)) act.amount = lt; });
  return {n: Math.max(1, Number(m[1])||1), do: act}; }
function bloomCopyToText(bc){ bc = bc || {}; const w = (Array.isArray(bc.when) ? bc.when : [bc.when]).filter(Boolean).map(k=> k === 'kill' ? 'Kill' : k === 'poisonkill' ? 'Poison kill'   : k === 'death' ? 'Death'   : (BLOOM_COND_NAMES[k] || k)); const L = Math.max(0, Math.round(Number(bc.lumber) || 0));
  return (w.join(bc.mode === 'or' ? ' or ' : ' & ')) + (L ? ` + ${L} Lumber` : ''); }
function bloom2Value(v){ const b = parseBloomCopyText(v) || {}, w = (Array.isArray(b.when) ? b.when : [b.when]).filter(Boolean).map(x=> String(x).toLowerCase().replace(/\s+/g, ''));
  return {when: w, mode: b.mode === 'or' ? 'or' : 'and', lumber: Math.max(0, Math.round(Number(b.lumber) || 0))}; }
function transformPresetName(k){ return k === 'lycanthropy' ? TX('ui.tf-lycanthropy') : (TRANSFORM_GAIN_APP[k] ? TX('ui.tf-' + k) : (k || '')); }
function transformFromVals(v){ if(v && typeof v === 'object' && !Array.isArray(v)) return (v.gain || TRANSFORM_GAIN_APP[v.name]) ? v : null;
  const [name, cond, g] = Array.isArray(v) ? v : ['', '', v], gain = parseGrantText(g); if(!Object.keys(gain).length && !TRANSFORM_GAIN_APP[name]) return null;
  const nm = TRANSFORM_PRESETS_APP[name] ? name : '', c = String(cond || '').toLowerCase().replace(/\s+/g, '') || (nm ? TRANSFORM_PRESETS_APP[nm] : 'night');
  const out = {when: [c]}; if(Object.keys(gain).length) out.gain = gain; if(nm) out.name = nm; return out; }
function grantBraceText(g){ g = g || {}; const st = (g.attack || g.health) ? [`+${Number(g.attack)||0}/+${Number(g.health)||0}`] : [];
  return '{' + st.concat(Object.entries(g).filter(([k])=> k !== 'attack' && k !== 'health').map(([k, v])=>{ const pd = PASSIVE_DEFS.find(p=> p.key===k); return `${pd ? pd.label : k}${v === true ? '' : ' ' + v}`; })).join(', ') + '}'; }
function espritWhoOf(v, e){ return (Array.isArray(v) && v[2] === 'any') || (e && e.espritWho === 'any') ? 'any' : 'kin'; }
function eng23CrepText(v){ const [da, dh, na, nh] = eng23CrepVals(v);
  if(da === na && dh === nh) return TX('ui.sk-crepuscular', {a: da, h: dh});
  if(!(da || dh)) return TX('ui.eng23-crep-night-only', {a: na, h: nh});
  return TX('ui.eng23-crep-parts', {da, dh, na, nh}); }
function giHunterParts(v, e){ const vs = e && e.hunter ? e.hunterVs : (Array.isArray(v) ? v[0] : null), n = e && e.hunter ? numOr(e.hunter, 1) : (Array.isArray(v) ? numOr(v[1], 1) : 1);
  return {vs: GI_HUNTER_VS.includes(vs) ? vs : 'weak', n}; }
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
function en8Mystery(def, k){ return !!(def && Array.isArray(def.mysterySkills) && def.mysterySkills.includes(k)) && (!SKILL_REVEAL_MAP[k] || skillHiddenNow(k)); }
function eng27UnfortifyText(v){ const p = eng27UnfortifyParts(v); return [p.vulnerable ? TX('ui.eng27-fp-vulnerable', {n: p.vulnerable}) : '', p.health ? TX('ui.eng27-fp-minus-health', {n: p.health}) : ''].filter(Boolean).join(', '); }
function e22ResOf(e){ const r = e && typeof e.deliveryRes === 'string' ? e.deliveryRes.toLowerCase().replace(/s$/, '') : 'lumber'; return E22_RES.includes(r) ? r : 'lumber'; }
function eng27GrantOf(v){ if(v && typeof v === 'object' && v.skills) return v; const t = String(v || ''); const m = /(?:^|,)\s*(\d+)\s*$/.exec(t);
  const skills = parseGrantText(m ? t.slice(0, m.index) : t); return Object.keys(skills).length ? {skills, n: m ? Number(m[1]) : 2} : null; }
function eng50GrantText(t){ const k = t && t.skill; if(!k) return ''; const p = PASSIVE_DEFS.find(x=> x.key === k), v = t[k];
  return ((p && p.label) || k) + (typeof v === 'number' && v > 0 && !(p && p.kind === 'boolean') ? ' ' + v : ''); }
function eng30NOf(v){ const n = Math.round(Number(v)); return v === true || !(n > 0) ? 1 : n; }
function pvpStrangerLevel(ghost, myBR){
  if(!ghost || !ghost.deck) return null; const at1 = deckLevelFrom(ghost.deck, ()=> 1, ghost.leaders || []); if(!(at1 > 0) || !(myBR > 0)) return null;
  return Math.max(1, Math.min(10, Math.round((1 + (myBR / at1 - 1) / 0.31) * 100) / 100)); }
function pvpLevelStranger(ghost, myBR){ const L = pvpStrangerLevel(ghost, myBR); if(L == null) return ghost;
  let deck = ghost.deck; try{ deck = levelledEnemyDeck({key: 'pvp', leaders: (ghost.leaders || []).slice(), enemyLevel: L, levelCap: 10}, ghost.deck); }catch(e){ deck = ghost.deck; }
  return Object.assign({}, ghost, {deck, pvpLevel: L, deckAtLevel1: ghost.deck}); }
function kinglyOfApp(e){ const g = e && e.kinglyGrant; return g && typeof g === 'object' && Object.keys(g).length ? g : KINGLY_DEFAULT_APP; }
function liegeOfApp(e){ const g = e && e.liegeGrant; return g && typeof g === 'object' && Object.keys(g).length ? g : LIEGE_DEFAULT_APP; }
function eng25TribeOf(v){ return typeof v === 'string' && v.trim() ? v.trim() : 'Bee'; }
function dmgWord(t){ return t && t !== 'physical' ? (DMG_LABEL[t] || t).toLowerCase() + ' ' : ''; }
function roadNever(r){ return ROAD_NEVER.includes(ROAD_RARITY_STEPS[roadRarityStep(r)]); }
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
function swarmSkillText(v, n){ return Array.isArray(v) && v.length && String(v[0]).startsWith('skill:') ? TX('ui.swarm-skill', {n: n || 1, skill: v.map(swarmWhat).join(' / ')}) : ''; }
function engsk1208CarrionText(v, e){ const a = e && e.carrionDo && typeof e.carrionDo === 'object' && e.carrionDo.do ? e.carrionDo : null;
  return a ? TX('ui.sk-carrion-do', {action: (triggerDetailText(Object.assign({}, a, {on:'onAnyDeath'})) || a.do).replace(/\.$/, '')}) : TX('ui.sk-carrion', {n: numOr(v, 1)}); }
function sknew1TokText(k, v, e){ const n = e && e[k] ? numOr(e[k], 1) : (Array.isArray(v) ? numOr(v[1], 1) : numOr(v, 1)); return TX('ui.sknew1-tok-' + k, {who: sknew1WhoText(k, sknew1Who(k, e, v)), n}); }
function sknew1LogText(ev, nm){
  if(!ev || ev.type !== 'statusFx') return null;
  if(ev.kind === 'haste') return {cls:'', text:TX('ui.sknew1-log-haste', {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.amount||1})};
  if(ev.kind === 'temper' || ev.kind === 'sharpen') return {cls:'', text:TX('ui.sknew1-log-' + ev.kind, {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.total||ev.amount||1})};
  if(ev.kind === 'endurance') return {cls:'heal', text:TX('ui.sknew1-log-endurance', {name: nm(ev.targetDefId)})};
  if(ev.kind === 'hibernateWake') return {cls:'heal', text:TX('ui.sknew1-log-hib-wake', {name: nm(ev.targetDefId)})};
  return null; }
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
function darkMissLine(liveCard){
  const m = typeof matchState !== 'undefined' ? matchState : null; if(!liveCard || !m || m.over || !m.engine || !m.engine.darkMissOf || !m.players) return '';
  const lc = currentCardByUidSafe(liveCard.uid) || liveCard; let pid = null;
  [1, 2].forEach(p=>{ const pl = m.players[p]; if(pl && pl.row && [...pl.row.left, ...pl.row.center, ...pl.row.right].some(c=> c && c.uid === lc.uid)) pid = p; });
  if(pid == null) return '';
  const x = m.engine.darkMissOf(lc, pid, m.players); if(!(x > 0)) return '';
  return x >= 1 ? TX('ui.dark-miss-all') : TX('ui.dark-miss-share', {share: x >= 0.5 ? '1/2' : '1/4'});
}
function cheat2SoonReport(){ if(cheat2Mem.timer || typeof setTimeout !== 'function') return; cheat2Mem.timer = setTimeout(()=>{ cheat2Mem.timer = null; cheat2Report(); }, 20000); }
function ui27GoUpdate(serverBuild){
  const r = ui27UpdateRec(), tries = r && r.to === serverBuild ? (r.tries | 0) + 1 : 1;
  try{ sessionStorage.removeItem(VERSION_SEEN_KEY); sessionStorage.setItem(UI27_UPDATE_KEY, JSON.stringify({to: serverBuild, from: BUILD_ID, at: Date.now(), tries})); }catch(e){}
  const u = new URL(location.href); u.searchParams.set('v', serverBuild);
  let went = false; const go = ()=>{ if(went) return; went = true; try{ location.replace(u.toString()); }catch(e){ location.reload(); } };
  try{ fetch(location.pathname, {cache: 'reload', credentials: 'same-origin'}).then(go, go); setTimeout(go, 2500); }catch(e){ go(); }
}
function standardDeckOk(){ return deckTotal(loadStandardDeck())===DECK_SIZE; }
function ui23NoNumbers(a, b){ const A = String(a || '').split(/(\d+)/), B = String(b || '').split(/(\d+)/); if(A.length !== B.length) return String(a || '').replace(/\d+/g, 'N');
  return A.map((t, i)=> i % 2 && t !== B[i] ? 'N' : t).join(''); }
function easterEggSeen(id){ try{ return !!((myUnlockedCardIds && myUnlockedCardIds.has(id)) || (myCardCopies[id]||[]).length || seenCardIds().has(id)); }catch(e){ return false; } }
function easterEggMaskDef(d){ return {id:'ee-mask', name:'???', icon:'🥚', cost:0, wait:0, attack:0, health:0, effects:{}, archetypes:[], species:[], rarity:d.rarity, flavor:'', locked:true}; }
function packIndexReset(){ packIdxCache = null; }
function packMapRange(t){ const p = PACK_SCHEDULE.find(x=> x.pack === t); return p ? [p.from, p.to] : [0, -1]; }
function rw3List(k){ return [...new Set([].concat((rw3State.r || {})[k] || [], (rw3State.f || {})[k] || []))]; }
function conquestNodeLabel(mapId, nodeKey){
  const f = findConquestNode(mapId, nodeKey);
  const mi = mapNumberOf(mapId);
  return f ? `${skirmishCode(mapId, nodeKey)} · Map ${mi} · ${f.map.name} — ${f.node.name}` : `${mapId} / ${nodeKey}`;
}
function codexTierName(tier){ return CODEX_TIER_THEMES[tier-1] || `Further lands ${tier}`; }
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
function packTierName(t){ const id = Object.keys(PACK_TIER_POOL).find(k=> PACK_TIER_POOL[k] === t); const p = id && SHOP_PACKS_DEFAULT.find(x=> x.id === id); return p ? p.name : null; }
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
function net1OvrPlan(cache, list, build, now){
  if(!cache || cache.build !== build || !cache.rows || typeof cache.rows !== 'object' || !(now - (Number(cache.at) || 0) < NET1_OVR_CACHE_MAX_MS) || !Array.isArray(list)) return null;
  const keep = [], fetch = [];
  list.forEach(r=>{ const c = r && cache.rows[r.id]; if(c && c.updated_at === r.updated_at) keep.push(c); else if(r && typeof r.id === 'string') fetch.push(r.id); });
  return fetch.length > NET1_OVR_DELTA_MAX ? null : {keep, fetch};
}
async function cloudWriteCardOverride(id, row){
  if(!cloudCardAdmin || !sbClient) return false;
  try{
    const { error } = await sbClient.from('card_overrides').upsert(Object.assign({id, updated_at: nowIso(), updated_by: cloudUserId}, row));
    if(error) throw error;
    cloudOverrideIds.add(id);
    return true;
  }catch(e){
    showToast(TX('toast.couldn-t-publish-this-edit-saved', {v1: (e && e.message) || 'network error'}), 'error');
    return false;
  }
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
function en5StatusBadges(c, badges){ const on = String((c && (c.en5On != null ? c.en5On : c._en5On)) || '').split(',').filter(k=> EN5_STATE_KEYS[k] && !ENG25_STATE_CHIPS.has(k));
  on.forEach(k=> badges.push(`<span class="abadge en5-state" data-en5="${k}" title="${escapeAttr(TX('ui.en5-state-on-tip', {skill: TX('ui.skn-' + EN5_STATE_KEYS[k].tx)}))}">${EN5_STATE_KEYS[k].ico}</span>`)); }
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
    add('🫐', sk2Val(c, 'sk2Berries'), TX('ui.sk2-berries-tip', {n: sk2Val(c, 'sk2Berries'), b: SK2_UI.foragingBerries}));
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
function cardSeriesOf(d){
  if(!d) return '';
  if(d.series != null && d.series !== '') return /^\d+$/.test(String(d.series)) ? 'series' + d.series : String(d.series);
  if(isFactionPoolDef(d)) return 'factions';
  if(d.token || d.hero || d.test || d.cardType === 'materia' || isEasterEgg(d) || isUnattainable(d)) return '';
  return cardObtainMap(d) <= 40 ? 'series0' : '';
}
function codexAnimalOptionsHTML(defs){
  const n = {}; Object.values(defs).forEach(d=>{ if(!d || d.test || !d.animal) return; const g = animalGroupOf(d.animal); n[g] = (n[g] || 0) + 1; });
  return Object.keys(n).sort().map(g=> `<option value="${escapeAttr(g)}" ${codexFilter.animal===g?'selected':''}>${escapeHtml(animalCap(g))} (${n[g]})</option>`).join('');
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
function toggleCodexStats(){ codexStatsOpen = !codexStatsOpen; refreshCodexStats(); }
function setCodexStatsChart(v){ codexStatsChart = v; refreshCodexStats(); }
function setCodexLevelMode(m){ const v = m === 'best' ? 'best' : 'base'; try{ localStorage.setItem(CODEX_LEVEL_KEY, v); }catch(e){} return v; }
function wireCodexIconBar(body){
  const $ = id=> document.getElementById(id), lab = id=>{ const e = $(id); return e && e.closest('label'); };
  const n = ()=> codexNavIds.length;
  requestAnimationFrame(()=>{ const l = document.querySelector('.cx-ladder'); if(l) l.classList.toggle('has-more', l.scrollWidth > l.clientWidth + 2); });
  wireIconBar(body, {
    sort: ()=> filterSheet({title: TX('ui.uiux1b-sort'), n: n(), sections: [{nodes: [$('cxSort'), $('cxSortDir')]}]}),
    filters: ()=> { try{ track('filter_used', {screen: 'codex'}); }catch(e){} filterSheet({title: TX('ui.uiux1b-filters'), n: n(), onClear: codexClearFilters, sections: [
      {nodes: [$('cxArch'), $('cxAnimal'), $('cxPhylum'), $('cxRarity'), $('cxSeries'), $('cxSub'), $('cxMechLine')]},
      {nodes: [document.querySelector('#cxKindRow .ux-kind-chips')], cls: 'fs-kinds'}, {nodes: [$('cxSkillBtn'), $('cxSkillPanel')]}]}); },
    overflow: ()=> filterSheet({title: TX('ui.uiux1a-more'), n: n(), sections: [{nodes: [document.querySelector('#cxKindRow .ux-cx-level'), $('cxSeparate'), $('cxGroupBy'), lab('cxShowUnseen'), lab('cxFlatById'), $('cxViewMode'), lab('cxShowTest')]}]})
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
function wireCodexGrid(groupIds){
  const fresh = sel=> [...document.querySelectorAll('#codexGrid ' + sel)].filter(el=>{ if(el._cxw) return false; el._cxw = 1; return true; });
  fresh('.cx-edit-rewards').forEach(b=> b.addEventListener('click', e=>{ e.stopPropagation(); openNodeRewardsEditor(b.getAttribute('data-map'), b.getAttribute('data-node')); }));
  fresh('[data-cxpage]').forEach(b=> b.addEventListener('click', ()=>{ codexPage = +b.dataset.cxpage; renderCodexGrid(true); const g = document.getElementById('codexToolbar'); if(g) g.scrollIntoView({block:'start', behavior: reducedMotion() ? 'auto' : 'smooth'}); }));
  fresh('[data-getall]').forEach(b=> b.addEventListener('click', ()=>{ const list = groupIds[b.dataset.getall] || []; let n = 0; list.forEach(id=>{ try{ unlockCardForPlayer(id, 'admin'); n++; }catch(e){} }); noteSighted(list); showToast(TX('toast.card-added-to-your-collection', {n, s: n===1?'':'s'}), 'ok'); renderCodexGrid(true); }));
  fresh('.codexShopLink').forEach(shopLink=> shopLink.addEventListener('click', (e)=>{ e.preventDefault(); e.stopPropagation(); switchTab('shop'); }));
}
function codexWireGridClick(gridEl){
  if(gridEl._cxClick) return; gridEl._cxClick = true;
  gridEl.addEventListener('click', e=>{ if(Date.now() - codexSwipedAt < 400) return; const t = e.target && e.target.closest && e.target.closest('.card-tile'); if(t && gridEl.contains(t)) openCardDetail(t.getAttribute('data-defid'), {codex:true}); });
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
function cardBR(id, d){ try{ return Math.round(ratingWeightOf(d) * ratingLevelFactor(getCardLevel(id)) * 10) / 10; }catch(e){ return 0; } }
function cfSortOptionsHTML(sel, extra){
  return CF_SORTS.concat(extra || []).map(([k, key])=> `<option value="${k}" ${sel===k?'selected':''}>${escapeHtml(key())}</option>`).join('');
}
function cfDirLabel(dir){ return dir === 'asc' ? '↑ ' + TX('ui.tx-low-high') : '↓ ' + TX('ui.tx-high-low'); }
function albumTurn(dir){
  const S = codexAlbumState; if(!S || !S.gridEl.isConnected) return;
  if(dir === 'first' || dir === 'last'){ albumGo(dir === 'first' ? 0 : S.pages.length - 1); return; }
  dir = +dir; const next = codexPage + dir * S.L.pages; if(next < 0 || next >= S.pages.length) return;
  codexLeafTurn(S.gridEl, dir, ()=>{ codexPage = next; albumDraw(); codexKeepInView(S.gridEl); });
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
function liveArmorOf(c){ const m = matchState; try{ return m && m.engine && m.engine.armorNow && c ? m.engine.armorNow(c, m.players) : null; }catch(e){ return null; } }
function eng28DeckLeaderLive(bopts){ try{ const lv = bopts && bopts.live; if(!lv || lv.uid == null) return false;
  const c = (typeof liveEngineCardByUid === 'function' && liveEngineCardByUid(lv.uid)) || lv; return boardIsLeader(c); }catch(e){ return false; } }
function pips4Eng(m, f){ try{ const e = m.engine; return !(e && e.fieldActive) || !!f(e); }catch(err){ return true; } }
function pips3Ghost(bopts){ try{ const lv = bopts && bopts.live; if(!lv || lv.uid == null || reducedMotion()) return false; return !!currentCardByUidSafe(lv.uid); }catch(e){ return false; } }
function cp1Out(k, r){ const sd = (typeof skillDefOf === 'function' && skillDefOf(k)) || {}, skill = sd.label || k;
  return {on: r.on, inl: r.on || !r.left ? undefined : '\u2212' + r.left, tip: r.on ? TX('ui.countpip1-on', {skill}) : TX('ui.countpip1-tip', {skill, n: r.left, what: TX('ui.countpip1-w-' + k)})}; }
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
function bookKindOf(e){
  if(e.ch !== 'sk' || e.hint) return null;
  try{ const groups = ['damage', 'heal', 'status', 'defense', 'summon', 'movement', 'cards', 'resources', 'daynight', 'tide'].map(skillAggregateOf).filter(Boolean), keys = skillFamilyKeys(e.key);
    const named = groups.find(a=> a.re.test(e.name)); if(named) return named;
    const M = skillAggregateMembers(); return groups.find(a=> keys.some(k=> M[a.id].skills.has(k))) || null; }catch(_){ return null; }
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
  const facts = (bn ? `<li><span>${escapeHtml(TX('ui.ui54-boss'))}</span><b>${beaten || adminModeEnabled ? `${bn.icon || '👑'} ${escapeHtml(bn.name || '')}` : '?'}</b></li>` : '') + (un ? `<li><span>${escapeHtml(TX('ui.ui54-opens', {name: un}))}</span></li>` : '');
  if(facts) out.push(`<ul class="mx-facts">${facts}</ul>`);
  const subs = S.subs[m.id] || [];
  if(subs.length) out.push(`<h4 class="mx-h">${escapeHtml(TX('ui.ui54-sides'))}</h4><div class="mx-subs">${subs.map(s=> mcxScrollHTML(s, S, mcxOpen.has('m:' + s.id))).join('')}</div>`);
  return out.join('');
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
function deletedTileHTML(t){
  const d = t.deletedSnapshot;
  const when = t.deletedAt ? new Date(t.deletedAt).toLocaleString() : '';
  return `<div class="card-tile" style="cursor:default;">
    <div class="ico">${d.icon||'❔'}</div>
    ${nmHTML(d.name||t.id)}
    <div class="stats"><span class="atk${(Number(d.attack)||0) <= 0 ? ' is-atk-zero' : ''}">⚔${d.attack||0}</span><span class="hp">❤${d.health||1}</span></div>
    <div style="font-size:10px; color:var(--ink-muted); text-align:center; margin-top:4px;">${when}</div>
    <button class="btn small primary" style="width:100%; margin-top:6px;" data-restore="${t.id}">♻ Restore</button>
  </div>`;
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
function resolveLazyOrigin(o){
  if(!o || o.lazyFrom == null || o.x != null) return o;
  const el = boardCardEl(o.lazyFrom), r = el && el.getBoundingClientRect(); if(!r || !r.width) return null;
  return Object.assign({}, o, {x: r.left + r.width/2, y: r.top + r.height/2});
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
function neCodexCopiesHTML(defId){
  const d = getCardDefs()[defId]; if(!d) return ''; try{ if(copyModelOn()) copyModelSync(defId); }catch(e){}
  const a = (myCardCopies[defId] || []).filter(Boolean); if(!a.length) return '';
  const groups = new Map(); copyOrder(defId).forEach(i=>{ const c = (myCardCopies[defId] || [])[i]; if(!c) return; const t = forgeCopyTreatment(c); if(!groups.has(t)) groups.set(t, []); groups.get(t).push(c); });
  const plain = TX('ui.nf-copy-plain'), keys = [...groups.keys()].sort((x, y)=> (x === plain ? -1 : y === plain ? 1 : x.localeCompare(y)));
  const tile = c=>{ const L = copyLevel(defId, c), cls = [copyFinishClass(d, c), c.shiny ? 'is-shiny' : ''].filter(Boolean).join(' ');
    return `<button type="button" class="ne-cx-copy" data-ne-cx-copy="${escapeAttr(c.uid || '')}" aria-label="${escapeAttr(forgeCopyTreatment(c) + ': ' + TX('ui.nf-copy-level', {n: L}))}" style="${c.shiny ? lookStyle(defId, 'shiny') : ''}"><span class="ne-cx-tile">${cardTileHTML(d, {inPlay:true, extraClass: cls})}</span><b class="ne-cx-lv">${escapeHtml(TX('ui.nf-copy-level', {n: L}))}</b></button>`; };
  return `<div class="ne-cx-copies"><h3>${escapeHtml(TX('ui.ne-cx-copies', {n: a.length}))} </h3>${keys.map(k=> `<div class="ne-cx-group"><small class="ne-cx-g">${escapeHtml(k)} ×${groups.get(k).length}</small><div class="ne-cx-row">${groups.get(k).map(tile).join('')}</div></div>`).join('')}</div>`;
}
function ceBindMapChips(box){ if(box && !box._ceBound){ box._ceBound = 1; box.addEventListener('click', e=>{ const b = e.target.closest('[data-ui52-map]'); if(b) pk1OpenMapCards(b.dataset.ui52Map); }); } }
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
function currencyShown(k){ if(k === 'blossoms') return blossomsShown();   return !(k === 'kroon' && KROONI_RETIRED && !(typeof adminModeEnabled !== 'undefined' && adminModeEnabled)); }
function achievementRewardChipsHTML(reward, achvId){
  return Object.keys(reward).map(kind=>{
    const meta = CURRENCY_META[kind]; if(!meta) return '';
    return `<span class="hud-pill forge-cur-${kind}">${meta.glyph} +${reward[kind]}</span>`;
  }).join('') + cos2AchvChipsHTML(achvId);
}
function achievementFactionCards(achvId){ try{ return (FACTION_REWARD_TRACK.achievements || {})[achvId] | 0; }catch(e){ return 0; } }
function ui36AchvCards(){ try{ const o = JSON.parse(localStorage.getItem(UI36_CARDS_KEY) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; }catch(e){ return {}; } }
function achvRewardKinds(def){ return Object.keys(def.reward).concat(ui36AchvCardCount(def) ? ['cards'] : [], cos2AchvChipsHTML(def.id) ? ['cosmetics'] : []); }
function achvRewardName(kind){ return kind === 'cards' || kind === 'cosmetics' ? TX('ui.achv2-' + kind) : _t((CURRENCY_META[kind] || {}).label || kind); }
function ui12WhenCloudSettles(fn){ if(!ui12CloudLoading()){ fn(); return; } const t0 = Date.now(); const iv = setInterval(()=>{ if(!ui12CloudLoading() || Date.now() - t0 > 30000){ clearInterval(iv); try{ fn(); }catch(e){ console.error(e); } } }, 150); }
function showNameLenMsg(input, msgEl, onSubmit){
  if(!input || !msgEl) return;
  const v = String(input.value || '').trim(), ok = nameLongEnough(v);
  if(ok || (!onSubmit && msgEl.hidden)){ msgEl.hidden = true; input.removeAttribute('aria-invalid'); input.classList.remove('name-too-short'); return; }
  msgEl.textContent = v ? `Names need at least ${NAME_MIN_LEN} characters (${Array.from(v).length} so far).` : `Pick a name of at least ${NAME_MIN_LEN} characters.`;
  msgEl.hidden = false; input.setAttribute('aria-invalid', 'true'); input.classList.add('name-too-short');
  if(onSubmit && !(input._bwShookAt && Date.now() - input._bwShookAt < 200)){ input._bwShookAt = Date.now(); input.classList.remove('name-shake'); void input.offsetWidth; input.classList.add('name-shake'); try{ SoundKit.deny && SoundKit.deny(); }catch(e){} }
}
function resetCloudIdentity(){
  cloudUserId = null; cloudIsAnonymous = true; cloudUserEmail = null; cloudUserLabel = null; cloudUserAvatar = null;
  cloudSessionUser = null;
  if(typeof socialTeardown==='function') socialTeardown();
  cloudCardAdmin = false; try{ syncAdminModeToAccount(); }catch(e){}
  try{ cloudPremium = false; }catch(e){}
  if(typeof matchHistoryList!=='undefined') matchHistoryList = null;
  setCloudPill(true, 'Playing as guest — progress saved on this device');
}
function cloudShardsColumnMissing(error){ return !!error && (/raid_shards/i.test(error.message || '') || error.code === 'PGRST204' || error.code === '42703'); }
function cloudCopiesColumnMissing(error){ return !!error && (/copies/i.test(error.message || '') || error.code === 'PGRST204' || error.code === '42703'); }
function cloudPushRating(){
  if(!sbClient || !isSignedIn() || !cloudSyncSettled()) return;
  return sbClient.from('profiles').update({ rating: myRating }).eq('id', cloudUserId).then(()=>{}, ()=>{});
}
async function cloudSignInWithGoogle(){
  if(!sbClient) throw new Error('Cloud sync is not available right now.');
  fix3RememberAuthReturn();
  const { error } = await sbClient.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.href.split('#')[0] } });
  if(error) throw error;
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
async function fix3AfterSignIn(stay){
  if(cloudIdentityJob){ try{ await cloudIdentityJob; }catch(e){} }
  if(!isSignedIn() || !cloudSyncSettled() || fix3AfterSignInBusy) return; fix3AfterSignInBusy = true;
  try{ await Promise.all([cloudPushCurrencies(), cloudPushCardLevels(), cloudPushDecks(true)]); }catch(e){}
  try{ livePushProgress(true); }catch(e){}
  fix3AfterSignInBusy = false;
  let sp = null; try{ sp = JSON.parse(sessionStorage.getItem(FIX3_AUTH_RETURN_KEY) || 'null'); sessionStorage.removeItem(FIX3_AUTH_RETURN_KEY); }catch(e){}
  if(!sp && !stay && typeof currentTab !== 'undefined' && currentTab === 'profile' && fix3AuthReturn) sp = fix3AuthReturn;
  fix3AuthReturn = null;
  if(stay || !sp || !sp.tab || (typeof matchState !== 'undefined' && matchState && !matchState.over)) return;
  try{ if(sp.tab === 'play'){ if(sp.sub) playSubTab = sp.sub; if(sp.map && CONQUEST_MAPS.some(m=> m.id === sp.map)) conquestSelectedMap = sp.map; } switchTab(sp.tab); }catch(e){}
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
function blossomsOpen(){ try{ return res3ForgeTabOpen('castles'); }catch(e){ return true; } }
function staminaCost(where){ const P = STAMINA_PLACES[where], k = placeStamina(where); return P && P.costs[k] ? P.costs[k] : null; }
function energyClears(){ try{ return (loadConquestProgress().completed||[]).filter(id=> !/:tutorial2?$/.test(id)).length; }catch(e){ return 0; } }
function energyUpgradesBought(){ try{ return Math.max(0, Math.min(ENERGY_UPGRADE_MAX, parseInt(localStorage.getItem(ENERGY_UPGRADES_KEY)||'0', 10) || 0)); }catch(e){ return 0; } }
function energyUpgradesReady(){ return Math.max(0, energyMarksEarned() - energyUpgradesBought()); }
function useEnergyCapsule(){ if(energyCapsules() < 1) return false; addEnergyCapsules(-1); const st = settleEnergy(); st.current += ENERGY_CAPSULE_AMOUNT; saveEnergyState(st); return true; }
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
function playAgainEnergyAttrs(m){
  if(!m || m.mode !== 'conquest' || !m.conquestNode || m.proFight || (m.refDeck && refPlayActive())) return '';
  const f = findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId); if(!f) return '';
  const c = fightEnergyCost(f.map, f.node), short = currentEnergy() < c;
  if(!m.adminTest && isDailyDungeonMap(f.map) && dungeonTicketsLeft() <= 0) return `data-energy-cost="${c}" data-no-keys="1" aria-disabled="true" title="${escapeAttr(dungeonNoKeysText())}"`;
  return `data-energy-cost="${c}" ${short ? 'aria-disabled="true"' : ''} title="${escapeAttr(short ? `Needs ${c}⚡; you have ${currentEnergy()}⚡.` : `Fight ${f.node.name} again · ${c}⚡`)}"`;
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
function saveCardPrestige(){ try{ localStorage.setItem('bramblewood_arena_prestige', JSON.stringify(myCardPrestige)); }catch(e){} }
function prestigeUpCard(defId){
  const tier = nextPrestigeTier(defId);
  if(!tier || getCardLevel(defId)<10 || !canAffordPrestige(defId)) return false;
  myCurrencies.dust -= tier.cost.dust; myCurrencies.gold -= tier.cost.gold; saveCurrencies();
  myCardPrestige[defId] = getCardPrestige(defId)+1; saveCardPrestige();
  return true;
}
function saveHatchlings(){ try{ localStorage.setItem('bramblewood_hatchlings_v1', JSON.stringify([...hatchlingIds()])); }catch(e){} try{ invalidateCardDefs(); }catch(e){} }
function saveUnlockedCardIds(skipCloudPush){ try{ localStorage.setItem('bramblewood_arena_unlocked', JSON.stringify(Array.from(myUnlockedCardIds))); }catch(e){} if(!skipCloudPush) cloudPushCardLevels(); }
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
function leaderLessonScript(d, sawRule){
  const rar = ({heroic:'Heroic', unique:'Unique', questunique:'Quest-Unique', legendary:'Legendary', mythic:'Mythic', ancient:'Ancient'})[d.rarity];
  return {lines:[
    ...(sawRule ? [] : [{who:'traveller', text:LEADER_RULE_TEXT}]),
    {who:'traveller', text: sawRule ? TX('tutorial.remember-the-leader-slot-is-this', {v1: d.name || TX('tutorial.your-new-card'), v2: rar || 'a leader'}) : TX('tutorial.is-this-one-can-be-your', {v1: d.name || TX('tutorial.your-new-card'), v2: rar || 'a leader'})},
    ...(d.id ? [{who:d.id, text:TX('tutorial.put-me-in-the-slot-and')}] : []),
    {who:'traveller', text:TX('tutorial.a-leader-waits-beside-the-board'), options:[{label:'Show me.', goto:'go', act:'tab:deck'}, {label:'Later.', goto:'go'}], silent:'go'},
    {label:'go', who:'traveller', text:TX('tutorial.mind-you-i-am-still-the')},
  ]};
}
function rarityLessonPick(){
  const defs = getCardDefs(); let n = 0, best = null, bestI = -1;
  const floor = RARITY_TIER_BANDS.indexOf('veryrare');
  myUnlockedCardIds.forEach(id=>{ const d = defs[id]; if(!d || d.token || d.test || d.hero || d.cardType === 'materia') return; n++;
    const i = RARITY_TIER_BANDS.indexOf(d.rarity || 'common'); if(i >= floor && i > bestI){ best = d; bestI = i; } });
  return n > RARITY_LESSON_MIN_CARDS && best ? best : null;
}
function saveLockedReceivedCardIds(){ try{ localStorage.setItem('bramblewood_arena_locked_received', JSON.stringify(Array.from(myLockedReceivedCardIds))); }catch(e){} }
function ownsShiny(id){ return (myCardCopies[id]||[]).some(c=> c && c.shiny); }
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
  try{ invalidateCardDefs(); }catch(e){}
  return out;
}
function copyTreatmentBonus(d, copy){
  let b = 0; copy = copy || {};
  if(copy.foil){ const f = copy.finish && copy.finish !== 'auto' ? copy.finish : ((holoClass(d).match(/holo-(\w+)/) || [])[1] || 'rainbow'); b += FINISH_BONUS[f] || 1; }
  if(copy.shiny) b += 1;
  if(copy.skin) b += 1;
  if(d && d.artExtended) b += 1;
  return b;
}
function testRulesStored(){ try{ return JSON.parse(localStorage.getItem('bramblewood_test_rules_v1') || '{}') || {}; }catch(e){ return {}; } }
function isQuestOrBaseCard(d){ if(!d) return false; const r = d.rarity || ''; return r === 'starter' || r === 'quest' || r === 'questunique' || d.basic || cardSourceOf(d).kind === 'base' || (d.source && (d.source.kind==='quest' || d.source.kind==='map')); }
function isBaseLevelCapped(d){ if(!d || d.hero || d.token) return false; const r = d.rarity || ''; return r === 'starter' || !!d.basic || !!d.tutorial || cardSourceOf(d).kind === 'base'; }
function levelUpMats(currentLevel, defId){
  const k = levelCostTierMult(defId), to = (currentLevel||0) + 1, out = {};
  if(k >= LEVEL_COST_MULT.epic && to >= 7) out['tempering-stone'] = 1;
  if(k >= LEVEL_COST_MULT.mythic && to === 10) out['dragon-scale'] = 1;
  return out;
}
function duplicateValue(defId){ const full = forgeSpentOn(defId, 10), n = DUPLICATE_DIVISOR[cardRarityTier(forgeBaseDef(defId))] || 18.75; return {dust: Math.round(full.dust / n), gold: Math.round(full.gold / n)}; }
function spareCopyIndex(id, uid){ if(!copyModelOn()) return -1; copyModelSync(id); const s = copySpareIdx(id, uid ? copyIndexByUid(id, uid) : -1); return s.length ? s[0] : -1; }
function spendForgeCredit(defId, used, uid){
  const c = forgeCreditOf(defId); myForgeCredit[defId] = {dust: Math.max(0, c.dust - (used.dust||0)), gold: Math.max(0, c.gold - (used.gold||0))}; if(!myForgeCredit[defId].dust && !myForgeCredit[defId].gold) delete myForgeCredit[defId]; saveForgeCredit(); }
function forgeTierFor(defId, toLevel){
  if(adminModeEnabled) return 0;
  const d = getCardDefs()[defId] || {}, band = RARITY_TIER_BANDS.indexOf(d.rarity || 'common');
  const need = FORGE_TIERS.find(x=> x.cap >= Math.min(10, toLevel) && RARITY_TIER_BANDS.indexOf(x.upTo) >= band);
  return need && need.tier > forgeTier() ? need.tier : 0;
}
function saveMyLeader(){ if(deckDraftActive()) return markDeckDirty(); try{ if(myLeaderId) localStorage.setItem('bramblewood_arena_leader', myLeaderId); else localStorage.removeItem('bramblewood_arena_leader'); }catch(e){} if(typeof syncActiveDeckFromGlobals==='function') syncActiveDeckFromGlobals(); }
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
      <button type="button" class="dt-slot" data-loadout="castle" title="${escapeAttr((castle ? castle.name : 'Bramble') + ' · ' + (castle ? castle.health : 30) + ' HP — choose your bramble')}"><span class="dt-tile">${castleTile}</span><span class="dt-cap"><b>${escapeHtml(castle ? castle.name : '—')}</b></span><span class="dt-change">Change</span></button>
      <button type="button" class="dt-slot" data-loadout="leader" title="${escapeAttr(leader ? leader.name + ' — choose your leader' : 'Choose your leader')}"><span class="dt-tile">${leaderTile}</span><span class="dt-cap"><b>${leader ? escapeHtml(leader.name) : 'No leader'}</b></span><span class="dt-change">${leader ? 'Change' : 'Choose'}</span></button>
    </div>
    <div class="dt-info">
      <h2 class="dt-name" tabindex="0" role="button" title="Rename this deck" aria-label="Deck name: ${escapeAttr(active.name || 'My deck')}. Click to rename" data-rename-deck="${escapeAttr(active.id || '')}">${escapeHtml(active.name || 'My deck')}<span class="dt-edit" aria-hidden="true">✎</span></h2>
      <div class="dt-name-row"><button type="button" class="dt-info-tip dt-stats-btn" data-deck-stats aria-pressed="${deckStatsOn}">📊 ${escapeHtml(TX('ui.deck2-stats'))}</button>${total!==DECK_SIZE ? `<span class="dt-short">⚠ ${total}/${DECK_SIZE} cards</span>` : ''}</div>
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
  </div>`;
}
function refreshDeckHeroBanner(){
  const el = document.getElementById('deckHeroBanner');
  if(!el) return;
  el.outerHTML = deckHeroBannerHTML();
  wireDeckTop();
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
function saveMyDeck(){ if(deckDraftActive()) return markDeckDirty(); try{ localStorage.setItem('bramblewood_arena_deck', JSON.stringify(myDeckCounts)); }catch(e){} try{ saveDeckLooks(); }catch(e){}   if(typeof syncActiveDeckFromGlobals==='function') syncActiveDeckFromGlobals(); }
function setMainDeck(id){ if(!myDecks.find(d=> d.id===id)) return; mainDeckId = id; try{ localStorage.setItem('bramblewood_arena_main_deck', id); }catch(e){} }
function syncActiveDeckFromGlobals(){
  if(deckGlobalsLoading) return;
  const d = getActiveDeck();
  if(!d) return;
  d.counts = Object.assign({}, myDeckCounts);
  try{ d.looks = JSON.parse(JSON.stringify(deckLooksAll())); }catch(e){}
  d.characterId = myCharacterId;
  d.leaderId = myLeaderId;
  saveMyDecks();
}
function nextDeckSlotStep(){ const n = deckSlotsOwned(); return DECK_SLOT_STEPS.find(s=> s.slot === n + 1) || null; }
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
function heroSkillValue(L){ return 1 + Math.floor(L/25); }
function heroNextRarity(L){ const n = HERO_RARITY_STEPS.find(([at])=> at > L); return n ? {level:n[0], rarity:n[1]} : null; }
function saveMateria(){ try{ localStorage.setItem('bramblewood_materia_v1', JSON.stringify(myMateria)); }catch(e){} }
function socketRankOf(d){ const r = (d && d.rarity) || 'common'; let rank = r; try{ rank = rarityPartsOf(r).rank || r; }catch(e){} return rank; }
function socketExtraOf(d){ const v = d && d.effects && d.effects.socket; return v === true ? 1 : Math.max(0, Math.round(Number(v) || 0)); }
function socketGemOfCopy(id, c){ return c && c.uid ? copySocketGem(id, c.uid) : null; }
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
function copyRefineRank(c){
  if(!c || !c.foil) return 0;
  const i = REFINE_LADDER.findIndex(r=> r.key === (c.finish || 'auto'));
  return i < 0 ? 1 : i;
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
function saveDungeonRun(run){ try{ localStorage.setItem(DUNGEON_RUN_KEY, JSON.stringify(run)); }catch(e){} }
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
function liveKnownDeck(deck){ const defs = getCardDefs(), out = {}; Object.keys(deck || {}).forEach(id=>{ const n = Math.min(DECK_SIZE, Math.floor(Number(deck[id]) || 0)); if(Object.prototype.hasOwnProperty.call(defs, id) && n > 0) out[id] = n; }); return out; }
function startLiveRankedMatch(cfg){
  { const bad = liveDeckErrors(cfg.oppDeck, cfg.oppLeader); if(bad.length) return liveRefuse(cfg, bad); }
  cfg = Object.assign({}, cfg, {myDeck: publicDeck(cfg.myDeck), oppDeck: liveKnownDeck(publicDeck(cfg.oppDeck))});
  const engine = makeSimEngine(getCardDefs(), nextMatchRng(), {recordEvents:true, battleMode: cfg.battleMode || Registry.defaultBattleMode()});
  const sideOf = id=> id===1?'A':'B';
  const p1Deck = cfg.mySeat===1 ? cfg.myDeck : cfg.oppDeck;
  const p2Deck = cfg.mySeat===1 ? cfg.oppDeck : cfg.myDeck;
  const p1Character = brambleChar(CHARACTER_DEFS[cfg.mySeat===1 ? cfg.myCharacter : cfg.oppCharacter] || CHARACTER_DEFS['castle']);
  const p2Character = brambleChar(CHARACTER_DEFS[cfg.mySeat===1 ? cfg.oppCharacter : cfg.myCharacter] || CHARACTER_DEFS['castle']);
  const players = { 1: engine.newPlayer(1, p1Deck, p1Character), 2: engine.newPlayer(2, p2Deck, p2Character) };
  const deckTotals = {1: players[1].deck.length, 2: players[2].deck.length};
  const stats = {};
  if(cfg.role==='host'){
    engine.draw(players[1], 3, 'A', stats, []);
    engine.draw(players[2], 3, 'B', stats, []);
  }
  storyBeforeFight();
  matchState = {
    engine, players, sideOf, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false,
    mode:'liveRanked', active:liveFirstSeat(1), turnDone:{1:false,2:false}, awaitingPass:false, deckTotals, speedMult:1,
    leaderDefId:null, leaderUid:null,
    liveMatchId: cfg.matchId, liveRole: cfg.role, liveMySeat: cfg.mySeat, liveOpponentId: cfg.oppId,
    liveOpponentRating: cfg.oppRating, liveOpponentName: cfg.oppName, liveReplaying: false,
    liveFriendly: !!cfg.friendly, battleMode: cfg.battleMode || Registry.defaultBattleMode(), standard: !!cfg.standard,
  };
  liveReportCancel();
  lastBoardSig = {1:null, 2:null};
  knownBoardUids = new Set();
  liveMatchSub = liveMatchChannel(cfg.matchId);
  if(!cfg.friendly) liveDisputeWatch(matchState);
  renderPlay();
  if(cfg.role==='host') broadcastLiveState();
}
function liveMatchChannel(matchId){
  if(!sbClient) return null;
  const ch = sbClient.channel('live-match-'+matchId, {config:{broadcast:{self:false}}});
  ch.on('broadcast', {event:'intent'}, ({payload})=>{ replayLiveIntent(netClean(payload)); });
  ch.on('broadcast', {event:'state'}, ({payload})=>{ applyLiveStateSnapshot(netClean(payload)); });
  ch.on('broadcast', {event:'abandon'}, ()=>{ handlePeerAbandoned(); });
  ch.on('broadcast', {event:'look'}, ({payload})=>{ p3RivalLookIn(payload); });
  ch.subscribe(st=>{ if(st === 'SUBSCRIBED') p3SendLook(ch, false); });
  return ch;
}
function sendLiveIntent(intent){
  if(!liveMatchSub) return;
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
function leaveLiveMatch(){
  const m = matchState;
  if(m && m.mode==='liveRanked' && !m.over){
    if(liveMatchSub) liveMatchSub.send({type:'broadcast', event:'abandon', payload:{}});
    if(sbClient && m.liveMatchId) (m.liveDisputeAt && !m.liveReported ? liveDisputeSend(m) : sbClient.rpc('abandon_live_match', {p_match_id: m.liveMatchId})).then(()=>{}, ()=>{});
  }
  cleanupLiveMatch();
}
function liveReportAnswer(m, d, again){
  if(d.status === 'waiting'){
    m.liveResultNote = again ? null : 'waiting';
    if(!again){ liveReportCancel(); liveReportTimer = setTimeout(()=>{ liveReportTimer = null; if(!matchState || matchState === m) liveReportResult(m, true); }, LIVE_REPORT_RETRY_MS); }
  } else {
    m.liveResultNote = d.note || null;
    const mine = m.liveMySeat===1 ? d.player1_rating : d.player2_rating;
    if(mine != null && isFinite(Number(mine))) liveTakeRating(m, Number(mine));
    else if(d.already && d.winner_id && sbClient && cloudUserId) return sbClient.from('profiles').select('rating').eq('id', cloudUserId).maybeSingle()
      .then(({data})=>{ if(data && data.rating != null && isFinite(Number(data.rating))) liveTakeRating(m, Number(data.rating)); liveResultRefresh(m); }, ()=>{});
  }
  liveResultRefresh(m);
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
function liveDisputeSend(m){
  m.liveReported = true; liveReportCancel();
  return sbClient.rpc('dispute_live_match', {p_match_id: m.liveMatchId}).then(r=> r.error && rpcMissing(r.error)
    ? sbClient.rpc('report_live_match_result_v2', {p_match_id: m.liveMatchId, p_winner_id: null}) : r)
    .then(r=> r && !r.error ? r.data : null, ()=> null);
}
function loadAsyncGhosts(){ try{ return JSON.parse(localStorage.getItem(ASYNC_GHOSTS_KEY)||'[]') || []; }catch(e){ return []; } }
function liveRowToGhost(mode, r){
  const base = {owner: r.owner_id, name: r.display_name || 'Player', avatar: r.avatar || null, stage: r.stage, at: Date.parse(r.recorded_at)||0, source:'player'};
  return mode==='pvp' ? Object.assign(base, {deck: (r.payload||{}).deck || {}, rating: (r.payload||{}).rating, deckLevel: (r.payload||{}).deckLevel, format: (r.payload||{}).format || undefined  }) : Object.assign({}, r.payload||{}, base);
}
function pzCall(fn, ...a){ return ensureGroup('puzzle').then(()=> window[fn] && window[fn](...a)).catch(e=> console.error('[puzzle]', e)); }
function netRedraw(){
  if(matchState || storyWindowUp()) return;
  const a = document.activeElement; if(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
  const y = window.scrollY, body = document.getElementById('playSubBody');
  if(currentTab === 'home') renderHome();
  else if(currentTab === 'play'){ if(playSubTab === 'conquest' && body && body.querySelector('.conquest-main')) renderConquestSubTab(body); else renderPlay(); }
  else return;
  window.scrollTo(0, y);
}
function dialogueReadMs(text){ return Math.round(Math.min(DIALOGUE_READ_MAX_MS, Math.max(1800, 1000 + String(text||'').length * 55)) * dialogueSpeedMul()); }
function factionVoice(){ const f = loadFactionChoice(); return f === 'hummingbirds' ? 'aurelia' : f === 'otters' ? 'shieldback' : (Math.random() < 0.5 ? 'shieldback' : 'aurelia'); }
function playFactionWarning(text){ const id = 'warn:' + text.slice(0, 24); DIALOGUES[id] = {lines:[{who:factionVoice(), text}]}; return playDialogue(id); }
function saveDialogueEdits(){ try{ localStorage.setItem(DIALOGUE_EDITS_KEY, JSON.stringify(dialogueEdits)); }catch(e){} }
function storyStageLines(lines){ const defs = getCardDefs(); return lines.map(l=>{ const sp = speakerFor(l.who), d = sp.card && defs[sp.card];
  return {who: DIALOGUE_SPEAKERS[l.who] ? l.who : (sp.card || String(l.who || '')), card: sp.card, name: sp.name, text: l.text, mood: l.mood, src: sp.art || (d && d.art) || ''}; }); }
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
function s1lEnderDone(map){ const e = mapEnderNodeOf(map.id); return !!(e && (loadConquestProgress().completed || []).includes(conquestNodeId(map.id, e.key))); }
function storyWindowUp(){ try{ return [...document.querySelectorAll('.map-veil, .fxg-title-stage, .winloss-overlay, #deckSwapOverlay, .modal-overlay, .ds2-overlay, #packOpenOverlay, .rr-stage, [role="dialog"]:not(.sty-stage)')].some(e=> !e.hidden && !e.closest('[hidden]') && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'); }catch(e){ return false; } }
function storyTwoArrive(map){
  const n = storyTwoDown ? 0 : storyTwoDue(); if(!n) return false; s1lRun = true;
  const ok = ()=> currentTab === 'play' && playSubTab === 'conquest' && conquestSelectedMap === map.id && !s1lBusy() && !storyTwoHold();
  (async ()=>{ try{ await ensureGroup('story2').catch(()=>{ storyTwoDown = true; }); if(storyTwoDown) return; await sleep(1200);
      if(await s1lWhenFree(map, storyTwoHold) && await BramblewoodStory2.play(n, ok)) setDialogueFlag('s2:' + n, true); }catch(e){} finally{ s1lRun = false; if(storyTwoDown) storyGuideArrive(map); } })();
  return true;
}
function migrateSchedule20261012(u){
  try{
    if(u.unlocked.deck){ u.unlocked.codex = true; u.unlocked.forge = true; }
    if(u.unlocked.arena) u.unlocked.gauntlet = true;
    const pr = loadConquestProgress();
    ['questboard','shop3','wanderer','testlab'].forEach(k=>{ const sp = FEATURE_SPOTS.find(x=> x.key===k); if(sp && spotAvailable(sp, pr) && loadTutorialDone()) u.unlocked[k] = true; });
  }catch(e){}
  u.sched1012 = Date.now(); saveUnlocks(u);
  return u;
}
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
function mapSkullHTML(){
  return `<span class="map-skull" style="left:31%; top:46%;" aria-hidden="true"><svg viewBox="0 0 40 28" width="40" height="28"><ellipse cx="20" cy="25" rx="16" ry="2.6" fill="rgba(70,45,20,.3)"/><path d="M9 14 C4 12 3 7 5 3 M31 14 C36 12 37 7 35 3" stroke="#efe6d0" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M9 15 C9 8 31 8 31 15 C31 20 27 22 24 22 L16 22 C13 22 9 20 9 15Z" fill="#f6efdd"/><path d="M9 15 C9 11 14 9 20 9 C14 11 12 14 13 19 C10 18 9 17 9 15Z" fill="#fffaf0" opacity=".7"/><ellipse cx="15" cy="15.5" rx="2.4" ry="2.8" fill="#5b4630"/><ellipse cx="25" cy="15.5" rx="2.4" ry="2.8" fill="#5b4630"/><path d="M20 18 L18.8 20.4 L21.2 20.4Z" fill="#5b4630"/><path d="M16.5 22 V24 M20 22 V24.4 M23.5 22 V24" stroke="#d9cdb0" stroke-width="1.2"/></svg></span>`;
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
function msToLocalMidnight(){ const n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0); return m - n; }
function fmtCountdown(ms){ const m = Math.max(0, Math.round(ms/60000)), h = Math.floor(m/60); return h ? `${h}h ${m%60}m` : `${m}m`; }
function saveWandererState(w){ try{ localStorage.setItem(WANDERER_KEY, JSON.stringify(w)); }catch(e){} }
function wandererMysteryLineHTML(){ return `❓ Mystery Boosters: <b>${mysteryPacksLeft()} of ${MYSTERY_PER_VISIT}</b> left this visit`; }
function cpuAiLevelOfMatch(m){ if(!m) return 1; if(m.aiLevel != null) return m.aiLevel; if(m.mode === 'tutorial') return 0;
  if(m.conquestNode){ try{ const f = findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId); if(f && f.node) return cpuAiLevelForNode(m.conquestNode.mapId, f.node); }catch(e){} }
  return 1; }
function shieldMapOf(node){ let no = fightMapNumber(node);   const m = node && node.floor > 1 ? mapOfNode(node) : null; if(m && m.endless && !m.tower) no += (node.floor - 1) * ENDLESS_FLOOR_CURVE.floorMaps; return no; }
function ruleShieldOf(node){ return Math.max(0, Math.round(shieldMapOf(node) * shieldRuleMult(node && node.kind))); }
function baseBrambleHp(node){
  const m = mapOfNode(node); if(!m || m.sub || mapNumberOf(m.id) !== 0 || !node) return null;
  const k = baseKind(node.kind || 'skirmish'); if(k === 'tutorial') return null;
  if(k === 'skirmish'){ const sk = m.nodes.filter(n=> baseKind(n.kind || 'skirmish') === 'skirmish'), i = Math.max(0, sk.findIndex(n=> n === node || n.key === node.key)); return BASE_BRAMBLE_HP.skirmish[Math.min(i, BASE_BRAMBLE_HP.skirmish.length - 1)]; }
  return k === 'elite' ? BASE_BRAMBLE_HP.elite : BASE_BRAMBLE_HP.boss;
}
function skirmishCardScore(d){ return ((d.attack||0)*1.6 + (d.health||0)*0.6 + Object.keys(d.effects||{}).length*2) / (1 + (d.cost||0)*0.9 + (d.devilryCost||0)*1.2 + (d.prayerReq||0)*0.4 + (d.wait||0)*0.5) * ((d.effects||{}).ritual ? 0.35 : 1); }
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
function slipPctOf(v){ return Math.min(100, v === true ? 50 : (Number(v) > 0 ? Number(v) : (v ? 50 : 0))); }
function tf20RowN(k, v){ const d = TF20_N[k][1], n = v === true ? d : Math.round(Number(v)) || d; return k === 'stalactites' || k === 'timberfall' ? Math.min(100, n) : Math.max(1, Math.min(5, n)); }
function weatherGradeOf(id, r){ r = r || {}; if(id === 'heatwave') return Math.max(1, Math.min(3, Number(r.heatLevel) || 1)); if(id === 'frozen') return Math.max(1, Number(r.frostCount) || 1, Number(r.frostWait) || 1); if(id === 'fog') return Number(r.fogOdds) >= 50 ? 2 : 1; return 1; }
function fkIcon(id){ return (FIELD_KIND_LOOK[id] || ['🌿'])[0]; }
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
function boonDefOf(id){ try{ return (typeof SELFISH_BOONS !== 'undefined' && SELFISH_BOONS[id]) || null; }catch(e){ return null; } }
function boonCountOf(deck, id){ try{ return boonDefOf(id) ? selfishBoonCount(getCardDefs(), deck || {}, id) : null; }catch(e){ return null; } }
function fieldRowGateTip(row){ try{ return row && fieldRowGated(row.key) ? revealGateTip(FIELD2[row.key].revealAfter) : ''; }catch(e){ return ''; } }
function fieldRowsListHTML(rows){
  return rows.map(row=>{ const st = fieldRowState(row.key);
    if(fieldRowHidden(row.key)) return `<li class="fcr is-unknown" aria-label="${escapeAttr(row.name + ': not seen yet')}"${row.tip ? ` title="${escapeAttr(row.tip)}"` : ''}><span class="fcr-h">${row.icon} ${escapeHtml(row.name)}</span><span class="fcr-q" title="${escapeAttr(fieldRowQTip(row))}">?</span></li>`;
    return `<li class="fcr ${st==='new' ? 'is-new' : ''}"${row.tip ? ` title="${escapeAttr(row.tip)}"` : ''}><span class="fcr-h">${row.icon} ${escapeHtml(row.name)}${st==='new' ? ' <b class="fcr-new">New!</b>' : ''}</span><span class="fcr-t">${keywordizeHTML(escapeHtml(row.text))}</span></li>`; }).join('');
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
function referencePlayerLevel(mapNo){
  const n = Math.max(0, Math.floor(Number(mapNo) || 0)), C = ROAD_LEVEL_CURVE;
  if(n < C.playerForgeMap) return 0;
  let L = C.playerForgeLevel + Math.max(0, n - C.playerRiseFrom) * C.playerRisePerMap;
  for(let i = 0; i < 12 && L > 1; i++){ const mx = levelMix(L); if(levelGateMap(mx.hi) <= n) break; L = mx.frac ? mx.lo : mx.lo - 1; }
  return Math.min(10, Math.round(L * 100) / 100);
}
function referenceBaseDefs(){ const out = Object.assign({}, CARD_DEFS_BASELINE, liveCards); if(typeof liveDeletes !== 'undefined' && liveDeletes) Object.keys(liveDeletes).forEach(id=>{ delete out[id]; }); return out; }
function dealPlayerLeader(pl, leaderId, defs){
  if(!pl || !leaderId || (defs && !defs[leaderId])) return false;
  pl.reserveLeaders = [leaderId]; pl.leaderPlan = true; return true;
}
function bwCardNotesApply(notes){ Object.keys(notes || {}).forEach(id=>{ const d = CARD_DEFS_BASELINE[id]; if(d && d.creatorNote == null) d.creatorNote = notes[id]; }); invalidateCardDefs(); }
function refMultiLabel(i, n, name){
  const nm = refDeckName(name); if(nm) return typeof TX === 'function' ? TX('ui.bal13-ref-deck', {i, n, name: nm}) : 'Reference ' + i + ' of ' + n + ': ' + nm;
  return typeof TX === 'function' ? TX('ui.ref5-deck', {i, n}) : 'Reference ' + i + ' of ' + n; }
function skirmishCurveChipHTML(mapId, n, currentKey){
  const k = mapId + ':' + n.key, v = skirmishCurveCache[k], note = skirmishCurveNote[k], b = skirmishTargetBand(mapId, n), t = b.t, pc = x=> Math.round(x * 100);
  const mark = note && note.mark, cls = mark === '!' ? 'err' : mark ? 'skip' : v == null ? '' : v > b.hi + 1e-9 ? 'easy' : v < b.lo - 1e-9 ? 'hard' : 'ok';
  const where = b.curve ? (b.role === 'boss' ? 'the boss fight' : b.role === 'miniboss' ? 'a mini-boss' : `${b.role === 'elite' ? 'an elite, ' : ''}fight ${b.pos} of ${b.of} before the boss`) : 'off the road curve';
  const title = `${n.name || n.key} · target ~${pc(t)}% (green ${pc(b.lo)}–${pc(b.hi)}%, ${where})${note && note.why ? ' · ' + note.why : ''}`;
  return `<span class="se-curve-chip ${cls} ${n.key===currentKey?'is-here':''}" data-curve-key="${escapeAttr(n.key)}" title="${escapeAttr(title)}"><i>${n.icon||'⚔️'}</i><b>${mark || (v==null ? '–' : Math.round(v*100)+'%')}</b></span>`;
}
function artSig(a){ a = String(a || ''); let h = 5381; for(let i = 0; i < a.length; i++) h = ((h * 33) ^ a.charCodeAt(i)) >>> 0; return a.length + ':' + h.toString(36); }
function edEditCardBtnHTML(id){ return `<button type="button" class="ed-edit-card" data-ed-edit="${escapeAttr(id)}" title="${escapeAttr(TX('ui.ed-edit-card-tip'))}" aria-label="${escapeAttr(TX('ui.ed-edit-card'))}">✏️</button>`; }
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
function pl2SaveXpPending(){ try{ if(pl1XpPending) localStorage.setItem(PL2_XP_KEY, JSON.stringify(pl1XpPending)); else localStorage.removeItem(PL2_XP_KEY); }catch(e){} }
function pl1NoteXpForMap(m){
  try{ if(!m || !pl1XpOnMap(m) || m.winner !== 1 || m.xpBefore == null || m.rewardDuplicate || !resultsShowXpBar(Object.assign({}, m, {over:true}))) return;
    const now = loadXp().xp; if(!(now > m.xpBefore) && !pl1XpPending) return;
    pl1XpPending = {from: pl1XpPending ? Math.min(pl1XpPending.from, m.xpBefore) : m.xpBefore, at: Date.now()}; pl2SaveXpPending();
    pl1XpOnMapSoon(); }catch(e){}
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
function saveQuestState(q){ try{ localStorage.setItem(QUESTS_KEY, JSON.stringify(q)); }catch(e){} }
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
function bumpQuestCounter(counter, n){
  if(!(n>0)) return;
  const errandsBefore = errandProgressSnapshot(counter);
  const doneBefore = questsDoneNow();
  const q = loadQuestState();
  q.daily[counter] = (q.daily[counter]||0) + n;
  q.weekly[counter] = (q.weekly[counter]||0) + n;
  saveQuestState(q);
  const st = loadLifetimeStats(); st[counter] = (st[counter]||0) + n;
  try{ localStorage.setItem(STATS_KEY, JSON.stringify(st)); }catch(e){}
  if(counter === 'wins' || counter === 'raidDamage') steamCheckProgress();
  noteErrandProgress(errandsBefore, counter);
  refreshQuestBadge(); soonCheckMilestones();
  try{ fxHook('questProgress', counter, n); }catch(e){}
  try{ const after = questsDoneNow(); let fresh = 0; after.forEach(k=>{ if(!doneBefore.has(k)) fresh++; }); questDoneDrop(fresh); }catch(e){}
  try{ res4TrailOnCounter(counter, q); }catch(e){}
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
  const rwChips = t=>{ const rw = errandReward(t); return `<span class="er-rw-chip" title="Dust">✨ ${rw.dust}</span><span class="er-rw-chip" title="Maple Leaves">${(CURRENCY_META.gold||{}).glyph||'🍁'} ${rw.gold}</span><span class="er-rw-chip" title="Experience">⭐ 20</span>${t.shard ? `<span class="er-rw-chip" title="Iron Shard">${(defs['iron-shard']||{}).icon||'🔩'} Iron Shard</span>` : ''}`; };
  const day = at=>{ try{ return new Date(at).toLocaleDateString(undefined, {day:'numeric', month:'short'}); }catch(_){ return ''; } };
  const writ = (t, who, cls, status, inner, foot, qid, claimId)=>{ const sp = DIALOGUE_SPEAKERS[who] || {};
    return `<article class="er-writ ${cls}" data-qid="${escapeAttr(qid || '')}" ${claimId ? `data-errand-claim="${escapeAttr(claimId)}" role="button" tabindex="0" aria-label="Claim reward"` : ''}>
      <header class="er-band"><span class="er-kind">📜 Quest</span>${qid ? questNewTag(qid, seenQ) : ''}<span class="er-status">${status}</span></header>
      <div class="er-top"><span class="er-portrait" aria-hidden="true">${portrait(sp)}</span>
        <div class="er-titles"><h3 class="er-title">${escapeHtml(t.title || t.label || '')}</h3><div class="er-by">Asked by <b>${escapeHtml(sp.name || who || '')}</b></div></div></div>
      <blockquote class="er-ask">“${escapeHtml(t.ask || '')}”</blockquote>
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
function profileMedalsHTML(){ return `<div class="panel pf-medals"><h3>🏅 Medals</h3><div class="qn-medals pf-medal-case">${medalsGridHTML()}</div></div>`; }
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
function loadAbRun(){ try{ return JSON.parse(localStorage.getItem(AB_RUN_KEY)||'null'); }catch(e){ return null; } }
function abDisplayDef(run, id){
  const base = getCardDefs()[AutoB.baseId(id)]; if(!base) return null;
  const side = AutoB.sideDefs(getCardDefs(), 'view', run.patches);
  return side.extra[side.idFor(AutoB.baseId(id))] || base;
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
function resumeAsyncMatch(){
  const snap = loadAsyncMatchState();
  if(!snap){ showToast(TX('dialog.no-saved-async-arena-match-found'), 'warn'); renderPlay(); return; }
  const engine = makeSimEngine(getCardDefs(), nextMatchRng(), {recordEvents:true, battleMode:'open'});
  const sideOf = id=> id===1?'A':'B';
  storyBeforeFight();
  matchState = {engine, players:snap.players, sideOf, stats:snap.stats||{}, over:false, winner:0, selectedUid:snap.selectedUid||null,
    log:snap.log||[], round:snap.round||1, resolving:false, mode:'async', active:1, turnDone:{1:false,2:false}, awaitingPass:false,
    deckTotals: snap.deckTotals || {1:snap.players[1].deck.length, 2:snap.players[2].deck.length}, speedMult: snap.speedMult||1,
    leaderDefId: snap.leaderDefId||null, leaderUid: snap.leaderUid||null,
    asyncGhost: snap.asyncGhost||null, asyncStage: snap.asyncStage, opponentName: snap.opponentName};
  renderPlay();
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
  invalidateCardDefs(); let defs = getCardDefs(), n = 0;
  const ids = new Set((JSON.stringify(snap.players || {}).match(/"[a-z0-9][\w-]*(?:@lv\d+|~[\w-]+)"/g) || []).map(s=> s.slice(1, -1)));
  ids.forEach(id=>{ if(defs[id]) return; const root = id.split(/[~@]/)[0]; let mm, d = null;
    try{ if((mm = /^(.+)@lv(\d+)$/.exec(id)) && node){ levelledEnemyDeck(Object.assign({}, node, {cardLevels: {[mm[1]]: +mm[2]}}), {[mm[1]]: 1}); d = matchDefsOverlay[id]; }
      else if((mm = /^(.+)~cp(\d+)(?:g(.+))?$/.exec(id))) d = copyDefAt(mm[1], +mm[2], mm[3] == null ? undefined : mm[3] === 'x' ? null : mm[3]); }catch(e){}
    if(!d && defs[root]) d = Object.assign({}, defs[root], {id, derivedFrom: root, locked: false});
    if(d){ matchDefsOverlay[id] = d; n++; } });
  invalidateCardDefs(); defs = getCardDefs();
  Object.values(matchDefsOverlay).forEach(d=>{ if(d && d.art == null && defs[d.derivedFrom]) d.art = defs[d.derivedFrom].art; });
  return n;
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
function designedNodeBase(mapId, key){
  const b = (CONQUEST_MAPS_BASELINE.find(m=> m.id === mapId) || C13_ADMIN_BASE.find(m=> m.id === mapId)   || {nodes:[]}).nodes.find(n=> n.key === key);
  if(b){ const j = JUMPER_SKIRMISHES.find(x=> x.map === mapId && x.before === key);
    if(!j) return b; const c = JSON.parse(JSON.stringify(b)); c.requires = jumperBeforeLinks(c.requires, j); return c; }
  const s = secretEntryOf(mapId, key); if(!s) return {};
  return Object.assign(JSON.parse(JSON.stringify(s.e.node)), {requires: secretDesignedLinks(mapId, key)});
}
function hiddenJustRevealed(key){ const st = hiddenState(); return !!st.found[key] && !st.popped[key]; }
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
function rankAtLeast(have, need){
  if(!need) return true;
  if(!have) return false;
  return RANK_ORDER.indexOf(have) >= RANK_ORDER.indexOf(need);
}
function deckLevelGapTip(cls){
  return ({'lv-darkred':'Far above your battle rating (75%+ higher)', 'lv-red':'Well above your battle rating (25%+ higher)', 'lv-orange':'A little above your battle rating (10%+ higher)',
    'lv-green':'About your battle rating or below', 'lv-ltgreen':'Your battle rating is twice theirs', 'lv-pink':TX('ui.i2-br-times-n', {n: 2.5}), 'lv-ltpink':TX('ui.i2-br-times-n', {n: 3})})[cls] || '';
}
function emojiFacing(emoji, movingLeft){ const right = EMOJI_FACES_RIGHT.has(String(emoji||'').trim()); return (movingLeft === right) ? -1 : 1; }
function mfxSoundOk(key){
  const now = performance.now(); mfxState.stamps = mfxState.stamps.filter(t=> now - t < 1500);
  if(now - mfxState.last < 110 || mfxState.stamps.length >= 5) return false;
  if(key){ if(mfxState.per[key] && now - mfxState.per[key] < 260) return false; mfxState.per[key] = now; }
  mfxState.last = now; mfxState.stamps.push(now); return true;
}
function mfxSmoke(f){
  for(let i = 0; i < 3; i++){ const s = document.createElement('i'); s.className = 'mfx-smoke'; s.style.setProperty('--dx', ((i - 1) * 6 + (Math.random() - 0.5) * 4).toFixed(1) + 'px'); s.style.animationDelay = (i * 0.14) + 's'; f.appendChild(s); setTimeout(()=> s.remove(), 1900); }
}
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
function mapGateHTML(next, pos, open, fresh){
  const n = mapNumberOf(next.id), label = TX('ui.pg-map-n', {n}) + ' · ' + next.name, why = open ? label : mapLockReason(next);
  return `<button type="button" class="map-node map-gate${open ? '' : ' is-shut'}${fresh ? ' is-opening' : ''}" id="mapGate" data-gate="${next.id}" style="left:${pos.x}%; top:${pos.y}%;" title="${escapeAttr(why)}" aria-label="${escapeAttr(open ? label : label + '. ' + why)}"${open ? '' : ' aria-disabled="true"'}>
    <span class="map-node-ico">${next.icon}</span><b class="map-gate-n" aria-hidden="true">${n}</b>${open && !fresh ? '' : '<svg class="mg-lock" viewBox="0 0 32 40" aria-hidden="true"><path class="mgl-shackle" d="M9 20v-8a7 7 0 0 1 14 0v8"/><rect class="mgl-body" x="4" y="18" width="24" height="19" rx="5"/><path class="mgl-key" d="M16 23a3 3 0 0 1 1.6 5.5V33h-3.2v-4.5A3 3 0 0 1 16 23z"/></svg>'}<span class="map-node-tag" aria-hidden="true">${escapeHtml(next.name)}</span></button>`;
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
function bal24Mark(key){ return ((BAL24_PRO_MARKS && BAL24_PRO_MARKS.marks) || {})[key] || null; }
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
function skirmEnemyRank(list, id){
  const sorted = (list || []).map((d, i)=> ({id: d.id, s: d.source && d.source.score != null ? +d.source.score : null, i}))
    .sort((a, b)=> (a.s == null || b.s == null) ? a.i - b.i : (b.s - a.s) || (a.i - b.i));
  const k = sorted.findIndex(x=> x.id === id); return k < 0 ? null : k + 1;
}
function saveRefPlayPrefs(p){ try{ localStorage.setItem(REF_PLAY_KEY, JSON.stringify({on: !!p.on, set: p.set || refDefaultSet(), v: 2})); }catch(e){} }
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
function mapLayoutToolbarHTML(map){
  const custom = !!mapLayoutOverrides[map.id];
  if(conquestLinkEdit) return `<div class="map-layout-bar conquest-scrim editing"><span class="ml-note"><b>🔗 Editing links.</b> Click a skirmish, then the one it should unlock (or a map tile it should reveal). Click a linked pair again to unlink.</span>
    <span class="ml-group"><button type="button" class="btn small primary" id="mlLinksDone">Done</button></span></div>`;
  if(!conquestLayoutEdit){
    const nEdits = mapEditList(map).length;
    return `<div class="map-layout-bar conquest-scrim"><button type="button" class="btn small" id="mlEdit" title="Move the skirmishes">📐 Layout</button><button type="button" class="btn small" id="mlLinks" title="Choose which skirmish unlocks which">🔗 Links</button><button type="button" class="btn small" id="mlNewSkirmish" title="Add a skirmish">➕ Skirmishes</button><button type="button" class="btn small" id="mlMapCards" title="${escapeAttr(TX('ui.mp-btn-tip'))}">🃏 ${escapeHtml(TX('ui.mp-title'))}</button>${typeof ui29OpenPackEditor === 'function' ? `<button type="button" class="btn small" id="mlPacks" title="${escapeAttr(TX('ui.ui29-btn-tip'))}">${escapeHtml(TX('ui.ui29-btn'))}</button>` : ''  }<button type="button" class="btn small" id="mlClearMap" title="Count every fight on this map as cleared (S rank), with its card rewards">✅ Clear map</button><button type="button" class="btn small ghost" id="mlUnclearMap" title="Set every fight on this map back to not cleared">↩ Unclear map</button><button type="button" class="btn small" id="mlPlayers" title="${escapeAttr(TX('ui.adminu1-sub'))}">👥 ${escapeHtml(TX('ui.adminu1-title'))}</button><!-- 2026-10-29 (package UI3, S8): the player list from the map's admin bar too -->
      ${nEdits ? `<button type="button" class="btn small" id="mlEdits" title="Every change to this map, with Revert">📝 Edits (${nEdits})</button>` : ''}
      <span class="ml-note">${custom ? 'Custom layout' : 'Auto layout'} · Admin</span></div>`;
  }
  const g = (v,l)=> `<button type="button" class="btn small ${mapLayoutGrid===v?'primary':'ghost'}" data-mlgrid="${v}">${l}</button>`;
  return `<div class="map-layout-bar conquest-scrim editing">
    <span class="ml-note"><b>Editing layout.</b> Drag skirmishes to move them. Arrow keys nudge the focused one.</span>
    <span class="ml-group">Grid ${g(0,'Off')}${g(2.5,'Fine')}${g(5,'Medium')}${g(10,'Coarse')}</span>
    <span class="ml-group"><button type="button" class="btn small ghost" id="mlReset" title="Drop the custom positions and go back to the generated trail">↺ Auto layout</button>
    <button type="button" class="btn small ghost" id="mlCancel">Cancel</button>
    <button type="button" class="btn small primary" id="mlSave">💾 Save${cloudCardAdmin?' & publish':''}</button></span>
  </div>`;
}
function tutPairCentred(map, pos){
  const idx = map.nodes.map((n, i)=> n.kind === 'tutorial' ? i : -1).filter(i=> i >= 0 && pos[i]);
  if(!idx.length) return pos;
  const out = pos.slice();
  idx.forEach(i=>{ out[i] = {x: map.nodes[i].stage === 2 ? 64 : 36, y: 52}; });
  return out;
}
function mapPawnStop(){ try{ if(mapPawnTl) mapPawnTl.kill(); }catch(e){} mapPawnTl = null; mapPawnTimers.forEach(t=> clearTimeout(t)); mapPawnTimers = []; }
function dungeonKeyRingHTML(){
  try{ if(!dailyDungeonsOpen()) return ''; }catch(e){ return ''; }
  const cap = dungeonKeyCap(), next = dungeonKeyCapNext(), c = canRaiseDungeonKeyCap();
  return `<div class="forge-upgrade forge-keyring" role="group" aria-label="${escapeAttr(TX('ui.keyring-title'))}">
    <div class="fu-now" title="${escapeAttr(TX('ui.keyring-tip'))}"><b>${escapeHtml(TX('ui.keyring-title'))}</b> <small>${escapeHtml(TX('ui.keyring-holds', {cap}))}</small></div>
    ${next ? `<div class="fu-next"><span>${escapeHtml(TX('ui.keyring-next', {cap: next.cap}))}</span>
      <button type="button" class="btn small primary" id="forgeKeyCapBtn" ${c.ok ? '' : 'aria-disabled="true"'}>${escapeHtml(TX('ui.keyring-btn'))}${btnCostHTML(next.cost, next.strange ? [{icon:'🔮', need:next.strange, have:ownedCount('strange-materia'), label:strangeMateriaSourceText()}] : [])}</button></div>`
      : `<div class="fu-next"><span>${escapeHtml(TX('ui.keyring-max', {cap}))}</span></div>`}
  </div>`;
}
function dungeonWeekIndex(t){ return Math.floor((dungeonDayIndex(t) + 3) / 7); }
function saveDungeonTickets(s){ try{ localStorage.setItem(DUNGEON_TICKETS_KEY, JSON.stringify(s)); }catch(e){} }
function dungeonTicketsLeft(){ return loadDungeonTickets().n; }
function isPremiumPlayer(){
  if((typeof adminModeEnabled !== 'undefined' && adminModeEnabled) || (typeof adminAllowed === 'function' && adminAllowed())) return true;
  try{ return cloudPremium === true; }catch(e){ return false; }
}
function dungeonSweepableFloor(map, node){ return !!(map && node && isDailyDungeonMap(map) && node.floor > 0 && node.floor <= dungeonBestFloor(map.id)); }
function dungeonSweepNode(map){ if(!isDailyDungeonMap(map)) return null; const best = Math.min(map.nodes.length, dungeonBestFloor(map.id)); return best > 0 ? map.nodes[best - 1] : null; }
function dungeonBestFloor(mapId){ const s = loadDungeonTickets(), map = CONQUEST_MAPS.find(m=> m.id === mapId);
  return Math.max((s.best && s.best[mapId]) | 0, map ? dungeonFloorProgress(map).done : 0); }
function dungeonFloorWon(mapId, floor){ const best = dungeonBestFloor(mapId), s = loadDungeonTickets(); s.best = s.best || {};
  s.best[mapId] = Math.max(best, floor | 0); saveDungeonTickets(s); }
function pl2CoopPaneOn(){ try{ return pl2ArenaPane === 'coop' && gdPlayerOpen(); }catch(e){ return false; } }
function pl2OpenCoopPop(id){
  id = id || 'hollow';
  document.querySelectorAll('.pl2-coop-pop').forEach(x=> x.remove());
  const w = document.createElement('div'); w.className = 'pl2-coop-pop'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', gdThemedName(id));
  w.innerHTML = `<div class="pl2-coop-back" data-pl2-coop-close></div><div class="panel dungeons-panel pl2-coop-box"><button type="button" class="pl2-coop-x" data-pl2-coop-close aria-label="✕">✕</button><div class="dg-list">${groupDungeonCardHTML(id)}</div></div>`;
  document.body.appendChild(w);
  w.addEventListener('click', e=>{ if(e.target.closest('[data-pl2-coop-close]') || e.target.closest('[data-gd-open]')) setTimeout(()=> w.remove(), 0); });
}
function dungeonKeyBadge(n){
  n = Math.max(0, Math.round(Number(n) || 0));
  return {n, text: String(n), empty: n <= 0, tip: `${dungeonTabLabel()} · ${n > 0 ? TX('ui.dungeon-keys-count', {n, cap: dungeonKeyCap()}) : dungeonNoKeysText()}`};
}
function gdMyName(){ return (myProfile && myProfile.name) || TX('ui.ar3-you'); }
function gdFloorName(idx, id){ const f = gdType(id).floors[idx]; return f ? TX(f.nameKey) : ''; }
function gdCost(){ return CoopM ? CoopM.ENERGY_COST : 5; }
function gdFillCpuSeats(start){
  try{ (start && start.seats || []).forEach(x=>{ if(x && x.cpu && !(x.deck && Object.keys(x.deck).length)){ const d = gdFillerDeck(start.seed, x.seat | 0); if(d && Object.keys(d).length){ x.deck = d; x.filler = true; } } }); }catch(e){}
}
function gdWantLocal(){ const c = document.getElementById('gdLocalOpt'); return !(sbClient && isSignedIn()) || !!(c && c.checked); }
async function gdProbeServer4p(){
  if(GD.server4p != null || !sbClient) return GD.server4p;
  try{ const { error } = await sbClient.rpc('join_coop_room_v2', {p_code: 'ZZZZZZ'}); GD.server4p = !(error && rpcMissing(error)); }catch(e){ GD.server4p = false; }
  return GD.server4p;
}
function gdCodeValid(v){ return /^[A-Z0-9]{4,6}$/.test(String(v || '')); }
function gdLocalFree(key){ try{ const o = gdLocalCodes(); delete o[key]; localStorage.setItem(GD_LOCAL_CODES_KEY, JSON.stringify(o)); }catch(e){} }
function gdPrivateClose(){ document.querySelectorAll('.gd-priv').forEach(x=> x.remove()); }
function gdCpuDelay(T, seat){ const first = !T || (T.round | 0) <= 1, ms = Math.round(first ? 500 + Math.random() * 1000 : 500 + Math.random() * 2500); try{ (GD.cpuDrawn = GD.cpuDrawn || []).push({round: T ? T.round : 0, seat, ms}); if(GD.cpuDrawn.length > 60) GD.cpuDrawn.shift(); }catch(e){} return ms; }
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
function gdShow(){
  let ov = document.getElementById('gdOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'gdOverlay'; ov.className = 'gd-overlay'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); document.body.appendChild(ov); gdWireOverlay(ov); }
  if(GD.phase === 'fight'){ gdHide(); return; }
  ov.hidden = false; document.body.classList.add('gd-open');
  gdRender();
}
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
function swapRarityIndex(r){ const i = RARITY_TIER_BANDS.indexOf(r === 'basic' ? 'starter' : (r || 'common')); return i < 0 ? 1 : i; }
function starterDeckCardIds(){
  const cfg = (typeof tutorialCfg !== 'undefined' && tutorialCfg) || STARTER_CFG_DEFAULT, out = new Set();
  ['starterShared', 'starterOtters', 'starterHummingbirds', 'starterBoth', 'starterFiller'].forEach(k=> Object.keys(cfg[k] || STARTER_CFG_DEFAULT[k] || {}).forEach(id=> out.add(id)));
  return out;
}
function cardSkillCount(d){ const e = (d && d.effects) || {}; return Object.keys(e).filter(k=> e[k] != null && e[k] !== false && e[k] !== 0 && e[k] !== '').length; }
function strictlyDominates(d, o){
  if(!d || !o || d.id === o.id) return false;
  const c = x=> +x.cost || 0, w = x=> +x.wait || 0, a = x=> +x.attack || 0, h = x=> +x.health || 0;
  if(c(d) > c(o) || w(d) > w(o) || a(d) < a(o) || h(d) < h(o) || cardSkillCount(d) < cardSkillCount(o)) return false;
  return c(d) < c(o) || w(d) < w(o) || a(d) > a(o) || h(d) > h(o);
}
function swapStrength(d){
  if(!d) return 0; const cfg = {skills: SB_DEFAULT_SKILLS, halfMiss: SB_HALF_MISS, missMult: 1.5};
  const A = +d.attack || 0, H = +d.health || 0, S = sbSkillCost(d.effects, cfg), m = sbMissMult(d, cfg), BB = typeof BramblewoodBudget !== 'undefined' ? BramblewoodBudget : null;
  return BB && BB.capScores ? BB.capScores(A, H, S, d.effects || {}, null, {m}).x1 : Math.round(((2 * A + H) * m + S) * 100) / 100;
}
function swapOptsFor(item){ return item && item.teach === 'lumber' ? {anyCost: true, legacy: true} : item && item.forced ? {legacy: true} : null; }
function deckSwapSuggestion(outId, skip){
  const defs = getCardDefs();
  const pool = getDraftableIds().filter(id=> defs[id] && !defs[id].locked && ownedForDeck(id) && (!(defs[id].cost > 0) || pitchingUnlocked()) && !pl1SwapNeverOffer(id, defs));
  return window.BramblewoodDeckCheck.suggest(myDeckCounts, pool, {defs, swapClearlyBetter, swapOutAllowed: (o, i)=> swapOutAllowed(o, i, !!outId), strength: swapStrength,
    eligible: swapEligibleDef, copyLimit: id=> deckCopyLimit(id, defs), costBracket: swapCostBracket, levelOf: getCardLevel, leaderId: myLeaderId, only: outId}, skip);
}
function dominatedDeckCard(id){
  const defs = getCardDefs(), d = defs[id]; if(!swapEligibleDef(d)) return null;
  const ids = Object.keys(myDeckCounts || {}).filter(k=> myDeckCounts[k] > 0 && k !== id && swapEligibleDef(defs[k]) && swapOutAllowed(k, id) && (swapMuchBetterOn() || strictlyDominates(d, defs[k])) && swapClearlyBetter(d, defs[k]));
  const pw = x=> (x.attack||0) + (x.health||0);
  return ids.sort((a, b)=> pw(defs[a]) - pw(defs[b]) || (defs[b].cost||0) - (defs[a].cost||0) || a.localeCompare(b))[0] || null;
}
function queueMultiDeckSwap(ids, source){
  try{
    ids = (ids || []).filter(Boolean); if(ids.length < 2 || SWAP_SKIP_SOURCES.has(source) || adminModeEnabled) return;
    pendingDeckSwap = (pendingDeckSwap || []).filter(x=> typeof x === 'object' && (x.forced || x.multi) || !ids.includes(typeof x === 'string' ? x : x.id));
    pendingDeckSwap.push({multi: ids.slice(), id: ids[0], source});
  }catch(e){}
}
function multiSwapCandidates(inId, deckLeft, defs){
  const dIn = defs[inId]; if(!swapEligibleDef(dIn)) return [];
  const pw = k=> (defs[k].attack||0) + (defs[k].health||0);
  return Object.keys(deckLeft).filter(k=> deckLeft[k] > 0 && defs[k] && swapEligibleDef(defs[k]) && swapOutAllowed(k, inId) && (swapMuchBetterOn() ? swapClearlyBetter(dIn, defs[k], {anyCost:true}) : (swapClearlyBetter(dIn, defs[k], {anyCost:true}) || swapStrength(dIn) > swapStrength(defs[k]))))
    .sort((a, b)=> (swapClearlyBetter(dIn, defs[b]) ? 1 : 0) - (swapClearlyBetter(dIn, defs[a]) ? 1 : 0) || pw(a) - pw(b) || (defs[a].cost||0) - (defs[b].cost||0) || a.localeCompare(b));
}
function pl1SwapNeverOffer(k, defs){ const d = (defs || getCardDefs())[k]; if(!d) return true;
  return pl1SwappedOut().has(k) || starterDeckCardIds().has(k) || d.rarity === 'starter' || d.rarity === 'basic' || !!d.basic || !!d.tutorial || (d.attack||0) + (d.health||0) <= 3; }
function loadRaidAttempts(){ try{ return JSON.parse(localStorage.getItem(RAID_ATTEMPTS_KEY)||'[]') || []; }catch(e){ return []; } }
function offlineRaidPanelHTML(){
  const st = currentOfflineRaid();
  if(!st) return '';
  const b = st.boss, pct = Math.max(0, Math.min(100, Math.round(st.remaining/st.max*100)));
  const msLeft = (st.cycle+1) * Ghosts.RAID.CYCLE_DAYS*24*3600*1000 - Date.now();
  const daysLeft = Math.max(1, Math.ceil(msLeft / (24*3600*1000)));
  const party = st.party.slice().sort((a,b)=> b.damage - a.damage);
  const defs = getCardDefs();
  return `<div class="panel offline-raid-panel">
    <h2>${raidBossIconHTML(b, b.icon)} ${escapeHtml(b.name)} ${st.defeated ? raidRespawnHTML(b, st, Ghosts.RAID.CYCLE_DAYS*24*3600*1000, 'or-week')   : `<span class="or-week">This week's raid · ${daysLeft} day${daysLeft===1?'':'s'} left</span>`}</h2>
    <p class="panel-sub">${escapeHtml(b.blurb||'')} Every deck that fights it this week chips down one shared health pool.</p>
    <div class="or-hp"><div class="raid-boss-hp-bar"><div class="raid-boss-hp-bar-fill" style="width:${pct}%"></div></div><span><b>${raidNum(st.remaining)}</b> / ${raidNum(st.max)} HP</span></div>
    <div class="or-actions">${st.defeated ? `<span class="conquest-rank-badge">🏆 Defeated this week — a new boss arrives in ${daysLeft} day${daysLeft===1?'':'s'}</span>`
      : `<button class="btn primary" id="offlineRaidFightBtn">⚔️ Fight (${ENERGY_COST.onlineRaid}⚡) — boss bramble ${st.nextCastleHp} HP</button>`}</div>
    <h3 class="or-party-h">Raid party this week <span class="or-count">${party.length} decks</span></h3>
    <div class="or-party">${party.map(p=>{
      const top = Object.keys(p.deck||{}).sort((x,y)=> (p.deck[y]-p.deck[x])).slice(0,3).map(id=> defs[id] ? defs[id].icon : '').join('');
      return `<div class="or-raider ${p.owner===myGhostOwnerId()?'is-me':''}" title="${escapeAttr((p.source==='seed'?'Stand-in raider':'Player deck')+' · '+Object.keys(p.deck||{}).map(id=> defs[id]?defs[id].name+' ×'+p.deck[id]:id).join(', '))}">
        ${p.avatar ? avatarHTML(p.avatar, 30) : '<span class="or-av">🛡️</span>'}
        <span class="or-name">${escapeHtml(p.owner===myGhostOwnerId() ? 'You' : (p.name||'Raider'))}</span>
        <span class="or-deck">${top}</span>
        <span class="or-dmg">−${p.damage}</span></div>`; }).join('')}</div>
  </div>`;
}
function startOfflineRaidMatch(){
  if(expeditionGuardStart(startOfflineRaidMatch)) return;
  const st = currentOfflineRaid();
  if(!st || st.defeated) return;
  if(!deckSizeOkOrWarn()) return;
  if(!spendEnergy(ENERGY_COST.onlineRaid)){
    energyShortToast(ENERGY_COST.onlineRaid);
    return;
  }
  const boss = st.boss;
  bumpQuestCounter('raidsJoined', 1);
  const myFightDeck = ownedDeckForMatch(myDeckCounts);
  const engine = makeSimEngine(getCardDefs(), nextMatchRng(), {recordEvents:true, suddenDeathCastles:false});
  const sideOf = id=> id===1?'A':'B';
  const myCharacter = myCastleDef();
  const castle = st.nextCastleHp;
  const players = {
    1: engine.newPlayer(1, myFightDeck, myCharacter),
    2: engine.newPlayer(2, boss.deck, {id:'raid-boss-'+boss.id, name:boss.name, health:brambleHp(castle), effects:{}}),
  };
  const deckTotals = {1: players[1].deck.length, 2: players[2].deck.length};
  const stats = {};
  engine.draw(players[1], 3, 'A', stats, []);
  engine.draw(players[2], 3, 'B', stats, []);
  storyBeforeFight();
  matchState = {engine, players, sideOf, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false,
    mode:'raidOffline', active:1, turnDone:{1:false,2:false}, awaitingPass:false, deckTotals, speedMult:1,
    raidBoss: boss, raidCycle: st.cycle, raidCastleStart: castle, opponentName: boss.name, leaderDefId: matchLeaderId(), leaderUid: null};
  const me = {name: (myProfile && myProfile.name) || 'You', deck: (getActiveDeck()||{}).name || 'My Deck', avatar: loadAvatar()};
  showVsScreen(me, {name: boss.name, deck: `${castle} HP of ${raidNum(st.remaining)} left`, avatar: {character:'otter', color:'night', title:'newcomer'}, icon: boss.icon, art: raidBossArt(boss)}).then(()=> renderPlay());
}
function raidEditScaled(e, d){ try{ return RaidM && RaidM.migrateRaidScale ? RaidM.migrateRaidScale(e, d) : e; }catch(err){ return e; } }
function applyCloudRaidDef(id, r){
  if(r.deleted || !r.data || !r.data.def) delete raidDefEdits[id]; else raidDefEdits[id] = r.data.def;
  try{ localStorage.setItem(RAID_DEFS_KEY, JSON.stringify(raidDefEdits)); }catch(e){}
  try{ if(playSubTab==='raid' && document.getElementById('playSubBody') && !matchState) renderRaidSubTab(document.getElementById('playSubBody')); }catch(e){}
}
function saveRaidPartAttempts(l){ try{ localStorage.setItem(RAID_PART_ATTEMPTS_KEY, JSON.stringify(l.slice(-500))); }catch(e){} }
async function adminRestartRaid(def){
  const now = Date.now(), cycle = RaidM.cycleOf(now);
  let live = false;
  if(typeof sbClient !== 'undefined' && sbClient && cloudCardAdmin){
    try{ const { error } = await sbClient.rpc('admin_restart_raid', {p_raid_id: def.id, p_instance: null}); live = !error; }catch(e){ live = false; } }
  if(live){ delete liveRaidRestarts[def.id + ':' + cycle]; try{ await liveRefreshRaidRestarts(def.id, cycle); }catch(e){} }
  else { const l = loadRaidLocalRestarts().filter(r=> r.cycle >= cycle - 1); l.push({raidId: def.id, cycle, instance: null, at: now}); try{ localStorage.setItem(RAID_RESTARTS_KEY, JSON.stringify(l.slice(-50))); }catch(e){} }
  return {live, at: now};
}
function raidStageOpts(extra){ return Object.assign({fieldRules: raidStageFieldRules, fieldName: raidStageFieldName}, extra || {}); }
function raidLocale(){ try{ const c = (window.BramblewoodI18n && window.BramblewoodI18n.current && window.BramblewoodI18n.current()) || 'en';
  return (typeof Intl !== 'undefined' && Intl.NumberFormat.supportedLocalesOf([c]).length) ? c : undefined; }catch(e){ return undefined; } }
function raidNum(n){ return Math.round(Number(n) || 0).toLocaleString(raidLocale()); }
function raidClaimsFor(def){
  const now = Date.now(), cyc = RaidM.cycleOf(now), me = myGhostOwnerId();
  let claimed = {}; try{ claimed = JSON.parse(localStorage.getItem(RAID_CLAIMS_KEY)||'{}') || {}; }catch(e){}
  const out = [];
  [cyc, cyc-1].forEach(c=>{
    const inst = myRaidInstance(def, c), cur = currentRaidAttempts(def, c, inst);
    const read = raidRowsRead(def, c); if(c < cyc && read === 'wait') return;
    const atts = read === 'yes' ? cur : cur.concat(raidOwnAttempts(def, c).filter(a=> a.pushed && (a.instance || 1) === inst));
    RaidM.raidGenerations(def, atts, now, {cycle: c, restarts: raidRestartsFor(def, c, inst)}).forEach(g=>{
      const key = raidClaimKey(def, c, g.gen, inst); if(claimed[key]) return;
      const st = RaidM.generationState(def, atts, g, c, now);
      const rw = RaidM.raidReward(def, st, me, {over: g.over || g.end <= now});
      if(rw){ out.push({key, cycle:c, reward: rw, mine: st.contributors[me] || 0}); Object.assign(out[out.length - 1], {gen: g.gen, instance: inst, rank: raidBestRankOf(def, c, g)}); }
    });
  });
  return out;
}
function raidCardIds(def){ const defs = getCardDefs(); return Object.keys(defs).filter(id=>{ const s = (defs[id] || {}).source; return s && s.kind === 'raid' && s.id === def.id && !isEasterEgg(defs[id]); }); }
function raidClaimTierLabel(t){ return t === 'top1' ? TX('ui.i2-top-n', {n: 1}) : t === 'top10' ? TX('ui.i2-top-n', {n: 10}) : t === 'top50' ? TX('ui.i2-top-n', {n: 50})   : TX('results.raid-tier-participant'); }
function raidFieldCardsHTML(rules){
  const rows = fieldConditionRows(rules || {}); if(!rows.length) return '<p class="panel-sub">No field effects.</p>';
  return rows.map((row, i)=>{ const hidden = fieldRowHidden(row.key);
    const def = {id:'__fieldcond', name: row.name.replace(/ · .*$/, ''), icon: row.icon, art: hidden ? '' : fieldArtOf(fieldArtKeyOfRow(row, rules)), rarity:'common', field:{label:'🌿 <span class="fl-w">Environment</span>', title: hidden ? '?' : row.text}};
    const card = matchFieldTileHTML(def, `field-cond env-card biome-${fieldEnvBiome(row.key)}`, `tabindex="0" role="img" style="--i:${i}" title="${escapeAttr(row.name + ': ' + (hidden ? fieldRowQTip(row) : row.text))}" aria-label="${escapeAttr('Environment: ' + row.name + '. ' + (hidden ? fieldRowQTip(row) : row.text))}"`,
      `<div class="env-line">${hidden ? '?' : escapeHtml(row.short || '')}</div><div class="env-ribbon" aria-hidden="true">Environment</div>`);
    return `<figure class="ar2-rule">${card}<figcaption><b>${row.icon} ${escapeHtml(row.name)}</b><span>${hidden ? (fieldRowGateTip(row) ? `<i>? ${escapeHtml(fieldRowGateTip(row))}</i>` : '<i>? You learn what it does the first time it happens in a fight.</i>') : keywordizeHTML(escapeHtml(row.text))}</span></figcaption></figure>`; }).join('');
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
function wireRaidHub(body){
  (body || document).querySelectorAll('[data-raid-open]').forEach(b=> b.addEventListener('click', ()=>{ selectedRaidId = b.dataset.raidOpen; raidView = 'raid'; renderRaidSubTab(document.getElementById('playSubBody')); try{ window.scrollTo({top: 0}); }catch(e){} }));
  (body || document).querySelectorAll('.raid-hub [data-raid-claim]').forEach(b=> b.addEventListener('click', ()=>{
    const def = liveRaidDefs().find(d=> d.id === b.dataset.raidId) || activeRaidDef(); if(!def) return;
    claimRaidReward(def, raidClaimsFor(def)[+b.dataset.raidClaim]); renderRaidSubTab(document.getElementById('playSubBody')); }));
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
function startRaidPartMatch(def, partId){
  if(expeditionGuardStart(()=> startRaidPartMatch(def, partId))) return;
  const st = currentRaidStateFor(def);
  const f = RaidM.fightFor(def, st, partId, raidStageOpts());
  if(!f || f.locked || f.defeated) return;
  if(def.trench && TrenchM){ let classic = false; try{ classic = adminModeEnabled && localStorage.getItem('bramblewood_classic_trench') === '1'; }catch(e){}
    if(classic) openTrenchSetup(def, partId); else startRaidFullBattle(def, partId, f, st); return; }
  if(!deckSizeOkOrWarn()) return;
  if(!payRaidAttempt(def, partId, st)) return;
  bumpQuestCounter('raidsJoined', 1);
  let defs = getCardDefs(), deck = f.deck;
  if(f.stripAbilities){
    defs = Object.assign({}, defs); deck = {};
    Object.keys(f.deck).forEach(id=>{ if(!defs[id]) return; const nid = id+'~exposed'; defs[nid] = Object.assign({}, defs[id], {id:nid, effects:{}, name: defs[id].name+' (exposed)'}); deck[nid] = f.deck[id]; });
  }
  if(f.bossAtk || f.bossHp){ defs = Object.assign({}, defs); const d2 = {};
    Object.keys(deck).forEach(id=>{ if(!defs[id]) return; const nid = f.stripAbilities ? id : id + '~raid'; defs[nid] = RaidM.stageCard(Object.assign({}, defs[id], {id:nid}), f); d2[nid] = deck[id]; }); deck = d2;
    matchDefsOverlay = {}; Object.keys(deck).forEach(id=>{ matchDefsOverlay[id] = defs[id]; }); }
  if(defs === getCardDefs()) defs = Object.assign({}, defs); const myFightDeck = ownedDeckForMatch(myDeckCounts, defs);
  const engine = makeSimEngine(defs, nextMatchRng(), {recordEvents:true, suddenDeathCastles:false, rules: f.fieldRules});
  const sideOf = id=> id===1?'A':'B';
  const myCharacter = Object.assign({}, myCastleDef()); myCharacter.health = guildScaledBramble(myCharacter.health || 30, f.castleHpPct);
  const players = {1: engine.newPlayer(1, myFightDeck, myCharacter), 2: engine.newPlayer(2, deck, {id:'raid-'+def.id+'-'+partId, name: f.part.name, health: brambleHp(f.castleHp), effects:{}})  };
  { const r = (RaidM && RaidM.raidShield) ? RaidM.raidShield(raidDefScaled(def), st, partId) : null; if(r){ const q = players[2].hq; q.shield = r.shield; q.maxShield = r.shield; q.shieldLayers = r.shield > 0 ? [r.shield] : []; } }
  const deckTotals = {1: players[1].deck.length, 2: players[2].deck.length};
  const stats = {};
  engine.draw(players[1], 3, 'A', stats, []); engine.draw(players[2], 3, 'B', stats, []);
  storyBeforeFight();
  matchState = {engine, players, sideOf, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false,
    mode:'raidOffline', active:1, turnDone:{1:false,2:false}, awaitingPass:false, deckTotals, speedMult:1,
    raidBoss: {id: def.id+':'+partId, name: `${def.name} — ${f.part.name}`, strength: 6, deck: f.deck}, raidDef: def, raidPart: partId, raidCycle: st.cycle,
    raidCastleStart: brambleHp(f.castleHp), raidRoundCap: f.rounds, opponentName: f.part.name, leaderDefId: matchLeaderId(), leaderUid: null,
    raidFieldRules: f.fieldRules, raidStage: f.stage || null, raidStageText: st.stage ? raidStageText(st.stage) : ''};
  const me = {name: (myProfile && myProfile.name) || 'You', deck: (getActiveDeck()||{}).name || 'My Deck', avatar: loadAvatar()};
  showVsScreen(me, {name: `${f.part.icon||''} ${f.part.name}`, deck: `${def.name}${f.stage ? ' · ' + String(f.stage).toUpperCase() : ''} · bramble ${brambleHp(f.castleHp)} · ${f.rounds} turns`, avatar: {character:'otter', color:'night', title:'newcomer'}}).then(()=> renderPlay());
}
function raidShieldLineHTML(def, st){ const n = raidShieldNow(def, st); if(!(n > 0)) return '';
  return `<p class="r3-note mx-raid-shield" title="${escapeAttr(TX('ui.mx-raid-shield-tip'))}"><span aria-hidden="true">🔷</span> ${escapeHtml(TX('ui.mx-raid-shield', {n}))}</p>`; }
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
function raidLowFx(){ return reducedMotion() || !fxAtLeast('low'); }
function raidStrikeBeatMs(){ return Math.max(18, Math.round((raidLowFx() ? 420 : 900) / raidSpeedOf())); }
function raidReplayReserveDrop(m, side, uid){
  const pid = side === 'A' ? 1 : 2, rows = m && m.replayReserve && m.replayReserve[pid]; if(!rows) return false;
  let hit = false; rows.forEach(o=> Object.keys(o).forEach(sl=>{ if(String(o[sl]) === String(uid)){ delete o[sl]; hit = true; } }));
  if(hit && typeof document !== 'undefined'){ const el = boardCardEl(uid); if(el && el.closest('.reserve-row')){ const e = document.createElement('div'); e.className = 'board-card empty-slot'; e.setAttribute('aria-hidden', 'true'); el.replaceWith(e); } }
  return hit;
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
function raidSmackTarget(m, round, i, a){ return raidSmackKind(round, a) === 'column' ? {kind:'column', col: raidPickColumn(m, round, i)} : {kind:'row', row: raidSmackRow(m, round, i)}; }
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
function tutorialPairDone(){
  try{ const done = (loadConquestProgress().completed || []).map(String);
    return (loadTutorialDone() || done.includes('mtut:tutorial')) && (loadTutorial2Done() || done.includes('mtut:tutorial2'));
  }catch(e){ return false; }
}
function basicCardIds(faction){
  const defs = getCardDefs();
  return Object.keys(defs).filter(id => defs[id].basic && (defs[id].basicSet || defs[id].faction)===faction).sort();
}
function tutorialFactionRewards(stage, forGrant){
  if(!TUTORIAL_FACTION_REWARDS) return null;
  let o = {}; try{ o = JSON.parse(localStorage.getItem(TUT_FACTION_RW_KEY) || '{}') || {}; }catch(e){ o = {}; }
  const defs = getCardDefs(); if(Array.isArray(o[stage])) return o[stage].filter(id=> defs[id]);
  if(forGrant === 'peek' || !loadFactionChoice() || (typeof matchState !== 'undefined' && matchState && matchState.adminTest)) return [];
  if(forGrant !== true && (stage === 2 ? loadTutorial2Done() : loadTutorialDone())) return [];
  const st = loadFactionPool(), ids = faction2TrackStep(st, stage === 2 ? 'T2' : 'T1');
  while(ids.length < TUTORIAL_FACTION_REWARDS[stage - 1]){ const id = faction2OwnDraw(st, null, ids); if(!id) break; ids.push(id); }
  saveFactionPool(st); o[stage] = ids;
  try{ localStorage.setItem(TUT_FACTION_RW_KEY, JSON.stringify(o)); }catch(e){} return ids;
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
function rel3PaintMoment(){
  const el = document.querySelector('.is-first-deck .tr-moment'); if(!el || !rel3Moment.xp) return;
  el.innerHTML = `<span class="trm is-xp">✨ ${escapeHtml(TX('ui.rel3-xp', {n: rel3Moment.xp}))}</span>` + (rel3Moment.lvl ? `<span class="trm is-lvl">⭐ ${escapeHtml(TX('ui.rel3-level', {n: rel3Moment.lvl}))}</span>` : '') + `<small class="trm-note">${escapeHtml(TX('ui.uxf-xp-note'))}</small>`;
  if(rel3Moment.lvl) el.dataset.up = '1';
  try{ document.dispatchEvent(new CustomEvent('bw-moment', {detail: {kind: 'tutorial-xp', xp: rel3Moment.xp, level: rel3Moment.lvl, up: !!rel3Moment.lvl}})); }catch(e){}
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
    <h2>🃏 Your first deck</h2>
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
function isTutorialCopySource(source){ return source === 'tutorialReward' || source === 'tutorialBonus' || source === 'starterDeck'; }
function eggChoiceForNewCopy(id){ try{ const a = myCardCopies[id] || [], c = a[a.length - 1]; if(c && c.uid) queueEggChoice(id, c.uid); }catch(e){} }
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
    if(m.fightHandIn === 'accepted') await settleFightReward(m); else fightRewardPayLocal(m);
  }
}
function fightRewardBegin(m, isFirstClear){
  m.fightFirstClear = !!isFirstClear;
  if(!m.fightSession || !sbClient || !isSignedIn() || fightRewardServerMissing){ m.fightReward = null; return; }
  m.fightReward = {local:{}, settled:false};
  setTimeout(()=>{ try{ fightRewardPayLocal(m); }catch(e){} }, 10000);
}
function fightRewardPayLocal(m){
  const fr = m && m.fightReward; if(!fr || fr.settled) return;
  fr.settled = true; fr.by = 'browser';
  Object.entries(fr.local).forEach(([k, v])=> grantCurrency(k, v));
}
async function settleFightReward(m){
  const fr = m.fightReward; if(!fr || fr.settled) return;
  let res = null;
  try{
    const { data, error } = await sbClient.rpc('claim_fight_reward', {p_session: m.fightSession});
    if(error){ if(rpcMissing(error)) fightRewardServerMissing = true; }
    else res = data;
  }catch(e){}
  if(fr.settled) return;
  if(!res || !res.decided){ fightRewardPayLocal(m); return; }
  fr.settled = true; fr.by = 'server'; fr.server = res;
  const paid = {gold: res.paid ? Number(res.gold)||0 : 0, gems: res.paid ? Number(res.gems)||0 : 0, dust: res.paid ? Number(res.dust)||0 : 0, metal: res.paid ? Number(res.metal)||0 : 0};
  Object.entries(paid).forEach(([k, v])=>{ if(v > 0) grantCurrency(k, v); });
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
function legacyCardGain(b, L){ const base = cardBaseLevel(b), cum = l=>{ let g = 0; for(let x = base + 1; x <= l; x++) g += LEGACY_STEP[x] || 0; return g; };
  const steps = [0, 1, 3, 6, 9, 10, 11]; if(L >= 11) return cum(11); let i = 0; while(i < steps.length - 1 && steps[i + 1] <= L) i++;
  const a = steps[i], c = steps[i + 1], f = (L - a) / (c - a); return cum(a) + f * (cum(c) - cum(a)); }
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
function expeditionUpdate(fn){
  const R = BramblewoodRogue, s = expeditionLoad(), out = fn(s); if(!out) return out;
  if(s.run && s.run.over && !s.run.counted) expeditionCount(s);
  try{ localStorage.setItem(R.KEY, JSON.stringify(s)); }catch(e){}
  return out;
}
function expeditionRng(rg){ let cur = null; const rnd = ()=>{ rg.rn = (rg.rn || 0) + 1; return cur(); };
  rnd.round = (r, skip)=>{ cur = seededRng(hashStr(rg.seed + ':' + r)); rg.rn = 0; for(let i = 0; i < (skip | 0); i++) rnd(); }; rnd.round(0); return rnd; }
function expResultRunHTML(m){ const run = m.rogue && m.rogue.v4 && m.rogue.kind !== 'boss' ? expeditionLoad().run : null; if(!run) return ''; const k = m.winner === 1 ? 'w' : m.winner === 2 ? 'l' : 'd', max = BramblewoodRogue.EX.HEARTS;
  return `<p class="ex4-res" role="status"><span aria-hidden="true">${'❤️'.repeat(run.hearts)}${'🤍'.repeat(Math.max(0, max - run.hearts))}</span> ${escapeHtml(TX('ui.exs-res-' + k, {n: run.wins, max: BramblewoodRogue.EX.WIN}))}</p>${k === 'l' && !run.over ? `<p class="ex4-restip"><span aria-hidden="true">💡</span> ${escapeHtml(TX('ui.exs-tip'))}</p>` : ''}${run.healed ? `<p class="ex4-restip">❤️ ${escapeHtml(TX('ui.exs-heart-back'))}</p>` : ''}`; }
function expV4Deck(s, tag, ov){
  const army = Object.assign({}, s.army), base = referenceBaseDefs(); if(s.leader && base[s.leader]) army[s.leader] = (army[s.leader] || 0) + 1;
  const levels = {}; Object.keys(army).forEach(id=> levels[id] = EXP_LEVEL);
  const tmp = {}, raw = expeditionArmyDeck(Object.assign({}, s, {army, levels}), base, tmp), deck = {}; let leader = null;
  Object.keys(raw).sort().forEach(did=>{ const id = did + tag, d = tmp[did]; ov[id] = Object.assign({}, d, {id});
    if(d.derivedFrom === s.leader && !leader){ leader = id; if(raw[did] > 1) deck[id] = raw[did] - 1; } else deck[id] = raw[did]; });
  return {deck, leader};
}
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
function ui35CodexOf(mapId){ try{ const e = UI35_CODEX[mapId]; if(!e) return null; const m = new Map(); (e.sig || []).forEach(k=>{ if(skillDefOf(k)) m.set(k, 'sig'); }); (e.side || []).forEach(k=>{ if(skillDefOf(k) && !m.has(k)) m.set(k, 'side'); }); return {map: m, e}; }catch(x){ return null; } }
function eng35GivesKeyOf(k){ const f = eng35FamilyOf(k); return (f && f.key === k && f.params && f.params.gives) || null; }
function eng35ShapeText(v){
  if(v == null) return '';
  if(typeof v !== 'object') return String(v);
  if(Array.isArray(v)) return '[' + v.join(', ') + ']';
  return Object.keys(v).map(f=> f + ' ' + (f === 'gives' ? eng35GivesText(v[f]) : eng35ShapeText(v[f]))).join(' · ');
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
function ui32McRefreshSkills(ov){
  try{ const c = ov && ov._ui32Skills, old = ov && ov.querySelector('#ui19McSkills'); if(!c) return;
    const defs = getCardDefs(), g = ui32McSkillIds(c.top, c.mapId, c.ok), tmp = document.createElement('div'); tmp.innerHTML = ui19McSkillsHTML(c.top, g.main, defs, c.ok, c.mapId, g.other);
    const fresh = tmp.firstElementChild; if(!fresh) return; if(old) old.replaceWith(fresh); else { const body = ov.querySelector('.pk1-mc-body'); if(body) body.parentNode.insertBefore(fresh, body); }
  }catch(e){}
}
function ui34StatusId(key){ return typeof key === 'string' && key.indexOf('status:') === 0 ? key.slice(7) : null; }
function ui22McTile(id, defs, role, label, fight){
  return ui39PlainTileHTML(id, defs, '', {cls: `ui40-tile ui22-rwt is-${role}`, pills: `<b class="ui47-used ui22-fight" title="${escapeAttr(fight.name)}" aria-label="${escapeAttr(fight.code + ' ' + fight.name)}" data-ui22-fight="${escapeAttr(fight.code)}">${escapeHtml(fight.code)}</b><b class="ui22-pill ui47-role is-${role}" data-ui22-role="${role}">${escapeHtml(label)}</b>`});
}
function rw3CodeOf(id){ const at = rw3NodeOf(id), i = at.indexOf(':'); return i < 0 ? '' : skirmishCode(at.slice(0, i), at.slice(i + 1)); }
function rw3Toggle(key, id, on, free){
  const st = rw3State, drop = f=>{ const o = {}; Object.keys(st[f] || {}).forEach(k=>{ const l = st[f][k].filter(x=> x !== id); if(l.length) o[k] = l; }); st[f] = o; };
  if(on && !free && ((st.r || {})[key] || []).filter(x=> x !== id).length >= RW3_MAX){ showToast(TX('ui.rw3-max', {n: RW3_MAX}), 'warn'); return false; }
  drop('r'); drop('f');
  if(on){ const f = free ? 'f' : 'r'; st[f][key] = (st[f][key] || []).concat(id); } else if(st.node){ st.node = Object.assign({}, st.node); delete st.node[id]; }
  rw3Commit(); return true;
}
function ui43TutorialCards(){ const s = new Set(); try{ const sec = mapPoolSections(mpTopOf('mtut')).find(x=> x.sub === 'mtut12'); ((sec && sec.ids) || []).forEach(id=> s.add(id)); }catch(e){} return [...s]; }
function mc3TutList(){ return [...new Set(ui43TutorialCards().concat([...mc3DeckCards().keys()]))]; }
function ui44IsSub(id){ const m = id ? mpMapById(id) : null; return !!(m && m.sub && !m.reserved && !m.endless && !m.tower && m.id !== 'mtut'); }
function ui38ConceptChipHTML(c){
  const tip = c.name + '|' + TX('ui.ui38-concept-tip', {animal: c.animal, element: c.element, rarity: c.rarity}) + ' ' + String(c.role || '').replace(/\|/g, '/');
  return `<span class="vis4-mc-card is-chip ui38-concept" role="img" tabindex="0" data-zoom-tip="${escapeAttr(tip)}" aria-label="${escapeAttr(c.name)}">${cardChipHTML({name: c.name, rarity: c.rarity, icon: ' '}, {noDefid: true, extraClass: 'ui38-cchip'})}</span>`;
}
function ui29Save(){ try{ localStorage.setItem(UI29_PICKS_KEY, JSON.stringify(ui29Picks)); localStorage.setItem(UI29_ADD_KEY, JSON.stringify(ui29Added)); }catch(e){} }
function ui29OtherName(k){ return ({starter: TX('ui.ui29-list-starter'), base: TX('ui.ui29-list-base'), otters: TX('ui.ui29-list-otters'), hummingbirds: TX('ui.ui29-list-hummingbirds'), shared: TX('ui.ui29-list-shared')})[k] || k; }
function ui29Lists(){
  const out = [], seen = new Set(); let packs = []; try{ packs = shopPacksAll(); }catch(e){}
  packs.forEach(p=>{ if(!p || !p.id || seen.has(p.id)) return; seen.add(p.id); out.push({key: p.id, plan: p.baseId || p.id, kind: 'shop', name: p.name, icon: p.icon || '📦', pool: +p.pool || 1, adv: !!p.advanced}); });
  if(!packs.some(p=> (+p.pool || 1) === 4)) out.push({key: 'pack4', plan: 'pack4', kind: 'unsold', name: TX('ui.ui29-pack4'), icon: '📦', pool: 4});
  UI29_OTHER.forEach(([k, ic])=> out.push({key: k, plan: k, kind: k === 'starter' || k === 'base' ? k : 'faction', name: ui29OtherName(k), icon: ic}));
  return out;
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
function startSandboxMatch(){
  const engine = makeSimEngine(getCardDefs(), nextMatchRng(), {recordEvents:true});
  const sideOf = id=> id===1?'A':'B';
  const players = {
    1: engine.newPlayer(1, {}, null),
    2: engine.newPlayer(2, {}, null),
  };
  const deckTotals = {1:0, 2:0};
  const stats = {};
  sandboxTarget = {pid:1, side:'left'};
  sandboxSearch = '';
  storyBeforeFight();
  matchState = {engine, players, sideOf, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false,
    mode:'sandbox', active:1, turnDone:{1:false,2:false}, awaitingPass:false, deckTotals, speedMult:1,
    leaderDefId:null, leaderUid:null};
  lastBoardSig = {1:null, 2:null};
  knownBoardUids = new Set();
  renderPlay();
}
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
function testKitLoadPrefs(){
  const s = testKitDefaultState();
  try{ const p = JSON.parse(localStorage.getItem(TESTKIT_PREFS_KEY)||'null'); if(p && typeof p==='object') ['sel','attack','health','dmgType','skills','extraEffects','others','speed','triggers'].forEach(k=>{ if(p[k]!==undefined) s[k]=p[k]; }); }catch(e){}
  if(!TESTKIT_SPEEDS.includes(s.speed)) s.speed = 1;
  return s;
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
function testKitSelectedSummaryHTML(){
  const d = getCardDefs()[testKit.sel]; if(!d) return '';
  const lines = (()=>{ try{ return describeEffects(d).filter(l=>!/^Costs /.test(l)).map(escapeHtml).join('<br>'); }catch(e){ return ''; } })();
  return `<div class="tk-summary"><div class="tk-summary-ico">${cardIcoHTML(d)}</div><div><div class="tk-summary-name">${escapeHtml(d.name)}</div><div class="tk-summary-stats">⚔ ${d.attack||0} · ❤ ${d.health||0}${d.dmgType && d.dmgType!=='physical' ? ' · '+escapeHtml(d.dmgType) : ''}</div>${lines?`<div class="tk-summary-fx">${lines}</div>`:''}</div></div>`;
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
function fxlHqFill(P, sc){ [1, 2].forEach(pid=>{ const hq = P[pid].hq; hq.hp = (pid === 1 && sc && sc.hqHurt > 0) ? Math.max(1, Math.min(hq.hp, hq.maxHp)) : hq.maxHp; }); }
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
function fxlSweep(){
  try{ clearTimeout(lightningTimer); lightningTimer = null; }catch(e){}
  try{ SoundKit.stopAll(); }catch(e){}
  if(!fxLib || !fxLib.bodyKids) return;
  [...document.body.children].forEach(el=>{ if(!fxLib.bodyKids.has(el) && el.getAttribute('aria-hidden') === 'true' && !el.id) el.remove(); });
  document.documentElement.classList.remove('bw-resolving');
}
function fxlRenderControls(){
  if(!fxLib || !fxLib.ui) return;
  const off = !fxLib.sc || fxLib.sc.unsupported;
  fxLib.ui.controls.innerHTML = `<button type="button" class="btn primary" id="fxlPlay" ${fxLib.busy || off ? 'disabled' : ''}>${fxLib.busy ? '⏳ Playing…' : '▶ Play'}</button>
    <button type="button" class="btn" id="fxlReset" ${fxLib.busy ? 'disabled' : ''}>↻ Reset</button>
    <div class="tk-speed" role="radiogroup" aria-label="Speed">${[0.5, 1].map(s=> `<button type="button" class="tk-speed-btn ${fxLib.speed === s ? 'is-on' : ''}" role="radio" aria-checked="${fxLib.speed === s}" data-fxlspeed="${s}">${s}×</button>`).join('')}</div>
    ${fxLib.pending ? '<span class="panel-sub">Switching after this play…</span>' : ''}`;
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
function adminManageCardsGridHTML(){
  const defs = getCardDefs();
  const q = adminCardSearch.trim().toLowerCase();
  if(adminPoolOnly) return adminPoolGridHTML();
  if(adminArtRejectedOnly) return adminArtRejectedGridHTML();
  if(!q) return '<p class="panel-sub">Type a card name above to find it, or use Create a Card.</p>';
  const matches = Object.keys(defs).filter(id=>defs[id].name.toLowerCase().includes(q)).sort((a,b)=>defs[a].name.localeCompare(defs[b].name)).slice(0,60);
  if(!matches.length) return '<p class="panel-sub">No cards match that search.</p>';
  return `<div class="grid-view admin-manage-grid">${matches.map(id=>cardTileHTML(defs[id],{extraClass:'admin-manage-tile'})).join('')}</div>`;
}
function packsetArr(a){ return [...new Set((Array.isArray(a) ? a : []).filter(x=> typeof x === 'string' && x))]; }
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
function adminu1ErrorText(err){
  const s = String((err && (err.message || err.code)) || err || '');
  if(/PGRST202|42883|does not exist|not find the function|schema cache/i.test(s) || (err && err.code === 'PGRST202')) return TX('ui.adminu1-missing');
  if(/42501|not allowed|permission denied/i.test(s)) return TX('ui.adminu1-denied');
  return TX('ui.adminu1-error', {msg: s || '?'});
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
function raidAttemptRowHTML(a){
  const who = a.profile_id ? 'a player' : 'a placeholder deck';
  const resultCls = a.result==='win' ? 'raid-attempt-win' : 'raid-attempt-loss';
  const when = a.fought_at ? new Date(a.fought_at).toLocaleString() : '';
  const boss = (cloudRaidBosses||[]).find(b=>b.id===a.boss_id);
  return `<div class="raid-attempt-row ${resultCls}">
    <span class="raid-attempt-result">${a.result==='win'?'🏆':'💀'}</span>
    <span class="raid-attempt-desc">${who} fought <b>${boss?escapeHtml(boss.name):escapeHtml(a.boss_id)}</b> — ${a.result==='win'?'won':'lost'}${a.rounds?` in ${a.rounds} rounds`:''}</span>
    <span class="raid-attempt-when">${when}</span>
  </div>`;
}
function deckCopyProblemText(p){ const d = getCardDefs()[p.id] || {}; return p.n > p.cap ? TX('toast.pg-deck-over-copy-limit', {name: d.name || p.id, n: p.n, cap: p.cap, rarity: _t(rarityDef(d.rarity || 'common').label)}) : TX('toast.pg-deck-over-owned', {name: d.name || p.id, n: p.n, owned: p.owned}); }
function deckLooksAll(){
  if(myDeckLooks) return myDeckLooks;
  let o = null; try{ o = JSON.parse(localStorage.getItem(DECK_LOOKS_KEY) || 'null'); }catch(e){}
  if(!o || typeof o !== 'object'){ o = legacyDeckLooks(myDeckCounts); try{ localStorage.setItem(DECK_LOOKS_KEY, JSON.stringify(o)); }catch(e){} }
  myDeckLooks = o; return o;
}
function saveDeckLooks(){ try{ localStorage.setItem(DECK_LOOKS_KEY, JSON.stringify(deckLooksAll())); }catch(e){} }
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
function lookStyle(id, key){ return key === 'shiny' ? `--shiny-hue:${shinyHue(id)}deg;` : ''; }
function setDeckCopyPicks(id, uids){ const all = deckLooksAll(); const p = all['~picks'] = (all['~picks'] && typeof all['~picks'] === 'object') ? all['~picks'] : {};
  if(uids && uids.length) p[id] = uids.slice(); else delete p[id]; if(!Object.keys(p).length) delete all['~picks']; }
function neFanClose(){ if(!neFanState) return; clearTimeout(neFanState.t); const f = neFanState.el; neFanState = null; if(f){ f.classList.add('is-out'); setTimeout(()=> f.remove(), reducedMotion() ? 0 : 140); } }
function deckSwapCornerHTML(id, d){ return swapEligibleDef(d) && id !== myLeaderId ? `<button type="button" class="dchip-swap" data-swap="${id}" aria-label="${escapeAttr(TX('ui.deck2-suggest-for', {name: d.name}))}" title="${escapeAttr(TX('ui.deck2-suggest-for', {name: d.name}))}">⇄</button>` : ''; }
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
  try{ packHoldForReplay = 0; }catch(e){}
  standardMatchActive = false;
  if(matchState && matchState.openedMap) mapPaidNote(matchState);
  try{ battleNoticeClear(); document.body.classList.remove('ex4-fight'); }catch(e){}
  if(!(opts && opts.keepResume) && matchState && matchState.mode !== 'tutorial') bumpFightSerial();
  try{ EMOTE_LAST_HIT.clear(); }catch(e){}
  try{ document.querySelectorAll('body > .speech-bubble').forEach(b=> b.remove()); barkCurrent = null; }catch(e){}
  SoundKit.stopAll();
  document.documentElement.classList.remove('bw-resolving'); document.body.classList.remove('match-ended'); syncFightTimeScale(null);
  if(coachOpen && coachOpen.tip && !coachSeen.has(coachOpen.tip.id)) coachPendingId = coachOpen.tip.id;
  hideCoachTip();
  if(!(opts && opts.keepResume)){ const sn = loadResumeSnapshot(); if(!(sn && ['rogue', 'raidOffline', 'coop'  ].includes(sn.mode) && matchState && sn.matchUid !== matchState.matchUid)) clearResumeSnapshot(); }
  try{ pl1NoteXpForMap(matchState); }catch(e){}
  if(matchState && matchState.testKit) stopTestKit();
  if(matchState && matchState.mode==='async') clearAsyncMatchState();
  if(matchState && matchState.mode==='liveRanked') leaveLiveMatch();
  matchState = null; renderPlay();
  restoreMatchReturnSpot();
}
function raidClockPillHTML(m){ const off = m.coopRoundOffset | 0  , cap = (m.raidRoundCap|0) - off, n = Math.max(1, Math.min(cap, (m.round || 1) - off)), last = n >= cap;
  return `<span class="bf-turn-pill raid-clock${last ? ' is-last' : ''}" aria-hidden="true">${escapeHtml(TX('ui.u3-turn', {n: m.coop ? n + '/' + cap : n  }))}</span>`; }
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
function gravitySideAt(rowEl, x){
  const m = matchState; const rect = rowEl.getBoundingClientRect(); let mid = rect.left + rect.width/2;
  try{ const pl = m && m.players[viewerHandPid(m)]; const kids = [...rowEl.querySelectorAll(':scope > .board-card')];
    const c = pl && kids[pl.row.left.length]; if(c){ const r = c.getBoundingClientRect(); if(r.width) mid = r.left + r.width/2; } }catch(e){}
  return x < mid ? 'left' : 'right';
}
function heldCardDef(){ const t = document.querySelector('#handStrip .card-tile.dragging, #leaderWidget.dragging'); return t ? getCardDefs()[t.getAttribute('data-defid')] || {} : null; }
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
function speedUnlockNews(steps){
  let seen = []; try{ seen = JSON.parse(localStorage.getItem(SPEED_ANNOUNCED_KEY) || '[]') || []; }catch(e){ seen = []; }
  const fresh = (steps || []).filter(s=> s > 1 && !seen.includes(s)); if(!fresh.length) return null;
  try{ localStorage.setItem(SPEED_ANNOUNCED_KEY, JSON.stringify([...new Set(seen.concat(fresh))])); }catch(e){}
  return Math.max(...fresh);
}
function cancelBattlefieldRecenter(){
  if(battlefieldPanRecenterTimer){ clearTimeout(battlefieldPanRecenterTimer); battlefieldPanRecenterTimer = null; }
}
function rzFocus(g, z){
  const F = g.F, O = g.O, yc = (g.top + g.bot) / 2;
  return rzClamp(g, z, F.l + F.w / 2 - O.x - z * (g.xc - O.x), F.t + F.h / 2 - O.y - z * (yc - O.y));
}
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
function vis3ShieldAmount(c){ return c ? Math.max(0, (Number(c.shield) || 0) + (Number(c.tempHp) || 0) + (Number(c.tempHpR) || 0)) : 0; }
function vis4ShieldHit(el){
  if(!el || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  const {r} = vis4ShieldRect(el), rip = vis4ShieldRect(el, 'is-ripple').r;
  gsap.timeline({onComplete:()=> r.remove()}).to(r, {opacity:1, duration:.06}).to(r, {opacity:0, duration:.42, delay:.16, ease:'power1.in'});
  gsap.timeline({onComplete:()=> rip.remove()}).to(rip, {opacity:.9, duration:.05}).to(rip, {scale:1.12, opacity:0, duration:.5, ease:'power2.out'});
  try{ const t = el.querySelector('.card-tile') || el; t.animate([{filter:'brightness(1)'}, {filter:'brightness(1.25)'}, {filter:'brightness(1)'}], {duration:260}); }catch(e){}
}
function ui7IsHeld(c){ return !!c && HELD_STATUSES.some(k=> c[k] > 0); }
function ui30TickCls(uid, kind){ const t = uid != null && UI30_TICK[uid + ':' + kind]; return (t && Date.now() - t < 450 && ui30TickOn()) ? ' ui30-tick' : ''; }
function ui14ChipCount(b){ return String(b).replace(/([^\d+\-−])1<\/span>$/, '$1</span>'); }
function statusChipsHTML(badges){
  if(!badges || !badges.length) return '';
  badges = badges.map(ui14ChipCount);
  const n = badges.filter(b=> !/abadge en20-water/.test(b)).length, over = STATUS_CHIP_SLOTS.filter(k=> n > k);
  const more = over.length ? `<span class="sc-more" aria-hidden="true" ${over.map(k=> `data-m${k}="+${n - k + 1}"`).join(' ')}></span>` : '';
  return `<div class="badges-bottom status-chips${over.map(k=> ' o' + k).join('')}">${badges.join('')}${more}</div>`;
}
function trCrownHTML(c, d){ if(!c || !c.crowned) return '';
  const tip = TX('ui.crown-badge', {skills: grantText(kinglyOfApp((d && d.effects) || {}))});
  return `<span class="crown-badge" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">👑</span>`; }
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
function dangerState(){ let st = null; try{ st = JSON.parse(localStorage.getItem(DANGER_STATE_KEY) || 'null'); }catch(e){} return (st && typeof st === 'object') ? st : {step: Math.max(0, DANGER_LADDER.indexOf(dangerFrom())), used: 0}; }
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
function boardPosSnapshot(m){
  const out = new Map(); if(!m || !m.players) return out;
  [1,2].forEach(pid=>{ const pl = m.players[pid]; if(!pl || !pl.row) return;
    ['left','center','right'].forEach(lane=> (pl.row[lane]||[]).forEach((c, idx)=>{ if(c && !c.gap && c.uid != null) out.set(String(c.uid), {pid, lane, idx, card:c, hp:c.hp  }); })); });
  return out;
}
function pitchYieldPreviewHTML(defId){
  const {resource, amount} = pitchYieldOf(defId);
  const meta = PITCH_RESOURCE_META[resource] || PITCH_RESOURCE_META.lumber;
  return `+${amount} ${meta.glyph}`;
}
function discardZoneTitle(defId){
  if(defId){
    const {resource, amount} = pitchYieldOf(defId);
    return `Discard this card for +${amount} ${RESOURCE_LABEL[resource]||resource}`;
  }
  const generic = pitchYieldOf(null);
  return `Drag a card here to discard it for +${generic.amount} ${RESOURCE_LABEL[generic.resource]||generic.resource}. Discarded cards pile up here as your Graveyard.` + (pitchAllowedIn(matchState) ? ' ' + TX('ui.ui2-pitch-shift') : '');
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
function fightAnimating(){ try{
  if(window.gsap && gsap.globalTimeline.getChildren(true, true, false).some(t=> t.isActive() && t.repeat() !== -1)) return true;
  return document.getAnimations().some(a=> a.playState === 'running' && isFinite(a.effect && a.effect.getComputedTiming().endTime)); }catch(e){ return false; } }
function dbgPhase(m){ return !m ? '' : m.over ? 'over' : m._upkeep ? 'upkeep' : m.resolving ? 'fight' : m._coachWait ? 'lesson' : m._committing ? 'commit' : 'turn'; }
function dbgLock(m){ const now = performance.now(); return !m ? null : {resolving: !!m.resolving, upkeep: !!m._upkeep, lesson: !!m._coachWait, awaitingPass: !!m.awaitingPass, autoBusy: !!m._autoBusy,
  committingMs: m._committing ? Math.round(now - (m._committingAt || now)) : 0, quietMs: m.resolving ? Math.round(now - (m._rrBeat || now)) : 0, step: m._replayIdx,
  prompt: [...document.querySelectorAll('.coach-tip, #npcPromptOverlay:not([hidden]), .dialogue-overlay:not([hidden]), .modal-overlay:not([hidden]), .vs-screen')].map(e=> e.id || String(e.className).slice(0, 60)).slice(0, 4)}; }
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
function battle1Finishing(m, on){ if(!!m.finishing === on) return; if(on){ m._finishSpeed = m.speedMult; m.speedMult = 20; } else m.speedMult = m._finishSpeed; m.finishing = on; syncFightTimeScale(m); }
function zonePeekGroup(list){ const order = [], cnt = new Map(); list.slice().reverse().forEach(e=>{ const id = e && (e.defId || e); if(!id) return; if(!cnt.has(id)){ cnt.set(id, 0); order.push(id); } cnt.set(id, cnt.get(id) + 1); }); return order.map(id=> zonePeekMiniHTML(id, cnt.get(id))).join(''); }
function vfxgDesperado(c, d){ if(!c || c.cageOf || !(c.hp > 0)) return false; d = d || (getCardDefs()[c.defId] || {}); return !!((d.effects || {}).desperado && isLowHp(c)); }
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
function displayHqDamage(mm, side, dmg){
  if(!mm || !mm.displayHqHp){ updateHqHpDisplay(side); return; }
  let left = Math.max(0, dmg||0);
  if(mm.displayHqShield && mm.displayHqShield[side] > 0 && left > 0){ const soak = Math.min(mm.displayHqShield[side], left); mm.displayHqShield[side] -= soak; left -= soak; }
  mm.displayHqHp[side] = Math.max(0, mm.displayHqHp[side] - left);
  updateHqHpDisplay(side, mm.displayHqHp[side]);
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
  if(hpText) hpText.innerHTML = `<i class="sg">❤</i>${Math.max(0,hp)}`;
  updateCastleCracks(el, hp, hq.maxHp);
  updateHpRibbon(side, hp);
  castleShieldSync(side, hpOverride!==undefined && m.displayHqShield ? m.displayHqShield[side] : undefined);
}
function playChainBreakFlourish(uid){
  const el = boardCardEl(uid); if(!el) return;
  const chainEl = el.querySelector('.chain-overlay'); if(!chainEl){ el.classList.remove('is-chained'); return; }
  chainEl.classList.add('chain-breaking');
  setTimeout(()=>{ chainEl.remove(); el.classList.remove('is-chained'); }, 520);
}
function pl2WrapNum(el){
  const sp = el.querySelector('.amend-up, .amend-down'); if(sp){ sp.classList.add('pl2-num'); return sp; }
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
function waterRippleAt(el){
  if(!fxAtLeast('med')) return;
  try{
    if(!el || !battleWeather || !battleWeather.wave || !WATER_KINDS.has(battleWeather.kindId)) return;
    const bf = document.getElementById('battlefieldEl'); if(!bf) return;
    const b = bf.getBoundingClientRect(), r = el.getBoundingClientRect();
    battleWeather.wave((r.left + r.width/2 - b.left)/b.width, (r.top + r.height*0.9 - b.top)/b.height, [0.55, 0.8, 1], 0.45, 1000);
  }catch(e){}
}
function enemyLeaderLandMs(){ try{ const mult = (matchState && matchState.speedMult) || 1, handDur = Math.max(0.12, entranceCardTweenDur(mult)*0.62); return Math.round(Math.max(.12, handDur*0.82)*1000); }catch(e){ return 380; } }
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
function mistLines(m){ return [MISTY_TEXT].concat(mistHidesMoon(m) ? [MISTY_MOON_TEXT] : []); }
function phasePillShows(m){ return !!(dayNightOn(m) && matchPhaseMatters(m) && m.engine.getPhase()); }
function matchFieldTileHTML(def, cls, attrs, badges){
  const html = cardTileHTML(def, {inPlay:true, size:'compact'  , extraClass:'match-field-tile ' + cls, extraAttrs: attrs});
  return badges ? html.replace(/<\/div>\s*$/, badges + '</div>') : html;
}
function tideMotionPx(k){ return k === 'ebb' ? TIDE_EBB_MOTION : (k === 'flow' || k === 'high') ? TIDE_FLOOD_MOTION : TIDE_MOTION_BASE; }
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
async function acceptDrawOffer(){
  const m = matchState; if(!m || m.over || m.resolving || !m.drawOffered) return;
  document.querySelectorAll('.draw-offer').forEach(x=> x.remove());
  m.forcedWinner = 0; m.endReason = 'drawOffer';
  await resolveRound();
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
function tutLeaderWaitEl(){ const c = tutLeaderCard(matchState); const b = c && boardCardEl(c.uid); return (b && b.querySelector('.wait-ring, .waitbadge, [class*="wait"]')) || b || null; }
function pitchLessonCostly(m){ const me = pitchLessonMine(m); return coachHandEl(d=> (d.cost||0) > (me.lumber||0)); }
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
function expLook(cat){ const it = COS.item(COS.worn(cat)); return it ? it.glyph : ''; }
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
function p3Slug(it){ return it ? it.id.split(':')[1] : ''; }
function p3TileFinish(id){ const d = getCardDefs()[id], own = myCardCopies[id] || []; if(!d) return '';
  const m = copyFinishClass(d, own.find(c=> c && c.foil && c.finish) || own.find(c=> c && c.foil)).match(/\bholo-([a-z]+)/); return m ? m[1] : ''; }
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
  return `<figure class="wl-quote"><blockquote>“${escapeHtml(q)}”</blockquote><figcaption>— ${escapeHtml(who)}</figcaption></figure>`;
}
function gloryBadgesHTML(m){
  if(!m.conquestRankEarned || m.winner!==1) return '';
  const reward = m.conquestRewardEarned;
  return `<div class="wl-glory">
    <span class="rank-hex wl-rank rank-${m.conquestRankEarned}" title="${escapeAttr(rankExplain(m.conquestRankEarned, m))}" aria-label="${escapeAttr(TX('results.rank', {conquestRankEarned: m.conquestRankEarned}))}"><i aria-hidden="true"></i><b>${m.conquestRankEarned}</b></span>
    ${reward && reward.isFirstClear ? `<span class="wl-firstclear" title="${escapeAttr(TX('results.first-time-clearing-this-fight-a'))}"><span>${TX('results.first-clear')}</span></span>` : ''}
  </div>`;
}
function isEggRewardCard(d){ return !!(d && d.hatchInto && (/^egg-/.test(d.id || '') || (d.source && d.source.egg))); }
function eggCardRewardNote(){
  let where = '';
  try{ if(!featureUnlocked('nest')){ const sp = FEATURE_SPOTS.find(x=> x.key === 'nest'), mp = sp && CONQUEST_MAPS.find(x=> x.id === sp.map);
    where = ' ' + TX('results.egg-nest-on-map', {n: sp ? sp.mapNumber : 4, where: mp ? ` (${mp.name})` : ''}); } }catch(e){}
  return TX('results.egg-card-hatch') + where;
}
function res3BabyCardDef(type){
  const bi = babyRewardInfo(type), egg = getCardDefs()[res3EggCardId(bi.type) || ''] || {};
  return Object.assign({}, egg, {id: 'res3-baby-' + bi.type, name: TX('results.res3-baby-name', {type: bi.name}), icon: bi.icon, art: (getCardDefs()[NEST_BABY_ART[bi.type]] || {}).art || null  , artUrl: null, image: null, effects: {}, rarity: 'rare'});
}
function res3MapBannerHTML(mapId, opened){
  const map = CONQUEST_MAPS.find(x=> x.id === mapId); if(!map) return '';
  const n = (map.nodes || []).filter(x=> x.kind !== 'tutorial' && x.kind !== 'raidboss' && !x.hidden).length, num = (()=>{ try{ return mapNumberOf(mapId); }catch(e){ return null; } })();
  return `<div class="res3-map-banner map-theme-${escapeAttr(mapId)}${MAP_ART_IDS.has(mapId) ? ' has-art' : ''}" tabindex="0" data-tip="${escapeAttr(TX('results.new-conquest-region', {blurb: map.blurb || ''}))}"><span class="res3-mb-kicker">${escapeHtml(TX('results.res3-new-map'))}${num != null ? ` · ${escapeHtml(TX('results.res3-map-n', {n: num}))}` : ''}</span><b class="res3-mb-name">${map.icon ? `<span aria-hidden="true">${map.icon}</span> ` : ''}${escapeHtml(map.name)}</b><span class="res3-mb-fights">${escapeHtml(TX('results.res3-map-fights', {n: Math.max(n, opened || 0)}))}</span></div>`;
}
function nextBattleButtonHTML(m){
  if(m.openedMap && m.winner === 1) return `<button class="btn primary big" id="wlNextMapBtn">${TX('results.next', {name: escapeHtml(CONQUEST_MAPS.find(x=> x.id === m.openedMap).name)}).replace(/\s*⚔️/, '')}</button>`;
  const nb = m.nextBattle; if(!nb || m.winner!==1) return '';
  const e = fightEnergyCost(nb.mapId, nb.node);
  if(m.mode==='tutorial') return '';
  if(isDailyDungeonMap(CONQUEST_MAPS.find(x=> x.id === nb.mapId)) && dungeonTicketsLeft() <= 0) return `<button class="btn primary big is-nokeys" id="wlNextBattleBtn" data-energy-cost="${e||0}" data-no-keys="1" aria-disabled="true" title="${escapeAttr(dungeonNoKeysText())}">${TX('results.next', {name: escapeHtml(nb.node.name)})}</button>`;
  return `<button class="btn primary big" id="wlNextBattleBtn" data-energy-cost="${e||0}" ${currentEnergy() < (e||0) ? 'aria-disabled="true"' : ''} title="${escapeAttr(nb.node.name + (currentEnergy() < (e||0) ? ` ${TX('results.needs-you-have', {e, currentEnergy: currentEnergy()})}` : ''))}">${TX('results.next', {name: escapeHtml(nb.node.name)})}</button>`;
}
function liveResultHTML(m){
  if(m.mode!=='liveRanked') return '';
  const note = m.liveResultNote === 'waiting' ? 'results.secdb1-waiting' : m.liveResultNote === 'disputed' ? 'results.secdb1-disputed' : null;
  return `<div class="winloss-conquest-rewards live-result">${m.liveRankAfter ? `
      <span class="hud-pill" role="status">${escapeHtml(TX('ui.rank2-live'))}</span>
      ${m.liveOpponentName ? `<span class="hud-pill" title="${escapeAttr(TX('results.who-you-played'))}">${TX('results.vs-2', {liveOpponentName: escapeAttr(m.liveOpponentName)})}</span>` : ''}` : note ? `
      <span class="hud-pill" role="status">${TX(note)}</span>` : `
      <span class="hud-pill" role="status">${escapeHtml(TX('ui.rank2-live'))}</span>`}
    </div>`;
}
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
function chest4Face(kind, id){
  if(kind === 'currency') return (CURRENCY_META[id] || {}).glyph || '';
  if(kind === 'egg') return escapeHtml((EGG_KINDS[id] || {}).icon || '🥚');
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
function chest1ItemsOfMatch(m){ const r = m.conquestRewardEarned || {}, n = chest1NodeOf(m);
  const out = chest1Items({gold: r.gold, dust: r.dust, gems: m.conquestGemsEarned, blossoms: m.conquestBlossomsEarned, metal: m.conquestMetalEarned, food: m.conquestFoodEarned, cards: [...new Set(m.rewardCardIds || m.conquestCardsEarned || [])], materia: m.conquestMateriaEarned, egg: m.conquestEggDrop}); out.slots = true;
  out.moment = !!(n && (/boss$/.test(n.kind || '') || n.kind === 'dungeon')); return out; }
function loot1Eligible(m){ if(!m || m.mode !== 'conquest' || !m.conquestNode || m.adminTest || m.towerReplay || m.rewardDuplicate || m.coop || m.raidFull) return false; const n = chest1NodeOf(m); return !(n && n.kind === 'tutorial'); }
function replayGuardSnap(c){ c = c || {}; return {shield:c.shield||0, tempHp:c.tempHp||0, shellUntil:c.shellUntil, shellArmor:c.shellArmor||0, thornsBonus:c.thornsBonus||0, smoke:c.smoke||0, exposed:c.exposed||0}; }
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
function playRowsSelectHTML(id, v){ v = PLAY_ROWS.includes(v) ? v : PLAY_ROWS_DEFAULT;
  return `<select id="${escapeAttr(id)}"><option value="own"${v === 'own' ? ' selected' : ''}>${escapeHtml(TX('ui.play-rows-own'))}</option><option value="any"${v === 'any' ? ' selected' : ''}>${escapeHtml(TX('ui.play-rows-any'))}</option></select>`; }
function hitExplosionVfx(uid, dmgType, attDefId){
  const el = boardCardEl(uid); if(!el) return;
  const burst = document.createElement('div');
  const elemGlyph = ELEMENTAL_BURST_GLYPH[dmgType];
  let fencer = false; try{ const ad = attDefId && getCardDefs()[attDefId]; fencer = !!(ad && ad.effects && ad.effects.fencing); }catch(e){}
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
function pl2BrambleHitFx(el, tier){
  const tile = pl2BrambleTile(el); if(!tile || reducedMotion()) return;
  if(typeof fxAtLeast !== 'function' || fxAtLeast('low')){
    const f = document.createElement('span'); f.className = 'pl2-hq-flash'; f.setAttribute('aria-hidden', 'true'); tile.appendChild(f);
    const a = f.animate ? f.animate([{opacity: .85}, {opacity: 0}], {duration: 220 + 40 * (tier || 1), easing: 'ease-out', fill: 'forwards'}) : null;
    if(a) a.onfinish = ()=> f.remove(); else setTimeout(()=> f.remove(), 300);
  }
  pl2BrambleChips(tile, {n: 2 + 2 * Math.min(4, tier || 1), dir: 'out'});
}
function denyShake(el){
  if(!el) return;
  el.classList.remove('deny-shake'); void el.offsetWidth;
  el.classList.add('deny-shake');
  setTimeout(()=> el.classList.remove('deny-shake'), 420);
  SoundKit.deny();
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
function uip1Bones(d){ return !!d && (d.subtype === 'undead' || (d.species || []).includes('Undead')); }
function riseUpFx(el){
  if(!el || !el.isConnected || reducedMotion() || !fxAtLeast('low') || !el.animate) return;
  let bones = false; try{ bones = uip1Bones(getCardDefs()[uip1DefOf(el)]) && !!(window.FX && FX.V && FX.V.skeletonRise); }catch(e){}
  if(bones){ const go = ()=>{ if(el.isConnected) FX.V.skeletonRise(el, {level: fxLevel(), speed: 1.6}); }; if(hasGsap()) gsap.delayedCall(.2, go); else go(); }
  else try{ if(typeof uip1RiseSound === 'function') uip1RiseSound(el); }catch(e){}
  const r = ui23Rect(el.getBoundingClientRect()); if(!r) return;
  const host = fxHostAt(el, 950, r);
  const dirt = (typeof uip1Riser === 'function' && uip1Riser(uip1DefOf(el))) ? 11 : 6;
  for(let i = 0; i < dirt; i++){ const d = document.createElement('i'); d.className = 'fx6-dust'; d.style.left = (6 + i*(88/dirt)) + '%'; host.appendChild(d);
    const dx = (i - dirt/2 + .5)*9 + (i % 2 ? 4 : -4);
    d.animate([{transform:'translate(-50%, 0) scale(.4)', opacity:0}, {transform:`translate(calc(-50% + ${dx*.4}px), -8px) scale(1)`, opacity:.75, offset:.25}, {transform:`translate(calc(-50% + ${dx}px), -26px) scale(1.7)`, opacity:0}], {duration:700 + (i % 3)*60, delay:i*35, easing:'ease-out', fill:'forwards'}); }
}
function sporePuffVfx(el, o){
  o = o || {}; if(!el || !el.isConnected || !fxAtLeast('low') || !el.animate) return;
  const r = ui23Rect(el.getBoundingClientRect()); if(!r) return;
  const calm = reducedMotion(), host = fxHostAt(el, 1050, r), n = calm ? 1 : (o.n || 5);
  for(let i = 0; i < n; i++){ const p = document.createElement('i'); p.className = 'fx6-puff'; host.appendChild(p);
    const w = Math.round(r.width*(calm ? .9 : .5 + (i % 3)*.12));
    p.style.cssText = `width:${w}px; height:${w}px; left:${calm ? 50 : 22 + (i*19) % 58}%; top:${calm ? 55 : 50 + (i % 2 ? 12 : -8)}%;`;
    p.animate(calm ? [{opacity:0}, {opacity:.7, offset:.3}, {opacity:0}]
      : [{transform:'translate(-50%, -40%) scale(.35)', opacity:0}, {transform:'translate(-50%, -62%) scale(.9)', opacity:.9, offset:.3}, {transform:`translate(calc(-50% + ${(i - 2)*8}px), -105%) scale(1.35)`, opacity:0}],
      {duration:calm ? 900 : 820, delay:calm ? 0 : i*40, easing:'ease-out', fill:'forwards'}); }
}
function spiteBristleVfx(el){ fx7Run(el, 900, (add, r)=>{ add('rim', '--c:#8c1c1c;', [{opacity:0}, {opacity:.9, offset:.2}, {opacity:0}], {still:true, ms:600, peak:.8});
  for(let i = 0; i < 8; i++){ const a = i*45 + 22, rad = a/57.3, R = Math.min(r.width, r.height)*.5, x = r.width/2 + Math.sin(rad)*R*.9 - 4, y = r.height/2 - Math.cos(rad)*R*.95 - 17;
    const f = (d, sy, op)=> ({transform:`rotate(${a}deg) translateY(${-d}px) scaleY(${sy})`, opacity:op});
    add('thorn', `left:${x}px; top:${y}px;`, [f(0, .2, 0), Object.assign(f(7, 1, 1), {offset:.25, easing:'ease-out'}), Object.assign(f(7, 1, 1), {offset:.6}), f(0, .2, 0)], {ms:680, delay:(i % 2)*40, ease:'linear'}); } }); }
function fx9CamHost(cam, h, r){
  try{ Object.assign(h.style, {position:'absolute', left:'0px', top:'0px', transformOrigin:'0 0'}); cam.appendChild(h);
    const o = h.getBoundingClientRect(), e = o.width / r.width; if(!(e > .05 && e < 20)){ h.remove(); return false; }
    Object.assign(h.style, {left:((r.left - o.left) / e).toFixed(1) + 'px', top:((r.top - o.top) / e).toFixed(1) + 'px', scale:(1 / e).toFixed(4)}); h.classList.add('fx9-cam'); return true;
  }catch(e){ try{ h.remove(); }catch(_){} return false; }
}
function ui53PlatesOn(){ if(UI53_PLATES_ON || !hasGsap()) return; UI53_PLATES_ON = true; const live = document.getElementsByClassName('has-guard'); gsap.ticker.add(()=>{
  if(!live.length) return;
  for(const b of live){ if(!b.classList.contains('board-card')) continue;
    let gp = b._ui53gp; if(!gp || gp.parentNode !== b){ gp = null; for(const c of b.children) if(c.classList.contains('guard-plates')){ gp = c; break; } b._ui53gp = gp; } if(!gp) continue;
    let t = b._ui53t; if(!t || !b.contains(t)){ t = b._ui53t = b.querySelector('.card-tile'); } if(!t) continue;
    const v = t.style.transform || ''; if(gp.style.transform !== v) gp.style.transform = v; } }); }
function fx9ZzzSync(tile, on){
  if(!tile) return; const z = tile.querySelector(':scope > .fx9-zzz:not(.is-waking)');
  if(on){ if(!z) tile.insertAdjacentHTML('beforeend', FX9_ZZZ_HTML); return; }
  if(z){ z.classList.add('is-waking'); setTimeout(()=> z.remove(), 500); }
}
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
function animateAttacker(attUid, isMine, opts){
  opts = opts || {};
  if(attUid==null) return;
  const el = boardCardEl(attUid);
  if(!el) return;
  const {windup, strike} = animMs();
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
        .to(tile, {y:dir*9, x:leanX*0.35, rotation:rot*0.4, scale:.95, duration:windup/1000, ease:'power2.in'})
        .to(tile, {y:dir*-15, x:leanX, rotation:rot, scale:opts.toCastle?1.1:1.06, duration:(strike*0.55)/1000, ease:'back.out(3)'})
        .to(tile, {y:0, x:0, rotation:0, scale:1, duration:(strike*0.45)/1000, ease:'power2.out', clearProps:'transform'});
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
function dnTypeGlyphAny(dmgType){ return dnTypeGlyph(dmgType) || DN_TICK_GLYPH[dmgType] || ''; }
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
function scorchSweepMs(m){ return Math.max(450, Math.round(SCORCH_SWEEP_MS / Math.max(1, (m && m.speedMult) || 1))); }
function bossGimmickDefOf(id){ try{ return (typeof BOSS_GIMMICKS !== 'undefined' && BOSS_GIMMICKS[id]) || null; }catch(e){ return null; } }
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
function hideUpkeepChip(){ document.querySelectorAll('#upkeepChip, .upkeep-chip').forEach(e=> e.remove()); }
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
  if(ev.type === 'revive'){ const t = el(ev.uid); if(t) F.reviveRise(t); }
  if(ev.type === 'render'){ const t = el(ev.targetUid); if(t) at(animMs().windup, ()=> F.curseDrain(t)); }
  if(ev.type === 'curseTick' && skillFxOnce('curse' + ev.uid)){ const t = el(ev.uid); if(t) F.curseDrain(t); }
  if(ev.type === 'frenzy' && !(ev.desperado && window.FX && FX.V && FX.V.lastStand)   && !(ev.coffee && window.FX && FX.V && FX.V.coffeeJolt)   && skillFxOnce('frenzy' + ev.attUid)){ const t = el(ev.attUid); if(t) F.rageFlare(t); }
  if(ev.type === 'gash' && F.bleedDrip && !(window.FX && FX.V && FX.V.owns && FX.V.owns(ev))){ const t = el(ev.targetUid); if(t) F.bleedDrip(t); }
  if(ev.type === 'spawn' && ev.cause !== 'shieldCall' && ev.kind !== 'bloom'   && ev.kind !== 'bulwark'   && ev.kind !== 'brood'   && ev.kind !== 'muster'   && !(ev.fossil && fx1206Draws())   && !(window.FX && FX.C && FX.C.ownsSpawn && FX.C.ownsSpawn(ev)) && !(window.FX && FX.V && FX.V.owns && FX.V.owns(ev))  ){ const uids = (ev.uids || (ev.placements||[]).map(p=> p.uid) || []).slice(0, 4);
    const m5 = matchState, popped = m5 ? (m5._fix3Popped || (m5._fix3Popped = new Set())) : new Set(), fresh = uids.filter(u=> !popped.has(u));
    fresh.forEach(u=> popped.add(u));
    at(140, ()=> fresh.forEach((u, i)=> at(i*60, ()=>{ const t = el(u); if(t) fix3PortalOver(F, t); }))); }
  if(ev.type === 'lumber' && ev.uid != null && (ev.amount||0) > 0 && !(ev.cause === 'forestry' && window.FX && FX.H && FX.H.forestryLog)   && skillFxOnce('loot' + ev.uid)){
    const src = el(ev.uid), dest = ev.side === 'A' ? myPill('hudLumberPill') : hqTileEl(ev.side);
    const arc = ()=> F.lootArc(src, dest, {glyph:'🪵', n: Math.min(4, ev.amount)}); if(src && dest){ if(ev.cause === 'delivery') at(Math.round(380 / Math.min(3, matchState.speedMult || 1)), arc); else arc(); } }
  if(ev.type === 'play' && !ev.reserve && (Number(fxOf(ev.defId).prayer) > 0)) at(500, ()=>{ const t = el(ev.uid); if(t) F.prayerLight(t); });
  if(ev.type === 'tide' && ev.tide !== 'ebb' && !ev.moonpull && skillFxOnce('swimTide')){
    const sw = Object.keys(matchState.replayCards || {}).filter(u=>{ const rc = matchState.replayCards[u]; return rc && rc.hp > 0 && fxOf(rc.defId).swimmer; }).slice(0, 6);
    sw.forEach((u, i)=> at(350 + i*70, ()=>{ const x = el(u); if(x) F.splash(x); })); }
  if(ev.type === 'grace' && ev.uid != null && skillFxOnce('grace' + ev.uid)){ const t = el(ev.uid); if(t) F.prayerLight(t); }
  if(ev.type === 'namedBuff' && !(ev.broodkeeper && window.FX && FX.V && FX.V.broodTend)   && (ev.amount||0) + (ev.amount2||0) > 0 && (ev.amount > 0 || fxAtLeast('med'))){ const t = el(ev.targetUid); if(t) F.espritAura(t); }
  if(ev.type === 'statusFx'){
    const t = el(ev.targetUid), self = el(ev.attUid), k = ev.kind;
    if(STATUS_ORBIT[k] && t) F.stunStars(t, {glyph: STATUS_ORBIT[k]});
    else if(k === 'freeze' && t){ if(!ui31WasFrozen(ev, matchState && matchState.replayCards && matchState.replayCards[ev.targetUid], t)) F.freezeEncase(t); }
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
    else if((k === 'esprit' || k === 'grit') && self && skillFxOnce(k + ev.attUid)) F.espritAura(self);
    else if(k === 'berserk' && self) F.rageFlare(self);
  }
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
function eqLiveUnit(m, uid){ if(!m || uid == null) return null; for(const pid of [1,2]){ const pl = m.players && m.players[pid]; if(!pl || !pl.row) continue; const c = [...pl.row.left, ...pl.row.center, ...pl.row.right].find(x=> x && x.uid === uid); if(c) return c; } return null; }
function pl1AuraSnap(c){ c = c || {}; return {kinBonus: c.kinBonus || 0, natureBonus: c.natureBonus || 0, packBonus: c.packBonus || 0}; }
function pl1AuraAtk(c){ return c ? (c.kinBonus || 0) + (c.natureBonus || 0) + (c.packBonus || 0) : 0; }
function eq2Snap(c){ c = c || {}; const p = c.parasite; return {diveAloft: c.diveAloft != null ? c.diveAloft : null, diveMode: c.diveMode || null  , equipment: c.equipment || null, equipOn: !!c.equipOn, equipDur: c.equipDur != null ? c.equipDur : null, equipLives: c.equipLives != null ? c.equipLives : null  , tempHpR: c.tempHpR || 0, baseHp: c.baseHp != null ? c.baseHp : null,
  parasite: p ? {uid: p.uid, defId: p.defId, atk: p.atk || 0, hp: p.hp || 0, maxHp: p.maxHp || 0, wait: p.wait || 0} : null}; }
function eq2HpParts(c, d){ const base = Math.max(1, c.baseHp != null ? c.baseHp : ((d && d.health) || 1)), hp = Math.max(0, c.hp || 0), max = Math.max(1, c.maxHp || hp);
  const bonus = Math.max(0, max - base), temp = Math.max(0, (c.tempHpR || 0) + (c.tempHp || 0)); return {base, hp, max, bonus, temp, total: max + temp}; }
function en7Tile(el){ return el ? el.querySelector('.card-tile') : null; }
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
function tf20Ring(el, color, delay){
  if(!el || !vfx7Draws()) return 0;
  vfx7Later(el, r=>{ const x = r.left + r.width/2, y = r.bottom - r.height*.12, sp = vfx7Speed();
    fx1206Node('fx1206-ring', x, y, [{transform:'scale(.3, .12)', opacity:0}, {transform:'scale(1, .38)', opacity:.9, offset:.25}, {transform:'scale(2.2, .8)', opacity:0}], 620/sp, (delay || 0)/sp).style.setProperty('--c', color); });
  return 1;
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
function w2SkillVfx(ev){
  if(!ev || !matchState) return; try{ devilPayVfx(ev); }catch(e){}   const m = matchState, F = window.SkillFX;
  const rcOf = u=> m.replayCards && u != null ? m.replayCards[u] : null;
  const fx = lvl=> !!F && !reducedMotion() && fxAtLeast(lvl || 'med');
  const fl = (el, txt, cls)=>{ if(el) try{ floatText(el, txt, cls); }catch(e){} };
  const snd = (k, ...a)=>{ try{ SoundKit[k] && SoundKit[k](...a); }catch(e){} };
  const refresh = u=>{ try{ updateCardStatusDisplay(u); }catch(e){} };
  if(ev.type === 'statusFx'){
    const el = boardCardEl(ev.targetUid), rc = rcOf(ev.targetUid);
    switch(ev.kind){
      case 'thanatosis': fl(el, '😵', 'quick'); if(rc){ rc.hp = 1; rc.playingDead = true; rc.poison = 0; rc.bleed = 0; rc.gpoison = 0; rc.toxin = 0; rc.decay = 0; } try{ updateCardHpDisplay(ev.targetUid); }catch(e){} refresh(ev.targetUid); break;
      case 'thanatosisWake': fl(el, '💪', 'quick'); if(rc){ rc.playingDead = null; if(ev.hp != null) rc.hp = ev.hp; } try{ updateCardHpDisplay(ev.targetUid); }catch(e){} refresh(ev.targetUid); eng36FloatUp(el); break;
      case 'constrict': snd('curse'); fl(el, '🐍 ' + TX('ui.eng36-constrict-name'), 'debuff'); if(rc){ rc.constricted = Math.max(rc.constricted||0, ev.amount||1); rc.bound = Math.max(rc.bound||0, ev.amount||1); } if(el && fx() && !(window.FX && FX.V && FX.V.owns && FX.V.owns(ev))) F.vineBind(el, {strangle: true}); refresh(ev.targetUid); break;
      case 'eng36Resist': fl(el, '🛡️ ' + (((typeof ENG36_STATUS !== 'undefined' && ENG36_STATUS[ev.status]) || {}).icon || ''), 'quick'); break;
      case 'poisonous': snd('poisonApply'); fl(el, `🤢 +${ev.amount}☠`, 'poison'); if(rc) rc.poison = ev.total || ((rc.poison||0) + (ev.amount||0)); refresh(ev.targetUid); break;
      case 'venom': snd('poisonApply'); fl(el, `🦂 +${ev.amount}☠`, 'poison'); if(rc) rc.poison = (rc.poison||0) + (ev.amount||0); if(el && fx()) F.venomBite(el); refresh(ev.targetUid); break;
      case 'toxin': snd('poisonApply'); fl(el, `☣️ +${ev.amount}`, 'poison'); if(rc) rc.toxin = ev.total || ((rc.toxin||0) + (ev.amount||0)); if(el && fx()) F.toxinMark(el); refresh(ev.targetUid); break;
      case 'weaken': snd('weakenTone'); fl(el, `🪓 −${ev.amount}⚔`, 'debuff'); if(rc && rc.atk != null) rc.atk = Math.max(0, rc.atk - (ev.amount||0)); if(el && fx('low')) F.weakenDrain(el); try{ updateCardAtkDisplay(ev.targetUid); }catch(e){} break;
      case 'wilting': snd('wiltTone'); fl(el, `🥀 −${ev.amount}⚔`, 'debuff'); if(rc && rc.atk != null) rc.atk = Math.max(0, rc.atk - (ev.amount||0)); if(el && fx()) F.wilt(el); try{ updateCardAtkDisplay(ev.targetUid); }catch(e){} break;
      case 'wound': snd('scarMark'); fl(el, '🩹 ' + TX('ui.skn-wound'), 'debuff'); if(rc) rc.wound = Math.max(rc.wound||0, ev.amount||1); refresh(ev.targetUid); break;
      case 'tangled': snd('curse'); fl(el, '🌿 ' + TX('ui.eng9-tangled-name'), 'debuff'); if(rc) rc.tangled = Math.max(rc.tangled||0, ev.amount||1); if(el && fx()) F.vineBind(el, {}); break;
      case 'bound': snd('curse'); fl(el, ev.strangle ? '🪢 Strangled' : '🪢 Bound', 'debuff'); if(rc) rc.bound = Math.max(rc.bound||0, ev.amount||1); if(el && fx()) F.vineBind(el, {strangle: !!ev.strangle}); refresh(ev.targetUid); break;
      case 'cure': snd('cleanseTone'); fl(el, `💊 Cured ${ev.amount}`, 'heal'); if(rc){ rc.poison = Math.max(0, (rc.poison||0) - (ev.poison||0)); rc.bleed = Math.max(0, (rc.bleed||0) - (ev.bleed||0)); if(ev.wound) rc.wound = 0; } if(el && fx()) F.cure(el); refresh(ev.targetUid); break;
      case 'taunted': { const t = boardCardEl(ev.attUid), a = boardCardEl(ev.targetUid); fl(t, '📢 Taunt!', 'quick'); snd('tauntTone'); if(t && fx()) F.tauntCall(t, a); break; }
      case 'fireHitReady': fl(boardCardEl(ev.attUid), `🔥 +${ev.amount||0}`, 'buff'); break;
      case 'sequester': { snd('swipeTone'); fl(boardCardEl(ev.targetUid), '🫳 −' + (ev.skills||[]).length, 'debuff'); fl(boardCardEl(ev.attUid), '🫳 +' + (ev.skills||[]).length, 'buff'); break; }
      case 'sequesterEnd': case 'sequesterBack': fl(boardCardEl(ev.targetUid), '↩️', 'quick'); break;
      case 'reachAim': { const a = boardCardEl(ev.attUid); fl(a, TX('ui.eng37-reach-fl'), 'quick'); break; }
    }
    return;
  }
  switch(ev.type){
    case 'triggerCapped': fl(boardCardEl(ev.uid), '🔁⛔', 'quick'); break;
    case 'toxinTick': { const el = boardCardEl(ev.uid), rc = rcOf(ev.uid); if(rc) rc.hp = Math.max(0, rc.hp - (ev.dmg||0)); m.lastHurtBy = m.lastHurtBy || {}; m.lastHurtBy[ev.uid] = 'poison';
      snd('bubble'); try{ dnFloat(el, ev.dmg, {type:'poison', mods: ev.mods, cls:'poison-tick'}); }catch(e){}   if(el){ try{ shakeEl(el); tintPulse(el, 'poison-tint-pulse'); }catch(e){} } try{ updateCardHpDisplay(ev.uid); }catch(e){} break; }
    case 'strangleTick': { const el = boardCardEl(ev.uid), rc = rcOf(ev.uid); snd('strangleTone'); if(rc) rc.hp = Math.max(0, rc.hp - (ev.dmg||0));
      try{ dnFloat(el, ev.dmg, {type:'strangle', mods: ev.mods}); }catch(e){} if(el && fx()) F.squeeze(el);   try{ updateCardHpDisplay(ev.uid); }catch(e){} break; }
    case 'hazardSet': if(ev.hidden && tiles1Hidden(ev.bySide === 'B' ? 2 : 1)) break;   snd(ev.kind === 'trap' ? 'swipeTone' : 'burnAway'); vis5HzArm(ev); let ui9Snapped = false; if(ev.kind === 'trap'){ ui9TrapLaid(ev); if(fx('low')){ let c0 = w2CellEl(ev.pid, ev.slot); if(!c0){ const mk = document.querySelector('#battlefieldEl .w2-hazard-mark.trap'); c0 = mk && mk.parentElement; } if(c0) ui9Snapped = !!ui9TrapSnap(c0); } }   w2Later(480, ()=>{ const c = w2CellEl(ev.pid, ev.slot); if(c && fx('low')){ F.trapSet(c, {kind: ev.kind}); if(ev.kind === 'trap' && !ui9Snapped) ui9TrapSnap(c); } }); break;
    case 'hazardSprung': w2Later(560, ()=> vis5HzSprung(ev)); break;
    case 'poisonGas': { const els = (ev.hits||[]).map(u=>{ const rc = rcOf(u); if(rc) rc.poison = (rc.poison||0) + (ev.n||0); return boardCardEl(u); }).filter(Boolean);
      w2Later(m.replayRows ? 0 : 420, ()=>{ const now = (ev.hits||[]).map(u=> boardCardEl(u)).filter(Boolean); now.forEach(el=> fl(el, `+${ev.n}☠`, 'poison')); if(fx()) F.gasCloud(now); (ev.hits||[]).forEach(refresh); snd('poisonApply'); }); void els; break; }
    case 'absoluteZero': w2Later(m.replayRows ? 0 : 420, ()=>{ const now = (ev.hits||[]).map(u=> boardCardEl(u)).filter(Boolean); if(fx()) F.absoluteZero(document.getElementById('battlefieldEl'), now); snd('iceShatter'); }); break;
    case 'nova': { const src = boardCardEl(ev.uid), els = (ev.hits||[]).map(u=> boardCardEl(u)).filter(Boolean); snd('curse'); if(fx()) F.nova(src, els); break; }
    case 'spawn': if(ev.kind === 'crystal'){ const u = ev.placements && ev.placements[0] && ev.placements[0].uid; w2Later(380, ()=>{ const el = boardCardEl(u); if(el && fx()) F.crystalForm(el); }); }
      if(ev.kind === 'relic'){ const u = ev.placements && ev.placements[0] && ev.placements[0].uid; w2Later(380, ()=>{ const el = boardCardEl(u); if(el) fl(el, '🏺', 'quick'); }); } break;
    case 'evaded': if(ev.reason === 'invisible'){ const el = boardCardEl(ev.targetUid); fl(el, '🫥 Unseen', 'quick'); } break;
    case 'statusEnd': if(['invisible', 'invincible', 'bound', 'asleep'].includes(ev.status)){ const rc = rcOf(ev.uid); if(rc){ rc[ev.status] = 0; } refresh(ev.uid);
        if(ev.status === 'invisible' && ev.attacked){ const el = boardCardEl(ev.uid); if(el && fx()) F.unveil(el); } } break;
    case 'hit': { const rc = rcOf(ev.targetUid); if(rc && rc.invincible > 0 && !(ev.dmg > 0)){ const el = boardCardEl(ev.targetUid); fl(el, '🌟 Invincible', 'quick'); if(el && fx()) F.invincibleBlock(el); } break; }
  }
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
function devilPayVfx(ev){
  if(ev && matchState && ['amore', 'amoreBroken', 'lumberBurn', 'fireHit'].includes(ev.type)) return skills2Vfx(ev);
  if(!ev || !matchState || (ev.type !== 'penance' && ev.type !== 'bloodTithe' && ev.type !== 'ambush')) return;
  const snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} };
  if(ev.type === 'ambush') return;
  w2Later(ev.type === 'bloodTithe' && !ev.castle ? 520 : 480, ()=>{
    const el = (ev.type === 'bloodTithe' && !ev.castle) ? boardCardEl(ev.targetUid) : hqTileEl(ev.side);
    if(!el) return; snd('curse'); devilPulse(el);
    try{ dnFloat(el, ev.dmg, {mods: ev.mods}); }catch(e){}
    if(ev.type === 'bloodTithe' && !ev.castle) try{ updateCardHpDisplay(ev.targetUid); }catch(e){}
    else try{ updateHqHpDisplay(ev.side); }catch(e){}
  });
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
function en2Local(el){ const s = (el && el.closest && el.closest('#battlefieldInner') && typeof battlefieldScale === 'number' && battlefieldScale > 0) ? bfEffScale() : 1; return s; }
function en2Ctr(el){ const r = el.getBoundingClientRect(); return {x:r.left + r.width/2, y:r.top + r.height/2, w:r.width, h:r.height}; }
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
function en3PatchGuardPull(){ try{ if(!(window.FX && FX.A && FX.A.guardPull) || FX.A.__en3) return; FX.A.__en3 = true;
  FX.A.guardPull = function(att, guard){ if(!guard || !hasGsap() || reducedMotion()) return Promise.resolve();
    const b = en2Ctr(guard), a = att ? en2Ctr(att) : {x:b.x, y:b.y - 140}, fy = b.y + (a.y < b.y ? -1 : 1) * b.h * .42, sh = en2Layer('🛡️', 'en3-guard-shield');
    gsap.set(sh, {x:b.x - b.w*.9, y:fy, xPercent:-50, yPercent:-50, opacity:0, rotation:-30});
    gsap.timeline({onComplete:()=> sh.remove()}).to(sh, {x:b.x, opacity:1, rotation:0, duration:.22, ease:'back.out(1.8)'}).add(()=> en2Ring(b.x, fy, 64)).to(sh, {opacity:0, y:'+=6', duration:.3, delay:.35});
    return new Promise(r=> setTimeout(r, 900)); }; }catch(e){} }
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
function en4GreaterPoisonTickVfx(ev){
  const m = matchState, rc = m.replayCards && m.replayCards[ev.uid]; if(rc) rc.hp = Math.max(0, rc.hp - (ev.dmg||0)); m.lastHurtBy = m.lastHurtBy || {}; m.lastHurtBy[ev.uid] = 'poison';
  const el = boardCardEl(ev.uid); try{ SoundKit.bubble(); }catch(e){}
  if(el){ try{ shakeEl(el); tintPulse(el, 'en4-gp-pulse'); dnFloat(el, ev.dmg, {type:'poison', mods: ev.mods, cls:'poison-tick'}); }catch(e){} }
  try{ updateCardHpDisplay(ev.uid); }catch(e){}
  if(ev.decay){ const u = ev.uid; setTimeout(()=>{ const rc2 = m.replayCards && m.replayCards[u]; if(rc2) rc2.gpoison = Math.max(0, (rc2.gpoison||0) - 1); const e2 = boardCardEl(u);
    if(e2) try{ floatText(e2, '💀−1', 'faded'); }catch(e){} try{ updateCardStatusDisplay(u); }catch(e){} }, EN3_STACK_DROP_MS()); }
}
function en5CanopyVfx(ev){
  setTimeout(()=>{ const el = boardCardEl(ev.targetUid); if(!el) return; try{ tintPulse(el, 'en5-canopy-pulse'); }catch(e){}
    if(!hasGsap() || reducedMotion() || !fxAtLeast('low')) return; const c = en2Ctr(el);
    for(let i = 0; i < 5; i++){ const lf = en2Layer(i % 2 ? '🍃' : '🌿', 'en5-canopy-leaf'), ang = -150 + i * 30, r = c.w * .55;
      gsap.set(lf, {x:c.x + Math.cos(ang * Math.PI / 180) * r * .3, y:c.y - c.h * .35, xPercent:-50, yPercent:-50, scale:.5, opacity:0, rotation:ang});
      gsap.timeline({delay:i * .03, onComplete:()=> lf.remove()}).to(lf, {opacity:1, scale:1, duration:.08})
        .to(lf, {x:c.x + Math.cos(ang * Math.PI / 180) * r, y:c.y + Math.sin(ang * Math.PI / 180) * r * .5 + c.h * .2, rotation:ang + 90, duration:.5, ease:'sine.out'}).to(lf, {opacity:0, duration:.2}); } }, en4ImpactMs());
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
function fx1206Squash(pip, sp){ if(pip && pip.animate) try{ pip.animate([{scale:'1'}, {scale:'1.6 .7', offset:.22}, {scale:'.8 1.35', offset:.48}, {scale:'1.15 .92', offset:.74}, {scale:'1'}], {duration:440/(sp || 1), easing:'cubic-bezier(.5,1.75,.75,1.25)'}); }catch(e){} }
function fx1206Pip(el, kind){ if(!el || !el.querySelector) return null; for(const k of FX1206[kind].sk){ const p = el.querySelector(k[0] === '.' ? k : `[data-sk="${k}"]`); if(p) return p.closest('.abadge') || p; } return null; }
function fx1206At(el, pip){ const t = pip || (el && el.querySelector && (el.querySelector('.badges:not(.only-bounty)') || el.querySelector('.card-tile'))) || el, r = t && t.getBoundingClientRect ? t.getBoundingClientRect() : null;
  return r && r.width ? {x:r.left + r.width/2, y:r.top + r.height/2, w:r.width, h:r.height} : null; }
function vfx7Draws(){ return fxAtLeast('med') && !reducedMotion() && !!document.body.animate && !document.hidden; }
function vfx7LooksFor(m){
  const ids = [];
  try{ const rows = fieldConditionRows(matchFieldRules(m)); rows.forEach(r=>{ const id = r.as || (r.key === 'tunnelWind' ? 'tunnelWind' : r.key === 'stalactites' ? 'caveIn'   : null); if(id && VFX7_LOOKS[id] && !ids.includes(id)) ids.push(id); }); }catch(e){}
  try{ const mid = m.conquestNode && m.conquestNode.mapId, cm = mid && (typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []).find(x=> x.id === mid), a = cm && !cm.sub && VFX7_MAPS[mid]; if(a) ids.unshift(a); }catch(e){}
  return ids;
}
function vfx1207Round(ev){
  const m = matchState; if(!ev || ev.type !== 'roundStart' || !m || m.testKit || m.over || !vfx7Draws()) return;
  const ids = m._vfx7 || (m._vfx7 = vfx7LooksFor(m)); if(!ids.length) return;
  const isMap = i=> /^map\d+$/.test(i), atmo = isMap(ids[0]) ? [ids[0]] : [], fields = ids.filter(i=> !isMap(i)), k = Math.max(0, (ev.round || 1) - 1), pick = [];
  for(let j = 0; j < Math.min(2, fields.length); j++) pick.push(fields[(k*2 + j) % fields.length]);
  const run = atmo.concat(pick.filter((v, i, a)=> a.indexOf(v) === i)), sp = Math.max(1, m.speedMult || 1);
  run.forEach((id, i)=> fx1206Later(()=>{ if(matchState !== m || !vfx7Draws()) return; const bf = document.getElementById('battlefieldEl'), r = bf && bf.getBoundingClientRect(); if(r && r.width) vfx7Burst(id, r, {level:fxLevel(), speed:sp, salt:ev.round | 0}); }, 250 + i*350/sp));
}
function vfx7Speed(){ return Math.max(1, (matchState && matchState.speedMult) || 1); }
function cd1Kick(el, dmg, kill){
  const bf = document.querySelector('.battlefield'); if(!bf || !bf.animate) return 0;
  const now = performance.now(); if(now - cd1KickAt.t < 150) return 0; cd1KickAt.t = now;
  const d = Math.max(0, dmg || 0), big = shakeStrengthForHit(d), k = fxAtLeast('high') ? 1 : .6, up = el.closest && el.closest('#rowEnemy, [data-row="enemy"]') ? -1 : 1;
  const a = Math.min(10, 1.5 + .15*Math.min(d, 15) + 7.5*big + (kill ? 1 : 0))*k, sx = (Math.random() < .5 ? -1 : 1)*a*.35, P = (x, y)=> `${x.toFixed(1)}px ${y.toFixed(1)}px`;
  bf.animate([{translate:'0px 0px'}, {translate:P(sx, up*a), offset:.18}, {translate:P(-sx*.6, -up*a*.55), offset:.42}, {translate:P(sx*.3, up*a*.25), offset:.68}, {translate:'0px 0px'}],
    {duration: 180 + 8*Math.min(d, 15) + 250*big, easing:'ease-out', composite:'add'});
  return 1;
}
function cd1Vignette(ms, side){
  const v = document.createElement('div'); v.className = 'cd1-vignette'; v.setAttribute('aria-hidden', 'true'); v.innerHTML = '<i class="cd1-bar"></i><i class="cd1-bar is-low"></i>'; document.body.appendChild(v);
  const T = ms + 250, hold = (a, b)=> [a, Object.assign({}, b, {offset:.2}), Object.assign({}, b, {offset:.72}), a];
  const out = [v.animate([{opacity:0}, {opacity:1, offset:.15}, {opacity:1, offset:.7}, {opacity:0}], {duration:T, easing:'ease-out'})];
  v.querySelectorAll('.cd1-bar').forEach((b, i)=> out.push(b.animate(hold({translate:`0 ${i ? 100 : -100}%`}, {translate:'0 0'}), {duration:T, easing:'ease-in-out'})));
  out[0].onfinish = out[0].oncancel = ()=> v.remove(); setTimeout(()=> v.remove(), ms + 2000);
  const inner = document.getElementById('battlefieldInner'); if(!inner || !inner.animate) return out;
  const s = CD1_SLOW.push, dy = side === 'A' ? -(s - 1)*inner.getBoundingClientRect().height : 0;
  out.push(inner.animate(hold({scale:'1', translate:'0px 0px'}, {scale:String(s), translate:`0px ${dy.toFixed(1)}px`}), {duration:T, easing:'ease-in-out'}));
  return out;
}
function cd1FinaleHold(m){ const h = m && m._cd1Hold; if(!h) return Promise.resolve(); m._cd1Hold = null; return Promise.race([h, sleep(1500)]); }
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
function vfxcSkillVfx(ev){
  if(!ev || !vfx7Draws()) return; const fx = id=> (vfxcDef(id) || {}).effects || {}, T = ev.type;
  if(T === 'overwhelmHQ') vfxcLook('stampede', boardCardEl(ev.attUid), hqTileEl(ev.targetSide));
  else if(T === 'statusFx'){ if(ev.kind === 'momentum' || ev.kind === 'recoil' || ev.kind === 'bulwark') vfxcLook(ev.kind, boardCardEl(ev.attUid)); else if(ev.kind === 'shed' && ev.molt) vfxcLook('molting', boardCardEl(ev.attUid)); }
  else if(T === 'fieldTick' && ev.field === 'landslide') (ev.uids || []).slice(0, 3).forEach(u=> vfxcLook('landslide', boardCardEl(u)));
  else if(T === 'blindMiss'){ const e = fx(ev.attDefId); if(e.sunshy) vfxcLook('sunshy', boardCardEl(ev.attUid)); else if(e.purblind) vfxcLook('purblind', boardCardEl(ev.attUid)); }
  else if(T === 'play'){ const e = fx(ev.defId); if(e.pack || e.packLeader){ const mates = vfxcPackmates(ev.uid, ev.side), me = boardCardEl(ev.uid); if(me){ fx1206Later(()=>{ const m2 = mates.slice(0, e.packLeader ? 3 : 1); if(!m2.length) vfxcLook(e.packLeader ? 'packLeader' : 'pack', boardCardEl(ev.uid)); m2.forEach(o=> vfxcLook(e.packLeader ? 'packLeader' : 'pack', boardCardEl(ev.uid), o)); }, 450/vfx7Speed()); } } }
}
function vfxdKind(defId){
  if(vfxdKinds.has(defId)) return vfxdKinds.get(defId);
  const d = vfxcDef(defId) || {}, s = d.species || [], a = d.archetypes || [], any = l=> l.some(x=> a.includes(x));
  const k = !s.length ? null : s.includes('Reptile') && a.includes('Desert') && !any(['Snake', 'Turtle']) ? 'lizard' : s.includes('Reptile') && any(['Swamp', 'Mangrove']) ? 'swamp'
    : s.includes('Bird') ? (any(['Mountain', 'Coastal', 'Ocean', 'Eagle', 'Vulture']) ? 'bird' : null) : any(['Ocean', 'Coral Reef']) ? 'sea' : null;
  vfxdKinds.set(defId, k); return k;
}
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
function av1CineSeen(){ try{ const a = JSON.parse(localStorage.getItem(AV1_CINE_SEEN_KEY) || '[]'); return new Set(Array.isArray(a) ? a : []); }catch(e){ return new Set(); } }
function av1CinePlan(m, name){
  if(!av1CineFight(m) || !name || !BramblewoodCinematic[name] || (m._av1Played && m._av1Played.has(name)) || fxLevel() === 'none') return null;
  const sp = m.speedMult || 1; if(sp > 2) return null;
  return sp > 1 || av1CineSeen().has(name) ? 'cut' : 'full';
}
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
function renderSimPools(){
  ['A','B'].forEach(side=>{
    const defs = getCardDefs();
    document.getElementById('deckList'+side).innerHTML = Object.entries(simDecks[side]).filter(([id,n])=>n>0 && defs[id]).map(([id,n])=>
      `<span class="dchip" data-side="${side}" data-defid="${id}">${defs[id].icon} ${defs[id].name} ×${n}</span>`).join('') || '<span class="empty-hint">Empty</span>';
    document.getElementById('count'+side).textContent = `${deckTotal(simDecks[side])} cards`;
    const filterEl = document.getElementById('poolFilter'+side);
    const q = (filterEl?filterEl.value:simFilter[side]||'').toLowerCase();
    const ids = getDraftableIds().filter(id=> !q || defs[id].name.toLowerCase().includes(q)).sort((a,b)=>defs[a].cost-defs[b].cost||defs[a].name.localeCompare(defs[b].name));
    document.getElementById('pool'+side).innerHTML = ids.map(id=>cardTileHTML(defs[id])).join('');
    document.querySelectorAll(`#deckList${side} .dchip`).forEach(el=> el.addEventListener('click', (e)=>{ const id=el.getAttribute('data-defid'); deckCardClick(e, id, simDecks[side], `#pool${side}`, `#deckList${side}`, ()=>{ renderSimPools(); }); }));
    document.querySelectorAll(`#pool${side} .card-tile`).forEach(el=> el.addEventListener('click', (e)=>{ const id=el.getAttribute('data-defid'); deckCardClick(e, id, simDecks[side], `#pool${side}`, `#deckList${side}`, ()=>{ renderSimPools(); }); }));
    if(filterEl) filterEl.addEventListener('input', ()=>{ simFilter[side]=filterEl.value; renderSimPools(); });
  });
  updateSimDeckSummary();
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
function fgTagHTML(icon, count, rarity, name, extra, show){ return `<span class="fg-tag${extra || ''}" style="--band:${rarityDef(rarity || 'common').color}" title="${escapeAttr(name)}" aria-label="${escapeAttr(name + ' ' + count)}"><i aria-hidden="true">${icon}</i>${show ? `<span>${escapeHtml(name)}</span>` : ''}<b>${count}</b></span>`; }
function scaleTrailFinaleSoon(){
  if(scaleTrailFinaleTimer || typeof document === 'undefined') return;
  const tick = ()=>{ scaleTrailFinaleTimer = null; if(!scaleTrailClaimable()) return;
    if(!scaleTrailScreenFree()){ scaleTrailFinaleTimer = setTimeout(tick, 1000); return; }
    playDialogue('scale_trail_finale', {expand:true, force:true, onDone: ()=>{ const res = claimScaleTrailFinale(); if(res) showScaleTrailReward(res); }}); };
  scaleTrailFinaleTimer = setTimeout(tick, 2500);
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
function canCraftCard(id){ return !craftNeedsHeld(id); }
function visibleSmithIdx(){ return SMITH_RECIPES.map((r, i)=> smithRecipeVisible(r) ? i : -1).filter(i=> i >= 0); }
function skirmishDropRoll(node, mapId, rng){ const no = mapNumberOf(mapId), rr = skirmishDropRarityRoll(no, rng), id = skirmishDropPick(node, rr.rar, rng, no != null && typeof packTierOfMapNumber === 'function' ? packTierOfMapNumber(no) : null); return {id, base: rr.base, rar: rr.rar}; }
function ticketedDungeonDropChance(kind){ return Math.min(DROP_CHANCE_CAP, Math.round(DROP_CHANCE_PER_ENERGY * fightDropEnergy(kind) * 10000) / 10000); }
function res3ForgeLockedTabHTML(k){ const m = FORGE_MODES[k] || {}; return `<button type="button" role="tab" class="chip forge-mode res3-forge-locked" aria-disabled="true" aria-selected="false" aria-label="${escapeAttr(TX('ui.res3-forge-locked'))}" title="${escapeAttr(TX('ui.res3-forge-locked'))}">${m.icon || ''} <b aria-hidden="true">?</b> <span aria-hidden="true">🔒</span></button>`; }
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
function btnCostHTML(cost, extra){
  cost = cost || {}; const defs = getCardDefs(), parts = [];
  const part = (glyph, need, have, label)=>{ if(!need) return; const short = have < need; parts.push(`<span class="bc ${short ? 'is-short' : ''}" title="${escapeAttr(label)}: need ${need}, you have ${have}">${glyph} ${need}</span>`); };
  part(CURRENCY_META.blossoms.glyph, cost.blossoms, myCurrencies.blossoms||0, TX('ui.econ1-blossoms'));
  part(mapleLeafIconHTML(), cost.gold, myCurrencies.gold||0, 'Maple Leaves');
  part('✨', cost.dust, myCurrencies.dust||0, 'Magic Dust');
  part('🦴', cost.kibble, myCurrencies.kibble||0, 'Kibble');
  part('🍂', cost.gems, myCurrencies.gems||0, 'Gold Leaves');
  part(CURRENCY_META.metal.glyph, cost.metal, myCurrencies.metal||0, TX('ui.econ3-metal'));
  Object.entries(cost.mats||{}).forEach(([id, n])=>{ if(defs[id]) part(defs[id].icon, n, ownedCount(id), defs[id].name); });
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
function cobbleSay(key){ try{ playDialogue('forge_cobble_' + key, {force:true}); }catch(e){} }
function cobbleWhyNot(L, id, uid){
  if(levelGateNeed((L||0) + 1)) return cobbleSay('gate');
  if(forgeTierFor(id, (L||0) + 1)) return cobbleSay('tier');
  const c = levelUpCost(L, id, uid);
  if((myCurrencies.dust||0) < c.dust) return cobbleSay('dust');
  if((myCurrencies.gold||0) < c.gold) return cobbleSay('gold');
  if(Object.entries(c.mats||{}).some(([m, n])=> ownedCount(m) < n)) return cobbleSay('mats');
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
function loadItems(){
  let o = null; try{ o = JSON.parse(localStorage.getItem(ITEMS_KEY)||'null'); }catch(e){}
  if(!o || typeof o !== 'object') o = {counts:{}, day:null};
  o.counts = o.counts || {};
  if(featureUnlockedSafe('fieldkit') && o.day == null){ Object.entries(ITEM_REFILL).forEach(([id, n])=>{ o.counts[id] = Math.min(ITEM_CAP, (o.counts[id]||0) + 2*n); }); o.day = 'starter'; saveItems(o); }
  return o;
}
function addRenameTickets(n){ const v = Math.max(0, Math.min(RENAME_TICKET_CAP, renameTickets() + n)); try{ localStorage.setItem(RENAME_TICKET_KEY, String(v)); }catch(e){} return v; }
function ownsGuild(){ try{ if(typeof myGuild !== 'undefined' && myGuild && Array.isArray(myGuildMembers)) return myGuildMembers.some(m=> m.profile_id === cloudUserId && m.role === 'owner'); return localStorage.getItem(GUILD_OWNER_KEY) === '1'; }catch(e){ return false; } }
function noteGuildOwner(isOwner){ try{ if(isOwner) localStorage.setItem(GUILD_OWNER_KEY, '1'); else localStorage.removeItem(GUILD_OWNER_KEY); }catch(e){} }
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
function raidTicketItemIcon(){ return '<span class="rk-tk-ico">🎫<i aria-hidden="true">🐙</i></span>'; }
function raidTicketItems(){ try{ return Math.max(0, Math.floor(Number(localStorage.getItem(RAID_TICKET_ITEM_KEY)) || 0)); }catch(e){ return 0; } }
function raidBonusTicketName(){ return TX('ui.tu2-bonus-ticket-name'); }
function grantRaidTicketItems(n, rank){
  if(!(n > 0)) return 0; addRaidTicketItems(n);
  setTimeout(()=>{ try{ showToast(rank ? TX('toast.raid-ticket-granted', {raidRank: rank}) : TX('toast.raid-ticket-found'), 'ok'); }catch(e){} }, 1400);
  return n;
}
function useRaidTicketItem(){
  if(raidTicketsHeld() < 1) return false;
  settleRaidPoints(); if(raidBonusTickets() > 0) addRaidBonusTickets(-1); else addRaidTicketItems(-1);
  myCurrencies.raidPoints = (Number(myCurrencies.raidPoints) || 0) + 1;
  if(myCurrencies.raidPoints >= RAID_POINTS_MAX) myCurrencies.raidPointsUpdatedAt = new Date().toISOString();
  saveCurrencies();
  return true;
}
function shopRaidTicketSoldDay(){ try{ return Number(localStorage.getItem(RAID_TICKET_SHOP_KEY)); }catch(e){ return NaN; } }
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
function loadInvSeen(){ try{ const o = JSON.parse(localStorage.getItem(INV_SEEN_KEY) || '{}'); return (o && typeof o === 'object') ? o : {}; }catch(e){ return {}; } }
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
  const mat = shown(['iron-shard','river-pearl','tempering-stone','ember-core','dragon-scale','abyssal-ink','strange-materia'].filter(id=> defs[id]).map(id=> ({key:id, icon:defs[id].icon, count:ownedCount(id), name:defs[id].name, html: go('smith', '⚒️ Blacksmith')})), 'mat');
  const cry = shown(MATERIA_KINDS.map(k=> ({key:k.id, icon:k.icon, count:st[k.id]||0, name:k.name + ' crystal', html: line('for Enchanting') + go('enchant', '💎 Enchant')})), 'cry');
  belts.push(['💠 Materia', mat.concat(cry)]);
  const nest = featureUnlockedSafe('nest') ? go('nest', '🪺 Nest') : line(eggNeedsNestNote());
  belts.push(['🪺 In the Nest', Object.keys(NEST_TYPES).map(t=> ({key:'egg:' + t, icon:NEST_TYPES[t].icon, count:n.eggs.filter(e=> e.kind !== 'nurture' && nestItemType(e)===t).length, name:NEST_TYPES[t].name, html: line('eggs & babies') + nest})).filter(it=> it.count)]);
  const items = belts.flatMap(b=> b[1]);
  const pouch = it=> `<button type="button" class="inv-slot ${it.count ? '' : 'is-empty'} ${it.isNew ? 'is-new' : ''}" data-inv="${it.key}" aria-pressed="false" title="${escapeAttr(it.name)}" aria-label="${escapeAttr(it.name + ': ' + it.count + (it.isNew ? ', new' : ''))}"><span class="inv-slot-ico" aria-hidden="true">${it.icon}</span><b class="inv-slot-n" aria-hidden="true">${it.count}</b>${it.isNew ? '<span class="inv-new" aria-hidden="true">New!</span>' : ''}</button>`;
  const coins = Object.keys(CURRENCY_META).filter(currencyShown  ).map(k=> `<span class="inv-cell" data-cur-kind="${k}" title="${escapeAttr(CURRENCY_META[k].label)}" aria-label="${escapeAttr(CURRENCY_META[k].label)}">${CURRENCY_META[k].glyph} <b class="inv-n">${myCurrencies[k]||0}</b></span>`).join('');
  root.innerHTML = `<div class="inv-win" aria-live="polite"></div>
    ${belts.filter(b=> b[1].length).map(b=> `<div class="inv-belt" role="group" aria-label="${escapeAttr(b[0])}">${b[1].map(pouch).join('')}</div>`).join('') || '<p class="inv-none">Nothing in the kit yet. Win a Conquest fight to find one.</p>'}
    <div class="inv-coins">${coins}</div>`;
  if(invSeenChanged) saveInvSeen(invSeen);
  const win = root.querySelector('.inv-win');
  const open = key=>{ const it = items.find(x=> x.key === key); invSel = it ? key : null;
    root.querySelectorAll('[data-inv]').forEach(b=> b.setAttribute('aria-pressed', String(b.dataset.inv === invSel)));
    win.innerHTML = it ? `<div class="inv-flap"><span class="inv-flap-ico" aria-hidden="true">${it.icon}</span><h3>${escapeHtml(it.name)}</h3><b>${it.count}${it.of ? ' / ' + it.of : ''}</b>${it.html}</div>` : '<span class="inv-kit-pack" aria-hidden="true"></span>';
    win.querySelectorAll('[data-inv-go]').forEach(b=> b.onclick = ()=>{ const g = b.dataset.invGo;
      if(g==='smith' || g==='enchant'){ forgeMode = g; codexSubTab = 'forge'; switchTab('codex'); } else switchTab(g); }); };
  root.querySelectorAll('[data-inv]').forEach(b=> b.onclick = ()=> open(b.dataset.inv));
  open(invSel);
}
function c18StarPathName(pathId){ try{ const t = WILDPATH_TREES.find(x=> x.id === pathId); return t ? t.name : String(pathId || ''); }catch(e){ return String(pathId || ''); } }
function wildpathCost(n){ return n.capstone ? 25 : n.y >= 380 ? 5 : n.y >= 290 ? 10 : n.y >= 200 ? 15 : 20; }
function wildpathsOpen(){
  try{ const m20 = mainConquestMaps()[WILDPATH_FROM_MAP - 1]; if(!m20) return false; const key = mapRewardNodeKey(m20);
    return !!key && (loadConquestProgress().completed || []).includes(conquestNodeId(m20.id, key)); }catch(e){ return false; }
}
function grantBeer(n){ const have = myCurrencies.beer||0, add = Math.max(0, Math.min(n, BEER_CAP - have)); if(add > 0){ myCurrencies.beer = have + add; saveCurrencies(); } return add; }
function settleWeeklyBeer(){ try{ if(!featureUnlockedSafe('tavern')) return 0; const wk = weekKey(); if(localStorage.getItem(BEER_WEEK_KEY) === wk) return 0; localStorage.setItem(BEER_WEEK_KEY, wk); return grantBeer(1); }catch(e){ return 0; } }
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
function tavernCanRecruit(id){ const c = tavernRecruitCost(id); return (myCurrencies.beer||0) >= 1 && canAffordCost(c) && Object.entries(c.mats||{}).every(([m, n])=> ownedCount(m) >= n); }
function tavernRecruit(id){
  if(!tavernOffers().includes(id)) return 'gone'; if((myCurrencies.beer||0) < 1) return 'beer'; if(!tavernCanRecruit(id)) return 'cost';
  const c = tavernRecruitCost(id);
  myCurrencies.beer -= 1; myCurrencies.dust -= (c.dust||0); myCurrencies.gold -= (c.gold||0); saveCurrencies();
  Object.entries(c.mats||{}).forEach(([m, n])=> spendCopies(m, n));
  unlockCardForPlayer(id, 'tavern'); tavernMarkTaken(id);
  return 'ok';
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
function markDeckDirty(){ if(!deckDirty){ deckDirty = true; } refreshDeckSaveBar(); }
function deckSaveBarHTML(){ return `<div class="deck-savebar ${deckDirty?'is-dirty':''}" id="deckSaveBar" role="status"><span class="dsb-state">${deckDirty?'Unsaved changes':'All changes saved'}</span><button type="button" class="btn small ghost" id="deckDiscardBtn" ${deckDirty?'':'disabled'}>Discard</button><button type="button" class="btn small primary" id="deckSaveBtn" ${deckDirty?'':'disabled'}>💾 Save deck</button></div>`; }
function discardDeckDraft(){
  const id = activeDeckId;
  deckDraftOn = false; deckDirty = false;
  try{ switchActiveDeck(id); } finally { deckDraftOn = !!deckEditingId; }
}
function heroHallRerender(){ if(typeof currentTab !== 'undefined' && currentTab === 'stomp') renderStomp(); else renderDeckSection(); }
function renderDeckSection(){ renderDeckSectionInner();
  try{ const root = document.getElementById('view-deck'); if(root && !deckEditingId && featureUnlockedSafe('tavern')){
    root.insertAdjacentHTML('beforeend', `<button type="button" class="camp-tavern-door" id="campTavernBtn">🍺 The Tavern <span aria-hidden="true">›</span></button>`);
    const b = root.querySelector('#campTavernBtn'); if(b) b.onclick = ()=> openTavern(); } }catch(e){} }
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
function bwAsk(text, okLabel){ const t = String(text), i = t.search(/[?.!]\s/); return bwConfirm({title: i < 0 ? t : t.slice(0, i + 1), body: i < 0 ? '' : t.slice(i + 2), okLabel, centre: true}); }
function bwCopy(text, okText){ const bad = ()=> bwTextDialog({title: TX('ui.modesweep1-copy-title'), value: text, readonly: true}); try{ navigator.clipboard.writeText(text).then(()=> showToast(okText, 'ok'), bad); }catch(e){ bad(); } }
function exportDeckCode(d, btnEl){
  const code = encodeDeckCode(d);
  const onCopied = ()=>{ SoundKit.codeCopy(); if(btnEl) floatText(btnEl, '📋 Copied!', 'heal'); };
  const fallback = ()=> bwTextDialog({title:'Deck code', body:'Copy this code and share it. Anyone can import it as a new deck.', value:code, readonly:true});
  if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(onCopied, fallback);
  else fallback();
}
function shopFeaturedFirst(packs){ return world1Open() ? packs.filter(p=> p.id === 'world1').concat(packs.filter(p=> p.id !== 'world1')) : packs; }
function advancedPackOf(p){
  const n = p.cards||PACK_DEFAULT_CARDS, foil = Math.min(0.9, (+p.foilChance||0.02) * 10);
  const cc = p.collectorCost || {gold: Math.round((p.cost.gold||0) * 6), gems: Math.round((p.cost.gems||0) * 6)};
  return Object.assign({}, p, {id: p.id + '-adv', baseId: p.id, advanced:true, name: TX('ui.rw5-collector-pack', {name: p.name})  , cards: RES3_COLLECTOR_CARDS, mainCards: RES3_COLLECTOR_CARDS, mainFoilChance: foil,
    cost: {gold: cc.gold || 0, gems: cc.gems || 0}, newGuaranteed: p.newGuaranteed, comingSoon:false});
}
function advancedPacksOpen(){ return []; }
function shopCurrencyRowInnerHTML(){
  return ['gold','gems'].map(k=> currencyPillHTML(k, 'forge-cur-'+k)).join('');
}
function shopBreadSold(){ try{ return localStorage.getItem(SHOP_BREAD_KEY) === '1'; }catch(e){ return false; } }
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
    const label = `<span>${qty > 1 ? `Open ${qty} packs` : 'Open'}</span> <span class="btn-price">${shelfPriceHTML(shelfPrice(it.pack, qty))}</span>`;
    el.innerHTML = `<div class="counter-goods">${shelfGoodsHTML(it.pack, qty)}</div>
      <div class="counter-info">${shelfDetailHTML(it.pack, qty)}</div>
      <div class="counter-act">${!st && opts.length > 1 ? `<div class="pack-qty" role="group" aria-label="How many packs">${opts.map(q=> `<button type="button" class="pq-opt${q===qty?' is-on':''}" data-pq="${q}" aria-pressed="${q===qty}">×${q}</button>`).join('')}</div>` : ''}${st ? '' : `<button class="btn primary" data-buypack="${it.pack.id}" ${qty>1?`data-qty="${qty}"`:''} ${(signedIn && !afford)?'disabled':''}>${signedIn ? (afford ? label : short()) : '🔒 Sign in to open'}</button>`}</div>`;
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
function villageStage(){ const m = mainConquestMaps(), i = [20, 15, 13, 11].findIndex(n=> m[n] && conquestMapCleared(m[n].id)); return i < 0 ? 0 : 4 - i; }
function nav1InCamp(tab){ return PAGE_SHORTCUTS.some(x=> x.here(tab)); }
function nav3SetLayout(v){ try{ localStorage.setItem(NAV3_KEY, v); }catch(e){} nav3Apply(); try{ if(currentTab === 'home') renderHome(); refreshPageBar(); }catch(e){} }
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
function saveNestState(n){ try{ localStorage.setItem(NEST_KEY, JSON.stringify(n)); }catch(e){} }
function nurseMasteryParts(id){
  const d = getCardDefs()[id]; if(!d) return null; const e = d.effects || {};
  const rarity = sbRarityRank(d.rarity || 'common');
  const level = d.hero ? Math.floor((Number(d.heroLevel)||1) / 10) : (typeof getCardLevel === 'function' ? getCardLevel(id) : 0);
  const leader = e.leader ? 1 : 0, nursing = e.nursing ? 5 : 0, base = rarity + level + leader + nursing, bonus = base >= 10 ? 3 : 0;
  return {rarity, level, leader, nursing, base, bonus, total: base + bonus};
}
function nurseEligible(id){ const d = getCardDefs()[id]; if(!d || d.token || d.test) return false; return id === 'wandering-traveller' || RARITY_TIER_BANDS.indexOf(d.rarity||'common') >= RARITY_TIER_BANDS.indexOf('unique'); }
function nestMapReached(num){ try{ return conquestMapCleared(mapIdAt(num)); }catch(e){ return false; } }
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
function nestPinSlots(n){ const L = nestSlotLayout(n); L.slots.forEach((e, i)=>{ if(e) e.slot = i; }); return L; }
function grantEggCardFor(kind){ const id = 'egg-' + (EGG_KINDS[kind] ? kind : 'woodland'); try{ if(!getCardDefs()[id] || myUnlockedCardIds.has(id)) return false; unlockCardForPlayer(id, 'nest'); try{ showToast(TX('toast.new-card-it-cracks-open-on', {v1: getCardDefs()[id].name, v2: eggKindLabel(getCardDefs()[id])}), 'ok'); }catch(e){} return true; }catch(e){ return false; } }
function nestSpeciesCounts(){ try{ return JSON.parse(localStorage.getItem(NEST_SPECIES_KEY) || '{}') || {}; }catch(e){ return {}; } }
function noteNestSpecies(id){ const c = nestSpeciesCounts(), k = nestSpeciesOf(id); c[k] = (c[k]||0) + 1; try{ localStorage.setItem(NEST_SPECIES_KEY, JSON.stringify(c)); }catch(e){} }
function nurtureShortfall(id){ const c = nurtureCostFor(id), names = {kibble:'Kibble', dust:'Dust', gold:'Maple Leaves'};
  return Object.keys(c).filter(k=> (myCurrencies[k]||0) < c[k]).map(k=> `${c[k] - (myCurrencies[k]||0)} more ${names[k]}`); }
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
function collectSubfaction(id){ const s = loadSubfactions(); if(s.has(id)) return false; s.add(id); try{ localStorage.setItem(SUBFACTIONS_KEY, JSON.stringify([...s])); }catch(e){} return true; }
function grantTrackCards(why, extraPool){
  const out = [];
  [extraPool || factionTrackPool(), baseTrackPool()].forEach(pool=>{ const id = trackPick(pool); if(!id) return; const before = copiesOwned(id); unlockCardForPlayer(id, why || 'progressTrack'); if(copiesOwned(id) > before) out.push(id); });
  return out;
}
function factionRarityKey(r){ r = r || 'common'; if(r === 'starter') return 'common'; if(FACTION_RARITY_GATES[r] && r !== 'high') return r; return roadRarityStep(r) >= roadRarityStep('unique') ? 'high' : (FACTION_RARITY_GATES[ROAD_RARITY_ALIAS[r]] ? ROAD_RARITY_ALIAS[r] : 'common'); }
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
function grantFactionRewardCards(n){ const out = []; for(let i = 0; i < (n|0); i++){ const id = factionReward(); if(id) out.push(id); } return out; }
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
function faction2TrackAhead(r, choice){ r = r || faction2Reached(); const out = []; FACTION2_TRACK.otters.forEach(([step])=>{ if(!faction2StepDone(step, r)) out.push(...faction2TrackAt(step, choice)); }); return out; }
function faction2TrackNext(){ let st = null; try{ st = loadFactionPool(); }catch(e){} const e = faction2TrackAhead(faction2Reached(st))[0]; return e ? {id: e.id, step: e.step, copies: faction2Copies(getCardDefs()[e.id])} : null; }
function factionPoolCardIds(){
  const defs = getCardDefs();
  return Object.keys(defs).filter(id=>{ const d = defs[id]; return !!d && !d.token && !d.test && !isUnattainable(d) && !isEquipmentDef(d) && !isEasterEgg(d) && isFactionPoolDef(d); });
}
function faction2OwnSides(choice){ choice = choice || faction2Choice(); return choice === 'both' ? ['otters', 'hummingbirds'] : [choice]; }
function factionTier(st){ st = st || loadFactionPool(); let t = 0; FACTION_TIER_AT.forEach(n=>{ if(st.collected >= n) t++; }); return t; }
function grantOne(id, why){ const before = copiesOwned(id); unlockCardForPlayer(id, why); return copiesOwned(id) > before || (loadPitchHeld()||[]).some(h=> h.id === id); }
function faction2OwnDraw(st, rnd, taken){ return faction2Draw(st, [].concat(...faction2OwnSides().map(faction2SideIds)), rnd, null, null, taken); }
function itemRewardTokens(node){ return ((node && node.rewardTokens) || []).filter(t=> REWARD_TOKENS[t] && REWARD_TOKENS[t].item); }
function grantItemRewardTokens(node){ const out = []; itemRewardTokens(node).forEach(t=>{ try{ REWARD_TOKENS[t].run(); out.push(t); }catch(e){} }); return out; }
function advanceJourney(mapId, nodeKey){
  if(!journeysOpen()) return null;
  const k = journeyStepFor(mapId, nodeKey); if(!k) return null;
  const j = SUBFACTION_JOURNEYS[k], st = loadJourneys(), n = (st[k]|0) + 1; st[k] = n; saveJourneys(st);
  const cards = grantTrackCards('journey', subfactionTrackPool(k));
  const done = n >= j.steps.length; if(done && j.ends) collectSubfaction(k);
  return {journey:k, step:n, done, cards};
}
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
function grantEndPack(id){ const pack = endPackOf(id); if(!pack) return null;
  const o = purchasePackOnce(pack, true, {newFirst: REWARD_NEW_FIRST, gated: true}); if(!o) return null;
  saveCurrencies(); if(o.leveledId) saveCardLevels(); try{ bumpQuestCounter('packsOpened', 1); }catch(e){}
  queuePackReveal(pack, o); return o; }
function deckBaseCardIds(){ const defs = getCardDefs(); return Object.keys(myDeckCounts||{}).filter(id=> (myDeckCounts[id]|0) > 0 && isBaseCardDef(forgeBaseDef(id) || defs[id])); }
async function leaveGuild(){
  if(!sbClient || !cloudUserId) return {error: 'Not signed in.'};
  try{
    const { error } = await sbClient.from('guild_members').delete().eq('profile_id', cloudUserId);
    return error ? {error: netErrText(error)} : {ok:true};
  }catch(e){ return {error: netErrText(e)}; }
}
function guildRenameRpcMissing(err){
  const code = String((err && err.code) || ''), msg = String((err && (err.message || err.details || err.hint)) || '');
  return code === 'PGRST202' || code === '42883' || /could not find the function|function\b[^]*\bdoes not exist/i.test(msg);
}
async function ensureGuildSkillsForRaid(){
  if(!GuildM || !sbClient || !cloudUserId) return false;
  if(guildSkills.status === 'loading' || (guildSkills.status !== 'idle' && Date.now() - guildSkills.at < GUILD_SKILLS_STALE_MS)) return false;
  const before = guildBrambleHpPct();
  try{
    const { data, error } = await sbClient.from('guild_members').select('guild_id').eq('profile_id', cloudUserId).maybeSingle();
    if(error) return false;
    if(!data){ resetGuildSkills(); return guildBrambleHpPct() !== before; }
    await loadGuildSkills(data.guild_id);
  }catch(e){ return false; }
  return guildBrambleHpPct() !== before;
}
function guildSkillPreview(){
  if(!adminModeEnabled || !GuildM) return null;
  try{ const raw = localStorage.getItem(GUILD_SKILL_PREVIEW_KEY); return raw ? GuildM.normaliseLevels(JSON.parse(raw)) : null; }catch(e){ return null; }
}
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
function guildShopPanelHTML(){
  const owner = ownsGuild(), full = shopTicketFull(), price = RENAME_TICKET_PRICE, afford = (myCurrencies.gold||0) >= price;
  return `<div class="panel rw5-guild-shop" id="guildShopPanel"><h2>🛒 ${escapeHtml(TX('ui.rw5-guild-shop'))}</h2><p class="panel-sub">${escapeHtml(TX(owner ? 'ui.rw5-guild-shop-sub' : 'ui.rw5-guild-shop-member'))}</p>
    <div class="rw5-gs-row"><span class="rw5-gs-ico" aria-hidden="true">${RENAME_TICKET.icon}</span><span class="rw5-gs-text"><b>${escapeHtml(RENAME_TICKET.name)}</b><small>${escapeHtml(TX('ui.rename-ticket-shop-line'))} ${escapeHtml(TX('ui.rename-ticket-you-carry', {n: renameTickets(), cap: RENAME_TICKET_CAP}))}</small></span>
      <span class="shelf-tag">${shelfPriceHTML({gold:price, gems:0})}</span>
      ${owner ? (full ? `<span class="sd-why">${escapeHtml(TX('ui.rename-ticket-full', {cap: RENAME_TICKET_CAP}))}</span>` : `<button type="button" class="btn primary small" id="guildShopBuyTicket" ${afford ? '' : 'aria-disabled="true"'}>${afford ? escapeHtml(TX('ui.rw5-buy')) : escapeHtml(TX('ui.rw5-need-leaves', {n: price - (myCurrencies.gold||0)}))}</button>`) : ''}</div></div>`;
}
function wireGuildShop(root){
  const b = root && root.querySelector('#guildShopBuyTicket'); if(!b) return;
  b.onclick = ()=>{
    if(!ownsGuild() || shopTicketFull() || (myCurrencies.gold||0) < RENAME_TICKET_PRICE){ denyShake(b); try{ SoundKit.deny && SoundKit.deny(); }catch(e){} return; }
    myCurrencies.gold -= RENAME_TICKET_PRICE; saveCurrencies(); addRenameTickets(1);
    try{ SoundKit.shelfPick(); SoundKit.gold && SoundKit.gold(); }catch(e){}
    showToast(TX('toast.rename-ticket-bought', {n: renameTickets()}), 'ok'); renderGuild(); };
}
function guildBrowseListHTML(list){
  if(!list.length) return '<div class="empty-hint">No guilds exist yet — be the first to create one!</div>';
  return `<div class="guild-browse-list">${list.map(g=>`
    <div class="guild-browse-row">
      <span>${escapeHtml(g.icon)} <b>${escapeHtml(g.name)}</b> <span class="panel-sub-inline">[${escapeHtml(g.tag)}]</span></span>
      <button class="btn small" data-joinguild="${escapeAttr(g.id)}">Join</button>
    </div>`).join('')}</div>`;
}
function collectionScoreBarHTML(){
  const c = collectionScoreInfo();
  return `<div class="cx-score" role="group" aria-label="${escapeAttr(TX('ui.score-title'))}"><span class="cx-score-ico" aria-hidden="true">📚</span>
    <div class="cx-score-main"><span class="cx-score-k">${escapeHtml(TX('ui.score-title'))}</span><span class="cx-score-n"><b>${c.score}</b> / ${c.max}</span>
      <span class="pf-tile-bar"><span style="width:${c.pct}%"></span></span><small>${escapeHtml(TX('ui.score-sub'))}</small></div>
    <ul class="cx-score-facts"><li>🗂️ ${escapeHtml(TX('ui.score-cards', {n: c.owned, total: c.total}))}</li><li>🏰 ${escapeHtml(TX('ui.score-brambles', {n: c.brambles, total: c.bramblesTotal}))}</li>
      <li><button type="button" class="cx-score-achv" data-goachv>🏆 ${escapeHtml(TX('ui.score-achievements', {n: c.achv, total: c.achvTotal}))}${c.ready ? ` · <em>${escapeHtml(TX('ui.score-ready', {n: c.ready}))}</em>` : ''}</button></li></ul></div>`;
}
function wireCollectionScoreBar(root){ const b = root.querySelector('[data-goachv]'); if(b) b.addEventListener('click', ()=> switchTab('achievements')); }
function res4LevelPackId(k){ return k === 'packT' ? res4PackTierId() : RES3_LEVEL_PACK[k]; }
function res4TrailDaysLeft(now){ now = now || new Date(); const next = new Date(now.getFullYear(), now.getMonth() + 1, 1); return Math.max(1, Math.ceil((next - now) / 86400000)); }
function res4PackTierId(){ let reach = 0; try{ reach = playerMapReach(); }catch(e){} return mapEndPackId(Math.max(0, Math.min(reach, 999))); }
function res4TrailPayLeftovers(old, st){
  try{ const reached = res4TrailTier(old.pts), got = new Set(old.claimed || []); let n = 0;
    for(let t = 1; t <= reached; t++) if(!got.has(t)){ res4TrailGrantTier(t, st, old.month); n++; }
    for(let c = old.chests || 0; c < res4TrailChestsReached(old.pts); c++){ res4TrailGrantPack('bonus'); n++; }
    if(n) setTimeout(()=>{ try{ showToast('🚐 ' + TX('ui.res4-tr-leftovers', {n, month: res4MonthName(old.month)}), 'ok'); }catch(e){} }, 1600);
  }catch(e){}
}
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
function res4TrailPayChallenges(st, q){
  q = q || loadQuestState();
  (st.ch || []).forEach(id=>{ const c = TRAIL_CHALLENGES.find(x=> x.id === id); if(!c || st.chPaid.includes(id) || res4TrailChallengeProgress(c, q) < c.goal) return;
    st.chPaid.push(id); res4TrailEarn(st, TRAIL_CH_POINTS, 'ui.res4-why-ch', {name: res4TrailChallengeLabel(c)}); });
}
function res4TrailClaim(t){
  const st = res4TrailState(); if(t > res4TrailTier(st.pts) || st.claimed.includes(t)) return null;
  st.claimed.push(t); res4TrailSave(st); const cur = res4TrailGrantTier(t, st); try{ res4TrailRefreshBadges(); }catch(e){} return cur;
}
function profileHeroHTML(){
  const av = loadAvatar(), L = playerLevelInfo();
  const name = myProfile ? myProfile.name : 'Guest';
  return `<section class="pf-hero" ${ui16LookAttrs(av)  }>${cos2DecoHTML(av)  }
    <button type="button" class="pf-avatar-btn" id="pfAvatarBtn" title="${escapeAttr(TX('ui.ui16-edit-card'))}" aria-label="${escapeAttr(TX('ui.ui16-edit-card'))} (${escapeAttr(avatarTitleLabel(av))})">
      <span class="pf-title">${escapeHtml(avatarTitleLabel(av))}</span>
      <span class="pf-avatar">${avatarHTML(av, 104)}</span>
      <span class="pf-edit" aria-hidden="true">✏️</span>
    </button>
    <div class="pf-who">
      <h2 class="pf-name ui16-name">${ui16NameHTML(av, name)}</h2>
      ${cloudCardAdmin ? '<span class="admin-badge">🛡 Admin</span>' : ''}
    </div>
    <div class="pf-rank" title="${escapeAttr(_t('Ranking'))}">
      <span class="conquest-rank-badge">🏅 ${escapeHtml(rankLabel('collection'))}</span>
    </div>
    ${cos2StripHTML()  }
  </section>`;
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
async function ui17CloudReset(client, uid){
  const failed = [];
  if(!client || !uid) return failed;
  const run = async (label, q)=>{ try{ const r = await q; if(r && r.error) failed.push(label); }catch(e){ failed.push(label); } };
  const now = new Date().toISOString();
  await Promise.all([
    run('player_card_unlocks', client.from('player_card_unlocks').delete().eq('profile_id', uid)),
    run('player_decks', client.from('player_decks').delete().eq('profile_id', uid)),
    run('match_history', client.from('match_history').delete().eq('profile_id', uid)),
    run('player_currencies', client.from('player_currencies').update(Object.assign({}, UI17_NEW_CURRENCIES, {raid_points_updated_at: now})).eq('profile_id', uid)),
    run('profiles', client.from('profiles').update({display_name: 'Woodland Warrior'}).eq('id', uid)),
    run('player_progress', client.from('player_progress').update({data: {bw_progress_shrink_ok: '1'}, updated_at: now}).eq('profile_id', uid)),
  ]);
  try{ await client.from('player_currencies').update({raid_shards: {}}).eq('profile_id', uid); }catch(e){}
  try{ await client.from('player_currencies').update({blossoms: 0}).eq('profile_id', uid); }catch(e){}
  return failed;
}
function tutorialResetHTML(){
  const b = (k, label, tip)=> `<button type="button" class="btn small" data-tutreset="${k}" title="${escapeAttr(TX(tip))}">${escapeHtml(TX(label))}</button>`;
  return `<div class="panel pf-tutorials"><h3>🎓 ${escapeHtml(TX('ui.ui52-tutorials'))}</h3><div class="pf-tut-row">${b('basic', 'ui.ui52-reset-basic', 'ui.ui52-reset-basic-tip')}${b('all', 'ui.ui52-reset-all', 'ui.ui52-reset-all-tip')}</div></div>`;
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
function liveBattleModes(){ return Registry.battleModes().filter(m=> m.live!==false); }
function pollMyInvite(){
  clearTimeout(myInvitePoll);
  const inv = Social.outgoingInvite; if(!inv || !sbClient) return;
  myInvitePoll = setTimeout(async ()=>{
    try{ const { data } = await sbClient.from('match_invites').select('*').eq('id', inv.id).maybeSingle(); if(data) await onMyInviteUpdated(data); }catch(e){}
    if(Social.outgoingInvite && Social.outgoingInvite.id===inv.id) pollMyInvite();
  }, 4000);
}
function priceHTML(price, cur){ const c = CURRENCY_META[cur] || {}; return `<span class="mk-price" title="${escapeAttr(c.label||cur)}">${c.glyph||''} ${price}</span>`; }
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
        let { data, error } = await rpcV2('buy_listing', {p_id: l.id});
        if(error && /not enough leaves/i.test(String(error.message||''))){ await cloudPushCurrencies(); ({ data, error } = await rpcV2('buy_listing', {p_id: l.id})); }
        if(error) throw error;
        myCurrencies[l.currency] = (myCurrencies[l.currency]||0) - l.price; saveCurrencies();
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
function lightningStrike(m){
  if(m !== matchState || !m || m.over || document.hidden) return;
  { const k = battleWeatherKind(m); if(k !== 10 && k !== 11) return; }
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  const reduce = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || !fxAtLeast('med');
  const p = emptyFieldPoint(bf);
  if(!p){ try{ Ambience.thunder(0.4 + Math.random()*0.4); }catch(e){} return; }
  const fx = (p.x - p.b.left)/p.b.width, fy = (p.y - p.b.top)/p.b.height;
  if(!reduce){
    const top = -24, lx = p.x - p.b.left, ly = p.y - p.b.top;
    let pts = [], x = lx + (Math.random()*80 - 40), y = top;
    const steps = 9; for(let i = 0; i <= steps; i++){ const k = i/steps; pts.push(`${(x + (lx - x)*k + (i && i < steps ? (Math.random()*36 - 18) : 0)).toFixed(1)},${(y + (ly - y)*k).toFixed(1)}`); }
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'bf-bolt'); svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = `<polyline points="${pts.join(' ')}" class="bolt-glow"/><polyline points="${pts.join(' ')}" class="bolt-core"/>`;
    bf.appendChild(svg); setTimeout(()=> svg.remove(), 520);
    const hit = document.createElement('div'); hit.className = 'bf-bolt-hit'; hit.setAttribute('aria-hidden','true');
    hit.style.left = lx + 'px'; hit.style.top = ly + 'px'; bf.appendChild(hit); setTimeout(()=> hit.remove(), 1400);
    bf.querySelectorAll('.board-card:not(.slot-target):not(.empty-slot):not(.center-slot-empty) .card-tile').forEach(t=>{
      const r = t.getBoundingClientRect(); if(!r.width) return;
      const dx = (r.left + r.width/2) - p.x, dy = (r.top + r.height/2) - p.y, dist = Math.hypot(dx, dy);
      const strength = Math.max(0, 1 - dist / (p.b.width*1.0)); if(strength < 0.05) return;
      const angle = Math.atan2(dx, -dy) * 180/Math.PI;
      const lit = document.createElement('span'); lit.className = 'bolt-lit'; lit.setAttribute('aria-hidden','true');
      lit.style.setProperty('--ba', angle.toFixed(0) + 'deg'); lit.style.setProperty('--bs', strength.toFixed(2));
      t.appendChild(lit); setTimeout(()=> lit.remove(), 900);
    });
  }
  try{ if(battleWeather && battleWeather.flash){ battleWeather.flash(fx, fy, [0.85, 0.9, 1], reduce ? 0.4 : 1, 0.55, 800); if(battleWeather.wave && !reduce) battleWeather.wave(fx, fy, [0.8, 0.88, 1], 0.7, 700); } }catch(e){}
  try{ Ambience.thunder(0.6 + Math.random()*0.4); }catch(e){}
}
function bubbleFollowTick(){
  const live = [];
  bubbleFollowers.forEach(f=>{ if(f.b.isConnected) live.push(f); else bubbleFollowers.delete(f); });
  live.forEach(bubbleFollowRead); live.forEach(bubbleFollowWrite);
  if(!bubbleFollowers.size){ bubbleFollowOn = false; if(hasGsap()) gsap.ticker.remove(bubbleFollowTick); return; }
  if(!hasGsap()) requestAnimationFrame(bubbleFollowTick);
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
function chatterAllow(side, force, cut, now){
  now = now || Date.now(); const open = document.querySelector('body > .speech-bubble');
  if(open && !cut) return false;
  if(!force && now - (chatterLast[side] || 0) < CHATTER_GAP_MS) return false;
  if(open) document.querySelectorAll('body > .speech-bubble').forEach(b=> b.remove());
  chatterLast[side] = now; return true;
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
function barkLinesOf(d, kind){ const a = d && d.barks && d.barks[kind]; return Array.isArray(a) ? a.map(x=> String(x == null ? '' : x).trim()).filter(Boolean) : []; }
function barkDrain(){
  if(Date.now() < barkBusyUntil || !barkQueue.length) return;
  const item = barkQueue.shift(); if(Date.now() - item.at > 4000) return barkDrain();
  barkShow(item);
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
function rankWaitOnce(kind){
  if(rankWaitT || rankWaited) return;
  rankWaitT = setTimeout(()=>{ rankWaitT = null; rankWaited = true; if(!sbClient && isSignedIn()) rankHomeErr[kind] = true; if(currentTab === 'ranking') renderRanking(); }, 2500);
}
function expWhoText(f){ return TX('ui.ex-who-' + (/^skill:/.test(f) ? f.slice(6) : f)); }