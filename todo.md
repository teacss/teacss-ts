# Standard design follow-through

# Feature

**You own the design. Plan, review, verify.** Delegate implementation. Stay in
the lead.

1. [how](../../how/SKILL.md) over the affected subsystem.
2. [architect](../../architect/SKILL.md) for parallel design exploration when the
   work crosses a function boundary. For a contained change, still name the data
   shape and its organizing structure
   ([model the domain](../../code-guidelines/references/model-the-domain.md))
   before any logic: a state machine over scattered booleans, a table or registry
   over branching, a typed model over repeated shape assumptions.
3. Write the throughput checkpoint as four task-list items. A dimension that does
   not apply (single file, no fan-out) keeps its item with `n/a: <reason>`:
   - **Blocking first steps.** Gates that run before fan-out.
   - **Independent workstreams.** Disjoint files, services or layers parallelize;
     shared writes serialize.
   - **Shared mutable state.** Default to splitting the target
     ([separate before serializing shared state](../../code-guidelines/references/separate-before-serializing-shared-state.md));
     serialize only for a real invariant.
   - **Smallest safe decomposition.** If one worker is best, name why.
4. Delegate the code-writing with a specific scope per
   [delegation](../delegation.md): file paths, the named data shape and its
   structure, success criteria, and its own worktree. When the implementation
   admits several valid shapes (error handling, abstraction layer, test
   structure), delegate through [arena](../../arena/SKILL.md) so the candidates
   surface the alternatives and the cross-judge guards the pick. Slice the work
   with [incremental-implementation](../../incremental-implementation/SKILL.md),
   building, verifying and committing each slice before the next
   ([sequence verifiable units](../../code-guidelines/references/sequence-verifiable-units.md)).
   Port a shared-primitive improvement to every consumer and verify each.
5. Strip the diff: run [deslop](../../deslop/SKILL.md) over the task's own
   changes, then [no-comments](../../no-comments/SKILL.md) when the diff carries
   code comments, then re-run the affected checks.
6. Verify on the matching surface. "Inconclusive" or the wrong surface is not a
   pass; flag it.
7. Rebase into small, ordered commits. Open follow-ups as their own changes.
8. If the design is contested or the change is high-impact,
   [interrogate](../../interrogate/SKILL.md) before shipping. In core
   functionality fix its act-on findings and recheck; elsewhere one round,
   acting on findings inside the feature's intent, fixing a small, clear bug
   among the rest in its own change, and listing what remains.
9. Deliver through the repository's submission policy
   ([delivery](../../git-workflow-and-versioning/references/delivery.md)).

Code-coupled work (one feature, one migration) goes to a single owner with the
checkpoint inline; that owner fans out internally after the blocking phase.
Parent-level fan-out is for slices that produce independent artifacts: audits,
cross-subsystem investigations, competing experiments. Rewrite the checkpoint at
phase boundaries. Spawn a fresh owner rather than chaining interrupts.

**Reply:** what you built, what you chose and why, the throughput checkpoint, and
the open decisions. Use a table for design alternatives.

## Task checkpoint

- [x] Blocking first steps: reuse read-only audit; confirm loading state model, current baseline and package ownership.
- [x] Independent workstreams: Official defaults; Storybook shell; button examples/loading and docs integration.
- [x] Shared mutable state: isolated writer worktrees; root integrates generated outputs and final evidence sequentially.
- [x] Smallest safe decomposition: three package/file partitions, shared accepted contract and one final three-browser matrix.

## Delivery

- [ ] Keep primary-900 and all valid regression coverage.
- [ ] Update docs and published Skill; no release, no external notifications.
- [ ] Focused tests, independent review, three browsers, Storybook dev/static, native zoom, generated checks and full verify.
- [ ] Commit, fast-forward master, push origin/master and verify remote tip.

## Architect record

- [x] Ground: currentcontract, audit and exact passing baseline164944d9.
- [x] Sketch: Astra conditional spinner and Sol presentation attribute alternatives.
- [x] Agree: selected conditional child; independent reviewer accepted.
- [x] Implement: three isolated writers and integrated focused checks.
- [x] Scrap: no prototype code shipped; discarded extra presentation attribute.


# Independent review fixes

# Bug fix

**You own this task. Plan, review, verify.** Delegate investigation and the fix;
stay in the lead.

Be scientific. Every shipped line traces to runtime evidence. A belt-and-suspenders
change that "might help" is a hypothesis, not a fix, and does not ship. When
evidence refutes a hypothesis, revert what it motivated. The smallest change the
evidence justifies ships, nothing more.

1. Reproduce it yourself on the matching surface through the project's
   verification skill or run tooling, even when a report asks the user to
   reproduce. Ask the user only with a stated reason the surface cannot be
   reached, after driving it as far as it goes. If it will not reproduce directly,
   synthesize the trigger, tighten conditions or instrument until it fires.
   [debugging-and-error-recovery](../../debugging-and-error-recovery/SKILL.md)
   owns the reproduction loop.
2. Binary-search the cause. Form candidate hypotheses, seeded by
   [how](../../how/SKILL.md) over the affected subsystem and
   [why](../../why/SKILL.md) for regression history, then rule them out with
   runtime evidence until one survives. When program state is unclear, instrument
   and read it as the code runs; do not guess. When two fixes sharing an assumption
   have failed, write the assumption down and test it
   ([attack the premise](../../code-guidelines/references/attack-the-premise.md)).
   Drive a long hunt with the host's loop mechanism. Confirm the surviving
   mechanism with runtime evidence before planning the fix.
3. Plan the fix. If it crosses a function boundary,
   [architect](../../architect/SKILL.md) first. Delegate the implementation with a
   specific scope per [delegation](../delegation.md), to the strongest model the
   host offers for a subtle cause.
4. Strip the diff: run [deslop](../../deslop/SKILL.md) over the task's own
   changes, then [no-comments](../../no-comments/SKILL.md) when the diff carries
   code comments, then re-run the affected checks.
5. Verify on the same surface. The original reproduction now passes.
   "Inconclusive" or the wrong surface is not a pass; flag it. Unit tests show
   branch behavior, not bug absence.
6. Stage the commits so the failing reproduction lands before the fix. Use
   [test-driven-development](../../test-driven-development/SKILL.md) when the bug
   has a cheap local test path; skip it when the test would be expensive,
   integration-heavy or unclear. This is
   [sequence verifiable units](../../code-guidelines/references/sequence-verifiable-units.md)
   in its canonical form: the failing test first, the fix on top.
7. Deliver through the repository's submission policy
   ([delivery](../../git-workflow-and-versioning/references/delivery.md)).

**Reply:** what was broken, the root cause, the fix, and how you verified it.
Quote the decisive failing and passing output, trimmed to the assertion and the
counts.

## Current checkpoint

- [x] Reuse actual-page reproduction and confirmed causes from independent review.
- [x] Isolated implementation of four findings; root owns regression checks.
- [x] Inspect diff and rerun actual stories in three engines.
- [x] Generated checks and full verify, commit and push; no release.

## Review-fix evidence

- [x] Ground and sketch: existing caption delimiter contract plus explicit code/text kind; no public CSS syntax change.
- [x] Agree and implement: user-authorized fixes; isolated writer integrated and archived.
- [x] Scrap: not needed; existing materials and button variants satisfy the design.
- [x] Red: browser checks reproduced 0px card borders, old CTA color, blur(4px), and Mono prose; two unit regressions failed as predicted.
- [x] Green: 149 focused tests / 6827 assertions; 32 actual-page checks in each of Chromium, Firefox and WebKit.
- [x] Additional small bug: WebKit native pointer activation saved main as prior focus; focusing the opener before showModal restores both sheet demos correctly.
- [x] Diff review: package-local styling and explicit caption classifications, no dependency/export/palette changes, no skipped tests or narrowed assertions. Root reviewed writer changes; root-authored regression checks received self-review.
- [x] Comment review: independent page_comment_review retained two API-contract JSDoc lines, no flags.
- [x] Production docs build and generated checks pass.
- [x] Native Chrome 200% check, restored 100%; receipts and screenshots in .cache/standard-design-review.
- [x] Fresh complete browser acceptance, full verify, commit and push.

- [x] Fresh development/static acceptance: 544 pages, 829 scenes, 10 deep checks per engine/environment; contextual, section, polish, navigation and spacing-consumer checks passed.
- [x] Full verification: `bun run verify --parallel=1`, 12703 pass / 0 fail / 45775 assertions. Initial default-parallel run encountered three timing failures under load; unchanged focused rerun passed 139 tests, then the full single-worker run passed without threshold changes.
- [x] Source hash still matches acceptance; origin/master unchanged before submission.

- [x] Full `bun run check:browser` passed all three engines, including Official, authored easing, six font hosts plus embedded Core, and copied loading examples. Existing engine limitations remain recorded, not reclassified as invalid syntax.
- [x] Committed regressions eaa2ae71 then implementation/evidence 7e2e0b92; pushed origin/master. No publication. Development server remains available on localhost:3000.


# Storybook whole-page Standard design refresh

- [x] Read code-guidelines Principles index.

# Feature

**You own the design. Plan, review, verify.** Delegate implementation. Stay in
the lead.

1. [how](../../how/SKILL.md) over the affected subsystem.
2. [architect](../../architect/SKILL.md) for parallel design exploration when the
   work crosses a function boundary. For a contained change, still name the data
   shape and its organizing structure
   ([model the domain](../../code-guidelines/references/model-the-domain.md))
   before any logic: a state machine over scattered booleans, a table or registry
   over branching, a typed model over repeated shape assumptions.
3. Write the throughput checkpoint as four task-list items. A dimension that does
   not apply (single file, no fan-out) keeps its item with `n/a: <reason>`:
   - **Blocking first steps.** Gates that run before fan-out.
   - **Independent workstreams.** Disjoint files, services or layers parallelize;
     shared writes serialize.
   - **Shared mutable state.** Default to splitting the target
     ([separate before serializing shared state](../../code-guidelines/references/separate-before-serializing-shared-state.md));
     serialize only for a real invariant.
   - **Smallest safe decomposition.** If one worker is best, name why.
4. Delegate the code-writing with a specific scope per
   [delegation](../delegation.md): file paths, the named data shape and its
   structure, success criteria, and its own worktree. When the implementation
   admits several valid shapes (error handling, abstraction layer, test
   structure), delegate through [arena](../../arena/SKILL.md) so the candidates
   surface the alternatives and the cross-judge guards the pick. Slice the work
   with [incremental-implementation](../../incremental-implementation/SKILL.md),
   building, verifying and committing each slice before the next
   ([sequence verifiable units](../../code-guidelines/references/sequence-verifiable-units.md)).
   Port a shared-primitive improvement to every consumer and verify each.
5. Strip the diff: run [deslop](../../deslop/SKILL.md) over the task's own
   changes, then [no-comments](../../no-comments/SKILL.md) when the diff carries
   code comments, then re-run the affected checks.
6. Verify on the matching surface. "Inconclusive" or the wrong surface is not a
   pass; flag it.
7. Rebase into small, ordered commits. Open follow-ups as their own changes.
8. If the design is contested or the change is high-impact,
   [interrogate](../../interrogate/SKILL.md) before shipping. In core
   functionality fix its act-on findings and recheck; elsewhere one round,
   acting on findings inside the feature's intent, fixing a small, clear bug
   among the rest in its own change, and listing what remains.
9. Deliver through the repository's submission policy
   ([delivery](../../git-workflow-and-versioning/references/delivery.md)).

Code-coupled work (one feature, one migration) goes to a single owner with the
checkpoint inline; that owner fans out internally after the blocking phase.
Parent-level fan-out is for slices that produce independent artifacts: audits,
cross-subsystem investigations, competing experiments. Rewrite the checkpoint at
phase boundaries. Spawn a fresh owner rather than chaining interrupts.

**Reply:** what you built, what you chose and why, the throughput checkpoint, and
the open decisions. Use a table for design alternatives.

## Designed phases

- [x] A: Frame actual manager shell, shared content and information defects with runtime evidence.
- [x] B: Define page/chrome ownership, content hierarchy and behavioral regression gates.
- [x] C: Implement scoped shared design changes in an isolated writer worktree; root owns browser regression coverage.
- [x] D: Keep evidence and decision checkpoints here.
- [x] E: Verify actual pages in three engines, full browser acceptance, generated checks and full verify; commit/push without release.

## Exploration swarm
- [x] Frame: map shell styling and content accuracy on HEAD 7e2e0b92, no edits.
- [x] Fan out: two read-only slices, shared page components and documentation data.
- [x] Aggregate: root inspects browser and synthesizes confirmed changes.
- [x] Report: scope, evidence and unresolved gaps.

## Accepted implementation shape
Storybook refresh design, base 7e2e0b92
Settled boundaries: Storybook manager owns navigation/theme/options; preview owns TeaCSS example globals; shared page components own reading hierarchy; LearningDefinition/Scene owns real example render/tokens/properties. Reuse these types and public signatures, no architectural rewrite or new dependency. Architect alternatives skipped for settled-contract edits.
Acceptance criteria (pending full verification): manager and common chrome use supported type steps, Sans navigation/headings, Mono machine content with ligatures off, neutral structural colors and correct materials; toolbar actions minimal, keyboard states retained; accurate full authored intro and purposeful status notices; Variable choices demonstrate real consumers and their measurements, copied code compiles and preserves context; all existing navigation leaves/scenes remain discoverable; three browser dev/static acceptance and full verify pass.
Scope: ~15 shared presentation files plus Variable scene/content and relevant tests/docs. No Standard/Official semantics, palette or release change. Preserve primary-900. No publication.
Throughput: Blocking first steps = source/runtime baseline and agreed existing contracts. Independent workstreams = isolated implementation vs root regression harness. Shared mutable state = writer worktree, integrate only after writer stops; browser/generation/build sequential after integration. Smallest safe decomposition = one owner for coupled manager/preview styling and data rendering, root verifies actual artifact.

- [x] Final delivery: 4f22e5e8 pushed to origin/master; no publication. Full verify passed 12706 tests / 45864 assertions / 46 snapshots. Full browser suite and dev/static Storybook acceptance passed. Dev server refreshed on localhost:3000; temporary servers and isolated worktree cleaned up.


# Storybook independent review fixes

# Bug fix

**You own this task. Plan, review, verify.** Delegate investigation and the fix;
stay in the lead.

Be scientific. Every shipped line traces to runtime evidence. A belt-and-suspenders
change that "might help" is a hypothesis, not a fix, and does not ship. When
evidence refutes a hypothesis, revert what it motivated. The smallest change the
evidence justifies ships, nothing more.

1. Reproduce it yourself on the matching surface through the project's
   verification skill or run tooling, even when a report asks the user to
   reproduce. Ask the user only with a stated reason the surface cannot be
   reached, after driving it as far as it goes. If it will not reproduce directly,
   synthesize the trigger, tighten conditions or instrument until it fires.
   [debugging-and-error-recovery](../../debugging-and-error-recovery/SKILL.md)
   owns the reproduction loop.
2. Binary-search the cause. Form candidate hypotheses, seeded by
   [how](../../how/SKILL.md) over the affected subsystem and
   [why](../../why/SKILL.md) for regression history, then rule them out with
   runtime evidence until one survives. When program state is unclear, instrument
   and read it as the code runs; do not guess. When two fixes sharing an assumption
   have failed, write the assumption down and test it
   ([attack the premise](../../code-guidelines/references/attack-the-premise.md)).
   Drive a long hunt with the host's loop mechanism. Confirm the surviving
   mechanism with runtime evidence before planning the fix.
3. Plan the fix. If it crosses a function boundary,
   [architect](../../architect/SKILL.md) first. Delegate the implementation with a
   specific scope per [delegation](../delegation.md), to the strongest model the
   host offers for a subtle cause.
4. Strip the diff: run [deslop](../../deslop/SKILL.md) over the task's own
   changes, then [no-comments](../../no-comments/SKILL.md) when the diff carries
   code comments, then re-run the affected checks.
5. Verify on the same surface. The original reproduction now passes.
   "Inconclusive" or the wrong surface is not a pass; flag it. Unit tests show
   branch behavior, not bug absence.
6. Stage the commits so the failing reproduction lands before the fix. Use
   [test-driven-development](../../test-driven-development/SKILL.md) when the bug
   has a cheap local test path; skip it when the test would be expensive,
   integration-heavy or unclear. This is
   [sequence verifiable units](../../code-guidelines/references/sequence-verifiable-units.md)
   in its canonical form: the failing test first, the fix on top.
7. Deliver through the repository's submission policy
   ([delivery](../../git-workflow-and-versioning/references/delivery.md)).

**Reply:** what was broken, the root cause, the fix, and how you verified it.
Quote the decisive failing and passing output, trimmed to the assertion and the
counts.

## Task scope
- [x] Reuse independently reproduced findings; inspect affected contracts.
- [x] Add failing runtime regression coverage for all four gaps.
- [x] Delegate scoped implementation in an isolated worktree; integrate reviewed changes.
- [x] Run original browser reproductions in all three engines, full browser suites, docs/static checks and bun run verify.
- [x] Review diff, commit test before fix, push master; no release.

## Fix contracts and baseline
Data shapes stay settled: role-step tables and matrix source ramps, IconDetails tab state, manager theme vars and native popup markup. No public API or new dependency. Architect alternatives skipped for settled-contract edits.
Root owns checkReviewRegressions(page, base) in existing design-check module with evidence names per theme; implementation agent owns source and focused unit tests in isolated worktree.
Reproduction: .cache/storybook-review-fixes/red.log captures all 12 expected failures across light/dark including actual system font, identical icon mode style, primary200 vs900, menu radius2px/fill/shadow. Focus restoration needed event completion, fixed test wait then observed pass.

Final delivery: regression commit 8667bd92, fix commit 0cd365b4 pushed to origin/master. Full verify: 12706 tests, 0 failures, 45871 assertions, 46 snapshots. Dev/static: 3 engines each, 544 pages and 829 scenes per engine, 10 deep checks plus contextual/sections/design/chrome/dense/review/navigation. Final generated checks passed. Temporary acceptance servers stopped; localhost:3000 retained. No publication.

# Code toolbar boundaries and component radius audit

# Bug fix

**You own this task. Plan, review, verify.** Delegate investigation and the fix;
stay in the lead.

Be scientific. Every shipped line traces to runtime evidence. A belt-and-suspenders
change that "might help" is a hypothesis, not a fix, and does not ship. When
evidence refutes a hypothesis, revert what it motivated. The smallest change the
evidence justifies ships, nothing more.

1. Reproduce it yourself on the matching surface through the project's
   verification skill or run tooling, even when a report asks the user to
   reproduce. Ask the user only with a stated reason the surface cannot be
   reached, after driving it as far as it goes. If it will not reproduce directly,
   synthesize the trigger, tighten conditions or instrument until it fires.
   [debugging-and-error-recovery](../../debugging-and-error-recovery/SKILL.md)
   owns the reproduction loop.
2. Binary-search the cause. Form candidate hypotheses, seeded by
   [how](../../how/SKILL.md) over the affected subsystem and
   [why](../../why/SKILL.md) for regression history, then rule them out with
   runtime evidence until one survives. When program state is unclear, instrument
   and read it as the code runs; do not guess. When two fixes sharing an assumption
   have failed, write the assumption down and test it
   ([attack the premise](../../code-guidelines/references/attack-the-premise.md)).
   Drive a long hunt with the host's loop mechanism. Confirm the surviving
   mechanism with runtime evidence before planning the fix.
3. Plan the fix. If it crosses a function boundary,
   [architect](../../architect/SKILL.md) first. Delegate the implementation with a
   specific scope per [delegation](../delegation.md), to the strongest model the
   host offers for a subtle cause.
4. Strip the diff: run [deslop](../../deslop/SKILL.md) over the task's own
   changes, then [no-comments](../../no-comments/SKILL.md) when the diff carries
   code comments, then re-run the affected checks.
5. Verify on the same surface. The original reproduction now passes.
   "Inconclusive" or the wrong surface is not a pass; flag it. Unit tests show
   branch behavior, not bug absence.
6. Stage the commits so the failing reproduction lands before the fix. Use
   [test-driven-development](../../test-driven-development/SKILL.md) when the bug
   has a cheap local test path; skip it when the test would be expensive,
   integration-heavy or unclear. This is
   [sequence verifiable units](../../code-guidelines/references/sequence-verifiable-units.md)
   in its canonical form: the failing test first, the fix on top.
7. Deliver through the repository's submission policy
   ([delivery](../../git-workflow-and-versioning/references/delivery.md)).

**Reply:** what was broken, the root cause, the fix, and how you verified it.
Quote the decisive failing and passing output, trimmed to the assertion and the
counts.

## Task checklist
- [ ] Reproduce selected tab bottom edge and toolbar corner defects in actual breadcrumb page.
- [ ] Audit shared code panels and Official component boundary/radius compositions; distinguish intended geometry.
- [ ] Delegate scoped fix; preserve primary-900, keyboard semantics, focus and valid tests.
- [ ] Add behavior regression coverage, sync design guidance/examples as needed.
- [ ] Review and run build/verify before browser checks; full dev/static three-browser evidence.
- [ ] Commit regression then fix, push master, no release.

Runtime roots confirmed 2026-10-19: selected rounded code tab has inset 0 -2px shadow; footer corner hit-tests land on code background outside rounded frame; Official tabs example changes bottom border 1px→2px; dock-item radius regression expects4px, sees8px. Fix scoped to surface ownership and stable selected control geometry. Original failures recorded .cache/component-boundaries/red.log and unit-red.log. Implementation delegated to isolated component-boundaries worktree; main owns tests. Material-sunken remains radius-free, Join and6px tab-list geometry retained.

Domain/structure: existing DOM containment owns surface contours, and existing ARIA selected state owns tab feedback. No extra component mode or public signature is needed. Apply Model the domain by keeping radius ownership at the containing panel/footer boundary, rather than globally rounding material-sunken. Broader source scan: joined groups, tab lists, card clipping, round avatar/status/radio, pill toggle/progress/meter, phone geometry, menus/toolbar checked for intentional shape exceptions. Regression checks added to existing polish and native Official suites; original assertions preserved except standalone GuideCode radius0→8 corrects the demonstrated design defect and adds separator verification.

Independent review boundary_verdict found no actionable issues. Chromium probes cover radius factors0/.5/1/2, non-final code footers and IconCatalog standaloneCodePanel. First fullverify failed2 guardchecks: documentation170675byte budget and arbitraryradius shapechecker. Reduced repeatedprose to169856 bytes; never changedthreshold. Added narrow exact Specimen concentricfooter exception with negativecases for otherfiles/wrongstep/wrongborder/wrongedge, and retained original arbitrary-radius rejections. Focusedguards25pass/113assertions; reviewer confirmed no blanketweakening. Actual user breadcrumb screenshot now has continuousframebottom and no underline in light/dark. Fullverifyrerun inprogress.

Completed component boundary audit. Full verify12707tests/45872assertions passed; native3browser suite passed; dev/static each544pages/829scenes/10deepchecks and polish61boundarychecks perengine passed. Existing design32/chrome14/review12/dense47 checks retained. Native200% screenshots saved. Generated checks and29finalfocusedtests passed. Acceptance source848b18016218a1bf08cd38e1c8c5147557d71105da85c00554662c0a280cbf45. Tests21bf443f thenfixc9846719 committed and pushed origin/master; no release. Writer worktreearchived, temp3110/3111serversstopped, ownedChrome tabclosed; original3000server preserved. No task blockers. Preexisting untrackedtodo.md left local.
