// SVG → PNG(透明)。使い方: node render.js <svgのフォルダ> <pngを出すフォルダ>
const fs=require('fs'),path=require('path');
const { chromium } = require(process.env.PW||'playwright');
(async()=>{const [src,dst]=process.argv.slice(2);fs.mkdirSync(dst,{recursive:true});
const b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});const p=await b.newPage();
for(const f of fs.readdirSync(src).filter(f=>f.endsWith('.svg'))){const svg=fs.readFileSync(path.join(src,f),'utf8');const m=svg.match(/width="(\d+)" height="(\d+)"/);
 await p.setViewportSize({width:+m[1],height:+m[2]});await p.setContent('<style>html,body{margin:0;background:transparent}</style>'+svg);
 await p.screenshot({path:path.join(dst,f.replace('.svg','.png')),omitBackground:true});}
await b.close();})();
