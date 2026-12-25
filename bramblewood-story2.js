// 2026-12-25 (package STORY2, owner 12-25 11:16: "Implement a story that doesnt perturb too much. Maybe small ones scattered every 3, bug ones every 7"):
// "Where did the river go?", 21 beats along Maps 3-49 (docs/design/story2-2026-12-25.md). Loaded on first use (assemble_arena.py writes assets/js/grp-story2.<hash>.js,
// ensureGroup('story2')); when a beat is due is decided in arena_app.js (STORY2 block). A line's text is TX('ui.s2-<map><a..f>'); who: [speaker, mood?] per line;
// short: the two lines the Short setting keeps; bg: the map's own battle picture behind the big scenes.
(function(root){
'use strict';
const BEATS = {
  3: {who:[['mouse'], ['traveller']]},
  6: {who:[['frog']]},
  7: {who:[['shieldback'], ['vesper'], ['shieldback','ask'], ['vesper'], ['traveller'], ['traveller']], short:[0, 1], bg:artUrl('tentative/bg-m8')},
  9: {who:[['mole']]},
  12: {who:[['heron'], ['traveller']]},
  14: {who:[['swiftpaw'], ['vesper'], ['swiftpaw'], ['vesper'], ['swiftpaw'], ['vesper']], short:[0, 3], bg:artUrl('tentative/bg-m2')},
  15: {who:[['traveller']]},
  18: {who:[['aurelia'], ['traveller']]},
  21: {who:[['shieldback'], ['swiftpaw'], ['wandering-mage'], ['vesper'], ['shieldback']], short:[1, 4], bg:artUrl('tentative/bg-mt')},
  24: {who:[['mouse']]},
  27: {who:[['beetle']]},
  28: {who:[['whisper'], ['swiftpaw'], ['wandering-mage'], ['whisper','whisper'], ['swiftpaw'], ['wandering-mage']], short:[0, 3], bg:artUrl('tentative/bg-mpc')},
  30: {who:[['peddler']]},
  33: {who:[['otternarian']]},
  35: {who:[['swiftpaw','whisper'], ['vesper'], ['wandering-mage'], ['vesper'], ['wandering-mage'], ['swiftpaw']], short:[0, 2], bg:artUrl('tentative/bg-msf')},
  36: {who:[['mole']]},
  39: {who:[['aurelia'], ['shieldback']]},
  42: {who:[['swiftpaw'], ['aurelia'], ['shieldback','sad'], ['aurelia','sad'], ['shieldback'], ['wandering-mage']], short:[0, 4], bg:artUrl('battlefields/m24')},
  45: {who:[['wandering-mage','whisper']]},
  48: {who:[['mole'], ['traveller']]},
  49: {who:[['traveller'], ['wandering-mage'], ['swiftpaw'], ['vesper'], ['wandering-mage','whisper'], ['traveller']], short:[2, 5], bg:artUrl('battlefields/mo')},
};
function lines(n, short){
  const b = BEATS[n], all = b.who.map(([who, mood], i)=> ({who, mood, text: TX('ui.s2-' + n + 'abcdef'[i])}));
  return (short && b.short ? b.short.map(i=> all[i]) : all).filter(l=> l.text && l.text.indexOf('ui.s2-') !== 0); // a text that did not load shows nothing
}
// the big-portrait stage: every big beat, and any beat replayed from the list
async function stage(n, short){
  const b = BEATS[n], ls = storyStageLines(lines(n, short)); if(!ls.length || !root.StoryUI) return null;
  const im = b.bg ? new Image() : null; if(im) im.src = b.bg;
  await Promise.race([Promise.all([StoryUI.prefetch(ls), im && im.decode().catch(()=>{})]), sleep(1500)]); // decoded first, so the scene opens whole
  return StoryUI.stage(ls, {kind:'story', bg: b.bg, mul: dialogueSpeedMul(), readMs: dialogueReadMs, label: TX('ui.story1stage-label'), skipLabel: TX('ui.story1stage-skip')});
}
// a beat's own moment: true once it has run to its end or was skipped (a fight or a tab change in the middle leaves it for the next map visit)
async function play(n){
  if(storyTwoKind(n) === 'big'){ const r = await stage(n, storyScenesMode() === 'short'); return !!(r && r.shown && !r.dismissed); }
  const id = 's2:' + n, ls = lines(n); if(!ls.length) return false;
  DIALOGUES[id] = {lines: ls}; const r = await playDialogue(id, {force:true}); return !!(r && !r.interrupted);
}
// "Story so far" under the Map Codex: every beat behind you, a tap plays it again
function shelf(body){
  const fl = loadDialogueFlags(), ns = Object.keys(BEATS).filter(n=> fl['s2:' + n]); if(!ns.length || !body || !body.isConnected || codexSubTab !== 'maps' || document.getElementById('s2Shelf')) return;
  const name = n=> (CONQUEST_MAPS.find(m=> m.id === mapIdAt(+n)) || {}).name || '';
  body.insertAdjacentHTML('beforeend', `<div class="panel" id="s2Shelf"><h2>${escapeHtml(TX('ui.s2-sofar'))}</h2><p class="panel-sub">${escapeHtml(TX('ui.s2-tip'))}</p><div class="s2-row">${ns.map(n=>
    `<button type="button" class="btn small${storyTwoKind(+n) === 'big' ? ' primary' : ''}" data-s2="${n}">${n} · ${escapeHtml(name(n))}</button>`).join('')}</div></div>`);
  document.getElementById('s2Shelf').addEventListener('click', e=>{ const b = e.target.closest('[data-s2]'); if(b) stage(+b.dataset.s2); });
}
root.BramblewoodStory2 = {BEATS, lines, stage, play, shelf};
})(window);
