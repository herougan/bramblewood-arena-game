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
