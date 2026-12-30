
function i18nHtmlText(seg){
  try{
    const I = window.BramblewoodI18n; if(!seg || !I || !I.translate || I.current() === 'en' || !/\p{L}{2}/u.test(seg)) return seg;
    const raw = seg.replace(/&(amp|lt|gt|quot|#39|#x27|nbsp);/g, (m, e)=> ({amp:'&', lt:'<', gt:'>', quot:'"', '#39':"'", '#x27':"'", nbsp:'\u00a0'})[e]);
    const t = I.translate(raw);
    return t == null ? seg : t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }catch(e){ return seg; }
}
function bloom2Value(v){ const b = parseBloomCopyText(v) || {}, w = (Array.isArray(b.when) ? b.when : [b.when]).filter(Boolean).map(x=> String(x).toLowerCase().replace(/\s+/g, ''));
  return {when: w, mode: b.mode === 'or' ? 'or' : 'and', lumber: Math.max(0, Math.round(Number(b.lumber) || 0))}; }
function pvpStrangerLevel(ghost, myBR){
  if(!ghost || !ghost.deck) return null; const at1 = deckLevelFrom(ghost.deck, ()=> 1, ghost.leaders || []); if(!(at1 > 0) || !(myBR > 0)) return null;
  return Math.max(1, Math.min(10, Math.round((1 + (myBR / at1 - 1) / 0.31) * 100) / 100)); }
function kinglyOfApp(e){ const g = e && e.kinglyGrant; return g && typeof g === 'object' && Object.keys(g).length ? g : KINGLY_DEFAULT_APP; }
function rarityComposeOf(rank, flag){ const k = typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.rarityCompose ? BramblewoodBudget.rarityCompose(rank, flag) : rank;
  if(!RARITY_DEFS.some(r=> r.key === k)){ const rd = RARITY_DEFS.find(r=> r.key === rank) || RARITY_DEFS[1]; RARITY_DEFS.push({key:k, label:`${RARITY_FLAG_LABEL[flag] || flag}-${rd.label}`, color:rd.color, special:true, as:rd.key, derived:true}); }
  return k; }
function rarityStops(key){ const r = rarityDef(key); return r.gradient || [r.color, r.color]; }
function speciesLine(def){
  const sp = (def && def.species) || []; if(!sp.length) return '';
  const ph = [...new Set(sp.map(speciesPhylum))];
  const aq = TAXO && sp.some(x=> TAXO.ancestors(x).has('aquatic')) ? ' · 🌊 Aquatic' : '';
  const shown = sp.map(x=> TAXO ? TAXO.name(x) : x);
  return `🧬 ${shown.join(' & ')}${ph.length && !(ph.length===1 && ph[0]===sp[0]) ? ' · ' + ph.join(' & ') : ''}${aq}`;
}
function keywordRegistry(){
  if(_kwReg && _kwReg.lang === kwLang()) return _kwReg;
  const list = [];
  STATUS_KEYWORDS.forEach(kw=> list.push({key:'st:' + kw.k, src: kw.re.source.replace(/^\\b\(|\)\\b$/g, ''), c: kw.c, cs: kw.cs, gloss: {name: kw.name, c: kw.c, text: kw.text}}));
  KEYWORD_RESOURCES.forEach(r=> list.push({key:'res:' + r.name, src: r.re, c: r.c, cs: r.cs, el: r.el}));
  Object.keys(SKILL_ELEMENT).forEach(k=>{ const p = (typeof SKILL_DEFS !== 'undefined' ? SKILL_DEFS : []).find(x=> x.key === k); if(!p || !p.label) return;
    [...new Set([p.label, i18nHtmlText(p.label)])].forEach(l=>{ const nb = /[^\x00-\x7f]/.test(l), one = !/\s/.test(l);
      list.push({key:'el:' + k, el: SKILL_ELEMENT[k], cs: true, nb, src: l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s') + (one ? '(?=\\s+(?:\\d|N\\b|—))' : '(?:s)?')}); }); });
  KEYWORD_TERMS.forEach(t=> list.push({key:'term:' + t.name, src: t.re, cs: t.cs, gloss: t.text ? {name: t.name, text: t.text} : null}));
  const taken = new Set(list.map(x=> x.key.split(':')[1].toLowerCase()).concat(STATUS_KEYWORDS.map(k=> k.name.toLowerCase())));
  (typeof SKILL_DEFS !== 'undefined' ? SKILL_DEFS : typeof PASSIVE_DEFS !== 'undefined' ? PASSIVE_DEFS : []).forEach(p=>{ const l = String(p.label || '').trim(); if(p.reserved || l.length < 4 || taken.has(l.toLowerCase()) || (SKILL_ELEMENT[p.key] && /\s/.test(l))) return;     taken.add(l.toLowerCase());
    list.push({key:'skill:' + p.key, src: l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s').replace(/&/g, '(?:&|&amp;)').replace(/'/g, "(?:'|&#39;|&#x27;|’)") + '(?:s)?', cs: true}); });
  list.sort((x, y)=> y.src.length - x.src.length);
  const re = new RegExp(list.map((x, i)=> `(?<k${i}>${x.nb ? x.src : `\\b(?:${x.src})\\b`})`).join('|'), 'gi');
  return (_kwReg = {list, re, lang: kwLang()});
}
function engsk1208CarrionText(v, e){ const a = e && e.carrionDo && typeof e.carrionDo === 'object' && e.carrionDo.do ? e.carrionDo : null;
  return a ? TX('ui.sk-carrion-do', {action: (triggerDetailText(Object.assign({}, a, {on:'onAnyDeath'})) || a.do).replace(/\.$/, '')}) : TX('ui.sk-carrion', {n: numOr(v, 1)}); }
function sknew1LogText(ev, nm){
  if(!ev || ev.type !== 'statusFx') return null;
  if(ev.kind === 'haste') return {cls:'', text:TX('ui.sknew1-log-haste', {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.amount||1})};
  if(ev.kind === 'temper' || ev.kind === 'sharpen') return {cls:'', text:TX('ui.sknew1-log-' + ev.kind, {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.total||ev.amount||1})};
  if(ev.kind === 'endurance') return {cls:'heal', text:TX('ui.sknew1-log-endurance', {name: nm(ev.targetDefId)})};
  if(ev.kind === 'hibernateWake') return {cls:'heal', text:TX('ui.sknew1-log-hib-wake', {name: nm(ev.targetDefId)})};
  return null; }
function eng23SeenWithMet(r){ if(!r || !Array.isArray(r.seenWith) || !r.seenWith.length) return false;
  try{ const defs = getCardDefs0(); for(const id of seenCardIds()){ const e = defs[id] && defs[id].effects; if(e && r.seenWith.some(k=> skillValOn(e[k]))) return true; } }catch(e){} return false; }
function darkMissLine(liveCard){
  const m = typeof matchState !== 'undefined' ? matchState : null; if(!liveCard || !m || m.over || !m.engine || !m.engine.darkMissOf || !m.players) return '';
  const lc = currentCardByUidSafe(liveCard.uid) || liveCard; let pid = null;
  [1, 2].forEach(p=>{ const pl = m.players[p]; if(pl && pl.row && [...pl.row.left, ...pl.row.center, ...pl.row.right].some(c=> c && c.uid === lc.uid)) pid = p; });
  if(pid == null) return '';
  const x = m.engine.darkMissOf(lc, pid, m.players); if(!(x > 0)) return '';
  return x >= 1 ? TX('ui.dark-miss-all') : TX('ui.dark-miss-share', {share: x >= 0.5 ? '1/2' : '1/4'});
}
function cheat2Ls(){ try{ return typeof localStorage !== 'undefined' ? localStorage : null; }catch(e){ return null; } }
function cheat2OnWalletSave(w, text, trusted){
  cheat2SealCheck();
  if(!trusted && !cheat2AdminOn()){
    const jump = cheat2GainIssues(cheat2Mem.last, w, cheat2Mem.granted); if(jump.length) cheat2Flag('currency-jump', {jump});
    const bad = cheat2WalletIssues(w); if(bad.length) cheat2Flag('wallet-impossible', {kinds: bad, w: cheat2WalletOf(w)});
  }
  cheat2Rebase(w);
  if(text != null) cheat2Seal(CHEAT2_SEALED[0], text);
}
function standardDeckOk(){ return deckTotal(loadStandardDeck())===DECK_SIZE; }
function getCardDefs0(){
  if(standardMatchActive) return buildStandardDefs();
  const sig = _cardDefsSignature();
  if(_cardDefsCache && sig === _cardDefsSig) return _cardDefsCache;
  const res = buildCardDefs();
  _cardDefsCache = res; _cardDefsSig = sig;
  if(!_cardDefsTick){ _cardDefsTick = true; let ms = 0; try{ if(matchState && (matchState.resolving || !matchState.over)) ms = 1000; }catch(e){} try{ if(!ms && currentTab === 'codex') ms = 1500; }catch(e){} try{ if(!ms && document.documentElement.classList.contains('po2-open')) ms = 1500; }catch(e){}         setTimeout(_cardDefsExpire, ms); }
  return res;
}
function isCardHiddenForPlayer(d){
  if(d && d.cardType === 'spell' && SPELLS_SHELVED) return true;
  if(!d || d.hidden === false || d.isCastle || d.cardType === 'materia') return false;
  if((myCardCopies && (myCardCopies[d.id]||[]).length)) return false;
  if(myDiscoveredCardIds.has(d.id)) return false;
  if(myUnlockedCardIds && myUnlockedCardIds.has(d.id)) return false;
  return true;
}
function packMapRange(t){ const p = PACK_SCHEDULE.find(x=> x.pack === t); return p ? [p.from, p.to] : [0, -1]; }
function cardFirstMapList(d){ if(!d) return null; const id = d.derivedFrom || d.id; return packIndex().first[id] || null; }
function conquestNodeLabel(mapId, nodeKey){
  const f = findConquestNode(mapId, nodeKey);
  const mi = mapNumberOf(mapId);
  return f ? `${skirmishCode(mapId, nodeKey)} · Map ${mi} · ${f.map.name} — ${f.node.name}` : `${mapId} / ${nodeKey}`;
}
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
function menuMusicVolume(){ return musicLevel(CALM_MUSIC_KEY, 0.6); }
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
function fxLevel(){ return ui27Away() ? 'none' : fxLevelShown(); }
function setCodexStatsChart(v){ codexStatsChart = v; refreshCodexStats(); }
function codexKindRowUpdate(counts, all){
  if(!document.getElementById('cxKindRow')) return;
  document.querySelectorAll('#cxKindRow [data-kn], .bw-sheet [data-kn]').forEach(b=>{ const key = b.dataset.kn, n = key === 'all' ? all : (counts[key] | 0); b.textContent = n;
    const chip = b.closest('.ux-kind'); if(chip){ chip.classList.toggle('is-empty', !n); if(!n) chip.title = TX('ui.ux-kind-empty'); else chip.removeAttribute('title'); } });
  const br = document.querySelector('[data-cxkind="bramble"]'); if(br) br.title = TX('ui.ux-kind-bramble-tip');
}
function wireCodexGrid(groupIds){
  const fresh = sel=> [...document.querySelectorAll('#codexGrid ' + sel)].filter(el=>{ if(el._cxw) return false; el._cxw = 1; return true; });
  fresh('.cx-edit-rewards').forEach(b=> b.addEventListener('click', e=>{ e.stopPropagation(); openNodeRewardsEditor(b.getAttribute('data-map'), b.getAttribute('data-node')); }));
  fresh('[data-cxpage]').forEach(b=> b.addEventListener('click', ()=>{ codexPage = +b.dataset.cxpage; renderCodexGrid(true); const g = document.getElementById('codexToolbar'); if(g) g.scrollIntoView({block:'start', behavior: reducedMotion() ? 'auto' : 'smooth'}); }));
  fresh('[data-getall]').forEach(b=> b.addEventListener('click', ()=>{ const list = groupIds[b.dataset.getall] || []; let n = 0; list.forEach(id=>{ try{ unlockCardForPlayer(id, 'admin'); n++; }catch(e){} }); noteSighted(list); showToast(TX('toast.card-added-to-your-collection', {n, s: n===1?'':'s'}), 'ok'); renderCodexGrid(true); }));
  fresh('.codexShopLink').forEach(shopLink=> shopLink.addEventListener('click', (e)=>{ e.preventDefault(); e.stopPropagation(); switchTab('shop'); }));
}
function albumTurn(dir){
  const S = codexAlbumState; if(!S || !S.gridEl.isConnected) return;
  if(dir === 'first' || dir === 'last'){ albumGo(dir === 'first' ? 0 : S.pages.length - 1); return; }
  dir = +dir; const next = codexPage + dir * S.L.pages; if(next < 0 || next >= S.pages.length) return;
  codexLeafTurn(S.gridEl, dir, ()=>{ codexPage = next; albumDraw(); codexKeepInView(S.gridEl); });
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
function warmCardArt(){
  const defs = getCardDefs(), mine = [], rest = [];
  try{
    Object.keys(defs).forEach(id=>{
      const d = defs[id]; if(!d || !d.art || /^data:/.test(d.art) || warmedArt.has(d.art)) return;
      let held = false; try{ held = ownedCount(id) > 0 || !!(myDeckCounts && myDeckCounts[id]); }catch(e){}
      (held ? mine : rest).push(d.art);
    });
  }catch(e){ return; }
  const idle = (window.requestIdleCallback || (f=> setTimeout(()=> f(null), 60)));
  const run = (urls, low)=>{
    let i = 0;
    const step = deadline=>{
      if(document.hidden){ setTimeout(()=> step(null), 5000); return; }
      if(typeof matchState !== 'undefined' && matchState && !matchState.over){ setTimeout(()=> step(null), 3000); return; }
      if(performance.now() - warmLastInput < 2000){ setTimeout(()=> step(null), 700); return; }
      let n = 0;
      while(i < urls.length && warmInflight < 6 && n < (low ? 3 : 4) && (!deadline || deadline.timeRemaining() > 4)){
        const u = urls[i++]; warmedArt.add(u); n++;
        const img = new Image(); img.decoding = 'async'; if(low) img.fetchPriority = 'low'; img.src = u;
        if(img.decode){ warmInflight++; img.decode().catch(()=>{}).then(()=>{ warmInflight--; }); }
      }
      if(i < urls.length) (warmInflight >= 6 || low ? (f=> setTimeout(()=> idle(f), low ? 160 : 120)) : idle)(step);
    };
    (window.requestIdleCallback || (f=> setTimeout(()=> f(null), 800)))(step);
  };
  run(mine, false);
  if(rest.length) setTimeout(()=>{ if(artWarmAffordsAll()) run(rest, true); }, 8000);
}
function raidGroundOf(m){
  const def = m && (m.raidDef || m.raidBoss) || {}; if(def.ground && MAP_BATTLEFIELD_CLASS[def.ground]) return def.ground;
  const id = String(def.id || '').split(':')[0]; if(RAID_GROUND[id]) return RAID_GROUND[id];
  const t = (id + ' ' + (def.name || '')).toLowerCase();
  return /sea|ocean|drown|orca|kraken|deep|tide|reef|whale/.test(t) ? 'mabyss' : /frost|ice|glaci|snow/.test(t) ? 'm6' : /cave|troll/.test(t) ? 'm4' : /fire|ember|magma|phoenix/.test(t) ? 'm11' : 'mabyss';
}
function nmFitScale(name){ const w = nmWidthEm(name); return w <= NM_ROOM_EM ? 1 : Math.max(NM_MIN_SCALE, Math.round(NM_ROOM_EM / w * 100) / 100); }
function eng28DeathTrig(t){ return !!(t && typeof t.on === 'string' && /^onDeath/.test(t.on)); }
function triggerBadges(d, live){
  const trs = (d && d.effects && Array.isArray(d.effects.triggers)) ? d.effects.triggers : [];
  const m = typeof matchState !== 'undefined' ? matchState : null;
  return trs.map((t, k)=>{
    if(live && m && live.uid != null && triggerSpent(t, live, trs)){
      const key = live.uid + ':' + k; m._spentTrig = m._spentTrig || {};
      const at = m._spentTrig[key] || (m._spentTrig[key] = Date.now()), age = Date.now() - at;
      if(age >= SPENT_TRIG_MS) return '';
      const tip = trigLeadIcon(t) + ' ' + (()=>{ try{ return triggerPreviewText(t); }catch(e){ return ''; } })() + ' (used up)';
      return `<span class="ab-trig is-spent" style="animation-delay:-${age}ms" title="${escapeAttr(tip)}"><i class="ab-bolt">${trigLeadIcon(t)}</i><i class="ab-arrow">→</i>${triggerActionEmoji(t)}</span>`;
    }
    const off = triggerIsOff(t, live, d);
    const tip = trigLeadIcon(t) + ' ' + (()=>{ try{ return triggerPreviewText(t); }catch(e){ return ''; } })() + (off ? ' (off for now: it is Waiting, Stunned, Frozen or Asleep)' : '');
    const clock = t.on === 'perTurn', lead = trigLeadIcon(t);
    return `<span class="ab-trig${off ? ' is-off' : ''}${clock ? ' is-clock' : ''}" data-hook="${escapeAttr(t.on || '')}" title="${escapeAttr(tip)}"><i class="ab-bolt">${lead}</i><i class="ab-arrow">→</i>${triggerActionEmoji(t)}</span>`;
  });
}
function eng28DarkPipOff(bopts){ try{ return !!(bopts && (bopts.live || bopts.hand) && matchState && !matchState.over) && !eng28FightDark(); }catch(e){ return false; } }
function pips4Eng(m, f){ try{ const e = m.engine; return !(e && e.fieldActive) || !!f(e); }catch(err){ return true; } }
function pips3Ghost(bopts){ try{ const lv = bopts && bopts.live; if(!lv || lv.uid == null || reducedMotion()) return false; return !!currentCardByUidSafe(lv.uid); }catch(e){ return false; } }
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
function ui14NoteArrivalSpawns(events){
  const per = {};
  (events || []).forEach(ev=>{
    if(!ev || ev.type !== 'spawn' || ev.cause !== 'triggerSpawn' || ev.nearUid == null) return;
    (ev.uids || []).forEach(u=>{ if(u == null) return; const key = String(u), cur = pendingEntranceOrigins.get(key);
      if(ev.kind === 'brood'){ const k = per[ev.nearUid] = (per[ev.nearUid] == null ? 0 : per[ev.nearUid] + 1); pendingEntranceOrigins.set(key, {kind: 'brood', lazyFrom: ev.nearUid, rotate: 0, n: k}); }
      else if(!cur || (ev.kind === 'bulwark' && cur.kind !== 'rise')) pendingEntranceOrigins.set(key, {kind: ev.kind === 'bulwark' ? 'rise' : 'spawn'  , lazyFrom: ev.nearUid, rotate: Math.random()*16 - 8}); });
  });
}
function ceBindMapChips(box){ if(box && !box._ceBound){ box._ceBound = 1; box.addEventListener('click', e=>{ const b = e.target.closest('[data-ui52-map]'); if(b) pk1OpenMapCards(b.dataset.ui52Map); }); } }
function ux8TriggerLevels(){ return ensureGroup("admin").then(()=> ux8TriggerLevels.apply(this, arguments)); }
function activePlayerId(m){ return (m && (m.mode==='pc' || m.mode==='liveRanked')) ? (m.active||1) : 1; }
function cloudPendingNow(){ if(cloudAuthBusy > 0 && Date.now() - cloudAuthBusyAt > 30000) cloudAuthBusy = 0; return cloudAuthBusy > 0 || !!cloudIdentityJob; }
function ui12WhenCloudSettles(fn){ if(!ui12CloudLoading()){ fn(); return; } const t0 = Date.now(); const iv = setInterval(()=>{ if(!ui12CloudLoading() || Date.now() - t0 > 30000){ clearInterval(iv); try{ fn(); }catch(e){ console.error(e); } } }, 150); }
function setCloudPill(ok, label){ refreshAccountUI(); }
function showNameLenMsg(input, msgEl, onSubmit){
  if(!input || !msgEl) return;
  const v = String(input.value || '').trim(), ok = nameLongEnough(v);
  if(ok || (!onSubmit && msgEl.hidden)){ msgEl.hidden = true; input.removeAttribute('aria-invalid'); input.classList.remove('name-too-short'); return; }
  msgEl.textContent = v ? `Names need at least ${NAME_MIN_LEN} characters (${Array.from(v).length} so far).` : `Pick a name of at least ${NAME_MIN_LEN} characters.`;
  msgEl.hidden = false; input.setAttribute('aria-invalid', 'true'); input.classList.add('name-too-short');
  if(onSubmit && !(input._bwShookAt && Date.now() - input._bwShookAt < 200)){ input._bwShookAt = Date.now(); input.classList.remove('name-shake'); void input.offsetWidth; input.classList.add('name-shake'); try{ SoundKit.deny && SoundKit.deny(); }catch(e){} }
}
async function initCloudSync(){
  let oauthReturning = false, oauthError = null;
  try{
    const both = (location.hash||'').replace(/^#/,'&') + '&' + (location.search||'').replace(/^\?/,'');
    oauthReturning = /(^|&)(access_token|code)=/.test(both);
    const m = both.match(/(?:^|&)error_description=([^&]*)/) || both.match(/(?:^|&)error=([^&]*)/);
    if(m) oauthError = decodeURIComponent(m[1].replace(/\+/g,' '));
  }catch(e){}
  try{
    if(typeof supabase === 'undefined' || !supabase.createClient){ setCloudPill(false, 'cloud SDK failed to load'); return; }
    sbClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {global: {fetch: (...a)=> ui17CountingFetch(...a)}});
    const overridesLoaded = loadCloudCardOverrides();
    let initSettled = false;
    sbClient.auth.onAuthStateChange((event, session)=>{
      if(!initSettled) return;
      if(event==='SIGNED_IN' && session && session.user && !session.user.is_anonymous && session.user.id!==cloudUserId){
        applySessionIdentity(session.user).then(()=>{ cloudReady = true; setCloudPill(true, 'Cloud sync active'); refreshAuthGateUI(); refreshCloudCardAdmin(); socialInit(); fix3AfterSignIn(); });
      } else if(event==='SIGNED_OUT'){
        resetCloudIdentity(); refreshAuthGateUI();
      }
    });
    const { data: sessionData } = await sbClient.auth.getSession();
    let session = sessionData && sessionData.session;
    if(!session){
      const skipAnon = cloudAnonRefusedRecently();
      const { data, error } = skipAnon ? {data: null, error: {message: 'anonymous sign-in refused recently'}} : await sbClient.auth.signInAnonymously();
      if(!skipAnon && error && (error.status === 422 || error.code === 'anonymous_provider_disabled')){ try{ localStorage.setItem(CLOUD_ANON_REFUSED_KEY, String(Date.now())); }catch(e){} }
      if(error || !data || !data.user){
        cloudAnonUnavailable = true;
        cloudReady = true;
        setCloudPill(true, 'Playing as guest — progress saved on this device');
      } else {
        await applySessionIdentity(data.user);
        cloudReady = true;
      }
    } else {
      await applySessionIdentity(session.user);
      cloudReady = true;
    }
    initSettled = true;
    await overridesLoaded;
    refreshCloudCardAdmin();
    socialInit();
    setCloudPill(true, isSignedIn() ? 'Cloud sync active' : 'Playing as guest — sign in to sync');
    refreshAuthGateUI();
  } catch(e){
    setCloudPill(false, 'cloud sync unavailable');
  } finally {
    if(oauthReturning || oauthError){
      try{ history.replaceState(null, '', location.pathname); }catch(e){}
      if(isSignedIn()){ showToast(TX('toast.signed-in-as-your-progress-now', {v1: cloudUserLabel || cloudUserEmail || 'your Google account'}), 'ok'); fix3AfterSignIn(); }
      else showToast(TX('toast.google-sign-in-didn-t-complete', {v1: oauthError ? ': '+oauthError : ''}), 'error');
    }
    ui12CloudInitDone = true;
    if(ui12OauthReturning) cloudAuthBusyAdd(-1); else cloudPendingChanged();
    if(ui12OauthReturning && isSignedIn()) try{ ui12EnterAfterSignIn(); }catch(e){}
  }
}
function fix3AuthSpot(){ const from = (typeof currentTab !== 'undefined' && currentTab !== 'profile') ? currentTab : (fix3AuthReturn && fix3AuthReturn.tab) || null;
  return from ? {tab: from, sub: typeof playSubTab !== 'undefined' ? playSubTab : null, map: typeof conquestSelectedMap !== 'undefined' ? conquestSelectedMap : null} : null; }
function closeAuthGateModal(){
  const overlay = document.getElementById('authGateOverlay');
  if(!overlay) return;
  overlay.hidden = true;
  overlay.innerHTML = '';
  authGatePendingAction = null;
}
function refreshAuthGateUI(){
  refreshAccountUI();
  if(currentTab==='profile') renderProfile();
  if(currentTab==='shop') renderShop();
  if(currentTab==='play' && playSubTab==='raid' && !matchState && document.getElementById('playSubBody')) renderRaidSubTab(document.getElementById('playSubBody'));
}
function saveCurrencies(skipCloudPush){ let t = null; try{ const s = JSON.stringify(myCurrencies); localStorage.setItem('bramblewood_arena_currencies', s); t = s; }catch(e){}
  try{ if(typeof cheat2OnWalletSave === 'function') cheat2OnWalletSave(myCurrencies, t, !!skipCloudPush); }catch(e){}
  if(!skipCloudPush) cloudPushCurrencies(); }
function blossomsOpen(){ try{ return res3ForgeTabOpen('castles'); }catch(e){ return true; } }
function energyClears(){ try{ return (loadConquestProgress().completed||[]).filter(id=> !/:tutorial2?$/.test(id)).length; }catch(e){ return 0; } }
function storeRaidTicketBox(b){
  const changed = b.n !== myCurrencies.raidPoints || (b.n < RAID_POINTS_MAX && new Date(b.at).toISOString() !== myCurrencies.raidPointsUpdatedAt);
  myCurrencies.raidPoints = b.n; myCurrencies.raidPointsUpdatedAt = new Date(b.at).toISOString();
  try{ localStorage.setItem(RAID_TICKET_CYCLE_KEY, String(b.cycle)); }catch(e){}
  if(changed) saveCurrencies();
}
function spendRaidPoint(cost){
  const RM = raidTicketModel(); settleRaidPoints();
  if(!RM){ if(myCurrencies.raidPoints < cost) return false; myCurrencies.raidPoints -= cost; saveCurrencies(); return true; }
  const s = RM.spendTickets(raidTicketBox(), cost, Date.now(), {cap: RAID_POINTS_MAX, regenMs: RAID_POINTS_REGEN_MS});
  if(!s) return false;
  storeRaidTicketBox(s);
  return true;
}
function statsBeyondLevel(d, L){
  const cap = cardMaxLevel(d) === 10 ? 11 : cardMaxLevel(d); L = L|0;
  if(L <= cap) return statsAtLevel(d, L);
  let from = cap, st = statsAtLevel(d, cap);
  for(let l = L; l > cap; l--){ const ov = d.levelStats && (d.levelStats[l] || d.levelStats[String(l)]); if(ov){ from = l; st = {attack: ov.attack != null ? ov.attack : st.attack, health: ov.health != null ? ov.health : st.health}; break; } }
  st = Object.assign({}, st);
  for(let l = from + 1; l <= L; l++){ const atk = st.attack != null && (st.health == null || hashStr(`${d.id}:lv${l}`) % 2 === 0); if(atk) st.attack += 1; else if(st.health != null) st.health += 1; }
  return st;
}
function saveCardPrestige(){ try{ localStorage.setItem('bramblewood_arena_prestige', JSON.stringify(myCardPrestige)); }catch(e){} }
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
function ensureCopyModel(){
  if(copyModelReady) return true;
  let v = 0; try{ v = +localStorage.getItem(COPY_MODEL_KEY) || 0; }catch(e){}
  if(v >= COPY_MODEL_VERSION){ copyModelReady = true; copyModelSyncAll(); return true; }
  const credit = myForgeCredit, decks = [].concat(myDecks || [], [{counts: myDeckCounts}]);
  const need = {}; decks.forEach(d=> Object.entries((d && d.counts) || {}).forEach(([id, n])=>{ need[id] = Math.max(need[id] || 0, n | 0); }));
  let note = 0;
  const ids = new Set(Object.keys(myCardCopies || {}).concat(Object.keys(need).filter(id=> isBaseSourceCard(id) && ((myCardCopies[id] || []).length || getCardLevel(id) > copyBaseLevelOf(id)))));
  ids.forEach(id=>{
    if(id === HERO_ID) return;
    const a = myCardCopies[id] = (myCardCopies[id] || []).map(c=> (c && typeof c === 'object') ? c : {foil:false});
    const b = copyBaseLevelOf(id);
    if(isBaseSourceCard(id)) while(a.length < (need[id] || 0)) a.push({foil:false, m:1});
    if(!a.length) return;
    let dust = 0, gold = 0; a.forEach(c=>{ const cr = copyCreditOf(c); dust += cr.dust; gold += cr.gold; delete c.cr; });
    if(dust || gold){ const o = credit[id] || {}; credit[id] = {dust: (o.dust | 0) + dust, gold: (o.gold | 0) + gold}; }
    if(v === 1){ a.forEach(c=>{ if(!c.uid) c.uid = newCopyUid(); if(!Number.isFinite(c.level)) c.level = b; }); return; }
    let L = getCardLevel(id);
    if(v === 2){ const lv = a.filter(c=> Number.isFinite(c.level)).map(c=> copyLevel(id, c)); if(lv.length) L = Math.max(Math.max(...lv), Number(myCardLevels[id]) || 0); }
    L = Math.max(0, Math.min(LIMIT_BREAK_LEVEL, L));
    a.forEach(c=>{ if(!c.uid) c.uid = newCopyUid(); c.level = L; delete c.free; if(L < b) c.hatch = 1; else if(L > 0) delete c.hatch; });
    const best = a[bestCopyIdx(id)]; a.forEach(c=>{ if(c !== best && c.level > b) c.free = c.level; });
    if(a.length > 1 && L > b) note++;
    if(L > 0 && (myCardLevels[id] | 0) < L) myCardLevels[id] = L;
  });
  copyModelReady = true;
  copyModelSyncAll(); saveCardCopies(); try{ saveForgeCredit(); }catch(e){} try{ saveCardLevels(true); }catch(e){}
  try{ localStorage.setItem(COPY_MODEL_KEY, String(COPY_MODEL_VERSION)); }catch(e){}
  if(note){ try{ if(!localStorage.getItem(COPY_MODEL_NOTE_KEY)){ localStorage.setItem(COPY_MODEL_NOTE_KEY, '1'); setTimeout(()=>{ try{ showToast(TX('toast.rw3-copy-levels'), 'ok'); }catch(e){} }, 5000); } }catch(e){} }
  return true;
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
  try{ invalidateCardDefs(); }catch(e){}
  return out;
}
function testRulesPanelHTML(){ return ensureGroup("admin").then(()=> testRulesPanelHTML.apply(this, arguments)); }
function isBaseLevelCapped(d){ if(!d || d.hero || d.token) return false; const r = d.rarity || ''; return r === 'starter' || !!d.basic || !!d.tutorial || cardSourceOf(d).kind === 'base'; }
function spareCopyIndex(id, uid){ if(!copyModelOn()) return -1; copyModelSync(id); const s = copySpareIdx(id, uid ? copyIndexByUid(id, uid) : -1); return s.length ? s[0] : -1; }
function refreshDeckHeroBanner(){
  const el = document.getElementById('deckHeroBanner');
  if(!el) return;
  el.outerHTML = deckHeroBannerHTML();
  wireDeckTop();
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
function loadMyDecks(){
  try{
    const raw = localStorage.getItem('bramblewood_arena_decks');
    if(raw){
      const parsed = JSON.parse(raw);
      if(Array.isArray(parsed) && parsed.length) return parsed;
    }
  }catch(e){}
  return null;
}
function loadActiveDeckId(){ try{ return localStorage.getItem('bramblewood_arena_active_deck') || null; }catch(e){ return null; } }
function deckAttachDeviceLeaderOnce(){
  let done = false; try{ done = localStorage.getItem(DECK_LEADER_ATTACH_KEY) === '1'; }catch(e){}
  if(done) return false;
  const d = getActiveDeck(); let changed = false;
  if(d){
    if(myLeaderId && (d.leaderId || null) !== myLeaderId){ d.leaderId = myLeaderId; changed = true; }
    if(myCharacterId && (d.characterId || null) !== myCharacterId){ d.characterId = myCharacterId; changed = true; }
  }
  try{ localStorage.setItem(DECK_LEADER_ATTACH_KEY, '1'); }catch(e){}
  if(changed){ try{ saveMyDecks(); }catch(e){} }
  return changed;
}
function neEmptySlotsHTML(){
  const free = adminModeEnabled ? 1 : Math.max(0, deckSlotsOwned() - myDecks.length); if(!free) return '';
  return Array.from({length: free}, (_, i)=> `<button type="button" class="dmp-btn ne-slot ${neSlotJustOpened && i === free - 1 ? 'is-new' : ''}" data-ne-slot="1" aria-label="${escapeAttr(TX('ui.ne-slot-empty'))}"><span class="ne-slot-case" aria-hidden="true"><i class="ne-slot-stitch"></i><span class="ne-slot-clasp"></span></span><span class="ne-slot-txt"><b>${escapeHtml(TX('ui.ne-slot-empty'))}</b><small>${escapeHtml(TX('ui.ne-slot-tap'))}</small></span></button>`).join('');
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
function socketRankOf(d){ const r = (d && d.rarity) || 'common'; let rank = r; try{ rank = rarityPartsOf(r).rank || r; }catch(e){} return rank; }
function liveRefuse(cfg, errs){
  console.warn('[RANKDECK1] live match ' + cfg.matchId + ' refused, the opponent deck is not legal: ' + errs.join('; '));
  standardMatchActive = false; _stdDefsCache = null;
  const requeue = !cfg.friendly && Date.now() - (liveRefuse.requeuedAt || 0) > 120000; if(requeue) liveRefuse.requeuedAt = Date.now();
  if(sbClient){ sbClient.rpc('abandon_live_match', {p_match_id: cfg.matchId}).then(r=>{ if(requeue && r && !r.error) findLiveRankedMatch(); }, ()=>{});
    const ch = sbClient.channel('live-match-'+cfg.matchId, {config:{broadcast:{self:false}}}), bye = ()=>{ try{ ch.send({type:'broadcast', event:'abandon', payload:{}}); }catch(e){} };
    ch.on('broadcast', {event:'look'}, bye);
    ch.subscribe(st=>{ if(st === 'SUBSCRIBED') bye(); }); setTimeout(()=>{ try{ sbClient.removeChannel(ch); }catch(e){} }, 60000); }
  showToast(TX('toast.rankdeck1-refused'), 'error'); renderArenaSubTabIfOpen();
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
function liveTableMissing(error){ return !!error && (/does not exist|schema cache|relation/i.test(error.message||'') || error.code==='42P01' || error.code==='PGRST205'); }
function progressPullDecision(o){
  if(!o.hasRow) return 'push';
  if(o.shrinkOk) return 'push';
  if(o.cloudScore > o.localScore) return 'pull';
  if(o.localScore > o.cloudScore) return 'push';
  return o.cloudAt > o.localAt ? 'pull' : 'push';
}
async function livePullProgress(){
  if(!sbClient || !cloudUserId) return false;
  if(LiveData.available===false) return true;
  const uid = cloudUserId;
  try{
    const mark = typeof sf1ProgressMarkOf === 'function' && !progressShrinkOk() ? sf1ProgressMarkOf(uid) : null;
    if(mark && progressScore(progressSnapshot()) >= mark.score){
      const { data: head, error: herr } = await sbClient.from('player_progress').select('updated_at').eq('profile_id', uid).maybeSingle();
      if(herr){ if(liveTableMissing(herr)){ LiveData.available = false; return true; } return false; }
      if(uid !== cloudUserId) return false;
      if(head && Date.parse(head.updated_at) === Date.parse(mark.at)){
        LiveData.available = true; LiveData.cloudProgress = {uid, score: mark.score};
        const h = snapshotHash(progressSnapshot());
        if(mark.h && h === mark.h) LiveData.progressPushedHash = h;
        else if(cloudSyncSettled()) livePushProgress(true); else LiveData.progressPushPending = true;
        return true;
      }
      sf1ProgressMark(null);
    }
    const { data, error } = await sbClient.from('player_progress').select('data, updated_at').eq('profile_id', uid).maybeSingle();
    if(error){ if(liveTableMissing(error)){ LiveData.available = false; return true; } return false; }
    if(uid !== cloudUserId) return false;
    LiveData.available = true;
    const localAt = Number(localStorage.getItem(PROGRESS_LOCAL_AT_KEY)||0);
    const hasRow = !!(data && data.data), cloudScore = hasRow ? progressScore(data.data) : 0, localScore = progressScore(progressSnapshot());
    LiveData.cloudProgress = {uid, score: cloudScore};
    const decision = progressPullDecision({hasRow, cloudAt: hasRow ? Date.parse(data.updated_at) || 0 : 0, localAt, cloudScore, localScore, shrinkOk: progressShrinkOk()});
    if(decision === 'pull'){
      Object.entries(data.data).forEach(([k,v])=>{ if(!PROGRESS_KEYS.includes(k) || typeof v!=='string') return; try{
        v = migrateStoredNodeValue(k, v);
        const merge = PROGRESS_MERGE_KEYS[k]; localStorage.setItem(k, merge ? merge(localStorage.getItem(k), v) : v); expeditionSaveChanged(k); }catch(e){} });
      try{ myDiscoveredCardIds = new Set(JSON.parse(localStorage.getItem(DISCOVERED_KEY)||'[]')); }catch(e){}
      mySeenCardIds = null;
      try{ reloadCardSockets(); myMateria = JSON.parse(localStorage.getItem('bramblewood_materia_v1')||'null'); invalidateCardDefs(); }catch(e){}
      try{ codexReloadSticky(); }catch(e){}
      try{ cos2Boot(); }catch(e){}
      LiveData.progressPushedHash = progressUnionCloud(data.data) ? null : snapshotHash(progressSnapshot());
      if(typeof sf1ProgressMark === 'function'){ sf1ProgressMark(uid, data.updated_at, cloudScore, LiveData.progressPushedHash || ''); LiveData.progressCloudBlob = {uid, at: data.updated_at, data: data.data}; }
      try{ localStorage.setItem(PROGRESS_LOCAL_AT_KEY, String(Date.parse(data.updated_at))); }catch(e){}
      if(typeof performance !== 'undefined' && performance.now() < 30000) mapResumeTried = false;
      try{ netRedraw(); }catch(e){}
    } else if(cloudSyncSettled()) livePushProgress(true);
    else LiveData.progressPushPending = true;
    return true;
  }catch(e){ return false; }
} function stackLater(){ if(stackQueued) return; stackQueued = setTimeout(()=>{ stackQueued = 0; stackSync(); }, 60); }
function storyWindowUp(){ try{ return [...document.querySelectorAll('.map-veil, .fxg-title-stage, .winloss-overlay, #deckSwapOverlay, .modal-overlay, .ds2-overlay, #packOpenOverlay, .rr-stage, [role="dialog"]:not(.sty-stage)')].some(e=> !e.hidden && !e.closest('[hidden]') && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'); }catch(e){ return false; } }
function mapSpotsHTML(map, positions, progress){
  const links = [];
  if(map.id==='m1' && !loadTutorial2Done() && !adminModeEnabled) return '';
  const mapOpen = isMapUnlocked(map, progress);
  const fanN = {}, fanned = (sp, idx, base, def)=>{ if(sp.pos) return def; const k = (fanN[idx] = (fanN[idx] || 0) + 1) - 1; if(!k) return def;
    const dir = base.x > 50 ? -1 : 1; return {x: Math.max(4, Math.min(96, def.x + dir*11*k)), y: def.y}; };
  const unknown = mapOpen ? FEATURE_SPOTS.filter(sp=> sp.map===map.id && !pl2SpotHidden(sp) && !ui6SpotOffMap(sp) && !spotAvailable(sp, progress)).map(sp=>{
    const after = spotAfter(sp), idx = after ? map.nodes.findIndex(n=> n.key===after) : map.nodes.findIndex(n=> n.kind!=='tutorial');
    const base = positions[Math.max(0, idx)] || {x:50, y:50};
    const def = fanned(sp, idx + ':' + !!after, base, sp.pos || {x: Math.max(4, Math.min(96, base.x + (after ? 5 : -6))), y: Math.max(8, Math.min(92, base.y + (after ? -27 : 14)))});
    const {x, y} = decorPos(map.id, '~spot:'+sp.key, def);
    const tip = decorEditing() ? sp.name + decorGateNote(map, '~spot:'+sp.key, sp.after) : '?';
    return `<button type="button" class="map-spot is-unknown" data-lkey="~spot:${sp.key}" style="left:${x}%; top:${y}%;" title="${escapeAttr(tip)}" aria-label="Something not found yet" aria-disabled="true"><span class="map-spot-ico" aria-hidden="true">?</span></button>`;
  }).join('') : '';
  const html = unknown + FEATURE_SPOTS.filter(sp=> sp.map===map.id && !pl2SpotHidden(sp) && !ui6SpotOffMap(sp) && spotAvailable(sp, progress) && !(sp.vanish && featureUnlocked(sp.key))).map(sp=>{
    const spAfter = spotAfter(sp);
    const idx = spAfter ? map.nodes.findIndex(n=> n.key===spAfter) : map.nodes.findIndex(n=> n.kind!=='tutorial');
    const base = positions[Math.max(0, idx)] || {x:50, y:50};
    const def = fanned(sp, idx + ':' + !!spAfter, base, sp.pos || {x: Math.max(4, Math.min(96, base.x + (spAfter ? 5 : -6))), y: Math.max(8, Math.min(92, base.y + (spAfter ? -27 : 14)))});
    const {x, y} = decorPos(map.id, '~spot:'+sp.key, def);
    if(spAfter) links.push(`<line data-a="${escapeAttr(spAfter)}" data-b="~spot:${sp.key}" x1="${base.x}" y1="${base.y}" x2="${x}" y2="${y}"/>`);
    const open = featureUnlocked(sp.key), waits = !!(sp.needs && !featureUnlocked(sp.needs));
    const spr = areaSpriteOf(sp.key);
    return `<button type="button" class="map-spot ${waits ? 'is-waiting' : open?'is-open':'is-new'}${spr ? ' has-area-sprite' : ''}${sp.mapHidden ? ' ui6-map-hidden'   : ''}" ${waits ? `data-needs="${escapeAttr(sp.needs)}" aria-disabled="true" ` : ''}data-spot="${sp.key}" data-lkey="~spot:${sp.key}" style="left:${x}%; top:${y}%; --shk:-${((sp.key||"").length*0.7)%5}s;" title="${escapeAttr(sp.name + (waits ? ' — ' + TX('ui.map-locked-for-now') : open ? '' : ' — something new!'))}" aria-label="${escapeAttr(sp.name)}">
      <span class="map-spot-ico">${wayArtUrl(sp.key) ? waySpriteHTML(sp.key, sp.icon) : areaSpriteHTML(spr, sp.icon)}</span>${waits ? '<span class="map-spot-lock" aria-hidden="true">🔒</span>' : open ? '' : '<span class="map-spot-new">!</span>'}<span class="map-spot-name">${escapeHtml(sp.name)}</span></button>`;
  }).join('');
  return (links.length ? `<svg class="map-spot-links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${links.join('')}</svg>` : '') + html;
}
function fmtCountdown(ms){ const m = Math.max(0, Math.round(ms/60000)), h = Math.floor(m/60); return h ? `${h}h ${m%60}m` : `${m}m`; }
function earlyBrambleHp(own, enemyTotal){ return Math.max(Number(own) || 0, (Number(enemyTotal) || 0) + EARLY_BRAMBLE_LEAD); }
function roadCurveSeries(mapNo){ const n = Number(mapNo) || 0; return ROAD_CURVE_SERIES.find(s=> n >= s.from && n <= s.to) || null; }
function fkIcon(id){ return (FIELD_KIND_LOOK[id] || ['🌿'])[0]; }
function fieldRowGateTip(row){ try{ return row && fieldRowGated(row.key) ? revealGateTip(FIELD2[row.key].revealAfter) : ''; }catch(e){ return ''; } }
function fieldRowsListHTML(rows){
  return rows.map(row=>{ const st = fieldRowState(row.key);
    if(fieldRowHidden(row.key)) return `<li class="fcr is-unknown" aria-label="${escapeAttr(row.name + ': not seen yet')}"${row.tip ? ` title="${escapeAttr(row.tip)}"` : ''}><span class="fcr-h">${row.icon} ${escapeHtml(row.name)}</span><span class="fcr-q" title="${escapeAttr(fieldRowQTip(row))}">?</span></li>`;
    return `<li class="fcr ${st==='new' ? 'is-new' : ''}"${row.tip ? ` title="${escapeAttr(row.tip)}"` : ''}><span class="fcr-h">${row.icon} ${escapeHtml(row.name)}${st==='new' ? ' <b class="fcr-new">New!</b>' : ''}</span><span class="fcr-t">${keywordizeHTML(escapeHtml(row.text))}</span></li>`; }).join('');
}
function simulateSkirmishVsMyDeck(){ return ensureGroup("admin").then(()=> simulateSkirmishVsMyDeck.apply(this, arguments)); }
function referencePlayerLevel(mapNo){
  const n = Math.max(0, Math.floor(Number(mapNo) || 0)), C = ROAD_LEVEL_CURVE;
  if(n < C.playerForgeMap) return 0;
  let L = C.playerForgeLevel + Math.max(0, n - C.playerRiseFrom) * C.playerRisePerMap;
  for(let i = 0; i < 12 && L > 1; i++){ const mx = levelMix(L); if(levelGateMap(mx.hi) <= n) break; L = mx.frac ? mx.lo : mx.lo - 1; }
  return Math.min(10, Math.round(L * 100) / 100);
}
function dealPlayerLeader(pl, leaderId, defs){
  if(!pl || !leaderId || (defs && !defs[leaderId])) return false;
  pl.reserveLeaders = [leaderId]; pl.leaderPlan = true; return true;
}
function artSig(a){ a = String(a || ''); let h = 5381; for(let i = 0; i < a.length; i++) h = ((h * 33) ^ a.charCodeAt(i)) >>> 0; return a.length + ':' + h.toString(36); }
function artReviewOf(d){ const r = d && d.artReview; return r && r.status === 'rejected' && (!r.art || r.art === artSig(d.art)) ? r : null; }
function edOpenCardEditor(){ return ensureGroup("admin").then(()=> edOpenCardEditor.apply(this, arguments)); }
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
function openDeckBuilderPopup(){ return ensureGroup("admin").then(()=> openDeckBuilderPopup.apply(this, arguments)); }
function mapPoolSections(top){
  const ent = mpEntry(top), out = [{key: 'cards', ids: ent.cards, label: TX('ui.mp-t-map')}];
  mpSubsOf(top).forEach(sm=>{ const nm = (sm.icon ? sm.icon + ' ' : '') + sm.name, ex = Object.keys(MP_EXTRA_LISTS).filter(k=> MP_EXTRA_LISTS[k].map === sm.id);
    ex.forEach(k=> out.push({key: 'sub:' + k, sub: k, ids: ent.submaps[k] || [], label: TX('ui.mp-t-submap', {name: nm + ' ' + MP_EXTRA_LISTS[k].label})}));
    out.push({key: 'sub:' + sm.id, sub: sm.id, ids: ent.submaps[sm.id] || [], label: TX('ui.mp-t-submap', {name: nm + (ex.length ? ' ' + MP_EXTRA_LISTS[ex[0]].rest : '')})}); });
  out.push({key: 'special', ids: ent.special, label: TX('ui.mp-t-special')});
  return out;
}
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
function swapDailyNotice(id){
  const q = loadQuestState(); if(q.swapUsed) return false;
  const i = q.dailyList.findIndex(x=> x.id === id); if(i < 0) return false;
  const old = q.dailyList[i]; if(q.claimedDaily.includes(id) || dailyNoticeProgress(q, old) >= old.goal) return false;
  const nq = rollDailyQuest(q.day, old.slot, (old.roll||0) + 1); nq.base = q.daily[nq.counter]||0;
  q.dailyList[i] = nq; q.swapUsed = true; saveQuestState(q); return true;
}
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
function towerTargetBR(f){ return TOWER_BR_START + TOWER_BR_STEP * (f - 1); }
function secretDesignedLinks(mapId, key){
  const s = secretEntryOf(mapId, key); if(!s) return [];
  if(s.type === 'jumper') return [s.e.after];
  return (Array.isArray(s.e.requires) ? s.e.requires : (s.e.near ? [s.e.near] : [])).slice();
}
function jumperState(){ try{ const s = JSON.parse(localStorage.getItem(JUMPER_KEY) || '{}') || {}; s.arrived = s.arrived || {}; return s; }catch(e){ return {arrived:{}}; } }
function lossRankFor(m){
  const d = lossCastleDamage(m).total;
  if(d <= 1) return 'FFF';
  if(d <= 2) return 'FF';
  return 'F';
}
function rankAtLeast(have, need){
  if(!need) return true;
  if(!have) return false;
  return RANK_ORDER.indexOf(have) >= RANK_ORDER.indexOf(need);
}
function mapDecorHTML(mapId){
  const items = MAP_DECOR[mapId];
  if(!items || !items.length) return '';
  return items.map(d=>{
    const style = `left:${d.x}%; top:${d.y}%;`;
    if(d.type==='pond'){
      return `<div class="map-decor map-decor-pond" style="${style} width:${d.w}%; height:${d.h}%;"></div>`;
    }
    return `<span class="map-decor map-decor-emoji" style="${style} font-size:${d.size||14}px; ${d.rot?`transform:translate(-50%,-50%) rotate(${d.rot}deg);`:''}">${d.emoji}</span>`;
  }).join('');
}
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
function mapGateWire(map, body, progress){
  const el = document.getElementById('mapGate'); if(!el) return; const id = el.dataset.gate;
  el.addEventListener('click', ()=>{
    if(el.classList.contains('is-shut')){ denyShake(el); showToast(el.title, 'warn'); return; }
    if(document.querySelector('.rw-pack-fly')) return;
    document.querySelectorAll('.fxe-banner, .res3-rank-fly').forEach(e=> e.remove());
    storyClearDock();
    setDialogueFlag('gate:' + id, true); let seen = []; try{ seen = JSON.parse(localStorage.getItem('bramblewood_maps_opened') || '[]'); }catch(e){}
    if(seen.includes(id)){ conquestPanTo(id, body, progress); return; }
    mapTravel = {from: map.id, to: id}; conquestSelectedMap = id; conquestSelectedNodeKey = null; renderConquestSubTab(body); });
}
function mapStageClass(id){ const art = MAP_ART_ALIAS[id]; return `conquest-layout map-theme-${id}${art ? ' map-theme-' + art : ''}${MAP_ART_IDS.has(art || id) ? ' has-map-art' : ''}`; }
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
function skirmEnemyRank(list, id){
  const sorted = (list || []).map((d, i)=> ({id: d.id, s: d.source && d.source.score != null ? +d.source.score : null, i}))
    .sort((a, b)=> (a.s == null || b.s == null) ? a.i - b.i : (b.s - a.s) || (a.i - b.i));
  const k = sorted.findIndex(x=> x.id === id); return k < 0 ? null : k + 1;
}
function proFightsAdminHTML(){ return ensureGroup("admin").then(()=> proFightsAdminHTML.apply(this, arguments)); }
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
function dungeonBestFloor(mapId){ const s = loadDungeonTickets(), map = CONQUEST_MAPS.find(m=> m.id === mapId);
  return Math.max((s.best && s.best[mapId]) | 0, map ? dungeonFloorProgress(map).done : 0); }
function pl2CoopPaneOn(){ try{ return pl2ArenaPane === 'coop' && gdPlayerOpen(); }catch(e){ return false; } }
function gdPlayerOpen(id){ try{ if(!CoopM) return false; if(!id) return gdOpenTypes().length > 0; const d = CoopM.DUNGEONS[id]; if(!d) return false;
  if(dungeonsAdminView()) return true; if(d.preview || !tutorialFullyDone()) return false; return mapsPassed() >= (id === 'hollow' ? GD_OPEN_AFTER_MAP : d.mapNumber == null ? Infinity : d.mapNumber); }catch(e){ return false; } }
function gdLocalFree(key){ try{ const o = gdLocalCodes(); delete o[key]; localStorage.setItem(GD_LOCAL_CODES_KEY, JSON.stringify(o)); }catch(e){} }
function gdPrivateClose(){ document.querySelectorAll('.gd-priv').forEach(x=> x.remove()); }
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
function freeRetryNote(m){ const c = m.conquestNode, id = conquestNodeId(c.mapId, c.nodeId), n = mainConquestMaps().findIndex(x=> x.id === c.mapId), was = freeRetryLost(); if((n === 0 || n === 1) && !was.includes(id)) try{ localStorage.setItem(FREE_RETRY_KEY, JSON.stringify(was.concat(id))); }catch(e){} }
function freeRetry(mapOrId, node){ const id = conquestNodeId(mapOrId && mapOrId.id || mapOrId, node.key); return freeRetryLost().includes(id) && mapsPassed() < 1 && !loadConquestProgress().completed.includes(id); }
function cqMapPillMount(mainEl, label, map){
  const lay = mainEl && mainEl.parentElement; if(!lay) return; lay.querySelectorAll(':scope > .cq-pill-row').forEach(r=> r.remove());
  if(map && cqNoteFolded !== map.id) cqNoteFolded = null;
  const note = map && map.blurb && cqNoteFolded !== map.id ? map.blurb : '', n0 = map ? mapNumberOf(map.id) : null;
  const head0 = map ? `${n0 == null ? '' : `<b class="cq-n">${n0}</b> `}${escapeHtml(map.icon || '')} ${escapeHtml(map.name)}` : escapeHtml(label);
  lay.insertAdjacentHTML('beforeend', `<div class="cq-pill-row"><button type="button" class="cq-pill" id="cqMapPill" aria-haspopup="menu" aria-expanded="false" aria-label="${escapeAttr(TX('ui.uiux1d2-pick', {name: map ? `${n0 == null ? '' : n0 + ' '}${map.name}` : label}))}"><span>${head0}</span> <i aria-hidden="true">▾</i></button>${note ? `<button type="button" class="cq-note" id="cqMapNote" title="${escapeAttr(note)}">${escapeHtml(note)}</button>` : ''}</div>`);
  mainEl.classList.toggle('has-note', !!map); mainEl.classList.add('has-bar');
  const b = lay.querySelector('#cqMapPill'), row = b.parentElement;
  mainEl.querySelectorAll(':scope > .conquest-world-btn, :scope > .conquest-fs-btn, :scope > .conquest-admin-btn, :scope > .conquest-home-btn').forEach(x=> row.appendChild(x));
  cqBarPlace(mainEl, row); requestAnimationFrame(()=> cqBarPlace(mainEl, row)); setTimeout(()=> cqBarPlace(mainEl, row), 500)  ; b.onclick = ()=> cqMapMenu(b);
  const n = row.querySelector('#cqMapNote'); if(n) n.onclick = ()=>{ cqNoteFolded = map.id; n.style.maxHeight = n.offsetHeight + 'px'; void n.offsetHeight; n.classList.add('is-gone'); setTimeout(()=>{ n.remove(); cqBarPlace(mainEl, row); }, reducedMotion() ? 0 : 350); };
}
function swapOptsFor(item){ return item && item.teach === 'lumber' ? {anyCost: true, legacy: true} : item && item.forced ? {legacy: true} : null; }
function deckSwapSuggestion(outId, skip){
  const defs = getCardDefs();
  const pool = getDraftableIds().filter(id=> defs[id] && !defs[id].locked && ownedForDeck(id) && (!(defs[id].cost > 0) || pitchingUnlocked()) && !pl1SwapNeverOffer(id, defs));
  return window.BramblewoodDeckCheck.suggest(myDeckCounts, pool, {defs, swapClearlyBetter, swapOutAllowed: (o, i)=> swapOutAllowed(o, i, !!outId), strength: swapStrength,
    eligible: swapEligibleDef, copyLimit: id=> deckCopyLimit(id, defs), costBracket: swapCostBracket, levelOf: getCardLevel, leaderId: myLeaderId, only: outId}, skip);
}
function queueMultiDeckSwap(ids, source){
  try{
    ids = (ids || []).filter(Boolean); if(ids.length < 2 || SWAP_SKIP_SOURCES.has(source) || adminModeEnabled) return;
    pendingDeckSwap = (pendingDeckSwap || []).filter(x=> typeof x === 'object' && (x.forced || x.multi) || !ids.includes(typeof x === 'string' ? x : x.id));
    pendingDeckSwap.push({multi: ids.slice(), id: ids[0], source});
  }catch(e){}
}
function dockKicker(map, node){ const stops = map.nodes.filter(n=> n.kind !== 'tutorial' && !(n.chance > 0) && !n.secret && !n.ambush), i = stops.indexOf(node); return i < 0 ? '' : TX('ui.uiux1d2-fightn', {n: i + 1, m: stops.length}); }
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
function net1RaidSince(cur, inst, now){
  if(!cur || cur.inst !== inst || !cur.full || !(now - cur.full < NET1_RAID_FULL_MS) || !(cur.maxAt > 0) || !Array.isArray(cur.rows)) return '';
  return new Date(Math.floor((cur.maxAt - NET1_RAID_OVERLAP_MS) / 60e3) * 60e3).toISOString();
}
function net1WorldCheck(){
  if(typeof document !== 'undefined' && document.hidden && Date.now() - net1WorldCheckAt < 9*60*1000) return;
  net1WorldCheckAt = Date.now(); checkRaidFalls(); checkWorldEvents();
}
function raidLocale(){ try{ const c = (window.BramblewoodI18n && window.BramblewoodI18n.current && window.BramblewoodI18n.current()) || 'en';
  return (typeof Intl !== 'undefined' && Intl.NumberFormat.supportedLocalesOf([c]).length) ? c : undefined; }catch(e){ return undefined; } }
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
function raidCardBR(id, defs){ const k = String(id).split('~')[0], d = defs[id] || defs[k]; if(!d) return 0;
  const base = CARD_DEFS_BASELINE[k] || defs[k] || d; return ratingWeightOf(d) * ratingLevelFactor(cardBaseLevel(base)); }
function raidAllyBR(a){ const defs = getCardDefs(); let t = 0;
  (Array.isArray(a.deck) ? a.deck : Object.keys(a.deck || {}).flatMap(id=> Array(Math.max(0, a.deck[id]|0)).fill(id))).forEach(id=>{ t += raidCardBR(id, defs); });
  if(a.leaderId && defs[a.leaderId]) t += 2 * raidCardBR(a.leaderId, defs);
  return Math.max(0, Math.round(t)); }
function raidFieldRulesOf(def, part){
  const r = Object.assign({}, (def && def.fieldRules) || {}, (part && part.fieldRules) || {});
  Object.keys(r).forEach(k=>{ if(r[k] === false || r[k] == null) delete r[k]; });
  return r;
}
function saveFactionChoice(pick){ try{ localStorage.setItem('bramblewood_arena_faction', pick); }catch(e){} }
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
function rel3PaintMoment(){
  const el = document.querySelector('.is-first-deck .tr-moment'); if(!el || !rel3Moment.xp) return;
  el.innerHTML = `<span class="trm is-xp">✨ ${escapeHtml(TX('ui.rel3-xp', {n: rel3Moment.xp}))}</span>` + (rel3Moment.lvl ? `<span class="trm is-lvl">⭐ ${escapeHtml(TX('ui.rel3-level', {n: rel3Moment.lvl}))}</span>` : '') + `<small class="trm-note">${escapeHtml(TX('ui.uxf-xp-note'))}</small>`;
  if(rel3Moment.lvl) el.dataset.up = '1';
  try{ document.dispatchEvent(new CustomEvent('bw-moment', {detail: {kind: 'tutorial-xp', xp: rel3Moment.xp, level: rel3Moment.lvl, up: !!rel3Moment.lvl}})); }catch(e){}
}
function isTutorialCopySource(source){ return source === 'tutorialReward' || source === 'tutorialBonus' || source === 'starterDeck'; }
function eggChoiceForNewCopy(id){ try{ const a = myCardCopies[id] || [], c = a[a.length - 1]; if(c && c.uid) queueEggChoice(id, c.uid); }catch(e){} }
function gladiatorPower(d){ return (d.attack||0) + (d.health||0); }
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
function expeditionUpdate(fn){
  const R = BramblewoodRogue, s = expeditionLoad(), out = fn(s); if(!out) return out;
  if(s.run && s.run.over && !s.run.counted) expeditionCount(s);
  try{ localStorage.setItem(R.KEY, JSON.stringify(s)); }catch(e){}
  return out;
}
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
function ux8IsStarter(id, defs){ const d = (defs || getCardDefs())[id]; return !!d && d.rarity === 'starter' && cardBaseLevel(d) === 0; }
function ui28SkillHiddenOnMap(key, d, n){
  if(n == null) return false;
  try{ const sr = (typeof SKILL_REVEAL !== 'undefined' && SKILL_REVEAL) ? SKILL_REVEAL[key] : null; if(sr != null && Number(sr) > n) return true;
    const ra = typeof cardRevealAfter === 'function' ? cardRevealAfter(d) : null;
    if(ra){ if(ra.mapNum != null && Number(ra.mapNum) > n) return true; if(ra.map){ const k = mapNumberOf(ra.map); if(k != null && k >= n) return true; } } }catch(e){}
  return false;
}
function eng35Expand(e){ const L = eng35Lib(); return L && e ? L.expand(e) : e; }
function eng35ShapeText(v){
  if(v == null) return '';
  if(typeof v !== 'object') return String(v);
  if(Array.isArray(v)) return '[' + v.join(', ') + ']';
  return Object.keys(v).map(f=> f + ' ' + (f === 'gives' ? eng35GivesText(v[f]) : eng35ShapeText(v[f]))).join(' · ');
}
function ui34StatusId(key){ return typeof key === 'string' && key.indexOf('status:') === 0 ? key.slice(7) : null; }
function rw3NodeIds(mapId, nodeKey){ if(!rw3Keys().length) return []; const defs = getCardDefs(), at = mapId + ':' + nodeKey; return rw3AllIds().filter(id=> defs[id] && !isEasterEgg(defs[id]) && rw3NodeOf(id) === at); }
function rw3Toggle(key, id, on, free){
  const st = rw3State, drop = f=>{ const o = {}; Object.keys(st[f] || {}).forEach(k=>{ const l = st[f][k].filter(x=> x !== id); if(l.length) o[k] = l; }); st[f] = o; };
  if(on && !free && ((st.r || {})[key] || []).filter(x=> x !== id).length >= RW3_MAX){ showToast(TX('ui.rw3-max', {n: RW3_MAX}), 'warn'); return false; }
  drop('r'); drop('f');
  if(on){ const f = free ? 'f' : 'r'; st[f][key] = (st[f][key] || []).concat(id); } else if(st.node){ st.node = Object.assign({}, st.node); delete st.node[id]; }
  rw3Commit(); return true;
}
function ui43TutorialCards(){ const s = new Set(); try{ const sec = mapPoolSections(mpTopOf('mtut')).find(x=> x.sub === 'mtut12'); ((sec && sec.ids) || []).forEach(id=> s.add(id)); }catch(e){} return [...s]; }
function ui44IsSub(id){ const m = id ? mpMapById(id) : null; return !!(m && m.sub && !m.reserved && !m.endless && !m.tower && m.id !== 'mtut'); }
function ui29Save(){ try{ localStorage.setItem(UI29_PICKS_KEY, JSON.stringify(ui29Picks)); localStorage.setItem(UI29_ADD_KEY, JSON.stringify(ui29Added)); }catch(e){} }
function ui29Lists(){
  const out = [], seen = new Set(); let packs = []; try{ packs = shopPacksAll(); }catch(e){}
  packs.forEach(p=>{ if(!p || !p.id || seen.has(p.id)) return; seen.add(p.id); out.push({key: p.id, plan: p.baseId || p.id, kind: 'shop', name: p.name, icon: p.icon || '📦', pool: +p.pool || 1, adv: !!p.advanced}); });
  if(!packs.some(p=> (+p.pool || 1) === 4)) out.push({key: 'pack4', plan: 'pack4', kind: 'unsold', name: TX('ui.ui29-pack4'), icon: '📦', pool: 4});
  UI29_OTHER.forEach(([k, ic])=> out.push({key: k, plan: k, kind: k === 'starter' || k === 'base' ? k : 'faction', name: ui29OtherName(k), icon: ic}));
  return out;
}
function ui29MapsLine(t){
  const [a, b] = packMapRange(t), inR = n=> n != null && n >= a && n <= b;
  const mains = mainConquestMaps().filter(m=> inR(mapNumberOf(m.id))).map(m=> m.name);
  const subs = (typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []).filter(m=> m.sub && !packListSkipped(m) && inR((()=>{ try{ return mapUnlockNumberOf(m.id); }catch(e){ return null; } })())).map(m=> m.name);
  return `<p class="panel-sub ui29-maps" data-ui29-maps="${a}-${b}">${escapeHtml(TX('ui.ui29-draws', {a, b, maps: mains.join(', ')}))}${subs.length ? '<br>' + escapeHtml(TX('ui.ui29-side-maps', {maps: subs.join(', ')})) : ''}</p>`;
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
function sbShieldH(){ return ensureGroup("admin").then(()=> sbShieldH.apply(this, arguments)); }
function ceBudgetRefresh(){ return ensureGroup("admin").then(()=> ceBudgetRefresh.apply(this, arguments)); }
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
function testKitSkillsChanged(){
  testKitSavePrefs();
  const cnt = document.getElementById('tkSkillCount'); if(cnt) cnt.textContent = `(${Object.keys(testKit.skills).length} on)`;
  clearTimeout(testKitSkillDebounce);
  testKitSkillDebounce = setTimeout(()=>{ if(!testKitUpdateInPlace()) testKitRequestReset('Test card changed'); }, 450);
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
function packsetArr(a){ return [...new Set((Array.isArray(a) ? a : []).filter(x=> typeof x === 'string' && x))]; }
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
function groundEffect(biome, tier){ void biome; void tier; return null; }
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
function ui14PostBattleEditBtns(m){
  if(!m || !m.over || !m.winModalDismissed || !adminModeEnabled) return;
  const defs = getCardDefs();
  document.querySelectorAll('#battlefieldEl .board-card[data-uid]').forEach(bc=>{
    if(bc.querySelector(':scope > .ui14-edit')) return;
    const c = currentCardByUid(Number(bc.getAttribute('data-uid'))), id = c && c.defId; if(!id || !defs[id]) return;
    bc.insertAdjacentHTML('beforeend', `<button type="button" class="ui14-edit" data-ui14-edit="${escapeAttr(id)}" title="${escapeAttr(TX('ui.ed-edit-card-tip'))}" aria-label="${escapeAttr(TX('ui.ed-edit-card'))}">✏️</button>`);
  });
}
function heldCardDef(){ const t = document.querySelector('#handStrip .card-tile.dragging, #leaderWidget.dragging'); return t ? getCardDefs()[t.getAttribute('data-defid')] || {} : null; }
function speedSteps(){
  let p = {admin: !!adminModeEnabled};
  try{
    const done = (loadConquestProgress().completed || []).filter(id=> !/:tutorial2?$/.test(id));
    const mains = mainConquestMaps();
    const kindOf = id=>{ const [mapId, key] = id.split(':'); const f = findConquestNode(mapId, key); return f && f.node && f.node.kind; };
    p.skirmWon = n=> !!mains[n] && done.some(id=> id.split(':')[0] === mains[n].id && kindOf(id) === 'skirmish');
    p.cleared = n=> !!(mains[n] && conquestMapCleared(mains[n].id));
  }catch(e){}
  return speedStepsFor(p);
}
function renderBoard(opts){
  try{ setTimeout(syncInitiativeCoin, 0); }catch(e){}
  try{ window.snapGuardWake && window.snapGuardWake(); }catch(e){}
  opts = opts || {};
  const m = matchState; if(!m) return;
  placementPreview = null;
  const defs = getCardDefs();
  const rowEnemy0 = document.getElementById('rowEnemy'), rowMine0 = document.getElementById('rowMine');
  if(inFlightFlipTimelines.length){
    if(window.__DEBUG_RENDER__) inFlightFlipTimelines.forEach(tl=>console.log('[DIAG kill]', 't=',performance.now().toFixed(1), 'id=',tl._dbgId));
    inFlightFlipTimelines.forEach(tl=> tl.kill());
    inFlightFlipTimelines.length = 0;
  }
  if(flippingEls.size){
    const stillFlying = [...flippingEls.values()];
    gsap.killTweensOf(stillFlying);
    gsap.set(stillFlying, {clearProps:'transform,position,left,top,width,height'});
    flippingEls.clear();
  }
  function replayCardLike(uid){
    const rc = m.replayCards && m.replayCards[uid];
    if(!rc) return null;
    const d = defs[rc.defId] || {};
    return {uid, slot:rc.slot, gladiatorLeader:!!rc.gladiatorLeader, isLeader:!!rc.isLeader  , defId:rc.defId, hp:rc.hp, maxHp:rc.maxHp, atk: rc.atk!=null ? rc.atk : (d.attack||0), rallyBonus:rc.rallyBonus||0, worshipBonus:rc.worshipBonus||0, phaseAtk:rc.phaseAtk||0, ...pl1AuraSnap(rc)  , shellUntil:rc.shellUntil, shellArmor:rc.shellArmor||0, armorLoss:rc.armorLoss||0, tempered:rc.tempered||0, magicArmorLoss:rc.magicArmorLoss||0, readyDone:!!rc.readyDone, devoured:!!rc.devoured, carnageSeen:rc.carnageSeen||0  , bloomDeath:!!rc.bloomDeath  , momentumKills:rc.momentumKills||0  , tempHp:rc.tempHp||0, shield:rc.shield||0, thornsBonus:rc.thornsBonus||0, inspired:rc.inspired||0, dauntN:rc.dauntN||0  ,   poison:rc.poison||0, bleed:rc.bleed||0, scar:rc.scar||0, stunned:!!rc.stunned, wait:rc.wait||0, chained:!!rc.chained, chains:rc.chains||0  , frozen:rc.frozen||0, permafrost:rc.permafrost||0  , asleep:rc.asleep||0, paralyzed:rc.paralyzed||0, blind:rc.blind||0, smoke:rc.smoke||0, tipsy:rc.tipsy||0, confused:rc.confused||0, shocked:rc.shocked||0, corrode:rc.corrode||0, exposed:rc.exposed||0, exploit:rc.exploit||0, sk1Atk:rc.sk1Atk||0, vulnerable:rc.vulnerable||0, feeble:rc.feeble||0  , ffCounters:rc.ffCounters||0  , inspTokens:rc.inspTokens||0, pounceSpent:!!rc.pounceSpent, helmetGone:!!rc.helmetGone      , _hasteQuick:!!rc._hasteQuick  , creativity:rc.creativity||0, prayerTokens:rc.prayerTokens||0, staggered:rc.staggered||0, bound:rc.bound||0, webbed:rc.webbed||0, pinDown:rc.pinDown||0  , lassoed:rc.lassoed||0, cowering:!!rc.cowering  , brittle:rc.brittle||0  , hardened:rc.hardened||0, emboldened:rc.emboldened||0  , ...sk3Snap(rc)  , toxin:rc.toxin||0, gpoison:rc.gpoison||0  , en5On:rc.en5On||''  , ctxOn:rc.ctxOn||''  , hibernating:!!rc.hibernating  , invisible:rc.invisible||0, invincible:rc.invincible||0, daunts: rc.daunts ? rc.daunts.slice() : [], inBloom:!!rc.inBloom, bloomed:!!rc.bloomed, bloomCopy:!!rc.bloomCopy  , packChain:rc.packChain||0, packChainBonus:rc.packChainBonus||0, revivedOnce:!!rc.revivedOnce, rememberSpent:!!rc.rememberSpent, water:rc.water||0, burn:rc.burn||0  , ...eq2Snap(rc)  };
  }
  function rowsFor(pl){
    const rr = m.replayRows && m.replayRows[pl.id];
    if(!rr) return arrivalHoldRows(m, pl, slotViewEarly);
    const map = uids => uids.map(replayCardLike).filter(Boolean);
    return {left: map(rr.left), center: map(rr.center), right: map(rr.right)};
  }
  const slotViewEarly = isSlotMatch(m);
  const p1Rows = rowsFor(m.players[1]), p2Rows = rowsFor(m.players[2]);
  ui23SnapCollection(matchState);
  noteSighted([...p1Rows.left, ...p1Rows.center, ...p1Rows.right, ...p2Rows.left, ...p2Rows.center, ...p2Rows.right].map(c=>c.defId));
  const maxLeft = Math.max(p1Rows.left.length, p2Rows.left.length);
  const maxRight = Math.max(p1Rows.right.length, p2Rows.right.length);
  const dancingSide = (m.over && m.winner===1) ? 1 : (m.over && m.winner===2) ? 2 : null;
  const scatteringSide = !m.over ? null : (m.winner===1 ? 2 : m.winner===2 ? 1 : 'both');
  const scatterPseudoRand = seed=>{ const x = Math.sin(seed*999.7+1)*10000; return x - Math.floor(x); };
  const slotView = isSlotMatch(m);
  let slotRange = 0, legalForViewer = new Set(), viewerPid = viewerHandPid(m);
  if(slotView){
    const showTargets = !m.over && !m.resolving && !m.awaitingPass && !(m.coop && gdMyDone(m));
    if(showTargets && m.coop) CoopM.rowLegalSlots(m.coop.T, 0, m.coop.seat).forEach(sl=> legalForViewer.add(sl));
    else if(showTargets && m.engine.legalSlots) m.engine.legalSlots(m.players[viewerPid], m.selectedUid != null ? ((m.players[viewerPid].hand || []).find(h=> h.uid === m.selectedUid) || {}).defId : undefined).forEach(sl=> legalForViewer.add(sl));
    [p1Rows, p2Rows].forEach(rows=> [...rows.left, ...rows.center, ...rows.right].forEach(c=>{ if(Number.isInteger(c.slot)) slotRange = Math.max(slotRange, Math.abs(c.slot)); }));
    if(m.engine.legalSlots) [1,2].forEach(pid=>{ try{ m.engine.legalSlots(m.players[pid]).forEach(sl=> slotRange = Math.max(slotRange, Math.abs(sl))); }catch(e){} });
    legalForViewer.forEach(sl=> slotRange = Math.max(slotRange, Math.abs(sl)));
    [1,2].forEach(pid=>{ const rs = m.players[pid] && m.players[pid].reserve; if(rs) rs.forEach(row=> Object.keys(row).forEach(sl=> slotRange = Math.max(slotRange, Math.abs(+sl)))); });
    slotRange = Math.max(1, slotRange, m._slotRange || 0, (m.raidFull || m.coop) ? 3 : 0);
    m._slotRange = slotRange;
  }
  try{ fogCompute(m, p1Rows, p2Rows, defs, slotView); }catch(e){ m._fog = null; }
  const armedUid = slotView && m.engine.swingTargets ? m.selectedUid : null, armedDef = armedUid != null ? ((m.players[viewerPid].hand || []).find(h=> h.uid === armedUid) || {}).defId : null;
  const fogged = t=> !!(m._fog && t.uid != null && m._fog.fogged.has(t.uid));
  let landFaces = new Map();
  if(armedDef){ let key = null; try{ key = JSON.stringify([armedUid, armedDef, viewerPid, [...legalForViewer], m.engine.turnNo(), m.engine.getField(), m._fog ? m._fog.key : '', [1, 2].map(p=> [m.players[p].row, m.players[p].reserve || null])]); }catch(e){}
    if(key && m._landCache && m._landCache.key === key) landFaces = m._landCache.faces;
    else { legalForViewer.forEach(sl=>{ let r = null; try{ r = m.engine.swingTargets(m.players, viewerPid, sl, armedDef); }catch(e){} if(!r) return;
        const nm = t=> t.kind === 'hq' ? '\u{1F3F0}' : t.kind === 'miss' ? TX('ui.engprev-miss') : fogged(t) ? '?' : ((defs[t.defId] || {}).name || '?');
        const names = r.targets.map(nm), xn = (r.extras || []).map(nm), dg = r.targets.concat(r.extras || []).filter(t=> t.dodge && !fogged(t));
        const all = names.concat(xn).join(' + '), plus = xn.length ? ' + ' + xn.join(' + ') : '';
        landFaces.set(sl, {text: (r.random ? '?' : all || '—') + (dg.some(t=> t.dodge.sure) ? ' \u{1F6AB}' : '') + (dg.some(t=> !t.dodge.sure) ? ' \u{1F4A8}' : ''),
          picks: r.random && names.length <= 2 ? names.join(' / ') : '',
          title: [r.random ? TX('ui.engprev-random', {list: names.join(', ')}) + plus : all].concat(dg.map(t=> TX(t.dodge.sure ? 'ui.engprev-sure-miss' : 'ui.engprev-dodge', {name: nm(t)}))).join(' · ')}); });
      m._landCache = key ? {key, faces: landFaces} : null; } }
  function slotRowHTML(pl, rows, dance, scatter, nextDanceStyle){
    const bySlot = new Map(), hugeTail = new Set();
    [...rows.left, ...rows.center, ...rows.right].forEach(c=>{ if(!Number.isInteger(c.slot)) return; bySlot.set(c.slot, c); if(c.hugeDir && c.hp > 0) hugeTail.add(c.slot + c.hugeDir); });
    const faceOf = sl=>{ const fr = pl.id === 1 ? p2Rows : p1Rows, fc = [...fr.left, ...fr.center, ...fr.right].find(x=> x.slot === sl && !x.gap && x.hp > 0 && !x.cageOf); return fc ? ((defs[fc.defId] || {}).name || '') : '\u{1F3F0}'; };
    let html = '';
    const curseMap = (()=>{ try{ return m.engine.getCurses ? m.engine.getCurses() : {}; }catch(e){ return {}; } })();
    const g30 = eng30GroundOf(m);
    const hazardMap = vis5HazardMap(m);
    for(let sl=-slotRange; sl<=slotRange; sl++){
      const c = bySlot.get(sl), cur = (curseMap[pl.id + ':s' + sl] || 0) + (c && !c.gap ? (g30.cursed[pl.id] || 0) : 0);
      const ex30 = c && !c.gap ? (g30.exalted[pl.id] || 0) : 0, x30 = c && !c.gap && g30.cancelled && eng30Carrier(c, defs);
      const mark = (cur ? `<span class="curse-mark" title="Cursed ground: ${cur} damage a round to whoever stands here">🜏 ${cur}</span>` : '')
        + (ex30 ? `<span class="exalt-mark" title="${escapeAttr(TX('ui.eng30-exalted-mark', {n: ex30}))}">✨ ${ex30}</span>` : '') + (x30 ? `<span class="eng30-cancel-mark" title="${escapeAttr(TX('ui.eng30-cancel-mark'))}">⊘</span>` : '') + w2HazardMark(hazardMap[pl.id + ':s' + sl]) + eqSlotMarks(pl.id, sl, c);
      const cd1 = mark.includes('cd1-tile') ? ' has-cd1' : '';
      if(!c && hugeTail.has(sl)){ html += `<div class="board-card empty-slot huge-tail${cd1}" data-w2cell="${pl.id}:s${sl}" aria-hidden="true">${mark}</div>`; continue; }
      if(c){ let h = boardCardHTML(c, defs, {dance, scatter, danceStyle:nextDanceStyle(), pid:pl.id, extraClass: (c.gladiatorLeader ? 'is-gladiator-leader' : '') + (cur ? ' is-cursed' : '') + (c.hugeDir && c.hp > 0 ? (c.hugeDir > 0 ? ' is-huge-r' : ' is-huge-l') : '') + cd1});
        if(mark){ const k = h.lastIndexOf('</div>'); if(k >= 0) h = h.slice(0, k) + mark + h.slice(k); }
        html += h; continue; }
      if(sl===0 && bySlot.size===0){
        const tgt = pl.id===viewerPid && legalForViewer.has(0);
        html += `<div class="board-card center-slot-empty${tgt ? ' slot-target is-centre-target' : ''}${cur ? ' is-cursed' : ''}${cd1}" data-w2cell="${pl.id}:s0"${tgt ? ` data-slot="0" role="button" tabindex="0" aria-label="${escapeAttr(_t('Play here'))}" title="Play here${cur ? ` (cursed: ${cur} a round)` : ''}"` : ' aria-hidden="true"'}><div class="center-slot-inner">✦</div>${mark}</div>`;
        continue;
      }
      if(pl.id===viewerPid && legalForViewer.has(sl)) html += `<div class="board-card slot-target${cur ? ' is-cursed' : ''}${cd1}" data-w2cell="${pl.id}:s${sl}" data-slot="${sl}" role="button" tabindex="0" aria-label="${((lf)=> escapeAttr(_t('Play here') + '. ⚔ ' + (lf ? lf.text : faceOf(sl))))(landFaces.get(sl))}" title="Play here${cur ? ` (cursed: ${cur} a round)` : ''}"><span class="slot-target-plus">＋</span>${(lf=> `<span class="slot-faces" aria-hidden="true"${lf ? ` title="${escapeAttr(lf.title)}"` : ''}>⚔ ${escapeHtml(lf ? lf.text : faceOf(sl))}${lf && lf.picks ? `<br><small>${escapeHtml(lf.picks)}</small>` : ''}</span>`)(landFaces.get(sl))  }${mark}</div>`;
      else { const hz = hazardMap[pl.id + ':s' + sl]; html += `<div class="board-card empty-slot${cur ? ' is-cursed' : ''}${hz ? ' w2-hazard' + (hz.scorch > 0 ? ' w2-scorch' : '') : ''}${cd1}" data-w2cell="${pl.id}:s${sl}"${mark ? '' : ' aria-hidden="true"'}>${mark}</div>`; }
    }
    return html;
  }
  function rowHTML(pl, rows){
    const dance = pl.id===dancingSide;
    const scatter = scatteringSide==='both' || pl.id===scatteringSide;
    let i = 0;
    const nextDanceStyle = ()=>{
      if(dance) return ` style="--dance-delay:${(i++ *0.045).toFixed(3)}s"`;
      if(scatter){
        const seed = i++;
        const side = seed % 2 ? 1 : -1;
        const dx = side * (2 + scatterPseudoRand(seed*3+1)*6);
        const dy = 10 + scatterPseudoRand(seed*3+2)*8;
        const rot = side * (5 + scatterPseudoRand(seed*3+3)*7);
        return ` style="--scatter-delay:${(seed*0.06).toFixed(2)}s; --scatter-dx:${dx.toFixed(1)}px; --scatter-dy:${dy.toFixed(1)}px; --scatter-rot:${rot.toFixed(1)}deg;"`;
      }
      return '';
    };
    if(slotView) return slotRowHTML(pl, rows, dance, scatter, nextDanceStyle);
    const left = [...rows.left].reverse().map(c=>boardCardHTML(c,defs,{dance,scatter,danceStyle:nextDanceStyle(),pid:pl.id}));
    const right = rows.right.map(c=>boardCardHTML(c,defs,{dance,scatter,danceStyle:nextDanceStyle(),pid:pl.id}));
    const centerCard = rows.center[0];
    const totalCards = rows.left.length + rows.center.length + rows.right.length;
    const center = centerCard ? boardCardHTML(centerCard, defs, {dance,scatter,danceStyle:nextDanceStyle(),pid:pl.id})
      : (totalCards===0
          ? `<div class="board-card center-slot-empty" aria-hidden="true"><div class="center-slot-inner">✦</div></div>`
          : `<div class="board-card empty-slot" aria-hidden="true"></div>`);
    return `${left.join('')}${center}${right.join('')}`;
  }
  function cardSigPiece(c){
    return `${m.unmasked && m.unmasked.has(String(c.uid)) ? 'u' : ''}${c.uid}:${c.defId}:${c.hp}:${c.maxHp}:${c.atk}:${pl1AuraAtk(c)}:${c.poison||0}:${c.bleed||0}:${c.scar||0}:${c.exposed||0}:${c.exploit||0}:${c.vulnerable||0}:${c.feeble||0}:${c.ffCounters||0}:${c.sk1Atk||0}:${c.creativity||0}:${c.prayerTokens||0}:${c.inspTokens||0}:${c.pounceSpent?1:0}:${c.helmetGone?1:0}${c.rememberSpent?1:0}${c.enduranceUsed?1:0}${c.inkUsed?1:0  }:${c.stunned?1:0}:${c.wait||0}:${c.chained?1:0}:${c.frozen||0}:${c.asleep||0}:${c.paralyzed||0}:${c.rallyBonus||0}:${c.evoStack ? c.evoStack.length : 0}:${c.en5On != null ? c.en5On : (c._en5On || '')}:${c.ctxOn != null ? c.ctxOn : (c._ctxOn || '')}:${c._hasteQuick ? 1 : 0}${c.diveAloft != null ? 'd' : ''}`;
  }
  function rowSignature(rows, dance){
    const curseSig = (()=>{ try{ return JSON.stringify(m.engine.getCurses ? m.engine.getCurses() : {}) + JSON.stringify(vis5HazardMap(m)) + JSON.stringify(eng30GroundOf(m))  ; }catch(e){ return ''; } })();
    const slotSig = slotView ? `K${curseSig}S${slotRange}{${[...legalForViewer].join(',')}}(${[...rows.left, ...rows.center, ...rows.right].map(c=>c.uid+'@'+c.slot).join(',')})` : '';
    return slotSig + `L${maxLeft}[${rows.left.map(cardSigPiece).join('|')}]C[${rows.center.map(cardSigPiece).join('|')}]R${maxRight}[${rows.right.map(cardSigPiece).join('|')}]`;
  }
  const faceSig = slotView ? [...legalForViewer].map(sl=> [...p1Rows.left, ...p1Rows.center, ...p1Rows.right, ...p2Rows.left, ...p2Rows.center, ...p2Rows.right].filter(x=> x.slot === sl && x.hp > 0).map(x=> x.uid).join('.')).join(',') : '';
  const landSig = pid=> pid === viewerPid && landFaces.size ? JSON.stringify([...landFaces]) : '';
  const sig2 = rowSignature(p2Rows, dancingSide===2) + cp1Sig(m, p2Rows, 2) + (m._fog ? m._fog.key : '') + faceSig + landSig(2);
  const coopResSig = m.coop ? (()=>{ try{ const pl = m.players[1], show = !m.over && !m.resolving && !m.awaitingPass && !gdMyDone(m);
    return 'R' + (pl.reserve || []).map((rw, i)=> Object.keys(rw).map(k=> rw[k] ? k + '=' + cardSigPiece(rw[k]) : '').join(',') + '/' + (show ? CoopM.rowLegalSlots(m.coop.T, i + 1, m.coop.seat).join(',') : '')).join(';') + 'P' + Object.keys((GD.s && GD.s.pending) || {}).join(','); }catch(e){ return ''; } })() : '';
  const sig1 = rowSignature(p1Rows, dancingSide===1) + cp1Sig(m, p1Rows, 1) + coopResSig + faceSig + landSig(1);
  const touchedUidsThisRender = new Set([
    ...attackingUids, ...enteringUids, ...shovedUids,
    ...(opts.collapseLandingUids||[]), ...(opts.attackSpawnLandingUids||[]),
  ].map(String));
  function sideHasTouchedUid(rows){
    if(!touchedUidsThisRender.size) return false;
    for(const c of [...rows.left, ...rows.center, ...rows.right]) if(touchedUidsThisRender.has(String(c.uid))) return true;
    return false;
  }
  const needEnemy = !rowEnemy0 || rowEnemy0.children.length===0 || lastBoardSig[2]!==sig2 || sideHasTouchedUid(p2Rows);
  const needMine = !rowMine0 || rowMine0.children.length===0 || lastBoardSig[1]!==sig1 || sideHasTouchedUid(p1Rows);
  lastBoardSig[2] = sig2; lastBoardSig[1] = sig1;
  if(!needEnemy && !needMine){
    fitBattlefieldZoom();
    try{ fogSyncLayer(m); }catch(e){}
    return { hadNewEntrants:false };
  }
  const rowIds = [];
  if(needEnemy) rowIds.push('rowEnemy');
  if(needMine) rowIds.push('rowMine');
  const FLIP_SEL = rowIds.map(id=>`#${id} .board-card[data-flip-id]`).join(', ');
  if(window.__DEBUG_RENDER__) console.log('[renderBoard]', 't=',performance.now().toFixed(1), 'rowIds=', JSON.stringify(rowIds), 'p1L=', p1Rows.left.map(c=>c.uid), 'p1C=', p1Rows.center.map(c=>c.uid), 'p1R=', p1Rows.right.map(c=>c.uid), 'p2L=', p2Rows.left.map(c=>c.uid), 'p2C=', p2Rows.center.map(c=>c.uid), 'p2R=', p2Rows.right.map(c=>c.uid), 'maxLeft=', maxLeft, 'maxRight=', maxRight);
  const gsapFlip = hasGsap() && typeof Flip !== 'undefined' && !m.over && !m.ending && !!document.querySelector(FLIP_SEL);
  let flipState = null, prevRects = null, flipTargetCount = 0;
  let skipFlip = false, flipNoMove = false, flipSlotFast = false;
  if(slotView && rowIds.every(id=> id === 'rowEnemy' || id === 'rowMine')){
    flipSlotFast = true;
    const cells = new Map();
    [[p1Rows, 1], [p2Rows, 2]].forEach(([rows, pid])=> [...rows.left, ...rows.center, ...rows.right].forEach(c=> cells.set(String(c.uid), pid + ':' + c.slot)));
    const prevCells = m._flipCells, span = ui2UnitSpan([p1Rows, p2Rows]);
    if(prevCells && m._flipRange === slotRange && m._flipSpan === span){ flipNoMove = true; for(const [u, cell] of cells){ if(prevCells.has(u) && prevCells.get(u) !== cell){ flipNoMove = false; break; } } }
    m._flipCells = cells; m._flipRange = slotRange; m._flipSpan = span;
  } else { m._flipCells = null; m._flipRange = null; }
  const prevUidSet = new Set();
  rowIds.forEach(id=>{
    const row = document.getElementById(id);
    if(!row) return;
    row.querySelectorAll('.board-card[data-uid]').forEach(el=> prevUidSet.add(el.getAttribute('data-uid')));
  });
  if(gsapFlip){
    const attackingEls = [...document.querySelectorAll(FLIP_SEL)].filter(el => attackingUids.has(el.getAttribute('data-uid')));
    if(attackingEls.length){
      gsap.killTweensOf(attackingEls);
      gsap.set(attackingEls, {clearProps:'transform'});
      attackingEls.forEach(el=> attackingUids.delete(el.getAttribute('data-uid')));
    }
    const enteringEls = [...document.querySelectorAll(FLIP_SEL)].filter(el => enteringUids.has(el.getAttribute('data-uid')));
    if(enteringEls.length){
      const spawnUidsForKilledEntrants = (opts.attackSpawnLandingUids||[]).map(String);
      enteringEls.forEach(el=>{
        const uid = el.getAttribute('data-uid');
        const tl = enteringTimelines.get(uid);
        if(tl){
          tl.kill();
          enteringTimelines.delete(uid);
          const isSpawn = spawnUidsForKilledEntrants.includes(String(uid));
          if(!handFlightsLive.has(String(uid)) && !tl._byFlight) setTimeout(()=>{ if(isSpawn) playBeeSpawnLanding(uid); else playLandingImpact(uid); }, 0);
        }
      });
      gsap.killTweensOf(enteringEls);
      if(window.__DEBUG_RENDER__) enteringEls.forEach(el=>console.log('[force-reset entering, pre-capture]', el.getAttribute('data-uid'), 'pos=',el.style.position,'left=',el.style.left));
    }
    const shovedEls = [...document.querySelectorAll(FLIP_SEL)].filter(el => shovedUids.has(el.getAttribute('data-uid')));
    if(shovedEls.length){
      gsap.killTweensOf(shovedEls, 'x');
      gsap.set(shovedEls, {clearProps:'x'});
      shovedEls.forEach(el=> shovedUids.delete(el.getAttribute('data-uid')));
    }
    if(flipSlotFast){
      skipFlip = true;
      if(!flipNoMove || enteringEls.length){ prevRects = new Map(); document.querySelectorAll(FLIP_SEL).forEach(el=> prevRects.set(el.getAttribute('data-uid'), el.getBoundingClientRect())); }
    } else flipState = Flip.getState(FLIP_SEL, {props:'opacity,rotation'});
    repaintBoardRects = null;
    if(enteringEls.length){
      gsap.set(enteringEls, {clearProps:'transform,position,left,top,width,height', opacity:1});
      enteringEls.forEach(el=> enteringUids.delete(el.getAttribute('data-uid')));
    }
  } else {
    prevRects = new Map();
    [rowEnemy0, rowMine0].forEach(row=>{
      if(!row) return;
      row.querySelectorAll('.board-card[data-uid]').forEach(el=>{
        prevRects.set(el.getAttribute('data-uid'), el.getBoundingClientRect());
      });
    });
  }
  const rowEnemy = document.getElementById('rowEnemy'), rowMine = document.getElementById('rowMine');
  const emojiRows = h=>{ try{ return EmojiStyle.htmlBlock(h); }catch(e){ return h; } };
  if(needEnemy || needMine){ try{ const seen = [];
    [needEnemy ? rowEnemy : null, needMine ? rowMine : null].forEach(r=>{ if(r) r.querySelectorAll('.board-card[data-uid]').forEach(el=>{ const u = el.getAttribute('data-uid'); if(!knownBoardUids.has(u)) seen.push([u, el]); }); });
    seen.forEach(([u, el])=>{ const cs = getComputedStyle(el); if(parseFloat(cs.opacity) >= .9 && cs.visibility !== 'hidden' && cs.display !== 'none') knownBoardUids.add(u); });
    if(slotView && (m.ending || m.over)) seen.forEach(([u])=> knownBoardUids.add(u)); }catch(e){} }
  const pl2End = !!(slotView && (m.ending || m.over));
  const pl2Snap = pl2StatSnap([needEnemy ? rowEnemy : null, needMine ? rowMine : null]);
  if(needEnemy && rowEnemy){ const h = emojiRows(rowHTML(m.players[2], p2Rows)); if(!(pl2End && pl2ReconcileRow(rowEnemy, h))) rowEnemy.innerHTML = h; }
  if(needMine && rowMine){ const h = emojiRows(rowHTML(m.players[1], p1Rows)); if(!(pl2End && pl2ReconcileRow(rowMine, h))) rowMine.innerHTML = h; }
  if(slotView) ui2SetRowSpan(m, [p1Rows, p2Rows], [rowEnemy, rowMine]);
  if(needEnemy || needMine){ if(needEnemy) pl2SeatHpBars(rowEnemy); if(needMine) pl2SeatHpBars(rowMine); }
  if(needEnemy) vis3CentrePips(rowEnemy); if(needMine) vis3CentrePips(rowMine);
  if(!m.over && !m.ending) pl2BounceAfterRedraw(pl2Snap, [needEnemy ? rowEnemy : null, needMine ? rowMine : null]);
  if(needEnemy || needMine){ try{ cd1TilePhase(document.getElementById('battlefieldEl')); }catch(e){} }
  if(needEnemy || needMine) fxHook('boardRowsBuilt', document.getElementById('battlefieldEl'));
  if(reserveRowsOf(m)){
    const showTargets = !m.over && !m.resolving && !m.awaitingPass && !(m.coop && gdMyDone(m));
    document.querySelectorAll('#battlefieldInner .reserve-row').forEach(el=>{
      const pid = +el.dataset.respid, r = +el.dataset.resrow, pl = m.players[pid]; if(!pl || !pl.reserve) return;
      if(m.replayReserve && el.querySelectorAll(':scope > .board-card').length === 2 * slotRange + 1) return;
      const legal = new Set(showTargets && pid === viewerPid && !m.raidFull && m.engine.legalReserveSlots && matchPlayRows(m) === 'any' ? (m.coop ? CoopM.rowLegalSlots(m.coop.T, r, m.coop.seat)   : m.engine.legalReserveSlots(pl, r)) : []);
      let html = `<span class="reserve-label">${m.coop && pid === 1 ? escapeHtml(gdRowLabel(m, r)) : r === 1 ? 'Middle' : 'Back'}</span>`;
      for(let sl = -slotRange; sl <= slotRange; sl++){
        const c = m.replayReserve ? raidReplayReserveCard(m, pid, r, sl, replayCardLike) : pl.reserve[r-1][sl];
        if(c) html += boardCardHTML(c, defs, {pid, extraClass:'is-reserve'});
        else if(legal.has(sl)) html += `<div class="board-card slot-target reserve-target" data-slot="${sl}" data-reserve="${r}" role="button" tabindex="0" aria-label="${escapeAttr(_t('Play here'))}" title="Play here, ${r === 1 ? 'in the middle row' : 'in the back row'}: it steps up when the unit in front falls"><span class="slot-plus" aria-hidden="true">+</span></div>`;
        else html += '<div class="board-card empty-slot" aria-hidden="true"></div>';
      }
      el.innerHTML = html; pl2SeatHpBars(el);
      if(m.coop) el.classList.toggle('is-empty', pid === 2 && !Object.keys(pl.reserve[r-1] || {}).some(k=> pl.reserve[r-1][k]));
    });
    if(m.coop && slotView){ try{ const resRows = (m.players[1].reserve || []).map(rw=> ({left: [], center: Object.keys(rw).map(k=> rw[k]).filter(Boolean), right: []}));
      ui2SetRowSpan(m, [p1Rows, p2Rows, ...resRows], [rowEnemy, rowMine, ...document.querySelectorAll('#battlefieldInner .reserve-row.coop-rows')]); }catch(e){} }
  }
  handFlightsLive.forEach(u=>{ const c = boardCardEl(u); if(c) c.style.visibility = 'hidden'; });
  if(m.coop) try{ gdDecorateBoard(m); }catch(e){}
  if(m.raidFull){ const tg = raidTelegraph(m), resRows = [...document.querySelectorAll('#battlefieldInner .reserve-row.mine')];
    document.querySelectorAll('#rowMine > .board-card, #battlefieldInner .reserve-row.mine > .board-card').forEach(x=> x.classList.remove('raid-tele'));
    tg.cols.forEach(col=>{ const i = col + slotRange; const f = document.querySelectorAll('#rowMine > .board-card')[i]; if(f) f.classList.add('raid-tele');
      resRows.forEach(r=>{ const c = r.querySelectorAll(':scope > .board-card')[i]; if(c) c.classList.add('raid-tele'); }); });
    tg.rows.forEach(row=>{ const cells = row === 0 ? document.querySelectorAll('#rowMine > .board-card') : ((resRows.find(r=> +r.dataset.resrow === row) || {querySelectorAll:()=> []}).querySelectorAll(':scope > .board-card'));
      cells.forEach(c=> c.classList.add('raid-tele')); }); }
  const mult = (matchState && matchState.speedMult) || 1;
  const dur = entranceCardTweenDur(mult);
  const newBoardEls = [...document.querySelectorAll(FLIP_SEL)].filter(el => !knownBoardUids.has(el.getAttribute('data-uid')));
  newBoardEls.forEach(el=> knownBoardUids.add(el.getAttribute('data-uid')));
  let newElRects = null, entranceTotalDur = 0;
  if(gsapFlip && !skipFlip){
    if(newBoardEls.length){
      newElRects = newBoardEls.map(el=>({el, left:el.offsetLeft, top:el.offsetTop, width:el.offsetWidth, height:el.offsetHeight}));
      if(window.__DEBUG_RENDER__) newElRects.forEach(r=>console.log('[measure]', r.el.getAttribute('data-uid'), 'left=',r.left,'top=',r.top));
      entranceTotalDur = sharpBoard() ? (newElRects.length-1)*0.03 + Math.max(.14, dur*0.85) + Math.max(.08, dur*0.25)
        : (newElRects.length-1)*0.05 + Math.max(.2, dur*0.85) + Math.max(.12, dur*0.4);
    }
  }
  const sharedDuration = entranceTotalDur>dur ? entranceTotalDur : dur;
  function pinNewElRects(){
    if(!newElRects) return;
    newElRects.forEach(({el,left,top,width,height})=>{
      el.style.position = 'absolute';
      el.style.left = left+'px';
      el.style.top = top+'px';
      el.style.width = width+'px';
      el.style.height = height+'px';
    });
  }
  function releaseNewElRects(waited){
    if(!newElRects) return;
    try{ window.snapGuardWake && window.snapGuardWake(); }catch(e){}
    const mine = new Set(newElRects.map(({el})=> el));
    const rowsHere = new Set(newElRects.map(({el})=> el.parentNode).filter(Boolean));
    const others = [...rowsHere].flatMap(row=> [...row.children].filter(c=> !mine.has(c) && c.style.position==='absolute'));
    const stillMoving = others.some(c=> c.classList.contains('is-entering') || gsap.isTweening(c));
    if(stillMoving && (waited||0) < 72){ requestAnimationFrame(()=> releaseNewElRects((waited||0) + 1)); return; }
    others.filter(c=> !gsap.isTweening(c)).forEach(c=> newElRects.push({el:c}));
    if(window.__DEBUG_RENDER__) newElRects.forEach(({el})=>console.log('[settle revert]', 't=',performance.now().toFixed(1), el.getAttribute('data-uid')));
    const before = newElRects.map(({el})=> el.getBoundingClientRect());
    newElRects.forEach(({el})=> gsap.set(el, {clearProps: gsap.isTweening(el) ? 'position,left,top,width,height' : 'position,left,top,width,height,transform'}));
    newElRects.forEach(({el}, i)=> glideFromRect(el, before[i]));
    newElRects = null;
  }
  if(window.__DEBUG_RENDER__) console.log('[enteringUids before force-reset]', JSON.stringify([...enteringUids]), 'attackingUids=', JSON.stringify([...attackingUids]));
  if(gsapFlip && skipFlip){
    if(prevRects && prevRects.size && !reducedMotion()) glideBoardCardsBatch(rowIds, prevRects);
  } else if(gsapFlip){
    const flipTargets = [...document.querySelectorAll(FLIP_SEL)].filter(el => prevUidSet.has(el.getAttribute('data-uid')));
    flipTargetCount = flipTargets.length;
    const flipTargetUids = flipTargets.map(el=>el.getAttribute('data-uid'));
    flipTargets.forEach(el=> flippingEls.set(el.getAttribute('data-uid'), el));
    if(window.__DEBUG_RENDER__) flipTargets.forEach(el=>{ const r = el.getBoundingClientRect(); console.log('[DIAG live-rect at Flip.from call]', el.getAttribute('data-uid'), 'x=',r.x.toFixed(1),'y=',r.y.toFixed(1)); });
    if(window.__DEBUG_RENDER__) console.log('[Flip.from start]', 't=',performance.now().toFixed(1), 'dur=',dur.toFixed(3), 'targets=', flipTargetUids);
    window.__flipDbgCounter = (window.__flipDbgCounter||0) + 1;
    const __dbgId = window.__flipDbgCounter;
    const flipTimeline = Flip.from(flipState, {
      targets: flipTargets,
      duration: sharedDuration,
      ease: sharpBoard() ? 'power3.out' : 'back.out(1.6)',
      absolute: true,
      nested: true,
      onLeave: elements => gsap.to(elements, {opacity:0, scale:.7, duration:Math.max(.12, dur*0.5), ease:'power1.in'}),
      onComplete: ()=>{
        if(window.__DEBUG_RENDER__) console.log('[Flip.from onComplete]', 't=',performance.now().toFixed(1), 'id=',__dbgId, 'targets=', flipTargetUids);
        releaseNewElRects();
        const idx = inFlightFlipTimelines.indexOf(flipTimeline);
        if(idx!==-1) inFlightFlipTimelines.splice(idx, 1);
        flipTargets.forEach(el=>{ const uid = el.getAttribute('data-uid'); if(flippingEls.get(uid)===el) flippingEls.delete(uid); });
        flipTargets.forEach(el=>{ if(el.isConnected && !gsap.isTweening(el)) gsap.set(el, {clearProps:'transform'}); });
        (opts.collapseLandingUids||[]).forEach(uid=>{
          const el = boardCardEl(uid);
          if(!el) return;
          el.classList.add('collapse-landed');
          const dust = document.createElement('div');
          dust.className = 'fx-burst collapse-dust';
          dust.textContent = '💨';
          el.appendChild(dust);
          setTimeout(()=>{ dust.remove(); el.classList.remove('collapse-landed'); }, 620);
        });
      },
    });
    flipTimeline._dbgId = __dbgId;
    if(window.__DEBUG_RENDER__) console.log('[DIAG created]', 't=',performance.now().toFixed(1), 'id=',__dbgId);
    inFlightFlipTimelines.push(flipTimeline);
    pinNewElRects();
  } else if(hasGsap()){
    const fresh = repaintBoardRects && performance.now() - (repaintBoardRects.at || 0) < 600;
    const fromRects = new Map(fresh ? repaintBoardRects : []); if(prevRects) prevRects.forEach((r, u)=> fromRects.set(String(u), r));
    repaintBoardRects = null;
    if(fromRects.size && !reducedMotion()) [rowEnemy, rowMine].forEach(row=>{ if(!row) return;
      row.querySelectorAll('.board-card[data-uid]').forEach(el=>{ const from = fromRects.get(String(el.getAttribute('data-uid'))); if(from) glideBoardCardFrom(el, from); }); });
  } else {
    [rowEnemy, rowMine].forEach(row=>{
      if(!row) return;
      row.querySelectorAll('.board-card[data-uid]').forEach(el=>{
        const prev = prevRects.get(el.getAttribute('data-uid'));
        if(!prev) return;
        const next = el.getBoundingClientRect();
        const dx = prev.left - next.left, dy = prev.top - next.top;
        if(Math.abs(dx)<1 && Math.abs(dy)<1) return;
        el.style.transition = 'none';
        el.style.transform = `translate(${dx}px,${dy}px)`;
        void el.offsetWidth;
        el.classList.add('board-slide');
        el.style.transform = '';
        el.addEventListener('transitionend', function te(){ el.classList.remove('board-slide'); el.style.transition=''; el.removeEventListener('transitionend', te); }, {once:true});
      });
    });
  }
  if(hasGsap()){
    const newEls = newBoardEls;
    if(newEls.length){
      const spawnUids = (opts.attackSpawnLandingUids||[]).map(String);
      const defs = getCardDefs();
      let earthquakeFired = false;
      newEls.forEach(el=>{
        if(earthquakeFired) return;
        const def = defs[el.getAttribute('data-defid')];
        const alreadyReady = !el.querySelector('.waitbadge');
        if(def && alreadyReady && ((def.health||0)>20 || (def.attack||0)>10)){
          earthquakeFired = true;
          playEarthquake();
        }
      });
      newEls.forEach((el, i)=>{
        const uid = el.getAttribute('data-uid');
        enteringUids.add(uid);
        el.classList.add('is-entering');
        let fromVars = {opacity:0, scale:.4, y:-52, rotate:-10};
        let isHandPlay = false, handFlight = null;
        let spawnPeakVars = null, broodHop = null;
        let origin = pendingEntranceOrigins.get(String(uid));
        if(origin && origin.lazyFrom != null){ const o2 = resolveLazyOrigin(origin); if(!o2) pendingEntranceOrigins.delete(String(uid)); origin = o2; }
        if(origin && origin.kind === 'brood'){ const fr = el.getBoundingClientRect(); broodHop = {a: {x: origin.x, y: origin.y}, b: {x: fr.left + fr.width/2, y: fr.top + fr.height/2}, n: origin.n || 0};
          fromVars = {opacity:0, scale:.3, x:0, y:0, rotate:0}; pendingEntranceOrigins.delete(String(uid)); origin = null; }
        let riseUp = false;
        if(origin && origin.kind === 'rise'){ riseUp = true; pendingEntranceOrigins.delete(String(uid)); origin = null; }
        if(origin){
          const fr = el.getBoundingClientRect();
          const bsc = el.offsetWidth > 0 && fr.width > 0 ? fr.width / el.offsetWidth : 1;
          const dx = (origin.x - (fr.left + fr.width/2)) / bsc;
          const dy = (origin.y - (fr.top + fr.height/2)) / bsc;
          if(origin.kind==='hand' && !origin.enemyHand) handFlight = origin;
          if(origin.kind==='hand'){
            isHandPlay = true;
            fromVars = {opacity:1, scale: origin.w && fr.width ? Math.max(.4, Math.min(1.2, origin.w / fr.width)) : .58, x:dx, y: (origin.rotate!=null || origin.fromTile) ? dy : Math.min(dy, -46), rotate: origin.rotate!=null ? origin.rotate : (Math.random()*22-11)};
            if(origin.enemyHand) fromVars.opacity = 0;
          } else {
            fromVars = {opacity:0, scale:.16, x:dx, y:dy, rotate:origin.rotate!=null?origin.rotate:-4};
            const jumpRotate = origin.rotate!=null ? origin.rotate : -4;
            spawnPeakVars = {opacity:1, scale:.85, x:dx*0.42, y:Math.min(dy, 0)*0.42 - 34, rotate:jumpRotate*0.35};
          }
          pendingEntranceOrigins.delete(String(uid));
        }
        const sharp = sharpBoard();
        const goTo = isHandPlay && playGoTo();
        const flightOk = !goTo && !!(handFlight && handFlightProxy(el, uid, handFlight));
        const entranceTl = gsap.timeline({
          delay: (isHandPlay && !(origin && origin.enemyHand)) ? 0 : i*(sharp ? 0.03 : 0.05),
          onComplete: ()=>{
            enteringUids.delete(uid);
            el.classList.remove('is-entering');
            if(enteringTimelines.get(uid)===entranceTl) enteringTimelines.delete(uid);
            if(spawnUids.includes(String(uid))) playBeeSpawnLanding(uid);
            else if(!flightOk && !goTo){ playLandingImpact(uid); if(isHandPlay) playHandSummonGlow(uid); }
            if(!flightOk) settleRestPose(el);
          },
        });
        entranceTl._byFlight = flightOk;
        if(riseUp){
          const calm = reducedMotion() || !fxAtLeast('low');
          if(calm) entranceTl.fromTo(el, {opacity:0, x:0, y:0, rotate:0, scale:1}, {opacity:1, duration:.2, ease:'none'});
          else{ const D = Math.max(.3, dur*0.8);
            entranceTl.set(el, {opacity:1, scale:1, rotate:0, x:0}, 0).call(()=> riseUpFx(el), null, 0)
              .fromTo(el, {y:34, clipPath:'inset(100% -45% -12% -45%)'}, {y:0, clipPath:'inset(-14% -45% -12% -45%)', duration:D, ease:'power2.out', clearProps:'clipPath'}, 0)
              .to(el, {scale:1.04, duration:.07, ease:'power1.out'}).to(el, {scale:1, duration:.16, ease:'back.out(3)'}); }
        } else if(flightOk){
          entranceTl.set(el, {opacity:1, x:0, y:0, rotate:0, scale:1}, 0).to({}, {duration: handFlightSec(!!handFlight.leader) + .25});
        } else if(goTo){
          entranceTl.to({}, {duration: .05});
        } else if(broodHop){
          const calm = reducedMotion() || !fxAtLeast('low');
          const landMs = calm ? 0 : ui14BroodEggHop(broodHop.a, broodHop.b, broodHop.n * 90);
          entranceTl.set(el, calm ? {opacity:0, scale:1, x:0, y:0, rotate:0} : fromVars, 0)
            .to(el, {opacity:1, scale:1.12, duration:.16, ease:'power2.out'}, landMs / 1000)
            .to(el, {scale:1, duration:.22, ease:'back.out(3)'});
          el.dataset.ui14Brood = '1';
        } else if(spawnPeakVars){
          const totalDur = Math.max(.2, dur*0.85);
          entranceTl
            .fromTo(el, fromVars, Object.assign({}, spawnPeakVars, {duration: totalDur*0.42, ease:'power2.out'}))
            .to(el, {opacity:1, scale:sharp ? 1.03 : 1.08, x:0, y:0, rotate:0, duration: totalDur*0.58, ease: sharp ? 'power3.in' : 'power1.in'})
            .to(el, {scale:1, duration:Math.max(.08, dur*(sharp ? 0.25 : 0.4)), ease: sharp ? 'power3.out' : 'back.out(3)'}, '>-0.02');
        } else if(isHandPlay){
          const handDur = Math.max(0.12, dur*0.62) * ((typeof fxLevel === 'function' && fxLevel() === 'low') ? 0.6 : 1);
          const enemyFade = !!(origin && origin.enemyHand);
          entranceTl
            .fromTo(el, fromVars, Object.assign({scale:sharp ? 1.04 : 1.08, x:0, y:0, rotate:0, duration:Math.max(.12, handDur*0.82), ease: sharp ? 'power4.in' : 'power2.in'}, enemyFade ? {} : {opacity:1}))
            .to(el, {scale:1, duration:Math.max(.07, handDur*(sharp ? 0.3 : 0.5)), ease: sharp ? 'power3.out' : 'back.out(4)'}, '>-0.02');
          if(enemyFade) entranceTl.to(el, {opacity:1, duration:Math.max(.08, handDur*0.4), ease:'power1.out'}, 0);
        } else {
          entranceTl
            .fromTo(el, fromVars, {opacity:1, scale:sharp ? 1.03 : 1.08, x:0, y:0, rotate:0, duration:Math.max(.14, dur*0.85), ease: sharp ? 'power3.in' : 'power2.in'})
            .to(el, {scale:1, duration:Math.max(.08, dur*(sharp ? 0.25 : 0.4)), ease: sharp ? 'power3.out' : 'back.out(3)'}, '>-0.02');
        }
        enteringTimelines.set(uid, entranceTl);
        entranceBorn.set(uid, {tl: entranceTl, at: performance.now(), el});
        if(origin){
          if(reducedMotion()) entranceTl.clear().fromTo(el, {opacity:0, x:0, y:0, rotate:0, scale:1}, {opacity:1, duration:.15, ease:'none'});
          { entranceTl.pause(); const b0 = entranceBorn.get(uid); if(b0) b0.at = performance.now() + 1500;
            armOnFrames(()=>{ if(enteringTimelines.get(uid) !== entranceTl) return; try{ entranceTl.play(0); }catch(e){} const b = entranceBorn.get(uid); if(b && b.tl === entranceTl) b.at = performance.now(); }); }
        }
      });
      if(!gsapFlip || skipFlip){
        gsap.delayedCall(dur, releaseNewElRects);
      }
    }
  } else {
    const defsForEq = getCardDefs();
    let earthquakeFiredFallback = false;
    [rowEnemy, rowMine].forEach(row=>{
      if(!row) return;
      row.querySelectorAll('.board-card[data-uid]').forEach(el=>{
        if(!newBoardEls.includes(el)) return;
        const def = defsForEq[el.getAttribute('data-defid')];
        const alreadyReady = !el.querySelector('.waitbadge');
        if(def && alreadyReady && !earthquakeFiredFallback && ((def.health||0)>20 || (def.attack||0)>10)){
          earthquakeFiredFallback = true;
          playEarthquake();
        }
      });
    });
  }
  const hadNewEntrants = newBoardEls.length>0;
  fitBattlefieldZoom();
  try{ fxHook('boardRendered', matchState); }catch(e){}
  try{ if(window.FX && FX.V && FX.V.hasteSync && fxLevel() !== 'none') FX.V.hasteSync(fxEnv()); }catch(e){}
  try{ ui14EyeFade(); setTimeout(ui14EyeFade, 120); setTimeout(ui14EyeFade, 900); }catch(e){}
  try{ syncTideScene(matchState); }catch(e){}
  try{ syncUnitLightPools(); }catch(e){}
  try{ evoSyncTargets(); }catch(e){}
  try{ fogSyncLayer(m); }catch(e){}
  return { hadNewEntrants };
}
function ui2SetRowSpan(m, rowsList, rowEls){
  const n = ui2UnitSpan(rowsList); if(m) m._ui2Span = n;
  (rowEls || []).forEach(el=>{ if(!el) return; const all = el.children.length, f = bfCapped(m) ? bfFramedCols(all) : all, cap = f < all, on = all > n; if(on || cap) el.style.setProperty('--row-n', String(cap ? Math.min(n, bfFramedCols(n + 2)) : n));   else el.style.removeProperty('--row-n'); el.classList.toggle('ui2-span', on); el.classList.toggle('zoom-cap', cap); });
}
function ui7IsHeld(c){ return !!c && HELD_STATUSES.some(k=> c[k] > 0); }
function bountyHoldingNow(){
  const m = matchState; if(!m || m.over || m.resolving) return false;
  return m.selectedUid!=null || !!(bwPressedCard && bwPressedCard.isConnected) || !!document.querySelector('#handStrip .card-tile.dragging, #leaderWidget.dragging, .hand-drag-ghost');
}
function trCrownHTML(c, d){ if(!c || !c.crowned) return '';
  const tip = TX('ui.crown-badge', {skills: grantText(kinglyOfApp((d && d.effects) || {}))});
  return `<span class="crown-badge" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">👑</span>`; }
function trSideMine(side){ try{ return !!matchState && side === matchState.sideOf(viewerHandPid(matchState)); }catch(e){ return true; } }
function trGoldPillId(side){ return 'hudGoldPill' + (trSideMine(side) ? '' : 'Enemy'); }
function eng19HandHeld(m, uid){ return !!(m && m.resolving && m._eng19HandHold && m._eng19HandHold.has(uid)); }
function dangerState(){ let st = null; try{ st = JSON.parse(localStorage.getItem(DANGER_STATE_KEY) || 'null'); }catch(e){} return (st && typeof st === 'object') ? st : {step: Math.max(0, DANGER_LADDER.indexOf(dangerFrom())), used: 0}; }
function eng23BrambleActsHTML(m){
  try{ if(!eng23ActsOn(m)) return ''; const pid = viewerHandPid(m), pl = m.players[pid]; if(!pl || !(pl.feed || pl.aimedBolt > 0)) return '';
    const mine = activePlayerId(m) === pid && !m.resolving, out = [];
    if(pl.feed){ const can = mine && m.engine.eng23CanFeed(pl);
      out.push(`<button type="button" class="btn small eng23-act eng23-feed" data-eng23-feed="1"${can ? '' : ' disabled'} title="${escapeAttr(TX('ui.eng23-feed-tip', {n: pl.feed.repair, a: pl.feed.attack, left: pl.feed.left}))}">🍖 ${escapeHtml(TX('ui.eng23-feed-name'))} <small>${pl.feed.left}/${pl.feed.feeds}</small></button>`); }
    if(pl.aimedBolt > 0){ const can = mine && m.engine.eng23CanAim(pl);
      out.push(`<button type="button" class="btn small eng23-act eng23-bolt" data-eng23-bolt="1"${can ? '' : ' disabled'} title="${escapeAttr(TX('ui.eng23-bolt-tip', {n: pl.aimedBolt}))}">🎯 ${escapeHtml(TX('ui.eng23-bolt-name'))} <small>${pl.aimedBoltUsed ? '0/1' : '1/1'}</small></button>`); }
    return out.length ? `<span class="eng23-acts" style="display:inline-flex;gap:4px;margin-left:6px;align-items:center">${out.join('')}</span>` : '';
  }catch(e){ return ''; } }
async function adminAutoWin(){
  const m = matchState; if(!m || m.over || m.resultDecided || !adminModeEnabled) return;
  if(m.resolving){ setTimeout(adminAutoWin, 300); return; }
  m.players[2].hq.shield = 0; m.players[2].hq.hp = 0; m.forcedWinner = 1; m.endReason = null;
  m.adminWin = true;
  if(m.dungeon) m.dungeon.wave = m.dungeon.waves.length - 1;
  await resolveRound({manual:true, run: ()=> true});
}
function dbgPhase(m){ return !m ? '' : m.over ? 'over' : m._upkeep ? 'upkeep' : m.resolving ? 'fight' : m._coachWait ? 'lesson' : m._committing ? 'commit' : 'turn'; }
function dbgLock(m){ const now = performance.now(); return !m ? null : {resolving: !!m.resolving, upkeep: !!m._upkeep, lesson: !!m._coachWait, awaitingPass: !!m.awaitingPass, autoBusy: !!m._autoBusy,
  committingMs: m._committing ? Math.round(now - (m._committingAt || now)) : 0, quietMs: m.resolving ? Math.round(now - (m._rrBeat || now)) : 0, step: m._replayIdx,
  prompt: [...document.querySelectorAll('.coach-tip, #npcPromptOverlay:not([hidden]), .dialogue-overlay:not([hidden]), .modal-overlay:not([hidden]), .vs-screen')].map(e=> e.id || String(e.className).slice(0, 60)).slice(0, 4)}; }
function battle1Finishing(m, on){ if(!!m.finishing === on) return; if(on){ m._finishSpeed = m.speedMult; m.speedMult = 20; } else m.speedMult = m._finishSpeed; m.finishing = on; syncFightTimeScale(m); }
function isMagicDef(d){ return !!(d && ((d.effects && d.effects.magic) || d.dmgType === 'magic')); }
function eng21InspPip(c){ const n = c.inspTokens||0; return `<span class="abadge inspired eng21-insp" title="${escapeAttr(TX('ui.eng21-insp-tip', {n, atk: c.inspired != null ? c.inspired : n  }))}" aria-label="${escapeAttr(TX('ui.eng21-insp-tip', {n, atk: c.inspired != null ? c.inspired : n  }))}">📯${n}</span>`; }
function pl2StatSnap(rows){
  const out = new Map();
  try{ rows.forEach(row=>{ if(!row) return; row.querySelectorAll('.board-card[data-uid]').forEach(el=>{ const a = el.querySelector('.stats .atk'), h = el.querySelector('.stats .hp');
    out.set(el.getAttribute('data-uid'), {atk: pl2StatNum(a), hp: pl2StatNum(h)}); }); }); }catch(e){}
  return out;
}
function impactDust(el){
  if(!el || !hasGsap() || !fxAtLeast('low')) return;
  const r = el.getBoundingClientRect();
  const d = document.createElement('span'); d.className = 'impact-dust'; d.setAttribute('aria-hidden','true');
  d.style.cssText = `left:${r.left + r.width/2}px; top:${r.bottom - 6}px; width:${r.width*1.1}px;`;
  document.body.appendChild(fxShown(d));
  gsap.fromTo(d, {scaleX:.4, opacity:.75}, {scaleX:1.5, opacity:0, duration:.55, ease:'power2.out', onComplete:()=> d.remove()});
}
function deckShuffleVfx(decks, o){
  o = o || {}; let played = false;
  decks.forEach((deck, n)=>{
    if(!deck || !hasGsap()) return;
    const N = o.quiet ? 4 : 6, cards = Array.from({length:N}, (_, i)=>{ const h = document.createElement('div'); h.className = 'shuffle-half'; h.setAttribute('aria-hidden','true'); h.style.zIndex = String(2 + i); deck.appendChild(h); return h; });
    const w = deck.getBoundingClientRect().width || 80, out = o.quiet ? Math.min(22, w * 0.3) : Math.min(34, w * 0.42), fan = o.quiet ? 2 : 4;
    const side = i=> (i % 2 === 0 ? -1 : 1);
    const tl = gsap.timeline({delay:n*0.12, onComplete:()=> cards.forEach(h=> h.remove())});
    tl.to(cards, {x:(i)=> side(i) * (out + Math.floor(i/2) * 2), y:(i)=> -Math.floor(i/2) * 2, rotation:(i)=> side(i) * (fan + Math.floor(i/2)), duration:.26, ease:'power2.out'});
    tl.to(cards, {x:0, y:0, rotation:0, duration:.16, ease:'power2.in', stagger:{each:.07, from:'end'}}, '+=.05');
    tl.to(deck, {y:-2, duration:.07, yoyo:true, repeat:1, ease:'power1.out', clearProps:'y'});
    if(!played){ played = true; try{ SoundKit.riffle(); if(!o.quiet) setTimeout(()=>{ try{ SoundKit.riffle(); }catch(e){} }, 300); }catch(e){} }
  });
}
function ui14SyncFumes(m){
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  let g = bf.querySelector(':scope > .ui14-fumes');
  if(!m || !ui14FumesOn(m) || !fxAtLeast('low')){ if(g) g.remove(); return; }
  if(!g){ g = document.createElement('div'); g.className = 'ui14-fumes'; g.setAttribute('aria-hidden', 'true'); g.innerHTML = '<i></i><i></i><i></i>'; bf.prepend(g);
    if(m._ui14FumesIn && !m.resolving){ g.classList.add('no-tr', 'is-in'); requestAnimationFrame(()=> g.classList.remove('no-tr')); return; } }
  const want = !m.resolving;
  if(want && !g.classList.contains('is-in')){ void g.offsetWidth; requestAnimationFrame(()=> g.classList.add('is-in')); }
  else if(!want) g.classList.remove('is-in');
  m._ui14FumesIn = want;
}
function fieldEffectOf(m){
  if(!m || m.mode==='tutorial' || !m.engine || !m.engine.getField) return null;
  if(!m._fieldInit){
    m._fieldInit = true;
    const mapId = m.conquestNode && m.conquestNode.mapId;
    const kind = mapId && typeof ShaderM !== 'undefined' && ShaderM.MAP_KIND ? ShaderM.MAP_KIND[mapId] : null;
    let off = false; try{ const nd = m.conquestNode && findConquestNode(mapId, m.conquestNode.nodeId).node; off = !!(nd && nd.rules && nd.rules.field === 'none'); }catch(e){}
    if(kind === 5 && !off && !m.engine.getField()) m.engine.setField('frozen', null, 'map');
  }
  const f = m.engine.getField(); return f ? f.id : null;
}
function isTideDefApp(d){ const e = d && d.effects; return !!(e && (e.tide || e.swimmer)); }
function tidePillHTML(m){
  const t = m && m.engine && m.engine.getTide && m.mode !== 'tutorial' && m.mode !== 'liveRanked' && m.engine.getTide();
  if(!t || !matchHasTide(m)) return '';
  const high = t==='high', flow = t==='flow', name = high ? _t('High Tide') : flow ? _t('Flood') : _t('Ebb');
  const te = tideEvadeLive(m);
  return bfPillHTML('tide-' + t + (te ? ' tide-evade' : ''), high ? '<span class="sym-stack">🌊<i>🌊</i></span>' : flow ? '🌊' : '', name, high ? '' : name, pillTipHTML(name, te ? [TIDE_PILL_TIP, TIDE_EVADE_TIP] : [TIDE_PILL_TIP]), 'Tide: ' + (high ? 'High Tide' : flow ? 'Flood' : 'Ebb') + (te ? '. ' + TIDE_EVADE_TIP : ''), 'bf:tide', 'tide');
}
function matchFieldCondRows(m, fr){
  let rows = fieldConditionRows(fr || {}, fr && fr.fieldKinds ? matchFieldKindDefs(m) : null);
  if(m && m.arenaRuleset && !m.conquestNode && !m.raidFieldRules) rows = rows.concat(arenaExtraRows(m.arenaRuleset));
  if(matchFieldUnrevealed(m)) rows = rows.filter(r=> r.key !== 'misty');
  rows.forEach(r=>{ if(r.key === 'misty' && mistHidesMoon(m)){ r.text = MISTY_TEXT + ' ' + MISTY_MOON_TEXT; r.short = MISTY_SHORT + ', no moon'; } });
  rows.forEach(r=>{ if(r.selfish) boonRowWithCount(r, boonCountOfMatch(m)); });
  return rows;
}
function tideRiseTilt(){ return Math.round((Math.random()*2 - 1)*TIDE_RISE_TILT_MAX*10)/10; }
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
function guidedStepsFor(m){ const st = Math.min(2, (m && m.tutorialStage) || 1); return GUIDED_STEPS.filter(g=> (g.stage||1) === st); }
function resetTutorials(all){
  if(all) coachSeen.clear(); else basicTutorialTipIds().forEach(id=> coachSeen.delete(id));
  try{ localStorage.setItem(COACH_SEEN_KEY, JSON.stringify([...coachSeen])); }catch(e){}
  try{ const f = loadDialogueFlags(); Object.keys(f).forEach(k=>{ if(all ? /^lesson:/.test(k) : k === LUMBER_LESSON_FLAG) f[k] = false; });
   localStorage.setItem(DIALOGUE_FLAGS_KEY, JSON.stringify(f)); }catch(e){}
  if(all) try{ localStorage.removeItem(LUMBER_NUDGE_KEY); }catch(e){}
}
function cos2MapFights(n, kinds){
  const id = mapIdAt(n), p = loadConquestProgress();
  return CONQUEST_MAPS.filter(m=> m.id === id || m.parent === id).reduce((t, m)=> t + m.nodes.filter(x=> x.kind !== 'tutorial' && (!kinds || kinds.includes(baseKind(x.kind || 'skirmish'))) && p.completed.includes(conquestNodeId(m.id, x.key))).length, 0);
}
function econ4WireShelf(body, redraw){
  body.querySelectorAll('[data-econ4-id]').forEach(b=> b.addEventListener('click', ()=>{
    const id = b.dataset.econ4Id, it = COS.item(id); if(!it) return;
    if(COS.isOwned(id)){ COS.wear(cos2SlotFor(it, cos2Ctx()), id); COS.markSeen([id]); cos2SyncAvatar(); try{ livePushProgress(false); }catch(e){} econ4Pend = null; redraw(); const w = body.querySelector(`[data-econ4-id="${CSS.escape(id)}"]`); if(w) w.focus({preventScroll: true}); return; }
    if(b.getAttribute('aria-disabled') === 'true'){ try{ showToast(TX('ui.econ4-need', {n: it.source.price - econ4Laurels()}), 'warn'); }catch(e){} return; }
    if(econ4Pend !== id){ econ4Pend = id; redraw(); const t = body.querySelector(`[data-econ4-id="${CSS.escape(id)}"]`); if(t) t.focus({preventScroll: true}); return; }
    econ4Pend = null; requireSignIn('to buy from the Laurel shelf', ()=>{ econ4Buy(id); redraw(); }); })); }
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
function lethalDeathFollows(events, i){
  const ev = events[i]; if(!ev || ev.targetUid == null) return false;
  for(let j = i + 1; j < Math.min(events.length, i + 7); j++){ const e = events[j]; if(!e) continue;
    if(e.type === 'death') { if(String(e.uid) === String(ev.targetUid)) return true; continue; }
    if(e.type === 'hit' || e.type === 'hitHQ' || e.type === 'evaded' || e.type === 'sweepWhiff' || e.type === 'blindMiss' || e.type === 'spawn' || e.type === 'collapseIn' || e.type === 'tipsySwing' || e.type === 'arrow' || e.type === 'bolt') return false; }
  return false;
}
function eggCardRewardNote(){
  let where = '';
  try{ if(!featureUnlocked('nest')){ const sp = FEATURE_SPOTS.find(x=> x.key === 'nest'), mp = sp && CONQUEST_MAPS.find(x=> x.id === sp.map);
    where = ' ' + TX('results.egg-nest-on-map', {n: sp ? sp.mapNumber : 4, where: mp ? ` (${mp.name})` : ''}); } }catch(e){}
  return TX('results.egg-card-hatch') + where;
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
function allyPlayFx(uid, opts){
  opts = opts || {}; if(uid == null || typeof document === 'undefined') return;
  try{ window.__bwAllyPlays = (window.__bwAllyPlays || 0) + 1; window.__bwAllyPlayLast = {uid, mode: opts.mode || 'raid', row: opts.row || 0, name: opts.name || '', at: Date.now()}; }catch(e){}
  const lvl = (typeof fxLevel === 'function') ? fxLevel() : 'high'; if(lvl === 'none') return;
  const t0 = Date.now();
  const go = ()=>{
    const el = boardCardEl(uid);
    if(!el){ if(Date.now() - t0 < 3000) return requestAnimationFrame(go); return; }
    if(reducedMotion() || lvl === 'low' || !hasGsap()){
      const t = el.querySelector('.card-tile') || el; t.style.transition = 'opacity .22s ease-out'; t.style.opacity = '0';
      requestAnimationFrame(()=> requestAnimationFrame(()=>{ t.style.opacity = ''; setTimeout(()=>{ t.style.transition = ''; }, 260); })); return; }
    let from = opts.from;
    if(!from){ const row = el.closest('.reserve-row') || el.closest('.board-row'), lab = row && row.querySelector('.reserve-label'), rr = (lab || row || el).getBoundingClientRect(), er = el.getBoundingClientRect();
      from = {x: (lab ? rr.left + rr.width / 2 : rr.left) - er.width * 0.25, y: (row ? row.getBoundingClientRect().bottom : er.bottom) + er.height * 0.55}; }
    const tile = el.querySelector('.card-tile'), w = tile ? tile.getBoundingClientRect().width * 0.6 : 0;
    el.style.visibility = 'hidden';
    handFlightsLive.add(String(uid));
    try{ allyHandFan(from, w || 40); }catch(e){}
    setTimeout(()=>{ handFlightsLive.delete(String(uid)); const c = boardCardEl(uid) || el;
      if(!handFlightProxy(c, uid, {x: from.x, y: from.y - 18, kind:'hand', w: w || null, rotate: -8, fadeIn: 0.45, ally: true, flip: true, trail: true, dust: true})) c.style.visibility = ''; }, ALLY_PLAY_RISE_MS);
  };
  requestAnimationFrame(go);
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
function fx9ZzzSync(tile, on){
  if(!tile) return; const z = tile.querySelector(':scope > .fx9-zzz:not(.is-waking)');
  if(on){ if(!z) tile.insertAdjacentHTML('beforeend', FX9_ZZZ_HTML); return; }
  if(z){ z.classList.add('is-waking'); setTimeout(()=> z.remove(), 500); }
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
function reducedMotion(){ return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
function dnFloat(el, dmg, o){
  if(!el) return; o = o || {};
  const p = dmgFloatParts(dmg, o.type, !!o.crit, o.mods, !!o.blocked, o.glyph);
  const cls = ((o.cls != null && !(p.cls === 'blocked' || /\bcrit\b/.test(p.cls)) ? o.cls : p.cls) + (o.addCls ? ' ' + o.addCls : '')).trim();
  const onCard = !!(el.closest && el.closest('.board-card, .card-tile, .fx-float-host'));
  floatText(el, p.text, cls, {post: p.post, postKey: p.mod, fit: o.fit != null ? !!o.fit : onCard, noIcon: true, critEl: p.critEl, heavy: !cls && (dmg||0) >= 8, slam: o.slam});
  if(!o.silent) dnMarkSound(el, dnMarkSoundKey(o.mods, !!o.blocked, dmg));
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
function bossGimmickDefOf(id){ try{ return (typeof BOSS_GIMMICKS !== 'undefined' && BOSS_GIMMICKS[id]) || null; }catch(e){ return null; } }
function vfx5EnvLive(ev){
  const m = matchState; if(!m || !ev || m.mode === 'tutorial') return; const k = fieldTickRowKey(ev, matchFieldRules(m) || {}); if(!k || !(VFX5_LIVE.has(k) || (/^fk-/.test(k) && (ev.hook === 'spawn' || (ev.type !== 'fieldTick' && ev.uid != null))))) return;
  const lit = m._vfx5Lit || (m._vfx5Lit = {}), now = performance.now(); if(lit[k] && now - lit[k] < 600) return; lit[k] = now;
  envCardsFire([ev], m);
}
function hideUpkeepChip(){ document.querySelectorAll('#upkeepChip, .upkeep-chip').forEach(e=> e.remove()); }
function fix3WrapSproutPop(){ try{ const C = window.FX && FX.C; if(!C || !C.sproutPop || C._fix3Sprout) return !!(C && C._fix3Sprout); const o = C.sproutPop;
  C.sproutPop = function(el, opts){ const p = el && el.isConnected ? fix3StandIn(el) : null; return o.call(this, p || el, opts); }; C._fix3Sprout = true; return true; }catch(e){ return false; } }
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
  if(ev.type === 'spawn' && ev.cause !== 'shieldCall' && ev.kind !== 'bloom'   && ev.kind !== 'bulwark'   && ev.kind !== 'brood'   && !(ev.fossil && fx1206Draws())   && !(window.FX && FX.C && FX.C.ownsSpawn && FX.C.ownsSpawn(ev)) && !(window.FX && FX.V && FX.V.owns && FX.V.owns(ev))  ){ const uids = (ev.uids || (ev.placements||[]).map(p=> p.uid) || []).slice(0, 4);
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
function eq2Snap(c){ c = c || {}; const p = c.parasite; return {diveAloft: c.diveAloft != null ? c.diveAloft : null, diveMode: c.diveMode || null  , equipment: c.equipment || null, equipOn: !!c.equipOn, equipDur: c.equipDur != null ? c.equipDur : null, equipLives: c.equipLives != null ? c.equipLives : null  , tempHpR: c.tempHpR || 0, baseHp: c.baseHp != null ? c.baseHp : null,
  parasite: p ? {uid: p.uid, defId: p.defId, atk: p.atk || 0, hp: p.hp || 0, maxHp: p.maxHp || 0, wait: p.wait || 0} : null}; }
function en7Tile(el){ return el ? el.querySelector('.card-tile') : null; }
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
function en2Local(el){ const s = (el && el.closest && el.closest('#battlefieldInner') && typeof battlefieldScale === 'number' && battlefieldScale > 0) ? bfEffScale() : 1; return s; }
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
function en3PatchGuardPull(){ try{ if(!(window.FX && FX.A && FX.A.guardPull) || FX.A.__en3) return; FX.A.__en3 = true;
  FX.A.guardPull = function(att, guard){ if(!guard || !hasGsap() || reducedMotion()) return Promise.resolve();
    const b = en2Ctr(guard), a = att ? en2Ctr(att) : {x:b.x, y:b.y - 140}, fy = b.y + (a.y < b.y ? -1 : 1) * b.h * .42, sh = en2Layer('🛡️', 'en3-guard-shield');
    gsap.set(sh, {x:b.x - b.w*.9, y:fy, xPercent:-50, yPercent:-50, opacity:0, rotation:-30});
    gsap.timeline({onComplete:()=> sh.remove()}).to(sh, {x:b.x, opacity:1, rotation:0, duration:.22, ease:'back.out(1.8)'}).add(()=> en2Ring(b.x, fy, 64)).to(sh, {opacity:0, y:'+=6', duration:.3, delay:.35});
    return new Promise(r=> setTimeout(r, 900)); }; }catch(e){} }
function en5CanopyVfx(ev){
  setTimeout(()=>{ const el = boardCardEl(ev.targetUid); if(!el) return; try{ tintPulse(el, 'en5-canopy-pulse'); }catch(e){}
    if(!hasGsap() || reducedMotion() || !fxAtLeast('low')) return; const c = en2Ctr(el);
    for(let i = 0; i < 5; i++){ const lf = en2Layer(i % 2 ? '🍃' : '🌿', 'en5-canopy-leaf'), ang = -150 + i * 30, r = c.w * .55;
      gsap.set(lf, {x:c.x + Math.cos(ang * Math.PI / 180) * r * .3, y:c.y - c.h * .35, xPercent:-50, yPercent:-50, scale:.5, opacity:0, rotation:ang});
      gsap.timeline({delay:i * .03, onComplete:()=> lf.remove()}).to(lf, {opacity:1, scale:1, duration:.08})
        .to(lf, {x:c.x + Math.cos(ang * Math.PI / 180) * r, y:c.y + Math.sin(ang * Math.PI / 180) * r * .5 + c.h * .2, rotation:ang + 90, duration:.5, ease:'sine.out'}).to(lf, {opacity:0, duration:.2}); } }, en4ImpactMs());
}
function fx1206Pip(el, kind){ if(!el || !el.querySelector) return null; for(const k of FX1206[kind].sk){ const p = el.querySelector(k[0] === '.' ? k : `[data-sk="${k}"]`); if(p) return p.closest('.abadge') || p; } return null; }
function fx1206At(el, pip){ const t = pip || (el && el.querySelector && (el.querySelector('.badges:not(.only-bounty)') || el.querySelector('.card-tile'))) || el, r = t && t.getBoundingClientRect ? t.getBoundingClientRect() : null;
  return r && r.width ? {x:r.left + r.width/2, y:r.top + r.height/2, w:r.width, h:r.height} : null; }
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
function vfxdVfx(ev){
  if(!ev || VFXD_SEEN.has(ev)) return; VFXD_SEEN.add(ev); if(!vfxdT.t && matchState && !matchState.over) vfxdT.t = setTimeout(vfxdTick, 1500);
  const T = ev.type;
  if((T === 'hit' || T === 'hitHQ' || T === 'evaded') && ev.ranged && FX1206_SEEN.has(ev)) vfxdStreak(T === 'hitHQ' ? hqTileEl(ev.targetSide) : boardCardEl(ev.targetUid), eighthHitAtMs(ev));
  else if((T === 'stone' || T === 'metal') && ev.bonus > 0) vfxdOre(ev);
}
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
function wireRecentOpponents(){
  const list = loadRecentOpponents();
  const load = i=>{ const o = list[i]; if(!o) return false; simDecks.A = Object.assign({}, myDeckCounts); simDecks.B = Object.assign({}, o.deck); simAnyDeckSize = true; return true; };
  document.querySelectorAll('[data-ro-load]').forEach(b=> b.onclick = ()=>{ if(load(+b.dataset.roLoad)){ renderSim(); showToast(TX('toast.loaded-your-deck-as-a-their'), 'ok'); } });
  document.querySelectorAll('[data-ro-sim]').forEach(b=> b.onclick = ()=>{ if(!load(+b.dataset.roSim)) return; renderSim(); const n = document.getElementById('nInput'); if(n) n.value = 1000; runSimulation(); });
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
function statSpan(text, cls){ return `<span class="${cls}">${text}</span>`; }
function forgeCopyTreatment(c){
  const parts = [];
  if(c && c.shiny) parts.push('✦ ' + TX('ui.nf-copy-shiny'));
  if(c && c.foil){ let st = null; try{ st = REFINE_LADDER[copyRefineRank(c)] || REFINE_LADDER[1]; }catch(e){} parts.push('✨ ' + _t((st && st.label) || 'Foil')); }
  if(c && c.skin) parts.push('🎨 ' + TX('ui.ux-copy-alt-art'));
  { let g = null; try{ g = c && c.uid && typeof socketGemByUid === 'function' ? socketGemByUid(c.uid) : null; }catch(e){} const k = g && socketKind(g); if(k) parts.push(k.icon + ' ' + TX('ui.h1-gem-' + k.id)); }
  return parts.length ? parts.join(' · ') : TX('ui.nf-copy-plain');
}
function forgeCountBadgeHTML(id){
  const n = ((typeof myCardCopies !== 'undefined' && myCardCopies[id]) || []).length; if(!n) return '';
  const tip = TX('ui.ux-copy-count-tip', {n, list: forgeCopyBreakdown(id)});
  return `<span class="ux-copy-count${n > 1 ? ' is-many' : ''}" data-ux-count="${escapeAttr(id)}" tabindex="0" role="note" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">×${n}</span>`;
}
function scaleTrailFinaleSoon(){
  if(scaleTrailFinaleTimer || typeof document === 'undefined') return;
  const tick = ()=>{ scaleTrailFinaleTimer = null; if(!scaleTrailClaimable()) return;
    if(!scaleTrailScreenFree()){ scaleTrailFinaleTimer = setTimeout(tick, 1000); return; }
    playDialogue('scale_trail_finale', {expand:true, force:true, onDone: ()=>{ const res = claimScaleTrailFinale(); if(res) showScaleTrailReward(res); }}); };
  scaleTrailFinaleTimer = setTimeout(tick, 2500);
}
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
function ticketedDungeonDropChance(kind){ return Math.min(DROP_CHANCE_CAP, Math.round(DROP_CHANCE_PER_ENERGY * fightDropEnergy(kind) * 10000) / 10000); }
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
function cobbleWhyNot(L, id, uid){
  if(levelGateNeed((L||0) + 1)) return cobbleSay('gate');
  if(forgeTierFor(id, (L||0) + 1)) return cobbleSay('tier');
  const c = levelUpCost(L, id, uid);
  if((myCurrencies.dust||0) < c.dust) return cobbleSay('dust');
  if((myCurrencies.gold||0) < c.gold) return cobbleSay('gold');
  if(Object.entries(c.mats||{}).some(([m, n])=> ownedCount(m) < n)) return cobbleSay('mats');
}
function homeNextFight(){
  try{
    const p = loadConquestProgress();
    for(const map of mainConquestMaps()){ if(!isMapUnlocked(map, p)) continue;
      const vis = map.nodes.map((n, k)=> ({n, k})).filter(x=> x.n.kind !== 'tutorial' && isNodeVisible(map, x.n, x.k, p));
      const at = vis.findIndex(x=> !p.completed.includes(conquestNodeId(map.id, x.n.key)));
      if(at >= 0){ const all = map.nodes.filter(n=> n.kind !== 'tutorial'), from = all.indexOf(vis[at].n);
        return {map, node: vis[at].n, stops: all.slice(from, from + 4).map(n=> vis.some(x=> x.n === n) ? n : {hidden: true}), done: at}; } }
  }catch(e){}
  return null;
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
function homeSceneHTML(){
  return `<div class="home-scene" aria-hidden="true">
    <div class="hs-layer hs-back" data-depth="0.015"></div>
    ${HOME_OTTER_ART ? `<img class="hs-layer hs-otter" data-depth="0.05" src="${HOME_OTTER_ART}" alt="">` : ''}
    ${HOME_BIRD_ART ? `<img class="hs-layer hs-bird" data-depth="0.08" src="${HOME_BIRD_ART}" alt="">` : ''}
    <div class="hs-shade"></div><div class="hs-spot"></div>
  </div>`;
}
function loadItems(){
  let o = null; try{ o = JSON.parse(localStorage.getItem(ITEMS_KEY)||'null'); }catch(e){}
  if(!o || typeof o !== 'object') o = {counts:{}, day:null};
  o.counts = o.counts || {};
  if(featureUnlockedSafe('fieldkit') && o.day == null){ Object.entries(ITEM_REFILL).forEach(([id, n])=>{ o.counts[id] = Math.min(ITEM_CAP, (o.counts[id]||0) + 2*n); }); o.day = 'starter'; saveItems(o); }
  return o;
}
function addRenameTickets(n){ const v = Math.max(0, Math.min(RENAME_TICKET_CAP, renameTickets() + n)); try{ localStorage.setItem(RENAME_TICKET_KEY, String(v)); }catch(e){} return v; }
function raidTicketAffordable(){ return (myCurrencies.gold||0) >= RAID_TICKET_ITEM_COST.gold && (myCurrencies.gems||0) >= RAID_TICKET_ITEM_COST.gems; }
function raidTicketItems(){ try{ return Math.max(0, Math.floor(Number(localStorage.getItem(RAID_TICKET_ITEM_KEY)) || 0)); }catch(e){ return 0; } }
function shopRaidTicketSoldDay(){ try{ return Number(localStorage.getItem(RAID_TICKET_SHOP_KEY)); }catch(e){ return NaN; } }
function loadInvSeen(){ try{ const o = JSON.parse(localStorage.getItem(INV_SEEN_KEY) || '{}'); return (o && typeof o === 'object') ? o : {}; }catch(e){ return {}; } }
function wildpathsOpen(){
  try{ const m20 = mainConquestMaps()[WILDPATH_FROM_MAP - 1]; if(!m20) return false; const key = mapRewardNodeKey(m20);
    return !!key && (loadConquestProgress().completed || []).includes(conquestNodeId(m20.id, key)); }catch(e){ return false; }
}
function armDeckDelete(btn, id, after, before){
  const label = btn.innerHTML;
  btn.addEventListener('click', ()=>{ if(myDecks.length <= 1){ showToast(TX('ui.ui51-deck-delete-only'), 'warn'); return; }
    if(!btn.dataset.armed){ btn.dataset.armed = '1'; btn.textContent = TX('ui.ui51-deck-delete-again'); setTimeout(()=>{ if(btn.isConnected){ delete btn.dataset.armed; btn.innerHTML = label; } }, 4000); return; }
    const d = myDecks.find(x=> x.id === id), name = d ? d.name : ''; if(before) before();
    if(deleteDeck(id)){ showToast(TX('ui.ui51-deck-deleted', {name}), 'ok'); after(); } });
}
function advancedPacksOpen(){ return []; }
function shopCurrencyRowInnerHTML(){
  return ['gold','gems'].map(k=> currencyPillHTML(k, 'forge-cur-'+k)).join('');
}
function shopBreadSold(){ try{ return localStorage.getItem(SHOP_BREAD_KEY) === '1'; }catch(e){ return false; } }
function nav4Of(tab){
  if(tab === 'play') return ['arena', 'practice', 'autobattle', 'sandbox'].includes(playSubTab) ? 'arena' : ['raid', 'dungeons'].includes(playSubTab) ? 'dungeons' : playSubTab === 'expedition' ? 'expedition'   : 'map';
  if(tab === 'codex') return codexSubTab === 'forge' ? 'camp' : 'codex';
  if(tab === 'trail') return 'map';
  if(['deck', 'nest', 'stomp', 'inventory', 'paths', 'promotion', 'village'].includes(tab)) return 'camp';
  if(['shop', 'market'].includes(tab)) return 'shops';
  if(['profile', 'achievements', 'friends', 'ranking', 'guild'].includes(tab)) return 'profile';
  return tab;
}
function handCentre(again){
  const root = document.documentElement, g = handBox(); handBoxC = null; if(!g) return;
  const same = el=>{ if(!el || !el.getClientRects().length) return null; const q = el.getBoundingClientRect(); return q.top < g.strip.b && q.bottom > g.strip.t ? q : null; };
  const pass = same(document.getElementById('n3fPass')), limit = pass && pass.left > g.bfC ? pass.left - 6 : root.clientWidth - 4;
  let left = 4; document.querySelectorAll('.bottom-play-row > :is(.match-castle-tile, #deckWidgetBottom, .graveyard-pile)').forEach(el=>{ const q = same(el); if(q && q.right < g.bfC) left = Math.max(left, q.right + 6); });
  const own = document.querySelectorAll('#handStrip > .card-tile'), need = own.length ? own.length * (own[0].offsetWidth + 6) + (g.r - g.l - g.cardsW) : 0,
    room = Math.max(2 * Math.min(g.bfC - left, limit - g.bfC), Math.min(limit - left, need)) - (g.r - g.l - g.cardsW) - 2, rv = Math.floor(Math.max(120, innerWidth < 900 ? Math.min(room, g.strip.r - g.strip.l - g.pad) : room)) + 'px';
  if(root.style.getPropertyValue('--hand-room') !== rv){ root.style.setProperty('--hand-room', rv); if(!again) return handCentre(true); }
  const dx = Math.round(Math.max(left - g.l, Math.min(limit - g.r, g.bfC - (g.l + g.r) / 2))) + 'px';
  if(root.style.getPropertyValue('--hand-dx') !== dx) root.style.setProperty('--hand-dx', dx);
}
function guaranteedMap1Egg(node, mapId, firstClear){
  if(!firstClear || !node || node.key !== EGG_MAP1_NODE || mapId !== mapIdAt(1) || baseKind(node.kind || 'skirmish') !== 'skirmish') return null;
  if(loadDialogueFlags()['egg:map1']) return null;
  setDialogueFlag('egg:map1', true); const kind = eggKindForNode(node); grantEgg(kind, node.key); return kind;
}
function grantEggCardFor(kind){ const id = 'egg-' + (EGG_KINDS[kind] ? kind : 'woodland'); try{ if(!getCardDefs()[id] || myUnlockedCardIds.has(id)) return false; unlockCardForPlayer(id, 'nest'); try{ showToast(TX('toast.new-card-it-cracks-open-on', {v1: getCardDefs()[id].name, v2: eggKindLabel(getCardDefs()[id])}), 'ok'); }catch(e){} return true; }catch(e){ return false; } }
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
function holoClass(d){
  const i = RARITY_TIER_BANDS.indexOf((d && d.rarity) || 'common');
  return 'is-holo ' + (i >= 11 ? 'holo-cosmos holo-starlight' : (i >= 4 && i <= 6) ? 'holo-pearl' : 'holo-rainbow');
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
function loadFactionPacks(){ const out = {}; try{ const o = JSON.parse(localStorage.getItem(FACTION_PACKS_KEY) || '{}'); Object.keys(FACTION_PACKS).forEach(k=> out[k] = Math.max(0, (o[k]|0))); }catch(e){ Object.keys(FACTION_PACKS).forEach(k=> out[k] = 0); } return out; }
function openStashedPacks(){
  const names = [], defs = getCardDefs(); let n = 0;
  const fpInv = loadFactionPacks(), had = Object.values(fpInv).some(k=> k > 0) || Object.values(loadFreePacks()).some(k=> (k|0) > 0);
  if(!had) return 0;
  Object.keys(fpInv).forEach(id=>{ let k = fpInv[id]|0; while(k > 0){ const c = creditFactionPack(id); if(!c) break; k--; n++; c.o.results.forEach(r=> names.push(r.id)); } fpInv[id] = k; });
  saveFactionPacks(fpInv);
  const frInv = loadFreePacks();
  Object.keys(frInv).forEach(id=>{ let k = frInv[id]|0; while(k > 0){ const c = creditFreePack(id); if(!c) break; k--; n++; c.o.results.forEach(r=> names.push(r.id)); } frInv[id] = Math.max(0, k); });
  saveFreePacks(frInv);
  if(n){ const list = [...new Set(names)].map(id=> (defs[id]||{}).name).filter(Boolean), shown = list.slice(0, 6).join(', ') + (list.length > 6 ? ` and ${list.length - 6} more` : '');
    showToast(TX('toast.pack-you-had-waiting-opened', {n, s: n===1?'':'s', plural_were: n===1?'was':'were', shown}), 'ok'); }
  return n;
}
function factionTrackOnWin(node, isFirstClear){
  if(!isFirstClear || !node || node.kind === 'tutorial' || node.ambush) return [];
  const st = loadFactionPool(); st.wins = (st.wins|0) + 1; saveFactionPool(st);
  const k = Math.max(1, FACTION_REWARD_TRACK.everyWins|0); if(st.wins % k) return [];
  const id = factionReward(); return id ? [id] : [];
}
function loadFreePacks(){ try{ const o = JSON.parse(localStorage.getItem(FREE_PACKS_KEY)||'{}'); return (o && typeof o === 'object') ? o : {}; }catch(e){ return {}; } }
function creditFreePack(id){
  const pack = getShopPacks().find(p=> p.id === id); if(!pack || !packCardPool().length) return null;
  const o = purchasePackOnce(pack, true); if(!o) return null;
  saveCurrencies(); if(o.leveledId) saveCardLevels();
  try{ bumpQuestCounter('packsOpened', 1); }catch(e){}
  return {pack, o};
}
function holdPackForArmoury(ref){ try{ const a = JSON.parse(localStorage.getItem(HELD_PACKS_KEY) || '[]'); a.push(ref); localStorage.setItem(HELD_PACKS_KEY, JSON.stringify(a)); }catch(e){} }
function netErrorHTML(what, retryName, retryFn){
  if(!netErrorHTML.retry){
    netErrorHTML.retry = {};
    document.addEventListener('click', e=>{
      const b = e.target && e.target.closest ? e.target.closest('[data-net-retry]') : null; if(!b) return;
      const fn = netErrorHTML.retry[b.getAttribute('data-net-retry')]; if(!fn) return;
      b.disabled = true; b.textContent = TX('net.retrying');
      try{ fn(); }catch(err){ console.warn('retry', err); }
    });
  }
  if(retryName && retryFn) netErrorHTML.retry[retryName] = retryFn;
  return `<div class="empty-hint net-error" role="alert"><div>⚠️ ${escapeHtml(what)}</div>${retryName ? `<button type="button" class="btn small" data-net-retry="${escapeAttr(retryName)}" style="margin-top:8px">${escapeHtml(TX('net.retry'))}</button>` : ''}</div>`;
}
async function leaveGuild(){
  if(!sbClient || !cloudUserId) return {error: 'Not signed in.'};
  try{
    const { error } = await sbClient.from('guild_members').delete().eq('profile_id', cloudUserId);
    return error ? {error: netErrText(error)} : {ok:true};
  }catch(e){ return {error: netErrText(e)}; }
}
function res3CheckLevelTrack(){
  try{
    const L = playerLevelInfo().level; let st = res3LevelTrackState();
    if(!st){ st = {granted: L}; res3SaveLevelTrack(st); return; }
    if(L <= st.granted) return;
    const from = st.granted + 1; st.granted = L; res3SaveLevelTrack(st);
    let quiet = false; try{ quiet = dopa2On('levelGift') && dopaQ.length < 6; }catch(e){}
    const got = []; for(let n = from; n <= L; n++) res3LevelRewardsAt(n).forEach(k=>{ let ids; try{ ids = res3GrantLevelReward(k, n, quiet); }catch(e){} got.push({k, n, ids}); });
    try{ if(quiet) dopa2LevelGot(from, L, got); }catch(e){}
  }catch(e){}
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
function applyPendingMapReset(){
  let job = null; try{ job = JSON.parse(localStorage.getItem(PENDING_MAP_RESET_KEY) || 'null'); localStorage.removeItem(PENDING_MAP_RESET_KEY); }catch(e){}
  if(!job) return;
  try{
    saveTutorialDone(); saveTutorial2Done(); if(job.fac) localStorage.setItem('bramblewood_arena_faction', job.fac);
    try{ localStorage.setItem(NAME_CHOSEN_KEY, '1'); }catch(e){}
    if(job.n >= 2){ try{ localStorage.setItem(PITCH_OPEN_KEY, '1'); }catch(e){} }
    const maps = mainConquestMaps().filter((m, i)=> i < job.n), p = loadConquestProgress();
    CONQUEST_MAPS.forEach(m=> m.nodes.filter(nd=> nd.kind === 'tutorial').forEach(nd=>{ const id = conquestNodeId(m.id, nd.key); if(!p.completed.includes(id)) p.completed.push(id); }));
    let cards = 0;
    maps.forEach(m=> m.nodes.filter(nd=> nd.kind !== 'tutorial').forEach(nd=>{ const id = conquestNodeId(m.id, nd.key); if(!p.completed.includes(id)) p.completed.push(id); p.ranks[id] = 'S';
      nodeFirstClearCardIds(m.id, nd.key).forEach(cid=>{ try{ if(unlockCardForPlayer(cid, 'reward') !== false) cards++; }catch(e){} }); markCardRewardsClaimed(id); }));
    saveConquestProgress(p);
    const revealed = maps.map(m=> m.id); try{ localStorage.setItem(MAP_REVEALED_KEY, JSON.stringify(revealed)); }catch(e){}
    FEATURE_SPOTS.forEach(sp=>{ if(sp.mapNumber != null && sp.mapNumber < job.n) unlockFeature(sp.key); });
    const target = mainConquestMaps()[job.n]; if(target){ conquestSelectedMap = target.id; playSubTab = 'conquest'; }
    setTimeout(()=>{ try{ switchTab('play'); showToast(TX('toast.set-to-the-start-of-map', {n: job.n, length: maps.length, s: maps.length===1?'':'s', cards, s2: cards===1?'':'s'}), 'ok'); }catch(e){} }, 300);
  }catch(e){ console.error('[Bramblewood] reset to map failed', e); }
}
function tutorialResetHTML(){
  const b = (k, label, tip)=> `<button type="button" class="btn small" data-tutreset="${k}" title="${escapeAttr(TX(tip))}">${escapeHtml(TX(label))}</button>`;
  return `<div class="panel pf-tutorials"><h3>🎓 ${escapeHtml(TX('ui.ui52-tutorials'))}</h3><div class="pf-tut-row">${b('basic', 'ui.ui52-reset-basic', 'ui.ui52-reset-basic-tip')}${b('all', 'ui.ui52-reset-all', 'ui.ui52-reset-all-tip')}</div></div>`;
}
function net1OnlineFromSeen(profiles, now){
  const cut = now - UI17_ONLINE_MIN * 60000, out = new Set();
  (profiles || []).forEach(p=>{ const t = p && p.last_seen_at ? Date.parse(p.last_seen_at) : 0; if(t && t >= cut) out.add(p.id); });
  return out;
}
function pollMyInvite(){
  clearTimeout(myInvitePoll);
  const inv = Social.outgoingInvite; if(!inv || !sbClient) return;
  myInvitePoll = setTimeout(async ()=>{
    try{ const { data } = await sbClient.from('match_invites').select('*').eq('id', inv.id).maybeSingle(); if(data) await onMyInviteUpdated(data); }catch(e){}
    if(Social.outgoingInvite && Social.outgoingInvite.id===inv.id) pollMyInvite();
  }, 4000);
}
function marketCreateListing(args, uid){
  if(marketEscrowOff) return rpcV2('create_listing', args);
  return sbClient.rpc('create_listing_v3', Object.assign({p_copy: uid || null}, args)).then(r=>{
    if(r.error && rpcMissing(r.error)){ marketEscrowOff = true; return rpcV2('create_listing', args); } return r; });
}
function mountSceneShader(host, opts){
  if(!host || !shadersEnabled() || host.querySelector(':scope > .bw-shader')) return null;
  const img = splashArtURL(); if(!img || img.indexOf('__SPLASH') >= 0) return null;
  return ShaderM.mount(host, Object.assign({preset:'scene', image: img, prepend: true, depth: null}, opts||{}));
}
function caveLightPools(canvas, t){
  const out = [], at = el=> ({x: parseFloat(el.style.left), y: parseFloat(el.style.top)}), ok = q=> isFinite(q.x) && isFinite(q.y);
  const pawn = canvas.querySelector(':scope > .map-pawn:not(.map-foe)'); if(pawn){ const q = at(pawn); if(ok(q)) out.push({x:q.x, y:q.y, r:80}); }
  canvas.querySelectorAll(':scope > .map-node:not(.done):not(.map-node-hidden):not(.kind-tutorial)').forEach(n=>{ const q = at(n); if(ok(q)) out.push({x:q.x, y:q.y, r:52}); });
  canvas.querySelectorAll(':scope > .cave-fire.is-lit').forEach((f, i)=>{ const q = at(f), lit = f._lit == null ? 1 : f._lit;   if(ok(q) && lit > 0.03) out.push({x:q.x, y:q.y, r: (66 + (t ? Math.sin(t/90 + i*1.7)*3 + Math.sin(t/37 + i)*2 : 0)) * lit}); });
  return out;
}
function matchIsRainy(m){
  if(!m) return false;
  if(m.testKit) return !!m.rainy;
  const mapId = m.conquestNode && m.conquestNode.mapId;
  try{ const f = m.engine && m.engine.getField && m.engine.getField(); if(f && (f.id || f) === 'rain') return true; }catch(e){}
  if(!mapId) return false;
  const round = m.round || 1;
  if(m._rainRound !== round){
    if(m.rainSeed == null) m.rainSeed = currentMatchSeed != null ? currentMatchSeed : hashStr('rain:' + mapId + ':' + (m.conquestNode.key || ''));
    m._rainRound = round; m.rainy = rainAtRound(m.rainSeed, mapId, currentSeason(), round);
  }
  return !!m.rainy;
}
function chatterAllow(side, force, cut, now){
  now = now || Date.now(); const open = document.querySelector('body > .speech-bubble');
  if(open && !cut) return false;
  if(!force && now - (chatterLast[side] || 0) < CHATTER_GAP_MS) return false;
  if(open) document.querySelectorAll('body > .speech-bubble').forEach(b=> b.remove());
  chatterLast[side] = now; return true;
}
function voiceLinesMode(){ let v = null; try{ v = localStorage.getItem(VOICE_LINES_KEY); }catch(e){} return (v === 'on' || v === 'leaders' || v === 'off') ? v : 'leaders'; }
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
function rankSeek(kind){ const st = rankState(kind); return st.pts != null ? st.pts : BramblewoodRank.placementNext(st).pts; }
function expTwistInfo(id){ const fx = BramblewoodRogue.TWISTS[id] || {}; return {icon: EXP_TWIST_ICON[id] || '🧭', name: TX('ui.ex-op-' + id), lines: expFxLines(fx)}; }