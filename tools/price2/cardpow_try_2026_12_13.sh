#!/usr/bin/env bash
# 2026-12-13 (package PRICE2): card power (tools/card_balance.js, v2, the rarity bands) of what-if stat lines, cards.json restored after.
#   [CP_SEED=K] bash tools/price2/cardpow_try_2026_12_13.sh <games> <tag> id=A/H [id=A/H ...]   -> docs/balance/price2b/cardpow-<tag>.json (CP_SEED: a fresh seed, default 2211)
set -u
cd "$(dirname "$0")/../.." || exit 1
games=$1 tag=$2; shift 2
cp canonical/cards.json /tmp/price2-cards-backup.json
trap 'cp /tmp/price2-cards-backup.json canonical/cards.json' EXIT
ids=$(node -e '
const fs=require("fs"), C=JSON.parse(fs.readFileSync("canonical/cards.json","utf8")), ids=[];
for(const t of process.argv.slice(1)){ const [id,s]=t.split("="), c=C.find(x=>x.id===id); if(!c) throw new Error("no card "+id);
  if(s){ const [a,h]=s.split("/").map(Number); c.attack=a; c.health=h; } ids.push(id); }
fs.writeFileSync("canonical/cards.json", JSON.stringify(C, null, 1)+"\n"); console.log(ids.join(","));' "$@") || exit 1
bash tools/pipeline/locked.sh node tools/card_balance.js "$games" --workers=2 --only="$ids" ${CP_SEED:+--seed=$CP_SEED} 2>&1 | tail -2
mkdir -p docs/balance/price2b && cp docs/balance/card-balance-partial.json "docs/balance/price2b/cardpow-$tag.json"
node -e 'const r=require(process.argv[1]); (r.cards||r.rows||[]).forEach(x=>console.log(`${x.id} ${x.attack}/${x.health} win ${x.winRate} adv ${x.advRate} ${x.verdict} band ${x.band} played ${x.played}/${x.games}`));' "$PWD/docs/balance/price2b/cardpow-$tag.json"
