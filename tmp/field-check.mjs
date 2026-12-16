import {createServer} from 'vite';
import {Browser} from 'file:///C:/Users/DELL/.codex/skills/taste-skill/scripts/lib/cdp.mjs';
const server=await createServer({server:{host:'127.0.0.1',port:5192,strictPort:true}});
await server.listen();
const b=await Browser.launch({extraArgs:['--disable-webgl']});
try{
for(const width of [1440,390]){
const p=await b.newPage({width,height:width===390?844:900,reducedMotion:false});
await p.goto('http://127.0.0.1:5192/',{settleMs:3500});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
for(let i=0;i<150;i++){
if(await p.eval(()=>document.querySelector('.opening')?.dataset.world==='winter' && document.querySelector('.opening').dataset.travel==='false'))break;
await delay(250)}
for(const id of ['projects','skills','about','certificates','contact','footer']){
await p.eval('document.querySelector("'+(id==='footer'?id:'#'+id)+'").scrollIntoView({behavior:"instant"})');
await delay(500);
const check=await p.eval(()=>{
const c=document.querySelector('.portfolio-snow'),r=c.getBoundingClientRect(),style=getComputedStyle(c);
return [r.top,r.width,r.height,style.pointerEvents,style.zIndex,c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0)]});
console.log(id,check);
}
await delay(1500);await p.screenshot({path:'tmp/field'+width+'.jpg'});await p.eval(()=>document.querySelector('.motion-toggle:last-child').click());
await delay(200);
console.log('paused',await p.eval(()=>!document.querySelector('.portfolio-snow')),p.consoleErrors);
}
}finally{await server.close();await b.close()}

