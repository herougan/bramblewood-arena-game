// 2026-12-08 owner fixes: no ▶ mark over board cards (08:51); a pack card's face text only once the card turns to the player (08:52)
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  x ' + m); } };
const tpl = rd('arena_template.html'), app = rd('arena_app.js');
ok(!/\.board-card\.acts-now::after/.test(tpl), 'no CSS draws the acts-now mark');
ok(!/\?\s*'acts-now'\s*:/.test(app), 'boardCardHTML no longer adds the acts-now class');
ok(/\.po2-front\{visibility:hidden;\}/.test(tpl) && /\.po2-card\.is-revealed \.po2-front\{visibility:visible; transition:visibility 0s linear \.12s;\}/.test(tpl), 'pack reveal: the front shows only after the flip passes edge-on');
ok(/\.po2-card\.is-revealed \.po2-back\{visibility:hidden; transition:visibility 0s linear \.12s;\}/.test(tpl), 'pack reveal: the back hides after the flip passes edge-on');
ok(/\.po-front\{visibility:hidden;\}/.test(tpl) && /\.po-card\.is-flipped \.po-back\{visibility:hidden;/.test(tpl), 'the older pack reveal does the same');
console.log('owner1208: ' + (fail ? fail + ' failed, ' : '') + pass + ' checks passed'); process.exit(fail ? 1 : 0);
