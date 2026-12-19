"""Gemini で作った「群衆の人」の横長の絵(白い背景に同じ人が3人)を、ゲーム用の3コマの絵にする。

使い方: python3 crowd.py <Geminiの絵> <man|woman|kid|elder>
できるもの: five-loaves/assets/ppl_<kind>.webp(背景は透明、3コマを同じ大きさで横に並べる。下そろえ)
左から「ふつう」「しょんぼり」「よろこび」の順にしておくこと。
"""
import sys
from collections import deque
from pathlib import Path
from PIL import Image

H = 180  # 1コマの高さ(ゲームでは 50px 前後で描くので、高解像度の画面でも足りる)


def clear_white(im, tol=28):
    """ふちから続く白っぽい所だけを透明にする(服の白い所は残る)。"""
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()
    seen = bytearray(w * h)
    q = deque()
    for x in range(w):
        q.append((x, 0)); q.append((x, h - 1))
    for y in range(h):
        q.append((0, y)); q.append((w - 1, y))
    while q:
        x, y = q.popleft()
        i = y * w + x
        if seen[i]:
            continue
        seen[i] = 1
        r, g, b, a = px[x, y]
        if min(r, g, b) < 255 - tol:
            continue
        px[x, y] = (r, g, b, 0)
        if x > 0: q.append((x - 1, y))
        if x < w - 1: q.append((x + 1, y))
        if y > 0: q.append((x, y - 1))
        if y < h - 1: q.append((x, y + 1))
    return im


def split3(im):
    """透明な列のすき間で3人に分ける。見つからなければ3等分。"""
    w, h = im.size
    a = im.getchannel("A")
    cols = [a.crop((x, 0, x + 1, h)).getbbox() is not None for x in range(w)]
    runs, x = [], 0
    while x < w:
        if cols[x]:
            s = x
            while x < w and cols[x]:
                x += 1
            runs.append((s, x))
        else:
            x += 1
    runs = [r for r in runs if r[1] - r[0] > w * 0.08]
    if len(runs) != 3:
        runs = [(w * k // 3, w * (k + 1) // 3) for k in range(3)]
    return [im.crop((s, 0, e, h)) for s, e in runs]


def main(src, kind):
    im = clear_white(Image.open(src))
    parts = []
    for p in split3(im):
        bb = p.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox()
        parts.append(p.crop(bb))
    top = max(p.height for p in parts)
    sc = H / top
    parts = [p.resize((max(1, round(p.width * sc)), max(1, round(p.height * sc))), Image.LANCZOS) for p in parts]
    fw = max(p.width for p in parts) + 4
    sheet = Image.new("RGBA", (fw * 3, H), (0, 0, 0, 0))
    for k, p in enumerate(parts):
        sheet.alpha_composite(p, (k * fw + (fw - p.width) // 2, H - p.height))
    out = Path(__file__).resolve().parents[2] / "five-loaves" / "assets" / f"ppl_{kind}.webp"
    sheet.save(out, "WEBP", quality=88, method=6)
    print(out, sheet.size, out.stat().st_size, "bytes")


if __name__ == "__main__":
    if len(sys.argv) != 3 or sys.argv[2] not in ("man", "woman", "kid", "elder"):
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
