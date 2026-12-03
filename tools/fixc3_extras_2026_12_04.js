// 2026-12-04 FIXC3 (n221): five pack cards given out only by canonical/pack-extras.json (on no map list; not out of play) keep that giver's tier and lose the stale source.map.
const fs = require('fs'), path = require('path'), F = path.join(__dirname, '..', 'canonical', 'cards.json'), cards = JSON.parse(fs.readFileSync(F, 'utf8'));
const E = require('../canonical/pack-extras.json');
['wolf-pack-runner', 'cave-warlord', 'cave-bat-swarm', 'badger-stonemason', 'vampire-bat'].forEach(id=>{
  const t = Object.keys(E).find(k=> E[k].includes(id)), c = cards.find(x=> x.id === id); if(!t) throw new Error('not an extra: ' + id); c.source = {kind: 'pack', tier: +t}; });
fs.writeFileSync(F, JSON.stringify(cards, null, 2).replace(/[\u007f-￿]/g, ch=> '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n');
