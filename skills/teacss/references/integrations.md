# Build Integrations

Install `teacss` and the packages below as development dependencies, using
npm, pnpm, Yarn, or Bun. Install `@teacss/classes` as an application dependency
only when using runtime class helpers. All adapters use the
same [CSS entry and discovery rules](setup.md#css-entry).

| Build system | Development packages | Load generated CSS |
| --- | --- | --- |
| [Vite](setup.md#vite) | `@teacss/vite vite` | Import `virtual:teacss.css` |
| Astro | `@teacss/astro astro vite` | Injected by default |
| Rsbuild | `@teacss/rsbuild @rsbuild/core` | Import the CSS entry |
| Bun Build | `@teacss/bun` (requires Bun runtime) | Import `virtual:teacss.css` |
| PostCSS | `@teacss/postcss postcss` | Include the processed CSS entry |
| Next.js | `@teacss/postcss postcss` | Import the CSS entry in the root layout |

## Astro

```ts
import { defineConfig } from "astro/config";
import { teacss } from "@teacss/astro";

export default defineConfig({
  integrations: [teacss()],
});
```

`injectEntry: false` disables automatic injection; import `virtual:teacss.css`
manually if needed. A string `injectEntry` replaces the default module statement,
so it must include that import. `injectExtra` adds modules without replacing it.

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

The session exposes the latest successful `result`, background `error`, and
successful-build `version`. Keep it while watching; `dispose()` stops that
session and waits for active work.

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

All stylesheets, including those using only `@apply`, `theme()`, or `@screen`,
share one discovered entry per plugin instance. [Discovery](setup.md#entry-discovery)
starts at the plugin's `cwd`, never at each stylesheet or an ancestor directory.
Set `cwd` or `configOrPath` explicitly when the runner starts outside the project
root.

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

Import the CSS entry once from the root layout. It carries the generated
utilities; `virtual:teacss.css` is not used in this pipeline. The package default
export and named `pluginTeacss` export are the same plugin.

## CLI

Install `teacss` as a development dependency, then use its CLI through the
matching local binary runner. The independent `@teacss/cli` package remains
available, and both `teacss/cli` and `@teacss/cli` expose `build` for
programmatic use:

```ts
import { build } from "teacss/cli";
```

| Package manager | Run command prefix |
| --- | --- |
| npm | `npx teacss` |
| pnpm | `pnpm exec teacss` |
| Yarn | `yarn teacss` |
| Bun | `bun run teacss` |

```sh
npx teacss "src/**/*.{ts,tsx,html}" -o tea.css --watch
```

Import, link, or otherwise include the generated `tea.css` in the application.

- Without a CSS entry, select presets explicitly, such as `--preset standard`.
- `--check` prints the resolved entry, presets, sources, rule count, and shortcut
  count without generating CSS.
- `--rewrite` writes source-transformer results (such as `:css:`) back to files.
  An empty result contributes no original utility tokens and can empty that file.
