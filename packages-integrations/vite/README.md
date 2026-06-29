# @teacss/vite

Vite plugin for TeaCSS. It scans transformed modules, generates utilities, and
serves them through `virtual:teacss.css`.

## Usage

```ts
import { defineConfig } from "vite";
import { pluginTeacss } from "@teacss/vite";

export default defineConfig({
  plugins: [pluginTeacss()],
});
```

Import the virtual stylesheet once:

```ts
import "virtual:teacss.css";
```

## Configuration

Configuration comes from the CSS entry (`index.css` or `src/index.css`):

```css
@preset "@teacss/preset-standard";
@source "./src/**/*.{ts,tsx}";
@teacss;
```

Inline options may also be passed to `pluginTeacss(options)`.

## Scanning

In development, the plugin scans files Vite transforms where class strings
normally appear: `.tsx`, `.jsx`, `.vue`, `.svelte`, `.astro`, `.html`, `.md`,
`.mdx`, `.php`, `.phtml`, `.marko`, and `.elm`. Plain `.ts` and `.js` files are
not scanned by default.

Extend the dev pipeline when needed:

```ts
pluginTeacss({
  content: { pipeline: { include: [/\.ts($|\?)/] } },
});
```

## CSS Handling

- `@apply`, `@screen`, `theme(...)`, and `icon(...)` are transformed in CSS files.
- `lightningcss` is used by default for CSS transform and minification unless
  disabled with `lightningcss: false`.
- `:css:` compile-class support is provided by `preset-standard` in Vite and CLI
  pipelines.
