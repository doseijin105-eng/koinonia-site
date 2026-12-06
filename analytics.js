/* コイノニアのサイト:訪問者の分析(GoatCounter)
   - Cookie を使わず、IPアドレスも保存しない、個人を特定しない数え方です。
   - 数えるもの:ページを見た回数、どこから来たか(参照元)、画面の大きさ・言語・国(おおまか)、
     下の「できごと」(ゲームの開始・終了、ゲームひろばのクリック、外のサイトへのリンク)。
   - 本番(koinonia-nagoya.netlify.app)だけで数えます。試し公開や手元では数えず、
     開発者ツールのコンソールに [analytics] と出すだけです。
   - 自分のアクセスを数えないとき:一度 ?notrack を付けて開く(この端末では数えなくなる)。
     元に戻すときは ?track を付けて開く。
   - ゲームからは window.kTrack && kTrack('game/<id>/start', 'メモ') のように呼びます。
   仕様:docs/訪問者分析.md */
(function(){
  var CODE = 'koinonia-nagoya'; // GoatCounter のサイトコード(https://<CODE>.goatcounter.com)
  var HOSTS = ['koinonia-nagoya.netlify.app'];
  var KEY = 'k-notrack';

  try {
    if (/[?&]notrack\b/.test(location.search)) localStorage.setItem(KEY, '1');
    if (/[?&]track\b/.test(location.search)) localStorage.removeItem(KEY);
  } catch (e) {}
  var off = false;
  try { off = localStorage.getItem(KEY) === '1'; } catch (e) {}
  var live = HOSTS.indexOf(location.hostname) >= 0 && !off && window.top === window.self;

  var queue = [], sent = {};
  function send(name, title){
    if (window.goatcounter && window.goatcounter.count) {
      window.goatcounter.count({ path: name, title: title || name, event: true });
    } else {
      queue.push([name, title]);
    }
  }
  window.kTrack = function(name, title){
    name = String(name || '').replace(/[^\w\-\/.:]/g, '').slice(0, 80);
    if (!name) return;
    title = title ? String(title).slice(0, 80) : '';
    if (!live) { if (window.console) console.log('[analytics]', name, title); return; }
    // 同じできごとを1秒以内に何度も送らない(連打・二重呼び出しよけ)
    var now = Date.now();
    if (sent[name] && now - sent[name] < 1000) return;
    sent[name] = now;
    try { send(name, title); } catch (e) {}
  };

  // クリック:data-track の付いたもの、外のサイトへのリンク
  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    var el = t.closest('[data-track]');
    if (el) { window.kTrack(el.getAttribute('data-track')); return; }
    var a = t.closest('a[href]');
    if (a && a.hostname && a.hostname !== location.hostname && /^https?:$/.test(a.protocol)) {
      window.kTrack('out/' + a.hostname);
    }
  }, true);

  if (!live) return;
  window.goatcounter = window.goatcounter || {};
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.setAttribute('data-goatcounter', 'https://' + CODE + '.goatcounter.com/count');
  s.onload = function(){
    var q = queue; queue = [];
    for (var i = 0; i < q.length; i++) send(q[i][0], q[i][1]);
  };
  (document.head || document.documentElement).appendChild(s);
})();
