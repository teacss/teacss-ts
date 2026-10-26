# Storybook Sources

This tree owns the workspace's Storybook pages. Keep source files in exactly one
of the four source groups below. A story's static `title` must start with the
same group name.

| Group        | Responsibility                                                                   |
| ------------ | -------------------------------------------------------------------------------- |
| `concepts/`  | Concepts, setup guides, syntax, palette, and coverage.                           |
| `standard/`  | One category file per Standard vocabulary group and its authored property demos. |
| `official/`  | Official preset specimens under `commons` and `components`, including prose and Han typography. |
| `icons/`     | One searchable catalogue per bundled icon collection.                            |

## Source boundaries

- Keep `.stories.tsx` files declarative: static metadata, static named exports,
  and wiring to an authored demo or shared specimen grid.
- Keep reusable Storybook presentation in `@teacss/storybooks`; keep
  vocabulary data and generated loaders in `standard/_vocab/`.
- In Standard category files, call `standardStories("<category>")` once and use
  the returned `story` factory for every property export. The category title,
  factory binding, and directory name must agree.
- Official preset files share the title for their source folder:
  `official/commons` or `official/components`. Their PascalCase export and
  story `name` continue to match the filename. Render the `rows` through
  `VariantGrid`.
- Use `@teacss/storybooks/testing`: `renderDemo` for a zero-prop component and
  `renderStoryNode` for composed JSX. Story tests must not import
  `react-dom/server` directly.
- Treat `*.generated.*` and `standard/_vocab/tables.generated/` as generated
  output. Change their authored source and run the matching generator.

Run `bun run audit:story-structure`, `bun run audit:stories`,
`bun run audit:learning`, and `bun run check:generated` after Storybook changes.
For Standard authoring steps and verification commands, see
[`notes/guides/storybook-gallery.md`](../notes/guides/storybook-gallery.md).
