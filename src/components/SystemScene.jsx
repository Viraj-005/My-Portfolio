import { useEffect, useRef } from 'react';

const basePitch=.213, baseYaw=-.38;
const smooth=(v)=>{const t=Math.max(0,Math.min(1,v));return t*t*(3-2*t);};

export default function SystemScene({ paused = false, progress, onReady }) {
  const pauseRef = useRef(paused);
  useEffect(() => { pauseRef.current = paused; }, [paused]);
  const readyRef = useRef(onReady);
  useEffect(() => { readyRef.current = onReady; }, [onReady]);
  const host = useRef(null);
  useEffect(() => {
    let disposed = false, cleanup = () => {};
    const element=host.current;
    const media=matchMedia('(prefers-reduced-motion: reduce)');
    const stack=element.querySelector('.studio-frames');
    let pointerX=0, pointerY=0, scroll=0, targetX=0, targetY=0, targetScroll=0;
    let motionFrame=0, previous=0;
    const updateMotion=now=>{
      motionFrame=0;
      if(media.matches || pauseRef.current) return;
      const blend=1-Math.exp(-Math.min(64,now-previous)/115);
      previous=now;
      pointerX+=(targetX-pointerX)*blend;
      pointerY+=(targetY-pointerY)*blend;
      scroll+=(targetScroll-scroll)*blend;
      if(Math.abs(targetX-pointerX)+Math.abs(targetY-pointerY)+Math.abs(targetScroll-scroll)>.001) schedule();
    };
    function schedule(){
      if(!motionFrame) motionFrame=requestAnimationFrame(updateMotion);
    }
    const move=e=>{
      if(e.pointerType!=='mouse' || progress.current.value!==0) return;
      const rect=element.getBoundingClientRect();
      const axis=v=>Math.max(-1,Math.min(1,v));
      targetX=axis(((e.clientX-rect.left)/rect.width-.5)*3)*.38;
      targetY=axis(((e.clientY-rect.top)/rect.height-.5)*3)*.25;
      schedule();
    };
    const reset=()=>{targetX=targetY=0;schedule();};
    const onScroll=()=>{
      targetScroll=Math.min(1,Math.max(0,window.scrollY/innerHeight));
      schedule();
    };
    window.addEventListener('pointermove',move,{passive:true});
    window.addEventListener('scroll',onScroll,{passive:true});
    document.documentElement.addEventListener('pointerleave',reset);
    media.addEventListener('change',reset);
    onScroll();
    // The CSS camera uses the same projection, spacing and angles as Three.js.
    let lens=1, unit=1, fallbackFrame=0, lastDraw=-100, visible=true;
    const drawStack=now=>{
      fallbackFrame=0;
      if(disposed || element.dataset.rendered || !visible) return;
      const p=progress.current.value;
      if(p<.8 && (now-lastDraw>30 || !now)){
        lastDraw=now;
        const still=media.matches || pauseRef.current;
        const rest=1-smooth(p/.31);
        const flight=smooth((p-.31)/.65);
        const pitch=(basePitch+pointerY)*rest;
        const yaw=(baseYaw+scroll*.8+pointerX)*rest;
        const roll=(-.2+scroll*.3+pointerX*.18)*rest;
        const z=(1.5*scroll*rest+flight*16)*lens;
        stack.style.transform=`translateZ(${z}px) rotateX(${-pitch-.059*rest}rad) rotateY(${yaw}rad) rotateZ(${-roll}rad)`;
        Array.from(stack.children).forEach((layer,i)=>{
          const spin=(i*.11*(1-scroll*.85+pointerX*.48)+(still?0:Math.sin(now*.00018+i*.25)*.025))*rest;
          layer.style.transform=`translateZ(${(i-3.5)*.54*unit}px) rotateZ(${-spin}rad)`;
          const angle=Math.round(spin*57+yaw*36+pitch*24);
          layer.style.setProperty('--shine',angle+'deg');
          layer.style.setProperty('--glint',Math.round(14+pitch*48+i*2)+'%');
        });
      }
      if(!media.matches && !pauseRef.current) fallbackFrame=requestAnimationFrame(drawStack);
    };
    const restartStack=()=>{
      cancelAnimationFrame(fallbackFrame);
      drawStack(0);
    };
    const sizeStack=new ResizeObserver(([entry])=>{
      const {width,height}=entry.contentRect;
      if(!width || !height) return;
      lens=height/(27*Math.tan(19*Math.PI/180));
      unit=lens*(innerWidth<768?Math.min(1.25,width/height*1.25):1);
      stack.parentElement.style.perspective=lens*13.5+'px';
      stack.style.width=unit*3.47+'px';
      stack.style.setProperty('--depth-step',unit*.04+'px');
      restartStack();
    });
    sizeStack.observe(element);
    const watchStack=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;restartStack();});
    watchStack.observe(element);
    media.addEventListener('change',restartStack);
    element.addEventListener('resume-stack',restartStack);
    const fallback=()=>{
      if(disposed) return;
      element.removeAttribute('data-rendered');
      restartStack();
      schedule();
      readyRef.current?.();
    };
    const timeout=setTimeout(fallback,4500);
    element.addEventListener('webglcontextlost',fallback,true);
    Promise.all([import('three'), import('three/examples/jsm/environments/RoomEnvironment.js')]).then(([T, { RoomEnvironment }]) => {
      if (disposed || !host.current) return;

      let renderer;
      try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); } catch { fallback(); return; }
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      element.appendChild(renderer.domElement);
      const scene = new T.Scene();
      const camera = new T.PerspectiveCamera(38, 1, .1, 100);
      camera.position.set(0, .8, 13.5); camera.lookAt(0,0,0);
      const room = new RoomEnvironment();
      const pmrem = new T.PMREMGenerator(renderer);
      const environment = pmrem.fromScene(room, .04);
      scene.environment = environment.texture;
      room.dispose();
      const assembly = new T.Group();
      assembly.rotation.set(basePitch,baseYaw,-.2);
      scene.add(assembly);
      const shape = new T.Shape();
      const rounded = (path, w, h, r) => {path.moveTo(-w/2+r,-h/2);path.lineTo(w/2-r,-h/2);path.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);path.lineTo(w/2,h/2-r);path.quadraticCurveTo(w/2,h/2,w/2-r,h/2);path.lineTo(-w/2+r,h/2);path.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);path.lineTo(-w/2,-h/2+r);path.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);};
      rounded(shape, 3.4, 3.4, .35);
      const hole = new T.Path();rounded(hole,2.98,2.98,.22);shape.holes.push(hole);
      const geometry = new T.ExtrudeGeometry(shape,{depth:.16,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.035,bevelThickness:.035,curveSegments:12});
      const metal = new T.MeshStandardMaterial({color:0x686a6c,metalness:1,roughness:.23});
      const ember = new T.MeshStandardMaterial({color:0xff5b32,emissive:0xff3816,emissiveIntensity:2,metalness:.5,roughness:.25});
      // Ice grows from the upper bevels in object space as the portal aligns.
      const frost = { value: 0 };
      metal.onBeforeCompile = shader => {
        shader.uniforms.frost = frost;
        shader.vertexShader = 'varying vec3 icePosition;\n' + shader.vertexShader.replace(
          '#include <begin_vertex>', '#include <begin_vertex>\n icePosition = position;');
        shader.fragmentShader = 'varying vec3 icePosition; uniform float frost;\n' +
          shader.fragmentShader.replace('#include <color_fragment>', `
            #include <color_fragment>
            vec3 cell = floor(icePosition * 145.);
            float grain = fract(sin(dot(cell,vec3(17.21,34.45,68.77))) * 15843.13);
            float edge = max(abs(icePosition.x),abs(icePosition.y));
            float ice = smoothstep(1.73 - frost*.14,1.77 - frost*.14,edge + grain*.058)
                      * frost * smoothstep(-1.6,1.4,icePosition.y);
            diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.92,.94,.97),ice);
          `).replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor *= 1. - ice;');
      };
      const dust = new T.BufferGeometry();
      const seeds = Array.from({length:120},()=>[Math.random()*6.28,Math.random(),Math.random()]);
      const positions = new T.BufferAttribute(new Float32Array(seeds.length*3),3);
      dust.setAttribute('position',positions);
      const crystals = new T.PointsMaterial({color:0xfff6ed,size:.024,transparent:true,depthWrite:false});
      const spray = new T.Points(dust,crystals);
      spray.frustumCulled=false;
      scene.add(spray);
      const frames=[];
      for(let i=0;i<8;i++){const mesh=new T.Mesh(geometry,i===3?ember:metal);mesh.position.z=(i-3.5)*.54;mesh.rotation.z=i*.11;assembly.add(mesh);frames.push(mesh);}
      const light=new T.PointLight(0xff552f,34,15,2);light.position.set(0,0,2);scene.add(light);
      const fill=new T.DirectionalLight(0xe7e3db,4);fill.position.set(-3,5,6);scene.add(fill);
      const rim=new T.DirectionalLight(0xff6a46,3);rim.position.set(4,-2,-4);scene.add(rim);
      let frame=0, last=0;
      const resize=new ResizeObserver(()=>{const {width,height}=element.getBoundingClientRect();renderer.setSize(width,height);camera.aspect=width/height;assembly.scale.setScalar(innerWidth < 768 ? Math.min(1.25, width / height * 1.25) : 1);camera.updateProjectionMatrix();render();});
      let announced = false;
      let shaderFailed = false;
      renderer.debug.onShaderError=()=>{shaderFailed=true;fallback();};
      renderer.domElement.addEventListener('webglcontextrestored',()=>{
        announced=false;
        render();
      });
      const render=()=>{
        if(shaderFailed || renderer.getContext().isContextLost()) return;
        try { renderer.render(scene,camera); }
        catch { shaderFailed=true;fallback();return; }
        if(!announced && !shaderFailed && renderer.domElement.width && renderer.domElement.height){
          clearTimeout(timeout);
          announced=true;
          element.dataset.rendered='true';
          readyRef.current?.();
        }
      };
      const tick = time => {
        frame = requestAnimationFrame(tick);
        const p = progress.current.value;
        if (shaderFailed || !visible || document.hidden || p >= .8 || (p === 0 && time-last < 33)) return;
        if ((media.matches || pauseRef.current) && p === 0 && !spray.visible) return;
        last = time;
        const align = T.MathUtils.smoothstep(p, 0, .31);
        const flight = T.MathUtils.smoothstep(p, .31, .96);
        const rest = 1-align;
        frost.value = T.MathUtils.smoothstep(p,.035,.35);
        spray.visible = p > .08 && p < .79;
        if(spray.visible){
          crystals.opacity = Math.min(1,(p-.08)*8,(.79-p)*6);
          seeds.forEach(([angle,offset,speed],i)=>{
            const age = (offset+p*1.7)%1;
            const radius = (.15+age*age*2.8)*(.3+speed);
            positions.setXYZ(i,Math.cos(angle)*radius,Math.sin(angle)*radius-age*.55,-1+age*6);
          });
          positions.needsUpdate=true;
        }
        assembly.rotation.set((basePitch+pointerY)*rest,(baseYaw+scroll*.8+pointerX)*rest,(-.2+scroll*.3+pointerX*.18)*rest);
        frames.forEach((mesh,i) => {
          mesh.rotation.z = (i*.11*(1-scroll*.85+pointerX*.48)+Math.sin(time*.00018+i*.25)*.025)*rest;
        });
        metal.color.setRGB(.14+.35*align,.15+.4*align,.16+.45*align);
        metal.roughness = .23 + align*.16;
        ember.emissiveIntensity = 2+align*(2+Math.sin(p*45));
        camera.position.set(0,.8*rest,13.5-1.5*scroll*rest-flight*16);
        camera.rotation.x = -Math.atan(.8/13.5)*rest;
        render();
      };

      resize.observe(element);frame=requestAnimationFrame(tick);
      cleanup=()=>{cancelAnimationFrame(frame);resize.disconnect();dust.dispose();crystals.dispose();geometry.dispose();metal.dispose();ember.dispose();environment.dispose();pmrem.dispose();renderer.dispose();renderer.domElement.remove();};
      if(disposed)cleanup();
    }).catch(()=>{ fallback(); });
    return()=>{
      disposed=true;
      clearTimeout(timeout);
      cancelAnimationFrame(fallbackFrame);
      sizeStack.disconnect();
      watchStack.disconnect();
      media.removeEventListener('change',restartStack);
      element.removeEventListener('resume-stack',restartStack);
      cancelAnimationFrame(motionFrame);
      window.removeEventListener('pointermove',move);
      window.removeEventListener('scroll',onScroll);
      document.documentElement.removeEventListener('pointerleave',reset);
      media.removeEventListener('change',reset);
      element.removeEventListener('webglcontextlost',fallback,true);
      cleanup();
    };
  },[progress]);
  useEffect(()=>{
    if(!paused) host.current.dispatchEvent(new Event('resume-stack'));
  },[paused]);
  return <div className="system-scene" ref={host} aria-hidden="true">
    <div className="studio-camera">
      <div className="studio-frames">
        {Array.from({length:8},(_,i)=><div key={i} className="studio-ring"><span /><span /><span /></div>)}
      </div>
    </div>
  </div>;
}



