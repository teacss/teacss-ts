# @teacss/directives

**CSS directive transforms for TeaCSS.**

## Purpose

This package expands authoring helpers such as `@apply`, `@screen`,
`theme(...)`, and `icon(...)` before CSS is emitted by integrations.

It is a shared implementation for TeaCSS build-integration authors. The main
entry provides the source-transformer and CSS-entry helpers used by official
pipelines, while `@teacss/directives/core` exposes adapter-neutral primitives
for other CSS ASTs. It does not own source scanning, watching, or bundler
lifecycle; applications should normally select a build integration instead.

## Usage

```css
.button {
  @apply p-x:4 p-y:2 radius:2 content:["hello world"];
  color: theme("colors.red.500");
  background-image: icon("carbon-sun");
}

@screen md {
  .button {
    @apply p-x:6;
  }
}
```

`icon()` receives `<collection>-<icon-name>` without the class utility's
`icon:` property prefix.

`@apply` splits only whitespace outside attached `[]` literal regions, so
spaces in arbitrary values remain part of one TeaCSS utility.

Used automatically by the Vite, PostCSS, Rsbuild, Bun, and CLI pipelines.
When an integration splices a CSS entry, a BOM and native `@charset` remain
before hoisted `@import` rules.

## Integration-author API

CSS adapters can reuse the same directive semantics through the public core
subpath:

```ts
import {
  prepareApplyUtilities,
  resolveApplyTokens,
  resolveCssFunction,
  resolveScreenQuery,
} from "@teacss/directives/core";
```

The subpath also exports the apply rendering helpers and their public types.
It does not parse or mutate an adapter's stylesheet; callers provide the host
AST and source-range operations needed by their CSS implementation.

## Status

Pre-1.0 public API for integration authors. Most applications should use a
TeaCSS build integration instead.
