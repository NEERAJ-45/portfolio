'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { projectsData as work, type ProjectData } from '@/data/projects';
import s from './ideas.module.css';

const variants = ['reel','playground','stack'];
const names = ['Infinite Reel','Interactive Playground','Cinematic Stack'];
const title = (p:ProjectData) => p.title.split(' — ')[0];
type Open = (p:ProjectData)=>void;

function ObjectStudy({project:p}:{project:ProjectData}) {
  return <div aria-hidden="true" className={`${s.object} ${s[p.id]}`}>
    {p.id==='revpay' && <><b>RevPay</b><i/><em>••••  0241</em></>}
    {p.id==='docmanager' && <><b>Agreement</b><i/><em>Approved</em></>}
    {p.id==='hustle' && <><b>Neeraj Surnis</b><em>Software engineer</em><i/></>}
    {p.id==='lms' && <><b>SQL</b><em>Chapter 01</em><i/></>}
  </div>;
}

function Reel({open}:{open:Open}) {
  const [index,set] = useState(0);
  const last = useRef(0);
  const start = useRef(0);
  const step = (amount:number)=>set(i=>(i+amount+work.length)%work.length);
  const current = work[index];
  return <section className={s.reel} onWheel={e=>{
    if(e.ctrlKey || Date.now()-last.current<500) return;
    const delta = Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
    if(Math.abs(delta)>10){last.current=Date.now(); step(Math.sign(delta));}
  }} onTouchStart={e=>{start.current=e.touches[0].clientX;}} onTouchEnd={e=>{
    const delta = start.current-e.changedTouches[0].clientX;
    if(Math.abs(delta)>40) step(Math.sign(delta));
  }}>
    <div className={s.track}>
      {work.map((p,i)=>{
        const offset = (i-index+work.length+1)%work.length-1;
        return <button key={p.id} data-place={offset} disabled={offset===2}
          aria-label={offset===0?`Open ${title(p)}`:`Show ${title(p)}`}
          onClick={()=>offset===0?open(p):set(i)}><ObjectStudy project={p}/></button>;
      })}
    </div>
    <div aria-live="polite"><small>{current.num} / 04</small><h2 key={current.id}>{title(current)}</h2></div>
    <div className={s.controls}>
      <button aria-label="Previous project" onClick={()=>step(-1)}>←</button>
      <button onClick={()=>open(current)}>Explore project ↗</button>
      <button aria-label="Next project" onClick={()=>step(1)}>→</button>
    </div>
  </section>;
}

function Playground({open}:{open:Open}) {
  const drag = useRef({x:0,y:0,left:0,top:0,moved:false});
  return <section className={s.play} aria-label="Interactive Playground">
    <div className={s.map} onPointerDown={e=>{
      const el = e.currentTarget;
      drag.current={x:e.clientX,y:e.clientY,left:el.scrollLeft,top:el.scrollTop,moved:false};
    }} onPointerMove={e=>{
      if(e.pointerType!=='mouse'||e.buttons!==1) return;
      const d=drag.current, dx=d.x-e.clientX, dy=d.y-e.clientY;
      if(Math.hypot(dx,dy)<5) return;
      d.moved=true;
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.scrollTo(d.left+dx,d.top+dy);
    }}>
      <div className={s.field}>
        {work.map(p=><button key={p.id} aria-label={`Open ${title(p)}`} onClick={e=>{
          if(!drag.current.moved || !e.detail) open(p);
        }}><ObjectStudy project={p}/><b>{title(p)}</b></button>)}
      </div>
    </div>
    <div className={s.dock}><small>Drag to explore</small>{work.map(p=><button key={p.id} aria-label={`View ${title(p)}`} onClick={()=>open(p)}>{p.num}</button>)}</div>
  </section>;
}

function Stack({open}:{open:Open}) {
  return <section className={s.stack} aria-label="Cinematic Stack" tabIndex={0}>
    {work.map((p,i)=><article key={p.id}>
      <div className={s.sheet}>
        <div><small>{p.num} / 04</small><h2>{title(p)}</h2><p>{p.shortDesc}</p>
          <button onClick={()=>open(p)}>Explore project ↗</button></div>
        <ObjectStudy project={p}/>
        <small>{i===work.length-1?'End of collection':'Scroll for next project ↓'}</small>
      </div>
    </article>)}
  </section>;
}

function Preview() {
  const params=useSearchParams();
  const mode=Math.max(0,variants.indexOf(params.get('__variant')??''));
  const [hidden,hide]=useState(false);
  const [project,setProject]=useState(work[0]);
  const dialog=useRef<HTMLDialogElement>(null);
  const change=(i:number)=>window.history.replaceState(null,'',`?__variant=${variants[i]}`);
  useEffect(()=>{
    function keys(e:KeyboardEvent){
      if(e.defaultPrevented||e.altKey||e.ctrlKey||e.shiftKey||e.metaKey||dialog.current?.open||
        (e.target instanceof HTMLElement && e.target.closest('select,input,textarea,[contenteditable]'))) return;
      if(e.key.toLowerCase()==='h') hide(v=>!v);
      const direction=['ArrowRight','ArrowDown'].includes(e.key)?1:['ArrowLeft','ArrowUp'].includes(e.key)?-1:0;
      if(direction){e.preventDefault();change((mode+direction+3)%3);}
    }
    window.addEventListener('keydown',keys);
    return ()=>window.removeEventListener('keydown',keys);
  },[mode]);
  const Scene=[Reel,Playground,Stack][mode];
  return <main className={s.lab}>
    <div className={s.bar}>
      <Link href="/">NS<span>.</span></Link>
      {!hidden && <><div role="group" aria-label="Project layout" className={s.picker}>
        {names.map((name,i)=><button key={name} aria-pressed={i===mode} onClick={()=>change(i)}>{name}</button>)}
      </div><select aria-label="Project layout" value={mode} onChange={e=>change(+e.target.value)}>
        {names.map((name,i)=><option key={name} value={i}>{name}</option>)}
      </select></>}
      <button onClick={()=>hide(!hidden)} aria-label={hidden?'Show picker':'Hide picker'}>{hidden?'Show':'Hide'} <kbd>H</kbd></button>
    </div>
    <Scene open={p=>{setProject(p);dialog.current?.showModal();}}/>
    <dialog ref={dialog} aria-labelledby="case-title">
      <button onClick={()=>dialog.current?.close()}>Close ×</button>
      <h2 id="case-title">{title(project)}</h2><p>{project.fullDesc}</p>
      <small>{project.tags.join(' / ')}</small><br/><a href={project.repoUrl}>View on GitHub ↗</a>
    </dialog>
  </main>;
}

export default function Ideas(){
  return <Suspense fallback={<p>Loading project previews…</p>}><Preview/></Suspense>;
}
