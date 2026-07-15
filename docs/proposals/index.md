# Proposals

This folder records language and package direction.

## Rules

- Add one focused Markdown file per proposal.
- Use lowercase kebab-case filenames.
- State status clearly: `Draft`, `Accepted`, `Implemented`, or `Superseded`.
- Keep tradeoffs, rejected options, and scope boundaries in proposals.
- Update this index when adding or removing proposal files.

## Index

- [TeaCSS v0 - Core Record](v00-teacss.md) - Implemented core / accepted direction: the short v0 record covering the first principle, the in-progress shorthand whitelist, minimal token syntax, configuration boundary, architecture boundary, current status, and links to package documentation, tests, and Storybook references.
- [Document and element reset profiles](v01-element-reset-profiles.md) - Draft, P1: add explicit `reset:document` and closed `reset:<html-tag>` profiles for document-wide and local UA-style neutralization.
- [Shape-driven class merging](v02-shape-driven-merge.md) - Implemented, P1: each preset owns a deterministic shape-driven plugin and local `cn`, and the unified `teacss` `cn` composes the official plugins without runtime value validation.
