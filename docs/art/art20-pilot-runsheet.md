# ART20 pilot run sheet

3 maps x 3 kinds x 10 variations = 90 pictures = **67.5 NightCafe credits** (his credits, 0.75 a picture). Stop and tell the coordinator if the site shows a price, a plan prompt or a lower credit count than this.

## Before you start (needs the owner's Chrome)

1. `list_connected_browsers`; if the owner's Chrome is offline, stop: do not use another browser or account.
2. Open NightCafe in a new tab. Already signed in (the owner's session) or stop. Close popups. Never vote, claim a streak, buy, or change a plan.
3. Pick the default (free-with-credits) model; never a PRO model or a LoRA. Aspect: square for floor and background, 16:9 for map. Number of images: the biggest batch the credits allow, up to 10.
4. Paste the prompt exactly, then run.
5. After each job: download the best-looking variations into `art/staging/art20/raw/<id>-<kind>-<NN>.png`, then close the tab. Write the job line in docs/design/art20-log-2026-12-16.md and commit.

## Jobs

| # | map | kind | target size | variations | files |
|---|---|---|---|---|---|
| 1 | mf (forest) | map backdrop | 256x144 (generate 16:9 or square and crop the middle band) | 10 | art/staging/art20/raw/mf-map-01..10.png |
| 2 | mf (forest) | battle floor | 256x256 (square, wide band shows) | 10 | art/staging/art20/raw/mf-floor-01..10.png |
| 3 | mf (forest) | battlefield background | 128x128 (square) | 10 | art/staging/art20/raw/mf-bg-01..10.png |
| 4 | mb (coast) | map backdrop | 256x144 (generate 16:9 or square and crop the middle band) | 10 | art/staging/art20/raw/mb-map-01..10.png |
| 5 | mb (coast) | battle floor | 256x256 (square, wide band shows) | 10 | art/staging/art20/raw/mb-floor-01..10.png |
| 6 | mb (coast) | battlefield background | 128x128 (square) | 10 | art/staging/art20/raw/mb-bg-01..10.png |
| 7 | md (desert) | map backdrop | 256x144 (generate 16:9 or square and crop the middle band) | 10 | art/staging/art20/raw/md-map-01..10.png |
| 8 | md (desert) | battle floor | 256x256 (square, wide band shows) | 10 | art/staging/art20/raw/md-floor-01..10.png |
| 9 | md (desert) | battlefield background | 128x128 (square) | 10 | art/staging/art20/raw/md-bg-01..10.png |

## Prompts

### mf map backdrop

```
Pokemon-style pixel art, clean dark outlines, rich readable palette, one bright accent, wide high-level top-down-three-quarter map painting of thistlewood, hedgerows, burrow mounds, a thistle field, a giant hollow oak at the right edge, one bright accent of purple thistle flowers, soft light from the upper left, a calm open middle band with a varied natural layout, no painted road or path through the middle, details along the top and bottom edges and corners, no creatures, no people, a full scenic background filling the whole frame, no text
```

### mf battle floor

```
Pixel art battle floor, zoomed in on the ground of thistlewood, seen straight ahead at low creature height and wide, leaf litter and fern fronds filling the lower two thirds as a flat calm strip, thistles, fern, a hedgerow root placed along the ground so creatures look like they stand on it, soft light from the upper left, clean dark outlines, rich readable palette, warm slightly muted colours, one bright accent of purple thistle flowers, no creatures, no people, a full scenic background filling the whole frame, no text
```

### mf battlefield background

```
Pokemon-style pixel art, clean dark outlines, rich readable palette, one bright accent, battle backdrop of the environment around thistlewood, big oak trunks, hedgerow, misty glade, horizon in the lower middle, dappled green gold light, soft light from the upper left, eye level straight on, detail in the lower half, sky or ceiling above, no creatures, no people, a full scenic background filling the whole frame, no text
```

### mb map backdrop

```
Pokemon-style pixel art, clean dark outlines, rich readable palette, one bright accent, wide high-level top-down-three-quarter map painting of pebble beach, a rock pool field, sand dunes, a driftwood pile, a sea stack near the top edge, one bright accent of a coral pink shell, soft light from the upper left, a calm open middle band with a varied natural layout, no painted road or path through the middle, details along the top and bottom edges and corners, no creatures, no people, a full scenic background filling the whole frame, no text
```

### mb battle floor

```
Pixel art battle floor, zoomed in on the ground of pebble beach, seen straight ahead at low creature height and wide, damp pale sand with pebbles filling the lower two thirds as a flat calm strip, shells, seaweed strands and small rock pools placed along the ground so creatures look like they stand on it, soft light from the upper left, clean dark outlines, rich readable palette, warm slightly muted colours, one bright accent of a coral pink shell, no creatures, no people, a full scenic background filling the whole frame, no text
```

### mb battlefield background

```
Pokemon-style pixel art, clean dark outlines, rich readable palette, one bright accent, battle backdrop of the environment around pebble beach, a calm sea, gulls-free sky, distant headland, horizon in the lower middle, bright sea light, warm sand grade, soft light from the upper left, eye level straight on, detail in the lower half, sky or ceiling above, no creatures, no people, a full scenic background filling the whole frame, no text
```

### md map backdrop

```
Pokemon-style pixel art, clean dark outlines, rich readable palette, one bright accent, wide high-level top-down-three-quarter map painting of the singing dunes, dune ridges, wind lines, a rock outcrop, a tall singing dune crest at the top, one bright accent of a turquoise oasis patch, soft light from the upper left, a calm open middle band with a varied natural layout, no painted road or path through the middle, details along the top and bottom edges and corners, no creatures, no people, a full scenic background filling the whole frame, no text
```

### md battle floor

```
Pixel art battle floor, zoomed in on the ground of the singing dunes, seen straight ahead at low creature height and wide, rippled golden sand filling the lower two thirds as a flat calm strip, wind ripples, dry grass and sand drifts placed along the ground so creatures look like they stand on it, soft light from the upper left, clean dark outlines, rich readable palette, warm slightly muted colours, one bright accent of a turquoise oasis patch, no creatures, no people, a full scenic background filling the whole frame, no text
```

### md battlefield background

```
Pokemon-style pixel art, clean dark outlines, rich readable palette, one bright accent, battle backdrop of the environment around the singing dunes, dune ridges, a heat haze, a pale sky, horizon in the lower middle, hot gold sand grade, soft light from the upper left, eye level straight on, detail in the lower half, sky or ceiling above, no creatures, no people, a full scenic background filling the whole frame, no text
```

## After generation (no browser needed)

1. Finish each pick with the skill steps: map -> 256x144, floor -> 256 (box to 128, 64 colours, x2), background -> 128.
2. QA: `python3 tools/art/qa.py --type map|battlefield <files> --sheet art/staging/art20/qa-<kind>.png`.
3. One contact sheet per map (10 variations x 3 kinds) for the owner; he picks before the full run (the other 50 maps).
4. Record the picked variant and prompt in docs/art/art20-briefs.md.
