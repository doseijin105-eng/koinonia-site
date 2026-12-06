// assets/ にある絵の一覧を assets.js に書き出します(絵を足したら: node tools/list-assets.mjs)
import fs from "node:fs";
const dir = new URL("../assets/", import.meta.url), out = {};
for (const f of fs.readdirSync(dir).sort()) if (/\.(webp|png|svg)$/.test(f)) out[f.replace(/\.[a-z]+$/, "")] = f;
fs.writeFileSync(new URL("../assets.js", import.meta.url), "/* tools/list-assets.mjs が作るファイルです */\nwindow.ART = " + JSON.stringify(out, null, 1) + ";\n");
const snd = fs.readdirSync(dir).filter(f => /\.mp3$/.test(f)).sort();
fs.appendFileSync(new URL("../assets.js", import.meta.url), "window.SNDFILES = " + JSON.stringify(snd) + ";\n");
console.log(Object.keys(out).length + " files");
