# Icons

Enable Icons in the CSS entry. Standard supplies size and color utilities;
Official supplies component structure.

```css
@presets "standard,icons,official";
@teacss;
```

## Choose a collection

These collections are bundled, work offline, and load only when used:

| Prefix | Collection | Example | Default rendering |
| --- | --- | --- | --- |
| `lucide` | Lucide | `icon:lucide-sun` | Text-color mask |
| `carbon` | Carbon | `icon:carbon-sun` | Text-color mask |
| `logo` | Boxicons Brands | `icon:logo-github` | Text-color mask |
| `flagpack` | Flagpack | `icon:flagpack-nl` | Multicolor background |
| `crypto` | Cryptocurrency Color | `icon:crypto-btc` | Multicolor background |

Use `icon:<collection>-<icon-name>`. Names are case-insensitive and accept the
dataset's canonical kebab-case or camelCase form: `icon:lucide-bar-chart-3` and
`icon:lucide-barChart3` resolve the same icon. Arbitrary re-hyphenation such as
`icon:lucide-bar-chart3` emits nothing. Country and currency names must exist in
the dataset; a code or ticker alone does not guarantee a match.

## Size, color and appearance

Icons render as inline blocks sized relative to the current font size by default.
Set `font-size:16px` for a small glyph; set width and height explicitly when the
layout needs a fixed box. Keep a flex icon from shrinking with `flex-shrink:0`.

Masks use `currentColor`. Put a semantic text color on the parent so the glyph
inherits it in both appearances. Keep the same role and step across modes;
set `data-css-appearance` on html as described in [setup](setup.md#global-role-palettes-and-color-scheme).
Background icons retain their SVG colors; text color does not recolor them.

```html
<button class="btn bg-color:primary-200 text-color:primary-950">
  <span class="icon:lucide-check font-size:16px flex-shrink:0" aria-hidden="true"></span>
  Save
</button>
<span class="icon:flagpack-nl" role="img" aria-label="Netherlands"></span>
```

Hide decorative icons from assistive technology. Give meaningful standalone
icons an accessible label. Label an icon-only button on the button and hide its
glyph; CSS generation supplies no accessibility attributes.

The default `auto` mode selects a mask when the SVG uses `currentColor`, otherwise
a background. Override a single glyph with `?mask`, `?bg`, or `?auto`, for example
`icon:lucide-sun?bg` or `icon:flagpack-nl?mask`. A mask flattens multicolor artwork
to one color; use it only when that is intended.

In authored CSS, use `background-image: icon("lucide-sun");` for an SVG background.
The function supplies an image, not the sizing and mask declarations of a utility.

## Keep names visible to scanning

Use complete literal tokens in markup, arrays, or maps. Building a token from
`"icon:" + name` does not make its possible values visible to the source scanner.
For known choices, use a map:

```ts
const actionIcons = {
  confirm: "icon:lucide-check",
  cancel: "icon:lucide-x",
};
```

If complete candidates live outside scanned sources, include that source or
declare `@safelist "icon:lucide-check icon:lucide-x";` in the entry.
See [scanning](syntax.md) for source and safelist rules.

In Vite, plain `.js` and `.ts` modules containing these maps also need
`// @teacss-include`; `@source` does not change the pipeline filter.
See [Vite setup](setup.md#vite).

`cn` from `@teacss/classes` replaces an earlier icon with a later icon under the
same ordered conditions and importance:

```ts
cn("icon:lucide-check", "icon:lucide-x"); // "icon:lucide-x"
```

Merging does not check that a glyph exists. An invalid winning name generates
no icon CSS. See [class merging](classes.md) for importance and conditions.

## Diagnose a missing glyph

1. Check that the resolved entry includes `icons` and the complete token is
   scanned or safelisted.
2. Check the collection prefix and exact dataset name. Unknown collections,
   missing names, and failed custom loaders emit nothing; no shorter collection
   fallback is attempted.
3. Use `unmatched: "error"` or `--unmatched error` during generation. In
   programmatic integrations, `presetIcons({ warn: true })` reports resolution
   failures and `preset.api.resolveIcon(name)` resolves the name without `icon:`.
4. If CSS was generated, inspect the element's box, display, inherited color,
   and loaded stylesheet before changing the name.

## Add a local collection

For a collection outside the five bundled sets, supply local data through the
programmatic preset options. Install its data package as a development dependency.
Generation does not download or install collections.

```ts
import { icons as tabler } from "@iconify-json/tabler";
import { presetIcons } from "@teacss/preset-icons";

const iconsPreset = presetIcons({ collections: { tabler: () => tabler } });
```

Pass that preset to the generator used by your integration; see
[integration authors](integration-authors.md). A CSS entry that selects the
built-in `icons` preset does not supply custom loader options. Do not introduce
a `teacss.config.*` file to configure them.
