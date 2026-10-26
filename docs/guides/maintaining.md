# Maintaining This Repository

Operational guidance that does not belong in `AGENTS.md`.

## Documentation

- Put durable decisions in `docs/memory/`, approved future contracts in
  `docs/specs/`, and procedures in `docs/guides/`.
- Put reusable implementation findings in `docs/knowledge/`; distinguish
  observed behavior from proposed rules. Keep completed migration narratives
  in Git history.
- `docs/proposals/v00-teacss.md` is the only current-state design record.
  Update it when behavior ships; rely on Git for its history.
- Use lowercase ASCII kebab-case filenames. Each documentation folder has an
  `index.md`; update it when files move.
- Keep relative links valid from the source file's directory.
- Treat `skills/` as a self-contained external guide. It must not depend on
  repository source, Storybook, maintenance commands, or files outside that
  tree.

### TeaCSS Skill writing

`skills/teacss` is shared with the downstream plugin repository
`github.com/teacss/skills`, which syncs it by diff. Since 2026-10-14 both
repositories start from the downstream text at `8870d47`. Keep the diffs small:

- Write for a model that reads the Skill cold, in the middle of a task. Use whole
  sentences with one idea each. Do not write slash lists such as
  `tokens/scanning/groups` or fragment chains.
- Say what each rule applies to: the element, the condition, the breakpoint.
  Give numbers with units and the width where they hold, such as `32px from sm`.
  Put "only" and "never" next to the word they limit.
- Put the common case first and exceptions after it. Leave out implementation
  detail such as watchers, timers or selector assembly, unless the reader must act on it.
- Every example class must match a rule in the shipped engine. An example of a
  wrong spelling is allowed when its sentence says it is wrong.
- Keep file names and heading anchors stable; the references link to each other
  by anchor. Add a section instead of moving one, and rename only together with
  every link.
- Keep `SKILL.md` an entry point of about 1,100 words; details belong in
  `references/`.
- Write contracts as tables and examples as `html` or `ts` blocks with complete
  static tokens.
- When behavior changes, update the reference section that owns the subject and
  the upgrade guide in the same commit, and name both in the commit message.
- Every release, prerelease included, carries its user-visible changes into the
  Skill in the release-prep PR: the `From <previous>` section of
  `references/upgrading.md`, the reference section that owns each change, and the
  version sentence in `SKILL.md`. A change recorded only in
  `docs/guides/upgrading-to-*.md` is not done; the downstream repository syncs
  `skills/teacss` alone.
- Do not use internal project names such as Yiplex or Astrosim. A migration
  written for one product names that product in its heading.

## Verification

Start with the smallest relevant check and run the full gate before submitting
any change, including documentation-only changes:

```sh
bun run verify
```

This release gate audits dependencies, lint, types, dependency-ordered builds,
packages, examples, and tests.

Use the Bun version pinned in `package.json` (`bun@1.4.3`) and install with
`bun install --frozen-lockfile`. Packaging uses that Bun's bundler and gzip
implementation at level 9, logs the toolchain and consumer SHA-256, and retains
the frozen raw/gzip budgets. Host Node's zlib is not used for size acceptance.

Before a release, install the browsers for the pinned Playwright dependency and
run the automated root-color, spacing and Official fragment matrices:

```sh
bunx --no-install playwright install chromium firefox webkit
bun run check:browser
```

This reuses `theme-browser.ts`: all routes in Chromium, Firefox and WebKit,
including `/contrast-dense`, the
data-dense color profile's usage pairs for `ink`, `lime`, the state defaults and
every family in both modes. It fails on missing or
failed assertions and writes engine versions and counts to
`.cache/browser-checks/report.json`. The release command runs this gate after
`verify`; ordinary `verify` does not require installed browsers.

Standard also runs `spacing-browser.ts` (12 output modes, logical/physical axes,
shortcut conditions, reverse, local overrides and real hover) and
`regressions-browser.ts` (raw/minified, with/without layers: compiled string
content, important text, reserved container names and additive animation merging).
Their reports are `spacing-report.json` and `regressions-report.json` in the same directory.
The regression fixture also records single-stop `linear()` support, native CSS
assignment and generated declarations, and sampled Web Animations output. Draft
support may advance without failing the gate, but accepted values must produce
the specified constant output. Two-stop controls and malformed values remain
mandatory assertions; see the [easing investigation](../knowledge/linear-easing-single-stop.md).
It also covers `steps()` boundaries, all positions, Bézier overshoot, escapes,
comments and substitutions. Calculated Bézier x regression cases compare generated
output with independent, spec-equivalent literal curves and sample both timing
properties in every output mode; helper tests also check repeated optimizer passes.
The original native support probes remain separate. Calculated range/type support gaps are observations;
the known Firefox count-clamping failures are logged and saved explicitly as
`knownDiscrepancies`, with actual and expected samples. See the
[steps/Bézier audit](../knowledge/steps-and-cubic-bezier-easing.md).

The authored integration gate, `check-authored-easing-browser.mjs`, builds real
Vite and Rsbuild fixtures without Standard and samples their easing output in
all three engines. Its report is
`.cache/browser-checks/authored-easing-report.json`. Native Vite Lightning CSS
imports are mandatory regressions with and without minification. Every
integration path must preserve x clamping, y overshoot and invalid literal
controls. See the [authored-CSS audit](../knowledge/steps-and-cubic-bezier-easing.md#authored-css-exposure).

The same command also runs `check-official-browser.mjs`, reusing
`fragments-browser.ts`, `popover-browser.ts`, `tabs-browser.ts`,
`background-pattern-browser.ts` and `geometry-browser.ts`. It checks 12 generated-CSS modes
per fixture, real Tab/pointer focus, forced-color outlines, important overrides,
writing modes, root font and `--spacing` changes, native placement and explicit portal/viewport
ownership. Tabs cover bounded strips, focus scrolling, LTR/RTL and the 767/768px
breakpoint. Versions, assertions and screenshots remain in
`.cache/official-browser-checks/`. WebKit forced-color emulation retains computed
shadows; validate the system outline rather than requiring a shadow reset.
Background patterns additionally compare all twelve images against independent
CSS pixels, including DPR 2, and check optional paints, invalid values,
1023→1024→1023px recovery, separate size/image overrides, selection and native
Tab/pointer input. Reports record unsupported forced-color capabilities explicitly.
Geometry screenshots each chevron direction, an open-rotated chevron and LTR/RTL
breadcrumb separators at `--spacing:1.5rem`, requiring painted ink bounds within 1px
of their square's centre. Popover placement opens all twelve modifiers in LTR,
document RTL and popover-only RTL (an LTR root, which only `self-` keywords follow),
in layered and unlayered output, at 1280×900 with a transform-free anchor and a
shortened panel, then checks the side, the 8px gap and flush start/end edges.

Storybook's four roots default to expanded via `collapsedRoots: []`; only roots
are expanded. Follow the [gallery verification](storybook-gallery.md#official-pattern-comparisons-and-navigation)
for both development and static manager/preview checks, including manual collapse
surviving globals updates and full reload restoring defaults.
The Official button matrix separately probes native held-Space `:active` support.
Firefox 155 on macOS dispatches keyboard clicks without that visual state.
Keyboard activation remains required in every engine; active colors are checked
when the state exists, alongside unconditional pointer and emitted-selector checks.

The Storybook polish check also exercises the actual introduction, installation,
breadcrumb and sheet pages. It checks prose and code fonts, material borders in
both surface styles, the introduction's primary-900 action and pressed state,
and sheet scrims and shadows. Keep these page checks alongside the core fixtures:
authored utilities can override a correct Official component.

Native fixtures explicitly restore trigger focus on Escape/close because pointer focus
differs across engines. They are adapter samples, not a framework runtime test.

Run `docs:build` and `verify` sequentially: the focused documentation build
recreates package output and cannot share its build directories with release
packaging checks. Rebuild all packages via `verify` after a documentation build.

### History-informed change checks

For resumed requests and migrations, compare current implementation with the
latest explicit decision before editing. Record only the missing delta. For a
rename, state its exact old/new mapping and whether packages, parts, variables
or Storybook IDs change; do not bundle unrequested behavior changes.

For upstream CSS extraction, compare call sites, DOM/state ownership and existing
Official first. Keep application palette and JavaScript out of shared structure.
Test unchanged defaults against the prior CSS, plus opt-in and nested behavior.
For visual fixes, inspect emitted selectors, computed styles and painted/focus
behavior separately; the additional manual browser checks below complement the
automated release matrix.

Reuse component naming and guardrail tests and existing browser fixtures instead
of adding a second audit system.

Before expanding `skills/`, run `bun test scripts/teacss-skill-references.test.mjs`.
It checks runnable examples, self-contained links (including the published
entry pages and heading anchors) and budgets: primary references
under 150,000 bytes (raised from 100,000 on 2026-10-09), each under 18,000; entry under 5,000; property references under
350,000 total and 45,000 each. Measure proposed additions and remove duplicate
explanations with room for the change, not one word at a time after a full build.
Preserve useful examples and contracts; moving text within primary references
does not reduce their combined budget. Keep historical evidence and contributor
procedures here, not in the published skill. Review realistic task scenarios too:
the validator cannot prove sound agent decisions.

Useful focused checks:

| Change                        | Check                                                                        |
| ----------------------------- | ---------------------------------------------------------------------------- |
| Standard rules                | Affected `bun:test` file or `bun run test:rules`                             |
| Built CLI or VS Code behavior | `bun run build` before the smoke test                                        |
| Documentation only            | Local-link and folder-index checks                                           |
| Generated content             | `bun run check:generated`                                                    |
| Storybook                     | Commands in [Authoring a Standard Gallery Page](storybook-gallery.md#verify) |

`bun run test` runs the static test gate alongside the Bun suite. The gate checks
each package for test declarations and assertion calls outside `.skip`/`.todo`
suites, and rejects committed `.only` calls in tests across the repository,
including scripts and stories. It parses JavaScript and TypeScript test files
so comments and fixture strings cannot stand in for coverage. This is a static
safeguard, not proof of runtime reachability or assertion quality. Keep rule tests
explicit and assert real CSS or matching output; rejection tests should assert
that the token is unmatched, not just absent from one CSS layer.

For absolute `@source` regressions, use an OS temporary directory outside the
config resolution base and instrument native directory reads and returned entry
counts. Canonical ordinary ancestors must avoid native listing. Necessary
one-level name queries may list a parent or filesystem root to preserve link
names, exact file identity or sibling order. Assert that unplanned entries never
reach crawler metadata or directory descent. Simulate input-preserving native
canonical results, metadata errors and non-ASCII names to verify filtered native
fallback without losing source files. Exact files must survive incidental `stat`
errors. Reads inside positive prefixes and explicitly followed source symlink
targets remain allowed. Use controlled callbacks to verify that excluded links
cannot authorize reads on concurrent branches. Cover escaped coordinates,
case-sensitive matching on case-insensitive volumes, leading aliases, cycles,
overlapping parent/child CSS order and native sibling order. Compare output and
dependencies as well as filesystem calls. Keep the config base inside the
workspace when resolving workspace presets. Remove each fixture in `finally`.
Pure Windows path-planner checks and simulated canonical APIs do not establish
native Windows, Linux casefold or SMB traversal compatibility.

For shortcut layout regressions, run
`bun packages-presets/preset-official/tests/browser.ts` and open its printed
localhost URL in Chromium. The page reports computed-style assertions for
resizing, RTL, nested components, and conditional overrides. Repeat with
DevTools' forced-colors emulation enabled and reload; native checked marks and
outlined non-native toggle thumbs must remain visible. This browser check is
manual and complements, rather than runs inside, `bun run verify`.
Check the radio specimens in WebKit as well, below and above the 768px
breakpoint. Compare the painted dot and ring centers, not only their layout
boxes: a 7px dot inside a 16px ring can snap half a pixel off-center in normal
flow even when computed geometry is symmetric.

Also run `bun packages-presets/preset-official/tests/browser-boundaries.ts`
and open its URL for self/nested direction and nested part-ownership checks.
Its results cover select, badge, breadcrumb, tooltip, steps, timeline, chat,
swap, affix, field errors, and side-card media using actual computed CSS.
Repeat in Chromium, Firefox and WebKit at 640px and 1280px with both motion
preferences. Re-run `window.checkModifierContracts()` after changing conditions;
use real focus and hover on `[data-contract-hover]` specimens and check
`window.checkHoverModifierContracts()` on entry and exit. Include forced colors.
The main fixture also measures dropdown caps and modal/sheet footer geometry
across viewport sizes, root font sizes, spacing scales and LTR/RTL, and checks
native disabled fieldset/legend behavior on wrapped toggles.
It checks text controls and plain, grid and nested input shells at 320/768px,
root font sizes 16/32px and `--spacing` .125/.225/.25rem, including unchanged default heights.

For display and hidden-state changes, run
`bun packages-presets/preset-official/tests/hidden-browser.ts` and inspect
`#results` in Chromium, Firefox and WebKit:

| Route | Contract |
| --- | --- |
| `/` | Full preflight (`preflight: true`) protects hidden elements. |
| `/?preflight=on-demand` | On-demand preflight provides the same protection. |
| `/?preflight=0` | Ordinary component, utility, third-party and inline display styles can override native hiding; the application owns protection. |
| `/?preflight=0&reset=app` | Application-provided hiding rules restore protection. |

Repeat each route with `minify=1`, `layers=1`, and both query parameters to check
LightningCSS output and CSS layers. The fixture covers ordinary display overrides,
SVG, and `until-found` under authored `display:none`. Protected routes keep real
transitions enabled: Modal/Sheet must enter an animation before dynamic hidden
cancels it in the same frame. Compare `until-found` and special tags with native
elements of the same type. Check real Tab navigation, fragment recovery and
`beforematch`; then use the browser's Find panel to search for
`TeaCSS until found search target` and verify that it becomes visible.
`window.find()` is not a substitute for the native Find panel.

The Official matrix passes in Chromium 153.0.8010.54, Firefox 156.0 and WebKit
26.6. Native customizable-select assertions run only where the browser exposes
the feature; unsupported engines retain their native select. Desktop Chrome's
Find panel also restores the hidden-until-found Card. These results establish
behavior in the tested engines, not every browser version.

For Standard's global reset, run
`bun packages-presets/preset-standard/tests/preflight-browser.ts`. Its browser
checks cover native elements, utility overrides, prose/Official composition,
and native-control preservation. Repeat under forced colors, then use Tab to
verify a visible native focus indicator and Space to toggle the checkbox.

For global html role/scheme selection, run
`bun packages-presets/preset-standard/tests/theme-browser.ts`. Check full,
on-demand, disabled preflight, literal mode names, root aliases, explicit
`preflightRoot`, all seven role variables, six CSS candidate lists, site-bound focused and actual
focus outlines. Descendant role/scheme/alias markers must be ignored; dynamic
root changes and node moves must preserve the global selection. Optimize routes
with the same LightningCSS version as build adapters and inspect
`window.regionResult` in Chromium, Firefox and WebKit.

The DEFAULT-scale routes retain explicit custom-value and disabled-preflight
coverage. `--scaling` and its routes were removed in 0.7.2; `--spacing` is the only
distance knob; Standard unit tests assert that a responsive html override sits
after the zero-specificity default, and Official fixtures drive `--spacing` directly.
Record exact routes, viewport transitions, engine versions and results after
running the fixtures; starting their servers does not establish passing checks.

For Standard property composition, run
`bun packages-presets/preset-standard/tests/rules-browser.ts`. Visit all printed
routes and inspect `window.ruleResult`. Hover `#hover`, call
`window.runRuleHoverChecks(true)`, move away and call it with `false`; both states
must pass. The fixture checks shorthand overrides, child spacing/divider
specificity, malformed declaration rejection and named animations. Unsupported
properties are listed separately and are not counted as successful assertions.
The same fixture samples spin/spinner timing and parameter overrides. Emulate
both motion preferences and call `window.runRuleMotionChecks()` after each change.

For 0.6.1 divider composition, run
`bun packages-presets/preset-standard/tests/dividers-browser.ts` and inspect
`window.dividerResult` on all 11 printed routes. Use real hover on the fixture's
hover specimen, then call `window.runDividerHoverChecks(true)` on entry and
`window.runDividerHoverChecks(false)` on exit. Check zero-width restoration,
color/style overrides, outer shortcut conditions, nested containers, all four
axes, preflight modes, layers, custom prefixes and optimized output. Chromium
153.0.8010.54 and WebKit 26.6 each passed 591 assertions per route, including
eight hover checks (13,002 total).

For Official commons, run
`bun packages-presets/preset-official/tests/commons-browser.ts` and inspect the
JSON in `#results` after load. Exercise all 12 combinations of query parameters
`preflight=1|on-demand|0`, `layers=0|1`, and `minify=0|1` at viewport widths
320, 767, 768 and 1280px. The fixture checks
media sizing, inline display, content bounds, surface overrides, physical/logical
scroll axes, nested writing modes and all eighteen numbered typography shortcuts.
Typography checks cover metric overrides, breakpoint transitions, root text sizes
16/32px and spacing scales 1/.5. Heading 2x/3x leading follows spacing; the other
metrics retain their theme references. Inspect `logicalOverflowSupported`
separately when repeating in engines without logical overflow support.

For the six paired sizing groups, run
`bun packages-presets/preset-standard/tests/sizing-browser.ts` at a viewport at
least 1024px wide. Inspect `window.sizingResult` on `/`, `/optimized`, `/layers`,
and `/layers-optimized`. Each route checks 1,260 computed values covering
individual and combined axis overrides, importance, responsive conditions,
viewport units, physical/logical composition, and nested writing modes. Compare
the specimens before and after `cn()` merging as well as the generated CSS.
Chromium 153.0.8010.54, Firefox 156.0 and WebKit 26.6 each passed all four routes
(5,040 checks per engine).

For global shadow templates, run
`bun packages-presets/preset-standard/tests/shadow-theme-browser.ts`. Inspect
`window.shadowThemeResult` across all routes in Chromium, Firefox and WebKit.
Check stable global templates across role changes, local colors, raw values, mode conditions,
shortcuts, `@apply`, child/pseudo targets, DOM mutations and disabled preflight.
Hover `#hover`, call `window.checkShadowHover(true)`, move away and call it with
`false` to verify conditional raw shadow replacement and restoration.
Each fixture server remains running until stopped; HTTP success alone
does not establish a passing browser report.

The previous 0.6.0 color-region fixture passed 1,273 assertions per engine in
Chromium 153.0.8010.54, Firefox 156.0 and WebKit 26.6. Those historical results do
not validate 0.6.2's html-only model. The old scope boundaries and invalidation
helpers are removed from the color path; do not retain them to satisfy historical
snapshots. Unrelated explicit scope conditions keep their existing semantics.

The earlier rule fixture passed 332 assertions per engine, including real hover;
the shadow fixture passed 675 plus hover entry/restoration checks across nine
routes. Re-run affected fixtures against the current source before recording new
acceptance results. The reset/migration fixture passed 58 assertions in Chromium
and WebKit, both normally and with forced colors enabled.

For root language conditions, run
`bun packages-presets/preset-standard/tests/language-browser.ts` and open every
printed route in Chromium, Firefox, and WebKit. Inspect `window.languageResult`;
then hover the individual and group examples with root `lang="zh"`, `lang="ZH"`,
`lang="zh-cn"`, and `lang="zh-CN"`. Both opacity and outline must switch only
for the complete root tag, ignoring ASCII case.
The fixture covers independent complete tags (`zh`, `zh-CN`, `zh-Hans`,
`zh-Hans-CN`), extlang/script/region/variant/extension/private-use/grandfathered
forms, mixed-case conditions and root values, direct multilingual hiding, dynamic root changes, local language,
condition composition, `@apply`, CSS Modules, and full/on-demand/disabled/optimized
preflight paths.

The complete-tag fixture passed 34,704 assertions across Chromium 153.0.8010.54,
Firefox 156.0, and WebKit 26.6: 11,568 per engine across seven routes, including
56 real hover/group-hover checks per engine. Language guards need no extra
preflight rules.

Run `bun packages-presets/preset-standard/bench/language.bench.ts --serve` for
CSS sizes and a reproducible `/baseline` versus `/language` comparison; invoke
`window.runLanguageBenchmark()` on each page in the same browser. The baseline
has 66 unconditional rules; language adds 66 `zh` rules to the same 1,000
elements. The measurements below are pinned to the record and `zh-HK` fixture at commit `538c4f30`;
they do not measure the current tag validator. Raw CSS measured 1,616 → 8,014 bytes; LightningCSS output was
1,458 → 7,519 bytes (gzip 327 → 624 bytes).

| Engine | Baseline median | Language median |
| --- | ---: | ---: |
| Chromium 153.0.8010.12 | 1.70 ms | 2.10 ms |
| Firefox 156.0 | 2 ms | 3 ms |
| WebKit 26.6 | 3 ms | 3 ms |

Measured on Apple M2 Max, macOS 15.8, Bun 1.4.2, LightningCSS 1.33.0,
1280×720 at DPR 1. Samples alternate root `en`/`zh-HK` after five warmups;
the table reports 30-sample medians. Each sample measures the mutation plus
three computed-style reads per element, with correctness checks outside the
timed interval and frames between samples. Paint is excluded. Firefox/WebKit
timers have approximately 1 ms resolution; equal medians do not prove zero cost.

For long-form typography, run
`bun packages-presets/preset-official/tests/prose-browser.ts`. Check its results
in Chromium and WebKit at desktop and narrow widths. It covers semantic utility
overrides, nested exclusions, code scrolling, media proportions, tables,
Chinese glyph/measure/refinement order, ruby, vertical code and RTL quotations.

### Standard documentation contract

Standard vocabulary, completion, Storybook, and the published property
references describe one executable contract:

- `bun run gen:vocab --check` rejects documented tokens that emit no CSS.
- `scripts/preset-autocomplete.test.mjs` checks that published prefixes
  produce valid completion results.
- `scripts/teacss-skill-references.test.mjs` checks every documented property
  example against the Standard generator.
- `bun run gen:skill` refreshes the generated flat property index;
  `bun run check:generated` rejects stale output.

When a rule gains an accepted form, update its authored vocabulary and
autocomplete metadata in the same change.

For fixed Classes policy changes, use `bun run gen:merge` and check the generated
manifest. The Standard private policy owns the source; classes consumes only
compiled descriptors and deletion rows. Keep the historical pure-pair fixture
and multi-token sequence tests. See [the migration guide](upgrading-to-0-6.md#2-classes-与-recipe)
for API removal and library identity checks, and the
[Classes benchmark guide](../../packages-engine/classes/bench/README.md)
for historical equivalence and performance acceptance.

## Dependencies

The repository has no Dependabot configuration or GitHub CI workflow. Review
dependency updates manually and run `bun run verify` locally before merging
or pushing `master`.

Update both `typescript` and `typescript-7` aliases deliberately:
TypeScript 7 runs the CLI typecheck, while TypeScript 6 remains for tools
that import the legacy compiler API.

The dependency audit has no active advisory allowances. Prefer patched
lockfile versions within each parent's semver range. Do not force a single
root override across incompatible dependency majors. Any exceptional allowance
must identify exact versions and dependency paths and be removed once patched
releases are available.

Nx and `@nx/js` require 23.2.1 or later to fix
[migration extraction](https://github.com/advisories/GHSA-hrvq-x7jp-36xv).
The `smol-toml@1.9.0` override fixes
[quadratic TOML parsing](https://github.com/advisories/GHSA-r4xh-jqrq-34v2);
Nx 23.2.1 still pins 1.6.1. Remove the override when Nx accepts a patched release.
The lockfile resolves `source-map-js@1.2.2` within its parents' existing ranges
to fix [indexed map offsets](https://github.com/advisories/GHSA-68fv-2mgg-jv7q).

Storybook uses the official `@storybook/react-vite` framework. Together with
`@vscode/vsce` 4, this removes the old Rsbuild builder, TypeScript docgen plugin,
and secretlint CLI dependency paths that brought in `braces`. Keep the
documentation build and VSIX packaging green when updating these tools.
`get-intrinsic@1.3.1` keeps VSCE's REST client dependency chain on the current
patch instead of sharing Nx's exact `1.3.0` pin. Do not force VSCE's other
transitive dependencies across the major versions accepted by its manifest.

The lockfile resolves Astro's `http-cache-semantics` dependency to 4.3.0 within
its `^4.2.0` range. The audit no longer reports the versions through 4.2.0 in
[GHSA-ch52-4w7c-c8xp](https://github.com/advisories/GHSA-ch52-4w7c-c8xp), but the
advisory has not identified a patched version; do not describe 4.3.0 as a confirmed
security fix. Astro 7.3.5 uses `storable()` and `timeToLive()` for remote images
with internally created requests, without calling the affected
`satisfiesWithoutRevalidation()` / `evaluateRequest()` APIs. Recheck that usage
when upgrading Astro, and keep the audit free of advisory allowances.

## Releases

All versioned manifests share the root version. The root release publishes 19
public npm packages, then the private `@teacss/vscode` workspace as
`yiqilaitech.teacss` on the Visual Studio Code Marketplace.
The unscoped `teacss` npm package belongs to the teacss-rs ecosystem, which
publishes its Rust binary there. This repository does not publish it; the
`teacss-cli` command comes from `@teacss/cli`.

Release order: teacss-rs publishes `@teacss/engine` first, and only then does
this repository release. Before a release, pin the exact engine version that
teacss-rs published for this round in the root catalog and in
`packages-engine/core/package.json`, hand-edit its `bun.lock` entries with the
registry integrities, and run `verify` on the default engine path. A release
without a new engine first confirms with teacss-rs that the pinned engine is
the one for this round. Never publish TeaCSS ahead of the engine it depends on.

Authenticate outside the repository:

```sh
npm login --registry=https://registry.npmjs.org/
node packages-integrations/vscode/node_modules/@vscode/vsce/vsce login yiqilaitech
```

Preview or publish the complete release:

```sh
bun run release --dry-run
bun run release
```

The command requires a clean, unchanged Git commit and the pinned Bun version,
checks that every target npm version is unpublished, installs the frozen
lockfile, normalizes executable modes, and runs `verify` plus `check:browser`.
It packs npm tarballs and the VSIX once, recording the commit and artifact
integrities under `.cache/releases/`. It publishes those tarballs in dependency
order, then uploads that VSIX. The orchestrator avoids Nx's same-version skip;
an existing npm version stops the release and requires the recovery procedure.
A dry run checks and packs both channels without login or uploading. A
prerelease version such as `0.9.0-alpha.1` skips the VSIX: the Marketplace
accepts only `major.minor.patch`, so the extension stays on its last release.

If npm publishing stops partway, use
[Recovering a Partial npm Release](npm-release-recovery.md) from the exact
release commit. If npm succeeds but Marketplace upload fails, check whether the
version exists and retry the recorded VSIX as described in that guide.

For a Marketplace-only preview or release:

```sh
bun run release:vscode --dry-run
bun run release:vscode
```

The command builds `packages-integrations/vscode/teacss.vsix` and uploads it;
it does not rerun the workspace gate. `vsce` reads its saved login or
`VSCE_PAT`. The release scripts keep that token out of npm, verification,
build, and packaging, exposing it only to the upload.

Published npm and Marketplace versions are immutable. Release commands do not
change versions, commit, or push.

## TypeScript 7 transition

- `typescript-7` supplies the compiler invoked by `bun run typecheck`.
- `typescript` keeps TypeScript 6 for programmatic `createProgram`
  consumers.

Do not replace the TypeScript 6 alias until every programmatic consumer
supports TypeScript 7. Keep Nx source-file analysis disabled in `nx.json`
while both APIs share one install; manifest analysis still provides the
workspace graph.

## Story presentation

Keep story files declarative. Shared presentation belongs in
`@teacss/storybooks`; generated vocabulary belongs in
`stories/standard/_vocab/`. Standard stories import explicit presentation
subpaths to show ownership and avoid circular barrel initialization. Story
tests use `@teacss/storybooks/testing`.

The website keeps Storybook's native sidebar, search, URLs and isolated preview.
Root labels explain the four sections; the Home toolbar button uses
`selectStory` to return to the introduction. The preview decorator wraps stories
in `SiteFrame` with a responsive content width, breadcrumbs, an in-flow outline disclosure at every width,
and a footer. The skip link focuses main content. Section links focus their
heading or the containing summary. Mark real documentation headings with `data-doc-heading`; headings
inside demonstrations must not enter the outline. Concepts also has a sequential
reading path. `StoryLink` emits `SELECT_STORY` inside the Storybook manager and
uses a real manager anchor for standalone previews, other embeds and modified
clicks. Both paths retain the current appearance and palette globals. Outline
anchors target the preview itself so they cannot replace the manager page.

Concepts has a four-section library entrance and readable guides. Standard leads with a finite activity, synchronized Args, native Controls/Code,
usage/generated CSS and real computed effects, then keeps its full examples/reference. Official gets its visible page title from the
story context and keeps variants paired with consumer markup. Icons uses its own
search/count/grid template, with explicit empty and clipboard-failure states.
Do not expose Official's internal `rows` as a public Controls interface.
The workbench uses a 240px adjacent inspector at container widths of at least
760px. At smaller widths, the same controls precede the output in document order.
This layout preserves existing component props, Args, globals, and scene keys.

Use the default global roles for gallery design: primary (ink) for emphasis and
neutral (gray) for surfaces, borders and text. Demo markers, code highlighting
and shared presentation follow the same roles in light and dark; status examples
use the default semantic roles. TeaCSS syntax tokens are an editor design: keep
the Syntax page and shared token references synchronized with the VS Code
extension's light/dark semantic-token palettes, independent of the gallery
primary/neutral roles. Keep physical colors when the color itself is the lesson,
such as palette catalogs, color syntax or hue/saturation filters.
Self-contained image fixtures and native color-input values use neutral literals
because they cannot inherit the document's CSS variables. Theme comparisons stay
inside independent iframe documents so they do not recolor the surrounding site.

The Storybook manager mirrors the ink/gray themes in its separate document.
Panel visibility is opt-in and gated by each page’s Controls/Code capabilities;
theme updates preserve panel and sidebar preferences.
Sidebar controls use the theme's gray hover surface; story-type icons keep
Storybook's built-in colors. Sidebar hover feedback has no transition and uses a
gray fallback before the manager initializes. The brand logo selects the hosted
light/dark TeaCSS image with the manager appearance.

The toolbar's sun/moon button toggles light/dark appearance directly. The
paintbrush and contrast icons open dropdowns for the CSS entry's registered
primary and neutral palettes; each menu marks its current selection. Preview
decorators apply the selections to the iframe's html element; the initial
selection is light / ink / gray. Keep toolbar palette items synchronized with
`@primary` and `@neutral` in the CSS entry.

See [Authoring a Standard Gallery Page](storybook-gallery.md) for structure,
generation, and verification.

## Documentation site

`bun run docs:build` uses `vite.config.ts` and `@teacss/vite`, builds the
required workspace graph, refreshes and audits generated gallery data, and
writes `storybook-static/` and checks its navigation against the fixed baseline.
Run `check:storybook-browser <url>` explicitly, plus the contextual/sections
checks in the [gallery guide](storybook-gallery.md#in-page-integration-gate), before
submitting learning changes. This gate is separate from preset `check:browser`
and from `verify`. Cloudflare
Pages deployment is configured in its dashboard.

`bun run docs:start` builds the same dependencies and starts Storybook on
port 3000. Exact-port mode exits if that port is occupied.
After adding or removing stories, check `/index.json` and the preview in the
running dev server. Restart it if its index still references removed files.
Vite resolves the preview's root `index.css` import to `virtual:teacss.css`;
Bun can still import stories directly for audits and tests. Shared presentation
styles live in `.storybook/preview.css`. Keep TeaCSS entry directives in the
root `index.css`.
The Vite module pipeline takes its source filters from that entry, including
plain TypeScript helpers and excluding teaching-only reference fragments.

## Agent rules

`AGENTS.md` is the single source. Keep `CLAUDE.md` and other tool entry
files as thin pointers.

The 0.6.2 [implementation record](../knowledge/v0.6.2-implementation.md) records
the new root-theme, responsive scaling, shadow and CSS-output acceptance results.
