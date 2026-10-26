# Setup

Use Node.js 22.12.0 or later. Install the adapter, host tool and the entry's
presets as dev dependencies; add `@teacss/classes` for runtime `cn` or `recipe`.

## Vite

Use the project's package manager; for npm:

```sh
npm install --save-dev @teacss/vite@ts vite @teacss/preset-standard@ts @teacss/preset-icons@ts @teacss/preset-official@ts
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
@source "./src/**/*.{js,jsx,ts,tsx,html}";
@teacss;
```

Import generated CSS once from the application entry; use complete static classes:

```ts
// @teacss-include
import "virtual:teacss.css";
```

Vite's default pipeline scans JSX, TSX, HTML and framework templates, but not
plain `.js` or `.ts` modules. In a vanilla Vite app, put `// @teacss-include` in
each JavaScript or TypeScript module containing utility strings, such as
`src/main.js` or `src/main.ts`. The marker opts that module into extraction.
`@source` controls filesystem discovery for consumers such as CLI and editor
tools; it does not change Vite's pipeline filter. Keep complete class tokens
in the source, including markup strings assigned to `innerHTML`.

```html
<button class="btn btn--primary">
  Submit
</button>
```

For Astro, Rsbuild, Bun Build, PostCSS, Next.js, or CLI, see
[build integrations](integrations.md).

## CSS entry

Select presets, sources and theme values in the entry:

```css
@presets "standard,icons,official";
@source "./src/**/*.{js,jsx,ts,tsx,html}";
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
  `src/index.css`, use `@source "./**/*.{js,jsx,ts,tsx,html}"`, not `./src/**/*`.
  An absolute path may point outside the project; only the matched tree is
  scanned. Symlinked files and directories inside a source are followed to
  their targets, and an excluded symlink widens no other scan.
- Include source extensions; leading `!` excludes files.
- `@safelist "<tokens>"` covers unscanned/dynamic classes. Whitespace-separated
  lists accept groups and accumulate.
- `@custom` registers [theme values](#theme-values), color modes and [dictionary aliases](#color-dictionaries).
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

Palette steps: `000` (optional, else white), `100`…`950` as in
[Standard](standard.md#choosing-a-step). Other steps and namespaces do not register.
Define application variables in native CSS or with
[`$name:value`](properties/variable.md).

Declare keyframes in CSS; `--animation-*` is unknown.

Mode blocks are color-only; non-color declarations silently emit nothing.
`data-css-appearance="dark"` selects dark variables and `@dark` conditions.
`@os-dark` follows the operating-system preference independently.

### Global role palettes and color scheme

CSS lists are the only candidate-registration interface for the
six selectable [roles](standard.md#colors); focused is bound once by the site:

```css
@presets "standard,icons,official";
/* data-dense: lime signal, gray structure, four states */
@primary "lime,ink";
@neutral "gray,sage,slate";
@custom focused "primary";
@success "jade,green";
@warning "amber,orange";
@failure "red,ruby";
@general "blue,cyan";
@teacss;
```

Without lists, every role keeps its default palette (primary `ink`, neutral
`gray`; see [roles](standard.md#colors)). Lists are unioned and sorted. They only
enable explicit html choices (`ink` included) and never change the defaults;
removing a role's lists removes its html choices. A palette listed for a role
needs all 12 steps defined without role references, in every mode and fallback.
`@custom` (or programmatic `theme.colors`) overrides individual values; a custom
family name works in utilities but cannot be listed for a role. Programmatic
consumers call `resolveEntryConfig()`.

```html
<html data-css-primary="blue" data-css-neutral="slate" data-css-appearance="dark">
  <body><p class="text-color:primary-900">Global blue / slate / dark</p></body>
</html>
```

Only html selects colors; descendant markers are ignored. Missing, empty, unknown
or undeclared roles restore configured defaults. Focused follows global neutral
unless `@custom focused "primary";`, a palette binding or an explicit step
override replaces it. `@focused` lists are removed; `data-css-focused` has no effect.
Registered choices switch without regeneration.

`@dark` and `@light` read `<html>` for every styled target. Neither matches
until html carries a valid explicit mode; `defaultMode` only names the base
value table. Programmatic `modeSelectors: { dark: ".night", light: ".day" }`
adds html aliases, and none exist by default. A `data-css-appearance` attribute
wins over aliases even when its value is invalid, and two conflicting aliases
activate neither condition. Mode names keep their case, spaces and punctuation.
`@os-dark` and `@os-light` are independent of all of this.

`preflightRoot` repeats the global variables at the configured selectors, still
following the html selections. Whole-theme switching, role scheme blocks and
`data-css-theme` do not exist.

### Color dictionaries

Bind meanings in the entry or its imports; source-scanned CSS does not register
aliases. Components write meanings, and the dictionary writes physical palettes:

```css
@presets "standard,icons,official";
@custom office "indigo";
@custom success "green";
@custom focused "primary";
@teacss;
```

`@custom <role> "<family>";` sets the role default. A single-theme site can bind
states and focus this way without any role lists or html role selectors. Lists
still only enable candidates; focused has no list. Without a binding, all seven
defaults remain unchanged.

An alias name is lowercase kebab-case and cannot end in a numeric segment. A
non-role alias cannot reuse a built-in palette name, an earlier alias, or a
custom palette whose 12 steps were already defined. Individual steps may be
overridden before or after the binding; a repeated role binding takes the last
value. The target needs all 12 steps in the base and in every mode, with `000`
optional, and may be declared later. A target cannot be another alias or a role,
except that `focused` may target `primary` or `neutral`. Each binding expands to
13 `var()` declarations, with a white fallback for `000`. Mode blocks overlay the
base, and the last declaration wins within a mode.

### Root distances and size

Every scale is rem-based, so browser zoom and the root font size already scale
the whole page. To change distances only, override `--spacing` (default
`0.25rem`) on html, e.g. `$spacing:0.1875rem` or `$spacing:0.125rem@sm`; numeric
and default named spacing follow, custom named values stay final. Variables
resolve where declared, so a descendant-only override does not recompute
inherited values. `--T-radius-factor` scales every radius the same way. Font sizes
do not follow spacing: controls size from content (`min-block-size:8 p-block:1`),
so smaller spacing never forces text into a fixed height. See
[scales](standard.md#values) and [density](standard.md#density).

### Root language

Set the initial `<html lang>` in SSR and update it to switch language conditions.
Use complete tags such as `@lang-zh-CN`; see [matching rules](conditions.md#root-language)
and the [direct multilingual pattern](patterns.md#multilingual-content).
