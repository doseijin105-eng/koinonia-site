/* 聖書クイズの記録(XP・旅・今日の5問)と出題のしくみ。画面には触れません */
(function(root){
"use strict";
const JKEY = "bible-quiz-journey-v1";
const XP = { ok:10, first:5, streakStep:2, streakMax:10, stage:30, gate:60, daily:20 };
const STAGE_N = 5, STAGE_PASS = 3, STAGE_MIN = 5, GATE_N = 10, GATE_PASS = 7, DAILY_N = 5;

function dateKey(d){ const p = n => String(n).padStart(2,"0"); return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate()); }
function prevDay(key){ const [y,m,d] = key.split("-").map(Number); return dateKey(new Date(y, m-1, d-1)); }
function seeded(str){ let h = 2166136261; for (let i=0;i<str.length;i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return function(){ h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t>>>15), t|1); t ^= t + Math.imul(t ^ (t>>>7), t|61); return ((t ^ (t>>>14))>>>0)/4294967296; }; }
function shuffled(a, rng){ a = a.slice(); for (let i=a.length-1;i>0;i--){ const j = Math.floor(rng()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; }
function needFor(lv){ return 50*lv*(lv+1)/2; }           // レベル lv になるのに必要な累計XP
function levelOf(xp){ let lv = 1; while (xp >= needFor(lv)) lv++; const base = lv === 1 ? 0 : needFor(lv-1); return { lv, xp, cur: xp-base, need: needFor(lv)-base }; }

const MISSION_POOL = [
  { id:"correct5",  ev:"correct", n:5,  xp:15, easy:true }, { id:"play2", ev:"play", n:2, xp:15, easy:true }, { id:"streak3", ev:"streak", n:3, xp:15, easy:true, max:true },
  { id:"correct10", ev:"correct", n:10, xp:30 }, { id:"streak5", ev:"streak", n:5, xp:30, max:true }, { id:"stage1", ev:"stage", n:1, xp:30 }, { id:"stage2", ev:"stage", n:2, xp:45 },
  { id:"daily", ev:"daily", n:1, xp:20 }, { id:"exam1", ev:"exam", n:1, xp:30 }, { id:"chal8", ev:"chal", n:8, xp:30, max:true }, { id:"hard3", ev:"hard", n:3, xp:30 }, { id:"perfect", ev:"perfect", n:1, xp:40 }, { id:"first5", ev:"first", n:5, xp:30 }
];
// 聖書知識検定:下の級に合格すると次が開く。sec=1問の秒数(0は時間なし)、hints=ヒントの回数
const EXAMS = [
  { id:"g10", name:"10{級|きゅう}", n:10, pass:7,  sec:0,  hints:2, levels:[1] },
  { id:"g9",  name:"9{級|きゅう}",  n:10, pass:8,  sec:0,  hints:1, levels:[1,2] },
  { id:"g8",  name:"8{級|きゅう}",  n:10, pass:8,  sec:30, hints:1, levels:[2], cat:"旧約" },
  { id:"g7",  name:"7{級|きゅう}",  n:10, pass:8,  sec:30, hints:1, levels:[2], cat:"新約" },
  { id:"g6",  name:"6{級|きゅう}",  n:15, pass:12, sec:25, hints:1, levels:[2,3] },
  { id:"g5",  name:"5{級|きゅう}",  n:15, pass:12, sec:25, hints:1, levels:[2,3], groups:["paul","general"] },
  { id:"g4",  name:"4{級|きゅう}",  n:20, pass:16, sec:20, hints:0, levels:[2,3] },
  { id:"g3",  name:"3{級|きゅう}",  n:20, pass:16, sec:20, hints:0, levels:[3], cat:"旧約" },
  { id:"g2",  name:"2{級|きゅう}",  n:20, pass:17, sec:20, hints:0, levels:[3], cat:"新約" },
  { id:"g1",  name:"1{級|きゅう}",  n:25, pass:22, sec:15, hints:0, levels:[3] },
  { id:"sp",  name:"{特級|とっきゅう}", n:30, pass:27, sec:15, hints:0, levels:[2,3], spread:true },
  { id:"dr",  name:"{聖書|せいしょ}{博士|はかせ}", n:30, pass:29, sec:12, hints:0, levels:[3], spread:true }
];
const CHAL_LIVES = 3, CHAL_MAX = 100, KRIS_STEPS = 10;
// 教会暦:イースター(春分のあとの最初の満月の次の日曜日。グレゴリオ暦の計算)
function easter(y){
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mon = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, mon - 1, day);
}
const DAY = 864e5;
const dayOnly = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const daysBetween = (a, b) => Math.round((dayOnly(b) - dayOnly(a)) / DAY);
// アドベント第一主日:クリスマスの4つ前の日曜日
function adventStart(y){ const x = new Date(y, 11, 25), back = x.getDay() === 0 ? 7 : x.getDay(); return addDays(x, -back - 21); }
// いまの季節と、つぎの大切な日。xmas は 11/25〜1/6(アドベントの少し前から入口を出す)
function season(date){
  const t = dayOnly(date), y = t.getFullYear(), m = t.getMonth() + 1, dd = t.getDate();
  const E = easter(y), ash = addDays(E, -46), asc = addDays(E, 39), pent = addDays(E, 49);
  const marks = [ { id:"ash", name:"{灰|はい}の{水曜日|すいようび}", d:ash }, { id:"easter", name:"イースター", d:E }, { id:"ascension", name:"{昇天日|しょうてんび}", d:asc },
    { id:"pentecost", name:"ペンテコステ", d:pent }, { id:"advent", name:"アドベント", d:adventStart(y) }, { id:"christmas", name:"クリスマス", d:new Date(y, 11, 25) } ];
  const next = marks.concat([{ id:"ash", name:"{灰|はい}の{水曜日|すいようび}", d:addDays(easter(y + 1), -46) }]).filter(x => x.d > t)[0];
  let id = "koyomi";
  if ((m === 11 && dd >= 25) || m === 12 || (m === 1 && dd <= 6)) id = "xmas";
  else if (t >= ash && t < E) id = "lent";
  else if (t >= E && t < asc) id = "easter";
  else if (t >= asc && t <= addDays(pent, 7)) id = "pentecost";
  return { id, easter:E, ash, ascension:asc, pentecost:pent, next, nextIn: next ? daysBetween(t, next.d) : null, toEaster: daysBetween(t, E), toPentecost: daysBetween(t, pent) };
}
// 季節ごとに出す教会暦の問題(koyomi の種類)
const SEASON_KOYOMI = { xmas:["advent","epiphany"], lent:["lent","easter"], easter:["easter","lent","ascension"], pentecost:["ascension","pentecost"], koyomi:null };
function create(storage, questions, books, groups, legacy, stickerIds){
  stickerIds = stickerIds || [];
  // legacy: これまでの記録 { totalCorrect, correctIds, missed }(参照だけ。書きかえは画面側)
  legacy = legacy || { totalCorrect:0, correctIds:[], missed:[] };
  let st = { xp:null, stages:{}, gates:{}, daily:{ last:"", streak:0, best:0, count:0 }, seen:{}, sound:{ vol:0.6, mute:false }, stickers:{}, mission:{ key:"", prog:{}, claimed:[], bonus:false }, exam:{ passed:{}, best:{}, tries:{} }, chal:{ best:0, plays:0 }, kris:{ stars:{}, best:{} } };
  try { const s = storage && storage.getItem(JKEY); if (s){ const d = JSON.parse(s); if (d && typeof d === "object") st = Object.assign(st, d, { daily:Object.assign(st.daily, d.daily||{}), sound:Object.assign(st.sound, d.sound||{}), stickers:Object.assign({}, d.stickers||{}), mission:Object.assign(st.mission, d.mission||{}), exam:{ passed:Object.assign({}, (d.exam||{}).passed||{}), best:Object.assign({}, (d.exam||{}).best||{}), tries:Object.assign({}, (d.exam||{}).tries||{}) }, chal:Object.assign(st.chal, d.chal||{}), kris:{ stars:Object.assign({}, (d.kris||{}).stars||{}), best:Object.assign({}, (d.kris||{}).best||{}) } }); } } catch(e){}
  if (typeof st.xp !== "number") st.xp = (legacy.totalCorrect||0) * XP.ok;   // 前から遊んでいた人は、累計正解数から始める
  function save(){ try { storage && storage.setItem(JKEY, JSON.stringify(st)); } catch(e){} }
  const byBook = {}; questions.forEach(q => { if (q.book) (byBook[q.book] = byBook[q.book] || []).push(q); });
  const bookQs = name => byBook[name] || [];
  const correctSet = () => new Set(legacy.correctIds || []);

  function award(q, ok, streak){
    const before = levelOf(st.xp).lv; let xp = 0, first = false;
    if (ok){ xp = XP.ok; first = !correctSet().has(q.id); if (first) xp += XP.first; if (streak >= 3) xp += Math.min(XP.streakMax, (streak-2)*XP.streakStep); }
    st.xp += xp; return { xp, first, levelUp: levelOf(st.xp).lv > before };
  }
  function bonus(n){ const before = levelOf(st.xp).lv; st.xp += n; return { xp:n, levelUp: levelOf(st.xp).lv > before }; }
  function mastery(name){
    const list = bookQs(name), cs = correctSet(), done = list.filter(q => cs.has(q.id)).length, total = list.length;
    const r = total ? done/total : 0; return { done, total, tier: total && r >= 1 ? 3 : r >= 0.7 ? 2 : r >= 0.4 ? 1 : 0 };
  }
  const stageReady = name => bookQs(name).length >= STAGE_MIN;
  const groupBooks = gid => books.filter(b => b.group === gid);
  const groupReady = gid => groupBooks(gid).every(b => stageReady(b.name));
  function stageOpen(name){
    const b = books.find(x => x.name === name); if (!b || !stageReady(name)) return false;
    const list = groupBooks(b.group), i = list.indexOf(b); return i === 0 || (st.stages[list[i-1].name]||0) >= 1;
  }
  const gateOpen = gid => groupReady(gid) && groupBooks(gid).every(b => (st.stages[b.name]||0) >= 1);
  function setStage(name, correct){ const stars = correct >= 5 ? 3 : correct >= 4 ? 2 : correct >= STAGE_PASS ? 1 : 0; const firstClear = stars > 0 && !(st.stages[name] >= 1); if (stars > (st.stages[name]||0)) st.stages[name] = stars; return { stars, firstClear }; }
  function setGate(gid, correct){ const stars = correct >= 10 ? 3 : correct >= 9 ? 2 : correct >= GATE_PASS ? 1 : 0; const firstClear = stars > 0 && !(st.gates[gid] >= 1); if (stars > (st.gates[gid]||0)) st.gates[gid] = stars; return { stars, firstClear }; }

  // キリスト教クイズ:10だん。下のだんをクリア(10問中7問)すると次がひらく
  const krisOpen = n => n === 1 || (st.kris.stars[n - 1]||0) >= 1;
  const krisTop = () => { let n = 0; while (n < KRIS_STEPS && st.kris.stars[n + 1] >= 1) n++; return n; };
  function setKris(n, correct){ const stars = correct >= 10 ? 3 : correct >= 9 ? 2 : correct >= GATE_PASS ? 1 : 0, firstClear = stars > 0 && !(st.kris.stars[n] >= 1); if (stars > (st.kris.stars[n]||0)) st.kris.stars[n] = stars; st.kris.best[n] = Math.max(st.kris.best[n]||0, correct); return { stars, firstClear }; }
  // まだ正解していない問題を先に出し、10問にとどかないときは、正解したものからも足す
  function pickKris(list, n, rng){
    rng = rng || Math.random; const cs = correctSet(), miss = new Set(legacy.missed || []), p = shuffled(list.filter(q => q.step === n), rng), fresh = q => !cs.has(q.id) || miss.has(q.id);
    return shuffled(p.filter(fresh).concat(p.filter(q => !fresh(q))).slice(0, GATE_N), rng);
  }

  // まだ正解していない問題・まちがえた問題を先に、やさしい順に出す
  function pickStage(name, rng){
    const list = bookQs(name); if (list.length < STAGE_MIN) return null;
    rng = rng || Math.random; const cs = correctSet(), miss = new Set(legacy.missed || []);
    const fresh = shuffled(list.filter(q => !cs.has(q.id) || miss.has(q.id)), rng).sort((a,b) => a.level - b.level);
    const rest = shuffled(list.filter(q => cs.has(q.id) && !miss.has(q.id)), rng);
    return fresh.concat(rest).slice(0, STAGE_N).sort((a,b) => a.level - b.level);
  }
  function pickGate(gid, rng){
    rng = rng || Math.random; const names = new Set(groupBooks(gid).map(b => b.name));
    const list = questions.filter(q => names.has(q.book)); if (list.length < GATE_N) return null;
    return shuffled(list, rng).slice(0, GATE_N);
  }
  function pickDaily(key){
    const rng = seeded("daily-"+key), lv = n => shuffled(questions.filter(q => q.level === n), rng);
    const out = lv(1).slice(0,2).concat(lv(2).slice(0,2), lv(3).slice(0,1));
    return out.length === DAILY_N ? out : shuffled(questions, rng).slice(0, DAILY_N);
  }
  function fiftyFifty(q, rng){ return shuffled(q.wrong || [], rng || Math.random).slice(0, 2); }
  function daily(key){ const d = st.daily; return { done: d.last === key, streak: (d.last === key || d.last === prevDay(key)) ? d.streak : 0, best: d.best, count: d.count }; }
  function finishDaily(key, correct){
    const d = st.daily; if (d.last === key) return { counted:false, streak:d.streak };
    d.streak = d.last === prevDay(key) ? d.streak + 1 : 1; d.last = key; d.count++; d.best = Math.max(d.best, d.streak); d.lastScore = correct;
    return { counted:true, streak:d.streak };
  }
  // シール:まだ持っていないものを先にもらえる
  function grantSticker(rng){
    if (!stickerIds.length) return null; rng = rng || Math.random;
    const fresh = stickerIds.filter(id => !st.stickers[id]), pool = fresh.length ? fresh : stickerIds, id = pool[Math.floor(rng()*pool.length)];
    st.stickers[id] = (st.stickers[id]||0) + 1; return { id, isNew: fresh.length > 0 };
  }
  const stickerCount = () => stickerIds.filter(id => st.stickers[id]).length;
  // 今日のミッション:日付で決まる3つ(かんたん1つ+ちがう種類2つ)
  function missionDay(key){ const m = st.mission; if (m.key !== key){ m.key = key; m.prog = {}; m.claimed = []; m.bonus = false; } return m; }
  function missions(key){
    const m = missionDay(key), rng = seeded("mission-"+key), easy = shuffled(MISSION_POOL.filter(x => x.easy), rng)[0], picks = [easy];
    for (const x of shuffled(MISSION_POOL.filter(x => !x.easy), rng)){ if (picks.length >= 3) break; if (!picks.some(p => p.ev === x.ev)) picks.push(x); }
    return picks.map(x => { const p = Math.min(x.n, m.prog[x.ev]||0); return { id:x.id, ev:x.ev, n:x.n, xp:x.xp, prog:p, done:p >= x.n, claimed:m.claimed.includes(x.id) }; });
  }
  function track(key, ev, n){ const m = missionDay(key), def = MISSION_POOL.find(x => x.ev === ev); m.prog[ev] = def && def.max ? Math.max(m.prog[ev]||0, n) : (m.prog[ev]||0) + n; }
  function claim(key, id, rng){
    const list = missions(key), x = list.find(y => y.id === id); if (!x || !x.done || x.claimed) return null;
    st.mission.claimed.push(id); const b = bonus(x.xp); let sticker = null;
    if (!st.mission.bonus && list.every(y => y.id === id || y.claimed)){ st.mission.bonus = true; sticker = grantSticker(rng); }
    return { xp:x.xp, levelUp:b.levelUp, sticker };
  }
  // 検定
  const bookGroup = {}; books.forEach(b => { bookGroup[b.name] = b.group; });
  function examPool(e){ return questions.filter(q => e.levels.includes(q.level) && q.book && (!e.cat || q.cat === e.cat) && (!e.groups || e.groups.includes(bookGroup[q.book]))); }
  function pickExam(id, rng){
    const e = EXAMS.find(x => x.id === id); if (!e) return null; rng = rng || Math.random;
    const pool = examPool(e); if (pool.length < e.n) return null;
    if (!e.spread) return shuffled(pool, rng).slice(0, e.n);
    const byB = {}; shuffled(pool, rng).forEach(q => (byB[q.book] = byB[q.book] || []).push(q));
    const out = [], keys = shuffled(Object.keys(byB), rng);
    while (out.length < e.n){ let added = false; for (const k of keys){ const q = byB[k].shift(); if (q){ out.push(q); added = true; if (out.length >= e.n) break; } } if (!added) break; }
    return shuffled(out, rng);
  }
  const examOpen = id => { const i = EXAMS.findIndex(x => x.id === id); return i === 0 || (i > 0 && !!st.exam.passed[EXAMS[i-1].id]); };
  function setExam(id, correct, key){
    const e = EXAMS.find(x => x.id === id); st.exam.tries[id] = (st.exam.tries[id]||0) + 1;
    if (correct > (st.exam.best[id]||0)) st.exam.best[id] = correct;
    const passed = correct >= e.pass, first = passed && !st.exam.passed[id];
    if (first) st.exam.passed[id] = { d:key || "", s:correct, n:e.n };
    return { passed, first, need:e.pass, n:e.n };
  }
  const examPassedCount = () => EXAMS.filter(e => st.exam.passed[e.id]).length;
  function examTop(){ let t = null; EXAMS.forEach(e => { if (st.exam.passed[e.id]) t = e; }); return t; }
  // れんぞくチャレンジ:3回まちがえるまで。だんだんむずかしく、時間も短く
  function pickChallenge(i, used, rng){
    rng = rng || Math.random; used = used || new Set();
    const lv = i < 5 ? [1] : i < 12 ? (rng() < .7 ? [2] : [1]) : i < 25 ? (rng() < .6 ? [2] : [3]) : [3];
    let pool = questions.filter(q => lv.includes(q.level) && !used.has(q.id));
    if (!pool.length) pool = questions.filter(q => !used.has(q.id));
    if (!pool.length) return null;
    return pool[Math.floor(rng()*pool.length)];
  }
  const challengeSec = i => Math.max(10, 20 - Math.floor(i/5)*2);
  function setChallenge(score){ const c = st.chal; c.plays++; const prev = c.best, newBest = score > prev; if (newBest) c.best = score; return { newBest, best:c.best, prev }; }
  const hintsPerPlay = () => levelOf(st.xp).lv >= 5 ? 2 : 1;
  const stamps = () => books.filter(b => (st.stages[b.name]||0) >= 1).length;
  return { state:st, save, level:() => levelOf(st.xp), award, bonus, mastery, bookQs, stageReady, groupBooks, groupReady, stageOpen, gateOpen, setStage, setGate, krisOpen, krisTop, setKris, pickKris, pickStage, pickGate, pickDaily, fiftyFifty, daily, finishDaily, hintsPerPlay, stamps, grantSticker, stickerCount, missions, track, claim, examPool, pickExam, examOpen, setExam, examPassedCount, examTop, pickChallenge, challengeSec, setChallenge };
}
const api = { create, MISSION_POOL, EXAMS, CHAL_LIVES, CHAL_MAX, easter, adventStart, season, SEASON_KOYOMI, dateKey, prevDay, seeded, levelOf, needFor, XP, STAGE_N, STAGE_PASS, STAGE_MIN, GATE_N, GATE_PASS, DAILY_N, JKEY };
if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Core = api;
})(typeof window !== "undefined" ? window : globalThis);
