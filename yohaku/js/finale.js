/* 終章 灯町の夜景 — 三月最後の金曜、千尋の部屋の食卓
   それまでの駅で選んだことが、食卓の場面としてよみがえる(通った駅の数だけ)。
   結びは三とおり。どれが上、ということはない。 */
(function(){
'use strict';
const el = K.el;
K.playFinale = async function(){
  K.dead = false; K.closeScreen(); K.tidy(); K.logs = []; K.pov = ''; K.playing = 9; K.audio.init(); K.audio.resume();
  try {
    const f = (n, k, d) => K.flag(n, k, d);
    const tb = f(3, 'table', {}); const guests = 3 + (tb.maho ? 1 : 0) + (tb.satomi ? 1 : 0) + (f(8, 'curious') ? 1 : 0);
    await K.scene('table', { seats: Math.min(6, guests), amb: 'cafe', bgm: 'table' }); K.chip('灯町', '三月 最後の金曜');
    K.boxHide(false);
    await K.n('三月、最後の金曜。千尋の部屋の、小さな食卓。');
    await K.n('土鍋は、里見さんのを借りた。椅子が足りなくて、段ボール箱に座布団をのせた。');
    { const p = K.sideLine && K.sideLine('pot'); if (p) await K.n(p); }
    if (K.run(1)){
      const r = f(1, 'reply');
      if (r === 'honest') await K.n('乾杯の音頭は、美緒がとった。「内定の夜、『喜べなくていいよ』って言えたのは、湊が先にほんとのことを言ってくれたからだよ」');
      else if (r === 'warm' || r === 'stamp') await K.n('美緒が、湊のとなりに座る。「あの夜ね、ほんとは湊に一番に言いたかったんだ」。湊は、箸を止めた。「……知らなかった」');
      else await K.n('美緒と湊は、少し離れて座っている。けれど鍋が煮えるころには、同じ皿の豆腐を取り合っていた。');
      if (f(1, 'talked')) await K.n('千尋が、湊に目で合図する。六月の川沿いのことを、二人とも覚えている。');
    }
    if (K.run(2)){
      await K.n(f(2, 'choice') === 'move' ? '千尋はこの部屋を、来週引き払う。「ひだまりの家、海の近くなんだって。落ち着いたら、みんなで来て」' : '千尋は四月も、同じ会社の同じ机に座る。「新人が三人来るの。教えるのが、楽しみになってきた」');
      await K.n(f(2, 'mom') ? '母からは今日、「半年、ありがとう。美咲、受かったよ」と届いた。' : '母には、まだ聞けていないことがある。四月になる前に、電話しようと思っている。');
    }
    if (K.run(3)){
      if (tb.maho) await K.say('maho', 's', '教会の人の鍋って、ふつうにおいしいのが、ずるい。');
      if (tb.satomi) await K.say('satomi', 's', 'うちの土鍋、今年いちばん働いてるわ。');
      K.hide();
    }
    if (K.run(7) || K.run(3)){
      await K.n('タブレットの画面に、病室の遥が映っている。髪を短く切った。');
      await K.say('haruka', 's', 'いいなあ、鍋。退院したら、第二金曜は私の席ね。');
      await K.n('治療は、まだ続いている。'); K.hide();
    }
    if (K.run(4)){
      const e = f(4, 'end');
      if (e === 'stayed') await K.n('怜とは、少し距離を置いている。湊は月に一度、岳先輩と話す時間を持つようになった。今夜は、よく笑っている。');
      else await K.n('怜は来ていない。けれど湊のスマホには、きのうのやりとりが残っている。「ゆっくり話せてよかった。約束、もう一回ふたりで決め直そう」');
    }
    if (K.run(8) || K.run(5)){
      if (f(8, 'curious')){ await K.n('玄関のチャイムが鳴った。陸が、コンビニの袋を下げて立っている。'); await K.say('riku', 'a', '飯だけな。祈るとこは、見てるだけでいいか。'); K.hide(); }
      else if (f(8, 'def', 3) < 2) await K.n('陸からは、写真が一枚届いた。バイト先のまかないのカツ丼。「そっちの鍋より、こっちのほうがうまい」');
      else await K.n('陸からの返事は、まだ短い。それでも湊は今日も、用事のない連絡を一つ送った。');
    }
    if (K.run(6)){
      if (f(6, 'asked')) await K.n('三好さんが、白菜の漬物を持たせてくれた。ふたに付箋。「千尋ちゃん　無理は禁止」');
      else { await K.say('gaku', 's', '今日は、千尋が最後に動け。皿は俺が配る。'); K.hide(); }
    }
    await K.n(K.run(7) ? '食前の祈りは、千尋が短く祈った。遥の名前を呼ぶとき、声が少し揺れた。だれも、急がせなかった。' : '食前の祈りは、岳先輩が短く祈った。');
    await K.n('窓の外に、灯町の夜景が広がっている。');
    { const p = K.sideLine && K.sideLine('stars'); if (p) await K.n(p); }
    K.boxHide(true);
    await new Promise(res => {
      const pad = el('div', { class: 'pad' }, el('h2', { class: 'sec', text: '八枚の切符' }));
      const strip = el('div', { class: 'strip', tabindex: 0 }); for (let n = 1; n <= 8; n++) strip.append(K.ticket(n)); pad.append(strip);
      pad.append(el('p', { class: 'note', text: '横にすべらせると、沿線の夜景がつながります。通過した駅の切符は、暗いままです。いつでも戻って乗れます。' }));
      for (let n = 1; n <= 8; n++){ const e = K.S.eps[n]; if (e && e.note) pad.append(el('p', { html: '<b style="color:var(--glow)">' + K.ST[n].name + '</b>　' + K.esc(e.note) })); }
      const b = el('button', { class: 'btn wide', text: 'つぎへ', on: { click: res } }); pad.append(el('div', { class: 'row' }, b)); K.screen(pad, true); if (K.T.auto) setTimeout(() => b.click(), 0);
    });
    const helpAsked = [f(1, 'talked'), f(6, 'asked'), f(4, 'called') || f(4, 'talk'), f(5, 'listened'), f(2, 'mom')].filter(Boolean).length;
    const last = helpAsked >= 3 ? 'あなたは何度か、だれかに「助けて」と言い、だれかの事情を聞きました。食卓の椅子は、そうやって一脚ずつ増えていきました。'
      : helpAsked >= 1 ? 'あなたは、ときどき一人で抱え、ときどきだれかに頼りました。どちらの夜にも、帰り道は続いていました。'
      : 'あなたは、多くを一人で抱えて歩きました。それでも食卓には、あなたの席が先に用意されていました。';
    await new Promise(res => {
      const pad = el('div', { class: 'pad' }, el('h2', { class: 'sec', text: '帰り道の余白' }));
      ['復活の日、二人の弟子が、エルサレムからエマオという村へ向かう道を、暗い顔で歩いていました。そこへイエスご自身が近づいて、一緒に歩きはじめられました。けれども二人には、それがイエスだと分かりませんでした。分かったのは、日が傾いて村に着き、一緒に食卓に着いて、パンが裂かれたときです。',
        '祝えない夜にも、祈れない帰り道にも、気づかないうちに、ともに歩いてくださる方がいます。', last].forEach((t, i) => pad.append(el('p', { text: t })));
      pad.children[1].after(el('div', { class: 'gist', html: '<b>ルカの福音書 24章13〜35節(本文の引用ではなく、要旨です)</b>上の段落は、エマオへの道の出来事を短くまとめたものです。' }));
      pad.append(el('blockquote', { class: 'verse', html: '私たちは愛しています。神がまず私たちを愛してくださったからです。<cite>ヨハネの手紙第一 4章19節</cite>' }), el('div', { class: 'cr', text: K.CR }),
        el('p', { style: 'text-align:center;margin-top:1.4rem;font-family:var(--f-serif);color:var(--glow)', text: '第一シーズン　八駅の物語　おわり' }),
        el('p', { class: 'note', text: '路線図から、どの駅にも「ひと駅戻る」ことができます。別の選択をした未来や、相手の側から見た同じ夜が待っています。' }));
      const b = el('button', { class: 'btn wide', text: '路線図へ', on: { click: res } }); pad.append(el('div', { class: 'row' }, b)); K.screen(pad, true); K.audio.bgm('hope'); if (K.T.auto) setTimeout(() => b.click(), 0);
    });
    K.S.fin = true; K.save(); window.kTrack&&kTrack('game/yohaku/end');
  } catch(e){ if (e !== K.ABORT){ K.T.errors.push(String(e && e.stack || e)); console.error(e); } }
  K.playing = 0; K.dead = false; K.tidy(); K.audio.amb(null); K.audio.bgm('dusk'); K.art.scene('title'); K.map();
};
})();
