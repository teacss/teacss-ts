# Setup

Install `teacss` as an application dependency, plus the build adapter and host
tool as development dependencies. `teacss` does not install them for you.

## Vite

Use the project's package manager; for npm:

```sh
npm install teacss
npm install --save-dev @teacss/vite vite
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
<button class="p:4 bg-color:red-500 text-color:white bg-color:red-600@hover">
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
@custom {
  --color-brand-500: #0f766e;
}
@custom dark {
  --color-brand-500: #2dd4bf;
}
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

Structured records such as `animation` are unsupported: `--animation-*`
registers nothing and reports an unknown namespace. Declare keyframes in CSS.

Mode blocks are color-only; non-color declarations silently emit nothing.
`data-css-mode="dark"` selects dark variables and `@dark` conditions.
`@os-dark` follows the operating-system preference independently.

### Role palettes and mode regions

Primary creates emphasis. Neutral builds the interface. Semantic colors communicate state.

Standard provides seven 12-step roles: primary → gray, neutral → sage,
focused → neutral, success → jade, warning → amber, failure → red, general → blue. Use
`bg-color:primary-150 text-color:primary-950` directly. Standard has no built-in
semantic defaults; enable Official or define application semantics with `@custom`.

The role order is primary, neutral, then the states: focused, success, warning,
failure, general. Focused follows the resolved neutral scale at each step when
no focused selection applies, including when `@focused` is omitted. Declaring
`@focused` only enables choices; it does not change this fallback. A configured
`data-css-focused` selection overrides it. Empty, unknown or undeclared selections
return to the region’s neutral palette; `theme.rolePalettes.focused: []` clears
independent choices. Application `@custom` overrides still take precedence in
the base mapping.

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
@custom { --color-primary-solid: var(--color-primary-900); }
@custom dark { --color-primary-solid: var(--color-primary-950); }
@teacss;
```

Lists add available selections, not defaults. Repeated declarations/imports union
and sort each role's names. Sources must be lowercase kebab-case physical palettes
with all 12 base steps and no direct or transitive role references in any mode.
Programmatic `theme.rolePalettes` has seven optional arrays; later arrays replace
earlier arrays per role, and `[]` clears that role. It is global configuration,
not a scale or a mode field. No DOM scanning is involved.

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

Any of the seven `data-css-<role>` attributes, `data-css-mode`, or configured mode
alias starts a region. Each of its eight dimensions uses the same selection order:
**own attribute → root HTML attribute → configured default**. Intermediate
regions are ignored. Plain descendants inherit until the next region. Empty,
unknown, or undeclared values explicitly select the configured default and block
root fallback. Removing the last marker rejoins the enclosing region. Runtime
attribute changes need no regeneration. `data-css-theme` has no TeaCSS meaning.

`@dark` / `@light` test the final styled target's region; pseudo-elements use their
host. No explicit mode activates neither condition. `defaultMode` names the base
palette; `@os-dark` / `@os-light` remain independent media queries.
`modeSelectors: { dark: ".night", light: ".day" }` adds aliases; explicit mode
attributes win, both aliases select neutral mode, and neither alias is implicit.
Programmatic mode names preserve case, spaces and punctuation; empty names, NUL
and unpaired surrogates are rejected.

Global `@custom` sets scales and colors; `@custom dark` changes colors only.
Whole-theme variants are unsupported. `@custom theme ...` and `theme.themes`
are errors. Palette selection never changes spacing, radii or shadow templates.

### Root language

Set `<html lang="zh-CN">` and use `p:10@lang-zh-CN`. Language conditions compare
complete BCP 47 tags without ASCII case differences and read only `<html>`;
`zh`, `zh-CN`, and `zh-Hans` match independently. Set the initial language in SSR;
root updates need no regeneration. See [language conditions](conditions.md#root-language)
for exact matching, negation, and reserved names.
