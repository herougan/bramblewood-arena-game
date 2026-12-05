#!/usr/bin/env node
// 2026-12-05 (package ADMINREQ1): prints the admin's open "Card wanted" requests and the live art-rejected flags from a JSON dump of card_overrides rows.
// Read-only SQL (coordinator runs it, saves the result as rows.json):
//   select id, data from card_overrides where id like '__cfg:card-wants:%' or data->'artReview' is not null;
// Usage: node tools/admin/pull_requests.js rows.json [--all]     (--all also lists met wants and stale art flags)
// A want is met once a card on the map's list carries the skill; the list is not in the rows, so cards come from canonical/cards.json plus the rows' own card data,
// and the map's Yes picks from canonical/map-picks.json or a `__cfg:map-picks:<map>` row in the dump. An art flag is live while artReview.art equals the card's art signature
// (artSig in arena_app.js); a flag without .art is live.
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..', '..');
const file = process.argv[2], all = process.argv.includes('--all');
if(!file){ console.error('usage: node tools/admin/pull_requests.js rows.json [--all]'); process.exit(2); }
let rows = JSON.parse(fs.readFileSync(file, 'utf8')); if(rows && !Array.isArray(rows)) rows = rows.rows || [];
const artSig = a=>{ a = String(a || ''); let h = 5381; for(let i = 0; i < a.length; i++) h = ((h * 33) ^ a.charCodeAt(i)) >>> 0; return a.length + ':' + h.toString(36); };
const cj = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/cards.json'), 'utf8')), cards = {};
(Array.isArray(cj) ? cj : Object.values(cj.cards || cj)).forEach(c=>{ if(c && c.id) cards[c.id] = c; });
rows.forEach(r=>{ if(r && r.data && r.data.id && !String(r.id).startsWith('__cfg:')) cards[r.id] = r.data; }); // edited cards win
const carries = (d, k)=>{ const has = e=> e && e[k] != null && e[k] !== false;
  if(!d) return false; if(has(d.effects)) return true;
  for(let l = 1; l <= 10; l++){ if(has(d.levelSkills && d.levelSkills[l]) || has(d.levelBonus && d.levelBonus[l] && d.levelBonus[l].skills)) return true; } return false; };
const picks = {}; try{ const m = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/map-picks.json'), 'utf8')); (Array.isArray(m) ? m : Object.values(m.maps || m)).forEach(e=>{ if(e && e.mapId) picks[e.mapId] = e.yes || []; }); }catch(e){}
rows.forEach(r=>{ const m = /^__cfg:map-picks:(.+)$/.exec(r.id || ''); if(m && r.data) picks[m[1]] = r.data.yes || []; });
let n = 0;
rows.forEach(r=>{ const m = /^__cfg:card-wants:(.+)$/.exec(r.id || ''); if(!m || !r.data) return;
  (r.data.wants || []).forEach(w=>{ const met = (picks[m[1]] || []).some(id=> carries(cards[id], w.skill)); if(met && !all) return; n++;
    console.log(`WANT  map ${r.data.mapNo == null ? m[1] : r.data.mapNo} (${m[1]})  ${w.skill}${w.note ? ' - ' + w.note : ''}  [${met ? 'met' : 'open'}]`); }); });
rows.forEach(r=>{ const a = r.data && r.data.artReview; if(!a || a.status !== 'rejected') return; const d = cards[r.id] || r.data, live = !a.art || a.art === artSig(d.art);
  if(!live && !all) return; n++; console.log(`ART   ${r.id}  ${a.reason || '-'}  [${live ? 'live' : 'art changed'}]`); });
if(!n) console.log('nothing open');
