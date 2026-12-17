# Experience Orbit Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Experience timeline with a responsive, scroll-driven planet orbit whose planets open a fixed role card on hover, focus, or tap.

**Architecture:** A single client component owns the three job records, renders accessible planet buttons and a detail panel, and positions planets from one shared angle. Task 1 implements the static responsive orbit and selection; Task 2 adds GSAP ScrollTrigger-driven angle changes with eased following, interaction pauses, reduced-motion handling, and the existing global Pause motion control. CSS lives in one module and uses existing page tokens.

**Tech Stack:** Next.js 16 App Router, React 19, CSS Modules, GSAP (`gsap`, `@gsap/react`, `ScrollTrigger`), Playwright.

## Global Constraints

- Read `node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md` and `node_modules/next/dist/docs/01-app/01-getting-started/11-css.md` before writing code.
- Keep the existing three roles and their copy unchanged.
- Add no new dependencies; reuse `gsap`, `@gsap/react`, `ScrollTrigger`, and existing CSS tokens (`--ink`, `--paper`, `--accent`, `--gap`, `--line`).
- Keep existing uncommitted picker-removal and color-unification changes; do not revert them.
- Reuse port `3117` for checks (`http://127.0.0.1:3117`).
- Do not commit or push unless the user explicitly requests it. If commits are requested, use the commit messages shown below.
- If `npm run build` fails while fetching Google Fonts, retry it once before reporting a build failure.

---

### Task 1: Static Orbit Layout, Selection, and Page Wiring

**Files:**
- Create: `experience.check.mjs`
- Create: `src/app/ExperienceOrbit.tsx`
- Create: `src/app/experience.module.css`
- Modify: `src/app/page.tsx:1-46`
- Modify: `src/app/portfolio.css:96-135`
- Test: `experience.check.mjs`

**Interfaces:**
- Consumes: existing page tokens in `src/app/portfolio.css` and existing section id `#journey`.
- Produces: `ExperienceOrbit` default export; `#journey` section; planet buttons matching `#journey button[aria-controls="experience-detail"]`; detail region `#experience-detail`; name spans inside each planet button.

- [ ] **Step 1: Read the Next.js client component and CSS docs**

Read:
- `node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md`
- `node_modules/next/dist/docs/01-app/01-getting-started/11-css.md`

Confirm a `'use client'` component can be imported by `src/app/page.tsx` and that a CSS module imported from a client component is supported.

- [ ] **Step 2: Write the failing static browser check**

Create `experience.check.mjs`:

```js
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  for (const width of [1440, 768, 375, 320]) {
    const mobile = width < 860;
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      hasTouch: mobile,
      reducedMotion: width === 375 ? 'reduce' : 'no-preference',
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    const response = await page.goto('http://127.0.0.1:3117', { waitUntil: 'networkidle' });
    assert.equal(response.status(), 200);
    await page.evaluate(() => document.fonts.ready);

    const planets = page.locator('#journey button[aria-controls="experience-detail"]');
    const card = page.locator('#experience-detail');
    assert.equal(await planets.count(), 3);
    assert.match(await planets.nth(0).getAttribute('aria-label'), /Maximus Infoware/);
    assert.match(await planets.nth(1).getAttribute('aria-label'), /Sainisoft Infotech/);
    assert.match(await planets.nth(2).getAttribute('aria-label'), /Tiyara Innovations/);
    assert.equal(await planets.nth(0).getAttribute('aria-pressed'), 'true');
    assert.match(await card.innerText(), /Maximus Infoware/);
    assert.match(await card.innerText(), /Dec 2025 – Present/);
    assert.equal(await planets.nth(0).locator('span').evaluate(el => getComputedStyle(el).opacity), '1');
    assert.equal(await planets.nth(1).locator('span').evaluate(el => getComputedStyle(el).opacity), '0');

    if (mobile) {
      await planets.nth(1).tap();
      await page.waitForTimeout(250);
      assert.equal(await planets.nth(1).getAttribute('aria-pressed'), 'true');
      assert.match(await card.innerText(), /Sainisoft Infotech/);
      assert.equal(await planets.nth(1).locator('span').evaluate(el => getComputedStyle(el).opacity), '1');
    } else {
      await planets.nth(1).hover();
      await page.waitForTimeout(250);
      assert.equal(await planets.nth(1).getAttribute('aria-pressed'), 'true');
      assert.match(await card.innerText(), /Sainisoft Infotech/);
      assert.equal(await planets.nth(1).locator('span').evaluate(el => getComputedStyle(el).opacity), '1');
      await planets.nth(2).focus();
      await page.waitForTimeout(250);
      assert.equal(await planets.nth(2).getAttribute('aria-pressed'), 'true');
      assert.match(await card.innerText(), /Tiyara Innovations/);
    }

    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width} overflows`);
    assert.deepEqual(errors, []);
    console.log(width, 'passed');
    await page.close();
  }
} finally {
  await browser.close();
}
```

- [ ] **Step 3: Run the check and verify it fails**

Run: `node experience.check.mjs`

Expected: failure because the current timeline has no `button[aria-controls="experience-detail"]` and no `#experience-detail` region.

- [ ] **Step 4: Create the static orbit component**

Create `src/app/ExperienceOrbit.tsx`:

```tsx
'use client';

import {useEffect, useRef, useState} from 'react';
import s from './experience.module.css';

type Job = {
  id: string;
  date: string;
  company: string;
  role: string;
  location: string;
  notes: string[];
};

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

export default function ExperienceOrbit() {
  const orbit = useRef<HTMLDivElement>(null);
  const planets = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const orbitEl = orbit.current;
    if (!orbitEl) return;
    const radius = {x: 0, y: 0};
    const place = () => {
      planets.current.forEach((planet, index) => {
        if (!planet) return;
        const radians = angles[index] * Math.PI / 180;
        const x = Math.cos(radians) * radius.x;
        const y = Math.sin(radians) * radius.y;
        planet.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      });
    };
    const measure = () => {
      const size = planets.current[0]?.offsetWidth ?? 72;
      radius.x = Math.max(0, orbitEl.clientWidth / 2 - size / 2 - 8);
      radius.y = Math.max(0, orbitEl.clientHeight / 2 - size / 2 - 8);
      place();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(orbitEl);
    measure();
    return () => observer.disconnect();
  }, []);

  const job = jobs[active];

  return <section id="journey" className={s.experience} aria-labelledby="experience-title">
    <h2 id="experience-title">Experience<span>.</span></h2>
    <div className={s.layout}>
      <div ref={orbit} className={s.orbit}>
        <span className={s.core} aria-hidden="true"/>
        {jobs.map((item, index) => <button
          key={item.id}
          ref={element => { planets.current[index] = element; }}
          type="button"
          className={s.planet}
          aria-label={`${item.company} — ${item.role}`}
          aria-pressed={active === index}
          aria-controls="experience-detail"
          onPointerEnter={() => setActive(index)}
          onFocus={() => setActive(index)}
          onClick={() => setActive(index)}
        >
          <span className={s.name} aria-hidden="true">{item.company}</span>
        </button>)}
      </div>
      <article id="experience-detail" className={s.card} role="region" aria-label="Role details">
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
```

- [ ] **Step 5: Create the orbit styles**

Create `src/app/experience.module.css`:

```css
.experience {
  padding: 10vw var(--gap);
  background: var(--ink);
}

.experience h2 {
  margin-bottom: clamp(32px, 5vw, 72px);
}

.layout {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, .95fr);
  gap: clamp(32px, 6vw, 96px);
  align-items: center;
}

.orbit {
  --planet-size: clamp(56px, 7vw, 84px);
  position: relative;
  width: 100%;
  aspect-ratio: 1.25 / 1;
  min-height: 320px;
  max-height: 70svh;
  isolation: isolate;
}

.orbit::before,
.orbit::after {
  content: "";
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
}

.orbit::before {
  inset: calc(var(--planet-size) / 2 + 8px);
  border: 1px solid color-mix(in srgb, var(--accent) 24%, transparent);
}

.orbit::after {
  inset: 24% 20%;
  border: 1px dashed #ffffff24;
}

.core {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 10px;
  height: 10px;
  margin: -5px 0 0 -5px;
  border-radius: 50%;
  background: var(--paper);
  box-shadow: 0 0 0 6px color-mix(in srgb, var(--accent) 18%, transparent);
  pointer-events: none;
}

.planet {
  position: absolute;
  left: 50%;
  top: 50%;
  width: var(--planet-size);
  height: var(--planet-size);
  margin: calc(var(--planet-size) / -2) 0 0 calc(var(--planet-size) / -2);
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: radial-gradient(circle at 32% 28%, #e1f2ff, var(--accent) 47%, #1c5fbd 100%);
  box-shadow: inset -10px -12px 20px #0a2b5a80, 0 0 24px color-mix(in srgb, var(--accent) 45%, transparent);
  color: var(--paper);
  cursor: pointer;
  will-change: transform;
  transition: box-shadow .2s ease, filter .2s ease;
  outline-offset: 6px;
}

.planet:hover,
.planet[aria-pressed="true"] {
  filter: brightness(1.12);
  box-shadow: inset -10px -12px 20px #0a2b5a80, 0 0 0 4px color-mix(in srgb, var(--accent) 22%, transparent), 0 0 40px color-mix(in srgb, var(--accent) 60%, transparent);
}

.name {
  position: absolute;
  left: 50%;
  top: calc(100% + 12px);
  width: max-content;
  max-width: 18ch;
  padding: 4px 10px;
  border: 1px solid color-mix(in srgb, var(--accent) 40%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--ink) 84%, transparent);
  color: var(--paper);
  font: 500 12px/1.3 var(--font-jetbrains-mono), monospace;
  letter-spacing: .02em;
  text-align: center;
  opacity: 0;
  pointer-events: none;
  transform: translate(-50%, 6px);
  transition: opacity .18s ease, transform .18s ease;
}

.planet:hover .name,
.planet:focus-visible .name,
.planet[aria-pressed="true"] .name {
  opacity: 1;
  transform: translate(-50%, 0);
}

.card {
  display: grid;
  align-content: center;
  min-height: clamp(300px, 44svh, 390px);
  padding: clamp(24px, 3vw, 40px);
  border: 1px solid color-mix(in srgb, var(--accent) 25%, transparent);
  border-radius: 24px;
  background: color-mix(in srgb, var(--paper) 4%, transparent);
}

.cardBody {
  display: grid;
  gap: 12px;
}

.card small {
  color: var(--accent);
  font: 12px/1.5 var(--font-jetbrains-mono), monospace;
  letter-spacing: .06em;
  text-transform: uppercase;
}

.card h3 {
  font-size: clamp(32px, 4vw, 56px);
  line-height: 1;
  letter-spacing: -.06em;
}

.card p {
  margin: 0;
  color: #b5bfc9;
  font-size: clamp(16px, 1.2vw, 20px);
}

@media (prefers-reduced-motion: no-preference) {
  .cardBody {
    animation: cardIn .2s ease both;
  }
  @keyframes cardIn {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
  }
}

@media (max-width: 860px) {
  .layout {
    grid-template-columns: 1fr;
    gap: 32px;
  }
  .orbit {
    aspect-ratio: 1.05 / 1;
    min-height: 280px;
  }
  .card {
    min-height: 0;
  }
}
```

- [ ] **Step 6: Wire the component into the page**

Modify `src/app/page.tsx`:

1. Add `import ExperienceOrbit from './ExperienceOrbit';` next to the other component imports.
2. Remove the `const jobs = [...]` declaration.
3. Replace the entire `<section id="journey">...</section>` block with `<ExperienceOrbit/>`.

The resulting imports are:

```tsx
import {projectsData} from '@/data/projects';
import Sculpture, {Stack} from './Sculpture';
import ContactForm from './ContactForm';
import ProjectGame from './ProjectGame';
import Record from './Record';
import ExperienceOrbit from './ExperienceOrbit';
```

The resulting Experience position in `Home` is:

```tsx
      <Record/>
      <ExperienceOrbit/>
      <section id="contact">
```

Wait: keep the existing order from the current page. The current page order is projects, journey, Record, contact. Replace the journey block in place:

```tsx
      <ExperienceOrbit/>
      <Record/>
      <section id="contact">
```

- [ ] **Step 7: Remove the timeline-only CSS**

Modify `src/app/portfolio.css`:

1. Change `#journey, #contact { padding: 10vw var(--gap); }` to `#contact { padding: 10vw var(--gap); }`.
2. Remove these lines:

```css
#journey { display:grid; grid-template-columns: 34% 1fr; gap:5vw; align-items:start; padding-bottom:0; }
#journey h2 { position:sticky; top:10vh; font-size:6.4vw; }
#journey article, dl div { display:grid; grid-template-columns: 30% 1fr; padding-block:24px; border-top:var(--line); align-items:baseline; gap:16px; }
#journey h3 { font-size:clamp(28px,3vw,72px); margin-bottom:8px; }
#journey article { position:relative; padding-left:24px; }
#journey article::before { content:''; position:absolute; top:36px; left:0; width:8px; height:8px; border-radius:50%; background:var(--accent); }
#journey article p { margin-block:8px; }
```

3. Change `dl div` in the shared timeline rule to its own rule:

```css
dl div { display:grid; grid-template-columns: 30% 1fr; padding-block:24px; border-top:var(--line); align-items:baseline; gap:16px; }
```

4. In the `@supports (animation-timeline: view())` block, change:

```css
#journey h3, section h2 { animation: reveal linear both; animation-timeline: view(); animation-range: entry 0% entry 100%; }
```

to:

```css
section h2 { animation: reveal linear both; animation-timeline: view(); animation-range: entry 0% entry 100%; }
```

5. In `@media (max-width: 800px)`, change:

```css
.stack-card, #journey, #journey article, dl div, #contact { grid-template-columns: minmax(0,1fr); }
#journey h2 { position:static; font-size:12vw; }
```

to:

```css
.stack-card, dl div, #contact { grid-template-columns: minmax(0,1fr); }
```

Keep `#projects, #journey { background: var(--ink); position: relative; }`.

- [ ] **Step 8: Run the static check and TypeScript**

Run: `node experience.check.mjs`
Expected: `1440 passed`, `768 passed`, `375 passed`, `320 passed`.

Run: `npx tsc --noEmit`
Expected: no output, exit code 0.

- [ ] **Step 9: Commit checkpoint (only if the user explicitly requested commits)**

```bash
git add src/app/ExperienceOrbit.tsx src/app/experience.module.css src/app/page.tsx src/app/portfolio.css experience.check.mjs
git commit -m "feat: replace experience timeline with interactive orbit"
```

---

### Task 2: Scroll-Driven Smooth Motion and Interaction Pauses

**Files:**
- Modify: `src/app/ExperienceOrbit.tsx` (replace with the final code below)
- Modify: `experience.check.mjs` (replace with the final motion-aware checks below)
- Test: `experience.check.mjs`

**Interfaces:**
- Consumes: `#journey`, `#experience-detail`, `.motion[aria-pressed]`, existing planets/data from Task 1.
- Produces: scroll-mapped planet transforms, eased `quickTo` follow, pause/resume controls, reduced-motion static positions, and global Pause motion integration.

- [ ] **Step 1: Replace the browser check with the full motion-aware suite**

Replace `experience.check.mjs` with:

```js
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  for (const width of [1440, 768, 375, 320]) {
    const mobile = width < 860;
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      hasTouch: mobile,
      reducedMotion: width === 375 ? 'reduce' : 'no-preference',
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    const response = await page.goto('http://127.0.0.1:3117', { waitUntil: 'networkidle' });
    assert.equal(response.status(), 200);
    await page.evaluate(() => document.fonts.ready);

    const planets = page.locator('#journey button[aria-controls="experience-detail"]');
    const card = page.locator('#experience-detail');
    assert.equal(await planets.count(), 3);
    assert.match(await planets.nth(0).getAttribute('aria-label'), /Maximus Infoware/);
    assert.match(await planets.nth(1).getAttribute('aria-label'), /Sainisoft Infotech/);
    assert.match(await planets.nth(2).getAttribute('aria-label'), /Tiyara Innovations/);
    assert.equal(await planets.nth(0).getAttribute('aria-pressed'), 'true');
    assert.match(await card.innerText(), /Maximus Infoware/);
    assert.match(await card.innerText(), /Dec 2025 – Present/);
    assert.equal(await planets.nth(0).locator('span').evaluate(el => getComputedStyle(el).opacity), '1');
    assert.equal(await planets.nth(1).locator('span').evaluate(el => getComputedStyle(el).opacity), '0');

    if (mobile) {
      await planets.nth(1).tap();
      await page.waitForTimeout(250);
      assert.equal(await planets.nth(1).getAttribute('aria-pressed'), 'true');
      assert.match(await card.innerText(), /Sainisoft Infotech/);
      assert.equal(await planets.nth(1).locator('span').evaluate(el => getComputedStyle(el).opacity), '1');
    } else {
      await planets.nth(1).hover();
      await page.waitForTimeout(250);
      assert.equal(await planets.nth(1).getAttribute('aria-pressed'), 'true');
      assert.match(await card.innerText(), /Sainisoft Infotech/);
      assert.equal(await planets.nth(1).locator('span').evaluate(el => getComputedStyle(el).opacity), '1');
      await planets.nth(2).focus();
      await page.waitForTimeout(250);
      assert.equal(await planets.nth(2).getAttribute('aria-pressed'), 'true');
      assert.match(await card.innerText(), /Tiyara Innovations/);
    }

    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width} overflows`);
    assert.deepEqual(errors, []);
    console.log(width, 'passed');
    await page.close();
  }

  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.goto('http://127.0.0.1:3117', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const planets = page.locator('#journey button[aria-controls="experience-detail"]');
    const card = page.locator('#experience-detail');
    const transform = () => planets.nth(0).evaluate(el => el.style.transform);
    const sectionTop = await page.locator('#journey').evaluate(el => el.getBoundingClientRect().top + scrollY);
    await page.evaluate(y => scrollTo(0, y), sectionTop - innerHeight * 0.6);
    await page.waitForTimeout(900);
    const before = await transform();
    await page.evaluate(() => scrollBy(0, 320));
    await page.waitForTimeout(900);
    const after = await transform();
    assert.notEqual(before, after, 'scroll should rotate the orbit');
    await page.waitForTimeout(700);
    const stopped = await transform();
    await page.waitForTimeout(300);
    assert.equal(await transform(), stopped, 'orbit should stop when scroll stops');
    await page.evaluate(() => scrollBy(0, -240));
    await page.waitForTimeout(900);
    assert.notEqual(await transform(), stopped, 'scrolling up should reverse the orbit');
    assert.match(await card.innerText(), /Maximus Infoware/);

    await planets.nth(1).focus();
    await page.waitForTimeout(700);
    const frozen = await transform();
    await page.evaluate(() => scrollBy(0, 300));
    await page.waitForTimeout(700);
    assert.equal(await transform(), frozen, 'focus should pause the orbit');
    await page.evaluate(() => { (document.activeElement as HTMLElement | null)?.blur(); });
    await page.waitForTimeout(900);
    assert.notEqual(await transform(), frozen, 'blur should resume eased orbit movement');

    await page.getByRole('button', { name: 'Pause motion' }).click();
    const paused = await transform();
    await page.evaluate(() => scrollBy(0, 280));
    await page.waitForTimeout(700);
    assert.equal(await transform(), paused, 'global pause should pause the orbit');
    await page.getByRole('button', { name: 'Resume motion' }).click();
    await page.waitForTimeout(900);
    assert.notEqual(await transform(), paused, 'global resume should restart orbit movement');
    assert.deepEqual(errors, []);
    console.log('scroll motion passed');
    await page.close();
  }

  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.goto('http://127.0.0.1:3117', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const planets = page.locator('#journey button[aria-controls="experience-detail"]');
    const card = page.locator('#experience-detail');
    const sectionTop = await page.locator('#journey').evaluate(el => el.getBoundingClientRect().top + scrollY);
    await page.evaluate(y => scrollTo(0, y), sectionTop - innerHeight * 0.6);
    await page.waitForTimeout(500);
    const fixed = await planets.nth(0).evaluate(el => el.style.transform);
    await page.evaluate(() => scrollBy(0, 500));
    await page.waitForTimeout(700);
    assert.equal(await planets.nth(0).evaluate(el => el.style.transform), fixed, 'reduced motion should not rotate');
    await planets.nth(1).focus();
    await page.waitForTimeout(250);
    assert.equal(await planets.nth(1).getAttribute('aria-pressed'), 'true');
    assert.match(await card.innerText(), /Sainisoft Infotech/);
    assert.deepEqual(errors, []);
    console.log('reduced motion passed');
    await page.close();
  }
} finally {
  await browser.close();
}
```

- [ ] **Step 2: Run the check and verify the motion assertions fail**

Run: `node experience.check.mjs`

Expected: the static width checks may pass, but the motion block fails because the orbit does not rotate on scroll and the global pause control does not affect it.

- [ ] **Step 3: Replace the component with the final motion implementation**

Replace `src/app/ExperienceOrbit.tsx` with:

```tsx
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

export default function ExperienceOrbit() {
  const root = useRef<HTMLElement>(null);
  const orbit = useRef<HTMLDivElement>(null);
  const planets = useRef<(HTMLButtonElement | null)[]>([]);
  const pauseRef = useRef<() => void>(() => {});
  const resumeRef = useRef<() => void>(() => {});
  const [active, setActive] = useState(0);

  const pauseMotion = () => pauseRef.current();
  const resumeMotion = () => resumeRef.current();

  useGSAP(() => {
    const orbitEl = orbit.current;
    if (!orbitEl) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const radius = {x: 0, y: 0};
    const angle = {value: 0};
    let target = 0;
    let held = false;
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

    const follow = gsap.quickTo(angle, 'value', {
      duration: 0.6,
      ease: 'power2.out',
      onUpdate: () => place(angle.value),
    });

    const motionAllowed = () => !reduce.matches && !globalPaused;

    const apply = (next: number) => {
      target = next;
      if (!motionAllowed() || held) return;
      follow(next);
    };

    const pause = () => {
      held = true;
      gsap.killTweensOf(angle);
    };

    const resume = () => {
      held = false;
      if (motionAllowed()) follow(target);
    };

    pauseRef.current = pause;
    resumeRef.current = resume;

    const setup = () => {
      gsap.killTweensOf(angle);
      angle.value = 0;
      target = 0;
      trigger?.kill();
      trigger = undefined;
      if (reduce.matches) {
        place(0);
        return;
      }
      trigger = ScrollTrigger.create({
        trigger: root.current,
        start: 'top 80%',
        end: 'bottom 20%',
        onUpdate: self => apply(self.progress * SWEEP),
        onRefresh: self => apply(self.progress * SWEEP),
      });
      apply(trigger.progress * SWEEP);
    };

    const resize = new ResizeObserver(measure);
    resize.observe(orbitEl);
    measure();
    setup();

    const onReduce = () => setup();
    reduce.addEventListener('change', onReduce);

    const motionButton = document.querySelector<HTMLButtonElement>('.motion');
    globalPaused = motionButton?.getAttribute('aria-pressed') === 'true';
    const syncGlobal = () => {
      globalPaused = motionButton?.getAttribute('aria-pressed') === 'true';
      if (globalPaused) gsap.killTweensOf(angle);
      else if (!held) apply(target);
    };
    const observer = new MutationObserver(syncGlobal);
    if (motionButton) observer.observe(motionButton, {attributes: true, attributeFilter: ['aria-pressed']});

    return () => {
      reduce.removeEventListener('change', onReduce);
      resize.disconnect();
      observer.disconnect();
      trigger?.kill();
      gsap.killTweensOf(angle);
    };
  }, {scope: root});

  const job = jobs[active];

  return <section id="journey" ref={root} className={s.experience} aria-labelledby="experience-title">
    <h2 id="experience-title">Experience<span>.</span></h2>
    <div className={s.layout}>
      <div
        ref={orbit}
        className={s.orbit}
        onClick={event => { if (event.target === event.currentTarget) resumeMotion(); }}
      >
        <span className={s.core} aria-hidden="true"/>
        {jobs.map((item, index) => <button
          key={item.id}
          ref={element => { planets.current[index] = element; }}
          type="button"
          className={s.planet}
          aria-label={`${item.company} — ${item.role}`}
          aria-pressed={active === index}
          aria-controls="experience-detail"
          onPointerEnter={event => { if (event.pointerType === 'mouse') { setActive(index); pauseMotion(); } }}
          onPointerLeave={event => { if (event.pointerType === 'mouse') resumeMotion(); }}
          onFocus={() => { setActive(index); pauseMotion(); }}
          onBlur={resumeMotion}
          onClick={() => {
            setActive(index);
            if (window.matchMedia('(hover: none)').matches) pauseMotion();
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
        onPointerEnter={event => { if (event.pointerType === 'mouse') pauseMotion(); }}
        onPointerLeave={event => { if (event.pointerType === 'mouse') resumeMotion(); }}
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
```

- [ ] **Step 4: Run the checks and fix any motion regressions**

Run: `node experience.check.mjs`

Expected: all four widths pass, then `scroll motion passed` and `reduced motion passed`.

Run: `npx tsc --noEmit`
Expected: no output, exit code 0.

Run: `npx eslint src/app/ExperienceOrbit.tsx src/app/page.tsx`
Expected: no output, exit code 0.

If the scroll assertions fail, inspect whether `#journey` is tall enough for the `top 80%` to `bottom 20%` ScrollTrigger range and adjust only the test scroll positions, not the component's scroll-jacking behavior.

- [ ] **Step 5: Commit checkpoint (only if the user explicitly requested commits)**

```bash
git add src/app/ExperienceOrbit.tsx experience.check.mjs
git commit -m "feat: drive experience orbit with scroll and smooth motion"
```

---

### Task 3: Full Regression, Accessibility, and Build Verification

**Files:**
- Verify: `src/app/page.tsx`, `src/app/portfolio.css`, `src/app/experience.module.css`, `src/app/ExperienceOrbit.tsx`
- Test: `experience.check.mjs`, `portfolio.check.mjs`, `hero.check.mjs`, `record.check.mjs`, `ideas.check.mjs`

**Interfaces:**
- Consumes: completed Experience orbit from Tasks 1–2.
- Produces: verified build and regression coverage across the portfolio.

- [ ] **Step 1: Verify there are no leftover timeline selectors or duplicate jobs data**

Run:
```bash
grep -RIn "#journey article\|#journey h2\|#journey h3\|const jobs = \[" src/app
```

Expected: no matches. `#journey` remains only in `src/app/portfolio.css` for the shared background rule if present.

- [ ] **Step 2: Run all browser checks**

Run each command from `E:\portfolio` and confirm exit code 0 and passing output for all widths:

```bash
node experience.check.mjs
node portfolio.check.mjs
node hero.check.mjs
node record.check.mjs
node ideas.check.mjs
```

Expected: no assertion failures, no page errors, no console errors in the checked pages.

- [ ] **Step 3: Run typecheck and scoped lint**

Run:
```bash
npx tsc --noEmit
npx eslint src/app/ExperienceOrbit.tsx src/app/page.tsx
```

Expected: no output, exit code 0.

- [ ] **Step 4: Run the production build**

Run:
```bash
npm run build
```

Expected: `Compiled successfully`, `Finished TypeScript`, and the route table printed with `/` and `/ideas` static plus `/api/contact` dynamic. If the first attempt fails specifically on Google Fonts network fetches, retry once.

- [ ] **Step 5: Review the final diff**

Run:
```bash
git diff --check
git status --short
```

Expected: no whitespace errors; only intended files plus any pre-existing uncommitted picker-removal changes are listed.

- [ ] **Step 6: Commit checkpoint (only if the user explicitly requested commits)**

```bash
git add src/app/ExperienceOrbit.tsx src/app/experience.module.css src/app/page.tsx src/app/portfolio.css experience.check.mjs
git commit -m "feat: add scroll-driven experience orbit"
```

---

## Self-Review

- Spec coverage: layout, default Maximus selection, hover/focus/tap selection, hidden inactive names, colored planets vs. muted orbits, scroll-driven motion, interaction pauses, reduced motion, global Pause motion, accessibility, responsive widths, smoothness constraints, and tests are all covered by Tasks 1–3.
- Placeholder scan: no TBD/TODO or unspecified code steps; component, CSS, test code, commands, and expected results are included.
- Type consistency: `Job`, `jobs`, `angles`, `SWEEP`, `place`, `measure`, `follow`, `apply`, `pause`, `resume`, `pauseRef`, `resumeRef`, and selector names match across tasks.
