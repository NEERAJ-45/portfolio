# Experience Orbit Design

## Goal

Replace the Experience timeline with a scroll-driven planet orbit. Each planet represents one role. Hovering, focusing, or tapping a planet reveals its company name and updates a fixed detail panel with the full role information.

## Scope

In scope:

- Replace the current `#journey` timeline with the orbit layout.
- Keep the three existing roles and their copy unchanged.
- Add scroll-driven orbit movement, interaction pause, and reduced-motion behavior.
- Keep the section responsive and keyboard accessible.
- Add automated browser checks for the new Experience section.

Out of scope:

- Changing any other section.
- Adding new roles or editing role copy.
- Adding drag, zoom, or physics interactions.
- Using canvas or Three.js for the orbit.
- Adding new dependencies.

## Content Model

The three roles move into a typed array:

```ts
type Job = {
  id: string;
  date: string;
  company: string;
  role: string;
  notes: string[];
};
```

Initial data:

1. `maximus` — Dec 2025 – Present, Maximus Infoware, Software Engineer · Thane, two impact notes.
2. `sainisoft` — Nov 2024 – Feb 2025, Sainisoft Infotech, Software Developer Intern · Pune, one impact note.
3. `tiyara` — May – Aug 2024, Tiyara Innovations LLP, Full Stack Developer Intern · Remote, one impact note.

The copy is the same copy currently rendered in the timeline.

## Layout

- `#journey` uses the existing `--ink` page background.
- Desktop: two-column layout with the orbit on the left and a fixed detail panel on the right.
- The orbit is an ellipse. Three planets sit at even angles around it.
- A subtle central marker or "Experience" label anchors the orbit. The section heading `Experience.` remains present.
- Orbit rings use muted white/blue. Planets use the accent blue family so they are visually distinct from the rings.
- The detail panel keeps a stable minimum height so changing roles does not shift the layout.
- Below 860px wide, the orbit stacks above the detail panel. The orbit remains visible and tappable.

## Interaction

- Maximus is selected on load. Its planet is highlighted, its name is visible, and the detail panel shows its full role card.
- Inactive planet names are hidden until hover, focus, or active selection.
- Hovering a planet selects it and updates the panel.
- Focusing a planet with the keyboard selects it, reveals its name, and shows the focus outline.
- Clicking or tapping a planet selects it and updates the panel.
- The detail panel shows date, company, role, location, and every note for the active role.
- No empty placeholder state is needed because Maximus is selected by default.

## Scroll-Driven Motion

- There is no idle auto-rotation.
- The orbit angle follows scroll progress through `#journey` using GSAP `ScrollTrigger` with `scrub`.
- Scrolling down rotates the planets; scrolling up reverses the movement; stopping scroll stops the orbit.
- The orbit moves approximately 180 degrees across the section pass.
- The section is not pinned and does not hijack or block normal scrolling.
- Hovering or focusing a planet freezes its current angle while the user reads; leaving resumes the scroll-mapped angle.
- On touch, tapping a planet selects it and pauses the orbit. Tapping empty orbit space resumes scroll-driven movement.
- Under `prefers-reduced-motion: reduce`, the orbit does not rotate and planets sit at fixed, well-spaced angles. Selection still works.
- The existing `Pause motion` button also pauses the orbit.

## Motion Feel

- Scrolling should feel weighted, not stepped: map scroll progress to a target angle and ease the visible angle toward it with a short GSAP `quickTo` follow (around 0.5–0.7s, `power2.out`/`power3.out`), or an equivalent smooth scrub setting.
- Never drive planet positions through React state during scroll. Update only inline `transform` values using cached geometry and `translate3d`.
- Measure orbit dimensions once per resize with `ResizeObserver`; do not read layout inside scroll callbacks.
- Planets use `will-change: transform`; only `transform` and `opacity` animate.
- Names and the detail card fade and slide in about 180–220ms with a smooth ease; the card should not jump or resize the layout.
- Pausing on hover/focus freezes the current visual angle. Resuming eases back toward the current scroll-mapped angle instead of snapping.
- Scrolling up and down should be reversible and stop cleanly when scrolling stops.
- Touch scrolling must stay native and passive; no pointer or wheel handlers block page scroll.

## Accessibility

- Each planet is a real `<button>` with an accessible name containing the company and role.
- Each button exposes `aria-pressed` for the active state and `aria-controls` pointing at the detail panel.
- Company names are part of the button label even when visually hidden, so screen-reader users do not need hover.
- The detail panel is a labelled region and is not an `aria-live` area, to avoid announcing changes during pointer hover.
- Planet hit areas are at least 44px.
- Focus outlines use the existing `:focus-visible` treatment.
- Keyboard order follows the job order: Maximus, Sainisoft, Tiyara.
- Text colors come from existing tokens (`--ink`, `--paper`, `--accent`) and muted text must remain readable on the ink background.

## Implementation Structure

- New `src/app/ExperienceOrbit.tsx` client component:
  - Owns the jobs data or receives it as props from `page.tsx`.
  - Tracks the active job.
  - Renders the orbit, planet buttons, names, and detail panel.
  - Positions planets from one shared angle using trigonometry and CSS transforms.
  - Uses GSAP `ScrollTrigger` for scroll progress, `quickTo` for eased angle following, and a paused ref for interaction pauses.
  - Updates planet transforms directly from refs; no React state updates during scroll.
  - Measures orbit geometry with `ResizeObserver` and respects the existing `.motion[aria-pressed="true"]` control.
- New `src/app/experience.module.css` for orbit, planet, name, ring, and panel styles.
- `src/app/page.tsx` replaces the timeline markup with `<ExperienceOrbit/>`.
- `src/app/portfolio.css` removes timeline-only rules that are no longer used and keeps shared page tokens.

## Testing

Add `experience.check.mjs` and update existing checks where needed.

Browser checks must cover:

- Maximus is active by default and its full card is visible.
- Three planet buttons exist with accessible names.
- Hovering a planet on desktop updates the detail panel and reveals its name.
- Focusing a planet with the keyboard updates the panel and shows a visible name.
- Tapping a planet on mobile updates the panel and reveals its name.
- Inactive names are not visible before interaction.
- Scrolling through `#journey` changes planet positions; scrolling up reverses them; stopping scroll stops movement.
- Hovering or focusing pauses movement and resuming eases back without a snap.
- Scrolling the orbit does not change the selected job or detail panel content.
- Under reduced motion, planet positions remain fixed while scrolling.
- The existing `Pause motion` control pauses the orbit.
- No horizontal overflow at 1440, 768, 375, and 320 widths.
- No page or console errors.

Run after implementation:

- `node experience.check.mjs`
- `node portfolio.check.mjs`
- `npx tsc --noEmit`
- scoped ESLint on changed source files
- `npm run build`

## Acceptance Criteria

- The Experience timeline is replaced by the orbit, with no timeline markup left behind.
- Maximus is selected by default; all three roles can be inspected by hover, focus, click, or tap.
- Company names are hidden until hover, focus, or active selection, and planets are visually distinct from rings.
- Scrolling through the section rotates the orbit; the section is not pinned.
- Interaction pauses motion and reduced motion disables rotation.
- The detail panel stays stable and readable at desktop, tablet, and mobile widths.
- All listed checks pass.
