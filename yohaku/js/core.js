/* 帰り道の余白 — 土台(状態・保存・小道具)
   グローバルは K ひとつ。保存は端末内(localStorage)だけ。外部へは何も送らない。 */
(function(){
'use strict';
const K = window.K = {};
K.VERSION = '1.4.1';
K.KEY = 'kaerimichi.v1';           // セーブのキー名(変えるときは古い名前も読めるようにする)

/* ---------- 小道具 ---------- */
K.$ = (s, r) => (r || document).querySelector(s);
K.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
K.el = function(tag, a, ...kids){
  const e = document.createElement(tag);
  a = a || {};
  for (const k in a){
    const v = a[k];
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k === 'on') for (const ev in v) e.addEventListener(ev, v[ev]);
    else if (k === 'style') e.style.cssText = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()){
    if (c == null || c === false) continue;
    e.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  return e;
};
K.esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* 待ち合わせは K.P で作る。駅を途中でやめたとき、待っている約束をまとめて打ち切れるようにするため */
K.pend = new Set();
K.P = fn => new Promise((res, rej) => { const r = e => { K.pend.delete(r); rej(e); }; K.pend.add(r); fn(v => { K.pend.delete(r); res(v); }); });
K.sleep = ms => K.P(r => setTimeout(r, (K.fast || K.T.auto) ? 0 : ms / (K.T.speed || 1)));
K.rng = function(seed){ let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
K.yen = n => '¥' + Number(n).toLocaleString('ja-JP');
K.today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); };

/* ---------- 状態 ---------- */
K.fresh = () => ({
  v: 1,
  set: { bgm: .5, amb: .5, sfx: .7, fs: 1, calm: false, nosave: false,
    deco: { paper: 'kinari', hole: 'maru', phone: 'ai', ring: 'furue', mel: 'yoi', type: 'none', frame: 'none', air: 'kisetsu', charm: 'usagi', touch: 'hamon', ink: 'shu' } },   // 旅じたく(自分で選ぶ飾りと音。js/deco.js)
  eps: {},        // eps[n] = {done, passed, runs:[{at,branch,flags,kept,carry,motive}], canon, note, step:{text,at,check,small}, missed:[], other}
  fin: false,     // 終章を見た
  side: {},       // 寄り道で作ったもの {stars:{pts,lines,name}, bento:{items,name}, pot:{items,soup}}(js/side.js)
  found: {},      // 見つけもの {id: 見つけた時刻}
  town: { at: {}, bag: [], nm: '', day: '', ev: {} },   // 灯りの町 {at:{場所:もの}, bag:しまってあるもの, nm:名前, day:今日の線路をつないだ日, ev:出来事}(js/town.js)
  gifts: {},      // ほかのゲームから届いたもの {id: 届いた時刻}
  neigh: [],      // となり町(友だちの合言葉から) [{nm, at, st, code}]
  ts: 0
});
K.S = K.fresh();
K.mode = 'solo';  // 'solo' | 'group'(分かち合いモード。何も保存しない)
K.mem = null;     // 保存しないモード/分かち合いモード用の一時的な入れ物

K.load = function(extra){
  let s = null;
  try { s = JSON.parse(localStorage.getItem(K.KEY) || 'null'); } catch(e){ s = null; }
  if (extra && extra.S && (!s || (extra.S.ts || 0) > (s.ts || 0))) s = extra.S;
  if (s && s.v === 1){
    const f = K.fresh();
    const dc = Object.assign(f.set.deco, (s.set || {}).deco || {});
    if (s.set && s.set.deco && !s.set.deco.ink && dc.air === 'none') dc.air = 'kisetsu';   // v1.2.0 までの「なし」は初期値だったので、新しい初期値にする
    K.S = Object.assign(f, s, { set: Object.assign(f.set, s.set || {}, { deco: dc }) });
  }
  K.applySet();
};
K.save = function(){
  if (K.mode === 'group') return;
  K.S.ts = Date.now();
  /* 「保存しない」のあいだは、設定だけを残す(次に開いたときも「保存しない」のままにするため)。通った駅やメモは残さない */
  if (K.S.set.nosave){ try { localStorage.setItem(K.KEY, JSON.stringify(Object.assign(K.fresh(), { set: K.S.set, ts: K.S.ts }))); } catch(e){} return; }
  try { localStorage.setItem(K.KEY, JSON.stringify(K.S)); } catch(e){ /* 保存できなくても遊べる */ }
};
K.wipe = function(){
  const keep = K.S.set;
  K.S = K.fresh(); K.S.set = keep;
  try { localStorage.removeItem(K.KEY); } catch(e){}
  if (K.passWrite) K.passWrite(true); if (K.pcReset) K.pcReset();
  if (!keep.nosave) K.save();
};
K.applySet = function(){
  const r = document.documentElement;
  r.style.setProperty('--fs', K.S.set.fs);
  document.body && document.body.classList.toggle('calm', !!K.S.set.calm);
  if (K.audio) K.audio.vol();
  if (K.applyDeco) K.applyDeco();
  if (K.art) K.art.calm = !!K.S.set.calm || (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
};

/* 駅ごとの記録 */
K.ep = n => (K.store().eps[n] = K.store().eps[n] || { runs: [], canon: 0 });
K.store = () => (K.mode === 'group' ? (K.mem = K.mem || K.fresh()) : K.S);
K.run = n => { const e = K.store().eps[n]; return e && e.runs && e.runs.length ? e.runs[Math.min(e.canon || 0, e.runs.length - 1)] : null; };
/* 話をまたぐ持ち越し: K.flag(1,'sos') → 第1駅で採用している未来の旗。まだ通っていなければ def */
K.flag = (n, key, def) => { const r = K.run(n); return r && r.flags && key in r.flags ? r.flags[key] : def; };
K.done = n => { const e = K.store().eps[n]; return !!(e && (e.done || e.passed)); };

/* ---------- 自動試遊(テスト用)。ふだんは使わない ---------- */
K.T = { auto: false, plan: {}, log: [], errors: [] };
K.T.want = (id, def) => (id in K.T.plan ? K.T.plan[id] : def);

window.addEventListener('error', e => K.T.errors.push(String(e.message || e)));
window.addEventListener('unhandledrejection', e => K.T.errors.push('rej: ' + String(e.reason && e.reason.stack || e.reason)));
})();
