# @teacss/preset-articles

## Purpose

`@teacss/preset-articles` is the official opt-in content preset for blogs,
documentation, CMS output, and other pages whose semantic long-form HTML needs
a readable baseline. It provides one fixed semantic-descendant utility,
`article:base`, which styles supported descendants without adding declarations
to the article scope itself.

This package does not implement TeaCSS parsing or generation; that remains the
role of `@teacss/core`. It also does not replace
`@teacss/preset-standard`, which supplies the ordinary layout, size, color, and
condition utilities used to style the article scope, and it does not include
the Iconify vocabulary from `@teacss/preset-icons`. There are no
article-specific modifiers, theme, or merge plugin.

## Usage

Select the preset explicitly in the TeaCSS CSS entry. The standard preset is
optional, but it supplies the normal layout, size, color, condition, and
important utilities used in this example.

```css
@preset "standard";
@preset "articles";

@teacss;
```

```html
<article
  class="article:base max-inline-size:65ch m-a:auto font-size:3x text-color:$color-foreground"
>
  <h1>Title</h1>
  <p>Readable long-form content.</p>
</article>
```

`article:base` adds declarations only to supported semantic descendants. It
does not set the article scope's width, centering, font, color, line height, or
breakpoint behavior. Compose those decisions with ordinary utilities:

```html
<article
  class="article:base max-inline-size:65ch font-size:3x font-size:4x@md text-color:blue-900@_a"
>
  ...
</article>
```

Autocomplete enumerates and prefix-suggests the fixed semantic-descendant
utility `article:base` when this preset is configured.

The utility's rules default to TeaCSS's built-in `shortcuts` layer
(`LAYER_SHORTCUTS`). Under the default layer order, they are emitted before
ordinary utilities in the `utilities` layer. Article selectors also have zero
specificity, so a normal targeted utility can override the article utility's
declarations. Conditions such as `article:base@hover`, `article:base@dark`, and
`article:base@md` apply to the article scope before semantic descendants are
selected. Pseudo-element conditions do not represent an article scope and
generate no article CSS.

Exclude application UI embedded in an article with the presence attribute:

```html
<section data-teacss-article-exclude>
  Application UI
</section>
```

The marked element and its descendants receive no direct declarations from
this preset. The marker does not reset inherited CSS or block application
selectors, and a nested `article:base` utility does not re-enable the excluded
subtree.

## JavaScript

The factory has no options. Its default and named exports are the same
function:

```ts
import presetArticles, { presetArticles as namedPresetArticles } from "@teacss/preset-articles";

presetArticles === namedPresetArticles;
```

The same exports are available from `teacss/preset-articles` when using the
application package. The root `teacss` entry does not re-export the factory, and
the preset has no merge plugin.

## Status

Pre-1.0. The fixed semantic-descendant utility has no article-specific size,
width, color, theme-mode, or invert vocabulary.

## License

MIT. See [LICENSE](LICENSE).
