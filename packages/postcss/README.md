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
import teacss from "@teacss/postcss";

export default {
  plugins: [teacss()],
};
```

## Placeholder Injection

Use this placeholder in your CSS to control where generated TeaCSS utilities are injected:

```css
/* @teacss-placeholder */
```

Without a placeholder, generated CSS is appended after the input CSS.

## Configuration

TeaCSS configuration should live in the project config file, such as `teacss.config.ts`.

```ts
import { defineConfig, presetStandard } from "@teacss/preset-standard";

export default defineConfig({
  presets: [presetStandard()],
  content: { filesystem: ["./src/**/*.{ts,tsx,html}"] },
});
```

## Package Boundary

`@teacss/postcss` owns PostCSS integration and CSS placeholder behavior. Token parsing, condition resolution, rule matching, and CSS generation belong to `@teacss/core` and configured presets.

Keep this README aligned with root `README.md`, `docs/knowledge/usage.md`, `skills/llms.md`, and `skills/teacss/SKILL.md` when PostCSS-facing behavior changes.

## License

MIT © Billgo.
