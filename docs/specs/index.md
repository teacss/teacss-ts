# Specs

This folder holds executable SDD-style behavior contracts for TeaCSS — each an independent, approved, verifiable change with requirements, examples, expected output, and acceptance criteria.

The current v0 language and status overview lives in [`docs/proposals/v00-teacss.md`](../proposals/v00-teacss.md). Implemented behavior is locked by code and tests. Completed specs may remain here when they are the normative implementation record; otherwise they remain available through git history.

## Rules

- Each spec uses a stable `v<NN>.<seq>-<slug>.md` identity. The number groups related implementation slices and does not require a retained proposal file.
- Use lowercase kebab-case slugs.
- Each spec should include requirements, examples, expected output, verification, and acceptance criteria.
- Each spec should include a post-implementation test cleanup note: after implementation, delete redundant test cases that only covered old spelling, duplicated matrices, or temporary migration scaffolding.
- Active specs may describe approved future behavior. Update the v00 current-state record only when that behavior is implemented.
- Mutable attributes (priority, status) live in the spec body and this index, never in the filename.
- Update this index when adding or removing spec files.

## Active specs

None.

## Implemented specs

- [Shape-driven class merging](v02.01-shape-driven-merge.md) — Implemented, P1. Shape-driven merge 的公共 API、preset footprint、测试、审计、性能与打包规范记录。
