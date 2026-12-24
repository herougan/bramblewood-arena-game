# REF6: how strong are the 100 reference players' decks? (gd4, 2026-12-25)

Each map's 100 simulated players (seeds ref6-1 .. ref6-100, `docs/balance/ref6/ladder-100.json`), each deck against every road fight of its map (seeds 5300 + 37g): at least 16 games a deck, and players who share a deck share its games, so a deck plays 160 x the share of players holding it when that is more (every fight gets at least 160 games). A deck's **strength** = its mean win rate over the map's road fights. "True SD" takes the game noise out (16 games leave about ±13 points of noise per deck per fight). Made by `node tools/ref6/measure.js --tag gd4`.

## Variance in strength of the different decks

| Map | Name | mean | SD (true) | p10 – p90 | min – max | weakest fight (mean) | distinct decks |
|---|---|---|---|---|---|---|---|
| m1 (0) | Bramblewood Outskirts | 75.8 | 3.3 (2.8) | 71.7 – 77.8 | 71.7 – 81.3 | 0-4 (40.4) | 3 |
| mf (1) | Thistlewood | 67.5 | 4 (2.7) | 63.4 – 73.8 | 60 – 75 | 1-5 (2.4) | 14 |
| mb (2) | Pebble Beach | 72.7 | 2.7 (0) | 70 – 74.8 | 63.7 – 76.3 | 2-5 (43) | 18 |
| mg (2 side) | Smugglers' Grotto | 50.2 | 6.7 (4.9) | 40.5 – 58.3 | 37.5 – 65.6 | mg-c2 (19.9) | 60 |
| mq (3) | Clovermead | 74.2 | 4 (0) | 68.8 – 81.3 | 65 – 82.5 | 1-A-5 (46.8) | 27 |
| mp (4) | Lilypad Reach | 73.8 | 3.6 (0.7) | 70.3 – 80 | 67.9 – 80 | 2-A-7 (41.8) | 28 |
| mc (5) | Gannet Cliffs | 52.8 | 5.4 (3.2) | 45.5 – 58.9 | 36.6 – 69.6 | 3-7 (15.8) | 93 |
| mw (6) | Gatorback Swamp | 66 | 4.7 (1.8) | 59.8 – 70.6 | 50 – 75.9 | 5-6 (48.1) | 63 |
| ms (6 side) | The Sunken Grove | 77.8 | 6 (4.1) | 70.3 – 82.8 | 50 – 85.9 | 5-A-4 (38.9) | 85 |
| m8 (7) | Sable Swampmire | 79.6 | 2.2 (0) | 77.3 – 82 | 73.4 – 85.2 | 6-8 (54.9) | 35 |
| mu (8) | The Morel Hollow | 64.7 | 4 (0) | 59.4 – 69 | 56.3 – 76 | 7-6 (35.4) | 64 |
| mz (8 side) | The Mycelium Deep | 71.3 | 6.6 (4.6) | 62.5 – 78.9 | 53.8 – 90 | 7-A-5 (43.9) | 98 |
| m4 (9) | Caves & Alcoves | 68.1 | 6.1 (5) | 61.7 – 77.3 | 57.8 – 83.6 | 8-7 (19.2) | 89 |
| mn (9 side) | The Glimmer Depths | 77.5 | 6.6 (4.6) | 70.3 – 84.7 | 62.5 – 95.3 | 8-A-4 (49.9) | 92 |
| mh (10) | Briar Garden | 57 | 6.4 (4.8) | 48.2 – 65.2 | 41.1 – 75.9 | 12-7 (17.8) | 97 |
| mtg (11) | Windfall Orchard | 53.2 | 9.1 (8) | 40.2 – 63.5 | 31.3 – 70.5 | 25-7 (18.7) | 98 |
| mr (12) | Redwood Giants | 51.7 | 5.8 (4.3) | 43.8 – 57.9 | 31.3 – 59.4 | 13-8 (15.1) | 60 |
| mk (13) | Mangrove Shallows | 53.3 | 6.5 (4.8) | 45.5 – 62.6 | 39.3 – 69.6 | 9-7 (22.2) | 70 |
| m2 (14) | The Sea Grotto | 64.5 | 8.9 (7.7) | 55.1 – 74.1 | 28.1 – 78.1 | 4-5 (41.5) | 90 |
| m7 (15) | Coral Current | 80.2 | 3.9 (2.4) | 76.4 – 84.7 | 57.6 – 88.2 | 10-9 (49.4) | 83 |
| ml (16) | The Long Grass | 66.1 | 8.2 (7.3) | 54.4 – 75.1 | 43.8 – 80.4 | 15-7 (23.9) | 95 |
| m5 (17) | Savanna Reaches | 70.7 | 6.4 (5) | 61.7 – 78.1 | 55.5 – 84.4 | 14-8 (47.8) | 77 |
| my (18) | The Canopy | 74.8 | 6.6 (4.9) | 66.3 – 83.8 | 60 – 90 | 14-A-5 (46) | 86 |
| md (19) | The Singing Dunes | 81.6 | 5 (3.5) | 75 – 87.6 | 67.9 – 91.1 | 18-4 (64.5) | 85 |
| mpd (20) | The Pale Desert | 80.5 | 5.1 (4) | 73.6 – 87.5 | 66 – 90.3 | 18-A-9 (66.4) | 73 |

Median true SD 4.1 points; widest mtg 8, m2 7.7, ml 7.3.

## Main maps, per road fight

Mean over the 100 decks, p10 – p90 (game noise taken out), the road-curve target, the Map reference and Reference-2.

| Fight | kind | Ref 100 mean | p10 – p90 (est.) | target | Map ref | Ref-2 |
|---|---|---|---|---|---|---|
| 0-1 | skirmish | 100 | 100 – 100 | 90 (82–98) | 100 | 100 |
| 0-2 | skirmish | 87 | 82.7 – 88.3 | 75 (67–83) | 71.9 | 100 |
| 0-3 | skirmish | 75.9 | 66.1 – 80.2 | 60 (52–68) | 56.3 | 100 |
| 0-4 | skirmish | 40.4 | 40.4 – 40.4 | 45 (30–49) | 37.5 | 100 |
| 1-1 | skirmish | 96.7 | 96.7 – 96.7 | 90 (82–98) | 100 | 96.9 |
| 1-2 | skirmish | 74.3 | 74.3 – 74.3 | 80 (72–88) | 81.3 | 84.4 |
| 1-3 | skirmish | 88.9 | 88.9 – 88.9 | 85 (77–93) | 68.8 | 90.6 |
| 1-4 | skirmish | 75.3 | 75.3 – 75.3 | 80 (72–88) | 71.9 | 100 |
| 1-5 | elite | 2.4 | 2.4 – 2.4 | 40 (30–49) | 34.4 | 100 |
| 2-1 | skirmish | 86.2 | 86.2 – 86.2 | 90 (82–98) | 87.5 | 100 |
| 2-2 | skirmish | 81.8 | 75.9 – 85.5 | 80 (72–88) | 65.6 | 100 |
| 2-3 | skirmish | 94.9 | 94.9 – 94.9 | 70 (62–78) | 71.9 | 100 |
| 2-4 | skirmish | 57.6 | 57.6 – 57.6 | 60 (52–68) | 65.6 | 96.9 |
| 2-5 | elite | 43 | 43 – 43 | 40 (30–49) | 37.5 | 100 |
| 1-A-1 | skirmish | 96.7 | 92.9 – 98 | 90 (82–98) | 93.8 | 100 |
| 1-A-2 | skirmish | 91.4 | 91.4 – 91.4 | 80 (72–88) | 93.8 | 100 |
| 1-A-3 | skirmish | 65.2 | 65.2 – 65.2 | 70 (62–78) | 78.1 | 93.8 |
| 1-A-4 | skirmish | 71 | 71 – 71 | 60 (52–68) | 75 | 100 |
| 1-A-5 | elite | 46.8 | 46.8 – 46.8 | 40 (30–49) | 43.8 | 100 |
| 2-A-1 | skirmish | 91.4 | 91.4 – 91.4 | 90 (82–98) | 90.6 | 93.8 |
| 2-A-2 | skirmish | 91 | 91 – 91 | 84 (76–92) | 75 | 100 |
| 2-A-3 | skirmish | 81.1 | 81.1 – 81.1 | 78 (70–86) | 87.5 | 100 |
| 2-A-4 | skirmish | 76.6 | 76.6 – 76.6 | 72 (64–80) | 78.1 | 90.6 |
| 2-A-5 | elite | 69.8 | 69.8 – 69.8 | 66 (58–74) | 40.6 | 100 |
| 2-A-6 | elite | 64.9 | 64.9 – 64.9 | 60 (52–68) | 62.5 | 96.9 |
| 2-A-7 | elite | 41.8 | 41.8 – 41.8 | 40 (30–49) | 31.3 | 93.8 |
| 3-1 | skirmish | 74.8 | 74.8 – 74.8 | 90 (82–98) | 93.8 | 93.8 |
| 3-2 | skirmish | 71.8 | 71.8 – 71.8 | 84 (76–92) | 81.3 | 100 |
| 3-3 | skirmish | 68 | 68 – 68 | 78 (70–86) | 78.1 | 93.8 |
| 3-4 | skirmish | 44.9 | 44.9 – 44.9 | 72 (64–80) | 78.1 | 93.8 |
| 3-5 | elite | 46.6 | 39.7 – 53.5 | 66 (58–74) | 68.8 | 100 |
| 3-6 | elite | 47.3 | 46 – 48.4 | 60 (52–68) | 46.9 | 96.9 |
| 3-7 | boss | 15.8 | 15.8 – 15.8 | 40 (30–49) | 25 | 71.9 |
| 5-1 | skirmish | 86.8 | 86.8 – 86.8 | 90 (82–98) | 87.5 | 100 |
| 5-2 | skirmish | 76.7 | 76.7 – 76.7 | 84 (76–92) | 87.5 | 100 |
| 5-3 | skirmish | 60.6 | 57.5 – 63.2 | 78 (70–86) | 75 | 100 |
| 5-4 | skirmish | 61.3 | 61.3 – 61.3 | 72 (64–80) | 81.3 | 100 |
| 5-5 | elite | 68 | 66.5 – 69.6 | 66 (58–74) | 71.9 | 100 |
| 5-6 | elite | 48.1 | 48.1 – 48.1 | 60 (52–68) | 50 | 87.5 |
| 5-7 | miniboss | 60.9 | 60.9 – 60.9 | 40 (30–49) | 46.9 | 100 |
| 6-1 | skirmish | 93.2 | 93.2 – 93.2 | 90 (82–98) | 90.6 | 96.9 |
| 6-2 | skirmish | 90.7 | 90.7 – 90.7 | 85 (77–93) | 84.4 | 100 |
| 6-3 | skirmish | 95.7 | 95.7 – 95.7 | 80 (72–88) | 93.8 | 100 |
| 6-4 | skirmish | 67.4 | 67.4 – 67.4 | 75 (67–83) | 81.3 | 96.9 |
| 6-5 | elite | 83.3 | 83.3 – 83.3 | 70 (62–78) | 78.1 | 96.9 |
| 6-6 | elite | 77.3 | 77.3 – 77.3 | 65 (57–73) | 75 | 100 |
| 6-7 | elite | 74.1 | 74.1 – 74.1 | 60 (52–68) | 50 | 96.9 |
| 6-8 | miniboss | 54.9 | 37.1 – 79.4 | 40 (30–49) | 46.9 | 93.8 |
| 7-1 | skirmish | 73.7 | 72.9 – 74.6 | 90 (82–98) | 78.1 | 96.9 |
| 7-2 | skirmish | 69.9 | 69.9 – 69.9 | 82.5 (74.5–90.5) | 84.4 | 93.8 |
| 7-3 | skirmish | 79.3 | 79.3 – 79.3 | 75 (67–83) | 65.6 | 96.9 |
| 7-4 | skirmish | 58.3 | 58.3 – 58.3 | 67.5 (59.5–75.5) | 75 | 100 |
| 7-5 | elite | 71.8 | 66.5 – 80.2 | 60 (52–68) | 75 | 100 |
| 7-6 | miniboss | 35.4 | 35.4 – 35.4 | 40 (30–49) | 40.6 | 84.4 |
| 8-1 | skirmish | 88.3 | 88.3 – 88.3 | 90 (82–98) | 71.9 | 100 |
| 8-2 | skirmish | 85.2 | 85.2 – 85.2 | 85 (77–93) | 93.8 | 100 |
| 8-3 | skirmish | 90.6 | 86.2 – 95.1 | 80 (72–88) | 90.6 | 100 |
| 8-4 | skirmish | 78.1 | 78.1 – 78.1 | 75 (67–83) | 62.5 | 96.9 |
| 8-5 | skirmish | 63.6 | 60.5 – 66.4 | 70 (62–78) | 56.3 | 96.9 |
| 8-6 | skirmish | 49.2 | 49.2 – 49.2 | 65 (57–73) | 50 | 93.8 |
| 8-7 | elite | 19.2 | 3.3 – 39.5 | 60 (52–68) | 46.9 | 90.6 |
| 8-8 | miniboss | 70.6 | 70.6 – 70.6 | 40 (30–49) | 25 | 68.8 |
| 12-1 | skirmish | 88.6 | 88.6 – 88.6 | 90 (82–98) | 78.1 | 100 |
| 12-2 | skirmish | 65.5 | 65.5 – 65.5 | 84 (76–92) | 81.3 | 90.6 |
| 12-3 | skirmish | 66.5 | 59.1 – 73.1 | 78 (70–86) | 68.8 | 100 |
| 12-4 | skirmish | 70.7 | 64 – 78.2 | 72 (64–80) | 65.6 | 100 |
| 12-5 | elite | 41.4 | 41.4 – 41.4 | 66 (58–74) | 65.6 | 78.1 |
| 12-6 | elite | 48.4 | 44 – 53.6 | 60 (52–68) | 62.5 | 84.4 |
| 12-7 | boss | 17.8 | 12.3 – 24.2 | 40 (30–49) | 28.1 | 90.6 |
| 25-1 | skirmish | 79.4 | 79.4 – 79.4 | 90 (82–98) | 100 | 100 |
| 25-2 | skirmish | 63.4 | 50.1 – 75.5 | 84 (76–92) | 81.3 | 100 |
| 25-3 | skirmish | 54.2 | 54.2 – 54.2 | 78 (70–86) | 84.4 | 90.6 |
| 25-4 | skirmish | 67.1 | 58.6 – 74.2 | 72 (64–80) | 78.1 | 96.9 |
| 25-5 | elite | 51.7 | 38.1 – 67.2 | 66 (58–74) | 56.3 | 93.8 |
| 25-6 | elite | 37.9 | 29.5 – 45.9 | 60 (52–68) | 53.1 | 93.8 |
| 25-7 | miniboss | 18.7 | 11.6 – 25.8 | 40 (30–49) | 12.5 | 87.5 |
| 13-1 | skirmish | 84.8 | 84.8 – 84.8 | 90 (82–98) | 81.3 | 96.9 |
| 13-2 | skirmish | 79.6 | 79.6 – 79.6 | 85 (77–93) | 90.6 | 93.8 |
| 13-3 | skirmish | 50.6 | 50.6 – 50.6 | 80 (72–88) | 78.1 | 87.5 |
| 13-4 | skirmish | 62.1 | 57 – 69.7 | 75 (67–83) | 75 | 96.9 |
| 13-5 | elite | 46.9 | 44.7 – 49.2 | 70 (62–78) | 65.6 | 90.6 |
| 13-6 | elite | 38.9 | 27 – 49.2 | 65 (57–73) | 71.9 | 87.5 |
| 13-7 | elite | 35.6 | 35.6 – 35.6 | 60 (52–68) | 46.9 | 81.3 |
| 13-8 | miniboss | 15.1 | 15.1 – 15.1 | 40 (30–49) | 31.3 | 21.9 |
| 9-1 | skirmish | 71.2 | 71.2 – 71.2 | 90 (82–98) | 81.3 | 84.4 |
| 9-2 | skirmish | 79.9 | 77.7 – 82.6 | 84 (76–92) | 90.6 | 100 |
| 9-3 | skirmish | 64 | 59.9 – 69 | 78 (70–86) | 78.1 | 100 |
| 9-4 | skirmish | 37.6 | 37.6 – 37.6 | 72 (64–80) | 62.5 | 96.9 |
| 9-5 | elite | 47.6 | 46.9 – 48.2 | 66 (58–74) | 53.1 | 87.5 |
| 9-6 | elite | 51 | 51 – 51 | 60 (52–68) | 71.9 | 96.9 |
| 9-7 | miniboss | 22.2 | 22.2 – 22.2 | 40 (30–49) | 43.8 | 81.3 |
| 4-1 | skirmish | 85.9 | 85.9 – 85.9 | 90 (82–98) | 84.4 | 93.8 |
| 4-2 | skirmish | 79.6 | 79.6 – 79.6 | 82.5 (74.5–90.5) | 71.9 | 84.4 |
| 4-3 | elite | 54.6 | 48.5 – 59.6 | 75 (67–83) | 68.8 | 100 |
| 4-4 | elite | 62.1 | 53 – 71.6 | 67.5 (59.5–75.5) | 65.6 | 93.8 |
| 4-5 | miniboss | 41.5 | 31.9 – 50.1 | 40 (30–49) | 25 | 53.1 |
| m2-c1 | skirmish | 63.4 | 49.4 – 72.1 | 60 (52–68) | 62.5 | 100 |
| 10-1 | skirmish | 98.6 | 98.6 – 98.6 | 90 (82–98) | 87.5 | 100 |
| 10-2 | skirmish | 96.4 | 92.4 – 98 | 85.7 (77.7–93.7) | 93.8 | 100 |
| 10-3 | skirmish | 77.4 | 77.4 – 77.4 | 81.4 (73.4–89.4) | 50 | 100 |
| 10-4 | skirmish | 82.4 | 82.4 – 82.4 | 77.1 (69.1–85.1) | 65.6 | 84.4 |
| 10-5 | skirmish | 93.9 | 90.8 – 96.9 | 72.9 (64.9–80.9) | 81.3 | 81.3 |
| 10-6 | elite | 77.4 | 77.4 – 77.4 | 68.6 (60.6–76.6) | 40.6 | 78.1 |
| 10-7 | elite | 75.9 | 75.9 – 75.9 | 64.3 (56.3–72.3) | 56.3 | 84.4 |
| 10-8 | elite | 70.6 | 70.6 – 70.6 | 60 (52–68) | 59.4 | 68.8 |
| 10-9 | boss | 49.4 | 49.4 – 49.4 | 40 (30–49) | 28.1 | 65.6 |
| 15-1 | skirmish | 94.4 | 90.6 – 97.6 | 90 (82–98) | 87.5 | 100 |
| 15-2 | skirmish | 82.9 | 66.1 – 96.6 | 84 (76–92) | 90.6 | 100 |
| 15-3 | skirmish | 68.5 | 56.4 – 81.4 | 78 (70–86) | 65.6 | 96.9 |
| 15-4 | skirmish | 74.9 | 71.5 – 80 | 72 (64–80) | 68.8 | 96.9 |
| 15-5 | elite | 74.3 | 68.3 – 80.9 | 66 (58–74) | 71.9 | 100 |
| 15-6 | elite | 43.6 | 43.2 – 44.1 | 60 (52–68) | 65.6 | 96.9 |
| 15-7 | miniboss | 23.9 | 23.9 – 23.9 | 40 (30–49) | 53.1 | 62.5 |
| 14-1 | skirmish | 80.2 | 80.2 – 80.2 | 90 (82–98) | 71.9 | 96.9 |
| 14-2 | skirmish | 74.3 | 74.3 – 74.3 | 85 (77–93) | 50 | 87.5 |
| 14-3 | skirmish | 79.1 | 78.2 – 79.8 | 80 (72–88) | 68.8 | 87.5 |
| 14-4 | skirmish | 72.6 | 72.6 – 72.6 | 75 (67–83) | 46.9 | 87.5 |
| 14-5 | elite | 71.5 | 71.5 – 71.5 | 70 (62–78) | 65.6 | 90.6 |
| 14-6 | elite | 64.7 | 64.7 – 64.7 | 65 (57–73) | 53.1 | 81.3 |
| 14-7 | elite | 75.9 | 75.9 – 75.9 | 60 (52–68) | 56.3 | 68.8 |
| 14-8 | miniboss | 47.8 | 45.1 – 50.1 | 40 (30–49) | 37.5 | 62.5 |
| 14-A-1 | skirmish | 96.1 | 96.1 – 96.1 | 90 (82–98) | 78.1 | 100 |
| 14-A-2 | skirmish | 87.8 | 87.8 – 87.8 | 80 (72–88) | 78.1 | 96.9 |
| 14-A-3 | skirmish | 83.1 | 76.5 – 90.9 | 70 (62–78) | 75 | 100 |
| 14-A-4 | elite | 61.2 | 51.1 – 72.7 | 60 (52–68) | 56.3 | 81.3 |
| 14-A-5 | miniboss | 46 | 38.9 – 53.6 | 40 (30–49) | 18.8 | 65.6 |
| 18-1 | skirmish | 80.5 | 80.5 – 80.5 | 90 (82–98) | 62.5 | 100 |
| 18-2 | skirmish | 95.9 | 95.9 – 95.9 | 84 (76–92) | 65.6 | 100 |
| 18-3 | skirmish | 87.9 | 83.6 – 91.9 | 78 (70–86) | 62.5 | 100 |
| 18-4 | skirmish | 64.5 | 60.2 – 69.4 | 72 (64–80) | 46.9 | 90.6 |
| 18-5 | elite | 81.2 | 81.2 – 81.2 | 66 (58–74) | 46.9 | 93.8 |
| 18-6 | elite | 85.9 | 85.9 – 85.9 | 60 (52–68) | 46.9 | 100 |
| 18-7 | miniboss | 75.4 | 72.5 – 78.1 | 40 (30–49) | 18.8 | 90.6 |
| 18-A-1 | skirmish | 97.1 | 97.1 – 97.1 | 90 (82–98) | 96.9 | 96.9 |
| 18-A-2 | skirmish | 85.9 | 85.9 – 85.9 | 85.7 (77.7–93.7) | 87.5 | 93.8 |
| 18-A-3 | skirmish | 88.2 | 85.7 – 92 | 81.4 (73.4–89.4) | 78.1 | 90.6 |
| 18-A-4 | skirmish | 82.3 | 82.3 – 82.3 | 77.1 (69.1–85.1) | 81.3 | 96.9 |
| 18-A-5 | skirmish | 77.1 | 64.9 – 86.9 | 72.9 (64.9–80.9) | 75 | 93.8 |
| 18-A-6 | skirmish | 66.8 | 51.1 – 80.9 | 68.6 (60.6–76.6) | 75 | 84.4 |
| 18-A-7 | skirmish | 81.8 | 81.8 – 81.8 | 64.3 (56.3–72.3) | 75 | 90.6 |
| 18-A-8 | elite | 78.9 | 74.1 – 83.3 | 60 (52–68) | 59.4 | 87.5 |
| 18-A-9 | worldboss | 66.4 | 52.8 – 75.3 | 40 (30–49) | 34.4 | 59.4 |

## What the strongest and weakest fifth have in common

- **m1** strong only: –; weak only: –; leaders strong Wandering Traveller 20, weak Wandering Traveller 20
- **mf** strong only: –; weak only: –; leaders strong Wandering Traveller 20, weak Wandering Traveller 20
- **mb** strong only: –; weak only: –; leaders strong Wandering Traveller 20, weak Wandering Traveller 20
- **mg** strong only: River Dolphin (50% / 0%); weak only: –; leaders strong Wandering Traveller 20, weak Wandering Traveller 20
- **mq** strong only: –; weak only: Shell-Cracker (0% / 80%); leaders strong Wandering Traveller 20, weak Wandering Traveller 20
- **mp** strong only: –; weak only: –; leaders strong Wandering Traveller 20, weak Wandering Traveller 20
- **mc** strong only: –; weak only: Cormorant (50% / 85%), Shell-drop Gull (55% / 85%); leaders strong Wandering Traveller 20, weak Wandering Traveller 20
- **mw** strong only: –; weak only: –; leaders strong Wandering Traveller 20, weak Wandering Traveller 20
- **ms** strong only: Eastern Newt (50% / 10%); weak only: –; leaders strong Legate of Rivergate 20, weak Legate of Rivergate 19, Gold-throat Elder 1
- **m8** strong only: –; weak only: Herring Gull (0% / 60%), Stable Colt (55% / 100%); leaders strong Wandering Traveller 20, weak Wandering Traveller 20
- **mu** strong only: –; weak only: Leopard Slug (15% / 45%); leaders strong Wandering Traveller 20, weak Wandering Traveller 20
- **mz** strong only: –; weak only: Brown Hare (5% / 60%), Cave Flitter (50% / 85%); leaders strong Wandering Traveller 20, weak Wandering Traveller 20
- **m4** strong only: Pseudoscorpion (100% / 10%); weak only: Mist-net Otter (35% / 80%); leaders strong Wandering Traveller 20, weak Wandering Traveller 20
- **mn** strong only: –; weak only: Common Pill Bug (60% / 100%), Swamp Rabbit (10% / 45%); leaders strong Legate of Rivergate 11, Gold-throat Elder 9, weak Legate of Rivergate 20
- **mh** strong only: Pseudoscorpion (95% / 30%); weak only: Hooded Crow (25% / 85%); leaders strong Wandering Traveller 20, weak Wandering Traveller 20
- **mtg** strong only: –; weak only: Shell-drop Gull (30% / 80%), Tokay Gecko (0% / 35%); leaders strong Wandering Traveller 20, weak Wandering Traveller 20
- **mr** strong only: –; weak only: Beaver Feller (5% / 45%); leaders strong Wandering Traveller 20, weak Wandering Traveller 20
- **mk** strong only: –; weak only: Echo Screecher (20% / 95%), Nutria (5% / 80%); leaders strong Wandering Traveller 20, weak Wandering Traveller 20
- **m2** strong only: Red-tailed Hawk (75% / 45%); weak only: –; leaders strong Wandering Traveller 20, weak Wandering Traveller 20
- **m7** strong only: –; weak only: –; leaders strong Legate of Rivergate 20, weak Legate of Rivergate 19, Gold-throat Elder 1
- **ml** strong only: Pseudoscorpion (100% / 5%), Cave Crayfish (100% / 60%); weak only: Tomcat (50% / 90%); leaders strong Legate of Rivergate 19, Gold-throat Elder 1, weak Legate of Rivergate 20
- **m5** strong only: –; weak only: Upside-Down Bat (0% / 50%), Bramble Sprout (65% / 100%); leaders strong Legate of Rivergate 18, Gold-throat Elder 2, weak Legate of Rivergate 19, Gold-throat Elder 1
- **my** strong only: –; weak only: Howler Monkey (25% / 65%); leaders strong Legate of Rivergate 19, Gold-throat Elder 1, weak Legate of Rivergate 17, Gold-throat Elder 3
- **md** strong only: Antlion (90% / 55%); weak only: Guano Beetle (10% / 90%); leaders strong Legate of Rivergate 20, weak Legate of Rivergate 17, Gold-throat Elder 3
- **mpd** strong only: –; weak only: Tsetse Fly (35% / 70%); leaders strong Legate of Rivergate 18, Gold-throat Elder 2, weak Legate of Rivergate 20
