'use strict';
// 2026-12-15 (package PERFSCAN1): merges the shards of tools/perf/scan.js (docs/perf/.scan-parts/*.json) into docs/perf/scan-<date>.json + .md:
// the 15 worst slowdowns, grouped under LAG1 / CODEXLAG1 / LOADCUT1, each with the screen, the measure, the likely code (functions from the CPU profile, found in
// the sources) and the proposed fix + expected gain (tools/perf/scan-fixes.json: first entry whose `match` regex hits the item's name or its profile functions).
// Cost, in ms, one number to rank by: runtime windows at 390 px / 4x: total blocking time (first open or warm, the larger) + half the frame jank (ms spent over 16.7 ms a frame); with no 4x row, 3x the 1366 px row.
// Load: boot blocking time at 4x; page weight as its download time on fast 4G (kB x 0.89 ms); the biggest single files likewise.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..'), PARTS = path.join(ROOT, 'docs/perf/.scan-parts');
const rd = f=> (fs.readFileSync.real || fs.readFileSync).call(fs, f, 'utf8');
module.exports = function(date){
  const parts = fs.readdirSync(PARTS).filter(f=> f.endsWith('.json')).map(f=> JSON.parse(rd(path.join(PARTS, f))));
  const rows = parts.flatMap(p=> p.rows.map(r=> Object.assign({shard: p.shard}, r))), good = rows.filter(r=> r.group !== 'info' && !r.error);
  const fixes = fs.existsSync(path.join(__dirname, 'scan-fixes.json')) ? JSON.parse(rd(path.join(__dirname, 'scan-fixes.json'))) : [];
  const srcs = ['arena_app.js'].concat(fs.readdirSync(ROOT).filter(f=> /^bramblewood-.*\.js$/.test(f))).map(f=> [f, rd(path.join(ROOT, f))]);
  const where = fn=>{ if(!/^[A-Za-z_$][\w$]*$/.test(fn)) return null; const re = new RegExp('^(?:async )?function ' + fn.replace(/\$/g, '\\$') + '\\(', 'm');
    for(const [f, t] of srcs){ const m = re.exec(t); if(m) return f + ':' + (t.slice(0, m.index).split('\n').length); } return null; };
  const cost = r=> Math.max(r.tbt_ms, r.first_open_tbt_ms || 0) + 0.5 * (r.jank_ms || 0);
  const items = [], by = {};
  good.filter(r=> r.group !== 'LOADCUT1').forEach(r=> (by[r.name] = by[r.name] || {})[r.cfg] = r);
  for(const [name, m] of Object.entries(by)){
    const p = m[390], q = m[1366], main = p || q, c = p ? cost(p) : 3 * cost(q), prof = (p && p.profile) || (q && q.profile) || {self: [], entry: []};
    const fns = prof.entry.map(e=> e.name).filter(n=> !/native|^\(/.test(n)).slice(0, 3).concat(prof.self.map(e=> e.name.replace(/ .*/, '')).filter(n=> /^[A-Za-z_$]/.test(n) && !/native/.test(n)).slice(0, 2));
    items.push({name, group: main.group, cost_ms: Math.round(c), at_390_4x: p && slim(p), at_1366_1x: q && slim(q), profile_entry: prof.entry, profile_self: prof.self, profile_callers: prof.callers || [],
      code: [...new Set(fns)].map(f=> ({fn: f, at: where(f)})).filter(x=> x.at || true).slice(0, 5)});
  }
  for(const r of good.filter(r=> r.group === 'LOADCUT1')){
    if(r.cfg === 390) items.push({name: 'load: main thread blocked while the page boots (390 px, 4x)', group: 'LOADCUT1', cost_ms: r.tbt_ms, at_390_4x: {tbt_ms: r.tbt_ms, long_tasks: r.long_tasks, max_task_ms: r.max_task_ms, cpu_ms: r.cpu_ms, script_ms: r.script_ms, style_ms: r.style_ms, layout_ms: r.layout_ms, tti_proxy_ms: r.tti_proxy_ms, fcp_ms: r.fcp_ms, ready_ms: r.ready_ms, load_ms: r.load_ms, heap_mb: r.heap_mb, dom_nodes: r.dom_nodes}, code: [{fn: 'boot of arena_app.js / engine (see tests/e2e/boot_perf.py --trace)', at: null}]});
    items.push({name: `load: first-screen page weight, cold cache (${r.cfg} px)`, group: 'LOADCUT1', cost_ms: Math.round(r.transfer_kb * 0.89), [r.cfg === 390 ? 'at_390_4x' : 'at_1366_1x']: {transfer_kb: r.transfer_kb, requests: r.requests, by_type_kb: r.by_type_kb, top_files: r.top_files.slice(0, 6)}, code: r.top_files.slice(0, 3).map(f=> ({fn: f.u, at: f.kb + ' kB'}))});
  }
  // the six fight setups of one kind (Maps 1 / 10 / 20 x Medium / High) are one slowdown: keep the worst as the item, list the rest as variants
  const fightItems = items.filter(i=> /^fight map/.test(i.name)), kinds = {};
  fightItems.forEach(i=> (kinds[i.name.replace(/^fight map \d+ \((medium|high)\) /, '')] = kinds[i.name.replace(/^fight map \d+ \((medium|high)\) /, '')] || []).push(i));
  for(const [k, a] of Object.entries(kinds)){ a.sort((x, y)=> y.cost_ms - x.cost_ms); const w = a[0], vs = a.map(i=> { const p = i.at_390_4x || {}, q = i.at_1366_1x || {}; return {setup: i.name, cost_ms: i.cost_ms, p4x: `CPU ${p.cpu_ms} TBT ${p.tbt_ms} long ${p.long_tasks} (max ${p.max_task_ms}) p95 ${p.frame_p95} jank ${p.jank_ms}`, p1x: q.cpu_ms === undefined ? 'n/a' : `CPU ${q.cpu_ms} TBT ${q.tbt_ms} long ${q.long_tasks} p95 ${q.frame_p95}`}; });
    items.splice(items.indexOf(w), 1, Object.assign({}, w, {name: 'fight, ' + k + ' (worst of Maps 1 / 10 / 20 x Effects Medium / High: ' + w.name.replace(/ (idle|one turn)$/, '') + ')', variants: vs})); a.slice(1).forEach(i=> items.splice(items.indexOf(i), 1)); }
  const l390 = good.find(r=> r.group === 'LOADCUT1' && r.cfg === 390);
  if(l390) l390.top_files.slice(0, 3).filter(f=> /\.js/.test(f.u)).forEach(f=> items.push({name: 'load: script ' + f.u.split('/').pop().replace(/\.[0-9a-f]{10}\./, '.*.') + ' (' + f.kb + ' kB compressed, parsed and run at boot)', group: 'LOADCUT1', cost_ms: Math.round(f.kb * 0.89), at_390_4x: {kb: f.kb, boot_script_ms: l390.script_ms, boot_cpu_ms: l390.cpu_ms}, code: [{fn: f.u, at: f.kb + ' kB'}]}));
  const dedupe = items.filter(i=> !(/page weight/.test(i.name) && /1366/.test(i.name) && items.some(j=> /page weight.*390/.test(j.name) && Math.abs(j.cost_ms - i.cost_ms) < 40)));
  dedupe.sort((a, b)=> b.cost_ms - a.cost_ms);
  const top = dedupe.slice(0, 15).map((it, i)=>{
    const hay = it.name + ' ' + (it.profile_entry || []).map(e=> e.name).join(' ') + ' ' + (it.profile_self || []).map(e=> e.name).join(' ');
    const fx = fixes.find(f=> new RegExp(f.match, 'i').test(hay)) || {};
    return Object.assign({rank: i + 1}, it, {fix: fx.fix || 'not yet analysed', expected_gain: fx.gain || '', note: fx.note || ''});
  });
  const load = good.filter(r=> r.group === 'LOADCUT1');
  const json = {date, tool: 'node tools/perf/scan.js', formula: 'cost = max(TBT of the first open, TBT warm) + 0.5 x jank (390 px, 4x); load weight = kB x 0.89 ms (fast 4G)', shards: parts.map(p=> ({shard: p.shard, seconds: p.seconds})), top15: top, all_rows: rows.map(r=> { const c = Object.assign({}, r); delete c.profile; return c; }), load};
  fs.writeFileSync(path.join(ROOT, `docs/perf/scan-${date}.json`), JSON.stringify(json, null, 1));
  // ---- markdown ----
  const L = [`# Performance scan ${date} (PERFSCAN1)`, '', `Command: \`bash tools/pipeline/locked.sh node tools/perf/scan.js\` (shards: \`--shard <name>\`, merge: \`--report\`). Chromium headless shell, CDP trace + CPU profile + metrics, seeded fights, Effects High unless a fight says Medium. Phone = 390 px with 4x CPU slowdown; desktop = 1366 px, no slowdown. One window per measure (a screen's first open, then the same again warm; the warm one is shown), so treat differences under 30% as noise.`, '',
    `Rank cost = ${json.formula}. Frames: p50 / p95 gaps between animation frames in the window (16.7 ms = 60 fps); TBT = sum of main-thread task time over 50 ms.`, ''];
  for(const g of ['LAG1', 'CODEXLAG1', 'LOADCUT1']){
    const gi = top.filter(t=> t.group === g); L.push(`## ${g}: ${{LAG1: 'fight / animation lag', CODEXLAG1: 'Codex, deck editor, lists, other screens', LOADCUT1: 'load time, page weight'}[g]}`, '');
    if(!gi.length) L.push('No item of this group in the top 15.', '');
    for(const t of gi){ const a = t.at_390_4x, d = t.at_1366_1x, f = x=> x ? (x.cpu_ms !== undefined && x.frame_p95 !== undefined ? `CPU ${x.cpu_ms} ms, TBT ${x.tbt_ms}, long tasks ${x.long_tasks} (max ${x.max_task_ms}), frames p50 ${x.frame_p50} / p95 ${x.frame_p95}, jank ${x.jank_ms} ms, style ${x.style_ms} ms x${x.style_n}, layout ${x.layout_ms} ms x${x.layout_n}, heap ${x.heap_mb} MB, ${x.dom_nodes} nodes` : JSON.stringify(x)) : 'n/a';
      L.push(`### ${t.rank}. ${t.name}  (cost ${t.cost_ms} ms)`, `- Phone 390 px / 4x: ${f(a)}`, `- Desktop 1366 px: ${f(d)}`, `- Likely code: ${t.code.map(c=> c.fn + (c.at ? ' (' + c.at + ')' : '')).join('; ') || 'n/a'}`,
        ...(t.variants ? ['- All setups: ' + t.variants.map(v=> `${v.setup}: ${v.p4x} | 1x ${v.p1x}`).join(' ;; ')] : []), `- Profile (self ms): ${(t.profile_self || []).slice(0, 5).map(s=> s.name + ' ' + s.ms).join('; ') || 'n/a'}`, `- Layout reads / queries by caller (ms, built app.js line): ${(t.profile_callers || []).slice(0, 5).map(s=> s.name + ' ' + s.ms).join('; ') || 'n/a'}`, `- Fix (proposed, not applied): ${t.fix}${t.expected_gain ? ' Expected gain: ' + t.expected_gain : ''}`, ''); }
  }
  L.push('## Load detail', '', '| px | ready | FCP | load | last long task (TTI proxy) | boot TBT | long tasks | CPU | transfer | requests | heap |', '|---|---|---|---|---|---|---|---|---|---|---|');
  load.forEach(r=> L.push(`| ${r.cfg}${r.cfg === 390 ? ' (4x)' : ''} | ${r.ready_ms} | ${r.fcp_ms} | ${r.load_ms} | ${r.tti_proxy_ms} | ${r.tbt_ms} | ${r.long_tasks} (max ${r.max_task_ms}) | ${r.cpu_ms} | ${r.transfer_kb} kB | ${r.requests} | ${r.heap_mb} MB |`));
  L.push('', 'Biggest files on the wire (390 px run): ' + ((load.find(r=> r.cfg === 390) || {top_files: []}).top_files.map(f=> `${f.u} ${f.kb} kB`).join('; ')), '');
  L.push('## Every measured window', '', '| screen | px | CPU ms | TBT | long | max task | p50 / p95 | jank ms | style ms (n) | layout ms (n) | heap MB | nodes |', '|---|---|---|---|---|---|---|---|---|---|---|---|');
  good.filter(r=> r.group !== 'LOADCUT1').forEach(r=> L.push(`| ${r.name} | ${r.cfg} | ${r.cpu_ms} | ${r.tbt_ms} | ${r.long_tasks} | ${r.max_task_ms} | ${r.frame_p50} / ${r.frame_p95} | ${r.jank_ms} | ${r.style_ms} (${r.style_n}) | ${r.layout_ms} (${r.layout_n}) | ${r.heap_mb} | ${r.dom_nodes} |`));
  const bad = rows.filter(r=> r.error || r.group === 'info'); if(bad.length) L.push('', '## Not measured / page errors', '', ...bad.map(r=> `- ${r.name} (${r.cfg} px): ${r.error || (r.errors || []).join(' | ')}`));
  const lhf = path.join(ROOT, `docs/perf/lighthouse-${date}.json`);
  if(fs.existsSync(lhf)){ const lh = JSON.parse(rd(lhf)); L.push('', '## Lighthouse (npx, local build)', '', lh.tool, '', '| run | score | FCP | LCP | TBT | speed index | TTI | CLS | weight | unused JS |', '|---|---|---|---|---|---|---|---|---|---|');
    for(const [k, r] of Object.entries(lh.runs)) L.push(`| ${k} | ${Math.round(r.score * 100)} | ${r.FCP} | ${r.LCP} | ${r.TBT} | ${r.SI} | ${r.TTI} | ${r.CLS} | ${r.weight.replace('Total size was ', '')} | ${r.unused_js.replace('Est savings of ', '')} |`);
    L.push('', 'Biggest boot scripts (mobile): ' + lh.runs.mobile.top_bootup.map(b=> `${b.url} ${b.total_ms} ms (scripting ${b.scripting_ms})`).join('; '), 'Lighthouse measures a first visit with the splash; its score is lower than the scan\'s returning-player load. CLS 0.34-0.43 is a layout shift during boot (the splash / loader swapping): a LOADCUT1 item the scan does not rank.', ''); }
  L.push('', '## What could not run or is weak', '', '- The live URL (bramblewood-arena.vercel.app) is blocked from this session (HTTP 403 from the proxy): Lighthouse and the scan ran on the local build only, served with brotli level 5 (the live host compresses harder and over HTTP/2; transfer numbers are close, not equal).',
    '- Supabase (xjctfwobcsyiztecutrb.supabase.co) and Google hosts are blocked: every screen was measured signed out; sign-in, cloud sync, friends / ranking and any screen that waits on the network were not measured, and the retries of blocked requests are in the numbers.',
    '- WebKit / Firefox: not installed here; Chromium headless shell only, WebGL through SwiftShader (software), so frame times of the WebGL scenes (Home meadow, map overlays) are pessimistic and p50 of 33-50 ms on Home at 1x is partly that.',
    '- The box was shared: another package ran simulations and a browser beside the scan (load average 3-6 in the shard files); numbers are single windows (first open + one warm), 4x rows especially. Compare CPU and TBT, treat gaps under 30% as noise, and rerun a shard (`--shard <name>`) before quoting a number.',
    '- Not scanned: Dungeons, raids, the pack opener with a real purchase (an opening is driven directly, signed out), Hub, long fights beyond one turn (use tools/perf/played_turn3.js and leak3.js), memory growth over time, and Safari / phone real-device throttling.', '');
  fs.writeFileSync(path.join(ROOT, `docs/perf/scan-${date}.md`), L.join('\n'));
  console.log('wrote docs/perf/scan-' + date + '.md / .json;', top.length, 'ranked');
  top.forEach(t=> console.log(String(t.rank).padStart(3), t.group.padEnd(10), String(t.cost_ms).padStart(6), t.name));
};
function slim(r){ const o = Object.assign({}, r); delete o.profile; delete o.tab; delete o.landed; return o; }
