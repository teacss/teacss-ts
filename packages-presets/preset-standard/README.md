# @teacss/preset-standard

Standard TeaCSS vocabulary: utility rules, theme tokens, condition resolvers,
shortcuts, preflights, and class-merge metadata.

TeaCSS uses colon syntax and the `@` condition axis:

```txt
p:4                         padding from the spacing scale
bg-color:red-500             palette background color
m:-2                         negative margin
bg-color:red-500@hover       pseudo-class condition
p:4@md                       breakpoint condition
{p:4;text-color:red-500}@hover   grouped utilities
```

## Install

```sh
bun add @teacss/preset-standard
```

## Usage

```ts
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";

const generator = await createGenerator({
  presets: [presetStandard()],
});

const { css } = await generator.generate("p:4 bg-color:red-500@hover");
```

CSS entry:

```css
@preset "@teacss/preset-standard";
@source "./src/**/*.{ts,tsx}";
@teacss;
```

Runtime class merging:

```ts
import { cn } from "@teacss/preset-standard/merge";

cn("p:4 flex", "p:8"); // "flex p:8"
```

## Vocabulary

The preset covers common layout, spacing, sizing, positioning, typography, color,
border, shadow, transform, transition, animation, SVG, accessibility, and
interaction utilities.

Values support theme references, arbitrary values, global CSS keywords, the
trailing `!` important marker, and stacked `@` conditions.

Examples:

```txt
p:4
px:4
size:8
text-color:slate-950
bg-color:red-500/50
border-radius:2
display:flex
justify-content:center
overflow:hidden
```

## Options

| Option | Purpose |
| --- | --- |
| `dark` | Resolve `@dark` / `@light` by class, media query, or custom selectors. |
| `prefix` | Require one or more class prefixes. |
| `preflight` | Emit base styles and theme variables. |
| `important` | Mark all declarations as `!important`. |
| `variablePrefix` | Customize generated CSS variable names. |
| `shortcuts` | Add preset-level shortcuts. |

## Status

Pre-1.0. The vocabulary is broad but still evolving. Keep tests and docs aligned
when adding or changing utilities.
