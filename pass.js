/* コイノニアのゲーム共通「通行手形」
   - 「この端末で、このゲームを遊んだ」という印だけを localStorage の koinonia.pass.v1 に残します。
   - 書くのはゲームの id だけです。点数・日時・名前・選んだことは書きません。どこにも送りません。
   - ほかのゲーム(『帰り道の余白』の「灯りの町」など)が、同じ端末・同じサイトの中でこの印を読みます。
   - 開いただけでは付けず、画面を3回たたく(またはキーを押す)と付けます。
   使い方: <script src="/pass.js" defer></script>
     id はフォルダ名から決まります。ちがう名前にするときは data-id、ページの一部だけがゲームのときは data-in を付けます。
     例: <script src="/pass.js" defer data-id="sheep" data-in="#game"></script>
   形: {"v":1,"games":{"noah-ark":1,"jonah":1}}  読む側は、games の中に id があるかだけを見ます。
   仕様:docs/games/pass.md */
(function(){
  var KEY = 'koinonia.pass.v1', me = document.currentScript, d = (me && me.dataset) || {};
  var id = d.id || (location.pathname.replace(/\/index\.html$/, '/').match(/([a-z0-9-]+)\/$/) || [])[1], n = 0;
  if (!id) return;
  function read(){
    try { var p = JSON.parse(localStorage.getItem(KEY) || 'null'); if (p && typeof p === 'object' && p.games && typeof p.games === 'object') return p; } catch (e) {}
    return { v: 1, games: {} };
  }
  function off(){ ['pointerup', 'keydown'].forEach(function(t){ window.removeEventListener(t, hit, true); }); }
  function hit(e){
    if (!e.isTrusted || e.repeat) return;
    if (d.in && !(e.target && e.target.closest && e.target.closest(d.in))) return;
    if (++n < 3) return;
    off();
    try { var p = read(); if (!p.games[id]) { p.games[id] = 1; localStorage.setItem(KEY, JSON.stringify(p)); } } catch (e2) {}
  }
  if (read().games[id]) return;
  ['pointerup', 'keydown'].forEach(function(t){ window.addEventListener(t, hit, true); });
})();
