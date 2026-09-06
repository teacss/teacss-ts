# Build Integration Import Migration

TeaCSS now keeps build-system integrations in the scoped packages that own
their implementations. The application-facing `teacss` package no longer
exports adapter facade subpaths or declares adapter packages as optional
peers.

TeaCSS 0.3.0 published the former facade contract. Applications updating from
that release must keep the selected scoped adapter installed and change only
the import specifier:

| Build system | Retired import | Direct import |
| --- | --- | --- |
| Vite | `teacss/vite` | `@teacss/vite` |
| Astro | `teacss/astro` | `@teacss/astro` |
| Rsbuild | `teacss/rsbuild` | `@teacss/rsbuild` |
| Bun Build | `teacss/bun` | `@teacss/bun` |
| PostCSS | `teacss/postcss` | `@teacss/postcss` |

For example, a Vite application changes its configuration from:

```ts
import { pluginTeacss } from "teacss/vite";
```

to:

```ts
import { pluginTeacss } from "@teacss/vite";
```

The installation remains explicit:

```sh
bun add teacss
bun add -d @teacss/vite vite
```

Apply the same direct-import change for the other four adapters. Their plugin
APIs, host peer dependencies, CSS entry configuration, and generated output do
not change as part of this migration.

The `teacss` root runtime and its `core`, `preset-icons`, `preset-shortcuts`,
and `preset-standard` subpaths remain available. The former Articles facade
was subsequently retired; see [Articles to Prose](articles-to-prose-migration.md). The standalone CLI
continues to use the separate `@teacss/cli` package.

After migrating, run a clean dependency install and the application's
production build. Search source and build configuration for the retired
specifier before removing any now-unused dependency metadata:

```sh
rg --pcre2 '(?<!@)teacss/(astro|bun|postcss|rsbuild|vite)'
```

To roll back, restore the former import specifier together with a package
version that still exports it. Changing only the import while keeping an
incompatible `teacss` version is not a valid rollback.
