// 迷子の羊をさがせ「みんなのランキング」(合計タイム、少ないほど上位)
// ふつう(5ラウンド)は "board"、100匹モード(?mode=100 / mode:"100")は "board100"、
// スマホの群れモード(10→20→30匹、?mode=flock / mode:"flock")は "boardflock" に分けて保存
// 60秒チャレンジ(?mode=rush / mode:"rush")は "boardrush"。こちらは見つけた数(score、多いほど上位)
import { getStore } from "../_lib/store.js";
import { pidOf, upsert } from "../_lib/rank.js";

const KEEP = 300;
const HDR = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: HDR });
const cleanName = s => String(s || "").replace(/[\u0000-\u001f\u007f<>&"'`\\]/g, "").trim().slice(0, 12);
const LANGS = new Set(["ja", "en", "es", "id", "ko", "pt", "tl", "zh-hans", "zh-hant"]);
const boardKey = m => (m === "100" ? "board100" : m === "flock" ? "boardflock" : m === "rush" ? "boardrush" : "board");
const cmp = (a, b) => a.time - b.time || a.created_at.localeCompare(b.created_at);
const cmpRush = (a, b) => b.score - a.score || a.created_at.localeCompare(b.created_at);
const RUSH_MAX = 120; // 画面の側も120匹で終わる(sheep-game.js の RUSH_CAP と同じ数にする)

export const onRequest = async ctx => {
  const req = ctx.request;
  const store = getStore(ctx.env, "sheep-ranking");

  if (req.method === "GET") {
    const key = boardKey(new URL(req.url).searchParams.get("mode"));
    const rows = (await store.get(key, { type: "json" })) || [];
    return json(rows.slice(0, 100));
  }

  if (req.method === "POST") {
    let b;
    try { b = await req.json(); } catch { return json({ error: "body" }, 400); }
    const name = cleanName(b && b.name);
    const rush = !!b && b.mode === "rush";
    const time = Math.round(Number(b && b.time) * 10) / 10;
    const score = Number(b && b.score);
    if (!name) return json({ error: "invalid" }, 400);
    if (rush ? !(Number.isInteger(score) && score >= 1 && score <= RUSH_MAX) : !(Number.isFinite(time) && time >= 3 && time <= 900)) return json({ error: "invalid" }, 400);
    const lang = LANGS.has(b.lang) ? b.lang : "ja";
    const key = boardKey(b.mode);

    const ip = req.headers.get("cf-connecting-ip") || "unknown";
    const rlKey = "rl:" + ip.replace(/[^0-9a-fA-F:.]/g, "");
    const last = await store.get(rlKey, { type: "json" });
    const now = Date.now();
    if (last && now - last.t < 3000) return json({ error: "slow down" }, 429);
    await store.setJSON(rlKey, { t: now });

    const ent = rush ? { name, score, lang, created_at: new Date(now).toISOString() } : { name, time, lang, created_at: new Date(now).toISOString() };
    const rows = (await store.get(key, { type: "json" })) || [];
    const res = rush
      ? upsert(rows, ent, await pidOf(b && b.id), (x, y) => x.score > y.score, cmpRush, KEEP)
      : upsert(rows, ent, await pidOf(b && b.id), (x, y) => x.time < y.time, cmp, KEEP);
    if (res.improved) await store.setJSON(key, res.rows);
    return json({ ok: true, improved: res.improved, rank: res.rank });
  }

  return json({ error: "method" }, 405);
};
