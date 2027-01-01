# Where else the game can run, and what each place demands

**Question:** one build and one server for the web portals (Poki, CrazyGames, itch.io), Android, iPhone, Huawei, PC / Mac and later Switch: what does each accept, what failed for others, what must our build do? (Owner 12-30 19:06; packages O17-O20, O22.)

How it was read (2026-12-31): **[page]** = the coordinator read the page and sent extracts; **[package]** = read here in the publisher's own npm package; **[title]** = only the title and link were seen: a lead, not a fact.

## What we found: web portals
| | Poki | CrazyGames | itch.io |
|---|---|---|---|
| First download | target under 8 MB | 50 MB, 20 MB for the mobile home page, up to the first "gameplay start" (without their SDK the whole game counts) | nothing said |
| All files | nothing found | 250 MB, **1,500 files**, relative paths only | 500 MB, 200 MB a file, **1,000 files** after unpacking, paths under 240 characters, exact upper / lower case |
| Calls to other servers | **all blocked** (fonts, CDN, pictures too); Google products never; our own server only on request, with a public privacy statement linked in the game | privacy notice when personal data is collected | nothing found |
| Sign-in | no Google, Facebook or e-mail login; user name + password allowed with a word filter | **no outside login at all**; only theirs; progress through their Data module, or their automatic save (not with purchases) | nothing found |
| Links, screens | no outgoing links, no splash screens, no chat; only their ads | playable within 20 s, also on a 4 GB Chromebook | |
| Their SDK | gameplayStart at the player's **first input**, gameplayStop at every pause, menu and end; never the same event twice in a row; a break only on the way back into play | optional for the Basic launch, needed for the Full launch | none |
| Storage | must be asked for in try / catch; tell the player when progress is not kept | | |

- Poki [page] https://sdk.poki.com/new-requirements · https://sdk.poki.com/external-resources ; sizes to look right at: 640x360, 836x470, 1031x580, and full screen both ways.
- CrazyGames [page] https://docs.crazygames.com/requirements/technical/ · https://docs.crazygames.com/requirements/account-integration/
- itch.io [page] https://itch.io/docs/creators/html5
- Script addresses and call names [package]: `@poki/sdk` 0.0.5 (https://www.npmjs.com/package/@poki/sdk; Poki's own): `https://game-cdn.poki.com/scripts/v2/poki-sdk.js`, `init`, `gameLoadingFinished`, `gameplayStart`, `gameplayStop`, `openExternalLink`. `@adlad/plugin-crazygames` 1.2.1 (somebody else's adapter): `https://sdk.crazygames.com/crazygames-sdk-v3.js`.

## What we found: stores
- **Google Play** [page]: a new phone app must target Android 16 (API 36) since 2026-08-31. https://support.google.com/googleplay/android-developer/answer/11926878?hl=en
- **Apple** [page] https://developer.apple.com/app-store/review/guidelines/ : 4.2 more than a repackaged website; 4.8 an app with Google or Facebook login must also offer a private equivalent, an app with only its own accounts need not; 5.1.1(v) an account made in the app can be deleted in the app, and what needs no account must work without one; 3.1.1 the odds of random items are shown before buying.
- **Huawei AppGallery** [page] https://capgo.app/blog/publish-capacitor-app-on-huawei-appgallery/ : APK is the simple way (own key), with AAB Huawei signs; refused are features that die without Google (a login button that does nothing), other stores named in pictures or text, a missing English (US) listing, no privacy policy inside the app. The package name can never change after the first upload. Free registration, identity check 1-2 working days. Its note: Android developer verification since 2026-09-30 in Brazil, Indonesia, Singapore, Thailand: the package name is registered in the Android Developer Console too.
- **Capacitor 9.2.1** [package] (`@capacitor/cli`, `dist/declarations.d.ts` and its Android template): pages are served from `https://localhost` on Android and `capacitor://localhost` on iOS, and the authors advise keeping "localhost" (secure context); the project it makes targets API 37 with a minimum of 26 (Android 8) and wants Gradle 9.8, Java 21; the command line tool needs Node 24. `minHuaweiWebViewVersion` exists for old Huawei browsers.
- **Capacitor's address** [page] https://capacitorjs.com/docs/config · https://capacitorjs.com/docs/updating/6-0 : host name `localhost`, `https` on Android, `capacitor` on iOS (http and https are not possible there); `server.url` is for development only. A later change of address is like moving to another domain: every save is out of reach. So the address is chosen once and never changed.
- **Capacitor on saves** [page] https://capacitorjs.com/docs/guides/storage : local storage in an app "must be considered transient", the system may take it back when the phone is short of space; IndexedDB too on iOS. Preferences is safe for small amounts, SQLite (a community plugin) for large ones.
- **Google sign-in inside an app's web view** is refused by Google since 2021 [title]. https://developers.googleblog.com/en/upcoming-security-changes-to-googles-oauth-20-authorization-endpoint-in-embedded-webviews/

## What failed for others
- Saves of itch.io games lost on iPad and iPhone, where the browser blocks storage inside a frame [title]: https://itch.io/t/2636350/localstorage-doesnt-work-for-html5-games-on-ipad-by-default · https://developer.apple.com/forums/thread/109909
- Local storage of wrapped apps now and then emptied by iOS [title]: https://developer.apple.com/forums/thread/742037 · https://developer.apple.com/forums/thread/770747.
- Wrapped sites refused under 4.2, one also for "hidden features" [title]: https://developer.apple.com/forums/thread/785584 · https://developer.apple.com/forums/thread/818306
- An itch.io upload that did not start because of too many files [title]: https://itch.io/t/5327199/too-many-files-in-zip-to-load-game

## Switch (a study only, O22)
- General Arcade has a JavaScript runtime for consoles, for RPG Maker MV / MZ games only (Switch, Switch 2, Xbox, PS5), at a fixed price after seeing the build [page]. https://generalarcade.com/runtimes/
- The Next Penelope (Construct 2, JavaScript) was ported by Seaven Studio to C++ in their own engine: over 70% of the player covered; input, sound, saves, drawing and about 20 shaders rewritten; 60 frames a second, 8 s to load [page]. https://seaven-studio.com/?p=506
- Leads, not read: ChowJS, a compiler for JavaScript on consoles https://javascriptweekly.com/link/113876/web
- **For us:** no road takes a page of HTML and CSS to Switch. The rules (`bramblewood-engine.js`, no browser needed) and the data can be kept; the screens are a rewrite in another engine. Price: by quote only.

## What it means for us
1. The page must know where it runs. One value (`window.BW_TARGET`), written by the packing tool, read in one place of the app.
2. **"localhost" may not mean "developer".** Our admin tools opened for anybody on localhost; the Android and iPhone apps run there. A packed game is never a developer's copy.
3. Portals: guest play only on Poki and CrazyGames, no server on Poki, no Google anywhere, no link out. itch.io keeps e-mail sign-in.
4. Under 1,000 files: card pictures (1,004 files) travel in packs; the first maps' stay single so the first fight loads little. Since 2027-01-01 (PLATFILES1) the brambles, the fields and the map stops' pictures too: 1,013 -> 817 files, and the tool stops above 950. Next to pack when it fills again: pictures shown as `<img>` only (`art/portraits`, `assets/raids`, `assets/npc`); a picture a style sheet names has to stay a file.
5. The save must work without storage, with a line that says so. On phones a copy of it lives outside the web view's storage and comes back when that is emptied.
6. Google sign-in is hidden in every packed build, so 4.8 does not apply to the iPhone app and Huawei finds no dead button.
7. Script fonts (Tamil, Chinese, Japanese, Korean) come from the package: Poki, Huawei and mainland China do not get Google Fonts.
8. Before a store listing: account deletion in the game, a privacy page linked in the game, pack odds before buying.

## Not found
- Whether Poki limits the number of files, and whether their frame allows storage; whether CrazyGames counts the whole game packed or unpacked. Whether itch.io's frame keeps storage on iPhone.
- 16 KB memory pages (Android): the page read says nothing; our app has no native code of its own.
- Nintendo's terms for web-based games (behind their developer portal).

## What we learned (measured 2026-12-31, PLATFORM1)
- A new player's first fight stands after 3.8 MB (brotli) on a portal. The first try took 9.2: three random title cards and the starting decks each pulled a pack of forty pictures.
- In a frame that may only run scripts, the game's own font files are refused (they count as another site's) and every storage call throws; scripts, pictures and sound work.
- A synchronous request fails in such a frame, so nothing may be read that way in a packed page.
- Electron fetches a spelling dictionary from a Google server at its start; `setSpellCheckerEnabled(false)` does not stop it, `setSpellCheckerLanguages([])` does.
- A save: 63 KB at Map 20, 110 at Map 56, 534 with eight copies of every card; gzipped 11, 19, 81.
