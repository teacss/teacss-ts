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

## Migration

The former `i-<collection>-<icon>` and `i-<collection>:<icon>` utilities are
removed without compatibility aliases. Migrate `i-carbon-sun` to
`icon:carbon-sun`, `i-test:tea` to `icon:test-tea`, and
`icon("i-carbon-sun")` to `icon("carbon-sun")`. The configurable `prefix`
option is removed; every project uses the canonical `icon:` property.

Programmatic integrations should use the preset's `api.resolveIcon(name)` so
they share its environment-specific loader and cache. The Node-only
`createNodeLoader` export is removed. The low-level `parseIconWithLoader()`
helper now accepts the same hyphen-qualified name, and `createCDNFetchLoader()`
performs only the CDN step; use `combineLoaders()` when composing it with a
separate local loader.

For runtime class merging, the package exposes its grammar metadata separately:

```sh
bun add @teacss/merge
```

```ts
import { createMerger } from "@teacss/merge";
import { iconMergePlugin } from "@teacss/preset-icons/merge";

const cn = createMerger({ plugins: [iconMergePlugin] });
```

The all-in-one `cn` from `teacss` already composes this plugin with the standard
vocabulary. The zero-config `cn` from `@teacss/preset-standard/merge` remains
standard-only. Runtime merging validates the lexical icon grammar, not whether
a collection or icon is installed.

## Status

Pre-1.0. Icon output follows the installed Iconify collection data.
