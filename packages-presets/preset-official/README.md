# @teacss/preset-official

An optional catalogue of structural component and background geometry shortcuts. It lets applications
reuse semantic class names without repeating long utility strings.
Enable Standard for the seven role palettes, scales and preflight. Official adds
no theme tokens. Components use numbered role colors directly:

```html
<button class="btn btn--primary">
  Save changes
</button>
```

Primary creates emphasis. Neutral builds the interface. Semantic colors communicate state.

The roles are primary (ink), neutral (gray), focused (follows primary), success
(jade), warning (amber), failure (red), and general (blue). Declare available
palettes centrally with `@primary "red,blue";`, then select with
`data-css-primary="red"`. Components keep their color classes when the theme changes.

Neutral uses every step: 100/150 for page and subtle surfaces, 200/300/400 for
element, hover and pressed, 500/600/700 for borders, 800/850 for tertiary text,
900/950 for text. Primary appears as the brand face (800 with `000` text, 850
hovered, for brand graphics), the value (900 for links, icons, indicators
and checked fills, with `neutral-100` marks) and selection (200, 300 hovered, with 950 text).
States appear as the value (900), the soft badge (200 with 950 text) and the
strong face (900 with `neutral-100`, 950 hovered). Hover is neutral; only
selection is primary. Do not add background, hover or component color aliases.
Default `ink` makes 800/850 fills near-black in light mode and near-white in
dark mode; 200 remains a subtle surface. Changing the palette does not change
which step a component uses. Default neutral surfaces and text come from `gray`.
Focus outlines use `focused-900` with an explicit style and width. A palette
selection does not trigger focus. A neutral scrim uses `neutral-950/32`; its tint
follows the palette and mode. Existing spacing/radius/shadow scales are reused.
Disabling preflight leaves variable definitions to the application; on-demand
mode emits used dependencies.

## Usage

Use the recommended Standard, Icons, and Official starting set:

```css
@presets "standard,icons,official";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

Official does not enable Standard. Unused classes emit no CSS.
Standard preflight makes `hidden` take precedence over ordinary display styles,
including Official shortcuts, application utilities and inline styles. Remove
`hidden` to restore the current component state. `hidden="until-found"` restores
the tag's native display; discovery depends on the tag and browser. Use a `div`
or `section` container for discoverable content. With preflight disabled, supply
your own hiding rules. Modal/Sheet motion stops immediately while hidden; removing
hidden does not open a closed dialog or popover.
`tab`, `listbox-option`, `fab`, `step-marker`, `file-input`, `rating`, `toggle`
and `pagination-ellipsis` do not suppress text selection. `dropzone-content`
also permits selection while its native input retains pointer ownership. Native controls may
still limit selection themselves. If an
application adds dragging, scope any `user-select:none` to that interaction.
Swap only excludes inactive faces from selection; the visible face remains
selectable. Its decorative faces still need `aria-hidden` and a named control.
Swap fades over 150ms ease-out; `swap--rotate` (30°) and `swap--scale` (50%)
move over the same 150ms. Reduced motion disables all three transitions and removes
rotate/scale poses. Active and motion modifiers can have independent conditions.
Keep the native input before its direct faces: checked displays on, while
indeterminate displays mixed even when `swap--active` also matches. Nested swaps
keep their own state.

Checkbox marks use an undelayed 100ms opacity transition, disabled under
reduced motion. Checked and mixed shapes change without a drawing animation.
For sibling `checkbox-indicator` marks, set `data-css-peer` on the native input,
then place decorative, `aria-hidden` marks after it in the same wrapper.
Filter options use 150ms opacity/visibility feedback without scale animation; keyboard
focus and reduced motion disable the transition.

For Skeleton, put sizing text inside a child and mark the decorative container
`aria-hidden="true"`; transparent direct text can reappear in forced colors.
Its default `rd:1x` does not depend on sibling position; override the root radius
explicitly when a different outline is needed.
Keep a visible loading explanation outside it. Under reduced motion it keeps a
static `neutral-200` fill. Supply an outline in forced colors; do not put focusable controls
inside the placeholder or rely on CSS to hide sensitive content.

`reset-checkbox` and `reset-radio` remove native presentation. Add labelled
checked and focus feedback when using them, and restore native appearance in
forced colors if custom marks are hidden.

Native `progress` tracks and fills, and a direct `progress-indicator` child,
inherit the root radius. For example, `progress rd:0` makes both track and fill
square while the default remains pill-shaped.

Programmatic consumers import `presetOfficial` from
`@teacss/preset-official` or `teacss/preset-official`. The direct package
also exports `shortcuts` and `CustomShortcut`:

```ts
import type { CustomShortcut } from "@teacss/preset-official";

export const applicationShortcuts: CustomShortcut[] = [
  ["surface", ["p:4", "rd:2x"]],
];
```

Use the complete `presetOfficial()` when installing the catalogue. If replacing
its `shortcuts` array programmatically, preserve the returned preset's other
fields: article needs its rules.

## Naming

### Numbered typography

`label-Nx`, `prose-Nx` and `heading-Nx` (N = 1…9) each have a `-mono`
variant, for 54 names. Labels fit single lines, prose fits paragraphs, and
headings establish hierarchy. Sizes and tracking use the Standard scales.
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
Choose colors, wrapping and HTML heading levels separately.
`text-truncate` needs a `title` plus a keyboard and touch route to the full
text; otherwise let the text wrap.

```html
<h2 class="heading-4x heading-6x@md">Project overview</h2>
<p class="prose-3x">A paragraph with room between its lines.</p>
<span class="label-2x-mono">INV-0042</span>
```

### Reusable focus, disclosure and field fragments

`field-row` wraps long label words beside fixed controls (`overflow-wrap:anywhere`).
Override the wrapping utility when a different label policy is needed.

`calendar` supplies month geometry with `calendar-header`, `calendar-grid`,
`calendar-weekday`, `calendar-cell` and `calendar-day`. At default spacing,
days are 36px below `sm` and 32px above it. Use a native table with column
headers; navigation can reuse `btn` and its heading `label-2x`. Do not
compose `calendar-grid` with `table`, whose cell spacing is for data tables.
Date calculations, localization, selected/today colors, limits, form values
and keyboard behavior belong to the consumer. The shortcuts add no ARIA or
JavaScript; use `role="grid"` only with a complete grid keyboard model.
Native disabled and focus remain available; `aria-disabled` requires handlers
to block activation. Day borders and all other colors are consumer-owned.

`choice-marker` reserves a 16px in-flow icon slot at default spacing. The
marker starts hidden at `opacity:0%`, and the consumer supplies the trigger that
reveals it, for example `opacity:100@in-aria-[current=true]`. It includes a
reduced-motion safe opacity transition, not selection logic or a palette. Supply
an icon and `aria-hidden="true"` on the decorative marker. Unlike
`menu-indicator`, it is not absolutely positioned.

`color-input` styles native `input[type="color"]`: a 36px square below `sm`,
32px above it at the default spacing, with 4px padding and rounded engine
swatches. It retains native appearance, focus, picker and disabled behavior;
applications supply labels, value handling, border/background colors and a text
value when needed. Dimensions can be overridden, including the `sm` rules.
It is not a JavaScript color picker or a replacement for `input`.

### Button variants

Add one variant to `btn`. `btn--primary` is the main action; `btn--outline`,
`btn--neutral` and `btn--minimal` provide secondary treatments. State actions
use `btn--general`, `btn--success`, `btn--warning` or `btn--failure` with a
visible label. Variants use role steps, preserve a 1px border and never select
a physical palette. Text contrast is at least 4.5:1 in both modes, including hover and active,
with every built-in primary choice and default neutral and state palettes.

| Variant | Fill | Text | Border | Hover | Active |
| --- | --- | --- | --- | --- | --- |
| `btn--primary` | primary-900 | neutral-100 | transparent | primary-950 | primary-950, inset-shadow:1x |
| `btn--outline` | transparent | neutral-950 | neutral-600 | neutral-200 fill, neutral-700 border | neutral-300 fill |
| `btn--neutral` | neutral-200 | neutral-950 | transparent | neutral-300 | neutral-400 |
| `btn--minimal` | transparent | neutral-950 | transparent | neutral-200 | neutral-300 |
| `btn--general`, `btn--success`, `btn--warning`, `btn--failure` | role-900 | neutral-100 | transparent | role-950 | role-950, inset-shadow:1x |

Hover colors change over 100ms only on hover-capable devices. Pressed feedback
applies immediately without scaling. Focus uses `ring-solid`: a solid 2px `focused-900` outline.
`btn--large` sets a 48px minimum height, 24px inline padding and `label-4x`
for marketing. Application labels stay within 1x–3x; enlarge hit areas separately.
Ordinary controls retain their small-screen 16px text.

Use one primary action per view. Ordinary actions use outline in hairline and
neutral in layered surfaces; do not mix them in a group. Use minimal for Cancel.
State actions require nearby text explaining the same state and consequence,
without a primary beside them. Show why a disabled action is impossible.

For loading, mark busy and block duplicate activation immediately. The label
stays visible. Keep a direct `btn-spinner` child mounted: it reserves its space
beside the label and appears 500ms after `aria-busy` turns on, so the width does
not change. A spinner inserted in the same update as `aria-busy` appears at once.
Applications own timing, completion/error feedback and cleanup. Supply an
accessible status. `aria-busy` does not disable an action; use native `disabled`
or implement `aria-disabled` behavior in the controller. A busy button is not
dimmed by `disabled` or `aria-disabled`.

The following markup shows the pending state after the delay:

```html
<button class="btn btn--primary" aria-busy="true" disabled>
  <span>Save changes</span>
  <span class="btn-spinner" aria-hidden="true">…</span>
</button>
```

Ordinary buttons can contain text directly. `pressed` remains an opt-in
scale effect. Navbar brands and pagination links use pressed color changes.

### State looks

A look is how an element appears in one state, with no trigger. Append the
trigger your markup exposes: a native pseudo-class, an ARIA state or a framework
data attribute. Looks carry only motion and forced-colors guards; transitions,
pointer and cursor policy stay on the base.

| Look | Expands to |
| --- | --- |
| `dimmed` | `opacity:64` |
| `pressed` | `scale:96`, `scale:none` under reduced motion |
| `faded` / `faded-down` | `opacity:0` / plus `translate-y:1` |
| `shown` | `visibility:visible`, `opacity:100`, `pointer-events:auto` |
| `offscreen-block-start` / `-block-end` | `translate-y:-100%` / `100%` |
| `offscreen-inline-start` / `-inline-end` | `translate-x:-100%` / `100%`, mirrored in RTL |
| `ring` / `ring-flat` / `ring-inset` | native `outline-style:auto`, 2px width, 2px / 0px / -2px offset |
| `ring-solid` | solid 2px `focused-900` outline with a 2px offset; `btn`, `input`, `textarea`, `select`, `breadcrumb-link` and `pagination-link` take it on `:focus-visible` at zero specificity, so a ring on the same element replaces it; `input-shell` draws it when its direct input or textarea has keyboard focus |
| `ring-shadow` / `ring-shadow-flat` | 2px shadow ring with a 1px / 0px gap, native outline removed, solid `Highlight` outline in forced colors |

```html
<button class="btn ring@focus-visible">Native disabled and focus</button>
<button class="btn dimmed@data-disabled" data-disabled>Framework state</button>
<label class="input-shell ring-shadow@focus-within shadow-outline-color:focused-900">Search <input type="search"></label>
<label class="ring@[&:has(>:is(input,textarea,select):focus-visible)]"><input class="sr-only" type="checkbox">Wrapper ring</label>
```

Components compose the looks with their own native state, so native markup
needs nothing extra: `control-base`, `field-base` and `checkable-base` dim on
`:disabled` and `[aria-disabled]`, and `dropzone`, `swap` and `toggle` ring
their wrapper when the direct native input has keyboard focus. Components with a
state of their own name it `component--state`: `checkbox--checked`,
`checkbox--mixed`, `radio--checked`, `toggle--checked`, `collapse--open`,
`collapse-content--open`, `collapse-chevron--open`, `filter-choice--collapsed`
and `toast--shown`. A framework attaches them to its own attribute, for example
`radio radio--checked@data-checked`. ARIA selection is built in:
`aria-current="page"` on `menu-action`, `pagination-link` and `dock-item`;
`aria-selected` on `listbox-option` (revealing a direct `choice-marker`) and
`tab`; `aria-pressed` on `calendar-day` and on buttons directly inside `toolbar`,
`toolbar-group` or `filter`. Lists take a `primary-200` fill with `neutral-950`
text and a non-color cue (an underline, or a bar on `menu-action`); a selected
`tab` is raised inside its sunken `tab-list`. These parts are `hoverable`.
The current link's weight, the collapse
icon's turn, the drag border and an explicit field error are plain utilities on
the element itself: `font-weight:5x@aria-[current=page]` on `breadcrumb-link`, `rotate:180@in-data-open` on `collapse-icon`,
`border-style:solid@data-dragover` on `dropzone` and `vis:visible` on
`field-error`. `tree-chevron` turns itself under `details[open]`; a tree driven
by its own state writes `rotate:90@<condition>` on the chevron.
Across elements, use Standard relation conditions:
`collapse-content--open@in-data-open`, `opacity:100@peer-checked`.

The ring defaults to `currentColor` and the shadow ring's gap to **white**; set a
matching surface color on the same element for spaced rings. Colors stay
consumer-owned and must be checked against adjacent colors and forced colors.

Standard geometry utilities override normal and forced-colors declarations
separately; choose matching overrides for both when changing ring dimensions.

`collapse-marker-reset` removes summary markers without adding spacing.
`collapse-chevron` adds a CSS chevron to the summary, reading only its direct
`details[open]` owner. Every `chevron-*` shifts its rotated mark in its own frame so
the visible V stays centred in all four directions and through the open rotation;
the shift scales with `--spacing`. Overriding `transform` on `::after` removes it. `collapse-motion` belongs on native `details`: it animates
`::details-content` only with height-interpolation support and no reduced-motion
preference. Keep bodies in ordinary native flow. Do not combine it with the
grid-based `collapse` or the immediate `collapse-folds` hiding contract.

Text controls (`btn`, `input`, `file-input`, and `input-shell`) use responsive
minimum block sizes, with padding that leaves room for their text. At the default
root font and spacing, the single-line baseline remains 36px below `sm` and 32px
from `sm`. `compact` makes every control inside it 24px with 14/20 text at every
width: set it on a table, a toolbar or a single control. It sets
`--teacss-official-control-*` properties that `btn`, `input`, `file-input`,
`input-shell` (also `input-shell--grid`) and its affixes, `select`, `tab` and
`pagination-link` read; non-portalled popups
inside a compact region follow too. `comfortable` resets those properties, so a
region inside `compact` returns to the default metrics. An ordinary utility such
as `min-h:8` restores one control. `hit-area` adds a 44px touch target on coarse
pointers without changing the control's size. It draws the target with `::before`,
so do not put it on `toggle`, `checkbox` or `radio`, which already use that. Reducing
root `--spacing` reduces spacing while content can keep the control taller than
that minimum; font size and line height do not shrink.
`textarea` retains its 20-unit minimum. If an explicit height should be smaller
than a component's density floor, override `min-block-size:` as well and retain
enough space for its text.

`input-shell input-shell--grid` holds exactly one direct native input or
textarea in its centre. Direct `input-affix` children require one of
`input-affix--inline-start`, `input-affix--inline-end`,
`input-affix--block-start`, or `input-affix--block-end`. Inline edges follow RTL;
block addons span the shell. Keep DOM order consistent with reading/tab order,
provide an accessible name for the field, and retain native focus. Use a div
wrapper when addons contain buttons, not a wrapping label. Supply colors and
validation presentation. Addon controls are not disabled by CSS; implement
their behavior in the application. Existing inline shells are unchanged.

`field-group--inline` lays a fieldset out as a label-left entry form: labels
take up to 40% of the row and wrap anywhere, align to the control height (24px inside `compact`) and
end-align; controls, `field-hint` and `field-error` fill the second column;
`field-row` and `field-legend` span as expected. Each `field` becomes
`display:contents`, so backgrounds or borders written on it no longer render.
The parent's grid condition and each affix's edge condition are independent:
`input-shell--grid@md` composes with
`input-affix--block-start@!sm input-affix--inline-start@sm`.

Grid modifiers use compound direct-owner selectors. For example, override root
padding with `p:2@[.input-shell&]`; override an affix edge with a matching
`.input-shell.input-shell--grid > .input-affix` condition, including the actual
conditional grid class when used, or an explicit important utility.

### Field errors

Use one `.field` per logical field and place its `.field-error` directly inside,
after the control. Automatic visibility reads preceding direct input/textarea/select
controls and controls directly inside a preceding `.input-shell`, `.floating-label`,
or `.field-row`. Native `:user-invalid` and explicit `aria-invalid` activate it.
A direct custom-control wrapper may declare `aria-invalid` itself; arbitrary
wrapper descendants, affix controls and nested `.field`/`.field-group` do not
trigger the outer error.

```html
<div class="field">
  <label class="field-label" for="email">Email</label>
  <input id="email" class="input" aria-invalid="true" aria-describedby="email-error">
  <p id="email-error" class="field-error">Enter a valid email.</p>
</div>
```

Fields and checkable controls draw a `neutral-800` border by default; a
`border-color:` utility on the element replaces it. `input`, `textarea`, `select`
and `input-shell` take a `failure-900` border on `:user-invalid` or
`aria-invalid` (not `aria-invalid="false"`).

Hidden errors reserve space. Applications supply validation, error text and
accessible associations; use `vis:hidden` to suppress an automatic error, or
explicit visibility utilities for other structures.

### Trees and native select enhancement

`tree` is a plain nested list, not a JavaScript or ARIA tree widget. Compose
`tree > tree-item > tree-disclosure > tree-summary + tree-branch` using
`ul > li > details > summary + ul`. Use `role="list"` on the lists to preserve
list semantics when markers are removed. `tree-summary` includes row geometry,
marker reset and native focus. `tree-chevron` takes a right-pointing icon and
reads only its direct `details > summary.tree-summary` owner; closed arrows
mirror in RTL and motion runs only when motion-safe. `tree-spacer` aligns leaf
rows with sibling directories, `tree-icon` sizes decorative icons, and
`tree-label` allows long names to wrap. Branch lines are `neutral-500`; supply emphasis;
use links for navigation and do not add `role="tree"` without its keyboard model.

In a `role="treegrid"` table, `treegrid-label` indents a row header by its row's
`aria-level` (20px per level, up to level 16; set `--teacss-official-tree-level`
yourself for deeper rows) and
`treegrid-toggle` is the 20px expand button; a `tree-chevron` inside it turns with
the row's `aria-expanded`. As with `role="tree"`, supply the treegrid keyboard
model before you add the role.

The ordinary `select` indicator stays downward-pointing at inline-end in LTR,
RTL and nested direction overrides.

`select select--customizable` opts a native single-row select into
`appearance:base-select` for the control and `::picker(select)`. It only applies
when supported, outside forced-colors mode, and without `multiple` or any
`size` attribute. The original `select` and platform picker remain the fallback.
The browser retains focus, selection marks, keyboard handling, validation and
form submission/reset. Applications supply colors; picker height is capped at
20rem and the available anchor-positioning area minus 1rem, so native placement
can fit above or below the control. Options wrap. No scripted combobox or form
proxy is added.
The optional first-child `button > selectedcontent` gets a shrinking,
single-line label layout; keep that button inert and free of nested controls.
Prefer ordinary options without that optional button when form reset is needed:
the tested browser restored the native value but left `selectedcontent` text
stale, also on a platform-only page without TeaCSS. Verify this optional markup
in target browsers; the preset does not patch native DOM synchronization.
Always label the select and give options explicit values. Customize gated
rules with matching `select.select&:not([multiple]):not([size])` conditions.
Supporting browsers use an in-page picker instead of the mobile OS picker;
this is why the enhancement is opt-in. See the
[platform design](https://developer.chrome.com/blog/a-customizable-select).

### Avatar parts and groups

`avatar-image` explicitly supplies image fill, cover cropping, foreground layering,
and inherited radius. Existing `avatar img` styling remains supported. Hiding a
loading or failed image is the consumer's trigger, typically the native `hidden`
attribute; image loading/error detection and accessible names belong to the
consumer, and `avatar-fallback` hides the same way. For
one outer `role="img"` label, use empty image alt text and hide fallback text
from assistive technology to avoid duplicate names.
Both image and fallback inherit the `avatar` radius, including `rd:0` and `rd:4x`.

`avatar-group avatar-group--ring` replaces borders on direct `.avatar` children with a
2px decorative outer shadow ring, preserving image area. Supply
`shadow-outline-color:neutral-100@[&_>_.avatar]` on the group. Hidden avatar-group
children are skipped for overlap in both group forms; inline overlap mirrors in RTL. The ring
is decorative and may disappear in forced colors; it is not a focus indicator.
Existing `avatar-group` retains its border geometry. A trailing `+3` reuses `avatar`
with a meaningful accessible label; there is no separate count alias or size API.
Match the `.avatar-group` condition when overriding the modifier's child rules.

`breadcrumb-item` draws a separator only when a later non-`[hidden]` sibling
item exists. The final visible item has no trailing separator in LTR or RTL.
The rotated separator is shifted to its visual centre, mirrored in RTL.

### Toolbar structure

`toolbar` is a bordered, padded horizontal flex container with local horizontal
scrolling that clips menus as `card` does. `toolbar-group` keeps related controls
together without shrinking.
Verify focus scrolling in target browsers: partially visible controls may need
consumer-owned `scrollIntoView({ block: "nearest", inline: "nearest" })`, as the
specimen demonstrates. Root scroll padding matches its padding to leave space
for native focus outlines; keep both aligned when customizing spacing.
Put `toolbar-separator` directly inside its owning toolbar; its line is
`neutral-500`. `toolbar toolbar--vertical` stacks groups and rotates only its direct
separators to horizontal rules; nested toolbars keep their own orientation.
Groups remain horizontal in either orientation. Vertical layout does not impose
scrolling or height limits; consumers must accommodate wide groups on small screens.
`toolbar--block-start`, `toolbar--block-end`, `toolbar--inline-start` and
`toolbar--inline-end` dock the bar square to that edge of a `card` or another pane
that clips, with one line toward the content; use the inline pair with
`toolbar--vertical`. They take suffix conditions, and ordinary utilities such as
`border-n-width:0` or `rd:2x` override them.

These classes do not create ARIA roles, roving focus, arrow-key navigation or
selection state. Use a named fieldset for ordinary controls with native Tab order,
as the specimen does. Only add `role="toolbar"` when the application implements
the corresponding keyboard model and orientation semantics. Decorative separators
use `aria-hidden="true"`; colors and control sizes remain consumer-owned.

### Convention

`reset-fieldset` removes margins, padding, border width and minimum inline size.
Keep a native `fieldset` and `legend`: group naming, disabled inheritance and form
behavior remain native. This is a visual reset, not a form-value reset; style the
legend and spacing between controls separately.

`icon-crossfade` supplies a non-shrinking, non-interactive icon layer with a 150ms
opacity-only transition under `motion-safe`. Consumers supply icon size,
stacking and opacity values, without blur or scale. Put accessible
names/state on the controlling button and hide decorative icon stacks from AT.
It does not read copied/error/theme attributes or replace the existing `swap` API.

`dropdown-panel dropdown-panel--popover` is a native `popover` surface: hidden
until `:popover-open`, fixed position, zero margin and automatic insets. Supply
placement/anchoring yourself, matching `.dropdown-panel` specificity for utility
overrides. `dropdown-panel dropdown-panel--floating` uses `[hidden]` instead and
does not impose position. Do not combine the modes or put them on
`dropdown-content`. Neither supplies an ARIA menu or its keyboard model.
Runtime-mode consumers own dismissal and focus return; native mode uses the
Popover API. The base `dropdown-panel` remains independent of both modes.

`sheet-motion` is a standalone `[open]` transition fragment, already included by
`sheet`. The transition takes 150ms; direction modifiers add a 4px entry offset,
through the outer margin on logical sides and `translate` on physical sides.
It does not impose display, placement, slide direction, focus or backdrop.
Use native dialog state; setting opacity does not make closed content inert.
`sheet sheet--safe-area` opts into physical four-edge `max(1.5rem, env(...))`
padding. It preserves logical placement and requires the base on the same element.
Override its padding with matching `.sheet` specificity if needed.
`sheet--top`, `sheet--right`, `sheet--bottom` and `sheet--left` place a sheet on a
fixed viewport edge with the same placement and border as the logical sides in
LTR horizontal text, but never mirror with direction. Use the logical sides for
text-flow placement, including vertical writing modes: they size with
`inline-size`, `block-size` and `dvb`/`vi` units. Their safe-area padding reads
the horizontal insets, so vertical pages add `sheet--safe-area`. All eight edge
modifiers set `rd:0` because every corner touches a viewport edge. The base
`sheet` retains its dialog radius.

Layers follow one scale: parts inside content (avatar images, indicators, step
markers, joined controls, where focus sits above hover) use `z-index` 1-2, pinned
table columns 3, pinned table rows and the sticky modal footer 4, `dock` and `fab`
40, and dropdowns, tooltips and toasts 50. Put your own layers in the same bands.

```txt
block             card
block-part        card-header
block--modifier   card--side
```

Use `-` for an owned part and `--` for a structural variation on the same
element. A modifier is always used with its base or part.

Use a singular base for each component family and `-group` for collections:
`avatar-group`, `stat-group`, `kbd-group`, `tab-group`, `step-group`.
Existing part names such as `hero-actions` and `tab-list` remain unchanged.

Component modifiers use complete, descriptive words such as
`carousel--vertical`, `sheet--block-start`, and
`popover-content--block-start-inline-end`. Standard's compact direction values
belong to atomic utilities; they are not abbreviations for component names.

Popover placement modifiers try the requested side, its axis flip, then
`span-all` when neither side fits. The final fallback uses the full anchor grid
while preserving viewport caps and scrolling; it may overlap the trigger.
Placements resolve with `self-` keywords against the popover's own direction, so
start and end follow RTL even though a top-layer popover's containing block is the
root. Each modifier keeps the 2-step gap on its placement axis and sets the cross
axis margin to 0, so `*-start`/`*-end` placements align flush with the anchor edge.
These margins match `.popover-content` specificity, above the base and the UA
popover margin; override them the same way, for example `m-block:4@[.popover-content&]`.

`modal` bounds its grid column and wraps long text. Padding is `p:4` below sm,
`p:6` from sm; the sticky footer follows the same spacing scale for padding,
insets and negative margins. Customizing `--spacing` keeps them aligned. If
overriding the modal's padding directly, also adjust footer geometry. Supply its
background and allow long action labels to wrap so scrolled text does not show through.
In Sheet, a static footer can clear modal footer insets, margins and block-end
padding at both the base and sm breakpoints.

`carousel` contains scrolling on the horizontal axis; `carousel--vertical`
reuses `scroll-y` to contain vertical scrolling and allow block-axis shrinking.
Both pad `p:1 scroll-p:1`, so an edge item's focus ring stays in view without a
negative margin; `tab-list` does the same. `carousel--paged` turns the carousel
into a clipped grid with no scroll snapping, for a consumer that renders only the
current item; pair it with `carousel-nav` for Previous and Next
and `carousel-position` for a tabular "Item 1 of 4" the consumer announces.

Icon slots take an `svg` or an Icons glyph, an element whose class list has a
token starting with `icon:`: `alert`, `alert-title`, `badge`, `control-icon` and
the controls built on it (`btn`, `tab`, `menu-action`, `listbox-option`,
`join-text`), `dock-item`, `kbd`, `list-media--icon` and `menu-indicator`. A slot
sizes an `svg` with width and height and a glyph with `font-size`, so
`font-size:24px` or `w:5 h:5` on the glyph still wins. Write the `icon:` token
itself on the glyph; a shortcut that expands to it is not recognized.

`alert--general`, `alert--success`, `alert--warning` and `alert--failure` give an
`alert` a role-900 border, title and leading icon. The title may be a direct child
or grouped once with the description, which leaves the action its own column; a
nested alert keeps its own colors. The description and any action keep their own
colors, so pair a failure alert with `btn--failure`.

`link` is an inline text link: `primary-900` text, an underline, `primary-950` on
hover and the solid keyboard ring at zero specificity. `loading--delayed` keeps a
spinner invisible for its first 500ms, so a quick response never shows it.

`textarea--autosize` disables manual resizing only when `field-sizing:content`
is supported; otherwise the base textarea retains vertical manual resizing.

`step-content` wraps long unbroken text within its column without widening
the progress sequence. Consumers can override `overflow-wrap` when needed.

Tooltip placements are `tooltip-content--top`, `tooltip-content--bottom`,
`tooltip-content--inline-start`, and `tooltip-content--inline-end`. These follow the
logical inline axis and mirror in RTL. With anchor positioning, tips whose direction
matches `<html>`'s anchor to `tooltip` and flip to stay on screen; inset utilities no
longer place them, so place a bare `tooltip-content` yourself.

The preset owns structure: layout, sizing, geometry, type metrics, interaction
mechanics, and color-independent motion. Applications own palette, tone,
emphasis, and alternate sizes.

Ordinary utilities emit after shortcuts and override declarations with equal
specificity. Repeat a shortcut's condition when overriding a conditional rule:

```html
<input class="input opacity:100@disabled" disabled />
```

Some modifiers use a compound selector to win over their base. For example,
`card--side` sets direction through `.card.card--side`; an unconditional
`flex-direction:column` cannot override it. Match the base condition instead:

```html
<div class="card card--side flex-direction:column@[.card&]">...</div>
```

Keep `dropdown-content` directly inside its `dropdown` root. Likewise,
`collapse-title` belongs directly inside `collapse`, and `collapse-icon`
directly inside that title. These ownership boundaries keep outer modifiers
and open states from affecting nested components.

The same direct ownership applies to `chat` media/bubbles, `swap` inputs/faces,
and `card--side` media. Keep the paths `step-group > step > step-row` and
`timeline > timeline-item`; connectors, markers, and content belong directly
inside their step row, while timeline parts and connecting `hr` elements
belong directly inside their item. Step connectors and markers draw
`neutral-500` borders; timeline `hr` connectors and `join-separator` fill with
`neutral-500`, and `bg-color:` on the element recolours them. Nested components
retain their own layout and state.

`card-media` sizes only direct `img`, `video`, `picture` and `svg` media, plus
the direct `img` inside a direct `picture`. Icons and nested media inside
`card-overlay` keep their own sizes. In side cards, the direct `picture` and
its image fill the media height, including images with intrinsic size attributes.

`card` clips its content to its corners with `overflow:clip`, so it is not a
scroll container and sticky children pin to the page. A menu or tip opened inside
it is a native `popover` element with `dropdown-panel--popover` or
`popover-content`, which renders in the top layer; `dropdown-content` and a
bare `tooltip-content` stay clipped. A focusable child at the card edge, such as
`a.card-media`, takes `ring-inset@focus-visible` so the clip keeps its ring.
A card keeps its content height, so one whose body scrolls inside a fixed-height
grid or flex slot takes `min-h:0`.

`tab-group` uses a shrinkable grid column so `tab-list` can scroll within a narrow
container. Preserve the tab strip's overflow and reveal the selected tab when
keyboard navigation changes it. `tab-list--vertical` retains its column layout.

Vertical step connectors share the marker's grid center in LTR and RTL;
only their block-axis translation connects them to the preceding marker.
Steps, Timeline and Toolbar direction modifiers apply their root and part changes
together, including suffix conditions such as `step-group--vertical@md`.
Affected part defaults have lower specificity than the modifier. Ordinary utilities
can override static, responsive and root-pseudo direction rules on Step rows and
connectors, Timeline start/end parts, and Toolbar separators. Timeline `hr` rules
and group/peer prefixes retain higher specificity; match it or use explicit `!`.

`list-content` grows from a `12ch` flex basis and permits word breaking, so
narrow rows can move the content below adjacent media instead of clipping it.
Override its `flex:` or `overflow-wrap:` utilities for consumer-specific layouts.

`filter` reads selection and keyboard focus only from its direct options.
Wrapped rows use spacing step 2, matching the inline option spacing; override
the row spacing with `gap-row:` utilities when a different density is needed.
The keyboard-focused option skips its entrance transition so its ring appears immediately.
Place `filter-reset` directly inside that filter; wrapped inputs and nested
filters do not drive its collapsing or reset visibility. Checkboxes (or
`data-filter-mode="multiple"`) keep multi-select choices visible. Keep
`menu-indicator` directly inside its `menu-action`. The marker starts hidden at
`opacity:0%`, and the consumer supplies the trigger that reveals it, for example
`opacity:100@in-aria-[checked=true]` on the indicator.

`table` sets 14/20 text, 4px block and 12px inline cell padding and 12px header
text, and floors every cell at a 32px row plus the row line. Rows stay one step
taller than the controls in them: `compact` on the table, or on one cell, makes
its controls 24px with 4px above and below, and text rows match their height.
`table-cell--pinned` and the `table--pin-cols` cells take `bg-color:inherit`, so a
pinned cell on an opaque row shows the row's fill as other cells scroll under it.
`table-sort` is a `<button type="button">` inside a sortable header, which keeps
`aria-sort`: the button fills the cell, reserves the inline end for a 12px chevron
at 40% opacity, and reads the direction from the header:
`table-sort table-sort--ascending@in-aria-[sort=ascending]
table-sort--descending@in-aria-[sort=descending]`. A selected row takes
`table-row--selected` (a 4px `primary-900` bar on its first cell, `Highlight` in
forced colors) with its fill, for example `table-row--selected@aria-selected
bg-color:primary-200@aria-selected`; an editable cell takes `ring-inset@focus-within`.
Table pinning follows `table > thead/tbody/tfoot > tr > cell` ownership.
`table-row` draws `neutral-500` borders on its direct cells; nested tables keep their own
pinning and row separators. Base table typography still flows into content.

`toggle` supports width and height utility overrides using an inline-size
query container and a fixed `0.125rem` thumb gap. Keep a definite width and
height, zero track padding, and the container type when resizing it. Applications
still supply the thumb fill, for example `bg-color:current@::before`. In forced
colors, native inputs recover their native appearance; non-native switches keep
an outlined thumb. Applications remain responsible for labels and interaction.

Non-native `checkbox` / `radio` elements carry their own forced-color fills:
`Canvas` on the control and `CanvasText` for its border and mark (`::after` for
Checkbox, `::before` for Radio). Keep `forced-color-adjust:auto`; normal-theme
colors remain application-owned, and native inputs retain their browser fallback.

Directional decorations and motion resolve RTL from the element's own
direction, including a self `dir` attribute and nested direction overrides.

A wrapper shows the ring when its direct native `input`, `textarea` or
`select` has keyboard focus: `ring@[&:has(>:is(input,textarea,select):focus-visible)]`.
Use it when the native control is visually hidden; `dropzone`, `swap` and
`toggle` compose it. It does not hide the input, provide a label or forward focus
from a nested component. A wrapping
toggle label keeps its native input directly inside the track so keyboard
focus outlines the visible control rather than the zero-sized input. Its checked
appearance also reads only a direct input, never a nested component's selection.
Its disabled opacity and cursor follow that input's native `:disabled` state,
including disabled fieldsets and the first-legend exception.

`overlay-bounds` shares viewport width/height limits and contained scrolling
across dropdown, popover, and tooltip surfaces. Positioning, collision
avoidance, focus management, and palette remain application-owned.
`overlay-content` independently supplies `d:flex flex-direction:column gap:4 p:4`.
It follows `--spacing` and belongs on inner content; it supplies no surface,
visibility, positioning, scroll limits or interaction. Give padding one owner:

```html
<div popover class="popover-content p:0 gap:0">
  <div class="overlay-content">...</div>
</div>
```

For a framework Viewport that already owns padding and width deduction, place
`overlay-content p:0` inside its current panel. Do not put this unconditional
flex class on the native Popover element or change current/previous panel spacing.
HoverCard and grid-menu bodies need their existing distinct layout.
Astro and React own their recipes, variants, colors, DOM and controllers;
Official shares CSS shortcuts and provides no common recipe.
Dropdown panels/content have a minimum inline size of spacing step 32, capped by
the viewport minus 2rem; the default minimum is 128px when space permits.

`floating-label` keeps its label visible at rest, when filled, and when
disabled. It moves without shrinking the label; the placeholder is hidden
until focus to avoid overlapping the label. Supply an associated label and
an opaque label background that matches the input surface.

`rating` draws unselected choices in `neutral-600` (`GrayText` in forced colors)
at 80% opacity, and focused or selected choices at full opacity. Native inputs restore native appearance in forced colors. Shape a
decorative pseudo-element instead of clipping the input itself, and hide that
decoration in forced colors. Supply an additional score cue (text or outlined
versus filled glyphs) and verify contrast with the application's palette.

`otp` is `otp > input.otp-input + otp-slots[aria-hidden] > otp-slot`: one input
holds the whole code. Without `data-ready` on `otp` the input is a spaced text
field and the slots are hidden. A script sets `data-ready`, which turns the input
into an invisible overlay over the slots, and copies the digits and `data-active`
into the slots.

`btn`, `menu-action` and `pagination-link` wrap a label that does not fit and grow
past their minimum height; `control-base` stays within its container. A `tab`
keeps one line in its scrolling `tab-list`. Unbreakable words need `content-wrap`.

`transition-*` helpers stop transitions under reduced motion. Prefer a
property-specific helper over `transition-all`. `article` restores unordered and
ordered list markers and link underlines after Standard's preflight.

## Layout, media, content and surfaces

Layout follows text flow: `stack-row` is `d:flex flex-direction:row ali:center`,
`stack-column` is `d:flex flex-direction:column`, and `stack-row-inline` uses
`d:inline-flex` with the same row and alignment. Flex row/column follow the
container's writing mode. Add `flex-wrap:wrap`, `juc:space-between`
and `gap:` explicitly when needed.

`center-flex` sets `d:flex ali:center juc:center`, and `center-flex-inline`
sets `d:inline-flex ali:center juc:center`; `center-grid` sets `d:grid pli:center`.
Do not add a separate `d:flex`.
These combinations align content within existing space; they do not establish
container dimensions. The `-inline` endings describe the outer display type.

`fill-flex` combines `flex:1 min-inline-size:0 min-block-size:0` for a flex item.
`fill-absolute` and `fill-fixed` combine the corresponding position with `i:0`;
the consumer supplies the containing block. `scroll-x/y` use the physical
minimum width/height, overflow and overscroll axes. `scroll-inline/block` use
the matching logical axes. All scrolling combinations use `auto` overflow and
`contain` overscroll; supply the size constraint and accessible keyboard access.

Apply media combinations to the image or video itself, including the `img`
inside a `picture`. `media-cover` and `media-contain` combine `d:block size:100%`
with their respective `object-fit:`. Their parent must provide resolvable sizes
on both logical axes. `media-fluid` is `d:block inline-size:100% block-size:auto`;
it preserves intrinsic sizing on the block axis and may enlarge small images.

`content-wrap` is `min-inline-size:0 overflow-wrap:anywhere`; it does not cancel
`white-space:nowrap`. `content-inline-bounds` is `min-inline-size:0 max-inline-size:100%`;
it neither forces full width nor guarantees that padding, margins or content
cannot overflow. Combine them when both behaviors are needed.

### Surfaces

The page uses `bg-color:neutral-100`.

| Surface | Fill | Border | Shadow | Radius |
| --- | --- | --- | --- | --- |
| `surface-panel` | neutral-100 | neutral-500 | none | 4x |
| `surface-sunken` | neutral-150 | transparent | none | component-owned |
| `surface-tooltip` | neutral-100 | transparent; neutral-500 in dark | 2x | 3x |
| `surface-menu` | neutral-100 | neutral-500 | 4x | 4x |
| `surface-dialog` | neutral-100 | transparent; neutral-500 in dark | 5x | 4x |
| `surface-fullscreen` | neutral-100 | transparent; neutral-500 in dark | 6x | 6x |

All six keep a 1px border, including transparent borders, and a visible border
in forced colors. Surfaces set no text color, padding, layout or hover state.
Interactive cards can add `border-color:neutral-600@hover@hover-hover`.
Cards, stat groups, timeline boxes, calendars, dropzones and alerts use panel;
toolbars, tab lists and code mockups use sunken. Dropdowns and popovers use
menu, modals and sheets use dialog, and tooltips use tooltip. `scrim`, 60%
black in both modes, backs the `modal` and `sheet` `::backdrop`. Choose one surface before
merging classes; `cn` does not resolve different surface names.

Dark outer shadows use `--shadow-ambient`; `shadow-color:` overrides it.

Official corners follow the entry's `@radius` step (default `medium`): controls,
fields, dock items, joined text and tooltips `rd:3x`; panels, cards, menus,
dialogs, `tab-list` and `tab-content` `rd:4x`; small parts such as badges, kbd,
checkboxes and tree rows `rd:1x`; `surface-fullscreen` `rd:6x`. Rows, options,
tabs and toolbar buttons inside a `p:1` panel derive theirs as
`rd:[calc(var(--radius-4x)_-_var(--spacing)_-_1px)]`, so outer radius = inner
radius + padding + border at every step; a negative result draws a square
corner. Table cells, the inner corners of `join`, docked sheets and toolbars,
and the input inside `input-shell` stay square. Pills use `rd:9999px` and
circles `rd:50%`. Write `rd:Nx` in markup; `$radius-*` belongs in CSS templates.

Materials use Standard role colors and radius variables. With preflight disabled,
the application supplies those variables and the border baseline.

Choose one complete mode before calling `cn`. Different shortcut names remain
independent: `media-cover media-contain` and `surface-menu surface-panel` both
survive merging, and class text order does not choose the CSS winner. Ordinary
utilities override ordinary shortcut defaults at equal specificity. When both
are important, utilities win with native layers disabled; the shortcut layer
wins with native layers enabled because important layer priority reverses.
Repeat the shortcut condition when overriding a conditional declaration.

## Background patterns

Version 0.6.7 adds the following 12 shortcuts. Enable `standard,official` and use a complete
class name directly in HTML. No JavaScript helper or base class is required.

`P` and `N` below describe the primary and second paint, not extra CSS variables.
Gradient layers are listed from front to back. All measurements are physical,
fixed pixels; RTL, writing mode, root font size and `--spacing` do not change them.

| Complete class | Geometry and paint | Default `background-size` |
| --- | --- | --- |
| `bg-pattern-checkerboard` | Conic checkerboard, alternating P and transparent quarters | `64px 64px` |
| `bg-pattern-checkerboard-grid` | Two orthogonal 1px P lines at each tile center over an N checkerboard | `32px 32px,32px 32px,64px 64px` |
| `bg-pattern-crosshatch-art` | Four P hatches at 22.5/67.5/112.5/157.5deg; 1px stroke at 2–3px of each 8px period | Not set |
| `bg-pattern-diagonal-stripes` | 45deg; 2px transparent, then 2px P, repeating | Not set |
| `bg-pattern-dense-hatch` | 135deg; 1px P in each 5px period | Not set |
| `bg-pattern-diagonal` | 45deg; 1px P in each 12px period | Not set |
| `bg-pattern-dot-grid` | Centred P circle: 1px core, transparent at radius 1.5px | `16px 16px` |
| `bg-pattern-fine-grain` | P at 25%/25%, N at 75%/75%; both 0.75px cores, transparent at 1.2px | `6px 6px,6px 6px` |
| `bg-pattern-graph-paper` | Two orthogonal 1px P lines at each tile center | `20px 20px` |
| `bg-pattern-line-grid` | Horizontal P line at 12–13px of each 24px period, transparent elsewhere | `100% 24px` |
| `bg-pattern-sparse-grain` | P at 28%/24%: 1px core, transparent at 1.5px; N at 72%/68%: 0.85px core, transparent at 1.3px | `72px 72px,96px 96px` |
| `bg-pattern-reverse-diagonal` | -45deg; 1px P in each 12px period | Not set |

The grid strokes start halfway through each tile to leave its edges clear.
A 24px graph-paper override places its 1px lines at 12px. Existing background
position and arbitrary clipping can still put a line at a container edge.

Each shortcut supplies only `background-image` and, where listed, `background-size`.
Consumers own the surface color, text color, layout, content and interaction.
There is no background shorthand, mask, pseudo-element, positioning, isolation
or extra DOM. Existing repeat, position, origin, clip and attachment still apply.
No base `bg-pattern`, `bg-pattern--*` modifiers, `bg-pattern:*` rule or legacy
prefix aliases exist. `letter-grid`, `fading-hatch`, `honeycomb` and
`concentric-squares` are not members of this catalogue.

### Local paint inputs

Both inputs are optional and use the complete supplied color, including alpha.
Official adds no mixing or opacity. Their names do not bind them to global
primary/neutral roles; choose those roles explicitly when desired.

| Input | Expression used directly in each image |
| --- | --- |
| P | `var(--bg-pattern-primary-color,currentColor)` |
| N | `var(--bg-pattern-neutral-color,var(--bg-pattern-primary-color,currentColor))` |

N is used only by checkerboard-grid, fine-grain and sparse-grain. No pattern
input is declared on `:root`/`html`, registered with `@property`, or cached in an
inherited intermediate variable. The fallback reads the painted element's text
color. Use existing variable setters to retain independent text and pattern colors:

```html
<section class="bg-pattern-checkerboard-grid $bg-pattern-primary-color:$color-primary-900 $bg-pattern-neutral-color:$color-neutral-500 bg-color:neutral-100 text-color:neutral-950 p:6">
  Pattern paint follows the selected role palettes.
</section>
```

These setters emit local `--bg-pattern-primary-color:var(--color-primary-900)`
and `--bg-pattern-neutral-color:var(--color-neutral-500)` declarations. On-demand
preflight follows their role dependencies; disabled preflight requires the
application to supply the role variables. Palette and appearance changes update
the paint through CSS without regenerating the pattern.

Inputs inherit normally. Changing a child's P does not remove inherited N;
reset N locally to `var(--bg-pattern-primary-color,currentColor)` to follow P.
Missing inputs use the fallbacks; a defined non-color or empty value can invalidate
the entire image at computed-value time instead of using its fallback. A transparent
P can leave an N layer visible; use `bg-image:none` to hide the whole image.

### Size, overrides and switching

`bg-size` changes tile size. For graph-paper, dot-grid, checkerboard,
checkerboard-grid, fine-grain and sparse-grain it changes the tile period without
scaling fixed stroke widths or dot radii. Repeating hatches, diagonals and line-grid
keep their internal gradient periods; changing the tile size can introduce seams.
For example, a 48px-high line-grid tile still contains two 24px line periods.

```html
<div class="bg-pattern-graph-paper bg-size:[24px_24px]">24px grid</div>
<div class="bg-pattern-graph-paper bg-pattern-dot-grid@md">Grid, then dots</div>
<div class="bg-pattern-graph-paper bg-pattern-diagonal@md bg-size:auto@md">Grid, then diagonal</div>
<div class="bg-pattern-graph-paper bg-image:none@md bg-size:auto@md">Clear image and size at md</div>
```

The default `md` starts at 1024px. Image and size override independently:
`bg-image:none` leaves size intact; the five image-only patterns also leave a
previous size intact. Supply `bg-size:auto` when switching to their natural image
size. Match conditions on each reset. `revert-layer` can reveal the shortcut
again; use explicit `none`/`auto` to remove its effect.

Choose one pattern per state. Multiple pattern classes do not combine image
layers; class text order is not CSS output order, and `cn` preserves different
pattern names instead of merging them. Use variants to choose one in a recipe.
At equal specificity, normal utilities override normal shortcuts. Important beats
normal; when both are important, utilities win without native layers, while the
shortcut layer wins with native layers because important layer order reverses.

### Aster migration boundary

Eleven existing Pattern variants can reuse their same-named Official geometry
while preserving their existing paint: checkerboard, checkerboard-grid,
crosshatch-art, diagonal-stripes, dense-hatch, diagonal, dot-grid, fine-grain,
graph-paper, sparse-grain and reverse-diagonal. Preserve both layer colors for
the three two-paint members. The grid-line phase is intentionally updated:
checkerboard-grid, graph-paper and letter-grid use the centered lines described
above; their periods and paint mixtures stay unchanged.

The twelfth eligible variant, Aster `letter-grid`, uses `bg-pattern-graph-paper`
with `bg-size:[24px_24px,24px_24px]` and its existing local
`--background-pattern-line` fallback/mixing. This local Aster input does not become
an Official alias. Aster's honeycomb, concentric-squares, fading-hatch and original
line-grid remain local: Official line-grid is a new transparent horizontal design,
without the original 168deg surface gradient. All 16 Aster Pattern variants,
their defaults, slots, attributes, hidden behavior and caller overrides remain;
all 20 Gradient variants are outside this migration. This catalogue does not
provide or migrate framework recipes automatically.

## Site layout

The `site` family shares a page frame across headers, sections and footers.
`site` has a `100svh` minimum height; a direct `site-main` child grows to keep
the footer at the bottom of short pages. Use semantic elements as appropriate.

Keep `site-content` directly inside `site-section`. Five tracks provide an
edge gutter, flexible side space, bounded content, flexible space, and an end
gutter. Each section owns its full-width bottom rule. Non-interactive pseudo-
elements draw the gutter and content edges without consuming content width.
Keep the content wrapper unpadded; pad its children to preserve aligned edges.

Consumers can set inherited CSS variables on a shared ancestor:

| Variable | Default |
| --- | --- |
| `--site-content-width` | `80rem` |
| `--site-gutter` | `clamp(1rem, calc(18.75vw - 6rem), 3rem)` |

The gutter is capped at 25% of each section's width for narrow containers.
Nested scopes can override either variable. For example,
`$site-content-width:[60rem] $site-gutter:1rem` changes the frame locally.

`site-intro` centres its content with gap 5, a 48-unit minimum height (192px
at the default spacing), and padding 6 → 12 at `md` (24px → 48px). It grows
with content. `site-rule` is an empty, full-width separator band: minimum
height 3 (12px) and one bottom border. Use `aria-hidden="true"` for decoration
or an `hr` for a thematic break; height utilities can override either minimum.

Use site lines only on marketing pages and documentation homepages. Nest at
most one grid level; use ordinary grid when no lines are needed. Lines are
`neutral-500`; `border-color:` on `site-section` recolours the frame, its
content edges and the grids inside it. A standalone `site-grid` keeps its own
colour. Mark decorative line elements `aria-hidden="true"`.
A direct `site-cross` child of `site-grid` draws a 9px cross from two 1px lines,
inherits the grid border color, and centres on the intersection you position
with inset utilities. Mark the cross `aria-hidden="true"`; do not draw dashed
lines or lines through cells.

`site-grid > site-cell` starts with one column; ordinary grid utilities choose
columns and breakpoints. The grid owns top/start borders; cells own bottom/end
borders. Keep it gapless with unspanned cells for continuous one-pixel seams.
A first grid directly in `site-section > site-content` omits its top border;
a last grid overlaps the section's bottom rule by one pixel. Standalone grids
keep their top border and have no negative margin. Use one grid per content
wrapper when it should meet section edges.

```html
<section class="site-section">
  <div class="site-content">
    <div class="site-intro">Content grows beyond the minimum height.</div>
    <div class="site-grid grid-columns:[repeat(2,minmax(0,1fr))]@md">
      <div class="site-cell">First</div>
      <div class="site-cell">Second</div>
      <span class="site-cross i-l:50% i-t:0 d:none d:block@md" aria-hidden="true"></span>
    </div>
  </div>
</section>
```

Colors, typography, word-breaking and column counts remain consumer-owned.
Color pseudo-element borders explicitly; borders do not inherit color.
Avoid clipping focus outlines. Existing `hero`, `navbar`, `footer`, and `frame`
remain independent compositions. No decorative hatch, node or ruler is included.

## Code mockups

Use `mockup-code > mockup-code-header + mockup-code-body` to keep metadata
stationary while code scrolls. Titles wrap rather than being truncated; the header
follows the surrounding direction and the code body remains LTR. Put each
`pre > code` directly inside the body. Rows share the longest line's width,
including highlights, and reserve a 3ch prefix column even without `data-prefix`.
The compact header has a 10-spacing-unit minimum height and grows with content.

Give a scrollable body `tabindex="0"`, `role="region"`, and an accessible name
using `aria-labelledby` or `aria-label`. Preserve its visible focus outline.
Applications supply colors, optional line highlights, and working actions.
Allow long action labels to wrap with consumer sizing and whitespace utilities.
Prefixes are presentation, not a substitute for meaningful code or status text.
Legacy `mockup-code > pre` markup still scrolls at the root; adopt the body
part for aligned gutters and a stationary header.

## Long-form prose

`article` covers headings h1–h6, paragraphs, links, quotations, rules, lists and
description lists, inline/block code, figures, media and tables. It supplies a
16px root type at the default theme scale, a 65ch logical reading measure and
inline centering. Ordinary utilities can change these defaults.
Headings use unitless 1.4 line height across all three Prose variants (1.25 on
`h1` and `h2`, which also take -0.01em letter spacing; Chinese headings keep
normal letter spacing).
Only headings opt into balanced wrapping; body text does not impose `pretty`.
Use `text-wrap:pretty` explicitly for short descriptions when desired.

`article-hans` and `article-hant` are standalone script-specific compositions, not
owned parts or `--` modifiers. Each includes the semantic baseline and adds a
matching SC/TC font stack, simplified/traditional glyph selection, Han spacing,
strict line breaking, justification, ruby placement and a 36em inline measure.
Like the base, they use `overflow-wrap:anywhere` so mixed Latin tokens do not
force narrow tables wider when text is enlarged.
Set `lang` on the content; font preferences do not convert text between scripts.

```html
<article lang="zh-Hans" class="article-hans">...</article>
<article lang="zh-Hant" class="article-hant writing-mode:vertical-rl">...</article>
```

Writing direction remains an ordinary utility. Code blocks stay horizontal
with margins that separate them in either flow; wrap the vertical article in
an application-owned scroll container. Digit combining requires explicit
inline wrappers with `text-combine-upright:all`.

Semantic descendant defaults have zero specificity. Conditions such as
`article@hover`, `article@dark` and `article@md` apply to the scope, and pseudo-element
scopes emit no CSS. Targeted normal utilities override the defaults. Preserve
`data-teacss-article-exclude` on embedded UI: the whole subtree is excluded from
descendant rules, including nested prose scopes, but root typography inherits.

Article owns no colors. Supply code backgrounds, border colors, link colors and
muted captions separately. No `not-prose`, size, color or invert variants exist.

## Catalogue

`dock` has a safe-area-aware minimum height, not a fixed height; long labels
wrap and increase it. Reserve its actual rendered height in page content to
keep the final content reachable. The preset supplies no measurement runtime.

`hero` bounds its shared grid column; `hero-content` shrinks and wraps long
text. Compose wrapping media rows and bounded multiline actions when needed;
direction and palette remain consumer-owned.

`stat-group` columns retain their content width to prevent adjacent metrics from
overlapping. Constrain the group to enable scrolling; supply an accessible name,
`tabindex="0"` and `ring@focus-visible` for keyboard access. Colors and responsive text
or direction changes remain consumer-owned.

Commons:

```txt
accessibility  sr-only sr-visible
background-pattern bg-pattern-checkerboard bg-pattern-checkerboard-grid bg-pattern-crosshatch-art bg-pattern-diagonal-stripes bg-pattern-dense-hatch bg-pattern-diagonal bg-pattern-dot-grid bg-pattern-fine-grain bg-pattern-graph-paper bg-pattern-line-grid bg-pattern-sparse-grain bg-pattern-reverse-diagonal
chevron       chevron-up chevron-down chevron-left chevron-right
content       content-wrap content-inline-bounds
control       choice-marker control-icon checkable-base control-base field-base hit-area comfortable compact
look          dimmed pressed faded faded-down shown offscreen-block-start offscreen-block-end offscreen-inline-start offscreen-inline-end ring ring-flat ring-inset ring-solid ring-shadow ring-shadow-flat
layout        stack-row stack-row-inline stack-column center-flex center-flex-inline center-grid fill-flex fill-absolute fill-fixed scroll-x scroll-y scroll-inline scroll-block
media         media-cover media-contain media-fluid
overlay       overlay-bounds overlay-content
reset         reset-fieldset reset-heading reset-list reset-button reset-select reset-textarea reset-input reset-checkbox reset-radio
skeleton      skeleton
material       surface-panel surface-sunken surface-tooltip surface-menu surface-dialog surface-fullscreen
transition    icon-crossfade transition-none transition-all transition-colors transition-opacity transition-shadow transition-overlay transition-transform
typography     label-1x … label-9x prose-1x … prose-9x heading-1x … heading-9x and their -mono variants; text-balance text-pretty plain-list heading-inherit text-truncate
```

Components:

`range` retains native thumb, track and keyboard behavior, with a 2px solid
keyboard-focus outline offset by 2px. The browser supplies its outline color
(falling back to current text color); the preset sets no outline color, and
consumers must keep the full perimeter visible and contrasting with adjacent
surfaces. Keyboard focus restores full opacity, including focusable
ARIA-disabled inputs. Native vertical Home/End behavior can differ between browsers.

`divider--block` restores automatic height for vertical native `<hr>` elements.
Long divider labels can opt into `white-space:normal overflow-wrap:anywhere`.
Divider lines are `neutral-500`, not the text color; `border-color:` on the
divider recolours both.

```txt
alert         alert alert-title alert-description alert--general alert--success alert--warning alert--failure
avatar        avatar avatar-image avatar-fallback avatar-group avatar-group--ring
badge         badge badge--link
breadcrumb    breadcrumb breadcrumb-list breadcrumb-item breadcrumb-link breadcrumb-current
btn           btn btn--primary btn--outline btn--neutral btn--minimal btn--general btn--success btn--warning btn--failure btn--large btn-spinner
calendar      calendar calendar-header calendar-grid calendar-weekday calendar-cell calendar-day
card          card card-header card-body card-footer card-title card-description card-action card-media card-overlay card--side
carousel      carousel-root carousel carousel--vertical carousel-item carousel-control carousel-control--start carousel-control--end carousel--paged carousel-nav carousel-position
chat          chat chat--start chat--end chat-media chat-header chat-footer chat-bubble
checkbox      checkbox checkbox--checked checkbox--mixed checkbox-control checkbox-indicator checkbox-indicator-mixed
collapse      collapse collapse-title collapse-icon collapse-content collapse-folds collapse-marker-reset collapse-chevron collapse-motion collapse--open collapse-content--open collapse-chevron--open
divider       divider divider--block
dock          dock dock-item dock-label
dropdown      dropdown dropdown-panel dropdown-panel--popover dropdown-panel--floating dropdown-content dropdown--end dropdown--top
dropzone      dropzone dropzone-input dropzone-content dropzone-selection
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
link          link
list          list list-row list-content list-media list-media--icon list-media--image list-title list-description list-col-wrap
listbox       listbox listbox-option listbox-group listbox-empty
loading       loading-shell loading loading--delayed
menu          menu menu--horizontal menu-item menu-action menu-indicator menu-label menu-submenu menu-separator menu-shortcut
meter         meter meter-header meter-value meter-track meter-indicator
mockup        mockup-code mockup-code-header mockup-code-title mockup-code-language mockup-code-actions mockup-code-body mockup-phone mockup-phone-camera mockup-phone-display
modal         modal modal-header modal-title modal-body modal-footer modal--motion modal--backdrop-motion
popover       popover popover-content popover-header popover-title popover-description popover-content--block-start popover-content--block-start-inline-start popover-content--block-start-inline-end popover-content--inline-end popover-content--inline-end-block-start popover-content--inline-end-block-end popover-content--block-end popover-content--block-end-inline-start popover-content--block-end-inline-end popover-content--inline-start popover-content--inline-start-block-start popover-content--inline-start-block-end
navbar        navbar navbar-brand navbar-start navbar-center navbar-end
otp           otp otp-input otp-slots otp-slot otp-separator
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
table         table-scroll table table-row table-row--selected table-body table-footer table-numeric table-caption table-sort table-sort--ascending table-sort--descending table--pin-rows table--pin-cols
tabs          tab-group tab-list tab-list--vertical tab tab-content
timeline      timeline timeline--vertical timeline-item timeline-start timeline-middle timeline-end timeline-box
toast         toast toast-list toast-motion toast--shown
toggle        toggle toggle--checked
toolbar       toolbar toolbar-group toolbar-separator toolbar--block-start toolbar--block-end toolbar--inline-start toolbar--inline-end toolbar--vertical toolbar--wrap
tooltip       tooltip tooltip-content tooltip-content--top tooltip-content--bottom tooltip-content--inline-start tooltip-content--inline-end tooltip-content--motion
tree          tree tree-item tree-disclosure tree-summary tree-branch tree-row tree-chevron tree-spacer tree-icon tree-label treegrid-label treegrid-toggle
```

The TypeScript authoring sources live in `src/commons` and `src/components`.
Typography helpers are in `typography.ts`. Every class has a Storybook specimen
under `official/commons/*` or `official/components/*`.

Pre-1.0. The generated TypeScript preset is the supported runtime contract.
