import {createServer} from 'vite';
import sharp from 'sharp';
import {Browser} from 'file:///C:/Users/DELL/.codex/skills/taste-skill/scripts/lib/cdp.mjs';
const server=await createServer({plugins:[{name:'inspect',enforce:'pre',transform(code,id){if(id.endsWith('WinterLandscape.jsx'))return code.replace(/const walkTime\s*=.*?;/,'const walkTime=window.testTime??6;').replace('observer.observe(host);','observer.observe(host);window.renderTest=refresh;')}}],server:{host:'127.0.0.1',port:5192,strictPort:true}});
await server.listen();
const b=await Browser.launch();
try{
const p=await b.newPage({width:1440,height:900,reducedMotion:true});
await p.goto('http://127.0.0.1:5192/',{settleMs:3900});
for(let k=0;k<120;k++){if(await p.eval(()=>!!window.renderTest && !!document.querySelector('.theme-toggle') && !!document.querySelector('.winter-cv') && document.querySelector('.motion-toggle')?.textContent!=='Pause 3D motion'))break;await new Promise(r=>setTimeout(r,250))} console.log(p.consoleErrors); await p.eval(()=>{if(!document.documentElement.classList.contains('dark'))document.querySelector('.theme-toggle').click();});
await new Promise(r=>setTimeout(r,2000));
const frames=await p.eval(()=>{
const c=document.querySelector('.winter-land canvas');
const out=document.createElement('canvas');out.width=1000;out.height=1326;
const ctx=out.getContext('2d');
[0.056,0.167,0.279,0.39,0.5,0.61,0.72,0.84,1.29,2.63,3.26,6].forEach((t,i)=>{
window.testTime=t;window.renderTest();
if(t<2.8){
const u=t/2.82;
const x0=930-315*u*(1.15-.15*u**4);
const y0=685-(x0-560)*.16;
const pixels=c.getContext('2d').getImageData((x0+166)*c.width/1586,(y0-195)*c.height/992,60,26).data;
let sum=0;for(let j=3;j<pixels.length;j+=4)sum+=pixels[j];if(sum/(pixels.length/4)<254)console.error('torso opacity at '+t+' '+sum/(pixels.length/4));
}
const x=(i%2)*500,y=Math.floor(i/2)*221;
ctx.drawImage(document.querySelector('.night'),0,270,1586,700,x,y,500,221);
ctx.drawImage(c,0,270*c.height/992,c.width,700*c.height/992,x,y,500,221);
});
return out.toDataURL('image/jpeg',.88).split(',')[1]});
await sharp(Buffer.from(frames,'base64')).toFile('tmp/walk.jpg');
console.log(p.consoleErrors)
}finally{await server.close();await b.close()}




