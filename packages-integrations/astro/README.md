# @teacss/astro

**Astro integration for TeaCSS.**

## Purpose

The integration registers the TeaCSS Vite plugin and injects the generated
stylesheet into Astro pages.

Use this package when an Astro application should configure TeaCSS through
Astro's `integrations` array. It owns the Astro lifecycle and page injection
around `@teacss/vite`; non-Astro Vite applications should use the Vite
integration directly.

## Usage

```ts
import { defineConfig } from "astro/config";
import { pluginTeacss } from "teacss/astro";

export default defineConfig({
  integrations: [pluginTeacss()],
});
```

Use `injectEntry: false` when you want to import `virtual:teacss.css` yourself.
A string value fully replaces that default import, so it must import
`virtual:teacss.css` itself when the generated stylesheet is still needed.
Use `injectExtra` to keep the default and add other module statements:

```ts
pluginTeacss({
  injectExtra: ['import "./src/styles.css";', 'import "./src/fonts.css";'],
});
```

All string values are complete module statements, not bare paths.

## Status

Pre-1.0. Install `@teacss/astro` beside `teacss`, then use the stable
`teacss/astro` facade subpath in applications. Integration authors may import
`@teacss/astro` directly when they intentionally do not use the facade.
