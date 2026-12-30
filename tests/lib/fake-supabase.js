// A stand-in for the Supabase API (2026-12-31, package OPT2): http on 127.0.0.1. serveBuild() serves the built page with the live project's address replaced by this
// one's, so the page, supabase-js, the CORS checks and the closing of a tab are the real ones and the live project cannot be reached. Rows live in `db`; every request is logged.
//   const S = await fakeSupabase({latency: 200, uid}), site = await serveBuild(S), cx = await device(browser, S, uid);
//   S.db.profiles.push({...}); S.log -> [{at, m, what, q, bytesIn, bytesOut, st}] (OPTIONS too; realtime as m 'WS')
'use strict';
const http = require('http'), crypto = require('crypto'), fs = require('fs'), path = require('path'), cp = require('child_process');
const LIVE = /https:\/\/[a-z0-9]+\.supabase\.co/g, clone = v=> v == null ? v : JSON.parse(JSON.stringify(v));
const PK = {player_card_unlocks: ['profile_id', 'card_id'], player_currencies: ['profile_id'], player_progress: ['profile_id'], card_overrides: ['id'], profiles: ['id'], player_decks: ['id']};
const sameTime = (a, b)=> /^\d{4}-\d\d-\d\dT/.test(a) && /^\d{4}-\d\d-\d\dT/.test(b) ? a.replace(/(Z|\+00:00)$/, '') === b.replace(/(Z|\+00:00)$/, '') : null; // as text: microseconds count
const cmp = {eq: (a, b)=>{ const t = sameTime(String(a), b); return t == null ? String(a) === b : t; }, neq: (a, b)=> !cmp.eq(a, b), gt: (a, b)=> String(a) > b && !cmp.eq(a, b), gte: (a, b)=> String(a) >= b || cmp.eq(a, b), lt: (a, b)=> String(a) < b, lte: (a, b)=> String(a) <= b,
  in: (a, b)=> b.replace(/^\(|\)$/g, '').split(',').map(x=> x.replace(/^"|"$/g, '')).includes(String(a)), like: (a, b)=> new RegExp('^' + b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*') + '$').test(String(a)), is: (a, b)=> b === 'null' ? a == null : String(a) === b};
async function fakeSupabase(o){
  o = Object.assign({latency: 0, admin: false, rpc: {}}, o || {}); const log = [], db = {profiles: [], player_currencies: [], player_card_unlocks: [], player_decks: [], player_progress: [], card_overrides: [], world_events: [], friendships: [], match_invites: [], ghost_decks: [], raid_bosses: [], raid_week_attempts: [], raid_restarts: [], raid_instance_members: [], feedback: []};
  const uidOf = q=>{ try{ return JSON.parse(Buffer.from(String(q.headers.authorization || '').split('.')[1], 'base64url')).sub || null; }catch(e){ return null; } };
  const rpc = Object.assign({is_app_admin: ()=> !!o.admin,
    progress_patch_v2: (a, uid)=>{ const r = db.player_progress.find(x=> x.profile_id === uid); if(!r || !cmp.eq(r.updated_at, a.p_expect)) return null; r.data = Object.assign({}, r.data, a.p_set); (a.p_unset || []).forEach(k=> delete r.data[k]); r.updated_at = a.p_at; return r.updated_at; },
    start_fight: ()=> [{session_id: crypto.randomUUID(), seed: 7}], submit_fight: ()=> 'accepted', claim_fight_reward: ()=> ({paid: false, why: 'no rule'})}, o.rpc);
  // select=a,b:c,d->>e and rows of other tables along the foreign keys: alias:table!table_column_fkey(columns), (count), alias.column=op.value
  const shape = (t, r, cols, q)=>{ let out = {}; let d = 0, w = ''; const items = []; for(const ch of cols + ','){ if(ch === ',' && !d){ if(w.trim()) items.push(w.trim()); w = ''; continue; } d += ch === '(' ? 1 : ch === ')' ? -1 : 0; w += ch; }
    items.forEach(c=>{ if(c === '*'){ out = Object.assign(clone(r), out); return; } const e = /^(?:(\w+):)?(\w+)(?:!(\w+))?\((.*)\)$/.exec(c), x = e ? null : /^(?:(\w+):)?(\w+)(?:->>(.+))?$/.exec(c); if(x){ out[x[1] || x[3] || x[2]] = clone(x[3] ? (r[x[2]] || {})[x[3]] : r[x[2]]) ?? null; return; } if(!e) return;
      const [, alias, t2, fk, sub] = e, name = alias || t2, own = (fk || '').startsWith(t + '_'), col = fk ? fk.replace(own ? t + '_' : t2 + '_', '').replace(/_fkey$/, '') : 'profile_id'; // own: the key is this table's (one row), else the other's (many)
      if(own){ const one = db[t2].find(y=> y.id === r[col]); out[name] = one ? shape(t2, one, sub, []) : null; return; }
      const f2 = (q || []).filter(([k])=> k.startsWith(name + '.')).map(([k, v])=>{ const i = v.indexOf('.'), op = v.slice(0, i), y = v.slice(i + 1); return z=> cmp[op](z[k.slice(name.length + 1)], y); });
      const l = db[t2].filter(y=> y[col] === r.id && f2.every(g=> g(y))); out[name] = sub === 'count' ? [{count: l.length}] : t2 === 'player_currencies' ? (l[0] ? shape(t2, l[0], sub, []) : null) : l.map(y=> shape(t2, y, sub, [])); });
    return out; };
  const rest = (m, u, body, uid, pref)=>{
    const t = u.pathname.split('/').pop(); if(u.pathname.includes('/rpc/')) return rpc[t] ? [200, rpc[t](body || {}, uid)] : [404, {code: 'PGRST202', message: `Could not find the function public.${t} in the schema cache`}];
    if(!db[t]) return [404, {code: 'PGRST205', message: `Could not find the table 'public.${t}' in the schema cache`}];
    const test = (k, v)=>{ let not = false; if(v.startsWith('not.')){ not = true; v = v.slice(4); } const i = v.indexOf('.'), op = v.slice(0, i), x = v.slice(i + 1); return r=> !!(cmp[op] ? cmp[op](/->>/.test(k) ? null : r[k], x) : true) !== not; };
    const q = [...u.searchParams].filter(([k])=> !['select', 'order', 'limit', 'offset', 'on_conflict', 'columns'].includes(k)), f = q.filter(([k])=> !/^\w+\.\w+$/.test(k)).map(([k, v])=> test(k, v));
    const hit = db[t].filter(r=> f.every(g=> g(r))), cols = u.searchParams.get('select'), pick = r=> shape(t, r, cols || '*', q);
    if(o.noJoin && /\w\(/.test(cols || '')) return [400, {code: 'PGRST200', message: 'Could not find a relationship in the schema cache'}];
    if(m === 'GET'){ const ord = (u.searchParams.get('order') || '').split(',')[0].split('.'); if(ord[0]) hit.sort((a, b)=> (String(a[ord[0]]) < String(b[ord[0]]) ? -1 : 1) * (ord[1] === 'desc' ? -1 : 1)); const off = +(u.searchParams.get('offset') || 0), lim = Math.min(+(u.searchParams.get('limit') || 1000), 1000); return [200, hit.slice(off, off + lim).map(pick), hit.length]; }
    if(m === 'POST'){ const rows = [].concat(body).map(r=>{ const pk = PK[t] || ['id'], old = /resolution=/.test(pref) && db[t].find(x=> pk.every(k=> x[k] === r[k])); if(old) return /ignore-duplicates/.test(pref) ? null : Object.assign(old, r); const nr = Object.assign({id: crypto.randomUUID(), created_at: new Date().toISOString()}, r); db[t].push(nr); return nr; }).filter(Boolean); return [201, /return=representation/.test(pref) ? rows.map(pick) : null]; }
    if(m === 'PATCH'){ hit.forEach(r=> Object.assign(r, body)); return /return=representation/.test(pref) ? [200, hit.map(pick)] : [204, null]; }
    if(m === 'DELETE'){ db[t] = db[t].filter(r=> !hit.includes(r)); return [204, null]; } return [405, {message: m}]; };
  const srv = http.createServer((q, r)=>{ const parts = []; q.on('data', d=> parts.push(d)); q.on('end', ()=>{
    const u = new URL(q.url, 'http://127.0.0.1'), raw = Buffer.concat(parts), e = {at: Date.now(), m: q.method, what: u.pathname.replace(/^\/(rest|auth)\/v1\//, ''), q: u.search, bytesIn: raw.length, bytesOut: 0, st: 0}; log.push(e);
    r.setHeader('access-control-allow-origin', '*'); r.setHeader('access-control-expose-headers', 'Content-Range'); r.setHeader('access-control-allow-headers', q.headers['access-control-request-headers'] || '*'); r.setHeader('access-control-allow-methods', 'GET,POST,PATCH,DELETE,PUT'); if(o.maxAge != null) r.setHeader('access-control-max-age', String(o.maxAge));
    if(q.method === 'OPTIONS'){ e.st = 200; return r.end(); }
    setTimeout(()=>{ let st = 200, body = null, total = null; try{
        if(u.pathname.startsWith('/auth/v1/token')) body = o.session(); else if(u.pathname.startsWith('/auth/')){ st = 422; body = {code: 'anonymous_provider_disabled', msg: 'Anonymous sign-ins are disabled'}; }
        else [st, body, total] = rest(q.method, u, raw.length ? JSON.parse(raw) : null, uidOf(q), String(q.headers.prefer || '')); }catch(x){ st = 500; body = {message: String(x)}; }
      if(/vnd\.pgrst\.object/.test(q.headers.accept || '') && Array.isArray(body)){ if(body.length === 1) body = body[0]; else { st = 406; body = {code: 'PGRST116', message: 'no rows', details: 'The result contains ' + body.length + ' rows'}; } }
      if(total != null) r.setHeader('content-range', (body.length ? '0-' + (body.length - 1) : '*') + '/' + (/count=exact/.test(q.headers.prefer || '') ? total : '*'));
      const out = body == null && st === 204 ? '' : JSON.stringify(body); e.st = st; e.bytesOut = out.length; r.statusCode = st; r.setHeader('content-type', 'application/json'); r.end(out); }, o.latency); }); });
  srv.on('upgrade', (q, sock)=>{ log.push({at: Date.now(), m: 'WS', what: 'realtime', q: '', bytesIn: 0, bytesOut: 0, st: 101}); sock.on('error', ()=>{}); sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + crypto.createHash('sha1').update(q.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64') + '\r\n\r\n'); });
  await new Promise(r=> srv.listen(0, '127.0.0.1', r));
  const b64 = x=> Buffer.from(JSON.stringify(x)).toString('base64url');
  // the sign-in the page finds on the device (never a real one): sec = how long it is still valid
  const session = (uid, sec)=>{ const exp = Math.floor(Date.now() / 1000) + sec; return {access_token: b64({alg: 'HS256', typ: 'JWT'}) + '.' + b64({sub: uid, exp, role: 'authenticated', is_anonymous: false}) + '.test', refresh_token: 'r', token_type: 'bearer', expires_in: sec, expires_at: exp, user: {id: uid, aud: 'authenticated', role: 'authenticated', email: 'player@example.test', is_anonymous: false, user_metadata: {}, app_metadata: {provider: 'google'}}}; };
  if(!o.session) o.session = ()=> session(o.uid, 3600);
  return {log, db, opts: o, session, storageKey: 'sb-127-auth-token', url: `http://127.0.0.1:${srv.address().port}`, close: ()=> srv.close()};
}
// the built page on 127.0.0.1, and a browser context whose device holds a sign-in (uid) or none; the tutorials are done
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'}, ROOT = path.join(__dirname, '..', '..');
const serveBuild = S=> new Promise(res=>{ const s = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p); if(!f.startsWith(ROOT)){ r.writeHead(403); return r.end(); } fs.readFile(f, (e, b)=>{ if(e){ r.writeHead(404); return r.end(); } if(/\.(js|html)$/.test(f)) b = Buffer.from(b.toString('utf8').replace(LIVE, S.url)); r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(b); }); }); s.listen(0, '127.0.0.1', ()=> res({url: `http://127.0.0.1:${s.address().port}/`, close: ()=> s.close()})); });
async function device(browser, S, uid){ const cx = await browser.newContext({viewport: {width: 1366, height: 768}});
  await cx.addInitScript(({k, s})=>{ window.__bwAllowCloud = true; try{ if(sessionStorage.getItem('__t')) return; sessionStorage.setItem('__t', '1'); sessionStorage.setItem('bramblewood_seen_splash', '1'); if(localStorage.getItem('__t')) return; localStorage.setItem('__t', '1'); if(s) localStorage.setItem(k, s);
    localStorage.setItem('bramblewood_arena_tutorial_done', '1'); localStorage.setItem('bramblewood_tutorial2_done_v1', '1'); localStorage.setItem('bramblewood_name_chosen_v1', '1'); localStorage.setItem('bramblewood_arena_profile', '{"name":"Test Otter"}'); }catch(e){} }, {k: S.storageKey, s: uid ? JSON.stringify(S.session(uid, 3000)) : null}); return cx; }
const playwright = ()=>{ for(const m of ['playwright', '/opt/npm-tools/node_modules/playwright']) try{ return require(m); }catch(e){} return require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright')); };
const inStep = pg=> pg.waitForFunction('typeof cloudSyncSettled === "function" && cloudSyncSettled() && ui12CloudInitDone', null, {timeout: 60000});
module.exports = {fakeSupabase, serveBuild, device, playwright, inStep};
