// 2026-12-09 (package MUSIC4): the listening page, <out>/index.html, one self-contained file: each clip an <audio> with an MP3 data URI (MP3 plays
// in every browser and passes the artifact review), the numbers from <out>/stats.json, and a drawing of what changed in a single note.
'use strict';
const fs = require('fs'), path = require('path');
const esc = s=> String(s).replace(/[&<>"']/g, c=> ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const pct = x=> (100*x).toFixed(1) + '%', kb = x=>{ const b = x*1024; return b >= 1e6 ? (b/1e6).toFixed(2) + ' MB' : Math.round(b/1000) + ' kB'; } /* stats are in KiB; shown in decimal units */, sec = x=> `${Math.floor(x/60)}:${String(Math.round(x % 60)).padStart(2, '0')}`;
const MOODS = {
  calm: {name: 'Camp', piece: 'Gymnopédie No. 1, Satie (1888)', today: 'The Songbook as it plays now: oscillator flute, harp and strings (MUSIC3’s softened voices).',
    warm: 'Soft upright piano on the sustain pedal, a flute that slides between slurred notes and opens into a late vibrato, strings in Gmaj9 / Dmaj9 swelling like a bow, harp and glockenspiel sparkles in a shimmer, tape wobble and faint crackle.',
    loop: 'The same piece rendered once, mastered (gentle compression, −16 LUFS) and cut as a seamless loop: what a pre-rendered track would sound like.'},
  fight: {name: 'Fight', piece: 'Symphony No. 40, Mozart (1788)', today: 'The Songbook as it plays now: oscillator strings over a pulse.',
    warm: 'Violas pulsing in spiccato with leaning beats, violins singing the theme with slurred sighs, horns swelling under the second time, timpani, a cymbal roll that peaks on the downbeat, harp glissandi.',
    loop: 'The same piece rendered once, mastered and cut as a seamless loop.'}};
function build(out, stats){
  const clip = (key, n, label, text, loop)=>{ const f = path.join(out, `${key}-${n}.mp3`), s = stats.moods[key][n];
    return `<li class="clip ${n === '2-warm' ? 'hero' : ''}"><div class="lab"><b>${esc(label)}</b><span>${sec(s.secs)}${loop ? ' · loops' : ''}</span></div><p>${esc(text)}</p>
      <audio controls preload="none"${loop ? ' loop' : ''} src="data:audio/mpeg;base64,${fs.readFileSync(f).toString('base64')}"></audio></li>`; };
  const sides = Object.keys(MOODS).filter(k=> stats.moods[k]).map(k=>{ const m = MOODS[k];
    return `<section class="side"><h2>${m.name}<small>${esc(m.piece)}</small></h2><ol>${clip(k, '1-today', 'Today', m.today)}${clip(k, '2-warm', 'Warm sampled (A)', m.warm)}${clip(k, '3-loop', 'Pre-rendered loop (B)', m.loop, true)}</ol></section>`; }).join('');
  const W = stats.weight, rows = Object.keys(MOODS).filter(k=> stats.moods[k]).map(k=>{ const s = stats.moods[k];
    return `<tr><td>${MOODS[k].name}</td><td class="n">${pct(s.todayBright.a2)}</td><td class="n">${pct(s.aBright.a2)}</td><td class="n">${pct(s.bBright.a2)}</td><td class="n">${kb(W.perMood[k])}</td><td class="n">${kb(s['3-loop'].opusKB/s['3-loop'].secs*60)}/min</td></tr>`; }).join('');
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Bramblewood music: warmer</title>
<meta name="claude:search" content="A listening page comparing a card game's current synthesized background music with a warmer version played by real orchestral samples. Each mood, a calm camp theme and a fight theme, has three clips to play: today, the warm sampled version, and a pre-rendered loop. A small drawing shows how a single note now starts, swells, glides and fades, and a table gives brightness, download size and file size per minute.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&family=Nunito:wght@400;600;700&display=swap" rel="stylesheet">
<style>
/* VOICE: a quiet liner note for two pieces of game music; IDEA: a record's two sides, Camp and Fight, each with its three takes
   PICTURE: the takes themselves (the players) and one drawn note, before and after; COLOUR and TYPE: bramble plum on warm white, moss as support,
   the game's own Baloo 2 and Nunito; LAYOUT: title, the two sides side by side (stacked on a phone), the note, the numbers, the choice */
:root{color-scheme:light dark;--bg:light-dark(#fbf8f4,#161014);--card:light-dark(#fff,#21181d);--ink:light-dark(#25171d,#f2e9e4);--soft:light-dark(#6e5a62,#b9a7ae);--plum:light-dark(#8a2a46,#e58aa3);--moss:light-dark(#4d6a37,#9cc27c);--line:light-dark(#eadfd9,#3a2c33)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Nunito,system-ui,sans-serif;overflow-x:clip}
h1,h2{font-family:"Baloo 2",Nunito,sans-serif;line-height:1.05;text-wrap:balance;margin:0}.scroll{overflow-x:auto}.band{padding:clamp(24px,4vw,56px) max(5vw,16px);max-width:1240px;margin:0 auto}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
</style></head><body>
<style>.top h1{font-size:clamp(32px,5vw,48px);font-weight:800}.top p{max-width:68ch;color:var(--soft);margin:.6em 0 0}.top b{color:var(--ink)}</style>
<header class="band top"><h1>Bramblewood music, warmer</h1>
<p><b>The same two tunes, played three ways.</b> Listen for how each note <b>starts</b> (no blare), <b>swells</b>, <b>glides</b> into the next and leaves a <b>sparkle</b> in the reverb. Every clip is matched to the same loudness (−16 LUFS), so the louder one never wins by volume.</p></header>
<style>.sides{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr));gap:clamp(16px,3vw,32px);padding-top:0}
.side h2{font-size:32px;font-weight:800;color:var(--plum);display:flex;flex-wrap:wrap;align-items:baseline;gap:.2em .6em}.side h2 small{font:600 16px Nunito,sans-serif;color:var(--soft)}
.side ol{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:12px}.clip{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 16px}
.clip.hero{border-color:var(--plum);box-shadow:0 1px 0 var(--line),0 8px 24px -16px var(--plum)}.lab{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
.lab b{font-size:17px}.lab span{color:var(--soft);font-size:14px;white-space:nowrap}.clip p{margin:.3em 0 .7em;color:var(--soft);font-size:15px}.clip audio{width:100%;height:44px}</style>
<main class="band sides">${sides}</main>
<style>.note{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:clamp(16px,3vw,40px);align-items:center}.note h2{font-size:32px;font-weight:800}
.note p{color:var(--soft);max-width:60ch}.fig{position:relative;min-height:300px}.fig>svg{position:absolute;inset:0;width:100%;height:100%}
@media(max-width:760px){.note{grid-template-columns:minmax(0,1fr)}}</style>
<section class="band note"><div><h2>What changed in one note</h2>
<p><b>Today</b> a note jumps to full volume, holds flat and stops: that is the “blare”. <b>Now</b> it rises on a soft curve (slower when played softly), swells with the phrase, slides from the note before when the line is slurred, opens into a vibrato only once it has settled, and fades into a reverb whose shimmer adds a faint octave above.</p>
<p>The players are real instruments: VS Chamber Orchestra Community Edition samples (CC0), played by a small Web Audio sampler written for the game, with seeded human timing, light swing, rubato and the sustain pedal.</p></div>
<div class="fig"><svg id="env" role="img" aria-label="Two note shapes: today a flat block; now a soft rise, a swell, a glide, a late vibrato and a reverb tail"></svg></div></section>
<style>.nums table{border-collapse:collapse;width:100%;font-size:15px}.nums th,.nums td{padding:8px 10px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}.nums .n{text-align:right;white-space:nowrap}
.nums th{font-weight:700;color:var(--soft)}.nums h2{font-size:32px;font-weight:800;margin-bottom:10px}.nums p{color:var(--soft);max-width:75ch;font-size:15px}</style>
<section class="band nums"><h2>The numbers</h2><div class="scroll"><table><thead><tr><th>Mood</th><th class="n">Brightness today</th><th class="n">Warm (A)</th><th class="n">Loop (B)</th><th class="n">A download</th><th class="n">B size</th></tr></thead><tbody>${rows}</tbody></table></div>
<p>Brightness is MUSIC3’s measure: the share of the sound above 2 kHz, weighted as the ear hears loudness. Real strings and winds carry their tone in that band, and today’s voices sit behind a lowpass with almost none, so A measures brighter while its notes no longer blare; the warm versions were darkened until they stopped sounding edgy. A downloads the samples once (${kb(W.allKB)} for both moods, Opus) plus ${kb(W.code.samplerKB + W.code.songsKB)} of code and plays any tune; B is ${kb(stats.moods.calm ? stats.moods.calm['3-loop'].opusKB/stats.moods.calm['3-loop'].secs*60 : 0)} a minute at 96 kbps, per track.</p></section>
<style>.pick ul{margin:8px 0 0;padding-left:1.2em;max-width:75ch}.pick li{margin:.35em 0}.pick h2{font-size:32px;font-weight:800}.pick small{display:block;margin-top:14px;color:var(--soft);font-size:14px}</style>
<section class="band pick"><h2>Your call</h2><ul>
<li><b>A, live in the game:</b> small, adaptive (tempo, layers and mood can follow the fight), every tune reuses the same instruments.</li>
<li><b>B, pre-rendered:</b> fixed and polished (mastered), but each track is its own download and cannot react.</li>
<li><b>Both:</b> B for the menu and camp, A for fights where the music should follow the action.</li></ul>
<small>Samples: VS Chamber Orchestra Community Edition (Versilian Studios, CC0 1.0). Music: Satie and Mozart, public domain. Made ${esc(stats.when.slice(0, 10))}.</small></section>
<script>{
const s = document.getElementById('env');
document.querySelectorAll('audio').forEach(a=> a.addEventListener('play', ()=> document.querySelectorAll('audio').forEach(b=>{ if(b !== a) b.pause(); })));
const draw = ()=>{ const W = s.clientWidth, H = s.clientHeight, cs = getComputedStyle(document.documentElement), plum = cs.getPropertyValue('--plum').trim() || '#8a2a46', soft = cs.getPropertyValue('--soft').trim() || '#6e5a62', moss = cs.getPropertyValue('--moss').trim() || '#4d6a37';
  const narrow = W < 520, pad = 14, row = (H - pad*3)/2, x0 = pad + (narrow ? 0 : 6), x1 = W - pad, L = x1 - x0, y = (top, v)=> top + row - v*(row - 30);
  const flat = top=> 'M' + [[0, 0], [0.02, 1], [0.62, 1], [0.625, 0], [1, 0]].map(([t, v])=> (x0 + t*L).toFixed(1) + ' ' + y(top, v).toFixed(1)).join(' L');
  const warm = top=>{ const p = []; for(let i = 0; i <= 240; i++){ const t = i/240; let v;
      if(t < 0.16) v = 0.86*(0.5 - 0.5*Math.cos(Math.PI*t/0.16)); else if(t < 0.62) v = 0.86 + 0.14*Math.sin(Math.PI*(t - 0.16)/0.46); else v = 0.86*Math.exp(-(t - 0.62)*7);
      if(t > 0.32 && t < 0.62) v += 0.035*Math.min(1, (t - 0.32)/0.1)*Math.sin((t - 0.32)*120); p.push((x0 + t*L).toFixed(1) + ' ' + y(top, Math.max(0, v)).toFixed(1)); } return 'M' + p.join(' L'); };
  const t1 = pad, t2 = pad*2 + row, lab = (x, yy, txt, c, anchor)=> '<text x="' + x + '" y="' + yy + '" fill="' + c + '" font-size="13" font-family="Nunito,sans-serif" text-anchor="' + (anchor || 'start') + '">' + txt + '</text>';
  let g = '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="none"/>';
  g += lab(x0, t1 + 14, 'Today', soft) + '<path d="' + flat(t1) + '" fill="none" stroke="' + soft + '" stroke-width="2.5" stroke-linejoin="round"/>';
  g += lab(x0, t2 + 14, 'Now', plum) + '<path d="' + warm(t2) + '" fill="none" stroke="' + plum + '" stroke-width="2.5" stroke-linejoin="round"/>';
  for(let i = 0; i < 26; i++){ const t = 0.64 + i*0.014, r = 1 + (i % 3); g += '<circle cx="' + (x0 + t*L).toFixed(1) + '" cy="' + (y(t2, 0.12 + 0.3*Math.exp(-i/7)) - (i % 4)*4).toFixed(1) + '" r="' + r + '" fill="' + moss + '" opacity="' + (0.85 - i*0.03).toFixed(2) + '"/>'; }
  if(!narrow){ g += lab(x0 + 0.17*L, y(t2, 0.5), 'soft rise', plum) + lab(x0 + 0.2*L, y(t2, 1.05) - 4, 'swell', plum) + lab(x0 + 0.38*L, y(t2, 0.7), 'late vibrato', plum) + lab(x0 + 0.7*L, y(t2, 0.6), 'shimmer tail', moss);
    g += lab(x0 + 0.04*L, y(t1, 1) + 18, 'blare', soft) + lab(x0 + 0.64*L, y(t1, 0.18), 'hard stop', soft); }
  s.innerHTML = g; };
const ro = new ResizeObserver(draw); ro.observe(s); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', draw);
}</script></body></html>`;
  fs.writeFileSync(path.join(out, 'index.html'), html);
  console.log(`wrote ${path.join(out, 'index.html')}: ${(fs.statSync(path.join(out, 'index.html')).size/1e6).toFixed(2)} MB`);
}
module.exports = {build};
if(require.main === module){ const out = process.argv[2] || '/home/claude/music4-out'; build(out, JSON.parse(fs.readFileSync(path.join(out, 'stats.json'), 'utf8'))); }
