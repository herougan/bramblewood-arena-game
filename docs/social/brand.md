# Social brand rules (package SOCIAL1, 2026-12-09)

The game's own look (`docs/style-guideline.md` section 1, tokens in `arena_template.html`), carried to 1080x1920 posts. The designer agent owns this file and `tools/social/cover.html`.

## Type (from `fonts/`, the game's three families; no fourth)
| Use | Font | Size at 1080x1920 |
|---|---|---|
| Hook (first 1.5 s), cover title, CTA | **Baloo 2 ExtraBold** (800) | hook libass 190 (78 px caps), cover title 128 px, CTA 88 px |
| Burned-in captions | Baloo 2 ExtraBold | libass 124 (51 px caps): never smaller |
| Sub-lines, URL chip | Nunito ExtraBold (800) | 42-50 px |
| Wordmark only | MedievalSharp | 68 px (cover), 104 px (end card) |

`edit.py` converts these woff2 files to TTF with unique family names (`Bramble Caption`, `Bramble Body`, `Bramble Mark`) so libass picks the exact weight.

## Colour
| Token | Hex | Use |
|---|---|---|
| `--page-wood` | `#2f2013` | caption box (about 89% opaque), text strokes, end card ground |
| `--page-wood-2` | `#4a3520` | end card glow |
| `--page-ink` | `#f5ecd6` | titles, wordmark |
| `--accent-ink` | `#fff6e4` | caption and hook text |
| `--gold` (dark theme) | `#e8c15c` | the one key word (`*word*`), tutorial kicker, CTA |
| `--page-mint` | `#8fbf9f` | secret kicker, end card small line |

Contrast on wood (WCAG ratio, computed): accent ink 14.6:1, page ink 13.4:1, gold 9.1:1, mint 7.6:1. One gold word per line at most.

## Layout
- **Safe area:** nothing to read in the top 180 px, the right 120 px or the bottom 320 px (TikTok's buttons and caption; Reels is similar). Text columns run x 60-960 (cover) or 150-930 (captions).
- **Instagram grid:** the cover's kicker, title and art sit inside the 3:4 crop (y 240-1680).
- **Cover:** a frame of the post (punched in where it helps) under a wood scrim; kicker chip (gold "Tutorial NN", mint "Secret NN"), a 2-line title, an optional sub-line, an optional tilted card sticker (`/assets/cards/<id>`, gold frame), the acorn mark + wordmark at the bottom of the safe area.
- **End card (1.5-2 s):** the acorn shield (`electron/build/icons/512x512.png`), the wordmark, the CTA in gold, the URL chip `bramblewood-arena.vercel.app`, one small line. The post's own frame shows through, blurred, at 22%.
- **Captions:** one idea each, at most 2 short lines, on for at least 1.4 s. Put them where the game's own coach tips are not (`pos` top / low / mid).
- Check with `node tools/social/cover.js --spec '{...}' --guides`.

## Never
- The watermarked stock image; art that is not the game's own.
- A real brand's name or look (the Easter eggs' inspirations stay internal).
- Emoji in burned-in text (libass draws them as boxes); emoji are fine in the post copy.
