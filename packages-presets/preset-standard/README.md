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

cn("p:4 flex", "p:8"); // "flex p:8"
```

## Vocabulary

The preset covers layout, spacing, sizing, positioning, typography, color,
border, shadow, transform, transition, animation, SVG, accessibility, and
interaction utilities.

Values support theme references, arbitrary values, CSS-wide keywords, the
trailing `!` important marker, and stacked `@` conditions.

## Status

Pre-1.0. Keep tests and docs aligned when adding or changing utilities.
