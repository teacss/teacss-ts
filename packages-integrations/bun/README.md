# @teacss/bun

**Bun build plugin for TeaCSS.**

The plugin emits `virtual:teacss.css`, resolves CSS-entry configuration, and
transforms TeaCSS CSS directives.

## Usage

```ts
import { pluginTeacss } from "@teacss/bun";

await Bun.build({
  entrypoints: ["./src/index.ts"],
  outdir: "./dist",
  plugins: [pluginTeacss()],
});
```

```ts
import "virtual:teacss.css";
```

```css
@preset "@teacss/preset-standard";
@source "./src/**/*.{ts,tsx}";
@teacss;
```

## Status

Pre-1.0. Source transformers such as `:css:` compile-class are not run here.
