# @teacss/rsbuild

Native Rsbuild integration for TeaCSS.

```ts
import { defineConfig } from "@rsbuild/core";
import { pluginTeacss } from "@teacss/rsbuild";

export default defineConfig({
  plugins: [pluginTeacss()],
});
```

```css
@presets "standard";
@source "./src/**/*.{ts,tsx}";
@teacss;
```

The plugin generates utilities, transforms TeaCSS directives, tracks positive
`@source` roots, and can optimize output with Lightning CSS. Stable source
roots let new matching files trigger rebuilds; negative patterns are not watch
roots. Explicit sources may include directories skipped by default discovery.
The resolved source graph includes directives from unconditional local CSS
imports, with paths relative to the declaring file. Entries without `@source`
use default discovery, excluding dependencies and build output. The `contents`
option replaces content scanning even when the entry declares its own preset;
an empty array scans no content.

An entry may keep all its configuration in imported CSS. Its utilities and
`@apply` share that resolved configuration. Ordinary CSS imports preserve
programmatic configuration, and imported safelists augment it.

A custom entry `test` is combined with the directive transform matcher, so
entries such as `.pcss` still reach TeaCSS.

Tooling that compiles an entry outside a build, such as a Storybook setup or a
test, uses `generateEntryCss` with `makeReadSources`:

```ts
import { generateEntryCss, makeReadSources } from "@teacss/rsbuild";

const { css } = await generateEntryCss(entryCss, {
  base: root,
  entryFile,
  readSources: makeReadSources(root),
});
```

The returned CSS is not optimized.

The optimizer preserves native `:dir()` selectors. The plugin also excludes
their language-based rewrite in Rsbuild's CSS loader and inherited minimizer
defaults, so explicit and nested `dir` values stay correct. Other browser
targets and transformations are unchanged; directional styles require native
`:dir()` support. Custom host CSS options must preserve this exclusion.

Calculated Bézier x coordinates are guarded before both adapter optimization
and Rsbuild's native Lightning CSS processing, including imported CSS, CSS
Modules and PostCSS output. The internal loader preserves and composes source
maps. Literal x coordinates, y overshoot, feature queries and custom-property
definitions remain unchanged. See the
[easing audit](../../docs/knowledge/steps-and-cubic-bezier-easing.md#authored-css-exposure).

Pre-1.0. No PostCSS plugin is required beside this adapter.
