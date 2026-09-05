# Preset Icons: Bundled Collections Migration

`@teacss/preset-icons` now bundles `lucide`, `carbon`, `flagpack`, and
`crypto` from local `@iconify-json/*` modules. Data loads on demand without
network, registry, or filesystem access, so `@preset "icons"` works without
extra collection installs.

## Contract changes

- `icon:lucide-*`, `icon:carbon-*`, `icon:flagpack-*`, and
  `icon:crypto-*` work by default. `icons` exports
  `["carbon", "crypto", "flagpack", "lucide"]`.
- `crypto` uses Cryptocurrency Color; `cryptocurrency` is not bundled.
- Other collections require a `collections` entry. Set `warn: true` to
  report unresolved icons or failed custom loaders.
- Removed options: `cdn`, `customFetch`, `autoInstall`,
  `iconifyCollectionsNames`, and `collectionsNodeResolvePath`.
- Removed exports: `createCDNFetchLoader`, `createPresetIcons`,
  `combineLoaders`, and `parseIconWithLoader`.
- `presetIcons` is now a plain preset. `api.resolveIcon`,
  `api.encodeSvgForCss`, the browser entry, icon grammar, mode suffixes,
  layers, `icon()`, and `/merge` exports are unchanged.
- Node and browser resolution are identical. The `ofetch` dependency is
  removed.

## Migrate custom collections

Pass local collection data to the programmatic preset:

```ts
import { icons as carbon } from "@iconify-json/carbon";

presetIcons({ collections: { carbon: () => carbon } });
```

A CSS-only `@preset "icons"` entry cannot pass options, so unbundled
collections require programmatic integration configuration.

Replace `cdn` or `customFetch` with local data or a non-network loader such
as `FileSystemIconLoader`. Replace `autoInstall` by installing the package
normally and registering its data. Replace `iconifyCollectionsNames` by
registering the corresponding `collections` keys.
