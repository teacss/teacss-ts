# Code mockup interface review

## Scope and Coverage

Full `better-interface` review and requested implementation, 2026-09-06.
Scope: `mockup-code`, its metadata/body parts, and the first two mockup
Storybook specimens. `mockup-phone` and the shared specimen/code-panel UI are
excluded. This is a static CSS presentation component, not a live terminal;
empty output, installation output, and an error line are covered. No loading
interaction or animation is introduced.

Stack: Bun, TeaCSS Standard plus structural Shortcuts, React and Storybook.
Conventions inspected: `AGENTS.md`, root and package READMEs,
`docs/proposals/v00-teacss.md`, `docs/guides/maintaining.md`,
`docs/guides/storybook-gallery.md`, and the standalone TeaCSS skill guide.
The implementation retains colon utilities, suffix conditions, consumer-owned
colors, and existing class names. `mockup-code-body` is additive.

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | Named scroll regions, actual arrow-key scrolling, visible focus, working anchor, empty fixture | One finding resolved; screen-reader testing not claimed |
| Layout | Computed row/gutter widths, 320px preview, RTL, 200% text-sizing fixture, nested ownership | Three findings resolved |
| Writing | Installation/output copy, action label, error text, specimen captions | One finding resolved |
| Typography | Monospace code, metadata sizing, line height, title wrapping, text resizing | Clear after layout fixes; code uses unitless leading |
| Colors | Consumer theme tokens and computed light/dark text/background pairs | One consistency finding resolved; measured pairs exceed 4.5:1 |
| UI | Header/body boundaries, padding, radius, error highlight, static behavior | One finding resolved |

## Findings

This consolidated list bounds the implementation. Locations refer to the
resulting files; Before records the inspected pre-change implementation.
All seven findings below are resolved.

| # | Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | HIGH | Layout | `packages-presets/preset-shortcuts/src/components/mockup.ts:32` | Header did not wrap; title used `truncate`. At 320px, the first title occupied only 3.84px. | Header/actions wrap and title uses `overflow-wrap:anywhere`. Long action labels wrap in the consuming example. | Metadata remains readable at narrow widths and enlarged text sizes. |
| 2 | MEDIUM | Layout | `packages-presets/preset-shortcuts/src/components/mockup.ts:37` | Root was the scroller; independent pre widths measured 382px, 757.61px and 581.20px. | An independent body uses one intrinsic grid track; final long-example rows all measure 745.98px while the root stays 574px wide. | Header stays stationary and short highlighted lines cover the entire scroll canvas. |
| 3 | MEDIUM | Layout | `packages-presets/preset-shortcuts/src/components/mockup.ts:50` | Only prefixed rows reserved the 32px prefix width; an unprefixed line began 32px earlier. | Every directly owned row reserves a 3ch column and 2ch gap. | Prompts, numbered lines and plain output share one code origin. |
| 4 | MEDIUM | Accessibility | `stories/shortcuts/components/mockup.stories.tsx:28` | Root scrollers had no explicit keyboard focus or accessible region name. Browser-default scrolling behavior varied with descendants. | Labeled sections have `tabIndex={0}`; the body keeps its native outline inset by 4px. | Scrolling is discoverable and explicitly keyboard-operable; this does not claim the original was inaccessible in every browser. |
| 5 | LOW | UI | `packages-presets/preset-shortcuts/src/components/mockup.ts:17` | Root `p-y:5` left a 20px band above the header. | Roots with a body remove outer vertical padding; body and header own their spacing. | The header meets the frame and the surface reads as one component. |
| 6 | LOW | Writing | `stories/shortcuts/components/mockup.stories.tsx:13` | Captions discussed truncation; output explained indentation instead of showing a realistic result. | Short installation output, an explicit error, keyboard guidance and “Jump to command”. | The specimen demonstrates use and its action accurately describes the destination. |
| 7 | LOW | Colors | `stories/shortcuts/components/mockup.stories.tsx:4` | Foreground/background tokens were inverted for the code surface; the error fill used a foreground-role token. | Card/on-card tokens, muted prefix ink, and red-100 with destructive foreground for the explicit error. | Theme roles are clearer while the preset remains color-free. No previous contrast failure is asserted. |

## Considered but Rejected

| Location | Candidate | Rejected because |
| --- | --- | --- |
| `mockup-code-header` | Decorative window-control dots | They would suggest unavailable window actions and add no code-reading benefit. |
| `mockup-code-body` | Add a syntax-highlighting dependency | This generic structural preset also presents terminal output; syntax parsing and coloring remain consumer responsibilities. |
| `mockup-code-actions` | Introduce a new clipboard implementation | The existing anchor already has a real target, and the shared Storybook code panel already supplies working Copy. New clipboard state is outside this layout correction. |
| Legacy `mockup-code > pre` | Require immediate markup migration | The additive body provides the improved layout without removing existing direct-child usage. |

## Verification

Passed:

- `bun test packages-presets/preset-shortcuts --only-failures`: 133 tests.
- `bun test scripts/teacss-skill-references.test.mjs --only-failures`: 20 tests;
  the new guidance remains inside the published guide's size budget.
- `bun packages-presets/preset-shortcuts/tests/mockup-browser.ts`, then open
  its printed URL: 14 computed checks pass at 1280px and 320px. Open
  `?large=1` at 320px: all 14 pass with the root font changed from 16px to
  32px. This is text resizing, not browser page zoom.
- Fixture coverage: common row width, missing prefixes, stationary header,
  self RTL, legacy direct children, empty output, unowned nested pre,
  consumer overrides, focused scroll region, and no page-wide overflow.
- Storybook `shortcuts-components--mockup`: inspected at 1280px and 320px;
  the final 320px roots stay 220px wide without root overflow. Long metadata
  wraps completely. Both light and dark themes were visually inspected.
- Focus the second code region and press ArrowRight: `scrollLeft` changes
  from 0 to 40px; focus stays on the region with a native 1px auto outline
  and -4px offset. Activate “Jump to command”: the URL fragment and actual
  focus move to `mockup-install-command`.
- Computed foreground/background pairs were converted to relative luminance
  (Lab D50 adapted to D65 when needed). Approximate contrast ratios:
  light code 17.72:1, prefix 5.92:1, error 12.21:1;
  dark code 16.91:1, prefix 9.55:1, error 13.59:1.
  Metadata/action text is at least 14.42:1 light and 12.35:1 dark.

- `bun run audit:story-structure && bun run audit:stories && bun run audit:learning`:
  no issues; all 469 learning pages pass.
- `bun run verify`: passes, including dependency/lint/type/build/packaging/example
  checks and 10,768 tests across 344 files. The first run caught the guide-size
  budget; repeated prose was condensed and the full gate rerun successfully.

Not verified: WebKit/Firefox rendering, actual screen-reader announcements,
forced-colors emulation, and browser-native 200% page zoom. No cross-browser
or formal accessibility-conformance claim is made.

## Verdict

Approve
