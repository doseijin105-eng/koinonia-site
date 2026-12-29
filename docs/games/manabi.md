# まなべること(遊ぶ前の紹介)

2026-12-28、新井さんの依頼(学び系のゲームで何が学べるかを、プレイする前にわかりやすく紹介する)で作りました。

- 文の正本は `games/learn.js` の `D`。1作品に、短いことば(`key`)・まなべること(`items`)・どうやって学ぶか(`how`)・対象(`who`)・時間(`time`)
- 出る所は3つ:ゲームひろばのカード、まとめのページ `games/manabi.html`、各ゲームの `guide.html`(`<section data-learn="id">`)

## 足すとき・変えるとき

1. `D` に1件足し、`THEMES` のどれかの `games` に id を書く(id はフォルダ名・`img/games/<id>.webp` と同じ)
2. `guide.html` の「あそびかた」の前に `<section data-learn="id"></section>`、`<head>` に `<script src="/games/learn.js" defer></script>` を入れる
3. `manabi.html`・`games/index.html` の「15本」の数を直す
4. 漢字には `{漢字|よみ}`。そのゲームに本当に入っていることだけを書き、「必ず身につく」「効果がある」とは書かない

楽しむことが中心の作品(推理・街づくり・お弁当など)には付けていません。
