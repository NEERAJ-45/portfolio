'use client';

import {useRef} from 'react';
import {FaJava, FaDatabase, FaCode, FaServer, FaShieldAlt, FaKey, FaSearch, FaSyncAlt, FaCertificate, FaHeadset, FaCloud, FaCheckDouble} from 'react-icons/fa';
import {TbBrandCSharp} from 'react-icons/tb';
import {SiTypescript, SiJavascript, SiPython, SiSpringboot, SiSpring, SiHibernate, SiDotnet, SiFastapi, SiOpenapiinitiative, SiApachekafka, SiJsonwebtokens, SiReact, SiNextdotjs, SiPostgresql, SiMongodb, SiRedis, SiDocker, SiJunit5, SiJest, SiPostman, SiGit, SiJira} from 'react-icons/si';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';
import s from './record.module.css';
import {wirePoints} from './toolboxWire';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const skills = [
  ['Frontend', 'space', {React:SiReact, 'Next.js':SiNextdotjs, 'React Native':SiReact}],
  ['Data & Platform', 'time', {PostgreSQL:SiPostgresql, Oracle:FaDatabase, MongoDB:SiMongodb, Redis:SiRedis, Docker:SiDocker, 'Azure DevOps CI/CD':FaCloud}],
  ['Backend', 'power', {'Spring Boot':SiSpringboot, 'Spring Data JPA':SiSpring, Hibernate:SiHibernate, 'ASP.NET':SiDotnet, FastAPI:SiFastapi, REST:FaServer, OpenAPI:SiOpenapiinitiative, Kafka:SiApachekafka, JWT:SiJsonwebtokens, RBAC:FaKey}],
  ['QA & Security', 'reality', {'JUnit 5':SiJunit5, Mockito:FaCheckDouble, Jest:SiJest, Postman:SiPostman, 'code review':FaShieldAlt, 'certificate-based authentication':FaCertificate}],
  ['Languages', 'mind', {Java:FaJava, TypeScript:SiTypescript, JavaScript:SiJavascript, Python:SiPython, 'C#':TbBrandCSharp, SQL:FaDatabase, 'PL/SQL':FaCode}],
  ['Engineering Practices', 'soul', {'Production support':FaHeadset, 'root-cause analysis':FaSearch, 'Agile/Scrum':FaSyncAlt, Git:SiGit, Jira:SiJira}],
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

function Armor() {
  return <svg className={s.armor} viewBox="0 -116 240 396" aria-hidden="true">
    <defs>
      <linearGradient id="ns-alloy" x2=".35" y2="1">
        <stop stopColor="#e2f3ff"/><stop offset=".2" stopColor="#607993"/>
        <stop offset=".48" stopColor="#192f49"/><stop offset=".8" stopColor="#49617b"/><stop offset="1" stopColor="#101e32"/>
      </linearGradient>
      <radialGradient id="ns-core"><stop stopColor="#fff"/><stop offset=".7" stopColor="#94eeff"/><stop offset="1" stopColor="#2192d8"/></radialGradient>
    </defs>
    <path fill="#101e32" stroke="#627e98" d="M90 -8H150L157 25 120 62 83 25Z"/>
    <path fill="#9d1836" stroke="#ff5866" d="M110 -68L100 -103Q120 -115 140 -103L130 -68Z"/>
    <path fill="#ff4655" d="M117 -71L112 -106 122 -109 121 -71Z"/>
    <path fill="#050e19" stroke="#8fa9c4" d="M74 -29Q74 -78 120 -81Q166 -78 166 -29L155 14 120 38 85 14Z"/>
    {[1,-1].map(side=><g key={side} transform={`translate(120 0) scale(${side} 1)`} fill="url(#ns-alloy)" stroke="#96aec3" strokeLinejoin="round">
      <path d="M0 -83Q40 -81 46 -41L42 -33 0 -21Z"/>
      <path d="M46 -30L39 10 10 32 13 -9 36 -18Z"/>
      <path d="M42 -32L17 -56 6 -78 0 -83 0 -30Z" fill="#172b42"/>
      <path d="M19 14L34 2M19 7L35 -5" stroke="#071321" strokeWidth="3"/>
    </g>)}
    <path className={s.visor} d="M81 -29L120 -19 159 -29 152 -20 124 -11 120 23 116 -11 88 -20Z"/>
    <path fill="#081321" stroke="#7793ac" d="M62 19L120 54 178 19 234 58 186 163 169 242 120 273 71 242 54 163 6 58Z"/>
    {[1,-1].map(side=><g key={side} transform={`translate(120 0) scale(${side} 1)`} fill="url(#ns-alloy)" stroke="#8fa9c4" strokeLinejoin="round">
      <path d="M0 58L46 13 92 27 115 61 91 80 59 48 0 79Z"/>
      <path d="M4 87L59 55 96 89 77 134 35 146 4 108Z"/>
      <path d="M35 154L76 143 63 181 8 212 5 176Z"/>
      <path d="M5 220L59 190 47 236 5 261Z"/>
      <path d="M10 69L58 40 81 56M20 226L43 214" fill="none" stroke="#c2f3ff" strokeWidth="3"/>
    </g>)}
    <circle cx="120" cy="134" r="39" fill="#081525" stroke="url(#ns-alloy)" strokeWidth="6"/>
    <circle cx="120" cy="134" r="32" fill="none" stroke="#94eeff" strokeDasharray="12 5"/>
    <circle cx="120" cy="134" r="27" fill="url(#ns-core)"/>
    <text x="120" y="142" fontSize="24" fontWeight="800" textAnchor="middle" fill="#0b2441">NS</text>
    {skills.map(([,stone],i)=><g key={stone} data-stone={stone}
      transform={`translate(${120+(i%2?1:-1)*[50,64,37][Math.floor(i/2)]} ${[78,134,196][Math.floor(i/2)]})`}>
      <circle r="17" fill="#05101d" stroke="#9cb6c9" strokeWidth="2"/>
      <path d="M0 -13L11 -6 11 6 0 13 -11 6 -11 -6Z" fill="var(--energy)"/>
      <path d="M-11 -6L0 -13 5 -4 -4 4Z" fill="white" opacity=".58"/>
      <path d="M0 13L11 6 11 -6 -4 4Z" opacity=".3"/>
    </g>)}
  </svg>;
}

function sendPulse(button: HTMLButtonElement) {
  const color = getComputedStyle(button).getPropertyValue('--energy').trim();
  const glow = [{boxShadow:`0 0 22px ${color}, inset 0 0 10px ${color}`, borderColor:color}, {}];
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.querySelector('.motion[aria-pressed=true]')) {
    button.animate(glow, 180);
    return;
  }
  const trace = button.closest('article')?.querySelector<SVGPathElement>('svg[data-route] path:last-child');
  const route = trace?.ownerSVGElement;
  if (!trace || !route || !trace.hasAttribute('d')) return;
  const stone = button.closest('article')?.dataset.stone;
  const gem = route.closest(`.${s.board}`)?.querySelector(`.${s.armor} [data-stone="${stone}"]`);
  button.animate(glow, 180);
  const pulse = trace.cloneNode(false) as SVGPathElement;
  pulse.classList.add(s.pulse);
  trace.before(pulse);
  const travel = pulse.animate({strokeDashoffset: ['12', '-100']}, 700);
  travel.oncancel = () => pulse.remove();
  travel.onfinish = () => {
    pulse.remove();
    if (!document.querySelector('.motion[aria-pressed=true]')) {
      const glowDuration = 1500;
      gem?.animate([{filter:`brightness(2) drop-shadow(0 0 10px ${color})`},{filter:'none'}], glowDuration);
      gem?.ownerDocument.querySelector(`.${s.visor}`)?.animate([{color},{}], glowDuration);
    }
  };
}

function Toolbox() {
  const board = useRef<HTMLDivElement>(null);
  useGSAP(()=>{
    const root = board.current!;
    const armor = root.querySelector<SVGSVGElement>(`.${s.armor}`)!;
    const gems = armor.querySelectorAll('[data-stone]');
    const modules = root.querySelectorAll('article');
    // Route from actual module edges so wrapping labels cannot detach a trace.
    const layout = new ResizeObserver(()=>{
      const origin = root.querySelector('svg[data-route]')!.getBoundingClientRect();
      const plate = armor.getBoundingClientRect();
      const mobile = plate.bottom <= modules[0].getBoundingClientRect().top;
      modules.forEach((item,i)=>{
        const gem = gems[i].getBoundingClientRect();
        const x = gem.left + gem.width/2 - origin.left, y = gem.top + gem.height/2 - origin.top;
        const box = item.getBoundingClientRect();
        const points = wirePoints(i,mobile,{
          left:box.left-origin.left, right:box.right-origin.left, y:box.top+box.height/2-origin.top,
        },x,y);
        const d = `M${points.join(' L')}`;
        item.querySelectorAll(`svg[data-route] path:not(.${s.pulse})`).forEach(path=>path.setAttribute('d',d));
      });
    });
    layout.observe(root);
    layout.observe(armor);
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
      <p>Tap a chip to send a pulse to its matching stone.</p>
    </div>
    <div className={s.board} ref={board}>
      <Armor/>
      {skills.map(([name,stone,tools],i)=><article key={name} data-stone={stone} className={s.module}>
        <svg data-route="" aria-hidden="true" className={s.route}>
          <path/><path pathLength="100"/>
        </svg>
        <h3><small>0{i+1}</small>{name}</h3>
        <div className={s.chips}>
          {Object.entries(tools).map(([tool,Icon])=><button key={tool} type="button"
            onClick={event=>sendPulse(event.currentTarget)}>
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
