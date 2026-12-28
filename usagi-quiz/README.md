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

- ホーム上部の絵(`hero_<場面>.jpg`)は、`hero_<場面>2.jpg` のような追加の絵があると、日ごとに交代で出ます(同じ日は同じ絵)。いまは6つの場面すべてに追加の絵があります。追加するときは `config.js` にキーを足し、`sw.js` の VERSION を上げます。

### 効果音とアイコン(2026-12-09)

- 効果音は `assets/sfx/se_<名前>.mp3`(ChatGPT で作成)。サイト共通の `/sfx.js`(`KSfx`)で鳴らし、読みこめていないときは今までの合成音にもどる。`tap` `ok` `ng` `combo` `get`(ヒント) `levelup` `clear`(ファンファーレ)
- ホーム上部の追加の絵に春・初夏(`hero_spring2` `hero_early2`)を足した。これで6つの場面すべてに2枚ある
- お知らせのアイコン `ic_note`(着せ替え)・`ic_snow`(冬のイベント)・`ui_check`(ミッション)、ストーリーのなかよしハート `ic_heart` / `ic_heart_off`(Gemini)

## 変更の記録(追加)
- 2026-12-11 Gemini の定期作成(毎朝の「うさぎクイズ等の優先素材制作」)でできた絵を組み込んだ。ホーム上部の3枚目 `hero_summer3`・`hero_autumn3`・`hero_winter3`・`hero_night3`(日ごとに交代)、アルバム第3〜6章の「もう1枚」`album3b`〜`album6b`(アルバム画面のボタンで切りかえ)。ステージの「夏の木かげ」「月見の丘」の背景も `hero_summer3`・`hero_night3` に。同じ回のアイコン・OGP画像は今のものと同じ役目なので使っていない
- 2026-12-11 アプリのアイコン(ホーム画面に追加したとき・ブラウザのタブ)を、Gemini で作った水彩のモフ博士の絵(ドライブ「モフ博士のうさぎクイズ」の `icon(アプリのアイコン).jpg`)に差しかえた。`icons/` の6枚(maskable は絵を8割の大きさにして余白をとる、favicon は顔の部分を切り出し)。新しいアイコンが届くよう `sw.js` の版を v36 に上げた。これで「残りの素材プロンプト(13点)」の13点はすべてゲームに入った
- 2026-12-12 オフライン用キャッシュを v37 に更新。ゲーム本体と遊び方ガイドを個別に保存し、更新時の掃除をこのゲームの旧版だけに限定。

## 英語(2026-12-28)
- 画面の「English」ボタンか `?lang=en` で英語になる。文は `en.js`、しくみは `/i18n.js`(`docs/games/i18n.md`)
- 日本語の文を足したり直したりしたら、`en.js` の同じ文(鍵)も直す
- 英語のときは自動のふりがな(`furigana.js`)を止める(`en.js` の1行目で `<html data-noruby>` にしている)
- お話の1文字ずつ出る文は、出す前に `KI18N.tr` を通す(`playScene`)。題名の絵は日本語のままなので、英語の題名を上に足している(`<head>` の英語用の style)
- `index.html`・`en.js` を直したら `sw.js` の `VERSION` を1つ上げる。`en.js`・`/i18n.js` は、つながるときはいつも新しいものを読む
