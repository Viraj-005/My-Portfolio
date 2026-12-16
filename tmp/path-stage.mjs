import {createServer} from 'vite';
import sharp from 'sharp';
import {Browser} from 'file:///C:/Users/DELL/.codex/skills/taste-skill/scripts/lib/cdp.mjs';
const server=await createServer({plugins:[{name:'inspect',enforce:'pre',transform(code,id){if(id.endsWith('WinterLandscape.jsx'))return code.replace(/const walkTime\s*=.*?;/,'const walkTime=window.testTime??6;').replace('observer.observe(host);','observer.observe(host);window.renderTest=refresh;')}}],server:{host:'127.0.0.1',port:5192,strictPort:true}});
await server.listen();
const b=await Browser.launch();
try{
const p=await b.newPage({width:1440,height:900,reducedMotion:true});
await p.goto('http://127.0.0.1:5192/',{settleMs:3900});
await p.eval(()=>{if(!document.documentElement.classList.contains('dark'))document.querySelector('.theme-toggle').click();});
await new Promise(r=>setTimeout(r,2000));
const frames=await p.eval(()=>{
const c=document.querySelector('.winter-land canvas');
const out=document.createElement('canvas');out.width=1000;out.height=1326;
const ctx=out.getContext('2d');
[0,1.29,2.63,3.08,3.29,3.64,3.89,4.19,4.56,4.94,5.33,6].forEach((t,i)=>{
window.testTime=t;window.renderTest();
const x=(i%2)*500,y=Math.floor(i/2)*221;
ctx.drawImage(document.querySelector('.night'),0,270,1586,700,x,y,500,221);
ctx.drawImage(c,0,270*c.height/992,c.width,700*c.height/992,x,y,500,221);
});
return out.toDataURL('image/jpeg',.88).split(',')[1]});
await sharp(Buffer.from(frames,'base64')).toFile('tmp/path.jpg');
console.log(p.consoleErrors)
}finally{await server.close();await b.close()}

