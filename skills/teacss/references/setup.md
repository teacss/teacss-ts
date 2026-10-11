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
<button class="p:4 bg-color:primary-800 text-color:primary-000 bg-color:primary-850@hover">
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
  Absolute sources may point outside the project without scanning unrelated
  directory trees. Necessary one-level ancestor queries preserve native names
  and file order; these queries can include the filesystem root. Symlinks inside
  sources retain their followed targets. An excluded symlink does not widen scans
  of other sources.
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

Absent roles default to ink/gray without lists. Lists union and sort; they enable
explicit html choices (including ink), never change defaults.
Removing a role's lists clears its choices. Built-in palettes need 12 steps without
role references, including modes and fallbacks.
`@custom`/`theme.colors` override values; custom names are utility-only.
Programmatic consumers use `resolveEntryConfig()`.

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

`@dark`/`@light` test html for every target. Neither matches without valid explicit
mode; `defaultMode` names the base table. `modeSelectors: { dark: ".night", light:
".day" }` adds html aliases; none are implicit. Canonical `data-css-appearance` wins
even when invalid; conflicting aliases activate neither condition. Mode names
preserve case, spaces and punctuation; empty names, NUL and unpaired surrogates
are invalid. OS conditions are independent.

`preflightRoot` explicitly repeats global values at configured selectors, always
using html selections. Whole themes, role scheme blocks and `data-css-theme`
are unsupported.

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

Names use lowercase kebab-case and cannot end in a numeric segment. Non-role
names cannot reuse a built-in palette, an earlier alias or a complete custom
base palette formed earlier. Sparse earlier steps and later per-step overrides
are allowed; repeated role bindings use the last value. Targets need all 12
effective steps in base and modes; `000` is optional. Targets may be declared
later, but cannot be aliases or roles, except focused may follow primary/neutral.
The statement expands 13 `var()` declarations; `000` has a white fallback.
Mode blocks always overlay base values; later declarations win within each mode.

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
