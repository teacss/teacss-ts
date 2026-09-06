# Shortcuts interface review

## Scope and Coverage

Full review requested on 2026-09-06. **In progress, not an approval of the
whole catalogue.** Scope: every file in `packages-presets/preset-shortcuts`,
all 62 Shortcuts Storybook exports, and supporting demonstrations and tests.
Implementation is authorized for confirmed bugs and useful improvements.

TeaCSS uses Bun, TypeScript, CSS-entry generation, and React Storybook.
Project conventions inspected: `AGENTS.md`, repository README, package README,
the v00 contract, knowledge and memory indexes, published skill entry points,
and the maintenance guide. Preserve colon utilities, suffix conditions,
consumer-owned palette, descriptive part names, and existing dependencies.

References: Radix's [accessibility guidance](https://www.radix-ui.com/primitives/docs/overview/accessibility)
grounds roles, labels, keyboard operation, and focus; its
[styling guide](https://www.radix-ui.com/primitives/docs/guides/styling) separates
component state from application styling; its
[typography system](https://www.radix-ui.com/themes/docs/theme/typography)
provides a reference for consistent metrics. These are review inputs, not an
instruction to copy Radix APIs or its theme into this structural preset.

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | All source triaged; filter/menu fixtures, keyboard filter focus | Selection ownership fixed; catalogue runtime audit pending |
| Layout | All source triaged; 30 nested/directional browser checks | Boundary fixture passed; complete narrow/zoom review pending |
| Writing | Filter story and part of menu story read | Remaining stories and actual action outcomes pending |
| Typography | Source type metrics and prose implementation read | Rendered wrapping and zoom review pending |
| Colors | Structural/color separation source guardrail | Guardrail passed; application palette contrast pending |
| UI | Source surfaces, transitions, reduced-motion guardrail | Guardrail passed; visual states and motion audit pending |

Source triage is not a completed six-domain review. All 67 source files were
read, including commons, registration/types and the private prose rule.
Package metadata and build configuration were read. The following table
tracks component depth; no uninspected story is implicitly cleared.

| Family | Source triage | Story source | Runtime in this review |
| --- | --- | --- | --- |
| alert | Read | Pending | Pending |
| avatar | Read | Pending | Pending |
| badge | Read | Pending | Pending |
| breadcrumb | Read | Pending | Pending |
| btn | Read | Read | Pending |
| card | Read | Pending | Pending |
| carousel | Read | Pending | Pending |
| chat | Read | Pending | Pending |
| checkbox | Read | Pending | Pending |
| collapse | Read | Pending | Pending |
| divider | Read | Pending | Pending |
| dock | Read | Pending | Pending |
| dropdown | Read | Pending | Pending |
| empty | Read | Pending | Pending |
| fab | Read | Pending | Pending |
| field | Read | Pending | Pending |
| file-input | Read | Pending | Pending |
| filter | Read | Read | Ownership, pointer selection/reset, arrow keys passed |
| footer | Read | Pending | Pending |
| frame | Read | Pending | Pending |
| hero | Read | Pending | Pending |
| indicator | Read | Pending | Pending |
| join | Read | Pending | Pending |
| kbd | Read | Pending | Pending |
| list | Read | Pending | Pending |
| listbox | Read | Pending | Pending |
| loading | Read | Pending | Pending |
| menu | Read | Read | Ownership, ArrowDown/Space, visible focus passed |
| meter | Read | Pending | Pending |
| mockup | Read | Pending | Pending |
| modal | Read | Pending | Pending |
| navbar | Read | Pending | Pending |
| otp | Read | Pending | Pending |
| pagination | Read | Pending | Pending |
| popover | Read | Pending | Pending |
| progress | Read | Pending | Pending |
| prose | Read | Pending | Pending |
| radio | Read | Read | Pending |
| range | Read | Pending | Pending |
| rating | Read | Pending | Pending |
| select | Read | Pending | Pending |
| sheet | Read | Pending | Pending |
| site | Read | Pending | Pending |
| stat | Read | Pending | Pending |
| status | Read | Pending | Pending |
| steps | Read | Pending | Pending |
| swap | Read | Pending | Pending |
| table | Read | Pending | Pending |
| tabs | Read | Read | Pending |
| timeline | Read | Pending | Pending |
| toast | Read | Pending | Pending |
| toggle | Read | Pending | Pending |
| tooltip | Read | Pending | Pending |

Commons source triaged: accessibility, chevron, control, layout, overlay,
reset, skeleton, transition, typography, and their index. All nine commons
stories still need runtime review. Supporting prose demonstrations and the
remaining package tests also need detailed review.

## Findings

| # | Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | HIGH | Accessibility | `packages-presets/preset-shortcuts/src/components/filter.ts:16` and `menu.ts:39` | Filter descendant `:has(...)` collapses unrelated outer options to `width:0; opacity:0`; reset and menu indicator selectors read unrelated ancestors | Filter selection/focus matches direct controls; reset and menu indicator match their owning direct parent | Hidden options and false selection cues cross component boundaries. Fixed; browser and emitted-CSS regressions passed |

Open investigation candidates (not confirmed findings): nested table pinning,
native `hidden` versus shortcut display, focus clipping at overflow edges,
long translated controls, and inert navigation/action examples. Reproduce
before deciding whether the implementation or the example needs changing.

## Considered but Rejected

| Location | Candidate | Rejected because |
| --- | --- | --- |
| `src/components/filter.ts:11` | Animate width/margins to smooth collapsing | Existing opacity/scale motion avoids layout-animation cost and already honors reduced motion |
| `src/components/menu.ts:39` | Give the checked owner a higher-specificity selector | `:where(...)` preserves ordinary utility overrides while narrowing ownership |
| `src/components/btn.ts` and shared control metrics | Enlarge every control to 44px | Compact desktop controls are deliberate; target-size spacing and touch/narrow cases need evidence before changing the global scale |

## Verification

- New emitted-CSS regressions failed before the fix: two failures, 16 passes.
- Browser fixture before the fix: outer filter option `width:0px`,
  `opacity:0`; outer reset incorrectly visible; five assertions failed.
- `bun test packages-presets/preset-shortcuts/tests/component-behavior.test.ts packages-presets/preset-shortcuts/tests/guardrails.test.ts`:
  117 passed, zero failures.
- `bun packages-presets/preset-shortcuts/tests/browser-boundaries.ts` in
  connected Chrome: all 30 checks passed after the fix.
- Keyboard fixture: Tab from “Outer selected” to “Outer alternative” restored
  opacity 1 and width 134.781px with native `outline:auto`; the next Tab into
  “Inner option” retained its visible focus and collapsed the outer alternative.
- Rebuilt Storybook: radio pointer selection collapsed only siblings; ArrowRight
  selected React and restored all choices during keyboard focus; button reset
  cleared all pressed states. Menu ArrowDown focused Show drafts with a visible
  outline, and Space updated both `aria-checked` and marker opacity to true/1.
- Initial full `bun run verify`: formatting corrected, then one published-guide
  byte-budget failure (10,778 other tests passed). Condensed existing guide
  wording; its 20 targeted tests now pass. Full rerun passed: **10,779 tests,
  zero failures**, including lint, typecheck, builds, packaging and examples.
- Browser viewport override did not apply (actual `innerWidth` stayed 1749),
  then a stale debugger error interrupted reset. Do not count those attempts
  as narrow-width coverage; recover the test connection before continuing.
- **Not verified yet:** remaining story states, 320px/200% coverage, and theme
  contrast. The repository gate passing does not close these review gaps.

## Verdict

Pending complete coverage. This progress record deliberately issues no final
whole-package verdict; the audit remains active.
