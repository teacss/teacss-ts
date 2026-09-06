# @teacss/preset-articles

Deprecated: migrate to `prose`, `prose-hans` and `prose-hant` from
`@teacss/preset-shortcuts`. The separate preset is being retired in the current
unreleased workspace after caller migration. Shortcuts leaves colors to the
consumer; retain any desired code backgrounds, border and caption colors as
ordinary utilities.

Readable defaults for semantic long-form HTML.

The preset provides three fixed descendant utilities:

| Utility        | Content                      |
| -------------- | ---------------------------- |
| `article:base` | Mixed Latin and CJK content. |
| `article:hans` | Simplified Chinese.          |
| `article:hant` | Traditional Chinese.         |

## Usage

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

`article:base` styles supported semantic descendants but adds nothing to the
article element. Compose width, spacing, type size, color, and breakpoints with
Standard utilities.

Article rules use the `shortcuts` layer and zero-specificity selectors, so
ordinary utilities emitted later can override them. A condition such as
`article:base@md` applies to the article scope. Pseudo-element conditions emit
no article CSS.

Exclude embedded application UI from direct article rules:

```html
<section data-teacss-article-exclude>Application UI</section>
```

The marker does not reset inherited CSS or block application selectors.

## Chinese content

`article:hans` and `article:hant` include `article:base`, then set the
appropriate font stack, glyph variant, Chinese spacing, strict line breaking,
inter-character justification, and a 36-character measure. They use logical
properties and compose with vertical writing:

```html
<article class="article:hant writing-mode:vertical-rl">...</article>
```

Code blocks remain horizontal. Use `text-combine-upright:all` on inline number
wrappers when vertical text needs upright digit runs.

## JavaScript

The default and named exports are the same zero-option factory:

```ts
import presetArticles, {
  presetArticles as namedPresetArticles,
} from "@teacss/preset-articles";
```

The factory is also available from `teacss/preset-articles`, but not from the
root `teacss` entry. The preset has no theme, modifiers, or merge plugin.

Pre-1.0. [MIT](LICENSE)
