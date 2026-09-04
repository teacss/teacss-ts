# @teacss/preset-standard

**The standard TeaCSS vocabulary.**

## Purpose

`@teacss/preset-standard` provides general-purpose rules for layout, spacing,
sizing, typography, color, interaction, and related CSS. It includes the preset
factory, theme defaults, condition aliases, preflights, public value constants,
and Standard-specific class-merge metadata.

The package intentionally owns no shortcuts. Reusable application or design-
system compositions belong in the consuming project, where their names and
semantics can follow that project's conventions. Core continues to support
CSS-entry `@shortcut` declarations and programmatic custom shortcuts.

## Usage

```sh
bun add @teacss/preset-standard
```

```css
@preset "standard";
@source "./src/**/*.{ts,tsx}";
@teacss;
```

```ts
import { cn } from "@teacss/preset-standard/merge";

cn("p:4 d:flex", "p:8"); // "d:flex p:8"
cn("p:4", "p:invalid"); // "p:invalid"
```

Property value constants are available from the dedicated public entry:

```ts
import { boxDecorationValues, globalKeywords, multiplierKeywords } from "@teacss/preset-standard/constants";
```

Each `*Values` export contains only the property's common values.
`globalKeywords` is exported separately; the preset adds CSS-wide keywords at
runtime. `multiplierKeywords` is the supported name for the `1x` through `9x`
scale; the misspelled `multiplerKeywords` export remains as a deprecated
compatibility alias.

## Application Shortcuts

Declare product-specific compositions outside the preset:

```css
@preset "standard";
@shortcut hstack "d:flex flex-direction:row align-items:center";
@shortcut truncate "overflow:hidden text-overflow:ellipsis white-space:nowrap";
@source "./src/**/*.{ts,tsx}";
@teacss;
```

`@shortcut` may live in the CSS entry, an imported CSS file, or a CSS file
matched by `@source`. Conditions apply to the resulting shortcut selector, so
`hstack@md` remains valid. Later declarations of the same shortcut name win.

Programmatic integrations can instead add custom shortcuts through a Core
`UserConfig`. Import the generic shortcut types from `@teacss/core`; Standard
does not export a preset-specific shortcut type.

## Preflight

The preset emits a low-specificity foundational reset and theme CSS variables
by default. It applies `border-box` sizing, removes default margin and padding,
establishes a zero-width solid border, and normalizes document typography and
tap highlighting. In the programmatic API, `preflight: false` disables both
the reset and variables. `preflight: "on-demand"` retains the foundational
reset while limiting theme variables to referenced keys.

Element-specific reset bundles are not included. Applications that need native
control normalization should implement it in their own CSS or shortcuts with
the exact element coverage their design system requires.

## Theme Variants

Named theme variants live in `theme.themes`. CSS entries declare them with
`@custom theme <name> {}` and optional mode blocks. The preflight emits each
variant as a zero-specificity variable override, while the dynamic bare
`theme-<name>` rule emits an internal indicator declaration so the class stays
matched and visible in developer tools.

The preset-aware merger treats declared `theme-*` classes as one opaque merge
family. A later theme class replaces an earlier one without conflicting with
ordinary property utilities.

## Class Merging

The merger uses parsed utility shapes and declared footprints; it does not ask
the generator whether a value is supported. An unsupported later value can
therefore replace an earlier token and then emit no CSS.

The `/merge` entry exports `pluginStandard`, a lazy standard-only `cn`, and the
compatibility `createStandardMerger()` factory. Compose plugins directly when
building a unified merger:

```ts
import { createMerger } from "@teacss/classes";
import { pluginIcon } from "@teacss/preset-icons/merge";
import { pluginStandard } from "@teacss/preset-standard/merge";

const cn = createMerger({ plugins: [pluginStandard, pluginIcon] });
```

## Vocabulary

The preset covers layout, spacing, sizing, positioning, typography, color,
border, shadow, transform, transition, animation, SVG, accessibility, and
interaction utilities.

The built-in bare utility inventory is closed:

```txt
mask-g-linear mask-g-radial mask-g-conic
divide-x divide-y
space-x-reverse space-y-reverse space-a-reverse space-c-reverse
```

These are rule-owned utilities rather than shortcuts. The mask tokens activate
generated-mask families, the divide tokens create `1px` physical separators,
and the spacing tokens toggle reverse modifiers for `space-*:<size>`. Declared
`theme-<name>` variants add dynamic bare theme tokens.

Values support theme references, arbitrary values, CSS-wide keywords, the
trailing `!` important marker, and stacked suffix-only `@` conditions.

## Status

Pre-1.0. Keep tests and docs aligned when changing utilities.
