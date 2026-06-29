# teacss

**The all-in-one public package for TeaCSS.**

The root entry exports the runtime `cn` merger. Build integrations and presets
are available through subpath imports such as `teacss/vite`,
`teacss/rsbuild`, and `teacss/preset-standard`.

## Usage

```sh
bun add teacss
```

```ts
import { cn } from "teacss";
import { pluginTeacss } from "teacss/vite";

cn("p:4 flex", props.className);

export default {
  plugins: [pluginTeacss()],
};
```

Configuration is resolved from `index.css` or `src/index.css` with `@preset`,
`@source`, `@custom`, and `@teacss`.

## Status

Pre-1.0. Prefer this package for app-level installs.
