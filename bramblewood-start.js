// The start-up answer's versions (2026-12-30, package OPT2, burn-down O10 / O13). Pure: the page, Node tests and
// supabase/proposed/opt2-check/parity.js share it. The server works the same versions out in public.start_up_v1; a version that
// differs only means the part is sent again, never that something is lost.
(function(root){
'use strict';
const I = typeof BramblewoodIntegrity !== 'undefined' ? BramblewoodIntegrity : require('./bramblewood-integrity.js');
// a value as Postgres prints it from a jsonb column: keys by length, then by letter; ", " and ": " between
function pgText(v){
  if(Array.isArray(v)) return '[' + v.map(pgText).join(', ') + ']';
  if(v && typeof v === 'object') return '{' + Object.keys(v).filter(k=> v[k] !== undefined).sort((a, b)=> a.length - b.length || (a < b ? -1 : 1)).map(k=> JSON.stringify(k) + ': ' + pgText(v[k])).join(', ') + '}';
  return JSON.stringify(v === undefined ? null : v);
}
const sorted = o=> Object.keys(o).sort((a, b)=> a < b ? -1 : a > b ? 1 : 0);
// one player_card_unlocks row -> 16 characters; the whole collection from {card_id: those 16}
const unlockHash = r=> I.sha256(r.card_id + '|' + (Number(r.level) || 0) + '|' + (r.copies == null ? '-' : pgText(r.copies))).slice(0, 16);
const unlocksVersion = byCard=> I.sha256(sorted(byCard).map(id=> byCard[id]).join(''));
// decks the cloud holds, as {deck id: updated_at in ms} (the seen map of DECK_SYNC_SY)
const decksVersion = seen=> I.sha256(sorted(seen).map(id=> id + ':' + Math.floor(seen[id])).join(','));
// did the answer's card part cover every row this device held? held: {id: updated_at}. false: a row was removed on the server, ask for all of them
const cardsComplete = (held, part)=> part.old + part.rows.filter(r=> r.id in held).length === Object.keys(held).length;

const api = {pgText, unlockHash, unlocksVersion, decksVersion, cardsComplete};
if(typeof module !== 'undefined' && module.exports) module.exports = api; else root.BramblewoodStart = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
