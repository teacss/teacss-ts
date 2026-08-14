# @teacss/preset-icons

**Pure-CSS icon utilities for TeaCSS.**

## Purpose

`@teacss/preset-icons` is the official opt-in icon preset for application
authors who want icons compiled from `icon:<collection>-<icon-name>` classes.
It bundles the Lucide (UI icons) and Flagpack (country flags) datasets, emits
icons as CSS masks or backgrounds, and exposes icon-specific merge metadata for
custom runtime mergers. The generated icons require no client-side runtime
script.

Icon data comes from the `@iconify-json/lucide` and `@iconify-json/flagpack`
packages this preset depends on, so it installs with the preset and resolves as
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
```

The only utility grammar is `icon:<collection>-<icon-name>`. The value must
include its collection, so bundled icons are written `icon:lucide-*` or
`icon:flagpack-*`. Flagpack ids are lowercase ISO country codes
(`icon:flagpack-jp`). When collection names overlap, the longest known
collection prefix determines the split and TeaCSS loads that collection only;
missing icons do not fall back to a shorter collection name.

`mode: "auto"` chooses a mask for `currentColor` icons and a background image
for multicolor icons. Lucide strokes with `currentColor`, so its icons resolve
to masks and take their color from the surrounding text; Flagpack flags are
multicolor, so they resolve to background images and ignore text color.
Override one icon with `?mask`, `?bg`, or `?auto`, for example
`icon:lucide-sun?bg`.

CSS integrations also resolve the raw qualified name through `icon(...)`:

```css
.logo {
  background-image: icon("lucide-sun");
}
```

### Other collections

`lucide` and `flagpack` are the collections with bundled data. Add another one
by handing the preset data it can read locally through `collections` — an
inline map, a loader function, or a helper such as `FileSystemIconLoader` from
`@iconify/utils/lib/loader/fs`:

```ts
import { icons as carbon } from "@iconify-json/carbon";

presetIcons({ collections: { carbon: () => carbon } });
```

A collection with neither bundled data nor a `collections` entry emits
nothing. Set `warn: true` to report those tokens during generation.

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

Pre-1.0. Icon output follows the bundled `@iconify-json/lucide` and
`@iconify-json/flagpack` data.
