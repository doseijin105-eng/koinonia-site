/* ふたりの写真(協力) — 一台のスマホを交互に持ち、別べつの写真を見て、言葉だけで伝え合う。最後に、二枚を並べる。
   ・相手の写真は、自分の番のあいだ、画面のどこにも置かない(試験で確かめる)
   ・記録は残さない。架空の人物の写真について話すだけで、参加者自身の経験はたずねない */
(function(){
'use strict';
const el = K.el;
const CASES = [
  { id: 'c1', title: '同じ店？', q: '二枚に、共通して写っているものは？（二つ）', multi: 2, opts: ['窓のわく', '赤いランプ', '黒板', '壁の時計', 'コスモスの花', '二皿のオムライス'], ans: ['窓のわく', '赤いランプ'],
    a: { src: 'ph_p1', W: 900, H: 1200, alt: 'Aの写真', text: 'テーブルをかこむ六人の集合写真。左の壁に黒板。右上に窓のわくと、赤いランプ。テーブルにコスモスの花と、大きなオムライス。' },
    b: { src: 'ph_p2', W: 980, H: 830, alt: 'Bの写真', text: '青いエプロンの人が、オムライスを二皿運んでいる。顔は、写真の上に切れている。左上に窓のわくと、赤いランプ。右の壁に時計。' },
    after: '二枚は、同じ窓の、右と左でした。つなげると、写真に写っていなかった「運ぶ人」が見えてきます。' },
  { id: 'c2', title: 'どちらが先？', q: '先に撮られたのは、どちら？', opts: ['Aが先', 'Bが先', '同じとき'], ans: ['Aが先'],
    a: { src: 'ph_d2', W: 800, H: 800, alt: 'Aの写真', text: '湯気の立つスープ。となりに、半分食べたサラダ。ろうそくは長め。グラスの水は八分目。伝票のしるしは二つ。' },
    b: { src: 'ph_d4', W: 800, H: 800, alt: 'Bの写真', text: 'オムライスに「おつか」。小皿に「れ」。ろうそくは短い。グラスの水は三分の一。伝票のしるしは四つ。' },
    after: 'ろうそくの長さ、グラスの水、伝票のしるし。一枚では分からないことが、二枚をくらべると分かります。' },
  { id: 'c3', title: '折れた紙', q: 'この紙を書いた人は、次の集まりに——', opts: ['誘ってほしい', '誘わないでほしい', 'どちらとも書いていない'], ans: ['誘ってほしい'],
    a: { paper: ['今日は、', '人の多い場所が', 'すこし しんど……'], text: '付せんの左半分。「今日は、人の多い場所が、すこし しんど……」で切れている。' },
    b: { paper: ['……いので', '先に帰ります。', 'また誘ってください。'], text: '付せんの右半分。「……いので、先に帰ります。また誘ってください。」' },
    after: '半分だけ読むと、「人の多い場所がしんどい人」に見えます。全部読むと、「今日は」と「また誘って」がありました。' },
  { id: 'c4', title: 'うしろの席', q: 'うしろの席の人は、どこから帰るところ？', opts: ['教会', '仕事', '買い物', '手がかりがない'], ans: ['教会'],
    a: { src: 'ph_mado', W: 900, H: 1200, crop: { x: 0, y: 150, w: 900, h: 700 }, alt: 'Aの写真', text: '夜の電車の窓。スマホをかまえた人が映っている。そのうしろ、二つ離れた席に、紺のコートの人。ひざの上に、二つ折りの白い紙。' },
    b: { src: 'ph_shanai', W: 1700, H: 1200, alt: 'Bの写真', text: '夜の電車の中。右の席に、紺のコートの人がひとり。ひざの上に、教会の週報。十字架のしるしと「礼拝」の字が見える。' },
    after: '窓の写真だけでは、うしろの人は「だれか」でした。車内の写真とあわせると、同じ教会から、ひとりで帰る人だと分かります。' }
];
function view(side, c){
  const d = c[side];
  if (d.paper) return el('div', { class: 'fpaper', 'data-coop': side }, el('div', { class: 'fnote' }, el('div', { class: 'fmid' }, ...d.paper.map(t => el('span', { text: t })))));
  const o = { src: d.src, W: d.W, H: d.H, alt: d.alt, text: { thumb: d.text } }; if (d.crop){ o.crop = Object.assign({}, d.crop); o.full = Object.assign({}, d.crop); }
  const st = K.photo.stage(o); st.root.dataset.coop = side; return st.root;
}
K.coop = {
  CASES,
  menu(){
    K.dead = false; K.tidy(); K.closeScreen();
    const root = el('div', {});
    root.append(el('button', { class: 'back', 'data-act': 'back', on: { click: () => K.map() } }, '← 路線図へ'), el('h1', { text: 'ふたりの写真' }),
      el('p', { class: 'lead', text: '二人(または二組)で遊びます。一台のスマホを交互に持ち、別べつの写真を見て、言葉だけで伝え合います。相手には、画面を見せません。' }),
      el('p', { class: 'note', text: '記録は残りません。写真の中の人について話すだけで、自分の経験を話す必要はありません。' }));
    CASES.forEach((c, i) => root.append(el('button', { class: 'stn', 'data-case': c.id, on: { click: () => K.coop.run(i) } }, el('span', { class: 'dot', text: String(i + 1) }), el('span', { class: 'nm' }, el('b', { text: c.title })), el('span', { class: 'tt' }, c.q))));
    K.screen(root, 'coops');
  },
  async run(i){
    const c = CASES[i]; K.dead = false; K.closeScreen(); K.tidy(); K.art.scene('train', {});
    try {
      for (const side of ['a', 'b']){
        const nm = side === 'a' ? 'Aさん' : 'Bさん', other = side === 'a' ? 'Bさん' : 'Aさん';
        await K.card({ id: 'coop.pass', tag: c.title, title: nm + 'の番', body: [nm + 'だけが、画面を見てください。' + other + 'は、目をそらしていてください。', '見たものを、あとで言葉だけで伝えます。写真は見せません。'], btn: nm + 'が見る' });
        await K.P(res => {
          const Z = K.pz({ title: nm + 'の写真', lead: '見えるものを、おぼえる。', cls: 'photop', noThink: 1 });
          Z.body.append(view(side, c));
          K.T.shown.push(['coop', c.id, side, K.$$('[data-coop]').map(n => n.dataset.coop).join('')]);
          const b = el('button', { class: 'btn sm', 'data-act': 'next', on: { click: () => { Z.close(); res(); } } }, 'かくして、' + (side === 'a' ? 'Bさんに渡す' : 'ふたりで話す'));
          Z.foot.append(el('span', { class: 'note', text: '渡す前に、かならず「かくす」。' }), b);
          if (K.T.auto) setTimeout(() => b.click(), 0);
        });
      }
      await K.card({ id: 'coop.talk', tag: c.title, title: 'ふたりで話す', body: ['画面は、まだ見せ合いません。', 'Aさんから順に、見えたものを言葉で伝えてください。聞く人は、分からない所を質問してかまいません。', '話し終わったら、ふたりで答えを選びます。'], btn: '答えを選ぶ' });
      const need = c.multi || 1, picked = []; let ok = false;
      while (!ok){
        picked.length = 0;
        for (let k = 0; k < need; k++){ const v = await K.choose(c.opts.filter(o => !picked.includes(o)).map(o => ({ t: o, v: o })), { id: 'coop.' + c.id + '.' + k, hd: c.q + (need > 1 ? '　' + (k + 1) + ' / ' + need : '') }); picked.push(v); }
        ok = c.ans.every(a => picked.includes(a)) && picked.length === c.ans.length;
        if (!ok){ await K.n('まだ、しっくりこない。もう一度、言葉で確かめ合ってみよう。どちらかが、言い忘れていることはないだろうか。'); if (K.T.auto) break; }
      }
      await K.P(res => {
        const Z = K.pz({ title: '二枚を、並べる', lead: c.after, cls: 'photop', noThink: 1 });
        Z.body.append(el('div', { class: 'cooprev' }, view('a', c), view('b', c)));
        const b = el('button', { class: 'btn sm', 'data-act': 'next', on: { click: () => { Z.close(); res(); } } }, 'とじる'); Z.foot.append(el('span'), b);
        if (K.T.auto) setTimeout(() => b.click(), 0);
      });
      await K.card({ id: 'coop.end', tag: 'ふりかえり', title: '言葉だけで伝えて、どうでしたか', body: ['相手に見えているものは、自分には見えません。自分に見えているものは、相手には見えません。', '「写っていないこと」を、相手に聞いてみましたか。'], btn: '終わる' });
    } catch(e){ if (!(e && e.abort)){ K.T.errors.push('coop: ' + (e && e.stack || e)); console.error(e); } }
    K.dead = false; K.tidy(); K.coop.menu();
  }
};
})();
