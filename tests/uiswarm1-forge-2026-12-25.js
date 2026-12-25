// 2026-12-25 (UISWARM1-FORGE): "First Steps in the Forge" needs a card above its starting level.
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, '..', 'arena_app.js'), 'utf8');
const line = re=>{ const m = re.exec(src); if(!m) throw new Error('not found: ' + re); return m[0]; };
const ctx = {myCardLevels: {}, defs: {base: {}, faction: {}}, BASE: {base: 0, faction: 1}};
vm.createContext(ctx);
vm.runInContext('var getCardLevel = id=> Math.max(BASE[id], myCardLevels[id] || 0), forgeBaseDef = id=> id, cardBaseLevel = id=> BASE[id];\n'
  + line(/^function forgeLevelled\(id\).*$/m), ctx);
const count = ()=> vm.runInContext('(()=>{ ' + line(/const leveledCards = .*$/m) + ' return leveledCards; })()', ctx);
let fails = 0; const ok = (v, m)=>{ console.log((v ? 'ok   ' : 'FAIL ') + m); if(!v) fails++; };
ok(count() === 0, 'a new save has no levelled card');
ctx.myCardLevels = {faction: 1};
ok(count() === 0, 'a stored Level 1 on a card that starts at Level 1 is not levelled');
ctx.myCardLevels = {faction: 2, base: 1};
ok(count() === 2, 'a Level 2 faction card and a trained Level 1 base card are levelled');
process.exit(fails ? 1 : 0);
