# @teacss/preset-standard

The standard TeaCSS utility vocabulary, theme, conditions, and preflight.

Standard intentionally owns no shortcuts. Define product compositions with
`@shortcut` or enable `@teacss/preset-shortcuts` separately.

## Usage

```sh
bun add @teacss/preset-standard
```

```css
@preset "standard";
@source "./src/**/*.{ts,tsx}";
@teacss;
```

Programmatic consumers use `presetStandard()`. Public value tables are
available from `@teacss/preset-standard/constants`:

```ts
import {
  boxDecorationValues,
  globalKeywords,
  multiplierKeywords,
} from "@teacss/preset-standard/constants";
```

Each `*Values` export contains common property values. CSS-wide keywords are
separate. `multiplerKeywords` remains a deprecated alias for
`multiplierKeywords`.

## Application shortcuts

```css
@shortcut hstack "d:flex flex-direction:row align-items:center";
@shortcut truncate "overflow:hidden text-overflow:ellipsis white-space:nowrap";
```

Declarations may live in the CSS entry, imported CSS, or CSS matched by
`@source`. Conditions remain valid on use, and the last declaration of a name
wins. Programmatic shortcuts use Core's generic `UserConfig` types.

## Preflight and themes

Preflight emits low-specificity reset rules and theme variables. Set
`preflight: false` to disable both, or `preflight: "on-demand"` to keep the
reset while limiting variables to referenced keys (including the reset's sans
and monospace families).

Selecting `@preset "standard"` also normalizes headings, links, lists, media,
tables, horizontal rules, code typography, and form-control typography. Headings
inherit size and weight; links inherit color and decoration; lists lose their
markers; images and videos fit their container without losing aspect ratio.
Use utilities or Shortcuts' `prose` family to author their visible presentation.

Small text, sub/sup, titled abbreviations, and progress have consistent baselines.
Dialogs and popovers retain native auto-margin centering after the universal
spacing reset; opening and closing remain browser-controlled.
File-selector buttons inherit input typography and color while keeping native
appearance. Fieldsets use `min-inline-size: 0` so their boxes can shrink inside
narrow containers; oversized descendants still need responsive sizing.
Grouped options in `select[multiple]` and `select[size]` retain a 20px
inline-start indent, following text direction and allowing utility overrides.
Hidden elements remain hidden despite media/summary display resets, while
`hidden="until-found"` (case-insensitive) retains native discovery behavior.
Explicit display utilities can still override this low-specificity baseline.

Native control appearance, focus outlines, disabled state, and disclosure
behavior remain intact. Marker-free semantic lists should use `role="list"`
for Safari/VoiceOver. The reset adds no brand palette or global motion policy.
Element-local `reset-*` shortcuts remain in the optional Shortcuts preset;
Standard does not register those classes.

CSS entries declare named variants with `@custom theme <name> {}`. Each emits
zero-specificity variable overrides and a dynamic `theme-<name>` class.
Preset-aware merging treats those classes as one opaque family.

## Class merging

```ts
import { cn, pluginStandard } from "@teacss/preset-standard/merge";

cn("p:4 d:flex", "p:8"); // "d:flex p:8"
cn("p:4", "p:invalid"); // "p:invalid"
```

The `/merge` entry also exports `createStandardMerger()`. Merge uses token
shape and does not validate values. Combine preset plugins for a wider merger:

```ts
import { createMerger } from "@teacss/classes";
import { pluginIcon } from "@teacss/preset-icons/merge";
import { pluginStandard } from "@teacss/preset-standard/merge";

const cn = createMerger({ plugins: [pluginStandard, pluginIcon] });
```

Native shorthands are emitted before their component overrides. For example,
`cn("border:[1px_solid_red]", "border-t-width:4")` retains both classes and
produces a 4px top border. Reversing those arguments leaves only the shorthand.

## Value and composition boundaries

- Logical border width/style pairs accept two arbitrary components, such as
  `border-a-width:[1px_2px]`; physical x/y and single-edge forms accept one.
- `[…]` keeps structurally valid arbitrary CSS, including
  `animation-name:[var(--name)]`. It does not guarantee browser support.
- Bare background/mask sizes cannot be negative.
- Border-spacing axis variables do not inherit into nested tables.
- Gradient properties are registered on demand, retaining shared fallbacks
  and neutral additive-mask layers without registering unrelated families.

## Bare utilities

The closed built-in bare-token inventory is:

```txt
mask-g-linear mask-g-radial mask-g-conic
divide-x divide-y
space-x-reverse space-y-reverse space-a-reverse space-c-reverse
```

All other Standard utilities use `property:value`. Values are prefix-specific
and may support theme references, arbitrary values, CSS-wide keywords, `!`, and
trailing conditions.

Pre-1.0. Keep tests and documentation aligned when changing vocabulary.
