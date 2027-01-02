import json, os

SCRATCH = os.path.dirname(os.path.abspath(__file__)) + "/"

engine_src = open(SCRATCH + "bramblewood-engine.js", encoding="utf-8").read()
# 2026-12-16 (TESTFIX1216B): the engine script passed its 3.4 MB ceiling (tests/perf1205d). The tables it carries go without their design notes
# (skill-params _about, skill-delivery _about / notes, each cosmetic's look / era / exists: no page code reads them; tools and Node read the
# canonical files whole) and without JSON spaces: about 31 kB.
def _page_json(rel, drop):
    def strip(o):
        if isinstance(o, dict): return {k: strip(v) for k, v in o.items() if k not in drop}
        return [strip(v) for v in o] if isinstance(o, list) else o
    return json.dumps(strip(json.load(open(SCRATCH + rel, encoding="utf-8"))), ensure_ascii=False, separators=(",", ":"))
# 2026-10-21 (package TX): the type taxonomy (BramblewoodTaxonomy, every type comparison asks it) goes ahead of the engine, so the page,
# the app and the simulator worker (which gets engine_src as a string) all have it. Its data comes from python3 tools/type_taxonomy.py.
engine_src = open(SCRATCH + "bramblewood-taxonomy.js", encoding="utf-8").read() + "\n" + engine_src
# 2026-11-07 (package ENG34): each skill's delivery (melee / ranged / none) and what each on-hit effect rides, canonical/skill-delivery.json,
# goes ahead of the engine too (the engine's SKILL_DELIVERY reads __SKILL_DELIVERY__; in Node it require()s the file).
# 2026-11-07 (package ENG35): one skill per idea. canonical/skill-params.json (each family's parameters) and bramblewood-skillparams.js (expand /
# fuse, global BramblewoodSkillParams) go ahead of the engine, so the page, the app and the worker read fused cards and old twin keys alike.
engine_src = "var __SKILL_PARAMS__ = " + _page_json("canonical/skill-params.json", ("_about", "_aboutKinds")) + ";\n" + open(SCRATCH + "bramblewood-skillparams.js", encoding="utf-8").read() + "\n" + engine_src
engine_src = "var __SKILL_DELIVERY__ = " + _page_json("canonical/skill-delivery.json", ("_about", "notes")) + ";\n" + engine_src
# 2026-11-08 (package ENG36): the stat budget and Forge curve (BramblewoodBudget) go ahead of the engine too, so a summon comes out at its
# summoner's level (eng36SummonDefId reads forgeCurve) in the page, the app and the simulator worker (which gets engine_src only). The file is
# not added to ghosts_src again (the page block is engine_src + ghosts_src).
engine_src = open(SCRATCH + "bramblewood-budget.js", encoding="utf-8").read() + "\n" + engine_src
# Ghost decks for Async Arena + offline Raid (2026-10-03) — DOM-free, shared with tests/async-raid.js.
# 2026-12-24 (package FXMOVE1): bramblewood-cinematic.js (FX8, window.BramblewoodCinematic) moved to the end of the app script below (engine ceiling).
# 2026-10-16: + bramblewood-fx-g.js (FX.G: map titles, map grandeur, the fun set).
# 2026-11-16 (package FX11): + bramblewood-fx-h.js (FX.H: the crab's claw, the irradiated air, Healing / Worship / Gorge, Meiosis's death).
# 2026-11-27 (package VFX1): + bramblewood-fx-v.js (FX.V: skill, field and boss looks), after fx-h. 2026-12-24 (TESTDEBT5): moved to the end of the app script below (engine ceiling, as FXMOVE1).
# 2026-10-15: the six effect batches (bramblewood-fx-a.js … -f.js, window.FX.A…F) load right after unitfx; see
# docs/effects-lab-contract.md. They only define functions, so the order among them doesn't matter.
ghosts_src = open(SCRATCH + "bramblewood-ghosts.js", encoding="utf-8").read() + "\n" + open(SCRATCH + "bramblewood-autobattle.js", encoding="utf-8").read() + "\n" + open(SCRATCH + "bramblewood-raid.js", encoding="utf-8").read() + "\n" + open(SCRATCH + "bramblewood-trench.js", encoding="utf-8").read() + "\n" + open(SCRATCH + "bramblewood-coop.js", encoding="utf-8").read() + "\n" + open(SCRATCH + "bramblewood-integrity.js", encoding="utf-8").read() + "\n" + open(SCRATCH + "bramblewood-shaders.js", encoding="utf-8").read() + "\n" + "/*BW-PART:fx*/\n" + open(SCRATCH + "bramblewood-skillfx.js", encoding="utf-8").read() + "\n" + open(SCRATCH + "bramblewood-procfx.js", encoding="utf-8").read() + "\n" + open(SCRATCH + "bramblewood-unitfx.js", encoding="utf-8").read() + "\n" + "".join("/*BW-PART:fx-%s*/\n" % _b + open(SCRATCH + "bramblewood-fx-%s.js" % _b, encoding="utf-8").read() + "\n" for _b in "abcdefgh") + "/*BW-PART:ui*/\n" + open(SCRATCH + "bramblewood-splash.js", encoding="utf-8").read() + "\n" + open(SCRATCH + "bramblewood-i18n.js", encoding="utf-8").read()
# Game texts (2026-10-15, user: "offload it into a excel so I can edit the text from there"): the TEXT table and TX(), after the
# translation layer it hands its strings to. Edited through docs/game-texts.xlsx (tools/text/import_texts.py).
ghosts_src += "\n/*BW-PART:texts*/\n" + open(SCRATCH + "bramblewood-texts.js", encoding="utf-8").read()
# 2026-10-18 (R3-WP5 accessibility): modal focus management (aria-modal, focus in / Tab trap / Escape / focus back) for every
# role=dialog overlay, by one MutationObserver. DOM-only and self-guarding, so it rides in the same script block.
ghosts_src += "\n/*BW-PART:screens*/\n" + open(SCRATCH + "bramblewood-a11y.js", encoding="utf-8").read()
# 2026-10-19 (package G, guild skills): the skill list, costs and the Rooted Walls bramble Health math (BramblewoodGuild), DOM-free.
ghosts_src += "\n" + open(SCRATCH + "bramblewood-guild.js", encoding="utf-8").read()
# 2026-12-02 (package PERSONAL2): the cosmetics catalogue (canonical/cosmetics.json) and its DOM-free rules (BramblewoodCosmetics)
ghosts_src += "\nvar __COSMETICS__ = " + _page_json("canonical/cosmetics.json", ("_about", "look", "era", "exists")) + ";\n" + open(SCRATCH + "bramblewood-cosmetics.js", encoding="utf-8").read()
ghosts_src += "\n" + open(SCRATCH + "bramblewood-ui-places.js", encoding="utf-8").read()  # 2026-11-13 (package UIFX1): BramblewoodPlaces, the places' entrances (switchTab's hook)
# 2026-12-17 (package STORY1-STAGE): bramblewood-ui-story.js (window.StoryUI, UIFX3) moved to the end of the app script below: the engine script was over perf1205d's 3.4e6 ceiling.
# 2026-11-13 (package UIFX2): the world as a journey: map seasons, the travel beat between maps, the season ambient (BramblewoodWorld). DOM-only, self-guarding.
ghosts_src += "\n" + open(SCRATCH + "bramblewood-ui-world.js", encoding="utf-8").read()
# 2026-10-19 (package BF): the stat budget N(L) = (Base - 1 + L) x (1 + L/20) and the Forge level curve (BramblewoodBudget), DOM-free;
# the same file tools/skill_costs.js and the master hub use.
# 2026-11-08 (package ENG36): bramblewood-budget.js now rides at the head of engine_src (above), which the page loads in the same block
# just ahead of ghosts_src, so it is not added here again.
# 2026-10-21 (package CX5): the skill-cost pricing (SkillCosts, tools/skill_costs.js, the balance tools' and the hub's one copy) after the
# helper it reads, so the card editor's budget panel and the Test Lab price S from canonical/skill-costs.json (__SKILL_COSTS__ below).
# Its "#!" line is dropped; its command-line part only runs under node.
_sc_src = open(SCRATCH + "tools/skill_costs.js", encoding="utf-8").read()
ghosts_src += "\n" + (_sc_src.split("\n", 1)[1] if _sc_src.startswith("#!") else _sc_src)
_story2_src = open(SCRATCH + "bramblewood-story2.js", encoding="utf-8").read() + "\n" + open(SCRATCH + "bramblewood-storyfx.js", encoding="utf-8").read()  # 2027-01-02 (STORYFX1): its living pictures come in the same file
#  # 2026-12-25 (package STORY2): the road's story beats, a file of their own fetched when one is due (ensureGroup('story2'))
app_src = open(SCRATCH + "arena_app.js", encoding="utf-8").read()
# 2026-12-16 (package ROGUE3): the Expedition's run model (BramblewoodRogue, DOM-free) rides at the end of the app script: only the app's screens
# call it, and the engine script sits at its 3.4 MB ceiling (tests/perf1205d). At the end, so the debug account bar stays the first statement.
app_src += "\n" + open(SCRATCH + "bramblewood-rogue.js", encoding="utf-8").read()
# 2026-12-24 (package EXPASYNC5L): Expedition progress (BramblewoodExProgress: XP, Level, unlocks, history; canonical/expedition-progress.json without its look notes)
# its items as id and Level only (the page draws their names and looks from the cosmetics catalogue)
_exp = json.loads(_page_json("canonical/expedition-progress.json", ("_about", "look")))
_exp["items"] = [{"id": it["id"], "source": {k: it["source"][k] for k in ("from", "level") if k in it["source"]}}
                 for c in json.load(open(SCRATCH + "canonical/cosmetics.json", encoding="utf-8"))["categories"].values()
                 for it in c["items"] if it["source"]["kind"] == "expedition"]  # 2026-12-25 (EXPASYNC5L-2): the items moved to cosmetics.json
app_src += "\n(function(root){ root.__EXPROGRESS__ = " + json.dumps(_exp, ensure_ascii=False, separators=(",", ":")) + "; })(window);\n" + open(SCRATCH + "bramblewood-exprogress.js", encoding="utf-8").read()
# 2026-12-25 (package PUZZLE-CORE): World 1's 43 puzzles (BramblewoodPuzzle: registry, open, scoring, save + merge, reward once, Codex rows),
# canonical/puzzles.json without its notes, the same way: the app's screens (PUZZLE2-4) call it at run time, nothing at load
# 2026-12-25 (package PUZZLE2): the module stays in the app script (the save merge runs at boot); the data and the screens (bramblewood-puzzle-ui.js)
# are cut out below into the lazy group `puzzle`
app_src += "\n" + open(SCRATCH + "bramblewood-puzzle.js", encoding="utf-8").read()
app_src += "\n/*BW-PUZZLE-START*/\nBramblewoodPuzzle.setData(" + _page_json("canonical/puzzles.json", ("_about", "rewardNote", "stars")) + ");\n" + open(SCRATCH + "bramblewood-puzzle-ui.js", encoding="utf-8").read() + "\n" + open(SCRATCH + "bramblewood-puzzle-rocks.js", encoding="utf-8").read() + "\n" + open(SCRATCH + "bramblewood-wayside-ui.js", encoding="utf-8").read() + "\n/*BW-PUZZLE-END*/\n"
# 2026-12-18 (package UIUX1-G): the deck checks and Suggest swap (BramblewoodDeckCheck, DOM-free), here for the same two reasons (engine ceiling,
# debug bar first); the deck editor reads window.BramblewoodDeckCheck when Suggest is pressed, never at load.
# 2026-12-25 (package RANK2): the rank rules (BramblewoodRank, canonical/ranks.json without its note) and their page
app_src += "\nwindow.BRAMBLEWOOD_RANKS = " + _page_json("canonical/ranks.json", ("note",)) + ";\n" + open(SCRATCH + "bramblewood-rank.js", encoding="utf-8").read() + "\n" + open(SCRATCH + "bramblewood-rank-ui.js", encoding="utf-8").read()
app_src += "\n" + open(SCRATCH + "bramblewood-expedition-ui.js", encoding="utf-8").read()  # 2026-12-25 (EXSHELL1): the Expedition's screens; split_groups cuts them into the 'expedition' group
app_src += "\n" + open(SCRATCH + "bramblewood-deckcheck.js", encoding="utf-8").read()
app_src += "\n" + open(SCRATCH + "bramblewood-ui-story.js", encoding="utf-8").read()  # 2026-12-17 (STORY1-STAGE): StoryUI (defines functions only; the dialogue code calls it at run time)
app_src += "\n" + open(SCRATCH + "bramblewood-village.js", encoding="utf-8").read()  # 2026-12-25 (UISWARM1-VILLAGE): leaves the app script again as group "village" (tools/build/load_groups.json)
app_src += "\n/*BW-TAIL*/\n" + open(SCRATCH + "bramblewood-cinematic.js", encoding="utf-8").read()  # 2026-12-24 (FXMOVE1): only fights call it (AV1CINE block, typeof guard), at run time
app_src += "\n" + open(SCRATCH + "bramblewood-fx-v.js", encoding="utf-8").read()  # 2026-12-24 (TESTDEBT5): FX.V (VFX1 looks, the DOPA moments) is called at run time only (fights, rewards; fx-a / b / d / f guard FX.V), so it rides here: the engine script was 3.47 MB, over perf1205d's 3.4 MB
app_src += "\n" + open(SCRATCH + "bramblewood-arrive.js", encoding="utf-8").read().replace("/*ARV-ART*/{}/*ARV-ART-END*/", json.dumps({it["id"]: it["exists"][4:-4] for c in ("board-frame", "battlefield") for it in json.load(open(SCRATCH + "canonical/cosmetics.json", encoding="utf-8"))["categories"][c]["items"] if (it.get("exists") or "").endswith(".png")}, separators=(",", ":")), 1)  # 2027-01-02 (package OPEN1): how a won cosmetic arrives; FX.V's file, read after the first screen
_hide_src = "var HD = " + _page_json("canonical/hide.json", ("_about",)) + ";\n" + open(SCRATCH + "bramblewood-hide.js", encoding="utf-8").read()  # 2027-01-02 (HIDE1): hide one for a friend, a late file of its own
_draw_src = open(SCRATCH + "bramblewood-draw.js", encoding="utf-8").read()  # 2027-01-02 (DRAW1): draw a card before a fight by link, another
if os.environ.get("BW_INLINE") == "1": app_src += "\n" + _story2_src + "\n" + _hide_src + "\n" + _draw_src
# GSAP (2026-09-16, "GSAP-quality" animation pass): a page published via the Artifact tool is
# self-contained -- external CDN scripts (cdnjs, etc.) are blocked at publish time -- so GSAP
# core + the Flip plugin are inlined as literal script content instead of a <script src=...>
# tag. Fetched via `npm install gsap` (registry.npmjs.org is reachable even though the CDN
# isn't) rather than downloaded from a CDN directly.
gsap_src = open(SCRATCH + "gsap.min.js", encoding="utf-8").read()
gsap_flip_src = open(SCRATCH + "Flip.min.js", encoding="utf-8").read()
# Supabase JS SDK (2026-09-22, Raid multiplayer backend) — same reasoning as GSAP above: inlined
# as literal script content (fetched via `npm pack @supabase/supabase-js`, registry.npmjs.org)
# rather than a <script src=...> CDN tag, so the assembled file stays self-contained/offline-first
# regardless of which surface it's opened from. Defines a global `supabase` object with
# `.createClient(url, anonKey)` — see arena_app.js's initCloudSync() for how it's used.
supabase_src = open(SCRATCH + "supabase.umd.js", encoding="utf-8").read()

# Asset split (2026-10-05): card art, map terrain and the Home sprites used to be base64 data URIs
# inside index.html (4.8 MB of a 7.8 MB page). They're now written to assets/ next to index.html
# and referenced by URL with a ?v=<content hash> so browsers cache them and refetch only when they
# change. BW_INLINE=1 restores the old fully self-contained single file (e.g. for an Artifact).
import gzip
import base64, hashlib, re as _re
INLINE = os.environ.get("BW_INLINE") == "1"
ASSETS = SCRATCH + "assets/"
_written = set()
def _lossless(data):
    """The PNG as lossless WebP when that saves 10% or more, else None. Kept in .cache/webp by content (about 11 ms a picture; quality 100 / method 6 took 1.3 s for 2% less)."""
    fp = SCRATCH + ".cache/webp/" + hashlib.sha256(data).hexdigest()
    if not os.path.exists(fp):
        import io
        from PIL import Image
        im = Image.open(io.BytesIO(data)); alpha = im.mode in ("RGBA", "LA", "PA") or "transparency" in im.info
        buf = io.BytesIO(); im.convert("RGBA" if alpha else "RGB").save(buf, "WEBP", lossless=True, quality=75, method=4)
        os.makedirs(os.path.dirname(fp), exist_ok=True); open(fp, "wb").write(buf.getvalue() if buf.tell() < len(data) * .9 else b"")
    return open(fp, "rb").read() or None
def asset_url(rel, data, mime="image/png"):
    if INLINE:
        return "data:%s;base64,%s" % (mime, base64.b64encode(data).decode("ascii"))
    if rel.endswith(".png"): data = _lossless(data) or data  # 2026-12-31 (OPT3): the same pixels in WebP's lossless coding, about a quarter less. The name stays .png (a browser and PIL read the content, not the name), so saved art paths, open tabs and tools keep working
    path = ASSETS + rel
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if not os.path.exists(path) or open(path, "rb").read() != data:
        with open(path, "wb") as fh: fh.write(data)
    _written.add(path)
    return "assets/%s?v=%s" % (rel, hashlib.sha256(data).hexdigest()[:10])
# 2026-10-14: the card art is now raw NightCafe paintings (about 110 KB each as PNG); big PNG/JPEG art is shipped as WebP
# (quality 88, about a fifth of the size, no visible change). Small art and the canonical PNGs are left alone.
_WEBP_CACHE = {}
def _to_webp(data):
    k = hashlib.sha256(data).hexdigest()
    if k in _WEBP_CACHE: return _WEBP_CACHE[k]
    try:
        from PIL import Image
        import io
        im = Image.open(io.BytesIO(data))
        has_alpha = im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)
        im = im.convert("RGBA" if has_alpha else "RGB")
        buf = io.BytesIO(); im.save(buf, "WEBP", quality=88, method=6)
        out = buf.getvalue()
        res = out if len(out) < len(data) * 0.8 else None
    except Exception:
        res = None
    _WEBP_CACHE[k] = res
    return res
def bytes_to_asset(rel_base, data, sub="png"):
    """2026-12-18 (SHRINK4): the bytes-in core of data_uri_to_asset, so a card whose art is a path (art/cards/<id>.png) builds exactly the same file and URL."""
    ext = {"jpeg": "jpg", "svg+xml": "svg"}.get(sub, sub)
    if not INLINE and sub in ("png", "jpeg") and len(data) > 40000:
        w = _to_webp(data)
        if w: return asset_url("%s.webp" % rel_base, w, "image/webp")
    return asset_url("%s.%s" % (rel_base, ext), data, "image/" + sub)
def data_uri_to_asset(rel_base, uri):
    m = _re.match(r"data:image/([a-z+]+);base64,(.*)$", uri or "", _re.S)
    if not m: return uri
    return bytes_to_asset(rel_base, base64.b64decode(m.group(2)), m.group(1))

# Language packs (2026-10-05): lang/<code>.json -> assets/lang/<code>.js, loaded on demand by
# bramblewood-i18n.js (or all inlined with BW_INLINE=1).
import glob as _glob
_inline_packs, _packs = [], {}
# 2026-10-18 (audit I2: about 360 card names were in no pack): card names live in their own files, lang/cards/<code>.json (same
# {"English": "translation"} shape), merged into each built pack here; the main pack wins on a clash so a hand edit there sticks.
# Both the assets/lang/<code>.js file and the BW_INLINE=1 copy are made from the merged pack. tools/i18n_cards.py reports coverage.
_pack_codes = sorted({os.path.basename(_p)[:-5] for _p in _glob.glob(SCRATCH + "lang/*.json") + _glob.glob(SCRATCH + "lang/cards/*.json")})
for _code in _pack_codes:
    if _code == "en": continue
    _pack = {}
    # 2026-10-18 (package I3: about 5,000 UI texts, NPC lines, errands, card flavour and skill texts were in no pack): the rest of
    # the UI lives in lang/ui/<code>.json (made with tools/i18n_ui.py), merged first so lang/cards and the main pack win a clash.
    for _fp in (SCRATCH + "lang/ui/%s.json" % _code, SCRATCH + "lang/cards/%s.json" % _code, SCRATCH + "lang/%s.json" % _code):
        if os.path.exists(_fp): _pack.update(json.load(open(_fp, encoding="utf-8")))
    _js = "(window.BW_LANG_PACKS=window.BW_LANG_PACKS||{})[%s]=%s;\n" % (json.dumps(_code), json.dumps(_pack, ensure_ascii=False, separators=(",", ":")))
    if INLINE: _inline_packs.append(_js)
    else: _packs[_code] = _pack  # written at the end, in two parts, once it is known what the start holds in English (pieces.packs)
ghosts_src = ("".join(_inline_packs) if INLINE else "") + ghosts_src.replace("__LANG_PACK_URLS__", "{}", 1)
# Emoji sets (2026-10-17, user: "For Emoji - use the best and free one ... fluent flat"): tools/emoji/sets/<set>.json (made by
# tools/emoji/build_sets.py: only the ~540 emoji the game uses, svgo'd) -> assets/emoji/<set>.js, one file per set, which
# EmojiStyle in arena_app.js loads only when that set is in use (Fluent Flat is the default). No CDN. Under BW_INLINE=1 they
# become data: URLs like every other asset.
_emoji_urls = {}
for _fp in sorted(_glob.glob(SCRATCH + "tools/emoji/sets/*.json")):
    _ed = json.load(open(_fp, encoding="utf-8"))
    _js = "(window.BW_EMOJI_SETS=window.BW_EMOJI_SETS||{})[%s]=%s;\n" % (json.dumps(_ed["set"]), json.dumps({"vs": _ed.get("vs", []), "emoji": _ed["emoji"]}, ensure_ascii=False, separators=(",", ":")))
    _emoji_urls[_ed["set"]] = asset_url("emoji/%s.js" % _ed["set"], _js.encode("utf-8"), "text/javascript")
if app_src.count("__EMOJI_SET_URLS__") != 1: raise SystemExit("Expected exactly 1 __EMOJI_SET_URLS__ in arena_app.js")
# 2026-12-02 (package UIQUICK3, ARTCACHE1): the art/ pictures the app names at run time (areas, battle floors, board frames) get ?v=<content hash> like assets/,
# so a replaced picture is refetched at once instead of after the week's cache. Others (maps, npc, raids, frames, cards) already go through asset_url.
import glob
app_src = app_src.replace("__ART_V__", json.dumps({f[len(SCRATCH + "art/"):-4]: hashlib.sha256(open(f, "rb").read()).hexdigest()[:10]
    for d in ("areas", "areas/tiles", "battlefields", "boardframes", "grounds", "tentative", "wayside") for f in sorted(glob.glob(SCRATCH + "art/%s/*.png" % d))}, separators=(",", ":")), 1)
app_src = app_src.replace("__EMOJI_SET_URLS__", json.dumps(_emoji_urls), 1)
# 2026-12-31 (PACKART1): the painted packs (tools/art/art33_packs.py) go to assets/packs/ under one address tag for the whole set, so the page names no list of files
_pack_pics = [(os.path.basename(f), open(f, "rb").read()) for f in sorted(glob.glob(SCRATCH + "art/packs/web/*.webp"))]
if len(_pack_pics) < 27 or app_src.count("__PACK_V__") != 1: raise SystemExit("PACKART1: pack pictures missing (python3 tools/art/art33_packs.py)")
for _n, _d in _pack_pics: asset_url("packs/" + _n, _d, "image/webp")
app_src = app_src.replace("__PACK_V__", hashlib.sha256(b"".join(_d for _n, _d in _pack_pics)).hexdigest()[:10], 1)

def emoji_atlases():
    """2026-10-18 (Codex profiling: each emoji was its own SVG document to lay out and re-rasterise, about 8 per card): one
    sprite sheet per emoji set, tools/emoji/atlas/<set>.webp + .json, drawn by tools/emoji/build_atlas.py from the bundled set.
    A sheet whose hash no longer matches its set is rebuilt here (needs playwright + Chromium); if that can't run, the set
    ships without a sheet and EmojiStyle draws it the old way (one SVG per emoji), so the build never breaks over it.
    Returns {set: {pitch, cell, pad, vs, miss, parts: [{url, w, h, cols, keys}]}} for EMOJI_ATLAS in arena_app.js."""
    import subprocess, sys as _sys, importlib.util as _iu
    tool = SCRATCH + "tools/emoji/build_atlas.py"
    sys_dir = SCRATCH + "tools/emoji/atlas/"
    try:  # for set_hash() only (the module imports playwright inside build(), so loading it is cheap)
        _spec = _iu.spec_from_file_location("bw_build_atlas", tool); _mod = _iu.module_from_spec(_spec); _spec.loader.exec_module(_mod)
        _ns = {"set_hash": _mod.set_hash}
    except Exception as e:
        print("emoji atlas: cannot read %s (%s); emoji stay SVG" % (tool, e)); return {}
    out = {}
    for fp in sorted(_glob.glob(SCRATCH + "tools/emoji/sets/*.json")):
        ed = json.load(open(fp, encoding="utf-8")); name = ed["set"]
        meta_fp, img_fp = sys_dir + name + ".json", sys_dir + name + ".webp"
        def current():
            try: return os.path.exists(img_fp) and json.load(open(meta_fp, encoding="utf-8")).get("hash") == _ns["set_hash"](ed)
            except Exception: return False
        if not current():
            print("emoji atlas: %s is out of date, rebuilding (tools/emoji/build_atlas.py)" % name)
            try: subprocess.run([_sys.executable, tool, name], check=True, timeout=900)
            except Exception as e: print("emoji atlas: rebuild failed (%s); %s stays SVG" % (e, name))
        if not current(): continue
        meta = json.load(open(meta_fp, encoding="utf-8"))
        # 2026-12-31 (OPT3): the sheet is cut in parts by tools/emoji/order.json: what the first screens show, what the first fights show (OPT8), what later fights and the other pages show, the rest by 60.
        # The browser fetches a part when an emoji of it is on screen (one 704 KB sheet came before the first picture could show)
        import io
        from PIL import Image
        sheet, ord_, ks = Image.open(img_fp).convert("RGBA"), json.load(open(SCRATCH + "tools/emoji/order.json", encoding="utf-8")), meta["keys"]
        groups = [[k for k in ord_.get(g, []) if k in ks] for g in ("start", "fight", "play")]; rest = [k for k in ks if not any(k in g for g in groups)]
        meta["parts"] = []
        # 2027-01-01 (ART34): the resource and bottom-bar symbols are painted (art/icons/painted.png, one 64 px cell a key in painted.json); they take
        # the Fluent picture's cell here, so every place that draws the symbol gets them with no new file and no page code. Other styles keep their own.
        painted = json.load(open(SCRATCH + "art/icons/painted.json")) if name == "fluent" else []
        strip = Image.open(SCRATCH + "art/icons/painted.png").convert("RGBA") if painted else None
        for n, keys in enumerate(groups + [rest[i:i + 60] for i in range(0, len(rest), 60)]):
            if not keys: continue
            cols, pt = min(16, len(keys)), meta["pitch"]; im = Image.new("RGBA", (cols * pt, -(-len(keys) // cols) * pt))
            for i, k in enumerate(keys):
                j = ks.index(k); x, y = j % meta["cols"] * pt, j // meta["cols"] * pt; im.paste(sheet.crop((x, y, x + pt, y + pt)), (i % cols * pt, i // cols * pt))
                if k in painted: p = painted.index(k) * 64; im.paste(strip.crop((p, 0, p + 64, 64)), (i % cols * pt + meta["pad"], i // cols * pt + meta["pad"]))
            buf = io.BytesIO(); im.save(buf, "WEBP", lossless=True, quality=90, method=4)
            meta["parts"].append({"url": asset_url("emoji/%s-atlas-%d-%s.webp" % (name, n, hashlib.sha256(buf.getvalue()).hexdigest()[:8]), buf.getvalue(), "image/webp"), "w": im.width, "h": im.height, "cols": cols, "keys": keys})
        for k in ("hash", "set", "w", "h", "cols", "rows", "keys"): meta.pop(k, None)
        try:  # 2026-11-18 (UI60): per-emoji centring offsets, tools/emoji/offsets.json (tools/emoji/offsets.py); rebuilt when the sheet is newer
            _of = SCRATCH + "tools/emoji/offsets.json"
            if not os.path.exists(_of) or os.path.getmtime(_of) < os.path.getmtime(img_fp) or name not in json.load(open(_of, encoding="utf-8")):
                subprocess.run([_sys.executable, SCRATCH + "tools/emoji/offsets.py"], check=True, timeout=300)
            meta["off"] = {k: v for k, v in json.load(open(_of, encoding="utf-8")).get(name, {}).items() if k not in painted}  # ART34: the painted ones are centred
        except Exception as e: print("emoji offsets: skipped (%s)" % e)
        out[name] = meta
    return out
if app_src.count("__EMOJI_ATLAS__") != 1: raise SystemExit("Expected exactly 1 __EMOJI_ATLAS__ in arena_app.js")
app_src = app_src.replace("__EMOJI_ATLAS__", json.dumps(emoji_atlases(), separators=(",", ":")), 1)

canonical = json.load(open(SCRATCH + "canonical/cards.json", encoding="utf-8"))
# 2026-11-07 (package ENG35): cards.json keeps one fused key per skill family ("nocturnal": {"v": 2, "hp": 1}); the page gets the flat keys the
# game reads (tools/skill_params.py expand: the same data as before the fold, so the card-data hash and every save stay as they were).
import sys as _sys35
_sys35.path.insert(0, SCRATCH + "tools")
import skill_params as _sp35
canonical = [_sp35.expand_def(c) for c in canonical]
card_defs_obj, card_notes_obj = {}, {}
# Pool cards (2026-10-19, package AN, owner 23:04: "More thematic animals ... I'll pick and choose when balancing for a map"):
# candidates marked "pool": true are not live cards. They never enter __CARD_DEFS__ (so no pack, reward, Codex, CPU deck or card
# list of the game can see them, and the card-data hash is unchanged); Admin's Manage Cards lists them from __POOL_CARD_DEFS__.
pool_defs_obj = {c["id"]: dict(c) for c in canonical if c.get("pool")}
# 2026-12-18 (SHRINK4): cards.json holds art as a path (art/cards/<id>.png); tools/card_art.py reads either form. The pool cards (Admin only)
# keep shipping the identical data URI, and the live cards below go through bytes_to_asset, so the built files and URLs do not move.
import card_art as _ca
for _pd in pool_defs_obj.values():
    if isinstance(_pd.get("art"), str) and _pd["art"] and not _pd["art"].startswith("data:"):
        _b = _ca.art_bytes(_pd["art"], SCRATCH)
        if _b is not None: _pd["art"] = "data:image/png;base64," + base64.b64encode(_b).decode("ascii")
for c in canonical:
    if c.get("pool"): continue
    d = dict(c)  # keep 'id' inside the object too (many call sites read d.id directly)
    if isinstance(d.get("art"), str) and d["art"].startswith("data:"):
        d["art"] = data_uri_to_asset("cards/" + _re.sub(r"[^a-z0-9_-]", "-", d["id"].lower()), d["art"])
    elif isinstance(d.get("art"), str) and d["art"]:  # SHRINK4 (2026-12-18): a repo path
        _b = _ca.art_bytes(d["art"], SCRATCH)
        if _b is None: raise SystemExit("card art file missing: %s (%s)" % (d["id"], d["art"]))
        d["art"] = bytes_to_asset("cards/" + _re.sub(r"[^a-z0-9_-]", "-", d["id"].lower()), _b, "png")
    # 2026-12-25 (CLEANUP1-P1): a dated designer note is Admin-only (openCardDetail), 1.5 M chars of the app script: it goes to the card-notes data file (bwData), loaded before the card editor / Admin card detail
    if not INLINE and _re.search(r"\b20\d\d-\d\d-\d\d\b", d.get("creatorNote") or ""): card_notes_obj[d["id"]] = d.pop("creatorNote")
    card_defs_obj[d["id"]] = d
# 2026-12-25 (CLEANUP1-P1): every table baked into the page below is compact JSON (no space after , or :), about 130 K chars of the app script
card_defs_literal = json.dumps(card_defs_obj, ensure_ascii=False, separators=(",", ":"))

characters = json.load(open(SCRATCH + "canonical/characters.json", encoding="utf-8"))
character_defs_obj = {}
for ch in characters:
    cd = dict(ch)
    if isinstance(cd.get("art"), str) and cd["art"].startswith("data:"):
        cd["art"] = data_uri_to_asset("castles/" + _re.sub(r"[^a-z0-9_-]", "-", cd["id"].lower()), cd["art"])
    character_defs_obj[cd["id"]] = cd
character_defs_literal = json.dumps(character_defs_obj, ensure_ascii=False, separators=(",", ":"))

ARCHETYPE_ICON = {
    # 2026-09-14: the four combined "X & Y" categories were split into two independent,
    # multi-membership archetypes each (a card like the Scorpion just belongs to both).
    "River": "🏞️", "Otter": "🦦", "Flora": "🌳", "Ocean": "🌊", "Cetacean": "🐬", "Bee": "🐝",
    "Desert": "🏜️", "Frost": "❄️", "Insect": "🐜", "Owl": "🦉", "Oddity": "❓", "Village": "🏘️", "Leader": "👑", "Changeling": "🎭", "Shadow": "🌑", "Materia": "💠", "Equipment": "⚒️", "Spell": "✨",
    # Ants (2026-09-16, per explicit request): a sub-type of Insect — every ant card carries
    # BOTH "Insect" and "Ants" (see task90_update_cards.py-style retag pass in canonical/cards.json).
    "Ants": "🐜",
    "Dog": "🐕", "Cat": "🐈", "Ape": "🦍", "Arachnid": "🕷️", "Worm": "🪱",
    "Elemental": "🔥", "Fish": "🐟", "Porcupine": "🦔", "Reptile": "🦎",
    "Raccoon": "🦝", "Badger": "🦡", "Raven": "🐦‍⬛", "Wolf": "🐺", "Boar": "🐗",
    "Turtle": "🐢", "Chipmunk": "🐿️", "Eagle": "🦅", "Cephalopod": "🐙",
    "Bear": "🐻", "Deer": "🦌", "Fox": "🦊", "Beaver": "🦫", "Snake": "🐍",
    "Bat": "🦇", "Mouse": "🐭", "Horse": "🐴", "Frog": "🐸", "Rabbit": "🐇",
    "Sloth": "🦥", "Duck": "🦆", "Shrine": "🙏", "Forgotten": "🕯️", "Imp": "😈", "Devil": "👹",
    # 2026-09-14 "biome expansion" (item #9): new archetypes for biomes not yet covered.
    "Rainforest": "🌴", "Savanna": "🌾", "Tundra": "🦣", "Coral Reef": "🪸", "Mountain": "⛰️",
    "Swamp": "🐊", "Cave": "🦇", "Volcanic": "🌋", "Taiga": "🌲", "Coastal": "🌊", "Mangrove": "🌱",
    # Structure (2026-09-18, per explicit request: "remove the concept of 'type' as in structure
    # and unit — structure is just a subtype in types now"). Previously `type: 'Structure'|'Unit'`
    # was a separate dropdown field with no engine dependency at all (grep confirms nothing in
    # bramblewood-engine.js ever reads `.type` — a Structure just has 0 Attack, which the engine
    # already skips attacking with). Folding it into the existing Type Tags pill system (this
    # dict) means Structure cards can now ALSO carry a biome/animal tag alongside it, instead of
    # Type being an exclusive either/or choice with the tags array.
    "Structure": "🏗️",
    # King (2026-09-22, per explicit request: "New type: King. New card: King Maker - Passive:
    # King Slayer N - does N extra damage to Kings on hit."). Not an animal/geography tag like
    # the rest of this dict (same non-taxonomic special-category precedent as Structure/Shrine
    # above), so it's deliberately left out of ANIMAL_TYPE_ARCHETYPES/GEO_TYPE_ARCHETYPES in
    # arena_app.js — it just doesn't get counted in either Codex pie chart, same as those two.
    # Retroactively applied to the two existing cards whose NAMES already said "King" (Rodent
    # King, Glacial Ape-King) so King Slayer has real, thematically-grounded targets to hit from
    # the moment it ships, instead of being inert until new King-tagged content is added later.
    "King": "👑",
    # Hummingbird (2026-09-23, batch #28, per explicit request to build a matching Hummingbird
    # mini-roster alongside the new Otter-side Basics tier): the Sunfeather Dominion's people —
    # previously lore-only (see claude/lore-otters-vs-hummingbirds.md, "not yet wired into game
    # data"). A narrow single-species tag exactly like Otter/Bee/Ants above, NOT a broad
    # taxonomic class, so — same precedent as Otter/Bee/Ants (and King) — it's deliberately left
    # out of ANIMAL_TYPE_ARCHETYPES/GEO_TYPE_ARCHETYPES in arena_app.js and just falls into that
    # chart's "None (no broad animal type)" bucket, the same as every other single-species tag.
    # The lore doc's 7-caste system (Crimson Wing/Cobalt Talon/Gold-throated/Mosswing/Violet
    # Vane/Voidfeather/Sunthroat) is deliberately NOT modeled as its own mechanical tag this
    # batch — a caste is referenced only in each card's name/flavor text for texture. Giving 10
    # cards 7 new one-off pie-chart categories would be noise, not signal; full caste mechanical
    # identity (like the lore doc's own draft example cards with real abilities) is bigger future
    # content, not this batch's "basic tier" scope.
    "Hummingbird": "🐦",
    # Irradiated (2026-10-12, user: "Uranium resource, only for irradiated glow wyrms, axolotls and couatls").
    "Irradiated": "☢️",
    # The great beasts (2026-10-18, user: "Add a legendary leviathan ... second in rank as Dragons ... a unique balrog ... third in
    # rank ... Dragon-Turtles? also legendary"): each family is a tag of its own so more can follow (see creatureRank in arena_app.js).
    # The five Dragons already carried "Dragon" with no icon.
    "Dragon": "🐉", "Leviathan": "🐋", "Dragon-Turtle": "🐢", "Fiend": "👺",
}
archetype_icon_literal = json.dumps(ARCHETYPE_ICON, ensure_ascii=False, separators=(",", ":"))

template = open(SCRATCH + "arena_template.html", encoding="utf-8").read()

def sub_once(text, placeholder, replacement):
    count = text.count(placeholder)
    if count != 1:
        raise SystemExit(f"Expected exactly 1 occurrence of {placeholder!r}, found {count}")
    return text.replace(placeholder, replacement, 1)


out = template
# Splash art (2026-10-02): PixelLab otters-vs-hummingbirds scene, inlined as a data URI like the
# card art so the single-file build stays self-contained.
import base64
# 2026-12-31 (OPT7): both in WebP's lossless coding (same pixels): the picture is 47 KB instead of 157, first in line of every visit's download
_splash_uri = lambda b: ("data:image/webp;base64," if _lossless(b) else "data:image/png;base64,") + base64.b64encode(_lossless(b) or b).decode("ascii")
splash_png = open(SCRATCH + "art/splash.png", "rb").read()
# CSS custom property so the entrance screen and the Home scene share ONE copy of the data URI.
out = sub_once(out, "__SPLASH_ART__", _splash_uri(splash_png))
# 2026-12-31 (OPT14): the depth picture (17 KB of every first download) is no longer baked in: nothing has read it since the painting stopped bending (10-12)
# Conquest map backgrounds (2026-10-04): tools/make_map_backgrounds.py -> art/maps/<id>.png, one CSS
# custom property per map theme, shown pixelated under the map's light/vignette gradients.
_map_css = []
# Side maps that borrow another map's art (2026-10-15, user: "Are there any submaps with no background? fill them in."). These
# were plain byte-for-byte copies of their parent's PNG (and the app never switched them on), or had no art at all (Murgle
# Mayhem). Each is now recoloured here at build time so it never looks identical to the map it borrows from:
# id -> (source map, hue shift in degrees, saturation x, brightness x).
MAP_ART_DERIVED = {
    "mo": ("mf", -14, 0.80, 0.70),   # The Old Bramble: the old Outskirts forest (mf since the swap), darker and olive
    "mi": ("m6", 14, 1.25, 0.82),    # The Ice Hollow: the tundra, bluer and dimmer
    "mn": ("m4", -70, 1.25, 1.00),   # The Glimmer Depths: the caves, shifted from violet to teal
    "ms": ("mw", 22, 0.95, 0.80),    # The Sunken Grove: Gatorback Swamp, cooler and darker
    "mv": ("m10", 190, 1.00, 0.95),  # The Aerie Vault: Eyrie Heights, turned from slate blue to straw and twig
    "mx": ("m11", 16, 1.15, 0.78),   # Volcano Lair: the Sundered Peak, hotter orange and darker
    "mm": ("m8", 34, 1.10, 0.92),    # Murgle Mayhem (endless dungeon under Sable Swampmire): the swamp, tinted teal
    # 2026-10-18 (audit R3-WP6: the Spire and the Long Burrow drew only a gradient): the two last dungeons get backdrops too.
    "tw": ("m10", 12, 1.50, 0.82),   # The Babel Spire: Eyrie Heights' stone and sky pools, colder and bluer
    "mlb": ("m4", 120, 0.85, 1.05),  # The Long Burrow: the caves turned from violet to packed earth and root
    "muc": ("m4", 160, 0.55, 0.85),  # 2026-10-21 (package AR): the Undercroft, vaults under the Arena: the caves turned to old sandstone
    "mdg": ("mtut", -18, 0.75, 0.92), # 2026-11-07 (package CONTENT13): the Drill Grounds (admin only): the Tutorial meadow, trodden dusty and drier
}
def _derived_map_png(src, dh, ds, dv):
    from PIL import Image
    import io as _io, numpy as _np
    im = Image.open(SCRATCH + "art/maps/%s.png" % src).convert("RGB")
    hsv = _np.array(im.convert("HSV")).astype(_np.float32)
    hsv[..., 0] = (hsv[..., 0] + dh * 255.0 / 360.0) % 256
    hsv[..., 1] = _np.clip(hsv[..., 1] * ds, 0, 255); hsv[..., 2] = _np.clip(hsv[..., 2] * dv, 0, 255)
    out = Image.fromarray(hsv.astype(_np.uint8), "HSV").convert("RGB")
    buf = _io.BytesIO(); out.save(buf, format="PNG", optimize=True); return buf.getvalue()
_art_ids = []
# 2026-10-18: loops over whole map ids, so the Babel Spire ("tw", no "m" prefix) and the Long Burrow ("mlb") fit in.
for _id in ["m" + _m for _m in [str(i) for i in range(1, 30)] + ["tg", "cm", "rf", "dd", "sf", "sn", "fs", "tp", "sr", "cq", "bs", "pc", "dv", "tr", "bc", "kf", "bk", "fj", "f", "b", "g", "u", "p", "c", "w", "k", "h", "r", "l", "t", "d", "y", "q", "z", "e", "x", "s", "n", "v", "i", "o", "j", "m", "dg", "lb", "uc", "tut", "arena", "abyss", "pd", "wg", "jr"]] + ["tw"]:   # + "pd", the Pale Desert (2026-10-18, package PD); + "dg", the Drill Grounds (2026-11-07, CONTENT13)   # + the Arena's tourney ground and the raids' deep sea (2026-10-17)   # m1..m29 plus the 2026-10-09 field/beach maps
    _fp = SCRATCH + "art/maps/%s.png" % _id
    if _id in MAP_ART_DERIVED:
        _data = _derived_map_png(*MAP_ART_DERIVED[_id])
    elif os.path.exists(SCRATCH + "art/tentative/map-%s.png" % _id):  # 2026-12-15 (BGROLL1): tentative art 2026-12-15, the pilot near-isometric map art (m1, m4, m7); art/maps/<id>.png stays as the old one
        _data = open(SCRATCH + "art/tentative/map-%s.png" % _id, "rb").read()
    elif os.path.exists(_fp):
        _data = open(_fp, "rb").read()
    else:
        continue
    _art_ids.append(_id)
    _map_css.append(".map-theme-%s, .battlefield.map-%s{--map-art:url(%s);}" % (_id, _id, asset_url("maps/%s.png" % _id, _data)))
# The app only draws art for ids in MAP_ART_IDS (arena_app.js); six side maps had art baked in but were missing from it.
_mai = _re.search(r"const MAP_ART_IDS = new Set\(\[([^\]]*)\]\)", app_src)
_missing = sorted(set(_art_ids) - set(_re.findall(r'"([a-z0-9]+)"', _mai.group(1) if _mai else "")))
if _missing: raise SystemExit("MAP_ART_IDS in arena_app.js is missing maps that have art: %s" % ", ".join(_missing))
# Forge art (2026-10-12): tools/make_forge_art.py -> art/forge/bg.png + anvil.png (PixelLab versions replace them).
_fg = [(k, SCRATCH + "art/forge/%s.png" % f) for k, f in (("--forge-art", "bg"), ("--anvil-art", "anvil"))]
_fg = ["%s:url(%s);" % (k, asset_url("forge/" + os.path.basename(fp), open(fp, "rb").read())) for k, fp in _fg if os.path.exists(fp)]
if _fg: _map_css.append(":root{" + "".join(_fg) + "}")
# 2026-11-27 (SCENES1): the ART16 battle scenes (art/scenes/<slug>-bg|floor.png, 128 px cells, staged copies in art/staging/art16/scenes/)
# ship as lossless WebP (a third of the PNG); .scene-<slug> sets --scene-bg / --scene-floor on the battlefield (arena_app.js SCENE_OF_MAP).
def _scene_webp(fp):
    from PIL import Image
    import io as _io
    b = _io.BytesIO(); Image.open(fp).convert("RGB").save(b, "WEBP", lossless=True, method=6); return b.getvalue()
for _sl in ("cave", "kelp", "reef", "swamp", "tundra", "desert", "volcano", "canopy", "meadow", "river", "seacliff", "mushroom", "savanna", "springs", "taiga"):
    _vars = ""
    for _k, _v in (("bg", "--scene-bg"), ("floor", "--scene-floor")):
        _fp = SCRATCH + "art/scenes/%s-%s.png" % (_sl, _k)
        if os.path.exists(_fp): _vars += "%s:url(%s);" % (_v, asset_url("scenes/%s-%s.webp" % (_sl, _k), _scene_webp(_fp), "image/webp"))
    if _vars: _map_css.append(".battlefield.scene-%s{%s}" % (_sl, _vars))
out = out.replace("/*__MAP_ART_CSS__*/", "\n".join(_map_css), 1)
out = sub_once(out, "/*__EXPEDITION_CSS__*/", open(SCRATCH + "bramblewood-expedition-ui.css", encoding="utf-8").read())  # 2026-12-25 (EXSHELL1)
# Arrow projectiles (2026-10-04, Arrow / Fire Arrow skills): small pixel-art PNGs from art/fx/.
for _ph, _fn in (("__ARROW_PNG__", "art/fx/arrow.png"), ("__FIRE_ARROW_PNG__", "art/fx/fire_arrow.png")):
    _fp = SCRATCH + _fn
    app_src = app_src.replace(_ph, ("data:image/png;base64," + base64.b64encode(open(_fp, "rb").read()).decode("ascii")) if os.path.exists(_fp) else "", 1)
# 2027-01-01 (ART36): the animation strips (hammer, star, splash) are one sheet; the page's CSS names it
out = sub_once(out, "__ANIM36__", asset_url("fx/anim36.png", open(SCRATCH + "art/fx/anim36.png", "rb").read()))
# Home 2.5D layers (2026-10-03): foreground otter/hummingbird sprites (transparent PNGs) if present.
import os
def _home_sprite(name):
    path = SCRATCH + "art/home/" + name + ".png"
    return asset_url("home/" + name + ".png", open(path, "rb").read()) if os.path.exists(path) else ""
app_src = app_src.replace("__HOME_OTTER__", _home_sprite("otter"), 1).replace("__HOME_BIRD__", _home_sprite("hummingbird"), 1)
# 2026-11-19 (package PERF6): the marker line ends the engine's own part; the page cuts the simulator worker's engine text from the block (window.__BRAMBLEWOOD_ENGINE_SRC__)
ghosts_src = __import__("re").sub(r'"(art/alt/[a-z0-9_-]+\.webp)"', lambda m: '"%s"' % asset_url(m.group(1)[len("art/"):], open(SCRATCH + m.group(1), "rb").read(), "image/webp"), ghosts_src)  # 2027-01-02 (BIGBOSS1): a card skin's own picture
out = sub_once(out, "__ENGINE_SRC__", engine_src + "\n/*BW_ENGINE_END*/\n" + ghosts_src)
# app_src references __CARD_DEFS__ / __ARCHETYPE_ICON__ / __CHARACTER_DEFS__ inside itself
app_src = sub_once(app_src, "__CARD_DEFS__", card_defs_literal)
app_src = sub_once(app_src, "__POOL_CARD_DEFS__", json.dumps(pool_defs_obj, ensure_ascii=False, separators=(",", ":")))  # 2026-10-19 (package AN): Admin only
app_src = sub_once(app_src, "__ARCHETYPE_ICON__", archetype_icon_literal)
app_src = sub_once(app_src, "__CHARACTER_DEFS__", character_defs_literal)
# Version + card-data check (2026-10-11, user: "a per-session card_data hash plus version check: if the client is
# outdated, ask to update; if the hash is wrong for that version, the data is corrupted"). The build id and the
# expected card-data hash are baked into the page and written to version.json, which the page re-reads each session.
import subprocess as _sp
_tmp = SCRATCH + ".card_defs_tmp.json"
with open(_tmp, "w", encoding="utf-8") as _fh: _fh.write(card_defs_literal)
_res = _sp.run(["node", "-e", "const I=require(process.argv[1]);process.stdout.write(I.cardDataHash(JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'))))", SCRATCH + "bramblewood-integrity.js", _tmp], capture_output=True, text=True)
os.remove(_tmp)
card_hash = _res.stdout.strip()
if not card_hash: raise SystemExit("card hash failed: " + _res.stderr)
build_id = hashlib.sha256((app_src + engine_src + ghosts_src + card_defs_literal + character_defs_literal).encode("utf-8")).hexdigest()[:12]
app_src = sub_once(app_src, "__BUILD_ID__", build_id)
app_src = sub_once(app_src, "__BUILD_CARD_HASH__", card_hash)
with open(SCRATCH + "version.json", "w", encoding="utf-8") as _fh: json.dump(dict({"build": build_id, "cardHash": card_hash}, **({"sw": False} if os.path.exists(SCRATCH + "tools/build/sw-off") else {})), _fh)
# Raid boss + NPC portraits (2026-10-13): `art` values that are repo paths (art/raids/<id>.png, art/npc/<speaker>.png)
# become hashed assets/ URLs (or data URIs under BW_INLINE), the same as card art.
def _path_art(rel):
    fp = SCRATCH + rel
    return asset_url(rel[len("art/"):], open(fp, "rb").read()) if rel.startswith("art/") and os.path.exists(fp) else rel
def _with_path_art(items):
    for it in items:
        if isinstance(it, dict) and isinstance(it.get("art"), str) and not it["art"].startswith("data:"): it["art"] = _path_art(it["art"])
    return items
raid_bosses_literal = json.dumps(_with_path_art(json.load(open(SCRATCH + "canonical/raid-bosses.json", encoding="utf-8"))), ensure_ascii=False, separators=(",", ":"))
# 2026-10-16 (user: "Card backings -> 4 types for now…"): art/backings/<kind>.png (CARD_BACKINGS in arena_app.js) too.
# 2026-10-16 (user: "...I meant the front card frame. To have 4 types..."): and art/frames/<kind>.png (CARD_FRAMES).
app_src = _re.sub(r"art:'(art/(?:npc|fields|backings|frames)/[a-z0-9_-]+\.png)'", lambda m: "art:'%s'" % _path_art(m.group(1)), app_src)
# 2026-10-19 (package U3): the raid brambles' portraits (RAID_BRAMBLES in arena_app.js: art/raids/<name>.svg or .png) too.
def _path_art_any(rel):
    fp = SCRATCH + rel
    if not os.path.exists(fp): return rel
    return asset_url(rel[len("art/"):], open(fp, "rb").read(), "image/svg+xml" if rel.endswith(".svg") else "image/png")
app_src = _re.sub(r"art:'(art/raids/[a-z0-9_-]+\.(?:svg|png))'", lambda m: "art:'%s'" % _path_art_any(m.group(1)), app_src)
# 2027-01-02 (package BIGBOSS1): the big bosses' paintings and their maps (BOSS_SPLASH in arena_app.js)
app_src = _re.sub(r"'(art/bossart/[a-z0-9_-]+\.webp)'", lambda m: "'%s'" % asset_url(m.group(1)[len("art/"):], open(SCRATCH + m.group(1), "rb").read(), "image/webp"), app_src)
app_src = sub_once(app_src, "__RAID_BOSSES__", raid_bosses_literal)
app_src = sub_once(app_src, "__STORY2_SIZES__", json.dumps({n: z for n, z in _re.findall(r"(?m)^  (\d+): \{size:'(small|big)'", _story2_src)}))  # 2026-12-25 (STORY2): which maps have a beat
# 2026-10-21 (package CX5): the canonical skill-cost table the hub folds into (tools/hub/apply_skill_costs.js), read by SkillCosts.make
# 2026-12-07 (package AUDIT2): the shipped build keeps this table (426 KB) and REF_DECK_SETS (346 KB) out of the app script; see the data files below
_skill_costs_json = json.dumps(json.load(open(SCRATCH + "canonical/skill-costs.json", encoding="utf-8")), ensure_ascii=False, separators=(",", ":"))
app_src = sub_once(app_src, "__SKILL_COSTS__", _skill_costs_json if os.environ.get("BW_INLINE") == "1" else "bwDataInit('skill-costs')")
# 2027-01-01 (APPSIZE1): the reference decks are their own file (arena_app.js is near 10 MB), read as written by tools/opt/ref_decks.js
_ref_sets_json = open(SCRATCH + "canonical/ref-deck-sets.json", encoding="utf-8").read().strip()
app_src = sub_once(app_src, "__REF_DECK_SETS__", _ref_sets_json if os.environ.get("BW_INLINE") == "1" else "bwDataInit('ref-decks')")
# 2026-10-23 (package HUB2): card upgrade and Forge costs (canonical/upgrade-costs.json); the hub Costs tab edits it, tools/fold_upgrade_costs.js folds the edits back
app_src = sub_once(app_src, "__UPGRADE_COSTS__", json.dumps(json.load(open(SCRATCH + "canonical/upgrade-costs.json", encoding="utf-8")), ensure_ascii=False, separators=(",", ":")))
# 2026-10-22 (package MP): which cards belong to which map (canonical/map-pools.json); the admin's live edits (card_overrides __cfg:map-pools:<id>) win over it at load, tools/fold_map_pools.js folds them back
# 2026-12-01 (package FIELD3-B): each Maps 0-40 fight's fields and its boss's tune (canonical/map-fields.json, tools/field3_apply.py); arena_app.js fightRules
app_src = sub_once(app_src, "__MAP_FIELDS__", json.dumps(json.load(open(SCRATCH + "canonical/map-fields.json", encoding="utf-8")), ensure_ascii=False, separators=(",", ":")))
app_src = sub_once(app_src, "__MAP_POOLS__", json.dumps(json.load(open(SCRATCH + "canonical/map-pools.json", encoding="utf-8")), ensure_ascii=False, separators=(",", ":")))
# 2026-12-01 (package MAPORDER1-A): the published map layouts and the owner's Map cards picks, folded from card_overrides (__cfg:map-layout:* /
# __cfg:map-picks:*, tools/maporder1a_fold_2026_12_01.js); a live row still wins over them at load (arena_app.js mapLayoutOf, ui37Picks)
app_src = sub_once(app_src, "__MAP_LAYOUTS__", json.dumps({"maps": json.load(open(SCRATCH + "canonical/map-layouts.json", encoding="utf-8"))["maps"]}, ensure_ascii=False, separators=(",", ":")))
app_src = sub_once(app_src, "__MAP_PICKS__", json.dumps({"maps": json.load(open(SCRATCH + "canonical/map-picks.json", encoding="utf-8"))["maps"]}, ensure_ascii=False, separators=(",", ":")))
# 2026-10-28 (package PACK1): the owner's pack extras (canonical/pack-extras.json); a basic pack draws from its maps' lists + these (arena_app.js packIndex)
app_src = sub_once(app_src, "__PACK_EXTRAS__", json.dumps({k: v for k, v in json.load(open(SCRATCH + "canonical/pack-extras.json", encoding="utf-8")).items() if not k.startswith("_")}, ensure_ascii=False, separators=(",", ":")))
# 2026-11-22 (package PACKSET1): Claude's bonus-card and tutorial suggestions for the Pack Editor's All cards panels (tools/packset1_suggest.js)
# 2026-11-22 (package MAPSWAP1): Claude's map swaps for the Map cards window (tools/mapswap1_suggest.js)
app_src = sub_once(app_src, "__MAP_SWAPS__", json.dumps({"maps": json.load(open(SCRATCH + "canonical/map-swap-suggestions.json", encoding="utf-8"))["maps"]}, ensure_ascii=False, separators=(",", ":")))
app_src = sub_once(app_src, "__PACK_BONUS__", json.dumps({k: v for k, v in json.load(open(SCRATCH + "canonical/pack-bonus-suggestions.json", encoding="utf-8")).items() if k in ("bonus", "tutorial")}, ensure_ascii=False, separators=(",", ":")))
# 2026-10-29 (package REVIEW1): the map list review (canonical/map-review.json, filled by THEME3): chosen / cut / maybe cards per map, shown in the 🃏 Map cards overlay
app_src = sub_once(app_src, "__MAP_REVIEW__", json.dumps({k: v for k, v in json.load(open(SCRATCH + "canonical/map-review.json", encoding="utf-8")).items() if k in ("built", "maps")}, ensure_ascii=False, separators=(",", ":")))
# 2026-11-04 (package UI22): Claude's recommended cards per map (canonical/claude-new-cards.json, built by tools/ui22_claude_new_2026_11_04.py), shown in the Map cards window and put on no list
# 2026-11-05 (package UI21): the keyword each early map introduces (canonical/map-keywords.json), shown in the Map cards window
app_src = sub_once(app_src, "__MAP_KEYWORDS__", json.dumps(json.load(open(SCRATCH + "canonical/map-keywords.json", encoding="utf-8"))["keywords"], ensure_ascii=False, separators=(",", ":")))
# 2026-11-07 (package UI30, owner 09:47 #16): the skills thematic to introduce at each main map (the Map cards window's "Sugg. Intro" pills)
# 2026-11-08 (package UI34): the canonical skill counter table (threat -> counters, status -> counters) for the Map cards window's Counters group; the notes and the noCounter list stay in the file
app_src = sub_once(app_src, "__SKILL_COUNTER_TABLE__", json.dumps({k: json.load(open(SCRATCH + "canonical/skill-counters.json", encoding="utf-8"))[k] for k in ("counters", "applies", "statuses")}, ensure_ascii=False, separators=(",", ":")))
app_src = sub_once(app_src, "__MINOR_SKILLS__", json.dumps(json.load(open(SCRATCH + "canonical/minor-skills.json", encoding="utf-8"))["skills"], separators=(",", ":")))  # 2026-11-08 (UI35 #9)
app_src = sub_once(app_src, "__CODEX_SKILL_SUGG__", json.dumps(json.load(open(SCRATCH + "canonical/codex-skill-suggestions.json", encoding="utf-8"))["maps"], ensure_ascii=False, separators=(",", ":")))  # 2026-11-08 (UI35 #22)
app_src = sub_once(app_src, "__SKILL_CLASSES__", json.dumps({k: v for k, v in json.load(open(SCRATCH + "docs/design/skill-classes-2026-12-06.json", encoding="utf-8")).items() if k in ("lord", "signature", "suggestLord", "ranked")}, ensure_ascii=False, separators=(",", ":")))  # 2026-12-06 (MAPSKILL): Lord / Signature skills for the Map cards window
app_src = sub_once(app_src, "__MAP_INTRO_SUGG__", json.dumps(json.load(open(SCRATCH + "canonical/map-intro-suggestions.json", encoding="utf-8"))["suggestions"], ensure_ascii=False, separators=(",", ":")))
# 2026-11-06 (owner 23:51 #15): SKILLREC1 skill recommendations shown as tiles in the Map cards window (map name without the "(side map ...)" note)
# 2026-11-07 (package UI24 #7): card power for the card editor, from tools/card_balance.js's report: {date, wr: {cardId: win %}}; null when the file is absent
_cp_path = SCRATCH + "docs/balance/card-balance.json"
# 2026-11-07 (package BAL25, owner 11-07 09:47): the v3 measure (tools/card_balance.js --v3: Maps 0-20 cards, 400 games, random
# day/night and fields, Lumber in the filler, top-40% advanced pool) wins when its report is there; the v2 file stays the fallback
if os.path.exists(SCRATCH + "docs/balance/bal25/card-power.json"):
    _cp_path = SCRATCH + "docs/balance/bal25/card-power.json"
_cp = None
if os.path.exists(_cp_path):
    _cpd = json.load(open(_cp_path, encoding="utf-8"))
    _cpr = {r["id"]: r["winRate"] for r in _cpd.get("rows", []) if r.get("id") is not None and r.get("winRate") is not None}
    # 2026-11-07 (owner 11-06 23:35 #7: "0 means average"): the tool's 50% means "adds nothing over filler", and the median card
    # sits well below it (about 30% on 11-07), so the editor's number is centred on the median measured card: shown = win% - median + 50
    # 2026-11-16 (package CARDPOW1): the median of the Maps 0-20 cards only; the rows of a --scope=all run outside them (scope "extra": Map 21+,
    # no list, tokens, fields) are rated but do not move the zero
    _cpv = sorted(r["winRate"] for r in _cpd.get("rows", []) if r.get("id") is not None and r.get("winRate") is not None and r.get("scope") != "extra")
    _cpm = (_cpv[len(_cpv) // 2] if len(_cpv) % 2 else (_cpv[len(_cpv) // 2 - 1] + _cpv[len(_cpv) // 2]) / 2) if _cpv else 50
    _cp = {"date": _cpd.get("generated", ""), "wr": {k: round(v - _cpm + 50, 1) for k, v in _cpr.items()}, "median": _cpm}
    # 2026-11-07 (package BAL22, owner 07:37): the advanced win % (against decks of the top-20% cards; shown as advRate - 50, not
    # re-centred) and the played share (games the card was played in / games run) per card; cards without them are left out
    _cp["adv"] = {r["id"]: r["advRate"] for r in _cpd.get("rows", []) if r.get("id") is not None and r.get("advRate") is not None}
    _cp["ps"] = {r["id"]: r["playedShare"] for r in _cpd.get("rows", []) if r.get("id") is not None and r.get("playedShare") is not None}
    # 2026-11-07 (package BAL25, owner 09:47 #4): v3 adds "for its budget" per card (power - the fit's expected power at its N, in win %
    # points; 0 = as strong as its rarity, Lumber, Wait, map and skills say), the measure's version and its games per card
    if _cpd.get("v") == 3:
        _cp["v"] = 3
        _cp["games"] = _cpd.get("games")
        _cp["fb"] = {r["id"]: r["forBudget"] for r in _cpd.get("rows", []) if r.get("id") is not None and r.get("forBudget") is not None}
# 2026-11-07 (package UI32, owner 18:55 #5): the measured stats per card, so the Power badge can say "edited since rated". Each row of the run's report
# holds the card's attack, health and skill keys at the level it was measured (measuredAt); the skill VALUES (to see a raised skill) come from
# canonical/cards.json as it was at the commit that last wrote the report, as the run reads them (its own effects).
# fp: {id: [attack, health, {skill: value}, level, hasTriggers]}. Without git (a tarball build) the values default to true and only added / removed
# skills show. The comparison itself is done in the page, at the same level (ui32PowerChange).
if _cp is not None and os.path.exists(_cp_path):
    _vals = {}
    try:
        import subprocess as _sp32
        _rel = os.path.relpath(_cp_path, SCRATCH)
        _sha = _sp32.run(["git", "log", "-1", "--format=%H", "--", _rel], cwd=SCRATCH, capture_output=True, text=True, timeout=60).stdout.strip()
        if _sha:
            _cj = json.loads(_sp32.run(["git", "show", _sha + ":canonical/cards.json"], cwd=SCRATCH, capture_output=True, text=True, timeout=60).stdout)
            _cj = _cj if isinstance(_cj, list) else _cj.get("cards", [])
            _vals = {_c.get("id"): _c for _c in _cj}
    except Exception:
        _vals = {}
    _fp = {}
    for _r in _cpd.get("rows", []):
        _id = _r.get("id")
        if _id is None or _r.get("attack") is None:
            continue
        _lv = _r.get("measuredAt", 1) or 0
        _keys = [k for k in (_r.get("skills") or []) if k != "triggers"]
        _fx = {}
        _c = _vals.get(_id)
        if _c:
            _e = dict(_sp35.expand(_c.get("effects") or {}))  # ENG35: a fused card reads as its flat keys
            for _k in list(_keys):  # ENG35: a run that listed a fused key measured its parts too (nocturnal -> nocturnalHp ...)
                for _old in ((_sp35.params().get("families", {}).get(_k) or {}).get("params") or {}).values():
                    if _old in _e and _old not in _keys:
                        _keys.append(_old)  # the run measures a card's own effects (no level-granted ones), as tools/card_balance.js does
            for _k in _keys:
                if _k in _e and not isinstance(_e[_k], (dict, list)):
                    _fx[_k] = _e[_k]
        for _k in _keys:
            _fx.setdefault(_k, True)
        _fp[_id] = [_r.get("attack"), _r.get("health"), _fx, _lv, 1 if "triggers" in (_r.get("skills") or []) else 0]
    _cp["fp"] = _fp
app_src = sub_once(app_src, "__CARD_POWER__", json.dumps(_cp, ensure_ascii=False, separators=(",", ":")))
app_src = sub_once(app_src, "__SKILL_RECS__", json.dumps([{"mapName": r["mapName"].split(" (")[0], "card": r["card"], "cardName": r["cardName"], "why": r.get("why", ""), "fx": r.get("proposedEffects")} for r in json.load(open(SCRATCH + "docs/skill-recommendations-2026-11-04.json", encoding="utf-8"))["rows"] if r.get("proposedEffects")], ensure_ascii=False, separators=(",", ":")))
# 2026-11-07 (package UI29): CONTENT16's pack plan (canonical/pack-plan.json) for the admin Pack editor: the zones, each list's rule, counts and
# proposal (add / remove / movedIn, the proposed zone's cards) and every card's source (a pair [today, proposed] when the proposal changes it).
# The long notes, budgets and issue lists stay in the file. A missing file bakes in null (the editor then shows the live lists only).
def _pack_plan_for_game(path):
    try:
        d = json.load(open(path, encoding="utf-8"))
    except (OSError, ValueError):
        return None
    packs = {}
    for k, p in (d.get("packs") or {}).items():
        pr = p.get("proposal") or {}
        q = {"name": p.get("name"), "kind": p.get("kind"), "rule": p.get("todayRule", ""), "zone": p.get("zone"),
             "now": (p.get("current") or {}).get("count"), "proposed": p.get("proposedCount"),
             "add": [{"id": a["id"], "why": a.get("why", "")} for a in pr.get("add", [])],
             "remove": [{"id": a["id"], "why": a.get("why", ""), "moveTo": a.get("moveTo")} for a in pr.get("remove", [])],
             "movedIn": [{"id": a["id"], "why": a.get("why", ""), "from": a.get("from")} for a in pr.get("movedIn", [])]}
        if p.get("inProposedZone"):
            q["zoneCards"] = p["inProposedZone"].get("cards", [])
        if pr.get("note"):
            q["note"] = pr["note"]
        if k == "starter":
            q["byPick"] = (p.get("current") or {}).get("byPick", {})
        packs[k] = q
    src = {}
    for cid, s in (d.get("sources") or {}).items():
        prop = (s.get("proposed") or {}).get("source")
        src[cid] = [s.get("source"), prop] if prop and prop != s.get("source") else s.get("source")
    zones = [{k: z.get(k) for k in ("id", "maps", "pack", "name", "mapNames", "submaps")} for z in d.get("zones", [])]
    return {"built": d.get("built", ""), "zones": zones, "packs": packs, "sources": src}
app_src = sub_once(app_src, "__PACK_PLAN__", json.dumps(_pack_plan_for_game(SCRATCH + "canonical/pack-plan.json"), ensure_ascii=False, separators=(",", ":")))
app_src = sub_once(app_src, "__CLAUDE_NEW__",json.dumps({k: v for k, v in json.load(open(SCRATCH + "canonical/claude-new-cards.json", encoding="utf-8")).items() if k in ("theme5", "skillrec", "content17", "list1")}, ensure_ascii=False, separators=(",", ":")))  # 2026-11-07 (CONTENT17): + the per-map theme groups; 2026-11-13 (LIST1): + the NEW! gap picks
# 2026-11-09 (package UI38): the admin Map cards window's bigger Prospects pool (fit ranking, concepts, families), docs/design/map-prospects-2026-11-09.json
def _map_prospects_for_game(p):
    d = json.load(open(p, encoding="utf-8"))
    return {"rules": d.get("rules", {}), "family": d.get("family", {}), "exotic": d.get("exotic", []), "maps": {k: {"fit": m.get("fit", []), "concepts": m.get("concepts", [])} for k, m in (d.get("maps") or {}).items()}}
app_src = sub_once(app_src, "__MAP_PROSPECTS__", json.dumps(_map_prospects_for_game(SCRATCH + "docs/design/map-prospects-2026-11-09.json"), ensure_ascii=False, separators=(",", ":")))
# 2026-11-10 (package UI44): Claude's thematic card proposals for the side maps (docs/design/side-map-cards-2026-11-10.json): only `fits` (card ids) and `add` ({id, why}) per side map
def _side_proposals_for_game(p):
    d = json.load(open(p, encoding="utf-8"))
    return {k: {"fits": [x for x in (m.get("fits") or []) if isinstance(x, str)], "add": [{"id": e.get("id"), "why": e.get("why", "")} for e in (m.get("add") or []) if isinstance(e, dict) and e.get("id")]} for k, m in d.items() if isinstance(m, dict)}
app_src = sub_once(app_src, "__SIDE_PROPOSALS__", json.dumps(_side_proposals_for_game(SCRATCH + "docs/design/side-map-cards-2026-11-10.json"), ensure_ascii=False, separators=(",", ":")))
# 2026-11-20 (package CARRY1): Claude's explicit carry picks per map ({mapId: [{id, why}]}; keys starting with _ are notes, not baked)
app_src = sub_once(app_src, "__CARRY_PICKS__", json.dumps({k: v for k, v in json.load(open(SCRATCH + "docs/design/carry-picks-2026-11-20.json", encoding="utf-8")).items() if not k.startswith("_")}, ensure_ascii=False, separators=(",", ":")))
# 2026-10-24 (package PRO, owner 00:28): the hidden N-PRO-k fights per map (canonical/pro-skirmishes.json, written by tools/opt/pro_skirmishes.js --apply);
# only what the game reads is baked in (not the replaced decks, the skipped candidates or the tool's notes)
def _pro_for_game(d):
    keep = ("id", "name", "level", "leaders", "deck", "later")
    out = {}
    for mid, m in (d.get("maps") or {}).items():
        f = m.get("field") or {}
        out[mid] = {"map": m.get("map"), "name": m.get("name"), "field": {k: f.get(k) for k in ("rules", "terrain", "summary", "boss")},
                    "pro": [dict({k: e.get(k) for k in keep}, source={k: (e.get("source") or {}).get(k) for k in ("file", "optimum", "score", "ci", "generated")},
                                 h2h=(None if not e.get("h2h") else {k: e["h2h"].get(k) for k in ("p", "n", "elo", "ci")})) for e in (m.get("pro") or [])]}
        # 2026-10-25 (package PL2, PRO-UI): the BPRO decks (N-BPRO-k, the map's own pool; PRO2) are baked the same way, so the game shows them too
        out[mid]["bpro"] = [dict({k: e.get(k) for k in keep}, source={k: (e.get("source") or {}).get(k) for k in ("file", "optimum", "score", "ci", "generated")},
                                 h2h=(None if not e.get("h2h") else {k: e["h2h"].get(k) for k in ("p", "n", "elo", "ci")})) for e in (m.get("bpro") or [])]
        # 2026-11-02 (package BAL11, owner 14:26): the WPRO decks (the map's weakest legal decks), drawn by the map's N-WK practice skirmish
        out[mid]["wpro"] = [dict({k: e.get(k) for k in keep}, source={k: (e.get("source") or {}).get(k) for k in ("file", "score", "ci", "refWins", "generated")})
                            for e in (m.get("wpro") or [])]
    return {"updated": d.get("updated"), "rule": d.get("rule"), "maps": out}
_pro_file = SCRATCH + "canonical/pro-skirmishes.json"
app_src = sub_once(app_src, "__PRO_SKIRMISHES__", json.dumps(_pro_for_game(json.load(open(_pro_file, encoding="utf-8"))) if os.path.exists(_pro_file) else {"maps": {}}, ensure_ascii=False, separators=(",", ":")))
# 2026-11-07 (package BAL24, owner BAL21-2 09:10 / 09:14): Admin's PRO marks. From the newest docs/balance/pro-ease-*.json (by its "generated")
# that plays the reference ladder (refs ladder-1 .. ladder-10) and the Map reference: per map, its N-SK decks (BPRO, else PRO, as skirmDecksOf)
# and its N-WK decks (WPRO): win = those decks' mean win rate against the ladder decks (the ladder's losses), mapRef = the Map reference's mean
# win rate against them; flag "weak" (N-SK: a PRO / BPRO deck the Map reference beats over 0.85) / "strong" (N-WK: a WPRO deck it beats under
# 0.50), with flagDecks / flagRef. docs/evaluation-protocol.md section 3.
BAL24_RULE = {"band": [0.15, 0.30], "skEasy": 0.85, "wkStrong": 0.50}
def _bal24_marks(pro):
    best = None
    # 2026-12-18 (FIXB-TOOLS, TESTDEBT4-B5): also read the gzipped files (65a99e958 gzipped the newest ladder file on 12-17)
    for f in _glob.glob(SCRATCH + "docs/balance/pro-ease-*.json") + _glob.glob(SCRATCH + "docs/balance/pro-ease-*.json.gz"):
        try: d = json.load(gzip.open(f, "rt", encoding="utf-8") if f.endswith(".gz") else open(f, encoding="utf-8"))
        except Exception: continue
        refs = (d.get("settings") or {}).get("refs") or []
        if "map" in refs and any(str(r).startswith("ladder-") for r in refs) and (best is None or (d.get("generated") or "") > (best[1].get("generated") or "")): best = (f, d)
    out = {"rule": BAL24_RULE, "file": None, "marks": {}}
    if not best: return out
    out["file"], out["generated"] = os.path.relpath(best[0], SCRATCH), best[1].get("generated")
    rows = {}
    # 2026-12-13 (CONSIST1): rows join a deck by (map id, deck id); a deck re-keyed to the MAPS3 order also finds the rows of its old id (idWas),
    # and an old id that another map's deck now carries is not read for it (e.g. 9-PRO-1 was Mangrove Shallows', now Caves & Alcoves')
    for r in best[1].get("rows") or []: rows.setdefault((r.get("mapId"), r["id"]), []).append(r)
    rows_of = lambda mid, e: rows.get((mid, e["id"]), []) + (rows.get((mid, e["idWas"]), []) if e.get("idWas") else [])
    for mid, m in (pro.get("maps") or {}).items():
        sk, wk = m.get("bpro") or m.get("pro") or [], m.get("wpro") or []
        for decks, sfx, weak in ((sk, "-SK", False), (wk, "-WK", True)):
            if not decks: continue
            key = _re.sub(r"-[BW]?PRO-\d+$", "", decks[0]["id"]) + sfx
            lad = [r for e in decks for r in rows_of(mid, e) if str(r.get("ref", "")).startswith("ladder-")]
            mp = [r for e in decks for r in rows_of(mid, e) if r.get("ref") == "map"]
            if not lad and not mp: continue
            win = round(sum(r["losses"] for r in lad) / sum(r["n"] for r in lad), 3) if lad else None
            mref = round(sum(r["wins"] for r in mp) / sum(r["n"] for r in mp), 3) if mp else None
            # the flag is per deck: N-SK is TOO WEAK when any of the map's strong decks (PRO and BPRO, BAL21-2's 7-PRO-4 / 20-A-PRO-2 are PRO
            # decks) is beaten by the Map reference over 85%; N-WK is TOO STRONG when any WPRO deck holds it under 50%
            judged = (m.get("pro") or []) + (m.get("bpro") or []) if not weak else wk
            per = [(e["id"], [r for r in rows_of(mid, e) if r.get("ref") == "map"]) for e in judged]
            per = [(i, round(sum(r["wins"] for r in rs) / sum(r["n"] for r in rs), 3)) for i, rs in per if rs]
            hit = [(i, p) for i, p in per if (p > BAL24_RULE["skEasy"] if not weak else p < BAL24_RULE["wkStrong"])]
            out["marks"][key] = {"win": win, "n": sum(r["n"] for r in lad), "mapRef": mref, "flag": ("strong" if weak else "weak") if hit else None,
                                 "flagDecks": [i for i, p in hit], "flagRef": (min(p for i, p in hit) if weak else max(p for i, p in hit)) if hit else None}
    return out
app_src = sub_once(app_src, "__BAL24_PRO_MARKS__", json.dumps(_bal24_marks(json.load(open(_pro_file, encoding="utf-8"))) if os.path.exists(_pro_file) else {"marks": {}}, ensure_ascii=False, separators=(",", ":")))
# 2026-11-11 (package REF6, owner 00:16): Admin's reference win rates on a road fight's panel, from the newest complete docs/balance/ref6/ref6-*.json
# (by its "generated"; node tools/ref6/measure.js --tag <t>): per fight "<mapId>:<key>" -> [mean, p10, p90 (game noise taken out), Map reference, Reference-2] in %, games
def _ref6_labels():
    best = None
    for f in _glob.glob(SCRATCH + "docs/balance/ref6/ref6-*.json"):
        try: d = json.load(open(f, encoding="utf-8"))
        except Exception: continue
        if d.get("complete") and (best is None or (d.get("generated") or "") > (best[1].get("generated") or "")): best = (f, d)
    if not best: return {"fights": {}}
    d = best[1]
    out = {"file": os.path.relpath(best[0], SCRATCH), "tag": d.get("tag"), "generated": d.get("generated"), "games": d.get("games"), "refGames": d.get("refGames"), "players": (d.get("ladder") or {}).get("players"), "fights": {}}
    for mid, m in (d.get("maps") or {}).items():
        for k, x in (m.get("fights") or {}).items(): out["fights"][mid + ":" + k] = [x.get("mean"), x.get("p10e"), x.get("p90e"), x.get("mapRef"), x.get("ref2"), x.get("games")]
    return out
app_src = sub_once(app_src, "__REF6_LABELS__", json.dumps(_ref6_labels(), ensure_ascii=False, separators=(",", ":")))
app_src = sub_once(app_src, "__RAIDS__", json.dumps(_with_path_art(json.load(open(SCRATCH + "canonical/raids.json", encoding="utf-8"))), ensure_ascii=False, separators=(",", ":")))
# 2026-10-19 (package UT): each animal's kind, for the Codex's animal filter (canonical/animal-tags.json, python3 tools/animal_tags.py)
app_src = sub_once(app_src, "__ANIMAL_GROUPS__", json.dumps({r["animal"]: r["group"] for r in json.load(open(SCRATCH + "canonical/animal-tags.json", encoding="utf-8"))["cards"] if r.get("animal")}, ensure_ascii=False, sort_keys=True, separators=(",", ":")))
# insert GSAP + Flip, then the app script (which depends on both), right before </body> --
# GSAP must load and register its plugin BEFORE arena_app.js runs (it calls gsap.Flip.from()
# and gsap.timeline() at module-eval-adjacent times, e.g. inside renderBoard()).
gsap_block = (
    f"<script>\n{gsap_src}\n</script>\n"
    f"<script>\n{gsap_flip_src}\n</script>\n"
    f"<script>if(typeof gsap!=='undefined' && typeof Flip!=='undefined'){{ gsap.registerPlugin(Flip); }}</script>\n"
    f"<script>\n{supabase_src}\n</script>\n"
)
out = sub_once(out, "</body>", f"{gsap_block}<script id=\"bwAppBlock\">\n{app_src}\n</script>\n</body>")  # 2026-12-05 (PERF1205d): id so the build can lift it out

# Any other large inline image left in the page (the biome card textures in the stylesheet, each
# pasted twice) moves to assets/tex/, named by content so duplicates collapse to one file. The
# splash stays inline: the WebGL splash shader can't read a separate image file
# when the page is opened straight from disk.
if not INLINE:
    _keep = set()
    for _fn in ("art/splash.png",):
        if os.path.exists(SCRATCH + _fn): _keep.add(_splash_uri(open(SCRATCH + _fn, "rb").read()).split(",", 1)[1])
    def _ext(m):
        b64 = m.group(2)
        if len(b64) < 20000 or b64 in _keep: return m.group(0)
        data = base64.b64decode(b64)
        return asset_url("tex/%s.%s" % (hashlib.sha256(data).hexdigest()[:16], "jpg" if m.group(1)=="jpeg" else m.group(1)), data)
    out = _re.sub(r"data:image/(png|jpeg|webp|gif);base64,([A-Za-z0-9+/=]+)", _ext, out)
# 2026-12-05 (package PERF1205d, owner: "the lag starts the moment you enter the game"): the page was 19 MB, 16.8 MB of it inline script that the browser
# parsed and compiled on every visit (about 1.3 s native, seconds on a phone) and could never code-cache. The shipped build now (1) strips comments from the engine, app and style text
# (and the blank lines they leave; tools/build/strip_js.js with acorn; no renaming, no reflowing: function names, messages and the text tests grep stay), and (2) writes the two big script
# blocks as assets/js/engine.<hash>.js and assets/js/app.<hash>.js, named by content so a stale cached script can never pair with a new page, plus
# assets/js/engine-text.<hash>.js (the engine text the Admin simulator hands its workers, loaded only when asked). Sources keep their comments.
# BW_INLINE=1 (the single-file Artifact) keeps everything inline and unstripped. BW_NO_MINIFY=1 externalises without stripping (for diffing).
def _strip_css(t):
    """Comments out of a stylesheet (outside strings and url(...)), plus the blank lines and trailing spaces they leave. Nothing else changes."""
    out, i, n = [], 0, len(t)
    while i < n:
        c = t[i]
        if c == "/" and t.startswith("/*", i):
            j = t.find("*/", i + 2); i = n if j < 0 else j + 2; out.append(" ")
        elif c in "\"'":
            j = i + 1
            while j < n and t[j] != c: j += 2 if t[j] == "\\" else 1
            out.append(t[i:j + 1]); i = j + 1
        elif t.startswith("url(", i) and i + 4 < n and t[i + 4] not in "\"' ":
            j = t.find(")", i); j = n - 1 if j < 0 else j; out.append(t[i:j + 1]); i = j + 1
        else:
            out.append(c); i += 1
    return "\n".join(l.rstrip() for l in "".join(out).split("\n") if l.strip()) + "\n"
def _minify(text, loader):
    """2026-12-05 (PERF1205d): comments stripped, nothing renamed or reflowed (tools/build/strip_js.js with acorn; _strip_css), so the text tests grep still matches."""
    if os.environ.get("BW_NO_MINIFY") == "1": return text
    if loader == "css": return _strip_css(text)
    import subprocess as _spm
    env = dict(os.environ); env.setdefault("NODE_PATH", "/opt/npm-tools/node_modules")
    r = _spm.run(["node", SCRATCH + "tools/build/strip_js.js"], input=text.encode("utf-8"), capture_output=True, env=env)
    if r.returncode != 0: raise SystemExit("strip_js failed on a script block (npm install --prefix tools acorn?):\n%s" % r.stderr.decode("utf-8", "replace")[:2000])
    return r.stdout.decode("utf-8")
def _js_asset(name, text):
    data = text.encode("utf-8")
    rel = "js/%s.%s.js" % (name, hashlib.sha256(data).hexdigest()[:10])
    path = ASSETS + rel
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if not os.path.exists(path) or open(path, "rb").read() != data:
        with open(path, "wb") as fh: fh.write(data)
    _written.add(path)
    return "assets/" + rel
if not INLINE:
    import sys as _syspc; _syspc.path.insert(0, SCRATCH + "tools/build"); import pieces
    # 2026-12-07 (package AUDIT2): the two big tables as hashed data files fetched on first use (bwData in arena_app.js)
    _data_urls = {"ref-decks": _js_asset("ref-decks", '(window.__BW_DATA=window.__BW_DATA||{})["ref-decks"]=' + _ref_sets_json + ";\n"),
                  "skill-costs": _js_asset("skill-costs", '(window.__BW_DATA=window.__BW_DATA||{})["skill-costs"]=' + _skill_costs_json + ";\n"),
                  "boss-splash": _js_asset("boss-splash", _minify(open(SCRATCH + "bramblewood-bosssplash.js", encoding="utf-8").read(), "js") + '\n(window.__BW_DATA=window.__BW_DATA||{})["boss-splash"]=1;\n'),  # 2027-01-02 (BIGBOSS1)
                  "card-notes": _js_asset("card-notes", '(window.__BW_DATA=window.__BW_DATA||{})["card-notes"]=' + json.dumps(card_notes_obj, ensure_ascii=False, separators=(",", ":")) + ";\n")}  # 2026-12-25 (CLEANUP1-P1)
    # 2026-12-30 (package OPT1): what only an admin (or a PRO fight link) reads leaves the players' script: each table's baked JSON goes to a data file
    # and `const NAME = bwDataInit(file, NAME)` stands in for it (arena_app.js bwDataApply fills it). tests/opt1-2026-12-30.js keeps the list honest.
    _OPT1 = {"admin-data": ["CARD_POWER", "MAP_REVIEW", "UI38_PROS", "CLAUDE_NEW", "PACK_PLAN", "PACKSET_SUG", "MAP_PICKS_BASE", "MAP_SWAPS", "UI44_SIDE", "POOL_CARD_DEFS",
                            "BAL24_PRO_MARKS", "REF6_LABELS", "MAP_INTRO_SUGG", "UI35_CODEX", "SKILL_CLASSES", "CARRY1_PICKS"],
             "pro-fights": ["PRO_SKIRMISHES"]}
    for _file, _names in _OPT1.items():
        _tab = []
        for _n in _names:
            _m = _re.search(r"^const %s = " % _n, out, _re.M)
            if not _m: raise SystemExit("OPT1: no `const %s = ` in the page" % _n)
            _end = json.JSONDecoder().raw_decode(out, _m.end())[1]
            _tab.append(json.dumps(_n) + ":" + out[_m.end():_end])
            out = out[:_m.end()] + "bwDataInit('%s', '%s')" % (_file, _n) + out[_end:]
        _data_urls[_file] = _js_asset(_file, '(window.__BW_DATA=window.__BW_DATA||{})["%s"]={' % _file + ",".join(_tab) + "};\n")
    _U0, _U1 = "/*BW-DATA-URLS*/", "/*BW-DATA-URLS-END*/"
    _a = out.index(_U0) + len(_U0); _b = out.index(_U1, _a)
    out = out[:_a] + json.dumps(_data_urls) + out[_b:]
    _EB, _EE = '<script id="bwEngineBlock">', "</script>"
    _a = out.index(_EB) + len(_EB); _b = out.index(_EE, _a)
    _blk = out[_a:_b]; _k = _blk.index("/*BW_ENGINE_END*/")
    # 2026-12-30 (package OPT1): the engine block is several files, cut where one source file ends and the next begins (tools/build/pieces.py)
    _eng = _minify(_blk[:_k], "js")
    _parts = _re.split(r"/\*BW-PART:([\w-]+)\*/\n", _blk[_k + len("/*BW_ENGINE_END*/"):])
    _parts = [("core", _parts[0])] + list(zip(_parts[1::2], _parts[2::2]))
    # 2026-12-31 (OPT9): FX.A to FX.H are read after the first screen (bwFx in arena_app.js), as group files; every call to them asks first whether they are there
    _fx_urls = {_pn: _js_asset(_pn, _minify(_pt, "js")) for _pn, _pt in _parts if _re.fullmatch(r"fx-[a-h]", _pn)}
    if len(_fx_urls) != 8: raise SystemExit("OPT9: %d effect files, not 8" % len(_fx_urls))
    # 2026-12-31 (OPT5 B2): what no start screen runs leaves the engine block for late-<part> files (tools/build/late.js, late_boot.js)
    # 2026-12-31 (package OPT15): the text table is split once it is known what the start names (pieces.words)
    _tt = _re.compile(r"/\*TEXT-TABLE-START\*/(\{.*?\n\})/\*TEXT-TABLE-END\*/", _re.S)
    _texts = json.loads(_re.sub(r",\s*\}$", "}", _tt.search(dict(_parts)["texts"]).group(1)))
    _parts = [(_pn, _tt.sub("__BW_FIRST_TEXTS__", _pt) if _pn == "texts" else _pt) for _pn, _pt in _parts]
    _min = {_pn: _minify(_pt, "js") for _pn, _pt in _parts if _pn not in _fx_urls}
    _min["engine"] = _eng
    _lurls, _lfns, _lobjs = pieces.late(_min, _js_asset, SCRATCH)
    _others = list(_min.values()) + [_minify(_pt, "js") for _pn, _pt in _parts if _pn in _fx_urls]
    _late_tag = "__BW_LATE_BOOT__"  # filled once the app's late files are named
    _eng_tags = "\n".join([pieces.tag(_js_asset("engine", _min["engine"]), "bwEngineBlock")] + ["__BW_TEXTS_TAG__" if _pn == "texts" else pieces.tag(_js_asset(_pn, _min[_pn])) for _pn, _pt in _parts if _pn not in _fx_urls] + [_late_tag])
    _txt_url = _js_asset("engine-text", "window.__BW_ENGINE_TEXT=" + json.dumps(_eng + "\n", ensure_ascii=False).replace("</", "<\\/") + ";\n")
    out = out[:_a - len(_EB)] + _eng_tags + out[_b + len(_EE):]
    out = out.replace("__ENGINE_TEXT_URL__", _txt_url, 1)
    _AB = '<script id="bwAppBlock">\n'
    _a = out.index(_AB); _b = out.index("\n</script>\n</body>", _a)
    # 2026-12-09 (package LOAD2): whole screens players rarely open leave the app script for assets/js/grp-<name>.<hash>.js, loaded on first use (ensureGroup); see tools/build/split_groups.js
    import subprocess as _spg, tempfile as _tf
    _app_text = out[_a + len(_AB):_b]
    _pa, _pb = _app_text.index("/*BW-PUZZLE-START*/"), _app_text.index("/*BW-PUZZLE-END*/")
    _pz_text = _app_text[_pa:_pb]; _app_text = _app_text[:_pa] + _app_text[_pb:]
    # 2027-01-01 (package SOUND3): the music's pieces and renderer, then the recorded sounds with their index: one group file, asked for after the first touch
    _ma, _mb = _app_text.index("// MUSIC2:BEGIN"), _app_text.index("// MUSIC2:END")
    _snd_bank = json.load(open(SCRATCH + "canonical/sound-bank.json", encoding="utf-8"))
    for _sk in ("takes", "notes", "beds", "story"): # story: STORYFX1 (tools/audio/build_story.py); beds: SOUND5, the places' loops
        _sf = ASSETS + "snd/" + _snd_bank[_sk]["file"]; _written.add(_sf)
        if not os.path.exists(_sf): raise SystemExit("SOUND3: %s is not there (python3 tools/audio/build_bank.py, build_beds.py)" % _sf)
        _snd_bank[_sk]["file"] += "?v=" + _snd_bank[_sk]["file"].split(".")[1]; _snd_bank[_sk].pop("sources", None)
    _snd_bank.pop("_about", None)
    _snd_text = _app_text[_ma:_mb] + "\n" + open(SCRATCH + "bramblewood-sound3.js", encoding="utf-8").read().replace("/*SOUND-BANK*/{}/*SOUND-BANK-END*/", json.dumps(_snd_bank, separators=(",", ":")), 1)
    _app_text = _app_text[:_ma] + _app_text[_mb:]
    # 2026-12-30 (package OPT1): admin-only tables written as code (they hold functions) ride behind the admin group's functions
    _aa, _ab = _app_text.index("/*BW-ADMIN-DATA-START*/"), _app_text.index("/*BW-ADMIN-DATA-END*/")
    _adm_text = _app_text[_aa:_ab]; _app_text = _app_text[:_aa] + _app_text[_ab:]
    with _tf.TemporaryDirectory() as _td:
        open(_td + "/app.js", "w", encoding="utf-8").write(_app_text); open(_td + "/rest.txt", "w", encoding="utf-8").write(out[:_a] + out[_b:] + _pz_text + _story2_src + _hide_src + _draw_src + _adm_text + _snd_text)
        _env = dict(os.environ); _env.setdefault("NODE_PATH", "/opt/npm-tools/node_modules")
        _r = _spg.run(["node", SCRATCH + "tools/build/split_groups.js", _td + "/app.js", _td + "/rest.txt", SCRATCH + "tools/build/load_groups.json"], capture_output=True, env=_env)
        if _r.returncode != 0: raise SystemExit("split_groups failed:\n" + _r.stderr.decode("utf-8", "replace")[:2000])
    _sp = json.loads(_r.stdout.decode("utf-8"))
    _sp["groups"]["admin"] += _adm_text + "\n"
    _group_urls = {g: _js_asset("grp-" + g, _minify(t, "js")) for g, t in _sp["groups"].items()}
    _group_urls.update(_fx_urls)
    # 2026-12-30 (OPT1): the board effects written as modules at the end of the app script (the attack cut, FX.V) are a file of their own; 2026-12-31 (OPT9): read with the other effects
    _app0, _tail = _sp["app"].split("/*BW-TAIL*/\n"); _sp["app"] = _app0; _group_urls["boardfx"] = _js_asset("boardfx", _minify(_tail, "js"))
    _group_urls["story2"] = _js_asset("grp-story2", _minify(_story2_src, "js"))
    _group_urls["hide"] = _js_asset("grp-hide", _minify(_hide_src, "js"))
    _group_urls["draw"] = _js_asset("grp-draw", _minify(_draw_src, "js"))
    _group_urls["sound3"] = _js_asset("grp-sound3", _minify(_snd_text, "js"))
    _group_urls["puzzle"] = _js_asset("grp-puzzle", _minify(_pz_text, "js"))
    # 2026-12-25 (package VFXREEL1): the Admin effects reel (tools/build/vfxreel.py), fetched only when an admin opens it from Home
    import sys as _sysvr; _sysvr.path.insert(0, SCRATCH + "tools/build")
    import vfxreel as _vr
    _group_urls["vfxreel"] = _js_asset("grp-vfxreel", _minify(_vr.bundle(), "js"))
    for _g, _rep in _sp["report"].items(): print("group %s: %d functions, %d KB moved, entries %s, kept back %s" % (_g, _rep["functions"], _rep["bytes"] // 1024, _rep["entries"], _rep["droppedFromGroup"]))
    _group_urls["lib-cloud"] = _js_asset("lib-cloud", supabase_src)  # 2026-12-31 (OPT18): "cloud", not the vendor's name: a filter or a test that blocks that word must not lose the library
    _G0, _G1 = "/*BW-GROUP-URLS*/", "/*BW-GROUP-URLS-END*/"
    _app_text = _sp["app"]; _ga = _app_text.index(_G0) + len(_G0); _gb = _app_text.index(_G1, _ga)
    _app_text = _app_text[:_ga] + json.dumps(_group_urls) + _app_text[_gb:]
    _app_text, _build_tag = pieces.lift(_app_text)
    _app_text, _tables = pieces.data_out(_app_text)
    _others += list(_sp["groups"].values()) + [_tail, _story2_src, _hide_src, _draw_src, _pz_text, _snd_text, _vr.bundle()]
    # 2027-01-01 (OPT21): the Expedition's model and progress, the deck check and the story stage leave the app script for a late file (53 KB sent)
    _am = {"mods": _minify(_app_text, "js")}; _mu, _mf, _mo = pieces.late(_am, _js_asset, SCRATCH); _lurls.update(_mu); _lobjs.update(_mo)
    _ftags, _aurls, _afns = pieces.app_tags(_am["mods"], _js_asset, SCRATCH, _others, out[:_a] + out[_b:])
    _lurls.update(_aurls); _lfns.update(_afns)
    if out.count("__BW_LATE_BOOT__") != 1: raise SystemExit("OPT5: no place for the late boot")
    _start = out[:_a] + out[_b:] + open(SCRATCH + "tools/build/late_boot.js", encoding="utf-8").read() + "".join(open(SCRATCH + _f, encoding="utf-8").read() for _f in _re.findall(r'src="(assets/js/[^"]+)"', _eng_tags + _ftags))
    _first, _late_words = pieces.words(_texts, _tables, _start)
    _lurls["words"] = _js_asset("late-words", _late_words); _lurls["style"] = "__BW_STYLE_URL__"; _lurls["style2"] = "__BW_STYLE2_URL__"
    _lang = pieces.packs(_packs, _start + _first, lambda rel, js: asset_url(rel, js.encode("utf-8"), "text/javascript"))
    _lurls["flip"] = _js_asset("late-flip", gsap_flip_src + "\n;try{gsap.registerPlugin(Flip);}catch(e){}\n__bwLateIn.flip=1;\n")  # OPT17: GSAP's Flip moves cards on a board of rows: no start screen has one
    _boot = "<script>window.__BW_LANG=%s;</script>\n" % json.dumps(_lang) + pieces.boot_tag(SCRATCH, _lurls, _lfns, _lobjs)
    _app_tags = "\n".join([_build_tag, pieces.data_tags(_tables, _js_asset), _ftags])
    out = out[:_a] + _app_tags + out[_b + len("\n</script>"):]
    out = out.replace("__BW_LATE_BOOT__", _boot, 1)
    if out.count("__BW_TEXTS_TAG__") != 1: raise SystemExit("OPT15: no place for the texts")
    out = out.replace("__BW_TEXTS_TAG__", pieces.tag(_js_asset("texts", _min["texts"].replace("__BW_FIRST_TEXTS__", _first, 1))), 1)
    # the stylesheets (all ahead of the first script): same stripping
    _h = out.index('<script id="bwEngineBlock"')
    out = _re.sub(r"(<style[^>]*>)(.*?)(</style>)", lambda m: m.group(1) + _minify(m.group(2), "css").strip() + m.group(3), out[:_h], flags=_re.S) + out[_h:]
    # 2026-12-30 (package OPT1): the style blocks and the libraries are files of their own
    def _css_asset(rel, data):
        rel = rel % hashlib.sha256(data).hexdigest()[:10]; path = SCRATCH + rel  # beside index.html: see pieces.py
        if not os.path.exists(path) or open(path, "rb").read() != data:
            with open(path, "wb") as fh: fh.write(data)
        _written.add(path); return rel
    _h = out.index('<script id="bwEngineBlock"')
    # 2026-12-31 (OPT1): the styles stay inline. As linked sheets (pieces.styles_out, kept for OPT5's critical sheet) they blocked the first
    # paint while sharing the line with every script: 16.5 s against 2.1 s on the slow phone (tools/perf/start_wait.js).
    for _ln, _lt in (("lib-gsap", gsap_src), ("", gsap_flip_src), ("lib-cloud", supabase_src)):
        _whole = "<script>\n%s\n</script>" % _lt
        if out.count(_whole) != 1: raise SystemExit("OPT1: the %s script block is not where it was" % _ln)
        if _ln == "lib-cloud":  # OPT18: with the page only for a device that holds a sign-in (cloudLib, arena_app.js, brings it for the others)
            out = out.replace(_whole, "<script>try{ if(Object.keys(localStorage).some(k=> /^sb-.*-auth-token/.test(k))) document.write('%s'); }catch(e){}</script>" % pieces.tag(_group_urls[_ln]).replace("</", "<\\/"))
            continue
        out = out.replace(_whole, pieces.tag(_js_asset(_ln, _lt)) if _ln else "")
    if out.count("<head>") != 1: raise SystemExit("OPT1: no <head>")
    out = out.replace("<head>", "<head>\n" + pieces.NOTE, 1)
    out, _late_css = pieces.late_styles(pieces.first_screen(out), "".join(open(SCRATCH + _f, encoding="utf-8").read() for _f in _re.findall(r'src="(assets/js/[^"]+)"', out) if os.path.exists(SCRATCH + _f)))
    out = out.replace("__BW_STYLE_URL__", _js_asset("late-style", _late_css["style"]), 1).replace("__BW_STYLE2_URL__", _js_asset("late-style2", _late_css["style2"]), 1)
else:
    out = out.replace("__ENGINE_TEXT_URL__", "", 1)
with open(SCRATCH + "bramblewood-arena.html", "w", encoding="utf-8") as f:
    f.write(out)

# drop page sheets of an earlier build (2026-12-30, OPT1)
if not INLINE:
    import glob as _glob
    for _fp in _glob.glob(SCRATCH + "page[0-9]*.css"):
        if _fp not in _written: os.remove(_fp)
# 2026-12-31 (package OPT6): the service worker with this build's pieces (every script a player's screens use, and the page's own style files; not the Admin's: engine-text is the simulator's, skill-costs the card editor's); an empty file tools/build/sw-off writes the off switch
if not INLINE:
    _pieces = sorted("/" + os.path.relpath(p, SCRATCH) for p in _written if "/assets/js/" in p and not _re.search(r"/(admin-data|card-notes|pro-fights|ref-decks|engine-text|skill-costs|grp-admin|grp-vfxreel)\.", p)) + sorted("/" + m for m in set(_re.findall(r'href="(page\d+\.[0-9a-f]+\.css)"', out)))
    _sw = _minify(open(SCRATCH + "bramblewood-sw.js", encoding="utf-8").read(), "js").replace("__PIECES__", json.dumps(_pieces)) if not os.path.exists(SCRATCH + "tools/build/sw-off") else "self.addEventListener('install', ()=> self.skipWaiting());\n"
    open(SCRATCH + "sw.js", "w", encoding="utf-8").write(_sw)
# drop asset files nothing references any more (renamed or deleted art)
if not INLINE and os.path.isdir(ASSETS):
    for root, _dirs, files in os.walk(ASSETS):
        for fn in files:
            fp = os.path.join(root, fn)
            if fp not in _written: os.remove(fp)
print("Wrote bramblewood-arena.html:", len(out), "bytes", "(inline)" if INLINE else "+ %d asset files" % len(_written))
