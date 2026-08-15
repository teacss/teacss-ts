# @teacss/preset-articles

## Purpose

`@teacss/preset-articles` is the official opt-in content preset for blogs,
documentation, CMS output, and other pages whose semantic long-form HTML needs
a readable baseline. It provides three fixed semantic-descendant utilities —
`article:base` for mixed Latin and CJK running horizontally, `article:zh` for
horizontal Chinese, and `article:zh-vertical` for vertical Chinese — each of
which styles supported descendants rather than the article scope.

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

The variants add declarations only to supported semantic descendants — with one
deliberate exception, `article:zh-vertical`, which sets `writing-mode` on the scope
because the property is inherited and every descendant has to share one flow
direction. None of them set the article scope's width, centering, font, color,
line height, or breakpoint behavior. Compose those decisions with ordinary
utilities:

```html
<article
  class="article:base max-inline-size:65ch font-size:3x font-size:4x@md text-color:blue-900@_a"
>
  ...
</article>
```

Autocomplete enumerates and prefix-suggests the fixed semantic-descendant
utilities `article:base`, `article:zh`, and `article:zh-vertical` when this
preset is configured.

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

## Chinese variants

`article:zh` and `article:zh-vertical` start from everything `article:base`
emits and add what Han text needs on top:

- `text-autospace: normal` inserts the gap Chinese typesetting expects between
  Han and adjacent Latin or digits; `text-spacing-trim: space-first` squeezes
  the fullwidth padding out of adjacent punctuation (标点挤压). Both are CSS
  Text 4 and degrade to today's spacing where a browser has not shipped them.
- `line-break: strict` keeps a line from opening with closing punctuation or
  ending with an opening one (避头尾), and `word-break: normal` leaves Latin
  words whole so the CJK breaker does the work.
- Leading rises to `1.8` for body text and `1.4` for headings, since Han lines
  carry more ink than Latin ones, and paragraphs indent by `2em` rather than
  relying on the gap between them.
- Link underlines gain `text-underline-offset` so they clear the Han glyphs
  they would otherwise cut through, and `ruby` annotations sit over the base
  text for pinyin and bopomofo.

`article:zh` then justifies body text with `text-justify: inter-character`,
which lands evenly across uniform-width Han glyphs, and asks for simplified
glyphs where a font ships both.

`article:zh-vertical` instead turns the flow with `writing-mode: vertical-rl` on
the scope. The shared table is written in logical properties throughout, so its
block and inline axes turn with it rather than needing a second table. On top of
that it keeps two-digit runs upright inside the column with
`text-combine-upright: digits 2` (縦中横), caps a figure's block size so it
cannot overrun the column, and returns `pre` to horizontal flow, since rotating
code would break every alignment it has.

The variants are named for direction rather than script, because direction is
what they change: `writing-mode` starts out horizontal, so only the variant that
departs from it carries a suffix. Simplified and traditional glyph selection is
orthogonal — a traditional-script article is as often horizontal as vertical —
so it stays composable through the `lang` attribute, a font stack, or the
standard preset's `font-variant-east-asian:` utility.

`zh-vertical` also carries the column height itself, so the variant alone is
enough — no utility on the scope and no class on any descendant. The inline axis
is the one text runs along, which is vertical here, so bounding `inline-size` is
what lets lines wrap into a new column; columns then accumulate along the
horizontal block axis, which is where the overflow goes. Both are defaults that
an ordinary utility overrides, since utilities sort after this preset's shortcut
layer.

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
