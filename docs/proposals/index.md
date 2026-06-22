# Proposals

This folder stores language and package direction before or during implementation.

## Rules

- Add one focused Markdown file per proposal.
- Use lowercase kebab-case filenames.
- State status clearly: `Draft`, `Accepted`, `Implemented`, or `Superseded`.
- Keep tradeoffs, rejected options, and scope boundaries in proposals.
- Move executable requirements and acceptance criteria into `docs/specs/` once behavior should be locked down.
- Update this index when adding or removing proposal files.

## Index

- [TeaCSS v0 Proposal](v00-atomic-language.md): atomic utility language, token shape, values, `@` condition axis, grouping, and base syntax decisions.
- [TeaCSS v1 Proposal](v01-shortcuts-recipes.md): shortcuts and recipes on top of the v0 atomic language.
- [v02 · Documentation Restructure](v02-docs-restructure.md) — Implemented: align the `docs/` tree and agent entry files with the billgo-skills documentation standard (classification, versioned naming, indexes, single-source `AGENTS.md`).
- [v03 · Rules Storybook Gallery](v03-rules-storybook-gallery.md) — Implemented: render every preset-standard rule category as a browsable Storybook gallery under the existing `storySort` taxonomy, grounded in `docs/knowledge/vocabulary.md`.
- [v04 · Vocabulary Reference Docs (addon-docs)](v04-vocabulary-reference-docs.md) — Implemented: add a Tailwind-style class → emitted-CSS reference layer in Storybook via `@storybook/addon-docs`, one table per rule category beside its v03 demo.
- [v05 · Inline Vocabulary Table](v05-inline-vocab-table.md) — Implemented: render the v04 class→CSS table as a component on each category's demo page (single leaf), dropping the separate addon-docs Docs pages.
- [v06 · Property-Level Page Split](v06-property-page-split.md) — Implemented: split each rule category into one story per CSS property (teasim-style `rules/<category>/<property>`), slicing the v04 tables per property.
- [v07 · Language Server](v07-language-server.md) — Implemented: re-ground `@teacss/language-server` on TeaCSS core/preset for UnoCSS-style editor intelligence, and add Master-CSS-style inline token syntax highlighting (LSP semantic tokens) that decomposes each TeaCSS token into its grammatical segments.
- [v08 · Full Package Test Coverage](v08-full-test-coverage.md) — Accepted: require every `packages/*` package to carry meaningful automated tests and add a verification gate that fails on test-less packages, so `bun test` green actually proves the whole workspace works (6 packages currently have no tests).
- [v09 · Language Service](v09-language-service.md) — Accepted: extract `@teacss/language-service`, a framework-agnostic editor-intelligence library (semantic tokens, completion, hover, colors over a TextDocument, no LSP connection), and make `@teacss/language-server` a thin LSP adapter over it — mirroring Master CSS's language-service / language-server split, enabling non-LSP consumers (web/Monaco).
- [v10 · Codebase Health & Maintainability](v10-codebase-health.md) — Draft: behavior-preserving health work now that package boundaries are clean — decompose `@teacss/core`'s `generator.ts`/`types.ts` god-objects along the pipeline, strengthen the test gate beyond "a test file exists", add a CI packaging-correctness check, and replace tooling's internal-shape access with a typed core seam.
