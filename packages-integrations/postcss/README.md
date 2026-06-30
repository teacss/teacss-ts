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
@custom { --color-brand-500: #7c3aed; }
@teacss;
```

Use `/* @teacss-placeholder */` when you need a fixed injection point.
Use `@custom {}` to define theme values in the CSS entry; PostCSS resolves
`theme("...")` in declaration values but does not provide an `@theme` at-rule.

## Status

Pre-1.0. Use the all-in-one `teacss/postcss` subpath for most apps.
