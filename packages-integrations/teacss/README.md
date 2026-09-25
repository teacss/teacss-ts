# TeaCSS

The application package for TeaCSS.

The root entry exports the official `cn`, `recipe`, `omitAttributes`,
runtime types, and Standard constant tables. Engine and preset factories are
available through explicit subpaths.

## Install

Install `teacss` as an application dependency and add the adapter for the
project's build tool:

| Build tool     | Development packages            |
| -------------- | ------------------------------- |
| Vite           | `@teacss/vite vite`             |
| Astro          | `@teacss/astro astro vite`      |
| Rsbuild        | `@teacss/rsbuild @rsbuild/core` |
| PostCSS        | `@teacss/postcss postcss`       |
| Bun Build      | `@teacss/bun`                   |
| Standalone CLI | `@teacss/cli`                   |

Example with Vite:

```ts
import { defineConfig } from "vite";
import { pluginTeacss } from "@teacss/vite";

export default defineConfig({ plugins: [pluginTeacss()] });
```

```css
@preset "standard";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

```ts
import "virtual:teacss.css";
```

## Presets

Enable optional vocabularies explicitly:

```css
@preset "standard";
@preset "official";
@preset "icons";
```

Official includes `prose`, `prose-hans` and `prose-hant` for long-form content
and does not enable Standard. Preset factories are available from subpaths:

| Import                    | Export              |
| ------------------------- | ------------------- |
| `teacss/preset-standard` | `presetStandard`    |
| `teacss/preset-official` | `presetOfficial`    |
| `teacss/preset-icons`     | `presetIcons`       |
| `teacss/core`             | Core engine exports |

## Runtime classes

```ts
import { cn, recipe, type ClassProp, type VariantProps } from "teacss";

cn("p:4 d:flex", "p:8"); // "d:flex p:8"

const badge = recipe({
  defaults: "d:inline-flex p:2",
  variants: {
    tone: { accent: "bg-color:blue-500 text-color:white" },
  },
});

type BadgeProps = VariantProps<typeof badge> & ClassProp;
```

`cn` understands Standard conflicts and merges all `icon:value` declarations
by prefix without validating values. `recipe` uses string or named-element
`defaults` for base styles, `variants` for conditional styles, and
`defaultVariants` for initial selections. It supports compounds and extension
within the same loaded classes module.
The runtime functions are direct re-exports from `@teacss/classes`; both entry
points share identity. The runtime types are `ClassDict`, `ClassValue`, `Merger`,
`ClassProp`, `RecipeIntrospection`, `Reciper`, and `VariantProps`.

Custom merger hooks, injected recipe mergers, and preset-only merge entries are
not supported. See the [migration guide](../../docs/guides/upgrading-classes-fixed-engine.md)
when upgrading an integration that used them.

Standard constant tables are re-exported from the root; there is no
`teacss/constants` subpath.

Pre-1.0. Syntax, configuration, and APIs may change before the stable release.

[MIT](LICENSE)
