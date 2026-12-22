# ヨナと大きな魚 ― 絵の素材(Gemini)

2026-12-23 に、下の絵を Gemini で作って `jonah/assets/` に入れた。作り直したいときは、下のプロンプトと入れ方を使う(読めない絵は、プログラムで描いた前の絵になる)。
サイトの水彩の挿絵(`img/deco/`)とロゴの色(空色・葉の緑・クリーム・朝日のオレンジ)に合わせた、絵本のような水彩。

## 入れ方

1. 下のプロンプトを1つずつ Gemini に貼って作る(人物は、最初にできた `sheet_jonah1` を参考画像として添付すると、ヨナの顔や服がそろう)
2. できた画像を「保存名」にリネームして、1つのフォルダに入れる(元の絵はドライブ「ゲーム制作(素材・管理) / ヨナと大きな魚」にも置く)
3. `python3 tools/jonah-art/prepare.py <そのフォルダ>` を動かす
   - 背景を消して余白を切り詰め、高さをそろえた webp を `jonah/assets/` に作る(シートは横に等分して1枚ずつにする)
   - 背景の切り抜きは rembg があれば使う(`pip install "rembg[cpu]"`)。なければ白い背景を端からぬりつぶして消す
4. 最後に表示される `const ART_LIST=[...]` の1行を、`jonah/index.html` の `const ART_LIST=[...];` と入れかえる
5. ブラウザで各章を遊んで、大きさ・位置を見る。船の甲板の高さ・船の幅・魚の長さは `ART_META` で直せる
6. ゲームひろばのサムネイル `img/games/jonah.webp`(800×500)も、新しい絵の第2章の画面で作り直す

## 共通の書き方(どのプロンプトにも入っている)

> Soft children's picture-book watercolor illustration, loose gentle brush strokes, visible paper texture. Palette: pale sky blue, cream, fresh leaf green, warm sunrise orange accents. Kind and gentle, not scary. No text, no logos.

キャラクター・道具は「真っ白な背景」「重ならないように横に並べる」「全身が入る」にしてある(切り抜きやすくするため)。
人物は Ancient Near East(古代の中東)の服装。イエスさまに見えないよう、ヨナは赤い鉢巻・青い服・あごひげで描き分ける。

---

## 背景(切り抜かない)

### title_bg(タイトル画面)
保存名: `title_bg.png`(横長 16:10)
```
A wide calm sea at sunrise seen from just above the water. The horizon is in the middle of the picture; the upper half is a soft glowing sky of cream, peach and warm orange with a pale sun near the center; the lower half is gentle blue-green sea with soft light reflections and a few bubbles under the surface. The center of the picture is quiet and simple so a title can be placed on top. Soft children's picture-book watercolor illustration, loose gentle brush strokes, visible paper texture. Palette: pale sky blue, cream, fresh leaf green, warm sunrise orange accents. Kind and gentle, not scary. No ships, no animals, no people, no text, no logos. Wide 16:10 landscape.
```

### sky_calm(第1章 あらしがやんだ空)
保存名: `sky_calm.png`(横長 16:9)
```
A clear peaceful morning sky over the open sea: pale sky blue at the top fading to warm cream near the horizon, a soft pale sun in the upper right, a few small white clouds. Only the sky; the bottom 15% is a thin strip of calm distant sea at the horizon. Soft children's picture-book watercolor illustration, loose gentle brush strokes, visible paper texture. Palette: pale sky blue, cream, warm sunrise orange accents. No ships, no birds, no people, no text, no logos. Wide 16:9 landscape.
```

### sky_storm(第1章 あらしの空)
保存名: `sky_storm.png`(横長 16:9。sky_calm を参考画像に添付して「同じ構図であらしの空に」と頼むと位置がそろう)
```
The same wide sky over the open sea, but during a strong storm: heavy dark blue-grey clouds swirling, slanted streaks of rain, a faint distant flash of light inside the clouds. Only the sky; the bottom 15% is a thin strip of rough distant sea at the horizon. Dramatic but suitable for young children, not frightening. Soft children's picture-book watercolor illustration, loose brush strokes, visible paper texture. Palette: slate blue, grey, deep teal, with small touches of cream light. No ships, no people, no text, no logos. Wide 16:9 landscape.
```

### sea_day(第2章 海の中・昼)
保存名: `sea_day.png`(横長 16:10)
```
Underwater view in the open sea during the day: bright turquoise water near the top with soft rays of sunlight shining down from the surface, getting deeper blue toward the bottom, a few tiny bubbles and faint distant fish silhouettes. Keep it open and simple with no rocks or seabed in the middle (rocks are drawn separately by the game). Soft children's picture-book watercolor illustration, loose gentle brush strokes, visible paper texture. Palette: pale sky blue, turquoise, deep teal, cream light. No people, no text, no logos. Wide 16:10 landscape.
```

### sea_night(第2章 海の中・夜)
保存名: `sea_night.png`(sea_day を参考画像に添付)
```
The same underwater view at night: deep navy and indigo water, faint moonlight from the surface, small glowing teal and soft yellow plankton dots floating like stars. Calm and peaceful, not scary. Keep it open and simple with no rocks or seabed in the middle. Soft children's picture-book watercolor illustration, loose gentle brush strokes, visible paper texture. No people, no text, no logos. Wide 16:10 landscape.
```

## 町と船(切り抜く)

### town_far(第3章 遠くの町なみ・横につなげて使う)
保存名: `town_far.png`(横長 4:1)
```
A very wide row of distant flat-roofed mud-brick buildings of the ancient city of Nineveh, with a few towers and palm trees, seen from far away in soft hazy sand and peach colors. The left and right edges should line up so the strip can be repeated side by side. Soft children's picture-book watercolor illustration, visible paper texture. Plain pure white background above and below the buildings so it can be cut out. No people, no text, no logos. Very wide 4:1.
```

### sheet_houses(第3章 手前の家 4つ)
保存名: `sheet_houses.png`(横長。4つを横に等間隔で並べる)
```
Four separate front views of simple ancient Near Eastern mud-brick houses, side by side in a row with clear white space between them, each the same width and height (portrait 3:4 each). Flat roofs with a wooden beam edge, warm sand, cream, ochre and terracotta walls, one has a small striped cloth awning, one has a potted plant on the roof. IMPORTANT: plain walls with NO windows and NO doors (the game draws them separately). Soft children's picture-book watercolor illustration, visible paper texture. Plain pure white background. No people, no text, no logos.
```

### palace(第3章 王さまの宮殿)
保存名: `palace.png`(たて長 4:5)
```
Front view of the grand palace of the king of ancient Nineveh: a wide cream stone building with tall columns, a stepped roof with gold trim, large dark red curtained entrance at the bottom center, banners in purple and gold. Majestic but friendly. Soft children's picture-book watercolor illustration, visible paper texture. Plain pure white background, whole building visible with white space around it so it can be cut out. No people, no text, no logos. Portrait 4:5.
```

### ship(第1章 船)
保存名: `ship.png`(横長 3:2)
```
Side view of a small ancient wooden sailing cargo ship (like a Phoenician merchant ship) sailing to the right: curved brown wooden hull with planks, one tall mast with a single cream square sail billowing in the wind, ropes from the mast to both ends of the deck. The deck is flat and empty (no people, no cargo). Whole ship visible including the bottom of the hull. Soft children's picture-book watercolor illustration, visible paper texture. Plain pure white background with white space around it so it can be cut out, no water. No text, no logos. Landscape 3:2.
```

### sheet_crates(第1章 積み荷 3つ)
保存名: `sheet_crates.png`(横長。左から 木箱・たる・つぼ)
```
Three separate cargo items in a row with clear white space between them, each the same size: (1) a square wooden crate with rope, (2) a wooden barrel with metal bands, (3) a tall clay amphora jar with two handles. Simple, chunky, easy to see at small size. Soft children's picture-book watercolor illustration, visible paper texture. Plain pure white background. No text, no logos.
```

### fish(大きな魚)
保存名: `fish.png`(横長 2:1)
```
A huge friendly great fish swimming to the right, side view, whole body visible, mouth closed, a kind gentle eye, deep teal-blue back, pale aqua belly with soft stripes, rounded fins and a big tail fin on the left. It looks gentle and protective, not scary, no sharp teeth. Soft children's picture-book watercolor illustration, loose gentle brush strokes, visible paper texture. Plain pure white background with white space around it so it can be cut out, no water. No people, no text, no logos. Landscape 2:1.
```

### fish_open(大きな魚・口をあけたところ)
保存名: `fish_open.png`(fish を参考画像に添付)
```
The same great fish in the same pose, size and colors, but with its mouth wide open (round soft mouth, dark red inside, no teeth). Plain pure white background, no water. No people, no text, no logos. Landscape 2:1.
```

## 人物と動物(切り抜く。どれも同じ人を横に並べる)

### sheet_jonah1(ヨナ:立つ・よろこぶ・よびかける)
保存名: `sheet_jonah1.png`(横長 3:2)
```
Character sheet of the prophet Jonah, three full-body poses of the SAME man side by side with clear white space between them, all the same height, facing the viewer: (1) standing calmly with arms down, (2) standing and smiling happily, (3) calling out loudly with one hand raised high and the other at his mouth. Jonah is a man of about 40 with a short brown beard, a red headband, a blue ankle-length robe with a gold sash and sandals; ancient Near Eastern clothing. Soft children's picture-book watercolor illustration, warm and friendly, visible paper texture. Plain pure white background. No text, no logos.
```

### sheet_jonah2(ヨナ:手をあげておどろく・ひざまずいて祈る)
保存名: `sheet_jonah2.png`(横長。sheet_jonah1 を参考画像に添付)
```
The same Jonah (short brown beard, red headband, blue robe, gold sash) in two full-body poses side by side with white space between them, same height: (1) both arms raised up in surprise as if falling or being swept by water, eyes wide but not terrified, (2) kneeling with hands folded in prayer, eyes closed, peaceful. Soft children's picture-book watercolor illustration, visible paper texture. Plain pure white background. No text, no logos.
```

### jonah_sleep(船底で眠るヨナ)
保存名: `jonah_sleep.png`(横長。sheet_jonah1 を参考画像に添付)
```
The same Jonah (short brown beard, red headband, blue robe) lying on his side, sound asleep with a peaceful face, head on the left, curled up a little, side view. Soft children's picture-book watercolor illustration, visible paper texture. Plain pure white background. No text, no logos, no "Z" letters.
```

### sheet_sailor1 / sheet_sailor2(水夫2人:立つ・つなを引く)
保存名: `sheet_sailor1.png` / `sheet_sailor2.png`(横長。sheet_jonah1 を参考画像に添付すると絵柄がそろう)
```
Character sheet of an ancient sailor, two full-body poses of the SAME man side by side with white space between them, same height: (1) standing and looking worried, (2) leaning back and pulling hard on a rope with both hands (rope ends at his hands). Sailor 1: a sturdy man with a black beard, a rust-red short tunic and bare feet. Ancient Mediterranean clothing. Soft children's picture-book watercolor illustration, visible paper texture. Plain pure white background. No text, no logos.
```
sheet_sailor2 は「Sailor 1: …」の文を次にかえる:`Sailor 2: a young man without a beard, an olive-green short tunic and a mustard-yellow head scarf.`

### 町の人 5人(腕を組んでそっぽを向く・粗布をまとってひざまずく)
保存名: `sheet_man.png` `sheet_woman.png` `sheet_child.png` `sheet_merchant.png` `sheet_elder.png`(横長。sheet_jonah1 を参考画像に添付)
```
Character sheet of a citizen of ancient Nineveh, two full-body poses of the SAME person side by side with white space between them, same height: (1) standing with arms crossed, looking away grumpily (a little proud, but not mean or scary), (2) kneeling humbly with head bowed and hands folded, now wearing a rough brown-grey sackcloth garment instead of the colorful clothes. PERSON. Ancient Near Eastern clothing. Soft children's picture-book watercolor illustration, warm and friendly, visible paper texture. Plain pure white background. No text, no logos.
```
PERSON のところを1人ずつ入れかえる:
- man:`A man of about 30 with a short black beard and a terracotta-red robe.`
- woman:`A woman of about 30 with a long saffron-yellow head scarf and a teal robe.`
- child:`A boy of about 8 with short curly hair and an orange tunic.`(子どもは小さめに描かれてかまわない。ゲームで大きさをそろえる)
- merchant:`A plump merchant with a black beard, a purple robe, a gold sash and a small coin purse.`
- elder:`An old man with a long white beard, a cream robe and a walking stick.`

### sheet_king(ニネベの王)
保存名: `sheet_king.png`(横長。sheet_jonah1 を参考画像に添付)
```
Character sheet of the king of ancient Nineveh, two full-body poses of the SAME old king side by side with white space between them, same height: (1) standing proudly with arms crossed, wearing a gold crown, a purple royal robe and a gold sash, gray beard, a stern but not scary face, (2) the same king kneeling humbly with head bowed, wearing rough brown-grey sackcloth instead of the royal robe, his crown set on the ground beside him. Soft children's picture-book watercolor illustration, visible paper texture. Plain pure white background. No text, no logos.
```

### sheet_cow / sheet_sheep(家畜:ふつう・粗布をかけたところ)
保存名: `sheet_cow.png` / `sheet_sheep.png`(横長)
```
Two views of the SAME cute cow side by side with white space between them, same size, side view facing right, standing: (1) normal, (2) with a rough brown-grey sackcloth blanket draped over its back. Soft children's picture-book watercolor illustration, visible paper texture. Plain pure white background. No people, no text, no logos.
```
sheep は `cow` を `fluffy white sheep with a dark face` にかえる。
