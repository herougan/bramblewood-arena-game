# Creatures that move while you think

**Question:** how do the big card games move a resting board, and what went wrong for others (dizziness, battery)?

Searched 2027-01-01. **Titles only**: the search gives an agent titles and links, not the pages. Nothing below is quoted from a page; "title" says what the title alone shows.

## What we found (titles)
- Hearthstone's moving art is its golden cards, made one by one by an effects artist (titles: "Hearthside Chat", Jon Briggs on golden cards). https://hearthstone.blizzard.com/de-de/blog/18053404/ · https://hearthstone.wiki.gg/wiki/Golden_card
- Legends of Runeterra has a help page on its frame rate, and patch 0.9.1 made animations faster (titles). https://support-legendsofruneterra.riotgames.com/hc/en-us/articles/360037066134-Frame-Rate-in-Legends-of-Runeterra · https://liquipedia.net/runeterra/0.9.1_Patch
- Slay the Spire 2: no title about its idle animations. https://megacrit.com/news/2024-10-02-neowsletter-issue-3 (unread)
- Marvel Snap: no title about idle motion or battery.
- The web's rule for motion that starts by itself is WCAG 2.2.2, "Pause, Stop, Hide". https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide
- Browsers: move with transform and opacity (title and our own LAG4). https://web.dev/articles/animations-guide

## What failed for others (titles)
- Phone games with battery and heat threads: https://forums.d3go.com/discussion/comment/937986 · https://forums.505go.com/t/slow-response-and-massive-battery-drain-android/27419
- Hearthstone players asking to turn animations off: https://us.forums.blizzard.com/en/hearthstone/t/feature-request-animation-turning-off-and-battle-skip/145908

## What it means for us
1. Only the picture moves; numbers never do.
2. About 2% and slow; one thing at a time does more; off in the settings and with reduced motion.
3. Nothing in script per frame; count the pictures drawn a second, not only the long tasks.

## Questions for the coordinator
- How large and how slow is a golden card's loop on Hearthstone's board? What does Runeterra's page say about frame rate and battery? Which of the two threads name the cause?

## What we learned (our own measure, `tools/perf/idle1_ab.js`)
- The old whole-card bob was the most expensive thing on a resting board: 23 to 34 frames a second at 4x slow-down, 59 without it.
- Moving a box with a mask costs nothing extra if the box itself moves. The number of moving layers costs, and so does drawing 60 times a second for a 2 px move.
- `effect.updateTiming({easing: 'steps(n)'})` draws an endless CSS animation n times a loop and keeps its curve. Chromium 153 and 159 hold it; 141 reads `linear` again afterwards, so the breath has its steps in the keyframes. All loops must start on the same tenth: three offsets drew 30 pictures a second, one draws 10.
