// /api/... で保存先につながらないとき(D1 をまだつないでいない等)は 503 を返します。
// 画面側は /api に届かないときランキングを隠して、端末の記録だけで遊べます。
export const onRequest = async ctx => {
  try {
    return await ctx.next();
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ error: "unavailable" }), {
      status: 503,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
    });
  }
};
