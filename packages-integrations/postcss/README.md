# @teacss/postcss

**PostCSS integration for TeaCSS.**

## Purpose

The plugin runs TeaCSS during the PostCSS pipeline, transforms TeaCSS CSS
directives, and injects generated utilities into the current stylesheet.

Use this package when PostCSS is the application's CSS build boundary. It owns
TeaCSS's PostCSS plugin behavior and reports file and directory dependencies to
the surrounding runner; the runner remains responsible for file watching and
rebuilds. Projects whose Vite, Astro, Rsbuild, or Bun integration already owns
TeaCSS generation do not need to add this plugin as a second pipeline.

PostCSS is a host peer rather than a bundled runtime. Install one compatible
PostCSS 8 copy in the application:

| Package manager | Install command |
| --- | --- |
| npm | `npm install teacss && npm install --save-dev @teacss/postcss postcss` |
| pnpm | `pnpm add teacss && pnpm add --save-dev @teacss/postcss postcss` |
| Yarn | `yarn add teacss && yarn add --dev @teacss/postcss postcss` |
| Bun | `bun add teacss && bun add --dev @teacss/postcss postcss` |

## Usage

```js
import { pluginTeacss } from "@teacss/postcss";

export default {
  plugins: [pluginTeacss()],
};
```

Runners that serialize the PostCSS configuration to workers (such as
Next.js) load the plugin by package name through its default export:

```js
export default {
  plugins: {
    "@teacss/postcss": {},
  },
};
```

```css
@preset "standard";
@source "./src/**/*.{ts,tsx,html}";
@custom { --color-brand-500: #0f766e; }
@teacss;
```

Use `@teacss;` to choose where generated utilities are injected.
When a stylesheet has multiple `@teacss` insertion points, each generated layer
is emitted at most once across bare, `all`, explicit, and negated layer forms.
Use `@custom {}` to define theme values in the CSS entry; PostCSS resolves
`theme("...")` in declaration values but does not provide an `@theme` at-rule.
The plugin reports both file dependencies and stable directory dependencies for
positive `@source` globs, so PostCSS runners can rebuild when a new matching file
is created. If a glob's static root does not exist yet, the directory dependency
falls back to its nearest existing parent. Relative `@source` globs resolve from
the CSS entry directory, including when the discovered entry is nested at
`src/index.css`.

## Status

Pre-1.0. `@teacss/postcss` is the owning PostCSS adapter. Applications install
it beside the `teacss` runtime and import it directly from `@teacss/postcss`.
