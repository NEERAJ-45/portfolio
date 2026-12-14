'use client';

import {useRef, useState, type ReactNode} from 'react';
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

// Twist a closed loop of brushed metal around a moving central axis.
const vertexShader = `
  uniform float clock;
  uniform float turn;
  varying vec3 eye;
  varying vec2 st;
  void main(){
    st = uv;
    float a = uv.x * 6.283185;
    float b = uv.y * 6.283185;
    float twist = a * 2.0 + clock * 0.42 + turn;
    vec2 section = vec2(.56*cos(b), .14*sin(b));
    section = mat2(cos(twist),sin(twist),-sin(twist),cos(twist))*section;
    float r = 1.24 + section.x + .28*sin(3.*a-clock*.4);
    vec3 p = vec3(r*cos(a),r*sin(a),section.y+.74*sin(2.*a+clock*.38));
    vec4 v = modelViewMatrix * vec4(p,1.);
    eye = v.xyz;
    gl_Position = projectionMatrix*v;
  }`;

const fragmentShader = `
  varying vec3 eye;
  varying vec2 st;
  uniform float clock;
  void main(){
    vec3 n = normalize(cross(dFdx(eye), dFdy(eye)));
    vec3 ray = reflect(normalize(eye),n);
    float grooves = sin(st.y*628.3185);
    float strip = ray.y+.24*ray.x+.04*grooves;
    float soft = exp(-6.*abs(strip-.35));
    float hard = smoothstep(.55,.58,-strip)*(1.-smoothstep(.62,.9,-strip));
    float rim = pow(1.-abs(dot(n,normalize(eye))),3.);
    vec3 metal = vec3(.075,.085,.09) + vec3(.86,.92,1.)*(soft+hard+.66*rim+.04*grooves);
    float pulse = pow(.5+.5*cos(6.283185*st.x-clock*1.7),12.);
    float vein = 1.-smoothstep(.012,.016,abs(st.y-.25));
    metal += vec3(.447,.678,1.)*(vein*(.6+pulse)+pulse*.36+max(0.,ray.x)*rim*.52);
    gl_FragColor = vec4(metal,1.);
  }`;

export default function Sculpture() {
  const host = useRef<HTMLDivElement>(null);
  const [paused,setPaused] = useState(false);
  useGSAP(() => {
    if (paused) return;
    const root = host.current!;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const abort = new AbortController();
      const {signal} = abort;
      const pose = {x:0,y:0,zoom:0,closing:0};
      const opening = {trigger:'.intro',start:'top top',end:'bottom top',scrub:.4};
      gsap.to(pose,{zoom:1,ease:'none',scrollTrigger:opening});
      gsap.to('h1',{xPercent:-32,ease:'none',scrollTrigger:opening});
      gsap.to(pose,{closing:1,ease:'none',scrollTrigger:{trigger:'#contact',start:'top bottom',end:'center center',scrub:.5}});
      const resize = new ResizeObserver(()=>ScrollTrigger.refresh());
      resize.observe(document.querySelector('main')!);
      const x = gsap.quickTo(pose,'x',{duration:.7});
      const y = gsap.quickTo(pose,'y',{duration:.7});
      window.addEventListener('pointermove',e=>{
        x(e.clientX/innerWidth-.5); y(e.clientY/innerHeight-.5);
      },{signal});
      document.querySelectorAll<HTMLElement>('.action').forEach(button=>{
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
        const context = canvas.getContext('webgl2',{alpha:true,antialias:true});
        if(!context) return;
        const renderer = new T.WebGLRenderer({canvas,context,alpha:true});
        const scene = new T.Scene();
        const camera = new T.PerspectiveCamera(46,1,.1,30);
        const uniforms = {clock:{value:0},turn:{value:0}};
        const material = new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,side:T.DoubleSide});
        const geometry = new T.PlaneGeometry(1,1,300,80);
        const band = new T.Mesh(geometry,material);
        band.frustumCulled = false;
        scene.add(band);
        const fit = () => {
          camera.aspect = innerWidth/innerHeight;
          camera.updateProjectionMatrix();
          renderer.setPixelRatio(Math.min(devicePixelRatio,1.4,1600/innerWidth));
          renderer.setSize(innerWidth,innerHeight,false);
        };
        fit();
        window.addEventListener('resize',fit,{signal});
        let previous = 0;
        const render = (now:number) => {
          if(document.hidden || (pose.zoom>.999 && pose.closing<.001)) return;
          if(now-previous < (innerWidth<768 ? 32 : 15)) return;
          const t = uniforms.clock.value += Math.min(.05,(now-previous)/1000);
          previous = now;
          const {zoom,closing,x,y} = pose;
          const dive = zoom*(1-closing);
          camera.position.z = 4.6 - dive*3.1;
          uniforms.turn.value = dive*3+x;
          band.position.set(.35+x*.35-closing*1.8,.24-y*.45,0);
          band.scale.setScalar(Math.min(1,camera.aspect+.17));
          band.rotation.set(.7+y*.85+closing, .36+x+.3*Math.sin(t*.37), t*.13+dive*1.8);
          renderer.render(scene,camera);
        };
        const observer = new IntersectionObserver(entries=>{
          if(entries[0].isIntersecting) renderer.setAnimationLoop(render);
          else renderer.setAnimationLoop(null);
        });
        root.append(canvas);
        observer.observe(root);
        canvas.addEventListener('webglcontextlost',()=>canvas.remove(),{signal});
        dispose = () => {
          observer.disconnect(); renderer.setAnimationLoop(null);
          geometry.dispose(); material.dispose(); renderer.dispose(); canvas.remove();
        };
      }).catch(()=>dispose());
      return () => { abort.abort(); resize.disconnect(); dispose(); };
    });
    return ()=>media.revert();
  },{dependencies:[paused],revertOnUpdate:true});
  return <>
    <div className="world" aria-hidden="true" ref={host}/>
    <button className="motion" aria-pressed={paused} onClick={()=>setPaused(!paused)}>{paused?'Resume':'Pause'} motion</button>
  </>;
}
