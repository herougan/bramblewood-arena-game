# 2026-12-01 (package MAPORDER1-E, NEWCARDS3-1 a): names and flavour of the two NEWCARDS3 cards that waited for Wound / Excavate.
# Applied with: python3 tools/i18n_add.py tools/i18n_2026_12_01_maporder1e_cards.py. Draft status: tl, ta, ja, ko need a native read.
L = 'fr de es it pt tl ta id zh-Hans zh-Hant ja ko'.split()
CARDS = {
 "Wolfsbane Harrier": ["Harceleur Tue-Loup", "Eisenhut-Hetzer", "Acosador Matalobos", "Inseguitore Aconito", "Perseguidor Mata-Lobos", "Mangangaso ng Wolfsbane", "ஓநாய்க்கொல்லி துரத்தி", "Pemburu Wolfsbane", "狼毒追猎者", "狼毒追獵者", "トリカブトの追い手", "투구꽃 추격자"],
 "Naked Mole-rat Digger": ["Rat-Taupe Nu Fouisseur", "Nacktmull-Gräber", "Rata topo desnuda excavadora", "Eterocefalo Scavatore", "Rato-toupeira-pelado Escavador", "Manghuhukay na Hubad na Daga-Nunal", "நிர்வாண மோல்-எலி தோண்டி", "Penggali Tikus Tanah Telanjang", "裸鼹鼠掘工", "裸鼴鼠掘工", "ハダカデバネズミの掘り手", "벌거숭이두더지쥐 굴착꾼"],
}
FLAVOR = {
 "It does not need to bring the musk ox down. It needs the musk ox to stop healing.": [
  "Il n'a pas besoin d'abattre le bœuf musqué. Il lui faut seulement qu'il cesse de guérir.",
  "Er muss den Moschusochsen nicht fällen. Er muss nur dafür sorgen, dass er nicht mehr heilt.",
  "No necesita derribar al buey almizclero. Necesita que deje de sanar.",
  "Non deve abbattere il bue muschiato. Deve solo impedirgli di guarire.",
  "Não precisa de derrubar o boi-almiscarado. Precisa que ele deixe de sarar.",
  "Hindi nito kailangang pabagsakin ang musk ox. Kailangan lang nitong pigilan ang paggaling nito.",
  "கஸ்தூரி எருதை வீழ்த்த வேண்டியதில்லை. அது குணமாவதை நிறுத்தினால் போதும்.",
  "Ia tak perlu menjatuhkan lembu kesturi. Ia hanya perlu membuatnya berhenti sembuh.",
  "它不必扑倒麝牛。它只需要麝牛不再愈合。",
  "牠不必撲倒麝牛。牠只需要麝牛不再癒合。",
  "ジャコウウシを倒す必要はない。傷が癒えなくなればいい。",
  "사향소를 쓰러뜨릴 필요는 없어요. 상처가 낫지 않게만 하면 돼요.",
 ],
 "\"We dig. Sometimes we dig up something that was here before us. We let it help.\"": [
  "« Nous creusons. Parfois, nous déterrons quelque chose qui était là avant nous. Nous le laissons aider. »",
  "„Wir graben. Manchmal graben wir etwas aus, das vor uns hier war. Wir lassen es helfen.“",
  "«Cavamos. A veces desenterramos algo que estaba aquí antes que nosotros. Dejamos que ayude.»",
  "«Scaviamo. A volte dissotterriamo qualcosa che era qui prima di noi. Lo lasciamo aiutare.»",
  "«Cavamos. Às vezes desenterramos algo que já cá estava antes de nós. Deixamo-lo ajudar.»",
  "\"Naghuhukay kami. Minsan may nahuhukay kaming naroon na bago pa kami. Hinahayaan namin itong tumulong.\"",
  "\"நாங்கள் தோண்டுகிறோம். சில நேரம் எங்களுக்கு முன்பே இங்கிருந்ததைத் தோண்டி எடுக்கிறோம். அதை உதவ விடுகிறோம்.\"",
  "\"Kami menggali. Kadang kami menggali sesuatu yang sudah ada sebelum kami. Kami biarkan ia membantu.\"",
  "“我们挖掘。有时挖出比我们更早在这里的东西。我们让它帮忙。”",
  "「我們挖掘。有時挖出比我們更早在這裡的東西。我們讓它幫忙。」",
  "「掘るんだ。ときどき、ぼくらより前からここにいたものが出てくる。手伝ってもらうのさ。」",
  "\"우린 파요. 가끔은 우리보다 먼저 여기 있던 걸 파내요. 그러면 도와달라고 해요.\"",
 ],
}
TABLE = {"cards": CARDS, "flavor": {en: dict(zip(L, v)) for en, v in FLAVOR.items()}}
assert all(len(v) == 12 for v in list(CARDS.values()) + list(FLAVOR.values()))
