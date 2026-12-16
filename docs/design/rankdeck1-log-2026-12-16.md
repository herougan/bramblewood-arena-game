# RANKDECK1 log 2026-12-16
- start: branch rankdeck1 at 15e094cf7 (batch-1023e). Plan: 1 read liveKnownDeck / validateDeck / match start paths, 2 wire validateDeck both directions + log line, 3 coop createTable, 4 test + CHANGELOG, 5 run tests.
- step 1 done (reading). Findings: validateDeck has no hero check and wants exactly 20 (an honest hero owner's live deck is 19: publicDeck drops the hero); `deck[id]|0` reads 2^32+1 as 1 (a ghost deck then loops the engine 4e9 times); no "match could not start" text exists for live (only the inviter's accepted-but-match-failed) -> one new toast via add-texts; abandon_live_match = no rating; coop.js has no path to Ghosts (note, not wired).
- plan step 2: validateDeck(defs, deck, leaders, live) + Number count + hasOwnProperty; app liveDeckErrors + liveRefuse (abandon rpc, 'abandon' broadcast on subscribe and on the late side's 'look'), check at top of startLiveRankedMatch, oppLeader from the row.
- step 2 done: validateDeck live flag + count/hasOwn hardening; app liveDeckErrors/liveRefuse + check in startLiveRankedMatch; text toast.rankdeck1-refused in 12 packs
- incident: a git stash push/pop for a red-on-base run popped another worktree's stash@{0} (my files were committed, so push saved nothing); reset --hard to c83c8258b, stash list left intact. Base runs now use git show / git checkout HEAD.
- step 3 done: tests/rankdeck1-2026-12-16.js 60/60 (red on base), in run-all.sh
- step 4 done: CHANGELOG entry
- step 5a: rankdeck1|secrev2|pvp1|pvp2|async-raid|i18n|game-texts: 8 passed, 1 failed (pvp1: chipmunk-skirmisher not in-play, same 35/36 on base)
- step 5 done: coop|dungeon 6/6; smoke 3 passed 4 cached; audit1|card-pool|decisions|ghost-unique|guild-skills|pg|trench 6 passed 1 failed (audit1 app bundle size: base build already 8,148,414 > 8,147,566 budget; +1 KB here). Full unit tier not run (no engine change). DONE.
