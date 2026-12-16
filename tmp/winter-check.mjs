import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5192,strictPort:true}});await server.listen();
import {Browser} from 'file:///C:/Users/DELL/.codex/skills/taste-skill/scripts/lib/cdp.mjs';
const b=await Browser.launch();
try {for(const width of [1440,390]){
const p=await b.newPage({width,height:width===390?844:900,reducedMotion:false});
await p.goto('http://127.0.0.1:5192/',{settleMs:3500});
await p.eval(()=>{if(document.querySelector('.opening').dataset.world==='studio' && document.querySelector('.opening').dataset.travel==='false')document.querySelector('.motion-toggle').click()});
for(let i=0;i<90;i++){
  if(await p.eval(()=>document.querySelector('.opening').dataset.travel==='false' && document.querySelector('.opening').dataset.world==='winter')) break;
  await new Promise(r=>setTimeout(r,300));
}
await new Promise(r=>setTimeout(r,3200));
console.log(width,await p.eval(()=>[document.querySelector('.opening').dataset.world,document.body.scrollWidth,document.querySelector('.opening-bottom').innerText]),p.consoleErrors);
await p.screenshot({path:'tmp/winter'+width+'.jpg'});
await p.eval(()=>document.querySelector('.theme-toggle').click());
await new Promise(r=>setTimeout(r,1200));
await p.screenshot({path:'tmp/night'+width+'.jpg'});
await p.eval(()=>document.querySelector('.motion-toggle').click());
for(let i=0;i<60;i++){
  if(await p.eval(()=>document.querySelector('.opening').dataset.travel==='false')) break;
  await new Promise(r=>setTimeout(r,300));
}
console.log('return',await p.eval(()=>document.querySelector('.opening').dataset.world),p.consoleErrors);
}}finally{await server.close();await b.close()}
