# Getting Started

Use this reference when a user wants to install TeaCSS, set up a first app, or
understand the minimum working shape.

## What TeaCSS Is

TeaCSS is an atomic CSS toolkit where utilities read like CSS declarations:

```html
<button class="p:4 bg-color:red-500 text-color:white bg-color:red-600@hover">
  Submit
</button>
```

The app-level package is `teacss`. Use scoped packages only for package-specific
development or advanced tooling.

## Minimal Vite Setup

Install:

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
@preset "teacss/preset-standard";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

Import the generated stylesheet once from the app entry:

```ts
import "virtual:teacss.css";
```

Then write TeaCSS utilities in class strings.

## CSS Entry Rules

- The CSS entry is the configuration source. Do not add `teacss.config.ts`.
- `@preset` is required. There is no implicit default preset.
- `@source` declares scanned files. Prefix a source with `!` to exclude.
- `@custom {}` defines or overrides theme CSS variables.
- `@custom dark {}` and other mode blocks define mode-specific overrides.
- `@teacss;` marks where generated CSS is injected.
- Native `@import` remains native CSS and is preserved by the entry splice.

Entry discovery checks `package.json` field `"teacss": { "entry": "..." }`
first, then `./index.css`, then `./src/index.css`.

## Theme Example

```css
@preset "teacss/preset-standard";
@source "./src/**/*.{ts,tsx,html}";
@custom {
  --color-brand-500: #7c3aed;
  --spacing: 0.25rem;
}
@custom dark {
  --color-brand-500: #a78bfa;
}
@teacss;
```

After registration, `bg-color:brand-500` resolves to
`var(--color-brand-500)`.

## First Utilities To Teach

```txt
p:4                         padding from spacing scale
m:-2                        negative margin, value-side negative
bg-color:red-500            palette color
bg-color:red-500/50         palette color with opacity
text-color:white            raw CSS color value
w:1/2                       rule-level fraction support
w:[calc(100%_-_1rem)]       arbitrary value, `_` becomes space in []
bg-color:$surface|white     CSS variable with fallback
bg-color:red-600@hover      condition suffix
p:4@md                      responsive condition
{p:4;text-color:white}@hover local group expansion
```

## Common First Mistakes

- Do not write Tailwind dash utilities like `p-4`.
- Do not write `-mt:2`; write `mt:-2`.
- Do not write `$gap,1rem`; write `$gap|1rem`.
- Do not assume `@theme` exists; use `@custom`.
- Do not assume app code can define JS rules. Rules are preset/tooling work.
