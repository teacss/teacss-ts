# @teacss/bun

Bun build plugin for TeaCSS. It emits the generated stylesheet through
`virtual:teacss.css` and transforms TeaCSS CSS directives.

## Usage

```ts
import { pluginTeacss } from "@teacss/bun";

await Bun.build({
  entrypoints: ["./src/index.ts"],
  outdir: "./dist",
  plugins: [pluginTeacss()],
});
```

Import the stylesheet once:

```ts
import "virtual:teacss.css";
```

## Configuration

Configuration is resolved from the CSS entry:

```css
@preset "@teacss/preset-standard";
@source "./src/**/*.{ts,tsx}";
@teacss;
```

Inline config is also supported:

```ts
import { presetStandard } from "@teacss/preset-standard";

pluginTeacss({ presets: [presetStandard()] });
```

CSS files support `@apply`, `@screen`, `theme(...)`, and `icon(...)`. Source
transformers such as `:css:` compile-class are not run in this integration.
