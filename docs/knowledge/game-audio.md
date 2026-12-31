# Game audio: why a synthesised cue sounds cheap, and what card games do

Package SOUND3, 2027-01-01. Owner 01-01 03:43: "claude uses some basic library that sounds very AI. Can we have access to more interesting sounds".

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
Our made tunes moved 2.5 dB between soft and loud; played by recordings with phrasing they move 5 to 7. A recorded take costs the page less than a made cue, and a small hit's body lies under 300 Hz: without a bright contact a phone does not play it (`docs/design/sound3-2027-01-01.md`).
