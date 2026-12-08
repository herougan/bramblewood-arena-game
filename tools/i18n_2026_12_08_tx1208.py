"""TX1208 (2026-12-08): quality pass on the 30 player texts of 12-07 / 12-08. Writes tools/i18n_2026_12_08_tx1208.json; then: python3 tools/i18n_add.py tools/i18n_2026_12_08_tx1208.json --overwrite"""
import json, re, sys, subprocess
sys.path.insert(0, 'tools'); import i18n_add
CODES = i18n_add.CODES
src = open('bramblewood-texts.js').read()
KEYS = """tutorial.you-look-like-you-need-help results.your-first-deck-is-waiting-part ui.sk-cast-darkness ui.sk2-disarm ui.sk2-fortification ui.sk2-harvest-codex ui.rw-drops ui.eng27-unfortify ui.eng27-grant ui.eng27-hype ui.eng33-thanatosis-codex ui.sk-bulldoze-codex ui.sfx1207-master ui.sfx1207-reduced ui.uxd-shop-short ui.uxd-more ui.uxf-press-pass ui.uxf-story ui.uxf-side-hint ui.uxf-take-deck ui.uxf-xp-note ui.engprev-random ui.engprev-dodge ui.engprev-miss ui.engprev-sure-miss ui.uxg-stats-legend ui.uxg-road-tip ui.uxg-trek-tip ui.uxg-map-hint ui.uxh-field-q""".split()
EN = {k: json.loads(re.search(r'"' + re.escape(k) + r'":\s*("(?:[^"\\]|\\.)*")', src).group(1)) for k in KEYS}
L = {c: json.load(open('lang/%s.json' % c)) for c in CODES}
cur = {k: {c: L[c].get(i18n_add.core(EN[k]), '') for c in CODES} for k in KEYS}  # '' when the English was just replaced
NEWEN = {
 'ui.sk2-disarm': "On Emerge, grabs the nearest dropped enemy weapon. Its hits steal a unit's weapon. Not if it has one.",
 'ui.sk2-harvest-codex': "A coin flip picks each action. When it harvests, there is no swing and no On Strike. Lumberjack adds to it.",
}
NEWTR = {
 'ui.sk2-disarm': dict(
  fr="À l’émergence, prend l’arme ennemie lâchée la plus proche ; ses coups volent l’arme d’une unité. Pas si elle en a déjà une.",
  de="Beim Auftauchen nimmt es die nächste abgelegte Feindwaffe; seine Treffer stehlen einer Einheit die Waffe. Nicht, wenn es schon eine hat.",
  es="Al emerger, toma el arma enemiga caída más cercana; sus golpes roban el arma a una unidad. No si ya tiene una.",
  it="All’emersione, prende l’arma nemica caduta più vicina; i suoi colpi rubano l’arma a un’unità. Non se ne ha già una.",
  pt="Ao emergir, pega a arma inimiga caída mais próxima; os seus golpes roubam a arma de uma unidade. Não se já tiver uma.",
  tl="Kapag lumitaw, kinukuha ang pinakamalapit na nalaglag na sandata ng kalaban; ninanakaw ng mga tama nito ang sandata ng unit. Hindi kung may hawak na ito.",
  ta="தோன்றும்போது, எதிரியின் அருகில் விழுந்த ஆயுதத்தை எடுக்கும்; அதன் தாக்குதல்கள் ஓர் அலகின் ஆயுதத்தைத் திருடும். ஏற்கனவே இருந்தால் இல்லை.",
  id="Saat Muncul, mengambil senjata musuh terdekat yang terjatuh; serangannya mencuri senjata unit. Tidak jika sudah punya.",
  **{'zh-Hans': "登场时，拿走最近的掉落敌方武器；它的命中会偷走单位的武器。已有武器时不会。",
     'zh-Hant': "登場時，拿走最近的掉落敵方武器；它的命中會偷走單位的武器。已有武器時不會。"},
  ja="登場時、最も近くに落ちている敵の武器を拾う。命中するとユニットの武器を盗む。すでに持っていれば拾わない。",
  ko="등장 시 가장 가까운 떨어진 적의 무기를 줍습니다. 적중 시 유닛의 무기를 훔칩니다. 이미 있으면 줍지 않습니다."),
 'ui.sk2-harvest-codex': dict(
  fr="Une pièce décide de chaque action. Quand elle récolte : pas de coup, pas d’effet À la frappe. Bûcheronne s’y ajoute.",
  de="Ein Münzwurf bestimmt jede Aktion. Bei einer Ernte gibt es keinen Schlag und kein Beim Zuschlagen. Holzfäller zählt dazu.",
  es="Una moneda decide cada acción. Si cosecha: sin golpe y sin Al golpear. Leñadora se suma.",
  it="Una moneta decide ogni azione. Se raccoglie: niente colpo e niente Al colpo. Taglialegna si somma.",
  pt="Uma moeda decide cada ação. Se colhe: sem golpe e sem Ao golpear. Lenhador soma.",
  tl="Barya ang pumipili ng bawat aksiyon. Kapag umani ito: walang hampas, walang Kapag humampas. Nadadagdag ang Mangangahoy.",
  ta="ஒவ்வொரு செயலையும் ஒரு நாணயம் தீர்மானிக்கும். அறுவடை செய்தால்: தாக்குதல் இல்லை, அடிக்கும்போது இல்லை. மரவெட்டி சேரும்.",
  id="Lemparan koin menentukan tiap aksi. Saat memanen: tanpa serangan, tanpa Saat Menghantam. Penebang menambah.",
  **{'zh-Hans': "每次行动由抛硬币决定。收获时：不攻击，不触发打击时。伐木工会加成。",
     'zh-Hant': "每次行動由擲硬幣決定。收穫時：不攻擊，不觸發打擊時。伐木工會加成。"},
  ja="コイン投げで毎回の行動が決まる。収穫のときは攻撃せず、打撃時も起きない。木こりが上乗せされる。",
  ko="동전 던지기로 매번 행동이 정해집니다. 수확할 때는 공격도 타격 시도 없습니다. 나무꾼이 더해집니다."),
}
def sub(k, **pairs):
    return {c: (lambda t: t)(cur[k][c]) for c in CODES}
FIX = {}  # key -> {code: text}
def rep(k, c, *pairs):
    t = FIX.setdefault(k, {}).get(c, cur[k][c])
    for a, b in pairs:
        assert a in t or b in t, (k, c, a)  # safe to run twice
        t = t.replace(a, b)
    FIX[k][c] = t
def setv(k, c, v): FIX.setdefault(k, {})[c] = v
T = 'ui.eng33-thanatosis-codex'
rep(T, 'fr', ('pas de Au trépas', 'pas d’effet Au trépas'), ('sa ronce', 'son roncier'), ('1 PV, en gardant ses PV max,', '1 de Santé, en gardant sa Santé max,'))
rep(T, 'de', ('Dornenburg', 'Dornenhecke'), ('1 Gesundheit', '1 Leben'), ('maximale Gesundheit', 'maximales Leben'))
rep(T, 'es', ('su zarza', 'su zarzal'))
rep(T, 'pt', ('a sua sarça', 'o seu silvado'))
rep(T, 'tl', ('bramble nito', 'dawag nito'))
rep(T, 'ta', ('தானட்டோசிஸ்', 'இறந்ததுபோல் நடிப்பு'))
rep(T, 'zh-Hans', ('荆棘堡', '荆棘丛')); rep(T, 'zh-Hant', ('荊棘堡', '荊棘叢'))
rep(T, 'ja', ('イバラ', 'いばら'), ('タナトーシス', '擬死'))
rep(T, 'ko', ('가시덤불', '덤불'), ('타나토시스', '의사'))
U = 'ui.eng27-unfortify'
rep(U, 'de', ('Ranke', 'Dornenhecke')); rep(U, 'es', ('tu propia zarza', 'tu propio zarzal'))
setv(U, 'pt', 'Uma desvantagem: ao emergir, o seu próprio silvado recebe {x} durante o combate.')
setv(U, 'tl', 'Isang kahinaan: kapag lumitaw, ang sarili mong dawag ay makakakuha ng {x} sa buong laban.')
rep(U, 'zh-Hans', ('荆棘', '荆棘丛')); rep(U, 'zh-Hant', ('荊棘', '荊棘叢'))
rep(U, 'ja', ('イバラ', 'いばら')); rep(U, 'ko', ('가시덤불', '덤불'))
H = 'ui.eng27-hype'
setv(H, 'zh-Hans', '登场时，攻击最高的 {n} 名可进行的友军立即再行动一次。'); setv(H, 'zh-Hant', '登場時，攻擊最高的 {n} 名可進行的友軍立即再行動一次。')
setv(H, 'ja', '登場時、攻撃が最も高い準備OKの味方{n}体がすぐもう一度行動する。'); setv(H, 'ko', '등장 시 공격이 가장 높은 행동 가능한 아군 {n}명이 즉시 다시 행동합니다.')
setv('ui.sk-cast-darkness', 'tl', 'Kapag lumitaw: bumababa ang Kadiliman sa larangan habang buhay ito.')
rep('ui.sk2-fortification', 'ta', ('கட்டமைப்பை', 'கட்டடத்தை'))
rep('tutorial.you-look-like-you-need-help', 'tl', ('sa field', 'sa larangan'))
rep('tutorial.you-look-like-you-need-help', 'id', ('ke lapangan', 'ke medan'))
setv('ui.uxf-xp-note', 'tl', 'Pinapataas ng XP ang Antas mo. Nakukuha ito sa mga laban.')
P = 'ui.uxf-press-pass'
setv(P, 'tl', 'Tapos na? Pindutin ang Laktawan para tapusin ang turn mo.')
setv(P, 'ta', 'முடிந்ததா? உங்கள் திருப்பத்தை முடிக்க “தவிர்” அழுத்துங்கள்.')
setv(P, 'id', 'Selesai? Tekan Lewati untuk mengakhiri giliranmu.')
setv(P, 'ko', '끝났나요? 넘기기를 눌러 턴을 끝내세요.')
rep('ui.uxf-side-hint', 'ta', ('ஹம்மிங்பறவைகள்', 'ரீங்காரப் பறவைகள்'))
rep('ui.uxg-road-tip', 'zh-Hans', ('道路：', '征途：')); rep('ui.uxg-road-tip', 'zh-Hant', ('道路：', '征途：'))
setv('ui.uxg-road-tip', 'ja', 'ロード：戦いのマップ。')
TR = 'ui.uxg-trek-tip'
rep(TR, 'fr', ('Périple', 'Rando')); rep(TR, 'es', ('Travesía', 'Ruta')); rep(TR, 'pt', ('Jornada', 'Trilha'))
rep(TR, 'tl', ('Paglalakbay', 'Biyahe')); rep(TR, 'id', ('Perjalanan', 'Jelajah')); rep(TR, 'ko', ('트렉', '여행'))
setv(TR, 'ja', 'トレック：安定した報酬がもらえる月間パス。')
M = 'ui.uxg-map-hint'
rep(M, 'fr', ('Périple', 'Rando')); rep(M, 'es', ('Travesía', 'Ruta')); rep(M, 'pt', ('Jornada', 'Trilha'))
rep(M, 'tl', ('Paglalakbay', 'Biyahe')); rep(M, 'id', ('Perjalanan', 'Jelajah')); rep(M, 'ko', ('트렉', '여행'))
rep(M, 'zh-Hans', ('道路是', '征途是')); rep(M, 'zh-Hant', ('道路是', '征途是'))
rep('ui.uxh-field-q', 'ta', ('களவிளைவு', 'கள விளைவு'))
# 'Pass' on the button itself had no row in any pack
PASS = dict(fr='Passer', de='Passen', es='Pasar', it='Passa', pt='Passar', tl='Laktawan', ta='தவிர்', id='Lewati', **{'zh-Hans': '跳过', 'zh-Hant': '跳過'}, ja='パス', ko='넘기기')
tx = {}
for k in KEYS:
    en = NEWEN.get(k, EN[k])
    tr = dict(cur[k]); tr.update(FIX.get(k, {})); tr.update(NEWTR.get(k, {}))
    if k in NEWEN or FIX.get(k) or k in NEWTR:
        d = {'en': en}; d.update(tr); tx[k] = d
json.dump({'tx': tx, 'pack': {'Pass': PASS}}, open('tools/i18n_2026_12_08_tx1208.json', 'w'), ensure_ascii=False, indent=1)
print(len(tx), 'keys', {k: sorted(FIX.get(k, {})) for k in FIX})
