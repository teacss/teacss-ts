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
A value with unbalanced brackets, a top-level semicolon, or an unclosed comment
or string is rejected. A `$name:[...]` or `$name:$other` value that fails to
decode emits nothing rather than raw text; a plain `$name:value` keeps its
underscores.

## Conditions

Append conditions to the complete token:

```txt
bg-color:primary-850@hover
p:4@md
content:empty@::before
```

Suffix chains are ordered AND conditions. See [conditions](conditions.md) for
states, selectors, media, and responsive queries.

## Grouping

Separate group members with `;` to share conditions:

```txt
{bg-color:primary-800;text-color:primary-000;p:4}@hover
→ bg-color:primary-800@hover text-color:primary-000@hover p:4@hover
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
@safelist "bg-color:primary-800 {p:4;m:2}@hover";
```

Quoted whitespace-separated lists accumulate; their tokens must still match.

## `@apply` and CSS Helpers

```css
.button {
  @apply d:inline-flex p:4 bg-color:primary-900 text-color:neutral-100 bg-color:primary-950@hover;
}
```

Conditions produce sibling rules scoped to the host selector. Groups also work:

```css
.button {
  @apply {p:4;m:2}@hover;
}
```

On-demand `@apply` adds required variables, not utility selectors.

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

A shortcut may reference other shortcuts up to five levels deep. A reference
with `!` makes every member important and keeps each member's conditions:
`"popup-surface!"` yields `bg-color:neutral-300!@hover`. A token that expands
to more than 10,000 members, counting a member once per reference that reaches
it, matches nothing and warns once.

### Shared scoped fragments

Write conditioned reuse as one literal `shortcut@condition` token (Official
[state looks](presets.md#state-looks) are built for this):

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
<div class=":css: d:flex p:4 bg-color:primary-800 text-color:primary-000"></div>
```

Vite (including Astro) transforms loaded modules. CLI transforms scanned input;
`--rewrite` saves replacements. Rsbuild, Bun Build and PostCSS do not support
`:css:`; use ordinary classes there.

Static JS strings decode escapes once; JSX/HTML attributes and `String.raw`
preserve CSS escapes. Dynamic templates stay unchanged. Keep compiled classes static.

## Layers

Default order:

```txt
imports(-200) properties(-150) preflights(-100)
shortcuts(-50) primitives(-10) utilities(0)
```

Application shortcuts use the `shortcuts` layer. Later normal layers win, so
utilities override non-important shortcut declarations. Important declarations
beat normal ones; native CSS reverses layer priority among important declarations.
