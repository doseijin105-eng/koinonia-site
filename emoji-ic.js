/* ゲームの画面の絵文字を、そろいの絵(/img/ic/*.webp)に置きかえる共通スクリプト。
   使い方: <script src="/emoji-ic.js" defer></script>
   - 絵が読めたものだけ置きかえる。読めないとき(オフラインなど)は絵文字のまま遊べる
   - あとから出てきた文字にも効く。canvas の中・入力らん・.no-ic の中には触れない */
(function(){
'use strict';
if(window.__emojiIc||!window.MutationObserver)return;window.__emojiIc=1;
var M={trophy:'🏆',party:'🎉🎊',openbook:'📖',sparkle:'✨',crown:'👑',bulb:'💡',scroll:'📜',map:'🗺',shield:'🛡',lock:'🔒',stopwatch:'⏱',medal:'🏅🎖',target:'🎯',sound:'🔊',mute:'🔇',hourglass:'⏳⌛',sprout:'🌱',olive:'🌿',star:'⭐🌟',horn:'📯',swords:'⚔',tree:'🎄',calendar:'📅📆🗓',sunrise:'🌅🌄',books:'📚',temple:'🏛',gear:'⚙',sun:'☀🌞',handshake:'🤝',cup:'☕',clapper:'🎬',gradcap:'🎓',gold:'🥇',silver:'🥈',bronze:'🥉',fire:'🔥',drop:'💧',cross:'✝',globe:'🌐🌍🌏',sheep:'🐑',fish:'🐟',check:'✅',candle:'🕯',dove:'🕊',letter:'✉💌',projector:'📽🎥',dice:'🎲',coins:'💰',book:'📕',clipboard:'📋',cycle:'🔁🔄',heart:'❤💖',note:'🎵🎶',unlock:'🔓',paw:'🐾',bow:'🏹',person:'👤',flag:'🏳',house:'🏠',bread:'🍞🥖',lion:'🦁',compass:'🧭',comet:'🌠',point:'👆',grapes:'🍇',cook:'🐰',pray:'🙏',angel:'👼',saturn:'🪐',stone:'🪨',wheat:'🌾',rainbow:'🌈',boat:'⛵🚢',run:'🏃',camel:'🐪',gift:'🎁',moon:'🌙',mountain:'⛰',dagger:'🗡',elephant:'🐘',search:'🔎🔍',bolt:'⚡',lamp:'🪔',jar:'🏺'};
var N={},k,all='';for(k in M)Array.from(M[k]).forEach(function(c){N[c]=k;all+=c});
var RE=new RegExp('['+all+']\\uFE0F?','gu'),SKIP=/^(SCRIPT|STYLE|TEXTAREA|OPTION|TITLE|TEMPLATE|NOSCRIPT)$/;
var base=(document.currentScript&&document.currentScript.src||'/emoji-ic.js').replace(/[^\/]*$/,'')+'img/ic/';
var st={},pend=[],due=0;
function ready(n){if(st[n]===undefined){st[n]=0;var i=new Image();i.onload=function(){st[n]=1;later(document.body)};i.onerror=function(){st[n]=-1};i.src=base+n+'.webp'}return st[n]===1}
var css=document.createElement('style');
css.textContent='img.kic{display:inline-block!important;width:1.3em!important;height:1.3em!important;min-width:0!important;max-width:none!important;margin:0 .06em!important;padding:0!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;position:static!important;vertical-align:-.28em!important;object-fit:contain!important;pointer-events:none}';
document.head.appendChild(css);
function swap(t){
  var s=t.data,p=t.parentElement;RE.lastIndex=0;
  if(!p||!RE.test(s)||SKIP.test(p.tagName)||p.namespaceURI!=='http://www.w3.org/1999/xhtml'||p.isContentEditable||p.closest('.no-ic'))return;
  var f=document.createDocumentFragment(),at=0,hit=0;
  s.replace(RE,function(m,i){
    var n=N[Array.from(m)[0]];if(!ready(n))return m;
    if(i>at)f.appendChild(document.createTextNode(s.slice(at,i)));
    var g=document.createElement('img');g.className='kic';g.alt=m;g.src=base+n+'.webp';g.draggable=false;f.appendChild(g);at=i+m.length;hit=1;return m});
  if(!hit)return;
  if(at<s.length)f.appendChild(document.createTextNode(s.slice(at)));
  /* 横ならび(flex・grid)の直下では、文字と絵がばらばらの部品にならないよう1つに包む */
  if(f.childNodes.length>1&&/flex|grid/.test(getComputedStyle(p).display)){var w=document.createElement('span');w.appendChild(f);f=w}
  p.replaceChild(f,t);
}
function scan(r){
  if(!r||!r.isConnected)return;if(r.nodeType===3){swap(r);return}if(r.nodeType!==1)return;
  var w=document.createTreeWalker(r,4),a=[],n;while(n=w.nextNode())if(n.data.length)a.push(n);a.forEach(swap);
}
function flush(){due=0;var a=pend;pend=[];if(a.indexOf(document.body)>=0)a=[document.body];a.forEach(scan)}
function later(n){pend.push(n);if(!due){due=1;Promise.resolve().then(flush)}}
function go(){scan(document.body);new MutationObserver(function(L){L.forEach(function(m){if(m.type==='characterData')later(m.target);else m.addedNodes.forEach(function(n){if(n.nodeType===3||(n.nodeType===1&&!n.classList.contains('kic')))later(n)})})}).observe(document.body,{childList:true,subtree:true,characterData:true})}
if(document.body)go();else document.addEventListener('DOMContentLoaded',go);
})();
