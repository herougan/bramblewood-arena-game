"""2026-12-14 (HUBACT1, owner 22:14: "one big section, with labels, so we can filter by label"): the Actions tab's one list.
Rows come from three sources that stay as they are: docs/review/review-*.json (the newest), the open (YET) decisions in docs/decisions.json,
and the unchecked lines of docs/action-items.md. Each row is a <details> with data-k (kind), data-a (area), data-d (date) and data-hay (search text);
hub_app.js builds the filter bar and does filter / search / sort. (Replaces the REVIEW1 "For your review" block, 2026-12-14.)"""
import glob, json, os, shutil, re, html as H

KINDS = ['Ask', 'Decision', 'Running', 'Built', 'Live', 'Design', 'Explore', 'Backlog']
GROUP_KIND = [('New asks', 'Ask'), ('your asks still open', 'Ask'), ('Live now', 'Live'), ('Built for the next', 'Built'), ('Your design', 'Design'),
              ('village picture', 'Design'), ('To explore', 'Explore')]
# first match wins; the area word is one of the labels shown on the chips
AREA_RE = [('Workflow', r'agent|workflow|memory|diagram|improve|hook|coders?|\bhub\b'), ('Balance', r'balanc|road\b|win ?rate|\bPRO\b|in band'), ('Skills', r'skill'), ('Audio', r'music|sound|song|audio'),
           ('Economy', r'currenc|econom|\bshop\b|chest|coin'), ('Modes', r'pvp|raid|multiplayer|co-op|dungeon|\bmodes?\b|ranking'),
           ('Art', r'\bart\b|picture|pixellab|sprite|image|audit'), ('Maps', r'\bmaps?\b|biome|battlefield|\btiles?\b|field'),
           ('Cards', r'\bcards?\b|creature|brambles|subfaction|faction'), ('UI', r'\bUI\b|screen|phone|layout|codex|profile|button|page'),
           ('Tech', r'code|test|build|perf|security|engine')]
AREA_MAP = {'Battle rules': 'Balance', 'Biomes': 'Maps', 'Supabase': 'Tech', 'Network': 'Tech', 'Engine': 'Tech', 'Tools': 'Tech', 'Privacy': 'Tech',
            'Desktop': 'UI', 'Rules': 'Modes', 'Roguelite': 'Modes', 'Combat': 'Balance', 'Finance': 'Economy'}
SEC_AREA = [('Design now', 'Cards'), ('Balance', 'Balance'), ('Content and polish', 'UI'), ('Art', 'Art'), ('Tech', 'Tech'), ('Modes', 'Modes'),
            ('Economy', 'Economy'), ('Closed playtest', 'Workflow'), ('Marketing', 'Workflow')]
PKG = re.compile(r'\b[A-Z][A-Z]+\d[A-Z0-9]*(?:-[0-9a-z]+)?\b')  # package and decision ids: ART32, SKPREM1, IMPROVE1B-1
DATE = re.compile(r'(?<![\d-])(1[0-2]-[0-3]\d)(?: (\d\d:\d\d))?(?![\d-])')
DOCP = re.compile(r'docs/[\w./-]+\.md')

def _area(text, default='Workflow'):
    for a, rx in AREA_RE:
        if re.search(rx, text, re.I if a not in ('UI',) else 0): return a
    return default

def _date(m, year='2026'):
    return f'{year}-{m.group(1)}' + (f' {m.group(2)}' if m.group(2) else '') if m else ''

def build(root, out, decisions, E, txt, open_items, md_inline=None):
    """-> (html, search rows, doc paths the rows link, row counts). open_items: [(section title, [html lines])] from hub5x_data.open_items."""
    fs = sorted(glob.glob(os.path.join(root, 'docs', 'review', 'review-*.json')))
    R = json.load(open(fs[-1], encoding='utf-8')) if fs else {'groups': [], 'asof': ''}
    dec = {i['id']: i for i in decisions['items']}
    imgdir = os.path.join(root, 'docs', 'review', 'img'); os.makedirs(os.path.join(out, 'review'), exist_ok=True)
    rows, docs = [], []   # row: dict(kind, area, date, title, body, ids, hay)
    linked = set()
    asof = (R.get('asof') or '')[:10]
    # --- decision body, shown inside a review row or as its own row
    def dec_imgs(i):
        # 2026-12-14 (HUBDEC2, owner 23:12: "keep all context required to answer the card IN the card"): a decision's `images` ([{src: repo path, caption}]) show inside its card,
        # each in its own scrollable frame, loaded when the card opens; saved small (max 1600 px, webp) under review/dec/; a missing file stops the build naming the decision
        o = ''
        for im in i.get('images') or []:
            src = os.path.join(root, im['src'])
            if not os.path.exists(src): raise SystemExit(f'hub build: decision {i["id"]} images: {im["src"]} does not exist')
            name = re.sub(r'[^A-Za-z0-9]+', '-', os.path.splitext(im['src'])[0]).strip('-') + '.webp'
            os.makedirs(os.path.join(out, 'review', 'dec'), exist_ok=True)
            dst = os.path.join(out, 'review', 'dec', name)
            if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src):
                from PIL import Image
                with Image.open(src) as pic:
                    pic = pic.convert('RGB')
                    if pic.width > 1600: pic = pic.resize((1600, round(pic.height * 1600 / pic.width)))
                    pic.save(dst, quality=78, method=6)
            u = 'review/dec/' + name
            o += (f'<figure class="rv-fig dec-fig"><div class="rv-bar"><button type="button" class="rv-fit" aria-pressed="false">100 %</button> <a href="{u}" target="_blank" rel="noopener">Open full size ↗</a></div>'
                  f'<div class="rv-frame"><img data-src="{u}" alt="{E(im["caption"])}" decoding="async"></div><figcaption>{E(im["caption"])}</figcaption></figure>')
        return o
    def dec_body(i):
        b = f'<p class="dec-body">{E(i["body"])}</p>' if i.get('body') else ''
        b += dec_imgs(i)
        if i.get('options') and i.get('status') != 'DONE': b += '<ul class="dec-opts">' + ''.join(f'<li>{E(o)}</li>' for o in i['options']) + '</ul>'
        if i.get('default') and i.get('status') != 'DONE': b += f'<p class="dec-def"><b>Default:</b> {E(i["default"])}</p>'
        if i.get('outcome'): b += f'<p class="dec-out"><b>Outcome:</b> {E(i["outcome"])}</p>'
        return b + f'<div class="dec-date">Asked {E(i.get("asked") or "—")}' + (f' · decided {E(i["decided"])}' if i.get('decided') else '') + '</div>'
    # --- review items
    for g in R['groups']:
        gk = next((k for s, k in GROUP_KIND if s.lower() in g['title'].lower()), 'Ask')
        gd = DATE.search(g['title'])
        for it in g['items']:
            kind = 'Built' if re.search(r':\s*built\b', it['title']) else gk
            ds = [d for d in it.get('decisions') or [] if d in dec]
            linked.update(ds)
            b = '<ul class="rv-lines">' + ''.join(f'<li>{E(x)}</li>' for x in it.get('lines', [])) + '</ul>'
            if it.get('ask'): b += f'<p class="rv-askt"><b>{E(it["ask"])}</b></p>'
            for d in ds:
                di = dec[d]
                b += (f'<details class="dec-card{" done" if di["status"] == "DONE" else ""}"><summary class="dec-top"><span class="dec-id">{E(d)}</span><span class="dec-title">{E(di["title"])}</span>'
                      f'<span class="dec-meta"><span class="dec-tag">{"Waiting on you" if di["status"] == "YET" else "Decided"}</span></span></summary>{dec_body(di)}</details>')
            if it.get('docs') or it.get('links'):
                b += '<p class="rv-row">' + ''.join(f'<a class="rv-doc" href="#docs" data-docref="{E(d)}">{E(d)}</a>' for d in it.get('docs', [])) + ''.join(
                    f'<a class="rv-link" href="{E(l["href"])}" target="_blank" rel="noopener">{E(l["label"])} ↗</a>' for l in it.get('links', [])) + '</p>'
                docs += [d for d in it.get('docs', []) if os.path.exists(os.path.join(root, d))]
            for im in it.get('images', []):
                shutil.copy(os.path.join(imgdir, im['src']), os.path.join(out, 'review', im['src']))
                u = 'review/' + E(im['src'])
                b += (f'<figure class="rv-fig"><div class="rv-bar"><button type="button" class="rv-fit" aria-pressed="true">Fit</button> <a href="{u}" target="_blank" rel="noopener">Open full size ↗</a></div>'
                      f'<div class="rv-frame fit"><img data-src="{u}" alt="{E(im["caption"])}" decoding="async"></div><figcaption>{E(im["caption"])}</figcaption></figure>')
            body_txt = ' '.join([it['title']] + it.get('lines', []) + [it.get('ask') or ''] + [dec[d]['title'] for d in ds])
            ym = re.search(r'your (1[0-2]-[0-3]\d)(?: (\d\d:\d\d))?', it['title'])
            date = _date(ym) or min([dec[d]['asked'] for d in ds if dec[d].get('asked')] or [''], default='') or _date(gd) or asof
            area = next((AREA_MAP.get(dec[d]['area'], dec[d]['area']) for d in ds if dec[d].get('area') in AREA_MAP or dec[d].get('area') in dict(AREA_RE)), '') or _area(body_txt, 'Workflow')
            rows.append(dict(kind=kind, area=area, date=date, title=it['title'].replace('\\"', '"'), body=b, ids=ds + sorted(set(PKG.findall(body_txt)) - set(ds)), hay=body_txt, rev=True, extra=[]))
    # --- open decisions no review row links
    for i in decisions['items']:
        if i['status'] != 'YET' or i['id'] in linked: continue
        a = AREA_MAP.get(i.get('area'), i.get('area') or '')
        rows.append(dict(kind='Decision', area=a if a in dict(AREA_RE) or a == 'UI' else _area(a + ' ' + i['title']), date=i.get('asked') or '', title=i['title'], ids=[i['id']],
                         body=dec_body(i) + '<p class="note">Reply in chat with the id and your choice, e.g. "E1 yes".</p>', hay=' '.join([i['title'], i.get('body') or '', ' '.join(i.get('options') or [])]), rev=False, extra=[]))
    # --- backlog lines; one that shares a package id with a review row is folded into that row (shown once)
    tok_n = {}
    for _, its in open_items:
        for x in its:
            for t in set(PKG.findall(txt(x))): tok_n[t] = tok_n.get(t, 0) + 1
    rev_tok = {}
    for k, r in enumerate(rows):
        if r['rev']:
            for t in set(PKG.findall(r['hay'])) | set(r['ids']): rev_tok.setdefault(t, k)
    for sec, its in open_items:
        sd = DATE.search(sec)
        sa = next((a for s, a in SEC_AREA if s in sec), '')
        for x in its:
            t = txt(x); om = re.search(r'\bOwner (1[0-2]-[0-3]\d)(?: (\d\d:\d\d))?', t)
            hit = next((rev_tok[p] for p in PKG.findall(t) if p in rev_tok and tok_n.get(p, 0) <= 3), None)
            if hit is not None: rows[hit]['extra'].append(x); continue
            kind = 'Ask' if t.startswith('Owner') else 'Running' if re.search(r'\brunning\b|in progress|\bWIP\b', t[:240], re.I) else 'Backlog'
            title = re.sub(r'^Owner [\d: -]*(\(verbatim\))?:?\s*', '', t)[:110].rstrip() + ('…' if len(t) > 110 else '')
            rows.append(dict(kind=kind, area=sa if sa and not sec.startswith('📌') else _area(t, sa or 'Workflow'), date=_date(om) or _date(sd), title=(title or t[:110]).replace('\\"', '"'), body=f'<div class="ar-line">{x}</div>',
                             ids=sorted(set(PKG.findall(t)))[:6], hay=t, rev=False, extra=[]))
    # --- render
    html, search = [], []
    for n, r in enumerate(rows):
        b = r['body']
        if r['extra']: b += '<p class="note">Also in the action items:</p><ul class="rv-lines">' + ''.join(f'<li>{x}</li>' for x in r['extra']) + '</ul>'
        if r['ids']: b += '<p class="ar-ids">' + ' '.join(f'<code>{E(i)}</code>' for i in r['ids'][:8]) + '</p>'
        hay = (' '.join([r['kind'], r['area'], r['date'], r['title'], ' '.join(r['ids']), r['hay']]) + ' ' + ' '.join(txt(x) for x in r['extra'])).lower()
        html.append(f'<details class="ar" id="ar-{n}" data-k="{r["kind"]}" data-a="{E(r["area"])}" data-d="{E(r["date"])}" data-ids="{E(" ".join(r["ids"]))}" data-hay="{E(hay[:1800])}"><summary>'
                    f'<span class="ar-k k-{r["kind"]}">{r["kind"]}</span><span class="ar-a">{E(r["area"])}</span><span class="ar-t">{E(r["title"])}</span>'
                    f'<span class="ar-d">{E(r["date"][5:] if r["date"][:4] == "2026" else r["date"])}</span></summary><div class="ar-b">{b}</div></details>')
        search.append(['Action' if not r['rev'] else 'For your review', r['title'], f'{r["kind"]} · {r["area"]}', txt(' '.join([r['hay']] + r['extra']))[:1500], {'tab': 'actions', 'el': f'ar-{n}'}])
    kc = {k: sum(1 for r in rows if r['kind'] == k) for k in KINDS}
    ac = {}
    for r in rows: ac[r['area']] = ac.get(r['area'], 0) + 1
    return '<div id="arList" class="ar-list">' + ''.join(html) + '</div>', search, sorted(set(docs)), (kc, ac, len(rows))
