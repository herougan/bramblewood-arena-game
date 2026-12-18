#!/usr/bin/env python3
# 2026-12-09 (owner 21:30: "Everytime you summarise TOP OF MIND, help me also make a png - in-line, with our progress on a mini roadmap."):
# draws the mini roadmap for an owner report: the roadmap steps with the current one lit, a progress bar under it, and up to four
# stat tiles (road in band, decisions waiting, shipped today, ...). Fonts: the game's own (fonts/*.woff2, converted once to /tmp).
# Usage: python3 tools/report/roadmap_png.py --out /tmp/roadmap.png --step 1 --step-progress 0.55 \
#          --tile "Road in band|78/151|0.52" --tile "Decisions waiting|22|" --tile "Shipped today|9|" --note "Balance: cards wait for the owner's sheet"
# 2026-12-18 (owner 11:32: "Let's have sub-notes in the roadmap image you always publish, under balancing node. So we can see which stage it is at?"):
#   --sub "label|done|now|todo" (repeatable) draws the current step's stages under its node; tiles move down to make room.
import argparse, os
from PIL import Image, ImageDraw, ImageFont

STEPS = ["Prototype", "Balance", "Content & polish", "Closed playtest", "Forums", "Open beta", "Launch"]
BG, INK, MUTED, DONE, NOW, TODO, LINE = "#F6F1E4", "#2B3A2E", "#6B7A6E", "#5E8C4A", "#C9762B", "#D9D2BF", "#B9B09A"
HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, "..", "..", "fonts")

def font(name, size):
    ttf = f"/tmp/rfonts/{name}.ttf"
    if not os.path.exists(ttf):
        from fontTools.ttLib import TTFont
        os.makedirs("/tmp/rfonts", exist_ok=True)
        f = TTFont(os.path.join(FONTS, name + ".woff2")); f.flavor = None; f.save(ttf)
    return ImageFont.truetype(ttf, size)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--step", type=int, default=1, help="index of the current step (0-based)")
    ap.add_argument("--step-progress", type=float, default=0.5, help="0..1 through the current step")
    ap.add_argument("--tile", action="append", default=[], help="label|value|fraction (fraction optional, draws a bar)")
    ap.add_argument("--note", default="")
    ap.add_argument("--title", default="Bramblewood Arena: where we are")
    ap.add_argument("--sub", action="append", default=[], help="label|done or label|now or label|todo: a stage under the current step")
    a = ap.parse_args()

    subs = [((t.split("|") + ["todo"])[:2]) for t in a.sub[:8]]
    sub_h = (len(subs) * 27 + 14) if subs else 0
    W, H = 1200, (430 if a.tile else 260) + sub_h
    img = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(img)
    fT, fS, fB, fV, fL = font("baloo-2-latin-700-normal", 34), font("nunito-latin-600-normal", 17), font("nunito-latin-800-normal", 18), font("baloo-2-latin-700-normal", 40), font("nunito-latin-600-normal", 16)
    d.text((40, 24), a.title, font=fT, fill=INK)

    # the roadmap: dots on a line, the current one larger and lit
    x0, x1, y = 70, W - 70, 130
    n = len(STEPS); gap = (x1 - x0) / (n - 1)
    d.line([(x0, y), (x1, y)], fill=LINE, width=6)
    cur = max(0, min(n - 1, a.step))
    done_x = x0 + gap * (cur + max(0.0, min(1.0, a.step_progress)))
    d.line([(x0, y), (min(done_x, x1), y)], fill=DONE, width=6)
    for i, name in enumerate(STEPS):
        cx = x0 + gap * i
        if i < cur: r, col = 13, DONE
        elif i == cur: r, col = 20, NOW
        else: r, col = 11, TODO
        d.ellipse([cx - r, y - r, cx + r, y + r], fill=col, outline=BG, width=3)
        if i < cur: d.line([(cx - 6, y), (cx - 1, y + 5), (cx + 7, y - 6)], fill="white", width=3)
        f = fB if i == cur else fS
        tw = d.textlength(name, font=f)
        d.text((cx - tw / 2, y + 30), name, font=f, fill=INK if i <= cur else MUTED)
    if a.step_progress is not None:
        lab = f"{int(round(a.step_progress * 100))}% through {STEPS[cur]}"
        cx = x0 + gap * cur; tw = d.textlength(lab, font=fL)
        d.text((max(20, min(W - tw - 20, cx - tw / 2)), y - 52), lab, font=fL, fill=NOW)

    # the current step's stages, under its node
    if subs:
        sx = max(24, x0 + gap * cur - 70); sy = y + 66
        d.line([(x0 + gap * cur, y + 56), (x0 + gap * cur, sy + len(subs) * 27 - 18)], fill=LINE, width=2)
        for i, (label, state) in enumerate(subs):
            yy = sy + i * 27; col = {"done": DONE, "now": NOW}.get(state.strip(), TODO)
            d.ellipse([sx + 62, yy + 3, sx + 78, yy + 19], fill=col, outline=BG, width=2)
            if state.strip() == "done": d.line([(sx + 66, yy + 11), (sx + 69, yy + 14), (sx + 74, yy + 7)], fill="white", width=2)
            d.text((sx + 88, yy), label, font=fB if state.strip() == "now" else fL, fill=INK if state.strip() != "todo" else MUTED)

    # stat tiles
    if a.tile:
        k = len(a.tile[:4]); tw_ = (W - 80 - 24 * (k - 1)) / k; ty = 250 + sub_h
        for i, t in enumerate(a.tile[:4]):
            parts = (t.split("|") + ["", "", ""])[:3]
            label, value, frac = parts[0], parts[1], parts[2]
            tx = 40 + i * (tw_ + 24)
            d.rounded_rectangle([tx, ty, tx + tw_, ty + 120], radius=16, fill="#FFFDF6", outline=TODO, width=2)
            d.text((tx + 18, ty + 12), label, font=fS, fill=MUTED)
            d.text((tx + 18, ty + 36), value, font=fV, fill=INK)
            if frac.strip():
                fr = max(0.0, min(1.0, float(frac)))
                bx0, bx1, by = tx + 18, tx + tw_ - 18, ty + 100
                d.rounded_rectangle([bx0, by, bx1, by + 10], radius=5, fill=TODO)
                d.rounded_rectangle([bx0, by, bx0 + max(10, (bx1 - bx0) * fr), by + 10], radius=5, fill=DONE)
    if a.note:
        d.text((40, H - 34), a.note, font=fL, fill=MUTED)
    img.save(a.out)
    print(a.out)

if __name__ == "__main__":
    main()
