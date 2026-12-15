# docs/screens: kept pictures (WebP only)

Since 2026-12-15 (package AGENT2, owner 12-15 17:28: "Why is the game so big. Can we think of shrinking it to <1gb") this folder keeps:
- every picture a tracked doc, decision, tool or test links to by name;
- the effect clips and sheets the effects catalogue (`docs/effects-catalogue.md`) shows;
- the newest picture of each screen from the week before the cut (a "before" dropped when its "after" exists).

Everything is WebP: lossless when a picture has at most 4,096 colours (pixel art, flat UI, every GIF frame; GIFs became animated WebP), quality 90 otherwise. The other 2,572 pictures (937 MB) left the tree, not the history:
```bash
git ls-tree -r --name-only 4e824e5d8 docs/screens            # every picture as it was before the cut
git show 4e824e5d8:docs/screens/<folder>/<file>.png > /tmp/x.png
```
Rules (checked by `tests/size-budget-2026-12-15.js`):
- Tests never write here: their pictures go to `tests/out/` (gitignored).
- To keep a picture: `python3 tools/shot.py ... --out docs/screens/<pkg>` (writes WebP), or `python3 tools/agent/webp.py <picture> --to docs/screens/<pkg>`.
- A generator that writes PNG or GIF here (the dated `tools/*_gif_*.js`, `tools/*_frames_*.js`): convert its output with `tools/agent/webp.py --rewrite --delete` before committing.
