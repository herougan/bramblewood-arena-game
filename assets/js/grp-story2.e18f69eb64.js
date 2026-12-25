(function(root){
'use strict';
const BEATS = {
  3: {size:'small', lines:[
    ['mouse', "Bridge here, says my map. Lovely bridge. Shame about the river."],
    ['traveller', "Keep the map, friend. Somebody may bring the river back."],
  ]},
  6: {size:'small', lines:[
    ['frog', "My lily pad's been on dry ground since spring. It's not a pad now. It's a mat."],
  ]},
  7: {size:'big', bg:'tentative/bg-m8', short:[1, 2], lines:[
    ['shieldback', "Parley, Warlord. Give us back our river, and we go home."],
    ['vesper', "Your river? We came to ask you for ours."],
    ['shieldback', "You haven't got it?", 'ask'],
    ['vesper', "Do I look like I have a river on me?"],
    ['traveller', "Two armies, one war, and nobody has the river."],
    ['traveller', "So who does? Walk with me, friend. Let's go and find it."],
  ]},
  9: {size:'small', lines:[
    ['mole', "I'm not lost! I'm following the water. The water may be lost."],
  ]},
  12: {size:'small', lines:[
    ['heron', "Thirty years I've stood in this river. Now I'm just standing."],
    ['traveller', "It suits you."],
  ]},
  14: {size:'big', bg:'tentative/bg-m2', short:[1, 4], lines:[
    ['swiftpaw', "This is where our river meets the sea. Met. It stopped coming."],
    ['vesper', "Nobody dammed it. I've flown every mile. It just turned off the road."],
    ['swiftpaw', "The Marshal ordered me to guard the river. I can't guard a ditch."],
    ['vesper', "Then we follow it. You walk, I fly, and nobody tells my Matriarch."],
    ['swiftpaw', "So it's a truce?"],
    ['vesper', "It's a walk. In the same direction. Don't make it strange."],
  ]},
  15: {size:'small', lines:[
    ['traveller', "An otter and a hummingbird went by, arguing about soup. Best news in years."],
  ]},
  18: {size:'small', lines:[
    ['aurelia', "Have you seen my Warlord? Small, crimson, furious. Left a note: 'Walking.'"],
    ['traveller', "A hummingbird, walking? Now I'm worried too."],
  ]},
  21: {size:'big', bg:'tentative/bg-mt', short:[2, 5], lines:[
    ['shieldback', "Captain Swiftpaw. You left your post. With a hummingbird."],
    ['swiftpaw', "Marshal, the post left first. Look down. You're standing in our river."],
    ['wandering-mage', "Dry as a biscuit, under all this snow! [fire spirit: I didn't do it.]"],
    ['vesper', "Arrest us or help us look, Marshal. My feet hurt. I'm not built for this."],
    ['shieldback', "A truce, then. Until we find it. Nobody salute, this is embarrassing."],
  ]},
  24: {size:'small', lines:[
    ['mouse', "Truce letters! First ones I've ever carried. I had to look up the spelling."],
  ]},
  27: {size:'small', lines:[
    ['beetle', "Oh, they've heard about the truce. They're just finishing the argument."],
  ]},
  28: {size:'big', bg:'tentative/bg-mpc', short:[1, 4], lines:[
    ['whisper', "Old paint. Older than the tribes. Look: a river, and everyone following it."],
    ['swiftpaw', "Otters and birds, side by side. That one's even sharing a fish."],
    ['wandering-mage', "So it has wandered off before! And where does the painted river go?"],
    ['whisper', "Into the sun. Then the paint stops.", 'whisper'],
    ['swiftpaw', "Because the picture was finished? Or because they were?"],
    ['wandering-mage', "I do love a cliffhanger! [fire spirit: We are on a cliff.]"],
  ]},
  30: {size:'small', lines:[
    ['peddler', "Water? In the Tar Pits? I can do you tar. Tar's nearly water. Slower."],
  ]},
  33: {size:'small', lines:[
    ['otternarian', "The fish are holding a meeting about the river. It's mostly bubbles."],
  ]},
  35: {size:'big', bg:'tentative/bg-msf', short:[1, 3], lines:[
    ['swiftpaw', "Quiet. Hear it? Down there, in the dark. That's our river!", 'whisper'],
    ['vesper', "It went underground? I walked all this way, and it was under us?"],
    ['wandering-mage', "Look, old bones in the wall! Fish, hundreds of them, all facing one way."],
    ['vesper', "The way the water's going."],
    ['wandering-mage', "They followed it too, long ago. Not one of them turned round."],
    ['swiftpaw', "Then we go and see why. Carefully. Vesper, I'll explain 'carefully'."],
  ]},
  36: {size:'small', lines:[
    ['mole', "Lost again! But my feet are wet, so I'm lost in the right direction."],
  ]},
  39: {size:'small', lines:[
    ['aurelia', "Marshal, your otters are teaching my chicks to swim."],
    ['shieldback', "Your chicks are teaching my otters to sing. We are both losing."],
  ]},
  42: {size:'big', bg:'battlefields/m24', short:[1, 5], lines:[
    ['swiftpaw', "The Magnate's ledger. One letter, sold twice: 'They stole your river.'"],
    ['aurelia', "We paid for that letter in gold."],
    ['shieldback', "We paid for it in otters.", 'sad'],
    ['aurelia', "And we in birds.", 'sad'],
    ['shieldback', "Strike the standards. The war is over. It never had a reason."],
    ['wandering-mage', "He sold the lie. He never knew where the water went. So, who does?"],
  ]},
  45: {size:'small', lines:[
    ['wandering-mage', "No jokes today. The land is getting its breath back. [fire spirit: Shh.]", 'whisper'],
  ]},
  48: {size:'small', lines:[
    ['mole', "I've been lost beside every river there is. Now they all bend one way."],
    ['traveller', "To the desert. Nothing's for sale out there, friend. So why go?"],
  ]},
  49: {size:'big', bg:'scenes/river-bg', short:[3, 6], lines:[
    ['traveller', "Evening, cat. Still carrying that fire?"],
    ['wandering-mage', "Evening, Traveller. Still carrying everything else?"],
    ['swiftpaw', "Stop. Look at the river. It's running up the hill."],
    ['vesper', "Water doesn't run up hills."],
    ['wandering-mage', "No. It doesn't. [fire spirit: I'd like to go home.]", 'whisper'],
    ['traveller', "And that light over the desert? That's not the moon. The moon's behind us."],
  ]},
};
function lines(n, short){
  const b = BEATS[n], all = b.lines.map(([who, text, mood])=> ({who, mood, text}));
  return short && b.short ? b.short.map(i=> all[i - 1]).filter(Boolean) : all;
}
async function stage(n, short, ok){
  const bg = BEATS[n].bg && artUrl(BEATS[n].bg), ls = storyStageLines(lines(n, short)); if(!ls.length || !root.StoryUI) return null;
  const im = bg ? new Image() : null; if(im) im.src = bg;
  await Promise.race([Promise.all([StoryUI.prefetch(ls), im && im.decode().catch(()=>{})]), sleep(1500)]);
  if(!ok()) return null;
  return StoryUI.stage(ls, {kind:'story', bg, mul: dialogueSpeedMul(), readMs: dialogueReadMs, label: TX('ui.story1stage-label'), skipLabel: TX('ui.story1stage-skip')});
}
async function play(n, ok){
  if(storyTwoKind(n) === 'big'){ const r = await stage(n, storyScenesMode() === 'short', ok); return !!(r && r.shown && !r.dismissed); }
  const id = 's2:' + n, ls = lines(n); if(!ls.length || !ok()) return false;
  DIALOGUES[id] = {lines: ls}; const r = await playDialogue(id, {force:true}); return !!(r && !r.interrupted);
}
function shelf(body){
  const fl = loadDialogueFlags(), ns = Object.keys(BEATS).filter(n=> fl['s2:' + n]); if(!ns.length || !body || !body.isConnected || codexSubTab !== 'maps' || document.getElementById('s2Shelf')) return;
  const name = n=> (CONQUEST_MAPS.find(m=> m.id === mapIdAt(+n)) || {}).name || '';
  body.insertAdjacentHTML('beforeend', `<div class="panel" id="s2Shelf"><h2>${escapeHtml(TX('ui.s2-sofar'))}</h2><p class="panel-sub">${escapeHtml(TX('ui.s2-tip'))}</p><div class="s2-row">${ns.map(n=>
    `<button type="button" class="btn small${storyTwoKind(+n) === 'big' ? ' primary' : ''}" data-s2="${n}">${n} · ${escapeHtml(name(n))}</button>`).join('')}</div></div>`);
  document.getElementById('s2Shelf').addEventListener('click', e=>{ const b = e.target.closest('[data-s2]'); if(b) stage(+b.dataset.s2, false, ()=> currentTab === 'codex' && b.isConnected && !storyWindowUp()); });
}
root.BramblewoodStory2 = {BEATS, lines, stage, play, shelf};
})(window);
