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
```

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
