import { useEffect, useRef } from 'react';
import field from '@/assets/snowfield.webp';
import players from '@/assets/snowball.webp';
import sled from '@/assets/sled.webp';

function shade(ctx,x,y,r) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(r,r*.11);
  const g=ctx.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,'#111426cc');
  g.addColorStop(1,'#14152300');
  ctx.fillStyle=g;
  ctx.fillRect(-1,-1,2,2);
  ctx.restore();
}

function play(ctx,children,sleigh,time,width) {
  const center=width/2;
  const apart=Math.min(365,width*.31);
  const left=center-apart, right=center+apart;
  const t=time%6;
  const poseA=t<.5?1:t<1.22?2:0;
  const poseB=t>2.12 && t<2.83?0:t>=3.5 && t<4.22?2:1;
  for (const [x,row,pose] of [[left,0,poseA],[right,1,poseB]]) {
    const size=205;
    shade(ctx,x-18,567,119);
    const shift=row===0?[0,6,14][pose]:[0,-8,0][pose];
    ctx.drawImage(children,288*pose,288*row,288,288,x-size/2+shift,569-size,size,size);
  }
  // Each throw starts at a mitten and follows a ballistic arc over the hat.
  const reverse=t>=3;
  const u=(t%3-.5)/1.35;
  if(u>=0 && u<1.32){
    const start=reverse?right-96:left+99;
    const end=reverse?left+51:right-52;
    const x=start+(end-start)*Math.min(1,u);
    const y=(reverse?386:409)+(reverse?59:27)*Math.min(1,u)-610*u*(1-u);
    if(u<1){
      const ball=ctx.createRadialGradient(x+3,y-3,0,x,y,11);
      ball.addColorStop(0,'#fff7df');
      ball.addColorStop(1,'#93a4bb');
      ctx.fillStyle=ball;
      ctx.beginPath();
      ctx.arc(x,y,10,0,Math.PI*2);
      ctx.fill();
    } else {
      const age=(u-1)/.32;
      ctx.fillStyle='rgba(247,249,255,'+(.86*(1-age))+')';
      for(let i=0;i<40;i++){
        ctx.fillRect(end+Math.sin(i*9)*age*63,(reverse?445:436)+age*Math.cos(i*7)*53+60*age*age,3,3);
      }
    }
  }
  // The runners leave the viewport completely before the next pass.
  const pass=((time+2)%12)/7.2;
  if(pass>1) return;
  const x=-505+(width+550)*(.82*pass+.18*pass*pass);
  const y=634+35*pass+2*Math.sin(pass*41);
  shade(ctx,x+240,y,263);
  ctx.drawImage(sleigh,x,y-201,457,206);
  for(let i=0;i<135;i++){
    const age=(time*1.7+i*.618)%1;
    ctx.fillStyle='rgba(231,239,255,'+(.83*(1-age))+')';
    ctx.fillRect(x+108-age*(185+65*Math.sin(i)),y-140*age*(1-age)*(1+Math.cos(i*7)),2+i%4,2);
  }
}

export default function WinterFooter({still}) {
  const canvas=useRef(null);
  const elapsed=useRef(0);
  useEffect(()=>{
    const el=canvas.current;
    const ctx=el.getContext('2d');
    const images=[players,sled].map(src=>Object.assign(new Image(),{src}));
    let loaded=false,visible=false,disposed=false,frame,last;
    function draw(now){
      if(!visible || disposed || !loaded) return;
      if(!still) frame=requestAnimationFrame(draw);
      if(last && now-last<32) return;
      if(last) elapsed.current+=Math.min(now-last,100)/1000;
      last=now;
      ctx.clearRect(0,0,el.width,el.height);
      const scale=el.height/724;
      ctx.save();
      ctx.scale(scale,scale);
      play(ctx,...images,elapsed.current,el.width/scale);
      ctx.restore();
    }
    function refresh(){
      cancelAnimationFrame(frame);
      last=0;
      draw(performance.now());
    }
    const resize=new ResizeObserver(([{contentRect:{width,height}}])=>{
      const ratio=Math.min(devicePixelRatio,2);
      el.width=Math.round(width*ratio);
      el.height=Math.round(height*ratio);
      refresh();
    });
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      refresh();
    });
    observer.observe(el);
    resize.observe(el);
    Promise.all(images.map(img=>img.decode())).then(()=>{
      loaded=true;
      refresh();
    }).catch(()=>{ /* Leave the snowy village visible if a sprite fails. */ });
    return ()=>{disposed=true;cancelAnimationFrame(frame);observer.disconnect();resize.disconnect();};
  },[still]);
  return <div className="winter-footer">
    <img src={field} loading="lazy" alt=""/>
    <canvas ref={canvas}/>
  </div>;
}
