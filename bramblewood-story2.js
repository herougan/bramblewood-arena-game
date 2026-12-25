// 2026-12-25 (package STORY2, owner 12-25 11:16; 15:29: "Modification WILL happen. Its just to feel how an example story would feel"): an EXAMPLE story, all of it in this file.
// HOW TO CHANGE IT (then build, and run: node tests/story2-2026-12-25.js)
// 1. Edit: change the text in "quotes" (under 90 characters). A line is [who speaks, "text", mood], mood optional: shout, laugh, whisper, ask or sad.
// 2. Move: change the number in front, it is the map (one beat a map, Maps 1 to 56). Drop: delete the beat, from its number to its closing ]},
// 3. size:'small' = 1-2 lines in the corner after the map's 2nd win. size:'big' = a full scene after its last fight: bg = picture in art/, short = the 2 lines the Short setting keeps.
// 4. Who: a name in DIALOGUE_SPEAKERS (arena_app.js: shieldback, swiftpaw, vesper, aurelia, traveller, mole ...) or any card id, for example 'wandering-mage'.
// 5. New or changed text needs its 12 translations: {"pack": {"The English line.": {"fr": "...", ...}}} through tools/i18n_add.py. The test names every line that lacks one.
//
// The plot and why: docs/design/story2-2026-12-25.md. The page loads this file when a beat is due (ensureGroup('story2')); assemble_arena.py copies each map's size into
// arena_app.js (STORY2_SIZES), whose STORY2 block decides when a beat plays.
(function(root){
'use strict';
const BEATS = {
  3: {size:'small', lines:[ // Clovermead
    ['mouse', "Bridge here, says my map. Lovely bridge. Shame about the river."],
    ['traveller', "Keep the map, friend. Somebody may bring the river back."],
  ]},
  6: {size:'small', lines:[ // Gatorback Swamp
    ['frog', "My lily pad's been on dry ground since spring. It's not a pad now. It's a mat."],
  ]},
  7: {size:'big', bg:'tentative/bg-m8', short:[1, 2], lines:[ // Sable Swampmire
    ['shieldback', "Parley, Warlord. Give us back our river, and we go home."],
    ['vesper', "Your river? We came to ask you for ours."],
    ['shieldback', "You haven't got it?", 'ask'],
    ['vesper', "Do I look like I have a river on me?"],
    ['traveller', "Two armies, one war, and nobody has the river."],
    ['traveller', "So who does? Walk with me, friend. Let's go and find it."],
  ]},
  9: {size:'small', lines:[ // Caves & Alcoves
    ['mole', "I'm not lost! I'm following the water. The water may be lost."],
  ]},
  12: {size:'small', lines:[ // Redwood Giants
    ['heron', "Thirty years I've stood in this river. Now I'm just standing."],
    ['traveller', "It suits you."],
  ]},
  14: {size:'big', bg:'tentative/bg-m2', short:[1, 4], lines:[ // The Sea Grotto
    ['swiftpaw', "This is where our river meets the sea. Met. It stopped coming."],
    ['vesper', "Nobody dammed it. I've flown every mile. It just turned off the road."],
    ['swiftpaw', "The Marshal ordered me to guard the river. I can't guard a ditch."],
    ['vesper', "Then we follow it. You walk, I fly, and nobody tells my Matriarch."],
    ['swiftpaw', "So it's a truce?"],
    ['vesper', "It's a walk. In the same direction. Don't make it strange."],
  ]},
  15: {size:'small', lines:[ // Coral Current
    ['traveller', "An otter and a hummingbird went by, arguing about soup. Best news in years."],
  ]},
  18: {size:'small', lines:[ // The Canopy
    ['aurelia', "Have you seen my Warlord? Small, crimson, furious. Left a note: 'Walking.'"],
    ['traveller', "A hummingbird, walking? Now I'm worried too."],
  ]},
  21: {size:'big', bg:'tentative/bg-mt', short:[2, 5], lines:[ // The Pinewood Taiga
    ['shieldback', "Captain Swiftpaw. You left your post. With a hummingbird."],
    ['swiftpaw', "Marshal, the post left first. Look down. You're standing in our river."],
    ['wandering-mage', "Dry as a biscuit, under all this snow! [fire spirit: I didn't do it.]"],
    ['vesper', "Arrest us or help us look, Marshal. My feet hurt. I'm not built for this."],
    ['shieldback', "A truce, then. Until we find it. Nobody salute, this is embarrassing."],
  ]},
  24: {size:'small', lines:[ // The Scout Camp
    ['mouse', "Truce letters! First ones I've ever carried. I had to look up the spelling."],
  ]},
  27: {size:'small', lines:[ // The Border Skirmish
    ['beetle', "Oh, they've heard about the truce. They're just finishing the argument."],
  ]},
  28: {size:'big', bg:'tentative/bg-mpc', short:[1, 4], lines:[ // Painted Canyon
    ['whisper', "Old paint. Older than the tribes. Look: a river, and everyone following it."],
    ['swiftpaw', "Otters and birds, side by side. That one's even sharing a fish."],
    ['wandering-mage', "So it has wandered off before! And where does the painted river go?"],
    ['whisper', "Into the sun. Then the paint stops.", 'whisper'],
    ['swiftpaw', "Because the picture was finished? Or because they were?"],
    ['wandering-mage', "I do love a cliffhanger! [fire spirit: We are on a cliff.]"],
  ]},
  30: {size:'small', lines:[ // The Tar Pits
    ['peddler', "Water? In the Tar Pits? I can do you tar. Tar's nearly water. Slower."],
  ]},
  33: {size:'small', lines:[ // Kelp Forest
    ['otternarian', "The fish are holding a meeting about the river. It's mostly bubbles."],
  ]},
  35: {size:'big', bg:'tentative/bg-msf', short:[1, 3], lines:[ // The Cenote
    ['swiftpaw', "Quiet. Hear it? Down there, in the dark. That's our river!", 'whisper'],
    ['vesper', "It went underground? I walked all this way, and it was under us?"],
    ['wandering-mage', "Look, old bones in the wall! Fish, hundreds of them, all facing one way."],
    ['vesper', "The way the water's going."],
    ['wandering-mage', "They followed it too, long ago. Not one of them turned round."],
    ['swiftpaw', "Then we go and see why. Carefully. Vesper, I'll explain 'carefully'."],
  ]},
  36: {size:'small', lines:[ // The Broken Siege
    ['mole', "Lost again! But my feet are wet, so I'm lost in the right direction."],
  ]},
  39: {size:'small', lines:[ // Ashen Slopes
    ['aurelia', "Marshal, your otters are teaching my chicks to swim."],
    ['shieldback', "Your chicks are teaching my otters to sing. We are both losing."],
  ]},
  42: {size:'big', bg:'battlefields/m24', short:[1, 5], lines:[ // Goldfeather Keep
    ['swiftpaw', "The Magnate's ledger. One letter, sold twice: 'They stole your river.'"],
    ['aurelia', "We paid for that letter in gold."],
    ['shieldback', "We paid for it in otters.", 'sad'],
    ['aurelia', "And we in birds.", 'sad'],
    ['shieldback', "Strike the standards. The war is over. It never had a reason."],
    ['wandering-mage', "He sold the lie. He never knew where the water went. So, who does?"],
  ]},
  45: {size:'small', lines:[ // Rimefire Springs
    ['wandering-mage', "No jokes today. The land is getting its breath back. [fire spirit: Shh.]", 'whisper'],
  ]},
  48: {size:'small', lines:[ // The Caravan Market
    ['mole', "I've been lost beside every river there is. Now they all bend one way."],
    ['traveller', "To the desert. Nothing's for sale out there, friend. So why go?"],
  ]},
  49: {size:'big', bg:'scenes/river-bg', short:[3, 6], lines:[ // The Old Bramble
    ['traveller', "Evening, cat. Still carrying that fire?"],
    ['wandering-mage', "Evening, Traveller. Still carrying everything else?"],
    ['swiftpaw', "Stop. Look at the river. It's running up the hill."],
    ['vesper', "Water doesn't run up hills."],
    ['wandering-mage', "No. It doesn't. [fire spirit: I'd like to go home.]", 'whisper'],
    ['traveller', "And that light over the desert? That's not the moon. The moon's behind us."],
  ]},
};
function lines(n, short){
  const b = BEATS[n], all = b.lines.map(([who, text, mood])=> ({who, mood, text})); // StoryUI translates a line before it types it
  return short && b.short ? b.short.map(i=> all[i - 1]).filter(Boolean) : all;
}
// the big-portrait stage: every big beat, and any beat replayed from the list; ok(): still the right screen, no window over it
async function stage(n, short, ok){
  const bg = BEATS[n].bg && artUrl(BEATS[n].bg), ls = storyStageLines(lines(n, short)); if(!ls.length || !root.StoryUI) return null;
  const im = bg ? new Image() : null; if(im) im.src = bg;
  await Promise.race([Promise.all([StoryUI.prefetch(ls), im && im.decode().catch(()=>{})]), sleep(1500)]); // decoded first, so the scene opens whole
  if(!ok()) return null; // the player moved on while the pictures loaded
  return StoryUI.stage(ls, {kind:'story', bg, mul: dialogueSpeedMul(), readMs: dialogueReadMs, label: TX('ui.story1stage-label'), skipLabel: TX('ui.story1stage-skip')});
}
// a beat's own moment: true once it has run to its end or was skipped (a fight or a tab change in the middle leaves it for the next map visit)
async function play(n, ok){
  if(storyTwoKind(n) === 'big'){ const r = await stage(n, storyScenesMode() === 'short', ok); return !!(r && r.shown && !r.dismissed); }
  const id = 's2:' + n, ls = lines(n); if(!ls.length || !ok()) return false;
  DIALOGUES[id] = {lines: ls}; const r = await playDialogue(id, {force:true}); return !!(r && !r.interrupted); // the dock holds its clock under a window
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
