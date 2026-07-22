# Specs

This folder holds active executable behavior contracts for approved TeaCSS changes.

The implemented v0 state lives in [`docs/proposals/v00-teacss.md`](../proposals/v00-teacss.md) and is locked by code, tests, and public documentation. Completed specs are removed after implementation and remain available through Git history.

## Rules

- Each spec uses a stable `v<NN>.<seq>-<slug>.md` identity. The number groups related implementation slices and does not require a retained proposal file.
- Use lowercase kebab-case slugs.
- Each spec should include requirements, examples, expected output, verification, and acceptance criteria.
- Each spec should include a post-implementation test cleanup note: after implementation, delete redundant test cases that only covered old spelling, duplicated matrices, or temporary migration scaffolding.
- Active specs may describe approved future behavior. When it is implemented, update v00, remove the completed spec, and update this index.
- Mutable attributes (priority, status) live in the spec body and this index, never in the filename.
- Update this index when adding or removing spec files.

## Active specs

| Spec | Status | Priority | Summary |
| --- | --- | --- | --- |
| [`v00.61-addon-native-performance-pipeline.md`](v00.61-addon-native-performance-pipeline.md) | Draft | P0 | 把 source index、standard candidate compiler 与 CSS emitter 融合进单一 addon state，并以严格的语义等价 benchmark 验证相对 Tailwind CSS 的性能优势。 |
