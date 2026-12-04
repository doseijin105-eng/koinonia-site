import asyncio,sys,glob,os,shutil
from playwright.async_api import async_playwright
BOT = open('tools/play_bot.py').read().split('BOT = r"""')[1].split('"""')[0]
STORY = r"""
window.__bot=setInterval(()=>{if(state!=='play')return;for(const k of ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'])keys[k]=false;
 const t=performance.now()/1000;keys[Math.sin(t*1.1)>0?'ArrowRight':'ArrowLeft']=true;keys[Math.cos(t*1.1)>0?'ArrowDown':'ArrowUp']=true;
 const near=enemies.filter(e=>e.doom==null&&Math.hypot(e.x-hero.x,e.y-hero.y)<radius(hero.g)).reduce((a,e)=>a+e.c,0);
 if(hero.swing<=0&&hero.g>.95&&near>=25)release();if(sp>=1&&near>30)trySpecial();
},120);
"""
async def run(name,start,bot,secs):
  d=f'/home/claude/tools/rec_{name}';shutil.rmtree(d,ignore_errors=True)
  async with async_playwright() as p:
    b=await p.chromium.launch();c=await b.new_context(viewport={'width':390,'height':844},record_video_dir=d,record_video_size={'width':390,'height':844});pg=await c.new_page()
    await pg.route('**/api/**', lambda r: r.fulfill(status=200, content_type='application/json', body='[]'))
    await pg.goto('http://localhost:8777/ichido800/');await pg.wait_for_timeout(3000)
    await pg.evaluate(start);await pg.evaluate(bot);await pg.wait_for_timeout(secs*1000)
    await c.close();await b.close()
  print(name,glob.glob(d+'/*'))
async def main():
  await asyncio.gather(run('title','0','0',4),run('story',"stg=2;startMode('story',false)",STORY,40),run('water',"startMode('water',false)",BOT,30),run('trial',"startMode('trial',false)",BOT,34))
asyncio.run(main())
