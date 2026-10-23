# Implementation specs

The 0.6.3 specifications below are implemented and verified in TeaCSS.
TeaCSS 0.9.0-alpha.4 is published to npm from `5ac9889d`; the VS Code Marketplace stays on 0.8.5 from `786b4d40`. 0.8.3 was skipped. The
[0.6.3 to 0.6.7 migration](../guides/upgrading-to-0-6.md#从-063-升级到-067)
covers the appearance attribute rename and ink/gray role defaults. Current usage belongs in the
[v0 contract](../proposals/v00-teacss.md).

## 0.8.5 — released

| Spec | Status |
| --- | --- |
| [Standard design follow-through](standard-design-follow-through.md) | Done 2026-10-19; design gaps, docs and Skill synchronized. Three-browser dev/static acceptance and full verification: [evidence](../plans/standard-design-follow-through-evidence.json). Published in 0.8.5. |
| [Geist alignment](geist-alignment.md) | Done 2026-10-19: radius, surface style, materials, 54 typography roles, bundled Geist fonts across six hosts, button variants, motion and `site-cross`. Three-browser and Storybook dev/static acceptance: [evidence](../plans/geist-alignment-evidence.json). Published in 0.8.5 ([plan](https://github.com/teacss/teacss-ts/blob/6480c88e5269eeeabd91368c4b233d87010f5bbb/docs/plans/geist-alignment.md)). |

## 0.8.2 — released

| Spec | Status |
| --- | --- |
| [Pre-1.0 API cleanup](pre-1-0-api-cleanup.md) | Implemented 2026-10-14 from [proposal v12](../proposals/v12-api-1-0-inventory.md): `teacss` loses its root entry, `@teacss/cli` its command, `@teacss/rsbuild` five implementation exports, `@teacss/directives` four duplicate exports. Breaking, no aliases; released in 0.8.2. |

## 0.8.0 — released

| Spec | Status |
| --- | --- |
| [Official state looks](official-state-looks.md) | Released in 0.8.0. Accepted from [proposal v07](../proposals/v07-official-state-looks.md): four trigger-free `look-*` shortcuts; `control-disabled`, `field-disabled` and `press-scale` removed without aliases, their 14 consuming components switched to private arrays; five motion modifiers recomposed; 19 names pinned to a baseline CSS fixture, a look-discipline test, Storybook rows, README, Skill and upgrade notes. Breaking; released in 0.8.0. Execution in the [state looks plan](https://github.com/teacss/teacss-ts/blob/6480c88e5269eeeabd91368c4b233d87010f5bbb/docs/plans/official-state-looks.md). |
| [Official looks, modifiers and density](official-looks-modifiers-density.md) | Released in 0.8.0. Accepted from [proposal v08](../proposals/v08-official-looks-modifiers-density.md), after v07: focus-ring looks, component-level state looks with native composition, removal of Official-invented triggers and the modal/sheet display toggle, `transition-overlay` and four `look-offscreen-*` for sheet, a modifier admission rule removing five small modifiers, and the `compact` context replacing six `--compact` modifiers (this supersedes the density implementation in the [dense layout profile](dense-layout-profile.md) §5; the 36/32/24 values are unchanged). 19 public names removed. Breaking; released in 0.8.0. Execution in the [looks, modifiers and density plan](https://github.com/teacss/teacss-ts/blob/6480c88e5269eeeabd91368c4b233d87010f5bbb/docs/plans/official-looks-modifiers-density.md). |
| [Official dense tables and forms](official-dense-table-form.md) | Released in 0.8.0. Accepted from [proposal v09](../proposals/v09-official-dense-table-form.md), after v08: table rows stay 32px with a cell floor so `compact` controls sit inside them (24px rows withdrawn), five floating names compose surface shadows, `field-group--inline`, `table-sort` with two looks, browser rounds for row heights and shadow edge contrast. Dark mode tints outer shadows through a Standard `--shadow-ambient` mode token (§3.2, §9). Released in 0.8.0. Execution in the [dense tables and forms plan](../plans/official-dense-table-form.md). |
| [Official radius rules](official-radius-rules.md) | Released in 0.8.0. Accepted from [proposal v10](../proposals/v10-official-radius-rules.md): five Official radius changes (popup rows to 4px, circles to `rd:50%`), Storybook shell and 15 story files moved off 16px and 12px frames, menu and listbox samples wrapped in `dropdown-panel`, a story radius discipline test, README and Skill corrections. Released in 0.8.0. Execution in the [radius rules plan](../plans/official-radius-rules.md). |
| [Data semantics across surfaces](data-semantics-across-surfaces.md) | Implemented; DS00a–DS06 pass, including bare verify/browser and development/static Storybook in three engines. Released in 0.8.0. From [proposal v11](../proposals/v11-data-semantics-across-surfaces.md), direction accepted 2026-10-10: three meaning classes, a dictionary of alias statements (`@custom office "indigo";`, expanding to the per-step `var()` declarations the engine already accepts; parsing, validation, diagnostics and editor support are the one engine addition; a role name as the statement's name rebinds that role's default palette; the six other lists keep html switching while `@focused` lists and `data-css-focused` are removed, so focus is bound once by the site; this supersedes the focused html selection in [0.6.2.1](v0.6.2.1-role-color-schemes.md)), an invariants table across workbench, analysis and report, report-surface rules, a Storybook `report` page sharing the density page's data, a surface discipline test and a browser round. Printing excluded. Accepted 2026-10-10 after the user answered the open questions: direction colors belong to the site's dictionary, action-or-judgement defines a state, the dictionary lives in the asset-management repository (Teasim keeps only the seven roles), and the report surface gets no special mode or font handling. Execution in the [data semantics plan](https://github.com/teacss/teacss-ts/blob/6480c88e5269eeeabd91368c4b233d87010f5bbb/docs/plans/data-semantics-across-surfaces.md). |

## 0.7.2 — completed

TeaCSS 0.7.2 is published from `654a4a24` to npm and the VS Code Marketplace. It adds the
data-dense color and layout profiles and removes `--scaling`; see the
[upgrade guide](../guides/upgrading-to-0-7.md#从-071-升级到-072).

| Spec | Status |
| --- | --- |
| [Data-dense color profile](data-dense-color-profile.md) | Accepted from [proposal v05](../proposals/v05-enterprise-data-color-profile.md): role-only usage, neutral on the full Radix 12-step layout, signal roles limited to a few forms (brand face, value, selection, focus; state value, soft badge, strong face) in the Blueprint manner, a `000` step per family for text on the brand face, alpha in two places, five measured light-palette adjustments, surface layering, and charts written directly in color families with no `chart` variable group. v11 adds application-declared alias names in front of the chart families; the rule stands, with families now behind dictionary names. All additions are backward compatible and target 0.7.2. Done; published in 0.7.2. |
| [Dense layout profile](dense-layout-profile.md) | Accepted from [proposal v06](../proposals/v06-enterprise-dense-layout-profile.md): `--scaling` removed (`--spacing` is the only distance knob), Chinese font fallbacks, a type usage table, 4px-grid spacing, controls 36/32/24 with six `--compact` Official modifiers, a 32px default table row, and Official radii at 4/3/8. Targets 0.7.2 with the breaking removal accepted by the user. Done; published in 0.7.2. |

## 0.7.1 — completed

TeaCSS 0.7.1 is published from `fa3709a4` to npm and the VS Code Marketplace. It renames
the bundled `brands` icon collection to `logo` and gives `lime` the Yiplex brand lime;
see the [upgrade guide](../guides/upgrading-to-0-7.md#从-070-升级到-071).

## 0.7.0 — completed

TeaCSS 0.7.0 is published from `f139b50b` to npm and the VS Code Marketplace.

| Spec | Status |
| --- | --- |
| [Standard Alignment canonical shorthands](standard-alignment-shorthands.md) | Done; published in 0.7.0 to npm and Marketplace. Astro and React upgraded against the published packages; the website update is handled by the user. |

Historical execution is retained in the [Alignment shorthands plan](https://github.com/teacss/teacss-ts/blob/6480c88e5269eeeabd91368c4b233d87010f5bbb/docs/plans/standard-alignment-shorthands.md).

## Documentation website

| Spec | Status |
| --- | --- |
| [Storybook documentation website](storybook-documentation-site.md) | Done; four content templates, native navigation, responsive layouts and globals verified. |

### In-page learning — completed

The [v03 proposal](../proposals/v03-storybook-in-page-learning.md) records the agreed
direction: keep every existing sidebar leaf, including `padding`, and improve
usage, effects and reference within that page. The following specifications
define the implementation contracts; all are implemented. See the
[implementation and acceptance record](../knowledge/storybook-learning-implementation.md)
for all 541 leaves, 752 scenes and development / static three-engine evidence.

| Spec | Deliverable | Dependencies | Status |
| --- | --- | --- | --- |
| [v03.1 Learning foundation](v03.1-storybook-learning-foundation.md) | Stable navigation; padding slice with Args, Controls, Code, reset, sharing and real CSS | Baseline collection begins here | Done |
| [v03.2 Standard learning page](v03.2-standard-learning-page.md) | Padding / margin layout, persistent token details and explicit apply mappings | v03.1 integrated and verified | Done |
| [v03.3 Contextual Standard demos](v03.3-standard-contextual-demos.md) | Flex, conditions, responsive and animation examples; Standard category rollout | v03.1 + v03.2; samples before rollout | Done |
| [v03.4 Section experiences](v03.4-storybook-section-experiences.md) | Concepts guides, Official specimens and Icons selection; full section rollout | v03.1 + v03.2; may run beside v03.3 | Done |
| [v03.5 Integration acceptance](v03.5-storybook-integration-acceptance.md) | Complete leaf manifest, browser checks, navigation comparison and delivery evidence | Baseline rules apply from v03.1; final gate follows v03.1–v03.4 | Done |

Execute v03.1 → v03.2 → v03.3 / v03.4 → final v03.5 acceptance. Each spec includes
file ownership, verifiable slices, failure behavior and acceptance cases. Keep one
owner for shared presentation / Storybook configuration while the Standard and
other-section branches run in parallel. Sample pages passing is not full rollout
completion; the v03.5 manifest must account for every existing leaf.

## 0.6.9 — completed

| Spec | Status |
| --- | --- |
| [Official geometry fixes and structure families](v04.1-official-geometry-and-structure.md) | Done; published in 0.6.9 to npm and Marketplace, with three-engine painted-geometry and placement checks. |

## 0.6.8 — completed

| Spec | Status |
| --- | --- |
| [Standard on-demand preflight default](standard-preflight-on-demand-default.md) | Done; published in 0.6.8 to npm and Marketplace. Storybook dogfoods the default. |

## 0.6.7 — completed

| Spec | Status |
| --- | --- |
| [Official background patterns](v02.1-background-pattern-geometry.md) | Done; TeaCSS 0.6.7 published, Storybook verified, and Aster source merged after real TeaCSS npm/Bun consumer acceptance. Consumer migration details and publication boundaries belong to the [consumer history](https://github.com/yiplex/astro/blob/bce923f4f3fd77fc7c74f0eb812eda53ab130b3d/docs/plans/v0.9-upgrade-teacss-0.6.7.md). |

Historical dependencies and execution are retained in the [background patterns plan](https://github.com/teacss/teacss-ts/blob/6480c88e5269eeeabd91368c4b233d87010f5bbb/docs/plans/official-background-patterns.md).

## 0.6.3 — completed

| Spec | Status |
| --- | --- |
| [Shadow focus](v01.1-shadow-focus.md) | Done; independent opt-in modes and system outline fallback verified. |
| [Independent overlay content](v01.2-overlay-content.md) | Done; four declarations, single padding ownership and native/runtime boundaries verified. |
| [Cross-framework integration](v01.3-cross-framework-integration.md) | Done; independent DOM samples consume shared CSS, with no common recipe. Compatibility, browser, documentation and release gates verified. |
| [Official numbered typography merging](official-typography-scales.md#classes-grouping) | Done; eighteen existing Official names share one fixed group in `cn` and recipes, with independent atomic overrides. |

See the [0.6.3 implementation record](../knowledge/v0.6.3-implementation.md) for measured
CSS, parser performance and browser/release evidence.

Sheet/Table extensions and consumer repository migrations are follow-up work,
not unimplemented 0.6.3 features. See the integration spec for the exact boundary.

## Completed baseline

The following specifications retain their original version and acceptance criteria.

| Spec | Status |
| --- | --- |
| [0.6.1 Standard sizing combinations](standard-sizing.md) | Implemented; six paired sizing groups and Classes coverage verified. |
| [0.6.1 Official naming and common compositions](official-commons.md) | Implemented in TeaCSS; 22 commons verified. Astrosim is outside this task. |
| [0.6.2 Root role palette selection](v0.6.2.1-role-color-schemes.md) | Implemented; html-only selection, CSS candidate lists and flat output verified. |
| [0.6.2 Spacing scaling](v0.6.2.2-spacing-variables.md) | Implemented in 0.6.2; superseded by the [dense layout profile](dense-layout-profile.md), which removes `--scaling` in 0.7.2. |
| [0.6.2 Configuration and root color integration](v0.6.2.3-integration.md) | Implemented; configuration, editor, adapters, documentation and Skills synchronized. |
| [Official numbered typography](official-typography-scales.md) | Implemented; eighteen text/heading commons with explicit scale references. |

See the [implementation and verification record](../knowledge/v0.6.2-implementation.md)
for browser matrices, CSS output measurements and repository checks. Future specs
must distinguish intended behavior from this completed baseline.
