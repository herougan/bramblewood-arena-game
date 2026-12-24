#!/usr/bin/env python3
"""SPREAD1 (2026-12-25): the spread chart as one PNG from docs/design/spread1-2026-12-25.json (tools/spread1/spread_2026_12_25.js --write).
Top: what is new on each of Maps 0-49 (counted skills, light skills, fields, RPG places), puzzles by kind, curiosities, free packs, bosses;
clumps outlined, the 5+ map stretches with no new place shaded. Bottom left: the Expedition's activity a round (rounds 1-20, the game's weights);
bottom right: how many runs meet each activity, the game vs the proposals.
  python3 tools/spread1/chart_png_2026_12_25.py [out.png]"""
import json, os, sys
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = json.load(open(os.path.join(ROOT, 'docs/design/spread1-2026-12-25.json'), encoding='utf-8'))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'docs/design/spread1-2026-12-25.png')
rows = D['newAt']
ns = [r['n'] for r in rows]
C = {'skill': '#7b4fc9', 'light': '#c9b3ee', 'field': '#2a9d8f', 'place': '#e07a1f', 'look': '#3a86ff', 'who': '#8d6e63', 'paths': '#06a77d', 'next': '#d62828', 'drill': '#495057'}
KN = {'look': 'Look closer', 'who': 'Who goes there?', 'paths': 'Paths', 'next': 'Next round', 'drill': 'Drill'}

fig = plt.figure(figsize=(16, 10.5), dpi=100)
gs = fig.add_gridspec(2, 2, height_ratios=[1.35, 1], width_ratios=[1.35, 1], hspace=0.42, wspace=0.16, left=0.05, right=0.985, top=0.86, bottom=0.11)
ax = fig.add_subplot(gs[0, :])
fig.suptitle('SPREAD1 (2026-12-25): where things first appear, Maps 0-49 and Expedition rounds 1-20', fontsize=15, fontweight='bold', y=0.985)

# shaded stretches with no new RPG place
for a, b in D['gaps']['places']:
    ax.add_patch(Rectangle((a - 0.5, 0), b - a + 1, 14, color='#f1f3f5', zorder=0))
    ax.text((a + b) / 2, 13.2, 'no new place %d-%d' % (a, b), ha='center', fontsize=8.5, color='#868e96')
bot = [0] * len(rows)
for key, col, lab in [('skills', C['skill'], 'new skills (counted)'), ('light', C['light'], 'new light skills'), ('fields', C['field'], 'new fields'), ('places', C['place'], 'new RPG places, side maps, dungeons')]:
    h = [len(r[key]) for r in rows]
    ax.bar(ns, h, bottom=bot, color=col, width=0.8, label=lab, zorder=2)
    bot = [x + y for x, y in zip(bot, h)]
clump = {c['n'] for c in D['clumps']}
for i, r in enumerate(rows):
    if r['n'] in clump:
        ax.add_patch(Rectangle((r['n'] - 0.45, 0), 0.9, bot[i], fill=False, ec='#c92a2a', lw=2.2, zorder=3))
        ax.text(r['n'], bot[i] + 0.25, str(bot[i]), ha='center', fontsize=8, color='#c92a2a', fontweight='bold')
# puzzles, curiosities, free packs, bosses as marker rows under the axis
for p in D['puzzles']:
    if p['side']:
        continue
    y = -1.1 if not any(q['n'] == p['n'] and not q['side'] and D['puzzles'].index(q) < D['puzzles'].index(p) for q in D['puzzles']) else -1.9
    ax.scatter([p['n']], [y], marker='s', s=46, color=C[p['kind']], zorder=4, clip_on=False)
for r in rows:
    for k in range(r['curiosities']):
        ax.scatter([r['n'] + (k - 0.5) * 0.3 * (r['curiosities'] > 1)], [-2.8], marker='o', s=16, color='#f59f00', zorder=4, clip_on=False)
    if r['freePack']:
        ax.scatter([r['n']], [-3.6], marker='D', s=22, color='#5c940d', zorder=4, clip_on=False)
    f = r['fights']
    if f.get('boss') or f.get('worldboss'):
        ax.scatter([r['n']], [-4.4], marker='*', s=70, color='#212529', zorder=4, clip_on=False)
for y, t in [(-1.5, 'puzzles'), (-2.8, 'curiosities'), (-3.6, 'free pack'), (-4.4, 'boss')]:
    ax.text(-1.2, y, t, ha='right', va='center', fontsize=8.5, color='#495057')
ax.set_xlim(-0.7, 49.7)
ax.set_ylim(-4.9, 14)
ax.set_xticks(ns)
ax.set_xticklabels([str(n) for n in ns], fontsize=8)
ax.set_yticks(range(0, 16, 2))
ax.axhline(0, color='#adb5bd', lw=0.8)
ax.set_ylabel('new things on the map')
ax.set_xlabel('Map (a side map counts at the map it opens on)', fontsize=9)
for s in ('top', 'right'):
    ax.spines[s].set_visible(False)
h1, l1 = ax.get_legend_handles_labels()
from matplotlib.lines import Line2D
h1 += [Line2D([], [], marker='s', ls='', color=C[k], label='puzzle: ' + KN[k]) for k in KN] + [Rectangle((0, 0), 1, 1, fill=False, ec='#c92a2a', lw=2, label='clump: 8+ new, 3+ places or 5+ skills')]
ax.legend(handles=h1, loc='lower center', ncol=5, fontsize=8.5, frameon=False, bbox_to_anchor=(0.5, 1.0))
note = 'Stretches of 5+ maps: no new place %s; no curiosity %s; no free pack %s. Skills of Maps 0-40 on no later list: %d.' % (
    ', '.join('%d-%d' % tuple(g) for g in D['gaps']['places']), ', '.join('%d-%d' % tuple(g) for g in D['gaps']['curiosities']),
    ', '.join('%d-%d' % tuple(g) for g in D['gaps']['freePacks']), len(D['gaps']['once']))
fig.text(0.5, 0.945, note, fontsize=10, color='#343a40', ha='center')

# Expedition: activity share a round (the game)
ex = D['expedition']
g = ex['variants'][0]
acts = list(g['meet'].keys())
AC = {'shop': '#e07a1f', 'forge': '#868e96', 'lab': '#3a86ff', 'altar': '#9c36b5', 'camp': '#f59f00', 'temple': '#2a9d8f'}
ax2 = fig.add_subplot(gs[1, 0])
bot = [0] * 20
for a in acts:
    h = [g['byRound'][i][a] for i in range(20)]
    ax2.bar(range(1, 21), h, bottom=bot, color=AC[a], width=0.8, label=a)
    bot = [x + y for x, y in zip(bot, h)]
for rr in ex['rounds']:
    if rr['newFamilies']:
        ax2.text(rr['r'], 102, '+%d skills' % rr['newFamilies'], ha='center', fontsize=8, color='#7b4fc9')
    if rr['boss']:
        ax2.text(rr['r'], -9, 'boss', ha='center', fontsize=8, color='#212529')
ax2.set_xlim(0.4, 20.6)
ax2.set_ylim(-12, 110)
ax2.set_xticks(range(1, 21))
ax2.set_ylabel('% of days')
mean = sum(int(k) * v for k, v in ex['lengths'].items())
ax2.set_title('Expedition: the activity after each round (%d days; a run gets %.1f on average)' % (D['days'][1] - D['days'][0] + 1, mean), fontsize=10.5)
ax2.legend(ncol=6, fontsize=8.5, loc='upper center', bbox_to_anchor=(0.5, -0.1), frameon=False)
for s in ('top', 'right'):
    ax2.spines[s].set_visible(False)

# Expedition: runs that meet each activity
ax3 = fig.add_subplot(gs[1, 1])
V = ex['variants']
w = 0.8 / len(V)
VC = ['#495057', '#adb5bd', '#74c0fc', '#4dabf7', '#2b8a3e']
for j, v in enumerate(V):
    ax3.bar([i + (j - (len(V) - 1) / 2) * w for i in range(len(acts))], [v['meet'][a] for a in acts], width=w, color=VC[j % len(VC)],
            label='%s (%.1f of 6, repeat %d%%)' % (v['id'], v['distinct'], round(v['repeat'])))
ax3.set_xticks(range(len(acts)))
ax3.set_xticklabels(acts)
ax3.set_ylim(0, 100)
ax3.set_ylabel('% of runs that meet it')
ax3.set_title('Runs that meet each activity: the game vs proposals (model)', fontsize=10.5)
ax3.legend(fontsize=8, loc='upper center', bbox_to_anchor=(0.5, -0.08), ncol=2, frameon=False)
for s in ('top', 'right'):
    ax3.spines[s].set_visible(False)
fig.savefig(OUT)
print('wrote', os.path.relpath(OUT, ROOT))
