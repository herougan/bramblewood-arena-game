// 2026-12-25 (package UISWARM1-VILLAGE, owner 12-23: "At the start, a very small (non navigable...) map, But in the end, a big map where you can use your fingers to scroll around"):
// the Village page, look-only (no Koin, no costs: Step 8). A painted scene that widens with the road; three of its buildings are doors. docs/design/uiswarm1/village.md
function renderVillage(){
  const root = document.getElementById('view-village'), stage = villageStage();
  const next = [11, 13, 15, 20][stage];
  root.innerHTML = `<div class="vl"><div class="vl-view"><div class="vl-map"><img src="art/village/scene.webp" alt="" draggable="false"></div></div>${next ? `<p class="vl-line">${escapeHtml(TX('ui.vl-next', {n: next}))}</p>` : ''}</div>`;
  const view = root.querySelector('.vl-view'), map = root.querySelector('.vl-map');
  // crop of the 1600x900 scene per stage: [x, y, w, h]
  const [cx, cy, cw, ch] = [[290, 340, 720, 420], [290, 340, 720, 420], [80, 220, 1520, 600], [0, 0, 1600, 900], [0, 0, 1600, 900]][stage];
  const W = root.querySelector('.vl').clientWidth || 360, H = Math.max(300, Math.min(720, innerHeight * .66));
  // never enlarged (coarse); a wide screen shows the whole map; a phone's first view holds all three doors (scene x 80 to 790)
  const s = Math.min(1, stage < 2 ? Math.min(W / cw, H / ch) : W < 560 ? Math.max(W / cw, Math.min(H / ch, W / 710)) : W / cw);
  map.style.cssText = `width:${cw * s}px;height:${ch * s}px`;
  view.style.cssText = `width:${Math.min(W, cw * s)}px;height:${ch * s}px`;
  map.firstElementChild.style.cssText = `width:${1600 * s}px;left:${-cx * s}px;top:${-cy * s}px`;
  const door = k=> PAGE_SHORTCUTS.find(x=> x.key === k);
  // [from stage, x, y, w, h, door, door's name]; the nest house is in the base picture, so its door draws nothing
  [[1, 318, 596, 116, 116, 'nest', TX('ui.place-nest')], [2, 630, 430, 115, 125], [2, 445, 635, 112, 115], [2, 1120, 600, 480, 185], [2, 1440, 466, 145, 145],
   [3, 645, 575, 125, 130, 'shop', _t('Shop')], [3, 528, 515, 115, 140], [3, 955, 395, 117, 140], [3, 440, 495, 88, 118],
   [4, 105, 575, 140, 130, 'forge', TX('ui.place-forge')], [4, 755, 265, 190, 258], [4, 1072, 365, 160, 170], [4, 1448, 325, 120, 141], [2, 950, 620, 200, 110] /* with the farm: the farm's patch holds its end */]
  .forEach(([from, x, y, w, h, k, name])=>{
    if(from > stage && !(from === 1 && k)) return;
    const go = k && (k === 'shop' ? (tabOpen('shop') ? ()=> switchTab('shop') : null) : door(k) && door(k).open() ? door(k).go : null);
    const b = document.createElement(go ? 'button' : 'i'); b.className = go ? 'vl-b vl-door' : 'vl-b';
    b.style.cssText = `left:${(x - cx) * s}px;top:${(y - cy) * s}px;width:${w * s}px;height:${h * s}px;background-image:${k === 'nest' ? 'none' : 'url(art/village/buildings.webp)'};background-size:${1600 * s}px ${900 * s}px;background-position:${-x * s}px ${-y * s}px`;
    if(go){ b.type = 'button'; b.dataset.door = k; b.innerHTML = `<span>${escapeHtml(name)}</span>`; b.onclick = ()=> go(); }
    map.appendChild(b);
  });
  view.scrollLeft = (80 - cx) * s; // start at the doors
  if(!renderVillage.sized){ renderVillage.sized = true; let t = 0, w = innerWidth; addEventListener('resize', ()=>{ clearTimeout(t); t = setTimeout(()=>{ if(currentTab === 'village' && w !== innerWidth){ w = innerWidth; renderVillage(); } }, 150); }); }
}
