// 2026-12-25 (package STORY2, owner 12-25 11:16: "Implement a story that doesnt perturb too much. Maybe small ones scattered every 3, bug ones every 7"):
// "Where did the river go?", 21 beats along Maps 3-49 (docs/design/story2-2026-12-25.md). Loaded on first use (assemble_arena.py writes assets/js/grp-story2.<hash>.js,
// ensureGroup('story2')); when a beat is due is decided in arena_app.js (STORY2 block). who: [speaker, text key, mood?] per line;
// short: the two lines the Short setting keeps; bg: the map's own battle picture behind the big scenes.
(function(root){
'use strict';
const BEATS = {
  3: {who:[['mouse','ui.s2-3a'], ['traveller','ui.s2-3b']]},
  6: {who:[['frog','ui.s2-6a']]},
  7: {who:[['shieldback','ui.s2-7a'], ['vesper','ui.s2-7b'], ['shieldback','ui.s2-7c','ask'], ['vesper','ui.s2-7d'], ['traveller','ui.s2-7e'], ['traveller','ui.s2-7f']], short:[0, 1], bg:artUrl('tentative/bg-m8')},
  9: {who:[['mole','ui.s2-9a']]},
  12: {who:[['heron','ui.s2-12a'], ['traveller','ui.s2-12b']]},
  14: {who:[['swiftpaw','ui.s2-14a'], ['vesper','ui.s2-14b'], ['swiftpaw','ui.s2-14c'], ['vesper','ui.s2-14d'], ['swiftpaw','ui.s2-14e'], ['vesper','ui.s2-14f']], short:[0, 3], bg:artUrl('tentative/bg-m2')},
  15: {who:[['traveller','ui.s2-15a']]},
  18: {who:[['aurelia','ui.s2-18a'], ['traveller','ui.s2-18b']]},
  21: {who:[['shieldback','ui.s2-21a'], ['swiftpaw','ui.s2-21b'], ['wandering-mage','ui.s2-21c'], ['vesper','ui.s2-21d'], ['shieldback','ui.s2-21e']], short:[1, 4], bg:artUrl('tentative/bg-mt')},
  24: {who:[['mouse','ui.s2-24a']]},
  27: {who:[['beetle','ui.s2-27a']]},
  28: {who:[['whisper','ui.s2-28a'], ['swiftpaw','ui.s2-28b'], ['wandering-mage','ui.s2-28c'], ['whisper','ui.s2-28d','whisper'], ['swiftpaw','ui.s2-28e'], ['wandering-mage','ui.s2-28f']], short:[0, 3], bg:artUrl('tentative/bg-mpc')},
  30: {who:[['peddler','ui.s2-30a']]},
  33: {who:[['otternarian','ui.s2-33a']]},
  35: {who:[['swiftpaw','ui.s2-35a','whisper'], ['vesper','ui.s2-35b'], ['wandering-mage','ui.s2-35c'], ['vesper','ui.s2-35d'], ['wandering-mage','ui.s2-35e'], ['swiftpaw','ui.s2-35f']], short:[0, 2], bg:artUrl('tentative/bg-msf')},
  36: {who:[['mole','ui.s2-36a']]},
  39: {who:[['aurelia','ui.s2-39a'], ['shieldback','ui.s2-39b']]},
  42: {who:[['swiftpaw','ui.s2-42a'], ['aurelia','ui.s2-42b'], ['shieldback','ui.s2-42c','sad'], ['aurelia','ui.s2-42d','sad'], ['shieldback','ui.s2-42e'], ['wandering-mage','ui.s2-42f']], short:[0, 4], bg:artUrl('battlefields/m24')},
  45: {who:[['wandering-mage','ui.s2-45a','whisper']]},
  48: {who:[['mole','ui.s2-48a'], ['traveller','ui.s2-48b']]},
  49: {who:[['traveller','ui.s2-49a'], ['wandering-mage','ui.s2-49b'], ['swiftpaw','ui.s2-49c'], ['vesper','ui.s2-49d'], ['wandering-mage','ui.s2-49e','whisper'], ['traveller','ui.s2-49f']], short:[2, 5], bg:artUrl('battlefields/mo')},
};
function lines(n, short){
  const b = BEATS[n], all = b.who.map(([who, k, mood])=> ({who, mood, text: TX(k)}));
  return (short && b.short ? b.short.map(i=> all[i]) : all).filter(l=> l.text && l.text.indexOf('ui.s2-') !== 0); // a text that did not load shows nothing
}
// the big-portrait stage: every big beat, and any beat replayed from the list; ok(): still the right screen, no window over it
async function stage(n, short, ok){
  const b = BEATS[n], ls = storyStageLines(lines(n, short)); if(!ls.length || !root.StoryUI) return null;
  const im = b.bg ? new Image() : null; if(im) im.src = b.bg;
  await Promise.race([Promise.all([StoryUI.prefetch(ls), im && im.decode().catch(()=>{})]), sleep(1500)]); // decoded first, so the scene opens whole
  if(!ok()) return null; // the player moved on while the pictures loaded
  return StoryUI.stage(ls, {kind:'story', bg: b.bg, mul: dialogueSpeedMul(), readMs: dialogueReadMs, label: TX('ui.story1stage-label'), skipLabel: TX('ui.story1stage-skip')});
}
// a beat's own moment: true once it has run to its end or was skipped (a fight or a tab change in the middle leaves it for the next map visit)
async function play(n, ok){
  if(storyTwoKind(n) === 'big'){ const r = await stage(n, storyScenesMode() === 'short', ok); return !!(r && r.shown && !r.dismissed); }
  const id = 's2:' + n, ls = lines(n); if(!ls.length || !ok()) return false;
  let hid = 0; const iv = setInterval(()=>{ if(storyWindowUp()) hid += 250; }, 250); // the dock hides under a window: a line covered for a second is not seen, it comes again
  DIALOGUES[id] = {lines: ls}; const r = await playDialogue(id, {force:true}).finally(()=> clearInterval(iv)); return !!(r && !r.interrupted && hid < 1000);
}
// "Story so far" under the Map Codex: every beat behind you, a tap plays it again
function shelf(body){
  const fl = loadDialogueFlags(), ns = Object.keys(BEATS).filter(n=> fl['s2:' + n]); if(!ns.length || !body || !body.isConnected || codexSubTab !== 'maps' || document.getElementById('s2Shelf')) return;
  const name = n=> (CONQUEST_MAPS.find(m=> m.id === mapIdAt(+n)) || {}).name || '';
  body.insertAdjacentHTML('beforeend', `<div class="panel" id="s2Shelf"><h2>${escapeHtml(TX('ui.s2-sofar'))}</h2><p class="panel-sub">${escapeHtml(TX('ui.s2-tip'))}</p><div class="s2-row">${ns.map(n=>
    `<button type="button" class="btn small${storyTwoKind(+n) === 'big' ? ' primary' : ''}" data-s2="${n}">${n} · ${escapeHtml(name(n))}</button>`).join('')}</div></div>`);
  document.getElementById('s2Shelf').addEventListener('click', e=>{ const b = e.target.closest('[data-s2]'); if(b) stage(+b.dataset.s2, false, ()=> currentTab === 'codex' && b.isConnected && !storyWindowUp()); });
}
root.BramblewoodStory2 = {BEATS, lines, stage, play, shelf};
})(window);
