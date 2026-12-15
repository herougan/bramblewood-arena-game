#!/usr/bin/env node
// 2026-12-16 (package SECREV2, security review docs/design/secrev2-2026-12-16.md): checks, without a browser:
//   1. netClean (SECREV2_NETCLEAN block): a live match's / group dungeon's broadcast loses < > " ` & in every string and key, so a modified
//      host cannot break out of the board's data-uid="..." / data-defid="..." attributes; no prototype pollution; bounded depth and size
//   2. honest fights (the harness, 40 seeds): the cleaned snapshot equals the sent one, except a unit's _condKey memo (host-only)
//   3. the wiring: the live match's 'state' and 'intent' handlers and the group dungeon's transport go through netClean (the coop module
//      itself is run with a fake Supabase client); a group dungeon seat's deck keeps known cards, 20 copies at most (createTable)
//   4. liveKnownDeck: the opponent's deck keeps known cards only, at most DECK_SIZE copies each
//   5. no admin e-mail address left in the three files that held one; the proposed SQL and its record are filed
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const H = require('./lib/harness.js');
const ROOT = H.ROOT;
const src = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
let fail = 0, pass = 0; const ok = (c, m)=>{ if(c) pass++; else { fail++; console.log('  ✗', m); } };
const between = (a, b)=>{ const i = src.indexOf(a), j = src.indexOf(b, i); if(i < 0 || j < 0) throw new Error('no block ' + a); return src.slice(i, j + b.length); };
const fn = name=>{ const i = src.indexOf(`\nfunction ${name}(`); if(i < 0) throw new Error('no function ' + name);
  let d = 0; const j = src.indexOf('{', src.indexOf(')', i)); for(let k = j; k < src.length; k++){ const ch = src[k]; if(ch === '{') d++; else if(ch === '}'){ d--; if(!d) return src.slice(i, k + 1); } } throw new Error('unclosed ' + name); };
const BAD = /[<>"`&]/;
const strings = (v, out = [])=>{ if(typeof v === 'string') out.push(v); else if(v && typeof v === 'object') Object.keys(v).forEach(k=>{ out.push(k); strings(v[k], out); }); return out; };

// ---------------------------------------------------------------- 1. netClean
const ctx = {};
vm.runInNewContext(between('// SECREV2_NETCLEAN:BEGIN', '// SECREV2_NETCLEAN:END') + '\nthis.netClean = netClean; this.OP = Object.prototype;', ctx);
const netClean = ctx.netClean;
const evil = JSON.parse(JSON.stringify({players: {2: {row: {left: [{uid: '7" onmouseover="alert(1)', defId: '"><img src=x onerror=alert(1)>', hp: '<b>9</b>', atk: 3}]},
  hand: [{uid: 1, defId: 'otter-kit'}]}}, stats: {'<script>x</script>': {drawn: 1}}, log: [{type: 'hit`', dmg: 2}], over: false, winner: 0, round: 4}));
const c = netClean(evil);
const ent = netClean({uid: '1&quot; onmouseover=&quot;alert(1)', defId: '&#34;&#62;x'});
ok(!/[&"<>]/.test(ent.uid + ent.defId), 'an entity-encoded uid loses its & (it would decode to a real " through dataset)');
ok(!strings(c).some(s=> BAD.test(s)), 'a hostile snapshot: no < > " ` left in any string or key');
const u = c.players['2'].row.left[0];
ok(`data-defid="${u.defId}" data-uid="${u.uid}"`.match(/"/g).length === 4, 'the board attributes stay two quoted values (no break-out)');
ok(u.atk === 3 && c.over === false && c.winner === 0 && c.round === 4 && c.players['2'].hand[0].defId === 'otter-kit', 'numbers, booleans and honest ids pass unchanged');
const polluted = netClean(JSON.parse('{"__proto__": {"polluted": 1}, "constructor": {"prototype": {"x": 1}}, "a": 1}'));
ok(({}).polluted === undefined && ctx.OP.polluted === undefined && polluted.polluted === undefined && Object.getPrototypeOf(polluted) === ctx.OP && polluted.a === 1
  && !Object.prototype.hasOwnProperty.call(polluted, 'constructor'), '__proto__ / constructor keys are dropped, nothing polluted');
let deep = {}; const top = deep; for(let i = 0; i < 200; i++){ deep.n = {}; deep = deep.n; }
let threw = false, d = null; try{ d = netClean(top); }catch(e){ threw = true; }
let depthSeen = 0; for(let x = d; x && typeof x === 'object'; x = x.n) depthSeen++;
ok(!threw && depthSeen <= 26, `a 200-deep payload is cut at depth 24 (${depthSeen}) without throwing`);
const big = netClean(new Array(150000).fill(1));
ok(big.length === 150000 && big[99990] === 1 && big[149999] === null, 'more than 100,000 values: the rest read as null (bounded work)');
ok(netClean(undefined) === null && netClean(null) === null && netClean(()=>1) === null && netClean(0) === 0 && netClean('') === '', 'undefined / functions read as null; 0 and "" pass');

// ---------------------------------------------------------------- 2. honest fights round-trip
const defs = H.loadCardDefs(), ids = H.fieldableIds(defs);
let fights = 0, other = 0, condKeys = 0, maxVals = 0;
const count = v=> v && typeof v === 'object' ? 1 + Object.keys(v).reduce((t, k)=> t + count(v[k]), 0) : 1;
const diff = (a, b, p)=>{ if(a && typeof a === 'object'){ Object.keys(a).forEach(k=> diff(a[k], b && b[k], p + '.' + k)); return; }
  if(a !== b){ if(/\._condKey$/.test(p)) condKeys++; else { other++; if(other < 4) console.log('    differs at', p); } } };
for(let s = 1; s <= 40; s++){
  const rnd = H.seededRng(s * 7919), pick = ()=> ids[Math.floor(rnd() * ids.length)], d1 = {}, d2 = {};
  for(let i = 0; i < 20; i++){ const a = pick(), b = pick(); d1[a] = (d1[a] || 0) + 1; d2[b] = (d2[b] || 0) + 1; }
  let r; try{ r = H.runMatch(d1, d2, {seed: s}); }catch(e){ continue; }
  const sent = JSON.parse(JSON.stringify({players: r.players, stats: r.stats, log: r.events, round: r.rounds, over: !!r.over, winner: r.winner}));
  maxVals = Math.max(maxVals, count(sent)); diff(sent, netClean(sent), ''); fights++;
}
ok(fights >= 30 && other === 0, `honest snapshots (${fights} fights) arrive unchanged apart from _condKey (${other} other differences)`);
ok(maxVals < 100000 / 10, `an honest snapshot (${maxVals} values) is far under the 100,000 cap`);

// ---------------------------------------------------------------- 3. wiring
const ch = fn('liveMatchChannel');
ok(/event:'state'\}, \(\{payload\}\)=>\{ applyLiveStateSnapshot\(netClean\(payload\)\)/.test(ch), "the live match's 'state' snapshot goes through netClean");
ok(/event:'intent'\}, \(\{payload\}\)=>\{ replayLiveIntent\(netClean\(payload\)\)/.test(ch), "the live match's 'intent' goes through netClean");
ok(/CoopM\.supabaseTransport\(sbClient, [^)]*clean: netClean/.test(src), 'the group dungeon transport is given netClean');
const C = require(path.join(ROOT, 'bramblewood-coop.js'));
const fakeSb = ()=>{ const s = {handlers: [], channel(name, cfg){ s.name = name; s.cfg = cfg; const c = {on(t, f, h){ s.handlers.push(h); return c; }, subscribe(){ return c; }, send(){ return Promise.resolve(); }}; return c; }, removeChannel(){}}; return s; };
const sb1 = fakeSb(), got = []; const t1 = C.supabaseTransport(sb1, 'ABC123', {private: true, clean: netClean}); t1.onMessage(m=> got.push(m));
sb1.handlers[0]({payload: {t: 'roster', from: 'p1', room: {seats: [{name: 'Jay"><img src=x onerror=alert(1)>', deck: {'<x>': 1}}]}}});
ok(got.length === 1 && !strings(got[0]).some(s=> BAD.test(s)) && got[0].room.seats[0].name === 'Jayimg src=x onerror=alert(1)', 'a coop message is cleaned before the session sees it');
ok(sb1.cfg && sb1.cfg.config && sb1.cfg.config.private === true, 'the coop channel stays private when asked');
const T = C.createTable({makeSimEngine: H.Engine.makeSimEngine, defs, seed: 3, typeId: 'hollow', floorIdx: 0,
  seats: [{name: 'A', deck: JSON.parse('{"cave-cricket": 1e9, "baby-bat": 2, "\\"><img src=x>": 3, "constructor": 2, "__proto__": 4}')}, {cpu: true}]});
ok(JSON.stringify(T.seats[0].deck) === '{"cave-cricket":20,"baby-bat":2}' && JSON.stringify(T.seats[1].deck) === '{"cave-cricket":20,"baby-bat":2}',
  'a group dungeon seat deck keeps known cards, at most 20 copies each (the CPU seat copies the cleaned deck): ' + JSON.stringify(T.seats[0].deck));
const T3 = C.createTable({makeSimEngine: H.Engine.makeSimEngine, defs, seed: 8, typeId: 'hollow', floorIdx: 0, seats: [{deck: {'cave-cricket': 20}}, {deck: {'baby-bat': 20}}]});
ok(T3.seats[0].deck['cave-cricket'] === 20 && T3.seats[1].deck['baby-bat'] === 20, 'honest seat decks are unchanged');
const sb2 = fakeSb(), got2 = []; const t2 = C.supabaseTransport(sb2, 'ABC123', {}); t2.onMessage(m=> got2.push(m)); sb2.handlers[0]({payload: {t: 'ping', seq: 3}});
ok(got2.length === 1 && got2[0].seq === 3, 'without opts.clean the transport passes messages as before');

// ---------------------------------------------------------------- 4. liveKnownDeck
const ctx2 = {getCardDefs: ()=> ({'otter-kit': {}, 'meadow-frog': {}}), DECK_SIZE: 20};
vm.runInNewContext(fn('liveKnownDeck') + '\nthis.liveKnownDeck = liveKnownDeck;', ctx2);
const kd = ctx2.liveKnownDeck(JSON.parse('{"otter-kit": 3, "meadow-frog": 1e9, "\\"><img src=x>": 2, "__proto__": 2, "constructor": 2, "toString": 1}'));
ok(JSON.stringify(kd) === '{"otter-kit":3,"meadow-frog":20}', 'the opponent deck keeps known cards, at most 20 copies each: ' + JSON.stringify(kd));
ok(JSON.stringify(ctx2.liveKnownDeck({'otter-kit': -2, 'meadow-frog': 'x'})) === '{}' && JSON.stringify(ctx2.liveKnownDeck(null)) === '{}', 'zero, negative, non-numeric and missing decks give {}');
ok(/oppDeck: liveKnownDeck\(publicDeck\(cfg\.oppDeck\)\)/.test(fn('startLiveRankedMatch')), 'startLiveRankedMatch builds the opponent from liveKnownDeck');

// ---------------------------------------------------------------- 5. repo hygiene and the proposal
['supabase/migrations/20261003_second_admin.sql', 'supabase/migrations/20261002_card_overrides.sql', 'docs/user-stories.md'].forEach(f=>{
  const t = fs.readFileSync(path.join(ROOT, f), 'utf8'); ok(!/[A-Za-z0-9._%+-]+@gmail\.com/i.test(t), `${f}: no account e-mail address`); });
const sqlP = path.join(ROOT, 'supabase/proposed/secrev2-2026-12-16.sql'), recP = path.join(ROOT, 'supabase/proposed/secrev2-2026-12-16.md');
ok(fs.existsSync(sqlP) && fs.existsSync(recP), 'the proposed SQL and its record are filed');
if(fs.existsSync(sqlP)){ const q = fs.readFileSync(sqlP, 'utf8'), code = q.split('\n').filter(l=> !/^\s*--/.test(l)).join('\n'); // the statements, not the commented rollbacks
  ok(/NOT applied/i.test(q) && /apply it/i.test(q), 'the SQL says it is not applied and waits for "apply it"');
  ok(!/\bdisable row level security\b/i.test(code) && !/grant (all|insert|update|delete)[^;]* to anon/i.test(code), 'the SQL keeps RLS on and grants anon no writes'); }

console.log(`secrev2-2026-12-16: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
