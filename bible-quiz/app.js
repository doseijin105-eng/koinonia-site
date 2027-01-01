/* 聖書クイズ 〜クックと聖書の旅〜 画面の動き */
(function(){
"use strict";
const TIME = 20000, ROUND = 10;
const SHAPES = ["●","▲","■","◆"];
const LS_KEY = "bible-quiz-progress-v1", RUBY_KEY = "bible-quiz-ruby";
const THEME_KEY = { "人物":"people", "たとえ話":"parable", "できごと":"events", "基本":"basics", "書簡":"letters", "クリスマス":"xmas", "教会暦":"koyomi" };
const BK = window.BOOKS || [], GR = window.GROUPS || [], ART = window.ART || {};
const OT_BOOKS = BK.filter(b => b.cat === "旧約").map(b => b.name);
const LETTERS = BK.filter(b => b.group === "paul" || b.group === "general").map(b => b.name);
const PAUL = BK.filter(b => b.group === "paul").map(b => b.name), GENERAL = BK.filter(b => b.group === "general").map(b => b.name);
const MINOR = OT_BOOKS.slice(27);
const bookByName = n => BK.find(b => b.name === n);
const GSTYLE = {
  law:{ emoji:"📜", c:"#b9783a", g:"linear-gradient(120deg,#c98a3d,#8a5a22)" },
  history:{ emoji:"👑", c:"#c2553f", g:"linear-gradient(120deg,#d2604a,#8f3527)" },
  poetry:{ emoji:"🎵", c:"#7a5cc7", g:"linear-gradient(120deg,#8b6bdb,#55409c)" },
  prophets:{ emoji:"📯", c:"#2f8f8a", g:"linear-gradient(120deg,#37a59c,#1f6a70)" },
  gospels:{ emoji:"✝️", c:"#d79a1e", g:"linear-gradient(120deg,#eaa92c,#b06f12)" },
  acts:{ emoji:"🔥", c:"#e0683a", g:"linear-gradient(120deg,#f0803f,#b9452a)" },
  paul:{ emoji:"✉️", c:"#3f7fdc", g:"linear-gradient(120deg,#4a8fe8,#2a57b9)" },
  general:{ emoji:"🕯️", c:"#4fa46a", g:"linear-gradient(120deg,#58b877,#2f7a52)" },
  revelation:{ emoji:"🌟", c:"#9a4fc4", g:"linear-gradient(120deg,#b05fd8,#5f3aa0)" }
};

const $ = s => document.querySelector(s);
function shuffle(a){ a = a.slice(); for (let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function R(s){ return esc(s).replace(/\{([^{}|]+)\|([^{}]+)\}/g, "<ruby>$1<rt>$2</rt></ruby>"); }
function setR(el, s){ if (el) el.innerHTML = R(s); }
function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
function el(tag, cls, html){ const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function artHTML(name, emoji){ return ART[name] ? `<img src="assets/${ART[name]}" alt="" decoding="async">` : `<span class="emo">${emoji || "✨"}</span>`; }
function fillArt(root){ (root || document).querySelectorAll(".art[data-art]").forEach(a => { if (!a.dataset.done){ a.innerHTML = artHTML(a.dataset.art, a.dataset.emoji); a.dataset.done = "1"; } }); }
document.querySelectorAll("[data-r]").forEach(e => setR(e, e.dataset.r));

const store = { getItem(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }, setItem(k,v){ try { localStorage.setItem(k,v); } catch(e){} } };
if (window.KI18N && KI18N.quiz) KI18N.quiz([window.QDATA, window.PEOPLE, window.PLACES, window.ANIMALS, window.KRIS, window.WORDS]);   // 英語のとき:同じ日本語でも問題によって英語がちがう選択肢を直す(en.js)
let questions = (window.QDATA || []).slice().sort((a,b) => (a.order||0) - (b.order||0));

// テーマの100問(人物・地名・動物)。検定・チャレンジ・旅・今日の5問には出さないので、questions には まぜない
const PEOPLE = window.PEOPLE || [], PLACES = window.PLACES || [], ANIMALS = window.ANIMALS || [], KRIS = window.KRIS || [], WORDS = window.WORDS || [], allQs = () => questions.concat(PEOPLE, PLACES, ANIMALS, KRIS, WORDS);
const SETS = {
  people:{ list:PEOPLE, theme:"人物", title:"{聖書|せいしょ}に{出|で}てくる{人物|じんぶつ}", label:"この{人|ひと}は だれ?", sub:"3つの ヒントで {当|あ}てよう",
    got:(n, all) => `${all}{人|にん}のうち ${n}{人|にん}と であったよ`, say:"3つの ヒントから、だれのことか {当|あ}ててね。{時間|じかん}は きにしなくて いいよ。",
    grid:"であった {人|ひと}たち", lead:(n, all) => `${all}{人|にん}のうち ${n}{人|にん}。{当|あ}てた {人|ひと}を おすと、もう{一度|いちど} {読|よ}めます。`,
    end:(n, left) => `これで ${n}{人|にん}と であったよ。のこりは ${left}{人|にん}!`, all:n => `${n}{人|にん} みんなと であえたね!すごい!`, see:"であった {人|ひと}たちを {見|み}る", none:"まだ であっていない人" },
  places:{ list:PLACES, theme:"地名", title:"{聖書|せいしょ}の {地名|ちめい}と {土地|とち}", label:"{地名|ちめい}と {土地|とち}", sub:"200の {場所|ばしょ}を たずねよう",
    got:(n, all) => `${all}のうち ${n}か{所|しょ} たずねたよ`, say:"{聖書|せいしょ}の {町|まち}や {山|やま}や {川|かわ}を、いっしょに {旅|たび}しよう!{時間|じかん}は きにしなくて いいよ。",
    grid:"たずねた {場所|ばしょ}", lead:(n, all) => `${all}か{所|しょ}のうち ${n}か{所|しょ}。{正解|せいかい}した {場所|ばしょ}を おすと、もう{一度|いちど} {読|よ}めます。`,
    end:(n, left) => `これで ${n}か{所|しょ} たずねたよ。のこりは ${left}か{所|しょ}!`, all:n => `${n}か{所|しょ} ぜんぶ たずねたね!すごい!`, see:"たずねた {場所|ばしょ}を {見|み}る", none:"まだ たずねていない場所" },
  animals:{ list:ANIMALS, theme:"動物", title:"{聖書|せいしょ}に{出|で}てくる{動物|どうぶつ}", label:"{聖書|せいしょ}の {動物|どうぶつ}", sub:"100の おはなしに あおう",
    got:(n, all) => `${all}のうち ${n}この おはなし`, say:"{羊|ひつじ}に {鳩|はと}に {獅子|しし}…。{神|かみ}さまは {動物|どうぶつ}たちも たいせつに しているよ。{時間|じかん}は きにしなくて いいよ。",
    grid:"であった {動物|どうぶつ}の おはなし", lead:(n, all) => `${all}このうち ${n}こ。{正解|せいかい}した おはなしを おすと、もう{一度|いちど} {読|よ}めます。`,
    end:(n, left) => `これで ${n}この おはなしに であったよ。のこりは ${left}こ!`, all:n => `${n}この おはなし、ぜんぶに であえたね!すごい!`, see:"であった おはなしを {見|み}る", none:"まだ であっていないおはなし" },
  // ことばだけは 旧約/新約ではなく、4つの分野(cats)で分ける
  words:{ list:WORDS, theme:"用語", title:"キリスト{教|きょう}の ことば", label:"キリスト{教|きょう}の ことば", sub:"200の ことばを おぼえよう",
    cats:[["礼拝と教会","{礼拝|れいはい}と {教会|きょうかい}"],["信仰の教え","{信仰|しんこう}の {教|おし}え"],["聖書のことば","{聖書|せいしょ}の ことば"],["教派と歴史","{教派|きょうは}と {歴史|れきし}"]],
    got:(n, all) => `${all}のうち ${n}この ことばを おぼえたよ`, say:"{礼拝|れいはい}に つかう ことばから、{教会|きょうかい}の {歴史|れきし}の ことばまで。{意味|いみ}が わかると、もっと おもしろいよ。{時間|じかん}は きにしなくて いいよ。",
    grid:"おぼえた ことば", lead:(n, all) => `${all}このうち ${n}こ。{正解|せいかい}した ことばを おすと、もう{一度|いちど} {読|よ}めます。`,
    end:(n, left) => `これで ${n}この ことばを おぼえたよ。のこりは ${left}こ!`, all:n => `${n}この ことば、ぜんぶ おぼえたね!すごい!`, see:"おぼえた ことばを {見|み}る", none:"まだ おぼえていない ことば" }
};
const CATS2 = [["旧約","{旧約|きゅうやく}{聖書|せいしょ}"],["新約","{新約|しんやく}{聖書|せいしょ}"]];
function qHTML(q){ return q.hints ? `<span class="whoq">${R(q.q)}</span>` + q.hints.map((h, i) => `<span class="whoh"><i>ヒント${i+1}</i><span>${R(h)}</span></span>`).join("") : R(q.q); }

/* ---------- これまでの記録(累計正解数・称号) ---------- */
const progress = { best:0, missed:[], plays:0, totalCorrect:0, correctIds:[], titles:[], flags:[], calmPlays:0, reviewCorrect:0, lastDay:"", dayStreak:0 };
try {
  const s = store.getItem(LS_KEY);
  if (s){
    const d = JSON.parse(s), arr = x => Array.isArray(x) ? x : [];
    Object.assign(progress, { best:d.best||0, missed:arr(d.missed), plays:d.plays||0, totalCorrect:d.totalCorrect||0,
      correctIds:arr(d.correctIds), titles:arr(d.titles), calmPlays:d.calmPlays||0, reviewCorrect:d.reviewCorrect||0, lastDay:d.lastDay||"", dayStreak:d.dayStreak||0,
      flags:arr(d.flags).map(f => { const m = /^perfect_(.+)$/.exec(f); return m && THEME_KEY[m[1]] ? "perfect_" + THEME_KEY[m[1]] : f; }) });
  }
} catch(e){}
function saveProgress(){ store.setItem(LS_KEY, JSON.stringify(progress)); core.save(); }
const STK = window.STICKERS || [];
const core = Core.create(store, questions, BK, GR, progress, STK.map(x => x.id));
window.__quiz = { core, progress };   // 確認用

/* ---------- ふりがな・音 ---------- */
let ruby = store.getItem(RUBY_KEY) || "on";
function applyRuby(){ document.body.classList.toggle("noruby", ruby === "off"); $("#tbRuby").setAttribute("aria-pressed", String(ruby === "on")); }
$("#tbRuby").addEventListener("click", () => { ruby = ruby === "on" ? "off" : "on"; store.setItem(RUBY_KEY, ruby); applyRuby(); Snd.se("tap"); });
function applySound(){ const m = !!core.state.sound.mute; Snd.mute(m); Snd.setVolume(core.state.sound.vol); $("#tbSound").setAttribute("aria-pressed", String(!m)); $("#tbSoundI").innerHTML = ART.ui_sound_on ? `<img src="assets/${m ? ART.ui_sound_off : ART.ui_sound_on}" alt="">` : (m ? "🔇" : "🔊"); }
$("#tbSound").addEventListener("click", () => { core.state.sound.mute = !core.state.sound.mute; core.save(); applySound(); Snd.se("tap"); });
document.addEventListener("pointerdown", () => Snd.unlock(), { once:true, capture:true });
document.addEventListener("keydown", () => Snd.unlock(), { once:true, capture:true });
document.addEventListener("click", e => { const b = e.target.closest("button"); if (b && !b.classList.contains("choice") && !b.closest(".topbar")) Snd.se("tap"); });

/* ---------- 画面の切りかえ ---------- */
const SCREENS = ["home","journey","chapter","intro","start","play","result","shelf","titles","board","stickers","exams","people","kris","duelSetup","duel"];
const BGM_OF = { home:"menu", stickers:"shelf", shelf:"shelf", titles:"shelf", exams:"exam", board:"menu", start:"menu", people:"menu", kris:"journey", duelSetup:"menu", duel:"quiz", journey:"journey", chapter:"journey", intro:"journey", play:"quiz", result:"result" };
let screenNow = "home";
function show(name){
  screenNow = name;
  SCREENS.forEach(k => { $("#"+k).hidden = (k !== name); });
  $("#tbHome").hidden = (name === "home" || name === "play" || name === "duel");
  if (name === "play" && ctx) Snd.bgm(ctx.kind === "gate" ? "gate" : ctx.kind === "exam" ? "exam" : ctx.kind === "chal" ? "chal" : ctx.theme === "クリスマス" ? "xmas" : ctx.bgm || "quiz");
  else if (BGM_OF[name]) Snd.bgm(BGM_OF[name]);
  const ba = $("#bgArt");
  /* 背景はどの画面も宇宙。端末の時刻で空の色だけ変わる:朝5〜9時台・昼10〜15時台・夕方16〜18時台・夜はそれ以外(2026-12-25 新井さんの希望) */
  const hr = new Date().getHours(), sk = "bg_space" + (hr >= 5 && hr < 10 ? "_morning" : hr >= 10 && hr < 16 ? "_day" : hr >= 16 && hr < 19 ? "_evening" : ""), sky = ART[sk] || ART.bg_space;
  if (sky){ ba.style.backgroundImage = `url(assets/${sky})`; ba.classList.add("on"); ba.classList.toggle("dim", name !== "home"); }
  window.scrollTo(0,0);
}
$("#tbHome").addEventListener("click", goHome);
function toast(msg){ const t = $("#toast"); setR(t, msg); t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 2200); }
function modal(html, onClose){
  const m = $("#modal"), box = $("#modalBox"); box.innerHTML = html; fillArt(box); m.hidden = false;
  const close = () => { m.hidden = true; m.onclick = null; if (onClose) onClose(); };
  m.onclick = e => { if (e.target === m) close(); };
  box.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", close));
  const f = box.querySelector("button"); if (f) f.focus({ preventScroll:true });
  return close;
}

/* ---------- クック ---------- */
const POSE = { greet:["cook_wave"], idle:["cook_default"], happy:["cook_cheer","cook_victory"], win:["cook_victory"], pray:["cook_pray"], rest:["cook_rest"],
  think:["cook_think","cook_default"], sad:["cook_sad","cook_pray"], read:["cook_read","cook_default"], wow:["cook_wow","cook_victory"] };
function cook(id, pose, text, extra){
  const box = $(id); if (!box) return;
  const name = (POSE[pose] || POSE.idle).find(n => ART[n]);
  box.innerHTML = `<div class="face">${name ? `<img src="assets/${ART[name]}" alt="クック">` : `<span class="emo">🐰</span>`}</div><div class="bubble"><span class="who">クック</span>${R(text)}${extra || ""}</div>`;
  box.classList.remove("pop"); void box.offsetWidth; box.classList.add("pop");
}
const SAY = {
  hello:"はじめまして!ぼくは {土星|どせい}うさぎの クック。いっしょに {聖書|せいしょ}66{巻|かん}の {本|ほん}を あつめる {旅|たび}に {出|で}かけよう!",
  morning:["おはよう!{今日|きょう}も いっしょに {聖書|せいしょ}を ひらこう。","{朝|あさ}の クイズは {頭|あたま}が すっきりするよ!"],
  day:["こんにちは!どの {本|ほん}から {読|よ}もうか?","{来|き}て くれて うれしいな。{耳|みみ}が ぴょん!"],
  night:["こんばんは。{土星|どせい}の {輪|わ}が きれいな {夜|よる}だね。","{一日|いちにち}の おわりに、すこしだけ {聖書|せいしょ}の {旅|たび}を しよう。"],
  dailyTodo:"「{今日|きょう}の5{問|もん}」が まだだよ。{毎日|まいにち} つづけると、いいことが あるかも!",
  ok:["{正解|せいかい}!やったね!","そのとおり!すごい!","ばっちり!","いいぞ、いいぞ!","{耳|みみ}が ぴょんと はねちゃった!"],
  first:"はじめての {正解|せいかい}!{新|あたら}しい ことを おぼえたね。",
  ng:["おしい!つぎは きっと だいじょうぶ。","だいじょうぶ。まちがえた ところが、いちばん おぼえられるよ。","{下|した}の {聖書|せいしょ}の ばしょを、あとで {読|よ}んで みよう。"],
  timeup:"{時間|じかん}ぎれ…。あせらなくて いいよ。",
  hint:"まちがいを 2つ けしたよ。のこりは どっちかな?",
  ask:["よく {読|よ}んで、えらんでね。","どれかな? ゆっくりで いいよ。","{君|きみ}なら わかるはず!"],
  askHard:["むずかしい {問題|もんだい}だ…。ヒントも つかえるよ。","これは {大人|おとな}でも まよう {問題|もんだい}だよ。"],
  stage3:"ぜんぶ {正解|せいかい}!{星|ほし}が 3つ そろったよ。{土星|どせい}まで とどく はくしゅを おくるね!",
  stageClear:"クリア おめでとう!{本|ほん}の スタンプを {本棚|ほんだな}に おしておくね。",
  stageFail:"あと すこし!{解説|かいせつ}を {読|よ}んだら、もう{一度|いちど} ちょうせんして みよう。{同|おな}じ {問題|もんだい}が {出|で}るから、こんどは きっと できるよ。",
  gateClear:"この {章|しょう}を ぜんぶ まなんだね!すばらしい {旅人|たびびと}だ!",
  dailyDone:"{今日|きょう}の5{問|もん}、おつかれさま!また あした {会|あ}おうね。",
  free:["よく がんばったね!","{読|よ}んで みようの ところも、のぞいて みてね。"],
  journey:"{行|い}きたい {章|しょう}を えらんでね。どの {章|しょう}からでも はじめられるよ。「じゅんび{中|ちゅう}」の {章|しょう}は、もうすぐ ひらくから まっててね。"
};
function sayOf(key){ const v = SAY[key]; return Array.isArray(v) ? pick(v) : v; }

/* ---------- 称号 ---------- */
const RANKS = [
  { id:"r1", n:10,  name:"{見習|みなら}い{羊飼|ひつじか}い",   ico:"🐑" },
  { id:"r2", n:30,  name:"{人間|にんげん}をとる{漁師|りょうし}", ico:"🐟" },
  { id:"r3", n:60,  name:"{弟子|でし}",           ico:"👣" },
  { id:"r4", n:100, name:"{預言者|よげんしゃ}",         ico:"📜" },
  { id:"r5", n:200, name:"{使徒|しと}",           ico:"🕊️" },
  { id:"r6", n:365, name:"{聖書|せいしょ}{博士|はかせ}",       ico:"🎓" },
  { id:"r7", n:500, name:"{長老|ちょうろう}",           ico:"🏛️" },
  { id:"r8", n:1000, name:"{信仰|しんこう}の{勇者|ゆうしゃ}",    ico:"🛡️" }
];
const allStamped = gid => core.groupBooks(gid).every(b => (core.state.stages[b.name]||0) >= 1);
const gotAll = (s, list) => list.length > 0 && list.every(q => s.correctIds.includes(q.id));   // はじめの100問の称号は、問題を増やしても そのまま取れるように分ける
const SPECIALS = [
  { id:"first",   name:"はじめの{一歩|いっぽ}",       ico:"🌱", desc:"はじめてクイズに{挑戦|ちょうせん}する", test:s => s.plays >= 1 },
  { id:"five",    name:"{五|いつ}つのパン",         ico:"🍞", desc:"1{回|かい}のゲームで5{問|もん}{連続|れんぞく}{正解|せいかい}する", test:s => s.flags.includes("streak5") },
  { id:"ten",     name:"{十戒|じっかい}",               ico:"🪨", desc:"1{回|かい}のゲームで10{問|もん}{連続|れんぞく}{正解|せいかい}する", test:s => s.flags.includes("streak10") },
  { id:"david",   name:"ダビデの{石|いし}{投|な}げ",     ico:"🎯", desc:"フリークイズの「かんたん」で{全|ぜん}{問|もん}{正解|せいかい}する", test:s => s.flags.includes("perfect1") },
  { id:"normal",  name:"{良|よ}い{牧者|ぼくしゃ}",           ico:"🧑‍🌾", desc:"フリークイズの「ふつう」で{全|ぜん}{問|もん}{正解|せいかい}する", test:s => s.flags.includes("perfect2") },
  { id:"solomon", name:"ソロモンの{知恵|ちえ}",     ico:"👑", desc:"フリークイズの「むずかしい」で{全|ぜん}{問|もん}{正解|せいかい}する", test:s => s.flags.includes("perfect3") },
  { id:"people",  name:"{人物|じんぶつ}{博士|はかせ}",           ico:"🧑‍🤝‍🧑", desc:"テーマ「{聖書|せいしょ}に{出|で}てくる{人物|じんぶつ}」で{全|ぜん}{問|もん}{正解|せいかい}する", test:s => s.flags.includes("perfect_people") },
  { id:"pfriend", name:"{聖書|せいしょ}の{人|ひと}たちの{友|とも}",   ico:"🤝", desc:"「{聖書|せいしょ}に{出|で}てくる{人物|じんぶつ}」の はじめの100{人|にん}を {当|あ}てる", test:s => gotAll(s, PEOPLE.slice(0, 100)) },
  { id:"people200", name:"{大|おお}ぜいの {証人|しょうにん}", ico:"☁️", desc:"「{聖書|せいしょ}に{出|で}てくる{人物|じんぶつ}」の200{人|にん}{全員|ぜんいん}を{当|あ}てる", test:s => gotAll(s, PEOPLE) },
  { id:"places100", name:"{約束|やくそく}の{地|ち}の{旅人|たびびと}", ico:"🧭", desc:"「{地名|ちめい}と {土地|とち}」の はじめの100{問|もん}に {正解|せいかい}する", test:s => gotAll(s, PLACES.slice(0, 100)) },
  { id:"places200", name:"{聖書|せいしょ}{地図|ちず}の {達人|たつじん}", ico:"🗺️", desc:"「{地名|ちめい}と {土地|とち}」の200{問|もん}に ぜんぶ {正解|せいかい}する", test:s => gotAll(s, PLACES) },
  { id:"animals100", name:"{動物|どうぶつ}たちの{友|とも}", ico:"🐑", desc:"「{聖書|せいしょ}に{出|で}てくる{動物|どうぶつ}」の100{問|もん}に ぜんぶ {正解|せいかい}する", test:s => ANIMALS.length > 0 && ANIMALS.every(q => s.correctIds.includes(q.id)) },
  { id:"words200", name:"ことばの {宝箱|たからばこ}", ico:"🗝️", desc:"「キリスト{教|きょう}の ことば」の200{問|もん}に ぜんぶ {正解|せいかい}する", test:s => gotAll(s, WORDS) },
  { id:"kris1",   name:"はじめの {礼拝堂|れいはいどう}", ico:"⛪", desc:"「キリスト{教|きょう}クイズ」の {初級|しょきゅう}(3だんまで)を クリアする", test:() => core.krisTop() >= 3 },
  { id:"kris2",   name:"{歴史|れきし}の {旅人|たびびと}", ico:"🧭", desc:"「キリスト{教|きょう}クイズ」の {中級|ちゅうきゅう}(7だんまで)を クリアする", test:() => core.krisTop() >= 7 },
  { id:"kris3",   name:"キリスト{教|きょう}{博士|はかせ}", ico:"🎓", desc:"「キリスト{教|きょう}クイズ」の 10だんを ぜんぶ クリアする", test:() => core.krisTop() >= 10 },
  { id:"kris300", name:"{三百|さんびゃく}の ともしび", ico:"🕯️", desc:"「キリスト{教|きょう}クイズ」の 300{問|もん}に ぜんぶ {正解|せいかい}する", test:s => KRIS.length > 0 && KRIS.every(q => s.correctIds.includes(q.id)) },
  { id:"parable", name:"たとえ{話|ばなし}の{名人|めいじん}",     ico:"🌾", desc:"テーマ「たとえ{話|ばなし}」で{全|ぜん}{問|もん}{正解|せいかい}する", test:s => s.flags.includes("perfect_parable") },
  { id:"events",  name:"{歴史|れきし}の{語|かた}り{部|べ}",       ico:"🏺", desc:"テーマ「できごと」で{全|ぜん}{問|もん}{正解|せいかい}する", test:s => s.flags.includes("perfect_events") },
  { id:"basics",  name:"みことばの{道|みち}しるべ", ico:"🧭", desc:"テーマ「{聖書|せいしょ}の{基本|きほん}」で{全|ぜん}{問|もん}{正解|せいかい}する", test:s => s.flags.includes("perfect_basics") },
  { id:"xmas",    name:"ベツレヘムの{星|ほし}",     ico:"🌟", desc:"テーマ「クリスマス」で{全|ぜん}{問|もん}{正解|せいかい}する", test:s => s.flags.includes("perfect_xmas") },
  { id:"ex10",    name:"{検定|けんてい}デビュー",       ico:"🎓", desc:"{聖書|せいしょ}{知識|ちしき}{検定|けんてい} 10{級|きゅう}に{合格|ごうかく}する", test:s => s.flags.includes("exam_g10") },
  { id:"ex5",     name:"みことばの{学|まな}び{手|て}",   ico:"📜", desc:"{聖書|せいしょ}{知識|ちしき}{検定|けんてい} 5{級|きゅう}に{合格|ごうかく}する", test:s => s.flags.includes("exam_g5") },
  { id:"ex1",     name:"{律法|りっぽう}の{教師|きょうし}",       ico:"🏛️", desc:"{聖書|せいしょ}{知識|ちしき}{検定|けんてい} 1{級|きゅう}に{合格|ごうかく}する", test:s => s.flags.includes("exam_g1") },
  { id:"exdr",    name:"{聖書|せいしょ}{博士|はかせ}",           ico:"🌈", desc:"{聖書|せいしょ}{知識|ちしき}{検定|けんてい}「{聖書|せいしょ}{博士|はかせ}」に{合格|ごうかく}する", test:s => s.flags.includes("exam_dr") },
  { id:"ch10",    name:"{走|はし}りぬく{者|もの}",         ico:"🏃", desc:"れんぞくチャレンジで 10{問|もん}{正解|せいかい}する", test:s => s.flags.includes("chal10") },
  { id:"ch30",    name:"{信仰|しんこう}の{勇者|ゆうしゃ}",       ico:"🛡️", desc:"れんぞくチャレンジで 30{問|もん}{正解|せいかい}する", test:s => s.flags.includes("chal30") },
  { id:"koyomi",  name:"こよみの{旅人|たびびと}",       ico:"📅", desc:"テーマ「{教会暦|きょうかいれき}」で{全|ぜん}{問|もん}{正解|せいかい}する", test:s => s.flags.includes("perfect_koyomi") },
  { id:"koyomiall",name:"{教会暦|きょうかいれき}の{案内人|あんないにん}", ico:"🕯️", desc:"{教会暦|きょうかいれき}の{問題|もんだい}すべてに{一|いち}{度|ど}は{正解|せいかい}する", test:s => allCorrect(s, q => q.koyomi) },
  { id:"xmasall", name:"クリスマスの{証人|しょうにん}",   ico:"🎄", desc:"クリスマスの{問題|もんだい}すべてに{一|いち}{度|ど}は{正解|せいかい}する", test:s => allCorrect(s, q => q.xmas) },
  { id:"return",  name:"{立|た}ち{返|かえ}る{人|ひと}",         ico:"🏠", desc:"{復習|ふくしゅう}ですべての{問題|もんだい}に{正解|せいかい}する", test:s => s.flags.includes("reviewDone") },
  { id:"job",     name:"{忍耐|にんたい}の{人|ひと}ヨブ",       ico:"⏳", desc:"10{回|かい}プレイする", test:s => s.plays >= 10 },
  { id:"wild",    name:"{荒野|あらの}の40{年|ねん}",         ico:"🏜️", desc:"40{回|かい}プレイする", test:s => s.plays >= 40 },
  { id:"all",     name:"{全|ぜん}{巻|かん}{読破|どくは}",           ico:"📚", desc:"すべての{問題|もんだい}に{一|いち}{度|ど}は{正解|せいかい}する", test:s => questions.length > 0 && questions.every(q => s.correctIds.includes(q.id)) },
  { id:"letters", name:"{書簡|しょかん}の{同労者|どうろうしゃ}",       ico:"✉️", desc:"テーマ「{手紙|てがみ}」で{全|ぜん}{問|もん}{正解|せいかい}する", test:s => s.flags.includes("perfect_letters") },
  { id:"tour",    name:"{諸教会|しょきょうかい}への{旅|たび}",       ico:"🗺️", desc:"21の{手紙|てがみ}すべてで、1{問|もん}{以上|いじょう}{正解|せいかい}する", test:s => LETTERS.every(b => questions.some(q => q.book === b && s.correctIds.includes(q.id))) },
  { id:"paul",    name:"パウロの{弟子|でし}",       ico:"🖋️", desc:"パウロの{手紙|てがみ}(ローマ{人|じん}への{手紙|てがみ}〜ピレモンへの{手紙|てがみ})の{問題|もんだい}すべてに{一|いち}{度|ど}は{正解|せいかい}する", test:s => allCorrect(s, q => PAUL.includes(q.book)) },
  { id:"general", name:"{公同|こうどう}{書簡|しょかん}の{学|まな}び{手|て}",   ico:"🕯️", desc:"ヘブル{人|じん}への{手紙|てがみ}〜ユダの{手紙|てがみ}の{問題|もんだい}すべてに{一|いち}{度|ど}は{正解|せいかい}する", test:s => allCorrect(s, q => GENERAL.includes(q.book)) },
  { id:"ot",      name:"{旧約|きゅうやく}の{旅人|たびびと}",         ico:"🐪", desc:"{旧約|きゅうやく}{聖書|せいしょ}の{問題|もんだい}すべてに{一|いち}{度|ど}は{正解|せいかい}する", test:s => allCorrect(s, q => q.cat === "旧約") },
  { id:"nt",      name:"{新約|しんやく}の{証人|しょうにん}",         ico:"✝️", desc:"{新約|しんやく}{聖書|せいしょ}の{問題|もんだい}すべてに{一|いち}{度|ど}は{正解|せいかい}する", test:s => allCorrect(s, q => q.cat === "新約") },
  { id:"mix",     name:"{多|おお}くの{賜物|たまもの}",         ico:"🎁", desc:"「ミックス」で{全|ぜん}{問|もん}{正解|せいかい}する", test:s => s.flags.includes("perfect_mix") },
  { id:"timed",   name:"{時|とき}を{見分|みわ}ける{人|ひと}",     ico:"⏱️", desc:"「1{問|もん}20{秒|びょう}」で{全|ぜん}{問|もん}{正解|せいかい}する", test:s => s.flags.includes("perfect_timed") },
  { id:"calm",    name:"{静|しず}まりの{人|ひと}",         ico:"🌿", desc:"「{時間|じかん}{制限|せいげん}なし」で10{回|かい}プレイする", test:s => s.calmPlays >= 10 },
  { id:"lost",    name:"{迷子|まいご}の{羊|ひつじ}を{捜|さが}す{人|ひと}",   ico:"🐏", desc:"{復習|ふくしゅう}で{累計|るいけい}30{問|もん}{正解|せいかい}する", test:s => s.reviewCorrect >= 30 },
  { id:"manna",   name:"{日|ひ}ごとのマナ",       ico:"☀️", desc:"3{日|か}{続|つづ}けてプレイする", test:s => s.dayStreak >= 3 },
  { id:"sabbath", name:"{七日目|なのかめ}の{安息|あんそく}",       ico:"🌙", desc:"7{日|か}{続|つづ}けてプレイする", test:s => s.dayStreak >= 7 },
  { id:"pilgrim", name:"{約束|やくそく}の{地|ち}への{巡礼|じゅんれい}",   ico:"⛰️", desc:"{旧約|きゅうやく}{聖書|せいしょ}39の{書|しょ}すべてで、1{問|もん}{以上|いじょう}{正解|せいかい}する", test:s => OT_BOOKS.every(b => questions.some(q => q.book === b && s.correctIds.includes(q.id))) },
  { id:"minor",   name:"{十二|じゅうに}{小預言書|しょうよげんしょ}の{友|とも}",   ico:"📯", desc:"ホセア{書|しょ}〜マラキ{書|しょ}の{問題|もんだい}すべてに{一|いち}{度|ど}は{正解|せいかい}する", test:s => allCorrect(s, q => MINOR.includes(q.book)) },
  { id:"dawn",    name:"{夜明|よあ}けの{祈|いの}り",       ico:"🌄", desc:"{朝|あさ}5{時|じ}から8{時|じ}の{間|あいだ}にプレイする", test:s => s.flags.includes("dawn") },
  { id:"cook1",   name:"クックの{友|とも}だち",     ico:"🐰", desc:"{旅|たび}のステージを はじめてクリアする", test:() => core.stamps() >= 1 },
  { id:"moses",   name:"モーセの{五書|ごしょ}",       ico:"📜", desc:"{旅|たび}で「{律法|りっぽう}」の5{巻|かん}すべてにスタンプを{押|お}す", test:() => allStamped("law") },
  { id:"mailman", name:"パウロの{手紙|てがみ}{配達人|はいたつにん}", ico:"📮", desc:"{旅|たび}で「パウロの{手紙|てがみ}」13{巻|かん}すべてにスタンプを{押|お}す", test:() => allStamped("paul") },
  { id:"post8",   name:"{公同|こうどう}{書簡|しょかん}の{配達人|はいたつにん}", ico:"🕯️", desc:"{旅|たび}で「ほかの{手紙|てがみ}」8{巻|かん}すべてにスタンプを{押|お}す", test:() => allStamped("general") },
  { id:"all21",   name:"21の{手紙|てがみ}を{読|よ}んだ{人|ひと}", ico:"💌", desc:"{旅|たび}で、パウロの{手紙|てがみ}と ほかの{手紙|てがみ}、21{巻|かん}すべてにスタンプを{押|お}す", test:() => allStamped("paul") && allStamped("general") },
  { id:"ntdone",  name:"{新約|しんやく}の{旅人|たびびと}", ico:"🌅", desc:"{旅|たび}で、{新約|しんやく}{聖書|せいしょ}27{巻|かん}すべてにスタンプを{押|お}す", test:() => ["gospels","acts","paul","general","revelation"].every(allStamped) },
  { id:"daily7",  name:"{日|ひ}ごとの{糧|かて}",         ico:"🍯", desc:"「{今日|きょう}の5{問|もん}」を7{日|か}{続|つづ}ける", test:() => core.state.daily.best >= 7 },
  { id:"lv10",    name:"{土星|どせい}の{親友|しんゆう}",       ico:"🪐", desc:"クックとの なかよしレベルが10になる", test:() => core.level().lv >= 10 }
];
function allCorrect(s, f){ const list = questions.filter(f); return list.length > 0 && list.every(q => s.correctIds.includes(q.id)); }
const ALL_TITLES = [ ...RANKS.map(r => ({ id:r.id, name:r.name, ico:r.ico, desc:`{累計|るいけい}${r.n}{問|もん}{正解|せいかい}する`, test:s => s.totalCorrect >= r.n })), ...SPECIALS ];
function checkTitles(){ const got = []; ALL_TITLES.forEach(t => { if (!progress.titles.includes(t.id) && t.test(progress)){ progress.titles.push(t.id); got.push(t); } }); return got; }
function currentRank(){ let r = null; RANKS.forEach(x => { if (progress.totalCorrect >= x.n) r = x; }); return r; }
function renderTitles(){
  setR($("#tCount"), `${ALL_TITLES.length}{個|こ}のうち ${progress.titles.length}{個|こ}を {手|て}に{入|い}れました。`);
  const ul = $("#tList"); ul.innerHTML = "";
  ALL_TITLES.forEach(t => {
    const has = progress.titles.includes(t.id), li = el("li", has ? "" : "locked");
    li.innerHTML = `<span class="ico${ART["rank_" + t.id] ? " pic" : has && ART.badge_frame ? " bf" : ""}">${ART["rank_" + t.id] ? `<img src="assets/${ART["rank_" + t.id]}" alt=""${has ? "" : ' class="off"'}>` : has ? t.ico : "?"}</span><span><span class="tt">${R(t.name)}</span><span class="td">${R((has ? "{獲得|かくとく}{済|ず}み:" : "{条件|じょうけん}:") + t.desc)}</span></span>`;
    ul.appendChild(li);
  });
}

/* ---------- ホーム ---------- */
const LV_RANKS = [[1,"はじめましての ともだち"],[3,"{星空|ほしぞら}の なかま"],[5,"{旅|たび}の あいぼう"],[8,"{惑星|わくせい}の たんけんか"],[12,"{銀河|ぎんが}の {親友|しんゆう}"],[16,"{土星|どせい}の {名誉|めいよ}{市民|しみん}"],[20,"{星|ほし}の {博士|はかせ}"],[25,"いつまでも ともだち"]];
function lvRank(lv){ let r = LV_RANKS[0][1]; LV_RANKS.forEach(x => { if (lv >= x[0]) r = x[1]; }); return r; }
function nextRank(lv){ return LV_RANKS.find(x => x[0] > lv); }
function stickerArt(id){ const x = STK.find(y => y.id === id); return artHTML("st_" + id, x ? x.e : "⭐"); }
const MISSION_TEXT = { correct5:"5{問|もん} {正解|せいかい}する", correct10:"10{問|もん} {正解|せいかい}する", play2:"クイズを 2{回|かい} あそぶ", streak3:"3{問|もん} れんぞくで {正解|せいかい}する", streak5:"5{問|もん} れんぞくで {正解|せいかい}する",
  stage1:"{旅|たび}の ステージを 1つ クリアする", stage2:"{旅|たび}の ステージを 2つ クリアする", daily:"「{今日|きょう}の5{問|もん}」を する", hard3:"むずかしい {問題|もんだい}に 3{問|もん} {正解|せいかい}する", perfect:"{全問|ぜんもん}{正解|せいかい}を 1{回|かい} とる", exam1:"{聖書|せいしょ}{知識|ちしき}{検定|けんてい}を 1{回|かい} うける", chal8:"れんぞくチャレンジで 8{問|もん} {正解|せいかい}する", first5:"はじめての {問題|もんだい}に 5{問|もん} {正解|せいかい}する" };
function renderMissions(){
  const box = $("#missions"); if (!box) return; const list = core.missions(todayKey()), all = list.every(x => x.claimed);
  box.innerHTML = `<h3 class="rl"><span>📋 ${R("{今日|きょう}の ミッション")}</span><small>${R(all ? "ぜんぶ たっせい!" : "3つ たっせいで シール 1まい")}</small></h3>` + list.map(x =>
    `<div class="mis${x.claimed ? " got" : x.done ? " done" : ""}"><span class="mt rl">${R(MISSION_TEXT[x.id] || x.id)}</span><span class="mp">${x.prog}/${x.n}</span>
      <span class="meter"><span style="width:${Math.round(x.prog/x.n*100)}%"></span></span>
      ${x.claimed ? `<span class="mb">✓</span>` : x.done ? `<button class="mb claim" data-id="${x.id}">+${x.xp} XP</button>` : `<span class="mb muted">+${x.xp}</span>`}</div>`).join("");
  box.querySelectorAll(".claim").forEach(b => b.addEventListener("click", () => {
    const lv0 = core.level().lv, r = core.claim(todayKey(), b.dataset.id); if (!r) return;
    saveProgress(); Snd.se("star"); confetti(40); toast(`ミッション たっせい! +${r.xp} XP`);
    $("#lvCard").innerHTML = levelCardHTML(); renderMissions(); refreshChips();
    const lv1 = core.level().lv;
    if (lv1 > lv0) setTimeout(() => levelUp(lv1, lv0), 500);
    else if (r.sticker) setTimeout(() => stickerGet([r.sticker], "ミッションを ぜんぶ たっせい!"), 500);
    if (lv1 > lv0 && r.sticker) pendingStickers.push(r.sticker);
  }));
}
let pendingStickers = [];
function stickerGet(list, title){
  if (!list.length) return; Snd.se("stamp"); confetti(60);
  const cards = list.map(g => { const x = STK.find(y => y.id === g.id); return `<div class="stget"><span class="art big">${stickerArt(g.id)}</span><b class="rl">${R(x.name)}</b>${g.isNew ? `<i>NEW</i>` : ""}</div>`; }).join("");
  modal(`<p class="rl" style="font-weight:800;color:var(--c1)">${R(title)}</p><h3 class="rl">${R("シールを ゲット!")}</h3><div class="rays">${cards}</div><button class="btn gold" data-close>${R("シールちょうに はる")}</button><button class="btn sub" id="mBook2">${R("シールちょうを {見|み}る")}</button>`);
  const b = $("#mBook2"); if (b) b.addEventListener("click", () => { $("#modal").hidden = true; openStickers(); });
}
function refreshChips(){
  const sb = $("#goStickers"); if (sb) setR(sb, `⭐ シールちょう ${core.stickerCount()} / ${STK.length}`);
}
function openStickers(){
  show("stickers");
  setR($("#stLead"), `${STK.length}まいの うち ${core.stickerCount()}まい あつめました。レベルアップ、ミッション、{関門|かんもん}で もらえます。`);
  const g = $("#stGrid"); g.innerHTML = "";
  STK.forEach(x => {
    const n = core.state.stickers[x.id] || 0, b = el("button", "stk" + (n ? "" : " none"));
    b.innerHTML = n ? `<span class="art">${stickerArt(x.id)}</span><span class="sn rl">${R(x.name)}</span>${n > 1 ? `<i>×${n}</i>` : ""}` : `<span class="art"><span class="emo">?</span></span><span class="sn">???</span>`;
    b.addEventListener("click", () => { if (!n){ toast("まだ もっていない シールです"); return; }
      modal(`<span class="art big">${stickerArt(x.id)}</span><h3 class="rl">${R(x.name)}</h3><p class="rl">${R(x.note)}</p><p class="ref rl">📖 ${R(x.ref)}</p><button class="btn sub" data-close>とじる</button>`); });
    g.appendChild(b);
  });
}
/* 紙ふぶき */
function confetti(n){
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cv = $("#fx"); if (!cv) return; const c = cv.getContext("2d"), W = cv.width = innerWidth, H = cv.height = innerHeight, cols = ["#ffd34d","#ef6f61","#4a8fe8","#2faa74","#b05fd8","#fff"];
  const ps = Array.from({ length:n || 50 }, () => ({ x:W/2 + (Math.random()-.5)*W*.5, y:H*.35, vx:(Math.random()-.5)*9, vy:-Math.random()*10-3, r:Math.random()*6+4, c:pick(cols), a:Math.random()*6, s:Math.random() < .3 }));
  cv.hidden = false; const t0 = performance.now();
  (function step(t){ const k = (t - t0)/1600; c.clearRect(0,0,W,H);
    ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .32; p.a += .2; c.save(); c.translate(p.x,p.y); c.rotate(p.a); c.globalAlpha = Math.max(0, 1-k); c.fillStyle = p.c;
      if (p.s){ c.beginPath(); for (let i=0;i<10;i++){ const rr = i%2 ? p.r*.45 : p.r, an = i*Math.PI/5; c.lineTo(Math.cos(an)*rr, Math.sin(an)*rr); } c.fill(); } else c.fillRect(-p.r/2,-p.r/3,p.r,p.r*.66); c.restore(); });
    if (k < 1) requestAnimationFrame(step); else { c.clearRect(0,0,W,H); cv.hidden = true; } })(t0);
}
function levelCardHTML(){
  const lv = core.level(), r = currentRank(), next = RANKS.find(x => progress.totalCorrect < x.n);
  return `<div class="lvbadge"><span><small>なかよし</small><b>${lv.lv}</b></span></div>
    <div><div class="lvname rl">${R(lvRank(lv.lv))}</div>
    <div class="lvsub rl">${R(`つぎの レベルまで あと ${lv.need - lv.cur} XP`)}</div></div>
    <div class="meter" style="grid-column:2"><span style="width:${Math.round(lv.cur/lv.need*100)}%"></span></div>
    <div class="lvstats"><span class="pill rl">${r ? `${ART["rank_" + r.id] ? `<img class="rkimg" src="assets/${ART["rank_" + r.id]}" alt="">` : r.ico} <span>${R(r.name)}</span>` : `🌱 <span>${R("{称号|しょうごう}は これから")}</span>`}</span><span class="pill rl">📕 <span>${R(`スタンプ ${core.stamps()} / 66`)}</span></span><span class="pill rl">✅ <span>${R(`{累計|るいけい} ${progress.totalCorrect}{問|もん}`)}</span></span>${next ? `<span class="pill rl"><span>${R(`「${next.name}」まで あと${next.n - progress.totalCorrect}{問|もん}`)}</span></span>` : ""}</div>`;
}
function todayKey(){ return Core.dateKey(new Date()); }
function goHome(){
  document.body.classList.remove("kids");
  show("home"); fillArt();
  $("#lvCard").innerHTML = levelCardHTML();
  const d = core.daily(todayKey()), hr = new Date().getHours();
  const firstTime = !core.state.seen.hello && progress.plays === 0;
  let line = firstTime ? SAY.hello : (!d.done && progress.plays > 0 && Math.random() < 0.5 ? SAY.dailyTodo : sayOf(hr < 11 && hr >= 4 ? "morning" : hr < 18 ? "day" : "night"));
  cook("#cookHome", firstTime ? "greet" : pick(["greet","idle","read"]), line);
  if (firstTime){ core.state.seen.hello = 1; core.save(); }
  const ready = GR.filter(g => core.groupReady(g.id)).length;
  setR($("#mJourneySub"), core.stamps() ? `スタンプ ${core.stamps()} / 66` : `いま ${ready}つの{章|しょう}で あそべます`);
  setR($("#mDailySub"), d.done ? `✓ おわり(${d.streak}{日|にち}れんぞく)` : (d.streak ? `${d.streak}{日|にち}れんぞく{中|ちゅう}!` : "{毎日|まいにち} かわる5{問|もん}"));
  const md = $("#goDaily"), old = md.querySelector(".badge"); if (old) old.remove();
  if (!d.done) md.appendChild(el("span", "badge", "NEW"));
  setR($("#titlesBtn"), `🏅 {称号|しょうごう} ${progress.titles.length} / ${ALL_TITLES.length}`);
  const et = core.examTop(), eo = Core.EXAMS.find(e => !core.state.exam.passed[e.id]);
  setR($("#mExamSub"), et ? `${et.name} {合格|ごうかく}!` + (eo ? ` つぎは ${eo.name}` : "") : "10{級|きゅう}から ちょうせん");
  setR($("#mChalSub"), core.state.chal.best ? `さいこう ${core.state.chal.best}{問|もん}` : "3{回|かい} まちがえるまで");
  [["people","#mPeopleSub"],["places","#mPlacesSub"],["animals","#mAnimalsSub"],["words","#mWordsSub"]].forEach(([k, id]) => { const S = SETS[k], n = setGot(k).length; setR($(id), n ? S.got(n, S.list.length) : S.sub); });
  { const t = core.krisTop(), n = krisGot().length; setR($("#mKrisSub"), t || n ? `10だんの うち ${t}だん クリア(${n} / ${KRIS.length}{問|もん})` : "{全部|ぜんぶ}で 300{問|もん}。10だんの {階|かい}だんを のぼろう"); }
  renderMissions(); refreshChips();
  // 受け取れるミッションがあるときだけ、遊びのボタンより上に出す
  const mis = $("#missions"), modes = $("#home .modes");
  if (core.missions(todayKey()).some(x => x.done && !x.claimed)) modes.before(mis); else $("#lvCard").after(mis);
  setR($("#quickT"), d.done ? "{聖書|せいしょ}の{旅|たび}へ" : "すぐに あそぶ"); setR($("#quickS"), d.done ? "{今日|きょう}の5{問|もん}は おわったよ" : "{今日|きょう}の5{問|もん}・{時間|じかん}{制限|せいげん}なし");
  renderSeason();
  const m = missedAvailable().length; $("#reviewBtn").hidden = m === 0; setR($("#reviewBtn"), `🔁 {復習|ふくしゅう}(${m}{問|もん})`);
}
$("#goJourney").addEventListener("click", openJourney);
$("#goDaily").addEventListener("click", startDaily);
$("#quickBtn").addEventListener("click", () => core.daily(todayKey()).done ? openJourney() : startDaily());
$("#goFree").addEventListener("click", () => { show("start"); updateStart(); });
$("#goPeople").addEventListener("click", () => openSet("people"));
$("#goPlaces").addEventListener("click", () => openSet("places"));
$("#goAnimals").addEventListener("click", () => openSet("animals"));
$("#goKris").addEventListener("click", openKris);
$("#goWords").addEventListener("click", () => openSet("words"));
$("#goShelf").addEventListener("click", openShelf);
$("#goStickers").addEventListener("click", openStickers);
$("#goExam").addEventListener("click", openExams);
$("#goChal").addEventListener("click", startChallenge);
// アドベント〜公現日(11/25〜1/6)は、ホームにクリスマスクイズの入口を出す
/* きせつの問題:教会暦にあわせて ホームの上に 大きく出す */
const SEASONS = {
  xmas:      { cls:"xmas",  art:ART.season_xmas ? "season_xmas" : "st_star",  emoji:"🌟", title:"🎄 クリスマスクイズ", theme:"クリスマス", pool:() => questions.filter(q => q.xmas) },
  lent:      { cls:"lent",  bgm:"lent", art:"season_lent", emoji:"✝️", title:"✝️ {受難節|じゅなんせつ}(レント)クイズ", theme:"教会暦" },
  easter:    { cls:"easter",bgm:"easter", art:"season_easter",  emoji:"🌅", title:"🌅 イースタークイズ", theme:"教会暦" },
  pentecost: { cls:"pent",  bgm:"pent", art:"season_pent", emoji:"🔥", title:"🕊️ ペンテコステクイズ", theme:"教会暦" },
  koyomi:    { cls:"koyomi",art:"season_koyomi",  emoji:"📅", title:"📅 {教会暦|きょうかいれき}クイズ", theme:"教会暦" }
};
function seasonNow(){
  const s = Core.season(new Date()), cf = SEASONS[s.id], kinds = Core.SEASON_KOYOMI[s.id];
  const pool = cf.pool || (() => questions.filter(q => q.koyomi && (!kinds || kinds.includes(q.koyomi))));
  return { s, cf, pool };
}
function renderSeason(){
  const { s, cf, pool } = seasonNow(), b = $("#seasonBtn"); b.hidden = false;
  b.className = "season " + cf.cls; setR($("#seasonTitle"), cf.title);
  const a = $("#seasonArt"); a.innerHTML = artHTML(cf.art, cf.emoji);
  let line;
  if (s.id === "xmas"){ const now = new Date(), y = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear(), left = Math.round((new Date(y, 11, 25) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
    line = left > 0 ? `クリスマスまで あと${left}{日|にち}!` : left === 0 ? "メリークリスマス!" : "{公現日|こうげんび}(1/6)まで あそべます"; }
  else if (s.id === "lent") line = `イースターまで あと${s.toEaster}{日|にち}`;
  else if (s.id === "easter") line = s.toEaster === 0 ? "イースター おめでとう!" : "イエスさまの よみがえりを おぼえる きせつ";
  else if (s.id === "pentecost") line = s.toPentecost > 0 ? `ペンテコステまで あと${s.toPentecost}{日|にち}` : s.toPentecost === 0 ? "きょうは ペンテコステ!" : "{聖霊|せいれい}が {降|くだ}ったことを おぼえる きせつ";
  else line = s.next ? `${s.next.name}まで あと${s.nextIn}{日|にち}` : "{教会|きょうかい}の 1{年|ねん}を {学|まな}ぼう";
  const list = pool(), got = list.filter(q => progress.correctIds.includes(q.id)).length;
  $("#seasonSub").innerHTML = `<b>${R(line)}</b>${R(`${list.length}{問|もん}のうち ${got}{問|もん} {正解|せいかい}`)}`;
}
$("#seasonBtn").addEventListener("click", () => { const { cf, pool } = seasonNow(); startGame(pool(), { kind:"free", level:"mix", theme:cf.theme, mode:"calm", label:cf.title, seasonPool:pool, bgm:cf.bgm }); });
$("#titlesBtn").addEventListener("click", () => { renderTitles(); show("titles"); });

/* ---------- 旅 ---------- */
let chapterNow = null;
function bgHTML(gid){ const k = "bg_" + gid; return ART[k] ? `<span class="bg" style="background-image:url(assets/${ART[k]})"></span>` : ""; }
function emblem(gid){ return `<span class="art">${artHTML("emblem_" + gid, GSTYLE[gid].emoji)}</span>`; }
function openJourney(){
  show("journey"); cook("#cookJourney", "read", SAY.journey);
  const box = $("#chapters"); box.innerHTML = "";
  GR.forEach((g, i) => {
    const books = core.groupBooks(g.id), ready = core.groupReady(g.id), done = books.filter(b => (core.state.stages[b.name]||0) >= 1).length;
    const b = el("button", "chap" + (ready ? "" : " locked")); b.style.setProperty("--g", GSTYLE[g.id].g);
    b.innerHTML = `${bgHTML(g.id)}${emblem(g.id)}<span><span class="no">${R(`{第|だい}${i+1}{章|しょう}・${g.cat === "旧約" ? "{旧約|きゅうやく}" : "{新約|しんやく}"}`)}</span><span class="cn rl">${R(g.name)}</span><span class="cs rl">${R(g.sub)}</span></span>
      <span class="cp">${ready ? `<b>${done}/${books.length}</b>スタンプ` : "じゅんび<br>" + R("{中|ちゅう}")}</span>`;
    b.addEventListener("click", () => { if (ready) openChapter(g.id); else toast("この{章|しょう}は じゅんび{中|ちゅう}。もうすぐ ひらくよ!"); });
    box.appendChild(b);
  });
  const fa = $("#finaleAgain"), done = allGatesCleared(); fa.hidden = !done;
  if (done && !core.state.seen.finale) setTimeout(() => { if (!$("#journey").hidden) showFinale(true); }, 700);
}
/* 9つの章の まとめの関門を ぜんぶ とっぱしたときの 大きな おいわい(/finale.js) */
function allGatesCleared(){ return GR.length > 0 && GR.every(g => (core.state.gates[g.id] || 0) > 0); }
function showFinale(first, then){
  if (!window.KFinale) return;
  if (first){ core.state.seen.finale = 1; saveProgress(); }
  const books = BK.filter(b => (core.state.stages[b.name] || 0) >= 1).length;
  const stars = BK.reduce((n, b) => n + (core.state.stages[b.name] || 0), 0) + GR.reduce((n, g) => n + (core.state.gates[g.id] || 0), 0);
  const snd = Snd.state(), prevBgm = snd.bgm;
  Snd.bgm(null);
  KFinale.show({
    badge:"ALL CLEAR",
    image: ART.cook_victory ? "assets/" + ART.cook_victory : ART.cook_cheer ? "assets/" + ART.cook_cheer : "", imageAlt:"よろこぶ クック",
    background:"assets/finale_bg.webp", medal:"/finale/medal.webp", music:"/finale/bgm_finale.mp3",
    title:"{聖書|せいしょ}の{旅|たび}、ぜんぶ クリア!",
    sub:"{創世記|そうせいき}から {黙示録|もくしろく}まで、66{巻|かん}の {旅|たび}を さいごまで やりとげたね!クックも {大|おお}よろこびだよ!",
    stats:[
      { label:"スタンプの {書|しょ}", value:books, max:BK.length },
      { label:"まとめの{関門|かんもん}", value:GR.filter(g => (core.state.gates[g.id] || 0) > 0).length, max:GR.length },
      { label:"あつめた ★", value:stars, max:(BK.length + GR.length) * 3 },
      { label:"なかよしレベル", value:core.level().lv }
    ],
    verse:"{神|かみ}さまの ことばは、わたしの {足|あし}もとを てらす ともしび、わたしの {歩|ある}く {道|みち}を てらす {光|ひかり}。これからも {聖書|せいしょ}を ひらいて、{神|かみ}さまと いっしょに {歩|ある}いていこう!",
    ref:"{詩篇|しへん}119{篇|へん}105{節|せつ}より",
    buttons:[{ label:"やったー!", primary:true }, { label:"66{巻|かん}の {本棚|ほんだな}を {見|み}る", onClick:() => openShelf() }],
    sound: snd.unlocked && !snd.muted && snd.vol > 0, volume: Math.max(.3, snd.vol),
    onClose:() => { if (Snd.state().bgm === null) Snd.bgm(prevBgm); if (then) then(); }
  });
  window.kTrack && kTrack("game/bible-quiz/finale");
}
function openChapter(gid){
  chapterNow = gid; show("chapter");
  const g = GR.find(x => x.id === gid), head = $("#chapterHead"); head.style.setProperty("--g", GSTYLE[gid].g);
  head.innerHTML = `${bgHTML(gid)}<h2 class="rl">${R(g.name)}</h2><p class="rl">${R(g.sub)}</p>`;
  const ol = $("#path"); ol.innerHTML = ""; let nowSet = false;
  core.groupBooks(gid).forEach(b => {
    const stars = core.state.stages[b.name] || 0, open = core.stageOpen(b.name), now = open && !stars && !nowSet; if (now) nowSet = true;
    const li = el("li"), n = el("button", "node" + (open ? "" : " locked") + (stars ? " cleared" : "") + (now ? " now" : ""));
    n.innerHTML = `${emblem(gid)}<span><span class="nn rl">${R(b.rname)}</span><span class="ns">${[1,2,3].map(i => i <= stars ? "<b>★</b>" : "★").join("")}</span>${open ? "" : `<span class="nt">${R("{前|まえ}の{書|しょ}を クリアすると ひらくよ")}</span>`}</span>`;
    n.addEventListener("click", () => { if (open) openIntro(b.name); else toast("{前|まえ}の{書|しょ}を クリアすると ひらくよ"); });
    li.appendChild(n); ol.appendChild(li);
  });
  const gs = core.state.gates[gid] || 0, gopen = core.gateOpen(gid), li = el("li"), n = el("button", "node gate" + (gopen ? "" : " locked") + (gopen && !gs && !nowSet ? " now" : ""));
  n.innerHTML = `<span class="art"><span class="emo">🚪</span></span><span><span class="nn rl">${R("まとめの{関門|かんもん}(10{問|もん})")}</span><span class="ns">${[1,2,3].map(i => i <= gs ? "<b>★</b>" : "★").join("")}</span>${gopen ? "" : `<span class="nt">${R("ぜんぶの{書|しょ}を クリアすると ひらくよ")}</span>`}</span>`;
  n.addEventListener("click", () => { if (gopen) startGate(gid); else toast("ぜんぶの{書|しょ}を クリアすると ひらくよ"); });
  li.appendChild(n); ol.appendChild(li);
  const cur = ol.querySelector(".now"); if (cur) setTimeout(() => cur.scrollIntoView({ block:"center", behavior:"smooth" }), 60);
}
$("#chapterBack").addEventListener("click", openJourney);
let introBook = null;
function openIntro(name){
  introBook = name; const b = bookByName(name), g = GR.find(x => x.id === b.group), ms = core.mastery(name), stars = core.state.stages[name] || 0;
  show("intro");
  const cv = $("#introCover"); cv.style.setProperty("--bc", GSTYLE[b.group].c); cv.innerHTML = emblem(b.group);
  setR($("#introName"), b.rname);
  setR($("#introMeta"), `${b.cat === "旧約" ? "{旧約|きゅうやく}{聖書|せいしょ}" : "{新約|しんやく}{聖書|せいしょ}"}・${g.name} / ${ms.done}/${ms.total}{問|もん} {正解|せいかい}${stars ? " / " + "★".repeat(stars) : ""}`);
  cook("#cookIntro", "read", b.intro);
  setR($("#introStart"), stars ? `もう{一度|いちど} ちょうせん(5{問|もん})` : `5{問|もん}に ちょうせん!`);
}
$("#introBack").addEventListener("click", () => openChapter(bookByName(introBook).group));
$("#introStart").addEventListener("click", () => startStage(introBook));
function startStage(name){ const list = core.pickStage(name); if (!list) return; startGame(list, { kind:"stage", book:name, label:bookByName(name).rname, keepOrder:true }); }
function startGate(gid){ const list = core.pickGate(gid); if (!list) return; const g = GR.find(x => x.id === gid); startGame(list, { kind:"gate", group:gid, label:`${g.name}・まとめの{関門|かんもん}` }); }
function startDaily(){ const key = todayKey(); startGame(core.pickDaily(key), { kind:"daily", key, label:"{今日|きょう}の5{問|もん}", keepOrder:true }); }

/* ---------- 本棚 ---------- */
function shortName(n){ if (window.KI18N && KI18N.lang === "en") return KI18N.tr(n).replace("Thessalonians", "Thess."); return n.replace("人への手紙","").replace("への手紙","").replace("の手紙","").replace("の福音書","").replace("ヨハネの黙示録","黙示録").replace("第一","Ⅰ").replace("第二","Ⅱ").replace("第三","Ⅲ"); }
function openShelf(){
  show("shelf");
  const tiers = BK.map(b => core.mastery(b.name).tier), gold = tiers.filter(t => t === 3).length;
  setR($("#shelfLead"), `{金|きん}メダル ${gold}{巻|かん} / スタンプ ${core.stamps()}{巻|かん}。{本|ほん}を おすと、くわしく {見|み}られます。`);
  const box = $("#shelves"); box.innerHTML = "";
  GR.forEach(g => {
    const grp = el("div", "shelfgrp"), books = core.groupBooks(g.id);
    grp.innerHTML = `<h3 class="rl">${GSTYLE[g.id].emoji} ${R(g.name)} <small>${books.length}${R("{巻|かん}")}</small></h3>`;
    const row = el("div", "shelfrow");
    books.forEach(b => {
      const ms = core.mastery(b.name), st = core.state.stages[b.name] || 0;
      const s = el("button", `spine t${ms.tier}` + (ms.done ? "" : " empty") + (st ? " stamp" : "")); s.style.setProperty("--sc", GSTYLE[g.id].c);
      s.textContent = shortName(b.name); s.setAttribute("aria-label", b.name);
      s.addEventListener("click", () => bookModal(b.name));
      row.appendChild(s);
    });
    grp.appendChild(row); box.appendChild(grp);
  });
}
const MEDAL = ["まだ メダルは ありません", "🥉 {銅|どう}メダル", "🥈 {銀|ぎん}メダル", "🥇 {金|きん}メダル"];
function bookModal(name){
  const b = bookByName(name), ms = core.mastery(name), st = core.state.stages[name] || 0, open = core.stageOpen(name), n = core.bookQs(name).length;
  const close = modal(`<div class="bookcover" style="--bc:${GSTYLE[b.group].c}">${emblem(b.group)}</div><h3 class="rl">${R(b.rname)}</h3>
    <p class="rl" style="text-align:left">${R(b.intro)}</p>
    <p class="medal rl">${R(MEDAL[ms.tier])} ・ ${R(`${ms.done} / ${ms.total}{問|もん} {正解|せいかい}`)}${st ? " ・ " + "★".repeat(st) : ""}</p>
    ${open ? `<button class="btn gold" id="mStage">${R("{旅|たび}の ステージへ(5{問|もん})")}</button>` : ""}
    ${n ? `<button class="btn" id="mBook">${R(`この{書|しょ}の クイズ(${Math.min(ROUND,n)}{問|もん})`)}</button>` : ""}
    <button class="btn sub" data-close>とじる</button>`);
  const a = $("#mStage"); if (a) a.addEventListener("click", () => { close(); openIntro(name); });
  const c = $("#mBook"); if (c) c.addEventListener("click", () => { close(); startGame(core.bookQs(name), { kind:"book", book:name, label:b.rname }); });
}

/* ---------- フリークイズの設定 ---------- */
let level="2", theme="all", cat="all", mode="timed", book="all";
function bookMode(){ return theme === "書簡" ? "nt" : (cat === "旧約" ? "ot" : null); }
let bookModeNow = null;
function refreshBookField(){
  const bm = bookMode(); $("#bookField").hidden = !bm;
  if (bm === bookModeNow) return;
  bookModeNow = bm; book = "all"; if (!bm) return;
  const sel = $("#bookSel"); sel.innerHTML = "";
  const first = document.createElement("option"); first.value = "all";
  first.textContent = bm === "nt" ? "すべての手紙(てがみ)" : "旧約聖書(きゅうやくせいしょ)のすべての書(しょ)"; sel.appendChild(first);
  (bm === "nt" ? LETTERS : OT_BOOKS).forEach(n => { const o = document.createElement("option"); o.value = n; o.textContent = n + "(" + bookByName(n).yomi + ")"; sel.appendChild(o); });
  setR($("#bookLabel"), bm === "nt" ? "{手紙|てがみ}を{選|えら}ぶ" : "{旧約|きゅうやく}{聖書|せいしょ}の{書|しょ}を{選|えら}ぶ");
}
function pool(){
  if (book !== "all" && bookMode()) return questions.filter(q => q.book === book);
  return (["人物","地名","動物"].includes(theme) ? allQs() : questions).filter(q => (level === "mix" || String(q.level) === level) && (theme === "all" || (theme === "クリスマス" ? !!q.xmas : q.theme === theme)) && (cat === "all" || q.cat === cat || q.cat === "共通"));
}
function missedAvailable(){ return progress.missed.filter(id => allQs().some(q => q.id === id)); }
function updateStart(){
  const n = pool().length, sb = $("#startBtn"); sb.disabled = n === 0;
  setR(sb, n === 0 ? "この{組|く}み{合|あ}わせの{問題|もんだい}はまだありません" : `スタート(${Math.min(ROUND,n)}{問|もん})`);
  setR($("#statusLine"), progress.plays > 0 ? `これまでの{最高|さいこう}{記録|きろく}は${progress.best}{問|もん}{正解|せいかい}、${progress.plays}{回|かい}プレイしました。` : `{全|ぜん}${questions.length}{問|もん}からランダムに{出題|しゅつだい}します。`);
}
function bindSeg(id, attr, set){
  $(id).addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return;
    $(id).querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); set(b.dataset[attr]); updateStart(); });
}
bindSeg("#levelSeg", "level", v => level = v);
bindSeg("#themeSeg", "theme", v => { theme = v; refreshBookField(); });
$("#bookSel").addEventListener("change", e => { book = e.target.value; updateStart(); });
bindSeg("#catSeg", "cat", v => { cat = v; refreshBookField(); });
bindSeg("#modeSeg", "mode", v => mode = v);
$("#startBtn").addEventListener("click", () => startGame(pool(), { kind:"free", level, theme, mode, label:"フリークイズ" }));
$("#reviewBtn").addEventListener("click", () => startGame(reviewPool(), { kind:"review", label:"{復習|ふくしゅう}" }));
function reviewPool(){ const ids = new Set(missedAvailable()); return allQs().filter(q => ids.has(q.id)); }

/* ---------- テーマの問題(人物200・地名と土地200・動物100・ことば200) ---------- */
let setNow = "people", pLevel = "1", pCat = "all";
function setGot(k){ return SETS[k].list.filter(q => progress.correctIds.includes(q.id)); }
function setPool(k, l, c){ return SETS[k].list.filter(q => (l === "mix" || String(q.level) === l) && (c === "all" || q.cat === c)); }
// まだ正解していない問題を先に出す。10問にとどかないときは、正解したものからも足す
function startSet(k, l, c){
  const p = shuffle(setPool(k, l, c)), has = q => progress.correctIds.includes(q.id);
  startGame(shuffle(p.filter(q => !has(q)).concat(p.filter(has)).slice(0, ROUND)), { kind:"set", set:k, level:l, cat:c, label:SETS[k].label });
}
function setCard(q){
  const body = q.hints ? `<ul class="phints rl">${q.hints.map(h => `<li>${R(h)}</li>`).join("")}</ul>` : `<p class="rl pq">${R(q.q)}</p><p class="rl pa">${R(`こたえ:${q.answer}`)}</p>`;
  modal(`<h3 class="rl">${R(q.card || q.answer)}</h3>${body}<p class="rl" style="text-align:left">${R(q.note)}</p>${q.ref ? `<p class="ref rl">📖 ${R(q.ref)}</p>` : ""}<button class="btn gold" data-close>とじる</button>`);
}
// 「出題範囲」のボタン。テーマを替えたら、そのテーマの分け方に作り直して「すべて」にもどす
function catSeg(k){
  const cs = SETS[k].cats || [["旧約","{旧約|きゅうやく}"],["新約","{新約|しんやく}"]], g = $("#pCatSeg"); pCat = "all"; g.innerHTML = ""; g.classList.toggle("five", cs.length > 2);
  [["all","すべて"], ...cs].forEach(([c, name], i) => { const b = el("button", "", R(name)); b.dataset.cat = c; b.setAttribute("aria-pressed", String(i === 0)); g.appendChild(b); });
}
function openSet(k){
  if (k !== setNow) catSeg(k);
  setNow = k; const S = SETS[k], all = S.list.length, n = setGot(k).length;
  show("people"); document.body.classList.remove("kids");
  setR($("#pTitle"), S.title); setR($("#pGridTitle"), S.grid);
  cook("#cookPeople", n >= all ? "win" : "read", n >= all ? S.all(all) : S.say);
  updateSet(); setR($("#pLead"), S.lead(n, all));
  const g = $("#pGrid"); g.innerHTML = ""; g.className = "set-" + k;
  (S.cats || CATS2).forEach(([c, name]) => {
    g.appendChild(el("h4", "rl", R(name))); const row = el("div", "plist");
    S.list.filter(q => q.cat === c).forEach(q => {
      const ok = progress.correctIds.includes(q.id), b = el("button", "pl1 rl" + (ok ? " got" : ""), ok ? R(q.card || q.answer) : "?"); b.disabled = !ok; if (!ok) b.setAttribute("aria-label", S.none);
      if (ok) b.addEventListener("click", () => setCard(q));
      row.appendChild(b);
    }); g.appendChild(row);
  });
}
function updateSet(){ const n = setPool(setNow, pLevel, pCat).length; setR($("#pStart"), `スタート(${Math.min(ROUND, n)}{問|もん})`); }
[["#pLevelSeg","level",v => pLevel = v],["#pCatSeg","cat",v => pCat = v]].forEach(([id, a, set]) => $(id).addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return;
  $(id).querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); set(b.dataset[a]); updateSet(); }));
$("#pStart").addEventListener("click", () => startSet(setNow, pLevel, pCat));

/* ---------- キリスト教クイズ(300問・10だん) ---------- */
const KR_NAMES = ["はじめての キリスト{教|きょう}","{教会|きょうかい}って どんな ところ?","しるしと {教会|きょうかい}の たてもの","{行事|ぎょうじ}と くらしの {中|なか}の キリスト{教|きょう}","{聖書|せいしょ}という {本|ほん}","キリスト{教|きょう}が {信|しん}じていること","{教会|きょうかい}の {歴史|れきし}:はじまりから {中世|ちゅうせい}","{宗教改革|しゅうきょうかいかく}と {世界|せかい}への {宣教|せんきょう}","{日本|にほん}の キリスト{教|きょう}","{博士|はかせ}に ちょうせん"];
const KR_RANK = [["{初級|しょきゅう}", 1, 3, "r1"], ["{中級|ちゅうきゅう}", 4, 7, "r2"], ["{上級|じょうきゅう}", 8, 10, "r3"]];
const krisGot = n => KRIS.filter(q => (!n || q.step === n) && progress.correctIds.includes(q.id));
const krStars = n => `<span class="krs" aria-hidden="true">${[1,2,3].map(i => `<i class="${(core.state.kris.stars[n]||0) >= i ? "on" : ""}">★</i>`).join("")}</span>`;
function openKris(){
  show("kris"); document.body.classList.remove("kids"); const top = core.krisTop();
  cook("#cookKris", top >= 10 ? "win" : top ? "happy" : "read", top >= 10 ? "10だん ぜんぶ クリア!すばらしい!まだの {問題|もんだい}も あつめてみよう。" : top ? `いまは ${top}だんまで クリア。つぎは ${top + 1}だんだよ!` : "{教会|きょうかい}の ことから、{世界|せかい}の {歴史|れきし}まで。1だんから じゅんばんに のぼって いこう!");
  const box = $("#krSteps"); box.innerHTML = "";
  KR_RANK.forEach(([name, a, b, cls]) => {
    const w = el("div", "krg " + cls, `<h3 class="rl">${R(name)}</h3>`);
    for (let n = a; n <= b; n++){
      const open = core.krisOpen(n), got = krisGot(n).length, clear = core.state.kris.stars[n] >= 1;
      const c = el("button", "krb" + (open ? "" : " locked") + (clear ? " clear" : open ? " next" : ""), `<span class="krn">${n}</span><span class="krt"><b class="rl">${R(KR_NAMES[n-1])}</b><span class="krm">${open ? krStars(n) + `<small class="rl">${R(`${got} / 30{問|もん}`)}</small>` : `<small>🔒</small>`}</span></span>`);
      c.addEventListener("click", () => open ? krisInfo(n) : toast("{下|した}の だんを クリアすると ひらくよ")); w.appendChild(c);
    }
    box.appendChild(w);
  });
}
function krisInfo(n){
  const got = krisGot(n);
  modal(`<p class="krd rl">${R(`${n}だん`)}</p><h3 class="rl">${R(KR_NAMES[n-1])}</h3>${krStars(n)}
    <button class="btn gold" id="krGo">${R("スタート(10{問|もん})")}</button>
    <details class="krlist"><summary class="rl">${R("おぼえた {問題|もんだい}")} <b>${R(`${got.length} / 30{問|もん}`)}</b></summary>${got.length ? got.map(q => `<div class="rl"><p>${R(q.q)}</p><p class="kra">${R(`こたえ:${q.answer}`)}</p><p class="krnote">${R(q.note)}${q.ref ? ` <span>📖 ${R(q.ref)}</span>` : ""}</p></div>`).join("") : `<p class="rl">${R("まだ ありません。{正解|せいかい}した {問題|もんだい}が、ここに ならびます。")}</p>`}</details>
    <button class="btn sub" data-close>とじる</button>`);
  $("#krGo").addEventListener("click", () => { $("#modal").hidden = true; startKris(n); });
}
function startKris(n){ startGame(core.pickKris(KRIS, n), { kind:"kris", step:n, keepOrder:true, label:KR_NAMES[n-1] }); }

/* ---------- クイズ ---------- */
let lives = 3, chalUsed = new Set();
let ctx = null, deck=[], idx=0, score=0, streak=0, maxStreak=0, timerId=null, deadline=0, locked=false, results=[], kids=false, hintsLeft=0, xpRun=0, lvStart=1, quitArmed=false;
function startGame(list, c){
  window.kTrack&&kTrack('game/bible-quiz/start');
  ctx = c; kids = (c.kind === "free" || c.kind === "set") && c.level === "1";
  document.body.classList.toggle("kids", kids);
  const n = c.kind === "stage" || c.kind === "daily" || c.kind === "exam" || c.kind === "chal" ? list.length : Math.min(ROUND, list.length);
  deck = (c.keepOrder ? list.slice(0, n) : shuffle(list).slice(0, n)).map(q => ({ ...q, opts: shuffle([q.answer, ...(q.wrong||[])]), right: q.answer }));
  idx=0; score=0; streak=0; maxStreak=0; results=[]; xpRun=0; lvStart = core.level().lv; hintsLeft = c.hints != null ? c.hints : core.hintsPerPlay(); quitArmed = false; lives = Core.CHAL_LIVES; chalUsed = new Set(deck.map(q => q.id));
  if (c.kind === "free" && c.mode === "timed") c.sec = TIME / 1000;
  document.body.classList.toggle("chal", c.kind === "chal"); renderLives();
  setR($("#playLabel"), c.label || ""); setR($("#quitBtn"), "やめる");
  show("play"); render();
}
const timed = () => !!(ctx && ctx.sec > 0);
function renderLives(){ const l = $("#lives"), on = ctx && ctx.kind === "chal"; l.hidden = !on; if (on) l.innerHTML = Array.from({ length:Core.CHAL_LIVES }, (_, i) => `<i class="${i < lives ? "" : "lost"}">❤️</i>`).join(""); }
function scoreText(){ return kids ? `${score}もん せいかい` : `${score}{問|もん}{正解|せいかい}`; }
function renderDots(){ const d = $("#dots"); d.hidden = ctx.kind === "chal" || deck.length > 15; if (d.hidden) return; d.innerHTML = deck.map((_, i) => `<i class="${i < results.length ? (results[i].ok ? "ok" : "ng") : i === idx ? "cur" : ""}"></i>`).join(""); }
function hintButton(){ return `<br><button class="hintbtn" id="hintBtn" ${hintsLeft > 0 ? "" : "disabled"}>💡 ${R(`ヒント(のこり${hintsLeft}{回|かい})`)}</button>`; }
function render(){
  const q = deck[idx]; locked = false;
  if (ctx.kind === "chal") ctx.sec = core.challengeSec(idx);
  setR($("#count"), kids ? `だい${idx+1}もん` : ctx.kind === "chal" ? `{第|だい}${idx+1}{問|もん}` : `{第|だい}${idx+1}{問|もん} / ${deck.length}`);
  setR($("#score"), scoreText()); $("#question").innerHTML = qHTML(q); $("#question").classList.toggle("who", !!q.hints); renderDots();
  const box = $("#choices"); box.innerHTML = "";
  q.opts.forEach((t,i) => {
    const b = el("button", "choice"); b.dataset.i = i; b.style.setProperty("--c", `var(--c${i+1})`);
    b.innerHTML = `<span class="mark" aria-hidden="true">${SHAPES[i]}</span><span class="txt">${R(t)}</span>`;
    b.addEventListener("click", () => answer(i, b)); box.appendChild(b);
  });
  renderPlayXp();
  $("#feedback").hidden = true; $("#cookPlay").hidden = false;
  cook("#cookPlay", "think", sayOf(q.level === 3 ? "askHard" : "ask"), hintButton());
  bindHint();
  $("#timer").hidden = !timed(); clearInterval(timerId);
  if (timed()) startTimer();
}
function renderPlayXp(){
  const lv = core.level(), b = $("#playXp"); if (!b) return;
  b.innerHTML = `<span class="pl">Lv ${lv.lv}</span><span class="meter"><span style="width:${Math.round(lv.cur/lv.need*100)}%"></span></span><span class="combo${streak >= 2 ? " on" : ""}">🔥${streak}</span>`;
}
function bindHint(){
  const h = $("#hintBtn"); if (!h) return;
  h.addEventListener("click", () => {
    if (locked || hintsLeft <= 0) return; hintsLeft--; Snd.se("hint");
    const q = deck[idx], gone = core.fiftyFifty({ wrong: q.opts.filter(o => o !== q.right) });
    document.querySelectorAll(".choice").forEach(b => { if (gone.includes(q.opts[Number(b.dataset.i)])){ b.disabled = true; b.classList.add("gone"); } });
    cook("#cookPlay", "wow", SAY.hint);
  });
}
let secNow = 20;   // 3つのヒントを読む問題は、時間を2倍にする
function startTimer(){ secNow = ctx.sec * (deck[idx].hints ? 2 : 1); deadline = performance.now() + secNow * 1000; tick(); timerId = setInterval(tick, 100); }
let lastSec = 99;
function tick(){
  const left = Math.max(0, deadline - performance.now());
  $("#bar").style.transform = `scaleX(${left/(secNow*1000)})`;
  const s = Math.ceil(left/1000); $("#sec").textContent = s; if (s <= 5 && s !== lastSec && s > 0) Snd.se("tick"); lastSec = s;
  $("#timer").classList.toggle("hurry", left < 5000);
  if (left <= 0) answer(-1, null);
}
function answer(i, btn){
  if (locked) return;
  locked = true; clearInterval(timerId);
  const q = deck[idx], ok = i >= 0 && q.opts[i] === q.right;
  if (ok){ score++; streak++; maxStreak = Math.max(maxStreak, streak); } else streak = 0;
  if (!ok && ctx.kind === "chal"){ lives--; renderLives(); const l = $("#lives i.lost"); if (l) l.classList.add("pop"); }
  const aw = core.award(q, ok, streak); xpRun += aw.xp;
  if (ok){ const k = todayKey(); core.track(k, "correct", 1); core.track(k, "streak", streak); if (q.level === 3) core.track(k, "hard", 1); if (aw.first) core.track(k, "first", 1); }
  renderPlayXp(); if (ok && streak >= 5 && streak % 5 === 0) confetti(24);
  results.push({ q, ok }); renderDots();
  Snd.se(ok ? (streak >= 3 ? "combo" : "ok") : "ng");
  document.querySelectorAll(".choice").forEach(b => {
    b.disabled = true; const t = q.opts[Number(b.dataset.i)];
    if (t === q.right) b.classList.add("right"); else if (b === btn) b.classList.add("wrong"); else b.classList.add("dim");
  });
  const fb = $("#feedback"); fb.className = "win feedback " + (ok ? "ok" : "ng"); fb.hidden = false;
  const xp = aw.xp ? `<span class="xp">+${aw.xp} XP</span>` : "";
  if (kids) $("#verdict").innerHTML = R(ok ? (streak >= 3 ? `せいかい!${streak}もん れんぞく` : "せいかい!") : (i < 0 ? "じかんぎれ" : "ざんねん")) + xp;
  else $("#verdict").innerHTML = R(ok ? (streak >= 3 ? `{正解|せいかい}!${streak}{問|もん}{連続|れんぞく}` : "{正解|せいかい}!") : (i < 0 ? "{時間|じかん}{切|ぎ}れ" : "ざんねん")) + xp;
  setR($("#note"), ok ? (q.note || "") : `${kids ? "こたえ" : "{正解|せいかい}"}は「${q.right}」。${q.note || ""}`);
  setR($("#ref"), q.ref ? `📖 ${q.ref}` : ""); $("#ref").hidden = !q.ref;
  setR($("#score"), scoreText());
  cook("#cookPlay", ok ? (streak >= 3 ? "wow" : "happy") : "sad",
    ok ? (streak >= 3 ? `${streak}{問|もん} れんぞく!{耳|みみ}が ぴょんぴょん はねちゃう!` : aw.first && Math.random() < 0.4 ? SAY.first : sayOf("ok")) : (i < 0 ? SAY.timeup : sayOf("ng")));
  const last = ctx.kind === "chal" ? (lives <= 0 || idx + 1 >= Core.CHAL_MAX) : idx+1 >= deck.length;
  setR($("#next"), kids ? (last ? "けっかを みる" : "つぎの もんだい") : (last ? "{結果|けっか}を{見|み}る" : "{次|つぎ}の{問題|もんだい}へ"));
  $("#next").focus({ preventScroll:true });
  fb.scrollIntoView({ behavior:"smooth", block:"nearest" });
}
$("#next").addEventListener("click", () => {
  if (ctx.kind === "chal"){
    if (lives <= 0 || idx + 1 >= Core.CHAL_MAX) return finish();
    const q = core.pickChallenge(idx + 1, chalUsed); if (!q) return finish();
    chalUsed.add(q.id); deck.push({ ...q, opts: shuffle([q.answer, ...(q.wrong||[])]), right: q.answer });
  }
  idx++; if (idx < deck.length) render(); else finish();
});
$("#quitBtn").addEventListener("click", () => {
  if (!quitArmed){ quitArmed = true; setR($("#quitBtn"), "もう{一度|いちど} おすと やめます"); setTimeout(() => { quitArmed = false; setR($("#quitBtn"), "やめる"); }, 2500); return; }
  clearInterval(timerId); core.save(); goHome();
});

/* ---------- けっか ---------- */
function finish(){
  window.kTrack&&kTrack('game/bible-quiz/end');
  const total = deck.length, c = ctx, free = c.kind === "free", reviewing = c.kind === "review";
  const prevBest = progress.best, lvBefore = core.level(); examResult = null; chalResult = null;
  const missed = new Set(progress.missed); results.forEach(x => x.ok ? missed.delete(x.q.id) : missed.add(x.q.id));
  const cids = new Set(progress.correctIds); results.forEach(x => { if (x.ok) cids.add(x.q.id); });
  const flags = new Set(progress.flags);
  if (maxStreak >= 5) flags.add("streak5");
  if (maxStreak >= 10) flags.add("streak10");
  const perfect = score === total && total >= 5;
  if (perfect && free){
    if (c.level !== "mix") flags.add("perfect" + c.level); else flags.add("perfect_mix");
    if (c.theme !== "all" && THEME_KEY[c.theme]) flags.add("perfect_" + THEME_KEY[c.theme]);
    if (c.mode === "timed") flags.add("perfect_timed");
  }
  if (reviewing && missed.size === 0 && score === total) flags.add("reviewDone");
  const hr = new Date().getHours(); if (hr >= 5 && hr < 8) flags.add("dawn");
  const dkey = dt => `${dt.getFullYear()}-${dt.getMonth()+1}-${dt.getDate()}`;
  const today = dkey(new Date()), yest = dkey(new Date(Date.now() - 864e5));
  const dayStreak = progress.lastDay === today ? progress.dayStreak : (progress.lastDay === yest ? progress.dayStreak + 1 : 1);
  Object.assign(progress, { best: free ? Math.max(prevBest, score) : prevBest, missed:[...missed], plays: progress.plays + 1, totalCorrect: progress.totalCorrect + score,
    correctIds:[...cids], flags:[...flags], calmPlays: progress.calmPlays + (free && c.mode === "calm" ? 1 : 0), reviewCorrect: progress.reviewCorrect + (reviewing ? score : 0), lastDay: today, dayStreak });

  // モードごとの ごほうび
  let finaleNow = false, krisFirst = false; const afterFinale = [];
  let stars = null, cleared = true, bonus = 0, stampBook = null, title = "けっか", cookPose = "happy", cookLine = sayOf("free"), nextStep = null;
  if (c.kind === "stage"){
    const r = core.setStage(c.book, score); stars = r.stars; cleared = stars > 0; title = cleared ? "ステージ クリア!" : "もう すこし!";
    if (cleared){ bonus = Core.XP.stage; if (r.firstClear) stampBook = c.book; }
    cookPose = stars === 3 ? "win" : cleared ? "happy" : "sad"; cookLine = stars === 3 ? SAY.stage3 : cleared ? SAY.stageClear : SAY.stageFail;
    const list = core.groupBooks(bookByName(c.book).group), nb = list[list.indexOf(bookByName(c.book)) + 1];
    if (cleared && nb && core.stageOpen(nb.name)) nextStep = { label:`つぎの{書|しょ}へ:${nb.rname}`, go:() => openIntro(nb.name) };
    else if (cleared && !nb && core.gateOpen(bookByName(c.book).group)) nextStep = { label:"まとめの{関門|かんもん}へ", go:() => openChapter(bookByName(c.book).group) };
  } else if (c.kind === "gate"){
    const r = core.setGate(c.group, score); stars = r.stars; cleared = stars > 0; title = cleared ? "{関門|かんもん} とっぱ!" : "もう すこし!";
    if (cleared) bonus = Core.XP.gate; cookPose = cleared ? "win" : "sad"; cookLine = cleared ? SAY.gateClear : SAY.stageFail;
    if (cleared && allGatesCleared() && !core.state.seen.finale) finaleNow = true;
  } else if (c.kind === "daily"){
    const r = core.finishDaily(c.key, score); title = "{今日|きょう}の5{問|もん}"; if (r.counted) bonus = Core.XP.daily;
    cookPose = "rest"; cookLine = SAY.dailyDone + (r.streak >= 2 ? ` ${r.streak}{日|にち} れんぞくだよ!` : "");
  } else if (c.kind === "exam"){
    const e = c.exam, r = core.setExam(e.id, score, todayKey()); cleared = r.passed; title = cleared ? `${e.name} {合格|ごうかく}!` : "{不合格|ふごうかく}…";
    examResult = { e, ...r }; if (r.first){ bonus = 40 + 10 * Core.EXAMS.indexOf(e); flags.add("exam_" + e.id); progress.flags = [...flags]; }
    cookPose = cleared ? "win" : "sad"; cookLine = cleared ? "{合格|ごうかく} おめでとう!{合格証|ごうかくしょう}を うけとってね!" : `あと すこし!${r.need}{問|もん}{正解|せいかい}で {合格|ごうかく}だよ。また ちょうせんしよう!`;
    const nx = Core.EXAMS[Core.EXAMS.indexOf(e) + 1];
    if (cleared) nextStep = { label:"{合格証|ごうかくしょう}を {見|み}る", go:() => showCert(e.id) };
    else if (nx && core.examOpen(nx.id)) nextStep = null;
  } else if (c.kind === "chal"){
    const r = core.setChallenge(score); chalResult = r; title = "れんぞくチャレンジ";
    if (r.newBest && score >= 3) bonus = Math.min(60, score * 2);
    [10,20,30,50].forEach(m => { if (score >= m) flags.add("chal" + m); }); progress.flags = [...flags];
    cookPose = r.newBest ? "win" : score >= 5 ? "happy" : "sad";
    cookLine = r.newBest && r.prev ? `{自己|じこ}ベスト {更新|こうしん}!${score}{問|もん}も {正解|せいかい}したよ!` : score >= 10 ? "すごい しゅうちゅう{力|りょく}!" : "つぎは もっと とおくまで いけるよ!";
  } else if (reviewing) title = "{復習|ふくしゅう}";
  else if (c.kind === "kris"){
    const r = core.setKris(c.step, score); stars = r.stars; cleared = stars > 0; title = cleared ? `${c.step}だん クリア!` : "もう すこし!";
    if (r.firstClear) bonus = Core.XP.stage; krisFirst = r.firstClear && [3,7,10].includes(c.step);
    cookPose = stars === 3 ? "win" : cleared ? "happy" : "sad";
    cookLine = !cleared ? "あと すこし!{解説|かいせつ}を {読|よ}んだら、もう{一度|いちど} のぼってみよう。" : !r.firstClear ? "クリア おめでとう!まだの {問題|もんだい}にも ちょうせんしてね。" : c.step === 10 ? "10だん ぜんぶ のぼりきったね!すばらしい!" : "つぎの だんが ひらいたよ!この ちょうしで のぼろう!";
    if (cleared && c.step < 10) nextStep = { label:`つぎの だんへ:${c.step + 1}だん`, go:() => startKris(c.step + 1) };
  }
  else if (c.kind === "book") title = bookByName(c.book).rname;
  else if (c.kind === "set"){ const S = SETS[c.set], n = setGot(c.set).length, all = S.list.length; title = S.title; cookPose = score >= total * .6 ? "win" : "happy"; cookLine = n >= all ? S.all(all) : S.end(n, all - n); nextStep = { label:S.see, go:() => openSet(c.set) }; }
  if (bonus){ core.bonus(bonus); xpRun += bonus; }
  { const k = todayKey(); core.track(k, "play", 1); if (perfect) core.track(k, "perfect", 1);
    if (c.kind === "stage" && cleared) core.track(k, "stage", 1); if (c.kind === "daily") core.track(k, "daily", 1);
    if (c.kind === "exam") core.track(k, "exam", 1); if (c.kind === "chal") core.track(k, "chal", score); }
  // シール:レベルが上がるごとに1まい、関門をはじめて突破で1まい、今日の5問が3日つづくごとに1まい
  const gotStickers = []; const lvNow = core.level().lv;
  for (let i = lvStart; i < lvNow; i++){ const g = core.grantSticker(); if (g) gotStickers.push(g); }
  if (c.kind === "gate" && cleared && core.state.gates[c.group] && !core.state.seen["gate_" + c.group]){ core.state.seen["gate_" + c.group] = 1; const g = core.grantSticker(); if (g) gotStickers.push(g); }
  if (c.kind === "daily" && bonus && core.state.daily.streak % 3 === 0){ const g = core.grantSticker(); if (g) gotStickers.push(g); }
  if (c.kind === "exam" && examResult.first){ const g = core.grantSticker(); if (g) gotStickers.push(g); }
  if (krisFirst){ const g = core.grantSticker(); if (g) gotStickers.push(g); }
  if (c.kind === "chal") [10,20,30].forEach(m => { if (score >= m && !core.state.seen["chal_" + m]){ core.state.seen["chal_" + m] = 1; const g = core.grantSticker(); if (g) gotStickers.push(g); } });
  const misDone = core.missions(todayKey()).filter(x => x.done && !x.claimed).length;
  const got = checkTitles(); saveProgress();
  const lvAfter = core.level();

  show("result");
  setR($("#resultTitle"), title);
  const s3 = $("#stars3"); s3.hidden = stars === null; s3.querySelectorAll("i").forEach((x, i) => x.classList.toggle("on", stars !== null && i < stars));
  $("#finalScore").textContent = score; $("#finalTotal").textContent = c.kind === "chal" ? "もん" : `/ ${total}`;
  const r = c.kind === "chal" ? Math.min(1, score / 15) : score / total;
  setR($("#resultMsg"), kids
    ? (r === 1 ? "ぜんもん せいかい!すごい!" : r >= .7 ? "よく できました!" : r >= .4 ? "がんばったね!" : "せいしょを よんで、また ちょうせんしよう")
    : (r === 1 ? "{全問|ぜんもん}{正解|せいかい}です。すばらしい!" : r >= .7 ? "お{見事|みごと}!よく{学|まな}んでいますね" : r >= .4 ? "なかなかの{好成績|こうせいせき}です" : "{聖書|せいしょ}を{読|よ}んで、また{挑戦|ちょうせん}してみましょう"));
  let sub = maxStreak >= 2 ? `{最大|さいだい}${maxStreak}{問|もん}{連続|れんぞく}で{正解|せいかい}しました。` : "";
  if (free && score > prevBest && progress.plays > 1) sub += " {最高|さいこう}{記録|きろく}を{更新|こうしん}しました!";
  if (reviewing && missed.size === 0) sub += " {復習|ふくしゅう}が{全部|ぜんぶ}{終|お}わりました。";
  if (c.kind === "exam") sub = examResult.passed ? `${examResult.need}{問|もん}{正解|せいかい}で {合格|ごうかく}です。` + (examResult.first ? " {合格証|ごうかくしょう}と シールを もらいました!" : "") : `${examResult.need}{問|もん}{正解|せいかい}で {合格|ごうかく}です。`;
  if (c.kind === "chal") sub = chalResult.newBest && chalResult.prev ? `{自己|じこ}ベストを {更新|こうしん}しました!(まえは ${chalResult.prev}{問|もん})` : `{自己|じこ}ベストは ${chalResult.best}{問|もん}です。`;
  if ((c.kind === "stage" || c.kind === "gate") && !cleared) sub = c.kind === "stage" ? `${Core.STAGE_PASS}{問|もん}{正解|せいかい}で クリアです。` : `${Core.GATE_PASS}{問|もん}{正解|せいかい}で とっぱです。`;
  if (c.kind === "kris" && !cleared) sub = `${Core.GATE_PASS}{問|もん}{正解|せいかい}で クリアです。`;
  setR($("#resultSub"), sub.trim());
  const sg = $("#stampGet"); sg.hidden = !stampBook;
  if (stampBook){ const b = bookByName(stampBook); sg.innerHTML = `${emblem(b.group)}<span class="rl">${R(`${b.rname} の スタンプを ゲット!`)}</span>`; setTimeout(() => Snd.se("stamp"), 700); }
  $("#xpGain").innerHTML = `<div class="row"><span class="rl">${R(`なかよしレベル ${lvAfter.lv}`)}</span><span>+${xpRun} XP${bonus ? R(`(ボーナス +${bonus})`) : ""}</span></div><div class="meter"><span id="xpBar" style="width:${lvAfter.lv > lvBefore.lv ? 0 : Math.round(Math.max(0, lvAfter.cur - xpRun)/lvAfter.need*100)}%"></span></div>`;
  setTimeout(() => { const b = $("#xpBar"); if (b) b.style.width = Math.round(lvAfter.cur/lvAfter.need*100) + "%"; }, 350);
  cook("#cookResult", cookPose, cookLine);
  const nt = $("#newTitleItems"); nt.innerHTML = "";
  got.forEach(t => { const li = el("li", "", R(`${t.ico} ${t.name}`) + "<small>" + R(t.desc) + "</small>"); nt.appendChild(li); });
  $("#newTitles").hidden = got.length === 0;
  const wrong = results.filter(x => !x.ok), list = $("#readItems"); list.innerHTML = "";
  wrong.forEach(x => { const li = el("li", "", `<span class="rq">${x.q.hints ? R(x.q.hints.join("。") + "。") : R(x.q.q)}</span><span class="ra">${R("{正解|せいかい}:")}<span>${R(x.q.answer)}</span>${x.q.ref ? `<span>${R(`(${x.q.ref})`)}</span>` : ""}</span>`); list.appendChild(li); });
  $("#readlist").hidden = wrong.length === 0;
  const ns = $("#nextStepBtn"); ns.hidden = !nextStep; if (nextStep){ setR(ns, nextStep.label); ns.onclick = nextStep.go; }
  setR($("#againBtn"), c.kind === "daily" ? "{本棚|ほんだな}を {見|み}る" : "もう{一度|いちど} あそぶ");
  setR($("#homeBtn"), c.kind === "stage" || c.kind === "gate" ? "{旅|たび}の{地図|ちず}へ" : c.kind === "exam" ? "{検定|けんてい}の {一覧|いちらん}へ" : c.kind === "kris" ? "{階|かい}だんの {一覧|いちらん}へ" : "ホームへ");
  if (c.kind === "exam") setR($("#againBtn"), examResult.passed ? "つぎの {級|きゅう}へ" : "もう{一度|いちど} うける");
  Snd.se(cleared && r >= .6 ? "clear" : "fail");
  if (stars) setTimeout(() => Snd.se("star"), 500);
  if (cleared && r >= .6) confetti(stars === 3 || r === 1 ? 90 : 45);
  const later = (fn, ms) => finaleNow ? afterFinale.push(fn) : setTimeout(fn, ms);   // ぜんぶクリアの演出があるときは、とじてから出す
  if (c.kind === "exam" && examResult.first && !(lvAfter.lv > lvStart) && !gotStickers.length) later(() => showCert(c.exam.id), 1500);
  pendingStickers = gotStickers.slice(lvAfter.lv > lvStart ? lvAfter.lv - lvStart : 0);
  if (lvAfter.lv > lvStart) later(() => levelUp(lvAfter.lv, lvStart, gotStickers.slice(0, lvAfter.lv - lvStart)), 1300);
  else if (gotStickers.length) later(() => stickerGet(gotStickers, c.kind === "gate" ? "{関門|かんもん}を とっぱ!" : c.kind === "kris" ? "{階|かい}だんを のぼったよ!" : "{今日|きょう}の5{問|もん}が つづいているよ!"), 1300);
  if (misDone) setTimeout(() => toast(`📋 ミッション ${misDone}つ たっせい!ホームで うけとろう`), 2600);
  boardAfterGame();
  if (finaleNow) setTimeout(() => { const q = afterFinale.splice(0); showFinale(true, () => q.forEach((fn, i) => setTimeout(fn, 400 + i * 200))); }, 900);
}
function levelUp(lv, from, stickers){
  Snd.se("levelup"); confetti(110);
  const newRank = from != null && lvRank(lv) !== lvRank(from), nx = nextRank(lv);
  const perk = lv === 5 ? "ヒントが 1{回|かい}の クイズで 2{回|かい} つかえるように なったよ!" : newRank ? "{新|あたら}しい なかよしランクに なったよ!" : nx ? `Lv ${nx[0]}で「${nx[1]}」に なれるよ。` : "これからも いっしょに {学|まな}ぼうね!";
  const st = (stickers || []).map(g => { const x = STK.find(y => y.id === g.id); return `<div class="stget"><span class="art big">${stickerArt(g.id)}</span><b class="rl">${R(x.name)}</b>${g.isNew ? "<i>NEW</i>" : ""}</div>`; }).join("");
  modal(`<div class="rays"><div class="art big">${artHTML(ART.cook_cheer ? "cook_cheer" : ART.cook_victory ? "cook_victory" : "cook_wave", "🐰")}</div></div>
    <p class="lvup">LEVEL UP!</p><h3 class="rl">${R(`なかよしレベル ${lv}`)}</h3><p class="rankname rl">${R(lvRank(lv))}</p><p class="rl">${R(perk)}</p>
    ${st ? `<p class="rl" style="font-weight:800;margin-top:10px">${R("ごほうびの シール")}</p>${st}` : ""}<button class="btn gold" data-close>やったー!</button>`,
    () => { const rest = pendingStickers; pendingStickers = []; if (rest.length) setTimeout(() => stickerGet(rest, "もう 1まい!"), 250); });
}
$("#againBtn").addEventListener("click", () => {
  const c = ctx;
  if (c.kind === "stage") startStage(c.book);
  else if (c.kind === "gate") startGate(c.group);
  else if (c.kind === "daily") openShelf();
  else if (c.kind === "exam"){ const nx = Core.EXAMS[Core.EXAMS.indexOf(c.exam) + 1]; startExam(examResult && examResult.passed && nx ? nx.id : c.exam.id); }
  else if (c.kind === "chal") startChallenge();
  else if (c.kind === "kris") startKris(c.step);
  else if (c.kind === "review"){ const p = reviewPool(); if (p.length) startGame(p, c); else goHome(); }
  else if (c.kind === "set") startSet(c.set, c.level, c.cat);
  else if (c.kind === "book") startGame(core.bookQs(c.book), c);
  else if (c.seasonPool) startGame(c.seasonPool(), c);
  else startGame(pool(), c);
});
$("#finaleAgain").addEventListener("click", () => showFinale(false));
if (/[?&]finale\b/.test(location.search)) setTimeout(() => showFinale(false), 500);   // おためし:URLに ?finale で演出だけ見られる
$("#homeBtn").addEventListener("click", () => { const c = ctx; if (c.kind === "stage") openChapter(bookByName(c.book).group); else if (c.kind === "gate") openChapter(c.group); else if (c.kind === "exam") openExams(); else if (c.kind === "kris") openKris(); else goHome(); });
let examResult = null, chalResult = null;

/* ---------- 聖書知識検定 ---------- */
function medalHTML(i){ const k = "medal_" + String(i + 1).padStart(2, "0"); return artHTML(k, "🏅"); }
function openExams(){
  show("exams"); document.body.classList.remove("kids");
  const top = core.examTop();
  cook("#cookExam", top ? "happy" : "read", top ? `いまは ${top.name}。つぎの {級|きゅう}にも ちょうせんしよう!` : "{聖書|せいしょ}{知識|ちしき}{検定|けんてい}へ ようこそ!まずは 10{級|きゅう}から。{合格|ごうかく}すると {合格証|ごうかくしょう}が もらえるよ。");
  const g = $("#exGrid"); g.innerHTML = ""; let nextMarked = false;
  Core.EXAMS.forEach((e, i) => {
    const open = core.examOpen(e.id), passed = !!core.state.exam.passed[e.id], isNext = open && !passed && !nextMarked; if (isNext) nextMarked = true;
    const b = el("button", "exc" + (passed ? " passed" : open ? "" : " locked") + (isNext ? " next" : ""));
    b.innerHTML = `<span class="md">${medalHTML(i)}</span><span class="en rl">${R(e.name)}</span><span class="es rl">${R(passed ? "{合格|ごうかく}" : open ? `${e.n}{問|もん}` : "🔒")}</span>`;
    b.addEventListener("click", () => open ? examInfo(e.id) : toast("{下|した}の{級|きゅう}に {合格|ごうかく}すると ひらくよ"));
    g.appendChild(b);
  });
  fillArt();
}
function examDesc(e){
  const parts = [];
  parts.push(e.levels.length === 1 ? ["","かんたん","ふつう","むずかしい"][e.levels[0]] : e.levels.map(l => ["","かんたん","ふつう","むずかしい"][l]).join("と"));
  if (e.cat) parts.push(e.cat === "旧約" ? "{旧約|きゅうやく}{聖書|せいしょ}" : "{新約|しんやく}{聖書|せいしょ}");
  if (e.groups) parts.push("{手紙|てがみ}(パウロと{公同|こうどう}{書簡|しょかん})");
  if (e.spread) parts.push("66{巻|かん}ぜんぶから");
  return parts.join("・");
}
function examInfo(id){
  const e = Core.EXAMS.find(x => x.id === id), i = Core.EXAMS.indexOf(e), passed = core.state.exam.passed[id], best = core.state.exam.best[id];
  modal(`<div class="art big">${medalHTML(i)}</div><h3 class="rl">${R(`{聖書|せいしょ}{知識|ちしき}{検定|けんてい} ${e.name}`)}</h3>
    <ul class="exinfo"><li><span class="rl">${R("{問題|もんだい}")}</span><span class="rl">${R(examDesc(e))}</span></li>
    <li><span class="rl">${R("{問題|もんだい}の{数|かず}")}</span><span class="rl">${R(`${e.n}{問|もん}`)}</span></li>
    <li><span class="rl">${R("{合格|ごうかく}ライン")}</span><span class="rl">${R(`${e.pass}{問|もん} {正解|せいかい}`)}</span></li>
    <li><span class="rl">${R("{時間|じかん}")}</span><span class="rl">${R(e.sec ? `1{問|もん} ${e.sec}{秒|びょう}` : "なし(ゆっくり)")}</span></li>
    <li><span class="rl">${R("ヒント")}</span><span class="rl">${R(e.hints ? `${e.hints}{回|かい}` : "なし")}</span></li>
    ${best != null ? `<li><span class="rl">${R("じぶんの さいこう")}</span><span class="rl">${R(`${best}{問|もん}`)}</span></li>` : ""}</ul>
    <button class="btn gold" id="exGo">${R(passed ? "もう{一度|いちど} うける" : "うける")}</button>
    ${passed ? `<button class="btn sub" id="exCert">${R("{合格証|ごうかくしょう}を {見|み}る")}</button>` : ""}<button class="btn sub" data-close>とじる</button>`);
  $("#exGo").addEventListener("click", () => { $("#modal").hidden = true; startExam(id); });
  const cb = $("#exCert"); if (cb) cb.addEventListener("click", () => { $("#modal").hidden = true; showCert(id); });
}
function startExam(id){
  const e = Core.EXAMS.find(x => x.id === id), list = core.pickExam(id);
  if (!list) return toast("{問題|もんだい}が たりません");
  startGame(list, { kind:"exam", exam:e, sec:e.sec, hints:e.hints, keepOrder:true, label:`🎓 ${e.name}` });
}
/* 合格証(canvas に かいて、画像として ほぞんできる) */
const CERT_KEY = "bible-quiz-cert-name";
function rubyText(c, str, x, y, size, align){
  const parts = [];
  if (window.KI18N && KI18N.lang === "en"){ parts.push({ t:KI18N.tr(String(str).replace(/\{([^|}]+)\|([^}]+)\}/g, "$1")) }); size = Math.min(size, size * 1040 / Math.max(1, (c.font = `bold ${size}px sans-serif`, c.measureText(parts[0].t).width))); }
  else String(str).replace(/\{([^|}]+)\|([^}]+)\}|([^{]+)/g, (m, k, yomi, plain) => { parts.push(plain ? { t:plain } : { t:k, r:yomi }); return m; });
  c.font = `bold ${size}px "Hiragino Maru Gothic ProN","Rounded Mplus 1c","Noto Sans JP",sans-serif`;
  const w = parts.reduce((a, p) => a + c.measureText(p.t).width, 0); let px = align === "center" ? x - w / 2 : x;
  c.textAlign = "left"; c.textBaseline = "alphabetic";
  parts.forEach(p => { const pw = c.measureText(p.t).width; c.fillText(p.t, px, y);
    if (p.r){ c.save(); c.font = `bold ${Math.round(size * .42)}px "Hiragino Maru Gothic ProN","Noto Sans JP",sans-serif`; c.textAlign = "center"; c.fillText(p.r, px + pw / 2, y - size * .95); c.restore(); }
    px += pw; });
}
function loadImg(src){ return new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; }); }
async function drawCert(id, name){
  const e = Core.EXAMS.find(x => x.id === id), i = Core.EXAMS.indexOf(e), p = core.state.exam.passed[id] || {};
  const cv = document.createElement("canvas"), W = cv.width = 1400, H = cv.height = 1022, c = cv.getContext("2d");
  const fr = ART.cert_frame ? await loadImg("assets/" + ART.cert_frame) : null;
  if (fr) c.drawImage(fr, 0, 0, W, H); else { c.fillStyle = "#fff8e2"; c.fillRect(0, 0, W, H); c.strokeStyle = "#c8962c"; c.lineWidth = 24; c.strokeRect(30, 30, W - 60, H - 60); }
  c.fillStyle = "#5a3a0a";
  rubyText(c, "{合格証|ごうかくしょう}", W / 2, 318, 84, "center");
  rubyText(c, `{聖書|せいしょ}{知識|ちしき}{検定|けんてい} ${e.name}`, W / 2, 432, 56, "center");
  c.fillStyle = "#2b1d05"; rubyText(c, (name || "なまえ") + " さん", W / 2, 540, 64, "center");
  c.fillStyle = "#5a3a0a";
  rubyText(c, "あなたは {聖書|せいしょ}を よく{学|まな}び、", W / 2, 628, 38, "center");
  rubyText(c, `${p.n || e.n}{問|もん}{中|ちゅう} ${p.s || e.pass}{問|もん} {正解|せいかい}して {合格|ごうかく}しました。`, W / 2, 698, 38, "center");
  const d = String(p.d || todayKey()).split("-");
  rubyText(c, `${d[0]}{年|ねん}${Number(d[1])}{月|がつ}${Number(d[2])}{日|にち}`, W / 2, 772, 32, "center");
  rubyText(c, "コイノニア {聖書|せいしょ}クイズ {案内役|あんないやく} クック", W / 2, 832, 28, "center");
  const md = ART["medal_" + String(i + 1).padStart(2, "0")], mi = md ? await loadImg("assets/" + md) : null;
  if (mi){ const s = 190, h = s * mi.height / mi.width; c.drawImage(mi, W - 360, H - 140 - h, s, h); }
  const ck = ART.cook_cheer || ART.cook_victory || ART.cook_wave, ci = ck ? await loadImg("assets/" + ck) : null;
  if (ci){ const s = 200, h = s * ci.height / ci.width; c.drawImage(ci, 170, H - 120 - h, s, h); }
  c.font = `bold 22px sans-serif`; c.textAlign = "center"; c.fillStyle = "#8a6a2a"; c.fillText("コイノニア 聖書クイズ", W / 2, H - 70);
  return cv;
}
async function showCert(id){
  if (!core.state.exam.passed[id]) return;
  const name = store.getItem(CERT_KEY) || getNick();
  modal(`<h3 class="rl">${R("🎓 {合格証|ごうかくしょう}")}</h3><div class="cert"><img id="certImg" alt="合格証"></div>
    <label class="rl" style="display:block;margin-top:8px;font-weight:800">${R("{合格証|ごうかくしょう}に のせる なまえ(ニックネーム)")}</label>
    <input id="certName" maxlength="12" value="" placeholder="ニックネーム" class="nick">
    <p class="muted rl" style="font-size:.8rem">${R("{本名|ほんみょう}を{入|い}れても、この{画面|がめん}と ほぞんした{画像|がぞう}にしか のりません。")}</p>
    <button class="btn gold" id="certSave">${R("{画像|がぞう}を ほぞんする")}</button><button class="btn sub" data-close>とじる</button>`);
  const inp = $("#certName"); inp.value = name;
  let cv = null;
  const redraw = async () => { cv = await drawCert(id, inp.value.trim()); const img = $("#certImg"); if (img) img.src = cv.toDataURL("image/jpeg", .9); };
  let t = null; inp.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { store.setItem(CERT_KEY, inp.value.trim().slice(0, 12)); redraw(); }, 300); });
  $("#certSave").addEventListener("click", () => { if (!cv) return; const a = document.createElement("a"); a.href = cv.toDataURL("image/png"); a.download = `bible-quiz-${id}.png`; document.body.appendChild(a); a.click(); a.remove(); Snd.se("stamp"); });
  await redraw();
}

/* ---------- れんぞくチャレンジ ---------- */
function startChallenge(){
  const q = core.pickChallenge(0, new Set()); if (!q) return;
  startGame([q], { kind:"chal", sec:core.challengeSec(0), hints:1, keepOrder:true, label:"チャレンジ" });
  cook("#cookPlay", "think", "3{回|かい} まちがえたら おしまい。どこまで いけるかな?", hintButton()); bindHint();
}

/* ---------- みんなのランキング(コイノニアのサイトで動きます) ---------- */
const BAPI = "/api/bible-scores", NICK_KEY = "bible-quiz-nick", DEV_KEY = "bible-quiz-device";
let boardOn = false, myPid = "";
function deviceId(){ let id = store.getItem(DEV_KEY) || ""; if (!id){ id = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()); store.setItem(DEV_KEY, id); } return id; }
async function pidOf(id){ const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(id)); return [...new Uint8Array(h)].slice(0, 6).map(b => b.toString(16).padStart(2, "0")).join(""); }
function getNick(){ return store.getItem(NICK_KEY) || ""; }
function rankOf(total){ let r = null; RANKS.forEach(x => { if (total >= x.n) r = x; }); return r; }
async function boardPost(){
  const name = getNick(); if (!boardOn || !name) return null;
  const r = await fetch(BAPI, { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify({ id: deviceId(), name, total: progress.totalCorrect }) });
  if (!r.ok) throw new Error("post"); return r.json();
}
async function renderBoard(){
  const nick = getNick(); $("#bNick").value = nick;
  setR($("#bSave"), nick ? "{変更|へんこう}する" : "{参加|さんか}する");
  setR($("#boardLead"), "これまでに{正解|せいかい}した{問題|もんだい}の{合計|ごうけい}(るいけい{正解数|せいかいすう})で きそいます。");
  setR($("#bHint"), nick ? `「${nick}」で{参加|さんか}しています。クイズを{終|お}えるたびに{記録|きろく}が{更新|こうしん}されます。` : "ニックネームを{決|き}めると{参加|さんか}できます。{本名|ほんみょう}は{入|い}れないでください。");
  const ul = $("#bList"); ul.innerHTML = "<li>" + R("{読|よ}み{込|こ}み{中|ちゅう}…") + "</li>";
  try {
    const r = await fetch(BAPI, { cache:"no-store" }); if (!r.ok) throw 0;
    const rows = await r.json();
    if (!rows.length){ ul.innerHTML = "<li>" + R("まだ{記録|きろく}がありません。{最初|さいしょ}の1{人|にん}になろう!") + "</li>"; return; }
    ul.innerHTML = "";
    rows.slice(0, 30).forEach((x, i) => {
      const rk = rankOf(x.total), li = el("li", x.pid === myPid ? "me" : "");
      li.innerHTML = `<span class="bn">${i+1}</span><span class="bt">${esc(x.name)}<small>${rk ? R(rk.ico + " " + rk.name) : ""}</small></span><span class="bs">${x.total}${R("{問|もん}")}</span>`;
      ul.appendChild(li);
    });
  } catch(e){ ul.innerHTML = "<li>" + R("いまは ランキングに つながりません") + "</li>"; }
}
$("#boardBtn").addEventListener("click", () => { show("board"); renderBoard(); });
$("#bSave").addEventListener("click", async () => {
  const nk = $("#bNick").value.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 12);
  if (!nk){ setR($("#bHint"), "ニックネームを{入|い}れてください。"); $("#bNick").focus(); return; }
  store.setItem(NICK_KEY, nk); $("#bSave").disabled = true;
  try { await boardPost(); } catch(e){ setR($("#bHint"), "{登録|とうろく}できませんでした。すこし{待|ま}ってから もう{一度|いちど}ためしてください。"); $("#bSave").disabled = false; return; }
  $("#bSave").disabled = false; renderBoard();
});
async function boardAfterGame(){
  const m = $("#boardMsg"); m.hidden = true; if (!boardOn) return;
  if (!getNick()){ m.hidden = false; setR(m, "🏆 ニックネームを{決|き}めると、みんなのランキングに{参加|さんか}できます(ホームから)"); return; }
  try { const res = await boardPost(); if (res && res.rank > 0){ m.hidden = false; setR(m, `🏆 みんなのランキング ${res.rank}{位|い}(るいけい ${progress.totalCorrect}{問|もん})`); } } catch(e){}
}
(async function initBoard(){
  if (!/^https?:$/.test(location.protocol) || /claude\.ai|claudeusercontent/.test(location.hostname)) return;
  try { const r = await fetch(BAPI, { cache:"no-store" }); if (!r.ok) return; const j = await r.json(); if (!Array.isArray(j)) return; } catch(e){ return; }
  boardOn = true; $("#boardBtn").hidden = false;
  try { myPid = await pidOf(deviceId()); } catch(e){}
})();

/* ---------- ふたりで はやおし(1台のスマホで2人対戦) ---------- */
// スマホを まんなかに置き、向かい合って遊ぶ。上の半分は180度回して出す。先に正しい答えを押したほうに1点。
// まちがえると、その問題は おやすみ。記録(XP・称号・旅・まちがえた問題)には何も書かない(2人で遊ぶので、1人の記録にしない)。
const DUEL = { level:"1", goal:5, deck:[], i:0, sc:[0,0], out:[false,false], open:false, t:0, tick:0, end:0, quit:false };
const DUEL_SEC = 15, DUEL_MAX = 30, DUEL_Q = 46, DUEL_A = 12;   // 1問の秒数、問題の上限、問題文と答えの長さの上限(半分の画面に入る長さ)
const plainLen = s => String(s).replace(/\{([^{}|]+)\|([^{}]+)\}/g, "$1").length;
const duelEn = s => window.KI18N && KI18N.tr && document.documentElement.lang === "en" ? String(KI18N.tr(String(s).replace(/\{([^{}|]+)\|([^{}]+)\}/g, "$1"))).length : 0;   // 英語のときは、訳した長さでも選ぶ
function duelFits(q){ const o = [q.answer, ...(q.wrong||[])]; return plainLen(q.q) <= DUEL_Q && o.every(x => plainLen(x) <= DUEL_A) && duelEn(q.q) <= 100 && o.every(x => duelEn(x) <= 32); }
function duelPool(lv){ return questions.filter(q => !q.hints && (lv === "mix" || String(q.level) === lv) && duelFits(q)); }
const dHalf = p => $("#dP" + (p + 1));
function duelSeg(id, attr, set){ $(id).addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; $(id).querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); set(b.dataset[attr]); Snd.se("tap"); }); }
duelSeg("#duelLevelSeg", "level", v => DUEL.level = v);
duelSeg("#duelGoalSeg", "goal", v => DUEL.goal = Number(v));
$("#goDuel").addEventListener("click", () => {
  show("duelSetup");
  cook("#cookDuel", "think", "スマホを まんなかに おいて、むかいあって すわってね。さきに {正|ただ}しい こたえを おした ほうに 1{点|てん}。まちがえると、その {問題|もんだい}は おやすみだよ。");
});
$("#duelStart").addEventListener("click", duelBegin);
$("#duelAgain").addEventListener("click", duelBegin);
$("#duelHome").addEventListener("click", () => { duelStop(); goHome(); });
$("#duelQuit").addEventListener("click", () => {
  if (!DUEL.quit){ DUEL.quit = true; setR($("#duelQuit"), "もう{一度|いちど} おすと やめます"); setTimeout(() => { DUEL.quit = false; setR($("#duelQuit"), "やめる"); }, 2500); return; }
  duelStop(); goHome();
});
function duelStop(){ clearTimeout(DUEL.t); clearInterval(DUEL.tick); DUEL.open = false; }
function duelBegin(){
  duelStop();
  DUEL.deck = shuffle(duelPool(DUEL.level)).slice(0, DUEL_MAX).map(q => ({ ...q, opts: shuffle([q.answer, ...(q.wrong||[])]), right: q.answer }));
  DUEL.i = 0; DUEL.sc = [0,0]; DUEL.quit = false;
  [0,1].forEach(p => { dHalf(p).className = "dhalf " + (p ? "dtop" : "dbot");
    dHalf(p).innerHTML = `<div class="dbar"><span class="dname">${R(p ? "🔵 あお" : "🔴 あか")}</span><span class="dscore" data-sc></span></div><div class="dq"><span data-q></span><div class="dmsg" data-msg hidden></div></div><div class="dch" data-ch></div>`; });
  setR($("#duelQuit"), "やめる"); $("#duelQuit").hidden = false; $("#duelNo").hidden = false; $("#duelTime").hidden = false; $("#duelEnd").hidden = true;
  window.kTrack && kTrack("game/bible-quiz/start", "mode:duel");
  show("duel"); duelScores(); duelNext();
}
function duelScores(){ [0,1].forEach(p => { dHalf(p).querySelector("[data-sc]").innerHTML = Array.from({ length:DUEL.goal }, (_, k) => `<i class="${k < DUEL.sc[p] ? "on" : ""}"></i>`).join(""); }); }
function duelNext(){
  duelStop();
  const q = DUEL.deck[DUEL.i]; DUEL.out = [false,false];
  setR($("#duelNo"), `{第|だい}${DUEL.i+1}{問|もん}`); $("#duelBar").style.transform = "scaleX(1)";
  [0,1].forEach(p => { const h = dHalf(p); h.classList.remove("rest","dwin","dfin"); h.querySelector("[data-msg]").hidden = true; setR(h.querySelector("[data-q]"), "よーい…"); h.querySelector("[data-ch]").innerHTML = ""; });
  // 問題と答えは、2人に同時に出す
  DUEL.t = setTimeout(() => {
    [0,1].forEach(p => { const h = dHalf(p), box = h.querySelector("[data-ch]"); h.querySelector("[data-q]").innerHTML = R(q.q);
      q.opts.forEach((t, k) => {
        const b = el("button", "", `<span class="mark" aria-hidden="true">${SHAPES[k]}</span><span class="txt">${R(t)}</span>`); b.type = "button"; b.dataset.i = k; b.style.setProperty("--c", `var(--c${k+1})`);
        b.addEventListener("pointerdown", e => { e.preventDefault(); duelAnswer(p, k); });
        b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " "){ e.preventDefault(); duelAnswer(p, k); } });
        box.appendChild(b);
      }); });
    DUEL.open = true; DUEL.end = performance.now() + DUEL_SEC * 1000; Snd.se("hint");
    DUEL.tick = setInterval(() => { const left = Math.max(0, DUEL.end - performance.now()); $("#duelBar").style.transform = `scaleX(${left / (DUEL_SEC * 1000)})`; if (left <= 0) duelReveal(-1); }, 100);
  }, 1100);
}
function duelAnswer(p, k){
  if (!DUEL.open || DUEL.out[p]) return;
  const q = DUEL.deck[DUEL.i], h = dHalf(p);
  if (q.opts[k] === q.right){ DUEL.sc[p]++; Snd.se("ok"); return duelReveal(p); }
  DUEL.out[p] = true; Snd.se("ng"); h.classList.add("rest"); h.querySelectorAll("[data-ch] button")[k].classList.add("wrong");
  const m = h.querySelector("[data-msg]"); m.innerHTML = `<span>${R("ざんねん… この {問題|もんだい}は おやすみ")}</span>`; m.hidden = false;
  if (DUEL.out[0] && DUEL.out[1]) duelReveal(-1);
}
function duelReveal(winner){
  if (!DUEL.open) return;
  DUEL.open = false; clearInterval(DUEL.tick);
  const q = DUEL.deck[DUEL.i], both = DUEL.out[0] && DUEL.out[1];
  [0,1].forEach(p => { const h = dHalf(p);
    h.querySelectorAll("[data-ch] button").forEach(b => { if (q.opts[Number(b.dataset.i)] === q.right) b.classList.add("right"); else if (!b.classList.contains("wrong")) b.classList.add("dim"); });
    h.classList.remove("rest"); h.classList.toggle("dwin", winner === p);
    const m = h.querySelector("[data-msg]"); m.hidden = false;
    m.innerHTML = `<span>${R(winner === p ? "⭕ {正解|せいかい}!1{点|てん}" : winner >= 0 ? "あいてが さきに {正解|せいかい}" : both ? "ふたりとも おやすみ" : "{時間|じかん}{切|ぎ}れ")}</span>`; });
  duelScores();
  const over = Math.max(DUEL.sc[0], DUEL.sc[1]) >= DUEL.goal || DUEL.i + 1 >= DUEL.deck.length;
  DUEL.t = setTimeout(over ? duelFinish : () => { DUEL.i++; duelNext(); }, over ? 1500 : 2000);
}
function duelFinish(){
  duelStop();
  window.kTrack && kTrack("game/bible-quiz/end", "mode:duel");
  const w = DUEL.sc[0] === DUEL.sc[1] ? -1 : DUEL.sc[0] > DUEL.sc[1] ? 0 : 1;
  Snd.se("clear");
  [0,1].forEach(p => { const h = dHalf(p); h.classList.remove("rest"); h.classList.toggle("dwin", w === p); h.classList.add("dfin");
    h.querySelector("[data-ch]").innerHTML = "";
    const m = h.querySelector("[data-msg]"); m.hidden = false;
    m.innerHTML = `<span>${R(w < 0 ? "ひきわけ!" : w === p ? "🏆 かち!" : "おしい!")}<small>${R(`${DUEL.sc[p]}{点|てん} − ${DUEL.sc[1-p]}{点|てん}`)}</small></span>`; });
  $("#duelQuit").hidden = true; $("#duelNo").hidden = true; $("#duelTime").hidden = true; $("#duelEnd").hidden = false;
}

/* ---------- はじまり ---------- */
document.body.classList.toggle("hasbg", !!ART.bg_space);
applyRuby(); applySound(); checkTitles(); goHome();
})();
