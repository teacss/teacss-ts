# @teacss/rsbuild

Rsbuild integration for TeaCSS — generate utilities and optimize with **lightningcss**. No PostCSS in the chain.

The TeaCSS engine emits CSS directly (no PostCSS dependency), so this plugin drives it end to end: scan content → `@teacss/core` generates the utilities used → lightningcss minifies and adds vendor prefixes via `targets`.

## Usage

```ts
// rsbuild.config.ts
import { defineConfig } from "@rsbuild/core";
import { pluginTeacss } from "@teacss/rsbuild";

export default defineConfig({
  plugins: [pluginTeacss({ cwd: import.meta.dirname })],
});
```

Put the directives in the CSS entry the app imports (config lives here — there is no `teacss.config.ts`):

```css
/* index.css */
@preset "@teacss/preset-standard";
@source "./src/**/*.{ts,tsx}";
@teacss;
```

The plugin replaces `@teacss` with the generated, optimized utilities.

## API

- `pluginTeacss(options)` → an Rsbuild plugin.
- `generate(options)` → `{ css, utilities, files }` — raw layered CSS (preflight vars + utilities) plus the scanned file paths. Useful programmatically / in tests.
- `transformCss(code, options?, id?)` → `string` — inline `@apply` (+ `@screen`/`theme()`/`icon()`) in a CSS string; fast-bails to a byte-identical string when none are present. The programmatic form of the plugin's per-`.css` pass.
- `optimize(css, { minify, targets, browserslist })` → `{ css, skipped }` — lightningcss minify + prefixing; `skipped` counts malformed rules dropped by `errorRecovery`.
- `resolveMinify(minify, isProd)` → `boolean` — Rsbuild's `output.minify` config resolved against the build mode.

### Options

| option | default | meaning |
| --- | --- | --- |
| `cwd` | `process.cwd()` | root to scan + resolve config from |
| `configPath` | — | path to the CSS entry, or a dir to discover it from (ignored if `config` given) |
| `config` | — | inline config, skips file loading |
| `contents` | — | inline source strings, skips the filesystem scan |
| `optimize` | prod: on, dev: off | `boolean` \| `{ minify }` — run lightningcss (minify + prefix) |
| `targets` | from browserslist | lightningcss `targets` override for vendor prefixing |
| `test` | `/index\.css$/` | which CSS entry carries `@teacss` |
| `apply` | enabled, all `.css` | inline `@apply` in `.css`; `false` disables, `{ test }` narrows the scope |

## Behavior

- **dev vs prod** — optimization (minify + prefix) runs in production and is skipped in development for fast rebuilds; minification follows Rsbuild's `output.minify` config. Override with `optimize`.
- **prefixing** — vendor prefixes target the environment's browserslist (override with `targets`).
- **watch** — scanned files are registered as build dependencies, so editing content re-runs generation in watch/dev mode.
- **`@apply` in `.css`** — `@apply <tokens>;` (plus `@screen` / `theme()` / `icon()`) is inlined in every `.css` file: the tokens' declarations replace the directive, and conditioned tokens (`@apply p:4@hover`) become host-scoped rules. The transformer fast-bails on files without these, so scanning every `.css` is cheap. An unresolved token throws (set `throwOnMissing: false` via the directives options to strip instead). Disable or narrow with `apply`. The CSS entry must be present so its theme `var(--…)` are defined.

Generation runs once per CSS-entry transform.
