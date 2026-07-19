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
cn("p:4", "p:invalid"); // "p:invalid"
cn("float:left", "reset:unset"); // "float:left reset:unset"
cn("reset:unset", "float:left"); // "reset:unset float:left"
```

## Preflight

The standard preset emits a low-specificity HTML reset and its theme CSS
variables by default. In the programmatic preset API, `preflight: false`
disables both. `preflight: "on-demand"` keeps the HTML reset while limiting
theme variables to keys referenced by generated utilities.

This document-level baseline is separate from the `reset:*` utility family.
`reset:*` emits the CSS `all` property for one matched element.

The merger uses parsed utility shape and declared footprints; it does not ask
the generator whether a value is supported. An unsupported or empty later value
can therefore replace an earlier token and then emit no CSS. `reset:*` emits CSS
`all`, has only the `all` footprint, and conflicts only with another `reset:*`; it
never removes an unrelated utility.

The `/merge` entry exports the self-contained `standardMergePlugin`, a lazy
standard-only `cn`, and the compatibility `createStandardMerger()` factory.
Compose official plugins directly when building a unified merger:

```sh
bun add @teacss/merge @teacss/preset-icons
```

```ts
import { createMerger } from "@teacss/merge";
import { iconMergePlugin } from "@teacss/preset-icons/merge";
import { standardMergePlugin } from "@teacss/preset-standard/merge";

const cn = createMerger({ plugins: [standardMergePlugin, iconMergePlugin] });
```

Existing code may still use
`createStandardMerger({ plugins: [iconMergePlugin] })`; it delegates to that
same direct plugin composition without hidden transforms or metadata. The
zero-config `cn` from this package remains standard-only. The all-in-one `cn`
from `teacss` includes the official icon plugin by default.

## Vocabulary

The preset covers layout, spacing, sizing, positioning, typography, color,
border, shadow, transform, transition, animation, SVG, accessibility, and
interaction utilities.

Values support theme references, arbitrary values, CSS-wide keywords, the
trailing `!` important marker, and stacked `@` conditions.
Conditions are suffix-only: write `p:4@hover` or `content:empty@::before`, not
property-side forms such as `hover:p:4` or `before:content:empty`.

Color theme data is split into `colors` for stepped palette tokens such
as `--color-red-500` and `semanticColors` for role tokens such as
`--color-background`, `--color-foreground`, `--color-border`, and
`--color-emphasis`. Mode
overrides can define either namespace.

## Status

Pre-1.0. Keep tests and docs aligned when adding or changing utilities.
