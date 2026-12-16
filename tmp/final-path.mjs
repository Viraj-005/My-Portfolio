import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5192,strictPort:true}});await server.listen();
import {Browser} from 'file:///C:/Users/DELL/.codex/skills/taste-skill/scripts/lib/cdp.mjs';
const b=await Browser.launch();
try {for(const width of [1440,390]){
const p=await b.newPage({width,height:width===390?844:900,reducedMotion:false});
await p.goto('http://127.0.0.1:5192/',{settleMs:9500});
await p.eval(()=>{if(document.querySelector('.opening').dataset.world==='studio' && document.querySelector('.opening').dataset.travel==='false')[...document.querySelectorAll('.motion-toggle')].find(b=>b.textContent==='Enter winter')?.click()});
for(let i=0;i<90;i++){
  if(await p.eval(()=>document.querySelector('.opening').dataset.travel==='false' && document.querySelector('.opening').dataset.world==='winter')) break;
  await new Promise(r=>setTimeout(r,300));
}
await p.eval(()=>{if(!document.documentElement.classList.contains('dark'))document.querySelector('.theme-toggle').click()});
await new Promise(r=>setTimeout(r,8500));
const sample=()=>p.eval(()=>{
const land=document.querySelector('.winter-land canvas'),snow=document.querySelector('.hero-snow');
return [[land,820,490,45,66],[land,848,540,44,30],[land,832,585,28,14],[land,1170,562,18,12],[land,308,465,83,106],[land,262,628,38,31],[land,1440,115,50,71],[land,357,510,31,72],[land,1370,271,50,57]].map(([c,...args])=>{
let a=c.getContext('2d').getImageData(...args.map(v=>c===land?v*c.width/1586:v)).data;
let hash=0;for(const v of a)hash=(hash*31+v)|0;return hash;
})});
let samples=[];
await p.screenshot({path:'tmp/ambient'+width+'.jpg'});
for(let i=0;i<2;i++){samples.push(await sample());await new Promise(r=>setTimeout(r,1600))}
console.log(width,'adult cub adultFeet cubFeet smoke cabin bulbs pines branches',samples[0].map((_,i)=>new Set(samples.map(s=>s[i])).size),p.consoleErrors);
}}finally{await server.close();await b.close()}


