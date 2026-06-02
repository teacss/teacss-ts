# TeaCSS Usage (v0 + v1)

A practical guide to the implemented syntax. Authoritative spec lives in
`docs/proposals/proposal-v0.md` (atomic language) and `proposal-v1.md`
(shortcuts / recipes); per-feature acceptance criteria live in `docs/features/`.

> Syntax uses a colon, not a dash: `p:4`, `bg:red-06` — not `p-4`.

## Token shape

```
(property:value | keyword)[!](@cond)*
```

- `property:value` — split on the first depth-0 `:` (`p:4`, `bg:red-06`).
- `!` directly after the value = `!important` (`bg:red-06!`).
- `@cond` — zero or more trailing conditions (see **Conditions**).
- `()` and `[]` are literal regions: operators inside them are taken verbatim.

## Values

- **Scale** (rule-driven): `p:4` → `padding: calc(var(--spacing) * 4)`. Negatives
  go in the value: `m:-4` (there is no `-m:4`).
- **Palette colors** need a shade `01`–`12`: `bg:red-06` → `var(--color-red-06)`.
  A bare name is a raw CSS value: `text:red`, `text:transparent`, `text:#fff`.
- **Opacity** after a color: `bg:red-06/50` → `color-mix(in srgb, … 50%, transparent)`.
- **Theme variables** with `$`: value side references (`m:$gap` → `var(--gap)`),
  property side defines (`$size:2.5rem` → `--size:2.5rem`).
- **Arbitrary values** use `[]` with `_` for spaces: `m:[1rem_2rem]`,
  `border:[1px_solid_red]`. `\_` is a literal underscore.

## Conditions — the `@` axis

`@` unifies every selector/condition relative to the classed element; stack many,
always AND. The rightmost element is the one styled.

| Example | Result |
| --- | --- |
| `text:red-06@hover` | `…:hover` |
| `text:red-06@!disabled` | `…:not(:disabled)` (NOT prefix) |
| `text:red-06@group-hover` | `.group:hover …` |
| `text:red-06@data-[state=open]` | `…[data-state="open"]` |
| `text:red-06@>li` | `… > li` |
| `text:red-06@::after` | `…::after` |
| `text:red-06@md` | `@media (min-width: …)` |
| `text:red-06@container-sm` | `@container (min-width: …)` |
| `text:red-06@dark` | `.dark …` (or `@media (prefers-color-scheme: dark)`) |
| `flex@supports(display:grid)` | `@supports (display:grid)` |

Write order doesn't matter — the engine normalizes selector-first.

## Grouping `{…}`

Local DRY; expands to atomic tokens and emits no CSS itself. A `@cond` after `}`
distributes to each declaration:

```
{bg:red-06;text:white;p:4}@hover  →  bg:red-06@hover text:white@hover p:4@hover
```

## Theme & modes

`teacss.config.ts` `theme` defines design tokens (deep-merged with defaults;
`{ $reset: true, … }` replaces a category instead of merging). `theme.colors` is
the default mode; `theme.modes` declares overrides:

```ts
theme: {
  colors: { red: { "01": "…", /* … */ "12": "…" } },
  modes: { dark: { colors: { slate: { /* 01–12 */ } } } },
  modeTrigger: "class",   // ".dark …"  (or "media" → @media prefers-color-scheme)
}
```

Tokens compile to namespaced CSS variables in `:root`; modes override them, so
`bg:red-06` and `$var` references switch with the mode automatically.

## Shortcuts (v1)

Named, compile to a same-named class (merged styles), in the `shortcuts` layer:

```ts
shortcuts: {
  btn: "inline-flex items-center p:4 r:md",
  "btn-green": "text:white bg:green-06",
}
```

Dynamic form: `[/^btn-(.*)$/, ([, c]) => `bg:${c}-04 text:${c}-12 p:2`]`.

## Recipes (v1)

Structured, config-driven component styles — fully emitted (no source scanning):

```ts
recipes: [
  defineRecipe({
    name: "button",
    part: { root: "inline-flex p:4 r:md", icon: "size:4", label: "" },
    variant: {
      size: { sm: { root: "h:8" }, md: { root: "h:10" } },
      tone: { primary: "bg:blue-06 text:white", neutral: { root: "bg:slate-03" } },
    },
    compoundVariants: [{ when: { size: "sm", tone: "primary" }, then: "gap:1.5" }],
  }),
]
```

Each (part, stage) compiles to a `:where()` selector over `data-scope` /
`data-part` / `data-*`:

```css
:where([data-scope="button"][data-part="root"]) { … }                         /* base */
:where([data-scope="button"][data-part="root"][data-size="md"]) { … }         /* variant */
:where([data-scope="button"][data-part="root"][data-size="sm"][data-tone="primary"]) { … } /* compound */
```

**Override contract**: recipe selectors are `:where()` (specificity 0) in the
`recipes` layer (-5), so any utility, shortcut, or user `className` overrides a
recipe default. The DOM contract: set `data-scope` / `data-part` / `data-*` on
elements (the props→`data-*` runtime helper is out of v1 scope).

`recipeSelector` can be overridden in config to change the attribute naming /
wrapping (dropping `:where()` forfeits the override contract).

## Layers

```
imports(-200) properties(-150) preflights(-100) shortcuts(-10) recipes(-5) dynamic(-1) default(0)
```

Higher number = emitted later = higher precedence, so utilities (`default`)
override recipes; `!important` always wins. Set `outputToCssLayers: true` to wrap
output in native `@layer` blocks.
