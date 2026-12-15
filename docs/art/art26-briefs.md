# ART26 (2026-12-07): battle floors, scenes and board frames

Generator: PixelLab Pro (no purchase; 10 generations per click, 256x256 gives one picture, 128x128 a 4-up sheet), run in the owner's Chrome (the built-in browser pane could not save downloads). Finish: 256 px picture resized to 128 (box), 64 colours, doubled nearest to 256 palette PNG (battlefields, frames); scenes are one 128 px cell of the 4-up sheet (pick in brackets). Common ending of battle-floor prompts: "clean dark outlines, rich readable palette, warm slightly muted colours, one bright accent, ..., a full scenic background filling the whole frame, no text".

## Battle floors (art/battlefields/<id>.png), prefix "Pixel art battle arena background, a wide open flat <ground> in the lower middle seen from slightly above"
- marena: sunken round arena ringed by a low curved wall of mossy stone blocks, wooden banner poles with plain cloth pennants, torches at the rim, dusk sky and hills.
- mabyss: pale silt on the ocean floor, pink and violet tube corals and sea fans, smooth boulders, shafts of light, a far glowing jellyfish.
- mg (Smugglers' Grotto): wet sand and old planks, sea cave with a small dock, barrels, crates, rope, hanging lanterns, a rowing boat, moonlit sea opening.
- mz (Mycelium Deep): dark damp soil, cavern of giant glowing teal and violet mushrooms, white fungus threads, spores.
- ms (Frigate Rock): grey rock ledge on a lone sea stack, grassy tufts, thrift flowers, driftwood, waves below, sunset.
- mx (Volcano Lair): dark basalt floor inside a lava tube, winding lava stream, embers, rock columns.
- mm (Murgle Mayhem): second take, "seen straight on from a low bank with a visible far horizon", mossy mud, frog pond, giant lily pads, cattails, toadstools. (First take was top-down and was rejected.)
- m23 (Goldfeather Siege): trampled tan field, golden-banner hill fort with log palisade, wooden towers and ladders, banners without writing.
- m24 (Goldfeather Keep): pale flagstone courtyard of a small stone keep, round towers, arched gate, gold and cream banners, planters, barrels.
- mtut: grassy clearing with a worn dirt patch, ring of bramble hedges with red berries, morning mist, sunrise.
- tw (Babel Spire): circular pale stone floor with a faint blue ring, tower chamber, tall arched windows, spiral stair, blank banners, blue crystals.
- muc (Undercroft): worn flagstones, underground crypt hall with brick arches, roots through the ceiling, cobwebs, urns, wall torches.
- mdg (Drill Grounds): packed sandy dirt square, straw dummies on posts, target boards, rail fence, banner rack, watchtower, hillside.
Spares not wired (generated for ids that turned out to be mapped elsewhere): hot springs, frozen hollow, farm with scarecrow, dark bog with marsh lights. They remain in the PixelLab gallery.

## Scenes (art/scenes/<slug>-bg|floor.png), the ART16 template ("Pokemon-style pixel art battle backdrop ... an empty open middle ground left clear for a battle, no creatures, no people, no text" / "battlefield ground texture seen from a high three-quarter angle ... a flat open area in the middle")
meadow (bg A, floor A): sunny flower meadow at a forest edge. river (bg A, floor A): slow river bank, willows, reeds. seacliff (bg C, floor A): pale sea cliffs, foam, sunset. mushroom (bg A, floor A): glowing toadstool grove. savanna (bg A, floor A): golden grass, acacia and baobab. springs (bg A, floor B): steaming turquoise pools in snow. taiga (bg A, floor A): snowy spruce forest, frozen stream.
SCENE_OF_MAP: m1 ml meadow; mf mp river; mc ms seacliff; mu mz mushroom; m5 savanna; m22 springs; mt taiga. (A scene only shows on a map with no battle-floor picture, so these are mostly fallbacks.)

## Board frames (art/boardframes/, NOT switched on; ART19_FRAME unchanged), prefix "Pokemon-style pixel art ornamental square picture frame seen straight on, a thick border all around made of ..., the whole centre is a flat very dark empty square, ..., symmetrical, no text"
lily-pond (lily pads, pink lilies, dragonfly), autumn-leaf (red and gold maple leaves, acorns), cloud-stone (carved cloud blocks, gold stars), honeycomb (honey cells, yellow flowers), driftwood (planks lashed with rope, shells, orange starfish), bramble (red-berry brambles). Contact sheet: docs/art/art26-frames-contact.webp.
