# アンケートの入口(`feedback.js`)

テストプレイの感想と報告を集める Googleフォーム3本への、ゲームとサイト共通の入口です。

| | 答える人 | 長さ |
|---|---|---|
| A | 中学生から大人(遊んだ人) | 3〜4分 |
| B | 小学生 | 2分 |
| C | 見守った人・不具合を知らせる人 | 5〜10分 |

- 質問の一覧・ねらい:Googleドライブ「ゲーム制作(素材・管理) › テストプレイ(アンケート・報告書)」
- `feedback.js` は何も集めず、送りません。ゲーム名を入れた状態で、Googleフォームを新しいタブで開くだけです
- 「みんなの感想」はサイトに出る感想、このアンケートは作る人にだけ届く感想です

## ゲームに入れる

`</body>` の前に1行入れます。

```html
<script src="/feedback.js" data-game="<ゲームのid>" defer></script>
```

1. `feedback.js` の `NAMES` に、id と名前を1つ足す(フォームの「遊んだゲームの名前」に入る)
2. 画面のはしに「アンケート」のつまみが出る。`kTrack('game/<id>/start')` で消え、`end`・`win`・`lose`・`clear` で出る
   - 途中でやめてメニューにもどるときは、`window.KEdge&&KEdge.rest&&KEdge.rest()` を呼ぶと、分析の「終わり」を送らずに つまみだけ もどせる(`typing/`)
3. 開いてすぐ遊びが始まるゲームは `data-when="end"` を付ける(終わったときだけ出る)。`zacchaeus` と、シニア向けの `hitoyasumi`、リーダー向けの `arano` がこの形

つまみは、ボタンと文字をさけて自動で置きます。置ける所がなければ出しません。`<dialog>` を開いている間は、その後ろになります(`ruth`・`moses`)。

## サイトのページに入れる

`feedback.js` を `data-game` なしで読みこみ、`<a href="(フォームAのURL)" data-feedback="">` を置きます。`data-feedback` にゲームの id を書くと、そのゲームの名前で開きます。空なら、窓の中でゲームを選べます。

`isu`(最後の椅子)は、ゲームの中に自前の「感想を書く」があるので、`feedback.js` を読みこまない(二重に出さないため)。`yohaku`・`hitsujikai`・`shokutaku`・`amaoto`・`shippo`・`arashi` は `data-when="end"`。
