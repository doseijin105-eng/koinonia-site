/* 最後の椅子 ― main.js  はじまり。読み直しのあと、行き先(isu.go)があればそこへ */
'use strict';
(function () {
  const K = window.K;
  window.addEventListener('error', ev => { try { K.toast('すみません、エラーが起きました：' + (ev.message || '')); } catch (e) { } });
  window.addEventListener('unhandledrejection', ev => { try { K.toast('すみません、エラーが起きました：' + ((ev.reason && ev.reason.message) || ev.reason || '')); console.error(ev.reason); } catch (e) { } });
  K.loadSet(); K.loadAl(); K.hud({ title: '' });
  K.fast = K.ss.get('isu.fast') === '1';   // 自動試遊のときだけ:待ち時間をなくす
  const go = K.ss.get('isu.go'); K.ss.del('isu.go');
  document.addEventListener('pointerdown', () => { K.audio.init(); K.audio.resume(); if (K.audio.cur && K.audio.ctx) { const c = K.audio.cur; K.audio.cur = null; K.audio.bgm(c); } }, { once: true });
  K.route(go);
})();
