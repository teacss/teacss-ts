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
@preset "shortcuts";
@preset "icons";
```

Shortcuts includes `prose`, `prose-hans` and `prose-hant` for long-form content;
the separate Articles preset is retired. Shortcuts does not enable Standard. All preset factories are available from
subpaths:

| Import                    | Export              |
| ------------------------- | ------------------- |
| `teacss/preset-standard`  | `presetStandard`    |
| `teacss/preset-shortcuts` | `presetShortcuts`   |
| `teacss/preset-icons`     | `presetIcons`       |
| `teacss/core`             | Core engine exports |

## Runtime classes

```ts
import { cn, recipe, type ClassProp, type VariantProps } from "teacss";

cn("p:4 d:flex", "p:8"); // "d:flex p:8"

const badge = recipe({
  className: "d:inline-flex p:2",
  variants: {
    tone: { accent: "bg-color:blue-500 text-color:white" },
  },
});

type BadgeProps = VariantProps<typeof badge> & ClassProp;
```

`cn` understands Standard and canonical icon conflicts but does not validate
values. `recipe` supports string or named-element `className` definitions,
variants, compounds, and exact-reciper extension. Import low-level factories
such as `createMerger` and `createReciper` from `@teacss/classes`.

Standard constant tables are re-exported from the root; there is no
`teacss/constants` subpath.

Pre-1.0. Syntax, configuration, and APIs may change before the stable release.

[MIT](LICENSE)
