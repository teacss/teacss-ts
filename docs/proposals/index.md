# Current contract and proposals

## Current contract

[TeaCSS v0](v00-teacss.md) is the single consolidated record of implemented
syntax, architecture, and behavior. Git history retains superseded proposals.

## Proposals

| Target | Proposal | Status |
| --- | --- | --- |
| 0.6.1 | [Naming, logical layout, and commons](v0.6.1-standard-logical-axes.md) — unify Standard names; add logical dividers and correct per-axis output; add physical `dimensions:` and logical `size:` with min/max variants and cumulative Classes coverage; unify Official families, parts and dependent variants; define 22 commons including complete inline modes, content inline bounds and four surface presets, plus text and Stat-part renames. | TeaCSS implemented and verified; not released. Astrosim migration is a separate task. |
| 0.6.2 | [Role palette composition, inheritance and spacing scaling](v0.6.2-role-color-schemes.md) — CSS lists define built-in choices and emitted mappings without theme.rolePalettes; independent inheritance and color-variable overrides; bounded CSS output; `--scaling` controls `--spacing`, which supplies all default distance scales. | Reviewed for implementation: concise decisions, three specs with distinct responsibilities, effective color dependencies and configuration recovery defined. Implementation pending. |

The 0.6.1 migration must update all affected TeaCSS and Astrosim source,
call sites, generated artifacts, tests, documentation, and Skills together.
Old Standard and listed Official names are removed, not retained as deprecated
accepted forms. Completion requires both repositories to be migrated and verified;
a documentation update alone is not a code upgrade.

Proposals are not shipped contracts. Before implementation, record the complete
approved contract in `docs/specs/`; update the current contract only when the
behavior is implemented.
