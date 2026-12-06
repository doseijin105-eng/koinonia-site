// 迷子の羊をさがせ「みんなのランキング」(合計タイム、少ないほど上位)
// Cloudflare Pages 版。中身のきまりは netlify/functions/sheep-scores.mjs と同じです(直すときは両方を直す)。
// ふつう(5ラウンド)は "board"、100匹モード(?mode=100 / mode:"100")は "board100"、
// スマホの群れモード(10→20→30匹、?mode=flock / mode:"flock")は "boardflock" に分けて保存
import { getStore } from "../_lib/store.js";

const KEEP = 300;
const HDR = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: HDR });
const cleanName = s => String(s || "").replace(/[\u0000-\u001f\u007f<>&"'`\\]/g, "").trim().slice(0, 12);
const LANGS = new Set(["ja", "en", "es", "id", "ko", "pt", "tl", "zh-hans", "zh-hant"]);
const boardKey = m => (m === "100" ? "board100" : m === "flock" ? "boardflock" : "board");
const cmp = (a, b) => a.time - b.time || a.created_at.localeCompare(b.created_at);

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
    const time = Math.round(Number(b && b.time) * 10) / 10;
    if (!name || !Number.isFinite(time) || time < 3 || time > 900) return json({ error: "invalid" }, 400);
    const lang = LANGS.has(b.lang) ? b.lang : "ja";
    const key = boardKey(b.mode);

    const ip = req.headers.get("cf-connecting-ip") || "unknown";
    const rlKey = "rl:" + ip.replace(/[^0-9a-fA-F:.]/g, "");
    const last = await store.get(rlKey, { type: "json" });
    const now = Date.now();
    if (last && now - last.t < 3000) return json({ error: "slow down" }, 429);
    await store.setJSON(rlKey, { t: now });

    const ent = { name, time, lang, created_at: new Date(now).toISOString() };
    const rows = (await store.get(key, { type: "json" })) || [];
    const i = rows.findIndex(r => r.name === name);
    if (i >= 0) {
      if (rows[i].time <= time) return json({ ok: true, improved: false, rank: i + 1 });
      rows.splice(i, 1);
    }
    rows.push(ent);
    rows.sort(cmp);
    const kept = rows.slice(0, KEEP);
    await store.setJSON(key, kept);
    return json({ ok: true, improved: true, rank: kept.findIndex(r => r.name === name) + 1 });
  }

  return json({ error: "method" }, 405);
};
