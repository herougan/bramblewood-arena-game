"""2026-12-30 (package OPT1, owner 19:06 "decreasing bandwidth required"): the shipped page as pieces that change at different speeds, so a
release downloads only what moved. index.html holds the markup, the splash-critical inline script and the list of pieces; the rest are files
named by their content:
  page<i>.<hash>.css              the style blocks, beside index.html: a relative url() passed through a custom property resolves against the
                                  sheet that uses it, so a sheet in a folder loses the picture. Rules whose custom properties hold a url() stay
                                  inline: ui preload reads them through cssRules, which file:// refuses for a linked sheet
  assets/js/lib-*.<hash>.js       GSAP, Flip, the database library ("lib-cloud": no vendor word a blocker would match)
  assets/js/engine / core / fx / ui / texts / screens.<hash>.js   the engine block, cut where one source file ends and the next begins
  assets/js/cards / tables.<hash>.js   the app's baked JSON, read with JSON.parse (cheaper than script)
  assets/js/appf<nn>.<hash>.js    the app's top-level functions, a file per hash of the name (tools/build/chunk_app.js): one changed function, one file
  assets/js/app.<hash>.js         every other top-level statement of the app, in order
The page's test text (what it was as two inline blocks) is put back by tests/lib/built-page.js from these plus tests/lib/built-order.json."""
import json, os, re, subprocess, tempfile

# the engine block's parts, in order: assemble_arena.py marks where each begins with /*BW-PART:<name>*/
MARK = "/*BW-PART:%s*/"
CARD_TABLES = ("CARD_DEFS_BASELINE", "CHARACTER_DEFS")
# 2026-12-31 (OPT1 review): the live host answers a missing piece with a 404 marked immutable for a year, so asking the same address again is
# no retry. A lost piece is asked once more under "?r=<time>": a script is fetched in place (a synchronous request, run where its tag stood,
# so the order holds), a sheet gets the new address. Lost again: one reload of the page under "?v=<time>", then the note with a button that
# does the same. The app's first line stops it when a piece is missing, so nothing syncs a save against half a game.
GUARD = 'if(window.__bwMissing)throw new Error("a piece of the game did not load");\n'
NOTE = """<script>addEventListener('load', function(){ if(!window.__bwMissing) try{ sessionStorage.removeItem('bw_piece_retry'); }catch(e){} });
function bwReload(){ var q = location.search.replace(/([?&])v=\\d+(&|$)/, '$1').replace(/[?&]$/, ''); location.replace(location.pathname + q + (q ? '&' : '?') + 'v=' + Date.now() + location.hash); }
function bwPartMissing(el){ var u = el && (el.getAttribute('src') || el.getAttribute('href'));
  if(u && u.indexOf('?r=') < 0){ var r = u + '?r=' + Date.now();
    if(el.tagName === 'LINK'){ el.href = r; return; }
    try{ var x = new XMLHttpRequest(); x.open('GET', r, false); x.send();
      if(x.status === 200){ var s = document.createElement('script'); if(el.id){ s.id = el.id; el.removeAttribute('id'); } s.text = x.responseText; el.parentNode.insertBefore(s, el.nextSibling); return; } }catch(e){} }
  window.__bwMissing = 1; if(document.getElementById('bwPartMissing')) return;
  try{ if(!sessionStorage.getItem('bw_piece_retry')){ sessionStorage.setItem('bw_piece_retry', '1'); if(sessionStorage.getItem('bw_piece_retry')){ bwReload(); return; } } }catch(e){}
  try{ if(window.caches) caches.delete('bw-page-v1'); }catch(e){} // 2027-01-01 (LOADFIX1): the worker must not hand out this page again
  var d = document.createElement('div'); d.id = 'bwPartMissing'; d.setAttribute('role', 'alert'); d.style.cssText = 'position:fixed;inset:0;z-index:100000;display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;background:#1d2618;color:#f2e9cf;font:16px sans-serif;text-align:center;padding:24px';
  d.innerHTML = '<p>Part of the game did not load.</p><button type="button" style="font:inherit;padding:10px 22px" onclick="bwReload()">Try again</button>';
  (document.body || document.documentElement).appendChild(d); }</script>
"""

def tag(url, ident=""):
    return '<script%s src="%s" onerror="bwPartMissing(this)"></script>' % ((' id="%s"' % ident) if ident else "", url)

def _js_string(s):
    return "'" + s.replace("\\", "\\\\").replace("'", "\\'").replace("\n", "\\n").replace("</", "<\\/") + "'"

def data_out(app):
    """Every `const NAME = <JSON>;` over 1.5 kB leaves the app text for a data table. Returns (app, {file: {name: json}})."""
    files, out, at = {"cards": {}, "tables": {}}, [], 0
    dec = json.JSONDecoder()
    for m in re.finditer(r"^(?:const|var) ([A-Za-z0-9_]+) = (?=[{\[\"])", app, re.M):
        if m.end() < at:
            continue
        try:
            end = dec.raw_decode(app, m.end())[1]
        except ValueError:
            continue
        if end - m.end() < 1500 or app[end:end + 1] != ";":
            continue
        name = m.group(1)
        files["cards" if name in CARD_TABLES else "tables"][name] = app[m.end():end]
        out.append(app[at:m.end()]); out.append("__BW_J." + name); at = end
    out.append(app[at:])
    return "".join(out), files

def data_tags(files, js_asset):
    tags = []
    for f, tables in files.items():
        body = "{" + ",".join(json.dumps(k) + ":" + v for k, v in tables.items()) + "}"
        tags.append(tag(js_asset(f, "Object.assign(window.__BW_J=window.__BW_J||{},JSON.parse(%s));\n" % _js_string(body))))
    return "\n".join(tags)

def lift(app):
    """What changes on every release leaves the app script for the page: the build id and the lists of data and group files."""
    m = re.search(r"^const BUILD_ID = '([0-9a-f]+)', BUILD_CARD_HASH = '([^']*)';[^\n]*\n", app, re.M)
    if not m:
        raise SystemExit("pieces: no BUILD_ID statement in the app")
    build, card = m.group(1), m.group(2)
    app = app[:m.start()] + app[m.end():]
    urls = {}
    for key, mark in (("data", "BW-DATA-URLS"), ("group", "BW-GROUP-URLS")):
        a, b = "/*%s*/" % mark, "/*%s-END*/" % mark
        i = app.index(a); j = app.index(b, i)
        urls[key] = app[i + len(a):j]
        app = app[:i] + "__BW_URLS." + key + app[j + len(b):]
    page = '<script id="bwBuild">const BUILD_ID="%s",BUILD_CARD_HASH="%s",__BW_URLS={"data":%s,"group":%s};</script>' % (build, card, urls["data"], urls["group"])
    return app, page

def late(parts, js_asset, root):
    """2026-12-31 (OPT5 B2): takes the late units out of the engine block's parts (in place). Returns ({part: url}, {part: [function names]}, {object: part})."""
    env = dict(os.environ); env.setdefault("NODE_PATH", "/opt/npm-tools/node_modules")
    r = subprocess.run(["node", root + "tools/build/late.js"], input=json.dumps(parts).encode("utf-8"), capture_output=True, env=env)
    if r.returncode != 0:
        raise SystemExit("late failed:\n" + r.stderr.decode("utf-8", "replace")[:2000])
    d = json.loads(r.stdout.decode("utf-8"))
    urls, fns = {}, {}
    for name, p in d["parts"].items():
        parts[name] = p["base"]
        urls[name] = js_asset("late-" + name, p["late"])
    for fn, part in d["fns"].items():
        fns.setdefault(part, []).append(fn)
    return urls, fns, d["objs"]

WORDS_KEYS = ("flavor", "uuid", "barks")  # of a card: shown on its page, the editor's, a leader's line in a fight; none of them is in the card-data hash

def words(texts, tables, start):
    """2026-12-31 (package OPT15): splits the text table and the cards' words. start = the text of every file the start reads; a text it names, or
    makes up from a piece it names ('ui.fk-' + key), stays. Returns (the start's table, the late file). Asked for a late one, TX reads the file itself."""
    named = set(re.findall(r"""['"`]([a-z][A-Za-z0-9_]*\.[A-Za-z0-9_.\-]+)['"`]""", start))
    made = tuple(p for p in set(re.findall(r"""['"`]([a-z][A-Za-z0-9_]*\.[A-Za-z0-9_.\-]*[.\-])(?:['"`]|\$\{)""", start)) if any(k.startswith(p) for k in texts) and not re.fullmatch(r"[a-z]+\.", p))  # a bare "ui." says nothing: TX reads the file if such a one is asked for early
    first = {k: v for k, v in texts.items() if k in named or k.startswith(made)}
    if not 300 < len(first) < len(texts) / 2:
        raise SystemExit("words: %d of %d texts at the start" % (len(first), len(texts)))
    cards = json.loads(tables["cards"]["CARD_DEFS_BASELINE"]); out = {k: {} for k in WORDS_KEYS}
    for c in cards.values():
        for k in WORDS_KEYS:
            if k in c: out[k][c["id"]] = c.pop(k)
    js = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))
    tables["cards"]["CARD_DEFS_BASELINE"] = js(cards)
    rest = {k: v for k, v in texts.items() if k not in first}
    return js(first), "Object.assign(BW_TEXT,JSON.parse(%s));\nwindow.__BW_WORDS=JSON.parse(%s);\nif(typeof bwWordsApply==='function')try{bwWordsApply()}catch(e){}\n__bwLateIn.words=1;\n" % (_js_string(js(rest)), _js_string(js(out)))

def packs(packs, start, asset):
    """2026-12-31 (package OPT15): each language pack in two files. First: the rows whose English stands in the start's files or texts (every three words
    of it in a row; a text search of 13,000 rows takes 35 s). Then the rest, read after the late files (loadRest in bramblewood-i18n.js)."""
    word = re.compile(r"\w+"); w = word.findall(start.replace("\\n", " "))
    seen = {1: set(w), 2: set(zip(w, w[1:])), 3: set(zip(w, w[1:], w[2:]))}
    def first(k):
        q = word.findall(k)
        return all(t in seen[3] for t in zip(q, q[1:], q[2:])) if len(q) > 2 else tuple(q) in seen[2] if len(q) == 2 else not q or q[0] in seen[1]
    urls = {"first": {}, "rest": {}}; is_first = {}
    for code, pack in packs.items():
        for k in pack:
            if k not in is_first: is_first[k] = first(k)
        for part, js in (("first", "(window.BW_LANG_PACKS=window.BW_LANG_PACKS||{})[%s]=%s;\n"), ("rest", "Object.assign(window.BW_LANG_PACKS[%s],%s);\n")):
            rows = {k: v for k, v in pack.items() if is_first[k] == (part == "first")}
            urls[part][code] = asset("lang/%s.js" % code if part == "first" else "lang/%s.rest.js" % code, js % (json.dumps(code), json.dumps(rows, ensure_ascii=False, separators=(",", ":"))))
    return urls

def boot_tag(root, urls, fns, objs):
    """The page's script that knows the late files, in the order they are read."""
    order = [k for k in ("words", "style", "style2", "applc", "flip", "engine", "appl00", "core", "fx", "screens", "mods", "appl01", "appl02", "appl03") if k in urls]
    assert len(order) == len(urls), urls
    boot = open(root + "tools/build/late_boot.js", encoding="utf-8").read()
    boot = "\n".join(x for x in boot.split("\n") if not x.lstrip().startswith("//"))
    return "<script id=\"bwLateBoot\">%s__bwLate(%s,%s,%s);</script>" % (boot, json.dumps({k: urls[k] for k in order}), json.dumps({k: " ".join(v) for k, v in fns.items()}, separators=(",", ":")), json.dumps(objs))

def app_tags(app_min, js_asset, root, others, page=""):
    """The minified app script cut into function files and the rest; the order goes to tests/lib/built-order.json.
    Returns (tags, {late part: url}, {late part: [names]})."""
    env = dict(os.environ); env.setdefault("NODE_PATH", "/opt/npm-tools/node_modules")
    with tempfile.TemporaryDirectory() as td:
        with open(td + "/others.json", "w", encoding="utf-8") as f:
            json.dump(others, f)
        with open(td + "/page.html", "w", encoding="utf-8") as f:
            f.write(page)
        r = subprocess.run(["node", root + "tools/build/chunk_app.js", root + "tools/build/app_late.json", td + "/others.json", td + "/page.html"], input=app_min.encode("utf-8"), capture_output=True, env=env)
    if r.returncode != 0:
        raise SystemExit("chunk_app failed:\n" + r.stderr.decode("utf-8", "replace")[:2000])
    d = json.loads(r.stdout.decode("utf-8"))
    tags, names, urls = [], [], {}
    for name, text in d["files"]:
        url = js_asset(name, GUARD + text if name == "app" else text + "\n__bwLateIn.%s=1;\n" % name if name in d["late"] else text)  # a late file says it is in
        names.append(name)
        if name in d["late"]:
            urls[name] = url
        else:
            tags.append(tag(url, "bwAppBlock" if name == "app" else ""))
    with open(root + "tests/lib/built-order.json", "w", encoding="utf-8") as f:
        f.write('{"files":%s,"order":[\n' % json.dumps(names))
        f.write(",\n".join(json.dumps(x) for x in d["order"]) + "\n]}\n")
    tags.append("<script>window.__bwLateAfter&&__bwLateAfter()</script>")  # over file:// the late constants come behind the app they are made from
    return "\n".join(tags), urls, {k: v for k, v in d["late"].items() if v}

def _rules(css):
    """Top-level rules of a comment-free stylesheet (braces and strings respected)."""
    out, depth, start, i, n = [], 0, 0, 0, len(css)
    while i < n:
        c = css[i]
        if c in "\"'":
            j = i + 1
            while j < n and css[j] != c:
                j += 2 if css[j] == "\\" else 1
            i = j
        elif c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                out.append(css[start:i + 1]); start = i + 1
        elif c == ";" and depth == 0:
            out.append(css[start:i + 1]); start = i + 1
        i += 1
    if css[start:]:
        out.append(css[start:])
    return out

def _block_end(html, i):
    """Where the <div> that opens at i closes."""
    depth = 0
    for m in re.compile(r"<!--.*?-->|<div\b|</div>", re.S).finditer(html, i):
        t = m.group(0)
        if t == "</div>":
            depth -= 1
            if not depth:
                return m.end()
        elif t == "<div":
            depth += 1
    raise SystemExit("first_screen: a <div> does not close")

def _split_top(sel):
    out, depth, start = [], 0, 0
    for i, c in enumerate(sel):
        depth += c in "([" ; depth -= c in ")]"
        if c == "," and not depth:
            out.append(sel[start:i]); start = i + 1
    return out + [sel[start:]]

def _on_screen(sel, names):
    """Could the selector match the first screen's markup: it names no class or id the markup does not have."""
    bare = re.sub(r"\[[^\]]*\]|::?[\w-]+(\((?:[^()]|\([^()]*\))*\))?", "", sel)
    return all(x in names for x in re.findall(r"[.#](-?[A-Za-z_][\w-]*)", bare))

def _pick(css, names, frames):
    """The rules of a comment-free sheet the first screen can need, copied. @keyframes are set aside by name; long data: values are left to the full sheet."""
    out = []
    for r in _rules(css):
        head, brace, body = r.strip().partition("{")
        head = head.strip()
        if not brace:
            continue
        if head.startswith(("@media", "@supports")):
            inner = _pick(body.rstrip()[:-1], names, frames)
            if inner:
                out.append(head + "{" + "".join(inner) + "}")
        elif head.startswith("@keyframes"):
            frames[head.split()[1]] = r.strip()
        elif not head.startswith("@") and any(_on_screen(x, names) for x in _split_top(head)):
            body = re.sub(r"[\w-]+\s*:[^;{}]*url\(\s*[\"']?data:(?:[^\"')]|\"[^\"]*\"|'[^']*'){1500,}?[\"']?\)[^;{}]*;?", "", body)
            out.append(head + "{" + body)
    return out

def first_screen(out):
    """2026-12-31 (package OPT5): the page paints before its styles are all there. The head holds copies of the rules the loading screen and the front
    screen can need; the body opens with their markup (the painting in a sheet of its own between them); the head's big sheet follows, and a line
    of script puts it back in the head, so the cascade ends as it did (a copy ahead of its own rule never wins over anything)."""
    big = re.search(r"<style>(.*?)</style>\n?", out[:out.index("</head>")], re.S)
    loader = out.index('<div id="bwLoader"'); loader_end = _block_end(out, loader)
    front = out.index('<div class="splash entrance" id="splashScreen"'); front_end = _block_end(out, front)
    markup = out[loader:loader_end] + out[front:front_end]
    names = set(x for m in re.finditer(r'\b(?:class|id)="([^"]*)"', markup) for x in m.group(1).split())
    frames, crit = {}, []
    for m in re.finditer(r"<style[^>]*>(.*?)</style>", out[:out.index('<script id="bwEngineBlock"')], re.S):
        crit += _pick(m.group(1), names, frames)
    crit = "".join(crit)
    crit += "".join(v for k, v in frames.items() if re.search(r"animation[^;{}]*\b%s\b" % re.escape(k), crit))
    art = re.search(r":root\{--splash-art:url\([^)]*\);?\}", big.group(1))
    if not art:
        raise SystemExit("first_screen: no --splash-art rule")
    big_css = big.group(1).replace(art.group(0), "")
    front_html = out[front:front_end]
    rest = out[loader_end:front] + out[front_end:]
    page = out[:big.start()] + "<style data-first>" + crit + "</style>\n" + out[big.end():loader_end]
    return (page + "\n<style>" + art.group(0) + "</style>\n" + front_html
            + "\n<style>" + big_css + "</style><script>document.head.appendChild(document.currentScript.previousElementSibling)</script>" + rest)


def late_styles(out, start):
    """2026-12-31 (package OPT15): a rule whose selector needs a class or an id that no start file writes styles nothing before the late files run.
    It leaves the page for a late file, which puts every rule back where it stood (same order, same cascade): the big sheet's is "style", the others' "style2"
    (two short stops, not one of 230 ms on a slow phone). start = the start files' text. Returns (page, {part: file}).
    A name counts as written when a start file holds it whole, or a piece it is built from ('rarity-' + x, `${x}-row`)."""
    page = re.sub(r"<style[^>]*>.*?</style>", "", out, flags=re.S) + start
    names = set(re.findall(r"[A-Za-z_][\w-]*", page)) | set(re.findall(r"-[A-Za-z_][\w-]*", page))
    heads = tuple(set(re.findall(r"""([A-Za-z_][\w-]*-)(?=["'`]\s*\+|\$\{)""", page)))
    tails = tuple(set(re.findall(r"\}(-[A-Za-z][\w-]*)", page)) | set(re.findall(r"""\+\s*["'`](-[A-Za-z][\w-]*)""", page)))
    there = lambda n: n in names or n.startswith(heads) or n.endswith(tails)
    def gone(rule):
        head, brace, body = rule.strip().partition("{")
        if not brace:
            return False
        head = head.strip()
        if head.startswith(("@media", "@supports", "@container")):
            inner = [r for r in _rules(body.rstrip()[:-1]) if r.strip()]
            return bool(inner) and all(gone(r) for r in inner)
        if head.startswith("@keyframes"):  # 2027-01-01 (EXFX1): moves that only late rules play leave with them
            return head.split()[1] not in played
        if head.startswith("@"):
            return False
        return all(any(not there(n) for n in re.findall(r"[.#](-?[A-Za-z_][\w-]*)", re.sub(r"\[[^\]]*\]|:(?:not|is|where|has)\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)", "", s))) for s in _split_top(head))
    sheets, n, played = {"style": [], "style2": []}, 0, names.copy()
    for m in re.finditer(r"<style[^>]*>(.*?)</style>", out, re.S):
        for r in _rules(m.group(1)):
            if not r.lstrip().startswith("@keyframes") and not gone(r):
                played.update(re.findall(r"[A-Za-z_][\w-]*", r))
    def one(m):
        nonlocal n
        if "data-first" in m.group(1) or len(m.group(2)) < 4000 or "--splash-art" in m.group(2)[:40]:
            return m.group(0)
        keep, moved, at = [], [], 0
        for r in _rules(m.group(2)):
            if gone(r):
                if moved and moved[-1][0] == at: moved[-1][1] += r
                else: moved.append([at, r])
            else:
                keep.append(r); at += len(r.encode("utf-16-le")) // 2  # offsets as the page counts them
        part = "style2" if sheets["style"] or len(m.group(2)) < 600000 else "style"
        n += sum(len(x[1]) for x in moved); sheets[part].append(moved)
        return "<style%s data-late=\"%s\">%s</style>" % (m.group(1), part, "".join(keep))
    out = re.sub(r"<style([^>]*)>(.*?)</style>", one, out, flags=re.S)
    if not 400000 < n < 1400000:
        raise SystemExit("late_styles: %d characters left the page" % n)
    return out, {part: """(function(S){document.querySelectorAll('style[data-late=%s]').forEach(function(el,i){var t=el.textContent,o='',a=0;S[i].forEach(function(p){o+=t.slice(a,p[0])+p[1];a=p[0];});el.textContent=o+t.slice(a);el.removeAttribute('data-late');});})(JSON.parse(%s));
__bwLateIn.%s=1;
""" % (part, _js_string(json.dumps(v, ensure_ascii=False, separators=(",", ":"))), part) for part, v in sheets.items()}


_VAR_URL = re.compile(r"--[\w-]+\s*:[^;{}]*url\(\s*[\"']?(?!data:)")

def styles_out(head, asset):
    """Each style block over 4 kB becomes a linked sheet; `asset(rel, bytes)` writes a file and returns its URL."""
    n = [0]
    def one(m):
        attrs, css = m.group(1), m.group(2)
        if len(css) < 4000:
            return m.group(0)
        rules = _rules(css)
        keep = [r for r in rules if _VAR_URL.search(r)]
        body = "".join(r for r in rules if not _VAR_URL.search(r))
        url = asset("page%d.%%s.css" % n[0], body.encode("utf-8"))
        n[0] += 1
        link = '<link rel="stylesheet"%s href="%s" onerror="bwPartMissing(this)">' % (attrs, url)
        return link + ("<style data-vars>%s</style>" % "".join(keep).strip() if keep else "")
    return re.sub(r"<style([^>]*)>(.*?)</style>", one, head, flags=re.S)
