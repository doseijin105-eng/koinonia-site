# みことばタイピングクエスト! ― 仕様メモ

- 公開URL:https://koinonia-nagoya.pages.dev/typing/(元の場所:https://boisterous-douhua-5cd90d.netlify.app/)
- 内容:土星うさぎのクックといっしょに、聖書の言葉をローマ字で打つ。パウロの旅の町(マップ)、聖書のボス、時間チャレンジ(30/60/90秒)、2人対戦(PeerJS)、パスポートのスタンプ、ほしあつめ
- 作り:`index.html` + 分割した JS/CSS(`content-data.js` にみことばとローマ字、`quest.js` が今の遊びの中心で `endGame` などを上書きしています)。BGM は直下の `bgm_*.mp3`、絵は `assets/`

## ぜんぶクリアの おいわい
- 最後の町「ローマ」をクリアすると、画面いっぱいの演出(`/finale.js`、`docs/games/finale.md`)が1回出る。旅の地図のボタンでもう一度見られる。見たしるしは `finaleSeen`

## 気をつけること
- `content-data.js` のみことばは、どの訳か書かれていません。例:創世記1:1「初めに、神が天と地を創造された。」。**新改訳2017と照らし合わせて直す必要あり**(未確認)
- 画面の文字はひらがな多め。漢字のふりがなは `furigana.js` が自動で付ける

## ふりがな
- 画面の漢字には `furigana.js` が自動でふりがなを付けます(`docs/games/furigana.md`)

## みんなのランキング
- `/api/typing-scores`(`functions/api/typing-scores.js`)。ボード:30 / 60 / 90(1分で打てた文字数、1〜1200)
- 結果画面で登録、「きろくと パスポート」画面で「みんな/じぶん」を切り替え
- 端末だけの記録(`typingQuestSaveV3` の `rankings`)はそのまま残しています

### 2026-12-09 の素材(Gemini・ChatGPT)

- メニューのアイコンを絵に(`menu_story` `menu_map` `menu_boss` `menu_world` `menu_practice` `menu_words` `rank_gold`。Gemini)
- 効果音 `assets/sfx/se_*.mp3`(ChatGPT)。`index.html` の最後で `playSE` を包み、type→key、miss→miss、clear→ok、damage→bosshit、勝ったとき→clear を鳴らす。読めないときは今までの合成音。サイト共通の `/sfx.js`
- 気になっていること:ボスの名前が「巨人ゴリアテ」になっている。新改訳2017は「ゴリヤテ」
- パウロの旅の地図の町のしるしを、今ある町のスタンプの絵(`seal-<町>.webp`)に。まだ行けない町は灰色(2026-12-09)
