# Current contract and proposals

## Current contract

[TeaCSS v0](v00-teacss.md) is the single consolidated record of implemented
syntax, architecture, and behavior. Git history retains superseded proposals.

## Proposals

| Target | Proposal | Status |
| --- | --- | --- |
| 0.6.1 | [Naming, logical dividers, and sizing](v0.6.1-standard-logical-axes.md) — unify Standard names; add logical divider width/color/style and correct per-axis output; add physical `dimensions:` and logical `size:` to Standard sizing, each with `min-` / `max-` variants, per-group value intersections, and cumulative Classes coverage. | Names, scope, and clean-cut migration confirmed; no legacy aliases or compatibility window. Implementation and release pending. |

The 0.6.1 migration must update all affected TeaCSS and Astrosim source,
call sites, generated artifacts, tests, documentation, and Skills together.
Old names are removed, not retained as deprecated accepted forms. Completion
requires both repositories to be migrated and verified; a documentation update
alone is not a code upgrade.

Proposals are not shipped contracts. Before implementation, record the complete
approved contract in `docs/specs/`; update the current contract only when the
behavior is implemented.
