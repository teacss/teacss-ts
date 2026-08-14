# Preset Icons: Bundled Lucide Migration

`@teacss/preset-icons` now bundles one collection, `lucide`, and resolves it
from the `@iconify-json/lucide` package it depends on. Generation reads that
data as an ordinary module import, so it never reaches the network, a package
registry, or the filesystem.

## Why

Before this change the preset recognized 236 Iconify collection prefixes but
shipped data for none of them. `@preset "icons"` instantiates the preset with
default options, so a CSS entry had no way to register collection data, and
icons resolved only if the application separately installed the matching
`@iconify-json/*` package. Two opt-in options could also reach outward mid
build: `cdn` fetched collection JSON over HTTPS, and `autoInstall` spawned a
package manager against the npm registry.

Bundling one set makes `@preset "icons"` work with no extra install, and
removing the outward paths means no configuration can reintroduce them.

## What changed

- `icon:lucide-*` resolves out of the box. `icons` now exports `["lucide"]`.
- Any other collection resolves only from data passed to `collections`.
  A collection with neither bundled data nor a `collections` entry emits
  nothing; set `warn: true` to report those tokens.
- Removed options: `cdn`, `customFetch`, `autoInstall`,
  `iconifyCollectionsNames`, `collectionsNodeResolvePath`.
- Removed exports: `createCDNFetchLoader`, `createPresetIcons`,
  `combineLoaders`, and `parseIconWithLoader` (the last also leaves
  `IconsAPI`). They existed to assemble and inject a loader stack across
  environments; with one bundled dataset and no CDN, Node and browser share a
  single built-in loader, so nothing is left to compose. `api.resolveIcon` and
  `api.encodeSvgForCss` are unchanged, and `presetIcons` is now a plain preset
  rather than a factory's product.
- A `collections` loader that rejects no longer propagates out of generation:
  `@iconify/utils` reports custom-collection failures and resolves undefined,
  so the token degrades to an unresolved icon. Set `warn: true` to see it.
- Removed dependency: `ofetch`. Added dependency: `@iconify-json/lucide`.
- The Node and browser entries now resolve identically, since no filesystem
  or CDN step remains to differ on. `@teacss/preset-icons/browser` still
  exists and re-exports the root entry.
- Unchanged: the `icon:<collection>-<icon-name>` grammar, the `?mask` / `?bg`
  / `?auto` mode suffixes, layer placement, `icon()` in CSS, and every
  `/merge` export. Runtime merging stays vocabulary-blind, so merge behavior
  for any collection name is exactly as before.

## Migrating

**Using a non-lucide collection.** Keep the installed `@iconify-json/*`
package and hand its data to the preset:

```ts
import { icons as carbon } from "@iconify-json/carbon";

presetIcons({ collections: { carbon: () => carbon } });
```

Applications configured through a CSS entry (`@preset "icons"`) cannot pass
options, so a non-lucide collection there needs a programmatic preset in the
integration's config instead.

**Using `cdn` / `customFetch`.** Replace the fetch with local data. Any loader
that resolves without the network works, including `FileSystemIconLoader` from
`@iconify/utils/lib/loader/fs`, passed through `collections`.

**Using `autoInstall`.** Install the collection package normally and register
it through `collections`. Nothing installs packages during a build anymore.

**Using `iconifyCollectionsNames`.** Collection names now come from `lucide`
plus the keys of `collections`, so registering the data is enough.
