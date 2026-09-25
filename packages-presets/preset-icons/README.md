# @teacss/preset-icons

Pure-CSS icon utilities with no client-side runtime.

## Usage

```css
@preset "standard";
@preset "icons";
@teacss;
```

```html
<span class="icon:lucide-sun"></span>
<span class="icon:brands-github"></span>
<span class="icon:carbon-sun"></span>
<span class="icon:flagpack-nl"></span>
<span class="icon:crypto-btc"></span>
```

The grammar is `icon:<collection>-<icon-name>`. The preset bundles Boxicons
Brands (named `brands`), Lucide, Carbon, Flagpack, and Cryptocurrency Color
(named `crypto`) and works offline.
Datasets load only when a matching icon is used.

Names are case-insensitive and accept each collection's canonical kebab-case or
camelCase form. Arbitrary re-hyphenation emits no CSS. Missing icons do not fall
back to a shorter collection name.

`mode: "auto"` uses masks for `currentColor` icons and background images for
multicolor icons. Override one icon with `?mask`, `?bg`, or `?auto`.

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

## Runtime merging

Import the fixed Standard + Icons merger from `@teacss/classes` or `teacss`:

```ts
import { cn } from "@teacss/classes";

cn("icon:lucide-check", "icon:lucide-x"); // "icon:lucide-x"
cn("icon:bad icon:other icon:bad"); // "icon:bad"
```

All `icon:value` declarations share one conflict identity, without validating
the value or checking whether the icon exists. With identical ordered conditions
and importance, the last declaration wins. An important icon wins over ordinary
icons under the same conditions. Bare `icon` has a separate keyword identity.
CSS generation still requires a supported icon name; an invalid merge winner
emits no icon CSS.

Pre-1.0. Output follows the bundled Iconify datasets.
