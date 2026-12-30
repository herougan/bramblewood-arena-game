// Package OPT2 (2026-12-30): one start-up answer (supabase/proposed/20261230_opt2_start_up.sql) and its versions (bramblewood-start.js).
// The SQL itself is proved on a throwaway Postgres by supabase/proposed/opt2-check/check_local.sh; OPT2_PG=1 runs it here too (needs root).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), ROOT = path.join(__dirname, '..');
const S = require('../bramblewood-start.js'), I = require('../bramblewood-integrity.js');
const code = fs.readFileSync(path.join(ROOT, 'supabase/proposed/20261230_opt2_start_up.sql'), 'utf8').replace(/--.*$/gm, '');
let n = 0, bad = 0; const ok = (v, what, got)=>{ n++; if(!v){ bad++; console.log('FAIL ' + what + (got === undefined ? '' : ': ' + JSON.stringify(got))); } };

// 1. the function runs with the caller's rights, writes nothing and can be undone
ok(/security invoker/.test(code) && !/security definer/i.test(code) && /set search_path = ''/.test(code) && /\bstable\b/.test(code), '1. runs as the caller, reads only, fixed search_path');
ok(!/\b(insert|update|delete|truncate|execute format)\b/i.test(code.replace(/grant execute[^;]*;|revoke[^;]*;|comment on[\s\S]*?;/gi, '')), '1. no write and no built query');
ok(/revoke all on function public\.start_up_v1\(jsonb, text\[\]\) from public;/.test(code), '1. no right for "public"');
ok(!(code.match(/\b(from|join)\s+(profiles|player_|card_overrides|world_events|friendships|match_invites)/g) || []).length, '1. every table is named with its schema');
ok(/where p\.id = uid\)/.test(code) && (code.match(/profile_id = uid/g) || []).length >= 6, '1. own rows by the signed-in id, never by an argument');

// 2. versions: as Postgres prints jsonb (parity.js compares 60 random collections with the database)
ok(S.pgText([{u: 'a b', l: 3, v: 1, foo: 'é "x"'}, null, 2.5]) === '[{"l": 3, "u": "a b", "v": 1, "foo": "é \\"x\\""}, null, 2.5]', '2. keys by length, then by letter', S.pgText([{u: 'a', foo: 1}]));
const row = {card_id: 'worker-ant', level: 3, copies: [{u: 'k1', l: 3, v: 1}]}, h = S.unlockHash(row);
ok(h.length === 16 && h === S.unlockHash({card_id: 'worker-ant', level: '3', copies: [{v: 1, l: 3, u: 'k1'}]}), '2. the same row, however it was built, has the same fingerprint');
ok([{level: 4}, {copies: null}, {copies: []}, {card_id: 'ant'}].every(x=> S.unlockHash(Object.assign({}, row, x)) !== h), '2. level, copies and card each change it');
ok(S.unlocksVersion({b: '2', a: '1'}) === I.sha256('12') && S.unlocksVersion({}) === I.sha256(''), '2. the collection: rows in card order; an empty one is the empty text');
ok(S.decksVersion({b: 5.9, a: 7}) === I.sha256('a:7,b:5'), '2. decks: id and save time, whole milliseconds');

// 3. a card edit cleared on the server is noticed
const held = {a: '1', b: '1', c: '1'};
ok(S.cardsComplete(held, {old: 3, rows: []}) && S.cardsComplete(held, {old: 2, rows: [{id: 'b'}]}) && S.cardsComplete(held, {old: 3, rows: [{id: 'new'}]}), '3. nothing new, an edited row, a new row: complete');
ok(!S.cardsComplete(held, {old: 2, rows: []}) && !S.cardsComplete(held, {old: 2, rows: [{id: 'new'}]}) && !S.cardsComplete(held, {old: 4, rows: []}), '3. a removed row, or one this device never saw: ask for all');

if(process.env.OPT2_PG === '1'){ const r = cp.spawnSync('bash', [path.join(ROOT, 'supabase/proposed/opt2-check/check_local.sh')], {encoding: 'utf8', timeout: 240000}); ok(/OPT2 PASS (\d+)\/\1/.test(r.stdout), '4. the local Postgres check', (r.stdout || r.stderr).split('\n').filter(l=> /^(BAD|OPT2|mock)/.test(l))); }
console.log(`opt2: ${n - bad}/${n} passed`); process.exit(bad ? 1 : 0);
