import asyncio,sys
from playwright.async_api import async_playwright
BOT = r"""
window.__bot=setInterval(()=>{if(state!=='play')return;
 let tg;if(mode==='water'){tg=wt.carry?DAVID:WELL;}else{const b=enemies.find(isBoss);if(tr&&tr.spear)tg=tr.spear;else if(b){const d=Math.hypot(b.x-hero.x,b.y-hero.y);tg=(b.mode==='aim'||b.mode==='thrust'||b.mode==='leap')?{x:hero.x-b.dy*200,y:hero.y+b.dx*200}:(hero.g<.85?{x:hero.x+(hero.x-b.x),y:hero.y+(hero.y-b.y)}:b);}else tg={x:WORLD/2,y:WORLD/2};}
 const dx=tg.x-hero.x,dy=tg.y-hero.y;for(const k of ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'])keys[k]=false;
 if(Math.abs(dx)>20)keys[dx>0?'ArrowRight':'ArrowLeft']=true;if(Math.abs(dy)>20)keys[dy>0?'ArrowDown':'ArrowUp']=true;
 const near=enemies.filter(e=>e.doom==null&&Math.hypot(e.x-hero.x,e.y-hero.y)<radius(hero.g)).length;
 const b=enemies.find(isBoss);const bn=b&&Math.hypot(b.x-hero.x,b.y-hero.y)<radius(hero.g)+20;
 if(hero.swing<=0&&((hero.g>.55&&near>=6)||(hero.g>.85&&(near>0||bn))||(mode==='trial'&&bn&&hero.g>.82)))release();
 if(sp>=1)trySpecial();
},120);
"""
async def run(m,secs):
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page()
    await pg.route('**/api/**', lambda r: r.fulfill(status=200, content_type='application/json', body='[]'))
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:8777/ichido800/');await pg.wait_for_timeout(2500)
    await pg.evaluate(f"startMode('{m}',false)");await pg.evaluate(BOT)
    for t in range(0,secs,10):
      await pg.wait_for_timeout(10000)
      st=await pg.evaluate("[state,hero.hearts,mode==='water'?[wt.delivered,wt.drops,wt.spills]:[tr.phase,enemies.filter(isBoss).map(e=>Math.round(e.hp)+(e.armed?'A':'')),powerSpear],Math.round(mode==='trial'?tr.t:elapsed)]")
      print(m,t+10,st,flush=True)
      if st[0]!='play':break
    await pg.screenshot(path=f'/home/claude/tools/bot_{m}.png');print('errs',errs[:3]);await b.close()
asyncio.run(run(sys.argv[1],int(sys.argv[2])))
