#!/usr/bin/env node
// 2026-12-25 (package PLAYTEST1, proposal the owner has seen): one simulated player (tools/playtest/personas.json) plays the built page
// from a fresh save: title, tutorial, the road to Map --to, with real taps, touch drags or keys. A SIMULATION, not a person: reading and
// thinking times are assumed per persona. The page is only read (tools/playtest/page.js); every change comes from an input event.
// It logs, per step, minutes and taps; lost fights with engine facts; taps with no effect for 8 s; taps that hit nothing; dialogs and how
// long they stayed; screens opened and left at once; console errors; text still in English. A JPEG at each stuck point (--shots at most).
//   node tools/playtest/play.js --persona skimmer [--minutes 50] [--speed 4] [--to 10] [--out out] [--shots 6] [--state out/skimmer.state.json]
// --state goes on from a run that ran out of minutes (the player closes the game and comes back). Local runs: tools/pipeline/locked.sh --class ui.
// All ten: .github/workflows/playtest.yml. No request leaves the machine (offline guest: no account, no live database).
'use strict';
const fs = require('fs'), path = require('path'), L = require('../modesweep/lib.js'), page = require('./page.js');
const arg = (k, d)=>{ const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const ID = arg('persona', 'skimmer'), P = require('./personas.json')[ID], S = +arg('speed', 4), MIN = +arg('minutes', 50), TO = +arg('to', 10), OUT = arg('out', 'tests/out/playtest'), SHOTS = +arg('shots', 6);
if(!P) throw Error('no persona ' + ID);
fs.mkdirSync(OUT, {recursive: true});
const STATE = arg('state', path.join(OUT, ID + '.state.json')), old = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE)) : null;
const R0 = Date.now(), V0 = old ? old.t : R0;
const log = old ? old.log : {persona: ID, who: P.who, simulated: true, speed: S, end: '', steps: {}, fights: [], events: [], dialogs: {}, errors: [], english: [], places: {}, shots: [], real: 0};
let seed = [...ID].reduce((a, c)=> a * 31 + c.charCodeAt(0) | 0, old ? old.log.fights.length + 7 : 7); const rnd = ()=>{ seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const gauss = ()=> Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.2832 * rnd());
let pg, ctx, cdp, last = null, step = 'title', enOf = {};
const real = ms=> new Promise(r=> setTimeout(r, ms)), virt = s=> real(s * 1000 / S); // s = seconds of the player's time
const ev = (f, a)=> pg.evaluate(f, a);
let taps = 0; // over the whole run
const st = ()=> log.steps[step] || (log.steps[step] = {min: 0, taps: 0, nothing: 0, dead: 0, fights: 0, lost: 0});
const clip = s=> String(s).replace(/\s+/g, ' ').slice(0, 160);
async function shot(kind){ if(log.shots.length >= SHOTS - (/^(end|would stop|stuck|lost|energy)/.test(kind) ? 0 : 2) || // the last two are kept for where the player ends up
    /^english/.test(kind) && log.shots.some(s=> /^english/.test(s.kind)) || log.shots.some(s=> s.kind === kind)) return null; const f = `${ID}-${String(log.shots.length + 1).padStart(2, '0')}-${kind.replace(/[^a-z0-9]+/gi, '-').slice(0, 40)}.jpg`;
  try{ await pg.screenshot({path: path.join(OUT, f), type: 'jpeg', quality: 55}); log.shots.push({kind, f, step}); return f; }catch(e){ return null; } }
async function note(kind, what, pic){ const e = {step, kind, what: clip(what)}, same = log.events.find(x=> x.step === step && x.kind === kind && x.what === e.what); if(same){ same.n = (same.n || 1) + 1; return; }
  if(pic) e.shot = await shot(typeof pic === 'string' ? pic : kind + ' ' + step); log.events.push(e); console.log(`  [${step}] ${kind}: ${e.what}${e.shot ? ' (' + e.shot + ')' : ''}`); }

async function openPage(){
  pg = await ctx.newPage(); cdp = await ctx.newCDPSession(pg);
  pg.on('pageerror', e=>{ log.errors.push(step + ': ' + clip(e)); }); pg.on('dialog', d=>{ note('native dialog', d.type() + ' ' + d.message()); d.accept().catch(()=>{}); });
  pg.on('console', m=>{ const t = m.text(); if(m.type() === 'error' && !/Failed to load resource|net::ERR_|favicon|GSI_LOGGER/i.test(t)) log.errors.push(step + ': ' + clip(t)); });
  const rate = ()=> cdp.send('Animation.enable').then(()=> cdp.send('Animation.setPlaybackRate', {playbackRate: S})).catch(()=>{}); pg.on('domcontentloaded', rate);
  await pg.goto(url); await rate(); await real(1500); }
// closes the page and opens it again `min` minutes of the day later
async function leave(min, why){ await ev(m=> localStorage.setItem('pt_skip', String(+(localStorage.getItem('pt_skip') || 0) + m * 60000)), min); log.events.push({step, kind: 'left', what: `${why}: away ${min} min`}); console.log(`  [${step}] left (${why}), back in ${min} min`);
  await pg.close(); await openPage(); last = null; }

// ---- input: a finger (with its spread), a mouse or the Tab key
const point = c=> [c.x + (P.jitter || 0) * gauss(), c.y + (P.jitter || 0) * gauss()];
async function press(c){ // returns what was really under the finger
  if(P.input === 'keys'){ for(let i = 0; i < 90; i++){ const on = await ev(i=>{ const a = document.activeElement; return !!a && a !== document.body && (__pt.key(a) === i.key || a.dataset.pti === String(i.i)); }, {i: c.i, key: c.key}); if(on){ log.places.tabs = (log.places.tabs || 0) + i; await pg.keyboard.press('Enter'); return c.key; } await pg.keyboard.press('Tab'); }
    await note('no keyboard way', `${c.key} "${c.label}" on ${last && last.screen} (90 Tabs); a helper clicked it`, true); await pg.mouse.click(c.x, c.y); return c.key; }
  const [x, y] = point(Object.assign({}, c, c.i !== -1 && await ev(k=> __pt.at(k), {i: c.i, key: c.key}))), hit = await ev(([x, y])=> __pt.owner(x, y), [x, y]); if(P.input === 'touch') await pg.touchscreen.tap(x, y); else await pg.mouse.click(x, y); return hit; }
async function drag(a, target){ // target(): where to let go; the board makes room while a card is held, so the player looks again on the way
  let [x, y] = point(a), first = point(await target()); const touch = (type, p)=> cdp.send('Input.dispatchTouchEvent', {type, touchPoints: p ? [{x: p[0], y: p[1]}] : []}), move = p=> P.input === 'touch' ? touch('touchMove', p) : pg.mouse.move(...p);
  if(P.input === 'touch') await touch('touchStart', [x, y]); else { await pg.mouse.move(x, y); await pg.mouse.down(); }
  for(let k = 0; k < 3; k++){ const [X, Y] = k ? point(await target()) : first; for(let i = 1; i <= 4; i++) await move([x + (X - x) * i / 4 * (k ? 1 : .6), y + (Y - y) * i / 4 * (k ? 1 : .6)]); if(k){ x = X; y = Y; } else { x += (X - x) * .6; y += (Y - y) * .6; } await virt(.25); }
  const under = await ev(([x, y])=>{ const e = document.elementFromPoint(x, y); return e ? __pt.key(e.closest('[data-slot], [id]') || e) : 'nothing'; }, [x, y]); if(P.input === 'touch') await touch('touchEnd'); else await pg.mouse.up(); return drag.under = under; }
// does something (fn), then waits until the screen reacts; 8 s of the player's time (at least 3 s real) with no change is a dead tap
const trace = [];
async function act(label, fn, c){ trace.push(`${last ? new Date(last.t).toISOString().slice(11, 19) : ''} [${step}] ${last && last.screen}: ${label}`); const s0 = await ev(()=> __pt.sig()); st().taps++; taps++; const hit = await fn(), t0 = Date.now(); let ok = false;
  while(Date.now() - t0 < Math.max(3000, 8000 / S)){ await real(60); let s; try{ s = await ev(()=> __pt.sig()); }catch(e){ ok = true; break; } if(s !== s0){ ok = true; break; } }
  if(hit && c && hit !== c.key && c.i !== -1 && !/^card$/.test(c.key)){ st().wrong = (st().wrong || 0) + 1; await note('hit another control', `${hit} instead of ${c.key}`); }
  if(hit === null){ st().nothing++; await note('hit nothing', `aimed at ${label}`); } else if(!ok && !/NameInput/.test(label)){ st().dead++; await note('nothing for 8 s', `tap on ${label}`, 'dead ' + label.split(' ')[0]); }
  return ok; }
const tapOn = c=> act(`${c.key} "${c.label}"`, ()=> press(c), c);
async function bring(c){ // scrolls a control into view as a player would (wheel / swipe / the Tab key scrolls by itself)
  if(!c.off || P.input === 'keys') return c; for(let i = 0; i < 12; i++){ if(P.input === 'touch') await cdp.send('Input.synthesizeScrollGesture', {x: P.w / 2, y: P.h / 2, yDistance: -c.off * P.h * 0.5, gestureSourceType: 'touch', speed: 3000}); else { await pg.mouse.move(P.w / 2, P.h / 2); await pg.mouse.wheel(0, c.off * P.h * 0.6); } st().scrolls = (st().scrolls || 0) + 1; await real(150); last = await ev(()=> __pt.read()); const d = last.cs.find(x=> x.key === c.key); if(!d) return null; if(!d.off) return d; c = d; } return null; }

// ---- reading: how long each dialog stayed, and whether a timed one left before this player could finish it
const open = {};
async function read(){ const s = await ev(()=> __pt.read()); if(last) st().min += Math.min(600000, Math.max(0, s.t - last.t)) / 60000;
  const seen = {}; for(const d of s.dlg){ const k = d.id + '|' + d.text.replace(/\d+/g, '#').slice(0, 60); seen[k] = 1; if(!open[k]) open[k] = {t: s.t, d}; }
  for(const k in open) if(!seen[k]){ const {t, d} = open[k], sec = (s.t - t) / 1000, w = d.text.split(' ').length; delete open[k]; const r = log.dialogs[k] || (log.dialogs[k] = {n: 0, sec: 0, words: w, step}); r.n++; r.sec = +(r.sec + sec).toFixed(1);
      if(d.timed && P.wps && sec < w / P.wps) r.cut = (r.cut || 0) + 1; }
  last = s; return s; }
const readFor = async s=>{ const fresh = s.dlg.filter(d=> !log.dialogs['r|' + d.text.slice(0, 80)]); let w = 0; fresh.forEach(d=>{ log.dialogs['r|' + d.text.slice(0, 80)] = 1; if(!d.timed || P.dlg === 'read') w += d.text.split(' ').length; });
  const k = 'page ' + s.screen; if(P.look && !log.places[k]) w += 25; log.places[k] = (log.places[k] || 0) + 1; await virt(P.wps ? Math.min(25, w / P.wps) + 0.6 : 0.5); };
async function english(s){ if(!P.lang || english[s.screen] > 3) return; english[s.screen] = (english[s.screen] || 0) + 1; const a = await ev(l=> __pt.foreign(l), P.lang); if(!a.length) return; await real(700); const b = new Set(await ev(l=> __pt.foreign(l), P.lang));
  for(const x of a) if(b.has(x) && !log.english.some(e=> e.text === x)){ log.english.push({screen: s.screen, step, text: x, before: log.places.lang !== 'set' || undefined}); if(log.english.length % 12 === 3) await shot('english ' + s.screen); } }

// ---- choosing on a screen
const GO = [[/^(fight|fight!|to battle)\b/, 12], [/claim/, 10], [/^(add to deck|add)\b/, 10], [/enter the grove/, 10], [/^continue/, 9], [/^(next|ok|okay|got it|done|start|begin|let's|show me)\b/, 9], [/back to the map/, 9], [/exploration/, 8], [/^map\b/, 6], [/^(keep|collect|open|reveal)\b/, 6], [/^(yes|play)\b/, 6], [/^(try again|retry|rematch)/, 11], [/^take my deck/, 10], [/^skip/, 2], [/^(close|✕|×|not now|later)/, 3]];
const NO = /skip to content|quit|forfeit|give up|settings|reset|sign.?in|account|admin|sound|music|full ?screen|share|delete|replay|speed|log|language|auto-play|again|edit|filter|search|sort/;
const HINT = ['#packOpenOverlay #poNext', '#packOpenOverlay #poNextSet', '#packOpenOverlay #poDone', '#deckSwapOverlay #dsKeep', '#deckSwapOverlay #dsCancel', '#ssAdd', '.npc-prompt-overlay button', '.coach-ok', '.sty-stg-skip', '#uxgMapBtn', '#wlPrimaryBtn', '#wlQuitBtn', '#authGateCloseBtn', '.bw-sheet [data-x]', '.modal-overlay:not([hidden]) .modal-close', '.cnp-fight', '#mapDockFight', '.map-node[data-nodekey="tutorial2"]', '.dlg-reply', '#dialogueDock .dlg-hide', '#nav3Tabs [data-n3="road"]', '#homeExploreBtn'];
const find = async sel=> ev(sel=>{ const e = [...document.querySelectorAll(sel)].find(e=> __pt.shown(e)); if(!e) return null; const c = __pt.read().cs.find(c=> c.i === +e.dataset.pti); return c || null; }, sel);
let tried = {}, since = 0, prog = '', lost = 0;
async function choose(s){
  await readFor(s); await english(s);
  const p = JSON.stringify([s.s && [s.s.tut, s.s.won, s.s.gold, s.s.cards, s.s.deck], s.screen === 'fight' && s.f && s.f.round, log.fights.length]); if(p !== prog){ prog = p; tried = {}; since = 0; }
  if(++since === 15){ lost++; await note('lost', `15 taps on ${s.screen} without getting on; last: ${Object.keys(tried).slice(-4).join(', ')}`, 'lost ' + s.screen); }
  if(since > 15){ for(const h of HINT){ const c = await find(h); if(c && !c.dis && (tried['h' + h] || 0) < 3){ tried['h' + h] = (tried['h' + h] || 0) + 1; log.places.hints = (log.places.hints || 0) + 1; const d = await bring(c); if(d) return tapOn(d); } }
    if(since > 60){ await note('stuck', `no way on from ${s.screen}`, 'stuck ' + s.screen); log.end = 'stuck on ' + s.screen; return; } await pg.keyboard.press('Escape'); await virt(3); return; }
  if(s.screen === 'title') return title(s); if(s.screen === 'pack') return pack(s);
  if(s.tip && s.tip.action && s.tip.lock && !(tried.anchor > 2)){ const a = await find('.coach-anchor'); if(a){ tried.anchor = (tried.anchor || 0) + 1; return tapOn(a); } }
  const own = s.cs.filter(c=> !c.dis && c.key !== '#skipLink' && !/data-handuid|handuid=/.test(c.key)); let best = null, bs = -1e9;
  for(const c of own){ const n = tried[c.key] || 0, l = (enOf[c.label] || c.label).toLowerCase().replace(/^[^\p{L}✕×]+/u, ''); let v;
    if(P.pick === 'bright') v = c.off ? 0 : c.prom; else { const g = GO.find(([r])=> r.test(l)); v = /^(fight|play) again|energy|refill/.test(l) ? -5 : g ? g[1] : NO.test(l) ? -5 : 1; if(P.dlg === 'skip' && /^skip/.test(l)) v = 11; v += c.prom / 60 - (c.off ? 2 : 0); if(/map-node/.test(c.cls) && /is-next|next/.test(c.cls)) v += 6; if(/map-spot/.test(c.cls) && !n && !c.off) v += 9; }
    v = P.pick === 'bright' ? v * Math.pow(0.35, n) : v - n * 5; if(v > bs){ bs = v; best = c; } }
  if(!best || P.pick !== 'bright' && bs < -4 && since < 8){ await virt(1.5); return; }
  tried[best.key] = (tried[best.key] || 0) + 1; const c = await bring(best); if(!c) return; const was = s.screen; const ok = await tapOn(c);
  if(ok){ await virt(0.8); const n = await read(); if(n.screen !== was) back = {from: was, to: n.screen, by: c, p: prog}; } }
let back = null; // a screen opened and left again within 2 taps with nothing done: opened by accident
async function accident(s){ if(!back || s.screen === back.to) return; if(s.screen === back.from && prog === back.p && /window|sheet|codex|shop|deck|nest|profile|home|arena/.test(back.to)) await note('opened by accident', `${back.to} from ${back.from} by "${back.by.label || back.by.key}"`); back = null; }
async function title(s){ // the name, then (for a player of another language) the way to it
  if(P.lang && !log.places.lang){ log.places.lang = 'no'; const c = s.cs.find(c=> /language|lang|settings|⚙|🌐/i.test(c.key + c.label)); if(!c) await note('no language choice', `the title offers no language (browser ${P.locale}); controls: ${s.cs.map(c=> c.label).join(' | ')}`, 'title language'); }
  const inp = s.cs.find(c=> c.key === '#loginNameInput'); if(inp && !tried.name){ tried.name = 1; await tapOn(inp); await pg.keyboard.press('Control+A'); await pg.keyboard.type('Pt ' + ID.slice(0, 8), {delay: 40}); return; }
  const go = s.cs.find(c=> /enter/i.test(enOf[c.label] || c.label)) || s.cs.find(c=> c.key !== '#loginNameInput'); if(go) await tapOn(go); }
async function pack(s){ const g = await ev(()=>{ const v = q=>{ const e = document.querySelector('#packOpenOverlay ' + q), r = e && __pt.shown(e); return r && {x: r.left, y: r.top, w: r.width, h: r.height}; }; return {strip: v('#poStrip:not(.is-gone)'), card: v('.po2-card.is-current')}; });
  if(g.strip && !s.cs.some(c=> /poNext|poDone/.test(c.key))){ const y = g.strip.y + g.strip.h / 2; if(P.input === 'keys' && !tried.kpack){ tried.kpack = 1; await pg.keyboard.press('Enter'); await virt(2); return; } await act('the pack\'s tear strip', ()=> drag({x: g.strip.x + g.strip.w * .08, y}, ()=> ({x: g.strip.x + g.strip.w * .95, y}))); return virt(1); }
  if(g.card) return act('a pack card', ()=> press({x: g.card.x + g.card.w / 2, y: g.card.y + g.card.h / 2, key: 'card', label: 'card', i: -1}));
  const c = s.cs.find(c=> /poNext|poDone/.test(c.key)); if(c) return tapOn(c); await virt(1); }
// German / Chinese players: Settings is where the language lives; how many taps until it is found
async function language(){ log.places.lang = 'set'; const n0 = st().taps; for(const h of ['#nav3Tabs [data-n3="settings"]', '#nav3Tabs [data-n3="more"]', '#homeMoreBtn', '#settingsBtnHud', '#settingsBtn', '[data-n3m="settings"]']){ const c = await find(h); if(c && !c.off){ await tapOn(c); await virt(1); if(await find('#langSelect, select[id*=lang i], [data-lang]')) break; } }
  const ok = await ev(l=>{ const e = [...document.querySelectorAll('select')].find(e=> [...e.options].some(o=> o.value === l)); if(!e) return null; e.dataset.ptlang = 1; return true; }, P.lang);
  if(!ok){ log.places.lang = 'no'; return false; } await pg.selectOption('[data-ptlang]', P.lang); st().taps += 2; await virt(3); enOf = await ev(l=> __pt.en(l), P.lang); await note('language found', `in Settings, ${st().taps - n0} taps`, 'language settings'); await pg.keyboard.press('Escape'); await virt(1); return true; }

// ---- the fight
const power = c=> c.atk + c.hp;
function pick(f){ const see = a=> f.seen ? a.filter(x=> f.seen.includes(x)) : a; const bad = cur.bad === f.round ? cur.badSlots : []; f.hand.forEach(h=> h.slots = see(h.slots).filter(x=> !bad.includes(x))); if(f.leader) f.leader.slots = see(f.leader.slots); const unit = f.hand.filter(h=> h.can && h.slots.length && h.type === 'unit'), other = f.hand.filter(h=> h.can && h.type !== 'unit' && h.type !== 'equipment'), foe = sl=> f.foes.find(x=> x.slot === sl), near = a=> [...a].sort((x, y)=> Math.abs(x) - Math.abs(y))[0], any = a=> a[Math.floor(rnd() * a.length)];
  if(f.leader && (P.card !== 'first' || !unit.length) && f.leader.slots.length) unit.push(Object.assign({uid: 'leader', name: 'leader'}, f.leader));
  if(!unit.length) return other.length ? {c: other[0], sl: null} : null;
  if(P.card === 'first') return {c: unit[0], sl: near(unit[0].slots)}; if(P.card === 'random'){ const c = any(unit); return {c, sl: any(c.slots)}; }
  if(P.card === 'strong'){ const c = unit.reduce((a, b)=> power(b) > power(a) ? b : a); return {c, sl: near(c.slots)}; }
  let best = null; for(const c of unit) for(const sl of c.slots){ const e = foe(sl); let v = c.atk + c.hp / 2 - c.wait * .7 + (c.uid === 'leader' ? 1 : 0); if(e) v += (c.atk >= e.hp ? 4 : 0) + (c.hp > e.atk ? 2 : 0) + e.atk * .8; else v += c.atk; if(!best || v > best.v) best = {c, sl, v}; } return best; }
let cur = null, passTry = 0;
function openFight(f){ cur = {n: log.fights.length + 1, step, node: f.node || f.mode + ' ' + (f.stage || ''), taps0: taps, t0: last.t, rounds: [], left: false}; }
async function closeFight(f){ if(!cur) return; const won = f.winner === 1, stats = await ev(()=>{ try{ return Object.values(matchState.stats).filter(s=> s.side === 'B' && s.dealt + s.faceDamage > 0).sort((a, b)=> b.dealt + b.faceDamage - a.dealt - a.faceDamage).slice(0, 2).map(s=> `${(getCardDefs()[s.defId] || {}).name || s.defId} ${s.dealt + s.faceDamage}`); }catch(e){ return []; } });
  const r = cur.rounds, idle = r.filter(x=> !x.can).length, w = {n: cur.n, node: cur.node, step: cur.step, res: won ? 'won' : f.winner === 2 ? 'lost' : 'draw', rounds: f.round, min: +((last.t - cur.t0) / 60000).toFixed(2), taps: taps - cur.taps0, me: f.me.hp + '/' + f.me.max, foe: f.foe.hp + '/' + f.foe.max, noPlay: idle, top: stats};
  if(!won){ const mid = r[Math.floor(r.length / 2)] || {}; w.why = [idle >= 2 && idle / r.length > .3 ? `nothing playable in ${idle} of ${r.length} rounds (Lumber ${mid.lumber})` : '', mid.foes > mid.mine * 1.4 ? `outmatched on the board by round ${mid.r} (Attack + Health ${mid.mine} against ${mid.foes})` : '', f.foe.hp <= f.foe.max * .25 ? 'close: the enemy bramble had ' + f.foe.hp + ' left' : '', 'most damage: ' + stats.join(', ')].filter(Boolean).join('; '); st().lost++; }
  st().fights++; log.fights.push(w); console.log(`  fight ${w.n} ${w.node}: ${w.res} in ${w.rounds} rounds, ${w.min} min, ${w.taps} taps${w.why ? '; ' + w.why : ''}`); cur = null; persist(); }
async function fight(s){ const f = s.f; if(!cur) openFight(f); const last3 = cur.rounds[cur.rounds.length - 1];
  if(!last3 || last3.r !== f.round){ const sum = a=> a.reduce((t, c)=> t + power(c), 0); cur.rounds.push({r: f.round, mine: sum(f.mine), foes: sum(f.foes), can: f.hand.filter(h=> h.can).length + (f.leader ? 1 : 0), hand: f.hand.length, lumber: f.me.lumber}); passTry = 0; }
  const road = log.fights.filter(x=> !/tutorial/.test(x.node)).length + 1;
  if((P.leave || []).includes(road) && !cur.left && f.round >= 3 && f.mode !== 'tutorial'){ const at = [f.round, f.me.hp, f.foe.hp]; cur.left = true; cur.t0 += 120 * 60000; await leave(120, 'closed the page in round ' + f.round); await virt(3); const n = await read(); await note('came back', `left at round ${at[0]} (${at[1]} : ${at[2]}); the page opens on "${n.screen}"${n.f ? ', fight at round ' + n.f.round : ''}`, 'came back'); cur.back = taps; return; }
  if(cur.back != null){ await note('back in the fight', `after ${taps - cur.back} taps, round ${f.round}`); cur.back = null; }
  if(P.fast && !cur.fast){ cur.fast = 1; const c = s.cs.find(c=> /n3fSpeed|ffBtn/.test(c.key)); if(c && road > 3) for(let i = 0; i < 2; i++) await tapOn(c); }
  const tip = s.tip, okTip = s.cs.find(c=> /coach-ok|coach-skip/.test(c.cls));
  if(okTip && (tip && tip.lock || P.pick !== 'bright')){ await readFor(s); const sk = P.dlg === 'skip' && s.cs.find(c=> /coach-skip-lesson/.test(c.cls)); return tapOn(sk || okTip); }
  if(f.busy || f.over){ await virt(1); return; }
  await english(s);
  if(s.pop){ st().popups = (st().popups || 0) + 1; if(P.input === 'touch') await act('empty ground, to close a card pop-up', ()=> pg.touchscreen.tap(P.w / 2, 60).then(()=> 'ground')); else await pg.mouse.move(4, P.h / 2); await virt(.4); }
  const cardOf = uid=> ev(uid=>{ const e = uid === 'leader' ? document.querySelector('#leaderWidget, .leader-widget') : document.querySelector('#handStrip [data-handuid="' + uid + '"]'); const r = e && __pt.shown(e); if(!r) return null; const y = r.top + r.height * .4; let x = r.left + r.width / 2; for(const k of [.5, .3, .15, .7, .85]){ const t = document.elementFromPoint(r.left + r.width * k, y); if(t && e.contains(t)){ x = r.left + r.width * k; break; } } return {x, y, i: 'none', key: __pt.key(e), label: 'card ' + uid, tab: e.tabIndex >= 0}; }, uid);
  const slotOf = sl=> ev(sl=>{ const row = document.getElementById('rowMine'), e = sl == null ? row : row.querySelector('.slot-target[data-slot="' + sl + '"]') || row.querySelector('.slot-target') || row, r = e.getBoundingClientRect(); return {x: (Math.max(r.left, 0) + Math.min(r.right, innerWidth)) / 2, y: r.top + r.height / 2, i: 'none', key: __pt.key(e), label: 'slot ' + sl}; }, sl);
  const still = async sl=>{ let a = await slotOf(sl); for(let i = 0; i < 12; i++){ await real(70); const b = await slotOf(sl); if(Math.abs(a.x - b.x) + Math.abs(a.y - b.y) < 2) return b; a = b; } return a; };
  const pitch = async h=>{ const a = await cardOf(h.uid), b = await ev(()=>{ const e = document.getElementById('dropDiscard'), r = e && __pt.shown(e); return r && {x: r.left + r.width / 2, y: r.top + r.height / 2}; }); if(!a || !b) return false; cur.pitch = f.round; return act(`pitch ${h.name}`, ()=> drag(a, ()=> b)); };
  await virt(P.think * (cur.rounds.length === 1 ? 2 : 1)); { const n = await read(), locked = n.tip && n.tip.lock && (!tip || tip.id !== n.tip.id); if(n.screen !== 'fight' || !n.f || n.f.busy || n.f.round !== f.round || locked) return; }
  const weak = [...f.hand].sort((a, b)=> power(a) - power(b))[0];
  if(tip && tip.id === 'pl-do' && weak && !f.me.pitched && cur.pitch !== f.round) return pitch(weak);
  f.seen = await ev(()=> [...document.querySelectorAll('#rowMine .slot-target[data-slot]')].filter(e=>{ const r = e.getBoundingClientRect(); return r.left + r.width * .75 > 4 && r.left + r.width * .25 < innerWidth - 4; }).map(e=> +e.dataset.slot));
  const legal = [...new Set(f.hand.filter(h=> h.can).flatMap(h=> h.slots))]; if(legal.length > f.seen.length && f.seen.length){ st().offSlots = (st().offSlots || 0) + 1; await note('slot off the screen', `${legal.length - f.seen.length} of ${legal.length} free slots cannot be reached at ${P.w} px`, 'slot off screen'); }
  const m = tip && tip.id === 'g-leader-summon' && f.leader ? {c: Object.assign({uid: 'leader', name: 'leader'}, f.leader), sl: f.leader.slots[0]} : pick(f), k = 'try' + f.round;
  if(m && !f.me.played && (cur[k] || 0) < 3){ cur[k] = (cur[k] || 0) + 1; const a = await cardOf(m.c.uid); if(!a) return virt(1); const label = `card ${m.c.name} to slot ${m.sl}`, n0 = f.hand.length; drag.under = '';
    if(P.input === 'keys'){ st().taps++; taps++; if(!a.tab) await note('no keyboard way', m.c.uid === 'leader' ? 'the leader has no Tab stop' : 'a hand card has no Tab stop', true, 1); await press(a); if(m.c.uid !== 'leader'){ await virt(.6); await press(await still(m.sl)); } }
    else if(P.place === 'tap'){ await act(label, ()=> press(a)); if(m.c.uid !== 'leader'){ await virt(.5); const t = await still(m.sl); await act(label + ' (the slot)', ()=> press(t)); } } // a tap on the leader plays it at once
    else await act(label, ()=> drag(a, ()=> slotOf(m.sl)));
    await virt(1); const n = await read(); if(n.f && !n.f.over && n.f.round === f.round && !n.f.me.played && n.f.hand.length === n0 && !n.f.busy && m.c.uid !== 'leader'){ if(cur.bad !== f.round){ cur.bad = f.round; cur.badSlots = []; } cur.badSlots.push(m.sl); st().refused = (st().refused || 0) + 1; await note('card did not land', `${P.input} ${P.place}: ${label}; let go over ${drag.under || ''}; the game got: ${await ev(()=> __pt.drops())}; on screen: ${n.dlg.map(d=> d.text.slice(0, 40)).join(' / ')}`, 'card did not land'); } return; }
  if(!f.me.played && !f.me.pitched && P.card === 'smart' && road > 2 && f.hand.length > 2 && cur.pitch !== f.round && !tip) return pitch(weak);
  const pass = s.cs.find(c=> c.key === '#n3fPass') || s.cs.find(c=> c.key === '#skipZone') || s.cs.find(c=> /^(pass|finish)/i.test(enOf[c.label] || c.label));
  if(pass && ++passTry < 6) return tapOn(pass); if(passTry >= 6 && passTry % 6 === 0) await note('cannot end the turn', `round ${f.round}, tip ${tip && tip.id}`, true); passTry++; return choose(s); }

// ---- between fights: the Camp (Suggest swap), the Shop, a look at a new place
async function trip(name, sels){ const n0 = st().taps; let done = 0; for(const q of sels){ let c = null; for(let i = 0; i < 4 && !c; i++){ c = await find(q); if(!c) await virt(1); } if(!c){ if(!/\?$/.test(q)) continue; } if(c && c.dis) continue; c = c && await bring(c); if(!c) continue; if(await tapOn(c)) done++; await virt(1.2); await readFor(await read()); await english(last); } log.places[name] = (log.places[name] || 0) + 1; log.places[name + ' taps'] = (log.places[name + ' taps'] || 0) + st().taps - n0; return done; }
const nav = k=> `#nav3Tabs [data-n3="${k}"]`, MAP = nav('road');
async function errands(s){ const o = s.s.open, f = log.fights, n = f.length; if(errands.at === n || !n || s.s.tut < 2) return false; errands.at = n; const same = [...f].reverse().findIndex(x=> x.res === 'won' || x.node !== f[n - 1].node), streak = same < 0 ? n : same;
  if(f[n - 1].res !== 'won' && streak === P.quit) await note('would stop here', `${streak} losses in a row on ${f[n - 1].node}`, 'would stop ' + f[n - 1].node);
  if(streak >= P.quit * 3){ log.end = `gave up on ${f[n - 1].node} after ${streak} losses in a row`; return true; }
  if(o.includes('deck') && (P.deck === 'often' && (streak > 0 || n % 6 === 0) || P.deck === 'stuck' && streak >= 2)){ const d0 = s.s.deck; await trip('camp', [nav('camp'), '.map-spot[data-spot="deck"]', '.dlg-reply', '[data-editdeck]', '#deckSwapBtn', '.deck-swap [data-ds="swap"]', '.deck-swap [data-ds="swap"]', '.bw-sheet [data-x]', '#deckSaveBtn', MAP]); const a = await read(); await note(a.s && a.s.deck !== d0 ? 'deck changed' : 'deck not changed', `Camp after ${streak} losses, ${a.s && a.s.deckN} cards`, a.s && a.s.deck === d0 ? 'camp no change' : 0); return true; }
  if(P.shop === 'all' && o.includes('shop') && s.s.gold >= 100 && errands.gold !== s.s.gold){ errands.gold = s.s.gold; const g = s.s.gold; await trip('shop', [nav('shop'), '[data-buypack]:not([data-qty])']); const a = await read(); await note('shop', `${g} Leaves, after a tap on Buy ${a.s.gold}; screen ${a.screen}`, 'shop buy'); for(let i = 0; i < 25 && (await read()).screen !== 'shop'; i++) await choose(last); await trip('shop', [MAP]); return true; }
  if(P.look){ const k = o.find(k=> !log.places['look ' + k] && ['deck', 'codex', 'shop', 'nest', 'arena'].includes(k)); if(k){ await trip('look ' + k, [nav(k === 'deck' || k === 'nest' ? 'camp' : k), MAP]); return true; } }
  return false; }

function persist(){ const f = path.join(OUT, ID + '.json'); fs.writeFileSync(f, JSON.stringify(Object.assign({}, log, {dialogs: Object.fromEntries(Object.entries(log.dialogs).filter(([k])=> !k.startsWith('r|')))}), null, 1)); fs.appendFileSync(path.join(OUT, ID + '.trace.txt'), trace.splice(0).map(x=> x + '\n').join('')); }
let url;
(async()=>{
  const srv = await L.serve(); const O = `http://playtest.invalid:${srv.address().port}`; url = O + '/index.html'; // a hosted name: on 127.0.0.1 the game is a dev build with Admin controls
  const b = await L.pwLib().chromium.launch({args: ['--no-sandbox', '--host-resolver-rules=MAP playtest.invalid 127.0.0.1', '--unsafely-treat-insecure-origin-as-secure=' + O]});
  ctx = await b.newContext({viewport: {width: P.w, height: P.h}, isMobile: P.input === 'touch', hasTouch: P.input === 'touch', deviceScaleFactor: 1, locale: P.locale || 'en-US', reducedMotion: P.reduced ? 'reduce' : 'no-preference'});
  await ctx.route(u=> u.hostname !== 'playtest.invalid' && u.protocol !== 'data:' && u.protocol !== 'blob:', r=> r.abort()); // offline: no live database, no sign-in, no fonts
  if(old) await ctx.addInitScript(o=>{ if(!localStorage.getItem('pt_on')){ Object.entries(o).forEach(([k, v])=> localStorage.setItem(k, v)); localStorage.setItem('pt_on', '1'); } }, old.save);
  await ctx.addInitScript(`(${page})(${S}, ${V0}, ${R0});`);
  await openPage(); const end = R0 + MIN * 60000; let errsIn = 0; log.end = '';
  while(!log.end){
    if(Date.now() > end){ log.end = 'out of time'; break; }
    try{
      const s = await read(); if(!s.s){ await virt(1); continue; }
      for(const k of s.lies) await note('nav says locked, but it is open', k, 'nav locked ' + k);
      step = s.s.tut < 2 ? (s.screen === 'title' ? 'title' : s.screen === 'faction' ? 'faction' : s.f && !s.f.over ? 'tutorial ' + (s.f.stage || 1) : s.s.tut < 1 && !log.fights.length ? 'faction' : log.fights.length < 2 ? 'after tutorial 1' : 'after tutorial 2') : s.f && !s.f.over && s.f.mode === 'tutorial' ? 'tutorial ' + (s.f.stage || 1) : !log.fights.some(f=> /^tutorial 2/.test(f.node) && f.res === 'won') ? 'after tutorial 1' : 'map ' + s.s.passed;
      if(s.s.tut >= 2 && s.s.passed >= TO){ log.end = 'reached Map ' + TO; break; }
      await accident(s);
      if(s.f && s.f.over && cur) await closeFight(s.f);
      if(s.screen === 'fight'){ await fight(s); continue; }
      if(cur && !s.f && cur.back == null && !cur.left){ await note('fight gone', cur.node + ' vanished without a result', true); cur = null; }
      if(P.lang && log.places.lang === 'no' && /^(home|play:conquest)$/.test(s.screen) && !s.dlg.some(d=> !/toast/.test(d.id)) && !(tried.lang > 2)){ tried.lang = (tried.lang || 0) + 1; await language(); continue; }
      if(s.screen === 'play:conquest' && s.s.next && s.s.energy != null && s.s.energy < s.s.next.cost){ await note('out of Energy', `${s.s.energy} of ${s.s.next.cost} needed after ${log.fights.length} fights`, 'energy'); log.places.energy = (log.places.energy || 0) + 1; await leave(100, 'out of Energy'); continue; }
      if(s.screen === 'play:conquest' && await errands(s)) continue;
      await choose(s); errsIn = 0;
    }catch(e){ if(/Target .*closed|crash/i.test(e) || ++errsIn > 8){ log.end = 'driver error: ' + clip(e); break; } console.log('  (driver) ' + clip(e)); await real(800); }
  }
  log.real += Math.round((Date.now() - R0) / 1000); if(log.end !== 'reached Map ' + TO) await shot('end ' + step);
  try{ const [save, t] = await ev(()=> [Object.assign({}, localStorage), __pt.now() - +(localStorage.getItem('pt_skip') || 0)]); delete save.pt_on; fs.writeFileSync(STATE, JSON.stringify({save, t, log})); }catch(e){ console.log('no save: ' + clip(e)); }
  persist(); await b.close(); srv.close();
  const tot = Object.values(log.steps).reduce((a, x)=> [a[0] + x.min, a[1] + x.taps], [0, 0]); console.log(`${ID} (simulated): ${log.end}; ${step}; ${tot[0].toFixed(1)} min of play, ${tot[1]} taps, ${log.fights.length} fights (${log.fights.filter(f=> f.res !== 'won').length} not won), ${log.errors.length} errors; ${log.real} s real`);
})();
