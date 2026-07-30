# Setup

Use the app-level `teacss` package unless a low-level integration guide
explicitly requires a scoped package.

## Vite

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

Create `index.css` at the project root:

```css
@preset "standard";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

Import the generated stylesheet once from the application entry:

```ts
import "virtual:teacss.css";
```

Then use complete static classes:

```html
<button class="p:4 bg-color:red-500 text-color:white bg-color:red-600@hover">
  Submit
</button>
```

## CSS entry

The entry is the TeaCSS configuration source:

```css
@preset "standard";
@preset "icons";
@source "./src/**/*.{ts,tsx,html}";
@source "!./src/**/*.test.tsx";
@custom {
  --color-brand-500: #0f766e;
}
@custom dark {
  --color-brand-500: #2dd4bf;
}
@teacss;
```

- `@preset` selects every vocabulary explicitly. There is no default preset.
- `@source` globs are relative to the CSS entry. If the entry is
  `src/index.css`, use `@source "./**/*.{ts,tsx,html}"`, not `./src/**/*`.
- A leading `!` excludes matching sources.
- `@custom` registers theme variables and optional mode overrides.
- `@teacss;` is the generated-CSS insertion point.
- Native `@import` remains native CSS.

TeaCSS has no `teacss.config.*` and no `@theme` directive.

Entry discovery checks `package.json#teacss.entry`, then `./index.css`, then
`./src/index.css`. A conventional entry is discovered only when it contains a
top-level empty `@teacss;`. An explicit `package.json#teacss.entry` must point
to an existing file.

Use `bg-color:brand-500` after registering the matching color variable. Value
support remains prefix-specific; check the
[property reference](properties/index.md).

For another build system, continue with
[build integrations](integrations.md).
