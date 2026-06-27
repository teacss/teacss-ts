# @teacss/astro

Astro integration for TeaCSS.

```ts
// astro.config.ts
import { defineConfig } from "astro/config";
import { pluginTeacss } from "@teacss/astro";

export default defineConfig({
  integrations: [pluginTeacss()],
});
```

It registers the [`@teacss/vite`](../vite) plugin and injects
`import "virtual:teacss.css"` into every page, so TeaCSS utilities used in your
`.astro` files are generated automatically. Pass `injectEntry: false` to manage
the import yourself, or `injectExtra` for additional per-page imports.
