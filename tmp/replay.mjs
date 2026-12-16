import {createServer} from 'vite';
import {Browser} from 'file:///C:/Users/DELL/.codex/skills/taste-skill/scripts/lib/cdp.mjs';
const server=await createServer({server:{host:'127.0.0.1',port:5192,strictPort:true}});
await server.listen();
const b=await Browser.launch();
try{
const p=await b.newPage({width:1024,height:768,reducedMotion:false});
const state=()=>p.eval(()=>{const el=document.querySelector('.opening');return el&&el.dataset.world+'-'+el.dataset.travel});
const wait=async wanted=>{for(let i=0;i<180;i++){if(await state()===wanted){console.log(wanted);return}await new Promise(r=>setTimeout(r,200))}throw Error('Expected '+wanted+' got '+await state())};
await p.goto('http://127.0.0.1:5192/',{settleMs:1000});
await wait('winter-false');
await p.eval(()=>document.querySelector('.motion-toggle').click());
await wait('studio-false');
await new Promise(r=>setTimeout(r,1500));
if(await state()!=='studio-false') throw Error('Unexpected restart');
await p.eval(()=>{localStorage.setItem('viraj-winter-2026','studio');setTimeout(()=>location.reload(),100)});
await new Promise(r=>setTimeout(r,700));
await wait('studio-true');
await wait('winter-false');
console.log(p.consoleErrors);
}finally{await server.close();await b.close()}
