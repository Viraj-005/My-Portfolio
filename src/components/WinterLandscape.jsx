import { useEffect, useRef } from 'react';
import night from '@/assets/night.webp';
import dawn from '@/assets/dawn.webp';
import adult from '@/assets/adult.webp';
import cuddle from '@/assets/cuddle.webp';
import cub from '@/assets/cub.webp';

const bulbs = [
  [1475,125],[1453,151],[1504,160],[1461,177],[1485,202],[1453,209],
  [1436,267],[1458,265],[1479,281],[1510,298],[1542,313],[1564,326],
  [1394,340],[1421,342],[1450,341],[1498,364],[1512,378],[1565,372],
  [1363,426],[1386,411],[1457,397],[1476,421],[1410,445],[1455,446],
  [1555,471],[1389,470],[1457,518],[1414,520],
];
const colors=['255,42,34','19,219,108','255,179,80','19,219,108','255,42,34'];

function treeLights(ctx,time) {
  glow(ctx,1468,87,30,.65+.06*Math.sin(time*.43));
  bulbs.forEach(([x,y],i)=>{
    const color=colors[i%colors.length];
    const strength=.74+.21*Math.sin(time*.47+i*1.7)+.045*Math.sin(time*.31+i);
    const radius=10+(i%4)*2+6*strength;
    const halo=ctx.createRadialGradient(x,y,0,x,y,radius);
    halo.addColorStop(0,'#fff8ea');
    halo.addColorStop(.09,`rgb(${color})`);
    halo.addColorStop(.22,`rgba(${color},.85)`);
    halo.addColorStop(.52,`rgba(${color},.28)`);
    halo.addColorStop(1,`rgba(${color},0)`);
    ctx.globalAlpha=strength;
    ctx.fillStyle=halo;
    ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
  });
  ctx.globalAlpha=1;
}

// Roots stay on the ridge. Gusts reach the crowns in sequence from the left.
const forest=[[54,733,89],[119,708,94],[185,687,75],[218,680,66],
  [372,586,63],[450,602,76],[494,640,83],[566,622,86],[635,606,77],[703,583,91]];
function makeForest(){
  return forest.map(([x,y,h])=>{
    const tree=document.createElement('canvas');
    tree.width=60;
    tree.height=h+4;
    const ctx=tree.getContext('2d');
    ctx.translate(30,h+4);
    ctx.strokeStyle='#141416';
    ctx.lineWidth=1.5;
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.lineTo(0,-h);
    ctx.stroke();
    for(let j=1;j<20;j++){
      const u=j/20;
      const pivot=0;
      const level=-h*(1-u);
      for(const side of [-1,1]){
        const length=h*(.038+.19*u)*(.86+.14*Math.sin(x+j*4+side));
        const tip=level+length*.44+Math.sin(x+j*.5)*1.1;
        ctx.fillStyle=j%3?'#141416eb':'#1c1b1cef';
        ctx.beginPath();
        ctx.moveTo(pivot,level-3);
        for(let k=1;k<=12;k++){
          const v=k/12;
          ctx.lineTo(pivot+side*length*v,level+(tip-level)*v+(k%2?0:-2.5));
        }
        ctx.lineTo(pivot,level+length*.62);
        ctx.fill();
      }
    }
    return {tree,x,y,h};
  });
}

function nightForest(ctx,time,trees){
  for(const {tree,x,y,h} of trees){
    const t=time-x*.003;
    const lean=4+5*Math.sin(t*1.13)+1.8*Math.sin(t*2.36);
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(lean/h);
    ctx.drawImage(tree,-30,-tree.height);
    ctx.restore();
  }
}
const branches = [[1455,148,1413,161],[1481,155,1541,170],[1442,212,1384,235],[1494,211,1553,235],[1412,277,1361,311],[1519,276,1578,309],[1404,355,1339,397],[1388,427,1325,475],[1509,344,1579,387]];

function glow(ctx,x,y,r,opacity) {
  const light=ctx.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,`rgba(255,239,182,${opacity})`);
  light.addColorStop(.36,`rgba(255,159,62,${opacity*.5})`);
  light.addColorStop(1,'rgba(255,120,32,0)');
  ctx.fillStyle=light;
  ctx.fillRect(x-r,y-r,2*r,2*r);
}

function pine(ctx,time,wind,day) {
  branches.forEach(([x,y,tip,end],i)=>{
    const bend=wind*(4+i*.46)+Math.sin(time*2.1+i)*1.8;
    const side=Math.sign(tip-x);
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(bend*.018);
    for(let j=0;j<32;j++){
      const u=j/32, h=(end-y)*u*u;
      const dx=(tip-x)*u;
      const length=(8+6*Math.sin(j*32+i))*(1-u*.55);
      ctx.strokeStyle=j%3?'#231e18cf':day?'#805839':'#423834';
      ctx.lineWidth=1.5;
      ctx.beginPath();
      ctx.moveTo(dx,h);
      ctx.lineTo(dx+side*length,h+length*(1+.55*Math.sin(j*4)));
      ctx.stroke();
      ctx.fillStyle=day?'#f7d8afbd':'#c9bdaf99';
      ctx.beginPath();
      ctx.ellipse(dx,h-1,3,2+Math.sin(j*.5),side*u,0,Math.PI*2);
      ctx.fill();
    }
    ctx.restore();
    // Stagger powder releases so the boughs shed snow in small gusts.
    const age=(time+i*2.47)%6;
    if(age>2) return;
    for(let k=0;k<38;k++){
      const t=age-k*.012;
      if(t<0) continue;
      const px=tip-side*(k%19)+t*(19+wind*17+Math.sin(k)*13);
      const py=end-12+Math.sin(k*7)*7+t*t*(36+14*Math.cos(k));
      ctx.fillStyle=`rgba(255,246,234,${.8*(1-age/2)})`;
      ctx.beginPath();
      ctx.arc(px,py,.65+k%5*.34,0,Math.PI*2);
      ctx.fill();
    }
  });
}

// A single trail slopes down towards the viewer, then levels off at the den.
const slope=.16;
const bedX=560;
const ground=x=>685-(x-bedX)*slope;
const clamp=value=>Math.max(0,Math.min(1,value));
const ease=value=>value*value*(3-2*value);
const adultPaws=[74,131,148,269,69,76,214,89,110,139,144,211];
const cubPaws=[70,58,33,46,52,54,63,71,35,52,51,59];
const adultSteps=[0,1,2,3,4,5,6,7,8,9,10,11,0,1,2,3,4,5,6,7,8,9,10];
const cubSteps=[0,1,2,3,4,5,6,7,8,9,10,11,2,3,4,5,6,7,8,9,10,11,2,3,4,5,6,7,8,9,10,11];
const routes=[
  {start:930,end:bedX+55,delay:0,duration:2.82,steps:adultSteps,paws:adultPaws},
  {start:1380,end:bedX+445,delay:.18,duration:3.04,steps:cubSteps,paws:cubPaws},
];

function gait(route,time){
  const t=clamp((time-route.delay)/route.duration);
  // Slow through the last third without stopping between individual footfalls.
  const progress=t*(1.15-.15*t**4);
  const index=progress*(route.steps.length-1);
  const x=route.start+(route.end-route.start)*progress;
  return {index,x};
}
const prints=routes.map((route,small)=>{
  const prints=[];
  for(let i=0;i<route.steps.length;i++){
    const pose=route.steps[i];
    if(!(small?[2,8,11]:[0,4,7,11]).includes(pose)) continue;
    const progress=i/(route.steps.length-1);
    const x=route.start+(route.end-route.start)*progress+route.paws[pose];
    prints.push({i,x});
  }
  return prints;
});
function tracks(ctx,time,small,front) {
  const route=routes[Number(small)], size=small?12:24;
  const {index}=gait(route,time);
  for(const {i,x} of prints[Number(small)]){
    const age=(index-i)*route.duration/(route.steps.length-1)+Math.max(0,time-route.delay-route.duration);
    if(age<0) break;
    const y=ground(x)+(small?16:5);
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(-.16);
    if(!front){
      ctx.fillStyle='rgba(36,24,27,.32)';
      ctx.beginPath();
      ctx.ellipse(0,0,size,size*.19,0,0,Math.PI*2);
      ctx.fill();
    } else {
      for(let j=0;j<40;j++){
        ctx.fillStyle='rgba(255,237,211,.21)';
        const dx=Math.sin(j*12.31)*size;
        ctx.fillRect(dx,2+Math.sin(j*4)*1.6,1.6,1.3);
        if(age>.44) continue;
        const t=age/.44;
        ctx.fillStyle=`rgba(255,248,233,${.78*(1-t)})`;
        ctx.fillRect(dx*(1+t)+size*t,2-4*t*(1-t)*size*(.6+.52*Math.cos(j)),1.8,1.8);
      }
    }
    ctx.restore();
  }
}
// Thin sheets of spindrift follow the pitch of the snowfield.
function snowfield(ctx,time,wind,day) {
  ctx.save();
  ctx.translate(0,740);
  ctx.rotate(-.16);
  const powder=ctx.createRadialGradient(0,0,0,0,0,1);
  powder.addColorStop(0,day?'#fff3dc':'#f5ede6');
  powder.addColorStop(1,'rgba(248,241,232,0)');
  ctx.fillStyle=powder;
  for(let i=0;i<32;i++){
    const phase=(time*(.1+.02*(i%6))+i*.618)%1;
    const x=170+(i*347)%1350+phase*270;
    const y=32+(i*57)%182-12*Math.sin(phase*Math.PI);
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(74+36*Math.sin(i*7)+wind*16,3+(i%5)*2);
    ctx.globalAlpha=(.08+.035*wind)*Math.sin(phase*Math.PI);
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }
  ctx.fillStyle=day?'#fffaf0':'#ffe6c8';
  for(let i=0;i<440;i++){
    const t=(time*(.19+.025*(i%6))+i*.381)%1;
    const x=175+(i*291.3)%1390+t*(60+35*Math.sin(i)+18*wind);
    const y=15+(i*43.4)%180-9*Math.sin(t*Math.PI);
    ctx.globalAlpha=.42*Math.sin(t*Math.PI)**3;
    ctx.fillRect(x,y,1+i%3,.85);
  }
  ctx.restore();
}

const soles=[244,241,243,234,236,237,236,236,236,245,245,240];
function shadow(ctx,x,radius,depth){
  ctx.save();
  ctx.translate(x,0);
  ctx.scale(radius,depth);
  const shade=ctx.createRadialGradient(0,0,0,0,0,1);
  shade.addColorStop(0,'rgba(24,14,18,.8)');
  shade.addColorStop(.64,'rgba(24,14,18,.47)');
  shade.addColorStop(1,'rgba(24,14,18,0)');
  ctx.fillStyle=shade;
  ctx.fillRect(-1,-1,2,2);
  ctx.restore();
}

// Register each source frame to a common muzzle, back and ground line.
// Keep one opaque silhouette even where the trail crosses the lit portal.
const adultNose=[41,31,26,33,24,21,30,27,24,31,25,20];
const adultHip=[428,424,410,426,416,426,435,429,429,431,422,428];
const adultBack=[32,26,23,25,26,24,25,25,23,27,26,24];
const cubNose=[15,12,10,11,10,10,11,10,10,11,11,12];

function animal(ctx,image,small,time){
  const route=routes[Number(small)];
  const {index,x}=gait(route,time);
  const step=route.steps[Math.min(route.steps.length-1,Math.round(index))];
  const w=image.width/3,h=image.height/4;
  const nose=small?cubNose[step]:adultNose[step];
  const scaleX=small?1:398/(adultHip[step]-nose);
  const left=(small?11:27)-nose*scaleX;
  const base=small?157:soles[step];
  const lift=Math.sin(index*Math.PI/3)*(small?1.2:2);
  const scaleY=small?(98+lift)/98:(214+lift)/(base-adultBack[step]);
  ctx.save();
  ctx.translate(x,ground(x)+(small?12:0));
  ctx.rotate(-slope);
  shadow(ctx,small?99:236,small?97:232,small?9:17);
  ctx.drawImage(image,(step%3)*w,Math.floor(step/3)*h,w,h,
    left,5-base*scaleY,(small?195:464)*scaleX,(small?195:278)*scaleY);
  ctx.restore();
}

// Time, crop, left offset from the bed, rendered width. Keep the rump planted
// while the front paws reach down the slope and the cub comes in alongside.
const poses=[
  [3.24,  8,  32,610,262, 76,607],
  [3.49,646,  40,548,254, 58,569],
  [3.76, 24, 345,521,263, 35,535],
  [4.04,637, 364,547,242, 16,492],
  [4.36, 22, 644,580,287,  5,494],
  [4.68,630, 643,600,288,  2,495],
  [5.07, 20, 967,590,271,  0,492],
  [5.54,647, 982,596,256,  0,488],
];
function sleepingPair(ctx,image,time,ambientTime){
  const i=Math.max(0,poses.findLastIndex(pose=>time>=pose[0]));
  const a=poses[i],b=poses[i+1]??a;
  const t=a===b?0:clamp((time-a[0])/(b[0]-a[0]));
  const x=bedX+a[5]+(b[5]-a[5])*t;
  const width=a[6]+(b[6]-a[6])*t;
  const breath=ease(clamp((time-4.35)/1.2))*3.8*Math.sin(ambientTime*1.36);
  ctx.save();
  ctx.translate(x,ground(x)+6);
  ctx.rotate(-slope);
  const contact=ease(clamp((time-3.85)/1.55));
  shadow(ctx,width*.51,width*.56,20);
  if(contact>0){
    ctx.globalAlpha=contact;
    shadow(ctx,width*.25,width*.25,8);
    shadow(ctx,width*.66,width*.33,9);
    shadow(ctx,width*.87,width*.13,6);
    ctx.globalAlpha=1;
    // Reveal the actual snow texture along a shallow, uneven indentation.
    ctx.beginPath();
    ctx.moveTo(-1,-300);
    for(let i=0;i<=500;i++){
      const edge=.7*Math.sin(i*.19)+.46*Math.sin(i*1.73)+.35*Math.sin(i*3.7);
      const lip=2.5*Math.cos(i*.025)+5*clamp((i-380)/85);
      ctx.lineTo(i,8-contact*(10+lip+edge));
    }
    ctx.lineTo(501,-300);
    ctx.clip();
  }
  const [,sx,sy,w,h]=t<.5?a:b;
  const height=width*(a[4]/a[3]+(b[4]/b[3]-a[4]/a[3])*ease(t))+breath;
  ctx.drawImage(image,sx,sy,w,h,0,4+contact*11-height,width,height);
  ctx.restore();
}

export default function WinterLandscape({still, studio, active, onLoad, onError}) {
  const land=useRef(null);
  const art=useRef(null);
  const clock=useRef(0);
  const ambient=useRef(0);
  const callbacks=useRef({});
  useEffect(()=>{callbacks.current={onLoad,onError};});
  useEffect(()=>{
    if(studio) clock.current=0;
    const images=[adult,cub,cuddle].map(src=>{const img=new Image();img.src=src;return img;});
    const canvas=art.current, host=land.current;
    const ctx=canvas.getContext('2d');
    const trees=makeForest();
    let resting, sunlit;
    let frame, last=0, visible=true, disposed=false, loaded=false;
    const draw=(now)=>{
      if(!loaded || disposed) return;
      if(active && visible && !still) frame=requestAnimationFrame(draw);
      if(last && now-last<(clock.current<5.6 ? 30 : 41)) return;
      if(last && active && visible && !still) {
        const elapsed=(now-last)/1000;
        clock.current+=Math.min(.08,elapsed);
        ambient.current+=elapsed;
      }
      last=now;
      const time=ambient.current;
      const walkTime=still && !clock.current ? 6 : clock.current;
      const day=!document.documentElement.classList.contains('dark');
      ctx.clearRect(0,0,1586,992);
      const wind=Math.sin(time*1.13)*.72+Math.sin(time*2.36)*.28;
      if(!day) nightForest(ctx,time,trees);
      pine(ctx,time,wind,day);
      snowfield(ctx,time,wind,day);
      for(const [x,y] of [[310,573],[507,490]]){
        for(let i=0;i<10;i++){
          const q=(time*.09+i/10)%1;
          // Each puff keeps its launch drift as it rises into the breeze.
          const drift=76+13*Math.sin((time-q/.09)*.68+x);
          const cx=x+q*(14+q*drift), cy=y-108*q;
          const mist=ctx.createRadialGradient(cx,cy,0,cx,cy,7+q*24);
          const density=.22+.085*Math.sin(i*2.513+x);
          mist.addColorStop(0,'rgba(255,238,211,'+(density*Math.sin(q*Math.PI))+')');
          mist.addColorStop(1,'rgba(255,238,211,0)');
          ctx.fillStyle=mist;
          ctx.fillRect(cx-36,cy-36,72,72);
        }
      }
      [[270,645],[290,645],[379,646],[405,646],[522,531],[548,527]].forEach(([x,y],i)=>{
        const phase=i<4 ? 0 : 2.4;
        const fire=.48+.105*Math.sin(time*.48+phase)+.023*Math.sin(time*.79+i*.52);
        glow(ctx,x,y,21+fire*13,fire);
        glow(ctx,x,y+24,39,fire*.25);
      });
      treeLights(ctx,time);
      if(walkTime>=3.72 && !resting){
        resting=document.createElement('canvas');
        resting.width=1030;
        resting.height=220;
        const ink=resting.getContext('2d');
        ink.translate(-550,-510);
        for(const small of [false,true]){
          tracks(ink,walkTime,small,false);
          tracks(ink,walkTime,small,true);
        }
      }
      if(resting) ctx.drawImage(resting,550,510);
      else for(const small of [false,true]) tracks(ctx,walkTime,small,false);
      if(day && !sunlit) sunlit=images.map((image,i)=>{
        const sheet=document.createElement('canvas');
        sheet.width=image.width;
        sheet.height=image.height;
        const paint=sheet.getContext('2d');
        paint.filter=i===2?'brightness(1.18) saturate(.86)':'brightness(1.26) saturate(.88)';
        paint.drawImage(image,0,0);
        return sheet;
      });
      const sheets=day?sunlit:images;
      if(walkTime<poses[0][0]){
        animal(ctx,sheets[0],false,walkTime);
        animal(ctx,sheets[1],true,walkTime);
      } else {
        sleepingPair(ctx,sheets[2],walkTime,time);
      }
      if(!resting) for(const small of [false,true]) tracks(ctx,walkTime,small,true);
    };
    const refresh=()=>{cancelAnimationFrame(frame);last=0;draw(performance.now());};
    const resize=new ResizeObserver(([entry])=>{
      resting=null;
      const width=Math.min(1586,Math.ceil(entry.contentRect.width*Math.min(1.5,devicePixelRatio)));
      if(!width || canvas.width===width) return;
      canvas.width=width;
      canvas.height=Math.round(width*992/1586);
      ctx.setTransform(width/1586,0,0,canvas.height/992,0,0);
      refresh();
    });
    resize.observe(host);
    const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;refresh();});
    observer.observe(host);
    const theme=new MutationObserver(refresh);
    theme.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
    const scroll=()=>host.style.setProperty('--depth',still?'0px':Math.min(54,window.scrollY*.09)+'px');
    scroll();
    window.addEventListener('scroll',scroll,{passive:true});
    Promise.all([...images,...host.querySelectorAll('img')].map(img=>img.decode())).then(()=>{
      if(disposed)return;
      // Seal semi-transparent areas in the fur once, leaving the fine edges intact.
      images.forEach((img,i)=>{
        const sheet=document.createElement('canvas');
        sheet.width=img.width;
        sheet.height=img.height;
        const paint=sheet.getContext('2d');
        paint.drawImage(img,0,0);
        const pixels=paint.getImageData(0,0,img.width,img.height);
        for(let j=3;j<pixels.data.length;j+=4){
          if(pixels.data[j]>205) pixels.data[j]=255;
        }
        paint.putImageData(pixels,0,0);
        images[i]=sheet;
      });
      loaded=true;refresh();callbacks.current.onLoad();
    }).catch(()=>{if(!disposed) callbacks.current.onError();});
    return ()=>{disposed=true;cancelAnimationFrame(frame);resize.disconnect();observer.disconnect();theme.disconnect();window.removeEventListener('scroll',scroll);};
  },[active,still,studio]);
  return <div className="winter-land" ref={land}>
    {['distance','ridge'].map(layer=><div key={layer} className={layer}>
      <img className="dawn" src={dawn} alt=""/>
      <img className="night" src={night} alt=""/>
    </div>)}
    <canvas ref={art} width="1586" height="992"/>
  </div>;
}
