# 2026-12-10 (package RD2): the Maps 11-20 card forms (read by tools/rd2/apply_2026_12_10.py). Level 1 = the printed card; Level 10 = every skill.
SWIFT = {"kind": "swift"}
POUNCE_FX = None
# --- Map 11 The Old Bramble
spec('glow-worm', {'attack': 3, 'health': 7, 'effects': {'illuminate': T}}, {'attack': 3, 'health': 8, 'effects': {'illuminate': T, 'strangle': 2}},
     'Its glow lures insects into sticky hanging threads: Illuminate first, Strangle (the snare) learnt; Web premieres on 18.')
spec('stoat-cutthroat', {'attack': 3, 'health': 11, 'effects': {'bleed': 1, 'pierce': 3}}, {'attack': 4, 'health': 14, 'effects': {'bleed': 2, 'pierce': 5}},
     'A neck bite through fur: Bleed and Pierce; Exploit premieres on 17, dropped (2 skills stay).')
# --- Map 12 Mangrove Shallows
spec('electric-ray', {'attack': 2, 'health': 7, 'effects': {'tide': T, 'electricity': 2, 'thorns': 1}}, {'attack': 3, 'health': 9, 'effects': {'tide': T, 'electricity': 3, 'thorns': 1}},
     'It shocks whatever touches it: Daunt (no SKDIST3 home, RD0-1) becomes Thorns.')
spec('ironclaw-fiddler', {'attack': 5, 'health': 16, 'effects': {'tide': T, 'crabClaws': T, 'armor': 1}}, {'attack': 7, 'health': 20, 'effects': {'tide': T, 'crabClaws': T, 'armor': 2}},
     'The one huge claw is club and shield: Intimidate (premieres on 19) becomes Armor.')
spec('leafy-sea-dragon', {'attack': 3, 'health': 10, 'effects': {'stealth': T}}, {'attack': 4, 'health': 12, 'effects': {'stealth': T, 'evasive': T}},
     'Drifts as a frond of weed: Stealth (camouflage) is the core, Evasive learnt; Invisible has no 0-40 home.')
spec('mangrove-monitor', {'attack': 3, 'health': 7, 'effects': {'armor': 2}}, {'attack': 3, 'health': 10, 'effects': {'armor': 3, 'poison': 1}},
     'Scaled hide and a mildly venomous bite: Armor first, Venomous learnt; its On Perish poison premieres on 34.')
spec('mangrove-mudskipper', {'attack': 2, 'health': 7, 'effects': {'tide': T, 'keenSense': T}}, {'attack': 2, 'health': 9, 'effects': {'tide': 2, 'keenSense': T, 'evasive': T}},
     'Periscope eyes on a fish that walks the mud: carries Map 12\'s premiere Keen Sense; Evasive learnt.')
# --- Map 13 The Sea Grotto
spec('flashlight-fish', {'attack': 3, 'health': 8, 'effects': {'tide': T, 'illuminate': T}}, {'attack': 3, 'health': 10, 'effects': {'tide': T, 'illuminate': T, 'evasive': T}},
     'Blinks its light off and darts away: Daunt (no SKDIST3 home) becomes Evasive.')
spec('pistol-shrimp', {'attack': 3, 'health': 9, 'effects': {'thorns': 1}}, {'attack': 4, 'health': 10, 'effects': {'thorns': 2, 'pounce': 2}},
     'Its claw snaps a shockwave at anything near its burrow: Daunt becomes Thorns, Pounce (the snap) learnt.')
spec('conger-eel', {'attack': 2, 'health': 6, 'effects': {'tide': T, 'bleed': 2, 'onDeathSpawn': {'defId': 'anadromous-fry', 'count': 1}}}, {'attack': 2, 'health': 6, 'effects': {'tide': T, 'bleed': 2, 'onDeathSpawn': {'defId': 'anadromous-fry', 'count': 1}}},
     'Congers spawn once and die: carries Map 13\'s premiere Spawn (On Perish: a Fry); Evasive dropped for it; its growth is the Fry\'s (it levels with the card), so the body stays 2/6.')
# --- Map 14 Coral Current
spec('coral-polyp-colony', {'attack': 0, 'health': 14, 'effects': {'tide': T, 'thorns': 1, 'regen': 1}}, {'attack': 0, 'health': 19, 'effects': {'tide': 3, 'thorns': 2, 'regen': 1}},
     'Stinging polyps that regrow broken branches: its On Ready Empower (premieres on 16) becomes Regenerate (at Level 1, the rule).')
# --- Map 15 The Open Blue
spec('cuttlefish-illusionist', {'attack': 3, 'health': 6, 'effects': {'tide': T, 'stealth': T}}, {'attack': 3, 'health': 9, 'effects': {'tide': 3, 'stealth': T, 'evasive': T}},
     'The colour-shifting illusionist: Daunt (no SKDIST3 home) becomes Stealth; Ink is not built yet; Evasive learnt.')
spec('mantis-shrimp', {'attack': 4, 'health': 12, 'effects': {'stunOnHit': 1, 'pierce': 3}}, {'attack': 5, 'health': 16, 'effects': {'stunOnHit': 1, 'pierce': 5, 'pounce': 2}},
     'Its club punch cracks shells and stuns: carries Map 15\'s premiere Stun (On Hit); Crab Claws (a crab\'s Special) dropped; Pounce learnt.')
# --- Map 16 The Long Grass
spec('border-collie', {'attack': 3, 'health': 13, 'effects': {'guardian': T, 'triggers': [{'on': 'onReady', 'do': 'buff', 'amount2': 1, 'who': 'ally', 'sub': 'adjacent'}]}},
     {'attack': 4, 'health': 17, 'effects': {'guardian': T, 'triggers': [{'on': 'onReady', 'do': 'buff', 'amount2': 1, 'who': 'ally', 'sub': 'adjacent'}]}},
     'The herding dog that keeps its flock: carries Map 16\'s premiere Empower (On Ready: an ally beside it +0/+1).')
# --- Map 17 Savanna Reaches
spec('pride-queen', {'attack': 3, 'health': 9, 'effects': {'leader': T, 'speed': SWIFT, 'swarm': T}}, {'attack': 4, 'health': 12, 'effects': {'leader': T, 'speed': SWIFT, 'swarm': T}},
     'The lioness hunts with her pride: Pack (premieres on 18) becomes Swarm.')
spec('spitting-cobra', {'attack': 4, 'health': 13, 'effects': {'snipe': 2, 'poison': 1}}, {'attack': 5, 'health': 16, 'effects': {'snipe': 3, 'poison': 1}},
     'Spits venom at the eyes from afar: Snipe and Venomous; Expose premieres on 20.')
spec('tallgrass-serval', {'attack': 3, 'health': 8, 'effects': {'pounce': 2, 'overwhelm': T}}, {'attack': 4, 'health': 11, 'effects': {'pounce': 3, 'overwhelm': T}},
     'The high leap onto prey in tall grass: Pounce and Stampede; Momentum premieres on 22, dropped.')
# --- Map 18 The Canopy
spec('glasswing-butterfly', {'attack': 3, 'health': 9, 'effects': {'stealth': T}}, {'attack': 3, 'health': 13, 'effects': {'evasive': T, 'stealth': T}},
     'Wings you see straight through: Stealth is the core, Evasive learnt; Ghost has no 0-40 home.')
spec('ironback-gorilla', {'attack': 5, 'health': 20, 'effects': {'triggers': [{'on': 'onAttacked', 'do': 'buff', 'amount2': 1, 'who': 'self'}]}},
     {'attack': 6, 'health': 25, 'effects': {'triggers': [{'on': 'onAttacked', 'do': 'buff', 'amount2': 1, 'who': 'self'}], 'sturdy': T}},
     'Toughens with every blow: On Struck Empower and Sturdy stay; Intimidate (the chest beat) premieres on 19, dropped.')
# --- Map 19 The Singing Dunes
spec('caustic-scorpion', {'attack': 4, 'health': 12, 'effects': {'poison': 1}}, {'attack': 4, 'health': 14, 'effects': {'pounce': 3, 'poison': 2}},
     'The sting: Venomous is the core (Pounce learnt) and replaces its On Perish poison (premieres on 34) and the retired Corrode / Daunt line.')
spec('dune-jackal', {'attack': 2, 'health': 5, 'effects': {'dry': T, 'speed': SWIFT, 'carrion': 1}}, {'attack': 2, 'health': 8, 'effects': {'dry': T, 'speed': SWIFT, 'carrion': 2}},
     'The golden jackal scavenges every kill: Expose (premieres on 20) becomes Carrion.')
spec('dust-devil-kestrel', {'attack': 4, 'health': 11, 'effects': {'flying': T, 'pounce': 2, 'illuminate': T}}, {'attack': 5, 'health': 16, 'effects': {'flying': T, 'pounce': 3, 'illuminate': T}},
     'Hovers and spots hidden voles: Expose (premieres on 20) becomes Illuminate.')
spec('roadrunner-courier', {'attack': 2, 'health': 7, 'effects': {'speed': SWIFT, 'triggers': [{'on': 'onSpawn', 'do': 'drawCard', 'count': 1}]}},
     {'attack': 2, 'health': 12, 'effects': {'speed': SWIFT, 'triggers': [{'on': 'onSpawn', 'do': 'drawCard', 'count': 1}]}},
     'The runner that brings the post: Expose (premieres on 20) becomes Swift.')
# --- Map 20 The Pale Desert
spec('pale-oryx', {'attack': 2, 'health': 10, 'effects': {'dry': T, 'pierce': 3, 'desperado': T}}, {'attack': 3, 'health': 14, 'effects': {'dry': T, 'pierce': 5, 'desperado': T}},
     'Cornered, it lowers its rapier horns: carries Map 20\'s premiere Rage (Desperado, at 25%); Pounce dropped for it.')
# --- new cards (2026-12-10, RD2): Level 1 / Level 10 forms, the card entries are appended to canonical/cards.json
spec('grass-tick', {'attack': 2, 'health': 8, 'effects': {'sap': 1}}, {'attack': 3, 'health': 10, 'effects': {'sap': 2, 'evasive': T}},
     'New card: Leech is the core, Evasive learnt; 3/8 rated strong (73.8% against 35-60%), printed 2/8.')
spec('burrowing-owl', {'attack': 3, 'health': 9, 'effects': {'flying': T, 'ambush': 1}}, {'attack': 4, 'health': 11, 'effects': {'flying': T, 'ambush': 2, 'diurnal': 1}},
     'New card: Flying and Ambush, Diurnal learnt.')
spec('sand-cat', {'attack': 4, 'health': 10, 'effects': {'trap': 2}}, {'attack': 5, 'health': 13, 'effects': {'trap': 3, 'nocturnal': 1}},
     'New card: Trap is the core, Nocturnal learnt.')
