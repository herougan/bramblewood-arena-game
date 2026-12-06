#!/usr/bin/env python3
"""ART25 (2026-12-06): import PixelLab Pro art (128x128, 2x2 sheet, background removal off) for the queue's cards.

Wrong-Way Salmon (owner 12-05 "redo"), the three SKDIST3 sea cards, the six BIOME2-C new cards, the tardigrade flag
(owner art flag 12-04, empty reason), and the four BIOME2-C backfill cards. Each picked cell (the 128 px cell) is
<src>/<card id>.png; CROP trims the model's own drawn frame (px per side) before the 128 px finish.
    python3 tools/art/art25_import_2026_12_06.py --src <dir> [card ids]
"""
import argparse, base64, os, sys, json
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'art'))
import art2_import_2026_10_29 as a2  # noqa: E402
import art7_import_2026_11_03 as a7  # noqa: E402

PREFIX = 'Pokemon-style pixel art card illustration, clean dark outlines, rich readable palette, one bright accent, '
SUFFIX = ', a full scenic background filling the whole frame, no text'
NAT = 'natural animal anatomy, not anthropomorphic, '
# id: (variant A top-left / B top-right / C bottom-left / D bottom-right, crop px per side, description sent after PREFIX)
PICKS = {
 'wrong-way-salmon': ('A', 0, NAT + 'no fins used as hands, anatomically correct Atlantic salmon: streamlined fish body, no legs, paired pectoral and pelvic fins, one dorsal fin, forked tail fin, silver sides with a pink flush, a determined lone salmon swimming downstream with the current, nose pointing down-river, while a whole school of salmon leaps and swims the opposite way up a rocky river behind it, a small waterfall and mossy banks'),
 'collector-urchin': ('B', 0, 'full-body character in a small scene, centred, slight low angle: a round purple sea urchin in a sunlit rock pool wearing a flat grey pebble like a hat with a small white clam shell perched on top, tube feet holding the hats on, ' + NAT + 'anatomically correct sea urchin: round shell with radial spines, no eyes, tube feet between the spines. Background: shallow tide pool with sand, seaweed and bright water'),
 'shingle-urchin': ('B', 0, 'full-body character in a small scene, centred, slight low angle: a dark flat-topped sea urchin clamped to a wave-battered black rock, its short flat spines tiled like roof shingles, foam sliding off, ' + NAT + 'anatomically correct sea urchin: low rounded shell, flat blunt spines in tiled rows. Background: rocky shore at high surf with spray and a pale sky'),
 'royal-flush-sea-slug': ('B', 3, 'full-body character in a small scene, centred, slight low angle: a small translucent sea slug with a pale shell on its back flapping five frilled side lobes like wings, a tiny fan of five playing cards floating beside it, ' + NAT + 'anatomically correct sea slug: soft elongated body, two head lobes, wavy lobes along the sides, small shell on the back. Background: shallow sandy seabed with eelgrass and glittering water'),
 'entoniscid-isopod': ('A', 0, 'full-body character in a small scene, centred, slight low angle: a cute pale cream entoniscid isopod shaped like a small ridged bean with tiny dark eyes, peeking out of the cracked shell of a green shore crab on wet rock, a few bubbles around it, sea grotto background with electric-blue light rising from an underwater entrance and sea fans on the walls, one bright cream accent. ' + NAT + 'no hands, anatomically correct isopod: a flat body of seven plates, seven pairs of tiny legs, two short antennae, no wings'),
 'salp': ('A', 0, 'full-body character in a small scene, centred, slight low angle: a cute clear barrel-shaped salp with a faint pink gut spot, linked end to end with five more salps in one long glassy chain drifting through open blue water, plankton specks and soft sunbeams from above, open ocean background with deep blue fading to light, one bright pale-pink accent. ' + NAT + 'no hands, anatomically correct salp: a transparent barrel open at both ends, thin hoop-like muscle bands, no eyes, no limbs'),
 'myxozoan': ('A', 8, 'full-body character in a small scene, centred, slight low angle: a cute pearly myxozoan spore drawn large, a round capsule with two small coiled threads inside, floating above the gill of a young silver trout that swims in a small circle, clear river background with sun-dappled green water and pebbles, one bright coral accent. Natural microscopic anatomy, not anthropomorphic, no hands, anatomically correct myxospore: two shell halves meeting at a seam, two small capsules with coiled threads, no eyes, no limbs'),
 'polypodium-hydriforme': ('D', 4, 'full-body character in a small scene, centred, slight low angle: a cute pale lilac polypodium with a soft round body and a frilly crown of short tentacles, bursting out of one golden-orange sturgeon egg in a clutch of eggs on a river gravel bed, river background with brown-green water, a dark sturgeon shape far behind and soft afternoon light, one bright orange accent. ' + NAT + 'no hands, anatomically correct cnidarian: a soft sac-like body, a ring of tentacles around one mouth, no eyes, no limbs'),
 'dendrogaster': ('A', 0, 'full-body character in a small scene, centred, slight low angle: a cute pale orange dendrogaster, a soft branching sac with many short finger-like lobes, nestled inside the opened arm of a pink-orange starfish like a small bouquet, sea grotto background with electric-blue light and sea fans on the rock walls, one bright orange accent. ' + NAT + 'no hands, anatomically correct parasitic barnacle: a soft branching sac with no shell, one small opening, no limbs'),
 'tardigrade': ('B', 0, 'full-body character in a small scene, centred, slight low angle: a plump tan-brown tardigrade water bear with a smooth segmented barrel body and a small blunt snout with a tiny round mouth, no face expression, walking on moss, a single bright water droplet beside it, ' + NAT + 'no hands, anatomically correct tardigrade: one plump segmented body, exactly four pairs of short stubby legs (eight legs) each ending in tiny claws, the rear pair at the back, no wings. Background: close-up of a green moss forest floor with soft light'),
 'himalayan-jumping-spider': ('A', 0, 'full-body character in a small scene, centred, slight low angle: ' + 'a cute small black-and-brown Himalayan jumping spider with big round forward-facing eyes, two huge central eyes and six smaller eyes, mid-leap across a gap between two snowy rocks, a silk thread trailing behind, ' + NAT + 'no hands, anatomically correct spider: exactly two body segments, a head-chest segment and a round abdomen, eight legs all attached to the front segment, two small pedipalps near the face, high snowy mountain summit background with thin air and pale blue sky, one bright cyan accent'),
 'banana-slug': ('D', 1, 'full-body character in a small scene, centred, slight low angle: ' + 'a cute fat bright banana-yellow banana slug with dark brown spots, two long upper eye stalks and two short lower feelers, gliding over a mossy fallen log with a glossy slime trail behind it, ' + NAT + 'no hands, anatomically correct slug: one long soft legless body, no shell, a small breathing pore on the right side of the mantle, redwood forest background with ferns, mist and green light shafts, one bright yellow accent'),
 'roosevelt-elk': ('A', 1, 'full-body character in a small scene, centred, slight low angle: ' + 'a cute massive Roosevelt elk bull with a dark brown neck mane, tan flanks and a wide crown of antlers, standing in a stream of a misty old redwood grove, mouth slightly open as it bugles, a ferny forest floor, ' + NAT + 'no hands, anatomically correct elk: four sturdy legs with split hooves, a heavy body, a short tail, one pair of branching antlers, towering redwood trunks and soft green light shafts behind, one bright amber accent'),
 'snowcock': ('A', 1, 'full-body character in a small scene, centred, slight low angle: ' + 'a cute plump grey-brown Himalayan snowcock with a white throat, a chestnut-striped neck and a pale belly, calling loudly with its beak open on a rocky ledge, two chicks behind it, ' + NAT + 'no hands, anatomically correct partridge-like bird: two strong legs, two folded wings, one short beak, a short rounded tail, high snowy mountain summit background with thin air, pale blue sky and drifting snow, one bright orange-red accent'),
}
REASONS = {'wrong-way-salmon': 'owner 12-05 redo', 'tardigrade': 'owner art flag 12-04 (no reason given); old art: sad human-like face, tick-like look'}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--src', required=True); ap.add_argument('ids', nargs='*'); a = ap.parse_args()
    cards = os.path.join(ROOT, 'canonical', 'cards.json'); text = open(cards, encoding='utf-8').read()
    import art25_prompts_redo as R  # item 6: the NAME1 / CARDVET redo cards, one pre-trimmed 128 px cell each
    FULL = dict(R.REDO); FULL['mudpuppy'] = R.MUDPUPPY
    for cid in (a.ids or list(PICKS)):
        if cid in FULL:
            v, p = FULL[cid]; crop = 0
            if cid != 'mudpuppy': p = PREFIX + p + SUFFIX
            im = Image.open(os.path.join(a.src, cid + '.png')).convert('RGB'); img = a7.finish(im)
            path = os.path.join(ROOT, 'art', 'cards', cid + '.png'); img.save(path, optimize=True)
            open(os.path.join(ROOT, 'art', 'cards', cid + '.prompt.txt'), 'w').write('# ART25 2026-12-06, PixelLab Create image (Pro, 128x128, 2x2, background removal off), variant %s picked (1 run of 4); description sent:\n%s\n' % (v, p))
            assert a2.may_replace(text, cid, force=True)
            text = a2.set_art(text, cid, 'data:image/png;base64,' + base64.b64encode(open(path, 'rb').read()).decode('ascii')); print('art:', cid, img.size); continue
        v, crop, p = PICKS[cid][:3]
        assert a2.may_replace(text, cid, force=True)  # new cards have no art; the two redo cards carry the owner's reason above
        im = Image.open(os.path.join(a.src, cid + '.png')).convert('RGB')
        if crop: im = im.crop((crop, crop, 128 - crop, 128 - crop))  # trim the frame the model drew, then nearest back to 128
        img = a7.finish(im)
        path = os.path.join(ROOT, 'art', 'cards', cid + '.png'); img.save(path, optimize=True)
        open(os.path.join(ROOT, 'art', 'cards', cid + '.prompt.txt'), 'w').write(
            '# ART25 2026-12-06, PixelLab Create image (Pro, 128x128, 2x2, background removal off), variant %s picked (1 run of 4); description sent:\n%s%s%s\n%s' % (v, PREFIX, p, SUFFIX, ('# reason: %s\n' % REASONS[cid]) if cid in REASONS else ''))
        uri = 'data:image/png;base64,' + base64.b64encode(open(path, 'rb').read()).decode('ascii')
        text = a2.set_art(text, cid, uri); print('art:', cid, img.size)
    open(cards, 'w', encoding='utf-8').write(text)

if __name__ == '__main__':
    main()
