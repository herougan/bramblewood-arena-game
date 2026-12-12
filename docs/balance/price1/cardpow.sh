#!/usr/bin/env bash
# PRICE1 (2026-12-13): card power (100 games, the rarity bands) of the re-fit cards, the four skills' carriers and SKMAP1-3's conflict list, in two chunks
cd /home/claude/rd-scratch || exit 1
for part in a b; do
  echo "== $(date +%H:%M) chunk $part"
  node tools/card_balance.js 100 --workers=2 --only=$(cat docs/balance/price1/cardpow-ids-$part.txt) 2>&1 | tail -2
  cp docs/balance/card-balance-partial.json docs/balance/price1/cardpow-$part.json
done
echo "== $(date +%H:%M) done"
