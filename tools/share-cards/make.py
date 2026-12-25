"""ゲームの紹介画像(LINEやSNSで送ったときに出る絵。1200x630のJPEG)を作り、各ゲームの <head> に入れる。
使い方: リポジトリの上で  python3 tools/share-cards/make.py [id ...]
- 題名・聖書箇所・説明は games/index.html の GAMES から取る(ふりがなは外す)
- 絵は img/games/<id>.webp(800x500)。ART に書いた作品だけ、別の絵を使う
- 出力は img/games/share/<id>.jpg。ゲームひろば自身の分は id に hub と書く。usagi-quiz は自前の紹介画像があるので対象外
"""
import re,sys,json,base64,pathlib,subprocess
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path('.');SITE='https://koinonia-nagoya.pages.dev/'
SKIP={'sheep','news','elah','usagi-quiz'}
ART={'jonah':'jonah/img/s1.webp'}
POS={'ruth':'50% 20%','zacchaeus':'50% 40%','hitoyasumi':'50% 45%'}
TOP={'goliath','hanabi','akaito','star-journey','midnight-song','typing'}  # 主役の絵が下にある作品は、題名を上に置く
# <head> の説明文がまだ無い作品のもの。短く、遊ぶ人に向けて
DESC={
 'ichido800':'ダビデの勇士たちが、おしよせる大軍に立ち向かうアクションゲーム。サムエル記第二23章から。無料・登録なし。',
 'typing':'土星うさぎのクックといっしょに、聖書のことばをローマ字で打つタイピングゲーム。パウロの旅をたどります。無料・登録なし。',
 'noah-ark':'2ひき1組の動物を箱舟に並べるパズル。創世記6〜9章のお話と、クックの聖書クイズつき。無料・登録なし。',
 'joseph':'豊作の7年に穀物をたくわえ、ききんの7年に町へ届ける作戦パズル。創世記41章から。無料・登録なし。',
 'zacchaeus':'背の低いザアカイになって、いちじく桑の木にのぼろう。ルカの福音書19章の、指で遊ぶ絵本ゲーム。約5分。',
 'midnight-song':'牢の中で賛美するパウロとシラス。歌と同じリズムでタップする、使徒の働き16章のゲーム。音がなくても遊べます。',
 'moses':'モーセといっしょに全員をむかえに行き、海の道をわたるパズル。出エジプト記14章から。全12面。',
 'ruth':'麦畑で落ち穂を拾うルツ。ルツ記2章のひとすべりパズル。全16面。',
 'dawn153':'夜明けの湖で、群れをねらって網を打つ連鎖アクション。ヨハネの福音書21章から。全4章。',
 'hanabi':'20秒を巻き戻して、さっきの自分と力を合わせる、夏祭りのアクションパズル。全6面とエンディング。',
 'akaito':'寝台列車を歩き、忘れ物を調べ、手がかりを赤い糸で結ぶ推理ゲーム。結末は4つ。',
 'kaze':'押すと急降下、離すと上昇。海に沈みかけた未来の都市を、紙飛行機で飛びぬける滑空アクション。',
 'hyakunen':'クジラの背中の小さな町を、百年かけて育てる街づくりゲーム。住民の一生が、一冊の絵本になります。'}
plain=lambda s:re.sub(r'\{([^|{}]+)\|[^{}]+\}',r'\1',s)
def games():
    s=(ROOT/'games/index.html').read_text();i=s.index('var GAMES=[');j=s.index('\n];',i)
    return json.loads(subprocess.run(['node','-e',s[i:j+3]+'\nconsole.log(JSON.stringify(GAMES))'],capture_output=True,text=True,check=True).stdout)
def uri(p):return 'data:image/webp;base64,'+base64.b64encode((ROOT/p).read_bytes()).decode()
def card(g):
    n=plain(g['name']);m=re.match(r'(.+?)\s*〜(.+?)〜$',n);t,sub=(m[1],m[2]) if m else (n,'')
    if '土星うさぎのクックと' in t:t,sub='喫茶ひとやすみ','土星うさぎのクックと'
    size=96 if len(t)<=8 else 84 if len(t)<=11 else 72;ref=plain(g['ref'])
    kind='オリジナルゲーム' if g.get('cat')=='original' else '聖書のゲーム'
    ph=g['id'] in ART;src=uri(ART.get(g['id'],f"img/games/{g['img']}.webp"))
    top=g['id'] in TOP;foot='<p class=f>コイノニア ゲームひろば　・　無料、すぐ遊べます</p>'
    if ref.startswith('オリジナル'):ref=''
    art=(f'<img class="bg" style="filter:blur(26px) brightness(.8);transform:scale(1.15)" src="{src}"><img class="ph" src="{src}">' if ph else f'<img class="bg" style="object-position:{POS.get(g["id"],"50% 100%" if top else "50% 50%")}" src="{src}">')
    return f'''<meta charset=utf-8><style>*{{box-sizing:border-box;margin:0}}body{{width:1200px;height:630px;position:relative;overflow:hidden;background:#12263a;font-family:"Zen Maru Gothic","Noto Sans CJK JP",sans-serif;color:#fff}}
.bg{{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}}.ph{{position:absolute;right:56px;top:36px;height:558px;border-radius:22px;border:6px solid #fff;box-shadow:0 16px 50px #0008}}
.sh{{position:absolute;inset:0;background:{'linear-gradient(90deg,#0b1a2ae0 30%,#0b1a2a55 70%,#0b1a2a11)' if ph else 'linear-gradient('+('180' if top else '0')+'deg,#0b1a2af2 0,#0b1a2ad0 24%,#0b1a2a55 46%,#0b1a2a00 62%)'}}}
.tx{{position:absolute;left:56px;{'top:0;bottom:0;width:600px;display:flex;flex-direction:column;justify-content:center' if ph else 'right:56px;'+('top:36px' if top else 'bottom:40px')}}}
.k{{display:flex;gap:12px;align-items:center;font-weight:700;font-size:27px;margin-bottom:12px;text-shadow:0 2px 8px #000a}}.k b{{background:#f59a3a;color:#1f2b3a;border-radius:999px;padding:5px 20px;font-size:25px;text-shadow:none;white-space:nowrap}}
h1{{font-weight:900;font-size:{size if not ph else 72}px;line-height:1.18;letter-spacing:.02em;text-shadow:0 4px 18px #000c,0 0 3px #000}}
.s{{font-weight:700;font-size:34px;margin-top:6px;text-shadow:0 2px 10px #000c}}.f{{font-weight:700;font-size:{21 if ph else 25}px;margin-top:14px;opacity:.95;text-shadow:0 2px 8px #000c}}.top .f{{position:absolute;margin:0;right:32px;bottom:26px;background:#0b1a2acc;padding:7px 20px;border-radius:999px;font-size:23px;text-shadow:none}}</style>
<body class="{'top' if top else ''}">{art}<div class=sh></div><div class=tx><p class=k><b>{kind}</b>{ref}</p><h1>{t}</h1>{f'<p class=s>{sub}</p>' if sub else ''}{'' if top else foot}</div>{foot if top else ''}'''
def head(g):
    d=g['id'];p=ROOT/d/'index.html';s=p.read_text();h=s.index('</title>')+8;e=next(s.index(x) for x in('</head>','<body','<style') if x in s);H=s[:e]
    m=re.search(r'<meta name="description" content="(.*?)"\s*/?>',H,re.S);desc=m[1] if m else DESC[d];t=re.search(r'<title>(.*?)</title>',H,re.S)[1].strip()
    H=re.sub(r'\n?<meta (?:property="og:[^>]*|name="twitter:[^>]*)>','',H);h=H.index('</title>')+8
    add='' if m else f'\n<meta name="description" content="{desc}">'
    img=f'{SITE}img/games/share/{d}.jpg'
    add+=f'\n<meta property="og:type" content="website">\n<meta property="og:site_name" content="コイノニア ゲームひろば">\n<meta property="og:title" content="{t}">\n<meta property="og:description" content="{desc}">\n<meta property="og:url" content="{SITE}{d}/">\n<meta property="og:image" content="{img}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">'
    p.write_text(H[:h]+add+H[h:]+s[e:])
HUB=['shepherd','ichido800','noah-ark','hyakunen','moses','five-loaves','wasuremono','star-journey','zacchaeus']  # ゲームひろばの紹介画像に並べる絵
def hub():
    im=''.join(f'<img src="{uri(f"img/games/{i}.webp")}">' for i in HUB)
    return f'''<meta charset=utf-8><style>*{{box-sizing:border-box;margin:0}}body{{width:1200px;height:630px;position:relative;overflow:hidden;font-family:"Zen Maru Gothic","Noto Sans CJK JP",sans-serif;color:#fff}}
.g{{display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:210px}}.g img{{width:100%;height:100%;object-fit:cover}}
.b{{position:absolute;left:0;right:0;top:210px;height:210px;background:#0b1a2ae8;display:flex;flex-direction:column;align-items:center;justify-content:center}}h1{{font-weight:900;font-size:86px;line-height:1.2}}p{{font-weight:700;font-size:30px}}</style>
<div class=g>{im}</div><div class=b><h1>ゲームひろば</h1><p>聖書のゲームとオリジナルゲーム　・　無料、すぐ遊べます</p></div>'''
if __name__=='__main__':
    want=set(sys.argv[1:]);G=[g for g in games() if g['id'] not in SKIP and (not want or g['id'] in want)]
    (ROOT/'img/games/share').mkdir(exist_ok=True)
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=b.new_page(viewport={'width':1200,'height':630})
        for g in G:
            pg.set_content(card(g));pg.wait_for_timeout(250);out=ROOT/f"img/games/share/{g['id']}.jpg";pg.screenshot(path=str(out),type='jpeg',quality=84);head(g);print(g['id'],out.stat().st_size//1024,'KB')
        if not want or 'hub' in want:
            pg.set_content(hub());pg.wait_for_timeout(300);pg.screenshot(path=str(ROOT/'img/games/share/hub.jpg'),type='jpeg',quality=84)
