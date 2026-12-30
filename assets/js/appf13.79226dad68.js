
function wireLongPressLabel(b){
  let t = null, pressed = false;
  const bubble = ()=>{ pressed = true; const e = document.createElement('div'); e.className = 'ib-bubble'; e.setAttribute('role', 'status'); e.textContent = b.getAttribute('aria-label'); b.appendChild(e); setTimeout(()=> e.remove(), 1400); };
  b.addEventListener('pointerdown', ()=>{ pressed = false; clearTimeout(t); t = setTimeout(bubble, 450); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev=> b.addEventListener(ev, ()=> clearTimeout(t)));
  b.addEventListener('contextmenu', e=>{ if(pressed) e.preventDefault(); });
  return ()=>{ const was = pressed; pressed = false; return was; };
}
function parseBloomCopyText(v){ if(v && typeof v === 'object' && !Array.isArray(v)) return v.when ? v : null;
  let t = String(v||'').toLowerCase().replace(/full moon/g, 'fullmoon').replace(/poison\s*kill\w*/g, ' poisonkill ').replace(/\b(another dies|a unit dies|dies)\b/g, ' death ').replace(/\b(killed an enemy|killed|kills?)\b/g, ' kill ');
  const lm = t.match(/(\d+)\s*lumber/); t = t.replace(lm ? lm[0] : '', ' ');
  const when = Object.keys(BLOOM_COPY_COND_NAMES).filter(k=> new RegExp('\\b' + k + '\\b').test(t)); if(!when.length) return null;
  const out = {when, mode: /\bor\b/.test(t) ? 'or' : 'and'}; if(lm && Number(lm[1]) > 0) out.lumber = Number(lm[1]); return out; }
function valSuffix(v){ return (v === true || v === 1 || v === '1' || v == null) ? '' : ' ' + v; }
function e22FortifyParts(v){ const out = {}; if(!v) return out;
  if(typeof v === 'object'){ E22_FP.forEach(k=>{ const n = Math.round(Number(v[k])||0); if(n > 0) out[k] = n; }); return out; }
  String(v).split(/[,;&]/).forEach(x=>{ const t = x.trim().toLowerCase(); if(!t) return; const m = /([+-]?\d+)/.exec(t), n = m ? Math.abs(Number(m[1])) : 1;
    const k = /health|hp/.test(t) ? 'health' : /thorn/.test(t) ? 'thorns' : /regen/.test(t) ? 'regen' : /bolt/.test(t) ? 'bolt' : /shield/.test(t) ? 'shield' : /armou?r/.test(t) ? 'armor' : null;
    if(k && n > 0) out[k] = (out[k]||0) + n; }); return out; }
function enMigrateCard(c){
  const e = c && c.effects; if(!e || !(e.spellshield != null || (e.transform && typeof e.transform === 'object' && e.transform.name === 'enraged'))) return c;
  const ne = Object.assign({}, e);
  if(ne.spellshield != null){ if(ne.spellshield && ne.spellward == null) ne.spellward = ne.spellshield; delete ne.spellshield; }
  if(ne.transform && ne.transform.name === 'enraged'){ const g = ne.transform.gain; delete ne.transform; ne.rage = true; if(g && typeof g === 'object' && Object.keys(g).length) ne.rageGrant = g; }
  return Object.assign({}, c, {effects: ne});
}
function roadRevealedCap(n){ let top = 'common'; ROAD_RARITY_STEPS.forEach(k=>{ if(ROAD_NEVER.includes(k)) return; const at = ROAD_MAIN_FROM[k] != null ? ROAD_MAIN_FROM[k] : RARITY_INTRO[k]; if(at != null && n >= at) top = k; }); return top; }
function deckLeaderIds(){ try{ const l = matchLeaderId(); return l ? [l] : []; }catch(e){ return []; } }
function keywordizeLines(lines){
  const seen = new Map();
  const out = lines.map(l=> keywordizeHTML(l, seen));
  if(out.some(l=> /\bkw-legendary\b/.test(l))) seen.set('legendary', {name: TX('ui.legendary-ability'), c: LEGENDARY_GOLD, text: TX('ui.legendary-ability-desc')});
  return {lines: out, gloss: [...seen.values()]};
}
function buildCardDefs(){
  Object.keys(liveCards).forEach(id=>{ const lc = liveCards[id], b = CARD_DEFS_BASELINE[id]; if(lc && b && !lc.art && b.art) lc.art = b.art; });
  Object.keys(liveCards).forEach(id=>{ const lc = liveCards[id], b = CARD_DEFS_BASELINE[id]; if(lc && b && lc.levelBonus == null && b.levelBonus) lc.levelBonus = JSON.parse(JSON.stringify(b.levelBonus)); });
  Object.keys(liveCards).forEach(id=>{ const lc = liveCards[id], b = CARD_DEFS_BASELINE[id]; if(lc && b && lc.creatorNote == null && b.creatorNote) lc.creatorNote = b.creatorNote; });
  Object.keys(liveCards).forEach(id=>{ const m = migrateWorthyToBounty(liveCards[id]); if(m !== liveCards[id]) liveCards[id] = m; });
  Object.keys(liveCards).forEach(id=>{ const m = sk1MigrateSiege(liveCards[id]); if(m !== liveCards[id]) liveCards[id] = m; });
  Object.keys(liveCards).forEach(id=>{ const m = enMigrateCard(liveCards[id]); if(m !== liveCards[id]) liveCards[id] = m; });
  Object.keys(liveCards).forEach(id=>{ const m = eng17MigrateHatchling(liveCards[id], CARD_DEFS_BASELINE[id]); if(m !== liveCards[id]) liveCards[id] = m; });
  Object.keys(liveCards).forEach(id=>{ const m = eng23MigrateDelivery(liveCards[id]); if(m !== liveCards[id]) liveCards[id] = m; });
  Object.keys(liveCards).forEach(id=>{ const m = eng35ExpandDef(liveCards[id]); if(m !== liveCards[id]) liveCards[id] = m; });
  Object.keys(liveCards).forEach(id=>{ const m = skaud1RetireDef(liveCards[id]); if(m !== liveCards[id]) liveCards[id] = m; });
  const out = Object.assign({}, CARD_DEFS_BASELINE, liveCards);
  try{ if(typeof myHero!=='undefined' && myHero){ const hd = heroDef(); if(hd) out[HERO_ID] = skaud1RetireDef(hd); } }catch(e){}
  Object.keys(liveDeletes).forEach(id=>{ delete out[id]; });
  if(typeof testKitDefsOverlay!=='undefined' && testKitDefsOverlay) Object.assign(out, testKitDefsOverlay);
  if(myUnlockedCardIds && myUnlockedCardIds.size){
    myUnlockedCardIds.forEach(id=>{ if(out[id] && out[id].locked) out[id] = Object.assign({}, out[id], {locked:false}); });
  }
  Object.keys(out).forEach(id=>{
    const base = out[id]; if(!base || id===HERO_ID) return;
    const b = cardBaseLevel(base), hatch = b > 0 && isHatchling(id), lvl = hatch ? 0 : Math.max(b, Math.min(LIMIT_BREAK_LEVEL, myCardLevels[id]||0));
    if(hatch){ const st = statsAtLevel(base, 0); out[id] = Object.assign({}, base, {attack: st.attack, health: st.health, level: 0, baseLevel: b, hatchling: true}); out[id].effects = effectsAtLevel(base, 0); return; }
    if(lvl === b){ if(base.baseLevel !== b) out[id] = Object.assign({}, base, {baseLevel:b, level:b}); if(lvl < 1 || base.levelSkills) out[id] = Object.assign({}, out[id] || base, {effects: effectsAtLevel(base, lvl)}); return; }
    if(base.attack==null && base.health==null) return;
    const st = statsAtLevel(base, lvl);
    out[id] = Object.assign({}, base, {attack: st.attack, health: st.health, level: lvl, baseLevel: b});
    if(base.levelSkills || base.levelBonus) out[id].effects = effectsAtLevel(base, lvl);
  });
  if(typeof myCardSockets !== 'undefined' && myCardSockets) Object.keys(myCardSockets).forEach(id=>{
    const base = out[id]; if(!base || id===HERO_ID) return;
    let kind = null; try{ kind = socketGemOfBest(id); }catch(e){ kind = null; }
    if(!kind || !gemValid(kind) || !cardHasSocket(base)) return;
    out[id] = Object.assign({}, base, socketGemStats(base, kind));
  });
  Object.keys(myCardPrestige).forEach(id=>{
    const tierIdx = myCardPrestige[id];
    if(!tierIdx || !out[id]) return;
    const tier = PRESTIGE_TIERS[tierIdx-1];
    if(!tier) return;
    out[id] = Object.assign({}, out[id], {prestigeTier: tierIdx, prestigeClass: tier.cssClass, prestigeIcon: tier.icon, prestigeLabel: tier.label});
  });
  Object.keys(out).forEach(id=>{
    const d = out[id];
    if(d.hidden && !d.locked && !(myUnlockedCardIds && myUnlockedCardIds.has(id))) out[id] = Object.assign({}, d, {locked:true});
  });
  Object.keys(out).forEach(id=>{
    const d = out[id];
    if(!(d.hallOfFame && d.hallOfFame.variant==='classic')) return;
    const base = out[d.hallOfFame.baseId];
    if(!base) return;
    const mech = {};
    HOF_MECH_FIELDS.forEach(k=>{ if(base[k]!==undefined) mech[k] = base[k]; else if(d[k]!==undefined) mech[k] = undefined; });
    out[id] = Object.assign({}, d, mech);
  });
  if(typeof matchDefsOverlay !== 'undefined' && matchDefsOverlay) Object.assign(out, matchDefsOverlay);
  return out;
}
function isBasicPackSource(s){ if(!s || s.kind !== 'pack') return false; const t = parseInt(s.tier, 10) || 1; return (t >= 1 && t <= 10) || (t > 100 && t < 200); }
function basicPackTierOf(d){
  if(!d || d.token || d.test || isEasterEgg(d)) return 0;
  if(typeof rw3IsReward === 'function' && (rw3IsReward(d) || rw3IsBaby(d))) return 0;
  const ps = typeof packsetTierOf === 'function' ? packsetTierOf(d) : 0; if(ps) return ps;
  const id = d.derivedFrom || d.id, idx = packIndex(), s = cardSourceOf(d);
  if(isBasicPackSource(s)){ const f = idx.first[id]; if(f) return packTierOfMapNumber(f.n) || 0; }
  else if(s.kind === 'pack') return 0;
  return idx.extra[id] || 0;
}
function mapUnlockNumberOf(mapId, seen){
  const all = typeof CONQUEST_MAPS!=='undefined' ? CONQUEST_MAPS : [], m = all.find(x=> x.id===mapId); if(!m) return null;
  const n = mapNumberOf(mapId); if(!m.sub) return n; seen = seen || new Set(); if(seen.has(mapId)) return n; seen.add(mapId);
  const after = m.entry && m.entry.afterMapCleared, an = after ? mapUnlockNumberOf(after, seen) : null;
  return Math.max(n || 0, an || 0);
}
function mapNumberOf(mapId){
  if(mapId === 'mtut12') mapId = 'mtut';
  const all = typeof CONQUEST_MAPS!=='undefined' ? CONQUEST_MAPS : [], m = all.find(x=> x.id===mapId); if(!m) return null;
  const main = mainConquestMaps(); const i = main.indexOf(m.sub ? all.find(x=> x.id===m.parent) : m);
  return i < 0 ? null : i;
}
function tutSideNodeHidden(map, node){
  try{ if(!map || map.id !== 'mtut' || !node || TUT_SIDE_GATE[node.key] == null || (typeof conquestLayoutEdit !== 'undefined' && conquestLayoutEdit)) return false;
    return !loadTutorialDone() || !loadTutorial2Done();
  }catch(e){ return false; }
}
function packViewSourceOf(d){
  const s = cardSourceOf(d), pt = basicPackTierOf(d);
  if(isBasicPackSource(s)) return pt ? Object.assign({}, s, {tier: pt}) : {kind:'unsorted', auto:true, packless:true};
  if(pt && s.kind === 'unsorted') return {kind:'pack', tier: pt, extra:true};
  return s;
}
async function net1OvrLoadRows(){
  const cols = NET1_OVR_COLS;
  let cache = null; try{ cache = JSON.parse(localStorage.getItem(NET1_OVR_CACHE_KEY) || 'null'); }catch(e){}
  if(cache && cache.build === NET1_OVR_FMT){
    try{
      const { data: list, error } = await sbClient.from('card_overrides').select('id, updated_at');
      const plan = !error && net1OvrPlan(cache, list, NET1_OVR_FMT, Date.now());
      if(plan){
        let fresh = [];
        if(plan.fetch.length){ const r = await sbClient.from('card_overrides').select(cols).in('id', plan.fetch); if(r.error || !Array.isArray(r.data)) throw r.error || new Error('no rows'); fresh = await net1OvrSnaps(r.data); }
        const rows = plan.keep.concat(fresh);
        if(fresh.length || plan.keep.length !== Object.keys(cache.rows).length) net1OvrCacheWrite(rows, cache.at, false);
        return rows;
      }
    }catch(e){   }
  }
  const { data, error } = await sbClient.from('card_overrides').select(cols);
  if(error || !Array.isArray(data)) return null;
  let rows = data; try{ rows = await net1OvrSnaps(data); }catch(e){ return data; }
  net1OvrCacheWrite(rows, Date.now(), false);
  return rows;
}
function ambienceFlavorForMatch(m){ const id = m && m.conquestNode && m.conquestNode.mapId; return id && MATCH_AMBIENCE_FLAVOR.has(id) ? id : null; }
function eng27PaintFort(side){ const t = hqTileEl(side); if(!t) return; paintArmorRow(t, armorRowHTML(castleArmorNow(side), 0, 0, 0)); const old = t.querySelector('.eng27-fort'); if(old) old.remove(); const h = eng27FortPipsHTML(side); if(h) t.insertAdjacentHTML('beforeend', h); }
function animalSubtypeLabel(st){
  return ({ghost: TX('ui.subtype-ghost'), spirit: TX('ui.subtype-spirit'), elemental: TX('ui.subtype-elemental'), undead: TX('ui.subtype-undead'),
    construct: TX('ui.subtype-construct'), structure: TX('ui.subtype-structure'), fiend: TX('ui.subtype-fiend'), conjured: TX('ui.subtype-conjured'),
    plant: TX('ui.subtype-plant'), fungus: TX('ui.subtype-fungus'), mythic: TX('ui.subtype-mythic'), changeling: TX('ui.subtype-changeling'),
    were: TX('ui.subtype-were'), mutant: TX('ui.subtype-mutant'), glitch: TX('ui.subtype-glitch')})[st] || st;
}
function cardKindLabel(k){ return k === 'baby' ? TX('ui.ui13-kind-baby') : k === 'faction' ? TX('ui.ui13-kind-faction') : TX('ui.ui13-kind-base'); }
function codexViewModeStored(){ const m = uiSticky('codexView').mode; return m === 'full' ? 'full' : m === 'grid' ? 'compressed' : 'album'; }
function cxTab(key, em, label){ const on = codexSubTab === key, l = _t(label);
  return `<button class="btn small cx-tab ${on ? 'primary' : ''}" data-codextab="${key}" aria-label="${escapeAttr(l)}" title="${escapeAttr(l)}"${on ? ' aria-current="page"' : ''}>${em}${on ? ` <span>${escapeHtml(l)}</span>` : ''}</button>`; }
function mapCovered(){ const n = performance.now(); if(n - mapCoverAt > 250){ mapCoverAt = n; try{ mapCoverV = !!document.querySelector('.modal-overlay:not([hidden]), .ds2-overlay, #packOpenOverlay:not([hidden]), .rr-stage, .way-scene, .pz-screen'); }catch(e){ mapCoverV = false; } } return mapCoverV; }
function setFxLevel(l){
  try{ localStorage.setItem(FX_KEY, l); }catch(e){}
  applyFxLevel();
  try{ if(typeof battleWeather !== 'undefined' && battleWeather && !shadersEnabled()){ battleWeather.destroy(); battleWeather = null; } }catch(e){}
  try{ if(typeof ShaderM !== 'undefined' && ShaderM && !shadersEnabled() && ShaderM.destroyAll) ShaderM.destroyAll(); }catch(e){}
}
function u4MarkSelect(sel){ if(sel && sel.options && sel.options.length) sel.classList.toggle('u4-set', sel.selectedIndex > 0); }
function codexLadderHTML(defs){
  const have = new Set(Object.values(defs).filter(d=> !d.test).map(d=> d.rarity || 'common'));
  return `<div class="cx-ladder" role="group" aria-label="${escapeAttr(TX('ui.codex-all-rarities'))}">${RARITY_DEFS.filter(r=> !r.special && have.has(r.key)).map(r=> `<button type="button" class="cx-rung" data-rung="${r.key}" style="--g:${r.color}" aria-pressed="${codexFilter.rarity === r.key}" aria-label="${escapeAttr(r.label)}" title="${escapeAttr(r.label)}"><i class="cx-gem" aria-hidden="true"></i><span class="cx-rn" aria-hidden="true"></span><span class="cx-bar" aria-hidden="true"><b></b></span><span class="cx-rl">${escapeHtml(r.label)}</span></button>`).join('')}</div>`;
}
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
function taxIsA(d, T){ if(!d || !T) return false; if(TAXO) return TAXO.isA(d, T); return archetypesOf(d).includes(T) || (d.species||[]).includes(T); }
function cfActiveCount(f){ return [f.archetype, f.animal, f.phylum, f.rarity, f.mechLine, (f.skills||[]).length ? 1 : ''].filter(Boolean).length; }
function codexPagerNavHTML(kind, first, per, total, sections){
  const last = Math.min(total, first + per);
  const label = last - first > 1 ? TX('ui.codex-pages-of', {n: first + 1, to: last, total}) : TX('ui.codex-page-of', {n: first + 1, total});
  const jump = sections && sections.length > 1 ? `<select class="pg-jump" data-pgjump aria-label="${escapeAttr(TX('ui.codex-go-to-section'))}"><option value="">${escapeHtml(TX('ui.codex-go-to-section'))}</option>${sections.map(s=> `<option value="${s.page}">${escapeHtml(s.label)}</option>`).join('')}</select>` : '';
  if(kind === 'album' && !jump && total <= per) return '';
  return `<div class="pg-info pg-info-${kind}"><span class="pg-of" aria-live="polite">${escapeHtml(label)}</span>${jump}</div>`;
}
function ui11BloomImpossible(bw, bopts){
  try{ if(!(bopts && bopts.live) || !matchState || matchState.over || bopts.live.inBloom || !bw || typeof bw !== 'object') return false;
    const when = (Array.isArray(bw.when) ? bw.when : [bw.when]).filter(Boolean); if(!when.length) return false;
    const can = k=> (k === 'tide' || k === 'ebb') ? !!matchHasTide(matchState) : true, oks = when.map(can);
    return bw.mode === 'or' ? !oks.some(Boolean) : !oks.every(Boolean);
  }catch(e){ return false; }
}
function cp1Prog(players, pid, c, k){ try{ const eng = matchState && matchState.engine; return eng && eng.pipProgress && players ? (eng.pipProgress(players, pid, c).find(x=> x.key === k) || null) : null; }catch(err){ return null; } }
function recordCardStatsForMatch(m){
  if(!m || m._cardStatsDone) return; m._cardStatsDone = true;
  const lists = m._csEv || []; m._csEv = null;
  if(m.mode === 'sandbox' || m.mode === 'rogue'   || m.fxLib || m.testKit || m.adminTest) return;
  const side = (m.mode === 'liveRanked' && m.liveMySeat === 2) ? 'B' : 'A', stats = m.stats;
  cardStatsLater(()=> addCardStats(tallyCardStats(side, stats, lists)));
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
function cdpNotObtainableText(d){ try{ if(isBasicPackSource(cardSourceOf(d)) && !basicPackTierOf(d)) return '⛔ ' + TX('ui.pk1-not-in-pack'); }catch(e){} return '⛔ Not obtainable: no source yet. Pick one above.'; }
function editorDraftFromForm(){ return ensureGroup("admin").then(()=> editorDraftFromForm.apply(this, arguments)); }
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
function cardOtherMapsHTML(list){
  return list.map(o=>{ const m = mpMapById(o.loc); if(!m) return '';
    return `<button type="button" class="btn small ghost ui52-first-map is-also" data-ui52-map="${escapeAttr(m.id)}" title="${escapeAttr(TX('ui.maplist1-also-tip'))}">${escapeHtml(TX('ui.pg-map-n', {n: o.n}))} · ${escapeHtml((m.icon ? m.icon + ' ' : '') + m.name)}${o.kind ? ' (' + escapeHtml(TX(o.kind === 'side' ? 'ui.maplist1-side' : 'ui.maplist1-special')) + ')' : ''}</button>`; }).join('');
}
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
function sync2BaseRead(uid){ uid = uid || cloudUserId;
  try{ const v = JSON.parse(localStorage.getItem(SYNC2_BASE_KEY + ':' + uid) || 'null'); if(v && typeof v === 'object' && !Array.isArray(v)) return v;
    return localStorage.getItem(SYNC2_BASE_KEY + ':synced:' + uid) ? {} : null; }catch(e){ return null; }
}
function deckSyncPrepareLocal(decks, now){
  const remap = {}, used = new Set(); now = now || Date.now();
  (decks || []).forEach(d=>{ if(!d || typeof d !== 'object') return;
    if(!DECK_UUID_RE.test(String(d.id || '')) || used.has(d.id)){ const nid = genUUID(); if(d.id && !remap[d.id]) remap[d.id] = nid; d.id = nid; }
    used.add(d.id);
    if(!Number.isFinite(d.updatedAt)) d.updatedAt = now; });
  deckSyncSeed(decks);
  return remap;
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
function wireStamina(root, rerender){ root.querySelectorAll('[data-stamina-buy]').forEach(b=> b.onclick = ()=>{ const where = b.dataset.staminaBuy, from = energyMax(), r = buyStamina(where);
  if(r === 'ok'){ showToast(TX('toast.max-energy-is-now', {energyMax: energyMax()}), 'ok'); if(where !== 'forge') try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){} try{ refreshEnergyHud(); }catch(e){} rerender();
    if(where === 'forge') energyForgeCelebrate(from, energyMax()); }
  else if(r === 'cost'){ showToast(TX('toast.not-enough-to-raise-it-yet'), 'warn'); denyShake(b); } }); }
function energyCapsules(){ try{ return Number(localStorage.getItem(ENERGY_CAPSULE_KEY)) || 0; }catch(e){ return 0; } }
function refreshEnergyButtons(){ const e = currentEnergy(); document.querySelectorAll('button[data-energy-cost]').forEach(b=>{ const short = e < (+b.dataset.energyCost||0); b.disabled = !!b.dataset.edLocked;   b.classList.toggle('is-energy-short', short); if(short || b.dataset.noKeys) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled'); }); }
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
function copyModelSyncAll(){ Object.keys(myCardCopies || {}).forEach(id=>{ try{ copyModelSync(id); }catch(e){} }); }
function syncTestRules(){ try{ const o = {}; TEST_RULE_DEFS.forEach(r=>{ o[r.key] = testRuleOn(r.key); }); globalThis.BramblewoodTestRules = o; }catch(e){} }
function playerMapReach(){ try{ const p = loadConquestProgress(); let hi = 0; mainConquestMaps().forEach(m=>{ if(!m.reserved && !m.endless   && isMapUnlocked(m, p)){ const n = mapNumberOf(m.id); if(n != null && n > hi) hi = n; } }); return hi; }catch(e){ return 999; } }
function levelUpCost(currentLevel, defId, uid){
  const raw = levelUpCostRaw(currentLevel, defId), cr = forgeCreditOf(defId, uid);
  return {dust: Math.max(0, raw.dust - cr.dust), gold: Math.max(0, raw.gold - cr.gold), mats: levelUpMats(currentLevel, defId), raw, credit: {dust: Math.min(cr.dust, raw.dust), gold: Math.min(cr.gold, raw.gold)}};
}
function castleCreditMigrate(){
  const cr = loadJSONKey(CASTLE_CREDIT_KEY); let ch = false;
  Object.keys(cr).forEach(id=>{ const c = cr[id]; if(!c || c.v === 2) return; ch = true;
    cr[id] = {v: 2, blossoms: Math.round((c.dust|0) * BRAMBLE_COST.blossomsPerDust), dust: Math.round((c.dust|0) * BRAMBLE_COST.normalShare), gold: Math.round((c.gold|0) * BRAMBLE_COST.normalShare)}; });
  if(ch) try{ localStorage.setItem(CASTLE_CREDIT_KEY, JSON.stringify(cr)); }catch(e){}
  return cr;
}
function castleCreditSave(id, c){ const cr = castleCreditMigrate(); cr[id] = {v: 2, blossoms: Math.max(0, c.blossoms|0), dust: Math.max(0, c.dust|0), gold: Math.max(0, c.gold|0)}; try{ localStorage.setItem(CASTLE_CREDIT_KEY, JSON.stringify(cr)); }catch(e){} }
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
function deckLeaderIdOf(d){ let ld = null; try{ ld = d && d.leaderId && getCardDefs()[d.leaderId]; }catch(e){} return ld && !(!ld.cardType || ld.cardType === 'unit') ? DECK_DEFAULT_LEADER_ID : ((d && d.leaderId) || DECK_DEFAULT_LEADER_ID); }
function restoreMainDeck(){ if(mainDeckId && activeDeckId !== mainDeckId && myDecks.find(d=> d.id===mainDeckId)) switchActiveDeck(mainDeckId); }
function loadHero(){ try{ const h = JSON.parse(localStorage.getItem(HERO_KEY)||'null'); if(h && HERO_PEOPLES[h.people]) return heroXpMigrate(Object.assign({xp:0, alloc:{atk:0,hp:0,speed:0}, picks:{}, materia:{}, battles:0, wins:0}, h)); }catch(e){} return null; }
function materiaStore(){
  if(!myMateria){ myMateria = {}; try{ if(typeof myHero!=='undefined' && myHero && myHero.materia) Object.assign(myMateria, myHero.materia); }catch(e){} saveMateria(); }
  return myMateria;
}
async function pollLiveQueue(){
  if(!liveQueueing) return;
  if(!liveQueueDeckOk()){ cancelLiveRankedQueue(); return; }
  try{
    const { data, error } = await sbClient.rpc('find_ranked_match', {
      p_rating: myRating, p_deck: publicDeck(myDeckCounts), p_character: myCharacterId, p_leader: matchLeaderId() || null,
    });
    if(error){ console.warn('find_ranked_match error', error); pollLiveQueue.fails = (pollLiveQueue.fails||0) + 1; }
    else { pollLiveQueue.fails = 0; if(data){ await enterLiveMatch(data); return; } }
  }catch(e){ console.warn('find_ranked_match threw', e); pollLiveQueue.fails = (pollLiveQueue.fails||0) + 1; }
  if(pollLiveQueue.fails===3) showToast(TX('toast.can-t-reach-matchmaking-still-trying'), 'error');
  if(liveQueueing) liveQueuePollTimer = setTimeout(pollLiveQueue, Date.now() - (pollLiveQueue.startedAt || 0) > 30000 ? 4000 : 2200);
}
function liveResultRefresh(m){ try{ const el = matchState === m && document.querySelector('.winloss-card .live-result'); if(el) el.outerHTML = liveResultHTML(m); }catch(e){} }
function stackFree(el, b){
  const ctl = [...document.querySelectorAll('button, a[href], input, select, [role="button"], .card-tile')].filter(c=> !c.closest('.dialogue-dock, .toast-host, .signin-banner')).map(c=> c.getBoundingClientRect()).filter(r=> r.width && r.height && r.right > b.left && r.left < b.right && r.bottom > 0 && r.top < innerHeight);
  for(let y = b.top, i = 0; y >= 0; i++){ const hit = ctl.filter(r=> r.top < y + b.height && r.bottom > y); if(!hit.length) return y; y = i ? Math.min(...hit.map(r=> r.top)) - b.height - 4 : innerHeight - b.height - 4; }
  return null;
}
function dlgHeld(){ stackSync(); return stackBusy(); }
function s1lWho(w){ return factionVoice() === 'aurelia' ? ({shieldback:'aurelia', swiftpaw:'vesper'}[w] || w) : w; }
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
function spotAfterRaw(spot){ try{ return decorAfter(spot.map, '~spot:' + spot.key, spot.after); }catch(e){ return spot.after; } }
function migrateFeatureUnlocks(){
  const u = {unlocked:{}, migrated: Date.now(), sched1012: Date.now()};
  if(loadTutorialDone()){ const pr = loadConquestProgress(); FEATURE_SPOTS.forEach(sp=>{ if(spotAvailable(sp, pr)) u.unlocked[sp.key] = true; }); }
  saveUnlocks(u);
  return u;
}
function pl2SpotHidden(sp){ return !!(sp && sp.adminOnly && !(typeof adminModeEnabled !== 'undefined' && adminModeEnabled)); }
function unlockFeature(key){ const u = loadUnlocks() || {unlocked:{}}; u.unlocked[key] = true; saveUnlocks(u); try{ nav3Sync(); }catch(e){} }
function fadeNewBang(el){
  if(!el) return; el.classList.remove('is-new');
  el.querySelectorAll('.map-spot-new').forEach(b=>{ b.classList.add('is-fading'); setTimeout(()=> b.remove(), 450); });
}
function wanderingMerchantToday(){
  if(!featureUnlocked('shop')) return null;
  const pr = loadConquestProgress();
  const maps = CONQUEST_MAPS.filter(m=> !m.sub && isMapUnlocked(m, pr));
  if(!maps.length) return null;
  const r = seededRng(hashStr('wanderer:' + localDayKey()));
  const map = maps[Math.floor(r()*maps.length)], who = WANDERERS[Math.floor(r()*WANDERERS.length)];
  return Object.assign({mapId: map.id, mapName: map.name, seed: Math.floor(r()*1e9)}, who);
}
function cpuAiPillHTML(level){ const k = level == null ? 'smart' : cpuAiKeyOf(level); return `<div class="vs-ai-pill is-${k}" title="How the CPU plays this fight">🧠 ${CPU_AI_LABEL[k]} CPU</div>`; }
function isAddedNode(mapId, key){ return ((nodeEdits[mapId]||{}).added||[]).some(n=> n.key===key); }
function leadersShownFor(node, mapId){
  if(!node || node.virtual || node.kind === 'tutorial') return [];
  const own = Array.isArray(node.leaders) || node.leaderId;
  if(!own && !LEADER_KINDS.includes(baseKind(node.kind || 'skirmish'))) return [];
  try{ const defs = getCardDefs(); return skirmishLeadersOf(node, mapId).filter(id=> defs[id]); }catch(e){ return []; }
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
function terrainTierFor(map, node){
  if(!map || !node) return 0;
  const k = baseKind(node.kind || 'skirmish');
  if(k === 'tutorial') return 0;
  const fights = map.nodes.filter(n=> !/tutorial|raidboss/.test(n.kind || ''));
  if(map.id === 'm1'){ const i = fights.findIndex(n=> n === node || n.key === node.key); return i < 0 ? 0 : i === fights.length - 1 ? 2 : i >= 2 ? 1 : 0; }
  if(/boss/.test(k)) return fights.length >= 8 ? 3 : 2;
  if(k === 'elite' || k === 'champion') return 2;
  const sk = map.nodes.filter(n=> baseKind(n.kind || 'skirmish') === 'skirmish');
  return sk[0] && (sk[0] === node || sk[0].key === node.key) ? 0 : 1;
}
function fightSerial(){ try{ return Number(localStorage.getItem(FIGHT_SERIAL_KEY)) || 0; }catch(e){ return 0; } }
function bumpFightSerial(){ try{ localStorage.setItem(FIGHT_SERIAL_KEY, String(fightSerial() + 1)); }catch(e){} }
function fieldAsActive(key){ try{ const r = key && matchState && matchFieldRules(matchState), id = r && r[key + 'As']; return (id && FIELD_AS[id]) || null; }catch(e){ return null; } }
function matchFieldUnrevealed(m){ return !!(m && m.conquestNode && fieldUnrevealedMap(m.conquestNode.mapId)); }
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
function matchUidOf(m){ if(!m) return null; if(!m.matchUid) m.matchUid = 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); return m.matchUid; }
function applyCloudMapPools(top, r){
  const localAt = (mapPoolEdits[top] && mapPoolEdits[top].localAt) || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) publishMapPools(top); }, 4000); return; }
  if(r.deleted || !r.data || !r.data.pool) delete mapPoolEdits[top]; else mapPoolEdits[top] = {pool: mpClean(r.data.pool), localAt: 0};
  persistMapPools(); mpChanged();
}
function openMapCardsEditor(){ return ensureGroup("admin").then(()=> openMapCardsEditor.apply(this, arguments)); }
function xpToNext(level){ const L = Math.max(1, level|0); return Math.round(200 + 50*(L-1) + 20*(Math.pow(1.12, L-1) - 1)); }
function levelFromXp(xp){ let level = 1, rest = xp; while(rest >= xpToNext(level)){ rest -= xpToNext(level); level++; } return {level, into: rest, need: xpToNext(level)}; }
function xpBarSpec(from, to){
  from = Math.max(0, from || 0); to = Math.max(from, to || 0);
  const a = levelFromXp(from), b = levelFromXp(to), segs = [], labels = {}, ups = {};
  let start = a.into / a.need;
  for(let L = a.level; L < b.level && segs.length < 30; L++){ segs.push({level:L, from:start, to:1, up:L + 1}); start = 0; }
  segs.push({level:b.level, from:start, to:b.into / b.need});
  segs.forEach(sg=>{ labels[sg.level] = TX('results.xp-level', {n: sg.level}); if(sg.up){ labels[sg.up] = TX('results.xp-level', {n: sg.up}); ups[sg.up] = TX('results.xp-level-up', {n: sg.up}); } });
  return {from, to, segs, labels, ups, gainText: to > from ? TX('results.xp-gain', {n: Math.round(to - from)}) : '', aria: TX('results.xp-aria', {n: b.level, into: Math.round(b.into), need: b.need})};
}
function res3InstallRankFlight(){ try{ if(window.FX && window.FX.E && window.FX.E.nodeRankEmblem !== res3RankEmblemFlight) window.FX.E.nodeRankEmblem = res3RankEmblemFlight; }catch(e){} }
function dopaRankNote(a, b, big){
  const level = dopaFxLevel(), labels = {title: TX('ui.dopa1-rank-up'), tierUp: TX('ui.dopa1-new-tier'), skip: TX('results.tap-to-skip')};
  if(level === 'none'){ showToast(labels.title + ' ' + b.label, 'ok'); return; }
  dopaQueue('rank', ()=> FX.V.rankUp({from: a, to: b, big: !!big, level, labels}));
}
function refreshQuestBadge(){
  const n = claimableQuestCount();
  document.querySelectorAll('#homeQuestsBtn .home-badge').forEach(b=> b.remove());
  if(n>0) document.querySelectorAll('#homeQuestsBtn').forEach(btn=>{ const s = document.createElement('span'); s.className = 'home-badge'; s.textContent = n; btn.appendChild(s); });
}
function c13IsAdminMap(m){ const map = typeof m === 'string' ? C13_ADMIN_SUBMAPS.find(x=> x.id === m) : m; return !!(map && map.adminOnly); }
function c13NodeIsAdminTest(mapId){ return C13_ADMIN_SUBMAPS.some(m=> m.id === mapId); }
function ambushDeckSize(){ return {min: 16, target: 18, max: 20}; }
function ambushMap(){ try{ return mainConquestMaps()[AMBUSH_MAP_INDEX] || null; }catch(e){ return null; } }
function ambushTheftRoll(){ const cap = ambushTheftCap(), lo = Math.min(10, cap); return lo + Math.floor(Math.random() * (cap - lo + 1)); }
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
function startMapMovers(canvas, map, decor){
  const token = ++mapMoverToken;
  const biome = MAP_BIOMES[MAP_BIOME_OF[map.id]] || MAP_BIOMES.forest;
  if(!hasGsap() || !canvas) return;
  const spots = decor.filter(d=> d.cls==='map-small' || d.cls==='map-tree').map(d=> ({x:d.x, y:d.y - (d.cls==='map-tree' ? 4 : 1.5)}));
  const mv = biome.mover;
  for(let i=0;i<mv.n;i++){
    const el = document.createElement('span');
    el.className = 'map-mover mv-'+mv.kind; el.textContent = mv.emoji; el.style.fontSize = (mv.kind==='firefly' ? 10 : 15)+'px';
    const saved = (mapMoverPos[map.id] = mapMoverPos[map.id] || [])[i];
    const start = saved ? {x:saved.x, y:saved.y} : (spots.length ? spots[Math.floor(Math.random()*spots.length)] : {x:20+Math.random()*60, y:20+Math.random()*60});
    mapMoverPos[map.id][i] = start;
    el.style.left = start.x+'%'; el.style.top = start.y+'%';
    canvas.appendChild(el);
    moverLoop(el, spots, mv.kind, token, start, mapMoverPos[map.id], i, !!saved);
  }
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
function faction2TrackLineHTML(mapId, node){
  if(!node || node.kind === 'tutorial' || node.virtual || !factionMilestone(node)) return '';
  let nx = null; try{ nx = faction2TrackNext(); }catch(e){} const d = nx && getCardDefs()[nx.id]; if(!d) return '';
  const where = typeof nx.step === 'number' ? TX('ui.pg-map-n', {n: nx.step}) : TX('tutorial.tutorial'), tip = TX('ui.fx2-track') + '|' + TX('ui.fx2-track-tip');
  return `<div class="cnp-drops fx2-track"><span class="cnp-drops-l" tabindex="0" data-zoom-tip="${escapeAttr(tip)}">🧭 ${escapeHtml(TX('ui.fx2-track'))}</span> <span class="cnp-drop" role="img" aria-label="${escapeAttr(d.name + (nx.copies > 1 ? ' ×' + nx.copies : '') + ', ' + where)}"><span class="cnp-drop-tile" data-zoom="${escapeAttr(nx.id)}" tabindex="0" aria-hidden="true">${cardChipHTML(d, {noDefid:true})}</span><span aria-hidden="true">${nx.copies > 1 ? '×' + nx.copies + ' ' : ''}· ${escapeHtml(where)}</span></span></div>`;
}
function refPlayToggleHTML(){ return ensureGroup("admin").then(()=> refPlayToggleHTML.apply(this, arguments)); }
function layoutNodePositions(nodes, mapId){
  const perRow = nodes.length<=4 ? nodes.length : Math.ceil(Math.sqrt(nodes.length*1.6));
  const rows = Math.ceil(nodes.length / Math.max(1,perRow));
  const scatter = mapId !== 'm1';
  return nodes.map((n,i)=>{
    const row = Math.floor(i/perRow);
    let col = i%perRow;
    if(row%2===1) col = perRow-1-col;
    const colCount = Math.min(perRow, nodes.length - row*perRow) || perRow;
    const xPad = 9, yPad = 16;
    let x = colCount<=1 ? 50 : xPad + (col/(perRow-1||1))*(100-2*xPad);
    let y = rows<=1 ? 50 : yPad + (row/(rows-1||1))*(100-2*yPad);
    if(scatter){
      const h = hashStr(`${mapId}:${legacyNodeKey(mapId, n.key)}`);
      const jx = ((h % 2000) / 1000) - 1;
      const jy = ((Math.floor(h/2000) % 2000) / 1000) - 1;
      x = Math.max(6, Math.min(94, x + jx*13));
      y = Math.max(10, Math.min(90, y + jy*11));
    }
    return {x, y};
  });
}
function dungeonKeyCapNext(){ const cap = dungeonKeyCap(); return DUNGEON_KEY_CAP_STEPS.find(x=> x.cap === cap + 1) || null; }
function dungeonNoKeysText(){ return TX('ui.dungeon-no-keys', {h: Math.max(1, Math.round(dungeonNextTicketMs() / 3600000)), cap: dungeonKeyCap()}); }
function pl2ArenaTabsHTML(){
  let open = false; try{ open = gdPlayerOpen(); }catch(e){}
  const pane = sw2ArenaPane(), on = pane === 'coop', b = (k, ico, label, sel)=> `<button type="button" class="tab-btn ${sel ? 'active' : ''}" role="tab" aria-selected="${sel}" data-pl2-arena="${k}"><span class="tab-emoji" aria-hidden="true">${ico}</span> ${escapeHtml(label)}</button>`;
  return `<div class="pl2-arena-tabs" role="tablist">${b('modes', '🏅', TX('ui.sw2-ranked'), pane === 'modes')}${b('casual', '👥', TX('ui.sw2-casual'), pane === 'casual')}</div>`;
}
function gdRoomCounts(){ const r = GD.s && GD.s.room; if(!r || !r.seats) return null; let humans = 0, cpu = 0; r.seats.forEach(x=>{ if(x){ if(x.cpu) cpu++; else humans++; } }); return {size: r.seats.length, humans, cpu}; }
function gdLocalCodes(){ try{ const o = JSON.parse(localStorage.getItem(GD_LOCAL_CODES_KEY) || '{}'), now = Date.now(); Object.keys(o).forEach(k=>{ if(!(o[k] > now)) delete o[k]; }); return o; }catch(e){ return {}; } }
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
function gdEnergyBack(quiet){ const n = GD.energyPaid; if(!n) return; GD.energyPaid = 0; gdLedgerSet(GD.startSeed, {energy: null}); try{ const s = settleEnergy(); s.current += n; saveEnergyState(s); refreshEnergyHud(); if(!quiet) showToast(TX('ui.ar3-energy-back', {n}), 'ok'); }catch(e){} }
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
function dungeon1PayLineHTML(p){ const r = p && p.run; if(!r) return ''; return `<p class="gd-note dg1-pay-line">${escapeHtml(TX('ui.dungeon1-run-pay', {won: r.won, n: r.total, pct: Math.round(r.factor * 1000) / 10}))}</p>`; }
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
function fxaud2InMatch(){ try{ const w = document.getElementById('appWrap'); return !!(w && w.classList.contains('in-match')); }catch(e){ return false; } }
function cardRewardRankFor(mapId, node, cardId){
  if(node && node.kind === 'tutorial') return null;
  const n = mapNumberOf(mapId); if(n == null) return null;
  if(cardRewardIsChallenge(mapId, node, cardId)) return CHALLENGE_CARD_RANK;
  const d = cardId ? getCardDefs()[cardId] : null;
  let i = RANK_ORDER.indexOf(nodeIsEliteForRank(node) ? 'S'   : (d && rarityAtLeastRare(d.rarity)) ? 'S' : 'B') + Math.floor(n / CARD_RANK_STEP_MAPS);
  if(node && node.cardRank && /^(B|A|S+)$/.test(node.cardRank)) i = Math.max(i, RANK_ORDER.indexOf(node.cardRank));
  return RANK_ORDER[Math.min(i, RANK_ORDER.indexOf(CARD_RANK_CAP))];
}
function deckSwapApply(s){
  const was = [s.out, s.in].map(id=> ({id, n: myDeckCounts[id] | 0, picks: deckCopyPicks(id)}));
  myDeckCounts[s.out]--; if(myDeckCounts[s.out] <= 0) delete myDeckCounts[s.out];
  myDeckCounts[s.in] = (myDeckCounts[s.in] | 0) + 1;
  setDeckCopyPicks(s.out, was[0].picks.slice(0, myDeckCounts[s.out] | 0));
  saveMyDeck(); renderMyDeckPanels();
  return ()=>{ was.forEach(w=>{ if(w.n) myDeckCounts[w.id] = w.n; else delete myDeckCounts[w.id]; setDeckCopyPicks(w.id, w.picks); }); saveMyDeck(); renderMyDeckPanels(); };
}
function mapStopFaceHTML(map, node, progress, done){
  let id = null; const tick = done ? '<i class="map-node-tick" aria-hidden="true">✓</i>' : '';
  try{ if(!node.tower && !map.endless && (conquestDeckRevealed(map, node, progress) || leadersShownFor(node, map.id).length)) id = skirmishLeadersOf(node, map.id)[0] || nodeShowcaseId(node); }catch(e){}
  const d = id && getCardDefs()[id];
  return d && d.art ? `<span class="map-node-ico map-node-face" data-leader="${escapeAttr(id)}">${cardIcoHTML(d, true)}</span>${tick}` : `<span class="map-node-ico">${node.icon}</span>${tick}`;
}
function raidShardsOf(raidId){ return Math.max(0, Number(((myCurrencies && myCurrencies.raidShards) || {})[raidId]) || 0); }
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
function raidBossUnitName(base, name){ return RAID_BOSS_UNIT_NAMES[base] || ('Great ' + String(name || base).replace(/^(The|A) /, '')); }
function raidSpeedOf(){ return (matchState && matchState.speedMult) || 1; }
function raidDeathBeatMs(){ return Math.max(18, Math.round((raidLowFx() ? 300 : 560) / raidSpeedOf())); }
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
function tutorialCuratedPool(pick){
  const wait0 = tutorialBasicsByWait(pick, 0), wait1 = tutorialBasicsByWait(pick, 1);
  return wait0.slice(0, 5).concat(wait1.slice(0, 5));
}
function pl1FsFlipHTML(d){ return `<div class="pl1-fsf">${detailCardHTML(d, {tile: cardTileHTML(d, {inPlay:true}), focus:false, alias:{spin:'pl1-fsf-in', front:'pl1-fsf-front', back:'pl1-fsf-back'}})}</div>`; }
function minusOne(counts, id){ const c = Object.assign({}, counts); if(c[id]>0){ c[id]-=1; if(!c[id]) delete c[id]; } return c; }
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
function expFoeName(f){ const d = f && f.leader && referenceBaseDefs()[f.leader]; return f && f.bot ? TX('ui.ex4-wanderer') : d ? d.name : TX('ui.ex-rival'); }
function cd1BossTheme(node){
  const map = cd1BossMap(node), G = window.FX && FX.G; if(!map || !G || !G.THEMES || !G.themeOf) return '';
  const B = typeof MAP_BIOME_OF !== 'undefined' ? MAP_BIOME_OF : {}, own = G.themeOf({id: map.id, biome: B[map.id]}), k = own === 'forest' && map.parent ? G.themeOf({id: map.parent, biome: B[map.parent]}) : own, t = G.THEMES[k];
  return t ? `--bt-a:${t.a}; --bt-b:${t.b}; --bt-trim:${t.trim}; --bt-glow:${t.glow}; --bt-ink:${t.ink};` : '';
}
function rv1ReviewOf(sec, top){
  const M = (MAP_REVIEW && MAP_REVIEW.maps) || {}, k = sec.key === 'cards' ? top : sec.key === 'special' ? top + ':special' : sec.sub;
  const r = M[k]; return r && ((r.chosen || []).length || (r.cut || []).length || (r.maybe || []).length) ? r : null;
}
function rv2TagsOf(e, baby, starter){
  const why = String((e && e.why) || ''), t = [];
  if(/skirmish reward|first-clear/i.test(why)) t.push(['skirmish', TX('ui.rv2-tag-skirmish'), '']);
  if(e && e.flag === 'unlikely') t.push(['unlikely', TX('ui.ui13-tag-unlikely'), String(e.flagWhy || '') || TX('ui.ui13-tip-unlikely')]);
  t.push(baby ? ['baby', TX('ui.ui13-tag-baby'), TX('ui.ui13-tip-baby')] : rv2IsCarried(e) ? ['carried', TX('ui.rv2-tag-carried'), ''] : ['unique', TX('ui.rv2-tag-unique'), '']);
  if(starter) t.push(['starter', TX('ui.ux8-tag-starter'), TX('ui.ux8-tip-starter')]);
  if(e.by === 'claude') t.push(['claude', TX('ui.rv2-tag-claude'), TX('ui.rv2-tip-claude')]);
  return t;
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
function mapui2BarHTML(mapId){
  const r = mapui2Range(mapId), cur = mapui2LvOf(mapId); if(!r) return '';
  return `<div class="mui2-lv" role="group" aria-label="${escapeAttr(TX('ui.mapui2-lv'))}"><b class="mui2-lv-t">${escapeHtml(TX('ui.mapui2-lv'))}</b>${Array.from({length: MAPUI2_TOP + 1}, (_, L)=> `<button type="button" class="mui2-lv-b${L < 1 || L > 10 ? ' is-dim' : ''}${L >= r.lo && L <= r.hi ? ' is-gold' : ''}${L === cur ? ' is-on' : ''}" data-mui2-lv="${L}" aria-pressed="${L === cur}" title="${escapeAttr(TX('ui.mapui2-lv-tip'))}">${L}</button>`).join('')}</div>`;
}
function ui34CounterRows(rows, defs, exclude){
  const by = new Map();
  (rows || []).forEach(r=>{ const list = ui34CountersOf(r.key); if(!list.length) return;
    (r.ids || []).forEach(id=> list.forEach(x=>{ if((exclude && exclude.has(x.skill)) || x.skill === r.key) return;
      let e = by.get(x.skill); if(!e){ e = {key: x.skill, cards: new Set(), sure: new Set(), threats: new Set(), pairs: []}; by.set(x.skill, e); }
      e.cards.add(id); e.threats.add(r.key); if(!x.unc) e.sure.add(id); e.pairs.push({id, threat: r.key, why: x.why, unc: x.unc}); })); });
  const label = k=>{ try{ return (ui34StatusId(k) ? ui34PseudoDef(k) : skillDefOf(k)).label || k; }catch(e){ return k; } };
  return [...by.values()].filter(e=> ui34DefOk(e.key)).sort((a, b)=> (b.cards.size - a.cards.size) || (b.sure.size - a.sure.size) || (b.threats.size - a.threats.size) || String(label(a.key)).localeCompare(String(label(b.key)))).slice(0, UI34_COUNTER_MAX);
}
function ui47Css(){
  if(document.getElementById('ui47Css')) return;
  const st = document.createElement('style'); st.id = 'ui47Css';
  st.textContent = '.ui47-add{position:relative; display:flex; flex-wrap:wrap; align-items:center; gap:6px 10px; margin:6px 0; max-width:100%;} .ui47-msg{margin:0;}'
    + ' .ui47-panel{flex:1 1 100%; max-width:420px; min-width:0;} .ui47-in{width:100%; box-sizing:border-box; font:inherit; padding:7px 10px; border-radius:10px; border:1px solid rgba(120,90,50,.55); background:var(--surface-2, #fff8e8); color:inherit;}'
    + ' .ui47-list{list-style:none; margin:4px 0 0; padding:0; max-height:240px; overflow-y:auto; border-radius:10px; border:1px solid rgba(120,90,50,.4); background:var(--surface-2, #fff8e8);} .ui47-list:empty{display:none;}'
    + ' .ui47-list li{padding:8px 10px; cursor:pointer; min-height:20px; overflow-wrap:anywhere;} .ui47-list li.on, .ui47-list li:hover{background:rgba(47,127,134,.22);} .ui47-list small{opacity:.75;} .ui47-none{opacity:.7; cursor:default !important;}'
    + ' .ui47-sug{font:800 10px/1 \'Baloo 2\',system-ui,sans-serif; letter-spacing:.04em; background:#e0a526; color:#2a1d00; padding:2px 7px; border-radius:999px; white-space:nowrap;}'
    + ' .ui47-adm{font:800 10px/1 \'Baloo 2\',system-ui,sans-serif; background:#6d4bd8; color:#fff; padding:2px 7px; border-radius:999px; white-space:nowrap;}'
    + ' .ui47-used{font:800 10px/1 \'Baloo 2\',system-ui,sans-serif; background:rgba(120,90,50,.22); padding:2px 6px; border-radius:999px; cursor:help; white-space:nowrap;}'
    + ' .ui47-role{background:#6d4bd8;} .ui47-role.is-challenge{background:#b8860b;}'
    + ' .ui37-tile.ui47-hl{outline:3px solid #e0a526; outline-offset:2px; transition:outline-color .3s;}';
  document.head.appendChild(st);
}
function rw3Row(){ const s = rw3State, o = x=> (x && typeof x === 'object' && !Array.isArray(x)) ? x : {}; return {kind: 'reward3', r: o(s.r), f: o(s.f), node: o(s.node), n: o(s.n)}; }
function rw3SetNode(id, v){ rw3State.node = Object.assign({}, rw3State.node, {[id]: v}); rw3Commit(); }
function rw3KeyFor(id){ try{ const f = (packIndex().first || {})[id]; return rw3MapOf(id) || (packsetState.map || {})[id] || (f && f.loc ? mpTopOf(f.loc) : ''); }catch(e){ return ''; } }
function mc3TutSet(){ if(!mc3TutMemo || Date.now() - mc3TutMemo.at > 400) mc3TutMemo = {at: Date.now(), set: new Set(mc3TutList())}; return mc3TutMemo.set; }
function mc3MapSelectHTML(cur){
  const opt = (v, t)=> `<option value="${escapeAttr(v)}"${v === cur ? ' selected' : ''}>${escapeHtml(t)}</option>`, label = m=> (m.icon ? m.icon + ' ' : '') + m.name, seen = new Set();
  const mains = mainConquestMaps().filter(m=> !m.reserved && mapNumberOf(m.id) != null).sort((a, b)=> mapNumberOf(a.id) - mapNumberOf(b.id)).map(m=> opt(m.id, mapNumberOf(m.id) + ' · ' + label(m)) + mpSubsOf(m.id).filter(x=> ui44IsSub(x.id)).map(x=>{ seen.add(x.id); return opt(x.id, '\u00a0\u00a0\u00a0↳ ' + label(x)); }).join('')).join('');
  return `<select class="mc3-map" data-mc3-map aria-label="${escapeAttr(TX('ui.mc3-map'))}">${opt('T', 'T · ' + TX('tutorial.tutorial'))}${mains}${ui44ProsSubs().filter(x=> !seen.has(x.id)).map(x=> opt(x.id, label(x))).join('')}</select>`;
}
function ui38BuildConcepts(){ const o = {}; try{ Object.keys(UI38_PROS.maps || {}).forEach(mid=> (UI38_PROS.maps[mid].concepts || []).forEach(c=>{ if(c && c.id) o[c.id] = Object.assign({mapId: mid, mapNo: mapNumberOf(mid)}, c); })); }catch(e){}
  try{ MAP_SWAPS.maps.forEach(m=> m.add.forEach(x=>{ if(x.concept && !o[x.concept.id]) o[x.concept.id] = Object.assign({}, x.concept); })); }catch(e){}
  try{ const l1 = (typeof CLAUDE_NEW !== 'undefined' && CLAUDE_NEW && CLAUDE_NEW.list1) || {}; Object.keys(l1).forEach(mid=> ((l1[mid] || {}).concepts || []).forEach(c=>{ if(c && c.id && !o[c.id]) o[c.id] = Object.assign({mapId: mid, mapNo: mapNumberOf(mid)}, c); })); }catch(e){}
  return o; }
function ui29Plan(){ const p = (typeof PACK_PLAN !== 'undefined' && PACK_PLAN) || null; return p && p.packs ? p : {packs: {}, sources: {}, zones: [], achievements: {}}; }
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
function sbAttackOf(){ return ensureGroup("admin").then(()=> sbAttackOf.apply(this, arguments)); }
function ceBudgetHTML(){ return ensureGroup("admin").then(()=> ceBudgetHTML.apply(this, arguments)); }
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
async function testKitLoop(token){
  while(testKit && testKit.token===token){
    const m = matchState; if(!m || !m.testKit) return;
    if(testKit.running && !testKit.busy && !m.resolving){ await testKitPlayRound(token); await sleep(Math.max(60, 300/(m.speedMult||1))); }
    else await sleep(120);
  }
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
function closeTkMenu(){ const m = document.getElementById('tkCtxMenu'); if(m) m.remove(); }
function fxlKnownTypes(){ if(fxLib && fxLib.types) return fxLib.types; const defs = getCardDefs(), s = new Set(); Object.values(defs).forEach(d=> (d && d.archetypes || []).forEach(t=> s.add(t))); if(fxLib) fxLib.types = s; return s; }
function packsetSave(){ try{ localStorage.setItem(PACKSET_KEY, JSON.stringify(packsetState)); }catch(e){} }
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
function copyGroupsOf(id){
  const copies = myCardCopies[id] || [], groups = new Map();
  copies.forEach(c=>{ const k = c && c.foil ? (c.finish || 'auto') : 'plain'; if(!groups.has(k)) groups.set(k, {key:k, copy:c, n:0}); groups.get(k).n++; });
  if(!groups.size) groups.set('plain', {key:'plain', copy:null, n:0});
  return [...groups.values()].sort((a,b)=> (a.key==='plain' ? -1 : b.key==='plain' ? 1 : a.key.localeCompare(b.key)));
}
function neFanLater(){ if(!neFanState) return; clearTimeout(neFanState.t); neFanState.t = setTimeout(neFanClose, 260); }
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
function leaderWidgetHTML(m){
  if(!m.leaderDefId) return '';
  if(m.leaderUid!=null) return '';
  const defs = getCardDefs();
  const d = defs[m.leaderDefId];
  if(!d) return '';
  if(m.caged){ const me = m.players[myPidInMatch(m)]; if(me && me.leaderFreed) return '';
    return `<div class="leader-widget is-caged-leader" id="leaderWidget" data-defid="${m.leaderDefId}" title="Your leader is caged on the enemy board, 4 to the right. Break the cage (${m.caged.hp} HP) to free it.">
      ${cardTileHTML(d, {extraClass:'leader-card-face', inPlay:true, size:'compact'  })}<div class="leader-ribbon">⛓️ Caged</div></div>`; }
  const cost = m.engine.costOfCard(m.leaderDefId);
  const ribbon = cost>0 ? `${cost}🪵` : '';
  const afford = (()=>{ try{ return m.engine.canPlay(m.players[myPidInMatch(m)], m.leaderDefId, null); }catch(e){ return true; } })();
  return `<div class="leader-widget summonable ${afford ? '' : 'is-unaffordable'} ${m.tutorialHighlight && m.tutorialHighlight === m.leaderDefId ? 'tut-highlight' : ''}" id="leaderWidget" data-defid="${m.leaderDefId}" draggable="true" tabindex="0" role="button" aria-label="${escapeAttr('👑 ' + d.name)}">
    ${cardTileHTML(d, {extraClass:'leader-card-face', inPlay:true, size:'compact'  })}
    <div class="leader-ribbon">👑${ribbon ? ' ' + ribbon : ''}</div>
  </div>`;
}
function wireLeaderDragDelegation(){
  if(leaderDragDelegationWired) return;
  leaderDragDelegationWired = true;
  document.addEventListener('dragstart', e=>{
    const el = e.target && e.target.closest && e.target.closest('#leaderWidget.summonable');
    if(!el) return;
    e.dataTransfer.setData('text/plain', LEADER_DRAG_PAYLOAD);
    el.classList.add('dragging');
  });
  document.addEventListener('dragend', e=>{
    const el = e.target && e.target.closest && e.target.closest('#leaderWidget');
    if(el) el.classList.remove('dragging');
    setTimeout(()=>{ document.querySelectorAll('.row-dragover, .drag-side-left, .drag-side-right, .drag-center').forEach(r=> r.classList.remove('row-dragover','drag-side-left','drag-side-right','drag-center'));
      try{ if(typeof clearPlacementPreview==='function' && !(matchState && matchState.resolving)) clearPlacementPreview({instant:true}); }catch(err){} }, 0);
  });
}
function trcMenuClose(){ try{ document.querySelectorAll('.trc-pop').forEach(x=> x.remove()); const b = document.getElementById('trcMoreBtn'); if(b) b.setAttribute('aria-expanded', 'false'); }catch(e){} }
function leaderSummonableNow(m, me){
  try{ if(!m || !me || !m.leaderDefId || m.leaderUid!=null || m.caged) return false; if(me.id && me.id !== myPidInMatch(m)) return false;
    return m.engine.canPlay(me, m.leaderDefId, null); }catch(e){ return false; }
}
function ownRowCenterEmpty(m){
  if(!m) return false;
  const pid = viewerHandPid(m);
  return m.players[pid].row.center.length===0;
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
function spawnEntranceSettleMs(count, mult){
  const dur = entranceCardTweenDur(mult);
  const sharp = sharpBoard();
  const perCardTweenSec = sharp ? Math.max(.14, dur*0.85) + Math.max(.08, dur*0.25) - 0.02 : Math.max(.2, dur*0.85) + Math.max(.12, dur*0.4) - 0.02;
  const staggerTailSec = Math.max(0, (count||1)-1) * (sharp ? 0.03 : 0.05);
  return Math.round((staggerTailSec + perCardTweenSec) * 1000);
}
function fitBfDivider(){
  const bf = document.getElementById('battlefieldEl'), inner = document.getElementById('battlefieldInner'); if(!bf || !inner) return;
  const dv = inner.querySelector(':scope > .battlefield-divider'); if(!dv) return;
  const T = battlefieldLeanX + battlefieldPanX, S = Math.max(0.2, battlefieldScale || 1), W = inner.offsetWidth, L0 = inner.offsetLeft, BW = bf.clientWidth, pad = 10 + Math.ceil(Math.abs(battlefieldTilt || 0) * 5);
  const xAt = sx=> W/2 + (sx - L0 - W/2 - T)/S;
  const sxL = Math.max(pad, L0 + 10), sxR = Math.min(BW - pad, L0 + W - 10);
  const ml = Math.ceil(xAt(sxL)), mr = Math.ceil(W - xAt(sxR));
  dv.style.marginLeft = ml + 'px'; dv.style.marginRight = mr + 'px';
}
function mb2OccupiedSlots(m){
  let lo = Infinity, hi = -Infinity;
  const see = s=>{ s = +s; if(Number.isFinite(s)){ if(s < lo) lo = s; if(s > hi) hi = s; } };
  [1, 2].forEach(pid=>{ const pl = m && m.players && m.players[pid]; if(!pl) return;
    ['left', 'center', 'right'].forEach(k=> ((pl.row && pl.row[k]) || []).forEach(c=>{ if(c && Number.isInteger(c.slot)) see(c.slot); }));
    (pl.reserve || []).forEach(row=>{ if(row) Object.keys(row).forEach(sl=>{ if(row[sl]) see(sl); }); }); });
  return lo <= hi ? [lo, hi] : null;
}
function rzToggle(m){
  const g = rzGeom(m), s = m._rz; if(!g || !s) return; s.touched = true; s.max = g.zmax;
  const out = s.z > g.lo + (g.zmax - g.lo) / 2; rzTo(m, out ? rzOutView(g) : rzFocus(g, g.zmax), RZ_MS);
  rzRemember({z: out ? g.lo : g.zmax, lo: g.lo, max: g.zmax});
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
function fogSyncLayer(m){
  const inner = document.getElementById('battlefieldInner'); if(!inner) return;
  let layer = inner.querySelector(':scope > .fog-layer');
  const F = m && m._fog;
  if(!F){ if(layer) layer.remove(); inner.classList.remove('has-fog'); return; }
  const row = document.getElementById('rowEnemy'); if(!row) return;
  const range = m._slotRange || 0, cells = row.children;
  if(cells.length !== range * 2 + 1) return;
  inner.classList.add('has-fog');
  if(!layer){ layer = document.createElement('div'); layer.className = 'fog-layer'; layer.setAttribute('aria-hidden', 'true'); row.insertAdjacentElement('afterend', layer); }
  if(!fogVisHooked){ fogVisHooked = true; document.addEventListener('visibilitychange', ()=>{ const l = document.querySelector('.fog-layer'); if(l) l.classList.toggle('is-paused', document.hidden); }); }
  layer.classList.toggle('is-paused', document.hidden);
  layer.style.left = row.offsetLeft + 'px'; layer.style.top = row.offsetTop + 'px'; layer.style.width = row.offsetWidth + 'px'; layer.style.height = row.offsetHeight + 'px';
  const want = new Map();
  for(let i = 0; i < cells.length; i++){ const slot = i - range; if(F.reach.has(slot)) continue;
    const cell = cells[i], uid = cell.getAttribute && cell.getAttribute('data-uid');
    const seenHere = uid != null && !F.fogged.has(Number(uid));
    want.set(slot, {left: cell.offsetLeft, width: cell.offsetWidth, clear: !!seenHere}); }
  const have = new Map([...layer.children].map(b=> [Number(b.dataset.slot), b]));
  have.forEach((b, slot)=>{ if(!want.has(slot)){ b.classList.add('is-clear'); if(!b._rm) b._rm = setTimeout(()=>{ if(b.classList.contains('is-clear')) b.remove(); }, 950); } });
  want.forEach((w, slot)=>{
    let b = have.get(slot);
    if(!b){ b = document.createElement('i'); b.className = 'fog-bank'; b.dataset.slot = String(slot); layer.appendChild(b); }
    else if(b._rm){ clearTimeout(b._rm); b._rm = 0; }
    const pad = Math.round(w.width * 0.28);
    b.style.left = (w.left - pad) + 'px'; b.style.width = (w.width + pad * 2) + 'px';
    b.classList.toggle('is-clear', w.clear);
  });
  row.querySelectorAll('.fog-veil.is-clearing').forEach(v=>{ if(!v._t){ v._t = setTimeout(()=>{ try{ v.remove(); }catch(e){} }, FOG_CLEAR_MS + 80); } });
}
function ui23Unhealth(d){ return d && (d.subtype === 'undead' || (d.species || []).includes('Undead') || (d.effects || {}).undead  ) ? ' is-unhealth' : ''; }
function ui11ShieldChipGone(chip){ try{ const pg = chip.closest('.bc-item'); if(pg){ pg.innerHTML = ''; pg.classList.add('is-empty'); return; }   const slot = chip.closest('.abadge') || chip, strip = slot.parentElement; slot.remove(); if(strip && strip.classList.contains('badges') && !strip.querySelector('.abadge, .badge-cycle')) strip.remove(); }catch(e){} }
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
function eng15CowerChip(e, on){
  const v = e && e.cower, n = typeof v === 'number' && v > 0 ? Math.round(v) : 0;
  const tip = n ? TX(on ? 'ui.eng15-cower-live' : 'ui.eng15-cower-tip', {n}) : `Cower (${v === 'flee' ? 'Flee' : 'Shell'}): hit last turn, it ${v === 'flee' ? 'backs off' : 'hides'} this turn`;
  const lit = on ? ' style="color:#2a7fc0;background:rgba(90,180,255,.28);border-radius:999px;box-shadow:0 0 0 1.5px rgba(108,200,255,.9),0 0 8px rgba(108,200,255,.6);padding:0 2px"' : '';
  return `<span class="ab-cower${on ? ' cower-live' : ''}" title="${escapeAttr(tip)}"${lit}>${iconHTML('cower', '🫣')}${on && n ? `<small class="cower-n">🛡${n}</small>` : ''}</span>`;
}
function ui30StackTick(uid, kind){ UI30_TICK[uid + ':' + kind] = Date.now(); if(!ui30TickOn() || typeof boardCardEl !== 'function') return false;
  const el = boardCardEl(uid), pip = el && el.querySelector('.abadge.' + kind); if(!pip) return false;
  pip.classList.remove('ui30-tick'); void pip.offsetWidth; pip.classList.add('ui30-tick'); setTimeout(()=> pip.classList.remove('ui30-tick'), 460); return true; }
function syncLeaderAfford(){ try{ const m = matchState, el = document.getElementById('leaderWidget'); if(!m || !el || !el.classList.contains('summonable')) return; el.classList.toggle('is-unaffordable', !m.engine.canPlay(m.players[myPidInMatch(m)], m.leaderDefId, null)); }catch(e){} }
function ui5TideHandFx(m, strip){
  try{
    const seen = m._ui5TideSeen || {}, now = {}, t = Date.now();
    strip.querySelectorAll('[data-handuid]').forEach(el=>{
      const uid = el.getAttribute('data-handuid'), chips = el.querySelectorAll('.tide-hand'); if(!chips.length) return;
      const on = [...chips].some(c=> c.getAttribute('data-tide-on') === '1'), prev = seen[uid];
      let anim = null, at = t;
      if(prev && prev.on === on && prev.anim && t - prev.at < 900){ anim = prev.anim; at = prev.at; }
      else if(!prev && !on) anim = 'tide-fade-out';
      else if(prev && prev.on && !on) anim = 'tide-fade-out';
      else if(prev && !prev.on && on) anim = 'tide-fade-in';
      now[uid] = {on, anim, at};
      if(anim) chips.forEach(c=>{ [c, c.parentElement && c.parentElement.classList.contains('abadge') ? c.parentElement : null, (()=>{ const bd = c.closest('.badges'); return bd && bd.children.length === 1 ? bd : null; })()].forEach(n=>{ if(!n) return; n.classList.add(anim); if(at !== t) n.style.animationDelay = '-' + (t - at) + 'ms'; }); });
    });
    m._ui5TideSeen = now;
  }catch(err){}
}
function fix9ArrivalShown(m, pre, events){
  if(!m || !m.players || !Array.isArray(events)) return;
  const dmg = new Map(), dead = new Set(events.filter(ev=> ev && ev.type==='death' && ev.uid != null).map(ev=> String(ev.uid)));
  events.forEach(ev=>{ if(ev && ev.type==='hit' && ev.targetUid != null && (ev.dmg||0) > 0) dmg.set(String(ev.targetUid), (dmg.get(String(ev.targetUid))||0) + ev.dmg); });
  if(!dmg.size) return;
  m._arrivalShown = m._arrivalShown || new Map();
  [1,2].forEach(pid=>{ const pl = m.players[pid]; if(!pl || !pl.row) return;
    ['left','center','right'].forEach(lane=> (pl.row[lane]||[]).forEach(c=>{ if(!c || c.gap || c.uid == null) return; const u = String(c.uid);
      if(dead.has(u) || !dmg.has(u) || !(c.hp > 0)) return; const was = pre && pre.get(u), had = m._arrivalShown.get(u);
      const hp = had ? had.hp + dmg.get(u) : was && was.hp != null ? Math.max(c.hp, was.hp) : c.hp + dmg.get(u);
      m._arrivalShown.set(u, Object.assign({}, c, {hp: Math.min(Math.max(c.maxHp || hp, c.hp), hp)})); })); });
}
function needsPrayerOffer(m, pl, hc){
  const E = m && m.engine; if(!E || !E.prayerOf || !pl || !hc) return false;
  return !E.canPlay(pl, hc.defId, hc.uid) && E.isEcclesiaDef(hc.defId) && E.prayerOfferReady(pl) && pl.hand.length > 1 && E.canPlay(pl, hc.defId, hc.uid, 0, 1);
}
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
function deckPileStyle(n){
  const k = Math.min(6, Math.ceil((n||0) / 4)); if(!k) return '';
  const edges = Array.from({length:k}, (_, i)=> `${i+1}px ${i+1}px 0 ${i % 2 ? 'rgba(60,40,20,.85)' : 'rgba(236,214,170,.95)'}`);
  return `box-shadow:${edges.join(', ')}, ${k}px ${k+3}px 0 rgba(0,0,0,.22); top:${-k}px; left:${-k}px; margin-top:0;`;
}
function skyClassFor(tone, shade){ return 'sky-fx tone-' + tone + (shade ? ' nstep-' + shade : ''); }
function syncSkyFx(m, phase){
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  const misty = !!(m && !m.over && (matchFieldRules(m) || {}).misty);
  const ph = phase || (m && m.engine && m.engine.getPhase && m.engine.getPhase());
  const tone = misty ? 'misty' : (m && !m.over && ph && dayNightOn(m) && matchPhaseMatters(m)) ? skyToneOf(m, ph) : null;
  let sky = bf.querySelector(':scope > .sky-fx:not(.sky-out):not(.sky-creep)');
  if(!tone){ bf.querySelectorAll(':scope > .sky-fx').forEach(x=> x.remove()); skyToneLast = null; skyShadeLast = null; skyStepEase = null; skyPhaseEase = null; return; }
  const shade = skyShadeOf(m, ph, tone);
  if(!sky){ sky = document.createElement('div'); sky.setAttribute('aria-hidden', 'true'); bf.insertBefore(sky, bf.firstChild);
    { const pe = skyPhaseEase, gone = pe ? performance.now() - pe.t0 : 1e9;
      if(pe && gone < SKY_PHASE_MS && pe.to === skyClassFor(tone, shade) && !reducedMotion()){ skyPhaseLayers(bf, sky, pe, gone); skyToneLast = tone; skyShadeLast = shade; return; } }
    const se = skyStepEase, left = se ? SKY_STEP_MS - (performance.now() - se.t0) : 0;
    if(se && left > 0 && se.to === skyClassFor(tone, shade)){ sky.className = se.from; void sky.offsetWidth; skyStepApply(sky, se.to, SKY_STEP_MS - left); skyToneLast = tone; skyShadeLast = shade; return; }
    if(skyToneLast && (skyToneLast !== tone || skyShadeLast !== shade)){ sky.className = skyClassFor(skyToneLast, skyShadeLast); void sky.offsetWidth; } }
  { const cur = (sky.className.match(/tone-(\w+)/) || [])[1], curShade = (sky.className.match(/nstep-(\d)/) || [])[1] || '';
    if(skyPhaseEase && performance.now() - skyPhaseEase.t0 < SKY_PHASE_MS && skyPhaseEase.to === skyClassFor(tone, shade) && sky.className.indexOf(skyPhaseEase.to) === 0){ skyToneLast = tone; skyShadeLast = shade; return; }
    if(cur && !sky.classList.contains('sky-sweep') && skyStepFamily(cur) && skyStepFamily(cur) === skyStepFamily(tone) && (cur !== tone || curShade !== shade) && !reducedMotion()){
      const from = skyClassFor(cur, curShade), to = skyClassFor(tone, shade);
      skyStepEase = {from, to, t0: performance.now()}; skyStepApply(sky, to, 0); skyToneLast = tone; skyShadeLast = shade; return; }
    if(cur === tone && curShade === shade && !sky.classList.contains('sky-sweep')){ skyToneLast = tone; skyShadeLast = shade; return; } }
  const curTone = (sky.className.match(/tone-(\w+)/) || [])[1], curShade = (sky.className.match(/nstep-(\d)/) || [])[1] || '';
  if(curTone && curTone !== tone && tone !== 'misty' && curTone !== 'misty' && !reducedMotion() && sky.isConnected){
    skyStepEase = null; skyPhaseEase = {from: skyClassFor(curTone, curShade), to: skyClassFor(tone, shade), t0: performance.now()};
    skyPhaseLayers(bf, sky, skyPhaseEase, 0); skyToneLast = tone; skyShadeLast = shade; return;
  }
  sky.className = skyClassFor(tone, shade); skyToneLast = tone; skyShadeLast = shade;
  if(tone === 'misty') sky.style.animationDelay = (-((performance.now() / 1000) % 90)).toFixed(2) + 's';
}
function tideTipLines(k){ return (skillHiddenNow('tide') ? TIDE_TIPS_HIDDEN : TIDE_TIPS)[k] || []; }
function flyerWindPips(e, lw){
  const out = [];
  if(e.flying){
    if(lw && lw.k === 'cross') out.push(`<span class="ab-windpair wind-live wind-cross${lw.heavy ? ' is-heavy' : ''}" title="${escapeAttr(TX(lw.heavy ? 'ui.eng20-wind-heavy-cross' : 'ui.eng20-wind-cross'))}"><span class="ab-wing">${iconHTML('flying', '🪽')}</span><b class="wind-x2 wind-cross-hp">+0/${lw.hp}</b></span>`);
    else if(lw && lw.k === 'tail') out.push(`<span class="ab-windpair wind-live wind-tail${lw.heavy ? ' is-heavy' : ''}" title="${escapeAttr(TX('ui.wind-tail-wing') + ' ' + TX('ui.wind-tail-quick') + (lw.heavy ? ' ' + TX('ui.eng20-float-heavy-tail') : ''))}"><span class="ab-wing">${iconHTML('flying', '🪽')}</span><span class="ab-quick ab-wind-quick">${iconHTML('quick', '👢')}</span>${lw.heavy ? '<b class="wind-x2 wind-ff">+⏩</b>' : ''}</span>`);
    else out.push(`<span class="ab-wing">${iconHTML('flying', '🪽')}</span>`);
  }
  if(e.quick && !(e.flying && lw && lw.k === 'tail')) out.push(`<span class="ab-quick">${iconHTML('quick', '👢')}</span>`);
  return out;
}
function fieldArtOf(key){ const a = key && FIELD_ART[key]; return a && a.art && !/^art\//.test(a.art) ? a.art : ''; }
function fieldPipOf(row){ if(!row) return ''; if(FIELD_PIP[row.key]) return FIELD_PIP[row.key]; if(row.fkOn) return row.fkOn === 'round' ? '⏱' : row.fkOn === 'spawn' ? '⬆️' : '';   const g = row.bossGimmick && bossGimmickDefOf(row.bossGimmick); return g && g.every ? '⏱' : ''; }
function fieldEffectCardHTML(m){
  const id = fieldEffectOf(m), f = id && m.engine.getField(); if(!f) return '';
  const left = f.rounds != null ? ` · ${f.rounds} ${f.rounds===1 ? 'round' : 'rounds'} left` : '';
  const fr0 = matchFieldRules(m) || {}; if(id === 'fog' && Number(fr0.fogOdds) > 0) f.text = TX('ui.f3-fog-odds', {n: Number(fr0.fogOdds)});
  f.name = fieldGradeName(f.name, weatherGradeOf(id, fr0));
  const def = {id:'__field', name: f.name, icon: f.icon, art: fieldArtOf(FIELD_EFFECT_ART_KEY[id]), rarity:'common', field:{label: f.rounds != null ? `🌐 ${f.rounds} left` : '🌐 Field', title: f.text}};
  return matchFieldTileHTML(def, `field-weather env-card field-${id}`, `tabindex="0" data-fieldhover="1" aria-label="${escapeAttr('Field effect, ' + f.name + ': ' + f.text + left)}"`,
    `<div class="env-ribbon" aria-hidden="true">Environment</div>` + (FIELD_EVERY_ROUND.has(id) ? `<span class="env-pip" aria-label="Acts every round">⏱</span>` : ''));
}
function maybeShowCoachTip(){
  const m = matchState;
  if(m && m.fxLib) return;
  if(m && (m.mode === 'liveRanked' || m.liveReplaying)) return;
  try{ tutorialAllyRemarks(m); }catch(e){}
  try{ if(m && !m.resolving && m.mode !== 'tutorial') lumberDrawNudges(m); }catch(e){}
  try{ if(m && !m.over && !m.resolving && !coachOpen && !coachSeen.has('castle-shield') && COACH_MODES.has(m.mode) && m.mode !== 'tutorial' && (m.players[2].hq.shield||0) > 0 && !(m.conquestNode && m.conquestNode.mapId === 'm1' && (()=>{ const f = CONQUEST_MAPS.find(x=> x.id==='m1').nodes.filter(n=> n.kind !== 'tutorial'); return m.conquestNode.nodeId !== (f[f.length-1]||{}).key; })())){ const el = hqTileEl('B');
    if(el){ showCoachTip({id:'castle-shield', html:'🔷 This bramble has a <b class="kw-jargon">Shield</b>: the blue number. Hits break the Shield first, then its Health.', text:TX('coach.this-castle-has-a-shield-hits'), anchor:()=> hqTileEl('B')}, el); return; } } }catch(e){}
  try{ if(m && !m.over && !m.resolving && !coachOpen && m.conquestNode){ const fn = findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId), nd = fn && fn.node;
    if(nd && nd.lesson === 'rank'){
      if(!coachSeen.has('rank-pay')){ const el = hqTileEl('B'); if(el){ showCoachTip({id:'rank-pay', text:TX('coach.tougher-fights-pay-more-elites-and'), anchor:()=> hqTileEl('B')}, el); return; } }
      const me = m.players[1].hq; if(!coachSeen.has('rank-hp') && me.hp < me.maxHp){ const el = hqTileEl('A'); if(el){ showCoachTip({id:'rank-hp', text:TX('coach.the-less-health-your-castle-loses'), anchor:()=> hqTileEl('A')}, el); return; } }
    } } }catch(e){}
  if(!m || m.over || !COACH_MODES.has(m.mode) || m.resolving || coachOpen) return;
  const g = guidedStepActive(m);
  if(g){ const el = g.anchor(); if(el){ showCoachTip(g, el); return; } if(g.action) return; }
  matchNumberOf(m);
  const pl = pitchLessonTip(m);
  if(pl){ const el = pl.anchor(); if(el){ showCoachTip(pl, el); return; } }
  const tl = triggerLessonTip(m);
  if(tl){ const el = tl.anchor(); if(el){ showCoachTip(tl, el); return; } }
  const pg = peekGateTip(m);
  if(pg){ lastPeekUid = null; const el = pg.anchor(); if(el){ showCoachTip(pg, el); return; } }
  if(m.mode==='tutorial' && guidedStepsFor(m).some(st=> !coachSeen.has(st.id) && !st.optional)) return;
  if(m.mode==='tutorial' && m._tipRound === m.round) return;
  const cands = passiveTipCandidates(); if(coachPendingId){ const i = cands.findIndex(t=> t.id === coachPendingId); if(i > 0) cands.unshift(cands.splice(i, 1)[0]); }
  for(const tip of cands){
    if(coachSeen.has(tip.id)) continue;
    const el = tip.anchor(); if(!el) continue;
    m._tipRound = m.round; showCoachTip(tip, el); return;
  }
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
function cos2GradPickerHTML(c){
  const it = COS.item(COS.worn('nameEffect', c)); if(!it || !it.fx || it.fx.kind !== 'gradient') return '';
  const cur = COS.profile().nameGrad, stops = cur || (it.fx.colors || []).filter(x=> /^#[0-9a-f]{6}$/i.test(x)).slice(0, 3), three = stops.length > 2, v = i=> stops[i] || stops[0] || '#ffd56e';
  const inp = i=> `<input type="color" data-cos2-gstop="${i}" value="${escapeAttr(v(i))}" aria-label="${escapeAttr(TX('ui.uq3-grad-stop', {n: i + 1}))}"${i === 2 && !three ? ' hidden' : ''}>`;
  return `<h4 class="cos2-sub">${escapeHtml(TX('ui.uq3-grad'))}</h4><div class="cos2-picks cos2-grad">${COS2_GRAD_PRESETS.map((g, i)=> `<button type="button" class="cos2-pick cos2-gpre" data-cos2-gpre="${i}" aria-label="${escapeAttr(TX('ui.uq3-grad-preset', {n: i + 1}))}" style="background:linear-gradient(90deg, ${g.join(', ')})"></button>`).join('')}
    ${inp(0)}${inp(1)}${inp(2)}<label class="cos2-check"><input type="checkbox" data-cos2-gthree ${three ? 'checked' : ''}> ${escapeHtml(TX('ui.uq3-grad-third'))}</label>
    <button type="button" class="btn small" data-cos2-greset ${cur ? '' : 'disabled'}>${escapeHtml(TX('ui.uq3-grad-reset'))}</button></div>`;
}
function visibleFightKeys(){
  const p = loadConquestProgress(); const out = [];
  CONQUEST_MAPS.forEach(map=>{ if(!isMapUnlocked(map, p)) return; map.nodes.forEach((n,i)=>{ if(n.kind!=='tutorial' && isNodeVisible(map, n, i, p)) out.push(map.id+'|'+n.key); }); });
  return out;
}
function uxgBump(k){ try{ const o = JSON.parse(localStorage.getItem(UXG_KEY) || '{}'); o[k] = (o[k] || 0) + 1; localStorage.setItem(UXG_KEY, JSON.stringify(o)); }catch(e){} }
function loot1Roll(m, events, rnd){
  if(!loot1Eligible(m) || !Array.isArray(events)) return; rnd = rnd || Math.random; const L = m.loot1 || (m.loot1 = {drops: [], gold: 0, shards: 0, paid: false});
  events.forEach(ev=>{ if(L.paid || L.drops.length >= LOOT1.max || !ev || ev.type !== 'death' || ev.side !== 'B' || ev.revives || ev.uid == null || rnd() >= LOOT1.chance) return;
    const d = {uid: String(ev.uid), gold: rnd() < .5 ? 1 : 2, shard: rnd() < LOOT1.shard}; L.drops.push(d); L.gold += d.gold; if(d.shard) L.shards++; });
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
function fix3PinLogSoon(log){
  fix3LogPinEl = log; if(fix3LogPinRaf) return;
  const run = ()=>{ fix3LogPinRaf = 0; const lg = fix3LogPinEl; fix3LogPinEl = null; if(!lg || !lg.isConnected) return; battleLogSync(lg); pinBattleLog(lg); };
  fix3LogPinRaf = (typeof requestAnimationFrame === 'function' && !(typeof document !== 'undefined' && document.hidden)) ? requestAnimationFrame(run) : setTimeout(run, 0);
}
function matchPlayRows(m){ if(!m) return 'any'; if(m.raidFull) return 'own'; return PLAY_ROWS.includes(m.playRows) ? m.playRows : 'any'; }
function uip1Riser(defId){ try{ const d = getCardDefs()[defId]; return !!d && (uip1Bones(d) || /worm|grub|maggot|mole|larva|burrow|meerkat|skeleton|revenant|ghoul|lich\b/i.test(String(d.animal || '') + ' ' + defId)); }catch(e){ return false; } }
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
function tintPulse(el, cls){
  if(!el) return;
  el.classList.remove(cls); void el.offsetWidth;
  el.classList.add(cls);
  setTimeout(()=> el.classList.remove(cls), 460);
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
function dnCritShift(c, cls){ const x = dnHsl(c); if(!x) return c;
  const o = (cls && DMG_CRIT_BY_CLASS[cls]) || {}, dh = o.hue != null ? o.hue : DMG_CRIT_HUE, dl = o.lighten != null ? o.lighten : DMG_CRIT_LIGHTEN;
  const h = ((x.h + dh) % 360 + 360) % 360, l = Math.min(1, x.l + dl);
  return `hsl(${h.toFixed(1)} ${(x.s * 100).toFixed(1)}% ${(l * 100).toFixed(1)}%)`; }
function ui32VenomOnly(ev){
  const m = matchState; if(!m || !ev || ev.sweep || (ev.dmg || 0) > 0 || ev.armorBlocked) return 0;
  const conv = ev.elementalConvert === 'poison' ? (Number(ev.elementalAmount) || 0) : 0;
  const e = (getCardDefs()[ev.attDefId] || {}).effects || {}; const skill = (Number(e.poison) || 0) + (!e.poison && e.venomous ? (e.venomous === true ? 2 : Math.max(0, Number(e.venomous) || 0)) : 0) + (e.rabid ? (e.rabid === true ? 2 : Math.max(0, Number(e.rabid) || 0)) : 0);
  const through = (Number(ev.elementalAmount) || 0) > 0;
  const rc = m.replayCards && m.replayCards[ev.targetUid]; if(!rc || !(rc.hp > 0)) return 0;
  const tdf = getCardDefs()[rc.defId || ev.targetDefId] || {}; if((tdf.archetypes || []).includes('Structure')) return 0;
  return conv + (through ? skill : 0);
}
function statPillPulse(uid, dir, which){
  const el = boardCardEl(uid); if(!el) return;
  const pill = el.querySelector(which === 'hp' ? '.stats .hp' : '.stats .atk'); if(!pill) return;
  const cls = dir === 'up' ? 'stat-pump' : 'stat-drain';
  pill.classList.remove('stat-pump', 'stat-drain'); void pill.offsetWidth; pill.classList.add(cls);
  setTimeout(()=> pill.classList.remove(cls), 900);
}
function castleShotMs(ev){
  if(!ev || ev.type !== 'hit' || ev.attDefId !== 'castle' || !ev.ranged) return null;
  return Math.max(60, Math.round(440 / ((matchState && matchState.speedMult) || 1)));
}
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
function eq2PlayParasiteOn(uid, cell, dropPoint){
  const m = matchState; if(!m || uid == null || !cell) return false; const host = Number(cell.getAttribute('data-parauid'));
  const tgt = (m.engine.parasiteTargets(m.players, viewerHandPid(m)) || []).find(c=> c.uid === host);
  if(!tgt){ battleToast(TX('toast.eq2-para-no'), 'warn'); return true; }
  playCardByUid(uid, tgt.slot, dropPoint, {parasiteOn: host}); return true;
}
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
function en2Layer(html, cls){ const e = document.createElement('div'); e.className = 'sfx ' + (cls || 'sfx-boomerang'); e.setAttribute('aria-hidden', 'true'); e.innerHTML = html; document.body.appendChild(e);
  try{ Object.defineProperty(e, 'offsetParent', {value: document.body, configurable: true}); }catch(err){}
  return e; }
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
function en5StateName(k){ const s = EN5_STATE_KEYS[k]; return s ? TX('ui.skn-' + s.tx) : k; }
function fx1206Install(S){ if(S && S.prim && !S.__fx1206){ S.__fx1206 = true; Object.keys(FX1206_CUES).forEach(k=>{ if(typeof S[k] !== 'function') S[k] = (...a)=>{ try{ FX1206_CUES[k](S.prim, ...a); }catch(e){} }; }); } return S; }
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
function vfx7End(kind, battlefield, tiles){
  if(!vfx7Draws()) return 0; const sp = vfx7Speed(); let n = 0;
  const r = battlefield && battlefield.getBoundingClientRect(); if(r && r.width && (kind === 'victory' || kind === 'defeat')) n += vfx7Burst(kind === 'victory' ? 'win' : 'lose', r, {level:fxLevel(), speed:sp, salt:7});
  (tiles || []).forEach(t=>{ const b = t && t.getBoundingClientRect(); if(b && b.width) n += vfx7Burst('castleDust', b, {level:fxLevel(), speed:sp, salt:9}); });
  return n;
}
function cd1Kill(ev){ const rc = ev && ev.type === 'hit' && matchState && matchState.replayCards && matchState.replayCards[ev.targetUid]; return !!(rc && rc.hp > 0 && (ev.dmg || 0) > 0 && rc.hp - ev.dmg <= 0); }
function cd1StopMs(dmg, kill){ return Math.min(90, 60 + Math.max(0, (dmg || 0) - CD1_SLAM_DMG)*4 + (kill ? 15 : 0)); }
function vfxcChain(ev){
  if(!ev || ev.type !== 'chainLightning' || !Array.isArray(ev.uids) || !ev.uids.length) return 0;
  return vfxcTag(boardCardEl(ev.targetUid), 'Chain ×' + (ev.uids.length + 1), '#d9a400', 1100) ? 1 : 0;
}
function vfxdStill(m){ return !!(m && !m.over && !m.resolving && !m.ending && !m.testKit) && vfx7Draws(); }
function vfxfSwarm(ev, a, t){ const f = ev && vfxfFamily(ev.attDefId); return f ? vfxfLook(f, a, t, liveSwarmBonus({uid: ev.attUid}), eighthHitAtMs(ev)) : 0; }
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
function forgeDeckIds(scope){
  const set = new Set(), add = d=>{ if(!d) return; Object.entries(d.counts||{}).forEach(([id, n])=>{ if(n > 0) set.add(id); }); if(d.leaderId) set.add(d.leaderId); };
  if(scope === 'main') add(myDecks.find(d=> d.id === mainDeckId) || getActiveDeck()); else (myDecks||[]).forEach(add);
  return set;
}
function forgeOnScreen(){ const v = document.getElementById('view-forge') || document.querySelector('.forge-scene'); return !!(v && v.offsetParent && !document.hidden); }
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
function ownedCount(id){ return (myCardCopies[id]||[]).length; }
function craftNeedsHeld(id){
  if(adminModeEnabled || !id) return false;
  const d = getCardDefs()[id]; if(!d || d.cardType === 'materia') return false;
  if(cardSourceOf(d).kind === 'smith' || (d.source && d.source.kind === 'smith')) return false;
  return !myUnlockedCardIds.has(id);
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
function expMenuLine(){ try{ const R = BramblewoodRogue, run = expeditionLoad().run;
  if(run && !run.over && expIsV4(run)) return TX('ui.ex4-note', {r: run.round, w: run.wins, max: R.EX.WIN});
  const tw = expTwistInfo(R.dayOf(dungeonDayIndex()).twist); return tw.icon + ' ' + tw.name + ' · ' + expChangesIn(); }catch(e){ return ''; } }
function wireHomeScene(root){
  if(homeSceneBound) return; homeSceneBound = true;
  if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let raf = null, tx = 0, ty = 0;
  const apply = ()=>{ raf = null; document.querySelectorAll('#view-home .hs-layer').forEach(el=>{ const d = +el.dataset.depth || 0; el.style.setProperty('--px', (tx*d*100).toFixed(2)+'px'); el.style.setProperty('--py', (ty*d*60).toFixed(2)+'px'); }); };
  const queue = ()=>{ if(!raf) raf = requestAnimationFrame(apply); };
  window.addEventListener('pointermove', e=>{ if(currentTab!=='home') return; tx = (e.clientX/innerWidth - 0.5) * 2; ty = (e.clientY/innerHeight - 0.5) * 2; queue(); }, {passive:true});
  window.addEventListener('deviceorientation', e=>{ if(currentTab!=='home' || e.gamma==null) return; tx = Math.max(-1, Math.min(1, e.gamma/30)); ty = Math.max(-1, Math.min(1, (e.beta-40)/30)); queue(); }, {passive:true});
}
function raidTicketsHeld(){ return raidTicketItems() + raidBonusTickets(); }
function raidTicketUseBtnHTML(cls){
  const n = raidTicketsHeld(); if(!n) return '';
  return `<button type="button" class="btn small ${cls || ''}" data-raid-use-ticket>${raidBonusTickets() ? raidBonusTicketIcon() : raidTicketItemIcon()} ${escapeHtml(TX('ui.raid-ticket-use', {n}))}</button>`;
}
function shopRaidTicketStock(){ const day = itemDay(); if(!shopRaidTicketInStockDay(day)) return 0; return shopRaidTicketSoldDay() === day ? 0 : 1; }
function c18SpCardName(n){ try{ const d = getCardDefs()[n.card]; return d ? d.name : n.card; }catch(e){ return n.card; } }
function applyWildpathPerks(engine, pl, stats){ applyPerkRanks(wildpathRanks(), engine, pl, stats); }
function wildpathAvailable(){ return Math.max(0, wildpathPoints().total - wildpathSpent()); }
function tavernRecruitPool(){
  const defs = getCardDefs(), seen = seenCardIds();
  return Object.keys(defs).filter(id=>{ const d = defs[id]; const have = (myCardCopies[id]||[]).length; if(!d || !(seen.has(id) || have)) return false;
    if(have && have >= maxCopiesForRarity(d.rarity)) return false;
    if(d.token || d.hero || d.test || d.basic || d.cardType === 'materia' || d.cardType === 'item' || isHofVariant(d) || d.derivedFrom) return false;
    try{ if(isUnattainable(d)) return false; }catch(e){}
    return TAVERN_RECRUIT_RARITIES.includes(d.rarity || 'common'); });
}
function normalizePack(p){
  const o = Object.assign({pool:1, foilChance:0.01, foilGuaranteed:false}, p);
  if(PACK_TIER_POOL[o.id] && (+o.pool || 1) === 1) o.pool = PACK_TIER_POOL[o.id];
  o.cost = Object.assign({gold:0, gems:0}, p.cost||{});
  o.foilFinishes = Object.assign({}, p.foilFinishes && Object.keys(p.foilFinishes).length ? p.foilFinishes : PACK_FOIL_FINISHES_DEFAULT);
  o.rarityWeights = Object.assign({}, PACK_RARITY_WEIGHT, p.rarityWeights||{});
  if(o.comingSoon === undefined) o.comingSoon = SHOP_PACKS_COMING_SOON.has(o.id);
  return o;
}
function noteMysteryBought(n){ const ws = wandererState(); ws.mystery = (ws.mystery||0) + n; saveWandererState(ws); }
function shopKitSold(day){ try{ return localStorage.getItem(SHOP_KIT_KEY) === String(day); }catch(e){ return false; } }
function uxbPageEnter(el){ if(!el || !el.animate || reducedMotion() || !fxAtLeast('low') || document.hidden) return; try{ const full = document.body.classList.contains('conquest-full');   el.animate(full ? [{opacity: 0}, {opacity: 1}] : [{opacity: 0, transform: 'translateY(8px)'}, {opacity: 1, transform: 'none'}], {duration: 180, easing: 'ease-out'}); }catch(e){} }
function handPose(v){ const d = document.documentElement.dataset; if((d.hand || '') !== v){ if(v) d.hand = v; else delete d.hand; } }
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
function packPoolReady(pack){ return adminModeEnabled || packCardPool(null, pack.pool||1).length >= Math.min(pack.cards||PACK_DEFAULT_CARDS, 5); }
function packRarityClass(r){ r = r || 'common'; return r === 'starter' ? 'common' : (ROAD_RARITY_ALIAS[r] || r); }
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
function packLevelUpsHTML(){ return ensureGroup("pack").then(()=> packLevelUpsHTML.apply(this, arguments)); }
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
function myFactionPackId(){ const f = (typeof loadFactionChoice === 'function') ? loadFactionChoice() : 'otters'; if(f === 'hummingbirds') return 'hummingbird'; if(f === 'both') return (Math.random() < 0.5 ? 'otter' : 'hummingbird'); return 'otter'; }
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
function isBaseCardDef(d){ return !!(d && !d.token && !d.hero && cardBaseLevel(d) === 0); }
function packPressClose(){ const ov = document.getElementById('packOpenOverlay'); if(ov && !ov.querySelector('#poStrip')){ ov.hidden = true; ov.innerHTML = ''; document.documentElement.classList.remove('po2-open'); } }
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
function res4TrailDrawChallenges(week){
  const pool = TRAIL_CHALLENGES.filter(c=> !c.needs || featureUnlockedSafe(c.needs)), r = seededRng(hashStr('trail:' + week)), out = [];
  const left = pool.slice(); while(out.length < TRAIL_CH_PER_WEEK && left.length) out.push(left.splice(Math.floor(r() * left.length), 1)[0].id);
  return out;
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
function wireTutorialReset(root){
  root.querySelectorAll('[data-tutreset]').forEach(btn=>{ const label = btn.textContent; btn.addEventListener('click', ()=>{
    if(!btn.dataset.armed){ btn.dataset.armed = '1'; btn.textContent = TX('ui.mp-reset-confirm'); setTimeout(()=>{ if(btn.isConnected){ delete btn.dataset.armed; btn.textContent = label; } }, 4000); return; }
    delete btn.dataset.armed; btn.textContent = label; resetTutorials(btn.dataset.tutreset === 'all'); showToast(TX('ui.ui52-reset-done'), 'ok'); }); });
}
function loadNpcFriends(){ try{ const a = JSON.parse(localStorage.getItem(NPC_FRIENDS_KEY) || '[]'); return Array.isArray(a) ? a.filter(k=> DIALOGUE_SPEAKERS[k]) : []; }catch(e){ return []; } }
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
function a11yPageH1(tab){
  const wrap = document.getElementById('mainContent'); if(!wrap) return;
  let h = document.getElementById('pageH1');
  if(!h){ h = document.createElement('h1'); h.id = 'pageH1'; h.className = 'sr-only'; wrap.insertBefore(h, wrap.firstChild);
    const sk = document.getElementById('skipLink'); if(sk) sk.addEventListener('click', e=>{ e.preventDefault(); wrap.focus({preventScroll: true}); }); }
  h.textContent = _t(A11Y_TAB_H1[tab] || (String(tab).charAt(0).toUpperCase() + String(tab).slice(1)));
}
function timeOfDay(d){ const h = (d || new Date()).getHours(); return h>=5 && h<8 ? 'dawn' : h>=8 && h<17 ? 'day' : h>=17 && h<20 ? 'dusk' : 'night'; }
function mapHeadFolded(map){
  if(!map || !map.id) return false;
  if(mapHeadLastMap !== map.id){ mapHeadLastMap = map.id; mapHeadOpen = false; if(mapHeadFirstLook !== map.id) mapHeadFirstLook = null; }
  const phone = window.matchMedia && matchMedia('(max-width:560px)').matches;
  if(mapHeadFirstLook === map.id) return phone;
  const seen = mapHeadSeenList(); if(seen.includes(map.id)) return true;
  seen.push(map.id); try{ localStorage.setItem(MAP_HEAD_SEEN_KEY, JSON.stringify(seen)); }catch(e){}
  mapHeadFirstLook = map.id; return phone;
}
function caveMaskImage(lamp, pools, pos){
  const L = pos(lamp.x*100, lamp.y*100), r = lamp.r;
  const parts = [`radial-gradient(circle at ${L}, transparent 0, transparent ${(r*.45).toFixed(1)}px, rgba(0,0,0,.58) ${(r*.9).toFixed(1)}px, rgba(0,0,0,.96) ${(r*1.6).toFixed(1)}px, #000 ${(r*2.6).toFixed(1)}px)`];
  pools.forEach(q=> parts.push(`radial-gradient(circle at ${pos(q.x, q.y)}, transparent 0, transparent ${(q.r*.38).toFixed(1)}px, rgba(0,0,0,.62) ${(q.r*.85).toFixed(1)}px, #000 ${(q.r*1.35).toFixed(1)}px)`));
  return parts.join(', ');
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
function rankMerge(a, b){
  const A = rankParse(a), B = rankParse(b), n = st=> !st ? -1 : (st.games | 0) + (st.pts != null ? 9 : st.placement.games.length);
  if(A.srv !== B.srv) return JSON.stringify(A.srv ? A : B);
  RANK_KINDS.forEach(k=>{ const x = A[k], y = B[k]; if(y && (!x || y.season > x.season || y.season === x.season && n(y) > n(x))){ A[k] = y; if(B.last[k]) A.last[k] = B.last[k]; } });
  return JSON.stringify(A);
}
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