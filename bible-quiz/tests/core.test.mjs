import test from "node:test"; import assert from "node:assert/strict";
import { createRequire } from "node:module"; import fs from "node:fs"; import vm from "node:vm";
const require = createRequire(import.meta.url); const Core = require("../core.js");
const ctx = { window:{} }; vm.createContext(ctx);
for (const f of ["questions.js","people.js","places.js","animals.js","kris.js","words.js","books.js"]) vm.runInContext(fs.readFileSync(new URL("../"+f, import.meta.url), "utf8"), ctx);
const Q = ctx.window.QDATA, BOOKS = ctx.window.BOOKS, GROUPS = ctx.window.GROUPS;
const plain = s => String(s).replace(/\{([^{}|]+)\|([^{}]+)\}/g, "$1");
const mem = init => { const m = new Map(Object.entries(init||{})); return { getItem:k => m.has(k) ? m.get(k) : null, setItem:(k,v) => m.set(k,String(v)), m }; };

test("データ: id が重ならない・選択肢4つが別・書が66巻にある・ふりがなの書式", () => {
  assert.equal(new Set(Q.map(q => q.id)).size, Q.length);
  const names = new Set(BOOKS.map(b => b.name)); assert.equal(BOOKS.length, 66); assert.equal(GROUPS.length, 9);
  for (const q of Q){
    assert.equal(new Set([q.answer, ...q.wrong].map(plain)).size, 4, q.id);
    assert.equal(q.wrong.length, 3, q.id);
    if (q.book) assert.ok(names.has(q.book), q.id + " " + q.book);
    assert.ok([1,2,3].includes(q.level), q.id);
    for (const f of [q.q, q.answer, ...q.wrong, q.ref||"", q.note||""]) assert.ok(!/[{}|]/.test(f.replace(/\{[^{}|]+\|[^{}|]+\}/g, "")), q.id + " " + f);
  }
  assert.ok(Q.filter(q => !q.book && !q.koyomi).length <= 6);
  const xm = Q.filter(q => q.xmas); assert.ok(xm.length >= 30); [1,2,3].forEach(l => assert.ok(xm.filter(q => q.level === l).length >= 10, "xmas L" + l));
});
test("データ: 66巻すべてに5問以上(旅のステージが開く)", () => {
  BOOKS.forEach(b => assert.ok(Q.filter(q => q.book === b.name).length >= 5, b.name));
});
test("データ: 律法5巻は8問以上、パウロの手紙13巻は10問以上", () => {
  const n = b => Q.filter(q => q.book === b).length;
  BOOKS.filter(b => b.group === "law").forEach(b => assert.ok(n(b.name) >= 8, b.name + n(b.name)));
  BOOKS.filter(b => b.group === "paul").forEach(b => assert.ok(n(b.name) >= 10, b.name + n(b.name)));
});
test("古い記録だけの端末: XP は累計正解数から始まる", () => {
  const c = Core.create(mem(), Q, BOOKS, GROUPS, { totalCorrect:37, correctIds:[], missed:[] });
  assert.equal(c.state.xp, 370); assert.equal(c.level().lv, Core.levelOf(370).lv);
});
test("localStorage が使えなくても動く / 壊れた記録でも動く", () => {
  const bad = { getItem(){ throw new Error("x"); }, setItem(){ throw new Error("x"); } };
  const c = Core.create(bad, Q, BOOKS, GROUPS); c.bonus(10); c.save(); assert.equal(c.state.xp, 10);
  const c2 = Core.create(mem({ [Core.JKEY]:"{oops" }), Q, BOOKS, GROUPS); assert.equal(c2.state.xp, 0);
  const c3 = Core.create(null, Q, BOOKS, GROUPS); c3.save(); assert.equal(c3.level().lv, 1);
});
test("XP: 正解10、初めて+5、3連続から+2ずつ(上限10)、レベルアップ", () => {
  const leg = { totalCorrect:0, correctIds:[], missed:[] }, c = Core.create(mem(), Q, BOOKS, GROUPS, leg);
  assert.deepEqual(c.award(Q[0], true, 1), { xp:15, first:true, levelUp:false });
  leg.correctIds.push(Q[0].id);
  assert.equal(c.award(Q[0], true, 3).xp, 12); assert.equal(c.award(Q[0], true, 20).xp, 20); assert.equal(c.award(Q[0], false, 0).xp, 0);
  assert.equal(c.bonus(30).levelUp, true); assert.equal(c.level().lv, 2);
  assert.equal(Core.levelOf(0).lv, 1); assert.equal(Core.levelOf(49).lv, 1); assert.equal(Core.levelOf(50).lv, 2); assert.equal(Core.levelOf(150).lv, 3);
});
test("習熟度: 40%で銅、70%で銀、全部で金", () => {
  const leg = { correctIds:[] }, c = Core.create(mem(), Q, BOOKS, GROUPS, leg), list = c.bookQs("ピレモンへの手紙");
  assert.equal(c.mastery("ピレモンへの手紙").tier, 0);
  leg.correctIds = list.slice(0, Math.ceil(list.length*0.4)).map(q => q.id); assert.equal(c.mastery("ピレモンへの手紙").tier, 1);
  leg.correctIds = list.slice(0, Math.ceil(list.length*0.7)).map(q => q.id); assert.equal(c.mastery("ピレモンへの手紙").tier, 2);
  leg.correctIds = list.map(q => q.id); assert.equal(c.mastery("ピレモンへの手紙").tier, 3);
});
test("旅: 5問・やさしい順・未正解を先に / 問題が足りない書は null / 順に開く", () => {
  const leg = { correctIds:[], missed:[] }, c = Core.create(mem(), Q, BOOKS, GROUPS, leg);
  const d = c.pickStage("レビ記"); assert.equal(d.length, 5); assert.deepEqual(d.map(q => q.level), d.map(q => q.level).slice().sort());
  leg.correctIds = d.map(q => q.id); const d2 = c.pickStage("レビ記"); assert.ok(d2.filter(q => !leg.correctIds.includes(q.id)).length >= 3);
  const few = Core.create(mem(), Q.filter(q => q.book !== "オバデヤ書").concat(Q.filter(q => q.book === "オバデヤ書").slice(0, 3)), BOOKS, GROUPS);
  assert.equal(few.pickStage("オバデヤ書"), null); assert.equal(few.stageReady("オバデヤ書"), false); assert.equal(few.stageOpen("オバデヤ書"), false); assert.equal(few.groupReady("prophets"), false);
  assert.equal(c.stageOpen("創世記"), true); assert.equal(c.stageOpen("出エジプト記"), false);
  assert.deepEqual(c.setStage("創世記", 2), { stars:0, firstClear:false }); assert.equal(c.stageOpen("出エジプト記"), false);
  assert.deepEqual(c.setStage("創世記", 4), { stars:2, firstClear:true }); assert.equal(c.stageOpen("出エジプト記"), true);
  assert.deepEqual(c.setStage("創世記", 3), { stars:1, firstClear:false }); assert.equal(c.state.stages["創世記"], 2);
  GROUPS.forEach(g => assert.equal(c.groupReady(g.id), true, g.id));   // 9章すべて遊べる
  assert.equal(c.gateOpen("law"), false); assert.equal(c.pickGate("law").length, 10); assert.equal(c.stamps(), 1);
});
test("今日の5問: 同じ日は同じ5問、日が変われば変わる、連続日数", () => {
  const c = Core.create(mem(), Q, BOOKS, GROUPS);
  const a = c.pickDaily("2026-12-06").map(q => q.id); assert.equal(a.length, 5); assert.equal(new Set(a).size, 5);
  assert.deepEqual(c.pickDaily("2026-12-06").map(q => q.id), a); assert.notDeepEqual(c.pickDaily("2026-12-07").map(q => q.id), a);
  assert.deepEqual(c.finishDaily("2026-12-06", 4), { counted:true, streak:1 });
  assert.deepEqual(c.finishDaily("2026-12-06", 5), { counted:false, streak:1 });   // 同じ日は1回だけ
  assert.equal(c.daily("2026-12-06").done, true); assert.equal(c.daily("2026-12-07").done, false); assert.equal(c.daily("2026-12-07").streak, 1);
  assert.equal(c.finishDaily("2026-12-07", 3).streak, 2); assert.equal(c.daily("2026-12-09").streak, 0); assert.equal(c.finishDaily("2026-12-09", 3).streak, 1);
  assert.equal(c.state.daily.best, 2); assert.equal(Core.prevDay("2027-01-01"), "2026-12-31"); assert.equal(Core.prevDay("2026-03-01"), "2026-02-28");
});
test("ヒント: まちがい2つを消す。レベル5から2回", () => {
  const c = Core.create(mem(), Q, BOOKS, GROUPS); const r = c.fiftyFifty(Q[0]); assert.equal(r.length, 2); r.forEach(x => assert.ok(Q[0].wrong.includes(x)));
  assert.equal(c.hintsPerPlay(), 1); c.bonus(Core.needFor(4)); assert.equal(c.level().lv, 5); assert.equal(c.hintsPerPlay(), 2);
});
test("記録は保存して読み直せる", () => {
  const s = mem(), c = Core.create(s, Q, BOOKS, GROUPS); c.bonus(70); c.setStage("創世記", 5); c.save();
  const c2 = Core.create(s, Q, BOOKS, GROUPS, { totalCorrect:999 }); assert.equal(c2.state.xp, 70); assert.equal(c2.state.stages["創世記"], 3);
});

test("シール: まだ持っていないものを先に。全部そろったら重なってもよい", () => {
  const ids = ["a","b","c"], c = Core.create(mem(), Q, BOOKS, GROUPS, null, ids), got = new Set();
  for (let i=0;i<3;i++){ const r = c.grantSticker(); assert.equal(r.isNew, true); got.add(r.id); }
  assert.equal(got.size, 3); assert.equal(c.stickerCount(), 3); assert.equal(c.grantSticker().isNew, false);
  assert.equal(Core.create(mem(), Q, BOOKS, GROUPS).grantSticker(), null);
});
test("ミッション: 1日3つ・同じ日は同じ・進み方・受け取り・3つでシール・日が変わると新しくなる", () => {
  const s = mem(), c = Core.create(s, Q, BOOKS, GROUPS, null, ["a","b"]);
  for (const day of ["2026-12-06","2026-12-07","2026-12-25","2027-01-01"]){
    const m = c.missions(day); assert.equal(m.length, 3); assert.equal(new Set(m.map(x => x.ev)).size, 3); assert.ok(m.filter(x => Core.MISSION_POOL.find(p => p.id === x.id).easy).length >= 1);
    assert.deepEqual(c.missions(day).map(x => x.id), m.map(x => x.id));
  }
  const key = "2026-12-06", m = c.missions(key); assert.ok(m.every(x => !x.done && x.prog === 0));
  assert.equal(c.claim(key, m[0].id), null);                       // まだ達成していない
  for (const x of m) c.track(key, x.ev, x.n + 3);
  const m2 = c.missions(key); assert.ok(m2.every(x => x.done && x.prog === x.n));   // 目標より多くは数えない
  const xp0 = c.state.xp, r1 = c.claim(key, m2[0].id); assert.equal(r1.xp, m2[0].xp); assert.equal(r1.sticker, null); assert.equal(c.state.xp, xp0 + m2[0].xp);
  assert.equal(c.claim(key, m2[0].id), null);                      // 2回は受け取れない
  assert.equal(c.claim(key, m2[1].id).sticker, null); const r3 = c.claim(key, m2[2].id); assert.ok(r3.sticker && r3.sticker.isNew); assert.equal(c.stickerCount(), 1);
  c.save(); const c2 = Core.create(s, Q, BOOKS, GROUPS, null, ["a","b"]); assert.ok(c2.missions(key).every(x => x.claimed)); assert.equal(c2.stickerCount(), 1);
  assert.ok(c2.missions("2026-12-07").every(x => !x.claimed && x.prog === 0));
});
test("ミッション: れんぞく正解は最大値、正解数は足し算", () => {
  const c = Core.create(mem(), Q, BOOKS, GROUPS), k = "2026-12-06";
  c.track(k, "streak", 4); c.track(k, "streak", 2); c.track(k, "correct", 3); c.track(k, "correct", 4);
  assert.equal(c.state.mission.prog.streak, 4); assert.equal(c.state.mission.prog.correct, 7);
});

test("検定: どの級も問題が足りる・下の級に合格すると次が開く・合格ライン", () => {
  const c = Core.create(mem(), Q, BOOKS, GROUPS, null, ["a"]);
  for (const e of Core.EXAMS){
    const d = c.pickExam(e.id); assert.ok(d, e.id); assert.equal(d.length, e.n, e.id); assert.equal(new Set(d.map(q => q.id)).size, e.n, e.id);
    d.forEach(q => assert.ok(e.levels.includes(q.level) && (!e.cat || q.cat === e.cat), e.id + " " + q.id));
    assert.ok(e.pass <= e.n && e.pass > e.n / 2, e.id);
  }
  const sp = c.pickExam("sp"); assert.ok(new Set(sp.map(q => q.book)).size >= 25, "特級は多くの書から");
  assert.equal(c.examOpen("g10"), true); assert.equal(c.examOpen("g9"), false);
  assert.deepEqual(c.setExam("g10", 6, "2026-12-07"), { passed:false, first:false, need:7, n:10 }); assert.equal(c.examOpen("g9"), false);
  assert.deepEqual(c.setExam("g10", 7, "2026-12-07"), { passed:true, first:true, need:7, n:10 }); assert.equal(c.examOpen("g9"), true);
  assert.equal(c.setExam("g10", 10).first, false); assert.equal(c.state.exam.best.g10, 10); assert.equal(c.state.exam.tries.g10, 3);
  assert.equal(c.examPassedCount(), 1); assert.equal(c.examTop().id, "g10");
});
test("チャレンジ: はじめはやさしく、だんだんむずかしく・同じ問題は出ない・時間が短くなる", () => {
  const c = Core.create(mem(), Q, BOOKS, GROUPS), used = new Set();
  for (let i = 0; i < 40; i++){ const q = c.pickChallenge(i, used); assert.ok(q); assert.ok(!used.has(q.id)); used.add(q.id);
    if (i < 5) assert.equal(q.level, 1); if (i >= 25) assert.equal(q.level, 3); }
  assert.equal(c.challengeSec(0), 20); assert.equal(c.challengeSec(10), 16); assert.equal(c.challengeSec(99), 10);
  assert.deepEqual(c.setChallenge(7), { newBest:true, best:7, prev:0 }); assert.deepEqual(c.setChallenge(5), { newBest:false, best:7, prev:7 });
  const all = new Set(Q.map(q => q.id)); assert.equal(c.pickChallenge(0, all), null);
});
test("検定とチャレンジの記録は保存して読み直せる(古い記録にも足りない欄を足す)", () => {
  const s = mem({ [Core.JKEY]: JSON.stringify({ xp:120, stages:{ "創世記":2 } }) }), c = Core.create(s, Q, BOOKS, GROUPS);
  assert.equal(c.state.xp, 120); assert.deepEqual(c.state.exam.passed, {}); assert.equal(c.state.chal.best, 0);
  c.setExam("g10", 9, "2026-12-07"); c.setChallenge(12); c.save();
  const c2 = Core.create(s, Q, BOOKS, GROUPS); assert.equal(c2.state.exam.passed.g10.s, 9); assert.equal(c2.state.chal.best, 12); assert.equal(c2.state.stages["創世記"], 2);
});

test("教会暦: イースターの日付と季節の切りかわり", () => {
  const ds = d => `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
  assert.equal(ds(Core.easter(2024)), "2024-3-31"); assert.equal(ds(Core.easter(2025)), "2025-4-20");
  assert.equal(ds(Core.easter(2026)), "2026-4-5");  assert.equal(ds(Core.easter(2027)), "2027-3-28");
  assert.equal(ds(Core.adventStart(2026)), "2026-11-29"); assert.equal(ds(Core.adventStart(2027)), "2027-11-28");
  const s = d => Core.season(new Date(2026, d[0]-1, d[1])).id;
  assert.equal(s([12,7]), "xmas"); assert.equal(s([1,6]), "xmas"); assert.equal(s([1,7]), "koyomi");
  assert.equal(s([2,18]), "lent"); assert.equal(s([2,17]), "koyomi"); assert.equal(s([4,4]), "lent");
  assert.equal(s([4,5]), "easter"); assert.equal(s([5,13]), "easter"); assert.equal(s([5,14]), "pentecost");
  assert.equal(s([5,24]), "pentecost"); assert.equal(s([5,31]), "pentecost"); assert.equal(s([6,1]), "koyomi");
  const a = Core.season(new Date(2026, 6, 1)); assert.equal(a.next.id, "advent"); assert.equal(a.nextIn, 151);
  const b = Core.season(new Date(2026, 0, 10)); assert.equal(b.next.id, "ash"); assert.equal(b.nextIn, 39);
  assert.equal(Core.season(new Date(2026, 11, 26)).next.id, "ash");
});
test("教会暦の問題: どの季節にも問題が10問以上ある", () => {
  const K = Q.filter(q => q.koyomi); assert.ok(K.length >= 30);
  K.forEach(q => { assert.equal(q.theme, "教会暦", q.id); assert.ok(!q.book, q.id); });
  for (const [id, kinds] of Object.entries(Core.SEASON_KOYOMI)){
    const n = id === "xmas" ? Q.filter(q => q.xmas).length : K.filter(q => !kinds || kinds.includes(q.koyomi)).length;
    assert.ok(n >= 10, id + " " + n);
  }
  K.filter(q => q.koyomi === "advent" || q.koyomi === "epiphany").forEach(q => assert.ok(q.xmas, q.id));
});

test("人物: 200人(旧約106・新約94)・レベルと旧約/新約ごとに10問以上・ヒント3つに答えの名前が入っていない・ふりがな", () => {
  const P = ctx.window.PEOPLE, names = new Set(BOOKS.map(b => b.name)), bare = s => String(s).replace(/\{[^{}|]+\|[^{}]+\}/g, "");
  assert.equal(P.length, 200); assert.equal(new Set(P.map(q => plain(q.answer))).size, 200); assert.equal(P.filter(q => q.cat === "旧約").length, 106);
  assert.equal(new Set([...Q, ...P].map(q => q.id)).size, Q.length + 200);
  for (const l of [1,2,3]) for (const c of ["旧約","新約"]) assert.ok(P.filter(q => q.level === l && q.cat === c).length >= 10);
  for (const q of P){
    assert.equal(q.hints.length, 3, q.id); assert.equal(new Set([q.answer, ...q.wrong].map(plain)).size, 4, q.id); assert.ok(names.has(q.book), q.id);
    q.hints.forEach(h => assert.ok(!plain(h).includes(plain(q.answer)), q.id));
    for (const f of [q.q, q.answer, ...q.wrong, ...q.hints, q.ref, q.note]) assert.ok(!/[一-龥{}|]/.test(bare(f)), q.id + " " + f);
  }
});

for (const [key, name, ot, all] of [["PLACES","地名と土地",114,200],["ANIMALS","動物",65,100]]) test(`${name}: ${all}問・レベルと旧約/新約ごとに10問以上・答えが問題文に出ていない・ふりがな`, () => {
  const P = ctx.window[key], names = new Set(BOOKS.map(b => b.name)), bare = s => String(s).replace(/\{[^{}|]+\|[^{}]+\}/g, "");
  assert.equal(P.length, all); assert.equal(new Set(P.map(q => plain(q.q))).size, all); assert.equal(new Set(P.map(q => plain(q.card))).size, all);
  assert.equal(P.filter(q => q.cat === "旧約").length, ot);
  for (const l of [1,2,3]) for (const c of ["旧約","新約"]) assert.ok(P.filter(q => q.level === l && q.cat === c).length >= 10, l + c);
  for (const q of P){
    assert.equal(new Set([q.answer, ...q.wrong].map(plain)).size, 4, q.id); assert.ok(names.has(q.book), q.id + q.book); assert.ok(!plain(q.q).includes(plain(q.answer)), q.id);
    for (const f of [q.q, q.answer, ...q.wrong, q.card, q.ref, q.note]) assert.ok(!/[一-龥{}|]/.test(bare(f)), q.id + " " + f);
  }
});
test("テーマの100問: id がどの問題とも重ならない", () => {
  const all = [...Q, ...ctx.window.PEOPLE, ...ctx.window.PLACES, ...ctx.window.ANIMALS, ...ctx.window.KRIS, ...ctx.window.WORDS]; assert.equal(new Set(all.map(q => q.id)).size, all.length);
});

test("キリスト教の ことば: 200問・4つの分野とレベルごとに10問以上・選択肢4つが別・答えが問題文に出ていない・ほかの問題文と重ならない・ふりがな", () => {
  const P = ctx.window.WORDS, bare = s => String(s).replace(/\{[^{}|]+\|[^{}]+\}/g, "");
  assert.equal(P.length, 200); assert.equal(new Set(P.map(q => plain(q.q))).size, 200); assert.equal(new Set(P.map(q => plain(q.card))).size, 200);
  const old = new Set([...Q, ...ctx.window.PEOPLE, ...ctx.window.PLACES, ...ctx.window.ANIMALS, ...ctx.window.KRIS].map(q => plain(q.q)));
  for (const c of ["礼拝と教会","信仰の教え","聖書のことば","教派と歴史"]){ assert.equal(P.filter(q => q.cat === c).length, 50, c); for (const l of [1,2,3]) assert.ok(P.filter(q => q.level === l && q.cat === c).length >= 10, l + c); }
  for (const q of P){
    assert.equal(new Set([q.answer, ...q.wrong].map(plain)).size, 4, q.id); assert.ok(!old.has(plain(q.q)), q.id); assert.ok(!plain(q.q).includes(plain(q.answer)), q.id); assert.ok(q.note, q.id);
    for (const f of [q.q, q.answer, ...q.wrong, q.card, q.ref, q.note]) assert.ok(!/[一-龥々{}|]/.test(bare(f)), q.id + " " + f);
  }
});
test("キリスト教クイズ: 300問・10だんに30問ずつ・選択肢4つが別・答えが問題文に出ていない・ふりがな", () => {
  const K = ctx.window.KRIS, bare = s => String(s).replace(/\{[^{}|]+\|[^{}]+\}/g, "");
  assert.equal(K.length, 300); assert.equal(new Set(K.map(q => plain(q.q))).size, 300);
  const old = new Set([...Q, ...ctx.window.PEOPLE, ...ctx.window.PLACES, ...ctx.window.ANIMALS].map(q => plain(q.q)));
  for (let n = 1; n <= 10; n++) assert.equal(K.filter(q => q.step === n && q.level === (n <= 3 ? 1 : n <= 7 ? 2 : 3)).length, 30, "step" + n);
  for (const q of K){
    assert.equal(new Set([q.answer, ...q.wrong].map(plain)).size, 4, q.id); assert.ok(!old.has(plain(q.q)), q.id); assert.ok(!plain(q.q).includes(plain(q.answer)), q.id + plain(q.q)); assert.ok(q.note, q.id);
    for (const f of [q.q, q.answer, ...q.wrong, q.ref, q.note]) assert.ok(!/[一-龥﨑々{}|]/.test(bare(f)), q.id + " " + f);
  }
});
test("キリスト教クイズ: 下のだんを7問正解でクリアすると次がひらく・★・まだの問題から出す・前の版の記録でも動く", () => {
  const K = ctx.window.KRIS, store = mem({ "bible-quiz-journey-v1": JSON.stringify({ xp:50 }) }), legacy = { correctIds:[], missed:[] };
  const c = Core.create(store, Q, BOOKS, GROUPS, legacy);
  assert.equal(c.state.xp, 50); assert.ok(c.krisOpen(1)); assert.ok(!c.krisOpen(2)); assert.equal(c.krisTop(), 0);
  assert.deepEqual(c.setKris(1, 6), { stars:0, firstClear:false }); assert.ok(!c.krisOpen(2));
  assert.deepEqual(c.setKris(1, 7), { stars:1, firstClear:true }); assert.ok(c.krisOpen(2)); assert.ok(!c.krisOpen(3));
  assert.deepEqual(c.setKris(1, 10), { stars:3, firstClear:false }); c.setKris(1, 7); assert.equal(c.state.kris.stars[1], 3); assert.equal(c.krisTop(), 1);
  const a = c.pickKris(K, 1); assert.equal(a.length, 10); assert.ok(a.every(q => q.step === 1)); legacy.correctIds = a.map(q => q.id);
  assert.ok(c.pickKris(K, 1).every(q => !legacy.correctIds.includes(q.id)));
  legacy.correctIds = K.map(q => q.id); assert.equal(c.pickKris(K, 1).length, 10);
});
