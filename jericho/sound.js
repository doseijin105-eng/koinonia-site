/* エリコの城壁 ― 音のしくみ(効果音ファイル・音の通り道・音割れ防止)。画面は使わない。
   node --test jericho/sound.test.js で、えらび方・音量・音割れ防止を確かめられます

   音の通り道:
     music(メロディ・ベース)─┐
     hit(太鼓・足音・角笛・崩壊)┼→ stage → master → 音割れ防止 → スピーカー
     crowd(歓声)→ おさえ ┘            ↑
     ui(ボタン・ごほうび)・bgm(曲)─────┘
   太鼓は「おさえ」(DynamicsCompressor。約6ミリ秒おくれる)を通さないので、タップしてすぐ鳴る */
(function (root) {
  'use strict';

  /* 効果音の組(ChatGPT作のV2。2026-12-26)。2つ以上書くと、同じ音が続かないように えらぶ。
     入れかえるときは 新しいフォルダに置き、dir と files を書きかえる(前の音が端末に残っていても まざらない) */
  const SET = {
    dir: 'assets/sfx2/',
    files: {
      step: ['step', 'step_02', 'step_03'], drum: ['drum', 'drum_02', 'drum_03'], drumHalf: ['drum_half', 'drum_half_02', 'drum_half_03'],
      horn: ['horn1', 'horn2'], shout: ['shout'], rumble: ['rumble'], ng: ['miss'], fan: ['clear']
    }
  };

  /* 聞こえる大きさの めやす(いちばん大きい50ミリ秒の平均)。ファイルごとの大小は 自動でそろえる。
     max = 同時に鳴る数の上限、rate = 高さのゆらぎ、bus = 通り道 */
  const MIX = {
    step:     { loud: .032, max: 4, rate: .05, bus: 'hit' },
    drum:     { loud: .21,  max: 4, rate: .02, bus: 'hit' },
    drumHalf: { loud: .17,  max: 4, rate: .02, bus: 'hit' },
    horn:     { loud: .19,  max: 4, rate: 0,   bus: 'hit' },
    shout:    { loud: .075, max: 8, rate: .08, bus: 'crowd' },
    rumble:   { loud: .30,  max: 2, rate: 0,   bus: 'hit' },
    ng:       { loud: .09,  max: 2, rate: 0,   bus: 'hit' },
    fan:      { loud: .15,  max: 1, rate: 0,   bus: 'ui' }
  };
  const PEAK = 1.1;         // 1つの音の いちばん高い所の上限
  const VIRTUAL = [1, .955, 1.045]; // ファイルが1つだけの音は、高さを少し変えて3種類にする

  /* 前と同じものを えらばない */
  function picker(rnd) {
    const last = {};
    return function (k, n) {
      if (n < 2) return 0;
      const p = last[k];
      let i = Math.floor(rnd() * (p == null ? n : n - 1));
      if (p != null && i >= p) i++;
      return last[k] = Math.min(i, n - 1);
    };
  }

  /* 音の出だし(秒)・いちばん高い所・聞こえる大きさ。mp3 の頭のすきまで リズムがずれないように使う */
  function measure(d, sr) {
    let peak = 0, on = 0, best = 0, sum = 0;
    for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > peak) peak = v; }
    while (on < d.length && Math.abs(d[on]) < peak * .03) on++;
    const w = Math.max(1, Math.min(d.length, Math.round(sr * .05)));
    for (let i = 0; i < d.length; i++) { sum += d[i] * d[i]; if (i >= w) sum -= d[i - w] * d[i - w]; if (sum > best) best = sum; }
    return { on: Math.max(0, Math.min(.08, on / sr - .001)), peak, loud: Math.sqrt(best / w) };
  }
  const gainFor = (m, loud) => m.loud > 0 ? Math.min(loud / m.loud, PEAK / m.peak) : 0;

  /* 音割れ防止の曲線。0.7 までは そのまま、それより上は なめらかに 0.98 まで。どれだけ重なっても 1 をこえない。
     入口で 1/4 にしてあるので、±4 までの重なりを あつかえる */
  const HEAD = 4;
  function limit(x) { const a = Math.abs(x), k = .7, top = .98; return a <= k ? x : Math.sign(x) * (k + (top - k) * Math.tanh((a - k) / (top - k))); }
  function curve() { const n = 16385, c = new Float32Array(n); for (let i = 0; i < n; i++) c[i] = limit((i / (n - 1) * 2 - 1) * HEAD); return c; }

  function engine(ac, rnd) {
    rnd = rnd || Math.random;
    const pick = picker(rnd), bufs = {}, live = {}, E = { bus: {}, bufs };
    const mk = (v, to) => { const g = ac.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
    const sh = ac.createWaveShaper(); sh.curve = curve(); sh.connect(ac.destination);
    const pre = mk(1 / HEAD, sh), master = mk(1, pre);
    E.master = master;
    E.bus.ui = mk(1, master);
    E.bus.bgm = mk(1, master);
    /* 遊ぶ画面の音の通り道。やめる・やりなおす ときは まるごと入れかえて、残りの音を すっと消す */
    function stage() {
      const s = mk(1, master), cp = ac.createDynamicsCompressor();
      cp.threshold.value = -20; cp.knee.value = 10; cp.ratio.value = 4; cp.attack.value = .005; cp.release.value = .2; cp.connect(s);
      E.stage = s; E.bus.music = mk(1, s); E.bus.hit = mk(1, s); E.bus.crowd = mk(.8, cp);
      for (const k in live) if (MIX[k].bus !== 'ui') live[k] = [];
    }
    stage();
    E.cut = function () {
      const s = E.stage, t = ac.currentTime; stage();
      try { s.gain.setValueAtTime(1, t); s.gain.linearRampToValueAtTime(0, t + .05); } catch (e) {}
      setTimeout(() => { try { s.disconnect(); } catch (e) {} }, 400);
    };
    E.volume = function (v) { master.gain.setTargetAtTime(v, ac.currentTime, .01); };
    /* 主役の音のあいだ、ほかの通り道を すこし下げて、もどす */
    E.duck = function (name, at, to, hold, back) {
      const g = E.bus[name].gain; try { g.cancelScheduledValues(at); g.setTargetAtTime(to, at, .03); g.setTargetAtTime(1, at + hold, back || .25); } catch (e) {}
    };
    E.add = function (k, b) { const m = measure(b.getChannelData(0), b.sampleRate); if (m.peak > 0) (bufs[k] = bufs[k] || []).push({ b, m }); };
    E.has = k => !!(bufs[k] && bufs[k].length);
    /* o: g=強さ、rate=高さ、pan=左右(-1〜1)、i=何番目の音か */
    E.play = function (k, at, o) {
      o = o || {}; const list = bufs[k], mx = MIX[k]; if (!list || !list.length) return null;
      const now = ac.currentTime; at = Math.max(now, at == null ? now : at);
      let u, r = o.rate || 1;
      if (o.i != null) u = list[o.i % list.length];
      else if (list.length > 1) u = list[pick(k, list.length)];
      else { u = list[0]; if (mx.rate) r *= VIRTUAL[pick(k, 3)]; }
      if (mx.rate) r *= 1 + (rnd() - .5) * mx.rate;
      const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = u.b; s.playbackRate.value = r;
      const vol = gainFor(u.m, mx.loud) * (o.g == null ? 1 : o.g); g.gain.setValueAtTime(vol, at);
      s.connect(g); let out = g;
      if (o.pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = o.pan; g.connect(p); out = p; }
      out.connect(E.bus[mx.bus]); s.start(at, u.m.on);
      const end = at + (u.b.duration - u.m.on) / r;
      /* 鳴りすぎたら いちばん古い音を すっと消す */
      const l = live[k] = (live[k] || []).filter(v => v.end > at); const v = { s, g, vol, at, end }; l.push(v);
      if (l.length > mx.max) { const old = l.shift(), t = Math.max(at, old.at); try { old.g.gain.setValueAtTime(old.vol, t); old.g.gain.linearRampToValueAtTime(0, t + .03); old.s.stop(t + .04); } catch (e) {} }
      return v;
    };
    /* 2本の角笛:左右に少しはなし、2本目を ほんの少し あとから重ねる */
    E.horns = function (at) {
      const a = E.play('horn', at, { i: 0, pan: -.3 });
      E.play('horn', at + .028, { i: 1, pan: .3, g: .85, rate: E.bufs.horn && E.bufs.horn.length > 1 ? 1 : 1.006 });
      return a;
    };
    /* みんなの ときの声:3つの声を 高さ・左右・出だしを変えて重ねる */
    E.crowd = function (at, g) { [[0, .93, -.45], [.05, 1, .1], [.11, 1.07, .5]].forEach(v => E.play('shout', at + v[0], { g, rate: v[1], pan: v[2] })); };
    return E;
  }

  const API = { SET, MIX, PEAK, HEAD, picker, measure, gainFor, limit, curve, engine };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.JERICHO_SOUND = API;
})(typeof window !== 'undefined' ? window : this);
