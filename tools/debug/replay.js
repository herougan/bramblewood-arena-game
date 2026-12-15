#!/usr/bin/env node
// 2026-12-15 (package MOBFIX1): play an admin's debug journal back headless, to its last move, and say where it stops.
//   node tools/debug/replay.js <journal.json> [--game <id>] [--width 390] [--speed 5] [--verbose]
// <journal.json> is any of: a feedback row's context ({kind:'debug-game', z: <gzip base64>} or {j: {...}}), a row ({context: ...}) or a list of rows
// (the newest is taken), or the device's list (localStorage 'bramblewood_debug_games_v1', the newest game unless --game). How to fetch the newest
// row: docs/workflows/release.md ("Debug journal"). The built index.html of this checkout plays it: the same build as the journal's gives the
// same fight (same seed, same deck and copies, same moves; E5DET1). A Conquest fight only; a journal that was resumed after a reload replays to
// the resume (the resumed fight took a new seed).
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), zlib = require('zlib');
const ROOT = path.join(__dirname, '..', '..');
const argv = process.argv.slice(2), opt = (k, d)=>{ const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; }, has = k=> argv.includes('--' + k);
const file = argv.find(a=> !a.startsWith('--') && argv[argv.indexOf(a) - 1] !== '--game' && argv[argv.indexOf(a) - 1] !== '--width' && argv[argv.indexOf(a) - 1] !== '--speed');
if(!file){ console.log('usage: node tools/debug/replay.js <journal.json> [--game <id>] [--width 390] [--speed 5] [--verbose]'); process.exit(2); }

// ---- the journal out of whatever was saved
function journalOf(x){
  if(Array.isArray(x)){ const want = opt('game'); const g = want ? x.find(y=> (y.game || (y.context && y.context.game)) === want) : x[0]; return g ? journalOf(g) : null; }
  if(x && x.context) return journalOf(typeof x.context === 'string' ? JSON.parse(x.context) : x.context);
  if(x && x.kind === 'debug-game'){ if(x.z) return JSON.parse(zlib.gunzipSync(Buffer.from(x.z, 'base64')).toString('utf8')); if(x.j) return Object.assign({}, x, x.j); }
  return x && x.log ? x : null;
}
const j = journalOf(JSON.parse(fs.readFileSync(file, 'utf8')));
if(!j){ console.log('no journal in ' + file); process.exit(2); }
const acts = j.log.map((e, i)=> ({i, ms: e[0], kind: e[1], round: e[2], phase: e[3], d: e[4]})).filter(e=> e.kind === 'act');
const resumeAt = j.log.findIndex(e=> e[1] === 'resume');
console.log(`journal ${j.game}: build ${j.build}, ${j.mode} ${j.node || ''}, seed ${j.seed}, ${j.log.length} entries, ${acts.length} moves${j.trimmed ? ', ' + j.trimmed + ' entries trimmed from the middle' : ''}`);
if(j.mode !== 'conquest' || !j.node){ console.log('replay plays Conquest fights only (this one: ' + j.mode + ')'); process.exit(2); }
const playable = resumeAt >= 0 ? acts.filter(a=> a.i < resumeAt) : acts;
if(resumeAt >= 0) console.log(`  the game was resumed after a reload at entry ${resumeAt} (round ${j.log[resumeAt][2]}): replaying the ${playable.length} moves before it`);
if(j.trimmed) console.log('  moves were trimmed from this journal: the replay may part from the real game where they were');

// ---- the built page, served from this checkout
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg'};
const server = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
  if(!f.startsWith(ROOT)){ r.writeHead(403); r.end(); return; }
  fs.readFile(f, (e, b)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(b); }); });
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); sessionStorage.setItem('bramblewood_seen_splash','1');"
  + "localStorage.setItem('bramblewood_fx_level','none'); localStorage.setItem('bramblewood_fx_auto','off');";

server.listen(0, '127.0.0.1', async()=>{
  const url = `http://127.0.0.1:${server.address().port}/index.html`, W = +opt('width', 390);
  const b = await pw().chromium.launch({args: ['--no-sandbox']});
  const ctx = await b.newContext({viewport: {width: W, height: W < 700 ? 844 : 860}, isMobile: W < 700, hasTouch: W < 700});
  const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e=> errs.push(String(e).slice(0, 200))); pg.on('console', m=>{ if(/\[fight\]/.test(m.text())) errs.push(m.text().slice(0, 200)); });
  await pg.addInitScript(SKIP); await pg.goto(url); await pg.waitForTimeout(2500);
  const build = await pg.evaluate(()=> BUILD_ID);
  if(build !== j.build) console.log(`  note: this page is build ${build}, the journal's ${j.build}: the fight may differ`);
  const st = await pg.evaluate(async({j, speed})=>{
    try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){}
    window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; window.playDialogue = ()=>{};
    const base = {}; Object.entries(j.sides[1]).forEach(([id, n])=>{ const r = id.split(/[~@]/)[0]; base[r] = (base[r] || 0) + n; });
    myDeckCounts = base; Object.entries(base).forEach(([id, n])=>{ for(let i = 0; i < n; i++) try{ unlockCardForPlayer(id, 'test'); }catch(e){} });
    myLeaderId = j.leader || null; saveEnergyState({current: 60, lastRegenAt: Date.now()});
    // the deck as the engine got it (copies at their levels) and the castle, as the journal recorded them
    window.ownedDeckForMatch = ()=>{ Object.assign(matchDefsOverlay, j.defs || {}); invalidateCardDefs(); return Object.assign({}, j.sides[1]); };
    if(j.castle) window.myCastleDef = ()=> j.castle;
    const [mapId, nodeKey] = j.node.split(':'); forcedNextSeed = j.seed >>> 0; playSubTab = 'conquest'; switchTab('play');
    const ok = startConquestMatch(mapId, nodeKey, {skipEnergyCost: true, noOpener: true, noAmbush: true});
    await new Promise(r=> setTimeout(r, 1500)); const vs = document.querySelector('.vs-screen'); if(vs) vs.click();
    const m = matchState; if(!ok || !m) return {ok: false};
    m.speedMult = speed;
    const side = p=>{ if(p.deckCounts) return Object.assign({}, p.deckCounts); const out = {}, seen = new Set(); JSON.stringify(p, (k, v)=>{ if(v && typeof v === 'object' && v.defId && v.uid != null && !seen.has(v.uid)){ seen.add(v.uid); out[v.defId] = (out[v.defId] || 0) + 1; } return v; }); return out; };
    return {ok: true, seed: currentMatchSeed, round: m.round, mine: side(m.players[1]), theirs: side(m.players[2])};
  }, {j, speed: +opt('speed', 5)});
  if(!st.ok){ console.log('the fight did not start (node ' + j.node + ')'); await b.close(); server.close(); process.exit(1); }
  const same = (a, c)=> JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(c).sort());
  console.log(`  started: seed ${st.seed}, your cards ${same(st.mine, j.sides[1]) ? 'as journaled' : 'DIFFER'}, the CPU's ${same(st.theirs, j.sides[2]) ? 'as journaled' : 'DIFFER'}`);
  const state = ()=> pg.evaluate(()=>{ const m = matchState; if(!m) return null; return {round: m.round, over: !!m.over, winner: m.winner, resolving: !!m.resolving, committing: !!m._committing, upkeep: !!m._upkeep,
    hand: m.players[1].hand.map(h=> h.uid), hp: [m.players[1].hq.hp, m.players[2].hq.hp]}; });
  const ready = async()=>{ for(let t = 0; t < 120; t++){ const s = await state(); if(!s || s.over || (!s.resolving && !s.committing && !s.upkeep)) return s; await pg.waitForTimeout(250); } return state(); };
  let stopped = null, done = 0;
  for(const a of playable){
    const s = await ready(); if(!s){ stopped = {a, why: 'the match is gone'}; break; }
    if(s.over){ stopped = {a, why: 'the match ended before this move (round ' + s.round + ', winner ' + s.winner + ')'}; break; }
    if(s.round !== a.round){ stopped = {a, why: `the replay is at round ${s.round}, the journal's move is in round ${a.round}: the fight parted here`}; break; }
    const d = a.d || {};
    if((d.a === 'play' || d.a === 'discard' || d.a === 'feed') && !s.hand.includes(d.uid)){ stopped = {a, why: `card ${d.uid} is not in the hand (${s.hand.join(', ')})`}; break; }
    const r = await pg.evaluate(async d=>{ try{
      if(d.a === 'play') playCardByUid(d.uid, d.side || undefined); else if(d.a === 'discard') await discardCardByUid(d.uid); else if(d.a === 'pass') skipTurn();
      else if(d.a === 'leader') await attemptSummonLeader(d.lane || undefined); else if(d.a === 'feed') await eng23FeedByUid(d.uid); else if(d.a === 'aimedBolt') await eng23AimedBolt(d.slot);
      else return 'unknown move ' + d.a; return null; }catch(e){ return String(e && e.message || e); } }, d);
    if(r){ stopped = {a, why: r}; break; }
    done++; if(has('verbose')) console.log(`  move ${done}/${playable.length} r${a.round}: ${d.a}${d.uid != null ? ' ' + d.uid : ''}`);
    await pg.waitForTimeout(350);
  }
  const fin = await ready();
  if(stopped) console.log(`STOPPED at move ${done + 1} of ${playable.length} (journal entry ${stopped.a.i}, round ${stopped.a.round}, ${JSON.stringify(stopped.a.d)}): ${stopped.why}`);
  else console.log(`replayed all ${done} moves: round ${fin && fin.round}, ${fin && fin.over ? 'over, winner ' + fin.winner : 'in play'}, castles ${fin && fin.hp.join(' / ')}`);
  const tail = j.log.slice(stopped ? stopped.a.i : (playable.length ? playable[playable.length - 1].i : 0)).filter(e=> e[1] !== 'cpu').slice(0, 12);
  console.log('  the journal from there: ' + tail.map(e=> `[${e[2]} ${e[3]}] ${e[1]}${e[4] !== undefined ? ' ' + JSON.stringify(e[4]).slice(0, 120) : ''}`).join('\n    '));
  if(errs.length) console.log('  page errors in the replay: ' + errs.slice(0, 5).join(' | '));
  await b.close(); server.close(); process.exit(stopped ? 1 : 0);
});
