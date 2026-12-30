#!/usr/bin/env node
// Package OPT2 (2026-12-31), objective O23: how often the game asks the server. The built page in Chromium against tests/lib/fake-supabase.js (nothing reaches
// the live project): a page load signed in, 30 s after it, a return to the tab, one hour open (from the timers), and a guest's load. Every request is counted, the
// CORS checks apart; `trips` is how many answers must be waited for one after another until "saved and in step". Over the budget = fail.
// node tests/e2e/opt2_calls_2026_12_31.js [--list]   (--list prints every request). Build first; run under bash tools/pipeline/locked.sh --class ui
'use strict';
const fs = require('fs'), path = require('path'), {fakeSupabase, serveBuild, device, playwright, inStep} = require('../lib/fake-supabase.js');
const ROOT = path.join(__dirname, '..', '..'), LIST = process.argv.includes('--list'), LAT = 200;
// the most requests each may take (CORS checks not counted); lower them when a step ships, never raise one without a reason here
const BUDGET = {load: 3, trips: 1, after: 2, back: 4, guest: 1, guestAfter: 2}; // after / back: + "has anybody struck this week's raid?" (12-31 review: the reward for being there when it falls); // before OPT2, from the live log of 12-30: 19 at a load, 6 on a return
let bad = 0, n = 0; const ok = (c, m)=>{ n++; if(!c) bad++; console.log((c ? '  ok ' : '  ✗ ') + m); }, sleep = ms=> new Promise(r=> setTimeout(r, ms));
(async ()=>{
  const UID = '11111111-2222-4333-8444-555555555555', S = await fakeSupabase({latency: LAT, uid: UID});
  const site = await serveBuild(S), URL0 = site.url;
  const at = new Date(Date.now() - 864e5).toISOString().replace('Z', '+00:00'), ids = Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/cards.json'), 'utf8')).cards || {}).slice(0, 60);
  S.db.profiles.push({id: UID, display_name: 'Test Otter', rating: 1500, friend_code: 'TEST01', last_seen_at: at});
  S.db.player_currencies.push({profile_id: UID, gold: 500, gems: 20, dust: 60, metal: 0, raid_points: 3, raid_points_updated_at: at, blossoms: 0, raid_shards: {}, updated_at: at});
  S.db.player_progress.push({profile_id: UID, data: {bramblewood_arena_tutorial_done: '1', bramblewood_tutorial2_done_v1: '1', bramblewood_conquest_progress_v1: JSON.stringify({completed: ['m1:1-1', 'm1:1-2']})}, updated_at: at});
  for(let i = 0; i < 20; i++) S.db.card_overrides.push({id: '__cfg:map-layout:m' + i, data: null, deleted: true, deleted_snapshot: null, updated_at: at});
  const b = await playwright().chromium.launch(), open = signedIn=> device(b, S, signedIn ? UID : null), settled = inStep;
  const show = (title, from)=>{ const l = S.log.slice(from), calls = l.filter(e=> e.m !== 'OPTIONS'), pre = l.length - calls.length; if(LIST){ console.log(`-- ${title}: ${calls.length} requests, ${pre} CORS checks`); const t0 = (l[0] || {}).at; calls.forEach(e=> console.log(`   +${String(e.at - t0).padStart(5)} ms ${e.m.padEnd(5)} ${(e.what + e.q).slice(0, 110)}  up ${e.bytesIn} down ${e.bytesOut} ${e.st}`)); } return {n: calls.length, pre, calls}; };
  // how many answers had to be waited for one after another (a request that left after another's answer), so that a busy machine does not count
  const chain = l=>{ const d = []; l.forEach((e, i)=>{ d[i] = 1 + Math.max(0, ...l.slice(0, i).map((x, j)=> e.at >= x.at + LAT ? d[j] : 0)); }); return Math.max(0, ...d); };
  const cost = (what, x, budget)=> ok(x <= budget, `${what}: ${x} (budget ${budget})`);

  const cx = await open(true), pg = await cx.newPage(); await pg.goto(URL0); await settled(pg); await sleep(24000); // the first sign-in on this device fills it; what counts is the next load
  let from = S.log.length; await pg.reload(); await settled(pg); const tEnd = Date.now(); await sleep(6000); const load = show('page load, signed in', from), trips = chain(load.calls.filter(e=> e.at <= tEnd)), took = tEnd - S.log[from].at;
  from = S.log.length; await sleep(22000); const after = show('the 30 s after it', from);
  from = S.log.length; // away for 6 minutes and back: the page's clock moves, its timers do not
  await pg.evaluate(()=>{ const d = Date.now.bind(Date), hide = v=>{ Object.defineProperty(document, 'hidden', {configurable: true, get: ()=> v}); Object.defineProperty(document, 'visibilityState', {configurable: true, get: ()=> v ? 'hidden' : 'visible'}); document.dispatchEvent(new Event('visibilitychange')); }; hide(true); Date.now = ()=> d() + 16 * 60e3; hide(false); window.dispatchEvent(new Event('focus')); });
  await sleep(5000); const back = show('back to the tab after 16 minutes', from);
  await cx.close();
  const cg = await open(false), pgg = await cg.newPage(); await pgg.goto(URL0); await pgg.waitForFunction('typeof ui12CloudInitDone !== "undefined" && ui12CloudInitDone', null, {timeout: 90000}); await sleep(24000);
  from = S.log.length; await pgg.reload(); await pgg.waitForFunction('typeof ui12CloudInitDone !== "undefined" && ui12CloudInitDone', null, {timeout: 90000}); await sleep(6000); const guest = show('page load, guest', from);
  from = S.log.length; await sleep(20000); const guestAfter = show('guest, the 30 s after it', from);
  cost('a page load signed in, requests', load.n, BUDGET.load); cost('answers waited for one after another until "in step"', trips, BUDGET.trips); console.log(`   (${took} ms with ${LAT} ms an answer, on this machine)`); cost('the 30 s after it', after.n, BUDGET.after); cost('back to the tab', back.n, BUDGET.back);
  cost('a page load as a guest', guest.n, BUDGET.guest); cost('the 30 s after it, guest', guestAfter.n, BUDGET.guestAfter);
  console.log(`   CORS checks: load ${load.pre}, after ${after.pre}, back ${back.pre}, guest ${guest.pre}`);
  await b.close(); S.close(); site.close(); console.log(`opt2_calls: ${n - bad}/${n} passed`); process.exit(bad ? 1 : 0);
})().catch(e=>{ console.error(e); process.exit(1); });
