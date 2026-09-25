# Setup

Install `teacss`, the build system's scoped adapter, and its host tool.
`teacss` does not install build dependencies.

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

Use complete static classes:

```html
<button class="p:4 bg-color:red-500 text-color:white bg-color:red-600@hover">
  Submit
</button>
```

## CSS entry

Configure TeaCSS through this entry:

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
- Include every source extension: `js`, `jsx`, `ts`, `tsx`, `html`, `astro`,
  `vue`, or `svelte` as needed.
- A leading `!` excludes matching sources.
- `@safelist "<tokens>"` generates classes absent from scanned source, including
  runtime constructions. Lists are whitespace-separated, accept groups, and accumulate.
- `@custom` registers theme variables, mode overrides, and theme variants
  (details below).
- `@teacss;` inserts generated CSS and must live in the entry itself.
- Unconditional local `@import "./file.css";` resolves directives at its position.
  Conditional imports, URLs, and missing files remain native CSS.
- Source-scanned CSS registers only `@shortcut` and `@safelist`. Other directives
  require the entry or its imports. Entry/import shortcuts win source-scanned
  name conflicts; safelists accumulate.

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

Palette steps: `100`, `150`, `200`, `300`, `400`, `500`, `600`, `700`, `800`,
`850`, `900`, `950`. Other numeric steps and unknown namespaces do not register.
Define application variables in native CSS or with
[`$name:value`](properties/variable.md).

`@custom` accepts scalar values, excluding structured theme records such as
Standard's `animation`. `--animation-*` reports unknown and registers nothing.
Declare keyframes in ordinary CSS.

Mode blocks are color-only. Non-color declarations silently emit nothing; author
them in ordinary CSS. Set `data-css-mode="dark"` to select dark variables and `@dark`
conditions. `@os-dark` follows the operating-system preference independently.

`@custom theme <name> {}` declares a named theme variant;
`@custom theme <name> dark {}` adds its color-only dark overrides:

```css
@custom theme ocean { --color-brand-500: #0e7490; }
@custom theme ocean dark { --color-brand-500: #22d3ee; }
```

Base blocks take every scalar namespace. CSS-entry names are kebab-case
(`dark`/`light` reserved), and a variant may only override a declared base
value; other declarations are dropped and reported.

### Theme and mode regions

The `data-css-` prefix separates TeaCSS context from component state. Unprefixed
attributes are not automatic markers. Use `dataset.cssTheme` / `dataset.cssMode`
in JavaScript; relation markers use `dataset.cssGroup` / `dataset.cssPeer`.

```html
<html data-css-theme="ocean" data-css-mode="dark">
  <body>
    <section data-css-mode="light">
      <!-- ocean + light -->
      <aside data-css-theme="forest"><!-- forest + dark, if declared --></aside>
    </section>
  </body>
</html>
```

Each theme/mode marker starts a region: own values win;
omitted values come directly from `<html>`. Descendants inherit the pair until
another region. Attribute changes need no regeneration; removing the last marker
rejoins the enclosing region.

A theme uses its own values and global fallback under the selected mode, never
an outer named theme. Empty/unknown values select neutral theme/base mode and
still start regions. No explicit mode means base variables and neither `@dark`
nor `@light`.

Programmatic names preserve case, spaces, and punctuation. `defaultMode` names
the base palette; `dark` and `light` are always recognized. Empty keys, NUL, and
unpaired surrogates throw `TypeError` when resolved or consumed by generation.

Theme attributes have no class completion, `cn` family, `@apply`, or compile-class
equivalent. See [mode conditions](conditions.md#modes-direction-and-environment)
for aliases and target matching.

### Root language

Set `<html lang="zh-HK">` and use `p:10@lang-zh-HK`. Matching is exact, ignoring
ASCII case: `@lang-zh` does not match. Local `lang` and theme/mode regions do not
override it. Set the initial language in SSR; later root updates need no CSS
regeneration. Applications handle translation and `dir` separately.
See [language conditions](conditions.md#root-language) for tags, negation, and merging.
Rename custom `--breakpoint-lang-*` / `theme.breakpoint` keys: `lang-` is reserved.

Entry discovery checks `package.json#teacss.entry`, then `./index.css`, then
`./src/index.css`. A conventional entry is discovered only when it contains a
top-level empty `@teacss;`. An explicit `package.json#teacss.entry` must point
to an existing file.

Value support remains prefix-specific; the
[property reference](properties/index.md) lists the accepted forms.

For another build system, continue with
[build integrations](integrations.md).
