# Articles Preset

Use this reference for readable long-form HTML with the official
`@teacss/preset-articles` package.

## Select the Preset

```css
@preset "standard";
@preset "articles";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

`@preset "articles"` selects the plural package
`@teacss/preset-articles`. The standard preset is optional; it is shown because
normal standard utilities are the intended way to compose layout, root
typography, color, responsive behavior, and descendant overrides.

Programmatic consumers import the zero-option factory from its package or
facade subpath:

```ts
import presetArticles from "@teacss/preset-articles";
import { presetArticles as facadePresetArticles } from "teacss/preset-articles";

presetArticles();
facadePresetArticles();
```

The root `teacss` entry does not export `presetArticles`.

## Compose the Article Scope

```html
<article
  class="article:base max-inline-size:65ch m-a:auto font-size:3x font-size:4x@md text-color:$color-foreground text-color:teal-700@_a"
>
  <h1>Title</h1>
  <p>Readable long-form content with <a href="/more">a link</a>.</p>
</article>
```

`article:base` is one fixed semantic-descendant utility. It deliberately
does not set declarations on the article element itself. Add width, centering,
padding, font family, root size, root line height, inherited color, modes, and
breakpoints with ordinary utilities. TeaCSS autocomplete enumerates and
prefix-suggests `article:base` whenever the articles preset is configured.

The utility covers:

- headings `h1` through `h6`;
- paragraphs, links, block quotations, and horizontal rules;
- ordered, unordered, and description lists;
- inline code, preformatted code, figures, captions, images, and video;
- tables, captions, header cells, and data cells.

Other inline semantics keep their native behavior. Generic sectioning, form,
SVG, MathML, audio, iframe, and application-layout elements receive no article
declarations.

## Cascade and Conditions

Every preset-owned selector defaults to the built-in `shortcuts` layer and has
zero specificity. Under the default layer order, normal utilities in the
`utilities` layer emit later. Normal targeted utilities therefore override
normal utility declarations:

```html
<article class="article:base font-size:3x@_h1">...</article>
```

Trailing conditions resolve on the article scope before descendants are
selected:

```txt
article:base@hover
article:base@dark
article:base@md
```

Pseudo-element conditions such as `article:base@::before` cannot represent an
article scope and emit no CSS.

`article:base!` makes the utility declarations important when the composed
standard preset supplies important syntax. Treat that as an explicit cascade
lock, not the normal customization path. Without native CSS-layer output, a
corresponding important targeted utility can win through greater specificity.
When native CSS layers are enabled under the default order, important layer
precedence is reversed, so the earlier `shortcuts` layer outranks the later
`utilities` layer.

## Excluded Application UI

```html
<article class="article:base">
  <p>Article content.</p>

  <section data-teacss-article-exclude>
    Application UI
  </section>
</article>
```

The presence attribute excludes the marked element and everything below it
from direct preset-articles selectors. The boundary is absolute: nesting
another `article:base` below it does not re-enable the utility.

The marker does not reset normal inheritance, block application CSS, or emit
CSS of its own.

## Deliberate Boundaries

The preset has one fixed utility and no options, merge plugin, size or color
modifiers, theme variables, invert mode, compatibility vocabulary, or
article-specific breakpoints. Muted borders, backgrounds, and captions derive
from inherited `currentColor`.
