# Build Integrations

Install these adapters and the entry's presets as dev dependencies; runtime `@teacss/classes`
is an application dependency. Use npm, pnpm, Yarn, or Bun.
All use the same [CSS entry](setup.md#css-entry).

| Build system | Development packages | Load generated CSS |
| --- | --- | --- |
| [Vite](setup.md#vite) | `@teacss/vite vite` | Import `virtual:teacss.css` |
| Astro | `@teacss/astro astro vite` | Injected by default |
| Rsbuild | `@teacss/rsbuild @rsbuild/core` | Import the CSS entry |
| Bun Build | `@teacss/bun` (requires Bun runtime) | Import `virtual:teacss.css` |
| PostCSS | `@teacss/postcss postcss` | Include the processed CSS entry |
| Next.js | `@teacss/postcss postcss` | Import the CSS entry in the root layout |
| CLI | `@teacss/cli` | Link `-o` output |

## Engine

Since 0.9.2 generation runs on the Rust engine from `@teacss/engine`, which the
adapters install, and emits the same CSS as the TypeScript engine. A
platform without a native package, or a configuration only TypeScript can run
(a custom JavaScript rule, a `configResolved` hook), falls back to TypeScript
and prints `[teacss] engine: falling back to the TypeScript engine (<reason> at
<location>)` once. The fallback is not an error.

Set `engine` to `"ts"`, `"rust"` (requires the native engine) or `"auto"` (the
default), for example `pluginTeacss({ engine: "ts" })`. An explicit `"ts"` in
the configuration or plugin defaults always wins; otherwise the configuration
beats an integration's default. `TEACSS_ENGINE=ts|rust|auto` overrides
everything except an explicit `"ts"`.

## Authored easing and Lightning CSS

Vite/Astro and Rsbuild preserve calculated Bézier x ranges before owned
Lightning CSS optimization paths, without changing literal coordinates or y
overshoot. This also covers CSS Modules and custom generated preflights.
Vite's PostCSS path guards the resulting CSS after user PostCSS plugins run;
Rsbuild guards imported CSS and PostCSS output before its native CSS loader
and minifier. Source maps retain authored positions.

Vite's native `css.transformer: "lightningcss"` also preserves calculated easing
in imported `.css` files and compiled Sass and Less, including entry files,
nested imports and CSS Module compositions. Preprocessor interpolation and custom
functions are covered through their compiled CSS. User hooks run once; import
conditions, asset URLs, source maps, compiler options and configured Lightning
CSS visitors are retained. No configuration or transformer change is needed.
Valid calculations remain valid syntax regardless of browser support.
External optimizers after the CLI or PostCSS adapter need their own correction.

`@teacss/vite` sets `css.transformer` and `build.cssMinify` to Lightning CSS
for production builds. Since 0.9.1 the dev server keeps Vite's PostCSS
pipeline, so dev output skips Lightning CSS lowering and prefixing while
calculated easing stays repaired. `lightningcss: true` or an options object
(`targets`, `drafts`) applies Lightning CSS to the dev server too;
`lightningcss: false` keeps PostCSS and esbuild everywhere; your own
`css.transformer` or `build.cssMinify` always wins.

## Astro

```ts
import { defineConfig } from "astro/config";
import { pluginTeacss } from "@teacss/astro";

export default defineConfig({
  integrations: [pluginTeacss()],
});
```

`injectEntry: false` requires manually importing `virtual:teacss.css`.
A string replaces the default statement and must retain that import;
`injectExtra` adds modules.

## Rsbuild

```ts
import { defineConfig } from "@rsbuild/core";
import { pluginTeacss } from "@teacss/rsbuild";

export default defineConfig({
  plugins: [pluginTeacss()],
});
```

For an entry at `src/index.css`, import it from `src/index.tsx` so Rsbuild
replaces its `@teacss;` marker:

```ts
import "./index.css";
```

Rsbuild preserves native `:dir()`; custom CSS processing must not rewrite it to `:lang()`.

Positive `@source` roots trigger rebuilds, including those from local CSS imports.
Entries without sources use default discovery. `pluginTeacss({ contents: [...] })`
replaces scanning; `contents: []` scans nothing. Imported configuration also
supplies `@apply`.

## Bun Build

```ts
import { pluginTeacss } from "@teacss/bun";

await Bun.build({
  entrypoints: ["./src/index.ts"],
  outdir: "./dist",
  plugins: [pluginTeacss()],
});
```

Import `virtual:teacss.css` from the application entry. Bun Build does not run
source transformers such as [`:css:`](syntax.md#compile-class-transformer).

To watch both the CSS entry and source graph:

```ts
import { watchTeacssBuild } from "@teacss/bun";

const session = await watchTeacssBuild(
  {
    entrypoints: ["./src/index.ts"],
    outdir: "./dist",
  },
  {
    configOrPath: "./index.css",
    onBuild: (result) => console.log(result.outputs),
    onError: (error) => console.error(error),
  },
);

// Call during application shutdown:
await session.dispose();
```

The session exposes the latest successful `result`/`version` and background
`error`. `dispose()` stops watching and waits for active work.

## PostCSS

```js
import { pluginTeacss } from "@teacss/postcss";

export default {
  plugins: [pluginTeacss()],
};
```

Include the processed CSS entry in the application stylesheet pipeline.
Utilities replace `@teacss;`; positive `@source` globs produce dependency
messages for runners that support them.

All stylesheets, including `@apply`/`theme()`/`@screen`-only files, share one entry
per plugin instance. [Discovery](setup.md#entry-discovery) starts at plugin `cwd`,
not stylesheet directories or ancestors. Outside the project root, set `cwd`
or `configOrPath` explicitly.

## Next.js

Next.js serializes PostCSS configuration for build workers. Reference the plugin
by package name:

```js
// postcss.config.mjs
export default {
  plugins: {
    "@teacss/postcss": {},
  },
};
```

Import the CSS entry once from the root layout; no `virtual:teacss.css`.
The default and named `pluginTeacss` exports are identical.

## CLI

`@teacss/cli` provides the `teacss-cli` command and the programmatic `build` API:

```ts
import { build } from "@teacss/cli";
```

Run it with the package manager's local-binary command:

```sh
npx teacss-cli "src/**/*.{js,jsx,ts,tsx,html}" -o tea.css --watch
```

Import, link, or otherwise include the generated `tea.css` in the application.

- Without a CSS entry, select presets explicitly, such as `--preset standard`.
- `--check` prints the resolved entry, presets, sources, rule count, and shortcut
  count without generating CSS.
- `--rewrite` writes source-transformer results (such as `:css:`) back to files.
  An empty result contributes no original utility tokens and can empty that file.

### Source declarations during watch

`@shortcut` and `@safelist` declarations in `@source`-matched CSS update live.
The CLI, Vite development and build watch, and `watchTeacssBuild` pick up files
and source roots that are created, changed, removed or recreated, including
external absolute paths and symlinked files or directories; a 500 ms check
catches changes the native watcher misses. A reused PostCSS processor sees the
same changes on its next run. Exclusions still apply, and utility extraction
still follows the CLI entry patterns and Vite's loaded-module filter. A failed
or partial read keeps the last accepted configuration until a complete
replacement loads.
