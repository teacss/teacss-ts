# TeaCSS

The development tool package for TeaCSS.

It provides the `teacss` command, the `teacss/cli` programmatic API, and
Standard constant tables at the root. Core and preset factories remain
available through explicit subpaths. Runtime class helpers live in
`@teacss/classes`.

## Install

Install `teacss` as a development dependency with the adapter and host for the
project's build tool:

| Build tool     | Development packages            |
| -------------- | ------------------------------- |
| Vite           | `@teacss/vite vite`             |
| Astro          | `@teacss/astro astro vite`      |
| Rsbuild        | `@teacss/rsbuild @rsbuild/core` |
| PostCSS        | `@teacss/postcss postcss`       |
| Bun Build      | `@teacss/bun`                   |
| Standalone CLI | Included with `teacss`        |

For example, `npm install --save-dev teacss @teacss/vite vite` sets up Vite.
For standalone output, install only `teacss` and run its CLI:

```sh
npx teacss "src/**/*.{ts,tsx,html}" --preset standard -o tea.css
```

`--preset standard` enables utilities when the project has no CSS entry. Add
`--watch` to rebuild as source files change, and include `tea.css` in the page.

The independent `@teacss/cli` package remains available for direct installs.
Both `teacss/cli` and `@teacss/cli` expose the programmatic `build` API:

```ts
import { build } from "teacss/cli";
```

Example with Vite:

```ts
import { defineConfig } from "vite";
import { pluginTeacss } from "@teacss/vite";

export default defineConfig({ plugins: [pluginTeacss()] });
```

```css
@presets "standard,icons,official";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

```ts
import "virtual:teacss.css";
```

## Presets

Start with the recommended preset set. Remove any vocabulary the project does not
use:

```css
@presets "standard,icons,official";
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

Install `@teacss/classes` as an application dependency to compose class
strings at runtime:

```sh
npm install @teacss/classes
```

```ts
import { cn, recipe, type ClassProp, type VariantProps } from "@teacss/classes";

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
These functions and their `ClassDict`, `ClassValue`, `Merger`, `ClassProp`,
`RecipeIntrospection`, `Reciper`, and `VariantProps` types are exported only by
`@teacss/classes`. The `teacss` root no longer re-exports them.

Custom merger hooks, injected recipe mergers, and preset-only merge entries are
not supported. See the [migration guide](../../docs/guides/upgrading-to-0-6.md#2-classes-与-recipe)
when upgrading an integration that used them.

Standard constant tables are re-exported from the root; there is no
`teacss/constants` subpath.

Pre-1.0. Syntax, configuration, and APIs may change before the stable release.

[MIT](LICENSE)
