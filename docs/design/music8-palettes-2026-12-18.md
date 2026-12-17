# MUSIC8: a lead that breathes, and instruments that change with the biome (2026-12-18)

Owner 12-18 01:03: "The polished version, when playing multiple notes in quick succession, still sound abit AI-y, as the floutist simply plays each note flat - starts flat, ends flat, except the last note. Could enhance that abit. 2ndly, make sure as we cross into different biomes, or into major 'sectors' of biomes, the instruments introduce or swap out for differently themed ones. In the desert of bones, I can imagine more tribal instruments."

Scope: the listening page's **B** clips only (General MIDI through FluidR3Mono on SpessaSynth, `tools/music/gm_midi.js`, `gm_render.mjs`, `gm_master.py`). Same tunes, same notes. Nothing in the game. The palettes live in `tools/music/biome_palettes.js`; this file is their spec and the reasons. Measured numbers: the CHANGELOG entry (MUSIC8).

## 1. Phrasing on lead lines

Where: single-line lead tracks only, that is flute, violin and horn leads and the three cello tunes marked `phrase` (Maps 4, 7, 11). Harp, piano, pads and any track that plays chords keep the track swell only.

| What | How (seeded, the same every loop) |
|---|---|
| Breath onset | CC11 starts at 0.42-0.52 of full (tongued) or 0.8 (slurred) and rises over 35-80 ms |
| Inside the note | a small rise to the note's peak at about 40%, then a taper to 0.72 at its end (0.88 into a slur, 0.6 before a rest or phrase end) |
| Runs | notes under 0.3 s: a quicker shape (25-40 ms rise from 0.6, decay to 0.8), so a run has a pulse |
| Phrase | phrases split at rests, at long tongued notes and past four bars; the line rises from 0.86 to 1.0 at the phrase's highest note and relaxes to 0.84 after it (level and velocity) |
| Accents | velocity x1.08 on the downbeat, x1.04 on the half-bar (beat 3 in 4/4, eighth 4 in 6/8), x0.95 off the beat |
| Articulation | unslurred notes end 12-30 ms early (a tongued gap); slurs stay joined; a note before a rest or a phrase end is cut by 30-90 ms (the breath) |
| Pitch | a scoop of 8-18 cents (4-8 on short notes) over 20-60 ms into tongued notes; 0-5 cents of intonation drift per note; glides on slurs as before |
| Vibrato | pitch bend, on notes of 0.4 s or more: starts after min(delay, 35% of the note), grows over its fade, depth x0.85-1.15 and rate x0.94-1.06 per note, the rate quickening 3% across the note; the flute's vibrato also swings its breath (CC11, 9%) |
| Level | CC7 makes up what the shapes take away (power mean), so the lead sits where it did against the band |
| Voice-aware | a swapped lead whose sample already breathes hard (the shakuhachi drops 11 dB after its attack, the flute 1 dB: `gm_levels.json`) takes 40% of the shape and is lifted by half the difference |

## 2. Palettes, Maps 0-20 (built)

Roles are the tracks' kinds. A swapped voice is level-matched to the one it replaces at the part's median pitch (`gm_levels.json`, one dry note per voice and pitch). Added voices are soft (hand percussion at velocity 0.3-0.5).

| Biome / sector | Maps | Lead | Plucked / bells | Percussion | Added under | Why |
|---|---|---|---|---|---|---|
| Forest | 0, 1, 12 | concert flute | harp, glockenspiel | timpani, bass drum | (none) | the home sound every other biome is heard against |
| Meadow | 2, 10 | recorder | nylon-string guitar, glockenspiel | as home | (none) | open fields, pastoral folk |
| Farmland | 11, 16 | tin whistle, fiddle (violin leads) | mandolin | bodhran (muted surdo) on the 6/8 jig | accordion doubling the violas | orchards and the long road: a country band |
| Shore | 3, 4, 5 | concert flute | harp (the waves), vibraphone | as home | voices (ooh) doubling the violas; ocean-drum wash every 4 bars | rock pools, a pond, the cliffs |
| Deep sea | 13, 14, 15 | concert flute, violins | harp, gentle steel drum | as home | choir under the violas and the horn chords; ocean-drum wash | mangroves, the grotto, the open current |
| Swamp | 6, 7 | clarinet | banjo for the piano and harp | guiro croak every other bar | harmonica under the violas; upright bass walks | the bayou: warm, lazy, watching |
| Hollow | 8 | ocarina | kalimba, music box | as home | (none) | a waltz under the mushrooms |
| Cave | 9 | (piano) | kalimba, celesta | as home | choir doubling the string pads | drips and echoes |
| Savanna | 17 | pan flute | kalimba with a soft marimba | open conga on the 3+3+2 over a low conga, bongos, maracas, melodic toms for the timpani | upright bass | warm and bouncy, a horn across the grass |
| Rainforest | 18 | ocarina | marimba (harp, drips and the frog plucks) | melodic toms, muted surdo, a soft shaker (rain) | (none) | rain, frogs, a jaguar |
| Desert | 19, 20 | the owner's pick of three, below | | | | |

Every biome border along the road brings at least one voice the map before lacks (tested in `tests/music8-2026-12-18.js`).

### The desert: three options (Maps 19 and 20)

| Option | Lead (Map 19's flute) | Plucked | Drums and shakers | Drone | Character |
|---|---|---|---|---|---|
| **1. Ney and frame drum (default)** | shakuhachi (breathy, end-blown: the nearest GM voice to a ney) | koto | open surdo as the frame drum's low "doum", muted-conga "tek", soft cabasa; taiko for the timpani | voices (ooh) on the tonic and fifth | stark and tribal, still soft |
| 2. Sitar caravan | pan flute | sitar | bongos over a low conga, maracas, a triangle like finger cymbals every other bar; melodic toms | contrabass on the tonic | warmer and bouncier, a camel walk |
| 3. Bone wind | blown bottle (hollow, like a bone flute) | shamisen | taiko doubling the drum, a low wood block knocking like bones; no shakers | contrabass and choir | the desert of bones, starkest |

Default: option 1. The owner asked for "tribal"; the ney-like breath, frame drum and hum say desert most clearly. Option 2 shares its pan flute and bongos with the savanna two maps earlier. Map 20's lead is the horn in every option. Swap by `DESERT_DEFAULT` in `biome_palettes.js`.

## 3. Proposed palettes, Maps 21-40 (spec only; for when those maps get themes)

| Biome / sector | Maps | Lead | Colour | Percussion | Under | Why |
|---|---|---|---|---|---|---|
| Snow and ice: taiga | 21 Pinewood Taiga | concert flute, low (alto range) | harp, celesta | timpani, sleigh (jingle bell, GS key 83) at a whisper | slow strings, horn | cold forest: the home orchestra gone quiet and high |
| Snow and ice: frozen | 22 Frostbitten Shore, 37 Frozen Fjord, 38 Frozen Crown | recorder or flute | celesta, music box, tubular bells (sparse) | triangle, no drums | high choir (aah) | thin, glassy air; 38 adds the horn for the crown |
| Shore and sea (again) | 23 Tide Pools, 25 Storm Reef, 33 Kelp Forest | as shore / deep sea | vibraphone, steel drum | 25: taiko and timpani rolls for the storm | choir; ocean-drum wash | the road returns to the water; the storm is the one loud sea |
| Canyon and badlands | 26 Copper Quarry | harmonica (soft) | steel-string guitar, banjo | wood block, anvil-like agogo (sparse) | upright bass | the western quarry |
| Desert of bones (sector) | 28 Painted Canyon, 29 Death Valley, 30 The Tar Pits, 31 Bone Canyon | the desert option the owner keeps; 31 takes option 3's blown bottle | koto / sitar / shamisen | frame drum (surdo) and tek, taiko; 30 slower: taiko only | 30: contrabass, bassoon, low choir (the tar); 29: voices drone | the "desert of bones" the owner imagines: one family from 28 to 31, starker each map |
| Jungle | 34 The Jungle | ocarina | marimba, kalimba, woodblock (sparse; FluidR3Mono's temple blocks sound only on keys 58-62) | congas and bongos (busier than 18), shaker | upright bass | the rainforest at full volume |
| Jungle: cenote | 35 The Cenote | concert flute | kalimba, vibraphone | soft shaker only | choir | water in a sinkhole: the cave and the sea together |
| The sieges | 24 Scout Camp, 27 Border Skirmish, 32 The Watchtowers, 36 The Broken Siege | 24: tin whistle and nylon guitar (a campfire); others: horn and brass section, piccolo as a fife (soft) | harp | concert snare (Orchestra kit), timpani, bass drum | trombone, tuba, low strings | martial but warm; 36 the broken one: slow, a muffled snare |
| Volcano | 39 Ashen Slopes, 40 The Sundered Peak | horn, bassoon | tubular bells (low) | taiko, timpani | contrabass, low choir, church organ (low register, soft) | heat and weight; 40 the finale of the second road |

Rules for those maps as for 0-20: the same notes per theme, level-matched swaps, soft voices only (no synth leads or pads, MUSIC3), -16 LUFS and <= -1 dBTP, seamless loops, each border bringing a new voice.
