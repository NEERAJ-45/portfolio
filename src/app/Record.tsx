'use client';

import {useRef, useState} from 'react';
import {FaJava, FaDatabase, FaCode, FaServer, FaShieldAlt, FaKey, FaSearch, FaSyncAlt, FaCertificate, FaHeadset, FaCloud, FaCheckDouble} from 'react-icons/fa';
import {TbBrandCSharp} from 'react-icons/tb';
import {SiTypescript, SiJavascript, SiPython, SiSpringboot, SiSpring, SiHibernate, SiDotnet, SiFastapi, SiOpenapiinitiative, SiApachekafka, SiJsonwebtokens, SiReact, SiNextdotjs, SiPostgresql, SiMongodb, SiRedis, SiDocker, SiJunit5, SiJest, SiPostman, SiGit, SiJira} from 'react-icons/si';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';
import s from './record.module.css';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const skills = [
  ['Languages', {Java:FaJava, TypeScript:SiTypescript, JavaScript:SiJavascript, Python:SiPython, 'C#':TbBrandCSharp, SQL:FaDatabase, 'PL/SQL':FaCode}],
  ['Backend', {'Spring Boot':SiSpringboot, 'Spring Data JPA':SiSpring, Hibernate:SiHibernate, 'ASP.NET':SiDotnet, FastAPI:SiFastapi, REST:FaServer, OpenAPI:SiOpenapiinitiative, Kafka:SiApachekafka, JWT:SiJsonwebtokens, RBAC:FaKey}],
  ['Frontend', {React:SiReact, 'Next.js':SiNextdotjs, 'React Native':SiReact}],
  ['Data', {PostgreSQL:SiPostgresql, Oracle:FaDatabase, MongoDB:SiMongodb, Redis:SiRedis}],
  ['Platform', {Docker:SiDocker, 'Azure DevOps CI/CD':FaCloud}],
  ['QA & security', {'JUnit 5':SiJunit5, Mockito:FaCheckDouble, Jest:SiJest, Postman:SiPostman, 'code review':FaShieldAlt, 'certificate-based authentication':FaCertificate}],
  ['Practices', {'Production support':FaHeadset, 'root-cause analysis':FaSearch, 'Agile/Scrum':FaSyncAlt, Git:SiGit, Jira:SiJira}],
] as const;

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

function Toolbox() {
  const board = useRef<HTMLDivElement>(null);
  const [selected, select] = useState('');
  useGSAP(()=>{
    const root = board.current!;
    const cpu = root.querySelector<HTMLElement>(`.${s.cpu}`)!;
    const modules = root.querySelectorAll('article');
    // Route from actual module edges so wrapping labels cannot detach a trace.
    const layout = new ResizeObserver(()=>{
      const x = cpu.offsetLeft + cpu.offsetWidth/2, y = cpu.offsetTop + cpu.offsetHeight/2;
      modules.forEach((item,i)=>{
        const mobile = cpu.offsetTop < modules[0].offsetTop && cpu.offsetLeft < modules[0].offsetLeft;
        const left = item.offsetLeft + item.offsetWidth/2 < x;
        const start = item.offsetLeft + (left ? item.offsetWidth : 0);
        const top = item.offsetTop + item.offsetHeight/2;
        const lane = mobile ? 10+i*4 : x + (left ? -1 : 1)*(8+i*4);
        const bend = Math.min(24, Math.abs(start-lane)/2, Math.abs(top-y));
        const d = `M${start} ${top} H${lane+(left?-bend:bend)} L${lane} ${top+Math.sign(y-top)*bend} V${y} H${x}`;
        item.querySelectorAll('svg[data-route] path').forEach(path=>path.setAttribute('d',d));
      });
    });
    layout.observe(root);
    modules.forEach(item=>layout.observe(item));
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)',()=>{
      modules.forEach(trigger=>gsap.from(trigger,{'--power':0, ease:'none',
        scrollTrigger:{trigger,start:'top 98%',end:'top 72%',scrub:true}}));
    });
    return ()=>{layout.disconnect(); media.revert();};
  },{scope:board});

  return <section id="skills" className={s.section} aria-labelledby="toolbox-title">
    <div className={s.head}>
      <small>06 / Engineering</small>
      <h2 id="toolbox-title">Toolbox<span>.</span></h2>
      <p>Select a chip to light its path to the processor.</p>
    </div>
    <div className={s.board} ref={board}>
      <div className={s.cpu} aria-hidden="true"><b>NS</b></div>
      {skills.map(([name,tools],i)=><article key={name} className={s.module}>
        <svg data-route="" aria-hidden="true" className={s.route}>
          <path transform="translate(-4 -4)"/><path transform="translate(4 4)"/>
          <path/><path pathLength="100"/>
        </svg>
        <h3><small>0{i+1}</small>{name}</h3>
        <div className={s.chips}>
          {Object.entries(tools).map(([tool,Icon])=><button key={tool} type="button"
            aria-pressed={selected===tool} onClick={()=>select(selected===tool?'':tool)}>
            <Icon aria-hidden="true"/>{tool}
          </button>)}
        </div>
      </article>)}
    </div>
  </section>;
}

export default function Record() {
  return <div className={s.record}><div className={s.currents}><Education/><Toolbox/></div></div>;
}
