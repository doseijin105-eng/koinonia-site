/* 帰り道の余白 Ⅳ — 車窓の絵巻(17〜20時の街を左右に行き来する)と、車窓の手帳(事実・推測・聞きたいこと) */
(function(){
'use strict';
const el = K.el;
const T0 = 1020, MIN = 180;            // 17:00 から 180分
K.hm = m => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');

/* 小さな人影(絵巻の上で動く)。c: 服, h: 髪, ap: エプロン */
K.fig = function(c, h, ap, cls){
  return '<svg class="fig ' + (cls || '') + '" viewBox="0 0 24 44" width="18" height="33" aria-hidden="true"><ellipse cx="12" cy="42" rx="9" ry="2" fill="#000" opacity=".25"/><rect x="5" y="16" width="14" height="24" rx="6" fill="' + c + '"/>' + (ap ? '<rect x="7.5" y="20" width="9" height="18" rx="2" fill="#3e6fb6"/>' : '') + '<circle cx="12" cy="9" r="7" fill="#f6d8c4"/><path d="M5,9A7,7 0 0 1 19,9Q12,4 5,9Z" fill="' + h + '"/></svg>';
};
const VIG = {      // 札を正しい時刻に置くと、動く場面
  f_promise: { at: 1020, y: 62, html: () => '<span class="vg ride">' + K.fig('#f3e8d2', '#a9744e', 1) + '<i class="bike"></i></span>', say: '夕日の橋を、自転車が渡っていく。' },
  f_sudden: { at: 1080, y: 56, html: () => '<span class="vg group">' + ['#37497a', '#f1dc93', '#e8894a', '#a9acb2', '#7d848c'].map((c, i) => K.fig(c, ['#4a3a36', '#3a2c2c', '#9a6a44', '#4b372e', '#26232a'][i])).join('') + '</span>', say: '教会の扉の前に、五つの影。' },
  f_said: { at: 1082, y: 34, html: () => '<span class="vg bub">「声をかけなくていいよ」</span>', say: '扉の前で、ひとつの言葉が決まった。' },
  f_knew: { at: 1110, y: 64, html: () => '<span class="vg bub">「千尋は？」</span>', say: '店の戸口で、だれかが足を止めた。' },
  f_carry: { at: 1122, y: 67, html: () => '<span class="vg pace">' + K.fig('#f3e8d2', '#a9744e', 1) + '</span>', say: '窓の中を、青いエプロンが行ったり来たりしている。' },
  f_re: { at: 1130, y: 50, html: () => '<span class="vg kana">れ</span>', say: '入りきらなかった一文字が、小皿にのる。' },
  f_photo: { at: 1140, y: 58, html: () => '<span class="vg flash"></span>', say: '窓が一度、白く光った。' },
  f_all: { at: 1143, y: 36, html: () => '<span class="vg bub">「全員集合！」</span>', say: '言葉が、夜の街へ飛んでいく。' },
  f_yui: { at: 1095, y: 70, html: () => '<span class="vg walk">' + K.fig('#2c3f6e', '#5a4038') + '</span>', say: '坂道のずっと後ろを、だれかがひとりで歩いている。' }
};
K.VIG = VIG;

/* 絵巻の窓。o.h: 高さ(px) */
K.emaki = function(o){
  o = o || {};
  const h = o.h || 150, w = h * 6, E = { h, w, ppm: w / MIN };
  const inner = el('div', { class: 'emi', style: `width:${w}px;height:${h}px` }, el('img', { src: K.img('ph_emaki'), alt: '', draggable: 'false' }));
  const over = el('div', { class: 'emo' }); inner.append(over);
  const ruler = el('div', { class: 'emr', style: `width:${w}px` });
  for (let m = 0; m <= MIN; m += 15) ruler.append(el('span', { class: m % 60 ? '' : 'hr', style: `left:${m * E.ppm}px`, text: m % 30 ? '' : K.hm(T0 + m) }));
  const view = el('div', { class: 'emv', tabindex: '0', role: 'group', 'aria-label': '車窓。左右に滑らせると、17時から20時の街を行き来できます' }, el('div', { class: 'emw', style: `width:${w}px` }, inner, ruler));
  const now = el('div', { class: 'emnow', 'aria-live': 'off' });
  E.root = el('div', { class: 'emk' }, view, now); E.view = view; E.over = over; E.ruler = ruler;
  E.x = m => (m - T0) * E.ppm;
  const upd = () => { const c = view.scrollLeft + view.clientWidth / 2; now.textContent = K.hm(T0 + Math.round(K.clamp(c / E.ppm, 0, MIN))) + ' ごろ'; };
  view.addEventListener('scroll', upd);
  E.go = (m, anim) => { const x = E.x(m) - (view.clientWidth || 300) / 2; try { view.scrollTo({ left: x, behavior: anim && !K.calm ? 'smooth' : 'auto' }); } catch(e){ view.scrollLeft = x; } upd(); };
  E.play = id => { const v = VIG[id]; if (!v || over.querySelector('[data-vig="' + id + '"]')) return v; const n = el('div', { class: 'vig', 'data-vig': id, style: `left:${E.x(v.at)}px;top:${v.y}%`, html: v.html() }); over.append(n); return v; };
  E.slot = (m, node) => { node.style.left = E.x(m) + 'px'; ruler.append(node); return node; };
  requestAnimationFrame(upd);
  return E;
};

/* ---------- 車窓の手帳 ---------- */
const state = id => {      // 推測や問いが、いまどうなっているか
  const k = x => K.knows('chihiro', x);
  if (id === 'g_play') return k('f_carry') ? ['ちがった', '写真で、遊びに行ったのではないと分かった。'] : null;
  if (id === 'g_chose') return k('f_promise') ? ['ちがった', '遥の言葉で、店を手伝う約束だったと分かった。'] : ['まだ分からない', '写真には、写っていない。'];
  if (id === 'g_allme') return k('f_means') ? ['ちがった', '日向の言葉で、「その場にいた全員」の意味だったと分かった。'] : ['まだ分からない', '書いた人に、聞いていない。'];
  if (id === 'q_why') return k('f_said') ? ['答えをもらった', '湊の言葉で分かった。'] : ['まだ分からない', 'だれにも、聞いていない。'];
  if (id === 'q_when') return k('f_knew') ? ['答えをもらった', '遥の言葉で分かった。'] : ['まだ分からない', '遥に、聞いていない。'];
  return null;
};
K.board = {
  open(back){
    back = back || K.map;
    const st = K.store(), cards = st.cards = st.cards || {}; let held = null;
    const L = K.learned().chihiro || {};
    const ids = Object.keys(K.FACTS).filter(id => cards[id] || (K.FACTS[id].kind === 'fact' && L[id]));
    ids.forEach(id => { cards[id] = cards[id] || { slot: null }; if (cards[id].box == null) cards[id].box = { fact: 0, guess: 1, ask: 2 }[K.FACTS[id].kind]; });
    const root = el('div', {});
    root.append(el('button', { class: 'back', 'data-act': 'back', on: { click: () => back() } }, '← もどる'), el('h1', { text: '車窓の手帳' }), el('p', { class: 'lead', text: ids.length ? '千尋が、自分で見たこと・人から聞いたことだけが、ここに入ります。時刻のわかる札は、車窓の時間に置けます。置かずに残しても、かまいません。' : 'まだ、何も書かれていません。第1駅を通ると、札が入ります。' }));
    const E = K.emaki({ h: 170 }); root.append(E.root);
    const msg = el('p', { class: 'note bmsg', role: 'status', text: '' }); root.append(msg);
    const timed = ids.filter(id => K.FACTS[id].at > 0 && VIG[id]);
    const slots = {};
    timed.sort((x, y) => K.FACTS[x].at - K.FACTS[y].at); E.ruler.classList.add('tall');
    timed.forEach((id, ti) => {
      const at = K.FACTS[id].at, b = el('button', { style: 'top:' + (22 + (ti % 3) * 29) + 'px', class: 'slot' + (cards[id].slot ? ' full' : ''), 'data-slot': id, 'aria-label': K.hm(at) + 'の場所' + (cards[id].slot ? '(置いた)' : ''), on: { click: () => place(id) } }, K.hm(at));
      slots[id] = E.slot(at, b); if (cards[id].slot) E.play(id);
    });
    const place = sid => {
      if (cards[sid].slot){ E.go(K.FACTS[sid].at, true); msg.textContent = VIG[sid].say; return; }
      if (!held){ msg.textContent = '先に、下の札をひとつ選ぶ。'; return; }
      if (held !== sid){ msg.textContent = 'その時刻ではなさそうだ。札に書いてあることを、もう一度。'; K.audio.sfx('soft'); return; }
      cards[sid].slot = 1; K.save(); slots[sid].classList.add('full'); const v = E.play(sid); K.audio.sfx('snap'); msg.textContent = v.say; held = null; draw();
    };
    const boxes = el('div', { class: 'boxes' });
    const draw = () => {
      boxes.innerHTML = '';
      K.BOXN.forEach((nm, k) => {
        const bx = el('div', { class: 'bbox b' + k }, el('h2', {}, K.BOXI[k] + ' ' + nm));
        ids.filter(id => cards[id].box === k).forEach(id => {
          const F = K.FACTS[id], s = state(id), can = F.at > 0 && VIG[id] && !cards[id].slot;
          const c = el(can ? 'button' : 'div', { class: 'bcard' + (held === id ? ' held' : '') + (cards[id].slot ? ' put' : '') + (s && s[0] === 'ちがった' ? ' off' : ''), 'data-card': id, 'aria-pressed': can ? String(held === id) : null,
            on: can ? { click: () => { held = held === id ? null : id; K.audio.sfx('tap'); msg.textContent = held ? 'この札を、車窓のどの時刻に置く？' : ''; draw(); } } : null },
            el('span', { text: F.t }), F.at > 0 ? el('small', { text: cards[id].slot ? K.hm(F.at) + ' に置いた' : (can ? '時刻のわかる札' : '') }) : null, s ? el('small', { class: 'stt', text: s[0] + '：' + s[1] }) : null);
          bx.append(c);
        });
        if (!ids.some(id => cards[id].box === k)) bx.append(el('p', { class: 'note', text: '(まだ、ない)' }));
        boxes.append(bx);
      });
    };
    draw(); root.append(boxes);
    K.screen(root, 'boards');
    const first = timed.find(id => !cards[id].slot); E.go(first ? K.FACTS[first].at : 1140);
    if (K.T.auto) timed.forEach(id => { if (!cards[id].slot){ held = id; place(id); } });
  }
};
})();
