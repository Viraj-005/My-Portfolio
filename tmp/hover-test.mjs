import {createServer} from 'vite';
import {Browser} from 'file:///C:/Users/DELL/.codex/skills/taste-skill/scripts/lib/cdp.mjs';
const server=await createServer({plugins:[{name:'capture',enforce:'pre',transform(code,id){if(id.endsWith('SystemScene.jsx'))return code.replace('antialias: true','preserveDrawingBuffer:true, antialias: true')}}],server:{host:'127.0.0.1',port:5192,strictPort:true}});
await server.listen();
try{
for (const edge of [false,true]){
if(edge)process.env.CHROME_PATH='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const b=await Browser.launch({extraArgs:edge?['--disable-webgl']:[]});
try{
const p=await b.newPage({width:edge?390:1440,height:edge?844:900,reducedMotion:false});
await p.goto('http://127.0.0.1:5192/',{settleMs:4500});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
for(let i=0;i<120;i++){
if(await p.eval(()=>document.querySelector('.motion-toggle')?.textContent==='Enter winter'))break;
await delay(250)}

await p.eval(()=>localStorage.setItem('viraj-winter-2026','studio'));
await p.goto('http://127.0.0.1:5192/',{settleMs:5000});
const sample=async()=>p.eval(()=>{
const el=document.querySelector('.system-scene');
if(!el.dataset.rendered)return getComputedStyle(el.querySelector('img')).transform;
const out=document.createElement('canvas');out.width=100;out.height=100;
const ctx=out.getContext('2d');
return new Promise(resolve=>requestAnimationFrame(()=>{ctx.drawImage(el.querySelector('canvas'),0,0,100,100);let data=ctx.getImageData(0,0,100,100).data,h=0;for(let i=3;i<data.length;i+=4)h=(31*h+data[i])|0;resolve(h)}))});
const a=await sample();
await p.eval(()=>window.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',clientX:innerWidth*.77,clientY:innerHeight*.38})));
await delay(800);const c=await sample();
await p.eval(()=>window.scrollTo(0,innerHeight*.36));await delay(1100);const d=await sample();
console.log({edge,a,c,d},p.consoleErrors);
}finally{await b.close()}
}
}finally{await server.close()}

