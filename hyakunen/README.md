# 背中の上の百年市 ― 仕様メモ

## 企画
- ひとことで:島のように大きなクジラの背中の町を、5年ずつ20回、百年かけて育てる街づくりシミュレーション。住民ひとりひとりに人生があり、百年後に実際の出来事から絵本ができる
- 聖書箇所:なし(聖書の題材ではないオリジナルゲーム)
- 遊ぶ人と長さ:中学生から大人。1回20〜30分
- 元のファイル:ドライブ「新しいゲーム(試作)/ 20261215_背中の上の百年市_ゲーム本体_v1.html」(Claude Fable作)。ソースは同じフォルダの「20261215_背中の上の百年市_ソース一式_v1.zip」(src・自動テスト・設計メモ)
- 1つの HTML ファイルだけで動く(通信なし。書体だけ Google Fonts)。サイトに入れるときに、`<script src="/analytics.js" defer></script>`、ふりがな(`<script src="furigana.js"></script>`、ルビの行間、`data-noruby` 3か所)を足し、ヘルプの「潮守(しおもり)」の重複読みを外した。開始・終わりの記録(`game/hyakunen/start`・`game/hyakunen/end`)はソース側に入っている

## 作り
- ファイル:`hyakunen/index.html`
- セーブ(localStorage のキー名):`hyakunen.v1.meta`、`hyakunen.v1.slot1`〜`slot3`(5年すすむたびに自動保存)。メニューから文字で書き出し・読みこみもできる
- ランキング:使わない
- 感想:ゲームひろばの「みんなの感想」(id `hyakunen`)

## 素材
- 2026-12-22 追加(Gemini 作):`assets/title_tall.webp`・`title_wide.webp`=タイトルの背景(クジラの背中の町。記録がある人には、これまでどおり自分の町のすがたを出す)、`assets/frame_wood.webp`=手前に出る紙の流木とロープの枠(border-image)
- 絵と効果音はプログラムで生成。BGM `bgm.mp3`(2026-12-20、Gemini「Whaleback Harbor Waltz」、歌なし・約3分・ループ、96kbps)は「音」をオンにしたときだけ流れる。耳での確認はまだ。原画はパソコンの「ダウンロード › 05_ゲーム制作 › ゲーム素材_百年市」。サムネイル `img/games/hyakunen.webp` は Gemini で描いた絵(2026-12-17。クジラの背中の町)

## 確認の状況
- 2026-12-15(元のファイル):核の自動テスト41件合格。Chrome(画面なし)で幅390(タッチ)と幅1280で最初から百年後の絵本・再読みこみまで通し、エラーなし
- スマホ実機・Safari・音の聞こえ方・人による試遊は未確認
- 2026-12-16:Codex の指摘を受けて、画面の漢字に自動でふりがなを付けた(`hyakunen/furigana.js`。上の帯・下のボタン・建設の帯だけは `data-noruby` で外した)。幅390で百年を通し、エラーなし

## 直すときは
- ドライブのソースを直して `node build.js` で作り、`dist/index.html` をここに入れる(上のサイト用の足しは残す)
- 文を足したら、ふりがなの辞書を作り直す:
  `python3 tools/furigana/build_furi.py /tmp/hyakunen_dict.json hyakunen/index.html`
  `python3 tools/furigana/make_furi_js.py /tmp/hyakunen_dict.json tools/furigana/override_hyakunen.json hyakunen/furigana.js`

## テストプレイの記録
| 日付 | 遊んだ人(年代だけ) | 迷ったところ | 楽しそうだったところ | 直すこと |
|---|---|---|---|---|

## 建物のアイコン(2026-12-19 Gemini で作成)
- `assets/b_*.webp`:「たてる」の一覧と、建てるときの帯に出す建物15種の絵(住宅・農園・パン屋・喫茶店・市場・工房・学校・図書館・公園・広場・展望台・港・劇場・記念館・橋)。`iconFor()` がこの絵を返す。道・階段・植樹などは今までどおりプログラムの絵
- 町の中の建物の描画は変えていない
- 原画:パソコンの「ダウンロード › 05_ゲーム制作 › hyakunen_sozai › 原画_建物アイコンと住民」(住民の顔4つは、住民ごとの顔がすでにあるので使っていない)

## あそびかたガイド(2026-12-25)
- `hyakunen/guide.html`:どんなゲームか・あそびかた・おすすめの人と理由。遊び方を変えたら、ここも直す(見た目は `games/guide.css`)
- 1分の紹介動画 `games/video/hyakunen.mp4`(表紙は `.webp`):はじめの10秒の映像は Gemini、声は Google AI Studio(Gemini の読み上げ)、あとは実際の画面の録画
