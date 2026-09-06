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
| Accessibility | All source triaged; filter/menu fixtures, keyboard filter and tab focus | Selection ownership and clipped active tab fixed; other interaction states pending |
| Layout | All source triaged; 30 nested/directional checks; 62 stories at 320px | Initial narrow scan complete; OTP/dropdown specimens fixed; zoom/open-state review pending |
| Writing | Filter, menu, btn, radio, tabs, OTP, dropdown and prose story sources read | Remaining stories and actual action outcomes pending |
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
| dropdown | Read | Read | 320/768px long labels fit after specimen fix |
| empty | Read | Pending | Pending |
| fab | Read | Read | Pending |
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
| listbox | Read | Read | Pending |
| loading | Read | Pending | Pending |
| menu | Read | Read | Ownership, ArrowDown/Space, visible focus passed |
| meter | Read | Pending | Pending |
| mockup | Read | Pending | Pending |
| modal | Read | Read | 320px dialog fits; initial focus, invalid form and Cancel focus return passed |
| navbar | Read | Pending | Pending |
| otp | Read | Read | 320/768px cells fit after specimen fix |
| pagination | Read | Pending | Pending |
| popover | Read | Read | 320px open, initial focus, description, Escape/Close and trigger focus return passed |
| progress | Read | Pending | Pending |
| prose | Read | Read; supporting demonstrations pending | 320px page width checked |
| radio | Read | Read | Pending |
| range | Read | Pending | Pending |
| rating | Read | Pending | Pending |
| select | Read | Pending | Pending |
| sheet | Read | Read | All four directions fit at 320px; initial focus, Escape and trigger focus return passed |
| site | Read | Pending | Pending |
| stat | Read | Pending | Pending |
| status | Read | Pending | Pending |
| steps | Read | Pending | Pending |
| swap | Read | Pending | Pending |
| table | Read | Pending | Nested pinning and border ownership fixture passed |
| tabs | Read | Read | 320px End/Home scroll selected trigger into view |
| timeline | Read | Pending | Pending |
| toast | Read | Read | Pending |
| toggle | Read | Read | Wrapped-input missing focus reproduced; source fixture and rebuilt Storybook now outline track |
| tooltip | Read | Read | Pending |

Every family above also received an initial 320px page-width check. The 61
non-prose stories (287 specimens) received a heuristic control-clipping scan;
prose's four specimens currently have page-width coverage only. This scan does
not prove accessible names, popup states, contrast, zoom, or keyboard behavior.
"Pending" in the table means deeper runtime review remains.

Commons source triaged: accessibility, chevron, control, layout, overlay,
reset, skeleton, transition, typography, and their index. All nine commons
stories received the same initial 320px scan; semantic, interaction and visual
review remains. Supporting prose demonstrations and the remaining package
tests also need detailed review.

## Findings

| # | Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | HIGH | Accessibility | `packages-presets/preset-shortcuts/src/components/filter.ts:16` and `menu.ts:35` | Filter descendant `:has(...)` collapses unrelated outer options to `width:0; opacity:0`; reset and menu indicator selectors read unrelated ancestors | Filter selection/focus matches direct controls; reset and menu indicator match their owning direct parent | Hidden options and false selection cues cross component boundaries. Fixed; browser and emitted-CSS regressions passed |
| 2 | HIGH | Layout | `stories/shortcuts/components/otp.stories.tsx:20`, `dropdown.stories.tsx:5` | Six 36px OTP cells overflow their narrow specimen; max-content dropdown buttons require horizontal scrolling to read a label | Six-cell specimen uses 28px cells and 4px gaps below sm, preserving 32px desktop cells; panels fit their owner and long button labels wrap | At 320px the last code digit was clipped; long action text exceeded the frame. Fixed in the examples, without changing preset defaults |
| 3 | HIGH | Accessibility | `stories/shortcuts/components/tabs.stories.tsx:52` | End selects and focuses Settings but leaves its right edge at 305.97px outside the list ending at 271px | Explicit nearest-edge scrolling after keyboard selection | The focused control must remain visible. Browser now reports scrollLeft 36 and right edge 269.97px; Home returns to Overview |
| 5 | HIGH | Accessibility | `packages-presets/preset-shortcuts/src/components/toggle.ts:7` | Wrapped input is keyboard-focused at 0×0px while its visible track has `outline:none` | Compose the existing `focus-proxy` so direct native-input focus outlines the track | A keyboard user otherwise cannot locate this switch's focus. Failing emitted-CSS test established the missing rule; the source browser fixture now reports track `outline:auto` with 2px offset |
| 4 | MEDIUM | Layout | `packages-presets/preset-shortcuts/src/components/table.ts:25` | Outer pinning and row-border selectors reach independent nested tables | Match directly owned sections/rows/cells for pinning and direct cells for row borders | Inner header/footer/row header incorrectly became sticky, and its cells gained the outer row's border. Fixed; base typography and utility specificity unchanged |
| 6 | MEDIUM | Accessibility | `stories/shortcuts/components/popover.stories.tsx:51` | Opening the dialog-role popover leaves focus on its trigger and its description unassociated | Native open toggle focuses Close; `aria-describedby` connects the visible paragraph | Aligns the dialog demonstration with Radix's focus-managed popover pattern. Pointer/Enter opening, Escape/Close dismissal and focus return passed at 320px; native light-dismiss remains unchanged |

Open investigation candidates (not confirmed findings): native `hidden`
versus shortcut display, focus clipping at overflow edges,
long translated controls, and inert navigation/action examples. Reproduce
before deciding whether the implementation or the example needs changing.

## Considered but Rejected

| Location | Candidate | Rejected because |
| --- | --- | --- |
| `src/components/filter.ts:11` | Animate width/margins to smooth collapsing | Existing opacity/scale motion avoids layout-animation cost and already honors reduced motion |
| `src/components/menu.ts:39` | Give the checked owner a higher-specificity selector | `:where(...)` preserves ordinary utility overrides while narrowing ownership |
| `src/components/btn.ts` and shared control metrics | Enlarge every control to 44px | Compact desktop controls are deliberate; target-size spacing and touch/narrow cases need evidence before changing the global scale |
| `src/components/tabs.ts:5` | Remove horizontal scrolling and wrap every tab list | Horizontal scrolling is appropriate when active keyboard selection is kept visible; fixed the demo focus path instead |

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
  This gate belongs to the first ownership slice (`631567e8`).
- Browser viewport override did not apply (actual `innerWidth` stayed 1749),
  then a stale debugger error interrupted reset. Do not count those attempts
  as narrow-width coverage. Recovered with `bun packages-presets/preset-shortcuts/tests/story-browser.ts`:
  an iframe gives an independently measured content viewport. Read its actual
  `innerWidth` on each visit (320 in all 62 initial story checks).
- New narrow-specimen guards failed before their fixes: 99 passed, three
  failed. After fixes, all 102 guardrail tests passed. Demo-class validation
  passed for 1,688 authored and 4,038 rendered class tokens.
- Browser after fixes: OTP and dropdown clipping scans report no flags at
  320px and 768px; desktop OTP cells remain 32px square. Tabs End reveals
  Settings completely, Home reveals Overview. Other tabs intentionally remain
  in the horizontally scrollable strip; the scanner flags these for manual
  review rather than treating every offscreen tab as a defect.
- Full repository gate for the second narrow-layout slice passed: **10,782
  tests, zero failures**, plus lint, typecheck, builds, packaging and examples.
- Nested table regressions: emitted-CSS test failed first; four browser checks
  failed before the fix. After the fix, the fixture passes all 36 checks;
  outer header/row header remain sticky, inner sections/cells remain static,
  and inner cells no longer receive the outer row's border. The relevant
  behavior/guardrail pair passes all 121 tests. Full gate passed for this slice:
  **10,783 tests, zero failures**, plus lint, typecheck, builds, packaging and examples.
- **Not verified yet:** remaining story states, 320px/200% coverage, and theme
  contrast. The repository gate passing does not close these review gaps.
- Focus slice: the wrapped-toggle regression failed first; source fixture and
  rebuilt Storybook now expose `outline:auto` and `outline-offset:2px` on the
  visible track during native Tab navigation. Popover pointer/Enter opening
  focuses Close, and Escape/Close dismissal returns focus to its trigger.
  Full gate passed: **10,784 tests, zero failures**, plus lint, typecheck,
  builds, packaging and examples.

## Verdict

Pending complete coverage. This progress record deliberately issues no final
whole-package verdict; the audit remains active.
