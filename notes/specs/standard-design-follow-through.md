---
status: done
target-version: 0.8.5
---

# Standard design follow-through

Accepted on 2026-10-19 after the owner requested every remaining design-audit
gap be fixed. This supplements [Geist alignment](geist-alignment.md). Preserve
the primary-900 contrast solution, valid easing semantics and existing tests.
Commit and push after verification; do not publish packages or notify downstreams.

## Acceptance

| ID | Observable behavior |
| --- | --- |
| D1 | All four state button variants use role-950 when pressed, including keyboard activation without hover. Primary remains 900/950 with neutral-100 text, retaining every palette's 4.5:1 gate. |
| D2 | Storybook page and panels follow the root hairline/layered choice. Panels use materials; ordinary navigation hover stays neutral. Manager and preview load bundled Geist Sans/Mono in development and static builds. |
| D3 | State actions have a matching explanation and consequence. Disabled actions show the reason. Dialog Cancel uses minimal. Ordinary action groups match the surface style. The large 18px button remains available and is shown as marketing. |
| D4 | Default icon swaps crossfade opacity only in 150ms. Sheets enter from a 4px offset in 150ms for all logical and physical directions. Position, safe area, reduced motion and discrete dismissal remain intact. Generic opt-in motion primitives remain supported. |
| D5 | Application examples respect label/prose 1x–3x and heading 3x–6x. Stat values use 24px Sans with tabular figures. Docs allow prose 2x–4x and heading 3x–7x; marketing permits all steps and mono display headings. |
| D6 | Loading marks busy and blocks duplicates immediately. Label remains visible before 500ms; unresolved work then mounts a centered spinner without changing width or accessible name. Fast completion never flashes a spinner. Failure, retry and unmount cancel timers and ignore obsolete completions. |
| D7 | Published Skill references, upgrade guidance and current contract describe the implementation. Three browsers and full verify pass; original valid regressions remain. |

## Loading ownership

One local React phase model owns idle, pending-label, pending-spinner, success
and failure. An active request reference guards duplicate activation and stale
results. Official stays CSS-only: a busy button hides its label only when it
contains a direct `btn-spinner` child. Existing busy markup with a spinner
retains immediate display. No new public attribute or component is introduced.

The story exports a complete copyable source example. The same implementation
runs in the live specimen and lifecycle tests. Browser tests control time and
request settlement independently, including 499/500ms, keyboard reentry,
completion before the threshold, rejection and unmount.

Implemented and verified on 2026-10-19. Execution is recorded in the
[plan](../plans/standard-design-follow-through.md), with
[final evidence](../plans/standard-design-follow-through-evidence.json). Publication remains separate.
