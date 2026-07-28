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

- [v00.64 Class recipe composition](v00.64-class-variant-composition.md) —
  Accepted, P1. Add a pre-bound `teacss#defineRecipe`, an advanced
  `@teacss/classes#createDefiner`, a standalone join-only
  `@teacss/classes#defineRecipe`, one `parts.root`-based component model, compound
  variants, invocation-local part selection and `className` overrides,
  single-sided boolean states, and same-definer single-parent extension across
  correctly peer-resolved package boundaries.
