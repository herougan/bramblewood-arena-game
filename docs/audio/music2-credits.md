# Music credits (package MUSIC2, 2026-12-07)

Every piece is an arrangement of a public-domain composition (composer dead over 100 years, or traditional). Nothing is sampled or downloaded: the game synthesises every note (`SONGBOOK` and `Music2` in `arena_app.js`). The arrangements (parts, harmony, counter lines, instrumentation) are ours.

| Key | Piece | Composer | Where it plays | Slider |
|---|---|---|---|---|
| `menu` | Morning Mood, from Peer Gynt (1875) | Edvard Grieg (1843-1907) | Main Menu and other pages | Menu music |
| `road` | Greensleeves (16th century) | Traditional (English) | Map and road, raids | Menu music |
| `camp` | Gymnopedie No. 1 (1888) | Erik Satie (1866-1925) | Camp Grounds (Camp, Nest, Forge, Codex, Shop) | Menu music |
| `battle` | Symphony No. 40 in G minor, first movement (1788) | Wolfgang Amadeus Mozart (1756-1791) | Fights | Battle music |
| `boss` | In the Hall of the Mountain King, from Peer Gynt (1875) | Edvard Grieg | Boss, elite, raid and world boss fights; any fight once a castle is under 30% or sudden death comes | Battle music |
| `victory` | Ode to Joy, Symphony No. 9 (1824), its closing phrase | Ludwig van Beethoven (1770-1827) | Victory sting | Battle music |
| `defeat` | Funeral March, Piano Sonata No. 2 (1839), its first two bars | Frederic Chopin (1810-1849) | Defeat sting | Battle music |

Instruments (all synthesised): a string pad and a string section (a detuned pair of soft waves, lowpass under 2.7 kHz, vibrato easing in; MUSIC3, 2026-12-08: were saws), flute (sine and triangle with breath noise), oboe (a reed formant), clarinet, a soft horn, harp, lute and pizzicato plucks (filter sweeps), celesta (three decaying partials), a warm bass, and hand percussion (frame drum, timpani, shaker, a wooden tick), through a generated 2 s hall.

Sampler: `docs/audio/music2-sampler.opus` (`node tools/audio/music2_sampler.js`).
