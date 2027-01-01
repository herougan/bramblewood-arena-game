# Game audio: why a synthesised cue sounds cheap, and what card games do

Packages SOUND3 and SOUND5, 2027-01-01. Owner 01-01 03:43: "claude uses some basic library that sounds very AI. Can we have access to more interesting sounds".

## How far this was read
Five web searches. They gave an agent **titles and links only**: nothing below that carries a link was read, so no claim here rests on one. The links are the reading list for whoever can open them, each with its question. What we do rely on is marked **measured** (our own numbers) or **practice** (common craft, unsourced; judge by ear).

| Seen as a title | Question for the page |
|---|---|
| [Meet the sound team behind Hearthstone's harmonic design](https://hearthstone.blizzard.com/en-us/blog/23964694/) | are cues tuned to the music's key, and which are recorded objects? |
| [The Power of Pitch Shifting (Game Developer)](https://gamedeveloper.com/audio/the-power-of-pitch-shifting) | how much random pitch before a sound changes its character? |
| [Procedural game sound design (A Sound Effect)](https://www.asoundeffect.com/procedural-game-sound-design) | when is synthesis the better choice? |
| [How to design a weapon sound for video games (Splice)](https://splice.com/blog/design-weapon-sound-video-games/) | which layers, how long each? |
| [Slay the Spire with Clark Aboud (podcast)](https://audioboom.com/posts/7121456) | how many instruments, how were loops kept fresh? |
| [Balatro: feedback guide (Blake Crosley)](https://blakecrosley.com/guides/design/balatro) | how the pitch climbs through a scoring chain (the coordinator read this page for feedback on 12-30, not for sound) |
| [54 casino sound effects (Kenney)](https://opengameart.org/content/54-casino-sound-effects-cards-dice-chips), [Casino Audio](https://kenney.nl/assets/casino-audio) | what was recorded, with what? The licence files themselves were read in the repository: CC0 |
| [Opus on caniuse](https://www.caniuse.com/opus), [WebKit 238546: WebM Opus inconsistent in Safari 15.4](https://bugs.webkit.org/show_bug.cgi?id=238546) | from which iOS version does `decodeAudioData` take Ogg Opus? |

## Free sound libraries we can reach (SOUND5, 2027-01-01)
Only GitHub and npm are open from this machine. Licences as the source's own file says; "looked at" means its licence and list were read, "used" that recordings of it are in the game.

| Source | Licence, as its file says | Size | Good for | |
|---|---|---|---|---|
| **github.com/zuujis-cc0** `opengameart-sound-effect`, `-2` to `-12` | LICENSE: CC0 1.0 code; README names author and page of each pack | 887 packs, 11,614 audio files, several GB | nearly everything: animals, weather, water, rock, chains, doors, crowds, loops | **used** |
| github.com/zuujis-cc0 `opengameart-music-*` | same | 61 repositories seen, 44 GB | CC0 music, not listened to or sorted | found |
| **github.com/patrick-hanley/sound-picker** | README: "All sounds are CC0 from Freesound"; `library.json` has page, author, licence | 556 noises, about 2,300 recordings, a listener marked 921 "keep" | animal calls; 16 kHz, so dull for water or metal | **used** |
| **github.com/ChrisWu132/game-sfx** (npm `game-sound-effects`) | README: sounds CC0 1.0; `more-sounds.json` names each source | 997 sounds, 39 MB | trimmed one-shots; 97 from Freesound through FSD50K | **used** |
| github.com/moyuwanq-ai/moyutv-sound-library | README and `attribution.csv`: each CC0, with Freesound page | 500 WAV, 301 MB | thunder, rain, waves, fire, foley, cities at full quality | looked at |
| github.com/lavenderdotpet/CC0-Public-Domain-Sounds | LICENSE: CC0 1.0 code; packs not all named by author | 4,504 files, 1.1 GB | Kenney, rubberduck, mechanisms, paper | looked at |
| github.com/novincode/atomcut-library | `pack.json` a pack: CC0-1.0 and author | 4,657 files, 79 MB, AAC | the same OpenGameArt packs, smaller | looked at |
| github.com/krillinai/SoundBook | README, SOURCES.md: CC0 | 305 WAV, 138 MB | interface, paper, doors | looked at |
| github.com/wandeber/sukuna-sounds | README: CC0; one record a file | 500 WAV, 43 MB | rubberduck and Kenney again | looked at |
| github.com/balandinodidonato/mountain-soundscapes-archive | LICENSE file, GitHub reads it as CC0 | 12 field recordings, 148 MB | streams on Skye, Himalaya; much wind in the microphone | looked at |
| github.com/sgossner VCSL, VSCO-2-CE; Kenney's packs | CC0 | see SOUND3 | instruments, cards, blows | **used** |

Not usable: npm `sounds-for-focus` (MIT code, no licence for each sound), ESC-50 (the set is non-commercial), Neuromancer56/MinetestAmbience (attribution and non-commercial sounds mixed in), BBC Sound Effects (not for commercial use, from memory), npm `@citedy/game-sounds` (its own text: sounds of Warcraft, StarCraft and others).

**What nobody here can rule out:** a page's uploader may have marked something CC0 that was not theirs. We took older uploads where there was a choice, and no Freesound upload from number 720,000 on, since that is when generated sounds begin to be common there (our guess at a line, not a measured one).

### What needs the owner's computer
freesound.org, sonniss.com and archive.org are refused here. Two things are worth an evening:
1. **Freesound, filter "Creative Commons 0"** (free account). Search, sort by rating, take WAV: `otter chirp`, `badger`, `hummingbird wings`, `beaver tail slap`, `toad close`, `whale song hydrophone`, `elk bugle`, `bison grunt`, `hyena laugh`, `castle gate chain`, `medieval crowd cheer`, `desert wind dune`, `cave drip stereo`, `jungle night`. Save with the number in the name (`123456_otter.wav`): the number is the proof of licence. Our otters borrow raccoons and squirrels, elk borrow goats.
2. **Sonniss GameAudioGDC bundles** (sonniss.com/gameaudiogdc, tens of GB a year). As far as we know (from memory; the licence came up as a [search title](https://licenseorg.com/guide/music-audio/sonniss) only, read the PDF in the bundle first) they are royalty-free for games without credit, but **not CC0**: the sounds may not be passed on as sounds, so raw files must never go into a public repository. From the file lists take creature designs, whooshes, magic and stone only, and ask first: it needs a private place for the sources.

## What makes a cue sound cheap (practice, with our measure where there is one)
1. **No transient detail.** A real tap starts with a millisecond of mess: contact, scrape, both materials. A swept oscillator starts with a smooth ramp.
2. **One layer.** Real blows have a contact (0-10 ms), a body (10-120 ms) and a tail (what falls, rings or settles).
3. **The same take each time.** Pitching one buffer by 2.5% keeps every other detail, and the ear hears a copy.
4. **No room.** A dry sound floats in front of the picture. One small shared room puts all of them in one place.
5. **One loudness.** If 1 damage and 12 damage differ by a decibel or two, the ear learns to ignore both.
6. **Music on a grid.** Same velocity curve, same length, every part on time.

## What it means for us
- **Layer, don't replace blindly:** recorded contact and body on top; the synthesised low boom may stay under a big hit (small recordings have little below 80 Hz).
- **Round robin:** 2-4 takes a cue, never the same twice running; ±3% pitch (blows ±6%), ±1.5 dB level.
- **Size with damage:** at least three steps (1-3, 4-7, 8+ or castle); bigger = lower, longer, louder.
- **One room for all**, a small send (under a fifth), none for UI ticks.
- **Duck** the ambience and the music under the few big moments only; fights' music sits lower than a menu's.
- **Keep magic synthetic.** Heal, freeze and shock have no real-world sound; a bell or a chime under them is enough.
- **Never wait for audio:** the old cue plays until the recording is there.
- **Format:** MP3, not Opus. Every browser we serve decodes it, and an old iPhone is where Ogg Opus fails. MP3 adds an unknown lead-in, so the file starts with a click that the page looks for: every take's place is counted from it.

## Do / don't
Do name the licence file of every take. Do measure (onset, brightness, crest, level against the old cue). Don't call a number "better": it finds faults, the owner's ears choose. Don't use Sonniss, NC or "free for personal use" packs.

## Not found
Any source we could open on how Hearthstone, Slay the Spire or Balatro made their cues. Any measured study on how much variation is enough.

## What we learned
SOUND5: a voice's first 60 to 150 ms are soft by nature, so an onset rule made for blows is wrong for it. A two-second howl matched by whole energy to a short cue came out 10 dB too quiet: match the loudest 200 ms. A loop needs no second request or second file: whole MP3s end to end in one file, and the page asks for a byte range.
Our made tunes moved 2.5 dB between soft and loud; played by recordings with phrasing they move 5 to 7. A recorded take costs the page less than a made cue, and a small hit's body lies under 300 Hz: without a bright contact a phone does not play it (`docs/design/sound3-2027-01-01.md`).
