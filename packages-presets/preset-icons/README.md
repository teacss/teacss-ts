# @teacss/preset-icons

Pure-CSS icon utilities for TeaCSS, powered by [Iconify](https://iconify.design)
collections. Renders an icon as a single class (mask/background), no runtime.

Register it in your CSS entry alongside the standard preset:

```css
@preset "@teacss/preset-standard";
@preset "@teacss/preset-icons";
```

```html
<span class="i:carbon-sun"></span>
```

Pass options (scale, custom collections) when composing presets programmatically:

```ts
import { presetStandard } from "@teacss/preset-standard";
import { presetIcons } from "@teacss/preset-icons";

createGenerator({ presets: [presetStandard(), presetIcons({ scale: 1.2 })] });
```

Install the icon sets you use (e.g. `@iconify-json/carbon`) so the collections
can be resolved at build time.
