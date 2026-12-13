#!/bin/bash
# 2026-12-13 (package SKMAP2-CARDS; copy of tools/skmap1/cardpow_2026_12_12.sh): card power (tools/card_balance.js, 100 games, the rarity bands) for a list of cards; the partial report is
# copied to docs/balance/skmap2/cardpow-<tag>.json and summarised. bash tools/skmap2/cardpow_2026_12_13.sh <tag> <id,id,...|plan.json>
set -e; cd "$(dirname "$0")/../.."
TAG=$1; IDS=$2
if [[ $IDS == *.json ]]; then IDS=$(python3 -c "
import json,sys; p=json.load(open('$IDS')); ids=list(p.get('cards',{}))
for v in p.get('lists',{}).values(): ids+=v.get('add',[])
ids+=[c['id'] for c in p.get('new',[])]
skip=set(p.get('powSkip',[])); print(','.join(dict.fromkeys(i for i in ids if i not in skip)))"); fi
node tools/card_balance.js 100 --workers=2 --only=$IDS 2>&1 | grep -v agent-proxy | tail -1
cp docs/balance/card-balance-partial.json docs/balance/skmap2/cardpow-$TAG.json
git checkout -q docs/balance/card-balance-partial.json 2>/dev/null || true
python3 - "$TAG" <<'PY'
import json,sys
d=json.load(open('docs/balance/skmap2/cardpow-%s.json'%sys.argv[1]))
for r in sorted(d['rows'], key=lambda r:r['verdict']):
    if r['verdict']!='ok': print(f"  {r['verdict']:6} {r['id']:26} {r['rarity']:9} {r['attack']}/{r['health']} win {r['winRate']} band {r['band']}")
import collections; print(' ', dict(collections.Counter(r['verdict'] for r in d['rows'])))
PY
