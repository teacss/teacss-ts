# Current contract and proposals

## Current contract

[TeaCSS v0](v00-teacss.md) is the single consolidated record of implemented
syntax, architecture, and behavior. Git history retains superseded proposals.

## Proposals

| Target | Proposal | Status |
| --- | --- | --- |
| 0.6.1 | [Naming, logical layout, and commons](v0.6.1-standard-logical-axes.md) — unify Standard names; add logical dividers and correct per-axis output; add physical `dimensions:` and logical `size:` with min/max variants and cumulative Classes coverage; unify Official families, parts and dependent variants; define 22 commons including complete inline modes, content inline bounds and four surface presets, plus text and Stat-part renames. | TeaCSS implemented and verified; not released. Astrosim migration is a separate task. |
| 0.6.2 | [Global html colors and spacing scaling](v0.6.2-role-color-schemes.md) — CSS lists define built-in choices and emitted mappings; seven roles, data-css-appearance and mode aliases act only on html; plain root selectors replace nested color scopes; `--scaling` controls `--spacing` and default distance scales. | Implemented and verified; three completed specs. Publication is separate. |
| 0.6.3 | [Official cross-framework styles](v01-official-cross-framework-styles.md) — share CSS through Official shortcuts; Astro and React maintain independent recipes. Add shadow focus and independent overlay content with explicit adapter boundaries. | Implemented and verified; three completed specs, browser matrices and performance records. Table/Sheet and consumer migrations deferred; publication is separate. |
| Unassigned | [Official background patterns and gradient boundaries](v02-official-background-patterns.md) — provide twelve `bg-pattern-*` background-image geometries; exclude letter-grid, fading-hatch and both mask patterns; define line-grid as transparent horizontal lines; retain framework recipes and complete gradient designs. | Accepted with a complete implementation plan: exact geometry, color inputs, consumer migration, Storybook presentation and four expanded sidebar roots. Not implemented or released. |

The 0.6.1 migration must update all affected TeaCSS and Astrosim source,
call sites, generated artifacts, tests, documentation, and Skills together.
Old Standard and listed Official names are removed, not retained as deprecated
accepted forms. Completion requires both repositories to be migrated and verified;
a documentation update alone is not a code upgrade.

Proposals are not shipped contracts. Before implementation, record the complete
approved contract in `docs/specs/`; update the current contract only when the
behavior is implemented.
