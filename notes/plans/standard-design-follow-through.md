# Standard design follow-through

Scope: [accepted specification](../specs/standard-design-follow-through.md),
2026-10-19. Baseline is `164944d9`; its recorded bare verify passed 12,675 tests
and the three-browser matrix passed. No source changes preceded this audit.

## Decisions and throughput

- Blocking first steps: inspect the current contract and audit evidence; compare
  two independent loading designs before changing shared CSS.
- Independent workstreams: Official defaults, Storybook shell, and interactive
  examples each have a separate writer and isolated worktree.
- Shared mutable state: one integrator owns generated outputs, documentation and
  final browser evidence. Builds and packaging run serially.
- Smallest safe decomposition: three file partitions share one acceptance
  contract; focused checks precede integration and one final matrix.

| Loading design | Decision |
| --- | --- |
| Conditional spinner child with immediate busy state | Selected: preserves existing markup and introduces no public state attribute. A phase union and request identity own timing and cleanup. |
| Separate data attribute for presentation | Rejected: changes existing busy markup and adds a public state synchronization contract. |
| CSS delay or delayed busy semantics | Rejected: neither owns request cleanup and duplicate prevention; delaying busy misrepresents the request. |

The external standard-design skill remains the design authority. The repo's
published Skill is synchronized here; installing a new downstream plugin is
outside this delivery. Existing generic offscreen and scale primitives remain
opt-in capabilities. Primary-900 and the approved large-button geometry remain.

Independent findings are recorded in the [review](standard-design-follow-through-review.md).

## Verification

- [x] D1: explicit active colors and no-hover keyboard regression.
- [x] D2: material geometry, theme modes and manager fonts in dev/static.
- [x] D3: semantic and disabled action contexts, minimal Cancel.
- [x] D4: opacity-only icon fade, sheet offsets and reduced motion.
- [x] D5: stat metrics and type allowance documentation.
- [x] D6: controlled-clock loading lifecycle in three browsers.
- [x] D7: focused checks, independent review, three-browser acceptance, generated
  checks, Skill links and full verify. Submission is recorded in Git.

Bare `bun run verify` passed 12,700 tests across 477 files with 45,764
assertions. The full component matrix passes Chromium 153.0.8010.12, Firefox
155.0 and WebKit 26.6, including authored easing, six font-delivery hosts plus
embedded Core, and the copied loading lifecycle. The 32-palette minimum primary
contrast remains 4.63739720644886:1.

Final Storybook acceptance covers 544 pages and 829 scenes in development and
static builds across all three engines, plus contextual, section, polish,
navigation, generated-consumer and native 200% zoom checks. Generated outputs
and local documentation links pass. See the [final evidence](standard-design-follow-through-evidence.json).

## Delivery boundary

No npm or Marketplace publication, release command or downstream notification.
Known browser capability observations remain separate from syntax validity.
