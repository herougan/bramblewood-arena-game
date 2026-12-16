#!/usr/bin/env python3
"""ART20 pilot run sheet (2026-12-16): 3 maps (forest mf Thistlewood, coast mb Pebble Beach, desert md The Singing Dunes) x 3 kinds x up to 10 variations.
Prints (or writes with --out) the run list the coordinator follows in the owner's Chrome once it is reachable: one row per generation job with its prompt,
the file name each picked variation is saved under, and the credit count. Reads tools/art/art20_prompts.json. Generation is the owner's NightCafe session
(his credits, 0.75 a picture); nothing here buys or logs in.
    python3 tools/art/art20_pilot.py [--variations 10] [--out docs/art/art20-pilot-runsheet.md]
"""
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PILOT = [('mf', 'forest'), ('mb', 'coast'), ('md', 'desert')]
KINDS = [('map', 'map backdrop', '256x144 (generate 16:9 or square and crop the middle band)'), ('floor', 'battle floor', '256x256 (square, wide band shows)'), ('bg', 'battlefield background', '128x128 (square)')]
def main():
    a = sys.argv[1:]; n = int(a[a.index('--variations') + 1]) if '--variations' in a else 10
    P = json.load(open(os.path.join(ROOT, 'tools/art/art20_prompts.json'), encoding='utf-8'))
    L = ['# ART20 pilot run sheet', '', f'3 maps x 3 kinds x {n} variations = {3 * 3 * n} pictures = **{3 * 3 * n * 0.75:.1f} NightCafe credits** (his credits, 0.75 a picture). Stop and tell the coordinator if the site shows a price, a plan prompt or a lower credit count than this.', '',
         '## Before you start (needs the owner\'s Chrome)', '', '1. `list_connected_browsers`; if the owner\'s Chrome is offline, stop: do not use another browser or account.', '2. Open NightCafe in a new tab. Already signed in (the owner\'s session) or stop. Close popups. Never vote, claim a streak, buy, or change a plan.',
         '3. Pick the default (free-with-credits) model; never a PRO model or a LoRA. Aspect: square for floor and background, 16:9 for map. Number of images: the biggest batch the credits allow, up to ' + str(n) + '.', '4. Paste the prompt exactly, then run.', '5. After each job: download the best-looking variations into `art/staging/art20/raw/<id>-<kind>-<NN>.png`, then close the tab. Write the job line in docs/design/art20-log-2026-12-16.md and commit.', '',
         '## Jobs', '', '| # | map | kind | target size | variations | files |', '|---|---|---|---|---|---|']
    j = 0
    for mid, label in PILOT:
        for k, kn, size in KINDS:
            j += 1; L.append(f'| {j} | {mid} ({label}) | {kn} | {size} | {n} | art/staging/art20/raw/{mid}-{k}-01..{n:02d}.png |')
    L += ['', '## Prompts', '']
    for mid, label in PILOT:
        for k, kn, size in KINDS:
            L += [f'### {mid} {kn}', '', '```', P[mid]['prompts'][k], '```', '']
    L += ['## After generation (no browser needed)', '', '1. Finish each pick with the skill steps: map -> 256x144, floor -> 256 (box to 128, 64 colours, x2), background -> 128.', '2. QA: `python3 tools/art/qa.py --type map|battlefield <files> --sheet art/staging/art20/qa-<kind>.png`.', '3. One contact sheet per map (10 variations x 3 kinds) for the owner; he picks before the full run (the other 50 maps).', '4. Record the picked variant and prompt in docs/art/art20-briefs.md.']
    out = '\n'.join(L)
    if '--out' in a: open(os.path.join(ROOT, a[a.index('--out') + 1]), 'w', encoding='utf-8').write(out + '\n'); print('wrote', a[a.index('--out') + 1])
    else: print(out)
main()
