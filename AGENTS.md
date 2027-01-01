# コイノニアのサイトとゲーム ― 作業のきまり(AI・人 共通)

このリポジトリ(koinonia-site)は、新井智也の働き「コイノニア」のサイトと、聖書を題材にしたゲームの**正本**です。
Claude・ChatGPT(Codex)・Gemini など、どのAIで作業するときも、まずこのファイルを読んでください。

- 公開先:https://koinonia-nagoya.pages.dev/(Cloudflare Pages。`main` ブランチが自動で本番に公開されます)
- 古い URL(koinonia-nagoya.netlify.app)では `netlify-old/` だけを公開しています。どのページを開いても、その端末のゲームの記録(localStorage)を新しいサイトの `/hikkoshi/` に渡してから、同じページの新しい URL へ移ります。`netlify.toml`・`netlify-old/`・`hikkoshi/` は消さないでください
- ゲームの記録(localStorage)はサイトの URL ごとに分かれています。キーの名前を変えるときは、`hikkoshi/` で写した古い名前の記録も読めるようにしてください
- 運用ガイド(人向けの説明):`docs/運用ガイド.md`

## 1. フォルダ構成

| 場所 | 中身 | 仕様メモ |
|---|---|---|
| 各言語フォルダ(`en/` `ko/` など8つ) | 外国語のサイト。日本語と同じ分け方で、`index` `koinonia` `about` `support` `play` `pets` の6ページずつ。見た目は `intl.css`、動きは `site.js` | ― |
| `index.html`(入口)・`koinonia.html`・`about.html`・`support.html`・`play.html`・`pets.html`・`world.html` | 日本語のサイト本体。トップは短い入口で、中身は読み手ごとのページに分けてある。見た目は `site.css`、動きは `site.js` を共通で読む。古い目次リンク(`/#give` など)はトップの `<head>` のスクリプトが新しいページへ送る | `docs/トップページ再構築_設計メモ.md`。作り直す前の版はブランチ `archive/top-2026-12-23`(消さない) |
| `deco.css` | 日本語と外国語のページ共通の水彩の飾り(アイコン・枠・区切り)。`site.css` / `intl.css` のあとに読む。絵は `img/deco/` の `ic_*`(アイコン)と `fr_*`(枠)。飾りだけなので、大事な情報は必ず文字でも書く | ― |
| `deco-sub.css` | 記録・案内のページ(`report` `serve` `testimony` `giving` `seminar` `partner`)の水彩の飾り。`<body class="sub sub-ページ名">` で効く | ― |
| `sheep-game.js` | 迷子の羊をさがせ(日本語は `play.html`、外国語は各言語の `play.html`) | `docs/games/sheep.md` |
| `ichido800/` | GIBBORIM(ギボリム) 〜ダビデの勇士〜 | `ichido800/README.md` |
| `shepherd/` | 羊飼いの旅 〜ダビデとひつじの冒険〜 | `shepherd/README.md` |
| `goliath/` | ダビデとゴリヤテ 〜五つの石〜 | `goliath/README.md` |
| `usagi-quiz/` | モフ博士のうさぎクイズ | `usagi-quiz/README.md` |
| `bible-quiz/` | 聖書クイズ | `bible-quiz/README.md` |
| `typing/` | みことばタイピングクエスト! | `typing/README.md` |
| `star-journey/` | 星をたどって 〜博士たちの旅〜 | `star-journey/README.md` |
| `jericho/` | エリコの城壁 〜七日目のラッパ〜 | `jericho/README.md` |
| `noah-ark/` | ノアの箱舟パズル | `noah-ark/README.md` |
| `five-loaves/` | 五つのパンと二匹の魚 〜みんなに とどけよう〜 | `five-loaves/README.md` |
| `joseph/` | ヨセフの七つの倉 | `joseph/README.md` |
| `zacchaeus/` | 木の上の特等席 | `zacchaeus/README.md` |
| `jonah/` | ヨナと大きな魚 | `jonah/README.md` |
| `midnight-song/` | 真夜中のうた 〜扉がひらいた、そのあとで〜 | `midnight-song/README.md` |
| `hanabi/` | 花火まで、あと20秒。 | `hanabi/README.md` |
| `wasuremono/` | 午前零時の忘れ物係 | `wasuremono/README.md` |
| `akaito/` | 夜行列車と赤い糸 | `akaito/README.md` |
| `kaze/` | 風を縫う | `kaze/README.md` |
| `hyakunen/` | 背中の上の百年市 | `hyakunen/README.md` |
| `arano/` | 荒野の四十年 〜土星うさぎのクックと六つの記憶〜(リーダー・中学生から大人向け) | `arano/README.md` |
| `sagashite/` | 【おやすみ中】ひつじをさがして！ | `sagashite/README.md` |
| `yane/` | 【おやすみ中】屋根から、ともだち！ | `yane/README.md` |
| `arashi/` | 【おやすみ中】あらしのあとに残る家 | `arashi/README.md` |
| `utsuwa/` | 【おやすみ中】つぎの器、お願い！ | `utsuwa/README.md` |
| `emmaus/` | 【おやすみ中】エマオまでのふたり旅 | `emmaus/README.md` |
| `kishibe/` | 【おやすみ中】276人の岸辺 | `kishibe/README.md` |
| `kumo/` | 【おやすみ中】雲の柱、火の柱 〜荒野の旅〜 | `kumo/README.md` |
| `yohaku/` | 帰り道の余白 〜信仰と、日常と、僕らの選択。〜(大学生・青年向け) | `yohaku/README.md` |
| `yohaku4/` | 帰り道の余白 Ⅳ 〜写真の外にいた君へ〜(大学生・青年向け) | `yohaku4/README.md` |
| `isu/` | 最後の椅子 〜あなたが席を外したあとで〜(奉仕するリーダー向け) | `isu/README.md` |
| `hitsujikai/` | 羊を飼う人 〜言葉にならない日曜日〜(青年・大人向け) | `hitsujikai/README.md` |
| `shokutaku/` | ひび割れた食卓 〜土星うさぎのクックと消えた四食〜(青年・大人向け) | `shokutaku/README.md` |
| `amaoto/` | 雨音の仕立て屋 | `amaoto/README.md` |
| `shippo/` | 【おやすみ中】まるいしっぽの向こうに、朝が来る | `shippo/README.md` |
| `hitoyasumi/` | 土星うさぎのクックと喫茶ひとやすみ(シニア向け・試作版) | `hitoyasumi/README.md` |
| `hoshimeguri/` | みことばの星めぐり 〜クックの聖書暗唱アドベンチャー〜(小学生から大人・シニア向け) | `hoshimeguri/README.md` |
| `osusowake/` | クックのおすそわけ弁当 〜ふたを開けたら〜(大人・シニア向け) | `osusowake/README.md` |
| `feedback.js` | テストプレイのアンケート(Googleフォーム)の入口。ゲームでは画面のはしの「アンケート」、サイトでは `data-feedback` の付いたリンク。新しいゲームには `</body>` の前に1行入れ、`NAMES` に1つ足す | `docs/games/feedback.md` |
| `games/` | ゲームひろば(全ゲームの一覧・みんなのランキング・みんなの感想) | このファイルの 6 |
| `<ゲーム>/guide.html` | あそびかたガイド(どんなゲームか・あそびかた・おすすめの人と理由)。見た目とふりがなの変換は `games/guide.css`・`games/guide.js` を共通で読む(`ichido800/`・`usagi-quiz/` は前からの単独のページ)。足したら `games/index.html` の `GAMES` に `guide:1` を書くと、カードに「あそびかた」が出る | このファイルの 7 |
| `_redirects`・`games/junbi.html` | 公開から外している「おやすみ中」のゲーム。開くと「ただいま じゅんび中」のページへ送る。外し方・戻し方 | `docs/games/oyasumi.md` |
| ゲームの並べ方 | ゲームひろばの `PICK`(おすすめ)と `GROUPS`(分類)、`play.html` のカードの順番。新しいゲームは `GROUPS` にも id を書く | `docs/games/narabi.md` |
| `games/talk.html` | はなしてみよう(聖書のゲームのあとに話す問いかけ。1作品4つ、印刷すると1作品がA4の1枚)。聖書の本文は引用せず、箇所だけを書く。足すときは中の `T` と、`games/index.html` の `TALK` の両方に | このページの中のコメント |
| `functions/api/` | 「みんなのランキング」のサーバー側(1ゲーム1ファイル)と「みんなの感想」(`reviews.js`)。保存先は Cloudflare D1 | このファイルの 6 |
| `emoji-ic.js` | ゲームの画面の絵文字を、そろいの絵 `img/ic/*.webp`(128×128)に置きかえる共通スクリプト。`<head>` で `defer` で読みこむだけ。絵を足すときは `img/ic/` に置き、中の対応表 `M` に1つ足す。置きかえたくない所は class `no-ic` | ― |
| `enshutsu.js` | ゲーム共通の演出 `KFx`(★のスタンプ・数え上げ・光・紙ふぶき・帯・画面の切りかえ)。`<head>` で読みこみ、結果の画面や当たったときに呼ぶ | `docs/games/enshutsu.md` |
| `kyou.js` | 「きょうの1面」`KKyou`。日付から、その日だけの面を作る(サーバーは使わない。休んでも何も減らない)。記録は `koinonia.kyou.v1` | `docs/games/kyou.md` |
| `finale.js` | ぜんぶクリアの おいわい演出(花火・ファンファーレ)。`typing/`・`bible-quiz/` で使う | `docs/games/finale.md` |
| `i18n.js` | ゲームを英語でも遊べるようにする共通スクリプト。ゲームの日本語は書きかえず、各ゲームの `en.js`(英語の辞書)で、画面に出る直前に差しかえる。日本語の文を変えたら `en.js` も合わせる | `docs/games/i18n.md` |
| `analytics.js` | 訪問者分析(GoatCounter。Cookieなし)。全ページの `<head>` で読み込む | `docs/訪問者分析.md` |
| `tutorial.js`・`tutorial/<id>.js` | ゲーム共通のチュートリアル「れんしゅう」。本物と同じ指の動きを、小さな画面で練習する(はじめて開いたとき1回だけ案内。`?tutorial=1` でいつでも開ける)。新しいゲームでは `/feedback.js` のあとに1行足し、`tutorial/<id>.js` を書く。`ichido800/`・`arano/`・`shippo/`・`osusowake/`・`hoshimeguri/` は、ゲームの中に自分の練習がある | `docs/games/tutorial.md` |
| `pass.js` | ゲームどうしの「通行手形」。その端末で遊んだゲームの id だけを `koinonia.pass.v1` に残す(点数・名前は書かない。送信もしない)。新しいゲームでは `/analytics.js` のあとに1行足す | `docs/games/pass.md` |
| `tools/share-cards/make.py` | ゲームの紹介画像(LINEやSNSで送ったときに出る、題名入りの絵。`img/games/share/<id>.jpg`)を作り、各ゲームの `<head>` に入れる道具。題名・聖書箇所は `games/index.html` の `GAMES` から取る | このファイルの 1 の最後 |
| `rokuon/` | 新井さん個人用の道具「録音の文字起こし」の案内と個人情報の扱い。Googleの許可の画面がこの2つのURLを使うので、消さない・場所を変えない。サイトのメニューには載せない(検索にも出さない)。訪問者分析は入れない | ― |
| `sheep/guide.html` | 「迷子の羊をさがせ」のあそびかたガイド(ゲーム本体は `play.html`) | `docs/games/sheep.md` |
| `docs/` | 運用ガイド、ゲームの仕様メモ、企画メモのひな形(`docs/games/_template.md`) | ― |
| `.github/` | プルリクエストのひな形(確認項目) | ― |

新しいゲームは、`ゲーム名(半角英小文字とハイフン)/` のフォルダを作り、中に `index.html` と `README.md`(仕様メモ。`docs/games/_template.md` を写して書く)を置きます。
`play.html` と各言語の `play.html` の「あそぶ・まなぶ」にカードを足し(トップページの `index.html` ではありません)、`games/index.html` の `GAMES` に1件足すのも忘れずに(サムネイルは `img/games/<ゲーム>.webp`、800×500)。`functions/api/reviews.js` の `GAMES` にも同じ id を足すと感想が書けるようになります。
聖書の題材ではないゲームは、`games/index.html` の `GAMES` のそのゲームに `cat:"original"` を書きます。ゲームひろばの「オリジナルゲーム」の欄(聖書のゲームの下)に出ます。
`GAMES` に足したら、`python3 tools/share-cards/make.py <id>` で紹介画像を作り、`<head>` に入れます(題名や絵を変えたときも)。
新しいページ・ゲームには `<script src="/analytics.js" defer></script>` を入れ、ゲームの開始・終了で `window.kTrack&&kTrack('game/<ゲーム>/start')` / `…/end` を呼びます(`docs/訪問者分析.md`)。

「次の集まり」の案内は、トップ・`koinonia.html` と、各言語の同じ2ページに書いてあります。`data-until` の時刻を過ぎると「準備中」の案内に自動で変わります。次が決まったら、中の文・申し込みリンク・`data-until` を全部のページで書きかえます。

## 2. 変更の流れ(だれが・どこに)

- **本番(`main`)に入れるのは、新井さんの「よし」があったプルリクエストだけ**です。マージするのは新井さん本人でも、新井さんに頼まれた Claude・ChatGPT(Codex)などのAIでもかまいません。
- **ChatGPT(Codex)や他のAI**は、`main` に直接コミットせず、必ず**新しいブランチ**を作って**プルリクエスト**を出してください。
  - ブランチ名の例:`chatgpt/typing-new-stage`、`gemini/ichido800-assets`
  - プルリクエストの説明に「何を・なぜ変えたか」「確認したこと」を日本語で書く
- プルリクエストには Cloudflare が**試し公開(プレビュー)**のURLを自動で付けます。これは無料です。そのURLで遊んで確かめてから取り込みます。
- Cloudflare の画面でファイルを直接アップロードして公開しないでください。GitHub の内容とずれてしまいます。

## 3. 公開(Cloudflare Pages)

- Cloudflare Pages の無料プランで公開しています。本番公開も試し公開も無料です(公開は月500回まで)。
- それでも、本番には**遊んで確かめたものだけ**を入れます。1つのプルリクエストには1つの変更だけを入れます。
- 「みんなのランキング」と「みんなの感想」の `/api/...` は1日10万回まで、保存先(D1)の書きこみは1日10万行まで無料です。

## 4. 聖書のきまり

- 聖書は**新改訳2017**を使います。書名・人名も新改訳2017の表記に合わせます(例:ペテロ、ルカの福音書、ゴリヤテ)。
- 本文を引用する画面には、必ず次の表示を入れます:`聖書 新改訳2017©2017新日本聖書刊行会`
- 引用は短く(数節まで)。長い引用や章まるごとは載せません。
- 聖書箇所の内容・人名・できごとは、実際の聖書と照らして確かめてから載せます。

## 5. 子ども向けの表示

- 遊ぶ人は小学生もいます。画面の漢字には**ふりがな**を付けます。
- ゲームの中では `{漢字|よみ}` の書き方を使い、表示のときに `<ruby>` に変換します(`ichido800`・`bible-quiz` の `ruby()` / `R()` を参照)。
- こわすぎる表現、血やけがの描写は入れません。
  - 例外:`goliath/` だけは、新井さんの了承のうえで、石が当たったときの小さな赤いしぶきを入れています(「せってい」で消せる。傷や流血の絵、首を切る場面は入れない)。ほかのゲームに広げるときは、先に新井さんに確かめます。

## 6. 「みんなのランキング」

- 各ゲームのランキングは `functions/api/<ゲーム>-scores.js` にあり、Cloudflare D1(変数名 `DB`)に保存します。保存のしかたは `functions/_lib/store.js` にまとめてあります。
- 新しいゲームに付けるときは、既存のファイル(例:`typing-scores.js`)を写して作ります。必ず守ること:
  - 名前はニックネームだけ(12文字まで、記号を取り除く)。本名を入れないよう画面で呼びかける
  - ありえないスコアは断る、同じ所からの連続送信(3秒以内)は断る、1端末1行で自己ベストだけ残す
  - 1端末1行は `functions/_lib/rank.js` の `pidOf`・`upsert` を使う。画面は端末の目印 `id`(localStorage の `koinonia-review-pid`。ゲームひろばの感想と共通)を送る。同じニックネームでも端末がちがえば別の行にする(2026-12-13 新井さんの判断)
  - `GET` は上位100件まで、`cache-control: no-store`
- 画面側は、`/api/...` に届かないとき(claude.ai 上など)はランキングを隠し、端末の記録だけで遊べるようにします。
- ランキングを付けたら、`games/index.html` の `GAMES` のそのゲームに `api` と `boards`(表示する値と単位)を書くと、ゲームひろばに出ます。
- 「みんなの感想」(`reviews.js`):星1〜5・選択式のひとこと・120文字までの感想。1人1ゲーム1件、10秒に1回まで。リンク・連絡先・乱暴なことばは断ります。ふさわしくない感想は、Cloudflare のプロジェクト設定(変数とシークレット)に `REVIEWS_ADMIN_KEY` をシークレットとして足したうえで `DELETE /api/reviews?game=…&id=…`(ヘッダー `x-admin-key`)で消せます。

## 7. 素材(絵・音楽)

- 絵と音楽は主に **Gemini** で作ります。元のファイルは Google ドライブの「ゲーム制作(素材・管理) / <ゲーム名>」フォルダに置きます。
- 素材の進み具合は、ゲームごとの素材管理表(Googleドライブ・Claude のシート)に書きます。
- リポジトリに入れるときは:
  - 画像は `.webp`(キャラクターは背景を透明に)、BGM は `.mp3`(96kbps 程度)
  - ファイル名は半角英小文字と `_`(例:`elea_run1.webp`、`bgm_boss.mp3`)
  - 1ファイルの目安:画像 300KB、BGM 3MB まで
  - 紹介動画は `.mp4`(H.264、横854pxまたは縦長360px程度)で 3MB まで。解説ページ(`<ゲーム>/guide.html`)に `<video>` で置く
  - ゲームひろばの1分紹介動画は `games/video/<id>.mp4`(縦360×640)と表紙 `games/video/<id>.webp`。`games/index.html` の `GAMES` のそのゲームに `video:1` を書くと「▶ 動画」ボタンが出る

## 8. してはいけないこと

- パスワード・APIキー・トークンなどの秘密をリポジトリに入れない(このリポジトリは公開です)
- 名簿、連絡先(サイトに載せている公式のものを除く)、子どもの顔写真などの個人情報を入れない
- 他人の著作物(歌詞、市販のキャラクター、他社のロゴなど)を入れない

## 9. 終わったと言う前に確かめること(完了の条件)

- 変えたゲームをブラウザで開き、最初から最後まで1回遊んだ(スマホの幅 390px でも見た)
- 開発者ツールのコンソールに赤いエラーが出ていない
- 新しく入れた文字に、ふりがなと新改訳2017の表記・著作権表示がある
- 仕様メモ(`<ゲーム>/README.md`)の内容が変更に合っている
- プルリクエストの説明に「変えたこと」「確かめたこと」「気になっていること」を書いた

同じ間違いが2回起きたら、このファイルに短いルールを1つ足してください(長く、あいまいにしない)。

## 10. AIへの頼み方の例(ChatGPT・Gemini 向け)

```
koinonia-site リポジトリの AGENTS.md と <ゲーム>/README.md を読んでから作業してください。
<ゲーム> に「<やりたいこと>」を追加してください。
main には直接入れず、ブランチを作ってプルリクエストにしてください。
説明には、変えたことと確かめたことを日本語で書いてください。
```

## Code Review Rules

プルリクエストを確認するAI(`@codex review` など)は、特に次を見てください。

### 聖書と表示
- 聖書の本文・書名・人名が新改訳2017の表記か。本文を出す画面に `聖書 新改訳2017©2017新日本聖書刊行会` があるか
- 子どもが読む画面の漢字に、ふりがな(`{漢字|よみ}` または `<ruby>`)があるか

### 公開リポジトリとしての安全
- パスワード、APIキー、トークン、個人情報が入っていないか
- `functions/` の変更で、入力のチェック・連続送信の制限・上位100件の上限が外れていないか

### 動かなくなる変更
- 既存のセーブデータ(`localStorage` のキー名や形)を、移しかえの処理なしに変えていないか
- `/api/...` に届かないときにゲームが止まらないか(ランキングを隠して遊べること)
