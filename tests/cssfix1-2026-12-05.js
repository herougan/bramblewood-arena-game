#!/usr/bin/env node
// 2026-12-05 (package CSSFIX1): UIFIX3's low-Effects rain rule (arena_template.html) left nine radial-gradient( calls unclosed, and the browser's
// CSS parser swallowed everything after it in that <style> block (about 57 KB), .sfx{position:fixed} included, so SkillFX overlays drew off-screen.
//   1. every <style> block of arena_template.html has balanced ( ) and { } outside comments and strings; the first unbalanced line is named
//   2. the built page keeps the last rule of each <style> block: .sfx is position:fixed (the rule after the rain), checked in a browser
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
let pass = 0, fail = 0;
const ok = (c, m)=>{ if(c){ pass++; } else { fail++; console.log('  ✗ ' + m); } };

// 1. balance per <style> block, scanning character by character (comments and quoted strings skipped)
const tpl = fs.readFileSync(path.join(ROOT, 'arena_template.html'), 'utf8');
const re = /<style[^>]*>([\s\S]*?)<\/style>/g; let m, blocks = 0;
while((m = re.exec(tpl))){
  blocks++;
  const startLine = tpl.slice(0, m.index).split('\n').length;
  const css = m[1]; let paren = 0, brace = 0, line = startLine, firstBad = null, i = 0;
  while(i < css.length){
    const c = css[i];
    if(c === '\n'){ line++; i++; continue; }
    if(c === '/' && css[i + 1] === '*'){ const e = css.indexOf('*/', i + 2); const seg = css.slice(i, e < 0 ? css.length : e + 2); line += (seg.match(/\n/g) || []).length; i += seg.length; continue; }
    if(c === '"' || c === "'"){ let j = i + 1; while(j < css.length && css[j] !== c){ if(css[j] === '\\') j++; j++; } i = j + 1; continue; }
    if(c === '(') paren++; else if(c === ')') paren--;
    else if(c === '{'){ if(paren > 0 && firstBad == null) firstBad = line; brace++; } else if(c === '}'){ if(paren > 0 && firstBad == null) firstBad = line; brace--; }
    if((paren < 0 || brace < 0) && firstBad == null) firstBad = line;
    i++;
  }
  ok(paren === 0 && brace === 0 && firstBad == null, `1. <style> block at line ${startLine}: ( ) ${paren}, { } ${brace} off balance${firstBad ? ', first bad line ' + firstBad : ''}`);
}
ok(blocks > 0, '1. the template has <style> blocks');

// 2. the built page: the rule after the rain still applies
(async ()=>{
  let chromium; try { ({chromium} = require('playwright')); } catch(e){ try { ({chromium} = require('/opt/npm-tools/node_modules/playwright')); } catch(e2){ chromium = null; } }
  const page = path.join(ROOT, 'index.html');
  if(chromium && fs.existsSync(page)){
    const b = await chromium.launch(); const pg = await b.newPage({viewport:{width:390, height:844}});
    await pg.goto('file://' + page); await pg.waitForTimeout(800);
    const pos = await pg.evaluate("(()=>{ const d = document.createElement('div'); d.className = 'sfx'; document.body.appendChild(d); const p = getComputedStyle(d).position; d.remove(); return p; })()");
    ok(pos === 'fixed', `2. .sfx is position:fixed on the built page (got ${pos})`);
    await b.close();
  } else ok(false, '2. Playwright or index.html missing');
  console.log(`cssfix1: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
