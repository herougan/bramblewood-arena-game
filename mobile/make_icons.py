#!/usr/bin/env python3
"""The phone icons and start screens from the desktop icon (2026-12-31, package PLATFORM1). Run after a new electron/build/icon.png: python3 -I mobile/make_icons.py (needs Pillow)."""
import os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); GREEN = (0x2f, 0x4a, 0x2c, 255)
SHIELD = Image.open(os.path.join(HERE, "../electron/build/icon.png")).convert("RGBA").crop((50, 50, 974, 974))  # without its shadow's margin

def pic(size, share, back=None):
    im = Image.new("RGBA", (size, size), back or (0, 0, 0, 0)); n = round(size * share)
    im.alpha_composite(SHIELD.resize((n, n), Image.LANCZOS), ((size - n) // 2, (size - n) // 2)); return im

def save(im, rel):
    im.save(os.path.join(HERE, rel), optimize=True)

RES = "android/app/src/main/res/mipmap-%s/"
for name, dp in (("mdpi", 1), ("hdpi", 1.5), ("xhdpi", 2), ("xxhdpi", 3), ("xxxhdpi", 4)):
    for f in ("ic_launcher.png", "ic_launcher_round.png"): save(pic(round(48 * dp), .96), RES % name + f)
    save(pic(round(108 * dp), 64 / 108), RES % name + "ic_launcher_foreground.png")  # the launcher shows the middle 72 of 108 and may cut to 66
IOS = "ios/App/App/Assets.xcassets/"
save(pic(1024, .9, GREEN).convert("RGB"), IOS + "AppIcon.appiconset/AppIcon-512@2x.png")  # Apple takes no transparency
save(pic(2732, .2, GREEN).convert("RGB").quantize(64), IOS + "Splash.imageset/splash.png")
