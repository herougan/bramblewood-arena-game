# 2026-12-02 (SKDESIGN1-1 a): six renamed fights; rows go to lang/ui via i18n_add.py
L = "fr de es it pt tl ta id zh-Hans zh-Hant ja ko".split()
R = {
 "Farm Raid": ["Raid à la ferme","Hofüberfall","Asalto a la granja","Razzia alla fattoria","Ataque à fazenda","Pagsalakay sa Bukid","பண்ணைத் தாக்குதல்","Serbuan Peternakan","农场突袭","農場突襲","農場の襲撃","농장 습격"],
 "Shrike's Vanguard": ["Avant-garde de la pie-grièche","Vorhut des Würgers","Vanguardia del alcaudón","Avanguardia dell’averla","Vanguarda do picanço","Abanteng Hukbo ng Shrike","கீச்சானின் முன்னணி","Barisan Depan Bentet","伯劳先锋队","伯勞先鋒隊","モズの先遣隊","때까치 선봉대"],
 "Kinkajou Boughs": ["Branches du kinkajou","Wickelbärzweige","Ramas del kinkajú","Rami del kinkajou","Galhos do jupará","Sanga ng Kinkajou","கின்காஜு கிளைகள்","Dahan Kinkajou","蜜熊枝头","蜜熊枝頭","キンカジューの枝","킨카주 가지"],
 "Bear's Hollow": ["Creux de l’ours","Bärensenke","Hondonada del oso","Cavità dell’orso","Covil do urso","Lungga ng Oso","கரடியின் பள்ளம்","Lembah Beruang","熊之洼地","熊之窪地","熊のくぼ地","곰의 골짜기"],
 "The Wild Yak King": ["Le Roi yak sauvage","Der Wildyak-König","El Rey yak salvaje","Il Re Yak selvatico","O Rei Iaque selvagem","Ang Haring Ligaw na Yak","காட்டு யாக் அரசன்","Raja Yak Liar","野牦牛王","野犛牛王","野生ヤクの王","야생 야크 왕"],
 "The Mountain Ram": ["Le Bélier de la montagne","Der Bergwidder","El Carnero de la montaña","Il Montone della montagna","O Carneiro da montanha","Ang Barakong Tupa ng Bundok","மலைக் கடா","Domba Gunung","山岳公羊","山嶽公羊","山の雄羊","산의 숫양"],
}
TABLE = {"flavor": {k: dict(zip(L, v)) for k, v in R.items()}}
