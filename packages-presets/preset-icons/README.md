# @teacss/preset-icons

**Pure-CSS icon utilities for TeaCSS.**

## Purpose

`@teacss/preset-icons` is the official opt-in icon preset for application
authors who want icons compiled from `icon:<collection>-<icon-name>` classes.
It bundles the Lucide (UI icons), Carbon (IBM's design-system icons), Flagpack
(country flags), and Cryptocurrency Color (coins and tokens, as `crypto`)
datasets, emits icons as CSS masks or backgrounds, and exposes
icon-specific merge metadata for custom runtime mergers. The generated icons require no client-side runtime
script.

Icon data comes from the `@iconify-json/lucide`, `@iconify-json/flagpack`, and
`@iconify-json/cryptocurrency-color`, and `@iconify-json/carbon` packages this preset depends on, so it installs with the preset and resolves as
an ordinary module import. Each dataset is imported only when one of its icons
is used, so a build that never writes `icon:flagpack-*` does not load the flag
data.
**Generation never reaches the network**: there is no CDN fetch, no registry
install, and no filesystem probing for collection packages. A build works
fully offline.

This package owns only the icon vocabulary and its loading behavior:
`@teacss/core` owns parsing and CSS generation,
`@teacss/preset-standard` supplies general utilities, themes, conditions, and
preflights, and `@teacss/preset-articles` supplies long-form content styling.
None of those other preset vocabularies are bundled here.

## Usage

```css
@preset "standard";
@preset "icons";
@teacss;
```

The `icons` short name works with either the application-facing `teacss`
package or a direct `@teacss/preset-icons` installation. Nothing else to
install or configure — the bundled data resolves immediately.

```html
<span class="icon:lucide-sun"></span>
<span class="icon:lucide-moon@dark"></span>
<span class="icon:flagpack-nl"></span>
<span class="icon:crypto-btc"></span>
<span class="icon:carbon-sun"></span>
```

The only utility grammar is `icon:<collection>-<icon-name>`. The value must
include its collection, so bundled icons are written `icon:lucide-*`,
`icon:carbon-*`, `icon:flagpack-*`, or `icon:crypto-*`. Flagpack ids are lowercase ISO country
codes (`icon:flagpack-jp`); coin ids are tickers, some of which start with a
digit (`icon:crypto-0xbtc`). `crypto` is this preset's name for Iconify's
Cryptocurrency Color set — Iconify's own `cryptocurrency` is the monochrome
variant, which is not bundled. When collection names overlap, the longest known
collection prefix determines the split and TeaCSS loads that collection only;
missing icons do not fall back to a shorter collection name.

`<icon-name>` is the collection's own kebab-case id. Its camelCase spelling
resolves to the same icon for every bundled id — `icon:carbon-db2Database`,
`icon:lucide-barChart3`, `icon:lucide-arrowDown01` — and both spellings are
case-insensitive. Nothing else resolves: a partial or arbitrary re-hyphenation
such as `icon:lucide-bar-chart3` or `icon:carbon-add--alt` emits no CSS. The
kebab id stays canonical.

`mode: "auto"` chooses a mask for `currentColor` icons and a background image
for multicolor icons. Lucide and Carbon use `currentColor`, so their icons
resolve to masks and take their color from the surrounding text; Flagpack flags and `crypto`
coins carry their own colors, so they resolve to
background images and ignore text color.
Override one icon with `?mask`, `?bg`, or `?auto`, for example
`icon:lucide-sun?bg`.

CSS integrations also resolve the raw qualified name through `icon(...)`:

```css
.logo {
  background-image: icon("lucide-sun");
}
```

### Other collections

`lucide`, `carbon`, `flagpack`, and `crypto` are the collections with bundled
data. Add another one
by handing the preset data it can read locally through `collections` — an
inline map, a loader function, or a helper such as `FileSystemIconLoader` from
`@iconify/utils/lib/loader/fs`:

```ts
import { icons as tabler } from "@iconify-json/tabler";

presetIcons({ collections: { tabler: () => tabler } });
```

A collection with neither bundled data nor a `collections` entry emits
nothing. Set `warn: true` to report those tokens during generation.

A `collections` loader that throws is treated the same way: that one token emits
nothing, every other icon still generates, and the build does not abort. `warn`
is the only thing that decides whether it is reported, and the reported line
carries the thrown message.

Programmatic integrations should use the preset's `api.resolveIcon(name)`, which
resolves a qualified name against the bundled data and the configured
`collections`.

For runtime class merging, the `/merge` entry exports both a lazy icon-only
`cn` and the self-contained plugin:

```sh
bun add @teacss/classes
```

```ts
import { createMerger } from "@teacss/classes";
import {
  cn as iconCn,
  pluginIcon,
} from "@teacss/preset-icons/merge";

const cn = createMerger({ plugins: [pluginIcon] });

iconCn("icon:lucide-sun", "icon:not-real-name"); // "icon:not-real-name"
```

The application `cn` from `teacss` already composes this plugin with the
standard vocabulary. The zero-config `cn` from
`@teacss/preset-standard/merge` remains standard-only. Runtime merging checks
only the canonical lexical grammar, not whether a collection or icon exists.
Canonical nonexistent resources merge normally; non-canonical `icon:*`
declarations are opaque, so different raw strings survive and exact duplicates
keep their last position. The bare keyword `icon` has no canonical value and
is opaque as well.

## Status

Pre-1.0. Icon output follows the bundled `@iconify-json/lucide`,
`@iconify-json/flagpack`, `@iconify-json/cryptocurrency-color`, and
`@iconify-json/carbon` data.
