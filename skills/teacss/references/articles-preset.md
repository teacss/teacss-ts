# Articles Preset

Select the fixed long-form content preset:

```css
@preset "standard";
@preset "articles";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

The plural short name resolves `@teacss/preset-articles`. Programmatic users
may import its zero-option factory from `@teacss/preset-articles` or
`teacss/preset-articles`; the root `teacss` entry does not export it.

## Compose `article:base`

```html
<article
  class="article:base max-inline-size:65ch m-a:auto font-size:3x
         font-size:4x@md text-color:$color-foreground
         text-color:teal-700@_a"
>
  <h1>Title</h1>
  <p>Readable content with <a href="/more">a link</a>.</p>
</article>
```

`article:base` styles semantic descendants but sets no declarations on the
article element itself. Compose root width, spacing, typography, inherited
color, modes, breakpoints, and targeted overrides with normal utilities.

It covers headings, paragraphs, links, quotations, rules, lists, code, media
figures, and tables. Application-layout, form, SVG, MathML, iframe, and generic
sectioning elements receive no article declarations.

## Cascade and Conditions

Preset-owned descendant selectors have zero specificity and emit in the
`shortcuts` layer. Normal utilities therefore override them under the default
layer order:

```html
<article class="article:base font-size:3x@_h1">...</article>
```

Conditions resolve on the article scope:

```txt
article:base@hover
article:base@dark
article:base@md
```

Pseudo-element conditions cannot represent that scope and emit no CSS.
Use `article:base!` only as an explicit cascade lock; native CSS layers reverse
layer priority among important declarations.

## Exclude Embedded UI

```html
<article class="article:base">
  <p>Article content.</p>
  <section data-teacss-article-exclude>Application UI</section>
</article>
```

The presence attribute excludes that element and its subtree from direct
article selectors. It does not reset inheritance or application CSS, and a
nested `article:base` cannot reopen the boundary.

The preset has one fixed utility and no options, modifiers, theme variables,
invert mode, custom breakpoints, or merge plugin.
