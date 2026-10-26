# @teacss/postcss

PostCSS 8 integration for TeaCSS.

```sh
npm install --save-dev @teacss/postcss@ts @teacss/preset-standard@ts postcss
```

```js
import { pluginTeacss } from "@teacss/postcss";

export default { plugins: [pluginTeacss()] };
```

Runners that serialize configuration to workers, including Next.js, should use
the package-name form:

```js
export default {
  plugins: {
    "@teacss/postcss": {},
  },
};
```

```css
@presets "standard";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

`@teacss;` selects the insertion point. Each generated layer is emitted at
most once even when the stylesheet has multiple insertion directives. The
plugin resolves TeaCSS directives and `theme(...)`, reports file and stable
directory dependencies, and resolves relative `@source` globs from the CSS
entry.

The surrounding PostCSS runner owns watching and rebuilds. Do not add this
plugin when another TeaCSS build adapter already owns generation.

Pre-1.0. Install one compatible PostCSS 8 host.

A reused processor checks source-scanned CSS membership and contents before
reusing configuration. New, removed, or recreated files under external absolute
`@source` roots therefore update their shortcuts and safelists on the next run.

Only a stable, successfully constructed generator becomes the recovery baseline.
Failed loading, incomplete member reads, or rejected generator construction keep
the previous accepted configuration available for the next run.
