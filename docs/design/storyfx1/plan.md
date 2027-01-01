# STORYFX1: the story gets pictures you can touch (2027-01-02)

Owner 02:43: "if deserved, I want a good nice effect. Like for earthquake, or for story telling purposes: night sky, comets, shining algae in the waves, fire burning, construction noises... etc. - a good amount of them to make our story from 0-40+ interactive and entertaining".

**Refers to:** (a) Night in the Woods: things in a small scene answer a poke · (b) Juice (Jonasson and Purho): nothing in the rules changes, the response does; staging (Disney): the turn falls on the line that is about it. Research: `docs/knowledge/story-scenes.md` (titles only).

## Rules for every scene
- One turn that falls on a line, one toy, one sound. It gets to its turn by itself; the toy brings it early.
- A tap on the toy plays. A tap anywhere else turns the page. A drag plays and never turns the page.
- Big beat: behind the speakers, whole on a phone (they stand below it). Small beat: a strip over the line, 6 s at least, gone with the talk; the map under it stays open.
- Effects None or reduced motion: the turned picture, still; the toy still answers. Low: 20 frames a second, no shake. The shake is 0.75 s, 3 to 7 px, and only on the picture, never on the page.

## Every beat of Maps 0 to 49
Before this package every big beat showed its map's still picture behind the speakers, every small one only its line in the dock.

| Map | It says | Deserves | The picture | The toy |
|---|---|---|---|---|
| 0 | the Marshal's welcome, "training is over" | nothing | a new player has enough to look at | |
| 1, 2, 4, 5 ... | guide tips (one line on the rules) | nothing | a tip is to be read | |
| 3 | "Lovely bridge. Shame about the river." | **new: dry river** | a fine stone bridge over cracked ground, one cloud | squeeze the cloud: drops, flowers, a pool |
| 6 | "It's not a pad now. It's a mat." | reuse: dry river | lily pads on the dry bed; they float once it rains | the same |
| 7 | nobody has the river | **new: fireflies** | on the last line they fly in one line, the way the river went | they come to your finger |
| 9 | "The water may be lost." | reuse: echo | a black cave; the echo lights the walls it passes | call |
| 12 | the heron, "now I'm just standing" | nothing | the joke is that nothing moves | |
| 14 | "This is where our river meets the sea." | **new: shining algae** | night sea at the grotto's mouth, waves that light as they break; on "in the same direction" two lights swim side by side | draw light in the water |
| 15 | "arguing about soup" | reuse: fire | a soup pot over the fire on the beach | stir: it boils over |
| 18 | Aurelia looks for her Warlord | **new: rain that stops** | rain in the canopy, then sun and a rainbow | tip the leaf that filled up |
| 21 | "You're standing in our river." | **new: snow and lantern** | on that line the wind sweeps the snow off the dry bed, a stranded boat in it | swing the lantern |
| 24 | "Truce letters!" | **new: a bridge goes up** | red and blue camp lay planks toward each other; a mouse runs the first letter across | lay a plank |
| 27 | "just finishing the argument" | nothing | the line is the joke | |
| 28 | the old painting | **new: sandstorm** | the storm clears line by line: the river, otters and birds, into the sun; they fade one by one on "or because they were?" | wipe the dust away |
| 30 | tar is "nearly water. Slower." | nothing | | |
| 33 | the fish hold a meeting | reuse: algae | bubbles and light under the kelp | stir |
| 35 | "That's our river!" | **new: echo** | the sound goes round the walls; on "old bones" the fish light up, all facing one way, and swim on a little | call into the cave |
| 36 | Pip is lost in the right direction | **new: building site** | a crane, beams, hammers in the breach; both peoples' pennant on top | let the beam go |
| 39 | both sides lose their children's manners | **new: earthquake** | the volcano clears its throat: dust, rolling stones, lamps swing | stamp your foot |
| 42 | one letter, sold twice | **new: fire** | two letters over a brazier; on "Strike the standards" both banners fall | feed the fire |
| 45 | "No jokes today." | reuse: lantern | quiet snow | swing it |
| 48 | "To the desert." | reuse: sandstorm | it clears over the dunes | wipe |
| 49 | the river runs up the hill | **new: night sky** | the hill, the water climbing, the light over the desert, a comet (the night picture this beat was missing) | make a wish: it stays as a star |

12 scenes, 18 beats; 6 of them used twice. Every one plays again from Codex, Maps, "Story so far".

## Made of
`bramblewood-storyfx.js`: one canvas at twice the picture's pixels, 30 frames a second. Backdrops: eight battle pictures the game had; the night hill, the sea, the painted wall and the stone bridge are painted in code. 34 short recordings in `assets/snd/story.*.mp3` (496 KB, fetched when a scene opens; `tools/audio/story.json`, CC0, CREDITS.md). No PixelLab press.
