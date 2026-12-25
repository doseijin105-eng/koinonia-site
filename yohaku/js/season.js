/* 帰り道の余白 — 季節・物語に合わせた音・駅スタンプ・触れたあとの光(v1.3.0)
   脚本(ep*.js)の文章は変えずに、文のことばを合図にして小さな音を鳴らす(CUE)。
   スタンプは「通った」しるし。ごほうびや、集めないと損をするものにはしない。 */
(function(){
'use strict';
const el = K.el;

/* ---------- 季節 ---------- */
/* 駅 → [草花の名, 舞うもの, 月]。第7駅は雨の夜なので、何も舞わせない。第4駅の雪は少しだけ */
K.quo = t => (/^「.*」$/.test(t) ? t : '「' + t + '」');
const SEA = [null, ['紫陽花', 'hotaru', 6], ['金木犀', 'kinmoku', 10], ['楓', 'momiji', 11], ['柊', 'yuki', 12], ['水仙', 'yuki', 1], ['梅', 'ume', 2], ['雪柳', 'none', 2], ['桜', 'hana', 3]];
const MONTH = ['yuki', 'ume', 'hana', 'hana', 'hikari', 'hotaru', 'hotaru', 'hikari', 'hikari', 'kinmoku', 'momiji', 'yuki'];   // 題字では、いまの月
K.seaNo = () => (K.playing >= 1 && K.playing <= 8 ? K.playing : 0);
K.seaAir = function(){ const n = K.seaNo(); if (n) return SEA[n][1]; if (K.playing === 9) return 'hana'; return MONTH[new Date().getMonth()]; };
K.seaMonth = () => { const n = K.seaNo(); return n ? SEA[n][2] : K.playing === 9 ? 3 : new Date().getMonth() + 1; };
K.flower = (n, cls) => el('img', { class: 'flw' + (cls ? ' ' + cls : ''), alt: '', 'aria-hidden': 'true', src: K.art.url('img/sz_' + n + '.webp') });

/* ---------- 物語に合わせた音 ---------- */
/* [文に入っていることば, 音, 何ミリ秒あと]。上から順に見て、最初に当たったものだけを鳴らす */
const CUE = [
  ['発車のベルが鳴り終わる', 'shut', 500], ['発車の合図と同時に', 'shut', 700], ['発車と同時に', 'shut', 700],
  ['電車は川を渡っている', 'bridge', 0], ['スマホをかばんの底に', 'bag', 200], ['川沿いの道を、駅ひとつぶん', 'step', 200], ['川沿いを歩いて帰った', 'step', 200], ['電気を消した', 'switch', 1200], ['朝。まだ少し', 'chirp', 200],
  ['電話は四十秒で切', 'hang', 100], ['給湯室で課長', 'pour', 200], ['ひだまりの家にメールを送った', 'send', 200], ['流しには、美咲の弁当箱', 'water', 100], ['引き出物の紙袋', 'bag', 200], ['長椅子の端へずれて', 'creak', 200],
  ['改札にカードを当て', 'gate', 700], ['レジの音', 'reji', 500], ['「最終」の文字が、点滅', 'lastcall', 100], ['通話ボタンを押した', 'call', 300], ['本当に車で来た', 'car', 0], ['終電の表示が、消えた', 'switch', 200], ['電車に乗った。', 'shut', 300],
  ['三回書き直した', 'key', 200], ['三人で通話をつないだ', 'call', 200], ['第3章を書き直した', 'key', 200], ['書き足した', 'key', 200], ['送信ボタンを押した', 'send', 500], ['貼り付け。陸は', 'key', 0], ['AIが文章を流しはじめた', 'key', 200],
  ['「難しいです」の五文字', 'send', 100], ['折り紙を折り', 'page', 500], ['雨待駅で降りた', 'wet', 200], ['窓を、雨が流れていく', 'drop', 300], ['傘を二本持って', 'umbrella', 300], ['ほうじ茶の湯気', 'pour', 100],
  ['水と一緒に飲みこんだ', 'glass', 400], ['トレーを持って、立ち上がる', 'chair', 500], ['カツカレーの列', 'dishes', 200], ['土鍋は、里見さんのを', 'simmer', 200], ['玄関のチャイムが鳴った', 'doorbell', 0], ['乾杯の音頭', 'glass', 300]
];
K.CUE = CUE;
K.cue = function(text){
  if (K.T.auto || K.fast) return; const q = CUE.find(x => text.includes(x[0])); if (!q) return;
  if (q[2]) setTimeout(() => { if (!K.dead && !K.fast) K.audio.sfx(q[1]); }, q[2]); else K.audio.sfx(q[1]);
};

/* ---------- 触れたあとの光(旅じたくで選ぶ) ---------- */
const TOUCH = { hamon: '<circle cx="20" cy="20" r="9"/><circle cx="20" cy="20" r="15" opacity=".5"/>', hoshi: '<path d="M20 6l3.500 10.500L34 20l-10.500 3.500L20 34l-3.500-10.500L6 20l10.500-3.500z"/>',
  hana: '<g><ellipse cx="20" cy="11" rx="4.500" ry="7"/><ellipse cx="20" cy="11" rx="4.500" ry="7" transform="rotate(72 20 20)"/><ellipse cx="20" cy="11" rx="4.500" ry="7" transform="rotate(144 20 20)"/><ellipse cx="20" cy="11" rx="4.500" ry="7" transform="rotate(216 20 20)"/><ellipse cx="20" cy="11" rx="4.500" ry="7" transform="rotate(288 20 20)"/></g>',
  onpu: '<path d="M15 29a4.500 3.500 0 1 1-1.500-2.600V10l14-3v18a4.500 3.500 0 1 1-2-2.600V12.500l-10.500 2.200z"/>' };
K.touchSpot = function(x, y, kind){
  const k = kind || K.S.set.deco.touch; if (!TOUCH[k] || K.art.calm) return;
  const s = el('div', { class: 'tspot t-' + k, 'aria-hidden': 'true', style: 'left:' + x + 'px;top:' + y + 'px', html: '<svg viewBox="0 0 40 40">' + TOUCH[k] + '</svg>' });
  K.app.append(s); setTimeout(() => s.remove(), 700); const all = K.$$('.tspot'); if (all.length > 6) all[0].remove();
};
K.initTouch = function(){
  K.app.addEventListener('pointerdown', e => { if (e.target.closest('textarea,input,canvas:not(#bg)')) return; const r = K.app.getBoundingClientRect(); K.touchSpot(e.clientX - r.left, e.clientY - r.top); }, { passive: true });
};

/* ---------- 駅スタンプ ---------- */
/* 形は絵の透け具合で抜き(mask)、色は css で付ける。ファイルを直接開いたとき(file:)は mask が使えないので、絵をそのまま出す */
const abs = f => { const u = K.art.url(f); return u.startsWith('data:') ? u : new URL(u, location.href).href; }, RAW = location.protocol === 'file:' && !window.KAERI_FILES;
K.stamp = (n, cls) => el('i', { class: 'stamp' + (RAW ? ' raw' : '') + (cls ? ' ' + cls : ''), role: 'img', 'aria-label': K.ST[n].name + '駅のスタンプ', style: '--si:url("' + abs('img/st_' + n + '.webp') + '");--rz:' + ((n * 37) % 17 - 8) + 'deg' });
K.stampBook = function(){
  const pad = el('div', { class: 'pad' }); pad.append(...K.topBar('駅スタンプ帳'));
  pad.append(el('p', { class: 'note', text: '通った駅のスタンプが押してあります。たたくと、押した日と、その駅の季節の花が見られます。インクの色は「旅じたく」で選べます。' }));
  const g = el('div', { class: 'sbook' }); pad.append(g);
  for (let n = 1; n <= 8; n++){ const on = !!(K.S.eps[n] && K.S.eps[n].done), st = K.ST[n];
    g.append(el('button', { class: 'spage' + (on ? '' : ' un'), 'data-s': n, on: { click: () => {
      K.audio.init(); K.audio.sfx(on ? 'stamp' : 'tap'); if (!on){ K.toast('この駅のスタンプは、まだ押していません'); return; }
      const run = K.run(n), d = run && run.at ? new Date(run.at) : null, box = el('div', { class: 'sbig' }, K.stamp(n), K.flower(n));
      K.card({ paper: true, tag: '第' + n + '駅　' + st.when.split(' ')[0], title: st.name + K.quo(st.title), html: box.outerHTML + '<p>' + (d ? d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日に押した。' : '') + '季節の花は、' + SEA[n][0] + '。</p>' }).catch(() => {});
    } } }, on ? K.stamp(n) : el('i', { class: 'sring' }), el('b', { text: st.name }), el('span', { text: '第' + n + '駅' })));
  }
  K.screen(pad, true); K.audio.sfx('page');
};
})();
