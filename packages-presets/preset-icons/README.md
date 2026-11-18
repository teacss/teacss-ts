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

## Collections

`collections` maps a collection name to its source. `true` names a bundled
collection; local data or a loader is a custom collection. A list of names
reads as each name with `true`.

```ts
import { icons as tabler } from "@iconify-json/tabler";
import { presetIcons } from "@teacss/preset-icons";

presetIcons({ collections: ["lucide", "logo"] });
presetIcons({ collections: { lucide: true, tabler: () => tabler } });
presetIcons({ collections: { tabler: () => tabler } });
```

- Without `collections`, or with none of the bundled names in it, all five
  bundled collections resolve.
- Naming one or more bundled collections leaves the others out. An icon of a
  bundled collection that is left out is treated like an icon that does not
  exist: its `icon:` class emits nothing and its `icon()` call stays as written.
- Custom collections are always added. One under a bundled name replaces that
  collection and does not count as naming it.
- `true`, or a list item, for a name that is not bundled throws when the preset
  is created.

The three calls above resolve, in order: `lucide` and `logo`; `lucide` and
`tabler`; the five bundled collections and `tabler`.

Generation never downloads or installs collections. An unknown collection,
missing icon, or failed loader emits nothing and leaves the class unmatched;
the generator's `unmatched: "warn"` option reports it. `preset.api.resolveIcon(name)`
rejects with a failed loader's reason.

Pre-1.0. Output follows the bundled Iconify datasets.
