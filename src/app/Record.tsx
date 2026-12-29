'use client';

import {useRef, type PointerEvent} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';
import s from './record.module.css';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const skills: [string, string[]][] = [
  ['Languages', ['Java', 'TypeScript', 'JavaScript', 'Python', 'C#', 'SQL', 'PL/SQL']],
  ['Backend', ['Spring Boot', 'Spring Data JPA', 'Hibernate', 'ASP.NET', 'FastAPI', 'REST', 'OpenAPI', 'Kafka', 'JWT', 'RBAC']],
  ['Frontend', ['React', 'Next.js', 'React Native']],
  ['Data', ['PostgreSQL', 'Oracle', 'MongoDB', 'Redis']],
  ['Platform', ['Docker', 'Azure DevOps CI/CD']],
  ['QA & security', ['JUnit 5', 'Mockito', 'Jest', 'Postman', 'code review', 'certificate-based authentication']],
  ['Practices', ['Production support', 'root-cause analysis', 'Agile/Scrum', 'Git', 'Jira']],
];

const education = [
  {start:2020, end:2023, when:'Jun 2020 — May 2023', title:'Diploma, Computer Engineering', place:'LESP, Kupwad', stat:'89%', label:'Final score'},
  {start:2023, end:2026, when:'Sep 2023 — May 2026', title:'B.Tech, Computer Science', place:'DKTE, Ichalkaranji', stat:'7.86', label:'CGPA'},
];

const levels = [
  {name:'Easy', count:121, color:'#66efcd', inner:64, outer:112},
  {name:'Medium', count:184, color:'#ffcc74', inner:116, outer:180},
  {name:'Hard', count:30, color:'#ff839e', inner:20, outer:60},
];
const solved = levels.reduce((sum, level)=>sum + level.count, 0);

function Education() {
  const root = useRef<HTMLElement>(null);
  useGSAP(()=>{
    const section = root.current!;
    const pause = document.querySelector('.motion');
    const media = gsap.matchMedia();
    const sync = () => {
      media.revert();
      if (pause?.getAttribute('aria-pressed') === 'true') return;
      media.add('(prefers-reduced-motion: no-preference)', ()=>{
        const restore: (()=>void)[] = [];
        const stage = section.querySelector('canvas')!;
        const flight = {chapter:0};
        gsap.to(flight,{chapter:3,ease:'none',scrollTrigger:{trigger:stage.parentElement!,start:'top center',end:'bottom center',scrub:.25}});
        const controller = new AbortController();
        const nearby = new IntersectionObserver(([entry])=>{
          if (!entry.isIntersecting) return;
          nearby.disconnect();
          import('./educationScene').then(({startScene})=>{
            if (!controller.signal.aborted) startScene(stage,flight,levels,controller.signal);
          }).catch(()=>controller.abort());
        },{rootMargin:'600px'});
        nearby.observe(stage);
        section.querySelectorAll('article').forEach(trigger=>{
          const tl = gsap.timeline({scrollTrigger:{trigger,start:'top 96%',end:'top 60%',scrub:.35}});
          tl.from(trigger.querySelector('h3')!, {rotationX:-65,transformPerspective:800,y:32,opacity:.2},0);
          trigger.querySelectorAll<HTMLElement>('[data-from]').forEach(el=>{
            const final = el.textContent!;
            const counter = {value:Number(el.dataset.from)};
            tl.to(counter,{value:parseFloat(final),onUpdate:()=>{
              el.textContent = counter.value.toFixed(final.includes('.')?2:0)+(final.endsWith('%')?'%':'');
            }},0);
            restore.push(()=>{el.textContent=final;});
          });
          const year = trigger.querySelector('[data-year]');
          if (year) tl.from(year,{yPercent:75,rotationX:65},0);
        });
        return ()=>{
          nearby.disconnect();
          controller.abort();
          restore.forEach(reset=>reset());
        };
      });
    };
    sync();
    const observer = new MutationObserver(sync);
    if (pause) observer.observe(pause,{attributeFilter:['aria-pressed']});
    return ()=>{observer.disconnect(); media.revert();};
  },{scope:root});

  return <section id="background" ref={root} className={`${s.section} ${s.education}`}>
    <div className={s.eduLayout}>
      <canvas aria-hidden="true" className={s.stage}/>
      <div className={s.chapters}>
        {education.map(item=><article className={s.eduItem} key={item.end}>
          {item===education[0] && <h2>Education<span>.</span></h2>}
          <div className={s.year} aria-hidden="true"><div data-year data-from={item.start}>{item.end}</div></div>
          <div className={s.eduCopy}><small className={s.eduDate}>{item.when}</small><h3>{item.title}</h3><p>{item.place}</p></div>
          <div className={s.eduStat} aria-label={`${item.stat} ${item.label}`} role="group"><strong aria-hidden="true" data-from="0">{item.stat}</strong><small>{item.label}</small></div>
        </article>)}
        <article className={s.practice}>
          <div><small className={s.eduDate}>Ongoing practice</small><h3>LeetCode</h3>
            <p><strong data-from="0" aria-hidden="true">{solved}</strong><span className={s.sr}>{solved}</span> solved · 76% acceptance</p>
            <div className={s.legend}>{levels.map(level=><small key={level.name} style={{color:level.color}}>{level.name} {level.count}</small>)}</div>
          </div>
          <div className={s.sky}><svg aria-hidden="true" viewBox="0 0 400 400">
            {levels.map(({name,count,color,inner,outer})=><g key={name} data-level={name} fill={color}>
              {Array.from({length:count},(_,i)=>{
                const angle = i*2.39996;
                const radius = Math.sqrt(inner**2+(outer**2-inner**2)*(i+1)/count);
                return <circle key={i} cx={(200+radius*Math.cos(angle)).toFixed(2)} cy={(200+radius*Math.sin(angle)).toFixed(2)} r={i%7===0?3.6:2} opacity={.55+(i%6)*.09}/>;
              })}
            </g>)}
          </svg></div>
        </article>
      </div>
    </div>
  </section>;
}

const bands = [
  {title: 'Interface', note: 'What people touch', categories: ['Languages', 'Frontend']},
  {title: 'Systems', note: 'What keeps it running', categories: ['Backend', 'Data', 'Platform']},
  {title: 'Craft', note: 'How it stays reliable', categories: ['QA & security', 'Practices']},
];
const tools = new Map(skills);

function Head({id, label, title, copy}: {id: string, label: string, title: string, copy: string}) {
  return <div className={s.head}>
    <small>{id} / {label}</small>
    <h2>{title}<span>.</span></h2>
    <p>{copy}</p>
  </div>;
}

function Currents() {
  const scan = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX-box.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY-box.top}px`);
  };
  const reset = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.removeProperty('--mx');
    e.currentTarget.style.removeProperty('--my');
  };
  return <div className={s.currents}>
    <Education/>
    <section id="skills" className={`${s.section} ${s.currentsTools}`}>
      <Head id="06" label="Toolkit" title="Full toolbox" copy="Seven groups, arranged from the interface down to the systems and craft that keep production steady."/>
      <div className={s.bands} onPointerMove={scan} onPointerLeave={reset}>
        {bands.map((band, index)=><article className={s.band} key={band.title}>
          <div className={s.bandHead}><small>0{index+1}</small><div><h3>{band.title}</h3><span>{band.note}</span></div></div>
          <div className={s.categories}>
            {band.categories.map(name=>{
              const list = tools.get(name) ?? [];
              return <div className={s.category} key={name}>
                <h4>{name}</h4>
                <ul className={s.chips}>{list.map(tool=><li key={tool}>{tool}</li>)}</ul>
              </div>;
            })}
          </div>
        </article>)}
      </div>
    </section>
  </div>;
}

export default function Record() {
  return <div className={s.record}><Currents/></div>;
}
