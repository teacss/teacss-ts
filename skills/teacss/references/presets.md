# Optional Presets

Enable only needed presets.

## Structural shortcuts

```css
@preset "standard";
@preset "shortcuts";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

Enable both. Swap allows visible text selection, excluding inactive faces.

Use `block`, `block-part`, `block--modifier`: parts nest inside bases;
modifiers share their element (`card card--side`). Use singular `breadcrumb`.
`frame`, `frame-side`, `frame-main` replace `rail`; `--frame-offset` defaults to `0px`.

`--` uses full words: `carousel--vertical`, `tooltip-content--inline-start` /
`tooltip-content--inline-end` (RTL-aware).

Singulars name families; plurals compose instances.

Apps own palette/content/interaction. Separate motion/layout; opt into changed defaults.

Override modifiers at matching specificity: `card card--side flex-direction:column@[.card&]`.
Direct parts: `dropdown > dropdown-content`,
`collapse > collapse-title > collapse-icon`, `steps > step > step-row > part`,
`timeline > timeline-item > part`; also chat media/bubbles, swap inputs/faces,
side-card media, `filter > filter-reset`, and `menu-action > menu-indicator`.
Filter/menu states use direct owners; filter focus skips animation.
Filter: overridable `gap-row:2` between rows.
Direction follows local `dir`; step lines center in LTR/RTL.
List content: `flex:[1_1_12ch]` and `overflow-wrap:anywhere`.
Table pinning: `table > section > tr > cell`; borders affect direct cells.
Resize `toggle` with definite dimensions, preserving its query container and
zero padding; supply thumb fill (`bg-color:current@::before`), labels, and interaction.

`focus-proxy` outlines direct native-input keyboard focus; dropzone/swap/toggle include it.
`range`: native behavior; focus restores opacity, solid 2px outline/offset.
Verify its browser/current color against the full unclipped perimeter.
`overlay-bounds` bounds viewport and scrolling. Popovers try side, flip, then
`span-all` (may overlap triggers). `floating-label` stays visible/unscaled;
associate it and match the input background.
Modal uses `p:4 p:8@sm` with matching sticky-footer offsets. Supply its background
and wrap actions to avoid overlap.
Keep rating controls unclipped; shape their `::before` and hide it in forced colors.
For custom Checkbox/Radio, pair `Canvas` backgrounds with `CanvasText` borders
and mark backgrounds under `@forced-colors`; keep `forced-color-adjust:auto`.

### Interaction boundaries

`stats` preserves metric widths; bound groups scroll. Supply a name,
`tabindex="0"` and `focus-ring` for keyboard scrolling.
`hero` bounds its grid; content wraps long text. Apps bound actions and wrap media rows.
`dock` grows above its safe-area minimum for wrapped labels; reserve its actual
height in page content.

`calendar-*` owns month geometry, not logic/ARIA. Use native tables; apps own state/locale/colors.
`divider--block` restores native `hr` auto height; long labels may opt into wrapping.

`choice-marker` reserves an in-flow icon slot, visible only under a direct
`aria-current="true"` parent. Supply the icon and `aria-hidden="true"`; state
and palette stay consumer-owned. It is not the positioned `menu-indicator`.

`color-input` styles native `input[type="color"]` and its engine swatches;
default size is 36px below `sm`, 32px above (default spacing). Supply a label,
value handling and surface colors. Keep native focus/picker; override both
base and `@sm` dimensions when resizing. CSS cannot implement ARIA disabling.

`reset-fieldset` resets group box spacing/borders, not values or semantics.
Keep `fieldset`/`legend`; disabled inheritance stays native.

`icon-crossfade`: motion-safe opacity/filter/scale transitions. Supply size, stacking,
states and control labels; hide decorative icons. Gate scale poses with `@motion-safe`.

`dropdown-panel` accepts either `dropdown-panel--popover` (native `popover`,
fixed position, reset insets/margin) or `dropdown-panel--floating` (`hidden`,
no position). Supply placement and runtime behavior; never combine modes or
apply to `dropdown-content`. Match `.dropdown-panel` specificity for overrides.

`sheet` includes standalone `sheet-motion` (`[open]` transitions, no layout).
Keep native dialog state; opacity does not hide from accessibility.
`sheet sheet--safe-area`: four physical safe-area paddings, minimum 2rem;
logical placement stays unchanged.

`toolbar` scrolls horizontally; `toolbar-group` does not shrink.
`toolbar toolbar--vertical` stacks groups and turns direct `toolbar-separator`
borders horizontal, isolating nested toolbars. Supply colors and keyboard/focus
logic for `role="toolbar"`; otherwise use named native groups. Groups stay
horizontal: accommodate wide content. Use `scrollIntoView` for clipped focus.

`avatar-image` fills/crops over `avatar-fallback`; set `data-avatar-hidden` after
load/error. `avatars avatars--ring` adds direct-avatar outer rings; color with
`shadow-outline-color:$color-background@[&_>_.avatar]`. Default borders stay.
Count chips reuse labelled `avatar`.

`focus-ring`: native 2px keyboard outline/offset; add `focus-ring--flat` (0px)
or `focus-ring--inset` (-2px). Verify custom colors in forced colors too.
`collapse-marker-reset` / `collapse-chevron` go on direct `summary` children;
the arrow reads its own details. `collapse-motion` animates native details
only when supported and motion-safe; never combine with `collapse`/`collapse-folds`.
`input-shell input-shell--grid`: one direct input/textarea, plus direct
`input-affix` with `--inline-start`, `--inline-end`, `--block-start` or
`--block-end` appended. Inline edges mirror in RTL. Keep DOM/tab order and
native focus; use a div for interactive addons. Override root via `p:2@[.input-shell&]`.

Overlay bounds supply neither collision avoidance nor focus management.

`tree > tree-item > tree-disclosure > tree-summary + tree-branch` uses
`ul > li > details > summary + ul`, with `role="list"`, not `tree`.
Add `tree-chevron` (right-pointing icon), `tree-icon`, `tree-label`; leaf
`tree-row` uses `tree-spacer`. Supply border colors; names wrap and RTL mirrors.
`select select--customizable` enhances native picker geometry only when supported
and outside forced colors; `multiple`/`size` opt out. Label it, keep native state
and explicit option values. Optional `button > selectedcontent` truncates;
verify reset synchronization in target browsers or omit this optional markup.

Prefer native `disabled`. With `aria-disabled="true"`, block activation/value
changes in code, not Tab/Shift+Tab. Read-only fields still submit; enforce
submission policy separately. CSS cannot disable controls.

### Programmatic installation

Pair `presetShortcuts()` from `@teacss/preset-shortcuts` or `teacss/preset-shortcuts`
with `presetStandard()`. Direct exports: `shortcuts`, theme-aware `CustomShortcut`.
Only used classes emit CSS.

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

`frame` arranges side/main regions; `site` aligns page sections. Compose with
`hero`, `navbar` or `footer`.

## Icons

Add `@preset "icons";` beside Standard in the entry above. Bundled offline:
`lucide`, `carbon`, `flagpack` (flags), and `crypto` (coins), without installation
or network requests.

Use `icon:<collection>-<icon-name>[?mask|?bg|?auto]`, never `i-lucide-sun`
or `icon:lucide:sun`. Lucide/Carbon default to text-color masks; Flagpack/crypto
to colored backgrounds. Flags use ISO codes (`icon:flagpack-jp`), coins tickers
(`icon:crypto-0xbtc`). Other collections need `presetIcons({ collections })` data.

Names accept case-insensitive kebab-case or camelCase; prefer kebab.
`icon:lucide-bar-chart-3` and `icon:lucide-barChart3` resolve identically;
partial re-hyphenations such as `icon:lucide-bar-chart3` emit nothing.

CSS helper: `background-image: icon("lucide-sun");` uses the raw qualified name.

## Code mockups

`mockup-code > mockup-code-header + mockup-code-body` separates wrapping
metadata from LTR scrolling. Direct `pre > code` rows share width and a 3ch
`data-prefix` gutter, even without a prefix. Label the body (`aria-label` or
`aria-labelledby`), set `role="region" tabindex="0"`, and preserve focus.
Supply colors and working, wrapping actions. Legacy direct `pre` still works.
Header parts: `mockup-code-title` and `mockup-code-language`.

Use unique IDs and working copy handlers. Supply line numbers via `data-prefix`.

## Long-form prose

`prose`: root type, centred 65ch measure; zero-specificity headings (1.4 leading),
paragraphs, links, quotes, rules, lists, code, figures, media, captions and tables.
Apps own colors and body wrapping.

Standalone `prose-hans` / `prose-hant` add SC/TC fonts, glyphs, Han spacing,
punctuation, strict breaking, justification, ruby and 36em
measure. All prose roots use `overflow-wrap:anywhere`. Set `lang="zh-Hans"` /
`lang="zh-Hant"`; no conversion. Use `writing-mode:vertical-rl` for vertical text.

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
