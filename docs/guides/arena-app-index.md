# arena_app.js and engine index (generated)

> Written by `python3 tools/code_map.py` with docs/code-map.md. Names only: `grep -n "function NAME" FILE`, then read about 80 lines
> around the hit. Never read arena_app.js (about 110 characters a line) or arena_template.html (about 220) from the top.

## Anchors per feature

- **Shell and common helpers** (arena_app.js): `switchTab`, `showToast`, `bwConfirm`, `bwChoice`, `escapeHtml`, `escapeAttr`, `iconHTML`, `numOr`
- **Battle** (arena_app.js): `matchState`, `startMatch`, `startConquestMatch`, `resolveRound`, `endMatch`, `renderMatchUI`, `renderBoard`, `renderHand`, `renderHUD`, `boardCardHTML`, `boardCardEl`, `renderVfxForEvent`, `vfxKindOf`, `floatText`, `fightSafe`
- **Cards and skills** (arena_app.js): `getCardDefs`, `invalidateCardDefs`, `cardTileHTML`, `openCardDetail`, `openCardEditor`, `renderEditor`, `skillDefOf`, `skillText`, `sk1Patch`, `PASSIVE_DEFS`, `TRIGGER_DEFS`, `ACTION_DEFS`, `SKILL_DEFS`, `RARITY_DEFS`
- **Map, road and skirmish** (arena_app.js): `CONQUEST_MAPS`, `mainConquestMaps`, `renderConquestSubTab`, `renderConquestWorld`, `findConquestNode`, `mapNumberOf`, `fightRules`, `skirmishCastle`, `roadRarityCap`, `roadCurveTarget`, `skirmishTargetBand`, `ROAD_CURVE_TOL`, `referenceDeckFor`, `dealPlayerLeader`, `openSkirmishEditor`
- **Deck, Codex, Forge, Nest, Shop** (arena_app.js): `renderDeckSection`, `openDeckBuilderPopup`, `deckTotal`, `maxCopiesForRarity`, `renderCodex`, `renderCodexGrid`, `renderSkillBook`, `renderForge`, `renderNest`, `renderShop`, `openPackAnimation`, `myCurrencies`, `grantCurrency`, `saveCurrencies`, `unlockCardForPlayer`
- **Raid, multiplayer, social** (arena_app.js): `renderRaidSubTab`, `startOfflineRaidMatch`, `startRaidPartMatch`, `renderArenaSubTab`, `startLiveRankedMatch`, `renderGuild`, `renderFriends`, `renderFleaMarket`
- **Tutorial and dialogue** (arena_app.js): `startTutorialMatch`, `playDialogue`, `DIALOGUES`, `showCoachTip`
- **Cloud, saves, admin** (arena_app.js): `initCloudSync`, `isSignedIn`, `requireSignIn`, `cloudPullState`, `cloudPushDecks`, `PROGRESS_KEYS`, `livePullProgress`, `livePushProgress`, `pollCloudOverrides`, `loadCloudCardOverrides`, `applyCloudCfgRow`, `cloudWriteCardOverride`, `renderAdmin`, `adminAllowed`
- **Effects and sound** (arena_app.js): `fxLevel`, `fxAtLeast`, `reducedMotion`, `hasGsap`, `syncPageFlags`, `SoundKit`, `tone`
- **Engine** (bramblewood-engine.js): `makeSimEngine`, `simulateOneMatch`, `mulberry32`, `TRIGGER_KEYS`, `ACTION_KEYS`, `newPlayer`, `canPlay`, `placeCard`, `roundStart`, `resolveCombat`, `computeHitDamage`, `applyDamage`, `damageHQ`, `fireReadyFor`, `fireOnKillTriggers`, `endOfRoundUpkeep`, `aiTakeTurn`, `aiPlanPlay`, `aiChooseSlot`, `aiPitch`

## Screens

`switchTab(tab)` (renders through `safeRender`): home → `renderHome`, codex → `renderCodex`, play → `renderPlay`, deck → `renderDeckSection`, shop → `renderShop`, nest → `renderNest`, promotion → `renderPromotionPage`, market → `renderFleaMarket`, profile → `renderProfile`, ranking → `renderRanking`, achievements → `renderAchievementsPage`, trail → `renderTrailPage`, stomp → `renderStomp`, paths → `renderWildpaths`, guild → `renderGuild`, friends → `renderFriends`, admin → `renderAdmin`
`renderPlay` by `playSubTab`: dungeons → `renderDungeonsSubTab`, arena → `liveRefreshGhosts`, practice → `renderPracticeSubTab`, raid → `renderRaidSubTab`, autobattle → `liveRefreshGhosts`, expedition → `renderExpeditionSubTab`, sandbox → `renderSandboxSubTab`, conquest → `renderConquestSubTab`
`renderCodex` by `codexSubTab`: brambles → `bramblesTabHTML`, skills → `renderSkillBook`, maps → `mapCodexHTML`, reference → `referenceHTML`, puzzles → `pzCall`, halloffame → `hallOfFameTabHTML`, deleted → `renderDeletedTab`, txns → `renderTxnsTab`

## Most-called helpers in arena_app.js (reuse before writing a new one)

`escapeHtml` 2135, `escapeAttr` 1541, `getCardDefs` 704, `numOr` 451, `boardCardEl` 409, `showToast` 345, `reducedMotion` 313, `floatText` 228, `fxAtLeast` 213, `fnoise` 204, `hasGsap` 165, `iconHTML` 155, `switchTab` 141, `cardTileHTML` 140, `mapNumberOf` 132, `fightSafe` 105, `loadConquestProgress` 99, `sk1Patch` 96, `conquestNodeId` 95, `denyShake` 92, `sleep` 81, `hqTileEl` 81, `isSignedIn` 79, `cardBaseLevel` 76, `fxHook` 75, `viewerHandPid` 74, `renderBoard` 71, `tabOpen` 69, `findConquestNode` 69, `mainConquestMaps` 67, `baseKind` 67, `fxLevel` 66, `loadTutorialDone` 64, `grantText` 61, `renderPlay` 59, `loadDialogueFlags` 58, `grantCurrency` 58, `updateCardStatusDisplay` 54, `updateCardHpDisplay` 54, `saveCurrencies` 50, `parseGrantText` 50, `unlockCardForPlayer` 49, `mapIdAt` 49, `skillDefOf` 47, `dnFloat` 47, `setDialogueFlag` 46, `deckTotal` 46, `isMapUnlocked` 45, `featureUnlocked` 45, `renderForge` 43, `loadTutorial2Done` 43, `maxCopiesForRarity` 41, `animMs` 41, `invalidateCardDefs` 39, `cardSourceOf` 39, `dnLogNum` 37, `blip` 36, `loadFactionChoice` 35, `isEasterEgg` 35, `copyLevel` 35

## Blocks that tests cut out and evaluate (keep the `NAME:BEGIN` / `NAME:END` lines; edit inside them with care)

- `ROAD_RARITY`: card-pool-2026-10-19.js, decisions-2026-10-18.js, faction2-2026-12-01.js, pale-desert-2026-10-19.js
- `CHEAT2`: cheat2-2026-11-16.js
- `NET1_OVR`: net1-2026-11-12.js, opt2e-2026-12-31.js, savefast1-2026-12-16.js
- `MUSIC2`: music2-2026-12-07.js
- `CODEX_ANIMAL_UT`: animal-tags-2026-10-19.js
- `CODEX_UX`: ux-2026-10-19.js
- `UI18_CODEX_SKILLS`: ui18-2026-11-03.js
- `CODEX5`: no test names it
- `CARDSTAT2`: no test names it
- `UI36_ACHVCARDS`: no test names it
- `CLOUD_READS`: fixpack1-2026-11-26.js, opt2b-2026-12-31.js, opt2c-2026-12-31.js, opt2d-2026-12-31.js
- `WALLET_OPT2`: opt2b-2026-12-31.js, secrev3-2026-12-16.js, ui12-save-guard-2026-10-31.js
- `NET1_CARDS`: net1-2026-11-12.js, secdb1c-2026-12-09.js, secrev3-2026-12-16.js, sync2-2026-12-15.js
- `SYNC2`: secrev3-2026-12-16.js, sync2-2026-12-15.js
- `DECK_SYNC_SY`: deck-sync-2026-10-19.js
- `ECON1_INCOME`: econ1-2026-10-30.js, econ3-2026-11-03.js
- `ECON1_BLOSSOMS`: econ1-2026-10-30.js
- `CARD_COPIES_NF`: deck-sync-2026-10-19.js, fg-2026-10-19.js, nf-2026-10-19.js, secrev3-2026-12-16.js
- `FORGE_RESET_FG`: fg-2026-10-19.js
- `BRAMBLES_UX`: ux-2026-10-19.js
- `DECK_LEADER_SY2`: deck-sync-2026-10-19.js
- `MATERIA_SOCKET_H1`: h1-2026-10-24.js
- `RANKDECK1`: rankdeck1-2026-12-16.js, secrev3-2026-12-16.js
- `SECREV2_NETCLEAN`: secrev2-2026-12-16.js
- `MULTI2_ROUND`: no test names it
- `SECDB1C_LIVE`: secdb1c-2026-12-09.js
- `SECREV3_DISPUTE`: secrev3-2026-12-16.js
- `SYNC3`: no test names it
- `SAVE_GUARD_UI12`: fixpack1-2026-11-26.js, opt2c-2026-12-31.js, savefast1-2026-12-16.js, sync3-2026-12-16.js
- `SAVEFAST1_PROGRESS`: fixpack1-2026-11-26.js, opt2c-2026-12-31.js, savefast1-2026-12-16.js, sync3-2026-12-16.js
- `STORY1STAGE`: no test names it
- `STORY1LINES`: story1lines-2026-12-17.js
- `STORY2`: story2-2026-12-25.js
- `DOPA1`: dopa1-2026-12-23.js
- `DOPA2`: dopa2-2026-12-24.js
- `PALE_DESERT`: no test names it
- `C13_ADMIN_SUBMAPS`: content13-2026-11-07.js
- `DUNGEONQ1`: no test names it
- `NET1_RAID`: net1-2026-11-12.js
- `TUTORIAL_LEVEL0_UT`: animal-tags-2026-10-19.js
- `ROGUE2_FIGHT`: no test names it
- `EXPASYNC4`: no test names it
- `CD1_BOSS`: cd1-2026-12-14.js
- `BIGBOSS1`: no test names it
- `UI19_MC_SKILLS`: no test names it
- `UI17_OVERVIEW`: ui17-2026-11-03.js
- `NE_DECK`: ne-2026-10-24.js
- `PERSONAL2`: no test names it
- `PERSONAL3`: no test names it
- `HINT1`: no test names it
- `CHEST1`: chest1-2026-12-02.js
- `LOOT1`: chest4-2026-12-24.js
- `FX1206`: fx1206-2026-12-05.js, fx1207-2026-12-05.js
- `VFX1207`: vfx1207-2026-12-07.js
- `CD1_HIT`: cd1-2026-12-14.js
- `CD1_TILES`: cd1-2026-12-14.js
- `VFXC`: vfxc-2026-12-07.js
- `VFXD`: vfxd-2026-12-07.js
- `VFXF`: vfxf-2026-12-08.js
- `AV1CINE`: av1cine-2026-12-17.js, fx8-2026-11-12.js
- `FORGE_UX`: ux-2026-10-19.js
- `MATERIA2`: materia2-2026-12-31.js
- `SCALE_TRAIL`: scale-trail-2026-10-18.js
- `FORGE_FG`: fg-2026-10-19.js
- `NAV5`: no test names it
- `VILLAGE2`: vfxreel1-2026-12-25.js
- `NAV4`: nav4-2026-12-06.js
- `UX1207`: poll1-2026-11-17.js, ux1207-2026-12-07.js, uxd-2026-12-07.js
- `UXB`: uxb-2026-12-07.js
- `NAV3`: nav3-2026-12-04.js
- `HANDPOSE`: no test names it
- `NEST_SLOTS_NF`: ne-2026-10-24.js, nf-2026-10-19.js
- `SUBDROP1`: no test names it
- `FACTION_REWARD_TRACK`: faction2-2026-12-01.js, rewards-pass-2026-10-21.js
- `JOURNEY1`: no test names it
- `COLLECT1A`: no test names it
- `UI17_FULL_RESET`: ui17-2026-11-03.js
- `SECREV3_MARKET`: secrev3-2026-12-16.js
- `MULTI1`: no test names it
- `MULTI2`: no test names it
- `DRAW1`: no test names it
- `HIDE1`: no test names it

## Engine: AI (CPU) functions

`aiDevourPlan`, `aiEvoluteBase`, `aiEquipWorth`, `aiEquipPlay`, `aiTileWorth`, `aiStandWorth`, `aiLayWorth`, `aiHazardPick`, `aiHazardWorth`, `aiChooseSlot`, `aiLaneWeight`, `aiLanePick`, `aiLaneBonus`, `aiLaneTie`, `aiPowderVs`, `aiBonusVs`, `aiGiWorth`, `aiCanSwing`, `aiSwingOdds`, `aiChooseSlotSmartest`, `aiSlotScorerSmartest`, `aiBloomOdds`, `aiBloomSlotTerm`, `aiWinEnds`, `aiDeckAvgCost`, `aiReserveOf`, `aiPlanPlay`, `aiSimSwing`, `aiSimProject`, `aiSimState`, `aiSimLoad`, `aiSimPos`, `aiSimPlayOut`, `aiSimLook`, `aiLosingBadly`, `aiSavePlan`, `aiLeaderToGather`, `aiFreeCard`, `aiBestKillNow`, `aiDoomed`, `aiSacrificePick`, `aiFieldWorth`, `aiDarkCastWorth`, `aiSightMissAt`, `aiPitch`, `aiSpellGainNow`, `aiUsefulNow`, `aiResourceGap`, `aiIncomingOnBramble`, `aiLethalBlock`, `aiShortOfResources`, `aiFogFor`, `aiSees`, `aiFront`, `aiFoes`, `aiHugeLoss`, `aiTakeTurn`, `aiTakeTurnInner`, `aiTakeTurnOnce`

## Engine: Trigger and effect firing

`fireOnSacrifice`, `fireOnBoard`, `fireOnExile`, `fireDamageAction`, `fireHitLands`, `firePitchTriggers`, `fireFireball`, `fireMeteor`, `fireDynamite`, `fireRocket`, `fireLandslide`, `fireEarthquake`, `fireArrowVolley`, `fireShotsOf`, `fireMissile`, `fireGash`, `fireRender`, `fireSpawnFamilyTriggers`, `fireRoundStartTriggers`, `fireHealTriggers`, `fireReadyFor`, `firePositionBeam`, `fireOnKillTriggers`

## Saved state

196 localStorage key constants: `grep -n "_KEY = '" arena_app.js`. The cloud save is the `PROGRESS_KEYS` blob
(docs/guides/networking-api.md).
