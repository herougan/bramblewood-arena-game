# 2026-12-02 (package PERSONAL2): the cosmetic item names (canonical/cosmetics.json), English -> fr de es it pt tl ta id zh-Hans zh-Hant ja ko.
# Pack rows only (the names are catalogue data, like card names): python3 tools/i18n_add.py tools/i18n_2026_12_02_personal2_items.py
ROWS = """House Cat: Hearth Glow|Chat domestique : Lueur du foyer|Hauskatze: Herdglut|Gato casero: Brillo del hogar|Gatto di Casa: Bagliore del focolare|Gato Doméstico: Brilho da lareira|Pusang Bahay: Liwanag ng Apuyan|வீட்டுப் பூனை: அடுப்பொளி|Kucing Rumahan: Cahaya Perapian|家猫：炉火微光|家貓：爐火微光|飼いネコ：炉ばたの灯|집고양이: 난롯불 빛
Hedgehog Scout: Dew Sparkle|Hérisson éclaireur : Éclat de rosée|Igel-Späher: Tauglitzer|Erizo explorador: Destello de rocío|Riccio esploratore: Scintilla di rugiada|Ouriço Batedor: Brilho de orvalho|Tagamanmang Hedgehog: Kislap ng Hamog|முள்ளம்பன்றி வேவுகாரன்: பனித்துளி மின்னல்|Landak Pengintai: Kilau Embun|刺猬斥候：露珠闪光|刺蝟斥候：露珠閃光|ハリネズミの斥候：朝露のきらめき|고슴도치 정찰병: 이슬 반짝임
Peregrine Stooper: Stoop Lines|Faucon pèlerin en piqué : Traits de piqué|Sturzflug-Wanderfalke: Sturzlinien|Halcón peregrino en picado: Estela de picado|Pellegrino in picchiata: Scie di picchiata|Falcão-peregrino em picada: Rastro de picada|Bumubulusok na Peregrine: Guhit ng Bulusok|பாய்ந்திறங்கும் பெரிகிரின் வல்லூறு: பாய்ச்சல் கோடுகள்|Alap-alap Kawah Penukik: Garis Tukikan|俯冲游隼：俯冲残影|俯衝遊隼：俯衝殘影|急降下するハヤブサ：急降下の軌跡|급강하 매: 급강하 궤적
Old Snapjaw: Swamp Mist|Vieux Claque-Mâchoire : Brume des marais|Alter Schnappkiefer: Sumpfnebel|Viejo Mandíbulas: Niebla del pantano|Vecchio Scattamascella: Nebbia di palude|Velho Bocarra: Névoa do pântano|Matandang Kagat-Panga: Ulap ng Latian|முதிய கடிவாயன்: சதுப்புப் பனிமூட்டம்|Si Tua Rahang Jepit: Kabut Rawa|老咔嚓颚：沼泽薄雾|老咔嚓顎：沼澤薄霧|老いたパクリ顎：沼の霧|늙은 딱턱이: 늪 안개
Barn Owl: Moonlit Hush|Effraie des clochers : Silence lunaire|Schleiereule: Mondstille|Lechuza común: Silencio lunar|Barbagianni: Silenzio lunare|Coruja-das-torres: Silêncio do luar|Kuwago ng Kamalig: Katahimikan ng Buwan|கொட்டகை ஆந்தை: நிலவின் அமைதி|Serak Jawa: Sunyi Rembulan|仓鸮：月下静谧|倉鴞：月下靜謐|メンフクロウ：月夜の静けさ|가면올빼미: 달빛 고요
Reef Admiral: Current|Amiral du récif : Courant|Riffadmiral: Strömung|Almirante del arrecife: Corriente|Ammiraglio della Scogliera: Corrente|Almirante do Recife: Corrente|Almirante ng Bahura: Agos|பாறைத்திட்டு அட்மிரல்: நீரோட்டம்|Laksamana Karang: Arus|礁石提督：洋流|礁石提督：洋流|礁の提督：海流|암초 제독: 해류
Quicksand Queen: Sandfall|Reine des sables mouvants : Chute de sable|Treibsandkönigin: Sandfall|Reina de las arenas movedizas: Cascada de arena|Regina delle sabbie mobili: Cascata di sabbia|Rainha das Areias Movediças: Cascata de areia|Reyna ng Kumunoy: Bagsak ng Buhangin|புதைமணல் அரசி: மணல் வீழ்ச்சி|Ratu Pasir Isap: Air Terjun Pasir|流沙女王：流沙瀑|流沙女王：流沙瀑|流砂の女王：砂の滝|모래늪 여왕: 모래 폭포
Wolfsbane Alpha: Howling Moon|Alpha Tue-Loup : Lune hurlante|Eisenhut-Alpha: Heulender Mond|Alfa Matalobos: Luna aullante|Alfa Aconito: Luna ululante|Alfa Mata-Lobos: Lua uivante|Alpha ng Wolfsbane: Umaalulong na Buwan|ஓநாய்க்கொல்லித் தலைவன்: ஊளையிடும் நிலவு|Alfa Akonit: Bulan Melolong|乌头头狼：嚎月|烏頭頭狼：嚎月|トリカブトの群れ長：遠吠えの月|투구꽃 우두머리: 울부짖는 달
Golden Eagle: Sky Sovereign|Aigle royal : Souverain du ciel|Steinadler: Himmelsherrscher|Águila real: Soberana del cielo|Aquila reale: Sovrana del cielo|Águia-real: Soberana do céu|Gintong Agila: Hari ng Langit|தங்கக் கழுகு: வான் அரசன்|Elang Emas: Penguasa Langit|金雕：天空霸主|金雕：天空霸主|イヌワシ：空の覇者|검독수리: 하늘의 군주
Thunder Lizard: Storm Scales|Lézard-tonnerre : Écailles d'orage|Donnerechse: Sturmschuppen|Lagarto trueno: Escamas de tormenta|Lucertola del Tuono: Scaglie di tempesta|Lagarto-Trovão: Escamas de tempestade|Butiking Kulog: Kaliskis ng Bagyo|இடிப் பல்லி: புயல் செதில்கள்|Kadal Guntur: Sisik Badai|雷霆蜥蜴：风暴鳞甲|雷霆蜥蜴：風暴鱗甲|雷トカゲ：嵐のうろこ|천둥 도마뱀: 폭풍 비늘
Snow Leopard: Whiteout|Panthère des neiges : Voile blanc|Schneeleopard: Weißsturm|Leopardo de las nieves: Ventisca blanca|Leopardo delle Nevi: Bufera bianca|Leopardo-das-Neves: Nevasca branca|Leopardo ng Niyebe: Puting Unos|பனிச்சிறுத்தை: வெண்புயல்|Macan Tutul Salju: Badai Putih|雪豹：白茫|雪豹：白茫|ユキヒョウ：ホワイトアウト|눈표범: 화이트아웃
The Bushmaster: Jungle Shadow|Le Maître de la Brousse : Ombre de la jungle|Der Buschmeister: Dschungelschatten|La Verrugosa: Sombra de la selva|Il Bushmaster: Ombra della giungla|A Surucucu: Sombra da selva|Ang Bushmaster: Anino ng Gubat|புதர் அரசன்: காட்டு நிழல்|Sang Bushmaster: Bayangan Rimba|巨蝮：丛林暗影|巨蝮：叢林暗影|ブッシュマスター：密林の影|부시마스터: 정글의 그림자
Sakura|Sakura|Sakura|Sakura|Sakura|Sakura|Sakura|சகுரா|Sakura|樱花|櫻花|桜|벚꽃
Cards of Old|Cartes d'antan|Karten von einst|Cartas de antaño|Carte d'altri tempi|Cartas de outrora|Mga Kard ng Nakaraan|பழைய அட்டைகள்|Kartu Kuno|旧日卡牌|舊日卡牌|古のカード|옛 카드
Frostglass|Givre de verre|Frostglas|Vidrio helado|Vetro di brina|Vidro gelado|Salaming Yelo|உறைபனிக் கண்ணாடி|Kaca Beku|霜玻璃|霜玻璃|霜ガラス|서리 유리
Aurora|Aurore|Polarlicht|Aurora|Aurora|Aurora|Aurora|துருவ ஒளி|Aurora|极光|極光|オーロラ|오로라
Molten Gold|Or fondu|Flüssiges Gold|Oro fundido|Oro fuso|Ouro derretido|Tunaw na Ginto|உருகிய தங்கம்|Emas Cair|熔金|熔金|溶けた金|녹은 금
Gilt|Doré|Vergoldet|Dorado|Dorato|Dourado|Ginintuan|பொன்முலாம்|Sepuh Emas|鎏金|鎏金|金箔|금박
Galaxy|Galaxie|Galaxie|Galaxia|Galassia|Galáxia|Galaksi|விண்மீன் திரள்|Galaksi|星河|星河|銀河|은하
Plain Drop|Chute simple|Einfacher Fall|Caída simple|Caduta semplice|Queda simples|Simpleng Bagsak|எளிய இறக்கம்|Jatuh Biasa|普通落下|普通落下|ふつうの登場|기본 낙하
Leaf Swirl|Tourbillon de feuilles|Blätterwirbel|Remolino de hojas|Turbine di foglie|Redemoinho de folhas|Ikot ng Dahon|இலைச் சுழல்|Pusaran Daun|落叶旋风|落葉旋風|木の葉の渦|나뭇잎 회오리
Dust Puff|Nuage de poussière|Staubwölkchen|Nube de polvo|Sbuffo di polvere|Nuvem de poeira|Buga ng Alikabok|தூசுப் புகை|Kepulan Debu|尘土扬起|塵土揚起|土けむり|먼지 구름
Puddle Splash|Éclaboussure|Pfützenspritzer|Salpicón de charco|Spruzzo di pozzanghera|Respingo de poça|Talsik ng Lusak|குட்டைத் தெறிப்பு|Cipratan Genangan|水洼飞溅|水窪飛濺|水たまりのしぶき|물웅덩이 첨벙
Feather Drift|Plumes flottantes|Federflug|Plumas a la deriva|Piume fluttuanti|Penas flutuantes|Lutang na Balahibo|மிதக்கும் இறகு|Bulu Melayang|羽毛飘落|羽毛飄落|舞う羽|깃털 흩날림
Firefly Ring|Cercle de lucioles|Glühwürmchenring|Anillo de luciérnagas|Anello di lucciole|Anel de vaga-lumes|Singsing ng Alitaptap|மின்மினி வளையம்|Cincin Kunang-kunang|萤火之环|螢火之環|ホタルの輪|반딧불 고리
Bubble Rise|Bulles montantes|Blasenaufstieg|Burbujas ascendentes|Bolle in salita|Bolhas subindo|Pag-angat ng Bula|குமிழி எழுச்சி|Gelembung Naik|气泡上升|氣泡上升|立ちのぼる泡|떠오르는 거품
Sandburst|Éclat de sable|Sandstoß|Estallido de arena|Esplosione di sabbia|Explosão de areia|Sabog ng Buhangin|மணல் வெடிப்பு|Ledakan Pasir|沙爆|沙爆|砂しぶき|모래 폭발
Snow Flurry|Bourrasque de neige|Schneegestöber|Ráfaga de nieve|Turbine di neve|Rajada de neve|Ulan ng Niyebe|பனிப் பொழிவு|Hujan Salju|飞雪|飛雪|粉雪|눈보라
Ember Rise|Braises montantes|Glutaufstieg|Brasas ascendentes|Braci in salita|Brasas subindo|Pag-angat ng Baga|தணல் எழுச்சி|Bara Naik|余烬升腾|餘燼升騰|立ちのぼる火の粉|솟는 불씨
Crystal Chime|Carillon de cristal|Kristallklang|Campanilla de cristal|Rintocco di cristallo|Sino de cristal|Kalembang na Kristal|படிக மணி|Denting Kristal|水晶鸣响|水晶鳴響|水晶の鈴|수정 종소리
Fade|Fondu|Verblassen|Desvanecer|Dissolvenza|Esmaecer|Paglaho|மங்குதல்|Memudar|淡出|淡出|フェード|사라짐
Petal Scatter|Pétales éparpillés|Blütenregen|Pétalos dispersos|Petali sparsi|Pétalas espalhadas|Kalat na Talulot|இதழ் சிதறல்|Kelopak Bertebaran|花瓣飘散|花瓣飄散|花びら散らし|꽃잎 흩날림
Leaf Fall|Chute de feuilles|Laubfall|Caída de hojas|Caduta di foglie|Queda de folhas|Laglag ng Dahon|இலை உதிர்வு|Daun Gugur|落叶|落葉|落ち葉|낙엽
Feather Puff|Bouffée de plumes|Federwölkchen|Nube de plumas|Sbuffo di piume|Nuvem de penas|Buga ng Balahibo|இறகுப் புகை|Kepulan Bulu|羽毛飞散|羽毛飛散|羽ふわり|깃털 뭉치
Mud Sink|Enlisement|Schlammversinken|Hundirse en el lodo|Sprofondo nel fango|Afundar na lama|Lubog sa Putik|சேற்றில் மூழ்கல்|Tenggelam Lumpur|陷入泥沼|陷入泥沼|泥に沈む|진흙 가라앉기
Spore Puff|Nuage de spores|Sporenwolke|Nube de esporas|Sbuffo di spore|Nuvem de esporos|Buga ng Spora|வித்துப் புகை|Kepulan Spora|孢子飘散|孢子飄散|胞子ふわり|포자 구름
Frost Shatter|Éclat de givre|Frostsplitter|Estallido de escarcha|Frantumi di brina|Estilhaço de geada|Basag na Yelo|உறைபனி உடைவு|Pecahan Beku|冰霜碎裂|冰霜碎裂|霜の砕け|서리 산산조각
Ash Drift|Cendres flottantes|Aschewehen|Ceniza a la deriva|Cenere fluttuante|Cinzas flutuantes|Lutang na Abo|சாம்பல் மிதப்பு|Abu Melayang|灰烬飘散|灰燼飄散|舞う灰|흩날리는 재
Glow-moss Motes|Poussières de mousse lumineuse|Leuchtmoos-Funken|Motas de musgo brillante|Granelli di muschio luminoso|Partículas de musgo brilhante|Kislap ng Lumot|ஒளிப்பாசித் துகள்கள்|Bintik Lumut Bercahaya|荧光苔微粒|螢光苔微粒|光ゴケの粒|빛이끼 입자
Acorn Weave|Tressage de glands|Eichelgeflecht|Tejido de bellotas|Trama di ghiande|Trama de bolotas|Habing Bunga ng Oak|கருவாலிப் பின்னல்|Anyaman Ek|橡果编织|橡果編織|どんぐり織り|도토리 무늬
Clover Patch|Carré de trèfles|Kleefleck|Parche de tréboles|Macchia di trifoglio|Canteiro de trevos|Taniman ng Klober|க்ளோவர் திட்டு|Petak Semanggi|三叶草丛|三葉草叢|クローバー畑|클로버 밭
Feather Quilt|Courtepointe de plumes|Federdecke|Colcha de plumas|Trapunta di piume|Colcha de penas|Kumot na Balahibo|இறகுப் போர்வை|Selimut Bulu|羽毛被|羽毛被|羽毛のキルト|깃털 퀼트
Bramble Knot|Nœud de roncier|Dornenknoten|Nudo de zarzal|Nodo di rovo|Nó de silvado|Buhol ng Dawag|முட்புதர் முடிச்சு|Simpul Semak|荆棘结|荊棘結|いばらの結び目|덤불 매듭
Faction Crest|Blason de faction|Fraktionswappen|Emblema de facción|Stemma di fazione|Brasão de facção|Sagisag ng Paksyon|அணிச் சின்னம்|Lambang Faksi|阵营徽记|陣營徽記|陣営の紋章|진영 문장
Coral Lace|Dentelle de corail|Korallenspitze|Encaje de coral|Pizzo di corallo|Renda de coral|Puntas na Koral|பவளச் சரிகை|Renda Karang|珊瑚蕾丝|珊瑚蕾絲|サンゴのレース|산호 레이스
Pale Sun Seal|Sceau du soleil pâle|Siegel der fahlen Sonne|Sello del sol pálido|Sigillo del sole pallido|Selo do sol pálido|Selyo ng Maputlang Araw|வெளிர் சூரிய முத்திரை|Segel Mentari Pucat|苍阳印记|蒼陽印記|淡き太陽の印|창백한 태양 인장
Aurora Pines|Pins sous l'aurore|Polarlicht-Kiefern|Pinos de aurora|Pini dell'aurora|Pinheiros da aurora|Pino ng Aurora|துருவ ஒளி பைன்கள்|Pinus Aurora|极光松林|極光松林|オーロラの松|오로라 소나무
Obsidian Seal|Sceau d'obsidienne|Obsidiansiegel|Sello de obsidiana|Sigillo di ossidiana|Selo de obsidiana|Selyong Obsidian|எரிமலைக் கண்ணாடி முத்திரை|Segel Obsidian|黑曜石印记|黑曜石印記|黒曜石の印|흑요석 인장
Starwood Crest|Blason Boisétoile|Sternholz-Wappen|Emblema de Bosque Estelar|Stemma di Legnostella|Brasão Madeira-Estelar|Sagisag ng Starwood|நட்சத்திர மரச் சின்னம்|Lambang Starwood|星木徽记|星木徽記|スターウッドの紋章|별나무 문장
Wood|Bois|Holz|Madera|Legno|Madeira|Kahoy|மரம்|Kayu|木|木|木|나무
Brick|Brique|Ziegel|Ladrillo|Mattone|Tijolo|Laryo|செங்கல்|Bata|砖|磚|レンガ|벽돌
Sandy Beach|Plage de sable|Sandstrand|Playa de arena|Spiaggia sabbiosa|Praia de areia|Mabuhanging Dalampasigan|மணல் கடற்கரை|Pantai Berpasir|沙滩|沙灘|砂浜|모래사장
Feather|Plume|Feder|Pluma|Piuma|Pena|Balahibo|இறகு|Bulu|羽毛|羽毛|羽|깃털
Thorn|Épine|Dorn|Espina|Spina|Espinho|Tinik|முள்|Duri|荆刺|荊刺|トゲ|가시
Coral|Corail|Koralle|Coral|Corallo|Coral|Koral|பவளம்|Karang|珊瑚|珊瑚|サンゴ|산호
Bone|Os|Knochen|Hueso|Osso|Osso|Buto|எலும்பு|Tulang|骨|骨|骨|뼈
Pine Bark|Écorce de pin|Kiefernrinde|Corteza de pino|Corteccia di pino|Casca de pinheiro|Balat ng Pino|பைன் பட்டை|Kulit Pinus|松树皮|松樹皮|松の樹皮|소나무 껍질
Obsidian|Obsidienne|Obsidian|Obsidiana|Ossidiana|Obsidiana|Obsidian|எரிமலைக் கண்ணாடி|Obsidian|黑曜石|黑曜石|黒曜石|흑요석
Glow Moss|Mousse lumineuse|Leuchtmoos|Musgo brillante|Muschio luminoso|Musgo brilhante|Kumikinang na Lumot|ஒளிப்பாசி|Lumut Bercahaya|荧光苔|螢光苔|光ゴケ|빛이끼
Outskirts Meadow|Prairie des abords|Wiese am Rand|Prado de las afueras|Prato di periferia|Prado dos arredores|Parang sa Labas|புறநகர்ப் புல்வெளி|Padang Pinggiran|郊野草地|郊野草地|郊外の草原|변두리 초원
Storm Clover|Trèfle d'orage|Sturmklee|Trébol de tormenta|Trifoglio di tempesta|Trevo de tempestade|Klober ng Bagyo|புயல் க்ளோவர்|Semanggi Badai|风暴三叶草|風暴三葉草|嵐のクローバー|폭풍 클로버
Rock Pool|Flaque rocheuse|Felsentümpel|Charca de roca|Pozza di scogliera|Poça de rocha|Lawa sa Bato|பாறைக் குளம்|Kolam Batu|岩池|岩池|潮だまり|바위 웅덩이
Thorn Corridor|Couloir d'épines|Dornenkorridor|Pasillo de espinas|Corridoio di spine|Corredor de espinhos|Pasilyo ng Tinik|முள் வழித்தடம்|Lorong Duri|荆棘长廊|荊棘長廊|トゲの回廊|가시 회랑
Coral Shelf|Plateau de corail|Korallenbank|Plataforma de coral|Piattaforma corallina|Plataforma de coral|Istante ng Koral|பவளத் திட்டு|Rak Karang|珊瑚台|珊瑚台|サンゴ棚|산호 선반
Glass Sand|Sable de verre|Glassand|Arena de cristal|Sabbia di vetro|Areia de vidro|Buhanging Salamin|கண்ணாடி மணல்|Pasir Kaca|玻璃沙|玻璃沙|ガラスの砂|유리 모래
Pale Desert at Dusk|Désert pâle au crépuscule|Fahle Wüste in der Dämmerung|Desierto pálido al anochecer|Deserto pallido al tramonto|Deserto pálido ao entardecer|Maputlang Disyerto sa Takipsilim|அந்தியில் வெளிர் பாலைவனம்|Gurun Pucat Senja|黄昏苍白沙漠|黃昏蒼白沙漠|夕暮れの淡き砂漠|황혼의 창백한 사막
Wolfsbane Snowfield|Champ de neige Tue-Loup|Eisenhut-Schneefeld|Campo nevado Matalobos|Nevaio dell'Aconito|Campo nevado Mata-Lobos|Niyebe ng Wolfsbane|ஓநாய்க்கொல்லிப் பனிவெளி|Padang Salju Akonit|乌头雪原|烏頭雪原|トリカブトの雪原|투구꽃 설원
Eyrie Ledge|Corniche de l'aire|Horstsims|Cornisa del nido|Cengia del nido|Saliência do ninho|Gilid ng Pugad|கழுகுக் கூட்டு விளிம்பு|Tebing Sarang|鹰巢崖台|鷹巢崖台|鷲の巣の岩棚|둥지 절벽
The Deep Dark|Les Profondeurs obscures|Die tiefe Dunkelheit|La Oscuridad profunda|Il Buio profondo|A Escuridão profunda|Ang Malalim na Dilim|ஆழ்ந்த இருள்|Kegelapan Dalam|幽深黑暗|幽深黑暗|深き闇|깊은 어둠
Temple Steps|Marches du temple|Tempelstufen|Escalones del templo|Gradini del tempio|Degraus do templo|Hagdan ng Templo|கோயில் படிகள்|Tangga Kuil|神庙台阶|神廟台階|神殿の階段|신전 계단
Bare Bramble|Roncier nu|Kahle Dornenhecke|Zarzal desnudo|Rovo spoglio|Silvado nu|Hubad na Dawag|வெறும் முட்புதர்|Semak Polos|素荆棘丛|素荊棘叢|素のいばら|맨 덤불
Ivy Wrap|Lierre enroulé|Efeuranke|Envoltura de hiedra|Avvolto d'edera|Envolto em hera|Balot ng Galamay|படர்கொடிச் சுற்று|Lilitan Ivy|常春藤缠绕|常春藤纏繞|ツタ巻き|담쟁이 감기
Lantern String|Guirlande de lanternes|Laternenkette|Hilera de farolillos|Fila di lanterne|Cordão de lanternas|Hanay ng Parol|விளக்குச் சரம்|Untaian Lentera|灯笼串|燈籠串|ちょうちん飾り|등불 줄
Shell Garland|Guirlande de coquillages|Muschelgirlande|Guirnalda de conchas|Ghirlanda di conchiglie|Guirlanda de conchas|Girnalda ng Kabibe|சிப்பி மாலை|Untaian Kerang|贝壳花环|貝殼花環|貝がらの花綱|조개 화환
Lily Crown|Couronne de lys|Lilienkrone|Corona de lirios|Corona di gigli|Coroa de lírios|Korona ng Liryo|அல்லிக் கிரீடம்|Mahkota Lili|百合花冠|百合花冠|ユリの冠|백합 왕관
Mushroom Ring|Cercle de champignons|Pilzring|Corro de setas|Cerchio di funghi|Círculo de cogumelos|Bilog ng Kabute|காளான் வளையம்|Cincin Jamur|蘑菇圈|蘑菇圈|キノコの輪|버섯 고리
Kelp Banners|Bannières de varech|Tangbanner|Estandartes de algas|Stendardi di alghe|Estandartes de algas|Banderitas ng Damong-dagat|கடற்பாசிக் கொடிகள்|Panji Rumput Laut|海带旗|海帶旗|コンブの旗|다시마 깃발
Faction Pennant|Fanion de faction|Fraktionswimpel|Banderín de facción|Gagliardetto di fazione|Flâmula de facção|Bandila ng Paksyon|அணிக் கொடி|Panji Faksi|阵营三角旗|陣營三角旗|陣営のペナント|진영 깃발
Sunbleached|Blanchi par le soleil|Sonnengebleicht|Blanqueado por el sol|Sbiancato dal sole|Desbotado pelo sol|Kinupas ng Araw|வெயிலில் வெளுத்தது|Pudar Mentari|日晒褪色|日曬褪色|日にさらされた|햇볕에 바랜
Frost-rimed|Givré|Raureif|Escarchado|Brinato|Coberto de geada|Nababalot ng Yelo|உறைபனி படர்ந்த|Berselimut Embun Beku|结霜|結霜|霜に覆われた|서리 낀
Eagle Perch|Perchoir d'aigle|Adlerhorst|Percha del águila|Posatoio dell'aquila|Poleiro da águia|Dapuan ng Agila|கழுகு அமர்விடம்|Tenggeran Elang|鹰之栖木|鷹之棲木|ワシの止まり木|독수리 횃대
Glowcap Grove|Bosquet de bolets lumineux|Leuchtpilzhain|Arboleda de setas brillantes|Boschetto di funghi luminosi|Bosque de cogumelos brilhantes|Kakahuyan ng Kumikinang na Kabute|ஒளிக்காளான் தோப்பு|Hutan Jamur Bercahaya|荧光菇林|螢光菇林|光るキノコの林|빛버섯 숲
Plain Dot|Point simple|Einfacher Punkt|Punto simple|Punto semplice|Ponto simples|Simpleng Tuldok|எளிய புள்ளி|Titik Polos|普通圆点|普通圓點|ふつうの点|기본 점
Acorn|Gland|Eichel|Bellota|Ghianda|Bolota|Bunga ng Oak|கருவாலிக் கொட்டை|Biji Ek|橡果|橡果|どんぐり|도토리
Clover|Trèfle|Klee|Trébol|Trifoglio|Trevo|Klober|க்ளோவர்|Semanggi|三叶草|三葉草|クローバー|클로버
Paw Print|Empreinte de patte|Pfotenabdruck|Huella de pata|Impronta di zampa|Pegada|Bakas ng Paa|பாதச் சுவடு|Jejak Kaki|爪印|爪印|足あと|발자국
Pebble|Galet|Kiesel|Guijarro|Ciottolo|Seixo|Maliit na Bato|கூழாங்கல்|Kerikil|鹅卵石|鵝卵石|小石|조약돌
Lily Pad|Feuille de nénuphar|Seerosenblatt|Nenúfar|Foglia di ninfea|Vitória-régia|Dahon ng Lotus|அல்லி இலை|Daun Teratai|睡莲叶|睡蓮葉|ハスの葉|연잎
Starfish|Étoile de mer|Seestern|Estrella de mar|Stella marina|Estrela-do-mar|Isdang-bituin|நட்சத்திர மீன்|Bintang Laut|海星|海星|ヒトデ|불가사리
Sun Disc|Disque solaire|Sonnenscheibe|Disco solar|Disco solare|Disco solar|Disko ng Araw|சூரிய வட்டு|Cakram Mentari|日轮|日輪|日輪|태양 원반
Snowflake|Flocon|Schneeflocke|Copo de nieve|Fiocco di neve|Floco de neve|Kristal ng Niyebe|பனித்துகள்|Kepingan Salju|雪花|雪花|雪の結晶|눈송이
Crystal|Cristal|Kristall|Cristal|Cristallo|Cristal|Kristal|படிகம்|Kristal|水晶|水晶|水晶|수정
Round|Rond|Rund|Redonda|Rotonda|Redonda|Bilog|வட்டம்|Bulat|圆形|圓形|丸|원형
Leaf|Feuille|Blatt|Hoja|Foglia|Folha|Dahon|இலை|Daun|叶片|葉片|葉っぱ|나뭇잎
Shell|Coquillage|Muschel|Concha|Conchiglia|Concha|Kabibe|சிப்பி|Kerang|贝壳|貝殼|貝がら|조개
Badge|Insigne|Abzeichen|Insignia|Distintivo|Insígnia|Badge|பதக்கம்|Lencana|徽章|徽章|バッジ|배지
Gem|Gemme|Edelstein|Gema|Gemma|Gema|Hiyas|மணிக்கல்|Permata|宝石|寶石|宝石|보석
Bramble Ring|Anneau de roncier|Dornenring|Anillo de zarzal|Anello di rovo|Anel de silvado|Singsing ng Dawag|முட்புதர் வளையம்|Cincin Semak|荆棘环|荊棘環|いばらの輪|덤불 고리
Sun|Soleil|Sonne|Sol|Sole|Sol|Araw|சூரியன்|Mentari|太阳|太陽|太陽|태양
Snow Crystal|Cristal de neige|Schneekristall|Cristal de nieve|Cristallo di neve|Cristal de neve|Kristal ng Yelo|பனிப் படிகம்|Kristal Salju|雪晶|雪晶|雪の結晶石|눈 결정
Hummingbird Murmuration|Nuée de colibris|Kolibri-Schwarm|Bandada de colibríes|Stormo di colibrì|Revoada de beija-flores|Kawan ng Hummingbird|ஓசனிச்சிட்டுக் கூட்டம்|Kawanan Kolibri|蜂鸟群舞|蜂鳥群舞|ハチドリの群舞|벌새 군무
Otter Ripples|Ondes de loutres|Otterwellen|Ondas de nutrias|Increspature di lontre|Ondas de lontras|Alon ng Otter|நீர்நாய் அலைகள்|Riak Berang-berang|水獭涟漪|水獺漣漪|カワウソの波紋|수달 물결
Frog Lily Pads|Nénuphars de grenouilles|Frosch-Seerosen|Nenúfares de ranas|Ninfee delle rane|Vitórias-régias das rãs|Lotus ng Palaka|தவளை அல்லி இலைகள்|Teratai Katak|青蛙睡莲|青蛙睡蓮|カエルのハス|개구리 연잎
Ant March|Marche des fourmis|Ameisenmarsch|Marcha de hormigas|Marcia delle formiche|Marcha das formigas|Martsa ng Langgam|எறும்பு அணிவகுப்பு|Barisan Semut|蚂蚁行军|螞蟻行軍|アリの行進|개미 행진
Bee Hex Glow|Lueur d'alvéoles|Waben-Leuchten|Brillo de panal|Bagliore d'alveare|Brilho de favo|Kinang ng Pukyutan|தேன்கூட்டு ஒளி|Kilau Sarang Lebah|蜂巢光辉|蜂巢光輝|ハチの巣の光|벌집 빛
Owl Eyes|Yeux de hibou|Eulenaugen|Ojos de búho|Occhi di gufo|Olhos de coruja|Mata ng Kuwago|ஆந்தைக் கண்கள்|Mata Burung Hantu|猫头鹰之眼|貓頭鷹之眼|フクロウの目|부엉이 눈
Grand Murmuration / Bubble Parade|Grande nuée / Parade de bulles|Großer Schwarm / Blasenparade|Gran bandada / Desfile de burbujas|Grande stormo / Parata di bolle|Grande revoada / Desfile de bolhas|Malaking Kawan / Parada ng Bula|பெருங்கூட்டம் / குமிழி ஊர்வலம்|Kawanan Agung / Parade Gelembung|万鸟群舞 / 泡泡游行|萬鳥群舞 / 泡泡遊行|大群舞 / 泡のパレード|대군무 / 거품 행진
Wolf Howl|Hurlement de loup|Wolfsgeheul|Aullido de lobo|Ululato di lupo|Uivo de lobo|Alulong ng Lobo|ஓநாய் ஊளை|Lolongan Serigala|狼嚎|狼嚎|オオカミの遠吠え|늑대 울음
Bat Flutter|Battements de chauves-souris|Fledermausflattern|Aleteo de murciélagos|Svolazzo di pipistrelli|Revoada de morcegos|Pagaspas ng Paniki|வௌவால் படபடப்பு|Kepakan Kelelawar|蝙蝠振翅|蝙蝠振翅|コウモリの羽ばたき|박쥐 날갯짓
Spider Silk|Soie d'araignée|Spinnenseide|Seda de araña|Seta di ragno|Seda de aranha|Sapot ng Gagamba|சிலந்திப் பட்டு|Sutra Laba-laba|蛛丝|蛛絲|クモの糸|거미줄
Faction Animal|Animal de faction|Fraktionstier|Animal de facción|Animale di fazione|Animal da facção|Hayop ng Paksyon|அணி விலங்கு|Hewan Faksi|阵营动物|陣營動物|陣営の動物|진영 동물
Hare|Lièvre|Hase|Liebre|Lepre|Lebre|Liyebre|முயல்|Terwelu|野兔|野兔|ノウサギ|산토끼
Beaver|Castor|Biber|Castor|Castoro|Castor|Beaver|பீவர்|Beaver|河狸|河狸|ビーバー|비버
Frog|Grenouille|Frosch|Rana|Rana|Rã|Palaka|தவளை|Katak|青蛙|青蛙|カエル|개구리
Owl|Hibou|Eule|Búho|Gufo|Coruja|Kuwago|ஆந்தை|Burung Hantu|猫头鹰|貓頭鷹|フクロウ|부엉이
Octopus|Pieuvre|Krake|Pulpo|Polpo|Polvo|Pugita|ஆக்டோபஸ்|Gurita|章鱼|章魚|タコ|문어
Lion|Lion|Löwe|León|Leone|Leão|Leon|சிங்கம்|Singa|狮子|獅子|ライオン|사자
Fox|Renard|Fuchs|Zorro|Volpe|Raposa|Soro|நரி|Rubah|狐狸|狐狸|キツネ|여우
Eagle|Aigle|Adler|Águila|Aquila|Águia|Agila|கழுகு|Elang|鹰|鷹|ワシ|독수리
Hedgehog|Hérisson|Igel|Erizo|Riccio|Ouriço|Hedgehog|முள்ளம்பன்றி|Landak|刺猬|刺蝟|ハリネズミ|고슴도치
Dragon|Dragon|Drache|Dragón|Drago|Dragão|Dragon|டிராகன்|Naga|龙|龍|ドラゴン|드래곤
Jaguar|Jaguar|Jaguar|Jaguar|Giaguaro|Onça-pintada|Jaguar|ஜாகுவார்|Jaguar|美洲豹|美洲豹|ジャガー|재규어
Skirmisher|Escarmoucheur|Plänkler|Escaramucero|Schermagliatore|Escaramuçador|Manlalaban|சிறு மோதல் வீரன்|Petarung|散兵|散兵|小競り合い屋|척후병
Trailblazer|Pionnier|Wegbereiter|Pionero|Pioniere|Desbravador|Tagapagbukas ng Landas|வழிகாட்டி|Perintis|开拓者|開拓者|開拓者|개척자
Collector|Collectionneur|Sammler|Coleccionista|Collezionista|Colecionador|Kolektor|சேகரிப்பாளர்|Kolektor|收藏家|收藏家|コレクター|수집가
Name words|Mots du nom|Namenswörter|Palabras del nombre|Parole del nome|Palavras do nome|Salita sa pangalan|பெயர்ச் சொற்கள்|Kata nama|名字词缀|名字詞綴|名前の言葉|이름 수식어
Raider|Pillard|Plünderer|Asaltante|Predone|Saqueador|Mananalakay|கொள்ளையன்|Penyerbu|突袭者|突襲者|レイダー|약탈자
Tidecaller|Appel des marées|Gezeitenrufer|Llamamareas|Richiamo delle maree|Chamador das marés|Tagatawag ng Alon|அலை அழைப்பவன்|Pemanggil Pasang|唤潮者|喚潮者|潮を呼ぶ者|조수 소환사
Dunewalker|Arpenteur des dunes|Dünenwanderer|Caminadunas|Viandante delle dune|Andarilho das dunas|Manlalakad sa Buhangin|மணல்மேட்டுப் பயணி|Pejalan Bukit Pasir|行沙者|行沙者|砂丘を歩む者|사구 방랑자
Frostbound|Lié au givre|Frostgebunden|Atado a la escarcha|Legato al gelo|Preso ao gelo|Nakagapos sa Yelo|உறைபனிக் கட்டுண்டவன்|Terikat Beku|霜缚者|霜縛者|霜に縛られし者|서리에 묶인 자
Champion of Bramblewood|Champion de Bramblewood|Champion von Bramblewood|Campeón de Bramblewood|Campione di Bramblewood|Campeão de Bramblewood|Kampeon ng Bramblewood|பிராம்பிள்வுட் வீரன்|Juara Bramblewood|荆棘林冠军|荊棘林冠軍|ブランブルウッドの覇者|브램블우드의 챔피언
Warden of the Grove|Gardien du bosquet|Hüter des Hains|Guardián de la arboleda|Custode del boschetto|Guardião do bosque|Tagabantay ng Kakahuyan|தோப்புக் காவலன்|Penjaga Hutan Kecil|林苑守护者|林苑守護者|木立の番人|숲의 수호자
Jungle Whisperer|Murmure de la jungle|Dschungelflüsterer|Susurrador de la selva|Sussurratore della giungla|Sussurrador da selva|Bulong ng Gubat|காட்டு மொழியன்|Pembisik Rimba|丛林低语者|叢林低語者|密林のささやき手|정글의 속삭이는 자
Gradient (2 colours)|Dégradé (2 couleurs)|Verlauf (2 Farben)|Degradado (2 colores)|Sfumatura (2 colori)|Degradê (2 cores)|Gradient (2 kulay)|வண்ணச் சாய்வு (2 நிறங்கள்)|Gradasi (2 warna)|渐变（2 色）|漸層（2 色）|グラデーション（2 色）|그라데이션 (2색)
Jiggle|Tremblote|Wackeln|Temblor|Tremolio|Tremelique|Uga|அசைவு|Goyang|抖动|抖動|ぷるぷる|흔들림
Flicker|Vacillement|Flackern|Parpadeo|Sfarfallio|Cintilar|Kurap|மினுக்கம்|Kedip|闪烁|閃爍|ゆらめき|깜빡임
Gradient (3 colours)|Dégradé (3 couleurs)|Verlauf (3 Farben)|Degradado (3 colores)|Sfumatura (3 colori)|Degradê (3 cores)|Gradient (3 kulay)|வண்ணச் சாய்வு (3 நிறங்கள்)|Gradasi (3 warna)|渐变（3 色）|漸層（3 色）|グラデーション（3 色）|그라데이션 (3색)
Shimmer|Miroitement|Schimmer|Destello|Luccichio|Cintilância|Kinang|பளபளப்பு|Kilau|微光|微光|きらめき|일렁임
Dance|Danse|Tanz|Baile|Danza|Dança|Sayaw|நடனம்|Menari|舞动|舞動|ダンス|춤
Frost Breath|Souffle de givre|Frosthauch|Aliento helado|Soffio di gelo|Sopro gelado|Hininga ng Yelo|உறைபனி மூச்சு|Napas Beku|霜息|霜息|霜の吐息|서리 숨결
Ember Glow|Lueur de braise|Glutschein|Brillo de brasa|Bagliore di brace|Brilho de brasa|Liwanag ng Baga|தணல் ஒளி|Cahaya Bara|余烬之光|餘燼之光|残り火の輝き|불씨 빛
Clover Field|Champ de trèfles|Kleefeld|Campo de tréboles|Campo di trifogli|Campo de trevos|Parang ng Klober|க்ளோவர் வயல்|Ladang Semanggi|三叶草原|三葉草原|クローバー野原|클로버 들판
Swamp Fog|Brouillard des marais|Sumpfdunst|Niebla de pantano|Foschia di palude|Névoa de pântano|Hamog ng Latian|சதுப்பு மூடுபனி|Kabut Paya|沼泽雾|沼澤霧|沼のもや|늪 안개구름
Desert Mirage|Mirage du désert|Wüstenspiegelung|Espejismo del desierto|Miraggio del deserto|Miragem do deserto|Malikmata ng Disyerto|பாலைவனக் கானல்|Fatamorgana Gurun|沙漠幻影|沙漠幻影|砂漠の蜃気楼|사막 신기루
Highland Clouds|Nuages des hautes terres|Hochlandwolken|Nubes de las tierras altas|Nubi degli altipiani|Nuvens das terras altas|Ulap ng Kabundukan|மலைநாட்டு மேகங்கள்|Awan Dataran Tinggi|高地云海|高地雲海|高地の雲|고원의 구름
Crystal Cavern|Caverne de cristal|Kristallhöhle|Caverna de cristal|Caverna di cristallo|Caverna de cristal|Kuweba ng Kristal|படிகக் குகை|Gua Kristal|水晶洞窟|水晶洞窟|水晶の洞窟|수정 동굴
Reed|Roseau|Schilf|Junco|Canna|Junco|Tambo|நாணல்|Buluh|芦苇|蘆葦|アシ|갈대
Sandstone|Grès|Sandstein|Arenisca|Arenaria|Arenito|Batong-buhangin|மணற்கல்|Batu Pasir|砂岩|砂岩|砂岩|사암
Feathered|À plumes|Gefiedert|Emplumado|Piumato|Emplumado|May Balahibo|இறகு அணிந்த|Berbulu|羽饰|羽飾|羽根飾り|깃털 장식
Prismatic|Prismatique|Prismatisch|Prismático|Prismatico|Prismático|Prismatiko|பட்டக ஒளி|Prismatik|棱彩|稜彩|プリズム|프리즘
Wave|Salut|Winken|Saludo|Saluto|Aceno|Kaway|கையசைப்பு|Lambaian|挥手|揮手|手をふる|손 흔들기
Nice!|Joli !|Stark!|¡Genial!|Grande!|Boa!|Galing!|அருமை!|Mantap!|漂亮！|漂亮！|ナイス！|좋아요!
Good Game|Bien joué|Gutes Spiel|Buena partida|Bella partita|Bom jogo|Magandang Laro|நல்ல ஆட்டம்|Permainan Bagus|打得好|打得好|いい勝負|좋은 게임
Oops|Oups|Hoppla|Ups|Ops|Ops|Naku|அய்யோ|Ups|哎呀|哎呀|おっと|앗
Sleepy|Endormi|Müde|Dormilón|Assonnato|Sonolento|Inaantok|தூக்கம்|Mengantuk|困了|睏了|ねむい|졸려
Cheer|Hourra|Jubel|Ánimo|Evviva|Viva|Hiyaw|ஆரவாரம்|Sorak|欢呼|歡呼|やったー|환호
Wow|Waouh|Wow|Guau|Wow|Uau|Wow|ஆஹா|Wah|哇|哇|わお|와
Thinking|Réflexion|Grübeln|Pensando|Riflessione|Pensando|Nag-iisip|சிந்தனை|Berpikir|思考中|思考中|考え中|생각 중
Zoom|Zoom|Zoom|Zum|Sfreccia|Zum|Zoom|வேகம்|Wuss|嗖|嗖|ビューン|슝
Seal Laugh|Rire de phoque|Robbenlachen|Risa de foca|Risata di foca|Risada de foca|Tawa ng Seal|சீல் சிரிப்பு|Tawa Anjing Laut|海豹大笑|海豹大笑|アザラシの笑い|물범 웃음
Howl|Hurlement|Heulen|Aullido|Ululato|Uivo|Alulong|ஊளை|Lolongan|嚎叫|嚎叫|遠吠え|울부짖음
Tiny Roar|Petit rugissement|Kleines Brüllen|Pequeño rugido|Piccolo ruggito|Pequeno rugido|Munting Ungol|சிறு கர்ஜனை|Auman Kecil|小小咆哮|小小咆哮|ちいさな咆哮|작은 포효
Highlight Ring|Anneau lumineux|Leuchtring|Anillo resaltado|Anello luminoso|Anel de destaque|Singsing na Liwanag|ஒளி வளையம்|Cincin Sorot|高亮光环|高亮光環|光の輪|강조 고리
Your Character|Votre personnage|Deine Figur|Tu personaje|Il tuo personaggio|Seu personagem|Iyong Karakter|உங்கள் பாத்திரம்|Karaktermu|你的角色|你的角色|あなたのキャラ|내 캐릭터
Lantern|Lanterne|Laterne|Farol|Lanterna|Lanterna|Parol|விளக்கு|Lentera|灯笼|燈籠|ランタン|등불
Pennant|Fanion|Wimpel|Banderín|Gagliardetto|Flâmula|Bandila|கொடி|Panji|三角旗|三角旗|ペナント|삼각기
Paper Boat|Bateau en papier|Papierboot|Barco de papel|Barchetta di carta|Barco de papel|Bangkang Papel|காகிதப் படகு|Perahu Kertas|纸船|紙船|紙の舟|종이배
Kite|Cerf-volant|Drachen|Cometa|Aquilone|Pipa|Saranggola|பட்டம்|Layang-layang|风筝|風箏|凧|연
Lily Raft|Radeau de nénuphar|Seerosenfloß|Balsa de nenúfar|Zattera di ninfea|Jangada de vitória-régia|Balsang Lotus|அல்லித் தெப்பம்|Rakit Teratai|睡莲筏|睡蓮筏|ハスのいかだ|연잎 뗏목
Hot-air Balloon|Montgolfière|Heißluftballon|Globo aerostático|Mongolfiera|Balão de ar quente|Lobong Panghimpapawid|வெப்பக் காற்று பலூன்|Balon Udara|热气球|熱氣球|気球|열기구
Sled|Luge|Schlitten|Trineo|Slitta|Trenó|Paragos|பனிச்சறுக்கு வண்டி|Kereta Salju|雪橇|雪橇|そり|썰매
Eagle Shadow|Ombre d'aigle|Adlerschatten|Sombra de águila|Ombra d'aquila|Sombra de águia|Anino ng Agila|கழுகு நிழல்|Bayangan Elang|鹰影|鷹影|ワシの影|독수리 그림자
Glow Lantern|Lanterne lumineuse|Leuchtlaterne|Farol brillante|Lanterna luminosa|Lanterna brilhante|Kumikinang na Parol|ஒளி விளக்கு|Lentera Bercahaya|荧光灯笼|螢光燈籠|光るランタン|빛나는 등불
Dotted Path|Chemin pointillé|Gepunkteter Pfad|Camino punteado|Sentiero tratteggiato|Caminho pontilhado|Tuldok na Landas|புள்ளிப் பாதை|Jalur Titik|虚线小路|虛線小路|点線の道|점선 길
Paw Prints|Empreintes de pattes|Pfotenspuren|Huellas de patas|Impronte di zampe|Pegadas|Mga Bakas ng Paa|பாதச் சுவடுகள்|Jejak Kaki Hewan|爪印足迹|爪印足跡|肉球の足あと|발바닥 자국
Petals|Pétales|Blütenblätter|Pétalos|Petali|Pétalas|Talulot|இதழ்கள்|Kelopak|花瓣|花瓣|花びら|꽃잎
Shells|Coquillages|Muscheln|Conchas|Conchiglie|Conchas|Mga Kabibe|சிப்பிகள்|Kerang-kerang|贝壳串|貝殼串|貝がらたち|조개껍데기
Ripples|Ondulations|Wellenringe|Ondas|Increspature|Ondulações|Mga Alon|சிற்றலைகள்|Riak|涟漪|漣漪|波紋|잔물결
Fireflies|Lucioles|Glühwürmchen|Luciérnagas|Lucciole|Vaga-lumes|Mga Alitaptap|மின்மினிகள்|Kunang-kunang|萤火虫|螢火蟲|ホタル|반딧불이
Bubbles|Bulles|Blasen|Burbujas|Bolle|Bolhas|Mga Bula|குமிழிகள்|Gelembung|泡泡|泡泡|泡|거품
Sand Swirls|Tourbillons de sable|Sandwirbel|Remolinos de arena|Mulinelli di sabbia|Redemoinhos de areia|Ikot ng Buhangin|மணல் சுழல்கள்|Pusaran Pasir|沙之旋涡|沙之漩渦|砂の渦|모래 소용돌이
Snow Prints|Traces dans la neige|Schneespuren|Huellas en la nieve|Orme nella neve|Pegadas na neve|Bakas sa Niyebe|பனிச் சுவடுகள்|Jejak Salju|雪中足迹|雪中足跡|雪の足あと|눈 발자국
Feathers|Plumes|Federn|Plumas|Piume|Penas|Mga Balahibo|இறகுகள்|Bulu-bulu|羽毛串|羽毛串|羽根たち|깃털들
Embers|Braises|Glut|Brasas|Braci|Brasas|Mga Baga|தணல்கள்|Bara Api|余烬|餘燼|火の粉|불씨들
Meadow Lark|Alouette des prés|Wiesenlerche|Alondra del prado|Allodola dei prati|Cotovia do prado|Pipit ng Parang|புல்வெளி வானம்பாடி|Branjangan Padang|草地云雀|草地雲雀|野ヒバリ|들종다리
Harbour Jig|Gigue du port|Hafen-Jig|Giga del puerto|Giga del porto|Giga do porto|Sayaw ng Daungan|துறைமுக நடனம்|Jig Pelabuhan|港口吉格舞|港口吉格舞|港のジグ|항구 지그
Frog Chorus|Chœur de grenouilles|Froschchor|Coro de ranas|Coro di rane|Coro de rãs|Koro ng Palaka|தவளைக் கோரஸ்|Paduan Katak|蛙鸣合唱|蛙鳴合唱|カエルの合唱|개구리 합창
Forest Horn|Cor de la forêt|Waldhorn|Cuerno del bosque|Corno della foresta|Trompa da floresta|Tambuli ng Gubat|காட்டுக் கொம்பு|Terompet Hutan|森林号角|森林號角|森の角笛|숲의 뿔피리
Steel-drum Tide|Marée de steel-drum|Steeldrum-Flut|Marea de tambor metálico|Marea di steel drum|Maré de steel drum|Alon ng Steel Drum|எஃகு முரசு அலை|Pasang Steel Drum|钢鼓潮声|鋼鼓潮聲|スチールドラムの潮|스틸드럼 물결
Desert Oud|Oud du désert|Wüsten-Oud|Laúd del desierto|Oud del deserto|Alaúde do deserto|Oud ng Disyerto|பாலைவன ஊத்|Oud Gurun|沙漠乌德琴|沙漠烏德琴|砂漠のウード|사막의 우드
Ice Bells|Cloches de glace|Eisglocken|Campanas de hielo|Campane di ghiaccio|Sinos de gelo|Kampanang Yelo|பனி மணிகள்|Lonceng Es|冰铃|冰鈴|氷の鐘|얼음 종
Alphorn|Cor des Alpes|Alphorn|Trompa alpina|Corno alpino|Trompa alpina|Alphorn|ஆல்ப்ஸ் கொம்பு|Alphorn|阿尔卑斯长号|阿爾卑斯長號|アルプホルン|알프호른
Volcano Drums|Tambours du volcan|Vulkantrommeln|Tambores del volcán|Tamburi del vulcano|Tambores do vulcão|Tambol ng Bulkan|எரிமலை முரசுகள்|Genderang Gunung Api|火山战鼓|火山戰鼓|火山の太鼓|화산 북소리
Jungle Chorus|Chœur de la jungle|Dschungelchor|Coro de la selva|Coro della giungla|Coro da selva|Koro ng Gubat|காட்டுக் கோரஸ்|Paduan Rimba|丛林合唱|叢林合唱|密林の合唱|정글 합창
Green Cloth|Toile verte|Grünes Leinen|Tela verde|Tela verde|Tecido verde|Berdeng Tela|பச்சைத் துணி|Kain Hijau|绿布|綠布|緑の布|녹색 천
Oak Boards|Planches de chêne|Eichenbretter|Tablas de roble|Assi di quercia|Tábuas de carvalho|Tabla ng Oak|கருவாலிப் பலகைகள்|Papan Ek|橡木板|橡木板|オークの板|참나무 판
Reed Weave|Tressage de roseaux|Schilfgeflecht|Tejido de junco|Intreccio di canne|Trama de junco|Habing Tambo|நாணல் பின்னல்|Anyaman Buluh|芦苇编织|蘆葦編織|アシ編み|갈대 엮음
Pressed Flowers|Fleurs séchées|Gepresste Blumen|Flores prensadas|Fiori pressati|Flores prensadas|Pinatuyong Bulaklak|அழுத்திய மலர்கள்|Bunga Kering|压花|壓花|押し花|압화
Gilt Corners|Coins dorés|Goldecken|Esquinas doradas|Angoli dorati|Cantos dourados|Ginintuang Sulok|பொன் மூலைகள்|Sudut Emas|鎏金书角|鎏金書角|金の角飾り|금박 모서리
Coral-bound|Relié de corail|Korallengebunden|Encuadernado en coral|Rilegato in corallo|Encadernado em coral|Nakabalot sa Koral|பவளக் கட்டு|Bersampul Karang|珊瑚装帧|珊瑚裝幀|サンゴ装丁|산호 장정
Sun-bleached Vellum|Vélin blanchi|Sonnengebleichtes Pergament|Vitela blanqueada|Pergamena sbiancata|Velino desbotado|Kinupas na Vellum|வெளுத்த தோல்தாள்|Perkamen Pudar|日晒羊皮纸|日曬羊皮紙|日焼けした羊皮紙|햇볕에 바랜 양피지
Frost Folio|Folio de givre|Frostfolio|Folio helado|Folio di brina|Fólio gelado|Folyong Yelo|உறைபனிப் புத்தகம்|Folio Beku|霜之对开本|霜之對開本|霜のフォリオ|서리 폴리오
Feather Quill|Plume d'écriture|Federkiel|Pluma de ave|Penna d'oca|Pena de escrever|Panulat na Balahibo|இறகு எழுதுகோல்|Pena Bulu|羽毛笔|羽毛筆|羽ペン|깃펜
Codex of the Deep|Codex des abysses|Kodex der Tiefe|Códice de las profundidades|Codice degli abissi|Códice das profundezas|Codex ng Kalaliman|ஆழத்தின் நூலகம்|Kodeks Kedalaman|深渊图鉴|深淵圖鑑|深淵の図鑑|심연의 도감
Acorn Pair|Paire de glands|Eichelpaar|Par de bellotas|Coppia di ghiande|Par de bolotas|Pares ng Bunga ng Oak|இரட்டைக் கருவாலிக் கொட்டை|Sepasang Biji Ek|双橡果|雙橡果|どんぐりペア|도토리 한 쌍
Clover Sprig|Brin de trèfle|Kleezweig|Ramito de trébol|Rametto di trifoglio|Raminho de trevo|Sanga ng Klober|க்ளோவர் துளிர்|Ranting Semanggi|三叶草枝|三葉草枝|クローバーの小枝|클로버 가지
Paper Lantern|Lanterne en papier|Papierlaterne|Farolillo de papel|Lanterna di carta|Lanterna de papel|Papel na Parol|காகித விளக்கு|Lentera Kertas|纸灯笼|紙燈籠|ちょうちん|종이 등
Shell Pile|Tas de coquillages|Muschelhaufen|Montón de conchas|Mucchio di conchiglie|Pilha de conchas|Tumpok ng Kabibe|சிப்பிக் குவியல்|Tumpukan Kerang|贝壳堆|貝殼堆|貝がらの山|조개 더미
Lily Blossom|Fleur de lys|Lilienblüte|Flor de lirio|Fiore di giglio|Flor de lírio|Bulaklak ng Liryo|அல்லி மலர்|Bunga Lili|百合花|百合花|ユリの花|백합꽃
Toadstool Trio|Trio de champignons|Fliegenpilz-Trio|Trío de setas|Trio di funghi|Trio de cogumelos|Tatlong Kabute|மூன்று காளான்கள்|Trio Jamur|毒菇三兄弟|毒菇三兄弟|キノコ三兄弟|버섯 삼총사
Coral Sprig|Brin de corail|Korallenzweig|Ramita de coral|Rametto di corallo|Raminho de coral|Sanga ng Koral|பவளக் கிளை|Ranting Karang|珊瑚枝|珊瑚枝|サンゴの小枝|산호 가지
Sun Totem|Totem solaire|Sonnentotem|Tótem solar|Totem solare|Totem solar|Totem ng Araw|சூரியத் தூண்|Totem Mentari|太阳图腾|太陽圖騰|太陽のトーテム|태양 토템
Pine Cone Garland|Guirlande de pommes de pin|Tannenzapfengirlande|Guirnalda de piñas|Ghirlanda di pigne|Guirlanda de pinhas|Girnalda ng Pine Cone|பைன் கூம்பு மாலை|Untaian Buah Pinus|松果花环|松果花環|松ぼっくりの花綱|솔방울 화환
Eagle Feather Spray|Gerbe de plumes d'aigle|Adlerfedernstrauß|Ramillete de plumas de águila|Mazzo di piume d'aquila|Ramo de penas de águia|Kumpol ng Balahibo ng Agila|கழுகு இறகுக் கொத்து|Rangkaian Bulu Elang|鹰羽束|鷹羽束|ワシの羽飾り|독수리 깃털 다발
Ember Brazier|Brasero de braises|Glutbecken|Brasero de brasas|Braciere|Braseiro|Lalagyan ng Baga|தணல் கலம்|Anglo Bara|余烬火盆|餘燼火盆|火鉢|불씨 화로
Starlight Crystal|Cristal d'étoiles|Sternenlichtkristall|Cristal de luz estelar|Cristallo di luce stellare|Cristal de luz estelar|Kristal ng Liwanag-bituin|நட்சத்திர ஒளிப் படிகம்|Kristal Cahaya Bintang|星光水晶|星光水晶|星明かりの水晶|별빛 수정
Sparrow|Moineau|Spatz|Gorrión|Passero|Pardal|Maya|சிட்டுக்குருவி|Burung Gereja|麻雀|麻雀|スズメ|참새
Ladybird|Coccinelle|Marienkäfer|Mariquita|Coccinella|Joaninha|Salagubang na Batik|பொறி வண்டு|Kepik|瓢虫|瓢蟲|テントウムシ|무당벌레
Hermit Crab|Bernard-l'ermite|Einsiedlerkrebs|Cangrejo ermitaño|Paguro|Caranguejo-eremita|Umang|துறவி நண்டு|Kelomang|寄居蟹|寄居蟹|ヤドカリ|소라게
Tree Frog|Rainette|Laubfrosch|Ranita de árbol|Raganella|Perereca|Palakang Puno|மரத் தவளை|Katak Pohon|树蛙|樹蛙|アマガエル|청개구리
Seahorse|Hippocampe|Seepferdchen|Caballito de mar|Cavalluccio marino|Cavalo-marinho|Kabayo-kabayohan|கடல் குதிரை|Kuda Laut|海马|海馬|タツノオトシゴ|해마
Fennec Fox|Fennec|Wüstenfuchs|Fénec|Fennec|Feneco|Fennec Fox|பாலைவன நரி|Rubah Fennec|耳廓狐|耳廓狐|フェネック|사막여우
Arctic Fox Kit|Renardeau polaire|Polarfuchs-Welpe|Cría de zorro ártico|Cucciolo di volpe artica|Filhote de raposa-do-ártico|Batang Arctic Fox|துருவ நரிக் குட்டி|Anak Rubah Arktik|北极狐幼崽|北極狐幼崽|ホッキョクギツネの子|북극여우 새끼
Eaglet|Aiglon|Adlerküken|Aguilucho|Aquilotto|Filhote de águia|Inakay ng Agila|கழுகுக் குஞ்சு|Anak Elang|雏鹰|雛鷹|ワシのひな|새끼 독수리
Quetzal|Quetzal|Quetzal|Quetzal|Quetzal|Quetzal|Quetzal|குவெட்சால்|Quetzal|凤尾绿咬鹃|鳳尾綠咬鵑|ケツァール|케찰"""
TABLE = {"pack": {}}
for line in ROWS.strip().split("\n"):
    parts = line.split("|")
    assert len(parts) == 13, line
    TABLE["pack"][parts[0]] = parts[1:]
