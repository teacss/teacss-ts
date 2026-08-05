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

The v04 group answers the `@teasim/astro` upstream findings (63-family
component-library audit against 0.3.1, re-verified against 0.3.2). Priority
runs 1 (highest) to 5.

| Spec | Title | Priority | Status |
| --- | --- | --- | --- |
| [v04.1](v04.1-unmatched-token-diagnostics.md) | Unmatched-token diagnostics + `generate()` group parity | 1 | proposed |
| [v04.2](v04.2-vendor-pseudo-merge-isolation.md) | Vendor-pseudo merge isolation | 2 | proposed |
| [v04.3](v04.3-standard-vocabulary-corrections.md) | Standard vocabulary corrections (`position-vis`, `overscroll` logical axes, `letter-spacing`) | 3 | proposed |
| [v04.4](v04.4-arbitrary-value-escape-hatch.md) | Arbitrary-value escape hatch for keyword rules | 3 | proposed |
| [v04.5](v04.5-reset-layer-ordering.md) | Reset layer ordering | 4 | proposed |
| [v04.6](v04.6-recipe-introspection.md) | Recipe introspection | 4 | proposed |
| [v04.7](v04.7-scoped-fragment-shortcuts.md) | Scoped fragments via shortcuts (rejects new scanner syntax) | 5 | proposed |
