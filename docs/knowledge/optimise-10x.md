# Where a 10x hides (load, bandwidth, server) and what each platform demands

Owner 12-30 19:06. Read 2026-12-30 (search extracts).

## Load size decides who plays
- Poki asks for a first download under 8 MB; its guide says 5 MB for a good web game. https://sdk.poki.com/new-requirements · https://developers.poki.com/guide/web-game-engines
- Poki, 174 games: about 10 MB of first download keeps roughly 0.8 (USA), 0.7 (Egypt), 0.6 (Brazil) of the players who start loading (order as on the slide). https://www.w3.org/2018/12/games-workshop/slides/12-size-matters.pdf
- One game cut to 6 MB: median load 3.7 s, start-to-play from 50% to 72%. https://poki.com/blog/what-makes-high-quality-browser-game
- 70% start-to-play is solid, over 80% exceptional. https://poki.com/blog/how-we-made-cannon-clash-load-fast-and-boosted-conversion
- CrazyGames: first download 50 MB at most, 20 MB for the mobile home page, 250 MB and 1,500 files in all; the biggest win is to shrink, split or defer the first download; land directly in play. https://docs.crazygames.com/requirements/technical/ · https://docs.crazygames.com/resources/getting-to-the-first-frame/

## Server
- Supabase bills all bytes leaving it: ask for fewer fields, fewer calls, cache. https://supabase.com/kb/troubleshooting/all-about-supabase-egress-a_Sg_e
- One database region per project; read replicas put reads nearer to players. https://supabase.com/docs/guides/database/replication/read-replicas.md
- A query across an ocean adds hundreds of ms per round trip; cache what rarely changes at the edge. https://www.prisma.io/blog/make-your-applications-fast-globally.md
- Warning: a party game sent about 50 million realtime messages in 10 days by broadcasting everything. https://dev.to/yitao/nextjs-15-supabase-i-accidentally-blew-past-my-quota-by-1000-and-how-local-first-saved-it-1leh

## Platforms
- **Switch:** Nintendo's web framework ended with the Wii U. CrossCode (JavaScript, HTML5) needed a new way: interpreting the JavaScript was too slow, the port slipped from 2019 to July 2020, shipped with slow menus and audio lag, and was patched. https://www.siliconera.com/crosscode-interview-radical-fish-games-on-console-ports-and-whats-next/ · https://nintendoeverything.com/?p=643123 · https://twinfinite.net/news/crosscode-gets-a-new-patch-on-switch-fixes-slow-menus-more/
- **Huawei:** the Android build works through AppGallery; phones since late 2019 have no Google services, so Google sign-in and Play billing do not work there. HarmonyOS NEXT (mainland China) runs only native apps, no Android ones. https://capgo.app/blog/publish-capacitor-app-on-huawei-appgallery/
- **PC / Mac:** Electron stays the choice for Steam (docs/platform-roadmap-2026-10-17.md).

## What it means for us
1. Measure in "script read before play" and "bytes on a second visit", not only in MB downloaded.
2. One backend, one rules version (`RV`) and one content version for all releases; every client asks "what version?" first and downloads only what changed.
3. Rules (engine), content (data) and screen (UI) must be three parts. The engine already runs without a browser: that is the part a Switch port can keep.
4. Sign-in cannot be Google only: email or a device account that can be linked later is needed for Huawei, Switch and web portals.
5. Everything network-related must degrade to "play on, sync later".

## Measured here (2026-12-30, OPT1; tools/perf/weight.js)
- Splitting is not free on the wire: the app's functions compress to 1.01 MB (brotli 5) as one file, 1.16 MB in 12, 1.18 MB in 16. 12 files chosen: one fix is at most about 0.15 MB, the first download 4% larger than before.
- What makes splitting by page hard is load-time patching (effect modules wrap functions when they are read) and the number of places that start a fight (17), not the file count.

## Not found
- Nintendo's current terms for web-based games (behind their developer portal; needs the owner's own application).

## The server (searched 2026-12-30 23:20, for OPT2 and OPT10X-1)
- A project is bound to its region; moving = a new project plus a migration. https://supabase.com/kb/troubleshooting/change-project-region-eWJo5Z
- With the move the address and the keys change, and Google's client id and secret are copied over by hand (the owner's step). https://supabase.com/docs/guides/troubleshooting/change-project-region-eWJo5Z.md
- Free plan: two active projects by default, paused ones not counted. So a second project in Singapore can cost nothing, if the owner has a free slot. https://supabase.com/docs/guides/platform/billing-faq
- Loading everything the first screen needs with one database function beat "just enough data" in a real app: about nine calls gone, and no flicker between a fast and a full sync; what remained was the network. https://madmatvey.github.io/posts/ux-when-initial-app-loading
- One function for the start is worth it; one for every action becomes a burden. https://dev.to/adrianbailador/how-i-fixed-supabase-rate-limiting-in-production-58np
- Copying accounts: the auth tables, hashed passwords included, move between projects; a data dump holds `auth.users`; from an IPv4 network use the session pooler (port 5432), never the transaction pooler (6543). https://supabase.com/docs/guides/troubleshooting/migrating-auth-users-between-projects · https://supabase.com/docs/guides/self-hosting/restore-from-platform.md · https://www.prisma.io/docs/guides/switch-to-prisma-postgres/from-supabase
- **New tables are not reachable by the game until they get an explicit grant**: the default for new projects since 2026-05-30, enforced on existing ones on 2026-10-30. So every proposal states its grants, and a dump must keep them (no `--no-acl` for public). https://supabase.com/changelog/45329
- A free project with little activity over 7 days is paused; a paused one can be restored for 90 days, afterwards only its backup file. https://supabase.com/docs/guides/platform/free-project-pausing


## Second visits, pre-checks and the server library (searched 2026-12-31 01:10, for OPT2, OPT3 and the service worker)
- Chrome keeps compiled scripts in memory and, for scripts used often, on disk; since Chrome 66 the disk copy is made after the script has run, which cut parse and compile time by 20-40%. It is keyed on the script's text, so a file whose name and content stay the same keeps it. For us: small pieces that rarely change (OPT1), never a new hash without a real change. https://v8.dev/blog/improved-code-caching · https://v8.dev/blog/code-caching-for-devs
- The browser's own cache is a hint, not a promise; a service worker with Cache Storage is the tool for a start that must work from the device. https://web.dev/articles/service-workers-cache-storage.md
- Pre-checks (OPTIONS): PostgREST answers `Access-Control-Max-Age: 86400` by default; without that header Chrome asks again after 5 seconds. Our log shows about 90 a day for one player: check what the hosted gateway really answers. https://postgrest.org/en/v12/references/api/cors.html · https://cloudstreet-dev.github.io/Understanding-CORS/ch09-caching-preflight.html
- No pre-check at all: a same-origin rewrite in `vercel.json` (`/db/*` to the Supabase address): the browser sees its own site. To weigh: every call then passes Vercel (requests and bytes count there), and the sign-in token too. https://vercel.com/kb/guide/how-to-enable-cors
- Or "simple" requests (GET / POST, no custom header) need none; our calls carry `apikey` and `authorization`, so they do. https://clerk.com/blog/skip-cors-options-preflight
- supabase-js is built from separate packages (auth-js, postgrest-js, realtime-js, storage-js); the whole client cannot be cut down by a bundler because it is one class. So: load the packages we use, realtime later. https://lightrun.com/answers/supabase-supabase-js-tree-shaking · https://cdn.jsdelivr.net/gh/supabase/supabase-js@master/README.md

## The service worker (searched 2026-12-31 01:30, for OPT6)
- What breaks others: the page itself served cache-first, so players stay on a broken old version for good. The page goes network-first with a short time limit; files with a hash in their name or `?v=` go cache-first. https://ujjwaljain16.github.io/Service-Worker/ · https://developer.chrome.com/docs/workbox/service-worker-deployment
- Registering it before the page has loaded its own files makes the first visit slower, and pre-loading too much does too: register after the first screen, pre-load only what the start needs. https://developer.chrome.com/docs/workbox/service-worker-deployment
- Off switch: publish a worker that installs at once and has NO fetch handler; requests then pass as if there were none. Browsers compare the worker's file byte for byte and do not trust the HTTP cache for it. https://developer.chrome.com/docs/workbox/remove-buggy-service-workers
- Waking the worker costs time before a request goes out; navigation preload sends the page request while it wakes (all three engines). https://web.dev/blog/navigation-preload
- Answering a navigation without waiting for the network is the biggest single win of a worker over HTTP caching. https://web.dev/articles/handling-navigation-requests
- Our rule: page = network, or after 700 ms (slow line, offline) the last complete page from the device; a new page is kept only when all its pieces are on the device; `version.json` can say `"sw": false`.

## A resting page, and what one change restyles (2026-12-31, LAG4)
- **WebKit, "How Web Content Can Affect Power Usage"** (https://webkit.org/blog/8970/how-web-content-can-affect-power-usage/, search extract): the processor is a leading cause of battery drain; a page that works while it should be idle drains the battery and also answers slower. For us: a resting screen must ask for no frames. `tools/perf/loops.js` is the check.
- **web.dev, "Stick to compositor-only properties and manage layer count"** (https://web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count, search extract): animate transform and opacity only; do not give every element its own layer, each costs memory. For us: one still layer with the bright state per glow, never `will-change` on every card.
- **web.dev, "Reduce the scope and complexity of style calculations"** (https://web.dev/articles/reduce-the-scope-and-complexity-of-style-calculations, search extract): the number of restyled elements matters more than the selectors. Measured here: deleting 92% of our 15,316 rules saved a fifth of a pass (20 to 16 microseconds an element); moving two variables off the page's root took 590 elements out of a pass.
- **Chrome DevTools, Selector stats and the invalidation count** (https://developer.chrome.com/docs/devtools/performance/selector-stats): which rule restyled how many nodes. `SCAN_DEEP=2 node tools/perf/scan.js --shard fights-390-high` prints the same from the command line.
- **What failed for others:** an endless animation on an invisible loader (`opacity:0`) kept Firefox restyling every frame (https://dev.to/mortoray/highly-inefficient-invisible-animations-css-firefox-chrome-react-1g86, search extract). An element that rests must lose its animation, not only its opacity.
- **Traps met here:** `[style*=...]` in any rule makes every inline style write search the element's inside; a variable on the root restyles the page; `filter: drop-shadow()` cannot run on the graphics side though `filter: brightness()` can; a button that changes size for ever cannot be clicked by a browser test; markup compared with `innerHTML` never matches once emoji or quotes are rewritten.

## Painting and answering before the app (2026-12-31, OPT5 A)
- Searched: a stylesheet in the body holds back only what comes after it, and first-screen rules can be inline in the head. Titles and links only, pages not read: https://jakearchibald.com/2016/link-in-body/ · https://web.dev/defer-non-critical-css/
- Measured here (weak phone, 3 rounds): first paint 1.5 to 0.5 s; first tap taken 16.7 to 0.8 s. Copying a rule earlier never changes the cascade; the big sheet is moved back to the end of the head so styles added by scripts still win.
- A button shown before its code must hold the tap and click again after `DOMContentLoaded`, never pretend progress.

## Code read on first touch (2026-12-31, OPT5 B2)
- A synchronous request with its text put into an inline script keeps a late function's behaviour exactly (order, value, `this`) under a CSP without `unsafe-eval`; it freezes the page while it reads, so it is only the net, and the normal way is to load ahead. Refused by browsers while a page is closing, so nothing may need it there.
- Measured here: no start path (guest, named, signed in, other language, resume, veteran) reads one (`__bwLateSync`, test `opt5c`).

## A tap that answers, and a redraw that keeps its nodes (searched 2027-01-01, OPT22; titles and links only, pages not read)
- INP and yielding after the first paint: https://web.dev/articles/optimize-inp · https://groups.google.com/g/web-vitals-feedback/c/09iM2JboIkc
- Keyed lists without a framework (morphdom, lit's `repeat`): https://npmjs.com/morphdom · https://lit.dev/docs/templates/lists · https://github.com/bigskysoftware/idiomorph/
- A moved node loses state unless moved with `moveBefore()` (from the titles): https://developer.chrome.com/blog/movebefore-api
- Our rules (our own judgment, not read from these pages): pressed state and the tapped place first, the work after one frame (`requestAnimationFrame` then `setTimeout 0`); no library; keep a node only when the markup it was built from is equal, never patch inside it; a node that stays in its place is not re-inserted (focus, running animations); anything an effect wrote on a kept node is reset before reuse.
- What we learned (OPT23, 2027-01-01): keeping 23-28 of 29-33 tiles left a turn's redraw at 453 to 516 ms (4x). Over half of it is forced style and layout reads, not node creation. Measure where the time is before keying a list.
- What we learned (OPT24, 2027-01-01): a profiler charges the first read after a write with the whole layout, which the frame needs anyway. Before caching reads, take the readers out altogether and measure: that is the most it could save (here 492 to 465 ms).
- What we learned (OPT25, 2027-01-01): a trace charges "Animation" to every composited animation in each pass it did not cause. Turn the suspects off altogether (`redraw.js --css`) before fixing them: here all animation off was within the spread.

## Moving more code behind the start (searched 2027-01-02, APPSIZE2; titles and links only, pages not read)
- Splitting by coverage, loading on interaction, fetching ahead in idle time: https://web.dev/learn/performance/code-split-javascript · https://web.dev/unused-javascript · https://patterns.dev/vanilla/import-on-interaction
- Many small files against compression and cache reuse: https://web.dev/articles/granular-chunking-nextjs · https://www.patterns.dev/vanilla/compression
- Our rules (our own measures and judgment): what moves is what no measured start runs; it is still fetched after the loading screen, so a tap does not wait; a start must read nothing synchronously (`app_cover.js --held`).
