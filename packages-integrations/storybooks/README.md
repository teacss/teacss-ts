# @teacss/storybooks

Private Storybook support components for the TeaCSS workspace.

This private, source-only package is consumed by the root Storybook development environment. It participates in the fixed workspace version group but is not published.

Use the entry that matches the Storybook surface:

- `@teacss/storybooks` for shortcut specimen presentation.
- `@teacss/storybooks/standard/<module>` for standard, concept, and article presentation, guidance, and reference data. Story files use explicit module entries so dependency ownership stays visible and circular barrel initialization is avoided.
- `@teacss/storybooks/testing` for server-rendering story demos in tests.

## What it provides

- `VariantGrid` — the single-entry story canvas: one labeled section per variant axis, state row, or composition row.
- `specimenRow` — creates a labeled row, frames its specimens, and generates example snippets by default. Pass `code: false` when a row only needs side-by-side demos.
- `Specimen` — one framed example: an optional caption, the demo centered on a card, and its snippet underneath.
- `CodePanel` — shows line numbers, JSX highlighting, copying, and progressive disclosure. Snippets longer than the five-line teaser start collapsed; short snippets render without reveal controls. Closed content is `inert`; open content is a named, focusable scroll region.
- `specimenCode` — serializes a rendered React tree back into the JSX a consumer would write.
- `Canvas` — story scaffolding: a box that reserves room so an absolutely positioned child (an open dropdown panel, a tooltip bubble) is drawn rather than clipped by the specimen frame. Marked with `canvasSpecimen`, so it never reaches a snippet.
- `canvasSpecimen` — marks any component as scaffolding rather than example. The serializer renders its children in its place, at its own depth. `isCanvas` can only dismiss a host element, so without this a wrapper written as a component is emitted as documentation rather than scaffolding.
- `tone` — shared semantic colour utility strings. Geometry and type stay with their story because they are not colour roles.
- `DemoCanvas` — standard-story scaffolding for introductions, authored examples, and generated token references.
- `GuidePage` and related guide components — the common concept and usage-document presentation shell.
- `renderDemo` — cached static rendering for direct Storybook demo assertions.

See [Story presentation](../../docs/guides/maintaining.md#story-presentation) for the conventions these components encode.
