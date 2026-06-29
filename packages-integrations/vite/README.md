# @teacss/vite

**Vite plugin for TeaCSS.**

The plugin scans Vite modules, generates utilities, transforms TeaCSS CSS
directives, and serves the generated stylesheet as `virtual:teacss.css`.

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
@preset "@teacss/preset-standard";
@source "./src/**/*.{ts,tsx}";
@teacss;
```

## Status

Pre-1.0. Use the all-in-one `teacss/vite` subpath for most apps.
