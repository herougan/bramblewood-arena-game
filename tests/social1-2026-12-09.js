#!/usr/bin/env node
// 2026-12-09 (package SOCIAL1, owner 12-09 08:18: tiktoks and instagrams of the game, tutorials and secrets, planner / copywriter / designer / video editor):
// static checks of the social pipeline, no browser and no ffmpeg run:
//   1. the four agents and the skill exist with their frontmatter; the planner is the owner's gate
//   2. every post spec parses, names a scene capture.js has, keeps the hook to 1.5 s and at most 7 words, valid caption positions, a fact line, both platforms' copy
//   3. edit.py keeps the limits (30 s, 50 MB, 1080x1920, the safe area) and the phone-readable sizes; cover.html keeps the safe column
//   4. the calendar has two weeks of posts, three hooks each, and the docs, CHANGELOG entry and run-all.sh line
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };

// 1. agents and skill
['content-planner', 'copywriter', 'social-designer', 'video-editor'].forEach(a=>{
  const t = rd(`.claude/agents/${a}.md`); ok(new RegExp(`^---\\nname: ${a}\\ndescription: .+\\ntools: .+\\nmodel: (opus|sonnet)\\n---`).test(t), `${a}: frontmatter`);
  ok(/## Inputs/.test(t) && /## Output/.test(t) && /(may touch|only file you write)/.test(t), `${a}: inputs, outputs and the files it may touch`); });
ok(/owner reviews/i.test(rd('.claude/agents/content-planner.md')), 'the planner is the step the owner reviews');
const sk = rd('.claude/skills/social-content/SKILL.md');
ok(/^---\nname: social-content\ndescription: /.test(sk) && /owner approves/.test(sk) && /tools\/social\/edit\.py/.test(sk) && /tools\/social\/capture\.js/.test(sk), 'skill: frontmatter, the owner gate, the commands');

// 2. post specs
const cap = rd('tools/social/capture.js'), scenes = [...cap.slice(cap.indexOf('const SCENES = {')).matchAll(/\n  '?([a-z-]+)'?: \{/g)].map(m=> m[1]);
['tutorial', 'skill', 'boss', 'pack', 'chest', 'secret-cave', 'secret-torch'].forEach(s=> ok(scenes.includes(s), 'capture.js scene ' + s));
const posts = fs.readdirSync(path.join(ROOT, 'docs/social/posts')).filter(f=> f.endsWith('.json'));
ok(posts.length >= 2, 'two pilot specs');
posts.forEach(f=>{
  let p; try{ p = JSON.parse(rd('docs/social/posts/' + f)); }catch(e){ ok(false, f + ' parses'); return; }
  ok(p.id + '.json' === f, `${f}: id matches the file`);
  ok(scenes.includes(p.scene), `${f}: scene ${p.scene} exists`);
  ok(p.hook && (p.hook.secs || 1.5) <= 1.5 && p.hook.text.replace(/[*\n]/g, ' ').trim().split(/\s+/).length <= 7, `${f}: hook at most 1.5 s and 7 words`);
  ok(Array.isArray(p.cuts) && p.cuts.length && p.cuts.every(c=> c.from != null && c.to != null), `${f}: cuts`);
  ok((p.captions || []).every(c=> c.at != null && c.text && !/[\u{1F300}-\u{1FAFF}]/u.test(c.text) && (!c.pos || ['top', 'mid', 'low'].includes(c.pos)) && c.text.split('\n').length <= 2), `${f}: captions anchored, no emoji, at most 2 lines, valid pos`);
  ok(Array.isArray(p.facts) && p.facts.length >= 2, `${f}: fact lines`);
  ok(p.copy && p.copy.tiktok && p.copy.tiktok.caption && p.copy.instagram && p.copy.instagram.caption && p.copy.instagram.hashtags.length <= 5, `${f}: TikTok and Instagram copy, at most 5 Instagram hashtags`);
  ok(p.cover && p.cover.title && p.end && p.end.cta && (p.end.secs || 1.5) >= 1 && (p.end.secs || 1.5) <= 2, `${f}: cover title, a 1-2 s end card with a CTA`);
  ok(!/creeper|minecraft|terraria|maplestory|tf2|skyrim/i.test(JSON.stringify(p)), `${f}: no Easter egg inspiration named`); });

// 3. editor and template limits
const ed = rd('tools/social/edit.py');
ok(/MAX_SECS, MAX_MB = 1080, 1920, 30, 30\.0, 50/.test(ed.replace('W, H, FPS, ', '')) || /W, H, FPS, MAX_SECS, MAX_MB = 1080, 1920, 30, 30\.0, 50/.test(ed), 'edit.py: 1080x1920, 30 fps, 30 s, 50 MB');
ok(/SAFE = \{'top': 180, 'right': 120, 'bottom': 320\}/.test(ed) && /Cap,Bramble Caption,\{cap_size\}[^\n]*,150,150,\{cap_v\}/.test(ed), 'edit.py: the safe area, captions inside x 150-930');
ok(/hookSize', 190\)/.test(ed) && /capSize', 124\)/.test(ed), 'edit.py: phone-readable hook and caption sizes');
ok(/loudnorm=I=-14/.test(ed) && /libx264/.test(ed) && /anullsrc/.test(ed), 'edit.py: -14 LUFS, H.264, a silent track when no music');
ok(/baloo-2-latin-800-normal\.woff2/.test(ed), 'edit.py: captions in the game font');
const cv = rd('tools/social/cover.html'); ok(/\.col\{ position:absolute; left:60px; width:900px/.test(cv) && /bottom:350px/.test(cv), 'cover.html: content column x 60-960, wordmark above the bottom 320 px');
ok(!/127\.0\.0\.1/.test(cap.replace(/never 127\.0\.0\.1|not 127\.0\.0\.1/g, '')) && /bramblewood\.test/.test(cap), 'capture.js: served under a non-dev host (no dev UI)');

// 4. calendar, docs, CHANGELOG, run-all
const cal = rd('docs/social/calendar.md'), rows = cal.split('\n').filter(l=> /^\| \d+ \| /.test(l));
ok(rows.length >= 8, `calendar: at least 8 posts over two weeks (${rows.length})`);
ok((cal.match(/\*\*Hooks[^*]*\*\*/g) || []).length >= rows.length && (cal.match(/ · B "/g) || []).length >= rows.length && (cal.match(/ · C "/g) || []).length >= rows.length, 'calendar: three hooks per post');
ok(/release/i.test(cal) && /Status/.test(cal) && /CTA/.test(cal), 'calendar: release, status and CTA');
ok(fs.existsSync(path.join(ROOT, 'docs/social/README.md')) && fs.existsSync(path.join(ROOT, 'docs/social/brand.md')), 'docs: README and brand rules');
ok(/(^|\n)## 2026-12-09 Package SOCIAL1 - /.test(rd('docs/CHANGELOG.md')) && /tests\/social1-2026-12-09\.js/.test(rd('tests/run-all.sh')), 'CHANGELOG entry and run-all.sh line');
console.log(fail ? `social1: ${fail} of ${n} failed` : `social1: all ${n} ok`); process.exit(fail ? 1 : 0);
