import {projectsData} from '@/data/projects';
import Sculpture, {Stack} from './Sculpture';
import ContactForm from './ContactForm';
import ProjectGame from './ProjectGame';
import Record from './Record';
import ExperienceOrbit from './ExperienceOrbit';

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
      <ExperienceOrbit/>
      <Record/>
      <section id="contact"><div><h2>Say hello<span>.</span></h2><p>Hiring for an engineering role or planning a project? Tell me what you’re building.</p>
        <nav><a href="https://github.com/NEERAJ-45">GitHub ↗</a><a href="https://www.linkedin.com/in/neeraj-surnis-8739752b1/">LinkedIn ↗</a><a href="tel:+919322696345">Call ↗</a></nav>
      </div><ContactForm/></section>
    </main>
    <footer className="row"><small>© 2026 Neeraj Surnis</small><a href="#hero">Back to top ↑</a></footer>
  </>;
}
