"""2026-12-14 (REVIEW1): the Actions tab's "For your review" block, from the newest docs/review/review-*.json.
Groups and items are <details>; pictures sit in their own scrollable frames and load when the item opens (hub_app.js)."""
import glob, json, os, shutil, re, html as H

def build(root, out, decisions, E, txt):
    fs = sorted(glob.glob(os.path.join(root, 'docs', 'review', 'review-*.json')))
    if not fs: return '', []
    R = json.load(open(fs[-1], encoding='utf-8'))
    dec = {i['id']: i for i in decisions['items']}
    imgdir = os.path.join(root, 'docs', 'review', 'img'); os.makedirs(os.path.join(out, 'review'), exist_ok=True)
    search, g_html = [], []
    for gi, g in enumerate(R['groups']):
        cards = []
        for it in g['items']:
            n_d, n_i = len(it.get('decisions') or []), len(it.get('images') or [])
            chips = (f'<span class="rv-chip">🗳️ {n_d}</span>' if n_d else '') + (f'<span class="rv-chip">🖼️ {n_i}</span>' if n_i else '') + ('<span class="rv-chip rv-ask">❓ ask</span>' if it.get('ask') else '')
            b = '<ul class="rv-lines">' + ''.join(f'<li>{E(x)}</li>' for x in it.get('lines', [])) + '</ul>'
            if it.get('ask'): b += f'<p class="rv-askt"><b>{E(it["ask"])}</b></p>'
            if it.get('decisions'):
                b += '<p class="rv-row">' + ''.join(
                    f'<a class="rv-dec" href="#act-dec" data-dec="{E(d)}" title="{E((dec.get(d) or {}).get("title", ""))}' + (f' · default: {E(dec[d]["default"])}' if (dec.get(d) or {}).get('default') else '') + f'"><b>{E(d)}</b> {E((dec.get(d) or {}).get("title", ""))}</a>' for d in it['decisions']) + '</p>'
            if it.get('docs') or it.get('links'):
                b += '<p class="rv-row">' + ''.join(f'<code class="rv-doc">{E(d)}</code>' for d in it.get('docs', [])) + ''.join(
                    f'<a class="rv-link" href="{E(l["href"])}" target="_blank" rel="noopener">{E(l["label"])} ↗</a>' for l in it.get('links', [])) + '</p>'
            for im in it.get('images', []):
                src = os.path.join(imgdir, im['src'])
                shutil.copy(src, os.path.join(out, 'review', im['src']))
                u = 'review/' + E(im['src'])
                b += (f'<figure class="rv-fig"><div class="rv-bar"><button type="button" class="rv-fit" aria-pressed="true">Fit</button> <a href="{u}" target="_blank" rel="noopener">Open full size ↗</a></div>'
                      f'<div class="rv-frame fit"><img data-src="{u}" alt="{E(im["caption"])}" decoding="async"></div><figcaption>{E(im["caption"])}</figcaption></figure>')
            cards.append(f'<details class="rv-item"><summary><span class="rv-t">{E(it["title"])}</span><span class="rv-chips">{chips}</span></summary>{b}</details>')
            search.append(['For your review', it['title'], g['title'], txt(' '.join(it.get('lines', []) + [it.get('ask') or '']))[:1500], {'tab': 'actions', 'el': 'act-review'}])
        g_html.append(f'<details class="rv-grp"{" open" if gi < 2 else ""}><summary>{E(g["title"])} <small>{len(g["items"])}</small></summary>{"".join(cards)}</details>')
    return (f'<section class="act-s" id="act-review"><h3 class="act-h">🧭 For your review</h3><p class="note">{E(R["title"])} · as of {E(R["asof"])}. Tap an item to open it; pictures load then.</p>'
            + ''.join(g_html) + '</section>'), search
