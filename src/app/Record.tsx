'use client';

import type {PointerEvent} from 'react';
import s from './record.module.css';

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
  {id: '01', when: 'Sep 2023 — May 2026', title: 'B.Tech, Computer Science', place: 'DKTE, Ichalkaranji', stat: '7.86', label: 'CGPA'},
  {id: '02', when: 'Jun 2020 — May 2023', title: 'Diploma, Computer Engineering', place: 'LESP, Kupwad', stat: '89%', label: 'Final score'},
  {id: '03', when: 'Ongoing practice', title: 'LeetCode', place: '121 easy · 184 medium · 30 hard', stat: '335', label: 'solved · 76% acceptance'},
];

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

export default function Record() {
  return <div className={s.record}><Currents/></div>;
}
