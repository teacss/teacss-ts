# TeaCSS Usage

A practical guide to the implemented TeaCSS syntax.

Authoritative language direction lives in [docs/proposals/v00-atomic-language.md](../proposals/v00-atomic-language.md) for the atomic language and [docs/proposals/v01-shortcuts-recipes.md](../proposals/v01-shortcuts-recipes.md) for shortcuts and recipes. Behavior contracts and acceptance criteria should live under [docs/specs/](../specs/) as they are added.

> Syntax uses a colon, not a dash: `p:4`, `bg:red-06` — not `p-4`.

## Token shape

```txt
(property:value | keyword)[!](@cond)*
```

- `property:value` — split on the first depth-0 `:` (`p:4`, `bg:red-06`).
- `keyword` — a bare token matched by a static rule (`flex`, `hidden`, `border-box`).
- `!` directly after the value = `!important` (`bg:red-06!`).
- `@cond` — zero or more trailing conditions.
- `()` and `[]` are literal regions: operators inside them are taken verbatim.

## Values

- **Scale** values are rule-driven: `p:4` can become `padding: calc(var(--spacing) * 4)`. Negatives go in the value: `m:-4`; there is no `-m:4`.
- **Palette colors** need a shade `01`–`12`: `bg:red-06` → `var(--color-red-06)`. A bare name is a raw CSS value: `text:red`, `text:transparent`, `text:#fff`.
- **Opacity** after a color uses `/NN`: `bg:red-06/50` → `color-mix(... 50%, transparent)`.
- **Theme variables** use `$`: value side references (`m:$gap` → `var(--gap)`), property side defines (`$size:2.5rem` → `--size:2.5rem`).
- **Arbitrary values** use `[]` with `_` for spaces: `m:[1rem_2rem]`, `border:[1px_solid_red]`. `\_` is a literal underscore.

## Conditions — the `@` axis

`@` unifies every selector or condition relative to the classed element. Stack many conditions; they always AND. The rightmost element is the one styled.

| Example | Result |
| --- | --- |
| `text:red-06@hover` | `…:hover` |
| `text:red-06@!disabled` | `…:not(:disabled)` with a NOT prefix |
| `text:red-06@group-hover` | `.group:hover …` |
| `text:red-06@data-[state=open]` | `…[data-state="open"]` |
| `text:red-06@>li` | `… > li` |
| `text:red-06@::after` | `…::after` |
| `text:red-06@md` | `@media (min-width: …)` |
| `text:red-06@container-sm` | `@container (min-width: …)` |
| `text:red-06@dark` | `.dark …` or `@media (prefers-color-scheme: dark)` |
| `flex@supports(display:grid)` | `@supports (display:grid)` |

Write order should follow selector-first style: target or selector condition first, then state or relation, then media or environment. The engine normalizes selector-first output.

## Grouping `{…}`

Grouping is local DRY. It expands to atomic tokens and emits no CSS itself. A `@cond` after `}` distributes to each declaration.

```txt
{bg:red-06;text:white;p:4}@hover  →  bg:red-06@hover text:white@hover p:4@hover
```

## Theme & modes

`teacss.config.ts` `theme` defines design tokens. User theme values are deep-merged with defaults. Use `{ $reset: true, … }` to replace a category instead of merging.

`theme.colors` is the default mode. `theme.modes` declares overrides.

```ts
theme: {
  colors: { red: { "01": "…", /* … */ "12": "…" } },
  modes: { dark: { colors: { slate: { /* 01–12 */ } } } },
  modeTrigger: "class", // ".dark …"; or "media" for prefers-color-scheme
}
```

Tokens compile to namespaced CSS variables in `:root`. Modes override them, so `bg:red-06` and `$var` references switch with the mode automatically.

## Shortcuts

Shortcuts are named token reuse. They compile to same-named classes in the `shortcuts` layer.

```ts
shortcuts: {
  btn: "inline-flex items-center p:4 r:md",
  "btn-green": "text:white bg:green-06",
}
```

Dynamic form:

```ts
shortcuts: [
  [/^btn-(.*)$/, ([, c]) => `bg:${c}-04 text:${c}-12 p:2`],
]
```

## Recipes

Recipes are structured, config-driven component styles. They are fully emitted and do not depend on source scanning.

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

Each `(part, stage)` compiles to a `:where()` selector over `data-scope`, `data-part`, and `data-*`.

```css
:where([data-scope="button"][data-part="root"]) { … }                         /* base */
:where([data-scope="button"][data-part="root"][data-size="md"]) { … }         /* variant */
:where([data-scope="button"][data-part="root"][data-size="sm"][data-tone="primary"]) { … } /* compound */
```

**Override contract**: recipe selectors are `:where()` with specificity `0` in the `recipes` layer, so any utility, shortcut, or user `className` can override a recipe default.

The DOM contract is to set `data-scope`, `data-part`, and relevant `data-*` attributes. A props-to-`data-*` runtime helper is outside the current language contract.

## Layers

```txt
imports(-200) properties(-150) preflights(-100) shortcuts(-10) recipes(-5) dynamic(-1) default(0)
```

Higher number means emitted later and therefore higher precedence in normal source order. Utilities in `default` override recipes. `!important` always wins. Set `outputToCssLayers: true` to wrap output in native `@layer` blocks.
