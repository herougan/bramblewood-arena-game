#!/usr/bin/env python3
"""2027-01-01 (package SOUND3): each recorded take as shipped (decoded from the MP3, with its gain and the made sound left under it) against the made cue it stands on.
Nobody here can hear: these numbers find faults (a late onset, a clipped peak, a dull or a harsh take, a wrong level); the owner's ears choose. python3 tools/audio/compare_takes.py [--old /tmp/s3/old] [--json out]"""
import sys, json, os, math, numpy as np
sys.argv = [sys.argv[0]] + sys.argv[1:]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_bank as B
m = json.load(open(B.ROOT + '/canonical/sound-bank.json'))['takes']; x = B.load(B.OUT + '/' + m['file'], 44100); off = int(np.argmax(x[:int(.18 * 44100)])) - int(.05 * 44100); T = json.load(open(B.ROOT + '/tools/audio/takes.json'))['cues']; rows = []; bad = []
SWELL = ('wolfHowl', 'crowCaw', 'nightSwell', 'rainPatter', 'swarmBuzz', 'sea', 'fire', 'crackle', 'wind', 'cold', 'thunder') # SOUND5: a voice, weather and water open slowly by nature
def feat(y):
    pk = np.abs(y).max(); P = np.abs(np.fft.rfft(y, max(len(y), 8192))) ** 2; f = np.fft.rfftfreq(max(len(y), 8192), 1 / 44100); e = np.cumsum(y ** 2); act = y[:np.searchsorted(e, e[-1] * .98) + 1]
    return dict(centroid=round(float((P * f).sum() / P.sum())), crest=round(20 * math.log10(pk / math.sqrt((act ** 2).mean())), 1), onset=round(1000 * float(np.argmax(np.abs(y) > pk * .3)) / 44100, 1), peak=round(20 * math.log10(pk), 1), loud=round(20 * math.log10(B.loud(y, 44100)), 1), phone=round(20 * math.log10(B.loud(B.filt(y, 44100, 'highpass', 500), 44100) + 1e-9), 1), secs=round(len(y) / 44100, 2))
print('lead-in in this decoder: %.1f ms' % (off / 44.1)); print('%-15s %-34s | %s' % ('cue', 'before: bright crest onset peak loud phone s', 'after, each take'))
for cue, c in m['cues'].items():
    old = np.fromfile(B.OLD + '/' + T[cue]['was'] + '.f32', np.float32).astype(float); a = feat(old); aft = []
    for s, d in c['t']:
        y = x[off + int(s * 44100):off + int((s + d) * 44100)] * c['gain']; n = max(len(y), len(old) if c['syn'] else 0); z = np.zeros(n); z[:len(y)] += y
        if c['syn']: z[:len(old)] += old * c['syn']
        aft.append(feat(z)); q = aft[-1]
        if q['peak'] > -5: bad.append('%s peaks at %.1f dBFS' % (cue, q['peak']))
        if q['onset'] > (330 if cue in ('tapeRip', 'riffle', 'mapOpen') else 130 if cue in ('tideLap', 'bowDraw', 'growthSwell', 'healTone', 'readyChime', 'trigger', 'pitchChime', 'splash', 'flySwoop', 'pageTurn', 'rallyHorn', 'coinRegister', 'swiftZip', 'swipeTone', 'castleCollapse', 'claw', 'gold', 'munch', 'leaves', 'unlock', 'shellCrack', 'victory', 'chain') else 230 if cue[:5] == 'call_' or cue in SWELL else 60): bad.append('%s starts late: %.0f ms' % (cue, q['onset']))
    sp = max(q['loud'] for q in aft) - min(q['loud'] for q in aft)
    if sp > 4: bad.append('%s: its takes differ by %.1f dB' % (cue, sp))
    if np.mean([q['phone'] for q in aft]) < a['phone'] - 3: bad.append('%s: %.1f dB quieter on a small speaker (above 500 Hz)' % (cue, a['phone'] - np.mean([q['phone'] for q in aft])))
    f = lambda q: '%5d %4.1f %5.1f %5.1f %5.1f %5.1f %4.2f' % (q['centroid'], q['crest'], q['onset'], q['peak'], q['loud'], q['phone'], q['secs']); print('%-15s %s | %s' % (cue, f(a), ' | '.join(f(q) for q in aft))); rows.append(dict(cue=cue, before=a, after=aft))
print('\n'.join(['faults:'] + bad) if bad else 'no faults'); 
if B.arg('--json'): json.dump(rows, open(B.arg('--json'), 'w'), indent=1)
