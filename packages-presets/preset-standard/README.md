# @teacss/preset-standard

> The standard preset for TeaCSS — the default vocabulary on top of [`@teacss/core`](https://www.npmjs.com/package/@teacss/core).

`@teacss/preset-standard` turns the framework-agnostic TeaCSS engine into a ready
-to-use atomic CSS toolkit. Core provides the *mechanism* (token parsing, the `@`
condition axis, layering); this preset provides the *vocabulary* — utility rules,
a color palette, the theme, the condition resolvers, and the dark-mode system.

TeaCSS uses **colon syntax** and an **`@` condition axis**:

```
p:4              padding via the spacing scale
bg:red-500        a palette color
m:-2             a value-side negative
bg:red-500@hover  the @ axis: a condition relative to the element
p:4@md           a breakpoint
{p:4;c:red-500}@hover   grouping — distributes @hover to each
```

## Installation

```bash
npm i @teacss/preset-standard
# or
bun add @teacss/preset-standard
```

`@teacss/core` is a dependency and is installed automatically.

## Usage

```ts
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";

const gen = await createGenerator({ presets: [presetStandard()] });

const { css } = await gen.generate("p:4 bg:red-500@hover", { minify: true });
// .p\:4{padding:calc(var(--spacing) * 4);}
// .bg\:red-500\@hover:hover{background-color:var(--color-red-500);}
```

The preset also re-exports a `defineConfig` helper for config files:

```ts
import { defineConfig, presetStandard } from "@teacss/preset-standard";

export default defineConfig({
  presets: [presetStandard()],
  content: { filesystem: ["./src/**/*.{ts,tsx}"] },
});
```

## Utilities

> Every value flows through the same engine, so all utilities accept the `@`
> condition axis (`@hover`, `@md`, …) and the `!important` suffix (`p:4!`).

### Spacing — `p` / `m`

`padding` and `margin`, with optional direction suffixes. Negatives are written
**in the value** (`m:-4`):

```
p:4      → padding:calc(var(--spacing) * 4)     (spacing scale)
px:4     → padding-inline:…                      (x = inline, y = block)
pt:1     → padding-top:…                          (t/r/b/l, s/e, bs/be/is/ie)
m:-4     → margin:calc(var(--spacing) * -4)       (value-side negative)
m:auto   → margin:auto
p:0.5    → padding:calc(var(--spacing) * 0.5)
p:10px   → padding:10px                           (explicit unit)
p:$gap   → padding:var(--gap)                     ($ theme variable, see below)
p:[3px]  → padding:3px                            (arbitrary value)
space-x:4 / space-y:4                              (gaps between children)
```

### Colors — `c` / `bg`

`color` and `background-color`. The palette ships **`red`, `blue`, `slate`**, each
a 12-step scale `01`–`12`:

```
bg:red-500      → background-color:var(--color-red-500)
c:slate-950     → color:var(--color-slate-950)
c:red          → color:red                         (bare name = raw CSS value)
bg:red-500/50   → background-color:color-mix(in srgb, var(--color-red-500) 50%, transparent)
bg:[#fff]      → background-color:#fff             (arbitrary value)
```

### Theme variables — `$`

```
$gap:1rem      → --gap:1rem      (property side = define a CSS variable)
p:$gap         → padding:var(--gap)   (value side = reference it)
```

### Static utilities

Accessibility and interactivity keywords are included, e.g.:

```
sr:only          screen-reader-only block   (also: screen-reader:only)
cursor:pointer · user-select:none · pointer-events:none · resize:x
touch-action:none · appearance:none · scroll-behavior:smooth · will-change:transform
```

## The `@` condition axis

One operator unifies every selector/condition relative to the styled element.
Stack as many as you like — they always AND:

| Written | Resolves to |
| --- | --- |
| `bg:red-500@hover` | `…:hover` (pseudo-class) |
| `c:red-500@::after` | `…::after` (pseudo-element) |
| `c:red-500@!disabled` | `…:not(:disabled)` (NOT prefix `!`) |
| `bg:red-500@.is-open` | `….is-open` (self class) |
| `c:red-500@>li` | `… > li` (combinator + target) |
| `c:slate-950@group-hover` | `.group:hover …` (relation) |
| `p:4@md` | `@media (min-width: 48rem){ … }` (breakpoint) |
| `p:4@dark` | `.dark …` (mode; class trigger by default) |
| `bg:red-500@container-sm` | `@container (min-width: 24rem){ … }` (container query) |
| `c:red-500@[…]` | an arbitrary selector |

### Grouping & `!important`

```
{p:4;c:red-500}@hover   →   p:4@hover c:red-500@hover   (group, distributes @hover)
p:4!                   →   padding:… !important
bg:red-500!@hover       →   …:hover{ …!important }
```

## Shortcuts & Recipes

The engine's composition features work with the standard vocabulary:

```ts
// Shortcut — a named class compiled from utilities
const gen = await createGenerator({
  presets: [presetStandard()],
  shortcuts: { card: "p:4 bg:red-500" },
});
// .card{padding:calc(var(--spacing) * 4);background-color:var(--color-red-500);}

// Recipe — a config-driven, full-emit component style (specificity-0 :where())
const gen2 = await createGenerator({
  presets: [presetStandard()],
  recipes: [{ name: "badge", part: "px:2 py:1", variant: { tone: { red: "c:red-900" } } }],
});
// :where([data-scope="badge"][data-part="root"]){ … }
// :where([data-scope="badge"][data-part="root"][data-tone="red"]){color:var(--color-red-900);}
```

See [`@teacss/core`](https://www.npmjs.com/package/@teacss/core) for the recipe
data-attribute contract.

## Theme & modes

The default theme defines the `red` / `blue` / `slate` palettes, a `spacing` base,
`breakpoint` and `container` scales, and `radius`. Your `theme` is deep-merged over
it (use `{ $reset: true, … }` to replace a category wholesale).

Modes are **Master-style**: `theme.colors` is the default (light) mode, and
`theme.modes` declares only the overrides for other modes (e.g. `dark`). Preflight
emits the palette as CSS variables under `:where(:root)`, with each non-default
mode under `:where(.dark)` (class trigger, the default) or
`@media (prefers-color-scheme: …)` (media trigger).

## Options

`presetStandard(options)` accepts:

| Option | Type | Purpose |
| --- | --- | --- |
| `dark` | `"class" \| "media" \| { light?, dark? }` | How `@dark` / `@light` resolve. Default `"class"`. |
| `prefix` | `string \| string[]` | Required class prefix. |
| `preflight` | `boolean \| "on-demand"` | Emit base/reset + theme variables. |
| `important` | `boolean` | Force every declaration `!important` (orthogonal to the token-level `!` suffix). |
| `variablePrefix` | `string` | Namespace for generated CSS variables. |
| `shortcuts` | `CustomShortcut[]` | Preset-level shortcuts. |

## Status

TeaCSS is under active development (pre-1.0). The utility **vocabulary is still
expanding** — layout, sizing, typography, and border/radius utilities are being
added incrementally; the palette currently ships `red` / `blue` / `slate`. Syntax
and API may change between minor versions until 1.0.

## License

[MIT](https://github.com/teacss/teacss/blob/master/LICENSE) © Billgo
