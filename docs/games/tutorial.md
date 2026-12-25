# チュートリアル「れんしゅう」(`tutorial.js`)

2026-12-25 新井さんの依頼「制作したゲームのすべてチュートリアルを入れて」で作った共通のしくみ。
**ゲーム本体には手を加えず**、本物と同じ指の動きを、小さな画面で練習する。

- 入れ方:`/feedback.js` の行のあとに `<script src="/tutorial.js" data-game="<id>" defer></script>`
- 中身:`tutorial/<id>.js` に `KTutorial({name, lead, c, b, adult, steps, tips})`
  - `name` 題名、`lead` はじめの一言、`c` 色、`b` 練習の背景、`tips` さいごの一言(2〜3個)
  - `adult:1` は大人向け(ふりがななし・ていねいな文)。子ども向けは `{漢字|よみ}` でふりがなを付ける。`*太字*`
- `steps` の1つ:`{k:種類, t:見出し, d:説明, …}`。できるまで「つぎへ」は押せない(「とばす」はいつでも)

| k | 練習 | おもな値 |
|---|---|---|
| tap | まとをタップ | items, at, order(順番), no(さわらない番号), drift(ゆれる) |
| hold | おして上へ・はなして下へ(`down:1` で逆) | item, zone[上,下], y |
| fill | おしつづけてためる | item, sec |
| grid | ます目を進む(`stop:1` で止まるまで) | map(A自分 G目あて #岩 oひろう物) |
| drag | 物をわくへ(タップ→タップでもよい) | items, slots, to |
| pull | うしろへ引いて、はなす | item, goal |
| beat / echo | 拍に合わせる / 聞いてまねる | rest, need / notes |
| trace / wipe | なぞる / こする | path / item, text, cover |
| link | 順に結ぶ・二つを結ぶ | items, at, seq または pair |
| pick / key / shot | 選ぶ / 文字を打つ / 枠に入れて撮る | q, opts / jp, word / item |

- 絵は `ic:bread`(`img/ic/`)か `/…webp`。文字も使える
- 出るとき:はじめて開いたとき1回だけ。通行手形(`pass.js`)に遊んだ印があれば出さない。遊んでいないときは、画面のはしに「れんしゅう」(大人向けは「遊び方」)のつまみ。ボタンに重なる所しかなければ、つまみは出さない
- `?tutorial=1` を付けて開くと、すぐに出る。`data-auto="no"` は、`[data-tutorial]` を押したときだけ(迷子の羊)
- 端末に残すのは「見た」印だけ(`koinonia.tutorial.v1`)。何も送らない
- うさぎクイズは `sw.js` が共通スクリプトを手もとに置く。`tutorial.js` を変えたら `VERSION` も上げる
- 迷子の羊の練習は日本語の `play.html` だけ(外国語のページは未対応)
