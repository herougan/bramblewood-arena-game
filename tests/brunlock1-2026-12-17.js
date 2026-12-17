#!/usr/bin/env node
// 2026-12-17 (BRUNLOCK1): a map bramble (`unlockMap`) opens when its map's ender is beaten.
// castleUnlocked looked only for a "boss" / "finalboss" node; 18 of the 20 unlock maps end in an elite, mini-boss or world boss,
// so those brambles never opened for anyone (while the spare drop already paid out on the ender).
// Checks, for every map bramble: locked with nothing beaten; locked with every fight but the ender beaten; open with the ender
// beaten; drop brambles and brambles without an unlock map unchanged.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
const G = require(path.join(ROOT, 'tools', 'lib_bramble.js'));
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const fnSrc = name=>{ const i = src.indexOf(`\nfunction ${name}(`); if(i < 0) throw new Error('no function ' + name);
  let d = 0; const j = src.indexOf('{', i); for(let k = j; k < src.length; k++){ const c = src[k]; if(c === '{') d++; else if(c === '}' && --d === 0) return src.slice(i, k + 1); } };
const chars = Object.values(G.CHARACTER_DEFS);
const mapB = chars.filter(c=> c && c.unlockMap && !c.drop);
ok(mapB.length >= 20, `20+ map brambles (got ${mapB.length})`);
let completed = [];
const ctx = {CONQUEST_MAPS: G.MAPS, loadConquestProgress: ()=> ({completed}), ownedDropCastles: ()=> new Set(['reed-raft'])};
vm.createContext(ctx);
vm.runInContext([fnSrc('conquestNodeId'), fnSrc('mapEnderNodeOf'), fnSrc('castleUnlocked')].join('\n') + '\n;this.R = {castleUnlocked, conquestNodeId};', ctx);
const {castleUnlocked, conquestNodeId} = ctx.R;
for(const ch of mapB){
  const m = G.MAPS.find(x=> x.id === ch.unlockMap);
  ok(!!m, `${ch.id}: its map ${ch.unlockMap} exists`); if(!m) continue;
  const ender = m.nodes.find(x=> x.ender);
  ok(!!ender, `${ch.id}: map ${m.id} has an ender node`); if(!ender) continue;
  completed = []; ok(castleUnlocked(ch) === false, `${ch.id}: locked with nothing beaten`);
  completed = m.nodes.filter(x=> x !== ender).map(x=> conquestNodeId(m.id, x.key));
  ok(castleUnlocked(ch) === false, `${ch.id}: locked until the ender ${ender.key} is beaten`);
  completed = [conquestNodeId(m.id, ender.key)];
  ok(castleUnlocked(ch) === true, `${ch.id}: opens when ${m.id}'s ender ${ender.key} (${ender.kind}) is beaten`);
}
completed = [];
ok(castleUnlocked({id: 'castle'}) === true, 'a bramble with no unlock map is open');
ok(castleUnlocked({id: 'reed-raft', drop: {map: 'm1'}}) === true, 'an owned drop bramble is open');
ok(castleUnlocked({id: 'reef-shelf', drop: {map: 'm1'}}) === false, 'a drop bramble not owned stays locked');
console.log(`brunlock1: ${n - fail}/${n} checks passed`);
process.exit(fail ? 1 : 0);
