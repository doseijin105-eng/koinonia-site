/* きょうの1面:日付から、その日だけの面を作るための共通の部品。使い方と きまり:docs/games/kyou.md
   - 同じ日なら、だれの端末でも同じ面になる(サーバーは使わない。日付から作った数をもとに、ゲームが面を組み立てる)
   - 記録はこの端末だけ(localStorage の koinonia.kyou.v1)。遊んだ日は「これまで何日」だけを数え、休んでも0にもどさない */
window.KKyou=(function(){
  'use strict';
  var KEY='koinonia.kyou.v1',YOBI=['日','月','火','水','木','金','土'];
  var fake=/[?&]kyou=(\d{4})-(\d\d)-(\d\d)/.exec(location.search);   // 確認用:?kyou=2027-01-03 でその日の面
  function now(){return fake?new Date(+fake[1],fake[2]-1,+fake[3],12):new Date()}
  function two(n){return (n<10?'0':'')+n}
  function day(){var d=now();return d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate())}
  function all(){try{var o=JSON.parse(localStorage.getItem(KEY)||'{}');return o&&typeof o==='object'?o:{}}catch(e){return {}}}
  // きょうの記録。n=いちばん少ない手数(まだなら0)、par=最短、days=これまでに解いた日数
  function get(id){var r=all()[id]||{};return r.d===day()?{n:r.n|0,par:r.par|0,days:r.days|0}:{n:0,par:0,days:r.days|0}}
  // key=その面の日付(DAY.k)。遊んでいるうちに日付がかわったときも、始めた日の記録になる
  function done(id,n,par,key){var o=all(),r=o[id]||{days:0},t=key||day();if(r.d>t)return get(id);if(r.d===t)r.n=Math.min(r.n||n,n);else r={d:t,n:n,days:(r.days|0)+1};r.par=par;o[id]=r;try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}return get(id)}
  // 日付とゲームの名前から決まる、いつも同じ順番の乱数
  function rng(id){var s=id+'/'+day(),h=2166136261;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);
    return function(){h=h+0x6D2B79F5|0;var t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
  function week(){return now().getDay()}                       // 0=日 … 6=土
  function hard(){return (now().getDay()+6)%7}                  // 0=月(やさしい) … 6=日(むずかしい)
  function label(){var d=now();return (d.getMonth()+1)+'/'+d.getDate()+'('+YOBI[d.getDay()]+')'}
  // 結果を知らせる文を、共有かコピーで渡す。どちらもできなければ false
  function share(text,url){url=url||location.origin+location.pathname;
    if(navigator.share)return navigator.share({text:text+'\n'+url}).then(function(){return 'share'},function(){return ''});
    if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(text+'\n'+url).then(function(){return 'copy'},function(){return ''});
    return Promise.resolve('')}
  return {day:day,get:get,done:done,rng:rng,week:week,hard:hard,label:label,share:share};
})();
