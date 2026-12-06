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
  { id:"daily", ev:"daily", n:1, xp:20 }, { id:"hard3", ev:"hard", n:3, xp:30 }, { id:"perfect", ev:"perfect", n:1, xp:40 }, { id:"first5", ev:"first", n:5, xp:30 }
];
function create(storage, questions, books, groups, legacy, stickerIds){
  stickerIds = stickerIds || [];
  // legacy: これまでの記録 { totalCorrect, correctIds, missed }(参照だけ。書きかえは画面側)
  legacy = legacy || { totalCorrect:0, correctIds:[], missed:[] };
  let st = { xp:null, stages:{}, gates:{}, daily:{ last:"", streak:0, best:0, count:0 }, seen:{}, sound:{ vol:0.6, mute:false }, stickers:{}, mission:{ key:"", prog:{}, claimed:[], bonus:false } };
  try { const s = storage && storage.getItem(JKEY); if (s){ const d = JSON.parse(s); if (d && typeof d === "object") st = Object.assign(st, d, { daily:Object.assign(st.daily, d.daily||{}), sound:Object.assign(st.sound, d.sound||{}), stickers:Object.assign({}, d.stickers||{}), mission:Object.assign(st.mission, d.mission||{}) }); } } catch(e){}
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
  const hintsPerPlay = () => levelOf(st.xp).lv >= 5 ? 2 : 1;
  const stamps = () => books.filter(b => (st.stages[b.name]||0) >= 1).length;
  return { state:st, save, level:() => levelOf(st.xp), award, bonus, mastery, bookQs, stageReady, groupBooks, groupReady, stageOpen, gateOpen, setStage, setGate, pickStage, pickGate, pickDaily, fiftyFifty, daily, finishDaily, hintsPerPlay, stamps, grantSticker, stickerCount, missions, track, claim };
}
const api = { create, MISSION_POOL, dateKey, prevDay, seeded, levelOf, needFor, XP, STAGE_N, STAGE_PASS, STAGE_MIN, GATE_N, GATE_PASS, DAILY_N, JKEY };
if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Core = api;
})(typeof window !== "undefined" ? window : globalThis);
