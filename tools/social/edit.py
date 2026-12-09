#!/usr/bin/env python3
"""Cut one social post from a capture (2026-12-09, package SOCIAL1; owner 12-09 08:18: tiktoks and instagrams of the game, tutorials and secrets).

    python3 tools/social/edit.py docs/social/posts/p01-first-fight.json                 # capture (if missing), cut, cover, copy, checks
    python3 tools/social/edit.py SPEC --recapture                                       # record the scene again first
    python3 tools/social/edit.py SPEC --review                                          # also stills of the hook, each caption, zoom and the end card

Reads the post spec (docs/social/posts/<id>.json: the copywriter's words and the editor's cut, format in docs/social/README.md) and the capture that
tools/social/capture.js wrote (raw.mp4 + marks.json). Writes to /home/claude/social1-out/<id>/ (never committed):
  <id>.mp4      H.264 + AAC, 1080x1920 (9:16), 30 fps, at most 30 s, under 50 MB, loudness -14 LUFS (or silent with a note)
  cover.png     the cover: a frame of the cut under the post's title (tools/social/cover.html via cover.js)
  captions.srt  the hook and every caption, on the cut's timeline
  copy.md       the TikTok and Instagram post copy (caption, hashtags, the music note)
  review/       with --review: the stills to look at before handing over
The cut: the spec's `cuts` (jump cuts, each with an optional speed), `zooms` (punch-ins: a hard cut to a tighter crop and back), the hook
(the first 1.5 s), captions burned in with the game's font (fonts/, converted to TTF for libass), then a 1-2 s end card with the CTA.
Every time in a spec is a capture mark ("play", "win+1.2", "coach-g-combat-0.3") or seconds on the capture's clock.
Safe area: captions and the hook stay out of the right 120 px and the bottom 320 px (TikTok's buttons and caption) and the top 180 px.
"""
import argparse, json, os, re, subprocess, sys, shutil

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT_ROOT = '/home/claude/social1-out'
W, H, FPS, MAX_SECS, MAX_MB = 1080, 1920, 30, 30.0, 50
SAFE = {'top': 180, 'right': 120, 'bottom': 320}
# brand (docs/social/brand.md; the game's tokens in arena_template.html): wood #2f2013, page ink #f5ecd6, accent ink #fff6e4, gold #e8c15c
FONTS = {'Bramble Caption': 'baloo-2-latin-800-normal.woff2', 'Bramble Body': 'nunito-latin-800-normal.woff2', 'Bramble Mark': 'medievalsharp-latin-400-normal.woff2'}
ASS_HEAD = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Hook,Bramble Caption,{hook_size},&H00E4F6FF,&H00E4F6FF,&H0013202F,&H99000000,0,0,0,0,100,100,0,0,1,12,6,5,110,150,0,1
Style: Cap,Bramble Caption,{cap_size},&H00E4F6FF,&H00E4F6FF,&H1C13202F,&H00000000,0,0,0,0,100,100,0,0,3,20,0,2,150,150,{cap_v},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
GOLD = r'{\c&H5CC1E8&}'

def run(cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, text=True, **kw)
    if r.returncode: sys.exit(f'failed: {" ".join(cmd[:6])} ...\n{r.stderr[-1500:]}')
    return r

def fonts_dir():
    """The three brand fonts as TTF with unique family names, so libass picks exactly that weight (cached)."""
    d = os.path.join(OUT_ROOT, '_fonts'); os.makedirs(d, exist_ok=True)
    from fontTools.ttLib import TTFont
    for fam, src in FONTS.items():
        dst = os.path.join(d, fam.replace(' ', '') + '.ttf')
        if os.path.exists(dst): continue
        f = TTFont(os.path.join(ROOT, 'fonts', src)); f.flavor = None
        for rec in f['name'].names:
            if rec.nameID in (1, 16): rec.string = fam
            elif rec.nameID in (2, 17): rec.string = 'Regular'
            elif rec.nameID == 4: rec.string = fam
            elif rec.nameID == 6: rec.string = fam.replace(' ', '')
        f.save(dst)
    return d

def when(expr, marks):
    """'win+1.2' / 'coach-g-combat-0.3' / 12.5 -> seconds on the capture's clock."""
    if isinstance(expr, (int, float)): return float(expr)
    m = re.match(r'^(.+?)([+-]\d+(?:\.\d+)?)?$', str(expr).strip())
    name, off = m.group(1), float(m.group(2) or 0)
    if name not in marks:
        try: return float(expr)
        except ValueError: sys.exit(f'unknown mark {name!r} (marks: {", ".join(marks)})')
    return marks[name] + off

def ass_time(t):
    t = max(0, t); h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f'{h}:{m:02d}:{s:05.2f}'

def srt_time(t):
    ms = int(round(max(0, t) * 1000)); return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'

def ass_text(s):
    """*word* -> gold; a newline -> a forced break."""
    s = s.replace('{', '(').replace('}', ')')
    s = re.sub(r'\*([^*]+)\*', lambda m: GOLD + m.group(1) + r'{\c}', s)
    return s.replace('\n', r'\N')

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('spec'); ap.add_argument('--recapture', action='store_true'); ap.add_argument('--review', action='store_true')
    ap.add_argument('--out'); a = ap.parse_args()
    spec = json.load(open(a.spec)); pid = spec['id']
    out = a.out or os.path.join(OUT_ROOT, pid); cap = os.path.join(out, 'cap'); os.makedirs(out, exist_ok=True)
    # 1. capture (Playwright, tools/social/capture.js)
    if a.recapture or not os.path.exists(os.path.join(cap, 'marks.json')):
        c = spec.get('capture', {})
        r = subprocess.run(['node', os.path.join(ROOT, 'tools/social/capture.js'), '--scene', spec['scene'], '--seed', str(c.get('seed', 7)), '--max', str(c.get('maxSec', 40)), '--out', cap])
        if r.returncode: sys.exit('capture failed')
    meta = json.load(open(os.path.join(cap, 'marks.json'))); marks = dict(meta['marks']); marks['begin'] = 0.0; marks['finish'] = meta['duration']
    # 2. the cut's timeline: source [a, b] at speed s -> output [o, o + (b - a) / s]
    cuts, o = [], 0.0
    for c in spec['cuts']:
        s0, s1, sp = when(c['from'], marks), min(when(c['to'], marks), meta['duration']), float(c.get('speed', 1))
        if s1 <= s0: sys.exit(f'empty cut {c}')
        cuts.append((s0, s1, sp, o)); o += (s1 - s0) / sp
    body = o; end_secs = float(spec.get('end', {}).get('secs', 1.5)); total = body + end_secs
    # flex cuts (idle stretches: the CPU thinking, a slow capture on a busy machine) speed up together, up to 3x, until the post fits
    flex = [i for i, c in enumerate(spec['cuts']) if c.get('flex')]
    if total > MAX_SECS and flex:
        fixed = sum((s1 - s0) / sp for i, (s0, s1, sp, _) in enumerate(cuts) if i not in flex); room = MAX_SECS - 0.1 - end_secs - fixed
        raw = sum(s1 - s0 for i, (s0, s1, sp, _) in enumerate(cuts) if i in flex); k = raw / room if room > 0 else 99
        if k <= 3:
            o, new = 0.0, []
            for i, (s0, s1, sp, _) in enumerate(cuts):
                sp = max(sp, k) if i in flex else sp; new.append((s0, s1, sp, o)); o += (s1 - s0) / sp
            cuts, body = new, o; total = body + end_secs; print(f'  flex cuts at {k:.2f}x to fit {MAX_SECS:.0f} s')
    if total > MAX_SECS + 1e-6: sys.exit(f'too long: {body:.2f} s cut + {end_secs} s end card = {total:.2f} s (max {MAX_SECS}); tighten the cuts')
    def to_out(t):
        for s0, s1, sp, oo in cuts:
            if s0 - 1e-6 <= t <= s1 + 1e-6: return oo + (t - s0) / sp
        return None
    # 3. ASS (hook + captions) and SRT on the output timeline
    hook = spec['hook']; hook_secs = float(hook.get('secs', 1.5))
    ev, srt = [], []
    # the hook: centred on the frame by default (y 780: the board's empty middle in most opening shots), or at the top
    hy = {'top': 420, 'mid': 780, 'low': 1180}.get(hook.get('pos', 'mid'), 780)
    ev.append(f'Dialogue: 1,{ass_time(0)},{ass_time(hook_secs)},Hook,,0,0,0,,{{\\pos(540,{hy})\\fad(0,120)\\fscx72\\fscy72\\t(0,160,\\fscx100\\fscy100)}}{ass_text(hook["text"])}')
    srt.append((0, hook_secs, hook['text'].replace('*', '')))
    for cp in spec.get('captions', []):
        t0 = to_out(when(cp['at'], marks))
        if t0 is None: sys.exit(f'caption {cp["text"]!r} starts outside every cut')
        t1 = min(t0 + float(cp.get('dur', 2.0)), body)
        if t0 < hook_secs - 0.01: print(f'  note: caption {cp["text"][:30]!r} overlaps the hook')
        # pos: low (default: bottom edge at 1480, over the player's HUD row), top (under TikTok's top bar), mid (the frame's centre)
        tag = {'top': r'\an8\pos(540,300)', 'mid': r'\an5\pos(540,960)'}.get(cp.get('pos', 'low'), '')
        ev.append(f'Dialogue: 0,{ass_time(t0)},{ass_time(t1)},Cap,,0,0,0,,{{\\fad(80,80){tag}}}{ass_text(cp["text"])}')
        srt.append((t0, t1, cp['text'].replace('*', '')))
    sty = spec.get('style', {})
    # sizes are libass Fontsize; Baloo 2's tall line box makes its cap height 0.41 of that: 124 -> 51 px caps, 190 -> 78 px (phone-readable)
    head = ASS_HEAD.format(hook_size=sty.get('hookSize', 190), cap_size=sty.get('capSize', 124), cap_v=max(SAFE['bottom'] + 60, sty.get('capBottom', 440)))
    ass = os.path.join(out, 'post.ass'); open(ass, 'w').write(head + '\n'.join(ev) + '\n')
    srt.sort(key=lambda x: x[0])
    open(os.path.join(out, 'captions.srt'), 'w').write(''.join(f'{i + 1}\n{srt_time(t0)} --> {srt_time(t1)}\n{txt}\n\n' for i, (t0, t1, txt) in enumerate(srt)))
    # 4. end card and cover (tools/social/cover.js renders tools/social/cover.html)
    def still(t, path, z=None):  # z: {scale, cx, cy}, a punch-in on the still (the cover's background)
        vf = []
        if z:
            sc = float(z.get('scale', 1.3)); cw, ch = int(W / sc) // 2 * 2, int(H / sc) // 2 * 2
            x = int(min(max(z.get('cx', .5) * W - cw / 2, 0), W - cw)); y = int(min(max(z.get('cy', .5) * H - ch / 2, 0), H - ch))
            vf = ['-vf', f'crop={cw}:{ch}:{x}:{y},scale={W}:{H}:flags=lanczos']
        run(['ffmpeg', '-y', '-v', 'error', '-ss', f'{max(0, t):.3f}', '-i', os.path.join(cap, 'raw.mp4'), *vf, '-frames:v', '1', path])
    endspec = dict(kind='end', **{k: v for k, v in spec.get('end', {}).items() if k != 'secs'})
    still(when(spec.get('end', {}).get('bgAt', 'finish-0.2'), marks), os.path.join(out, '_endbg.png'))
    run(['node', os.path.join(ROOT, 'tools/social/cover.js'), '--spec', json.dumps(endspec), '--bg', os.path.join(out, '_endbg.png'), '--out', os.path.join(out, 'endcard.png')])
    cv = dict(spec['cover']); still(when(cv.pop('frame', 'finish-0.2'), marks), os.path.join(out, '_coverbg.png'), cv.pop('zoom', None))
    run(['node', os.path.join(ROOT, 'tools/social/cover.js'), '--spec', json.dumps(dict(kind='cover', **cv)), '--bg', os.path.join(out, '_coverbg.png'), '--out', os.path.join(out, 'cover.png')])
    # 5. music: the game's own (tools/social/music.js) or silence with a note
    mu = spec.get('music'); wav = None
    if mu and mu.get('piece'):
        wav = os.path.join(out, 'music.wav')
        run(['node', os.path.join(ROOT, 'tools/social/music.js'), '--piece', mu['piece'], '--from', str(mu.get('from', 0)), '--secs', f'{total + 0.5:.2f}', '--out', wav])
    # 6. one ffmpeg graph: punch-ins on the source clock, the cuts, the end card, captions, audio
    fd = fonts_dir(); fg = []; src = '[0:v]'
    for i, z in enumerate(spec.get('zooms', [])):
        z0 = when(z['at'], marks); z1 = when(z['to'], marks) if 'to' in z else z0 + float(z.get('dur', 2.0)); sc = float(z.get('scale', 1.4))
        cw, ch = int(W / sc) // 2 * 2, int(H / sc) // 2 * 2
        x = int(min(max(z.get('cx', 0.5) * W - cw / 2, 0), W - cw)); y = int(min(max(z.get('cy', 0.5) * H - ch / 2, 0), H - ch))
        fg.append(f'{src}split[zs{i}][zb{i}];[zb{i}]crop={cw}:{ch}:{x}:{y},scale={W}:{H}:flags=lanczos[zc{i}];[zs{i}][zc{i}]overlay=enable=\'between(t,{z0:.3f},{z1:.3f})\'[zo{i}]')
        src = f'[zo{i}]'
    n = len(cuts)
    fg.append(f'{src}split={n}' + ''.join(f'[c{i}]' for i in range(n)) if n > 1 else f'{src}null[c0]')
    for i, (s0, s1, sp, _) in enumerate(cuts):
        fg.append(f'[c{i}]trim=start={s0:.3f}:end={s1:.3f},setpts=(PTS-STARTPTS)/{sp},fps={FPS},format=yuv420p[v{i}]')
    fg.append(f'[1:v]scale={W}:{H},setsar=1,fps={FPS},format=yuv420p,fade=in:st=0:d=0.18[vend]')
    fg.append(''.join(f'[v{i}]' for i in range(n)) + f'[vend]concat=n={n + 1}:v=1:a=0[vcat]')
    assp = ass.replace('\\', '/').replace(':', r'\:'); fdp = fd.replace(':', r'\:')
    fg.append(f"[vcat]subtitles='{assp}':fontsdir='{fdp}'[vout]")
    inputs = ['-i', os.path.join(cap, 'raw.mp4'), '-loop', '1', '-framerate', str(FPS), '-t', f'{end_secs:.3f}', '-i', os.path.join(out, 'endcard.png')]
    if wav:
        inputs += ['-i', wav]
        gain = float(mu.get('gainDb', 0))
        fg.append(f'[2:a]atrim=0:{total:.3f},asetpts=PTS-STARTPTS,volume={gain}dB,afade=in:st=0:d=0.15,afade=out:st={max(0, total - 1.2):.3f}:d=1.2,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,aformat=channel_layouts=stereo[aout]')
    else:
        inputs += ['-f', 'lavfi', '-t', f'{total:.3f}', '-i', 'anullsrc=r=48000:cl=stereo']
        fg.append('[2:a]anull[aout]')
    mp4 = os.path.join(out, f'{pid}.mp4')
    run(['ffmpeg', '-y', '-v', 'error', *inputs, '-filter_complex', ';'.join(fg), '-map', '[vout]', '-map', '[aout]', '-t', f'{total:.3f}',
         '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-profile:v', 'high', '-level', '4.1', '-pix_fmt', 'yuv420p', '-r', str(FPS),
         '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-movflags', '+faststart', '-threads', '2', mp4])
    # 7. post copy
    cp = spec.get('copy', {}); note = (mu or {}).get('note') or ('the game\'s own "' + mu['piece'] + '" theme (tools/social/music.js); a trending sound can replace it in the app.' if wav else 'silent track: add a trending sound in the app before posting.')
    md = [f'# {pid}: post copy', '', f'Video: `{pid}.mp4` ({total:.1f} s) · cover: `cover.png` · captions: `captions.srt`', f'Audio: {note}', '']
    for plat, label in (('tiktok', 'TikTok'), ('instagram', 'Instagram Reels')):
        p = cp.get(plat, {}); md += [f'## {label}', '', p.get('caption', ''), '', ' '.join(p.get('hashtags', [])), '']
        if p.get('notes'): md += [f'_{p["notes"]}_', '']
    open(os.path.join(out, 'copy.md'), 'w').write('\n'.join(md))
    # 8. checks: length, size, format, loudness
    pr = json.loads(run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration,size:stream=codec_name,width,height,r_frame_rate', '-of', 'json', mp4]).stdout)
    dur, mb = float(pr['format']['duration']), int(pr['format']['size']) / 1e6
    vs = [s for s in pr['streams'] if s.get('width')][0]
    lufs = 'silent'
    if wav:
        e = run(['ffmpeg', '-hide_banner', '-i', mp4, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-']).stderr
        m = re.findall(r'I:\s+(-?\d+\.\d) LUFS', e); lufs = (m[-1] + ' LUFS') if m else '?'
    ok = dur <= MAX_SECS + 0.05 and mb < MAX_MB and vs['codec_name'] == 'h264' and (vs['width'], vs['height']) == (W, H)
    print(f'{"OK" if ok else "CHECK FAILED"}: {mp4}  {dur:.2f} s, {mb:.1f} MB, {vs["codec_name"]} {vs["width"]}x{vs["height"]} @ {vs["r_frame_rate"]}, audio {lufs}')
    # 9. review stills: the hook, each caption's middle, each zoom's middle, the end card
    if a.review:
        rv = os.path.join(out, 'review'); shutil.rmtree(rv, ignore_errors=True); os.makedirs(rv)
        pts = [('hook', min(0.8, hook_secs - 0.2))] + [(f'cap{i + 1}', (t0 + t1) / 2) for i, (t0, t1, _) in enumerate(srt[1:])]
        zmid = lambda z: (when(z['at'], marks) + (when(z['to'], marks) if 'to' in z else when(z['at'], marks) + float(z.get('dur', 2)))) / 2
        pts += [(f'zoom{i + 1}', to_out(zmid(z))) for i, z in enumerate(spec.get('zooms', []))] + [('end', body + end_secs / 2)]
        for name, t in pts:
            if t is not None: run(['ffmpeg', '-y', '-v', 'error', '-ss', f'{t:.3f}', '-i', mp4, '-frames:v', '1', os.path.join(rv, f'{name}.png')])
        print('review stills:', rv)
    return 0 if ok else 1

if __name__ == '__main__':
    sys.exit(main())
