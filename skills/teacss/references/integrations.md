# Integrations

Use this reference when choosing public imports, build integrations, CLI usage,
runtime class merging, or editor support.

## Public Package Imports

Most apps should install the all-in-one package:

```sh
bun add teacss
```

Use subpath imports:

```ts
import { cn } from "teacss";
```

Import the plugin from the integration your project uses:

```ts
import { pluginTeacss } from "teacss/vite";
```

```ts
import { pluginTeacss } from "teacss/astro";
```

```ts
import { pluginTeacss } from "teacss/rsbuild";
```

```ts
import { pluginTeacss } from "teacss/postcss";
```

Use scoped packages such as `@teacss/core` only for advanced tooling or
when a guide explicitly requires them.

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
generated virtual stylesheet.

## Astro

```ts
import { defineConfig } from "astro/config";
import { pluginTeacss } from "teacss/astro";

export default defineConfig({
  integrations: [pluginTeacss()],
});
```

Astro registers the Vite plugin and injects the generated stylesheet. Use
`injectEntry: false` only when importing `virtual:teacss.css` manually.
A string `injectEntry` fully replaces the default virtual stylesheet import, so
include `import "virtual:teacss.css";` in that replacement when it is still
needed. Prefer `injectExtra` to add modules while keeping the default. All
string values are complete module statements such as
`import "./src/styles.css";`, not bare paths.

## Rsbuild

```ts
import { defineConfig } from "@rsbuild/core";
import { pluginTeacss } from "teacss/rsbuild";

export default defineConfig({
  plugins: [pluginTeacss()],
});
```

The Rsbuild integration generates utilities, inlines directives, and can
optimize output with lightningcss.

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
transformers such as `:css:` compile-class.

## PostCSS

```js
import { pluginTeacss } from "teacss/postcss";

export default {
  plugins: [pluginTeacss()],
};
```

The PostCSS plugin injects generated utilities into the current stylesheet and
transforms `@apply`, `@screen`, `theme(...)`, and `icon(...)`. Use
`/* @teacss-placeholder */` only when a fixed injection point is needed.

## CLI

```sh
bun add -d @teacss/cli
teacss "src/**/*.{ts,tsx,html}" -o tea.css
teacss "src/**/*.{ts,tsx,html}" -o tea.css --watch
```

The CLI resolves the same CSS entry as integrations. It generates CSS and
watches files. Class sorting is intentionally editor-owned, not a CLI feature.

## Icons

Use `@teacss/preset-icons` for pure CSS Iconify utilities:

```css
@preset "teacss/preset-standard";
@preset "teacss/preset-icons";
@teacss;
```

```html
<span class="icon:carbon-sun"></span>
<span class="icon:carbon-moon@dark"></span>
```

Install the Iconify JSON package for the collections you use, for example
`@iconify-json/carbon`. If a project installs `@teacss/preset-icons` directly
instead of the all-in-one `teacss` package, use `@preset "@teacss/preset-icons";`.

The canonical grammar is `icon:<collection>-<icon-name>`. The value always
includes its collection; overlapping collection names use the longest known
collection prefix. Use `?mask`, `?bg`, or `?auto` only when overriding the
preset's icon mode. CSS helpers receive the raw qualified value:

```css
.logo {
  background-image: icon("carbon-sun");
}
```

Do not generate the former `i-carbon-sun`, `i-carbon:sun`, custom-prefix, or
`icon:carbon:sun` spellings; they are not compatibility aliases.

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
current dev server and is not a production dependency.

## Runtime `cn`

```ts
import { cn } from "teacss";

cn("p:4 d:flex", props.className);
```

`cn` is a class merger. It preserves input order while dropping earlier tokens
that conflict by semantic footprints. It is not a sorter. The all-in-one
`teacss` entry understands the standard vocabulary and the canonical
`icon:<collection>-<icon-name>` grammar.

`all:*` tokens with literal CSS-wide keywords supersede earlier fixed standard
utilities only when their exact static-rule output proves that CSS `all` fully
replaces their declarations on the same element. Dynamic rules remain because
public theme/config can change their output. Variable-valued `all:$value`
remains conservative because its runtime value cannot be proven.
Unknown tokens and later utilities remain, as do `direction`, `unicode-bidi`,
custom-property/composer state, descendant rules, different conditions, and
declarations that win through `!important`.

This proof covers only the standard preset's fixed rule surface. Configuration
that redefines standard token semantics through overlapping rules or shortcuts,
preprocessors, postprocessors, variants, additional presets, or
`configResolved` hooks needs matching merger metadata from its owning preset.

Advanced users who need the standard preset merger directly can import it from
`@teacss/preset-standard/merge`; that zero-config subpath is standard-only.
Preset-specific merger metadata can be composed without exposing the standard
conflict table:

```sh
bun add @teacss/preset-standard @teacss/preset-icons
```

```ts
import { iconMergePlugin } from "@teacss/preset-icons/merge";
import { createStandardMerger } from "@teacss/preset-standard/merge";

const cn = createStandardMerger({ plugins: [iconMergePlugin] });
```

The icon plugin validates lexical grammar only. It cannot know which icon
collections or icon data are installed at runtime.

For a generic merger with custom conflict metadata or plugins, install and
import the dedicated package:

```sh
bun add @teacss/merge
```

```ts
import { createMerger } from "@teacss/merge";

const cn = createMerger({ conflicts, plugins });
```

Generic merger APIs are not exported from `@teacss/core`; the generator has no
`merge` method and its config does not accept `conflicts` or `mergePlugins`.

## Editor Tooling

- `@teacss/language-service` provides completion, hover, colors, diagnostics,
  semantic tokens, and references without owning a transport.
- `@teacss/language-server` adapts the service to LSP over stdio.
- `@teacss/vscode` bundles VS Code integration and syntax highlighting.
- `@teacss/autocomplete` powers completion suggestions for partial tokens.

Language tooling resolves behavior from the active CSS entry, so examples and
diagnostics should reflect the same `@preset`, `@source`, and `@custom` data as
the build.
