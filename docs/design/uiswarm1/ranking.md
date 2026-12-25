# UISWARM1: Ranking and the Arena landing (2026-12-25)

**On the table:** canvas page "15 · Ranking": `ranking-notes`, `d3a-ranking-1..4` (-m / -pc), and the `rank-badges / place / after / season / pool` boards (the new ladder, not built here). Earlier: `rankv2-01` Podium and `rankv2-02` Tier ladder (your 12-23 pick is a mix of both).

**Shots:** `docs/screens/uiswarm1/{ranking,arena}-{before,after}-{390,1366}[-dark].webp`. The leaderboard names and ratings in them are sample data.

| Change | Source | Decided or my pick | Status |
|---|---|---|---|
| Mix of podium and tier ladder | Owner 12-23, `ranking-notes` | decided | built |
| Six tiers as painted places (existing map art) | `d3a-ranking-1` ("I suggest Ranking 1") | my pick | built |
| Your tier, rating, bar and points to the next tier | plan "Ranking" (UIUX1) | my pick | built |
| Play ranked button | `d3a-ranking-1` | my pick | built |
| Top 3 on a podium, then thin rows; a tier picture replaces the Tier column | `rankv2-01` | my pick | built |
| No boxed panels, shorter texts, guest note in one line with Sign in | owner 12-25 | decided | built |
| Arena: tent and today panels lose their boxes; Ranked Live is one wide button; three fields in one row at 390; bunting clears the Ranked / Casual pills | owner 12-25 | my pick | built |
| Arena rank chip opens Ranking | | my pick | built |
| Monthly tier groups and a World tab, days left | owner 12-23 | needs the server | left |
| Big next-tier rewards | owner 12-23 | the `arena` cosmetics exist as data only (nothing grants them; most lack art), so none are promised | left |
| Five players around you beyond the top 50 | UIUX1-P | needs an RPC (your "apply it") | left |
| New tiers, names, placement, season, emblems | `rank-*` boards | RANK1-5, RANK1-N, EXART1-4 are yours | not touched |
| Laurel shelf loses its box; its items keep their tiles | owner 12-25 | my pick | built |

`docs/design/ui-catalogue-2026-12-25.md` puts the new ladder's screens under RANK2 (queued); its arena row (boxy mode tiles and event panel) is built here.

**Words cut from Ranking:** "Your Rank"; "Your rating goes up and down with your PvP and Ranked Live results in the Arena."; the "Tier" and "Rating" tile labels; "You're playing as a guest ... until you sign in." (now "Guest: not on the board" + Sign in); "Leaderboard (top 50 signed-in players)" (now "Top 50"); the table header "# Player Tier Rating"; the tier name on every row (a picture, its name on hover and for screen readers); "(you)" (the row is highlighted). Arena: no words cut.

**Review fixes:** Play ranked opens the Ranked pane; loading and offline text readable; sign-in errors show; 44 px targets; on a phone your row and the podium come before the tier ladder; rank chip first in the status row; Laurel shelf unboxed.

**Missing art:** tier emblems (EXART1-4); Starwood Crest back, the rank emotes, Starlight Crystal (PERSONAL6).
