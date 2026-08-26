# Setup

Use the app-level `teacss` package with the scoped adapter required by the
active build system. Install the adapter and its host tool separately from
`teacss`; the application package does not install either build dependency.

## Vite

| Package manager | Install command |
| --- | --- |
| npm | `npm install teacss && npm install --save-dev @teacss/vite vite` |
| pnpm | `pnpm add teacss && pnpm add --save-dev @teacss/vite vite` |
| Yarn | `yarn add teacss && yarn add --dev @teacss/vite vite` |
| Bun | `bun add teacss && bun add --dev @teacss/vite vite` |

```ts
// vite.config.ts
import { defineConfig } from "vite";
import { pluginTeacss } from "@teacss/vite";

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
- Include every source extension the application actually uses, such as
  `js`, `jsx`, `ts`, `tsx`, `html`, `astro`, `vue`, or `svelte`.
- A leading `!` excludes matching sources.
- `@safelist "<tokens>"` declares tokens to always generate — the escape for
  classes composed at runtime that never appear literally in scanned source.
  The quoted list is whitespace-separated, accepts group syntax, and multiple
  directives accumulate.
- `@custom` registers theme variables, mode overrides, and theme variants
  (details below).
- `@teacss;` is the generated-CSS insertion point; it must live in the entry
  file itself.
- An unconditional local `@import "./file.css";` is followed during config
  resolution: entry directives in the imported file take effect at the
  import's position, so `@shortcut`, `@safelist`, `@custom`, and `@source`
  declarations can be organized across files. Conditional imports, URLs, and
  missing files remain native CSS.
- A `@shortcut` or `@safelist` in a `.css` file matched by `@source` also
  registers, so a component stylesheet can declare them beside its usage.
  Only these two register this way — `@custom`, `@preset`, and the rest
  still require the entry or an `@import`. The entry and its `@import`s win
  shortcut name conflicts with `@source`-matched declarations; safelist
  tokens accumulate.

TeaCSS has no `teacss.config.*` and no `@theme` directive.

`@custom` is not a general CSS-variable container. It accepts namespaces
provided by the active presets. Standard's scalar theme namespaces are:

```txt
--color-<family>-<step>  --color-<semantic-role>
--spacing                --spacing-<name>
--breakpoint-<name>      --container-<name>      --radius-<name>
--font-family-<name>     --font-weight-<name>    --font-size-<name>
--line-height-<name>     --letter-spacing-<name> --word-spacing-<name>
--shadow-<name>          --inset-shadow-<name>   --text-shadow-<name>
--blur-<name>            --drop-shadow-<name>    --timing-<name>
```

Palette steps are limited to `100`, `150`, `200`, `300`, `400`, `500`, `600`,
`700`, `800`, `850`, `900`, and `950`. A name outside the active theme
namespaces, or a palette color with another numeric step, is not registered as
a TeaCSS theme value. Define an ordinary application variable in native CSS,
or attach it to an element with the
[`$name:value` utility](properties/variable.md), instead.

`@custom` reaches value scales only. A preset's structural theme records are not
namespaces — Standard's `animation` keyframes, durations, and timing functions
among them — so `--animation-*` names report as unknown and register nothing.
Declare keyframes as ordinary CSS.

Mode blocks are color-only. A non-color declaration in a mode block is not
reported and never reaches the output, so author non-color mode overrides as
ordinary CSS. The ancestor `.dark` activates both those variables and `@dark`
utilities. `@os-dark` follows the operating-system preference and does not
activate the dark theme variables by itself.

`@custom theme <name> {}` declares a named theme variant;
`@custom theme <name> dark {}` adds its color-only dark overrides:

```css
@custom theme ocean { --color-brand-500: #0e7490; }
@custom theme ocean dark { --color-brand-500: #22d3ee; }
```

The bare `theme-ocean` class re-skins its subtree; dark composes wherever
`.dark` sits. Base blocks take every scalar namespace, names are kebab-case
(`dark`/`light` reserved), and a variant may only override a declared base
value — others are dropped and reported. Names autocomplete; in `cn` a later
theme class replaces an earlier one. Activate themes with the literal
class — `@apply`/`:css:` inline just the `--T-theme` indicator.

Entry discovery checks `package.json#teacss.entry`, then `./index.css`, then
`./src/index.css`. A conventional entry is discovered only when it contains a
top-level empty `@teacss;`. An explicit `package.json#teacss.entry` must point
to an existing file.

Value support remains prefix-specific; the
[property reference](properties/index.md) lists the accepted forms.

For another build system, continue with
[build integrations](integrations.md).
