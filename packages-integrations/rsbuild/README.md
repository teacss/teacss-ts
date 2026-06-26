# @teacss/rsbuild

Rsbuild integration for TeaCSS — generate utilities and optimize with **lightningcss**. No PostCSS in the chain.

The TeaCSS engine emits CSS directly (no PostCSS dependency), so this plugin drives it end to end: scan content → `@teacss/core` generates the utilities used → lightningcss minifies and adds vendor prefixes via `targets`.

## Usage

```ts
// rsbuild.config.ts
import { defineConfig } from "@rsbuild/core";
import { pluginTeacss } from "@teacss/rsbuild";

export default defineConfig({
  plugins: [pluginTeacss({ cwd: import.meta.dirname, configPath: "./teacss.config.ts" })],
});
```

Put the directive in a CSS entry that the app imports:

```css
/* index.css */
@teacss;
```

The plugin replaces `@teacss` with the generated, optimized utilities.

## API

- `pluginTeacss(options)` → an Rsbuild plugin.
- `generate(options)` → `{ css, utilities }` — raw layered CSS (preflight vars + utilities). Useful programmatically / in tests.
- `optimize(css, { minify, targets })` → `{ css, skipped }` — lightningcss minify + prefixing; `skipped` counts malformed rules dropped by `errorRecovery`.

### Options

| option | default | meaning |
| --- | --- | --- |
| `cwd` | `process.cwd()` | root to scan + resolve config from |
| `configPath` | — | path to a teacss config file (ignored if `config` given) |
| `config` | — | inline config, skips file loading |
| `contents` | — | inline source strings, skips the filesystem scan |
| `targets` | last-few-years | lightningcss `targets` controlling vendor prefixing |
| `minify` | `true` | minify the output |
| `test` | `/index\.css$/` | which CSS entry carries `@teacss` |

## Scope

Generates once per CSS-entry transform — correct for `build`. Live dev HMR on newly-typed classes needs a content watcher (not yet implemented); use `@teacss/postcss` if you need that today.
