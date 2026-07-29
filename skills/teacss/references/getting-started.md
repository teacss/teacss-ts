# Getting Started

Use this reference for the smallest working TeaCSS app. TeaCSS utilities read
like CSS declarations:

```html
<button class="p:4 bg-color:red-500 text-color:white bg-color:red-600@hover">
  Submit
</button>
```

The app-level package is `teacss`. Use scoped packages only for advanced
tooling or when a guide explicitly requires them.

## Contents

- [Minimal Vite Setup](#minimal-vite-setup)
- [CSS Entry](#css-entry)
- [Theme Example](#theme-example)
- [First Utilities](#first-utilities)
- [Continue By Task](#continue-by-task)

## Minimal Vite Setup

Install TeaCSS with the project's package manager:

```sh
npm install teacss
```

```sh
bun add teacss
```

Configure Vite:

```ts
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

Import the generated stylesheet once from the app entry:

```ts
import "virtual:teacss.css";
```

Then write TeaCSS utilities in class strings. For other build systems, use
[Integrations](integrations.md).

## CSS Entry

- The CSS entry is the configuration source. Do not add `teacss.config.ts`.
- `@preset` is required; there is no implicit default preset.
- `@source` declares scanned files. Prefix a source with `!` to exclude it.
- `@custom {}` defines or overrides theme CSS variables; a named block such as
  `@custom dark {}` defines mode-specific overrides.
- `@teacss;` marks where generated CSS is injected.
- Native `@import` remains native CSS and is preserved by the entry splice.

Entry discovery checks the `package.json` field
`"teacss": { "entry": "..." }` first, then `./index.css`, then
`./src/index.css`. The standard preset includes automatic preflight; element
reset profiles are documented under
[Reset](standard/bases/reset.md).

## Theme Example

```css
@preset "standard";
@source "./src/**/*.{ts,tsx,html}";
@custom {
  --color-brand-500: #0f766e;
  --color-border: var(--color-brand-500);
  --spacing: 0.25rem;
}
@custom dark {
  --color-brand-500: #2dd4bf;
  --color-border: var(--color-brand-500);
}
@teacss;
```

After registration, `bg-color:brand-500` resolves to
`var(--color-brand-500)`. `--color-brand-500` extends `theme.colors`, while
`--color-border` extends `theme.semanticColors`. See
[Palette](palette.md) for the color contract.

## First Utilities

```txt
p:4                         spacing scale
m:-2                        value-side negative
bg-color:red-500            palette color
w:[calc(100%_-_1rem)]       arbitrary value; `_` becomes space in []
bg-color:$surface|white     CSS variable with fallback
bg-color:red-600@hover      condition suffix
p:4@md                      responsive condition
{p:4;text-color:white}@hover local group expansion
```

Common corrections:

- Write `p:4`, not the Tailwind spelling `p-4`.
- Put conditions after the utility: `p:4@hover`, not `hover:p:4`.
- Put negatives on the value: `m-t:-2`, not `-m-t:2`.
- Use explicit edge names such as `p-t:2`, not `pt:2`.
- Use `@custom`; TeaCSS has no `@theme` directive.

## Continue By Task

- Learn the model: [Concepts](concepts.md)
- Check token grammar and directives: [Syntax](syntax.md)
- Look up an exact property and its values:
  [Standard property index](standard/index.md)
- Compose runtime classes and recipes: [Runtime classes](classes.md)
- Configure autocomplete and sorting: [Editor tooling](editor-tooling.md)
- Check conditions and breakpoints:
  [Conditions](conditions.md) and [Responsive design](responsive.md)
