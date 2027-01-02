# 2027-01-02 (FRIENDUI1): the film of the stickers, from the built game: python3 docs/design/friendui1/film.py OUT.webp (frames by film.js)
import glob, sys
from PIL import Image
f = [Image.open(x).convert('RGB') for x in sorted(glob.glob('/tmp/fu1/film-*.png'))]
f[0].save(sys.argv[1], save_all=True, append_images=f[1:], duration=120, loop=0, quality=70)
