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
  assets/js/appc<nn>.<hash>.js    (OPT5) those of them no start path runs (tools/build/cold.json); cold-boot.<hash>.js loads them after the first screen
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

def app_tags(app_min, build_tag, others, js_asset, root):
    """The minified app script cut into function files and the rest; the order goes to tests/lib/built-order.json. The "appc" files (functions no
    start path runs, OPT5) get no tag: the page carries their URLs and tools/build/cold_boot.js loads them after the first screen."""
    env = dict(os.environ); env.setdefault("NODE_PATH", "/opt/npm-tools/node_modules")
    with tempfile.TemporaryDirectory() as td:
        open(td + "/other.txt", "w", encoding="utf-8").write(others)
        r = subprocess.run(["node", root + "tools/build/chunk_app.js", root + "tools/build/cold.json" if os.environ.get("BW_HOT") != "0" else "", td + "/other.txt"],
                           input=app_min.encode("utf-8"), capture_output=True, env=env)
    if r.returncode != 0:
        raise SystemExit("chunk_app failed:\n" + r.stderr.decode("utf-8", "replace")[:2000])
    d = json.loads(r.stdout.decode("utf-8"))
    tags, names, cold = [], [], []
    for name, text in d["files"]:
        url = js_asset(name, GUARD + text if name == "app" else text)
        names.append(name)
        if name.startswith("appc"):
            if text:
                cold.append(url)
        else:
            tags.append(tag(url, "bwAppBlock" if name == "app" else ""))
    with open(root + "tests/lib/built-order.json", "w", encoding="utf-8") as f:
        f.write('{"files":%s,"order":[\n' % json.dumps(names))
        f.write(",\n".join(json.dumps(x) for x in d["order"]) + "\n]}\n")
    if cold:
        boot = js_asset("cold-boot", open(root + "tools/build/cold_boot.js", encoding="utf-8").read() + "__bwCold(%s, __BW_URLS.cold);\n" % json.dumps([" ".join(x) for x in d["cold"] if x], separators=(",", ":")))
        build_tag = build_tag.replace('};</script>', ',"cold":%s};</script><style>.bw-held{opacity:.65;cursor:progress}</style>' % json.dumps(cold))
        tags.insert(0, tag(boot))
    print("cold functions: %d in %d files" % (sum(len(x) for x in d["cold"]), len(cold)))
    return build_tag, tags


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
