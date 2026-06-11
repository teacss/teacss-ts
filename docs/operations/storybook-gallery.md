# Authoring a Rules Gallery Story

How to add a Storybook demo when a new rule category (or notable utility) lands. Implements [`docs/specs/v03.1-rules-storybook-gallery.md`](../specs/v03.1-rules-storybook-gallery.md).

## Layout

One directory per rule category under `stories/`:

```
stories/
  _shared/DemoCanvas.tsx      # shared scaffold: DemoCanvas + DemoSection
  <category>/
    <Category>Demo.tsx        # presentational demo component
    <category>.stories.tsx    # thin Storybook meta + Basic story
```

## Steps

1. **Demo component** `stories/<category>/<Category>Demo.tsx`:
   - Import `DemoCanvas` and `DemoSection` from `../_shared/DemoCanvas`.
   - Wrap the demo in `<DemoCanvas title="…" intro="…">`.
   - One `<DemoSection label="<class>">` per demonstrated utility. `label` is the **literal class string** (e.g. `p:4`); apply that **same class** as a real `className` on an element inside the section.
   - Use inline `style` only for incidental framing (a box outline, a sample swatch); never to fake the effect being demonstrated.
   - Show a **representative subset** of the category, not every entry.
2. **Story file** `stories/<category>/<category>.stories.tsx`:
   - `Meta` with `title: "rules/<category>"` (no third segment), `component`, `parameters: { layout: "padded" }`.
   - Export **one** story whose display `name` exactly equals the category segment, so Storybook hoists it to a single clickable leaf (`rules/<category>`) instead of nesting `category > Story`:
     ```tsx
     export const Spacings: Story = { name: "spacings" };
     ```
   - The `name` must match the title's last segment **exactly** (case-sensitive, including hyphens, e.g. `name: "mask-gradients"`); the export identifier itself is free. PascalCase alone does **not** trigger hoisting.
3. **storySort**: ensure `<category>` is listed in the `rules` order array in `.storybook/preview.tsx`.

## Rules

- Use TeaCSS **colon syntax** (`p:4`, `bg:red-06`, `flex`) — never dash-style.
- Every demonstrated class must exist in [`../knowledge/vocabulary.md`](../knowledge/vocabulary.md). Invent nothing.
- The label string must match the applied class exactly.
- Demos render the element + class label only — no emitted-CSS panel.
- No source attribution; these are TeaCSS utilities.

## Verify

- `bun run build` compiles the new story.
- `bun run docs:start` (Storybook on `:3000`): the new `rules/<category>` group renders without console errors and the class visibly takes effect, in both light and dark. (`bun run docs:build` produces the static gallery in `storybook-static/`.)
