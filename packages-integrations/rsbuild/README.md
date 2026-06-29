# @teacss/rsbuild

Rsbuild integration for TeaCSS. It replaces `@teacss` in the configured CSS
entry with generated utilities and can optimize output with `lightningcss`.

## Usage

```ts
import { defineConfig } from "@rsbuild/core";
import { pluginTeacss } from "@teacss/rsbuild";

export default defineConfig({
  plugins: [pluginTeacss()],
});
```

```css
@preset "@teacss/preset-standard";
@source "./src/**/*.{ts,tsx}";
@teacss;
```

## API

| Export | Purpose |
| --- | --- |
| `pluginTeacss(options)` | Rsbuild plugin. |
| `generate(options)` | Generate raw CSS and return matched files. |
| `transformCss(code, options, id)` | Inline `@apply`, `@screen`, `theme(...)`, and `icon(...)`. |
| `optimize(css, options)` | Run `lightningcss` minification and prefixing. |
| `resolveMinify(minify, isProd)` | Resolve Rsbuild minify settings. |

## Options

| Option | Default | Purpose |
| --- | --- | --- |
| `cwd` | `process.cwd()` | Root for config resolution and scanning. |
| `configPath` | none | CSS entry path or directory to discover from. |
| `config` | none | Inline TeaCSS config. |
| `contents` | none | Inline source strings instead of filesystem scanning. |
| `optimize` | production only | Run `lightningcss`. |
| `targets` | browserslist | Prefixing target override. |
| `test` | `/index\.css$/` | CSS entry matcher. |
| `apply` | enabled | Control `@apply` transforms in CSS files. |

Generation runs once per CSS-entry transform.
