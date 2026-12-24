'use strict';
// 2026-12-24 (package MAPRM2, decision MAPRM2-11 / MAPRM2-HOME): a card parked because no map row takes its skill is out of play (unattainable):
// tests that pin its budget or role leave it out until a map takes it back
// 2026-12-24 (TESTDEBT5): moves(changes) reads the list moves of the notes MAPRM2 (12-24) and FIXB-DATA (12-18) write in canonical/map-pools.json
// _changes, in their own forms, as [op, card, map, date] ('add' / 'drop' on a map's cards list; the Special column's "leaves" notes are not the list):
//   "<date> MAPRM2 <map>: <out> -> <in>", "<date> MAPRM2 <map>: + <id>", "<date> MAPRM2 <map>: <id> -> <map2>, <in> takes its place",
//   "<date> FIXB-DATA (<tag>) <map> (Map N): -<id>"
function moves(changes){
  const out = [];
  (changes || []).forEach(x=>{ const d = x.slice(0, 10); let m;
    if((m = /^\d{4}-\d\d-\d\d MAPRM2 ([a-z0-9]+): ([a-z0-9-]+) -> ([a-z0-9]+), ([a-z0-9-]+) takes its place/.exec(x))) out.push(['drop', m[2], m[1], d], ['add', m[4], m[1], d], ['add', m[2], m[3], d]);
    else if((m = /^\d{4}-\d\d-\d\d MAPRM2 ([a-z0-9]+): ([a-z0-9-]+) -> ([a-z0-9-]+)$/.exec(x))) out.push(['drop', m[2], m[1], d], ['add', m[3], m[1], d]);
    else if((m = /^\d{4}-\d\d-\d\d MAPRM2 ([a-z0-9]+): \+ ([a-z0-9-]+)$/.exec(x))) out.push(['add', m[2], m[1], d]);
    else if((m = /^\d{4}-\d\d-\d\d FIXB-DATA \([^)]*\) ([a-z0-9]+) \(Map \d+\): -([a-z0-9-]+)/.exec(x))) out.push(['drop', m[2], m[1], d]); });
  return out;
}
module.exports = {parked: c=> !!c && !!c.unattainable && /\(MAPRM2\): off the map lists/.test(c.creatorNote || ''), moves};
