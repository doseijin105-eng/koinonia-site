// 五つのパンと二匹の魚「みんなのランキング」(60びょうチャレンジのスコア)
import { getStore } from "../_lib/store.js";
import { pidOf, upsert } from "../_lib/rank.js";

const BOARDS = new Set(["60"]);
const KEEP = 300;
const HDR = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: HDR });
const clean = (s, n) => String(s || "").replace(/[\u0000-\u001f\u007f<>&"'`\\]/g, "").trim().slice(0, n);
const cmp = (a, b) => b.score - a.score || a.created_at.localeCompare(b.created_at);

export const onRequest = async ctx => {
  const req = ctx.request;
  const store = getStore(ctx.env, "five-loaves-ranking");
  const url = new URL(req.url);

  if (req.method === "GET") {
    const board = url.searchParams.get("board");
    if (!BOARDS.has(board)) return json({ error: "board" }, 400);
    const rows = (await store.get("b:" + board, { type: "json" })) || [];
    return json(rows.slice(0, 100));
  }

  if (req.method === "POST") {
    let b;
    try { b = await req.json(); } catch { return json({ error: "body" }, 400); }
    const board = String(b && b.board);
    const name = clean(b && b.name, 12);
    const score = Math.round(Number(b && b.score));
    // 1組を満腹にすると 50か100点 + れんぞくボーナス(最大100点)、おかわりは20点。機械で最速にとどけても 16000点ほどなので 30000点を上限にする
    if (!BOARDS.has(board) || !name || !Number.isFinite(score) || score < 50 || score > 30000) return json({ error: "invalid" }, 400);

    const ip = req.headers.get("cf-connecting-ip") || "unknown";
    const rlKey = "rl:" + ip.replace(/[^0-9a-fA-F:.]/g, "");
    const last = await store.get(rlKey, { type: "json" });
    const now = Date.now();
    if (last && now - last.t < 3000) return json({ error: "slow down" }, 429);
    await store.setJSON(rlKey, { t: now });

    const key = "b:" + board;
    const rows = (await store.get(key, { type: "json" })) || [];
    const ent = { name, score, created_at: new Date(now).toISOString() };
    const res = upsert(rows, ent, await pidOf(b && b.id), (x, y) => x.score > y.score, cmp, KEEP);
    if (res.improved) await store.setJSON(key, res.rows);
    return json({ ok: true, improved: res.improved, rank: res.rank });
  }

  return json({ error: "method" }, 405);
};
