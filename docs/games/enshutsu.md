# ゲーム共通の演出(`enshutsu.js`)

当たったとき・つづいたとき・クリアしたときの「うれしさ」を、どのゲームでも同じ作りで足すための共通スクリプトです(2026-12-29)。
絵や音のファイルは読みこみません。画面の上に透明な canvas を1枚重ねるだけで、タップのじゃまはしません。

## 入れ方
`<head>` に1行(ゲームのスクリプトより前。`defer` は付けない)。あとは `KFx.◯◯()` を呼ぶだけです。

```html
<script src="/enshutsu.js"></script>
```

## できること
| 呼び方 | 何が起きるか |
|---|---|
| `KFx.burst(x,y,{n,shape,colors,speed,grav,life,size})` | その場所から つぶが はじける。`shape` は `star` `spark` `paper` `petal` `leaf` `grain` `drop` `bubble` `dust`、`colors` は色の配列か `'party'` `'gold'` `'sea'` `'wheat'` `'sakura'` `'leaf'` `'dust'` |
| `KFx.ring(x,y,{r,w,color})` | わっかが ひろがる |
| `KFx.cannon()` / `KFx.rain()` | 下の左右から打ち上げる / 上からふらせる |
| `KFx.cheer(1〜3)` | おいわい(強さ3段階)。迷ったらこれ |
| `KFx.fly(from,to,{img|shape,done})` | ひろった物を、数字の所まで飛ばす |
| `KFx.text('+10',x,y,{size,color})` | 飛び出す文字。ふりがなが付かないので、かなと数字だけ |
| `KFx.stars(box,{got,max,onStar,done})` | ★を1つずつスタンプのように押す |
| `KFx.count(el,数,{ms,fmt,tick,done})` | 数字が、はじめは速く だんだんゆっくり上がる |
| `KFx.rays(box,{color})` | 後ろで ゆっくり回る光。`box` には `position` を付ける |
| `KFx.banner(html,{size,top,color,ms})` | 横に流れる帯のことば(ステージの始まりなど) |
| `KFx.wipe(切りかえの中身,{x,y,ms,color})` | 丸く とじて ひらく、画面の切りかえ |
| `KFx.pop(el)` `rise(el)` `bump(el)` `shake(el)` | 要素が ぽんと出る・下から出る・ふくらむ・ふるえる |
| `KFx.bell(audioCtx,何回目,音の大きさ)` | つづくほど 高くなる音 |
| `KFx.buzz(ミリ秒)` | 端末を ふるわせる(できる端末だけ) |
| `KFx.at(el)` / `KFx.stop()` | 要素のまん中の場所 / 出ている つぶと帯を消す |
| `KFx.calm()` | 「動きを減らす」端末かどうか。`KFx.calm(true)` で、ゲームの設定から しずかにできる |

## きまり
- **結果の画面のボタンは、はじめから押せるようにする**。演出が終わるのを待たせない。次の画面へ進んだら `KFx.stop()` で止める
- 「動きを減らす」端末では、つぶ・ゆれ・飛ぶ絵は出ない。大事なことは、演出がなくても文字と数字で分かるようにする
- 画面全体をくり返し光らせない(1秒に3回をこえる点滅は、体に合わない人がいるため)
- 大きなおいわい(`cheer(3)`)は、★3つ・最短・新記録・全クリアなどに とっておく。毎回いちばん強くすると、うれしさが うすれる
- 静かな作品(`amaoto/`・`kaze/`・`yohaku/` など)に入れるときは、紙ふぶきではなく `petal` や `spark` を少しだけにする
- 全クリアの花火は、これまでどおり `finale.js`(`docs/games/finale.md`)

## 結果の画面の作り方(ひな形)
1. 題名の帯と絵が `pop` で出る
2. 点数が `count` で上がる → ★が `stars` で1つずつ押される → 押すたびに、できた条件の行が光る
3. 新記録・新しい称号があれば、最後に1つだけ `pop`
4. 「つぎに めざすこと」(★の条件や、あと何手)を1行で見せる

使っている例:`goliath/index.html` の `result()`

## 入れたゲーム
ダビデとゴリヤテ・羊飼いの旅(2026-12-29)
