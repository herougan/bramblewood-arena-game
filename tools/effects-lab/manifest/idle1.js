// Package IDLE1 (2027-01-01): the board at rest; bramblewood-fx-v.js section 22 (window.FX.V idleSync, idleBeat). Ids fun-idle1-*.
(function(){
const R = FXLAB.register, V = ()=> window.FX.V, mine = (ctx, i)=> ctx.board.mine[i == null ? 1 : i], ico = c=> c.querySelector('.card-tile > .ico');
const breathe = async (ctx, name, ms)=>{ const i = ico(mine(ctx)), z = i.style; i.classList.add('idl', 'is-on'); z.setProperty('--idl', name + ms/100); z.setProperty('--idl-t', ms + 'ms'); await ctx.wait(ms*2); i.classList.remove('idl', 'is-on'); z.removeProperty('--idl'); };
R({id:'fun-idle1-breath', name:'Idle: the picture breathes', area:'board', trigger:'nobody plays', stage:'board', inGameHook:'boardRendered -> FX.V.idleSync', variants:[
  {key:'I1S', label:'small (up to 5 Health): 3.0 s', play:ctx=> breathe(ctx, 'idlBreath', 3000)}, {key:'I1M', label:'middling: 4.2 s', play:ctx=> breathe(ctx, 'idlBreath', 4200)}, {key:'I1B', label:'big (12 Health or more): 5.4 s', play:ctx=> breathe(ctx, 'idlBreath', 5400)}, {key:'I1P', label:'a plant sways', play:ctx=> breathe(ctx, 'idlSway', 4200)}]});
R({id:'fun-idle1-beat', name:'Idle: one small thing by animal family', area:'board', trigger:'every 8 to 15 s, one unit on the whole board', stage:'board', inGameHook:'idlTick -> FX.V.idleBeat', variants:
  [['flick', 'F', 'dogs, cats, deer, horses, cattle: an ear flick'], ['hop', 'H', 'birds on foot, frogs, rabbits: a hop'], ['sniff', 'N', 'mice, otters, bears, boars: two sniffs'], ['scuttle', 'C', 'insects, spiders, crabs: a scuttle'], ['slither', 'L', 'reptiles, worms, fish: a wave'], ['rustle', 'R', 'plants: a rustle'], ['swell', 'W', 'elementals: a swell'], ['creak', 'K', 'the Undead: a stiff tilt, no breath'], ['flap', 'A', 'flyers: three wing beats'], ['look', 'O', 'everyone else: a look aside']]
  .map(([n, k, label])=> ({key:'I1' + k, label, play:async ctx=>{ const c = mine(ctx); await ctx.wait(V().idleBeat(c, n) + 200); ico(c).classList.remove('idl'); }}))});
})();
