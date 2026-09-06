# Articles to Prose

Articles has been consolidated into Shortcuts to remove duplicate long-form
vocabularies. The replacement covers the semantic content and Chinese
horizontal/vertical typography while keeping Shortcuts color-free.

## Entry points

Replace `@preset "articles"` with `@preset "shortcuts"`; retain the explicit
`@preset "standard"`. If Shortcuts is already enabled, remove only the Articles
declaration. Programmatic callers replace `presetArticles()` with
`presetShortcuts()` imported from `@teacss/preset-shortcuts` or
`teacss/preset-shortcuts`.

| Previous class | Replacement |
| --- | --- |
| `article:base` | `prose` |
| `article:hans` | `prose-hans` |
| `article:hant` | `prose-hant` |

Both Chinese classes work alone. Keep ordinary utilities such as
`writing-mode:vertical-rl` and set the appropriate `lang` attribute. Keep
`data-teacss-article-exclude` on embedded application subtrees; the attribute's
name is intentionally unchanged.

The `articles` preset alias, `@teacss/preset-articles` workspace package,
`teacss/preset-articles` export and `article:*` vocabulary are retired.
Existing published npm versions are not unpublished. The Storybook examples
now live on `shortcuts/components/prose`, and old article story links redirect
there. The removal and its predecessor remain recoverable through Git history.

## Intentional presentation differences

Articles' base set no root layout or type. Prose supplies the existing prose
root defaults: theme-based 16px type / 26px leading, 65ch inline measure and
inline centering. Chinese prose refines the measure to 36em. Override root
font, line-height, inline size, measure and margins explicitly when a previous
layout depended on inherited defaults. Semantic rhythm is consolidated around
Articles' element coverage, with first/last child edge spacing trimmed.

Prose does not own the old explicit link color, mixed border colors, code
background or muted captions. Keep these on the elements that need them, for
example:

```html
<article class="prose">
  <a class="text-color:current" href="/more">Read more</a>
  <blockquote class="border-s-color:[color-mix(in_oklab,currentColor_25%,transparent)]">…</blockquote>
  <pre class="bg-color:[color-mix(in_oklab,currentColor_8%,transparent)]"><code>…</code></pre>
  <figure>
    <img src="cover.webp" alt="Description of the cover">
    <figcaption class="text-color:[color-mix(in_oklab,currentColor_70%,transparent)]">Caption</figcaption>
  </figure>
</article>
```

Likewise supply `border-u-color:` on horizontal rules and `border-n-color:` on
table cells when restoring their previous tone. Geometry stays in prose.
Descendant defaults keep zero specificity; normal utilities still override
them, and conditions attach to the article scope.

Low-level consumers customizing the exported `shortcuts` array must preserve
the complete factory result, including its private rule support:

```ts
import { type CustomShortcut, presetShortcuts, shortcuts } from "@teacss/preset-shortcuts";

const preset = presetShortcuts();
const reading: CustomShortcut = ["reading", "prose"];
const customizedPreset = { ...preset, shortcuts: [...shortcuts, reading] };
```

Prefer installing the unchanged preset and adding application-owned shortcuts
to the generator configuration. Do not copy only the catalogue array into a
fresh preset. No new public rule names are introduced.

## Verify the migration

Search application imports, CSS entries and class strings for the retired
entry points, then build with unmatched diagnostics enabled. Check tables,
code, excluded widgets, Chinese fonts and both writing modes at narrow and
desktop widths. This migration transfers coverage, not byte-identical CSS.
