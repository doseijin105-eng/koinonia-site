/* 帰り道の余白 Ⅳ — 絵の出し入れ(背景・人物・クック)。
   背景と人物の立ち絵は前作の絵、クックは共通素材集の正式な絵。写真の絵(ph_*)は、この作品のために描いて焼いたもの。 */
(function(){
'use strict';
const A = K.art = { name: '' };
const CH = A.CH = {
  chihiro: { n: '千尋', col: '#9db0f0', pt: 'nsd' },
  haruka:  { n: '遥', col: '#f3c7b0', pt: 'nsc' },
  minato:  { n: '湊', col: '#b9c8d6', pt: 'nsa' },
  gaku:    { n: '岳先輩', col: '#b5bbe0', pt: 'nsd' },
  satomi:  { n: '里見さん', col: '#e3a9bd', pt: 'nsa' },
  maho:    { n: '真帆', col: '#8fd6d2', pt: 'nsd' },
  miyoshi: { n: '三好さん', col: '#cfd4a8', pt: 'a' },
  hinata:  { n: '日向', col: '#f2b078', av: 1 },
  saku:    { n: '朔', col: '#9aa8d8', av: 1 },
  honoka:  { n: '帆花', col: '#f1dc93', av: 1 },
  sawa:    { n: '佐和さん', col: '#9cc0ea', av: 1 },
  yui:     { n: '結', col: '#8ea2d8', av: 1 },
  shop:    { n: '洋食 茜屋', col: '#e0705e', av: 1 },
  bokushi: { n: '牧師先生', col: '#d3d3d3' },
  sys:     { n: '', col: '#aeb9da' }
};
A.nameOf = id => (CH[id] ? CH[id].n : id);
A.portrait = function(id, face){
  const c = CH[id]; if (!c || !c.pt) return '';
  const f = c.pt.includes(face) ? face : c.pt[0];
  return '<img src="' + K.img('ch_' + id + '_' + f) + '" alt="">';
};
const AV_IMG = { chihiro: 1, haruka: 1, minato: 1, gaku: 1, satomi: 1, maho: 1, miyoshi: 1, hinata: 1, saku: 1, honoka: 1, sawa: 1, yui: 1, shop: 1 };
A.avatar = function(id){
  const c = CH[id] || CH.sys;
  if (AV_IMG[id]) return '<span class="av" style="--c:' + c.col + '"><img src="' + K.img('av_' + id) + '" alt=""></span>';
  return '<span class="av" style="--c:' + c.col + '"><i>' + K.esc((c.n || '・').slice(0, 1)) + '</i></span>';
};
A.cook = (pose, cls) => '<img class="cook ' + (cls || '') + '" src="' + K.img('cook_' + (pose || 'hello')) + '" alt="土星うさぎのクック">';

/* 背景。name は絵の名前。o.dim で暗さ、o.pos で見せる位置 */
const BG = {
  train: 'bg_train_night', train_dusk: 'bg_train_dusk', platform: 'bg_platform', church: 'bg_church_night', church_day: 'bg_church_day',
  room: 'bg_room_night', street: 'bg_street_night', kitchen: 'bg_kitchen', desk: 'bg_desk',
  akaneya: 'ph_bg_akaneya', hall: 'ph_bg_hall', shop: 'ph_bg_shop', dawn: 'ph_bg_title', river: 'ph_bg_river'
};
A.scene = function(name, o){
  o = o || {}; A.name = name;
  const bg = K.$('#bg'), f = BG[name] || BG.train;
  bg.style.backgroundImage = 'url(' + K.img(f) + ')';
  bg.style.backgroundPosition = o.pos || 'center';
  bg.className = 'bg-' + name + (o.dim ? ' dim' : '');
};
})();
