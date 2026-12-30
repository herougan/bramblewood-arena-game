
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
function bloomLabel(bw){ bw = bw || {}; const w = (Array.isArray(bw.when) ? bw.when : [bw.when]).filter(Boolean).map(k=> BLOOM_COND_NAMES[k] || k), gr = bw.grant && typeof bw.grant === 'object' && Object.keys(bw.grant).length ? bw.grant : null;
  const a = bw.atk != null ? Number(bw.atk)||0 : (gr ? 0 : 2), h = bw.hp != null ? Number(bw.hp)||0 : (gr ? 0 : 2);
  return `Bloom (${w.join(bw.mode === 'or' ? ' or ' : ' & ') || '?'})${a || h || !gr ? `: +${a}/+${h}` : ''}${gr ? ' ' + grantBraceText(gr) : ''}`;
}
function ritualFromVals(v){ const a = Array.isArray(v) ? v : [v, v, v], out = {}; RITUAL_CONDS.forEach((c, i)=>{ const n = Math.max(0, Math.round(Number(a[i])||0)); if(n) out[c.k] = n; }); return Object.keys(out).length ? out : null; }
function en5StateOfApp(k, e){ const g = e && e[k + 'Grant']; return g && typeof g === 'object' && Object.keys(g).length ? g : EN5_STATE_DEFAULT_APP[k]; }
function bloom2HugePill(m, me){ if(!me || !(me.hugeLock || me.hugeOwed > 0)) return ''; const now = !!me.hugeLock && !(me.hugeOwed > 0);
  return `<span class="hud-pill bloom2-huge-pill" title="${escapeAttr(TX('ui.bloom2-huge-pill-tip'))}">🦣 ${escapeHtml(TX(now ? 'ui.bloom2-huge-pill' : 'ui.bloom2-huge-next-pill'))}</span>`; }
function eng24BarmorN(v){ const n = Math.round(Number(v)); return v === true || !(n > 0) ? 1 : n; }
function eng30GroundOf(m){ const none = {exalted:{1:0, 2:0}, cursed:{1:0, 2:0}, cancelled:false}; try{ return m && !m.over && m.engine && m.engine.eng30Ground && m.players ? m.engine.eng30Ground(m.players) : none; }catch(e){ return none; } }
function sk1MigrateSiege(c){
  const e = c && c.effects; if(!e || e.demolisher == null) return c;
  const ne = Object.assign({}, e), d = numOr(e.demolisher, 2), s = e.siege ? numOr(e.siege, 2) : 0; delete ne.demolisher; if(d > 0 || s > 0) ne.siege = Math.max(d, s);
  return Object.assign({}, c, {effects: ne});
}
function rarityIntroMap(r){ const k = ROAD_RARITY_STEPS[roadRarityStep(r)]; return ROAD_MAIN_FROM[k] != null ? ROAD_MAIN_FROM[k] : RARITY_INTRO[k] != null ? RARITY_INTRO[k] : 0; }
function roadBossCap(n){ return roadStepCap(n, 2); }
function splashEffectDef(key){ return SPLASH_EFFECT_DEFS.find(s=>s.key===key) || SPLASH_EFFECT_DEFS[0]; }
function spellText(d){ const sp = (d && d.spell) || {}, n = sp.amount || 0;
  if(sp.do==='hazard' && d.hazard) return eqHazardText(d);
  if(sp.do==='hasten') return `Each of your units on the field loses ${n} Wait.`;
  { const s3 = sk3SpellText(sp); if(s3) return s3; }
  if(sp.do==='tailwind') return TX('ui.spell-tailwind', {n});
  if(sp.do==='mend') return `Heals each of your units by ${n}.`;
  if(sp.do==='sap') return `Each enemy unit loses ${n} Attack.`;
  return 'Changes the field.'; }
function kwPopHide(){ if(kwPopEl) kwPopEl.classList.remove('on'); kwPopFor = null; }
function furthestMapReached(){ let n = skillRevealState().maxMap; try{ (loadConquestProgress().completed||[]).forEach(id=>{ const mid = String(id).split(':')[0]; const em = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS.find(x=> x.id === mid) : null; if(em && em.endless && !em.sub) return;   const k = mapNumberOf(mid); if(k != null && k > n) n = k; }); }catch(e){} return n; }
function seededRng(seed){
  let a = (seed>>>0) || 0x9e3779b9;
  return function(){ a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a>>>15), 1 | a); t = (t + Math.imul(t ^ (t>>>7), 61 | t)) ^ t; return ((t ^ (t>>>14)) >>> 0) / 4294967296; };
}
function cheat2Rebase(w){ cheat2Mem.last = cheat2WalletOf(w); cheat2Mem.granted = {}; }
function ui27UpdateSettled(serverBuild){
  try{ if(sessionStorage.getItem(UI27_UPDATE_IGNORE) === serverBuild) return true; }catch(e){}
  const r = ui27UpdateRec(); if(!r || r.to !== serverBuild || Date.now() - (r.at || 0) > 30 * 60e3) return false;
  if(r.from !== BUILD_ID || (r.tries | 0) >= 2){ try{ sessionStorage.setItem(UI27_UPDATE_IGNORE, serverBuild); }catch(e){} try{ console.warn('[Bramblewood] version.json says ' + serverBuild + ', this page is ' + BUILD_ID + ' after an update: the stamp is stale'); }catch(e){} return true; }
  return false; }
function _cardDefsSignature(){
  let lv = 0; for(const k in myCardLevels) lv += (myCardLevels[k]||0) * (k.length + 7);
  let pr = 0; for(const k in myCardPrestige) pr += (myCardPrestige[k]||0) * (k.length + 3);
  return [Object.keys(liveCards).length, Object.keys(liveDeletes).length, myUnlockedCardIds ? myUnlockedCardIds.size : 0, lv, pr,
    (typeof testKitDefsOverlay!=='undefined' && testKitDefsOverlay) ? Object.keys(testKitDefsOverlay).length : -1,
    (typeof matchDefsOverlay!=='undefined' && matchDefsOverlay) ? Object.keys(matchDefsOverlay).join(',') : '',
    (typeof myHero!=='undefined' && myHero) ? JSON.stringify(myHero).length + ':' + (myHero.xp||0) + ':' + (myHero.level||0) : 'nohero'].join('|');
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
function mysteryEggPick(rng){ rng = rng || Math.random; const defs = getCardDefs(), ids = EASTER_EGG_IDS.filter(id=> defs[id]); return ids.length ? ids[Math.floor(rng() * ids.length)] : null; }
function easterEggsShown(){ return !!adminModeEnabled; }
function mapIndexOf(mapId){ return (typeof CONQUEST_MAPS!=='undefined' ? CONQUEST_MAPS : []).findIndex(m=>m.id===mapId); }
function packSectionOf(src, pre){ const t = Number(src.tier) || 1; const k = t === 99 || t === 98 ? t : (t >= 11 && t <= 13) ? 11 : (t >= 1 && t <= 10 && typeof packTierName === 'function' && packTierName(t)) ? t : 10;
  return Object.assign({key: pre + '-pk-' + k, order: k === 11 ? [-1, 0, 0, ''] : [2, k >= 98 ? k - 87 : k, 0, '']}, packPoolSection(k)); }
function easterEggSectionOf(){ return {key:'easteregg', order:[9989,0,0,''], label:TX('ui.cx-sec-eggs'), tip:TX('ui.cx-sec-eggs-tip')}; }
function sandGustLoop(sc, env){
  const G = SAND_GUST, R = env.rand || Math.random; let last = null;
  const book = (fn, s)=>{ const i = sc.timers.indexOf(last); if(i >= 0) sc.timers.splice(i, 1); last = env.setTimeout(fn, s * 1000); sc.timers.push(last); };
  const tick = ()=>{ if(!sc.alive) return;
    const p = sandGustPlan(R, env.G && env.G()), lv = env.sfx ? env.sfx() : 1;
    if(lv > 0){ p.gain *= lv; try{ env.play(p); }catch(e){} }
    book(tick, p.dur + p.gap); };
  book(tick, G.firstMin + R() * (G.firstMax - G.firstMin));
}
function musicLevel(key, def){ try{ const v = localStorage.getItem(key); if(v === 'off') return 0; if(v === 'on' || v == null) return def; const n = Number(v); return isFinite(n) ? Math.max(0, Math.min(1, n)) : def; }catch(e){ return def; } }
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
function cardKindTip(k){ return k === 'baby' ? TX('ui.ui13-kind-tip-baby') : k === 'faction' ? TX('ui.ui13-kind-tip-faction') : TX('ui.ui13-kind-tip-base'); }
function pixelReveal(ms){
  if(!fxAtLeast('med')) return;
  if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas'); cv.className = 'pixel-reveal'; cv.setAttribute('aria-hidden', 'true');
  const W = innerWidth, H = innerHeight, CELL = Math.max(28, Math.round(Math.min(W, H) / 16));
  cv.width = Math.ceil(W / CELL); cv.height = Math.ceil(H / CELL);
  const g = cv.getContext('2d'); g.fillStyle = '#1b2418'; g.fillRect(0, 0, cv.width, cv.height);
  document.body.appendChild(cv);
  const cells = []; for(let y = 0; y < cv.height; y++) for(let x = 0; x < cv.width; x++) cells.push([x, y, Math.random() + (Math.abs(x - cv.width/2) + Math.abs(y - cv.height/2)) / (cv.width + cv.height) * 0.9]);
  cells.sort((a, b)=> a[2] - b[2]);
  const t0 = performance.now(), total = cells.length; let done = 0; ms = ms || 520;
  const step = now=>{
    const want = Math.min(total, Math.ceil(total * Math.min(1, (now - t0) / ms)));
    for(; done < want; done++) g.clearRect(cells[done][0], cells[done][1], 1, 1);
    if(done < total) requestAnimationFrame(step); else cv.remove();
  };
  requestAnimationFrame(step);
}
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
function albumGo(page){
  const S = codexAlbumState; if(!S) return; const to = page - (page % S.L.pages); if(to === codexPage){ albumDraw(); return; }
  codexLeafTurn(S.gridEl, to > codexPage ? 1 : -1, ()=>{ codexPage = to; albumDraw(); codexKeepInView(S.gridEl); });
}
function cssLum(c){ const m = String(c || '').match(/rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+))?/); if(!m) return null;
  if(m[4] != null && +m[4] < .05) return null; const f = v=>{ v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
  return .2126 * f(+m[1]) + .7152 * f(+m[2]) + .0722 * f(+m[3]); }
function hpStatHTML(n, hp, max, own){ const c = hp < max ? 'amend-down' : amendCls(max, own); return c ? `<span class="${c}">${n}</span>` : String(n); }
function poisonTagHTML(d){
  const p = (d.effects||{}).poison;
  return p ? `<span class="poison-tag" title="Venomous: its hits add Poison">☠${p}</span>` : '';
}
function ui11IconOnly(html){ try{ return String(html).replace(/<[^>]*>/g, '').replace(/[\s\uFE0F\u200D]|\p{Extended_Pictographic}/gu, '') === '' ? ' is-icon-only' : ''; }catch(e){ return ''; } }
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
function mcxStripScroll(host){ const cur = host.querySelector('.mx-pip[aria-current]'); if(cur) cur.parentNode.scrollLeft = cur.offsetLeft - cur.parentNode.clientWidth / 2; }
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
function neInspectFlyIn(ov, from){
  if(reducedMotion() || !from || !from.getBoundingClientRect) return;
  const st = ov.querySelector('.ci-stage'), fr = from.getBoundingClientRect(); if(!st || !fr.width) return;
  const tr = st.getBoundingClientRect(); if(!tr.width) return;
  const s = Math.max(.12, Math.min(1, fr.width / tr.width)), dx = (fr.left + fr.width / 2) - (tr.left + tr.width / 2), dy = (fr.top + fr.height / 2) - (tr.top + tr.height / 2);
  try{ st.animate([{transform:`translate(${dx}px, ${dy}px) scale(${s})`, opacity:.85}, {transform:'none', opacity:1}], {duration:460, easing:'cubic-bezier(.2,.8,.25,1)'}); }catch(e){}
  const dt = ov.querySelector('.ci-detail'); if(dt) try{ dt.animate([{transform:'translateX(28px)', opacity:0}, {transform:'translateX(28px)', opacity:0, offset:.45}, {transform:'none', opacity:1}], {duration:620, easing:'ease-out'}); }catch(e){}
  const bar = ov.querySelector('.ci-bar'); if(bar) try{ bar.animate([{opacity:0}, {opacity:0, offset:.5}, {opacity:1}], {duration:560, easing:'ease-out'}); }catch(e){}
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
function eng39BrambleBoxHTML(){ return ensureGroup("admin").then(()=> eng39BrambleBoxHTML.apply(this, arguments)); }
function logMatchHistory(m){
  if(!sbClient || !isSignedIn()) return;
  const opponentLabel = (m.mode==='raidOnline' || m.mode==='raidOffline') ? ((m.raidBoss && m.raidBoss.name) || 'Raid Boss')
    : ((m.mode==='async' || m.mode==='pvp') && m.asyncGhost) ? m.asyncGhost.name
    : m.mode==='liveRanked' ? (m.liveOpponentName || 'Opponent')
    : 'AI Opponent';
  const result = m.winner===1 ? 'win' : (m.winner===2 ? 'loss' : 'draw');
  sbClient.from('match_history').insert({
    profile_id: cloudUserId, mode: m.mode, opponent_label: opponentLabel, result,
    rounds: m.round, log: (m.log||[]).filter(ev=>ev.type!=='waitTick'),
  }).then(({error})=>{ if(!error) trimMatchHistory(); }, ()=>{});
}
function achievementStatus(def, ctx){
  const current = Math.min(def.target, def.progress(ctx));
  const complete = current >= def.target;
  const claimed = myClaimedAchievements.has(def.id);
  return {current, complete, claimed, claimable: complete && !claimed};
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
function hasChosenName(){ try{ if(localStorage.getItem(NAME_CHOSEN_KEY) === '1') return true; }catch(e){} return !!(myProfile && myProfile.name && myProfile.name !== 'Woodland Warrior'); }
function net1CardRowKey(r){ return (Number(r.level) || 0) + '|' + (r && 'copies' in r ? net1Stable(r.copies) : '-'); }
function deckSyncKey(base){ return base + ':' + (cloudUserId || 'guest'); }
function deckSyncTouch(decks, now){
  now = now || Date.now(); let n = 0; const next = {};
  (decks || []).forEach(d=>{ if(!d || !d.id) return; const h = deckContentHash(d);
    if(deckSyncHashes[d.id] !== h){ d.updatedAt = Math.max(now, (Number(d.updatedAt) || 0) + 1); n++; }
    next[d.id] = h; });
  deckSyncHashes = next; return n;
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
function econPay(src, kind, n){
  n = Number(n) || 0; if(n <= 0) return 0; const m = econMult(src, kind); if(m === 1) return Math.round(n);
  let c = {}; try{ c = JSON.parse(localStorage.getItem(ECON_CARRY_KEY) || '{}') || {}; }catch(e){}
  const v = n * m + (Number(c[kind]) || 0), out = Math.floor(v + 1e-9); c[kind] = Math.max(0, Math.min(0.999, v - out));
  try{ localStorage.setItem(ECON_CARRY_KEY, JSON.stringify(c)); }catch(e){}
  return out;
}
function profileUpgradesHTML(){
  const rows = FACILITY_UPGRADE_PLACES.filter(f=> featureUnlockedSafe(f.place)).map(f=>{ const u = facilityUpgradeState(f.place);
    return `<button type="button" class="pf-upg-row ${u.ready ? 'is-ready' : ''}" data-facility-upgrades="${f.place}" title="${escapeAttr(TX('ui.upg-sum-open'))}"><span class="pf-upg-ico" aria-hidden="true">${f.icon}</span><b>${escapeHtml(f.label)}</b><small>${escapeHtml(TX('ui.upg-sum-steps', {n: u.done, of: u.of}))}</small>${u.ready ? `<em>${escapeHtml(TX('ui.upg-sum-ready'))}</em>` : ''}<span class="pf-go" aria-hidden="true">›</span></button>`; }).join('');
  if(!rows) return '';
  return `<div class="panel pf-upgrades"><h3>${escapeHtml(TX('ui.upg-sum-title'))}</h3>${rows}</div>`;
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
function eng52AtBaseLevel(defs){ const out = Object.assign({}, defs);
  Object.keys(out).forEach(id=>{ const b = out[id]; if(!b) return; const L = cardBaseLevel(b); if(b.levelSkills || L < 1) out[id] = Object.assign({}, b, {effects: effectsAtLevel(b, L)}); });
  return out; }
function loadCardPrestige(){
  try{ const raw = localStorage.getItem('bramblewood_arena_prestige'); if(raw) return JSON.parse(raw)||{}; }catch(e){}
  return {};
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
function loadCardDupsLifetime(){
  try{ const raw = localStorage.getItem(CARD_DUPS_LIFETIME_KEY); if(raw){ const obj = JSON.parse(raw); if(obj && typeof obj==='object') return obj; } }catch(e){}
  const seed = {}; let fed = {}; try{ fed = JSON.parse(localStorage.getItem('bramblewood_dups_fed_v1')||'{}') || {}; }catch(e){}
  Object.keys(myCardCopies).forEach(id=>{ const n = Math.max(0, (myCardCopies[id]||[]).length - 1) + Math.max(0, fed[id]|0); if(n) seed[id] = n; });
  try{ localStorage.setItem(CARD_DUPS_LIFETIME_KEY, JSON.stringify(seed)); }catch(e){}
  return seed;
}
function migrateCardCopiesFromUnlocks(){
  try{ if(localStorage.getItem(COPIES_SEEDED_KEY)) return; localStorage.setItem(COPIES_SEEDED_KEY, '1'); }catch(e){ return; }
  let changed = false;
  myUnlockedCardIds.forEach(id=>{
    if(!myCardCopies[id] || !myCardCopies[id].length){ myCardCopies[id] = [{foil:false}]; changed = true; }
  });
  if(changed) saveCardCopies();
}
function newCopyUid(){ return 'c' + Date.now().toString(36) + (copyUidSeq++).toString(36) + Math.floor(Math.random() * 1296).toString(36); }
function copyLevel(id, c){ if(!c) return 0; const b = copyBaseLevelOf(id); let L = Number.isFinite(c.level) ? c.level : b; if(L < b && !c.hatch) L = b; return Math.max(0, Math.min(LIMIT_BREAK_LEVEL, Math.round(L))); }
function deckCopyLevels(id, n){
  copyModelOn(); copyModelSync(id); const a = myCardCopies[id] || [], o = copyOrder(id), out = [];
  let picks = []; try{ picks = typeof deckCopyPicks === 'function' ? deckCopyPicks(id) : []; }catch(e){ picks = []; }
  if(picks.length){ const uids = deckCopyUidsFor(id, n); uids.forEach(u=>{ const c = a.find(x=> x && x.uid === u); out.push(c ? copyLevel(id, c) : copyBaseLevelOf(id)); });
    while(out.length < n) out.push(copyBaseLevelOf(id)); return out.sort((x, y)=> y - x); }
  for(let k = 0; k < n; k++) out.push(k < o.length ? copyLevel(id, a[o[k]]) : copyBaseLevelOf(id));
  return out;
}
function addForgeCredit(id, v){ const c = forgeCreditOf(id); myForgeCredit[id] = {dust: c.dust + Math.max(0, v.dust|0), gold: c.gold + Math.max(0, v.gold|0)}; saveForgeCredit(); }
function duplicatesFed(id){ return myDupsFed[id]|0; }
function limitBreakCost(defId, uid){ const road = forgeSpentOn(defId, 10), raw = {dust: road.dust * LIMIT_BREAK_COST_MULT, gold: road.gold * LIMIT_BREAK_COST_MULT}, cr = forgeCreditOf(defId, uid); return {dust: Math.max(0, raw.dust - cr.dust), gold: Math.max(0, raw.gold - cr.gold), raw, credit: {dust: Math.min(cr.dust, raw.dust), gold: Math.min(cr.gold, raw.gold)}}; }
function levelGateNeed(toLevel){ if(adminModeEnabled) return 0; const need = levelGateMap(toLevel); return need && playerMapReach() < need ? need : 0; }
function loadMyLeader(){
  try{ const raw = localStorage.getItem('bramblewood_arena_leader'); if(raw) return raw; }catch(e){}
  return 'wandering-traveller';
}
function brambleFxKeys(e){
  const fx = (e && e.ch && e.ch.effects) || {}, out = BRAMBLE_FX.map(x=> x.key).filter(k=> k !== 'smack' && k !== 'sweep' && k !== 'none' && fx[k]);
  ((e && e.attacks) || []).forEach(a=>{ const k = a && a.pattern === 'frontRow' ? 'sweep' : 'smack'; if(!out.includes(k)) out.push(k); });
  return out.length ? out : ['none'];
}
function deckSlotFree(){ return adminModeEnabled || myDecks.length < deckSlotsOwned(); }
function buyDeckSlot(){
  const st = nextDeckSlotStep(); if(!st) return 'full'; if(deckSlotMapGate(st)) return 'locked'; if(!deckSlotAffordable(st)) return 'cost';
  const c = st.cost; myCurrencies.dust -= (c.dust||0); myCurrencies.gold -= (c.gold||0); saveCurrencies(); Object.entries(c.mats||{}).forEach(([id, n])=> spendCopies(id, n));
  try{ localStorage.setItem(DECK_SLOTS_KEY, String(st.slot)); }catch(e){} return 'ok';
}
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
function heroXpMigrate(h){
  if(h && h.xpv !== 2){ const old = heroLevelFromXp(Number(h.xp) || 0); h.lvBase = old.level; h.xpB = old.into; h.xpM = 0; h.xpv = 2; }
  return h;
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
function bestCopyIndex(id){
  const copies = myCardCopies[id] || []; let best = -1, rank = -1;
  copies.forEach((c, i)=>{ const r = copyRefineRank(c) + (c && c.shiny ? 0.5 : 0); if(r > rank){ rank = r; best = i; } });
  return best;
}
function canAffordCost(c){ return (myCurrencies.dust||0) >= (c.dust||0) && (myCurrencies.gold||0) >= (c.gold||0) && (myCurrencies.gems||0) >= (c.gems||0); }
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
function deckLevelFrom(counts, levelOf, leaders, cap){
  const defs = getCardDefs();
  const one = id=>{ const k = String(id).split('~')[0], d = defs[k]; if(!d) return 0; return ratingWeightOf(d) * ratingLevelFactor(levelOf(k), cap); };
  let t = 0;
  Object.keys(counts||{}).forEach(id=>{ t += (counts[id]||0) * one(id); });
  (leaders||[]).filter(Boolean).forEach(id=>{ t += 2 * one(id); });
  return Math.max(0, Math.round(t));
}
function cleanupLiveMatch(){
  if(liveMatchSub){ try{ sbClient.removeChannel(liveMatchSub); }catch(e){} liveMatchSub = null; }
}
function progressSnapshot(){ const d = {}; PROGRESS_KEYS.forEach(k=>{ try{ const v = localStorage.getItem(k); if(v!=null) d[k] = v; }catch(e){} }); return d; }
function dialogueWait(ms){ return new Promise(res=>{ let t = 0, left = ms; const done = tapped=>{ clearTimeout(t); if(dialogueAdvance === done) dialogueAdvance = null; res(!!tapped); };
  const step = ()=>{ const d = Math.min(250, left); t = setTimeout(()=>{ if(!dlgHeld()) left -= d; if(left > 0) step(); else done(false); }, d); }; step(); dialogueAdvance = done; }); }
function storyBossPending(mapId, node){ return !!node && !!storyFightScriptId(mapId, node)   && loadTutorialDone() && !loadDialogueFlags()['boss:' + mapId + ':' + node.key] && storyScenesMode() !== 'off'; }
function s1lAt(row, map){ const n = map.sub ? null : mapNumberOf(map.id), w = row[3]; return w === 'far' ? S1L_FAR.includes(n) : (Array.isArray(w) ? w : [w]).some(x=> typeof x === 'number' ? x === n : x === map.id); }
function storyFightScriptId(mapId, node){ if(mapId === 'mf' && node && node.key === '1-5') return s1lBaronScript(); return node && /boss/.test(node.kind || '') && storyBanterHere(mapId, node) ? bossBanterId() : null; }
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
function fix8AutoCamp(tries){
  try{
    tries = tries | 0;
    const sp = FEATURE_SPOTS.find(x=> x.key === 'deck'); if(!sp || featureUnlocked('deck') || !loadTutorialDone() || !spotAvailable(sp, loadConquestProgress())) return false;
    if((typeof matchState !== 'undefined' && matchState) || packRevealBusy() || document.getElementById('deckSwapOverlay') || document.querySelector('.starter-step') || tutorialRewardPopPending){
      if(tries < 40) setTimeout(()=> fix8AutoCamp(tries + 1), 1500); return false; }
    unlockFeature('deck'); try{ if(SoundKit.unlock) SoundKit.unlock(); }catch(e){}
    showToast(`${sp.icon} ${sp.name} — unlocked!`, 'ok');
    setTimeout(()=>{ try{ const n = releaseHeldPacks(); if(n) fxHook('heldPacks', n); }catch(e){} }, 1200);
    try{ playDialogue(sp.dialogue, {once:true, expand:true}); }catch(e){}
    return true;
  }catch(e){ return false; }
}
function wayArtUrl(key){ const p = /^coop/.test(key) ? 'wayside/gauntlet' : WAY_ART[key] || 'wayside/' + key; return p.startsWith('wayside/') && !ART_V[p] ? '' : artUrl(p); }
function curioIf(c){ if(!c) return true; if(c[0] === '!') return !curioIf(c.slice(1)); const [k, v] = c.split('='); if(k === 'wins') return (loadLifetimeStats().wins || 0) >= +v; const f = loadDialogueFlags()[k]; return v === undefined ? !!f : f === v; }
function raidDefScaled(def){ if(!def) return def; const R = (typeof RaidM !== 'undefined' && RaidM) || {}, ok = v=> v != null && v !== '' && isFinite(Number(v));
  const sh = v=> Number(v) > 0 ? brambleHp(Number(v)) : Number(v);
  return Object.assign({}, def, def.bossHpBonusMax ? {bossHpBonusMax: brambleHp(def.bossHpBonusMax)} : {},
    {shield: sh(ok(def.shield) ? def.shield : (R.RAID_SHIELD_DEFAULT != null ? R.RAID_SHIELD_DEFAULT : 50))},
    Array.isArray(def.parts) ? {parts: def.parts.map(p=> p && ok(p.shield) ? Object.assign({}, p, {shield: sh(p.shield)}) : p)} : {}); }
function brambleEffectText(ch){ try{ const d = document.createElement('div'); d.innerHTML = ch ? characterDescHTML(ch) : ''; return (d.textContent || '').replace(/\s+/g, ' ').trim(); }catch(e){ return ''; } }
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
function fieldUnrevealedMap(mapId){ try{ return mapId != null && mapNumberOf(mapId) === 0; }catch(e){ return false; } }
function ui23DarkLevel(m){ try{ if(!m || m.over) return ''; const r = matchFieldRules(m), d = r && r.dark; return d ? (d === 'absolute' || d === 'pitch' ? d : 'dark') : ''; }catch(e){ return ''; } }
function legacyGainOfLevel(L){ return gainTableAt(LEGACY_LEVEL_GAIN, L); }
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
function simulateReferenceFight(){ return ensureGroup("admin").then(()=> simulateReferenceFight.apply(this, arguments)); }
function adminArtRejectedGridHTML(){
  const defs = getCardDefs(), ids = artRejectedIds(); if(!ids.length) return `<p class="panel-sub">${escapeHtml(TX('ui.ed-art-filter-none'))}</p>`;
  return `<div class="grid-view admin-manage-grid">${ids.map(id=> `<div class="ed-art-wrap">${cardTileHTML(defs[id], {extraClass:'admin-manage-tile'})}<small class="ed-art-why">🚫 ${escapeHtml(artReviewOf(defs[id]).reason || '-')}</small></div>`).join('')}</div>`;
}
function mpMapById(id){ return CONQUEST_MAPS.find(m=> m.id === id) || null; }
function mpMutate(){ return ensureGroup("admin").then(()=> mpMutate.apply(this, arguments)); }
function syncRewardXpBar(){
  const m = typeof matchState !== 'undefined' ? matchState : null; if(!resultsShowXpBar(m) || pl1XpOnMap(m)) return;
  const bar = document.querySelector('.winloss-card .wl-xp .fxf-xp'); if(!bar) return;
  const from = m.xpShown != null ? m.xpShown : m.xpBefore, to = loadXp().xp; if(!(to > from) && m.xpShown != null) return;
  const spec = xpBarSpec(from, to); spec.gainText = to > m.xpBefore ? TX('results.xp-gain', {n: Math.round(to - m.xpBefore)}) : '';
  m.xpShown = to;
  window.FX.F.xpBarFill(bar, spec, {calm: reducedMotion() || !fxAtLeast('med') || !hasGsap(), delay: m._xpBarFilled ? 0 : .7, sound: k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} }});
  m._xpBarFilled = true;
}
function xpMilestones(){
  const out = [];
  const prog = loadConquestProgress();
  (prog.completed||[]).filter(id=> !/tutorial/.test(id)).forEach(id=> out.push({id:'cq:'+id, xp:25, label:'First clear'}));
  (typeof CONQUEST_MAPS!=='undefined' ? CONQUEST_MAPS : []).forEach(m=>{ if(conquestMapCleared(m.id)) out.push({id:'map:'+m.id, xp:300, label:`Cleared ${m.name}`}); });
  if(loadTutorialDone()) out.push({id:'tutorial', xp:100, label:'Finished the tutorial'});
  const owned = Object.keys(myCardCopies||{}).filter(k=> (myCardCopies[k]||[]).length).length;
  [[10,150],[25,300],[50,600],[100,1000],[200,2000]].forEach(([n,xp])=>{ if(owned>=n) out.push({id:'col:'+n, xp, label:`Collected ${n} cards`}); });
  [[1550,300,'Heartwood'],[1650,600,'Elderwood'],[1800,1000,'Ironbark'],[2000,2000,'Moonwood'],[2200,3000,'Starwood']].forEach(([r,xp,t])=>{ if(rankAtLeastName(t)) out.push({id:'rank:'+r, xp, label:`Reached ${t}`}); });
  const st = loadLifetimeStats();
  STAT_MEDALS.forEach(m=>{ const t = medalTier(m.counter, st[m.counter]||0); for(let i=0;i<=t;i++) out.push({id:`medal:${m.counter}:${i}`, xp:[100,300,800,2000][i], label:`${MEDAL_NAMES[i]} medal`}); });
  if((st.abBestWins||0) >= 10) out.push({id:'ab:10', xp:500, label:'10 Autobattler wins in a run'});
  [15,20,30].forEach(n=>{ if((st.abBestWins||0) >= n) out.push({id:'ab:'+n, xp:250, label:`${n} Autobattler wins in a run`}); });
  return out;
}
function dopa2On(fn){ return dopaFxLevel() !== 'none' && !!(window.FX && FX.V && typeof FX.V[fn] === 'function'); }
function visibleQuestTiers(kind, q){
  const claimed = kind==='daily' ? q.claimedDaily : q.claimedWeekly;
  const out = [];
  for(const tier of QUEST_TIERS[kind]){
    out.push(tier);
    if(!tier.quests.every(x=> claimed.includes(x.id))) break;
  }
  return out;
}
function claimableQuestCount(){
  const q = loadQuestState(); let n = 0;
  q.dailyList.forEach(x=>{ if(!q.claimedDaily.includes(x.id) && dailyNoticeProgress(q, x) >= x.goal) n++; });
  visibleQuestTiers('weekly', q).forEach(t=> t.quests.forEach(x=>{ if(!q.claimedWeekly.includes(x.id) && (q.weekly[x.counter]||0) >= x.goal) n++; }));
  return n + claimableErrandCount();
}
function pickErrandTemplate(e){ const busy = new Set(e.active.map(x=> x.tid).concat(e.offers.map(x=> x.tid))); const pool = ERRAND_TEMPLATES.filter(t=> !busy.has(t.id)); return pool.length ? pool[Math.floor(Math.random()*pool.length)] : null; }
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
function castleBlurb(c){
  const e = (c && c.effects) || {}, bits = [];
  if(e.startGold) bits.push(`Start with +${e.startGold} 🪵`);
  if(e.firstUnitAtkBonus) bits.push(`First unit +${e.firstUnitAtkBonus} ⚔`);
  if(e.unitAtkBonus) bits.push(TX('ui.eng27-unit-atk-desc', {n: e.unitAtkBonus})); if(e.unitHpBonus) bits.push(`Every unit played: +${e.unitHpBonus} ❤`);
  if(e.leaderBoon){ const b = e.leaderBoon === true ? {atk:2, hp:3} : e.leaderBoon; bits.push(TX('ui.eng26-leader-boon-desc', {a: b.atk||0, h: b.hp||0})); }
  return bits.join(' · ') || 'No special effect';
}
function abHeartsHTML(run){ let h = ''; for(let i=0;i<AutoB.AB.START_HP;i++) h += i < run.hp ? '❤️' : '🖤'; return `<span class="ab-hearts" title="${run.hp} health left">${h}</span>`; }
function abCardChip(run, id, n, where){
  const d = abDisplayDef(run, id); if(!d) return '';
  const lvl = (run.levels||{})[AutoB.baseId(id)] || 1;
  const canMove = run.phase==='prep' && (where==='deck' ? AutoB.deckTotal(run.bench||{}) < AutoB.AB.BENCH_SIZE : AutoB.deckTotal(run.deck) < AutoB.AB.DECK_SIZE);
  return `<div class="ab-deck-card ${(run.patches||{})[AutoB.baseId(id)]?'is-boosted':''}">${cardTileHTML(d, {inPlay:true})}<div class="ab-cap"><span class="ab-cap-lvl">Lv ${lvl}</span><span>×${n}</span></div>
    ${run.phase==='prep' ? `<button type="button" class="btn small ab-move" data-move-${where==='deck'?'bench':'deck'}="${escapeAttr(id)}" ${canMove?'':'disabled'} title="${where==='deck'?'Move one copy to the bench':'Move one copy into the deck'}">${where==='deck'?'⬇ Bench':'⬆ Deck'}</button>` : ''}</div>`;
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
function hiddenState(){ try{ const s = JSON.parse(localStorage.getItem(HIDDEN_KEY) || '{}') || {}; s.found = s.found || {}; s.popped = s.popped || {}; return s; }catch(e){ return {found:{}, popped:{}}; } }
function nightOnClock(d){ const h = (d || new Date()).getHours(); return h >= 20 || h < 6; }
function hiddenSkirmishShown(h, progress, st){
  const id = conquestNodeId(h.map, h.node.key), done = (progress.completed||[]).includes(id), r = h.reveal || {};
  if(done) return true;
  if(typeof adminModeEnabled !== 'undefined' && adminModeEnabled) return true;
  if(matchState && matchState.conquestNode && matchState.conquestNode.mapId === h.map && matchState.conquestNode.nodeId === h.node.key) return true;
  const cleared = k=> (progress.completed||[]).includes(conquestNodeId(h.map, k));
  if(r.night) return nightOnClock() && (!r.after || cleared(r.after));
  if(st.found[h.node.key]) return true;
  if(r.curiosity) return !!loadDialogueFlags()['seen:' + r.curiosity];
  if(r.mapCleared) return conquestMapCleared(h.map);
  if(r.rankS) return cleared(r.rankS) && (progress.ranks||{})[conquestNodeId(h.map, r.rankS)] === 'S';
  return false;
}
function jumperBeforeLinks(req, j){ if(j.linksAsWritten) return (Array.isArray(req) ? req : []).slice(); const r = (Array.isArray(req) ? req : []).map(k=> k === j.after ? j.node.key : k); return [...new Set(r.includes(j.node.key) ? r : r.concat([j.node.key]))]; }
function baseKind(k){ return KIND_BASE[k] || k; }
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
function mfxVisual(){ try{ return !reducedMotion() && fxAtLeast('low'); }catch(e){ return false; } }
function mountMapFx(canvas, map){
  try{ if(window.__bwMapFxStop) window.__bwMapFxStop(); }catch(e){}
  if(!canvas || !map) return;
  canvas.querySelectorAll(':scope > .map-fx-layer').forEach(e=> e.remove());
  const layout = document.getElementById('conquestLayout');
  const data = !map.endless && layout && layout.classList.contains('has-map-art') ? MAP_FX_SPOTS[map.id] : null;
  const layer = document.createElement('div'); layer.className = 'map-fx-layer'; layer.setAttribute('aria-hidden', 'true');
  const svg = canvas.querySelector(':scope > .map-trail-svg');
  if(svg && svg.nextSibling) canvas.insertBefore(layer, svg.nextSibling); else canvas.insertBefore(layer, canvas.firstChild);
  if(layout) layout.querySelectorAll(':scope > .map-sway-layer').forEach(e=> e.remove());
  const swayLayer = document.createElement('div'); swayLayer.className = 'map-sway-layer'; swayLayer.setAttribute('aria-hidden', 'true');
  if(layout) layout.insertBefore(swayLayer, layout.firstChild);
  const items = [];
  if(data){
    const addHit = (kind, x, y, w, h)=>{
      const el = document.createElement('span'); el.className = 'mfx-hit mfx-' + kind; el.dataset.mfxKind = kind; layer.appendChild(el);
      const it = {el, x, y, kind, w, h}; el._spot = it; items.push(it);
    };
    (data.c || []).forEach(p=> addHit('crystal', p[0], p[1]));
    (data.b || []).forEach(p=> addHit('bush', p[0], p[1]));
    (data.w || []).forEach(p=> addHit('water', p[0], p[1], p[2], p[3]));
    (data.t || []).forEach(p=> addHit('tree', p[0], p[1]));
    if(mfxSway()){
      const trees = (data.t || []).filter(p=> p[0] > 6 && p[0] < 94 && p[1] > 8 && p[1] < 92), step = Math.max(1, Math.ceil(trees.length / 14));
      trees.filter((_, i)=> i % step === 0).forEach((p, i)=>{
        const el = mfxPatch(swayLayer, 'mfx-sway', 12, 13), amp = 0.6 + ((i * 37) % 5) / 10;
        el.style.setProperty('--sw', amp.toFixed(2) + 'deg'); el.style.animationDuration = (4 + ((i * 53) % 31) / 10).toFixed(1) + 's'; el.style.animationDelay = '-' + (((i * 29) % 60) / 10).toFixed(1) + 's';
        items.push({el, x: p[0], y: p[1], kind: 'tree', patch: true});
      });
    }
  }
  let G = null;
  const place = ()=>{
    const g = mfxGeo(canvas); if(!g) return; G = g; layer._geo = g;
    if(!swayLayer._bgLayers){ const css = getComputedStyle(layout).backgroundImage || '', all = mfxSplitLayers(css), u = all.findIndex(l=> /url\(/.test(l)); swayLayer._bgLayers = u >= 0 ? all.slice(0, u + 1) : []; }
    items.forEach(it=>{
      if(it.patch){ if(!swayLayer._bgLayers.length){ it.el.style.display = 'none'; return; } mfxPlacePatch(swayLayer, it.el, g, it.x, it.y); return; }
      const cx = g.ax + it.x / 100 * g.dw, cy = g.ay + it.y / 100 * g.dh, tap = Math.max(30, 7 * g.s);
      const w = it.kind === 'water' ? Math.max(30, Math.min(220, it.w / 100 * g.dw * 0.8)) : tap, h = it.kind === 'water' ? Math.max(26, Math.min(140, it.h / 100 * g.dh * 0.8)) : tap;
      it.el.style.left = cx.toFixed(1) + 'px'; it.el.style.top = cy.toFixed(1) + 'px'; it.el.style.width = w.toFixed(1) + 'px'; it.el.style.height = h.toFixed(1) + 'px';
    });
  };
  place();
  const live = ()=> layer.querySelectorAll('.mfx-fx').length < 24;
  const fx = (cls, x, y, ms, css)=>{ const e = document.createElement('i'); e.className = 'mfx-fx ' + cls; e.style.left = x.toFixed(1) + 'px'; e.style.top = y.toFixed(1) + 'px'; if(css) Object.keys(css).forEach(k=> e.style.setProperty(k, css[k])); layer.appendChild(e); setTimeout(()=> e.remove(), ms); return e; };
  layer.addEventListener('click', e=>{
    const t = e.target.closest && e.target.closest('.mfx-hit'); if(!t || !t._spot) return;
    e.stopPropagation();
    const sp = t._spot, now = performance.now(); if(t._until && now < t._until) return; t._until = now + 320;
    const r = t.getBoundingClientRect(), C = (G || mfxGeo(canvas) || {C: canvas.getBoundingClientRect()}).C, vis = mfxVisual() && live();
    const cx = r.left + r.width / 2 - C.left, cy = r.top + r.height / 2 - C.top, px = e.clientX - C.left, py = e.clientY - C.top;
    if(sp.kind === 'crystal'){
      mfxPlay('crystalTing', t, 0.9 + Math.random() * 0.22, 'c:' + sp.x + ',' + sp.y);
      if(vis) for(let i = 0; i < 4; i++) fx('crystal-sparkle', cx + (Math.random() - 0.5) * 22, cy + (Math.random() - 0.5) * 22, 1100).style.animationDelay = (i * 0.08) + 's';
    } else if(sp.kind === 'water'){
      mfxPlay('waterPlop', t, 0.9 + Math.random() * 0.25, 'w:' + sp.x + ',' + sp.y);
      if(vis){ fx('mfx-ripple', px, py, 1000); fx('mfx-ripple r2', px, py, 1200); for(let i = 0; i < 3; i++) fx('mfx-drop', px, py, 800, {'--dx': ((i - 1) * 9 + (Math.random() - 0.5) * 5).toFixed(1) + 'px', '--dy': (-12 - Math.random() * 8).toFixed(1) + 'px'}); }
    } else if(sp.kind === 'bush' || sp.kind === 'tree'){
      const tree = sp.kind === 'tree';
      mfxPlay('bushRustle', t, tree ? 0.85 : null, (tree ? 't:' : 'b:') + sp.x + ',' + sp.y);
      if(vis && G && swayLayer._bgLayers && swayLayer._bgLayers.length){
        const p = mfxPatch(swayLayer, 'mfx-shake' + (tree ? ' mfx-tree-shake' : ''), tree ? 12 : 8, tree ? 13 : 7); mfxPlacePatch(swayLayer, p, G, sp.x, sp.y); setTimeout(()=> p.remove(), 520);
        for(let i = 0; i < 3; i++) fx('mfx-leaf', cx, cy, 900, {'--dx': ((i - 1) * 14 + (Math.random() - 0.5) * 6).toFixed(1) + 'px', '--dy': (-10 - Math.random() * 12).toFixed(1) + 'px'});
      }
    }
  });
  const fireSel = ':scope > .cave-fire.is-lit, :scope > .cave-fire.is-out, :scope > .map-campfire';
  const editing = ()=> canvas.classList.contains('layout-editing') || canvas.classList.contains('link-editing');
  const fireAt = (cx, cy)=>{
    let best = null, bd = 26;
    canvas.querySelectorAll(fireSel).forEach(f=>{ const r = (f.querySelector('.mcf-fire') || f).getBoundingClientRect(), d = Math.hypot(cx - (r.left + r.width / 2), cy - (r.top + r.height / 2)); if(d < bd){ bd = d; best = f; } });
    return best;
  };
  const onClick = e=>{
    if(editing() || (e.target.closest && e.target.closest('.map-node, .map-spot, .map-curio, [data-lkey], button, a, input, select, textarea, .map-pawn'))) return;
    const f = fireAt(e.clientX, e.clientY); if(!f) return;
    e.stopPropagation(); mfxFireToggle(f, canvas);
  };
  canvas.addEventListener('click', onClick, true);
  let hoverRaf = 0;
  const onMove = e=>{ if(e.pointerType && e.pointerType !== 'mouse') return; if(hoverRaf) return; hoverRaf = requestAnimationFrame(()=>{ hoverRaf = 0; canvas.classList.toggle('mfx-fire-hover', !editing() && !!fireAt(e.clientX, e.clientY)); }); };
  canvas.addEventListener('pointermove', onMove, {passive: true});
  let raf = 0; const kick = ()=>{ if(raf) return; raf = requestAnimationFrame(()=>{ raf = 0; if(!layer.isConnected) return; place(); }); };
  window.addEventListener('resize', kick); document.addEventListener('scroll', kick, {capture: true, passive: true});
  const iv = setInterval(()=>{ if(!layer.isConnected){ stop(); return; }
    if(document.hidden) return;
    if(document.body.dataset.tab !== 'play') return;
    if(layout && swayLayer.parentNode === layout && layout.firstChild !== swayLayer) layout.insertBefore(swayLayer, layout.firstChild);
    const g = mfxGeo(canvas); if(g && (!G || g.key !== G.key)) place(); }, 500);
  let mo = null, ro = null;
  try{ if(layout && typeof MutationObserver !== 'undefined'){ mo = new MutationObserver(()=>{ if(swayLayer.parentNode === layout && layout.firstChild !== swayLayer) layout.insertBefore(swayLayer, layout.firstChild); });
    mo.observe(layout, {childList: true}); } }catch(e){}
  try{ if(typeof ResizeObserver !== 'undefined'){ ro = new ResizeObserver(()=> kick()); if(layout) ro.observe(layout); ro.observe(canvas); } }catch(e){}
  function stop(){ clearInterval(iv); try{ if(mo) mo.disconnect(); if(ro) ro.disconnect(); }catch(e){} swayLayer.remove(); window.removeEventListener('resize', kick); document.removeEventListener('scroll', kick, true); canvas.removeEventListener('click', onClick, true); canvas.removeEventListener('pointermove', onMove); if(window.__bwMapFxStop === stop) window.__bwMapFxStop = null; }
  window.__bwMapFxStop = stop;
  return layer;
}
function mapLockReason(map, progress){
  progress = progress || loadConquestProgress();
  const nm = m=> m.name + (!m.sub && mapNumberOf(m.id) != null ? ` (${TX('ui.pg-map-n', {n: mapNumberOf(m.id)})})` : '');
  try{
    if(map.reserved) return TX('ui.pg-lock-soon', {map: map.name});
    if(map.sub){
      const parent = CONQUEST_MAPS.find(m=> m.id === ((map.entry && map.entry.host) || map.parent));
      if(parent && !isMapUnlocked(parent, progress)) return TX('ui.pg-lock-parent', {map: map.name, parent: nm(parent)});
      if(map.entry && map.entry.quest && !loadDialogueFlags()['quest_done:' + map.entry.quest]) return TX('ui.pg-lock-quest', {map: map.name});
      if(map.entry && map.entry.afterMapCleared && !conquestMapCleared(map.entry.afterMapCleared)){ const g = CONQUEST_MAPS.find(m=> m.id === map.entry.afterMapCleared); if(g) return TX('ui.pg-lock-clear-map', {map: map.name, other: nm(g)}); }
      if(map.entry && map.entry.after && parent){ const n = parent.nodes.find(x=> x.key === map.entry.after); if(n && !progress.completed.includes(conquestNodeId(parent.id, n.key))) return TX('ui.pg-lock-fight', {map: map.name, code: skirmishCode(parent.id, n.key), fight: n.name || n.key}); }
      return TX('ui.pg-lock-later', {map: map.name});
    }
    const prev = map.unlockAfter && CONQUEST_MAPS.find(m=> m.id === map.unlockAfter);
    if(prev){ const left = prev.nodes.filter(n=> baseKind(n.kind||'')!=='raidboss' && n.kind!=='tutorial' && !(n.chance > 0) && !n.secret && !n.ambush   && !progress.completed.includes(conquestNodeId(prev.id, n.key)));
      if(left.length) return TX('ui.pg-lock-main', {map: map.name, prev: nm(prev), codes: left.map(n=> skirmishCode(prev.id, n.key)).join(', ')}); }
  }catch(e){}
  return TX('ui.pg-lock-later', {map: map.name});
}
function nodeRewardTier(node, map){
  const base = node && (CONQUEST_NODE_REWARDS[node.kind] || CONQUEST_NODE_REWARDS[baseKind(node.kind)]); if(!base) return null;
  const o = (node && node.rewards) || {};
  const fcMap = (()=>{ try{ if(typeof FIRST_CLEAR_MAP_STEP === 'undefined' || typeof mapUnlockNumberOf !== 'function' || node.tower || node.pro || node.dungeonId) return 0;
    const mp = typeof map === 'string' ? (typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS.find(x=> x.id === map) : null) : (map || (typeof mapOfNode === 'function' ? mapOfNode(node) : null));
    if(!mp || mp.endless || mp.tower) return 0; const n = mapUnlockNumberOf(mp.id); return n > 0 ? n : 0; }catch(e){ return 0; } })();
  const pick = (k, f)=> (o[k] && o[k][f] != null && o[k][f] !== '') ? Math.max(0, Number(o[k][f])||0) : (k === 'first' && fcMap ? Math.round(base[k][f] * (1 + (FIRST_CLEAR_MAP_STEP[f] || 0) * fcMap)) : base[k][f]);
  if(node.tower) return {first:{gold:pick('first','gold'), dust:pick('first','dust')}, repeat:{gold:0, dust:0}};
  const dp = node.dungeonId && typeof dailyDungeonPay === 'function' && dailyDungeonPay(node.dungeonId), half = (k, v)=> typeof econScale === 'function' ? econScale('conquestRepeat', k, v) : v;
  if(dp) return {first:{gold:pick('first','gold') + (dp.gold||0), dust:pick('first','dust') + (dp.dust||0), blossoms: dp.blossoms||0}, repeat:{gold: dp.gold||0, dust: dp.dust||0, blossoms: dp.blossoms||0}, dungeonPay: true};
  if((node.kind === 'skirmish' || baseKind(node.kind || '') === 'skirmish') && !(o.repeat && Object.keys(o.repeat).some(f=> o.repeat[f] != null && o.repeat[f] !== ''))){
    let e = 1; try{ if(typeof nodeEnergyCost === 'function') e = Math.max(1, nodeEnergyCost(map || undefined, node) || 1); }catch(err){ e = 1; }
    return {first:{gold:pick('first','gold'), dust:pick('first','dust')}, repeat:{gold: half('gold', 8 * e), dust: half('dust', 2 * e)}, repeatEnergy: e};
  }
  return {first:{gold:pick('first','gold'), dust:pick('first','dust')}, repeat:{gold: half('gold', pick('repeat','gold')), dust: half('dust', pick('repeat','dust'))}};
}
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
function skirmMapShowcase(mapId){
  try{ const defs = getCardDefs(), ids = (mpEntry(mpTopOf(mapId)).cards || []).filter(id=> defs[id] && !defs[id].token);
    ids.sort((a,b)=> (RARITY_TIER_BANDS.indexOf(defs[b].rarity||'common') - RARITY_TIER_BANDS.indexOf(defs[a].rarity||'common')) || (((defs[b].attack||0) + (defs[b].health||0)*0.5) - ((defs[a].attack||0) + (defs[a].health||0)*0.5)) || String(a).localeCompare(String(b)));
    return ids[0] || null; }catch(e){ return null; }
}
function xrefKeyOf(entId){ return null; }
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
function nodeNeedsAllLinks(node){ return !!(node && node.requiresAll && !node.requiresAny); }
function abandonMapLayoutEdit(){
  if(!conquestLayoutEdit) return;
  if(mapLayoutSnapshotMap){ if(mapLayoutSnapshot) mapLayoutOverrides[mapLayoutSnapshotMap] = mapLayoutSnapshot; else delete mapLayoutOverrides[mapLayoutSnapshotMap]; }
  conquestLayoutEdit = false; mapLayoutSnapshot = null; mapLayoutSnapshotMap = null;
}
function ambushOnRoad(map, pos){ const sp = ambushRoadSpot(map, pos); if(sp) pos[sp.index] = {x: sp.x, y: sp.y}; return pos; }
function dungeonRunOpen(mapId){ return dungeonFloorProgress(CONQUEST_MAPS.find(m=> m.id === mapId) || {nodes:[]}).done > 0; }
function unlockedDailyDungeons(progress){
  try{ progress = progress || loadConquestProgress();
    return DAILY_DUNGEONS.map(dd=> dd.mapId && CONQUEST_MAPS.find(m=> m.id === dd.mapId)).filter(m=> m && isDailyDungeonMap(m) && !m.preview && isMapUnlocked(m, progress));
  }catch(e){ return []; }
}
function fix9DungeonMembers(){ let n = 0; try{ if(dailyDungeonsOpen()) n += (DAILY_DUNGEONS || []).length; }catch(e){} try{ if(groupDungeonCardHTML()) n += 1; }catch(e){} return n; }
function gdThemedName(id){ id = id || 'hollow'; const d = CoopM && CoopM.DUNGEONS[id], k = GD_THEMED_NAME[id] || (d && d.nameKey); return k ? TX(k) : TX('ui.ar-group-name'); }
function gdCastleHp(){ try{ const ch = brambleChar(CHARACTER_DEFS[myCharacterId] || CHARACTER_DEFS['castle']); return Math.max(1, Number(ch && ch.health) || 20); }catch(e){ return 20; } }
function gdDefs(){ if(!GD.defs){ GD.defs = Object.assign({}, buildStandardDefs()); GD.defsHash = CoopM.defsHash(GD.defs, Object.keys(GD.defs)); } return GD.defs; }
function gdLeaveRun(){
  const S = GD.s; if(!S || GD.phase !== 'fight') return gdClose(true);
  S.leave(); gdRunEnded('left'); const won = GD.endInfo && GD.endInfo.cleared > 0;
  if(!won) return gdClose();
  if(matchState && matchState.coop) endMatch({coopKeep: true}); gdShow();
}
function gdDefsDiffer(){ const st = GD.s.startMsg, was = st && gdLedger()[st.seed >>> 0]; if(was && was.energy && !was.paid){ GD.startSeed = st.seed >>> 0; GD.energyPaid = was.energy; gdEnergyBack(true); } showToast(TX('ui.coop2-defs-differ'), 'warn'); gdClose(true); }
function dungeon2Clear(m){
  const a = m.coop.T.lastAdvance, list = (a && a.cleared) || []; if(!list.length) return Promise.resolve();
  list.forEach((c, i)=> setTimeout(()=>{ if(matchState === m) fightSafe(()=> deathVfx(c.uid), 'deathVfx'); }, i * 90));
  return sleep(animMs().death + list.length * 90 + 200);
}
function gdClaim(c){
  const m = matchState, S = GD.s; if(!m || !m.coop || !S || m.over || m.resolving) return;
  const r = S.claim(c); if(!r || !r.ok){ if(c.kind === 'pitch') denyShake(document.querySelector(`.card-tile[data-handuid="${c.uid}"]`) || document.getElementById('dropDiscard')); if(r && r.why === 'done' && c.kind === 'pass') return; if(c.kind === 'pitch' && r && r.why === 'pitched') return; battleToast(TX('ui.coop2-refused'), 'warn'); return; }
  fightSafe(renderHand, 'renderHand'); fightSafe(updateControlsDisabled); gdRenderCoopBar();
}
function gdRender(){
  const ov = document.getElementById('gdOverlay'); if(!ov || ov.hidden) return;
  const S = GD.s;
  const html = !S ? '' : GD.phase === 'connecting' ? gdConnectingHTML() : GD.phase === 'lobby' ? gdLobbyHTML() : GD.phase === 'floorEnd' ? gdFloorEndHTML() : GD.phase === 'end' ? gdEndHTML() : '';
  ov.innerHTML = `<div class="gd-shell gd-phase-${GD.phase}">${html}</div>`;
}
function gdRewardsClose(){ document.querySelectorAll('.gd-rw-overlay').forEach(e=> e.remove()); chest1Stop(); }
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
function syncSubtabsFade(t){ if(!t) return; const f = ()=>{ const max = t.scrollWidth - t.clientWidth; t.classList.toggle('fade-r', max > 2 && t.scrollLeft < max - 2); t.classList.toggle('fade-l', max > 2 && t.scrollLeft > 2); };
  if(!t._fadeWired){ t._fadeWired = true; t.addEventListener('scroll', f, {passive: true}); } requestAnimationFrame(()=> requestAnimationFrame(f)); }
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
function setMyRaidInstance(def, cycle, n){ const m = raidInstanceMap(); m[def.id + ':' + cycle] = Math.max(1, n | 0);
  Object.keys(m).forEach(k=>{ if(+k.split(':').pop() < cycle - 2) delete m[k]; }); try{ localStorage.setItem(RAID_INSTANCE_KEY, JSON.stringify(m)); }catch(e){} }
function raidStageFieldRules(k){
  const f = fieldEffectById(k) || FIELD_EFFECTS.find(x=> x.rules && Object.keys(x.rules)[0] === k);
  return f && f.rules ? Object.assign({}, f.rules) : null;
}
function raidStageText(stage){ return RaidM && RaidM.describeStage ? RaidM.describeStage(stage, raidStageOpts()) : ''; }
function raidBarsHTML(ps, o){ o = o || {};
  const p = ps.def, bars = Math.max(1, p.bars|0), total = ps.total || bars * (p.barHp||0), left = Math.max(0, Math.ceil(ps.remaining));
  const frac = total ? Math.max(0, Math.min(1, ps.remaining / total)) : 0, phase = raidPhaseOf(ps);
  const ticks = bars > 1 ? Array.from({length: bars - 1}, (_, i)=> `<i class="rp-tick" style="left:${((i + 1) / bars * 100).toFixed(3)}%"></i>`).join('') : '';
  const tip = bars > 1 ? `${p.name} has ${bars} phases of ${(p.barHp||0).toLocaleString(raidLocale())} HP: the marks on its bar. Phase ${phase} of ${bars} now.` : '';
  return `<div class="rp-bars is-single" role="meter" aria-label="${escapeAttr(p.name)} health" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${left}"${tip ? ` title="${escapeAttr(tip)}"` : ''}><span class="rp-bar"><span style="width:${(frac*100).toFixed(2)}%"></span>${ticks}</span></div>
    <div class="rp-legend"><span class="rp-left">❤️ <b>${left.toLocaleString(raidLocale())}</b> / ${total.toLocaleString(raidLocale())} <small>HP left</small></span>${bars > 1 && !o.simple ? `<span class="rp-phase" title="${escapeAttr(tip)}">Phase ${phase} of ${bars}</span>` : ''}</div>`;
}
function raidClaimKey(def, c, gen, inst){ return def.id + ':' + c + (gen ? ':g' + gen : '') + (inst > 1 ? ':i' + inst : ''); }
function raidRowUnits(pl, eng, r){ return r === 0 ? eng.allBoardCards(pl).filter(c=> c.hp > 0) : Object.values((pl.reserve||[])[r-1] || {}).filter(c=> c && c.hp > 0); }
function raidSmackRow(m, round, i){ return raidSmackBack(m, round, i) ? (raidSmackRoll(m, round, i, 2) < 0.5 ? 1 : 2) : 0; }
function quitTutorialToHome(){
  const stage = (matchState && matchState.tutorialStage) || loadTutorialStage();
  endMatch();
  switchTab('home');
  showToast(TX('toast.tutorial-paused-tap-start-the-tutorial'));
}
function tutRewardCardHTML(d, i, extra){
  return `<div class="ss-card is-dealt ${extra||''}" style="--i:${i}"><span class="ss-glow" aria-hidden="true"></span>${cardTileHTML(d, {inPlay:true})}</div>`;
}
function grantTutorialSeriesRewardsPreview(pick){ return tutorialRewardIds(); }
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
function scheduleEggChoice(ms){ if(typeof document === 'undefined' || typeof setTimeout !== 'function') return; if(eggChoiceTimer) clearTimeout(eggChoiceTimer); eggChoiceTimer = setTimeout(()=>{ eggChoiceTimer = null; showNextEggChoice(); }, ms == null ? 900 : ms); }
function dungeonChipHTML(m){ const d = m && m.dungeon; if(!d) return ''; return `🗝️ ${_t('Bramble')} ${d.wave + 1}/${d.waves.length}${d.wave < d.waves.length - 1 ? ` · ${Math.max(0, d.cfg.roundLimit - (m.round - d.startRound))} ${_t('rounds left')}` : ''}`; }
function expeditionFightRule(run, snap){
  const p = run && !run.over && run.pending; if(!p || p.k !== 'fight') return null;
  if(!p.live) return 'start';
  return snap && snap.mode === 'rogue' && snap.matchUid === p.live ? 'resume' : 'lost';
}
function cd1BossLife(card, ms){
  let gone = false; const skip = ()=> end(true);
  const end = fast=>{ if(gone) return; gone = true; document.removeEventListener('pointerdown', skip, true);
    if(fast && card.animate && !reducedMotion()){ const a = card.animate([{opacity:0, transform:'translateX(10%)'}], {duration:180, easing:'ease-in', fill:'forwards'}); a.onfinish = a.oncancel = ()=> card.remove(); setTimeout(()=> card.remove(), 800); }
    else card.remove(); };
  document.addEventListener('pointerdown', skip, true); setTimeout(()=> end(false), ms);
  return end;
}
function lf2ListOf(ent, secKey){ return secKey === 'cards' ? ent.cards : secKey === 'special' ? ent.special : (ent.submaps[String(secKey).replace(/^sub:/, '')] || []); }
function ui24McRecs(mapId, defs){
  const m = mpMapById(mapId); if(!m) return [];
  const out = [];
  SKILL_RECS.forEach(r=>{ if(r.mapName !== m.name || !r.fx) return; const d = defs[r.card];
    const have = new Set(d ? ui18CardSkillKeys(d).map(x=> x.key) : []);
    Object.keys(r.fx).forEach(k=>{ const p = skillDefOf(k); if(!p || have.has(k)) return; out.push({key: k, p, card: d ? (d.name || r.cardName) : r.cardName, why: r.why, fx: r.fx}); }); });
  return out;
}
function mapskLordRank(k){ const i = ((SKILL_CLASSES && SKILL_CLASSES.ranked) || []).indexOf(k); return i < 0 ? 99 : i; }
function pk1OpenMapCards(){ return ensureGroup("admin").then(()=> pk1OpenMapCards.apply(this, arguments)); }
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
function ui29NavHTML(cur){
  const L = ui29Lists(), btn = l=> `<button type="button" class="ui29-nav-btn${l.key === cur ? ' is-on' : ''}" data-ui29-list="${escapeAttr(l.key)}" aria-pressed="${l.key === cur}"><span aria-hidden="true">${escapeHtml(l.icon)}</span> ${escapeHtml(l.name)}</button>`;
  return `<h4>${escapeHtml(TX('ui.ui29-nav-shop'))}</h4>${L.filter(l=> l.kind === 'shop' || l.kind === 'unsold').map(btn).join('')}<h4>${escapeHtml(TX('ui.ui29-nav-other'))}</h4>${L.filter(l=> l.kind !== 'shop' && l.kind !== 'unsold').map(btn).join('')}`;
}
function sbPriceS(d, cfg){ const T = sbCanon(), e = (d && d.effects) || {};
  if(!T) return {S: sbSkillCost(e, cfg), missing: []};
  sbFbSkills = (cfg && cfg.skills) || null; let r; try{ r = T.cardS(e, d || {}); }finally{ sbFbSkills = null; }
  return {S: r.S, missing: [...new Set(r.missing)]}; }
function sbAttackMult(){ return ensureGroup("admin").then(()=> sbAttackMult.apply(this, arguments)); }
function sbNMultLine(d, warnOnly){ const B = BramblewoodBudget, cfg = Object.assign({}, SB_V3_DEFAULTS, (typeof sbLoad === 'function' ? sbLoad() : {})), e = (d && d.effects) || {}, a = B.abilitiesOf(e), g = k=> cfg[k] == null ? SB_V3_DEFAULTS[k] : cfg[k], out = [];
  if(!a.length) out.push(TX('ui.budget-nmult-plain', {k: g('plainBonus')})); else if(a.every(x=> B.LIGHT.includes(x))) out.push(TX('ui.budget-nmult-light', {k: g('lightBonus')}));
  const n2 = B.skillCountOf ? B.skillCountOf(e) : a.length, warn = n2 > 2 ? `<small style="color:var(--danger, #c0392b); display:block">${escapeHtml(TX('ui.budget-two-skills', {n: n2}))}</small>` : '';
  return (out.length && !warnOnly ? `<small style="color:var(--ink-muted); display:block">${escapeHtml(out.join(' '))}</small>` : '') + warn; }
function fxlSig(events){ return events.map(ev=> Object.keys(ev).filter(k=> !/uid|slot/i.test(k) && ev[k] != null && typeof ev[k] !== 'object').sort().map(k=> k + '=' + ev[k]).join(',')).join('|'); }
function fxlRequest(fn){ if(!fxLib) return; if(fxLib.busy){ fxLib.pending = fn; fxlRenderControls(); return; } fn(); }
function adminPoolCardIds(){
  const live = getCardDefs(), q = adminCardSearch.trim().toLowerCase(), maps = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : [];
  const order = id=>{ const m = (POOL_CARD_DEFS[id] || {}).poolMap, n = mapNumberOf(m); return (n == null ? 999 : n) * 10 + (maps.find(x=> x.id === m && x.sub) ? 1 : 0); };
  return Object.keys(POOL_CARD_DEFS).filter(id=> !live[id] && (!q || (POOL_CARD_DEFS[id].name || '').toLowerCase().includes(q)))
    .sort((a, b)=> order(a) - order(b) || String(POOL_CARD_DEFS[a].poolMap).localeCompare(String(POOL_CARD_DEFS[b].poolMap)) || POOL_CARD_DEFS[a].name.localeCompare(POOL_CARD_DEFS[b].name));
}
function packsetSkirmishIds(){ return ensureGroup("admin").then(()=> packsetSkirmishIds.apply(this, arguments)); }
function ui17CountingFetch(input, init){
  if(typeof cloudTestOffline === 'function' && cloudTestOffline()) return Promise.reject(new TypeError('Failed to fetch (automated browser: the live project is not called)'));
  const n = ui17Net(); n.req++;
  const path = (()=>{ try{ return new URL(typeof input === 'string' ? input : input.url).pathname; }catch(e){ return ''; } })();
  return fetch(input, init).then(r=>{ if(r && r.status >= 400){ n.err++; n.last = {status: r.status, path, at: Date.now()}; } return r; },
    e=>{ n.err++; n.last = {status: 0, path, at: Date.now()}; throw e; });
}
function deckLookCount(l){ return Object.values(l || {}).reduce((a, b)=> a + (b|0), 0); }
function deckSizeOkOrWarn(){
  if(typeof restoreMainDeck==='function' && currentTab!=='deck') restoreMainDeck();
  if(deckTotal(myDeckCounts)===DECK_SIZE){ const cp = deckCopyProblem(myDeckCounts); if(cp){ showToast(deckCopyProblemText(cp), 'warn'); try{ SoundKit.deny && SoundKit.deny(); }catch(e){} return false; }
    return deckRankOkOrWarn(myDeckCounts, deckLeaderIds()); }
  showToast(TX('toast.your-main-deck-has-cards-it-3', {v1: deckTotal(myDeckCounts), DECK_SIZE}), 'warn');
  return false;
}
function noteCastleGone(side){ try{ const m = matchState; if(!m) return; (m._castleGone = m._castleGone || {})[side] = true; const t = hqTileEl(side); if(t) t.classList.add('castle-fallen'); }catch(e){} }
function isSlotMatch(m){ const bm = m && (m.battleMode || (m.engine && m.engine.battleMode)); return !!(bm==='open' || bm==='gladiator'); }
function mb2FillMode(m){ return !!(m && (m.raidFull || mb2IsPhone())); }
function mb2ColumnsFor(m, win, wFromCols){
  const R = Math.max(1, m._slotRange|0), N = 2*R + 1, V = win.hi - win.lo + 1;
  return {N, V, wV: wFromCols(V), wN: wFromCols(N), mid: (win.lo + win.hi)/2};
}
function rzRemember(s){ const k = s.max > s.lo ? (s.z - s.lo) / (s.max - s.lo) : 1; try{ if(k >= 0.97) localStorage.removeItem(RZ_SAVE_KEY); else localStorage.setItem(RZ_SAVE_KEY, String(Math.max(0, Math.round(k * 100) / 100))); }catch(e){} }
function fogOn(m){ try{
  if(!m || m.over || m.mode === 'pc'   || m.raidFull || m.mode === 'tutorial') return false;
  if(!isSlotMatch(m)) return false;
  const r = matchFieldRules(m); return !!(r && r.fogOfWar);
}catch(e){ return false; } }
function fogCardState(m, c, d, pid){
  const F = m && m._fog; if(!F || !c || pid !== F.foe) return null;
  const now = performance.now(), hidden = F.fogged.has(c.uid);
  const clr = m._fogClear && m._fogClear[c.uid], ent = m._fogEnter && m._fogEnter[c.uid];
  const clearing = !hidden && clr != null && now - clr < FOG_CLEAR_MS ? now - clr : null;
  const entering = hidden && ent != null && now - ent < FOG_CLEAR_MS ? now - ent : null;
  if(!hidden && clearing == null) return null;
  return {hidden, clearing, entering, peek: hidden && F.peekOn ? fogPeekGet(m, c, d) : null, uid: c.uid};
}
function withOwnerEdgeInTile(html){ return html.replace(/(<div class="card-tile[^>]*>)/, '$1<span class="owner-edge" aria-hidden="true"></span>'); }
function ui30BleedChip(c){ const t = escapeAttr(TX('ui.ui30-bleed-tip', {n: c.bleed})); return `<span class="abadge bleed${ui30TickCls(c.uid, 'bleed')}" title="${t}" aria-label="${t}">🩸${c.bleed}</span>`; }
function holdFrameSync(){ const m = matchState, on = bountyHoldingNow() && isSlotMatch(m) && !m.raidFull && !m.coop; if(on === holdFrame) return; holdFrame = on; if(on) holdFrameIn(); else fitBattlefieldZoom(); }
function boardIsLeader(c){ return !!c && !!(c.isLeader || c.gladiatorLeader || (matchState && matchState.leaderUid != null && String(c.uid) === String(matchState.leaderUid))); }
function dangerFrom(){ return 'uncommon'; }
function fullMoonFieldUp(m){ try{ const f = m && m.engine && m.engine.getField && m.engine.getField(); return !!(f && f.id === 'moon'); }catch(e){ return false; } }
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
function nodeBestRankS(mapId, nodeKey){ try{ return rankAtLeast(loadConquestProgress().ranks[conquestNodeId(mapId, nodeKey)], 'S'); }catch(e){ return false; } }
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
function ui31FrostRefresh(el){
  if(!el || ui27Away() || (typeof fxLevel === 'function' && fxLevel() === 'none')) return;
  el.classList.remove('frost-in', 'frost-refresh'); void el.offsetWidth; el.classList.add('frost-refresh');
  clearTimeout(el._ui31FrostR); el._ui31FrostR = setTimeout(()=> el.classList.remove("frost-refresh"), 1050);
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
function pl2BounceAfterRedraw(snap, rows){
  if(!snap || !snap.size) return;
  try{ rows.forEach(row=>{ if(!row) return; row.querySelectorAll('.board-card[data-uid]').forEach(el=>{ const s = snap.get(el.getAttribute('data-uid')); if(!s) return;
    if(el.matches('.is-entering, .falling, .ghost-preview')) return;
    [['.stats .atk', s.atk, true], ['.stats .hp', s.hp, false]].forEach(([sel, was, any])=>{ const p = el.querySelector(sel); if(!p || was == null) return;
      const now = pl2StatNum(p); if(now == null || now === was || (!any && now < was)) return;
      const html = p.innerHTML; const t = document.createElement('span'); t.innerHTML = html;
      const tn = [...p.childNodes].reverse().find(n=> n.nodeType === 3 && /\d/.test(n.nodeValue)); const sp = p.querySelector('.amend-up, .amend-down');
      if(sp) sp.textContent = String(was); else if(tn) tn.nodeValue = String(was); else return;
      pl2SetStat(p, html, {any}); }); }); }); }catch(e){}
}
function pl1PoisonLethal(c){ return !!(c && c.hp > 0 && (c.poison|0) > 0 && (c.poison|0) >= c.hp); }
function leafPuff(el, glyphsIn){
  if(!el || !hasGsap()) return;
  const r = el.getBoundingClientRect();
  const glyphs = glyphsIn || ['🍂','🍃','🍂','·','·','🍁'];
  const ps = []; for(let i = 0; i < 12; i++){ const p = document.createElement('span'); p.className = 'leaf-puff'; p.textContent = glyphs[i % glyphs.length]; p.setAttribute('aria-hidden','true'); p.style.opacity = '1'; document.body.appendChild(p); ps.push(fxShown(p)); }
  fix3GsapPrime(ps);
  for(let i = 0; i < 12; i++){
    const p = ps[i];
    const x = r.left + r.width*(0.2 + Math.random()*0.6), y = r.top + r.height*(0.55 + Math.random()*0.35);
    gsap.set(p, {x, y, opacity:1, scale:.6 + Math.random()*.5, rotation:Math.random()*360});
    gsap.to(p, {x:`+=${(Math.random()*2 - 1)*60}`, y:`-=${20 + Math.random()*40}`, rotation:`+=${Math.random()*240 - 120}`, duration:.5 + Math.random()*.3, ease:'power2.out'});
    gsap.to(p, {y:`+=${30 + Math.random()*30}`, opacity:0, duration:.6, delay:.45 + Math.random()*.2, ease:'power1.in', onComplete:()=> p.remove()});
  }
}
function matchHasTide(m){
  try{ if(m && m.engine && m.engine.getTide && m.engine.getTide()) return true; }catch(e){}
  if(m._hasTide !== undefined) return m._hasTide;
  if(!m.players || !m.players[1] || !m.players[2]) return false;
  const DEFS = getCardDefs(); const isT = id=>{ const e = (DEFS[id && (id.defId || id)] || {}).effects; return !!(e && (e.moonpull || e.tsunami)); };
  let yes = false; try{ const fr = matchFieldRules(m); if(fr && (fr.tide || fr.permaTide || fr.highTide)) yes = true; }catch(e){}
  try{ [1,2].forEach(p=>{ const pl = m.players[p]; if(!pl) return;
    if((pl.deck||[]).some(isT) || (pl.hand||[]).some(isT) || (pl.graveyard||[]).some(isT) || ['left','center','right'].some(l=> (pl.row[l]||[]).some(c=> c && isT(c)))) yes = true; }); }catch(e){}
  return (m._hasTide = yes);
}
function syncDarkVeil(m){
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  const dk = (matchFieldRules(m) || {}).dark, lvl = !dk || m.over ? '' : dk === 'absolute' ? 'absolute' : dk === 'pitch' ? 'pitch' : 'dark';
  let v = bf.querySelector(':scope > .dark-veil');
  if(!lvl){ if(v) v.remove(); return; }
  if(!v){ v = document.createElement('div'); v.setAttribute('aria-hidden', 'true'); bf.insertBefore(v, bf.firstChild); }
  v.className = 'dark-veil lvl-' + lvl;
}
function skyShadeOf(m, ph, tone){
  if(tone !== 'night') return '';
  try{ const pm = m.engine.getPhaseMode ? m.engine.getPhaseMode() : 'cycle'; if(pm !== 'cycle' && pm !== 'nightFirst') return '';
    const PL = m.engine.getPhaseLen ? m.engine.getPhaseLen() : 3; if(PL < 2) return '';
    const zs = m.engine.getZeitStart ? m.engine.getZeitStart() : null, rr0 = zs != null ? Math.max(0, (m.round||1) - zs) : Math.max(1, m.round||1) - 1, rip = (rr0 % PL) + 1;
    return rip === 1 ? '1' : rip === PL ? '3' : '2'; }catch(e){ return ''; }
}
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
function mistPillHTML(m){
  const fr = matchFieldRules(m) || {}; if(!fr.misty || !m || m.over) return '';
  const lines = matchFieldUnrevealed(m) ? null : mistLines(m);
  return bfPillHTML('mist-pill', '🌫️', 'Mist', 'Mist', lines ? pillTipHTML('Mist', lines) : '<b class="pt-h">?</b>', lines ? 'Mist: ' + lines.join(' ') : 'Mist', 'bf:mist', 'misty');
}
function fieldEnvBiome(key){ if(FIELD2_BIOME[key]) return FIELD2_BIOME[key]; if(/^fk-/.test(key)) return (FIELD_KIND_LOOK[key.slice(3)] || [0, 'forest'])[1];   return key === 'dark' ? 'cave' : (key === 'gale' || key === 'wind') ? 'alpine' : /tide|Spout/i.test(key) ? 'water' : /frost/.test(key) ? 'tundra' : (key === 'night' || key === 'twilight' || key === 'misty') ? 'cave' : 'ash'; }
function basicTutorialTipIds(){ return GUIDED_STEPS.concat(PITCH_LESSON, TRIGGER_LESSON, [PITCH_WAIT_TIP, PEEK_GATE]).map(t=> t.id).concat(['wait', 'leader', 'handLimit', 'castle-passive', 'tl-when', 'trig-off', 'trig-on']); }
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
function cos2RarColor(r){ const d = RARITY_DEFS.find(x=> x.key === r); return d ? d.color : '#8a8f98'; }
function cos2NameFxHTML(av, name){
  const it = av && typeof av.nameFx === 'string' ? COS.item('name-effect:' + av.nameFx) : null, fx = it && it.fx;
  if(!fx) return escapeHtml(name);
  let c = fx.colors || [];
  if(fx.kind === 'gradient' && Array.isArray(av.nameGrad)){ const g = av.nameGrad.filter(x=> typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x)).slice(0, 3); if(g.length > 1) c = g; }
  const cc = c.length === 2 ? [c[0], c[1], c[0]] : c;
  const vars = cc.length === 1 ? `color:${cc[0]}` : cc.map((x, i)=> `--tfx-g${i + 1}:${x}`).join(';');
  return vars ? `<span class="cos2-nfx" style="${vars}">${textFxHTML(name, fx.kind)}</span>` : textFxHTML(name, fx.kind);
}
function cos2AchvChipsHTML(achvId){
  return COS.items().filter(it=> it.source.kind === 'achievement' && it.source.achievement === achvId)
    .map(it=> `<span class="hud-pill cos2-achv-chip" style="--cos-r:${cos2RarColor(it.rarity)}" role="img" aria-label="${escapeAttr(_t(it.name))}" title="${escapeAttr(_t(it.name))}">${cos2GlyphHTML(it)}</span>`).join('');
}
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
function avatarUnlockIds(){
  try{ return [...Registry.avatarCharacters().filter(c=>c.isUnlocked && c.unlocked).map(c=>'char:'+c.id), ...Registry.avatarTitles().filter(t=>t.isUnlocked && t.unlocked).map(t=>'title:'+t.id)]; }catch(e){ return []; }
}
function snapshotUnlocks(){ return {fights: visibleFightKeys(), maps: unlockedMapIds(), av: avatarUnlockIds()}; }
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
function armOnFrames(fn){ try{ requestAnimationFrame(()=> requestAnimationFrame(()=>{ try{ fn(); }catch(e){} })); }catch(e){ try{ fn(); }catch(_){} } }
function uip1DefOf(el){ const q = el && (el.dataset && el.dataset.defid ? el : el.querySelector && el.querySelector('[data-defid]')); return q ? q.dataset.defid : null; }
function fx9DragonArrive(el, opts){
  opts = opts || {}; const card = el && el.closest ? (el.closest('.board-card') || el) : null, t = card && (card.querySelector('.card-tile') || card);
  if(!t || !t.isConnected || !t.animate || !fxAtLeast('low')) return Promise.resolve();
  const bf = (opts.host && opts.host.nodeType ? opts.host : null) || card.closest('.battlefield') || document.getElementById('battlefieldEl');
  const n = fx9DragonArrive.n = (fx9DragonArrive.n == null ? Math.floor(Math.random()*4) : fx9DragonArrive.n + 1), dir = FX9_DRAGON_DIRS.includes(opts.dir) ? opts.dir : FX9_DRAGON_DIRS[n % 4];
  try{ SoundKit.roar(); }catch(e){}
  if(reducedMotion()){ t.animate([{opacity:0}, {opacity:1}], {duration:450, easing:'ease-out'}); return new Promise(res=> setTimeout(res, 450)); }
  const full = fxAtLeast('med') && bf && bf.offsetWidth > 0, W = full ? bf.offsetWidth : 0, H = full ? bf.offsetHeight : 0, B = full ? bf.getBoundingClientRect() : null, e = full ? (B.width / W || 1) : 1;
  const cr = card.getBoundingClientRect(), sx = full ? (cr.left + cr.width/2 - B.left)/e : 0, sy = full ? (cr.top + cr.height/2 - B.top)/e : 0, S = Math.max(260, Math.min(600, W*.8));
  const F = {ltr:{a:[-.6*S, H*.44], b:[W + .6*S, H*.3], s0:.9, s1:1.15, ms:1250, land:1000}, rtl:{a:[W + .6*S, H*.3], b:[-.6*S, H*.46], s0:.9, s1:1.15, ms:1250, land:1000},
    dive:{a:[sx - Math.max(W*.45, S*.8), sy - Math.max(H*.6, S*.8)], b:[sx, sy], s0:1.3, s1:.45, ms:900, land:700}, back:{a:[W*.5 + (sx - W*.5)*.3, -.7*S], b:[W*.15 + sx*.7, H + .7*S], s0:.6, s1:1.5, ms:1300, land:1050}}[dir];
  const land = full ? F.land : 120, vx = full ? F.b[0] - F.a[0] : 0, vy = full ? F.b[1] - F.a[1] : -1, len = Math.hypot(vx, vy) || 1, ux = vx/len, uy = vy/len;
  if(full){
    const sky = document.createElement('div'); sky.className = 'fx9-sky'; sky.setAttribute('aria-hidden', 'true'); bf.appendChild(sky); setTimeout(()=> sky.remove(), Math.max(F.ms, land) + 900);
    fx9Piece(sky, 'dim').animate([{opacity:0}, {opacity:1, offset:.2}, {opacity:1, offset:.7}, {opacity:0}], {duration:land + 700, fill:'forwards'});
    const sh = fx9Piece(sky, 'dshadow', `width:${(S*.9).toFixed(0)}px; height:${S.toFixed(0)}px; margin:${(-S/2).toFixed(0)}px 0 0 ${(-S*.45).toFixed(0)}px;`), fl = fx9Piece(sh, 'dwings', `background-image:${FX9_DRAGON_SVG};`);
    const ang = (Math.atan2(vy, vx)*57.3).toFixed(1), P = (x, y, k)=> `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px) rotate(${ang}deg) scale(${k})`;
    sh.animate([{opacity:0, transform:P(F.a[0], F.a[1], F.s0)}, {opacity:1, offset:.12}, {opacity:1, offset:.85}, {opacity:dir === 'dive' ? 0 : 1, transform:P(F.b[0], F.b[1], F.s1)}], {duration:F.ms, delay:80, easing:dir === 'dive' ? 'cubic-bezier(.35,0,.75,1)' : 'linear', fill:'forwards'});
    fl.animate([{transform:'scaleY(1)'}, {transform:'scaleY(.55)', offset:.5}, {transform:'scaleY(1)'}], {duration:380, iterations:Math.ceil(F.ms/380), easing:'ease-in-out'});
    const cards = [...bf.querySelectorAll('.board-row > .board-card:not(.empty-slot) .card-tile')].filter(x=> x !== t && x.animate).slice(0, 16);
    cards.forEach(c=>{ const r = c.getBoundingClientRect(); if(!(r.width > 0)) return; const cx = (r.left + r.width/2 - B.left)/e - F.a[0], cy = (r.top + r.height/2 - B.top)/e - F.a[1];
      const u = Math.max(0, Math.min(1, (cx*ux + cy*uy)/len)), side = cx*uy - cy*ux, d = Math.abs(side), k = Math.max(0, 1 - d/(S*.75)); if(k <= .05) return;
      const at = 80 + u*F.ms - 120, sg = side > 0 ? -1 : 1, px = (ux*5 - uy*sg*4)*k, py = (uy*5 + ux*sg*4)*k;
      c.animate([{rotate:'0deg', translate:'0px 0px'}, {rotate:`${(sg*5*k).toFixed(1)}deg`, translate:`${px.toFixed(1)}px ${py.toFixed(1)}px`, offset:.3}, {rotate:`${(-sg*2*k).toFixed(1)}deg`, translate:'0px 0px', offset:.65}, {rotate:'0deg', translate:'0px 0px'}], {duration:700, delay:Math.max(0, at), easing:'ease-out'}); });
    setTimeout(()=>{ try{ SoundKit.dragonGust(); }catch(e){} }, 150);
  }
  const ox = full ? -ux*90 : 0, oy = -(110 + (full ? Math.max(0, uy)*90 : 0));
  t.animate([{opacity:0, translate:`${ox.toFixed(0)}px ${oy.toFixed(0)}px`, scale:'1.35'}, {opacity:0, translate:`${ox.toFixed(0)}px ${oy.toFixed(0)}px`, scale:'1.35', offset:land/(land + 300)}, {opacity:1, translate:'0px 0px', scale:'1'}], {duration:land + 300, easing:'cubic-bezier(.55,0,.9,.55)'});
  setTimeout(()=>{ if(!t.isConnected) return; try{ SoundKit.boom(); }catch(e){}
    t.animate([{scale:'1.08 .9'}, {scale:'.97 1.04', offset:.45}, {scale:'1'}], {duration:260, easing:'ease-out'});
    const W2 = card.offsetWidth || 80, H2 = card.offsetHeight || 100, h = fx9CardHost(card, 900); if(!h) return;
    for(let i = 0; i < 6; i++){ const sd = i % 2 ? 1 : -1, d = W2*(.35 + (i >> 1)*.18), p = fx9Piece(h, 'dust', `left:${(W2/2).toFixed(0)}px; top:${(H2 - 6).toFixed(0)}px;`);
      p.animate([{opacity:0, transform:'translate(-50%, -50%) scale(.5)'}, {opacity:.85, transform:`translate(calc(-50% + ${(sd*d*.5).toFixed(0)}px), -60%) scale(1.1)`, offset:.25}, {opacity:0, transform:`translate(calc(-50% + ${(sd*d).toFixed(0)}px), -110%) scale(1.9)`}], {duration:700, delay:i*15, easing:'ease-out', fill:'forwards'}); }
    if(full && opts.shake !== false && fxAtLeast('high')) bf.animate([{translate:'0 0'}, {translate:'0 7px'}, {translate:'0 -5px'}, {translate:'0 2px'}, {translate:'0 0'}], {duration:380, easing:'linear'});
  }, land + 300);
  try{ if(typeof noteMatchFx === 'function') noteMatchFx(land + 900); }catch(e){}
  return new Promise(res=> setTimeout(res, land + 900));
}
function fx9PatchFx(){ try{ const A = window.FX && FX.A, C = window.FX && FX.C;
  if(A && !A.__fx9){ A.__fx9 = true; A.ambushStrike = (att, tgt)=> fx9AmbushVfx(att, tgt); A.shellCrack = el=> fx9ShellBreakVfx(el); A.stampede = (from, castle)=> fx9StampedeVfx(from, castle); }
  if(C && !C.__fx9){ C.__fx9 = true; C.dragonArrive = (el, o)=> fx9DragonArrive(el, o); } }catch(e){} }
function dnFitBatch(el, f, place){
  dnFitQueue.push([el, f, place]); if(dnFitQueue.length > 1) return;
  const flush = ()=>{ const q = dnFitQueue.splice(0), m = q.map(([e, n])=>{ try{ return n.isConnected ? [e.offsetWidth || e.getBoundingClientRect().width, n.offsetWidth] : null; }catch(err){ return null; } });
    q.forEach(([e, n, go], i)=>{ try{ if(m[i]) go(m[i][0], m[i][1]); }catch(err){} }); };
  if(typeof queueMicrotask === 'function') queueMicrotask(flush); else Promise.resolve().then(flush);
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
function dnCritTint(cls){
  if(!cls) return null; if(cls in dnCritTintCache) return dnCritTintCache[cls];
  let out = null;
  try{ const p = document.createElement('div'); p.className = 'dmg-float ' + cls; p.style.cssText = 'position:fixed; left:-999px; top:-999px; visibility:hidden;';
    document.body.appendChild(p); const cs = getComputedStyle(p), g1 = cs.getPropertyValue('--g1').trim(), g2 = cs.getPropertyValue('--g2').trim(), edge = cs.getPropertyValue('--edge').trim(); p.remove();
    if(g2) out = {g1: dnCritShift(g1 || g2, cls), g2: dnCritShift(g2, cls), edge, glow: g2};   }catch(e){}
  return (dnCritTintCache[cls] = out);
}
function armorBadgeGlow(el, ev){
  if(!el || !ev) return;
  const te = ((getCardDefs()[ev.targetDefId] || {}).effects) || {}, rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid];
  if(ev.armorSoaked !== undefined ? !(ev.armorSoaked > 0 || ev.armorBlocked) : !(Number(te.armor) > 0 || ev.armorBlocked || (rc && rc.shellArmor > 0))) return;
  if(!Array.isArray(ev.mods)) try{ SoundKit.at ? SoundKit.at(el, ()=> SoundKit.konk()) : SoundKit.konk(); }catch(e){}
  const b = el.querySelector('.armor-row .ar-run'); if(!b) return;
  b.classList.remove('armor-glow'); void b.offsetWidth; b.classList.add('armor-glow'); setTimeout(()=> b.classList.remove('armor-glow'), 520);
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
function vis5HazardMap(m){
  let live = {}; try{ live = (m && m.engine && m.engine.getHazards) ? m.engine.getHazards() : {}; }catch(e){}
  const keep = m && m.vis5Hz; if(!keep) return live;
  const now = Date.now(), out = Object.assign({}, live);
  Object.keys(keep).forEach(k=>{ const e = keep[k]; if(!e || now - e.t > 40000){ delete keep[k]; return; } out[k] = Object.assign({}, e.h, out[k] || {}); });
  return out;
}
function eqResistText(k, v){ if(k !== 'resist' || !Array.isArray(v)) return ''; return v.map(t=> t === 'heat' || t === 'fire' ? TX('ui.fx4-fire-resistance') : TX('ui.fx4-resist-x', {x: t})).join(', '); }
function tiles1UnitAt(pid, slot){ const m = matchState, pl = m && m.players && m.players[pid]; if(!pl || !pl.row) return null; return [...pl.row.left, ...pl.row.center, ...pl.row.right].find(c=> c && !c.gap && c.hp > 0 && c.slot === slot) || null; }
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
function sk2Val(c, k){ if(!c) return 0; if(k in c) return Number(c[k]) || 0; const rc = matchState && matchState.replayCards && matchState.replayCards[c.uid]; return rc ? (Number(rc[k]) || 0) : 0; }
function en2CrabClawHit(attEl, targetEl, impactMs){
  if(targetEl && !reducedMotion() && fxAtLeast('low') && window.FX && FX.H && FX.H.crabSnap) FX.H.crabSnap(targetEl, {from:attEl, impactMs, speed:(matchState && matchState.speedMult) || 1}); }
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
function vfx7Death(el){
  if(!el || !vfx7Draws()) return 0; const n = fxAtLeast('high') ? 3 : 1;
  vfx7Later(el, r=>{ const x = r.left + r.width/2, y = r.top + r.height/2, sp = vfx7Speed(), S = v=> `scale(${v}, ${(v*.32).toFixed(2)})`;
    fx1206Node('fx1206-ring', x, r.bottom - r.height*.06, [{transform:S(.4), opacity:0}, {transform:S(.9), opacity:.8, offset:.2}, {transform:S(2.6), opacity:0}], 420/sp, 0).style.setProperty('--c', '#cbb89a');
    for(let i = 0; i < n; i++){ const dx = (i - (n - 1)/2)*r.width*.22, up = r.height*(.5 + (i%3)*.15);
      fx1206Node('vfx7-mote', x + dx, y + r.height*.2, [{transform:'translateY(0) scale(.5)', opacity:0}, {transform:`translateY(${(-up*.4).toFixed(0)}px) scale(1)`, opacity:.9, offset:.3}, {transform:`translateY(${(-up).toFixed(0)}px) scale(.4)`, opacity:0}], (700 + i*80)/sp, i*40/sp, '', 'ease-out'); } });
  return n;
}
function cd1Calm(){ return !hasGsap() || reducedMotion() || fxStyle() === 'minimal' || ((matchState && matchState.speedMult) || 1) > 1; }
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
function cd1TrapSnap(el){
  if(!el || !vfx7Draws()) return 0;
  vfx7Later(el, r=>{ const x = r.left + r.width/2, y = r.bottom - r.height*.26, sp = vfx7Speed(), z = Math.max(.8, r.width/100).toFixed(2);
    [-1, 1].forEach(u=>{ const T = (dy, rot, dx)=> `translate(${dx || 0}px, ${(dy*z).toFixed(1)}px) rotate(${rot}deg) scale(${z})`;
      fx1206Node('cd1-jaw' + (u < 0 ? ' is-up' : ''), x, y, [{transform:T(u*13, u*24), opacity:0}, {transform:T(u*13, u*24), opacity:1, offset:.05, easing:'cubic-bezier(.7,0,1,.6)'}, {transform:T(0, 0), opacity:1, offset:.14},
        {transform:T(0, 0, -2), opacity:1, offset:.22}, {transform:T(0, 0, 2), opacity:1, offset:.3}, {transform:T(0, 0), opacity:1, offset:.72}, {transform:T(u*-3, 0), opacity:0}], 640/sp, 0, '', 'linear'); });
    fx1206Node('fx1206-ring', x, y, [{transform:'scale(.3)', opacity:0}, {transform:'scale(.3)', opacity:0, offset:.13}, {transform:'scale(.9)', opacity:1, offset:.2}, {transform:'scale(2)', opacity:0}], 640/sp, 0).style.setProperty('--c', '#e8eef5'); });
  return 3;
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
function spendCopies(id, n){
  const take = spendableCopyIdx(id).slice(0, n); if(take.length < n) return false;
  myCardCopies[id] = (myCardCopies[id]||[]).filter((c, i)=> !take.includes(i)); saveCardCopies(); return true;
}
function fuseCandidates(){
  const defs = getCardDefs();
  return Object.keys(myCardCopies).filter(id=> defs[id] && ownedCount(id) > FUSE_COPIES && spendableCount(id) >= FUSE_COPIES   && cardSourceOf(defs[id]).kind !== 'base' && !isFactionPoolDef(defs[id])   && defs[id].cardType !== 'materia' && fuseTargetRarity(defs[id].rarity))
    .sort((a,b)=> ownedCount(b) - ownedCount(a));
}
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
function fightCardDropChance(kind){ const e = fightDropEnergy(kind); if(!e) return 0; return Math.round((DROP_PER_ENERGY_RW3 * e + dropShieldBonus(kind)) * 10000) / 10000; }
function shopRaidTicketInStockDay(day){ return shopRaidTicketDayRoll(day) < RAID_TICKET_SHOP_CHANCE; }
function invVisible(items, seen){
  const out = []; let changed = false;
  items.forEach(it=>{ const st = seen[it.key] || 0;
    if(it.count > 0 && st < 2){ out.push(Object.assign({isNew:true}, it)); seen[it.key] = 2; changed = true; }
    else if(it.count > 0 || st > 0) out.push(Object.assign({isNew:false}, it)); });
  return {list: out, changed};
}
function c18SpMarkName(n){ return TX('ui.c18-sp-mark-name', {name: c18SpCardName(n)}); }
function wildpathTipHTML(n, all){
  const r = wildpathRanks()[n.id] || 0, st = wildpathCanLearn(n), c = wildpathCost(n);
  const need = (n.req||[]).length ? 'Comes after ' + n.req.map(q=> (all.find(x=> x.id === q) || {}).name || q).join(' or ') + '.' : 'A starting mark.';
  const state = st === 'max' ? 'Learned.' : st === 'locked' ? 'Learn the one before first.' : st === 'points' ? `Needs ✦ ${c}; you have ✦ ${wildpathAvailable()}.` : 'Ready to learn.';
  return `<b>${n.icon} ${escapeHtml(n.name)}</b>${n.capstone ? ' <small>capstone</small>' : ''}<span>${escapeHtml(n.desc)}</span><small>✦ ${c} a rank${n.ranks ? ` · ${r}/${n.ranks} learned` : ''}</small><small>${escapeHtml(need)} ${escapeHtml(state)}</small>`;
}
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
function applyCloudShopPacks(r){
  cloudShopPacks = (!r.deleted && r.data && Array.isArray(r.data.packs) && r.data.packs.length) ? r.data.packs : null;
  packIndexReset();
  try{ if(currentTab==='shop') renderShop(); }catch(e){}
}
function saveShopPacksOverride(){ return ensureGroup("admin").then(()=> saveShopPacksOverride.apply(this, arguments)); }
function packQtyOptions(p){
  const reach = playerMapReach(), out = [1];
  for(const [q, map] of PACK_QTY_TIERS){ if(!adminModeEnabled && reach < map) break; if(!adminModeEnabled && !canAffordPacks(p, out[out.length - 1])) break; out.push(q); }
  return out;
}
function nav4PlayGo(sub){ return ()=>{ playSubTab = sub; exitConquestImmersive(); if(currentTab === 'play') renderPlay(); else switchTab('play'); }; }
function fightRailSync(){
  const m = (typeof matchState !== 'undefined') ? matchState : null;
  if(!(m && m.players && document.querySelector('#battlefieldEl') && document.body.classList.contains('bw-in-match') && !m.over && currentTab === 'play')) return;
  handCentre();
  const bf = document.getElementById('battlefieldEl');
  if(bf && !bf._bwRO && window.ResizeObserver){ bf._bwRO = new ResizeObserver(()=>{ try{ fightRailSync(); }catch(e){} }); bf._bwRO.observe(bf); }
  { const mk = ()=>{ const bf2 = document.getElementById('battlefieldEl'); if(!bf2 || innerWidth < 900) return; document.documentElement.style.setProperty('--rail-r', Math.max(10, Math.round(innerWidth - bf2.getBoundingClientRect().right - 82)) + 'px'); }; mk(); requestAnimationFrame(mk); }
}
function nestSpeciesOf(id){ const d = getCardDefs()[id]; return (d && (d.species||[])[0]) || id; }
function startNurture(cardId, slot){ const n = nestState(); const at = nestSlotFor(n, slot); if(!at.ok) return at.why;
  if(!canAffordNurture(cardId)) return 'cost';
  const cost = nurtureCostFor(cardId); Object.keys(cost).forEach(k=> myCurrencies[k] = (myCurrencies[k]||0) - cost[k]); saveCurrencies(); noteNestSpecies(cardId);
  nestPinSlots(n);
  const now = Date.now(); n.eggs.push({id:'nur'+now.toString(36)+Math.floor(Math.random()*1e4), kind:'nurture', cardId, laidAt:now, hatchAt: now + Math.round(NURTURE_HOURS*3600e3*nurseTimeFactor()), placed:true, slot: at.slot}); saveNestState(n); return 'ok'; }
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
function faction2SideIds(side){ const want = side === 'hummingbirds' ? 'tribes' : side === 'generic' ? 'shared' : '', defs = getCardDefs(); return factionPoolCardIds().filter(id=> ((cardSourceOf(defs[id]).side) || '') === want); }
function rarityClass(r){ r = r || 'common'; return (r === 'common' || r === 'uncommon' || r === 'rare') ? r : (r === 'starter' ? 'common' : 'high'); }
function cardRewardTokens(node){ return ((node && node.rewardTokens) || []).filter(t=> REWARD_TOKENS[t] && !REWARD_TOKENS[t].item); }
async function loadGuildBrowseList(){
  if(!sbClient) return;
  try{
    const { data, error } = await sbClient.from('guilds').select('id,name,tag,icon,created_by').order('name', {ascending:true}).limit(50);
    if(error) throw error;
    guildBrowseList = data || []; guildBrowseError = false;
  }catch(e){ guildBrowseList = []; guildBrowseError = true; }
  if(currentTab==='guild' && !myGuild) renderGuild();
}
function res3LevelRewardIcon(k){ if(k === 'leaves') return '🍁';   return k === 'card' ? '🃏' : k === 'faction' ? ((FACTION_PACKS[myFactionPackIdSafe()] || {}).icon || '🦦') : ((getShopPacks().find(p=> p.id === res4LevelPackId(k)) || {}).icon || '📦'); }
function res3SaveLevelTrack(v){ try{ localStorage.setItem(RES3_LEVEL_TRACK_KEY, JSON.stringify(v)); }catch(e){} }
function res4MonthKey(d){ d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
function res4TrailClaimAll(){
  const st = res4TrailState(), out = {}; for(let t = 1; t <= res4TrailTier(st.pts); t++){ if(st.claimed.includes(t)) continue; const c = res4TrailClaim(t) || {}; Object.entries(c).forEach(([k, v])=> out[k] = (out[k] || 0) + v); }
  while(res4TrailClaimChest()){} return out;
}
function renderAchievementsPage(){
  const root = document.getElementById('view-achievements'); if(!root) return;
  root.innerHTML = `${achievementsPanelHTML()}`;
  wireAchievementsPanel();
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
function marketCurrencies(){ return Object.keys(CURRENCY_META).filter(k=> k==='gold' || k==='gems').map(k=> Object.assign({id:k}, CURRENCY_META[k])); }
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
function shadersEnabled(){
  if(!ShaderM || !ShaderM.isSupported()) return false;
  if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if(fxExplicit() && FX_ORDER.indexOf(fxLevelSetting()) < 2) return false;
  let v = null; try{ v = localStorage.getItem(SHADER_KEY); }catch(e){}
  if(v) return v === 'on';
  const lowPower = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.connection && navigator.connection.saveData);
  return !lowPower;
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
function bubbleFollowRead(f){
  let a = f.anchor;
  if(!a.isConnected && f.uid){ const fresh = document.querySelector(`.board-card[data-uid="${f.uid}"]`); if(fresh) a = fresh; }
  if(!a.isConnected && f.lkey){ const fresh = document.querySelector(`#conquestCanvas [data-lkey="${f.lkey}"]`); if(fresh){ a = fresh; a._bubble = f.b; } }
  f.anchor = a; f.r = a.isConnected ? a.getBoundingClientRect() : null;
}
function bubbleFollowStart(){
  if(bubbleFollowOn) return; bubbleFollowOn = true;
  if(hasGsap()) gsap.ticker.add(bubbleFollowTick, false, true); else requestAnimationFrame(bubbleFollowTick);
}
function barkIsVip(c, d){
  d = d || {}; const m = matchState;
  if(c && (c.isLeader || c.gladiatorLeader || (m && m.leaderUid != null && String(c.uid) === String(m.leaderUid)))) return true;
  if(d.boss || d.worldBoss || d.supreme || (d.effects && d.effects.leader)) return true;
  const a = d.archetypes || []; return a.includes('Leader') || a.includes('King');
}
function rankParse(raw){
  let o = null; try{ o = JSON.parse(raw || 'null'); }catch(e){} const isO = x=> !!x && typeof x === 'object' && !Array.isArray(x), out = {last: {}, open: {}, wait: {}, srv: isO(o) && o.srv ? 1 : 0};
  if(!isO(o)) return out;
  RANK_KINDS.forEach(k=>{ const st = o[k];
    if(isO(st) && st.kind === k && /^\d{4}-\d{2}$/.test(st.season || '') && (rankNum(st.pts) != null ? st.pts >= 0 : isO(st.placement) && Array.isArray(st.placement.games) && st.placement.games.length < 5 && st.placement.games.every(isO) && isO(st.placement.prior))) out[k] = st;
    if(isO(o.last) && isO(o.last[k])) out.last[k] = o.last[k]; ['open', 'wait'].forEach(f=>{ if(isO(o[f]) && isO(o[f][k])) out[f][k] = o[f][k]; }); });
  return out;
}
function expChangesIn(){ const t = new Date(), ms = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1) - t; return TX('ui.ex4-changes', {h: Math.floor(ms / 36e5), m: Math.floor(ms % 36e5 / 6e4)}); }