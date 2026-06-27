# @teacss/vite

Vite plugin for TeaCSS (global mode).

```ts
// vite.config.ts
import { defineConfig } from "vite";
import { pluginTeacss } from "@teacss/vite";

export default defineConfig({
  plugins: [pluginTeacss()],
});
```

Then import the generated stylesheet once (e.g. in your entry):

```ts
import "virtual:teacss.css";
```

The plugin scans your source for TeaCSS utilities, generates the stylesheet, and
serves it through that virtual module — with HMR in dev and a single emitted CSS
asset in build. Configuration comes from the CSS entry (`index.css` with
`@preset`/`@source`/`@custom`/`@teacss`) or inline options — there is no
`teacss.config.ts`.

## Which files are scanned

In **dev**, the plugin extracts utilities from the modules Vite transforms,
filtered to where class strings normally live: `.tsx` · `.jsx` · `.vue` ·
`.svelte` · `.astro` · `.html` · `.md`/`.mdx` · `.php`/`.phtml` · `.marko` · `.elm`.
**Plain `.ts` / `.js` files are not scanned** (they rarely hold class strings), so
`<div class="p:4">` in a `.tsx` file is picked up but the same string in a `.ts`
file is not. Classes in `index.html` are always scanned.

To scan other extensions, set `content.pipeline.include` programmatically (the CSS
entry's `@source` controls the **build-time filesystem** scan, which is separate):

```ts
pluginTeacss({ content: { pipeline: { include: [/\.ts($|\?)/] } } });
```

## CSS pipeline: lightningcss (default)

The TeaCSS engine emits plain CSS (no PostCSS needed), so by default the plugin
drives Vite's whole CSS pipeline with [lightningcss](https://lightningcss.dev)
instead of PostCSS + esbuild — it sets `css.transformer: "lightningcss"`
(replaces PostCSS) and `build.cssMinify: "lightningcss"` (replaces esbuild's CSS
minifier), so minification and vendor-prefixing run through lightningcss for the
whole project, not just TeaCSS's output.

Forward lightningcss options by passing an object:

```ts
pluginTeacss({ lightningcss: { targets: { safari: 14 << 16 }, drafts: { customMedia: true } } });
```

To keep Vite's PostCSS + esbuild pipeline instead, opt out:

```ts
pluginTeacss({ lightningcss: false });
```

Only fields you haven't set yourself are touched: an explicit `css.transformer`
or `build.cssMinify` in your Vite config always wins.

## `@apply` in `.css`

`@apply <tokens>;` (plus `@screen` / `theme()` / `icon()`) is inlined in every
`.css` the plugin sees — the tokens' declarations replace the directive, and
conditioned tokens (`@apply p:4@hover`) become host-scoped rules. The transformer
fast-bails on files without these, so it's always on (unlike `@teacss/rsbuild`,
which exposes an `apply` option to disable/scope it). An unresolved token throws.

## Compile classes (`:css:`)

`@teacss/preset-standard` ships `transformerCompileClass` **on by default**, so a
`:css: tok…` string in your source compiles to one hashed shortcut class:

```html
<div class=":css: flex p:4 bg-color:red-500">  →  <div class="css-1a2b3c">
```

Name it (`:css-card: …` → `css-card`); unknown classes are kept inline. Disable or
configure it on the preset: `presetStandard({ compileClass: false })` or
`compileClass: { classPrefix, hashFn, alwaysHash, keepUnknown, layer, trigger }`.
Runs in the **vite & cli** pipelines (which run source transformers in
`pre`/`default`/`post` order); `@teacss/rsbuild`'s direct-transform path does not
run source transformers, so `:css:` is not compiled there.
