function pullClass(r, d){ return [r.shiny ? 'is-shiny' : '', r.foil ? copyFinishClass(d, {foil:true, finish:r.finish}) : ''].filter(Boolean).join(' '); }
function sparkChance(rarity){ return Math.min(1, 0.001 * Math.pow(2, SPARK_STEP[rarity||'common'] || 0)); }
function packGlint(rarity, rnd){ rnd = rnd || Math.random; const t = Math.max(0, RARITY_TIER_BANDS.indexOf(rarity || 'common'));
  if(rnd() * 100 >= PACK_GLINT_P[Math.min(t, 7)]) return null;
  return RARITY_TIER_BANDS[t < 7 && rnd() < 0.3 ? Math.max(1, t + (rnd() < 0.5 ? -1 : 1)) : t]; }
function packLevelUpsHTML(levels, defs){
  defs = defs || getCardDefs(); const by = new Map(); levels.forEach(id=>{ if(defs[id]) by.set(id, (by.get(id) || 0) + 1); });
  const names = [...by.keys()].map(id=> `${escapeHtml(defs[id].name)} → ${escapeHtml(TX('ui.rw5-lv', {n: getCardLevel(id)}))}${by.get(id) > 1 ? ` (×${by.get(id)})` : ''}`);
  const SHOW = 5, more = names.length - SHOW;
  const plain = [...by.keys()].map(id=> `${defs[id].name} → ${TX('ui.rw5-lv', {n: getCardLevel(id)})}`).join(', ');
  return `<span class="rw5-pack-levels" title="${escapeAttr(TX('ui.rw5-pack-levels-tip') + (more > 0 ? '\n' + plain : ''))}">⭐ ${escapeHtml(TX(levels.length === 1 ? 'ui.rw5-pack-level-1' : 'ui.rw5-pack-levels', {n: levels.length}))}: ${names.slice(0, SHOW).join(', ')}${more > 0 ? ` +${more}` : ''}</span>`;
}
function clanOddsRows(id){
  const ids = clanPool(id), all = clanShares(ids.length ? ids : clanCardIds(id)), n = Math.min(CLAN_CARDS, ids.length || CLAN_CARDS), by = {};
  const draw = (i, p, st)=>{ const on = st.filter(x=> x.n > 0), tot = on.reduce((t, x)=> t + x.p, 0); if(i >= n || !on.length) return; on.forEach(x=>{ const q = p * x.p / tot; by[x.r] = (by[x.r] || 0) + q / n; draw(i + 1, q, st.map(y=> y === x ? {r: y.r, p: y.p, n: y.n - 1} : y)); }); };
  draw(0, 1, all.map(x=> ({r: x.r, p: x.p, n: x.ids.length})));
  return Object.keys(by).sort((a, b)=> RARITY_TIER_BANDS.indexOf(a) - RARITY_TIER_BANDS.indexOf(b)).map(r=> [r, by[r]]);
}
function ui17BuyAgainState(ba){
  if(!ba) return null;
  const pack = shopPacksAll().find(p=> p.id === ba.packId); if(!pack) return null;
  let qty = Math.max(1, ba.qty|0 || 1);
  if(pack.id === MYSTERY_PACK_ID && !pack.anytime) qty = Math.min(qty, mysteryPacksLeft());
  const cost = qty > 1 ? packSetCost(pack, qty) : {gold: pack.cost.gold||0, gems: pack.cost.gems||0};
  const ok = qty > 0 && packOnSale(pack) && packsOpen() && canAffordPacks(pack, qty);
  return {pack, qty, cost, ok};
}
function ui17BuyAgainHTML(ba){
  const st = ui17BuyAgainState(ba); if(!st || st.qty < 1) return '';
  const price = btnCostHTML({gold: st.cost.gold, gems: st.cost.gems});
  const label = st.qty > 1 ? TX('ui.ui17-buy-again-n', {n: st.qty}) : TX('ui.ui17-buy-again');
  return `<button type="button" class="btn ${st.ok ? 'primary' : ''} ui17-buy-again" id="poBuyAgain" ${st.ok ? '' : `disabled aria-disabled="true" title="${escapeAttr(TX('ui.ui17-buy-again-short'))}"`}>${escapeHtml(label)} ${price}</button>`;
}
function openPackAnimation(pack, opened, opts){
  opts = opts || {};
  if(packOpenStop) packOpenStop();
  if(Array.isArray(opened) && opened.length && opened[0] && opened[0].id !== undefined) opened = [{results: opened, leveledId: opts.leveledId || null}];
  const defs = getCardDefs();
  const defOf = id=> defs[id] || {id, name: String(id || '?'), rarity:'common', icon:'🃏', locked:false, effects:{}};
  const poTile = (d, o)=>{ try{ return cardTileHTML(d, o); }catch(e){ console.error('[Bramblewood] pack opener: card face', d && d.id, e); return `<div class="card-tile no-art ui2-po-fallback" data-defid="${escapeAttr(String((d && d.id) || ''))}"><div class="ico">${escapeHtml((d && d.icon) || '🃏')}</div><div class="nm">${escapeHtml(String((d && (d.name || d.id)) || '?'))}</div></div>`; } };
  const reduce = reducedMotion();
  const bundle = !!opts.bundle;
  const anyNew = new Set(), anySeenNew = new Set(); opened.forEach(o=> o.results.forEach(r=>{ if(r.isNew) anyNew.add(r.id); if(r.seenNew) anySeenNew.add(r.id); }));
  const markFirstNew = list=>{ const got = new Set(), sn = new Set(); list.forEach(r=>{ r.isNew = anyNew.has(r.id) && !got.has(r.id); if(r.isNew) got.add(r.id); r.seenNew = anySeenNew.has(r.id) && !sn.has(r.id); if(r.seenNew) sn.add(r.id); }); return list; };
  markFirstNew([].concat(...opened.map(o=> o.results)));
  const tierOf = id=> RARITY_TIER_BANDS.indexOf((defOf(id) && defOf(id).rarity) || 'common');
  const teaseOf = id=>{ const t = tierOf(id); return t >= 11 ? 'tease-legend' : t >= 7 ? 'tease-epic' : t >= 4 ? 'tease-rare' : ''; };
  if([].concat(...opened.map(o=> o.results)).some(r=> tierOf(r.id) >= RARITY_TIER_BANDS.indexOf('legendary'))) steamUnlock('FIRST_LEGENDARY');
  let overlay = document.getElementById('packOpenOverlay');
  if(!overlay){ overlay = document.createElement('div'); overlay.id = 'packOpenOverlay'; document.body.appendChild(overlay); }
  overlay.className = 'pack-open-overlay po2';
  overlay.setAttribute('role','dialog'); overlay.setAttribute('aria-modal','true'); overlay.setAttribute('aria-label', 'Opening ' + pack.name);
  overlay.hidden = false;
  document.documentElement.classList.add('po2-open');
  let unInert = bwInertOthers(overlay);
  let packIdx = 0, phase = 'pack', cur = 0, timers = [], onKey = null; let poPopped = !!reduce || !opts.oneByOne;
  const later = (fn, ms)=> timers.push(setTimeout(()=>{ try{ fn(); }catch(e){ console.error('[Bramblewood] pack opener: timer', e); try{ poRecover(); }catch(_){ } } }, reduce ? Math.min(ms, 60) : ms));
  const clearTimers = ()=>{ timers.forEach(clearTimeout); timers = []; };
  const sfx = (name, ...a)=>{ try{ SoundKit[name] && SoundKit[name](...a); }catch(e){} };
  const burst = (el, emojis, count)=>{ if(reduce) return; try{ emojiBurstVfx.burst(el, {emojis, count}); }catch(e){} };
  const close = ()=>{
    clearTimers(); packOpenStop = null;
    if(onKey) document.removeEventListener('keydown', onKey, true);
    unInert(); document.documentElement.classList.remove('po2-open');
    overlay.hidden = true; overlay.innerHTML = '';
    try{ ui25PackCards += opened.concat(...restSets.map(g=> g.opened)).reduce((t, o)=> t + ((o && o.results) || []).length, 0); if(!opts.moreAfter){ const n = ui25PackCards; ui25PackCards = 0; if(n > 0) showToast(TX('toast.card-added-to-your-collection', {n, s: n===1?'':'s'}), 'ok'); } }catch(e){}
    try{ if(currentTab==='shop') renderShop(); }catch(e){ console.error('[Bramblewood] pack opener: shop', e); }
    if(opts.onClose){ try{ opts.onClose(); }catch(e){} }
  };
  const topBar = ()=> `<div class="po2-top">
      <span class="po2-count">${deckO && deckO.isPile && phase==='reveal' ? `${opened.length} packs · ${deckO.results.length} cards` : phase==='table' ? `${opened.length} packs` : bundle ? `Pack ${packIdx+1} of ${opened.length}` : escapeHtml(pack.name)}</span>
      ${bundle && phase!=='all' ? `<span class="po2-top-actions">${(phase==='reveal' || phase==='pack') && !(deckO && deckO.isPile) ? '<button type="button" class="po2-glass" id="poSkip">Skip</button>' : ''}<button type="button" class="po2-glass" id="poOpenAll">${deckO && deckO.isPile ? 'Show all' : 'Open all'}</button></span>` : ''}
    </div>`;
  const wireTop = ()=>{
    const sk = overlay.querySelector('#poSkip'); if(sk) sk.onclick = ()=>{ clearTimers(); showSummary(); };
    const oa = overlay.querySelector('#poOpenAll'); if(oa) oa.onclick = ()=>{ clearTimers(); showAll(); };
  };
  let showPack = ()=>{
    phase = 'pack'; cur = 0;
    const o = opened[packIdx];
    try{ o.results.slice(0, 12).forEach(r=>{ const a = defOf(r.id).art; if(a){ const im = new Image(); im.decoding = 'async'; im.src = a; } }); }catch(e){}
    const glow = o.glow, glowCol = glow ? rarityStops(glow.rarity)[0] : '';
    const behind = Math.max(0, opened.length - packIdx - 1) + Math.max(0, opts.moreAfter|0);
    const nextUp = opened.slice(packIdx + 1).map(()=> pack).concat(packRevealQueue.map(b=> b.pack));
    const pile = behind ? `<div class="po2-pile" aria-hidden="true">${Array.from({length: Math.min(6, behind)}, (_, j)=> `<span class="po2-pile-pack" style="--j:${j + 1}"><img src="${packPic(packPicId(nextUp[j] || pack), '-s')}" alt=""></span>`).join('')}</div>` : '';
    const best = rarityStops(RARITY_TIER_BANDS[Math.max(0, ...o.results.map(r=> tierOf(r.id)))])[0], front = packFrontHTML(pack);
    const backs = o.results.slice(0, 3).map((r, i)=> `<i class="${cardBackClass(defOf(r.id))}" style="--i:${[0, -1, 1][i]}"></i>`).reverse().join('');
    overlay.innerHTML = topBar() + `<div class="po2-stage">
      <div class="po2-pile-wrap${poPopped ? "" : (poPopped = true, " ui2-popin")  }">${pile}
      <div class="po2-pack ${glow ? 'has-glow' : ''} ${o.jackpot ? 'is-jackpot' : ''}" id="poPack" style="--tint:${packTint(pack)}; --best:${best}; ${glow ? `--leak:${glowCol};` : ''}">
        <span class="po2-shadow" aria-hidden="true"></span><span class="po2-leak" aria-hidden="true"></span>
        ${detailCardHTML(null, {cls:'pk-obj', focus:false, backHTML:'', tile: `<div class="po2-body">
          <img class="po2-liner" src="${packPic('foil')}" alt=""><span class="po2-burst" aria-hidden="true"></span><span class="po2-rise" aria-hidden="true">${backs}</span>
          <span class="po2-wrap"><i class="po2-lip"></i>${front}<span class="po2-sheen" aria-hidden="true"><i class="po2-foil"></i></span>${packLabelHTML(pack, o.results.length === 1 ? '1 card' : o.results.length + ' cards')  }</span>
        </div>
        <button type="button" class="po2-strip" id="poStrip" aria-label="Tear open the pack"><span class="po2-strip-face">${front}</span><span class="po2-strip-face is-torn">${front}</span></button>`})}
      </div></div>
      ${behind ? `<div class="po2-pile-n">${opts.moreAfter > 0 && opened.length - packIdx - 1 > 0 ? escapeHtml(TX('ui.uifin2-pile-split', {a: opened.length - packIdx - 1, b: opts.moreAfter|0}))   : `${behind} more pack${behind === 1 ? '' : 's'} to open`}</div>` : ''}
    </div>
    <div class="po2-hint" id="poHint" aria-live="polite">Drag across the top to tear it open</div>`;
    wireTop();
    fxHook('packShown', overlay.querySelector('#poPack'), pack, opened[packIdx]);
    const pk = overlay.querySelector('#poPack'), strip = overlay.querySelector('#poStrip'), hint = overlay.querySelector('#poHint');
    mountDetailCard(pk, {tap:'none', keys:false, spin:false});
    sfx('pickup');
    let startX = null, prog = 0, lastStep = 0, torn = false;
    const setProg = p=>{ prog = Math.max(prog, Math.min(1, p)); pk.style.setProperty('--tear', prog.toFixed(3)); strip.classList.add('is-tearing'); if(prog - lastStep > 0.22){ lastStep = prog; sfx('pageTurn'); } };
    const tear = ()=>{
      if(torn) return; torn = true; setProg(1);
      strip.classList.add('is-gone'); pk.classList.add('is-open'); hint.textContent = '';
      fxHook('packTorn', pk, pack, o);
      sfx('swipeTone'); sfx('gold'); burst(pk, o.jackpot ? ['👑','🌟','✨','💎'] : [pack.icon, '✨', '🐾'], o.jackpot ? 40 : 16); if(o.jackpot) sfx('rareRise', true);
      later(()=> pk.classList.add('is-rising'), 150);
      later(()=> showReveal(), 650);
    };
    strip.addEventListener('pointerdown', e=>{ strip.classList.add('is-pointer');   startX = e.clientX; try{ strip.setPointerCapture(e.pointerId); }catch(_){} pk.classList.add('is-gripped'); });
    strip.addEventListener('pointermove', e=>{
      if(startX === null || torn) return;
      const w = strip.getBoundingClientRect().width || 200, dx = e.clientX - startX;
      if(!prog && dx){ strip.classList.toggle('is-left', dx < 0); strip.style.setProperty('--d', dx < 0 ? -1 : 1); }
      setProg(Math.abs(dx) / (w*0.8));
      if(prog >= 0.85) tear();
    });
    const release = ()=>{ if(startX === null) return; startX = null; pk.classList.remove('is-gripped'); if(!torn && prog < 0.85){ hint.textContent = 'Keep dragging all the way across'; pk.classList.add('is-nudge'); later(()=> pk.classList.remove('is-nudge'), 500); } };
    strip.addEventListener('pointerup', release); strip.addEventListener('pointercancel', release);
    strip.addEventListener('keydown', e=>{ strip.classList.add('is-kbd');   if(e.key==='Enter' || e.key===' '){ e.preventDefault(); tear(); } });
    { const kb = e=>{ if(!strip.isConnected){ document.removeEventListener('keydown', kb, true); return; } if(e.key === 'Tab') strip.classList.add('is-kbd'); }; document.addEventListener('keydown', kb, true); }
    strip.addEventListener('click', ()=>{ if(prog < 0.05) tear(); });
    if(!reduce){ later(()=> pk.classList.add('is-idle'), 300); }
    requestAnimationFrame(()=>{ if(strip.isConnected) strip.focus({preventScroll:true}); });
  };
  const poPullAttrs = r=> r ? `data-pofoil="${r.foil ? 1 : 0}" data-pofinish="${escapeAttr(r.finish || '')}" data-poshiny="${r.shiny ? 1 : 0}"` : '';
  const cardsHTML = o=> o.results.map((r, i)=>{
    const d = defOf(r.id); const [rA, rB] = rarityStops(d.rarity||'common');
    return `<button type="button" class="po2-card ${teaseOf(r.id)} ${r.isNew?'is-new':''}" data-i="${i}" style="--rarity-a:${rA}; --rarity-b:${rB}" aria-label="Card ${i+1} of ${o.results.length}, face down">
      ${'' 
}${detailCardHTML(d, {tag:'span', face:'back', focus:false, tile: poTile(Object.assign({}, d, {locked:false}), {editable:false, extraClass: pullClass(r, d)}) + (r.shiny ? '<span class="shiny-mark" title="Shiny">✦</span>' : ''), alias:{spin:'po2-flip', front:'po2-front', back:'po2-back'}})}
      ${r.isNew || r.seenNew ? `<span class="po2-new" aria-hidden="true">${r.seenNew ? `<b>${escapeHtml(TX('results.new'))}</b>` : `<b class="ui23-get">${escapeHtml(TX('ui.ui23-get'))}</b>`}</span>` : ''  }${r.count > 1 ? `<span class="po2-stackn" aria-label="${r.count} copies">×${r.count}</span>` : ''}${r.bonusCopy ? `<span class="po2-bonus-copy" aria-hidden="true">${poTile(Object.assign({}, d, {locked:false}), {editable:false, extraClass: pullClass(r, d)})}</span><span class="po2-bonus-tag" aria-hidden="true"><b>Bonus!</b><small>+1 copy</small></span>` : ''}${teaseOf(r.id)==='tease-legend' ? '<span class="po2-sparks" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>' : ''}
      <span class="po2-rar" aria-hidden="true">${escapeHtml(rarityLabelOf(d.rarity||'common'))}</span>
    </button>`; }).join('');
  let deckO = null;
  const pileLeft = (o, from)=> o.results.slice(from).reduce((n, r)=> n + (r.count || 1) + (r.bonusCopy && !(r.count > 1) ? 1 : 0), 0);
  let showReveal = pile=>{
    const out = phase === 'pack'; phase = 'reveal'; cur = 0;
    const o = deckO = pile || opened[packIdx];
    const slots = !o.isPile && o.results.length <= 12;
    overlay.innerHTML = topBar() + `<div class="po2-stage po2-reveal${out ? ' is-out' : ''}" id="poStage"><div class="po2-deck" id="poDeck">${cardsHTML(o)}</div>${o.isPile ? `<div class="po2-pile-count" id="poPileCount">${pileLeft(o, 0)} cards</div>` : `<div class="po2-tally" id="poTally" aria-hidden="true"></div>`}</div>
      <div class="po2-got${slots ? ' has-slots' : ''}" id="poGot" role="group" aria-label="Cards so far"${slots ? ` style="--per:${o.results.length > 6 ? Math.ceil(o.results.length / 2) : o.results.length}; --rows:${o.results.length > 6 ? 2 : 1}"` : ''  }>${slots ? o.results.map(()=> '<span class="po2-slot"></span>').join('') : ''}</div>
      <div class="po2-hint" id="poHint" aria-live="polite">Tap the card — or swipe across it</div>`;
    wireTop();
    const cards = [...overlay.querySelectorAll('.po2-card')];
    const layout = ()=> cards.forEach((c, i)=>{
      const k = i - cur;
      c.style.setProperty('--k', String(Math.min(6, Math.max(0, k))));
      c.classList.toggle('is-current', k===0); c.classList.toggle('is-waiting', k>0);
      c.tabIndex = k===0 ? 0 : -1; c.style.zIndex = String(100 - Math.max(0,k));
    });
    const hint = overlay.querySelector('#poHint');
    const stage = overlay.querySelector('#poStage'), tally = overlay.querySelector('#poTally');
    const enter = ()=>{
      layout();
      const c = cards[cur]; if(!c) return;
      if(stage) stage.classList.remove('is-rays', 'is-rays-big');
      if(tally) tally.textContent = `${cur + 1} of ${cards.length}`;
      { const pc = overlay.querySelector('#poPileCount'); if(pc){ const n = pileLeft(deckO, cur); pc.textContent = `${n} card${n===1?'':'s'}`; } }
      requestAnimationFrame(()=>{ if(c.isConnected && cards[cur] === c) c.focus({preventScroll:true}); });
      if(!c._dcCtl) c._dcCtl = mountDetailCard(c, {tap:'none', keys:false, settle:'front', spin: ()=> c.classList.contains('is-revealed') && !c.classList.contains('is-collected'), tilt: ()=> !c.classList.contains('is-collected')});
      autoNext(()=> reveal(c), deckO.isPile ? 1100 : 2600);
      fxHook('packCardUp', c, deckO.results[+c.dataset.i], defOf(deckO.results[+c.dataset.i].id));
      if(c.classList.contains('tease-rare') || c.classList.contains('tease-epic') || c.classList.contains('tease-legend')) sfx('rareRise', c.classList.contains('tease-legend'));
    };
    let autoT = null;
    const autoNext = (fn, ms)=>{ clearTimeout(autoT); autoT = setTimeout(()=>{ if(phase==='reveal' && !overlay.hidden){ try{ fn(); }catch(e){ console.error('[Bramblewood] pack opener: card', e); poRecover(); } } }  , reduce ? Math.min(ms, 1200) : ms); timers.push(autoT); };
    const reveal = c=>{
      if(!c || c.classList.contains('is-revealed')) return;
      c.classList.add('is-revealed'); dcSetFace(c, 'front'); sfx('cardFlip');
      { const rr = deckO.results[+c.dataset.i], dd = defOf(rr.id), deck = c.parentNode;
        if(rr.count > 1 && deck){ const w = document.createElement('div'); w.className = 'po2-copies'; w.setAttribute('aria-hidden', 'true'); c._poCopies = w;
          w.innerHTML = Array.from({length: Math.min(3, rr.count - 1)}, (_, j)=> `<span class="po2-copy" style="--j:${j + 1}">${poTile(Object.assign({}, dd, {locked:false}), {editable:false, extraClass: pullClass(rr, dd)})}</span>`).join('');
          deck.appendChild(w); later(()=>{ if(w.isConnected && !c.classList.contains('is-collected')) w.classList.add('is-up'); }, reduce ? 0 : 650); } }
      const r = deckO.results[+c.dataset.i], d = defOf(r.id);
      sfx('packReveal', tierOf(r.id));
      fxHook('packCardRevealed', c, r, d);
      if(stage){ const t = tierOf(r.id); if(t >= 4 || r.isNew){ stage.style.setProperty('--ray', rarityStops(d.rarity||'common')[0]); stage.classList.add('is-rays'); stage.classList.toggle('is-rays-big', t >= 7); } }
      { const rar = tierOf(r.id) >= 4 && c.querySelector('.po2-rar'); if(rar) rar.innerHTML = textFxHTML(rar.textContent, 'gradient'); }
      const sp = sparkChance(d.rarity);
      if(Math.random() < sp/2){ c.classList.add('is-superspark'); burst(c, ['🌟','💎','✨','🌈','✨'], 46); sfx('rareRise', true); }
      else if(Math.random() < sp){ c.classList.add('is-spark'); burst(c, ['✨','⭐','✨'], 24); sfx('gold'); }
      { const gl = !reduce && fxAtLeast('low') && !reducedMotion() ? packGlint(d.rarity) : null;
        if(gl) later(()=>{ if(!c.isConnected) return; const e = document.createElement('span'); e.className = 'po2-glint'; e.setAttribute('aria-hidden', 'true'); e.style.setProperty('--glint', rarityStops(gl)[0]); e.addEventListener('animationend', ()=> e.remove()); c.appendChild(e); }, 560); }
      autoNext(()=> collect(c), deckO.isPile ? 1700 : (r.bonusCopy ? 3800 : 3000));
      c.setAttribute('aria-label', `${d.name}${r.isNew ? ', new card' : ''}${r.bonusCopy ? ', bonus: a second copy' : ''}`);
      if(r.bonusCopy) later(()=>{ if(!c.isConnected) return; c.classList.add('is-bonus'); sfx('unlockChime'); burst(c, ['✨','➕','✨'], 14); }, r.isNew ? 1100 : 650);
      if(r.isNew || r.seenNew){
        later(()=>{ c.classList.add('is-new-moment'); sfx('newCard'); burst(c, ['✨','🌟','🎉','🐾'], 22); overlay.classList.add('po2-flash'); }, 600);
        later(()=> overlay.classList.remove('po2-flash'), 900);
        hint.textContent = featureUnlockedSafe('nest') ? 'New card! It’s in your Nest now.' : 'New card! It’s in your collection now.';
      } else {
        if(tierOf(r.id) >= 4) burst(c, ['✨'], 10);
        hint.textContent = cur < cards.length - 1 ? 'Tap again for the next card' : 'Tap to finish';
      }
    };
    const collect = c=>{
      if(!c || c.classList.contains('is-collected')) return;
      if(c._poCopies){ c._poCopies.classList.remove('is-up'); const w = c._poCopies; c._poCopies = null; later(()=> w.remove(), 300); }
      const got = overlay.querySelector('#poGot');
      const r = deckO.results[+c.dataset.i];
      const [ra] = rarityStops(defOf(r.id).rarity||'common');
      const slotMode = !!got.querySelector('.po2-slot');
      const mini = document.createElement('span'); mini.className = 'po2-mini' + (slotMode ? '' : ' is-chip') + (r.isNew ? ' is-new' : ''); mini.style.setProperty('--rarity-a', ra);
      mini.innerHTML = (slotMode ? poTile(Object.assign({}, defOf(r.id), {locked:false}), {editable:false, size:'full'}) : cardChipHTML(defOf(r.id), {n: r.bonusCopy ? 2 : 0})) + (r.bonusCopy && slotMode ? '<b class="po2-mini-x">×2</b>' : '');
      { const slot = [...got.querySelectorAll('.po2-slot')].find(x=> !x.firstChild); (slot || got).appendChild(mini); if(!slotMode) got.scrollTop = got.scrollHeight; }
      if(!reduce && mini.animate && cur + 1 < cards.length){
        const from = c.getBoundingClientRect(), to = (slotMode && mini.parentElement && mini.parentElement.classList.contains('po2-slot') ? mini.parentElement : (slotMode ? mini : mini.querySelector('.cc-disc') || mini)).getBoundingClientRect();
        if(from.width && to.width){
          const ghost = document.createElement('div'); ghost.className = 'po2-fly';
          ghost.style.cssText = `left:${from.left}px; top:${from.top}px; width:${from.width}px; height:${from.height}px;`;
          const face = c.querySelector('.po2-front'); ghost.innerHTML = face ? face.innerHTML : '';
          document.body.appendChild(ghost); mini.style.opacity = '0';
          const dx = (to.left + to.width/2) - (from.left + from.width/2), dy = (to.top + to.height/2) - (from.top + from.height/2), sc = to.width / from.width;
          const a = ghost.animate([{transform:'translate(0,0) scale(1) rotate(0deg)'}, {transform:`translate(${dx*0.55}px, ${dy*0.35 - 40}px) scale(${(1+sc)/2}) rotate(-6deg)`, offset:.45}, {transform:`translate(${dx}px, ${dy}px) scale(${sc}) rotate(0deg)`}], {duration:520, easing:'cubic-bezier(.45,.05,.3,1)', fill:'forwards'});
          a.onfinish = ()=>{ ghost.remove(); mini.style.opacity = ''; mini.animate && mini.animate([{transform:'scale(1.25)'}, {transform:'scale(1)'}], {duration:220, easing:'ease-out'}); };
          setTimeout(()=>{ if(ghost.isConnected){ ghost.remove(); mini.style.opacity = ''; } }, 900);
        }
      }
      c.classList.add('is-collected'); c.tabIndex = -1;
      cur++;
      { const pc = overlay.querySelector('#poPileCount'); if(pc){ const n = pileLeft(deckO, cur); pc.textContent = `${n} card${n===1?'':'s'}`; } }
      if(cur >= cards.length){ later(()=> (deckO.isPile ? showAll() : showSummary()), 260); return; }
      hint.textContent = '';
      enter();
    };
    const act = c=>{ if(!c || +c.dataset.i !== cur) return; if(!c.classList.contains('is-revealed')) reveal(c); else collect(c); };
    cards.forEach(c=>{
      c.addEventListener('click', ()=>{ try{ act(c); }catch(e){ console.error('[Bramblewood] pack opener: card', e); poRecover(); } });
      let sweep = [];
      c.addEventListener('pointermove', e=>{
        if(+c.dataset.i !== cur || c.classList.contains('is-revealed')) return;
        if(e.pointerType === 'mouse' && e.buttons) return;
        const now = performance.now(); sweep.push([now, e.clientX]); sweep = sweep.filter(p=> now - p[0] < 380);
        const xs = sweep.map(p=> p[1]); const w = c.getBoundingClientRect().width || 1;
        if(Math.max(...xs) - Math.min(...xs) > w*0.6){ sweep = []; reveal(c); }
      });
      c.addEventListener('pointerleave', ()=>{ sweep = []; });
    });
    enter();
  };
  const footBits = o=>{
    const bits = []; if(pack.metal) bits.push(TX('ui.ore1-plus', {n: pack.metal})); if(pack.kroon && !KROONI_RETIRED) bits.push(`👑 +${pack.kroon} Krooni`);
    if(o.leveledId && defs[o.leveledId]) bits.push(`<span class="ui9-lvl-up" title="${escapeAttr(defs[o.leveledId].name + ' → ' + TX('ui.rw5-lv', {n: getCardLevel(o.leveledId)}))}">⭐ <span class="ui9-lvl-face" data-lvl-defid="${escapeAttr(o.leveledId)}">${cardTileHTML(defs[o.leveledId], {inPlay:true, size:'compact'})}</span> <b>+1 Level</b></span>`);
    if(o.bonus) bits.push(`🎁 ${_t('Bonus card: nothing Uncommon or better, so you get one more')}`);
    return bits;
  };
  const footActions = ()=>{
    const left = opened.length - packIdx - 1;
    const poIds = opened.flatMap(x=> (x && x.results) || []).map(r=> r && (r.id || r.defId || r.cardId)).filter(Boolean);
    const poRecruit = poIds.some(id=> { try{ return nestHasLevel0Copy(id); }catch(e){ return false; } });
    const nestBtn = poRecruit && featureUnlockedSafe('nest') ? `<button type="button" class="po2-glass" id="poNest" title="See them in your Nest">🪺 Nest</button>`
      : (()=>{ try{ return tabOpen('deck'); }catch(e){ return true; } })() ? `<button type="button" class="po2-glass" id="poNest" title="See them in your Camp">⛺ Camp</button>` : '';
    const more = Math.max(0, opts.moreAfter|0), prior = (opts.priorOpened || []).length && phase !== 'session';
    const gain = collGainHTML((phase === 'session' ? sessionPacks().map(x=> x.o) : [opened[packIdx]]).flatMap(o=> (o && o.results) || []).filter(r=> r.isNew).map(r=> r.id));
    if(left > 0 || more > 0) return gain + `<div class="po-actions po-two"><button type="button" class="po2-glass po-hold" id="poDone" title="${escapeAttr(TX('ui.po-hold-tip'))}" aria-label="${escapeAttr(TX('ui.fx4-swap-done') + '. ' + TX('ui.po-hold-tip'))}">${escapeHtml(TX('ui.fx4-swap-done'))}<small>${escapeHtml(TX('ui.po-hold'))}</small></button><button type="button" class="btn primary" id="${left > 0 ? 'poNext' : 'poNextSet'}" aria-label="${escapeAttr(TX('ui.pl1-next-pack', {n: left + more}))}">${escapeHtml(TX('ui.ui27-next'))}<small>${escapeHtml(TX('ui.po-left', {n: left + more}))}</small></button></div>`;
    if(prior) return gain + `<div class="po-actions"><button type="button" class="po2-glass" id="poDone">Done</button><button type="button" class="btn primary" id="poSession">${escapeHtml(TX('ui.pl1-all-packs', {n: sessionPacks().length}))}</button></div>`;
    const again = ui17BuyAgainHTML(opts.buyAgain);
    return gain + `<div class="po-actions">${nestBtn}<button type="button" class="btn ${again && !/disabled/.test(again) ? '' : 'primary'}" id="poDone">Done</button>${again}</div>`;
  };
  let restSets = [];
  const flat = gs=> [].concat(...gs.map(g=> g.opened.map(o=> ({pack: g.pack, o})))), sessionPacks = ()=> flat(opts.priorOpened || []).concat(opened.map(o=> ({pack, o})), flat(restSets));
  const skipAll = ()=>{ clearTimers(); if(opts.takeRest){ restSets = opts.takeRest(); opts.priorOpened = opts.earlier; opts.moreAfter = 0; } packIdx = opened.length - 1; showSession(); };
  const wireFoot = ()=>{
    const done = overlay.querySelector('#poDone'); if(done){ if(done.matches('.po-hold')) holdToDo(done, skipAll); else done.onclick = close; }
    const again = overlay.querySelector('#poBuyAgain'); if(again) again.onclick = ()=>{ const st = ui17BuyAgainState(opts.buyAgain); if(!st || !st.ok){ denyShake(again); return; } close(); buyPack(st.pack.id, null, st.qty); };
    const nest = overlay.querySelector('#poNest'); if(nest) nest.onclick = ()=>{ const toNest = /Nest/.test(nest.title); close(); if(toNest){ nestTab = 'recruits'; switchTab('nest'); } else switchTab('deck'); };
    const next = overlay.querySelector('#poNext'); if(next) next.onclick = ()=>{ packIdx++; showPack(); };
    const nextSet = overlay.querySelector('#poNextSet'); if(nextSet) nextSet.onclick = close;
    const ses = overlay.querySelector('#poSession'); if(ses) ses.onclick = ()=>{ clearTimers(); showSession(); };
    const f = overlay.querySelector('#poNext') || overlay.querySelector('#poNextSet') || overlay.querySelector('#poSession') || overlay.querySelector('#poDone'); if(f) f.focus({preventScroll:true});
  };
  const poEditBtn = id=> adminModeEnabled ? `<button type="button" class="ed-edit-card po-ed-edit" data-po-edit="${escapeAttr(id)}" title="${escapeAttr(TX('ui.ed-edit-card-tip'))}" aria-label="${escapeAttr(TX('ui.ed-edit-card'))}">✏️</button>` : '';
  const wireEdit = ()=> overlay.querySelectorAll('[data-po-edit]').forEach(b=>{
    b.addEventListener('click', e=>{ e.stopPropagation(); e.preventDefault(); const id = b.dataset.poEdit;
      try{ unInert(); }catch(_){}
      edOpenCardEditor(id, overlay, ()=>{
        unInert = bwInertOthers(overlay);
        const nd = getCardDefs()[id]; if(nd) overlay.querySelectorAll(`[data-poview="${CSS.escape(id)}"] .card-tile`).forEach(t=>{ const w = document.createElement('div'); w.innerHTML = poTile(Object.assign({}, nd, {locked:false}), {editable:false, extraClass: [...t.classList].filter(c=> /^(is-shiny|holo|foil|has-skin|skin-)/.test(c)).join(' ')}); if(w.firstElementChild) t.replaceWith(w.firstElementChild); });
      }); }); });
  const wireView = ()=> overlay.querySelectorAll('[data-poview]').forEach(c=>{
    const go = ()=> openCardInspector(c.dataset.poview, {returnFocus: c, pull: {foil: c.dataset.pofoil === '1', finish: c.dataset.pofinish || null, shiny: c.dataset.poshiny === '1'}});
    c.addEventListener('click', go); c.addEventListener('keydown', e=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); go(); } });
  });
  const poClearFlights = ()=>{ try{ document.querySelectorAll('.firework-particle').forEach(e=> e.remove()); document.querySelectorAll('.po2-fly').forEach(g=>{ try{ g.getAnimations().forEach(a=> a.cancel()); }catch(e){} g.remove(); }); }catch(e){} };
  let showSummary = ()=>{
    phase = 'summary';
    const o = opened[packIdx];
    const nNew = o.results.filter(r=> r.isNew).length;
    overlay.innerHTML = topBar() + `<div class="po2-stage po2-summary">
      <div class="po2-sum-grid is-balanced" style="--per:${(()=>{ const n = o.results.length, rows = Math.ceil(n / 5); return Math.ceil(n / Math.max(1, rows)); })()}">${o.results.map(r=> `<div class="po-card is-flipped po2-sum-card ${r.isNew?'is-new':''}" data-poview="${r.id}" ${poPullAttrs(r)} tabindex="0" role="button" aria-label="View ${escapeAttr(defOf(r.id).name||r.id)} large">${poTile(Object.assign({}, defOf(r.id), {locked:false}), {editable:false, size:'full'  , extraClass: pullClass(r, defOf(r.id))})}${ui23CardTagsHTML(r.seenNew, r.isNew, 'po2-new-tag')}${r.bonusCopy ? '<span class="po2-x" aria-label="2 copies: a bonus copy">×2</span>' : ''}${poEditBtn(r.id)}</div>`).join('')}</div>
      <div class="pack-open-foot" id="poFoot"><div class="ui9-p">${[nNew ? `<b>${nNew} new card${nNew===1?'':'s'}!</b>` : ''].concat(footBits(o)).filter(Boolean).join(' · ')  }</div>${footActions()}</div>
    </div>`;
    poClearFlights();
    wireTop(); wireFoot(); wireView(); wireEdit(); wireTilt();
  };
  let showAll = ()=>{
    phase = 'all';
    const rest = opened.slice(packIdx);
    const tally = new Map(); let metal = 0, kroon = 0; const levels = [];
    rest.forEach(o=>{ metal += pack.metal||0; kroon += pack.kroon||0; if(o.leveledId) levels.push(o.leveledId);
      o.results.forEach(r=>{ const k = r.id + (r.foil ? '|' + (r.finish||'foil') : '') + (r.shiny ? '|s' : ''); const t = tally.get(k) || {n:0, isNew:false, id:r.id, r}; t.n += 1 + (r.bonusCopy ? 1 : 0); t.isNew = t.isNew || r.isNew; t.seenNew = t.seenNew || r.seenNew; tally.set(k, t); }); });
    const did = k=> tally.get(k).id;
    const ids = [...tally.keys()].sort((a,b)=> (tally.get(b).isNew - tally.get(a).isNew) || (tierOf(did(b)) - tierOf(did(a))) || (defOf(did(a)).name||'').localeCompare(defOf(did(b)).name||'') || (a < b ? -1 : 1));
    const nNew = new Set(ids.filter(k=> tally.get(k).isNew).map(did)).size;
    const bits = [`${rest.length} packs`]; if(metal) bits.push(TX('ui.ore1-plus', {n: metal})); if(kroon && !KROONI_RETIRED) bits.push(`👑 +${kroon} Krooni`);   if(levels.length) bits.push(packLevelUpsHTML(levels, defs));
    packIdx = opened.length - 1;
    overlay.innerHTML = topBar() + `<div class="po2-stage po2-summary po2-all">
      <div class="po2-sum-grid is-dense">${ids.map(k=>{ const t = tally.get(k), id = t.id; return `<div class="po-card is-flipped po2-sum-card ${t.isNew?'is-new':''}${t.n > 1 ? ' res3-pile' : ''  }" style="--c:${Math.min(3, t.n - 1)}" data-c="${Math.min(3, t.n - 1)}" data-poview="${id}" ${poPullAttrs(t.r)} tabindex="0" role="button" aria-label="View ${escapeAttr(defOf(id).name||id)} large">${poTile(defOf(id), {editable:false, size:'full', extraClass: [tierOf(id) >= 4 ? holoClass(defOf(id)) : '', pullClass(t.r, defOf(id))].filter(Boolean).join(' ')})}${ui23CardTagsHTML(t.seenNew, t.isNew, 'po2-new-tag')}${t.n > 1 ? `<span class="po2-x">×${t.n}</span>` : ''}${poEditBtn(id)}</div>`; }).join('')}</div>
      <div class="pack-open-foot" id="poFoot"><p>${[nNew ? `<b>${nNew} new card${nNew===1?'':'s'}!</b>` : ''].concat(bits).filter(Boolean).join(' · ')}</p>${footActions()}</div>
    </div>`;
    poClearFlights();
    wireFoot(); wireView(); wireEdit(); wireTilt();
    sfx('gold');
  };
  let showSession = ()=>{
    phase = 'session';
    const all = sessionPacks(), tally = new Map(); const levels = [];
    all.forEach(({o})=>{ if(o.leveledId) levels.push(o.leveledId);
      o.results.forEach(r=>{ const k = r.id + (r.foil ? '|' + (r.finish||'foil') : '') + (r.shiny ? '|s' : ''); const t = tally.get(k) || {n:0, isNew:false, id:r.id, r}; t.n += 1 + (r.bonusCopy ? 1 : 0); t.isNew = t.isNew || r.isNew; t.seenNew = t.seenNew || r.seenNew; tally.set(k, t); }); });
    const did = k=> tally.get(k).id;
    const ids = [...tally.keys()].sort((a,b)=> (tally.get(b).isNew - tally.get(a).isNew) || (tierOf(did(b)) - tierOf(did(a))) || (defOf(did(a)).name||'').localeCompare(defOf(did(b)).name||'') || (a < b ? -1 : 1));
    const nNew = new Set(ids.filter(k=> tally.get(k).isNew).map(did)).size;
    const kinds = [...new Set(all.map(x=> x.pack.icon + ' ' + x.pack.name))];
    const bits = []; if(levels.length) bits.push(packLevelUpsHTML(levels, defs));
    overlay.innerHTML = `<div class="po2-top"><span class="po2-count">${escapeHtml(TX('ui.pl1-session-title', {n: all.length}))}</span></div><div class="po2-stage po2-summary po2-all pl1-session">
      <p class="pl1-session-kinds">${kinds.map(k=> `<span>${escapeHtml(k)}</span>`).join('')}</p>
      <div class="po2-sum-grid is-dense">${ids.map(k=>{ const t = tally.get(k), id = t.id; return `<div class="po-card is-flipped po2-sum-card ${t.isNew?'is-new':''}${t.n > 1 ? ' res3-pile' : ''  }" style="--c:${Math.min(3, t.n - 1)}" data-c="${Math.min(3, t.n - 1)}" data-poview="${id}" ${poPullAttrs(t.r)} tabindex="0" role="button" aria-label="View ${escapeAttr(defOf(id).name||id)} large">${poTile(defOf(id), {editable:false, size:'full', extraClass: [tierOf(id) >= 4 ? holoClass(defOf(id)) : '', pullClass(t.r, defOf(id))].filter(Boolean).join(' ')})}${ui23CardTagsHTML(t.seenNew, t.isNew, 'po2-new-tag')}${t.n > 1 ? `<span class="po2-x">×${t.n}</span>` : ''}${poEditBtn(id)}</div>`; }).join('')}</div>
      <div class="pack-open-foot" id="poFoot"><p>${[nNew ? `<b>${nNew} new card${nNew===1?'':'s'}!</b>` : ''].concat(bits).filter(Boolean).join(' · ')}</p>${footActions()}</div>
    </div>`;
    poClearFlights();
    wireFoot(); wireView(); wireEdit(); wireTilt();
    sfx('gold');
  };
  const wireTilt = ()=>{ const cards = [...overlay.querySelectorAll('.po2-sum-card')];
    if(!reduce && cards.length > 2 && window.ProcFX && ProcFX.ripple) setTimeout(()=>{ try{ if(cards[0].isConnected) ProcFX.ripple(cards, {from:0, amount:.7}); }catch(e){} }, 420);
    cards.forEach(c=>{
    if(reduce) return;
    c.addEventListener('pointermove', e=>{ const r = c.getBoundingClientRect(); const x = (e.clientX - r.left)/r.width - .5, y = (e.clientY - r.top)/r.height - .5;
      c.style.transform = `perspective(700px) rotateY(${(x*16).toFixed(1)}deg) rotateX(${(-y*14).toFixed(1)}deg) scale(1.04)`; });
    c.addEventListener('pointerleave', ()=>{ c.style.transform = ''; });
  }); };
  let gatherPile = ()=>{
    const all = []; opened.forEach(o=> o.results.forEach(r=> all.push(r)));
    const tierOfR = r=> tierOf(r.id);
    all.sort(()=> Math.random() - .5); all.sort((a, b)=> tierOfR(a) - tierOfR(b));
    let pile = all;
    if(all.length > 100){ const by = new Map(); all.forEach(r=>{ const k = r.id + '|' + (r.foil ? (r.finish||'foil') : '') + (r.shiny ? '|s' : ''); const g = by.get(k), add = 1 + (r.bonusCopy ? 1 : 0); if(g){ g.count += add; g.isNew = g.isNew || r.isNew; } else by.set(k, Object.assign({}, r, {count:add, bonusCopy:false})); }); pile = [...by.values()]; }
    showReveal({results: markFirstNew(pile), isPile: true});
  };
  let tableFrom = 0;
  let showTable = ()=>{
    phase = 'table';
    if(opened.length >= 100) return showCrate();
    const shown = opened.slice(tableFrom, tableFrom + 10);
    overlay.innerHTML = topBar() + `<div class="po2-stage po2-table-stage">
      <div class="po2-table" id="poTable" style="--n:${shown.length}; --per:${(()=>{ const rows = Math.ceil(shown.length / 5); return Math.ceil(shown.length / rows); })()}">${shown.map((o, i)=> `<div class="po2-tpack ${o.glow ? 'has-glow' : ''} ${o.jackpot ? 'is-jackpot' : ''}" data-ti="${i}" style="--i:${i}; ${o.glow ? `--glow:${rarityStops(o.glow.rarity)[0]};` : ''}">${boosterHTML(pack)}<span class="po2-tpack-cut"></span></div>`).join('')}
        <div class="po2-slash" id="poSlash" aria-hidden="true"></div></div>
      ${opened.length > 10 ? `<p class="po2-hint">Packs ${tableFrom + 1}–${tableFrom + shown.length} of ${opened.length}</p>` : ''}
    </div>
    <div class="po2-hint" id="poHint" aria-live="polite">Slash across the packs to open them</div>`;
    wireTop();
    const tbl = overlay.querySelector('#poTable'), slash = overlay.querySelector('#poSlash'), hint = overlay.querySelector('#poHint');
    const packs = [...tbl.querySelectorAll('.po2-tpack')];
    let sx = null, minX = 0, maxX = 0, finished = false;
    const openOne = pk=>{ if(pk.classList.contains('is-open')) return; pk.classList.add('is-open'); burst(pk, ['✨','🐾'], 5); sfx('pageTurn');
      const left = packs.filter(p=> !p.classList.contains('is-open')).length;
      hint.textContent = left ? `${left} still sealed` : '';
      if(!left && !finished){ finished = true; sfx('gold'); if(opened.slice(tableFrom, tableFrom + 10).some(o=> o.jackpot)) sfx('rareRise', true);
        later(()=>{ tableFrom += 10; if(tableFrom < opened.length) showTable(); else { tbl.classList.add('is-gathering'); later(gatherPile, 700); } }, 750); } };
    const hitAt = (x, y)=> packs.forEach(pk=>{ const r = pk.getBoundingClientRect(); if(x >= r.left && x <= r.right && y >= r.top - 12 && y <= r.bottom + 12) openOne(pk); });
    tbl.addEventListener('pointerdown', e=>{ sx = e.clientX; minX = maxX = e.clientX; try{ tbl.setPointerCapture(e.pointerId); }catch(_){} hitAt(e.clientX, e.clientY); });
    tbl.addEventListener('pointermove', e=>{
      const r = tbl.getBoundingClientRect();
      if(sx === null && e.pointerType !== 'mouse') return;
      minX = sx === null ? e.clientX : Math.min(minX, e.clientX); maxX = sx === null ? e.clientX : Math.max(maxX, e.clientX);
      if(sx !== null){ slash.style.left = (minX - r.left) + 'px'; slash.style.width = (maxX - minX) + 'px'; slash.style.top = (e.clientY - r.top) + 'px'; slash.classList.add('is-on'); }
      hitAt(e.clientX, e.clientY);
    });
    const up = ()=>{ if(sx === null) return; sx = null; slash.classList.remove('is-on'); };
    tbl.addEventListener('pointerup', up); tbl.addEventListener('pointercancel', up);
    tbl.tabIndex = 0; tbl.addEventListener('keydown', e=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); const next = packs.find(p=> !p.classList.contains('is-open')); if(next) openOne(next); } });
    packs.forEach(pk=> pk.addEventListener('click', ()=> openOne(pk)));
    tbl.focus({preventScroll:true});
  };
  let showCrate = ()=>{
    phase = 'table';
    overlay.innerHTML = topBar() + `<div class="po2-stage po2-crate-stage">
      <button type="button" class="po2-crate" id="poCrate" aria-label="Pry open the crate of ${opened.length} packs"><span class="po2-crate-lid"></span><span class="po2-crate-body"><b>${opened.length}</b><small>${escapeHtml(pack.name)}s</small></span><span class="po2-crate-stamp">${boosterHTML(pack)}</span></button>
    </div><div class="po2-hint" id="poHint" aria-live="polite">Tap the crate to pry it open</div>`;
    wireTop();
    const crate = overlay.querySelector('#poCrate');
    crate.onclick = ()=>{ if(crate.classList.contains('is-open')) return; crate.classList.add('is-open'); sfx('swipeTone'); sfx('gold'); burst(crate, [pack.icon, '✨', '🐾', '🌟'], 40); if(opened.some(o=> o.jackpot)) later(()=> sfx('rareRise', true), 400); later(gatherPile, 1300); };
    crate.focus({preventScroll:true});
  };
  const poFailed = new Set();
  const poGuard = (name, fn, next)=> (...a)=>{
    if(poFailed.has(name)){ return next ? next() : close(); }
    try{ return fn(...a); }
    catch(e){ poFailed.add(name); console.error('[Bramblewood] pack opener: ' + name, e); clearTimers(); poClearFlights(); try{ return next ? next() : close(); }catch(e2){ console.error('[Bramblewood] pack opener: fallback', e2); close(); } }
  };
  const poClose = ()=> close();
  showSummary = poGuard('summary', showSummary, poClose); showAll = poGuard('all', showAll, poClose); showSession = poGuard('session', showSession, poClose);
  showPack = poGuard('pack', showPack, ()=> showSummary()); showReveal = poGuard('reveal', showReveal, ()=> (deckO && deckO.isPile) || phase === 'table' ? showAll() : showSummary());
  gatherPile = poGuard('pile', gatherPile, ()=> showAll()); showTable = poGuard('table', showTable, ()=> showAll()); showCrate = poGuard('crate', showCrate, ()=> showAll());
  const poRecover = ()=>{ if(overlay.hidden) return; clearTimers(); if(phase === 'pack' || phase === 'reveal') showSummary(); else if(phase === 'table') showAll(); else close(); };
  onKey = e=>{
    if(overlay.hidden) return;
    if(e.key === 'Escape'){
      e.preventDefault(); e.stopImmediatePropagation();
      if(phase === 'table' || (deckO && deckO.isPile && phase === 'reveal')){ clearTimers(); showAll(); } else if(phase === 'pack' || phase === 'reveal'){ clearTimers(); showSummary(); } else close();
    }
  };
  document.addEventListener('keydown', onKey, true);
  packOpenStop = close;
  if(bundle && opened.length >= 10 && !opts.oneByOne) showTable(); else showPack();
}
function packOddsRows(pack){
  if(pack.clan) return clanOddsRows(pack.clan);
  const defs = getCardDefs(), by = {}, add = (k, v)=>{ k = packRarityClass(k); by[k] = (by[k] || 0) + v; };
  const slots = pack.slots || [[0, 1]], total = slots.reduce((t, x)=> t + x[1], 0), top = packJackpotIds(pack, defs), j = top.length ? PACK_JACKPOT_CHANCE : 0;
  slots.forEach(([pool, n])=>{ const q = pool ? packSlotPack(pack, pool, n) : pack, o = packOddsSummary(q), by = o.packNo ? o.by : packDrawOdds(o, defs, q.cards || PACK_DEFAULT_CARDS), tot = o.packNo ? o.tot || 1 : 1; Object.keys(by).forEach(k=> add(k, (1 - j) * n / total * by[k] / tot)); });
  top.forEach(id=> add(defs[id].rarity, j / top.length));
  const met = Object.keys(by).filter(k=> by[k] > 0 && rarityRevealedForPlayer(k)).sort((a, b)=> RARITY_TIER_BANDS.indexOf(a) - RARITY_TIER_BANDS.indexOf(b)), rest = 1 - met.reduce((t, k)=> t + by[k], 0);
  return met.map(k=> [k, by[k]]).concat(rest > 1e-6 ? [[null, rest]] : []);
}
function packDrawOdds(o, defs, n){
  const num = {}, out = {}; o.pool.forEach(id=>{ const k = defs[id].rarity || 'common'; num[k] = (num[k] || 0) + 1; });
  const w = {}; Object.keys(num).forEach(k=> w[k] = (o.by[k] || 0) / num[k]);
  const draw = (i, p, num)=>{ const tot = Object.keys(num).reduce((t, k)=> t + num[k] * w[k], 0); if(i < n && tot > 0) Object.keys(num).forEach(k=>{ const q = p * num[k] * w[k] / tot; if(q > 0){ out[k] = (out[k] || 0) + q / n; draw(i + 1, q, Object.assign({}, num, {[k]: num[k] - 1})); } }); };
  draw(0, 1, num); return out;
}
function openPackView(pack){
  const rows = packOddsRows(pack), name = k=> k ? rarityLabelOf(k) : '???', inside = TX('ui.pk-inside'), id = packPicId(pack);
  const s = bwSheet({title: pack.name, body: `<div class="pk-hold" style="--tint:${packTint(pack)}">${detailCardHTML(null, {cls:'pk-obj', shadow:true, label: TX('ui.pk-turn'), tile: packFrontHTML(pack) + packLabelHTML(pack),
      backHTML: `<span class="pk-pic" style="background:linear-gradient(105deg, transparent 16%, rgba(255,255,255,.2) 26%, transparent 38%), url(${packPic('back')}) 0 0/100% 100% ${packTint(pack)}; background-blend-mode:normal, multiply; -webkit-mask:url(${packPic('back')}) 0 0/100% 100%; mask:url(${packPic('back')}) 0 0/100% 100%"></span><span class="pk-odds"><b>${escapeHtml(inside)}</b><small>${escapeHtml(TX('ui.pk-each'))}</small>${rows.map(([k, v])=> `<span><i style="background:${k ? rarityStops(k)[0] : '#8a7a66'}"></i>${escapeHtml(name(k))}<em>${fmtDropPct(v)}</em></span>`).join('')}</span>`})}
    <button type="button" class="btn ghost">↻ ${escapeHtml(TX('ui.pk-turn'))}</button><p class="sr-only" aria-live="polite"></p></div>`});
  const say = s.el.querySelector('.sr-only'), ctl = mountDetailCard(s.el, {onFace: f=>{ say.textContent = f === 'back' ? inside + ' ' + rows.map(([k, v])=> name(k) + ' ' + fmtDropPct(v)).join(', ') : pack.name; }});
  s.el.querySelector('.pk-hold > .btn').onclick = ()=> ctl.flip(1);
}
