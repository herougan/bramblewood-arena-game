# Village kit (VILLAGEART1, 2026-12-30)
One pixel grid, one light (upper left), one 48-colour palette (`palette.json`, the first rows are the bars' creams and browns).
- `ground-wide.png` 512x288 and `ground-tall.png` 384x688: each ONE picture, nothing is joined to it. (The brief's 344x192 was too small: six places covered the whole green.) Show at whole-number scale.
- `<piece>.png` + `kit.json`: size, foot anchor, layer (1 flat, 2 standing, 3 flying), group, ages (0 plot, 1 simple, 2 grown). `map` is empty: the village design sets when a place opens.
- `layouts.json`: the two proof layouts. `python3 tools/art/village_compose.py wide out.png` composes one (shadows are added there).
- Sources: `tools/art/village_prompts.json` (prompt per PixelLab sheet), `tools/art/village_cut.py` (which cell became which piece).
