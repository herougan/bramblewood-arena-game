// 2026-12-25 (BALROAD17): node -r ./tools/balroad17/nocap.js <any sim>: the same sim with Fortify's Armor uncapped, to pair with a plain run on the same seeds.
'use strict';
const M = require('module'), js = M._extensions['.js'], fs = require('fs');
M._extensions['.js'] = function (m, f) { if (!/bramblewood-engine\.js$/.test(f)) return js(m, f); const s = fs.readFileSync(f, 'utf8'), t = s.replace('const FORTIFY_ARMOR_MAX = 2;', 'const FORTIFY_ARMOR_MAX = 99;'); if (t === s) throw new Error('no cap to lift'); m._compile(t, f); };
