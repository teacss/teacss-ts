# Optional Presets

Select only the vocabularies used by the application.

## Structural shortcuts

`frame` with `frame-side` / `frame-main` replaces the `rail` family;
`--frame-offset` defaults to `0px`.

```css
@preset "standard";
@preset "shortcuts";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

Enable Standard explicitly. Use only confirmed catalogue names; arbitrary
component-like words emit nothing.

Use full words after `--`: `carousel--vertical`, `tooltip-content--inline-start`,
`tooltip-content--inline-end`. Inline placements mirror in RTL.

Singular bases name families; plural bases compose multiple instances.

Match specificity to override modifiers: `card card--side flex-direction:column@[.card&]`.
Keep parts directly owned: `dropdown > dropdown-content`,
`collapse > collapse-title > collapse-icon`, `steps > step > step-row > part`,
`timeline > timeline-item > part`; also chat media/bubbles, swap inputs/faces,
side-card media, `filter > filter-reset`, and `menu-action > menu-indicator`.
Filter selection/focus and menu checked state read only direct owners, not
nested controls or unrelated ancestors. Direction uses the subject's resolved `dir`.
Table pinning follows `table > section > tr > cell`; row borders affect direct cells.
Resize `toggle` with definite dimensions, preserving its query container and
zero padding; supply thumb fill (`bg-color:current@::before`), labels, and interaction.

`focus-proxy` outlines wrappers of directly owned, keyboard-focused native
fields; dropzone, swap and toggle include it. `overlay-bounds` caps surfaces to the
viewport and contains scrolling. `floating-label` keeps text visible and
unscaled; associate the label and match its background to the input.
Keep rating controls unclipped; shape their `::before` and hide it in forced colors.

Pair `presetShortcuts` from
`@teacss/preset-shortcuts` or `teacss/preset-shortcuts` with
`presetStandard()`. The direct package also exports `shortcuts` and
`CustomShortcut`, the Standard-theme-aware union of Core's static and dynamic
shortcut types. Unused shortcuts emit no CSS.

### Site frame

`site` has minimum height `100svh`; direct `site-main` fills remaining space.
Use `site-section > site-content` for aligned content and page rules. Keep the
content wrapper unpadded; pad children. Inherited `--site-content-width` defaults
to `80rem`, `--site-gutter` to `clamp(1rem, calc(18.75vw - 6rem), 3rem)`, capped
at 25% per edge. Color section/content `::before` and `::after` borders explicitly.
`site-intro`: minimum height 48, gap 5, padding 6 → 12 at `md` (spacing units).
`site-rule`: empty band, minimum height 3, bottom border; hide decorative bands
from accessibility. `site-grid > site-cell`: one column; utilities choose columns.
Keep cells gapless and unspanned for shared lines. In the section/content pair,
a first grid omits its top rule; a last grid overlaps the section bottom by 1px.
Standalone grids keep their top rule. Supply palette, typography and text wrapping.

## Icons

Add the icon preset:

```css
@preset "standard";
@preset "icons";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

Bundled offline: Lucide (UI), Carbon (IBM), Flagpack (flags), and
Cryptocurrency Color (`crypto`). No extra installation or network access:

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

Always include the collection. Flags use lowercase ISO codes (`icon:flagpack-jp`);
coins use tickers, including digit prefixes (`icon:crypto-0xbtc`). Optional
`?mask`, `?bg`, or `?auto` suffixes override mode. Lucide and Carbon default
to masks using text color; Flagpack and crypto default to colored backgrounds.
Do not generate `i-lucide-sun`,
`i-lucide:sun`, `icon:lucide:sun`, or custom prefixes.

`<icon-name>` accepts kebab-case or camelCase, including digit separators:
`icon:carbon-add-alt` and `icon:carbon-addAlt` are one icon, as are
`icon:lucide-bar-chart-3` and `icon:lucide-barChart3`. Prefer the kebab id.
Both spellings are case-insensitive, so `icon:lucide-SUN` resolves too. Nothing
beyond those two resolves: a partial re-hyphenation such as
`icon:lucide-bar-chart3`, or an arbitrary one such as `icon:carbon-add--alt`,
emits no CSS.

Only `lucide`, `carbon`, `flagpack`, and `crypto` have bundled data. Others
require Iconify data in `presetIcons({ collections })` or emit nothing.

The CSS helper receives the raw qualified value:

```css
.logo {
  background-image: icon("lucide-sun");
}
```

## Code mockups

`mockup-code > mockup-code-header + mockup-code-body` separates wrapping
metadata from LTR scrolling. Direct `pre > code` rows share width and a 3ch
`data-prefix` gutter, even without a prefix. Label the body (`aria-label` or
`aria-labelledby`), set `role="region" tabindex="0"`, and preserve focus.
Supply colors and working, wrapping actions. Legacy direct `pre` still works.

## Long-form prose

`prose` supplies root type, a centred 65ch logical measure and zero-specificity
defaults for headings, paragraphs, links, quotations, rules, lists, code,
figures, media, captions and tables. Consumers own colors.

Standalone `prose-hans` / `prose-hant` include that baseline plus SC/TC fonts,
glyphs, Han spacing, punctuation, strict breaking, justification, ruby and 36em
measure. All prose roots use `overflow-wrap:anywhere`. Set `lang`; no conversion.

```html
<article lang="zh-Hans" class="prose-hans">...</article>
<article lang="zh-Hant" class="prose-hant writing-mode:vertical-rl">...</article>
```

Direction uses ordinary utilities; logical spacing follows it. Chinese code
stays `horizontal-tb`, separated by physical margins in either flow. Put vertical
content in a horizontal scroll container; wrap upright digits in
`text-combine-upright:all`. Override descendants with `font-size:3x@_h1`.
`prose@hover`, `prose@dark`, `prose-hans@md` condition the scope; pseudo-element
scopes emit nothing. `data-teacss-article-exclude` excludes embedded UI;
descendant rules cannot reopen inside, but root font properties inherit.
No `not-prose`, size, color or invert variants; supply colors with utilities.

Replace retired `articles` and `article:base` / `article:hans` / `article:hant`
with Shortcuts' `prose` / `prose-hans` / `prose-hant`, still enabling Standard.
Override root type, measure and centering if the old layout relied on inheritance;
keep `data-teacss-article-exclude`. Install the complete `presetShortcuts()`:
copying only its `shortcuts` array loses prose's private descendant rule support.
