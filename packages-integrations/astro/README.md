# @teacss/astro

Astro integration for TeaCSS. It registers `@teacss/vite` and injects the
generated stylesheet into Astro pages.

```ts
import { defineConfig } from "astro/config";
import { pluginTeacss } from "@teacss/astro";

export default defineConfig({
  integrations: [pluginTeacss()],
});
```

Set `injectEntry: false` to import `virtual:teacss.css` yourself. A string
`injectEntry` fully replaces the default import and must be a complete module
statement. Use `injectExtra` to append statements while keeping the default:

```ts
pluginTeacss({
  injectExtra: ['import "./src/styles.css";'],
});
```

Use `@teacss/vite` directly for non-Astro Vite applications.

Pre-1.0. Install this adapter and the entry's preset packages as development dependencies.
