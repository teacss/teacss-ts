# Syntax

Use this reference for language-level behavior. A focused
[property file](properties/index.md) remains the authority for accepted
prefixes and values.

## Tokens and Values

```txt
(property:value | keyword)[!](@condition)*
```

- Split `property:value` on the first top-level `:`.
- Keep `()` and `[]` as literal regions.
- Put negatives on the value side: `m:-4`.
- Put declaration importance after the value: `p:4!@hover`.
- Use `$name` and `$name|fallback` for value-side CSS variables. A fallback
  that is itself `$name` nests recursively: `$a|$b|2px` emits
  `var(--a, var(--b, 2px))`.
- Use `[CSS_value]` for arbitrary values. `_` decodes to a space and `\_`
  preserves an underscore. Unambiguous identifiers in `var()`, `attr()`, and
  `env()` also keep their underscores, such as `var(--my_var)`; use `\_` when
  an underscore could also separate CSS value components.
- Put multi-value shorthands in brackets: `m:[1rem_2rem]`.
- Treat bare keywords as a closed preset vocabulary.

Value support is prefix-specific. Do not assume every rule accepts scales,
units, percentages, fractions, negative values, variables, arbitrary values,
or CSS-wide keywords.

## Conditions

Append conditions to the complete token:

```txt
bg-color:red-600@hover
p:4@md
content:empty@::before
```

Multiple suffixes are ordered AND conditions. Read
[conditions](conditions.md) for selector, media, viewport, and container
composition.

## Grouping

Distribute one condition chain with semicolon-separated utilities:

```txt
{bg-color:red-500;text-color:white;p:4}@hover
```

This expands to:

```txt
bg-color:red-500@hover text-color:white@hover p:4@hover
```

A group body may hold another group. The outer chain lands after the inner one:

```txt
{p:4;{m:2}@hover}@md
```

This expands to:

```txt
p:4@md m:2@hover@md
```

Groups nest five levels deep. Past that, scanned source drops the outermost
condition chain with no diagnostic, and `@apply` reports the leftover group as an
unmatched token.

The group emits no CSS itself. Do not use spaces as group separators.

## Source Scanning

Write every candidate as a complete static token. Put runtime conditions
around full literals instead of constructing property or value fragments.

The default extractor recognizes ordinary quoted class strings and valid
unquoted HTML class attributes such as `class=p:4`. HTML grouping like
`class={p:4;m:2}@hover` is TeaCSS syntax; JSX/TSX braces remain host-language
expressions. Attached bracket and function regions remain one token even when
they contain spaces.

Generated selectors are the expanded names, so a group left literal in
served markup styles nothing. `cn` and recipes expand at runtime,
`@apply`/`@safelist` in the entry, `:css:` rewrites the source.

## CSS Entry Directives

```css
@preset "standard";
@preset "articles";
@source "./src/**/*.{ts,tsx,html}";
@safelist "bg-color:red-500 {p:4;m:2}@hover";
@custom { --color-brand-500: #0f766e; }
@custom dark { --color-brand-500: #2dd4bf; }
@teacss;
```

- `@preset` selects each vocabulary explicitly.
- `@source` controls scanning.
- `@safelist` declares tokens to always generate. The quoted list is
  whitespace-separated, accepts group syntax, and multiple directives
  accumulate; declared tokens must still match the active vocabulary.
- `@custom` registers theme variables, mode overrides, and `theme <name>`
  variants ([setup](setup.md)).
- `@teacss` is the generated-CSS insertion point.
- TeaCSS has no `@theme` directive.

Entry directives may be split across files: an unconditional local
`@import "./file.css";` in the entry is followed during config resolution,
and the imported file's top-level entry directives take effect at the
import's position (relative `@preset`/`@source` paths resolve from the
imported file's own directory). Conditional imports (media, `layer(…)`,
`supports(…)`), URLs, and missing files stay native CSS and contribute no
configuration. `@shortcut` and `@safelist` (those two only) also register
from `.css` files matched by `@source`. The `@teacss` insertion point
itself must live in the entry.

## `@apply` and CSS Helpers

```css
.button {
  @apply d:inline-flex p:4 bg-color:red-500 bg-color:red-600@hover;
}
```

Conditioned tokens become host-scoped sibling rules. `@apply` takes the same
class list every other composition surface does, so [group
syntax](#grouping) works here too:

```css
.button {
  @apply {p:4;m:2}@hover;
}
```

Supported directive pipelines also resolve `@screen`, `theme("...")`, and
`icon("...")`:

```css
.card {
  padding: theme("spacing.4x", 1rem);
  @screen md {
    padding: theme("spacing.6x");
  }
}

.icon {
  background-image: icon("lucide-sun");
}
```

`theme()` reads a dot-separated path from the active theme and accepts an
optional CSS fallback after the comma. `@screen md`, `@screen lt-md`, and
`@screen at-md` mean the minimum, below, and bounded named breakpoint ranges.
`icon()` requires the icons preset; its argument is the raw qualified name,
while the class form is `icon:lucide-sun`.

## Shortcuts

Standard owns no shortcuts; applications and integrations define them through
Core's syntax-neutral custom shortcut mechanism. Projects that want TeaCSS's
optional structural catalogue select `@preset "shortcuts"` separately; see
[presets](presets.md#structural-shortcuts). A condition on a shortcut applies
to the shortcut selector itself—it does not distribute into the shortcut body.
Use a local group when distribution is required.

Applications declare their own with `@shortcut` — in the CSS entry, in a
file it `@import`s, or in any `.css` file matched by `@source` — which is
also how a repeated utility fragment stays consistent across components:

```css
@shortcut popup-surface "p:1 rd:2x bg-color:gray-200@hover";
```

Later declarations of the same name win, and the entry with its `@import`s
wins over `@source`-matched declarations. Integrations that construct Core
presets may also use the lower-level custom shortcut API (`shortcuts` in a
programmatic `UserConfig`).

### Shared scoped fragments

Reuse under different scopes writes `fragment@condition` as one literal token:

```ts
const nativePicker = "popup-surface@supports(appearance:base-select)@::picker(select)";
```

The engine composes the fragment's own inner conditions under the outer scope
(`bg-color:gray-200@hover` becomes `:hover::picker(select)`, not a mechanical
suffix). Runtime concatenation such as
`fragment.split(" ").map((t) => t + scope)` can never work: the scanner reads
source text, and composed names never appear there. Use plain string constants
for unconditioned inline composition, shortcuts for conditioned reuse.

## Compile-Class Transformer

The Standard preset enables compile-class by default. It can replace a
`:css:` trigger with one generated `css-*` shortcut:

```html
<div class=":css: d:flex p:4 bg-color:red-500"></div>
```

Support is integration-specific:

| Integration | `:css:` behavior |
| --- | --- |
| Vite | transforms loaded source modules during the build |
| Astro | supported through its Vite integration |
| CLI | transforms scanned input; pass `--rewrite` to persist the generated class in source files |
| Rsbuild | unsupported; its adapter extracts classes but does not transform source |
| Bun Build | unsupported |
| PostCSS | unsupported |

Do not leave `:css:` in source handled by an unsupported integration.

## Layers

Default order:

```txt
imports(-200) properties(-150) preflights(-100)
shortcuts(-50) primitives(-10) utilities(0)
```

Application shortcuts use the `shortcuts` layer, so ordinary utilities can
override their non-important declarations.

Later normal layers win. Important declarations beat normal declarations;
native CSS layers reverse layer priority among important declarations.
