# Integrations

Use this reference for public package imports, build integrations, the CLI,
icons, and the inspector. Follow the specialized references for
[runtime classes](classes.md) and [editor tooling](editor-tooling.md).

## Contents

- [Public Package Imports](#public-package-imports)
- [Integration-author APIs](#integration-author-apis)
- [Vite](#vite)
- [Astro](#astro)
- [Rsbuild](#rsbuild)
- [Bun Build](#bun-build)
- [PostCSS](#postcss)
- [CLI](#cli)
- [Local Preset Transform Cache](#local-preset-transform-cache)
- [Icons](#icons)
- [Inspector](#inspector)

## Public Package Imports

Most apps should install the all-in-one package:

```sh
bun add teacss
```

Import the plugin from the integration the project uses:

```ts
import { pluginTeacss } from "teacss/vite";
```

The corresponding entry points are `teacss/astro`, `teacss/rsbuild`,
`teacss/bun`, and `teacss/postcss`. Use scoped packages such as
`@teacss/core` only for advanced tooling or when a guide explicitly requires
them. Runtime exports and their contracts are documented in
[Runtime classes](classes.md).

### Integration-author APIs

Custom CSS adapters can reuse directive semantics without importing package
source files:

```ts
import {
  resolveApplyTokens,
  resolveCssFunction,
  resolveScreenQuery,
} from "@teacss/directives/core";
```

Node-based build integrations can reuse source reading and aggregation:

```ts
import {
  DEFAULT_SOURCE_IGNORE,
  generateSources,
  readSourceFile,
} from "@teacss/runtime/source-generation";
```

These subpaths are for integration authors. Applications should continue to
use the matching `teacss/*` integration entry.

## Vite

```ts
import { defineConfig } from "vite";
import { pluginTeacss } from "teacss/vite";

export default defineConfig({
  plugins: [pluginTeacss()],
});
```

Import `virtual:teacss.css` once:

```ts
import "virtual:teacss.css";
```

The plugin scans Vite modules, transforms TeaCSS CSS directives, and serves the
generated virtual stylesheet. Production generation waits for transformed
modules, follows the configured Vite CSS transform and minifier, and hashes the
final CSS contents. JavaScript chunks include that digest so rewritten CSS
references invalidate their hashes. Fixed asset names remain fixed.

## Astro

```ts
import { defineConfig } from "astro/config";
import { pluginTeacss } from "teacss/astro";

export default defineConfig({
  integrations: [pluginTeacss()],
});
```

Astro registers the Vite plugin and injects the generated stylesheet. Use
`injectEntry: false` only when importing `virtual:teacss.css` manually. A string
`injectEntry` fully replaces the default import, so include
`import "virtual:teacss.css";` in the replacement when it is still needed.
Prefer `injectExtra` to add modules while keeping the default. String values
are complete module statements, not bare paths.

## Rsbuild

```ts
import { defineConfig } from "@rsbuild/core";
import { pluginTeacss } from "teacss/rsbuild";

export default defineConfig({
  plugins: [pluginTeacss()],
});
```

The Rsbuild integration generates utilities, inlines directives, and can
optimize output with lightningcss. Positive `@source` globs register stable
context dependencies, so creating a matching file triggers a rebuild. With
directive transforms enabled, a custom non-`.css` entry `test` is combined with
the default CSS matcher instead of replacing it.

## Bun Build

```ts
import { pluginTeacss } from "teacss/bun";

await Bun.build({
  entrypoints: ["./src/index.ts"],
  outdir: "./dist",
  plugins: [pluginTeacss()],
});
```

Import `virtual:teacss.css` from the app entry. Bun build does not run source
transformers such as the `:css:` compile-class transformer.

For a programmatic watch build that also observes the TeaCSS entry and source
graph, use the disposable helper:

```ts
import { watchTeacssBuild } from "teacss/bun";

const session = await watchTeacssBuild(
  {
    entrypoints: ["./src/index.ts"],
    outdir: "./dist",
  },
  { configOrPath: "./index.css" },
);

await session.dispose();
```

Known watch roots are active before a build starts. Inputs discovered outside
those roots trigger a stabilizing rebuild, and concurrent `dispose()` calls
wait for the same in-flight build and callback drain. Unrelated writes inside a
broad watch root do not force stabilization.

## PostCSS

```js
import { pluginTeacss } from "teacss/postcss";

export default {
  plugins: [pluginTeacss()],
};
```

The PostCSS plugin injects generated utilities into the current stylesheet and
transforms `@apply`, `@screen`, `theme(...)`, and `icon(...)`. Use `@teacss;`
to choose the injection point. Positive `@source` globs also produce stable
directory dependencies for runners that support PostCSS dependency messages;
relative globs resolve from the CSS entry directory. Across multiple `@teacss`
insertion points, each generated layer is emitted at most once.

## CLI

```sh
bun add -d @teacss/cli
teacss "src/**/*.{ts,tsx,html}" -o tea.css
teacss "src/**/*.{ts,tsx,html}" -o tea.css --watch
```

The CLI resolves the same CSS entry as integrations, generates CSS, and watches
files. A programmatic `build({ watch: true })` call returns an independently
disposable session. Disposal cancels queued builds and waits for active watch
work. Recoverable background errors are logged without changing the embedding
process's exit code. Class sorting is editor-owned, not a CLI feature.

## Local Preset Transform Cache

Config loading reuses content-addressed transforms for unchanged local preset
modules across CLI and build processes. Cache data lives only in the current
project's nearest `node_modules/.cache/teacss/preset-transform` directory.
Modules are still evaluated on every load, so module side effects and edited
CommonJS or JSON dependencies are not hidden by the cache. Set
`TEACSS_PRESET_TRANSFORM_CACHE=false` when debugging transform behavior or
benchmarking the fully uncached path. No cache API is part of TeaCSS's public
package exports.

## Icons

Use `@teacss/preset-icons` for pure CSS Iconify utilities:

```css
@preset "standard";
@preset "icons";
@teacss;
```

```html
<span class="icon:carbon-sun"></span>
<span class="icon:carbon-moon@dark"></span>
```

Install the Iconify JSON package for each collection, for example
`@iconify-json/carbon`. The `icons` short name works with either the all-in-one
`teacss` package or a direct `@teacss/preset-icons` installation. The explicit
`@preset "@teacss/preset-icons";` form remains supported.

The canonical grammar is `icon:<collection>-<icon-name>`. The value always
includes its collection; overlapping collection names use the longest known
collection prefix. Use `?mask`, `?bg`, or `?auto` only to override the preset's
icon mode. CSS helpers receive the raw qualified value:

```css
.logo {
  background-image: icon("carbon-sun");
}
```

Do not generate `i-carbon-sun`, `i-carbon:sun`, custom-prefix, or
`icon:carbon:sun`; these spellings are unsupported.

## Inspector

Use `@teacss/inspector` while developing Vite projects:

```ts
import { defineConfig } from "vite";
import { pluginTeacss } from "teacss/vite";
import { pluginInspector } from "@teacss/inspector";

export default defineConfig({
  plugins: [pluginTeacss(), pluginInspector()],
});
```

Start Vite and open `/__teacss/`. The inspector reflects modules loaded by the
current development server and is not a production dependency. See
[Editor tooling](editor-tooling.md) for language-service, editor-extension, and
sorting behavior.
