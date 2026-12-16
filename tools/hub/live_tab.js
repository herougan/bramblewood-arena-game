// 2026-12-16 (LIVEHUB1, owner 08:27: "master hub should have two tabs, one for live data, one for thinking"): the 📡 Live view. Lazy: hub_app.js fetches
// this file (.hub/lazy/live.js) the first time Live opens. Data: the viewer's own claude.ai connectors through the artifact runtime (claude.use("mcp")),
// read when the page opens and refreshed on a timer; no token in the page. Only fixed SELECT texts below (nothing typed or fetched becomes SQL),
// aggregates only (never an e-mail, IP, user agent or full user id), and every connector value is set with textContent.
(function(){
  const SB = 'Supabase', VC = 'Vercel', PID = 'xjctfwobcsyiztecutrb';
  const $ = (t, c, x)=>{ const e = document.createElement(t); if(c) e.className = c; if(x != null) e.textContent = x; return e; };
  const NS = 'http://www.w3.org/2000/svg', S = (t, a)=>{ const e = document.createElementNS(NS, t); for(const k in a) e.setAttribute(k, a[k]); return e; };
  const num = v=> { const n = Number(v); return isFinite(n) ? n : 0; };
  const fmtN = v=> num(v).toLocaleString('en');
  const fmtMs = v=> num(v) >= 1000 ? (num(v) / 1000).toFixed(1) + ' s' : Math.round(num(v)) + ' ms';
  const ago = t=>{ const s = Math.max(0, (Date.now() - t) / 1000); return s < 90 ? 'just now' : s < 5400 ? Math.round(s / 60) + ' min ago' : s < 129600 ? Math.round(s / 3600) + ' h ago' : Math.round(s / 86400) + ' d ago'; };

  // ---------- one shared chart helper (inline SVG, no library, colours from the --lv-* tokens) ----------
  // stack(el, labels, series): vertical stacked bars, one bar per label; series = [{name, vals[]}]. hbar(el, rows, unit): horizontal bars, rows = [{label, value, text}].
  const chart = {
    stack(el, labels, series, title){
      el.textContent = ''; const W = 560, H = 170, L = 30, B = 20, n = labels.length || 1, bw = (W - L) / n;
      const tot = labels.map((_, i)=> series.reduce((a, s)=> a + num(s.vals[i]), 0)), mx = Math.max(1, ...tot);
      const svg = S('svg', {viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': (title || 'Chart') + ': ' + labels.map((l, i)=> l + ' ' + tot[i]).join(', '), class: 'lv-svg'});
      [0, .5, 1].forEach(f=>{ const y = H - B - (H - B - 8) * f; svg.append(S('line', {x1: L, x2: W, y1: y, y2: y, class: 'lv-grid'})); const t = S('text', {x: L - 4, y: y + 3, class: 'lv-ax', 'text-anchor': 'end'}); t.textContent = fmtN(Math.round(mx * f)); svg.append(t); });
      labels.forEach((l, i)=>{ let y = H - B; const g = S('g', {}); const tt = S('title', {}); tt.textContent = l + ': ' + series.map(s=> s.name + ' ' + num(s.vals[i])).join(', '); g.append(tt);
        series.forEach((s, k)=>{ const h = (H - B - 8) * num(s.vals[i]) / mx; if(h <= 0) return; y -= h; g.append(S('rect', {x: L + i * bw + bw * .12, y, width: bw * .76, height: h, class: 'lv-s' + (k % 6)})); });
        svg.append(g); if(i % Math.ceil(n / 7) === 0 || i === n - 1){ const t = S('text', {x: L + i * bw + bw / 2, y: H - 5, class: 'lv-ax', 'text-anchor': 'middle'}); t.textContent = l; svg.append(t); } });
      el.append(svg);
      if(series.length > 1 || (series[0] && series[0].name)){ const lg = $('p', 'lv-legend'); series.forEach((s, k)=>{ const i = $('span', 'lv-key'); i.append($('i', 'lv-sw lv-s' + (k % 6)), document.createTextNode(s.name)); lg.append(i); }); el.append(lg); } },
    hbar(el, rows){
      el.textContent = ''; const mx = Math.max(1, ...rows.map(r=> num(r.value)));
      rows.forEach(r=>{ const row = $('div', 'lv-hb'); const bar = $('span', 'lv-hb-bar'); const fill = $('i'); fill.style.width = Math.max(2, 100 * num(r.value) / mx) + '%'; bar.append(fill);
        row.append($('span', 'lv-hb-l', r.label), bar, $('b', 'lv-hb-v', r.text != null ? r.text : fmtN(r.value))); el.append(row); }); }
  };

  // ---------- reading connector payloads defensively (the shape is not fixed) ----------
  function rowsOf(x, d){
    d = d || 0; if(x == null || d > 6) return null;
    if(typeof x === 'string'){ const s = x.trim(); if(!s) return null;
      try{ const r = rowsOf(JSON.parse(s), d + 1); if(r) return r; }catch(e){}
      const a = s.indexOf('['), b = s.lastIndexOf(']'); if(a >= 0 && b > a){ try{ return rowsOf(JSON.parse(s.slice(a, b + 1)), d + 1); }catch(e){} } return null; }
    if(Array.isArray(x)){ if(x.length && x.every(c=> c && typeof c === 'object' && c.type === 'text' && 'text' in c)) return rowsOf(x.map(c=> c.text).join('\n'), d + 1); return x; }
    if(typeof x === 'object') for(const k of ['result', 'rows', 'data', 'content', 'payload', 'deployments']){ if(k in x){ const r = rowsOf(x[k], d + 1); if(r) return r; } }
    return null;
  }
  const one = rows=> (rows && rows[0]) || {};

  // ---------- the cards ----------
  const tile = (host, label, value, sub)=>{ const t = $('div', 'lv-tile'); t.append($('b', 'lv-n', value), $('span', 'lv-l', label)); if(sub) t.append($('small', '', sub)); host.append(t); };
  const sec = (root, id, title, note)=>{ const s = $('section', 'lv-sec'); s.id = 'lv-' + id; const h = $('div', 'lv-h'); h.append($('h2', '', title), $('span', 'lv-fresh', 'waiting for data…')); s.append(h); if(note) s.append($('p', 'lv-note', note)); const body = $('div', 'lv-body'); s.append(body); root.append(s); return {s, body, fresh: h.lastChild}; };
  const setFresh = (c, text, bad)=>{ c.fresh.textContent = text; c.fresh.classList.toggle('lv-bad', !!bad); };
  const waiting = (host, label, what)=>{ const t = $('div', 'lv-tile lv-wait'); t.append($('b', 'lv-n', '—'), $('span', 'lv-l', label), $('small', '', 'waiting on PERFTEL1-1 · ' + what)); host.append(t); };

  // the fixed texts (SELECT only)
  const SQL = {
    players: `with act as (select profile_id as id, updated_at as t from public.player_progress union all select user_id, created_at from public.fight_sessions)
select (select count(*) from public.profiles) as accounts,
 (select count(*) from auth.users where coalesce(is_anonymous, false)) as guests,
 (select count(*) from auth.users where not coalesce(is_anonymous, false)) as signed_in,
 (select count(*) from auth.users where created_at > now() - interval '1 day') as new1,
 (select count(*) from auth.users where created_at > now() - interval '7 days') as new7,
 (select count(*) from auth.users where created_at > now() - interval '30 days') as new30,
 (select count(distinct id) from act where t > now() - interval '1 day') as act1,
 (select count(distinct id) from act where t > now() - interval '7 days') as act7,
 (select count(distinct id) from act where t > now() - interval '30 days') as act30`,
    top: `select left(md5(user_id::text), 6) as id, count(*) as fights from public.fight_sessions group by user_id order by 2 desc limit 5`,
    days: `select to_char(d::date, 'MM-DD') as day, coalesce(k, 'other') as kind, coalesce(n, 0) as n from generate_series(current_date - 13, current_date, interval '1 day') d
 left join (select created_at::date as dd, 'fight:' || coalesce(mode, '?') as k, count(*) as n from public.fight_sessions where created_at > current_date - 14 group by 1, 2
  union all select played_at::date, 'history', count(*) from public.match_history where played_at > current_date - 14 group by 1
  union all select fought_at::date, 'raid', count(*) from public.raid_week_attempts where fought_at > current_date - 14 group by 1
  union all select created_at::date, 'coop', count(*) from public.coop_rooms where created_at > current_date - 14 group by 1) x on x.dd = d::date order by d`,
    now: `select (select count(*) from public.coop_rooms where status = 'playing' and updated_at > now() - interval '1 hour') as coop_live,
 (select count(*) from public.fight_sessions where status = 'open' and expires_at > now()) as open_fights,
 (select count(*) from public.player_progress_refused where refused_at > now() - interval '1 day') as refused1,
 (select count(*) from public.player_progress_refused where refused_at > now() - interval '7 days') as refused7,
 (select count(*) from public.cheat_flags where created_at > now() - interval '1 day') as cheat1,
 (select count(*) from public.cheat_flags where created_at > now() - interval '7 days') as cheat7`,
    api: `SELECT log_attributes['request.path'] AS path, count() AS n, quantile(0.5)(toFloat64OrZero(log_attributes['response.origin_time'])) AS p50, quantile(0.95)(toFloat64OrZero(log_attributes['response.origin_time'])) AS p95, countIf(toUInt32OrZero(log_attributes['response.status_code']) >= 400) AS errs FROM logs WHERE log_attributes['request.path'] != '' GROUP BY path ORDER BY n DESC LIMIT 12`,
    auth: `SELECT formatDateTime(toStartOfHour(timestamp), '%H:00') AS h, count() AS n FROM logs WHERE log_attributes['request.path'] LIKE '/auth/v1/%' AND toUInt32OrZero(log_attributes['response.status_code']) >= 400 GROUP BY toStartOfHour(timestamp) ORDER BY toStartOfHour(timestamp)`
  };

  // ---------- the page ----------
  let started = false;
  function init(host){
    if(started) return; started = true; host.textContent = '';
    const intro = $('p', 'lv-note', 'Read-only, when this page opens and every few minutes. Counts only: no e-mail, IP, user agent or full id.'); host.append(intro);
    const P = sec(host, 'players', '👥 Players'), PL = sec(host, 'play', '🎮 Play'), SV = sec(host, 'sla', '⏱️ Server speed (last 24 h)'), ST = sec(host, 'site', '🚀 Site deploys'), CL = sec(host, 'client', '📱 Player side');
    const w = CL.body.appendChild($('div', 'lv-tiles'));
    waiting(w, 'Page load', 'time to first screen'); waiting(w, 'Pack open', 'time to reveal'); waiting(w, 'Screen switch', 'tab to painted');
    CL.body.append($('p', 'lv-note', 'Needs a table the game can write to (supabase/proposed/perftel1-2026-12-16.sql). Vercel Web Analytics and Speed Insights are off on the project; turning them on is an account setting.'));
    setFresh(CL, 'no data yet');
    let mcp = null;
    const go = async()=>{
      try{ mcp = typeof claude !== 'undefined' && claude && claude.use ? await claude.use('mcp') : null; }catch(e){ mcp = null; }
      if(!mcp){ host.textContent = ''; host.append($('p', 'lv-empty', 'Connect Supabase / Vercel in claude.ai to see live data')); return; }
      const pa = P.body.appendChild($('div', 'lv-tiles')), tp = P.body.appendChild($('div', 'lv-top')), sa = SV.body.appendChild($('div', 'lv-tblw')), ah = SV.body.appendChild($('div', 'lv-chart'));
      watch(P, SB, 'execute_sql', {project_id: PID, query: SQL.players}, rows=>{ const r = one(rows); pa.textContent = ''; const a = pa; tile(a, 'Accounts', fmtN(r.accounts), fmtN(r.signed_in) + ' signed in · ' + fmtN(r.guests) + ' guests');
        tile(a, 'New · 1 / 7 / 30 days', [r.new1, r.new7, r.new30].map(fmtN).join(' / ')); tile(a, 'Active · 1 / 7 / 30 days', [r.act1, r.act7, r.act30].map(fmtN).join(' / ')); }, 300000);
      watch({body: null, fresh: $('span')}, SB, 'execute_sql', {project_id: PID, query: SQL.top}, rows=>{ const t = tp; t.textContent = '';
        t.append($('h3', '', 'Top 5 by fights')); const h = $('div', 'lv-hbars'); t.append(h); chart.hbar(h, rows.map(r=> ({label: '#' + r.id, value: r.fights}))); }, 600000);
      watch(PL, SB, 'execute_sql', {project_id: PID, query: SQL.days}, rows=>{ const days = [...new Set(rows.map(r=> r.day))], kinds = [...new Set(rows.map(r=> r.kind))].filter(k=> k !== 'other' || rows.some(r=> r.kind === 'other' && num(r.n)));
        const el = PL.body.querySelector('.lv-chart') || PL.body.appendChild($('div', 'lv-chart'));
        chart.stack(el, days, kinds.map(k=> ({name: k, vals: days.map(d=> rows.filter(r=> r.day === d && r.kind === k).reduce((a, r)=> a + num(r.n), 0))})), 'Fights per day'); }, 600000);
      watch({fresh: $('span')}, SB, 'execute_sql', {project_id: PID, query: SQL.now}, rows=>{ const r = one(rows); let a = PL.body.querySelector('.lv-tiles'); if(!a){ a = $('div', 'lv-tiles'); PL.body.prepend(a); } a.textContent = '';
        tile(a, 'Live matches', fmtN(r.coop_live), fmtN(r.open_fights) + ' fights open'); tile(a, 'Refused saves · 1 / 7 d', fmtN(r.refused1) + ' / ' + fmtN(r.refused7)); tile(a, 'Cheat flags · 1 / 7 d', fmtN(r.cheat1) + ' / ' + fmtN(r.cheat7)); }, 60000);
      const t0 = new Date(Date.now() - 23.5 * 3600e3).toISOString();
      watch(SV, SB, 'query_logs', {project_id: PID, sql: SQL.api, iso_timestamp_start: t0}, rows=>{ sa.textContent = '';
        const tb = sa.appendChild($('table', 'lv-tbl')); const hd = tb.createTHead().insertRow(); ['Path', 'Requests', 'p50', 'p95', 'Errors'].forEach(x=> hd.append($('th', '', x)));
        const bd = tb.createTBody(); rows.forEach(r=>{ const tr = bd.insertRow(), er = num(r.n) ? 100 * num(r.errs) / num(r.n) : 0; [String(r.path || '?'), fmtN(r.n), fmtMs(r.p50), fmtMs(r.p95), er.toFixed(1) + '%'].forEach((x, i)=>{ const c = tr.insertCell(); c.textContent = x; if(i && i < 4) c.className = 'num'; if(i === 4){ c.className = 'num' + (er >= 5 ? ' lv-bad' : ''); } }); });
        }, 300000);
      watch({fresh: $('span')}, SB, 'query_logs', {project_id: PID, sql: SQL.auth, iso_timestamp_start: t0}, rows=>{ const el = ah; el.textContent = ''; el.append($('h3', '', 'Auth refusals per hour')); const cv = el.appendChild($('div')); chart.stack(cv, rows.map(r=> r.h), [{name: 'refused', vals: rows.map(r=> r.n)}], 'Auth refusals per hour'); }, 300000);
      watch(ST, VC, 'list_deployments', {projectId: 'bramblewood-arena', limit: 8, target: 'production'}, rows=>{ ST.body.textContent = ''; const l = ST.body.appendChild($('ul', 'lv-dep'));
        rows.slice(0, 8).forEach(d=>{ const t = d.created || d.createdAt || d.createdTime, rd = d.ready || d.readyAt || d.buildingAt && d.ready, bs = d.buildingAt || t, st = String(d.state || d.readyState || d.status || '?');
          const li = $('li', 'lv-d-' + (/ready/i.test(st) ? 'ok' : /error|fail|cancel/i.test(st) ? 'bad' : 'mid')); li.append($('b', '', st.toLowerCase()), $('span', '', t ? new Date(num(t) || t).toLocaleString('en-GB', {dateStyle: 'short', timeStyle: 'short'}) : '?'), $('span', '', rd && bs ? 'build ' + Math.round((num(rd) - num(bs)) / 1000) + ' s' : '')); l.append(li); }); }, 300000);
    };
    // watch(card, server, tool, input, render, every): one subscription; errors say so on the card, retryable ones are retried 3 times
    function watch(card, server, tool, input, render, every){
      let tries = 0;
      const on = ev=>{
        if(!ev) return;
        if(ev.type === 'error' || ev.error){ const er = ev.error || ev; if(er && er.retryable && tries < 3){ tries++; setTimeout(sub, 2000 * tries * tries); } setFresh(card, 'no data: ' + String((er && er.message) || er || 'error').slice(0, 80), true); return; }
        if(ev.type && ev.type !== 'data') return;
        try{ const rows = rowsOf(ev.result && 'payload' in ev.result ? ev.result.payload : ev.result); if(!rows) throw new Error('unreadable payload'); render(rows);
          const at = (ev.cache && ev.cache.storedAt) || (ev.result && ev.result.cache && ev.result.cache.storedAt); setFresh(card, 'updated ' + (at ? ago(num(at) || Date.parse(at)) : 'now')); }
        catch(e){ setFresh(card, 'no data: ' + String(e.message || e).slice(0, 80), true); }
      };
      const sub = ()=>{ try{ mcp.watchTool(server, tool, input, on, {refetchInterval: every}); }catch(e){ setFresh(card, 'no data: ' + String(e.message || e).slice(0, 80), true); } };
      sub();
    }
    go();
  }
  window.hubLive = {init, chart, rowsOf};
})();
