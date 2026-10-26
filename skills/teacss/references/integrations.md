# Build Integrations

Install these adapters and the entry's presets as dev dependencies; runtime `@teacss/classes`
is an application dependency. Install every `@teacss/*` package with `@ts`. Use npm, pnpm, Yarn, or Bun.
All use the same [CSS entry](setup.md#css-entry).

| Build system | Development packages | Load generated CSS |
| --- | --- | --- |
| [Vite](setup.md#vite) | `@teacss/vite vite` | Import `virtual:teacss.css` |
| CLI | `@teacss/cli` (`teacss-cli`) | Link the output file |

## Engine

These packages run only the TypeScript engine; there is no `engine` option and
no `TEACSS_ENGINE`. They publish as `0.10.0-ts.N` under the `ts` tag. teacss-rs
publishes the Rust builds of the adapter names, the `teacss` command and the VS
Code extension as plain versions on `latest`.

## Authored easing and Lightning CSS

Vite preserves calculated Bézier x ranges before owned Lightning CSS
optimization paths, without changing literal coordinates or y overshoot. This
also covers CSS Modules and custom generated preflights. Vite's PostCSS path
guards the resulting CSS after user PostCSS plugins run. Source maps retain
authored positions.

Vite's native `css.transformer: "lightningcss"` also preserves calculated easing
in imported `.css` files and compiled Sass and Less, including entry files,
nested imports and CSS Module compositions. Preprocessor interpolation and custom
functions are covered through their compiled CSS. User hooks run once; import
conditions, asset URLs, source maps, compiler options and configured Lightning
CSS visitors are retained. No configuration or transformer change is needed.
Valid calculations remain valid syntax regardless of browser support.
External optimizers after the CLI need their own correction.

`@teacss/vite` sets `css.transformer` and `build.cssMinify` to Lightning CSS
for production builds. Since 0.9.1 the dev server keeps Vite's PostCSS
pipeline, so dev output skips Lightning CSS lowering and prefixing while
calculated easing stays repaired. `lightningcss: true` or an options object
(`targets`, `drafts`) applies Lightning CSS to the dev server too;
`lightningcss: false` keeps PostCSS and esbuild everywhere; your own
`css.transformer` or `build.cssMinify` always wins.

## CLI

`@teacss/cli@ts` provides the `teacss-cli` command and the `build` API
(`import { build } from "@teacss/cli"`):

```sh
npx teacss-cli "src/**/*.{js,jsx,ts,tsx,html}" -o tea.css --watch
```

Include the generated CSS file in the application. Without a CSS entry, pass
`--preset standard`; `--check` prints the resolved project without writing CSS.

### Source declarations during watch

`@shortcut` and `@safelist` declarations in `@source`-matched CSS update live.
The CLI and Vite development and build watch pick up files
and source roots that are created, changed, removed or recreated, including
external absolute paths and symlinked files or directories; a 500 ms check
catches changes the native watcher misses. Exclusions still apply, and utility extraction
still follows the CLI entry patterns and Vite's loaded-module filter. A failed
or partial read keeps the last accepted configuration until a complete
replacement loads.
