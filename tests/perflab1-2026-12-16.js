// 2026-12-16 (package PERFLAB1): tools/perf/lab.js runs on the built page (playwright, Chromium; 1 run, desktop) and its JSON has every field the objectives B1 B2 B3 B5 read.
'use strict';
const {spawnSync} = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.join(__dirname, '..'), out = path.join(os.tmpdir(), 'perflab1-test.json');
let bad = 0; const ok = (c, m)=>{ if(!c){ bad++; console.log('FAIL', m); } };
const wf = fs.readFileSync(path.join(ROOT, '.github/workflows/perf-lab.yml'), 'utf8');
ok(/workflow_dispatch/.test(wf) && /schedule:/.test(wf) && !/^  push:/m.test(wf) && /GITHUB_STEP_SUMMARY/.test(wf) && /upload-artifact/.test(wf) && /title=perf-lab json/.test(wf), 'workflow: dispatch + nightly, no push trigger, summary, json annotation, artifact');
const r = spawnSync('node', [path.join(ROOT, 'tools/perf/lab.js'), '--runs', '1', '--profiles', 'desktop', '--out', out], {encoding: 'utf8', timeout: 540000});
ok(r.status === 0, 'lab exits 0: ' + (r.stderr || '').slice(-300));
let j = null; try{ j = JSON.parse(fs.readFileSync(out, 'utf8')); }catch(e){ ok(false, 'JSON readable'); }
if(j){
  const S = j.profiles && j.profiles.desktop; ok(!!S, 'desktop profile');
  if(S){
    ['lcp', 'cls', 'homeInteractive', 'fcp', 'tbt'].forEach(k=> ok(S.cold[k] && 'median' in S.cold[k] && 'p75' in S.cold[k], 'cold.' + k));
    ['open-play', 'open-map', 'start-fight', 'play-card', 'pass', 'pitch', 'open-deck', 'open-codex', 'open-shop', 'open-pack', 'return-home'].forEach(n=>{ const o = S.steps[n]; ok(!!o, 'step ' + n); if(o) ok(o.failed === 0, 'step ran: ' + n + (o.failed ? ' (' + (S.errors || []).find(e=> e.startsWith(n + ':')) + ')' : '')); /* 2027-01-02 (TESTDEBT22): and why not */ });
    const pk = S.steps['open-pack']; if(pk) ['firstFeedback', 'firstCardUp', 'allCards'].forEach(k=> ok(pk[k] && pk[k].median != null, 'pack.' + k));
    ok(Array.isArray(S.verdicts) && S.verdicts.length > 10, 'verdicts');
  }
}
console.log(bad ? bad + ' failures' : 'perflab1: ok'); process.exit(bad ? 1 : 0);
