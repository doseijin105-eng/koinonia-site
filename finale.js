/*
  ぜんぶクリアの おいわい演出(KFinale)
  ゲームを最後までやりとげたときに、画面いっぱいで盛大に祝います。いまは typing/ と bible-quiz/ で使っています。
  仕様メモ:docs/games/finale.md

  KFinale.show({
    badge: "ALL CLEAR",                 // 上に出る英字(なくてもよい)
    title: "ぜんぶ クリア!",            // 大きな見出し。{漢字|よみ} でふりがな
    sub: "…",                           // 見出しの下のひとこと
    image: "assets/cook_victory.webp",  // まん中のキャラクター(なくてもよい)
    stats: [{ label: "…", value: 5, max: 5, unit: "こ" }],  // 数字は数えあがる
    verse: "…", ref: "詩篇119:105より", copy: "",           // みことば(言いかえなら copy は空)
    buttons: [{ label: "…", primary: true, onClick(){} }],    // ボタン。どれを押しても とじる
    background: "assets/finale_bg.webp", // うしろの絵(なくてもよい)
    medal: "/finale/medal.webp",        // キャラクターの横に「ドン!」と押される金メダル(なくてもよい)
    music: "/finale/bgm_finale.mp3",    // おいわいの曲(Gemini で作成)。読めないときは合成音のファンファーレ
    sound: true, volume: 0.6,
    onClose(){}
  })
  画面のどこかをタップすると花火が上がります。Esc でも とじます。
  「動きを減らす」設定の端末では、花火と紙ふぶきを出さず、静かに表示します。
*/
(function () {
  "use strict";
  if (window.KFinale) return;

  var CSS = [
    ".kfin{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;overflow:hidden;",
    "font-family:'Hiragino Maru Gothic ProN','Hiragino Sans','BIZ UDPGothic','Meiryo',system-ui,sans-serif;color:#fff;",
    "background:radial-gradient(ellipse at 50% 38%,#2c2a6b 0%,#14123a 45%,#05050f 100%);opacity:0;transition:opacity .45s ease}",
    ".kfin.on{opacity:1}.kfin.off{opacity:0;transition:opacity .35s ease}",
    ".kfin canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}",
    ".kfin-bg{position:absolute;inset:-4%;background-size:cover;background-position:center 60%;opacity:0;transform:scale(1.08);pointer-events:none}",
    ".kfin.on .kfin-bg{animation:kfBg 2.4s .5s ease-out forwards,kfZoom 40s 2.9s linear infinite alternate}",
    "@keyframes kfBg{to{opacity:1;transform:scale(1)}}@keyframes kfZoom{from{transform:scale(1)}to{transform:scale(1.08)}}",
    ".kfin-dim{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 42%,rgba(12,10,40,.25) 0%,rgba(12,10,40,.62) 55%,rgba(5,5,15,.85) 100%)}",
    ".kfin-medal{position:absolute;right:-30%;bottom:-6%;width:52%;opacity:0;transform:scale(3) rotate(-30deg);filter:drop-shadow(0 4px 10px rgba(0,0,0,.45))}",
    ".kfin.on .kfin-medal{animation:kfStamp .5s 2.5s cubic-bezier(.5,0,.6,1.6) forwards,kfSwing 3s 3.2s ease-in-out infinite}",
    "@keyframes kfStamp{0%{opacity:0;transform:scale(3) rotate(-30deg)}60%{opacity:1}100%{opacity:1;transform:scale(1) rotate(8deg)}}",
    "@keyframes kfSwing{0%,100%{transform:rotate(8deg)}50%{transform:rotate(-4deg) translateY(-3px)}}",
    ".kfin-medal-ring{position:absolute;right:-30%;bottom:-6%;width:52%;aspect-ratio:1;border-radius:50%;border:4px solid rgba(255,224,120,.9);opacity:0;pointer-events:none}",
    ".kfin.on .kfin-medal-ring{animation:kfRing .7s 2.95s ease-out}",
    "@keyframes kfRing{0%{opacity:1;transform:scale(.6)}100%{opacity:0;transform:scale(2.2)}}",
    ".kfin-flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}",
    ".kfin.on .kfin-flash{animation:kfFlash .7s ease-out}",
    "@keyframes kfFlash{0%{opacity:.95}100%{opacity:0}}",
    ".kfin-rays{position:absolute;left:50%;top:36%;width:170vmax;height:170vmax;margin:-85vmax 0 0 -85vmax;pointer-events:none;opacity:.0;",
    "background:repeating-conic-gradient(from 0deg,rgba(255,214,102,.16) 0deg 9deg,rgba(255,214,102,0) 9deg 20deg);",
    "-webkit-mask:radial-gradient(circle,#000 0%,rgba(0,0,0,.6) 30%,transparent 62%);mask:radial-gradient(circle,#000 0%,rgba(0,0,0,.6) 30%,transparent 62%);",
    "animation:kfSpin 26s linear infinite,kfFade 1.2s .2s ease forwards}",
    "@keyframes kfSpin{to{transform:rotate(360deg)}}@keyframes kfFade{to{opacity:1}}",
    ".kfin-box{position:relative;width:min(560px,94vw);max-height:100%;overflow-y:auto;text-align:center;padding:18px 12px 22px;box-sizing:border-box;-webkit-overflow-scrolling:touch}",
    ".kfin-badge{display:flex;justify-content:center;gap:.04em;font-weight:900;font-size:clamp(34px,10.5vw,64px);letter-spacing:.02em;line-height:1.05;margin:4px 0 2px}",
    ".kfin-badge span{display:inline-block;background:linear-gradient(180deg,#fff6c9 0%,#ffd84a 45%,#f39c12 100%);-webkit-background-clip:text;background-clip:text;color:transparent;",
    "filter:drop-shadow(0 3px 0 #8a4b00) drop-shadow(0 0 14px rgba(255,200,60,.65));opacity:0;transform:translateY(-120px) scale(1.6)}",
    ".kfin.on .kfin-badge span{animation:kfDrop .62s cubic-bezier(.2,1.6,.4,1) forwards}",
    "@keyframes kfDrop{0%{opacity:0;transform:translateY(-120px) scale(1.6)}60%{opacity:1}100%{opacity:1;transform:none}}",
    ".kfin-badge .sp{width:.3em}",
    ".kfin .kfin-title{display:block;font-weight:900;font-size:clamp(21px,6.2vw,40px);line-height:1.5;margin:6px 0 2px;padding:0;background:none;-webkit-text-fill-color:#fff;color:#fff;border:0;letter-spacing:0;text-shadow:0 0 18px rgba(255,220,120,.9),0 3px 0 #b5651d;opacity:0;transform:scale(.3)}",
    ".kfin.on .kfin-title{animation:kfPop .7s .9s cubic-bezier(.2,1.8,.4,1) forwards}",
    "@keyframes kfPop{to{opacity:1;transform:none}}",
    ".kfin-title rt,.kfin-sub rt,.kfin-stats rt,.kfin-verse rt,.kfin-btns rt{font-size:.45em;text-shadow:none}",
    ".kfin .kfin-sub{-webkit-text-fill-color:#ffeeb8;font-size:clamp(14.5px,4vw,19px);line-height:1.7;margin:4px 6px 0;opacity:0;color:#ffeeb8}",
    ".kfin.on .kfin-sub{animation:kfUp .6s 1.35s ease forwards}",
    "@keyframes kfUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}",
    ".kfin-hero{position:relative;width:clamp(96px,min(34vw,22vh),190px);height:clamp(96px,min(34vw,22vh),190px);margin:8px auto 2px;opacity:0;transform:translateY(60px) scale(.4)}",
    ".kfin.on .kfin-hero{animation:kfHero .8s 1.1s cubic-bezier(.2,1.7,.4,1) forwards}",
    "@keyframes kfHero{to{opacity:1;transform:none}}",
    ".kfin-hero::before{content:'';position:absolute;inset:-14%;border-radius:50%;background:radial-gradient(circle,rgba(255,230,140,.75),rgba(255,200,60,.25) 45%,transparent 70%);animation:kfGlow 2.2s ease-in-out infinite}",
    "@keyframes kfGlow{50%{transform:scale(1.12);opacity:.7}}",
    ".kfin-hero img.hero{position:relative;width:100%;height:100%;object-fit:contain;animation:kfFloat 2.4s 2s ease-in-out infinite}",
    "@keyframes kfFloat{50%{transform:translateY(-10px) rotate(-3deg)}}",
    ".kfin-crown{position:absolute;left:50%;top:-16%;font-size:clamp(30px,9vw,46px);transform:translateX(-50%) translateY(-40px);opacity:0;filter:drop-shadow(0 2px 6px rgba(0,0,0,.5))}",
    ".kfin.on .kfin-crown{animation:kfCrown .7s 1.9s cubic-bezier(.2,1.8,.4,1) forwards}",
    "@keyframes kfCrown{to{opacity:1;transform:translateX(-50%) rotate(-8deg)}}",
    ".kfin-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:8px;margin:12px 0 4px}",
    ".kfin-stat{padding:8px 6px 7px;border-radius:14px;background:rgba(255,255,255,.1);border:1.5px solid rgba(255,214,102,.55);",
    "box-shadow:inset 0 0 16px rgba(255,214,102,.15);opacity:0;transform:translateY(16px)}",
    ".kfin-stat.on{animation:kfUp .5s ease forwards}",
    ".kfin-stat small{display:block;font-size:12.5px;color:#ffe7a3;line-height:1.5}",
    ".kfin-stat b{display:block;font-size:26px;line-height:1.15;color:#fff;font-variant-numeric:tabular-nums}",
    ".kfin-stat b i{font-style:normal;font-size:13px;color:#ffe7a3;margin-left:2px}",
    ".kfin-verse{margin:12px 6px 0;padding:12px 14px;border-radius:14px;background:rgba(255,248,225,.95);color:#4a3410;font-size:clamp(14.5px,4vw,17px);line-height:1.9;",
    "box-shadow:0 6px 20px rgba(0,0,0,.35);opacity:0}",
    ".kfin-verse.on{animation:kfUp .6s ease forwards}",
    ".kfin-verse .ref{display:block;text-align:right;font-size:12.5px;color:#8a6a2a;margin-top:2px}",
    ".kfin-verse .cp{display:block;font-size:10.5px;color:#8a7a5a;margin-top:4px}",
    ".kfin-btns{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:16px;opacity:0}",
    ".kfin-btns.on{animation:kfUp .5s ease forwards}",
    ".kfin-btns button{font:inherit;font-weight:800;font-size:17px;padding:11px 22px;border-radius:999px;border:0;cursor:pointer;color:#5a3300;",
    "background:linear-gradient(180deg,#fff3b0,#ffc83d);box-shadow:0 4px 0 #b5741a,0 0 18px rgba(255,200,60,.5)}",
    ".kfin-btns button.sub{color:#fff;background:rgba(255,255,255,.16);box-shadow:0 3px 0 rgba(0,0,0,.35)}",
    ".kfin-btns button:active{transform:translateY(3px);box-shadow:0 1px 0 #b5741a}",
    ".kfin-btns button:focus-visible{outline:3px solid #fff;outline-offset:3px}",
    ".kfin-tip{font-size:12px;color:rgba(255,255,255,.6);margin-top:10px;opacity:0}",
    ".kfin-tip.on{animation:kfUp .5s ease forwards}",
    "@media (prefers-reduced-motion:reduce){.kfin-rays{animation:kfFade .6s ease forwards}.kfin *{animation-duration:.01s!important;animation-delay:0s!important}",
    ".kfin-hero img.hero,.kfin-hero::before,.kfin-rays{animation:none!important}.kfin-rays{opacity:1}",
    ".kfin-bg{animation:none!important;opacity:1;transform:none}.kfin-medal{animation:none!important;opacity:1;transform:rotate(8deg)}.kfin-medal-ring{display:none}",
    // ページ側が「動きを減らす」でアニメーションを全部止めても見えるように、最後の形を直接書く
    ".kfin.on,.kfin .kfin-badge span,.kfin .kfin-title,.kfin .kfin-sub,.kfin .kfin-hero,.kfin .kfin-crown,.kfin .kfin-stat.on,.kfin .kfin-verse.on,.kfin .kfin-btns.on,.kfin .kfin-tip.on{opacity:1!important;transform:none!important}",
    ".kfin .kfin-crown{transform:translateX(-50%) rotate(-8deg)!important}.kfin .kfin-flash{display:none}}"
  ].join("");

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function R(s) { return esc(s).replace(/\{([^{}|]+)\|([^{}]+)\}/g, "<ruby>$1<rt>$2</rt></ruby>"); }
  var reduce = false;
  try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

  /* ---------- ファンファーレ(合成音) ---------- */
  function fanfare(vol, popsOnly) {
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    var ac; try { ac = new AC(); } catch (e) { return null; }
    if (ac.state === "suspended" && ac.resume) ac.resume().catch(function () {});
    var out = ac.createGain(); out.gain.value = Math.max(0, Math.min(1, vol == null ? .6 : vol)) * .55;
    var comp = ac.createDynamicsCompressor(); out.connect(comp); comp.connect(ac.destination);
    var t0 = ac.currentTime + .08;
    if (popsOnly) { setTimeout(function () { try { ac.close(); } catch (e) {} }, 60000); return { ac: ac, out: out }; }
    function brass(f, t, d, g) {   // ラッパのような音:のこぎり波2本を少しずらし、こもらせる
      [0, 4].forEach(function (det) {
        var o = ac.createOscillator(), lp = ac.createBiquadFilter(), v = ac.createGain();
        o.type = "sawtooth"; o.frequency.value = f; o.detune.value = det ? 7 : -7;
        lp.type = "lowpass"; lp.frequency.setValueAtTime(f * 1.2, t); lp.frequency.linearRampToValueAtTime(f * 5, t + .06); lp.frequency.exponentialRampToValueAtTime(f * 2.2, t + d);
        v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime((g || .2) / 2, t + .03); v.gain.setValueAtTime((g || .2) / 2, t + d * .7); v.gain.exponentialRampToValueAtTime(.0001, t + d);
        o.connect(lp); lp.connect(v); v.connect(out); o.start(t); o.stop(t + d + .05);
      });
    }
    function bell(f, t, d, g) {
      var o = ac.createOscillator(), v = ac.createGain(); o.type = "sine"; o.frequency.value = f;
      v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(g || .12, t + .01); v.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(v); v.connect(out); o.start(t); o.stop(t + d + .05);
    }
    function drum(t, g) {
      var o = ac.createOscillator(), v = ac.createGain(); o.type = "sine";
      o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + .25);
      v.gain.setValueAtTime(g || .5, t); v.gain.exponentialRampToValueAtTime(.0001, t + .3);
      o.connect(v); v.connect(out); o.start(t); o.stop(t + .35);
    }
    var C4 = 261.63, E4 = 329.63, G4 = 392, A4 = 440, Bb4 = 466.16, C5 = 523.25, D5 = 587.33, E5 = 659.25, F5 = 698.46, G5 = 783.99, C6 = 1046.5, E6 = 1318.5, G6 = 1567.98;
    // タ・タ・タ・ターン! タ・ター・タ・タ・ターーン!
    var mel = [[G4, 0, .14], [G4, .16, .14], [G4, .32, .14], [C5, .48, .55], [Bb4, 1.08, .26], [C5, 1.36, .2], [D5, 1.58, .2], [E5, 1.8, .2], [G5, 2.02, 1.6]];
    mel.forEach(function (n) { brass(n[0], t0 + n[1], n[2], .22); brass(n[0] / 2, t0 + n[1], n[2], .1); });
    [[C4, E4, G4, C5], [C4, E4, G4, C5, E5]].forEach(function (ch, i) {
      var at = i ? 2.02 : .48, d = i ? 1.7 : .55; ch.forEach(function (f) { brass(f, t0 + at, d, .07); });
    });
    [0, .16, .32, .48, 1.08, 1.8, 2.02].forEach(function (d, i) { drum(t0 + d, i >= 5 ? .6 : .35); });
    [C6, E6, G6, C6 * 2].forEach(function (f, i) { bell(f, t0 + 2.1 + i * .09, 1.2, .07); });
    setTimeout(function () { try { ac.close(); } catch (e) {} }, 9000);
    return { ac: ac, out: out };
  }
  function popSound(snd) {   // 花火の「パーン」
    if (!snd) return; var ac = snd.ac; if (ac.state === "closed") return;
    try {
      var t = ac.currentTime, len = Math.floor(ac.sampleRate * .45), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      var s = ac.createBufferSource(), bp = ac.createBiquadFilter(), v = ac.createGain();
      s.buffer = buf; bp.type = "lowpass"; bp.frequency.value = 1400 + Math.random() * 1600; v.gain.value = .22;
      s.connect(bp); bp.connect(v); v.connect(snd.out); s.start(t);
    } catch (e) {}
  }

  /* ---------- 花火・紙ふぶき・星(canvas) ---------- */
  function Sky(cv, snd) {
    var g = cv.getContext("2d"), W = 0, H = 0, dpr = 1, parts = [], rockets = [], conf = [], stars = [], alive = true, last = 0, t = 0, plan = [];
    var COLS = ["#ffd84a", "#ff6b8b", "#7dffb0", "#7dd3ff", "#ffffff", "#d48bff", "#ffa94d"];
    function size() {
      dpr = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size(); window.addEventListener("resize", size);
    for (var i = 0; i < 70; i++) stars.push({ x: Math.random(), y: Math.random() * .7, r: Math.random() * 1.4 + .3, p: Math.random() * 6 });
    function rocket(x, ty, col) {
      rockets.push({ x: x, y: H + 10, vx: (Math.random() - .5) * 40, vy: -Math.sqrt(2 * 420 * Math.max(60, H + 10 - ty)), col: col || COLS[(Math.random() * COLS.length) | 0], trail: [] });
    }
    function burst(x, y, col) {
      popSound(snd);
      var n = 70 + ((Math.random() * 40) | 0), kind = Math.random(), col2 = COLS[(Math.random() * COLS.length) | 0];
      for (var i = 0; i < n; i++) {
        var a = Math.PI * 2 * i / n + Math.random() * .1, sp = (kind < .3 ? 230 : 120 + Math.random() * 170) * (H < 600 ? .8 : 1);
        parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1.4 + Math.random() * .7, t: 0, col: i % 3 ? col : col2, tw: kind > .7 });
      }
      parts.push({ x: x, y: y, vx: 0, vy: 0, life: .25, t: 0, col: "#fff", ring: 1 });
    }
    function confetti(n, fromTop) {
      for (var i = 0; i < n; i++) conf.push({
        x: fromTop ? Math.random() * W : W / 2 + (Math.random() - .5) * 60, y: fromTop ? -20 - Math.random() * H * .6 : H * .4,
        vx: fromTop ? (Math.random() - .5) * 60 : (Math.random() - .5) * 700, vy: fromTop ? 60 + Math.random() * 120 : -300 - Math.random() * 450,
        r: Math.random() * 6, vr: (Math.random() - .5) * 10, s: 6 + Math.random() * 6, c: COLS[i % COLS.length], t: 0, w: Math.random() * 6
      });
    }
    // 最初の10秒は つぎつぎに 花火
    var sched = [[.15, .5, .3], [.5, .25, .25], [.75, .75, .22], [1.6, .5, .18], [2.05, .2, .3], [2.1, .8, .3], [2.2, .5, .12], [3.2, .35, .25], [3.6, .65, .2],
      [4.6, .5, .22], [5.4, .25, .3], [5.8, .75, .28], [6.8, .45, .2], [7.6, .6, .25], [8.6, .3, .22], [9.2, .7, .2], [9.9, .5, .15]];
    sched.forEach(function (s) { plan.push({ at: s[0], fn: function () { rocket(W * s[1], H * s[2]); } }); });
    plan.push({ at: .05, fn: function () { confetti(W < 500 ? 110 : 180, false); } });
    plan.push({ at: 2.05, fn: function () { confetti(W < 500 ? 90 : 150, true); } });
    plan.push({ at: 5.5, fn: function () { confetti(W < 500 ? 60 : 100, true); } });
    function step(now) {
      if (!alive) return;
      var dt = last ? Math.min(.05, (now - last) / 1000) : .016; last = now; t += dt;
      plan = plan.filter(function (p) { if (t >= p.at) { p.fn(); return false; } return true; });
      if (t > 11 && Math.random() < dt * .35) rocket(W * (.2 + Math.random() * .6), H * (.12 + Math.random() * .2));   // そのあとも ときどき
      if (t > 7 && Math.random() < dt * 6) confetti(1, true);
      g.clearRect(0, 0, W, H);
      for (var i = 0; i < stars.length; i++) { var s = stars[i]; g.globalAlpha = .35 + .35 * Math.sin(t * 2 + s.p); g.fillStyle = "#fff"; g.beginPath(); g.arc(s.x * W, s.y * H, s.r, 0, 7); g.fill(); }
      g.globalAlpha = 1; g.globalCompositeOperation = "lighter";
      rockets = rockets.filter(function (r) {
        r.vy += 420 * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.trail.push([r.x, r.y]); if (r.trail.length > 8) r.trail.shift();
        for (var k = 0; k < r.trail.length; k++) { g.globalAlpha = k / r.trail.length; g.fillStyle = "#ffe9a8"; g.fillRect(r.trail[k][0] - 1.5, r.trail[k][1] - 1.5, 3, 3); }
        if (r.vy >= -20) { burst(r.x, r.y, r.col); return false; } return true;
      });
      parts = parts.filter(function (p) {
        p.t += dt; if (p.t >= p.life) return false;
        var k = 1 - p.t / p.life;
        if (p.ring) { g.globalAlpha = k; g.fillStyle = "#fff"; g.beginPath(); g.arc(p.x, p.y, 30 * (1 - k) + 6, 0, 7); g.fill(); return true; }
        p.vx *= Math.pow(.25, dt); p.vy = p.vy * Math.pow(.25, dt) + 110 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        g.globalAlpha = p.tw ? k * (.5 + .5 * Math.sin(p.t * 40)) : k; g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, 2.1 * k + .6, 0, 7); g.fill();
        return true;
      });
      g.globalCompositeOperation = "source-over";
      conf = conf.filter(function (p) {
        p.t += dt; p.vy += 260 * dt; p.vy = Math.min(p.vy, 150); p.vx *= Math.pow(.6, dt); p.x += (p.vx + Math.sin(p.t * 3 + p.w) * 30) * dt; p.y += p.vy * dt; p.r += p.vr * dt;
        if (p.y > H + 30) return false;
        g.globalAlpha = 1; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.scale(1, Math.abs(Math.cos(p.t * 5 + p.w)) + .15); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.restore();
        return true;
      });
      g.globalAlpha = 1;
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
    return {
      tapAt: function (x, y) { rocket(x, Math.min(y, H * .45)); },
      stop: function () { alive = false; window.removeEventListener("resize", size); }
    };
  }

  var cur = null;
  function close(cb) {
    if (!cur) return; var c = cur; cur = null;
    c.el.classList.add("off"); c.sky && c.sky.stop();
    if (c.music) { var au = c.music, v0 = au.volume, k = 0, iv = setInterval(function () { k++; au.volume = Math.max(0, v0 * (1 - k / 8)); if (k >= 8) { clearInterval(iv); au.pause(); } }, 60); } document.removeEventListener("keydown", c.key);
    document.documentElement.style.overflow = c.ov;
    setTimeout(function () { c.el.remove(); }, 380);
    try { if (c.prevFocus && c.prevFocus.focus) c.prevFocus.focus(); } catch (e) {}
    try { if (cb) cb(); } catch (e) { setTimeout(function () { throw e; }); }
    try { if (c.opt.onClose) c.opt.onClose(); } catch (e) { setTimeout(function () { throw e; }); }
  }

  function show(opt) {
    opt = opt || {};
    if (cur) close();
    if (!document.getElementById("kfin-css")) { var st = document.createElement("style"); st.id = "kfin-css"; st.textContent = CSS; document.head.appendChild(st); }
    var el = document.createElement("div"); el.className = "kfin"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "ぜんぶ クリア");
    el.setAttribute("data-noruby", "");
    var badge = String(opt.badge == null ? "ALL CLEAR" : opt.badge);
    var letters = badge.split("").map(function (ch, i) { return ch === " " ? '<span class="sp"></span>' : '<span style="animation-delay:' + (.25 + i * .07).toFixed(2) + 's">' + esc(ch) + "</span>"; }).join("");
    var stats = (opt.stats || []).map(function (s, i) {
      return '<div class="kfin-stat" data-i="' + i + '"><small>' + R(s.label) + '</small><b><span class="n">0</span>' + (s.max != null ? "<i>/ " + esc(s.max) + "</i>" : "") + (s.unit ? "<i>" + R(s.unit) + "</i>" : "") + "</b></div>";
    }).join("");
    var btns = (opt.buttons && opt.buttons.length ? opt.buttons : [{ label: "やったー!", primary: true }]);
    el.innerHTML = (opt.background ? '<div class="kfin-bg" style="background-image:url(\'' + esc(opt.background) + '\')"></div><div class="kfin-dim"></div>' : "") + '<div class="kfin-rays"></div><canvas></canvas><div class="kfin-flash"></div><div class="kfin-box">' +
      (badge ? '<div class="kfin-badge" aria-hidden="true">' + letters + "</div>" : "") +
      (opt.image ? '<div class="kfin-hero">' + (opt.medal ? "" : '<span class="kfin-crown" aria-hidden="true">👑</span>') + '<img class="hero" src="' + esc(opt.image) + '" alt="' + esc(opt.imageAlt || "") + '">' +
        (opt.medal ? '<span class="kfin-medal-ring" aria-hidden="true"></span><img class="kfin-medal" src="' + esc(opt.medal) + '" alt="' + esc(opt.medalAlt || "金メダル") + '">' : "") + "</div>" : "") +
      '<div class="kfin-title" role="heading" aria-level="2">' + R(opt.title || "ぜんぶ クリア!") + "</div>" +
      (opt.sub ? '<div class="kfin-sub">' + R(opt.sub) + "</div>" : "") +
      (stats ? '<div class="kfin-stats">' + stats + "</div>" : "") +
      (opt.verse ? '<div class="kfin-verse">' + R(opt.verse) + (opt.ref ? '<span class="ref">' + R(opt.ref) + "</span>" : "") + (opt.copy ? '<span class="cp">' + esc(opt.copy) + "</span>" : "") + "</div>" : "") +
      '<div class="kfin-btns">' + btns.map(function (b, i) { return '<button type="button" data-b="' + i + '" class="' + (b.primary ? "" : "sub") + '">' + R(b.label) + "</button>"; }).join("") + "</div>" +
      (reduce ? "" : '<p class="kfin-tip">' + R("{画面|がめん}を タップすると {花火|はなび}が あがるよ") + "</p>") + "</div>";
    document.body.appendChild(el);
    var c = { el: el, opt: opt, ov: document.documentElement.style.overflow, prevFocus: document.activeElement };
    document.documentElement.style.overflow = "hidden";
    cur = c;
    var snd = null;
    if (opt.sound !== false) {
      if (opt.music) {
        snd = fanfare(opt.volume, true);   // 花火の音だけ
        try {
          var au = new Audio(opt.music); au.volume = Math.max(0, Math.min(1, (opt.volume == null ? .6 : opt.volume) * .9)); c.music = au;
          var fallback = function () { if (cur === c && !c.synth) { c.synth = 1; fanfare(opt.volume); } };
          au.addEventListener("error", fallback);
          var pr = au.play(); if (pr && pr.catch) pr.catch(fallback);
        } catch (e) { fanfare(opt.volume); }
      } else snd = fanfare(opt.volume);
    }
    c.sky = reduce ? null : Sky(el.querySelector("canvas"), snd);
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add("on"); }); });

    // 数字を数えあげる → みことば → ボタン
    var base = reduce ? 0 : 1700, statEls = el.querySelectorAll(".kfin-stat");
    Array.prototype.forEach.call(statEls, function (s, i) {
      setTimeout(function () {
        if (cur !== c) return; s.classList.add("on");
        var v = Number(opt.stats[i].value) || 0, n = s.querySelector(".n"), t0 = performance.now(), d = reduce ? 1 : 900;
        (function tick(now) { var k = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - k, 3); n.textContent = Math.round(v * e); if (k < 1 && cur === c) requestAnimationFrame(tick); else n.textContent = v; })(t0);
      }, base + i * 260);
    });
    var after = base + statEls.length * 260 + (reduce ? 0 : 500);
    setTimeout(function () { if (cur !== c) return; var v = el.querySelector(".kfin-verse"); if (v) v.classList.add("on"); }, after);
    setTimeout(function () {
      if (cur !== c) return; el.querySelector(".kfin-btns").classList.add("on"); var tp = el.querySelector(".kfin-tip"); if (tp) tp.classList.add("on");
      var f = el.querySelector(".kfin-btns button"); try { f && f.focus({ preventScroll: true }); } catch (e) {}
    }, after + (reduce ? 0 : 600));

    Array.prototype.forEach.call(el.querySelectorAll(".kfin-btns button"), function (b) {
      b.addEventListener("click", function (ev) { ev.stopPropagation(); var o = btns[+b.getAttribute("data-b")]; close(o && o.onClick); });
    });
    el.addEventListener("pointerdown", function (ev) {
      if (!c.sky || ev.target.closest("button,a,.kfin-verse")) return;
      c.sky.tapAt(ev.clientX, ev.clientY);
    });
    c.key = function (ev) { if (ev.key === "Escape") { ev.preventDefault(); close(); } };
    document.addEventListener("keydown", c.key);
    return { close: function () { close(); } };
  }

  window.KFinale = { show: show, close: function () { close(); }, isOpen: function () { return !!cur; } };
})();
