#!/usr/bin/env node
// Package OPT2 (2026-12-31): the wallet in a real browser, the built page and the real supabase-js against tests/lib/fake-supabase.js (nothing leaves this machine):
// a win and the tab closed at once, F5 right after a win, two tabs, a second device, no connection, a full reset. The rules themselves: tests/opt2b-2026-12-31.js.
// Build first; run under bash tools/pipeline/locked.sh --class ui
'use strict';
const {fakeSupabase, serveBuild, device, playwright, inStep} = require('../lib/fake-supabase.js');
let bad = 0, n = 0; const ok = (c, m)=>{ n++; if(!c) bad++; console.log((c ? '  ok ' : '  ✗ ') + m); }, sleep = ms=> new Promise(r=> setTimeout(r, ms));
(async ()=>{
  const UID = '11111111-2222-4333-8444-555555555555', S = await fakeSupabase({latency: 150, uid: UID, admin: true}), site = await serveBuild(S), at = '2026-12-30T08:00:00.123456+00:00';
  S.db.profiles.push({id: UID, display_name: 'Test Otter', rating: 1500, friend_code: 'TEST01', last_seen_at: at});
  S.db.player_currencies.push({profile_id: UID, gold: 500, gems: 20, dust: 60, metal: 0, raid_points: 3, raid_points_updated_at: at, blossoms: 0, raid_shards: {}, updated_at: at});
  S.db.player_progress.push({profile_id: UID, data: {bramblewood_arena_tutorial_done: '1', bramblewood_tutorial2_done_v1: '1'}, updated_at: at});
  const row = ()=> S.db.player_currencies[0].gold, b = await playwright().chromium.launch(), gold = pg=> pg.evaluate('myCurrencies.gold'), win = (pg, k)=> pg.evaluate(`grantCurrency('gold', ${k})`), errs = [];
  const open = async cx=>{ const pg = await cx.newPage(); pg.on('pageerror', e=> errs.push(e.message)); await pg.goto(site.url); await inStep(pg); return pg; }, is = async (what, pg, want)=>{ await sleep(900); const g = await gold(pg); ok(g === want && row() === want, `${what}: ${g} here, ${row()} on the server`); };
  const A = await device(b, S, UID); let p = await open(A); await is('signed in: the server\'s wallet', p, 500);
  win(p, 40).catch(()=>{}); await sleep(30); await p.close(); await sleep(700); p = await open(A); await is('a win, the tab closed at once', p, 540);
  await win(p, 10); await p.reload(); await inStep(p); await is('F5 right after a win', p, 550);
  const p2 = await open(A); await win(p, 5); await sleep(700); await win(p2, 5); await is('two tabs of one browser win in turn', p2, 560); await is('(the first tab)', p, 560); await p2.close();
  await A.setOffline(true); await win(p, 30); await sleep(400); await A.setOffline(false); await is('won without a connection, sent when it is back', p, 590);
  const B = await device(b, S, UID), q = await open(B); await win(q, 7); await is('a second device', q, 597); await win(p, 3); await is('the first one did not know: the server\'s number, not a sum', p, 597); await win(p, 3); await is('and then in step', p, 600);
  const calls = S.log.length; await p.evaluate('cloudPushCurrencies()'); await sleep(400); ok(S.log.length === calls, 'nothing changed: nothing sent');
  await p.evaluate('window.__r = adminAllowed(), ui17FullReset()').catch(()=>{}); await sleep(2500); await inStep(p); ok(row() === 200 && await gold(p) === 200, `a full reset stays: ${await gold(p)} here, ${row()} on the server`); await win(q, 7); await is('and the other device follows it', q, 200);
  ok(!errs.length, 'no page errors ' + errs.slice(0, 3).join(' | ')); ok(!S.log.some(e=> e.st >= 500), 'the stand-in understood every request ' + S.log.filter(e=> e.st >= 500).slice(0, 3).map(e=> e.m + ' ' + e.what).join(', '));
  await b.close(); S.close(); site.close(); console.log(`opt2_wallet: ${n - bad}/${n} passed`); process.exit(bad ? 1 : 0);
})().catch(e=>{ console.error(e); process.exit(1); });
