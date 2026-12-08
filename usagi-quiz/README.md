# モフ博士のうさぎクイズ ― 仕様メモ

- 公開URL:https://koinonia-nagoya.pages.dev/usagi-quiz/
- 内容:うさぎのからだ・気持ち・品種のクイズ(写真つき、むずかしさ★1〜5)、全30ステージ、今日の5問、ストーリー全12章(第1部・第2部とエンディング)、うさぎ検定、品種図鑑、ミミのおへやと着せ替え、博士の挑戦状、冬イベント、ふたりで対戦、全画面のクリア演出
- 版:v29(2026-12-06 に Netlify 版 mofu-usagi-quiz.netlify.app と同じ内容へ更新。もとは claude.ai のアーティファクトで作っている)
- 作り:`index.html` 1枚 + `assets/`(水彩の絵・BGM・紹介動画、Gemini で作成)+ `config.js`(`USAGI_ASSETS` で素材を指定)+ `icons/`、`manifest.webmanifest` と `sw.js` で「ホーム画面に追加」に対応(オフラインでも遊べる)
- `sw.js` の `VERSION` は、`index.html` を変えたら数字を1つ上げる(古いキャッシュが残らないように)。`/api/` はキャッシュしない
- 解説ページ:`guide.html`(紹介動画 `intro.mp4` は Gemini で作成。元は Googleドライブの素材フォルダ)

## ふりがな
- 画面の漢字には `furigana.js` が自動でふりがなを付けます(`docs/games/furigana.md`)

## みんなのランキング
- `/api/usagi-scores`(`functions/api/usagi-scores.js`)。ボード:trivia / photo / peek / survival / exam-intro / exam-basic / exam-mid / exam-adv / tf / shigusa / boss / winter(スコア 1〜1000)
- 上位20位を表示。「今週」は、その人のベストが今週(月曜から)に出たものだけを画面側で絞りこみます
- `config.js` の Supabase 設定は使っていません(空のまま)。空ならサイトのランキング(`/api/usagi-scores`)を使います

## 素材
- 素材プロンプト集:Claude のドキュメント「モフ博士のうさぎクイズ 素材プロンプト集(Gemini 画像・音楽)」
- 元ファイル:Googleドライブ「自作アプリ › ゲーム制作(素材・管理) / モフ博士のうさぎクイズ」

### ストーリーの背景

- 第3章「夏」は `assets/bg_summer.webp`、第4章「秋」は `assets/bg_autumn.webp` を使用します。いずれも Gemini で制作した水彩風の背景です。

### ホーム上部の絵

- ホーム上部の絵(`hero_<場面>.jpg`)は、`hero_<場面>2.jpg` のような追加の絵があると、日ごとに交代で出ます(同じ日は同じ絵)。いま追加の絵があるのは夏・秋・冬・夜です。追加するときは `config.js` にキーを足し、`sw.js` の VERSION を上げます。
