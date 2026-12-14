import {projectsData} from '@/data/projects';
import Sculpture, {Stack} from './Sculpture';
import ContactForm from './ContactForm';

const jobs = [
  ['Dec 2025 – Present', 'Maximus Infoware', 'Software Engineer', 'I build Spring Boot services, validate transactions with Kafka and tune Oracle queries.'],
  ['Ongoing', 'Freelance', 'Software Consultant', 'I integrate payment providers and deploy containerized services on AWS.'],
  ['Nov 2024 – Feb 2025', 'Sainisoft Infotech', 'Software Developer Intern', 'I worked on course workflows for 5,000+ users and cut state loading time by 40%.'],
  ['May – Aug 2024', 'Tiyara Innovations LLP', 'Full Stack Intern', 'I built booking checks and REST endpoints and secured user sessions with JWT.'],
];

const demos: Record<string,string[]> = {
  revpay:['Payment received','₹2,400','Retry payment','Duplicate blocked','One charge recorded'],
  docmanager:['Service agreement','In review','Approve document','Approved','Ready to archive'],
  hustle:['Backend engineer','Java / AWS','Preview résumé','Relevant experience','Spring Boot services and Kafka pipelines at Maximus Infoware'],
  lms:['Database design','3 / 4','Complete lesson','Course complete','4 / 4 lessons'],
};

export default function Home() {
  return <>
    <Sculpture/>
    <header id="hero"><a href="#hero" aria-label="Neeraj Surnis home">NS<span>.</span></a>
      <nav><a href="#projects">Projects</a><a href="#journey">Experience</a><a href="#contact">Contact ↗</a></nav>
    </header>
    <main>
      <div className="intro">
        <p>Software engineer<br/>Backend & cloud</p>
        <h1><b>Neeraj</b> <b>Surnis<span>.</span></b></h1>
        <div className="row"><p>I build payment systems and event-driven services at Maximus Infoware.</p>
          <a className="action" href="#projects">View projects <span aria-hidden="true">↓</span></a>
        </div>
      </div>
      <section id="projects">
        <h2>Selected work<span>.</span></h2>
        <Stack items={projectsData.map(project=>{
          const [label,value,action,result,detail] = demos[project.id];
          return {id: project.id, num: project.num, title: project.title.split(' — ')[0], preview: <>
            <div className="stage">
              <figure>
                <figcaption>{label} <small>Demo</small></figcaption>
                <strong>{value}</strong>
                <details><summary role="button"><span>{action}</span><span>Reset demo</span></summary>
                  <div><b>{result}</b><br/>{detail}</div>
                </details>
              </figure>
            </div>
            <div><small>Project / {project.num}</small>
              <p>{project.shortDesc}</p><small>{project.tags.join(' · ')}</small>
              <details><summary>Engineering notes</summary><ul>{project.features.map(feature=><li key={feature}>{feature}</li>)}</ul></details>
              <a href={project.repoUrl} aria-label={`View ${project.title} on GitHub`}>GitHub ↗</a>
            </div>
          </>};
        })}/>
      </section>
      <section id="journey"><h2>Experience<span>.</span></h2>
        <div className="timeline">
        {jobs.map(([date,company,role,work])=><article key={company}>
          <small>{date}</small><div><h3>{company}</h3><span>{role}</span><p>{work}</p></div>
        </article>)}
        </div>
      </section>
      <details id="skills"><summary>Full toolbox</summary>
        <dl>{[['Backend','Java, Spring Boot, Kafka, Node.js, Python'],['Frontend','React, Next.js, TypeScript, JavaScript'],['Storage','PostgreSQL, Redis, Oracle SQL, MySQL, MongoDB'],['Delivery','AWS, Docker, Linux, Git, GitHub Actions, Postman, Jira']].map(([title,tools])=><div key={title}><dt>{title}</dt><dd>{tools}</dd></div>)}</dl>
      </details>
      <section id="contact"><div><h2>Say hello<span>.</span></h2><p>Hiring for an engineering role or planning a project? Tell me what you’re building.</p>
        <nav><a href="https://github.com/NEERAJ-45">GitHub ↗</a><a href="https://www.linkedin.com/in/neeraj-surnis-8739752b1/">LinkedIn ↗</a><a href="tel:+919322696345">Call ↗</a></nav>
      </div><ContactForm/></section>
    </main>
    <footer className="row"><small>© 2026 Neeraj Surnis</small><a href="#hero">Back to top ↑</a></footer>
  </>;
}
