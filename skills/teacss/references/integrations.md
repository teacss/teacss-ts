# Integrations

Most applications install `teacss` and import the plugin matching their build
system. The minimal Vite path lives in [getting started](getting-started.md);
this page covers the alternatives.

| Build system | Import |
| --- | --- |
| Vite | `teacss/vite` |
| Astro | `teacss/astro` |
| Rsbuild | `teacss/rsbuild` |
| Bun Build | `teacss/bun` |
| PostCSS | `teacss/postcss` |

Use scoped packages only for low-level tooling. See
[custom definers](custom-definers.md) for integration-author APIs.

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
replaces the default module statement; use `injectExtra` to add modules while
keeping it.

## Rsbuild

```ts
import { defineConfig } from "@rsbuild/core";
import { pluginTeacss } from "teacss/rsbuild";

export default defineConfig({
  plugins: [pluginTeacss()],
});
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

Import `virtual:teacss.css` from the app entry. Bun Build does not run source
transformers such as the `:css:` compile-class transformer.

Use `watchTeacssBuild()` when a programmatic build must also watch the TeaCSS
entry and source graph. Dispose its returned session when finished.

## PostCSS

```js
import { pluginTeacss } from "teacss/postcss";

export default {
  plugins: [pluginTeacss()],
};
```

The plugin transforms TeaCSS directives and injects generated utilities at
`@teacss;`. Positive `@source` globs resolve from the CSS entry directory and
produce dependency messages when the runner supports them.

## CLI

```sh
bun add -d @teacss/cli
teacss "src/**/*.{ts,tsx,html}" -o tea.css
teacss "src/**/*.{ts,tsx,html}" -o tea.css --watch
```

The CLI resolves the same CSS entry as build integrations. Class sorting is an
editor feature, not a CLI command.

## Icons

Select the icon preset and install each Iconify JSON collection used:

```css
@preset "standard";
@preset "icons";
@teacss;
```

```sh
bun add @iconify-json/carbon
```

```html
<span class="icon:carbon-sun"></span>
<span class="icon:carbon-moon@dark"></span>
```

The only class grammar is:

```txt
icon:<collection>-<icon-name>
```

The value always includes its collection. Optional `?mask`, `?bg`, or `?auto`
suffixes override icon mode. CSS helpers receive the raw qualified value:

```css
.logo {
  background-image: icon("carbon-sun");
}
```

Do not generate `i-carbon-sun`, `i-carbon:sun`, `icon:carbon:sun`, or custom
prefixes.

## Inspector

Add the development-only inspector beside the Vite plugin:

```ts
import { pluginInspector } from "@teacss/inspector";
import { pluginTeacss } from "teacss/vite";

export default {
  plugins: [pluginTeacss(), pluginInspector()],
};
```

Open `/__teacss/` on the running Vite dev server. The inspector reflects
modules loaded by that server and is not a production dependency.

Read [editor tooling](editor-tooling.md) for completion, hover, diagnostics,
references, and sorting.
