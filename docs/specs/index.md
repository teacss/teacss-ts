# Specs

This folder holds executable, SDD-style behavior contracts for TeaCSS — each an independent, verifiable slice of an accepted proposal, with requirements, examples, expected output, and acceptance criteria.

The current v0 language and status overview lives in [`docs/proposals/v00-teacss.md`](../proposals/v00-teacss.md). Specs here lock down accepted behavior slices, often before they ship, and remain the executable contract after implementation.

## Rules

- Each spec traces back to a proposal: filename is `v<NN>.<seq>-<slug>.md`, where `<NN>` is the source proposal's number and `<seq>` is a zero-padded sequence within that proposal.
- Use lowercase kebab-case slugs.
- Each spec should include requirements, examples, expected output, verification, and acceptance criteria.
- Each spec should include a post-implementation test cleanup note: after implementation, delete redundant test cases that only covered old spelling, duplicated matrices, or temporary migration scaffolding.
- Specs describe behavior that should be locked by tests; keep tradeoffs and pending direction in `docs/proposals/`.
- Mutable attributes (priority, status) live in the spec body and this index, never in the filename.
- Update this index when adding or removing spec files.

## Index

| Spec | Status | Priority | Summary |
|---|---|---|---|
| [v00.01-gradient-assembly.md](./v00.01-gradient-assembly.md) | accepted | P1 | Shared generated gradient assembly with `bg-g:*` / `border-g:*` type entries, explicit stop fields, and `g-<index>:none` deactivation. |
| [v00.02-gradient-surface-components.md](./v00.02-gradient-surface-components.md) | done | P1 | Type entries use `bg-g:*` / `border-g:*`; scoped components use `bg-g-*` / `border-g-*` while retaining shared `g-*`. |
| [v00.03-mask-gradient-single-layer.md](./v00.03-mask-gradient-single-layer.md) | done | P1 | Single-layer `mask-g:*` gradients that read shared `g-*` state and support mask-only overrides. |
