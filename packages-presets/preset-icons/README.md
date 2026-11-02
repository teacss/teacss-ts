# @teacss/preset-icons

Pure-CSS icon utilities with no client-side runtime.

## Usage

```css
@presets "standard,icons";
@teacss;
```

```html
<span class="icon:lucide-sun"></span>
<span class="icon:logo-github"></span>
<span class="icon:carbon-sun"></span>
<span class="icon:flagpack-nl"></span>
<span class="icon:crypto-btc"></span>
```

The grammar is `icon:<collection>-<icon-name>`. The preset bundles Boxicons
Brands (named `logo`), Lucide, Carbon, Flagpack, and Cryptocurrency Color
(named `crypto`) and works offline.
Datasets load only when a matching icon is used.

Names are case-insensitive and accept each collection's canonical kebab-case or
camelCase form. Arbitrary re-hyphenation emits no CSS. Missing icons do not fall
back to a shorter collection name.

`mode: "auto"` uses masks for `currentColor` icons and background images for
multicolor icons. Override one icon with `?mask`, `?bg`, or `?auto`. Masks set
`forced-color-adjust: preserve-parent-color`, so in forced-colors mode a glyph
that inherits its color takes the parent's forced text color. Iconify `hFlip`,
`vFlip` and `rotate` apply from icons, aliases and the collection.

```css
.logo {
  background-image: icon("lucide-sun");
}
```

## Custom collections

Pass local data or a loader through `collections`:

```ts
import { icons as tabler } from "@iconify-json/tabler";
import { presetIcons } from "@teacss/preset-icons";

presetIcons({ collections: { tabler: () => tabler } });
```

Generation never downloads or installs collections. An unknown collection,
missing icon, or failed loader emits nothing. Set `warn: true` to report it.
Programmatic integrations can call `preset.api.resolveIcon(name)`.

Pre-1.0. Output follows the bundled Iconify datasets.
