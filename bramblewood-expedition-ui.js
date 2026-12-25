// 2026-12-25 (package EXSHELL1, owner 12-25 09:50 / 09:56): the Expedition's screens, moved out of arena_app.js (concatenated after it, then cut into
// assets/js/grp-expedition.<hash>.js, loaded on the first visit). Styles: bramblewood-expedition-ui.css.
// ROGUE2_UI:BEGIN (2026-12-16, package ROGUE5): the Expedition's screens on the run model; every change goes through expeditionUpdate, so the save is written after each stop.
// The screen follows the saved run (a reload or a cloud merge lands on the same one); expView only holds the pages that are not the run's own.
function expKindText(k){ return k === 'fight' ? TX('ui.ex-k-fight') : k === 'elite' ? TX('ui.ex-k-elite') : k === 'event' ? TX('ui.ex-k-event') : k === 'peddler' ? TX('ui.ex-k-peddler') : k === 'camp' ? TX('ui.ex-k-camp') : k === 'rival' ? TX('ui.ex-rival')
  : k === 'lab' ? TX('ui.ex-k-lab') : k === 'forge' ? TX('ui.ex-k-forge') : k === 'altar' ? TX('ui.ex-k-altar') : k === 'temple' ? TX('ui.ex-k-temple') : TX('ui.ex-k-boss'); }
const EXP_ICON = {fight:'⚔️', elite:'💀', event:'❓', peddler:'🛒', camp:'🔥', boss:'👑', rival:'⚔️', lab:'🧪', forge:'⚒️', altar:'🕯️', temple:'🏛️'}; // ROGUE7 (2026-12-23): + the activities
function expBoonText(b){ return b === 'hearty' ? TX('ui.ex-b-hearty') : b === 'armor' ? TX('ui.ex-b-armor') : b === 'thorns' ? TX('ui.ex-b-thorns') : b === 'flying' ? TX('ui.ex-b-flying') : TX('ui.ex-b-poison'); }
function expShapeText(k){ return k === 'lean' ? [TX('ui.ex-s-lean'), TX('ui.ex-s-lean-d')] : k === 'trim' ? [TX('ui.ex-s-trim'), TX('ui.ex-s-trim-d')] : k === 'twin' ? [TX('ui.ex-s-twin'), TX('ui.ex-s-twin-d')] : [TX('ui.ex-s-prime'), TX('ui.ex-s-prime-d')]; }
// ROGUE7 (2026-12-23, OWNER1223-ROGUE2): an artefact's look: icon, name, its effect lines (one TX text each, so each translates), rarity and tier.
// The four first relics keep their texts; a perk artefact reads as its Wildpaths perk.
function expRelicInfo(id){
  const R = BramblewoodRogue, a = Object.prototype.hasOwnProperty.call(R.ARTS, id) ? R.ARTS[id] : {t: 1, r: 'common', fx: {}}, out = {icon: a.i || '🏺', name: String(id), lines: [], r: a.r, t: a.t};
  const old = {oldMap: 'oldmap', satchel: 'satchel', mossyStone: 'moss', purse: 'purse'}[id];
  if(old){ out.name = TX('ui.ex-r-' + old); out.lines = old !== 'satchel' ? expFxLines(a.fx) /* 2026-12-25: the number this run pays, not the old economy's (EXBAL2: the Old Map too, a way out in a loop run) */ : [TX('ui.ex-r-' + old + '-d')]; }
  else if(Object.prototype.hasOwnProperty.call(R.PERK_TOP, id)){ for(const t of WILDPATH_TREES){ const n = t.nodes.find(x=> x.id === id); if(n){ out.icon = n.icon; out.name = n.name; out.lines = [n.desc]; } } }
  else if(a.i){ out.name = TX('ui.ex-a-' + id); out.lines = expFxLines(a.fx); }
  out.desc = out.lines.join(' · ');
  return out;
}
const EXP_KW_N = new Set(['armor', 'thorns', 'poison', 'bleed', 'regen', 'shield']);
function expSkillText(k, v){ return EXP_KW_N.has(k) ? TX('ui.ex-kw-' + k, {n: v}) : TX('ui.ex-kw-' + k); }
function expWhoText(f){ return TX('ui.ex-who-' + (/^skill:/.test(f) ? f.slice(6) : f)); }
// The fx language as lines a player reads (bramblewood-rogue.js ROGUE7 lists the keys).
function expFxLines(fx){
  const live = expeditionLoad().run; fx = BramblewoodRogue.fxOf(live && !live.over ? live : {loop: BramblewoodRogue.LOOP_V}, fx); // EXLOOP1-UI: Shell amounts as the run counts them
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
function expArtLines(lines){ return lines.map(l=> `<span class="ex-s">${escapeHtml(l)}</span>`).join(''); }
function expRarityStyle(r){ const d = RARITY_DEFS.find(x=> x.key === r); return d ? `style="--ex-rar:${escapeAttr(d.color)}"` : ''; }
function expArtLine(id, attrs, extra){ const a = expRelicInfo(id);
  return `<button type="button" class="ex-line ex-art" ${expRarityStyle(a.r)} ${attrs || ''}><i aria-hidden="true">${a.icon}</i><span><b>${escapeHtml(a.name)}</b><span class="ex-s ex-rar">${escapeHtml(rarityLabelOf(a.r))} · ${escapeHtml(TX('ui.ex-tier', {n: a.t}))}</span>${expArtLines(a.lines)}${extra || ''}</span></button>`; }
// FIELDKINDS1 rows for the run's fields in a fight (icon and card colour; words: TX ui.fk-ex<Kind>-name / ui.fk-ex<Kind>)
try{ Object.assign(FIELD_KIND_LOOK, {exMend:['💚', 'forest'], exHardy:['🌱', 'meadow'], exArmour:['🛡️', 'alpine'], exTithe:['💰', 'forest'], exGuards:['🛡️', 'alpine'], exRaptors:['🦅', 'alpine'],
  exChill:['🥶', 'tundra'], exSting:['🌿', 'swamp'], exWetFoe:['💧', 'water']}); }catch(e){}
function expThumb(id, defs, o){ const d = defs[id] || {}; o = o || {}; // o.pop: the id the card pop reads (EXPASYNC5L: a v 4 card's Level 10 copy)
  return `<${o.tag || 'span'} class="ex-th${o.sel ? ' sel' : ''}" ${o.attrs || ''}${o.pop ? ` data-defid="${escapeAttr(o.pop)}"` : ''} aria-label="${escapeAttr((d.name || id) + (o.n > 1 ? ' ×' + o.n : '') + (o.lv ? ' ' + TX('ui.ex-lv', {n: o.lv}) : ''))}"><i style="background-image:url('${escapeAttr(d.art || '')}')"></i>${o.n > 1 ? `<b>×${o.n}</b>` : ''}${o.lv ? `<em>${o.lv}</em>` : ''}<u>${escapeHtml(d.name || id)}</u></${o.tag || 'span'}>`; }
function expArmyHTML(run, defs, sel){ return `<div class="ex-thumbs">${Object.keys(run.army).sort().map(id=> expThumb(id, defs, {n: run.army[id], lv: run.levels[id], tag: sel ? 'button' : 'span', attrs: sel ? `type="button" data-ex="selcard" data-v="${escapeAttr(id)}"` : '', sel: sel && expSelect.ids.includes(id)})).join('')}</div>`; }
// 2026-12-25 (package EXSHELL1): the Expedition's shell: its own header (back, the way to the main game, your profile), a painting behind every screen and a host on the activities.
const EXP_SCENE = {front: 'marena', leader: 'mdg', start: 'mtg', fight: 'marena', boss: 'm11', steps: 'm1', camp: 'msf', shop: 'mp', lab: 'mz', altar: 'm2-2', temple: 'm2', event: 'm1', map: 'mh', ten: 'm21', won: 'm21', end: 'mbs', history: 'mc', tree: 'mu', unlocks: 'mv', profile: 'my-2', card: 'my-2'};
const EXP_HOST = {lab: 'bogfire-newt', forge: 'gravel-mole', altar: 'mire-witch-heron', camp: 'fire-salamander', shop: 'dune-packrat', temple: 'ford-giant-salamander'};
function expSceneSet(k){ document.body.style.setProperty('--ex-dim', ['tree', 'unlocks', 'profile', 'card', 'history'].includes(k) ? '.55' : '0'); // the list pages: their words need a quieter painting
  document.body.style.setProperty('--ex-art', k === 'forge' ? 'var(--forge-art)' : `url(${artUrl('battlefields/' + (EXP_SCENE[k] || 'marena'))})`); }
function expHeroHTML(k, title, sub){ const d = referenceBaseDefs()[EXP_HOST[k]];
  return `<div class="ex-hero">${d && d.art ? `<i class="ex-host" style="background-image:url('${escapeAttr(d.art)}')" aria-hidden="true"></i>` : ''}<h2>${escapeHtml(title)}</h2>${sub ? `<p>${escapeHtml(sub)}</p>` : ''}</div>`; }
function expMeBtnHTML(){ const n = BramblewoodExProgress.levelOf(expProgressLoad(expeditionLoad().meta).xp).level;
  return `<button type="button" class="ex-me" data-ex="profile" aria-label="${escapeAttr(TX('ui.exs-profile') + ': ' + TX('ui.ex5-lv', {n}))}">${avatarHTML(loadAvatar(), 38)}<span>${escapeHtml(TX('ui.ex-lv', {n}))}</span></button>`; }
const expIconBtn = (a, icon, label)=> `<button type="button" class="ex-x" data-ex="${a}" aria-label="${escapeAttr(label)}" title="${escapeAttr(label)}">${icon}</button>`;
// The way back to the main game is the title logo, as in the main game (owner 12-25 10:38: no main-menu item or button of its own).
function expHeadHTML(scr, title){ const front = scr === 'front', say = 'Bramblewood Arena: ' + TX('ui.nav4-main-menu');
  const logo = `<button type="button" class="ex-logo" data-ex="menu" aria-label="${escapeAttr(say)}" title="${escapeAttr(say)}"><span aria-hidden="true">🌰</span>${front ? '<b aria-hidden="true">Bramblewood</b>' : ''}</button>`;
  const back = front ? '' : expIconBtn(scr === 'card' ? 'profile' : 'front', '‹', TX('ui.ex-back'));
  return `<div class="ex-head${front ? ' ex4-top' : ''}">${logo}${back}${title ? `<h1>${escapeHtml(title)}</h1>` : '<span class="ex-gap"></span>'}${front ? expIconBtn('replay', 'ⓘ', TX('ui.ex-how')) : ''}${scr === 'profile' || scr === 'card' ? '' : expMeBtnHTML()}</div>`; }
// the next match's bramble (CRIT3-1: nine options trade its Health): the round's, plus the run's own gains, costs and a Rest
function expBramble(run){ const R = BramblewoodRogue, p = run.pending, r = R.fightRound(run);
  const cut = p && p.k === 'fight' && p.kind === 'fight' && p.foe ? R.fightMods(expV4Side(p.foe, r)).foeHp || 0 : 0; // a known foe's "bramble weaker" (the match's own sum)
  return Math.max(1, Math.round((Math.min(R.EX.RD.HP[1], R.EX.RD.HP[0] + r) + (R.fightMods(Object.assign({}, run, {round: r})).hp || 0)) * (1 - Math.min(R.EX.FOE_HP_CAP, cut) / 100))) + 2 * (R.relicRanks(run).r1 || 0); } // + the Hearty Bramble perk (applyPerkRanks)
// what an option (or Rest) does to the next fight's bramble, from a dry run on a copy; a card option takes its first legal cards (the Health is the same for any)
function expBrambleAfter(run, key, o){ try{ const R = BramblewoodRogue, ctx = expeditionCtx(), c = JSON.parse(JSON.stringify(run)), need = o && R.OPT[o.id] ? R.OPT[o.id].need : 0, ids = [];
  for(let i = 0; i < need; i++) ids.push(R.optTargets(ctx, run, o, i).find(x=> !ids.includes(x)));
  if(!R.choose(ctx, c, need === 1 ? {pick: key, card: ids[0]} : need ? {pick: key, cards: ids} : {pick: key}, Date.now()) || !c.pending) return ''; const a = expBramble(run), b = expBramble(c); return a === b ? '' : `🌿 ${a} → ${b}`; }catch(e){ return ''; } }
let expDid = ''; // CRIT3-2: what the last activity choice did, shown once on the next screen
function expProfileHTML(st, scr){
  const av = loadAvatar(), name = myProfile && myProfile.name ? myProfile.name : TX('ui.nv-vs-you'), p = expProgressLoad(st.meta);
  const card = `<div class="ex6-card">${ui16PlayerCardHTML(av, name, {size: 60, cls: 'cos2-pcard'})}</div>`;
  const onCard = ['profile', 'avatar', 'title', 'name-effect', 'banner', 'border', 'decor', 'pet'], cats = COS2_CAT_ORDER.filter(c=> onCard.includes(c) === (scr === 'card'));
  const looks = `<div id="cos2Inline" class="cos2-inline" data-cats="${cats.join(' ')}"></div>`;
  if(scr === 'card') return expHeadHTML('card', TX('ui.exs-edit')) + card + `<div class="panel">${looks}</div>`;
  const ach = BramblewoodExProgress.achievementsView(p, {}), got = ach.filter(a=> a.done).length;
  const badges = ach.slice().sort((a, b)=> !!b.done - !!a.done).map(a=> `<button type="button" class="ex6-badge${a.done ? '' : ' off'}" data-ex="badge" data-v="${escapeAttr(a.id)}" aria-label="${escapeAttr(_t(a.name) + ': ' + _t(a.desc) + (a.done ? ' ✓' : ''))}" title="${escapeAttr(_t(a.name))}">${escapeHtml(a.icon)}</button>`).join('');
  return expHeadHTML('profile', TX('ui.exs-profile')) + card + `<div class="ex-center"><button type="button" class="btn" data-ex="card">✏️ ${escapeHtml(TX('ui.exs-edit'))}</button></div>${rankExpHTML() /* RANK2 (2026-12-25) */}${expLevelHTML(p, true)}${expStatsHTML(p)}
    <div class="panel"><h2>${escapeHtml(TX('ui.ex5-badges', {n: got, max: ach.length}))}</h2><div class="ex6-badges">${badges}</div></div>
    <div class="panel"><h2>${escapeHtml(TX('ui.exs-looks'))}</h2>${looks}</div>`;
}
// 2026-12-25 (package EXLOOP1-UI, owner 12-25 10:58; docs/design/exloop1-2026-12-25.md): after every fight one screen: the reward, then the Shop drops over the
// scene with the round's system splashed across it first, and the two ways out start the next fight. A tap skips the splash; reduced motion and Effects off cut.
let expSwap = null, expShopSeen = '', expLeaving = false;
const expMoves = ()=> fxAtLeast('low') && !reducedMotion();
const expSysArt = k=> k === 'forge' ? 'var(--forge-art)' : `url(${artUrl('battlefields/' + (EXP_SCENE[k] || 'marena'))})`;
const expHostIcon = k=>{ const d = referenceBaseDefs()[EXP_HOST[k]]; return d && d.art ? `<i class="ex-host" style="background-image:url('${escapeAttr(d.art)}')" aria-hidden="true"></i>` : ''; };
function expGoodHTML(run, it){
  const defs = referenceBaseDefs(), why = it.sold ? TX('ui.exs-sold') : it.ok ? '' : run.shells < it.price ? TX('ui.exs-dear') : TX('ui.exs-cant'), price = `<span class="ex-s ex-price">${it.sold ? '✓' : '🐚 ' + it.price}${it.full > it.price && !it.sold ? ` <s>${it.full}</s>` : ''}</span>`, attrs = `type="button" data-ex="buy" data-v="${it.i}" ${it.ok && !it.sold ? '' : 'disabled'}`;
  let body = '';
  if(it.t === 'card') body = `<button ${attrs} class="ex-offer" aria-label="${escapeAttr(((defs[it.id] || {}).name || it.id) + ', ' + it.price)}">${cardTileHTML(expV4Def(it.id, run), {inPlay: true})}</button>`;
  else if(it.t === 'relic'){ const r = expRelicInfo(it.id); body = `<button ${attrs} class="ex-offer ex-text ex-art" ${expRarityStyle(r.r)}><i class="ex-ico" aria-hidden="true">${r.icon}</i><span class="ex-s ex-boon">${escapeHtml(r.name)}</span>${expArtLines(r.lines)}</button>`; }
  else body = `<button ${attrs} class="ex-offer ex-text">${expThumb(it.o.card, defs, {pop: expV4Id(it.o.card, run)})}<span class="ex-s ex-boon">✨ ${escapeHtml(expBoonText(it.o.b))}</span></button>`;
  return `<div class="ex7-good${it.t === 'card' ? '' : ' wide'}${it.sold ? ' sold' : ''}">${body}<div class="ex7-under">${price}${it.sold ? '' : `<button type="button" class="ex7-hold" data-ex="hold" data-v="${it.i}" aria-pressed="${!!it.held}" aria-label="${escapeAttr(TX(it.held ? 'ui.exs-held' : 'ui.exs-hold'))}" title="${escapeAttr(TX(it.held ? 'ui.exs-held' : 'ui.exs-hold'))}">📌</button>`}</div>${why ? `<span class="ex-s ex7-why">${escapeHtml(why)}</span>` : ''}</div>`;
}
function expShopViewHTML(run){
  const R = BramblewoodRogue, v = R.shopView(expeditionCtx(), run); if(!v) return '';
  const key = [run.id, run.round, run.wins, run.losses, run.draws, run.boss ? 1 : 0].join(':'), drop = key !== expShopSeen && expMoves(); expShopSeen = key;
  const sys = v.sys ? expKindText(v.sys) : '', trim = v.items.find(x=> x.t === 'trim');
  const banner = v.sys ? `<button type="button" class="ex7-sys${v.used ? ' used' : ''}" data-ex="entersys" style="--ex7-art:${escapeAttr(expSysArt(v.sys))}" ${v.used ? 'disabled' : ''}>${expHostIcon(v.sys)}<b>${escapeHtml(sys)}</b><span>${escapeHtml(v.used ? TX('ui.exs-done') : TX('ui.exs-enter'))}</span></button>` : '';
  const way = (k, i)=> `<button type="button" class="btn primary" data-ex="way" data-v="${i}"><span>${v.boss ? `<span aria-hidden="true">👑</span> ${escapeHtml(TX('ui.ex-k-boss'))}` : escapeHtml(TX('ui.pro-fight'))}</span><small>${escapeHtml(TX('ui.exs-then', {name: (EXP_ICON[k] || '🔥') + ' ' + expKindText(k)}))}</small></button>`;
  const heart = R.healsNext(run) && !(v.boss && !R.EX.BOSS.COUNTS);
  return `<div class="ex7-shop${drop ? ' drop' : ''}">${banner}
    <div class="ex7-goods">${v.items.filter(x=> x.t !== 'trim').map(it=> expGoodHTML(run, it)).join('')}</div>
    <div class="ex-row ex7-tools"><button type="button" class="btn" data-ex="reroll" ${v.reroll.ok ? '' : 'disabled'}><span aria-hidden="true">🔄</span> ${escapeHtml(TX('ui.exs-reroll'))} 🐚 ${v.reroll.price}</button>
      ${trim && !trim.sold ? `<button type="button" class="btn" data-ex="trim" data-v="${trim.i}" ${trim.ok ? '' : 'disabled'}><span aria-hidden="true">✂️</span> ${escapeHtml(TX('ui.ex-s-trim'))} 🐚 ${trim.price}</button>` : ''}</div>
    ${heart ? `<p class="ex-sub ex7-heart">❤️ ${escapeHtml(TX('ui.exs-heart-next'))}</p>` : ''}<div class="ex7-ways">${v.path.map(way).join('')}</div>
    ${drop && v.sys && !v.used ? `<button type="button" class="ex7-splash" data-ex="splash" style="--ex7-art:${escapeAttr(expSysArt(v.sys))}" aria-label="${escapeAttr(sys)}">${expHostIcon(v.sys)}<h2>${escapeHtml(sys)}</h2></button>` : ''}</div>`;
}
function expRewardHTML(run){
  const R = BramblewoodRogue, st = run.pending.steps[0]; // a saved offer whose card is gone is left out; the cash-out still moves on
  return `<div class="panel ex-center ex7-reward"><h2>${escapeHtml(TX('ui.ex-pick-card'))}</h2><div class="ex-offers">${st.o.map((id, i)=>{ const d = expV4Def(id, run); return !d ? '' : `<button type="button" class="ex-offer" data-ex="take" data-v="${i}" aria-label="${escapeAttr(d.name || id)}">${cardTileHTML(d, {inPlay: true})}</button>`; }).join('')}</div>
    <button type="button" class="btn ex7-cash" data-ex="choose" ${expC({skip: true})}>+${R.cashOut(run)} 🐚 ${escapeHtml(TX('ui.exs-cash'))}</button></div>`;
}
// a new card may take another's place (the swap): the army lights up; Keep all adds it
function expSwapHTML(run){
  const R = BramblewoodRogue, defs = referenceBaseDefs(), out = R.swapTargets(expeditionCtx(), run, expSwap.id);
  return `<div class="panel ex-center"><div class="ex-offers">${`<div class="ex-offer">${cardTileHTML(expV4Def(expSwap.id, run), {inPlay: true})}</div>`}</div><p class="ex-sub">${escapeHtml(TX('ui.exs-swap'))}</p>
    <div class="ex-thumbs">${out.sort().map(id=> expThumb(id, defs, {n: run.army[id], tag: 'button', attrs: `type="button" data-ex="swap" data-v="${escapeAttr(id)}"`, pop: expV4Id(id, run)})).join('')}</div>
    ${R.choose(expeditionCtx(), JSON.parse(JSON.stringify(run)), expSwap.c, Date.now()) ? `<button type="button" class="btn primary big" data-ex="swap" data-v="">${escapeHtml(TX('ui.exs-keep'))}</button>` : ''}<button type="button" class="btn" data-ex="swapcancel">${escapeHtml(TX('ui.ex-cancel'))}</button></div>`;
}
// leaving the Shop rolls it up and starts the next fight (the boss shows its goals first)
function expWayOut(path, draw){
  if(expLeaving) return; const roll = expMoves() && document.querySelector('#playSubBody .ex7-shop'); expLeaving = true;
  const id = (expeditionLoad().run || {}).id, go = ()=>{ expLeaving = false;
    if(currentTab !== 'play' || playSubTab !== 'expedition' || expView !== 'play' || (expeditionLoad().run || {}).id !== id) return; // left in the 280 ms: no fight starts
    if(!expeditionDo((R2, ctx, run)=> R2.choose(ctx, run, {leave: true, path}, Date.now()))) return draw();
    const r = expeditionLoad().run; if(r && !r.over && r.pending.k === 'fight' && r.pending.kind === 'fight'){ if(!r.pending.foe) expeditionV4Foe(r.id); const x = startExpeditionFight(); if(x === 'started' || x === 'resumed') return; }
    draw(); };
  if(roll){ roll.classList.remove('drop'); roll.classList.add('roll'); setTimeout(go, 280); } else go();
}
function expHudHTML(run){ const R = BramblewoodRogue, n = R.armySize(run);
  return `<div class="ex-hud"><button type="button" class="ex-x" data-ex="leave" aria-label="${escapeAttr(TX('ui.ex-leave'))}">✕</button>
    <span class="ex-pill" role="img" aria-label="${escapeAttr(TX('ui.ex-hp-aria', {hp: run.hp, max: run.maxHp}))}">❤ <b>${run.hp}</b> / ${run.maxHp}</span>
    <span class="ex-pill" role="img" aria-label="${escapeAttr(TX('ui.ex-shells-aria', {n: run.shells}))}">🐚 ${run.shells}</span>
    <button type="button" class="ex-pill" data-ex="army" aria-expanded="${expArmyOpen}" aria-label="${escapeAttr(TX('ui.ex-army-aria2', {n, arts: run.relics.length}))}">🃏 ${n} · 🏺 ${run.relics.length}</button>
    <span class="ex-act">${escapeHtml(TX('ui.ex-act', {n: run.act}))}</span></div>
    ${expArmyOpen ? `<div class="ex-army panel">${expKitHTML(run)}${expArmyHTML(run, referenceBaseDefs(), false)}</div>` : ''}`;
}
// ROGUE7 (2026-12-23): what the run carries besides cards: artefacts (rarity colour, tap for the effect), the Temple's fields, the Forge's Bramble stats
function expKitHTML(run){
  const R = BramblewoodRogue, fm = R.fightMods(run), chip = (icon, name, tip, style)=> `<span class="ex-relic" ${style || ''} title="${escapeAttr(tip)}" aria-label="${escapeAttr(name + ': ' + tip)}"><i aria-hidden="true">${icon}</i>${escapeHtml(name)}</span>`;
  const arts = run.relics.map(id=>{ const a = expRelicInfo(id); return chip(a.icon, a.name, a.desc, expRarityStyle(a.r)); }).join('');
  const fields = (run.field || []).filter(id=> R.TEMPLE[id]).map(id=> chip(R.TEMPLE[id].i, TX('ui.ex-op-' + id), expFxLines(R.TEMPLE[id].fx).join(' · '))).join('');
  const br = [fm.arm ? TX('ui.ex-fx-arm', {n: fm.arm}) : '', fm.sh ? TX('ui.ex-fx-sh', {n: fm.sh}) : '', R.brOf(run).mend ? TX('ui.ex-fx-winHeal', {n: R.brOf(run).mend}) : ''].filter(Boolean);
  return (arts ? `<p class="ex-kit-h">${escapeHtml(TX('ui.ex-artefacts'))}</p><div class="ex-relics">${arts}</div>` : '') + (fields ? `<p class="ex-kit-h">${escapeHtml(TX('ui.ex-fields'))}</p><div class="ex-relics">${fields}</div>` : '')
    + (br.length ? `<p class="ex-chips">${br.map(t=> `<span class="ex-chip">🌿 ${escapeHtml(t)}</span>`).join('')}</p>` : '');
}
function expTile(id, defs, run, attrs, label){ const v4 = expIsV4(run), d = v4 ? expV4Def(id, run) : defs[id]; if(!d) return ''; if(v4 && !label) return `<button type="button" class="ex-offer" ${attrs}>${cardTileHTML(d, {inPlay: true})}</button>`; // EXPASYNC5L: a v 4 card, its Level 10 form, no level shown
  return `<button type="button" class="ex-offer" ${attrs}>${cardTileHTML(d, {inPlay: true})}<span class="ex-s ${label ? 'ex-boon' : ''}">${escapeHtml(label || TX('ui.ex-lv', {n: Math.max(1, BramblewoodRogue.armyLevel(run))}))}</span></button>`; }
const expC = o=> `data-c="${escapeAttr(JSON.stringify(o))}"`;
// The map is drawn here and nowhere else (ROGUE2-1: lanes); a different shape replaces expMapHTML and reachable() only.
function expMapHTML(run){
  const R = BramblewoodRogue, map = R.makeMap(run.seed, run.v)[run.act - 1], reach = R.reachable(run), path = run.path.slice(R.EX.ROWS * (run.act - 1)), X = [18, 50, 82], Y = {1: 88, 2: 64, 3: 40, 4: 14};
  const at = (r, l)=> r === 4 ? [50, Y[4]] : [X[l], Y[r]], went = (r, l)=> path[r - 1] === String(l);
  let lines = '', nodes = '';
  for(let r = 1; r < 4; r++) for(let l = 0; l < 3; l++) [l - 1, l, l + 1].filter(n=> n >= 0 && n < 3).forEach(n=>{
    if(r === 3 && n !== l) return; const a = at(r, l), b = at(r + 1, r === 3 ? 1 : n), on = went(r, l) && (r === 3 ? true : went(r + 1, n));
    lines += `<line class="${on ? 'went' : ''}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`; });
  for(let r = 1; r <= 4; r++) for(let l = 0; l < 3; l++){
    if(r === 4 && l !== 1) continue; const kind = r === 4 ? 'boss' : map[r - 1][l], p = at(r, l), nextOk = reach.some(s=> s.row === r && s.lane === (r === 4 ? 1 : l)), done = r <= path.length && went(r, l);
    const cls = `ex-n ${kind === 'boss' ? 'boss' : ''} ${done ? 'done' : nextOk ? 'next' : 'dim'}`, name = expKindText(kind), st = `left:${p[0]}%;top:${p[1]}%`;
    nodes += nextOk ? `<button type="button" class="${cls}" style="${st}" data-ex="enter" data-v="${r === 4 ? 1 : l}" aria-label="${escapeAttr(TX('ui.ex-stop-aria', {kind: name, row: r}))}"><i aria-hidden="true">${EXP_ICON[kind]}</i><span class="ex-s">${escapeHtml(name)}</span></button>`
      : `<span class="${cls}" style="${st}" role="img" aria-label="${escapeAttr(name)}"><i aria-hidden="true">${EXP_ICON[kind]}</i><span class="ex-s">${escapeHtml(name)}</span></span>`; }
  return `<div class="ex-board"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>${nodes}</div>
    <p class="ex-legend">${['fight', 'elite', 'event', 'lab', 'forge', 'altar', 'temple', 'peddler', 'camp', 'boss'].filter(k=> k === 'boss' || map.some(row=> row.includes(k))).map(k=> `<span class="ex-chip">${EXP_ICON[k]} ${escapeHtml(expKindText(k))}</span>`).join('')}</p>`; // ROGUE7 (2026-12-23): only this act's kinds
}
function expHandoffHTML(run){
  const p = run.pending, foe = expeditionFoeNode(run), defs = referenceBaseDefs(), rule = expeditionFightRule(run, loadResumeSnapshot()), name = foe ? foe.node.name : expKindText(p.kind);
  let old = ''; if(foe && BramblewoodRogue.fxSum(run, 'scout') > 0 && foe.node.deck){ // ROGUE7 (2026-12-23): the Old Map and the Star Map (fx scout)
    const ids = Object.keys(foe.node.deck); // Old Map: the foe's deck, read from its node (not from expeditionFightSetup, which resets the match cards)
    old = `<p class="ex-sub">${escapeHtml(TX('ui.ex-oldmap'))}</p><div class="ex-thumbs">${ids.sort().map(id=> expThumb(id, defs, {n: foe.node.deck[id]})).join('')}</div>`; }
  return `<div class="panel ex-center"><div class="ex-big" aria-hidden="true">${EXP_ICON[p.kind] || '⚔️'}</div><h2>${escapeHtml(name)}</h2><p class="ex-sub">${escapeHtml(expKindText(p.kind))} · ${escapeHtml(TX('ui.ex-act', {n: run.act}))}</p>${old}
    ${rule === 'lost' ? `<p class="ex-sub">${escapeHtml(TX('ui.ex-cutshort'))}</p>` : ''}${expTipHTML(run.done)}
    <button type="button" class="btn primary big" data-ex="fight">${escapeHtml(rule === 'resume' ? TX('ui.ex-resume') : rule === 'lost' ? TX('ui.ex-continue') : TX('ui.ex-tobattle'))}</button></div>`;
}
function expSelectHTML(run, defs){
  const need = expSelect.need, R = BramblewoodRogue, opt = expSelect.opt; // ROGUE7 (2026-12-23): an activity's option names the cards each pick may take (optTargets)
  const pool = opt ? [...new Set(R.optTargets(expeditionCtx(), run, opt, Math.min(expSelect.ids.length, need - 1)).concat(expSelect.ids))] : expSelect.only ? Object.keys(run.army).filter(id=> run.army[id] >= 2) : Object.keys(run.army);
  const t = opt ? expOptText(run, opt) : null; // CRIT3-2: the picker names what you are choosing for
  return `<div class="panel ex-center">${t ? `<h2>${escapeHtml((EXP_OPT_ICON[opt.id] || '✨') + ' ' + t.name)}</h2><p class="ex-sub">${escapeHtml(t.lines.join(' · '))}</p>` : ''}<h2>${escapeHtml(TX('ui.ex-choose-n', {n: need}))}</h2>${opt && opt.id === 'devour' ? `<p class="ex-sub">${escapeHtml(TX('ui.ex-devour-hint'))}</p>` : ''}<div class="ex-thumbs">${pool.sort().map(id=> expThumb(id, defs, {n: run.army[id], lv: run.levels[id], tag: 'button', attrs: `type="button" data-ex="selcard" data-v="${escapeAttr(id)}"`, sel: expSelect.ids.includes(id), pop: expIsV4(run) ? expV4Id(id, run) : null})).join('')}</div>
    <div class="ex-row"><button type="button" class="btn ghost" data-ex="selcancel">${escapeHtml(TX('ui.ex-cancel'))}</button><button type="button" class="btn primary" data-ex="selok" ${expSelect.ids.length === need ? '' : 'disabled'}>${escapeHtml(TX('ui.ex-confirm'))}</button></div></div>`;
}
function expStepHTML(run, defs){
  const s = run.pending.steps[0], R = BramblewoodRogue;
  if(s.t === 'card') return `<div class="panel"><h2>${escapeHtml(TX('ui.ex-pick-card'))}</h2><div class="ex-offers">${s.o.map((id, i)=> expTile(id, defs, run, `data-ex="choose" ${expC({pick: i})} aria-label="${escapeAttr((defs[id] || {}).name || id)}"`)).join('')}</div>
    <button type="button" class="btn ghost" data-ex="choose" ${expC({skip: true})}>${escapeHtml(TX('ui.ex-skip', {n: R.EX.SKIP_SHELLS}))}</button></div>`;
  if(s.t === 'boon') return `<div class="panel"><h2>${escapeHtml(TX('ui.ex-pick-boon'))}</h2><div class="ex-offers">${s.o.map((o, i)=> expTile(o.card, defs, run, `data-ex="choose" ${expC({pick: i})} aria-label="${escapeAttr(expBoonText(o.b) + ' · ' + ((defs[o.card] || {}).name || o.card))}"`, '✨ ' + expBoonText(o.b))).join('')}</div></div>`;
  if(s.t === 'relic') return `<div class="panel"><h2>${escapeHtml(TX('ui.ex-pick-art'))}</h2><div class="ex-list">${s.o.map((id, i)=> expArtLine(id, `data-ex="choose" ${expC({pick: i})}`)).join('')}</div></div>`;
  return `<div class="panel"><h2>${escapeHtml(TX('ui.ex-pick-shape'))}</h2><div class="ex-list">${s.o.map((k, i)=>{ const t = expShapeText(k); return `<button type="button" class="ex-line" data-ex="${k === 'lean' ? 'choose' : 'shape'}" data-v="${i}" ${expC({pick: i})} data-k="${k}"><i aria-hidden="true">${({lean: '🪶', trim: '✂️', twin: '👯', prime: '⭐'})[k]}</i><span><b>${escapeHtml(t[0])}</b><span class="ex-s">${escapeHtml(t[1])}</span></span></button>`; }).join('')}</div></div>`;
}
function expOutcomeText(o){ const out = [];
  if(o.fight) out.push(TX('ui.ex-o-fight')); if(o.shells) out.push(o.shells < 0 ? TX('ui.ex-o-pay', {n: -o.shells}) : TX('ui.ex-o-gain', {n: o.shells})); if(o.hp) out.push(o.hp < 0 ? TX('ui.ex-o-lose', {n: -o.hp}) : TX('ui.ex-o-heal', {n: o.hp}));
  return out.length ? out.join(' · ') : TX('ui.ex-o-walk'); }
function expEventHTML(run){
  const R = BramblewoodRogue, id = run.pending.id, e = R.EVENTS.find(x=> x.id === id) || R.EVENTS[0];
  const story = id === 'toll' ? TX('ui.ex-ev-toll') : id === 'rival' ? TX('ui.ex-ev-rival') : TX('ui.ex-ev-spring');
  return `<div class="panel ex-center"><div class="ex-big" aria-hidden="true">❓</div><p class="ex-story">${escapeHtml(story)}</p><div class="ex-list">${[e.a, e.b].map((o, i)=> `<button type="button" class="ex-line" data-ex="choose" ${expC({pick: i})} ${run.shells + (o.shells || 0) < 0 ? 'disabled' : ''}><span><b>${escapeHtml(expOutcomeText(o))}</b></span></button>`).join('')}</div></div>`;
}
// ROGUE7 (2026-12-23, owner v0.2 Campfire): Rest always, and the two of Train, Cook and Kindle this camp offers (a camp saved before: Train)
function expCampHTML(run){
  const R = BramblewoodRogue, heal = Math.min(run.maxHp - run.hp, Math.round(run.maxHp * R.EX.REST) + R.fxSum(run, 'rest')), n = Math.min(R.EX.TRAIN, Object.keys(run.army).length);
  const offers = Array.isArray(run.pending.o) ? run.pending.o : [{id: 'train'}];
  return `<div class="panel ex-center">${expHeroHTML('camp', TX('ui.ex-k-camp'), TX('ui.ex-camp-d'))}<div class="ex-list">
    <button type="button" class="ex-line" data-ex="choose" ${expC({pick: 'rest'})}><i aria-hidden="true">🛏️</i><span><b>${escapeHtml(TX('ui.ex-rest'))}</b><span class="ex-s">${escapeHtml(expIsV4(run) ? TX('ui.ex4-rest-d', {n: R.restFor(run)}) /* EXPASYNC5L: the next match's bramble */ : TX('ui.ex-heal', {n: heal}))}</span>${expIsV4(run) ? `<span class="ex-s ex7-hp">${escapeHtml(expBrambleAfter(run, 'rest'))}</span>` : ''}</span></button>
    ${offers.map(o=> o.id === 'train' ? `<button type="button" class="ex-line" data-ex="train" data-need="${n}"><i aria-hidden="true">📈</i><span><b>${escapeHtml(TX('ui.ex-train'))}</b><span class="ex-s">${escapeHtml(TX('ui.ex-train-d', {n}))}</span></span></button>` : expOptLine(run, o, o.id)).join('')}</div></div>`;
}
// ROGUE7 (2026-12-23): an activity option as a line: icon, name, what it does (the Altar's way or the Temple's group beside the name); closed when it can't be done now
const EXP_OPT_ICON = {mutate:'🧬', transmute:'🔄', clone:'👯', splice:'🧷', distil:'⚗️', catalyst:'✨', stimulant:'💉', compress:'🗜️', culture:'🧫', reagent:'🧪', stabilise:'⚓',
  temper:'🔥', hone:'🪨', reinforce:'🧱', sharpen:'📐', tech:'⚙️', refit:'🔧', strip:'🪛', enhance:'💎', anneal:'⭐', plating:'🛡️', fletch:'🏹', whet:'🔷',
  blessing:'🌟', anoint:'💠', vigil:'🕯️', grace:'💚', bloodPrice:'🩸', offering:'🎁', tithe:'🐚', vow:'📜', devour:'🍖', drain:'🥀', essence:'🌫️', meltdown:'🫕', cook:'🍲', kindle:'🪵', drill:'🎖️', tales:'📖'}; // EXRULES1 (2026-12-25): + the v 4 Campfire's Drill and Tales
function expOptText(run, o){
  const R = BramblewoodRogue, X = k=> R.actNum(run, k), id = o.id, name = TX('ui.ex-op-' + id), art = x=> x ? expRelicInfo(x).name : '', defs = referenceBaseDefs();
  if(R.TEMPLE[id]) return {name, lines: expFxLines(R.TEMPLE[id].fx), tag: TX('ui.ex-c-' + R.TEMPLE[id].c)};
  const gains = {mutate: [o.k, o.v], enhance: [o.k, o.v], stabilise: ['endurance', true], fletch: ['reach', true], anoint: ['shield', X('anoint')]}[id];
  const techSkill = t=> { const m = R.TECH[t] || {}, k = Object.keys(m)[0]; return k ? expSkillText(k, m[k]) : ''; };
  const line = gains ? TX('ui.ex-op-gains-d', {skill: expSkillText(gains[0], gains[1])})
    : id === 'compress' ? TX('ui.ex-s-lean-d') : id === 'catalyst' ? TX('ui.ex-fx-lvRand', {n: X('catalyst')}) : id === 'plating' ? TX('ui.ex-fx-hp', {n: X('plating')}) : id === 'cook' ? TX('ui.ex-fx-hp', {n: X('cook')})
    : id === 'grace' ? TX('ui.ex-fx-heal', {n: Math.min(run.maxHp - run.hp, Math.round(run.maxHp * X('grace')))}) : id === 'whet' ? TX('ui.ex-fx-army-a', {who: expWhoText('cheap'), n: 1})
    : id === 'tech' || id === 'refit' ? TX('ui.ex-op-' + id + '-d', {tech: TX('ui.ex-tech-' + o.t), skill: techSkill(o.t)})
    : id === 'culture' ? TX('ui.ex-op-culture-d', {name: (defs[o.card] || {}).name || o.card || ''}) : id === 'meltdown' ? TX('ui.ex-op-meltdown-d', {old: art(o.lose), name: art(o.art)})
    : ['reagent', 'blessing', 'bloodPrice', 'offering'].includes(id) ? TX('ui.ex-op-' + id + '-d', {name: art(o.art), n: X(id) || 0})
    : ['distil', 'strip', 'tithe', 'drain', 'essence', 'drill', 'reinforce'].includes(id) ? TX('ui.ex-op-' + id + '-d', {n: X(id)}) : TX('ui.ex-op-' + id + '-d'); // EXRULES1: + Drill's +n/+n
  const lines = [line]; if(id === 'tales' && X('tales')) lines.push(TX('ui.ex-fx-shells', {n: X('tales')})); if(o.art) lines.push(...expRelicInfo(o.art).lines); // the artefact it gives, what that does
  return {name, lines, tag: R.OPT[id] && R.OPT[id].c ? TX('ui.ex-c-' + R.OPT[id].c) : ''};
}
function expOptLine(run, o, v){
  const R = BramblewoodRogue, t = expOptText(run, o), can = R.optOk(expeditionCtx(), run, o), icon = R.TEMPLE[o.id] ? R.TEMPLE[o.id].i : EXP_OPT_ICON[o.id] || '✨';
  return `<button type="button" class="ex-line" data-ex="opt" data-v="${escapeAttr(String(v))}" ${can ? '' : 'disabled'}><i aria-hidden="true">${icon}</i><span><b>${escapeHtml(t.name)}${t.tag ? ` <span class="ex-chip ex-tag">${escapeHtml(t.tag)}</span>` : ''}</b>${can ? '' : `<span class="ex-s ex7-why">${escapeHtml(['reagent', 'bloodPrice', 'drain'].includes(o.id) && R.isLoop(run) ? TX('ui.exs-hp') : R.OPT[o.id] && R.OPT[o.id].need && R.armySize(run) <= run.floor ? TX('ui.exs-floor', {n: run.floor}) : TX('ui.exs-none'))}</span>`}${o.id === 'drill' ? `<span class="ex-s ex7-span">${escapeHtml(TX('ui.exs-next'))}</span>` : ''}${expArtLines(t.lines.concat(expIsV4(run) && can && o.id !== 'temper' /* its stat is a surprise */ ? expBrambleAfter(run, v, o) || [] : []))}</span></button>`;
}
// ROGUE7 (2026-12-23): the Laboratory, Forge, Altar and Temple: the visit's options, or walk on
function expActHTML(run){
  const p = run.pending;
  return `<div class="panel ex-center">${expHeroHTML(p.a, expKindText(p.a), TX('ui.ex-' + p.a + '-d') + (p.a === 'temple' ? '' : ' ' + TX('ui.exs-run') + '.'))}
    <div class="ex-list">${p.o.map((o, i)=> expOptLine(run, o, i)).join('')}</div>
    <button type="button" class="btn ghost" data-ex="choose" ${expC({leave: true})}>${escapeHtml(TX(BramblewoodRogue.isLoop(run) ? 'ui.exs-back-shop' : 'ui.ex-walk'))}</button></div>`;
}
function expShopHTML(run, defs){
  const R = BramblewoodRogue, p = run.pending, floorOk = R.armySize(run) > run.floor, leanOk = run.floor > R.EX.MIN_FLOOR;
  return `<div class="panel ex-center">${expHeroHTML('shop', TX('ui.ex-peddler'))}<div class="ex-offers">${p.stock.map((it, i)=>{ const sold = p.sold.includes(i), off = sold || run.shells < it.price || (it.t === 'trim' && !floorOk) || (it.t === 'lean' && !leanOk), price = `<span class="ex-s ex-price">🐚 ${it.price}</span>`;
      const a = `data-ex="${it.t === 'trim' ? 'trim' : 'choose'}" ${it.t === 'trim' ? `data-v="${i}"` : expC({buy: i})} ${off ? 'disabled' : ''}`;
      if(it.t === 'card' && defs[it.id]) return `<button type="button" class="ex-offer${sold ? ' sold' : ''}" ${a}>${cardTileHTML(expIsV4(run) ? expV4Def(it.id, run) : defs[it.id], {inPlay: true})}${price}</button>`; // EXPASYNC5L: a v 4 card's Level 10 form
      if(it.t === 'boon') return `<button type="button" class="ex-offer ex-text${sold ? ' sold' : ''}" ${a}>${expThumb(it.o.card, defs, {pop: expIsV4(run) ? expV4Id(it.o.card, run) : null})}<span class="ex-s ex-boon">✨ ${escapeHtml(expBoonText(it.o.b))}</span>${price}</button>`;
      if(it.t === 'relic'){ const r = expRelicInfo(it.id); return `<button type="button" class="ex-offer ex-text ex-art${sold ? ' sold' : ''}" ${expRarityStyle(r.r)} ${a} title="${escapeAttr(r.desc)}"><i class="ex-ico" aria-hidden="true">${r.icon}</i><span class="ex-s ex-boon">${escapeHtml(r.name)}</span>${expArtLines(r.lines)}${price}</button>`; } // ROGUE7: an artefact, its rarity colour and effect
      if(it.t === 'lean') return `<button type="button" class="ex-offer ex-text${sold ? ' sold' : ''}" ${a} title="${escapeAttr(TX('ui.ex-s-lean-d'))}"><i class="ex-ico" aria-hidden="true">🪶</i><span class="ex-s ex-boon">${escapeHtml(TX('ui.ex-s-lean'))}</span><span class="ex-s">${escapeHtml(TX('ui.ex-s-lean-d'))}</span>${price}</button>`; // ROGUE7 (owner v0.2 Shop): reduce the minimum deck size
      return `<button type="button" class="ex-offer ex-text${sold ? ' sold' : ''}" ${a}><i class="ex-ico" aria-hidden="true">✂️</i><span class="ex-s ex-boon">${escapeHtml(TX('ui.ex-s-trim'))}</span>${price}</button>`; }).join('')}</div>
    <button type="button" class="btn primary" data-ex="choose" ${expC({leave: true})}>${escapeHtml(TX('ui.ex-leave-shop'))}</button></div>`;
}
function renderExpeditionSubTab(body){
  if(!body || typeof BramblewoodRogue === 'undefined') return;
  const R = BramblewoodRogue, st = expeditionLoad(), run = st.run, live = run && !run.over, defs = referenceBaseDefs();
  expeditionOnSaveChanged = ()=>{ if(currentTab === 'play' && playSubTab === 'expedition' && !matchState){ const b = document.getElementById('playSubBody'); if(b) renderExpeditionSubTab(b); } }; // a cloud merge redraws the open screen
  if(!(live && !expIsV4(run) && expView === 'play')) return renderExpedition4(body, st); // 2026-12-24 (EXPASYNC5L): the v 4 home and screens; a v 2 run in progress finishes on these (its map, stops and fights)
  let html, hud = '';
  { hud = expHudHTML(run); const p = run.pending;
    html = expSelect ? expSelectHTML(run, defs) : !p ? `<div class="panel ex-mapwrap">${expMapHTML(run)}</div>` : p.k === 'fight' ? expHandoffHTML(run) : p.k === 'steps' ? expStepHTML(run, defs) : p.k === 'camp' ? expCampHTML(run) : p.k === 'shop' ? expShopHTML(run, defs) : p.k === 'act' ? expActHTML(run) : expEventHTML(run); }
  expSceneSet((run.pending || {}).k || 'map');
  body.innerHTML = `<div class="ex ${live && expView === 'play' ? 'ex-run' : ''}" data-screen="${expView === 'play' && run ? (run.over ? 'end' : run.pending ? run.pending.k : 'map') : expView}">${hud}${html}</div>`;
  body.onclick = e=>{ const b = e.target.closest('[data-ex]'); if(b && !b.disabled) expeditionAct(b.dataset.ex, b); };
  expTutMoment(run, expView);
}
function expeditionFail(){ showToast(TX('ui.ex-cant'), 'warn'); }
// One change at a time through expeditionUpdate; a refused move (the model's false) leaves the save as it was.
function expeditionDo(fn){ const R = BramblewoodRogue, ctx = expeditionCtx(); const ok = expeditionUpdate(s=> s.run && !!fn(R, ctx, s.run, s)); if(!ok) expeditionFail(); return !!ok; }
function expeditionStartRun(make){
  const R = BramblewoodRogue, now = Date.now();
  expeditionUpdate(s=>{ if(s.run){ if(!s.run.over) R.abandon(s.run, now); if(!s.run.counted) expeditionCount(s); } s.run = make(R, now); return true; }); // EXPASYNC5L: a left v 4 run counts its XP too
  try{ const sn = loadResumeSnapshot(); if(sn && sn.mode === 'rogue') clearResumeSnapshot(); }catch(e){} // the old run's paused fight goes with it
  expView = 'play'; expSelect = null; expArmyOpen = false;
}
function expDidLine(o, was, ids){ const R = BramblewoodRogue, run = expeditionLoad().run, defs = referenceBaseDefs(), now = run && !run.over ? expBramble(run) : was;
  return [(R.TEMPLE[o.id] ? R.TEMPLE[o.id].i : EXP_OPT_ICON[o.id] || '✨') + ' ' + TX('ui.ex-op-' + o.id) + ' ✓', ids.map(id=> (defs[id] || {}).name || id).join(', '), was !== now ? `🌿 ${was} → ${now}` : ''].filter(Boolean).join(' · '); }
function expeditionAct(a, b){
  const R = BramblewoodRogue, v = b.dataset.v, body = document.getElementById('playSubBody'), live = (()=>{ const r = expeditionLoad().run; return !!r && !r.over; })(), draw = ()=> renderExpeditionSubTab(body);
  if(a !== 'take' && a !== 'buy' && a !== 'swap') expSwap = null;
  if(a === 'take' || a === 'buy'){ const run = expeditionLoad().run, p = run.pending, i = Number(v), it = a === 'buy' ? R.shopView(expeditionCtx(), run).items.find(x=> x.i === i) : {t: 'card', id: p.steps[0].o[i]};
    if(it.t === 'card' && R.swapTargets(expeditionCtx(), run, it.id).length) expSwap = {i, id: it.id, c: a === 'take' ? {pick: i} : {buy: i}};
    else expeditionDo((R2, ctx, r)=> R2.choose(ctx, r, a === 'take' ? {pick: i} : {buy: i}, Date.now())); }
  else if(a === 'swap'){ const c = expSwap && Object.assign({}, expSwap.c, v ? {card: v} : {}); expSwap = null; if(c) expeditionDo((R2, ctx, r)=> R2.choose(ctx, r, c, Date.now())); }
  else if(a === 'swapcancel'){ expSwap = null; }
  else if(a === 'reroll' || a === 'hold' || a === 'entersys'){ expeditionDo((R2, ctx, r)=> R2.choose(ctx, r, a === 'reroll' ? {reroll: true} : a === 'hold' ? {hold: Number(v)} : {enter: true}, Date.now())); }
  else if(a === 'splash'){ expeditionDo((R2, ctx, r)=> R2.choose(ctx, r, {enter: true}, Date.now())); }
  else if(a === 'way'){ expWayOut(Number(v), draw); return; }
  else if(a === 'front'){ expView = 'front'; expSelect = null; }
  else if(a === 'leave'){ expView = 'front'; expSelect = null; expArmyOpen = false; }
  else if(a === 'continue'){ expView = 'play'; }
  else if(a === 'army'){ expArmyOpen = !expArmyOpen; }
  else if(a === 'new'){ // EXPASYNC5L: every new run is v 4 (the day's structure, the leaders and cards you have open); the v 2 starter pick and daily are gone
    const go = ()=>{ const seed = Math.floor(Math.random() * 2176782336).toString(36).padStart(7, '0'), day = dungeonDayIndex(), unlocked = expUnlocked(expeditionLoad().meta);
      expeditionStartRun((R2, now)=> R2.newRun(seed, null, now, R2.LOOP_V /* EXLOOP1: the Shop after every fight */, day, {unlocked, ranked: false})); expLeaderSel = 0; expStartSel = []; draw(); };
    if(live){ bwConfirm({title: TX('ui.ex-abandon-title'), body: TX('ui.ex-abandon-body'), okLabel: TX('ui.ex-new'), focusCancel: true}).then(ok=>{ if(ok) go(); }); return; } // a run in progress is left behind only after a yes
    go(); return;
  }
  else if(a === 'replay'){ expTutReplay(); return; }
  else if(a === 'lsel'){ expLeaderSel = Number(v) | 0; }
  else if(a === 'lead'){ if(!expeditionDo((R2, ctx, run)=> R2.choose(ctx, run, {pick: expLeaderSel}, Date.now()))) return draw(); expStartSel = []; }
  else if(a === 'spick'){ const i = expStartSel.indexOf(v); if(i >= 0) expStartSel.splice(i, 1); else if(expStartSel.length < R.EX.START.PICK) expStartSel.push(v);
    if(expStartSel.length === R.EX.START.PICK){ draw(); const go = document.querySelector('#playSubBody [data-ex="setout"]'); if(go && go.scrollIntoView) go.scrollIntoView({block: 'nearest'}); return; } } // the 3rd pick brings Set out into view
  else if(a === 'setout'){ const ids = expStartSel.slice(); if(!expeditionDo((R2, ctx, run)=> R2.choose(ctx, run, {cards: ids}, Date.now()))) return draw(); expStartSel = []; }
  else if(a === 'merge'){ if(!expeditionDo((R2, ctx, run)=> R2.choose(ctx, run, {merge: v}, Date.now()))) return draw(); showToast(TX('ui.ex4-merged', {name: (referenceBaseDefs()[v] || {}).name || v}), 'good'); }
  else if(a === 'history' || a === 'tree' || a === 'unlocks' || a === 'profile' || a === 'card'){ expView = a; expSelect = null; }
  else if(a === 'badge'){ const x = BramblewoodExProgress.DATA.achievements.find(y=> y.id === v); if(x) showToast(x.icon + ' ' + _t(x.name) + ': ' + _t(x.desc), 'info'); return; }
  else if(a === 'menu'){ expView = 'front'; homeGo('home'); return; } // EXPASYNC5L: the Expedition's own tree leads back to the Main Menu
  else if(a === 'enter'){ expeditionDo((R2, ctx, run)=> R2.enter(ctx, run, Number(v), Date.now())); }
  else if(a === 'fight'){ const r = startExpeditionFight(); if(r === 'started' || r === 'resumed') return; if(!r) showToast(TX('ui.ex-cant'), 'warn'); }
  else if(a === 'choose'){ let c = null; try{ c = JSON.parse(b.dataset.c); }catch(e){} if(!c || !expeditionDo((R2, ctx, run)=> R2.choose(ctx, run, c, Date.now()))) return draw(); expSelect = null; }
  else if(a === 'shape'){ const k = b.dataset.k; expSelect = {need: 1, ids: [], only: k === 'prime', c: {pick: Number(v)}, key: 'card'}; }
  else if(a === 'trim'){ expSelect = {need: 1, ids: [], c: {buy: Number(v)}, key: 'card'}; }
  else if(a === 'train'){ expSelect = {need: Number(b.dataset.need), ids: [], c: {pick: 'train'}, key: 'cards'}; }
  else if(a === 'opt'){ // ROGUE7 (2026-12-23): an activity's option (or a camp's Cook / Kindle): done now, or its cards picked first
    const p = (expeditionLoad().run || {}).pending, camp = p && p.k === 'camp', o = !p ? null : camp ? (p.o || []).find(x=> x.id === v) : (p.o || [])[Number(v)];
    if(!o) return draw(); const need = R.OPT[o.id] ? R.OPT[o.id].need : 0, pick = camp ? o.id : Number(v);
    if(need){ expSelect = {need, ids: [], c: {pick}, key: need === 1 ? 'card' : 'cards', opt: o}; return draw(); }
    const was = expBramble(expeditionLoad().run);
    if(!expeditionDo((R2, ctx, run)=> R2.choose(ctx, run, {pick}, Date.now()))) return draw();
    expDid = expDidLine(o, was, []);
    if(o.id === 'temper') showToast(o.s === 'hp' ? TX('ui.ex-fx-hp', {n: R.BR_UP.hp}) : o.s === 'mend' ? TX('ui.ex-fx-winHeal', {n: R.BR_UP.mend}) : TX('ui.ex-fx-' + o.s, {n: R.BR_UP[o.s]}), 'good'); // the random stat, shown
  }
  else if(a === 'selcard'){ const i = expSelect.ids.indexOf(v); if(i >= 0) expSelect.ids.splice(i, 1); else if(expSelect.need === 1) expSelect.ids = [v]; else if(expSelect.ids.length < expSelect.need) expSelect.ids.push(v); }
  else if(a === 'selcancel'){ expSelect = null; }
  else if(a === 'selok'){ const s = expSelect, c = Object.assign({}, s.c, {[s.key]: s.key === 'card' ? s.ids[0] : s.ids.slice()}), was = expBramble(expeditionLoad().run); if(!expeditionDo((R2, ctx, run)=> R2.choose(ctx, run, c, Date.now()))) return draw(); expSelect = null; if(s.opt) expDid = expDidLine(s.opt, was, s.ids); }
  else if(a === 'claimpick'){ const id = expeditionClaimPick(Number(v)); if(id) showToast(TX('ui.ex-picked', {name: (referenceBaseDefs()[id] || {}).name || id}), 'good'); else expeditionFail(); }
  draw();
}
// ROGUE6 (2026-12-16): the Expedition's own tutorial, spoken in the dialogue dock by the Wandering Traveller: seven one-tap lines (spec 9, about 29 s read), one more each for the first camp, Peddler and event,
// "Skip tips" on every step, shown once per player. The flag rides the progress blob (guest or account) and merges to "seen anywhere" / "off anywhere".
function expTutLoad(){ try{ const t = JSON.parse(localStorage.getItem(EXP_TUT_KEY) || '{}') || {}; return {seen: t.seen && typeof t.seen === 'object' ? t.seen : {}, off: t.off ? 1 : 0}; }catch(e){ return {seen: {}, off: 0}; } }
function expTutSave(t){ try{ localStorage.setItem(EXP_TUT_KEY, JSON.stringify(t)); }catch(e){} }
function expTutLine(k){ return {who: 'traveller', text: TX('ui.ex-tut-' + k)}; }
function expTutAsk(line){ return Object.assign({}, line, {options: [{label: TX('ui.ex-tut-ok')}, {label: TX('ui.ex-tut-skip')}]}); }
let expTutOpen = null; const expTutAsked = new Set(); // the line now on screen unanswered ('replay' for the tour); the lines asked this session (an unanswered one waits for a reload)
function expTutTap(e){ // the tap itself writes the flag (not the end of the line, 2.8 s later), so going on at once cannot play the next line
  const btn = e.target.closest && e.target.closest('.dlg-reply'); if(!btn || !expTutOpen) return; const k = expTutOpen;
  document.querySelectorAll('#playSubBody .ex-pill.ex-hl').forEach(x=> x.classList.remove('ex-hl')); if(k === 'replay') return;
  expTutOpen = null; const n = expTutLoad(); if(btn.textContent.trim() === TX('ui.ex-tut-skip')) n.off = 1; else n.seen[k] = 1; expTutSave(n);
}
function expTutPlay(k, opts){
  opts = opts || {}; const t = expTutLoad(); if(t.off || t.seen[k] || expTutAsked.has(k) || expTutOpen || matchState) return;
  expTutAsked.add(k); expTutOpen = k; DIALOGUES['ex-tut:' + k] = {lines: [expTutAsk(expTutLine(k))]}; // built now so it speaks the page's language
  const dock = dialogueDock(); if(!dock._exTut){ dock._exTut = 1; dock.addEventListener('click', expTutTap, true); }
  const end = ()=>{ if(expTutOpen === k) expTutOpen = null; document.querySelectorAll('#playSubBody .ex-pill.ex-hl').forEach(x=> x.classList.remove('ex-hl')); };
  const q0 = dialogueQueue; playDialogue('ex-tut:' + k, {force: true, expand: true, onDone: end, onAfk: end});
  // 2026-12-16 (TESTFIX1216E): lit as the line shows, once (was a 200 ms poll for 10 s, a LAGSCAN1 finding; a dialogue queued ahead can wait 30 s for its reply):
  // the line starts when the queue before it settles, and playDialogue's run puts the reply row in the dock before its first await, so this reaction (registered after it) sees it
  if(opts.hl) q0.then(()=>{ const pill = document.querySelector('#playSubBody .ex-pill'); if(pill && expTutOpen === k && document.querySelector('#dialogueDock .dlg-reply')) pill.classList.add('ex-hl'); });
}
function expTutMoment(run, view){
  if(typeof playDialogue !== 'function' || expTutLoad().off) return;
  const R = BramblewoodRogue, t = expTutLoad(), p = run && run.pending;
  if(view === 'starter') return expTutPlay('2');
  if(view === 'front' || !run) return expTutPlay('1');
  if(run.over) return expTutPlay('7');
  if(p){ const s = p.k === 'steps' ? p.steps[0] : null;
    return p.k === 'fight' ? expTutPlay('5', {hl: 1}) : s && s.t === 'card' ? expTutPlay('6') : p.k === 'camp' ? expTutPlay('camp') : p.k === 'shop' ? expTutPlay('shop') : p.k === 'event' ? expTutPlay('event') : undefined; }
  if(!t.seen['3']) return expTutPlay('3');
  if(R.reachable(run).some(x=> x.kind === 'elite')) expTutPlay('4');
}
function expTutReplay(){ // How it works: all seven again, flags untouched; Skip tips ends the replay at the closing line
  DIALOGUES['ex-tut:replay'] = {lines: EXP_TUT_LINES.map(k=> Object.assign(expTutAsk(expTutLine(k)), {options: [{label: TX('ui.ex-tut-ok')}, {label: TX('ui.ex-tut-skip'), goto: 'end'}]})).concat([Object.assign(expTutLine('bye'), {label: 'end'})])};
  if(expTutOpen) return; expTutOpen = 'replay'; const dock = dialogueDock(); if(!dock._exTut){ dock._exTut = 1; dock.addEventListener('click', expTutTap, true); }
  const end = ()=>{ expTutOpen = null; }; playDialogue('ex-tut:replay', {force: true, expand: true, onDone: end, onAfk: end});
}
function expTipHTML(i){ if(expTutLoad().off) return ''; return `<p class="ex-tip"><span aria-hidden="true">💡</span> ${escapeHtml(TX('ui.ex-tip-' + (1 + Math.abs(i | 0) % EXP_TIPS)))}</p>`; }
// EXPASYNC5L:BEGIN (2026-12-24, packages EXPASYNC5 + EXPASYNC5L; owner 12-24 16:17 and 17:09 items 8b, 9): the v 4 Expedition's own screens. Home: Start a run
// (or Continue), the day's twist and when it changes, the first-play x2, the Expedition Level, your player card, the last run and its history; a run:
// the leader pick (4, locked ones black), 3 of 6 starting cards, the HUD (hearts, wins of 10, missions, the twist), the match, pick or pass, the round's
// activity, the boss and its goals, the run's end (XP, Level, unlocks). Cards show their Level 10 form and no level (owner 16:17). A v 2 run in progress
// finishes on the old screens above; every new run is v 4.
let expLeaderSel = 0, expStartSel = [];
function expIsV4(run){ return !!run && run.v === BramblewoodRogue.ROUND_V; }
// The progress save (bramblewood-exprogress.js); the first read counts the runs finished before it existed (no XP, EXU design section 8).
function expProgressLoad(meta){ const P = BramblewoodExProgress; let raw = null; try{ raw = localStorage.getItem(P.KEY); }catch(e){} const p = P.parse(raw); if(raw == null && meta) P.catchUp(p, meta); return p; }
// What the player has open (leaders, card bundles) as the model's allow-lists; the pool is every card the four acts deal.
function expUnlocked(meta){ const R = BramblewoodRogue, ctx = expeditionCtx(), pool = [];
  for(let a = 1; a <= R.EX.TIER_ODDS.length; a++) pool.push(...R.cardPool(ctx, a)); return BramblewoodExProgress.unlockedFor(expProgressLoad(meta), pool); }
// A card as a run fights it: its Level 10 form with the run's add-ons, drawn without a level.
// Registered as '<id>~rg10~ex' ('~exf': the foe's) outside a match, so the card pop (data-defid) reads the same Level 10 card; a fight resets the overlay.
function expV4Id(id, side, tag){ const base = referenceBaseDefs(); if(matchState || !base[id]) return id; const tmp = {};
  expeditionArmyDeck(Object.assign(expV4Side(side || {}, 1), {army: {[id]: 1}, levels: {[id]: EXP_LEVEL}}), base, tmp);
  const d = Object.values(tmp)[0]; if(!d) return id; const xid = d.id + (tag || '~ex'), o = Object.assign({}, d, {id: xid});
  if(JSON.stringify(matchDefsOverlay[xid]) !== JSON.stringify(o)){ matchDefsOverlay[xid] = o; invalidateCardDefs(); }
  return xid; }
function expV4Def(id, run){ const x = expV4Id(id, run); return getCardDefs()[x] || referenceBaseDefs()[id]; } // registered before the defs are read (a first render showed the base card)
function expV4Tile(id, run, attrs, sel){ const d = expV4Def(id, run); if(!d) return ''; return `<button type="button" class="ex-offer${sel ? ' sel' : ''}" ${attrs} aria-pressed="${!!sel}">${cardTileHTML(d, {inPlay: true})}</button>`; }
const EXP_TWIST_ICON = {sunlit: '☀️', moonlit: '🌙', highWater: '🌊', mendingGround: '💚', raptorRoost: '🦅', nettles: '🌿', bounty: '💰', plenty: '🎴', bargains: '🏷️', vanguard: '🃏'};
function expTwistInfo(id){ const fx = BramblewoodRogue.TWISTS[id] || {}; return {icon: EXP_TWIST_ICON[id] || '🧭', name: TX('ui.ex-op-' + id), lines: expFxLines(fx)}; }
function expChangesIn(){ const t = new Date(), ms = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1) - t; return TX('ui.ex4-changes', {h: Math.floor(ms / 36e5), m: Math.floor(ms % 36e5 / 6e4)}); }
function expHearts(n){ const max = BramblewoodRogue.EX.HEARTS, g = expLook('ex-heart'); return `<span class="ex4-hearts" role="img" aria-label="${escapeAttr(TX('ui.ex4-hearts-aria', {n, max}))}">${g.repeat(Math.max(0, n))}<span class="ex5-spent">${g.repeat(Math.max(0, max - n))}</span></span>`; }
const expS = n=> n === 1 ? '' : 's'; // the English plural ({s}); the packs leave it out
function expResultText(over, wins){ return over === 'cleared' ? TX('ui.ex4-res-won', {n: wins}) : over === 'left' ? TX('ui.ex4-res-left', {n: wins, s: expS(wins)}) : TX('ui.ex4-res-fell', {n: wins, s: expS(wins)}); }
// 2026-12-25 (EXPASYNC5L-2): the worn win tally, ten marks (the wins drawn in full)
function expTallyHTML(wins){ const g = expLook('ex-tally'), max = BramblewoodRogue.EX.WIN; return `<span class="ex5-tally" aria-hidden="true">${g.repeat(Math.min(max, wins))}<span class="ex5-spent">${g.repeat(Math.max(0, max - wins))}</span></span>`; }
function expLevelHTML(p, tap){ const L = BramblewoodExProgress.levelOf(p.xp), pct = L.need ? Math.round(100 * L.into / L.need) : 100;
  const tag = tap ? 'button' : 'div'; // 2026-12-25 (EXPASYNC5L-2): on the home the bar itself opens the Trail Tree (owner 12-24 17:09: no button but Start a run)
  return `<${tag} class="ex4-lv${tap ? ` ex5-tap" type="button" data-ex="tree" aria-label="${escapeAttr(TX('ui.ex5-tree') + ': ' + TX('ui.ex5-lv', {n: L.level}))}` : ''}"><b><span class="ex5-frame" aria-hidden="true">${escapeHtml(expLook('ex-badge-frame'))}</span> ${escapeHtml(TX('ui.ex5-lv', {n: L.level}))}</b><span class="ex4-bar" role="img" aria-label="${escapeAttr(TX('ui.res3-lt-xp', {into: L.into, need: L.need}))}"><i style="width:${pct}%"></i></span><small>${escapeHtml(TX('ui.res3-lt-xp', {into: L.into, need: L.need}))}</small></${tag}>`; }
function expRecHTML(r, big, tap){ const defs = referenceBaseDefs(), lead = r.leader && defs[r.leader], tag = tap ? 'button' : 'div';
  return `<${tag} class="ex4-rec${big ? ' big' : ''}"${tap ? ` type="button"${tap} aria-label="${escapeAttr(TX('ui.ex4-history') + ': ' + expResultText(r.over, r.wins))}"` : ''}>${lead ? expThumb(r.leader, defs, {pop: expV4Id(r.leader)}) : ''}<span><b>${escapeHtml(expResultText(r.over, r.wins))}</b><small>${escapeHtml(TX('ui.ex4-wld', {w: r.wins, l: r.losses, d: r.draws}))}${r.twist ? ' · ' + escapeHtml(expTwistInfo(r.twist).icon + ' ' + expTwistInfo(r.twist).name) : ''}</small></span><em>${escapeHtml(TX('ui.rel3-xp', {n: r.xp}))}</em></${tag}>`; }
function expV4HomeHTML(st){
  const R = BramblewoodRogue, run = st.run, live = !!run && !run.over, day = dungeonDayIndex(), p = expProgressLoad(st.meta), tw = expTwistInfo(R.dayOf(day).twist);
  const fresh = p.freshDay < day, last = p.hist[0];
  return expHeadHTML('front') + `<div class="ex-hero tall"><h2>${escapeHtml(TX('ui.ex-title'))}</h2></div>
    <div class="panel ex-center ex4-home">${expLevelHTML(p, true)}
    <div class="ex4-day"><i aria-hidden="true">${tw.icon}</i><span><b>${escapeHtml(tw.name)}</b><small>${escapeHtml(tw.lines.join(' · '))}</small></span><em>${escapeHtml(expChangesIn())}</em></div>
    ${fresh ? `<p class="ex4-fresh on">${escapeHtml(TX('ui.ex4-fresh-on'))}</p>` : ''}
    ${live ? `<button type="button" class="btn primary big" data-ex="continue">${escapeHtml(TX('ui.ex-continue'))}<span class="ex-s">${escapeHtml(expIsV4(run) ? TX('ui.ex4-note', {r: run.round, w: run.wins, max: R.EX.WIN}) : TX('ui.ex-note-run', {act: run.act, stop: run.pending ? run.row : run.row + 1, hp: run.hp, max: run.maxHp}) /* a v 2 run finishes on its map */)}</span></button>`
      : `<button type="button" class="btn primary big" data-ex="new">${escapeHtml(TX('ui.ex4-start'))}</button>`}
    ${last ? expRecHTML(last, true, ' data-ex="history"') : ''}</div>`;
}
function expStatsHTML(p){ return `<p class="ex-chips"><span class="ex-chip">🏁 ${escapeHtml(TX('ui.ex4-runs', {n: p.n.finished, s: expS(p.n.finished)}))}</span><span class="ex-chip">👑 ${escapeHtml(TX('ui.ex-clears', {n: p.n.clears}))}</span><span class="ex-chip">🏆 ${escapeHtml(TX('ui.ex4-best', {n: p.n.bestWins, s: expS(p.n.bestWins)}))}</span></p>`; }
function expHistoryHTML(st){
  const p = expProgressLoad(st.meta), hist = p.hist, top = Math.max(BramblewoodRogue.EX.WIN, ...hist.map(r=> r.wins));
  const strip = hist.length ? `<div class="ex4-sky" role="img" aria-label="${escapeAttr(TX('ui.ex4-sky-aria', {n: hist.length}))}">${hist.slice().reverse().map(r=> `<i class="${r.cleared ? 'won' : ''}" style="height:${Math.max(6, Math.round(100 * r.wins / top))}%" title="${escapeAttr(expResultText(r.over, r.wins))}"></i>`).join('')}</div>` : '';
  return expHeadHTML('history', TX('ui.ex4-history')) + `<div class="panel">${expStatsHTML(p)}${strip}</div>
    <div class="panel ex4-hist">${hist.length ? hist.map(r=> expRecHTML(r)).join('') : `<p class="ex-sub">${escapeHtml(TX('ui.ex4-none'))}</p>`}</div>`;
}
function expV4LeaderHTML(run, st){
  const R = BramblewoodRogue, P = BramblewoodExProgress, o = run.pending.o, defs = referenceBaseDefs(), p = expProgressLoad(st.meta);
  if(!(expLeaderSel >= 0 && expLeaderSel < o.length)) expLeaderSel = 0;
  const locked = P.leaderRoster(p).filter(x=> !x.unlocked && !o.includes(x.id)).slice(0, Math.max(0, R.EX.START.CHARS - o.length));
  const cols = o.map((id, i)=>{ const m = R.mastery(st.meta, id), name = (defs[id] || {}).name || id;
    return `<button type="button" class="ex4-lead${i === expLeaderSel ? ' sel' : ''}" data-ex="lsel" data-v="${i}" aria-pressed="${i === expLeaderSel}" ${expRarityStyle(m.rarity)}>${cardTileHTML(expV4Def(id, run), {inPlay: true})}<span class="ex-s ex-rar">${escapeHtml(TX('ui.ex4-mastery', {r: rarityLabelOf(m.rarity)}))}</span></button>`; }).join('')
    + locked.map(x=> `<div class="ex4-lead locked" role="img" aria-label="${escapeAttr(TX('ui.ex4-locked') + ': ' + TX('ui.ex4-task-' + x.task.n, {n: x.need, s: expS(x.need)}))}"><span class="ex4-sil" aria-hidden="true">🔒</span><span class="ex-s">${escapeHtml(TX('ui.ex4-task-' + x.task.n, {n: x.need, s: expS(x.need)}))}</span><span class="ex-s"><b>${Math.min(x.have, x.need)} / ${x.need}</b></span></div>`).join('');
  const lid = o[expLeaderSel], name = (defs[lid] || {}).name || lid, base = Object.prototype.hasOwnProperty.call(R.LEADER_BASE || {}, lid) ? R.LEADER_BASE[lid] : R.baseOf(expeditionCtx(), R.LEADERS[lid]); // EXPLEAD1: each leader's own 9
  return expHeadHTML('leader', TX('ui.ex4-leader-title')) + `<div class="ex-hero"></div>
    <div class="panel ex-center"><div class="ex4-leads">${cols}</div>
    <p class="ex-sub">${escapeHtml(TX('ui.ex4-comes', {name}))}</p><div class="ex-thumbs ex4-base">${Object.keys(base).sort().map(id=> expThumb(id, defs, {n: base[id], pop: expV4Id(id, run)})).join('')}</div>
    <button type="button" class="btn primary big" data-ex="lead">${escapeHtml(TX('ui.ex4-lead-with', {name}))}</button></div>`;
}
function expV4StartHTML(run){
  const R = BramblewoodRogue, defs = referenceBaseDefs(), o = run.pending.o, need = R.EX.START.PICK; expStartSel = expStartSel.filter(id=> o.includes(id));
  const left = need - expStartSel.length;
  return expHeadHTML('start') + `<div class="panel ex-center"><h2>${escapeHtml(TX('ui.ex4-start-title', {n: need}))}</h2>
    <div class="ex-thumbs ex4-base">${Object.keys(run.army).sort().map(id=> expThumb(id, defs, {n: run.army[id], pop: expV4Id(id, run)})).join('')}</div>
    <div class="ex-offers">${o.map(id=> expV4Tile(id, run, `data-ex="spick" data-v="${escapeAttr(id)}" aria-label="${escapeAttr((defs[id] || {}).name || id)}"`, expStartSel.includes(id))).join('')}</div>
    <button type="button" class="btn primary big" data-ex="setout" ${left ? 'disabled' : ''}>${escapeHtml(left ? TX('ui.ex4-more', {n: left}) : TX('ui.ex4-setout'))}</button></div>`;
}
const expMissionN = M=> M.n != null ? M.n : M.fight ? (M.fight.max != null ? M.fight.max : M.fight.min) : 0;
function expMissionHTML(run, m){ const R = BramblewoodRogue, M = R.missionOf(run, m.id); if(!M) return '';
  const shells = R.isLoop(run) ? R.EX.L5.MISSION : R.EX.MISSION.SHELLS;
  const n = expMissionN(M), got = M.sum ? Math.min(n, m.got | 0) : M.state === 'arts' ? run.relics.length : M.state === 'army' ? R.armySize(run) : M.state === 'shells' ? run.shells : null;
  const pay = M.p ? '🏺' : '🐚' + shells, text = TX('ui.ex4-m-' + m.id, {n});
  return `<span class="ex4-ms${M.p ? ' p' : ''}" title="${escapeAttr(M.p ? TX('ui.ex4-m-pays-art') : TX('ui.ex4-m-pays-shells', {n: shells}))}"><span>${escapeHtml(text)}</span>${got != null ? `<b>${Math.min(got, n)}/${n}</b>` : ''}<i aria-hidden="true">${pay}</i></span>`; }
function expV4HudHTML(run){
  const R = BramblewoodRogue, n = R.armySize(run), tw = expTwistInfo(run.twist);
  return `<div class="ex-hud ex4-hud"><button type="button" class="ex-x" data-ex="leave" aria-label="${escapeAttr(TX('ui.ex-leave'))}">✕</button>
    <span class="ex-pill">${expHearts(run.hearts)}</span>
    <span class="ex-pill" role="img" aria-label="${escapeAttr(TX('ui.ex4-wins-aria', {n: run.wins, max: R.EX.WIN}))}">🏆 <b>${run.wins}</b>/${R.EX.WIN}</span>
    <span class="ex-pill" role="img" aria-label="${escapeAttr(TX('ui.ex-shells-aria', {n: run.shells}))}">🐚 ${run.shells}</span>
    <span class="ex-pill ex-bramble" role="img" aria-label="${escapeAttr(TX('ui.exs-bramble', {n: expBramble(run)}))}" title="${escapeAttr(TX('ui.exs-bramble', {n: expBramble(run)}))}">🌿 ${expBramble(run)}</span>
    <button type="button" class="ex-pill ex7-army" data-ex="army" aria-expanded="${expArmyOpen}" aria-label="${escapeAttr(TX('ui.ex-army-aria2', {n, arts: run.relics.length}))}">🃏 ${n}<span> · 🏺 ${run.relics.length}</span></button></div>
    ${expArmyOpen ? `<div class="ex-army panel"><div class="ex7-drawer"><span class="ex-act">${tw.icon} <b>${escapeHtml(tw.name)}</b> · ${escapeHtml(TX('ui.ex4-round', {n: run.round}))}</span>${expMeBtnHTML()}</div>
    ${run.missions.length ? `<div class="ex4-mss" aria-label="${escapeAttr(TX('ui.ex4-missions'))}">${run.missions.map(m=> expMissionHTML(run, m)).join('')}</div>` : ''}${expKitHTML(run)}${expV4ArmyHTML(run)}</div>` : ''}`;
}
// The army with Merge (a copy onto its twin, +1/+1, at any stop above the floor).
function expV4ArmyHTML(run){ const R = BramblewoodRogue, defs = referenceBaseDefs(), stop = run.pending && run.pending.k !== 'fight' && run.pending.k !== 'leader' && run.pending.k !== 'start';
  const can = id=> stop && run.army[id] >= 2 && R.armySize(run) > run.floor && ((run.patches[id] || {}).merged | 0) < R.EX.RD.MERGE_MAX;
  return `<div class="ex-thumbs">${Object.keys(run.army).sort().map(id=> can(id) ? `<span class="ex4-mg">${expThumb(id, defs, {n: run.army[id], pop: expV4Id(id, run)})}<button type="button" class="btn small" data-ex="merge" data-v="${escapeAttr(id)}" aria-label="${escapeAttr(TX('ui.ex4-merge-aria', {name: (defs[id] || {}).name || id}))}">${escapeHtml(TX('ui.ex4-merge'))}</button></span>` : expThumb(id, defs, {n: run.army[id], pop: expV4Id(id, run)})).join('')}</div>`; }
function expBossName(p){ const m = p.foe && CONQUEST_MAPS.find(x=> x.id === p.foe.id), n = m && (m.nodes || []).find(x=> x.key === p.foe.node); return n ? n.name : TX('ui.ex-k-boss'); }
function expV4FightHTML(run){
  const R = BramblewoodRogue, p = run.pending, boss = p.kind === 'boss', rule = expeditionFightRule(run, loadResumeSnapshot()), defs = referenceBaseDefs(), f = p.foe || {};
  const btn = `<button type="button" class="btn primary big" data-ex="fight">${escapeHtml(rule === 'resume' ? TX('ui.ex-resume') : rule === 'lost' ? TX('ui.ex-continue') : TX('ui.pro-fight'))}</button>${rule === 'lost' ? `<p class="ex-sub">${escapeHtml(TX('ui.ex4-cutshort'))}</p>` : ''}`;
  if(boss) return `<div class="panel ex-center"><div class="ex-hero"><h2><span aria-hidden="true">👑</span> ${escapeHtml(expBossName(p))}</h2></div><p class="ex-sub">${escapeHtml(R.EX.BOSS.COUNTS ? TX('ui.ex4-boss-counts') : TX('ui.ex4-boss-free'))}</p>
    <div class="ex-list ex4-goals"><p class="ex-kit-h">${escapeHtml(TX('ui.ex4-goals'))}</p>${(p.goals || []).map(g=>{ const G = R.GOALS[g] || {}; return `<div class="ex-line"><i aria-hidden="true">🎯</i><span><b>${escapeHtml(TX('ui.ex4-g-' + g, {min: G.min, max: G.max}))}</b><span class="ex-s">${escapeHtml(TX('ui.ex4-g-pays'))}</span></span></div>`; }).join('')}</div>${btn}</div>`;
  const ids = Object.keys(f.army || {}).sort(), lead = f.leader && defs[f.leader];
  return `<div class="panel ex-center"><div class="ex-hero tall"><h2>${escapeHtml(expFoeName(f))}</h2></div>
    <div class="ex4-vs">${lead ? expThumb(f.leader, defs, {pop: expV4Id(f.leader, expV4Side(f, p.r), '~exf')}) : ''}<span>${escapeHtml(TX('ui.ex4-their-record', {w: f.wins | 0, l: f.losses | 0}))}${Number.isFinite(f.hearts) ? ' · ' : ''}</span>${Number.isFinite(f.hearts) ? expHearts(f.hearts) : ''}</div>
    ${ids.length ? `<div class="ex-thumbs ex4-foe">${ids.map(id=> expThumb(id, defs, {n: f.army[id], pop: expV4Id(id, expV4Side(f, p.r), '~exf')})).join('')}</div>` : ''}
    ${R.healsNext(run) ? `<p class="ex-sub">${escapeHtml(TX('ui.exs-heart-next'))}</p>` : ''}${btn}</div>`;
}
function expV4LastHTML(run){ const e = [...run.log].reverse().find(x=> typeof x === 'string' || (x && x.fight)), c = typeof e === 'string' ? e : e && e.fight; if(!c) return '';
  return `<p class="ex4-last ${c}">${escapeHtml(TX('ui.ex4-last-' + c))}${run.healed ? ` <span>${escapeHtml(TX('ui.exs-heart-back'))}</span>` : ''}</p>`; }
function expV4EndOfferHTML(run){ const R = BramblewoodRogue;
  return `<div class="panel ex-center"><div class="ex-hero tall"><h2>${escapeHtml(TX('ui.ex4-ten', {n: R.EX.WIN}))}</h2><p>${escapeHtml(TX('ui.exs-ten-d') /* CRIT3-10: Endless can't lose the clear */)}</p></div>
    <button type="button" class="btn primary big" data-ex="choose" ${expC({pick: 'rest'})}>${escapeHtml(TX('ui.ex4-rest-here'))}</button><button type="button" class="btn" data-ex="choose" ${expC({pick: 'endless'})}>${escapeHtml(TX('ui.ex4-endless'))}</button></div>`; }
function expV4EndHTML(run, st){
  const R = BramblewoodRogue, g = expProgOf(run), defs = referenceBaseDefs(), title = run.over === 'cleared' ? TX('ui.ex-end-cleared') : run.over === 'left' ? TX('ui.ex-end-left') : TX('ui.ex4-end-fell');
  const chip = (to, html, tip)=> `<button type="button" class="ex-chip on" data-ex="${to}"${tip ? ` title="${escapeAttr(tip)}"` : ''}>${html}</button>`;
  const gotLead = g && g.leaders.length ? g.leaders.map(id=> chip('unlocks', '🔓 ' + escapeHtml((defs[id] || {}).name || id))).join('') : '';
  const tree = BramblewoodExProgress.treeView(expProgressLoad(st.meta), dungeonDayIndex()), next = tree.trunk.find(x=> !x.done);
  const ach = g && g.ach.length ? g.ach.map(id=> (BramblewoodExProgress.DATA.achievements.find(a=> a.id === id) || {})).filter(a=> a.id).map(a=> chip('profile', escapeHtml(a.icon + ' ' + _t(a.name)), _t(a.desc || ''))).join('') : '';
  const lv = g ? `<p class="ex4-xpline"><b>${escapeHtml(TX('ui.rel3-xp', {n: g.xp}))}</b>${g.fresh ? ` <span class="ex-chip on">${escapeHtml(TX('ui.ex4-fresh-tag'))}</span>` : ''}</p><p class="ex-sub">${escapeHtml(g.to > g.from ? TX('ui.ex4-level-up', {a: g.from, b: g.to}) : TX('ui.res3-lt-level', {n: g.to}))}</p>` : '';
  const more = g ? (g.bundles.length ? chip('unlocks', '✨ ' + escapeHtml(TX('ui.ex4-new-cards', {n: g.bundles.length, s: expS(g.bundles.length)}))) : '') + (g.items ? chip('profile', '✨ ' + escapeHtml(TX('ui.ex4-new-looks', {n: g.items, s: expS(g.items)}))) : '') : '';
  return expHeadHTML('end') + `<div class="panel ex-center ex4-end"><p class="ex4-big">${run.wins}</p><p class="ex4-big-l">${escapeHtml(TX('ui.ex4-wins-of', {max: R.EX.WIN}))}</p><h2 class="ex5-stamp"><span aria-hidden="true">${escapeHtml(expLook('ex-stamp'))}</span> ${escapeHtml(title)}</h2>${expTallyHTML(run.wins)}
    <p class="ex-sub">${escapeHtml(TX('ui.ex4-wld', {w: run.wins, l: run.losses, d: run.draws}))} · ${escapeHtml(TX('ui.ex4-goals-n', {n: run.boss ? run.boss.met.length : 0, max: R.EX.BOSS.GOALS}))} · ${escapeHtml(TX('ui.ex4-missions-n', {n: run.mdone}))}</p>
    ${run.rank ? `<div class="rank2-res">${rankOutHTML(rankRunOut(run))}</div>` : ''}${lv}<button type="button" class="btn ex4-marks" data-ex="tree">🌳 ${tree.marks} ${escapeHtml(next ? TX('ui.ex5-next', {n: next.at - tree.marks}) : TX('ui.ex5-full'))}</button>${gotLead || ach || more ? `<p class="ex-chips">${gotLead}${ach}${more}</p>` : ''}
    <button type="button" class="btn primary big" data-ex="new">${escapeHtml(TX('ui.ex4-start'))}</button><div class="ex-row"><button type="button" class="btn" data-ex="front">${escapeHtml(TX('ui.ex4-home'))}</button><button type="button" class="btn" data-ex="history">${escapeHtml(TX('ui.ex4-history'))}</button></div></div>${expWeekPickHTML(st.meta)}`;
}
// A saved run's end tally, checked (a cloud copy may carry anything): lists stay lists, numbers numbers.
function expProgOf(run){ const g = run && run.prog; if(!g || typeof g !== 'object') return null; const L = a=> Array.isArray(a) ? a.filter(x=> typeof x === 'string') : [], N = x=> Math.max(0, Number(x) || 0);
  return {xp: N(g.xp), fresh: !!g.fresh, from: N(g.from), to: N(g.to), leaders: L(g.leaders), bundles: L(g.bundles), ach: L(g.ach), items: N(g.items)}; }
// ECON2B-1's weekly card pick (a won run's army, 1 of 3), on the end screen only (owner 17:09: the home shows only Start a run).
function expWeekPickHTML(meta){ const defs = referenceBaseDefs(), p = meta && meta.pick; if(!p || !Array.isArray(p.o)) return '';
  return `<div class="panel ex-center"><h2>${escapeHtml(TX('ui.ex-weekpick'))}</h2><div class="ex-offers">${p.o.map((id, i)=> defs[id] ? `<button type="button" class="ex-offer" data-ex="claimpick" data-v="${i}" aria-label="${escapeAttr(defs[id].name)}">${cardTileHTML(defs[id], {inPlay: true})}</button>` : '').join('')}</div></div>`; }
// 2026-12-25 (EXPASYNC5L-2) (owner 12-24 17:09 items 9-10; Expedition 6A boards Tree 4 and Unlocks 1, the two plain lists): the month's Trail Tree and the unlocks.
function expTabsHTML(on){ return `<div class="ex5-tabs">${['tree', 'unlocks'].map(k=> `<button type="button" class="btn small${k === on ? ' primary' : ''}" data-ex="${k}" aria-pressed="${k === on}">${escapeHtml(TX('ui.ex5-' + k))}</button>`).join('')}</div>`; }
function expItemName(id){ const it = COS.item(id); return it ? _t(it.name) : ''; }
function expItemRow(icon, name, sub, done, extra){ return `<div class="ex5-row${done ? ' done' : ''}${extra || ''}"><i aria-hidden="true">${escapeHtml(icon)}</i><span><b>${escapeHtml(name)}</b><small>${escapeHtml(sub)}</small></span><em>${done ? '✓' : ''}</em></div>`; }
const expBarHTML = (have, need)=> `<span class="ex4-bar" role="img" aria-label="${have}/${need}"><i style="width:${Math.min(100, Math.round(100 * have / Math.max(1, need)))}%"></i></span>`;
function expTreeHTML(st){
  const P = BramblewoodExProgress, day = dungeonDayIndex(), t = P.treeView(expProgressLoad(st.meta), day), at = new Date(day * 864e5);
  const left = new Date(Date.UTC(at.getUTCFullYear(), at.getUTCMonth() + 1, 0)).getUTCDate() - at.getUTCDate() + 1, next = t.trunk.find(n=> !n.done);
  const pay = (item, xp)=> item ? {icon: (COS.item(item) || {}).glyph || '🎁', name: expItemName(item), sub: TX(COS2_CAT_TX[COS.item(item).category]) + ' · +' + xp + ' XP'} : {icon: '✨', name: TX('ui.rel3-xp', {n: xp}), sub: ''};
  const trunk = t.trunk.map(n=>{ const r = pay(n.item, n.xp); return expItemRow(r.icon, r.name, [TX('ui.ex5-marks', {n: n.at}), r.sub].filter(Boolean).join(' · '), n.done); }).join('');
  const tasks = t.tasks.map(k=> `<div class="ex5-row${k.done ? ' done' : ''}${k.open ? '' : ' shut'}"><i aria-hidden="true">${k.done ? '✅' : k.open ? '🎯' : '🔒'}</i><span><b>${escapeHtml(_t(k.name))}</b><small>${escapeHtml(_t(k.desc))}${k.open ? '' : ' · ' + escapeHtml(TX('ui.ex5-opens', {n: P.DATA.tree.trunk[P.DATA.tree.branches[k.branch].opens - 1].at}))}</small>${k.done ? '' : expBarHTML(k.have, k.need)}</span><em>${k.done ? '✓' : k.have + '/' + k.need}</em></div>`).join('');
  const C = P.DATA.tree.crown, crownWhat = t.crown.item ? expItemName(t.crown.item) : TX('ui.rel3-xp', {n: C.xp});
  return expHeadHTML('tree', TX('ui.ex5-tree')) + expTabsHTML('tree')
    + `<div class="panel">${t.theme ? `<h2>${escapeHtml(_t(t.theme))}</h2>` : ''}<p class="ex-sub">${escapeHtml(TX('ui.ex5-days', {n: left, s: expS(left)}))}</p>
      <p class="ex5-marksline"><b>${t.marks}</b> ${escapeHtml(next ? TX('ui.ex5-next', {n: next.at - t.marks}) : TX('ui.ex5-full'))}</p>${next ? expBarHTML(t.marks, next.at) : ''}${trunk}</div>
    <div class="panel"><h2>${escapeHtml(TX('ui.ex5-tasks'))}</h2>${tasks}${expItemRow('👑', crownWhat, TX('ui.ex5-crown', {n: P.DATA.tree.trunk[C.trunk - 1].at, k: C.tasks}), t.crown.done, ' crown')}</div>`;
}
function expUnlocksHTML(st){
  const P = BramblewoodExProgress, p = expProgressLoad(st.meta), defs = referenceBaseDefs(), L = P.levelOf(p.xp).level;
  const coming = P.DATA.items.filter(it=> it.source.from === 'level' && it.source.level > L).sort((a, b)=> a.source.level - b.source.level).slice(0, 3);
  const task = t=> TX('ui.ex4-task-' + t.n, {n: t.at, s: expS(t.at)});
  const lock = (name, t, have, need)=> `<div class="ex5-lock" role="img" aria-label="${escapeAttr(TX('ui.ex4-locked') + ': ' + task(t) + ' ' + have + '/' + need)}"><span aria-hidden="true">🔒</span></div><b>${escapeHtml(name)}</b><small>${escapeHtml(task(t))} · ${Math.min(have, need)}/${need}</small>`;
  const leaders = P.leaderRoster(p).map(x=> `<div class="ex5-cell">${x.unlocked ? `${expThumb(x.id, defs, {pop: expV4Id(x.id)})}<b>${escapeHtml((defs[x.id] || {}).name || x.id)}</b>` : lock('', x.task, x.have, x.need)}</div>`).join('');
  const bundles = P.bundlesView(p).map(b=> `<div class="ex5-cell">${b.unlocked ? `<div class="ex-thumbs">${b.cards.map(id=> expThumb(id, defs, {pop: expV4Id(id)})).join('')}</div><b>${escapeHtml(_t((P.DATA.bundles.find(x=> x.id === b.id) || {}).name || ''))}</b>` : lock(_t((P.DATA.bundles.find(x=> x.id === b.id) || {}).name || ''), b.task, b.have, b.need)}</div>`).join('');
  return expHeadHTML('unlocks', TX('ui.ex5-tree')) + expTabsHTML('unlocks')
    + `<div class="panel">${expLevelHTML(p)}${coming.length ? `<p class="ex-kit-h">${escapeHtml(TX('ui.ex5-coming'))}</p>${coming.map(it=>{ const c = COS.item(it.id); return c ? expItemRow(c.glyph, _t(c.name), TX('ui.ex5-lv', {n: it.source.level}) + ' · ' + TX(COS2_CAT_TX[c.category]), false) : ''; }).join('')}` : ''}</div>
    <div class="panel"><h2>${escapeHtml(TX('ui.ex5-leaders'))}</h2><div class="ex5-grid">${leaders}</div></div>
    <div class="panel"><h2>${escapeHtml(TX('ui.ex5-cards'))}</h2><div class="ex5-grid">${bundles}</div></div>`;
}
function renderExpedition4(body, st){
  const R = BramblewoodRogue, run = st.run, v4 = expIsV4(run), live = v4 && !run.over; let html, hud = '', scr;
  expCosSync(); // 2026-12-25 (EXPASYNC5L-2)
  const did = expDid; expDid = '';
  if(expView === 'profile' || expView === 'card'){ html = expProfileHTML(st, expView); scr = expView; }
  else if(expView === 'history'){ html = expHistoryHTML(st); scr = 'history'; }
  else if(expView === 'tree'){ html = expTreeHTML(st); scr = 'tree'; }
  else if(expView === 'unlocks'){ html = expUnlocksHTML(st); scr = 'unlocks'; }
  else if(expView === 'play' && v4 && run.over){ html = expV4EndHTML(run, st); scr = 'end'; }
  else if(expView === 'play' && live){ const p = run.pending; scr = p.k === 'end' ? 'ten' : p.k;
    if(p.k === 'fight' && p.kind === 'fight' && !p.foe && expeditionV4Foe(run.id)) return renderExpedition4(body, expeditionLoad());
    if(p.k !== 'leader' && p.k !== 'start') hud = expV4HudHTML(run);
    html = expSelect ? expSelectHTML(run, referenceBaseDefs()) : p.k === 'leader' ? expV4LeaderHTML(run, st) : p.k === 'start' ? expV4StartHTML(run) : p.k === 'fight' ? expV4FightHTML(run)
      : p.k === 'end' ? expV4EndOfferHTML(run) : expSwap ? expSwapHTML(run) : p.k === 'shop' && R.isLoop(run) ? expShopViewHTML(run) : (p.k === 'steps' ? expV4LastHTML(run) + (R.isLoop(run) && p.steps[0].t === 'card' ? expRewardHTML(run) : expStepHTML(run, referenceBaseDefs())) : p.k === 'camp' ? expCampHTML(run) : p.k === 'shop' ? expShopHTML(run, referenceBaseDefs()) : expActHTML(run)); }
  else { html = expV4HomeHTML(st); scr = 'front'; }
  expSceneSet(scr === 'act' ? run.pending.a : scr === 'fight' && run.pending.kind === 'boss' ? 'boss' : scr === 'end' && run.over === 'cleared' ? 'won' : scr);
  body.innerHTML = `<div class="ex ex4 ${live && expView === 'play' ? 'ex-run' : ''}" data-screen="${scr}">${hud}${did && live ? `<p class="ex4-did" role="status">${escapeHtml(did)}</p>` : ''}${html}</div>`;
  const splash = body.querySelector('.ex7-splash'); if(splash) splash.addEventListener('animationend', e=>{ if(e.target === splash) splash.remove(); });
  const wear = body.querySelector('#cos2Inline'); if(wear){ wear.addEventListener('click', cos2WardrobeClick); wear.addEventListener('change', cos2WardrobeChange); cos2RenderWardrobe(); }
  body.onclick = e=>{ const b = e.target.closest('[data-ex]'); if(b && !b.disabled) expeditionAct(b.dataset.ex, b); };
  expTutMoment4(run, scr);
}
// The run's tutorial (the Traveller, one tap a line, once each; spec 9's dock): the home, the leader, the start, the first match, the first pick, an activity, the boss, the end.
function expTutMoment4(run, scr){
  if(typeof playDialogue !== 'function' || expTutLoad().off || ['history', 'tree', 'unlocks', 'profile', 'card'].includes(expView)) return;
  const seen = expTutLoad().seen, k = {front: seen['7'] ? 'tree' : '1', leader: '2', start: '3', fight: run && run.pending && run.pending.kind === 'boss' ? '4' : '5', steps: run && run.pending && run.pending.steps && run.pending.steps[0].t === 'card' ? '6' : null, end: '7', camp: 'camp', shop: 'shop', act: seen.event && run && run.pending ? run.pending.a : 'event'}[scr]; // EXRULES1 (2026-12-25): after the Merge line, each activity's own tip on its first visit; after a first run, the Trail Tree tip on the home
  if(k) expTutPlay(k, {hl: k === '5'});
}
// EXPASYNC5L:END
// ROGUE2_UI:END
