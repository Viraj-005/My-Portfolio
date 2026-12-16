import {createServer} from 'vite';
import {Browser} from 'file:///C:/Users/DELL/.codex/skills/taste-skill/scripts/lib/cdp.mjs';
const server=await createServer({server:{host:'127.0.0.1',port:5192,strictPort:true}});
await server.listen();
const b=await Browser.launch({extraArgs:['--disable-webgl']});
try{
for(const width of [390,360]){
const p=await b.newPage({width,height:width===390?844:width===360?744:900,reducedMotion:true});
await p.goto('http://127.0.0.1:5192/',{settleMs:2400});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
for(let i=0;i<100;i++){
if(await p.eval(()=>document.querySelector('.motion-toggle')?.textContent==='Enter winter'))break;
await delay(250)}
const check=()=>p.eval(()=>['.opening-top','.opening-copy','.system-scene','.opening-note','.opening-name','.opening-bottom'].map(sel=>Math.round(document.querySelector(sel).getBoundingClientRect().top)));
const before=await check();
await p.eval(()=>{document.documentElement.classList.add('dark');document.querySelector('.motion-toggle').click()});
await delay(1100);
console.log(width,before,await check(),p.consoleErrors);
await p.screenshot({path:'tmp/starry'+width+'.jpg'});
}
}finally{await server.close();await b.close()}

