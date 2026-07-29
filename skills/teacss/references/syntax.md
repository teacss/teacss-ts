# Syntax

Use this reference when writing or explaining TeaCSS utilities, parsing tokens,
conditions, values, grouping, theme variables, or directives.

## Token Shape

```txt
(property:value | keyword)[!](@cond)*
```

- `property:value` splits on the first depth-0 `:`.
- Built-in `keyword` names come from each preset's finite public inventory, such
  as `hstack`, `skeleton`, `mask-g-linear`, or `space-x-reverse`. Custom
  generator rules and shortcuts can add names. Do not infer bare utilities from
  CSS keywords; consult the selected preset's reference.
- `!` immediately after the value marks generated declarations important.
- `@cond` applies selectors, relations, media, supports, containers, modes, or
  other relative conditions.
- `()` and `[]` are literal regions. Operators inside them are not token
  delimiters.

## Values

- Scale behavior is rule-owned. For spacing rules, `p:4` means
  `calc(var(--spacing) * 4)`.
- Negative values stay on the value side: `m:-4`.
- Palette colors use semantic steps such as `red-500`, not `red-50`.
- Color opacity uses an integer `/NN` from `0` through `100`: `bg-color:red-500/50`. Invalid or out-of-range modifiers emit no CSS.
- CSS variables use `$name`: `m:$gap`.
- CSS variable fallbacks use `|`: `m:$gap|1rem`.
- Arbitrary values use `[]`; inside brackets `_` becomes a space and `\_` is a
  literal underscore.
- When a class-list surface such as `cn()`, a shortcut, a variant group, or
  `@apply` already contains literal spaces inside attached `[]`, TeaCSS keeps
  that region in one token. Quotes and semicolons do not become class-list
  delimiters.
- Multi-value shorthands must use brackets: `m:[1rem_2rem]`.

## Source Extraction

The default extractor recognizes TeaCSS tokens in ordinary quoted markup and
in valid unquoted HTML class values such as `class=p:4`. In HTML files,
`class={p:4;m:2}@hover` distributes `@hover` to both utilities; JSX/TSX braced
attributes remain host expressions. Known JavaScript, TypeScript, JSX, TSX,
and MDX file IDs are not reinterpreted as unquoted HTML. File-aware grouping
keeps `.ts`/`.mts`/`.cts` on the non-JSX host path, uses JSX raw-text semantics
for `.jsx`/`.tsx`/`.mdx`, applies TSX generic-arrow disambiguation only to
`.tsx`, and conservatively auto-detects mixed documents. File-aware
autocomplete follows the same unquoted attribute boundary.

## Conditions

The `@` axis represents every condition relative to the styled element.
Multiple conditions are AND conditions.
Conditions are suffix-only: write `p:4@hover` or `content:empty@::before`.
Property-side forms such as `hover:p:4` and `before:content:empty` are not
supported.

| Pattern | Meaning |
| --- | --- |
| `@hover`, `@focus`, `@disabled` | pseudo-classes |
| `@!disabled` | negated condition |
| `@::before`, `@::after` | pseudo-elements |
| `@>li`, `@_svg`, `@+span`, `@~span` | child, descendant, adjacent sibling, following sibling targets |
| `@.is-open`, `@#main` | same-element class or id |
| `@group-hover`, `@peer-checked` | relation conditions |
| `@data-[state=open]`, `@aria-checked` | data and aria attributes |
| `@md`, `@max-lg` | viewport breakpoints |
| `@container-sm`, `@container-max-sm` | container queries |
| `@media(...)`, `@supports(...)` | explicit at-rules |
| `@[.parent_&]` | arbitrary selector |

Negation is available only when CSS can express the negative form. Same-element
and suffix conditions use `:not(...)`; query-bearing media, supports,
container, and breakpoint parents use CSS `not`, as do media types such as
`@!print` (`@media not print`). Negated relation/direction prefixes, target
combinators, pseudo-elements, and at-rules without a negatable prelude such as
`@starting-style` are unmatched.

Preferred order is selector-first: target selector, then state/relation, then
media or environment. Example: `rotate:90@_svg@group-hover@md`.

## Grouping

Groups are local syntax sugar:

```txt
{bg-color:red-500;text-color:white;p:4}@hover
```

This expands to:

```txt
bg-color:red-500@hover text-color:white@hover p:4@hover
```

The group does not emit CSS by itself. Use semicolons inside `{}`; do not use
spaces as group separators because class extraction splits on whitespace.
On an already isolated class-list surface, group-like braces inside attached
`[]` values or `()` CSS functions stay literal rather than expanding.

## Shortcuts

Shortcuts are a named reuse layer above atomic utilities. They compile to a
class with the same name and output to the `shortcuts` layer.

Official preset-owned shortcuts use bare class names without `:` so they remain
visually distinct from `property:value` atomic utilities. Core's custom
shortcut API remains syntax-neutral, but custom authors should follow the same
bare-name convention. Layer placement alone does not make a Rule a Shortcut;
for example, `article:base` remains a Rule even though it emits in the
`shortcuts` layer.

```ts
shortcuts: {
  btn: "d:inline-flex align-items:center p:4 radius:2x",
}
```

Use shortcuts only when a project already exposes programmatic generator
configuration. App configuration normally stays in the CSS entry rather than in
app-level JS rule or shortcut configuration.

`btn@hover` applies the condition to the shortcut class itself. It does not
distribute `@hover` into every utility in the shortcut body. Use `{...}@hover`
when you need local distribution in markup.

## CSS Entry Directives

```css
@preset "standard";
@preset "articles";
@source "./src/**/*.{ts,tsx,html}";
@custom { --color-brand-500: #0f766e; }
@custom dark { --color-brand-500: #2dd4bf; }
@teacss;
```

- `@preset "standard"` selects the official standard preset,
  `@preset "articles"` selects the fixed semantic-descendant utility
  `article:base`, and
  `@preset "icons"` selects the official icon preset. Other package and
  local-file specifiers remain supported, and every preset choice must be
  explicit.
- `@source` declares content scanning globs.
- `@custom` registers theme variables and mode overrides. `--color-name-step`
  goes to `theme.colors`; `--color-role` goes to
  `theme.semanticColors`.
- `@teacss` is the generated-CSS placeholder.
- There is no `@theme` directive.

## `@apply` And CSS Helpers

In ordinary CSS rules, `@apply` inlines TeaCSS declarations:

```css
.btn {
  @apply d:inline-flex p:4 radius:2x bg-color:red-500;
}
```

Conditioned tokens become host-scoped sibling rules:

```css
.btn {
  @apply bg-color:red-600@hover p:4@md;
}
```

The directives transformer also handles `@screen`, `theme("...")`, and
`icon("...")` where supported by the integration. `icon()` receives the raw
qualified Iconify value, such as `icon("carbon-sun")`; the corresponding class
utility is `icon:carbon-sun`.

`@screen` resolves names from `theme.breakpoint`. Custom names may contain
hyphens, so `@screen tablet-wide`, `@screen lt-tablet-wide`, and
`@screen at-tablet-wide` are valid. The `at-` form uses the next numerically
sorted breakpoint as its upper bound; keep breakpoint values in one comparable
CSS unit.

## Compile-Class Transformer

The standard preset includes a source transformer that can replace a trigger
such as `:css:` with a generated `css-*` class and register the utility body as a
shortcut. Example input in supported source pipelines:

```html
<div class=":css: d:flex p:4 bg-color:red-500"></div>
```

Before recommending `:css:`, verify the integration runs source transformers.
The Bun build integration currently does not run source transformers.

## Layers

TeaCSS output layers are ordered:

```txt
imports(-200) properties(-150) preflights(-100) shortcuts(-50) primitives(-10) utilities(0)
```

Higher numbers output later and win among normal declarations. An important
declaration beats a normal declaration regardless of layer. With native
CSS-layer output, precedence reverses among important declarations, so earlier
layers outrank later layers.
