// モフ博士のうさぎクイズ「みんなのランキング」
// Cloudflare D1 にボードごとのスコアを保存します。
import { getStore } from "../_lib/store.js";
import { pidOf, upsert } from "../_lib/rank.js";

const BOARDS = new Set(["trivia", "photo", "peek", "survival", "exam-intro", "exam-basic", "exam-mid", "exam-adv", "tf", "shigusa", "boss", "winter"]);
const RANK_MAX = 1000;
const KEEP = 300;
const HDR = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: HDR });
const cleanNick = s => String(s || "").replace(/[\u0000-\u001f\u007f<>&"'`\\]/g, "").trim().slice(0, 12);

export const onRequest = async ctx => {
  const req = ctx.request;
  const store = getStore(ctx.env, "usagi-ranking");
  const url = new URL(req.url);

  if (req.method === "GET") {
    const board = url.searchParams.get("board");
    if (!BOARDS.has(board)) return json({ error: "board" }, 400);
    const rows = (await store.get("b:" + board, { type: "json" })) || [];
    return json(rows.slice(0, 100));
  }

  if (req.method === "POST") {
    let body;
    try { body = await req.json(); } catch { return json({ error: "body" }, 400); }
    const board = body && body.board;
    const name = cleanNick(body && body.name);
    const score = Math.round(Number(body && body.score));
    if (!BOARDS.has(board) || !name || !Number.isFinite(score) || score < 1 || score > RANK_MAX) return json({ error: "invalid" }, 400);

    // 同じ人の連続送信をふせぐ(3秒に1回)
    const ip = req.headers.get("cf-connecting-ip") || "unknown";
    const rlKey = "rl:" + ip.replace(/[^0-9a-fA-F:.]/g, "");
    const last = await store.get(rlKey, { type: "json" });
    const now = Date.now();
    if (last && now - last.t < 3000) return json({ error: "slow down" }, 429);
    await store.setJSON(rlKey, { t: now });

    const key = "b:" + board;
    const rows = (await store.get(key, { type: "json" })) || [];
    const ent = { name, score, created_at: new Date(now).toISOString() };
    const sort = (a, b) => b.score - a.score || a.created_at.localeCompare(b.created_at);
    const res = upsert(rows, ent, await pidOf(body && body.id), (x, y) => x.score > y.score, sort, KEEP);
    if (res.improved) await store.setJSON(key, res.rows);
    return json({ ok: true, improved: res.improved, rank: res.rank });
  }

  return json({ error: "method" }, 405);
};
