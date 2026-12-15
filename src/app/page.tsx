import {projectsData} from '@/data/projects';
import Sculpture, {Stack} from './Sculpture';
import ContactForm from './ContactForm';
import ProjectGame from './ProjectGame';
import Record from './Record';

const jobs = [
  ['Dec 2025 – Present', 'Maximus Infoware', 'Software Engineer · Thane', 'I build Spring Boot APIs and Kafka workflows for a platform processing 10,000+ payments a day. I traced duplicate debits to retries after timeouts and used Redis request keys to prevent them.', 'A composite index cut reporting time by about 40%. I also resolved and documented 25+ production issues.'],
  ['Nov 2024 – Feb 2025', 'Sainisoft Infotech', 'Software Developer Intern · Pune', 'I built role-based dashboards for 5,000+ learners. My course management APIs reduced manual administration by 60%.'],
  ['May – Aug 2024', 'Tiyara Innovations LLP', 'Full Stack Developer Intern · Remote', 'I connected booking flows to REST APIs and secured sessions and booking data with JWT authentication and encryption.'],
];

export default function Home() {
  return <>
    <Sculpture/>
    <header id="hero"><a href="#hero" aria-label="Neeraj Surnis home">NS<span>.</span></a>
      <nav><a href="#projects">Projects</a><a href="#journey">Experience</a><a href="#contact">Contact ↗</a></nav>
    </header>
    <main>
      <div className="intro">
        <p>Software engineer<br/>Thane, Maharashtra</p>
        <h1><b>Neeraj</b> <b>Surnis<span>.</span></b></h1>
        <div className="row"><p>I build web interfaces and APIs for a platform that processes 10,000+ payments a day at Maximus Infoware.</p>
          <a className="action" href="#projects">View projects <span aria-hidden="true">↓</span></a>
        </div>
      </div>
      <section id="projects">
        <h2>Selected work<span>.</span></h2>
        <Stack items={projectsData.map(project=>{
          return {id: project.id, num: project.num, title: project.title.split(' — ')[0], preview: <>
            <ProjectGame id={project.id}/>
            <div><small>{project.title.split(' — ')[1]}</small>
              <p>{project.shortDesc}</p><small>{project.tags.join(' · ')}</small>
              <details><summary>Engineering notes</summary><ul>{project.features.map(feature=><li key={feature}>{feature}</li>)}</ul></details>
              <a href={project.repoUrl} aria-label={`View ${project.title} on GitHub`}>GitHub ↗</a>
            </div>
          </>};
        })}/>
      </section>
      <section id="journey"><h2>Experience<span>.</span></h2>
        <div className="timeline">
        {jobs.map(([date,company,role,...work])=><article key={company}>
          <small>{date}</small><div><h3>{company}</h3><span>{role}</span>{work.map(text=><p key={text}>{text}</p>)}</div>
        </article>)}
        </div>
      </section>
      <Record/>
      <section id="contact"><div><h2>Say hello<span>.</span></h2><p>Hiring for an engineering role or planning a project? Tell me what you’re building.</p>
        <nav><a href="https://github.com/NEERAJ-45">GitHub ↗</a><a href="https://www.linkedin.com/in/neeraj-surnis-8739752b1/">LinkedIn ↗</a><a href="tel:+919322696345">Call ↗</a></nav>
      </div><ContactForm/></section>
    </main>
    <footer className="row"><small>© 2026 Neeraj Surnis</small><a href="#hero">Back to top ↑</a></footer>
  </>;
}
