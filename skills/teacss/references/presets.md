# Optional Presets

Select only the vocabularies used by the application.

## Icons

Add the icon preset and install each Iconify JSON collection used:

```css
@preset "standard";
@preset "icons";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

The preset bundles the Lucide (UI icons) and Flagpack (country flags) sets, so
there is nothing to install and generation never reaches the network:

```html
<span class="icon:lucide-sun"></span>
<span class="icon:lucide-moon@dark"></span>
<span class="icon:flagpack-nl"></span>
```

The only icon class grammar is:

```txt
icon:<collection>-<icon-name>
```

The value always includes the collection, so bundled icons are written
`icon:lucide-*` or `icon:flagpack-*` (flag ids are lowercase ISO country
codes, such as `icon:flagpack-jp`). Optional `?mask`, `?bg`, or `?auto`
suffixes override icon mode; Lucide icons default to a mask and take the
surrounding text color, while multicolor Flagpack flags default to a
background image.  Do not generate `i-lucide-sun`, `i-lucide:sun`,
`icon:lucide:sun`, or custom prefixes.

`lucide` and `flagpack` are the only collections with bundled data. Another
collection resolves only from data passed to `presetIcons({ collections })`; a
collection with neither emits nothing.

The CSS helper receives the raw qualified value:

```css
.logo {
  background-image: icon("lucide-sun");
}
```

## Articles

The fixed Articles preset provides one semantic-descendant utility:

```css
@preset "standard";
@preset "articles";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

```html
<article
  class="article:base max-inline-size:65ch m-a:auto font-size:3x
         font-size:4x@md text-color:$color-foreground"
>
  <h1>Title</h1>
  <p>Readable content with <a href="/more">a link</a>.</p>
</article>
```

`article:base` styles semantic descendants but sets no declarations on the
article element itself. Compose root width, spacing, typography, color, modes,
and breakpoints with ordinary utilities.

It covers headings, paragraphs, links, quotations, rules, lists, code, media
figures, and tables. It does not style application layout, forms, SVG, MathML,
iframes, or generic sectioning elements.

Normal utilities override the preset's zero-specificity descendant selectors:

```html
<article class="article:base font-size:3x@_h1">...</article>
```

Conditions such as `article:base@hover`, `article:base@dark`, and
`article:base@md` resolve on the article scope. Pseudo-element conditions
cannot represent that scope and emit no CSS.

Exclude embedded application UI with a presence attribute:

```html
<article class="article:base">
  <p>Article content.</p>
  <section data-teacss-article-exclude>Application UI</section>
</article>
```

The excluded subtree cannot reopen `article:base`. The preset has no options,
modifiers, theme variables, invert mode, custom breakpoints, or merge plugin.

Programmatic users may import `presetArticles` from
`teacss/preset-articles` or `@teacss/preset-articles`; the root `teacss`
entry does not export it.
