# @teacss/preset-shortcuts

An optional catalogue of structural component shortcuts. It lets applications
reuse semantic class names without repeating long utility strings.

## Usage

Select Standard and Shortcuts explicitly:

```css
@preset "standard";
@preset "shortcuts";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

Shortcuts does not enable Standard. Unused classes emit no CSS.

Programmatic consumers import `presetShortcuts` from
`@teacss/preset-shortcuts` or `teacss/preset-shortcuts`. The direct package
also exports `shortcuts` and `CustomShortcut`:

```ts
import type { CustomShortcut } from "@teacss/preset-shortcuts";

export const applicationShortcuts: CustomShortcut[] = [
  ["surface", ["p:4", "rd:2x"]],
];
```

Use the complete `presetShortcuts()` when installing the catalogue. If replacing
its `shortcuts` array programmatically, preserve the returned preset's other
fields: prose uses a private rule to keep descendant scope and ordering intact.

## Naming

```txt
block             card
block-part        card-header
block--modifier   card--side
```

Use `-` for an owned part and `--` for a structural variation on the same
element. A modifier is always used with its base or part.

Use a singular component base for one component family. Reserve plural bases
for compositions that group multiple instances of the singular component.

Component modifiers generally use complete, descriptive words such as
`carousel--vertical` and `sheet--block-start`.

Popover placement suffixes follow Standard's compact logical directions:
`u` = block-start, `n` = block-end, `s` = inline-start, `e` = inline-end.
The first letter selects the side; an optional second letter selects alignment
on the other axis, for example `popover-content--ue` (block-start, inline-end).
The twelve suffixes are `u`, `us`, `ue`, `e`, `eu`, `en`, `n`, `ns`, `ne`, `s`,
`su`, and `sn`. Use them with `popover-content`; logical placement and collision
flipping are unchanged. Previous long-form popover suffixes no longer generate
CSS. See [Popover placement naming](../../docs/knowledge/popover-placement-rename.md).

Tooltip placements are `tooltip-content--top`, `tooltip-content--bottom`,
`tooltip-content--inline-start`, and `tooltip-content--inline-end`. These follow the
logical inline axis and mirror in RTL.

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
and `card--side` media. Keep the paths `steps > step > step-row` and
`timeline > timeline-item`; connectors, markers, and content belong directly
inside their step row, while timeline parts and connecting `hr` elements
belong directly inside their item. Nested components retain their own layout
and state.

`toggle` supports width and height utility overrides using an inline-size
query container and a fixed `0.125rem` thumb gap. Keep a definite width and
height, zero track padding, and the container type when resizing it. Applications
still supply the thumb fill, for example `bg-color:current@::before`. In forced
colors, native inputs recover their native appearance; non-native switches keep
an outlined thumb. Applications remain responsible for labels and interaction.

Directional decorations and motion resolve RTL from the element's own
direction, including a self `dir` attribute and nested direction overrides.

`focus-proxy` gives a wrapper a native-style outline when a directly owned
`input`, `textarea`, or `select` matches `:focus-visible`. Use it when the native
control is visually hidden; `dropzone` and `swap` include it. It does not hide
the input, provide a label, or forward focus from a nested component.

`overlay-bounds` shares viewport width/height limits and contained scrolling
across dropdown, popover, and tooltip surfaces. Positioning, collision
avoidance, focus management, and palette remain application-owned.

`floating-label` keeps its label visible at rest, when filled, and when
disabled. It moves without shrinking the label; the placeholder is hidden
until focus to avoid overlapping the label. Supply an associated label and
an opaque label background that matches the input surface.

`rating` keeps unselected choices at 80% opacity and focused choices at full
opacity. Native inputs restore native appearance in forced colors. Shape a
decorative pseudo-element instead of clipping the input itself, and hide that
decoration in forced colors. Supply an additional score cue (text or outlined
versus filled glyphs) and verify contrast with the application's palette.

`transition-*` helpers stop transitions under reduced motion. Prefer a
property-specific helper over `transition-all`. `prose` restores unordered and
ordered list markers and link underlines after Standard's preflight.

## Long-form prose

`prose` covers headings h1–h6, paragraphs, links, quotations, rules, lists and
description lists, inline/block code, figures, media and tables. It supplies a
16px root type at the default theme scale, a 65ch logical reading measure and
inline centering. Ordinary utilities can change these defaults.

`prose-hans` and `prose-hant` are standalone script-specific compositions, not
owned parts or `--` modifiers. Each includes the semantic baseline and adds a
matching SC/TC font stack, simplified/traditional glyph selection, Han spacing,
strict line breaking, justification, ruby placement and a 36em inline measure.
Set `lang` on the content; font preferences do not convert text between scripts.

```html
<article lang="zh-Hans" class="prose-hans">...</article>
<article lang="zh-Hant" class="prose-hant writing-mode:vertical-rl">...</article>
```

Writing direction remains an ordinary utility. Code blocks stay horizontal
with margins that separate them in either flow; wrap the vertical article in
an application-owned scroll container. Digit combining requires explicit
inline wrappers with `text-combine-upright:all`.

Semantic descendant defaults have zero specificity. Conditions such as
`prose@hover`, `prose@dark` and `prose@md` apply to the scope, and pseudo-element
scopes emit no CSS. Targeted normal utilities override the defaults. Preserve
`data-teacss-article-exclude` on embedded UI: the whole subtree is excluded from
descendant rules, including nested prose scopes, but root typography inherits.

Prose owns no colors. Supply code backgrounds, border colors, link colors and
muted captions separately. No `not-prose`, size, color or invert variants exist.

## Catalogue

Commons:

```txt
accessibility  sr-only sr-visible focus-proxy
chevron       chevron-up chevron-down chevron-left chevron-right
control       control-icon control-disabled field-disabled checkable-base control-base field-base press-scale
layout        hstack inline-hstack vstack centered inline-centered scroll-x scroll-y
overlay       overlay-bounds
reset         reset-heading reset-list reset-button reset-select reset-textarea reset-input reset-checkbox reset-radio
skeleton      skeleton
transition    transition-none transition-all transition-colors transition-opacity transition-shadow transition-transform
typography    text-control text-label text-dense text-body text-description text-caption text-balance text-pretty text-eyebrow text-field plain-list heading-inherit truncate
```

Components:

```txt
alert         alert alert-title alert-description
avatar        avatar avatar-fallback avatars
badge         badge badge--link
breadcrumb    breadcrumb breadcrumb-list breadcrumb-item breadcrumb-link breadcrumb-current
btn           btn
card          card card-header card-body card-footer card-title card-description card-action card-media card-overlay card--side
carousel      carousel-root carousel carousel--vertical carousel-item carousel-control carousel-control--start carousel-control--end carousel-control--top carousel-control--bottom
chat          chat chat--start chat--end chat-media chat-header chat-footer chat-bubble
checkbox      checkbox checkbox-control checkbox-indicator checkbox-indicator-mixed
collapse      collapse collapse-title collapse-icon collapse-content collapse-folds
divider       divider divider--block
dock          dock dock-item dock-label
dropdown      dropdown dropdown-panel dropdown-content dropdown--end dropdown--top
dropzone      dropzone dropzone-input dropzone-content dropzone-selection
empty         empty empty-header empty-media empty-title empty-description empty-content
fab           fab
field         field field-label field-hint input textarea field-group field-legend field-row field-error input-shell input-affix floating-label textarea--autosize
file-input    file-input
filter        filter filter-reset
footer        footer footer--center footer-title
hero          hero hero-content hero-actions hero-decoration
indicator     indicator indicator-item indicator-item--start indicator-item--center indicator-item--end indicator-item--top indicator-item--middle indicator-item--bottom
join          join join--block join-separator join-text
kbd           kbd kbd-group
list          list list-row list-content list-media list-media--icon list-media--image list-title list-description list-col-wrap
listbox       listbox listbox-option listbox-group listbox-empty
loading       loading-shell loading
menu          menu menu--horizontal menu-item menu-action menu-indicator menu-label menu-submenu menu-separator menu-shortcut
meter         meter meter-header meter-value meter-track meter-indicator
mockup        mockup-code mockup-code-header mockup-code-title mockup-code-language mockup-code-actions mockup-phone mockup-phone-camera mockup-phone-display
modal         modal modal-header modal-title modal-body modal-footer modal--motion modal--backdrop-motion
popover       popover popover-content popover-header popover-title popover-description popover-content--u popover-content--us popover-content--ue popover-content--e popover-content--eu popover-content--en popover-content--n popover-content--ns popover-content--ne popover-content--s popover-content--su popover-content--sn
navbar        navbar navbar-brand navbar-start navbar-center navbar-end
otp           otp otp-slot otp-separator
pagination    pagination pagination-list pagination-item pagination-link pagination-ellipsis pagination-ellipsis-label
prose         prose prose-hans prose-hant
progress      progress progress-indicator progress-indicator--indeterminate
radio         radio
rail          rail rail-side rail-main
range         range range--vertical
rating        rating
select        select
sheet         sheet sheet--block-start sheet--inline-end sheet--block-end sheet--inline-start
stat          stats stats--vertical stats--horizontal stat stat-title stat-value stat-desc stat-figure stat-actions
status        status
steps         steps steps--vertical step step-row step-title step-content step-marker step-connector
swap          swap swap-on swap-off swap-indeterminate swap--active swap--rotate swap--scale
table         table-scroll table table-row table-body table-footer table-numeric table-caption table--pin-rows table--pin-cols
tabs          tabs tab-list tab-list--vertical tab tab-content
timeline      timeline timeline--vertical timeline-item timeline-start timeline-middle timeline-end timeline-box
toast         toast toast-list toast-motion toast--top toast--middle toast--bottom
toggle        toggle
tooltip       tooltip tooltip-content tooltip-content--top tooltip-content--bottom tooltip-content--inline-start tooltip-content--inline-end tooltip-content--motion
```

The TypeScript authoring sources live in `src/commons` and `src/components`.
Typography helpers are in `typography.ts`. Every class has a Storybook specimen
under `shortcuts/commons/*` or `shortcuts/components/*`.

Pre-1.0. The generated TypeScript preset is the supported runtime contract.
