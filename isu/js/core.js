/* 最後の椅子 ― core.js  状態・保存・設定・小道具
   ・K.S   …物語の記録(端末内だけ。localStorage のキー K.KEY)
   ・K.set …設定(文字の大きさ・動き・音量・保存するか)
   ・K.mode…'story'(ひとりで) / 'case'(場面えらび) / 'group'(研修) / 'pair'(ふたりで)
            story 以外では何も保存しない(個人の履歴を出さないため) */
'use strict';
(function () {
  const K = window.K = { V: '1.6.0', KEY: 'saigo-no-isu.v1' };
  K.$ = (s, r) => (r || document).querySelector(s);
  K.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  K.h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  /* 英語のとき(i18n.js)は、改行や【】を印に変える前に、1文ごと訳す */
  K.tt = t => window.KI18N && KI18N.lang === 'en' ? KI18N.tr(String(t)) : t;
  K.plain = b => { if (!window.KI18N || KI18N.lang !== 'en') return String(b).replace(/<[^>]+>/g, ''); const d = document.createElement('div'), o = []; d.innerHTML = b; const w = document.createTreeWalker(d, 4); while (w.nextNode()) if (w.currentNode.data.trim()) o.push(K.tt(w.currentNode.data.trim())); return o.join(' / '); };
  K.esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  K.set = { text: 0, motion: 1, bgm: 5, se: 6, save: 1, sound: 1, skip: 1 };
  K.mode = 'story';
  K.auto = null;      // 自動試遊(試験用)。{pick(kind,cfg)} を入れると全部の操作を代わりに選ぶ
  K.ff = false;       // 早送り
  K.log = [];         // 読み返し用の文

  K.fresh = () => ({
    v: 1, run: 1, variant: 'A',   // run=何周目か / variant=凛の本当の希望(A:受付が重い B:会計補助だけ手放したい)
    ep: 1, phase: 'A',            // 次に遊ぶ話と、その中の区切り(A:会議 B:別の席 C:ふりかえり)
    done: {}, f: {},              // done[n]=その話を終えた / f=持ち越す事実
    motive: {}, step: {}, ask: null, banana: {}, ledger: [], heir: null, ends: [], seat: {}, sd: {}, pend: null   // sd=寄り道で選んだこと / pend=次の寄り道
  });
  K.S = K.fresh();

  const ls = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { } }
  };
  K.applySet = () => {
    const r = document.documentElement;
    r.dataset.text = K.set.text; r.dataset.motion = K.set.motion;
    if (K.audio) K.audio.vol();
  };
  K.loadSet = () => { try { const s = JSON.parse(ls.get(K.KEY + '.set') || 'null'); if (s) Object.assign(K.set, s); } catch (e) { } K.applySet(); };
  K.saveSet = () => { ls.set(K.KEY + '.set', JSON.stringify(K.set)); K.applySet(); };
  K.hasSave = () => !!ls.get(K.KEY);
  K.load = () => {
    try { const s = JSON.parse(ls.get(K.KEY) || 'null'); if (s && s.v === 1) { K.S = Object.assign(K.fresh(), s); return true; } } catch (e) { }
    return false;
  };
  K.save = () => { if (K.mode !== 'story' || !K.set.save) return; ls.set(K.KEY, JSON.stringify(K.S)); };
  K.wipe = () => { ls.del(K.KEY); K.S = K.fresh(); };

  /* 議事録(持ち越す事実)。k=同意/異議/決定権/代理/予備費/約束/記録 */
  K.note = (k, t) => { const L = K.S.ledger; if (!L.some(x => x.k === k && x.t === t)) { L.push({ k, t, ep: K.cur || K.S.ep }); if (!K.auto && K.toast) K.toast('議事録に【' + k + '】が残りました'); } };
  K.unnote = (t) => { K.S.ledger = K.S.ledger.filter(x => x.t !== t); };

  K.gen = 0;   // 脚本の世代。中断したら増やし、古い脚本が待っている所から先へ進まないようにする
  K.sleep = ms => { const g = K.gen; return new Promise(r => setTimeout(() => { if (g === K.gen) r(); }, (K.auto || K.fast) ? 0 : K.ff ? Math.min(ms, 350) : ms)); };   // 「動きを減らす」でも、帯の文は読める長さだけ出す
  K.pick = a => a[Math.floor(Math.random() * a.length)];
  /* 決まった乱数(絵のゆらぎ用) */
  K.rng = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
})();
