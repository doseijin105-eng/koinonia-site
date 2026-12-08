/* A visual guide only: the physical keyboard remains the input. */
'use strict';
const guideRows=['1234567890-','qwertyuiop','asdfghjkl','zxcvbnm,.'];
const fingerGroups=[
 ['1qaz','左手の小指'],['2wsx','左手の薬指'],['3edc','左手の中指'],['45rfvtgb','左手の人差し指'],
 ['67yhnujm','右手の人差し指'],['8ik,','右手の中指'],['9ol.','右手の薬指'],['0p-','右手の小指']
];
function updateKeyboardGuide(){
 const next=(currentRomaji[typedCount]||'').toLowerCase();
 for(const key of guideRows.join('')){
  const id=key==='.'?'dot':key===','?'comma':key==='-'?'dash':key;
  el('guide-key-'+id).dataset.active=String(next===key);
 }
 const finger=fingerGroups.find(([letters])=>letters.includes(next)&&next);
 el('guide-finger').textContent=finger?`${finger[1]}で押してみよう · FとJの出っ張りが目印`:'一つできたね！';
}
const guidedRomaji=window.updateRomajiDisplay;
window.updateRomajiDisplay=function(){guidedRomaji();updateKeyboardGuide();};
const guidedScreen=window.showScreen;
window.showScreen=function(id){guidedScreen(id);document.body.dataset.playView=id==='screen-game'?'on':'off';};
