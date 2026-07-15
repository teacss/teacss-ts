# @teacss/preset-standard

**The standard TeaCSS vocabulary.**

This preset provides common utility rules, theme tokens, condition resolvers,
shortcuts, preflights, and class-merge metadata.

## Usage

```sh
bun add @teacss/preset-standard
```

```css
@preset "@teacss/preset-standard";
@source "./src/**/*.{ts,tsx}";
@teacss;
```

```ts
import { cn } from "@teacss/preset-standard/merge";

cn("p:4 d:flex", "p:8"); // "d:flex p:8"
cn("float:left", "all:unset"); // "all:unset"
cn("all:unset", "float:left"); // "all:unset float:left"
```

The merger conservatively removes earlier fixed standard utilities whose exact
static-rule declaration footprint is proven to be replaced by an `all:*` with a
literal CSS-wide keyword. Dynamic rules remain because public theme/config can
change their output. It also preserves unknown tokens, the CSS exceptions
(`direction`, `unicode-bidi`, and custom properties), descendant-targeting
utilities, and composer state that `all` cannot fully replace. Custom rules and
shortcuts, preprocessors, postprocessors, variants, additional presets, or
`configResolved` hooks that redefine standard token semantics are outside this
standard-only proof and need matching merger metadata.

Compose another preset's merger metadata without exposing the standard
conflict table:

```sh
bun add @teacss/preset-icons
```

```ts
import { iconMergePlugin } from "@teacss/preset-icons/merge";
import { createStandardMerger } from "@teacss/preset-standard/merge";

const cn = createStandardMerger({ plugins: [iconMergePlugin] });
```

The zero-config `cn` from this package remains standard-only. The all-in-one
`cn` from `teacss` includes the official icon plugin by default.

## Vocabulary

The preset covers layout, spacing, sizing, positioning, typography, color,
border, shadow, transform, transition, animation, SVG, accessibility, and
interaction utilities.

Values support theme references, arbitrary values, CSS-wide keywords, the
trailing `!` important marker, and stacked `@` conditions.

Color theme data is split into `colors` for stepped palette tokens such
as `--color-red-500` and `semanticColors` for role tokens such as
`--color-background`, `--color-foreground`, `--color-border`, and
`--color-emphasis`. Mode
overrides can define either namespace.

## Status

Pre-1.0. Keep tests and docs aligned when adding or changing utilities.
