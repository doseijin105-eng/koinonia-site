/* コイノニアのサイト(日本語の各ページ)共通の動き。docs/トップページ再構築_設計メモ.md */
(function(){
  var d=document;

  /* 次の集まり: 終わったら「準備中」の案内に変える */
  [].forEach.call(d.querySelectorAll('.next-pill[data-until]'),function(a){if(Date.now()>Date.parse(a.getAttribute('data-until')))a.hidden=true});
  [].forEach.call(d.querySelectorAll('.gather[data-until]'),function(g){
    var l=g.parentNode.querySelector('[data-later]');
    if(l&&Date.now()>Date.parse(g.getAttribute('data-until'))){l.id=g.id;g.removeAttribute('id');g.hidden=true;l.hidden=false}
  });

  /* 口座番号のコピー(支えるページ) */
  [].forEach.call(d.querySelectorAll('button.copy'),function(b){
    b.addEventListener('click',function(){
      var t=b.getAttribute('data-copy');
      function done(){b.textContent='コピーしました';setTimeout(function(){b.textContent='コピー'},1800)}
      function fallback(){var el=d.getElementById('acct');if(!el)return;var r=d.createRange();r.selectNodeContents(el);var s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent='選択しました'}
      try{navigator.clipboard.writeText(t).then(done,fallback)}catch(e){fallback()}
    });
  });

  /* 言語のタブ(海外の方へのページ) */
  (function(){
    var tabs=[].slice.call(d.querySelectorAll('.lang-tab')),panels=[].slice.call(d.querySelectorAll('.lang-panel'));
    if(!tabs.length)return;
    function pick(c){tabs.forEach(function(t){t.setAttribute('aria-selected',t.dataset.lang===c?'true':'false')});panels.forEach(function(p){p.hidden=p.dataset.lang!==c})}
    tabs.forEach(function(t){t.addEventListener('click',function(){pick(t.dataset.lang)})});
    var p=new URLSearchParams(location.search).get('lang'),q=(p||navigator.language||'').toLowerCase(),c='ko';
    if(/^zh-(tw|hk|mo|hant)/.test(q))c='zh-Hant';else if(/^zh/.test(q))c='zh-Hans';else{var m=['ko','es','pt','id','tl'].filter(function(x){return q.indexOf(x)===0||(x==='tl'&&q.indexOf('fil')===0)});if(m.length)c=m[0]}
    pick(c);
    if(p){var s=d.getElementById('languages');if(s)setTimeout(function(){s.scrollIntoView()},300)}
  })();

  /* あそぶ・まなぶ: 「ほかの○こも みる」 */
  (function(){
    var g=d.querySelector('#play .pgrid'),b=d.querySelector('.pmore-btn');if(!g||!b)return;
    d.documentElement.classList.add('js-more');b.hidden=false;var t=b.textContent;
    b.addEventListener('click',function(){var o=g.classList.toggle('open');b.setAttribute('aria-expanded',o);b.textContent=o?'たたむ':t;if(!o)d.getElementById('play').scrollIntoView()});
  })();

  /* 区画がゆっくり現れる・支えの棒が伸びる・数字が増える */
  (function(){
    if(!('IntersectionObserver' in window))return;
    var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
    d.documentElement.classList.add('js-reveal');
    function countUp(el){
      var n=el.firstChild;if(!n||n.nodeType!==3||!/^\d+$/.test(n.nodeValue.trim()))return;
      var to=parseInt(n.nodeValue,10),t0=null;
      function step(t){if(t0===null)t0=t;var k=Math.min(1,(t-t0)/900);n.nodeValue=String(Math.round(to*(1-Math.pow(1-k,3))));if(k<1)requestAnimationFrame(step)}
      n.nodeValue='0';requestAnimationFrame(step);
    }
    var io=new IntersectionObserver(function(es){es.forEach(function(e){
      if(!e.isIntersecting)return;
      e.target.classList.add('seen');io.unobserve(e.target);
      if(!calm&&e.target.classList.contains('num'))countUp(e.target);
    })},{rootMargin:'0px 0px -8% 0px'});
    [].forEach.call(d.querySelectorAll('section.block,.meter,.home-facts .num'),function(s){
      if(s.classList.contains('block')&&s.getBoundingClientRect().top<innerHeight)s.classList.add('seen');
      io.observe(s);
    });
    function showAll(){[].forEach.call(d.querySelectorAll('section.block,.meter'),function(s){s.classList.add('seen')})}
    addEventListener('hashchange',showAll);
    if(location.hash)showAll();
  })();
})();
