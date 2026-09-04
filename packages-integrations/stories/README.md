# @teacss/stories

Private Storybook support components for the TeaCSS workspace.

This source-only package is consumed by the root Storybook development environment. It is excluded from publishable package builds and the Nx release group.

## What it provides

- `VariantGrid` — the single-entry story canvas: one labeled section per variant axis, state row, or composition row.
- `specimenRow` — creates a labeled row, frames its specimens, and generates example snippets by default. Pass `code: false` when a row only needs side-by-side demos.
- `Specimen` — one framed example: an optional caption, the demo centered on a card, and its snippet underneath.
- `CodePanel` — shows line numbers, JSX highlighting, copying, and progressive disclosure. Snippets longer than the five-line teaser start collapsed; short snippets render without reveal controls. Closed content is `inert`; open content is a named, focusable scroll region.
- `specimenCode` — serializes a rendered React tree back into the JSX a consumer would write.
- `Canvas` — story scaffolding: a box that reserves room so an absolutely positioned child (an open dropdown panel, a tooltip bubble) is drawn rather than clipped by the specimen frame. Marked with `canvasSpecimen`, so it never reaches a snippet.
- `canvasSpecimen` — marks any component as scaffolding rather than example. The serializer renders its children in its place, at its own depth. `isCanvas` can only dismiss a host element, so without this a wrapper written as a component is emitted as documentation rather than scaffolding.
- `tone` — shared semantic colour utility strings. Geometry and type stay with their story because they are not colour roles.

See [Story presentation](../../docs/guides/maintaining.md#story-presentation) for the conventions these components encode.
