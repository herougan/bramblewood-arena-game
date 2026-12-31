
function chargeParts(c){ if(!c || typeof c !== 'object') return null; const n = Math.max(1, Math.floor(Number(c.n)||1)); const act = c.do && typeof c.do === 'object' ? c.do : c; return act && act.do ? {n, act} : {n, act:null}; }
function parseChargeText(v){ const m = String(v||'').trim().match(/^(\d+)\s*[,:\-]?\s*(.*)$/); if(!m) return null; const toks = m[2].split(/[\s,]+/).filter(Boolean); if(!toks.length) return null;
  const ad = (typeof ACTION_DEFS !== 'undefined' ? ACTION_DEFS : []).find(a=> a.key.toLowerCase() === toks[0].toLowerCase() || String(a.label||'').toLowerCase() === toks[0].toLowerCase()); if(!ad) return null;
  const act = {do: ad.key}; toks.slice(1).forEach(t=>{ const lt = t.toLowerCase(); if(/^-?\d+$/.test(t)) act.amount = Number(t); else if(['self','ally','enemy','kin','any'].includes(lt)) act.who = lt;   else if(['adjacent','random','furthest','all'].includes(lt)) act.sub = lt; else if(['attack','health'].includes(lt)) act.amount = lt; });
  return {n: Math.max(1, Number(m[1])||1), do: act}; }
function parseBloomCopyText(v){ if(v && typeof v === 'object' && !Array.isArray(v)) return v.when ? v : null;
  let t = String(v||'').toLowerCase().replace(/full moon/g, 'fullmoon').replace(/poison\s*kill\w*/g, ' poisonkill ').replace(/\b(another dies|a unit dies|dies)\b/g, ' death ').replace(/\b(killed an enemy|killed|kills?)\b/g, ' kill ');
  const lm = t.match(/(\d+)\s*lumber/); t = t.replace(lm ? lm[0] : '', ' ');
  const when = Object.keys(BLOOM_COPY_COND_NAMES).filter(k=> new RegExp('\\b' + k + '\\b').test(t)); if(!when.length) return null;
  const out = {when, mode: /\bor\b/.test(t) ? 'or' : 'and'}; if(lm && Number(lm[1]) > 0) out.lumber = Number(lm[1]); return out; }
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
function eng27UnfortifyText(v){ const p = eng27UnfortifyParts(v); return [p.vulnerable ? TX('ui.eng27-fp-vulnerable', {n: p.vulnerable}) : '', p.health ? TX('ui.eng27-fp-minus-health', {n: p.health}) : ''].filter(Boolean).join(', '); }
function bloom2TinyLeft(m, pl){ try{ return !!(m && pl && pl.hand && pl.hand.some(h=> bloom2IsTiny(h.defId) && m.engine.canPlay(pl, h.defId, h.uid))); }catch(e){ return false; } }
function eng23MigrateDelivery(d){ const e = d && d.effects; if(!e || !(e.stockpile || e.onReadyGold || e.pearl || e.pearlBed) || e.delivery || e.deliveryEvery) return d;
  const fx = Object.assign({}, e); if(fx.stockpile){ fx.delivery = fx.stockpile === true ? 1 : fx.stockpile; delete fx.stockpile; }
  if(fx.onReadyGold){ fx.deliveryEvery = fx.onReadyGold === true ? 1 : fx.onReadyGold; delete fx.onReadyGold; }
  if(fx.pearl){ fx.delivery = fx.pearl === true ? 1 : fx.pearl; fx.deliveryRes = 'pearl'; delete fx.pearl; }
  else if(fx.pearlBed){ fx.deliveryEvery = fx.pearlBed === true ? 1 : fx.pearlBed; fx.deliveryRes = 'pearl'; delete fx.pearlBed; }
  return Object.assign({}, d, {effects: fx}); }
function eng25TribeOf(v){ return typeof v === 'string' && v.trim() ? v.trim() : 'Bee'; }
function roadNever(r){ return ROAD_NEVER.includes(ROAD_RARITY_STEPS[roadRarityStep(r)]); }
function roadSkirmishCap(n, side){ return n >= 70 ? 'mythic' : n >= 60 ? 'legendary' : n >= 50 ? 'unique' : n >= 40 ? 'heroic' : n >= 30 ? 'epic' : n >= 20 ? 'superrare' : n >= (side ? 10 : 15) ? 'veryrare' : n >= (side ? 5 : 10) ? 'rare' : n >= 2 ? 'uncommon' : 'common'; }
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
function speciesLine(def){
  const sp = (def && def.species) || []; if(!sp.length) return '';
  const ph = [...new Set(sp.map(speciesPhylum))];
  const aq = TAXO && sp.some(x=> TAXO.ancestors(x).has('aquatic')) ? ' · 🌊 Aquatic' : '';
  const shown = sp.map(x=> TAXO ? TAXO.name(x) : x);
  return `🧬 ${shown.join(' & ')}${ph.length && !(ph.length===1 && ph[0]===sp[0]) ? ' · ' + ph.join(' & ') : ''}${aq}`;
}
function swarmWhat(t){ const k = String(t).startsWith('skill:') ? String(t).slice(6) : '', d = k && skillDefOf(k); return k ? (d && d.label) || k : String(t); }
function sknew1LogText(ev, nm){
  if(!ev || ev.type !== 'statusFx') return null;
  if(ev.kind === 'haste') return {cls:'', text:TX('ui.sknew1-log-haste', {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.amount||1})};
  if(ev.kind === 'temper' || ev.kind === 'sharpen') return {cls:'', text:TX('ui.sknew1-log-' + ev.kind, {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.total||ev.amount||1})};
  if(ev.kind === 'endurance') return {cls:'heal', text:TX('ui.sknew1-log-endurance', {name: nm(ev.targetDefId)})};
  if(ev.kind === 'hibernateWake') return {cls:'heal', text:TX('ui.sknew1-log-hib-wake', {name: nm(ev.targetDefId)})};
  return null; }
function skillNewKey(){ try{ const st = skillRevealState(); const f = (st.fresh || [])[0]; return f && !SKILL_NEW_SKIP.has(f.k) && !hiddenSkillSet().has(f.k) ? f.k : ''; }catch(e){ return ''; } }
function skillNameOnlyNow(key){ const r = SKILL_REVEAL_MAP[key]; if(!r || r.nameFrom == null) return false; if(typeof adminModeEnabled !== 'undefined' && adminModeEnabled) return false;
  try{ if(skillRevealState().keys.includes(key) || ui27Ungated(key)) return false;   const far = furthestMapReached(); return far >= r.nameFrom && far < r.from; }catch(e){ return false; } }
function darkMissLine(liveCard){
  const m = typeof matchState !== 'undefined' ? matchState : null; if(!liveCard || !m || m.over || !m.engine || !m.engine.darkMissOf || !m.players) return '';
  const lc = currentCardByUidSafe(liveCard.uid) || liveCard; let pid = null;
  [1, 2].forEach(p=>{ const pl = m.players[p]; if(pl && pl.row && [...pl.row.left, ...pl.row.center, ...pl.row.right].some(c=> c && c.uid === lc.uid)) pid = p; });
  if(pid == null) return '';
  const x = m.engine.darkMissOf(lc, pid, m.players); if(!(x > 0)) return '';
  return x >= 1 ? TX('ui.dark-miss-all') : TX('ui.dark-miss-share', {share: x >= 0.5 ? '1/2' : '1/4'});
}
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
function ui27UpdateRec(){ try{ return JSON.parse(sessionStorage.getItem(UI27_UPDATE_KEY) || 'null'); }catch(e){ return null; } }
function ui27GoUpdate(serverBuild){
  const r = ui27UpdateRec(), tries = r && r.to === serverBuild ? (r.tries | 0) + 1 : 1;
  try{ sessionStorage.removeItem(VERSION_SEEN_KEY); sessionStorage.setItem(UI27_UPDATE_KEY, JSON.stringify({to: serverBuild, from: BUILD_ID, at: Date.now(), tries})); }catch(e){}
  const u = new URL(location.href); u.searchParams.set('v', serverBuild);
  let went = false; const go = ()=>{ if(went) return; went = true; try{ location.replace(u.toString()); }catch(e){ location.reload(); } };
  try{ fetch(location.pathname, {cache: 'reload', credentials: 'same-origin'}).then(go, go); setTimeout(go, 2500); }catch(e){ go(); }
}
function loadStandardDeck(){
  try{ const raw = localStorage.getItem(STANDARD_DECK_KEY); if(raw) return JSON.parse(raw)||{}; }catch(e){}
  const out = {}; Object.keys(myDeckCounts||{}).forEach(id=>{ if(id!==HERO_ID) out[id] = myDeckCounts[id]; }); return out;
}
function ui23Owned(id){ return !!((myUnlockedCardIds && myUnlockedCardIds.has(id)) || (myCardCopies[id] || []).length); }
function ui23NoNumbers(a, b){ const A = String(a || '').split(/(\d+)/), B = String(b || '').split(/(\d+)/); if(A.length !== B.length) return String(a || '').replace(/\d+/g, 'N');
  return A.map((t, i)=> i % 2 && t !== B[i] ? 'N' : t).join(''); }
function easterEggSeen(id){ try{ return !!((myUnlockedCardIds && myUnlockedCardIds.has(id)) || (myCardCopies[id]||[]).length || seenCardIds().has(id)); }catch(e){ return false; } }
function easterEggMasked(d){ return isEasterEgg(d) && !easterEggSeen(d.id) && !(adminModeEnabled && codexShowUnseen); }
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
function net1OvrSlim(r){ return r.deleted ? r : {id: r.id, data: r.data, deleted: r.deleted, deleted_snapshot: null, updated_at: r.updated_at}; }
function applyOverrideRow(r){
  if(!r || typeof r.id !== 'string') return null;
  ovrOnPage[r.id] = r.updated_at;
  if(r.id.startsWith('__cfg:')){ applyCloudCfgRow(r); return 'cfg'; }
  if(CARD_ID_RENAMED[r.id]) return null;
  cloudOverrideIds.add(r.id);
  if(r.deleted){ liveDeletes[r.id] = true; liveTombstones[r.id] = {id:r.id, __deleted:true, deletedSnapshot:r.deleted_snapshot, deletedAt:r.updated_at}; delete liveCards[r.id]; }
  else { const d = r.data && cloudCardData(r); if(d) liveCards[r.id] = d; else delete liveCards[r.id]; delete liveDeletes[r.id]; delete liveTombstones[r.id]; }
  return 'card';
}
async function publishNodeEdits(mapId){
  persistNodeEdits();
  const edits = nodeEdits[mapId];
  const row = edits ? {data:{kind:'map-nodes', mapId, edits}, deleted:false, deleted_snapshot:null} : {data:null, deleted:true, deleted_snapshot:null};
  return cloudWriteCardOverride(`__cfg:map-nodes:${mapId}`, row);
}
function eng27PaintFort(side){ const t = hqTileEl(side); if(!t) return; paintArmorRow(t, armorRowHTML(castleArmorNow(side), 0, 0, 0)); const old = t.querySelector('.eng27-fort'); if(old) old.remove(); const h = eng27FortPipsHTML(side); if(h) t.insertAdjacentHTML('beforeend', h); }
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
function uiStickySave(page, obj){ try{ const all = uiStickyAll(); all[page] = uiStickyNoText(Object.assign({}, all[page] || {}, obj)); localStorage.setItem(UI_FILTERS_KEY, JSON.stringify(all)); }catch(e){} }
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
function codexLadderHTML(defs){
  const have = new Set(Object.values(defs).filter(d=> !d.test).map(d=> d.rarity || 'common'));
  return `<div class="cx-ladder" role="group" aria-label="${escapeAttr(TX('ui.codex-all-rarities'))}">${RARITY_DEFS.filter(r=> !r.special && have.has(r.key)).map(r=> `<button type="button" class="cx-rung" data-rung="${r.key}" style="--g:${r.color}" aria-pressed="${codexFilter.rarity === r.key}" aria-label="${escapeAttr(r.label)}" title="${escapeAttr(r.label)}"><i class="cx-gem" aria-hidden="true"></i><span class="cx-rn" aria-hidden="true"></span><span class="cx-bar" aria-hidden="true"><b></b></span><span class="cx-rl">${escapeHtml(r.label)}</span></button>`).join('')}</div>`;
}
function codexKindRowHTML(){
  const k = codexFilter.kind || '', lv = codexLevelMode();
  const chip = (key, icon, label)=> `<button type="button" class="chip ux-kind ${k === key ? 'on' : ''}" data-cxkind="${key}" aria-pressed="${k === key}">${icon} ${escapeHtml(label)} <b class="ux-kind-n" data-kn="${key || 'all'}"></b></button>`;
  return `<div class="ux-cx-kinds" id="cxKindRow"><div class="ux-kind-chips" role="group" aria-label="${escapeAttr(TX('ui.ux-kind-label'))}">${chip('', '🗂️', TX('ui.ux-kind-all'))}${CODEX_KINDS.map(x=> chip(x.key, x.icon, x.label())).join('')}</div>
    <span class="ux-cx-level" role="group" aria-label="${escapeAttr(TX('ui.ux-level-label'))}" title="${escapeAttr(TX('ui.ux-level-tip'))}"><button type="button" class="chip ux-lv ${lv === 'base' ? 'on' : ''}" data-cxlevel="base" aria-pressed="${lv === 'base'}" aria-label="${escapeAttr(TX('ui.ux-level-base'))}">🌱 <span class="ux-lv-t">${escapeHtml(TX('ui.ux-level-base'))}</span></button><button type="button" class="chip ux-lv ${lv === 'best' ? 'on' : ''}" data-cxlevel="best" aria-pressed="${lv === 'best'}" aria-label="${escapeAttr(TX('ui.ux-level-best'))}">⭐ <span class="ux-lv-t">${escapeHtml(TX('ui.ux-level-best'))}</span></button></span></div>`;
}
function codexWireGridClick(gridEl){
  if(gridEl._cxClick) return; gridEl._cxClick = true;
  gridEl.addEventListener('click', e=>{ if(Date.now() - codexSwipedAt < 400) return; const t = e.target && e.target.closest && e.target.closest('.card-tile'); if(t && gridEl.contains(t)) openCardDetail(t.getAttribute('data-defid'), {codex:true}); });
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
function albumTurn(dir){
  const S = codexAlbumState; if(!S || !S.gridEl.isConnected) return;
  if(dir === 'first' || dir === 'last'){ albumGo(dir === 'first' ? 0 : S.pages.length - 1); return; }
  dir = +dir; const next = codexPage + dir * S.L.pages; if(next < 0 || next >= S.pages.length) return;
  codexLeafTurn(S.gridEl, dir, ()=>{ codexPage = next; albumDraw(); codexKeepInView(S.gridEl); });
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
function bwArtFail(img){
  const f = img.nextElementSibling; img.style.display = 'none'; img.style.visibility = ''; if(f) f.style.display = 'flex';
  if(!img.isConnected) return; const n = +img.dataset.artTry || 0; img.dataset.artTry = n + 1; bwArtRetry.add(img);
  if(n < 3) setTimeout(bwArtRetryAll, 2000 * Math.pow(3, n));
}
function eng28DeckLeaderLive(bopts){ try{ const lv = bopts && bopts.live; if(!lv || lv.uid == null) return false;
  const c = (typeof liveEngineCardByUid === 'function' && liveEngineCardByUid(lv.uid)) || lv; return boardIsLeader(c); }catch(e){ return false; } }
function pips4Res(m, lv, res, k){ return pips4Eng(m, e=> !!e.resourceInFight(m.players, (lv && lv.pid) || 1, res)[k]); }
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
function skillBookEntries(){
  const sig = skillBookSig();
  if(skillBookMemo && skillBookMemo.sig === sig) return skillBookMemo.list;
  const list = skillBookEntriesNow(); skillBookMemo = {sig, list}; return list;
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
function mcxScrollHTML(m, S, open){
  const num = mapNumberOf(m.id), f = mcxFights(m, S.pr);
  return `<article class="mx-scroll map-theme-${escapeAttr(m.id)}${open ? ' is-open' : ''}" data-mxs="m:${escapeAttr(m.id)}"><button type="button" class="mx-roll" aria-expanded="${!!open}">
    <span class="mx-thumb" aria-hidden="true">${m.icon}</span><span class="mx-t"><b>${escapeHtml(m.name)}</b><small>${escapeHtml(m.sub ? TX('ui.ui54-side') : TX('ui.pg-map-n', {n: num ?? '?'}))} · ${escapeHtml(TX('ui.ui54-cleared', {n: f.done, total: f.n}))}</small></span><i class="mx-rod" aria-hidden="true"></i></button>
    <div class="mx-fold"><div class="mx-in">${open ? mcxMapBody(m, S) : ''}</div></div></article>`;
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
function noteSpawnOrigins(events){
  try{ (events || []).forEach(ev=>{
    if(!ev) return;
    const uids = ev.type === 'play' ? ((ev.leader || ev.reserve || ev.uid == null) ? [] : [ev.uid]) : ev.type === 'spawn' && ev.cause !== 'shieldCall' ? (ev.placements ? ev.placements.map(p=> p.uid) : (ev.uids || [])) : [];
    const fresh = uids.filter(u=> u != null && !pendingEntranceOrigins.has(String(u)));
    if(!fresh.length) return;
    const o = spawnerOrigin(ev); if(o) fresh.forEach(u=> pendingEntranceOrigins.set(String(u), Object.assign({}, o, {rotate: Math.random()*16 - 8})));
  }); }catch(e){}
}
function addCardStats(add){
  if(!add || !Object.keys(add).length) return;
  const store = loadCardStats();
  Object.keys(add).forEach(id=>{ const a = add[id], cur = Array.isArray(store[id]) ? store[id].slice() : [];
    for(let i = 0; i < a.length; i++) cur[i] = (Number(cur[i]) || 0) + (Number(a[i]) || 0);
    store[id] = cardStatsTrim(cur); });
  try{ localStorage.setItem(CARD_STATS_KEY, JSON.stringify(store)); }catch(e){}
}
function card2MaxLevel(id){
  const b = copyBaseDef(id); if(!b) return 0;
  if(adminModeEnabled) return cardMaxLevel(b) === 10 ? LIMIT_BREAK_LEVEL : cardMaxLevel(b);
  if(b.token) return cardBaseLevel(b);
  return (myCardCopies[id] || []).filter(Boolean).reduce((m, c)=> Math.max(m, copyLevel(id, c)), getCardLevel(id));
}
function packPoolOptionsHTML(sel){
  const packs = getShopPacks(), pools = [...new Set(packs.map(p=> p.pool||1).concat([11, sel]))].filter(n=> n !== WORLD1_POOL  ).sort((a,b)=> a-b);
  const next = Math.max(...pools) + 1;
  return pools.map(n=>{ const names = n === 11 ? ['Factions pool: faction rewards, in no pack']   : packs.filter(p=> (p.pool||1)===n).map(p=> p.name); return `<option value="${n}" ${n===sel?'selected':''}>Pool ${n}${names.length ? ': ' + escapeHtml(names.join(', ')) : ' (no pack uses it yet)'}</option>`; }).join('') + `<option value="${next}">Pool ${next} (new)</option>`;
}
function cdpNotObtainableText(d){ try{ if(isBasicPackSource(cardSourceOf(d)) && !basicPackTierOf(d)) return '⛔ ' + TX('ui.pk1-not-in-pack'); }catch(e){} return '⛔ Not obtainable: no source yet. Pick one above.'; }
function ceBindMapChips(box){ if(box && !box._ceBound){ box._ceBound = 1; box.addEventListener('click', e=>{ const b = e.target.closest('[data-ui52-map]'); if(b) pk1OpenMapCards(b.dataset.ui52Map); }); } }
function ceRefreshMapChips(kind){
  if(kind === 'status' || typeof editingCard === 'undefined' || !editingCard) return;
  const box = document.getElementById('ceMapChips'); if(!box || !box.closest('#editorOverlay')) return;
  const t = document.createElement('template'); let h = cardFirstMapHTML(editingCard).trim(); try{ h = EmojiStyle.htmlBlock(h); }catch(e){}   t.innerHTML = h; const nb = t.content.firstElementChild; if(!nb) return;
  box.replaceWith(nb); ceBindMapChips(nb);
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
function saveClaimedAchievements(){ try{ localStorage.setItem('bramblewood_arena_achievements', JSON.stringify(Array.from(myClaimedAchievements))); }catch(e){} }
function ui36AchvCardCount(def){ return achievementFactionCards(def.id) + (Array.isArray(def.cardIds) ? def.cardIds.length : 0); }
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
async function signOutAndSwitch(){
  const real = isSignedIn();
  await cloudSignOut();
  if(real){ try{ Object.keys(localStorage).filter(k=> /^(bramblewood|bw_)/.test(k) && !DEVICE_SETTING_KEYS.test(k) && k !== FIGHT_PAY_KEY).forEach(k=> localStorage.removeItem(k)); sessionStorage.clear(); }catch(e){} }
  location.reload();
}
async function walletSettle(cur, uid, load){
  if(!walletMine(cur, uid, load) && walletRec(uid)){ const { data, error } = await walletAsk(uid); if(error || !data || uid !== cloudUserId) return null; cur = data; }
  if(walletMine(cur, uid, load)){ walletKnow(cur, uid); return true; }
  walletTake(cur, uid); return false;
}
function walletTake(cur, uid){
  myCurrencies = {gold:Number(cur.gold)||0, gems:Number(cur.gems)||0, dust:Number(cur.dust)||0, metal:Number(cur.metal)||0,
    raidPoints: cur.raid_points!=null ? Number(cur.raid_points) : 3, raidPointsUpdatedAt: cur.raid_points_updated_at || null,
    kroon: Number((myCurrencies && myCurrencies.kroon) || 0), laurels: Number((myCurrencies && myCurrencies.laurels) || 0),
    kibble: Number((myCurrencies && myCurrencies.kibble) || 0), food: Number((myCurrencies && myCurrencies.food) || 0), beer: Number((myCurrencies && myCurrencies.beer) || 0),
    raidShards: cur.raid_shards && typeof cur.raid_shards === 'object' && (Object.keys(cur.raid_shards).length || walletRec(uid)) ? raidShardsClean(cur.raid_shards) : raidShardsClean(myCurrencies && myCurrencies.raidShards),
    blossoms: cur.blossoms != null ? Math.max(0, Number(cur.blossoms)||0) : Math.max(0, Number((myCurrencies && myCurrencies.blossoms) || 0))};
  walletSeenAt = Date.now(); walletPut({uid, at: cur.updated_at, b: walletRow(cur), s: [], t: null}); saveCurrencies(true);
}
function walletGranted(kind, n){ const v = walletAny(); if(v && kind in WALLET_CAP){ v.g = v.g || {}; v.g[kind] = (Number(v.g[kind]) || 0) + n; walletPut(v); } }
function cloudShardsRefused(error){ return !!error && error.code !== 'PGRST204' && error.code !== '42703' && /raid_shards/i.test(error.message || '') && !/could not find|column/i.test(error.message || ''); }
async function cloudCardRows(uid, cols){
  const rows = [];
  for(;;){
    let q = sbClient.from('player_card_unlocks').select(cols, {count: 'exact'}).eq('profile_id', uid); if(rows.length) q = q.gt('card_id', rows[rows.length - 1].card_id);
    const { data, error, count } = await q.order('card_id');
    if(error || !Array.isArray(data)) return {data: null, error: error || {message: 'no card rows'}};
    rows.push(...data);
    if(data.length >= (Number.isFinite(count) ? count : data.length < 1000 ? 0 : Infinity)) return {data: rows, error: null};
    if(!data.length) return {data: null, error: {message: 'card rows cut short'}};
  }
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
function econPayAll(src, obj){ const o = {}; Object.keys(obj || {}).forEach(k=>{ o[k] = typeof obj[k] === 'number' && ECON_HALVED_KINDS.indexOf(k) >= 0 ? econPay(src, k, obj[k]) : obj[k]; }); return o; }
function blossomsOpen(){ try{ return res3ForgeTabOpen('castles'); }catch(e){ return true; } }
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
function facilityTabsHTML(place, current, tabs){
  return `<div class="facility-tabs" role="tablist" aria-label="${escapeAttr(place)}">${tabs.map(([k, label])=> `<button type="button" role="tab" class="chip facility-tab ${current === k ? 'on' : ''} ${k === 'upgrades' && facilityUpgradeState(place).ready ? 'has-ready' : ''}" data-facility-tab="${escapeAttr(place)}:${k}" aria-selected="${current === k}">${escapeHtml(label)}</button>`).join('')}</div>`;
}
function openFacilityUpgrades(place){
  if(place === 'forge'){ forgeMode = 'facility'; codexSubTab = 'forge'; switchTab('codex'); }
  else if(place === 'nest'){ nestTab = 'upgrades'; switchTab('nest'); }
  else if(place === 'tavern'){ tavernTab = 'upgrades'; openTavern(); }
}
function energyUpgradesBought(){ try{ return Math.max(0, Math.min(ENERGY_UPGRADE_MAX, parseInt(localStorage.getItem(ENERGY_UPGRADES_KEY)||'0', 10) || 0)); }catch(e){ return 0; } }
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
function playAgainEnergyAttrs(m){
  if(!m || m.mode !== 'conquest' || !m.conquestNode || m.proFight || (m.refDeck && refPlayActive())) return '';
  const f = findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId); if(!f) return '';
  const c = fightEnergyCost(f.map, f.node), short = currentEnergy() < c;
  if(!m.adminTest && isDailyDungeonMap(f.map) && dungeonTicketsLeft() <= 0) return `data-energy-cost="${c}" data-no-keys="1" aria-disabled="true" title="${escapeAttr(dungeonNoKeysText())}"`;
  return `data-energy-cost="${c}" ${short ? 'aria-disabled="true"' : ''} title="${escapeAttr(short ? `Needs ${c}⚡; you have ${currentEnergy()}⚡.` : `Fight ${f.node.name} again · ${c}⚡`)}"`;
}
function saveCardPrestige(){ try{ localStorage.setItem('bramblewood_arena_prestige', JSON.stringify(myCardPrestige)); }catch(e){} }
function nextPrestigeTier(defId){
  const cur = getCardPrestige(defId);
  return cur<PRESTIGE_TIERS.length ? PRESTIGE_TIERS[cur] : null;
}
function rarityLessonPick(){
  const defs = getCardDefs(); let n = 0, best = null, bestI = -1;
  const floor = RARITY_TIER_BANDS.indexOf('veryrare');
  myUnlockedCardIds.forEach(id=>{ const d = defs[id]; if(!d || d.token || d.test || d.hero || d.cardType === 'materia') return; n++;
    const i = RARITY_TIER_BANDS.indexOf(d.rarity || 'common'); if(i >= floor && i > bestI){ best = d; bestI = i; } });
  return n > RARITY_LESSON_MIN_CARDS && best ? best : null;
}
function copyPaidLevels(id, c){ return Math.max(0, copyLevel(id, c) - copyBaseLevelOf(id)); }
function bestCopyIdx(id){ const o = copyOrder(id); return o.length ? o[0] : -1; }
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
function fuseAllCountFor(id, cap){ if(isFactionPoolDef(getCardDefs()[id])) return 0;   const a = myCardCopies[id] || []; return Math.min(copySpareIdx(id).length, copiesBeyondCap(a.length, cap)); }
function meltCard(id, uid){
  const v = meltCardValue(id, uid); if(!v) return null;
  const drop = new Set(disenchantableCopies(id, v.uid));
  myCardCopies[id] = (myCardCopies[id]||[]).filter((x, i)=> !drop.has(i));
  delete myForgeCredit[id]; saveForgeCredit(); { const c = copyByUid(id, v.uid); if(c) delete c.free; } setCopyLevel(id, v.uid, v.base);
  try{ invalidateCardDefs(); }catch(e){}
  grantCurrency('dust', v.dust); if(v.gold) grantCurrency('gold', v.gold); saveCurrencies();
  return v;
}
function isQuestOrBaseCard(d){ if(!d) return false; const r = d.rarity || ''; return r === 'starter' || r === 'quest' || r === 'questunique' || d.basic || cardSourceOf(d).kind === 'base' || (d.source && (d.source.kind==='quest' || d.source.kind==='map')); }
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
function playerMapReach(){ try{ const p = loadConquestProgress(); let hi = 0; mainConquestMaps().forEach(m=>{ if(!m.reserved && !m.endless   && isMapUnlocked(m, p)){ const n = mapNumberOf(m.id); if(n != null && n > hi) hi = n; } }); return hi; }catch(e){ return 999; } }
function limitBreakCard(defId, uid){
  const st = limitBreakState(defId, uid); if(!st.ok) return false;
  const c = st.cost; myCurrencies.dust -= c.dust; myCurrencies.gold -= c.gold; saveCurrencies();
  if(c.credit.dust || c.credit.gold) spendForgeCredit(defId, c.credit, uid);
  forgeSetCopyLevel(defId, uid, LIMIT_BREAK_LEVEL);
  try{ logTxn({action:'limitBreak', cardId:defId, cardName:(getCardDefs()[defId]||{}).name, source:'Forge limit break', before:10, after:LIMIT_BREAK_LEVEL}); }catch(e){}
  return true;
}
function spendForgeCredit(defId, used, uid){
  const c = forgeCreditOf(defId); myForgeCredit[defId] = {dust: Math.max(0, c.dust - (used.dust||0)), gold: Math.max(0, c.gold - (used.gold||0))}; if(!myForgeCredit[defId].dust && !myForgeCredit[defId].gold) delete myForgeCredit[defId]; saveForgeCredit(); }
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
function castleLevelUpCost(L, id){
  const raw = castleLevelUpCostRaw(L, id), out = {blossoms: Math.round(raw.dust * BRAMBLE_COST.blossomsPerDust), dust: Math.round(raw.dust * BRAMBLE_COST.normalShare), gold: Math.round(raw.gold * BRAMBLE_COST.normalShare)};
  if(raw.mats) out.mats = raw.mats; return out;
}
function castleCreditMigrate(){
  const cr = loadJSONKey(CASTLE_CREDIT_KEY); let ch = false;
  Object.keys(cr).forEach(id=>{ const c = cr[id]; if(!c || c.v === 2) return; ch = true;
    cr[id] = {v: 2, blossoms: Math.round((c.dust|0) * BRAMBLE_COST.blossomsPerDust), dust: Math.round((c.dust|0) * BRAMBLE_COST.normalShare), gold: Math.round((c.gold|0) * BRAMBLE_COST.normalShare)}; });
  if(ch) try{ localStorage.setItem(CASTLE_CREDIT_KEY, JSON.stringify(cr)); }catch(e){}
  return cr;
}
function castleNetCost(L, id){ const c = castleLevelUpCost(L, id), cr = castleCreditOf(id), b = c.blossoms || 0, cb = cr.blossoms || 0;
  return Object.assign({}, c, {blossoms: Math.max(0, b - cb), dust: Math.max(0, c.dust - (cr.dust||0)), gold: Math.max(0, c.gold - (cr.gold||0)), credit:{blossoms: Math.min(cb, b), dust: Math.min(cr.dust||0, c.dust), gold: Math.min(cr.gold||0, c.gold)}}); }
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
function nextDeckSlotStep(){ const n = deckSlotsOwned(); return DECK_SLOT_STEPS.find(s=> s.slot === n + 1) || null; }
function heroXpToNext(L){ return Math.round(10 + 1.5*L + 0.04*L*L); }
function heroXpSections(L){ const need = heroXpToNext(L), a = Math.round(need / 3); return {need, battle: a, materia: a, either: need - 2 * a}; }
function heroSkillValue(L){ return 1 + Math.floor(L/25); }
function heroRarityForLevel(L){ let r = 'common'; HERO_RARITY_STEPS.forEach(([at, k])=>{ if(L >= at) r = k; }); return r; }
function materiaStore(){
  if(!myMateria){ myMateria = {}; try{ if(typeof myHero!=='undefined' && myHero && myHero.materia) Object.assign(myMateria, myHero.materia); }catch(e){} saveMateria(); }
  return myMateria;
}
function socketRankOf(d){ const r = (d && d.rarity) || 'common'; let rank = r; try{ rank = rarityPartsOf(r).rank || r; }catch(e){} return rank; }
function gemFuse(kind){ if(gemFuseProblem(kind)) return null; if(!socketPay(GEM_FUSE_COST)) return null;
  const st = materiaStore(); st[kind] -= 2; st[kind + '2'] = (st[kind + '2'] || 0) + 1; saveMateria(); return {kind, into: kind + '2'}; }
function socketGemOfCopy(id, c){ return c && c.uid ? copySocketGem(id, c.uid) : null; }
function publicDeck(counts){ const out = Object.assign({}, counts||{}); delete out[HERO_ID]; return out; }
function deckPowerLevel(counts, leaderId){
  if(typeof BramblewoodAutobattle==='undefined') return 0;
  return BramblewoodAutobattle.deckLevelOf(getCardDefs(), counts, id=> Math.max(1, (myCardLevels||{})[id]||0), leaderId ? [leaderId] : []);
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
function saveDungeonRun(run){ try{ localStorage.setItem(DUNGEON_RUN_KEY, JSON.stringify(run)); }catch(e){} }
function liveQueueDeckOk(){
  if(deckTotal(myDeckCounts)!==DECK_SIZE){ showToast(TX('toast.your-main-deck-has-cards-it-2', {v1: deckTotal(myDeckCounts), DECK_SIZE}), 'warn'); return false; }
  return deckRankOkOrWarn(myDeckCounts, deckLeaderIds()) && liveCopyOkOrWarn(myDeckCounts);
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
function liveDisputeSend(m){
  m.liveReported = true; liveReportCancel();
  return sbClient.rpc('dispute_live_match', {p_match_id: m.liveMatchId}).then(r=> r.error && rpcMissing(r.error)
    ? sbClient.rpc('report_live_match_result_v2', {p_match_id: m.liveMatchId, p_winner_id: null}) : r)
    .then(r=> r && !r.error ? r.data : null, ()=> null);
}
function loadAsyncGhosts(){ try{ return JSON.parse(localStorage.getItem(ASYNC_GHOSTS_KEY)||'[]') || []; }catch(e){ return []; } }
function asyncStagePool(stage){
  const rec = loadAsyncGhosts().filter(g=> g.owner!==myGhostOwnerId());
  return Ghosts.buildStagePool(getCardDefs(), stage, rec, Date.now());
}
function liveTableMissing(error){ return !!error && (/does not exist|schema cache|relation/i.test(error.message||'') || error.code==='42P01' || error.code==='PGRST205'); }
function sf1Saves(d){ try{ const o = JSON.parse((d && d[SF1_SAVES]) || '{}'); return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } }
function sf1Last(last, row){ const at = sf1Saves(row)[sf1Device()]; return (sf1Open(last).find(q=> Date.parse(q.at) === at)) || last; }
function dlgHeld(){ stackSync(); return stackBusy(); }
function playFactionWarning(text){ const id = 'warn:' + text.slice(0, 24); DIALOGUES[id] = {lines:[{who:factionVoice(), text}]}; return playDialogue(id); }
function storyStageRun(script){ const out = []; for(const l of (script && script.lines) || []){ if(l.options || l.act || l.goto || l.label) break; out.push(l); } return out; }
function s1lTx(k){ return TX('ui.s1l-' + k); }
function s1lWho(w){ return factionVoice() === 'aurelia' ? ({shieldback:'aurelia', swiftpaw:'vesper'}[w] || w) : w; }
function s1lEnderDone(map){ const e = mapEnderNodeOf(map.id); return !!(e && (loadConquestProgress().completed || []).includes(conquestNodeId(map.id, e.key))); }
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
function storyTwoArrive(map){
  const n = storyTwoDown ? 0 : storyTwoDue(); if(!n) return false; s1lRun = true;
  const ok = ()=> currentTab === 'play' && playSubTab === 'conquest' && conquestSelectedMap === map.id && !s1lBusy() && !storyTwoHold();
  (async ()=>{ try{ await ensureGroup('story2').catch(()=>{ storyTwoDown = true; }); if(storyTwoDown) return; await sleep(1200);
      if(await s1lWhenFree(map, storyTwoHold) && await BramblewoodStory2.play(n, ok)) setDialogueFlag('s2:' + n, true); }catch(e){} finally{ s1lRun = false; if(storyTwoDown) storyGuideArrive(map); } })();
  return true;
}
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
function fix3MapZeroQuiet(mapId){ try{ return mapId === 'm1' && mapsPassed() >= 10; }catch(e){ return false; } }
function visitCuriosity(key, el){
  const c = MAP_CURIOSITIES.find(x=> x.key === key); if(!c) return;
  if(!mapTapGate(el, 2600)) return;
  if(fix3MapZeroQuiet(c.map)){ try{ fxHook('curioBubble', el); }catch(e){} fix3QuietTip(el, c.icon, c.name, 'seen:' + c.dialogue); return; }
  pzCall('wayCurio', c, el);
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
function wandererMysteryLineHTML(){ return `❓ Mystery Boosters: <b>${mysteryPacksLeft()} of ${MYSTERY_PER_VISIT}</b> left this visit`; }
function cpuAiLevelOfMatch(m){ if(!m) return 1; if(m.aiLevel != null) return m.aiLevel; if(m.mode === 'tutorial') return 0;
  if(m.conquestNode){ try{ const f = findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId); if(f && f.node) return cpuAiLevelForNode(m.conquestNode.mapId, f.node); }catch(e){} }
  return 1; }
function isAddedNode(mapId, key){ return ((nodeEdits[mapId]||{}).added||[]).some(n=> n.key===key); }
function cpuBramblePassive(node, cid){ const m = mapOfNode(node); return !!(m && cid && CPU_BRAMBLE_PASSIVE[m.id] === cid); }
function ruleShieldOf(node){ return Math.max(0, Math.round(shieldMapOf(node) * shieldRuleMult(node && node.kind))); }
function baseBrambleHp(node){
  const m = mapOfNode(node); if(!m || m.sub || mapNumberOf(m.id) !== 0 || !node) return null;
  const k = baseKind(node.kind || 'skirmish'); if(k === 'tutorial') return null;
  if(k === 'skirmish'){ const sk = m.nodes.filter(n=> baseKind(n.kind || 'skirmish') === 'skirmish'), i = Math.max(0, sk.findIndex(n=> n === node || n.key === node.key)); return BASE_BRAMBLE_HP.skirmish[Math.min(i, BASE_BRAMBLE_HP.skirmish.length - 1)]; }
  return k === 'elite' ? BASE_BRAMBLE_HP.elite : BASE_BRAMBLE_HP.boss;
}
function leadersShownFor(node, mapId){
  if(!node || node.virtual || node.kind === 'tutorial') return [];
  const own = Array.isArray(node.leaders) || node.leaderId;
  if(!own && !LEADER_KINDS.includes(baseKind(node.kind || 'skirmish'))) return [];
  try{ const defs = getCardDefs(); return skirmishLeadersOf(node, mapId).filter(id=> defs[id]); }catch(e){ return []; }
}
function skirmishCardScore(d){ return ((d.attack||0)*1.6 + (d.health||0)*0.6 + Object.keys(d.effects||{}).length*2) / (1 + (d.cost||0)*0.9 + (d.devilryCost||0)*1.2 + (d.prayerReq||0)*0.4 + (d.wait||0)*0.5) * ((d.effects||{}).ritual ? 0.35 : 1); }
function fieldGradeName(name, g){ g = Math.round(Number(g) || 1); if(!(g > 1)) return name; return g <= 3 ? TX('ui.tf20-grade-' + g, {name}) : name + ' ' + (['IV', 'V', 'VI'][g - 4] || g); }
function fkIcon(id){ return (FIELD_KIND_LOOK[id] || ['🌿'])[0]; }
function boonCountOf(deck, id){ try{ return boonDefOf(id) ? selfishBoonCount(getCardDefs(), deck || {}, id) : null; }catch(e){ return null; } }
function fieldRowGateTip(row){ try{ return row && fieldRowGated(row.key) ? revealGateTip(FIELD2[row.key].revealAfter) : ''; }catch(e){ return ''; } }
function fieldRowQTip(row){ return fieldRowGateTip(row) || (row && row.qTip) || 'Shows what it does once it first happens'; }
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
function gainOfLevel(L){ return gainTableAt(FORGE_MEAN_GAIN, L); }
function levelForGain(g){
  if(!(g > 0)) return 1;
  const pts = FORGE_MEAN_GAIN;
  for(let i = 1; i < pts.length; i++) if(g <= pts[i][0]) return pts[i-1][1] + (g - pts[i-1][0]) / (pts[i][0] - pts[i-1][0]) * (pts[i][1] - pts[i-1][1]);
  return 11;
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
function bwCardNotesApply(notes){ Object.keys(notes || {}).forEach(id=>{ const d = CARD_DEFS_BASELINE[id]; if(d && d.creatorNote == null) d.creatorNote = notes[id]; }); invalidateCardDefs(); }
function refMultiLabel(i, n, name){
  const nm = refDeckName(name); if(nm) return typeof TX === 'function' ? TX('ui.bal13-ref-deck', {i, n, name: nm}) : 'Reference ' + i + ' of ' + n + ': ' + nm;
  return typeof TX === 'function' ? TX('ui.ref5-deck', {i, n}) : 'Reference ' + i + ' of ' + n; }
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
function edEditCardBtnHTML(id){ return `<button type="button" class="ed-edit-card" data-ed-edit="${escapeAttr(id)}" title="${escapeAttr(TX('ui.ed-edit-card-tip'))}" aria-label="${escapeAttr(TX('ui.ed-edit-card'))}">✏️</button>`; }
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
function refreshQuestBadge(){
  const n = claimableQuestCount();
  document.querySelectorAll('#homeQuestsBtn .home-badge').forEach(b=> b.remove());
  if(n>0) document.querySelectorAll('#homeQuestsBtn').forEach(btn=>{ const s = document.createElement('span'); s.className = 'home-badge'; s.textContent = n; btn.appendChild(s); });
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
function pvpTicketsLeft(){ return Math.max(0, loadPvpTickets().count); }
function loadPvpDecks(){ try{ return JSON.parse(localStorage.getItem(PVP_DECKS_KEY)||'[]') || []; }catch(e){ return []; } }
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
function ambushTheftRoll(){ const cap = ambushTheftCap(), lo = Math.min(10, cap); return lo + Math.floor(Math.random() * (cap - lo + 1)); }
function rankAtLeast(have, need){
  if(!need) return true;
  if(!have) return false;
  return RANK_ORDER.indexOf(have) >= RANK_ORDER.indexOf(need);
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
function faction2TrackLineHTML(mapId, node){
  if(!node || node.kind === 'tutorial' || node.virtual || !factionMilestone(node)) return '';
  let nx = null; try{ nx = faction2TrackNext(); }catch(e){} const d = nx && getCardDefs()[nx.id]; if(!d) return '';
  const where = typeof nx.step === 'number' ? TX('ui.pg-map-n', {n: nx.step}) : TX('tutorial.tutorial'), tip = TX('ui.fx2-track') + '|' + TX('ui.fx2-track-tip');
  return `<div class="cnp-drops fx2-track"><span class="cnp-drops-l" tabindex="0" data-zoom-tip="${escapeAttr(tip)}">🧭 ${escapeHtml(TX('ui.fx2-track'))}</span> <span class="cnp-drop" role="img" aria-label="${escapeAttr(d.name + (nx.copies > 1 ? ' ×' + nx.copies : '') + ', ' + where)}"><span class="cnp-drop-tile" data-zoom="${escapeAttr(nx.id)}" tabindex="0" aria-hidden="true">${cardChipHTML(d, {noDefid:true})}</span><span aria-hidden="true">${nx.copies > 1 ? '×' + nx.copies + ' ' : ''}· ${escapeHtml(where)}</span></span></div>`;
}
function mapPaidNote(m){ const r = m.conquestRewardEarned || {};
  try{ localStorage.setItem(MAP_PAID_KEY, JSON.stringify({map: m.openedMap, xp: m.xpBefore == null ? 0 : loadXp().xp - m.xpBefore, gold: r.gold || 0, gems: m.conquestGemsEarned || 0})); }catch(e){} }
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
function skirmRefRating(parts){ const defs = getCardDefs(); return (parts || []).reduce((t, p)=>{ const d = defs[String(p[0]).split('~')[0]]; return t + (d ? (p[1] | 0) * ratingWeightOf(d) * ratingLevelFactor(+p[2] || 0) : 0); }, 0); }
function saveRefPlayPrefs(p){ try{ localStorage.setItem(REF_PLAY_KEY, JSON.stringify({on: !!p.on, set: p.set || refDefaultSet(), v: 2})); }catch(e){} }
function setXrefVs(entId, proId){ let o = {}; try{ o = JSON.parse(localStorage.getItem(XREF_VS_KEY) || '{}') || {}; }catch(e){} o[entId] = proId; try{ localStorage.setItem(XREF_VS_KEY, JSON.stringify(o)); }catch(e){} }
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
      <button type="button" class="btn small primary" id="forgeKeyCapBtn" ${c.ok ? '' : 'aria-disabled="true"'}>${escapeHtml(TX('ui.keyring-btn'))}${btnCostHTML(next.cost, next.strange ? [{icon:'🔮', need:next.strange, have:ownedCount('strange-materia'), label:strangeMateriaSourceText()}] : [])}</button></div>`
      : `<div class="fu-next"><span>${escapeHtml(TX('ui.keyring-max', {cap}))}</span></div>`}
  </div>`;
}
function dungeonWeekIndex(t){ return Math.floor((dungeonDayIndex(t) + 3) / 7); }
function dungeonSweepableFloor(map, node){ return !!(map && node && isDailyDungeonMap(map) && node.floor > 0 && node.floor <= dungeonBestFloor(map.id)); }
function dungeonNoKeysText(){ return TX('ui.dungeon-no-keys', {h: Math.max(1, Math.round(dungeonNextTicketMs() / 3600000)), cap: dungeonKeyCap()}); }
function dungeonBestFloor(mapId){ const s = loadDungeonTickets(), map = CONQUEST_MAPS.find(m=> m.id === mapId);
  return Math.max((s.best && s.best[mapId]) | 0, map ? dungeonFloorProgress(map).done : 0); }
function pl2ArenaTabsHTML(){
  let open = false; try{ open = gdPlayerOpen(); }catch(e){}
  const pane = sw2ArenaPane(), on = pane === 'coop', b = (k, ico, label, sel)=> `<button type="button" class="tab-btn ${sel ? 'active' : ''}" role="tab" aria-selected="${sel}" data-pl2-arena="${k}"><span class="tab-emoji" aria-hidden="true">${ico}</span> ${escapeHtml(label)}</button>`;
  return `<div class="pl2-arena-tabs" role="tablist">${b('modes', '🏅', TX('ui.sw2-ranked'), pane === 'modes')}${b('casual', '👥', TX('ui.sw2-casual'), pane === 'casual')}</div>`;
}
function dungeonKeyBadge(n){
  n = Math.max(0, Math.round(Number(n) || 0));
  return {n, text: String(n), empty: n <= 0, tip: `${dungeonTabLabel()} · ${n > 0 ? TX('ui.dungeon-keys-count', {n, cap: dungeonKeyCap()}) : dungeonNoKeysText()}`};
}
function dungeonKeyBtnHTML(id){
  if(!dailyDungeonsOpen()) return '';
  const k = dungeonKeyBadge(dungeonTicketsLeft());
  return `<button class="home-nav-btn dungeon-key-btn ${typeof playSubTab !== 'undefined' && playSubTab === 'dungeons' && currentTab === 'play' ? 'is-here' : ''}${k.empty ? ' is-empty' : ''}" id="${id}" type="button" title="${escapeAttr(k.tip)}" aria-label="${escapeAttr(k.tip)}"><span class="tab-emoji">🗝️</span><span class="dk-n" aria-hidden="true">${k.text}</span></button>`;
}
function gdCost(){ return CoopM ? CoopM.ENERGY_COST : 5; }
function gdFillerDeck(seed, seat){
  try{
    if(!Ghosts || !Ghosts.generateGhostDeck) return null;
    const all = gdDefs(), defs = {}; Object.keys(all).forEach(id=>{ const d = all[id]; if(d && !d.token && !d.test && !CoopM.unsupportedCard(d) && !CoopM.noSlotCard(d)) defs[id] = d; });
    return Ghosts.generateGhostDeck(defs, 1  , ((seed >>> 0) + 7919 * (seat + 1)) >>> 0);
  }catch(e){ return null; }
}
function gdDeckOk(){ try{ return deckSizeOkOrWarn(); }catch(e){ return true; } }
function gdCodeValid(v){ return /^[A-Z0-9]{4,6}$/.test(String(v || '')); }
function gdLocalCodes(){ try{ const o = JSON.parse(localStorage.getItem(GD_LOCAL_CODES_KEY) || '{}'), now = Date.now(); Object.keys(o).forEach(k=>{ if(!(o[k] > now)) delete o[k]; }); return o; }catch(e){ return {}; } }
function gdCpuDelay(T, seat){ const first = !T || (T.round | 0) <= 1, ms = Math.round(first ? 500 + Math.random() * 1000 : 500 + Math.random() * 2500); try{ (GD.cpuDrawn = GD.cpuDrawn || []).push({round: T ? T.round : 0, seat, ms}); if(GD.cpuDrawn.length > 60) GD.cpuDrawn.shift(); }catch(e){} return ms; }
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
function gdInvite(id, name){
  if(!sbClient || !id) return;
  try{ const ch = sbClient.channel('bw-coop-inv-' + id); ch.subscribe(st=>{ if(st !== 'SUBSCRIBED') return; ch.send({type: 'broadcast', event: 'invite', payload: {code: GD.code, from: cloudUserId, name: gdMyName()}}); setTimeout(()=>{ try{ sbClient.removeChannel(ch); }catch(e){} }, 4000); });
    showToast(TX('ui.ar3-invite-sent', {v1: name}), 'ok'); }catch(e){}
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
function markCardRewardsClaimed(nid){ const s0 = cardRewardsClaimed(); s0.add(nid); try{ localStorage.setItem(CARD_REWARD_CLAIMED_KEY, JSON.stringify([...s0])); }catch(e){} }
function swapRarityIndex(r){ const i = RARITY_TIER_BANDS.indexOf(r === 'basic' ? 'starter' : (r || 'common')); return i < 0 ? 1 : i; }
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
function deckSwapApply(s){
  const was = [s.out, s.in].map(id=> ({id, n: myDeckCounts[id] | 0, picks: deckCopyPicks(id)}));
  myDeckCounts[s.out]--; if(myDeckCounts[s.out] <= 0) delete myDeckCounts[s.out];
  myDeckCounts[s.in] = (myDeckCounts[s.in] | 0) + 1;
  setDeckCopyPicks(s.out, was[0].picks.slice(0, myDeckCounts[s.out] | 0));
  saveMyDeck(); renderMyDeckPanels();
  return ()=>{ was.forEach(w=>{ if(w.n) myDeckCounts[w.id] = w.n; else delete myDeckCounts[w.id]; setDeckCopyPicks(w.id, w.picks); }); saveMyDeck(); renderMyDeckPanels(); };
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
function raidClaimTierLabel(t){ return t === 'top1' ? TX('ui.i2-top-n', {n: 1}) : t === 'top10' ? TX('ui.i2-top-n', {n: 10}) : t === 'top50' ? TX('ui.i2-top-n', {n: 50})   : TX('results.raid-tier-participant'); }
function raidRewardCardHTML(id, from){
  const c = raidRewardCardInfo(id, from); if(!c) return '';
  return `<button type="button" class="rw3-card" data-rw3-card="${escapeAttr(id)}" aria-label="${escapeAttr(c.aria + '. ' + c.tip)}" title="${escapeAttr(c.tip)}">`
    + `<span class="rw3-tile">${cardTileHTML(c.d, {inPlay:true})}</span>`
    + `<span class="rw3-txt"><b class="rw3-name">${escapeHtml(c.name)}</b><span class="rw3-rarity"><i style="background:${escapeAttr(c.color)}" aria-hidden="true"></i>${escapeHtml(c.rarity)}</span><span class="rw3-from">🃏 ${escapeHtml(c.fromLabel)}</span></span></button>`;
}
function wireRaidHub(body){
  (body || document).querySelectorAll('[data-raid-open]').forEach(b=> b.addEventListener('click', ()=>{ selectedRaidId = b.dataset.raidOpen; raidView = 'raid'; renderRaidSubTab(document.getElementById('playSubBody')); try{ window.scrollTo({top: 0}); }catch(e){} }));
  (body || document).querySelectorAll('.raid-hub [data-raid-claim]').forEach(b=> b.addEventListener('click', ()=>{
    const def = liveRaidDefs().find(d=> d.id === b.dataset.raidId) || activeRaidDef(); if(!def) return;
    claimRaidReward(def, raidClaimsFor(def)[+b.dataset.raidClaim]); renderRaidSubTab(document.getElementById('playSubBody')); }));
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
function raidSmackTarget(m, round, i, a){ return raidSmackKind(round, a) === 'column' ? {kind:'column', col: raidPickColumn(m, round, i)} : {kind:'row', row: raidSmackRow(m, round, i)}; }
function raidRankBadgeHTML(rank, won){
  if(!rank) return '';
  const tip = won ? TX('results.raid-rank-won-tip') : TX('results.raid-rank-tip');
  return `<span class="conquest-rank-badge rank-${escapeAttr(rank)} raid-rank${won ? ' is-emblem' : ''}" title="${escapeAttr(tip)}">${won ? '<i class="raid-rank-crest" aria-hidden="true">✦</i>' : ''}${escapeHtml(TX('results.raid-rank', {rank}))}</span>`;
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
function tutorialRewards2Cfg(){ const cfg = (typeof tutorialCfg!=='undefined' && tutorialCfg) || {}; return Object.assign({}, STARTER_CFG_DEFAULT.rewards2, cfg.rewards2 || {}); }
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
function tutRewardOverlay(cls){
  const ov = document.createElement('div'); ov.className = 'modal-overlay starter-step tut-reward ' + (cls || '');
  if(!reducedMotion()) ov.classList.add('is-popping');
  return ov;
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
function battleModePickerHTML(nid){
  const cur = conquestBattleModePick[nid] || CONQUEST_DEFAULT_MODE;
  return `<div class="battle-mode-picker" role="radiogroup" aria-label="Battle type">
    <div class="bmp-label">Battle type</div>
    <div class="bmp-options">${Registry.battleModes().map(v=>
      `<button type="button" class="btn small ${v.id===cur?'primary':'ghost'}" role="radio" aria-checked="${v.id===cur}" data-battlemode="${v.id}">${v.icon} ${v.label}</button>`).join('')}</div>
    <div class="bmp-blurb">${(Registry.battleMode(cur)||{}).blurb||''}</div>
  </div>`;
}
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
function fightPayNote(m){ const fr = m.fightReward, v = fightPayRead(); if(fr.noted && !v[m.fightSession]) return; v[m.fightSession] = {uid: cloudUserId, pay: fr.local, r: {v: 1, winner: 1, round: m.round, rank: m.conquestRankEarned || null, firstClear: !!m.fightFirstClear}}; fightPayOwn.add(m.fightSession); Object.keys(v).slice(0, -20).forEach(k=> delete v[k]); fightPayPut(v);
  fr.noted = walletNum((fightPayRead()[m.fightSession] || {}).pay) === walletNum(fr.local); }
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
function expeditionUpdate(fn){
  const R = BramblewoodRogue, s = expeditionLoad(), out = fn(s); if(!out) return out;
  if(s.run && s.run.over && !s.run.counted) expeditionCount(s);
  try{ localStorage.setItem(R.KEY, JSON.stringify(s)); }catch(e){}
  return out;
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
function expeditionRng(rg){ let cur = null; const rnd = ()=>{ rg.rn = (rg.rn || 0) + 1; return cur(); };
  rnd.round = (r, skip)=>{ cur = seededRng(hashStr(rg.seed + ':' + r)); rg.rn = 0; for(let i = 0; i < (skip | 0); i++) rnd(); }; rnd.round(0); return rnd; }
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
function eng35ShapeText(v){
  if(v == null) return '';
  if(typeof v !== 'object') return String(v);
  if(Array.isArray(v)) return '[' + v.join(', ') + ']';
  return Object.keys(v).map(f=> f + ' ' + (f === 'gives' ? eng35GivesText(v[f]) : eng35ShapeText(v[f]))).join(' · ');
}
function ui47YesIds(top, mapId, ok){
  try{ if(!adminModeEnabled) return null; const isSub = ui44IsSub(mapId);
    if(!isSub && (mpIsSub(mapId) || !ui37MapsData().some(m=> m.id === top))) return null;
    const defs = getCardDefs(); return [...new Set(ui47YesList(isSub ? mapId : top).concat(!isSub && mapNumberOf(top) === 0 ? [...mc3TutSet()].filter(id=> mc3Flag(top, id) === 'yes') : []))].filter(id=> defs[id] && ok(id));
  }catch(e){ return null; }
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
function ui47YesList(top){ const e = ui37Ent(top), no = e.no || []; return [...new Set(e.yes.concat(ui47AdminOf(top).filter(x=> !no.includes(x))))]; }
function rw3CodeOf(id){ const at = rw3NodeOf(id), i = at.indexOf(':'); return i < 0 ? '' : skirmishCode(at.slice(0, i), at.slice(i + 1)); }
function rw3GeneralIds(defs){ return Object.keys(defs).filter(id=>{ const d = defs[id]; return !d.derivedFrom && rw3IsBaby(d) && copiesOwned(id) < rw3Want(d); }); }
function rw3Toggle(key, id, on, free){
  const st = rw3State, drop = f=>{ const o = {}; Object.keys(st[f] || {}).forEach(k=>{ const l = st[f][k].filter(x=> x !== id); if(l.length) o[k] = l; }); st[f] = o; };
  if(on && !free && ((st.r || {})[key] || []).filter(x=> x !== id).length >= RW3_MAX){ showToast(TX('ui.rw3-max', {n: RW3_MAX}), 'warn'); return false; }
  drop('r'); drop('f');
  if(on){ const f = free ? 'f' : 'r'; st[f][key] = (st[f][key] || []).concat(id); } else if(st.node){ st.node = Object.assign({}, st.node); delete st.node[id]; }
  rw3Commit(); return true;
}
function rw3CtlHTML(key, id, d, free){
  const rew = rw3IsReward(d), mine = rew && rw3MapOf(id) === key, gen = rw3IsBaby(d), A = ' data-ps1-menu="rw3"';
  if(!key && !gen) return '';
  const tog = key ? `<label class="rw3-chk"><input type="checkbox" data-rw3-t${A}${mine ? ' checked' : ''}> 🎁 ${escapeHtml(TX('ui.ui22-role-reward'))}</label>` : '';
  const sel = mine ? `<select data-rw3-node${A} aria-label="${escapeAttr(TX('ui.rw3-fight'))}" title="${escapeAttr(TX('ui.rw3-fight'))}">${rw3Fights(key).map(n=>{ const v = key + ':' + n.key; return `<option value="${escapeAttr(v)}"${v === rw3NodeOf(id) ? ' selected' : ''}>${escapeHtml(skirmishCode(key, n.key))}</option>`; }).join('')}</select>` : '';
  const cap = maxCopiesForRarity(d.rarity || 'common'), nn = (rw3State.n || {})[id];
  const num = rew || gen ? `<label class="rw3-n" title="${escapeAttr(TX('ui.rw3-count-tip', {cap}))}">×<input type="number" min="0" max="9" inputmode="numeric" data-rw3-n${A} value="${nn == null ? 1 : nn}" aria-label="${escapeAttr(TX('ui.rw3-count-tip', {cap}))}"></label>` : '';
  return `<span class="rw3-ctl" data-rw3-id="${escapeAttr(id)}" data-rw3-key="${escapeAttr(key || '')}"${free ? ' data-rw3-fr="1"' : ''}>${tog}${sel}${num}</span>`;
}
function rw3FightIndex(){
  const out = new Map();
  (typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []).forEach(m=>{ if(m.tower || m.endless || m.reserved) return; const no = mapNumberOf(m.id); if(no == null) return;
    (m.nodes || []).forEach(n=>{ let ids = []; try{ ids = nodeFirstClearCardIds(m.id, n.key); }catch(e){} ids.forEach(id=>{ if(!out.has(id)) out.set(id, []); out.get(id).push({code: skirmishCode(m.id, n.key), no, top: mpTopOf(m.id)}); }); }); });
  out.forEach(l=> l.sort((a, b)=> a.no - b.no));
  return out;
}
function mc3MapSelectHTML(cur){
  const opt = (v, t)=> `<option value="${escapeAttr(v)}"${v === cur ? ' selected' : ''}>${escapeHtml(t)}</option>`, label = m=> (m.icon ? m.icon + ' ' : '') + m.name, seen = new Set();
  const mains = mainConquestMaps().filter(m=> !m.reserved && mapNumberOf(m.id) != null).sort((a, b)=> mapNumberOf(a.id) - mapNumberOf(b.id)).map(m=> opt(m.id, mapNumberOf(m.id) + ' · ' + label(m)) + mpSubsOf(m.id).filter(x=> ui44IsSub(x.id)).map(x=>{ seen.add(x.id); return opt(x.id, '\u00a0\u00a0\u00a0↳ ' + label(x)); }).join('')).join('');
  return `<select class="mc3-map" data-mc3-map aria-label="${escapeAttr(TX('ui.mc3-map'))}">${opt('T', 'T · ' + TX('tutorial.tutorial'))}${mains}${ui44ProsSubs().filter(x=> !seen.has(x.id)).map(x=> opt(x.id, label(x))).join('')}</select>`;
}
function ui44IsSub(id){ const m = id ? mpMapById(id) : null; return !!(m && m.sub && !m.reserved && !m.endless && !m.tower && m.id !== 'mtut'); }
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
function ui29PicksOf(key){
  const out = {cut: [], accept: [], reject: [], added: ui29AddedOf(key)};
  Object.keys(ui29Picks).forEach(k=>{ const i = k.indexOf('|'); if(i < 0 || k.slice(0, i) !== key) return; const v = ui29Picks[k]; if(out[v]) out[v].push(k.slice(i + 1)); });
  return out;
}
function ui29ShelfEditHTML(p){ return adminModeEnabled && p && p.id ? `<span class="ui29-shelf-edit" role="button" tabindex="0" data-ui29-open="${escapeAttr(p.id)}" title="${escapeAttr(TX('ui.ui29-edit-tip'))}" aria-label="${escapeAttr(TX('ui.ui29-edit-tip') + ': ' + p.name)}">${escapeHtml(TX('ui.ui29-edit'))}</span>` : ''; }
function sbContextLine(d, cfg){ const B = BramblewoodBudget, e = (d && d.effects) || {}, f1 = v=> Math.round(v * 10) / 10;
  const own = Object.keys(e).map(k=>{ const cx = B.contextS && B.contextS(k, e[k], inner=> sbPriceS({effects: inner, attack: d && d.attack}, cfg).S  ); if(!cx) return ''; const sd = SKILL_DEFS.find(x=> x.key === k);
    return TX('ui.budget-context-card', {skill: sd ? sd.label : k, k: cx.mult, inner: f1(cx.inner), s: f1(cx.S)}); }).filter(Boolean);
  return `<small style="color:var(--ink-muted); display:block">${escapeHtml(TX('ui.budget-context', {k: B.CONTEXT_MULT}))}${own.length ? ' ' + escapeHtml(own.join(' · ')) : ''}</small>`; }
function decoSave(st){ try{ localStorage.setItem(DECO_KEY, JSON.stringify(st)); }catch(e){} }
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
function testKitAllCards(m, pid){ const r = m.players[pid].row; return [...r.left, ...r.center, ...r.right].filter(c=>c.hp>0); }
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
function closeTkMenu(){ const m = document.getElementById('tkCtxMenu'); if(m) m.remove(); }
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
function fxlHqFill(P, sc){ [1, 2].forEach(pid=>{ const hq = P[pid].hq; hq.hp = (pid === 1 && sc && sc.hqHurt > 0) ? Math.max(1, Math.min(hq.hp, hq.maxHp)) : hq.maxHp; }); }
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
function packsetSave(){ try{ localStorage.setItem(PACKSET_KEY, JSON.stringify(packsetState)); }catch(e){} }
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
function adminu1ErrorText(err){
  const s = String((err && (err.message || err.code)) || err || '');
  if(/PGRST202|42883|does not exist|not find the function|schema cache/i.test(s) || (err && err.code === 'PGRST202')) return TX('ui.adminu1-missing');
  if(/42501|not allowed|permission denied/i.test(s)) return TX('ui.adminu1-denied');
  return TX('ui.adminu1-error', {msg: s || '?'});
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
function saveDeckLooks(){ try{ localStorage.setItem(DECK_LOOKS_KEY, JSON.stringify(deckLooksAll())); }catch(e){} }
function setDeckLook(id, key, delta){
  const all = deckLooksAll(), l = Object.assign({}, deckLooksFor(id)); l[key] = Math.max(0, (l[key]|0) + delta); if(!l[key]) delete l[key];
  if(Object.keys(l).length) all[id] = l; else delete all[id];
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
function deckCopyPicks(id){ const all = deckLooksAll(), p = all['~picks'] && all['~picks'][id]; const a = myCardCopies[id] || [];
  return Array.isArray(p) ? p.filter(u=> a.some(c=> c && c.uid === u)) : []; }
function setDeckCopyPicks(id, uids){ const all = deckLooksAll(); const p = all['~picks'] = (all['~picks'] && typeof all['~picks'] === 'object') ? all['~picks'] : {};
  if(uids && uids.length) p[id] = uids.slice(); else delete p[id]; if(!Object.keys(p).length) delete all['~picks']; }
function deckCopyUidsFor(id, n){
  const a = myCardCopies[id] || [], out = deckCopyPicks(id).slice(0, Math.max(0, n));
  copyOrder(id).forEach(i=>{ if(out.length < n && a[i] && a[i].uid && !out.includes(a[i].uid)) out.push(a[i].uid); });
  return out;
}
function neFanLater(){ if(!neFanState) return; clearTimeout(neFanState.t); neFanState.t = setTimeout(neFanClose, 260); }
function ui35SetDeckView(v){ deckCardView = v === 'compact' ? 'compact' : 'full'; try{ localStorage.setItem(UI35_DECK_VIEW_KEY, deckCardView); }catch(e){} }
function deckSwapCornerHTML(id, d){ return swapEligibleDef(d) && id !== myLeaderId ? `<button type="button" class="dchip-swap" data-swap="${id}" aria-label="${escapeAttr(TX('ui.deck2-suggest-for', {name: d.name}))}" title="${escapeAttr(TX('ui.deck2-suggest-for', {name: d.name}))}">⇄</button>` : ''; }
function portentRuleset(p){
  const rules = {}; let battleMode = 'open';
  p.effects.forEach(f=>{ if(f.rules) Object.assign(rules, f.rules); if(f.terrain) rules.terrain = f.terrain; if(f.battleMode) battleMode = f.battleMode; });
  const name = (p.holiday ? p.holiday + ': ' : p.strange ? 'Strange day: ' : '') + p.effects.map(f=> f.name).join(' · ');
  return {id:'daily-' + p.day, icon: p.effects.map(f=> f.icon).join(''), name, text: p.effects.map(f=> f.text.replace(/\.?$/, '.')).join(' ') + ' Whoever plays second starts with +1 Shield on its bramble.',
    rules, secondDraw:1, battleMode, portent: p};
}
function envCardHTML(row, i, artKey){
  const def = {id:'__fieldcond', name: row.name.replace(/ · .*$/, ''), icon: row.icon, art: fieldArtOf(artKey), rarity:'common', field:{label:'🌿 <span class="fl-w">Environment</span>', title: row.text}};
  return matchFieldTileHTML(def, `field-cond env-card biome-${fieldEnvBiome(String(row.key).replace(/^field:/, ''))}`, `tabindex="0" role="img" style="--i:${i}" title="${escapeAttr(row.name + ': ' + row.text)}" aria-label="${escapeAttr('Environment: ' + row.name + '. ' + row.text)}"`,
    `<div class="env-line">${escapeHtml(row.short || '')}</div><div class="env-ribbon" aria-hidden="true">Environment</div>`);
}
function showFacingAll(uids){ clearFacing(); (uids || []).forEach(u=> showFacing(u, {keep:true})); }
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
function spawnEntranceSettleMs(count, mult){
  const dur = entranceCardTweenDur(mult);
  const sharp = sharpBoard();
  const perCardTweenSec = sharp ? Math.max(.14, dur*0.85) + Math.max(.08, dur*0.25) - 0.02 : Math.max(.2, dur*0.85) + Math.max(.12, dur*0.4) - 0.02;
  const staggerTailSec = Math.max(0, (count||1)-1) * (sharp ? 0.03 : 0.05);
  return Math.round((staggerTailSec + perCardTweenSec) * 1000);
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
function rc1InRitual(c){ try{ const m = matchState; if(!c || !m || !m.engine || !m.engine.inRitual || !m.players) return false;
  const d = getCardDefs()[c.defId]; if(!(d && d.effects && d.effects.ritual)) return false;
  const live = c.ritualBase ? c : [m.players[1], m.players[2]].flatMap(pl=> pl ? [...pl.row.left, ...pl.row.center, ...pl.row.right] : []).find(x=> x && x.uid === c.uid);
  return !!(live && live.ritualBase && m.engine.inRitual(live, m.players)); }catch(e){ return false; } }
function rc1ChainPipsHTML(c){ const n = c && c.chained ? Math.max(0, c.chains || 0) : 0; if(!n) return '';
  return `<div class="shell-up chain-pips" title="${escapeAttr(TX('ui.rc1-chain-tip', {n}))}">${'<i></i>'.repeat(Math.min(6, n))}</div>`; }
function isFieryDef(d){ return !!(d && (d.dmgType==='heat' || (d.archetypes||[]).includes('Volcanic'))); }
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
function vis4ShieldCount(el, from, to, gone){
  if(!el) return; if(el._vis4t) clearInterval(el._vis4t);
  const steps = Math.max(1, from - to), ms = Math.max(40, Math.min(60, Math.round(350 / steps))); let n = from;
  const fin = ()=>{ ui11ShieldSet(el, to); el.classList.toggle('is-one', to === 1 || (!!gone && from <= 1));   el.classList.remove('vis3-shield-pop'); void el.offsetWidth; el.classList.add('vis3-shield-pop');
    if(gone){ el.classList.add('vis4-shield-zero'); setTimeout(()=>{ el.classList.remove('vis3-shield-pop'); el.classList.add('vis4-shield-out'); setTimeout(()=> ui11ShieldChipGone(el), 470); }, 420); } };
  if(reducedMotion() || steps <= 1){ fin(); return; }
  el._vis4t = setInterval(()=>{ n -= 1; if(n <= to){ clearInterval(el._vis4t); el._vis4t = null; fin(); return; } ui11ShieldSet(el, n); }, ms);
}
function eng15CowerChip(e, on){
  const v = e && e.cower, n = typeof v === 'number' && v > 0 ? Math.round(v) : 0;
  const tip = n ? TX(on ? 'ui.eng15-cower-live' : 'ui.eng15-cower-tip', {n}) : `Cower (${v === 'flee' ? 'Flee' : 'Shell'}): hit last turn, it ${v === 'flee' ? 'backs off' : 'hides'} this turn`;
  const lit = on ? ' style="color:#2a7fc0;background:rgba(90,180,255,.28);border-radius:999px;box-shadow:0 0 0 1.5px rgba(108,200,255,.9),0 0 8px rgba(108,200,255,.6);padding:0 2px"' : '';
  return `<span class="ab-cower${on ? ' cower-live' : ''}" title="${escapeAttr(tip)}"${lit}>${iconHTML('cower', '🫣')}${on && n ? `<small class="cower-n">🛡${n}</small>` : ''}</span>`;
}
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
function trSideMine(side){ try{ return !!matchState && side === matchState.sideOf(viewerHandPid(matchState)); }catch(e){ return true; } }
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
function fieldResourcesHTML(m){ return fieldResSideHTML(m, true) + fieldResSideHTML(m, false); }
function zonePeekGroup(list){ const order = [], cnt = new Map(); list.slice().reverse().forEach(e=>{ const id = e && (e.defId || e); if(!id) return; if(!cnt.has(id)){ cnt.set(id, 0); order.push(id); } cnt.set(id, cnt.get(id) + 1); }); return order.map(id=> zonePeekMiniHTML(id, cnt.get(id))).join(''); }
function isLowHp(c){ return !!(c && c.maxHp>0 && c.hp/c.maxHp<=0.25); }
function displayHqDamage(mm, side, dmg){
  if(!mm || !mm.displayHqHp){ updateHqHpDisplay(side); return; }
  let left = Math.max(0, dmg||0);
  if(mm.displayHqShield && mm.displayHqShield[side] > 0 && left > 0){ const soak = Math.min(mm.displayHqShield[side], left); mm.displayHqShield[side] -= soak; left -= soak; }
  mm.displayHqHp[side] = Math.max(0, mm.displayHqHp[side] - left);
  updateHqHpDisplay(side, mm.displayHqHp[side]);
}
function playChainBreakFlourish(uid){
  const el = boardCardEl(uid); if(!el) return;
  const chainEl = el.querySelector('.chain-overlay'); if(!chainEl){ el.classList.remove('is-chained'); return; }
  chainEl.classList.add('chain-breaking');
  setTimeout(()=>{ chainEl.remove(); el.classList.remove('is-chained'); }, 520);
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
function impactDust(el){
  if(!el || !hasGsap() || !fxAtLeast('low')) return;
  const r = el.getBoundingClientRect();
  const d = document.createElement('span'); d.className = 'impact-dust'; d.setAttribute('aria-hidden','true');
  d.style.cssText = `left:${r.left + r.width/2}px; top:${r.bottom - 6}px; width:${r.width*1.1}px;`;
  document.body.appendChild(fxShown(d));
  gsap.fromTo(d, {scaleX:.4, opacity:.75}, {scaleX:1.5, opacity:0, duration:.55, ease:'power2.out', onComplete:()=> d.remove()});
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
function tideTipLines(k){ return (skillHiddenNow('tide') ? TIDE_TIPS_HIDDEN : TIDE_TIPS)[k] || []; }
function matchFieldTileHTML(def, cls, attrs, badges){
  const html = cardTileHTML(def, {inPlay:true, size:'compact'  , extraClass:'match-field-tile ' + cls, extraAttrs: attrs});
  return badges ? html.replace(/<\/div>\s*$/, badges + '</div>') : html;
}
function fieldPipOf(row){ if(!row) return ''; if(FIELD_PIP[row.key]) return FIELD_PIP[row.key]; if(row.fkOn) return row.fkOn === 'round' ? '⏱' : row.fkOn === 'spawn' ? '⬆️' : '';   const g = row.bossGimmick && bossGimmickDefOf(row.bossGimmick); return g && g.every ? '⏱' : ''; }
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
function econ4ShelfHTML(){
  const c = COS.load(), have = econ4Laurels(), items = COS.shelf().sort((a, b)=> a.source.price - b.source.price);
  if(!items.length) return '';
  const tiles = items.map(it=>{ const own = COS.isOwned(it.id, c), on = own && COS.worn(cos2SlotFor(it, cos2Ctx()), c) === it.id, price = it.source.price, short = !own && have < price, ask = econ4Pend === it.id;
    const sub = own ? (on ? TX('ui.cos2-worn') : TX('ui.cos2-wear-it')) : short ? TX('ui.econ4-need', {n: price - have}) : ask ? TX('ui.econ4-again') : `${CURRENCY_META.laurels.glyph} ${price}`;
    return `<button type="button" class="cos2-tile${own ? '' : short ? ' is-locked' : ''}${on ? ' is-on' : ''}" data-econ4-id="${escapeAttr(it.id)}" style="--cos-r:${cos2RarColor(it.rarity)}" ${short ? 'aria-disabled="true"' : ''} aria-label="${escapeAttr(`${it.name}, ${rarityLabelOf(it.rarity)}, ${own ? sub : price + ' ' + CURRENCY_META.laurels.label}`)}">
      <span class="cos2-glyph" aria-hidden="true">${cos2GlyphHTML(it)}</span><span class="cos2-nm">${escapeHtml(_t(it.name))}</span><small>${escapeHtml(sub)}</small></button>`; }).join('');
  return `<section class="ar3-panel ar3-shelf" aria-label="${escapeAttr(TX('ui.econ4-shelf'))}"><div class="ar3-today-head"><h3>${CURRENCY_META.laurels.glyph} ${escapeHtml(TX('ui.econ4-shelf'))}</h3><span class="ar3-chip"><span aria-hidden="true">${CURRENCY_META.laurels.glyph}</span> <b>${have}</b></span></div><div class="cos2-grid">${tiles}</div></section>`;
}
function cos2PinnedBadgesHTML(ctx, ep){ const earned = cos2EarnedBadges(ep), html = COS.profile().badges.map(id=> earned.find(d=> d.id === id)).filter(Boolean).slice(0, COS.badgeSlots(ctx))
  .map(d=> `<span class="cos2-badge" title="${escapeAttr(_t(d.title))}" aria-label="${escapeAttr(_t(d.title))}">${escapeHtml(d.icon || '🏅')}</span>`).join('');
  return html ? `<span class="cos2-badges">${html}</span>` : ''; }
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
function pushLog(ev){ if(typeof fxLib!=='undefined' && fxLib && fxLib.cap && matchState && matchState.fxLib) fxLib.cap.push(ev);   if(!matchState || ev.type==='triggerFired') return; if(ev && ev._round == null) ev._round = matchState.round || 0;   try{ tallyMatchStat(matchState, ev); }catch(e){}   matchState.log.push(ev); if(matchState.log.length>200) matchState.log.shift(); renderLogLine(ev); }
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
function rewardWorthDeckPrompt(id, level){
  const d = getCardDefs()[id]; if(!d || isEggRewardCard(d)) return false;
  if(level === undefined){ try{ level = collectionStats().levelSum; }catch(e){ level = 0; } }
  return Math.max(0, RARITY_TIER_BANDS.indexOf(d.rarity || 'common')) >= collectionRarityFloor(level);
}
function isEggRewardCard(d){ return !!(d && d.hatchInto && (/^egg-/.test(d.id || '') || (d.source && d.source.egg))); }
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
function res3MapBannerHTML(mapId, opened){
  const map = CONQUEST_MAPS.find(x=> x.id === mapId); if(!map) return '';
  const n = (map.nodes || []).filter(x=> x.kind !== 'tutorial' && x.kind !== 'raidboss' && !x.hidden).length, num = (()=>{ try{ return mapNumberOf(mapId); }catch(e){ return null; } })();
  return `<div class="res3-map-banner map-theme-${escapeAttr(mapId)}${MAP_ART_IDS.has(mapId) ? ' has-art' : ''}" tabindex="0" data-tip="${escapeAttr(TX('results.new-conquest-region', {blurb: map.blurb || ''}))}"><span class="res3-mb-kicker">${escapeHtml(TX('results.res3-new-map'))}${num != null ? ` · ${escapeHtml(TX('results.res3-map-n', {n: num}))}` : ''}</span><b class="res3-mb-name">${map.icon ? `<span aria-hidden="true">${map.icon}</span> ` : ''}${escapeHtml(map.name)}</b><span class="res3-mb-fights">${escapeHtml(TX('results.res3-map-fights', {n: Math.max(n, opened || 0)}))}</span></div>`;
}
function raidersTookHTML(m){
  const r = m.raidersTook || {}, n = r.n || 0, glyph = (CURRENCY_META.gold || {}).glyph || '🍁';
  const coins = n > 0 ? Array.from({length:9}, (_, k)=>{ const a = (k / 9) * Math.PI * 2 + 0.4, d = 46 + (k % 3) * 14; return `<i style="--dx:${(Math.cos(a)*d).toFixed(0)}px; --dy:${(Math.sin(a)*d*0.6 - 10).toFixed(0)}px; --d:${(k*0.04).toFixed(2)}s">${glyph}</i>`; }).join('') : '';
  return `<p class="wl-raiders">${n > 0 ? `🏃 The raiders ran off with <b>${n}</b> ${glyph} Maple Leaves.` : '🏃 The raiders found your purse empty and ran off.'}${coins ? `<span class="wl-raid-coins" aria-hidden="true">${coins}</span>` : ''}</p>`;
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
function loot1Eligible(m){ if(!m || m.mode !== 'conquest' || !m.conquestNode || m.adminTest || m.towerReplay || m.rewardDuplicate || m.coop || m.raidFull) return false; const n = chest1NodeOf(m); return !(n && n.kind === 'tutorial'); }
function replayGuardSnap(c){ c = c || {}; return {shield:c.shield||0, tempHp:c.tempHp||0, shellUntil:c.shellUntil, shellArmor:c.shellArmor||0, thornsBonus:c.thornsBonus||0, smoke:c.smoke||0, exposed:c.exposed||0}; }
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
function fix3PinLogSoon(log){
  fix3LogPinEl = log; if(fix3LogPinRaf) return;
  const run = ()=>{ fix3LogPinRaf = 0; const lg = fix3LogPinEl; fix3LogPinEl = null; if(!lg || !lg.isConnected) return; battleLogSync(lg); pinBattleLog(lg); };
  fix3LogPinRaf = (typeof requestAnimationFrame === 'function' && !(typeof document !== 'undefined' && document.hidden)) ? requestAnimationFrame(run) : setTimeout(run, 0);
}
function battleLogAtBottom(log){ return log.scrollHeight - log.scrollTop - log.clientHeight < BATTLE_LOG_PIN_PX; }
function playRowsOf(cfg){ const v = cfg && cfg.playRows; return PLAY_ROWS.includes(v) ? v : PLAY_ROWS_DEFAULT; }
function matchPlayRows(m){ if(!m) return 'any'; if(m.raidFull) return 'own'; return PLAY_ROWS.includes(m.playRows) ? m.playRows : 'any'; }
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
function spiteBristleVfx(el){ fx7Run(el, 900, (add, r)=>{ add('rim', '--c:#8c1c1c;', [{opacity:0}, {opacity:.9, offset:.2}, {opacity:0}], {still:true, ms:600, peak:.8});
  for(let i = 0; i < 8; i++){ const a = i*45 + 22, rad = a/57.3, R = Math.min(r.width, r.height)*.5, x = r.width/2 + Math.sin(rad)*R*.9 - 4, y = r.height/2 - Math.cos(rad)*R*.95 - 17;
    const f = (d, sy, op)=> ({transform:`rotate(${a}deg) translateY(${-d}px) scaleY(${sy})`, opacity:op});
    add('thorn', `left:${x}px; top:${y}px;`, [f(0, .2, 0), Object.assign(f(7, 1, 1), {offset:.25, easing:'ease-out'}), Object.assign(f(7, 1, 1), {offset:.6}), f(0, .2, 0)], {ms:680, delay:(i % 2)*40, ease:'linear'}); } }); }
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
function bnHost(){
  const bf = document.getElementById('battlefieldEl'); if(!bf) return null;
  let h = bf.querySelector(':scope > .bn-host');
  if(!h){ h = document.createElement('div'); h.className = 'bn-host'; h.id = 'battleNoticeHost'; h.setAttribute('role', 'status'); h.setAttribute('aria-live', 'polite'); bf.appendChild(h); }
  if(BN.cur && BN.cur.el.parentNode !== h) h.appendChild(BN.cur.el);
  return h;
}
function statPillPulse(uid, dir, which){
  const el = boardCardEl(uid); if(!el) return;
  const pill = el.querySelector(which === 'hp' ? '.stats .hp' : '.stats .atk'); if(!pill) return;
  const cls = dir === 'up' ? 'stat-pump' : 'stat-drain';
  pill.classList.remove('stat-pump', 'stat-drain'); void pill.offsetWidth; pill.classList.add(cls);
  setTimeout(()=> pill.classList.remove(cls), 900);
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
function noteCastleShot(ev){
  if(castleShotKinds.size > 200) castleShotKinds.clear();
  if(ev && ev.type === 'statusFx' && (ev.kind === 'herbBane' || ev.kind === 'castleBolt') && ev.targetUid != null) castleShotKinds.set(String(ev.targetUid), ev.kind === 'herbBane' ? 'bane' : 'bolt');
}
function castleShotKind(ev){ return (ev && ev.targetUid != null && castleShotKinds.get(String(ev.targetUid))) || null; }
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
function bossGimmickDefOf(id){ try{ return (typeof BOSS_GIMMICKS !== 'undefined' && BOSS_GIMMICKS[id]) || null; }catch(e){ return null; } }
function hideUpkeepChip(){ document.querySelectorAll('#upkeepChip, .upkeep-chip').forEach(e=> e.remove()); }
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
function eq2Snap(c){ c = c || {}; const p = c.parasite; return {diveAloft: c.diveAloft != null ? c.diveAloft : null, diveMode: c.diveMode || null  , equipment: c.equipment || null, equipOn: !!c.equipOn, equipDur: c.equipDur != null ? c.equipDur : null, equipLives: c.equipLives != null ? c.equipLives : null  , tempHpR: c.tempHpR || 0, baseHp: c.baseHp != null ? c.baseHp : null,
  parasite: p ? {uid: p.uid, defId: p.defId, atk: p.atk || 0, hp: p.hp || 0, maxHp: p.maxHp || 0, wait: p.wait || 0} : null}; }
function eq2PlayParasiteOn(uid, cell, dropPoint){
  const m = matchState; if(!m || uid == null || !cell) return false; const host = Number(cell.getAttribute('data-parauid'));
  const tgt = (m.engine.parasiteTargets(m.players, viewerHandPid(m)) || []).find(c=> c.uid === host);
  if(!tgt){ battleToast(TX('toast.eq2-para-no'), 'warn'); return true; }
  playCardByUid(uid, tgt.slot, dropPoint, {parasiteOn: host}); return true;
}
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
function tf20Ring(el, color, delay){
  if(!el || !vfx7Draws()) return 0;
  vfx7Later(el, r=>{ const x = r.left + r.width/2, y = r.bottom - r.height*.12, sp = vfx7Speed();
    fx1206Node('fx1206-ring', x, y, [{transform:'scale(.3, .12)', opacity:0}, {transform:'scale(1, .38)', opacity:.9, offset:.25}, {transform:'scale(2.2, .8)', opacity:0}], 620/sp, (delay || 0)/sp).style.setProperty('--c', color); });
  return 1;
}
function w2CellEl(pid, slot){ const bf = document.getElementById('battlefieldEl'); return bf ? bf.querySelector(`[data-w2cell="${pid}:s${slot}"]`) : null; }
function rebuildLogText(ev, nm){
  const pc = matchState && matchState.mode === 'pc', whose = pc ? (ev.side === 'A' ? "Player 1's" : "Player 2's") : (ev.side === 'A' ? 'your' : "the enemy's");
  const who = ev.defId ? nm(ev.defId) : 'A builder', part = ev.n > ev.amount ? ` (${ev.amount} of ${ev.n}: it is back to full)` : '';
  return {cls:'heal', text:`🔨🏰 ${who} rebuilds ${whose} bramble: +${ev.amount} Health${part}.`};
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
function en5Vfx(ev){
  if(!ev || !matchState) return;
  if(ev.type === 'breachHQ') en5BreachVfx(ev);
  if(ev.type === 'evaded' && ev.reason === 'canopyCover') en5CanopyVfx(ev);
  if(ev.type === 'statusFx' && ev.kind === 'stateSkill') en5StateVfx(ev);
  if(ev.type === 'statusFx' && ev.kind === 'ctxSkill'){ const rc = matchState.replayCards && matchState.replayCards[ev.targetUid]; if(rc) rc.ctxOn = ev.ctxOn || '';
    const el = boardCardEl(ev.targetUid), on = String(ev.ctxOn || '').split(','); if(el) ['loyal', 'usurper', 'liege'].forEach(k=> el.querySelectorAll(`[data-sk="${k}"]`).forEach(x=>{ x.classList.toggle('zeit-live', on.includes(k)); if(k === 'usurper') x.classList.toggle('ab-sk', on.includes(k)); })); }
}
function fx1206Pip(el, kind){ if(!el || !el.querySelector) return null; for(const k of FX1206[kind].sk){ const p = el.querySelector(k[0] === '.' ? k : `[data-sk="${k}"]`); if(p) return p.closest('.abadge') || p; } return null; }
function vfx7Draws(){ return fxAtLeast('med') && !reducedMotion() && !!document.body.animate && !document.hidden; }
function vfx1207Round(ev){
  const m = matchState; if(!ev || ev.type !== 'roundStart' || !m || m.testKit || m.over || !vfx7Draws()) return;
  const ids = m._vfx7 || (m._vfx7 = vfx7LooksFor(m)); if(!ids.length) return;
  const isMap = i=> /^map\d+$/.test(i), atmo = isMap(ids[0]) ? [ids[0]] : [], fields = ids.filter(i=> !isMap(i)), k = Math.max(0, (ev.round || 1) - 1), pick = [];
  for(let j = 0; j < Math.min(2, fields.length); j++) pick.push(fields[(k*2 + j) % fields.length]);
  const run = atmo.concat(pick.filter((v, i, a)=> a.indexOf(v) === i)), sp = Math.max(1, m.speedMult || 1);
  run.forEach((id, i)=> fx1206Later(()=>{ if(matchState !== m || !vfx7Draws()) return; const bf = document.getElementById('battlefieldEl'), r = bf && bf.getBoundingClientRect(); if(r && r.width) vfx7Burst(id, r, {level:fxLevel(), speed:sp, salt:ev.round | 0}); }, 250 + i*350/sp));
}
function vfx7Speed(){ return Math.max(1, (matchState && matchState.speedMult) || 1); }
function vfx7End(kind, battlefield, tiles){
  if(!vfx7Draws()) return 0; const sp = vfx7Speed(); let n = 0;
  const r = battlefield && battlefield.getBoundingClientRect(); if(r && r.width && (kind === 'victory' || kind === 'defeat')) n += vfx7Burst(kind === 'victory' ? 'win' : 'lose', r, {level:fxLevel(), speed:sp, salt:7});
  (tiles || []).forEach(t=>{ const b = t && t.getBoundingClientRect(); if(b && b.width) n += vfx7Burst('castleDust', b, {level:fxLevel(), speed:sp, salt:9}); });
  return n;
}
function cd1Fells(ev){
  const m = matchState; if(!m || !ev || ev.type !== 'hitHQ' || !m.displayHqHp || !m.players) return false;
  const pid = ev.targetSide === 'A' ? 1 : 2, hq = m.players[pid] && m.players[pid].hq, shown = m.displayHqHp[ev.targetSide];
  if(!hq || hq.hp > 0 || !(shown > 0)) return false;
  const sh = (m.displayHqShield && m.displayHqShield[ev.targetSide]) || 0;
  return shown - Math.max(0, (ev.dmg || 0) - sh) <= 0;
}
function cd1FinaleHold(m){ const h = m && m._cd1Hold; if(!h) return Promise.resolve(); m._cd1Hold = null; return Promise.race([h, sleep(1500)]); }
function vfxcPackmates(uid, side){
  const m = matchState, pl = m && m.players && m.players[side === 'A' ? 1 : 2]; if(!pl || !pl.row) return [];
  return [].concat(pl.row.left || [], pl.row.center || [], pl.row.right || []).filter(c=>{ const e = c && c.uid !== uid && c.hp > 0 && (vfxcDef(c.defId) || {}).effects; return e && (e.pack || e.packLeader); }).map(c=> boardCardEl(c.uid)).filter(Boolean);
}
function vfxcSkillVfx(ev){
  if(!ev || !vfx7Draws()) return; const fx = id=> (vfxcDef(id) || {}).effects || {}, T = ev.type;
  if(T === 'overwhelmHQ') vfxcLook('stampede', boardCardEl(ev.attUid), hqTileEl(ev.targetSide));
  else if(T === 'statusFx'){ if(ev.kind === 'momentum' || ev.kind === 'recoil' || ev.kind === 'bulwark') vfxcLook(ev.kind, boardCardEl(ev.attUid)); else if(ev.kind === 'shed' && ev.molt) vfxcLook('molting', boardCardEl(ev.attUid)); }
  else if(T === 'fieldTick' && ev.field === 'landslide') (ev.uids || []).slice(0, 3).forEach(u=> vfxcLook('landslide', boardCardEl(u)));
  else if(T === 'blindMiss'){ const e = fx(ev.attDefId); if(e.sunshy) vfxcLook('sunshy', boardCardEl(ev.attUid)); else if(e.purblind) vfxcLook('purblind', boardCardEl(ev.attUid)); }
  else if(T === 'play'){ const e = fx(ev.defId); if(e.pack || e.packLeader){ const mates = vfxcPackmates(ev.uid, ev.side), me = boardCardEl(ev.uid); if(me){ fx1206Later(()=>{ const m2 = mates.slice(0, e.packLeader ? 3 : 1); if(!m2.length) vfxcLook(e.packLeader ? 'packLeader' : 'pack', boardCardEl(ev.uid)); m2.forEach(o=> vfxcLook(e.packLeader ? 'packLeader' : 'pack', boardCardEl(ev.uid), o)); }, 450/vfx7Speed()); } } }
}
function vfxcChain(ev){
  if(!ev || ev.type !== 'chainLightning' || !Array.isArray(ev.uids) || !ev.uids.length) return 0;
  return vfxcTag(boardCardEl(ev.targetUid), 'Chain ×' + (ev.uids.length + 1), '#d9a400', 1100) ? 1 : 0;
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
function vfxdStill(m){ return !!(m && !m.over && !m.resolving && !m.ending && !m.testKit) && vfx7Draws(); }
function vfxdStreak(el, impact){
  if(!el || !vfx7Draws()) return 0; const sp = vfx7Speed(), fall = Math.max(160, Math.min(impact || 380/sp, 380/sp)), t0 = Math.max(0, (impact || 0) - fall);
  vfx7Later(el, r=>{ const bf = document.getElementById('battlefieldEl'), top = bf ? bf.getBoundingClientRect().top : r.top - 240, x = r.left + r.width/2, y = r.top + r.height*.45, H = Math.max(40, y - top), L = Math.min(90, H*.5);
    const e = fx1206Node('vfxd-streak', x, y - L/2, [{transform:`translateY(${(-H).toFixed(0)}px)`, opacity:0}, {transform:`translateY(${(-H*.9).toFixed(0)}px)`, opacity:1, offset:.1, easing:'ease-in'}, {transform:'translateY(0)', opacity:1, offset:.9}, {transform:'translateY(0) scaleY(.15)', opacity:0}], fall/.9, t0, '', 'linear');
    e.style.height = L.toFixed(0) + 'px'; });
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
function effectiveScoreColor(score){
  const clamp01 = x=> Math.max(0, Math.min(1, x));
  const lerp = (a,b,t)=> Math.round(a+(b-a)*t);
  const mix = (c1,c2,t)=> `rgb(${lerp(c1[0],c2[0],t)},${lerp(c1[1],c2[1],t)},${lerp(c1[2],c2[2],t)})`;
  const PINK=[219,39,119], GREEN=[22,163,74], RED=[220,38,38], BLACK=[23,23,23];
  if(score<25) return mix(PINK, GREEN, clamp01(score/25));
  if(score<=100) return mix(GREEN, RED, clamp01((score-25)/75));
  return mix(RED, BLACK, clamp01((score-100)/899));
}
function statSpan(text, cls){ return `<span class="${cls}">${text}</span>`; }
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
function forgeCountBadgeHTML(id){
  const n = ((typeof myCardCopies !== 'undefined' && myCardCopies[id]) || []).length; if(!n) return '';
  const tip = TX('ui.ux-copy-count-tip', {n, list: forgeCopyBreakdown(id)});
  return `<span class="ux-copy-count${n > 1 ? ' is-many' : ''}" data-ux-count="${escapeAttr(id)}" tabindex="0" role="note" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">×${n}</span>`;
}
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
function ownedCount(id){ return (myCardCopies[id]||[]).length; }
function spendableCopyIdx(id){ const a = myCardCopies[id]||[], b = copyBaseLevelOf(id), mat = (copyBaseDef(id) || {}).cardType === 'materia';
  return a.map((c, i)=> ({i, L: copyLevel(id, c), w: (c && c.shiny ? 4 : 0) + (c && c.foil ? 2 : 0)})).filter(x=> mat || x.L <= b).sort((x, y)=> x.w - y.w || x.L - y.L).map(x=> x.i); }
function canCraftCard(id){ return !craftNeedsHeld(id); }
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
function ticketedDungeonDropChance(kind){ return Math.min(DROP_CHANCE_CAP, Math.round(DROP_CHANCE_PER_ENERGY * fightDropEnergy(kind) * 10000) / 10000); }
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
function res3ForgeLockedTabHTML(k){ const m = FORGE_MODES[k] || {}; return `<button type="button" role="tab" class="chip forge-mode res3-forge-locked" aria-disabled="true" aria-selected="false" aria-label="${escapeAttr(TX('ui.res3-forge-locked'))}" title="${escapeAttr(TX('ui.res3-forge-locked'))}">${m.icon || ''} <b aria-hidden="true">?</b> <span aria-hidden="true">🔒</span></button>`; }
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
function socketGemFx(k){ const p = gemParts(k); if(p.length > 1) return p.map(socketGemFx).join(' · '); return ENCHANTS[k] ? TX('ui.h1-gem-fx-' + k) : ''; }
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
function cobbleSay(key){ try{ playDialogue('forge_cobble_' + key, {force:true}); }catch(e){} }
function homeTrayHTML(places){
  const sp = {arena: 'arena', raid: 'raid', dungeon: 'dungeon', camp: 'nest', shop: 'market', forge: 'forge'};
  return `<nav class="hv2-tray" aria-label="${escapeAttr(TX('ui.uiux1c-places'))}">${places.map(p=> `<button type="button" class="hv2-place" ${p.id ? `id="${p.id}"` : `data-hometab="${p.tab}"`} aria-label="${escapeAttr(p.label)}" title="${escapeAttr(p.label)}">${areaSpriteHTML(sp[p.art], p.ico)}</button>`).join('')}<button type="button" class="hv2-place hv2-more" id="homeMoreBtn" aria-label="${escapeAttr(TX('ui.uiux1a-more'))}" title="${escapeAttr(TX('ui.uiux1a-more'))}"><span aria-hidden="true">⋯</span></button></nav>`;
}
function loadItems(){
  let o = null; try{ o = JSON.parse(localStorage.getItem(ITEMS_KEY)||'null'); }catch(e){}
  if(!o || typeof o !== 'object') o = {counts:{}, day:null};
  o.counts = o.counts || {};
  if(featureUnlockedSafe('fieldkit') && o.day == null){ Object.entries(ITEM_REFILL).forEach(([id, n])=>{ o.counts[id] = Math.min(ITEM_CAP, (o.counts[id]||0) + 2*n); }); o.day = 'starter'; saveItems(o); }
  return o;
}
function raidTicketAffordable(){ return (myCurrencies.gold||0) >= RAID_TICKET_ITEM_COST.gold && (myCurrencies.gems||0) >= RAID_TICKET_ITEM_COST.gems; }
function raidTicketItemIcon(){ return '<span class="rk-tk-ico">🎫<i aria-hidden="true">🐙</i></span>'; }
function raidTicketItems(){ try{ return Math.max(0, Math.floor(Number(localStorage.getItem(RAID_TICKET_ITEM_KEY)) || 0)); }catch(e){ return 0; } }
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
function shopRaidTicketSoldDay(){ try{ return Number(localStorage.getItem(RAID_TICKET_SHOP_KEY)); }catch(e){ return NaN; } }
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
function applyWildpathPerks(engine, pl, stats){ applyPerkRanks(wildpathRanks(), engine, pl, stats); }
function wildpathCost(n){ return n.capstone ? 25 : n.y >= 380 ? 5 : n.y >= 290 ? 10 : n.y >= 200 ? 15 : 20; }
function wildpathRanks(){ try{ return JSON.parse(localStorage.getItem(WILDPATH_KEY) || '{}') || {}; }catch(e){ return {}; } }
function wildpathAvailable(){ return Math.max(0, wildpathPoints().total - wildpathSpent()); }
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
function tavernMarkTaken(id){ const st = tavernWeek(); st.taken = (st.taken||[]).concat([id]); try{ localStorage.setItem(TAVERN_WEEK_KEY, JSON.stringify(st)); }catch(e){} }
function deckDraftActive(){ return deckDraftOn; }
function markDeckDirty(){ if(!deckDirty){ deckDirty = true; } refreshDeckSaveBar(); }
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
function mysteryPacksLeft(){ try{ if(!wanderingMerchantToday() || !wandererState().found) return 0; if(FEATURE_SPOTS.some(sp=> sp.key==='wanderer') && !featureUnlocked('wanderer')) return 0; return Math.max(0, MYSTERY_PER_VISIT - (wandererState().mystery||0)); }catch(e){ return 0; } }
function noteMysteryBought(n){ const ws = wandererState(); ws.mystery = (ws.mystery||0) + n; saveWandererState(ws); }
function shopCurrencyRowInnerHTML(){
  return ['gold','gems'].map(k=> currencyPillHTML(k, 'forge-cur-'+k)).join('');
}
function shelfPriceHTML(c){ return [c.gold ? `${mapleLeafIconHTML()}${c.gold}` : '', c.gems ? `🍂${c.gems}` : ''].filter(Boolean).join(' '); }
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
function nav4DeckGo(sub){ deckSubTab = sub; if(currentTab === 'deck'){ renderDeckSection(); refreshPageBar('deck'); } else switchTab('deck'); }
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
function saveNestState(n){ try{ localStorage.setItem(NEST_KEY, JSON.stringify(n)); }catch(e){} }
function nurseMasteryParts(id){
  const d = getCardDefs()[id]; if(!d) return null; const e = d.effects || {};
  const rarity = sbRarityRank(d.rarity || 'common');
  const level = d.hero ? Math.floor((Number(d.heroLevel)||1) / 10) : (typeof getCardLevel === 'function' ? getCardLevel(id) : 0);
  const leader = e.leader ? 1 : 0, nursing = e.nursing ? 5 : 0, base = rarity + level + leader + nursing, bonus = base >= 10 ? 3 : 0;
  return {rarity, level, leader, nursing, base, bonus, total: base + bonus};
}
function nurseChipHTML(id){ const v = nurseMasteryOf(id); return `<span class="nurse-chip${v >= 13 ? ' is-high' : ''}" title="${escapeAttr(nurseMasteryTip(id))}" aria-label="${escapeAttr('Nursing mastery ' + v)}">${NURSE_ICON}<b>${v}</b></span>`; }
function nurseEligible(id){ const d = getCardDefs()[id]; if(!d || d.token || d.test) return false; return id === 'wandering-traveller' || RARITY_TIER_BANDS.indexOf(d.rarity||'common') >= RARITY_TIER_BANDS.indexOf('unique'); }
function eggKindForNode(node){
  const defs = getCardDefs(), tally = {};
  Object.entries((node && node.deck) || {}).forEach(([id, k])=>{ const d = defs[id]; if(d) Object.keys(EGG_KINDS).forEach(t=>{ if(t!=='woodland' && NEST_TYPES[t] && NEST_TYPES[t].test(d)) tally[t] = (tally[t]||0) + k; }); });
  return Object.keys(tally).sort((a,b)=> tally[b]-tally[a])[0] || 'woodland';
}
function nestSlotLayout(n){
  n = n || nestState(); const open = nestSlotsOpen(n), slots = new Array(open).fill(null), rest = [], waiting = [];
  nestPlaced(n).forEach(e=>{ const s = e.slot; if(Number.isInteger(s) && s >= 0 && s < open && !slots[s]) slots[s] = e; else rest.push(e); });
  rest.forEach(e=>{ const i = slots.indexOf(null); if(i >= 0) slots[i] = e; else waiting.push(e); });
  return {slots, waiting, open};
}
function grantEggCardFor(kind){ const id = 'egg-' + (EGG_KINDS[kind] ? kind : 'woodland'); try{ if(!getCardDefs()[id] || myUnlockedCardIds.has(id)) return false; unlockCardForPlayer(id, 'nest'); try{ showToast(TX('toast.new-card-it-cracks-open-on', {v1: getCardDefs()[id].name, v2: eggKindLabel(getCardDefs()[id])}), 'ok'); }catch(e){} return true; }catch(e){ return false; } }
function nurtureShortfall(id){ const c = nurtureCostFor(id), names = {kibble:'Kibble', dust:'Dust', gold:'Maple Leaves'};
  return Object.keys(c).filter(k=> (myCurrencies[k]||0) < c[k]).map(k=> `${c[k] - (myCurrencies[k]||0)} more ${names[k]}`); }
function hatchCrackSvg(){
  return `<svg class="he-cracks" viewBox="0 0 100 100" aria-hidden="true"><defs><filter id="heGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter></defs>${HATCH_CRACKS.map((ps, i)=> `<g class="he-crack-g c${i + 1}">${ps.map(d=> `<path class="he-light" d="${d}" pathLength="1" filter="url(#heGlow)"/><path class="he-split" d="${d}" pathLength="1"/>`).join('')}</g>`).join('')}</svg>`;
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
function grantTrackCards(why, extraPool){
  const out = [];
  [extraPool || factionTrackPool(), baseTrackPool()].forEach(pool=>{ const id = trackPick(pool); if(!id) return; const before = copiesOwned(id); unlockCardForPlayer(id, why || 'progressTrack'); if(copiesOwned(id) > before) out.push(id); });
  return out;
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
function faction2TrackAhead(r, choice){ r = r || faction2Reached(); const out = []; FACTION2_TRACK.otters.forEach(([step])=>{ if(!faction2StepDone(step, r)) out.push(...faction2TrackAt(step, choice)); }); return out; }
function factionPoolCopiesOf(d){ return !d ? 0 : maxCopiesForRarity(d.rarity === 'starter' ? 'common' : d.rarity); }
function factionTier(st){ st = st || loadFactionPool(); let t = 0; FACTION_TIER_AT.forEach(n=>{ if(st.collected >= n) t++; }); return t; }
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
function journeysHTML(){
  if(!journeysOpen()) return '';
  const st = loadJourneys();
  const rows = Object.keys(SUBFACTION_JOURNEYS).map(k=>{ const j = SUBFACTION_JOURNEYS[k], n = st[k]|0, next = j.steps[n];
    const where = next ? (()=>{ const f = findConquestNode(next[0], next[1]); return f ? conquestNodeLabel(next[0], next[1]) : next[0]; })() : '';
    const tail = next ? `<div class="jr-next"><b>Next:</b> ${escapeHtml(next[2])} <span class="jr-where">${escapeHtml(where)}</span></div>` : `<div class="jr-next">${j.ends ? `${(FACTION_PACKS[k]||{}).name ? 'The ' + escapeHtml(FACTION_PACKS[k].name.replace(/ Bundle$/, '')) + ' walk with you now.' : 'Finished.'}` : 'The trail goes on past the Sundered Peak.'}</div>`;
    return `<div class="jr-row ${next ? '' : 'is-done'}"><span class="jr-ico" aria-hidden="true">${j.icon}</span><div class="jr-body"><div class="jr-name">${escapeHtml(j.name)} <span class="jr-count">${n}/${j.steps.length}${j.ends ? '' : '+'}</span></div>${tail}</div></div>`; }).join('');
  return `<section class="qn-board qn-journeys ${journeysAdminOnly() ? 'is-admin-hidden' : ''}"><div class="qn-sign"><b>Journeys</b><span>${journeysAdminOnly() ? '🙈 hidden from players (Admin only)' : 'each step wins you two cards'}</span></div>${rows}</section>`;
}
function deckBaseCardIds(){ const defs = getCardDefs(); return Object.keys(myDeckCounts||{}).filter(id=> (myDeckCounts[id]|0) > 0 && isBaseCardDef(forgeBaseDef(id) || defs[id])); }
function resetGuildSkills(){ guildSkills = {guildId: null, status: 'idle', levels: {}, seeds: 0, at: Date.now()}; }
function setGuildSkillPreview(levels){ try{ if(levels) localStorage.setItem(GUILD_SKILL_PREVIEW_KEY, JSON.stringify(levels)); else localStorage.removeItem(GUILD_SKILL_PREVIEW_KEY); }catch(e){} }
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
function profileCollectionCardHTML(){
  const c = collectionScoreInfo();
  return `<button type="button" class="panel pf-achv-card pf-score-card" id="pfScoreBtn" title="${escapeAttr(TX('ui.score-open-codex'))}">
    <span class="pf-achv-ico" aria-hidden="true">📚</span>
    <span class="pf-achv-body"><b>${escapeHtml(TX('ui.score-title'))}: ${c.score} / ${c.max}</b><small>${escapeHtml(TX('ui.score-cards', {n: c.owned, total: c.total}))} · ${escapeHtml(TX('ui.score-brambles', {n: c.brambles, total: c.bramblesTotal}))}</small>
      <span class="pf-tile-bar"><span style="width:${c.pct}%"></span></span></span>
    <span class="pf-go" aria-hidden="true">›</span>
  </button>`;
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
function wireTutorialReset(root){
  root.querySelectorAll('[data-tutreset]').forEach(btn=>{ const label = btn.textContent; btn.addEventListener('click', ()=>{
    if(!btn.dataset.armed){ btn.dataset.armed = '1'; btn.textContent = TX('ui.mp-reset-confirm'); setTimeout(()=>{ if(btn.isConnected){ delete btn.dataset.armed; btn.textContent = label; } }, 4000); return; }
    delete btn.dataset.armed; btn.textContent = label; resetTutorials(btn.dataset.tutreset === 'all'); showToast(TX('ui.ui52-reset-done'), 'ok'); }); });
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
function priceHTML(price, cur){ const c = CURRENCY_META[cur] || {}; return `<span class="mk-price" title="${escapeAttr(c.label||cur)}">${c.glyph||''} ${price}</span>`; }
function marketEscrowOf(row){ const e = row && row.escrow; return e && typeof e === 'object' && typeof e.u === 'string' && /^[\w-]{1,40}$/.test(e.u) ? e : null; }
function marketCopiesBack(rows){
  const ids = (rows || []).filter(l=> l && l.status === 'expired' && marketEscrowOf(l) && !marketBackSeen.has(l.id)).map(l=>{ marketBackSeen.add(l.id); return l.card_id; });
  if(ids.length) try{ sync2ReadBeforeSpend(Array.from(new Set(ids))); }catch(e){}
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
async function setGameLanguage(code){
  if(!I18nM) return;
  const got = await I18nM.set(code);
  document.querySelectorAll('select.lang-select').forEach(s=> s.value = got);
  try{ if(!matchState) switchTab(currentTab); else I18nM.translateNow(); }catch(e){}
  if(got !== code) showToast(TX('toast.that-language-isn-t-available-yet'));
}
function syncCaveScreen(){
  const canvas = document.getElementById('conquestCanvas');
  const on = !!(canvas && canvas.isConnected && canvas.querySelector(':scope > .cave-dark') && typeof currentTab !== 'undefined' && currentTab === 'play' && !matchState);
  if(!on) caveScreenOff();
  return on;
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
function bubbleFollowWrite(f){
  const r = f.r; if(!r) return;
  const l = Math.round(Math.max(4, Math.min(innerWidth - f.bw - 4, r.left + r.width/2 - f.bw/2)))  , t = Math.round(Math.max(4, r.top - f.bh - 6));
  if(l !== f.l){ f.l = l; f.b.style.left = l + 'px'; }
  if(t !== f.t){ f.t = t; f.b.style.top = t + 'px'; }
}
function setVoiceLinesMode(v){ try{ localStorage.setItem(VOICE_LINES_KEY, v); }catch(e){} }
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
function rankWaitOnce(kind){
  if(rankWaitT || rankWaited) return;
  rankWaitT = setTimeout(()=>{ rankWaitT = null; rankWaited = true; if(!sbClient && isSignedIn()) rankHomeErr[kind] = true; if(currentTab === 'ranking') renderRanking(); }, 2500);
}