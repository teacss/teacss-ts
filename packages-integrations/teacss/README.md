# teacss

All-in-one public package for TeaCSS. It exposes the runtime `cn` merger from the
root entry and build integrations through subpath imports.

```sh
bun add -d teacss
```

## Entry Points

| Import | Purpose |
| --- | --- |
| `teacss` | Runtime `cn` merger, pre-bound to the standard vocabulary. |
| `teacss/core` | Core engine and types. |
| `teacss/preset-standard` | Standard preset and config helpers. |
| `teacss/preset-icons` | Icon preset. |
| `teacss/vite` | Vite plugin. |
| `teacss/postcss` | PostCSS plugin. |
| `teacss/astro` | Astro integration. |
| `teacss/rsbuild` | Rsbuild integration. |
| `teacss/bun` | Bun plugin. |

## Usage

```ts
import { cn } from "teacss";

cn("p:4 flex", props.className);
```

```ts
import { pluginTeacss } from "teacss/vite";

export default {
  plugins: [pluginTeacss()],
};
```

Configuration is resolved from the CSS entry (`index.css` or `src/index.css`)
using `@preset`, `@source`, `@custom`, and `@teacss`.
