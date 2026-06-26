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
- `generate(options)` → `{ css, utilities, files }` — raw layered CSS (preflight vars + utilities) plus the scanned file paths. Useful programmatically / in tests.
- `optimize(css, { minify, targets, browserslist })` → `{ css, skipped }` — lightningcss minify + prefixing; `skipped` counts malformed rules dropped by `errorRecovery`.
- `resolveMinify(minify, isProd)` → `boolean` — Rsbuild's `output.minify` config resolved against the build mode.

### Options

| option | default | meaning |
| --- | --- | --- |
| `cwd` | `process.cwd()` | root to scan + resolve config from |
| `configPath` | — | path to a teacss config file (ignored if `config` given) |
| `config` | — | inline config, skips file loading |
| `contents` | — | inline source strings, skips the filesystem scan |
| `optimize` | prod: on, dev: off | `boolean` \| `{ minify }` — run lightningcss (minify + prefix) |
| `targets` | from browserslist | lightningcss `targets` override for vendor prefixing |
| `test` | `/index\.css$/` | which CSS entry carries `@teacss` |

## Behavior

- **dev vs prod** — optimization (minify + prefix) runs in production and is skipped in development for fast rebuilds; minification follows Rsbuild's `output.minify` config. Override with `optimize`.
- **prefixing** — vendor prefixes target the environment's browserslist (override with `targets`).
- **watch** — scanned files are registered as build dependencies, so editing content re-runs generation in watch/dev mode.

Generation runs once per CSS-entry transform.
