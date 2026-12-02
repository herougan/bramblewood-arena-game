// Package PERSONAL3 (2026-12-02): the Wardrobe's arrival and farewell looks (bramblewood-fx-v.js section 11, window.FX.V.cardArrival / cardFarewell),
// key P3 (labels start "PERSONAL3 ·"); "Low" variants pass {level:'low'} (Effects Low). Skins, finishes and backs are CSS on the card (arena_template.html
// .p3s-* / .p3-sheen / .p3b-*): the game's Wardrobe shows them. GIF: docs/screens/personal3/.
(function(){
const R = FXLAB.register, V = ()=> window.FX.V, mine = (ctx, i)=> ctx.board.mine[i == null ? 1 : i], after = (ctx, p)=> Promise.resolve(p).then(()=> ctx.wait(250));
const NAME = k=> k.replace(/-/g, ' ').replace(/^\w/, c=> c.toUpperCase());
R({id:'p3-arrival', stage:'board', note:'PERSONAL3: the arrival a player wears plays as each of their units lands (at most 12 pixel bits, one burst); a rival\'s in PvP and Async',
  inGameHook:'playLandingImpact → p3Landed: a skin\'s rim pulses 0.3 s, then the side\'s arrival (Effects Low: a third of the bits; reduced motion / None: nothing)',
  variants: V().ARRIVALS.map((k, i)=> ({key:'P3A' + i, label:'PERSONAL3 · Arrival: ' + NAME(k), play:ctx=> after(ctx, V().cardArrival(mine(ctx), k))}))
    .concat([{key:'P3AL', label:'PERSONAL3 · Effects Low: Firefly Ring, a third of the bits', play:ctx=> after(ctx, V().cardArrival(mine(ctx), 'firefly-ring', {level:'low'}))}])});
R({id:'p3-farewell', stage:'board', note:'PERSONAL3: the farewell a player wears plays beside the death look; one every 0.5 s (the next waits its turn)',
  inGameHook:'deathVfx → p3Farewell (before the death look per cause)',
  variants: V().FAREWELLS.map((k, i)=> ({key:'P3F' + i, label:'PERSONAL3 · Farewell: ' + NAME(k), play:ctx=> after(ctx, V().cardFarewell(mine(ctx), k))}))
    .concat([{key:'P3FL', label:'PERSONAL3 · Effects Low: Ash Drift, a third of the bits', play:ctx=> after(ctx, V().cardFarewell(mine(ctx), 'ash-drift', {level:'low'}))}])});
})();
