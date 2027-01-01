# Credits

Third-party art and code that ships with Bramblewood Arena. The game shows a short version of this list in **Settings → Credits**,
and the credit for the emoji set in use under **Settings → Emoji style**. The full licence texts are in [`licenses/`](licenses/).

## Emoji

The game draws its emoji from one of three bundled sets (Settings → Emoji style). Only the ~540 emoji the game uses are shipped
(`assets/emoji/<set>.js`, built by `tools/emoji/build_sets.py`). The pictures were optimised with svgo; they are otherwise unchanged.

| Set | Source | Licence | Notes |
|---|---|---|---|
| **Fluent Emoji (Flat)** (default) | © Microsoft Corporation, [github.com/microsoft/fluentui-emoji](https://github.com/microsoft/fluentui-emoji), commit `1ffb34c752` | MIT, [`licenses/fluentui-emoji-MIT.txt`](licenses/fluentui-emoji-MIT.txt) | Fluent has no flags (and no U+1FA8F shovel), so those 15 come from Twemoji |
| **Twemoji** 17.0.3 | © Twitter, Inc. and other contributors, [github.com/jdecked/twemoji](https://github.com/jdecked/twemoji) | Graphics CC-BY 4.0, [`licenses/twemoji-graphics-CC-BY-4.0.txt`](licenses/twemoji-graphics-CC-BY-4.0.txt) | |
| **Noto Emoji** 2.051 | © Google Inc., [github.com/googlefonts/noto-emoji](https://github.com/googlefonts/noto-emoji) | Apache 2.0, [`licenses/noto-emoji-Apache-2.0.txt`](licenses/noto-emoji-Apache-2.0.txt) | Flags come from Twemoji |

Attribution line for Twemoji (CC-BY 4.0): *Twemoji graphics by Twitter, Inc. and other contributors, licensed under CC-BY 4.0
(https://creativecommons.org/licenses/by/4.0/). Optimised with svgo.*

## Fonts

Self-hosted from Fontsource, SIL Open Font License 1.1: Baloo 2 (Ek Type), Nunito (Vernon Adams et al.), Lilita One (Juan Montoreano),
MedievalSharp (Wojciech Kalinowski), Caveat (Impallari Type). See `fonts/README.txt`.

Desktop build only (2026-10-18, `electron/fonts/`): offline script fonts for the language packs. The website loads the same
families from Google Fonts instead.

| Font | Source | Licence | Notes |
|---|---|---|---|
| **Noto Sans JP / SC / TC / KR** (500, 700, 800) | © Adobe and Google (Noto Sans CJK / Source Han Sans), npm `@expo-google-fonts/noto-sans-jp`, `-sc`, `-tc`, `-kr` 0.4.4 | SIL OFL 1.1, [`licenses/noto-sans-cjk-OFL-1.1.txt`](licenses/noto-sans-cjk-OFL-1.1.txt) | Subset with fontTools to the characters in `lang/*.json` plus kana, punctuation and full-width forms (`electron/fonts/build_fonts.py`); otherwise unchanged |
| **Baloo Thambi 2** (500, 700, 800, Tamil subset) | © The Baloo 2 Project Authors (Ek Type), npm `@fontsource/baloo-thambi-2` 5.3.0 | SIL OFL 1.1, [`licenses/baloo-thambi-2-OFL-1.1.txt`](licenses/baloo-thambi-2-OFL-1.1.txt) | Unchanged |

The desktop app icon (`electron/build/`) is drawn in code by `electron/build/make_icon.py`; no third-party art.

## Recorded sounds (in the game since 2027-01-01, SOUND3)

`assets/snd/takes.*.mp3` (cues) and `assets/snd/notes.*.mp3` (the music's instruments), cut, layered and encoded by `tools/audio/build_bank.py`; which recording is in which cue: `tools/audio/takes.json`. All four sources are CC0 1.0: no credit is required, it is given gladly.

| Source | Used for | Licence |
|---|---|---|
| **Kenney** (Kenney Vleugels, [kenney.nl](https://kenney.nl)): Casino Audio, Impact Sounds, RPG Audio, Foley Sounds. Taken from the copy in github.com/DickyDicky7/TokenTale-The-Elemental-Saga, commit `8cf4a70015`, where each pack stands with its licence file | cards, blows, stone, armour, cloth, coins, water | CC0 1.0, [`licenses/kenney-audio-CC0-1.0.txt`](licenses/kenney-audio-CC0-1.0.txt) |
| **Versilian Community Sample Library** (Versilian Studios), [github.com/sgossner/VCSL](https://github.com/sgossner/VCSL), commit `7f9e4b50cf` | hand chimes, bells, wood blocks, claves, drums, anvil, strumstick | CC0 1.0, [`licenses/vcsl-CC0-1.0.txt`](licenses/vcsl-CC0-1.0.txt) |
| **VS Chamber Orchestra: Community Edition** (Versilian Studios; recorded by Sam Gossner and Simon Dalzell), [github.com/sgossner/VSCO-2-CE](https://github.com/sgossner/VSCO-2-CE) | the music's flute, oboe, clarinet, horn, violins, violas, harp, glockenspiel, bass, timpani, drum, shaker; the rally's trumpet; the heal's harp | CC0 1.0, [`licenses/vsco-2-ce-CC0-1.0.txt`](licenses/vsco-2-ce-CC0-1.0.txt) |

### Single recordings (since 2027-01-01, SOUND5)

Creature voices, water, fire, ice, wind, thunder, chains, the crowd, zone and boss arrivals (`assets/snd/takes.*.mp3`) and the places' loops (`assets/snd/beds.*.mp3`, built by `tools/audio/build_beds.py`). Every file, with the address it was fetched from, is in `tools/audio/sources.json`. Cut, layered, filtered and encoded anew; all CC0 1.0 as the page or the list it came by states, no credit required, given gladly. How the licence was read for each of the three ways they came: [`licenses/opengameart-freesound-CC0-1.0.txt`](licenses/opengameart-freesound-CC0-1.0.txt).

<!-- SOUND5:BEGIN (tools/audio/credits_sounds.py) -->
| Recording or pack | By | Page | Files used | Licence |
|---|---|---|---|---|
| 100 CC0 metal and wood SFX | rubberduck | [OpenGameArt](https://opengameart.org/content/100-cc0-metal-and-wood-sfx) | 4 | CC0 1.0 |
| 100 CC0 SFX | rubberduck | [OpenGameArt](https://opengameart.org/content/100-cc0-sfx) | 5 | CC0 1.0 |
| 100 CC0 SFX #2 | rubberduck | [OpenGameArt](https://opengameart.org/content/100-cc0-sfx-2) | 2 | CC0 1.0 |
| 20 Rustles of dry leaves | qubodup | [OpenGameArt](https://opengameart.org/content/20-rustles-dry-leaves) | 6 | CC0 1.0 |
| 25 CC0 mud sfx | rubberduck | [OpenGameArt](https://opengameart.org/content/25-cc0-mud-sfx) | 5 | CC0 1.0 |
| 40 CC0 water / splash / slime SFX | rubberduck | [OpenGameArt](https://opengameart.org/content/40-cc0-water-splash-slime-sfx) | 3 | CC0 1.0 |
| 5 break, crunch impacts | qubodup | [OpenGameArt](https://opengameart.org/content/5-break-crunch-impacts) | 3 | CC0 1.0 |
| 7 Eating Crunches | StarNinjas | [OpenGameArt](https://opengameart.org/content/7-eating-crunches) | 2 | CC0 1.0 |
| 75 CC0 breaking / falling / hit sfx | rubberduck | [OpenGameArt](https://opengameart.org/content/75-cc0-breaking-falling-hit-sfx) | 6 | CC0 1.0 |
| 80 CC0 creature SFX | rubberduck | [OpenGameArt](https://opengameart.org/content/80-cc0-creature-sfx) | 1 | CC0 1.0 |
| 80 CC0 RPG SFX | rubberduck | [OpenGameArt](https://opengameart.org/content/80-cc0-rpg-sfx) | 3 | CC0 1.0 |
| Ambient Bird Sounds | isaiah658 | [OpenGameArt](https://opengameart.org/content/ambient-bird-sounds) | 1 | CC0 1.0 |
| Applause in a large hall or church | eXpl0it3r | [OpenGameArt](https://opengameart.org/content/applause-in-a-large-hall-or-church) | 1 | CC0 1.0 |
| Baby Animals - Sounds Pack | Technopeasant | [OpenGameArt](https://opengameart.org/content/baby-animals-sounds-pack) | 2 | CC0 1.0 |
| Bat Screeches | AntumDeluge | [OpenGameArt](https://opengameart.org/content/bat-screeches) | 2 | CC0 1.0 |
| Beach Ocean Waves | qubodup | [OpenGameArt](https://opengameart.org/content/beach-ocean-waves) | 2 | CC0 1.0 |
| Bear Growls | AntumDeluge | [OpenGameArt](https://opengameart.org/content/bear-growls) | 2 | CC0 1.0 |
| Bird chirping sounds | syncopika | [OpenGameArt](https://opengameart.org/content/bird-chirping-sounds) | 1 | CC0 1.0 |
| Bird,cricket,frog and mosquito sounds | Aj\_ | [OpenGameArt](https://opengameart.org/content/birdcricketfrog-and-mosquito-sounds) | 1 | CC0 1.0 |
| Bones rattle | congusbongus | [OpenGameArt](https://opengameart.org/content/bones-rattle) | 6 | CC0 1.0 |
| Bubble Sound Effects | BMacZero | [OpenGameArt](https://opengameart.org/content/bubble-sound-effects) | 3 | CC0 1.0 |
| Catching fire | themightyglider | [OpenGameArt](https://opengameart.org/content/catching-fire) | 1 | CC0 1.0 |
| Cave In | StarNinjas | [OpenGameArt](https://opengameart.org/content/cave-in) | 1 | CC0 1.0 |
| Chain winch sounds | bart | [OpenGameArt](https://opengameart.org/content/chain-winch-sounds) | 1 | CC0 1.0 |
| Cheers | Nocturnal\_Vanguard | [OpenGameArt](https://opengameart.org/content/cheers-0) | 1 | CC0 1.0 |
| cicada sounds | syncopika | [OpenGameArt](https://opengameart.org/content/cicada-sounds) | 1 | CC0 1.0 |
| cricket sounds | syncopika | [OpenGameArt](https://opengameart.org/content/cricket-sounds) | 1 | CC0 1.0 |
| Crow caw | zeroisnotnull | [OpenGameArt](https://opengameart.org/content/crow-caw) | 1 | CC0 1.0 |
| Crunch sounds (cucumber) | cogitollc | [OpenGameArt](https://opengameart.org/content/crunch-sounds-cucumber) | 1 | CC0 1.0 |
| Dog barking mono | HaelDB | [OpenGameArt](https://opengameart.org/content/dog-barking-mono) | 1 | CC0 1.0 |
| Dog sounds | pauliuw | [OpenGameArt](https://opengameart.org/content/dog-sounds) | 2 | CC0 1.0 |
| Door Lock Sounds | Cough-E | [OpenGameArt](https://opengameart.org/content/door-lock-sounds) | 1 | CC0 1.0 |
| Dripping water loop | qubodup | [OpenGameArt](https://opengameart.org/content/dripping-water-loop) | 1 | CC0 1.0 |
| Earthquake and Open sesame | mieki256 | [OpenGameArt](https://opengameart.org/content/earthquake-and-open-sesame) | 1 | CC0 1.0 |
| Fantasy Sound Effects (Tinysized SFX) | Vehicle | [OpenGameArt](https://opengameart.org/content/fantasy-sound-effects-tinysized-sfx) | 1 | CC0 1.0 |
| Fire Crackling | AntumDeluge | [OpenGameArt](https://opengameart.org/content/fire-crackling) | 1 | CC0 1.0 |
| Fireball | diligentcircle | [OpenGameArt](https://opengameart.org/content/fireball-1) | 1 | CC0 1.0 |
| Fireplace Sound loop | PagDev | [OpenGameArt](https://opengameart.org/content/fireplace-sound-loop) | 1 | CC0 1.0 |
| Frog Croaks | EZduzziteh | [OpenGameArt](https://opengameart.org/content/frog-croaks) | 2 | CC0 1.0 |
| Grasshopper | AntumDeluge | [OpenGameArt](https://opengameart.org/content/grasshopper) | 1 | CC0 1.0 |
| growl | OpenGameArt | [OpenGameArt](https://opengameart.org/content/growl) | 1 | CC0 1.0 |
| Ice breaking/shattering | IgnasD | [OpenGameArt](https://opengameart.org/content/ice-breakingshattering) | 3 | CC0 1.0 |
| Ice spells | bart | [OpenGameArt](https://opengameart.org/content/ice-spells) | 2 | CC0 1.0 |
| Iron Door | themightyglider | [OpenGameArt](https://opengameart.org/content/iron-door) | 1 | CC0 1.0 |
| Monster or beast sounds | pauliuw | [OpenGameArt](https://opengameart.org/content/monster-or-beast-sounds) | 1 | CC0 1.0 |
| Object Dropping into Water | angeloyazar | [OpenGameArt](https://opengameart.org/content/object-dropping-into-water-0) | 1 | CC0 1.0 |
| Park ambiences | Thimras | [OpenGameArt](https://opengameart.org/content/park-ambiences) | 2 | CC0 1.0 |
| Rain (loopable) | Ylmir | [OpenGameArt](https://opengameart.org/content/rain-loopable) | 1 | CC0 1.0 |
| Rain + Long Thunder | WuxiaScrub | [OpenGameArt](https://opengameart.org/content/rain-long-thunder) | 1 | CC0 1.0 |
| Ribbit Frog Sounds | EZduzziteh | [OpenGameArt](https://opengameart.org/content/ribbit-frog-sounds) | 1 | CC0 1.0 |
| Sea and river wave sounds | RandomMind | [OpenGameArt](https://opengameart.org/content/sea-and-river-wave-sounds) | 1 | CC0 1.0 |
| Sheep Baa | AntumDeluge | [OpenGameArt](https://opengameart.org/content/sheep-baa) | 1 | CC0 1.0 |
| Short wind sound | remaxim | [OpenGameArt](https://opengameart.org/content/short-wind-sound) | 1 | CC0 1.0 |
| Solo Seagull Sound Effects | Rango Mango | [OpenGameArt](https://opengameart.org/content/solo-seagull-sound-effects) | 2 | CC0 1.0 |
| Storm Arwen 2022 | Tsorthan Grove | [OpenGameArt](https://opengameart.org/content/storm-arwen-2022) | 1 | CC0 1.0 |
| Swamp Environment Audio | LokiF | [OpenGameArt](https://opengameart.org/content/swamp-environment-audio) | 2 | CC0 1.0 |
| Wind | IgnasD | [OpenGameArt](https://opengameart.org/content/wind) | 1 | CC0 1.0 |
| wind1 | Luke.RUSTLTD | [OpenGameArt](https://opengameart.org/content/wind1) | 1 | CC0 1.0 |
| matchstick | scalywhale | [Freesound](https://freesound.org/s/423810/) | 1 | CC0 1.0 |
| matchstick | miekyj | [Freesound](https://freesound.org/s/326463/) | 1 | CC0 1.0 |
| wolf\_howl | Kingcornz | [Freesound](https://freesound.org/s/378334/) | 1 | CC0 1.0 |
| 120827 Raccoon, bark, screech, yelp, squeal, backyard, Toronto.wav | TRP | [Freesound](https://freesound.org/s/616622/) | 1 | CC0 1.0 |
| 230127 Raccoon calls, noisy world, EMT272s, roof, Toronto 10pm | TRP | [Freesound](https://freesound.org/s/717839/) | 1 | CC0 1.0 |
| Angry Elephant.aiff | Danjocross | [Freesound](https://freesound.org/s/507467/) | 1 | CC0 1.0 |
| Bee Buzz | AKkingStudio | [Freesound](https://freesound.org/s/582683/) | 1 | CC0 1.0 |
| Bee Buzzing | JonCon\_Library | [Freesound](https://freesound.org/s/481647/) | 1 | CC0 1.0 |
| Big Lion Roar | \_justMonke\_ | [Freesound](https://freesound.org/s/611721/) | 1 | CC0 1.0 |
| Bird 02.wav | LilMati | [Freesound](https://freesound.org/s/519105/) | 1 | CC0 1.0 |
| CanaryArtie-2.wav | ReadeOnly | [Freesound](https://freesound.org/s/85402/) | 1 | CC0 1.0 |
| cat meow | tuberatanka | [Freesound](https://freesound.org/s/110011/) | 1 | CC0 1.0 |
| Cat Yowl 5.wav | HenKonen | [Freesound](https://freesound.org/s/682082/) | 1 | CC0 1.0 |
| catHisses1.wav | Zabuhailo | [Freesound](https://freesound.org/s/146963/) | 1 | CC0 1.0 |
| Caw.ogg | egomassive | [Freesound](https://freesound.org/s/536732/) | 1 | CC0 1.0 |
| Chain Rattling - 1 | Roxis\_Boy | [Freesound](https://freesound.org/s/401622/) | 1 | CC0 1.0 |
| Cow Moo 2 | invertedturtle | [Freesound](https://freesound.org/s/546479/) | 1 | CC0 1.0 |
| cows\_mooing\_mono\_4824.wav | Mystikuum | [Freesound](https://freesound.org/s/401636/) | 1 | CC0 1.0 |
| crdn\_cinematic\_heavy\_drums - 14.wav | choomaque-crispydinner | [Freesound](https://freesound.org/s/577408/) | 1 | CC0 1.0 |
| Creaking Wood | Breviceps | [Freesound](https://freesound.org/s/456814/) | 1 | CC0 1.0 |
| crow.wav | nigelcoop | [Freesound](https://freesound.org/s/75162/) | 1 | CC0 1.0 |
| Crumpling Paper | OwlStorm | [Freesound](https://freesound.org/s/151231/) | 1 | CC0 1.0 |
| Dolphin screaming underwater in Caribbean Sea (Mexico) | felix.blume | [Freesound](https://freesound.org/s/161691/) | 1 | CC0 1.0 |
| elephant\_sad.wav | Brazilio123 | [Freesound](https://freesound.org/s/663855/) | 1 | CC0 1.0 |
| goat2.mp3 | saha213131 | [Freesound](https://freesound.org/s/691476/) | 1 | CC0 1.0 |
| gorilla.wav | stamperadam | [Freesound](https://freesound.org/s/59834/) | 1 | CC0 1.0 |
| Gorillaschrei.wav | J0ck0 | [Freesound](https://freesound.org/s/397054/) | 1 | CC0 1.0 |
| hawk.wav | denalwa | [Freesound](https://freesound.org/s/582183/) | 1 | CC0 1.0 |
| hiss2.wav | Reitanna | [Freesound](https://freesound.org/s/343927/) | 1 | CC0 1.0 |
| Horse | poodaddy69 | [Freesound](https://freesound.org/s/521246/) | 1 | CC0 1.0 |
| Horse(snort)\_3.wav | o\_ciz | [Freesound](https://freesound.org/s/475483/) | 1 | CC0 1.0 |
| howl.wav | taure | [Freesound](https://freesound.org/s/369589/) | 1 | CC0 1.0 |
| MACHADO\_JOANNA\_2018\_2019\_GONG.wav.wav | iut\_Paris8 | [Freesound](https://freesound.org/s/466768/) | 1 | CC0 1.0 |
| Mallard Duck Quack Flying Away.wav | WavJunction.com | [Freesound](https://freesound.org/s/456770/) | 1 | CC0 1.0 |
| Mooring Rope.wav | Rmutt | [Freesound](https://freesound.org/s/145721/) | 1 | CC0 1.0 |
| Mouse squeak.m4a | KingdomEclectic | [Freesound](https://freesound.org/s/435708/) | 1 | CC0 1.0 |
| Mouse Squeaks.wav | shyguy014 | [Freesound](https://freesound.org/s/463789/) | 1 | CC0 1.0 |
| Mystic Power Taiko Tiko Bass Kick Drum - Nova Sound | NovaSoundTechnology | [Freesound](https://freesound.org/s/347126/) | 1 | CC0 1.0 |
| Owl Hoot | Breviceps | [Freesound](https://freesound.org/s/465697/) | 1 | CC0 1.0 |
| Owl.wav | Rehanjo | [Freesound](https://freesound.org/s/593603/) | 1 | CC0 1.0 |
| owl\_hooting\_000102\_0145S3 002-070 000-002 037-044.wav | Gerent | [Freesound](https://freesound.org/s/558397/) | 1 | CC0 1.0 |
| Pig - Multiple Breaths 1 - 96kHz.wav | JarredGibb | [Freesound](https://freesound.org/s/233186/) | 1 | CC0 1.0 |
| Pig Oink | qubodup | [Freesound](https://freesound.org/s/442906/) | 1 | CC0 1.0 |
| Pig Sound | qubodup | [Freesound](https://freesound.org/s/442905/) | 1 | CC0 1.0 |
| poujade\_eva\_2020\_2021\_RoarOfLion(son2).wav | iut\_Paris8 | [Freesound](https://freesound.org/s/567803/) | 1 | CC0 1.0 |
| Pouring Earl Grey Tea.mp3 | Honokuropanda | [Freesound](https://freesound.org/s/685933/) | 1 | CC0 1.0 |
| quack quack.SRBD.wav | martian | [Freesound](https://freesound.org/s/547601/) | 1 | CC0 1.0 |
| Rat.ogg | egomassive | [Freesound](https://freesound.org/s/536753/) | 1 | CC0 1.0 |
| Red Shouldered Hawk cry D100 APRIL 10 2023.WAV | kvgarlic | [Freesound](https://freesound.org/s/683743/) | 1 | CC0 1.0 |
| ROBIN SONG.mp3 | tubbers | [Freesound](https://freesound.org/s/276560/) | 1 | CC0 1.0 |
| Sea Lion screaming in Caleta Portales (Chile) | felix.blume | [Freesound](https://freesound.org/s/499564/) | 1 | CC0 1.0 |
| SHIP SOUND REQUEST!.wav | hello\_flowers | [Freesound](https://freesound.org/s/31006/) | 1 | CC0 1.0 |
| Snake Hiss | xoiziox | [Freesound](https://freesound.org/s/553374/) | 1 | CC0 1.0 |
| sweeping\_tile\_floor\_with\_broom.wav | daboy291 | [Freesound](https://freesound.org/s/138067/) | 1 | CC0 1.0 |
| Three dull thumps with hammer | Mafon2 | [Freesound](https://freesound.org/s/264879/) | 1 | CC0 1.0 |
| Tiger Growl | peenois | [Freesound](https://freesound.org/s/496131/) | 1 | CC0 1.0 |
| Two Ground Squirrels Interacting | burgersmoke | [Freesound](https://freesound.org/s/640994/) | 1 | CC0 1.0 |
| whale song | muri\_kuri | [Freesound](https://freesound.org/s/684188/) | 1 | CC0 1.0 |
| wolf 2.wav | genel | [Freesound](https://freesound.org/s/399186/) | 1 | CC0 1.0 |
<!-- SOUND5:END -->

## Music samples (tools only; not in the game)

The MUSIC4 listening sampler (`tools/music/`, 2026-12-09) plays notes from **VS Chamber Orchestra: Community Edition** (Versilian Studios;
recorded by Sam Gossner and Simon Dalzell, the upright piano by Simon Dalzell of Ivy Audio), [github.com/sgossner/VSCO-2-CE](https://github.com/sgossner/VSCO-2-CE),
CC0 1.0, [`licenses/vsco-2-ce-CC0-1.0.txt`](licenses/vsco-2-ce-CC0-1.0.txt). No credit is required; it is given as the set asks. 115 notes are
trimmed, made mono and encoded as Opus by `tools/music/build_samples.js` (record: `tools/music/manifest.json`); the audio is not in the repository.

The B renders on the map-music listening page (AICAP2, 2026-12-16; tentative, not in the game) play the same notes through **MS_General v0.1**,
the SoundFont MuseScore 3 ships as `share/sound/FluidR3Mono_GM.sf3` (github.com/musescore/MuseScore, branch 3.x), MIT. Its licence file asks that
these notices travel with any work made from it: FluidR3 (original version) © 2000-2002 Frank Wen; mono conversion (FluidR3Mono) © 2014-17
Michael Cowgill; adaptation for MS_General © 2018 S. Christian Collins; Temple Blocks instrument © 2002 Ethan Winer; Drumline Percussion © 2016
Michael Schorsch. The same file calls this alpha's licensing provisional: check it again, and keep this paragraph, before a B track ships. Tried
beside it and not chosen: GeneralUser GS 2.0.3 (S. Christian Collins, its own licence). Neither SoundFont is in the repository
(`tools/music/gm_render.mjs` reads one from disk).

## Code

- **GSAP** 3.13.0 and its Flip plugin, © GreenSock, under the terms at https://gsap.com/standard-license (`gsap.min.js`, `Flip.min.js`).
- **Supabase JS** client (`supabase.umd.js`), MIT.

Tools we run, not shipped (2026-12-16, AICAP2):
- **libimagequant** (Kornel Lesiński; GPL-3.0 or commercial) through the **imagequant** Python package (© Wanadev, BSD-3-Clause), `pip install imagequant`: the scene finish of `tools/art/pixelize.py --colours`. The pictures it makes are ours; none of its code is in the repository or the game.
- **SpessaSynth** (`spessasynth_core`, spessasus, Apache-2.0), installed outside the repository: plays the SoundFont in `tools/music/gm_render.mjs`.
- **Matchering 2.0** (Sergree, GPL-3.0), `pip install matchering`: the optional tone match in `tools/music/gm_master.py --match`. Audio only passes through it.

## Working practices (ideas only; no code or text copied)

STACKS2 (2026-12-11) adapted a few practices into our own skills and workflow notes, written in our own words. The sources are MIT-licensed:

- **garrytan/gstack** (Garry Tan), MIT: the post-deploy canary and the retro (`tools/release/live_check.js`, `tools/release/canary.py`, `.claude/skills/retro`). Ideas adapted, no code copied.
- **Lauren Tan's pstack** (cursor/plugins, read via michael-denyer/pstack-claude), MIT: adversarial review, deslop, fixing the class of a repeated correction (`.claude/skills/interrogate`, the deslop step in `ship-change` and `merge-and-test`, `tools/merge/deslop.py`). Ideas adapted, no code copied.
- **mattpocock/skills** (Matt Pocock), MIT: root-cause debugging and the retro (`docs/workflows/engine.md` "Debugging", `.claude/skills/root-cause`, `.claude/skills/retro`). Ideas adapted, no code copied.

- **ast-grep** (ast-grep contributors), MIT: installed by `tools/bin/get-ast-grep.sh` (binary not committed); used by `tools/agent/funcs.py` and `callers.py`. No code copied.

HOOKS1 (2026-12-14) took these, in our own words:

- **anthropics/claude-code-security-review** (© 2025 Anthropic), MIT: its `/security-review` prompt (diff only, report only findings over 80% sure, exploit scenario, false-positive exclusions), adapted and tuned to our Supabase and save risks in `.claude/skills/security-review`. Prompt adapted, no code copied.
- **obra/superpowers** (Jesse Vincent), MIT: the agent report contract (DONE / DONE_WITH_CONCERNS / NEEDS_CONTEXT / BLOCKED) and the coordinator's ledger line (`docs/briefs/TEMPLATE.md`). Ideas adapted, no code copied.
- **anthropics/skills**, the `skill-creator` skill, Apache 2.0: the rules a skill file must meet, checked by our own `tools/ci/check_skills.py`. Ideas adapted, no code copied.

UITOOLS1 (2026-12-14) took these into `.claude/skills/ui-craft` (our own words) and `tools/ui/` (agents only; nothing ships in the game):

- **pbakaus/impeccable** (Paul Bakaus), Apache 2.0: its design detector, run unchanged and pinned through npx (`impeccable@4.13.14`) by `tools/ui/detect.py`, not vendored; its craft floor, layout pass and critique rubric (cognitive load, Nielsen heuristics) adapted into the skill. No code or text copied.
- **wondelai/skills**, the `refactoring-ui` skill (after Wathan and Schoger's *Refactoring UI*), MIT: hierarchy levers, grey-first and the squint test (`tools/ui/squint.py`, our own code). Ideas adapted, no code copied.
- **vercel-labs/web-interface-guidelines** (Vercel), MIT: the phone rules (touch targets, safe areas, tabular numbers, motion). Ideas adapted, no text copied.
- **gabelul/pixelslop** (Gabi, Booplex), Apache 2.0: reviewing a screen through player personas. Idea adapted, no code copied.
