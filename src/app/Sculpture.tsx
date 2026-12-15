'use client';

import {Suspense, useEffect, useRef, useState, type ReactNode} from 'react';
import {useSearchParams} from 'next/navigation';
import styles from './hero.module.css';
import {useGSAP} from '@gsap/react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function Stack({items}: {items: {id:string; title:string; num:string; preview:ReactNode}[]}) {
  return <div className="stack">
    {items.map(({id,title,num,preview},i)=><article key={id} className={`stack-card ${id}`} aria-labelledby={`title-${id}`}>
      <div className="stack-head"><small>{num} / {String(items.length).padStart(2,'0')}</small><h3 id={`title-${id}`}>{title}</h3></div>
      <div className="stack-content">{preview}</div>
      <small className="stack-cue" aria-hidden="true">{i===items.length-1?'Experience ↓':'Next project ↓'}</small>
    </article>)}
  </div>;
}

const shapes = ['metal','ocean','dust'];
const names = ['Liquid Metal','Digital Ocean','Cosmic Dust'];

function choose(shape:string){
  const url=new URL(location.href);
  url.searchParams.set('__variant',shape);
  history.replaceState(null,'',url);
}

function Preview(){
  const index=shapes.indexOf(useSearchParams().get('__variant')??'');
  const [hidden,hide]=useState(false);
  useEffect(()=>{
    if(index<0) return;
    function keys(e:KeyboardEvent){
      if(e.defaultPrevented || e.altKey || e.ctrlKey || e.shiftKey || e.metaKey || scrollY>=innerHeight ||
        (e.target instanceof Element && e.target.closest('input,textarea,select,[contenteditable],.game'))) return;
      if(e.key.toLowerCase()==='h') hide(v=>!v);
      const delta=['ArrowRight','ArrowDown'].includes(e.key)?1:['ArrowLeft','ArrowUp'].includes(e.key)?-1:0;
      if(delta){e.preventDefault(); choose(shapes[(index+delta+3)%3]);}
    }
    window.addEventListener('keydown',keys);
    return ()=>window.removeEventListener('keydown',keys);
  },[index]);
  return <>
    <Scene shape={shapes[index]}/>
    {index>=0 && <aside className={styles.picker} aria-label="Hero previews">
      {!hidden && <>
        <div role="group" aria-labelledby="shape-label">
          <div id="shape-label">↳ Hero shape</div>
          {names.map((name,i)=><button key={name} aria-pressed={index===i} onClick={()=>choose(shapes[i])}>{name}</button>)}
        </div>
        <select aria-label="Hero shape" value={shapes[index]} onChange={e=>choose(e.target.value)}>
          <optgroup label="Hero shape">{names.map((name,i)=><option key={name} value={shapes[i]}>{name}</option>)}</optgroup>
        </select>
      </>}
      <button aria-label={hidden?'Show picker':'Hide picker'} onClick={()=>hide(!hidden)}>{hidden?'Show':'Hide'} · H</button>
    </aside>}
  </>;
}

export default function Sculpture(){
  return <Suspense fallback={<div className="world"/>}><Preview/></Suspense>;
}

const metalVertex = `
  uniform float clock,repel,burst,age;
  uniform vec2 viewport,cursor,origin;
  varying vec3 surface;
  varying vec3 normalV;
  void main(){
    vec3 n=normalize(position);
    vec4 view=modelViewMatrix*vec4(position,1.);
    vec4 clip=projectionMatrix*view;
    vec2 screen=(.5+vec2(.5,-.5)*clip.xy/clip.w)*viewport;
    float size=min(viewport.x,viewport.y);
    float t=clock*.85;
    float flow=sin(n.x*3.4+t)*cos(n.z*3.-t)*sin(n.y*3.5+.7*t);
    float ripple=length(screen-origin)/size-age*.65;
    float r=1.+.13*flow+.04*cos(6.*n.y+3.*n.z+t)+.042*burst*cos(45.*ripple)*exp(-8.*abs(ripple));
    surface=(modelViewMatrix*vec4(position*r,1.)).xyz;
    normalV=normalize(normalMatrix*normal);
    vec2 pull=(cursor-screen)/size;
    surface.xy+=vec2(1.,-1.)*pull*repel*1.8*exp(-8.*dot(pull,pull));
    gl_Position=projectionMatrix*vec4(surface,1.);
  }`;

const metalFragment = `
  varying vec3 surface;
  varying vec3 normalV;
  void main(){
    vec3 n=normalize(normalV);
    vec3 eye=normalize(surface);
    vec3 ray=reflect(eye,n);
    float horizon=ray.y+.23*ray.x+.18*sin(4.*ray.z);
    float rim=pow(1.-abs(dot(n,eye)),3.);
    vec3 c=vec3(.025,.045,.09)+vec3(.45,.55,.7)*smoothstep(.05,.85,horizon);
    c+=vec3(.98,.99,1.)*(exp(-14.*abs(horizon-.24))+.8*smoothstep(.78,.86,ray.x));
    c+=vec3(.06,.39,1.)*(exp(-7.*abs(horizon+.5))+rim);
    c+=vec3(.77,.85,1.)*exp(-28.*abs(ray.x+.71));
    gl_FragColor=vec4(c,1.);
  }`;

const vertexShader = `
  uniform float clock;
  uniform float turn;
  uniform float pixelRatio;
  uniform vec2 viewport;
  uniform vec2 cursor;
  uniform vec2 origin;
  uniform float repel;
  uniform float burst;
  uniform float age;
  varying float light;
  void main(){
    #ifdef OCEAN
    float x=position.x, z=position.z;
    float crest=.33*sin(1.8*x+z+clock)+.19*cos(2.5*z-x-clock*1.2)+.07*sin(4.*x+2.*z-clock);
    vec4 v=modelViewMatrix*vec4(x,crest,z,1.);
    gl_Position=projectionMatrix*v;
    vec2 screen=(.5+vec2(.5,-.5)*gl_Position.xy/gl_Position.w)*viewport;
    float wave=length(screen-origin)/viewport.y-age*.68;
    float push=repel*exp(-.00005*dot(screen-cursor,screen-cursor));
    gl_Position.y+=gl_Position.w*(.28*push+.17*burst*cos(wave*52.)*exp(-9.*abs(wave)));
    light=.53+crest*.8+push+.5*burst*exp(-9.*abs(wave));
    gl_PointSize=pixelRatio*clamp(18./-v.z,2.,8.);
    #else
    #ifdef DUST
    float r=position.x;
    float a=position.y+clock*.18/(r+.45);
    vec3 p=vec3(r*cos(a),r*sin(a),position.z);
    #else
    float a = position.x + clock * (.13 + .025 * sin(position.y));
    float wave = 3. * a + turn + .23 * clock;
    float braid = 5. * a + position.y - .35 * clock;
    float spread = .19 + .09 * sin(wave * 2.) + position.z;
    float r = 1.18 + .46 * cos(wave) + spread * cos(braid);
    vec3 p = vec3(r*cos(2.*a), r*sin(2.*a), .66*sin(wave)+spread*sin(braid));
    #endif
    vec4 v = modelViewMatrix * vec4(p,1.);
    float pulse = pow(.5 + .5*cos(4.*a-clock*1.6), 8.);
    float spark = fract(position.x * 317.);
    light = (.4 + .35*spark + .45*pulse) * smoothstep(-6.8,-3.,v.z);
    gl_PointSize = pixelRatio * clamp((3. + 3.*spark + 6.*step(.98,spark)) * 4.6 / -v.z, 2., 14.);
    #ifdef DUST
    light *= .78+1.3*exp(-3.*r);
    gl_PointSize*=.8+.8*exp(-5.*r);
    #endif
    gl_Position = projectionMatrix*v;
    // Work in CSS pixels after projection so depth and DPR don't skew the radius.
    if (gl_Position.w > 0. && (repel > 0. || burst > 0.)) {
      vec2 screen = (.5 + vec2(.5,-.5)*gl_Position.xy/gl_Position.w)*viewport;
      float size = min(viewport.x,viewport.y);
      vec2 offset = vec2(0.);
      if (burst > 0.) {
        vec2 away = screen-origin;
        float angle = spark*6.283185;
        vec2 scatter = vec2(cos(angle),sin(angle));
        float speed = .15 + .48*fract(position.x*73.);
        offset = burst*size*(.15*away/max(length(away),1.) + speed*scatter);
      }
      vec2 delta = screen+offset-cursor;
      float d = length(delta);
      float radius = clamp(size*.24,90.,200.);
      offset += repel*radius*.68*(1.-smoothstep(0.,radius,d))*delta/max(d,.01);
      gl_Position.xy += vec2(2.,-2.)*offset/viewport*gl_Position.w;
    }
    #endif
  }`;

const fragmentShader = `
  varying float light;
  void main(){
    vec2 uv = gl_PointCoord * 2. - 1.;
    float d = dot(uv,uv);
    float core = 1. - smoothstep(.015,.19,d);
    float halo = 1. - smoothstep(0.,1.,d);
    vec3 blue = mix(vec3(.015,.18,1.),vec3(.38,.88,1.),core*min(light,1.));
    gl_FragColor = vec4(blue, light * (.84*core + .16*halo));
  }`;

function Scene({shape}:{shape?:string}) {
  const host = useRef<HTMLDivElement>(null);
  const [paused,setPaused] = useState(false);
  useGSAP(() => {
    if (paused && !shape) return;
    const root = host.current!;
    const media = gsap.matchMedia();
    media.add({always:'all',motion:'(prefers-reduced-motion: no-preference)'}, ctx => {
      const moving=ctx.conditions?.motion && !paused;
      if(!moving && !shape) return;
      const metal=shape==='metal', ocean=shape==='ocean', dust=shape==='dust';
      const abort = new AbortController();
      const {signal} = abort;
      const pose = {x:0,y:0,zoom:0,closing:0};
      const opening = {trigger:'.intro',start:'top top',end:'bottom top',scrub:.4};
      if(moving){
        gsap.to(pose,{zoom:1,ease:'none',scrollTrigger:opening});
        gsap.to('h1',{xPercent:-32,ease:'none',scrollTrigger:opening});
        gsap.to(pose,{closing:1,ease:'none',scrollTrigger:{trigger:'#contact',start:'top bottom',end:'center center',scrub:.5}});
      }
      const resize = new ResizeObserver(()=>ScrollTrigger.refresh());
      resize.observe(document.querySelector('main')!);
      const x = gsap.quickTo(pose,'x',{duration:.7});
      const y = gsap.quickTo(pose,'y',{duration:.7});
      if(moving) document.querySelectorAll<HTMLElement>('.action').forEach(button=>{
        const pull = gsap.quickTo(button,'x',{duration:.25});
        button.addEventListener('pointermove',e=>{
          const box = button.getBoundingClientRect();
          if(e.pointerType==='mouse') pull((e.clientX-box.left-box.width/2)*.12);
        },{signal});
        button.addEventListener('pointerleave',()=>pull(0),{signal});
      });
      let dispose = () => {};
      import('three').then(T=>{
        if(signal.aborted) return;
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('webgl2',{alpha:true,depth:metal,antialias:metal});
        if(!context) return;
        const renderer = new T.WebGLRenderer({canvas,context,alpha:true});
        const scene = new T.Scene();
        const camera = new T.PerspectiveCamera(46,1,.1,30);
        const uniforms = {
          clock:{value:0},turn:{value:0},pixelRatio:{value:1},age:{value:0},
          viewport:{value:new T.Vector2()},cursor:{value:new T.Vector2()},
          origin:{value:new T.Vector2()},repel:{value:0},burst:{value:0},
        };
        let hovering = false;
        let burstStart = -Infinity;
        let spin=0, dragStart=0, dragged=false;
        const isHero = (target:EventTarget|null) => target instanceof Element &&
          target.closest('#hero,.intro') && !target.closest('a,button,input,textarea,select,summary,[role="button"],[contenteditable]');
        const release = () => { hovering = false; x(0); y(0); };
        const track = (e:PointerEvent) => {
          if(!moving || !e.isPrimary) return;
          if(!isHero(e.target)) {
            if(hovering) release();
            return;
          }
          if(e.type==='pointerdown'){dragStart=e.clientX; dragged=false;}
          if(dust && e.buttons===1 && e.type==='pointermove'){
            spin+=(e.clientX-dragStart)*.012; dragStart=e.clientX; dragged=true;
          }
          hovering = true;
          uniforms.cursor.value.set(e.clientX,e.clientY);
          x(e.clientX/innerWidth-.5); y(e.clientY/innerHeight-.5);
        };
        window.addEventListener('pointermove',track,{signal});
        window.addEventListener('pointerdown',track,{signal});
        window.addEventListener('pointerup',e=>{
          if(e.isPrimary && e.pointerType!=='mouse') release();
        },{signal});
        window.addEventListener('pointercancel',release,{signal});
        document.addEventListener('pointerleave',release,{signal});
        window.addEventListener('blur',release,{signal});
        window.addEventListener('scroll',()=>{ if(hovering) release(); },{signal});
        window.addEventListener('click',e=>{
          if(!moving || dragged || e.button!==0 || !isHero(e.target)) return;
          uniforms.origin.value.set(e.clientX,e.clientY);
          burstStart = performance.now();
        },{signal});
        const material = new T.ShaderMaterial(metal ? {vertexShader:metalVertex,fragmentShader:metalFragment,uniforms} :
          {vertexShader,fragmentShader,uniforms,defines:ocean?{OCEAN:1}:dust?{DUST:1}:{},
            transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:false});
        const geometry = metal ? new T.SphereGeometry(1.14,192,128) : new T.BufferGeometry();
        const count = ocean?320*120:28000;
        if(!metal){
          const seeds = new Float32Array(count*3);
          const tau = Math.PI*2;
          for(let i=0;i<count;i++) {
            if(ocean){
              seeds[i*3]=(i%320-160)*.042;
              seeds[i*3+2]=(Math.floor(i/320)-70)*.05;
            }else if(dust){
              const r=Math.random()*2.35;
              seeds[i*3]=r;
              seeds[i*3+1]=(i%3)*tau/3+2.7*r+(Math.random()-.5)*(i%5===0?tau:.6);
              seeds[i*3+2]=(Math.random()-.5)*(.12+.4*Math.exp(-r*3));
            }else{
              seeds[i*3] = Math.random()*tau;
              seeds[i*3+1] = (i%24)*tau/24;
              seeds[i*3+2] = (Math.random()-.5)*(Math.random()<.9 ? .045 : 1.2);
            }
          }
          geometry.setAttribute('position',new T.BufferAttribute(seeds,3));
        }
        const orbit = metal ? new T.Mesh(geometry,material) : new T.Points(geometry,material);
        orbit.frustumCulled = false;
        scene.add(orbit);
        const fit = () => {
          uniforms.viewport.value.set(innerWidth,innerHeight);
          camera.aspect = innerWidth/innerHeight;
          camera.updateProjectionMatrix();
          renderer.setPixelRatio(Math.min(devicePixelRatio,1.4,1600/innerWidth));
          uniforms.pixelRatio.value = renderer.getPixelRatio();
          if(!metal && !ocean) geometry.setDrawRange(0,innerWidth<768 ? 11000 : count);
          renderer.setSize(innerWidth,innerHeight,false);
        };
        let previous = 0;
        const render = (now:number) => {
          if(document.hidden || (pose.zoom>.999 && pose.closing<.001)) return;
          if(moving && previous && now-previous < (innerWidth<768 ? 32 : 15)) return;
          const dt = Math.min(.05,(now-previous)/1000);
          const t = uniforms.clock.value += dt;
          previous = now;
          const force = T.MathUtils.damp(uniforms.repel.value,hovering?1:0,18,dt);
          uniforms.repel.value = force<.001 ? 0 : force;
          const age = Math.max(0,(now-burstStart)/1000);
          uniforms.age.value=Math.min(age,2);
          uniforms.burst.value = age<1.6 ? (1-Math.exp(-12*age))*(1-T.MathUtils.smoothstep(age,.26,1.6)) : 0;
          const {zoom,closing,x,y} = pose;
          const dive = zoom*(1-closing);
          camera.position.z = 4.6 - dive*3.1;
          uniforms.turn.value = dive*3+x;
          const scale = Math.min(1,camera.aspect);
          orbit.position.set((.48+x*.35-closing*1.8)*scale,.34-y*.45,0);
          orbit.scale.setScalar(scale);
          if(ocean){
            orbit.position.set(0,.22,0); orbit.scale.setScalar(1);
            orbit.rotation.set(.36+y*.2,0,.05+x*.1);
          }else if(dust) orbit.rotation.set(.86+y*.7,.25+x*.5,spin+.05*t);
          else orbit.rotation.set(.55+y*.85+closing, .36+x+.3*Math.sin(t*.37), t*.13+dive*1.8);
          renderer.render(scene,camera);
        };
        const resizeScene=()=>{fit(); if(!moving) render(0);};
        resizeScene();
        window.addEventListener('resize',resizeScene,{signal});
        const observer = new IntersectionObserver(entries=>{
          if(entries[0].isIntersecting) renderer.setAnimationLoop(render);
          else renderer.setAnimationLoop(null);
        });
        root.append(canvas);
        if(moving) observer.observe(root);
        canvas.addEventListener('webglcontextlost',()=>canvas.remove(),{signal});
        dispose = () => {
          observer.disconnect(); renderer.setAnimationLoop(null);
          geometry.dispose(); material.dispose(); renderer.dispose(); canvas.remove();
        };
      }).catch(()=>dispose());
      return () => { abort.abort(); resize.disconnect(); dispose(); };
    });
    return ()=>media.revert();
  },{dependencies:[paused,shape],revertOnUpdate:true});
  return <>
    <div className="world" data-shape={shape} aria-hidden="true" ref={host}/>
    <button className="motion" aria-pressed={paused} onClick={()=>setPaused(!paused)}>{paused?'Resume':'Pause'} motion</button>
  </>;
}
