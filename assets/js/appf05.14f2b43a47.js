
function emojiNudgeStyle(fb){
  try{ const n = EMOJI_NUDGE[String(fb).replace(/️/g, '')]; if(!n || typeof EmojiStyle === 'undefined' || !EmojiStyle || EmojiStyle.active() !== 'fluent') return ''; return ` style="--enx:${n[0]}em;--eny:${n[1]}em"`; }catch(e){ return ''; }
}
function iconHTML(key, fallbackEmoji, opts){
  opts = opts || {};
  const k = String(key == null ? '' : key).toLowerCase().replace(/[^a-z0-9_-]/g, '');
  const art = ICON_ART[k], fb = fallbackEmoji == null ? '' : String(fallbackEmoji);
  const cls = 'ico ico-' + k + (opts.cls ? ' ' + opts.cls : ''), tip = opts.title ? ` title="${escapeAttr(opts.title)}"` : '';
  if(art && !opts.emojiOnly){
    if(typeof art === 'string') return `<img class="${cls} ico-art" data-ik="${k}" src="${escapeAttr(art)}" alt="${escapeAttr(opts.alt != null ? opts.alt : fb)}" draggable="false"${tip}>`;
    if(art.html) return art.html;
  }
  const nz = emojiNudgeStyle(fb);
  const em = g=> typeof EmojiStyle !== 'undefined' && EmojiStyle ? EmojiStyle.html(g) : g;
  const parts = icoParts(fb);
  if(parts.length > 1) return `<span class="${cls} ico-stack${nz ? ' ico-nudge' : ''}" data-ik="${k}"${tip}${nz}>${parts.map(g=> `<span class="ico-part">${em(g)}</span>`).join('')}</span>`;
  return `<span class="${cls}${nz ? ' ico-nudge' : ''}" data-ik="${k}"${tip}${nz}>${em(fb)}</span>`;
}
function parseBloomCopyText(v){ if(v && typeof v === 'object' && !Array.isArray(v)) return v.when ? v : null;
  let t = String(v||'').toLowerCase().replace(/full moon/g, 'fullmoon').replace(/poison\s*kill\w*/g, ' poisonkill ').replace(/\b(another dies|a unit dies|dies)\b/g, ' death ').replace(/\b(killed an enemy|killed|kills?)\b/g, ' kill ');
  const lm = t.match(/(\d+)\s*lumber/); t = t.replace(lm ? lm[0] : '', ' ');
  const when = Object.keys(BLOOM_COPY_COND_NAMES).filter(k=> new RegExp('\\b' + k + '\\b').test(t)); if(!when.length) return null;
  const out = {when, mode: /\bor\b/.test(t) ? 'or' : 'and'}; if(lm && Number(lm[1]) > 0) out.lumber = Number(lm[1]); return out; }
function transformCondsOf(tf){ const w = tf && (tf.when != null ? tf.when : TRANSFORM_PRESETS_APP[tf.name]); return (Array.isArray(w) ? w : [w]).filter(Boolean).map(x=> String(x).toLowerCase().replace(/\s+/g, '')); }
function valSuffix(v){ return (v === true || v === 1 || v === '1' || v == null) ? '' : ' ' + v; }
function e22FortifyParts(v){ const out = {}; if(!v) return out;
  if(typeof v === 'object'){ E22_FP.forEach(k=>{ const n = Math.round(Number(v[k])||0); if(n > 0) out[k] = n; }); return out; }
  String(v).split(/[,;&]/).forEach(x=>{ const t = x.trim().toLowerCase(); if(!t) return; const m = /([+-]?\d+)/.exec(t), n = m ? Math.abs(Number(m[1])) : 1;
    const k = /health|hp/.test(t) ? 'health' : /thorn/.test(t) ? 'thorns' : /regen/.test(t) ? 'regen' : /bolt/.test(t) ? 'bolt' : /shield/.test(t) ? 'shield' : /armou?r/.test(t) ? 'armor' : null;
    if(k && n > 0) out[k] = (out[k]||0) + n; }); return out; }
function zoneLine(k, v, e){ const [kind, where] = ZONE_SK[k], z = zoneParts(k, v, e); return TX('ui.zones2-' + where, {zone: EQ_KIND_NAME[kind](), life: zoneLifeText(z.life), rule: zoneRule(kind, z.n)}); }
function enMigrateCard(c){
  const e = c && c.effects; if(!e || !(e.spellshield != null || (e.transform && typeof e.transform === 'object' && e.transform.name === 'enraged'))) return c;
  const ne = Object.assign({}, e);
  if(ne.spellshield != null){ if(ne.spellshield && ne.spellward == null) ne.spellward = ne.spellshield; delete ne.spellshield; }
  if(ne.transform && ne.transform.name === 'enraged'){ const g = ne.transform.gain; delete ne.transform; ne.rage = true; if(g && typeof g === 'object' && Object.keys(g).length) ne.rageGrant = g; }
  return Object.assign({}, c, {effects: ne});
} function skillDefaultGet(k){ return skillDefaultGets[k] || (skillDefaultGets[k] = e=> e[k]); }
function deckLeaderIds(){ try{ const l = matchLeaderId(); return l ? [l] : []; }catch(e){ return []; } }
function skillText(p, v, e){ const f = SKILL_TEXT[p.key], n = p.numberKey ? (e||{})[p.numberKey] : undefined; try{ return f ? f(v, n, e) : p.desc(v, n, e); }catch(_){ return p.desc(v, n, e); } }
function skillOrderSortChips(out, kOf){ let prev = ''; const ks = new Map(); out.forEach(h=>{ const k = kOf.get(h) || (/data-sk="(\w+)"/.exec(h) || [])[1] || prev; ks.set(h, k); prev = k; });
  const sorted = skillOrderSort(out, h=> ks.get(h)); out.length = 0; sorted.forEach(h=> out.push(h)); }
function loadStandardDeck(){
  try{ const raw = localStorage.getItem(STANDARD_DECK_KEY); if(raw) return JSON.parse(raw)||{}; }catch(e){}
  const out = {}; Object.keys(myDeckCounts||{}).forEach(id=>{ if(id!==HERO_ID) out[id] = myDeckCounts[id]; }); return out;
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
  return out;
}
function isBasicPackSource(s){ if(!s || s.kind !== 'pack') return false; const t = parseInt(s.tier, 10) || 1; return (t >= 1 && t <= 10) || (t > 100 && t < 200); }
function packsetTierOf(d){ const st = packsetState; return packsetOff || !st || !st.tiers ? 0 : st.tiers[d.derivedFrom || d.id] || 0; }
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
async function initDb(){
  try{
    if(!window.claude || !window.claude.use){ setDbPill(false, 'no live database in this view'); return; }
    dbHandle = await window.claude.use('db');
    if(!dbHandle){ setDbPill(false, 'live database unavailable here'); return; }
    setDbPill(true, '');
    dbUnsub = dbHandle.collection('cards').onSnapshot(snap=>{
      snap.docs.forEach(doc=>{
        const data = migrateWorthyToBounty(doc.data());
        if(!data) return;
        if(data.__deleted){ liveDeletes[doc.id] = true; liveTombstones[doc.id] = data; delete liveCards[doc.id]; }
        else { liveCards[doc.id] = data; delete liveDeletes[doc.id]; delete liveTombstones[doc.id]; }
      });
      onCardsChanged();
    }, err=>{ setDbPill(false, 'live database disconnected'); });
  } catch(e){ setDbPill(false, 'live database unavailable here'); }
}
function onCardsChanged(){
  invalidateCardDefs();
  if(currentTab==='codex') renderCodex();
  if(currentTab==='deck' && deckSubTab==='sim') { renderSimPools(); }
  if(currentTab==='play') { renderHand(); renderBoard(); }
}
function dropStaleArtPath(id, d){
  if(!d || typeof d.art !== 'string') return d;
  const m = /^assets\/cards\/([^/?.]+)\.(png|webp|jpe?g)(\?|$)/.exec(d.art);
  if(!m || m[1] !== id) return d;
  const base = CARD_DEFS_BASELINE[id]; if(!base || !base.art) return d;
  return Object.assign({}, d, {art: base.art});
}
async function net1OvrLoadRows(){
  const cols = NET1_OVR_COLS;
  let cache = null; try{ cache = JSON.parse(localStorage.getItem(NET1_OVR_CACHE_KEY) || 'null'); }catch(e){}
  if(cache && cache.build === NET1_OVR_FMT){
    try{
      const { data: list, error } = await sbClient.from('card_overrides').select('id, updated_at');
      const plan = !error && net1OvrPlan(cache, list, NET1_OVR_FMT);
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
function applyOverridesCopy(){
  try{ const c = JSON.parse(localStorage.getItem(NET1_OVR_CACHE_KEY) || 'null'); if(!c || c.build !== NET1_OVR_FMT || !c.rows) return; const rows = Object.values(c.rows);
    rows.forEach(r=>{ try{ applyOverrideRow(r); }catch(e){} }); ovrSince(rows); }catch(e){}
}
function bwBand(){ return bwSoundFile().then(()=> Sound3.hold()); }
function ambienceFlavorForMatch(m){ const id = m && m.conquestNode && m.conquestNode.mapId; return id && MATCH_AMBIENCE_FLAVOR.has(id) ? id : null; }
function codexViewModeStored(){ const m = uiSticky('codexView').mode; return m === 'full' ? 'full' : m === 'grid' ? 'compressed' : 'album'; }
function mapCovered(){ const n = performance.now(); if(n - mapCoverAt > 250){ mapCoverAt = n; try{ mapCoverV = !!document.querySelector('.modal-overlay:not([hidden]), .ds2-overlay, #packOpenOverlay:not([hidden]), .rr-stage, .way-scene, .pz-screen'); }catch(e){ mapCoverV = false; } } return mapCoverV; }
function applyFxLevel(){ try{ document.documentElement.dataset.fx = fxLevelShown();   }catch(e){} }
function artPosStyle(d){ const n = artPosOf(d); return n === null ? '' : ` data-apy style="--apy:${n}; object-position:50% ${n}%"`; }
function biomeClass(d){
  const tags = archetypesOf(d);
  if(tags.includes('River')) return 'biome-river';
  if(tags.some(t=>FOREST_BIOME_TAGS.includes(t))) return 'biome-forest';
  if(tags.some(t=>STEEL_BIOME_TAGS.includes(t))) return 'biome-steel';
  if(tags.some(t=>FROST_BIOME_TAGS.includes(t))) return 'biome-frost';
  if(tags.includes('Volcanic')) return 'biome-volcanic';
  if(tags.includes('Desert')) return 'biome-desert';
  return '';
}
function socketSlotHTML(d){
  if(!socketsRevealed()) return '';
  let n = 0; try{ n = typeof socketSlotsOf === 'function' ? socketSlotsOf(d) : 0; }catch(e){ n = 0; } if(!(n > 0)) return '';
  const gems = d.socketGem && typeof gemParts === 'function' ? gemParts(d.socketGem) : [];
  return Array.from({length: Math.min(n, 4)}, (_, i)=>{ const k = gems[i] && typeof socketKind === 'function' ? socketKind(gems[i]) : null, base = k ? (k.base || k.id) : '';
    const tip = k ? TX('ui.h1-slot-full', {gem: socketGemName(k.id)}) : TX('ui.h1-slot-empty');
    return `<div class="h1-slot ${k ? 'is-full mk-' + base : 'is-empty'}"${i ? ` style="top:calc(38% + ${i * 22}px)"` : ''} title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}" role="img">${k ? matIconHTML(k.id, {size: 'sm', tap: false}) : ''}</div>`; }).join('');
}
function ui3TintKeys(d){
  try{
    const e = (d && d.effects) || {}, res = [].concat(e.resist || [], d && d.resist || [], e.immune || []).map(x=> String(x).toLowerCase()), on = new Set();
    if(res.includes('poison')) on.add('poison');
    if(res.includes('heat') || res.includes('fire') || e.dry) on.add('heat');
    if(res.includes('cold') || res.includes('ice') || res.includes('frost')) on.add('cold');
    if(e.darksight || e.sonar || e.keenSense) on.add('dark');
    if(e.diurnal || e.diurnalHp || e.diurnalGrant) on.add('diurnal');
    if(e.nocturnal || e.nocturnalHp || e.nocturnalGrant) on.add('nocturnal');
    return UI3_TINTS.filter(t=> on.has(t[0])).slice(0, 3);
  }catch(err){ return []; }
}
function cardSizeAttr(opts){ const s = opts && opts.size; return CARD_SIZES.includes(s) ? ` data-size="${s}"` : ''; }
function armorRowHTML(now, own, magic, ownMagic){ const h = shieldRunHTML(now, own, false) + shieldRunHTML(magic, ownMagic, true); return h ? `<span class="armor-row">${h}</span>` : ''; }
function ui11BloomImpossible(bw, bopts){
  try{ if(!(bopts && bopts.live) || !matchState || matchState.over || bopts.live.inBloom || !bw || typeof bw !== 'object') return false;
    const when = (Array.isArray(bw.when) ? bw.when : [bw.when]).filter(Boolean); if(!when.length) return false;
    const can = k=> (k === 'tide' || k === 'ebb') ? !!matchHasTide(matchState) : true, oks = when.map(can);
    return bw.mode === 'or' ? !oks.some(Boolean) : !oks.every(Boolean);
  }catch(e){ return false; }
}
function abilityBadges(d, bopts){
  d = maskHiddenSkills(d);
  const e = quickLiveFx(d.effects||{}, bopts && bopts.live);
  const n1 = v=> (v === 1 || v === true || v === '1') ? '' : v;
  const out = [], kOf = new Map(), put = (k, h)=>{ if(h) kOf.set(h, k); out.push(h); };
  if(e.poison){ const ui7P = !!(bopts && bopts.live), ui7T = ui7P ? escapeAttr(TX('ui.ui7-poison-skill-tip', {n: e.poison === true ? 1 : e.poison})) : '';
    put('poison', `<span class="ab-poison"${ui7P ? ` title="${ui7T}" aria-label="${ui7T}"` : ''}>${iconHTML('poison', '☠')}${ui7P ? '' : n1(e.poison)}</span>`); }
  if(e.bounty) put('bounty', `<span class="ab-bounty">${iconHTML('bounty', '🏆')}${n1(e.bounty)}</span>`);
  if(e.explode) put('explode', `${iconHTML('explode', '💣')}${e.explode.time}/${e.explode.damage}`);
  if(e.thorns) put('thorns', `${iconHTML('thorns', '🌵')}${n1(e.thorns)}`);
  if(e.evasive) put('evasive', `<span class="ab-evasive" title="Evasive: dodges half of single-target hits">${iconHTML('evasive', '🍃')}</span>`);
  if(e.thanatosis){ const lv = bopts && bopts.live, used = !!(lv && lv.uid != null && (()=>{ try{ const lc = currentCardByUidSafe(lv.uid); return lc && lc.thanatosisUsed; }catch(err){ return false; } })());
    put('thanatosis', `<span class="ab-sk${used ? ' is-used' : ''}" data-sk="thanatosis" title="${escapeAttr(TX(used ? 'ui.eng33-thanatosis-used' : 'ui.eng33-thanatosis-chip'))}">${iconHTML('thanatosis', '😵')}</span>`); }
  if(e.undead){ const lv = bopts && bopts.live; let used = !!(lv && lv.uid != null && (()=>{ try{ const lc = currentCardByUidSafe(lv.uid); return lc && lc.revivedOnce; }catch(err){ return false; } })());
    if(lv && used && pips3Ghost(bopts)) used = false;
    if(lv && used) {   } else
    put('undead', lv ? `<span class="ab-revive ab-revive-label${used ? ' is-used' : ''}" title="${escapeAttr(TX(used ? 'ui.eng9-undead-used' : 'ui.eng9-undead-chip'))}">${iconHTML('revive', '↺')}<b>${escapeHtml(TX('ui.eng9-undead-name'))}</b></span>` : `<span class="ab-revive" title="${escapeAttr(TX('ui.eng9-undead-chip'))}">${iconHTML('revive', '↺')}</span>`); }
  { const ui5Fight = !!(bopts && (bopts.live || bopts.hand)) && (()=>{ try{ return !!(matchState && !matchState.over); }catch(err){ return false; } })();
    const ui5Map = !ui5Fight || (()=>{ try{ return !!matchHasTide(matchState); }catch(err){ return true; } })();
    const p3Live = !!(ui5Fight && bopts.live && bopts.live.uid != null), ui5Show = ui5Map || p3Live;
    const isHandChip = !!(ui5Fight && bopts.hand && !bopts.live);
    const lt = (e.tide || e.swimmer) && bopts && (bopts.live || bopts.hand) && ui5Map ? liveTideState(e) : null;
    const hcls = isHandChip ? ' tide-hand' + (lt ? '' : ' tide-hand-off') : '', hdat = isHandChip ? ` data-tide-on="${lt ? 1 : 0}"` : '';
    const tideN = typeof eng25TideN === 'function' ? eng25TideN(e) : 1;
    if(e.tide && ui5Show) put('tide', `<span class="ab-tide${lt ? ' tide-live tide-' + lt.k : ''}${hcls}"${hdat} title="${lt ? escapeAttr((tideN > 1 ? 'Tide ' + tideN + ': ' : '') + lt.name + ' – ' + lt.bonus) : 'Tide'}">${lt && lt.k === 'ebb' ? iconHTML('tide-ebb', '🐚') : iconHTML('tide', '🌊')}${tideN > 1 ? tideN : ''}</span>`);
    if(e.swimmer && ui5Show) put('swimmer', lt ? `<span class="ab-tide tide-live tide-${lt.k}${hcls}"${hdat} title="${escapeAttr('Swimmer – ' + (lt.k === 'ebb' ? 'Ebb' : lt.k === 'high' ? 'High Tide' : 'On Tide') + ', ' + lt.bonus)}">${iconHTML('swimmer', '🏊')}</span>` : `<span${isHandChip ? ` class="${hcls.trim()}"${hdat}` : ''} title="${escapeAttr(swimmerLine(e))}">${iconHTML('swimmer', '🏊')}</span>`); }
  if(e.rainmaker) put('rainmaker', `${iconHTML('rainmaker', '🌧️')}`); if(e.rainrunner) put('rainrunner', `${iconHTML('rainrunner', '🌦️')}${n1(e.rainrunner)}`); if(e.moonborn) put('moonborn', `${iconHTML('moonborn', '🌕')}${n1(e.moonborn)}`); if(e.frostbite) put('frostbite', `${iconHTML('frostbite', '🦷❄️')}`);
  if(e.esprit) put('esprit', `<span title="Esprit">${iconHTML('esprit', '🤝')}${n1(e.esprit)}</span>`); if(e.rally) put('rally', `<span title="Rally">${iconHTML('rally', '🚩')}${n1(e.rally)}</span>`);
  if(e.natureForce) put('natureForce', `<span title="Nature's Force">${iconHTML('nature-force', '🌪️')}${n1(e.natureForce)}</span>`);
  if(e.crepuscular || e.crepuscularHp) put('crepuscular', `<span title="Crepuscular">${iconHTML('crepuscular', '🌆')}</span>`); if((e.sunshy || e.nightblind) && !(bopts && bopts.live)) { if(e.sunshy) put('sunshy', `<span title="Sun-shy">${iconHTML('sunshy', '🕶️')}</span>`); if(e.nightblind) put('nightblind', `<span title="Night-blind">${iconHTML('nightblind', '🌑')}</span>`); }
  else if(e.sunshy || e.nightblind){ const lv = bopts.live; if(ui3SightBlindNow(e, lv) && !(lv.blind > 0)) put('sunshy', `<span class="ab-blindnow" title="${escapeAttr('Blind: ' + (STATUS_KEYWORDS.find(k=> k.k === 'blind') || {}).text)}">${iconHTML('blind-now', '🕶️')}</span>`); }
  if(e.shedding) put('shedding', `<span title="Shedding">${iconHTML('shedding', '🐍')}${e.shedding===3||e.shedding===true?'':e.shedding}</span>`);
  if(e.molting) put('molting', `<span title="Molting">${iconHTML('molting', '🦀')}${e.molting}</span>`);
  if(e.dynamite) put('dynamite', `<span class="ab-dyn" title="Dynamite: explodes ${e.dynamite} rounds after it lands, for ${Number(e.dynamiteDmg)||5} fire damage">${iconHTML('dynamite', '🧨')}${e.dynamite}</span>`);
  if(e.helmet && (!eng27HelmetGone(bopts) || pips3Ghost(bopts))) put('helmet', `<span title="Helmet: half the shots aimed at it glance off"><svg class="ab-helm" viewBox="0 0 24 20" width="1em" height="0.85em" aria-hidden="true"><path d="M3 14 C3 6 8 2 12 2 C16 2 21 6 21 14 Z" fill="#8fa3b8" stroke="#3b4652" stroke-width="1.4"/><path d="M1 14 H23 V16.5 Q12 19 1 16.5 Z" fill="#6e8296" stroke="#3b4652" stroke-width="1.2"/><circle cx="8" cy="9" r="1" fill="#e9f1f8"/><circle cx="12" cy="6" r="1" fill="#e9f1f8"/><circle cx="16" cy="9" r="1" fill="#e9f1f8"/><path d="M6 8 Q8 5 11 4.5" stroke="#d8e6f2" stroke-width="1" fill="none" opacity=".7"/></svg></span>`);
  if(e.bludgeon) put('bludgeon', `<span title="Bludgeon">${iconHTML('bludgeon', '🔨')}</span>`); if(e.snipe) put('snipe', `<span title="Snipe">${iconHTML('snipe', '🎯')}${n1(e.snipe)}</span>`);
  if(e.kinship) put('kinship', `<span title="Kinship ${escapeAttr(e.kinship.type||'')}: +${e.kinship.atk||0}/+${e.kinship.hp||0}">${iconHTML('kinship', '🫶')}</span>`); if(e.rocket) put('rocket', `<span title="Rocket">${iconHTML('rocket', '🚀')}${n1(e.rocket)}</span>`);
  if(e.loneWolf) put('loneWolf', `<span title="Lone Wolf">${iconHTML('lone-wolf', '🐺')}</span>`); if(e.sociable) put('sociable', `<span title="Sociable">${iconHTML('sociable', '🫂')}</span>`);
  if(e.coffee) put('coffee', `<span title="Coffee">${iconHTML('coffee', '☕')}${n1(e.coffee)}</span>`); if(e.dry) put('dry', `<span title="Dry">${iconHTML('dry', '🏜️')}</span>`);
  if(e.darksight) put('darksight', `<span title="Darksight: it can see in darkness">${iconHTML('darksight', '👁️')}</span>`);
  if(e.castDarkness) put('castDarkness', `<span title="${escapeAttr(TX('ui.sk-cast-darkness'))}">${iconHTML('cast-darkness', '🌘')}</span>`); if(e.trueStrike) put('trueStrike', `<span title="${escapeAttr(TX('ui.sk-true-strike'))}">${iconHTML('true-strike', '💯')}</span>`);
  if(e.illuminate || e.lantern) put('illuminate', `<span title="Illuminate: lights up the dark">${iconHTML('illuminate', '🏮')}</span>`);
  if(e.nursing) put('nursing', `<span title="${escapeAttr(n1Line('nursing', e.nursing, e))}">${iconHTML('nursing', '🍼')}${n1(e.nursing === true ? 2 : e.nursing)}${e.nursingWho === 'all' ? '<small>×</small>' : ''}</span>`);
  if(e.injured){ const dies = n1Dies(d); put('injured', `<span class="ab-sk${dies ? ' n1-dies' : ''}" data-sk="injured" title="${escapeAttr(dies ? TX('ui.n1-dies') : n1Line('injured', e.injured, e))}">${iconHTML('injured', '🩹')}${n1(e.injured)}${dies ? '💀' : ''}</span>`); }
  if(e.landslide) put('landslide', `<span title="Landslide">${iconHTML('landslide', '🪨')}${n1(e.landslide)}</span>`);
  if(e.inspiring) put('inspiring', `${iconHTML('inspiring', '📯')}${n1(e.inspiring)}`);
  if(e.friction) put('friction', `<span class="ab-friction" title="Friction: hurts its adjacent allies when it attacks">${iconHTML('friction', '⚙️')}${n1(e.friction)}</span>`);
  if(e.lumberjack) put('lumberjack', `${iconHTML('lumberjack', '🪓')}`); if(e.heavyMetal) put('heavyMetal', `${iconHTML('heavy-metal', '🤘')}`);
  if(e.timber) put('timber', `${iconHTML('timber', '🌲')}`); if(e.rockSolid) put('rockSolid', `${iconHTML('rock-solid', '🪨')}`); if(e.ironWill) put('ironWill', `${iconHTML('iron-will', '🔩')}`);
  if(e.loyal || e.loyalGrant) put('loyal', `<span class="ab-sk${zeitLitNow('loyal', bopts) ? ' zeit-live' : ''}" data-sk="loyal">${iconHTML('loyal', '🎖️')}</span>`); if(e.usurper || e.usurperGrant) put('usurper', `<span class="ab-pair${zeitLitNow('usurper', bopts) ? ' ab-sk zeit-live' : ''}" data-sk="usurper">${iconHTML('usurper', '👑')}<i>🗡️</i></span>`);
  if(e.shell) put('shell', `<span title="Shell">${iconHTML('shell', '🐢')}${n1(e.shell)}</span>`); if(e.pitchfork) put('pitchfork', `<span title="Pitchfork: one swing, 4 prongs, half Attack each">${iconHTML('pitchfork', '🍴')}</span>`); if(e.trident) put('trident', `<span title="Trident: one swing, full Attack in front, half beside it">${iconHTML('trident', '🔱')}</span>`); if(e.octolash) put('octolash', `<span title="Octolash: the 8 nearest enemy units">${iconHTML('octolash', '🐙')}</span>`);
  { const lv = bopts && bopts.live && bopts.live.speed != null ? Number(bopts.live.speed)||0 : (Number(e.speed)||0);
    if(lv) put('speed', `<span class="ab-speed" title="Speed ${lv}: the fastest units swing first">🐇${amendNum(lv, (ownDefOf(d).effects||{}).speed)}</span>`); }
  if(e.haste){ const t = eng28PipTip('haste', e.haste, e, ''); put('haste', `<span title="${escapeAttr(t)}">${iconHTML('haste', '🏃')}</span>`); }
  if(e.rabid) put('rabid', `<span title="Rabid ${numOr(e.rabid, 2)}: hits add ${numOr(e.rabid, 2)} Poison; Swimmers and water hit it for double">${iconHTML('rabid', '🤬')}${numOr(e.rabid, 2) === 2 ? '' : numOr(e.rabid, 2)}</span>`);
  if(e.cower) put('cower', eng15CowerChip(e, !!(bopts && bopts.live && bopts.live.cowering)));
  if(e.ghost) put('ghost', `<span title="Ghost: normal attacks pass through it">${iconHTML('ghost', '👻')}</span>`);
  if(e.ichor) put('ichor', `<span title="Ichor ${e.ichor}: whoever hits it takes ${e.ichor} acid, loses 1 Armor, Bleeds 1">${iconHTML('ichor', '🧪')}${n1(e.ichor)}</span>`);
  if(e.irradiated) put('irradiated', `<span title="Irradiated ${e.irradiated}: gives Irradiation to its adjacent units and the enemy facing it">${iconHTML('irradiated', '☢️')}${n1(e.irradiated)}</span>`);
  if(e.shade) put('shade', `<span title="Shade: half damage from non-magic attacks at night or in darkness">${iconHTML('shade', '🌫️')}</span>`);
  if(e.shadow) put('shadow', `<span title="Shadow: at night or in darkness, attacks at it miss 1 in 2">${iconHTML('shadow-skill', '👤')}</span>`);
  if(e.supreme) put('supreme', `<span class="ab-supreme" title="Supreme: magic attacks that crush every defence; takes half from non-magic damage">${iconHTML('supreme', '✨')}</span>`);
  if(e.twin) put('twin', `<span title="Twin: a token twin arrives with it">${iconHTML('twin', '👯')}</span>`);
  if(e.sprout) put('sprout', `<span title="Sprout: Growth Sprouts arrive with it">${iconHTML('sprout', '🌱')}${n1(e.sprout)}</span>`);
  if(e.growth) put('growth', `<span title="Growth: counts toward every Swarm">${iconHTML('growth', '🌿')}</span>`);
  if(e.moonpull) put('moonpull', `<span class="ab-pair" title="Moonpull: when it arrives, the Tide comes in">${iconHTML('moonpull', '🌙')}<i>🌊</i></span>`);
  if(e.bloomCopy && !(bopts && bopts.live && (bopts.live.bloomed || bopts.live.bloomCopy)) && !ui11BloomImpossible(e.bloomCopy, bopts)){   const lv = bopts && bopts.live, spent = !!(lv && lv.bloomed);   put('bloomCopy', `<span class="ab-bloom ab-bloomcopy${spent ? ' is-spent' : ''}" title="${escapeAttr(bloomCopyLabel(e.bloomCopy) + (lv && lv.bloomCopy ? ' · ' + TX('ui.bl-is-copy') : spent ? ' · ' + TX('ui.bl-bloomed') : '') + '\n' + eng19BloomFillText(e.bloomCopy)  )}">🌸</span>`); }
  if(e.bloomWhen && !ui11BloomImpossible(e.bloomWhen, bopts)){ const on = !!(bopts && bopts.live && bopts.live.inBloom); put('bloomWhen', `<span class="ab-bloom${on ? ' is-on' : ''}" title="${escapeAttr(bloomLabel(e.bloomWhen) + (on ? ' (in bloom now)' : ''))}">${on ? '🌸' : '🌷'}</span>`); }
  if(e.wave){ const w = waveParts(undefined, e); put('wave', `<span title="Wave${w.n > 1 ? ' ' + w.n : ''}: its hits push the unit ${w.n === 1 ? 'one column' : w.n + ' columns'} ${w.way === 'either' ? 'either way, leaning inward' : w.way === 'alternate' ? 'left, then right' : w.way}; a crash hurts both">〰️${w.n > 1 ? n1(w.n) : ''}</span>`); }
  if(e.brood) put('brood', `<span title="Brood ${e.brood === true ? 1 : e.brood}: brood tokens hatch beside it">${iconHTML('brood', '🥚')}${n1(e.brood)}</span>`);
  if(e.supremeTide) put('supremeTide', `<span class="ab-supreme ab-supreme-tide" title="Supreme Tide: +2 Attack and +2 Armor every round, Flood or Ebb"><span class="ab-pair">${iconHTML('supreme-tide', '✨')}<i>🌊</i></span></span>`);
  if(e.crabClaws) put('crabClaws', `<span title="Crab Claws: attacks left or right only (the bramble when neither has a unit)">${iconHTML('crab-claws', '🦞')}</span>`);
  if(e.meiosis) put('meiosis', `<span title="Meiosis ${e.meiosis === true ? 1 : e.meiosis}: splits in two when it dies">${iconHTML('meiosis', '🧫')}${n1(e.meiosis)}</span>`);
  if(e.nullify) put('nullify', `<span class="ab-nullify" title="Nullify: its hits get no reaction; what it kills goes to the ${EXILE_ZONE_NAME}">${iconHTML('nullify', '🚫')}</span>`);
  if(e.restless) put('restless', `<span title="Restless: steps toward the nearest enemy every round">${iconHTML('restless', '👣')}</span>`);
  if(e.charge){ const cp = chargeParts(e.charge) || {n:1}; put('charge', `<span class="ab-charge" title="${escapeAttr(chargeLabel(e.charge))}">${iconHTML('charge', '⏲️')}${cp.n}</span>`); }
  if(e.tornado) put('tornado', `<span title="Tornado ${e.tornado === true ? 1 : e.tornado}: when it arrives, enemy units are flung to other columns">${iconHTML('tornado', '🌪️')}💨${n1(e.tornado)}</span>`);
  if(e.avalanche) put('avalanche', `<span title="Avalanche ${e.avalanche === true ? 1 : e.avalanche}: when it arrives, every grounded enemy takes damage and +1 Wait">${iconHTML('avalanche', '🏔️')}${n1(e.avalanche)}</span>`);
  if(e.tsunami) put('tsunami', `<span title="Tsunami ${e.tsunami === true ? 1 : e.tsunami}: when it arrives, every enemy +1 Wait; non-swimmers take damage">${iconHTML('tsunami', '🌊')}💥${n1(e.tsunami)}</span>`);
  if(e.dragonLightning) put('dragonLightning', `<span class="ab-dragon-bolt" title="Dragon Lightning ${e.dragonLightning === true ? 1 : e.dragonLightning}: its hits call red lightning on the target and a unit adjacent to it">${iconHTML('dragon-lightning', '🐉')}⚡${n1(e.dragonLightning)}</span>`);
  if(e.wither) put('wither', `<span title="Wither ${e.wither === true ? 1 : e.wither}: its hits wither the target (max Health falls for 3 rounds, no healing)">${iconHTML('wither', '💀')}${n1(e.wither)}</span>`);
  if(d.hatchInto) put('hatchInto', `<span title="Egg: cracks open into a random ${escapeAttr(eggKindLabel(d))} card when Ready">${iconHTML('hatch-into', '🥚')}</span>`);
  if(e.fencing) put('fencing', `<span title="Fencing: Evasive and Swift units can't dodge its attacks">${iconHTML('fencing', '🤺')}</span>`);
  if(e.fireball) put('fireball', `<span class="ab-fireball" title="Fireball ${numOr(e.fireball, 15)}: when Ready, a 3-wide fireball on a random enemy unit">${iconHTML('fireball', '🟠')}${n1(numOr(e.fireball, 15))}</span>`);
  if(e.meteor) put('meteor', `<span title="Meteor ${numOr(e.meteor, 20)}: when Ready, a meteor crashes onto a random enemy column">${iconHTML('meteor', '☄️')}${n1(numOr(e.meteor, 20))}</span>`);
  if(e.banana) put('banana', `<span title="Banana ${numOr(e.banana, 3)}: every round, last, it eats it (if hurt) or throws it">${iconHTML('banana', '🍌')}${n1(numOr(e.banana, 3))}</span>`);
  if(e.bananarang) put('bananarang', `<span class="ab-pair" title="Bananarang ${numOr(e.bananarang, 3)}: a boomerang it may eat when it comes home">${iconHTML('bananarang', '🍌')}<i>🪃</i></span>`);
  if(e.durian){ const db = bopts && bopts.live ? (Number(bopts.live.thornsBonus)||0) : 0; put('durian', `<span class="ab-durian" title="Durian${numOr(e.durian, 1) > 1 ? ' ' + numOr(e.durian, 1) : ''}: 1 in 2 each round it eats one for Thorns +${numOr(e.durian, 1)}${db ? ` (Thorns +${db} so far)` : ''}">${iconHTML('durian', '🌰')}${db ? '+' + db : ''}</span>`); }
  if(bopts && bopts.live){ const sa = d._foe && d._hiddenSkills && !e.shield ? 0 : Number(bopts.live.shieldAmt) || 0; if(sa > 0) put('shield', vis3ShieldHTML(null, sa)); }
  else if(e.shield && Number(e.shieldArmor) > 0) put('shield', `<span class="ab-unit-shield" title="${escapeAttr(TX('ui.skn-shield-armor') + ' ' + numOr(e.shield, 1) + ': ' + TX('ui.sk-shield-armor', {n: numOr(e.shield, 1), m: Number(e.shieldArmor)}))}">${iconHTML('shieldArmor', SKILL_ICON.shieldArmor)}${n1(numOr(e.shield, 1))}</span>`);
  else if(e.shield) put('shield', `<span class="ab-unit-shield" title="Shield ${numOr(e.shield, 1)}: arrives with temporary Health that soaks damage first">${iconHTML('shield', '💠')}${n1(numOr(e.shield, 1))}</span>`);
  ['delivery', 'deliveryEvery', 'tribeDelivery'].forEach(k=>{ if(!e[k]) return; const t = e22Head(k, e[k], e) || k, n = k === 'tribeDelivery' ? '' : n1(numOr(e[k], 1));
    put(k, `<span class="ab-sk ab-delivery" data-sk="${k}" title="${escapeAttr(t)}" aria-label="${escapeAttr(t)}">${iconHTML('delivery', '📦')}${n}</span>`); });
  if(e.electricity) put('electricity', `<span title="Electricity ${numOr(e.electricity, 1)}: its hits arc to a unit adjacent to the target">${iconHTML('electricity', '🔌')}${n1(numOr(e.electricity, 1))}</span>`);
  if(e.chainLightning) put('chainLightning', `<span class="ab-chain-lightning" title="Chain Lightning ${numOr(e.chainLightning, 2)}: its hits chain lightning on through 2 more enemy units adjacent to the target">${iconHTML('chain-lightning', '🌩️')}${n1(numOr(e.chainLightning, 2))}</span>`);
  if(e.keenSense && !eng28DarkPipOff(bopts)) put('keenSense', `<span title="${escapeAttr(TX('ui.daunt2-keen-pip'))}">${iconHTML('keen-sense', '👃')}</span>`);
  if(e.psychic) put('psychic', `<span class="ab-psychic" title="Psychic ${numOr(e.psychic, 1)}: its hits also deal ${numOr(e.psychic, 1)} psychic damage through Armor, Shield, Shell and Ghost">${iconHTML('psychic', '💭')}${n1(numOr(e.psychic, 1))}</span>`);
  [['iceArrow', 'Ice Arrow', 2], ['twinShot', 'Twin Shot', 2], ['volley', 'Volley', 1], ['fireBolt', 'Fire Bolt', 2], ['acidBolt', 'Acid Bolt', 2], ['poisonBolt', 'Poison Bolt', 2], ['iceBolt', 'Ice Bolt', 2], ['shockBolt', 'Shock Bolt', 2], ['chilli', 'Chilli', 2]].forEach(([k, nm, dv])=>{
    if(e[k]) put(k, `<span class="ab-${k.toLowerCase()}" title="${escapeAttr(nm + ' ' + numOr(e[k], dv) + ': ' + ((SKILL_TEXT[k] && SKILL_TEXT[k](e[k])) || ''))}">${iconHTML(k, SKILL_ICON[k])}${n1(numOr(e[k], dv))}</span>`); });
  [['venomous', 'Venomous', 2], ['toxin', 'Toxin', 1], ['weaken', 'Weaken', 1], ['wilting', 'Wilting', 1], ['bulldoze', 'Bulldoze', 0  ], ['tangle', 'Tangleweed', 1], ['strangle', 'Strangle', 2],
    ['invincible', 'Invincible', 1], ['invisible', 'Invisible', 2], ['sonar', 'Echolocation', 0], ['poisonGas', 'Poison Gas', 2], ['absoluteZero', 'Absolute Zero', 0], ['spitfire', 'Spitfire', 2],
    ['slashBurn', 'Slash & Burn', 3], ['trap', 'Trap', 5], ['predator', 'Predator', 1], ['prey', 'Prey', 0], ['nova', 'Nova', 3], ['crystallise', 'Crystallise', 5], ['cure', 'Cure', 1],
    ['mountainClimber', 'Mountain Climber', 0], ['taunt', 'Taunt', 0], ['penance', 'Penance', 3], ['bloodTithe', 'Blood Tithe', 2], ['atheist', 'Atheist', 0]].forEach(([k, nm, dv])=>{
    if(k === 'trap' && bopts && bopts.live && matchState && matchState.ui9Laid && matchState.ui9Laid[bopts.live.uid]) return;
    if(k === 'sonar' && echo1PipOff(bopts)) return;
    if(e[k]) put(k, `<span class="ab-w2 ab-${k.toLowerCase()}" title="${escapeAttr(nm + (dv ? ' ' + numOr(e[k], dv) : '') + ': ' + ((SKILL_TEXT[k] && SKILL_TEXT[k](e[k])) || ''))}">${iconHTML(k, SKILL_ICON[k])}${dv ? n1(numOr(e[k], dv)) : ''}</span>`); });
  if(e.lupus) put('lupus', `<span class="ab-lupus" title="${escapeAttr(TX('ui.ex-k-moon') + ': ' + lupusSay(e.lupus))}">${iconHTML('lupus', '🐺')}</span>`);
  if(e.smokeBomb) put('smokeBomb', `<span class="ab-smokebomb" title="Smoke Bomb: 1 in 2 each round, a smoke bomb at a random unit: Smoke for an ally, Blind for an enemy">${iconHTML('smoke-bomb', '💣')}</span>`);
  if(bopts && bopts.oreCostBadges){ if(d.stoneCost) out.push(`<span title="Costs ${d.stoneCost} Stone to play. Stone comes from cards that quarry it">${iconHTML('stone-cost', '🪨')}${d.stoneCost}</span>`); if(d.metalCost) out.push(`<span title="Costs ${d.metalCost} Metal to play">${iconHTML('metal-cost', '🔩')}${d.metalCost}</span>`); if(d.uraniumCost) out.push(`<span title="Costs ${d.uraniumCost} Uranium to play">${iconHTML('uranium-cost', '☢️')}${d.uraniumCost}</span>`); }
  if(e.boomerang || e.antiAir) put('boomerang', `${iconHTML('boomerang', '🪃')}`);
  if(e.demolisher) put('demolisher', `${iconHTML('demolisher', '⛏️')}${n1(e.demolisher)}`);
  if(e.changeling) put('changeling', `${iconHTML('changeling', '🎭')}`);
  if(e.keenEye) put('keenEye', `${iconHTML('keen-eye', '👁️')}`);
  if(e.primed) put('primed', `${iconHTML('primed', '🔋')}`);
  if(e.drunk) put('drunk', `${iconHTML('drunk', '🍺')}`); if(e.purblind && !(bopts && bopts.live && bopts.live.blind > 0)) put('purblind', `${iconHTML('purblind', '🕶️')}`);   if(e.scatterbrained) put('scatterbrained', `${iconHTML('scatterbrained', '❓')}`);
  if(e.tipsy) put('tipsy', `${iconHTML('tipsy', '🍺')}${e.tipsy.chance||''}%`); if(e.confuse) put('confuse', `${iconHTML('confuse', '❓')}${e.confuse.chance||''}%`);
  if(e.overwhelm) put('overwhelm', `${iconHTML('overwhelm', '🐘')}`);
  if(e.fork || e.swipe === true) put('fork', isCrabDef(d) ? `<span class="ab-fork ab-crab" title="Fork: one swing, its claws hit left and right, or just the one in front">🦞</span>` : `<span class="ab-fork" title="Fork: one swing, left and right, or just the one in front">⇔</span>`);
  if(typeof e.swipe === 'number' && e.swipe > 0) put('swipe', `🫳${n1(e.swipe)}`);
  if(e.twinStrike) put('twinStrike', `<span class="ab-pair">${iconHTML('twin-strike', '⚔')}<i>⚔</i></span>`);
  if(e.converge) put('converge', `${iconHTML('converge', '🧲')}`);
  if(e.defiance) put('defiance', `${iconHTML('defiance', '😤')}${(Number(e.defianceN)||1) > 1 ? e.defianceN : ''}`);
  { const lv = bopts && bopts.live; const pn = e.pack === true ? 2 : e.pack;
    if(e.pack) put('pack', lv && lv.packChain ? `<span class="ab-pack is-on" title="Pack ${pn}: in a chain of ${lv.packChain}, +${lv.packChainBonus||0}/+${lv.packChainBonus||0}">🐺×${lv.packChain}</span>` : `<span class="ab-pack" title="Pack ${pn}">🐺${n1(pn)}</span>`);
    if(e.packLeader) put('packLeader', `<span class="ab-pair${lv && lv.packChain ? ' is-on' : ''}" title="Pack Leader${lv && lv.packChain ? `: leading ${lv.packChain - 1} (+${lv.packChainBonus||0}/+${lv.packChainBonus||0})` : ''}">🐺<i>👑</i></span>`); }
  if(e.fastForward) put('fastForward', `${iconHTML('fast-forward', '⏩')}${n1(e.fastForward)}`);
  if(e.daunt) put('daunt', `<span title="Daunt ${e.daunt}">${iconHTML('daunt', '😨')}${n1(e.daunt)}</span>`); if(e.recoil) put('recoil', `<span title="Recoil ${e.recoil}">${iconHTML('recoil', '💢')}${n1(e.recoil)}</span>`);
  if(e.sweep) put('sweep', `<span title="Cleave ${e.sweep}">${iconHTML('sweep', '🪓')}${n1(e.sweep)}</span>`);
  if(e.puncture) put('puncture', `${iconHTML('puncture', '🎯')}${n1(e.puncture)}`);
  if(e.rage) put('rage', `${iconHTML('rage', '😡')}`);
  if(e.missile
  ) put('onTrigger', `🏹`);
  if(e.render) put('render', `${iconHTML('render', '📉')}`);
  if(e.onDeathSpawn||e.onAttackedSpawn) put('onDeathSpawn', `${iconHTML('on-death-spawn', '🐛')}`);
  if(e.onSpawnGold||e.onReadyGold) put('onSpawnGold', `${iconHTML('on-spawn-gold', '🪵')}`);
  if(e.onSpawnGrace||e.onReadyGrace) put('onSpawnGrace', `${iconHTML('on-spawn-grace', '🕊️')}`);
  if(e.onSpawnDevilry||e.onReadyDevilry||e.inherentDarkness||e.coreEvil) put('onSpawnDevilry', `${iconHTML('on-spawn-devilry', '★')}`);
  const lw = e.flying && bopts && bopts.live ? liveWindState(bopts.live.pid) : null;
  flyerWindPips(e, lw).forEach(h=> put('flying', h));
  if(e.swift) put('swift', `${iconHTML('swift', '🥾')}`);
  if(e.earthquake) put('earthquake', `<span class="ab-pair">${iconHTML('earthquake', '🌎')}<i>💥</i></span>${n1(e.earthquake)}`);
  if(e.amore){ const st = bopts && bopts.live ? amoreLiveState(bopts.live) : 'single';
    put('amore', `<span class="ab-amore is-${st}" title="${escapeAttr(st === 'love' ? 'Amore: in love — +0/+3 and Regenerate 3 while its partner lives' : st === 'broken' ? 'Amore: heartbroken — its partner died; it kept +0/+3, lost Regenerate 3' : 'Amore: pairs with your next Amore unit of the same Type')}">${st === 'love' ? '❤️' : st === 'broken' ? '🤎' : '💕'}</span>`); }
  if(e.pounce && (!eng21PounceSpent(bopts) || pips3Ghost(bopts))){ const pm = pounceMode(e.pounce), pl = bopts && bopts.live && bopts.live.pounceN != null ? bopts.live.pounceN : null;
    put('pounce', `<span title="Pounce ${pm ? (pm === 'attack' ? '(its Attack)' : '(its Health)') : numOr(e.pounce, 1)}">${iconHTML('pounce', '🐾')}${pm ? (pl != null ? `<b class="atk-bonus">${pl}</b>` : (pm === 'attack' ? '⚔' : '❤')) : n1(e.pounce)}</span>`); }
  if(e.bloodlust) put('bloodlust', `<span title="Bloodlust: when it kills the unit facing it, it leaps to the next creature">${iconHTML('bloodlust', '🩸⚔️')}</span>`);
  if(e.kingSlayer) put('kingSlayer', `<span class="ab-pair">${iconHTML('king-slayer', '👑')}<i>⚔️</i></span>${n1(e.kingSlayer)}`);
  if(d.graceCost) out.push(`${iconHTML('grace-cost', '🕊️')}cost`);
  if(d.exileCost) out.push(`${iconHTML('exile-cost', '🌫')}cost`);
  CHIP_FALLBACK_SKILLS.forEach(k=>{ const v = e[k]; if(!v) return;
    if(k === 'remember' && en20RememberSpent(bopts) && !pips3Ghost(bopts)) return;
    if(k === 'magic') return;
    const ui7NoNum = !!(bopts && bopts.live) && k === 'regen';
    const num = !ui7NoNum && !(CP1_COUNT.has(k) && !CP1_KEEPN.has(k) && bopts && (bopts.live || bopts.hand))   && (typeof v === 'number' || /^\d+$/.test(String(v))) ? n1(v) : k === 'swarm' && !(bopts && bopts.live) ? n1(Number(e.swarmN) || 1)   : '', ui7Tip = escapeAttr(ui7NoNum ? TX('ui.ui7-regen-tip', {n: v}) : eng28PipTip(k, v, e, num));
    const chipH = `<span class="ab-sk${zeitLitNow(k, bopts) ? ' zeit-live' : ''}" data-sk="${k}"${ui7Tip ? ` title="${ui7Tip}" aria-label="${ui7Tip}"` : ''}>${iconHTML(k, SKILL_ICON[k] || '✦')}${num}</span>`;
    out.push(bopts && bopts.hand && !bopts.live ? cp1HandPip(k, d, chipH) : chipH); });
  { const lv = bopts && bopts.live; if(lv && lv.uid != null){ try{ const lc = currentCardByUidSafe(lv.uid); if(lc && lv.pid === 2 && boardIsLeader(lc) && !canLeadDef(d)){ const t = escapeAttr(TX('ui.sklead1-tag') + ' — ' + TX('ui.sklead1-tip')); put('sklead', `<span class="ab-sklead" title="${t}" aria-label="${t}">${iconHTML('sklead', '🚩')}</span>`); } }catch(err){} } }
  eng28GenericPips(e, out, bopts, n1);
  pips2Post(out, kOf, bopts);
  { const own = ownDefOf(d); if(own !== d) for(let i = 0; i < out.length; i++){ const k = kOf.get(out[i]), now = Number(e[k]), was = Number((own.effects||{})[k]) || 0;
    if(k && k !== 'speed' && now > 1 && now !== was){ const h = `<span class="${amendCls(now, was)}">${out[i]}</span>`; kOf.set(h, k); out[i] = h; } } }
  skillOrderSortChips(out, kOf);
  for(let i = 0; i < out.length; i++){ const h = out[i]; if(typeof h !== 'string') continue; const n = h.replace(/<[^>]*>/g, '').replace(/[\s\uFE0F\u200D]|\p{Extended_Pictographic}/gu, ''); if(!/^\d+$/.test(n)) continue;
    const m = /title="([^"]*)"/.exec(h); if(!m){ const sd = skillDefOf(kOf.get(h)); if(sd && sd.label) out[i] = `<span title="${escapeAttr(sd.label + ' ' + n)}">${h}</span>`; continue; } const nm = /^[^:–]*/.exec(m[1])[0]; if(!nm.trim() || /\d/.test(nm)) continue;
    out[i] = h.split('="' + m[1] + '"').join('="' + nm.trimEnd() + ' ' + n + m[1].slice(nm.trimEnd().length) + '"'); }
  out.push(...triggerBadges(d, bopts && bopts.live).filter(Boolean));
  if(!out.length) return '';
  if(out.every(b=> /ab-trig is-spent/.test(b))){ const age = Number((/animation-delay:-(\d+)ms/.exec(out[0])||[])[1])||0;
    return `<div class="badges badge-slots is-all-spent" style="animation-delay:-${age}ms">${out.map(b=> `<span class="abadge${ui11IconOnly(b)}">${b}</span>`).join('')}</div>`; }
  const maxSlots = (bopts && bopts.compact) ? 3 : 4;
  const pip5 = b=> `<span class="abadge${ui11IconOnly(b)}">${b}</span>`, lit5 = b=> /p2-on|tide-live|zeit-live|cower-live|wind-live/.test(b) && !/tide-hand-off|is-spent/.test(b), act5 = out.filter(lit5);
  const pill5 = act5.length ? `<span class="badge-pill" data-n="${act5.length}">${act5.map(pip5).join('')}</span>` : '';
  if(out.length > maxSlots){
    const rest5 = out.filter(b=> !lit5(b)), cap5 = Math.max(1, maxSlots - act5.length);
    if(act5.length && rest5.length <= cap5) return `<div class="badges badge-slots">${rest5.map(pip5).join('')}${pill5}</div>`;
    const pages = []; for(let i = 0; i < rest5.length; i += cap5) pages.push(rest5.slice(i, i + cap5));
    const shown = BADGE_CYCLE_TICK % pages.length;
    const slots = []; for(let j = 0; j < cap5; j++) slots.push(`<span class="abadge badge-cycle${pages[shown][j] == null ? ' is-gone' : ''}"${j === 0 ? ` title="${rest5.length} skills, cycling"` : ''}>${pages.map((pg, p)=> `<span class="bc-item${p === shown ? ' is-shown' : ''}${pg[j] == null ? ' is-empty' : ''}">${pg[j] == null ? '' : pg[j]}</span>`).join('')}</span>`);
    return `<div class="badges badge-slots has-cycle">${slots.join('')}${pill5}</div>`;
  }
  const onlyBounty = out.every(b=> /class="ab-bounty"/.test(b));
  if(true) return `<div class="badges badge-slots${onlyBounty ? ' only-bounty' : ''}">${out.filter(b=> !lit5(b)).map(pip5).join('')}${pill5}</div>`;
  const pills = out.map(b=>`<span class="abadge${ui11IconOnly(b)}">${b}</span>`);
  if(pills.length>8){
    return `<div class="badges badges-2row"><div class="badges-row">${pills.slice(0,8).join('')}</div><div class="badges-row">${pills.slice(8).join('')}</div></div>`;
  }
  return `<div class="badges">${pills.join('')}</div>`;
}
function escapeAttr(s){ return (s==null || s===false ? '' : String(s)).replace(/"/g,'&quot;'); }
function editorDraftFromForm(){ return ensureGroup("admin").then(()=> editorDraftFromForm.apply(this, arguments)); }
function isHostedOnline(){ try{ return /^https?:$/.test(location.protocol); }catch(e){ return false; } }
async function cloudLook(gap){
  const uid = cloudUserId; if(!sbClient || !isSignedIn() || !cloudSyncSettled() || document.hidden || cloudLooking || Math.abs(Date.now() - cloudLookAt) < (gap || 0)) return;
  cloudLooking = true; cloudLookAt = Date.now();
  try{
    const { data: d, error } = cloudJoined ? await cloudMe(uid, CLOUD_LOOK) : {error: {code: 'off'}}; if(uid !== cloudUserId) return;
    if(cloudCannot(error)){ cloudJoined = false; await Promise.all([sbClient.from('profiles').update({last_seen_at: new Date().toISOString()}).eq('id', uid), deckSyncPull('wake'), walletRead()]); return; }
    if(error || !d) return;
    const w = cloudOne(d.wallet), rec = walletRec(uid); if(w && rec && walletAt(w.updated_at) === walletAt(rec.at) && walletSame(rec.b, w)) walletSeenAt = Date.now();
     else if(w && rec && !cloudCurPushInFlight) walletRead();
    const seen = deckSyncRead(deckSyncKey(DECK_SYNC_SEEN_KEY)), there = (d.decks || []).filter(x=> !x.deleted_at);
    if(there.length !== Object.keys(seen).length || there.some(x=> Number(seen[x.id]) !== Date.parse(x.updated_at)) || (d.decks || []).some(x=> x.deleted_at && (myDecks || []).some(m=> m.id === x.id))) deckSyncPull('wake');
    else if(deckSyncDirty || deckSyncPending(myDecks, seen).length || Object.keys(deckSyncRead(deckSyncKey(DECK_SYNC_TOMBS_KEY))).length) deckSyncFlush();
    const sig = l=> l.map(x=> x.id + x.status).sort().join(), rows = (d.asked || []).concat(d.got || []);
    if(Social.ready && sig(rows) !== sig(Social.rows)){ const asks = (d.got || []).some(x=> x.status === 'pending' && !Social.rows.some(y=> y.id === x.id)); await socialRefresh(); if(asks) showToast(TX('toast.new-friend-request-open-friends-to')); }
    if(cloudGood(d.invites).some(x=> !Social.incomingInvites.some(y=> y.id === x.id))) socialLoadInvites();
  }catch(e){}finally{ cloudLooking = false; }
}
async function applySessionIdentityInner(user){
  if(cloudSyncSettledUid !== user.id) cloudSyncSettledUid = null;
  const uid = user.id;
  cloudSessionUser = user;
  cloudUserId = user.id;
  cloudUserEmail = user.email || null;
  const meta = user.user_metadata || {};
  cloudUserLabel = meta.full_name || meta.name || user.email || null;
  cloudUserAvatar = (typeof (meta.avatar_url || meta.picture)==='string' && /^https:\/\//.test(meta.avatar_url || meta.picture)) ? (meta.avatar_url || meta.picture) : null;
  cloudIsAnonymous = user.is_anonymous === true;
  if(isSignedIn() && typeof cloudAskAll === 'function') cloudAskAll(uid);
  const { data: existingProfile, error: profileErr } = await (typeof cloudOwnProfile === 'function' ? cloudOwnProfile() : sbClient.from('profiles').select('id, rating, display_name').eq('id', uid).maybeSingle());
  if(cloudUserId !== uid) return;
  if(profileErr){ ui12ScheduleCloudRetry(uid); return; }
  refreshPremiumFlag();
  if(!existingProfile){
    await sbClient.from('profiles').upsert({ id: uid, display_name: (myProfile && myProfile.name) || 'Woodland Warrior' }); if(typeof cloudOwnProfile === 'function') cloudOwnProfile(true);
    if(cloudUserId !== uid) return;
    cloudSyncSettledUid = uid;
    if(isSignedIn()) await Promise.all([cloudPushCurrencies(), cloudPushCardLevels(), cloudPushDecks(true)]);
    await livePullProgress();
  } else {
    myRating = Number(existingProfile.rating) || myRating;
    saveRatingLocal();
    if(isSignedIn() && fix3SignupPending(uid)){ cloudSyncSettledUid = uid; try{ await Promise.all([cloudPushCurrencies(), cloudPushCardLevels(), cloudPushDecks(true)]); }catch(e){} }
    else {
      const nm = String(existingProfile.display_name || '').trim();
      if(isSignedIn() && nm && nm !== 'Woodland Warrior'){ try{ saveMyProfile(Object.assign({}, myProfile || {}, {name: nm.slice(0, 24)})); markNameChosen(); }catch(e){} }
      const okState = isSignedIn() ? await cloudPullState() : true;
      if(cloudUserId !== uid) return;
      const okProgress = await livePullProgress();
      if(cloudUserId !== uid) return;
      if(okState && okProgress){ cloudSyncSettledUid = uid; ui12CloudRetryN = 0; try{ if(LiveData.progressPushPending) livePushProgress(true); }catch(e){}
        try{ cloudPushCurrencies(); cloudPushCardLevels(); }catch(e){}
        fightPayResume(); }
      else ui12ScheduleCloudRetry(uid);
    }
  }
  if(cloudSyncSettled() && isSignedIn() && fix3SignupPending(uid)){ fix3SetSignupPending(null); try{ livePushProgress(true); }catch(e){} }
  try{ if(cloudSyncSettled() && isSignedIn() && !hasChosenName()) setTimeout(()=>{ if(!hasChosenName()) openNamePrompt(); }, 600); }catch(e){}
}
async function cloudSignOut(){
  try{ await Promise.race([Promise.all([cloudPushCurrencies(), cloudPushCardLevels(), cloudPushDecks(true)]), new Promise(res=> setTimeout(res, 3000))]); }catch(e){}
  if(sbClient){ try{ await sbClient.auth.signOut({scope:'local'}); }catch(e){} }
  try{ Object.keys(localStorage).filter(k=> /^sb-.*-auth-token/.test(k)).forEach(k=> localStorage.removeItem(k)); }catch(e){}
  resetCloudIdentity();
  refreshAuthGateUI();
}
function walletPut(v){ walletMem = v; try{ if(v) localStorage.setItem(WALLET_KEY, JSON.stringify(v)); else localStorage.removeItem(WALLET_KEY); }catch(e){ try{ localStorage.removeItem(WALLET_KEY); }catch(e2){} } }
function walletLeft(g, was, is){ const o = {}; Object.keys(g || {}).forEach(k=>{ o[k] = Math.max(0, (Number(g[k]) || 0) - Math.max(0, (Number(is[k]) || 0) - (Number(was[k]) || 0))); }); return o; }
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
function tutorialFullyDone(){
  if(!loadTutorialDone()) return false;
  if(typeof matchState!=='undefined' && matchState && matchState.mode==='tutorial') return false;
  for(const id of ['factionScreen','tutorialDeckPickerScreen','splashScreen']){
    const el = document.getElementById(id);
    if(el && !el.hidden) return false;
  }
  return true;
}
function hideSignInBanner(){ const b = document.getElementById('signInBanner'); if(b) b.remove(); document.body.classList.remove('has-signin-banner'); stackLater(); }
function raidShardsClean(v){ const out = {}; if(v && typeof v === 'object' && !Array.isArray(v)) Object.keys(v).forEach(k=>{ const n = Math.floor(Number(v[k])); if(k && n > 0 && isFinite(n)) out[String(k).slice(0, 64)] = n; }); return out; }
function staminaSteps(key, max){ try{ return Math.max(0, Math.min(max, parseInt(localStorage.getItem(key)||'0', 10) || 0)); }catch(e){ return 0; } }
function ui17InfEnergyStored(){ try{ return localStorage.getItem(UI17_INF_ENERGY_KEY) === '1'; }catch(e){ return false; } }
function refreshEnergyButtons(){ const e = currentEnergy(); document.querySelectorAll('button[data-energy-cost]').forEach(b=>{ const short = e < (+b.dataset.energyCost||0); b.disabled = !!b.dataset.edLocked;   b.classList.toggle('is-energy-short', short); if(short || b.dataset.noKeys) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled'); }); }
function saveCardLevels(skipCloudPush){ try{ invalidateCardDefs(); }catch(e){} try{ localStorage.setItem('bramblewood_arena_levels', JSON.stringify(myCardLevels)); }catch(e){} if(!skipCloudPush) cloudPushCardLevels(); }
function hatchlingIds(){ if(!window.__bwHatch){ try{ window.__bwHatch = new Set(JSON.parse(localStorage.getItem('bramblewood_hatchlings_v1') || '[]')); }catch(e){ window.__bwHatch = new Set(); } } return window.__bwHatch; }
function pl1LeaderLessonWaitSave(id){ try{ if(id) localStorage.setItem(PL1_LEADER_LESSON_KEY, id); else localStorage.removeItem(PL1_LEADER_LESSON_KEY); }catch(e){} }
function copyModelSyncAll(){ Object.keys(myCardCopies || {}).forEach(id=>{ try{ copyModelSync(id); }catch(e){} }); }
function syncTestRules(){ try{ const o = {}; TEST_RULE_DEFS.forEach(r=>{ o[r.key] = testRuleOn(r.key); }); globalThis.BramblewoodTestRules = o; }catch(e){} }
function playerMapReach(){ try{ const p = loadConquestProgress(); let hi = 0; mainConquestMaps().forEach(m=>{ if(!m.reserved && !m.endless   && isMapUnlocked(m, p)){ const n = mapNumberOf(m.id); if(n != null && n > hi) hi = n; } }); return hi; }catch(e){ return 999; } }
function loadForgeTierEdits(){ try{ return JSON.parse(localStorage.getItem(FORGE_TIER_EDITS_KEY) || '{}') || {}; }catch(e){ return {}; } }
function saveMyCharacter(){ if(deckDraftActive()) return markDeckDirty(); try{ localStorage.setItem('bramblewood_arena_character', myCharacterId); }catch(e){} if(typeof syncActiveDeckFromGlobals==='function') syncActiveDeckFromGlobals(); }
function castleCreditMigrate(){
  const cr = loadJSONKey(CASTLE_CREDIT_KEY); let ch = false;
  Object.keys(cr).forEach(id=>{ const c = cr[id]; if(!c || c.v === 2) return; ch = true;
    cr[id] = {v: 2, blossoms: Math.round((c.dust|0) * BRAMBLE_COST.blossomsPerDust), dust: Math.round((c.dust|0) * BRAMBLE_COST.normalShare), gold: Math.round((c.gold|0) * BRAMBLE_COST.normalShare)}; });
  if(ch) try{ localStorage.setItem(CASTLE_CREDIT_KEY, JSON.stringify(cr)); }catch(e){}
  return cr;
}
function ed2Mini(){
  const box = document.getElementById('ed2Mini'); if(!box) return;
  const defs = getCardDefs(), wait = [0,0,0,0,0], el = {};
  Object.entries(myDeckCounts).forEach(([id, n])=>{ const d = defs[id]; if(!d || !(n > 0)) return; wait[Math.min(4, d.wait|0)] += n; const k = atkElementOf(d); if(k) el[k] = (el[k] || 0) + n; });
  const max = Math.max(1, ...wait), lead = defs[myLeaderId], said = wait.map((n, i)=> (i === 4 ? '4+' : i) + ': ' + n).join(', ');
  const marks = `<span class="ed2-curve" role="img" aria-label="⏳ ${said}" title="⏳ ${said}">${wait.map((n, i)=> `<i><b class="${n ? '' : 'is-0'}" style="height:${n ? Math.max(4, Math.round(n / max * 28)) : 2}px"></b><small>${i === 4 ? '4+' : i}</small></i>`).join('')}</span><span class="ed2-els">${Object.entries(el).map(([k, n])=> `<span class="ed2-el">${ATK_ELEM_GLYPH[k]}${n}</span>`).join('')}</span>`;
  box.innerHTML = `${lead ? `<button type="button" class="ed2-lead" aria-label="${escapeAttr(lead.name)}" title="${escapeAttr(lead.name)}">${cardIcoHTML(lead, true)}</button>` : ''}${marks}`;
  const top = document.getElementById('ed2Head'); if(top) top.innerHTML = marks;
  const b = box.querySelector('.ed2-lead'); if(b) b.onclick = ()=> openLoadoutPicker('leader');
}
function genDeckId(){ return genUUID(); }
function deckLeaderIdOf(d){ let ld = null; try{ ld = d && d.leaderId && getCardDefs()[d.leaderId]; }catch(e){} return ld && !(!ld.cardType || ld.cardType === 'unit') ? DECK_DEFAULT_LEADER_ID : ((d && d.leaderId) || DECK_DEFAULT_LEADER_ID); }
function restoreMainDeck(){ if(mainDeckId && activeDeckId !== mainDeckId && myDecks.find(d=> d.id===mainDeckId)) switchActiveDeck(mainDeckId); }
function loadHero(){ try{ const h = JSON.parse(localStorage.getItem(HERO_KEY)||'null'); if(h && HERO_PEOPLES[h.people]) return heroXpMigrate(Object.assign({xp:0, alloc:{atk:0,hp:0,speed:0}, picks:{}, materia:{}, battles:0, wins:0}, h)); }catch(e){} return null; }
function heroRarityForLevel(L){ let r = 'common'; HERO_RARITY_STEPS.forEach(([at, k])=>{ if(L >= at) r = k; }); return r; }
function materiaStore(){
  if(!myMateria){ myMateria = {}; try{ if(typeof myHero!=='undefined' && myHero && myHero.materia) Object.assign(myMateria, myHero.materia); }catch(e){} saveMateria(); }
  return myMateria;
}
function gemEnchant(k){ const p = gemParts(k).filter(x=> ENCHANTS[x]); if(!p.length) return null;
  const o = {atk:0, hp:0}; p.forEach(x=>{ const e = ENCHANTS[x]; o.atk += e.atk || 0; o.hp += e.hp || 0; if(e.fx) o.fx = Object.assign({}, o.fx || {}, e.fx); }); return o; }
function migrateEnchantsToSockets(){
  let done = false; try{ done = localStorage.getItem(SOCKETS_MIGRATED_KEY) === '1'; }catch(e){}
  if(done) return 0; let moved = 0;
  Object.keys(myCardEnchants || {}).forEach(id=>{ const kind = myCardEnchants[id]; if(!ENCHANTS[kind]) return;
    let d = null; try{ d = (typeof copyBaseDef === 'function' && copyBaseDef(id)) || getCardDefs()[id]; }catch(e){ d = null; }
    const a = myCardCopies[id] || [], i = a.length ? bestCopyIdx(id) : -1, c = i >= 0 ? a[i] : null;
    if(d && cardHasSocket(d) && c && c.uid && !copySocketGem(id, c.uid)){ (myCardSockets[id] = myCardSockets[id] || {})[c.uid] = kind; moved++; }
    else { const st = materiaStore(); st[kind] = (st[kind]||0) + 1; saveMateria(); } });
  myCardEnchants = {}; saveCardEnchants(); saveCardSockets();
  try{ localStorage.setItem(SOCKETS_MIGRATED_KEY, '1'); }catch(e){}
  return moved;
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
function expeditionSaveChanged(k){ try{ const f = typeof SYNC3_RELOAD !== 'undefined' && SYNC3_RELOAD[k]; if(f) f(); }catch(e){}   try{ if(k === EXP_SAVE_KEY && typeof expeditionOnSaveChanged === 'function') expeditionOnSaveChanged(); }catch(e){} }
function sf1Device(){ let d = null; try{ d = localStorage.getItem(SF1_DEVICE_KEY); }catch(e){} if(!d){ d = sf1DeviceMem = sf1DeviceMem || Math.random().toString(36).slice(2, 8); try{ localStorage.setItem(SF1_DEVICE_KEY, d); }catch(e){} } return d; }
function sf1Merge(row, last, k, ours){
  const here = progressSnapshot(), gems = ['bramblewood_card_sockets_v1', 'bramblewood_materia_v1'], pr = v=> typeof v === 'string' ? sf1Print(v) : '', stuck = {}, gone = ours && !!last && !last.k; let got = false;
  PROGRESS_KEYS.forEach(n=>{ if(PROGRESS_MERGE_KEYS[n] || n === gems[1]) return;
    const u = n === gems[0] ? gems : [n], H = u.map(x=> pr(here[x])).join(), R = u.map(x=> pr(row[x])).join(), K = k && u.every(x=> x in k) ? u.map(x=> k[x]).join() : null, none = u.map(()=> '').join();
    const quests = n === 'bramblewood_quests_v1' && H && R && H !== R;
    if(quests && last && (K === null || (H !== K && R !== K))){ try{ const q = questsJoin(here[n], row[n]); if(q !== here[n]){ localStorage.setItem(n, q); got = true; } }catch(e){} return; }
    if(H === R || (quests && !last ? false : K !== null ? H !== K && (R === K || ours) : H === none ? gone : ours || R === none)) return;
    u.forEach(x=>{ try{ if(typeof row[x] === 'string') localStorage.setItem(x, row[x]); else localStorage.removeItem(x); got = true; expeditionSaveChanged(x); }catch(e){ stuck[x] = pr(here[x]); } }); });
  return {stuck, got};
}
function rel3CloseOnTabChange(){
  try{ if(window.StoryUI && StoryUI.dismiss) StoryUI.dismiss('tab'); }catch(e){}
  storyClearDock();
  document.querySelectorAll('.speech-bubble').forEach(b=> b.remove()); try{ bubbleFollowers.clear(); }catch(e){}
  document.querySelectorAll('.fxg-title-stage').forEach(e=> e.remove()); mapTitleHoldUntil = 0; mapTitleDue = false;
  const sw = document.getElementById('deckSwapOverlay'); if(sw && sw.querySelector('#dsKeep')) sw.remove();
}
function stackFree(el, b, free){
  const ctl = [...document.querySelectorAll('button, a[href], input, select, [role="button"], .card-tile, .al-page'  )].filter(c=> !c.closest('.dialogue-dock, .toast-host, .signin-banner, [inert]'   + (free || ''))).map(c=> [c, c.getBoundingClientRect()]).filter(([c, r])=>{ if(!(r.width && r.height && r.right > b.left && r.left < b.right && r.bottom > 0 && r.top < innerHeight)) return false;
    const h = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2); return !h || c.contains(h) || h.contains(c) || !!h.closest('.dialogue-dock, .toast-host, .signin-banner'); }).map(x=> x[1]);
  for(let y = b.top, i = 0; y >= 0; i++){ const hit = ctl.filter(r=> r.top < y + b.height && r.bottom > y); if(!hit.length) return y; y = i ? Math.min(...hit.map(r=> r.top)) - b.height - 4 : innerHeight - b.height - 4; }
  return null;
}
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
function storyGuideArrive(map, o){
  try{ if(!map || !loadTutorialDone() || s1lRun) return; const n = map.sub ? null : mapNumberOf(map.id);
    { const f0 = loadDialogueFlags(); if(f0['tw:pending'] && !f0['seen:training_wheels_off'] && (loadConquestProgress().completed || []).some(x=> x.startsWith('m1:'))) setDialogueFlag('seen:training_wheels_off', true);
      else if(f0['tw:pending'] && !f0['seen:training_wheels_off'] && !dialoguesPending.has('training_wheels_off')){
        s1lWhenFree(map).then(ok=>{ if(ok) playDialogue('training_wheels_off', {stage:true, once:true}); }); return; } }
    if(n === 0 && !(o && o.now) && !loadDialogueFlags()['seen:outskirts_reveal']) return;
    if(!(o && o.now) && storyTwoArrive(map)) return;
    const fl = loadDialogueFlags(), rows = S1L.filter(r=> s1lAt(r, map) && !fl['s1l:' + r[0]] && (r[2] === 'arr' || (r[2] === 'clr' && s1lEnderDone(map) && !storyTwoHere(map.id))));
    return rows.length ? s1lPlay(map, rows, o) : null; }catch(e){ return null; }
}
function saveUnlocks(u){ try{ localStorage.setItem(UNLOCKS_KEY, JSON.stringify(u)); }catch(e){} }
function spotAfterRaw(spot){ try{ return decorAfter(spot.map, '~spot:' + spot.key, spot.after); }catch(e){ return spot.after; } }
function migrateFeatureUnlocks(){
  const u = {unlocked:{}, migrated: Date.now(), sched1012: Date.now()};
  if(loadTutorialDone()){ const pr = loadConquestProgress(); FEATURE_SPOTS.forEach(sp=>{ if(spotAvailable(sp, pr)) u.unlocked[sp.key] = true; }); }
  saveUnlocks(u);
  return u;
}
function pl2SpotHidden(sp){ return !!(sp && sp.adminOnly && !(typeof adminModeEnabled !== 'undefined' && adminModeEnabled)); }
function unlockFeature(key){ const u = loadUnlocks() || {unlocked:{}}; u.unlocked[key] = true; saveUnlocks(u); try{ nav3Sync(); }catch(e){} }
function decorGateNote(map, key, fallback){
  if(!decorEditing()) return '';
  const a0 = decorAfter(map.id, key, fallback), a = Array.isArray(a0) ? a0[a0.length - 1] : a0, n = a && map.nodes.find(x=> x.key === a);
  return n ? ` · appears after ${skirmishCode(map.id, a) || a} ${n.name}` : ' · always there';
}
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
function nodeShowcaseId(node){
  const defs = getCardDefs(), deck = (node && node.deck) || {};
  if(node && node.showcase && deck[node.showcase] && defs[node.showcase]) return node.showcase;
  if(node && node.tutShowcase && defs[node.tutShowcase]) return node.tutShowcase;
  if(node && node.mapShowcase && defs[node.mapShowcase]) return node.mapShowcase;
  const ids = Object.keys(deck).filter(id=> defs[id]);
  ids.sort((a,b)=> (RARITY_TIER_BANDS.indexOf(defs[b].rarity||'common') - RARITY_TIER_BANDS.indexOf(defs[a].rarity||'common')) || (((defs[b].attack||0) + (defs[b].health||0)*0.5) - ((defs[a].attack||0) + (defs[a].health||0)*0.5)));
  return ids[0] || null;
}
function leadersShownFor(node, mapId){
  if(!node || node.virtual || node.kind === 'tutorial') return [];
  const own = Array.isArray(node.leaders) || node.leaderId;
  if(!own && !LEADER_KINDS.includes(baseKind(node.kind || 'skirmish'))) return [];
  try{ const defs = getCardDefs(); return skirmishLeadersOf(node, mapId).filter(id=> defs[id]); }catch(e){ return []; }
}
function roadCurveFights(map){ return (map.nodes || []).filter(n=> n.deck && Object.keys(n.deck).length && n.kind !== 'tutorial' && !/raidboss|megaraid/.test(n.kind || '')); }
function mapDayNight(mid){ return MAP_DAYNIGHT[mid] || (mid ? 'cycle' : 'day'); }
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
function terrainFor(mapId, node){
  const map = CONQUEST_MAPS.find(m=> m.id === mapId); if(!map || !node) return null;
  const biome = MAP_BIOME_OF[mapId] || (map.parent && MAP_BIOME_OF[map.parent]); const b = biome && TERRAIN_BIOMES[biome]; if(!b) return null;
  return terrainObj(biome, terrainTierFor(map, node));
}
function fightSerial(){ try{ return Number(localStorage.getItem(FIGHT_SERIAL_KEY)) || 0; }catch(e){ return 0; } }
function fieldAsActive(key){ try{ const r = key && matchState && matchFieldRules(matchState), id = r && r[key + 'As']; return (id && FIELD_AS[id]) || null; }catch(e){ return null; } }
function fieldConditionRows(r, defs){
  r = r || {}; const rows = [], add = (key, icon, name, text, tip, short, codex)=>{ const row = {key, icon, name, text, tip, short: short || name}; if(codex) row.codex = codex; rows.push(row); return row; };
  if(volcanoRulesOn(r)){ const o = volcanoOddsOf(r, 2);
    const SH = {lavaTide:'Lava may flood a column', petrify:'A unit may turn to stone', eruption:'Eruptions, then comets'};
    VOLCANO_HAZARDS.forEach(h=>{ if(!(o[h.key] > 0)) return; const w = volcanoChanceWord(r, h.key); add(h.key, h.icon, `${h.name} · ${w}`, `${h.text(r)} Chance each round: ${w}.`, `Chance each round: ${w}`, `${SH[h.key]} (${w})`, h.codex); }); }
  else if(Number(r.eruption) > 0) add('eruption', '🔥', SCORCHED_NAME, scorchedGroundText(), '', TX('ui.fx-scorched-short'), TX('ui.fxx-scorched'));
  const wind = r.wind || ((r.sandstorm || r.glassStorm) ? 'windy' : null);
  const en20W = (Number(r.heavyWind) > 0 || Number(r.crosswind) > 0) ? ' ' + TX('ui.eng20-wind-codex') : '';
  if(r.tunnelWind) add('tunnelWind', '🌬️', TX('ui.b3-tunnel-wind'), TX('ui.b3-tunnel-wind-text'), '', TX('ui.b3-tunnel-wind-short'));
  else if(wind === 'gale') add('gale', '🌪️', 'Gale', WIND_TEXT.gale, '', WIND_SHORT.gale, WIND_CODEX.gale + en20W);
  else if(wind) add('wind', '🌬️', 'Windy', WIND_TEXT.windy, '', WIND_SHORT.windy, WIND_CODEX.windy + en20W);
  const darkCast = r.darkCast ? ' ' + TX('ui.field-dark-cast') : '';
  if(r.dark === 'absolute') add('dark', '⚫', 'Absolute darkness', DARK_LEVEL_TEXT.absolute, '', DARK_LEVEL_TEXT.absolute, DARK_CODEX_TEXT);
  else if(r.dark === 'pitch') add('dark', '🌑', DARK_LEVEL_NAME.pitch, DARK_LEVEL_TEXT.pitch, '', DARK_LEVEL_TEXT.pitch, DARK_CODEX_TEXT);
  else if(r.dark) add('dark', '🌘', DARK_LEVEL_NAME.dark, DARK_LEVEL_TEXT.dark + darkCast, '', DARK_LEVEL_TEXT.dark, DARK_CODEX_TEXT);
  if(r.cloudy) add('cloudy', '☁️', 'Cloudy', CLOUDY_TEXT, '', 'Clouds halve the day bonus');
  if(r.misty){ add('misty', '🌫️', 'Mist', MISTY_TEXT, '', MISTY_SHORT); rows[rows.length - 1].qTip = MISTY_Q_TIP; }
  if(r.phase === 'night') add('night', '🌙', 'Night', 'Night all match: Nocturnal units get their bonus. Night-blind units miss 1 attack in 2.', '', 'Always night');
  if(r.twilight) add('twilight', '🌆', 'Twilight', 'Day, Night, Day, Night, then Twilight. In Twilight, Nocturnal and Diurnal bonuses both apply.', '', 'Day, night, then twilight');
  if(r.permaTide) add('permaTide', '🌊', r.rapids ? 'River Rapids' : 'Perma-tide', r.rapids ? 'Always Flood: the Tide is in all match, and nothing can turn it.' : "Always Flooded. Tide effects can't change it.", '', r.rapids ? 'Always Flood' : 'Always Flooded');
  if(r.swampFever) add('swampFever', '🤢', 'Swamp Fever', TX('ui.fx-swamp-fever', {odds: r.swampFever === true || Number(r.swampFever) === 50 ? '1 in 2' : (Number(r.swampFever)||50) + '%'}), '', 'Units may catch Poison', TX('ui.fxx-swamp-fever'));
  if(r.freezing) add('freezing', '🧊', 'Freezing', 'Every unit arrives frozen (one freeze counter: +1 on its clock). Units that resist cold are spared.', '', 'Units arrive frozen');
  if(r.sandstorm === 'blind') add('sandstorm', '🌪️', TX('ui.c3-fx-sandstorm-blind-name'), TX('ui.c3-fx-sandstorm-blind'), '', TX('ui.c3-fx-sandstorm-blind-short'));
  else if(r.sandstorm) add('sandstorm', '🏜️', 'Sandstorm', 'Attacks at units miss 1 in 4, except from Dry units.', '', 'Attacks miss 1 in 4');
  if(r.highTide && !r.permaTide) add('highTide', '🌊', 'High Tide', 'Periodic High Tides.', '', 'Periodic High Tides');
  if(r.tide && !r.permaTide && !r.highTide){ const f = FIELD2.tide; add('tide', f.icon, f.name, f.text, '', f.short); }
  if(r.tideSpout) add('tideSpout', '⛲', 'Tide-spout', TIDESPOUT_TEXT, '', 'A spout pushes a column back');
  if(r.frostWait || r.frostCount || r.frostbite || (r.frostResist||[]).length){
    const n = Math.max(1, Number(r.frostCount)||1, Number(r.frostWait)||1);
    add('frost', '❄️', 'Frost', `Each round ${n > 1 ? n + ' random units' : 'one random unit'} on each side ${n > 1 ? 'get' : 'gets'} +1 Wait. Units weak to cold also take 1 damage.`, '', `Chills ${n} a side each round`);
    if((r.frostResist||[]).length){ const fr = rows[rows.length - 1]; fr.codex = `Their ${r.frostResist.join(', ')} units never feel it.`; }
    if(r.frostbite) add('frostbite', '🥶', 'Frostbite', `An enemy unit the frost chills gains +${r.frostbite}/+${r.frostbite}.`, '', `Chilled foes gain +${r.frostbite}/+${r.frostbite}`);
  }
  Object.keys(FIELD2).forEach(k=>{ if(k === 'tide' || !r[k]) return; if(k === 'undergrowth' && r.canopy) return; const f = FIELD2[k];
    if(k === 'fogOfWar' && r.fogPeek){ add(k, f.icon, TX('ui.fx-name-fog-peek'), TX('ui.fx-fog-peek'), '', TX('ui.fx-fog-peek-short'), f.codex); return; }
    if(k === 'funkySpores'){ const fn = Math.max(1, Number(r.funkySpores) || 1), fe = Math.max(1, Number(r.funkySporesEvery) || 2); add(k, f.icon, f.name, TX('ui.f3-funky', {n: fn, e: fe}), '', TX('ui.f3-funky-short', {e: fe}), f.codex).grade = fn; return; }
    if(k === 'icefall'){ const io = Number(r.icefall) > 0 ? Number(r.icefall) : 25; add(k, f.icon, f.name, TX('ui.f3-icefall', {n: io}), '', TX('ui.f3-icefall-short', {n: io})); return; }
    if(k === 'slippery'){ const so = slipPctOf(r.slippery); add(k, f.icon, f.name, TX('ui.sliptxt1-text', {n: so}), '', TX('ui.sliptxt1-short', {n: so}), f.codex); return; }
    const f3n = Math.round(Number(r[k + 'Count']) || 1), f3x = f3n > 1 ? ' ×' + f3n : '', f3t = f3n > 1 ? ' ' + TX('ui.f3-count', {n: f3n}) : '';
    if(k === 'thunderstorm' && (Number(r.thunderstorm) > 1 || f3x)){ const tn = Number(r.thunderstorm) > 1 ? Number(r.thunderstorm) : 1; add(k, f.icon, f.name, TX('ui.fx-thunderstorm', {n: tn}) + f3t, '', TX('ui.fx-thunderstorm-short', {n: tn}) + f3x, f.codex).grade = Math.max(tn, f3n); return; }
    if(f3x){ add(k, f.icon, f.name, f.text + f3t, '', f.short + f3x, f.codex).grade = f3n; return; }
    if(TF20_N[k]){ const tn = tf20RowN(k, r[k]); add(k, f.icon, f.name, TX(TF20_N[k][0], {n: tn}), '', TX(TF20_N[k][0] + '-short', {n: tn}), f.codex); return; }
    const n = Number(r[k]), dflt = {crushingDepths:1, hail:1}[k];
    if(dflt && n > 0 && n !== dflt){ add(k, f.icon, f.name, f.text.replace(dflt + ' water damage', n + ' water damage').replace(dflt + ' ice damage', n + ' ice damage'), '', f.short.replace(String(dflt), String(n)), f.codex); return; }
    add(k, f.icon, f.name, f.text, '', f.short, f.codex); });
  if(!r.ashy && r.ashyAfterEruption && volcanoRulesOn(r)) add('ashyAfter', FIELD2.ashy.icon, 'Ashy (after an Eruption)', ASHY_AFTER_TEXT, '', 'An Eruption leaves the ground Ashy', FIELD2.ashy.codex);
  if((r.phase === 'cycle' || r.phase === 'nightFirst') && (Number(r.phaseDay) > 0 || Number(r.phaseNight) > 0)){ const PL = Number(r.phaseLen) || 3, d = Number(r.phaseDay) || PL, n = Number(r.phaseNight) || PL;
    if(d !== n) add('volcanoGlow', '🌋', 'Volcano Glow', VOLCANO_GLOW_TEXT(d, n), '', `Day ${d} rounds, Night ${n}`); }
  if(r.bossSurge) add('bossSurge', '💢', 'Boss surge', `Their boss surges +${r.bossSurge.atk}/+${r.bossSurge.hp} when it's cast.`, '', `Their boss arrives +${r.bossSurge.atk}/+${r.bossSurge.hp}`);
  if(r.enemyOre) add('enemyOre', '⛏️', 'Deep mines', 'Their side digs the Stone and Metal it needs.', '', 'They dig Stone and Metal');
  if(r.boon && boonDefOf(r.boon)){ const row = add('boon', boonDefOf(r.boon).icon, boonName(r.boon), boonShortText(r.boon), '', boonName(r.boon)); row.selfish = r.boon; }
  if(r.bossGimmick && bossGimmickDefOf(r.bossGimmick)){ const id = r.bossGimmick; const row = add(bossGimmickRowKey(id), bossGimmickDefOf(id).icon, TX('ui.c11-' + id + '-name'), TX('ui.c11-' + id), TX('ui.c11-boss-tag'), TX('ui.c11-' + id + '-name')); row.bossGimmick = id; }
  fieldKindRows(r, defs).forEach(row=> rows.push(row));
  rows.forEach(row=>{ const id = r[row.key + 'As'], a = FIELD_AS[id]; if(!a) return; row.as = id; row.icon = a.icon; row.name = a.name; if(a.text) row.text = a.text; });
  rows.forEach(row=>{ if(row.key === 'gale') row.grade = 2; if(row.grade > 1) row.name = fieldGradeName(row.name, row.grade); });
  return rows;
}
function matchFieldUnrevealed(m){ return !!(m && m.conquestNode && fieldUnrevealedMap(m.conquestNode.mapId)); }
function matchFieldRules(m){ const r = matchFieldRulesBase(m);
  let cast = false; try{ cast = !!(m && !m.over && m.engine && m.engine.darkCastNow && m.engine.darkCastNow(m.players)); }catch(e){}
  return cast && !(r && r.dark) ? Object.assign({}, r || {}, {dark:'dark', darkCast:true}) : r; }
function res3FieldNewStore(){ try{ const o = JSON.parse(localStorage.getItem(RES3_FIELD_NEW_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } }
function bwDataReady(name){ return !BW_DATA_URLS[name] || !!BW_DATA_LOADED[name]; }
function bwWordsApply(){ const W = window.__BW_WORDS; Object.keys(W).forEach(k=> Object.keys(W[k]).forEach(id=>{ const d = CARD_DEFS_BASELINE[id]; if(d && d[k] == null) d[k] = W[k][id]; })); invalidateCardDefs(); }
function edNodeKindChipHTML(){ return ensureGroup("admin").then(()=> edNodeKindChipHTML.apply(this, arguments)); }
function matchUidOf(m){ if(!m) return null; if(!m.matchUid) m.matchUid = 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); return m.matchUid; }
function dbpAdvanceSortFn(){ return ensureGroup("admin").then(()=> dbpAdvanceSortFn.apply(this, arguments)); }
function mapPoolScope(mapId){ const sub = mpIsSub(mapId), top = mpTopOf(mapId); return {mapId, top, sub, ent: mpEntry(top)}; }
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
function pl1XpOnMap(m){ return !!m && !ARENA_FIGHT_MODES.has(m.mode); }
function res3InstallRankFlight(){ try{ if(window.FX && window.FX.E && window.FX.E.nodeRankEmblem !== res3RankEmblemFlight) window.FX.E.nodeRankEmblem = res3RankEmblemFlight; }catch(e){} }
function soonCheckMilestones(){
  if(typeof window === 'undefined') return;
  clearTimeout(milestoneCheckTimer);
  milestoneCheckTimer = setTimeout(()=>{ try{ checkXpMilestones(); }catch(e){} whenLate(()=>{ try{ dopaAchvCheck(); }catch(e){} });   }, 700);
}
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
function levelBadgeHTML(L){ const own = !L;
  L = L || playerLevelInfo(); if(own) ui25LastBadge = L;
  return `<div class="player-level" id="playerLevelBadge" title="${L.into} / ${L.need} XP to level ${L.level+1}">
    <span class="pl-num">⭐ Level ${L.level}</span><span class="pl-bar"><span style="width:${Math.round(L.into/L.need*100)}%"></span></span><span class="pl-xp">${L.into}/${L.need} XP</span></div>`;
}
function refreshQuestBadge(){
  const n = claimableQuestCount();
  document.querySelectorAll('#homeQuestsBtn .home-badge').forEach(b=> b.remove());
  if(n>0) document.querySelectorAll('#homeQuestsBtn').forEach(btn=>{ const s = document.createElement('span'); s.className = 'home-badge'; s.textContent = n; btn.appendChild(s); });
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
    engine.resumeAt(matchState.players, matchState.mode === 'tutorial' ? 0 : matchState.round, snap.tiles);
    if(rogueRng){ rogueRng.round(snap.round || 1, rogueRn); matchState._rogueRng = rogueRng; }
    if(snap.mode === 'raidOffline') raidResumeWire(matchState);
    if(matchState.mode === 'rogue' && matchState.rogue && matchState.rogue.v4) expeditionWatch(matchState);
    delete matchState.savedAt; delete matchState.tiles; delete matchState.coin; delete matchState.defsOverlay; if(engine.setCoin) engine.setCoin(snap.coin || ((snap.round || 1) % 2 === 0 ? 1 : 2));
    if(matchState.proFight || matchState.refDeck || (matchState.conquestNode && c13NodeIsAdminTest(matchState.conquestNode.mapId))) matchState.adminTest = true;
    lastBoardSig = {1:null, 2:null}; knownBoardUids = new Set();
    switchTab('play');
    if(matchState.raidFull && (matchState._alliesOpening || matchState._raidAlliesDue)){ const m = matchState, first = !!m._alliesOpening; m._raidAlliesDue = false; raidAlliesTurn(m, null, first); saveResumeSnapshot(); }
    showToast(TX('toast.picking-up-your-unfinished-match-where', {n: matchState.round}));
    return true;
  }catch(e){ console.error('[Bramblewood] resume failed', e); clearResumeSnapshot(); matchState = null; return false; }
}
function towerFloorDeck(f, defs){
  if(!defs && typeof CARD_DEFS_BASELINE === 'undefined') return {deck:{}, levels:{}, br:0, target: towerTargetBR(f)};
  defs = defs || CARD_DEFS_BASELINE;
  const target = towerTargetBR(f), p = (f - 1) / (TOWER_FLOORS - 1), boss = f % 10 === 0, lvGoal = 11 + 9 * p;
  const used = new Set(), deck = {}, pick = tier=>{ const pool = (TOWER_POOLS[tier] || []).filter(id=> defs[id] && !used.has(id)); if(!pool.length) return null;
    const id = pool[Math.floor(seededUnit(`tower:${f}${TOWER_RESEED[f] || ''}:${tier}:${used.size}`) * pool.length)]; used.add(id); return id; };
  const wantAvg = target / ratingLevelFactor(lvGoal, TOWER_LEVEL_CAP) / DECK_SIZE;
  let count = 0, wsum = 0;
  if(boss){ const id = pick('legendary'); if(id){ deck[id] = 1; count += 1; wsum += ratingWeightOf(defs[id]); } }
  const tiers = ['rare', 'veryrare', 'superrare', 'epic', 'heroic', 'unique'];
  while(count < 12){
    const k = Math.min(2, 12 - count);
    let best = null, bestErr = Infinity; tiers.forEach(t=>{ if(!(TOWER_POOLS[t] || []).some(id=> defs[id] && !used.has(id))) return; const w = RATING_WEIGHT[t], err = Math.abs((wsum + k*w) / (count + k) - wantAvg); if(err < bestErr){ bestErr = err; best = t; } });
    const id = best && pick(best); if(!id) break; deck[id] = k; count += k; wsum += k * ratingWeightOf(defs[id]);
  }
  if(towerNeedsLumber(deck, defs)){
    const ids = Object.keys(deck).filter(id=> !TOWER_POOLS.legendary.includes(id)).sort((a, b)=> ratingWeightOf(defs[a]) - ratingWeightOf(defs[b]) || ((defs[a].attack||0) + (defs[a].health||0)) - ((defs[b].attack||0) + (defs[b].health||0)) || a.localeCompare(b));
    const out = ids[0], w = out ? ratingWeightOf(defs[out]) : 0;
    const gen = TOWER_LUMBER_POOL.filter(id=> defs[id] && !deck[id]).sort((a, b)=> Math.abs(ratingWeightOf(defs[a]) - w) - Math.abs(ratingWeightOf(defs[b]) - w))[0];
    if(out && gen){ deck[gen] = 1; if(--deck[out] <= 0) delete deck[out]; used.add(gen); }
  }
  const at11 = ()=> towerDeckBR(deck, Object.fromEntries(Object.keys(deck).map(id=> [id, 11])), defs);
  for(let guard = 0; guard < 12 && at11() > target; guard++){
    const ids = Object.keys(deck).filter(id=> !TOWER_POOLS.legendary.includes(id)).sort((a, b)=> ratingWeightOf(defs[b]) - ratingWeightOf(defs[a])), hi = ids[0], lo = ids[ids.length - 1];
    if(hi === lo || ratingWeightOf(defs[hi]) === ratingWeightOf(defs[lo])) break;
    if(--deck[hi] <= 0) delete deck[hi]; deck[lo] += 1;
  }
  const levels = {}; Object.keys(deck).forEach(id=> levels[id] = Math.max(cardBaseLevel(defs[id]), Math.round(lvGoal)));
  for(let guard = 0; guard < 200; guard++){
    const cur = towerDeckBR(deck, levels, defs), diff = target - cur; if(diff === 0) break;
    let best = null, bestAbs = Math.abs(diff);
    Object.keys(deck).forEach(id=>{ [-1, 1].forEach(s=>{ const L = levels[id] + s; if(L < 11 || L > TOWER_LEVEL_CAP) return; levels[id] = L; const a = Math.abs(target - towerDeckBR(deck, levels, defs)); levels[id] -= s; if(a < bestAbs){ bestAbs = a; best = [id, s]; } }); });
    if(!best) break; levels[best[0]] += best[1];
  }
  return {deck, levels, br: towerDeckBR(deck, levels, defs), target};
}
function c13IsAdminMap(m){ const map = typeof m === 'string' ? C13_ADMIN_SUBMAPS.find(x=> x.id === m) : m; return !!(map && map.adminOnly); }
function c13NodeIsAdminTest(mapId){ return C13_ADMIN_SUBMAPS.some(m=> m.id === mapId); }
function ambushMap(){ try{ return mainConquestMaps()[AMBUSH_MAP_INDEX] || null; }catch(e){ return null; } }
function roadEnderKind(i){ if(i === 0) return 'skirmish'; if(i < 5) return 'elite'; if(i % 20 === 0) return 'worldboss'; if(i >= 50 && i % 10 === 0) return 'finalboss'; if(i % 5 === 0) return 'boss'; return 'miniboss'; }
function bossWordOf(node, mapId){
  if(!node || !(node.ender || node.kind === 'worldboss')) return '';
  const m = CONQUEST_MAPS.find(x=> mapId ? x.id === mapId : x.nodes && x.nodes.includes(node)) || (node.mapId && CONQUEST_MAPS.find(x=> x.id === node.mapId));
  const n = m && !m.endless && (!m.sub || node.kind === 'worldboss') ? mapNumberOf(m.id) : 0;
  return !n ? '' : n % 100 === 0 ? 'World Boss' : n % 20 === 0 ? 'Big boss' : n % 5 === 0 ? 'Boss' : 'Mini-boss';
}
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
function proNodeOf(mapId, e, ent){
  const ck = mapId + ':' + e.id; let n = e.skirm ? null : PRO_NODE_CACHE.get(ck); if(n) return n;
  const f = (ent && ent.field) || {}, rules = Object.assign({}, f.rules || {}), ai = CPU_AI_KEYS[((PRO_SKIRMISHES.rule || {}).ai != null ? PRO_SKIRMISHES.rule.ai : 1)] || 'smart';
  let lv = e.level != null ? e.level : 1; { const late = proLateSideLevel(mapId); if(late != null && late > lv) lv = late; }
  const pend = e.skirm && skirmPending && skirmPending.key === e.id ? skirmPending.pick
    : (e.skirm && skirmDraw && skirmDraw.key === e.id ? skirmDraw.enemy : null);
  n = {key: e.id, kind: 'skirmish', name: e.name || e.id, icon: e.weak ? '🌱' : '🏆', pro: true, skirm: !!e.skirm, weak: !!e.weak  , deck: Object.assign({}, pend ? pend.deck : (e.deck || {})), enemyLevel: lv,
    leaders: (e.leaders || []).slice(), ai, rules, requires: [], flavor: ''};
  if((e.leaders || [])[0]) n.showcase = e.leaders[0];
  if(e.skirm){ const sc = skirmMapShowcase(mapId); if(sc) n.mapShowcase = sc; }
  NODE_MAP_HINT.set(n, mapId);
  if(f.terrain) rules.terrain = terrainObj(f.terrain.biome, f.terrain.tier) || false;
  else { try{ if(fightRules(mapId, n).terrain) rules.terrain = false; }catch(err){} }
  if(!e.skirm) PRO_NODE_CACHE.set(ck, n); return n;
}
function refDefaultSet(){ const ids = refSetIds(); return ids.find(id=> (REF_DECK_SETS[id] || {}).perMap) || 'map'; }
function refPlayToggleHTML(){ return ensureGroup("admin").then(()=> refPlayToggleHTML.apply(this, arguments)); }
function proDeepLinkKey(hash){ const m = /(?:^#|&)pro=([^&]+)/.exec(hash == null ? ((typeof location !== 'undefined' && location.hash) || '') : hash); try{ return m ? decodeURIComponent(m[1]) : null; }catch(e){ return null; } }
function mapTrailPositions(map, raw){
  const dp = mapTrailDepths(map), bi = map.nodes.indexOf(mapBossNode(map)), out = raw.slice();
  const ids = dp.map((d, i)=> d >= 0 && i !== bi ? i : -1).filter(i=> i >= 0), at = {}; ids.forEach((i, k)=>{ at[i] = k; }); if(bi >= 0) at[bi] = -1;
  const links = []; map.nodes.forEach((nd, i)=>{ (Array.isArray(nd.requires) ? nd.requires : i > 0 ? [map.nodes[i-1].key] : []).forEach(k=>{ const j = map.nodes.findIndex(x=> x.key === k); if(at[i] != null && at[j] != null) links.push([at[j], at[i]]); }); });
  trailBox = mapTrailBox(bi >= 0);
  const key = [map.id, trailBox, bi, links].join('|');
  if(!TRAIL_CACHE.has(key)) TRAIL_CACHE.set(key, trailPath(ids, links, dp, trailBox, hashStr('road:' + map.id)));
  TRAIL_CACHE.get(key).forEach((p, k)=>{ out[ids[k]] = Object.assign({}, raw[ids[k]], p); });
  if(bi >= 0) out[bi] = Object.assign({}, raw[bi], {x: 50, y: 0});
  const taken = out.filter((p, i)=> dp[i] >= 0 && i !== bi), far = p=> Math.min(100, ...taken.map(q=> Math.hypot(p.x - q.x, (p.y - q.y) * .8)));
  map.nodes.forEach((n, i)=>{ if(dp[i] >= 0 || n.ambush || n.kind === 'tutorial') return;
    let at = out[i]; if(far(at) < 18) [12, 32, 52, 72, 88].forEach(y=> [11, 24, 37, 50, 63, 76, 89].forEach(x=>{ if(far({x, y}) > far(at)) at = {x, y}; }));
    out[i] = Object.assign({}, raw[i], {x: at.x, y: at.y}); taken.push(out[i]); });
  return ambushOnRoad(map, out);
}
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
function dungeonsTabOpen(){ try{ return dungeonsAdminView() || gdPlayerOpen(); }catch(e){ return false; } }
function gdFullPaysLeft(){ let s = null; try{ s = JSON.parse(localStorage.getItem(GD_PAY_DAY_KEY) || 'null'); }catch(e){} return Math.max(0, GD_FULL_PAY_PER_DAY - (s && s.day === localDayKey() ? s.n | 0 : 0)); }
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
function noteGainedForSwap(id, source){
  try{
    if(SWAP_SKIP_SOURCES.has(source) || adminModeEnabled) return;
    if(swapOffersShown() >= SWAP_OFFERS_MAX || !swapTutorialDone()) return;
    if(!dominatedDeckCard(id)) return;
    queueDeckSwap({id, natural:true, strict:true});
  }catch(e){}
}
function maybeOfferDeckSwap(){
  if(pendingDeckSwap && pendingDeckSwap.length && !(typeof matchState !== 'undefined' && matchState) && (mapTitleHold() || document.querySelector('.way-scene, .pz-screen, .cos2-reveal, .fxv-chest'  )  )){ setTimeout(maybeOfferDeckSwap, 400); return; }
  if(!pendingDeckSwap || !pendingDeckSwap.length || (typeof matchState !== 'undefined' && matchState) || document.getElementById('deckSwapOverlay') || document.querySelector('.starter-step') || tutorialRewardPopPending) return;
  if(packRevealBusy()) return;
  const defs = getCardDefs(); let item = pendingDeckSwap.shift(); if(typeof item === 'string') item = {id:item};
  if(item.multi){ if(!openMultiDeckSwap(item)) setTimeout(maybeOfferDeckSwap, 50); return; }
  const id = item.id, d = defs[id]; if(!d){ maybeOfferDeckSwap(); return; }
  if((myDeckCounts[id]||0) > 0 && (myDeckCounts[id]||0) >= Math.min(maxCopiesForRarity(d.rarity), copiesOwned(id))){ setTimeout(maybeOfferDeckSwap, 50); return; }
  const sOpts = swapOptsFor(item);
  const out = item.forced ? weakestDeckCard(id, sOpts) : dominatedDeckCard(id); if(!out){ setTimeout(maybeOfferDeckSwap, 50); return; }
  const od = defs[out];
  if(!item.forced){
    if(swapOffersShown() >= SWAP_OFFERS_MAX || !swapTutorialDone() || (d.cost||0) > 0 && !pitchingUnlocked()){ setTimeout(maybeOfferDeckSwap, 50); return; }
    noteSwapOfferShown();
  }
  const pw = k=> (defs[k].attack||0) + (defs[k].health||0);
  const pitchOk = k=> !((defs[k].cost||0) > 0 && !pitchingUnlocked());
  const deckIds = Object.keys(myDeckCounts).filter(k=> myDeckCounts[k] > 0 && defs[k] && swapEligibleDef(defs[k]));
  const inList = [id].concat(item.forced ? [] : Object.keys(myCardCopies || {}).filter(k=> k !== id && copiesOwned(k) > 0 && !(myDeckCounts[k] > 0) && defs[k] && swapEligibleDef(defs[k]) && pitchOk(k) && !pl1SwapNeverOffer(k, defs) && deckIds.some(o=> swapOutAllowed(o, k) && swapClearlyBetter(defs[k], defs[o])))
    .sort((a, b)=> pw(b) - pw(a) || (defs[a].cost||0) - (defs[b].cost||0) || a.localeCompare(b)).slice(0, 2));
  const outListFor = inId=>{ const o2 = inId === id ? sOpts : null, rec = inId === id ? out : (dominatedDeckCard(inId) || weakestDeckCard(inId, o2));
    const rest = deckIds.filter(k=> k !== inId && k !== rec && swapOutAllowed(k, inId) && swapClearlyBetter(defs[inId], defs[k], o2))
    return (rec ? [rec] : []).concat(rest).slice(0, 3); };
  let inSel = id, outList = outListFor(id), outSel = out;
  const whyFor = (dIn, dOut)=> item.teach && dIn.id === id ? (item.teach === 'lumber' ? TX('ui.swap-teach-lumber') : (TEACH_SAY[item.teach] || '')) : '';
  const colHTML = (side, list, sel)=>{ const many = list.length > 1;
    return `<div class="ds2-col is-${side}" data-col="${side}"><div class="ds2-col-h">${side === 'out' ? 'Your deck' : 'Not in your deck'}</div>
      <div class="ds2-pick">${many ? `<button type="button" class="ds2-nav" data-nav="${side}" data-dir="-1" aria-label="${side === 'out' ? 'Previous deck card' : 'Previous card'}">‹</button>` : ''}<div class="ds2-${side === 'out' ? 'old' : 'new'}">${cardTileHTML(defs[sel], {inPlay:true})}</div>${many ? `<button type="button" class="ds2-nav" data-nav="${side}" data-dir="1" aria-label="${side === 'out' ? 'Next deck card' : 'Next card'}">›</button>` : ''}</div>
      ${many ? `<div class="ds2-thumbs">${list.map((k, i)=> `<button type="button" class="ds2-thumb ${k === sel ? 'is-on' : ''}" data-pick="${side}" data-id="${escapeAttr(k)}" aria-label="${escapeAttr(defs[k].name)}" aria-pressed="${k === sel}"${k === sel ? ' aria-disabled="true"' : ''}>${cardTileHTML(defs[k], {inPlay:true})}</button>`).join('')}</div>` : ''}</div>`; };
  const sayHTML = ()=> `<b>${item.teach && inSel === id ? 'New card!' : inSel === id ? TX('ui.rw4-swap-good') : 'Your pick!'}</b> ${escapeHtml(TX('ui.fx4-swap-q', {out: defs[outSel].name, in: defs[inSel].name}))}${whyFor(defs[inSel], defs[outSel]) ? `<br><span>${escapeHtml(whyFor(defs[inSel], defs[outSel]))}</span>` : ''}`;
  const ov = document.createElement('div'); ov.id = 'deckSwapOverlay'; ov.className = 'ds2-overlay';
  ov.innerHTML = `<div class="ds2" role="dialog" aria-modal="true" aria-label="Swap a card">
    <div class="ds2-stage">${colHTML('out', outList, outSel)}<span class="ds2-arrows" aria-hidden="true">⇄</span>${colHTML('in', inList, inSel)}</div>
    <p class="ds2-say">${sayHTML()}</p>
    <div class="ds2-actions">${item.forced ? '<button type="button" class="btn ghost small" id="dsCancel">Cancel</button>' : '<button type="button" class="btn ghost small" id="dsKeep" aria-label="Keep my deck">Keep<span class="ds2-lbl-x"> my deck</span></button>'}<button type="button" class="btn primary big" id="dsSwap">🔁 Swap</button></div></div>`;
  document.body.appendChild(ov);
  const redrawCol = side=>{ const col = ov.querySelector(`[data-col="${side}"]`); if(!col) return; col.outerHTML = side === 'out' ? colHTML('out', outList, outSel) : colHTML('in', inList, inSel); const say = ov.querySelector('.ds2-say'); if(say) say.innerHTML = sayHTML();
    const nc = ov.querySelector(`[data-col="${side}"] .ds2-${side === 'out' ? 'old' : 'new'}`); if(nc && hasGsap() && !reducedMotion()) gsap.fromTo(nc, {scale:.9, opacity:.4}, {scale:1, opacity:1, duration:.25, ease:'back.out(2)'}); };
  const choose = (side, k)=>{ if(ov.classList.contains('is-done')) return; if(k === (side === 'out' ? outSel : inSel)) return ds2Here(ov, side);
    if(side === 'out'){ if(!outList.includes(k) || k === outSel) return; outSel = k; redrawCol('out'); }
    else { if(!inList.includes(k) || k === inSel) return; inSel = k; outList = outListFor(inSel); if(!outList.includes(outSel)) outSel = outList[0]; redrawCol('in'); redrawCol('out'); }
    try{ SoundKit.quick && SoundKit.quick(); }catch(e){} };
  ov.addEventListener('click', e=>{ const nv = e.target.closest('[data-nav]'); if(nv){ const side = nv.dataset.nav, list = side === 'out' ? outList : inList, cur = side === 'out' ? outSel : inSel; choose(side, list[(list.indexOf(cur) + (+nv.dataset.dir) + list.length) % list.length]); return; }
    const pk = e.target.closest('[data-pick]'); if(pk) choose(pk.dataset.pick, pk.dataset.id); });
  const close = ()=>{ ov.classList.add('is-out'); if(item.forced) setDialogueFlag(SWAP_TUTORIAL_FLAG, true); setTimeout(()=>{ ov.remove(); setTimeout(maybeOfferDeckSwap, 300); }, reducedMotion() ? 60 : 240); };
  const keep = ov.querySelector('#dsKeep'); if(keep) keep.onclick = ()=>{ pendingDeckSwap = pendingDeckSwap.filter(x=> x.forced || x.multi);   try{ localStorage.setItem(SWAP_DECLINES_KEY, String((+localStorage.getItem(SWAP_DECLINES_KEY) || 0) + 1)); }catch(e){} close(); };
  const cancel = ov.querySelector('#dsCancel'); if(cancel) cancel.onclick = ()=>{ cancel.disabled = true; close(); };
  ov.addEventListener('keydown', e=>{ if(e.key === 'Escape'){ e.stopPropagation(); (keep || cancel) && (keep || cancel).click(); } });
  const sw = ov.querySelector('#dsSwap'); setTimeout(()=>{ try{ sw.focus(); }catch(e){} }, 60);
  sw.onclick = ()=>{ sw.disabled = true; if(keep) keep.disabled = true; if(cancel) cancel.disabled = true; ov.classList.add('is-done');
    const tIn = inSel, tOut = outSel, dIn = defs[tIn], dOut = defs[tOut];
    myDeckCounts[tOut] -= 1; if(myDeckCounts[tOut] <= 0) delete myDeckCounts[tOut]; myDeckCounts[tIn] = (myDeckCounts[tIn]||0) + 1; saveMyDeck(); pl1NoteSwappedOut(tOut);
    try{ SoundKit.draw && SoundKit.draw(); }catch(e){}
    ov.querySelector('.ds2-stage').classList.add('is-swapped');
    ds2CrossSwap(ov);
    { const say = ov.querySelector('.ds2-say'); if(say) say.innerHTML = '<b class="ds2-nice">Nice!</b>'; }
    const rm = reducedMotion();
    setTimeout(()=> ov.classList.add('is-happy'), rm ? 0 : 420);
    setTimeout(()=>{ try{ showToast(TX('toast.is-in-your-deck-in-place', {name: dIn.name, name2: dOut.name}), 'ok'); }catch(e){} close(); }, rm ? 200 : 1000); };
}
function mapStopFaceHTML(map, node, progress, done){
  let id = null; const tick = done ? '<i class="map-node-tick" aria-hidden="true">✓</i>' : '';
  try{ if(!node.tower && !map.endless && (conquestDeckRevealed(map, node, progress) || leadersShownFor(node, map.id).length)) id = skirmishLeadersOf(node, map.id)[0] || nodeShowcaseId(node); }catch(e){}
  const d = id && getCardDefs()[id];
  return d && d.art ? `<span class="map-node-ico map-node-face" data-leader="${escapeAttr(id)}">${cardIcoHTML(d, true)}</span>${tick}` : `<span class="map-node-ico">${node.icon}</span>${tick}`;
}
function mapBossHTML(map, progress, visibleFlags){
  const bn = mapBossNode(map); if(!bn) return '';
  const idx = map.nodes.indexOf(bn), ready = !!visibleFlags[idx], won = progress.completed.includes(conquestNodeId(map.id, bn.key));
  const lead = (()=>{ try{ return leadersShownFor(bn, map.id)[0] || null; }catch(e){ return null; } })(), d = lead && getCardDefs()[lead];
  const face = d && d.art ? cardIcoHTML(d, true) : `<span class="mb-emoji">${bn.icon || '👑'}</span>`;
  const name = escapeHtml(bn.name || ''), word = bossWordOf(bn, map.id) || 'Boss';
  return `<section class="map-boss ${ready ? 'is-ready' : 'is-locked'}${won ? ' is-won' : ''}" id="mapBoss" data-boss="${escapeAttr(bn.key)}"${ready ? ` role="button" tabindex="0" aria-label="${escapeAttr(TX('ui.uiux1d-ready', {name: bn.name || ''}))}"` : ` role="img" aria-label="${escapeAttr(TX('ui.uiux1d-locked'))}"`}>
    ${ready ? `<p class="mb-kicker">${escapeHtml(won ? _t(word) : TX('ui.ml1-unlocked', {word: _t(word)}))}</p><b class="mb-name">${name}</b>` : ''}
    <div class="mb-face">${face}<span class="mb-eyes" aria-hidden="true"><i></i><i></i></span><span class="mb-mist" aria-hidden="true"><b class="ml"></b><b class="mr"></b></span></div>
    ${ready ? '' : `<p class="mb-sub">${escapeHtml(TX('ui.uiux1d-locked'))}</p>`}</section>`;
}
function mapBossWire(map, body, fresh){
  const el = document.getElementById('mapBoss'); if(!el) return;
  const open = ()=>{ const bn = mapBossNode(map); if(bn){ conquestSelectedNodeKey = bn.key; rememberLastMap(map.id, bn.key); renderConquestSubTab(body); if(mapUsesSheet(map, bn) && !mapTrailOn(map)) openMapSheet(map, bn, body); } };
  if(el.classList.contains('is-ready')){ el.addEventListener('click', open); el.addEventListener('keydown', e=>{ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); open(); } }); }
  if(!el.classList.contains('is-ready') || el.classList.contains('is-won') || !fresh) return;
  let seen = {}; try{ seen = JSON.parse(localStorage.getItem(MAP_BOSS_SEEN_KEY) || '{}') || {}; }catch(e){}
  const calm = reducedMotion(), first = !seen[map.id]; let tries = 0;
  const go = ()=>{ if(!el.isConnected || currentTab !== 'play') return;
    if(mapBossBusy()){ if(dialoguesPending.size || (window.StoryUI && StoryUI.staging && StoryUI.staging()) || ++tries < 60) return setTimeout(go, 400); return; }
    if(first){ mapBossRevealRuns++; el.classList.add(calm ? 'reveal-fade' : 'reveal-mist'); mapBossMarkSeen(seen, map.id); } };
  setTimeout(go, 700);
}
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
function tutorialRewards2Cfg(){ const cfg = (typeof tutorialCfg!=='undefined' && tutorialCfg) || {}; return Object.assign({}, STARTER_CFG_DEFAULT.rewards2, cfg.rewards2 || {}); }
function pl1FsFlipHTML(d){ return `<div class="pl1-fsf">${detailCardHTML(d, {tile: cardTileHTML(d, {inPlay:true}), focus:false, alias:{spin:'pl1-fsf-in', front:'pl1-fsf-front', back:'pl1-fsf-back'}})}</div>`; }
function wireFactionShowcase(screen){
  if(!screen || screen.dataset.showcaseWired) return;
  screen.dataset.showcaseWired = '1';
  const defs = getCardDefs();
  const layer = document.createElement('div');
  layer.className = 'faction-showcase'; layer.setAttribute('aria-hidden','true');
  layer.innerHTML = Object.entries(FACTION_SHOWCASE).map(([key, f])=>{
    const chars = f.characters.map(id=> defs[id]).filter(d=> d && d.art);
    const cards = pl1FactionStartCards(key).map(id=> defs[id]).filter(Boolean);
    return `<div class="fs-panel fs-${f.dir<0?'left':'right'}" data-fs="${key}">
      <div class="fs-title">${escapeHtml(f.title)}</div><div class="fs-blurb">${escapeHtml(f.blurb)}</div>
      <div class="fs-chars">${chars.map((d,i)=> `<img class="fs-char fs-char-${i}" src="${d.art}" alt="" draggable="false">`).join('')}</div>
      <div class="fs-cards">${cards.map(d=> pl1FsFlipHTML(d)).join('')}</div></div>`;
  }).join('') + `<div class="fs-flash"></div>`;
  screen.appendChild(layer);
  pl1FactionCardCycle(screen, layer);
  const inner = screen.querySelector('.faction-inner'), bg = screen.querySelector('.entrance-bg'), bushes = screen.querySelector('.entrance-bushes');
  let current = null;
  const surge = (key)=>{
    if(window.innerWidth < 700) return;
    if(current===key) return; current = key;
    const f = key ? FACTION_SHOWCASE[key] : null, dir = f ? f.dir : 0;
    layer.querySelectorAll('.fs-panel').forEach(pn=> pn.classList.toggle('on', pn.dataset.fs===key));
    if(!hasGsap()) return;
    gsap.killTweensOf([inner, bg, bushes, screen]);
    layer.querySelectorAll('.fs-panel').forEach(pn=>{ if(pn.dataset.fs!==key){ gsap.killTweensOf(pn); gsap.to(pn, {opacity: 0, x: FACTION_SHOWCASE[pn.dataset.fs].dir*120, duration: .3, ease: 'power2.in'}); } });
    gsap.to(bg, {x: dir*-40, duration: .7, ease: 'expo.out', force3D:true});
    gsap.to(bushes, {x: dir*-110, duration: .8, ease: 'expo.out'});
    gsap.to(inner, {x: dir*24, rotation: dir*0.6, duration: .6, ease: 'expo.out'});
    if(!f) return;
    const panel = layer.querySelector(`[data-fs="${key}"]`);
    gsap.fromTo(panel, {x: dir*160, opacity: 0}, {x: 0, opacity: 1, duration: .55, ease: 'expo.out'});
    gsap.fromTo(panel.querySelectorAll('.fs-char'), {scale: .5, y: 40, opacity: 0}, {scale: 1, y: 0, opacity: 1, duration: .6, stagger: .08, ease: 'back.out(1.8)'});
    gsap.fromTo(panel.querySelectorAll('.fs-cards .pl1-fsf'), {y: 60, opacity: 0, rotation: dir*8}, {y: 0, opacity: 1, rotation: 0, duration: .5, stagger: .07, delay: .15, ease: 'power3.out'});
    gsap.fromTo(layer.querySelector('.fs-flash'), {opacity: .55}, {opacity: 0, duration: .5, ease: 'power2.out'});
    try{ if(SoundKit.siegeTone) SoundKit.siegeTone(); }catch(e){}
  };
  [['factionOtterBtn','otters'],['factionHummingbirdBtn','hummingbirds']].forEach(([id,key])=>{
    const b = document.getElementById(id); if(!b) return;
    b.addEventListener('mouseenter', ()=> surge(key));
    b.addEventListener('focus', ()=> surge(key));
    b.addEventListener('mouseleave', ()=> surge(null));
    b.addEventListener('blur', ()=> surge(null));
  });
}
function tutorialHatchlingIfAllZero(id){
  const d = copyBaseDef(id); if(!d || cardBaseLevel(d) <= 0 || topCopyLevel(id) > 0 || (myCardLevels[id] | 0) > cardBaseLevel(d)) return;
  if(myCardLevels[id] === cardBaseLevel(d)){ delete myCardLevels[id]; try{ saveCardLevels(); }catch(e){} }
  if(!hatchlingIds().has(id)){ hatchlingIds().add(id); saveHatchlings(); }
}
async function showNextEggChoice(){
  if(eggChoiceOpen || typeof document === 'undefined') return;
  if(eggChoiceBusy()){ scheduleEggChoice(3000); return; }
  const q = eggChoiceQueue(); let item = null;
  while(q.length && !item){ const x = q.shift(); if(x && (myCardCopies[x.id] || []).some(c=> c && c.uid === x.uid) && isEggChoiceDef(copyBaseDef(x.id))) item = x; }
  saveEggChoiceQueue(q); if(!item) return;
  eggChoiceOpen = true; let k = 'stay';
  try{ k = await eggChoiceDialog(item.id, item.uid); }catch(e){}
  const d = getCardDefs()[item.id] || {};
  if(k === 'hatch'){ const into = hatchEggCopy(item.id, item.uid);
    if(into){ try{ showToast(TX('ui.egg-choice-hatched', {name: d.name || item.id, adult: into.name}), 'ok'); SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){} try{ if(currentTab === 'codex') renderCodex(); else if(currentTab === 'deck') renderDeckSection(); }catch(e){}   } }
  else { try{ showToast(TX('ui.egg-choice-stayed', {name: d.name || item.id}), 'info'); }catch(e){} }
  eggChoiceOpen = false; if(eggChoiceQueue().length) scheduleEggChoice(600);
}
function fightPayRead(){ try{ const v = JSON.parse(localStorage.getItem(FIGHT_PAY_KEY) || 'null'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }catch(e){ return {}; } }
function roadFightHardness(node){
  const ROAD_HARD_KINDS = ['elite', 'champion', 'miniboss', 'subboss', 'dungeon'];
  const map = node && mapOfNode(node); if(!map) return null; const kind = node.kind || 'skirmish';
  if(/^(boss|finalboss|worldboss)$/.test(kind)) return 1;
  if(map.endless && !map.tower) return kind === 'miniboss' ? 1 : 0.5;
  const list = roadCurveFights(map), j = list.findIndex(n=> n === node || n.key === node.key);
  if(j >= 0 && (list[j].ender || j === list.length - 1) && (list.length > 1 || ROAD_HARD_KINDS.includes(baseKind(kind)))) return 1;
  const line = list.filter(n=> !ROAD_HARD_KINDS.includes(baseKind(n.kind || 'skirmish')) && !/boss/.test(n.kind || '')), p = line.findIndex(n=> n === node || n.key === node.key);
  const pos = p < 0 ? 0 : line.length > 1 ? 0.85 * p / (line.length - 1) : 0.85;
  return ROAD_HARD_KINDS.includes(baseKind(kind)) ? Math.max(0.9, pos) : pos;
}
function bossSplashFetch(mapId){ const m = CONQUEST_MAPS.find(x=> x.id === mapId), n = m && m.nodes.find(x=> BOSS_SPLASH[conquestNodeId(m.id, x.key)]); if(n && fxLevelSetting() !== 'none') bossSplashLoad(bossSplashOf(n, m.id)); }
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
function ui37FileEntry(top){ const b = ((MAP_PICKS_BASE || {}).maps || {})[top]; return b ? {yes: ui37Arr(b.yes), no: ui37Arr(b.no), t: {}, after: '', localAt: 0} : null; }
function ar1ApplyRow(mapId, r){
  const localAt = (ar1Local[mapId] && ar1Local[mapId].localAt) || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) ar1Publish(mapId); }, 4000); return; }
  if(r.deleted || !r.data) delete ar1Local[mapId]; else ar1Local[mapId] = {wants: Array.isArray(r.data.wants) ? r.data.wants : []};
  ar1Save(); try{ if(ar1Live) ar1Live.draw(); }catch(e){}
}
function ui38BuildConcepts(){ const o = {}; try{ Object.keys(UI38_PROS.maps || {}).forEach(mid=> (UI38_PROS.maps[mid].concepts || []).forEach(c=>{ if(c && c.id) o[c.id] = Object.assign({mapId: mid, mapNo: mapNumberOf(mid)}, c); })); }catch(e){}
  try{ MAP_SWAPS.maps.forEach(m=> m.add.forEach(x=>{ if(x.concept && !o[x.concept.id]) o[x.concept.id] = Object.assign({}, x.concept); })); }catch(e){}
  try{ const l1 = (typeof CLAUDE_NEW !== 'undefined' && CLAUDE_NEW && CLAUDE_NEW.list1) || {}; Object.keys(l1).forEach(mid=> ((l1[mid] || {}).concepts || []).forEach(c=>{ if(c && c.id && !o[c.id]) o[c.id] = Object.assign({mapId: mid, mapNo: mapNumberOf(mid)}, c); })); }catch(e){}
  return o; }
function flairLairMap(map){ return !!(map && map.finalBoss === true); }
function sbAttackOf(){ return ensureGroup("admin").then(()=> sbAttackOf.apply(this, arguments)); }
function ceBudgetHTML(){ return ensureGroup("admin").then(()=> ceBudgetHTML.apply(this, arguments)); }
function packsetSave(){ try{ localStorage.setItem(PACKSET_KEY, JSON.stringify(packsetState)); }catch(e){} }
function legacyDeckLooks(counts){
  const o = {};
  Object.keys(counts || {}).forEach(id=>{ const n = counts[id] | 0; if(n <= 0) return; const l = {};
    const sh = Math.min(n, shinyCopiesOwned(id)); if(sh) l.shiny = sh;
    let sk = null; try{ sk = window.UnitFX && UnitFX.equippedSkin(id); }catch(e){} if(sk && n - sh > 0) l['skin:' + sk] = 1;
    if(Object.keys(l).length) o[id] = l; });
  return o;
}
function cardLookOf(m, uid, defId){
  if(!m || uid == null || !defId || !lookModeOk(m)) return '';
  m.cardLooks = m.cardLooks || {}; const k = String(uid), had = m.cardLooks[k];
  if(had && had.d === defId) return had.l || '';
  const used = {}; Object.values(m.cardLooks).forEach(x=>{ if(x && x.d === defId && x.l) used[x.l] = (used[x.l]||0) + 1; });
  const l = deckLooksFor(defId, m.myDeckCountsAtStart || myDeckCounts); let look = '';
  for(const key of Object.keys(l)){ if((used[key]||0) < l[key]){ look = key; break; } }
  m.cardLooks[k] = {d: defId, l: look}; return look;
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
function ribLayersOf(hq){ const mx = Math.max(0, Math.round((hq && hq.maxShield) || 0)); if(!(mx > 0)) return [];
  const L = ((hq.shieldLayers || []).map(n=> Math.max(0, Math.round(Number(n) || 0))).filter(n=> n > 0));
  return L.length && L.reduce((a, b)=> a + b, 0) === mx ? L : [mx]; }
function trcMenuClose(){ try{ document.querySelectorAll('.trc-pop').forEach(x=> x.remove()); const b = document.getElementById('trcMoreBtn'); if(b) b.setAttribute('aria-expanded', 'false'); }catch(e){} }
function boardMiniOn(){ if(BOARD_MINI_FLAG) return true; try{ return localStorage.getItem('bramblewood_board_mini_v1') === '1'; }catch(e){ return false; } }
function initiativeSideOf(m){ if(!m) return null; return firstPidOf(m) === 1 ? 'A' : 'B'; }
function fitBfDivider(){
  const bf = document.getElementById('battlefieldEl'), inner = document.getElementById('battlefieldInner'); if(!bf || !inner) return;
  const dv = inner.querySelector(':scope > .battlefield-divider'); if(!dv) return;
  const T = battlefieldLeanX + battlefieldPanX, S = Math.max(0.2, battlefieldScale || 1), W = inner.offsetWidth, L0 = inner.offsetLeft, BW = bf.clientWidth, pad = 10 + Math.ceil(Math.abs(battlefieldTilt || 0) * 5);
  const xAt = sx=> W/2 + (sx - L0 - W/2 - T)/S;
  const sxL = Math.max(pad, L0 + 10), sxR = Math.min(BW - pad, L0 + W - 10);
  const ml = Math.ceil(xAt(sxL)), mr = Math.ceil(W - xAt(sxR));
  dv.style.marginLeft = ml + 'px'; dv.style.marginRight = mr + 'px';
}
function applyBattlefieldTransform(){
  const inner = document.getElementById('battlefieldInner');
  if(!inner) return;
  inner.style.transform = battlefieldTransformCSS();
}
function wireBattlefieldPan(){
  if(battlefieldPanWired) return;
  battlefieldPanWired = true;
  const THRESH = 8;
  let tracking = false, dragging = false, startX = 0, startPanX = 0;
  const getBattlefield = ()=> document.querySelector('.battlefield');
  const shouldIgnore = (target)=> !!(target.closest && target.closest('[draggable="true"], button, .discardzone, .skipzone, a, input, select, textarea'));
  function tryStart(target, clientX){
    const battlefield = getBattlefield();
    if(!battlefield || !battlefield.classList.contains('pannable')) return false;
    if(!battlefield.contains(target) || shouldIgnore(target)) return false;
    tracking = true; dragging = false; startX = clientX; startPanX = battlefieldPanX;
    return true;
  }
  function moveTo(clientX){
    if(!dragging){
      if(Math.abs(clientX-startX) < THRESH) return;
      dragging = true;
      cancelBattlefieldRecenter();
      const battlefield = getBattlefield();
      if(battlefield) battlefield.classList.add('panning');
      const inner = document.getElementById('battlefieldInner');
      if(inner) inner.style.transition = 'none';
    }
    battlefieldPanX = startPanX + (clientX-startX);
    applyBattlefieldTransform();
  }
  function finish(){
    if(!tracking) return;
    tracking = false;
    if(dragging){
      dragging = false;
      const battlefield = getBattlefield();
      if(battlefield) battlefield.classList.remove('panning');
      const inner = document.getElementById('battlefieldInner');
      if(inner) inner.style.transition = '';
      recenterBattlefieldPan();
    }
  }
  document.addEventListener('mousedown', e=>{ if(e.button===0) tryStart(e.target, e.clientX); });
  document.addEventListener('mousemove', e=>{ if(tracking) moveTo(e.clientX); });
  document.addEventListener('mouseup', ()=> finish());
  document.addEventListener('touchstart', e=>{
    if(!e.touches || !e.touches[0]) return;
    tryStart(e.target, e.touches[0].clientX);
  }, {passive:true});
  document.addEventListener('touchmove', e=>{
    if(!tracking || !e.touches || !e.touches[0]) return;
    moveTo(e.touches[0].clientX);
  }, {passive:true});
  document.addEventListener('touchend', ()=> finish());
  document.addEventListener('touchcancel', ()=> finish());
}
function boardAnimationsBusy(){
  try{
    if(inFlightFlipTimelines.some(t=> t && t.isActive && t.isActive())) return true;
    for(const t of enteringTimelines.values()) if(t && ((t.isActive && t.isActive()) || (t.paused && t.paused()))) return true;
  }catch(e){}
  return false;
}
function measureBoardLean(inner, containerWidth){
  const r = inner.getBoundingClientRect(); const mid = r.left + r.width/2;
  const cards = [...inner.querySelectorAll('.board-card[data-uid]')].filter(el=> !el.classList.contains('empty-slot') && !el.classList.contains('center-slot-empty') && !el.classList.contains('slot-target'));
  if(cards.length < 1) return null;
  let sum = 0, minX = Infinity, maxX = -Infinity;
  cards.forEach(el=>{ const b = el.getBoundingClientRect(); sum += (b.left + b.width/2) - mid; minX = Math.min(minX, b.left - mid); maxX = Math.max(maxX, b.right - mid); });
  const cw = cards[0].getBoundingClientRect().width, rs = getComputedStyle(cards[0].parentElement || inner), gp = parseFloat(rs.columnGap || rs.gap) || 0;
  return {c: sum/cards.length, minX, maxX, W: containerWidth || r.width, colW: cw + gp};
}
function mb2OccupiedSlots(m){
  let lo = Infinity, hi = -Infinity;
  const see = s=>{ s = +s; if(Number.isFinite(s)){ if(s < lo) lo = s; if(s > hi) hi = s; } };
  [1, 2].forEach(pid=>{ const pl = m && m.players && m.players[pid]; if(!pl) return;
    ['left', 'center', 'right'].forEach(k=> ((pl.row && pl.row[k]) || []).forEach(c=>{ if(c && Number.isInteger(c.slot)) see(c.slot); }));
    (pl.reserve || []).forEach(row=>{ if(row) Object.keys(row).forEach(sl=>{ if(row[sl]) see(sl); }); }); });
  return lo <= hi ? [lo, hi] : null;
}
function ui2UnitSpan(rowsList){
  let far = -1; (rowsList || []).forEach(rows=>{ if(rows) [...(rows.left||[]), ...(rows.center||[]), ...(rows.right||[])].forEach(c=>{ if(c && Number.isInteger(c.slot)) far = Math.max(far, Math.abs(c.slot)); }); });
  return far < 0 ? 1 : 2*far + 1;
}
function raidFightMineSync(){
  const m = matchState, bf = document.getElementById('battlefieldEl'); if(!bf) return;
  let c = bf.querySelector(':scope > .raid-fight-mine');
  if(!m || !m.raidFull || m.over || !m.raidDef || !RaidM || !m.players){ if(c) c.remove(); return; }
  const rank = raidFightRank(m), hq = m.players[2].hq, dealt = Math.max(0, (m.raidCastleStart || 0) - Math.max(0, hq.hp));
  const part = (m.raidDef.parts || []).find(p=> p.id === m.raidPart), dmg = RaidM.contributionFor(m.raidDef, dealt, hq.hp <= 0, part, rank);
  if(!c){ c = document.createElement('div'); c.className = 'raid-fight-mine'; c.setAttribute('role', 'status'); bf.appendChild(c); }
  c.innerHTML = `${rank ? `<span class="rank-hex rank-${escapeAttr(rank)}" aria-label="${escapeAttr(TX('results.raid-rank', {rank}))}"><i></i><b>${escapeHtml(rank)}</b></span>` : ''}<span class="rfm-dmg"><b>${Math.round(dmg).toLocaleString(raidLocale())}</b><small>${escapeHtml(TX('ui.raid2-damage'))}</small></span>`;
}
function deckHasEcclesia(m, pl){
  if(!pl) return false; if(pl._hasEcclesia !== undefined) return pl._hasEcclesia;
  const defs = getCardDefs(), isE = x=>{ const d = defs[x && (x.defId || x)]; return !!(d && (d.prayerReq > 0 || (d.effects && d.effects.prayer) || d.mechanicLine==='grace' || (d.archetypes||[]).includes('Ecclesia'))); };
  const any = (pl.deck||[]).some(isE) || (pl.hand||[]).some(isE) || (pl.graveyard||[]).some(isE) || (pl.exile||[]).some(isE) || ['left','center','right'].some(l=> (pl.row[l]||[]).some(isE));
  pl._hasEcclesia = any; return any;
}
function localPid(m){ return (m && m.mode==='liveRanked') ? (m.liveMySeat||1) : 1; }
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
function fightTreatmentKind(pid){ const m = matchState; if(!m || pid!==2 || m.mode!=='conquest' || !m.conquestNode) return ''; return nodeTreatmentKind((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || m.conquestNode); }
function ui23Unhealth(d){ return d && (d.subtype === 'undead' || (d.species || []).includes('Undead') || (d.effects || {}).undead  ) ? ' is-unhealth' : ''; }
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
function clipLightsToBoard(bf){
  bf = bf || document.getElementById('battlefieldEl'); if(!bf) return;
  const pools = bf.querySelectorAll('.board-card .unit-light, .board-card .fxb-pool'); if(!pools.length) return;
  const B = bf.getBoundingClientRect(); if(!B.width) return;
  const rad = parseFloat(getComputedStyle(bf).borderTopLeftRadius) || 0;
  const plan = [...pools].map(p=>{
    const R = p.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight; if(!R.width || !w || !h) return null;
    const sx = R.width / w, sy = R.height / h;
    const t = Math.max(0, (B.top - R.top) / sy), l = Math.max(0, (B.left - R.left) / sx), b = Math.max(0, (R.bottom - B.bottom) / sy), r = Math.max(0, (R.right - B.right) / sx);
    return [p, (t || l || b || r) ? `inset(${t.toFixed(1)}px ${r.toFixed(1)}px ${b.toFixed(1)}px ${l.toFixed(1)}px round ${(rad / sx).toFixed(1)}px)` : ''];
  });
  plan.forEach(x=>{ if(x && x[0].style.clipPath !== x[1]) x[0].style.clipPath = x[1]; });
}
function syncLeaderAfford(){ try{ const m = matchState, el = document.getElementById('leaderWidget'); if(!m || !el || !el.classList.contains('summonable')) return; el.classList.toggle('is-unaffordable', !m.engine.canPlay(m.players[myPidInMatch(m)], m.leaderDefId, null)); }catch(e){} }
function applyHandPreviewStats(m, me, strip){
  try{
    if(!m || !m.engine || !m.engine.previewPlayStats || m.over || !strip) return;
    const pid = viewerHandPid(m), defs = getCardDefs();
    strip.querySelectorAll('[data-handuid]').forEach(el=>{
      const uid = Number(el.getAttribute('data-handuid')), hc = me.hand.find(h=> h.uid === uid); if(!hc) return;
      const d = defs[hc.defId]; if(!d) return;
      const pa = Math.max(0, (d.attack|0) - (hc.consterned|0)), ph = Math.max(1, (d.health|0) - (hc.consterned|0));
      const pv = m.engine.previewPlayStats(m.players, pid, uid); if(!pv) return;
      const setNum = (sel, val, printed, kind)=>{ const sp = el.querySelector('.stats ' + sel); if(!sp || val === printed) return;
        const ic = sp.querySelector('i.sg'), icHTML = ic ? ic.outerHTML : '';
        sp.innerHTML = `${icHTML}<span class="sim-stat ${amendCls(val, kind === 'atk' ? d.attack : d.health)}">${val}</span>`;
        sp.title = TX(kind === 'atk' ? 'ui.ui4-sim-atk' : 'ui.ui4-sim-hp', {n: val, printed}); el.classList.add('has-sim'); };
      setNum('.atk', pv.atk, pa, 'atk'); setNum('.hp', pv.hp, ph, 'hp');
    });
  }catch(e){}
}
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
function dbgOn(){ return typeof cloudCardAdmin !== 'undefined' && cloudCardAdmin === true; }
function playAnimWatchdog(){
  if(typeof document === 'undefined' || !hasGsap()) return;
  const w = window.__bwPlayAnimWatchdog = window.__bwPlayAnimWatchdog || {runs: 0, fixed: 0, last: null};
  w.runs++;
  const now = performance.now();
  entranceBorn.forEach((b, uid)=>{
    const tl = b.tl;
    if(!tl || enteringTimelines.get(uid) !== tl){ entranceBorn.delete(uid); return; }
    const due = b.at + ((tl.delay() || 0) + tl.totalDuration()) * 1000 + PLAY_ANIM_GRACE_MS;
    if(now < due || tl.progress() >= 1) return;
    entranceBorn.delete(uid);
    try{ tl.progress(1); }catch(e){}
    try{ if(b.el && b.el.isConnected){ b.el.classList.remove('is-entering'); gsap.set(b.el, {opacity:1, x:0, y:0, rotate:0, scale:1}); } }catch(e){}
    enteringUids.delete(uid); if(enteringTimelines.get(uid) === tl) enteringTimelines.delete(uid);
    w.fixed++; w.last = {kind:'entrance', uid, lateMs: Math.round(now - due + PLAY_ANIM_GRACE_MS)};
  });
  handFlightDue.forEach((f, uid)=>{ if(now < f.due) return; handFlightDue.delete(uid); if(f.squash ? f.land() : handFlightsLive.has(uid) && (f.land(), true)){ w.fixed++; w.last = {kind: f.squash ? 'squash' : 'flight', uid}; } });
  document.querySelectorAll('.board-card[data-uid]').forEach(el=>{ if(el.style.visibility === 'hidden' && !handFlightsLive.has(String(el.getAttribute('data-uid')))){ el.style.visibility = ''; w.fixed++; w.last = {kind:'hidden', uid: el.getAttribute('data-uid')}; } });
  if(!handFlightsLive.size) document.querySelectorAll('.hand-flight-proxy').forEach(p=>{ p.remove(); w.fixed++; w.last = {kind:'proxy'}; });
  document.querySelectorAll('#battlefieldInner .board-card[data-uid] > .card-tile, #battlefieldInner .board-card[data-uid] > .float-body > .card-tile').forEach(t=>{
    const card = t.closest('.board-card'); if(!card || card.matches('.falling, .burning, .bleeding, .ghost-preview, .is-entering, .is-attacking')) { tileRestSeen.delete(t); return; }
    if(gsap.isTweening(t) || attackingUids.has(String(card.dataset.uid))){ tileRestSeen.delete(t); return; }
    let off = false; const st = t.style;
    if(!((st.transform && st.transform !== 'none') || st.scale || st.translate || st.rotate)){ tileRestSeen.delete(t); return; }
    try{ const sx = +gsap.getProperty(t, 'scaleX'), sy = +gsap.getProperty(t, 'scaleY'), x = +gsap.getProperty(t, 'x') || 0, y = +gsap.getProperty(t, 'y') || 0, r = +gsap.getProperty(t, 'rotation') || 0;
      off = Math.abs(sx - 1) > 0.01 || Math.abs(sy - 1) > 0.01 || Math.abs(x) > 1 || Math.abs(y) > 1 || Math.abs(r) > 0.5; }catch(e){}
    if(!off){ tileRestSeen.delete(t); return; }
    const n = (tileRestSeen.get(t) || 0) + 1; tileRestSeen.set(t, n); if(n < 2) return;
    tileRestSeen.delete(t);
    gsap.to(t, {scaleX:1, scaleY:1, x:0, y:0, rotation:0, duration:.18, ease:'power2.out', clearProps:'transform,scale,translate,rotate'});
    w.fixed++; w.last = {kind:'face', uid: card.dataset.uid};
  });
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
  const tile = card && (card.querySelector('.card-tile, .mat-tile') || card); if(!tile || !tile.isConnected) return null;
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
function fieldEffectCardHTML(m){
  const id = fieldEffectOf(m), f = id && m.engine.getField(); if(!f) return '';
  const left = f.rounds != null ? ` · ${f.rounds} ${f.rounds===1 ? 'round' : 'rounds'} left` : '';
  const fr0 = matchFieldRules(m) || {}; if(id === 'fog' && Number(fr0.fogOdds) > 0) f.text = TX('ui.f3-fog-odds', {n: Number(fr0.fogOdds)});
  f.name = fieldGradeName(f.name, weatherGradeOf(id, fr0));
  const def = {id:'__field', name: f.name, icon: f.icon, art: fieldArtOf(FIELD_EFFECT_ART_KEY[id]), rarity:'common', field:{label: f.rounds != null ? `🌐 ${f.rounds} left` : '🌐 Field', title: f.text}};
  return matchFieldTileHTML(def, `field-weather env-card field-${id}`, `tabindex="0" data-fieldhover="1" aria-label="${escapeAttr('Field effect, ' + f.name + ': ' + f.text + left)}"`,
    `<div class="env-ribbon" aria-hidden="true">Environment</div>` + (FIELD_EVERY_ROUND.has(id) ? `<span class="env-pip" aria-label="Acts every round">⏱</span>` : ''));
}
function tideSceneSet(m, k){
  if(!m || !TIDE_SCENE_Y[k]) return; const cur = m._tideScene; if(cur && cur.k === k) return;
  m._tideScene = {k, from: cur ? cur.k : 'none', at: cur ? Date.now() : 0, tilt: tideRiseTilt()};
}
function suddenDeathSky(m){
  return !!(m && !m.over && m.round >= SUDDEN_DEATH_ROUND && m.mode!=='tutorial' && !m.coop   && !(m.raidRoundCap && m.raidRoundCap <= SUDDEN_DEATH_ROUND));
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
function conquestMapCleared(mapId){
  try{ const map = CONQUEST_MAPS.find(m=>m.id===mapId); if(!map) return false; const p = loadConquestProgress();
    const fights = map.nodes.filter(n=> baseKind(n.kind||'')!=='raidboss' && n.kind!=='tutorial' && !(n.chance > 0) && !n.secret && !n.ambush  );
    return fights.length > 0 && fights.every(n=> p.completed.includes(conquestNodeId(map.id, n.key))); }catch(e){ return false; }
}
function loot1Roll(m, events, rnd){
  if(!loot1Eligible(m) || !Array.isArray(events)) return; rnd = rnd || Math.random; const L = m.loot1 || (m.loot1 = {drops: [], gold: 0, shards: 0, paid: false});
  events.forEach(ev=>{ if(L.paid || L.drops.length >= LOOT1.max || !ev || ev.type !== 'death' || ev.side !== 'B' || ev.revives || ev.uid == null || rnd() >= LOOT1.chance) return;
    const d = {uid: String(ev.uid), gold: rnd() < .5 ? 1 : 2, shard: rnd() < LOOT1.shard}; L.drops.push(d); L.gold += d.gold; if(d.shard) L.shards++; });
}
function sharpBoard(){ return !!(typeof matchState!=='undefined' && matchState && isSlotMatch(matchState)); }
function ironWillVfx(el){ fx7Run(el, 1100, (add, r)=>{ add('rim', '--c:#b4c2d8;', [{opacity:0, transform:'scale(1.06)'}, {opacity:1, transform:'scale(1)', offset:.35}, {opacity:.5, offset:.75}, {opacity:0}], {still:true, ms:950, peak:.85});
  add('sheen', `left:${-r.width*.3}px; width:${r.width*.28}px;`, [{transform:'translateX(0) skewX(-18deg)', opacity:0}, {opacity:.9, offset:.25}, {transform:`translateX(${r.width*1.2}px) skewX(-18deg)`, opacity:0}], {ms:650, delay:80, ease:'ease-in-out'}); }); }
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
function ui32VenomOnly(ev){
  const m = matchState; if(!m || !ev || ev.sweep || (ev.dmg || 0) > 0 || ev.armorBlocked) return 0;
  const conv = ev.elementalConvert === 'poison' ? (Number(ev.elementalAmount) || 0) : 0;
  const e = (getCardDefs()[ev.attDefId] || {}).effects || {}; const skill = (Number(e.poison) || 0) + (!e.poison && e.venomous ? (e.venomous === true ? 2 : Math.max(0, Number(e.venomous) || 0)) : 0) + (e.rabid ? (e.rabid === true ? 2 : Math.max(0, Number(e.rabid) || 0)) : 0);
  const through = (Number(ev.elementalAmount) || 0) > 0;
  const rc = m.replayCards && m.replayCards[ev.targetUid]; if(!rc || !(rc.hp > 0)) return 0;
  const tdf = getCardDefs()[rc.defId || ev.targetDefId] || {}; if((tdf.archetypes || []).includes('Structure')) return 0;
  return conv + (through ? skill : 0);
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
function w2HazardMark(h){
  if(!h) return '';
  const out = [];
  if(h.hiddenBy != null && tiles1Hidden(h.hiddenBy)) return '';
  if(h.trap > 0) out.push(vis3TrapRingHTML() + `<span class="w2-hazard-mark trap" title="${escapeAttr(EQ_FLOOR_TIP.trap({n: h.trap, once: true}))}">🪤 ${h.trap}</span>`);
  if(h.scorch > 0) out.push(`<span class="w2-hazard-mark scorch" title="${escapeAttr(EQ_FLOOR_TIP.scorch({n: h.scorch, once: true}))}">🔥 ${h.scorch}</span>`);
  return out.join('');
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
function fx1206Install(S){ if(S && S.prim && !S.__fx1206){ S.__fx1206 = true; Object.keys(FX1206_CUES).forEach(k=>{ if(typeof S[k] !== 'function') S[k] = (...a)=>{ try{ FX1206_CUES[k](S.prim, ...a); }catch(e){} }; }); } return S; }
function overlayDelegateChanges(){
  document.getElementById('editorOverlay').addEventListener('change', e=>{
    const i = e.target.getAttribute('data-i');
    if(i===null) return;
    const idx = Number(i);
    if(!editingCard || !((editingCard.effects || {}).triggers || [])[idx]) return;
    const key = e.target.getAttribute('data-t');
    const t = editingCard.effects.triggers[idx];
    if(key==='on') t.on = e.target.value;
    if(['times', 'every', 'at'].includes(key)){ if(Number(e.target.value) > 0) t[key] = Number(e.target.value); else delete t[key]; }
    if(/^(musterWho|fitn?-)/.test(key || '')){ const row = e.target.closest('.trigger-row'), now = row && readTriggerRow(row); if(now){ ['who', 'fit'].forEach(k=>{ if(now[k]) t[k] = now[k]; else delete t[k]; }); renderEditor(); } return; }
    if(['whose', 'status'].includes(key)){ if(e.target.value) t[key] = e.target.value; else delete t[key]; }
    if(key==='amount') t.amount = e.target.value===''?undefined:Number(e.target.value);
    if(key==='amtMode') t.amount = e.target.value==='custom' ? undefined : e.target.value;
    if(key==='amount2') t.amount2 = e.target.value===''?undefined:Number(e.target.value);
    if(key==='nameMatch') t.nameMatch = e.target.value;
    if(key==='matchMode') t.matchMode = e.target.value;
    if(key==='count') t.count = Number(e.target.value)||1;
    if(key==='dmgType') t.dmgType = e.target.value;
    if(key==='target') t.target = e.target.value;
    if(key==='defId') t.defId = e.target.value;
    if(key==='grantSkill'){ if(t.skill) delete t[t.skill]; const k = e.target.value, pd = PASSIVE_DEFS.find(p=> p.key === k); if(k){ t.skill = k; t[k] = pd && pd.kind === 'boolean' ? true : 1; } else delete t.skill; renderEditor(); return; }
    if(key==='grantN' && t.skill) t[t.skill] = Math.max(1, Number(e.target.value) || 1);
    if(key==='bramble'){ if(e.target.checked) t.bramble = true; else delete t.bramble; }
    if(key==='withPoison' || key==='withBleed'){ if(e.target.checked) t[key] = true; else delete t[key]; }
  });
}
function matInfo(key){
  const gem = String(key || '').split('+')[0].replace(/2$/, ''), look = MAT_LOOK[key] || MAT_LOOK[gem]; if(!look) return null;
  if(!look[1]){ const k = socketKind(key); return {name: socketGemName(key), use: socketGemFx(key), face: k ? k.icon : '💎', fam: look[0], greater: gem !== String(key)}; }
  const d = getCardDefs()[key] || {}, ico = escapeHtml(d.icon || '💠');
  return {name: _t(d.name || key), use: look[1](), fam: look[0], face: d.art ? `<img src="${escapeAttr(d.art)}" alt="" draggable="false" decoding="async" data-ico="${escapeAttr(d.icon || '💠')}" onerror="this.replaceWith(this.dataset.ico)">` : ico};
}
function matIconHTML(key, o){
  o = o || {}; const m = matInfo(key); if(!m) return ''; const tap = o.tap !== false, n = o.n == null ? '' : String(o.n);
  if(!matWired && typeof document !== 'undefined' && document.addEventListener){ matWired = true; document.addEventListener('click', matTap, true); document.addEventListener('keydown', matKey, true); }
  return `<span class="mat-ico mat-${o.size || 'md'} mat-fam-${m.fam}${m.greater ? ' mat-greater' : ''}${n === '0' ? ' mat-none' : ''}${tap ? ' mat-tap' : ''}" data-mat="${escapeAttr(key)}"${tap ? ' tabindex="0" role="button"' : ' role="img"'} aria-label="${escapeAttr(m.name + (n ? ': ' + n : ''))}" title="${escapeAttr(m.name)}"><span class="mat-rim" aria-hidden="true"><span class="mat-face">${m.face}</span></span>${n ? `<b class="mat-n" aria-hidden="true">${escapeHtml(n)}</b>` : ''}</span>`;
}
function res3ForgeTabShown(k){ return res3ForgeTabOpen(k) || RES3_FORGE_TAB_TEASED.has(k); }
async function forgeFuse(btn, all){
  if(forgeBusy || !forgeSelectedId) return;
  const id = forgeSelectedId, d = getCardDefs()[id], p = fusePreview(id, all ? null : 1);
  if(!d || !p || !p.n){ denyShake(btn); return; }
  forgeBusy = true; btn.disabled = true;
  await sync2ReadBeforeSpend([id]);
  const p2 = fusePreview(id, all ? null : 1); if(!p2 || !p2.n){ forgeBusy = false; btn.disabled = false; renderForge(); return; }
  const v = fuseCopies(id, p2.n);
  let centred = false;
  if(v){ try{ centred = await forgeCentreStage(()=> fuseStageAnimation(v.n), {burst: {kind: 'levelUp', text: TX('ui.fg-fuse-burst', {dust: v.dust})}, hold: 700}); }catch(e){} }
  forgeBusy = false; renderForge();
  if(!v){ return; }
  if(!centred) metaFx('levelUp', '#forgeDetail .card-tile', {text: TX('ui.fg-fuse-burst', {dust: v.dust})});
  showToast(TX('toast.fg-fused', {n: v.n, plural_ies: v.n === 1 ? 'y' : 'ies', name: d.name, dust: v.dust}), 'ok');
}
function villageMenuValue(){ try{ return nav3Layout() === 'A' && localStorage.getItem(VL_MENU_KEY) !== 'list' ? 'village' : 'list'; }catch(e){ return 'list'; } }
function whenLate(f){ if(lateReady()) f(); else setTimeout(()=> whenLate(f), 500); }
function wireHomeScene(root){
  if(homeSceneBound) return; homeSceneBound = true;
  if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let raf = null, tx = 0, ty = 0;
  const apply = ()=>{ raf = null; document.querySelectorAll('#view-home .hs-layer').forEach(el=>{ const d = +el.dataset.depth || 0; el.style.setProperty('--px', (tx*d*100).toFixed(2)+'px'); el.style.setProperty('--py', (ty*d*60).toFixed(2)+'px'); }); };
  const queue = ()=>{ if(!raf) raf = requestAnimationFrame(apply); };
  window.addEventListener('pointermove', e=>{ if(currentTab!=='home') return; tx = (e.clientX/innerWidth - 0.5) * 2; ty = (e.clientY/innerHeight - 0.5) * 2; queue(); }, {passive:true});
  window.addEventListener('deviceorientation', e=>{ if(currentTab!=='home' || e.gamma==null) return; tx = Math.max(-1, Math.min(1, e.gamma/30)); ty = Math.max(-1, Math.min(1, (e.beta-40)/30)); queue(); }, {passive:true});
}
function deckDraftActive(){ return deckDraftOn; }
function normalizePack(p){
  const o = Object.assign({pool:1, foilChance:0.01, foilGuaranteed:false}, p);
  if(PACK_TIER_POOL[o.id] && (+o.pool || 1) === 1) o.pool = PACK_TIER_POOL[o.id];
  o.cost = Object.assign({gold:0, gems:0}, p.cost||{});
  o.foilFinishes = Object.assign({}, p.foilFinishes && Object.keys(p.foilFinishes).length ? p.foilFinishes : PACK_FOIL_FINISHES_DEFAULT);
  o.rarityWeights = Object.assign({}, PACK_RARITY_WEIGHT, p.rarityWeights||{});
  if(o.comingSoon === undefined) o.comingSoon = SHOP_PACKS_COMING_SOON.has(o.id);
  return o;
}
function uxbPageEnter(el){ if(!el || !el.animate || reducedMotion() || !fxAtLeast('low') || document.hidden) return; try{ const full = document.body.classList.contains('conquest-full') || (el.id === 'view-home' && villageOn())  ;   el.animate(full ? [{opacity: 0}, {opacity: 1}] : [{opacity: 0, transform: 'translateY(8px)'}, {opacity: 1, transform: 'none'}], {duration: 180, easing: 'ease-out'}); }catch(e){} }
function handPose(v){ const d = document.documentElement.dataset; if((d.hand || '') !== v){ if(v) d.hand = v; else delete d.hand; } }
function packSlotPack(pack, pool, n){ return Object.assign({}, getShopPacks().find(p=> !p.slots && PACK_TIER_POOL[p.id] === pool) || {pool, rarityWeights: pack.rarityWeights}, {cards: n}); }
function pickFoilFinish(pack){
  const f = pack.foilFinishes || PACK_FOIL_FINISHES_DEFAULT;
  const keys = Object.keys(f).filter(k=> (+f[k]||0) > 0);
  if(!keys.length) return 'auto';
  let r = Math.random() * keys.reduce((t,k)=> t + (+f[k]), 0);
  for(const k of keys){ r -= +f[k]; if(r <= 0) return k; }
  return keys[keys.length-1];
}
function packRarityClass(r){ r = r || 'common'; return r === 'starter' ? 'common' : (ROAD_RARITY_ALIAS[r] || r); }
function bonusCopyChance(rarity){
  let i = BONUS_COPY_LADDER.indexOf(BONUS_COPY_ALIAS[rarity] || rarity || 'common'); if(i < 0) i = BONUS_COPY_LADDER.indexOf('legendary');
  return i <= 4 ? (5 - i) / 100 : 0.01 * Math.pow(0.5, i - 4);
}
function packLevelUpsHTML(){ return ensureGroup("pack").then(()=> packLevelUpsHTML.apply(this, arguments)); }
function creditFactionPack(id){
  const fp = FACTION_PACKS[id]; if(!fp || !factionPackPool(fp, 'own').length) return null;
  const roll = rollFactionPackCards(fp); if(!roll.pulls.length) return null;
  const pack = {id:'fp-' + id, name:fp.name, icon:fp.icon, cards:roll.pulls.length, foilChance:FACTION_PACK_FOIL  , foilFinishes:PACK_FOIL_FINISHES_DEFAULT};
  const foils = rollPackFoils(pack, roll.pulls.length);
  const results = roll.pulls.map((r, i)=>{ const wasNew = !myUnlockedCardIds.has(r.id) && !(myCardCopies[r.id]||[]).length, seenNew = !seenCardIds().has(r.id)  ; const finish = foils[i]; unlockCardForPlayer(r.id, 'factionPack', finish ? {foil:true, finish} : null); return {id:r.id, isNew:wasNew, seenNew, shiny:lastGrantWasShiny, foil:!!finish, finish:finish||null}; });
  results.forEach(r=> rollBonusCopy(r, 'factionPack'));
  try{ queueMultiDeckSwap(results.map(r=> r.id), 'factionPack'); }catch(e){}
  try{ bumpQuestCounter('packsOpened', 1); }catch(e){}
  return {pack, o:{results, leveledId:null, glow: rollPackGlow(results, getCardDefs()), jackpot:false, bonus:false}};
}
function myFactionPackId(){ const f = (typeof loadFactionChoice === 'function') ? loadFactionChoice() : 'otters'; if(f === 'hummingbirds') return 'hummingbird'; if(f === 'both') return (Math.random() < 0.5 ? 'otter' : 'hummingbird'); return 'otter'; }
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
function openPackView(){ return ensureGroup("pack").then(()=> openPackView.apply(this, arguments)); }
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
function res4TrailRead(){ try{ const v = JSON.parse(localStorage.getItem(RES4_TRAIL_KEY) || 'null'); return v && v.v === 1 ? v : null; }catch(e){ return null; } }
function res4TrailDrawChallenges(week){
  const pool = TRAIL_CHALLENGES.filter(c=> !c.needs || featureUnlockedSafe(c.needs)), r = seededRng(hashStr('trail:' + week)), out = [];
  const left = pool.slice(); while(out.length < TRAIL_CH_PER_WEEK && left.length) out.push(left.splice(Math.floor(r() * left.length), 1)[0].id);
  return out;
}
function socialBuckets(){
  const me = cloudUserId, out = {friends:[], incoming:[], outgoing:[], blocked:[]};
  Social.rows.forEach(r=>{
    const otherId = r.requester_id===me ? r.addressee_id : r.requester_id;
    const p = Registry.users._cache.get(otherId) || {id:otherId, display_name:'Player'};
    const item = {row:r, other:p};
    if(r.status==='accepted') out.friends.push(item);
    else if(r.status==='blocked' && r.requester_id===me) out.blocked.push(item);
    else if(r.status==='pending') (r.addressee_id===me ? out.incoming : out.outgoing).push(item);
  });
  out.friends.sort((a,b)=> (Social.online.has(b.other.id)-Social.online.has(a.other.id)) || String(a.other.display_name).localeCompare(String(b.other.display_name)));
  return out;
}
function loadNpcFriends(){ try{ const a = JSON.parse(localStorage.getItem(NPC_FRIENDS_KEY) || '[]'); return Array.isArray(a) ? a.filter(k=> DIALOGUE_SPEAKERS[k]) : []; }catch(e){ return []; } }
function a11yPageH1(tab){
  const wrap = document.getElementById('mainContent'); if(!wrap) return;
  let h = document.getElementById('pageH1');
  if(!h){ h = document.createElement('h1'); h.id = 'pageH1'; h.className = 'sr-only'; wrap.insertBefore(h, wrap.firstChild);
    const sk = document.getElementById('skipLink'); if(sk) sk.addEventListener('click', e=>{ e.preventDefault(); wrap.focus({preventScroll: true}); }); }
  h.textContent = _t(A11Y_TAB_H1[tab] || (String(tab).charAt(0).toUpperCase() + String(tab).slice(1)));
}
function renderEntranceAuth(){
  const el = document.getElementById('entranceAuthArea');
  if(!el) return;
  if(myProfile && myProfile.name){
    el.innerHTML = `<p class="entrance-welcome-back">${hasPlayedBefore() ? `Welcome back, <b>${escapeHtml(myProfile.name)}</b>` : `Welcome, <b>${escapeHtml(myProfile.name)}</b>!`} 🌰</p>
      <button class="btn primary big splash-enter" id="startBtn">▶ Start</button>
      <p class="ui12-auth-wait" id="ui12AuthWait" role="status" aria-live="polite" hidden></p>
      <p class="entrance-account-line" id="entranceAccountLine" hidden></p>`;
    const btn = document.getElementById('startBtn');
    if(btn) btn.addEventListener('click', ()=>{ if(ui12CloudLoading()) return; triggerEntranceAnimation(); });
  } else {
    const early = el.querySelector('#loginForm[data-early]'); if(early) early.removeAttribute('data-early'); else
    el.innerHTML = `<form id="loginForm" class="entrance-login-form" autocomplete="off" novalidate>
        <label class="entrance-name-label" for="loginNameInput">What should we call you?</label>
        <input id="loginNameInput" type="text" maxlength="24" minlength="${NAME_MIN_LEN}" placeholder="Your warband name" autocomplete="off" aria-describedby="loginNameMsg" autofocus>
        <p class="name-len-msg" id="loginNameMsg" role="alert" aria-live="polite" hidden></p>
        <button type="submit" class="btn primary big splash-enter" id="loginSubmitBtn">🌿 Enter the Grove</button>
      </form>
      <p class="ui12-auth-wait" id="ui12AuthWait" role="status" aria-live="polite" hidden></p>
      <button type="button" class="btn ghost small entrance-signin-btn" id="entranceSignInBtn">🔑 Sign in</button>
      <p class="entrance-account-line" id="entranceAccountLine" hidden></p>
      <p class="entrance-login-note">${ONLINE_RAID_VISIBLE ? 'No account needed to play — Enter the Grove to jump straight in as a guest. Already have an account? Sign in above to sync progress, Online Raid, and Shop packs across devices.' : escapeHtml(TX('ui.entrance-login-note'))}</p>`; 
    const form = document.getElementById('loginForm');
    function handleLoginSubmit(e){
      if(e) e.preventDefault();
      if(ui12CloudLoading()) return;
      try{
        const input = document.getElementById('loginNameInput');
        const raw = (input && input.value || '').trim().slice(0,24);
        if(input && !nameLongEnough(raw)){ showNameLenMsg(input, document.getElementById('loginNameMsg'), true); input.focus(); return; }
        saveMyProfile({name: raw}); markNameChosen();
        renderEntranceAuth(); triggerEntranceAnimation();
      }catch(err){
        console.error('[Bramblewood] loginForm submit failed:', err);
        try{ saveMyProfile({name:'Woodland Warrior'}); }catch(e2){}
        try{ renderEntranceAuth(); }catch(e3){}
      }
    }
    if(form) form.addEventListener('submit', handleLoginSubmit);
    { const ni = document.getElementById('loginNameInput'); if(ni && !ni.value){ const nm = ['Fernwick','Mossy Pip','Acorn Ranger','Thistle','Wren Hollow','Burrow Pip','Clover Scout','Bramble Wren']; ni.value = nm[Math.floor(Math.random() * nm.length)]; ni.addEventListener('focus', ()=> ni.select()); try{ ni.select(); }catch(e){} } }
    { const ni = document.getElementById('loginNameInput'); if(ni) ni.addEventListener('input', ()=> showNameLenMsg(ni, document.getElementById('loginNameMsg'), false)); }
    const submitBtn = document.getElementById('loginSubmitBtn');
    if(submitBtn) submitBtn.addEventListener('click', e=>{
      if(submitBtn._bwHandled) return;
      submitBtn._bwHandled = true;
      setTimeout(()=>{ submitBtn._bwHandled = false; }, 50);
      setTimeout(()=>{ if(document.getElementById('loginForm')) handleLoginSubmit(e); }, 0);
    });
    const signInBtn = document.getElementById('entranceSignInBtn');
    if(signInBtn) signInBtn.addEventListener('click', ()=>{ if(ui12CloudLoading()) return; requireSignIn('to sync your progress', ui12EnterAfterSignIn); });
  }
  if(I18nM){ el.insertAdjacentHTML('beforeend', `<label class="entrance-lang"><span aria-hidden="true">🌐</span><select class="lang-select" aria-label="${escapeAttr(_t('Language'))}"></select></label>`); wireLanguageSelects(); }
  refreshAccountUI();
  ui12RefreshFrontLock();
}
function timeOfDay(d){ const h = (d || new Date()).getHours(); return h>=5 && h<8 ? 'dawn' : h>=8 && h<17 ? 'day' : h>=17 && h<20 ? 'dusk' : 'night'; }
function mountMapShader(host, mapId){
  if(!host || !shadersEnabled()) return null;
  const kind = ShaderM.MAP_KIND[mapId]; if(kind == null) return null;
  const rain = (typeof loadAtmosphere==='function' && loadAtmosphere()==='rain') || (worldRaining() && mapIsOutdoors(mapId));
  try{ fxHook('mapRain', host, rain, mapId); }catch(e){}
  const key = mapId + ':' + (rain ? 11 : kind);
  if(conquestMapLayer && conquestMapLayer.key===key && ShaderM.reattach && ShaderM.reattach(conquestMapLayer.layer, host, true)){
    host.querySelectorAll(':scope > canvas.bw-shader-map').forEach(c=>{ if(c !== conquestMapLayer.layer.cv) c.remove(); });
    return conquestMapLayer.layer;
  }
  host.querySelectorAll(':scope > canvas.bw-shader-map').forEach(c=> c.remove());
  const layer = ShaderM.mount(host, {preset:'map', kind: rain ? 11 : kind, prepend: true, className: 'bw-shader-map'});
  conquestMapLayer = layer ? {key, layer} : null;
  return layer;
}
function mapHeadFolded(map){
  if(!map || !map.id) return false;
  if(mapHeadLastMap !== map.id){ mapHeadLastMap = map.id; mapHeadOpen = false; if(mapHeadFirstLook !== map.id) mapHeadFirstLook = null; }
  const phone = window.matchMedia && matchMedia('(max-width:560px)').matches;
  if(mapHeadFirstLook === map.id) return phone;
  const seen = mapHeadSeenList(); if(seen.includes(map.id)) return true;
  seen.push(map.id); try{ localStorage.setItem(MAP_HEAD_SEEN_KEY, JSON.stringify(seen)); }catch(e){}
  mapHeadFirstLook = map.id; return phone;
}
function mountCaveLamp(m){
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  const want = !!(m && !m.testKit && battleWeatherKind(m) === 3 && fxAtLeast('med'));
  let el = bf.querySelector(':scope > .bf-cave-lamp');
  if(!want){ if(el) el.remove(); return; }
  if(el) return;
  el = document.createElement('div'); el.className = 'bf-cave-lamp'; el.setAttribute('aria-hidden', 'true'); bf.appendChild(el);
  if(caveLampMove) document.removeEventListener('pointermove', caveLampMove);
  let raf = 0, px = 0, py = 0;
  caveLampMove = ev=>{ px = ev.clientX; py = ev.clientY; if(raf) return; raf = requestAnimationFrame(()=>{ raf = 0;
    const lamp = document.querySelector('#battlefieldEl > .bf-cave-lamp'); if(!lamp){ document.removeEventListener('pointermove', caveLampMove); caveLampMove = null; return; }
    const r = lamp.getBoundingClientRect(); if(!r.width) return;
    lamp.style.setProperty('--lx', ((px - r.left)/r.width*100).toFixed(1) + '%'); lamp.style.setProperty('--ly', ((py - r.top)/r.height*100).toFixed(1) + '%'); }); };
  document.addEventListener('pointermove', caveLampMove, {passive:true});
}
function closeLanguagePanel(){
  const btn = document.getElementById('langBtn');
  const panel = document.getElementById('langPanel');
  if(!panel || panel.hidden) return;
  panel.hidden = true;
  if(btn){ btn.classList.remove('is-open'); btn.setAttribute('aria-expanded','false'); }
}
function castleEmotesOn(){ try{ return localStorage.getItem(CASTLE_EMOTE_KEY) !== 'off'; }catch(e){ return true; } }
function standsTagHTML(m){ const n = m.watch ? 0 : m.liveRole === 'host' ? (m.duel ? standsN() : 0) : m.eyes | 0; return m.watch ? `<span class="m2-eyes">👀 ${escapeHtml(TX('ui.multi2-watching'))}</span>` : n ? `<span class="m2-eyes" role="img" aria-label="${escapeAttr(TX('ui.multi2-eyes', {n}))}" title="${escapeAttr(TX('ui.multi2-eyes', {n}))}">👀 ${n}</span>` : ''; }
function rankMerge(a, b){
  const A = rankParse(a), B = rankParse(b), n = st=> !st ? -1 : (st.games | 0) + (st.pts != null ? 9 : st.placement.games.length);
  if(A.srv !== B.srv) return JSON.stringify(A.srv ? A : B);
  RANK_KINDS.forEach(k=>{ const x = A[k], y = B[k]; if(y && (!x || y.season > x.season || y.season === x.season && n(y) > n(x))){ A[k] = y; if(B.last[k]) A.last[k] = B.last[k]; } });
  return JSON.stringify(A);
}
function vlFlight(win, dir, perch, rnd = Math.random){
  const v = VL_GULL.v, out = d=> d > 0 ? win[2] + 16 : win[0] - 16, h = win[4] - win[1], y0 = win[1] + 40 + rnd() * h * .4, far = (a, b)=> Math.hypot(a.x - b.x, a.y - b.y) / v;
  const go = (L, p, as)=>{ L.push({...p, s: L[L.length - 1].s + (p.in || far(L[L.length - 1], p)), as}); return L; }, L = [{x: out(-dir), y: y0, s: 0, dir}];
  if(!perch) return go(go(L, {x: (out(dir) + out(-dir)) / 2, y: y0 - 6 - rnd() * 10, dir}, 'fly'), {x: out(dir), y: y0 - 14 + rnd() * 20, dir}, 'fly');
  const [x, y] = perch, off = rnd() < .7 ? dir : -dir, wait = 4 + rnd() * 6;
  go(L, {x: x - dir * 30, y: y - 9, dir}, 'fly'); go(L, {x: x - dir * 9, y: y - 2, dir, in: 1}, 'glide'); go(L, {x: x - dir * 2, y: y - 7, dir, in: .5}, 'brake'); go(L, {x, y, dir, in: .3}, 'brake');
  go(L, {x, y, dir, in: wait}, 'stand'); L.up = L[L.length - 1].s; go(L, {x, y, dir: off, in: .5}, 'stand'); go(L, {x: x + off * 5, y: y - 8, dir: off, in: .4}, 'beat'); go(L, {x: x + off * 24, y: y - 22, dir: off, in: 1}, 'beat');
  return go(L, {x: out(off), y: Math.max(win[1] + 30, y - 40 - rnd() * 30), dir: off}, 'fly');
}