# Setup

Install `teacss` as a development dependency, plus the build adapter and host
tool. `teacss` does not install them for you. Add `@teacss/classes` as an
application dependency only when using `cn` or `recipe` at runtime.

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
@presets "standard";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

Import the generated stylesheet once from the application entry, then use
complete static classes:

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

The entry selects presets, source files, and theme values:

```css
@presets "standard,icons";
@source "./src/**/*.{ts,tsx,html}";
@source "!./src/**/*.test.tsx";
@primary "gray,blue";
@neutral "sage,slate";
@custom { --radius-control: 0.5rem; }
@teacss;
```

- `@presets "standard,official"` selects vocabulary in list order; no preset is implicit.
  Lists are quoted, comma-separated and trimmed. Repeated declarations append.
  Imported relative paths resolve from their CSS file. Empty items, escaped commas,
  missing semicolons, nested use and old `@preset` are errors; comma paths need a wrapper.
- `@source` globs are relative to the CSS entry. If the entry is
  `src/index.css`, use `@source "./**/*.{ts,tsx,html}"`, not `./src/**/*`.
- Include the project's source extensions. A leading `!` excludes files.
- `@safelist "<tokens>"` generates classes absent from scanned source, including
  runtime constructions. Lists are whitespace-separated, accept groups, and accumulate.
- `@custom` registers [theme values](#theme-values) and color modes.
- `@teacss;` inserts generated CSS and must live in the entry itself.
- Unconditional local `@import "./file.css";` resolves directives at its position.
  Conditional imports, URLs, and missing files remain native CSS.
- Source-scanned CSS registers only `@shortcut` and `@safelist`. Other directives
  require the entry or its imports. Entry/import shortcuts win source-scanned
  name conflicts; safelists accumulate.

TeaCSS has no `teacss.config.*` and no `@theme` directive.

### Entry discovery

Discovery checks these paths from the project root, in order:

1. `package.json#teacss.entry` (must point to an existing file).
2. `./index.css`.
3. `./src/index.css`.

A conventional entry counts only if it contains a top-level empty `@teacss;`.
For a custom path:

```json
{ "teacss": { "entry": "./src/styles/tea.css" } }
```

### Theme values

`@custom` is not a general CSS-variable container. It accepts namespaces
provided by active presets. Standard accepts these scalar namespaces:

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

Structured records such as `animation` are unsupported: `--animation-*`
registers nothing and reports an unknown namespace. Declare keyframes in CSS.

Mode blocks are color-only; non-color declarations silently emit nothing.
`data-css-mode="dark"` selects dark variables and `@dark` conditions.
`@os-dark` follows the operating-system preference independently.

### Role palettes and mode regions

The [seven roles and palette steps](standard.md#colors) define component colors.
Palette lists enable runtime choices; they do not change the default mappings.

Declare selectable physical palettes in the CSS entry:

```css
@presets "standard,official";
@primary "gray,gold,red,blue";
@neutral "sage,slate";
@focused "gray,blue";
@success "jade,green";
@warning "amber,orange";
@failure "red,ruby";
@general "blue,cyan";
@teacss;
```

Lists in repeated declarations/imports union and sort. Names must be lowercase
kebab-case physical palettes with all 12 base steps; direct/transitive role
references in any mode are invalid. There is no DOM scanning.

Programmatic `theme.rolePalettes` has seven optional arrays. Later arrays replace
earlier arrays per role; `[]` clears its choices. This is global configuration,
not a scale or mode field.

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

Any `data-css-<role>`, `data-css-mode`, or configured mode alias starts a region.
Resolve all seven roles and mode independently:

1. Its own attribute, if present.
2. Otherwise the root `<html>` attribute.
3. Otherwise the configured default.

Skip intermediate regions. Plain descendants inherit their region. In the
example, the paragraph inherits red/sage/light, but the article starts a new
region and resolves gray/slate/dark from its own and root attributes.
Empty, unknown, or undeclared values select the default and block root fallback;
removing the last marker rejoins the enclosing region.

For `focused`, the default is that region's resolved `neutral`, step for step.
A valid own/root focused selection chooses an independent palette. Declaring
`@focused` only enables choices; omitting it keeps neutral fallback. An invalid
own focused value blocks a valid root choice and returns to local neutral.
Application `@custom` overrides still take precedence in the base mapping.

To change the site's theme at once, update the root `data-css-<role>` attributes;
component classes stay unchanged. Explicit local selections remain local.
Attribute changes require no CSS regeneration, provided the choices were listed.
`data-css-theme` has no TeaCSS meaning.

`@dark` / `@light` test the final styled target's region; pseudo-elements use
their host. With no explicit mode, neither matches. `defaultMode` names the base
palette; `@os-dark` / `@os-light` independently query the operating system.
`modeSelectors: { dark: ".night", light: ".day" }` adds aliases; explicit attributes
win, both aliases select neutral mode, and no aliases exist by default. Every
alias match starts a region, so `.night *` marks every descendant. Programmatic
mode names retain case, spaces and punctuation; empty names, NUL and unpaired
surrogates are invalid.

Palette selection changes colors only. Use global `@custom` for spacing, radii,
and other scales; `@custom dark` changes colors only. Whole-theme variants
(`@custom theme ...`, `theme.themes`) are unsupported.

### Root language

Set the initial `<html lang>` in SSR and update it to switch language conditions.
Use complete tags such as `@lang-zh-CN`; see [matching rules](conditions.md#root-language)
and the [direct multilingual pattern](patterns.md#multilingual-content).
