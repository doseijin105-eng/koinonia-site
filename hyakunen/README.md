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
- 外部素材なし(絵と音はプログラムで生成)。サムネイル `img/games/hyakunen.webp` は Gemini で描いた絵(2026-12-17。クジラの背中の町)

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
