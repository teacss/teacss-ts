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

## Verification

Start with the smallest relevant check and run the full gate before submitting
any change, including documentation-only changes:

```sh
bun run verify
```

This release gate audits dependencies, lint, types, dependency-ordered builds,
packages, examples, and tests.

### History-informed change checks

For resumed requests and migrations, compare current implementation with the
latest explicit decision before editing. Record only the missing delta. For a
rename, state its exact old/new mapping and whether packages, parts, variables
or Storybook IDs change; do not bundle unrequested behavior changes.

For upstream CSS extraction, compare call sites, DOM/state ownership and existing
Official first. Keep application palette and JavaScript out of shared structure.
Test unchanged defaults against the prior CSS, plus opt-in and nested behavior.
For visual fixes, inspect emitted selectors, computed styles and painted/focus
behavior separately; the browser checks below are not part of the full test gate.

Reuse component naming and guardrail tests and existing browser fixtures instead
of adding a second audit system.

Before expanding `skills/`, run `bun test scripts/teacss-skill-references.test.mjs`.
It checks runnable examples, self-contained links and budgets: primary references
under 100,000 bytes, each under 18,000; entry under 5,000; property references under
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

`bun test` first rejects packages without real assertions, skipped-only
suites, and committed `.only` calls. Keep rule tests explicit and assert real
CSS or matching output.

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

For display and hidden-state changes, run
`bun packages-presets/preset-official/tests/hidden-browser.ts` and inspect
`#results` in Chromium, Firefox and WebKit:

| Route | Contract |
| --- | --- |
| `/` | Default preflight protects hidden elements. |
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

For role/mode regions, run
`bun packages-presets/preset-standard/tests/theme-browser.ts`. Check full,
on-demand, default aliases, both ways of disabling preflight, literal names, and
the optimized routes printed by the server. These cover root fallback, region
creation/removal, parent moves, seven selectable roles, aliases, custom/default modes,
variable prefixes, declaration points, and independence from third-party
`data-theme`, `data-mode`, `data-group`, and `data-peer` attributes. The optimized
routes use the same LightningCSS version as the build adapters.

The `/defaults-*` routes also check configured `DEFAULT` scale values, negative
spacing, local/root role selection and application-provided variables with
preflight disabled, both with CSS layers and optimized output.

The `/roles-*` routes cover Standard roles with and without Official, independent
role selections, combined markers, declaration points and dynamic focused outlines.
`/contrast` checks 58
light/dark role-step pairs using browser-resolved sRGB luminance (4.5:1 text,
3:1 control boundaries and focus indicators); inspect `window.regionResult` in all three engines.
The `/focused-default-*` routes check neutral fallback and explicit focus selections
in both modes, with Standard/Official and full/on-demand optimized layered CSS.

For Standard property composition, run
`bun packages-presets/preset-standard/tests/rules-browser.ts`. Visit all printed
routes and inspect `window.ruleResult`. Hover `#hover`, call
`window.runRuleHoverChecks(true)`, move away and call it with `false`; both states
must pass. The fixture checks shorthand overrides, child spacing/divider
specificity, malformed declaration rejection and named animations. Unsupported
properties are listed separately and are not counted as successful assertions.

For 0.6.1 divider composition, run
`bun packages-presets/preset-standard/tests/dividers-browser.ts` and inspect
`window.dividerResult` on all 11 printed routes. Use real hover on the fixture's
hover specimen, then call `window.runDividerHoverChecks(true)` on entry and
`window.runDividerHoverChecks(false)` on exit. Check zero-width restoration,
color/style overrides, outer shortcut conditions, nested containers, all four
axes, preflight modes, layers, custom prefixes and optimized output. Chromium
153.0.8010.54 and WebKit 26.6 each passed 591 assertions per route, including
eight hover checks (13,002 total).

For 0.6.1 Official commons, run
`bun packages-presets/preset-official/tests/commons-browser.ts` and inspect the
JSON in `#results` after load. Exercise all 12 combinations of query parameters
`preflight=1|on-demand|0`, `layers=0|1`, and `minify=0|1`. The fixture checks
media sizing, inline display, content bounds, surface overrides, physical/logical
scroll axes and nested writing modes. Chromium 153.0.8010.54 passed 269 checks
per combination (3,228 total); inspect `logicalOverflowSupported` separately
when repeating in engines without logical overflow support.

For the six paired sizing groups, run
`bun packages-presets/preset-standard/tests/sizing-browser.ts` at a viewport at
least 1024px wide. Inspect `window.sizingResult` on `/`, `/optimized`, `/layers`,
and `/layers-optimized`. Each route checks 1,260 computed values covering
individual and combined axis overrides, importance, responsive conditions,
viewport units, physical/logical composition, and nested writing modes. Compare
the specimens before and after `cn()` merging as well as the generated CSS.

For global shadow templates, run
`bun packages-presets/preset-standard/tests/shadow-theme-browser.ts`. Inspect
`window.shadowThemeResult` across all routes in Chromium, Firefox and WebKit.
Check stable global templates across role changes, local colors, raw values, mode conditions,
shortcuts, `@apply`, child/pseudo targets, DOM mutations and disabled preflight.
Hover `#hover`, call `window.checkShadowHover(true)`, move away and call it with
`false` to verify conditional raw shadow replacement and restoration.
Each fixture server remains running until stopped; HTTP success alone
does not establish a passing browser report.

Region output uses native `@scope`. Its syntax requires Chromium 118+, Firefox
146+, and Safari 17.4+; Safari 26.0–26.3 has an input/textarea regression, so use
Safari 26.4+ for current deployments. See
[MDN's browser compatibility data](https://github.com/mdn/browser-compat-data/blob/main/css/at-rules/scope.json).
The tested engine versions establish this fixture's behavior, not every older
browser version.

The 0.6.0 region fixture passes 1,273 assertions per engine in Chromium
153.0.8010.54, Firefox 156.0, and WebKit 26.6, including LightningCSS 1.33.0
optimized output and DEFAULT scale routes. The rule fixture passes 332 assertions
per engine, including real hover; the shadow fixture passes 675 plus real hover
entry/restoration checks across nine routes. The reset/migration fixture passes 58 assertions in Chromium
and WebKit, both normally and with forced colors enabled.

Keep the ordinary context dependency rules when optimizing CSS. Firefox can
otherwise reuse stale scope matching after attribute or alias changes.
Each root/descendant selector writes a distinct invalid internal custom property,
so optimizers retain independent dependencies. These do not change visual
properties or theme values. Browser checks must cover preflight disabled as well
as full/on-demand output; see
[Firefox scope invalidation](https://bugzilla.mozilla.org/show_bug.cgi?id=1914188)
and [scope style sharing](https://bugzilla.mozilla.org/show_bug.cgi?id=1889109).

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

Two tooling overrides lift upstream exact pins to patched versions:
`smol-toml@1.7.1` for Nx's TOML reader and `@vitest/mocker@4.1.11`
for Storybook's `findMockRedirect` integration. The mocker override crosses a
major version; keep its Storybook mock-resolution regression and docs build
green. Remove these overrides when their parents accept patched versions.

## Releases

All versioned manifests share the root version. The root release publishes 20
public npm packages, then the private `@teacss/vscode` workspace as
`yiqilaitech.teacss` on the Visual Studio Code Marketplace.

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

The command checks npm identity, normalizes executable modes, runs
`bun run verify`, publishes npm packages in dependency order, builds the
VSIX, and uploads that exact artifact. A dry run packs both channels without
uploading.

If npm publishing stops partway, use
[Recovering a Partial npm Release](npm-release-recovery.md) from the exact
release commit. If npm succeeds but Marketplace upload fails, first check
whether the version exists, then retry only `bun run release:vscode`.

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

See [Authoring a Standard Gallery Page](storybook-gallery.md) for structure,
generation, and verification.

## Documentation site

`bun run docs:build` builds the required workspace graph, refreshes and
audits generated gallery data, and writes `storybook-static/`. Cloudflare
Pages deployment is configured in its dashboard.

`bun run docs:start` builds the same dependencies and starts Storybook on
port 3000. Exact-port mode exits if that port is occupied.
After adding or removing stories, check `/index.json` and the preview in the
running dev server. Restart it if its index still references removed files.

## Agent rules

`AGENTS.md` is the single source. Keep `CLAUDE.md` and other tool entry
files as thin pointers.
