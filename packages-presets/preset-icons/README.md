# @teacss/preset-icons

Pure-CSS icon utilities for TeaCSS, backed by Iconify collections. Icons render
through CSS masks or backgrounds and require no runtime script.

## Usage

```css
@preset "@teacss/preset-standard";
@preset "@teacss/preset-icons";
@teacss;
```

```html
<span class="i:carbon-sun"></span>
```

Install the icon collections you use, for example `@iconify-json/carbon`.

## Programmatic Setup

```ts
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { presetIcons } from "@teacss/preset-icons";

const generator = await createGenerator({
  presets: [presetStandard(), presetIcons({ scale: 1.2 })],
});
```
