# VILLAGE1: the village as main menu (brief, 2026-12-30)

Owner 12-30 17:42 (docs/owner/messages-2026-12-27-to-30.md, picture beside it), 12-27 item 6, decision NAVMAP2-1 a. Knowledge: docs/knowledge/village-hub.md, fanfare.md. Base: the mock-up docs/design/navmap2-mock, groups in docs/design/navmap2-2026-12-30.md.

## His points
1. More ideas; a fleshed-out UI. 2. Effects and rewarding moments, with very careful thought about when fanfare happens. 3. When each place is unlocked. 4. More pieces of art (port, lighthouse ...), made one by one so they can be put together again. 5. The scene's colours do not go with the bars. 6. No seams or cut-off pictures; no mountain where the sea should be.

## Art kit (VILLAGEART1)
- **Ground plates, each ONE picture, no buildings:** wide 344 x 192 (sea and cove on the left, a harbour headland, a green with a crossroads, the road leaving top right, a low hill, forest edge) and tall 192 x 344 for phones, the same place. The sea runs to the left edge and to the horizon: nothing in it but water.
- **Far layer:** sky (late afternoon, dusk, night) and a faint two-tone skyline as its own strip, wider than the scene.
- **Front layer:** a hedge strip with a clear top edge.
- **Pieces, background removed, own foot and a short shadow to the lower right, light from the upper left, the same pixel grid as the ground:** each place in 3 ages (plot with stakes and rope, simple, grown): Notice Board, Camp, Market, Arena, Library, Tavern; one age: Expedition gate, port with jetty, lighthouse, boats (3), windmill, well, bridge, stone circle with blue flame, watchtower, shrine, beehives, nest tree, forge chimney, greenhouse, statue plinth, signpost, lamp posts (lit / unlit), carts, crates, fishing nets, flower beds, trees (6), rocks (4), fences, bunting, market stalls (3), campfire, smoke and birds as small loops.
- **Palette:** 48 colours that include the bars' creams and browns (tokens in arena_template.html); deliver it as a strip.
- `art/village/kit/<piece>.png` + `kit.json` (name, size, foot anchor x / y, layer, ages, the map that opens it) and a script that puts a layout together (`tools/art/village_compose.py`), so any layout is a list of pieces.

## Design (VILLAGE1)
- Ten ideas for the page, each a small picture and two lines, my pick marked. - The final page at 390 and 1366 from the kit: bars and scene in one palette (show two ways: the scene graded to the bars; the bars as carved wood on this page), labels, what each place opens, the next fight as the main button.
- A table of places: opens after which fight (use what FEATURE_SPOTS already does; the first visit comes after the tutorial, with the Road and a campfire only), what it looks like as a plot, simple, grown, what the player can do there on day one.
- A table of moments: every fanfare with its size 0-4 from fanfare.md, trigger, length, sound, what happens the second time, reduced motion, and what does NOT get one.
- Ages of the village (4) tied to the road, each with one visible change to the whole scene.
