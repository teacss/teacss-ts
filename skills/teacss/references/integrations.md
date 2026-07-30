# Build Integrations

Install `teacss`, create the [CSS entry](setup.md#css-entry), and use the
adapter that matches the build system.

| Build system | Import |
| --- | --- |
| Vite | `teacss/vite` |
| Astro | `teacss/astro` |
| Rsbuild | `teacss/rsbuild` |
| Bun Build | `teacss/bun` |
| PostCSS | `teacss/postcss` |

## Astro

```ts
import { defineConfig } from "astro/config";
import { pluginTeacss } from "teacss/astro";

export default defineConfig({
  integrations: [pluginTeacss()],
});
```

Astro injects the generated stylesheet by default. Use `injectEntry: false`
only when importing `virtual:teacss.css` manually. A string `injectEntry`
replaces the default module statement; `injectExtra` adds modules while
keeping it.

## Rsbuild

```ts
import { defineConfig } from "@rsbuild/core";
import { pluginTeacss } from "teacss/rsbuild";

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

## Bun Build

```ts
import { pluginTeacss } from "teacss/bun";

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
import { watchTeacssBuild } from "teacss/bun";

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
import { pluginTeacss } from "teacss/postcss";

export default {
  plugins: [pluginTeacss()],
};
```

Process and include the CSS entry in the application stylesheet pipeline. The
plugin resolves TeaCSS directives and injects utilities at `@teacss;`.
Positive `@source` globs resolve from the CSS entry directory and produce
dependency messages when the runner supports them.

## CLI

```sh
bun add -d @teacss/cli
teacss "src/**/*.{ts,tsx,html}" -o tea.css
teacss "src/**/*.{ts,tsx,html}" -o tea.css --watch
teacss "src/**/*.{ts,tsx,html}" -o tea.css --rewrite
```

The CLI resolves the same CSS entry as the build integrations. Import, link,
or otherwise include the generated `tea.css` in the application; writing the
file does not load it automatically. `--rewrite` updates source files after
source transformers such as `:css:` run; use it intentionally because it
modifies those files.

Class sorting is an editor feature, not a CLI command.
