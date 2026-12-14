#!/usr/bin/env python3
# 2026-12-14 (package BALROAD2, re-tune Maps 0-20 after TILES1-FIELDS20; brief lever (a): a fight's field choice from its own map's pool).
# Moves fields between the fights of a map in docs/design/field3-2026-12-01.json (the one source), then tools/field3_apply.py writes
# canonical/map-fields.json. Pools, the fields' own numbers and the bosses are unchanged; each map keeps every pool field in play, its tile
# field in 3+ fights, and the tests' pinned fights. Numbers: win % vs the road target, 200 games, tune seeds 7300 / fresh seeds 5100
# (/home/claude/br2-scratch probe.js); the GitHub measure (seeds 9100) is in docs/design/balroad2-log-2026-12-14.md. Safe to run twice.
import json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'docs/design/field3-2026-12-01.json')

# map number -> {node key: fields}   (fight code: was -> win before / after on 7300 and 5100, target)
FIGHTS = {
    '2': {'1-A-3': ['cloudy'],                        # 2-3 Puddle Hop: rain; 84.5 / 82 -> 73 / 73.5 (70)
          '1-A-4': ['thunderstorm', 'rain']},         # 2-4 Harvest Mice: cloudy+rain; 100 / 100 -> 87.5 / 91.5 (60; still BALROAD1-2)
    '5': {'3-3': ['windy', 'fog'],                    # 5-3 Rockfall: windy+landslide15; 90 / 88 -> 80.5 / 78.5 (78)
          '3-5': ['windy', 'landslide15']},           # 5-5 Eagle Stoop: windy+fog (the two trade); 58 / 59.5 -> 64.5 / 58.5 (66)
    '7': {'6-2': ['eyesInWater']},                    # 7-2 Mire Ambush: tangledRoots; 67.5 / 64.5 -> 90 / 77 (85)
    '9': {'8-1': ['stalactites', 'echoes'],           # 9-1 Roost Flurry: dark+stalactites; 60 / 60 -> 83.5 / 80 (90): the Roost's bats rule the Dark
          '8-2': ['dark', 'stalactites'],             # 9-2 Glowworm Grotto: stalactites+echoes; 93.5 / 92.5 -> 85 / 89.5 (85)
          '8-6': ['dark', 'sulphurFumes'],            # 9-6 Glowworm Deep: echoes+sulphurFumes; 81 / 80.5 -> 67 / 57 (65)
          '8-7': ['stalactites', 'echoes']},          # 9-7 The Roost Above: dark+sulphurFumes; 8.5 / 8 -> 52 / 52 (60)
    '10': {'12-3': ['bishopPath', 'undergrowth']},    # 10-3 Warren Run: graspingBriars+rookRow; 88.5 / 88 -> 74 / 66.5 (68)
    '12': {'13-3': ['timberfall', 'timberFair'],      # 12-3 Antler Grove: fernThicket+timberFair; 63 / 70.5 -> 80 / 79.5 (80)
           '13-4': ['timberfall', 'fernThicket'],     # 12-4 Bear Wallow: timberfall+rain; 91 / 95.5 -> 84.5 / 84.5 (75)
           '13-5': ['timberfall', 'fog'],             # 12-5 Badger Setts: fernThicket+fog; 58 / 63.5 -> 71 / 72 (70)
           '13-6': ['fernThicket', 'rain'],           # 12-6 Grizzly Ridge: rain+timberFair; 83 / 89 -> 62 / 68 (65)
           '13-7': ['fog', 'timberFair']},            # 12-7 The King's Den: timberfall+fernThicket; 31.5 / 28.5 -> 56.5 / 61 (60)
    '13': {'9-3': ['mudFlats', 'mangroveRoots'],      # 13-3 Kingfisher Dive: tide+fog; 57.5 / 55 -> 70 / 67.5 (78)
           '9-4': ['tide', 'mangroveRoots'],          # 13-4 Root Curtains: mudFlats+mangroveRoots; 86.5 / 77.5 -> 78 / 74.5 (62)
           '9-6': ['tide', 'mangroveRoots']},         # 13-6 Drifting Shell: mudFlats+fog; 92 / 87.5 -> 77 / 75.5 (60)
    '15': {'10-2': ['tide'],                          # 15-2 Moray Ambush: thunderstorm; 99 / 99.5 -> 89 / 87.5 (85.7)
           '10-4': ['tide', 'thunderstorm'],          # 15-4 Riptide Channel: awash+tide; 81.5 / 83.5 -> 76 / 80.5 (77.1)
           '10-5': ['awash', 'tide']},                # 15-5 Current Split: tide+thunderstorm; 85 / 78.5 -> 79.5 / 74.5 (72.9)
    '16': {'15-5': ['tallGrass', 'windy']},           # 16-5 Charge of the Warhorses: windy+midsummer; 79.5 / 79 -> 67.5 / 70.5 (66)
    '17': {'14-1': ['windy'],                         # 17-1 Zebra Stampede: thunderstorm; 78 / 76.5 -> 90 / 84 (90)
           '14-5': ['heatwave', 'windy'],             # 17-5 Giraffe Vanguard: thunderstorm+heatwave; 45 / 48 -> 57.5 / 57 (70)
           '14-6': ['heatwave', 'thunderstorm']},     # 17-6 Serval Run: wildfire+windy; 51.5 / 60.5 -> 59 / 64 (65)
    '18': {'14-A-4': ['highBranches', 'rain']},       # 18-4 Drum Circle: highBranches+undergrowth; 43.5 / 47.5 -> 66 / 68.5 (60)
    '20': {'18-A-3': ['desertChill', 'quicksand'],    # 20-3 Dust Devils: desertChill+mirage; 82 / 78 -> 71.5 / 70.5 (71.4)
           '18-A-4': ['heatwave2', 'mirage'],         # 20-4 Meerkat Warrens: heatwave2+desertChill; 63 / 64 -> 73.5 / 74.5 (77.1)
           '18-A-7': ['desertChill', 'heatwave2'],    # 20-7 Oryx Crossing: desertChill+quicksand; 82.5 / 83 -> 64.5 / 67.5 (64.3)
           '18-A-8': ['desertChill', 'quicksand']},   # 20-8 The Dry Well: heatwave2+quicksand; 40 / 39.5 -> 61.5 / 57 (60)
}


def main():
    d = json.load(open(SRC, encoding='utf-8'))
    for num, fights in FIGHTS.items():
        m = d[num]
        for key, ids in fights.items():
            assert key in m['fights'], (num, key)
            assert all(x in m['pool'] for x in ids), (num, key, ids, m['pool'])
            m['fights'][key] = ids
    d['_meta']['balroad2'] = ('2026-12-14 (BALROAD2): 30 fights of Maps 2, 5, 7, 9, 10, 12, 13, 15-18, 20 take other fields of their own map\'s pool '
                              'toward the road curve (tools/balroad2_fields_2026_12_14.py); pools, field numbers and bosses unchanged.')
    open(SRC, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
    subprocess.check_call([sys.executable, os.path.join(ROOT, 'tools/field3_apply.py')])


if __name__ == '__main__':
    main()
