# @teacss/astro

**Astro integration for TeaCSS.**

The integration registers the TeaCSS Vite plugin and injects the generated
stylesheet into Astro pages.

## Usage

```ts
import { defineConfig } from "astro/config";
import { pluginTeacss } from "@teacss/astro";

export default defineConfig({
  integrations: [pluginTeacss()],
});
```

Use `injectEntry: false` when you want to import `virtual:teacss.css` yourself.

## Status

Pre-1.0. Use the all-in-one `teacss/astro` subpath for most apps.
