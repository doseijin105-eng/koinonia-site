/* 帰り道の余白 Ⅳ 写真の外にいた君へ — 土台(状態・保存・知っていること・小道具)
   グローバルは K ひとつ。保存は端末内(localStorage)だけで、前作(kaerimichi.v1 / kaerimichi3.v1)とは別のキー。外部へは何も送らない。 */
(function(){
'use strict';
const K = window.K = {};
K.VERSION = '1.0.1';
K.KEY = 'kaerimichi4.v1';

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
K.sleep = ms => K.P(r => setTimeout(r, (K.fast || K.T.auto) ? 0 : ms));
K.rng = function(seed){ let a = seed >>> 0; return function(){ a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
K.clone = o => JSON.parse(JSON.stringify(o));
K.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
K.img = n => 'img/' + n + '.webp';

/* ---------- 状態 ---------- */
K.fresh = () => ({
  v: 1,
  set: { vol: .6, mute: false, fs: 1, calm: false, text: false, keep: null },   // text: 絵を文章で読む / keep: null=まだ聞いていない
  st: {},        // st[n] = { done, flags:{}, alt:{}, other, seen }
  foot: {},      // 見つけたクックの足あと {n: 1}
  cards: {},     // 手帳の札: {id: {box, slot}}
  album: null,   // 第8駅で撮った一枚(または撮らなかったこと)
  fin: null,     // 終章の結末
  ts: 0
});
K.S = K.fresh();
K.mode = 'solo';   // 'solo' | 'group'(青年会用。何も残さない)
K.mem = null;

K.load = function(){
  let s = null;
  try { s = JSON.parse(localStorage.getItem(K.KEY) || 'null'); } catch(e){ s = null; }
  if (s && s.v === 1){ const f = K.fresh(); K.S = Object.assign(f, s, { set: Object.assign(f.set, s.set || {}) }); }
  K.applySet();
};
K.save = function(){
  if (K.mode === 'group') return;
  K.S.ts = Date.now();
  try {
    if (K.S.set.keep !== true) localStorage.setItem(K.KEY, JSON.stringify(Object.assign(K.fresh(), { set: K.S.set, ts: K.S.ts })));
    else localStorage.setItem(K.KEY, JSON.stringify(K.S));
  } catch(e){ /* 保存できなくても遊べる */ }
};
K.wipe = function(){
  const keep = K.S.set; K.S = K.fresh(); K.S.set = keep; K.mem = null;
  try { localStorage.removeItem(K.KEY); } catch(e){}
  K.save();
};
K.applySet = function(){
  document.documentElement.style.setProperty('--fs', K.S.set.fs);
  K.calm = !!K.S.set.calm || !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
  K.textMode = !!K.S.set.text;
  if (document.body){ document.body.classList.toggle('calm', K.calm); document.body.classList.toggle('textmode', K.textMode); }
  if (K.audio) K.audio.vol();
};

/* 駅ごとの記録。分かち合い用のときは、記憶の中だけ(K.mem)に置く */
K.store = () => (K.mode === 'group' ? (K.mem = K.mem || K.fresh()) : K.S);
K.rec = n => (K.store().st[n] = K.store().st[n] || { flags: {} });
K.done = n => { const e = K.store().st[n]; return !!(e && e.done); };
K.count = () => { let c = 0; for (let i = 1; i <= 8; i++) if (K.done(i)) c++; return c; };
/* 持ち越し: K.flag(1,'reply','close') → 第1駅で選んだこと。通っていなければ def(=物語の標準の道) */
K.flag = (n, key, def) => { const e = K.store().st[n]; return e && e.flags && key in e.flags ? e.flags[key] : def; };
K.setFlag = (n, key, v) => { K.rec(n).flags[key] = v; };

/* ---------- 知っていること(人物ごと) ----------
   事実の札には id がある。だれが、いつ知ったかを持ち、返信の候補は「その人が知っていること」だけで作る。
   遊ぶ人が別の人の車窓で知ったことは、元の主人公の言葉には入らない。 */
K.FACTS = {};          // id -> { t:文, kind:'fact'|'guess'|'ask', at:時刻(分), who:[最初から知っている人] }
K.knowBase = {};       // 人 -> Set(id)  物語の外で決まっている分
K.learned = () => (K.store().know = K.store().know || {});
K.learn = function(who, ids){ const L = K.learned(); L[who] = L[who] || {}; [].concat(ids).forEach(id => { if (id) L[who][id] = 1; }); };
K.knows = function(who, id){ const L = K.learned(); return !!((L[who] && L[who][id]) || (K.FACTS[id] && (K.FACTS[id].who || []).includes(who))); };
/* 候補の中から、その人が言えるものだけを残す。needs に知らないことが一つでもあれば出さない */
K.sayable = function(who, opts){
  return opts.filter(o => { const ok = !o.needs || [].concat(o.needs).every(id => K.knows(who, id)); if (o.needs && !ok) K.T.leak.push(['hidden', who, o.v]); return ok; });
};

/* ---------- 自動試遊(試験用)。ふだんは使わない ---------- */
K.T = { auto: false, plan: {}, log: [], errors: [], leak: [], shown: [], words: [], seed: null };
/* 試験用: 視点人物が自分で言う・思う・選ぶ言葉に、その人がまだ知らない事実の言葉がまざっていないか */
const POVID = { '千尋': 'chihiro', '湊': 'minato', '遥': 'haruka', '日向': 'hinata', '佐和さん': 'sawa', '結': 'yui' };
K.T.own = function(text){ if (!K.T.auto) return; const id = POVID[K.pov]; if (!id) return; for (const fid in K.FACTS){ const F = K.FACTS[fid]; if (!F.words || K.knows(id, fid)) continue; F.words.forEach(w => { if (String(text).includes(w)) K.T.words.push([K.pov, fid, w, String(text).slice(0, 50)]); }); } };
K.T.want = (id, def) => (id in K.T.plan ? K.T.plan[id] : def);
window.addEventListener('error', e => /ResizeObserver/.test(String(e.message)) || K.T.errors.push(String(e.message || e) + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno));
window.addEventListener('unhandledrejection', e => { if (e.reason && e.reason.abort) return; K.T.errors.push('rej: ' + String(e.reason && e.reason.stack || e.reason)); });
})();
