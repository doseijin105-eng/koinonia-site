/* 最後の椅子 ― link.js
   1) 手わたした物:前の週にしたことが、第8話の札や場面に効いたとき、どの週のことかを見せる
   2) 始まりの一場面(物語の1周目に一度だけ)
   3) 初めての人への手引き(はじめて出る操作で一度だけ、さわる所に丸い印) */
'use strict';
(function () {
  const K = window.K, $ = K.$, A = K.art;
  const L = {
    dep: ['dep', () => 1, '代理を、本人に聞いて決めた'], map: ['map', () => 3, '奏が、自分の案を、自分で説明した'], yen: ['yen', () => 6, '予備費を、その場で使えるようにした'],
    ask: ['ask', () => 4, '「わからない」と言って、調べて返した'], box: ['box', () => 7, '言いにくいことを聞く、3分を作った'], svn: ['svn', () => 2, '恵と、七つ数える約束をした'], tag: [null, f => f.tag === true ? 1 : 2, '奏の名札を、用意した'] };
  /* えらべる札に付ける一行 */
  K.from = id => { const x = L[id]; if (!x) return ''; if (K.bagRun) return x[0] ? '鞄から　' + K.BAG.find(b => b.id === x[0]).t : ''; return '第' + x[1](K.S.f) + '話　' + x[2]; };
  /* 札ではない場面で、絵の上に短く出す(流れは止めない) */
  K.link = id => { const t = K.from(id); if (!t || K.auto) return; const o = $('#link'); if (o) o.remove(); const d = K.h('div', '', '<small>手わたした物</small>' + K.esc(t)); d.id = 'link'; K.el.stage.appendChild(d); setTimeout(() => d.remove(), 3600); };

  K.prologue = async function () {
    if (K.auto || K.ff || K.al.ct.pro) return;
    const g = Object.assign(K.lodge8(), { chairs: 'rows', people: [{ who: 'kanade', x: 5.1, y: 4.9, dir: 'S', stand: true, emote: 'dots', mood: 'w' }, { who: 'rin', x: 1.95, y: 2.1, dir: 'E', stand: true }, { who: 'megumi', x: 6.6, y: 3.0, dir: 'S', stand: true }, { who: 'guest', x: 3.1, y: 2.4, dir: 'W' }, { who: 'guest2', x: 4.3, y: 3.3, dir: 'W' }] });
    K.unscreen(); K.clearPanel(); K.log = []; K.audio.bgm('rain'); K.scene(A.lodge(g), 'rainy pro'); K.hud({ title: 'ある雨の日', clock: '13:15' });
    await K.n('青年合宿の当日。外は雨。開会まで、あと45分。\nバス停には、傘の足りない人が六人。会計の担当は、まだ電車の中。');
    await K.say('kanade', 'w', '……これ、だれが、決めていいんでしょう');
    await K.n('みんなが、責任者をさがして、部屋を見まわした。\n責任者は、あなた。あなたはいま、ここにいない。');
    await K.sys('この45分に残るのは、それまでの8週間で、あなたが手わたした物だけです。');
    K.al.ct.pro = 1; K.saveAl(); K.scene('', ''); K.clearPanel();
  };

  /* ふりかえりの「ほかの人の席から」:名前の横に、小さな写真を添える */
  K.voiceHTML = v => { const w = Object.keys(K.art.cast).find(k => k !== 'me' && K.art.cast[k].name === v[0]); return `<div class="view${w ? ' vf' : ''}">${w ? `<span class="vp" aria-hidden="true">${K.art.face(w, 'n')}</span>` : ''}<b>${K.esc(v[0])}</b><span>${K.esc(K.tt(v[1])).replace(/\n/g, "<br>")}</span></div>`; };
  /* 感想の入口。さわったときだけ、別の画面でGoogleフォームが開く(ゲームからは何も送らない) */
  K.fbHTML = t => `<a class="go2 fb" target="_blank" rel="noopener noreferrer" href="https://docs.google.com/forms/d/e/1FAIpQLSc6YaFFRYaTUv_Qp9GB1eCB71IPKtZz9Tjc6NPLDZqMoHYL-g/viewform?usp=pp_url&amp;entry.338812382=${encodeURIComponent('最後の椅子')}">${t || '感想を書く'}<small>アンケート・3〜4分・名前は書きません</small></a>`;

  /* 手引き:kind ごとに一度だけ */
  K.coach = function (kind, sel, t) {
    if (K.auto || K.mode !== 'story' || K.S.run !== 1 || K.al.ct[kind]) return;
    const e = $(sel); if (!e) return; const app = K.el.stage.parentNode, a = app.getBoundingClientRect(), r = e.getBoundingClientRect();
    const old = $('#coach'); if (old) old.remove(); const d = K.h('div', '', '<i></i>' + (t ? '<b>' + K.esc(t) + '</b>' : '')); d.id = 'coach'; d.setAttribute('aria-hidden', 'true');
    if (getComputedStyle(app).position === 'static') app.style.position = 'relative';
    const x = r.left + r.width / 2 - a.left; d.style.left = x + 'px'; d.style.top = (r.top + r.height / 2 - a.top) + 'px'; if (x > a.width * 0.6) d.className = 'lf'; app.appendChild(d);
    const off = () => { d.remove(); K.al.ct[kind] = 1; K.saveAl(); document.removeEventListener('pointerdown', off, true); document.removeEventListener('keydown', off, true); };
    document.addEventListener('pointerdown', off, true); document.addEventListener('keydown', off, true);
  };
})();
