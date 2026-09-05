# Optional Presets

Select only the vocabularies used by the application.

## Structural shortcuts

Use the optional shortcuts preset when the project asks for shared bare
structural classes such as `hstack`, `card`, `card-header`, or `card--side`:

```css
@preset "standard";
@preset "shortcuts";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

Always keep `standard` explicit: `shortcuts` registers compositions but does
not enable the utility vocabulary they use. Do not add this preset merely
because a bare word resembles a component name, and do not invent catalogue
names; inspect the package documentation or the existing project first.

Keep component modifier names explicit after `--`: use
`carousel--vertical`, `sheet--block-start`, or
`popover-content--block-start-inline-end`. Do not shorten these names to
Standard's atomic direction values; those abbreviations apply only to utility
syntax.

Utilities override equal-specificity shortcut declarations. For a compound
modifier selector, repeat its base condition: use
`card card--side flex-direction:column@[.card&]`, not an unconditional
`flex-direction:column`. Keep `dropdown-content` directly inside `dropdown`,
and use `collapse > collapse-title > collapse-icon` ownership for nested
disclosures. Resize `toggle` with definite width/height utilities while retaining
its query container and zero padding; supply a thumb fill such as
`bg-color:current@::before` and accessible labels and interaction.

Programmatic configuration imports `presetShortcuts` from
`@teacss/preset-shortcuts` or `teacss/preset-shortcuts` and pairs it with
`presetStandard()`. The direct package entry also exports the combined
`shortcuts` array and `CustomShortcut`, the Standard-theme-aware union of Core's
static and dynamic shortcut types. Unused shortcuts remain absent from
generated CSS.

## Icons

Add the icon preset:

```css
@preset "standard";
@preset "icons";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

The preset bundles the Lucide (UI icons), Carbon (IBM's design-system icons),
Flagpack (country flags), and Cryptocurrency Color (coins and tokens, written
`crypto`) sets, so there is nothing to install and
generation never reaches the network:

```html
<span class="icon:lucide-sun"></span>
<span class="icon:lucide-moon@dark"></span>
<span class="icon:flagpack-nl"></span>
<span class="icon:crypto-btc"></span>
<span class="icon:carbon-sun"></span>
```

The only icon class grammar is:

```txt
icon:<collection>-<icon-name>
```

The value always includes the collection. Flag ids are lowercase ISO country
codes such as `icon:flagpack-jp`; coin ids are tickers, some starting with a
digit, such as `icon:crypto-0xbtc`. Optional `?mask`, `?bg`, or `?auto`
suffixes override icon mode: Lucide and Carbon icons default to a mask and take
the surrounding text color, while Flagpack flags and `crypto` coins keep their
own colors and default to a background image. Do not generate `i-lucide-sun`,
`i-lucide:sun`, `icon:lucide:sun`, or custom prefixes.

`<icon-name>` is the collection's own kebab-case id. Its camelCase spelling
resolves to the same icon, including where digits absorb the separator, so
`icon:carbon-add-alt` and `icon:carbon-addAlt` are one icon, as are
`icon:lucide-bar-chart-3` and `icon:lucide-barChart3`. Prefer the kebab id.
Both spellings are case-insensitive, so `icon:lucide-SUN` resolves too. Nothing
beyond those two resolves: a partial re-hyphenation such as
`icon:lucide-bar-chart3`, or an arbitrary one such as `icon:carbon-add--alt`,
emits no CSS.

`lucide`, `carbon`, `flagpack`, and `crypto` are the only collections with
bundled data. Another collection resolves only from Iconify-format data passed to
`presetIcons({ collections })`; a collection with neither emits nothing.

The CSS helper receives the raw qualified value:

```css
.logo {
  background-image: icon("lucide-sun");
}
```

## Articles

The fixed Articles preset provides three semantic-descendant utilities — `article:base`, `article:hans`, and `article:hant`:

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

`article:hans` and `article:hant` add what Han text needs to that set: CSS Text 4
`text-autospace` and `text-spacing-trim`, `line-break: strict`, Han leading,
inter-character justification, and paragraphs separated by space rather than
indented. They are two variants because the scripts ship as separate faces, so
each names a font stack and a `font-variant-east-asian` value on the scope,
along with a `max-inline-size: 36em` measure. Direction is not a variant —
compose it:

```html
<article class="article:hant writing-mode:vertical-rl">...</article>
```

The descendant set is logical throughout, so its axes turn with the flow. The
one exception is `pre`, pinned to `horizontal-tb` so code never rotates: pinning
makes it an orthogonal box whose margins resolve in its own mode, so the
variants give it a physical margin that clears the text either way. Upright
two-digit runs (縦中横) are not automatic — no engine ships
`text-combine-upright: digits`, and `all` needs a wrapper per number — so wrap
those numbers in `text-combine-upright:all` where a turned article needs them.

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
