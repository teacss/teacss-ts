# @teacss/preset-icons

Pure-CSS icon utilities for TeaCSS, powered by [Iconify](https://iconify.design)
collections. Renders an icon as a single class (mask/background), no runtime.

```ts
// teacss.config.ts
import { defineConfig } from "@teacss/preset-standard";
import { presetIcons } from "@teacss/preset-icons";

export default defineConfig({
  presets: [presetIcons({ scale: 1.2 })],
});
```

```html
<span class="i:carbon-sun"></span>
```

Install the icon sets you use (e.g. `@iconify-json/carbon`) so the collections
can be resolved at build time.
