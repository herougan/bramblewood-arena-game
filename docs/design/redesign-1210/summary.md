# Overnight card redesign (2026-12-10): summary for the owner

Owner 00:23: "can you redesign, rebalance, reassign ALL the cards (and biomes if they need moving)?" / "Assign work till 6AM."

- **Where:** branch `redesign-1210`, a playable Vercel preview. Not on the live game until the owner reviews.
- **Basis:** SKDIST3 (his 119 picks → 79 distinct skills + Bounty; the map-by-map spread; the bolts; ELEM1). Those are still open calls (SKDIST3-1/2, ELEM1-1), so this is the redesign *if* he accepts them.

## What changed
| Step | What | Report |
|---|---|---|
| RD0 | Worklist for Maps 0-40: 477 cards + 24 new-needed (keep 339, retune 12, owner-flag 18, redesign 71, move 28, move + redesign 9). No biome moves: his 12-08 sheet already matches. | plan.md, worklist.tsv |
| RD1 | Maps 0-10: 20 redesigns, 4 owner-card retunes (numbers only), 2 moves; new **Skylark** (2) and **Roe Deer** (9). Fire Salamander → Poison Barbs + Regenerate (fire starts on 20). | rd1-report.md |
| RD2 | Maps 11-20: 21 redesigns. Carriers: Keen Sense 12, Spawn 13, Stun 15, Empower 16, Rage 20. New **Grass Tick** (16), **Burrowing Owl** (16), **Sand Cat** (19). Expose / Intimidate / Daunt moved off-band. | rd2-report.md |
| RD34 | Maps 21-40: 26 redesigns, 9 carriers, 3 list additions. Maps that don't exist yet (29, 30, 34-36) are noted, not built. | rd34-report.md |
| RD5 | Balance: card power of the 71 changed / new cards in band 24 → **34** (weak 37 → 32, strong 10 → 5); 13 stat retunes; no price moved (Stealth and Foraging measure at their prices on the road). | rd5-report.md |
| RD6 | The worst road fights' enemy decks: 15 decks changed, 10 fights now in band or within 10 (e.g. 14-5 18 → 67 of 73, 14-8 24 → 60, 6-4 47 → 69.5). Still off: 2-4 Harvest Mice stays at 100% with any deck; 3-A-4 is walled by the Grotto bramble. | rd6-report.md |

Every card touched is inside the budget caps at Levels 1-10. Owner cards keep their skills (one stat cut: Red-backed Salamander).

## Road, Maps 0-20 (151 fights; in band / within 10 / beyond 20)
| | In band | Within 10 | Beyond 20 |
|---|---|---|---|
| Live tonight (rel1209) | 78 | 90 | 24 |
| After RD1 + RD2 (rdafter) | 76 | 91 | 20 |
| After RD5 (rd5) | 77 | 90 | 19 |
| **After RD6 (rd6)** | **83** | **98** | **5** |

The redesign holds the road. RD6's deck swaps take it from 19 fights more than 20 points off to 5.

## Owner calls this raises
- **RD0-1:** Daunt has no SKDIST3 home.
- **RD0-2:** 18 of your early cards carry skills SKDIST3 premieres later. Kept as they are; your call.
- **RD0-3:** the map order. Your sheet's 24 and 28-40 differ from the game, and five maps are new.
- **No carrier yet**, because there's no engine rule or fitting card: Gorge, Echolocation, Sentinel, Omega (needs an Evolute Alpha on 38), Masonry (your Muskrat is the natural fit), Detonate 37, Web on 18.
- **Still weak with no budget room:**
  - Stealth cards (Roe Deer, Cuttlefish, Leafy Sea Dragon, Glasswing) look weak because card power plays 30-Health brambles; on the road, Stealth decks got harder.
  - Walls: Elder Willow, Bog Behemoth, Briarback.
- **Merge back to live:** say "ship the redesign". The live batch then takes `redesign-1210`, followed by a full test run.
