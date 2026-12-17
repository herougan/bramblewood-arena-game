#!/usr/bin/env node
// 2026-12-15 (package AGENT2, owner 12-15 17:28: "Why is the game so big. Can we think of shrinking it to <1gb"): the tracked files stay
// small. 1,769 MB before the cut, 641 MB after (docs/screens 1,043 -> 32 MB as WebP, tests/e2e/shots out, 881 old measures gzipped).
// 2026-12-16 (package SHRINK2, owner 12-16 00:20 "Reduce the size of the game to 500MB"): cap 700 -> 500 MB; 492 MB after (docs/balance
// measures as .gz, read through tools/lib/gzfs.js; doc pictures WebP; the old hub/ copy and the WAV samplers out).
// Fails: above CAP_MB tracked; a PNG / JPG / GIF in docs/screens (WebP only, docs/screens/README.md); a tracked picture under tests/
// (tests write pictures to tests/out/); a new file over 10 MB. The brief's 400 MB is the target, printed, not enforced: what is left
// above it is game data, balance files tests read by name, and doc pictures.
// 2026-12-18 (package SHRINK4): the card art left canonical/cards.json (51.6 -> 2.6 MB; art is a path to art/cards/<id>.png), so cards.json is no longer
// allowed over 10 MB, and no data-URI art may come back (tools/card_art.py --check; an old import or fold tool would re-add it, --migrate repairs).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const CAP_MB = 500, TARGET_MB = 400, BIG = 10e6;
const BIG_OK = new Set([]); // 2026-12-18 (SHRINK4): cards.json is under 10 MB now; nothing is over 10 MB on purpose
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const files = cp.execFileSync('git', ['ls-files', '-z'], {cwd: ROOT, encoding: 'utf8', maxBuffer: 64e6}).split('\0').filter(Boolean);
let total = 0; const big = [], by = {};
for (const f of files) {
  let s = 0; try { s = fs.statSync(path.join(ROOT, f)).size; } catch (e) { continue; } // deleted in the working tree, not yet committed
  total += s; const top = f.split('/').slice(0, f.startsWith('docs/') ? 2 : 1).join('/'); by[top] = (by[top] || 0) + s;
  if (s > BIG && !BIG_OK.has(f)) big.push(`${f} ${(s / 1e6).toFixed(1)} MB`);
}
const mb = total / 1e6;
console.log(`size-budget: ${mb.toFixed(0)} MB tracked in ${files.length} files (cap ${CAP_MB} MB, target ${TARGET_MB} MB); biggest: ` +
  Object.entries(by).sort((a, b)=> b[1] - a[1]).slice(0, 6).map(([k, v])=> `${k} ${(v / 1e6).toFixed(0)}`).join(', '));
ok(mb <= CAP_MB, `tracked files ${mb.toFixed(0)} MB, over the ${CAP_MB} MB cap: find what grew (the biggest folders above)`);
const shotsBad = files.filter(f=> f.startsWith('docs/screens/') && !/\.webp$/i.test(f) && f !== 'docs/screens/README.md');
ok(!shotsBad.length, `docs/screens keeps WebP only (python3 tools/agent/webp.py <file> --rewrite --delete): ${shotsBad.slice(0, 5).join(', ')}`);
const testPics = files.filter(f=> f.startsWith('tests/') && /\.(png|jpe?g|gif|webp)$/i.test(f));
ok(!testPics.length, `tests write pictures to tests/out/ (gitignored), not into the repo: ${testPics.slice(0, 5).join(', ')}`);
ok(!big.length, `no tracked file over 10 MB besides ${[...BIG_OK].join(', ')}: ${big.join(', ')}`);
{ const r = cp.spawnSync('python3', ['tools/card_art.py', '--check'], {cwd: ROOT, encoding: 'utf8'}); ok(r.status === 0, 'card art is a path to an existing file, never a data URI (python3 tools/card_art.py --migrate): ' + (r.stdout || '').split('\n').slice(0, 3).join(' | ')); }
ok(fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8').split('\n').includes('tests/out/'), 'tests/out/ is gitignored');
console.log(`size-budget: ${n - fail}/${n} passed`);
process.exit(fail ? 1 : 0);
