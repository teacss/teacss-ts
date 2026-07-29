# TeaCSS Concepts

Use this reference when explaining TeaCSS's design, terminology, language
model, palette model, or W3C property coverage. For concrete utility families
and accepted values, use the matching standard-preset reference instead of
inferring a value grammar from this overview.

## What TeaCSS Optimizes For

TeaCSS is an atomic CSS toolkit designed first for large language models and
then for the humans who review their output. Its utilities deliberately look
like CSS declarations:

```txt
p:4
bg-color:red-500
text-color:white
bg-color:red-600@hover
```

Three principles guide the public language:

1. **Predictability over brevity.** A reader should be able to infer the
   emitted CSS from the token.
2. **Clarity over cleverness.** Compact spelling is useful only when it does
   not hide intent.
3. **One model over exceptions.** States, breakpoints, relationships,
   selectors, and environment queries all use the same trailing `@` axis.

TeaCSS is intentionally more explicit than utility systems built around large
sets of private abbreviations. That makes generated class strings easier to
review, validate, and maintain.

## One Token Model

The general token shape is:

```txt
(property:value | keyword)[!](@condition)*
```

- `property:value` is the normal declaration-shaped form.
- `keyword` is a finite preset-owned bare vocabulary. It is not permission to
  invent bare versions of arbitrary CSS values.
- `!` marks the generated declaration important.
- Every trailing `@condition` adds another condition relative to the styled
  element.

For example:

```html
<button class="p:4 bg-color:red-500 text-color:white bg-color:red-600@hover">
  Submit
</button>
```

Use conditions after the complete utility:

```txt
p:4@md
bg-color:red-600@hover@md
content:empty@::before
```

Do not put a condition on the property side:

```txt
hover:p:4
before:content:empty
```

Multiple `@` suffixes use AND semantics. In
`bg-color:red-600@hover@md`, both hover and the `md` viewport condition must
match.

## Local Grouping

Use a group when several complete utilities share one condition chain:

```txt
{p:4;text-color:white;bg-color:red-500}@hover
```

It expands locally to:

```txt
p:4@hover text-color:white@hover bg-color:red-500@hover
```

The group itself is not a generated utility and emits no CSS. Use semicolons
inside the braces; spaces are class-list separators.

## Public Terminology

Use the following terms consistently:

| Term | Meaning |
| --- | --- |
| utility | A preset or custom rule selected by a class token |
| atomic utility | A utility focused on one CSS declaration or one predictable declaration footprint |
| shortcut | A named reuse class, normally a bare preset-owned name such as `hstack` |
| composite utility | One utility that intentionally emits a coordinated declaration set, such as `line-clamp:` |
| condition | A trailing `@` selector, relation, query, mode, or at-rule requirement |
| recipe | Typed runtime class composition created by `dr` |

Reserve **recipe** for the runtime API described in
[runtime classes](classes.md). Core and preset rules remain utilities. A rule
that emits several coordinated declarations is a composite utility, not a
recipe.

## Skill And Runtime Are Separate

The optional TeaCSS skill gives an agent compact usage instructions:

```sh
skills add teacss/skills --skill teacss
skills update teacss
```

Restart Codex after installing or updating the skill.

Applications install the runtime package separately:

```sh
bun add teacss
```

Most applications should use the all-in-one `teacss` package. It provides the
official runtime `cn` and `dr`, the standard preset facade, and build
integration subpaths.

## Minimum Application Shape

Configure the build integration:

```ts
import { defineConfig } from "vite";
import { pluginTeacss } from "teacss/vite";

export default defineConfig({
  plugins: [pluginTeacss()],
});
```

Create a CSS entry:

```css
@preset "standard";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

Import the generated stylesheet once from the application entry:

```ts
import "virtual:teacss.css";
```

The CSS entry, not a `teacss.config.*` file, owns preset selection, source
globs, generated output placement, and optional `@custom` theme variables.

## Palette And Coverage

The standard palette uses stable family-step names whose light and dark values
serve consistent UI roles. Choose a step by role rather than by memorizing a
hex value. Read the [palette reference](palette.md) for the compact
`<family>-<step>` grammar, built-in names, semantic roles, and mode behavior.

TeaCSS also publishes a W3C property coverage reference. Its relations distinguish
direct properties, deliberate aliases, composite utilities, compatibility
output, and properties that are not currently provided. A W3C publication
status does not by itself determine TeaCSS support.

Coverage proves a public prefix and relationship, not its complete value
grammar. Read [W3C property coverage](coverage.md) for the current snapshot,
then use the relevant Standard property reference for accepted values,
rejection rules, and emitted CSS.
