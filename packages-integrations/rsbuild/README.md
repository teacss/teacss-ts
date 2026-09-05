# @teacss/rsbuild

Native Rsbuild integration for TeaCSS.

```ts
import { defineConfig } from "@rsbuild/core";
import { pluginTeacss } from "@teacss/rsbuild";

export default defineConfig({
  plugins: [pluginTeacss()],
});
```

```css
@preset "standard";
@source "./src/**/*.{ts,tsx}";
@teacss;
```

The plugin generates utilities, transforms TeaCSS directives, tracks positive
`@source` roots, and can optimize output with Lightning CSS. Stable source
roots let new matching files trigger rebuilds; negative patterns are not watch
roots. Explicit sources may include directories skipped by default discovery.

A custom entry `test` is combined with the directive transform matcher, so
entries such as `.pcss` still reach TeaCSS.

Advanced tooling may use the exported `generate`, `transformCss`, and
`optimize` helpers.

Pre-1.0. No PostCSS plugin is required beside this adapter.
