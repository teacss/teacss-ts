# Specs

This folder holds active, executable SDD-style behavior contracts for TeaCSS — each an independent, verifiable slice of an accepted proposal, with requirements, examples, expected output, and acceptance criteria.

The current v0 language and status overview lives in [`docs/proposals/v00-teacss.md`](../proposals/v00-teacss.md). Implemented behavior is locked by code and tests; completed specs are removed from this folder and remain available through git history.

## Rules

- Each spec traces back to a proposal: filename is `v<NN>.<seq>-<slug>.md`, where `<NN>` is the source proposal's number and `<seq>` is a zero-padded sequence within that proposal.
- Use lowercase kebab-case slugs.
- Each spec should include requirements, examples, expected output, verification, and acceptance criteria.
- Each spec should include a post-implementation test cleanup note: after implementation, delete redundant test cases that only covered old spelling, duplicated matrices, or temporary migration scaffolding.
- Specs describe behavior that should be locked by tests; keep tradeoffs and pending direction in `docs/proposals/`.
- Mutable attributes (priority, status) live in the spec body and this index, never in the filename.
- Update this index when adding or removing spec files.

## Active specs

- [v00.01 Rule inset junction token abbreviation](v00.01-rule-inset-jun.md) — Accepted / P1: replace the `junction` component in rule-inset TeaCSS tokens with `jun` while preserving emitted CSS property names.
