# @teacss/postcss

**PostCSS integration for TeaCSS.**

The plugin runs TeaCSS during the PostCSS pipeline, transforms TeaCSS CSS
directives, and injects generated utilities into the current stylesheet.

## Usage

```js
import { pluginTeacss } from "@teacss/postcss";

export default {
  plugins: [pluginTeacss()],
};
```

```css
@preset "@teacss/preset-standard";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

Use `/* @teacss-placeholder */` when you need a fixed injection point.

## Status

Pre-1.0. Use the all-in-one `teacss/postcss` subpath for most apps.
