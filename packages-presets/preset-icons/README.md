# @teacss/preset-icons

**Pure-CSS icon utilities for TeaCSS.**

## Purpose

`@teacss/preset-icons` is the official opt-in icon preset for application
authors who want Iconify assets compiled from
`icon:<collection>-<icon-name>` classes. It loads installed, custom, or CDN
collection data, emits icons as CSS masks or backgrounds, and exposes
icon-specific merge metadata for custom runtime mergers. The generated icons
require no client-side runtime script.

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
package or a direct `@teacss/preset-icons` installation.

```html
<span class="icon:carbon-sun"></span>
<span class="icon:carbon-moon@dark"></span>
```

The only utility grammar is `icon:<collection>-<icon-name>`. The value must
include its Iconify collection. When collection names overlap, the longest
known collection prefix determines the split and TeaCSS loads that collection
only; missing icons do not fall back to a shorter collection name.
Collection-prefix matching uses the preset's packaged, offline Iconify catalog
(including `griddy-icons`) plus configured custom names; it does not perform
runtime catalog discovery.

`mode: "auto"` chooses a mask for `currentColor` icons and a background image
for multicolor icons. Override one icon with `?mask`, `?bg`, or `?auto`, for
example `icon:carbon-sun?mask`.

Install the Iconify collections you use, such as `@iconify-json/carbon`. CSS
integrations also resolve the raw qualified name through `icon(...)`:

```css
.logo {
  background-image: icon("carbon-sun");
}
```

When configuring `presetIcons()` with `cdn`, `customFetch` can replace the
default CDN loader. It receives the complete collection URL and must resolve
to parsed `IconifyJSON` collection data, not a raw `Response` object.

Programmatic integrations should use the preset's `api.resolveIcon(name)` so
they share its configured loader and cache. For lower-level composition,
`parseIconWithLoader()` resolves a qualified name with one loader,
`createCDNFetchLoader()` creates the CDN step, and `combineLoaders()` composes
multiple sources.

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

iconCn("icon:carbon-sun", "icon:not-real-name"); // "icon:not-real-name"
```

The application `cn` from `teacss` already composes this plugin with the
standard vocabulary. The zero-config `cn` from
`@teacss/preset-standard/merge` remains standard-only. Runtime merging checks
only the canonical lexical grammar, not whether a collection or icon is
installed. Canonical nonexistent resources
merge normally; non-canonical `icon:*` declarations are opaque, so different
raw strings survive and exact duplicates keep their last position. The bare
keyword `icon` has no canonical value and is opaque as well.

## Status

Pre-1.0. Icon output follows the installed Iconify collection data.
