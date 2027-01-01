#!/usr/bin/env python3
"""2026-12-31 (package PLATFORM1, owner 12-30 19:06 "releases on switch, .io, and PC/MAC, iphone/android (including huawei)"): packs the built game for one place.

  python3 tools/build/release.py --target poki|crazygames|itch|android|ios|huawei|desktop [--out DIR] [--sdk] [--json FILE]

Takes the build in the repo root (index.html and its assets; build first) and writes a folder with only what ships there, plus a zip for the portals. What each place allows
is one row of TARGETS: the game reads the row's flags as window.BW_TARGET (const BW in arena_app.js), and a build over a limit stops here. Sources: docs/knowledge/platforms.md.
--sdk puts the portal's own script tag into the page (their upload needs it; without it nothing is loaded from outside). Tested by tests/platform1-2026-12-31.js."""
import argparse, base64, glob, gzip, json, os, re, shutil, subprocess, sys, zipfile
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
MB = 1e6
PORTAL = {"portal": True, "google": False, "fullScreen": False}
APP = {"google": False}
PHONE = dict(APP, fullScreen=False)
# flags: what differs from our own site (everything allowed). start / total / files / file: the place's limits in MB and files; None = no rule found.
# Google Play: 200 MB is the base module's compressed download size (not read today: Play Console shows the number at upload).
TARGETS = {
    "poki": {"flags": dict(PORTAL, signIn=False, server=False), "start": 8, "total": None, "files": None, "file": None, "sdk": "https://game-cdn.poki.com/scripts/v2/poki-sdk.js"},
    "crazygames": {"flags": dict(PORTAL, signIn=False), "start": 20, "total": 250, "files": 1500, "file": None, "bare": 50, "sdk": "https://sdk.crazygames.com/crazygames-sdk-v3.js"},
    "itch": {"flags": PORTAL, "start": None, "total": 500, "files": 950, "file": 200},  # itch.io takes 1,000; 950 leaves room for the day it matters (2027-01-01, PLATFILES1: 1,013 had stopped the packing)
    "android": {"flags": PHONE, "start": None, "total": 200, "files": None, "file": None, "out": "mobile/www"},
    "ios": {"flags": PHONE, "start": None, "total": None, "files": None, "file": None, "out": "mobile/www"},
    "huawei": {"flags": PHONE, "start": None, "total": None, "files": None, "file": None, "out": "mobile/www"},
    "desktop": {"flags": APP, "start": None, "total": None, "files": None, "file": None, "out": "electron/game"},
}
SUPABASE = "xjctfwobcsyiztecutrb.supabase.co"
# the phones' page carries the policy itself (electron/main.js and vercel.json send theirs as a header; a portal sets its own)
CSP = ("default-src 'self'; script-src 'self' 'unsafe-inline' blob:; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob: https://%s; "
       "media-src 'self' data: blob:; connect-src 'self' https://%s wss://%s; object-src 'none'; base-uri 'self'; form-action 'self'") % (SUPABASE, SUPABASE, SUPABASE)
FILE = re.compile(r"(?:assets|art|fonts|licenses)/[\w./-]+\.(?:png|webp|jpe?g|svg|gif|avif|js|css|json|woff2|txt|mp3|ogg)")
# names the game puts together at run time: 'art/<folder>/' + key. A new folder here that this table does not know stops the tool.
RUNTIME = {"assets/snd/": "assets/snd/*.mp3", "assets/packs/": "assets/packs/*[!s].webp", "art/portraits/": "art/portraits/*.png", "art/expedition/": "art/expedition/*.webp", "fonts/script/": None, "art/fields/": None, "art/": None}  # fields: FIELD_ART's built names; art/: ART_V; packs: not the shelf sizes (<id>-s), a packed game shows the full picture there (packPic, PACKART1)

# cards seen before and in the first fights whatever their map: the title, the two sides, the starting decks and the tutorial's rivals (measured 2026-12-31 on phone and desktop, both
# sides; "castle" is the first bramble; tests/platform1 fails when the first fight asks for a pack)
EARLY = set("""castle otter-centurion dominion-nestguard otter-riverguard otter-shieldback anvilwhisker-otter clap-net-trapper helmeted-otter crimson-wing-duelist-cadet cobalt-talon-skirmisher daily-post
  hush-wing-spy duckling pond-duck cottontail pond-trout silver-minnow acorn-chipmunk chipmunk-forager earthworm harvest-mouse meadow-frog otter-kit river-carp fleetfootd violet-vane-fletcher
  crimson-wing-recruit honey-bee burrow-rabbit duck-paddler farm-dog sheep bee-drone bee-knight rabbit-kit river-warden otter-guard sunspire-envoy riverwing-envoy meerkat-wayfarer
  sunthroat-courier mosswing-laborer otter-paddler""".split())
SINGLE_UP_TO = 2  # a portal keeps the pictures of Maps 0 to 2 as files of their own, the rest travel forty to a pack in the order of the road

def die(msg):
    raise SystemExit("release.py: " + msg)

def rd(rel):
    return open(os.path.join(ROOT, rel), encoding="utf-8").read()

def one(text, pattern, what):
    m = re.search(pattern, text, re.S)
    if not m:
        die("%s is not where it was (%s)" % (what, pattern))
    return m

def card_ranks():
    """Card id -> the first map a player meets it on (its fights, its packs), so a portal keeps the first maps' pictures as files and packs the others by map."""
    num = {m: int(n) for n, m in json.load(open(os.path.join(ROOT, "canonical/ref-deck-sets.json"), encoding="utf-8"))["ladder"]["mainOf"].items()}  # 2027-01-01 (APPSIZE1): left arena_app.js
    rank = dict(json.load(open(os.path.join(ROOT, "canonical/card-obtain-maps.json")))["maps"])
    low = lambda cid, n: rank.__setitem__(cid, min(n, rank.get(cid, 99)))
    for mid, m in json.load(open(os.path.join(ROOT, "canonical/map-pools.json")))["maps"].items():
        for cid in m.get("cards", []):
            low(cid, num.get(mid, 60))
    for c in json.load(open(os.path.join(ROOT, "canonical/cards.json"), encoding="utf-8")):
        src = c.get("source") if isinstance(c.get("source"), dict) else {}
        if c.get("basicSet"): low(c["id"], 0)
        elif src.get("map"): low(c["id"], num.get(src["map"], 60))
    return dict(rank, **{c: 0 for c in EARLY})

def build(target, out, sdk=False):
    T = TARGETS[target]; portal = T["flags"].get("portal")
    page = rd("index.html")
    if "__BW_URLS=" not in page:
        die("index.html is not a split build: python3 assemble_arena.py && mv bramblewood-arena.html index.html")
    if json.load(open(os.path.join(ROOT, "version.json")))["build"] != one(page, r'BUILD_ID="([0-9a-f]+)"', "the build id").group(1):
        die("version.json and index.html are not one build: build again")
    # the scripts a player's screens use: the service worker's list (assemble_arena.py leaves the Admin's out), and every script the page runs at its start
    pieces = {p[1:] for p in json.loads(one(rd("sw.js"), r"PIECES = (\[[^\]]*\])", "the list of pieces in sw.js").group(1))} | set(re.findall(r'<script[^>]* src="(assets/js/[^"]+)"', page))
    urls = json.loads(one(page, r"__BW_URLS=(\{.*?\});</script>", "the list of late files").group(1))
    urls = {k: {n: u for n, u in v.items() if u in pieces} for k, v in urls.items()}  # without an address the game takes a table as absent and asks for nothing
    page = re.sub(r"(__BW_URLS=)\{.*?\}(;</script>)", lambda m: m.group(1) + json.dumps(urls) + m.group(2), page, count=1, flags=re.S)
    # OPT5 B2 reads its late files by a synchronous request when something needs them early: a sandboxed frame refuses that, and no app scheme promises it. So a packed page has them
    # from the start, as late_boot.js does over file://
    late = re.search(r'<script id="bwLateBoot">.*?</script>', page, re.S)
    if late:
        files = json.JSONDecoder().raw_decode(page, page.rindex("__bwLate(", 0, late.end()) + len("__bwLate("))[0]
        page = page[:late.end()] + "".join('\n<script src="%s" onerror="bwPartMissing(this)"></script>' % u for k, u in files.items() if k != "applc") + page[late.end():]
        after = "<script>window.__bwLateAfter&&__bwLateAfter()</script>"
        if page.count(after) != 1: die("the page has no place for the late constants")
        page = page.replace(after, '<script src="%s" onerror="bwPartMissing(this)"></script>' % files["applc"])
    page = re.sub(r"assets/js/engine-text\.[0-9a-f]+\.js", "", page)  # the Admin simulator's
    texts = {p: rd(p) for p in sorted(pieces) if p.startswith("assets/js/")}
    texts["fonts/fonts.css"] = rd("fonts/fonts.css")
    name = lambda n: one("\n".join(texts), r"(assets/js/%s\.[0-9a-f]+\.js)" % n, n).group(1)
    # 2026-12-31 (OPT19): a packed game reads from its own folder, so a language is one file again (12 files fewer; itch.io takes 1,000)
    m = one(page, r"window\.__BW_LANG=(\{.*?\});</script>", "the language files"); lang = json.loads(m.group(1)); page = page.replace(m.group(1), json.dumps(dict(lang, rest={})), 1)
    texts.update({lang["first"][c].split("?")[0]: "\n".join(rd(lang[k][c].split("?")[0]) for k in ("first", "rest")) for c in lang["first"]})
    if portal:  # one emoji set (the game offers the sets it finds)
        a = name("app"); m = one(texts[a], r"(var EMOJI_SET_URLS = )(\{[^}]*\})", "the emoji sets"); keep = {k: v for k, v in json.loads(m.group(2)).items() if k == "fluent"}
        texts[a] = texts[a].replace(m.group(0), m.group(1) + json.dumps(keep))
        t = name("tables"); m = one(texts[t], r'"EMOJI_ATLAS":(?=\{)', "the emoji sheets"); atlas, end = json.JSONDecoder().raw_decode(texts[t], m.end())
        texts[t] = texts[t][:m.end()] + json.dumps({"fluent": atlas["fluent"]}, separators=(",", ":")) + texts[t][end:]
    # every file named in what ships, then the ones named at run time
    every = "\n".join([page] + list(texts.values()))
    need = set(FILE.findall(every)) | {"version.json", "CREDITS.md"} | {os.path.relpath(f, ROOT) for f in glob.glob(ROOT + "/licenses/*.txt")}
    artv = json.loads(one(every, r'"ART_V":(\{[^}]*\})', "ART_V").group(1)); need |= {"art/%s.png" % k for k in artv}
    for folder in set(re.findall(r"artUrl\(['\"`]([\w/-]+/)", every)):  # artUrl('maps/' + id): the whole folder, unless ART_V lists it
        if not any(k.startswith(folder) for k in artv): need |= {os.path.relpath(f, ROOT) for f in glob.glob(os.path.join(ROOT, "art", folder, "*.png"))}
    need |= {"fonts/" + f for f in re.findall(r"url\(([\w-]+\.woff2)\)", texts["fonts/fonts.css"])}
    for folder in set(re.findall(r"['\"`]((?:assets|art|fonts)/(?:[a-z0-9_-]+/)*)(?:['\"`]|\$\{)", every)):
        if folder not in RUNTIME: die("the game builds names under %s: add the folder to RUNTIME" % folder)
        if RUNTIME[folder]: need |= {os.path.relpath(f, ROOT) for f in glob.glob(os.path.join(ROOT, RUNTIME[folder]))}
    named = {f for f in need if not os.path.isfile(os.path.join(ROOT, f))}
    # `// comments` are stripped from the build, so a name without a file is a real hole; FIELD_ART's unbuilt rows (art/fields/x.png, drawn as an icon) never ask for theirs
    if named: die("named by the game, not on the disk: " + ", ".join(sorted(named)[:8]))
    packs, stem = [], lambda f: os.path.basename(f).rsplit(".", 1)[0]
    pid = lambda f: ("" if f.startswith("assets/cards/") else f.split("/")[-2] + "-") + stem(f)  # a packed picture's name
    if portal:  # a sandboxed frame is refused every font file, so the first screen's letters are in the sheet
        texts["fonts/fonts.css"] = re.sub(r"url\(((?:nunito|baloo-2)-latin-var\.woff2|lilita-one-latin-400-normal\.woff2|medievalsharp-latin-400-normal\.woff2)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode(open(os.path.join(ROOT, "fonts", m.group(1)), "rb").read()).decode(), texts["fonts/fonts.css"])
        need -= {f for f in need if re.fullmatch(r"fonts/((nunito|baloo-2)-latin-var|(lilita-one|medievalsharp)-latin-400-normal)\.woff2", f)}
        rank = card_ranks(); pics = sorted((f for f in need if f.startswith("assets/cards/")), key=lambda f: (rank.get(os.path.basename(f).rsplit(".", 1)[0], 99), f))
        late = [f for f in pics if rank.get(stem(f), 99) > SINGLE_UP_TO]
        # 2027-01-01 (PLATFILES1): the brambles, the fields and the map stops' scenes too: the game shows them as <img> only. What a style sheet names (battlefields, grounds, frames) has to stay a file
        kinds = [late] + [sorted(f for f in need if f.startswith(d) and stem(f) not in EARLY) for d in ("assets/castles/", "assets/fields/", "art/wayside/")]
        packs = [k[i:i + 40] for k in kinds for i in range(0, len(k), 40)]; gone = {f for p in packs for f in p}; need -= gone; seen = set()
        def packed(m):
            if m.group(1) not in gone: return m.group(0)
            seen.add(m.group(1)); return "data:image/x-bw," + pid(m.group(1))
        for t in texts: texts[t] = re.sub(r"(assets/(?:cards|castles|fields)/[\w.-]+\.(?:png|webp))(?:\?v=[0-9a-f]+)?", packed, texts[t])
        lost = sorted(f for f in gone - seen if f.startswith("assets/"))
        if lost: die("packed, but no script names it: " + lost[0])
        a = name("app"); texts[a], n = re.subn(r"(artUrl ?= ?rel ?=> ?)(?=['\"`]art/)", r"\1BwPicUrl(rel)||", texts[a])  # names put together at run time
        if n != 1: die("artUrl is not where it was")
    # the page's head
    flags = dict(on=target, packed=True, **T["flags"])
    bare = subprocess.run(["node", os.path.join(ROOT, "tools/build/strip_js.js")], input=rd("tools/build/release-head.js"), capture_output=True, text=True,
                          env=dict({"NODE_PATH": "/opt/npm-tools/node_modules"}, **os.environ))
    head = (bare.stdout if bare.returncode == 0 else rd("tools/build/release-head.js")).replace("__TARGET__", json.dumps(flags), 1).replace("__PICS__", json.dumps([[pid(f) for f in p] for p in packs], separators=(",", ":")) if packs else "null", 1)
    hide = [".splash-sub"] + ([] if flags.get("fullScreen", True) else ["#fsBtn"]) + ([] if flags.get("signIn", True) else ["#accountChip", "#entranceSignInBtn", "#shopSignInBtn", ".shop-guest-cta", ".entrance-login-note"])
    tags = ['<meta charset="utf-8">'] + (['<meta http-equiv="Content-Security-Policy" content="%s">' % CSP] if target in ("android", "ios", "huawei") else [])
    tags += (['<script src="%s"></script>' % T["sdk"]] if sdk and T.get("sdk") else []) + ["<script>" + head + "</script>"] + (["<style>%s{display:none !important}</style>" % ",".join(hide)] if hide else [])
    if page.count("<head>\n") != 1: die("no <head>")
    page = page.replace("<head>\n", "<head>\n" + "\n".join(tags) + "\n", 1)
    if not flags.get("server", True): page = re.sub(r'<link rel="preconnect"[^>]*>\n?', "", page)
    # write
    shutil.rmtree(out, ignore_errors=True)
    def put(rel, data):
        p = os.path.join(out, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "wb") as fh: fh.write(data)
    put("index.html", page.encode("utf-8"))
    for f in sorted(need):
        put(f, texts[f].encode("utf-8") if f in texts else open(os.path.join(ROOT, f), "rb").read())
    for i, p in enumerate(packs):
        put("assets/pics/%d.js" % i, ("BwPics(%s);\n" % json.dumps({pid(f): base64.b64encode(open(os.path.join(ROOT, f), "rb").read()).decode() for f in p}, separators=(",", ":"))).encode())
    for f in sorted(os.listdir(os.path.join(ROOT, "electron/fonts"))):  # the Tamil, Chinese, Japanese and Korean letters (our site takes them from Google)
        if f.endswith((".css", ".woff2")): put("fonts/script/" + f, open(os.path.join(ROOT, "electron/fonts", f), "rb").read())
    return check(target, out)

def check(target, out):
    """Reads the finished folder: every file a file names is there (exact letters), and the place's limits hold."""
    T = TARGETS[target]; files = {os.path.relpath(os.path.join(d, f), out): os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(out) for f in fs}
    bad, script = [], []
    for f in files:
        if f.endswith((".html", ".js")):
            t = open(os.path.join(out, f), encoding="utf-8").read()
            bad += ["%s names %s" % (f, r) for r in set(FILE.findall(t)) if r not in files]
            if re.search(r"""(?:src|href)=["']/|url\(["']?/(?!/)""", t): bad.append(f + " has an address that starts with /")
    gz = lambda f: len(gzip.compress(open(os.path.join(out, f), "rb").read(), 6)) if f.endswith((".html", ".js", ".css")) else files[f]
    page = open(os.path.join(out, "index.html"), encoding="utf-8").read()
    start = ["index.html", "fonts/fonts.css"] + re.findall(r'<script[^>]* src="(assets/[^"]+)"', page) + [f for f in files if re.fullmatch(r"fonts/(nunito|baloo-2)-latin-var\.woff2|fonts/lilita-one-latin-400-normal\.woff2|assets/emoji/fluent-atlas-0-\w+\.webp", f)]
    if T.get("bare") and "<script src=\"https:" not in page and sum(files.values()) / MB > T["bare"]: print("note: without --sdk %s counts the whole game (%.0f MB) as the first download, over its %s MB" % (target, sum(files.values()) / MB, T["bare"]))
    r = {"target": target, "start": sum(gz(f) for f in start) / MB, "total": sum(files.values()) / MB, "files": len(files), "largest": max(files.values()) / MB, "limits": {k: T[k] for k in ("start", "total", "files", "file")}}
    for k, v in (("start", r["start"]), ("total", r["total"]), ("files", r["files"]), ("file", r["largest"])):
        if T[k] is not None and v > T[k]: bad.append("%s: %.2f, the limit is %s" % (k, v, T[k]))
    long = [f for f in files if len(f) > 200]
    if long: bad.append("path too long: " + long[0])
    if bad: die("%s is not fit to ship:\n  %s" % (target, "\n  ".join(bad[:12])))
    return r

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--target", required=True, choices=list(TARGETS)); ap.add_argument("--out"); ap.add_argument("--sdk", action="store_true"); ap.add_argument("--json")
    a = ap.parse_args(); out = os.path.abspath(a.out or os.path.join(ROOT, TARGETS[a.target].get("out") or "/tmp/bw-release/" + a.target))
    if out == ROOT or ROOT.startswith(out + os.sep) or (os.path.isdir(out) and os.listdir(out) and not os.path.exists(os.path.join(out, "index.html"))): die("--out %s holds something else" % out)
    r = build(a.target, out, a.sdk); r["out"] = out
    if TARGETS[a.target]["flags"].get("portal"):
        r["zip"] = out + ".zip"
        with zipfile.ZipFile(r["zip"], "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
            for d, _, fs in sorted(os.walk(out)):
                for f in sorted(fs): z.write(os.path.join(d, f), os.path.relpath(os.path.join(d, f), out))
        r["zipped"] = os.path.getsize(r["zip"]) / MB
    lim = lambda k, unit="": "" if r["limits"][k] is None else " (limit %s%s)" % (r["limits"][k], unit)
    print("%-10s first download %.2f MB%s | total %.1f MB%s | %d files%s | largest %.2f MB%s%s -> %s" % (a.target, r["start"], lim("start", " MB"), r["total"], lim("total", " MB"), r["files"], lim("files"),
          r["largest"], lim("file", " MB"), " | zip %.1f MB" % r["zipped"] if "zipped" in r else "", out))
    if a.json: json.dump(r, open(a.json, "w"), indent=1)

if __name__ == "__main__":
    main()
