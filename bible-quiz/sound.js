/* 音。最初のタップまでは鳴らしません。ファイルが無い効果音・BGMは、合成音か無音で動きます */
(function(){
"use strict";
let ctx = null, master = null, vol = 0.6, muted = false, unlocked = false, bgmEl = null, bgmName = null, wantBgm = null;
const BGM = { menu:"assets/bgm_menu.mp3", journey:"assets/bgm_journey.mp3", quiz:"assets/bgm_quiz.mp3", result:"assets/bgm_result.mp3", gate:"assets/bgm_gate.mp3", xmas:"assets/bgm_xmas.mp3", shelf:"assets/bgm_shelf.mp3", exam:"assets/bgm_exam.mp3", chal:"assets/bgm_chal.mp3", lent:"assets/bgm_lent.mp3", easter:"assets/bgm_easter.mp3", pent:"assets/bgm_pent.mp3" };
const FALLBACK = { result:"menu", gate:"quiz", xmas:"quiz", shelf:"menu", exam:"quiz", chal:"quiz", lent:"quiz", easter:"quiz", pent:"quiz" };   // その曲のファイルが無いときに鳴らす曲
const has = n => !!BGM[n] && (window.SNDFILES || []).includes(BGM[n].split("/").pop());
function ensure(){ if (ctx) return ctx; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  try { ctx = new AC(); master = ctx.createGain(); master.gain.value = muted ? 0 : vol; master.connect(ctx.destination); } catch(e){ ctx = null; } return ctx; }
function tone(freq, t0, dur, type, gain, slideTo){
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type || "sine"; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(gain || 0.25, t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.02);
}
const N = { C5:523.25, D5:587.33, E5:659.25, F5:698.46, G5:783.99, A5:880, B5:987.77, C6:1046.5, E6:1318.5, G6:1568, G4:392, E4:329.63, C4:261.63, A4:440 };
const SE = {
  tap(t){ tone(880, t, 0.06, "triangle", 0.12); },
  ok(t){ tone(N.E5, t, 0.12, "triangle", 0.25); tone(N.G5, t+0.09, 0.12, "triangle", 0.25); tone(N.C6, t+0.18, 0.28, "triangle", 0.28); },
  ng(t){ tone(N.E4, t, 0.18, "sine", 0.28, N.C4); tone(N.C4, t+0.16, 0.3, "sine", 0.22, 200); },
  combo(t){ [N.C5,N.E5,N.G5,N.C6,N.E6].forEach((f,i) => tone(f, t+i*0.06, 0.16, "triangle", 0.22)); },
  hint(t){ tone(N.A5, t, 0.1, "sine", 0.2); tone(N.E6, t+0.1, 0.2, "sine", 0.2); },
  stamp(t){ tone(160, t, 0.12, "square", 0.25, 70); tone(N.G5, t+0.12, 0.3, "triangle", 0.2); },
  star(t){ tone(N.C6, t, 0.1, "triangle", 0.22); tone(N.G6, t+0.07, 0.25, "triangle", 0.22); },
  levelup(t){ [N.G4,N.C5,N.E5,N.G5,N.C6,N.E6,N.G6].forEach((f,i) => tone(f, t+i*0.08, 0.22, "triangle", 0.24)); tone(N.C6, t+0.62, 0.6, "sine", 0.2); },
  clear(t){ [[N.C5,0],[N.E5,0.12],[N.G5,0.24],[N.C6,0.36],[N.G5,0.5],[N.C6,0.62]].forEach(([f,d]) => tone(f, t+d, 0.25, "triangle", 0.25)); tone(N.E6, t+0.62, 0.7, "sine", 0.18); },
  fail(t){ tone(N.A4, t, 0.25, "sine", 0.22); tone(N.G4, t+0.22, 0.25, "sine", 0.22); tone(N.E4, t+0.44, 0.5, "sine", 0.22); },
  tick(t){ tone(1200, t, 0.03, "square", 0.06); }
};
// 効果音ファイル(ChatGPT で作成)があればそれを鳴らす。読めていないときは下の合成音
const SEFILE = { tap:"tap", ok:"ok", ng:"ng", combo:"combo", levelup:"levelup", clear:"clear", stamp:"sticker", star:"sticker" };
const sePath = k => "assets/sfx/se_" + k + ".mp3";
function se(name){ if (!unlocked || muted) return;
  if (SEFILE[name] && window.KSfx){ if (KSfx.play(sePath(SEFILE[name]), vol * 0.8)) return; } const c = ensure(); if (!c || !SE[name]) return; try { if (c.state === "suspended") c.resume(); SE[name](c.currentTime + 0.01); } catch(e){} }
function applyBgm(){
  if (!unlocked) return;
  if (bgmName !== wantBgm){
    if (bgmEl){ try { bgmEl.pause(); } catch(e){} bgmEl = null; }
    bgmName = wantBgm;
    if (bgmName && BGM[bgmName] && (window.SNDFILES || []).includes(BGM[bgmName].split("/").pop())){ try { bgmEl = new Audio(BGM[bgmName]); bgmEl.loop = true; bgmEl.preload = "auto"; bgmEl.addEventListener("error", () => { bgmEl = null; }); } catch(e){ bgmEl = null; } }
  }
  if (bgmEl){ bgmEl.volume = Math.min(1, vol * 0.5); if (muted || document.hidden) { try { bgmEl.pause(); } catch(e){} } else { const p = bgmEl.play(); if (p && p.catch) p.catch(() => {}); } }
}
function bgm(name){ if (name && !has(name) && FALLBACK[name]) name = FALLBACK[name]; wantBgm = name || null; applyBgm(); }
function unlock(){ if (unlocked) return; unlocked = true; if (window.KSfx) KSfx.preload([...new Set(Object.values(SEFILE))].map(sePath)); const c = ensure(); if (c && c.state === "suspended") c.resume().catch(() => {}); applyBgm(); }
function setVolume(v){ vol = Math.max(0, Math.min(1, v)); if (master) master.gain.value = muted ? 0 : vol; applyBgm(); }
function mute(m){ muted = !!m; if (master) master.gain.value = muted ? 0 : vol; applyBgm(); }
document.addEventListener("visibilitychange", applyBgm);
window.Snd = { se, bgm, unlock, setVolume, mute, state:() => ({ vol, muted, unlocked, ctx: ctx ? ctx.state : "none", bgm: bgmName }) };
})();
