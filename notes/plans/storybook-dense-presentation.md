# Dense Storybook presentation

Status: delivered to `master` through [PR #852](https://github.com/teacss/teacss-ts/pull/852) on 2026-10-10.
Baseline: `b7d0ac610252811cbcd7f1d7ac789c614f4f6b00`.
The user requested the workflow design route for the existing dense business
platform. This changes private documentation presentation, not TeaCSS APIs or
release behavior. Version remains 0.7.2; publishing is outside this work.

## Problem and baseline

The manager already owns navigation, search, URLs, panels and globals. SiteFrame
owns breadcrumbs, an outline derived from marked headings, reading links and the
footer. LearningDefinition and the Args bridge already keep controls, preview,
real generated CSS, code, reset and sharing consistent.

The rendered Inset page has a 34/40.8 title, 40px select and 5px control corners.
At 390px, Official table has a 28px title, 42px select and a hidden outline.
Generated Inset is also inactive: selecting `i:9x` computes 64px on a static
target without moving it. Measurements and their limits are retained in the
[evidence archive](storybook-dense-presentation-evidence.json).

Use the approved [dense metrics](../specs/dense-layout-profile.md),
[color forms](../specs/data-dense-color-profile.md),
[radius rules](../specs/official-radius-rules.md) and
[data/report contract](../specs/data-semantics-across-surfaces.md).

## Usage and shape

Existing authors keep the same calls:

```tsx
<SiteFrame id={context.id} title={context.title} name={context.name}
  navigate={navigate} globals={context.globals}><Story /></SiteFrame>

<DemoCanvasWithReference title={title} intro={intro}
  reference={reference} referenceNote={referenceNote}>{examples}</DemoCanvasWithReference>

<VariantGrid rows={displayed} title={title}
  workbench={session ? <LearningWorkbench /> : undefined} />
```

The types remain SiteFrame's current props, LearningDefinition's finite scenes
and primitive LearningArgs, VariantGridRow[], SpecimenProps and CodePanelProps.
No layout prop, global, URL key, story, scene, package export or state store is
added. Presentation stays with its existing owner:

```txt
SiteFrame(existing identity, navigation, globals, children)
  retain context/links/heading collection
  render focusable main + skip link + in-flow outline disclosure
DemoCanvas(existing title, intro, examples, reference)
  retain W3C/audit modes/order/lazy reference; change shared chrome
LearningWorkbench(existing session, optional parameter controls)
  retain update/reset/share/code/measurement behavior
  render controls and note before output in DOM order
  use a private container grid; code spans both columns
Specimen / VariantGrid / CodePanel(existing props)
  retain consumer children, serialization, copy and disclosure
GuideDocs / IconCatalog / RuleTokenGallery(existing props)
  apply the same chrome metrics to guides, icon search and token inspection
generated Inset context
  compose real positioning prerequisites with the selected inset
  provide the same prerequisites to the real CSS generator
```

At a workbench inline size of at least 760px, use a 240px inspector and a
flexible output column. Below that, stack controls, note/status, preview,
measurements and code. Never duplicate controls or put `compact` on an ancestor
of live examples. Current/baseline comparison stays inside the output.

Page sections use one native in-flow disclosure at all widths, freeing the old
168px rail and its gutter. Its closed control shares the breadcrumb band at the
inline end, wrapping when needed; expanded links remain in document flow.
Preserve heading discovery, Home, breadcrumbs,
Concepts reading links, footer and native manager behavior. Unknown sections
retain passthrough rendering. Focus must reach main and section destinations.

| Element | Required presentation |
| --- | --- |
| Page / panel headings | 20/26 and 16/22, weight 600 |
| Body / caption | 14/24 desktop, 16/26 narrow; caption 12/20 |
| Controls | 32px at 14/20 desktop; 36px at 16/24 below 768px |
| Geometry | Page inset 24px; panel inset/gap 16px; toolbar inset 4px/gap 8px |
| Corners | Controls 4px; small labels 3px; independent surfaces 8px; joined bands square |
| Structure | Neutral-150 backing, neutral-100 panels, neutral-500 separators; no chrome shadows |
| Control states | Neutral-200 / 600 element backing / border; hover neutral-300 / 700; selected primary-200, selected hover primary-300; focused-900 ring |
| Code | 14/20 listing; preserve five complete teaser lines and part of the sixth |

Static chrome uses verified Standard utilities. Private learning CSS keeps only
its current selector/container responsibilities and uses existing theme values.
Do not style demonstrated descendants generically. Report remains a flat
neutral-100 page with global font/mode, direct labels and shared meaning colors;
its surface receives no primary, control, compact, shadow or local-theme changes.

## Synthesis and tradeoffs

Two complete sketches were compared. A used an adjacent inspector and outline
disclosure; B used a continuous reference document and persistent outline rail.
The independent gpt-6-sol cross-judge scored A 24/25 and B 20/25. The parent
scored A 23/25 and B 21/25; both selected A for simultaneous parameter/result
visibility, unchanged callers and simpler narrow navigation.

| Criterion (0–5) | Parent A / B | Cross-judge A / B |
| --- | --- | --- |
| Approved hierarchy and metrics | 5 / 4 | 5 / 4 |
| Ownership, callers and interface size | 5 / 4 | 5 / 4 |
| Narrow, zoom, keyboard and focus | 4 / 3 | 5 / 3 |
| Native Storybook and evidence invariants | 5 / 5 | 5 / 4 |
| Implementation cost and verifiable units | 4 / 5 | 4 / 5 |

Adapt B's source-owned Inset prerequisites and exact toolbar geometry. Do not
copy its 16px narrow page inset or change generatedSceneCandidates' shape without
updating its real generator and motion consumers together. A private two-column
layout needs no public collapse or sizing API. No custom manager, resizable IDE
panes, card catalog or schema-based page renderer is justified.

We accept one outline disclosure action in exchange for more preview width and
consistent narrow access. We accept a small workbench regrouping in exchange for
adjacent controls/output. Long examples keep their natural height and local
scrolling; they are never clipped to meet a screenshot target.

## Execution and verification

- [x] Unit 1: shell, outline/skip navigation, Standard, guide and Official headers.
- [x] Unit 2: shared workbench, specimen/reference/code/icon presentation; bounded
  Inset context repair and stale logical-axis prose migration. Correct four
  low-contrast reading annotations in density/report while preserving CSS samples.
  Include the shared rule-token focus and tooltip styles in `.storybook/preview.css`;
  preserve their dismissal and anchor-position behavior.
- [x] Unit 3: fresh real-browser regression, documentation and evidence; repair
  the reproduced WebKit keyboard access gap on the narrow report table; use
  the focused role on shared keyboard-focusable code reading regions.

Each code-writing owner receives the implementation worktree exclusively.
The parent owns design, review, integration and delivery. Run focused checks and
bare `bun run verify` before each commit. Stop the owner before integrating.

Inspect six design domains on representative Inset/padding/layout/type,
Official table/form, density and report surfaces. Exercise both modes, desktop,
390/320px, real keyboard/focus, long labels/code, RTL and native 200% zoom.
Measure the 760px container boundary, 32/36px controls, 4px corners, 20/26 and
16/22 headings, and no document overflow beyond 1px. Keep focus rings visible.
Verify actual Inset position/rectangle change, reset, Usage and Generated CSS,
including negative values rather than only computed declarations.

Run existing structure/generated/Standard/learning/class/type checks,
`docs:build`, bare `verify`, bare `check:browser`, and development/static
Storybook integration, contextual, sections, polish and navigation checks in
Chromium, Firefox and WebKit. Recheck independent copied spacing consumers.
All original page identity tuples, tokens and scenarios must survive. Preserve
failure evidence; historical finalizer startup/zoom records are not fresh proof.

Deslop the complete diff before independent requirements review. Resolve material
findings, rerun affected checks, then use normal PR delivery to master and confirm
the remote commit and clean checkout. No high-severity inspected finding may
remain; unverified surfaces cannot receive an approval claim.

## Reconciliation and evidence

Unit 1 is integrated as `c139c8b6`. The first prototype put the closed outline on
a separate row; browser evidence moved it into the breadcrumb band. Native
fragment navigation now targets the actual summary for collapsible headings.
Full verification exposed one excluded Condition chrome token; its existing
source companion now owns that token. No gate was relaxed. Focused checks passed
119 tests, three-engine chrome checks passed 21 cases, and bare `verify` passed
12,166 tests across 428 files. Broader workbench and final visual gates remain open.
Unit 2 is integrated as `ebb321ea`. The private Inset prerequisite registry now
feeds rendering, copied markup and the real generator together; its existing motion
consumer moved with the registry. The default code teaser derives its cap from
the actual line-height token. Removing focus clipping exposed a narrow implicit
grid track overflow; `minmax(0,1fr)` bounds that track without resizing specimens.
The preserved failure and repaired runs are archived. Shared token focus and four
reading annotations meet their contrast requirements in both modes. Focused tests
passed 162 cases; three-engine deep checks passed 30 cases; bare `verify` passed
12,167 tests across 429 files.
Unit 3 is integrated as `483ccf5a`. The report's named overflow section is now
keyboard reachable in WebKit, and shared code regions use focused-900. The
contextual check compares the actual unhovered scene; unchanged consumer fixtures
no longer trigger redundant Vite reloads. Both earlier failures are retained.
Fresh development and static runs each passed all 544 leaves, 764 scenes and ten
shared interaction checks in Chromium, Firefox and WebKit. Polish passed 41 dense
observations per engine and environment. Native 200% checks covered padding,
report, Icons and Official table; zoom was restored to 100% and the temporary tab
closed. Four isolated negative finalizer probes rejected wrong hashes, missing
engines, stale timestamps and deep-only evidence. Generated checks, docs build,
bare `check:browser` and bare `verify` passed; `verify` retained 12,167 tests in
429 files with 38,460 assertions. Independent gpt-6-sol requirements review found
no blocker or material should-fix in the final implementation and receipts.
Update this section before closing a unit if its behavior or ownership changes. Keep an append-only
[decision trail](storybook-dense-presentation-decisions.tsv) and the
[evidence archive](storybook-dense-presentation-evidence.json).

## Design review boundary

The review covers shared documentation chrome, reading annotations, and
representative workbench, guide, Official, icon, density and report flows.
It does not certify every demonstrated color or font as a reading default, or
claim a full WCAG audit of all 544 pages.

| Domain | Result and evidence |
| --- | --- |
| Layout | Inspector and output stay adjacent at 760px and stack below it. Real Inset prerequisites move the target; bounded grid tracks preserve narrow page width. Three-engine checks cover negative values, RTL, reset and copied consumer markup. |
| Typography | Shared headings, body, captions, controls and code follow the approved metrics. The teaser uses the actual line-height token. Native 200% inspection retains readable code and report content. |
| Colors | Chrome follows neutral surfaces and focused-900. Four density/report reading annotations now pass 4.5:1 in both modes. Token and code focus rings pass 3:1. Data meaning colors and demonstrated CSS stay with their existing owners. |
| Accessibility | Skip and section links focus their destinations. The outline stays available in flow at narrow widths. Real keyboard tests cover token dismissal, code scrolling and the named report table, including WebKit. |
| Writing | Existing examples and finite scene labels remain consistent with Args. Stale logical-axis names were migrated. Verification instructions distinguish current acceptance from historical measurements. |
| Interface | Native navigation, search, globals, Controls, Code, reset and sharing retain their ownership. All 544 page identities and declared scenes passed in both development and static builds across three engines. |

Current source hashes identify local inputs. Frozen source, the build log and
server command establish static-build provenance operationally; the receipts do
not cryptographically attest to the HTTP server's files. Historical performance
and startup records remain historical. This redesign makes no speedup claim.

## Delivery

PR #852 merged task head `842c18c7` as `777bdc43`. Local `master` was
fast-forwarded to the remote merge. All three implementation commits and the
design records are included. The implementation worktree was archived after its
ignored screenshots and logs were copied to the primary task cache.

Both local and remote `codex/storybook-dense-presentation` and the earlier
`codex/v11-data-semantics` branches were proven ancestors of the refreshed target,
checked for worktree occupancy, and deleted with expected-tip guards. `master`
remains the target and remote default. The canonical evidence retains those tips
and proofs. A documentation receipt follows the merge; it changes no product
source or accepted source hash. The local Storybook on port 3000 remains available
with the redesigned workbench and both appearances of density/report.

## Follow-up: five review fixes

The review of `87efa12f` identified five gaps in the delivered gallery. This
follow-up keeps the dense platform design and the 544-page navigation baseline.

- Cold standalone Inset pages now load the generated learning candidates through
  the preview entry, including their spacing dependencies.
- Explicit token activation focuses the details heading and reveals the panel.
  Closing returns to the trigger, or search when filtering removed the trigger.
- Acceptance hashes include owned source, runtime resources, dependency manifests,
  build configuration, and verification scripts. Mutation tests cover changes,
  additions, deletion, and renaming; derived evidence remains excluded.
- Scene acceptance compares normalized arguments, code, CSS, tokens, and the
  actual sample with the renderer's derived HTML. It records only observed scenes.
  Asynchronous icons must load the selected class and its exact generated rule.
- The published Skill contains the complete 0.8 removed-name replacements,
  component state triggers, and compact-control migration in the correct version.

The append-only [follow-up decisions](storybook-review-fixes-decisions.tsv) retain
the architecture selection and failures. Independent review rejected the initial
metadata-only preview check; stale sample and wrong-icon fixtures demonstrated
the gap before repair. Browser parsing merges adjacent text nodes. Measured
observation text and the root-language browser effect use the narrow projections
documented in the [gallery guide](../guides/storybook-gallery.md); separate
contextual checks remain required.

The first full sweep also exposed a verification-context mismatch: reduced-motion
status differs from the ordinary server-rendered scene. Default scene acceptance
uses ordinary media preferences, while the shared deep checks and contextual
reduced-motion checks retain their explicit media settings. Failed receipts are
preserved in the task cache and do not qualify as final acceptance.
Firefox's unsupported `animation-duration:auto` message is also checked against
`CSS.supports` for that exact scene. The status element, its attributes, and the
full sample remain compared; stale capability messages and an exception applied
to another row or scene must fail.

The final cold build and browser receipts use source hash
`2ec682c2c30d02248358eddc9ae16994db1ef306bcc9216b46cd5b05fe9a2d36`.
The [current acceptance](../../.storybook/acceptance.json) passes 544 leaves,
764 observed scenes and ten shared checks in each of Chromium, Firefox and WebKit
for development and static builds. Each environment also passes eight contextual
checks, 67 section assertions, 47 dense presentation checks per engine, and native
navigation checks. Six independent spacing consumers pass. Native 200% inspection
covers Padding, unfiltered Inset activation, dark Report and light Density; zoom
was restored after inspection. All 544 generated coverage rows are verified.

The primary task cache `.cache/storybook-review-fixes/` retains the failed runs,
writer handoffs, independent reviews, final command logs and browser receipts.
Final browser receipts and screenshots are under `browser-checks/`; command logs
are under `acceptance/`. These copied paths supersede historical managed-worktree
cache paths in the logs. Source hashes and cold-build procedures provide the
same operational provenance described above.

The bare `check:browser` gate passes the theme, spacing, regression and Official
checks in all three engines, including forced-colors restoration. Bare
`bun run verify` passes 12,196 tests in 431 files with 38,538 assertions. Its first
run had four time-bound failures in disk-cache, autocomplete and language-server
tests. The exact affected files then passed 93 tests and 220 assertions, followed
by the passing full retry. The failed run is retained. No thresholds, runner
settings or product source changed for that retry; the timing cause remains
unproven. Final independent requirements, quality and trail reviews bind to the
complete staged tree and these receipts before submission.

The five-fix delivery merged [PR #853](https://github.com/teacss/teacss-ts/pull/853):
reviewed task commit `cb3fc545` became merge `9b20f7f7`. The merge preserved Git
tree `ba09ebe18798e7358ba6a3d67d9f137e37bd4f87`; local and remote `master`
were synchronized and clean. Independent requirements, quality and cross-model
trail reviews approved the final implementation and receipts.

The primary checkout contained 45 ignored artifacts from earlier runs: 40 test
fixtures, four Finder metadata files and one generated VSIX. They were absent
from the clean implementation checkout; every shared input was identical. A
read-only independent review confirmed their test and packaging owners and
that Storybook does not consume them. They were preserved byte-for-byte under
`.cache/storybook-review-fixes/checkout-artifacts/`, with original paths and
checksums in `checkout-artifacts-manifest.json`. The primary source hash then
matched the frozen acceptance. No source, hash function or gate changed during
that housekeeping. These documentation additions leave the source-bound
acceptance valid.

A later documentation-gate run had two 5-second timeouts in a browser-fixture
hook and Official commons. The exact affected files then passed 36 tests and
216 assertions. The failed run remains in `verify-delivery-first-failed.log`;
source, hook settings and thresholds were unchanged while reproducing it.
Direct Playwright tracing then identified the `afterAll` shutdown wait: every
case and page had completed, but Bun's default 5-second hook deadline interrupted
browser closure. Playwright permits 30 seconds for graceful closure before
forced cleanup. The fixture now gives only that hook 35 seconds while retaining
awaited closure, all 24 cases, assertions, page/helper limits and case deadlines.
The candidate trace records browser process exit 0 and completed cleanup; its
full diagnostic run still had an unchanged disk-cache test timeout. That failure
is retained, and its timing cause remains unproven. A passing bare `verify` on
the final tree remains required before submitting this lifecycle repair. The
test file is excluded from the unchanged Storybook source hash, so the accepted
development/static browser receipts remain valid.
