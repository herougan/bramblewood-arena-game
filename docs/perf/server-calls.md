# Every call to the server (2026-12-31, package OPT2)

One row per call: what it is, where it is made, when, how often, how big, before and after OPT2. **Verdicts:** gone · joined (rides in another request) · only when needed · needed (stays) · later (a row of work left, with what it would take).

**[c]** = counted in the live log of the 24 hours to 12-30 21:00 UTC (one person, an admin, on two devices; two page loads, about 16 returns to the tab, 3 fights picked, 2 handed in; 307 requests and 94 CORS checks), or in the browser against a stand-in server. **[e]** = worked out from the code for the same day. Sizes are unpacked.
**A trip** Singapore to Virginia takes about 240 ms on an open line, 0.8 s when the line has to be opened first (61% of all requests). Nothing in the list blocks the screen unless "waits" says so.

## The totals
| | Before | After |
|---|---|---|
| Page load, signed in | 19 + live line, 6 one after another **[c]** | **3, side by side [c]** |
| Return to the tab | 6 **[c]** | **3 [c]**, 4 when the raid's question is due |
| Page load, guest | 6 **[e]** | **1 [c]** |
| The 30 s after a load | 4 **[c]** | 2 **[c]** |
| One won fight, player | 6 to 7 **[c]** | 4 to 5 **[e]** |
| The admin's debug journal, a fight | 3 **[c]** | 1.2 **[c, test]** |
| Opening the Guild page (in a guild) | 5, one after another **[e]** | **1 [c, test]** |
| Opening the market | 4, one after another **[e]** | 4, two in a row **[c, test]** |
| The first card opened in the Codex, signed in | about 750 KB **[e]** (30 logs of 25 KB, the live average **[c]**) | a few KB **[e]** |
| The same day again, an admin | 307 **[c]** | about 140 **[e]** |
Kept by `tests/e2e/opt2_calls_2026_12_31.js` (the browser counts; over the budget is a failure), `tests/opt2d-2026-12-31.js` and `tests/opt2f-2026-12-31.js`.

## At a start
| Call | Made in | When | 24 h before [c] | After [e] | Size | Verdict |
|---|---|---|---|---|---|---|
| POST auth `token` | supabase-js | the sign-in on the device is over an hour old | 10 | 10 | 32 B up, 2 KB down; 1.4 s | **needed**; everything signed-in waits for it. Its own work is 0.45 s, the rest is distance (OPT10X-1, Singapore) |
| PATCH `profiles` with everything joined to it | `cloudAskAll` (`CLOUD_ALL`) | each start | 0 | 2 | 43 B up; 1.2 KB for a new player, 150 KB for the largest account | **joined**: "I am here", profile, wallet, cards, decks, friends with names, invites. The sync waits, the screen does not |
| GET `profiles` (own) | `cloudOwnProfile` | each start, again for the supporter flag and Friends | 2 | 0 | 268 B | **joined** |
| GET `player_currencies` | `cloudPullState` | each start | 2 | 0 | 272 B | **joined** |
| GET `player_card_unlocks` | `cloudCardRows` | each start | 4 | 0 | 154 KB at 902 cards | **joined** (page by page only if the join comes back short) |
| GET `player_decks` | `deckSyncPull` | each start and every return | 21 | 1 or 2 | 14 KB | **joined**; read alone only when one changed elsewhere |
| GET `player_progress` | `CLOUD_ASK.progress` | each start | 3, and the whole save after another device's | 2 | 2 B when unchanged, else up to 119 KB | **needed**, beside the joined one (its table hangs on the sign-in, not on the profile) |
| POST `is_app_admin` | `refreshCloudCardAdmin` | each start | 2 | 2 (a player: once a week) | 4 B | **only when needed** |
| GET `friendships`, `match_invites` | `socialRefresh`, `socialLoadInvites` | each start | 2 + 1 | 0 | 2 B | **joined** |
| Live line (websocket) | `socialLive` | each start | 9 | 0 without a friend, else 1 a start | a heartbeat every 25 s | **only when needed**: a friend, an open request, or the Friends page. The free plan has 200 lines |
| GET `ghost_decks`, twice | `liveRefreshGhosts` | each start | 4 | 0 | 2 B today, up to 1,500 rows | **only when needed**: when the Arena or the Autobattler opens |
| GET `raid_bosses` | `loadRaidBosses` | each start | 2 | 0 | 4.4 KB | **gone** (only the hidden Online Raid shows it) |
| GET `card_overrides` (ids and times) | `net1OvrLoadRows` | each start | 2 | 2 | 21 KB, 2.7 KB packed | **needed**: the only call a guest's start makes. The edits themselves are on the page before it answers |
| GET `card_overrides` (all rows) | the same | the copy was 12 h old | 2 | 0 (a new device: 1) | 61 KB, 10.7 KB packed | **gone**; the copy never expires, the list checks every row |
| POST auth `signup` (anonymous) | `initCloudSync` | a guest, once a day; always refused (switched off in the dashboard) | 0 | 0 | 0.1 KB | **later**: leave the try out altogether. Nothing on screen waits for it |
| GET `player_card_unlocks`, `deleted_snapshot` etc. | `net1OvrSnaps` | a card was deleted live | 0 | 0 | small | needed |

## While the game is on screen
| Call | Made in | When | 24 h before [c] | After [e] | Size | Verdict |
|---|---|---|---|---|---|---|
| PATCH `profiles`: the look | `cloudLook` | 4 min after the last one, on coming back, on opening a page or picking a fight when the wallet's last contact is over a minute old | 40 ("last seen" alone, every 2 min) | about 30 | 43 B up, 450 to 550 B down | **joined**: "I am here", and when the wallet and the decks last changed, friend requests, invites. Replaces the deck and wallet reads on every return |
| GET `player_currencies` | `walletRead` | the look says the wallet changed; after a sale or a purchase the server booked | 0 | 1 or 2 | 272 B | **only when needed** |
| GET `card_overrides` (newer than) | `pollCloudOverrides` | admin every 2 min (was 30 s), player every 15 min (was 5), and on coming back | 118 | about 40 for the admin, 4 an hour for a player | 2 B | **needed**; was a third of all requests. Fewer would need the time of the newest edit inside another answer: the table has no link to the profile, so that is a database change |
| GET `world_events` | `net1WorldCheck` | 20 s after a start, then every 15 min | 18 | 18 | 2 B | **needed**, a guest's too. Same remark as above |
| GET `raid_week_attempts` (the newest strike) | `raidStruckSince` | with the notices, for everybody | 0 | about 18 | 2 B | **needed**: "has anybody struck this week's raid since I looked?" A raid can only have fallen if so, and everybody online when it falls gets a small reward |
| GET `raid_restarts`, `raid_week_attempts`, `raid_instance_members` | `checkRaidFalls` | somebody struck since, and on the raid's page | 15 + 15 + 1 | 0 to 3 each | 2 B | **only when needed** |
| GET `profiles` (friends' last seen) | `net1RefreshFriendsSeen` | on the Friends page, once a minute at most | 0 | 0 | 80 B a friend | needed |
| `version.json` (Vercel, not the database) | `checkGameVersion` | every 20 min and on coming back | not in this log | the same | 0.1 KB | needed |

## A fight, a purchase, an edit
| Call | Made in | When | 24 h before [c] | After [e] | Size | Verdict |
|---|---|---|---|---|---|---|
| POST `start_fight` | `prefetchFightTicket` | a fight is picked (one ticket a fight, 30 min) | 3 | 3 | 260 B up, 73 B down | needed; the fight starts without it |
| POST `submit_fight` | `handInFight` | a fight ends | 2 | 2 | 0.9 KB up | needed; the win's pay waits up to 10 s for it, the results screen does not |
| POST `claim_fight_reward` | `settleFightReward` | after an accepted hand-in | 0 | 0 | 40 B | needed once `reward_rules` is filled; asked today only after an accepted hand-in |
| PATCH `player_currencies` | `walletWrite` | what you own changed; one write at a time, a burst goes as one | 4 | 4 | 205 B up | needed |
| POST `progress_patch_v2` | `sf1ProgressSend` | once a minute at most, and as the tab is left | 7, and the whole save (119 KB) once a session | about 5, never the whole save | 7 KB at the middle, 41 KB at most **[c]**; from 160 B | **needed**. The save of its own 2 s after each pick is gone |
| GET then POST `player_card_unlocks` | `sync2BeforePush`, `cloudPushCardLevels` | a card was won, levelled or spent | 2 + 1 | the same | the changed cards; 2.8 KB up | needed: the read keeps a copy spent elsewhere from coming back |
| GET then POST / PATCH `player_decks` | `deckSyncFlush` | 1.2 s after a deck edit | 0 | 0 | the changed decks | needed |
| POST, GET, DELETE `feedback` (an admin's debug journal) | `dbgUpload` | a fight ends, or the tab hides in one; admins only | 4 + 4 + 4 | 4 + 1 | 3 KB up | **needed**, the POST. The device remembers its rows, so the list is asked for once, and what is over goes five at a time |
| POST `match_history`, GET, DELETE | `logMatchHistory`, `trimMatchHistory` | the end of a ranked, Arena or raid fight | 0 (3 a fight) | 1 a fight, + 2 about every tenth | was the whole log, 25 KB; now the cards you played, under 1 KB | **needed**, the POST (OPT2-4) |
| POST `card_overrides` | `cloudWriteCardOverride` | an admin's edit | 4 | 4 | 3.1 KB up | needed |

## Only on their own page, or in their own mode
Nobody pays for these at a start; each page shows its own waiting line and Retry.
| Page or mode | Calls | Made in | Verdict |
|---|---|---|---|
| Market | `market_listings` (two reads), `claim_market_proceeds`, `buy_listing_v2`, `create_listing_v3`, `cancel_listing` | `marketLoad`, `marketClaimProceeds`, `renderMarketInto`, `marketCreateListing` | needed; the page opens after two answers in a row (four before 12-31): the claim and the list side by side, then your own listings and the sellers' names |
| Friends | `search_players`, `send_friend_request`, `respond_friend_request`, `block_player`, `friendships` delete | `wireFriends`, `socialRemove` | needed |
| Private match | `send_match_invite`, `respond_match_invite`, `cancel_match_invite`; `match_invites` every few seconds while you wait | `openInviteModal`, `showInviteBanner`, `pollMyInvite` | needed; the wait could use the live line that is open anyway: **later** |
| Ranked | `find_ranked_match` while queued, `live_matches`, `report_live_match_result_v2`, `dispute_live_match`, `abandon_live_match`, the match's own live line | `pollLiveQueue`, `enterLiveMatch`, `liveReportResult`, `liveDisputeSend` | needed |
| Arena, Autobattler | `ghost_decks` read and write | `liveRefreshGhosts`, `livePushGhost` | needed |
| Raid | `raid_week_attempts`, `raid_restarts`, `join_raid_instance`, `raid_attempts` | `liveRefreshRaid`, `liveRefreshRaidParts`, `liveRaidInstance`, `logRaidAttempt` | needed; three reads at the page's opening, side by side |
| Guild | `guild_members` with the guild, its members, skill levels and Seeds joined to it | `myGuildRead` | **joined** (12-31): five answers one after another became one; a raid's guild bonus three became one |
| Group Dungeon | `coop_rooms`, `join_coop_room_v2`, `free_coop_code`, `leave_coop_room`, `promote_coop_host`, the room's live line | `gdCreate`, `gdJoin`, `gdClose`, `gdOnEvent` | needed |
| A card's page in the Codex | `match_history` (30 fights) | `loadMatchHistory` | needed, once a visit. It read 30 whole fight logs to count how often you played a card, and counted none (it looked for seat 1, the log says A): fixed 12-31 |
| Admin | `admin_overview`, `admin_user_list`, `admin_list_players`, `admin_raid_damage`, `admin_restart_raid`, `feedback` | `ui17LoadOverview`, `openAdminUserList`, `loadAdminPlayers` | needed; admins only |
| Account | `signInWithIdToken`, `signInWithOAuth`, `signInWithPassword`, `signUp`, `updateUser`, `signOut`, full reset | `cloudSignIn` and neighbours, `ui17CloudReset` | needed; you wait for these |

## The browser's CORS checks
94 in the day **[c]**: before a request to another address the browser asks for leave, and remembers the answer **by the exact address** (Chrome 2 h, Safari 10 min). They are answered at the near edge (6 ms at the middle, once the line is open). The look, the list and the poll keep the same address for an hour or longer, so their check is remembered. Doing without them would take the whole API through the site's own address: every call would then pass through Vercel, with its limits. **Not worth it.**

## The library
`supabase-js` is 218 KB (55 KB packed) and loads at every start, also for a guest, who needs it for one public read.
**Later (not a small change; needs OPT1's build):** a device without a stored sign-in (`sb-<project>-auth-token`) and not coming back from Google leaves the piece `lib-cloud` out of the start and
1. reads `card_overrides` and `world_events` with a plain `fetch` and the public key (two small functions beside `net1OvrLoadRows` and `checkWorldEvents`);
2. loads `lib-cloud` when the page is idle, and at once on a tap on Sign in, then runs `initCloudSync` as today; `requireSignIn` and the front screens' sign-in buttons wait for it (`ui12CloudInitDone`, `cloudPendingNow`), which is the part to test with care;
3. in the build, `pieces.tag` for `lib-cloud` becomes a small inline script that adds the tag only for a signed-in device, in the same order as today.
Saves a guest 55 KB of the first download and its parsing. Writing an own small client instead of the library is not advised: the refresh of a sign-in across tabs is where the bugs would be.

## What is left, by what a player waits for
1. **The distance** (every row): the move to Singapore, `docs/design/opt2-region-move.md`, decision OPT10X-1: about 240 ms a trip becomes a few ms.
2. The library for guests (above).
3. The wait for a friend's answer to an invite on the live line instead of asking every few seconds.
4. The refused anonymous sign-in once a day a guest.
5. Two devices that both win without a connection: OPT2-3 (a database change, waits for "apply it").
