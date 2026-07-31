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
- Use `$name` and `$name|fallback` for value-side CSS variables.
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

The group emits no CSS itself. Do not use spaces as group separators.

## Source Scanning

Write every candidate as a complete static token. Put runtime conditions
around full literals instead of constructing property or value fragments.

The default extractor recognizes ordinary quoted class strings and valid
unquoted HTML class attributes such as `class=p:4`. HTML grouping like
`class={p:4;m:2}@hover` is TeaCSS syntax; JSX/TSX braces remain host-language
expressions. Attached bracket and function regions remain one token even when
they contain spaces.

## CSS Entry Directives

```css
@preset "standard";
@preset "articles";
@source "./src/**/*.{ts,tsx,html}";
@custom { --color-brand-500: #0f766e; }
@custom dark { --color-brand-500: #2dd4bf; }
@teacss;
```

- `@preset` selects each vocabulary explicitly.
- `@source` controls scanning.
- `@custom` registers theme variables and mode overrides.
- `@teacss` is the generated-CSS insertion point.
- TeaCSS has no `@theme` directive.

## `@apply` and CSS Helpers

```css
.button {
  @apply d:inline-flex p:4 bg-color:red-500 bg-color:red-600@hover;
}
```

Conditioned tokens become host-scoped sibling rules. Supported directive
pipelines also resolve `@screen`, `theme("...")`, and `icon("...")`:

```css
.card {
  padding: theme("spacing.4x", 1rem);
  @screen md {
    padding: theme("spacing.6x");
  }
}

.icon {
  background-image: icon("carbon-sun");
}
```

`theme()` reads a dot-separated path from the active theme and accepts an
optional CSS fallback after the comma. `@screen md`, `@screen lt-md`, and
`@screen at-md` mean the minimum, below, and bounded named breakpoint ranges.
`icon()` requires the icons preset and the corresponding Iconify collection;
its argument is the raw qualified name, while the class form is
`icon:carbon-sun`.

## Shortcuts

Official preset shortcuts use bare names such as `hstack`; Core's custom
shortcut mechanism is syntax-neutral. A condition on a shortcut applies to
the shortcut selector itself—it does not distribute into the shortcut body.
Use a local group when distribution is required.

The application CSS entry has no `shortcuts` configuration field. Normal
applications use preset-owned shortcuts; integrations that construct Core
presets may use the lower-level custom shortcut API.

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

Later normal layers win. Important declarations beat normal declarations;
native CSS layers reverse layer priority among important declarations.
