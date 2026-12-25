BramblewoodPuzzle.setData({"v":1,"world":1,"kinds":{"look":{"name":"ui.pz-kind-look","how":"ui.pz-how-look","icon":"🔍","content":"art (the map picture), glints [{x, y} in % of the map canvas, card (portrait sprite) or label (TX key) + icon, decoy}]"},"who":{"name":"ui.pz-kind-who","how":"ui.pz-how-who","icon":"🦉","content":"answer, clues (in order), crop {x, y, zoom} of the answer's portrait, names (shown order), mimic (a second lens)"},"paths":{"name":"ui.pz-kind-paths","how":"ui.pz-how-paths","icon":"🧩","content":"skin, w, h, tiles (start; letter + quarter turns: I L T X B O # S G), solution [row, col, turns], par (taps to the solution)"},"next":{"name":"ui.pz-kind-next","how":"ui.pz-how-next","icon":"🔮","content":"board {round, A, B: [{id, slot, hp, wait, st}], plays, hq, event}, ask {type units / number / one, side, what, choices}"},"drill":{"name":"ui.pz-kind-drill","how":"ui.pz-how-drill","icon":"🎖️","content":"foe (a fight of the map: its name, deck, leader, bramble, read from the map data), fields (that fight's), deck (the set deck), level (ref: the road's reference level), cpu, seed, byRound, keep"}},"puzzles":[{"id":"w1-mf-look","map":1,"mapId":"mf","side":false,"kind":"look","after":"1-1","teaches":["thorns","inspiring"],"reward":null,"rewardRarity":null,"title":"ui.pz-mf-look","line":"ui.pz-mf-look-q","tip":"ui.pz-mf-look-tip","content":{"art":"art/maps/mf.png","glints":[{"x":8,"y":14,"card":"hedgerow-shrew"},{"x":56,"y":12,"card":"cricket-drummer"},{"x":24,"y":92,"card":"slow-worm"}],"tipFirst":true}},{"id":"w1-mb-paths","map":2,"mapId":"mb","side":false,"kind":"paths","after":"2-1","teaches":["tide"],"reward":"minnow-skitter","rewardRarity":"common","title":"ui.pz-mb-paths","line":"ui.pz-mb-paths-q","tip":"ui.pz-mb-paths-tip","content":{"skin":"water","w":4,"h":4,"tiles":["I0 S0 L0 #0","I0 I0 I2 L2","L1 T0 L2 L2","G0 L3 L3 G0"],"solution":[[1,1,0],[2,0,1],[2,1,1],[2,2,1],[2,3,2],[3,1,0],[3,2,3]],"par":5,"seed":3912353570}},{"id":"w1-mq-who","map":3,"mapId":"mq","side":false,"kind":"who","after":"1-A-2","teaches":["nursing"],"reward":"abbey-goose","rewardRarity":"uncommon","title":"ui.pz-mq-who","line":"ui.pz-mq-who-q","tip":"ui.pz-mq-who-tip","content":{"answer":"abbey-goose","clues":["closeup","words","skills"],"crop":{"x":55,"y":30,"zoom":320},"names":["puddle-skimmer","old-shell","red-backed-salamander","abbey-goose"]}},{"id":"w1-mp-next","map":4,"mapId":"mp","side":false,"kind":"next","after":"2-A-3","teaches":["wet","thunderstorm"],"reward":"puddle-hopper","rewardRarity":"common","title":"ui.pz-mp-next","line":"ui.pz-mp-next-q","tip":"ui.pz-mp-next-tip","content":{"board":{"round":2,"A":[{"id":"duck-paddler","slot":0,"wait":2},{"id":"river-dolphin","slot":1,"wait":2}],"B":[{"id":"raft-spider","slot":0,"st":{"water":1}},{"id":"lotus-frog","slot":1,"st":{"water":1}},{"id":"water-vole","slot":-1,"st":{"water":1}},{"id":"beaver-builder","slot":2},{"id":"muskrat-reedgatherer","slot":3,"st":{"water":1}}],"event":{"kind":"lightning","side":"B","slot":0,"field":"thunderstorm"}},"ask":{"type":"units","side":"B","what":"damaged"}}},{"id":"w1-mc-look","map":5,"mapId":"mc","side":false,"kind":"look","after":"3-1","teaches":["flying"],"reward":"pigeon-peon","rewardRarity":"common","title":"ui.pz-mc-look","line":"ui.pz-mc-look-q","tip":"ui.pz-mc-look-tip","content":{"art":"art/maps/mc.png","glints":[{"x":22,"y":38,"label":"ui.pz-thing-egg","icon":"🥚"},{"x":55,"y":90,"label":"ui.pz-thing-egg","icon":"🥚"},{"x":92,"y":32,"label":"ui.pz-thing-egg","icon":"🥚"}]}},{"id":"w1-mw-drill","map":6,"mapId":"mw","side":false,"kind":"drill","after":"5-2","teaches":["ambush","gatorChannels"],"reward":"adder-ambusher","rewardRarity":"rare","title":"ui.pz-mw-drill","line":"ui.pz-mw-drill-q","tip":"ui.pz-mw-drill-tip","content":{"foe":"5-5","fields":["gatorChannels","tide"],"deck":{"mudpuppy":4,"marsh-mallow-hare":4,"raft-spider":4,"fire-ant-raft":4,"planarian-splitter":4},"level":"ref","cpu":1,"seed":12536,"byRound":8,"keep":"mudpuppy"}},{"id":"w1-m8-look","map":7,"mapId":"m8","side":false,"kind":"look","after":"6-1","teaches":["nocturnal"],"reward":"willow-o-wisp","rewardRarity":"uncommon","title":"ui.pz-m8-look","line":"ui.pz-m8-look-q","tip":"ui.pz-m8-look-tip","content":{"art":"art/maps/m8.png","glints":[{"x":10,"y":14,"label":"ui.pz-thing-firefly","icon":"✨"},{"x":90,"y":50,"label":"ui.pz-thing-firefly","icon":"✨"},{"x":20,"y":56,"label":"ui.pz-thing-firefly","icon":"✨"},{"x":64,"y":52,"label":"ui.pz-thing-coldlight","icon":"🟢","decoy":true}]}},{"id":"w1-mu-who","map":8,"mapId":"mu","side":false,"kind":"who","after":"7-1","teaches":["bleed","poison"],"reward":"bloodworm","rewardRarity":"common","title":"ui.pz-mu-who","line":"ui.pz-mu-who-q","tip":"ui.pz-mu-who-tip","content":{"answer":"bloodworm","clues":["closeup","words","skills"],"crop":{"x":28,"y":33,"zoom":350},"names":["fungus-gnat-cloud","baby-horned-capybara","bloodworm","bog-behemoth"]}},{"id":"w1-m4-paths","map":9,"mapId":"m4","side":false,"kind":"paths","after":"8-1","teaches":["illuminate"],"reward":"lantern-spark-fly","rewardRarity":"uncommon","title":"ui.pz-m4-paths","line":"ui.pz-m4-paths-q","tip":"ui.pz-m4-paths-tip","content":{"skin":"light","w":5,"h":5,"tiles":["S0 I1 L3 I0 I2","I3 I2 L0 L1 L1","L0 L1 I2 L3 L0","I3 L1 I2 I2 L1","L2 #0 #0 L2 G0"],"solution":[[1,0,0],[2,0,0],[2,1,2],[3,1,0],[3,2,1],[3,3,1],[3,4,2]],"par":8,"seed":3444352928}},{"id":"w1-mh-drill","map":10,"mapId":"mh","side":false,"kind":"drill","after":"12-1","teaches":["stealth","graspingBriars"],"reward":"smuggler-slingrat","rewardRarity":"uncommon","title":"ui.pz-mh-drill","line":"ui.pz-mh-drill-q","tip":"ui.pz-mh-drill-tip","content":{"foe":"12-6","fields":["graspingBriars"],"deck":{"cunning-vixen":4,"roe-deer":4,"fawn-scout":3,"field-crow":4,"terrier-pup":5},"level":"ref","cpu":1,"seed":69569,"byRound":8,"keep":"fawn-scout"}},{"id":"w1-mtg-next","map":11,"mapId":"mtg","side":false,"kind":"next","after":"25-3","teaches":["twinStrike","arrow"],"reward":"gatling-hog","rewardRarity":"rare","title":"ui.pz-mtg-next","line":"ui.pz-mtg-next-q","tip":"ui.pz-mtg-next-tip","content":{"board":{"round":2,"A":[{"id":"gatling-hog","slot":0,"wait":0}],"B":[{"id":"cottontail","slot":0,"wait":1}]},"ask":{"type":"number","side":"B","what":"brambleLoss","choices":[0,1,2,3,5]}}},{"id":"w1-mr-look","map":12,"mapId":"mr","side":false,"kind":"look","after":"13-1","teaches":["taunt","armor"],"reward":"pill-bug","rewardRarity":"uncommon","title":"ui.pz-mr-look","line":"ui.pz-mr-look-q","tip":"ui.pz-mr-look-tip","content":{"art":"art/maps/mr.png","glints":[{"x":8,"y":14,"card":"green-shield-bug"},{"x":34,"y":12,"card":"banana-slug"},{"x":76,"y":90,"card":"water-shrew"},{"x":92,"y":76,"card":"amber-cicada"}]}},{"id":"w1-mk-who","map":13,"mapId":"mk","side":false,"kind":"who","after":"9-1","teaches":["stealth"],"reward":"reed-dart-bittern","rewardRarity":"uncommon","title":"ui.pz-mk-who","line":"ui.pz-mk-who-q","tip":"ui.pz-mk-who-tip","content":{"answer":"reed-dart-bittern","clues":["closeup","words","skills"],"crop":{"x":52,"y":45,"zoom":450},"names":["jay-pilferer","mangrove-kingfisher","reed-dart-bittern","anhinga-spearbird"]}},{"id":"w1-m2-paths","map":14,"mapId":"m2","side":false,"kind":"paths","after":"4-1","teaches":["ink","wave"],"reward":"pufferfish-bulwark","rewardRarity":"common","title":"ui.pz-m2-paths","line":"ui.pz-m2-paths-q","tip":"ui.pz-m2-paths-tip","content":{"skin":"water","w":5,"h":5,"tiles":["#0 I1 #0 T3 G2","L0 L1 L3 L2 L1","S3 T1 L0 L2 L3","I3 L3 I1 I3 L2","#0 L3 T1 I0 G0"],"solution":[[1,1,1],[1,2,2],[1,3,1],[1,4,3],[2,1,1],[2,2,0],[2,3,3],[3,1,0],[3,2,1],[3,3,1],[3,4,2]],"par":10,"seed":1226055952}},{"id":"w1-m7-drill","map":15,"mapId":"m7","side":false,"kind":"drill","after":"10-1","teaches":["awash","evasive"],"reward":"colossal-squid","rewardRarity":"veryrare","title":"ui.pz-m7-drill","line":"ui.pz-m7-drill-q","tip":"ui.pz-m7-drill-tip","content":{"foe":"10-9","fields":["awash","tide"],"deck":{"dolphin-knight":2,"sea-turtle-elder":3,"giant-clam":3,"tidefolk-harpooner":3,"conch-crawler":3,"crown-of-thorns-star":3,"riptide-eel":3},"level":"ref","cpu":2,"seed":94936,"byRound":10,"keep":"sea-turtle-elder"}},{"id":"w1-ml-next","map":16,"mapId":"ml","side":false,"kind":"next","after":"15-1","teaches":["thorns","recoil"],"reward":"quill-thorn-boar","rewardRarity":"rare","title":"ui.pz-ml-next","line":"ui.pz-ml-next-q","tip":"ui.pz-ml-next-tip","content":{"board":{"round":2,"A":[{"id":"quill-thorn-boar","slot":0,"wait":0,"hp":7}],"B":[{"id":"hedgehog-scout","slot":0,"wait":0,"hp":9}]},"ask":{"type":"one","what":"moreHealth","choices":["A:0","B:0","tie"]}}},{"id":"w1-m5-who","map":17,"mapId":"m5","side":false,"kind":"who","after":"14-1","teaches":["evasive"],"reward":"springbok-pronker","rewardRarity":"common","title":"ui.pz-m5-who","line":"ui.pz-m5-who-q","tip":"ui.pz-m5-who-tip","content":{"answer":"springbok-pronker","clues":["closeup","words","skills"],"crop":{"x":40,"y":17,"zoom":450},"names":["springbok-pronker","roe-deer","pronghorn-racer","fawn-scout"]}},{"id":"w1-my-look","map":18,"mapId":"my","side":false,"kind":"look","after":"14-A-1","teaches":["pickpocket"],"reward":"raccoon-burglar","rewardRarity":"uncommon","title":"ui.pz-my-look","line":"ui.pz-my-look-q","tip":"ui.pz-my-look-tip","content":{"art":"art/maps/my.png","glints":[{"x":8,"y":10,"label":"ui.pz-thing-key","icon":"🔑"},{"x":76,"y":10,"label":"ui.pz-thing-ring","icon":"💍"},{"x":90,"y":48,"label":"ui.pz-thing-coin","icon":"🪙"},{"x":40,"y":56,"label":"ui.pz-thing-watch","icon":"⌚"}]}},{"id":"w1-md-paths","map":19,"mapId":"md","side":false,"kind":"paths","after":"18-1","teaches":["dry"],"reward":"barking-gecko-elder","rewardRarity":"uncommon","title":"ui.pz-md-paths","line":"ui.pz-md-paths-q","tip":"ui.pz-md-paths-tip","content":{"skin":"water","w":5,"h":5,"tiles":["#0 #0 S0 I0 I0","#0 I2 I0 L3 L1","I0 L2 I1 L3 I1","L1 I3 T0 L3 L3","G0 I0 L0 L0 G0"],"solution":[[1,2,0],[2,2,0],[3,0,1],[3,1,1],[3,2,1],[3,3,1],[3,4,2],[4,2,0],[4,3,3]],"par":10,"seed":1427612305}},{"id":"w1-mpd-drill","map":20,"mapId":"mpd","side":false,"kind":"drill","after":"18-A-2","teaches":["mirage","rage"],"reward":"shimmerwing-stag","rewardRarity":"veryrare","title":"ui.pz-mpd-drill","line":"ui.pz-mpd-drill-q","tip":"ui.pz-mpd-drill-tip","content":{"foe":"18-A-6","fields":["heatwave2","mirage"],"deck":{"dromedary":3,"fennec-fox":3,"pale-oryx":3,"horned-lizard":3,"barrel-cactus":2,"dune-jackal":3,"roadrunner-courier":3},"level":"ref","cpu":2,"seed":92827,"byRound":10,"keep":"fennec-fox"}},{"id":"w1-mpd-look","map":20,"mapId":"mpd","side":false,"kind":"look","after":"18-A-2","teaches":["mirage"],"reward":"rabid-jackal","rewardRarity":"uncommon","title":"ui.pz-mpd-look","line":"ui.pz-mpd-look-q","tip":"ui.pz-mpd-look-tip","content":{"art":"art/maps/mpd.png","glints":[{"x":18,"y":40,"label":"ui.pz-thing-bone","icon":"🦴"},{"x":70,"y":30,"label":"ui.pz-thing-bone","icon":"🦴"},{"x":92,"y":88,"label":"ui.pz-thing-bone","icon":"🦴"},{"x":24,"y":80,"label":"ui.pz-thing-bone","icon":"🦴"},{"x":68,"y":72,"label":"ui.pz-thing-bone","icon":"🦴"},{"x":38,"y":76,"label":"ui.pz-thing-mirage","icon":"🦴","decoy":true},{"x":72,"y":8,"label":"ui.pz-thing-mirage","icon":"🦴","decoy":true}]}},{"id":"w1-mt-next","map":21,"mapId":"mt","side":false,"kind":"next","after":"16-5","teaches":["ambush","pack"],"reward":"bramblewood-lynx","rewardRarity":"rare","title":"ui.pz-mt-next","line":"ui.pz-mt-next-q","tip":"ui.pz-mt-next-tip","content":{"board":{"round":2,"A":[{"id":"woodland-caribou","slot":0,"wait":0},{"id":"bramblewood-lynx","slot":1,"wait":0}],"B":[{"id":"timber-wolf-pack","slot":0,"wait":0,"hp":5}],"plays":{"B":[{"id":"timber-wolf-pack","slot":1}]}},"ask":{"type":"units","side":"B","what":"standing"}}},{"id":"w1-mn-look","map":21,"mapId":"mn","side":true,"kind":"look","after":"8-A-1","teaches":["illuminate"],"reward":"golden-magpie","rewardRarity":"uncommon","title":"ui.pz-mn-look","line":"ui.pz-mn-look-q","tip":"ui.pz-mn-look-tip","content":{"art":"art/maps/m4.png","glints":[{"x":8,"y":86,"label":"ui.pz-thing-coin","icon":"🪙"},{"x":36,"y":90,"label":"ui.pz-thing-ring","icon":"💍"},{"x":56,"y":10,"label":"ui.pz-thing-gem","icon":"💎"},{"x":90,"y":18,"label":"ui.pz-thing-key","icon":"🔑"},{"x":60,"y":74,"label":"ui.pz-thing-puddle","icon":"💧","decoy":true}]}},{"id":"w1-mfs-look","map":22,"mapId":"mfs","side":false,"kind":"look","after":"61-1","teaches":["frostbite","hibernate"],"reward":"frost-hare-sprinter","rewardRarity":"common","title":"ui.pz-mfs-look","line":"ui.pz-mfs-look-q","tip":"ui.pz-mfs-look-tip","content":{"art":"art/maps/mfs.png","glints":[{"x":90,"y":92,"label":"ui.pz-thing-fish","icon":"🐟"},{"x":8,"y":90,"label":"ui.pz-thing-feather","icon":"🪶"},{"x":88,"y":12,"label":"ui.pz-thing-shell","icon":"🐚"},{"x":12,"y":12,"label":"ui.pz-thing-mitten","icon":"🧤"},{"x":52,"y":68,"label":"ui.pz-thing-icesun","icon":"✨","decoy":true}]}},{"id":"w1-mtp-paths","map":23,"mapId":"mtp","side":false,"kind":"paths","after":"62-1","teaches":["tide","regen"],"reward":"polypodium-hydriforme","rewardRarity":"uncommon","title":"ui.pz-mtp-paths","line":"ui.pz-mtp-paths-q","tip":"ui.pz-mtp-paths-tip","content":{"skin":"water","w":6,"h":6,"tiles":["S0 I2 I0 L0 T0 G2","T3 L3 L2 T3 L2 L2","L1 B0 I3 I3 B0 L2","#0 T1 L1 L0 L1 I2","#0 I0 L3 L3 I0 I0","L3 G0 I3 L2 #0 G0"],"solution":[[1,0,3],[1,1,2],[1,4,1],[1,5,3],[2,0,0],[2,2,1],[2,3,1],[2,5,2],[3,1,3],[3,2,2],[3,3,1],[3,4,3],[3,5,0],[4,1,0],[4,2,0],[4,3,3],[4,5,0]],"par":17,"seed":3752795230}},{"id":"w1-mv-who","map":24,"mapId":"mv","side":false,"kind":"who","after":"11-A-1","teaches":["flying"],"reward":"pelican-diver","rewardRarity":"uncommon","title":"ui.pz-mv-who","line":"ui.pz-mv-who-q","tip":"ui.pz-mv-who-tip","content":{"answer":"pelican-diver","clues":["closeup","words","skills"],"crop":{"x":62,"y":78,"zoom":550},"names":["pelican-diver","gale-swift","owl-fletcher","jay-pilferer","anvil-thrush","pinecone-crossbill"]}},{"id":"w1-msr-drill","map":25,"mapId":"msr","side":false,"kind":"drill","after":"63-1","teaches":["oceanSwell","momentum"],"reward":null,"rewardRarity":null,"title":"ui.pz-msr-drill","line":"ui.pz-msr-drill-q","tip":"ui.pz-msr-drill-tip","content":{"foe":"63-7","fields":["thunderstorm","oceanSwell","windy"],"deck":{"great-barracuda":2,"coral-reef-shark":3,"hammerhead-shark":2,"reef-manta-glider":3,"humpback-elder":2,"sea-turtle-elder":3,"electric-ray":3,"narwhal-lancer":2},"level":"ref","cpu":2,"seed":3910,"byRound":9,"keep":"humpback-elder"}},{"id":"w1-mcq-paths","map":26,"mapId":"mcq","side":false,"kind":"paths","after":"64-1","teaches":["quarrying"],"reward":"tunnel-wyrm","rewardRarity":"uncommon","title":"ui.pz-mcq-paths","line":"ui.pz-mcq-paths-q","tip":"ui.pz-mcq-paths-tip","content":{"skin":"rails","w":6,"h":6,"tiles":["I2 S0 I3 I1 S0 L1","L3 L2 #0 I3 I2 I2","I2 L0 I1 L1 O3 L0","L2 B0 L3 L1 L3 #0","I1 I2 L2 O2 L2 L0","#0 G0 I2 L1 G0 I3"],"solution":[[1,0,1],[1,1,3],[1,4,0],[2,0,0],[2,1,1],[2,2,1],[2,3,2],[2,4,0],[3,0,0],[3,2,2],[3,3,0],[3,4,3],[4,1,0],[4,2,0],[4,3,3],[4,4,2]],"par":17,"seed":2232309791}},{"id":"w1-mbs-next","map":27,"mapId":"mbs","side":false,"kind":"next","after":"65-2","teaches":["puncture","embolden"],"reward":"meerkat-sentry","rewardRarity":"common","title":"ui.pz-mbs-next","line":"ui.pz-mbs-next-q","tip":"ui.pz-mbs-next-tip","content":{"board":{"round":2,"A":[{"id":"woodpecker-sapper","slot":0,"wait":0},{"id":"golden-pheasant","slot":1,"wait":0}],"B":[{"id":"goose-sentry","slot":0,"wait":1}],"hq":{"B":{"shield":1}}},"ask":{"type":"number","side":"B","what":"brambleLoss","choices":[0,1,2,3,4]}}},{"id":"w1-mpc-look","map":28,"mapId":"mpc","side":false,"kind":"look","after":"66-1","teaches":["mountainClimber"],"reward":"monitor-rambler","rewardRarity":"uncommon","title":"ui.pz-mpc-look","line":"ui.pz-mpc-look-q","tip":"ui.pz-mpc-look-tip","content":{"art":"art/maps/mpc.png","glints":[{"x":8,"y":12,"card":"horned-lizard"},{"x":92,"y":40,"card":"frillneck-duelist"},{"x":22,"y":72,"card":"collared-lizard-firekeeper"},{"x":88,"y":80,"card":"chuckwalla-waterbearer"},{"x":30,"y":12,"label":"ui.pz-thing-hat","icon":"👒"}]}},{"id":"w1-mdv-drill","map":29,"mapId":"mdv","side":false,"kind":"drill","after":"67-3","teaches":["injured","wither"],"reward":"brimstone-hound","rewardRarity":"uncommon","title":"ui.pz-mdv-drill","line":"ui.pz-mdv-drill-q","tip":"ui.pz-mdv-drill-tip","content":{"foe":"67-6","fields":["sandstorm","mirage"],"deck":{"ravenous-wolverine":3,"ember-jackal":3,"bramblewood-macaque":3,"quill-volley":3,"porcupine-roller":2,"thorny-devil":3,"tarantula-hawk":3},"level":"ref","cpu":2,"seed":89985,"byRound":9,"keep":"ember-jackal"}},{"id":"w1-mtr-who","map":30,"mapId":"mtr","side":false,"kind":"who","after":"68-1","teaches":["regen"],"reward":"bog-lungfish","rewardRarity":"common","title":"ui.pz-mtr-who","line":"ui.pz-mtr-who-q","tip":"ui.pz-mtr-who-tip","content":{"answer":"bog-lungfish","clues":["closeup","words","skills"],"crop":{"x":45,"y":60,"zoom":500},"names":["greenland-shark","electric-catfish","mangrove-mudskipper","hammerhead-shark","bog-lungfish","lionfish"]}},{"id":"w1-mbc-look","map":31,"mapId":"mbc","side":false,"kind":"look","after":"69-1","teaches":["excavate"],"reward":"nautilus-drifter","rewardRarity":"veryrare","title":"ui.pz-mbc-look","line":"ui.pz-mbc-look-q","tip":"ui.pz-mbc-look-tip","content":{"art":"art/maps/mbc.png","glints":[{"x":8,"y":12,"card":"trilobite-fossil"},{"x":72,"y":20,"card":"ammonite-fossil"},{"x":60,"y":50,"card":"raptor-fossil"},{"x":92,"y":56,"card":"sabretooth-fossil"},{"x":50,"y":92,"card":"nautilus-drifter","alive":true}]}},{"id":"w1-mrf-drill","map":32,"mapId":"mrf","side":false,"kind":"drill","after":"27-4","teaches":["bulwark","fortify","counterattack"],"reward":"feral-tuskboar","rewardRarity":"rare","title":"ui.pz-mrf-drill","line":"ui.pz-mrf-drill-q","tip":"ui.pz-mrf-drill-tip","content":{"foe":"27-7","fields":["fog","windy","longNight"],"deck":{"moat-snapper":3,"turtle-bastion":2,"great-gate":2,"shieldbearer-hound":3,"thornwood-palisade":3,"war-hound":2,"kamchatka-bear":2,"otter-riverguard":3},"level":"ref","cpu":2,"seed":86627,"byRound":9,"keep":"great-gate"}},{"id":"w1-mkf-who","map":33,"mapId":"mkf","side":false,"kind":"who","after":"70-2","teaches":["mimic"],"reward":"parrotfish","rewardRarity":"common","title":"ui.pz-mkf-who","line":"ui.pz-mkf-who-q","tip":"ui.pz-mkf-who-tip","content":{"answer":"parrotfish","clues":["closeup","words","skills"],"crop":{"x":32,"y":60,"zoom":550},"names":["moray-ambusher","parrotfish","sea-bass","silver-minnow","megalodon-fossil","cuttlefish-illusionist"],"mimic":{"card":"cuttlefish-illusionist","crop":{"x":50,"y":50,"zoom":550}}}},{"id":"w1-mdd-next","map":34,"mapId":"mdd","side":false,"kind":"next","after":"28-2","teaches":["dart","web"],"reward":"ant-warrior","rewardRarity":"uncommon","title":"ui.pz-mdd-next","line":"ui.pz-mdd-next-q","tip":"ui.pz-mdd-next-tip","content":{"board":{"round":2,"A":[{"id":"trapdoor-spider","slot":0,"wait":0}],"B":[{"id":"inkcoat-jaguar","slot":0,"wait":0,"hp":6},{"id":"boar-rampager","slot":1,"wait":0,"hp":3}],"plays":{"A":[{"id":"poison-dart-frog","slot":1}]}},"ask":{"type":"units","side":"B","what":"standing"}}},{"id":"w1-msf-paths","map":35,"mapId":"msf","side":false,"kind":"paths","after":"29-1","teaches":["blind"],"reward":"giant-water-bug","rewardRarity":"uncommon","title":"ui.pz-msf-paths","line":"ui.pz-msf-paths-q","tip":"ui.pz-msf-paths-tip","content":{"skin":"light","w":6,"h":6,"tiles":["S0 T2 #0 L1 #0 S0","I1 #0 T2 T1 L3 I1","I2 L1 L3 I3 L1 L2","L2 I3 I0 I3 B0 L3","L3 I2 O3 I0 L0 I2","G0 L1 #0 T1 I2 G0"],"solution":[[1,0,0],[1,5,0],[2,0,0],[2,4,1],[2,5,3],[3,0,0],[3,1,1],[3,2,1],[3,3,1],[3,5,2],[4,0,1],[4,1,1],[4,2,1],[4,3,1],[4,4,3],[4,5,0]],"par":18,"seed":2317537976}},{"id":"w1-mbk-look","map":36,"mapId":"mbk","side":false,"kind":"look","after":"71-1","teaches":["salvage"],"reward":"mire-rat","rewardRarity":"common","title":"ui.pz-mbk-look","line":"ui.pz-mbk-look-q","tip":"ui.pz-mbk-look-tip","content":{"art":"art/maps/mbk.png","glints":[{"x":8,"y":88,"label":"ui.pz-thing-gear","icon":"⚙️"},{"x":90,"y":86,"label":"ui.pz-thing-bolt","icon":"🔩"},{"x":92,"y":16,"label":"ui.pz-thing-rope","icon":"🪢"},{"x":44,"y":10,"label":"ui.pz-thing-wheel","icon":"🛞"},{"x":74,"y":62,"label":"ui.pz-thing-gear","icon":"⚙️"},{"x":40,"y":68,"label":"ui.pz-thing-puddle","icon":"💧","decoy":true}]}},{"id":"w1-mfj-paths","map":37,"mapId":"mfj","side":false,"kind":"paths","after":"72-1","teaches":["brittle"],"reward":"entoniscid-isopod","rewardRarity":"uncommon","title":"ui.pz-mfj-paths","line":"ui.pz-mfj-paths-q","tip":"ui.pz-mfj-paths-tip","content":{"skin":"ice","w":6,"h":6,"tiles":["L1 T1 I0 O0 L0 G2","L2 B0 I0 L2 L3 L2","S3 L1 I0 L0 O3 L2","#0 L3 I1 #0 I3 I2","T0 T1 T3 L0 I1 I1","T2 #0 I2 #0 I2 G0"],"solution":[[0,0,1],[0,1,0],[0,2,1],[0,3,3],[0,4,2],[1,0,0],[1,2,1],[1,3,2],[1,4,0],[1,5,3],[2,1,3],[2,3,0],[2,4,3],[2,5,2],[3,5,0],[4,5,0]],"par":17,"seed":3502480554}},{"id":"w1-m21-next","map":38,"mapId":"m21","side":false,"kind":"next","after":"21-1","teaches":["endurance"],"reward":"stonecracker-vulture","rewardRarity":"uncommon","title":"ui.pz-m21-next","line":"ui.pz-m21-next-q","tip":"ui.pz-m21-next-tip","content":{"board":{"round":2,"A":[{"id":"great-skua","slot":0,"wait":0},{"id":"alpine-swift","slot":1,"wait":0}],"B":[{"id":"bar-headed-goose-leader","slot":0,"wait":1,"hp":3},{"id":"cave-swiftlet","slot":1,"wait":1,"hp":3}]},"ask":{"type":"units","side":"B","what":"standing"}}},{"id":"w1-m3-who","map":39,"mapId":"m3","side":false,"kind":"who","after":"19-1","teaches":["poison"],"reward":"adder","rewardRarity":"common","title":"ui.pz-m3-who","line":"ui.pz-m3-who-q","tip":"ui.pz-m3-who-tip","content":{"answer":"adder","clues":["closeup","words","skills"],"crop":{"x":60,"y":72,"zoom":550},"names":["lava-lizard","horned-lizard","constrictor-coil","old-shell","adder","land-iguana"]}},{"id":"w1-m11-drill","map":40,"mapId":"m11","side":false,"kind":"drill","after":"20-2","teaches":["ashRain","huge"],"reward":"marshal-tuskwell","rewardRarity":"epic","title":"ui.pz-m11-drill","line":"ui.pz-m11-drill-q","tip":"ui.pz-m11-drill-tip","content":{"foe":"20-9","fields":["windy","ashRain"],"deck":{"deep-cave-troll":2,"magma-titan":2,"rockslide-ram":3,"pumice-beetle":3,"ur-elk":2,"obsidian-scorpion":3,"berserker-boar":3,"stalactite-golem":2},"level":"ref","cpu":2,"seed":31901,"byRound":10,"keep":"ur-elk"}},{"id":"w1-m11-look","map":40,"mapId":"m11","side":false,"kind":"look","after":"20-1","teaches":["ashRain"],"reward":"firehawk","rewardRarity":"uncommon","title":"ui.pz-m11-look","line":"ui.pz-m11-look-q","tip":"ui.pz-m11-look-tip","content":{"art":"art/maps/m11.png","glints":[{"x":25,"y":10,"label":"ui.pz-thing-ember","icon":"🔥"},{"x":85,"y":8,"label":"ui.pz-thing-ember","icon":"🔥"},{"x":25,"y":62,"label":"ui.pz-thing-ember","icon":"🔥"},{"x":72,"y":48,"label":"ui.pz-thing-ember","icon":"🔥"},{"x":60,"y":92,"label":"ui.pz-thing-coal","icon":"⚫"},{"x":88,"y":30,"label":"ui.pz-thing-crystal","icon":"🔺","decoy":true}]}}]});
var PZ_BUILT = ['look', 'who'];
var PZ_ICON = {look: '🔍', who: '🦉', paths: '🧩', next: '🔮', drill: '🎖️'};
var PZ_TRY = {};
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
.pz-glint img{box-shadow:0 0 0 2px rgba(255,236,180,.85);}
.pz-glint.is-small img, .pz-glint.is-small span{width:22px; height:22px; font-size:16px; line-height:22px; opacity:.85;}
.pz-glint.is-found{pointer-events:none;}
.pz-glint.is-found::before{animation:none; background:none; box-shadow:0 0 0 2px var(--accent); inset:6px;}
.pz-glint.is-found img, .pz-glint.is-found span{width:32px; height:32px; line-height:32px; font-size:23px; opacity:1;}
.pz-glint.is-pop{animation:pzPop .5s ease-out;}
.pz-glint.is-shake{animation:pzShake .35s;}
@keyframes pzTwinkle{0%,100%{opacity:.25; transform:scale(.7);} 50%{opacity:1; transform:scale(1.15);}}
@keyframes pzPop{0%{scale:1;} 45%{scale:1.55;} 100%{scale:1;}}
@keyframes pzShake{0%,100%{translate:0;} 25%{translate:-5px;} 75%{translate:5px;}}
.pz-chip{pointer-events:auto; align-self:flex-end; display:flex; align-items:center; gap:6px; min-height:36px; padding:4px 14px; border-radius:999px; border:1px solid var(--surface-border); background:var(--surface); color:var(--ink); font-weight:800; font-size:14px; cursor:pointer;}
.pz-chip b{letter-spacing:2px; color:var(--accent);}
.map-spot.pz-stop.is-solved .map-spot-ico{opacity:.75; box-shadow:0 4px 10px rgba(0,0,0,.4);}
.pz-screen{position:fixed; inset:0; z-index:1200; overflow-y:auto; background:var(--bg); color:var(--ink); display:flex; flex-direction:column; align-items:center; gap:10px; padding:calc(10px + env(safe-area-inset-top, 0px)) 12px calc(14px + env(safe-area-inset-bottom, 0px));}
.pz-screen > *{width:100%; max-width:460px; flex:none;}
.pz-head{display:flex; justify-content:space-between; align-items:center; gap:8px;}
.pz-x{width:44px; height:44px; border-radius:50%; border:1px solid var(--surface-border); background:var(--surface); color:var(--ink); font-size:18px; cursor:pointer;}
.pz-where{font-size:13px; font-weight:800; color:var(--ink-muted);}
.pz-screen h2{margin:0; text-align:center; font-size:22px;}
.pz-line{margin:0; text-align:center; color:var(--ink-muted);}
.pz-lenses{display:flex; justify-content:center; gap:12px;}
.pz-lens{width:min(240px, 62vw); aspect-ratio:1; border-radius:50%; border:6px solid var(--accent); background-color:var(--surface-2); background-repeat:no-repeat; box-shadow:0 10px 26px rgba(0,0,0,.35), inset 0 0 30px rgba(0,0,0,.5);}
.pz-lenses.is-two .pz-lens{width:min(180px, 42vw);}
.pz-lens.is-out{transition:background-size .9s ease-out, background-position .9s ease-out; background-size:100% auto !important; background-position:50% 50% !important;}
.pz-clues{display:flex; justify-content:center; gap:6px; flex-wrap:wrap;}
.pz-clue{padding:5px 12px; border-radius:999px; border:1px solid var(--surface-border); font-size:13px; font-weight:800; color:var(--ink-muted);}
.pz-clue.on{background:var(--accent); border-color:var(--accent); color:var(--accent-ink);}
.pz-text{background:var(--surface); border:1px solid var(--surface-border); border-radius:14px; padding:8px 12px; font-size:14px;}
.pz-text q{font-style:italic;}
.pz-bar{display:flex; justify-content:space-between; align-items:center; gap:8px; font-weight:800; font-size:14px;}
.pz-stars i{font-style:normal; color:var(--surface-border); font-size:17px;}
.pz-stars i.on{color:var(--accent);}
.pz-names{display:grid; grid-template-columns:1fr 1fr; gap:8px;}
.pz-name{min-height:54px; padding:6px 8px; display:flex; flex-direction:column; justify-content:center; text-align:left; border-radius:14px; border:1px solid var(--surface-border); background:var(--surface); color:var(--ink); font-weight:800; font-size:14px; cursor:pointer;}
.pz-name:disabled{opacity:.4; cursor:default; text-decoration:line-through;}
.pz-name.is-right{opacity:1; text-decoration:none; box-shadow:0 0 0 3px var(--accent);}
.pz-pay{display:flex; align-items:center; gap:10px; font-size:14px;}
.pz-back{flex:none; width:34px; height:46px; border-radius:6px; display:flex; align-items:center; justify-content:center; font-weight:900; color:var(--ink-muted); background:var(--surface-2); border:3px solid var(--rim, var(--surface-border));}
.pz-pay b{display:block;} .pz-pay small{color:var(--ink-muted);}
.pz-book{display:flex; flex-direction:column; gap:6px; max-width:760px; margin:0 auto;}
.pz-book h3{margin:12px 0 0; font-size:14px; color:var(--page-ink);}
.pz-count{text-align:center; font-weight:800; margin:0; color:var(--page-ink);}
.pz-row{display:flex; align-items:center; gap:10px; min-height:56px; padding:8px 12px; border-radius:14px; background:var(--surface); border:1px solid var(--surface-border); color:var(--ink);}
.pz-row > i{font-style:normal; font-size:22px;}
.pz-row > span{flex:1; min-width:0;} .pz-row b{display:block;} .pz-row small{color:var(--ink-muted);}
.pz-row.is-locked{opacity:.6;}
.pz-more{min-height:44px;}
body.pz-open .toast-host{z-index:1210;}
@media (prefers-reduced-motion: reduce){ .pz-glint::before, .pz-glint.is-pop, .pz-glint.is-shake{animation:none;} .pz-lens.is-out{transition:none;} }
html[data-fx="none"] .pz-glint::before, html[data-fx="none"] .pz-glint.is-pop, html[data-fx="none"] .pz-glint.is-shake{animation:none;} html[data-fx="none"] .pz-lens.is-out{transition:none;}
`;
  document.head.appendChild(s);
}
function pzSolve(p, result){
  const save = pzLoad(), out = BramblewoodPuzzle.record(save, p.id, result, Date.now());
  if(!out.solved) return Promise.resolve(out);
  pzStore(save);
  try{ livePushProgress(false); }catch(e){}
  if(!out.reward){ showToast(TX('ui.pz-solved'), 'ok'); return Promise.resolve(out); }
  try{ unlockCardForPlayer(out.reward, 'puzzle'); }catch(e){ console.error('[puzzle]', e); }
  return Promise.resolve(playRewardReveal({rewardCardIds: [out.reward]})).then(()=>{ showToast(TX('ui.pz-got', {name: _t((getCardDefs()[out.reward] || {}).name || out.reward)}), 'ok'); return out; });
}
function pzMapMount(map, canvas, body){
  if(!map || !canvas || !canvas.isConnected) return;
  pzStyle();
  canvas.querySelectorAll('.pz-glint, .pz-stop').forEach(e=> e.remove());
  const row = canvas.closest('#conquestLayout') || document; row.querySelectorAll('.pz-chip').forEach(e=> e.remove());
  const done = pzDone(), save = pzLoad();
  const here = BramblewoodPuzzle.forMap(map.id).filter(p=> PZ_BUILT.includes(p.kind) && BramblewoodPuzzle.isOpen(p, done));
  here.forEach(p=> p.kind === 'look' ? pzGlints(p, canvas, save) : pzStop(p, canvas, save, body));
  if(here.length) [1100, 3200].forEach(ms=> setTimeout(()=>{ if(canvas.isConnected) pzClear(canvas); }, ms));
}
function pzStop(p, canvas, save, body){
  const at = canvas.querySelector(`.map-node[data-lkey="${CSS.escape(p.after || '')}"]`);
  const x0 = at ? parseFloat(at.style.left) || 50 : 50, y0 = at ? parseFloat(at.style.top) || 50 : 50;
  const solved = !!save.s[p.id], b = document.createElement('button');
  b.type = 'button'; b.className = 'map-spot pz-stop ' + (solved ? 'is-open is-solved' : 'is-new');
  b.style.left = Math.max(8, Math.min(92, x0 + (x0 > 50 ? -14 : 14))) + '%'; b.style.top = Math.max(10, Math.min(90, y0 - 12)) + '%';
  b.dataset.pz = p.id; b.setAttribute('aria-label', TX(p.title) + ' · ' + TX('ui.pz-kind-' + p.kind));
  b.innerHTML = `<span class="map-spot-ico">${PZ_ICON[p.kind]}</span>${solved ? '<i class="map-node-tick" aria-hidden="true">✓</i>' : '<span class="map-spot-new">!</span>'}<span class="map-spot-name">${escapeHtml(TX('ui.pz-kind-' + p.kind))}</span>`;
  b.addEventListener('click', e=>{ e.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit) return; if(mapTileBlocked(b)) return; pzRiddle(p, ()=> pzMapMount(CONQUEST_MAPS.find(m=> m.id === p.mapId), canvas, body)); });
  canvas.appendChild(b);
}
function pzClear(canvas){
  const C = canvas.getBoundingClientRect(); if(!C.width) return;
  const layout = canvas.closest('#conquestLayout') || document;
  const rect = e=> e.getBoundingClientRect();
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
  const glints = p.content.glints, finds = glints.filter(g=> !g.decoy).length;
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
    paintChip();
  }
  glints.forEach((g, i)=>{
    const have = (save.found[p.id] || []).includes(i);
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'pz-glint' + (p.map >= 11 ? ' is-small' : '') + (have ? ' is-found' : '');
    b.style.left = g.x + '%'; b.style.top = g.y + '%'; b.style.setProperty('--d', -(i * .7) + 's');
    b.dataset.glint = i; b.setAttribute('aria-label', TX('ui.pz-glint'));
    b.innerHTML = pzGlintArt(g);
    b.addEventListener('click', e=>{
      e.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit) return; if(mapTileBlocked(b)) return;
      if(g.decoy){ (PZ_TRY[p.id] || (PZ_TRY[p.id] = {})).decoys = decoys() + 1; if(!pzCalm()){ b.classList.remove('is-shake'); void b.offsetWidth; b.classList.add('is-shake'); }
        showToast(TX('ui.pz-decoy', {name: g.label ? TX(g.label) : ''}), 'info'); return; }
      const first = !found().length, save2 = pzLoad(); BramblewoodPuzzle.find(save2, p.id, i); pzStore(save2);
      b.classList.add('is-found'); if(!pzCalm()) b.classList.add('is-pop');
      try{ SoundKit.unlock && SoundKit.unlock(); }catch(err){}
      paintChip();
      const n = found().length, card = g.card && getCardDefs()[g.card], what = g.label ? TX(g.label) : card ? _t(card.name) : '';
      if(n < finds){
        showSpeechBubble(b, TX('ui.pz-found', {what, n, m: finds}) + (first && p.content.tipFirst ? ' ' + TX(p.tip) : ''), '', {hold: first && p.content.tipFirst ? 4 : 1.6});
        return;
      }
      canvas.querySelectorAll('.pz-glint:not(.is-found)').forEach(x=> x.remove());
      pzSolve(p, {found: pzLoad().found[p.id], decoys: decoys()}).then(()=>{ canvas.querySelectorAll('.pz-glint').forEach(x=> x.remove()); if(chip) chip.remove(); });
    });
    canvas.appendChild(b);
  });
}
function pzRiddle(p, onClose){
  pzStyle(); document.getElementById('pzScreen')?.remove();
  const c = p.content, defs = getCardDefs(), answer = defs[c.answer]; if(!answer) return;
  const t = PZ_TRY[p.id] || (PZ_TRY[p.id] = {}); t.clues = t.clues || 1; t.wrong = t.wrong || [];
  let solved = !!pzLoad().s[p.id];
  const scr = document.createElement('div'); scr.id = 'pzScreen'; scr.className = 'pz-screen'; scr.setAttribute('role', 'dialog'); scr.setAttribute('aria-modal', 'true'); scr.setAttribute('aria-label', TX('ui.pz-kind-who'));
  const back = document.activeElement;
  const close = ()=>{ if(!scr.isConnected) return; scr.remove(); document.body.classList.remove('pz-open'); document.removeEventListener('keydown', onKey); try{ back && back.focus && back.focus({preventScroll: true}); }catch(e){} if(onClose) onClose(); };
  const onKey = e=>{ if(e.key === 'Escape' && !document.querySelector('.rr-stage')) close(); };
  document.addEventListener('keydown', onKey);
  const lens = (d, cr, out)=> `<div class="pz-lens${out ? ' is-out' : ''}" role="img" aria-label="${escapeAttr(TX('ui.pz-clue-closeup'))}" style="background-image:url('${escapeAttr(d.art || '')}'); background-size:${cr.zoom}% auto; background-position:${cr.x}% ${cr.y}%;"></div>`;
  const lenses = out=>{ const real = lens(answer, c.crop, out), m = c.mimic && defs[c.mimic.card]; return `<div class="pz-lenses${m ? ' is-two' : ''}">${m ? lens(m, c.mimic.crop, false) : ''}${real}</div>`; };
  const clueText = k=>{
    if(k === 'words') return answer.flavor ? `<div class="pz-text"><q>${escapeHtml(_t(answer.flavor))}</q></div>` : '';
    let lines = []; try{ lines = describeEffects(answer, null, {terse: true}); }catch(e){}
    return `<div class="pz-text">${lines.length ? abilityListHTML(lines) : escapeHtml(TX('ui.pz-no-skills'))}</div>`;
  };
  const focusNext = ()=>{ const el = scr.querySelector('.pz-more') || scr.querySelector('.pz-name:not(:disabled)') || scr.querySelector('.pz-x'); if(el) el.focus({preventScroll: true}); };
  const draw = ()=>{
    const left = Math.max(1, 4 - t.clues - t.wrong.length), saved = pzLoad(), entry = saved.s[p.id];
    scr.innerHTML = `<div class="pz-head"><button type="button" class="pz-x" aria-label="${escapeAttr(TX('ui.pz-close'))}">✕</button><span class="pz-where">${escapeHtml(pzMapName(p.mapId))}</span></div>
      <h2>${PZ_ICON.who} ${escapeHtml(TX('ui.pz-kind-who'))}</h2>
      <p class="pz-line">${escapeHtml(TX(p.line))}</p>
      ${lenses(solved)}
      <div class="pz-clues">${c.clues.map((k, i)=> `<span class="pz-clue${i < t.clues || solved ? ' on' : ''}">${escapeHtml(TX('ui.pz-clue-' + k))}</span>`).join('')}</div>
      ${c.clues.slice(1, solved ? c.clues.length : t.clues).map(clueText).join('')}
      <div class="pz-bar">${solved ? `<span>${escapeHtml(TX('ui.pz-solved'))} ${pzStars(entry ? entry.stars : 1)}</span>` : `<span>${escapeHtml(TX('ui.pz-answer-now'))} ${pzStars(left)}</span>${t.clues < c.clues.length ? `<button type="button" class="btn small pz-more">${escapeHtml(TX('ui.pz-next-clue'))}</button>` : ''}`}</div>
      <div class="pz-names">${c.names.map(id=>{ const d = defs[id]; if(!d) return ''; const right = solved && id === c.answer;
        return `<button type="button" class="pz-name${right ? ' is-right' : ''}" data-name="${escapeAttr(id)}"${solved || t.wrong.includes(id) ? ' disabled' : ''}><span><span aria-hidden="true">${escapeHtml(d.icon || '')}</span> ${escapeHtml(_t(d.name))}</span></button>`; }).join('')}</div>
      ${solved || !p.reward ? '' : `<div class="pz-pay"><span class="pz-back" aria-hidden="true">?</span><span><b>${escapeHtml(TX('ui.pz-name-it'))}</b></span></div>`}`;
    scr.querySelector('.pz-x').onclick = close;
    const more = scr.querySelector('.pz-more'); if(more) more.onclick = ()=>{ t.clues++; draw(); };
    scr.querySelectorAll('[data-name]').forEach(b=> b.onclick = ()=>{
      const id = b.dataset.name;
      if(id !== c.answer){ t.wrong.push(id); draw(); showToast(TX('ui.pz-wrong', {name: _t(defs[id].name)}), 'info'); return; }
      solved = true; const clues = t.clues, wrong = t.wrong.length; draw();
      const out = scr.querySelectorAll('.pz-lens.is-out'); out.forEach(el=> el.classList.remove('is-out')); void scr.offsetWidth; out.forEach(el=> el.classList.add('is-out'));
      setTimeout(()=> pzSolve(p, {answer: id, clues, wrong}).then(()=>{ if(scr.isConnected) draw(); }), pzCalm() ? 0 : 950);
    });
    focusNext();
  };
  draw(); document.body.appendChild(scr); document.body.classList.add('pz-open'); focusNext();
}
function pzHome(){
  if(!loadTutorialDone() || currentTab !== 'home') return;
  const done = pzDone(), save = pzLoad();
  const seen = loadDialogueFlags();
  const fresh = BramblewoodPuzzle.list().filter(p=> PZ_BUILT.includes(p.kind) && !save.s[p.id] && !seen['pz:' + p.id] && BramblewoodPuzzle.isOpen(p, done));
  if(!fresh.length) return;
  fresh.forEach(p=> setDialogueFlag('pz:' + p.id, true));
  showToast(TX('ui.pz-home', {map: pzMapName(fresh[fresh.length - 1].mapId)}), 'info');
}
function pzCodex(body){
  if(!body || !body.isConnected) return;
  pzStyle();
  const done = pzDone(), rows = BramblewoodPuzzle.codex(pzLoad(), done).filter(r=> PZ_BUILT.includes(r.kind)), defs = getCardDefs();
  let last = null;
  body.innerHTML = `<div class="pz-book"><p class="pz-count">${escapeHtml(TX('ui.pz-count', {n: rows.filter(r=> r.state === 'solved').length, m: rows.length}))}</p>${rows.map(r=>{
    const head = r.mapId !== last ? `<h3>${escapeHtml(TX('ui.pz-map-head', {n: r.map, name: pzMapName(r.mapId)}))}</h3>` : ''; last = r.mapId;
    const kind = TX('ui.pz-kind-' + r.kind), card = r.reward && defs[r.reward];
    const sub = r.state === 'locked' ? TX('ui.pz-locked') : [kind, r.left && r.state === 'open' ? TX('ui.pz-chip-aria', {n: r.left.found, m: r.left.of}) : '', card ? _t(card.name) : r.rarity && r.kind !== 'who' ? TX('ui.pz-reward', {rarity: pzRarity(r.rarity)}) : ''].filter(Boolean).join(' · ');
    return `${head}<div class="pz-row is-${r.state}" data-row="${escapeAttr(r.id)}"><i aria-hidden="true">${r.state === 'locked' ? '🔒' : PZ_ICON[r.kind]}</i><span><b>${escapeHtml(r.title ? TX(r.title) : kind)}</b><small>${escapeHtml(sub)}</small></span>${r.state === 'solved' ? pzStars(r.stars) : r.state === 'open' ? `<button type="button" class="btn small" data-go="${escapeAttr(r.mapId)}">${escapeHtml(TX('ui.pz-go'))}</button>` : ''}</div>`;
  }).join('')}</div>`;
  body.querySelectorAll('[data-go]').forEach(b=> b.addEventListener('click', ()=>{ playSubTab = 'conquest'; conquestWorldView = false; conquestSelectedMap = b.dataset.go; conquestSelectedNodeKey = null; switchTab('play'); }));
}
