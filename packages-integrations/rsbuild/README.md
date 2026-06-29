# @teacss/rsbuild

**Rsbuild integration for TeaCSS.**

The plugin replaces `@teacss` in the configured CSS entry with generated
utilities and can optimize the result with `lightningcss`.

## Usage

```ts
import { defineConfig } from "@rsbuild/core";
import { pluginTeacss } from "@teacss/rsbuild";

export default defineConfig({
  plugins: [pluginTeacss()],
});
```

```css
@preset "@teacss/preset-standard";
@source "./src/**/*.{ts,tsx}";
@teacss;
```

Low-level helpers such as `generate`, `transformCss`, and `optimize` are
exported for integration tests and advanced tooling.

## Status

Pre-1.0. Use the all-in-one `teacss/rsbuild` subpath for most apps.
