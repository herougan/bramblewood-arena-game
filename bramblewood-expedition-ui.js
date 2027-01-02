// 2026-12-25 (package EXSHELL1, owner 12-25 09:50 / 09:56): the Expedition's screens, moved out of arena_app.js (concatenated after it, then cut into
// assets/js/grp-expedition.<hash>.js, loaded on the first visit). Styles: bramblewood-expedition-ui.css.
// ROGUE2_UI:BEGIN (2026-12-16, package ROGUE5): the Expedition's screens on the run model; every change goes through expeditionUpdate, so the save is written after each stop.
// The screen follows the saved run (a reload or a cloud merge lands on the same one); expView only holds the pages that are not the run's own.
function expKindText(k){ return k === 'fight' ? TX('ui.ex-k-fight') : k === 'elite' ? TX('ui.ex-k-elite') : k === 'event' ? TX('ui.ex-k-event') : k === 'peddler' ? TX('ui.ex-k-peddler') : k === 'camp' ? TX('ui.ex-k-camp') : k === 'rival' ? TX('ui.ex-rival')
  : k === 'lab' ? TX('ui.ex-k-lab') : k === 'forge' ? TX('ui.ex-k-forge') : k === 'altar' ? TX('ui.ex-k-altar') : k === 'temple' ? TX('ui.ex-k-temple') : k === 'moon' ? TX('ui.ex-k-moon') : TX('ui.ex-k-boss'); }
const EXP_ICON = {fight:'⚔️', elite:'💀', event:'❓', peddler:'🛒', camp:'🔥', boss:'👑', rival:'⚔️', lab:'🧪', forge:'⚒️', altar:'🕯️', temple:'🏛️', moon:'🐺'}; // ROGUE7 (2026-12-23): + the activities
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
function expRarityStyle(r){ const d = RARITY_DEFS.find(x=> x.key === r); return d ? `data-rar style="--ex-rar:${escapeAttr(d.color)}"` : ''; }
// EXLOOK2 (2026-12-30, EXART1-1): an artefact's icon on a wax seal, its tier the seal's colour and 1-5 dots
const expSeal = (a, cls)=> `<i class="ex-seal t${a.t}${cls ? ' ' + cls : ''}" aria-hidden="true"><b>${a.icon}</b><s>${'●'.repeat(a.t)}</s></i>`;
function expArtLine(id, attrs, extra){ const a = expRelicInfo(id);
  return `<button type="button" class="ex-line ex-art" ${expRarityStyle(a.r)} ${attrs || ''}>${expSeal(a)}<span><b>${escapeHtml(a.name)}</b><span class="ex-s ex-rar">${escapeHtml(rarityLabelOf(a.r))} · ${escapeHtml(TX('ui.ex-tier', {n: a.t}))}</span>${expArtLines(a.lines)}${extra || ''}</span></button>`; }
// FIELDKINDS1 rows for the run's fields in a fight (icon and card colour; words: TX ui.fk-ex<Kind>-name / ui.fk-ex<Kind>)
try{ Object.assign(FIELD_KIND_LOOK, {exMend:['💚', 'forest'], exHardy:['🌱', 'meadow'], exArmour:['🛡️', 'alpine'], exTithe:['💰', 'forest'], exGuards:['🛡️', 'alpine'], exRaptors:['🦅', 'alpine'],
  skyRain:['🌧️', 'water'], skyHail:['🌨️', 'tundra'], skySpring:['🌱', 'meadow'], skyFrost:['❄️', 'tundra'], exChill:['🥶', 'tundra'], exSting:['🌿', 'swamp'], exWetFoe:['💧', 'water']}); }catch(e){}
function expThumb(id, defs, o){ const d = defs[id] || {}; o = o || {}; const wolf = o.pop && ((getCardDefs()[o.pop] || {}).effects || {}).lupus; /* EXLUPUS1: a cursed creature shows it in every army */ // o.pop: the id the card pop reads (EXPASYNC5L: a v 4 card's Level 10 copy)
  return `<${o.tag || 'span'} class="ex-th${o.sel ? ' sel' : ''}" ${o.attrs || ''}${o.pop ? ` data-defid="${escapeAttr(o.pop)}"` : ''} aria-label="${escapeAttr((d.name || id) + (o.n > 1 ? ' ×' + o.n : '') + (o.lv ? ' ' + TX('ui.ex-lv', {n: o.lv}) : ''))}"><i style="background-image:url('${escapeAttr(d.art || '')}')"></i>${o.n > 1 ? `<b>×${o.n}</b>` : ''}${o.lv ? `<em>${o.lv}</em>` : ''}${wolf ? '<s class="ex-wolf" aria-hidden="true">🐺</s>' : ''}<u>${escapeHtml(d.name || id)}</u></${o.tag || 'span'}>`; }
function expArmyHTML(run, defs, sel){ return `<div class="ex-thumbs">${Object.keys(run.army).sort().map(id=> expThumb(id, defs, {n: run.army[id], lv: run.levels[id], tag: sel ? 'button' : 'span', attrs: sel ? `type="button" data-ex="selcard" data-v="${escapeAttr(id)}"` : '', sel: sel && expSelect.ids.includes(id)})).join('')}</div>`; }
// 2026-12-25 (package EXSHELL1): the Expedition's shell: its own header (back, the way to the main game, your profile), a painting behind every screen and a host on the activities.
const EXP_SCENE = {front: 'marena', leader: 'mdg', start: 'mtg', fight: 'marena', boss: 'm11', steps: 'm1', camp: 'cards/fire-salamander', shop: 'cards/riverside-peddler', way: 'mh', lab: 'mz', altar: 'fields/leylines', moon: 'cards/full-moon', temple: 'm2-2' /* EXLOOK2 (2026-12-30): the pictures LABDOD1-ART-1 settled */, event: 'm1', map: 'mh', ten: 'm21', won: 'm21', end: 'mbs', history: 'mc', tree: 'mu', unlocks: 'mv', profile: 'my-2', card: 'my-2'};
const EXP_HOST = {lab: 'newt-doctor', forge: 'ore-smelter-mole', altar: 'mire-witch-heron', camp: 'fire-salamander', shop: 'riverside-peddler', temple: 'ford-giant-salamander', moon: 'alpha-howler'};
const expSceneUrl = k=>{ const f = EXP_SCENE[k] || 'marena'; return k === 'forge' ? 'var(--forge-art)' : `url(${artUrl(f.includes('/') ? f : 'battlefields/' + f)})`; };
function expSceneSet(k){ document.body.style.setProperty('--ex-dim', ['tree', 'unlocks', 'profile', 'card', 'history', 'end', 'won', 'ten'].includes(k) ? '.6' : '0'); // pages of words need a quieter painting (EXLOOK2: the run's end too, its cream words stood on pale sky)
  document.body.style.setProperty('--ex-art', expSceneUrl(k)); }
function expHeroHTML(k, title, sub){ const d = referenceBaseDefs()[EXP_HOST[k]];
  return `<div class="ex-hero">${d && d.art ? `<i class="ex-host" style="background-image:url('${escapeAttr(d.art)}')" aria-hidden="true">${expIdle(k)}</i>` : ''}<h2>${escapeHtml(title)}</h2>${sub ? `<p>${escapeHtml(sub)}</p>` : ''}</div>`; }
function expMeBtnHTML(){ const n = BramblewoodExProgress.levelOf(expProgressLoad(expeditionLoad().meta).xp).level;
  return `<button type="button" class="ex-me" data-ex="profile" aria-label="${escapeAttr(TX('ui.exs-profile') + ': ' + TX('ui.ex5-lv', {n}))}">${avatarHTML(loadAvatar(), 38)}<span>${escapeHtml(TX('ui.ex-lv', {n}))}</span></button>`; }
const expIconBtn = (a, icon, label)=> `<button type="button" class="ex-x" data-ex="${a}" aria-label="${escapeAttr(label)}" title="${escapeAttr(label)}">${icon}</button>`;
const expSetBtn = ()=> expIconBtn('settings', '⚙️', TX('ui.exl-set')); // EXLOOK2 (2026-12-30, owner A12): top right on every page; it holds the way out
// The way back to the main game is the title logo, as in the main game (owner 12-25 10:38: no main-menu item or button of its own).
function expHeadHTML(scr, title){ const front = scr === 'front', say = 'Bramblewood Arena: ' + TX('ui.nav4-main-menu');
  const logo = `<button type="button" class="ex-logo" data-ex="menu" aria-label="${escapeAttr(say)}" title="${escapeAttr(say)}"><span aria-hidden="true">🌰</span>${front ? '<b aria-hidden="true">Bramblewood</b>' : ''}</button>`;
  const back = front ? logo : expIconBtn(scr === 'card' ? 'profile' : 'front', '‹', TX('ui.ex-back'));
  return `<div class="ex-head${front ? ' ex4-top' : ''}">${back}${title ? `<h1>${escapeHtml(title)}</h1>` : '<span class="ex-gap"></span>'}${scr === 'profile' || scr === 'card' ? '' : expMeBtnHTML()}${expSetBtn()}</div>`; }
// the next match's bramble (CRIT3-1: nine options trade its Health): the round's, plus the run's own gains, costs and a Rest
function expBramble(run){ if(BramblewoodRogue.isWilds(run)) return run.hp; /* EXMODES (2027-01-01): the Wilds carry it */ const R = BramblewoodRogue, p = run.pending, r = R.fightRound(run);
  const cut = p && p.k === 'fight' && p.kind === 'fight' && p.foe ? R.fightMods(expV4Side(p.foe, r)).foeHp || 0 : 0; // a known foe's "bramble weaker" (the match's own sum)
  return Math.max(1, Math.round((Math.min(R.EX.RD.HP[1], R.EX.RD.HP[0] + r) + (R.fightMods(Object.assign({}, run, {round: r})).hp || 0)) * (1 - Math.min(R.EX.FOE_HP_CAP, cut) / 100))) + 2 * (R.relicRanks(run).r1 || 0); } // + the Hearty Bramble perk (applyPerkRanks)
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
    ${expModesStatsHTML(st.meta)}<div class="panel"><h2>${escapeHtml(TX('ui.ex5-badges', {n: got, max: ach.length}))}</h2><div class="ex6-badges">${badges}</div></div>
    <div class="panel"><h2>${escapeHtml(TX('ui.exs-looks'))}</h2>${looks}</div>`;
}
// 2026-12-25 (package EXLOOP1-UI, owner 12-25 10:58; docs/design/exloop1-2026-12-25.md): after every fight the reward, its power (EXLOOK2), then the Shop drops over the
// scene; it leads to the map. Reduced motion and Effects off cut.
let expSwap = null, expShopSeen = '';
const expMoves = ()=> fxAtLeast('low') && !reducedMotion();
const expHostIcon = k=>{ const d = referenceBaseDefs()[EXP_HOST[k]]; return d && d.art ? `<i class="ex-host" style="background-image:url('${escapeAttr(d.art)}')" aria-hidden="true"></i>` : ''; };
function expGoodHTML(run, it){
  const defs = referenceBaseDefs(), why = it.sold ? TX('ui.exs-sold') : it.ok ? '' : run.shells < it.price ? TX('ui.exs-dear') : TX('ui.exs-cant'), price = `<span class="ex-s ex-price">${it.sold ? '✓' : '🐚 ' + it.price}${it.full > it.price && !it.sold ? ` <s>${it.full}</s>` : ''}</span>`, attrs = `type="button" data-ex="buy" data-v="${it.i}" ${it.ok && !it.sold ? '' : 'disabled'}`;
  let body = '';
  if(it.t === 'card') body = `<button ${attrs} class="ex-offer" aria-label="${escapeAttr(((defs[it.id] || {}).name || it.id) + ', ' + it.price)}">${cardTileHTML(expV4Def(it.id, run), {inPlay: true})}</button>`;
  else if(it.t === 'relic'){ const r = expRelicInfo(it.id); body = `<button ${attrs} class="ex-offer ex-text ex-art" ${expRarityStyle(r.r)}>${expSeal(r)}<span class="ex-s ex-boon">${escapeHtml(r.name)}</span>${expArtLines(r.lines)}</button>`; }
  else body = `<button ${attrs} class="ex-offer ex-text">${expThumb(it.o.card, defs, {pop: expV4Id(it.o.card, run)})}<span class="ex-s ex-boon">✨ ${escapeHtml(expBoonText(it.o.b))}</span></button>`;
  return `<div class="ex7-good${it.t === 'card' ? '' : ' wide'}${it.wild ? ' wild' : ''}${it.sold ? ' sold' : ''}">${it.wild ? `<b class="ex-wildtag">${escapeHtml(TX('ui.exr-wild'))}</b>` : ''}${body}<div class="ex7-under">${price}${it.sold ? '' : `<button type="button" class="ex7-hold" data-ex="hold" data-v="${it.i}" aria-pressed="${!!it.held}" aria-label="${escapeAttr(TX(it.held ? 'ui.exs-held' : 'ui.exs-hold'))}" title="${escapeAttr(TX(it.held ? 'ui.exs-held' : 'ui.exs-hold'))}">📌</button>`}</div>${why ? `<span class="ex-s ex7-why">${escapeHtml(why)}</span>` : ''}</div>`;
}
function expShopViewHTML(run){
  const R = BramblewoodRogue, v = R.shopView(expeditionCtx(), run); if(!v) return '';
  const key = [run.id, run.round, run.wins, run.losses, run.draws, run.boss ? 1 : 0].join(':'), drop = key !== expShopSeen && expMoves(); expShopSeen = key;
  const sys = v.sys ? expKindText(v.sys) : '', trim = v.items.find(x=> x.t === 'trim');
  const banner = v.sys && !v.used ? `<button type="button" class="ex7-sys" data-ex="entersys" style="--ex7-art:${escapeAttr(expSceneUrl(v.sys))}">${expHostIcon(v.sys)}<b>${escapeHtml(sys)}</b><span>${escapeHtml(TX('ui.exs-enter'))}</span></button>` : ''; // a run saved in the Shop before EXLOOK2: its system is still to enter
  return `<div class="ex7-shop${drop ? ' drop' : ''}">${banner || `<h2 class="ex8-h">${escapeHtml(TX('ui.ex-peddler'))} ${expIdle('shop')}</h2>`}${run.pending.next ? '' : expSkyHTML(R.skyAt(run, run.round + 1), true)}
    <div class="ex7-goods${v.items.some(x=> x.wild) ? ' six' : ''}">${v.items.filter(x=> x.t !== 'trim').map(it=> expGoodHTML(run, it)).join('')}</div>
    <div class="ex-row ex7-tools"><button type="button" class="btn" data-ex="reroll" ${v.reroll.ok ? '' : 'disabled'}><span aria-hidden="true">🔄</span> ${escapeHtml(TX('ui.exs-reroll'))} 🐚 ${v.reroll.price}</button>
      ${trim && !trim.sold ? `<button type="button" class="btn" data-ex="trim" data-v="${trim.i}" ${trim.ok ? '' : 'disabled'}><span aria-hidden="true">✂️</span> ${escapeHtml(TX('ui.ex-s-trim'))} 🐚 ${trim.price}</button>` : ''}</div>
    <button type="button" class="btn primary big ex8-foot" ${R.isWilds(run) ? `data-ex="choose" ${expC({leave: true})}` : 'data-ex="tomap"'}>${escapeHtml(TX('ui.exl-tomap'))}</button></div>`;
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
    ${R.choose(expeditionCtx(), JSON.parse(JSON.stringify(run)), expSwap.c, Date.now()) ? `<button type="button" class="btn ex8-foot ex7-cash" data-ex="swap" data-v="">${escapeHtml(TX('ui.exs-keep'))}</button>` : ''}<button type="button" class="btn" data-ex="swapcancel">${escapeHtml(TX('ui.ex-cancel'))}</button></div>`;
}
function expHudHTML(run){ const R = BramblewoodRogue, n = R.armySize(run);
  return `<div class="ex-hud">
    <span class="ex-pill" role="img" aria-label="${escapeAttr(TX('ui.ex-hp-aria', {hp: run.hp, max: run.maxHp}))}">❤ <b>${run.hp}</b> / ${run.maxHp}</span>
    <span class="ex-pill" role="img" aria-label="${escapeAttr(TX('ui.ex-shells-aria', {n: run.shells}))}">🐚 ${run.shells}</span>
    <button type="button" class="ex-pill" data-ex="army" aria-expanded="${expArmyOpen}" aria-label="${escapeAttr(TX('ui.ex-army-aria2', {n, arts: run.relics.length}))}">🃏 ${n} · 🏺 ${run.relics.length}</button>
    <span class="ex-act">${escapeHtml(TX('ui.ex-act', {n: run.act}))}</span>${expSetBtn()}</div>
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
  return `<div class="ex-board"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>${nodes}${expLegendHTML(['fight', 'elite', 'event', 'lab', 'forge', 'altar', 'temple', 'peddler', 'camp', 'boss'].filter(k=> k === 'boss' || map.some(row=> row.includes(k))))}</div>`;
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
function expSelectHTML(run, defs){ // Trim, and an old run's army shapes: what for, then the card (a power's cards are picked on its own page, expPowerHTML)
  const need = expSelect.need, pool = Object.keys(run.army).filter(id=> !expSelect.only || run.army[id] >= 2), t = expShapeText(expSelect.k);
  return `<div class="panel ex-center"><h2>${escapeHtml(t[0])}</h2><p class="ex-sub">${escapeHtml(t[1])}</p><div class="ex-thumbs">${pool.sort().map(id=> expThumb(id, defs, {n: run.army[id], lv: run.levels[id], tag: 'button', attrs: `type="button" data-ex="selcard" data-v="${escapeAttr(id)}"`, sel: expSelect.ids.includes(id), pop: expIsV4(run) ? expV4Id(id, run) : null})).join('')}</div>
    <button type="button" class="btn primary big ex8-foot" data-ex="selok" ${expSelect.ids.length === need ? '' : 'disabled'}>${escapeHtml(expSelect.ids.length === need ? t[0] : TX('ui.ex-choose-n', {n: need}))}</button><button type="button" class="btn" data-ex="selcancel">${escapeHtml(TX('ui.ex-cancel'))}</button></div>`;
}
function expStepHTML(run, defs){
  const s = run.pending.steps[0], R = BramblewoodRogue;
  if(s.t === 'card') return `<div class="panel"><h2>${escapeHtml(TX('ui.ex-pick-card'))}</h2><div class="ex-offers">${s.o.map((id, i)=> expTile(id, defs, run, `data-ex="choose" ${expC({pick: i})} aria-label="${escapeAttr((defs[id] || {}).name || id)}"`)).join('')}</div>
    <button type="button" class="btn ghost" data-ex="choose" ${expC({skip: true})}>${escapeHtml(TX('ui.ex-skip', {n: R.EX.SKIP_SHELLS}))}</button></div>`;
  if(s.t === 'boon') return `<div class="panel"><h2>${escapeHtml(TX('ui.ex-pick-boon'))}</h2><div class="ex-offers">${s.o.map((o, i)=> expTile(o.card, defs, run, `data-ex="choose" ${expC({pick: i})} aria-label="${escapeAttr(expBoonText(o.b) + ' · ' + ((defs[o.card] || {}).name || o.card))}"`, '✨ ' + expBoonText(o.b))).join('')}</div></div>`;
  if(s.t === 'relic') return `<div class="panel"><h2>${escapeHtml(TX('ui.ex-pick-art'))}</h2><div class="ex-list">${s.o.map((id, i)=> expArtLine(id, `data-ex="choose" ${expC({pick: i})}`)).join('')}</div></div>`;
  return `<div class="panel"><h2>${escapeHtml(TX('ui.ex-pick-shape'))}</h2><div class="ex-list">${s.o.map((k, i)=>{ const t = expShapeText(k); return `<button type="button" class="ex-line" data-ex="${k === 'lean' ? 'choose' : 'shape'}" data-v="${i}" ${expC({pick: i})} data-k="${k}"><i aria-hidden="true">${({lean: '🪶', trim: '✂️', twin: '👯', prime: '⭐'})[k]}</i><span><b>${escapeHtml(t[0])}</b><span class="ex-s">${escapeHtml(t[1])}</span></span></button>`; }).join('')}</div></div>`;
}
function expOutcomeText(o, run){ const out = []; if(o.maxHp) out.push(TX(o.maxHp < 0 ? 'ui.exr-maxless' : 'ui.ex-fx-hp', {n: Math.abs(o.maxHp)})); if(o.rest) out.push(TX(o.rest < 0 ? 'ui.exr-less' : 'ui.ex4-rest-d', {n: Math.abs(o.rest)})); if(o.card) out.push(TX('ui.exr-join', {name: (referenceBaseDefs()[o.card] || {}).name || o.card}));
  if(o.fight) out.push(TX('ui.ex-o-fight')); if(o.shells) out.push(o.shells < 0 ? TX('ui.ex-o-pay', {n: -o.shells}) : TX('ui.ex-o-gain', {n: o.shells})); if(o.hp) out.push(o.hp < 0 ? TX('ui.ex-o-lose', {n: -o.hp}) : TX('ui.ex-o-heal', {n: o.hp}));
  if(o.art){ const id = BramblewoodRogue.eventArt(run); if(id) out.push(TX('ui.ex-op-blessing-d', {name: expRelicInfo(id).name})); } // EXMODES: the one it gives
  return out.length ? out : [TX('ui.ex-o-walk')]; }
function expEventHTML(run){
  const R = BramblewoodRogue, id = run.pending.id, e = R.eventOf(run) || R.EVENTS[0], stray = e.a.card;
  const story = id === 'stray' ? TX('ui.exr-stray') : ['bees', 'oak', 'packman'].includes(id) ? TX('ui.exm-ev-' + id) : id === 'toll' ? TX('ui.ex-ev-toll') : id === 'rival' ? TX('ui.ex-ev-rival') : TX('ui.ex-ev-spring');
  return `<div class="panel ex-center${e.next ? ' exr-card' : ''}">${stray ? `<div class="ex-offers">${expTileOf(run, stray, '~ex')}</div>` : `<div class="ex-big" aria-hidden="true">${({bees: '🐝', oak: '🌳', packman: '🎒', toll: '🦦', spring: '💧'})[id] || '❓'}</div>`}<p class="ex-story">${escapeHtml(story)}</p><div class="ex-list">${[e.a, e.b].map((o, i)=> `<button type="button" class="ex-line" data-ex="choose" ${expC({pick: i})} ${R.eventOk(run, o) ? '' : 'disabled'}><span><b class="exm-bits">${expSpans(expOutcomeText(o, run))}</b></span></button>`).join('')}</div></div>`;
}
// ROGUE7 (2026-12-23): an activity option as a line: icon, name, what it does (the Altar's way or the Temple's group beside the name); closed when it can't be done now
const EXP_OPT_ICON = {mutate:'🧬', transmute:'🔄', clone:'👯', splice:'🧷', distil:'⚗️', catalyst:'✨', stimulant:'💉', compress:'🗜️', culture:'🧫', reagent:'🧪', stabilise:'⚓',
  temper:'🔥', hone:'🪨', reinforce:'🧱', sharpen:'📐', tech:'⚙️', refit:'🔧', strip:'🪛', enhance:'💎', anneal:'⭐', plating:'🛡️', fletch:'🏹', whet:'🔷',
  blessing:'🌟', anoint:'💠', vigil:'🕯️', grace:'💚', bloodPrice:'🩸', offering:'🎁', tithe:'🐚', vow:'📜', devour:'🍖', drain:'🥀', essence:'🌫️', meltdown:'🫕', cook:'🍲', kindle:'🪵', drill:'🎖️', tales:'📖', lupusDebt:'🩸', lupusGaunt:'🦴', lupusPrey:'🍖'}; // EXRULES1 (2026-12-25): + the v 4 Campfire's Drill and Tales
function expOptText(run, o){
  if(o.id === 'rest') return {name: TX('ui.ex-rest'), lines: [BramblewoodRogue.isWilds(run) ? TX('ui.ex-heal', {n: Math.min(run.maxHp - run.hp, BramblewoodRogue.restHeal(run))}) : expIsV4(run) ? TX('ui.ex4-rest-d', {n: BramblewoodRogue.restFor(run)}) : TX('ui.ex-heal', {n: Math.min(run.maxHp - run.hp, Math.round(run.maxHp * BramblewoodRogue.EX.REST) + BramblewoodRogue.fxSum(run, 'rest'))})], tag: ''};
  if(o.id === 'train') return {name: TX('ui.ex-train'), lines: [TX('ui.ex-train-d', {n: expNeed(run, o)})], tag: ''};
  const R = BramblewoodRogue, X = k=> R.actNum(run, k), id = o.id, name = TX('ui.ex-op-' + id), art = x=> x ? expRelicInfo(x).name : '', defs = referenceBaseDefs();
  if(R.TEMPLE[id]) return {name, lines: expFxLines(R.TEMPLE[id].fx), tag: TX('ui.ex-c-' + R.TEMPLE[id].c)};
  const gains = {mutate: [o.k, o.v], enhance: [o.k, o.v], stabilise: ['endurance', true], fletch: ['reach', true], anoint: ['shield', X('anoint')]}[id];
  const techSkill = t=> { const m = R.TECH[t] || {}, k = Object.keys(m)[0]; return k ? expSkillText(k, m[k]) : ''; };
  const line = gains ? TX('ui.ex-op-gains-d', {skill: expSkillText(gains[0], gains[1])})
    : id === 'lupusDebt' ? TX('ui.sk-lupus-debt', {n: X(id)}) : id === 'compress' ? TX('ui.ex-s-lean-d') : id === 'catalyst' ? TX('ui.ex-fx-lvRand', {n: X('catalyst')}) : id === 'plating' ? TX('ui.ex-fx-hp', {n: X('plating')}) : id === 'cook' ? TX('ui.ex-fx-hp', {n: X('cook')})
    : id === 'grace' ? TX('ui.ex-fx-heal', {n: Math.min(run.maxHp - run.hp, Math.round(run.maxHp * X('grace')))}) : id === 'whet' ? TX('ui.ex-fx-army-a', {who: expWhoText('cheap'), n: 1})
    : id === 'tech' || id === 'refit' ? TX('ui.ex-op-' + id + '-d', {tech: TX('ui.ex-tech-' + o.t), skill: techSkill(o.t)})
    : id === 'culture' ? TX('ui.ex-op-culture-d', {name: (defs[o.card] || {}).name || o.card || ''}) : id === 'meltdown' ? TX('ui.ex-op-meltdown-d', {old: art(o.lose), name: art(o.art)})
    : ['reagent', 'blessing', 'bloodPrice', 'offering'].includes(id) ? TX('ui.ex-op-' + id + '-d', {name: art(o.art), n: X(id) || 0})
    : ['distil', 'strip', 'tithe', 'drain', 'essence', 'drill', 'reinforce', 'lupusGaunt'].includes(id) ? TX('ui.ex-op-' + id + '-d', {n: X(id)}) : TX('ui.ex-op-' + id + '-d'); // EXRULES1: + Drill's +n/+n
  const lines = [line]; if(id === 'tales' && X('tales')) lines.push(TX('ui.ex-fx-shells', {n: X('tales')})); if(o.art) lines.push(...expRelicInfo(o.art).lines); // the artefact it gives, what that does
  return {name, lines, tag: R.OPT[id] && R.OPT[id].c ? TX('ui.ex-c-' + R.OPT[id].c) : ''};
}
// EXLOOK2 (2026-12-30; the coordinator's list, 11): a power's page: its options in short above; below, in the thumb's half, what the marked one does, large,
// with the cards it changes as they are and as they would be (a dry run on a copy of the run; a surprise stays one).
let expPick = {at: '', key: null, ids: []};
const expNeed = (run, o)=> o.id === 'train' ? Math.min(BramblewoodRogue.EX.TRAIN, Object.keys(run.army).length) : BramblewoodRogue.OPT[o.id] ? BramblewoodRogue.OPT[o.id].need : 0;
function expPowerOpts(run){ const p = run.pending, camp = p.k === 'camp', list = camp ? [{id: 'rest'}].concat(Array.isArray(p.o) ? p.o : [{id: 'train'}]) : p.o; // a camp saved before ROGUE7 offers Train
  return list.map((o, i)=> ({o, key: camp ? o.id : String(i), ok: o.id === 'rest' || o.id === 'train' || BramblewoodRogue.optOk(expeditionCtx(), run, o)})); }
function expPickNow(run){ const at = [run.id, run.fights, run.done, run.path, run.pending.a || 'camp'].join(':'), opts = expPowerOpts(run); if(expPick.at !== at) expPick = {at, key: (opts.find(x=> x.ok) || {}).key, ids: []};
  return {opts, x: opts.find(x=> x.key === expPick.key)}; }
const expAnswer = (run, x, ids)=>{ const n = expNeed(run, x.o); return Object.assign({pick: run.pending.k === 'camp' ? x.key : Number(x.key)}, x.o.id === 'train' || n > 1 ? {cards: ids.slice()} : n ? {card: ids[0]} : {}); };
function expTargets(run, x, ids){ const n = expNeed(run, x.o); return x.o.id === 'train' ? Object.keys(run.army) : [...new Set(BramblewoodRogue.optTargets(expeditionCtx(), run, x.o, Math.min(ids.length, n - 1)).concat(ids))].sort(); }
function expTileOf(r, x, tag){ const id = expIsV4(r) ? expV4Id(x, r, tag) : '' /* registered before the defs are read: the pair showed the card of the choice before */, d = id && getCardDefs()[id] || referenceBaseDefs()[x]; return d ? cardTileHTML(d, {inPlay: true}) : ''; } // a card as that run has it
// a card before and after: its two tiles; gone: struck out; turned into another: a question mark until it is done
function expChange(a, b, id, known){
  const own = (r, x)=> r.army[x] | 0, now = own(a, id), then = own(b, id), grew = Object.keys(b.army).find(x=> own(b, x) > own(a, x) && x !== id), tile = expTileOf;
  const n = k=> k > 1 || now !== then ? `<u>×${k}</u>` : '';
  return `<span class="ex8-c${then ? '' : ' gone'}">${tile(a, id, '~exw')}${n(now)}</span>${then < now && !grew ? '' : `<b class="ex8-arrow" aria-hidden="true">→</b><span class="ex8-c">${grew ? known ? tile(b, grew, '~ex') : '<i class="ex8-hid">?</i>' : tile(b, id, '~ex') + n(then)}</span>`}`; }
function expPowerHTML(run){
  const R = BramblewoodRogue, p = run.pending, camp = p.k === 'camp', kind = camp ? 'camp' : p.a, {opts, x} = expPickNow(run), defs = referenceBaseDefs();
  const why = o=> ['reagent', 'bloodPrice', 'drain'].includes(o.id) && R.isLoop(run) ? TX('ui.exs-hp') : R.OPT[o.id] && R.OPT[o.id].need && R.armySize(run) <= run.floor ? TX('ui.exs-floor', {n: run.floor}) : TX('ui.exs-none');
  const icon = o=> o.art ? expSeal(expRelicInfo(o.art)) : `<i aria-hidden="true">${R.TEMPLE[o.id] ? R.TEMPLE[o.id].i : o.id === 'rest' ? '🛏️' : o.id === 'train' ? '📈' : EXP_OPT_ICON[o.id] || '✨'}</i>`;
  const row = y=>{ const t = expOptText(run, y.o); return `<button type="button" class="ex-line${x === y ? ' sel' : ''}" data-ex="mark" data-v="${escapeAttr(y.key)}" aria-pressed="${x === y}" ${y.ok ? '' : 'disabled'}>${icon(y.o)}<span><b>${escapeHtml(t.name)}${t.tag ? ` <span class="ex-chip ex-tag">${escapeHtml(t.tag)}</span>` : ''}</b><span class="ex-s">${escapeHtml(t.lines[0])}</span>${y.ok ? '' : `<span class="ex-s ex7-why">${escapeHtml(why(y.o))}</span>`}</span></button>`; };
  let stage = '';
  if(x){ const t = expOptText(run, x.o), need = expNeed(run, x.o), ids = expPick.ids, full = ids.length === need, c = JSON.parse(JSON.stringify(run)), done = full && R.choose(expeditionCtx(), c, expAnswer(run, x, ids), Date.now());
    const hp = done && x.o.id !== 'temper' && c.pending ? [expBramble(run), expBramble(c)] : [0, 0];
    stage = `<div class="ex8-stage">${need && ids.length ? `<div class="ex8-cards">${ids.map(id=> expChange(run, done ? c : run, id)).join('<span class="ex8-gap"></span>')}</div>` : `<div class="ex8-big">${icon(x.o)}</div>`}
      <p class="ex8-say">${t.lines.map(l=> `<span>${escapeHtml(l)}</span>`).join('')}${x.o.id === 'drill' ? `<span class="ex-sub">${escapeHtml(TX('ui.exs-next'))}</span>` : ''}${hp[0] !== hp[1] ? `<span class="ex8-hp">🌿 ${hp[0]} → <b>${hp[1]}</b></span>` : ''}</p>
      ${need ? `${x.o.id === 'devour' || x.o.id === 'lupusPrey' ? `<p class="ex-sub">${escapeHtml(TX(x.o.id === 'devour' ? 'ui.ex-devour-hint' : 'ui.exr-prey-hint'))}</p>` : ''}<div class="ex-thumbs">${expTargets(run, x, ids).map(id=> expThumb(id, defs, {n: run.army[id], tag: 'button', sel: ids.includes(id), attrs: `type="button" data-ex="markcard" data-v="${escapeAttr(id)}" aria-pressed="${ids.includes(id)}"`, pop: expIsV4(run) ? expV4Id(id, run) : null})).join('')}</div>` : ''}
      <button type="button" class="btn primary big ex8-foot" data-ex="takeopt" ${full ? '' : 'disabled'}>${escapeHtml(full ? t.name : TX('ui.ex-choose-n', {n: need - ids.length}))}</button></div>`; }
  return `<div class="panel ex-center ex8-power">${expHeroHTML(kind, expKindText(kind), TX('ui.ex-' + kind + '-d') + (camp || kind === 'temple' ? '' : ' ' + TX('ui.exs-run') + '.'))}<div class="ex-list">${opts.map(row).join('')}</div>${stage}
    ${camp ? '' : `<button type="button" class="btn ghost" data-ex="choose" ${expC({leave: true})}>${escapeHtml(TX('ui.ex-walk'))}</button>`}</div>`;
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
  if(!body || typeof BramblewoodRogue === 'undefined') return; expCuesMake(); // EXFX1
  const R = BramblewoodRogue, st = expeditionLoad(), run = st.run, live = run && !run.over, defs = referenceBaseDefs();
  expeditionOnSaveChanged = ()=>{ if(currentTab === 'play' && playSubTab === 'expedition' && !matchState){ const b = document.getElementById('playSubBody'); if(b) renderExpeditionSubTab(b); } }; // a cloud merge redraws the open screen
  if(!(live && !expIsV4(run) && expView === 'play')) return renderExpedition4(body, st); // 2026-12-24 (EXPASYNC5L): the v 4 home and screens; a v 2 run in progress finishes on these (its map, stops and fights)
  let html, hud = ''; const did = expDid; expDid = '';
  { hud = expHudHTML(run); const p = run.pending;
    html = expSelect ? expSelectHTML(run, defs) : !p ? `<div class="panel ex-mapwrap">${expMapHTML(run)}</div>` : p.k === 'fight' ? expHandoffHTML(run) : p.k === 'steps' ? expStepHTML(run, defs) : p.k === 'shop' ? expShopHTML(run, defs) : p.k === 'camp' || p.k === 'act' ? expPowerHTML(run) : expEventHTML(run); }
  expSceneSet((run.pending || {}).k || 'map');
  body.innerHTML = `<div class="ex ${live && expView === 'play' ? 'ex-run' : ''}" data-screen="${expView === 'play' && run ? (run.over ? 'end' : run.pending ? run.pending.k : 'map') : expView}">${hud}${did ? `<p class="ex4-did" role="status">${escapeHtml(did)}</p>` : ''}${html}</div>`;
  body.onpointerdown = e=>{ expTouch = e.pointerType === 'touch'; };
  body.onclick = e=>{ const b = e.target.closest('[data-ex]'); if(b && !b.disabled) expeditionAct(b.dataset.ex, b); };
  expAfterDraw('v2:' + (run.pending ? run.pending.k : 'map')); expTutMoment(run, expView);
}
function expeditionFail(){ showToast(TX('ui.ex-cant'), 'warn'); }
// One change at a time through expeditionUpdate; a refused move (the model's false) leaves the save as it was.
function expeditionDo(fn, x){ const R = BramblewoodRogue, ctx = expeditionCtx(), a = expeditionLoad().run, ok = expeditionUpdate(s=> s.run && !!fn(R, ctx, s.run, s)); if(!ok){ expeditionFail(); return false; }
  const b = expeditionLoad().run; if(a && b && a.id === b.id && b.relics && !b.over){ const t = expGained(a, b, x || {}); if(t){ expTell = t; expDid = [t.icon + ' ' + t.name].concat(t.lines).join(' · '); if(!(t.s || a.pending && a.pending.k === 'shop' && !x.copy) || !expMoves()) expCue(t.cue); } // EXLOOK2: said at once; EXFX1: an activity's scene has its own cues
    const arts = b.relics.filter(id=> !a.relics.includes(id)).length; if(arts || (x && x.o)) expQuestAdd({arts, powers: x && x.o ? 1 : 0}); }
  return true; }
function expeditionStartRun(make){
  const R = BramblewoodRogue, now = Date.now();
  expeditionUpdate(s=>{ if(s.run){ if(!s.run.over) R.abandon(s.run, now); if(!s.run.counted) expeditionCount(s); } s.run = make(R, now); return true; }); // EXPASYNC5L: a left v 4 run counts its XP too
  try{ const sn = loadResumeSnapshot(); if(sn && sn.mode === 'rogue') clearResumeSnapshot(); }catch(e){} // the old run's paused fight goes with it
  expView = 'play'; expSelect = null; expArmyOpen = false;
}
function expeditionAct(a, b){
  const R = BramblewoodRogue, v = b.dataset.v, body = document.getElementById('playSubBody'), live = (()=>{ const r = expeditionLoad().run; return !!r && !r.over; })(), draw = ()=> renderExpeditionSubTab(body);
  const sold = a === 'buy' ? {i: v} : a === 'swap' && expSwap && expSwap.c.buy != null ? {i: expSwap.i} : a === 'selok' && expSelect && expSelect.k === 'trim' ? {trim: expSelect.ids[0]} : a === 'reroll' ? {deal: 1} : null, had = (sold || a === 'merge') && expeditionLoad().run; // EXFX1: what the Shop's own moment needs
  const was = expWas(a, b, v); // EXANIM1: what leaves this page
  if(a !== 'take' && a !== 'buy' && a !== 'swap') expSwap = null;
  if(a === 'take' || a === 'buy'){ const run = expeditionLoad().run, p = run.pending, i = Number(v), it = a === 'buy' ? R.shopView(expeditionCtx(), run).items.find(x=> x.i === i) : {t: 'card', id: p.steps[0].o[i]};
    if(it.t === 'card' && R.swapTargets(expeditionCtx(), run, it.id).length) expSwap = {i, id: it.id, c: a === 'take' ? {pick: i} : {buy: i}};
    else expeditionDo((R2, ctx, r)=> R2.choose(ctx, r, a === 'take' ? {pick: i} : {buy: i}, Date.now()), {boon: it.t === 'boon' ? it.o : null}); }
  else if(a === 'swap'){ const c = expSwap && Object.assign({}, expSwap.c, v ? {card: v} : {}); expSwap = null; if(c) expeditionDo((R2, ctx, r)=> R2.choose(ctx, r, c, Date.now())); }
  else if(a === 'swapcancel'){ expSwap = null; }
  else if(a === 'stop'){ document.querySelectorAll('#playSubBody .ex8-n.sel').forEach(x=>{ if(x !== b) x.classList.remove('sel'); }); const first = expTouch && !b.classList.contains('sel'); if(v === '' || first){ b.classList.toggle('sel', first || !b.classList.contains('sel')); return; } // a first tap tells, the second goes
    if(!expeditionDo((R2, ctx, r)=> R2.choose(ctx, r, R2.isWilds(r) ? {go: Number(v)} : {leave: true, path: Number(v)}, Date.now()))) return draw(); expMapOpen = false; return expWalk(b, draw); }
  else if(a === 'tomap' || a === 'toshop'){ expMapOpen = a === 'tomap'; }
  else if(a === 'boast'){ if(!expeditionUpdate(s=> !!s.run && R.answerBoast(s.run, v === '1'))) return draw(); }
  else if(a === 'legend'){ expLegend(); return; }
  else if(a === 'settings'){ expSettings(draw); return; }
  else if(a === 'twin'){ if(!expeditionDo((R2, ctx, r)=> R2.choose(ctx, r, {twin: v}, Date.now()), {copy: v})) return draw(); }
  else if(a === 'claim'){ expQuestClaim(v); }
  else if(a === 'reroll' || a === 'hold' || a === 'entersys'){ expeditionDo((R2, ctx, r)=> R2.choose(ctx, r, a === 'reroll' ? {reroll: true} : a === 'hold' ? {hold: Number(v)} : {enter: true}, Date.now())); }
  else if(a === 'front'){ expView = 'front'; expSelect = null; }
  else if(a === 'continue'){ expView = 'play'; }
  else if(a === 'army'){ expArmyOpen = !expArmyOpen; }
  else if(a === 'step' || a === 'seed') return expWildAgain(a, Number(v), draw);
  else if(a === 'new' || a === 'wilds'){ const wilds = a === 'wilds'; // EXPASYNC5L: every new run is v 4 (the day's structure, the leaders and cards you have open); the v 2 starter pick and daily are gone
    const go = ()=>{ const seed = Math.floor(Math.random() * 2176782336).toString(36).padStart(7, '0'), day = dungeonDayIndex(), unlocked = expUnlocked(expeditionLoad().meta);
      expeditionStartRun((R2, now)=> R2.newRun(seed, null, now, R2.LOOP_V /* EXLOOP1: the Shop after every fight */, day, {unlocked, ranked: false, mode: wilds ? 'wilds' : 'rivals', step: wilds ? expeditionLoad().meta.n.step : 0 /* the highest open one; the leader page changes it */})); expeditionUpdate(s=>{ R.modeBegin(s.meta, s.run, Date.now()); return true; }); expLeaderSel = 0; expStartSel = []; draw(); expAfter(a, was, v); };
    if(live){ bwConfirm({title: TX('ui.ex-abandon-title'), body: TX('ui.ex-abandon-body'), okLabel: TX('ui.ex-new'), focusCancel: true}).then(ok=>{ if(ok) go(); }); return; } // a run in progress is left behind only after a yes
    go(); return;
  }
  else if(a === 'lsel'){ expLeaderSel = Number(v) | 0; }
  else if(a === 'lead'){ if(!expeditionDo((R2, ctx, run)=> R2.choose(ctx, run, {pick: expLeaderSel}, Date.now()))) return draw(); expStartSel = []; }
  else if(a === 'spick'){ const i = expStartSel.indexOf(v); if(i >= 0) expStartSel.splice(i, 1); else if(expStartSel.length < R.EX.START.PICK) expStartSel.push(v);
    if(expStartSel.length === R.EX.START.PICK){ draw(); const go = document.querySelector('#playSubBody [data-ex="setout"]'); if(go && go.scrollIntoView) go.scrollIntoView({block: 'nearest'}); return expAfter(a, was, v); } } // the 3rd pick brings Set out into view
  else if(a === 'setout'){ const ids = expStartSel.slice(); if(!expeditionDo((R2, ctx, run)=> R2.choose(ctx, run, {cards: ids}, Date.now()))) return draw(); expStartSel = []; }
  else if(a === 'merge'){ if(!expeditionDo((R2, ctx, run)=> R2.choose(ctx, run, {merge: v}, Date.now()))) return draw(); showToast(TX('ui.ex4-merged', {name: (referenceBaseDefs()[v] || {}).name || v}), 'good'); }
  else if(a === 'history' || a === 'tree' || a === 'unlocks' || a === 'profile' || a === 'card'){ expView = a; expSelect = null; }
  else if(a === 'badge'){ const x = BramblewoodExProgress.DATA.achievements.find(y=> y.id === v); if(x) showToast(x.icon + ' ' + _t(x.name) + ': ' + _t(x.desc), 'info'); return; }
  else if(a === 'menu'){ expView = 'front'; homeGo('home'); return; } // EXPASYNC5L: the Expedition's own tree leads back to the Main Menu
  else if(a === 'enter'){ expeditionDo((R2, ctx, run)=> R2.enter(ctx, run, Number(v), Date.now())); }
  else if(a === 'fight'){ const run = expeditionLoad().run, go = ()=>{ const r = startExpeditionFight(); if(r === 'started' || r === 'resumed') return; if(!r) showToast(TX('ui.ex-cant'), 'warn'); draw(); };
    if(run && expIsV4(run) && run.pending && expeditionFightRule(run, null) === 'start'){ if(!document.querySelector('.ex8-coin')) expCoinFlip(run, go); } else go(); return; } // EXLOOK2: the coin, then the match
  else if(a === 'choose'){ let c = null; try{ c = JSON.parse(b.dataset.c); }catch(e){} const q = (expeditionLoad().run || {}).pending, st = q && q.k === 'steps' && q.steps[0]; if(!c || !expeditionDo((R2, ctx, run)=> R2.choose(ctx, run, c, Date.now()), {boon: st && st.t === 'boon' && !c.skip ? st.o[c.pick] : null})) return draw(); expSelect = null; }
  else if(a === 'shape'){ const k = b.dataset.k; expSelect = {need: 1, ids: [], only: k === 'prime', k, c: {pick: Number(v)}, key: 'card'}; }
  else if(a === 'trim'){ expSelect = {need: 1, ids: [], k: 'trim', c: {buy: Number(v)}, key: 'card'}; }
  else if(a === 'mark'){ if(expPick.key !== v) Object.assign(expPick, {key: v, ids: []}); }
  else if(a === 'markcard'){ const run = expeditionLoad().run, need = expNeed(run, expPickNow(run).x.o), k = expPick.ids.indexOf(v); if(k >= 0) expPick.ids = expPick.ids.slice(0, k); else expPick.ids = (need === 1 ? [] : expPick.ids.slice(0, need - 1)).concat(v); }
  else if(a === 'takeopt'){ const run = expeditionLoad().run, {x} = expPickNow(run), ids = expPick.ids.slice(), c = expAnswer(run, x, ids); if(!expeditionDo((R2, ctx, r)=> R2.choose(ctx, r, c, Date.now()), {o: x.o, ids})) return draw(); if(expScene(expTell, draw)) return void (expTell = null); }
  else if(a === 'selcard'){ const i = expSelect.ids.indexOf(v); if(i >= 0) expSelect.ids.splice(i, 1); else if(expSelect.need === 1) expSelect.ids = [v]; else if(expSelect.ids.length < expSelect.need) expSelect.ids.push(v); }
  else if(a === 'selcancel'){ expSelect = null; }
  else if(a === 'selok'){ const s = expSelect, c = Object.assign({}, s.c, {[s.key]: s.key === 'card' ? s.ids[0] : s.ids.slice()}); if(!expeditionDo((R2, ctx, run)=> R2.choose(ctx, run, c, Date.now()))) return draw(); expSelect = null; }
  else if(a === 'claimpick'){ const id = expeditionClaimPick(Number(v)); if(id) showToast(TX('ui.ex-picked', {name: (referenceBaseDefs()[id] || {}).name || id}), 'good'); else expeditionFail(); }
  if(sold && expMoves()) expTell = null; // the till says it, and the page's line; no 2 s curtain between two purchases
  draw(); if(sold) expTillFx(sold, had, expeditionLoad().run); expAfter(a, was, v, had);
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
  if(JSON.stringify(matchDefsOverlay[xid]) !== JSON.stringify(o)){ matchDefsOverlay[xid] = o; invalidateCardDefs(true); }
  return xid; }
function expV4Def(id, run){ const x = expV4Id(id, run); return getCardDefs()[x] || referenceBaseDefs()[id]; } // registered before the defs are read (a first render showed the base card)
function expV4Tile(id, run, attrs, sel){ const d = expV4Def(id, run); if(!d) return ''; return `<button type="button" class="ex-offer${sel ? ' sel' : ''}" ${attrs} aria-pressed="${!!sel}">${cardTileHTML(d, {inPlay: true})}</button>`; }
const EXP_TWIST_ICON = {sunlit: '☀️', moonlit: '🌙', highWater: '🌊', mendingGround: '💚', raptorRoost: '🦅', nettles: '🌿', bounty: '💰', plenty: '🎴', bargains: '🏷️', vanguard: '🃏'};
// EXART1-2 (EXLOOK2): the day's twist hangs as a banner, one colour a twist
const EXP_TWIST_COLOR = {sunlit: '#d9a22b', moonlit: '#5a6fb0', highWater: '#2f8a9c', mendingGround: '#5f8f4a', raptorRoost: '#8a6a48', nettles: '#4f7a35', bounty: '#b07a20', plenty: '#a0522d', bargains: '#7a5a9a', vanguard: '#a33b2f'};
function expTwistInfo(id){ const fx = BramblewoodRogue.TWISTS[id] || {}; return {icon: EXP_TWIST_ICON[id] || '🧭', name: TX('ui.ex-op-' + id), lines: expFxLines(fx)}; }
function expChangesIn(){ const t = new Date(), ms = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1) - t; return TX('ui.ex4-changes', {h: Math.floor(ms / 36e5), m: Math.floor(ms % 36e5 / 6e4)}); }
function expHearts(n){ const max = BramblewoodRogue.EX.HEARTS, g = expLook('ex-heart'); return `<span class="ex4-hearts" role="img" aria-label="${escapeAttr(TX('ui.ex4-hearts-aria', {n, max}))}">${g.repeat(Math.max(0, n))}<span class="ex5-spent">${g.repeat(Math.max(0, max - n))}</span></span>`; }
const expS = n=> n === 1 ? '' : 's'; // the English plural ({s}); the packs leave it out
function expResultText(over, wins, mode){ if(mode === 'wilds') return (over === 'cleared' ? TX('ui.ex-end-cleared') : over === 'left' ? TX('ui.ex-end-left') : TX('ui.exm-fell')); return over === 'cleared' ? TX('ui.ex4-res-won', {n: wins}) : over === 'left' ? TX('ui.ex4-res-left', {n: wins, s: expS(wins)}) : TX('ui.ex4-res-fell', {n: wins, s: expS(wins)}); }
// 2026-12-25 (EXPASYNC5L-2): the worn win tally, ten marks (the wins drawn in full)
function expTallyHTML(wins){ const g = expLook('ex-tally'), max = BramblewoodRogue.EX.WIN; return `<span class="ex5-tally" aria-hidden="true">${g.repeat(Math.min(max, wins))}<span class="ex5-spent">${g.repeat(Math.max(0, max - wins))}</span></span>`; }
function expLevelHTML(p, tap){ const L = BramblewoodExProgress.levelOf(p.xp), pct = L.need ? Math.round(100 * L.into / L.need) : 100;
  const tag = tap ? 'button' : 'div'; // 2026-12-25 (EXPASYNC5L-2): on the home the bar itself opens the Trail Tree (owner 12-24 17:09: no button but Start a run)
  return `<${tag} class="ex4-lv${tap ? ` ex5-tap" type="button" data-ex="tree" aria-label="${escapeAttr(TX('ui.ex5-tree') + ': ' + TX('ui.ex5-lv', {n: L.level}))}` : ''}"><b><span class="ex5-frame" aria-hidden="true">${escapeHtml(expLook('ex-badge-frame'))}</span> ${escapeHtml(TX('ui.ex5-lv', {n: L.level}))}</b><span class="ex4-bar" role="img" aria-label="${escapeAttr(TX('ui.res3-lt-xp', {into: L.into, need: L.need}))}"><i style="width:${pct}%"></i></span><small>${escapeHtml(TX('ui.res3-lt-xp', {into: L.into, need: L.need}))}</small></${tag}>`; }
function expRecHTML(r, big, tap){ const defs = referenceBaseDefs(), lead = r.leader && defs[r.leader], tag = tap ? 'button' : 'div';
  return `<${tag} class="ex4-rec${big ? ' big' : ''}"${tap ? ` type="button"${tap} aria-label="${escapeAttr(TX('ui.ex4-history') + ': ' + expResultText(r.over, r.wins, r.mode))}"` : ''}>${lead ? expThumb(r.leader, defs, {pop: expV4Id(r.leader)}) : ''}<span><b>${expSpans((r.mode === 'wilds' ? [TX('ui.exm-wilds')] : []).concat(expResultText(r.over, r.wins, r.mode)))}</b><small>${escapeHtml(TX('ui.ex4-wld', {w: r.wins, l: r.losses, d: r.draws}))}${r.twist ? ' · ' + escapeHtml(expTwistInfo(r.twist).icon + ' ' + expTwistInfo(r.twist).name) : ''}</small></span><em>${escapeHtml(TX('ui.rel3-xp', {n: r.xp}))}</em></${tag}>`; }
function expV4HomeHTML(st){
  const R = BramblewoodRogue, run = st.run, live = !!run && !run.over, day = dungeonDayIndex(), p = expProgressLoad(st.meta), tw = expTwistInfo(R.dayOf(day).twist);
  const fresh = p.freshDay < day, last = p.hist[0];
  const late = live && run.v === R.ROUND_V && !R.onDay(run, day), best = st.meta.best && st.meta.best.d === day ? st.meta.best.w : null;
  return expHeadHTML('front') + `<div class="ex-hero"><h2>${escapeHtml(TX('ui.ex-title'))}</h2></div>
    <div class="ex8-twist" style="--tw:${EXP_TWIST_COLOR[R.dayOf(day).twist] || '#7a5a9a'}"><i aria-hidden="true">${tw.icon}</i><span><b>${escapeHtml(tw.name)}</b><small>${escapeHtml(tw.lines.join(' · '))}</small><em>${escapeHtml(expChangesIn())}</em></span></div>
    <div class="panel ex-center ex4-home">${late ? `<p class="ex8-late">${escapeHtml(TX('ui.exl-late'))}</p>` : ''}${expQuestsHTML(p)}
    ${best != null ? `<p class="ex4-fresh">🏆 ${escapeHtml(TX('ui.exl-best', {n: best}))}</p>` : ''}${fresh ? `<p class="ex4-fresh on">${escapeHtml(TX('ui.ex4-fresh-on'))}</p>` : ''}${last ? expRecHTML(last, true, ' data-ex="history"') : ''}${expLevelHTML(p, true)}
    ${live || st.meta.n.runs || p.n.runs ? expModesHTML(live ? run : null) /* EXMODES: a first run goes straight in, as ever */
      : `<button type="button" class="btn primary big ex8-foot" data-ex="new">${escapeHtml(TX('ui.ex4-start'))}</button>`}</div>`;
}
function expStatsHTML(p){ return `<p class="ex-chips"><span class="ex-chip">🏁 ${escapeHtml(TX('ui.ex4-runs', {n: p.n.finished, s: expS(p.n.finished)}))}</span><span class="ex-chip">👑 ${escapeHtml(TX('ui.ex-clears', {n: p.n.clears}))}</span><span class="ex-chip">🏆 ${escapeHtml(TX('ui.ex4-best', {n: p.n.bestWins, s: expS(p.n.bestWins)}))}</span></p>`; }
function expHistoryHTML(st){
  const p = expProgressLoad(st.meta), hist = p.hist, top = Math.max(BramblewoodRogue.EX.WIN, ...hist.map(r=> r.wins));
  const strip = hist.length ? `<div class="ex4-sky" role="img" aria-label="${escapeAttr(TX('ui.ex4-sky-aria', {n: hist.length}))}">${hist.slice().reverse().map(r=> `<i class="${r.cleared ? 'won' : ''}" style="height:${Math.max(6, Math.round(100 * r.wins / top))}%" title="${escapeAttr(expResultText(r.over, r.wins, r.mode))}"></i>`).join('')}</div>` : '';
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
  return expHeadHTML('leader', TX('ui.ex4-leader-title')) + (R.isWilds(run) ? expWildStartHTML(run, st) : '<div class="ex-hero"></div>') + `
    <div class="panel ex-center"><div class="ex4-leads">${cols}</div>
    ${R.isWilds(run) ? (a=> `<div class="ex8-prize">${expSeal(a)}<span>${escapeHtml(a.name)}${expArtLines(a.lines)}</span></div>`)(expRelicInfo(R.WILDS.GIFT[lid])) /* EXMODES: the artefact the leader sets out with */ : ''}
    <p class="ex-sub">${escapeHtml(TX('ui.ex4-comes', {name}))}</p><div class="ex-thumbs ex4-base">${Object.keys(base).sort().map(id=> expThumb(id, defs, {n: base[id], pop: expV4Id(id, run)})).join('')}</div>
    <button type="button" class="btn primary big ex8-foot" data-ex="lead">${escapeHtml(TX('ui.ex4-lead-with', {name}))}</button></div>`;
}
function expV4StartHTML(run){
  const R = BramblewoodRogue, defs = referenceBaseDefs(), o = run.pending.o, need = R.EX.START.PICK; expStartSel = expStartSel.filter(id=> o.includes(id));
  const left = need - expStartSel.length;
  return expHeadHTML('start') + `<div class="panel ex-center"><h2>${escapeHtml(TX('ui.ex4-start-title', {n: need}))}</h2>
    <div class="ex-thumbs ex4-base">${Object.keys(run.army).sort().map(id=> expThumb(id, defs, {n: run.army[id], pop: expV4Id(id, run)})).join('')}</div>
    <div class="ex-offers">${o.map(id=> expV4Tile(id, run, `data-ex="spick" data-v="${escapeAttr(id)}" aria-label="${escapeAttr((defs[id] || {}).name || id)}"`, expStartSel.includes(id))).join('')}</div>
    <button type="button" class="btn primary big ex8-foot" data-ex="setout" ${left ? 'disabled' : ''}>${escapeHtml(left ? TX('ui.ex4-more', {n: left}) : TX('ui.ex4-setout'))}</button></div>`;
}
const expMissionN = M=> M.n != null ? M.n : M.fight ? (M.fight.max != null ? M.fight.max : M.fight.min) : 0;
function expMissionHTML(run, m){ const R = BramblewoodRogue, M = R.missionOf(run, m.id); if(!M) return '';
  const shells = R.isLoop(run) ? R.EX.L5.MISSION : R.EX.MISSION.SHELLS;
  const n = expMissionN(M), got = M.sum ? Math.min(n, m.got | 0) : M.state === 'arts' ? run.relics.length : M.state === 'army' ? R.armySize(run) : M.state === 'shells' ? run.shells : null;
  const pay = M.p ? '🏺' : '🐚' + shells, text = TX('ui.ex4-m-' + m.id, {n});
  return `<span class="ex4-ms${M.p ? ' p' : ''}" title="${escapeAttr(M.p ? TX('ui.ex4-m-pays-art') : TX('ui.ex4-m-pays-shells', {n: shells}))}"><span>${escapeHtml(text)}</span>${got != null ? `<b>${Math.min(got, n)}/${n}</b>` : ''}<i aria-hidden="true">${pay}</i></span>`; }
function expV4HudHTML(run){
  const R = BramblewoodRogue, n = R.armySize(run), tw = expTwistInfo(run.twist);
  const wild = R.isWilds(run); // EXMODES: the Wilds show the carried Health and the act in place of hearts and wins
  return `<div class="ex-hud ex4-hud">
    ${wild ? `<span class="ex-pill" data-k="hp" role="img" aria-label="${escapeAttr(TX('ui.ex-hp-aria', {hp: run.hp, max: run.maxHp}))}">🌿 <b>${run.hp}</b> / ${run.maxHp}</span><span class="ex-pill">👑 ${escapeHtml(TX('ui.ex-act', {n: run.act}))}</span>` : `<span class="ex-pill" data-k="hearts">${expHearts(run.hearts)}</span>
    <span class="ex-pill" data-k="wins" role="img" aria-label="${escapeAttr(TX('ui.ex4-wins-aria', {n: run.wins, max: R.EX.WIN}))}">🏆 <b>${run.wins}</b>/${R.EX.WIN}</span>`}
    <span class="ex-pill" data-k="shells" role="img" aria-label="${escapeAttr(TX('ui.ex-shells-aria', {n: run.shells}))}">🐚 ${run.shells}</span>
    ${wild ? '' : `<span class="ex-pill ex-bramble" data-k="hp" role="img" aria-label="${escapeAttr(TX('ui.exs-bramble', {n: expBramble(run)}))}" title="${escapeAttr(TX('ui.exs-bramble', {n: expBramble(run)}))}">🌿 ${expBramble(run)}</span>`}
    <button type="button" class="ex-pill ex7-army" data-k="army" data-ex="army" aria-expanded="${expArmyOpen}" aria-label="${escapeAttr(TX('ui.ex-army-aria2', {n, arts: run.relics.length}))}">🃏 ${n}<span> · 🏺 ${run.relics.length}</span></button>${expSetBtn()}</div>
    ${expArmyOpen ? `<div class="ex-army panel"><div class="ex7-drawer"><span class="ex-act">${tw.icon} <b>${escapeHtml(tw.name)}</b> · ${expSpans(wild ? [TX('ui.exm-step', {n: run.step}), TX('ui.exm-seed', {seed: run.seed})] : [TX('ui.ex4-round', {n: run.round})])}</span>${expMeBtnHTML()}</div>
    ${run.missions.length ? `<div class="ex4-mss" aria-label="${escapeAttr(TX('ui.ex4-missions'))}">${run.missions.map(m=> expMissionHTML(run, m)).join('')}</div>` : ''}${expKitHTML(run)}${expV4ArmyHTML(run)}</div>` : ''}`;
}
// The army with Merge (a copy onto its twin, +1/+1, at any stop above the floor).
function expV4ArmyHTML(run){ const R = BramblewoodRogue, defs = referenceBaseDefs(), stop = run.pending && run.pending.k !== 'fight' && run.pending.k !== 'leader' && run.pending.k !== 'start';
  const can = id=> stop && run.army[id] >= 2 && R.armySize(run) > run.floor && ((run.patches[id] || {}).merged | 0) < R.mergeMax(run);
  return `<div class="ex-thumbs">${Object.keys(run.army).sort().map(id=> can(id) ? `<span class="ex4-mg">${expThumb(id, defs, {n: run.army[id], pop: expV4Id(id, run)})}<button type="button" class="btn small" data-ex="merge" data-v="${escapeAttr(id)}" aria-label="${escapeAttr(TX('ui.ex4-merge-aria', {name: (defs[id] || {}).name || id}))}">${escapeHtml(TX('ui.ex4-merge'))}</button></span>` : expThumb(id, defs, {n: run.army[id], pop: expV4Id(id, run)})).join('')}</div>`; }
const expBossNode = p=>{ const m = p.foe && CONQUEST_MAPS.find(x=> x.id === p.foe.id); return (m && (m.nodes || []).find(x=> x.key === p.foe.node)) || null; };
function expBossName(p){ const n = expBossNode(p); return n ? n.name : TX('ui.ex-k-boss'); }
// EXLOOK2 (2026-12-30): the day's boss steps out of the dark on its page: its leader's picture, or its crown
function expBossFace(p){ let id = null; try{ id = leadersShownFor(expBossNode(p), p.foe.id)[0]; }catch(e){} const d = id && getCardDefs()[id]; return `<i class="ex8-boss" aria-hidden="true"${d && d.art ? ` style="background-image:url('${escapeAttr(d.art)}')"` : ''}>${d && d.art ? '' : '👑'}</i>`; }
function expV4FightHTML(run){
  const R = BramblewoodRogue, p = run.pending, boss = p.kind === 'boss', rule = expeditionFightRule(run, loadResumeSnapshot()), defs = referenceBaseDefs(), f = p.foe || {};
  const wild = R.isWilds(run), fightBtn = `<button type="button" class="btn primary big ex8-foot" data-ex="fight">${escapeHtml(rule === 'resume' ? TX('ui.ex-resume') : rule === 'lost' ? TX('ui.ex-continue') : TX('ui.pro-fight'))}</button>${rule === 'lost' ? `<p class="ex-sub">${escapeHtml(TX(wild ? 'ui.ex-cutshort' : 'ui.ex4-cutshort'))}</p>` : ''}`, btn = rule === 'start' ? expBoastFootHTML(run, fightBtn) : fightBtn, boast = rule === 'start' ? expBoastHTML(run) : '', named = boast && p.boast.a == null ? p.boast.id : null; // BOAST1 (2027-01-02)
  if(wild) return expWildFightHTML(run, btn);
  const prize = R.isLoop(run) ? `<div class="ex8-prize"><i style="background-image:${escapeAttr(expStopPic(run.sys))}" aria-hidden="true"></i><span>${escapeHtml(TX('ui.exl-claim', {name: expKindText(run.sys)}))}<small>${escapeHtml(TX('ui.exl-d-' + run.sys))}</small></span></div>` : ''; // EXLOOK2: the power this fight is for
  if(boss) return `<div class="panel ex-center"><div class="ex-hero">${expBossFace(p)}<h2><span aria-hidden="true">👑</span> ${escapeHtml(expBossName(p))}</h2></div>${boast}<p class="ex-sub">${escapeHtml(R.EX.BOSS.COUNTS ? TX('ui.ex4-boss-counts') : TX('ui.ex4-boss-free'))}</p>
    <div class="ex-list ex4-goals"><p class="ex-kit-h">${escapeHtml(TX('ui.ex4-goals'))}</p>${(p.goals || []).map(g=>{ const G = R.GOALS[g] || {}; return `<div class="ex-line"><i aria-hidden="true">🎯</i><span><b>${escapeHtml(TX('ui.ex4-g-' + g, {min: G.min, max: G.max}))}</b><span class="ex-s">${escapeHtml(TX('ui.ex4-g-pays'))}</span></span></div>`; }).join('')}</div>${prize}${btn}</div>`;
  const ids = Object.keys(f.army || {}).sort(), lead = f.leader && defs[f.leader];
  return `<div class="panel ex-center"><div class="ex-hero${boast ? ' exb-near' : ' tall'}"><h2>${escapeHtml(expFoeName(f))}</h2></div>
    <div class="ex4-vs">${lead ? expThumb(f.leader, defs, {pop: expV4Id(f.leader, expV4Side(f, p.r), '~exf')}) : ''}<span>${escapeHtml(TX('ui.ex4-their-record', {w: f.wins | 0, l: f.losses | 0}))}${Number.isFinite(f.hearts) ? ' · ' : ''}</span>${Number.isFinite(f.hearts) ? expHearts(f.hearts) : ''}</div>${boast}
    ${expSkyHTML(p.sky)}${prize}${ids.length ? `<div class="ex-thumbs ex4-foe">${ids.map(id=> expThumb(id, defs, {n: f.army[id], sel: id === named, pop: expV4Id(id, expV4Side(f, p.r), '~exf')})).join('')}</div>` : ''}
    ${R.healsNext(run) ? `<p class="ex-sub">${escapeHtml(TX('ui.exs-heart-next'))}</p>` : ''}${btn}</div>`;
}
function expV4LastHTML(run){ const e = [...run.log].reverse().find(x=> typeof x === 'string' || (x && x.fight)), c = typeof e === 'string' ? e : e && e.fight; if(!c) return '';
  return `<p class="ex4-last ${c}">${escapeHtml(TX('ui.ex4-last-' + c))}${run.healed ? ` <span>${escapeHtml(TX('ui.exs-heart-back'))}</span>` : ''}</p>`; }
function expV4EndOfferHTML(run){ const R = BramblewoodRogue;
  return `<div class="panel ex-center"><div class="ex-hero tall ex4-tenwins"><p class="ex4-big">${run.wins}</p>${expTallyHTML(run.wins)}<h2 class="ex5-stamp">${escapeHtml(TX('ui.ex4-ten', {n: R.EX.WIN}))}</h2><p>${escapeHtml(TX('ui.exs-ten-d') /* CRIT3-10: Endless can't lose the clear */)}</p></div>
    <button type="button" class="btn primary big" data-ex="choose" ${expC({pick: 'rest'})}>${escapeHtml(TX('ui.ex4-rest-here'))}</button><button type="button" class="btn" data-ex="choose" ${expC({pick: 'endless'})}>${escapeHtml(TX('ui.ex4-endless'))}</button></div>`; }
function expV4EndHTML(run, st){
  const R = BramblewoodRogue, g = expProgOf(run), defs = referenceBaseDefs(), title = run.over === 'cleared' ? TX('ui.ex-end-cleared') : run.over === 'left' ? TX('ui.ex-end-left') : TX('ui.ex4-end-fell');
  const chip = (to, html, tip)=> `<button type="button" class="ex-chip on" data-ex="${to}"${tip ? ` title="${escapeAttr(tip)}"` : ''}>${html}</button>`;
  const gotLead = g && g.leaders.length ? g.leaders.map(id=> chip('unlocks', '🔓 ' + escapeHtml((defs[id] || {}).name || id))).join('') : '';
  const tree = BramblewoodExProgress.treeView(expProgressLoad(st.meta), dungeonDayIndex()), next = tree.trunk.find(x=> !x.done);
  const ach = g && g.ach.length ? g.ach.map(id=> (BramblewoodExProgress.DATA.achievements.find(a=> a.id === id) || {})).filter(a=> a.id).map(a=> chip('profile', escapeHtml(a.icon + ' ' + _t(a.name)), _t(a.desc || ''))).join('') : '';
  const lv = g ? `<p class="ex4-xpline"><b>${escapeHtml(TX('ui.rel3-xp', {n: g.xp}))}</b>${g.fresh ? ` <span class="ex-chip on">${escapeHtml(TX('ui.ex4-fresh-tag'))}</span>` : ''}</p><p class="ex-sub">${escapeHtml(g.to > g.from ? TX('ui.ex4-level-up', {a: g.from, b: g.to}) : TX('ui.res3-lt-level', {n: g.to}))}</p>` : '';
  const more = g ? (g.bundles.length ? chip('unlocks', '✨ ' + escapeHtml(TX('ui.ex4-new-cards', {n: g.bundles.length, s: expS(g.bundles.length)}))) : '') + (g.items ? chip('profile', '✨ ' + escapeHtml(TX('ui.ex4-new-looks', {n: g.items, s: expS(g.items)}))) : '') : '';
  const wild = R.isWilds(run), opened = wild && run.over === 'cleared' && st.meta.n.step === run.step + 1 ? st.meta.n.step : 0;
  return expHeadHTML('end') + `<div class="panel ex-center ex4-end"><p class="ex4-big">${run.wins}</p><p class="ex4-big-l">${escapeHtml(wild ? TX('ui.exm-fights') : TX('ui.ex4-wins-of', {max: R.EX.WIN}))}</p><h2 class="ex5-stamp"><span aria-hidden="true">${escapeHtml(expLook('ex-stamp'))}</span> ${escapeHtml(wild && run.over === 'fell' ? TX('ui.exm-fell') : title)}</h2>${wild ? '' : expTallyHTML(run.wins)}
    ${wild ? `<p class="ex-sub">${expModeStop(R.stopKey(run))} · ${expSpans([TX('ui.exm-step', {n: run.step}), TX('ui.exm-seed', {seed: run.seed})])}</p>${opened ? `<p class="ex4-fresh on">🔓 ${expSpans([TX('ui.exm-step', {n: opened}), expStepText(opened)])}</p>` : ''}` : `<p class="ex-sub">${escapeHtml(TX('ui.ex4-wld', {w: run.wins, l: run.losses, d: run.draws}))} · ${escapeHtml(TX('ui.ex4-goals-n', {n: run.boss ? run.boss.met.length : 0, max: R.EX.BOSS.GOALS}))} · ${escapeHtml(TX('ui.ex4-missions-n', {n: run.mdone}))}</p>`}
    ${expEndArmyHTML(run)}${run.rank ? `<div class="rank2-res">${rankOutHTML(rankRunOut(run))}</div>` : ''}${lv}${expNextLeaderHTML(st)}<button type="button" class="btn ex4-marks" data-ex="tree">🌳 ${tree.marks} ${escapeHtml(next ? TX('ui.ex5-next', {n: next.at - tree.marks}) : TX('ui.ex5-full'))}</button>${gotLead || ach || more ? `<p class="ex-chips">${gotLead}${ach}${more}</p>` : ''}
    <button type="button" class="btn primary big ex8-foot" data-ex="${wild ? 'wilds' : 'new'}">${escapeHtml(TX('ui.ex4-start'))}</button><div class="ex-row"><button type="button" class="btn" data-ex="front">${escapeHtml(TX('ui.ex4-home'))}</button><button type="button" class="btn" data-ex="history">${escapeHtml(TX('ui.ex4-history'))}</button></div></div>${expWeekPickHTML(st.meta)}`;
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
function expItemRow(icon, name, sub, done, extra){ return `<div class="ex5-row${done ? ' done' : ''}${extra || ''}">${/^<i/.test(icon) ? icon : `<i aria-hidden="true">${escapeHtml(icon)}</i>`}<span><b>${escapeHtml(name)}</b><small>${escapeHtml(sub)}</small></span><em>${done ? '✓' : ''}</em></div>`; }
const expBarHTML = (have, need)=> `<span class="ex4-bar" role="img" aria-label="${have}/${need}"><i style="width:${Math.min(100, Math.round(100 * have / Math.max(1, need)))}%"></i></span>`;
function expTreeHTML(st){
  const P = BramblewoodExProgress, day = dungeonDayIndex(), t = P.treeView(expProgressLoad(st.meta), day), at = new Date(day * 864e5);
  const left = new Date(Date.UTC(at.getUTCFullYear(), at.getUTCMonth() + 1, 0)).getUTCDate() - at.getUTCDate() + 1, next = t.trunk.find(n=> !n.done);
  const pay = (item, xp)=> item ? {icon: cos2Art(item) || (COS.item(item) || {}).glyph || '🎁', name: expItemName(item), sub: TX(COS2_CAT_TX[COS.item(item).category]) + ' · +' + xp + ' XP'} : {icon: '✨', name: TX('ui.rel3-xp', {n: xp}), sub: ''};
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
    + `<div class="panel">${expLevelHTML(p)}${coming.length ? `<p class="ex-kit-h">${escapeHtml(TX('ui.ex5-coming'))}</p>${coming.map(it=>{ const c = COS.item(it.id); return c ? expItemRow(cos2Art(it.id) || c.glyph, _t(c.name), TX('ui.ex5-lv', {n: it.source.level}) + ' · ' + TX(COS2_CAT_TX[c.category]), false) : ''; }).join('')}` : ''}</div>
    <div class="panel"><h2>${escapeHtml(TX('ui.ex5-leaders'))}</h2><div class="ex5-grid">${leaders}</div></div>
    <div class="panel"><h2>${escapeHtml(TX('ui.ex5-cards'))}</h2><div class="ex5-grid">${bundles}</div></div>`;
}
function renderExpedition4(body, st){
  const R = BramblewoodRogue, run = st.run, v4 = expIsV4(run), live = v4 && !run.over; let html, hud = '', scr;
  expCosSync(); expQuestSay(); // 2026-12-25 (EXPASYNC5L-2)
  const did = expDid; expDid = '';
  if(expView === 'profile' || expView === 'card'){ html = expProfileHTML(st, expView); scr = expView; }
  else if(expView === 'history'){ html = expHistoryHTML(st); scr = 'history'; }
  else if(expView === 'tree'){ html = expTreeHTML(st); scr = 'tree'; }
  else if(expView === 'unlocks'){ html = expUnlocksHTML(st); scr = 'unlocks'; }
  else if(expView === 'play' && v4 && run.over){ html = expV4EndHTML(run, st); scr = 'end'; }
  else if(expView === 'play' && live){ const p = run.pending; scr = p.k === 'end' ? 'ten' : p.k;
    if(p.k === 'fight' && p.kind === 'fight' && !p.foe && expeditionV4Foe(run.id)) return renderExpedition4(body, expeditionLoad());
    if(R.boastDue(run) && expBoastAsk(run)) return renderExpedition4(body, expeditionLoad());
    const map = p.k === 'way' || p.k === 'map' || (p.k === 'shop' && expMapOpen && !run.twin); if(map) scr = 'way'; if(p.k !== 'leader' && p.k !== 'start') hud = expV4HudHTML(run);
    html = run.twin ? expTwinHTML(run) : map ? expPathHTML(run) : expSelect ? expSelectHTML(run, referenceBaseDefs()) : p.k === 'leader' ? expV4LeaderHTML(run, st) : p.k === 'start' ? expV4StartHTML(run) : p.k === 'fight' ? expV4FightHTML(run)
      : p.k === 'event' ? expEventHTML(run) : p.k === 'end' ? expV4EndOfferHTML(run) : expSwap ? expSwapHTML(run) : p.k === 'shop' && R.isLoop(run) ? expShopViewHTML(run) : (p.k === 'steps' ? expV4LastHTML(run) + (R.isLoop(run) && p.steps[0].t === 'card' ? expRewardHTML(run) : expStepHTML(run, referenceBaseDefs())) : p.k === 'camp' ? expPowerHTML(run) : p.k === 'shop' ? expShopHTML(run, referenceBaseDefs()) : expPowerHTML(run)); }
  else { html = expV4HomeHTML(st); scr = 'front'; }
  expSceneSet(scr === 'act' ? run.pending.a : scr === 'fight' && run.pending.kind === 'boss' ? 'boss' : scr === 'end' && run.over === 'cleared' ? 'won' : scr);
  body.innerHTML = `<div class="ex ex4 ${live && expView === 'play' ? 'ex-run' : ''}" data-screen="${scr}">${hud}${did && live ? `<p class="ex4-did" role="status">${escapeHtml(did)}</p>` : ''}${html}</div>`;
  const wear = body.querySelector('#cos2Inline'); if(wear){ wear.addEventListener('click', cos2WardrobeClick); wear.addEventListener('change', cos2WardrobeChange); cos2RenderWardrobe(); }
  body.onpointerdown = e=>{ expTouch = e.pointerType === 'touch'; };
  body.onclick = e=>{ const b = e.target.closest('[data-ex]'); if(b && !b.disabled) expeditionAct(b.dataset.ex, b); };
  expAfterDraw(scr === 'act' ? 'act:' + run.pending.a : scr === 'fight' && run.pending.kind === 'boss' ? 'boss' : scr === 'end' && run.over === 'cleared' ? 'won' : scr); if(hud) expHudFx(run); expTutMoment4(run, scr);
}
// The run's tutorial (the Traveller, one tap a line, once each; spec 9's dock): the home, the leader, the start, the first match, the first pick, an activity, the boss, the end.
function expTutMoment4(run, scr){
  if(typeof playDialogue !== 'function' || expTutLoad().off || ['history', 'tree', 'unlocks', 'profile', 'card'].includes(expView)) return;
  const seen = expTutLoad().seen, k = {front: seen['7'] ? 'tree' : '1', leader: '2', start: '3', way: 'way', fight: run && run.pending && run.pending.kind === 'boss' ? '4' : '5', steps: run && run.pending && run.pending.steps && run.pending.steps[0].t === 'card' ? '6' : null, end: '7', camp: 'camp', shop: 'shop', act: seen.event && run && run.pending ? run.pending.a : 'event'}[scr], wk = run && !run.over && BramblewoodRogue.isWilds(run) ? {way: 'wmap', fight: 'wfight', camp: null, event: null}[scr] : undefined; // EXRULES1 (2026-12-25): after the Merge line, each activity's own tip on its first visit; after a first run, the Trail Tree tip on the home
  const say = wk !== undefined ? wk : k; if(say) expTutPlay(say, {hl: say === '5' || say === 'wfight'}); // EXMODES: the Wilds' own two lines in place of the hearts' ones
}
// EXLUPUS1 (2027-01-01): a match's sky, one line: its sign, its name, what it does to both sides. On the map a wheel turns to it once a match; the map's rows show the skies ahead.
const EXP_SKY = {clear: '☁️', rain: '🌧️', hail: '🌨️', sun: '☀️', moon: '🌕', tide: '🌊', spring: '🌱', frost: '❄️'};
const expSkyText = (k, name)=> TX('ui.fk-sky' + k[0].toUpperCase() + k.slice(1) + (name ? '-name' : '')); // the words the match's own field card uses
const expSkyHTML = (k, head)=> !EXP_SKY[k] ? '' : `<p class="ex-sky"><i aria-hidden="true">${EXP_SKY[k]}</i><span>${head ? `<small>${escapeHtml(TX('ui.sky-next'))}</small> ` : ''}<b>${escapeHtml(expSkyText(k, 1))}</b> <span>${escapeHtml(expSkyText(k))}</span></span></p>`;
let expWheelSeen = '';
function expWheelHTML(run, k){ if(!EXP_SKY[k]) return ''; const ks = Object.keys(EXP_SKY), at = [run.id, BramblewoodRogue.fightRound(run)].join(':'), turn = at !== expWheelSeen && expMoves(); expWheelSeen = at; if(turn) [0, 90, 180, 280, 400, 560, 760].forEach((ms, i)=> setTimeout(()=> expCue('exTally', i), ms));
  return `<span class="ex-wheelbox"><div class="ex-wheel${turn ? ' turn' : ''}" style="--to:${-45 * ks.indexOf(k)}deg" aria-hidden="true">${ks.map((x, i)=> `<i style="--a:${45 * i}deg">${EXP_SKY[x]}</i>`).join('')}</div></span>`; }
// EXLOOK2:BEGIN (2026-12-30, owner 12-27 21:45 A7, A10, A11, A12; docs/design/exlook2-2026-12-30.md): the path map, the coin flip, the fanfare, the fades, the settings, the day's quests.
let expMapOpen = false, expTouch = false, expLastScr = '', expTell = null, expLegendT = 0;
const expCue = (n, ...a)=>{ try{ if(SoundKit[n]) SoundKit[n](...a); }catch(e){} };
const EXP_CUES = {way: 'mapOpen', shop: 'merchantBell', act: 'nodeUnlock', camp: 'fireIgnite', boss: 'bossSting', won: 'achievement', end: 'nightSwell'}; // the game's own cues (SoundKit), one as a page opens
const expPortrait = k=>{ const d = referenceBaseDefs()[k]; return d && d.art ? `url('${d.art}')` : 'none'; };
const expStopPic = k=> ({lab: expSceneUrl('lab'), altar: expSceneUrl('altar'), temple: expSceneUrl('temple')})[k] || expPortrait(EXP_HOST[k]);
// The map's units are u (--exu), so its circles, plates and lines keep their places at every size: a level is 14.5 u high, a circle 7, its plate ends 5 under the middle.
// Lines leave from a circle's top and arrive under the next one's plate, so none crosses a name.
function expPathHTML(run){
  const R = BramblewoodRogue, wild = R.isWilds(run), lv = wild ? expWildRows(run) : [{x: [50], you: true}], H = wild ? 13 : 14.5;
  if(!wild) R.mapView(run, 2).forEach(r=>{ if(r.boss) lv.push({x: [50], ways: ['boss'], now: r.now}); lv.push(Object.assign({x: r.ways.length > 2 ? [17, 50, 83] : [27, 73], go: r.now ? r.ways.map((w, i)=> i) : null}, r)); });
  const high = lv.length * H + 1, Y = i=> high - (i * H + 7.5); let lines = '', nodes = '';
  lv.forEach((b, i)=>{ const a = lv[i - 1]; if(i) a.x.forEach((x1, k1)=> b.x.forEach((x2, k2)=>{ if(b.x.length === 3 && a.x.length === 3 && b.near && Math.abs(k1 - k2) > 1 && !(a.at === k1 && b.go.includes(k2))) return; // EXMODES: on the Wilds a stop leads to its neighbours
        const y1 = Y(i - 1) - 3.9, y2 = Y(i) + (wild ? 5.9 : 5.3), m = (y1 + y2) / 2, on = b.near ? a.at === k1 && (b.at === k2 || (b.go || []).includes(k2)) : b.now; lines += `<path class="${on ? 'now' : ''}" d="M${x1} ${y1}C${x1} ${m} ${x2} ${m} ${x2} ${y2}"/>`; }));
    if(b.sky) nodes += `<i class="ex-skyrow" style="--y:${Y(i)}" title="${escapeAttr(expSkyText(b.sky, 1) + ': ' + expSkyText(b.sky))}" aria-hidden="true">${EXP_SKY[b.sky]}</i>`;
    b.x.forEach((x, k)=>{ const kind = b.you ? '' : b.ways[k], boss = kind === 'boss', here = b.you || (b.here && b.at === k), who = boss && b.boss && b.boss.lead, name = here ? TX('ui.nv-vs-you') : who ? expFoeName({wild: who}) : expKindText(kind), say = b.you ? '' : who ? TX('ui.c11-' + b.boss.rule) : expStopSay(kind), go = !!b.go && b.go.includes(k), at = `left:${x}%;--y:${Y(i)}`, bare = !here && !who && (boss || !EXP_HOST[kind === 'peddler' ? 'shop' : kind]);
      const pic = `<i style="background-image:${escapeAttr(here ? expPortrait(run.leader) : bare ? 'none' : who ? expPortrait(who) : expStopPic(kind === 'peddler' ? 'shop' : kind))}" aria-hidden="true">${bare ? EXP_ICON[kind] : ''}</i><b>${escapeHtml(name)}</b>`;
      nodes += here ? `<span class="ex8-n you" style="${at}">${pic}</span>` : `<button type="button" class="ex8-n${i < 2 ? ' low' : ''}${boss ? ' boss' : ''}${go ? ' go' : ''}${b.near && b.at === k ? ' went' : ''}${x < 40 ? ' l' : x > 60 ? ' r' : ''}" style="${at}" data-ex="stop" data-v="${go ? b.lane == null ? k : b.lane : ''}" ${go ? '' : 'aria-disabled="true"'} aria-label="${escapeAttr(name + ': ' + say + (go ? '' : ' (' + TX('ui.exl-ahead') + ')'))}">${pic}<span class="ex8-tip" aria-hidden="true">${escapeHtml(say)}${go ? `<em>${escapeHtml(TX(wild ? 'ui.exm-again' : 'ui.exl-again'))}</em>` : ''}</span></button>`; }); });
  const top = wild ? R.wildBoss(run) : null, sky = wild ? null : (lv.find(b=> b.b) || {}).sky;
  return `<div class="ex8-mapwrap${wild ? ' wild' : sky ? ' sky' : ''}"><div class="ex8-maph"><h2>${escapeHtml(wild ? TX('ui.ex-act', {n: run.act}) : TX('ui.exl-choose'))}</h2><p class="ex-sub">${wild ? `👑 <b>${escapeHtml(expFoeName({wild: top.lead}))}</b> · ${escapeHtml(TX('ui.c11-' + top.rule))}` : escapeHtml(TX('ui.exl-choose-d'))}</p>${sky ? `<div class="ex-skyhead">${expWheelHTML(run, sky)}${expSkyHTML(sky, true)}</div>` : ''}</div>
    <div class="ex8-map" style="--h:${high}"><svg viewBox="0 0 100 ${high}" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>${nodes}${expLegendHTML((wild ? ['fight', 'elite', 'event', 'peddler'] : []).concat(R.sysOf(run), ['boss']), wild)}</div>
    ${run.pending.k === 'shop' ? `<button type="button" class="btn" data-ex="toshop">${escapeHtml(TX('ui.exs-back-shop'))}</button>` : ''}</div>`;
}
// EXMODES:BEGIN (2027-01-01, owner 01-01 03:43; docs/design/exmodes-2027-01-01.md): the Wilds on the same pages: its map's rows, its foes' page, its start, the choice of mode, the tallies.
const expSpans = l=> l.map(t=> `<span>${escapeHtml(t)}</span>`).join(' · '); // each text its own node, so each translates
const expStopSay = k=> TX((['fight', 'elite', 'event', 'peddler'].includes(k) ? 'ui.exm-d-' : 'ui.exl-d-') + k);
// the act's rows as expPathHTML draws them: at the lane walked (here: where you stand), go the lanes open now, near: a stop leads to its neighbours only
function expWildRows(run){ const R = BramblewoodRogue, map = R.mapOf(run)[run.act - 1], top = R.rowsOf(run), reach = R.reachable(run), went = run.path.slice(-run.row || run.path.length), lane = r=> run.row && r <= run.row ? Number(went[r - 1]) : -1;
  return (run.row ? [] : [{x: [50], you: true, at: 0}]).concat(map.map((ways, i)=> ({x: [17, 50, 83], ways, near: true, at: lane(i + 1), here: i + 1 === run.row, go: reach.filter(x=> x.row === i + 1).map(x=> x.lane)})), [{x: [50], ways: ['boss'], boss: R.wildBoss(run), near: true, at: -1, go: reach.some(x=> x.row === top) ? [0] : [], lane: (reach[0] || {}).lane /* EXANIM1 (2027-01-02): the boss stands alone on its row but on the model's lane 1; its tap sent 0 and was refused, so no act could be finished */}]); }
function expWildFightHTML(run, btn){ const p = run.pending, f = p.foe, defs = referenceBaseDefs(), boss = p.kind === 'boss', side = expV4Side(f, 1), art = (f.relics || [])[0], a = art && expRelicInfo(art);
  const face = boss ? `<i class="ex8-boss" aria-hidden="true" style="background-image:${escapeAttr(expPortrait(f.wild))}"></i>` : `<i class="ex-host" aria-hidden="true" style="background-image:${escapeAttr(expPortrait(f.wild))}"></i>`;
  return `<div class="panel ex-center"><div class="ex-hero">${face}<h2>${escapeHtml(expFoeName(f))}</h2><p>${EXP_ICON[p.kind]} ${expSpans([expKindText(p.kind), TX('ui.exm-their', {n: p.hp})])}</p></div>
    ${f.rule ? `<div class="ex8-prize exm-rule"><i aria-hidden="true">${(bossGimmickDefOf(f.rule) || {}).icon || '👑'}</i><span>${escapeHtml(TX('ui.c11-' + f.rule + '-name'))}<small>${escapeHtml(TX('ui.c11-' + f.rule))}</small></span></div>` : ''}
    ${a ? `<div class="ex8-prize">${expSeal(a)}<span>${escapeHtml(a.name)}${expArtLines(a.lines)}<small>${escapeHtml(TX('ui.exm-carries'))}</small></span></div>` : ''}
    <div class="ex-thumbs ex4-foe">${(boss ? [f.wild] : []).concat(Object.keys(f.army).sort()).map(id=> expThumb(id, defs, {n: f.army[id] || 1, pop: expV4Id(id, side, '~exf')})).join('')}</div>${btn}</div>`; }
// The start: the difficulty step (each adds its rule to the ones before) and the seed
const expStepText = n=>{ const s = BramblewoodRogue.STEPS[n - 1] || {}, k = Object.keys(s)[0], v = Array.isArray(s[k]) ? s[k][1] : Math.abs(s[k]); return TX('ui.exm-s' + n, {n: v}); };
function expWildStartHTML(run, st){ const R = BramblewoodRogue, max = st.meta.n.step, n = run.step, say = n ? Array.from({length: n}, (_, i)=> expStepText(i + 1)) : [TX('ui.exm-s0')], b = (to, sign, off)=> `<button type="button" class="ex-x" data-ex="step" data-v="${to}" aria-label="${escapeAttr(TX('ui.exm-step', {n: to}))}" ${off ? 'disabled' : ''}>${sign}</button>`;
  return `<div class="exm-top"><div class="exm-start">${max ? b(n - 1, '−', n < 1) : ''}<span><b>${escapeHtml(TX('ui.exm-step', {n}))}</b><small>${expSpans(say)}</small></span>${max ? b(n + 1, '+', n >= Math.min(max, R.STEPS.length)) : ''}</div>
    <button type="button" class="btn exm-seed" data-ex="seed">🌱 ${escapeHtml(TX('ui.exm-seed', {seed: run.seed}))}</button></div>`; }
// another step or another seed before the leader is chosen: the same start, dealt again (it is still one run begun)
function expWildAgain(a, v, draw){ const run = expeditionLoad().run; if(!run || !run.pending || run.pending.k !== 'leader') return;
  const again = (seed, step)=>{ expeditionUpdate(s=>{ if(!s.run || s.run.id !== run.id) return false; const told = s.run.told, max = s.meta.n.step; s.run = BramblewoodRogue.newRun(seed, null, Date.now(), BramblewoodRogue.LOOP_V, run.day, {unlocked: run.unlocked, mode: 'wilds', step: Math.min(max, step)}); if(told) s.run.told = 1; return true; }); expLeaderSel = 0; draw(); };
  if(a === 'step') return again(run.seed, v);
  const box = document.createElement('div'); box.className = 'ex8-set'; box.innerHTML = `<p class="ex-sub">${escapeHtml(TX('ui.exm-seed-d'))}</p><input type="text" maxlength="20" autocomplete="off" autocapitalize="off" spellcheck="false" value="${escapeAttr(run.seed)}" aria-label="${escapeAttr(TX('ui.exm-seed', {seed: ''}))}"><button type="button" class="btn primary">${escapeHtml(TX('ui.ex-confirm'))}</button>`;
  const sheet = bwSheet({title: TX('ui.exm-seed', {seed: run.seed}), body: box}), go = ()=>{ const t = box.querySelector('input').value.trim().toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 20); sheet.close(); again(t || Math.floor(Math.random() * 2176782336).toString(36).padStart(7, '0'), run.step); };
  box.querySelector('button').onclick = go; box.querySelector('input').onkeydown = e=>{ if(e.key === 'Enter') go(); }; }
// The home's choice: a card a mode, one line each; the run in progress is the gold one and goes on
function expModesHTML(run){ const on = run ? run.v === 4 ? BramblewoodRogue.modeOf(run) : 'old' : null, pic = {rivals: expSceneUrl('fight'), wilds: expSceneUrl('way')};
  const card = (m, a, names, line)=> `<button type="button" class="exm-mode${on === m ? ' on' : ''}" data-ex="${a}" style="--ex7-art:${escapeAttr(pic[m] || pic.wilds)}"><b>${expSpans(names)}</b><span>${escapeHtml(line)}</span></button>`;
  return `<div class="exm-modes">${on === 'old' ? card('old', 'continue', [TX('ui.ex-continue')], expRunNote(run)) : ''}${['rivals', 'wilds'].map(m=> on === m ? card(m, 'continue', [TX('ui.exm-' + m), TX('ui.ex-continue')], expRunNote(run)) : card(m, m === 'wilds' ? 'wilds' : 'new', [TX('ui.exm-' + m)], TX('ui.exm-' + m + '-d'))).join('')}</div>`; }
// "We can see whats more fun": this device's tallies a mode (BramblewoodRogue.modeBegin / modeEnd), on the profile
function expModeStop(k){ const x = /^a(\d)-(\w+)$/.exec(k); return x ? expSpans([TX('ui.ex-act', {n: x[1]})]) + (x[2] === 'map' ? '' : ` <i role="img" aria-label="${escapeAttr(expKindText(x[2]))}" title="${escapeAttr(expKindText(x[2]))}">${EXP_ICON[x[2]]}</i>`) : expSpans([TX('ui.ex4-round', {n: k.slice(1)})]); }
function expModesStatsHTML(meta){ const M = meta.modes || {}, ms = ['rivals', 'wilds'], z = {begun: 0, ended: 0, won: 0, again: 0, at: {}}, c = m=> M[m] || z; if(!ms.some(m=> c(m).begun)) return '';
  const row = k=> `<tr><th scope="row">${escapeHtml(TX('ui.exm-m-' + k))}</th>${ms.map(m=> `<td>${c(m)[k]}</td>`).join('')}</tr>`, ends = m=> Object.keys(c(m).at).sort((a, b)=> c(m).at[b] - c(m).at[a] || (a < b ? -1 : 1)).slice(0, 3).map(k=> `${expModeStop(k)}: <b>${c(m).at[k]}</b>`).join('<br>') || '–';
  return `<div class="panel"><table class="exm-table"><thead><tr><td></td>${ms.map(m=> `<th scope="col">${escapeHtml(TX('ui.exm-' + m))}</th>`).join('')}</tr></thead><tbody>${['begun', 'ended', 'won', 'again'].map(row).join('')}<tr><th scope="row">${escapeHtml(TX('ui.exm-m-at'))}</th>${ms.map(m=> `<td>${ends(m)}</td>`).join('')}</tr></tbody></table></div>`; }
// EXMODES:END
// The legend: hold Shift; on a touch screen the small "?"
function expLegendHTML(kinds, wild){ return `<button type="button" class="ex8-q" data-ex="legend" aria-label="${escapeAttr(TX('ui.exl-legend'))}">?</button><div class="ex8-legend" role="note" data-ex="legend"><b>${escapeHtml(TX('ui.exl-legend'))}</b>${kinds.map(k=> `<span><i aria-hidden="true">${EXP_ICON[k]}</i><span><b>${escapeHtml(expKindText(k))}</b>${EXP_HOST[k] || (k === 'boss' && !wild) ? `<small>${escapeHtml(TX('ui.exl-d-' + k))}</small>` : wild && k !== 'boss' ? `<small>${escapeHtml(expStopSay(k))}</small>` : ''}</span></span>`).join('')}</div>`; }
function expLegend(on){ const m = document.querySelector('.ex8-map, .ex-board'); if(m) m.classList.toggle('show', on == null ? !m.classList.contains('show') : on); }
try{ addEventListener('keydown', e=>{ if(e.key !== 'Shift' || e.repeat || !document.querySelector('.ex8-legend')) return; clearTimeout(expLegendT); expLegendT = setTimeout(()=> expLegend(true), 180); }); // held, not a Shift+Tab
  addEventListener('keyup', e=>{ if(e.key === 'Shift'){ clearTimeout(expLegendT); expLegend(false); } }); }catch(e){}
// Who strikes first: a coin with both leaders' faces, the seeded result the match uses (R.coinOf); a tap skips it
function expCoinFlip(run, go){
  const p = run.pending, me = BramblewoodRogue.coinOf(p) === 1, f = p.foe || {}, still = !expMoves(), ov = document.createElement('div'); let over = false;
  ov.className = 'ex8-coin' + (still ? ' still' : ''); ov.setAttribute('role', 'status');
  ov.innerHTML = `<div class="ex8-disc ${me ? 'me' : 'foe'}"><i style="background-image:${escapeAttr(expPortrait(run.leader))}"></i><i style="background-image:${escapeAttr(expPortrait(f.leader))}">${f.leader ? '' : p.kind === 'boss' ? '👑' : '🐾'}</i></div><p>${escapeHtml(TX(me ? 'ui.exl-coin-you' : 'ui.exl-coin-foe'))}</p>`;
  const end = ()=>{ if(over) return; over = true; ov.remove(); if(currentTab === 'play' && playSubTab === 'expedition' && expView === 'play') go(); }; // left in between: no match starts
  document.body.appendChild(ov); ov.onclick = end; expCue('coinRegister'); setTimeout(()=>{ if(!over) expCue(me ? 'shieldDrop' : 'pawnStep'); }, still ? 0 : 1050); setTimeout(end, still ? 900 : 1900);
}
// What a choice gave (the run before and after): said at once in a short fanfare, and in one line on the next page (which is all under reduced motion).
function expGained(a, b, x){
  const R = BramblewoodRogue, defs = referenceBaseDefs(), name = id=> (defs[id] || {}).name || id, art = b.relics.find(id=> !a.relics.includes(id)), fld = (b.field || []).find(id=> !(a.field || []).includes(id));
  const joined = Object.keys(b.army).filter(id=> (b.army[id] | 0) > (a.army[id] | 0)), hp = b.over || !a.leader ? [0, 0] : [expBramble(a), expBramble(b)]; let out = null;
  if(art){ const r = expRelicInfo(art); out = {kick: TX('ui.exl-new-art'), pic: expSeal(r, 'big'), icon: r.icon, name: r.name, lines: r.lines.slice(), cue: 'rareRise'}; if((R.ARTS[art].fx.addCard || 0) && joined.length) out.lines = [TX('ui.exl-joins', {name: name(joined[0])})]; }
  else if(fld && R.TEMPLE[fld]) out = {kick: TX('ui.exl-new-field'), pic: `<i class="ex8-emo">${R.TEMPLE[fld].i}</i>`, icon: R.TEMPLE[fld].i, name: TX('ui.ex-op-' + fld), lines: expFxLines(R.TEMPLE[fld].fx), cue: 'grace'};
  else if(x.boon) out = {kick: TX('ui.exl-new-boon'), pic: expChange(a, b, x.boon.card), icon: '✨', name: expBoonText(x.boon.b), lines: [name(x.boon.card)], cue: 'nodeUnlock'};
  else if(x.o){ const t = expOptText(a, x.o); out = {kick: expKindText(a.pending.k === 'camp' ? 'camp' : a.pending.a), pic: '' /* EXFX1: its scene draws the cards itself */, icon: EXP_OPT_ICON[x.o.id] || '🛏️', name: t.name,
    lines: x.o.id === 'temper' ? [x.o.s === 'hp' ? TX('ui.ex-fx-hp', {n: R.BR_UP.hp}) : x.o.s === 'mend' ? TX('ui.ex-fx-winHeal', {n: R.BR_UP.mend}) : TX('ui.ex-fx-' + x.o.s, {n: R.BR_UP[x.o.s]})] /* the random stat, shown */ : x.ids.length ? x.ids.map(name).concat(x.o.id === 'transmute' ? joined.map(id=> TX('ui.exl-joins', {name: name(id)})) : []) : t.lines, cue: 'nodeUnlock'}; }
  else if(x.copy) return expDid = `👯 ${name(x.copy)} ×${b.army[x.copy]}`, expCue('cardFlip'), null;
  if(out && hp[0] !== hp[1]) out.lines.push(`🌿 ${hp[0]} → ${hp[1]}`);
  if(out && x.o){ const k = a.pending.k === 'camp' ? 'camp' : a.pending.a; out.s = {k, o: x.o, ids: x.ids, a, b, art, fld}; out.cue = expFxOf(k).still; } // EXFX1: what its scene shows
  return out; }
function expFanfare(t){ if(!expMoves()) return; document.querySelectorAll('.ex8-fan').forEach(x=> x.remove());
  const ov = document.createElement('div'); ov.className = 'ex8-fan'; ov.setAttribute('aria-hidden', 'true'); // the page's own line (role status) says it to a reader
  ov.innerHTML = `<div class="ex8-rays"></div><div class="ex8-got"><small>${escapeHtml(t.kick)}</small><div class="ex8-cards">${t.pic}</div><h2>${escapeHtml(t.name)}</h2>${t.lines.map(l=> `<p>${escapeHtml(l)}</p>`).join('')}</div>`;
  const off = ()=>{ ov.remove(); const h = document.querySelector('#playSubBody .ex.hold'); if(h) h.classList.remove('hold'); }; document.body.appendChild(ov); ov.onclick = off; ov.addEventListener('animationend', e=>{ if(e.target === ov) off(); }); } // EXANIM1: the page under it begins its own arrival now
// Between pages: out of the dark, 0.3 s; into a power, its place and its name first (0.9 s, a tap skips). None under reduced motion or with Effects off.
function expAfterDraw(key){ const was = expLastScr; expLastScr = key; if(was && was !== key && expMoves()) expArrive(key, !!expTell); if(!was || was === key) return void (expTell && (expFanfare(expTell), expTell = null)); const t = expTell; expTell = null;
  const p = key.split(':'), cue = EXP_CUES[key] || EXP_CUES[p[0]]; if(cue && !t) expCue(cue); if(t) return expFanfare(t); if(!expMoves()) return;
  document.querySelectorAll('.ex8-fade').forEach(x=> x.remove()); const k = p[0] === 'act' ? p[1] : p[0] === 'camp' ? 'camp' : '', f = document.createElement('div'); f.className = 'ex8-fade' + (k ? ' power' : ''); f.setAttribute('aria-hidden', 'true');
  if(k){ f.style.setProperty('--ex7-art', expSceneUrl(k)); f.innerHTML = `${expHostIcon(k)}<h2>${escapeHtml(expKindText(k))}</h2>`; }
  document.body.appendChild(f); f.onclick = ()=> f.remove(); f.addEventListener('animationend', e=>{ if(e.target === f) f.remove(); }); }
// An artefact's copies, chosen right away ("twin copies => show UI to choose 2 cards immediately")
function expTwinHTML(run){ const R = BramblewoodRogue;
  return `<div class="panel ex-center"><h2>${escapeHtml(TX('ui.exl-twin', {n: run.twin}))}</h2><div class="ex-offers">${R.twinIds(expeditionCtx(), run).map(id=> expV4Tile(id, run, `data-ex="twin" data-v="${escapeAttr(id)}" aria-label="${escapeAttr((referenceBaseDefs()[id] || {}).name || id)}"`)).join('')}</div></div>`; }
// The settings (owner A12: "a proper setting button somewhere, e.g. top right, and one of the options is save and quit"): the game's own sheet
function expSettings(draw){
  const run = expeditionLoad().run, live = !!run && !run.over, box = document.createElement('div'), vol = Math.round(SoundKit.getMasterVolume() * 100), btn = (k, t, c)=> `<button type="button" class="btn ${c || ''}" data-s="${k}">${escapeHtml(t)}</button>`; box.className = 'ex8-set';
  box.innerHTML = `<label><span>🔊 ${escapeHtml(TX('ui.exl-sound'))}</span><input type="range" min="0" max="100" step="5" value="${vol}"></label>
    <label><span>🎆 ${escapeHtml(TX('ui.ui23-effects'))}</span><select>${[['high', 'High'], ['med', 'Medium'], ['low', 'Low'], ['none', 'None']].map(([v, l])=> `<option value="${v}"${v === fxLevelSetting() ? ' selected' : ''}>${escapeHtml(_t(l))}</option>`).join('')}</select></label>
    ${btn('how', '📖 ' + TX('ui.ex-how'))}${live && expView === 'play' ? btn('quit', TX('ui.exl-savequit'), 'primary') : ''}${live ? btn('give', TX('ui.exl-giveup'), 'ghost') : ''}`;
  box.querySelector('input').oninput = e=> SoundKit.setMasterVolume(e.target.value / 100); box.querySelector('input').onchange = ()=> expCue('merchantBell'); box.querySelector('select').onchange = e=> setFxLevel(e.target.value);
  const sheet = bwSheet({title: TX('ui.exl-set'), body: box});
  box.onclick = e=>{ const b = e.target.closest('[data-s]'); if(!b) return; sheet.close();
    if(b.dataset.s === 'how') expTutReplay();
    else if(b.dataset.s === 'quit'){ expView = 'front'; expSelect = null; expArmyOpen = false; expMapOpen = false; showToast(TX('ui.exl-saved'), 'good'); draw(); }
    else bwConfirm({title: TX('ui.exl-giveup-title'), body: TX('ui.exl-giveup-body', {n: expIsV4(run) ? run.wins : run.bosses}), okLabel: TX('ui.exl-giveup'), focusCancel: true, centre: true}).then(ok=>{ if(!ok) return;
      expeditionUpdate(s=> !!s.run && s.run.id === run.id && BramblewoodRogue.abandon(s.run, Date.now())); try{ const sn = loadResumeSnapshot(); if(sn && sn.mode === 'rogue') clearResumeSnapshot(); }catch(err){} // its paused match goes with it
      expView = expIsV4(run) ? 'play' : 'front'; expSelect = null; expMapOpen = false; draw(); }); }; }
// The phone's Back: one page up; from a run's page to the title (saved); true when it moved
function expeditionBack(){ const body = document.getElementById('playSubBody'); if(!body) return false; if(expSceneEnd) return expSceneEnd(), true; // EXFX1: Back ends an activity's scene
  if(expView === 'front'){ homeGo('home'); return true; }
  if(expView === 'play' && expMapOpen && (((expeditionLoad().run || {}).pending) || {}).k === 'shop') expMapOpen = false; else { expView = expView === 'card' ? 'profile' : 'front'; expSelect = null; expArmyOpen = false; }
  renderExpeditionSubTab(body); return true; }
// The day's quests on the title (BramblewoodExProgress.questsView): three rows, a finished one claimed for Expedition XP
function expQuestsHTML(p){ const q = BramblewoodExProgress.questsView(p, dungeonDayIndex());
  return `<div class="ex8-quests"><p class="ex-kit-h">${escapeHtml(TX('ui.exl-quests'))}</p>${q.map(x=> `<div class="ex8-quest${x.paid ? ' paid' : ''}"><span>${escapeHtml(expQuestName(x))}${x.old ? ` <small>${escapeHtml(TX('ui.exl-q-old'))}</small>` : ''}</span>${x.paid ? '<b>✓</b>' : x.done ? `<button type="button" class="btn primary small" data-ex="claim" data-v="${escapeAttr(x.key)}">${escapeHtml(TX('ui.exl-q-claim', {n: x.xp}))}</button>` : `<b>${x.have}/${x.n}</b>`}</div>`).join('')}</div>`; }
// EXLOOK2:END
// EXFX1:BEGIN (2027-01-01, owner 01-01 03:43 "Vfx sfx too ... Including our activities. Have you improved them yet?"; docs/design/fxgaps1-2027-01-01.md): each activity does its own thing
// to your card: the Laboratory dips it, the Forge strikes it, the Altar lifts it into the light (or takes it), the Campfire's flames rise round it, the Temple's ground turns under your
// army, the Shop stamps, pays and hands over. The choice is saved before the scene begins, so a tap ends it at once and the next page answers the next tap. The first time 1.2 s,
// then 0.95, then 0.75. Reduced motion and Effects None: the line on the next page and one sound, as before.
// Refers to: (a) Slay the Spire's campfire and forge, Hearthstone's "real and physical" objects · (b) Disney's 12 principles (anticipation, staging, follow-through), Juice (Jonasson and Purho)
function expFxOf(k){ return { // functions, not tables: they come with the Expedition's own file, so the start carries none of it. at: [part of the scene, cue, ...its arguments]; still: the one sound without motion
  lab: {still: 'exLift', at: [[.2, 'exDip'], [.36, 'exBrew'], [.6, 'exLift']], p: [['#d8ffc4', .2, 8, 'splash'], ['#d8ffc4', .32, 7, 'rise'], ['#9af0a0', .62, 9, 'splash']]},
  forge: {still: 'forgeStrike', at: [[.2, 'forgeHit', 0, false], [.38, 'forgeHit', 1, false], [.56, 'forgeHit', 2, true]], p: [['#ffd36a', .2, 7, 'spark'], ['#ffb347', .38, 8, 'spark'], ['#fff0b0', .56, 13, 'spark']]},
  altar: {still: 'exLight', at: [[.04, 'exRise'], [.56, 'exLight']], gone: [.3, 'exBurn'], p: [['#fff3c4', .56, 12, 'fall']], ash: ['#ff9a3c', .28, 14, 'rise']},
  camp: {still: 'exFlare', at: [[.3, 'exFlare']], by: {rest: [.52, 'moonHowl'], cook: [.5, 'bubble'], drill: [.62, 'exDrum'], tales: [.5, 'pageTurn']}, p: [['#ffcf5a', .3, 14, 'rise'], ['#ff8a3c', .42, 8, 'rise']]},
  moon: {still: 'moonHowl', at: [[.04, 'exRise'], [.44].concat(typeof Sound3 !== 'undefined' && Sound3.takes.call_wolf && SoundKit.getVoiceVolume() > 0 ? ['creatureCall', 'wolf'] : ['moonHowl'])] /* the recorded wolf (SOUND5), else the kit's own howl */, p: [['#8fa3c8', .5, 12, 'spark'], ['#4a5470', .54, 9, 'spark']]}, // EXLUPUS1: the full moon climbs behind your card, it shakes, and the wolf it hides looks out
  temple: {still: 'exWave', at: [[.1, 'exWave'], [.58, 'exSeat']], p: [['#d9f0e4', .58, 12, 'splash']]}}[k]; } // EXFX1-FX-END
function expCuesMake(){ const P = typeof SoundKit !== 'undefined' && SoundKit.prim; if(!P || SoundKit.exDip) return; const {tone, fnoise, sweep} = P; // built from the kit's own parts, behind its gates
  Object.entries({
    exDip(){ fnoise(.16, .09, {type: 'lowpass', freq: 1400, freqEnd: 300, attack: .004}); sweep(420, 130, .16, 'sine', .08); },
    exBrew(){ [0, .07, .13, .2, .25].forEach((d, i)=> sweep(260 + i * 60, 520 + i * 90, .06, 'sine', .045, d)); },
    exLift(){ sweep(240, 880, .16, 'sine', .06); fnoise(.14, .05, {type: 'bandpass', freq: 1800, freqEnd: 3400, q: 1, attack: .01, delay: .05}); [1319, 1976].forEach((f, i)=> tone(f, .22, 'sine', .03, .12 + i * .06)); },
    exRise(){ [220, 330, 440].forEach((f, i)=> sweep(f, f * 1.12, .5, 'sine', .022, i * .05)); fnoise(.45, .015, {type: 'bandpass', freq: 900, freqEnd: 2600, q: 1.4, attack: .3}); },
    exBurn(){ fnoise(.4, .06, {type: 'bandpass', freq: 900, freqEnd: 3200, q: .8, attack: .05, crackle: .12}); sweep(180, 70, .36, 'triangle', .04); },
    exLight(){ [[784, 0], [988, .04], [1319, .08], [1568, .14]].forEach(([f, d])=> tone(f, .36, 'sine', .03, d)); tone(196, .3, 'triangle', .035); },
    exFlare(){ fnoise(.34, .1, {type: 'lowpass', freq: 500, freqEnd: 2200, attack: .09, crackle: .05}); sweep(90, 160, .26, 'triangle', .05); [.14, .22, .31].forEach(d=> fnoise(.02, .06, {type: 'highpass', freq: 2600, attack: .001, delay: d})); },
    exDrum(){ [0, .1, .2].forEach((d, i)=>{ sweep(150 - i * 6, 80, .1, 'sine', .09, d); fnoise(.03, .04, {type: 'lowpass', freq: 900, attack: .001, delay: d}); }); },
    exWave(){ [0, .13, .26].forEach((d, i)=>{ sweep(98 + i * 24, 70 + i * 18, .16, 'triangle', .07, d); tone(392 * [1, 1.25, 1.5][i], .24, 'sine', .028, d + .02); }); },
    exSeat(){ sweep(130, 58, .18, 'sine', .1); fnoise(.07, .07, {type: 'lowpass', freq: 700, attack: .002}); tone(1176, .3, 'sine', .025, .06); },
    exTill(){ [0, .06, .12].forEach((d, i)=> tone(2300 + i * 260, .05, 'triangle', .035, d)); sweep(190, 80, .09, 'sine', .09, .2); fnoise(.05, .08, {type: 'lowpass', freq: 1200, attack: .001, delay: .2}); },
    exSnip(){ [0, .09].forEach(d=>{ fnoise(.03, .06, {type: 'highpass', freq: 4200, attack: .001, delay: d}); tone(2900, .03, 'square', .012, d); }); fnoise(.12, .03, {type: 'bandpass', freq: 1500, freqEnd: 700, attack: .02, delay: .14}); },
    exStep(){ sweep(74, 38, .2, 'sine', .16); fnoise(.12, .08, {type: 'lowpass', freq: 320, freqEnd: 120, attack: .003, crackle: .04}); },
    exDoor(){ fnoise(.3, .07, {type: 'bandpass', freq: 500, freqEnd: 2400, q: .8, attack: .12}); sweep(110, 220, .28, 'triangle', .05); sweep(150, 62, .16, 'sine', .09, .3); },
    exMerge(){ sweep(160, 52, .18, 'sine', .15); fnoise(.06, .12, {type: 'lowpass', freq: 1900, freqEnd: 500, attack: .001}); [[659, .05], [988, .1], [1319, .16]].forEach(([f, d])=> tone(f, .24, 'triangle', .035, d)); },
    exCrack(){ [0, .05, .09].forEach((d, i)=> fnoise(.03, .11 - i * .02, {type: 'highpass', freq: 2200 - i * 500, attack: .001, delay: d})); sweep(330, 92, .34, 'triangle', .07, .1); sweep(262, 62, .36, 'sine', .07, .14); },
    exTally(i){ tone(523 * Math.pow(2, (i | 0) / 12), .07, 'triangle', .035); },
    exStamp(){ sweep(220, 60, .14, 'sine', .14); fnoise(.06, .11, {type: 'lowpass', freq: 1600, freqEnd: 400, attack: .001}); fnoise(.16, .03, {type: 'bandpass', freq: 2400, attack: .02, delay: .05}); },
  }).forEach(([n, f])=>{ SoundKit[n] = f; }); }
function expProp(c, cls){ return `<i class="ex9-prop ${cls || ''}" style="--c:${c * 10}%"></i>`; } // a cell of art/expedition/props.webp (tools/art/exfx1_props.py)
// a small sign of life by the host while you choose: bubbles, sparks, a candle, the fire, a ripple, the lantern; it plays about 20 s after the page is drawn, then all is still (no frame when nobody looks)
function expIdle(k){ return `<span class="ex9life ${k}" aria-hidden="true">${k === 'camp' ? [1, 2, 3].map(c=> expProp(c, 'f' + c)).join('') : k === 'shop' ? expProp(5) : '<b></b><b></b><b></b>'}</span>`; }
function expRnd(lo, hi){ return Math.round(lo + Math.random() * (hi - lo)); }
function expBits(list){ return list.map(([c, at, n, how])=> Array.from({length: n}, (_, i)=>{ const side = i % 2 ? 1 : -1, [x, y, l] = how === 'spark' ? [side * expRnd(50, 150), expRnd(-110, 30), 0] : how === 'rise' ? [expRnd(-24, 24), -expRnd(110, 260), expRnd(-70, 70)] : how === 'fall' ? [expRnd(-10, 10), expRnd(60, 150), expRnd(-80, 80)] : [side * expRnd(24, 110), -expRnd(20, 130), side * 30];
  return `<b class="ex9-p ${how}" style="--c:${c};--dx:${x}px;--dy:${y}px;--l:${l}px;--at:${(at + Math.random() * .06).toFixed(3)};--s:${expRnd(1, 2) * 4}px"></b>`; }).join('')).join(''); }
const expWolfDef = ()=>{ const b = referenceBaseDefs()['lone-grey-wolf'] || {}; return Object.assign({}, b, {id: 'lupus-wolf', name: 'Lupus', attack: 5, health: 10, wait: 0, cost: 0, effects: {}, levelSkills: undefined, levelStats: undefined, token: true}); }; // as the engine makes it (LUPUS)
// A moment that holds the next page back: over after ms, at a tap, at a key or at Back (expSceneEnd); the choice behind it is already saved.
function expHold(ov, ms, cues, done){ const key = e=>{ if(/^(Enter| |Escape)$/.test(e.key)){ e.preventDefault(); e.stopPropagation(); end(); } }, end = expSceneEnd = ()=>{ if(expSceneEnd !== end) return; expSceneEnd = null; [last].concat(cues).forEach(clearTimeout); removeEventListener('keydown', key, true); ov.remove(); if(currentTab === 'play' && playSubTab === 'expedition') done(); }; // left in between: the page waits
  const last = setTimeout(end, ms); document.body.appendChild(ov); ov.onclick = end; addEventListener('keydown', key, true); return end; }
let expSceneEnd = null, expMet = ''; const expPlayed = {};
function expScene(t, done){ const s = t && t.s, F = s && expFxOf(s.k); if(!F || !expMoves()) return false; if(expSceneEnd) expSceneEnd();
  const {k, o, ids, a, b} = s, own = (r, id)=> r.army[id] | 0, emo = i=> `<i class="ex8-emo">${i}</i>`, joined = Object.keys(b.army).filter(id=> own(b, id) > own(a, id)), n = expPlayed[k] = (expPlayed[k] | 0) + 1, ms = n === 1 ? 1200 : n === 2 ? 950 : 750;
  const stay = ids.filter(id=> own(b, id)), gone = ids.length > stay.length, face = k === 'camp' && a.leader, icon = k === 'temple' && s.fld ? BramblewoodRogue.TEMPLE[s.fld].i : t.icon, tile = (r, id, tag)=> ()=> expTileOf(r, id, tag), me = [face ? tile(a, a.leader) : ()=> emo(icon)];
  const go = k === 'moon' ? [tile(a, ids[ids.length - 1], '~exw')] : ids.length ? ids.map(id=> tile(a, id, '~exw')) : o.id === 'culture' ? [] : me; // drawn a card at a time after the tap has answered: a weak phone draws one in 20-40 ms
  const out = s.art ? [()=> t.pic] : stay.concat(joined.flatMap(id=> Array(own(b, id) - own(a, id)).fill(id))).map(id=> tile(b, id, '~ex'));
  if(!out.length && o.id !== 'kindle') out.push(...(b.shells > a.shells ? [()=> `<span class="ex9-shell">🐚 +${b.shells - a.shells}</span>`] : gone ? [()=> emo(EXP_OPT_ICON[o.id] || '✨')] : me));
  if(k === 'moon'){ out.length = 0; out.push(()=> cardTileHTML(expWolfDef(), {inPlay: true})); }
  const cards = (l, cls)=> `<div class="${cls} n${l.length}">${l.map((h, i)=> `<span class="ex9-c" style="--i:${l.length > 1 ? i * 2 - 1 : 0}"></span>`).join('')}</div>`;
  const set = {lab: expProp(6, 'back') + expProp(7, 'front'), forge: expProp(0, 'back') + expProp(8, 'hammer'), altar: expProp(4, 'back') + '<i class="ex9-shaft"></i>', camp: [1, 2, 3].map(c=> expProp(c, 'fire f' + c)).join('') + (o.id === 'rest' ? '<i class="ex9-crescent"></i>' : ''), moon: '<i class="ex9-full"></i>', temple: ''}[k];
  const army = k === 'temple' ? [b.leader].concat(Object.keys(b.army)).filter(Boolean).slice(0, 3) : [];
  const say = ids.length && !s.art && o.id !== 'transmute' ? [t.lines.filter((l, i)=> i < ids.length).join(' + '), ...expOptText(a, o).lines.slice(0, 1), ...t.lines.slice(ids.length)] : t.lines; // the cards, what they got, the bramble
  const ov = document.createElement('div'); ov.className = `ex9 ex9-${k}${gone ? ' gone' : ''} o-${o.id}`; ov.setAttribute('aria-hidden', 'true'); // the next page's line (role status) says it to a reader
  ov.style.cssText = `--t:${ms}ms;--ex7-art:${expSceneUrl(k)};--tint:${EXP_TWIST_COLOR[s.fld] || '#c9a24a'}`;
  ov.innerHTML = `<div class="ex9-set">${set}${k === 'temple' ? army.map((id, i)=> `<span class="ex9-slab" style="--n:${i}">${expProp(9)}${expProp(9, 'lit')}<span class="ex9-c"></span></span>`).join('') + `<span class="ex9-c tok ex9-sign">${emo(icon)}</span>` : cards(go, 'ex9-in') + cards(out, 'ex9-out')}${expBits(F.p.concat(gone && F.ash ? [F.ash] : []))}</div>
    <div class="ex9-say"><h2>${escapeHtml(t.name)}</h2>${say.slice(0, 3).map(l=> `<p>${escapeHtml(l)}</p>`).join('')}</div>`;
  const cues = F.at.concat(gone && F.gone ? [F.gone] : [], F.by && F.by[o.id] ? [F.by[o.id]] : []).map(([at, c, ...arg])=> setTimeout(()=>{ try{ if(SoundKit[c]) SoundKit[c](...arg); }catch(e){} }, at * ms));
  const end = expHold(ov, ms, cues, done), put = k === 'temple' ? army.map(id=> tile(b, id, '~ex')) : go.concat(out), at = [...ov.querySelectorAll('.ex9-c:not(.ex9-sign)')], fill = i=>{ if(expSceneEnd !== end || !put[i]) return; const h = put[i](); at[i].innerHTML = h; if(/ex8-emo|ex-seal|ex9-shell/.test(h)) at[i].classList.add('tok'); cues.push(setTimeout(()=> fill(i + 1), 12)); };
  cues.push(setTimeout(()=> fill(0), 0)); return true; }
// The Shop: Shells hop from your purse to the shelf, the seller's paw comes down on it, the thing flies to your army; Reroll deals the shelf anew; Trim cuts the card in two. Only ghosts over
// the page (0.6 s, no taps taken), so buying goes on at any speed.
function expTillFx(x, a, b){ if(!a || !b || expSwap || JSON.stringify([a.army, a.relics, a.patches, a.pending]) === JSON.stringify([b.army, b.relics, b.patches, b.pending])) return; const q = s=> document.querySelector('#playSubBody ' + s); if(!expMoves()) return expCue(x.deal ? 'riffle' : x.trim ? 'exSnip' : 'exTill');
  if(x.deal){ const g = q('.ex7-goods'); if(g) g.classList.add('deal'); return expCue('riffle'); }
  const at = e=>{ const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r]; }, ov = document.createElement('div'), purse = q('.ex-hud .ex-pill:nth-child(3)'), deck = q('[data-ex="army"]'); ov.className = 'ex9-till'; ov.setAttribute('aria-hidden', 'true');
  if(x.trim){ const h = `<span class="ex9-c">${expTileOf(a, x.trim, '~exw')}</span>`; ov.innerHTML = `<div class="ex9-half l">${h}</div><div class="ex9-half r">${h}</div>`; expCue('exSnip'); }
  else { const btn = q(`[data-ex="buy"][data-v="${x.i}"]`), good = btn && btn.closest('.ex7-good'); if(!good || !purse || !deck) return; const thing = btn.querySelector('.card-tile, .ex-seal, .ex-th') || btn, [gx, gy, r] = at(thing), [px, py] = at(purse), [dx, dy] = at(deck);
    ov.innerHTML = [0, 1, 2].map(i=> `<b style="left:${px}px;top:${py}px;--dx:${gx - px}px;--dy:${gy - py}px;--d:${i * 60}ms">🐚</b>`).join('') + `<span class="ex9-fly" style="left:${r.left}px;top:${r.top}px;width:${r.width}px;--dx:${dx - gx}px;--dy:${dy - gy}px">${thing.outerHTML}</span><span class="ex9-stamp" style="left:${gx}px;top:${gy}px">${expProp(10)}</span>`; expCue('exTill'); }
  document.querySelectorAll('.ex9-till').forEach(e=> e.remove()); document.body.appendChild(ov); setTimeout(()=> ov.remove(), 750); }
// The day's boss walks in: three steps, each nearer and heavier, then its face; the run's end: the wins light one by one and the stamp comes down. On the page itself: a tap is the page's own.
function expArrive(key, held){ const page = document.querySelector('#playSubBody .ex'), later = (ms, f)=> setTimeout(()=>{ if(page.isConnected && page.classList.contains('arrive')) f(); }, ms); const run = expeditionLoad().run, met = run && [run.id, run.round, key].join(':'); if(!page || expMet === met) return; if(key === 'way' || key === 'fight') return expArrive2(page, key, run, held); if(!['boss', 'won', 'end', 'ten'].includes(key)) return; expMet = met; // once a boss, once a run
  page.classList.add('arrive'); const calm = ()=> page.classList.remove('arrive'); page.addEventListener('pointerdown', calm, {once: true}); setTimeout(calm, 1500);
  if(key === 'boss'){ [40, 300, 560].forEach(ms=> later(ms, ()=> expCue('exStep'))); return; }
  const big = page.querySelector('.ex4-big'), n = parseInt(big && big.textContent, 10) || 0, gap = Math.min(70, 600 / Math.max(1, n)); if(!big) return; // EXANIM1: the ten wins' own page counts too
  for(let i = 0; i <= n; i++) later(120 + i * gap, ()=>{ if(i) big.dataset.n = i; if(i) expCue('exTally', i); }); big.dataset.n = 0; later(160 + n * gap, ()=>{ page.classList.add('stamped'); expCue('exStamp'); if(key === 'ten') expCue('achievement'); if(key !== 'end') page.querySelector('.ex5-stamp').insertAdjacentHTML('beforeend', expBits([['#e9a13b', 0, 14, 'spark'], ['#c8502e', .02, 10, 'spark'], ['#8fbf5a', .04, 8, 'spark']])); });
}
// EXANIM1:BEGIN (2027-01-02, owner 02:53 "We need anims for those modes as well!"; docs/design/exanim1-2027-01-02.md): the ten moments of a run that only cut. The mode's painting opens, a leader
// steps up, your token walks the map, a rival comes in, a card flies to your army, twins become one, a heart breaks, a win is hung up, an act unrolls, ten wins are counted. Ghosts over the page take
// no taps; only the walk holds the next page (0.34 to 0.52 s; a tap, a key or Back ends it). Nothing under reduced motion or with Effects None.
// Refers to: (a) Super Auto Pets (two of a kind become one), Slay the Spire (the walk on the map), Balatro (a number that lands) · (b) anticipation and follow-through (Disney), visibility of system status (Nielsen)
const expQ = s=> document.querySelector('#playSubBody ' + s);
function expWas(a, b, v){ if(!expMoves()) return null; const shot = e=>{ const t = e && (e.querySelector('.card-tile') || e); return t && {r: t.getBoundingClientRect(), h: t.outerHTML.replace(/ data-(ex|v|filmed)="[^"]*"/g, '')}; };
  return a === 'new' || a === 'wilds' ? {r: b.getBoundingClientRect(), art: expSceneUrl(a === 'wilds' ? 'way' : 'fight'), name: TX(a === 'wilds' ? 'ui.exm-wilds' : 'ui.exm-rivals')} : a === 'lead' ? {card: shot(expQ('.ex4-lead.sel'))}
    : a === 'take' ? {card: shot(b)} : a === 'swap' && expSwap ? {card: expSwap.c.buy == null ? shot(expQ('.ex-offer')) : null /* a bought one is flown by the till */, out: v ? shot(b) : null} : {}; }
function expGhost(cls, html, ms, style){ document.querySelectorAll('.ex9-till.' + cls).forEach(e=> e.remove()); const ov = document.createElement('div'); ov.className = 'ex9-till ' + cls; ov.setAttribute('aria-hidden', 'true'); ov.style.cssText = style || ''; ov.innerHTML = html; document.body.appendChild(ov); setTimeout(()=> ov.remove(), ms); return ov; }
const expPut = (r, to)=> `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;` + (to ? `--dx:${to.left + to.width / 2 - r.left - r.width / 2}px;--dy:${to.top + to.height / 2 - r.top - r.height / 2}px;` : '');
// After the page is drawn: what the tap set going
function expAfter(a, was, v, had){ if(!was || !expMoves()) return; const hop = (s, c)=>{ const e = expQ(s); if(e) e.classList.add(c || 'hop'); return e; }, of = (x, c)=> hop(`[data-ex="${x}"][data-v="${CSS.escape(String(v))}"]`, c);
  if(was.art){ const {left: l, top: t, right: r, bottom: b} = was.r, d = expGhost('ex9-door', `<h2>${escapeHtml(was.name)}</h2>`, 680, `--in:${t}px ${innerWidth - r}px ${innerHeight - b}px ${l}px;--ex7-art:${was.art}`); addEventListener('pointerdown', ()=> d.remove(), {once: true, capture: true}); return expCue('exDoor'); }
  if(a === 'lsel'){ hop('.ex4-lead.sel'); hop('.ex4-base', 'march'); return expCue('cardFlip'); }
  if(a === 'spick'){ const n = expStartSel.length; if(expStartSel.includes(v)){ of('spick'); expCue('exTally', n * 4); } else expCue('cardFlip'); return; }
  if(a === 'hold'){ if(of('hold')) expCue('pawnStep'); return; }
  if(a === 'army'){ if(hop('.ex-army', 'open')) expCue('cardFlip'); return; }
  if(a === 'boast') return expBoastTold();
  if(a === 'merge' && had){ const now = expeditionLoad().run, tile = (r, t)=> expTileOf(r, v, t); if(!now || now.army[v] === had.army[v]) return; // the two as they were, the one as it is
    expGhost('ex9-merge', `<div><span class="ex9-c l">${tile(had, '~exw')}</span><span class="ex9-c r">${tile(had, '~exw')}</span><span class="ex9-c m">${tile(now, '~ex')}<b>+1/+1</b></span>${expBits([['#ffd36a', .4, 12, 'spark'], ['#fff3c4', .42, 8, 'spark']])}</div>`, 860, '--t:850ms'); of('merge', 'done');
    setTimeout(()=> expCue('exMerge'), 330); return expCue('cardFlip'); }
  if(a === 'lead' && was.card && !document.querySelector('.ex8-fan')){ const r = was.card.r; expGhost('ex9-led', `<span style="${expPut(r, {left: innerWidth / 2, top: innerHeight * .44, width: 0, height: 0})}">${was.card.h}</span>`, 700); return expCue('exSeat'); } // the Wilds show the leader's gift instead
  const deck = expQ('[data-ex="army"]'); if(expSwap || !deck || !(was.card || was.out)) return; // Keep or swap is still to be said
  expGhost('ex9-join', (was.out ? `<span class="out" style="${expPut(was.out.r)}">${was.out.h}</span>` : '') + (was.card ? `<span class="in" style="${expPut(was.card.r, deck.getBoundingClientRect())}">${was.card.h}</span>` : ''), 700); if(was.card) expCue('cardFlip'); }
// Your token walks the line to the stop you chose, then the page opens. Shorter each time.
function expWalk(b, done){ const map = b.closest('.ex8-map'), me = map && map.querySelector('.ex8-n.you > i'), to = b.querySelector('i'); if(!me || !to || !expMoves()) return done(); if(expSceneEnd) expSceneEnd();
  const n = expPlayed.walk = (expPlayed.walk | 0) + 1, ms = n === 1 ? 520 : n === 2 ? 430 : 340, ov = document.createElement('div'); ov.className = 'ex9-walk'; ov.setAttribute('aria-hidden', 'true'); ov.style.setProperty('--t', ms + 'ms');
  ov.innerHTML = `<i style="${escapeAttr(expPut(me.getBoundingClientRect(), to.getBoundingClientRect()) + 'background-image:' + me.style.backgroundImage)}"></i>`; me.style.visibility = 'hidden'; map.classList.add('walk'); b.classList.add('goal');
  expHold(ov, ms, [.24, .5, .76].map(at=> setTimeout(()=> expCue(at > .7 ? 'exSeat' : 'pawnStep'), at * ms)), done); }
// The map unrolls where an act (or a run) begins, its boss last, out of the dark; a rival comes in with the army behind it. held: a fanfare lies over the page, so it waits for its end.
function expArrive2(page, key, run, held){ const act = [run.id, key, key === 'way' ? run.act : run.fights].join(':'); if(expMet2[key] === act) return; expMet2[key] = act; if(key === 'way' && (BramblewoodRogue.isWilds(run) ? run.row : run.fights)) return;
  const calm = ()=> page.classList.remove('unroll', 'meet', 'hold'), elite = key === 'fight' && run.pending.kind === 'elite', go = ()=>{ if(!page.isConnected || !page.matches('.unroll, .meet')) return; (key === 'way' ? [[60, 'exTally', 0], [200, 'exTally', 4], [340, 'exTally', 7], [560, 'exStep']] : [[120, elite ? 'exStep' : 'pawnStep'], [300, elite ? 'exStep' : 'pawnStep'], [440, 'exSeat']]).forEach(([ms, ...c])=> setTimeout(()=>{ if(page.isConnected && page.matches('.unroll, .meet')) expCue(...c); }, ms)); setTimeout(calm, 1000); };
  page.classList.add(key === 'way' ? 'unroll' : 'meet'); page.addEventListener('pointerdown', calm, {once: true}); if(!held) return go(); page.classList.add('hold');
  const see = new MutationObserver(()=>{ if(!page.classList.contains('hold')){ see.disconnect(); go(); } }); see.observe(page, {attributes: true, attributeFilter: ['class']}); }
const expMet2 = {}; let expHudWas = null;
// The run's numbers: what changed floats off its pill; a win is hung up there, a lost heart breaks in the middle of the screen
function expHudFx(run){ const wild = BramblewoodRogue.isWilds(run), now = {id: run.id, fights: run.fights, hearts: run.hearts, wins: run.wins, shells: run.shells, hp: expBramble(run), army: BramblewoodRogue.armySize(run)}, was = expHudWas; expHudWas = now; if(!was || was.id !== run.id || !expMoves()) return;
  const fought = now.fights !== was.fights, d = k=> now[k] - was[k]; ['hearts', 'wins', 'shells', 'hp', 'army'].forEach(k=>{ const n = d(k), e = expQ(`.ex-hud [data-k="${k}"]`); if(!e || !n || (k === 'shells' && n < 0 /* the till shows what you pay */) || (k === 'hp' && fought && !wild /* it grows every round */)) return; e.dataset.plus = (n > 0 ? '+' : '−') + Math.abs(n); e.classList.add('bump', n > 0 ? 'up' : 'down'); });
  if(!fought || wild) return; const glyph = expLook('ex-heart') || '❤️', at = k=>{ const e = expQ(`.ex-hud [data-k="${k}"]`); return e && e.getBoundingClientRect(); }, mid = {left: innerWidth / 2 - 60, top: innerHeight * .4 - 60, width: 120, height: 120};
  if(d('hearts') < 0){ expGhost('ex9-heart', `<span style="${expPut(mid)}"><i>${escapeHtml(glyph)}</i><i>${escapeHtml(glyph)}</i></span>`, 860); return setTimeout(()=> expCue('exCrack'), 180); }
  if(d('wins') > 0 && at('wins') && run.pending && run.pending.k !== 'end'){ expGhost('ex9-hung', `<span style="${expPut(mid, at('wins'))}"><i>🏆</i><b>${now.wins}</b></span>`, 760); expCue('exTally', now.wins); setTimeout(()=> expCue('exSeat'), 560); } }
// The run's end (EXANIM1, the two smallest gaps against the best): the army that got there, and the leader who is nearest to joining, with how far
function expEndArmyHTML(run){ const defs = referenceBaseDefs(), ids = Object.keys(run.army || {}).sort(); if(!run.leader || !ids.length) return '';
  return `<div class="ex4-endarmy"><div class="ex-thumbs">${[run.leader].concat(ids).map(id=> expThumb(id, defs, {n: run.army[id] || 1, pop: expV4Id(id, run)})).join('')}</div>${run.relics.length ? `<div class="ex4-endarts" aria-label="${escapeAttr(TX('ui.ex-artefacts'))}">${run.relics.map(id=>{ const a = expRelicInfo(id); return `<span title="${escapeAttr(a.name)}">${expSeal(a)}</span>`; }).join('')}</div>` : ''}</div>`; }
function expNextLeaderHTML(st){ const x = BramblewoodExProgress.leaderRoster(expProgressLoad(st.meta)).filter(x=> !x.unlocked && x.need).sort((a, b)=> b.have / b.need - a.have / a.need)[0]; if(!x) return '';
  const have = Math.min(x.have, x.need), say = TX('ui.ex4-task-' + x.task.n, {n: x.need, s: expS(x.need)}); // who it is stays a secret, as on the leader page
  return `<button type="button" class="ex4-near" data-ex="unlocks" aria-label="${escapeAttr(TX('ui.ex5-leaders') + ', ' + TX('ui.ex4-locked') + ': ' + say + ' ' + have + '/' + x.need)}"><i aria-hidden="true">🔒</i><span><small>${escapeHtml(TX('ui.ex5-leaders'))}</small><b>${escapeHtml(say)}</b><span class="ex4-bar" aria-hidden="true"><i style="width:${Math.round(100 * have / x.need)}%"></i></span></span><em>${have}/${x.need}</em></button>`; }
// BOAST1:BEGIN (2027-01-02, docs/design/boast1-2027-01-02.md): before one match in three the rival names a card of his first hand; believe him or call the lie. One card of the hand then lies open and the
// better guesser's bramble starts with a little Shield. His temper (BramblewoodRogue.TEMPER) is heard in how he says it, and nowhere written.
// Refers to: (a) Liar's Dice, Red Dead Redemption (call him a liar or let it stand) · (b) Hick's law (two answers, nothing else), recognition over recall (the named card is ringed in his army)
let expBoastAt = '';
const expBoastDeal = run=>{ const keep = matchDefsOverlay, grants = matchLeaderGrantMap; try{ const f = expeditionV4Setup(run); if(!f) return null; // the very deal the match will make: same setup, same seed
    const engine = makeSimEngine(getCardDefs(), expeditionRng({seed: f.seed}), {recordEvents: true, battleMode: f.mode, rules: f.rules, aiLevel: f.cpu}), base = id=> (getCardDefs()[id] || {}).derivedFrom || id, deck = {};
    Object.keys(f.B.deck).forEach(id=>{ const k = base(id); deck[k] = (deck[k] || 0) + f.B.deck[id]; }); return {hand: expeditionV4Deal(engine, f, {}, [])[2].hand.map(c=> base(c.defId || c.id || c)), deck}; }
  catch(e){ return null; } finally{ matchDefsOverlay = keep; matchLeaderGrantMap = grants; invalidateCardDefs(true); } };
function expBoastAsk(run){ const at = [run.id, run.fights].join(':'); if(expBoastAt === at) return false; expBoastAt = at; const h = expBoastDeal(run); return expeditionUpdate(s=> !!s.run && s.run.id === run.id && (h ? BramblewoodRogue.setBoast(s.run, h.hand, h.deck) : (s.run.pending.boast = null, true))); } // once a match, whatever the save says
const expBoastName = id=> (getCardDefs()[id] || {}).name || id;
function expBoastSaid(b, m){ const o = {name: expBoastName(b.id)}; if(b.a != null) return b.t ? b.a ? TX('ui.bst-a-true') : TX('ui.bst-a-here') : b.a ? TX('ui.bst-a-fool') : TX('ui.bst-a-got');
  return m === 'honest' ? b.say ? TX('ui.bst-h2', o) : TX('ui.bst-h1', o) : m === 'trick' ? b.say ? TX('ui.bst-t2', o) : TX('ui.bst-t1', o) : b.say ? TX('ui.bst-s2', o) : TX('ui.bst-s1', o); }
function expBoastHTML(run){ const p = run.pending, b = p.boast; if(!b) return ''; const open = b.a != null, shown = open && expV4Id(b.show, p.kind === 'boss' ? undefined : expV4Side(p.foe, p.r), '~exf') /* registered before the defs are read */, d = open && (getCardDefs()[shown] || referenceBaseDefs()[b.show]);
  return `<div class="exb"><p class="exb-say" role="status">${escapeHtml(expBoastSaid(b, BramblewoodRogue.temperOf(p)))}</p><div class="exb-hand"${open ? '' : ' aria-hidden="true"'}>${[0, 1, 2].map(i=> `<span class="exb-c${open && i === 1 ? ' open' : ''}" style="--i:${i - 1}"><i class="bw-back bk-unit"></i>${open && i === 1 && d ? `<span class="exb-face">${cardTileHTML(d, {inPlay: true})}</span>` : ''}</span>`).join('')}</div>${open ? expBoastOutHTML(p) : ''}</div>`; }
function expBoastOutHTML(p){ const R = BramblewoodRogue, won = R.boastSide(p) === 1, n = R.EX.L5.CH.guess; return `<p class="exb-out ${won ? 'won' : 'lost'}">🛡️ ${escapeHtml(won ? TX('ui.bst-won', {n}) : TX('ui.bst-lost', {n}))}</p>`; }
function expBoastFootHTML(run, btn){ const b = run.pending.boast, R = BramblewoodRogue, n = R.EX.L5.CH.guess; if(!b || b.a != null) return btn;
  return `<div class="exb-foot"><p class="ex-sub">${escapeHtml(TX('ui.bst-rule', {n}))}</p><div><button type="button" class="btn primary big" data-ex="boast" data-v="1">${escapeHtml(TX('ui.bst-yes'))}</button><button type="button" class="btn primary big" data-ex="boast" data-v="0">${escapeHtml(TX('ui.bst-no'))}</button></div></div>`; }
// The answer: the middle card turns over, he says his piece, the Shield flies to whoever guessed better. Over the page that already holds Fight, so nobody waits.
function expBoastTold(){ const run = expeditionLoad().run, p = run && run.pending, page = expQ('.ex'), card = expQ('.exb-c.open'); if(!p || !p.boast || !page || !card) return; const won = BramblewoodRogue.boastSide(p) === 1, to = expQ(won ? '.ex-hud [data-k="hp"]' : '.ex4-vs .ex-th') || expQ('.ex-hero'); page.classList.add('told'); expCue('cardFlip');
  setTimeout(()=>{ if(!page.isConnected) return; expCue('castleEmote', won ? 'wow' : 'laugh', true); if(to) expGhost('ex9-hung late', `<span style="${expPut(card.getBoundingClientRect(), to.getBoundingClientRect())}"><i>🛡️</i><b>${BramblewoodRogue.EX.L5.CH.guess}</b></span>`, 760); }, 340); setTimeout(()=>{ if(page.isConnected) expCue('shieldDrop'); }, 980); }
// BOAST1:END
// EXANIM1:END
// EXFX1:END
// EXPASYNC5L:END
// ROGUE2_UI:END
