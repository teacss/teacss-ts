# Implementation Plan: v00.68 uniform acceptance contracts

Spec: [`docs/specs/v00.68-uniform-acceptance-contracts.md`](../specs/v00.68-uniform-acceptance-contracts.md)

## Overview

Land the three uniform acceptance rules (raw escape hatch with structural +
native-arity validation only; slot prefixes reject CSS-wide keywords; full CSS
number grammar) plus the named alignment repairs, family by family. Every task
runs the repo TDD loop: add the spec's positive/negative assertions first
(RED), change the resolver (GREEN), run the affected rule files then the
Standard suite, regenerate artifacts when a check reports drift, and commit.
`bun run verify` gates every commit.

## Architecture decisions

- Shared grammar first: the css-values-4 number regexes live in
  `@teacss/rule-helpers`; widening them once removes most per-family spelling
  gaps before the family slices start.
- Slot CSS-wide rejection is implemented at the shared color/stop resolution
  entry points (`helpers/color.ts`) plus a slot-aware wrapper where a family
  routes through `applyColor` with a native-property name (dividers), instead
  of per-rule checks.
- Bracket raw-ness is enforced per family by deleting the keyword/type/function
  gates and keeping only the shared structural check plus a top-level arity
  budget derived from the native grammar; the final sweep test locks the policy
  repo-wide so it cannot drift again.

## Task list

### Phase 1: shared foundations

- [ ] **Task 1: full CSS number grammar in the shared regexes**
  `numberRE` / `angleRE` / `percentRE` / `lengthRE` / `numberWithUnitRE`
  (packages-engine/rule-helpers/src/css-value-patterns.ts), the mask
  `NUMBER_RE`/`PERCENT_RE` (helpers/mask-syntax.ts), and `gridLineValue`
  (rules/grids.ts) accept leading `+` and scientific notation.
  - AC: `font-weight:4e2`, `line-height:1e2`, `letter-spacing:2e1`,
    `grid-column:+2`, `g-angle:+45deg`, `bg-size:1e2px`, `bg-position:+10px`,
    `mask-t-1-position:1e1%` resolve on their existing scales; negatives stay
    rejected where the range forbids them; `opacity:5e1` output unchanged.
  - Files: rule-helpers css-value-patterns + tests, mask-syntax, grids.ts,
    affected rule test files. Scope: M.
  - Dependencies: none.

- [ ] **Task 2: slot prefixes reject CSS-wide keywords**
  `resolveStopColor` rejects a CSS-wide color part outright; the color-slot
  handlers (`shadow-color` family, `divide-color`, `scrollbar-thumb/track`,
  gradient `g-*`/`g-*-color`, mask `mask-<edge>-<n>-color`) stop matching
  CSS-wide spellings in every form; full-surface spellings are untouched.
  Flip `globals` off for the slot entries in `stories/_vocab/categories.ts`,
  regenerate vocabulary artifacts, update count/fingerprint guards, and remove
  "CSS-wide keywords" from the slot property pages.
  - AC: `shadow-color:inherit`, `inset-shadow-color:inherit`,
    `text-shadow-color:inherit`, `shadow-outline-color:inherit`,
    `shadow-outline-offset-color:inherit`, `divide-color:inherit`,
    `scrollbar-thumb:inherit`, `scrollbar-track:initial`,
    `g-1-color:inherit`, `mask-t-1-color:inherit` all unmatched;
    `scrollbar-color:inherit` and `box-shadow:inherit` unchanged;
    vocab-merge audit and gen-vocab guards green.
  - Files: helpers/color.ts, shadows/dividers/scrollbars/gradients rules +
    tests, categories.ts, generated artifacts, ~10 property pages. Scope: L
    (mechanical repetition, one behavior).
  - Dependencies: none.

- [ ] **Task 3: contain `rpx` to the spacing scale**
  `bg-size:`, `bg-position:`, `mask-size:`, `mask-position:`, and the mask
  edge stop positions reject the spacing-only `rpx` unit like every other
  length prefix.
  - AC: `bg-size:2rpx`, `bg-position:2rpx`, `mask-size:2rpx`,
    `mask-position:2rpx`, `mask-t-1-position:2rpx` unmatched; `p:2rpx`
    unchanged.
  - Files: backgrounds.ts, masking.ts, helpers/mask.ts + tests. Scope: S.
  - Dependencies: none.

### Checkpoint A
- [ ] Standard suite green, vocab-merge audit green, `bun run verify` green.

### Phase 2: raw escape hatch, family by family

- [ ] **Task 4: borders / outlines / tables brackets**
  Remove the border-style and border-image-repeat keyword gates, the
  outline-width length-type gate, and the border-spacing axis value gates;
  raise the border-width bracket budget to the native 1–4 components; add the
  missing single-component budget to outline-offset.
  - AC: `border-style:[foo]`, `border-style:[solid_dashed]`,
    `border-repeat:[stretch_foo]`, `outline-width:[thin]`,
    `border-width:[3px_4px]`, `border-spacing-x:[10%]` emit verbatim;
    `outline-offset:[1px_2px]` unmatched; existing bare-spelling rejections
    unchanged.
  - Files: borders.ts, outlines.ts, tables.ts + tests. Scope: M.
  - Dependencies: none (policy tasks are independent).

- [ ] **Task 5: svgs / speech / adjustments / containments brackets**
  Marker brackets emit verbatim; voice-balance brackets emit verbatim (no
  numeric gate, no rewrite); cursor, touch-action, color-scheme, and
  container-name brackets emit verbatim (var() forms become writable); svg
  bracket type guards move to bare spellings within native arity.
  - AC: `marker-start:[none]`, `marker-end:[var(--m)]`,
    `voice-balance:[left]`, `voice-balance:[+50]` (emits `+50`),
    `cursor:[var(--c)]`, `touch-action:[var(--t)_pan-y]`,
    `color-scheme:[var(--s)]`, `container-name:[var(--n)]`,
    `container-name:[--card]` (decodes to `var(--card)`) all emit;
    bare-spelling keyword sets unchanged.
  - Files: svgs.ts, speech.ts, adjustments.ts, containments.ts + tests.
    Scope: M.
  - Dependencies: none.

- [ ] **Task 6: gradients / masks / scrollbars brackets**
  Gradient stop position/angle brackets drop the math-function whitelist and
  dimension regex gates; scrollbar-width and scrollbar-gutter brackets drop
  their keyword-literal gates (native arity 1 and 2).
  - AC: `g-1-position:[round(up,_50%,_10px)]`, `g-1-position:[env(safe-area-inset-top)]`,
    `g-9-angle:[mod(400deg,_360deg)]`, `g-1-position:[1e2px]`,
    `scrollbar-gutter:[both-edges_stable]`, `scrollbar-width:[foo]` emit
    verbatim; mask edge stop brackets stay accepting.
  - Files: gradients.ts, helpers/gradient.ts, scrollbars.ts + tests. Scope: M.
  - Dependencies: none.

- [ ] **Task 7: transforms / scrolling / filters / decorations brackets**
  `rotate:[none]` matches like translate/scale; the three timeline-name
  prefixes and timeline-scope accept `[none]`; blur and text-shadow bracket
  type guards move to bare spellings; text-stroke-width accepts bare
  line-width keywords (the dead branch becomes live).
  - AC: `rotate:[none]`, `scroll-timeline-name:[none]`,
    `view-timeline-name:[none]`, `timeline-scope:[none]`, `blur:[50%]`,
    `text-stroke-width:thin` emit; `text-stroke-width:[thin]` unchanged;
    bare `blur:50%` stays rejected.
  - Files: transforms.ts, scrolling.ts, filters.ts, decorations.ts + tests.
    Scope: M.
  - Dependencies: none.

### Checkpoint B
- [ ] Standard suite green, `bun run verify` green.

### Phase 3: alignment repairs

- [ ] **Task 8: uniform `[--x]` decode for the anchor family**
  Remove the anchor-scope literal override so `[--x]` decodes to `var(--x)`
  everywhere; literal names are written bare.
  - AC: `anchor-scope:[--card]` emits `anchor-scope:var(--card)`;
    `anchor-scope:--card` (bare literal) unchanged; multi-item bracket lists
    unchanged.
  - Files: layouts.ts + tests. Scope: XS.
  - Dependencies: none.

- [ ] **Task 9: grammar twins and spacing-scale stragglers**
  object-position gains the same bare `<length-percentage>` fallback as
  bg-position/mask-position; offset-distance and text-indent bare numbers
  move from the fixed n/4-rem ladder to the shared `--spacing` resolver with
  spacing theme keys.
  - AC: `object-position:50%` emits `object-position:50%`;
    `offset-distance:4` emits `calc(var(--spacing) * 4)`;
    `text-indent:4` emits `calc(var(--spacing) * 4)`; `offset-distance:1x`
    and `text-indent:1x` resolve spacing theme keys; vocab tables regenerate.
  - Files: graphics.ts, motions.ts, typography.ts + tests, generated
    artifacts. Scope: M.
  - Dependencies: Task 1 (shared number grammar settled first).

### Phase 4: enforcement, cleanup, documentation

- [ ] **Task 10: policy sweep tests**
  Extend `tests/escape-hatch.test.ts` with two sweeps: every vocabulary
  prefix's bracket spelling accepts a sampled accepted bare value (brackets
  never narrower than bare), and no `--T-*` slot prefix matches a CSS-wide
  keyword in any spelling.
  - AC: both sweeps pass with zero per-rule exclusions beyond the documented
    composed set; sweep fails if a gate is reintroduced.
  - Files: tests/escape-hatch.test.ts. Scope: S.
  - Dependencies: Tasks 2, 4, 5, 6, 7, 8.

- [ ] **Task 11: correctness cleanups**
  Remove the unreachable `strokeWidthValues` lookup and the stale svgs
  comment; retire the dead exported constant if unused; harden
  `applyOpacity` so an invalid modifier cannot pass a color through.
  - AC: no behavior change (assertions unchanged); dead code gone; a direct
    unit test locks the hardened `applyOpacity`.
  - Files: svgs.ts, constants.ts, rule-helpers color-opacity.ts + tests.
    Scope: S.
  - Dependencies: none.

- [ ] **Task 12: documentation, v00 fold, spec retirement**
  Extend the v00 escape-hatch clause (arity tier, uniform `[--x]` decode,
  bare-spelling-only validation); update every touched property page; final
  artifact regeneration and guard sync; fold the completed contract into v00,
  remove the spec, and update `docs/specs/index.md`; remove this plan.
  - AC: doc sweep finds no stale acceptance claims; `bun run verify` green;
    spec and plan removed, index updated.
  - Files: docs/proposals/v00-teacss.md, skills property pages,
    docs/specs/*, docs/plans/*. Scope: M.
  - Dependencies: all previous tasks.

### Checkpoint: complete
- [ ] Every migration row covered by a direct assertion
- [ ] Sweep tests lock both policies
- [ ] `bun run verify` green, pushed to master

## Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Widened number regexes accept spellings a downstream range check mishandles | Med | Task 1 adds negative assertions for out-of-range signed/exponent forms per family |
| Slot CSS-wide removal breaks vocab guards/baselines | Med | Task 2 regenerates artifacts and updates guards in the same commit |
| Raw brackets flip test-asserted rejections someone relied on | Low | Each flip is a named migration row; tests change in the same commit as the resolver |
| Arity budgets misread a native grammar | Med | Budget values cite the CSS spec grammar in the rule comment; sweep test samples multi-component forms |

## Open questions

None — the spec's Decided options section records the chosen option for every
judgment call.
