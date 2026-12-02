#!/usr/bin/env python3
"""2026-12-02 (package PERSONAL2): builds canonical/cosmetics.json from docs/design/personal1-2026-12-02.json.
Adds what the game needs beside the design rows: a placeholder glyph per item (art comes in PERSONAL6), the ACHIEVEMENT_DEFS id
an achievement item is paid by, the avatar-record value a profile item writes (legacy), name-effect looks, and the unlock ids.
Run once after editing the design JSON: python3 tools/personal2_build_cosmetics_2026_12_02.py"""
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = json.load(open(os.path.join(ROOT, "docs/design/personal1-2026-12-02.json"), encoding="utf-8"))

CAT_GLYPH = {"card-skin": "🃏", "foil": "✨", "arrival": "💫", "farewell": "🍂", "card-back": "🎴", "board-frame": "🖼️",
             "battlefield": "🏞️", "bramble-look": "🌿", "lane-pip": "🔘", "trigger-plate": "🔶", "tribe-flourish": "🎊",
             "avatar": "🙂", "title": "🏷️", "name-effect": "Aa", "banner": "🚩", "border": "🔲", "emote": "💬",
             "map-marker": "📍", "trail": "👣", "victory-sting": "🎺", "codex-cover": "📕", "decor": "🪴", "pet": "🐾"}
GLYPH = {
  "decor": {"acorn-pair": "🌰", "clover-sprig": "🍀", "paper-lantern": "🏮", "shell-pile": "🐚", "lily-blossom": "🪷", "toadstool-trio": "🍄",
            "coral-sprig": "🪸", "sun-totem": "🌞", "pine-cone-garland": "🌲", "eagle-feather-spray": "🪶", "ember-brazier": "🔥", "starlight-crystal": "💎"},
  "pet": {"field-mouse": "🐁", "sparrow": "🐦", "ladybird": "🐞", "hermit-crab": "🦀", "tree-frog": "🐸", "dormouse": "🐭", "seahorse": "🐠",
          "fennec-fox": "🦊", "arctic-fox-kit": "🐺", "eaglet": "🐣", "quetzal": "🦜"},
  "emote": {"wave": "👋", "nice": "👍", "good-game": "🤝", "oops": "🙈", "sleepy": "😴", "cheer": "🎉", "wow": "🤩", "thinking": "🤔",
            "zoom": "💨", "seal-laugh": "🦭", "howl": "🐺", "tiny-roar": "🐲"},
  "map-marker": {"highlight-ring": "⭕", "your-character": "🙂", "lantern": "🏮", "pennant": "🚩", "paper-boat": "⛵", "kite": "🪁",
                 "lily-raft": "🪷", "hot-air-balloon": "🎈", "sled": "🛷", "eagle-shadow": "🦅", "glow-lantern": "💡"},
  "avatar": {"otter-hummingbird-mouse": "🦦", "fox": "🦊", "hedgehog": "🦔", "dragon": "🐉"},
}
# achievement items: ACHIEVEMENT_DEFS ids (arena_app.js); None = no achievement yet (a later package adds it)
ACH = [("Card Collector", "collector_50"), ("own 50 cards", "collector_50"), ("Hot Streak", "streak_5"), ("Into the Wilds", "conquest_5"),
       ("First Victory", "first_win"), ("Campaign Cleared", "conquest_map"), ("Bramble Archivist", "collector_100"),
       ("Seasoned Warrior", "wins_10"), ("Complete the Codex", "collector_200"), ("Tide Pooler", "tide_pooler"), ("Night Shift", "night_shift"),
       ("Sunwalker", "sunwalker"), ("Dune Friend", "dune_friend"), ("Canopy Collector", "canopy_collector")]
def ach_id(text):
    for k, v in ACH:
        if (text or "").startswith(k) or k == text: return v
    return None
LEGACY_FIELD = {"avatar": "character", "title": "title", "banner": "bg", "border": "border", "name-effect": "nameFx"}
LEGACY_ID = {"avatar:otter-hummingbird-mouse": None, "title:champion-of-bramblewood": "champion", "title:warden-of-the-grove": "warden", "title:name-words": None}
NAME_FX = {"plain": None, "gradient-2-colours": {"kind": "gradient", "colors": ["#e3b23c", "#e17aa8"]}, "jiggle": {"kind": "jiggle"},
           "flicker": {"kind": "flicker"}, "gradient-3-colours": {"kind": "gradient", "colors": ["#3c9a5f", "#2f80ed", "#8e5bc9"]},
           "shimmer": {"kind": "gradient", "colors": ["#c9c9d6", "#ffffff", "#c9c9d6"]}, "dance": {"kind": "dance"},
           "frost-breath": {"kind": "gradient", "colors": ["#79b8c9", "#e8f6ff", "#2f80ed"]}, "ember-glow": {"kind": "flicker", "colors": ["#ff7a2f"]},
           "aurora": {"kind": "gradient", "colors": ["#3cdc9a", "#8e5bc9", "#2f80ed"]}}
NAME = {"title:name-words": "Name words", "card-back:faction-crest-otters-hummingbirds": "Faction Crest", "bramble-look:faction-pennant-otters-hummingbirds": "Faction Pennant",
        "avatar:otter-hummingbird-mouse": "Faction Animal", "foil:galaxy-moonlit": "Galaxy"}
ART_TODO = {"card-back", "emote", "bramble-look", "map-marker", "decor", "pet"}
# 2026-12-02 (package PERSONAL3): the card a skin dresses, its look (the CSS effect, arena_template.html .p3s-<fx>), a foil's holo finish
SKIN = {"house-cat-hearth-glow": ("house-cat", "glow"), "hedgehog-scout-dew-sparkle": ("hedgehog-scout", "dew"), "peregrine-stooper-stoop-lines": ("peregrine-stooper", "lines"),
        "old-snapjaw-swamp-mist": ("old-snapjaw", "mist"), "barn-owl-moonlit-hush": ("ent", "moon"), "reef-admiral-current": ("reef-admiral", "bubbles"),
        "quicksand-queen-sandfall": ("quicksand-queen", "sand"), "wolfsbane-alpha-howling-moon": ("wolfsbane-alpha", "moonrise"),
        "golden-eagle-sky-sovereign": ("golden-eagle-diver", "lines"), "thunder-lizard-storm-scales": ("thunder-lizard", "storm"),
        "snow-leopard-whiteout": ("snow-leopard", "snow"), "the-bushmaster-jungle-shadow": ("the-bushmaster", "leaves")}
FINISH = {"pearl": "pearl", "rainbow": "rainbow", "sakura": "sakura", "cards-of-old": "old", "prism": "prism", "etched": "etched", "frostglass": "ice",
          "ember": "ember", "aurora": "aurora", "molten-gold": "molten", "gilt": "gold", "galaxy-moonlit": "galaxy"}

out = {"version": 1, "_about": "2026-12-02 (package PERSONAL2): the cosmetics catalogue, built from docs/design/personal1-2026-12-02.json by "
       "tools/personal2_build_cosmetics_2026_12_02.py. Earned only: no price, no dismantling. glyph = placeholder until the art exists (artTodo).",
       "rarityOrder": src["rarityOrder"], "rarityIntroMap": src["rarityIntroMap"], "sourceKinds": src["sourceKinds"],
       "slots": src["slots"], "proposedSlots": src["proposedSlots"], "slotRules": src["slotRules"], "badgeSlots": src["badgeSlots"],
       "profileUnlocks": src["profileUnlocks"], "categories": {}}
packs = {k: v for k, v in src["packs"].items() if k not in ("poolIds",)}
out["packs"] = packs
for b in out["badgeSlots"]:
    if b["unlock"]["kind"] == "achievement": b["unlock"]["id"] = ach_id(b["unlock"]["achievement"])
for s in out["profileUnlocks"]["stats"]:
    u = s["unlock"]
    if u["kind"] == "achievement": u["id"] = ach_id(u["achievement"])
    if u["kind"] == "arena": u["rank"], u["map"] = "sapling", 10
for cat, c in src["categories"].items():
    items = []
    for it in c["items"]:
        it = dict(it); slug = it["id"].split(":", 1)[1]; s = dict(it["source"]); it["source"] = s
        m = re.search(r" \((S[0-3])\)$", it["name"])
        if m: it["name"], it["tier"] = it["name"][:m.start()], m.group(1)
        it["name"] = NAME.get(it["id"], it["name"])
        if s["kind"] == "achievement": s["achievement"] = ach_id(s.get("detail"))
        if s["kind"] == "level": s["level"] = 15
        g = GLYPH.get(cat, {}).get(slug) or (it["look"] if cat == "avatar" and len(it["look"]) <= 2 else None) or CAT_GLYPH[cat]
        it["glyph"] = g
        if cat in LEGACY_FIELD:
            it["legacy"] = LEGACY_ID[it["id"]] if it["id"] in LEGACY_ID else slug
        if cat == "name-effect": it["fx"] = NAME_FX[slug]
        if cat in ART_TODO and not it.get("exists"): it["artTodo"] = "PERSONAL6"
        if cat == "card-skin":
            it["card"], it["fx"] = SKIN[slug]
            if it.get("tier") == "S3": it["artTodo"] = "PERSONAL6"  # the frame strip; until it exists the S3 skin draws as S2
        if cat == "foil": it["finish"] = FINISH[slug]
        items.append(it)
    out["categories"][cat] = {"group": c["group"], "title": c["title"], "glyph": CAT_GLYPH[cat], "legacyField": LEGACY_FIELD.get(cat), "items": items}
json.dump(out, open(os.path.join(ROOT, "canonical/cosmetics.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
n = sum(len(c["items"]) for c in out["categories"].values())
print("canonical/cosmetics.json:", len(out["categories"]), "categories,", n, "items")
