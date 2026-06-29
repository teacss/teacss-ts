# @teacss/astro

Astro integration for TeaCSS. It registers the Vite plugin and injects the
virtual TeaCSS stylesheet into Astro pages.

## Usage

```ts
import { defineConfig } from "astro/config";
import { pluginTeacss } from "@teacss/astro";

export default defineConfig({
  integrations: [pluginTeacss()],
});
```

Use `injectEntry: false` if you want to import `virtual:teacss.css` yourself.
Use `injectExtra` for additional per-page imports.
