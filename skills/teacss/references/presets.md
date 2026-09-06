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
and side-card media. Direction uses the subject's resolved `dir`.
Resize `toggle` with definite dimensions, preserving its query container and
zero padding; supply thumb fill (`bg-color:current@::before`), labels, and interaction.

`focus-proxy` outlines wrappers of directly owned, keyboard-focused native
fields; dropzone and swap include it. `overlay-bounds` caps surfaces to the
viewport and contains scrolling. `floating-label` keeps text visible and
unscaled; associate the label and match its background to the input.
Keep rating controls unclipped; shape their `::before` and hide it in forced colors.

Pair `presetShortcuts` from
`@teacss/preset-shortcuts` or `teacss/preset-shortcuts` with
`presetStandard()`. The direct package also exports `shortcuts` and
`CustomShortcut`, the Standard-theme-aware union of Core's static and dynamic
shortcut types. Unused shortcuts emit no CSS.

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

## Code mockups

`mockup-code > mockup-code-header + mockup-code-body` separates wrapping
metadata from LTR scrolling. Direct `pre > code` rows share width and a 3ch
`data-prefix` gutter, even without a prefix. Label the body (`aria-label` or
`aria-labelledby`), set `role="region" tabindex="0"`, and preserve focus.
Supply colors and working, wrapping actions. Legacy direct `pre` still works.

## Long-form prose

Use Standard and Shortcuts as shown above.

`prose` supplies root typography, a 65ch logical reading measure, inline
centering, and zero-specificity defaults for semantic descendants: headings,
paragraphs, links, quotations, rules, lists and description lists, code,
figures, images/video, captions and tables. Colors remain consumer-owned.

`prose-hans` and `prose-hant` are standalone classes, each including the
semantic baseline. They add SC/TC font stacks and simplified/traditional glyph
preferences, Han/Latin spacing, punctuation handling, strict line breaking,
more leading, inter-character justification, ruby placement and a 36em inline
measure. They do not translate text or convert its script. Set `lang` explicitly.

```html
<article lang="zh-Hans" class="prose-hans">...</article>
<article lang="zh-Hant" class="prose-hant writing-mode:vertical-rl">...</article>
```

Direction is an ordinary utility, not another prose variant. Logical spacing
turns with the reading axis. Chinese code blocks stay `horizontal-tb`; their
physical margins separate them from surrounding text even in an orthogonal
flow. Keep vertical content in a consumer-owned horizontal scroll container.
For upright digits, wrap the intended run in `text-combine-upright:all`.

Normal utilities such as `font-size:3x@_h1` override descendant defaults.

Conditions such as `prose@hover`, `prose@dark` and `prose-hans@md` apply
to the prose scope. Pseudo-element scopes emit no CSS.

Exclude embedded application UI with the `data-teacss-article-exclude` attribute.

Descendant rules cannot reopen inside the excluded subtree, even with another
prose class. Root font properties still inherit. There are no `not-prose`,
size, color or invert variants. Applications supply link/border colors,
code backgrounds and muted captions using ordinary utilities.

The former `articles` preset and `article:base` / `article:hans` /
`article:hant` are retired. Replace them with `shortcuts` and `prose` /
`prose-hans` / `prose-hant`, retaining the explicit Standard preset.
Unlike the old base, prose supplies root type, measure and centering; override
those where the previous layout relied on inheritance. Keep
`data-teacss-article-exclude` unchanged.

Programmatic consumers install the complete `presetShortcuts()` from
`@teacss/preset-shortcuts` or `teacss/preset-shortcuts`. Preserve its rule
support if customizing the exported `shortcuts` data; copying only that array
into a fresh preset omits prose's private descendant implementation.
