# Storybook Sources

This tree owns the workspace's Storybook pages. Keep source files in exactly one
of the five public groups below; a story's static `title` must start with the
same group name.

| Group | Responsibility |
| --- | --- |
| `articles/` | Article preset examples and Han-script variants. |
| `concept/` | Concepts, setup guides, syntax, palette, and coverage. |
| `icons/` | One searchable catalogue per bundled icon collection. |
| `shortcuts/` | Structural shortcut specimens; shared foundations appear under the compact `commons` subgroup, while components remain direct children. |
| `standard/` | One category file per Standard vocabulary group and its authored property demos. |

## Source boundaries

- Keep `.stories.tsx` files declarative: static metadata, static named exports,
  and wiring to an authored demo or shared specimen grid.
- Keep reusable Storybook presentation in `@teacss/storybooks`; keep
  vocabulary data and generated loaders in `standard/_vocab/`.
- In Standard category files, call `standardStories("<category>")` once and use
  the returned `story` factory for every property export. The category title,
  factory binding, and directory name must agree.
- In component Shortcut files, the filename, `shortcuts/<name>` title,
  PascalCase export, and story `name` describe the same shortcut. Commons files
  share the `shortcuts/commons` title while their export and story name continue
  to match the filename. Render the `rows` through `VariantGrid`.
- Use `@teacss/storybooks/testing`: `renderDemo` for a zero-prop component and
  `renderStoryNode` for composed JSX. Story tests must not import
  `react-dom/server` directly.
- Treat `*.generated.*` and `standard/_vocab/tables.generated/` as generated
  output. Change their authored source and run the matching generator.

## Verification

- `bun run audit:story-structure` checks all five groups, static titles,
  Standard bindings, Shortcut metadata, and the shared test-render boundary.
- `bun run audit:stories` checks all 453 Standard property pages against the
  vocabulary manifest and generated rows.
- `bun run audit:learning` renders and checks every teaching page.
- `bun run check:generated` verifies vocabulary, syntax, navigation order, and
  published Skill references are current.

The detailed Standard authoring workflow lives in
[`docs/guides/storybook-gallery.md`](../docs/guides/storybook-gallery.md).
