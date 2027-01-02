BramblewoodPuzzle.setData({"v":1,"world":1,"kinds":{"look":{"name":"ui.pz-kind-look","how":"ui.pz-how-look","icon":"🔍","content":"art (the map picture), glints [{x, y} in % of the map canvas, card (portrait sprite) or label (TX key) + icon, decoy}]"},"who":{"name":"ui.pz-kind-who","how":"ui.pz-how-who","icon":"🦉","content":"answer, clues (in order), crop {x, y, zoom} of the answer's portrait, names (shown order), mimic (a second lens)"},"paths":{"name":"ui.pz-kind-paths","how":"ui.pz-how-paths","icon":"🧩","content":"skin, w, h, tiles (start; letter + quarter turns: I L T X B O # S G), solution [row, col, turns], par (taps to the solution)"},"next":{"name":"ui.pz-kind-next","how":"ui.pz-how-next","icon":"🔮","content":"board {round, A, B: [{id, slot, hp, wait, st}], plays, hq, event}, ask {type units / number / one, side, what, choices}"},"drill":{"name":"ui.pz-kind-drill","how":"ui.pz-how-drill","icon":"🎖️","content":"foe (a fight of the map: its name, deck, leader, bramble, read from the map data), fields (that fight's), deck (the set deck), level (ref: the road's reference level), cpu, seed, byRound, keep"}},"puzzles":[{"id":"w1-mf-look","map":1,"mapId":"mf","side":false,"kind":"look","after":"1-1","teaches":["thorns","inspiring"],"reward":null,"rewardRarity":null,"title":"ui.pz-mf-look","line":"ui.pz-mf-look-q","tip":"ui.pz-mf-look-tip","content":{"art":"art/maps/mf.png","glints":[{"x":8,"y":14,"card":"hedgerow-shrew"},{"x":56,"y":12,"card":"cricket-drummer"},{"x":24,"y":92,"card":"slow-worm"}],"tipFirst":true}},{"id":"w1-mb-paths","map":2,"mapId":"mb","side":false,"kind":"paths","after":"2-1","teaches":["tide"],"reward":"minnow-skitter","rewardRarity":"common","title":"ui.pz-mb-paths","line":"ui.pz-mb-paths-q","tip":"ui.pz-mb-paths-tip","content":{"skin":"water","w":4,"h":4,"tiles":["I0 S0 L0 #0","I0 I0 I2 L2","L1 T0 L2 L2","G0 L3 L3 G0"],"solution":[[1,1,0],[2,0,1],[2,1,1],[2,2,1],[2,3,2],[3,1,0],[3,2,3]],"par":5,"seed":3912353570}},{"id":"w1-mq-who","map":3,"mapId":"mq","side":false,"kind":"who","after":"1-A-2","teaches":["nursing"],"reward":"abbey-goose","rewardRarity":"uncommon","title":"ui.pz-mq-who","line":"ui.pz-mq-who-q","tip":"ui.pz-mq-who-tip","content":{"answer":"abbey-goose","clues":["closeup","words","skills"],"crop":{"x":55,"y":30,"zoom":320},"names":["puddle-skimmer","old-shell","red-backed-salamander","abbey-goose"]}},{"id":"w1-mp-next","map":4,"mapId":"mp","side":false,"kind":"next","after":"2-A-3","teaches":["wet","thunderstorm"],"reward":"puddle-hopper","rewardRarity":"common","title":"ui.pz-mp-next","line":"ui.pz-mp-next-q","tip":"ui.pz-mp-next-tip","content":{"board":{"round":2,"A":[{"id":"duck-paddler","slot":0,"wait":2},{"id":"river-dolphin","slot":1,"wait":2}],"B":[{"id":"raft-spider","slot":0,"st":{"water":1}},{"id":"lotus-frog","slot":1,"st":{"water":1}},{"id":"river-dolphin","slot":-1,"st":{"water":1}},{"id":"beaver-builder","slot":2},{"id":"muskrat-reedgatherer","slot":3,"st":{"water":1}}],"event":{"kind":"lightning","side":"B","slot":0,"field":"thunderstorm"}},"ask":{"type":"units","side":"B","what":"damaged"}}},{"id":"w1-mc-look","map":5,"mapId":"mc","side":false,"kind":"look","after":"3-1","teaches":["flying"],"reward":"fulmar-spitter","rewardRarity":"uncommon","title":"ui.pz-mc-look","line":"ui.pz-mc-look-q","tip":"ui.pz-mc-look-tip","content":{"art":"art/maps/mc.png","glints":[{"x":22,"y":38,"label":"ui.pz-thing-egg","icon":"🥚"},{"x":55,"y":90,"label":"ui.pz-thing-egg","icon":"🥚"},{"x":92,"y":32,"label":"ui.pz-thing-egg","icon":"🥚"}]}},{"id":"w1-mw-drill","map":6,"mapId":"mw","side":false,"kind":"drill","after":"5-2","teaches":["ambush","gatorChannels"],"reward":"adder-ambusher","rewardRarity":"rare","title":"ui.pz-mw-drill","line":"ui.pz-mw-drill-q","tip":"ui.pz-mw-drill-tip","content":{"foe":"5-5","fields":["gatorChannels","tide"],"deck":{"mudpuppy":4,"marsh-mallow-hare":4,"raft-spider":4,"fire-ant-raft":4,"planarian-splitter":4},"level":"ref","cpu":1,"seed":12536,"byRound":8,"keep":"mudpuppy"}},{"id":"w1-m8-look","map":7,"mapId":"m8","side":false,"kind":"look","after":"6-1","teaches":["nocturnal"],"reward":"willow-o-wisp","rewardRarity":"uncommon","title":"ui.pz-m8-look","line":"ui.pz-m8-look-q","tip":"ui.pz-m8-look-tip","content":{"art":"art/maps/m8.png","glints":[{"x":10,"y":14,"label":"ui.pz-thing-firefly","icon":"✨"},{"x":90,"y":50,"label":"ui.pz-thing-firefly","icon":"✨"},{"x":20,"y":56,"label":"ui.pz-thing-firefly","icon":"✨"},{"x":64,"y":52,"label":"ui.pz-thing-coldlight","icon":"🟢","decoy":true}]}},{"id":"w1-mu-who","map":8,"mapId":"mu","side":false,"kind":"who","after":"7-1","teaches":["bleed","poison"],"reward":"bloodworm","rewardRarity":"common","title":"ui.pz-mu-who","line":"ui.pz-mu-who-q","tip":"ui.pz-mu-who-tip","content":{"answer":"bloodworm","clues":["closeup","words","skills"],"crop":{"x":28,"y":33,"zoom":350},"names":["fungus-gnat-cloud","baby-horned-capybara","bloodworm","bog-behemoth"]}},{"id":"w1-m4-paths","map":9,"mapId":"m4","side":false,"kind":"paths","after":"8-1","teaches":["illuminate"],"reward":"lantern-spark-fly","rewardRarity":"uncommon","title":"ui.pz-m4-paths","line":"ui.pz-m4-paths-q","tip":"ui.pz-m4-paths-tip","content":{"skin":"light","w":5,"h":5,"tiles":["S0 I1 L3 I0 I2","I3 I2 L0 L1 L1","L0 L1 I2 L3 L0","I3 L1 I2 I2 L1","L2 #0 #0 L2 G0"],"solution":[[1,0,0],[2,0,0],[2,1,2],[3,1,0],[3,2,1],[3,3,1],[3,4,2]],"par":8,"seed":3444352928}},{"id":"w1-mh-drill","map":10,"mapId":"mh","side":false,"kind":"drill","after":"12-1","teaches":["stealth","graspingBriars"],"reward":"smuggler-slingrat","rewardRarity":"uncommon","title":"ui.pz-mh-drill","line":"ui.pz-mh-drill-q","tip":"ui.pz-mh-drill-tip","content":{"foe":"12-6","fields":["graspingBriars"],"deck":{"cunning-vixen":4,"roe-deer":4,"fawn-scout":3,"field-crow":4,"terrier-pup":5},"level":"ref","cpu":1,"seed":69569,"byRound":8,"keep":"fawn-scout"}},{"id":"w1-mtg-next","map":11,"mapId":"mtg","side":false,"kind":"next","after":"25-3","teaches":["twinStrike","arrow"],"reward":"gatling-hog","rewardRarity":"rare","title":"ui.pz-mtg-next","line":"ui.pz-mtg-next-q","tip":"ui.pz-mtg-next-tip","content":{"board":{"round":2,"A":[{"id":"gatling-hog","slot":0,"wait":0}],"B":[{"id":"cottontail","slot":0,"wait":1}]},"ask":{"type":"number","side":"B","what":"brambleLoss","choices":[0,1,2,3,5]}}},{"id":"w1-mr-look","map":12,"mapId":"mr","side":false,"kind":"look","after":"13-1","teaches":["taunt","armor"],"reward":"hedge-weasel","rewardRarity":"uncommon","title":"ui.pz-mr-look","line":"ui.pz-mr-look-q","tip":"ui.pz-mr-look-tip","content":{"art":"art/maps/mr.png","glints":[{"x":8,"y":14,"card":"green-shield-bug"},{"x":34,"y":12,"card":"banana-slug"},{"x":76,"y":90,"card":"water-shrew"},{"x":92,"y":76,"card":"amber-cicada"}]}},{"id":"w1-mk-who","map":13,"mapId":"mk","side":false,"kind":"who","after":"9-1","teaches":["stealth"],"reward":"reed-dart-bittern","rewardRarity":"uncommon","title":"ui.pz-mk-who","line":"ui.pz-mk-who-q","tip":"ui.pz-mk-who-tip","content":{"answer":"reed-dart-bittern","clues":["closeup","words","skills"],"crop":{"x":52,"y":45,"zoom":450},"names":["jay-pilferer","mangrove-kingfisher","reed-dart-bittern","anhinga-spearbird"]}},{"id":"w1-m2-paths","map":14,"mapId":"m2","side":false,"kind":"paths","after":"4-1","teaches":["ink","wave"],"reward":"pufferfish-bulwark","rewardRarity":"common","title":"ui.pz-m2-paths","line":"ui.pz-m2-paths-q","tip":"ui.pz-m2-paths-tip","content":{"skin":"water","w":5,"h":5,"tiles":["#0 I1 #0 T3 G2","L0 L1 L3 L2 L1","S3 T1 L0 L2 L3","I3 L3 I1 I3 L2","#0 L3 T1 I0 G0"],"solution":[[1,1,1],[1,2,2],[1,3,1],[1,4,3],[2,1,1],[2,2,0],[2,3,3],[3,1,0],[3,2,1],[3,3,1],[3,4,2]],"par":10,"seed":1226055952}},{"id":"w1-m7-drill","map":15,"mapId":"m7","side":false,"kind":"drill","after":"10-1","teaches":["awash","evasive"],"reward":"colossal-squid","rewardRarity":"veryrare","title":"ui.pz-m7-drill","line":"ui.pz-m7-drill-q","tip":"ui.pz-m7-drill-tip","content":{"foe":"10-9","fields":["awash","tide"],"deck":{"dolphin-knight":2,"sea-turtle-elder":3,"giant-clam":3,"tidefolk-harpooner":3,"conch-crawler":3,"crown-of-thorns-star":3,"riptide-eel":3},"level":"ref","cpu":2,"seed":94936,"byRound":10,"keep":"sea-turtle-elder"}},{"id":"w1-ml-next","map":16,"mapId":"ml","side":false,"kind":"next","after":"15-1","teaches":["thorns","recoil"],"reward":"quill-thorn-boar","rewardRarity":"rare","title":"ui.pz-ml-next","line":"ui.pz-ml-next-q","tip":"ui.pz-ml-next-tip","content":{"board":{"round":2,"A":[{"id":"quill-thorn-boar","slot":0,"wait":0,"hp":7}],"B":[{"id":"hedgehog-scout","slot":0,"wait":0,"hp":9}]},"ask":{"type":"one","what":"moreHealth","choices":["A:0","B:0","tie"]}}},{"id":"w1-m5-who","map":17,"mapId":"m5","side":false,"kind":"who","after":"14-1","teaches":["evasive"],"reward":"springbok-pronker","rewardRarity":"common","title":"ui.pz-m5-who","line":"ui.pz-m5-who-q","tip":"ui.pz-m5-who-tip","content":{"answer":"springbok-pronker","clues":["closeup","words","skills"],"crop":{"x":40,"y":17,"zoom":450},"names":["springbok-pronker","roe-deer","pronghorn-racer","fawn-scout"]}},{"id":"w1-my-look","map":18,"mapId":"my","side":false,"kind":"look","after":"14-A-1","teaches":["pickpocket"],"reward":"raccoon-burglar","rewardRarity":"uncommon","title":"ui.pz-my-look","line":"ui.pz-my-look-q","tip":"ui.pz-my-look-tip","content":{"art":"art/maps/my.png","glints":[{"x":8,"y":10,"label":"ui.pz-thing-key","icon":"🔑"},{"x":76,"y":10,"label":"ui.pz-thing-ring","icon":"💍"},{"x":90,"y":48,"label":"ui.pz-thing-coin","icon":"🪙"},{"x":40,"y":56,"label":"ui.pz-thing-watch","icon":"⌚"}]}},{"id":"w1-md-paths","map":19,"mapId":"md","side":false,"kind":"paths","after":"18-1","teaches":["dry"],"reward":"barking-gecko-elder","rewardRarity":"uncommon","title":"ui.pz-md-paths","line":"ui.pz-md-paths-q","tip":"ui.pz-md-paths-tip","content":{"skin":"water","w":5,"h":5,"tiles":["#0 #0 S0 I0 I0","#0 I2 I0 L3 L1","I0 L2 I1 L3 I1","L1 I3 T0 L3 L3","G0 I0 L0 L0 G0"],"solution":[[1,2,0],[2,2,0],[3,0,1],[3,1,1],[3,2,1],[3,3,1],[3,4,2],[4,2,0],[4,3,3]],"par":10,"seed":1427612305}},{"id":"w1-mpd-drill","map":20,"mapId":"mpd","side":false,"kind":"drill","after":"18-A-2","teaches":["mirage","rage"],"reward":"shimmerwing-stag","rewardRarity":"veryrare","title":"ui.pz-mpd-drill","line":"ui.pz-mpd-drill-q","tip":"ui.pz-mpd-drill-tip","content":{"foe":"18-A-6","fields":["heatwave2","mirage"],"deck":{"dromedary":3,"fennec-fox":3,"pale-oryx":3,"horned-lizard":3,"barrel-cactus":2,"dune-jackal":3,"roadrunner-courier":3},"level":"ref","cpu":2,"seed":92827,"byRound":10,"keep":"fennec-fox"}},{"id":"w1-mpd-look","map":20,"mapId":"mpd","side":false,"kind":"look","after":"18-A-2","teaches":["mirage"],"reward":"rabid-jackal","rewardRarity":"uncommon","title":"ui.pz-mpd-look","line":"ui.pz-mpd-look-q","tip":"ui.pz-mpd-look-tip","content":{"art":"art/maps/mpd.png","glints":[{"x":18,"y":40,"label":"ui.pz-thing-bone","icon":"🦴"},{"x":70,"y":30,"label":"ui.pz-thing-bone","icon":"🦴"},{"x":92,"y":88,"label":"ui.pz-thing-bone","icon":"🦴"},{"x":24,"y":80,"label":"ui.pz-thing-bone","icon":"🦴"},{"x":68,"y":72,"label":"ui.pz-thing-bone","icon":"🦴"},{"x":38,"y":76,"label":"ui.pz-thing-mirage","icon":"🦴","decoy":true},{"x":72,"y":8,"label":"ui.pz-thing-mirage","icon":"🦴","decoy":true}]}},{"id":"w1-mt-next","map":21,"mapId":"mt","side":false,"kind":"next","after":"16-5","teaches":["ambush","pack"],"reward":"bramblewood-lynx","rewardRarity":"rare","title":"ui.pz-mt-next","line":"ui.pz-mt-next-q","tip":"ui.pz-mt-next-tip","content":{"board":{"round":2,"A":[{"id":"woodland-caribou","slot":0,"wait":0},{"id":"burrowing-owl","slot":1,"wait":0}],"B":[{"id":"timber-wolf-pack","slot":0,"wait":0,"hp":5}],"plays":{"B":[{"id":"timber-wolf-pack","slot":1}]}},"ask":{"type":"units","side":"B","what":"standing"}}},{"id":"w1-mn-look","map":21,"mapId":"mn","side":true,"kind":"look","after":"8-A-1","teaches":["illuminate"],"reward":"golden-magpie","rewardRarity":"uncommon","title":"ui.pz-mn-look","line":"ui.pz-mn-look-q","tip":"ui.pz-mn-look-tip","content":{"art":"art/maps/m4.png","glints":[{"x":8,"y":86,"label":"ui.pz-thing-coin","icon":"🪙"},{"x":36,"y":90,"label":"ui.pz-thing-ring","icon":"💍"},{"x":56,"y":10,"label":"ui.pz-thing-gem","icon":"💎"},{"x":90,"y":18,"label":"ui.pz-thing-key","icon":"🔑"},{"x":60,"y":74,"label":"ui.pz-thing-puddle","icon":"💧","decoy":true}]}},{"id":"w1-mfs-look","map":22,"mapId":"mfs","side":false,"kind":"look","after":"61-1","teaches":["frostbite","hibernate"],"reward":"frost-hare-sprinter","rewardRarity":"common","title":"ui.pz-mfs-look","line":"ui.pz-mfs-look-q","tip":"ui.pz-mfs-look-tip","content":{"art":"art/maps/mfs.png","glints":[{"x":90,"y":92,"label":"ui.pz-thing-fish","icon":"🐟"},{"x":8,"y":90,"label":"ui.pz-thing-feather","icon":"🪶"},{"x":88,"y":12,"label":"ui.pz-thing-shell","icon":"🐚"},{"x":12,"y":12,"label":"ui.pz-thing-mitten","icon":"🧤"},{"x":52,"y":68,"label":"ui.pz-thing-icesun","icon":"✨","decoy":true}]}},{"id":"w1-mtp-paths","map":23,"mapId":"mtp","side":false,"kind":"paths","after":"62-1","teaches":["tide","regen"],"reward":"polypodium-hydriforme","rewardRarity":"uncommon","title":"ui.pz-mtp-paths","line":"ui.pz-mtp-paths-q","tip":"ui.pz-mtp-paths-tip","content":{"skin":"water","w":6,"h":6,"tiles":["S0 I2 I0 L0 T0 G2","T3 L3 L2 T3 L2 L2","L1 B0 I3 I3 B0 L2","#0 T1 L1 L0 L1 I2","#0 I0 L3 L3 I0 I0","L3 G0 I3 L2 #0 G0"],"solution":[[1,0,3],[1,1,2],[1,4,1],[1,5,3],[2,0,0],[2,2,1],[2,3,1],[2,5,2],[3,1,3],[3,2,2],[3,3,1],[3,4,3],[3,5,0],[4,1,0],[4,2,0],[4,3,3],[4,5,0]],"par":17,"seed":3752795230}},{"id":"w1-mv-who","map":24,"mapId":"mv","side":false,"kind":"who","after":"11-A-1","teaches":["flying"],"reward":"pelican-diver","rewardRarity":"uncommon","title":"ui.pz-mv-who","line":"ui.pz-mv-who-q","tip":"ui.pz-mv-who-tip","content":{"answer":"pelican-diver","clues":["closeup","words","skills"],"crop":{"x":62,"y":78,"zoom":550},"names":["pelican-diver","gale-swift","owl-fletcher","jay-pilferer","anvil-thrush","pinecone-crossbill"]}},{"id":"w1-msr-drill","map":25,"mapId":"msr","side":false,"kind":"drill","after":"63-1","teaches":["oceanSwell","momentum"],"reward":null,"rewardRarity":null,"title":"ui.pz-msr-drill","line":"ui.pz-msr-drill-q","tip":"ui.pz-msr-drill-tip","content":{"foe":"63-7","fields":["thunderstorm","oceanSwell","windy"],"deck":{"great-barracuda":2,"coral-reef-shark":3,"hammerhead-shark":2,"reef-manta-glider":3,"humpback-elder":2,"sea-turtle-elder":3,"electric-ray":3,"narwhal-lancer":2},"level":"ref","cpu":2,"seed":3910,"byRound":9,"keep":"humpback-elder"}},{"id":"w1-mcq-paths","map":26,"mapId":"mcq","side":false,"kind":"paths","after":"64-1","teaches":["quarrying"],"reward":"tunnel-wyrm","rewardRarity":"uncommon","title":"ui.pz-mcq-paths","line":"ui.pz-mcq-paths-q","tip":"ui.pz-mcq-paths-tip","content":{"skin":"rails","w":6,"h":6,"tiles":["I2 S0 I3 I1 S0 L1","L3 L2 #0 I3 I2 I2","I2 L0 I1 L1 O3 L0","L2 B0 L3 L1 L3 #0","I1 I2 L2 O2 L2 L0","#0 G0 I2 L1 G0 I3"],"solution":[[1,0,1],[1,1,3],[1,4,0],[2,0,0],[2,1,1],[2,2,1],[2,3,2],[2,4,0],[3,0,0],[3,2,2],[3,3,0],[3,4,3],[4,1,0],[4,2,0],[4,3,3],[4,4,2]],"par":17,"seed":2232309791}},{"id":"w1-mbs-next","map":27,"mapId":"mbs","side":false,"kind":"next","after":"65-2","teaches":["puncture","embolden"],"reward":"meerkat-sentry","rewardRarity":"common","title":"ui.pz-mbs-next","line":"ui.pz-mbs-next-q","tip":"ui.pz-mbs-next-tip","content":{"board":{"round":2,"A":[{"id":"woodpecker-sapper","slot":0,"wait":0},{"id":"golden-pheasant","slot":1,"wait":0}],"B":[{"id":"goose-sentry","slot":0,"wait":1}],"hq":{"B":{"shield":1}}},"ask":{"type":"number","side":"B","what":"brambleLoss","choices":[0,1,2,3,4]}}},{"id":"w1-mpc-look","map":28,"mapId":"mpc","side":false,"kind":"look","after":"66-1","teaches":["mountainClimber"],"reward":"monitor-rambler","rewardRarity":"uncommon","title":"ui.pz-mpc-look","line":"ui.pz-mpc-look-q","tip":"ui.pz-mpc-look-tip","content":{"art":"art/maps/mpc.png","glints":[{"x":8,"y":12,"card":"horned-lizard"},{"x":92,"y":40,"card":"frillneck-duelist"},{"x":22,"y":72,"card":"collared-lizard-firekeeper"},{"x":88,"y":80,"card":"chuckwalla-waterbearer"},{"x":30,"y":12,"label":"ui.pz-thing-hat","icon":"👒"}]}},{"id":"w1-mdv-drill","map":29,"mapId":"mdv","side":false,"kind":"drill","after":"67-3","teaches":["injured","wither"],"reward":"brimstone-hound","rewardRarity":"uncommon","title":"ui.pz-mdv-drill","line":"ui.pz-mdv-drill-q","tip":"ui.pz-mdv-drill-tip","content":{"foe":"67-6","fields":["sandstorm","mirage"],"deck":{"ravenous-wolverine":3,"ember-jackal":3,"bramblewood-macaque":3,"quill-volley":3,"porcupine-roller":2,"thorny-devil":3,"tarantula-hawk":3},"level":"ref","cpu":2,"seed":89985,"byRound":9,"keep":"ember-jackal"}},{"id":"w1-mtr-who","map":30,"mapId":"mtr","side":false,"kind":"who","after":"68-1","teaches":["regen"],"reward":"bog-lungfish","rewardRarity":"common","title":"ui.pz-mtr-who","line":"ui.pz-mtr-who-q","tip":"ui.pz-mtr-who-tip","content":{"answer":"bog-lungfish","clues":["closeup","words","skills"],"crop":{"x":45,"y":60,"zoom":500},"names":["greenland-shark","electric-catfish","mangrove-mudskipper","hammerhead-shark","bog-lungfish","lionfish"]}},{"id":"w1-mbc-look","map":31,"mapId":"mbc","side":false,"kind":"look","after":"69-1","teaches":["excavate"],"reward":"nautilus-drifter","rewardRarity":"veryrare","title":"ui.pz-mbc-look","line":"ui.pz-mbc-look-q","tip":"ui.pz-mbc-look-tip","content":{"art":"art/maps/mbc.png","glints":[{"x":8,"y":12,"card":"trilobite-fossil"},{"x":72,"y":20,"card":"ammonite-fossil"},{"x":60,"y":50,"card":"raptor-fossil"},{"x":92,"y":56,"card":"sabretooth-fossil"},{"x":50,"y":92,"card":"nautilus-drifter","alive":true}]}},{"id":"w1-mrf-drill","map":32,"mapId":"mrf","side":false,"kind":"drill","after":"27-4","teaches":["bulwark","fortify","counterattack"],"reward":"feral-tuskboar","rewardRarity":"rare","title":"ui.pz-mrf-drill","line":"ui.pz-mrf-drill-q","tip":"ui.pz-mrf-drill-tip","content":{"foe":"27-7","fields":["fog","windy","longNight"],"deck":{"moat-snapper":3,"turtle-bastion":2,"great-gate":2,"shieldbearer-hound":3,"thornwood-palisade":3,"war-hound":2,"kamchatka-bear":2,"otter-riverguard":3},"level":"ref","cpu":2,"seed":86627,"byRound":9,"keep":"great-gate"}},{"id":"w1-mkf-who","map":33,"mapId":"mkf","side":false,"kind":"who","after":"70-2","teaches":["mimic"],"reward":"parrotfish","rewardRarity":"common","title":"ui.pz-mkf-who","line":"ui.pz-mkf-who-q","tip":"ui.pz-mkf-who-tip","content":{"answer":"parrotfish","clues":["closeup","words","skills"],"crop":{"x":32,"y":60,"zoom":550},"names":["moray-ambusher","parrotfish","sea-bass","silver-minnow","megalodon-fossil","cuttlefish-illusionist"],"mimic":{"card":"cuttlefish-illusionist","crop":{"x":50,"y":50,"zoom":550}}}},{"id":"w1-mdd-next","map":34,"mapId":"mdd","side":false,"kind":"next","after":"28-2","teaches":["dart","web"],"reward":"ant-warrior","rewardRarity":"uncommon","title":"ui.pz-mdd-next","line":"ui.pz-mdd-next-q","tip":"ui.pz-mdd-next-tip","content":{"board":{"round":2,"A":[{"id":"trapdoor-spider","slot":0,"wait":0}],"B":[{"id":"inkcoat-jaguar","slot":0,"wait":0,"hp":6},{"id":"boar-rampager","slot":1,"wait":0,"hp":3}],"plays":{"A":[{"id":"poison-dart-frog","slot":1}]}},"ask":{"type":"units","side":"B","what":"standing"}}},{"id":"w1-msf-paths","map":35,"mapId":"msf","side":false,"kind":"paths","after":"29-1","teaches":["blind"],"reward":"giant-water-bug","rewardRarity":"uncommon","title":"ui.pz-msf-paths","line":"ui.pz-msf-paths-q","tip":"ui.pz-msf-paths-tip","content":{"skin":"light","w":6,"h":6,"tiles":["S0 T2 #0 L1 #0 S0","I1 #0 T2 T1 L3 I1","I2 L1 L3 I3 L1 L2","L2 I3 I0 I3 B0 L3","L3 I2 O3 I0 L0 I2","G0 L1 #0 T1 I2 G0"],"solution":[[1,0,0],[1,5,0],[2,0,0],[2,4,1],[2,5,3],[3,0,0],[3,1,1],[3,2,1],[3,3,1],[3,5,2],[4,0,1],[4,1,1],[4,2,1],[4,3,1],[4,4,3],[4,5,0]],"par":18,"seed":2317537976}},{"id":"w1-mbk-look","map":36,"mapId":"mbk","side":false,"kind":"look","after":"71-1","teaches":["salvage"],"reward":"mire-rat","rewardRarity":"common","title":"ui.pz-mbk-look","line":"ui.pz-mbk-look-q","tip":"ui.pz-mbk-look-tip","content":{"art":"art/maps/mbk.png","glints":[{"x":8,"y":88,"label":"ui.pz-thing-gear","icon":"⚙️"},{"x":90,"y":86,"label":"ui.pz-thing-bolt","icon":"🔩"},{"x":92,"y":16,"label":"ui.pz-thing-rope","icon":"🪢"},{"x":44,"y":10,"label":"ui.pz-thing-wheel","icon":"🛞"},{"x":74,"y":62,"label":"ui.pz-thing-gear","icon":"⚙️"},{"x":40,"y":68,"label":"ui.pz-thing-puddle","icon":"💧","decoy":true}]}},{"id":"w1-mfj-paths","map":37,"mapId":"mfj","side":false,"kind":"paths","after":"72-1","teaches":["brittle"],"reward":"entoniscid-isopod","rewardRarity":"uncommon","title":"ui.pz-mfj-paths","line":"ui.pz-mfj-paths-q","tip":"ui.pz-mfj-paths-tip","content":{"skin":"ice","w":6,"h":6,"tiles":["L1 T1 I0 O0 L0 G2","L2 B0 I0 L2 L3 L2","S3 L1 I0 L0 O3 L2","#0 L3 I1 #0 I3 I2","T0 T1 T3 L0 I1 I1","T2 #0 I2 #0 I2 G0"],"solution":[[0,0,1],[0,1,0],[0,2,1],[0,3,3],[0,4,2],[1,0,0],[1,2,1],[1,3,2],[1,4,0],[1,5,3],[2,1,3],[2,3,0],[2,4,3],[2,5,2],[3,5,0],[4,5,0]],"par":17,"seed":3502480554}},{"id":"w1-m21-next","map":38,"mapId":"m21","side":false,"kind":"next","after":"21-1","teaches":["endurance"],"reward":"stonecracker-vulture","rewardRarity":"uncommon","title":"ui.pz-m21-next","line":"ui.pz-m21-next-q","tip":"ui.pz-m21-next-tip","content":{"board":{"round":2,"A":[{"id":"great-skua","slot":0,"wait":0},{"id":"alpine-swift","slot":1,"wait":0}],"B":[{"id":"bar-headed-goose-leader","slot":0,"wait":1,"hp":3},{"id":"cave-swiftlet","slot":1,"wait":1,"hp":3}]},"ask":{"type":"units","side":"B","what":"standing"}}},{"id":"w1-m3-who","map":39,"mapId":"m3","side":false,"kind":"who","after":"19-1","teaches":["poison"],"reward":"adder","rewardRarity":"common","title":"ui.pz-m3-who","line":"ui.pz-m3-who-q","tip":"ui.pz-m3-who-tip","content":{"answer":"adder","clues":["closeup","words","skills"],"crop":{"x":60,"y":72,"zoom":550},"names":["lava-lizard","horned-lizard","constrictor-coil","old-shell","adder","land-iguana"]}},{"id":"w1-m11-drill","map":40,"mapId":"m11","side":false,"kind":"drill","after":"20-2","teaches":["ashRain","huge"],"reward":"marshal-tuskwell","rewardRarity":"epic","title":"ui.pz-m11-drill","line":"ui.pz-m11-drill-q","tip":"ui.pz-m11-drill-tip","content":{"foe":"20-9","fields":["windy","ashRain"],"deck":{"deep-cave-troll":2,"magma-titan":2,"rockslide-ram":3,"pumice-beetle":3,"ur-elk":2,"obsidian-scorpion":3,"berserker-boar":3,"stalactite-golem":2},"level":"ref","cpu":2,"seed":31901,"byRound":10,"keep":"ur-elk"}},{"id":"w1-m11-look","map":40,"mapId":"m11","side":false,"kind":"look","after":"20-1","teaches":["ashRain"],"reward":"firehawk","rewardRarity":"uncommon","title":"ui.pz-m11-look","line":"ui.pz-m11-look-q","tip":"ui.pz-m11-look-tip","content":{"art":"art/maps/m11.png","glints":[{"x":25,"y":10,"label":"ui.pz-thing-ember","icon":"🔥"},{"x":85,"y":8,"label":"ui.pz-thing-ember","icon":"🔥"},{"x":25,"y":62,"label":"ui.pz-thing-ember","icon":"🔥"},{"x":72,"y":48,"label":"ui.pz-thing-ember","icon":"🔥"},{"x":60,"y":92,"label":"ui.pz-thing-coal","icon":"⚫"},{"x":88,"y":30,"label":"ui.pz-thing-crystal","icon":"🔺","decoy":true}]}}],"fights":[{"id":"w1-mf-fight","map":1,"mapId":"mf","side":false,"kind":"fight","after":"1-2","premiere":"thorns","teaches":["thorns"],"reward":null,"title":"ui.pz-mf-fight","line":"ui.pz-mf-fight-q","tip":"ui.pz-mf-fight-tip","content":{"board":{"A":[],"B":[{"id":"hedgerow-shrew","slot":0,"hp":2,"wait":0}]},"hq":{"A":5,"B":4},"hand":["soldier-ant","bramble-sprout","crossed-eyes"],"lumber":0,"rules":{},"seed":7,"goal":{"type":"win","round":2},"cards":{"soldier-ant":{"attack":3,"health":7,"wait":1,"cost":0,"effects":{}},"bramble-sprout":{"attack":1,"health":4,"wait":0,"cost":0,"effects":{"thorns":2}},"crossed-eyes":{"attack":2,"health":4,"wait":0,"cost":0,"effects":{}},"hedgerow-shrew":{"attack":2,"health":5,"wait":0,"cost":0,"effects":{"foraging":1}}},"solution":[[1,0],[2,-1]],"par":2,"lines":19,"wins":2,"trap":[[0,0],[2,-1]]}},{"id":"w1-mb-fight","map":2,"mapId":"mb","side":false,"kind":"fight","after":"2-1","premiere":"crabClaws","teaches":["crabClaws"],"reward":null,"title":"ui.pz-mb-fight","line":"ui.pz-mb-fight-q","tip":"ui.pz-mb-fight-tip","content":{"board":{"A":[],"B":[{"id":"conch-crawler","slot":0,"hp":2,"wait":1}]},"hq":{"A":5,"B":5},"hand":["cricket-drummer","opossum-faker","open-ocean-hermit-crab"],"lumber":1,"rules":{},"seed":7,"goal":{"type":"win","round":2},"cards":{"cricket-drummer":{"attack":1,"health":3,"wait":0,"cost":0,"effects":{"inspiring":1,"diurnal":1}},"opossum-faker":{"attack":2,"health":11,"wait":1,"cost":1,"effects":{"foraging":1}},"open-ocean-hermit-crab":{"attack":1,"health":5,"wait":0,"cost":0,"effects":{"tide":true,"armor":1,"crabClaws":true}},"conch-crawler":{"attack":2,"health":5,"wait":1,"cost":0,"effects":{"tide":true,"armor":1}}},"solution":[[2,0],[0,-1]],"par":2,"lines":19,"wins":1,"trap":[[1,0],[0,-1]]}},{"id":"w1-mq-fight","map":3,"mapId":"mq","side":false,"kind":"fight","after":"1-A-2","premiere":"guardian","teaches":["guardian"],"reward":null,"title":"ui.pz-mq-fight","line":"ui.pz-mq-fight-q","tip":"ui.pz-mq-fight-tip","content":{"board":{"A":[{"id":"red-backed-salamander","slot":0,"hp":2,"wait":0}],"B":[{"id":"puddle-skimmer","slot":-1,"hp":7,"wait":0},{"id":"soldier-ant","slot":0,"hp":4,"wait":1},{"id":"chipmunk-cavalry","slot":1,"hp":4,"wait":1}]},"hq":{"A":5,"B":4},"hand":["rodent-king","jay-pilferer","terrier-pup"],"lumber":2,"rules":{},"seed":7,"goal":{"type":"win","round":2},"cards":{"rodent-king":{"attack":3,"health":15,"wait":2,"cost":2,"effects":{"foraging":1,"guardian":true}},"jay-pilferer":{"attack":2,"health":8,"wait":0,"cost":1,"effects":{"foraging":1}},"terrier-pup":{"attack":2,"health":6,"wait":0,"cost":0,"effects":{"guardian":true}},"red-backed-salamander":{"attack":2,"health":4,"wait":1,"cost":0,"effects":{"nursing":2}},"puddle-skimmer":{"attack":2,"health":8,"wait":1,"cost":0,"effects":{"speed":{"kind":"swift"}}},"soldier-ant":{"attack":3,"health":7,"wait":1,"cost":0,"effects":{}},"chipmunk-cavalry":{"attack":2,"health":6,"wait":0,"cost":1,"effects":{"guardian":true}}},"keep":1,"solution":[[1,1],[2,2]],"par":2,"lines":29,"wins":2,"trap":[[0,-1],[2,1]]}},{"id":"w1-mp-fight","map":4,"mapId":"mp","side":false,"kind":"fight","after":"2-A-1","premiere":"waterBolt","teaches":["arrow"],"reward":null,"title":"ui.pz-mp-fight","line":"ui.pz-mp-fight-q","tip":"ui.pz-mp-fight-tip","content":{"board":{"A":[],"B":[{"id":"beaver-builder","slot":-1,"hp":4,"wait":1},{"id":"red-backed-salamander","slot":0,"hp":2,"wait":1}]},"hq":{"A":5,"B":2},"hand":["soldier-ant","beaver-builder","beachcomber-sanderling"],"lumber":0,"rules":{},"seed":7,"goal":{"type":"win","round":2},"cards":{"soldier-ant":{"attack":3,"health":7,"wait":1,"cost":0,"effects":{}},"beaver-builder":{"attack":1,"health":4,"wait":0,"cost":0,"effects":{"guardian":true,"arrow":{"v":1,"type":"water","form":"bolt"}}},"beachcomber-sanderling":{"attack":1,"health":5,"wait":0,"cost":0,"effects":{"foraging":1,"delivery":1}},"red-backed-salamander":{"attack":2,"health":4,"wait":1,"cost":0,"effects":{"nursing":2}}},"keep":4,"solution":[[1,0],[2,1]],"par":2,"lines":19,"wins":1,"trap":[[0,0],[1,-1]]}},{"id":"w1-mc-fight","map":5,"mapId":"mc","side":false,"kind":"fight","after":"3-1","premiere":"arrow","teaches":["arrow"],"reward":null,"title":"ui.pz-mc-fight","line":"ui.pz-mc-fight-q","tip":"ui.pz-mc-fight-tip","content":{"hand":["eagle-sharpshooter","driftwood-crab","muskrat-reedgatherer"],"board":{"A":[],"B":[{"id":"red-backed-salamander","slot":0,"hp":3,"wait":1}]},"hq":{"A":5,"B":5},"lumber":1,"goal":{"type":"win","round":3},"rules":{},"seed":7,"cards":{"eagle-sharpshooter":{"attack":2,"health":6,"wait":1,"cost":2,"effects":{"flying":true,"arrow":3}},"driftwood-crab":{"attack":2,"health":8,"wait":1,"cost":1,"effects":{"armor":1,"triggers":[{"on":"onAttacked","do":"gain","amount":1,"resource":"lumber"}]}},"muskrat-reedgatherer":{"attack":2,"health":6,"wait":1,"cost":0,"effects":{"delivery":1}},"red-backed-salamander":{"attack":2,"health":4,"wait":1,"cost":0,"effects":{"nursing":2}}},"solution":[[2,0],[0,-1],null],"par":2,"lines":29,"wins":2,"trap":[[1,0],[2,-1],[0,1]]}},{"id":"w1-mw-fight","map":6,"mapId":"mw","side":false,"kind":"fight","after":"5-1","premiere":"poison","teaches":["poison"],"reward":null,"title":"ui.pz-mw-fight","line":"ui.pz-mw-fight-q","tip":"ui.pz-mw-fight-tip","content":{"board":{"A":[],"B":[{"id":"planarian-splitter","slot":0,"hp":3,"wait":0},{"id":"swamp-alligator","slot":1,"hp":6,"wait":1}]},"hq":{"A":9,"B":4},"hand":["opossum-faker","kittiwake-flock","fire-ant-raft"],"lumber":1,"rules":{},"seed":7,"goal":{"type":"win","round":3},"cards":{"opossum-faker":{"attack":2,"health":11,"wait":1,"cost":1,"effects":{"foraging":1}},"kittiwake-flock":{"attack":1,"health":4,"wait":0,"cost":0,"effects":{"flying":true,"guardian":true,"swarm":true}},"fire-ant-raft":{"attack":2,"health":8,"wait":1,"cost":1,"effects":{"tide":true,"swarm":["Ants"],"poison":1}},"planarian-splitter":{"attack":3,"health":9,"wait":1,"cost":1,"effects":{"foraging":1}},"swamp-alligator":{"attack":3,"health":9,"wait":2,"cost":2,"effects":{"armor":2,"ambush":2}}},"keep":6,"solution":[[2,0],[1,-1],null],"par":2,"lines":31,"wins":1,"trap":[[0,0],[1,1],null]}},{"id":"w1-m8-fight","map":7,"mapId":"m8","side":false,"kind":"fight","after":"6-2","premiere":"bleed","teaches":["bleed"],"reward":null,"title":"ui.pz-m8-fight","line":"ui.pz-m8-fight-q","tip":"ui.pz-m8-fight-tip","content":{"board":{"A":[],"B":[{"id":"earthworm","slot":-1,"hp":3,"wait":1},{"id":"beaver-builder","slot":0,"hp":4,"wait":0}]},"hq":{"A":5,"B":5},"hand":["alligator-gar","lamprey","mosquito-cloud"],"lumber":1,"rules":{},"seed":7,"goal":{"type":"win","round":3},"cards":{"alligator-gar":{"attack":3,"health":10,"wait":2,"cost":1,"effects":{"tide":true,"bleed":3}},"lamprey":{"attack":2,"health":6,"wait":0,"cost":1,"effects":{"sap":true}},"mosquito-cloud":{"attack":1,"health":5,"wait":0,"cost":0,"effects":{"flying":true,"bleed":1}},"earthworm":{"attack":0,"health":7,"wait":0,"cost":0,"effects":{"regen":1}},"beaver-builder":{"attack":1,"health":4,"wait":0,"cost":0,"effects":{"guardian":true,"arrow":{"v":1,"type":"water","form":"bolt"}}}},"solution":[[2,0],[1,1],null],"par":2,"lines":34,"wins":1,"trap":[[0,0],[2,-1],null]}},{"id":"w1-mu-fight","map":8,"mapId":"mu","side":false,"kind":"fight","after":"7-2","premiere":"sleepPowder","teaches":["sleepPowder"],"reward":null,"title":"ui.pz-mu-fight","line":"ui.pz-mu-fight-q","tip":"ui.pz-mu-fight-tip","content":{"board":{"A":[],"B":[{"id":"shell-drop-gull","slot":-1,"hp":3,"wait":0},{"id":"beaver-builder","slot":0,"hp":2,"wait":1}]},"hq":{"A":5,"B":4},"hand":["razorbill","phoenix-mushrooms","grey-seal-bull"],"lumber":3,"rules":{},"seed":7,"goal":{"type":"win","round":3},"cards":{"razorbill":{"attack":2,"health":6,"wait":1,"cost":1,"effects":{"flying":true,"speed":{"kind":"swift"}}},"phoenix-mushrooms":{"attack":2,"health":5,"wait":1,"cost":2,"effects":{"sleepPowder":1,"bloomCopy":{"mode":"and","when":["wet","sunny"]}}},"grey-seal-bull":{"attack":3,"health":11,"wait":2,"cost":1,"effects":{"tide":true,"guardian":true,"armor":1}},"shell-drop-gull":{"attack":2,"health":3,"wait":1,"cost":0,"effects":{"flying":true,"arrow":1}},"beaver-builder":{"attack":1,"health":4,"wait":0,"cost":0,"effects":{"guardian":true,"arrow":{"v":1,"type":"water","form":"bolt"}}}},"keep":1,"solution":[[1,0],[0,1],null],"par":2,"lines":31,"wins":1,"trap":[[2,0],[0,-1],null]}},{"id":"w1-m4-fight","map":9,"mapId":"m4","side":false,"kind":"fight","after":"8-4","premiere":"sonar","teaches":["sonar"],"reward":null,"title":"ui.pz-m4-fight","line":"ui.pz-m4-fight-q","tip":"ui.pz-m4-fight-tip","content":{"hand":["cave-pseudoscorpion","echo-screecher","cave-flitter"],"board":{"A":[{"id":"jay-pilferer","slot":0,"hp":6,"wait":1}],"B":[{"id":"limpet-clinger","slot":0,"hp":7,"wait":1},{"id":"star-nosed-mole","slot":1,"hp":2,"wait":0}]},"hq":{"A":5,"B":6},"lumber":1,"goal":{"type":"win","round":2},"rules":{"dark":"absolute"},"seed":7,"cards":{"cave-pseudoscorpion":{"attack":3,"health":9,"wait":0,"cost":0,"effects":{"poison":2,"parasite":true}},"echo-screecher":{"attack":3,"health":6,"wait":1,"cost":1,"effects":{"flying":true,"nocturnal":true,"sonar":true}},"cave-flitter":{"attack":2,"health":2,"wait":0,"cost":0,"effects":{"flying":true,"sap":true,"sonar":true}},"jay-pilferer":{"attack":2,"health":8,"wait":0,"cost":1,"effects":{"foraging":1}},"limpet-clinger":{"attack":0,"health":8,"wait":0,"cost":0,"effects":{"tide":true,"armor":2}},"star-nosed-mole":{"attack":1,"health":3,"wait":0,"cost":0,"effects":{"speed":{"kind":"swift"},"foraging":1}}},"solution":[[1,-1],[2,-2]],"par":2,"lines":37,"wins":1,"trap":[[0,1],[1,-1]]}},{"id":"w1-mh-fight","map":10,"mapId":"mh","side":false,"kind":"fight","after":"12-2","premiere":"stealth","teaches":["stealth"],"reward":null,"title":"ui.pz-mh-fight","line":"ui.pz-mh-fight-q","tip":"ui.pz-mh-fight-tip","content":{"board":{"A":[],"B":[{"id":"land-tiller","slot":-1,"hp":3,"wait":1},{"id":"planarian-splitter","slot":0,"hp":7,"wait":0}]},"hq":{"A":5,"B":8},"hand":["bison-bulldozer","roe-deer","fawn-scout"],"lumber":2,"rules":{},"seed":7,"goal":{"type":"win","round":3},"cards":{"bison-bulldozer":{"attack":3,"health":12,"wait":1,"cost":1,"effects":{"guardian":true,"injured":2}},"roe-deer":{"attack":2,"health":7,"wait":1,"cost":1,"effects":{"stealth":true}},"fawn-scout":{"attack":1,"health":5,"wait":0,"cost":0,"effects":{"stealth":true}},"land-tiller":{"attack":1,"health":5,"wait":0,"cost":0,"effects":{"foraging":1}},"planarian-splitter":{"attack":3,"health":9,"wait":1,"cost":1,"effects":{"foraging":1}}},"keep":4,"solution":[[1,0],[0,1],[2,-1]],"par":3,"lines":65,"wins":2,"trap":[[0,0],[1,-1],[2,1]]}}],"rocks":[{"id":"w1-mp-rocks","map":4,"mapId":"mp","kind":"rocks","after":"2-A-4","title":"ui.pz-mp-rocks","line":"ui.pz-mp-rocks-q","in":"ui.pz-mp-rocks-in","out":"ui.pz-mp-rocks-out","content":{"look":0,"hero":[0,0],"exit":"mother","who":"traveller","art":"kelpknot","rows":["#B####","#...##","##..##","##o..#","#.o.##","#@.###"],"par":2}},{"id":"w1-m4-rocks","map":9,"mapId":"m4","kind":"rocks","after":"8-5","title":"ui.pz-m4-rocks","line":"ui.pz-m4-rocks-q","in":"ui.pz-m4-rocks-in","need":"ui.pz-m4-rocks-need","out":"ui.pz-m4-rocks-out","content":{"look":1,"hero":[2,3],"item":3,"exit":"door","who":"mole","art":"mole","rows":["#####B#","####...","###.#.#","#A....#","#..#.##","#..oo##","###.o.@"],"par":4}},{"id":"w1-m5-rocks","map":17,"mapId":"m5","kind":"rocks","after":"14-4","title":"ui.pz-m5-rocks","line":"ui.pz-m5-rocks-q","in":"ui.pz-m5-rocks-in","need":"ui.pz-m5-rocks-need","out":"ui.pz-m5-rocks-out","content":{"look":2,"hero":[4,5],"item":4,"exit":"spring","who":"frog","art":"kettle","rows":["A....#@","...oo#o",".##....","~~~~~~~","#...###","###..##","###....","#####B#"],"par":7}},{"id":"w1-mh-rocks","map":10,"mapId":"mh","kind":"rocks","after":"12-5","title":"ui.pz-mh-rocks","line":"ui.pz-mh-rocks-q","in":"ui.pz-mh-rocks-in","need":"ui.pz-mh-rocks-need","out":"ui.pz-mh-rocks-out","content":{"look":0,"thing":"fire","hero":[6,7],"item":10,"exit":"sign","who":"mouse","art":"mouse","rows":["##B...","##.o..","###.##","##^^.#","##.^o.","##^.@.","##^..A"],"par":4}},{"id":"w1-mk-rocks","map":13,"mapId":"mk","kind":"rocks","after":"9-5","title":"ui.pz-mk-rocks","line":"ui.pz-mk-rocks-q","in":"ui.pz-mk-rocks-in","out":"ui.pz-mk-rocks-out","content":{"look":3,"thing":"jelly","hero":[8,8],"exit":"boat","who":"hedgehog","art":"hedgehog","rows":["####B..","##.##.#","##.##..",".j....j",".@##...",".###..."],"par":3}},{"id":"w1-mpd-rocks","map":20,"mapId":"mpd","kind":"rocks","after":"18-A-7","title":"ui.pz-mpd-rocks","line":"ui.pz-mpd-rocks-q","in":"ui.pz-mpd-rocks-in","need":"ui.pz-mpd-rocks-need","out":"ui.pz-mpd-rocks-out","content":{"look":4,"hero":[9,10],"item":11,"exit":"friend","who":"vesper","art":"vesper","rows":["#..B##","#.j.##","#..^##","#o#.##","#.#..A","#..^##","#..^##","##@^##"],"par":5}}]});
var PZ_BUILT = ['look', 'who', 'fight'  , 'rocks'  ];
var PZ_ICON = {look: '🔍', who: '🦉', paths: '🧩', next: '🔮', drill: '🎖️', fight: '⚔️', rocks: '🪨'};
var PZ_TRY = {};
var PZ_THINGS = ['glint', 'hollow', 'stone', 'lantern', 'pool', 'cave', 'rocks', 'fire', 'jelly'];
var PZ_GROUND = {mf: 'stone', mb: 'pool', mq: 'glint', mp: 'pool', mc: 'cave', mw: 'lantern', m8: 'stone', mu: 'glint', m4: 'cave', mh: 'lantern'};
var PZ_KEEP = ['mf', 'mb', 'mq', 'mp', 'mc', 'mw', 'm8', 'mu', 'm4', 'mh', 'mr', 'mk', 'm5', 'my', 'mpd', 'mn', 'mfs', 'mv', 'mpc', 'mtr', 'mbc', 'mkf', 'mbk', 'm3', 'm11'];
function pzThing(p){ return p.kind === 'who' ? 'hollow' : p.kind === 'rocks' ? p.content.thing || 'rocks' : p.content.thing || PZ_GROUND[p.mapId] || 'glint'; }
function pzThingHTML(kind, cls){ return `<span class="pz-th is-${kind} ${cls || ''}" style="--k:${PZ_THINGS.indexOf(kind)}; --art:url('${escapeAttr(wayArtUrl('pz-things'))}')" aria-hidden="true"><i></i><i></i></span>`; }
function pzKeepHTML(mapId, have){ const i = PZ_KEEP.indexOf(mapId); return i < 0 ? '' : `<i class="pz-keep${have ? ' on' : ''}" role="img" aria-label="${escapeAttr(have ? TX('ui.pz-keep', {map: pzMapName(mapId)}) : TX('ui.pz-locked'))}" style="background-image:url('${escapeAttr(wayArtUrl('pz-keep'))}'); background-position:${-i * 48}px 0"></i>`; }
function pzLoad(){ try{ return BramblewoodPuzzle.parse(localStorage.getItem(BramblewoodPuzzle.KEY)); }catch(e){ return BramblewoodPuzzle.newSave(); } }
function pzStore(save){ try{ localStorage.setItem(BramblewoodPuzzle.KEY, JSON.stringify(save)); }catch(e){} }
function pzDone(){ return loadConquestProgress().completed || []; }
function pzStars(n){ return `<span class="pz-stars" role="img" aria-label="${escapeAttr(TX('ui.pz-stars', {n}))}">${[1, 2, 3].map(i=> `<i class="${i <= n ? 'on' : ''}" aria-hidden="true">★</i>`).join('')}</span>`; }
function pzRarity(r){ return _t(rarityDef(r || 'common').label); }
function pzMapName(mapId){ const m = CONQUEST_MAPS.find(x=> x.id === mapId); return m ? _t(m.name) : ''; }
function pzCalm(){ return reducedMotion() || !fxAtLeast('low'); }
function pzRewardOf(cardId){ return BramblewoodPuzzle.list().some(p=> PZ_BUILT.includes(p.kind) && p.reward === cardId); }
function pzStyle(){
  if(document.getElementById('pzStyle')) return;
  const s = document.createElement('style'); s.id = 'pzStyle';
  s.textContent = `
.pz-glint{position:absolute; transform:translate(-50%,-50%); z-index:7; width:44px; height:44px; padding:0; border:0; background:none; cursor:pointer; display:flex; align-items:center; justify-content:center;}
.pz-glint::before{content:""; position:absolute; inset:0; border-radius:50%; background:radial-gradient(circle, rgba(255,244,190,.85), rgba(255,215,110,0) 70%); animation:pzTwinkle 2.8s ease-in-out infinite; animation-delay:var(--d, 0s);}
.pz-glint img, .pz-glint span{position:relative; width:30px; height:30px; border-radius:50%; object-fit:cover; font-size:22px; line-height:30px; text-align:center;}
.pz-glint.is-found img{box-shadow:0 0 0 2px rgba(255,236,180,.85);}
/* PUZZLE3: a thing on the map. Two layers of one sheet (30 x 34 a cell, --s times as large): the thing, and its light, which alone moves (opacity: no repaint) */
.pz-th{--s:1.5; position:relative; display:block; flex:none; width:calc(30px * var(--s)); height:calc(34px * var(--s));}
.pz-th i{position:absolute; inset:0; image-rendering:pixelated; background:var(--art) calc(-30px * var(--s) * var(--k)) 0 / calc(270px * var(--s)) calc(68px * var(--s)) no-repeat;}
.pz-th i + i{background-position-y:calc(-34px * var(--s)); animation:pzLight 3.6s ease-in-out infinite;}
.pz-th::before{content:""; position:absolute; inset:-14%; border-radius:50%; background:radial-gradient(closest-side, rgba(255,226,140,.75), rgba(255,214,110,0)); animation:pzLight 3.6s ease-in-out infinite;}
.pz-th.is-stone::before, .pz-th.is-pool::before{background:radial-gradient(closest-side, rgba(140,214,240,.7), rgba(120,200,230,0));}
.pz-th:is(.is-hollow, .is-rocks) i + i{animation:pzBlink 4.8s linear infinite;} .pz-th:is(.is-cave, .is-fire) i + i, .pz-th.is-lantern i + i{animation:pzFlame 2.9s linear infinite;}
.pz-thing{position:absolute; transform:translate(-50%,-50%); z-index:6; padding:0; border:0; background:none; cursor:pointer; display:flex; flex-direction:column; align-items:center; min-width:45px;}
.pz-thing .pz-th{filter:drop-shadow(0 3px 3px rgba(0,0,0,.45));}
.pz-thing:hover .pz-th, .pz-thing:focus-visible .pz-th{translate:0 -3px;} .pz-thing:focus-visible{outline:3px solid #fff4dc; outline-offset:3px; border-radius:12px;}
.pz-thing.is-solved .pz-th i + i, .pz-thing.is-solved .pz-th::before{animation:none; opacity:.8;} .pz-thing.is-solved .pz-th::before{opacity:.35;}
.pz-thing.is-solved .map-spot-name{font-size:11px; font-weight:800; color:#fff8e6; text-shadow:0 1px 3px rgba(0,0,0,.9); max-width:86px; line-height:1.1; text-align:center;}
.pz-glint .pz-th{--s:1.2; background:none; width:36px; height:40.8px;} .pz-glint .pz-th i:first-child{display:none;}
@keyframes pzLight{0%,100%{opacity:.3;} 50%{opacity:1;}}
@keyframes pzBlink{0%,8%,46%,52%,100%{opacity:1;} 10%,13%,48.5%{opacity:0;}}
@keyframes pzFlame{0%,100%{opacity:.75;} 18%{opacity:1;} 30%{opacity:.6;} 46%{opacity:.95;} 64%{opacity:.7;} 82%{opacity:1;}}
@media (min-width:900px){ .pz-thing .pz-th{--s:2;} }
.pz-screen .pz-hero{display:flex; justify-content:center;} .pz-hero .pz-th{--s:4;}
/* the end of a puzzle wears the won fight's own card (.winloss-card) */
.pz-rw.pass-overlay{z-index:1205; overflow-y:auto;} .pz-rw .winloss-card{max-height:calc(100dvh - 40px); overflow-y:auto;}
.pz-rw .pz-big i{display:inline-block; font-size:46px; line-height:1; text-shadow:0 3px 0 rgba(0,0,0,.28);} .pz-rw .pz-big{display:block; margin:2px 0 10px;}
.pz-rw .pz-goals{text-align:left; width:max-content; max-width:100%; margin:0 auto 10px; text-shadow:none;} .pz-rw .way-finds{padding:0 0 6px; gap:10px; flex-wrap:wrap;} .pz-rw .way-finds img{width:58px; height:58px; box-shadow:0 0 0 3px #f0b93f;} .pz-rw .way-finds span{width:auto; font-size:40px; line-height:1.2;}
.pz-rw .winloss-card .winloss-reason{color:#f3e6ff; opacity:.9;} .pz-rw .winloss-card .pz-line{color:#fff4dc; margin:0 auto 10px; max-width:34ch; font-size:15px; line-height:1.4;}
.pz-got-keep{display:flex; align-items:center; justify-content:center; gap:12px; margin:0 auto 12px; text-align:left; font-weight:800;} .pz-got-keep small{display:block; font-weight:600; opacity:.85;}
.pz-keep{display:inline-block; flex:none; width:48px; height:48px; background-size:1200px 48px; image-rendering:pixelated; filter:brightness(0); opacity:.22;} .pz-keep.on{filter:none; opacity:1;}
#nav3FightBar:has(#n3fAgain:not([hidden])) #n3fLog{display:none;} /* seven buttons do not fit a phone: a puzzle needs Try again more than the log */
.pz-shelf{display:flex; flex-wrap:wrap; justify-content:center; gap:6px 10px; margin:2px 0 6px; padding:8px; border-radius:14px; background:var(--surface); border:1px solid var(--surface-border);}
.pz-shelf .pz-keep{zoom:.75;}
.pz-book h3{display:flex; justify-content:space-between; gap:10px;} .pz-book h3 small{font-size:13px; white-space:nowrap;}
.pz-glint.is-small img, .pz-glint.is-small span{width:22px; height:22px; font-size:16px; line-height:22px; opacity:.85;}
.pz-glint.is-found{pointer-events:none;}
.pz-glint.is-found::before{animation:none; background:none;}
.pz-glint.is-found img, .pz-glint.is-found span{width:32px; height:32px; line-height:32px; font-size:23px; opacity:1;}
.pz-glint.is-pop{animation:pzPop .5s ease-out;}
.pz-glint.is-shake{animation:pzShake .35s;}
@keyframes pzTwinkle{0%,100%{opacity:.25; transform:scale(.7);} 50%{opacity:1; transform:scale(1.15);}}
@keyframes pzPop{0%{scale:1;} 45%{scale:1.55;} 100%{scale:1;}}
@keyframes pzShake{0%,100%{translate:0;} 25%{translate:-5px;} 75%{translate:5px;}}
.pz-chip{pointer-events:auto; align-self:flex-end; display:flex; align-items:center; gap:6px; min-height:36px; padding:4px 14px; border-radius:999px; border:1px solid var(--surface-border); background:var(--surface); color:var(--ink); font-weight:800; font-size:14px; cursor:pointer;}
.pz-chip b{letter-spacing:2px; color:var(--accent);}
.pz-screen{position:fixed; inset:0; z-index:1200; overflow-y:auto; overscroll-behavior:contain; background:#140f0a; color:#fff4dc; display:flex; flex-direction:column; align-items:center; justify-content:safe flex-end; gap:12px; padding:calc(12px + env(safe-area-inset-top, 0px)) 16px calc(20px + env(safe-area-inset-bottom, 0px)); box-sizing:border-box;}
.pz-screen:focus{outline:none;}
.pz-screen > .way-bg, .pz-screen > .way-shade{position:fixed;} .pz-screen > .way-shade{background:linear-gradient(180deg, rgba(14,9,5,.5) 0, rgba(14,9,5,.36) 32%, rgba(14,9,5,.86) 54%, rgba(14,9,5,.95) 100%);}
.pz-text ul{margin:0; padding:0; list-style:none;} .pz-text .kw-gloss{color:#e9dcc0; font-size:13px;}
.pz-won{margin:0; text-align:center; font:800 22px/1.25 'Baloo 2',system-ui,sans-serif; color:#ffd56e;}
.pz-screen.pz-screen > h2{width:auto; padding:4px 20px; border-radius:999px; background:rgba(14,9,5,.74);}
.pz-screen > :not(i){position:relative; z-index:1; width:100%; max-width:460px; flex:none;}
.pz-screen > .pz-x{position:fixed; z-index:3; top:calc(12px + env(safe-area-inset-top, 0px)); left:12px; width:44px;}
.pz-x{height:44px; padding:0; border-radius:50%; border:0; background:rgba(20,14,9,.78); color:#fff4dc; font:800 18px/1 'Baloo 2',system-ui,sans-serif; cursor:pointer;}
.pz-screen h2{margin:0; text-align:center; font:800 30px/1.1 'Baloo 2',system-ui,sans-serif; text-shadow:0 2px 6px rgba(0,0,0,.7);}
.pz-watch{position:relative; display:flex; justify-content:center; align-items:flex-end;}
.pz-watch .way-hero{position:absolute; left:max(-8px, calc(50% - 215px)); bottom:-6px; height:132px; width:auto; z-index:2;}
.pz-watch .way-light{position:absolute; left:50%; bottom:-60px; pointer-events:none;}
.pz-lenses{display:flex; justify-content:center; gap:12px;}
.pz-lens{width:min(290px, 64vw, 36vh); aspect-ratio:1; border-radius:50%; border:5px solid #f0b93f; background-color:#2a2118; background-repeat:no-repeat; image-rendering:pixelated; box-shadow:0 10px 26px rgba(0,0,0,.5), inset 0 0 30px rgba(0,0,0,.5);}
.pz-lenses.is-two .pz-lens{width:min(170px, 40vw, 26vh);}
.pz-lens.is-out{transition:background-size .65s ease-out, background-position .65s ease-out; background-size:100% auto !important; background-position:50% 50% !important;}
.pz-text{text-align:center; font-size:15px; line-height:1.45; text-shadow:0 1px 3px rgba(0,0,0,.8);}
.pz-text q{font-style:italic; font-size:18px;}
.pz-bar{display:flex; justify-content:center; align-items:center; gap:16px; min-height:44px; font:800 18px/1.2 'Baloo 2',system-ui,sans-serif;}
.pz-stars i{font-style:normal; color:rgba(255,244,220,.28); font-size:22px;}
.pz-stars i.on{color:#ffd56e;}
.pz-book .pz-stars i{color:var(--surface-border); font-size:17px;} .pz-book .pz-stars i.on{color:var(--accent);}
.pz-screen .pz-more{min-height:44px; padding:6px 16px; border:0; border-radius:14px; background:#f0b93f; color:#2b1a08; font:800 16px/1.2 'Baloo 2',system-ui,sans-serif; box-shadow:0 3px 0 #a06e16; cursor:pointer;}
.pz-names{display:grid; grid-template-columns:1fr 1fr; gap:8px;}
.pz-name{min-height:54px; padding:6px 10px; display:flex; align-items:center; justify-content:center; text-align:center; border-radius:14px; border:0; background:rgba(255,244,220,.94); color:#2b1a08; font:800 15px/1.2 'Baloo 2',system-ui,sans-serif; cursor:pointer;}
.pz-name:disabled{opacity:.4; cursor:default; text-decoration:line-through;}
.pz-name:focus-visible, .pz-screen .pz-more:focus-visible, .pz-x:focus-visible{outline:3px solid #fff4dc; outline-offset:2px;}
.way-finds{position:relative; z-index:1; display:flex; justify-content:center; align-items:flex-end; gap:14px; padding-bottom:12px;}
.way-finds img{width:104px; height:104px; border-radius:50%; object-fit:cover; image-rendering:pixelated; box-shadow:0 0 0 4px #f0b93f, 0 8px 18px rgba(0,0,0,.5);}
.way-finds span{width:104px; font-size:76px; line-height:104px; text-align:center;}
.pz-book{display:flex; flex-direction:column; gap:6px; max-width:760px; margin:0 auto;}
.pz-book h3{margin:12px 0 0; font-size:14px; color:var(--page-ink);}
.pz-count{text-align:center; font-weight:800; margin:0; color:var(--page-ink);}
.pz-row{display:flex; align-items:center; gap:10px; min-height:56px; padding:8px 12px; border-radius:14px; background:var(--surface); border:1px solid var(--surface-border); color:var(--ink);}
.pz-row > i{font-style:normal; font-size:22px;}
.pz-row > span{flex:1; min-width:0;} .pz-row b{display:block;} .pz-row small{color:var(--ink-muted);}
.pz-row.is-locked{opacity:.6;}
.pz-more{min-height:44px;}
.pz-hand{display:flex; justify-content:center; gap:8px; flex-wrap:wrap;}
.pz-goals{margin:0; padding:0; list-style:none; display:grid; gap:4px; justify-content:center; font-size:15px; text-shadow:0 1px 3px rgba(0,0,0,.8);} .pz-goals i{font-style:normal; color:rgba(255,244,220,.28);} .pz-goals .on i{color:#ffd56e;}
body.pz-open .toast-host{z-index:1210;}
@media (prefers-reduced-motion: reduce){ .pz-th i + i, .pz-th::before, .pz-glint::before, .pz-glint.is-pop, .pz-glint.is-shake{animation:none;} .pz-lens.is-out{transition:none;} }
html[data-fx="none"] .pz-th i + i, html[data-fx="none"] .pz-th::before, html[data-fx="none"] .pz-glint::before, html[data-fx="none"] .pz-glint.is-pop, html[data-fx="none"] .pz-glint.is-shake{animation:none;} html[data-fx="none"] .pz-lens.is-out{transition:none;}
`;
  document.head.appendChild(s);
}
function pzSolve(p, result){
  const save = pzLoad(), out = BramblewoodPuzzle.record(save, p.id, result, Date.now());
  if(!out.solved) return Promise.resolve(out);
  out.keep = BramblewoodPuzzle.keep(save, PZ_BUILT).includes(p.mapId); pzStore(save);
  try{ livePushProgress(false); }catch(e){}
  if(!out.reward) return Promise.resolve(out);
  try{ unlockCardForPlayer(out.reward, 'puzzle'); }catch(e){ console.error('[puzzle]', e); }
  return Promise.resolve(playRewardReveal({rewardCardIds: [out.reward]})).then(()=> out);
}
function pzEnd(p, o){
  pzStyle(); wayStyle(); document.querySelectorAll('.pz-rw').forEach(e=> e.remove());
  const out = o.out || {}, c = BramblewoodPuzzle.ofMap(pzLoad(), p.mapId, PZ_BUILT), title = _t(o.won ? winTitle(o) : 'Defeat!'), ov = document.createElement('div'), back = document.activeElement; let cards = '';
  try{ if(out.reward) cards = rewardsPanelHTML({rewardCardIds: [out.reward], discoveredThisMatch: [out.reward]}); }catch(e){}
  const xp = o.xp ? `<div class="rw-panel winloss-conquest-rewards"><div class="rw-sec rw-cheer rw-rewards"><div class="rw-head">${TX('results.rewards')}</div><div class="rw-row rw-cur-row"><span class="hud-pill cur-pill rw-cur">✨ ${rewardCountSpan(o.xp)}<span class="cur-label">XP</span></span></div></div></div>` : '';
  try{ hideCardPop(); }catch(e){} ov.className = 'pass-overlay winloss-overlay pz-rw'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', title);
  ov.innerHTML = `<div class="pass-card winloss-card ${o.won ? 'is-glory' : 'is-fallen'}">${o.won ? '<div class="wl-rays-clip" aria-hidden="true"><div class="wl-rays"></div></div>' : ''}
    ${o.finds || `<div class="pass-ico" aria-hidden="true">${o.won ? '🎉' : '💀'}</div>`}<h2 class="wl-title">${escapeHtml(title)}</h2>
    ${o.won ? pzStars(out.stars).replace('pz-stars', 'pz-stars pz-big') : ''}${out.first ? `<div class="wl-glory"><span class="wl-firstclear"><span>${TX('results.first-clear')}</span></span></div>` : ''}
    <p class="winloss-reason">${escapeHtml(TX(p.title))} · ${escapeHtml(pzMapName(p.mapId))} · ${escapeHtml(TX('ui.pz-chip-aria', {n: c.found, m: c.of}))}</p>
    ${o.rows || ''}${o.line ? `<p class="pz-line">${escapeHtml(o.line)}</p>` : ''}${out.keep ? `<div class="pz-got-keep" role="status">${pzKeepHTML(p.mapId, true)}<span>${escapeHtml(TX('ui.pz-keep', {map: pzMapName(p.mapId)}))}<small>${escapeHtml(TX('ui.pz-keep-tip'))}</small></span></div>` : ''}${cards}${xp}
    <div class="winloss-actions">${o.won ? `<button type="button" class="btn primary big" data-pz="leave">${escapeHtml(_t('Next'))}</button>` : ''}${o.retry ? `<button type="button" class="btn ${o.won ? '' : 'primary'} big" data-pz="retry">↻ ${escapeHtml(TX('ui.pz-f-retry'))}</button>` : ''}${o.won ? '' : `<button type="button" class="btn ghost" data-pz="leave">${escapeHtml(_t('Back to the map'))}</button>`}</div></div>`;
  const shut = fn=>{ if(!ov.isConnected) return; ov.remove(); document.removeEventListener('keydown', key, true); if(!document.querySelector('.pz-screen')) document.body.classList.remove('pz-open'); if(fn) fn(); else try{ back && back.isConnected && back.focus({preventScroll: true}); }catch(e){} };
  const key = e=>{ if(e.key === 'Escape' && !document.querySelector('.rr-stage')){ e.stopPropagation(); e.preventDefault(); shut(o.leave); }
    else if(e.key === 'Tab'){ const f = [...ov.querySelectorAll('button')], k = f.indexOf(document.activeElement); e.preventDefault(); e.stopPropagation(); f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } };
  document.addEventListener('keydown', key, true);
  ov.addEventListener('click', e=>{ const b = e.target.closest('[data-pz]'); if(b) return shut(b.dataset.pz === 'retry' ? o.retry : o.leave); if(e.target.closest('#wlToDeckBtn')) shut(()=>{ if(o.leave) o.leave(); deckOpenBuilderOnce = true; deckShowList = false; deckEditingId = null; switchTab('deck'); }); });
  document.body.appendChild(ov); document.body.classList.add('pz-open'); ov.querySelector('.btn.primary').focus({preventScroll: true});
  if(pzCalm()){ try{ wireWinLossRewardAnim(); }catch(e){} return ov; }
  const pop = (x, d, from)=> x.animate([{transform: from || 'scale(.2) rotate(-30deg)', opacity: 0}, {transform: 'scale(1.28) rotate(6deg)', opacity: 1, offset: .62}, {transform: 'none'}], {duration: 380, delay: d, fill: 'backwards', easing: 'cubic-bezier(.3,.7,.3,1)'});
  ov.firstElementChild.animate([{transform: 'translateY(26px) scale(.94)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)'});
  [...ov.querySelectorAll('.pz-big .on')].forEach((x, i)=>{ pop(x, 260 + i * 210); setTimeout(()=>{ if(ov.isConnected) try{ SoundKit.crystalTing(); }catch(e){} }, 320 + i * 210); });
  ov.querySelectorAll('.way-finds > *').forEach((x, i)=> pop(x, 80 + i * 90, 'translateY(-90px) scale(.4)')); { const k = ov.querySelector('.pz-got-keep'); if(k) pop(k, 1000, 'translateY(-60px) scale(.4)'); }
  try{ wireWinLossRewardAnim(); if(o.won && window.starFallVfx) starFallVfx.celebrate(null, 5); }catch(e){}
  return ov;
}
function pzMapMount(map, canvas, body){
  if(!map || !canvas || !canvas.isConnected) return;
  pzStyle();
  canvas.querySelectorAll('.pz-glint, .pz-stop').forEach(e=> e.remove());
  const row = canvas.closest('#conquestLayout') || document; row.querySelectorAll('.pz-chip').forEach(e=> e.remove());
  const done = pzDone(), save = pzLoad(); if(BramblewoodPuzzle.keep(save, PZ_BUILT).length) pzStore(save);
  const here = BramblewoodPuzzle.forMap(map.id).filter(p=> PZ_BUILT.includes(p.kind) && BramblewoodPuzzle.isOpen(p, done));
  here.forEach(p=> p.kind === 'look' ? pzGlints(p, canvas, save) : pzStop(p, canvas, save, body));
  wayGiver(map, canvas);
  if(canvas.querySelector('.pz-stop, .pz-glint')) [1100, 3200].forEach(ms=> setTimeout(()=>{ if(canvas.isConnected) pzClear(canvas); }, ms));
}
function pzStop(p, canvas, save, body){
  const at = canvas.querySelector(`.map-node[data-lkey="${CSS.escape(p.after || '')}"]`);
  const x0 = at ? parseFloat(at.style.left) || 50 : 50, y0 = at ? parseFloat(at.style.top) || 50 : 50;
  const solved = !!save.s[p.id], b = document.createElement('button'), kind = pzThing(p);
  b.type = 'button'; b.className = 'pz-stop pz-thing ' + (solved ? 'is-solved' : 'is-new');
  const f = p.kind === 'fight' ? -1 : 1;
  b.style.left = Math.max(8, Math.min(92, x0 + f * (x0 > 50 ? -14 : 14))) + '%'; b.style.top = Math.max(10, Math.min(90, y0 - f * 12)) + '%';
  b.dataset.pz = p.id; b.setAttribute('aria-label', TX('ui.pz-th-' + kind) + (solved ? ' · ' + TX(p.title) + ' · ' + TX('ui.pz-solved') : ''));
  b.innerHTML = pzThingHTML(kind) + (solved ? `<span class="map-spot-name" aria-hidden="true">${escapeHtml(TX(p.title))}</span>` : '');
  b.addEventListener('click', e=>{ e.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit) return; if(mapTileBlocked(b)) return; ({fight: pzFightBrief, rocks: pzRocks}[p.kind] || pzRiddle)(p, ()=> pzMapMount(CONQUEST_MAPS.find(m=> m.id === p.mapId), canvas, body)); });
  canvas.appendChild(b); if(p.kind === 'rocks' && !solved) pkCall(p, canvas);
}
function pzClear(canvas){
  const C = canvas.getBoundingClientRect(); if(!C.width) return;
  const layout = canvas.closest('#conquestLayout') || document;
  const rect = e=>{ const r = e.getBoundingClientRect(), n = e.classList.contains('pz-stop') && e.querySelector('.map-spot-name'); if(!n) return r; const q = n.getBoundingClientRect(), left = Math.min(r.left, q.left), right = Math.max(r.right, q.right), bottom = Math.max(r.bottom, q.bottom); return {left, right, top: r.top, bottom, width: right - left, height: bottom - r.top}; };
  const taken = [...canvas.querySelectorAll('.map-node, .map-node-code, .map-spot:not(.pz-stop):not(.ui6-map-hidden), .map-subcave, .map-fog-tag'), ...layout.querySelectorAll('.map-dock, .cq-pill, .cq-note, .pz-chip'), ...document.querySelectorAll('.topbar-wrap, #dialogueDock .dlg-line, #signInBanner, .tabbar')]
    .filter(e=> e.offsetParent || getComputedStyle(e).position === 'fixed').map(rect).filter(r=> r.width);
  const bottom = Math.min(C.bottom, innerHeight);
  canvas.querySelectorAll('.pz-stop, .pz-glint').forEach(e=>{
    const r = rect(e), w = r.width / 2, h = r.height / 2, cx = r.left + w, cy = r.top + h;
    const free = (x, y)=> x - w >= C.left && x + w <= C.right && y - h >= C.top && y + h <= bottom && !taken.some(t=> x - w < t.right - 3 && x + w > t.left + 3 && y - h < t.bottom - 3 && y + h > t.top + 3);
    let to = free(cx, cy) ? [cx, cy] : null;
    for(let d = 16; !to && d < 420; d += 16) for(let k = 0; k < 16 && !to; k++){ const x = cx + d * Math.cos(k * Math.PI / 8), y = cy + d * Math.sin(k * Math.PI / 8); if(free(x, y)) to = [x, y]; }
    if(to && (to[0] !== cx || to[1] !== cy)){ e.style.left = (parseFloat(e.style.left) + (to[0] - cx) / C.width * 100) + '%'; e.style.top = (parseFloat(e.style.top) + (to[1] - cy) / C.height * 100) + '%'; }
    const now = rect(e); taken.push(now);
  });
}
function pzGlintArt(g){
  const d = g.card && getCardDefs()[g.card];
  return d && d.art ? `<img src="${escapeAttr(d.art)}" alt="" loading="lazy" data-fb="${escapeAttr(d.icon || '✨')}" onerror="this.outerHTML='<span>'+this.dataset.fb+'</span>'">` : `<span>${escapeHtml(g.icon || (d && d.icon) || '✨')}</span>`;
}
function pzGlints(p, canvas, save){
  if(save.s[p.id]) return;
  const glints = p.content.glints, finds = glints.filter(g=> !g.decoy).length, bare = finds === glints.length;
  const found = ()=> (pzLoad().found[p.id] || []).filter(i=> !(glints[i] || {}).decoy);
  const decoys = ()=> (PZ_TRY[p.id] || (PZ_TRY[p.id] = {})).decoys || 0;
  const layout = canvas.closest('#conquestLayout');
  let chip = null;
  const paintChip = ()=>{ const n = found().length; if(!chip) return; chip.setAttribute('aria-label', TX('ui.pz-chip-aria', {n, m: finds}));
    chip.innerHTML = `🔍 ${n}/${finds} <b aria-hidden="true">${Array.from({length: finds}, (x, i)=> i < n ? '●' : '○').join('')}</b>`; };
  if(layout){
    let row = layout.querySelector('.cq-pill-row');
    chip = document.createElement('button'); chip.type = 'button'; chip.className = 'pz-chip';
    chip.addEventListener('click', ()=> showToast(TX(p.line) + ' ' + TX(p.tip), 'info'));
    if(row && getComputedStyle(row).display !== 'none') row.appendChild(chip);
    else{ chip.style.cssText = 'position:absolute; z-index:11; right:10px; top:' + (canvas.getBoundingClientRect().top - layout.getBoundingClientRect().top + 8) + 'px'; layout.appendChild(chip); }
    chip.hidden = !found().length; paintChip();
  }
  glints.forEach((g, i)=>{
    const have = (save.found[p.id] || []).includes(i);
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'pz-glint' + (p.map >= 11 ? ' is-small' : '') + (have ? ' is-found' : '');
    b.style.left = g.x + '%'; b.style.top = g.y + '%'; b.style.setProperty('--d', -(i * .7) + 's');
    b.dataset.glint = i; b.setAttribute('aria-label', TX('ui.pz-glint'));
    b.innerHTML = bare && !have ? pzThingHTML('glint') : pzGlintArt(g);
    b.addEventListener('click', e=>{
      e.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit) return; if(mapTileBlocked(b)) return;
      if(g.decoy){ (PZ_TRY[p.id] || (PZ_TRY[p.id] = {})).decoys = decoys() + 1; if(!pzCalm()){ b.classList.remove('is-shake'); void b.offsetWidth; b.classList.add('is-shake'); }
        showToast(TX('ui.pz-decoy', {name: g.label ? TX(g.label) : ''}), 'info'); return; }
      const first = !found().length, save2 = pzLoad(); BramblewoodPuzzle.find(save2, p.id, i); pzStore(save2);
      b.innerHTML = pzGlintArt(g); b.classList.add('is-found'); if(!pzCalm()) b.classList.add('is-pop'); if(chip) chip.hidden = false;
      try{ SoundKit.unlock && SoundKit.unlock(); }catch(err){}
      paintChip();
      const n = found().length, card = g.card && getCardDefs()[g.card], what = g.label ? TX(g.label) : card ? _t(card.name) : '';
      if(n < finds){
        showSpeechBubble(b, TX('ui.pz-found', {what, n, m: finds}) + (first && p.content.tipFirst ? ' ' + TX(p.tip) : ''), '', {hold: first && p.content.tipFirst ? 4 : 1.6});
        return;
      }
      canvas.querySelectorAll('.pz-glint:not(.is-found)').forEach(x=> x.remove());
      setTimeout(()=> pzSolve(p, {found: pzLoad().found[p.id], decoys: decoys()}).then(out=> pzEnd(p, {won: true, out, finds: `<div class="way-finds" aria-hidden="true">${glints.filter(g=> !g.decoy).map(pzGlintArt).join('')}</div>`, leave: ()=>{ canvas.querySelectorAll('.pz-glint').forEach(x=> x.remove()); if(chip) chip.remove(); }})), pzCalm() ? 0 : 650);
    });
    canvas.appendChild(b);
  });
}
function pzRiddle(p, onClose){
  pzStyle(); document.getElementById('pzScreen')?.remove();
  const c = p.content, defs = getCardDefs(), answer = defs[c.answer]; if(!answer) return;
  const t = PZ_TRY[p.id] || (PZ_TRY[p.id] = {}); t.clues = t.clues || 1; t.wrong = t.wrong || [];
  let solved = !!pzLoad().s[p.id], won = false;
  const scr = document.createElement('div'); scr.id = 'pzScreen'; scr.className = 'pz-screen'; scr.tabIndex = -1; wayStyle(); scr.setAttribute('role', 'dialog'); scr.setAttribute('aria-modal', 'true'); scr.setAttribute('aria-label', TX('ui.pz-kind-who'));
  const back = document.activeElement;
  const close = ()=>{ if(!scr.isConnected) return; scr.remove(); document.body.classList.remove('pz-open'); document.removeEventListener('keydown', onKey, true); try{ back && back.focus && back.focus({preventScroll: true}); }catch(e){} if(onClose) onClose(); };
  const onKey = e=>{ if(e.key === 'Escape' && !document.querySelector('.rr-stage, .pz-rw, #packOpenOverlay:not([hidden])')){ e.stopPropagation(); close(); } };
  document.addEventListener('keydown', onKey, true);
  const lens = (d, cr, out)=> `<div class="pz-lens${out ? ' is-out' : ''}" role="img" aria-label="${escapeAttr(TX('ui.pz-clue-closeup'))}" style="background-image:url('${escapeAttr(d.art || '')}'); background-size:${cr.zoom}% auto; background-position:${cr.x}% ${cr.y}%;"></div>`;
  const lenses = out=>{ const real = lens(answer, c.crop, out), m = c.mimic && defs[c.mimic.card]; return `<div class="pz-lenses${m ? ' is-two' : ''}">${m ? lens(m, c.mimic.crop, false) : ''}${real}</div>`; };
  const clueText = k=>{
    if(k === 'words') return answer.flavor ? `<div class="pz-text"><q>${escapeHtml(_t(answer.flavor))}</q></div>` : '';
    let lines = []; try{ lines = describeEffects(answer, null, {terse: true}); }catch(e){}
    return `<div class="pz-text">${lines.length ? abilityListHTML(lines) : escapeHtml(TX('ui.pz-no-skills'))}</div>`;
  };
  const focusNext = ()=>{ const el = scr.querySelector('.pz-more') || scr.querySelector('.way-go') || scr.querySelector('.pz-name:not(:disabled)') || scr.querySelector('.pz-x'); if(el) el.focus({preventScroll: true}); };
  const draw = ()=>{
    const left = Math.max(1, 4 - t.clues - t.wrong.length), saved = pzLoad(), entry = saved.s[p.id];
    scr.innerHTML = `${wayBackHTML(p.mapId)}<button type="button" class="pz-x" aria-label="${escapeAttr(TX('ui.pz-close'))}">✕</button>
      <h2>${escapeHtml(solved ? TX('ui.pz-solved') : TX('ui.pz-kind-who'))}</h2>
      <div class="pz-watch"><i class="way-light" aria-hidden="true"></i>${wayHero('owl', '')}${lenses(solved)}</div>
      ${t.clues < 2 && !solved ? `<p class="pz-text">${escapeHtml(TX(p.line))}</p>` : ''}
      ${c.clues.slice(1, solved ? c.clues.length : t.clues).map(clueText).join('')}
      <div class="pz-bar">${pzStars(solved ? (entry ? entry.stars : 1) : left)}${!solved && t.clues < c.clues.length ? `<button type="button" class="pz-more">${escapeHtml(TX('ui.pz-next-clue'))}</button>` : ''}</div>
      ${solved ? `<p class="pz-won" role="status">${escapeHtml(won ? TX('ui.pz-got', {name: _t(answer.name)}) : _t(answer.name))}</p>` : `<div class="pz-names">${c.names.map(id=>{ const d = defs[id]; if(!d) return '';
        return `<button type="button" class="pz-name" data-name="${escapeAttr(id)}"${t.wrong.includes(id) ? ' disabled' : ''}>${escapeHtml(_t(d.name))}</button>`; }).join('')}</div>`}`;
    if(solved){ scr.insertAdjacentHTML('beforeend', `<button type="button" class="way-go">${escapeHtml(TX('ui.way-back'))}</button>`); scr.querySelector('.way-go').onclick = close; }
    scr.querySelector('.pz-x').onclick = close;
    const more = scr.querySelector('.pz-more'); if(more) more.onclick = ()=>{ t.clues++; draw(); };
    scr.querySelectorAll('[data-name]').forEach(b=> b.onclick = ()=>{
      const id = b.dataset.name;
      if(id !== c.answer){ t.wrong.push(id); draw(); showToast(TX('ui.pz-wrong', {name: _t(defs[id].name)}), 'info'); return; }
      solved = true; const clues = t.clues, wrong = t.wrong.length; draw();
      const out = scr.querySelectorAll('.pz-lens.is-out'); out.forEach(el=> el.classList.remove('is-out')); void scr.offsetWidth; out.forEach(el=> el.classList.add('is-out'));
      wayMove(scr, 'glow');
      setTimeout(()=> pzSolve(p, {answer: id, clues, wrong}).then(out=>{ won = !!out.reward; pzEnd(p, {won: true, out, line: won ? '' : _t(answer.name), leave: close}); if(scr.isConnected) draw(); }), pzCalm() ? 0 : 1500);
    });
    focusNext();
  };
  draw(); document.body.appendChild(scr); document.body.classList.add('pz-open'); focusNext();
}
function pzFightGoal(p){ const g = p.content.goal; return TX('ui.pz-f-goal-' + g.type, {n: g.round}); }
function pzFightChip(m){ const p = BramblewoodPuzzle.byId(m.puzzle); return p ? pzFightGoal(p) + ' · ' + TX('ui.pz-f-round', {r: m.round, n: p.content.goal.round}) : ''; }
function pzFightFrame(p, html, acts){
  pzStyle(); wayStyle(); document.getElementById('pzScreen')?.remove();
  const scr = document.createElement('div'); scr.id = 'pzScreen'; scr.className = 'pz-screen pz-fight'; scr.tabIndex = -1; scr.setAttribute('role', 'dialog'); scr.setAttribute('aria-modal', 'true'); scr.setAttribute('aria-label', TX(p.title));
  scr.innerHTML = `${wayBackHTML(p.mapId)}<button type="button" class="pz-x" aria-label="${escapeAttr(TX('ui.pz-close'))}">✕</button>${html}` + acts.map((a, i)=> `<button type="button" class="${a[2] ? 'way-alt' : 'way-go'}" data-act="${i}">${escapeHtml(a[0])}</button>`).join('');
  const shut = fn=>{ scr.remove(); document.body.classList.remove('pz-open'); document.removeEventListener('keydown', key, true); if(fn) fn(); }, last = acts[acts.length - 1][1];
  const key = e=>{ if(e.key === 'Escape'){ e.stopPropagation(); shut(last); } };
  document.addEventListener('keydown', key, true);
  scr.querySelector('.pz-x').onclick = ()=> shut(last); scr.querySelectorAll('[data-act]').forEach(b=> b.onclick = ()=> shut(acts[b.dataset.act][1]));
  document.body.appendChild(scr); document.body.classList.add('pz-open'); scr.querySelector('.way-go').focus({preventScroll: true}); return scr;
}
function pzFightStarsHTML(p, got){ const c = p.content;
  const rows = [[TX('ui.pz-solved').replace(/!$/, ''), got], [TX('ui.pz-f-star-par', {n: c.par}), got && got.plays <= c.par], [c.keep != null ? TX('ui.pz-f-star-keep', {n: c.keep}) : TX('ui.pz-f-star-whole'), got && got.whole]];
  return `<ul class="pz-goals">${rows.map(r=> `<li class="${r[1] ? 'on' : ''}"><i aria-hidden="true">★</i> ${escapeHtml(r[0])}</li>`).join('')}</ul>`; }
function pzFightBrief(p, onClose){
  const c = p.content, defs = Object.assign({}, getCardDefs(), BramblewoodPuzzle.fight.defs(p, getCardDefs())), e = pzLoad().s[p.id];
  pzFightFrame(p, `<div class="pz-hero">${pzThingHTML(pzThing(p))}</div><h2>${escapeHtml(TX(p.title))}</h2><p class="pz-text">${escapeHtml(TX(p.line))}</p><p class="pz-won">${escapeHtml(pzFightGoal(p))}</p>
    <div class="pz-hand">${c.hand.map(id=> cardChipHTML(defs[id + BramblewoodPuzzle.fight.PZ])).join('')}</div>
    <p class="pz-text">${escapeHtml(TX('ui.pz-f-rule') + (c.lumber ? ' ' + TX('ui.pz-f-lumber', {n: c.lumber}) : ''))}</p>${pzFightStarsHTML(p, e ? {plays: e.stars >= 2 ? c.par : 99, whole: e.stars >= 3} : null)}`,
    [[TX('ui.pz-f-start'), ()=> pzFightStart(p.id)], [TX('ui.way-back'), onClose, true]]);
}
function pzFightStart(id){
  const p = BramblewoodPuzzle.byId(id), F = BramblewoodPuzzle.fight; if(!p || (matchState && matchState.resolving)) return;
  if(expeditionGuardStart(()=> pzFightStart(id))) return;
  if(matchState && matchState.puzzle){ hideCoachTip(); battleNoticeClear(); SoundKit.stopAll(); pl1NoteXpForMap(matchState); document.body.classList.remove('match-ended'); syncFightTimeScale(null); matchState = null; }
  else if(matchState) endMatch();
  forcedNextSeed = p.content.seed; matchDefsOverlay = F.defs(p, getCardDefs()); invalidateCardDefs(true);
  const engine = makeSimEngine(getCardDefs(), nextMatchRng(), {recordEvents: true, battleMode: 'open', rules: p.content.rules || {}}), stats = {}, players = F.start(p, engine, stats, []);
  storyBeforeFight();
  matchState = {engine, players, sideOf: x=> x === 1 ? 'A' : 'B', stats, over: false, winner: 0, selectedUid: null, log: [], round: 1, resolving: false, mode: 'puzzle', puzzle: p.id, bfMapId: p.mapId  , battleMode: 'open', opponentName: TX(p.title),
    active: 1, turnDone: {1: false, 2: false}, awaitingPass: false, deckTotals: {1: p.content.hand.length, 2: 0}, speedMult: 1, leaderDefId: null, leaderUid: null, puzzleHand: p.content.hand.length};
  lastBoardSig = {1: null, 2: null}; knownBoardUids = new Set(); switchTab('play'); pzLesson(matchState);
}
async function pzFightEnd(m){
  if(matchState !== m) return; const p = BramblewoodPuzzle.byId(m.puzzle), won = m.puzzleEnd === 'won', F = BramblewoodPuzzle.fight, got = {won, plays: m.puzzleHand - m.players[1].hand.length, whole: F.whole(p, m.players)};
  const fell = won ? 'B' : 'A'; if(m.players[won ? 2 : 1].hq.hp <= 0 && won && !pzCalm()) await Promise.race([castleCrumble(hqTileEl(fell)).catch(()=>{}), sleep(900)]); else await sleep(pzCalm() ? 100 : 500);
  if(matchState !== m) return;
  const t = PZ_TRY[p.id] || (PZ_TRY[p.id] = {}), before = pzLoad().s[p.id], leave = ()=> endMatch(), retry = ()=> pzFightStart(p.id);
  m.over = true; m.winner = won ? 1 : 2; m.winModalDismissed = true; m.resolving = false;
  if(!won){ t.lost = (t.lost || 0) + 1; pzEnd(p, {won, line: pzFightGoal(p) + '. ' + (t.lost >= 2 ? TX(p.tip) : ''), retry, leave}); return; }
  m.xpBefore = loadXp().xp;
  const out = await pzSolve(p, got), xp = (before ? 0 : 50) + (out.stars >= 3 && !(before && before.stars >= 3) ? 25 : 0); soonCheckMilestones();
  if(matchState !== m) return;
  pzEnd(p, {won, round: m.round, out, rows: pzFightStarsHTML(p, got), xp, line: TX(p.tip), retry: got.plays <= p.content.par && got.whole ? null : retry, leave});
}
function pzTips(tips, on){
  const left = ()=> tips.filter(t=> !coachSeen.has(t.id)); if(!left().length) return;
  const tick = setInterval(()=>{ if(!on()){ clearInterval(tick); if(coachOpen && /^pz-/.test(coachOpen.tip.id)) hideCoachTip(); return; } if(coachOpen) return;
    const t = left()[0]; if(!t){ clearInterval(tick); return; } const el = (!t.when || t.when()) && t.at(); if(!el) return;
    if(t.done && t.done()){ markCoachSeen(t.id); return; } showCoachTip({id: t.id, text: TX(t.text), anchor: t.at, next: !t.done && left().length > 1, action: !!t.done, done: t.done}, el); if(!coachOpen || left().length < 2) return;
    const sk = document.createElement('button'); sk.type = 'button'; sk.className = 'btn small ghost coach-skip-lesson'; sk.textContent = _t('Skip'); sk.onclick = ()=>{ tips.forEach(x=> markCoachSeen(x.id)); hideCoachTip(); }; coachOpen.el.appendChild(sk); }, 400);
}
function pzLesson(m){ const n = m.players[1].hand.length, free = ()=> !m.resolving;
  pzTips([{id: 'pz-goal', text: 'ui.pz-l-goal', at: ()=> document.getElementById('dungeonChip'), when: free}, {id: 'pz-play', text: 'ui.pz-l-play', at: ()=> document.querySelector('#handStrip [data-handuid]'), when: free, done: ()=> m.players[1].hand.length < n},
    {id: 'pz-again', text: 'ui.pz-l-again', at: ()=> [...document.querySelectorAll('#n3fAgain, #pzRetryBtn')].find(e=>{ const r = e.getBoundingClientRect(); return r.width && r.left >= 0; })  , when: ()=> free() && m.round > 1}], ()=> matchState === m && !m.over); }
function pzHome(){
  if(!loadTutorialDone() || currentTab !== 'home') return;
  const done = pzDone(), save = pzLoad();
  const seen = loadDialogueFlags();
  const fresh = BramblewoodPuzzle.list().concat(BramblewoodPuzzle.fights(), BramblewoodPuzzle.rocks()).filter(p=> PZ_BUILT.includes(p.kind) && !save.s[p.id] && !seen['pz:' + p.id] && BramblewoodPuzzle.isOpen(p, done));
  if(!fresh.length) return;
  fresh.forEach(p=> setDialogueFlag('pz:' + p.id, true));
  showToast(TX('ui.pz-home', {map: pzMapName(fresh[fresh.length - 1].mapId)}), 'info');
}
function pzCodex(body){
  if(!body || !body.isConnected) return;
  pzStyle();
  const done = pzDone(), rows = BramblewoodPuzzle.codex(pzLoad(), done).concat(BramblewoodPuzzle.codexFights(pzLoad(), done), BramblewoodPuzzle.codexRocks(pzLoad(), done)).filter(r=> PZ_BUILT.includes(r.kind)).sort((a, b)=> a.map - b.map), defs = getCardDefs();
  let last = null;
  const save = pzLoad(); if(BramblewoodPuzzle.keep(save, PZ_BUILT).length) pzStore(save);
  body.innerHTML = `<div class="pz-book"><p class="pz-count">${escapeHtml(TX('ui.pz-count', {n: rows.filter(r=> r.state === 'solved').length, m: rows.length}))}</p><div class="pz-shelf">${PZ_KEEP.map(id=> pzKeepHTML(id, save.kept.includes(id))).join('')}</div>${rows.map(r=>{
    const head = r.mapId !== last ? `<h3>${escapeHtml(TX('ui.pz-map-head', {n: r.map, name: pzMapName(r.mapId)}))}<small>${escapeHtml(TX('ui.pz-chip-aria', (c=> ({n: c.found, m: c.of}))(BramblewoodPuzzle.ofMap(save, r.mapId, PZ_BUILT))))}</small></h3>` : ''; last = r.mapId;
    const kind = TX('ui.pz-kind-' + r.kind), card = r.reward && defs[r.reward];
    const sub = r.state === 'locked' ? TX('ui.pz-locked') : [kind, r.left && r.state === 'open' ? TX('ui.pz-chip-aria', {n: r.left.found, m: r.left.of}) : '', card ? _t(card.name) : r.rarity && r.kind !== 'who' ? TX('ui.pz-reward', {rarity: pzRarity(r.rarity)}) : ''].filter(Boolean).join(' · ');
    return `${head}<div class="pz-row is-${r.state}" data-row="${escapeAttr(r.id)}"><i aria-hidden="true">${r.state === 'locked' ? '🔒' : PZ_ICON[r.kind]}</i><span><b>${escapeHtml(r.title ? TX(r.title) : kind)}</b><small>${escapeHtml(sub)}</small></span>${r.state === 'solved' ? pzStars(r.stars) : r.state === 'open' ? `<button type="button" class="btn small" data-go="${escapeAttr(r.mapId)}">${escapeHtml(TX('ui.pz-go'))}</button>` : ''}</div>`;
  }).join('')}</div>`;
  body.querySelectorAll('[data-go]').forEach(b=> b.addEventListener('click', ()=>{ playSubTab = 'conquest'; conquestWorldView = false; conquestSelectedMap = b.dataset.go; conquestSelectedNodeKey = null; switchTab('play'); }));
}
var PK_KEY = 'bramblewood_pz_rocks_v1', PK_HINT_MS = 120000, PK_DIR = {ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3};
function pkLoad(){ try{ const o = JSON.parse(localStorage.getItem(PK_KEY)); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; }catch(e){ return {}; } }
function pkStore(id, v){ const o = pkLoad(); if(v) o[id] = v; else delete o[id]; try{ localStorage.setItem(PK_KEY, JSON.stringify(o)); }catch(e){} }
function pkStyle(){
  if(document.getElementById('pkStyle')) return; const s = document.createElement('style'); s.id = 'pkStyle';
  s.textContent = `
.pz-rocks{justify-content:safe center;}
.pz-rocks .way-say{min-height:64px; width:min(460px, 100%); gap:10px;} .pz-rocks .way-say img{width:56px; height:56px;} .pz-rocks .way-say p{font-size:16px; line-height:1.35; text-shadow:0 1px 3px rgba(0,0,0,.9);}
.pz-screen.pz-rocks > .pk-board{position:relative; flex:none; width:calc(var(--t) * var(--w)); max-width:none; height:calc(var(--t) * var(--h)); border-radius:12px; overflow:hidden; touch-action:none; user-select:none; -webkit-user-select:none; cursor:pointer; box-shadow:0 0 0 4px #3a2a1a, 0 0 0 6px #e0b85a, 0 12px 26px rgba(0,0,0,.55);}
.pk-board:focus-visible{outline:3px solid #fff4dc; outline-offset:8px;}
.pk-board canvas{position:absolute; inset:0; width:100%; height:100%; image-rendering:pixelated;}
.pk-s{position:absolute; left:0; top:0; width:var(--t); height:var(--t); transform:translate(calc(var(--x) * var(--t)), calc(var(--y) * var(--t))); transition:transform .13s linear; pointer-events:none;}
.pk-s.is-stone{transition:transform .17s cubic-bezier(.3,.6,.4,1);} .pk-s.is-new{transition:none;}
.pk-i{position:absolute; inset:0; image-rendering:pixelated; background:var(--sheet) calc(var(--t) * -1 * var(--c)) calc(var(--t) * -1 * var(--r, 3)) / calc(var(--t) * 10) calc(var(--t) * 10) no-repeat;}
.pk-s.is-hero{z-index:5;} .pk-s.is-hero .pk-i, .pk-hero{inset:-24% -12% 0; width:auto; height:auto; background-position:calc(var(--u) * -1 * var(--c)) calc(var(--u) * -1 * var(--r, 3)); background-size:calc(var(--u) * 7.5) calc(var(--u) * 7.5); --u:calc(var(--t) * 1.24);}
.pk-s.is-hero::before{content:""; position:absolute; inset:-14% -22%; border-radius:50%; background:radial-gradient(closest-side, rgba(255,246,214,.55), rgba(255,246,214,0));} .pk-s.is-hero .pk-i{transform-origin:50% 100%;} .pk-s.is-left .pk-i{scale:-1 1;}
.pk-hero{position:relative; display:block; width:var(--u) !important; height:var(--u) !important; margin:0 auto; background-image:var(--sheet); background-repeat:no-repeat; image-rendering:pixelated; --t:76px;}
.pk-s.is-item .pk-i{animation:pkBob 2.4s ease-in-out infinite;} .pk-s.is-item::before{content:""; position:absolute; inset:-20%; border-radius:50%; background:radial-gradient(closest-side, rgba(255,226,140,.6), rgba(255,214,110,0)); animation:pzLight 2.4s ease-in-out infinite;}
.pk-dark{position:absolute; inset:0; z-index:6; pointer-events:none; transition:opacity .9s; background:radial-gradient(circle at calc((var(--x) + .5) * var(--t)) calc((var(--y) + .5) * var(--t)), rgba(5,7,16,0) 0, rgba(5,7,16,.1) calc(var(--t) * 1.5), rgba(5,7,16,.58) calc(var(--t) * 3.6));} .is-got .pk-dark{opacity:.25;}
.pk-flood{position:absolute; inset:0; overflow:hidden; pointer-events:none; background:rgba(10,116,196,.5);}
.pk-flood i{position:absolute; inset:calc(var(--t) * -2) 0 0 calc(var(--t) * -2); background-size:calc(var(--t) * 2) calc(var(--t) * 2); image-rendering:pixelated; animation:pkStream 2.4s steps(48) infinite;}
.pk-s.is-jelly{transition-timing-function:cubic-bezier(.4,.1,.7,1);} .is-jelly > .pk-i{opacity:.94; transform-origin:50% 92%; animation:pkWob 2.8s ease-in-out infinite;} .is-jelly > .pk-i + .pk-i{opacity:0; animation:pkWob 2.8s ease-in-out infinite, pkBlink 5.6s step-end infinite;} .pk-s.is-ghost{transition:none;} .is-ghost > .pk-i{opacity:.34; animation:none;} .is-ghost::before{content:""; position:absolute; inset:5%; border-radius:42% 42% 24% 24%; box-shadow:0 0 0 2px rgba(255,214,234,.85);}
.pk-s.is-fire::before{content:""; position:absolute; inset:-34%; border-radius:50%; background:radial-gradient(closest-side, rgba(255,140,50,.5), rgba(255,120,40,0)); opacity:.75; transition:opacity .2s;} .is-fire.is-hot::before{opacity:1;}
.pk-f{position:absolute; inset:-66% -6% 18%; height:auto; overflow:hidden; transform-origin:50% 100%; transform:skewX(var(--l, 0deg)) scaleY(var(--g, .8)); transition:transform .16s ease-out;} .is-near > .pk-f{--g:.94;} .is-hot > .pk-f{--g:1.2;} .pk-f::before{content:""; position:absolute; left:0; bottom:0; width:400%; height:calc(var(--t) * 1.48); image-rendering:pixelated; background:var(--sheet) calc(var(--t) * -4.48) calc(var(--t) * -13.32) / calc(var(--t) * 11.2) calc(var(--t) * 14.8) no-repeat; animation:pkFlame .56s steps(4) infinite;}
.is-out::before, .is-out > .pk-f{display:none;} .pk-puff{position:absolute; inset:-10%; border-radius:50%; background:radial-gradient(closest-side, rgba(240,240,236,.9), rgba(220,220,216,0));}
.pk-ouch{z-index:8;} .pk-ouch b{position:absolute; left:50%; top:20%; translate:-50% 0; font:900 calc(var(--t) * .56)/1 'Baloo 2',system-ui,sans-serif; color:#fff4dc; -webkit-text-stroke:5px #7a1f10; paint-order:stroke fill;} .pk-line.is-burn{color:#ffb27a; font-weight:800;}
.pk-arrow{z-index:7;} .pk-arrow .pk-i{rotate:calc(var(--d) * 90deg); animation:pkPoint 1s ease-in-out infinite;} .pk-ring{position:absolute; inset:2px; border-radius:50%; box-shadow:0 0 0 3px #ffd56e; animation:pzLight 1.2s ease-in-out infinite;}
.pk-line{min-height:42px; margin:0; display:flex; align-items:center; justify-content:center; gap:10px; text-align:center; font-size:15px; line-height:1.35; text-shadow:0 1px 3px rgba(0,0,0,.9);} .pk-line.is-tip{color:#ffd56e; font-weight:800;}
.pk-line button{min-height:44px; padding:6px 10px; border:0; background:none; color:#ffe9bd; font:700 14px/1.2 inherit; text-decoration:underline; cursor:pointer;}
.pk-acts{display:flex; justify-content:center; gap:10px;} .pk-acts button{min-height:48px; min-width:0; flex:1 1 0; padding:6px 10px; border:0; border-radius:14px; background:rgba(255,233,189,.17); color:#ffe9bd; font:800 16px/1.15 'Baloo 2',system-ui,sans-serif; cursor:pointer;} .pk-acts button:disabled{opacity:.4; cursor:default;}
.pk-acts .is-call{background:#f0b93f; color:#2b1a08; position:relative;} .pk-acts .is-call::after{content:''; position:absolute; inset:-5px; border-radius:inherit; border:4px solid rgba(255,213,110,.8); pointer-events:none; animation:pkCall 1s ease-in-out infinite;} .pk-acts button:focus-visible, .pk-line button:focus-visible{outline:3px solid #fff4dc; outline-offset:2px;}
.pz-rw .way-say{min-height:0; margin:0 auto 10px; max-width:420px; text-align:left;} .pz-rw .way-say img{width:56px; height:56px;} .pz-rw .way-say p{font-size:16px; color:#fff4dc;}
@keyframes pkStream{to{transform:translate(calc(var(--t) * 2), calc(var(--t) * 2));}} @keyframes pkWob{0%,100%{transform:none;} 30%{transform:scale(1.035,.955);} 62%{transform:scale(.975,1.03);}} @keyframes pkBlink{0%,100%{opacity:0;} 93%{opacity:1;} 97%{opacity:0;}} @keyframes pkFlame{to{transform:translateX(-100%);}}
@keyframes pkBob{0%,100%{translate:0 0;} 50%{translate:0 -8%;}} @keyframes pkPoint{0%,100%{translate:0 0;} 50%{translate:calc(var(--dx) * 7px) calc(var(--dy) * 7px);}} @keyframes pkCall{0%,100%{opacity:1;} 50%{opacity:0;}}
@media (min-width:900px){ .pz-rocks h2{font-size:26px;} }
@media (max-height:699px){ .pz-screen.pz-rocks{gap:6px; padding-top:8px; padding-bottom:8px;} .pz-screen.pz-rocks > h2{font-size:22px;} .pz-rocks .way-say{min-height:56px;} .pz-rocks .way-say img{width:44px; height:44px;} .pz-rocks .way-say p{font-size:14px; line-height:1.25;} .pk-line{min-height:36px; font-size:14px;} }
@media (prefers-reduced-motion: reduce){ .pk-s, .pk-dark, .pk-f{transition:none;} .pk-flood i, .pk-f::before, .is-jelly > .pk-i + .pk-i, .pk-i, .pk-ring, .pk-acts .is-call::after, .pk-s.is-item::before{animation:none !important;} } html[data-fx="none"] :is(.pk-s, .pk-f){transition:none !important;} html[data-fx="none"] :is(.pk-flood i, .pk-f::before, .is-jelly > .pk-i, .pk-i, .pk-ring){animation:none !important;} html[data-fx="none"] .pk-acts .is-call::after, html[data-fx="none"] .pk-s.is-item::before{animation:none !important;}
`; document.head.appendChild(s);
}
function pkSay(who, text){
  const sp = speakerFor(who), d = sp && sp.card && getCardDefs()[sp.card], pt = sp && window.StoryUI && StoryUI.portrait ? StoryUI.portrait(who, sp.art || (d && d.art)) : null;
  return `<div class="way-say">${pt && pt.src ? `<img class="${pt.cut ? '' : 'is-round'}" src="${escapeAttr(pt.src)}" alt="">` : ''}<p>${sp ? `<b>${escapeHtml(sp.name)}</b>` : ''}<span>${escapeHtml(text)}</span></p></div>`; }
function pkAt(k, hero){ const n = hero ? 6 : 10; return `--c:${k % n}; --r:${k < n ? 3 : hero ? 4 : 7}`; }
function pkArt(k, hero){ return `<i class="pk-i" style="${pkAt(k, hero)}"></i>`; }
function pkPaint(cv, L, look){
  const im = new Image(); im.onload = ()=>{ const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    for(let y = 0; y < L.h; y += 2) for(let x = 0; x < L.w; x += 2){ const fx = x % 4 ? -1 : 1, fy = y % 4 ? -1 : 1; g.setTransform(fx, 0, 0, fy, x * 24 + (fx < 0 ? 48 : 0), y * 24 + (fy < 0 ? 48 : 0)); g.drawImage(im, look % 3 * 48, look > 2 ? 192 : 0, 48, 48, 0, 0, 48, 48); }
    g.setTransform(1, 0, 0, 1, 0, 0); const put = (i, sx, sy)=> g.drawImage(im, sx, sy, 24, 24, i % L.w * 24, Math.floor(i / L.w) * 24, 24, 24);
    for(let i = 0; i < L.w * L.h; i++){ const x = i % L.w, y = Math.floor(i / L.w); if(!look && !L.wall.has(i) && (x * 5 + y * 3) % 7 === 0){ g.fillStyle = '#7f9446'; g.fillRect(x * 24 + 5, y * 24 + 15, 1, 3); g.fillRect(x * 24 + 7, y * 24 + 14, 1, 4); }
      if(L.ditch.has(i)) put(i, 24, 72); else if(L.wall.has(i)){ g.fillStyle = 'rgba(20,12,6,.28)'; g.fillRect(x * 24 + 1, y * 24 + 19, 22, 5); put(i, (look > 2 ? 96 + look % 3 * 72 : look * 72) + (x * 7 + y * 5) % 3 * 24, look > 2 ? 192 : 48); } } };
  im.src = wayArtUrl('pz-rocks'); }
function pzRocks(p, onClose){
  pzStyle(); wayStyle(); pkStyle(); document.getElementById('pzScreen')?.remove();
  const R = BramblewoodPuzzle.rock, c = p.content, L = R.board(p), N = 'URDL', kept = pkLoad()[p.id] || {}, back = document.activeElement, T = k=> TX(p[k])  ;
  let moves = [...String(kept.m || '')].map(k=> N.indexOf(k)), ms = Math.max(0, +kept.ms || 0), calm = 0, burns = Math.min(99, Math.max(0, Math.floor(+kept.b || 0))), cool = 0, s = R.play(L, moves), over = false, stuck = false, queue = [], timer = 0, left = false;
  if(!s || R.done(L, s)){ moves = []; burns = 0; s = L.start; }
  const scr = document.createElement('div'); scr.id = 'pzScreen'; scr.className = 'pz-screen pz-rocks'; scr.tabIndex = -1; scr.setAttribute('role', 'dialog'); scr.setAttribute('aria-modal', 'true'); scr.setAttribute('aria-label', TX(p.title));
  scr.innerHTML = `${wayBackHTML(p.mapId)}<button type="button" class="pz-x" aria-label="${escapeAttr(TX('ui.pz-close'))}">✕</button><h2>${escapeHtml(TX(p.title))}</h2>${pkSay(c.who, T('in'))}
    <div class="pk-board" tabindex="0" role="application" aria-label="${escapeAttr(TX('ui.pk-aria'))}" style="--w:${L.w}; --h:${L.h}; --sheet:url('${escapeAttr(wayArtUrl('pz-rocks'))}')"><canvas width="${L.w * 24}" height="${L.h * 24}" aria-hidden="true"></canvas></div>
    <p class="pk-line" aria-live="polite"></p><div class="pk-acts"><button type="button" data-k="undo">${escapeHtml(TX('ui.pk-undo-b'))}</button><button type="button" data-k="again">${escapeHtml(TX('ui.pk-again-b'))}</button><button type="button" data-k="hint" hidden>${escapeHtml(TX('ui.pk-hint-b'))}</button></div>
    <button type="button" class="way-alt" data-k="skip">${escapeHtml(TX('ui.pk-skip'))}</button>`;
  const bd = scr.querySelector('.pk-board'), line = scr.querySelector('.pk-line'), act = k=> scr.querySelector(`[data-k="${k}"]`), xy = (el, i)=>{ el.style.setProperty('--x', i % L.w); el.style.setProperty('--y', Math.floor(i / L.w)); };
  const sprite = (cls, cell, i)=>{ const e = document.createElement('span'); e.className = 'pk-s is-new ' + cls; e.innerHTML = pkArt(cell); xy(e, i); bd.appendChild(e); return e; };
  const kin = {mother: 1, friend: 11}[c.exit], exit = sprite('is-exit', {door: 5, sign: 12, boat: 13}[c.exit] || 7, L.b); if(kin){ exit.classList.add('is-hero', 'is-left'); exit.innerHTML = pkArt(kin, true); }
  const item = L.a >= 0 ? sprite('is-item', c.item, L.a) : null, fires = [...L.fire].map(i=>{ const el = sprite('is-fire', 14, i); el.insertAdjacentHTML('afterbegin', '<b class="pk-f"></b>'); return {i, el}; }), stones = L.start.st.map(i=> ({i, k: 'st', el: sprite('is-stone', 0, i)})).concat(L.start.je.map(i=>{ const el = sprite('is-stone is-jelly', 16, i); el.insertAdjacentHTML('beforeend', pkArt(17)); return {i, k: 'je', el}; })), steps = [], hero = sprite('is-hero', 0, L.start.at), face = hero.firstChild, cell = (e, k, big)=>{ const f = e.querySelector('.pk-i'); f.style.cssText = pkAt(k, big); };
  const dark = c.exit === 'door' ? bd.appendChild(Object.assign(document.createElement('i'), {className: 'pk-dark'})) : null;
  const fit = ()=>{ const dpr = devicePixelRatio || 1, w = Math.min(innerWidth - 24, 620) / L.w, h = (innerHeight - (innerHeight < 700 ? 286 : 330)) / L.h, m = Math.min(w, h); bd.style.setProperty('--t', Math.max(36, Math.min(96, Math.floor(m * dpr / 24) * 24 / dpr || 0) >= 44 ? Math.min(96, Math.floor(m * dpr / 24) * 24 / dpr) : m) + 'px'); };
  const say = (t, tip)=>{ clearTimeout(calm); line.classList.remove('is-burn'); line.classList.toggle('is-tip', !!tip); line.textContent = t || ''; }, sfx = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} };
  const save = ()=> pkStore(p.id, {m: moves.map(d=> N[d]).join(''), b: burns, ms});
  const count = ()=> TX('ui.pk-count', {n: s.n + burns, m: c.par});
  const arrowOff = ()=> bd.querySelectorAll('.pk-arrow').forEach(e=> e.remove()), arrow = (i, d)=>{ arrowOff(); const e = sprite('pk-arrow', 9, i); e.style.setProperty('--d', d); e.style.setProperty('--dx', [0, 1, 0, -1][d]); e.style.setProperty('--dy', [-1, 0, 1, 0][d]); e.insertAdjacentHTML('beforeend', '<i class="pk-ring"></i>'); };
  const TIPS = [['pz-walk', 'ui.pk-walk', ()=> moves.length > 0], ['pz-push', 'ui.pk-push', ()=> s.n > 0], ...(L.start.je.length ? [['pz-jelly', 'ui.pk-jelly', ()=> s.n > 0]] : []), ...(L.fire.size ? [['pz-fire', 'ui.pk-fire', ()=> s.out.length > 0]] : []), ...(L.ditch.size ? [['pz-ditch', 'ui.pk-ditch', ()=> s.dry.length > 0]] : []), ['pz-back', 'ui.pk-back', ()=> undone || s.n > 1]]; let undone = false;
  const tip = ()=> TIPS.find(t=> !coachSeen.has(t[0]));
  const tell = ()=>{ if(over) return; TIPS.forEach(t=>{ if(!coachSeen.has(t[0]) && t[2]()) markCoachSeen(t[0]); }); const t = tip(); act('undo').classList.toggle('is-call', stuck || (!!t && t[0] === 'pz-back')); arrowOff();
    if(stuck) return say(TX('ui.pk-stuck'), true); if(!t) return say(count());
    say(TX(t[1]), true); const b = document.createElement('button'); b.type = 'button'; b.textContent = _t('Skip'); b.onclick = ()=>{ TIPS.forEach(x=> markCoachSeen(x[0])); tell(); bd.focus({preventScroll: true}); }; line.appendChild(b);
    if(t[0] === 'pz-walk' || t[0] === 'pz-push'){ const go = R.solve(L, s), q = go && nextPush(go.path); if(t[0] === 'pz-walk' && go) arrow(R.next(L, s.at, go.path[0]), go.path[0]); else if(q) arrow(q.at, q.d); } };
  const nextPush = path=>{ let z = s; for(const d of path){ const n = R.move(L, z, d); if(n.n > z.n) return {at: n.at, d}; z = n; } return null; };
  function draw(jump){
    ['st', 'je'].forEach(kind=>{ const want = s[kind].slice(), free = []; stones.filter(x=> x.k === kind).forEach(x=>{ x.el.classList.toggle('is-new', !!jump); x.el.style.transitionDuration = ''; const k = want.indexOf(x.i); if(k >= 0) want.splice(k, 1); else free.push(x); });
      free.forEach(x=>{ const k = want.shift(); x.i = k == null ? -1 : k; x.el.hidden = k == null; if(k != null) xy(x.el, k); }); });
    fires.forEach(f=> douse(f)); ghost(); lean();
    steps.splice(0).forEach(e=> e.remove()); s.dry.forEach(i=>{ const e = sprite('is-dry', 2, i); steps.push(e); bd.insertBefore(e, hero); });
    hero.classList.toggle('is-new', !!jump); xy(hero, s.at); cell(hero, c.hero[s.got && L.a >= 0 ? 1 : 0], true); if(item) item.hidden = s.got; if(c.exit === 'door') cell(exit, s.got ? 6 : 5); bd.classList.toggle('is-got', s.got && L.a >= 0); if(dark) xy(dark, s.at);
    act('undo').disabled = !moves.length; act('again').disabled = !moves.length && !burns; }
  function douse(f, loud){ const out = s.out.includes(f.i), was = f.el.classList.contains('is-out'); if(out === was) return; f.el.classList.toggle('is-out', out); cell(f.el, out ? 15 : 14); if(!out || !loud) return; sfx('fireOut');
    if(!pzCalm()) for(let k = 0; k < 3; k++){ const e = document.createElement('i'); e.className = 'pk-puff'; f.el.appendChild(e); e.animate([{transform: `translate(${(k - 1) * 20}%, 0) scale(.3)`, opacity: .9}, {transform: `translate(${(k - 1) * 46}%, ${-70 - k * 16}%) scale(1)`, opacity: 0}], {duration: 520 + k * 90, easing: 'ease-out'}).onfinish = ()=> e.remove(); } }
  function lean(at){ at = at == null ? -1 : at; fires.forEach(f=>{ const by = [at, s.at].filter(i=> i >= 0).map(i=> [i % L.w - f.i % L.w, Math.floor(i / L.w) - Math.floor(f.i / L.w)]).find(v=> Math.abs(v[0]) + Math.abs(v[1]) < 2);
    f.el.classList.toggle('is-near', !!by); f.el.classList.toggle('is-hot', f.i === at); f.el.style.setProperty('--l', (by ? by[0] * -17 : 0) + 'deg'); }); }
  function burn(i, d){ if(over || Date.now() < cool) return; cool = Date.now() + 500; burns++; queue = []; save(); act('again').disabled = false; lean(i); const f = fires.find(x=> x.i === i);
    sfx('fireIgnite'); sfx('burn'); const o = document.createElement('span'); o.className = 'pk-s is-new pk-ouch'; o.innerHTML = '<b aria-hidden="true">+1</b>'; xy(o, i); bd.appendChild(o); setTimeout(()=>{ o.remove(); if(!left) lean(); }, 900);
    if(!pzCalm()){ o.firstChild.animate([{transform: 'scale(.4)', opacity: 0}, {transform: 'translateY(-30%) scale(1.25)', opacity: 1, offset: .25}, {transform: 'translateY(-50%)', opacity: 1, offset: .7}, {transform: 'translateY(-90%)', opacity: 0}], {duration: 900, fill: 'forwards', easing: 'ease-out'});
      if(d != null){ const x = [0, 1, 0, -1][d], y = [-1, 0, 1, 0][d], to = (k, sc)=> `translate(${x * k}%, ${y * k}%) ${sc}`; face.animate([{transform: 'none', filter: 'none'}, {transform: to(30, 'scale(1)'), filter: 'none', offset: .2}, {transform: to(-16, 'translateY(-26%) scale(.92,1.1)'), filter: 'brightness(1.7) sepia(1) saturate(4) hue-rotate(-25deg)', offset: .45}, {transform: to(-6, 'scale(1.12,.86)'), filter: 'none', offset: .75}, {transform: 'none', filter: 'none'}], {duration: 460, easing: 'ease-out'}); } }
    line.classList.remove('is-tip'); line.textContent = TX('ui.pk-burn', {n: s.n + burns}); line.classList.add('is-burn'); clearTimeout(calm); calm = setTimeout(()=>{ if(!left && !over) tell(); }, 1900); }
  function ghost(){ bd.querySelectorAll('.is-ghost').forEach(e=> e.remove()); if(!s.je.length) return; for(let d = 0; d < 4; d++) if(s.je.includes(R.next(L, s.at, d))){ const n = R.move(L, s, d); if(n && !n.dry.includes(n.end)) sprite('is-jelly is-ghost', 16, n.end); } }
  function slid(x, d, n, far, ms){
    const e = x.el, im = [...e.querySelectorAll('.pk-i')], flat = d % 2 ? k=> `scale(${1 - k},${1 + k * .8})` : k=> `scale(${1 + k * .8},${1 - k})`; e.style.transitionDuration = ms + 'ms'; if(pzCalm()) return; sfx('drip');
    im.forEach(i=> i.animate([{transform: flat(.26)}, {transform: flat(-.2), offset: .3}, {transform: flat(-.24)}], {duration: ms, easing: 'ease-out'}));
    setTimeout(()=>{ if(left || x.i !== n.end) return; sfx(far > 1 ? 'mysteryBoing' : 'drip'); im.forEach(i=> i.animate([{transform: flat(.34)}, {transform: flat(-.2), offset: .28}, {transform: flat(.13), offset: .52}, {transform: flat(-.07), offset: .76}, {transform: 'none'}], {duration: 560, easing: 'ease-in-out'}));
      const by = stones.find(z=> z.i === R.next(L, n.end, d)); if(by) by.el.querySelectorAll('.pk-i').forEach(i=> i.animate([{translate: '0 0'}, {translate: `${[0, 9, 0, -9][d]}% ${[-9, 0, 9, 0][d]}%`}, {translate: '0 0'}], {duration: 190, easing: 'ease-out'})); }, ms); }
  const hop = (k)=>{ if(!pzCalm()) face.animate(k, {duration: 150, easing: 'ease-out'}); };
  function step(d){ const was = s, n = R.move(L, s, d), to0 = R.next(L, s.at, d); if(d === 1 || d === 3) hero.classList.toggle('is-left', d === 3);
    if(!n){ queue = []; const to = to0; if(R.hot(L, s, to)){ if(!soft) burn(to, d); return false; } hop([{translate: '0 0'}, {translate: `${[0, 12, 0, -12][d]}% ${[-12, 0, 12, 0][d]}%`}, {translate: '0 0'}]); if(s.st.includes(to) || s.je.includes(to)) sfx('dullTap'); return false; }
    s = n; moves.push(d); const pushed = n.n > was.n;
    if(pushed){ const x = stones.find(z=> z.i === n.from), to = n.end, far = Math.abs(to - n.from) / (d % 2 ? 1 : L.w), jelly = x && x.k === 'je', ms = jelly ? 110 + far * 62 : 170; if(x){ x.i = to; x.el.classList.remove('is-new'); if(jelly) slid(x, d, n, far, ms); xy(x.el, to); if(n.dry.length > was.dry.length){ setTimeout(()=>{ if(!left){ draw(); sfx('dullTap'); } }, ms); } }
      n.put.forEach(i=> setTimeout(()=>{ if(!left) douse(fires.find(f=> f.i === i), true); }, pzCalm() ? 0 : ms * Math.abs(i - n.from) / (d % 2 ? 1 : L.w) / far - 40)); if(!jelly) sfx('crateThunk'); stuck = !R.solve(L, s); }
    ghost(); lean(); hero.classList.remove('is-new'); xy(hero, s.at); if(dark) xy(dark, s.at); hop([{transform: 'none'}, {transform: pushed ? 'scale(1.1,.9)' : 'translateY(-16%) scale(.96,1.05)', offset: .5}, {transform: 'none'}]);
    if(n.got && !was.got){ sfx('crystalTing'); draw(); }
    act('undo').disabled = act('again').disabled = false; if(stuck) queue = []; save(); if(R.done(L, s)) return win(), false;
    if(s.at === L.b && !s.got){ say(T('need'), true); queue = []; return false; } tell(); return true; }
  const pump = ()=>{ timer = 0; if(over || left || !queue.length) return; if(step(queue.shift()) !== false && queue.length) timer = setTimeout(pump, pzCalm() ? 0 : 135); else if(queue.length) queue = []; };
  let soft = false; const go = (ds, held)=>{ if(over) return; queue = ds; soft = !!held; if(!timer) pump(); };
  const walk = to=>{ const seen = new Map([[s.at, []]]), q = [s.at]; while(q.length){ const at = q.shift(); if(at === to) return seen.get(at); for(let d = 0; d < 4; d++){ const n = R.next(L, at, d); if(n < 0 || seen.has(n) || s.st.includes(n) || s.je.includes(n)) continue; const t = R.move(L, Object.assign({}, s, {at}), d); if(t){ seen.set(n, seen.get(at).concat([d])); q.push(n); } } } return null; };
  const tapAt = i=>{ const d = [0, 1, 2, 3].find(k=> R.next(L, s.at, k) === i); if(R.hot(L, s, i)) return burn(i, d); if(d != null) return go([d]); const w = walk(i); if(w) return go(w);
    if(s.st.includes(i) || s.je.includes(i)){ const best = [0, 1, 2, 3].map(k=> walk(R.next(L, i, k))).filter(Boolean).sort((a, b)=> a.length - b.length)[0]; if(best && best.length) go(best); } };
  const undo = all=>{ if(over || !(moves.length || (all && burns))) return; if(all) burns = 0;   queue = []; let k = 0, z = L.start; if(!all) moves.forEach((d, i)=>{ const n = R.move(L, z, d); if(n.n > z.n) k = i; z = n; });
    moves = moves.slice(0, k); s = R.play(L, moves); stuck = s.n > 0 && !R.solve(L, s); undone = true; draw(); save(); tell(); sfx('uiClick'); };
  const hint = ()=>{ if(stuck) return tell(); const a = R.solve(L, s), q = a && nextPush(a.path); if(q){ tell(); arrow(q.at, q.d); say(TX('ui.pk-hint'), true); } else if(a) say(TX('ui.pk-hint-go'), true); };
  async function win(){ over = true; arrowOff(); clearInterval(clock); const n = s.n + burns, before = pzLoad().s[p.id], x0 = loadXp().xp; draw(); say(''); scr.querySelectorAll('.pk-acts button, [data-k="skip"]').forEach(b=> b.disabled = true);
    const paid = pzSolve(p, {won: true, pushes: n}); pkStore(p.id);
    if(!pzCalm()){ await sleep(150); if(kin || c.exit === 'sign' || c.exit === 'boat') (kin ? [hero, exit] : [hero]).forEach((e, k)=> e.firstChild.animate([{transform: 'none'}, {transform: 'translateY(-26%) scale(.95,1.06)'}, {transform: 'none'}, {transform: 'translateY(-16%)'}, {transform: 'none'}], {duration: 620, delay: k * 120, easing: 'ease-in-out'}));
      if(c.exit === 'door'){ sfx('crystalTing'); face.animate([{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'translateY(-20%) scale(.7)'}], {duration: 520, fill: 'forwards'}); }
      if(c.exit === 'spring') await pkFlood(bd, L, exit, hero); else await sleep(700); } else if(c.exit === 'spring') await pkFlood(bd, L, exit, hero);
    const out = await paid, xp = (before ? 0 : 50) + (out.stars >= 3 && !(before && before.stars >= 3) ? 25 : 0); soonCheckMilestones(); if(left) return;
    pzEnd(p, {won: true, out, xp, finds: `<i class="pk-hero" aria-hidden="true" style="${pkAt(c.hero[1], true)}; --sheet:url('${escapeAttr(wayArtUrl('pz-rocks'))}')"></i>`, rows: pkSay(c.who, T('out')), line: TX('ui.pk-count', {n, m: c.par}), retry: out.stars < 3 || n > c.par ? ()=> { close(true); pzRocks(p, onClose); } : null,
      leave: ()=>{ close(); pl1NoteXpForMap({mode: 'puzzle', winner: 1, xpBefore: x0}); }}); }
  const skip = async ()=>{ close(true); const S = wayScene({map: p.mapId, art: c.art, word: '🪨', name: TX(p.title), move: 'hop'}); await S.ask({who: c.who, text: T('out')}, [TX('ui.way-back')]); S.close(); if(onClose) onClose(); };
  const close = quiet=>{ if(left) return; left = true; clearInterval(clock); clearTimeout(timer); clearTimeout(calm); if(!over) save(); scr.remove(); document.body.classList.remove('pz-open'); document.removeEventListener('keydown', key, true); removeEventListener('resize', fit); if(!quiet){ try{ back && back.isConnected && back.focus({preventScroll: true}); }catch(e){} if(onClose) onClose(); } };
  const key = e=>{ if(document.querySelector('.pz-rw, .rr-stage') || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, d = PK_DIR[k];
    if(k === 'Escape'){ e.stopPropagation(); close(); } else if(d != null){ e.preventDefault(); e.stopPropagation(); go([d], e.repeat); } else if(k === 'z' || k === 'Backspace' || k === 'u'){ e.preventDefault(); undo(); }
    else if(k === 'Tab'){ const f = [bd, ...scr.querySelectorAll('button:not(:disabled):not([hidden])')], i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } };
  let down = null; const where = e=>{ const r = bd.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * L.w), y = Math.floor((e.clientY - r.top) / r.height * L.h); return x < 0 || y < 0 || x >= L.w || y >= L.h ? -1 : y * L.w + x; };
  let over0 = -1; const aim = i=>{ if(i !== over0 && fires.length){ over0 = i; lean(i); } }; bd.addEventListener('pointerleave', ()=> aim(-1));
  bd.addEventListener('pointerdown', e=>{ aim(where(e)); down = [e.clientX, e.clientY]; try{ bd.setPointerCapture(e.pointerId); }catch(_){} });
  bd.addEventListener('pointermove', e=>{ aim(where(e)); if(!down) return; const dx = e.clientX - down[0], dy = e.clientY - down[1]; if(Math.max(Math.abs(dx), Math.abs(dy)) < 26) return; const more = down.slid; down = [e.clientX, e.clientY]; down.slid = true; go([Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 1 : 3 : dy > 0 ? 2 : 0], more); });
  bd.addEventListener('pointerup', e=>{ const d = down; down = null; if(e.pointerType !== 'mouse') over0 = -1, lean(); if(d && !d.slid){ const i = where(e); if(i >= 0) tapAt(i); } }); bd.addEventListener('pointercancel', ()=>{ down = null; aim(-1); });
  scr.addEventListener('click', e=>{ if(e.target.closest('.pz-x')) return close(); const b = e.target.closest('[data-k]'); if(!b || over) return; ({undo: ()=> undo(), again: ()=> undo(true), hint, skip})[b.dataset.k](); });
  const clock = setInterval(()=>{ if(!scr.isConnected || document.hidden || over) return; ms += 1000; if(ms >= PK_HINT_MS) act('hint').hidden = false; if(ms % 10000 === 0) save(); }, 1000);
  document.body.appendChild(scr); document.body.classList.add('pz-open'); document.addEventListener('keydown', key, true); addEventListener('resize', fit); fit(); pkPaint(bd.querySelector('canvas'), L, c.look);
  stuck = s.n > 0 && !R.solve(L, s); act('hint').hidden = ms < PK_HINT_MS; draw(true); tell(); bd.focus({preventScroll: true}); requestAnimationFrame(()=> bd.querySelectorAll('.is-new').forEach(e=> e.classList.remove('is-new')));
}
async function pkFlood(bd, L, exit, hero){
  const f = document.createElement('i'), x = (L.b % L.w + .5) / L.w * 100 + '%', y = (Math.floor(L.b / L.w) + .5) / L.h * 100 + '%', still = pzCalm(), cv = document.createElement('canvas'), g = cv.getContext('2d'); f.className = 'pk-flood'; cv.width = cv.height = 48;
  const dot = (x, y, col)=>{ g.fillStyle = col; g.fillRect(x % 48, y % 48, 1, 1); }; for(let x = 0; x < 48; x++) for(let y = 0; y < 48; y++) if((y + 48 - Math.floor(x / 3)) % 16 < 6) dot(x, y, 'rgba(170,236,244,.17)');
  [[2, 6, 15], [27, 6, 11], [14, 20, 20], [40, 22, 13], [5, 34, 12], [26, 37, 17]].forEach(([x, y, w], i)=>{ for(let k = 0; k < w; k++){ const d = y + Math.floor((x + k) / 3) - Math.floor(x / 3); dot(x + k, d, i % 2 ? 'rgba(200,240,242,.42)' : 'rgba(232,252,250,.6)'); dot(x + k + 2, d + 1, 'rgba(10,70,104,.22)'); } });
  f.innerHTML = `<i style="background-image:url(${cv.toDataURL()})"></i>`; bd.insertBefore(f, bd.children[1]); exit.firstChild.style.setProperty('--c', 8);
  try{ SoundKit.drip && SoundKit.drip(); SoundKit.splash && SoundKit.splash(); }catch(e){} const at = r=> `circle(${r}% at ${x} ${y})`; if(still){ await sleep(1400); f.remove(); exit.firstChild.style.setProperty('--c', 7); return; }
  f.animate([{clipPath: at(0)}, {clipPath: at(140), offset: .32}, {clipPath: at(140), offset: .72}, {clipPath: at(0)}], {duration: 3000, easing: 'ease-in-out', fill: 'forwards'});
  hero.firstChild.animate([{transform: 'none'}, {transform: 'translateY(-14%) rotate(-5deg)'}, {transform: 'translateY(-4%) rotate(5deg)'}, {transform: 'translateY(-14%) rotate(-4deg)'}, {transform: 'translateY(-4%) rotate(4deg)'}, {transform: 'none'}], {duration: 2700}); await sleep(2950); f.remove(); exit.firstChild.style.setProperty('--c', 7);
}
async function pkCall(p, canvas){
  const id = 'pzcall:' + p.id; if(loadDialogueFlags()[id] || storyScenesMode() !== 'full' || !loadTutorialDone()) return; await sleep(2600);
  const map = CONQUEST_MAPS.find(m=> m.id === p.mapId); if(!canvas.isConnected || !(await s1lWhenFree(map, storyTwoHold)) || !canvas.isConnected || loadDialogueFlags()[id] || document.getElementById('pzScreen')) return;
  DIALOGUES[id] = {lines: [{who: p.content.who, text: TX(p.line)}]}; setDialogueFlag(id, true); playDialogue(id, {force: true});
}
var WAY_MOVES = {
  hop:    [[{transform:'translateY(0) scale(.7,.5)', opacity:0}, {transform:'translateY(-34px) scale(.96,1.08)', opacity:1, offset:.5}, {transform:'none'}], 460, 'crateThunk'],
  sway:   [[{transform:'rotate(-11deg)'}, {transform:'rotate(8deg)', offset:.4}, {transform:'rotate(-4deg)', offset:.72}, {transform:'none'}], 640, 'branchRustle'],
  glow:   [[{transform:'scale(.94)', opacity:.25}, {transform:'scale(1.04)', opacity:1, offset:.6}, {transform:'none'}], 640, 'crystalTing'],
  sidle:  [[{transform:'translateX(-120px)', opacity:0}, {transform:'translateX(16px)', opacity:1, offset:.6}, {transform:'translateX(-6px)', offset:.8}, {transform:'none'}], 560, 'bushRustle'],
  splash: [[{transform:'translateY(60px) rotate(-10deg)', opacity:0}, {transform:'translateY(-26px) rotate(6deg)', opacity:1, offset:.55}, {transform:'none'}], 600, 'drip'],
  drop:   [[{transform:'translateY(-320px)', opacity:1}, {transform:'translateY(0) scale(1.1,.86)', offset:.62}, {transform:'translateY(-10px) scale(.98,1.03)', offset:.8}, {transform:'none'}], 520, 'crateThunk'],
  flutter:[[{transform:'translate(150px,-240px) rotate(18deg)', opacity:0}, {transform:'translate(-60px,-120px) rotate(-14deg)', opacity:1, offset:.45}, {transform:'translate(26px,-36px) rotate(8deg)', offset:.75}, {transform:'none'}], 680, 'featherFlutter'],
  roll:   [[{transform:'translateX(-75vw) rotate(-3deg)'}, {transform:'translateX(-28vw) translateY(-7px) rotate(2deg)', offset:.45}, {transform:'translateX(-9vw) rotate(-2deg)', offset:.75}, {transform:'none'}], 680, 'merchantBell'],
  peek:   [[{transform:'translateY(70px) scale(.3)', opacity:0}, {transform:'translateY(18px) scale(.6)', opacity:1, offset:.45}, {transform:'translateY(-12px) scale(1.06)', offset:.8}, {transform:'none'}], 640, 'bubble'],
  bow:    [[{transform:'none'}, {transform:'scale(1.12,.6)', offset:.4}, {transform:'scale(1.12,.6)', offset:.62}, {transform:'none'}], 690, 'bubble'],
  wave:   [[{transform:'none'}, {transform:'rotate(17deg)', offset:.2}, {transform:'rotate(-15deg)', offset:.5}, {transform:'rotate(12deg)', offset:.76}, {transform:'none'}], 690, 'bubble'],
  spin:   [[{transform:'none'}, {transform:'scaleX(-1)', offset:.25}, {transform:'none', offset:.5}, {transform:'scaleX(-1)', offset:.75}, {transform:'none'}], 690, 'bubble'],
  lob:    [[{transform:'none'}, {transform:'rotate(-9deg)', offset:.3}, {transform:'rotate(13deg) translateY(-12px)', offset:.48}, {transform:'rotate(-3deg)', offset:.75}, {transform:'none'}], 640, 'crateThunk'],
  jolt:   [[{transform:'none'}, {transform:'translate(-14px,6px)', offset:.2}, {transform:'translate(12px,-4px)', offset:.45}, {transform:'translate(-7px,3px)', offset:.7}, {transform:'none'}], 520, 'crateThunk'],
  leap:   [[{transform:'translate(85vw,-70px) rotate(24deg) scale(.6)', opacity:1}, {transform:'translate(-14px,0) rotate(-7deg) scale(1.18)', offset:.6}, {transform:'none'}], 420, ''],
};
var WAY_CURIO = {signpost:'sidle', scarecrow:'sway', beehive:'sway', crab:'sidle', lantern:'glow', ashcairn:'glow', peddler:'roll', echo:'glow', glowpool:'glow', baobab:'sway', icefish:'splash', shell:'glow', wreck:'sway', wisp:'glow',
  anvil:'drop', eyrie:'sway', banner:'sway', kelpknot:'splash', thread:'drop', cartwheel:'roll', wolfsbane:'sidle', glassrose:'glow',
  'open-ocean-hermit-crab':'sidle', 'electric-ray':'glow', 'courier-pigeon':'flutter', pool:'glow', 'ammonite-fossil':'glow', 'snow-owl-sentinel':'flutter', 'octopus-tactician':'peek', 'garden-tiger-moth':'wave', 'slow-loris':'peek', 'trebuchet-crew':'sway', 'snow-ermine':'sidle', 'snow-leopard':'glow'};
var WAY_SPOT = {backpack:'flutter', fieldkit:'drop', shop:'roll', shop2:'roll', shop3:'roll', shop4:'roll', shop5:'roll', hamper:'roll', wanderer:'sidle', market:'drop', codex:'flutter', gauntlet:'drop', raid:'sway', nest:'sway', forge:'glow'};
var WAY_SMALL = ['lantern', 'shell', 'beehive', 'wisp', 'thread', 'bottle'];
var wayOpenNow = null;
function wayStyle(){
  if(document.getElementById('wayStyle')) return;
  const s = document.createElement('style'); s.id = 'wayStyle';
  s.textContent = `
.way-scene{position:fixed; inset:0; z-index:1200; display:flex; flex-direction:column; align-items:center; justify-content:flex-end; overflow:hidden; background:#140f0a; color:#fff4dc; padding:0;}
.way-scene[hidden]{display:none;} .way-scene:focus{outline:none;}
.way-scene, .pz-screen{--ink:#fff4dc; --ink-muted:#e9dcc0; --ink-soft:#e9dcc0;} /* always a dark ground: shared pieces (skill lines) read the light inks in both themes */
.way-bg{position:absolute; inset:-6%; /* the pictures carry a border of up to 12 of their 256 px: it stays outside the screen */ background:var(--way-bg) center 40% / cover no-repeat #2a2118; image-rendering:pixelated;}
.way-shade{position:absolute; inset:0; background:linear-gradient(180deg, rgba(14,9,5,.42) 0, rgba(14,9,5,0) 16%, rgba(14,9,5,0) 40%, rgba(14,9,5,.8) 66%, rgba(14,9,5,.95) 100%);}
:root[data-theme="dark"] .way-bg{filter:brightness(.72);}
@media (prefers-color-scheme:dark){ :root:not([data-theme="light"]) .way-bg{filter:brightness(.72);} }
.way-x{position:absolute; z-index:3; top:calc(12px + env(safe-area-inset-top, 0px)); left:12px; width:44px; height:44px; padding:0; border:0; border-radius:50%; background:rgba(20,14,9,.78); color:#fff4dc; font:800 18px/1 'Baloo 2',system-ui,sans-serif; cursor:pointer;}
.way-stage{position:relative; z-index:1; flex:0 0 auto; width:100%; height:clamp(170px, 34vh, 330px); display:flex; align-items:flex-end; justify-content:center; pointer-events:none;}
.way-stage > i{position:absolute; left:50%; pointer-events:none;}
.way-under{bottom:-9px; width:210px; height:26px; margin-left:-105px; border-radius:50%; background:radial-gradient(closest-side, rgba(0,0,0,.58), rgba(0,0,0,0));}
.way-light{bottom:-30px; width:380px; height:380px; margin-left:-190px; border-radius:50%; opacity:0; background:radial-gradient(closest-side, rgba(255,226,150,.75), rgba(255,200,100,.28) 45%, rgba(255,190,90,0));}
.way-scene.is-lit .way-light{opacity:.8;}
.way-ring{bottom:-12px; width:170px; height:44px; margin-left:-85px; border-radius:50%; border:3px solid rgba(220,244,255,.85); opacity:0;}
.way-hero{position:relative; height:100%; max-width:min(82vw, 440px); object-fit:contain; object-position:50% 100%; image-rendering:pixelated; transform-origin:50% 100%;}
.way-hero.is-small{height:62%;}
.way-hero.is-word{height:auto; font-size:120px; line-height:1.2;}
.way-foot{position:relative; z-index:2; width:100%; max-width:480px; box-sizing:border-box; display:flex; flex-direction:column; gap:12px; padding:20px 20px calc(24px + env(safe-area-inset-bottom, 0px));}
.way-foot::before, .way-scene .npc-prompt::before{content:''; position:absolute; z-index:-1; top:-16px; bottom:0; left:50%; width:100vw; margin-left:-50vw; pointer-events:none; background:linear-gradient(180deg, rgba(14,9,5,0), rgba(14,9,5,.84) 36px, rgba(14,9,5,.94));} /* the words never sit on the art, whatever their length */
.way-scene.is-ambush .way-foot::before{background:linear-gradient(180deg, rgba(48,6,3,0), rgba(48,6,3,.84) 36px, rgba(30,4,2,.94)); bottom:-50vh;}
.way-foot h2{margin:0; text-align:center; font:800 30px/1.1 'Baloo 2',system-ui,sans-serif; color:#fff4dc; text-shadow:0 2px 6px rgba(0,0,0,.7);}
.way-say{display:flex; align-items:center; gap:12px; min-height:122px;} .way-say.is-plain{justify-content:center; text-align:center; min-height:76px;}
.way-say img{flex:none; width:72px; height:72px; object-fit:contain; object-position:50% 100%; image-rendering:pixelated;}
.way-say img.is-round{width:60px; height:60px; border-radius:50%; object-fit:cover; box-shadow:0 0 0 2px #e0b85a;}
.way-say p{margin:0; font-size:18px; line-height:1.4;} .way-say.is-plain p{text-wrap:balance;}
.way-say b{display:block; font:800 15px/1.3 'Baloo 2',system-ui,sans-serif; color:#ffd56e;}
.way-gift{display:flex; justify-content:center; text-align:center; gap:20px; margin:0; font:800 22px/1.2 'Baloo 2',system-ui,sans-serif; color:#ffd56e;}
.way-acts{display:flex; flex-direction:column; gap:8px;}
.way-go, .way-alt{min-height:52px; padding:8px 18px; border:0; border-radius:16px; font:800 18px/1.2 'Baloo 2',system-ui,sans-serif; cursor:pointer;}
.way-go{background:#f0b93f; color:#2b1a08; box-shadow:0 4px 0 #a06e16;}
.way-go:active{transform:translateY(3px); box-shadow:0 1px 0 #a06e16;}
.way-alt{min-height:44px; background:none; color:#ffe9bd; font-size:15px;}
.way-go:focus-visible, .way-alt:focus-visible, .way-x:focus-visible{outline:3px solid #fff4dc; outline-offset:2px;}
.way-even{min-height:48px; padding:8px 18px; border:0; border-radius:16px; background:rgba(255,233,189,.17); color:#ffe9bd; font:800 17px/1.2 'Baloo 2',system-ui,sans-serif; cursor:pointer;} /* 2026-12-25 (MAPS2238): choices of equal weight, none lit */
.way-even:focus-visible{outline:3px solid #fff4dc; outline-offset:2px;}
.way-stage > .way-strew{bottom:-10px; width:min(94vw, 460px); transform:translateX(-50%); display:flex; justify-content:space-between;} .way-strew svg{display:block; width:34px; height:34px;} .way-strew span:nth-child(odd){transform:translateY(7px) rotate(38deg);} .way-strew span:nth-child(even){transform:rotate(-24deg);}
.way-stage > .way-prop{position:absolute; bottom:0; max-width:none; image-rendering:pixelated;}
.way-scene.is-dim .way-hero{filter:brightness(.42);} .way-scene.is-dim .way-light{opacity:0;}
@media (min-width:900px){ .way-stage{height:min(40vh, 380px);} .way-foot{padding-bottom:40px;} .way-scene::after{content:''; position:absolute; inset:auto 0 0; height:46%; pointer-events:none; background:radial-gradient(ellipse 46% 100% at 50% 100%, rgba(14,9,5,.55), rgba(14,9,5,0));} }
@media (max-height:640px){ .way-stage{height:26vh;} .way-foot{gap:8px; padding-top:12px;} .way-say{min-height:72px;} }
/* the Ambush: no button, no place to rest, straight into the fight */
.way-scene.is-ambush .way-shade{background:linear-gradient(180deg, rgba(70,8,4,.5) 0, rgba(70,8,4,0) 30%, rgba(48,6,3,.86) 58%, rgba(30,4,2,.96) 100%);}
.way-scene.is-ambush{justify-content:center;} .way-scene.is-ambush .way-foot{align-items:center; text-align:center; padding-bottom:12vh;} .way-scene.is-ambush h2{font-size:40px; color:#ffdf8a;}
.way-scene.is-ambush p{margin:0; font-size:18px;} .way-scene.is-ambush small{font-size:15px; color:#ffe9bd;}
.way-scene.is-out{opacity:0; transition:opacity .25s;}
/* the wandering merchant: his barrow is the scene (openWandererDeal keeps its own rows and buttons) */
.way-scene .npc-prompt{position:relative; z-index:2; display:block; width:100%; max-width:480px; box-sizing:border-box; padding:16px 20px calc(24px + env(safe-area-inset-bottom, 0px)); border-radius:0; background:none; color:#fff4dc; box-shadow:none; animation:none;}
.way-scene .npc-name{display:block; text-align:center; font:800 30px/1.1 'Baloo 2',system-ui,sans-serif;} .way-scene .npc-prompt p{margin:8px 0; text-align:center; font-size:18px;}
.way-scene .wd-offer{display:grid; grid-template-columns:1fr auto; gap:2px 12px; align-items:center; margin:0; padding:10px 0; border-radius:0; background:none; border-top:1px solid rgba(255,233,189,.22);}
.way-scene .wd-price{font-size:15px;} .way-scene .wd-offer .btn{grid-column:2; grid-row:1 / span 2; align-self:center; margin:0; min-height:48px;}
.way-scene .wd-offer .btn.primary{background:#f0b93f; color:#2b1a08; border:0; box-shadow:0 4px 0 #a06e16;}
.way-scene .wd-have{text-align:center; margin:4px 0 8px; font-size:14px;} .way-scene .wd-actions{justify-content:center;} .way-scene .wd-actions .btn{min-height:44px; background:none; border:0; box-shadow:none; color:#ffe9bd; font-size:15px;}
`;
  document.head.appendChild(s);
}
function wayBg(mapId){ const m = CONQUEST_MAPS.find(x=> x.id === mapId), pick = [mapId, MAP_ART_ALIAS[mapId], m && m.parent, 'm1'].find(x=> x && ART19_BF.has(x)); return artUrl('battlefields/' + pick); }
function wayHero(art, word){ const src = wayArtUrl(art); return src ? `<img class="way-hero${WAY_SMALL.includes(art) ? ' is-small' : ''}" src="${escapeAttr(src)}" alt="" data-fb="${escapeAttr(word || '')}" onerror="const s=document.createElement('span');s.className='way-hero is-word';s.textContent=this.dataset.fb;this.replaceWith(s)">` : `<span class="way-hero is-word" aria-hidden="true">${escapeHtml(word || '✨')}</span>`; }
function wayStageHTML(art, word){ return `<div class="way-stage" aria-hidden="true"><i class="way-light"></i><i class="way-ring"></i><i class="way-ring"></i><i class="way-under"></i>${wayHero(art, word)}</div>`; }
function wayBackHTML(mapId){ return `<i class="way-bg" style="--way-bg:url('${escapeAttr(wayBg(mapId))}')"></i><i class="way-shade"></i>`; }
function wayMove(scr, move){
  const m = WAY_MOVES[move] || WAY_MOVES.hop, hero = scr.querySelector('.way-hero'), runs = [];
  if(move === 'glow') scr.classList.add('is-lit');
  try{ if(m[2] && SoundKit[m[2]]) SoundKit[m[2]](); }catch(e){}
  if(pzCalm() || !hero || !hero.animate) return ()=>{};
  runs.push(hero.animate(m[0], {duration:m[1], easing:'cubic-bezier(.3,.7,.3,1)'}));
  if(move === 'glow') runs.push(scr.querySelector('.way-light').animate([{opacity:0, transform:'scale(.3)'}, {opacity:1, transform:'scale(1.1)', offset:.6}, {opacity:.8, transform:'none'}], {duration:m[1]}));
  if(move === 'splash' || move === 'drop' || move === 'hop') scr.querySelectorAll('.way-ring').forEach((r, i)=> runs.push(r.animate([{opacity:0, transform:'scale(.2)'}, {opacity:.9, transform:'scale(.6)', offset:.3}, {opacity:0, transform:'scale(1.7)'}], {duration:420, delay:move === 'splash' ? 40 + i * 130 : 220 + i * 40})));
  if(move === 'leap') runs.push(scr.querySelector('.way-bg').animate([{transform:'none'}, {transform:'translate(-9px,5px) scale(1.03)', offset:.62}, {transform:'translate(6px,-4px) scale(1.03)', offset:.78}, {transform:'none'}], {duration:560}));
  return ()=> runs.forEach(a=>{ try{ a.finish(); }catch(e){} });
}
function wayCount(scr, gifts){
  const g = scr.querySelector('.way-gift'); if(!g || !gifts || !gifts.length) return;
  g.hidden = false; g.innerHTML = gifts.map(x=> `<span>${x}</span>`).join('');
  if(!pzCalm()) g.querySelectorAll('span').forEach((x, i)=> x.animate([{transform:'translateY(-60px) scale(.3)', opacity:0}, {transform:'translateY(4px) scale(1.25)', opacity:1, offset:.6}, {transform:'none'}], {duration:420, delay:i * 80, fill:'backwards', easing:'cubic-bezier(.3,.7,.3,1)'}));
  try{ SoundKit.coinRegister(); }catch(e){}
}
function wayScene(o){
  wayStyle(); if(wayOpenNow) wayOpenNow.close();
  const scr = document.createElement('div'), back = document.activeElement; let done = null, gone = false;
  scr.className = 'way-scene'; scr.tabIndex = -1; scr.dataset.move = o.move || 'hop'; scr.setAttribute('role', 'dialog'); scr.setAttribute('aria-modal', 'true'); scr.setAttribute('aria-label', o.name);
  scr.innerHTML = `${wayBackHTML(o.map)}<button type="button" class="way-x" aria-label="${escapeAttr(TX('ui.pz-close'))}">✕</button>${wayStageHTML(o.art, o.word)}
    <div class="way-foot"><h2>${escapeHtml(o.name)}</h2><div class="way-say" aria-live="polite" hidden></div><p class="way-gift" hidden></p><div class="way-acts"></div></div>`;
  const tell = k=>{ const d = done; done = null; if(d) d(k); };
  const close = ()=>{ if(gone) return; gone = true; wayOpenNow = null; document.removeEventListener('keydown', onKey, true); clearInterval(watch); scr.remove(); document.body.classList.remove('pz-open'); try{ back && back.isConnected && back.focus({preventScroll:true}); }catch(e){} tell(-1); };
  const onKey = e=>{ if(e.key === 'Escape'){ e.stopPropagation(); close(); } else if((e.key === 'Enter' || e.key === ' ') && document.activeElement === scr){ e.preventDefault(); scr.click(); } else if(e.key === 'Tab'){ const f = [...scr.querySelectorAll('button')], i = f.indexOf(document.activeElement); e.preventDefault(); (f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length] || f[0]).focus(); } };
  const tab0 = currentTab, watch = setInterval(()=>{ if(currentTab !== tab0 || (matchState && !matchState.over)) close(); }, 300);
  document.body.appendChild(scr); document.body.classList.add('pz-open'); document.addEventListener('keydown', onKey, true);
  scr.querySelector('.way-x').onclick = close;
  let end = wayMove(scr, o.move);
  scr.addEventListener('pointerdown', ()=>{ end(); });
  scr.addEventListener('click', e=>{ if(e.target.closest('button')) return; const only = scr.querySelectorAll('.way-acts button'); if(only.length === 1) only[0].click(); });
  const S = {scr, close, tell, open: ()=> !gone, gift: g=> wayCount(scr, g), move: m=>{ end = wayMove(scr, m); },
    hero(art, move){ const h = scr.querySelector('.way-hero'); if(h) h.outerHTML = wayHero(art, ''); end = wayMove(scr, move); },
    ask(line, choices){
      if(gone) return Promise.resolve(-1);
      const say = scr.querySelector('.way-say'), acts = scr.querySelector('.way-acts');
      say.hidden = !line; if(line){ say.classList.toggle('is-plain', !line.who); const sp = line.who ? speakerFor(line.who) : null, d = sp && sp.card && getCardDefs()[sp.card], pt = sp && window.StoryUI && StoryUI.portrait ? StoryUI.portrait(line.who, sp.art || (d && d.art)) : null;
        const same = o.art && line.who && wayArtUrl(line.who) === wayArtUrl(o.art);
        say.innerHTML = `${pt && pt.src && !same ? `<img class="${pt.cut ? '' : 'is-round'}" src="${escapeAttr(pt.src)}" alt="">` : ''}<p>${sp ? `<b>${escapeHtml(sp.name)}</b>` : ''}<span>${escapeHtml(line.text)}</span></p>`;
        if(!pzCalm() && say.animate) say.animate([{opacity:0, transform:'translateY(8px)'}, {opacity:1, transform:'none'}], {duration:180, easing:'ease-out'}); }
      acts.innerHTML = choices.map((c, i)=> `<button type="button" class="${line.even && choices.length > 1 ? 'way-even' : i ? 'way-alt' : 'way-go'}">${escapeHtml(c)}</button>`).join('');
      const bs = [...acts.children]; bs.forEach((b, i)=> b.onclick = ()=>{ bs.forEach(x=> x.onclick = null); tell(i); }); scr.focus({preventScroll:true});
      return new Promise(r=>{ done = r; });
    }};
  wayOpenNow = S; return S;
}
async function wayTalk(S, id, last, onReply, c){
  const all = (dialogueScript(id) || {lines:[]}).lines, done = all.findIndex(l=> l.label === '@done'), L = done < 0 ? all : all.slice(0, done), at = {}, replies = [], used = new Set(); let act = null, offered = false, stay = false, i = 0, guard = 0;
  L.forEach((l, k)=>{ if(l.label) at[l.label] = k; });
  if(c){ const st = String(loadDialogueFlags()['cur:' + c.key] || ''); i = at['@' + (st[0] === '?' ? (curioIf(st.slice(1)) ? 'ready' : 'wait') : st)] || 0; }
  const after = (l, k)=> l.goto === '__end' ? L.length : l.goto && at[l.goto] != null ? at[l.goto] : k + 1;
  while(i < L.length && guard++ < 200){
    const l = L[i]; if(l.when && !curioIf(l.when)){ i++; continue; }
    if(l.act) act = l.act; stay = !!l.stay; wayKeep(c, l.keep); const endLine = c ? wayLine(S, l, c) : null;
    const ops = l.options && l.options.filter(o=> !used.has(o.label)), n = after(l, i), say = l.text && l.text.includes('{') ? Object.assign({}, l, {text:_t(l.text, {maps:mapsPassed() + 1, fights:(loadConquestProgress().completed || []).length})}) : l;
    const asked = S.ask(say, ops ? ops.map(o=> o.label) : [n < L.length ? 'Next' : offered && !act ? TX('ui.way-back') : last]), stop = endLine && endLine(), pick = await asked, dark = stop && stop();
    if(pick === -2){ i = at[l.wait[1]]; continue; }
    if(pick < 0) return {replies, act:null, left:true, stay};
    if(ops && c){ const o = ops[pick]; if(o.once) used.add(o.label);
      if(o.cost && !wayCost(S, o.cost)){ i = at[o.poor]; continue; }
      wayKeep(c, o.keep); if(o.done) setDialogueFlag('seen:' + c.dialogue, true); if(dark && o.dark){ i = at[o.dark]; continue; } }
    if(ops){ const o = ops[pick]; offered = offered || ops.some(x=> x.act); replies.push(o.label); if(o.act) act = o.act; if(onReply) onReply(o.label, S); i = o.goto && at[o.goto] != null ? at[o.goto] : i + 1; } else i = n;
  }
  return {replies, act, left:false, stay, declined:offered && !act};
}
function wayKeep(c, v){ if(c && v) setDialogueFlag('cur:' + c.key, v.replace(/wins\+(\d+)/, (m, n)=> 'wins=' + ((loadLifetimeStats().wins || 0) + +n))); }
function wayLook(S, c, l){ const p = c.paint && c.paint[loadDialogueFlags()['cur:' + c.key]], stage = S.scr.querySelector('.way-stage'), old = stage.querySelector('.way-prop'); let h = S.scr.querySelector('.way-hero');
  if(p && h && !String(h.src).includes(p)){ h.outerHTML = wayHero(p, c.icon); h = S.scr.querySelector('.way-hero'); } if(old) old.remove();
  const pr = c.prop && !(c.prop.gone && curioIf(c.prop.gone)) && c.prop; if(pr) stage.insertAdjacentHTML('beforeend', `<img class="way-prop" src="${escapeAttr(wayArtUrl(pr.art))}" alt="" style="${pr.css}">`);
  if(h) h.style.cssText = (pzCalm() ? '' : 'transition:clip-path .5s ease-out, opacity .4s, transform .4s;') + (pr && pr.hero || '') + (l && l.look || ''); return h; }
function wayCost(S, cost){ const ks = Object.keys(cost); if(ks.some(k=> (myCurrencies[k] || 0) < cost[k])) return false; ks.forEach(k=> myCurrencies[k] -= cost[k]); saveCurrencies(); S.gift(ks.map(k=> `${CURRENCY_META[k].glyph} −${cost[k]}`)); return true; }
function wayLine(S, l, c){
  if(l.hero) S.hero(l.hero, l.move || 'hop'); else if(l.move) S.move(l.move);
  const h = wayLook(S, c, l), stage = S.scr.querySelector('.way-stage'), old = stage.querySelector('.way-strew'); if(old) old.remove();
  if(l.strew) stage.insertAdjacentHTML('beforeend', `<i class="way-strew">${`<span>${CURRENCY_META.gold.glyph}</span>`.repeat(l.strew)}</i>`);
  if(l.gift && !S.paid){ S.paid = true; setDialogueFlag('seen:' + c.dialogue, true); Object.keys(l.gift).forEach(k=> grantCurrency(k, l.gift[k])); S.gift(Object.keys(l.gift).map(k=> `${CURRENCY_META[k].glyph} +${l.gift[k]}`)); }
  if(!l.wait && !l.blink) return null;
  return ()=>{ let t = 0, dark = false;
    if(l.wait){ t = setTimeout(()=> S.tell(-2), l.wait[0]); if(h && !pzCalm()) h.animate([{transform:'scale(.45)'}, {transform:'scale(.45)', offset:.2}, {transform:'none'}], {duration:l.wait[0], easing:'steps(9)'}); }
    if(l.blink){ S.scr.classList.add('is-lit'); t = setInterval(()=>{ dark = !dark; S.scr.classList.toggle('is-lit', !dark); S.scr.classList.toggle('is-dim', dark); const p = S.scr.querySelector('.way-say span'); if(p) p.textContent = _t(dark ? l.dark : l.text); }, l.blink); }
    return ()=>{ clearTimeout(t); clearInterval(t); S.scr.classList.remove('is-dim'); if(h) h.getAnimations().forEach(a=> a.cancel()); return dark; }; };
}
async function wayCurio(c, el){
  const flag = k=> loadDialogueFlags()[k + c[k === 'seen:' ? 'dialogue' : 'key']], isSeen = ()=> !!flag('seen:'), seen = isSeen(), was = flag('cur:'), S = wayScene({map:c.map, art:curioArt(c), word:c.icon, name:_t(c.name), move:WAY_CURIO[c.key]}); wayLook(S, c);
  if(seen){ const own = (dialogueScript(c.dialogue) || {lines:[]}).lines.find(l=> l.label === '@done' && curioIf(l.when)); if(own) wayLine(S, own, c);
    await S.ask(own || {text:_t(CURIO_AFTER[Math.floor(Math.random() * CURIO_AFTER.length)])}, [TX('ui.way-back')]); return S.close(); }
  const r = await wayTalk(S, c.dialogue, TX('ui.way-back'), null, c); S.close(); if((c.then || c.at || c.paint || r.stay) && (isSeen() || flag('cur:') !== was) && currentTab === 'play' && !(matchState && !matchState.over)) renderPlay();
  if(!isSeen() && (r.left || r.stay)) return;
  setDialogueFlag('seen:' + c.dialogue, true); if(el && el.isConnected){ fadeNewBang(el); el.classList.add('is-done'); }
  if(r.act) return performDialogueAct(r.act);
  if(HIDDEN_SKIRMISHES.some(h=> (h.reveal || {}).curiosity === c.dialogue)) renderPlay();
}
async function wayWell(el){
  const S = wayScene({map:'m1', art:'well', word:'🪣', name:TX('ui.fix3-old-well'), move:'splash'});
  if(loadDialogueFlags()['seen:well_m1']){ await S.ask({text:TX('toast.the-water-is-still-something-down')}, [TX('ui.way-back')]); return S.close(); }
  let paid = false;
  const r = await wayTalk(S, 'well_m1', TX('ui.way-back'), label=>{ if(label !== 'Toss in a leaf.' || paid) return; paid = true; setDialogueFlag('seen:well_m1', true);
    grantCurrency('gold', 25); saveCurrencies(); S.gift([mapleLeafIconHTML() + ' +25']); wayMove(S.scr, 'splash'); });
  S.close(); if(r.left && !paid) return;
  setDialogueFlag('seen:well_m1', true); if(el && el.isConnected){ fadeNewBang(el); el.classList.add('is-done'); }
}
async function waySmallCave(el){
  const S = wayScene({map:'m2', art:'cave', word:'🕳️', name:_t('A small cave'), move:'glow'}), n = ()=> Number(loadDialogueFlags()['cave_m2_talks'] || 0);
  if(n() >= CAVE_M2_LINES.length){ S.hero('dweller', 'peek'); await S.ask({text:_t('The cave dweller waves its little shell at you.')}, [TX('ui.way-back')]); return S.close(); }
  while(S.open()){
    const k = n(), last = k + 1 === CAVE_M2_LINES.length; setDialogueFlag('cave_m2_talks', k + 1); if(el && el.isConnected) fadeNewBang(el);
    if(last){ unlockCardForPlayer('tiny-cave-dweller', 'secret'); if(el && el.isConnected){ el.classList.remove('is-new'); el.classList.add('is-done'); } S.hero('dweller', 'peek'); S.gift([TX('toast.tiny-cave-dweller-joined-your-nest')]); }
    const pick = await S.ask({text:_t(CAVE_M2_LINES[k])}, last ? [TX('ui.way-back')] : [TX('ui.way-closer'), TX('ui.way-back')]);
    if(last || pick !== 0) break; try{ SoundKit.drip(); }catch(e){}
  }
  S.close();
}
async function wayCourier(id, mapId, el){
  const pack = getShopPacks().find(p=> p.id === id) || {};
  const S = wayScene({map:mapId, art:'courier', word:'🐭', name:_t(pack.name || ''), move:'drop'});
  const pick = await S.ask({who:'mouse', text:TX('ui.way-delivery')}, [TX('ui.way-open')]); S.close();
  if(pick === 0 && openFreePack(id) && el && el.isConnected) el.remove();
}
async function waySpot(sp, gifts){
  const S = wayScene({map:sp.map, art:sp.key, word:sp.icon, name:_t(sp.name), move:WAY_SPOT[sp.key]});
  if(gifts) S.gift(gifts);
  const r = DIALOGUES[sp.dialogue] ? await wayTalk(S, sp.dialogue, TX('ui.way-in')) : {left:(await S.ask(null, [TX('ui.way-in')])) < 0};
  S.close(); if(sp.dialogue) setDialogueFlag('seen:' + sp.dialogue, true);
  if(!r.left && !r.declined && !villageDoor(sp)) sp.go();
}
function wayGiver(map, canvas){
  if(!errandsOpen()) return; const e = loadErrands(), o = e.active.length < ERRANDS_MAX && e.offers.find(x=> !x.met)  , t = o && ERRAND_TEMPLATES.find(x=> x.id === o.tid); if(!t) return;
  const pawn = canvas.querySelector('.map-pawn'), sp = speakerFor(t.who), b = document.createElement('button');
  b.type = 'button'; b.className = 'map-spot pz-stop way-giver is-new'; b.setAttribute('aria-label', _t(sp.name));
  b.style.left = Math.max(10, Math.min(90, (pawn ? parseFloat(pawn.style.left) || 50 : 50) + 12)) + '%'; b.style.top = Math.max(12, Math.min(88, pawn ? parseFloat(pawn.style.top) || 50 : 50)) + '%';
  b.innerHTML = `<span class="map-spot-ico">${waySpriteHTML(t.who, sp.icon)}</span><span class="map-spot-new">!</span>`;
  b.onclick = ev=>{ ev.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit || mapTileBlocked(b)) return; wayErrand(t, map.id).then(ok=>{ if(ok && b.isConnected) b.remove(); }); };
  canvas.appendChild(b);
}
async function wayErrand(t, mapId){
  errandScript(t);
  const S = wayScene({map:mapId, art:t.who, word:speakerFor(t.who).icon, name:_t(t.title), move:'sidle'}), rw = errandReward(t);
  if(loadErrands().active.length >= ERRANDS_MAX){ await S.ask({text:`You have ${ERRANDS_MAX} quests already`}, [TX('ui.way-back')]); S.close(); return true; }
  S.gift([`✨ ${rw.dust}`, `${mapleLeafIconHTML()} ${rw.gold}`].concat(t.shard ? [escapeHtml(_t((getCardDefs()['iron-shard'] || {}).name || ''))] : []));
  const r = await wayTalk(S, 'errand:' + t.id, TX('ui.way-back'), label=>{ if(label === 'I’ll do it.' && acceptErrand(t.id)) wayMove(S.scr, 'hop'); });
  S.close(); if(!r.replies.length) return false;
  const e = loadErrands(); e.offers.forEach(x=>{ if(x.tid === t.id) x.met = true; }); saveErrands(e); return true;
}
function wayBarrow(ov, w){
  wayStyle(); ov.classList.add('way-scene'); ov.querySelectorAll('.way-bg, .way-shade, .way-stage, .way-x').forEach(x=> x.remove());
  const face = ov.querySelector('.npc-face'); if(face) face.remove();
  ov.insertAdjacentHTML('afterbegin', `${wayBackHTML(w.mapId)}<button type="button" class="way-x" aria-label="${escapeAttr(TX('ui.pz-close'))}">✕</button>${wayStageHTML(w.id, w.icon)}`);
  const bye = ()=> ov.querySelector('[data-wd-close]').click(); ov.querySelector('.way-x').onclick = bye; ov.tabIndex = -1;
  ov.onkeydown = e=>{ if(e.key === 'Escape' && !ov.hidden && ov.querySelector('[data-wd-close]')){ e.preventDefault(); e.stopPropagation(); bye(); } };
  wayMove(ov, 'roll');
}
function wayAmbush(el, hb, mapId){
  wayStyle(); if(!el.isConnected) return; const card = el.querySelector('.ambush-pop-card'); el.classList.add('way-scene', 'is-ambush');
  el.innerHTML = `${wayBackHTML(mapId)}${wayStageHTML(hb ? 'raider-bird' : 'raider-otter', hb ? '🐦' : '🦦')}<div class="way-foot">${card ? [...card.children].filter(x=> !x.classList.contains('ambush-pop-ico')).map(x=> x.outerHTML.replace(/^<h3>(.*)<\/h3>$/, '<h2>$1</h2>')).join('') : ''}</div>`;
  wayMove(el, 'leap');
}
