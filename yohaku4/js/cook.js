/* わっか写真店 — 店番は土星うさぎのクック(正式な共通素材をそのまま使用。色や形は変えず、写真の枠で切れているだけ。しっぽの写真 ph_tail は tools/art/tail.js で描いたもの)
   各駅の足あとを見つけるごとに「セルフタイマー失敗写真集」が一枚ふえる。集めるかどうかは自由。 */
(function(){
'use strict';
const el = K.el;
const PH = [null,
  { bg: 'bg_train_night', tail: 1, y: 34, cap: '走った。しっぽだけ、間に合った。' },
  { bg: 'ph_bg_akaneya', pose: 'oops', x: -56, y: 36, rot: -6, cap: '耳だけ、入った。' },
  { bg: 'bg_desk', tail: 1, flip: 1, y: 44, cap: '反対へ走った。また、しっぽ。' },
  { bg: 'bg_room_night', pose: 'think', x: 62, y: -52, rot: -10, cap: '高すぎた。輪っかだけ。' },
  { bg: 'bg_kitchen', tail: 1, y: 26, cap: '手をふる前に、しっぽが写った。' },
  { bg: 'bg_street_night', pose: 'calm', x: 60, y: 60, rot: -4, cap: '目をとじたら、もう鳴っていた。' },
  { bg: 'bg_church_night', tail: 1, flip: 1, y: 40, cap: 'おじぎをしたら、しっぽになった。' },
  { bg: 'bg_church_day', pose: 'cheer', x: 6, y: 76, rot: -3, cap: 'ばんざいの、手の先。' }
];
K.cookShop = function(){
  K.dead = false; K.tidy(); K.closeScreen(); K.art.scene('shop', {});
  const foot = K.S.foot || {}, n = Object.keys(foot).length, root = el('div', {});
  root.append(el('button', { class: 'back', 'data-act': 'back', on: { click: () => K.map() } }, '← 路線図へ'), el('h1', { text: 'わっか写真店' }));
  root.append(el('div', { class: 'shoph' }, el('span', { html: K.art.cook(n >= 8 ? 'joy' : 'hello') }), el('p', { text: n >= 8 ? '八つとも、見つけてくれたんだね。ぼくの失敗写真集、ぜんぶ見せるよ。はずかしいけど。' : 'いらっしゃい。ぼくは店番のクック。各駅の絵のどこかに、ぼくの足あとがあるよ。見つけると、ここに写真が一枚ふえる。さがさなくても、旅はできるからね。' })));
  root.append(el('h2', { text: 'セルフタイマー失敗写真集　' + n + ' / 8' }), el('p', { class: 'note', text: 'セルフタイマーを押して、走る。いつも、間に合わない。' }));
  const al = el('div', { class: 'album' });
  for (let i = 1; i <= 8; i++){
    const p = PH[i];
    if (!foot[i]){ al.append(el('div', { class: 'pol lock', style: '--r:' + ((i % 3) - 1) * 1.5 + 'deg' }, el('div', { class: 'fr', text: '第' + i + '駅の足あと' }), el('p', { text: '（まだ、ない）' }))); continue; }
    al.append(el('div', { class: 'pol', 'data-ph': i, style: '--r:' + ((i % 3) - 1) * 1.5 + 'deg' }, el('div', { class: 'fr', style: `background-image:url(${K.img(p.bg)});--x:${p.x}%;--y:${p.y}%;--rot:${p.rot}deg`, role: 'img', 'aria-label': p.tail ? 'クックが枠の外へ走りぬけて、白くて丸いしっぽだけが写っている写真' : 'クックが、ほとんど枠の外に切れている写真', html: p.tail ? '<img class="tail' + (p.flip ? ' flip' : '') + '" src="' + K.img('ph_tail') + '" alt="">' : '<img src="' + K.img('cook_' + p.pose) + '" alt="">' }), el('p', { text: i + '枚め　' + p.cap })));
  }
  if (n >= 8) al.append(el('div', { class: 'pol', 'data-ph': 9, style: '--r:1deg;grid-column:1 / -1' }, el('div', { class: 'fr', style: `aspect-ratio:1.6;background-image:url(${K.img('ph_bg_shop')});--x:31%;--y:6%;--rot:0deg`, role: 'img', 'aria-label': 'クックが、写真のまんなかに写っている', html: '<img style="width:38%" src="' + K.img('cook_joy') + '" alt="">' }), el('p', { text: '九枚め　お客さんが、撮ってくれた。はじめて、ぜんぶ入った。——撮る係は、だれかに撮ってもらうまで、写真の外にいる。' })));
  root.append(al, el('p', { class: 'note', text: 'クックの絵は、正式な共通素材です。しっぽの写真だけは、正式な絵のしっぽに合わせて新しく描きました。' }));
  K.screen(root, 'shops');
};
})();
