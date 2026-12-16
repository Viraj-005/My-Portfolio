import {createServer} from 'vite';
import {Browser} from 'file:///C:/Users/DELL/.codex/skills/taste-skill/scripts/lib/cdp.mjs';
const server=await createServer({server:{host:'127.0.0.1',port:5192,strictPort:true}});
await server.listen();
try{
for (const edge of [false,true]){
if(edge)process.env.CHROME_PATH='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const b=await Browser.launch({extraArgs:edge?['--disable-webgl']:[]});
try{
const p=await b.newPage({width:edge?390:1440,height:edge?844:900,reducedMotion:true});
await p.goto('http://127.0.0.1:5192/',{settleMs:4500});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
for(let i=0;i<120;i++){
if(await p.eval(()=>document.querySelector('.motion-toggle')?.textContent==='Enter winter'))break;
await delay(250)}
await delay(3200);
const status=()=>p.eval(()=>[navigator.userAgent.slice(-65),document.querySelector('.opening').dataset.world,document.querySelector('.system-scene').dataset.rendered,getComputedStyle(document.querySelector('.studio-frames')).visibility,document.querySelector('.studio-frames').naturalWidth]);
console.log(await status());
await p.screenshot({path:edge?'tmp/edge-portal.jpg':'tmp/chrome-portal.jpg'});
for(let i=0;i<2;i++){
await p.eval(()=>document.querySelector('.motion-toggle').click());await delay(550);console.log(await status())}
if(!edge){await p.eval(()=>document.querySelector('.system-scene canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());await delay(500);console.log('lost',await status())}
}finally{await b.close()}
}
}finally{await server.close()}
