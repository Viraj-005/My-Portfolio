import {createServer} from 'vite';
import sharp from 'sharp';
import {Browser} from 'file:///C:/Users/DELL/.codex/skills/taste-skill/scripts/lib/cdp.mjs';
const server=await createServer({plugins:[{name:'capture',enforce:'pre',transform(code,id){if(id.endsWith('SystemScene.jsx'))return code.replace('antialias: true','preserveDrawingBuffer:true, antialias: true')}}],server:{host:'127.0.0.1',port:5192,strictPort:true}});
await server.listen();
const b=await Browser.launch({extraArgs:['--enable-unsafe-swiftshader']});
try{
const p=await b.newPage({width:1200,height:1200,reducedMotion:true});
await p.goto('http://127.0.0.1:5192/',{settleMs:4000});
for(let i=0;i<100;i++){
if(await p.eval(()=>document.querySelector('.system-scene canvas')?.width>500))break;
await new Promise(r=>setTimeout(r,300))}
console.log(p.consoleErrors);
const data=await p.eval(()=>document.querySelector('.system-scene canvas').toDataURL().split(',')[1]);
const img=sharp(Buffer.from(data,'base64'));
console.log(await img.trim().webp({quality:95}).toFile('src/assets/studio-frames.webp'));
}finally{await server.close();await b.close()}
