# Build Integrations

Install `teacss`, the matching `@teacss/*` adapter, and its host tool as
separate dependencies. Then create the [CSS entry](setup.md#css-entry) and
import the adapter directly from its scoped package. Installing `teacss`
alone does not install the adapter or its host.

Install the package names below as development dependencies with npm, pnpm,
Yarn, or Bun. Bun Build itself requires the Bun runtime.

| Build system | Development packages | Adapter import |
| --- | --- | --- |
| Vite | `@teacss/vite vite` | `@teacss/vite` |
| Astro | `@teacss/astro astro vite` | `@teacss/astro` |
| Rsbuild | `@teacss/rsbuild @rsbuild/core` | `@teacss/rsbuild` |
| Bun Build | `@teacss/bun` | `@teacss/bun` |
| PostCSS | `@teacss/postcss postcss` | `@teacss/postcss` |
| Next.js | `@teacss/postcss postcss` | `@teacss/postcss` (string form) |

## Astro

```ts
import { defineConfig } from "astro/config";
import { teacss } from "@teacss/astro";

export default defineConfig({
  integrations: [teacss()],
});
```

Astro injects the generated stylesheet by default. Use `injectEntry: false`
only when importing `virtual:teacss.css` manually. A string `injectEntry`
replaces the default module statement; `injectExtra` adds modules while
keeping it.

## Rsbuild

```ts
import { defineConfig } from "@rsbuild/core";
import { pluginTeacss } from "@teacss/rsbuild";

export default defineConfig({
  plugins: [pluginTeacss()],
});
```

For example, place the CSS entry beside `src/index.tsx`:

```css
/* src/index.css */
@preset "standard";
@source "./**/*.{ts,tsx,html}";
@teacss;
```

Then import it so Rsbuild processes and replaces its `@teacss;` marker:

```ts
// src/index.tsx
import "./index.css";
```

Positive `@source` globs participate in rebuild tracking.
This includes `@source` declared in unconditional local CSS imports; its paths
remain relative to the imported file. A preset-only entry uses default source
discovery. For programmatic content, `pluginTeacss({ contents: [...] })`
replaces scanning even with entry-owned configuration; `contents: []` scans
no content. Imported configuration also supplies the entry's `@apply` rules.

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
source transformers such as the `:css:` compile-class transformer.

Use `watchTeacssBuild()` when a programmatic build must watch the CSS entry and
source graph:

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

// Keep the session for the lifetime of the watcher.
// During application shutdown:
await session.dispose();
```

The session exposes the latest successful `result`, background `error`, and
successful-build `version`. `dispose()` stops only that session and waits for
active work to finish.

## PostCSS

```js
import { pluginTeacss } from "@teacss/postcss";

export default {
  plugins: [pluginTeacss()],
};
```

Process and include the CSS entry in the application stylesheet pipeline. The
plugin resolves TeaCSS directives and injects utilities at `@teacss;`.
Positive `@source` globs resolve from the CSS entry directory and produce
dependency messages when the runner supports them.

Non-entry stylesheets that use `@apply`, `theme()`, or `@screen` resolve their
configuration from the same discovered entry, and discovery runs once per plugin
instance from the plugin's `cwd` — not from the stylesheet's own directory, and
never walking upward. That directory's `package.json` may name the entry with
`"teacss": { "entry": "./styles/app.css" }`; otherwise `index.css` and then
`src/index.css` are tried, and only a file containing a bare `@teacss;` counts.
Pass `configOrPath` to point elsewhere. Anywhere the PostCSS runner starts
outside the project root, set `cwd` or `configOrPath` explicitly.

## Next.js

Next.js runs PostCSS in build workers and serializes the configuration, so
reference the plugin by package name instead of importing it:

```js
// postcss.config.mjs
export default {
  plugins: {
    "@teacss/postcss": {},
  },
};
```

Put the CSS entry at `src/index.css`, import it once from the root layout,
and import `virtual:teacss.css` nowhere — the processed entry itself carries
the generated utilities. The string form calls the package's default export;
both the default and the named `pluginTeacss` are the same plugin.

## CLI

Install `@teacss/cli` as a development dependency, then use the matching local
binary runner:

| Package manager | Run command prefix |
| --- | --- |
| npm | `npx teacss` |
| pnpm | `pnpm exec teacss` |
| Yarn | `yarn teacss` |
| Bun | `bun run teacss` |

Append a source glob and flags, for example
`npx teacss "src/**/*.{ts,tsx,html}" -o tea.css --watch`. Use `--rewrite`
only when source transformers should update files, and use `--check` to inspect
the resolved project without generating CSS.

The CLI resolves the same CSS entry as the build integrations. Import, link,
or otherwise include the generated `tea.css` in the application; writing the
file does not load it automatically. `--rewrite` updates source files after
source transformers such as `:css:` run; use it intentionally because it
modifies those files.
An empty transformer result contributes no original utility tokens;
`--rewrite` can write the empty result to the source file.

The CLI does not select Standard implicitly. When running without a CSS entry,
pass `--preset standard` explicitly. Use `--check` to print the resolved entry,
presets, source globs, rule count, and shortcut count without generating CSS.

Class sorting is an editor feature, not a CLI command. In VS Code, run
**TeaCSS: Normalize Classes**; it orders confirmed utilities by generated CSS
order without moving unrelated classes.
