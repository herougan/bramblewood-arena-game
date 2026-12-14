#!/usr/bin/env python3
# 2026-12-14 (package BALROAD3, re-tune Maps 0-20 after SKPREM1 and the rebuilt Map reference decks; lever (a): a fight's field choice from its
# own map's pool). Moves fields between the fights of a map in docs/design/field3-2026-12-01.json (the one source), then tools/field3_apply.py
# writes canonical/map-fields.json. Pools, the fields' own numbers and the bosses are unchanged; no two fights in a row on one set (tests/field3),
# each tile field in 3+ fights (tests/tiles1-fields20), 9-2 without Darkness, 3-4 keeps its Tide-spout. Numbers: win % (target), 200 games,
# tune seeds 7300 -> fresh seeds 5100 (/home/claude/balroad3-work probe.js / sweep.sh); docs/design/balroad3-log-2026-12-14.md. Safe to run twice.
import json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'docs/design/field3-2026-12-01.json')

# map number -> {node key: fields}   (fight code: was -> before / after on 7300; 5100 before -> after (target))
FIGHTS = {
    '0': {'0-3': ['rain', 'timberFair']},              # 0-3: misty+timberFair; 68 -> 55; 67.5 -> 61 (60)
    '3': {'2-4': ['midsummer', 'tideSpout']},          # 3-4: tide+tideSpout; 40.5 -> 69; 41 -> 70.5 (60)
    '4': {'2-A-3': ['thunderstorm'],                   # 4-3 Beaver Dam: fog; 94 -> 77; 94.5 -> 70.5 (78)
          '2-A-4': ['fog', 'stillWater'],              # 4-4 Pike Shallows: stillWater+rain; 69.5 -> 74; 65.5 -> 70.5 (72)
          '2-A-6': ['rain', 'thunderstorm']},          # 4-6 The Lodge: stillWater+fog; 74.5 -> 53; 78.5 -> 54 (60) (stillWater+thunderstorm is the boss 4-7's set)
    '7': {'6-7': ['eyesInWater', 'fog']},              # 7-7: eyesInWater+tangledRoots; 39.5 -> 51; 45 -> 57.5 (60)
    '8': {'7-5': ['rain', 'sporeCloud']},              # 8-5: funkySpores+rain; 43 -> 59; 43 -> 55.5 (60)
    '9': {'8-4': ['dark', 'stalactites'],              # 9-4: dark+echoes; 96 -> 87; 93.5 -> 90 (75)
          '8-5': ['dark', 'echoes'],                   # 9-5: sulphurFumes+stalactites; 74 -> 50; 78 -> 49 (60)
          '8-7': ['stalactites', 'sulphurFumes']},     # 9-7 The Roost Above: stalactites+echoes; 78.5 -> 58; 76.5 -> 59.5 (60)
    '17': {'14-1': ['thunderstorm'],                   # 17-1 Zebra Stampede: windy; 94 -> 88.5; 94 -> 84.5 (90): frees Windy for 17-2
           '14-2': ['windy']},                         # 17-2 Hyena Chorus: heatwave; 76 -> 89.5; 67.5 -> 89 (85) (decision BALROAD1-2: the field reached it, leader kept)
    '18': {'14-A-3': ['undergrowth'],                  # 18-3: rain; 83.5 -> 69; 77 -> 65.5 (70)
           '14-A-4': ['highBranches', 'undergrowth']}, # 18-4 Drum Circle: highBranches+rain; 76.5 -> 65; 71 -> 57 (60)
    # 19-4 (heatwave+quicksand: 76.5 -> 67 fresh, t62) not taken: its Sand Veil boon needs the Sandstorm (tests/field4 4); the only other
    # Sandstorm pair, quicksand+sandstorm, repeats 19-3's set
}


def main():
    d = json.load(open(SRC, encoding='utf-8'))
    for num, fights in FIGHTS.items():
        m = d[num]
        for key, ids in fights.items():
            assert key in m['fights'], (num, key)
            assert all(x in m['pool'] for x in ids), (num, key, ids, m['pool'])
            m['fights'][key] = ids
    d['_meta']['balroad3'] = ('2026-12-14 (BALROAD3): fights of Maps 0, 3, 4, 7, 8, 9, 17, 18 take other fields of their own map\'s pool '
                              'toward the road curve after the rebuilt Map reference decks (tools/balroad3_fields_2026_12_14.py); pools, field numbers and bosses unchanged.')
    open(SRC, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
    subprocess.check_call([sys.executable, os.path.join(ROOT, 'tools/field3_apply.py')])


if __name__ == '__main__':
    main()
