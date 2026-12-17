# Experience Orbit Colors and Motion Design

## Goal

Give the three orbit planets distinct blue, green, and yellow styling, and add continuous auto-spin plus cursor-driven spin boost while keeping scroll-driven rotation and all existing pause and accessibility behavior.

## Scope

In scope:

- Color each planet individually: Maximus blue, Sainisoft green, Tiyara yellow.
- Add slow continuous auto-spin while the Experience section is visible.
- Add horizontal cursor movement over the orbit as a temporary spin boost.
- Keep reversible scroll rotation, interaction pauses, the global Pause motion control, and reduced-motion behavior.
- Extend `experience.check.mjs` to cover colors and new motion behavior.

Out of scope:

- Changing the role data, card layout, copy, or selection behavior.
- Adding drag gestures, zoom, physics, canvas, or new dependencies.
- Changing other sections.

## Colors

Each job gets one planet color:

- Maximus Infoware: blue `#72adff`
- Sainisoft Infotech: green `#5fe0a0`
- Tiyara Innovations LLP: yellow `#ffcf5c`

Planet gradients, inner shadow, and glow are derived from the planet's color. Hover and active states brighten that same color. Names, card styling, focus outline, and layout stay unchanged.

## Motion Model

One shared visual angle drives all planet positions. Three independent contributors add into the target angle:

- **Scroll:** `ScrollTrigger` contributes a reversible `±180°` across the section from `top 80%` to `bottom 20%`. Scrolling up subtracts that contribution.
- **Auto-spin:** while `#journey` is visible and motion is allowed, the spin accumulator advances clockwise at about `12°/s` (one slow revolution roughly every 30 seconds). Auto-spin does not advance when the section is offscreen or the tab is hidden.
- **Cursor boost:** horizontal pointer movement over empty orbit space adds spin in the movement direction: right adds clockwise rotation, left adds counterclockwise rotation, about `0.3°` per pixel. The boost only applies while the cursor is moving; stopping the cursor leaves slow auto-spin running.

The visual angle eases toward the target with the existing `quickTo` follow (`0.6s`, `power2.out`). Planet transforms are still written directly as `translate3d` from cached geometry; no React state updates occur during motion.

## Pauses and Reduced Motion

- Hovering or focusing a planet freezes the current visual angle and stops auto-spin and cursor boost. Leaving or blurring resumes easing toward the combined target.
- Hovering the detail panel pauses motion as before.
- Tapping a planet on touch selects it and pauses motion; tapping empty orbit space clears the pause and resumes.
- The global `Pause motion` control stops auto-spin, cursor boost, and scroll following. Resuming continues from the current angle without a snap.
- Scrolling while paused still updates the scroll contribution internally so resuming settles at the right angle.
- Under `prefers-reduced-motion: reduce`, planets stay at fixed base angles: no auto-spin, cursor boost, or scroll motion. Selection and the detail card still work.

## Accessibility

- Buttons keep their accessible labels, `aria-pressed`, and `aria-controls`.
- Inactive names remain hidden until hover, focus, or active selection.
- Colors are decorative only; role information stays in text.
- Keyboard focus and the global Pause motion behavior remain intact.

## Implementation Structure

- `src/app/ExperienceOrbit.tsx`:
  - Add each job's color or planet key for styling.
  - Track `scrollAngle`, `spinAngle`, and combined `target`.
  - Add a `gsap.ticker` callback for auto-spin using ticker delta time, gated by visibility, interaction holds, global pause, and reduced motion.
  - Add pointer movement handling on the orbit for horizontal spin boost.
  - Keep `quickTo`, `ResizeObserver`, hold tracking, and global pause synchronization.
- `src/app/experience.module.css`:
  - Add per-planet `--planet` color values and derive gradients/glows from `var(--planet)`.
- `experience.check.mjs`:
  - Keep existing selection, pause, reduced-motion, overflow, and error checks.
  - Add checks for the three distinct planet colors, idle auto-spin, cursor boost, scroll rotation, and that scrolling does not change the selected card.

## Testing

Run after implementation:

- `node experience.check.mjs`
- `node portfolio.check.mjs`
- `node hero.check.mjs`
- `node record.check.mjs`
- `node ideas.check.mjs`
- `npx tsc --noEmit`
- scoped ESLint on changed TypeScript files
- `npm run build`

Browser checks must cover:

- Three planets have distinct computed colors matching the blue, green, and yellow mapping.
- With the Experience section in view and no interaction, planet transforms advance over time (auto-spin) without changing the active job.
- Horizontal cursor movement over empty orbit space adds extra rotation beyond auto-spin.
- Scrolling down moves the orbit and scrolling up reduces the scroll contribution; active card stays Maximus.
- Hover/focus/touch pause freezes the transform; leaving or blurring resumes movement.
- Global Pause motion freezes idle and scroll-driven movement; Resume restarts it.
- Reduced motion keeps planets fixed while selection still works.
- No horizontal overflow or page/console errors at 1440, 768, 375, and 320 widths.

## Acceptance Criteria

- Maximus is blue, Sainisoft is green, and Tiyara is yellow, with matching gradients and glows.
- The orbit spins slowly on its own while visible, responds to cursor movement with extra spin, and still rotates with scroll.
- Hover, focus, touch pause, global Pause motion, and reduced motion behave as specified.
- Existing role copy, card content, selection behavior, accessibility attributes, and responsive layout remain intact.
- All listed checks pass.
