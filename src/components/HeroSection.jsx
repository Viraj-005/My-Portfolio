import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import resume from '@/assets/Viraj_Induruwa_Resume.pdf';
import WinterLandscape from './WinterLandscape';
import nightSky from '@/assets/night.webp';
import './winter.css';

import SystemScene from './SystemScene';
function isWinterSeason() {
  const now = new Date();
  return now.getFullYear() === 2026 && now.getMonth() === 11;
}

export const HeroSection = () => {
  const [winterSeason] = useState(isWinterSeason);
  const [world, setWorld] = useState('studio');
  const [ready, setReady] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [moving, setMoving] = useState(false);
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const root = useRef(null);
  const progress = useRef({ value: 0 });
  const tween = useRef(null);
  const manual = useRef(false);
  const target = useRef(world);

  const travel = useCallback((next, instant = false) => {
    manual.current = true;
    target.current = next;
    tween.current?.kill();
    const end = next === 'winter' ? 1 : 0;
    const finish = () => {
      progress.current.value = end;
      for (const name of ['--portal','--land-light','--metal','--copy']) {
        root.current?.style.removeProperty(name);
      }
      setWorld(next);
      setMoving(false);
    };
    if (instant || reduced || paused || !ready) return finish();
    setMoving(true);
    tween.current = gsap.to(progress.current, {
      value: end, duration: 4.6, ease: 'sine.inOut',
      onUpdate() {
        const p = progress.current.value;
        const smooth = (start,stop) => {
          const t = Math.max(0,Math.min(1,(p-start)/(stop-start)));
          return t*t*(3-2*t);
        };
        const el = root.current;
        el.style.setProperty('--portal', String(smooth(.38,.76)));
        el.style.setProperty('--land-light', String(smooth(.2,.47)));
        el.style.setProperty('--metal', String(1-smooth(.64,.78)));
        el.style.setProperty('--copy', String(1-smooth(.08,.36)+smooth(.84,1)));
        const phase = p > .81 ? 'winter' : 'studio';
        if (el.dataset.world !== phase) setWorld(phase);
      },
      onComplete: finish,
    });
  }, [paused, ready, reduced]);

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReduced(media.matches);
    media.addEventListener('change', change);
    return () => { media.removeEventListener('change', change); tween.current?.kill(); };
  }, []);

  useEffect(() => {
    if (moving && reduced) travel(target.current, true);
    if (reduced || !winterSeason || manual.current || !loaded || !ready || paused) return;
    const frame = requestAnimationFrame(() => {
      if (!manual.current) travel('winter');
    });
    return () => cancelAnimationFrame(frame);
  }, [winterSeason, loaded, ready, reduced, paused, moving, travel]);

  return <section id="hero" ref={root} className="opening" data-world={world} data-travel={moving} data-still={paused || reduced}>
    <div className="hero-stage">
      <svg className="mobile-sky" aria-hidden="true" focusable="false">
        <defs>
          <pattern id="winter-sky" width="100%" height="100%" viewBox="0 0 1080 1040" preserveAspectRatio="xMidYMax slice">
            {[0,1,2,3,4].map(row => (
              <svg key={row} y={row*208} width="1080" height="208" overflow="hidden">
                <image href={nightSky} width="1586" height="992" x={-180-(row*73)%160}
                  transform={row%2 ? 'translate(1080 0) scale(-1 1)' : undefined} />
              </svg>
            ))}
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#winter-sky)" />
      </svg>
      <div className="winter-view" aria-hidden="true">
        <WinterLandscape studio={world === 'studio' && !moving} active={world === 'winter' && !moving} still={paused || reduced}
          onLoad={() => setLoaded(true)}
          onError={() => { setFailed(true); travel('studio', true); }} />
      </div>
      {!paused && !reduced && (moving || world === 'winter') &&
        <Snow hero={root} />}
      <SystemScene progress={progress} paused={paused} onReady={() => setReady(true)} />
    </div>
    <div className="opening-top"><span>Independent AI software engineer</span><span>Sri Lanka / Available worldwide</span></div>
    <div className="opening-copy">
      <p>I make complex systems<br/>work for <em>people<span className="name-period">.</span></em></p>
      <span>Applied AI, backend engineering<br/> &amp; enterprise automation.</span>
      <div className="hero-actions">
        <a href="#projects" className="opening-link">Explore selected work <ArrowDownRight size={18}/></a>
        <a className="opening-link winter-cv" href={resume} download="Viraj_Induruwa_Resume.pdf">Download CV <ArrowUpRight size={16}/></a>
      </div>
    </div>
    <div className="opening-note"><span>Currently building at</span><strong>Sri Lanka Telecom</strong><a href={resume} download="Viraj_Induruwa_Resume.pdf">Download CV <ArrowUpRight size={15}/></a></div>
    <h1 className="opening-name" aria-label="Viraj Induruwa"><span className="name-mask"><span className="opening-line">Viraj</span></span><span className="name-mask"><span className="opening-line">Induruwa<span className="name-period">.</span></span></span></h1>
    <div className="opening-bottom">
      <span>{world === 'winter' ? 'Sri Lanka / Available worldwide' : 'Software with intent.'}</span>
      {!failed && loaded && <button className="motion-toggle" onClick={() => moving ? travel(target.current,true) : travel(world === 'winter' ? 'studio' : 'winter')}>
        {moving ? 'Skip transition' : world === 'winter' ? 'Return through portal' : 'Enter winter'}
      </button>}
      {!reduced && !moving && <button className="motion-toggle" onClick={() => setPaused(!paused)} aria-pressed={paused}>
        {paused ? 'Resume motion' : world === 'winter' ? 'Pause winter motion' : 'Pause 3D motion'}
      </button>}
    </div>
  </section>;
};

function Snow({hero}) {
  const canvas = useRef(null);
  useEffect(() => {
    const el = canvas.current, ctx = el.getContext('2d');
    const opening = hero.current;
    let frame, last = 0, wind = 0;
    const resize = new ResizeObserver(() => {
      el.width = el.clientWidth;
      el.height = el.clientHeight;
    });
    resize.observe(el);
    const flakes = Array.from({length:innerWidth < 768 ? 88 : 240}, () =>
      ({x:Math.random(),y:Math.random(),z:Math.random() ** 2,phase:Math.random()*6.28}));
    const move = e => { wind = e.clientX / innerWidth - .5; };
    function draw(t) {
      frame = requestAnimationFrame(draw);
      if (t-last < 32) return;
      const dt = Math.min(.08,(t-last)/1000);
      last = t;
      const {width:w,height:h} = el;
      ctx.clearRect(0,0,w,h);
      const boundary = opening.getBoundingClientRect().bottom;
      const dark = document.documentElement.classList.contains('dark');
      const reveal = opening.dataset.travel === 'true'
        ? Number(opening.style.getPropertyValue('--land-light') || (opening.dataset.world === 'winter' ? 1 : 0))
        : 1;
      for (const f of flakes) {
        f.y = (f.y + dt*(.033 + f.z*.108))%1;
        f.x = (1 + f.x + dt*(.004+wind*.06+Math.sin(t*.0008+f.phase)*.018+Math.sin(f.phase)*.015))%1;
        const belowHero = f.y*h >= boundary;
        ctx.fillStyle = belowHero && !dark ? '#8195a4' : '#fff8ed';
        ctx.globalAlpha = reveal*(belowHero ? .53 : 1)*(.22+f.z*.49)*Math.min(1,f.y*12,(1-f.y)*6);
        ctx.beginPath();
        ctx.arc(f.x*w,f.y*h,.5+f.z*1.35,0,Math.PI*2);
        ctx.fill();
      }
    }
    window.addEventListener('pointermove',move);
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); resize.disconnect(); window.removeEventListener('pointermove',move); };
  },[hero]);
  return createPortal(<canvas ref={canvas} className="portfolio-snow" aria-hidden="true"/>, document.body);
}
