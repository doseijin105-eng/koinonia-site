// あそびかたガイドの共通の動き:{漢字|よみ} をふりがな(<ruby>)にかえる
(function(){
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),list=[],n;
  while(n=w.nextNode())if(n.nodeValue.indexOf('{')>=0)list.push(n);
  list.forEach(function(t){
    var s=document.createElement('span');
    s.innerHTML=t.nodeValue.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\{([^|{}]+)\|([^{}]+)\}/g,'<ruby>$1<rt>$2</rt></ruby>');
    t.replaceWith.apply(t,Array.prototype.slice.call(s.childNodes));
  });
})();
