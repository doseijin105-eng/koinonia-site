# 聖書クイズ ブラッシュアップ 第1段階(土台) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 聖書クイズに、クックの案内・XPとなかよしレベル・66巻の本棚・音と絵・今日の5問・「クックと聖書の旅」の最初の2章を入れ、試し公開で遊べるようにする。

**Architecture:** 今の `bible-quiz/index.html`(1ファイル)を保ち、問題データを `questions.js`、新しい仕組みを役割ごとの小さな JS に分けて読み込む。記録は今の localStorage キーを広げ、古い記録はそのまま読める。絵と音は `assets/` に置き、無いときは絵文字と合成音で動く。

**Tech Stack:** 素の HTML/CSS/JS(ビルドなし)、Web Audio、テストは Node(`node --test`)と Playwright(390px)。

**Spec:** `docs/superpowers/specs/2026-12-06-bible-quiz-brushup-design.md`

## Global Constraints
- 聖書は新改訳2017の書名・人名。本文を引用する画面に `聖書 新改訳2017©2017新日本聖書刊行会`
- 画面の漢字は `{漢字|よみ}` → `R()` でふりがな。ボタンは 44px 以上。幅 390px で重なりなし
- 今の記録(累計正解数・称号・ランキング参加)を消さない
- 音は最初のタップまで鳴らさない。音量・消音ボタンあり
- 画像は `.webp`(300KBまで)、BGM は `.mp3`(96kbps、3MBまで)、ファイル名は半角英小文字と `_`
- `main` に直接入れず、ブランチ `claude/bible-quiz-brushup` → プルリクエスト → 試し公開

## Review Focus
1. 古い記録だけがある端末で開く → 累計正解数・称号がそのまま、XP は累計から換算されて始まる
2. localStorage が使えない(プライベートモード) → エラーなく遊べ、記録だけ残らない
3. 画像・音のファイルが無い/読み込めない → 絵文字と合成音で遊べる
4. 日付が変わる瞬間をまたいで「今日の5問」を遊ぶ → 始めた日の分として1回だけ数える
5. ある書の問題が5問に足りない → その旅ステージは出さず「じゅんび中」と表示(落ちない)

---

### Task 1: 問題データを分けて、書を付け、2章ぶんを足す
**Files:** Create `bible-quiz/questions.js`(`window.QDATA = [...]`)、`bible-quiz/books.js`(`window.BOOKS`: 66巻の `{id,name,yomi,cat,group,intro}`、`window.GROUPS`: 9章)、Test `bible-quiz/tests/data.test.mjs`。Modify `index.html`(埋め込み `qdata` を外部読み込みに)
**Produces:** `QDATA[]`(今の形+ `book` 必須)、`BOOKS[]`、`GROUPS[]`
- [ ] テスト:id 重複なし/全問 `book` が `BOOKS` にある/選択肢4つが重ならない/律法5巻は各8問以上、パウロの手紙13巻は各10問以上/`{漢字|よみ}` の書式が壊れていない
- [ ] 福音書・使徒・黙示録の87問に `book` を付ける。律法とパウロの手紙の不足分を書き足す(事実ベース、聖句の逐語引用は避ける)
- [ ] テスト通過 → コミット

### Task 2: 記録とXP(`progress.js`)
**Files:** Create `bible-quiz/progress.js`、Test `tests/progress.test.mjs`
**Produces:** `Prog.load()`、`Prog.save()`、`Prog.addAnswer(q, ok, ctx) -> {xp, levelUp, firstTime}`、`Prog.level() -> {lv, cur, need}`、`Prog.bookMastery(bookId) -> 0..3`、`Prog.stage(bookId) -> {stars}`、`Prog.setStage(bookId, stars)`、`Prog.daily(dateStr) -> {done, streak}`、`Prog.finishDaily(dateStr, correct)`
- [ ] テスト:古い記録からの移行(Review 1)、localStorage 例外時(Review 2)、連続日数(昨日→今日で+1、1日空くと1に戻る、同じ日2回は増えない=Review 4)、習熟度のしきい値(正解率 40/70/100% で銅・銀・金)
- [ ] XP:正解10、初めての正解+5、3連続以上で+2ずつ(上限+10)、ステージクリア+30、今日の5問完了+20。レベル n に必要な累計 = 50·n·(n+1)/2
- [ ] 実装 → テスト通過 → コミット

### Task 3: 出題(`engine.js`)
**Files:** Create `bible-quiz/engine.js`、Test `tests/engine.test.mjs`
**Produces:** `Engine.pickStage(bookId, n=5)`、`Engine.pickDaily(dateStr, n=5)`(日付から決まる乱数で同じ5問)、`Engine.pickGate(groupId, n=10)`、`Engine.fiftyFifty(q) -> 消す2つ`
- [ ] テスト:同じ日付→同じ5問、ステージは未正解とまちがえた問題を優先しレベル1→3の順、問題が5問未満なら `null`(Review 5)
- [ ] 実装 → テスト通過 → コミット

### Task 4: 音(`sound.js`)
**Produces:** `Snd.unlock()`、`Snd.se(name)`(ok/ng/combo/levelup/stamp/tap/clear、ファイルが無ければ合成音)、`Snd.bgm(name|null)`、`Snd.setVolume(0..1)`、`Snd.mute(bool)`
- [ ] Playwright:タップ前は AudioContext が suspended、消音が記録に残る、mp3 が 404 でもエラーなし(Review 3)

### Task 5: クックと画面(`cook.js`、`ui.css`、`index.html`)
**Produces:** `Cook.say(key, vars)`、`Cook.pose(name)`(default/combo/pray/rest/victory+追加表情、無ければ default)
- [ ] ホーム(4つのモードのカード、レベルの帯、クック)、旅のマップ(章→巻のステージ)、ステージ(書の紹介→5問→結果と★とスタンプ)、本棚(66巻、手紙の棚)、今日の5問、ヒント(2つ消す:1プレイ1回、レベル5で2回)
- [ ] 枠・ボタン・アイコン・背景は `assets/` の絵を使い、無いときは CSS で同じ形
- [ ] 今の10問モード・称号・ランキング・ふりがな切り替えが動くこと

### Task 6: 絵と音の素材(Gemini)
- [ ] クックの追加表情4、タイトル、章の背景2(律法・パウロの手紙)、巻スタンプのシート、ウインドウ枠・ボタン・アイコンのシート、BGM3曲(メニュー・旅・クイズ)
- [ ] 背景除去 → webp、mp3 は 96kbps。原画は Google ドライブ「ゲーム制作(素材・管理) / 聖書クイズ」へ

### Task 7: 確認と試し公開
- [ ] `node --test bible-quiz/tests/`、Playwright(390px と 1280px):はじめて開く→旅の1ステージクリア→本棚にスタンプ→今日の5問→従来の10問、コンソールエラー0、44px 未満のボタン0、重なり0
- [ ] 子ども想定の自動プレイで旅ステージのクリア率を測る(低学年想定で約8割を目安に調整)
- [ ] `README.md` 更新、プルリクエスト、試し公開のURLを伝える
