'use client';

import {Suspense, useEffect, useState, type KeyboardEvent, type PointerEvent} from 'react';
import {useSearchParams} from 'next/navigation';
import s from './record.module.css';

const variants = ['currents', 'kit', 'signal'] as const;
type Variant = typeof variants[number];

const names: Record<Variant, string> = {
  currents: 'Currents',
  kit: 'Field Kit',
  signal: 'Signal Map',
};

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
  {id: '01', when: 'Sep 2023 — May 2026', title: 'B.Tech, Computer Science', place: 'DKTE, Ichalkaranji', stat: '7.86', label: 'CGPA', meter: 78.6},
  {id: '02', when: 'Jun 2020 — May 2023', title: 'Diploma, Computer Engineering', place: 'LESP, Kupwad', stat: '89%', label: 'Final score', meter: 89},
  {id: '03', when: 'Ongoing practice', title: 'LeetCode', place: '121 easy · 184 medium · 30 hard', stat: '335', label: 'solved · 76% acceptance', meter: 76},
];

const bands = [
  {title: 'Interface', note: 'What people touch', categories: ['Languages', 'Frontend']},
  {title: 'Systems', note: 'What keeps it running', categories: ['Backend', 'Data', 'Platform']},
  {title: 'Craft', note: 'How it stays reliable', categories: ['QA & security', 'Practices']},
];
const tools = new Map(skills);

function choose(variant: Variant) {
  const url = new URL(location.href);
  url.searchParams.set('__record', variant);
  history.replaceState(null, '', url);
}

function Arrow() {
  return <svg aria-hidden="true" viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v4a3 3 0 0 0 3 3h7"/><path d="m10 7 3 3-3 3"/></svg>;
}

function RecordPicker({active}: {active: Variant}) {
  const [hidden, hide] = useState(false);
  useEffect(() => {
    const keys = (e: globalThis.KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.shiftKey || e.metaKey ||
        (e.target instanceof Element && e.target.closest('input,textarea,select,[contenteditable]'))) return;
      if (e.key.toLowerCase() === 'h') hide(value => !value);
    };
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  }, []);
  const step = (e: KeyboardEvent<HTMLElement>) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.shiftKey || e.metaKey) return;
    const delta = ['ArrowRight', 'ArrowDown'].includes(e.key) ? 1 : ['ArrowLeft', 'ArrowUp'].includes(e.key) ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    e.stopPropagation();
    choose(variants[(variants.indexOf(active) + delta + variants.length) % variants.length]);
  };
  return <nav className={s.picker} aria-label="Record layout" data-record-picker onKeyDown={step}>
    {!hidden && <>
      <div className={s.pickerGroup} role="group" aria-labelledby="record-label">
        <span className={s.pickerHeading} id="record-label"><Arrow/>Record layout</span>
        {variants.map(variant=><button key={variant} type="button" aria-pressed={active===variant} onClick={()=>choose(variant)}>{names[variant]}</button>)}
      </div>
      <select className={s.pickerSelect} aria-label="Record layout" value={active} onChange={e=>choose(e.target.value as Variant)}>
        <optgroup label="Record layout">{variants.map(variant=><option key={variant} value={variant}>{names[variant]}</option>)}</optgroup>
      </select>
    </>}
    <button className={s.pickerToggle} type="button" aria-label={hidden ? 'Show layout picker' : 'Hide layout picker'} onClick={()=>hide(!hidden)}>{hidden ? 'Show' : 'Hide'} · H</button>
  </nav>;
}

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
    <section id="background" className={`${s.section} ${s.currentsEducation}`}>
      <Head id="05" label="Foundation" title="Education" copy="Two degrees and a continuing practice of solving problems under constraints."/>
      <div className={s.eduLayout}>
        <div className={s.coreLine} aria-hidden="true"><i/></div>
        <ol className={s.eduList}>
          {education.map(item=><li className={s.eduItem} key={item.id}>
            <small className={s.eduDate}>{item.when}</small>
            <div className={s.eduCopy}><h3>{item.title}</h3><p>{item.place}</p></div>
            <div className={s.eduStat}><strong>{item.stat}</strong><small>{item.label}</small></div>
          </li>)}
        </ol>
      </div>
    </section>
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

function FieldKit() {
  return <div className={s.kit}>
    <section id="background" className={`${s.section} ${s.kitSection}`}>
      <Head id="05" label="Field record" title="Education" copy="A working log from 2020 to now: formal study, a diploma, and the problem practice that connects them."/>
      <ol className={s.logs}>
        {education.map(item=><li className={s.log} key={item.id}>
          <div className={s.logHead}><small>LOG {item.id}</small><small>{item.when}</small></div>
          <div><h3>{item.title}</h3><p>{item.place}</p></div>
          <div className={s.logGrade}><strong>{item.stat}</strong><small>{item.label}</small></div>
        </li>)}
      </ol>
    </section>
    <section id="skills" className={`${s.section} ${s.kitSection} ${s.kitTools}`}>
      <Head id="06" label="The kit" title="Full toolbox" copy="Everything I reach for, packed into seven compartments and kept within arm’s reach."/>
      <div className={s.pouches}>
        {skills.map(([name, list], index)=><article className={s.pouch} key={name}>
          <div className={s.pouchHead}><small>{String(index+1).padStart(2, '0')}</small><h3>{name}</h3></div>
          <ul>{list.map(tool=><li key={tool}>{tool}</li>)}</ul>
        </article>)}
      </div>
    </section>
  </div>;
}

function SignalMap() {
  return <div className={s.signal}>
    <section id="background" className={`${s.section} ${s.signalSection}`}>
      <Head id="05" label="Calibration log" title="Education" copy="Three channels of evidence: two formal qualifications and a measured record of problem solving."/>
      <div className={s.channels}>
        {education.map(item=><article className={s.channel} key={item.id}>
          <small className={s.channelId}>CH {item.id}</small>
          <div className={s.channelBody}>
            <small>{item.when}</small>
            <h3>{item.title}</h3>
            <p>{item.place}</p>
            <div className={s.meter} aria-hidden="true"><i style={{width: `${item.meter}%`}}/></div>
          </div>
          <div className={s.channelStat}><strong>{item.stat}</strong><small>{item.label}</small></div>
        </article>)}
      </div>
    </section>
    <section id="skills" className={`${s.section} ${s.signalSection} ${s.signalTools}`}>
      <Head id="06" label="Skill bus" title="Full toolbox" copy="The complete register, kept flat and readable: domain, channel, and the tools connected to it."/>
      <div className={s.tableWrap}>
        <table className={s.bus}>
          <caption className={s.srOnly}>Full toolbox</caption>
          <thead><tr><th scope="col">CH</th><th scope="col">Domain</th><th scope="col">Tools</th></tr></thead>
          <tbody>
            {skills.map(([name, list], index)=><tr key={name}>
              <td>{String(index+1).padStart(2, '0')}</td>
              <th scope="row">{name}</th>
              <td>{list.join(' · ')}</td>
            </tr>)}
          </tbody>
        </table>
      </div>
    </section>
  </div>;
}

function Preview() {
  const requested = useSearchParams().get('__record');
  const active: Variant = variants.includes(requested as Variant) ? requested as Variant : 'currents';
  return <>
    <RecordPicker active={active}/>
    {active === 'currents' ? <Currents/> : active === 'kit' ? <FieldKit/> : <SignalMap/>}
  </>;
}

export default function Record() {
  return <div className={s.record}>
    <Suspense fallback={<><RecordPicker active="currents"/><Currents/></>}><Preview/></Suspense>
  </div>;
}
