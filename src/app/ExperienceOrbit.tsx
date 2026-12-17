'use client';

import {useRef, useState} from 'react';
import {useGSAP} from '@gsap/react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import s from './experience.module.css';

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Job = {
  id: string;
  date: string;
  company: string;
  role: string;
  location: string;
  notes: string[];
};

type Hold = 'hover' | 'focus' | 'card' | 'touch';

const jobs: Job[] = [
  {
    id: 'maximus',
    date: 'Dec 2025 – Present',
    company: 'Maximus Infoware',
    role: 'Software Engineer',
    location: 'Thane',
    notes: [
      'I build Spring Boot APIs and Kafka workflows for a platform processing 10,000+ payments a day. I traced duplicate debits to retries after timeouts and used Redis request keys to prevent them.',
      'A composite index cut reporting time by about 40%. I also resolved and documented 25+ production issues.',
    ],
  },
  {
    id: 'sainisoft',
    date: 'Nov 2024 – Feb 2025',
    company: 'Sainisoft Infotech',
    role: 'Software Developer Intern',
    location: 'Pune',
    notes: [
      'I built role-based dashboards for 5,000+ learners. My course management APIs reduced manual administration by 60%.',
    ],
  },
  {
    id: 'tiyara',
    date: 'May – Aug 2024',
    company: 'Tiyara Innovations LLP',
    role: 'Full Stack Developer Intern',
    location: 'Remote',
    notes: [
      'I connected booking flows to REST APIs and secured sessions and booking data with JWT authentication and encryption.',
    ],
  },
];

const angles = jobs.map((_, index) => -90 + index * 120);
const SWEEP = 180;
const AUTO_SPEED = 12;
const CURSOR_SPEED = .3;

export default function ExperienceOrbit() {
  const root = useRef<HTMLElement>(null);
  const orbit = useRef<HTMLDivElement>(null);
  const planets = useRef<(HTMLButtonElement | null)[]>([]);
  const holds = useRef(new Set<Hold>());
  const pauseRef = useRef<(hold: Hold) => void>(() => {});
  const resumeRef = useRef<(hold: Hold) => void>(() => {});
  const resumeAllRef = useRef<() => void>(() => {});
  const [active, setActive] = useState(0);

  const pauseMotion = (hold: Hold) => pauseRef.current(hold);
  const resumeMotion = (hold: Hold) => resumeRef.current(hold);
  const resumeAllMotion = () => resumeAllRef.current();

  useGSAP(() => {
    const orbitEl = orbit.current;
    const rootEl = root.current;
    if (!orbitEl || !rootEl) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const radius = {x: 0, y: 0};
    const angle = {value: 0};
    let scrollAngle = 0;
    let spinAngle = 0;
    let cursorX: number | null = null;
    let onScreen = false;
    let globalPaused = false;
    let trigger: ScrollTrigger | undefined;

    const place = (value: number) => {
      planets.current.forEach((planet, index) => {
        if (!planet) return;
        const radians = (value + angles[index]) * Math.PI / 180;
        const x = Math.cos(radians) * radius.x;
        const y = Math.sin(radians) * radius.y;
        planet.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      });
    };

    const measure = () => {
      const size = planets.current[0]?.offsetWidth ?? 72;
      radius.x = Math.max(0, orbitEl.clientWidth / 2 - size / 2 - 8);
      radius.y = Math.max(0, orbitEl.clientHeight / 2 - size / 2 - 8);
      place(angle.value);
    };

    const makeFollow = () => gsap.quickTo(angle, 'value', {
      duration: 0.6,
      ease: 'power2.out',
      onUpdate: () => place(angle.value),
    });
    let follow = makeFollow();

    const stopFollow = () => {
      follow.tween.kill();
      follow = makeFollow();
    };

    const held = () => holds.current.size > 0;
    const motionAllowed = () => !reduce.matches && !globalPaused;

    const sync = () => {
      if (!motionAllowed() || held()) return;
      follow(scrollAngle + spinAngle);
    };

    const applyScroll = (next: number) => {
      scrollAngle = next;
      sync();
    };

    const pauseFor = (hold: Hold) => {
      holds.current.add(hold);
      stopFollow();
    };

    const resumeFor = (hold: Hold) => {
      holds.current.delete(hold);
      sync();
    };

    const resumeAll = () => {
      holds.current.clear();
      const focused = document.activeElement;
      if (focused instanceof HTMLElement && orbitEl.contains(focused)) focused.blur();
      sync();
    };

    pauseRef.current = pauseFor;
    resumeRef.current = resumeFor;
    resumeAllRef.current = resumeAll;

    const motionButton = document.querySelector<HTMLButtonElement>('.motion');
    globalPaused = motionButton?.getAttribute('aria-pressed') === 'true';

    const setup = () => {
      stopFollow();
      angle.value = 0;
      scrollAngle = 0;
      spinAngle = 0;
      trigger?.kill();
      trigger = undefined;
      if (reduce.matches) {
        place(0);
        return;
      }
      trigger = ScrollTrigger.create({
        trigger: rootEl,
        start: 'top 80%',
        end: 'bottom 20%',
        onUpdate: self => applyScroll(self.progress * SWEEP),
        onRefresh: self => applyScroll(self.progress * SWEEP),
      });
      scrollAngle = trigger.progress * SWEEP;
      sync();
    };

    const tick = (_time: number, deltaTime: number) => {
      if (!onScreen || document.hidden || !motionAllowed() || held()) return;
      spinAngle += AUTO_SPEED * Math.min(deltaTime, 100) / 1000;
      follow(scrollAngle + spinAngle);
    };
    gsap.ticker.add(tick);

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      if (event.target !== orbitEl) {
        cursorX = null;
        return;
      }
      if (!motionAllowed() || held()) {
        cursorX = event.clientX;
        return;
      }
      if (cursorX === null) {
        cursorX = event.clientX;
        return;
      }
      const delta = event.clientX - cursorX;
      cursorX = event.clientX;
      if (!delta) return;
      spinAngle += delta * CURSOR_SPEED;
      follow(scrollAngle + spinAngle);
    };
    const onPointerLeave = () => { cursorX = null; };

    orbitEl.addEventListener('pointermove', onPointerMove);
    orbitEl.addEventListener('pointerleave', onPointerLeave);

    const visibility = new IntersectionObserver(entries => {
      onScreen = entries.some(entry => entry.isIntersecting);
      cursorX = null;
    });
    visibility.observe(rootEl);

    const resize = new ResizeObserver(measure);
    resize.observe(orbitEl);
    measure();

    const syncGlobal = () => {
      globalPaused = motionButton?.getAttribute('aria-pressed') === 'true';
      if (globalPaused) stopFollow();
      else sync();
    };
    const observer = new MutationObserver(syncGlobal);
    if (motionButton) observer.observe(motionButton, {attributes: true, attributeFilter: ['aria-pressed']});

    setup();

    const onReduce = () => setup();
    reduce.addEventListener('change', onReduce);

    return () => {
      gsap.ticker.remove(tick);
      visibility.disconnect();
      orbitEl.removeEventListener('pointermove', onPointerMove);
      orbitEl.removeEventListener('pointerleave', onPointerLeave);
      reduce.removeEventListener('change', onReduce);
      resize.disconnect();
      observer.disconnect();
      trigger?.kill();
      follow.tween.kill();
    };
  }, {scope: root});

  const job = jobs[active];

  return <section id="journey" ref={root} className={s.experience} aria-labelledby="experience-title">
    <h2 id="experience-title">Experience<span>.</span></h2>
    <div className={s.layout}>
      <div
        ref={orbit}
        className={s.orbit}
        onClick={event => { if (event.target === event.currentTarget) resumeAllMotion(); }}
      >
        <span className={s.core} aria-hidden="true"/>
        {jobs.map((item, index) => <button
          key={item.id}
          ref={element => { planets.current[index] = element; }}
          type="button"
          className={s.planet}
          data-planet={item.id}
          aria-label={`${item.company} — ${item.role}`}
          aria-pressed={active === index}
          aria-controls="experience-detail"
          onPointerEnter={event => { if (event.pointerType === 'mouse') { setActive(index); pauseMotion('hover'); } }}
          onPointerLeave={event => { if (event.pointerType === 'mouse') resumeMotion('hover'); }}
          onFocus={() => { setActive(index); pauseMotion('focus'); }}
          onBlur={() => resumeMotion('focus')}
          onClick={() => {
            setActive(index);
            if (window.matchMedia('(hover: none)').matches) pauseMotion('touch');
          }}
        >
          <span className={s.name} aria-hidden="true">{item.company}</span>
        </button>)}
      </div>
      <article
        id="experience-detail"
        className={s.card}
        role="region"
        aria-label="Role details"
        onPointerEnter={event => { if (event.pointerType === 'mouse') pauseMotion('card'); }}
        onPointerLeave={event => { if (event.pointerType === 'mouse') resumeMotion('card'); }}
      >
        <div key={job.id} className={s.cardBody}>
          <small>{job.date}</small>
          <h3>{job.company}</h3>
          <p>{job.role} · {job.location}</p>
          {job.notes.map(note => <p key={note}>{note}</p>)}
        </div>
      </article>
    </div>
  </section>;
}
