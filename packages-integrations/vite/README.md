# @teacss/vite

**Vite plugin for TeaCSS.**

The plugin scans Vite modules, generates utilities, transforms TeaCSS CSS
directives, and serves the generated stylesheet as `virtual:teacss.css`.
Production builds collect every transformed module before finalizing the
stylesheet, run generated rules through the configured Vite CSS transform and
minifier, and derive hashed asset names from the final CSS. Dependent JavaScript
chunks include the final CSS digest, so late stylesheet-reference changes also
invalidate their hashes. Fixed asset names remain fixed. Generated utility CSS
currently has no build sourcemap.

## Usage

```ts
import { defineConfig } from "vite";
import { pluginTeacss } from "@teacss/vite";

export default defineConfig({
  plugins: [pluginTeacss()],
});
```

```ts
import "virtual:teacss.css";
```

Configure TeaCSS in `index.css` or `src/index.css`:

```css
@preset "standard";
@source "./src/**/*.{ts,tsx}";
@teacss;
```

## Status

Pre-1.0. Use the all-in-one `teacss/vite` subpath for most apps.
