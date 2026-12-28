/* 帰り道の余白 — 入口(題字・路線図・設定・切符と記録・分かち合いモード) */
(function(){
'use strict';
const el = K.el;
const top = (title, back) => [el('button', { class: 'back', text: '← ' + (back || 'もどる'), on: { click: () => { K.audio.sfx('tap'); (K.backTo || K.title)(); } } }), el('h2', { class: 'sec', text: title })];
K.topBar = top;
const anyDone = () => Object.keys(K.S.eps).some(n => K.S.eps[n].done || K.S.eps[n].passed);

K.title = function(){
  K.mode = 'solo'; K.mem = null; K.backTo = null; K.tidy(); K.boxHide(true); K.art.scene('title'); K.audio.bgm('dusk'); K.audio.amb(null);
  const m = el('div', { class: 'menu' });
  const go = (t, fn, ghost) => m.append(el('button', { class: 'btn wide' + (ghost ? ' ghost' : ''), text: t, on: { click: () => { K.audio.init(); K.audio.resume(); K.audio.sfx('tap'); fn(); } } }));
  if (anyDone()) go('つづきから', async () => { K.closeScreen(); await K.checkin(); K.map(); });
  else go('はじめる', () => K.play(1));
  go('分かち合いモード（青年会・聖研で）', K.groupIntro, true);
  const g2 = el('div', { class: 'g2 g5' }); m.append(g2);
  [['灯りの町', () => K.town(K.title)], ['寄り道', K.sideMenu], ['旅じたく', () => K.dress()], ['切符と記録', () => K.records()], ['設定', K.settings]].forEach(([t, fn]) => g2.append(el('button', { class: 'btn ghost', text: t, on: { click: () => { K.audio.init(); K.audio.resume(); K.audio.sfx('page'); fn(); } } })));
  m.append(el('button', { class: 'lk0', text: 'このゲームについて', on: { click: () => { K.audio.init(); K.audio.sfx('page'); K.about(); } } }));
  K.screen(el('div', { class: 'tw' }, el('div', { class: 'ttl', html: '<h1>帰り道の余白</h1><p>信仰と、日常と、僕らの選択。</p><div class="se">第一シーズン　八駅の物語</div>' }), m)).classList.add('title');
};

/* ---------- 路線図 ---------- */
K.map = function(){
  K.backTo = K.title; K.boxHide(true); K.art.scene('title');
  const g = K.mode === 'group', pad = el('div', { class: 'pad' });
  pad.append(...top(g ? '路線図（分かち合いモード）' : '余白線　路線図', '題字へ'));
  if (g) pad.append(el('p', { class: 'note', text: 'どの駅からでも乗れます。選んだことやメモは、どこにも残りません。' }),
    el('div', { class: 'row', style: 'margin:0 0 .8rem' }, el('button', { class: 'btn ghost', text: '進め方（進行役の方へ）', on: { click: () => K.groupIntro() } })));
  if (!g) pad.append(el('div', { class: 'row mapr' }, el('button', { class: 'btn ghost', text: '寄り道', on: { click: () => { K.audio.sfx('page'); K.sideMenu(); } } }), el('button', { class: 'btn ghost', text: '旅じたく', on: { click: () => { K.audio.sfx('page'); K.backTo = K.map; K.dress(); } } })));
  const rail = el('div', { class: 'rail' }); let nextShown = false;
  for (let n = 1; n <= 8; n++){
    const st = K.ST[n], e = K.store().eps[n] || {}, open = g || n === 1 || K.done(n - 1), isNext = open && !e.done && !e.passed && !nextShown;
    if (isNext) nextShown = true;
    const acts = el('div', { class: 'acts' });
    const b = (t, fn, ghost) => acts.append(el('button', { class: 'btn' + (ghost ? ' ghost' : ''), 'data-go': n, text: t, on: { click: fn } }));
    if (!open) acts.append(el('span', { class: 'note', text: '前の駅のあとで' }));
    else if (e.done){ b(g ? 'もう一度' : 'ひと駅戻る（別の選択で）', () => K.play(n), true); if (K.OTHER[n]) b('もう一つの車窓', () => K.play(n, 'other'), true); }
    else { b(g ? 'この駅で分かち合う' : (e.passed ? '乗ってみる' : '乗る'), () => K.play(n)); if (!g && !e.passed) b('通過する', () => { K.ep(n).passed = true; K.save(); K.map(); }, true); }
    rail.append(el('div', { class: 'sta' + (e.done ? ' done' : '') + (isNext ? ' next' : '') + (open ? '' : ' lock') },
      isNext ? el('i', { class: 'here', 'aria-hidden': 'true' }) : null, e.done && !g ? K.stamp(n, 'ms') : null,
      el('div', { class: 'no', text: '第' + n + '駅　' + st.when + '　' + st.pov + (e.passed && !e.done ? '　（通過）' : '') }),
      el('h3', { html: K.esc(st.name) + '<span>' + K.esc(st.title) + '</span>' }), el('div', { class: 'th', text: st.th }),
      st.heavy ? el('div', { class: 'warn', text: '※ ' + st.heavy }) : null, acts));
  }
  const all = [1,2,3,4,5,6,7,8].every(n => K.done(n));
  if (!g) rail.append(el('div', { class: 'sta' + (K.S.fin ? ' done' : (all ? ' next' : ' lock')) }, el('div', { class: 'no', text: '終章' }), el('h3', { html: '灯町の夜景<span>八枚の切符</span>' }),
    el('div', { class: 'acts' }, all ? el('button', { class: 'btn', text: K.S.fin ? 'もう一度見る' : '終章へ', on: { click: () => K.playFinale() } }) : el('span', { class: 'note', text: '八つの駅を通ったあとで' }))));
  pad.append(rail); K.screen(pad);
};

/* ---------- 設定 ---------- */
K.settings = function(){
  const from = K.backTo; const pad = el('div', { class: 'pad' }); pad.append(...top('設定'));
  const seg = (label, sub, key, opts) => {
    const s = el('div', { class: 'seg' });
    opts.forEach(o => s.append(el('button', { class: K.S.set[key] === o[1] ? 'on' : '', text: o[0], 'aria-pressed': String(K.S.set[key] === o[1]), on: { click: async () => { K.audio.init();
      /* 「保存しない」を入れると、すでに端末にある記録も消える。だまって消さず、先にたずねる */
      if (key === 'nosave' && o[1] === true && !K.S.set.nosave && (Object.keys(K.S.eps).length || Object.keys(K.townState().at).length)){
        const v = await K.card({ id: 'nosave', title: '保存しないにしますか', body: ['これまでに通った駅の記録も、この端末から消えます(アプリを閉じるまでは、このまま見られます)。'], btns: [{ t: 'やめる', v: 0 }, { t: '保存しないにする', v: 1, ghost: true }] });
        if (!v) return;
      }
      K.S.set[key] = o[1]; K.applySet(); K.art.loop(); K.save(); if (key === 'sfx') K.audio.sfx('pop'); K.settings(); K.backTo = from; } } })));
    pad.append(el('div', { class: 'opt' }, el('div', { html: K.esc(label) + (sub ? '<small>' + K.esc(sub) + '</small>' : '') }), s));
  };
  const vol = [['切', 0], ['小', .25], ['中', .5], ['大', .9]];
  seg('音楽', '', 'bgm', vol); seg('環境音', '電車・雨・駅の音', 'amb', vol); seg('効果音', '', 'sfx', [['切', 0], ['小', .3], ['中', .7], ['大', 1]]);
  seg('文字の大きさ', '', 'fs', [['標準', 1], ['大', 1.15], ['特大', 1.3]]);
  seg('動きを減らす', '文字送りや景色の動きを止めます', 'calm', [['切', false], ['入', true]]);
  seg('保存しない', '入にすると、選んだこと・メモ・寄り道や灯りの町で作ったものを端末に残しません', 'nosave', [['切', false], ['入', true]]);
  pad.append(el('div', { class: 'row' }, el('button', { class: 'btn ghost', text: '履歴をぜんぶ消す', on: { click: async () => {
    const v = await K.card({ title: '履歴を消しますか', body: ['通った駅、選んだこと、切符のメモ、明日の一歩、寄り道で作ったもの、見つけもの、灯りの町、となり町がすべて消えます（旅じたくで選んだ飾りは残ります）。もとには戻せません。'], btns: [{ t: 'やめる', v: 0 }, { t: '消す', v: 1, ghost: true }] });
    if (v){ K.wipe(); K.toast('履歴を消しました'); }
  } } })));
  pad.append(el('p', { class: 'note', text: '記録はこの端末の中だけに保存され、外へは送られません。実際のSNSやメッセージアプリにも何も投稿しません。' }));
  K.screen(pad, true);
};

/* ---------- 切符と記録 ---------- */
K.records = function(){
  const pad = el('div', { class: 'pad' }); pad.append(...top('切符と記録'));
  const strip = el('div', { class: 'strip', tabindex: 0, 'aria-label': '八枚の切符' }); for (let n = 1; n <= 8; n++) strip.append(K.ticket(n)); pad.append(strip);
  pad.append(el('div', { class: 'row', style: 'margin:0 0 .4rem' }, el('button', { class: 'btn ghost', 'data-sb': 1, text: '駅スタンプ帳', on: { click: () => { const b = K.backTo; K.backTo = () => { K.backTo = b; K.records(); }; K.stampBook(); } } })));
  pad.append(el('p', { class: 'note', text: '八枚そろうと、沿線の夜景が一枚の絵になります。横にすべらせて見られます。' }));
  let any = false;
  for (let n = 1; n <= 8; n++){
    const e = K.S.eps[n]; if (!e || !e.done) continue; any = true; const run = K.run(n), st = K.ST[n];
    const box = el('div', { class: 'tkn' }, el('b', { text: '第' + n + '駅 ' + st.name + K.quo(st.title) }));
    if (run){ box.append(el('div', { class: 'note', text: '選んだ道：' + (run.label || run.branch) + (run.motive ? '／大きかった声：' + run.motive : '') })); }
    if (e.step) box.append(el('div', { class: 'note', text: '一歩：' + e.step.text + ({ done: '（できた）', hard: '（難しかった）', changed: '（状況が変わった）', skip: '' }[e.step.check] || '') }));
    (e.missed || []).forEach(m => box.append(el('button', { class: 'btn ghost', style: 'min-height:2.75rem;font-size:.8rem;margin-top:.3rem', text: '見落とした手がかりを見る', on: { click: () => K.card({ tag: m.tag, title: m.title, body: m.body, paper: true }) } })));
    pad.append(el('div', { class: 'tk' }, K.ticket(n, true), box));
  }
  if (!any) pad.append(el('p', { text: 'まだ切符はありません。最初の駅「夕凪」から乗れます。' }));
  pad.append(el('h2', { class: 'sec', text: '聖書箇所' }));
  const ul = el('ul', { class: 'plain' });
  for (let n = 1; n <= 8; n++){ const r = K.REF[n]; if (r) ul.append(el('li', { text: '第' + n + '駅：' + (r.read || []).map(v => v.ref).concat((r.gist || []).map(v => v.ref + '（要旨）')).join('、') })); }
  pad.append(ul, el('div', { class: 'cr', text: '本文の引用：' + K.CR }));
  K.screen(pad, true);
};

/* ---------- このゲームについて ---------- */
K.about = function(){
  const pad = el('div', { class: 'pad' }); pad.append(...top('このゲームについて'));
  const p = t => pad.append(el('p', { text: t }));
  p('大学生や働き始めた青年が、自分の日常と信仰を結びつけ、聖書から人生を考え、だれかと共に一歩を踏み出すための物語です。架空の路線「余白線」の八つの駅で、湊と千尋の帰り道をたどります。');
  p('登場する人物・教会・学校・会社・施設・駅はすべて架空です。作中に出てくる書名や論文名も、国の統計調査の名前を除いて架空のものです。');
  pad.append(el('h2', { class: 'sec', text: '大切にしていること' }));
  pad.append(el('ul', { class: 'plain', html: ['歴史的な正統プロテスタントの信仰に立ち、聖書を信仰と生活の最終的な基準とします。', '中心は、イエス・キリストの十字架と復活です。救いは恵みにより、信仰によります。', '良い選択をしたから愛される、という仕組みにはしていません。点数も、信仰の強さの目盛りもありません。', '聖書の言葉を、文脈から切り離して約束手形のように使いません。祈りは治療の代わりではありません。', '性や心の傷について、だれにも告白を求めません。重い駅は通過できます。'].map(x => '<li>' + x + '</li>').join('') }));
  pad.append(el('h2', { class: 'sec', text: '困ったときは' }));
  p('物語を読んでつらくなったら、いったん閉じてください。今あなたが安全でない状況にいるなら、信頼できる人や牧師に話してください。同意のない性的な行為や暴力を受けたときは、性犯罪・性暴力被害者のためのワンストップ支援センター（全国共通 #8891）などの専門の窓口があります。');
  pad.append(el('h2', { class: 'sec', text: '聖書の引用と出典' }));
  p('聖書本文の引用は新改訳2017です。本文を照合できた節だけを引用し、それ以外は「要旨」と明記して自分の言葉でまとめています。');
  pad.append(el('div', { class: 'cr', text: K.CR }));
  p('物語づくりで参考にした信仰書・公開資料の一覧と、各駅での使い方は、別冊の「参考文献一覧」にまとめてあります。');
  pad.append(el('h2', { class: 'sec', text: 'つくった人' }));
  p('企画・制作依頼：新井智也／制作指示書と原案：ChatGPT／脚本・プログラム：Claude（Anthropic）／効果音：ChatGPTとClaude／背景・人物・小物・駅スタンプ・草花・町の絵と音楽：Gemini（Google）の生成をもとにClaudeが加工。版 ' + K.VERSION);
  K.screen(pad, true);
};

/* ---------- 分かち合いモード ---------- */
K.groupIntro = function(){
  K.mode = 'group'; K.mem = K.fresh(); K.backTo = K.title;
  const pad = el('div', { class: 'pad' }); pad.append(...top('分かち合いモード', '題字へ'));
  const p = t => pad.append(el('p', { text: t }));
  p('青年会、大学の聖書研究会、コイノニア、キャンプの小グループで、一つの駅をいっしょに体験して話すためのモードです。一駅 20〜30分（遊ぶ10分＋話す15分ほど）。');
  pad.append(el('h2', { class: 'sec', text: '進め方' }));
  pad.append(el('ul', { class: 'plain', html: ['一台のスマホを回すか、画面を映して、みんなで読みます。せりふは交代で読むと楽しくなります。', '選ぶところでは「自分なら」を一言ずつ聞いてから、多数決か、いちばん意見が割れたほうを選びます。', '途中で二回ほど「ここで少し話そう」の札が出ます。', '最後に聖書を読み、問いを分かち合い、祈ります。'].map(x => '<li>' + x + '</li>').join('') }));
  pad.append(el('h2', { class: 'sec', text: '約束' }));
  pad.append(el('ul', { class: 'plain', html: ['湊や千尋の話として話すだけでかまいません。自分の体験を話すかどうかは、本人が決めます。', 'いつでも「パス」と言えます。理由は聞きません。', '性的な経験や心の傷について、告白を求めません。', '助言より先に、最後まで聞きます。', 'ここで聞いたことは、ここに置いて帰ります。', '第4駅と第7駅は重い話題です。集まる人を思い浮かべて、進行役が選んでください。'].map(x => '<li>' + x + '</li>').join('') }));
  p('このモードでは、選んだこともメモも、端末に何も残りません。');
  pad.append(el('div', { class: 'row' }, el('button', { class: 'btn', text: '駅をえらぶ', on: { click: () => K.map() } })));
  K.screen(pad, true);
};

/* ---------- 途中のメニュー ---------- */
K.menu = function(){
  if (!K.playing || K.$('#pmenu')) return;
  const m = el('div', { class: 'modal', id: 'pmenu' }), sh = el('div', { class: 'sheet' }, el('h3', { text: 'ひと休み' }));
  const b = (t, fn, ghost) => sh.append(el('div', { class: 'row' }, el('button', { class: 'btn wide' + (ghost ? ' ghost' : ''), text: t, on: { click: () => { m.remove(); fn && fn(); } } })));
  b('つづける'); b('次の選択まで早送り', () => { K.fast = true; K.release(); }, true);
  b('これまでの文章を読む', () => { const d = el('div', { class: 'log', html: K.logs.slice(-40).map(l => '<p><b>' + K.esc(l[0]) + '</b>' + K.esc(l[1]) + '</p>').join('') || '<p>まだありません</p>' }); K.card({ title: 'これまで', html: d.outerHTML }).catch(() => {}); }, true);
  b('音を' + (K.S.set.bgm || K.S.set.amb || K.S.set.sfx ? '消す' : '出す'), () => { const on = !(K.S.set.bgm || K.S.set.amb || K.S.set.sfx); K.S.set.bgm = on ? .5 : 0; K.S.set.amb = on ? .5 : 0; K.S.set.sfx = on ? .7 : 0; K.applySet(); K.save(); }, true);
  b('路線図へもどる（この駅はやり直しになります）', () => K.abortRun(), true);
  m.append(sh); K.ui.append(m);
};

/* ---------- 起動 ---------- */
function start(d){
  K.dom(); K.session = Date.now(); K.load(d);
  K.art.init(K.$('#bg')); K.art.preload(); K.$('#bg').addEventListener('click', e => { if (!K.$('.panel') && K.tapScene(e.clientX, e.clientY)) return; K.$('#box').click(); }); K.initDeco(); K.initTouch();
  K.$('#bmenu').addEventListener('click', () => { K.audio.init(); K.menu(); });
  K.title(); K.fromLink();
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => (K.S.set.nosave || K.mode === 'group') ? {} : { S: K.S });
if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
})();
