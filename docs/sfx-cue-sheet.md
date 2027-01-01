# SFX cue sheet (draft, 2026-10-03)

2027-01-01 (SOUND3): 58 cues play recorded takes now (`tools/audio/takes.json`, `docs/design/sound3-2027-01-01.md`); the rest are still made in the page.

Each cue lists what triggers it, its mood, and a target length. Today every cue is synthesized live in Web Audio inside `SoundKit` in `arena_app.js`. Each will be replaced by one or more short files in `audio/`, with 2–3 variations for anything that repeats a lot, so it doesn't sound robotic.

Formats: OGG plus an M4A fallback (or MP3), mono, 44.1 kHz, normalised to about −16 LUFS.

The **A** and **B** columns are the two directions in D17: A is cosy/organic, B is chiptune. Option C mixes them.

| # | Cue | Trigger | Mood (A, cosy/organic) | Mood (B, chiptune) | Length |
|---|---|---|---|---|---|
| 1 | UI click | Any button | Soft wooden tick | Short square blip | < 80 ms |
| 2 | UI hover | Hover on big tiles | Faint leaf brush | Tiny high blip | < 60 ms |
| 3 | UI back / close | Close a modal | Paper slide | Down-blip | < 150 ms |
| 4 | Tab / map pan | Switch tab, pan world | Page turn / soft whoosh | Sweep | 200–300 ms |
| 5 | Card draw | Draw from deck | Card slide off a stack | Rising blip | 150 ms |
| 6 | Card play | Card lands on the board | Card slap on felt, plus a wood thump | Low thunk | 200 ms |
| 7 | Card flip | Pack reveal, flip | Crisp paper flip | Two-note flip | 120 ms |
| 8 | Hit (light) | Damage 1–3 | Small thwack | Noise burst | 120 ms |
| 9 | Hit (heavy) | Damage 4+ or crit | Big thump with crack | Low crunch | 250 ms |
| 10 | Dodge | Airborne/Illusory dodge | Wing whoosh | Pitch-bend swoosh | 200 ms |
| 11 | Poison tick | Poison damage | Bubbling glop | Wobbly blip | 200 ms |
| 12 | Heal | Heal | Soft chime with a breath | Arpeggio up | 300 ms |
| 13 | Death | Card dies | Puff of leaves | Descending blips | 300 ms |
| 14 | Castle hit | Castle damage | Stone thud, dust | Low boom | 300 ms |
| 15 | Castle destroyed | A castle at 0 | Collapse rumble | Long noise fall | 1.2 s |
| 16 | Turn start | Your turn | Small bell | Two-note "ready" | 300 ms |
| 17 | Victory | Win | Warm fanfare (strings and pipe) | 8-bit fanfare | 2–3 s |
| 18 | Defeat | Loss | Low cello sigh | Sad descending tune | 2 s |
| 19 | Coin / reward | Currency gained | Leaf rustle with a coin clink | Coin blip | 250 ms |
| 20 | Pack shake | Pack opening | Rustling pouch | Rattle | 600 ms |
| 21 | Pack burst | Pack opens | Paper rip with a sparkle | Burst | 400 ms |
| 22 | Rare reveal | Rare+ card flipped | Shimmering chime | Sparkle arpeggio | 800 ms |
| 23 | Node select | Pick a skirmish | Pin into map | Select blip | 150 ms |
| 24 | Raid boss roar | Raid fight start | Deep sea-creature groan | Distorted growl | 1.5 s |
| 25 | Trench telegraph | Column about to be smashed | Rising creak and rumble | Warning beeps | 800 ms |
| 26 | Deny | Illegal action | Dull wood knock | Buzz | 150 ms |
| 27 | Level up | Player level | Bright bell flourish | Level-up jingle | 1.5 s |
| 28 | Bow loosed | Arrow / Fire Arrow fires | Plucked string and an air whoosh (fire adds crackle) | Twang blip | 220 ms |
| 29 | Arrow lands | Arrow hits | Wooden thunk with a short quiver | Thud blip | 120 ms |
| 30 | Bleed-out | A card dies (non-fire) | Low wet squelch, two drips (pitch by cause: poison lower, cold higher) | Down-blip and two drips | 550 ms |
| 31 | Burn-away | A card burns (heat) | Soft roar with crackles | Noise hiss | 700 ms |
| 32 | Castle falls | Castle at 0 | Long rumble, stones settling | Long noise fall | 1.4 s |
| 33 | Pitch | A card is pitched for resources | Wood tock and a bright two-note chime | Coin blip | 330 ms |
| 36 | Fire out | Tap a lit fire on a dark conquest map | Short "fsst": a hiss of filtered noise over a low breath | Noise blip | 400 ms |
| 37 | Crystal ting | Tap a crystal on a conquest map | Three bright sine/triangle partials (pitch varies 0.9-1.12 per tap) | Single bell blip | 550 ms |
| 38 | Water plop | Tap water on a conquest map | A falling sine plop, a splash of band noise, a smaller drip after it | Down-blip | 200 ms |
| 39 | Bush rustle | Tap a bush on a conquest map | Two short bursts of high filtered noise with crackle | Noise blip | 300 ms |
| 40 | Construction | Bulwark raises its Log Walls (2026-11-12, FX6) | Three hammer knocks on wood (a low square thud with a band of noise on each, the pitch sagging a little) over a short rising saw-scrape | Three square blips | 400 ms |
| 41 | Speaker steps in | A new speaker's line in a conversation (2026-11-13, UIFX3) | A soft cloth swish (band noise sweeping up) and one small wooden tock | Tiny up-blip | 200 ms |
| 42 | Letterbox | A story or boss conversation frames the screen (2026-11-13, UIFX3) | A low drum swell under a muffled gong; the boss's is deeper, with a second low note | Low sweep and a held note | 900 ms |
| 43 | Typing voice | Each word of an NPC line as it is typed (2026-11-13, UIFX3) | One babble syllable a word in the speaker's people's voice (the rivals' `babble`: Legion low square, Tribes high sine, road-folk saw, golem deep); a whisper speaks every other word | One blip a word | 50-140 ms each |

**Status (2026-11-13, package UIFX3):** cues 41 and 42 are live as Web Audio synths (`SoundKit.storyArrive`, `SoundKit.storyLetterbox(boss)`, built from `tone`, `fnoise`, `sweep`), played by `bramblewood-ui-story.js`; cue 43 reuses `SoundKit.babble(people, text)` (Voice slider), one call a typed word.
| 44 | Cinematic rumble | Meteor, Lightning, Earthquake, Eruption, Tidal wave, Stampede (omen and build) (2026-11-12, FX8) | `cineRumble`: filtered noise sweeping 140 to 70 Hz under a sine sliding 46 to 34 Hz, slow swell | (same, one palette) | 2-3 s |
| 45 | Cinematic boom | Meteor impact, Earthquake split, Eruption blast, Wildfire end flare (2026-11-12, FX8) | `cineBoom`: a sine dropping 130 to 26 Hz, a lowpassed noise burst and a triangle tail | (same, one palette) | 1.3 s |
| 46 | Cinematic thunder | Lightning storm (distant and after the strike) (2026-11-12, FX8) | `cineThunder`: slow-attack lowpassed noise falling 700 to 60 Hz over a 58 Hz sine | (same, one palette) | 1.7 s |
| 47 | Cinematic whoosh | Meteor falls; the tide drains (2026-11-12, FX8) | `cineWhoosh`: bandpass noise swept 300 to 2400 Hz, rising | (same, one palette) | 0.6-1.4 s |
| 48 | Cinematic crack | Lightning strike, Earthquake cracks (2026-11-12, FX8) | `cineCrack`: a very short highpass noise click and a falling square | (same, one palette) | 0.2 s |
| 49 | Cinematic chime | Eclipse (totality, diamond ring), Blizzard glints, Aurora blessing (2026-11-12, FX8) | `cineChime`: stacked sines on a chosen chord, each with a quiet octave, long decay | (same, one palette) | 1.5 s |
| 50 | Cinematic drone | Meteor and Eclipse (omen), Aurora (night) (2026-11-12, FX8) | `cineDrone`: two detuned triangles and a fifth, slow attack | (same, one palette) | 2-3 s |
| 51 | Cinematic buzz | Swarm (2026-11-12, FX8) | `cineBuzz`: a sawtooth with a 27 Hz vibrato over a narrow noise band | (same, one palette) | 2-4 s |
| 52 | Cinematic wind | Lightning, Tidal wave, Blizzard, Wildfire (2026-11-12, FX8) | `cineWind`: bandpass noise swept 380 to 950 Hz, slow swell | (same, one palette) | 1.6-3.4 s |
| 53 | Cinematic rain | Lightning storm (2026-11-12, FX8) | `cineRain`: quiet highpass noise, 0.7 s fade-in | (same, one palette) | 3 s |
| 54 | Cinematic slam | Tidal wave breaks (2026-11-12, FX8) | `cineSlam`: lowpass noise falling 2600 to 200 Hz and a 95 to 30 Hz sine | (same, one palette) | 0.95 s |
| 55 | Cinematic roar | Eruption, Wildfire, Stampede (2026-11-12, FX8) | `cineRoar`: slow lowpass noise (800 to 280 Hz) over a faint saw | (same, one palette) | 2-2.4 s |
| 56 | Cinematic hooves | Stampede (2026-11-12, FX8) | `cineHooves`: 13 short low thumps, 88 to 40 Hz, speeding up | (same, one palette) | 2.4 s |

**Status (2026-11-12, package FX8):** cues 44-56 (renumbered at the merge: UIFX3 took 41-43) are the sound of the eleven cinematic board effects (`bramblewood-cinematic.js`, Effects Lab group "Cinematic (FX8)"; in fights since 2026-12-17, package AV1-CINE). SoundKit's `tone()` / `noise()` are private to `arena_app.js`, so the file builds the same kind of synth (oscillators, filtered noise, sweeps) on `SoundKit.audioContext()`, gated by the SFX volume; nothing plays under Effects None / reduced motion.
**2026-12-17 (package AV1-CINE):** cues 44-56 now play in fights, with their sequences (trigger map: `docs/design/av1cine-log-2026-12-17.md`). No new cue: each omen (the turn before its sequence) plays one cue from its own sequence's set, once a turn: drone (Meteor, Eclipse), rumble (Lightning, Tidal wave, Earthquake, Eruption, Stampede; quieter, gain 0.12-0.14), wind (Blizzard, Wildfire), chime (Aurora, three notes), buzz (Swarm, 1.2 s). None under Effects None.
| 57 | Shell crack | A Shell ends: the tortoise carapace cracks and falls away (2026-11-13, FX9, `shellCrackTone`) | A dry crack of crackly high noise, then four small clatters of its plates (square blips with a band of noise, each a little lower) | Noise crack + four blips | 600 ms |
| 58 | Dragon gust | A Dragon's shadow passes over the board (2026-11-13, FX9, `dragonGust`) | A low rush of air that swells and opens up over 1 s, three deep wing beats inside it | Low noise swell | 1 s |
| 59 | Snow thump | Avalanche buries a unit (2026-11-13, FX10, `snowThump`; once an avalanche) | A soft lowpass thud falling 500 to 180 Hz, a 90 Hz sine under it, a quiet high powder hiss | Noise thud + hiss | 300 ms |
| 60 | Ignite | Burn takes hold of a unit (2026-11-13, FX10, `igniteWhoosh`) | A rising bandpass "fwump" (500 to 2400 Hz), then a crackle | Noise sweep + crackle | 450 ms |
| 61 | Burn crackle | Burn's tick (2026-11-13, FX10, `burnCrackle`) | Crackly high noise over a low hiss | Noise | 300 ms |
| 62 | Spent puff | A once-only skill is used up (2026-11-13, FX10, `spentPuff`) | A short falling "pff" of noise, then two soft falling triangle notes (660, 440 Hz) | Noise + two blips | 150 ms |
| 63 | Silk drop | Brood lets a spiderling down (2026-11-13, FX10, `silkDrop`; replaces the spawn buzz for Brood) | A thin sine whistle rising 900 to 1700 Hz, then a small pop as the sac splits | Sweep + pop | 560 ms |
| 64 | Confuse warble | Confuse lands (2026-11-13, FX10, `confuseWarble`; was Blind's tone) | Four mismatched sine notes (880, 620, 990, 560 Hz), then a sagging triangle slide | Four blips + slide | 600 ms |
| 65 | Carrion caw | Carrion feeds on a death (2026-11-13, FX10, `carrionCaw`) | Two raspy low sawtooth calls (310 then 260 Hz), each with a band of noise | Two rasps | 330 ms |
| 66 | Crate thunk | A Delivery's crate lands (2026-11-13, FX10, `crateThunk`) | A low square thud with a band of noise, then a high triangle tick as the lid pops | Thud + tick | 460 ms |
| 67 | Skitter patter | Skitter readies (2026-11-13, FX10, `skitterPatter`) | Six tiny square ticks, alternating 1800 / 2100 Hz, 50 ms apart | Six ticks | 270 ms |
| 68 | Play dead | Thanatosis (2026-11-13, FX10, `playDeadFlop`) | A sine sliding down 520 to 180 Hz ("wah"), a soft low thud as it lands | Slide + thud | 520 ms |

**Status (2026-11-12, package FX6):** cue 40 is live as a Web Audio synth (`SoundKit.constructTone`, built from `tone`, `fnoise`, `sweep`); it replaces the spawn buzz for Bulwark's walls.

**Status (2026-10-05):** cues 28–33 are live as Web Audio synths (`SoundKit.arrowLoose/arrowThunk/bleedOut/burnAway/castleCollapse/pitchChime`), built on two new primitives: filtered noise with a sweeping filter (`fnoise`) and a pitch-swept tone (`sweep`). They follow the "mixed" default for D17: an organic body with a little chip on top.

**Status (2026-10-05, later):**
- Hits now use a richer synth: a thwack with random pitch, plus a boom and crack on heavy blows (`SoundKit.hitAt`).
- Hits and deaths are panned to where they happen on screen (`SoundKit.at`).
- New cues: 34 **Materia forms** (`materiaForm`, 800 ms, a glassy shimmer and pings) and 35 **Hero level-up** (`heroLevel`, 1.5 s, a rising bell arpeggio).
- The ranked to-do list is in `effects-catalogue.md` → Recommendations.

**Status (2026-10-31, package MAPFX1):** cues 36-39 are live as Web Audio synths (`SoundKit.fireOut/crystalTing/waterPlop/bushRustle`; a tapped fire that is lit again reuses `fireIgnite`), played from `mfxPlay` in `arena_app.js`, which limits them (110 ms between any two, 5 per 1.5 s, 260 ms per spot) and pans them to where the tap was. They go through the same primitives as every cue, so the Sound effects slider and the mute rule them.

**Sources, CC0 first:**
- **Kenney:** Interface Sounds, Impact Sounds, RPG Audio, UI Audio, Casino Audio (card sounds).
- **OpenGameArt** (CC0 filter).
- **Freesound** (CC0 filter).
- **jsfxr** for direction B and the UI blips.

Each file gets a line in `CREDITS.md`, even for CC0.

## Place entrances (2026-11-13, package UIFX1)

Each place's entrance (`bramblewood-ui-places.js`) plays existing cues, so no new sound was made; skipping an entrance cancels its later cue.

| Place | Cues (time from the start) | Mood |
|---|---|---|
| Shop (canvas tent) | `bushRustle` 0 ms, `pitchChime` 260 ms | canvas rustle, then the shop bell as the light spills out |
| Premium shop (gilded pavilion) | `rareRise` 0 ms, `crystalTing(1)` 300 ms, `crystalTing(1.335)` 400 ms | a rising shimmer, then two bright gold tings a fourth apart |
| Nest | `featherFlutter` 0 and 300 ms | soft wing air |
| Codex | `pageTurn` 0 and 260 ms | the cover, then the flyleaf |
| Camp | `mapUnroll` 0 ms, `woodKnock` 600 ms | canvas rolling up, the roll knocks the frame |
| Stomping Grounds | `woodKnock` 0 ms, `leaderSlam` 160 ms | the bar lifts, the gates boom open on a chord |
| Inventory | `shelfPick` 0 ms, `pickup` 200 ms | the buckle clinks, the flap lifts |

## FX11 cues (2026-11-16, package FX12 added the rows)

Built in `bramblewood-fx-h.js` (`CUES`, installed on `SoundKit` from its `tone` / `noise` / `sweep` primitives); synthesized like every other cue, so these rows are the targets for later files.

| # | Cue | Trigger | Mood (A, cosy/organic) | Mood (B, chiptune) | Length |
|---|---|---|---|---|---|
| 16 | `crabClack` | A Crab Claws unit's claw snaps shut on its target (`FX.H.crabSnap`; also a miss and the bramble) | Two dry shell clicks over a woody knock, a short high tick after | Square click and a quick down-blip | about 150 ms |
| 17 | `geigerSoft` | Irradiation tokens land (`fieldTick irradiated`) | A few quiet counter ticks (3 to 7, more with more tokens), at most one burst per 320 ms | Soft noise ticks, same spacing | 0.4 to 0.9 s |
| 18 | `mendChime` | Healing N heals (`FX.H.healingMend`) | Two soft glass notes, a high one just after, with a gentle upward shimmer | Two-note up-blip | about 250 ms |
| 19 | `hymnBell` | Worship: a unit's halo settles (`FX.H.worshipHymn`, once a round) | Three warm bell notes rising in a chord, a faint high overtone | Three-note arpeggio, triangle | about 0.9 s |
| 20 | `gorgeGulp` | Gorge: the parasite drinks (`FX.H.gorgeGulp`) | Two low wet gulps (a falling hum with a soft noise swallow) | Two descending blips | about 0.4 s |

## FX14 cues (2026-11-17)

Also in `bramblewood-fx-h.js` (`CUES`, from `SoundKit.prim`).

| # | Cue | Trigger | Mood (A, cosy/organic) | Mood (B, chiptune) | Length |
|---|---|---|---|---|---|
| 21 | `boltFire` | A Fire Bolt lands (`FX.H.boltShot`) | A soft whoomph of flame, a falling warm note | Noise burst down-sweep | about 160 ms |
| 22 | `boltIce` | An Ice Bolt shatters | Four tiny glassy tinkles | Four high blips | about 150 ms |
| 23 | `boltAcid` | An Acid Bolt splashes | A wet splat, then a hissing sizzle | Low blip, crackly hiss | about 320 ms |
| 24 | `boltPoison` | A Poison Bolt pops | A soft plop and a fume puff | Falling blip, soft noise | about 270 ms |
| 25 | `spitfire` | Spitfire spits | Two quick flame puffs | Two noise puffs | about 150 ms |
| 26 | `arrowSlash` | A – bleed arrow lands | A sharp slice and a dull knock | High noise flick, low blip | about 90 ms |
| 27 | `venomPuff` | A – poison arrow lands | A rising puff, a soft note | Noise swell | about 200 ms |
| 28 | `crystalPop` | An Ice Arrow lands | Two bright glass notes and a tick | Two-note up-blip | about 120 ms |
| 29 | `logTumble` | Forestry's log tumbles | Three woody knocks, falling | Three triangle blips | about 250 ms |
| 30 | `coinFlip` | A Gold coin flips (Prospecting, Delivery, Barter) | A coin ring rising in pitch | Square tick, two sine pings | about 330 ms |
| 31 | `anvilTink` | Masonry / Refining strike | Two small anvil tinks with a spark tick | Two triangle pings | about 360 ms |
| 32 | `pearlChime` | Pearls gained or spent | A soft glassy chime with a shimmer | Two-note chime | about 380 ms |
| 33 | `pickChip` | Quarrying / Mining chip | A pick tick and a stone knock | Square tick, low blip | about 70 ms |

## POWDER1 cue (2026-11-17)

Also in `bramblewood-fx-h.js` (`CUES`, from `SoundKit.prim`).

| # | Cue | Trigger | Mood (A, cosy/organic) | Mood (B, chiptune) | Length |
|---|---|---|---|---|---|
| 34 | `sporePuff` | A powder's spores bloom on the target (`FX.H.powderPuff`; Sleeping / Poison Powder) | A soft breathy poof; Sleeping: two drowsy falling sine notes; Poison: a low bubble | Soft noise poof, two falling blips (Sleeping) or one low blip (Poison) | about 400 ms |

## SFX2 cue (2026-11-17)

In `SoundKit` (`arena_app.js`), baked from one buffer like the other cues.

| # | Cue | Trigger | Mood (A, cosy/organic) | Mood (B, chiptune) | Length |
|---|---|---|---|---|---|
| 35 | `rallyHorn` | An Inspiring skill fires in battle (`pl2InspireFx`, the `statusFx` kind `inspired` event; once per 450 ms however many trigger) | A bright bugle "ta-ta-TAAA": G4, C5, E5, sawtooth through a low-pass that swells on each attack, slight vibrato on the held note | Same, as a square-ish blip fanfare | about 0.65 s |

## VFX1 cues (2026-11-27)

In `bramblewood-fx-v.js` (`CUES`, from `SoundKit.prim`); `candleCatch` and `riteLift` are played by RITUAL1 in `arena_app.js`.

| Cue | Trigger | Sound | Length |
|---|---|---|---|
| `swiftZip` | a Swift unit's melee swing (was Quick's `quick`) | airy band-passed zip rising to 5 kHz over a triangle sweep | 0.16 s |
| `tideLap` | the tide turns with a Tide unit on the board (once) | low-passed water lap and a bubble | 0.32 s |
| `shellCrack` | an evolute lands on a Hatchling | crisp crack, a click, a chirp | 0.17 s |
| `reachCreak` | Reach aims into the next lane | a bowstring creak, a lock click | 0.21 s |
| `mightyThud` | a Mighty hit lands | deep sine thump, a stone crunch | 0.22 s |
| `berryPlip` / `berryMunch` | Foraging gains a berry / feeds an ally | a plip; three crunches and a chime | 0.1 / 0.38 s |
| `sturdyThunk` | a Sturdy unit halves a blow | stone on stone, drier and lower than the armour clang | 0.14 s |
| `twinShing` | Twin Strike's second swing (Frenzy keeps `frenzyTone`) | two blade shings, the second higher | 0.19 s |
| `cageSlam` | the Caged Fight's cage drops | an iron slam, a chain rattle | 0.37 s |
| `boneClatter` | a skeleton boss assembles | dry bone clicks, a low rumble | 1.15 s |
| `runeHum` | a mage boss's runes charge and burst | rising hum, a bright release | 1.25 s |
| `seaSurge` | a sea boss's water rises | a swelling low surge, a falling wash | 1.5 s |
| `candleCatch` | a Ritual condition is met (its candle lights) | a soft fwip and a tick | 0.16 s |
| `riteLift` | a Ritual completes (the darkness lifts) | a rising three-note shimmer | 0.5 s |
| `ambSand` (Ambience layer) | any desert-biome map (Glass Dunes, Pale Desert) on the map and in fights; every fight under the Sandstorm field (gusts about twice as often, stronger) | a 2-4 s gust of wind and grains, 8-20 s apart (3.5-9 s in a storm); none in rain | 2-4 s |
| `ambRumble` (Ambience layer) | volcano, lava and ash maps (kinds 2, 8, 10) and the ice volcano m22, map and fights; also at the start of rounds 1, 4, 7 of a fight | a very low 40-90 Hz swell, felt more than heard, every 25-50 s | 1.5-3 s |
| `ambFog` (Ambience layer) | misty maps (Maps 0 and the Old Bramble) and any fight with the Fog or Mist field | a muffled breeze bed, the scene's other sounds through a 1.2 kHz lowpass, a lone far drip or bird now and then; eases in and out over 2 s | bed |
| `ambRain` (Ambience layer) | a rainy fight or map view (or the Rain atmosphere) | the rain beds and drips over the map's own scene, whose beds drop 40%; thunder still comes from lightningStrike() | bed |

## SFX1207 (2026-12-07): the bus, the mixer and the richer cues
- **Bus:** every cue, music and ambience goes fx / music / amb → Master → compressor (−14 dB, 2.5:1) → limiter (−3 dB, 20:1) → speakers (`SoundKit` `busOf`, `SFX_DYN`), with a 1.2 s generated reverb that only the cues in `VERB` send to. Settings: Master and Reduced sound (no ambience, no reverb, 7 cues at once).
- **Cue gate** (`cueGate`): each play gets one pitch offset (±2.5%) and up to 8 ms of timing; at most 14 cues at once (the oldest is cut); a repeat within 45 ms or a 5th within 300 ms is dropped; `DUCK` cues dip the ambience and music.
- **Cues 1-3** are live: `uiClick`, `uiHover` (mouse only, big tiles), `uiBack` (close / back buttons), wired once on the document. **17 / 18:** `victory` / `defeat` play under the Songbook stings. **Thorns:** `thornsTone`.
- **Rewritten (direction A, layered):** `draw`, `play`, `cardFlip`, `gold`, `death`, `poisonApply`, `bubble`, `bleedApply`, `bleedTick`, `clang`, `shield`, `shieldTone`, `dodge`, `buzz` (emerge), `overwhelmTone` (Stampede), `earthquakeTone`, castle layer in `hitAt`; additions to `arrowLoose`, `shockTone`, `splash`, `castleCollapse`.
- **Field beds** (Ambience `LAYERS`): `wind` (Frozen, Freezing, Icefall), `embers` (Heatwave, Wildfire, Scorched, Immolation), `insects` (Swamp Fever), `surf` (high tide).
- Listen: `docs/audio/sfx1207-sampler.opus` (`node tools/audio/sfx_sampler.js`).

## CD1 cues (2026-12-14, package CD1)
In `SoundKit` (`arena_app.js`), from `tone()` / `fnoise()` / `sweep()`.

| Cue | Trigger | Sound | Length |
|---|---|---|---|
| `finalBlow` | the castle blow that fells a bramble and ends the fight, as its slow motion starts (`cd1Finale`) | a 72 to 30 Hz sub boom with a low thud, a falling airy sweep (time stretching), a held 1.76 kHz ring and a fainter one above | 1.1 s |
| `mudSplat` | a unit wades into Mud (its Wait on entering; `eqVfx`, with `cd1MudSplat`) | a low-passed wet squelch, a 180 to 70 Hz plop, a band-passed crackly drip, a small knock | 0.16 s |

## TILES1-FIELDS20 cues (2026-12-14, package TILES1-FIELDS20)
The tile fields of Maps 0-20 (`tf20Vfx` in `arena_app.js`); Mud Flats reuses CD1's `mudSplat`.

| Cue | Trigger | Sound | Length |
|---|---|---|---|
| `channelsRise` | Gator Channels fill at the fight's start (`fieldTick gatorChannels`) | a low-passed swell opening 300 to 900 Hz, a 110 to 190 Hz rise, a short band-passed slosh | 0.5 s |
| `branchRustle` | High Branches settle at the fight's start (`fieldTick highBranches`) | a 240 to 180 Hz creak, a high-passed crackly leaf rustle | 0.4 s |
| `stalactiteDrop` | a stalactite falls (`fieldTick stalactites`) | a high crack, a 1.4 kHz to 420 Hz whistle down, a low-passed stony thud on a 95 Hz knock | 0.35 s |
| `timberFall` | a redwood falls along a column (`fieldTick timberfall`) | a 150 to 95 Hz sawtooth creak, then a low-passed trunk boom on a 55 Hz sine and a crackly scatter of twigs | 1.1 s |
| `nightChill` | Desert Chill freezes a unit by night (`fieldTick desertChill`, once a round) | a soft falling band-passed hiss (the night wind) and a thin two-note frost chime | 0.45 s |

## ZONEFX cues (2027-01-01, package ZONEFX)
The slot zones, one a family (`zoneCue` in `arena_app.js`: the same cue at most every 140 ms); recipes in `bramblewood-fx-v.js` section 19.

| Cue | Trigger | Sound | Length |
|---|---|---|---|
| `zoneGood` | a good zone is laid or works (Healing, Cleansing, Armoured, Sharpening, Power, Mist) | a fifth on a soft triangle, a breath of air | 0.25 s |
| `zoneBad` | a bad zone is laid or works | a 300 to 130 Hz fall, a dull crackle | 0.18 s |
| `zoneMove` | Teleport's swap; Sun, Shade and Puddle | a band-passed whoosh upward with a rising sine | 0.25 s |
| `zoneCurse` | a cursed unit falls (`curseBurst`) | a 220 to 70 Hz sawtooth fall, a thin minor note, a low burst | 0.4 s |
| `zoneBounty` | a Bounty zone pays | three coins, each a step higher | 0.28 s |
