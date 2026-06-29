# @teacss/postcss

PostCSS integration for TeaCSS. It runs TeaCSS during the PostCSS pipeline and
injects generated CSS into the current stylesheet.

## Usage

```js
import { pluginTeacss } from "@teacss/postcss";

export default {
  plugins: [pluginTeacss()],
};
```

Control the injection point with:

```css
/* @teacss-placeholder */
```

Without the placeholder, generated CSS is appended after the input.

## Configuration

Configuration is resolved from the CSS entry:

```css
@preset "@teacss/preset-standard";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

Inline options may also be passed to `pluginTeacss(options)`.

CSS files support `@apply`, `@screen`, `theme(...)`, and `icon(...)` transforms.
