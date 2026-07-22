# @teacss/preset-icons

**Pure-CSS icon utilities for TeaCSS.**

Icons are backed by Iconify collections and render through CSS masks or
backgrounds. No runtime script is required.

## Usage

```css
@preset "@teacss/preset-standard";
@preset "@teacss/preset-icons";
@teacss;
```

```html
<span class="icon:carbon-sun"></span>
<span class="icon:carbon-moon@dark"></span>
```

The only utility grammar is `icon:<collection>-<icon-name>`. The value must
include its Iconify collection. When collection names overlap, the longest
known collection prefix determines the split and TeaCSS loads that collection
only; missing icons do not fall back to a shorter collection name.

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
`cn` and the self-contained plugin. Both remain browser-safe
TypeScript/JavaScript in every runtime and never load or probe the native addon:

```sh
bun add @teacss/merge
```

```ts
import { createMerger } from "@teacss/merge";
import {
  cn as iconCn,
  iconMergePlugin,
} from "@teacss/preset-icons/merge";

const cn = createMerger({ plugins: [iconMergePlugin] });

iconCn("icon:carbon-sun", "icon:not-real-name"); // "icon:not-real-name"
```

The all-in-one `cn` from `teacss` already composes this plugin with the standard
vocabulary. The zero-config `cn` from `@teacss/preset-standard/merge` remains
standard-only. Runtime merging checks only the canonical lexical grammar, not
whether a collection or icon is installed. Canonical nonexistent resources
merge normally; non-canonical `icon:*` declarations are opaque, so different
raw strings survive and exact duplicates keep their last position. The bare
keyword `icon` has no canonical value and is opaque as well.

## Status

Pre-1.0. Icon output follows the installed Iconify collection data.
