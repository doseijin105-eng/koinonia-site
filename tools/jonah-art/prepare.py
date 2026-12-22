"""ヨナと大きな魚:Gemini で作った元の絵(png/jpg)を、ゲームで使う webp に加工する。

使い方:
  python3 tools/jonah-art/prepare.py <元の絵のフォルダ>
元の絵のフォルダに、jonah/ART.md の「保存名」(例: sheet_jonah1.png)で置く。
できた webp は jonah/assets/ に入り、最後に jonah/index.html の ART_LIST に貼る1行を表示する。
背景の切り抜きは rembg があれば使い(pip install "rembg[cpu]")、なければ白い背景を端からぬりつぶして消す。
"""
import sys, os, glob
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'jonah', 'assets')

# 保存名: (種類, 分け方, できる webp の名前, 長い辺/高さ)
#   bg     … 背景。切り抜かない。幅 W にする
#   sprite … 背景を消して余白を切り詰める。高さ H にする
#   cols   … 横に n 等分してから、1つずつ sprite と同じ加工
JOBS = {
    'title_bg':      ('bg', 1, ['title_bg'], 1600),
    'sky_calm':      ('bg', 1, ['sky_calm'], 1600),
    'sky_storm':     ('bg', 1, ['sky_storm'], 1600),
    'sea_day':       ('bg', 1, ['sea_day'], 1600),
    'sea_night':     ('bg', 1, ['sea_night'], 1600),
    'town_far':      ('sprite', 1, ['town_far'], 400),
    'ship':          ('sprite', 1, ['ship'], 520),
    'palace':        ('sprite', 1, ['palace'], 600),
    'fish':          ('sprite', 1, ['fish'], 300),
    'fish_open':     ('sprite', 1, ['fish_open'], 300),
    'sheet_crates':  ('cols', 3, ['crate_box', 'crate_barrel', 'crate_jar'], 160),
    'sheet_houses':  ('cols', 4, ['house_1', 'house_2', 'house_3', 'house_4'], 480),
    'sheet_jonah1':  ('cols', 3, ['jonah_stand', 'jonah_happy', 'jonah_shout'], 300),
    'sheet_jonah2':  ('cols', 2, ['jonah_up', 'jonah_kneel'], 300),
    'jonah_sleep':   ('sprite', 1, ['jonah_sleep'], 160),
    'sheet_sailor1': ('cols', 2, ['sailor1_stand', 'sailor1_pull'], 300),
    'sheet_sailor2': ('cols', 2, ['sailor2_stand', 'sailor2_pull'], 300),
    'sheet_man':     ('cols', 2, ['ppl_man_cross', 'ppl_man_kneel'], 300),
    'sheet_woman':   ('cols', 2, ['ppl_woman_cross', 'ppl_woman_kneel'], 300),
    'sheet_child':   ('cols', 2, ['ppl_child_cross', 'ppl_child_kneel'], 300),
    'sheet_merchant':('cols', 2, ['ppl_merchant_cross', 'ppl_merchant_kneel'], 300),
    'sheet_elder':   ('cols', 2, ['ppl_elder_cross', 'ppl_elder_kneel'], 300),
    'sheet_king':    ('cols', 2, ['king_cross', 'king_kneel'], 360),
    'sheet_cow':     ('cols', 2, ['cow', 'cow_sack'], 220),
    'sheet_sheep':   ('cols', 2, ['sheep', 'sheep_sack'], 200),
}

try:
    from rembg import remove, new_session
    _sess = new_session('isnet-general-use')
    def cutout(im):
        return remove(im.convert('RGB'), session=_sess).convert('RGBA')
except Exception:
    def cutout(im):
        """白い背景を、絵の端からつながっている所だけ透明にする(中の白は残す)"""
        im = im.convert('RGBA')
        w, h = im.size
        px = im.load()
        seen = bytearray(w * h)
        stack = [(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)]
        while stack:
            x, y = stack.pop()
            i = y * w + x
            if seen[i]:
                continue
            seen[i] = 1
            r, g, b, a = px[x, y]
            if min(r, g, b) < 232:
                continue
            px[x, y] = (r, g, b, 0)
            if x > 0: stack.append((x - 1, y))
            if x < w - 1: stack.append((x + 1, y))
            if y > 0: stack.append((x, y - 1))
            if y < h - 1: stack.append((x, y + 1))
        return im

def trim(im, pad=4):
    a = im.getchannel('A').point(lambda v: 255 if v > 40 else 0)
    box = a.getbbox()
    if not box:
        return im
    x0, y0, x1, y1 = box
    return im.crop((max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad), min(im.height, y1 + pad)))

def save(im, name, kind):
    path = os.path.join(OUT, name + '.webp')
    q = 80
    while True:
        if kind == 'bg':
            im.convert('RGB').save(path, 'WEBP', quality=q, method=6)
        else:
            im.save(path, 'WEBP', quality=q, method=6)
        kb = os.path.getsize(path) // 1024
        if kb <= 280 or q <= 50:
            break
        q -= 8
    print(f'  {name}.webp  {im.width}x{im.height}  {kb}KB')

def fit_h(im, h):
    return im if im.height <= h else im.resize((round(im.width * h / im.height), h), Image.LANCZOS)

def main(src):
    os.makedirs(OUT, exist_ok=True)
    for raw, (kind, n, names, size) in JOBS.items():
        files = [f for f in glob.glob(os.path.join(src, raw + '.*')) if f.lower().endswith(('.png', '.jpg', '.jpeg', '.webp'))]
        if not files:
            continue
        im = ImageOps.exif_transpose(Image.open(files[0]))
        print(raw)
        if kind == 'bg':
            if im.width > size:
                im = im.resize((size, round(im.height * size / im.width)), Image.LANCZOS)
            save(im, names[0], 'bg')
            continue
        w = im.width / n
        parts = [im.crop((round(i * w), 0, round((i + 1) * w), im.height)) for i in range(n)]
        for part, name in zip(parts, names):
            save(fit_h(trim(cutout(part)), size), name, 'sprite')
    have = sorted(os.path.basename(f)[:-5] for f in glob.glob(os.path.join(OUT, '*.webp')))
    print('\njonah/index.html の ART_LIST:')
    print('const ART_LIST=[' + ','.join(f"'{x}'" for x in have) + '];')

if __name__ == '__main__':
    if len(sys.argv) != 2:
        print(__doc__)
        sys.exit(1)
    main(sys.argv[1])
