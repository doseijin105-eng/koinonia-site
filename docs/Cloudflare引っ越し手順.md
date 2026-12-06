# Cloudflare Pages への引っ越し手順

Netlify の無料プランでは、画面の右下に「Powered by Netlify」が出ます。これをなくすために、2026年12月6日に公開先を Cloudflare Pages(無料)に移しました。
**引っ越しは終わっています。** 新しい URL は https://koinonia-nagoya.pages.dev/ 、古い URL は新しい URL へ自動で送ります。この手順は、やり直すときや別のサイトを移すときの記録として残しています。

## しくみ

| | Netlify(前) | Cloudflare Pages(今) |
|---|---|---|
| ページ・絵・音 | リポジトリの一番上をそのまま公開 | 同じ(ビルドなし) |
| ランキング・感想のサーバー側 | `netlify/functions/*.mjs`(消しました) | `functions/api/*.js`(中身のきまりは同じ) |
| 保存先 | Netlify Blobs | D1(変数名 `DB`。表は最初のアクセスで自動で作られる) |
| 感想を消すための鍵 | 環境変数 `REVIEWS_ADMIN_KEY` | 同じ名前の「シークレット」 |

無料の範囲(2026年12月に確認):ページの表示は回数の上限なし、`/api/...` は1日10万回まで、D1 は1日10万行の書きこみまで、公開は月500回まで。

## 手順

### 1. アカウントを作る(新井さん)
1. https://dash.cloudflare.com/sign-up を開き、メールアドレスとパスワードで登録する(クレジットカードは不要)。

### 2. サイトをつなぐ
1. 左のメニュー「Workers & Pages」→「Create」→「Pages」→「Connect to Git」。
2. GitHub の `doseijin105-eng/koinonia-site` を選ぶ。
3. 設定はこうする:
   - Project name:`koinonia-nagoya`(これが URL になる:`koinonia-nagoya.pages.dev`。使われていたら別の名前に)
   - Production branch:`main`
   - Framework preset:`None`
   - Build command:空のまま
   - Build output directory:空のまま(または `/`)
4. 「Save and Deploy」。

### 3. 保存先(D1)をつなぐ
1. 左のメニュー「Storage & Databases」→「D1 SQL Database」→「Create」。名前は `koinonia`。
2. 「Workers & Pages」→ `koinonia-nagoya` →「Settings」→「Bindings」→「Add」→「D1 database」。
   - Variable name:`DB`(大文字)
   - D1 database:`koinonia`
3. (感想を消せるようにする場合)同じ「Settings」の「Variables and Secrets」で、`REVIEWS_ADMIN_KEY` を「Secret」として足す。値は長い合言葉(リポジトリには書かない)。
4. 「Deployments」で一番上の公開の「…」→「Retry deployment」。つなぎ直した設定は、公開し直すと使われます。

### 4. 確かめる
- `https://<プロジェクト名>.pages.dev/games/` を開き、ランキングと感想が読みこまれる(「サーバーにつながっていません」が出ない)。
- ゲームを1つ遊び、ランキングに登録できる。
- 右下に「Powered by Netlify」が出ない。

### 5. 切りかえ(2026年12月6日に済み)
Claude が次をまとめて行いました。
- サイトの中の `koinonia-nagoya.netlify.app` の表記(各言語ページのリンク、`og:image`、ゲームひろばの案内文)を新しい URL に直す
- いまのランキングの記録(数件)を D1 に写す
- Netlify 側を「新しい URL へ自動で送る」設定にする(古い URL や QR コードはそのまま使える)
- `AGENTS.md`・`docs/運用ガイド.md` の公開先とクレジットの説明を書きかえ、`netlify/functions/` を片づける

## 知っておくこと
- Cloudflare では、プルリクエストやブランチごとの試し公開も無料です。
- 存在しないページを開くと `404.html`(「ページが見つかりません」)が出ます。
- ゲームの途中経過(localStorage)は URL ごとに分かれているので、古い URL の `netlify-old/index.html` が端末の記録をまとめ、アドレスの `#` より後ろに入れて新しいサイトの `/hikkoshi/` に渡します(サーバーには送られません)。うけとるのは1台につき1回で、同じ名前の記録は古い URL のほうで上書きします。
- 手元で動かすとき:`npx wrangler pages dev . --d1 DB`
