#!/usr/bin/env python3
"""五つのパンと二匹の魚の絵(SVG)を作る。
使い方: python3 tools/five-loaves-art/art.py /tmp/fl-svg
        node tools/five-loaves-art/render.js /tmp/fl-svg five-loaves/assets
SVG をブラウザで PNG にし、webp にして five-loaves/assets/ に置く。
イエスさまは描かない(光や手もとで表す)。"""
import math, os, random, sys

OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp/fl-svg"
os.makedirs(OUT, exist_ok=True)
INK = "#4a2f1a"
ROBES = ["#e5735b", "#5b8fe5", "#e5c55b", "#9b6be0", "#5bc49a", "#e58fb8", "#d9894a", "#7aa0b8", "#c0504d", "#6c9a3c"]
SKINS = ["#f2c9a0", "#d9a679", "#b98258", "#e8b98c"]
HAIRS = ["#3b2612", "#1d140b", "#5a3a1e", "#7a4a22"]
CLOTHS = ["#f3ead2", "#d8c7a8", "#b9d3e8", "#f0c9a0", "#e9e1f5", "#cfe6c4"]


def save(name, w, h, body, bg=False):
    with open(os.path.join(OUT, name + ".svg"), "w", encoding="utf-8") as f:
        f.write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{body}</svg>')


# ---------- 部品 ----------
def defs():
    return f'''<defs>
<radialGradient id="sun" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#fff2a8" stop-opacity=".9"/><stop offset="1" stop-color="#fff2a8" stop-opacity="0"/></radialGradient>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fc0ee"/><stop offset=".7" stop-color="#bfe8fb"/><stop offset="1" stop-color="#e8f7fd"/></linearGradient>
<linearGradient id="lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f97cf"/><stop offset="1" stop-color="#86cbeb"/></linearGradient>
<linearGradient id="grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8db74"/><stop offset=".45" stop-color="#82c55c"/><stop offset="1" stop-color="#5aa443"/></linearGradient>
<linearGradient id="bread" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1bd6c"/><stop offset=".6" stop-color="#d08a3e"/><stop offset="1" stop-color="#a8652a"/></linearGradient>
<linearGradient id="fish" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f9fba"/><stop offset=".55" stop-color="#a9c4d8"/><stop offset="1" stop-color="#e3eef5"/></linearGradient>
<linearGradient id="wick" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9a061"/><stop offset="1" stop-color="#9c6630"/></linearGradient>
<radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff6c2" stop-opacity=".95"/><stop offset="1" stop-color="#fff6c2" stop-opacity="0"/></radialGradient>
</defs>'''


def bread(x, y, s=1, rot=0):
    return f'''<g transform="translate({x},{y}) rotate({rot}) scale({s})">
<ellipse cx="0" cy="3" rx="30" ry="18" fill="#000" opacity=".12"/>
<ellipse cx="0" cy="0" rx="30" ry="19" fill="url(#bread)" stroke="{INK}" stroke-width="3"/>
<ellipse cx="-4" cy="-6" rx="19" ry="8" fill="#f7cf88" opacity=".75"/>
<path d="M-15 -11 Q-10 0 -13 9 M-2 -14 Q3 -2 0 11 M11 -11 Q16 0 13 9" stroke="#8a4f1d" stroke-width="3" fill="none" stroke-linecap="round"/>
<circle cx="-18" cy="-2" r="1.6" fill="#fff3d0"/><circle cx="6" cy="-9" r="1.4" fill="#fff3d0"/><circle cx="18" cy="2" r="1.5" fill="#fff3d0"/>
</g>'''


def fish(x, y, s=1, rot=0, flip=False):
    fx = -1 if flip else 1
    return f'''<g transform="translate({x},{y}) rotate({rot}) scale({s*fx},{s})">
<path d="M22 0 L42 -16 Q38 0 42 16 Z" fill="#8fb1c9" stroke="#2f4b63" stroke-width="3" stroke-linejoin="round"/>
<path d="M-30 0 Q-18 -20 8 -17 Q22 -12 26 0 Q22 12 8 17 Q-18 20 -30 0 Z" fill="url(#fish)" stroke="#2f4b63" stroke-width="3"/>
<path d="M-4 -16 Q4 -26 14 -14" fill="#8fb1c9" stroke="#2f4b63" stroke-width="2.5"/>
<path d="M-8 -8 Q0 0 -8 8 M2 -9 Q10 0 2 9" stroke="#6d8ea8" stroke-width="2" fill="none"/>
<path d="M-26 3 Q-22 7 -17 5" stroke="#2f4b63" stroke-width="2" fill="none" stroke-linecap="round"/>
<circle cx="-19" cy="-4" r="5" fill="#fff" stroke="#2f4b63" stroke-width="1.6"/><circle cx="-20" cy="-4" r="2.6" fill="#1b2b3a"/><circle cx="-21" cy="-5" r="1" fill="#fff"/>
</g>'''


def basket(x, y, s=1, content="", wide=1.0):
    w = 46 * wide
    weave = "".join(f'<path d="M{-w+8+i*(2*w-16)/6:.1f} -14 L{(-w+8+i*(2*w-16)/6)*0.78:.1f} 30" stroke="#7a4a22" stroke-width="2.4"/>' for i in range(7))
    rows = "".join(f'<path d="M{-w+3+j*3} {-4+j*11} L{w-3-j*3} {-4+j*11}" stroke="#f0c07c" stroke-width="2" opacity=".7"/>' for j in range(3))
    return f'''<g transform="translate({x},{y}) scale({s})">
<ellipse cx="0" cy="33" rx="{w*0.85}" ry="7" fill="#000" opacity=".15"/>
{content}
<path d="M{-w} -14 L{w} -14 L{w*0.78} 30 Q0 36 {-w*0.78} 30 Z" fill="url(#wick)" stroke="{INK}" stroke-width="3.2" stroke-linejoin="round"/>
{weave}{rows}
<rect x="{-w-5}" y="-22" width="{2*w+10}" height="12" rx="6" fill="#b47a3c" stroke="{INK}" stroke-width="3.2"/>
<path d="M{-w+2} -16 L{w-2} -16" stroke="#e3ad69" stroke-width="2"/>
</g>'''


def hands(x, y, s, skin):
    return f'<g transform="translate({x},{y}) scale({s})"><circle cx="-48" cy="-6" r="9" fill="{skin}" stroke="{INK}" stroke-width="3"/><circle cx="48" cy="-6" r="9" fill="{skin}" stroke="{INK}" stroke-width="3"/></g>'


def person(x, y, s=1, kind="man", robe="#5b8fe5", skin="#f2c9a0", hair="#3b2612", cloth="#f3ead2", mood="happy", arms="lap", hold=""):
    """座っている人。(x,y) はおしりの位置。"""
    k = kind
    hs = 0.82 if k == "kid" else 1
    g = [f'<g transform="translate({x},{y}) scale({s*hs})">']
    g.append(f'<ellipse cx="0" cy="4" rx="34" ry="7" fill="#000" opacity=".12"/>')
    # からだ
    g.append(f'<path d="M-30 4 Q-32 -38 0 -44 Q32 -38 30 4 Z" fill="{robe}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>')
    g.append(f'<path d="M-6 -43 L0 -28 L6 -43" fill="none" stroke="{INK}" stroke-width="2" opacity=".5"/>')
    if k != "kid":
        g.append(f'<path d="M-30 -8 Q0 -2 30 -8" fill="none" stroke="#000" stroke-width="5" opacity=".12"/>')
    # うで
    if arms == "up":
        g.append(f'<path d="M-24 -32 Q-40 -52 -34 -72" stroke="{robe}" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M-24 -32 Q-40 -52 -34 -72" stroke="{INK}" stroke-width="15" stroke-linecap="round" fill="none" opacity=".0"/>')
        g.append(f'<circle cx="-34" cy="-74" r="7" fill="{skin}" stroke="{INK}" stroke-width="2.5"/>')
        g.append(f'<path d="M24 -32 Q40 -52 34 -72" stroke="{robe}" stroke-width="12" stroke-linecap="round" fill="none"/><circle cx="34" cy="-74" r="7" fill="{skin}" stroke="{INK}" stroke-width="2.5"/>')
    elif arms == "hold":
        g.append(f'<path d="M-22 -28 Q-18 -10 0 -12 Q18 -10 22 -28" stroke="{INK}" stroke-width="2.5" fill="none" opacity=".6"/>')
        g.append(hold)
        g.append(f'<circle cx="-14" cy="-14" r="6.5" fill="{skin}" stroke="{INK}" stroke-width="2.3"/><circle cx="14" cy="-14" r="6.5" fill="{skin}" stroke="{INK}" stroke-width="2.3"/>')
    else:
        g.append(f'<path d="M-22 -30 Q-20 -12 -6 -10 M22 -30 Q20 -12 6 -10" stroke="{INK}" stroke-width="2.5" fill="none" opacity=".6"/>')
        g.append(f'<circle cx="-5" cy="-11" r="6" fill="{skin}" stroke="{INK}" stroke-width="2.3"/><circle cx="5" cy="-11" r="6" fill="{skin}" stroke="{INK}" stroke-width="2.3"/>')
    # 頭
    hy = -66
    if k == "woman":
        g.append(f'<path d="M-24 {hy+2} Q-26 {hy-30} 0 {hy-30} Q26 {hy-30} 24 {hy+2} L28 {hy+34} L-28 {hy+34} Z" fill="{cloth}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>')
    g.append(f'<circle cx="0" cy="{hy}" r="21" fill="{skin}" stroke="{INK}" stroke-width="3"/>')
    if k == "woman":
        g.append(f'<path d="M-21 {hy-2} Q-20 {hy-24} 0 {hy-24} Q20 {hy-24} 21 {hy-2} Q14 {hy-16} 0 {hy-17} Q-14 {hy-16} -21 {hy-2} Z" fill="{cloth}" stroke="{INK}" stroke-width="2.6"/>')
        g.append(f'<path d="M-12 {hy-16} Q0 {hy-12} 12 {hy-16}" stroke="{hair}" stroke-width="4" fill="none"/>')
    elif k in ("man", "elder"):
        g.append(f'<path d="M-23 {hy-2} Q-24 {hy-28} 0 {hy-27} Q24 {hy-28} 23 {hy-2} L26 {hy+16} L19 {hy+14} L16 {hy-10} L-16 {hy-10} L-19 {hy+14} L-26 {hy+16} Z" fill="{cloth}" stroke="{INK}" stroke-width="2.8" stroke-linejoin="round"/>')
        g.append(f'<path d="M-20 {hy-11} Q0 {hy-17} 20 {hy-11}" stroke="{robe}" stroke-width="4.5" fill="none"/>')
    else:  # kid
        g.append(f'<path d="M-21 {hy-2} Q-22 {hy-26} 0 {hy-25} Q22 {hy-26} 21 {hy-2} Q16 {hy-12} 8 {hy-15} Q2 {hy-9} -6 {hy-15} Q-14 {hy-12} -21 {hy-2} Z" fill="{hair}" stroke="{INK}" stroke-width="2.6"/>')
    if k in ("man", "elder"):
        bc = "#f4f1ea" if k == "elder" else hair
        g.append(f'<path d="M-17 {hy+4} Q-16 {hy+26} 0 {hy+28} Q16 {hy+26} 17 {hy+4} Q10 {hy+12} 0 {hy+12} Q-10 {hy+12} -17 {hy+4} Z" fill="{bc}" stroke="{INK}" stroke-width="2.4"/>')
    # 顔
    ey = hy + 1
    if mood == "happy":
        g.append(f'<path d="M-11 {ey} Q-7 {ey-6} -3 {ey} M3 {ey} Q7 {ey-6} 11 {ey}" stroke="#2b1a0c" stroke-width="2.8" fill="none" stroke-linecap="round"/>')
        my = hy + 10 if k not in ("man", "elder") else hy + 9
        g.append(f'<path d="M-6 {my} Q0 {my+9} 6 {my} Z" fill="#c0392b" stroke="#2b1a0c" stroke-width="2"/>')
    elif mood == "wow":
        g.append(f'<circle cx="-7" cy="{ey-1}" r="3.2" fill="#2b1a0c"/><circle cx="7" cy="{ey-1}" r="3.2" fill="#2b1a0c"/><circle cx="-6" cy="{ey-2}" r="1.1" fill="#fff"/><circle cx="8" cy="{ey-2}" r="1.1" fill="#fff"/>')
        g.append(f'<ellipse cx="0" cy="{hy+11}" rx="4" ry="5" fill="#8e2a1e" stroke="#2b1a0c" stroke-width="1.8"/>')
    elif mood == "worry":
        g.append(f'<circle cx="-7" cy="{ey}" r="2.6" fill="#2b1a0c"/><circle cx="7" cy="{ey}" r="2.6" fill="#2b1a0c"/>')
        g.append(f'<path d="M-12 {ey-8} L-3 {ey-6} M12 {ey-8} L3 {ey-6}" stroke="#2b1a0c" stroke-width="2.2" stroke-linecap="round"/>')
        g.append(f'<path d="M-5 {hy+12} Q0 {hy+8} 5 {hy+12}" stroke="#2b1a0c" stroke-width="2.4" fill="none" stroke-linecap="round"/>')
    else:
        g.append(f'<circle cx="-7" cy="{ey}" r="2.6" fill="#2b1a0c"/><circle cx="7" cy="{ey}" r="2.6" fill="#2b1a0c"/>')
        g.append(f'<path d="M-5 {hy+10} Q0 {hy+14} 5 {hy+10}" stroke="#2b1a0c" stroke-width="2.4" fill="none" stroke-linecap="round"/>')
    g.append(f'<ellipse cx="-13" cy="{hy+7}" rx="4.5" ry="3" fill="#ff8a7a" opacity=".45"/><ellipse cx="13" cy="{hy+7}" rx="4.5" ry="3" fill="#ff8a7a" opacity=".45"/>')
    g.append('</g>')
    return "".join(g)


def rnd_person(r, x, y, s, mood="happy", arms="lap", hold="", kinds=("man", "man", "woman", "kid", "elder", "woman")):
    return person(x, y, s, r.choice(kinds), r.choice(ROBES), r.choice(SKINS), r.choice(HAIRS), r.choice(CLOTHS), mood, arms, hold)


def landscape(w, h, r, horizon=0.36, lake=True, boats=True, sunx=0.8):
    hz = h * horizon
    p = [f'<rect width="{w}" height="{h}" fill="url(#sky)"/>']
    p.append(f'<circle cx="{w*sunx}" cy="{h*0.13}" r="{h*0.22}" fill="url(#sun)"/><circle cx="{w*sunx}" cy="{h*0.13}" r="{h*0.05}" fill="#fffdf0"/>')
    for i in range(5):
        cx, cy, cs = r.uniform(0, w), r.uniform(h * 0.05, h * 0.22), r.uniform(0.6, 1.3) * h / 600
        p.append(f'<g transform="translate({cx:.0f},{cy:.0f}) scale({cs:.2f})" fill="#fff" opacity=".85"><ellipse cx="0" cy="0" rx="60" ry="18"/><ellipse cx="-28" cy="-8" rx="30" ry="20"/><ellipse cx="18" cy="-14" rx="34" ry="24"/></g>')
    # 遠くの山(2段)
    pts = " ".join(f"{x:.0f},{hz - h*0.06 - h*0.05*math.sin(x/w*7+1) - h*0.025*math.sin(x/w*17):.0f}" for x in range(0, int(w) + 41, 40))
    p.append(f'<polygon points="0,{hz} {pts} {w},{hz}" fill="#b5cfb6"/>')
    pts = " ".join(f"{x:.0f},{hz - h*0.02 - h*0.035*math.sin(x/w*5+3):.0f}" for x in range(0, int(w) + 41, 40))
    p.append(f'<polygon points="0,{hz+4} {pts} {w},{hz+4}" fill="#9cc29a"/>')
    if lake:
        p.append(f'<rect x="0" y="{hz-2}" width="{w}" height="{h*0.12}" fill="url(#lake)"/>')
        for i in range(int(w / 40)):
            x, y = r.uniform(0, w), r.uniform(hz + 3, hz + h * 0.1)
            p.append(f'<path d="M{x:.0f} {y:.0f} h{r.uniform(10,26):.0f}" stroke="#fff" stroke-width="2" opacity=".6" stroke-linecap="round"/>')
        # 町
        tx = w * 0.12
        for i in range(6):
            bx = tx + i * w * 0.018
            bh = h * r.uniform(0.012, 0.022)
            p.append(f'<rect x="{bx:.0f}" y="{hz-bh:.0f}" width="{w*0.016:.0f}" height="{bh:.0f}" fill="#efe2c6" stroke="#b49a72" stroke-width="1"/>')
        if boats:
            for bx, by, bs in ((0.62, 0.04, 1), (0.78, 0.07, 0.8), (0.3, 0.06, 0.7)):
                X, Y, S = w * bx, hz + h * by, bs * h / 600
                p.append(f'<g transform="translate({X:.0f},{Y:.0f}) scale({S:.2f})"><path d="M-30 0 L30 0 L22 10 L-22 10 Z" fill="#8a5a2b" stroke="{INK}" stroke-width="2"/><path d="M0 0 L0 -40 L24 -4 Z" fill="#fffaf0" stroke="#b49a72" stroke-width="1.5"/></g>')
    # 草の丘
    hy = hz + h * 0.1
    p.append(f'<path d="M0 {hy+h*0.02} Q{w*0.5} {hy-h*0.05} {w} {hy+h*0.03} L{w} {h} L0 {h} Z" fill="url(#grass)"/>')
    p.append(f'<path d="M0 {hy+h*0.2} Q{w*0.35} {hy+h*0.12} {w*0.7} {hy+h*0.22} T{w} {hy+h*0.2} L{w} {h} L0 {h} Z" fill="#78bd55" opacity=".55"/>')
    for i in range(int(w * h / 2500)):
        x, y = r.uniform(0, w), r.uniform(hy, h)
        sz = 3 + 7 * (y - hy) / (h - hy)
        c = r.choice(["#4f9a3a", "#8fd06a", "#6cb24c"])
        p.append(f'<path d="M{x:.0f} {y:.0f} l{-sz*0.4:.1f} {-sz:.1f} M{x:.0f} {y:.0f} l{sz*0.4:.1f} {-sz:.1f}" stroke="{c}" stroke-width="1.6" stroke-linecap="round"/>')
    for i in range(int(w * h / 14000)):
        x, y = r.uniform(0, w), r.uniform(hy + 10, h)
        c = r.choice(["#fff", "#ffe36b", "#ffb3c8", "#c9a6ff", "#ffd27a"])
        fs = 2 + 3 * (y - hy) / (h - hy)
        petals = "".join(f'<circle cx="{x+math.cos(k*1.26)*fs:.1f}" cy="{y+math.sin(k*1.26)*fs:.1f}" r="{fs*0.75:.1f}" fill="{c}"/>' for k in range(5))
        p.append(petals + f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{fs*0.55:.1f}" fill="#f6b100"/>')
    return "".join(p), hy


def olive(x, y, s=1):
    return f'''<g transform="translate({x},{y}) scale({s})">
<path d="M-6 0 Q-10 -40 -2 -70 M4 0 Q8 -30 2 -60" stroke="#6b4a2b" stroke-width="10" fill="none" stroke-linecap="round"/>
<g fill="#7aa36a" stroke="#4f7543" stroke-width="2"><ellipse cx="-30" cy="-78" rx="34" ry="22"/><ellipse cx="22" cy="-84" rx="36" ry="24"/><ellipse cx="-4" cy="-104" rx="38" ry="26"/></g>
<g fill="#a2c48d" opacity=".7"><ellipse cx="-12" cy="-110" rx="16" ry="8"/><ellipse cx="26" cy="-92" rx="12" ry="6"/></g></g>'''


def rays(x, y, n=12, r1=40, r2=400, op=0.35):
    s = []
    for i in range(n):
        a = i / n * math.pi * 2
        a1, a2 = a - 0.08, a + 0.08
        s.append(f'<path d="M{x+math.cos(a1)*r1:.0f} {y+math.sin(a1)*r1:.0f} L{x+math.cos(a1)*r2:.0f} {y+math.sin(a1)*r2:.0f} L{x+math.cos(a2)*r2:.0f} {y+math.sin(a2)*r2:.0f} L{x+math.cos(a2)*r1:.0f} {y+math.sin(a2)*r1:.0f} Z" fill="#fff6c2" opacity="{op}"/>')
    return "".join(s)


def group(r, cx, cy, s, n=4, mood="happy", eat=False):
    out = [f'<ellipse cx="{cx}" cy="{cy+6*s}" rx="{(n*30+30)*s}" ry="{18*s}" fill="{r.choice(["#e9d3a6","#d8e7f5","#f5d3d3","#e3f0c8"])}" stroke="#8a5a2b" stroke-width="{2*s:.1f}"/>']
    for i in range(n):
        px = cx + (i - (n - 1) / 2) * 52 * s
        py = cy + (6 if i % 2 else 0) * s
        hold = ""
        if eat and i % 2 == 0:
            hold = bread(0, -18, 0.45) if r.random() < 0.6 else fish(0, -18, 0.42, -10)
            out.append(rnd_person(r, px, py, s * 0.62, mood, "hold", hold))
        else:
            out.append(rnd_person(r, px, py, s * 0.62, mood))
    return "".join(out)


# ---------- 1. 背景(プレイとタイトル) ----------
r = random.Random(5)
W, H = 1600, 1200
land, hy = landscape(W, H, r, horizon=0.3)
trees = olive(90, hy + 70, 1.4) + olive(1520, hy + 60, 1.3)
save("bg_field", W, H, defs() + land + trees)

# ---------- 2. 顔(物語の会話) ----------
def portrait(name, kind, robe, skin, hair, cloth, mood="calm", extra=""):
    body = defs() + f'<circle cx="128" cy="128" r="124" fill="#fff8e7"/>' + person(128, 300, 2.6, kind, robe, skin, hair, cloth, mood) + extra
    save(name, 256, 256, f'<clipPath id="c"><circle cx="128" cy="128" r="124"/></clipPath><g clip-path="url(#c)">{body}</g>')

portrait("face_philip", "man", "#5b8fe5", "#e8b98c", "#3b2612", "#f3ead2", "worry")
portrait("face_andrew", "man", "#6c9a3c", "#d9a679", "#5a3a1e", "#d8c7a8", "calm")
portrait("face_boy", "kid", "#e5735b", "#f2c9a0", "#3b2612", "#f3ead2", "happy")
portrait("face_crowd", "woman", "#9b6be0", "#d9a679", "#1d140b", "#e9e1f5", "happy")

# ---------- 3. 物語の挿絵(800×420) ----------
SW, SH = 800, 420
def scene(name, fn, seed):
    r = random.Random(seed)
    save(name, SW, SH, defs() + fn(r))

def sc1(r):  # 大勢の群衆が山に集まる
    land, hy = landscape(SW, SH, r, horizon=0.38)
    s = [land]
    for row in range(4):
        n = 9 + row * 2
        for i in range(n):
            x = (i + 0.5) * SW / n + r.uniform(-14, 14)
            y = hy + 30 + row * 48
            s.append(rnd_person(r, x, y, 0.38 + row * 0.12, r.choice(["calm", "wow", "calm"])))
    return "".join(s)

def sc2(r):  # 少年がパン五つと魚二匹を さしだす。上から光
    land, hy = landscape(SW, SH, r, horizon=0.34, sunx=0.5)
    s = [land, rays(400, 40, 16, 30, 520, 0.22), f'<ellipse cx="400" cy="250" rx="220" ry="160" fill="url(#glow)"/>']
    for i in range(6):
        s.append(rnd_person(r, 60 + i * 30 if i < 3 else 560 + i * 34, hy + 70 + (i % 3) * 30, 0.6, "wow"))
    content = "".join(bread(-30 + i * 15, -22 - (i % 2) * 10, 0.55, (i - 2) * 10) for i in range(5)) + fish(-14, -44, 0.55, -8) + fish(18, -40, 0.55, 10, True)
    s.append(person(400, 415, 1.5, "kid", "#e5735b", "#f2c9a0", "#3b2612", "#f3ead2", "happy", "lap"))
    s.append(basket(400, 392, 1.05, content))
    s.append(hands(400, 392, 1.05, "#f2c9a0"))
    return "".join(s)

def sc3(r):  # 百人ずつ、五十人ずつ 組になって座る
    land, hy = landscape(SW, SH, r, horizon=0.3)
    s = [land]
    for row, (y, sc, cnt) in enumerate(((hy + 40, 0.45, 4), (hy + 130, 0.62, 3), (hy + 250, 0.8, 2))):
        for i in range(cnt):
            x = (i + 0.5) * SW / cnt
            s.append(group(r, x, y, sc, 4 if row < 2 else 5, "calm"))
    return "".join(s)

def sc4(r):  # 望むだけ。食べて喜ぶ
    land, hy = landscape(SW, SH, r, horizon=0.3)
    s = [land]
    s.append(group(r, 210, hy + 120, 0.75, 4, "happy", True))
    s.append(group(r, 600, hy + 100, 0.7, 4, "happy", True))
    s.append(group(r, 400, hy + 240, 0.9, 5, "happy", True))
    for i in range(8):
        x, y = r.uniform(80, 720), r.uniform(hy - 20, hy + 60)
        s.append(f'<text x="{x:.0f}" y="{y:.0f}" font-size="28" fill="#e5533d" font-weight="900">{r.choice(["♥","♪"])}</text>')
    return "".join(s)

def sc5(r):  # およそ五千人(広い丘いっぱい)
    land, hy = landscape(SW, SH, r, horizon=0.26)
    s = [land]
    for row in range(7):
        n = 14 + row
        for i in range(n):
            x = (i + 0.5) * SW / n + r.uniform(-10, 10)
            y = hy + 6 + row * 34
            s.append(rnd_person(r, x, y, 0.22 + row * 0.07, "happy"))
    return "".join(s)

def sc6(r):  # 十二のかご
    land, hy = landscape(SW, SH, r, horizon=0.3)
    s = [land, f'<ellipse cx="400" cy="300" rx="380" ry="120" fill="url(#glow)" opacity=".8"/>']
    for i in range(12):
        row, col = divmod(i, 6)
        x, y = 115 + col * 114 + row * 0, 250 + row * 100
        content = "".join(bread(-22 + k * 14, -20 - (k % 2) * 8, 0.36, (k - 2) * 15) for k in range(4))
        s.append(basket(x, y, 0.9, content))
    return "".join(s)

scene("story1", sc1, 11)
scene("story2", sc2, 12)
scene("story3", sc3, 13)
scene("story4", sc4, 14)
scene("story5", sc5, 15)
scene("story6", sc6, 16)

# ---------- 4. 道具(ゲームの中) ----------
save("bread", 96, 72, defs() + bread(48, 36, 1.35))
save("fish", 120, 64, defs() + fish(56, 32, 1.25))
save("crumb", 48, 48, defs() + f'<g transform="translate(24,24)"><path d="M-15 -6 L2 -15 L16 -4 L10 12 L-10 10 Z" fill="url(#bread)" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="0" cy="-1" r="5" fill="#f7d79a"/></g>')
b_content = "".join(bread(-30 + i * 15, -22 - (i % 2) * 10, 0.55, (i - 2) * 10) for i in range(5))
save("basket_bread", 160, 130, defs() + basket(80, 80, 1.3, b_content))
f_content = fish(-16, -26, 0.6, -12) + fish(18, -22, 0.6, 12, True) + fish(0, -42, 0.55, 4)
save("basket_fish", 160, 130, defs() + basket(80, 80, 1.3, f_content))
save("basket_empty", 160, 130, defs() + basket(80, 80, 1.3, ""))
c_content = "".join(f'<g transform="translate({-26+k*13},{-18-(k%2)*7}) rotate({k*40})"><path d="M-9 -4 L1 -9 L10 -2 L6 7 L-6 6 Z" fill="url(#bread)" stroke="{INK}" stroke-width="2.4"/></g>' for k in range(5))
save("basket_crumb", 160, 130, defs() + basket(80, 80, 1.3, c_content))

# 鳥(すずめ)。2コマ
def bird(name, wing):
    wy = -22 if wing else 6
    save(name, 96, 80, f'''<g transform="translate(48,44)">
<path d="M-6 -4 Q-24 {wy} -40 {wy-4} Q-24 {wy+10} -4 6 Z" fill="#a07850" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>
<ellipse cx="4" cy="4" rx="24" ry="16" fill="#b98a5e" stroke="{INK}" stroke-width="3"/>
<path d="M-18 6 L-34 12 L-30 2 Z" fill="#8a6440" stroke="{INK}" stroke-width="2.5"/>
<ellipse cx="6" cy="10" rx="14" ry="7" fill="#f3e2c8"/>
<circle cx="22" cy="-8" r="12" fill="#8a6440" stroke="{INK}" stroke-width="3"/>
<circle cx="26" cy="-10" r="3" fill="#1b1b1b"/><circle cx="27" cy="-11" r="1" fill="#fff"/>
<path d="M33 -8 L42 -5 L33 -3 Z" fill="#f2b700" stroke="{INK}" stroke-width="2"/>
<path d="M-6 -4 Q-20 {wy+2} -34 {wy} " fill="none" stroke="#7a5a3a" stroke-width="2"/></g>''')
bird("bird1", True)
bird("bird2", False)

# タイトルの絵(少年とかご、まわりに人々)
r = random.Random(21)
t = [defs(), f'<ellipse cx="300" cy="250" rx="290" ry="170" fill="url(#glow)"/>']
t.append(rnd_person(r, 110, 380, 0.85, "wow"))
t.append(rnd_person(r, 490, 380, 0.85, "happy"))
content = "".join(bread(-30 + i * 15, -22 - (i % 2) * 10, 0.55, (i - 2) * 10) for i in range(5)) + fish(-14, -44, 0.55, -8) + fish(18, -40, 0.55, 10, True)
t.append(person(300, 415, 1.45, "kid", "#e5735b", "#f2c9a0", "#3b2612", "#f3ead2", "happy"))
t.append(basket(300, 393, 1.05, content))
t.append(hands(300, 393, 1.05, "#f2c9a0"))
save("title_art", 600, 420, "".join(t))
print("ok", len(os.listdir(OUT)))
