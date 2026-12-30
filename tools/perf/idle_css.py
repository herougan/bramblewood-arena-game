#!/usr/bin/env python3
"""2026-12-31 (LAG4): endless CSS animations that run on the main thread. The browser's graphics side can only play transform, translate, rotate, scale, opacity and a filter without blur or
drop-shadow; anything else (box-shadow, drop-shadow, background-position, colours, sizes) restyles and repaints 60 times a second for as long as the element is on the page.
The cure: put the bright state on a ::before / ::after or a child and animate its opacity.   python3 tools/perf/idle_css.py [--all]   (tests/lag4-2026-12-31.js reads the list)"""
import glob, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
FILES = ["arena_template.html"] + sorted(glob.glob("bramblewood-*.css", root_dir=ROOT)) + ["arena_app.js"] + sorted(glob.glob("bramblewood-*.js", root_dir=ROOT))
GOOD = {"transform", "translate", "rotate", "scale", "opacity", "animation-timing-function", "offset-distance"}
KF = re.compile(r"@(?:-webkit-)?keyframes\s+([\w$\{\}-]+)\s*\{")


def body(s, i):
    d = 0
    for j in range(i, len(s)):
        if s[j] == "{": d += 1
        elif s[j] == "}":
            d -= 1
            if d == 0: return s[i + 1:j]
    return ""


def scan():
    kf, uses = {}, {}
    for f in FILES:
        s = re.sub(r"/\*.*?\*/", lambda m: re.sub(r"[^\n]", " ", m.group(0)), open(os.path.join(ROOT, f), encoding="utf-8").read(), flags=re.S)
        for m in KF.finditer(s):
            b, bad = body(s, m.end() - 1), set()
            for p, v in re.findall(r"([a-z-]+)\s*:\s*([^;{}]+)", b):
                if p == "filter" and not re.search(r"blur|drop-shadow|url\(|var\(", v): continue
                if p not in GOOD: bad.add(p)
            vals = {}  # a property that keeps one value does not animate
            for p, v in re.findall(r"([a-z-]+)\s*:\s*([^;{}]+)", b): vals.setdefault(p, set()).add(v.strip())
            stops = len(re.findall(r"\{", b)); ends = " ".join(re.findall(r"([^{}]*)\{", b)); open_ = not re.search(r"\b0%|\bfrom\b", ends) or not re.search(r"\b100%|\bto\b", ends)  # a missing first or last stop is the element's own value
            bad = {p for p in bad if open_ or len(vals[p]) > 1 or len(re.findall(r"(?<![\w-])" + p + r"\s*:", b)) < stops}
            kf.setdefault(m.group(1), set()).update(bad)
        for m in re.finditer(r"(?<![\w-])animation(?:-name)?\s*:\s*([^;}\n]+)", s):
            a = m.group(1); o = s.rfind("{", 0, m.start()); c = s.find("}", m.start())
            if o < 0 or "infinite" not in s[o:c]: continue
            sel = s[max(s.rfind("}", 0, o), s.rfind("{", 0, o), s.rfind("\n", 0, o)) + 1:o].strip()[-110:]
            for part in re.split(r",(?![^()]*\))", a):
                if "infinite" not in part and "infinite" not in s[m.end():c]: continue
                for w in re.findall(r"[A-Za-z][\w-]+", part): uses.setdefault(w, []).append((f, s.count("\n", 0, m.start()) + 1, sel))
    return [(k, sorted(kf[k]), uses[k]) for k in sorted(kf) if kf[k] and k in uses]


if __name__ == "__main__":
    rows = scan()
    for k, bad, us in rows: print(f"{k:22} {', '.join(bad)}\n    " + "\n    ".join(f"{f}:{ln} {sel}" for f, ln, sel in us[:3]))
    print(len(rows), "endless animations on the main thread")
