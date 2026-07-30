# Getting Started

Use the app-level `teacss` package unless a specialized guide requires a
scoped package.

## Minimal Vite Setup

```sh
bun add teacss
```

```ts
// vite.config.ts
import { defineConfig } from "vite";
import { pluginTeacss } from "teacss/vite";

export default defineConfig({
  plugins: [pluginTeacss()],
});
```

Create `index.css` or `src/index.css`:

```css
@preset "standard";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

Import the generated stylesheet once from the application entry:

```ts
import "virtual:teacss.css";
```

Then use complete static utilities:

```html
<button class="p:4 bg-color:red-500 text-color:white bg-color:red-600@hover">
  Submit
</button>
```

For Astro, Rsbuild, Bun, PostCSS, or the CLI, read
[integrations](integrations.md).

## CSS Entry Rules

- The CSS entry is the configuration source; do not create
  `teacss.config.*`.
- `@preset` explicitly selects each vocabulary. There is no implicit default.
- `@source` declares scanned files; prefix a glob with `!` to exclude it.
- `@custom {}` defines theme variables; `@custom dark {}` overrides them for
  that mode. TeaCSS has no `@theme` directive.
- `@teacss;` marks the generated CSS insertion point.
- Native `@import` remains native CSS.

Entry discovery checks `package.json#teacss.entry`, then `./index.css`, then
`./src/index.css`.

Example theme extension:

```css
@custom {
  --color-brand-500: #0f766e;
  --spacing: 0.25rem;
}
@custom dark {
  --color-brand-500: #2dd4bf;
}
```

`bg-color:brand-500` can use the registered color. Confirm property-specific
value support in the [Standard property index](standard/index.md).

## Common Corrections

- `p:4`, not `p-4`.
- `p:4@hover`, not `hover:p:4`.
- `m-t:-2`, not `-m-t:2`.
- `p-t:2`, not `pt:2`.
- `@custom`, not `@theme`.

Read [syntax](syntax.md) for language details and
[editor tooling](editor-tooling.md) for completion and diagnostics.
