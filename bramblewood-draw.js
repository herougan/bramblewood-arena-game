// 2027-01-02 (package DRAW1, owner 02:53: "how to make multiplayer more engaging"; idea 10 of docs/design/act10): draw it, then fight with it. Before the first hand of a fight
// by link both draw a card of their own deck, then each sees the other's lines appear and picks one of four names. The card fights as it was drawn, this one fight; not guessed,
// a little crooked. A late file of its own (ensureGroup('draw')). The fight is on already and waits under this page; nothing here can hold it up. Knowledge: docs/knowledge/multiplayer.md, part 3.
// One kind of message, event `draw` on the match's own sealed channel: the sender's whole state (what is drawn, which lines count, the guess, the numbers still missing) and the next
// lines. Sent every 2 s and at each change, so a lost one heals. Nothing is stored; the pictures go with the match.
var DR1_W = 300, DR1_H = 400, DR1_LINE = 9, DR1_INK = ['#5c9440', '#8a5a2b', '#cf4632', '#3f82c9', '#2c1b10'], DR1_PAPER = '#f6ecd2'; // the paper's own units; colour = its place in the list
var DR1_STROKES = 120, DR1_NUMS = 400, DR1_PTS = 150, DR1_INTS = 20000, DR1_MSG = 6000; // lines that count, lines ever drawn (undone ones too), points of a line, numbers kept of a friend's, characters of lines in one message
var DR1_MS = {pick: 12000, draw: 40000, guess: 20000, told: 1500, quiet: 9000, late: 4000, show: 9000, all: 110000, say: 2000}; // quiet: no word from the friend; late: lines that never came; told: right or wrong stays this long
// What can be drawn and guessed: the animal a card's name says (the last one it says). 1 a shape everybody knows, 2 harder. The four names are of one kind of difficulty and four different animals
var DR1_KIN = [
  ['snail', 1, 'snail|slug'], ['turtle', 1, 'turtle|tortoise'], ['cat', 1, 'cat|tomcat|kitten'], ['dog', 1, 'dog|hound|terrier|collie|mastiff'], ['fish', 1, 'fish|minnow|guppy|carp|trout|salmon|cod|tetra|clownfish|pufferfish|sunfish|swordfish|lionfish|catfish'], ['rabbit', 1, 'rabbit|hare|cottontail'],
  ['bee', 1, 'bee|bumblebee|wasp|hornet'], ['snake', 1, 'snake|viper|adder|cobra|python|anaconda|serpent|taipan|krait|cottonmouth'], ['crab', 1, 'crab'], ['hedgehog', 1, 'hedgehog|porcupine|hoglet|echidna'], ['spider', 1, 'spider|tarantula'], ['owl', 1, 'owl'], ['octopus', 1, 'octopus|squid|cuttlefish'],
  ['whale', 1, 'whale|orca|narwhal|beluga'], ['butterfly', 1, 'butterfly|moth'], ['duck', 1, 'duck|duckling|mallard|swan|goose'], ['elephant', 1, 'elephant|mammoth'], ['bat', 1, 'bat'], ['frog', 1, 'frog|toad'], ['mouse', 1, 'mouse|rat|packrat'], ['pig', 1, 'pig|piglet|boar|tuskboar'], ['bear', 1, 'bear|panda'],
  ['fox', 1, 'fox'], ['beetle', 1, 'beetle|ladybird|scarab'], ['ant', 1, 'ant'], ['jelly', 1, 'jelly|jellyfish'], ['shark', 1, 'shark'], ['deer', 1, 'deer|stag|elk|caribou'], ['worm', 1, 'worm|earthworm|eel|leech'], ['scorpion', 1, 'scorpion'], ['star', 1, 'star|starfish'], ['croc', 1, 'crocodile|alligator|caiman'],
  ['camel', 1, 'camel|dromedary'], ['giraffe', 1, 'giraffe'], ['dragon', 1, 'dragon|drakon'], ['dragonfly', 1, 'dragonfly'], ['caterpillar', 1, 'caterpillar'], ['horse', 1, 'horse|colt|zebra|donkey|mule|unicorn'], ['squirrel', 1, 'squirrel|chipmunk'], ['urchin', 1, 'urchin'],
  ['bird', 1, 'bird|eagle|hawk|falcon|raven|crow|magpie|pigeon|sparrow|robin|vulture|condor|finch|parrot|toucan|gull|hummingbird|woodpecker|kingfisher|swift|wren|jay'],
  ['otter', 2, 'otter'], ['badger', 2, 'badger'], ['wolf', 2, 'wolf|jackal|hyena|dhole'], ['beaver', 2, 'beaver|muskrat|nutria|capybara'], ['mole', 2, 'mole|vole|shrew'], ['raccoon', 2, 'raccoon'], ['weasel', 2, 'weasel|stoat|ermine|mink|marten|polecat|wolverine'],
  ['lizard', 2, 'lizard|gecko|iguana|salamander|newt|chameleon|axolotl|komodo'], ['goat', 2, 'goat|ibex|sheep|ram|chamois'], ['cow', 2, 'ox|yak|bison|buffalo|gaur|calf'], ['seal', 2, 'seal|walrus'], ['sloth', 2, 'sloth'], ['pangolin', 2, 'pangolin|armadillo'], ['heron', 2, 'heron|stork|crane|bittern|egret'],
  ['bigcat', 2, 'leopard|jaguar|panther|cheetah|lynx|serval|lion'], ['meerkat', 2, 'meerkat|mongoose|marmot|pika'], ['shrimp', 2, 'shrimp|lobster|crayfish|krill'], ['clam', 2, 'clam|oyster|mussel|barnacle|limpet'], ['fly', 2, 'fly|firefly|gnat|mosquito'], ['cricket', 2, 'cricket|mantis|cicada'], ['ape', 2, 'monkey|ape|gorilla|macaque|gibbon']];
var dr1Words = new Map(DR1_KIN.flatMap(k=> k[2].split('|').map(w=> [w, {k: k[0], tier: k[1]}]))), dr1Kins = new Map(), DR1 = null;
function dr1Kin(id){ // {k, tier} or null
  if(dr1Kins.has(id)) return dr1Kins.get(id); const d = dr1Def(id); let best = null;
  if(d && d.art && !d.token && !d.cardType && !/^test-/.test(id)) String(d.name || '').toLowerCase().split(/[^a-z]+/).forEach(w=>{ best = dr1Words.get(w) || dr1Words.get(w.replace(/s$/, '')) || best; });
  dr1Kins.set(id, best); return best; }
function dr1Def(id){ const defs = getCardDefs(); return typeof id === 'string' && Object.prototype.hasOwnProperty.call(defs, id) ? defs[id] : null; }
function dr1Calm(){ return reducedMotion() || !fxAtLeast('low'); }
function dr1Sfx(k, ...a){ try{ if(SoundKit[k]) SoundKit[k](...a); }catch(e){} }
function dr1Shuffle(l){ const a = l.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// one of each animal from a list of cards, in its order
function dr1One(ids, n, not, real){ const ks = new Set(not || []), out = []; ids.forEach(id=>{ const k = dr1Kin(id); if(out.length < n && k && !ks.has(k.k) && !(real && isUnattainable(dr1Def(id)))){ ks.add(k.k); out.push(id); } }); return out; }
// three of your deck: easy shapes first, then what the friend has met, then any animal. met: a Set (empty until the friend's first word)
function dr1Cands(deck, met){ const worth = id=> (dr1Kin(id).tier === 1 ? 2 : 0) + (met.has(id) ? 1 : 0); return dr1One(dr1Shuffle(deck.filter(id=> dr1Kin(id))).sort((a, b)=> worth(b) - worth(a)), 3); }
// the answer and three more of its difficulty, each another animal, cards you have met before the others
function dr1Names(id){ const a = dr1Kin(id); if(!a) return null; const met = seenCardIds(), pool = dr1Shuffle(Object.keys(getCardDefs()).filter(x=> x !== id && (dr1Kin(x) || {}).tier === a.tier)).sort((x, y)=> met.has(y) - met.has(x));
  return dr1Shuffle([id].concat(dr1One(pool, 3, [a.k], true))); }

// ---- lines. A line: [number, colour, [x, y, x, y, ...]], whole numbers inside the paper
function dr1Clean(x){
  if(!Array.isArray(x) || x.length !== 3) return null; const [n, c, p] = x; if(!Number.isInteger(n) || n < 1 || n > DR1_NUMS || !Number.isInteger(c) || c < 0 || c >= DR1_INK.length || !Array.isArray(p) || p.length < 2 || p.length % 2 || p.length > DR1_PTS * 2) return null;
  return p.every((v, i)=> Number.isInteger(v) && v >= 0 && v <= (i % 2 ? DR1_H : DR1_W)) ? [n, c, p.slice()] : null; }
// a friend's word, built new from what is allowed in it; null when it is none
function dr1Read(p){
  if(!p || typeof p !== 'object' || Array.isArray(p)) return null; const nums = (l, n)=> Array.isArray(l) ? [...new Set(l.slice(0, n).filter(v=> Number.isInteger(v) && v > 0 && v <= DR1_NUMS))] : [], known = id=> dr1Kin(id) ? id : '';
  return {c: known(p.c), ids: nums(p.ids, DR1_STROKES), done: p.done === true, skip: p.skip === true, off: p.off === true, g: p.g === '' ? '' : known(p.g) || null, want: nums(p.want, 40), met: Array.isArray(p.met) ? p.met.slice(0, 40).filter(id=> dr1Def(id)) : [], s: Array.isArray(p.s) ? p.s.slice(0, 40).map(dr1Clean).filter(Boolean) : []}; }
// the points that matter (Ramer-Douglas-Peucker), at most DR1_PTS
function dr1Thin(p){
  const thin = eps=>{ const keep = new Set([0, p.length / 2 - 1]), todo = [[0, p.length / 2 - 1]]; while(todo.length){ const [a, b] = todo.pop(), ax = p[a * 2], ay = p[a * 2 + 1], dx = p[b * 2] - ax, dy = p[b * 2 + 1] - ay, l = dx * dx + dy * dy; let far = eps, at = -1;
      for(let i = a + 1; i < b; i++){ const px = p[i * 2] - ax, py = p[i * 2 + 1] - ay, t = l ? Math.max(0, Math.min(1, (px * dx + py * dy) / l)) : 0, d = Math.hypot(px - t * dx, py - t * dy); if(d > far){ far = d; at = i; } } if(at > 0){ keep.add(at); todo.push([a, at], [at, b]); } }
    return [...keep].sort((a, b)=> a - b).flatMap(i=> [p[i * 2], p[i * 2 + 1]]); };
  let eps = .8, out = p.length > 4 ? thin(eps) : p; while(out.length > DR1_PTS * 2){ eps *= 1.6; out = thin(eps); } return out; }
function dr1Len(p){ let l = 0; for(let i = 2; i < p.length; i += 2) l += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); return l; }
// one line, or its first part (upto: how long a part)
function dr1Line(g, s, upto){
  const p = s[2]; g.strokeStyle = g.fillStyle = DR1_INK[s[1]]; g.lineWidth = DR1_LINE; g.lineCap = g.lineJoin = 'round'; if(p.length === 2){ g.beginPath(); g.arc(p[0], p[1], DR1_LINE * .62, 0, 7); g.fill(); return; }
  const q = [[p[0], p[1]]]; let left = upto == null ? Infinity : upto; for(let i = 2; i < p.length && left > 0; i += 2){ const dx = p[i] - p[i - 2], dy = p[i + 1] - p[i - 1], l = Math.hypot(dx, dy), t = l > left ? left / l : 1; q.push([p[i - 2] + dx * t, p[i - 1] + dy * t]); left -= l; }
  g.beginPath(); g.moveTo(...q[0]); for(let i = 1; i < q.length - 1; i++) g.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); g.lineTo(...q[q.length - 1]); g.stroke(); }
function dr1Ctx(cv){ const g = cv.getContext('2d'); g.setTransform(cv.width / DR1_W, 0, 0, cv.height / DR1_H, 0, 0); g.fillStyle = DR1_PAPER; g.fillRect(0, 0, DR1_W, DR1_H); return g; }
// the card's picture: the drawing where a card shows its art, between the name and the numbers, as large as it goes there (small ones up to 2.2 times)
function dr1Pic(list){ const cv = document.createElement('canvas'); cv.width = DR1_W; cv.height = DR1_H; const g = dr1Ctx(cv), xs = list.flatMap(s=> s[2].filter((v, i)=> !(i % 2))), ys = list.flatMap(s=> s[2].filter((v, i)=> i % 2)), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), k = Math.min(2.2, 250 / (x1 - x0 + 12), 224 / (y1 - y0 + 12));
  g.translate(150 - (x0 + x1) / 2 * k, 196 - (y0 + y1) / 2 * k); g.scale(k, k); list.forEach(s=> dr1Line(g, s)); return new Promise(r=> cv.toBlob(b=> r(b ? URL.createObjectURL(b) : ''))); }

// ---- the talk
function dr1Mine(D){ return D.my.ids.map(n=> D.my.got.get(n)); }
function dr1Theirs(D){ return D.foe.ids.map(n=> D.foe.got.get(n)).filter(Boolean); }
function dr1Kept(D){ return dr1Hidden() && D.foe.done && D.foe.ids.length > 0; } // he drew, and you have muted him
function dr1Hidden(){ return castleEmoteMuted() || !castleEmotesOn(); } // the bell on the friend's castle hides his drawing too, now and in later fights
function dr1Say(D){
  const my = D.my, s = []; let size = 0; for(const n of D.q){ const x = my.got.get(n); if(x){ const l = JSON.stringify(x).length; if(size && size + l > DR1_MSG) break; size += l; s.push(x); } D.q.delete(n); }
  const miss = D.foe.ids.filter(n=> !D.foe.got.has(n)).slice(0, 40); D.saidAt = Date.now(); D.dirty = false;
  try{ liveMatchSub.send({type: 'broadcast', event: 'draw', payload: {c: my.id, ids: my.ids, done: my.done, skip: my.skip, off: D.stage === 'off', g: D.g, want: miss, met: D.foe.id ? [] : D.met, s}}); }catch(e){} }
function dr1In(raw){
  const D = DR1, p = D && D.m === matchState && dr1Read(raw); if(!p) return; const F = D.foe, now = Date.now(); D.heard = now; if(!D.met0){ D.met0 = new Set(p.met); D.dirty = true; } // the first word is answered at once
  if(!F.id && p.c) F.id = p.c; p.s.forEach(s=>{ if(!F.got.has(s[0]) && F.ints + s[2].length <= DR1_INTS){ F.got.set(s[0], s); F.ints += s[2].length; } });
  if(!F.done){ F.ids = p.ids; if(p.done){ F.done = true; F.doneAt = now; } } F.skip = F.skip || (p.skip && !F.done); F.off = p.off; if(F.g === null && p.g !== null && D.my.done) F.g = p.g;
  p.want.forEach(n=>{ if(D.my.got.has(n) && now - (D.sent.get(n) || 0) > 900){ D.sent.set(n, now); D.q.add(n); D.dirty = true; } });
  if(D.stage === 'guess' && !D.raf) dr1Play(D); dr1Step(D); }
// the card's look in this fight (drawnCls, p3ArtOf in arena_app.js): yours as soon as it is drawn, the friend's once you have said what it is, or left the page
function dr1Ready(D){ const F = D.foe; return F.done && !F.skip && F.id && F.ids.length > 0 && (F.ids.every(n=> F.got.has(n)) || Date.now() - F.doneAt > DR1_MS.late) && dr1Theirs(D).length > 0; }
async function dr1Settle(D){
  const F = D.foe; const P = D.pics; if(D.my.done && !P.me) P.me = dr1Pic(dr1Mine(D)).then(u=>{ D.urls.me = u; }); if(D.g !== null && !P.foe && dr1Ready(D)) P.foe = dr1Pic(dr1Theirs(D)).then(u=>{ D.urls.foe = u; }); await Promise.all([P.me, P.foe]); // both are there before the page that shows them
  if(matchState !== D.m) return dr1Free(D); const was = D.m.drawn || {}, now = {};
  if(D.urls.me) now.me = {id: D.my.id, url: D.urls.me, bad: F.g !== null && F.g !== D.my.id, as: F.g, n: D.my.ids.length};
  if(D.urls.foe){ now.foe = {id: F.id, url: D.urls.foe, bad: D.g !== F.id, as: D.g, n: F.ids.length}; D.m._m1Heard = true; } // there is something to mute now
  if(JSON.stringify(now) === JSON.stringify(was)) return; D.m.drawn = now; D.fresh = true; if(D.stage === 'show') dr1Paint(D); }
function dr1Board(D){ const m = D.m; if(matchState !== m || m.resolving || m._peerRound || m.over) return; D.fresh = false; lastBoardSig = {1: null, 2: null}; renderMatchUI(); }
function dr1Free(D){ ['me', 'foe'].forEach(k=>{ const u = D.urls[k]; if(u) URL.revokeObjectURL(u); D.urls[k] = ''; }); }

// ---- the page: pick, draw, guess, wait, show, off
function drawOpen(m){
  if(matchState !== m || m.over || !liveMatchSub) return false; dr1Style(); if(DR1) dr1Shut(DR1); const now = Date.now(), seen = seenCardIds();
  const D = DR1 = {m, name: m.liveOpponentName, deck: m.duelDecks[0], met: m.duelDecks[1].filter(id=> seen.has(id) && dr1Kin(id)).slice(0, 40), met0: null, stage: '', at: now, t0: now, heard: now + 6000 /* his page may open later */, saidAt: 0, dirty: true, fresh: false, sent: new Map(), q: new Set(), ink: 0, urls: {me: '', foe: ''}, pics: {},
    my: {id: '', got: new Map(), ids: [], n: 0, done: false, skip: false}, foe: {id: '', got: new Map(), ids: [], ints: 0, done: false, doneAt: 0, skip: false, off: false, g: null}, g: null, seen: new Map(), landed: {}};
  const el = D.el = document.createElement('div'); el.className = 'dr1-page'; el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); document.body.appendChild(el); document.body.classList.add('dr1-open');
  el.addEventListener('click', e=>{ const b = e.target.closest('[data-dr1]'); if(b && !b.disabled) dr1Tap(D, b.dataset.dr1, b); }); D.key = e=>{ if(document.querySelector('.bw-text-dialog')) return; e.stopPropagation(); if(e.key === 'Escape') return dr1Tap(D, D.stage === 'show' ? 'fight' : 'skip');
    if(e.key === 'Tab'){ const f = [...el.querySelectorAll('button:not(:disabled)')].filter(x=> x.getClientRects().length), i = f.indexOf(document.activeElement); e.preventDefault(); if(f.length) f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } }; document.addEventListener('keydown', D.key, true);
  D.timer = setInterval(()=> dr1Step(D), 250); dr1Go(D, 'pick'); dr1Say(D); return true; }
function dr1Shut(D){ clearInterval(D.timer); cancelAnimationFrame(D.raf); document.removeEventListener('keydown', D.key, true); D.el.remove(); document.body.classList.remove('dr1-open'); if(DR1 === D) DR1 = null; }
function dr1Go(D, stage){ if(D.stage === stage) return; D.stage = stage; D.at = Date.now(); D.dirty = true;
  if(stage === 'pick') D.cands = null; if(stage === 'guess' && D.foe.id) D.names = dr1Names(D.foe.id);
  if(stage === 'off'){ if(D.g === null) D.g = ''; cancelAnimationFrame(D.raf); document.removeEventListener('keydown', D.key, true); D.el.remove(); document.body.classList.remove('dr1-open'); D.m.drawing = false; D.fresh = true; dr1Settle(D).then(()=> dr1Board(D)); return; }
  if(stage === 'show' || stage === 'wait') dr1Settle(D); dr1Paint(D); D.el.focus({preventScroll: true}); if(stage === 'guess') dr1Play(D); }
function dr1Step(D){
  if(DR1 !== D) return; const m = D.m, now = Date.now(), F = D.foe, my = D.my, t = now - D.at; if(matchState !== m || m.over){ dr1Shut(D); if(matchState !== m) dr1Free(D); else{ m.drawing = false; const k = setInterval(()=>{ if(matchState !== m){ clearInterval(k); dr1Free(D); } }, 2000); } return; }
  const quiet = now - D.heard > DR1_MS.quiet; if(D.stage !== 'off' && now - D.t0 > DR1_MS.all) return dr1Go(D, 'off');
  if(D.stage === 'pick'){ if(!D.cands && (D.met0 || t > 1500 || quiet)){ D.cands = dr1Cands(D.deck, D.met0 || new Set()); if(!D.cands.length){ my.skip = true; return dr1Go(D, 'guess'); } dr1Paint(D); } else if(D.cands && t > DR1_MS.pick) dr1Pick(D, D.cands[0]); }
  else if(D.stage === 'draw'){ if(t > DR1_MS.draw) dr1Done(D); }
  else if(D.stage === 'guess'){
    if(!D.names && F.id){ D.names = dr1Names(F.id); dr1Paint(D); } if(D.g === null && (dr1Hidden() || (F.skip && !F.done) || (F.done && !F.ids.length) || F.off && !F.done || quiet || (dr1Ready(D) && now - Math.max(D.at, F.doneAt) > DR1_MS.guess))){ D.g = ''; D.dirty = true; D.gAt = 0; }
    if(D.g !== null && now - (D.gAt || 0) > DR1_MS.told && (!D.g || dr1Ready(D) || quiet)) return dr1Go(D, 'wait'); if(D.wasDone !== F.done){ D.wasDone = F.done; dr1Foot(D); } }
  else if(D.stage === 'wait'){ if(!my.done || F.g !== null || F.off || quiet || t > DR1_MS.guess + DR1_MS.told){ const show = ()=>{ if(DR1 === D && D.stage === 'wait') dr1Go(D, D.m.drawn && (D.m.drawn.me || D.m.drawn.foe) || dr1Kept(D) ? 'show' : 'off'); }; dr1Settle(D).then(show); } }
  else if(D.stage === 'show'){ if(t > DR1_MS.show) return dr1Go(D, 'off'); }
  else if(F.g !== null || F.done) dr1Settle(D); if(D.stage === 'off' && D.fresh) dr1Board(D);
  if(D.stage === 'off' && (F.off || now - D.t0 > DR1_MS.all + 15000) && !D.dirty && (!my.done || F.g !== null || quiet)){ clearInterval(D.timer); D.timer = setInterval(()=>{ if(matchState !== m){ clearInterval(D.timer); dr1Free(D); if(DR1 === D) DR1 = null; } }, 2000); return; }
  const miss = F.ids.some(n=> !F.got.has(n)); if((D.dirty && now - D.saidAt > 220) || now - D.saidAt > (miss ? 700 : DR1_MS.say)){ dr1Say(D); if(D.q.size) D.dirty = true; } }
function dr1Pick(D, id){ D.my.id = id; dr1Sfx('pageTurn'); dr1Go(D, 'draw'); }
function dr1Done(D){ dr1Up(D); if(!D.my.ids.length) D.my.skip = true; else{ D.my.done = true; dr1Sfx('unlockChime'); dr1Settle(D); } dr1Go(D, 'guess'); }
function dr1Tap(D, k, b){
  if(k === 'skip'){ dr1Sfx('uiClick'); if(D.stage === 'pick' || D.stage === 'draw'){ dr1Up(D); D.my.ids = []; D.my.skip = true; return dr1Go(D, 'guess'); } return dr1Go(D, 'off'); }
  if(k === 'fight') return dr1Go(D, 'off'); if(k === 'pick') return dr1Pick(D, b.dataset.id); if(k === 'done') return dr1Done(D);
  if(k === 'ink'){ D.ink = +b.dataset.n; dr1Sfx('uiClick'); D.el.querySelectorAll('[data-dr1="ink"]').forEach(x=> x.setAttribute('aria-pressed', x === b)); return; }
  if(k === 'undo'){ dr1Up(D); D.my.ids = D.my.ids.slice(0, -1); D.dirty = true; dr1Sfx('uiClick'); return dr1Redraw(D); }
  if(k === 'mute'){ try{ localStorage.setItem(CASTLE_MUTE_KEY, '1'); }catch(e){} D.m._m1Heard = true; D.g = D.g || ''; dr1Sfx('uiClick'); showToast(TX('ui.multi1-muted'), 'ok'); if(D.stage === 'show') return dr1Paint(D); return dr1Go(D, 'wait'); }
  if(k === 'name' && D.g === null){ D.g = b.dataset.id; D.gAt = Date.now(); D.dirty = true; const right = D.g === D.foe.id; D.el.querySelectorAll('[data-dr1="name"]').forEach(x=>{ x.disabled = true; x.classList.add(x.dataset.id === D.foe.id ? 'is-right' : x === b ? 'is-wrong' : 'is-off'); }); dr1Sfx(right ? 'unlockChime' : 'castleEmote', right ? undefined : 'oops'); if(!dr1Ready(D)) dr1Foot(D); } }

// ---- drawing
function dr1Redraw(D){ const cv = D.el.querySelector('canvas'); if(!cv) return; const g = dr1Ctx(cv); (D.stage === 'draw' ? dr1Mine(D) : []).forEach(s=> dr1Line(g, s)); const n = D.my.ids.length, set = (k, off)=>{ const b = D.el.querySelector(`[data-dr1="${k}"]`); if(b) b.disabled = off; }; set('undo', !n); set('done', !n); }
function dr1Pen(D, cv){
  let r = null; /* read as the finger comes down, not at each move */ const at = e=> [Math.max(0, Math.min(DR1_W, Math.round((e.clientX - r.left) / r.width * DR1_W))), Math.max(0, Math.min(DR1_H, Math.round((e.clientY - r.top) / r.height * DR1_H)))];
  cv.addEventListener('pointerdown', e=>{ if(D.pen || e.button || D.stage !== 'draw' || D.my.ids.length >= DR1_STROKES || D.my.n >= DR1_NUMS) return; e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(x){} r = cv.getBoundingClientRect(); D.pen = {id: e.pointerId, c: D.ink, p: at(e)}; dr1Line(dr1Keep(cv), [0, D.ink, D.pen.p]); });
  cv.addEventListener('pointermove', e=>{ const P = D.pen; if(!P || P.id !== e.pointerId) return; const g = dr1Keep(cv); (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(x=>{ const [a, b] = at(x), n = P.p.length, px = P.p[n - 2], py = P.p[n - 1]; if(n > 6000 || Math.hypot(a - px, b - py) < 2) return; P.p.push(a, b); dr1Line(g, [0, P.c, [px, py, a, b]]); }); });
  const up = e=>{ if(D.pen && D.pen.id === e.pointerId) dr1Up(D); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('lostpointercapture', up); }
function dr1Keep(cv){ const g = cv.getContext('2d'); g.setTransform(cv.width / DR1_W, 0, 0, cv.height / DR1_H, 0, 0); return g; }
function dr1Up(D){ const P = D.pen; if(!P) return; D.pen = null; const my = D.my, n = ++my.n; my.got.set(n, [n, P.c, dr1Thin(P.p)]); my.ids = my.ids.concat(n); D.q.add(n); D.dirty = true; dr1Redraw(D); }
// the friend's lines, in the order he drew them; while he still draws, as they come. Less motion: they stand at once
function dr1Play(D){
  const cv = D.el.querySelector('canvas'); if(!cv || D.stage !== 'guess') return; let last = performance.now();
  const frame = now=>{ if(DR1 !== D || D.stage !== 'guess') return; const list = dr1Theirs(D), calm = dr1Calm(), rest = list.reduce((t, s)=>{ const q = D.seen.get(s[0]); return t + (q === true ? 0 : dr1Len(s[2]) + 30 - (q || 0)); }, 0); let go = calm ? Infinity : Math.min(60, now - last) * Math.max(.45, rest / 4500); last = now;
    const sig = D.foe.ids.join() + ':' + list.length; if(rest || sig !== D.sig){ D.sig = sig; const g = dr1Ctx(cv); for(const s of list){ let q = D.seen.get(s[0]); if(q === undefined) q = 0; if(q !== true){ const l = dr1Len(s[2]) + 30; if(go <= 0 && !q) break; const step = Math.min(go, l - q); go -= step; q = q + step >= l ? true : q + step; D.seen.set(s[0], q); } dr1Line(g, s, q === true ? null : q); if(q !== true) break; } const pen = D.el.querySelector('.dr1-none'); if(pen && list.length) pen.remove(); }
    D.raf = list.some(s=> D.seen.get(s[0]) !== true) ? requestAnimationFrame(frame) : 0; }; cancelAnimationFrame(D.raf); D.raf = requestAnimationFrame(frame); }

// ---- what it looks like
function dr1Foot(D){ const p = D.el.querySelector('.dr1-line'), F = D.foe; if(!p) return; p.textContent = D.stage === 'guess' && D.g !== null && !F.done ? TX('ui.draw1-what', {name: D.name}) : TX('ui.draw1-guess'); }
function dr1Paint(D){
  const nm = id=> escapeHtml(gdNameOf(dr1Def(id))), t = (k, o)=> escapeHtml(TX('ui.draw1-' + k, o)), el = D.el, S = D.stage, paper = `<canvas class="dr1-paper" width="600" height="800"${S === 'draw' ? '' : ' aria-hidden="true"'}></canvas>`; let title = '', body = '', foot = '', bell = '';
  if(S === 'pick'){ title = TX('ui.draw1-pick'); body = `<div class="dr1-cards">${(D.cands || []).map(id=> `<button type="button" class="dr1-pick" data-dr1="pick" data-id="${escapeAttr(id)}"><span class="dr1-card">${cardTileHTML(dr1Def(id), {inPlay: true, size: 'compact'})}</span><b>${nm(id)}</b></button>`).join('')}</div>`; }
  if(S === 'draw'){ title = TX('ui.draw1-draw', {card: gdNameOf(dr1Def(D.my.id))}); body = paper; foot = `<div class="dr1-tray" role="group">${DR1_INK.map((c, i)=> `<button type="button" class="dr1-ink" data-dr1="ink" data-n="${i}" aria-pressed="${i === D.ink}" aria-label="${escapeAttr(TX('ui.draw1-ink', {n: i + 1}))}"><i style="background:${c}"></i></button>`).join('')}<button type="button" class="dr1-undo" data-dr1="undo" aria-label="${escapeAttr(_t('Undo'))}" title="${escapeAttr(_t('Undo'))}" disabled>↩</button></div><p class="dr1-line">${t('line', {name: D.name})}</p><button type="button" class="dr1-go" data-dr1="done" disabled>${escapeHtml(_t('Done'))}</button>`; }
  if(S === 'guess'){ title = TX('ui.draw1-what', {name: D.name}); bell = `<button type="button" class="dr1-bell" data-dr1="mute" aria-label="${escapeAttr(TX('ui.multi1-mute'))}" title="${escapeAttr(TX('ui.multi1-mute'))}">🔔</button>`; body = `<div class="dr1-hold">${paper}${dr1Theirs(D).length ? '' : `<p class="dr1-none"><i aria-hidden="true">✏️</i><span>${t('pencil', {name: D.name})}</span></p>`}</div>`;
    foot = `<div class="dr1-names">${D.names ? D.names.map(id=> `<button type="button" data-dr1="name" data-id="${escapeAttr(id)}">${nm(id)}</button>`).join('') : ''}</div><p class="dr1-line">${t('guess')}</p>`; }
  if(S === 'wait'){ title = TX('ui.draw1-wait', {name: D.name}); body = D.urls.me ? `<div class="dr1-hold"><img class="dr1-paper" src="${D.urls.me}" alt=""></div>` : ''; }
  if(S === 'show'){ title = TX('ui.draw1-show'); body = `<div class="dr1-two">${['me', 'foe'].map(k=> dr1Side(D, k)).join('')}</div>`; foot = `<button type="button" class="dr1-go" data-dr1="fight">⚔️ ${escapeHtml(_t('Fight'))}</button>`; if(D.m.drawn && D.m.drawn.foe && !dr1Hidden()) bell = `<button type="button" class="dr1-bell" data-dr1="mute" aria-label="${escapeAttr(TX('ui.multi1-mute'))}" title="${escapeAttr(TX('ui.multi1-mute'))}">🔔</button>`; }
  const ms = S === 'draw' ? DR1_MS.draw : 0; el.dataset.stage = S; el.setAttribute('aria-label', title); el.innerHTML = `<div class="dr1-head"><h2 aria-live="polite">${escapeHtml(title)}</h2>${bell}${S === 'show' ? '' : `<button type="button" class="dr1-skip" data-dr1="skip">${escapeHtml(_t('Skip'))}</button>`}${ms ? `<span class="dr1-bar" aria-hidden="true"><i style="animation-duration:${ms}ms"></i></span>` : ''}</div><div class="dr1-body">${body}</div><div class="dr1-foot">${foot}</div>`;
  const cv = el.querySelector('canvas'); if(cv){ dr1Ctx(cv); if(S === 'draw'){ dr1Pen(D, cv); dr1Redraw(D); } else{ D.sig = ''; dr1Play(D); } } if(S === 'show'){ const b = el.querySelector('.dr1-go'); b.focus({preventScroll: true}); } }
// who speaks for a castle; two friends of one kind are two creatures, the same two on both pages (as at the high five)
function dr1Who(m, me){ const a = castleMyCast(), b = Object.prototype.hasOwnProperty.call(CASTLE_CAST, m.duel.who) ? m.duel.who : 'courier', alt = a === 'hedgehog' ? 'frog' : 'hedgehog'; return a !== b ? me ? a : b : me === !!m.duel.host ? a : alt; }
// one of the two as it goes into the fight; not guessed: its castle's creature says something about it
function dr1Quip(a){ return TX('ui.draw1-say' + (a.n % 3 + 1)); }
function dr1Side(D, k){
  const a = D.m.drawn && D.m.drawn[k], me = k === 'me', hidden = !me && dr1Kept(D), tag = `<b class="dr1-who">${me ? escapeHtml(_t('You')) : `<span translate="no">${escapeHtml(D.name)}</span>`}</b>`; if(!a && !hidden) return '';
  if(hidden) return `<div class="dr1-col is-hidden">${tag}<p>🔇 ${escapeHtml(TX('ui.draw1-hidden', {name: D.name}))}</p></div>`;
  return `<div class="dr1-col is-${k}${a.bad ? ' is-bad' : ''}">${tag}<span class="dr1-card">${cardTileHTML(dr1Def(a.id), {inPlay: true, size: 'compact', extraClass: p3TileCls(a.id, 'board', me ? localPid(D.m) : 3 - localPid(D.m))})}</span><b class="dr1-nm">${escapeHtml(gdNameOf(dr1Def(a.id)))}</b><p class="dr1-cap">${escapeHtml(!a.bad ? a.as ? '✔ ' + TX('ui.draw1-yes') : '' : a.as ? TX('ui.draw1-no', {card: gdNameOf(dr1Def(a.as))}) : TX('ui.draw1-none'))}</p>${a.bad ? `<span class="dr1-quip"><img src="${castleCastSrc(dr1Who(D.m, me))}" alt=""><em>${escapeHtml(dr1Quip(a))}</em></span>` : ''}</div>`; }
// it lands on the board for the first time and nobody had guessed it: one castle asks, the other is proud of it
function dr1Landed(el){
  const m = matchState, t = el && el.querySelector('.card-tile.dr1'); if(!m || !m.drawn || !t) return; const k = t.classList.contains('dr1-me') ? 'me' : 'foe', a = m.drawn[k]; if(!a || (DR1 && DR1.landed[k])) return; if(DR1) DR1.landed[k] = true; if(!a.bad || !castleEmotesOn()) return;
  const mine = castleEmoteSide(m), other = mine === 'A' ? 'B' : 'A', [his, asks] = k === 'me' ? [mine, other] : [other, mine], say = (s, e, text)=>{ if(matchState === m && !m.over) castleEmoteShow(s, {e, who: dr1Who(m, s === mine), say: text}); };
  setTimeout(()=> say(asks, 'think', TX('ui.draw1-potato')), 500); setTimeout(()=> say(his, 'gg', dr1Quip(a)), 1900); }
function dr1Style(){
  if(document.getElementById('dr1Style')) return; const s = document.createElement('style'); s.id = 'dr1Style';
  s.textContent = `
.dr1-page{--ph:min(100dvh - 292px, (100vw - 28px) * 4 / 3, 560px); position:fixed; inset:0; z-index:1140; display:flex; flex-direction:column; align-items:center; justify-content:safe center; gap:12px; overflow:hidden auto; padding:max(10px, env(safe-area-inset-top, 0px)) 14px max(14px, env(safe-area-inset-bottom, 0px)); box-sizing:border-box; isolation:isolate; background:#1a120c; color:#fff4dc;} .dr1-page:focus{outline:none;}
.dr1-page::before{content:''; position:fixed; inset:0; z-index:-1; background:linear-gradient(rgba(20,13,8,.72), rgba(20,13,8,.84)), var(--dr1-bg) center/cover no-repeat; image-rendering:pixelated;}
.dr1-head{flex:none; width:min(520px, 100%); display:grid; grid-template-columns:1fr auto auto; align-items:center; gap:8px 10px;} .dr1-head h2{margin:0; min-height:52px; display:flex; align-items:center; font:800 23px/1.15 'Baloo 2',system-ui,sans-serif; color:#fff4dc; overflow-wrap:anywhere;}
.dr1-skip, .dr1-bell{min-width:44px; min-height:44px; padding:6px 14px; border:0; border-radius:14px; background:rgba(255,233,189,.18); color:#ffe9bd; font:800 16px/1 'Baloo 2',system-ui,sans-serif; cursor:pointer;} .dr1-bell{padding:6px; font-size:19px;}
.dr1-bar{grid-column:1 / -1; height:10px; border-radius:6px; background:rgba(0,0,0,.45); overflow:hidden;} .dr1-bar i{display:block; height:100%; border-radius:6px; background:#f0b93f; transform-origin:0 50%; animation:dr1Bar linear both;} @keyframes dr1Bar{80%{background:#f0b93f;} to{transform:scaleX(0); background:#e0592e;}}
.dr1-body{flex:none; display:flex; justify-content:center; max-width:100%;} .dr1-paper{display:block; height:var(--ph); aspect-ratio:3 / 4; border-radius:10px; background:#f6ecd2; box-shadow:0 0 0 3px #3a2a1a, 0 0 0 5px #e0b85a, 0 10px 24px rgba(0,0,0,.45); user-select:none; -webkit-user-select:none;} .dr1-page[data-stage="draw"] .dr1-paper{touch-action:none; cursor:crosshair;}
.dr1-hold{position:relative;} .dr1-none{position:absolute; inset:0; margin:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; padding:20px; text-align:center; color:#5b4630; font:800 18px/1.25 'Baloo 2',system-ui,sans-serif;} .dr1-none i{font-size:38px; font-style:normal; line-height:1;}
.dr1-foot{flex:none; width:min(460px, 100%); display:flex; flex-direction:column; gap:10px; text-align:center;} .dr1-line{margin:0; font-size:16px; line-height:1.3;}
.dr1-tray{display:flex; justify-content:space-between; gap:4px; padding:6px 8px; border-radius:16px; background:rgba(58,36,19,.92);} .dr1-ink, .dr1-undo{width:48px; height:48px; padding:0; border:0; border-radius:50%; background:none; display:grid; place-items:center; cursor:pointer;} .dr1-ink i{width:36px; height:36px; border-radius:50%; box-shadow:0 0 0 2px rgba(255,244,220,.35);} .dr1-ink[aria-pressed="true"] i{box-shadow:0 0 0 4px #fff4dc; transform:scale(1.08);} .dr1-undo{color:#ffe9bd; font:800 26px/1 system-ui,sans-serif; background:rgba(255,233,189,.14);} .dr1-undo:disabled{opacity:.4; cursor:default;}
.dr1-go{min-height:54px; padding:8px 18px; border:0; border-radius:16px; background:#f0b93f; color:#2b1a08; box-shadow:0 4px 0 #a06e16; font:800 20px/1.2 'Baloo 2',system-ui,sans-serif; cursor:pointer;} .dr1-go:active{transform:translateY(3px); box-shadow:0 1px 0 #a06e16;} .dr1-go:disabled{opacity:.45; cursor:default;}
.dr1-names{display:grid; grid-template-columns:1fr 1fr; gap:10px; min-height:118px;} .dr1-names button{min-height:54px; padding:6px 10px; border:0; border-radius:14px; background:#fff6df; color:#2c1b0e; box-shadow:0 4px 0 #b9a273; font:800 17px/1.15 'Baloo 2',system-ui,sans-serif; cursor:pointer; overflow-wrap:anywhere;} .dr1-names button:disabled{cursor:default; opacity:1;} .dr1-names .is-right{background:#9ad14f; box-shadow:0 4px 0 #4f7f1e;} .dr1-names .is-wrong{background:#e8907a; box-shadow:0 4px 0 #9c3c26;} .dr1-names .is-off.is-off{opacity:.45;} .dr1-names .is-right{animation:dr1Pop .34s ease-out;} .dr1-names .is-wrong{animation:dr1Shake .34s linear;} @keyframes dr1Pop{45%{transform:scale(1.1);}} @keyframes dr1Shake{25%, 75%{transform:translateX(-6px);} 50%{transform:translateX(6px);}}
.dr1-cards{display:flex; flex-wrap:wrap; justify-content:center; gap:14px;} .dr1-pick{display:flex; flex-direction:column; align-items:center; gap:8px; width:clamp(100px, 28vw, 170px); padding:0; border:0; background:none; color:#fff4dc; cursor:pointer;} .dr1-pick b{margin:0 -7px; font:800 clamp(13px, 3.6vw, 17px)/1.15 'Baloo 2',system-ui,sans-serif; overflow-wrap:break-word;} .dr1-page .dr1-card{position:relative; display:block;} .dr1-pick .dr1-card, .dr1-col .dr1-card{width:100%;} .dr1-page .dr1-card .card-tile{width:100%; margin:0; pointer-events:none;} .dr1-page .dr1-card .card-tile > :not(.ico, .stats, .rarity-band, .cf, [class*="frame"], .nm){display:none;} .dr1-pick:hover .dr1-card{transform:translateY(-6px);}
.dr1-two{display:flex; justify-content:center; align-items:flex-start; gap:22px;} .dr1-col{width:min(40vw, 190px); display:flex; flex-direction:column; align-items:center; gap:8px; text-align:center;} .dr1-col .dr1-card{animation:dr1Land .5s cubic-bezier(.2,1.5,.5,1) both;} .dr1-col.is-foe .dr1-card{animation-delay:.22s;} @keyframes dr1Land{from{transform:translateY(-60px) scale(1.5); opacity:0;}}
.dr1-who{max-width:100%; padding:2px 12px; border-radius:10px; background:rgba(0,0,0,.5); font:800 15px/1.4 'Baloo 2',system-ui,sans-serif; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;} .dr1-nm{margin-top:4px; font:800 17px/1.15 'Baloo 2',system-ui,sans-serif; overflow-wrap:anywhere;} .dr1-cap{margin:-4px 0 0; min-height:24px; font:800 17px/1.2 'Baloo 2',system-ui,sans-serif; color:#ffe9bd; overflow-wrap:anywhere;} .dr1-col.is-hidden p{margin:40px 0; font-size:16px; line-height:1.35;}
.dr1-quip{display:flex; flex-direction:column; align-items:center; gap:10px;} .dr1-quip em{order:-1; position:relative; padding:6px 12px; border:2px solid #5b3a1c; border-radius:14px; background:#fff6df; color:#2a1c10; font:800 16px/1.2 'Baloo 2',system-ui,sans-serif;} .dr1-quip em::after{content:''; position:absolute; left:50%; bottom:-8px; width:11px; height:11px; margin-left:-7px; background:#fff6df; border:solid #5b3a1c; border-width:0 2px 2px 0; transform:rotate(45deg);} .dr1-quip img{width:72px; height:72px; object-fit:contain; object-position:50% 100%; image-rendering:pixelated;}
.dr1-page :is(button):focus-visible{outline:3px solid #fff4dc; outline-offset:2px;} body.dr1-open .coach-tip{visibility:hidden;}
.card-tile.dr1.dr1{background:#f6ecd2 !important;} .card-tile.dr1.dr1 > .ico{inset:0 !important; -webkit-mask-image:none !important; mask-image:none !important; background:#f6ecd2;} .card-tile.dr1.dr1 > .ico .card-art-img{position:absolute; left:0; top:0; width:100% !important; height:100% !important; aspect-ratio:auto; object-fit:contain; object-position:50% 50% !important; -webkit-mask-image:none !important; mask-image:none !important; image-rendering:auto;} .card-tile.dr1 > :is(.rarity-band, .p3s-fx){display:none;} .card-tile.dr1-bad{rotate:-4deg;} .dr1-foe.dr1-bad{rotate:4deg;}
@media (min-width:900px) and (min-height:500px){ .dr1-page{--ph:min(100dvh - 130px, 640px);} .dr1-page:is([data-stage="draw"], [data-stage="guess"]){display:grid; grid-template-columns:auto 360px; grid-template-rows:auto auto; gap:22px 34px; align-content:center; justify-content:center;} .dr1-page:is([data-stage="draw"], [data-stage="guess"]) .dr1-body{grid-row:1 / 3;} .dr1-page:is([data-stage="draw"], [data-stage="guess"]) :is(.dr1-head, .dr1-foot){grid-column:2; width:100%;} .dr1-page:is([data-stage="draw"], [data-stage="guess"]) .dr1-head{align-self:end;} .dr1-page:is([data-stage="draw"], [data-stage="guess"]) .dr1-foot{align-self:start;} .dr1-head h2{font-size:27px;} .dr1-col{width:220px;} .dr1-two{gap:60px;} }
@media (max-height:700px){ .dr1-page{--ph:min(100dvh - 262px, (100vw - 28px) * 4 / 3); gap:8px;} .dr1-head h2{font-size:19px; min-height:44px;} .dr1-names{min-height:104px; gap:8px;} .dr1-names button, .dr1-go{min-height:46px; font-size:16px;} .dr1-line{font-size:14px;} .dr1-foot{gap:7px;} .dr1-tray{padding:3px 8px;} .dr1-col{width:min(34vw, 150px);} }
@media (prefers-reduced-motion: reduce){ :is(.dr1-col .dr1-card, .dr1-names button){animation:none !important;} } html[data-fx="none"] :is(.dr1-col .dr1-card, .dr1-names button){animation:none !important;}
`; document.head.appendChild(s); document.documentElement.style.setProperty('--dr1-bg', `url('${artUrl('battlefields/marena')}')`); }
