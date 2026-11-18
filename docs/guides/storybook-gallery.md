# Authoring a Standard Gallery Page

Each `standard/<group>` maps to a key in
[`categories.ts`](../../stories/standard/_vocab/categories.ts). Every unique
`property` becomes one Storybook page; several prefixes may share that page.
Pages render a title and learning goal, **Try it**, copyable usage/generated CSS,
**More examples**, any relevant property guidance, and collapsed **Token reference**.
Guidance lists supported value forms from prefix metadata and preserves browser
limitations and experimental notices. Variable examples show parent definitions
and child consumers instead of inferring syntax categories from example literals.
Token CSS always comes from `presetStandard`, never handwritten output.

The global `SiteFrame` decorator owns page width, padding and breadcrumbs. The
shared guide and example templates own their internal rhythm. Mark document
section headings with `data-doc-heading` for the in-flow outline disclosure at every width, keeping demo
headings out. Icons is a searchable catalog with its own audit profile, rather
than a Core examples / Token reference page.

Theme and palette pages distinguish raw color capabilities from interface
recommendations: ordinary controls use neutral, and the main action uses
`btn btn--primary` (`primary-900` with `neutral-100` text and `primary-950` on
hover). Palette 800/850 solids remain available with their 000 foreground.
Catalog controls show selection with a persistent marker as well as color.
Palette chrome uses Geist typography roles and the selected neutral palette;
the swatches retain each physical family's source colors. Manager dropdowns
and the Settings popover map to `material-menu`: neutral-100 fill,
neutral-500 border, 4x shadow and 8px radius.

## Key files

```text
packages-integrations/storybooks/src/standard/
  DemoCanvas.tsx
  ../learning/
  w3cCssPropertyLinks.generated.ts

stories/standard/
  _learning/
    registry.ts
    spacing.tsx
    contextual.tsx
    generated.tsx
    rules.generated/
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
and group labels. Filtering preserves tooltip IDs and the selected detail; clearing search restores all
rows. A token button opens persistent class/declaration details. **Apply to example**
only appears for an explicit supported mapping, and returns focus to the activity. References remain lazy until opened, and the audit provider renders the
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
- `bun run gen:learning` generates finite Standard/Classes candidates with Core and Standard, plus category-scoped real CSS.
- `bun run gen:storybook-icons` builds five local icon collections into bounded JSON assets for the selected-icon preview. Failed fetches can retry; no generator runs in the browser.
- `bun run gen:storybook-coverage` records every original leaf and explicit scene. Its ID set must match the fixed navigation baseline.
- `bun run check:generated` checks all these resources plus vocabulary, syntax, merge data, and published Skill references.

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
- Keep page order: title/goal, **Try it**, current code, **More examples**, overview, **Token reference**. References must contain every generated `data-token` row.
- Keep scenarios within the existing leaf; do not create Autodocs or child stories.
- Learning Args are finite serializable values. Components, rows and React nodes stay local. Use patch or functional updates to avoid losing rapid changes.
- `.storybook/learning.tsx` owns Storybook hooks. Pure `LearningSession` rendering supports SSR audits without preview hooks. Native Controls and Code are enabled only when the page supplies meaningful content.
- Generate whole rules (selectors, media/container conditions and keyframes); never substitute handwritten output for the demonstrated TeaCSS property.
- Match each visible title to its sidebar label. Introductions state the
  learning goal and link to the corresponding W3C material.
- Standard condition and responsive pages use the same example/reference
  structure. Concepts syntax and palette retain their dedicated catalogs;
  task guides use numbered steps and runnable code instead of token tables.

## Verify

### Official pattern comparisons and navigation

Official pages use the shared CSF factory, `VariantGrid` and `specimenRow`.
Each page has a hand-written `<page>.usage.json` beside its story: one sentence
per class of the page, ending in a full stop, that says when to use the class.
The page lists these in a **Classes** table above Try it; it shows usage code
but no generated CSS. `officialLearning.test.tsx` rejects a missing sentence,
a class outside the page and a usage file with no page.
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

The shared activity uses `.storybook/learning.css` for private presentation. Keep
parameters separate from header actions, show the active utility next to its preview,
and limit computed readouts to the demonstrated properties when a scene specifies them.
Code tabs own one actual labelled panel and support arrow / Home / End keys; the
code content defaults to collapsed. Keep the View code / Hide code disclosure in
the toolbar, preserve expansion when switching tabs, and allow Copy while collapsed.

### In-page integration gate

Freeze source edits before building and starting the acceptance servers. Run
`bun run docs:build`, then serve `storybook-static/` on port 3111. Start a fresh
development server on port 3110 with the same source:

```sh
bunx storybook dev --host localhost --port 3110 --exact-port --no-open --disable-telemetry
python3 -m http.server 3111 --directory storybook-static --bind localhost
```

Run those servers in separate terminals. Run the browser commands sequentially;
new consumer fixtures can trigger a development reload. Record the run's UTC start time, then run
these checks for development:

```sh
bun run check:storybook-browser http://localhost:3110/
bun scripts/check-storybook-contextual.mjs http://localhost:3110/ dev chromium,firefox,webkit
node scripts/check-storybook-sections.mjs http://localhost:3110/ .cache/browser-checks/sections-dev.json
node scripts/check-storybook-polish.mjs http://localhost:3110/
node scripts/check-storybook-navigation-ui.mjs http://localhost:3110/
```

Repeat all five commands with port 3111 and replace `dev` with `static` in the
contextual and sections output arguments. Then run:

```sh
bun scripts/check-storybook-spacing-consumers.mjs
bun run check:browser
```

The full browser check visits all 544 leaves and their declared scenes, plus ten
shared interaction checks, in Chromium, Firefox, and WebKit. Polish includes
Inset geometry in both modes at 1280, 390, and 320px, exact chrome sizes,
keyboard report-table scrolling, token tooltips, annotation contrast, and outline
focus. Enter, Space, and pointer activation on long token lists must focus and
reveal details; Close returns to the trigger or filtered-list search field.
The shared checks cover the 759/760px inspector boundary and code teaser.
Reports go to `.cache/browser-checks/` with source hashes and timestamps.
Multi-scene examples require one visible, enabled Scenario selector. Each scene
must match its normalized defaults, usage code, preview CSS, and ordered tokens
before the browser records it. The rendered sample's elements, attributes, and
text must match the HTML derived from that scene's renderer; matching metadata
alone cannot verify a scene. Browser parsing normalizes serialization, and the
comparison excludes shared labels, injected CSS, and the baseline example.
Adjacent text nodes are merged without changing their text. Only the text of
`output[data-learning-observation]` is projected out because its server placeholder
becomes a browser measurement; its element and attributes still must match.
The root-language scene also creates its iframe in a browser effect. For that
scene only, the check compares the iframe's root language and body with the
existing consumer HTML, checks its title, sandbox, and demonstrated CSS, and
omits the private `data-learning-language-target` attribute. Only after these
checks pass is the iframe removed from the outer server-rendered comparison.
The measured text in `output[data-learning-language-status]` is projected out;
its element and attributes still must match. The contextual browser checks
remain required to validate these measurements.
The default-scene sweep uses `no-preference` motion media; the shared deep checks
explicitly use reduced motion, and contextual checks cover both modes. For only
`standard-animations--animation-duration` / `auto-time`, an unsupported
`CSS.supports("animation-duration", "auto")` result changes the expected motion
status to the existing unsupported message. The actual status text, its element
and attributes, and the full rendered sample still must match.
Icon pages must apply the selected default icon class and load exactly its rule
from the generated icon resources; the displayed CSS must match that rule. Guide pages record no scenes.

Source hashes cover the owned source regions, runtime assets, workspace manifests,
root build configuration, and verification scripts. Acceptance and coverage outputs,
compiled files, caches, tests, and documentation are excluded. Regenerate coverage
after source changes; previous acceptance cannot mark changed source as verified.
The scene verifier's regression tests use Playwright Chromium and reject missing
selectors, ineffective changes, stale outputs or sample content, empty previews,
and incorrect icon rules or classes.

A missing engine, page, scene, or passing interaction prevents acceptance.
`--deep-only` and `--engines` runs are useful for diagnosis but do not replace the
full acceptance run. Preserve failed reports before rerunning affected checks.

Inspect native 200% browser zoom against the static build. Save a JSON receipt
with `sourceHash`, `time`, `url`, `passed`, `zoom: "native 200%"`, `method`, `pages`,
and `checks`. Describe only measured checks, including how zoom was confirmed
and restored. Finalize with that receipt and the recorded run start:

```sh
node scripts/finalize-storybook-evidence.mjs <run-start-ISO> <native-zoom-receipt.json>
bun run gen:storybook-coverage
bun run check:generated
bun run verify
```

Finalization validates both environments, the exact engine set, all page and
scene identities, and current source hashes. Coverage must retain 544 verified
leaves. Historical startup, zoom, and performance evidence remains labelled as
historical and cannot accept a new source hash. A new speedup claim requires a
separate controlled measurement. See the
[implementation record](../knowledge/storybook-learning-implementation.md) for earlier evidence.
