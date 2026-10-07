# Authoring a Standard Gallery Page

Each `standard/<group>` maps to a key in
[`categories.ts`](../../stories/standard/_vocab/categories.ts). Every unique
`property` becomes one Storybook page; several prefixes may share that page.
Pages render a title and learning goal, a property overview, open **Core examples**,
and collapsed **Token reference**. The overview lists the choice tier, CSS mapping,
utility prefixes, and available value groups from the generated vocabulary.
Token CSS always comes from `presetStandard`, never handwritten output.

The global `SiteFrame` decorator owns page width, padding and breadcrumbs. The
shared guide and example templates own their internal rhythm. Mark document
section headings with `data-doc-heading` for the desktop outline, keeping demo
headings out. Icons is a searchable catalog with its own audit profile, rather
than a Core examples / Token reference page.

## Key files

```text
packages-integrations/storybooks/src/standard/
  DemoCanvas.tsx
  w3cCssPropertyLinks.generated.ts

stories/standard/
  _vocab/
    categories.ts
    tables.generated/
    tableLoaders.generated.ts
    vocabRender.tsx
  <group>/
    <Group>Demo.tsx
    <group>.stories.tsx
```

`categories.ts` owns group, page, and token order. `DemoCanvas` owns page
structure. `vocabRender.tsx` combines authored examples with generated
references. Generated examples sample across value forms and prefixes, including
scale endpoints, rather than taking the first entries of a long vocabulary.
Authored and generated examples share the same responsive explanation/sample layout.

Reference groups show their purpose and token counts. References with 48 or more
tokens provide a labelled search for class names, generated CSS, explanations,
and group labels. Filtering preserves tooltip IDs; clearing search restores all
rows. References remain lazy until opened, and the audit provider renders the
complete unfiltered vocabulary.

## Add or change a page

1. Update `stories/standard/_vocab/categories.ts`. Reuse imported value sets
   and keep them property-aware:

   ```ts
   sizing: [
     { property: "width", prefixes: ["w", "min-w"], values: preferredSizingReferenceValues },
     { property: "width", prefixes: ["max-w"], values: maximumSizingReferenceValues },
   ],
   ```

   The first occurrence of a property sets page order. Use `bare: true` only
   when the token is also its value.

2. Optionally add a focused `<Group>Demo.tsx`. Use `DemoCanvas` and
   `DemoSection`, apply real TeaCSS classes, and teach representative cases
   instead of duplicating the generated catalogue.

3. Add static Storybook exports:

   ```tsx
   const meta = {
     title: "standard/sizing",
   } satisfies Meta;
   export default meta;

   const story = standardStories("sizing");
   export const Width: Story = story("width", WidthDemo);
   export const Height: Story = story("height");
   ```

   The title, directory, `standardStories` category, and property names must
   agree. Keep the default metadata an object literal and exports statically
   named so Storybook can index them.

4. Run `bun run gen:vocab`. It writes category tables and the lazy loader,
   rejects empty pages, and updates the inline Standard order in
   `.storybook/preview.tsx`. Change that order only through `categories.ts`.

Related generators:

- `bun run gen:syntax` updates
  `stories/concepts/syntax/segments.generated.json`.
- `bun run gen:w3c-css` updates local W3C/CSSWG links.
- `bun run check:generated` checks vocabulary, syntax, and published Skill references.

The W3C link map and `stories/concepts/w3cPropertyCoverage.data.ts` form a
dated snapshot. When refreshing the map, reconcile new properties, URLs,
statuses, and the snapshot date before running the coverage test.

## Authoring rules

- Use TeaCSS colon syntax such as `p:4`; never Tailwind-style dash syntax.
- Style static Storybook chrome with Standard utilities. Do not add a
  docs-only preset, CSS module, or styling dependency.
- Inline styles are reserved for runtime variables, generated sample data,
  diagram geometry, complex images, and selector or browser-feature cases.
- Import shared presentation through explicit
  `@teacss/storybooks/standard/<module>` entries.
- Story tests import `renderDemo` or `renderStoryNode` from
  `@teacss/storybooks/testing`, not `react-dom/server`.
- Keep page order: title, **Core examples**, **Token reference**. References
  must contain every generated `data-token` row.
- Match each visible title to its sidebar label. Introductions state the
  learning goal and link to the corresponding W3C material.
- Standard condition and responsive pages use the same example/reference
  structure. Concepts syntax and palette retain their dedicated catalogs;
  task guides use numbered steps and runnable code instead of token tables.

## Verify

### Official pattern comparisons and navigation

Official pages use the shared CSF factory, `VariantGrid` and `specimenRow`.
The background-pattern page at `official-commons--background-pattern` compares
three grids/checkerboards, six line patterns and three dot/grain patterns.
Set `{ stacked: false }` explicitly for comparison rows; the helper otherwise
stacks examples with code. Keep preview dimensions consistent, captions outside
the texture, complete static classes, and native markup in the shared CodePanel.
Use the existing theme, primary and neutral globals rather than local controls.

Only the four roots—Concepts, Standard, Official and Icons—start expanded,
through native manager `sidebar.collapsedRoots: []`. Deeper groups keep native
defaults. Manual collapse of a non-current root survives globals changes;
current-story ancestors can reopen automatically. A full manager reload restores
the four defaults. Do not expand every node or manage expansion with DOM scripts.

After source checks, inspect both `docs:start` and the `docs:build` output:
homepage/deep link, native keyboard search, manual collapse/globals/reload,
320/768/1280px in light/dark, copied code and focusable content. For patterns,
resize 1023→1024→1023px to check restoration and separate image/size overrides.
For Standard, open a long Token reference, search a prefix and a CSS value,
check empty results and Clear search, then focus a token and dismiss its CSS
tooltip with Escape. Check the overview and example rows at 200% zoom and in RTL.

### Source checks

```sh
bun run audit:story-structure
bun run gen:vocab
bun run gen:syntax
bun run check:generated
bun run audit:stories
bun run audit:learning
bun run scripts/check-demo-classes.mjs
bun run typecheck
```

Finally run `bun run docs:start` and inspect the affected page on port 3000.
The command exits if the port is already occupied.
