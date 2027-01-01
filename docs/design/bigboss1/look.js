#!/usr/bin/env node
// 2027-01-02 (package BIGBOSS1): a big boss's arrival as stills at exact moments, without the game (the module, its CSS and the paintings; the clock is set, so a busy machine changes nothing).
//   node docs/design/bigboss1/look.js --boss quicksand-queen --size 1366x768 --at 200,900,2000 --out DIR [--short] [--plain] [--still] [--dpr 1] [--name "..."] [--bg board-{k}-{w}.jpg] [--film 50 (ms a frame)]
'use strict';
const arg = (k, d)=>{ const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, has = k=> process.argv.includes('--' + k);
const fs = require('fs'), path = require('path'), R = path.resolve(__dirname, '../../..'), L = require(R + '/tools/audit/lib.js'), T = fs.readFileSync(R + '/arena_template.html', 'utf8');
const css = T.slice(T.indexOf('/* BIGBOSS1:BEGIN'), T.indexOf('/* BIGBOSS1:END */')), fonts = "@font-face{font-family:'Baloo 2'; src:url(/fonts/baloo-2-latin-var.woff2); font-weight:400 900;}";
const B = {'quicksand-queen': ['sand', 'The Quicksand Queen'], 'cave-warlord': ['snow', 'The Cave Warlord'], 'caldera-wyrm': ['ember', 'The Caldera Wyrm']};
const [W, H] = arg('size', '1366x768').split('x').map(Number), OUT = arg('out', '/tmp/bb1'), AT = arg('at', '150,400,900,1350,1900,2600,3100,3250,3400').split(',').map(Number);
(async()=>{ const {srv, port} = await L.serve(), b = await L.launch(), pg = await b.newPage({viewport: {width: W, height: H}, deviceScaleFactor: +arg('dpr', 1)}); pg.on('pageerror', e=> console.log('ERR', e)); pg.on('console', m=> /error|warn/.test(m.type()) && console.log(m.text()));
  await pg.goto(`http://127.0.0.1:${port}/version.json`); await pg.setContent(`<style>${fonts} ${css} html, body{margin:0; height:100%; background:#3f6b46;}</style>`); await pg.evaluate(()=> document.fonts.load("900 40px 'Baloo 2'")); await pg.addScriptTag({url: '/bramblewood-bosssplash.js'});
  for(const k of arg('boss', Object.keys(B).join(',')).split(',')){ const dir = `${OUT}/${k}-${W}${has('short') ? '-short' : ''}${has('plain') ? '-plain' : ''}${has('still') ? '-still' : ''}`; fs.mkdirSync(dir, {recursive: true});
    if(arg('bg')) await pg.evaluate(u=>{ document.body.style.background = `url(${u}) 0 0/100% 100%`; }, 'data:image/jpeg;base64,' + fs.readFileSync(arg('bg').replace('{k}', k).replace('{w}', W)).toString('base64'));
    await pg.evaluate(async o=>{ const im = async u=>{ const x = new Image(); x.src = u; await x.decode(); return x; }; window.S = BossSplash.play({art: await im(`/art/bossart/${o.k}.webp`), map: await im(`/art/bossart/${o.k}-map.webp`), look: o.look, name: o.name, kicker: 'Big boss', long: !o.short, plain: o.plain, still: o.still, hold: true, rate: devicePixelRatio}); }, {k, look: B[k][0], name: arg('name', B[k][1]), short: has('short'), plain: has('plain'), still: has('still')});
    const ms = has('short') ? 1500 : 3500, step = +arg('film', 0), times = step ? Array.from({length: Math.ceil((ms + 400) / step)}, (_, i)=> i * step) : AT;
    for(const t of times){ await pg.evaluate(t=> new Promise(r=>{ S.draw(t); requestAnimationFrame(()=> requestAnimationFrame(r)); }), t); await pg.screenshot({path: `${dir}/${String(t).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 90}); }
    console.log(k, 'shader', await pg.evaluate(()=>{ const s = S.shader; S.finish(); return s; })); }
  await b.close(); srv.close(); })();
