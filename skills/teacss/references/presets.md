# Optional presets

Standard supplies the utilities, role palettes, scales and preflight. Two
optional presets build on it: [Icons](icons.md) and Official, the catalogue of
structural shortcuts described here.

## Structural shortcuts

Official is an optional catalogue of structural shortcuts: component classes
such as `btn`, `card` and `table`, layout commons such as `stack-row`, state
looks and background patterns. A shortcut sets layout, sizing, geometry, type
metrics, interaction mechanics and motion. Materials and button variants use
role steps; physical palettes remain owned by the CSS entry and `<html>`.

```css
@presets "standard,icons,official";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

```html
<button class="btn btn--primary">
  Save changes
</button>
```

- Official requires Standard and does not enable it. Unused classes emit no CSS.
- Programmatic consumers import `presetOfficial` from `@teacss/preset-official`
  or `teacss/preset-official` and pair it with `presetStandard()`. The direct
  package also exports `shortcuts` and the `CustomShortcut` type. Install the
  complete preset. If you replace its `shortcuts` array programmatically, keep
  the returned preset's other fields; `article` needs its rules.
- Ordinary utilities emit after shortcuts and win at equal specificity. To
  override a conditional shortcut rule, repeat its condition:
  `input opacity:100@disabled`. Some modifiers use a compound selector
  (`.card.card--side`); match it with an arbitrary condition:
  `card card--side flex-direction:column@[.card&]`.
- Standard's preflight gives the `hidden` attribute `display:none!important`,
  so it wins over ordinary display rules, including shortcuts; only another
  important declaration competes. Remove `hidden` to restore the component's
  state. A hidden `modal` or `sheet` stops its motion at once, and removing
  `hidden` does not open a closed dialog or popover. `modal` and `sheet` hide
  only a closed native `dialog`; a framework `div` overlay needs its own
  visibility state.
- Official is CSS only. It adds no ARIA roles, keyboard behavior, labels or
  JavaScript, and no shared recipe: each framework writes its own recipes, DOM
  and controllers over these class names. Keep native focus and disabled
  semantics; a read-only control still submits its value.

### Naming

Classes follow `block`, `block-part`, `block--modifier`: `card`, `card-body`,
`card--side`. Where a part must be a direct child of its block, the
[required structure](#required-structure) table says so. A modifier always
accompanies its base or part and uses whole words:
`carousel--vertical`, `tooltip-content--inline-start`. Families are singular;
collections end in `-group`: `avatar-group`, `stat-group`, `kbd-group`,
`tab-group`, `step-group`.

Direction modifiers on Steps, Timeline and Toolbar change the root and its
direct parts together and accept conditions: `step-group step-group--vertical@md`.
Ordinary utilities override part defaults, except Timeline `hr` rules and
group or peer prefixes, which need matching specificity or `!`. Logical
placements follow the element's own `dir`.

### Typography

`label-Nx`, `prose-Nx` and `heading-Nx` (N = 1…9) each have a `-mono`
variant, for 54 names. Sizes and tracking use Standard scales.
At a 16px root, their metrics are:

| N | Size (px) | Label line (px) | Prose line (px) | Heading line (px) |
| --- | --- | --- | --- | --- |
| 1x | 12 | 16 | 20 | 16 |
| 2x | 14 | 20 | 22 | 20 |
| 3x | 16 | 24 | 26 | 24 |
| 4x | 18 | 26 | 28 | 24 |
| 5x | 20 | 28 | 30 | 28 |
| 6x | 24 | 30 | 32 | 30 |
| 7x | 28 | 36 | 36 | 36 |
| 8x | 36 | 40 | 44 | 40 |
| 9x | 60 | 60 | 68 | 60 |

Labels and prose use weight 400, with 600 for `strong`. Headings use 600,
with 700 for `strong`. Mono variants use Geist Mono at the same size;
its measured x height matches Geist Sans. Roles have no implicit breakpoints.
Controls keep 16px below `sm` and 14px from `sm` in their own definitions.
Choose HTML heading levels separately.

```html
<h2 class="heading-4x heading-6x@md">Project overview</h2>
<p class="prose-3x">A paragraph with room between its lines.</p>
<span class="label-2x-mono">INV-0042</span>
```

All 54 names share one [Classes merge group](classes.md#merge-model).

### Materials

Choose one style on `<html data-css-surface="hairline">` or `"layered"`.
Missing, empty and unknown values select `hairline`; descendant attributes
have no effect. The conditions are `@surface-hairline` and `@surface-layered`.
Use `bg-color:neutral-100 bg-color:neutral-150@surface-layered` on the page.

| Material | Fill | Border | Shadow | Radius |
| --- | --- | --- | --- | --- |
| `material-surface` | neutral-100 | neutral-500; transparent in layered | none | 4x |
| `material-sunken` | neutral-150 | transparent | none | component-owned |
| `material-tooltip` | neutral-100 | transparent; neutral-500 in dark | 2x | 2x |
| `material-menu` | neutral-100 | neutral-500 | 4x | 4x |
| `material-dialog` | neutral-100 | transparent; neutral-500 in dark | 5x | 4x |
| `material-fullscreen` | neutral-100 | transparent; neutral-500 in dark | 6x | 6x |

All six keep a 1px border, including transparent borders, and a visible border
in forced colors. Materials set no text color, padding, layout or hover state.
Interactive cards can add `border-color:neutral-600@hover@hover-hover`.
Cards, stat groups, timeline boxes, calendars, dropzones and alerts use surface;
toolbars and code mockups use sunken. Dropdowns and popovers use menu, modals
and sheets use dialog, and tooltips use tooltip. Choose one material before
merging classes; `cn` does not resolve different material names.

### Button variants

Compose `btn` with one of `btn--primary`, `btn--outline`, `btn--neutral`,
`btn--minimal`, `btn--general`, `btn--success`, `btn--warning` or `btn--failure`.
Variants keep text contrast at least 4.5:1 in both modes, including hover and
active, with every built-in primary choice and the default neutral and state palettes. Hover takes 100ms on hover-capable devices;
pressed feedback applies immediately without scaling. Focus uses `look-ring` and
`focused-900`. `btn--large` adds a 48px minimum height, 24px inline padding
and `label-4x`.

For loading, wrap content in a plain `span` beside `btn-spinner`. Busy state
hides content with opacity to preserve width and reveals the centred spinner.
Supply its glyph, accessible busy text and disabled behavior.

```html
<button class="btn btn--primary" aria-busy="true" disabled>
  <span>Save changes</span>
  <span class="btn-spinner" aria-hidden="true">…</span>
</button>
```

Ordinary buttons accept raw text. `look-pressed` remains opt-in.

### State looks

A look is one state's appearance with no trigger. Append the trigger your
markup exposes: a pseudo-class, an ARIA state or a framework data attribute.

```html
<button class="btn look-ring@focus-visible">Native focus</button>
<button class="btn look-dimmed@data-disabled" data-disabled>Framework state</button>
<label class="input-shell look-ring-shadow@focus-within shadow-outline-color:focused-900">Search <input type="search"></label>
```

| Look | Expands to |
| --- | --- |
| `look-dimmed` | `opacity:64` |
| `look-pressed` | `scale:96`, and `scale:none` under reduced motion |
| `look-faded` / `look-faded-down` | `opacity:0` / the same plus `translate-y:1` |
| `look-shown` | `vis:visible opacity:100 pointer-events:auto` |
| `look-offscreen-block-start` / `-block-end` | `translate-y:-100%` / `translate-y:100%` |
| `look-offscreen-inline-start` / `-inline-end` | `translate-x:-100%` / `translate-x:100%`, mirrored in RTL |
| `look-ring` / `look-ring-flat` / `look-ring-inset` | native `outline-style:auto`, 2px wide, offset 2px / 0 / -2px |
| `look-ring-shadow` / `look-ring-shadow-flat` | 2px shadow ring with a 1px / 0 gap, native outline removed, solid `Highlight` outline in forced colors |

Looks carry only motion and forced-colors guards and their targets (`@::after`,
`@[&:dir(rtl)]`). Keep transitions, pointer and cursor policy on the base.

Components compose looks with their native state, so native markup needs
nothing extra: `control-base`, `field-base`, `checkable-base` and the
components built on them dim on `:disabled` and `[aria-disabled]`; `dropzone`,
`swap` and `toggle` ring their wrapper when the direct native input has
keyboard focus. Written out, native disabled is
`look-dimmed@disabled pointer-events:none@disabled look-dimmed@aria-disabled`
(fields use `cursor:not-allowed@disabled cursor:not-allowed@aria-disabled`
instead of the pointer rule), and press is
`transition-property:[scale] transition-duration:150 transition-timing:ease-out transition:none@motion-reduce look-pressed@active`.

A component with a state of its own names it `component--state`:
`checkbox--checked`, `checkbox--mixed`, `radio--checked`, `toggle--checked`,
`collapse--open`, `collapse-content--open`, `collapse-icon--open`,
`collapse-chevron--open`, `tree-chevron--open`, `breadcrumb-link--current`,
`dock-item--current`, `dropzone--active`, `filter-choice--collapsed`,
`toast--shown`. Attach it to your attribute: `radio radio--checked@data-checked`.
Across elements, use relation conditions: `collapse-content--open@in-data-open`,
`opacity:100@peer-checked`, `@group-aria-[checked=true]`.

Official never presets a `data-*` trigger, and the ARIA triggers below were
removed in 0.8.0. Add them yourself:

| Part | Write |
| --- | --- |
| `toast-motion` | `toast--shown@<open>` and `look-faded-down@<open>@starting`, with your open condition |
| `tooltip-content--motion` | native `[open]` is built in; frameworks add `look-shown@data-open` |
| `collapse` driven by `data-open` | `collapse--open@data-open`, `collapse-content--open@in-data-open`, `collapse-icon--open@in-data-open` |
| `checkbox-indicator`, `checkbox-indicator-mixed` | `opacity:100@peer-checked d:none@peer-indeterminate`, `opacity:100@peer-indeterminate`; put `data-css-peer` on the native input and `aria-hidden="true"` on the marks after it |
| `menu-indicator`, `choice-marker` | `opacity:100@in-aria-[checked=true]`, `opacity:100@in-aria-[current=true]` |
| `breadcrumb-link` | `breadcrumb-link--current@aria-[current=page] decoration-line:underline@hover` |
| `dock-item` | `dock-item--current@aria-[current=page]` |
| `avatar-image`, `avatar-fallback` | the native `hidden` attribute while loading or after an error |
| `otp-slot`, `dropzone` | `z-index:1@data-active`, `dropzone--active@data-dragover` |

The ring color defaults to `currentColor` and the shadow ring's gap to white.
Set `shadow-outline-offset-color:*` to the surface color on the same element
(the flat form has no gap). Normal and forced-colors ring declarations override
separately; change both when you change ring dimensions. `cn` does not merge
different shortcut names, so `look-ring` and `look-ring-shadow` both survive;
choose one mode with a variant.

### Density

Text controls (`btn`, `input`, `file-input`, `input-shell`) have a 36px
minimum height below `sm` and 32px from `sm`, with padding that leaves room
for their text.
`compact` makes every control inside it 24px with 14/20 text at every width:
set it on a table, a toolbar, a cell or one control. It drives `btn`, `input`,
`input-shell` and its affixes, `select`, `tab` and `pagination-link`, and
non-portalled popups inside the region. `min-h:8` restores one control.
`textarea` keeps its 20-unit minimum. Reducing root `--spacing` shrinks
spacing, not font size or line height, so content can keep a control taller
than its minimum. Table rows stay 32px plus the 1px row line.

### Required structure

| Component | Keep |
| --- | --- |
| Dropdown | `dropdown > dropdown-content` |
| Collapse | `collapse > collapse-title > collapse-icon`; a direct `summary` takes `collapse-marker-reset` or `collapse-chevron` |
| Steps | `step-group > step > step-row > part`; connectors, markers and content directly inside the row |
| Timeline | `timeline > timeline-item > part`; connecting `hr` elements directly inside the item |
| Filter | `filter-reset` directly inside `filter`; selection and focus read only direct options; checkboxes or `data-filter-mode="multiple"` keep multi-select choices visible; rows wrap with `gap-row:2`, override with `gap-row:` |
| Menu | `menu-action > menu-indicator`; reveal the marker with your trigger |
| Table | `table > thead/tbody/tfoot > tr > cell`; pinning and `table-row` borders follow direct cells; `compact` on the table or a cell makes its controls 24px; a sortable header is `table-sort table-sort--ascending@aria-[sort=ascending] table-sort--descending@aria-[sort=descending]`; a selected row is `bg-color:primary-200`; an editable cell takes `look-ring-inset@focus-within` |
| Chat, Swap | direct media and bubbles; the native input before its direct faces |
| Card media | `card-media` sizes direct `img`, `video`, `picture`, `svg` and `picture > img`; media inside `card-overlay` keeps its own size |
| Tabs | `tab-group` holds a shrinkable column so `tab-list` can scroll; reveal the selected tab when keyboard navigation moves it |
| List, field row | `list-content` grows from `flex:[1_1_12ch]` and wraps with `overflow-wrap:anywhere`; `field-row` wraps long labels the same way |

### Controls and focus

| Shortcut | Contract |
| --- | --- |
| `look-ring@focus-visible` | Native 2px outline; one focus owner per control. When the native control is visually hidden, ring its wrapper with `look-ring@[&:has(>:is(input,textarea,select):focus-visible)]`; `dropzone`, `swap` and `toggle` compose this. |
| `look-ring-shadow@focus-visible` | 2px ring with a 1px gap and elevation; use `@focus-within` on a shell. |
| `field-group--inline` | Label-left form: labels size the first column and align to the control height; controls, `field-hint` and `field-error` fill the second; `field-row` and `field-legend` span. Each `field` becomes `display:contents`, so its backgrounds and borders no longer render. |
| `input-shell input-shell--grid` | Exactly one direct `input` or `textarea`; each direct `input-affix` needs `--inline-start`, `--inline-end`, `--block-start` or `--block-end`. Inline edges follow RTL. Use a `div` wrapper, not a label, when addons contain buttons. Override padding with `p:2@[.input-shell&]`. Conditions compose: `input-shell--grid@md input-affix--block-start@!sm input-affix--inline-start@sm`. |
| `field-error` | One `field` per logical field, with `field-error` directly inside after the control. Native `:user-invalid` or `aria-invalid` on a preceding direct control, on a direct custom-control wrapper, or on a control directly inside a preceding `input-shell`, `floating-label` or `field-row` reveals it; deeper descendants, affix controls and nested `field` or `field-group` do not. Hidden errors reserve space; `vis:hidden` suppresses one, and other structures need explicit visibility utilities. Supply the text and `aria-describedby`. |
| `select select--customizable` | Opts a native single-row select into `appearance:base-select` and `::picker(select)` where supported, outside forced colors and without `multiple` or `size`. The picker is capped at 20rem and the anchor area minus 1rem. The optional `button > selectedcontent` label can go stale after form reset; verify it. Label the select and give options explicit values. |
| `range` | Native thumb, track and keyboard behavior; a 2px solid focus outline offset 2px; focus restores full opacity. |
| `toggle` | Keep a definite width and height, zero track padding and the inline-size query container. Supply the thumb fill with `bg-color:current@::before`. The direct input drives checked, focus and disabled. |
| `color-input` | Native picker and swatches, 36px below `sm` and 32px above; override both dimensions together. |
| `reset-fieldset` | Visual box reset; native fieldset, legend and disabled inheritance stay. |
| `reset-checkbox` / `reset-radio` | Remove native presentation. Add checked and focus feedback, and restore native marks in forced colors when custom marks hide. |
| `floating-label` | The label stays visible at rest, filled and disabled; give it an opaque background that matches the input. |
| `rating` | Unselected choices at 80% opacity. Shape a decorative pseudo-element rather than clipping the input, hide it in forced colors, and add a text or outline score cue. |
| Custom checkbox or radio | Forced-color fills are yours: `bg-color:Canvas@forced-colors@[&:not(input)] border-color:CanvasText@forced-colors@[&:not(input)] bg-color:CanvasText@forced-colors@[&:not(input)]@::after` (`::before` for radio). Keep `forced-color-adjust:auto`. |

Check contrast, clipping and forced colors for every custom control.

### Overlays and motion

- `overlay-content` is `d:flex flex-direction:column gap:4 p:4` and follows
  `--spacing`. It belongs on inner content and supplies no surface, visibility,
  positioning or scrolling. Give padding one owner: a native popover is
  `popover-content p:0 gap:0` outside and `overlay-content` inside; a framework
  viewport that already pads gets `overlay-content p:0`.
- `overlay-bounds` shares viewport limits and contained scrolling across
  dropdown, popover and tooltip surfaces. Positioning, collision avoidance and
  focus are yours. Popover placement modifiers try the requested side, then its
  flip, then `span-all`; the last fallback may overlap the trigger. Their margins
  match `.popover-content` specificity: override with `m-block:4@[.popover-content&]`.
- `dropdown-panel--popover` is a native popover: hidden until `:popover-open`,
  fixed, zero margin, automatic insets. `dropdown-panel--floating` uses `[hidden]`
  and sets no position. Choose one, on `dropdown-panel`, never on
  `dropdown-content`. Panels have a minimum inline size of spacing step 32
  (128px), capped at the viewport minus 2rem.
- `modal` pads `p:4` below `sm` and `p:8` from `sm`; its sticky footer uses the
  same scale for padding, insets and negative margins, so change them together.
  The material supplies the background. In a sheet, a static footer clears those footer insets,
  margins and block-end padding at both widths.
- `sheet` includes `sheet-motion`, a standalone fragment that adds only the
  `[open]` transition. Use native dialog state; opacity does not hide accessible
  content. `sheet--safe-area` pads all four physical edges by at least 2rem.
  `sheet--top`, `--right`, `--bottom` and `--left` (0.6.9+) are physical and never
  mirror; `sheet--block-start` and the other logical sides follow text flow.
- `collapse-chevron` on a direct summary reads only its own `details[open]`.
  `collapse-motion` on a native `details` animates `::details-content` when the
  browser supports height interpolation and motion is not reduced; do not
  combine it with the grid-based `collapse` or with `collapse-folds`.
- `icon-crossfade` transitions opacity, filter and scale over 300ms under
  `@motion-safe`. Supply size, stacking, state and labels; hide the decorative
  stack from assistive technology and gate scale poses with `@motion-safe` too.
- Built-in durations: checkbox marks fade over 100ms with no delay; `swap` fades
  over 150ms, and `swap--rotate` or `swap--scale` move over 300ms; `filter`
  options fade over 150ms, skipped on keyboard focus. Reduced motion disables
  these and removes swap poses. With the input first, checked shows `swap-on`
  and indeterminate shows `swap-indeterminate` even while `swap--active`
  matches. Nested swaps keep their own state.

### Navigation and content groups

| Shortcut | Contract |
| --- | --- |
| `stat-group` | Columns keep their content width. Constrain the group so it scrolls, and give it an accessible name, `tabindex="0"` and `look-ring@focus-visible`. |
| `toolbar` | Bordered, padded, horizontally scrolling flex row; `toolbar-group` does not shrink; `toolbar-separator` sits directly inside and needs a border color. `toolbar--vertical` stacks groups and rotates direct separators; groups stay horizontal and nested toolbars keep their orientation. No ARIA role or arrow-key model is included: use a named fieldset, or add `role="toolbar"` with its keyboard model. |
| `choice-marker` | A hidden 16px in-flow icon slot; reveal it with your trigger. `menu-indicator` is the absolutely positioned equivalent. |
| `avatar-image` | Image fill, cover cropping and layering; inherits the `avatar` radius. Hide it and `avatar-fallback` with native `hidden`. `avatar-group--ring` replaces the direct avatars' borders with a 2px shadow ring (plain `avatar-group` keeps borders): supply `shadow-outline-color:neutral-100@[&_>_.avatar]`. A trailing `+3` reuses `avatar` with a label. |
| `progress` | The root `rd:*` shapes the native track, the fill and a direct `progress-indicator`; pill by default, `rd:0` squares all. |
| `breadcrumb-item` | Draws a separator only before a later non-hidden sibling. |
| `skeleton` | `rd:1x` regardless of siblings; override the root radius. Put sizing text inside a child, mark the container `aria-hidden="true"`, and keep a visible loading explanation outside it. |
| `calendar-*` | Native table month geometry; days are 36px below `sm` and 32px above. Do not compose `calendar-grid` with `table`. Dates, locale, selection colors and ARIA are yours. |
| `divider--block` | Automatic height for a vertical `hr`; long labels opt into `white-space:normal overflow-wrap:anywhere`. |
| `hero` | Bounded grid column; `hero-content` shrinks and wraps. Compose wrapping media and action rows yourself. |
| `dock` | A safe-area-aware minimum height that grows with wrapped labels; reserve the rendered height in page content. |
| `carousel` | Contains horizontal scrolling; `carousel--vertical` contains vertical scrolling. |
| `tooltip-content--*` | Placements `--top`, `--bottom`, `--inline-start`, `--inline-end`; the inline pair mirrors in RTL. |
| `textarea--autosize` | Disables manual resizing only where `field-sizing:content` is supported. |

The disclosure tree is `tree > tree-item > tree-disclosure > tree-summary + tree-branch`
on `ul > li > details > summary + ul`, with `role="list"` on the lists. Add a
right-pointing `tree-chevron` (reads its direct `details > summary`, mirrors in
RTL), `tree-icon` and `tree-label`; leaves use `tree-row tree-spacer`. Supply
branch border colors; names wrap. It is a nested list, not an ARIA tree.

### Site frame

`frame` splits `frame-side` and `frame-main` with `--frame-offset:0px`.
`site > site-main` keeps a `100svh` minimum and lets the direct main grow so
the footer stays at the bottom of short pages; `hero`, `navbar` and `footer`
stay independent compositions.

`site-section > site-content` draws aligned gutters and content edges with
pseudo-elements. Keep the content wrapper unpadded and pad its children. Set the
pseudo-element border colors yourself, because borders do not inherit color.
Inherited variables: `--site-content-width` (default `80rem`) and `--site-gutter`
(default `clamp(1rem, calc(18.75vw - 6rem), 3rem)`, capped at 25% of the section
per edge); override locally with `$site-content-width:[60rem] $site-gutter:1rem`.

`site-intro` centres its content with `gap:5`, a 48-unit minimum height and
padding 6 below `md` and 12 from `md`. `site-rule` is an empty full-width band
with a 3-unit minimum height and one bottom border; mark it `aria-hidden="true"`
or use an `hr`. Use site lines only on marketing pages and documentation homepages. Nest at
most one grid level; use ordinary grid when no lines are needed. Give lines
`neutral-500` in both modes and mark decorative line elements `aria-hidden="true"`.
A direct `site-cross` child of `site-grid` draws a 9px cross from two 1px lines,
inherits the grid border color, and centres on the intersection you position
with inset utilities. Mark the cross `aria-hidden="true"`; do not draw dashed
lines or lines through cells.

`site-grid > site-cell` starts with one column and takes ordinary
grid utilities for more; keep it gapless with unspanned cells so the one-pixel
seams stay continuous. The first grid directly inside `site-content` omits its
top rule and the last overlaps the section's bottom rule by one pixel; a
standalone grid keeps its top rule. Palette, typography and wrapping are yours.

```html
<section class="site-section border-color:neutral-500 border-color:neutral-500@::before border-color:neutral-500@::after">
  <div class="site-content border-color:neutral-500@::before border-color:neutral-500@::after">
    <div class="site-intro">Intro</div>
    <div class="site-grid grid-columns:[repeat(2,minmax(0,1fr))]@md border-color:neutral-500">
      <div class="site-cell border-color:neutral-500">First</div>
      <div class="site-cell border-color:neutral-500">Second</div>
      <span class="site-cross i-l:50% i-t:0 d:none d:block@md" aria-hidden="true"></span>
    </div>
  </div>
</section>
```

## Background patterns

Twelve complete classes (0.6.7+) paint repeating geometry with
`background-image` and, where listed, `background-size`. Enable `standard,official`
and write the class directly; no base class, modifier or helper exists. All
measurements are physical pixels that ignore RTL, writing mode, root font size
and `--spacing`. `P` and `N` are the two paints:

```text
P = var(--bg-pattern-primary-color, currentColor)
N = var(--bg-pattern-neutral-color, var(--bg-pattern-primary-color, currentColor))
```

| Class | Geometry | `background-size` |
| --- | --- | --- |
| `bg-pattern-checkerboard` | Conic P and transparent quarters | `64px 64px` |
| `bg-pattern-checkerboard-grid` | Two 1px P lines at each tile centre over an N checkerboard | `32px 32px,32px 32px,64px 64px` |
| `bg-pattern-crosshatch-art` | Four P hatches at 22.5, 67.5, 112.5 and 157.5deg; 1px stroke at 2 to 3px of each 8px period | unset |
| `bg-pattern-diagonal-stripes` | 45deg; 2px transparent then 2px P | unset |
| `bg-pattern-dense-hatch` | 135deg; 1px P in each 5px period | unset |
| `bg-pattern-diagonal` | 45deg; 1px P in each 12px period | unset |
| `bg-pattern-dot-grid` | Centred P dot, 1px core, transparent at 1.5px | `16px 16px` |
| `bg-pattern-fine-grain` | P at 25%/25% and N at 75%/75%; 0.75px cores, transparent at 1.2px | `6px 6px,6px 6px` |
| `bg-pattern-graph-paper` | Two 1px P lines at each tile centre | `20px 20px` |
| `bg-pattern-line-grid` | Horizontal P line at 12 to 13px of each 24px period | `100% 24px` |
| `bg-pattern-sparse-grain` | P at 28%/24% (1px core, transparent at 1.5px) and N at 72%/68% (0.85px core, transparent at 1.3px) | `72px 72px,96px 96px` |
| `bg-pattern-reverse-diagonal` | -45deg; 1px P in each 12px period | unset |

Only `checkerboard-grid`, `fine-grain` and `sparse-grain` use N. The paints are
plain inherited custom properties, declared nowhere by default, so the fallback
is the element's text color. Set them with variable utilities to keep text and
pattern colors independent:

```html
<section class="bg-pattern-checkerboard-grid $bg-pattern-primary-color:$color-primary-900 $bg-pattern-neutral-color:$color-neutral-500 bg-color:neutral-100 text-color:neutral-950 p:6">Content</section>
```

On-demand preflight follows the role variables these setters reference; with
preflight disabled, supply them. Palette and appearance changes repaint the
pattern through CSS. A child that changes P still inherits N; reset N to
`var(--bg-pattern-primary-color,currentColor)` to follow P. A non-color or empty
value invalidates the whole image instead of using its fallback. A transparent
P can leave an N layer visible; `bg-image:none` hides everything.

Surface, text, layout and state stay yours; the shortcuts add no shorthand,
mask, pseudo-element, position, isolation or DOM.

`bg-size:[24px_24px]` changes the tile period, not stroke widths or dot radii.
Hatches, diagonals and `line-grid` keep their internal gradient periods, so
other tile sizes can show seams. Image and size override independently:
`bg-image:none` keeps a size, and the five image-only patterns keep an earlier
size, so add `bg-size:auto` when switching to them. Match conditions on every
reset, and prefer explicit `none` or `auto` over `revert-layer`, which can
reveal the shortcut again:

```html
<div class="bg-pattern-graph-paper bg-size:[24px_24px]">24px grid</div>
<div class="bg-pattern-graph-paper bg-pattern-diagonal@md bg-size:auto@md">Grid, then diagonal from 1024px</div>
<div class="bg-pattern-graph-paper bg-image:none@md bg-size:auto@md">Cleared from 1024px</div>
```

Choose one pattern per state. Two pattern classes do not stack layers, class
text order is not CSS order, and `cn` keeps different pattern names; pick one
through a recipe variant. At equal specificity an ordinary utility wins over the
shortcut, and important beats ordinary. When both are important, the utility
wins with native layers off and the shortcut layer wins with native layers on.
Existing Aster components have their own [migration mapping](upgrading.md#background-patterns).

## Icons

See [Icons](icons.md) for the five bundled collections, names, sizing, color
modes, source scanning, accessibility and custom local collections.

## Code mockups

`mockup-code > mockup-code-header + mockup-code-body` keeps the title row
stationary while code scrolls. `mockup-code-title`, `mockup-code-language` and
`mockup-code-actions` sit in the header and wrap; the header follows the
surrounding direction and the body scrolls LTR. Put each `pre > code` directly
inside the body; rows share the longest line's width and reserve a 3ch prefix
column even without `data-prefix`. Give a scrollable body `role="region"`,
`tabindex="0"` and an accessible name, keep its focus outline visible, and
supply colors, line highlights and working actions. `mockup-code > pre` still
scrolls at the root; adopt the body part for aligned gutters.

## Long-form prose

`article` styles headings, paragraphs, links, quotations, rules, lists, inline
and block code, figures, media and tables with zero-specificity descendant
rules, a 65ch centred measure and 1.4 heading leading. Headings balance their
wrapping; body text does not. `article-hans` and `article-hant` are standalone
compositions for Simplified and Traditional Chinese: matching font stacks,
glyph selection, Han spacing, strict breaking, justification, ruby placement
and a 36em measure. Set `lang` on the content; fonts do not convert scripts.
All three use `overflow-wrap:anywhere` and own no colors, so supply code
backgrounds, border, link and caption colors.

```html
<article lang="zh-Hans" class="article-hans">...</article>
<article lang="zh-Hant" class="article-hant writing-mode:vertical-rl">...</article>
```

Utilities override the defaults (`font-size:3x@_h1`). Conditions apply to the
scope (`article@hover`, `article@dark`, `article-hans@md`); pseudo-element scopes emit
nothing. For vertical Chinese, wrap the article in your own horizontal scroll
container; code stays horizontal, and upright digits need an inline wrapper
with `text-combine-upright:all`. `data-teacss-article-exclude` on embedded UI
removes the whole subtree from descendant rules, including nested prose scopes,
while root typography still inherits. There is no `not-prose`, size, color or
invert variant.

## Catalogue

Commons:

```txt
accessibility  sr-only sr-visible
background     bg-pattern-checkerboard bg-pattern-checkerboard-grid bg-pattern-crosshatch-art bg-pattern-diagonal-stripes bg-pattern-dense-hatch bg-pattern-diagonal bg-pattern-dot-grid bg-pattern-fine-grain bg-pattern-graph-paper bg-pattern-line-grid bg-pattern-sparse-grain bg-pattern-reverse-diagonal
chevron        chevron-up chevron-down chevron-left chevron-right
content        content-wrap content-inline-bounds
control        choice-marker control-icon checkable-base control-base field-base compact
look           look-dimmed look-pressed look-faded look-faded-down look-shown look-offscreen-block-start look-offscreen-block-end look-offscreen-inline-start look-offscreen-inline-end look-ring look-ring-flat look-ring-inset look-ring-shadow look-ring-shadow-flat
layout         stack-row stack-row-inline stack-column center-flex center-flex-inline center-grid fill-flex fill-absolute fill-fixed scroll-x scroll-y scroll-inline scroll-block
media          media-cover media-contain media-fluid
overlay        overlay-bounds overlay-content
reset          reset-fieldset reset-heading reset-list reset-button reset-select reset-textarea reset-input reset-checkbox reset-radio
skeleton       skeleton
material       material-surface material-sunken material-tooltip material-menu material-dialog material-fullscreen
transition     icon-crossfade transition-none transition-all transition-colors transition-opacity transition-shadow transition-overlay transition-transform
typography     label-1x … label-9x prose-1x … prose-9x heading-1x … heading-9x and their -mono variants; text-balance text-pretty plain-list heading-inherit text-truncate
```

Layout commons: `stack-row` is `d:flex flex-direction:row ali:center`,
`stack-column` is `d:flex flex-direction:column`, `stack-row-inline` is the
inline-flex row; add `flex-wrap:wrap`, `juc:space-between` and `gap:` yourself.
`center-flex` and `center-flex-inline` set `d:flex` or `d:inline-flex` with
`ali:center juc:center`; `center-grid` is `d:grid pli:center`. `fill-flex` is
`flex:1 min-inline-size:0 min-block-size:0`; `fill-absolute` and `fill-fixed`
pair the position with `i:0`. `scroll-x`, `scroll-y`, `scroll-inline` and
`scroll-block` set a zero minimum on their axis with `auto` overflow and
`contain` overscroll. `media-cover` and `media-contain` are `d:block size:100%`
with the matching `object-fit:`, on the image or video itself; `media-fluid` is
`d:block inline-size:100% block-size:auto`. `content-wrap` is
`min-inline-size:0 overflow-wrap:anywhere`; `content-inline-bounds` is
`min-inline-size:0 max-inline-size:100%`. `transition-*` helpers stop under
reduced motion; prefer a property-specific one over `transition-all`.

Official radii use `rd:2x` for controls, `rd:1x` for small parts and `rd:4x`
for panels. Scale them with `--T-radius-factor`; see
[radius rules](design.md#radius-in-enterprise-software).

Components:

```txt
alert         alert alert-title alert-description
avatar        avatar avatar-image avatar-fallback avatar-group avatar-group--ring
badge         badge badge--link
breadcrumb    breadcrumb breadcrumb-list breadcrumb-item breadcrumb-link breadcrumb-link--current breadcrumb-current
btn           btn btn--primary btn--outline btn--neutral btn--minimal btn--general btn--success btn--warning btn--failure btn--large btn-spinner
calendar      calendar calendar-header calendar-grid calendar-weekday calendar-cell calendar-day
card          card card-header card-body card-footer card-title card-description card-action card-media card-overlay card--side
carousel      carousel-root carousel carousel--vertical carousel-item carousel-control carousel-control--start carousel-control--end
chat          chat chat--start chat--end chat-media chat-header chat-footer chat-bubble
checkbox      checkbox checkbox--checked checkbox--mixed checkbox-control checkbox-indicator checkbox-indicator-mixed
collapse      collapse collapse-title collapse-icon collapse-content collapse-folds collapse-marker-reset collapse-chevron collapse-motion collapse--open collapse-content--open collapse-icon--open collapse-chevron--open
divider       divider divider--block
dock          dock dock-item dock-item--current dock-label
dropdown      dropdown dropdown-panel dropdown-panel--popover dropdown-panel--floating dropdown-content dropdown--end dropdown--top
dropzone      dropzone dropzone--active dropzone-input dropzone-content dropzone-selection
empty         empty empty-header empty-media empty-title empty-description empty-content
fab           fab
color-input   color-input
field         field field-label field-hint input textarea field-group field-legend field-row field-error field-group--inline input-shell input-shell--grid input-affix input-affix--inline-start input-affix--inline-end input-affix--block-start input-affix--block-end floating-label textarea--autosize
file-input    file-input
filter        filter filter-reset filter-choice--collapsed
footer        footer footer--center footer-title
frame         frame frame-side frame-main
hero          hero hero-content hero-actions hero-decoration
indicator     indicator indicator-item indicator-item--start indicator-item--center indicator-item--end indicator-item--top indicator-item--middle indicator-item--bottom
join          join join--block join-separator join-text
kbd           kbd kbd-group
list          list list-row list-content list-media list-media--icon list-media--image list-title list-description list-col-wrap
listbox       listbox listbox-option listbox-group listbox-empty
loading       loading-shell loading
menu          menu menu--horizontal menu-item menu-action menu-indicator menu-label menu-submenu menu-separator menu-shortcut
meter         meter meter-header meter-value meter-track meter-indicator
mockup        mockup-code mockup-code-header mockup-code-title mockup-code-language mockup-code-actions mockup-code-body mockup-phone mockup-phone-camera mockup-phone-display
modal         modal modal-header modal-title modal-body modal-footer modal--motion modal--backdrop-motion
popover       popover popover-content popover-header popover-title popover-description popover-content--block-start popover-content--block-start-inline-start popover-content--block-start-inline-end popover-content--inline-end popover-content--inline-end-block-start popover-content--inline-end-block-end popover-content--block-end popover-content--block-end-inline-start popover-content--block-end-inline-end popover-content--inline-start popover-content--inline-start-block-start popover-content--inline-start-block-end
navbar        navbar navbar-brand navbar-start navbar-center navbar-end
otp           otp otp-slot otp-separator
pagination    pagination pagination-list pagination-item pagination-link pagination-ellipsis pagination-ellipsis-label
article       article article-hans article-hant
progress      progress progress-indicator progress-indicator--indeterminate
radio         radio radio--checked
range         range range--vertical
rating        rating
select        select select--customizable
sheet         sheet sheet-motion sheet--safe-area sheet--block-start sheet--inline-end sheet--block-end sheet--inline-start sheet--top sheet--right sheet--bottom sheet--left
site          site site-main site-section site-content site-intro site-grid site-cell site-rule site-cross
stat          stat-group stat-group--vertical stat-group--horizontal stat stat-title stat-value stat-description stat-figure stat-actions
status        status
steps         step-group step-group--vertical step step-row step-title step-content step-marker step-connector
swap          swap swap-on swap-off swap-indeterminate swap--active swap--rotate swap--scale
table         table-scroll table table-row table-body table-footer table-numeric table-caption table-sort table-sort--ascending table-sort--descending table--pin-rows table--pin-cols
tabs          tab-group tab-list tab-list--vertical tab tab-content
timeline      timeline timeline--vertical timeline-item timeline-start timeline-middle timeline-end timeline-box
toast         toast toast-list toast-motion toast--shown
toggle        toggle toggle--checked
toolbar       toolbar toolbar-group toolbar-separator toolbar--vertical
tooltip       tooltip tooltip-content tooltip-content--top tooltip-content--bottom tooltip-content--inline-start tooltip-content--inline-end tooltip-content--motion
tree          tree tree-item tree-disclosure tree-summary tree-branch tree-row tree-chevron tree-chevron--open tree-spacer tree-icon tree-label
```
