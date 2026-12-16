import {createServer} from 'vite';
import sharp from 'sharp';
import {Browser} from 'file:///C:/Users/DELL/.codex/skills/taste-skill/scripts/lib/cdp.mjs';
const server=await createServer({plugins:[{name:'capture',enforce:'pre',transform(code,id){if(id.endsWith('SystemScene.jsx'))return code.replace('antialias: true','preserveDrawingBuffer:true, antialias: true').replace(/const tick\s*=\s*\(?time\)?\s*=>\s*\{/,'window.pose=(x,y,z)=>{assembly.rotation.set(x,y,z);render();return renderer.domElement.toDataURL().split(",")[1]};const tick = time => {')}}],server:{host:'127.0.0.1',port:5192,strictPort:true}});
await server.listen();
const b=await Browser.launch({extraArgs:['--enable-unsafe-swiftshader']});
try{
const p=await b.newPage({width:1000,height:1000,reducedMotion:true});
await p.goto('http://127.0.0.1:5192/',{settleMs:4000});
for(let i=0;i<100;i++){
if(await p.eval(()=>document.querySelector('.system-scene canvas')?.width>500))break;
await new Promise(r=>setTimeout(r,300))}
console.log(p.consoleErrors);

const data=await p.eval(()=>[[.17,-.4,-.2],[.27,-.4,-.2],[.32,-.35,-.2],[.24,-.35,-.2]].map(v=>window.pose(...v)));
const images=[];
for(let i=0;i<data.length;i++){
let img=sharp(Buffer.from(data[i],'base64'));
const {data:buf,info}=await img.trim().png().toBuffer({resolveWithObject:true});
console.log(i,info);
await sharp(buf).webp({quality:98}).toFile('tmp/look'+i+'.webp');
images.push({input:await sharp(buf).resize(340,320,{fit:'contain',background:'#11120f'}).png().toBuffer(),left:i%2*340,top:Math.floor(i/2)*320});
}
await sharp({create:{width:680,height:640,channels:3,background:'#11120f'}}).composite(images).toFile('tmp/looks.png')
}finally{await server.close();await b.close()}

