#!/usr/bin/env python3
# 2026-12-30 (owner 19:06: "Do a burn chart and take your time optimising the game"): draws the burn-down of docs/perf/burn.json (points left a day,
# beside the even pace) and, on the right, the measures: before, now, target. Same fonts and colours as roadmap_png.py.
#   python3 tools/report/burn_png.py --out /tmp/burn.png [--today 2026-12-30]
# "built" on a measure: its value on the batch. An item counts as done on its "done" date (live, measured); "built" = ready on the batch, not live yet: the hollow dot under today's (2026-12-31). "measures": [{name, start, now, target, unit, note}]; lower is better.
import argparse, datetime as dt, json, os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from roadmap_png import font, BG, INK, MUTED, DONE, NOW, TODO, LINE
D = dt.date.fromisoformat
def num(v): return f"{v:,.0f}" if v >= 100 else f"{v:.1f}".rstrip("0").rstrip(".")
def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--out", required=True); ap.add_argument("--today", default=dt.date.today().isoformat())
    a = ap.parse_args(); b = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "docs", "perf", "burn.json")))
    s, e, now = D(b["start"]), D(b["end"]), min(D(a.today), D(b["end"])); days = (e - s).days; items = b["items"]; total = sum(i["pts"] for i in items)
    S = 2; W, H = 1200 * S, 640 * S; im = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(im)
    f = lambda n, z: font(n, z * S); body, bold = "nunito-latin-600-normal", "baloo-2-latin-700-normal"
    T = lambda x, y, t, ft, c=INK, an="la": d.text((x * S, y * S), t, font=ft, fill=c, anchor=an)
    T(40, 28, b["title"], f(bold, 27)); left = total - sum(i["pts"] for i in items if i["done"] and D(i["done"]) <= now)
    n = sum(1 for i in items if i["done"] and D(i["done"]) <= now)
    T(40, 68, f"{left} of {total} points left  ·  {n} of {len(items)} jobs done  ·  {(e - now).days} days to go", f(body, 15), MUTED)
    x0, x1, y0, y1 = 84, 610, 118, 560; X = lambda q: x0 + (x1 - x0) * (q - s).days / days; Y = lambda v: y1 - (y1 - y0) * v / total
    step = 20
    for v in range(0, total + 1, step):
        d.line([(x0 * S, Y(v) * S), (x1 * S, Y(v) * S)], fill="#E6DFCB", width=S); T(x0 - 10, Y(v), str(v), f(body, 13), MUTED, "rm")
    for k in range(0, days + 1, 7):
        q = s + dt.timedelta(k); T(X(q), y1 + 10, f"{q.day} {q:%b}", f(body, 13), MUTED, "ma")
    T(x0 + 22, y0 - 30, "Points left", f(body, 13), MUTED)
    for k in range(0, 100, 2): # the even pace, dashed
        p, q = k / 100, (k + 1.2) / 100
        d.line([((x0 + (x1 - x0) * p) * S, Y(total * (1 - p)) * S), ((x0 + (x1 - x0) * q) * S, Y(total * (1 - q)) * S)], fill=LINE, width=2 * S)
    T(x0 + (x1 - x0) * .56, Y(total * .44) - 14, "even pace", f(body, 13), MUTED, "la")
    pts = [(s, total)]; r = total
    for k in range(0, (now - s).days + 1):
        q = s + dt.timedelta(k); g = sum(i["pts"] for i in items if i["done"] and D(i["done"]) == q)
        if g: pts.append((q, r)); r -= g; pts.append((q, r))
    pts.append((now, r))
    d.line([(X(q) * S, Y(v) * S) for q, v in pts], fill=NOW, width=3 * S, joint="curve")
    cx, cy = X(now) * S, Y(r) * S; d.ellipse([cx - 8 * S, cy - 8 * S, cx + 8 * S, cy + 8 * S], fill=BG); d.ellipse([cx - 6 * S, cy - 6 * S, cx + 6 * S, cy + 6 * S], fill=NOW)
    T(X(now) + 14, Y(r) - 10, f"today: {r}", f(bold, 16), INK)
    wait = sum(i["pts"] for i in items if i.get("built") and not i["done"])
    if wait: # built, waiting for the release
        c2 = Y(r - wait) * S; d.line([(cx, cy + 9 * S), (cx, c2 - 7 * S)], fill=DONE, width=2 * S); d.ellipse([cx - 6 * S, c2 - 6 * S, cx + 6 * S, c2 + 6 * S], outline=DONE, width=3 * S); T(X(now) + 14, Y(r - wait) - 8, f"{r - wait} once released", f(body, 13), DONE)
    mx = 670; T(mx, 96, "What it is for", f(bold, 18)); cols = (mx, 930, 1020, 1160)
    for c, t, an in ((cols[1], "Live", "ra"), (cols[2], "Built", "ra"), (cols[3], "Target", "ra")): T(c, 128, t, f(body, 13), MUTED, an)
    y = 152
    for m in b.get("measures", []):
        d.line([(mx * S, (y - 6) * S), (1160 * S, (y - 6) * S)], fill="#E6DFCB", width=S)
        T(mx, y, m["name"], f(bold, 15)); T(mx, y + 22, m.get("note", ""), f(body, 12), MUTED)
        T(cols[1], y + 4, f'{num(m["now"])} {m["unit"]}', f(bold, 16), INK, "ra"); T(cols[3], y + 4, f'{num(m["target"])} {m["unit"]}', f(bold, 16), MUTED, "ra")
        if m.get("built") is not None: T(cols[2], y + 4, f'{num(m["built"])} {m["unit"]}', f(bold, 16), DONE, "ra") # ready on the batch, not live yet
        y += 52
    y = max(y + 8, 440); T(mx, y, "Points by area", f(body, 13), MUTED); y += 22
    areas = list(dict.fromkeys(i["area"] for i in items)); big = max(sum(i["pts"] for i in items if i["area"] == k) for k in areas)
    for k in areas:
        t = sum(i["pts"] for i in items if i["area"] == k); q = sum(i["pts"] for i in items if i["area"] == k and i["done"]); u = q + sum(i["pts"] for i in items if i["area"] == k and i.get("built") and not i["done"]); w = 300 * t / big
        T(mx, y + 6, k, f(body, 13), INK, "lm"); d.rounded_rectangle([(mx + 90) * S, y * S, (mx + 90 + w) * S, (y + 12) * S], 4 * S, fill=TODO)
        if u > q: d.rounded_rectangle([(mx + 90) * S, y * S, (mx + 90 + 300 * u / big) * S, (y + 12) * S], 4 * S, fill="#B7D3AE") # built
        if q: d.rounded_rectangle([(mx + 90) * S, y * S, (mx + 90 + 300 * q / big) * S, (y + 12) * S], 4 * S, fill=DONE)
        T(mx + 100 + w, y + 6, f"{q} of {t}" + (f", {u - q} built" if u > q else ""), f(body, 12), MUTED, "lm"); y += 20
    im.resize((1200, 640), Image.LANCZOS).save(a.out); print(a.out, f"{left}/{total}")
if __name__ == "__main__": main()
