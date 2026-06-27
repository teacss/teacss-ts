# @teacss/postcss

PostCSS integration for TeaCSS.

`@teacss/postcss` runs TeaCSS during a PostCSS pipeline, injects generated utilities, and lets a CSS file control the injection location with a placeholder comment.

## Installation

```bash
npm i -D @teacss/postcss postcss
# or
bun add -d @teacss/postcss postcss
```

## Usage

```js
import { pluginTeacss } from "@teacss/postcss";

export default {
  plugins: [pluginTeacss()],
};
```

## Placeholder Injection

Use this placeholder in your CSS to control where generated TeaCSS utilities are injected:

```css
/* @teacss-placeholder */
```

Without a placeholder, generated CSS is appended after the input CSS.

## Configuration

Configuration comes from the **CSS entry** (`index.css` with `@preset` / `@source` / `@custom` / `@teacss`), resolved via `@teacss/config` — there is no `teacss.config.*` file:

```css
@preset "@teacss/preset-standard";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

You can also pass inline options to `pluginTeacss(options)` in your PostCSS config.

## Package Boundary

`@teacss/postcss` owns PostCSS integration and CSS placeholder behavior. Token parsing, condition resolution, rule matching, and CSS generation belong to `@teacss/core` and the configured presets.

## License

MIT © Billgo.
