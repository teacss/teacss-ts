# Syntax

Use this page for token grammar, scanning, and CSS directives. Look up accepted
prefixes and values in the [property index](properties/index.md).

## Tokens and Values

```txt
(property:value | keyword)[!](@condition)*
```

- The first top-level `:` separates property and value; `()` and `[]` protect
  their contents from splitting.
- Put negatives on the value side: `m:-4`.
- Put declaration importance after the value: `p:4!@hover`.
- CSS variables use `$name` or `$name|fallback`; nested fallbacks work:
  `$a|$b|2px` emits `var(--a, var(--b, 2px))`.
- Use `[CSS_value]` for arbitrary values. `_` decodes to a space and `\_`
  preserves an underscore. Unambiguous `var()`, `attr()`, and `env()` identifiers
  also keep underscores, as in `var(--my_var)`; escape ambiguous underscores.
- Put multi-value shorthands in brackets: `m:[1rem_2rem]`.
- `keyword` means a bare name: only registered shortcuts generate CSS from it.

Standard registers only `property:value` rules. Roles and mode use
[DOM attributes](setup.md#global-role-palettes-and-color-scheme).

Each prefix defines its own accepted scales, units, fractions, negatives,
variables, arbitrary values, and CSS-wide keywords.
Declaration values reject mismatched containers, top-level semicolons and unclosed
comments/strings. Custom-variable bracket and `$var` values never fall back to raw
text after failed decoding; raw custom-variable values retain underscores.

## Conditions

Append conditions to the complete token:

```txt
bg-color:primary-300@hover
p:4@md
content:empty@::before
```

Suffix chains are ordered AND conditions. See [conditions](conditions.md) for
states, selectors, media, and responsive queries.

## Grouping

Separate group members with `;` to share conditions:

```txt
{bg-color:primary-200;text-color:primary-950;p:4}@hover
→ bg-color:primary-200@hover text-color:primary-950@hover p:4@hover
```

Nested groups append outer conditions after inner ones:

```txt
{p:4;{m:2}@hover}@md
→ p:4@md m:2@hover@md
```

Groups expand to utility names; they are not selectors. Escapes such as `\;`
are preserved. Keep nesting within five levels: beyond that, scanning drops
outer conditions and `@apply` reports the leftover group as unmatched.

## Source Scanning

Write complete static tokens. Runtime-built property/value fragments cannot
be discovered.

- Quoted classes and unquoted HTML `class=p:4` / `class={p:4;m:2}@hover` work.
  JSX/TSX braces remain host expressions.
- Attached brackets, functions, and structural attributes such as
  `p:4@_li[title="x"]` preserve quoted spaces. Structural conditions preserve
  NBSP-like Unicode spaces, but not line breaks.

Expand groups before serving markup: `cn` and recipes expand at runtime,
`@apply`/`@safelist` during CSS processing, and `:css:` during source rewriting.
A literal group in served markup styles nothing.

## CSS Entry Directives

See [setup](setup.md#css-entry) for presets, sources, palette lists, custom values,
and import resolution. Safelists use the same token/group grammar:

```css
@safelist "bg-color:primary-200 {p:4;m:2}@hover";
```

Quoted whitespace-separated lists accumulate; their tokens must still match.

## `@apply` and CSS Helpers

```css
.button {
  @apply d:inline-flex p:4 bg-color:primary-200 bg-color:primary-300@hover;
}
```

Conditions produce sibling rules scoped to the host selector. Groups also work:

```css
.button {
  @apply {p:4;m:2}@hover;
}
```

With on-demand preflight, `@apply` includes required theme variables without
extra utility selectors.

Directive-capable [integrations](integrations.md) also resolve `@screen`,
`theme()`, and `icon()`:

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

- `theme()` reads a dot-separated active-theme path with an optional CSS fallback.
- `@screen md`, `@screen lt-md`, and `@screen at-md` select the minimum, below,
  and bounded named breakpoint ranges.
- `icon()` requires the icons preset and a qualified name; the utility form
  is `icon:lucide-sun`.

## Shortcuts

Use the optional [Official catalogue](presets.md#structural-shortcuts) or define
application shortcuts. Shortcut conditions scope the shortcut selector;
use a group to distribute conditions to individual utilities.

Declare `@shortcut` in the CSS entry, its `@import`s, or `@source`-matched CSS:

```css
@shortcut popup-surface "p:1 rd:2x bg-color:neutral-300@hover";
```

Later declarations of the same name win; entry/import declarations take
precedence over source-matched CSS. Programmatic Core configuration can use
`UserConfig.shortcuts`.

### Shared scoped fragments

Write conditioned reuse as one literal `shortcut@condition` token:

```ts
const nativePicker = "popup-surface@supports(appearance:base-select)@::picker(select)";
```

The engine composes inner conditions under the outer scope: the shortcut's
`bg-color:neutral-300@hover` becomes `:hover::picker(select)`. Appending suffixes
at runtime hides the resulting names from the scanner. Use string constants
for unconditioned composition and shortcuts for conditioned reuse.

## Compile-Class Transformer

Standard enables compile-class by default: `:css:` becomes one generated
`css-*` shortcut in supported integrations.

```html
<div class=":css: d:flex p:4 bg-color:primary-200"></div>
```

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

Application shortcuts use the `shortcuts` layer. Later normal layers win, so
utilities override non-important shortcut declarations. Important declarations
beat normal ones; native CSS reverses layer priority among important declarations.
