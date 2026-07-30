# @teacss/vite

**Vite plugin for TeaCSS.**

## Purpose

The plugin scans Vite modules, generates utilities, transforms TeaCSS CSS
directives, and serves the generated stylesheet as `virtual:teacss.css`.

Use this package when Vite owns the application's module graph and development
or production build. It owns TeaCSS extraction, stylesheet HMR, and final CSS
asset generation inside Vite; Astro applications should use `@teacss/astro` for
Astro lifecycle and automatic page injection, while the optional
`@teacss/inspector` only observes this plugin's development context.

Production builds collect every transformed module before finalizing the
stylesheet, run generated rules through the configured Vite CSS transform and
minifier, and derive hashed asset names from the final CSS. Dependent JavaScript
chunks include the final CSS digest, so late stylesheet-reference changes also
invalidate their hashes. Fixed asset names remain fixed. Generated utility CSS
currently has no build sourcemap.

## Usage

```ts
import { defineConfig } from "vite";
import { pluginTeacss } from "teacss/vite";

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

Pre-1.0. Install `@teacss/vite` beside `teacss`, then use the stable
`teacss/vite` facade subpath in applications. Integration authors may import
`@teacss/vite` directly when they intentionally do not use the facade.
