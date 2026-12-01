#!/usr/bin/env node
// 2026-12-02 (package UIQUICK3): the gradient name effect reads --tfx-g1/g2/g3 (defaults kept), the picked 2-3 stops persist in the profile and show on the
// name (bad colours refused), reduced motion keeps a static gradient; ARTCACHE1: the built page's run-time art/ URLs carry a content hash.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const app = rd('arena_app.js'), tpl = rd('arena_template.html');
const fn = name=>{ const i = app.indexOf('\nfunction ' + name + '('); let d = 0, j = app.indexOf('{', i); for(let k = j; k < app.length; k++){ if(app[k] === '{') d++; else if(app[k] === '}' && --d === 0) return app.slice(i, k + 1); } };

// 1. the CSS variables
ok(/\.tfx-gradient\{background:linear-gradient\(90deg, var\(--tfx-g1, var\(--accent\)\), var\(--tfx-g2, var\(--attack\)\), var\(--tfx-g3, var\(--health\)\), var\(--tfx-g1, var\(--accent\)\)\)/.test(tpl), '1. defaults are today\'s tokens');
ok(!/--tfx-[abc]\b/.test(tpl) && !/--tfx-\$\{'abc'/.test(app), '1. the old --tfx-a/b/c names are gone');
ok(/prefers-reduced-motion: reduce\)\{ \.tfx, \.tfx > \*\{animation:none !important;\} \}/.test(tpl), '1. reduced motion: no animation, the gradient stays (static)');

// 2. the picked stops persist and show
const mem = {}; const C = require(path.join(ROOT, 'bramblewood-cosmetics.js')); C.useStorage({get: k=> (k in mem ? mem[k] : null), set: (k, v)=>{ mem[k] = v; }});
ok(C.profile().nameGrad === null, '2. no pick by default');
C.setProfile({nameGrad: ['#112233', '#445566', '#778899']}); ok(C.profile().nameGrad.join() === '#112233,#445566,#778899', '2. three stops saved');
C.setProfile({nameGrad: ['#112233', '#445566']}); ok(C.profile().nameGrad.length === 2, '2. two stops saved');
C.setProfile({nameGrad: ['red', 'url(x)', '#12345']}); ok(C.profile().nameGrad === null, '2. bad colours refused');
C.setProfile({nameGrad: ['#abcdef']}); ok(C.profile().nameGrad === null, '2. one stop is not a gradient');
C.setProfile({nameGrad: ['#aa0000', '#00bb00', '#0000cc']});
const gradItem = C.items().find(i=> i.category === 'name-effect' && i.fx && i.fx.kind === 'gradient');
const F = new Function('COS', 'textFxHTML', 'escapeHtml', fn('cos2NameFxHTML') + '\nreturn cos2NameFxHTML;');
const draw = F({item: id=> C.items().find(i=> i.id === id)}, (t, k)=> `<span class="tfx tfx-${k}">${t}</span>`, t=> t);
const id = gradItem.id.split(':')[1];
ok(/--tfx-g1:#aa0000;--tfx-g2:#00bb00;--tfx-g3:#0000cc/.test(draw({nameFx: id, nameGrad: C.profile().nameGrad}, 'Ann')), '2. the name wears the picked three stops');
ok(/--tfx-g1:#aa0000;--tfx-g2:#00bb00;--tfx-g3:#aa0000/.test(draw({nameFx: id, nameGrad: ['#aa0000', '#00bb00']}, 'Ann')), '2. two stops close the loop');
ok(!/#aa0000/.test(draw({nameFx: id}, 'Ann')) && /--tfx-g1:/.test(draw({nameFx: id}, 'Ann')), '2. no pick: the item\'s own colours');
ok(!/expression|url\(/.test(draw({nameFx: id, nameGrad: ['url(x)', 'red', '#00']}, 'Ann')), '2. a rival\'s bad colours are not written into style');
ok(/p\.nameGrad = COS\.profile\(\)\.nameGrad/.test(fn('cos2SyncAvatar')), '2. the pick travels with the avatar record');
ok(/data-cos2-gstop/.test(app) && /data-cos2-gpre/.test(app) && /data-cos2-gthree/.test(app) && /COS2_GRAD_PRESETS = \[(\[[^\]]+\],? ?){4}\]/.test(app), '2. the Wardrobe has stops, a third-stop switch and four presets');
ok(/key:'F'.*--tfx-g1/.test(rd('tools/effects-lab/manifest/uifx1.js')), '2. the Effects Lab shows a picked gradient');

// 3. art URLs
ok(/const ART_V = __ART_V__/.test(app) && /artUrl\('battlefields\/'/.test(app) && /artUrl\('boardframes\/'/.test(app) && /artUrl\('areas\/'/.test(app), '3. run-time art/ URLs go through artUrl');
if(fs.existsSync(path.join(ROOT, 'index.html'))){
  const html = rd('index.html'), m = html.match(/const ART_V = (\{[^}]*\});/);
  ok(m && Object.keys(JSON.parse(m[1])).length > 50 && Object.values(JSON.parse(m[1])).every(h=> /^[0-9a-f]{10}$/.test(h)), '3. the built page carries a hash for every area, floor and frame');
  const v = m && JSON.parse(m[1]);
  ok(v && v['battlefields/m1'] && v['boardframes/wood'] && v['areas/arena'], '3. hashes for m1 floor, wood frame, arena sprite');
  ok(!/url\(art\/battlefields\/\$\{/.test(html) && !/src="art\/areas\/\$\{/.test(html), '3. no bare art/ template left');
}
console.log(fail ? `uiquick3: ${fail} of ${n} failed` : `uiquick3: ${n} passed`); process.exit(fail ? 1 : 0);
