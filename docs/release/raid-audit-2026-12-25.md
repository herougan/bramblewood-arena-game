# Raids and dungeons, flow by flow (RAIDPOLISH1, 2026-12-25, release gate G2)

Evidence: **B** = browser run, `tests/e2e/raidpolish1_2026_12_25.js <group>`; **H** = headless, `tests/raidpolish1-2026-12-25.js` or the test named; **S** = simulated fights (table below); **R** = read in the code only.
"Fixed" = it was broken until this package. Finished runs, all local on 2026-12-25: raid 23/23 and coop 19/19 at 1366 and at 390; climb 12/12 and waves 12/12 at 1366 only (on the build before the last review fixes). No browser run finished on GitHub.

| Kind (who can enter) | Enter | Play | Win | Lose | Leave | Reload | Reward once |
|---|---|---|---|---|---|---|---|
| **The Goliath raid**, 4 parts, 2 CPU allies (after The Deep Dark) | works B | works B, S | works B | works B | **fixed** B: Quit keeps the fight (it dropped it, with the ticket, the Energy and the damage) | **fixed** B: same board, no second ticket | works B; claims **fixed** H |
| Raid stages, Core, respawn after 24 h | H `raid-stages`, `raid-ops` | S (Core) | H | H | as above | as above | B (a fall, claimed) |
| **Tidelock Vault**, solo with a CPU ally (Map 16) | works B | works B, S | S (headless); the last part's win screen not run in the browser | works B: Energy back | **fixed** B: Quit pauses; Forfeit pays the parts won (it paid nothing) | **fixed** B, H: replayed from its log | **fixed** B: one pay a run |
| Tidelock Vault, 2 tabs or online | room logic H `coop-lobby`, `coop2` | H | H | H | **fixed** R: asks first, then pays the parts won | rejoin by the code H; **not run on the live server** | one pay per run seed R |
| Mire Warren (Admin preview) | works B | works B | not tested | not tested | works B | works B | works B |
| **Murgle Mayhem**, 50 floors, keys (after Map 10) | B | B, S | B | B | as a road fight | B | B |
| The Undercroft, The Long Burrow (hidden) | not tested | not tested | not tested | not tested | not tested | not tested | not tested |
| **The Babel Spire** | B | B | B | B: Energy back | as a road fight | as a road fight | B: a cleared floor pays nothing |
| **Wave dungeon** (Heart of the Mountain) | B | B | B | not tested | as a road fight | **fixed** B: the brambles left are kept (the first one down won the whole fight) | shared road payout |
| **The Deep Dark** (raid gate), The Open Blue | B | B, S | B (Deep Dark) | B (Open Blue) | B | as a road fight | shared road payout |
| Old weekly boss (Ghosts), the 3-row trench minigame, the Arena's old 3-fight dungeon | unreachable for players: shown only when no raid is live, to Admin, or from an old save | H `trench`, `async-raid` | H | H | not tested | not tested | not tested |
| Online Raid | hidden (`ONLINE_RAID_VISIBLE` false) | - | - | - | - | - | - |

## Fixed (items 2, 3 and 4 reproduced on the old code: 2 fights counted 1,200 for 600 damage, a fallen raid paid the held share, a guest's fights gave no claim)
1. **A raid fight or a solo dungeon run was lost by a reload or Quit** (ticket or Energy, damage, parts won), while the dialog promised "you can continue". Both now wait under Continue. Another fight asks before it replaces them.
2. **A raid's claim counted your sent fights twice** (once from the server, once from the device): tier, total rank and the 3-fight bar were too high.
3. **A raid that fell last week paid as one that held**: last week's list was never read. The claim now waits for it. A dropped request is asked again (a minute apart at least); only after three failures do this device's own fights decide.
4. **Fights from before you signed in were not yours** after signing in, so their damage and claim were lost.
5. **The "Goliath-Slayer" title was shown as won but never given.** It is in the Wardrobe now. Earlier winners cannot be found from the save.
6. **Leaving a dungeon run paid nothing for the parts won.** It pays the same share as a lost run; with none won the Energy comes back. A run pays once, also after leaving and coming back by the code.
7. **A wave dungeon forgot its brambles on a reload.**
8. **Any fight picked up after a reload** could give a new card the id of one on the board, and the Tide and the night began over (`engine.resumeAt`).
9. **A raid fight that ended after the week turned counted nowhere** (sent to the old week, its time past that week's end). It counts for the new week's raid now, on the part you fought. The ticket was already paid.
10. **An invite to a room with a 4 or 5 character code was dropped.**

## Win rates (GitHub runs, Auto, the map's reference deck)
| Fight | Target | Before | After | Games |
|---|---|---|---|---|
| Goliath: left / right / tail / Core, Map 21 deck | 60 / 60 / 60 / 40 | 93 / 96 / 90 / 40 | **60 / 59 / 62 / 41** | 120, then 240 fresh |
| Tidelock Vault, all 5 parts, Map 16 deck, solo / two | about 50 | 98 / 99 | **63 / 45**, about 28 rounds a run | 200, then 250 fresh (RAIDBAL2) |
| The Deep Dark 1-4, Map 22 deck | 88 / 73 / 57 / 37.5 (the road curve) | 22 / 4 / 4 / 5 | **85 / 73 / 60 / 38** | 100, then 500 fresh (RAIDBAL2) |
| The Babel Spire, 50 floors, Map 50 deck | 64 falling to 52; tenth floors 44 to 34 | 0-98 by floor | **49-73; tenth floors 28-40** | 80, then 180 fresh a floor (RAIDBAL2) |
| Murgle floor 1 / 10 at Map 11; floor 20 / 50 at Map 30 | none set | 91 / 56; 93 / 85 | unchanged | 100 |

- GitHub runs (gauntlet.yml). Goliath: before 51720481711, trials 51721263289 and 51721937333, final 51728272286. Vault, Murgle, Deep Dark before: 51721266166. Vault trials 51722933130, 51723683991, 51726981591, 51728260352, final 51731542348 (the pooled 640 = the last three with the shipped numbers). Deep Dark trials 51723683991, 51726981591, 51728260352; its **after** row is a local run (`locked.sh --class sim`, `gh_dungeons_2026_12_25.js`, 200 games a fight, seed 50000) on the shipped numbers.
- The Deep Dark's levers are Shield 0 and enemy Level (1 on the first three, 3 on the boss). A first version also cut three brambles (69 / 54 / 45 / 37%); there was no strong reason for it and Health is not a lever past Map 1 (BAL19-1, the owner's 11-04 rule), so it went. Its third fight (29%) is now harder than its boss; that is a deck matter for the road tuning (four deck swaps tried locally were all worse).
- Decisions RAIDPOLISH1-1 to -3 (DONE). Numbers only: Shields, the vault's brambles (its own lever since MP1-1), enemy Level, the CPU ally's stage.
- **RAIDBAL2 (same day):** the vault's runs, the Deep Dark and the Spire as in the table; what follows on those three is the earlier state. Runs 51777069635 (Spire, decks), 51778378445 and 51778808295 (Deep Dark); the vault's 250 a side ran locally.
- Still outside: with a Map 21 deck the vault is cleared 68-71%. A battered Goliath part (40% left) falls almost every time, by design (it weakens).
- Not measured: the Mire Warren, the hidden dungeons, a human player.

## Open
- **Live server:** two signed-in players in one vault room, a real shared raid falling, and the instances were not run (no live writes in this package).
- A player alone in an **online or two-tab** room who reloads must type the code again; nothing on screen offers it.
- Replacing a paused run ends it unpaid; the question says it can't be resumed, not that its parts are lost.
- Nothing new needs the server. Already waiting: `supabase/proposed/20261019_raid_shards.sql`, `20261019_raid_cap_250.sql`.
