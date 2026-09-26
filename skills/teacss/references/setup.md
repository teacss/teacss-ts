# Setup

Use Node.js 22.12.0 or later. Install `teacss`, the adapter and host tool as
development dependencies; add `@teacss/classes` for runtime `cn` or `recipe`.

## Vite

Use the project's package manager; for npm:

```sh
npm install --save-dev teacss @teacss/vite vite
```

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
@presets "standard,icons,official";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

Import generated CSS once from the application entry; use complete static classes:

```ts
import "virtual:teacss.css";
```

```html
<button class="p:4 bg-color:primary-200 text-color:primary-950 bg-color:primary-300@hover">
  Submit
</button>
```

For Astro, Rsbuild, Bun Build, PostCSS, Next.js, or CLI, see
[build integrations](integrations.md).

## CSS entry

Select presets, sources and theme values in the entry:

```css
@presets "standard,icons,official";
@source "./src/**/*.{ts,tsx,html}";
@source "!./src/**/*.test.tsx";
@primary "gray,blue";
@neutral "sage,slate";
@custom { --radius-control: 0.5rem; }
@teacss;
```

- `@presets "standard,icons,official"` is the recommended starting set and
  selects vocabulary in list order; none is implicit.
  Quoted, comma-separated lists are trimmed; repeats append. Relative imports
  resolve from their CSS file. Empty items, escaped commas, missing semicolons,
  nesting and `@preset` are errors; comma paths need a wrapper.
- `@source` globs are relative to the CSS entry. If the entry is
  `src/index.css`, use `@source "./**/*.{ts,tsx,html}"`, not `./src/**/*`.
- Include source extensions; leading `!` excludes files.
- `@safelist "<tokens>"` covers unscanned/dynamic classes. Whitespace-separated
  lists accept groups and accumulate.
- `@custom` registers [theme values](#theme-values) and color modes.
- `@teacss;` inserts generated CSS and must live in the entry itself.
- Unconditional local `@import "./file.css";` resolves directives in place.
  Conditional, URL and missing imports remain native CSS.
- Scanned CSS registers only `@shortcut` and `@safelist`; other directives need
  the entry/import graph. Entry/import shortcuts win scanned name conflicts.

There is no `teacss.config.*` or `@theme`.

### Entry discovery

Discovery checks from the project root:

1. `package.json#teacss.entry` (must point to an existing file).
2. `./index.css`.
3. `./src/index.css`.

A conventional entry counts only if it contains a top-level empty `@teacss;`.
For a custom path:

```json
{ "teacss": { "entry": "./src/styles/tea.css" } }
```

### Theme values

`@custom` accepts active-preset namespaces, not arbitrary variables.
Standard scalar namespaces:

```txt
--color-<family>-<step>  --color-<name>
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

Structured records such as `--animation-*` report an unknown namespace.
Declare keyframes in CSS.

Mode blocks are color-only; non-color declarations silently emit nothing.
`data-css-mode="dark"` selects dark variables and `@dark` conditions.
`@os-dark` follows the operating-system preference independently.

### Role palettes and mode regions

Use the [seven roles and steps](standard.md#colors) for component colors.
CSS lists enable selectable physical palettes without changing defaults:

```css
@presets "standard,icons,official";
@primary "gray,gold,red,blue";
@neutral "sage,slate";
@focused "gray,blue";
@success "jade,green";
@warning "amber,orange";
@failure "red,ruby";
@general "blue,cyan";
@teacss;
```

Repeated/imported lists union and sort, without DOM scanning. Names must be
lowercase kebab-case physical palettes with all 12 base steps; direct/transitive
role references in any mode are invalid.

Programmatic `theme.rolePalettes` has seven optional arrays: later arrays replace
per role; `[]` clears choices. It is global configuration, not a scale/mode field.

```html
<html data-css-primary="gray" data-css-neutral="sage" data-css-mode="dark">
  <body>
    <section data-css-primary="red" data-css-mode="light">
      <p>Red / sage / light</p>
      <article data-css-neutral="slate">Gray / slate / dark</article>
    </section>
  </body>
</html>
```

Any `data-css-<role>`, `data-css-mode` or mode alias starts a region.
Resolve each role and mode independently:

1. Its own attribute, if present.
2. Otherwise the root `<html>` attribute.
3. Otherwise the configured default.

Skip intermediate regions; plain descendants inherit. Above, the paragraph
inherits red/sage/light; the article starts a region resolving gray/slate/dark.
Empty, unknown, or undeclared values select the default and block root fallback;
removing the last marker rejoins the enclosing region.

`focused` defaults to resolved `neutral`, step for step. Valid own/root focused
selection chooses an independent palette; `@focused` only enables choices.
An invalid own value blocks root selection and returns to local neutral.
Application `@custom` overrides take precedence in the base mapping.

Switch root `data-css-<role>` attributes to change site colors; local selections
remain local. Listed choices need no CSS regeneration. `data-css-theme` has no
TeaCSS meaning.

`@dark` / `@light` test the final target's region; pseudo-elements use their host.
Neither matches without explicit mode. `defaultMode` names the base palette;
`@os-dark` / `@os-light` query the operating system independently.
`modeSelectors: { dark: ".night", light: ".day" }` adds aliases; explicit attributes
win, both aliases select neutral mode, and no aliases exist by default. Every
alias match starts a region, so `.night *` marks every descendant. Programmatic
mode names retain case, spaces and punctuation; empty names, NUL and unpaired
surrogates are invalid.

Use global `@custom` for non-color scales; palette selection and `@custom dark`
change colors only. Whole themes (`@custom theme ...`, `theme.themes`) are unsupported.

### Root language

Set the initial `<html lang>` in SSR and update it to switch language conditions.
Use complete tags such as `@lang-zh-CN`; see [matching rules](conditions.md#root-language)
and the [direct multilingual pattern](patterns.md#multilingual-content).
