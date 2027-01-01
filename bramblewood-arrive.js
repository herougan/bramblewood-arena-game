/* ============================================================
   bramblewood-arrive.js: a won or bought cosmetic arrives by what it is (2027-01-02, package OPEN1; owner 02:53: "Hows pack opening animations for
   cosmetics? Chest openings?"). A decoration drops on your portrait's head and he looks up; a board frame is nailed round a small board; a foil sweeps
   over your favourite card; an emote plays itself; a title is written on its ribbon. One button puts it on.
   BWArrive.show([{it, kind}]) -> Promise once the window has gone. it: a cosmetics.json item; kind: 'pack' | 'drop' | 'clear' | 'ach' | 'raid' | 'exp' | 'laurels'.
   Up to MANY items arrive one after the other, a pack's own first, the best last; of more, one arrives (the pack's, else the best) and a shelf shows them all. A tap ends the scene that plays,
   a hold opens the shelf, Escape closes. Effects None and reduced motion: the finished picture, no movement.
   Rides with FX.V (the effects' file, read after the first screen): it uses the app's functions when called, nothing at load.
   Each scene: {html, ms, play(a)}; a.T(element, property, [[ms, value, easing] ...]) is one keyframe track over the whole scene (FX.V.track), a.S(ms, cue, ...)
   a sound, a.at(ms, fn) a call, a.bits(x, y, n, ms, colour) sparks. The stage is W x H; transform, opacity, clip-path only.
   ============================================================ */
window.BWArrive = (function(){
'use strict';
const ART = /*ARV-ART*/{}/*ARV-ART-END*/; // the frames' and battlefields' own pictures, by id (assemble_arena.py, from cosmetics.json)
const W = 320, H = 236, MANY = 3;
const V = ()=> window.FX && window.FX.V, slug = it=> it.id.split(':')[1];
const kit = (name, ...a)=>{ try{ if(typeof SoundKit[name] === 'function') SoundKit[name](...a); }catch(e){} }; // FX.V's cues are on it
const glyph = it=> cos2GlyphHTML(it), big = (it, cls, st)=> `<span class="arv-big ${cls || ''}" style="${st || ''}">${glyph(it)}</span>`;
const IN = 'cubic-bezier(.55,0,1,.5)', OUT = 'cubic-bezier(.2,.8,.4,1)', POP = 'cubic-bezier(.3,1.5,.5,1)';
// your look with this item on, before you have put it on
function avWith(it){ const c = JSON.parse(JSON.stringify(COS.load())); c.owned[it.id] = c.owned[it.id] || {at: 1}; c.worn[cos2SlotFor(it, cos2Ctx())] = it.id; return Object.assign({}, loadAvatar(), COS.avatarPatch(c)); }
const myName = ()=> (typeof myProfile !== 'undefined' && myProfile && myProfile.name) || 'Guest';
const pcard = (av, cls, o)=> `<div class="arv-pc ${cls || ''}">${ui16PlayerCardHTML(av, myName(), Object.assign({size: 64}, o))}</div>`;
// the card you play most, else the one you show, your leader, or the first you own
function favourite(){ const D = getCardDefs(), own = ownedCardIds(D); return [COS.topOf(COS.stats().cardUse), COS.profile().showcaseCard, myLeaderId, ...Object.keys(myDeckCounts || {}), ...own].find(id=> id && D[id] && D[id].name) || Object.keys(D)[0]; }
const tile = (id, cls, extraClass = '')=> `<div class="arv-cd ${cls || ''}">${cardTileHTML(getCardDefs()[id], {size: 'full', inPlay: true, extraClass})}</div>`; // inPlay: never the grey of a card you do not own
// three cards a side on a small board
function board(img, inner){ const D = getCardDefs(), ids = [...new Set([favourite(), ...Object.keys(myDeckCounts || {}), ...ownedCardIds(D), ...Object.keys(D)])].filter(id=> D[id] && D[id].art).slice(0, 6);
  const row = a=> `<div class="arv-row">${a.map(id=> `<i style="background-image:url(${escapeAttr(D[id].art)})"></i>`).join('')}</div>`;
  return `<div class="arv-bd"><div class="arv-bg" style="background-image:url(${img})"></div>${inner || ''}${row(ids.slice(0, 3))}<div class="arv-mid"></div>${row(ids.slice(3, 6))}</div>`; }
const MEADOW = ()=> artUrl('battlefields/m1');
// he looks up from t0 to t1
const lookUp = (a, el, t0, t1, deg)=>{ a.T(el, 'rotate', [[t0, '0deg', OUT], [t0 + 130, (deg || -16) + 'deg'], [t1, (deg || -16) + 'deg', 'ease-in-out'], [t1 + 160, '0deg']]); };
const SCENES = {
  // falls on the portrait's head, he looks up at it, it hops to its own corner
  decor(it){ const av = avWith(it), n = COS2_DECOR.indexOf(cos2SlotFor(it, cos2Ctx())) + 1;
    return {html: pcard(av) + big(it, 'is-tok'), ms: 1750, play(a){ const head = a.$('.ui16-pcard-av > *'), own = a.$('.cos2-deco.is-d' + n), b = a.$('.is-tok'), p = a.box(head), q = own ? a.box(own) : p, y = p.y - p.h*.72;
      b.style.left = p.x + 'px'; b.style.top = y + 'px';
      a.T(b, 'translate', [[0, `0px ${-y - 70}px`, IN], [400, '0px 0px', OUT], [520, '0px -20px', IN], [640, '0px 0px'], [1150, '0px 0px', OUT], [1330, `${((q.x - p.x)*.5).toFixed(1)}px ${Math.min(-26, q.y - y - 26).toFixed(1)}px`, IN], [1520, `${(q.x - p.x).toFixed(1)}px ${(q.y - y).toFixed(1)}px`]]);
      a.T(b, 'rotate', [[0, '-40deg'], [400, '0deg'], [520, '10deg'], [640, '0deg'], [1150, '0deg'], [1520, '360deg']]); a.T(b, 'scale', [[1150, '1'], [1520, (Math.max(.25, Math.min(1, q.h/56))).toFixed(2)]]); a.T(b, 'opacity', [[1519, 1, 'step-end'], [1520, own ? 0 : 1]]);
      if(own){ a.T(own, 'opacity', [[0, 0, 'step-end'], [1520, 1]]); a.T(own, 'scale', [[1520, '1.5', OUT], [1700, '1']]); }
      a.T(head, 'scale', [[390, '1 1'], [440, '1.18 .78', OUT], [560, '.95 1.06'], [660, '1 1']]); lookUp(a, head, 700, 1180); a.bits(p.x, p.y - p.h*.4, 7, 400, '#fff6d0'); if(own) a.bits(q.x, q.y, 9, 1520);
      a.S(400, 'chestThud'); a.S(1160, 'lootPop', 2); a.S(1520, 'lootPop', 5); }}; },
  // comes in hopping from the right, sits down on its corner; he turns to it
  pet(it){ return {html: pcard(avWith(it)) + big(it, 'is-tok'), ms: 1900, play(a){ const own = a.$('.cos2-deco.is-pet'), b = a.$('.is-tok'), q = own ? a.box(own) : {x: W*.8, y: H*.7, h: 28}, head = a.$('.ui16-pcard-av > *'), tr = [], sc = [];
      b.style.left = q.x + 'px'; b.style.top = (q.y - 14) + 'px'; const X = [150, 96, 46, 0];
      X.forEach((x, k)=>{ const t = 80 + k*330, x0 = k ? X[k - 1] : 210; tr.push([t, `${x0}px 0px`, OUT], [t + 140, `${(x0 + x)/2}px -32px`, IN], [t + 280, `${x}px 0px`]); sc.push([t, '1 1'], [t + 140, '.94 1.08'], [t + 280, '1 1'], [t + 300, '1.12 .86'], [t + 329, '1 1']); a.S(t + 280, 'tokenTock'); });
      a.T(b, 'translate', tr); a.T(b, 'scale', sc.concat([[1420, '1 1'], [1560, (q.h/56).toFixed(2)]])); a.T(b, 'opacity', [[1559, 1, 'step-end'], [1560, own ? 0 : 1]]);
      if(own){ a.T(own, 'opacity', [[0, 0, 'step-end'], [1560, 1]]); a.T(own, 'scale', [[1560, '1.35', OUT], [1740, '1']]); }
      lookUp(a, head, 420, 1500, 14); const h = a.$('.arv-heart'); h.style.left = q.x + 'px'; h.style.top = (q.y - 20) + 'px'; a.T(h, 'opacity', [[1560, 0], [1640, 1], [1899, 0]]); a.T(h, 'translate', [[1560, '0px 0px', OUT], [1900, '0px -26px']]); a.S(1560, 'lootPop', 6); }, extra: '<span class="arv-heart">❤</span>'}; },
  // the portrait spins like a coin and comes up as the new one
  avatar(it){ return {html: `<div class="arv-coin"><span>${avatarHTML(loadAvatar(), 132)}</span><span>${avatarHTML(avWith(it), 132)}</span></div>`, ms: 1350, play(a){ const c = a.$('.arv-coin');
      a.T(c, 'rotate', [[150, 'y 0deg', 'cubic-bezier(.3,0,.2,1)'], [1050, 'y 900deg']]); a.T(c, 'translate', [[150, '0px 0px', OUT], [560, '0px -34px', IN], [1050, '0px 0px']]); a.T(c, 'scale', [[1050, '1 1'], [1110, '1.12 .9'], [1260, '1 1']]);
      a.bits(W/2, H/2, 14, 1050); a.S(150, 'swiftZip'); a.S(1050, 'lootPop', 5); }}; },
  // unrolls over the old one
  banner(it){ const av = avWith(it); return {html: pcard(loadAvatar(), 'is-old') + pcard(av, 'is-new') + '<i class="arv-roll"></i>', ms: 1350, play(a){ const n = a.$('.is-new'), r = a.$('.arv-roll'), p = a.box(a.$('.is-new .ui16-pcard')); r.style.height = (p.h + 14) + 'px'; r.style.top = p.y + 'px'; r.style.left = (p.x - p.w/2) + 'px';
      const L = (p.x - p.w/2 + 0)/W*100, R = 100 - (p.x + p.w/2)/W*100; a.T(n, 'clipPath', [[250, `inset(0 ${(100 - L).toFixed(1)}% 0 0)`, 'cubic-bezier(.5,0,.3,1)'], [1050, `inset(0 ${R.toFixed(1)}% 0 0)`], [1051, 'inset(0 0% 0 0)']]);
      a.T(r, 'translate', [[0, '-8px -130px', IN], [220, '-8px 0px'], [250, '-8px 0px', 'cubic-bezier(.5,0,.3,1)'], [1050, `${p.w - 8}px 0px`]]); a.T(r, 'scale', [[250, '1.5 1'], [1050, '.6 1']]); a.T(r, 'opacity', [[1050, 1], [1200, 0]]); a.S(220, 'chestThud'); a.S(300, 'swiftZip'); a.S(1050, 'lootPop', 4); a.bits(p.x + p.w/2, p.y, 8, 1050); }}; },
  // grows round the card, clockwise
  border(it){ return {html: pcard(loadAvatar(), 'is-old') + pcard(avWith(it), 'is-new is-sweep'), ms: 1450, play(a){ const n = a.$('.is-new'), p = a.box(a.$('.is-new .ui16-pcard')), c = [[1, -1, 380], [1, 1, 620], [-1, 1, 900], [-1, -1, 1140]];
      a.T(n, '--arvp', [[200, 0, 'ease-in-out'], [1150, 1]]); c.forEach(([x, y, t], k)=>{ a.bits(p.x + x*p.w/2, p.y + y*p.h/2, 5, t); a.S(t, 'chestPing', 2 + k*2); }); a.T(n, 'scale', [[1150, '1'], [1220, '1.05'], [1380, '1']]); a.S(1160, 'lootPop', 5); }}; },
  // written on its ribbon by a quill (the ribbon is the window's own)
  title(it){ const av = avWith(it); return {html: pcard(av, '', {noTitle: true}), ms: 700 + Math.min(900, 70*_t(it.name).length), pen: true, play(a){ const head = a.$('.ui16-pcard-av > *'); lookUp(a, head, a.ms - 260, a.ms, -10); a.T(a.$('.ui16-pcard'), 'scale', [[a.ms - 200, '1', OUT], [a.ms - 120, '1.05'], [a.ms, '1']]); }}; },
  // your name, letter by letter in its new colours
  'name-effect'(it){ const av = avWith(it), nm = myName(); return {html: `<div class="arv-nm is-old">${[...nm].map(c=> `<b>${escapeHtml(c === ' ' ? '\u00a0' : c)}</b>`).join('')}</div><div class="arv-nm is-new">${cos2NameFxHTML(av, nm)}</div><i class="arv-glint"></i>`, ms: 1400, play(a){
      const L = a.$$('.is-old b'), st = Math.min(70, 600/Math.max(1, L.length)); L.forEach((b, k)=> a.T(b, 'translate', [[200 + k*st, '0px 0px', OUT], [290 + k*st, '0px -16px', IN], [400 + k*st, '0px 0px']]));
      const end = 300 + L.length*st; a.T(a.$('.is-new'), 'clipPath', [[260, 'inset(-20% 100% -20% 0)'], [end, 'inset(-20% 0% -20% 0)']]); a.T(a.$('.is-old'), 'clipPath', [[260, 'inset(-30% 0 -20% 0%)'], [end, 'inset(-30% 0 -20% 100%)']]);
      a.T(a.$('.arv-glint'), 'translate', [[200, '0px 0px'], [end, W - 26 + 'px 0px']]); a.T(a.$('.arv-glint'), 'opacity', [[200, 0], [300, 1], [end - 80, 1], [end, 0]]); L.forEach((b, k)=>{ if(k < 9) a.S(260 + k*st, 'chestPing', k); }); a.bits(W/2, H/2, 14, end); }}; },
  // a band of light crosses your favourite card and leaves it foil
  foil(it){ const id = favourite(); return {html: tile(id, 'is-old') + tile(id, 'is-new') + '<i class="arv-sweep"></i>', ms: 1500, mount(st){ const t = st.querySelector('.is-new .card-tile'); [...t.classList].filter(c=> /^(is-holo|holo-|p3-sheen)/.test(c)).forEach(c=> t.classList.remove(c)); t.querySelectorAll('.p3-sheen-layer').forEach(e=> e.remove()); t.classList.add('is-holo', 'holo-tilt', 'holo-' + it.finish); try{ decorateHolo(st); }catch(e){} },
      play(a){ const p = a.box(a.$('.is-new .card-tile')), x = d=> ((p.x - p.w/2 + d*p.w)/W*100).toFixed(1); a.T(a.$('.is-new'), 'clipPath', [[250, `polygon(0 0, ${x(-.1)}% 0, ${x(-.45)}% 100%, 0 100%)`, 'ease-in-out'], [1050, `polygon(0 0, ${x(1.45)}% 0, ${x(1.1)}% 100%, 0 100%)`]]);
      const w = a.$('.arv-sweep'); w.style.height = (p.h + 30) + 'px'; a.T(w, 'translate', [[250, `${p.x - p.w*.78}px 0px`, 'ease-in-out'], [1050, `${p.x + p.w*.78}px 0px`]]); a.T(w, 'opacity', [[200, 0], [330, 1], [950, 1], [1080, 0]]); [0, .35, .7].forEach((f, k)=> a.bits(p.x - p.w*.3 + f*p.w, p.y - p.h*.3 + k*p.h*.25, 5, 420 + k*230));
      a.T(a.$('.is-new .card-tile'), 'scale', [[1050, '1', OUT], [1150, '1.06'], [1400, '1']]); a.S(250, 'rareRise'); a.S(1050, 'chestReveal', 5, 1.1); }}; },
  // its own card puts the new coat on, from the middle out
  'card-skin'(it){ const id = getCardDefs()[it.card] ? it.card : favourite(); return {html: tile(id, 'is-old') + tile(id, 'is-new', it.art ? ' p3a-' + p3Slug(it) : '') /* 2027-01-02 (BIGBOSS1): a skin with its own picture */, ms: 1350, mount(st){ const t = st.querySelector('.is-new .card-tile'); if(!t.querySelector('.p3s-fx')) t.insertAdjacentHTML('beforeend', P3_FX_HTML); t.classList.add('p3s', 'p3s-' + it.fx); if(it.tier !== 'S1' && fxAtLeast('med')) t.classList.add('p3s-move'); },
      play(a){ a.T(a.$('.is-new'), 'clipPath', [[300, 'circle(0% at 50% 50%)', OUT], [950, 'circle(75% at 50% 50%)']]); a.$$('.card-tile').forEach(t=> a.T(t, 'scale', [[120, '1'], [300, '.92', POP], [560, '1.06'], [900, '1']])); a.bits(W/2, H/2, 16, 320); a.S(300, 'chestReveal', 4, 1); }}; },
  // your favourite card lands with it, twice
  arrival(it){ return {html: tile(favourite(), 'is-new'), ms: 2300, play(a){ const c = a.$('.card-tile'), t = [60, 1180]; a.T(c, 'translate', t.flatMap(x=> [[x, '0px -230px', IN], [x + 300, '0px 0px'], [x + 960, '0px 0px', 'step-end']]).slice(0, -1)); a.T(c, 'scale', t.flatMap(x=> [[x + 300, '1 1'], [x + 350, '1.08 .93'], [x + 470, '1 1']]));
      t.forEach(x=>{ a.at(x + 300, ()=>{ kit('chestThud'); try{ V().cardArrival(c, slug(it), {}); }catch(e){} }); }); }}; },
  // your favourite card leaves with it, and comes back
  farewell(it){ return {html: tile(favourite(), 'is-new'), ms: 2100, play(a){ const c = a.$('.card-tile'); a.T(c, 'opacity', [[420, 1], [900, 0], [1600, 0], [1850, 1]]); a.T(c, 'scale', [[420, '1'], [900, '.86'], [1600, '.86', POP], [1850, '1']]); a.T(c, 'translate', [[300, '0px 0px'], [420, '-4px 0px'], [480, '4px 0px'], [540, '0px 0px']]);
      a.at(420, ()=>{ kit('lootPop', 1); try{ V().cardFarewell(c, slug(it), {}); }catch(e){} }); a.S(1620, 'lootPop', 5); }}; },
  // the card turns over, and two more slide out from behind it
  'card-back'(it){ const b = `<i class="bw-back bk-unit${p3BackCls({back: it})}"></i>`; return {html: `<div class="arv-fan is-l">${b}</div><div class="arv-fan is-r">${b}</div><div class="arv-flip"><span>${tile(favourite())}</span><span>${b}</span></div>`, ms: 1500, play(a){
      a.T(a.$('.arv-flip'), 'rotate', [[200, 'y 0deg', 'cubic-bezier(.5,0,.3,1)'], [760, 'y 180deg']]); a.T(a.$('.arv-flip'), 'translate', [[200, '0px 0px', OUT], [480, '0px -18px', IN], [760, '0px 0px']]);
      [['.is-l', -1], ['.is-r', 1]].forEach(([s, d])=>{ a.T(a.$(s), 'opacity', [[780, 0, 'step-end'], [781, 1]]); a.T(a.$(s), 'rotate', [[800, '0deg', POP], [1150, 14*d + 'deg']]); a.T(a.$(s), 'translate', [[800, '0px 0px', POP], [1150, 44*d + 'px 10px']]); });
      a.S(220, 'swiftZip'); a.S(800, 'lootPop', 3); a.S(900, 'lootPop', 5); a.bits(W/2, H/2, 12, 800); }}; },
  // four planks fly in and are nailed on, one a side
  'board-frame'(it){ const img = ART[it.id] ? artUrl(ART[it.id]) : ''; return {html: board(MEADOW(), ['t', 'r', 'b', 'l'].map(s=> `<i class="arv-fr is-${s}${img ? '' : ' is-plain'}" style="${img ? `background-image:url(${img})` : ''}"></i>`).join('')) + (img ? '' : big(it, 'is-crest')), ms: 1600, play(a){ const bd = a.$('.arv-bd'), sh = [];
      [['.is-t', 0, -150, 50, 6], ['.is-r', 190, 0, 94, 50], ['.is-b', 0, 150, 50, 94], ['.is-l', -190, 0, 6, 50]].forEach(([s, x, y, bx, by], k)=>{ const t = 120 + k*290, e = a.$('.arv-fr' + s); a.T(e, 'translate', [[t, `${x}px ${y}px`, IN], [t + 230, '0px 0px']]); a.T(e, 'opacity', [[t, 0], [t + 60, 1]]); sh.push([t + 230, '0px 0px'], [t + 262, `${-Math.sign(x)*4}px ${-Math.sign(y)*4}px`], [t + 300, '0px 0px']);
        const p = a.box(bd); a.bits(p.x - p.w/2 + bx/100*p.w, p.y - p.h/2 + by/100*p.h, 6, t + 230, '#e8dcc0'); a.S(t + 230, 'chestThud'); });
      a.T(bd, 'translate', sh); a.T(bd, 'scale', [[1290, '1', OUT], [1370, '1.05'], [1540, '1']]); a.S(1300, 'lootPop', 6); const c = a.$('.is-crest'); if(c) a.T(c, 'scale', [[1200, '0', POP], [1450, '1']]); }}; },
  // the ground changes under the cards
  battlefield(it){ return {html: board(MEADOW(), ART[it.id] ? `<div class="arv-bg is-new" style="background-image:url(${artUrl(ART[it.id])})"></div>` : `<div class="arv-bg is-new is-plain">${glyph(it)}</div>`), ms: 1350, play(a){ a.T(a.$('.arv-bg.is-new'), 'clipPath', [[250, 'circle(0% at 50% 50%)', 'ease-in-out'], [1000, 'circle(75% at 50% 50%)']]);
      a.$$('.arv-row i').forEach((e, k)=>{ const t = 400 + (k % 3)*70 + (k > 2 ? 40 : 0); a.T(e, 'translate', [[t, '0px 0px', OUT], [t + 120, '0px -9px', IN], [t + 250, '0px 0px']]); }); a.S(250, 'swiftZip'); a.S(1000, 'lootPop', 4); }}; },
  // what lies on the board: lane marks drop between the rows, bramble climbs the edges, a plate lands on a card, a flourish goes round a side
  'lane-pip'(it){ return {html: board(MEADOW(), [22, 50, 78].map(x=> big(it, 'is-pip', `left:${x}%;top:50%`)).join('')), ms: 1250, play(a){ a.$$('.is-pip').forEach((e, k)=>{ const t = 150 + k*240; a.T(e, 'translate', [[t, '0px -170px', IN], [t + 260, '0px 0px', OUT], [t + 340, '0px -12px', IN], [t + 430, '0px 0px']]); a.S(t + 260, 'lootPop', 2 + k*2); }); }}; },
  'bramble-look'(it){ const P = [[4, 92], [3, 66], [5, 38], [4, 12], [30, 4], [96, 92], [97, 64], [95, 36], [96, 10], [70, 4]]; return {html: board(MEADOW(), P.map(([x, y])=> big(it, 'is-vine', `left:${x}%;top:${y}%`)).join('')), ms: 1350, play(a){ a.$$('.is-vine').forEach((e, k)=>{ const t = 150 + (k % 5)*170; a.T(e, 'scale', [[t, '0', POP], [t + 330, '1']]); a.T(e, 'rotate', [[t, '-50deg'], [t + 330, `${(k % 3 - 1)*14}deg`]]); if(k < 5) a.S(t, 'lootPop', k); }); }}; },
  'trigger-plate'(it){ return {html: board(MEADOW(), big(it, 'is-plate', 'left:50%;top:74%')), ms: 1250, play(a){ const e = a.$('.is-plate'); a.T(e, 'scale', [[200, '3', IN], [520, '1'], [570, '1.2 .8'], [700, '1 1']]); a.T(e, 'opacity', [[200, 0], [280, 1]]); a.T(e, 'rotate', [[200, 'y 0deg'], [520, 'y 360deg']]); a.bits(W/2, H*.68, 10, 520); a.S(520, 'chestThud'); a.S(560, 'lootPop', 4); }}; },
  'tribe-flourish'(it){ return {html: board(MEADOW(), [0, 1, 2, 3, 4, 5].map(()=> big(it, 'is-orb', 'left:50%;top:76%')).join('')), ms: 1700, play(a){ a.$$('.is-orb').forEach((e, k)=>{ const pts = []; for(let j = 0; j <= 12; j++){ const g = k/6*Math.PI*2 + j/12*Math.PI*3; pts.push([150 + j*115, `${(Math.cos(g)*92).toFixed(1)}px ${(Math.sin(g)*34).toFixed(1)}px`]); } a.T(e, 'translate', pts); a.T(e, 'opacity', [[150, 0], [300, 1], [1400, 1], [1600, k ? 0 : 1]]); });
      a.$$('.arv-row:last-child i').forEach((e, k)=> a.T(e, 'translate', [[500 + k*90, '0px 0px', OUT], [620 + k*90, '0px -14px', IN], [760 + k*90, '0px 0px']])); a.S(150, 'swiftZip'); a.S(600, 'lootPop', 3); a.S(900, 'lootPop', 5); }}; },
  // you say it: a bubble pops out of your portrait and the emote plays twice
  emote(it){ return {html: `<div class="arv-me">${avatarHTML(loadAvatar(), 92)}</div><div class="arv-say">${big(it)}</div>`, ms: 1800, play(a){ const s = a.$('.arv-say'), g = a.$('.arv-say .arv-big'), m = a.$('.arv-me'); a.T(s, 'scale', [[250, '0', POP], [560, '1']]); a.T(m, 'translate', [[120, '0px 0px', OUT], [230, '0px -18px', IN], [340, '0px 0px']]); a.T(m, 'scale', [[340, '1 1'], [390, '1.1 .88'], [480, '1 1']]);
      const tr = [], ro = []; [620, 1140].forEach(t=>{ tr.push([t, '0px 0px', OUT], [t + 130, '0px -16px', IN], [t + 260, '0px 0px']); ro.push([t, '0deg'], [t + 90, '-14deg'], [t + 230, '14deg'], [t + 380, '0deg']); a.S(t, 'lootPop', t > 1000 ? 6 : 3); }); a.T(g, 'translate', tr); a.T(g, 'rotate', ro); a.S(260, 'swiftZip'); }}; },
  // a stretch of road: a marker drops on its stop; a trail follows your step
  'map-marker'(it){ return {html: road(it, [[72, 34]], 'is-pin'), ms: 1200, play(a){ const e = a.$('.is-pin'), r = a.$('.arv-ring'), p = a.box(e); a.T(e, 'translate', [[120, '0px -190px', IN], [440, '0px 0px', OUT], [550, '0px -22px', IN], [680, '0px 0px']]); r.style.left = '72%'; r.style.top = '40%'; a.T(r, 'opacity', [[440, 0, 'step-end'], [441, 1], [1000, 0]]); a.T(r, 'scale', [[440, '.3', OUT], [1000, '2.6']]); a.bits(p.x, p.y + 14, 8, 440, '#e8dcc0'); a.S(440, 'chestThud'); a.S(680, 'lootPop', 4); }}; },
  trail(it){ return {html: road(it, ROAD, 'is-step') + `<span class="arv-walker">${avatarHTML(loadAvatar(), 46)}</span>`, ms: 1800, play(a){ const w = a.$('.arv-walker'), n = ROAD.length, pos = ([x, y])=> `${(x/100*300).toFixed(1)}px ${(y/100*190 - 26).toFixed(1)}px`; a.T(w, 'translate', ROAD.flatMap((p, k)=>{ const t = 120 + k*230, q = ROAD[k + 1]; return q ? [[t, pos(p), OUT], [t + 110, pos([(p[0] + q[0])/2, (p[1] + q[1])/2 - 6]), IN]] : [[t, pos(p)]]; }));
      a.$$('.is-step').forEach((e, k)=>{ const t = 120 + k*230 + 120; if(k === n - 1){ a.T(e, 'opacity', [[0, 0]]); return; } a.T(e, 'scale', [[t, '0', POP], [t + 220, '1']]); a.S(t, 'tokenTock'); }); }}; },
  // a fanfare: the horn, and its notes
  'victory-sting'(it){ return {html: `<div class="arv-horn">${big(it)}</div>` + [0, 1, 2, 3, 4, 5].map(k=> `<span class="arv-note">${k % 2 ? '♪' : '♫'}</span>`).join(''), ms: 1700, play(a){ const h = a.$('.arv-horn'); a.T(h, 'rotate', [[150, '0deg'], [350, '-16deg'], [1200, '-16deg'], [1400, '0deg']]); const sc = [[200, '1']]; [300, 520, 740, 960].forEach((t, k)=>{ sc.push([t, '1'], [t + 60, k === 3 ? '1.3' : '1.14'], [t + 180, '1']); a.S(t, 'chestReveal', k === 3 ? 5 : 0, [1, 1.26, 1.5, 2][k]); }); a.T(h, 'scale', sc);
      a.$$('.arv-note').forEach((e, k)=>{ const t = 300 + k*130, g = -1.35 + k*.42; a.T(e, 'translate', [[t, '0px 0px', OUT], [t + 620, `${(Math.cos(g - .6)*120).toFixed(0)}px ${(-58 - (k % 3)*22)}px`]]); a.T(e, 'opacity', [[t, 0], [t + 80, 1], [t + 420, 1], [t + 620, 0]]); }); }}; },
  // a book shuts and wears its new cover
  'codex-cover'(it){ return {html: `<div class="arv-book"><i class="arv-page"></i><div class="arv-cover"><span>${glyph(it)}</span></div></div>`, ms: 1250, play(a){ const c = a.$('.arv-cover'), b = a.$('.arv-book'); a.T(c, 'rotate', [[200, 'y -168deg', IN], [760, 'y 0deg']]); a.T(b, 'translate', [[200, '55px 0px', IN], [760, '0px 0px']]); a.T(b, 'scale', [[760, '1 1'], [820, '1.07 .95'], [960, '1 1']]); a.bits(W/2, H/2 + 60, 10, 760, '#e8dcc0'); a.S(260, 'swiftZip'); a.S(760, 'chestThud'); }}; },
  // the Expedition's: three hearts beat, a tally counts up, the stamp comes down, the ring closes round your Level
  'ex-heart'(it){ return {html: `<div class="arv-line">${big(it).repeat(3)}</div>`, ms: 1400, play(a){ a.$$('.arv-big').forEach((e, k)=>{ const t = 150 + k*220; a.T(e, 'scale', [[t, '0', POP], [t + 260, '1'], [960, '1', OUT], [1040, '1.25'], [1120, '1'], [1180, '1.16'], [1300, '1']]); a.S(t, 'lootPop', 2 + k); }); a.S(960, 'heartbeat', false); }}; },
  'ex-tally'(it){ return {html: `<div class="arv-line is-small">${big(it).repeat(5)}</div>`, ms: 1400, play(a){ a.$$('.arv-big').forEach((e, k)=>{ const t = 150 + k*190; a.T(e, 'translate', [[t, '0px -130px', IN], [t + 220, '0px 0px', OUT], [t + 290, '0px -9px', IN], [t + 360, '0px 0px']]); a.T(e, 'opacity', [[t, 0], [t + 60, 1]]); a.S(t + 220, 'chestPing', k*2); }); }}; },
  'ex-stamp'(it){ return {html: `<div class="arv-paper"><i></i><i></i><i></i>${big(it)}</div>`, ms: 1200, play(a){ const e = a.$('.arv-big'), p = a.$('.arv-paper'); a.T(e, 'scale', [[250, '3.4', IN], [520, '1']]); a.T(e, 'opacity', [[250, 0], [400, 1]]); a.T(p, 'translate', [[520, '0px 0px'], [550, '0px 7px'], [600, '0px -4px'], [680, '0px 0px']]); a.bits(W/2, H/2, 12, 520, '#e8dcc0'); a.S(520, 'chestThud'); }}; },
  'ex-badge-frame'(it){ return {html: `<div class="arv-badge is-sweep">${glyph(it)}</div>`, ms: 1300, play(a){ const b = a.$('.arv-badge'); a.T(b, '--arvp', [[200, 0, 'ease-in-out'], [950, 1]]); a.T(b, 'scale', [[950, '1', OUT], [1040, '1.12'], [1200, '1']]); [2, 5, 8].forEach((r, k)=> a.S(260 + k*240, 'chestPing', r)); a.bits(W/2, H/2, 14, 950); }}; },
};
const ROAD = [[8, 86], [24, 66], [42, 74], [58, 50], [74, 58], [90, 30]];
function road(it, pts, cls){ return `<div class="arv-map"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M8 86 L24 66 L42 74 L58 50 L74 58 L90 30"/></svg><i class="arv-ring"></i>${pts.map(([x, y])=> big(it, cls, `left:${x}%;top:${y}%`)).join('')}</div>`; }
const plain = it=> ({html: big(it, 'is-solo'), ms: 900, play(a){ a.T(a.$('.is-solo'), 'scale', [[100, '.2', POP], [480, '1']]); a.bits(W/2, H/2, 12, 380); a.S(300, 'lootPop', 4); }});
const sceneOf = it=>{ try{ return (SCENES[it.category] || plain)(it); }catch(e){ console.warn('arrive', it.id, e); return plain(it); } };

// one scene on its stage: {finish, stop}. still: drawn finished
function run(stage, sc, it, still, name){
  const A = [], timers = new Set(), Z = stage.offsetWidth ? stage.getBoundingClientRect().width/W : 1, col = cos2RarColor(it.rarity), tier = chest1Tier(it.rarity); let over = false;
  stage.innerHTML = sc.html + (sc.extra || ''); stage.dataset.scene = it.category; if(sc.mount) try{ sc.mount(stage); }catch(e){}
  stage.querySelectorAll('.arv-cd').forEach(e=>{ const t = e.firstElementChild, r = t && t.getBoundingClientRect(); if(r && r.height) t.style.zoom = String(Math.min(1.4, 214/(r.height/Z))); });
  if(still) return {finish(){}, stop(){}, done: Promise.resolve()};
  const a = {ms: sc.ms, $: s=> stage.querySelector(s), $$: s=> [...stage.querySelectorAll(s)], T(el, prop, pts){ if(!el) return; const x = V().track(el, prop, pts, sc.ms); if(x) A.push(x); },
    at(ms, fn){ const id = setTimeout(()=>{ timers.delete(id); fn(); }, ms); timers.add(id); }, S(ms, ...s){ a.at(ms, ()=> kit(...s)); },
    box(el){ const s = stage.getBoundingClientRect(), r = el.getBoundingClientRect(); return {x: (r.left - s.left + r.width/2)/Z, y: (r.top - s.top + r.height/2)/Z, w: r.width/Z, h: r.height/Z}; },
    bits(x, y, n, ms, c){ if(!fxAtLeast('med')) n = Math.ceil(n/3); n = Math.round(n*(1 + tier*.25)); for(let k = 0; k < n; k++){ const e = document.createElement('i'), g = k/n*Math.PI*2 + Math.random()*.7, d = 20 + Math.random()*(26 + tier*10), z = k % 3 ? 4 : 6; e.className = 'arv-bit'; e.style.cssText = `left:${x - z/2}px;top:${y - z/2}px;width:${z}px;height:${z}px;background:${c || (k % 2 ? col : '#fff6d0')}`; stage.appendChild(e);
      a.T(e, 'translate', [[ms, '0px 0px', OUT], [Math.min(sc.ms, ms + 420), `${(Math.cos(g)*d).toFixed(1)}px ${(Math.sin(g)*d).toFixed(1)}px`]]); a.T(e, 'opacity', [[ms, 0, 'step-end'], [ms + 1, 1], [Math.min(sc.ms, ms + 420), 0]]); } }};
  sc.play(a);
  // the ribbon: unfurls as the thing has landed; a title is written on it with a quill
  const t0 = sc.pen ? 120 : Math.max(0, sc.ms - 480), txt = name.querySelector('b'), pen = name.querySelector('.arv-pen'); a.T(name, 'clipPath', [[t0, 'inset(-30px 50% -10px 50%)', OUT], [t0 + 260, 'inset(-30px -20px -10px -20px)']]);
  if(sc.pen && pen){ const w = txt.getBoundingClientRect().width/Z, e0 = t0 + 260, e1 = sc.ms - 280; a.T(txt, 'clipPath', [[e0, 'inset(0 100% 0 0)'], [e1, 'inset(0 0% 0 0)']]); const pts = []; for(let k = 0; k <= 12; k++) pts.push([e0 + (e1 - e0)*k/12, `${(w*k/12).toFixed(1)}px ${k % 2 ? -5 : 2}px`]); a.T(pen, 'translate', pts); a.T(pen, 'opacity', [[e0 - 60, 0], [e0, 1], [e1, 1], [e1 + 160, 0]]); for(let t = e0; t < e1; t += 130) a.S(t, 'tokenTock'); a.S(e1, 'lootPop', 5); }
  if(tier >= 2) a.S(sc.ms - 120, 'packReveal', tier >= 3 ? 11 : 7);
  let ok; const done = new Promise(r=> ok = r); const end = ()=>{ if(over) return; over = true; timers.forEach(clearTimeout); timers.clear(); A.forEach(x=>{ try{ x.finish(); }catch(e){} }); stage.querySelectorAll('.arv-bit').forEach(e=> e.remove()); ok(); };
  const last = setTimeout(end, sc.ms); if(document.hidden) end();
  return {finish(){ clearTimeout(last); const was = over; end(); return !was; }, stop(){ clearTimeout(last); end(); A.forEach(x=>{ try{ x.cancel(); }catch(e){} }); }, done};
}
const KICK = {art: ['🖼️', 'ui.bb1-won'], drop: ['✨', 'ui.cos2-drop'], pack: ['🎁', 'ui.cos2-pack']};
let cur = null;
function show(list){
  if(cur) cur.close();
  const rank = it=> (COS2_DRAWN.has(it.category) ? 100 : 0) + COS.rank(it.rarity); // what you can see in play beats what comes later
  const all = list.filter(x=> x && x.it).sort((a, b)=> rank(a.it) - rank(b.it)); if(!all.length) return Promise.resolve();
  const packs = all.filter(x=> x.kind === 'pack'), rest = all.filter(x=> x.kind !== 'pack'), many = all.length > MANY, turn = many ? (packs.length ? packs : rest.slice(-1)) : packs.concat(rest), still = !fxAtLeast('low') || reducedMotion() || !V() || !V().track, back = document.activeElement;
  const ov = document.createElement('div'); ov.className = 'modal-overlay cos2-reveal arv' + (still ? ' is-still' : ''); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); document.body.appendChild(ov);
  const unInert = bwInertOthers(ov); let i = -1, shelved = false, scene = null, unHold = null, gone = false, tm = 0, resolve; const done = new Promise(r=> resolve = r);
  const close = ()=>{ if(gone) return; gone = true; clearTimeout(tm); if(scene) scene.stop(); if(unHold) unHold(); document.removeEventListener('keydown', onKey, true); unInert(); ov.remove(); if(cur === api) cur = null; try{ if(back && back.isConnected && back !== document.body) back.focus({preventScroll: true}); }catch(e){} resolve(); };
  const onKey = e=>{ if(e.key !== 'Escape') return; e.preventDefault(); e.stopPropagation(); close(); };
  const focus = s=> setTimeout(()=>{ const b = !gone && ov.querySelector(s); if(b) b.focus({preventScroll: true}); }, 30);
  const next = ()=>{ clearTimeout(tm); if(shelved) close(); else if(i + 1 < turn.length) step(); else if(many) shelf(); else close(); };
  function step(){ if(scene) scene.stop(); const x = turn[++i], it = x.it, k = KICK[x.kind] || ['🎨', COS2_CAT_TX[it.category]], more = i + 1 < turn.length || many, tier = chest1Tier(it.rarity), later = !COS2_DRAWN.has(it.category);
    ov.style.setProperty('--cos-r', cos2RarColor(it.rarity)); ov.dataset.tier = tier; ov.setAttribute('aria-label', TX(k[1]) + ': ' + _t(it.name));
    ov.innerHTML = `<i class="arv-rays" aria-hidden="true"></i><div class="modal arv-col"><div class="cos2-reveal-kick">${k[0]} ${escapeHtml(TX(k[1]))}${turn.length > 1 ? ` <span class="arv-of">${i + 1}/${turn.length}</span>` : ''}</div>
      <div class="arv-view"><div class="arv-stage" aria-hidden="true"></div></div>
      <div class="arv-txt"><div class="arv-name${_t(it.name).length > 20 ? ' is-long' : ''}"><b>${escapeHtml(_t(it.name))}</b><i class="arv-pen" aria-hidden="true">🪶</i></div><small>${escapeHtml(rarityLabelOf(it.rarity))} · ${escapeHtml(TX(COS2_CAT_TX[it.category]))}</small>${later ? `<small class="arv-later">${escapeHtml(TX('ui.cos2-later'))}</small>` : ''}
      <div class="cos2-reveal-btns"><button type="button" class="btn primary" data-act="wear">${escapeHtml(TX('ui.cos2-wear-it'))}</button><button type="button" class="btn" data-act="ok">${escapeHtml(more ? TX('ui.deck2-next') : _t('Continue'))}</button></div>${all.length > 1 ? `<small class="arv-hint">${escapeHtml(TX('ui.open1-hold', {n: all.length}))}</small>` : ''}</div></div>`;
    scene = run(ov.querySelector('.arv-stage'), sceneOf(it), it, still, ov.querySelector('.arv-name')); if(still) kit('lootPop', 4); focus('[data-act="wear"]'); }
  // everything at once: a tile a thing, a tap puts it on
  function shelf(){ if(gone) return; clearTimeout(tm); if(scene){ scene.stop(); scene = null; } if(unHold){ unHold(); unHold = null; } shelved = true; const top = all[all.length - 1].it; ov.style.setProperty('--cos-r', cos2RarColor(top.rarity)); const t = TX('ui.cos2-toast-new-n', {n: all.length}); ov.setAttribute('aria-label', t);
    ov.innerHTML = `<i class="arv-rays" aria-hidden="true"></i><div class="modal arv-col is-shelf"><div class="cos2-reveal-kick">${escapeHtml(t)}</div><div class="cos2-grid">${all.slice().reverse().map(({it}, k)=> `<button type="button" class="cos2-tile" data-arv-id="${escapeAttr(it.id)}" style="--cos-r:${cos2RarColor(it.rarity)};--k:${k}"><span class="cos2-glyph" aria-hidden="true">${glyph(it)}</span><span class="cos2-nm">${escapeHtml(_t(it.name))}</span><small></small></button>`).join('')}</div>
      <div class="cos2-reveal-btns"><button type="button" class="btn primary" data-act="ok">${escapeHtml(_t('Continue'))}</button></div></div>`; paint(); if(!still) all.slice(0, 8).forEach((x, k)=> setTimeout(()=>{ if(!gone) kit('lootPop', k); }, 60*k)); focus('[data-act="ok"]'); }
  const paint = ()=>{ const c = COS.load(); ov.querySelectorAll('[data-arv-id]').forEach(b=>{ const it = COS.item(b.dataset.arvId), on = Object.values(c.worn).includes(it.id); b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); b.querySelector('small').textContent = on ? '✓ ' + TX('ui.cos2-worn') : TX('ui.cos2-wear-it'); }); };
  ov.addEventListener('click', e=>{ const b = e.target.closest('button'); if(!b){ if(scene) scene.finish(); return; }
    if(b.dataset.arvId){ cos2WearNow(COS.item(b.dataset.arvId)); kit('lootPop', 5); paint(); return; }
    if(b.dataset.act === 'wear'){ if(b.classList.contains('is-on')) return next(); cos2WearNow(turn[i].it); if(scene) scene.finish(); b.classList.add('is-on'); b.textContent = '✓ ' + TX('ui.cos2-worn'); kit('chestReveal', 3, 1.2); if(!still) try{ ov.querySelector('.arv-stage').animate([{translate: '0px 0px'}, {translate: '0px -12px', offset: .35, easing: 'ease-in'}, {translate: '0px 0px'}], {duration: 320, easing: 'ease-out'}); }catch(x){} tm = setTimeout(next, still ? 300 : 620); return; }
    next(); });
  document.addEventListener('keydown', onKey, true);
  const api = {ov, close, get i(){ return i; }, get scene(){ return scene; }}; cur = api;
  if(all.length > 1 && V() && V().holdAnywhere) unHold = V().holdAnywhere(ov, shelf);
  step(); return done;
}
return {show, stop(){ if(cur) cur.close(); }, state: ()=> cur, scenes: ()=> Object.keys(SCENES)};
})();
