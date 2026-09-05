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

## Naming

```txt
block             card
block-part        card-header
block--modifier   card--side
```

Use `-` for an owned part and `--` for a structural variation on the same
element. A modifier is always used with its base or part.

Directional modifiers reuse Standard's direction codes instead of spelling
out CSS directions:

| Code | Meaning |
| --- | --- |
| `x`, `y` | physical horizontal and vertical axes |
| `a`, `c` | logical inline and block axes |
| `s`, `e` | inline start and inline end |
| `u`, `n` | block start and block end |
| `t`, `r`, `b`, `l` | physical top, right, bottom, and left edges |

For example, use `menu--a`, `divider--c`, `sheet--u`, and
`tooltip-content--s`. Compound popover placements concatenate their direction
codes with the primary side first, so `popover-content--ue` means block-start
with inline-end alignment. Do not insert another hyphen between the codes.
Semantic part names remain readable words: `navbar-start` and `timeline-end`
are parts, not directional modifiers.

The preset owns structure: layout, sizing, geometry, type metrics, interaction
mechanics, and color-independent motion. Applications own palette, tone,
emphasis, and alternate sizes.

Ordinary utilities emit after shortcuts and override declarations with equal
specificity. Repeat a shortcut's condition when overriding a conditional rule:

```html
<input class="input opacity:100@disabled" disabled />
```

## Catalogue

Commons:

```txt
accessibility  sr-only sr-visible
chevron       chevron-up chevron-down chevron-left chevron-right
control       control-icon control-disabled field-disabled checkable-base control-base field-base press-scale
layout        hstack inline-hstack vstack centered inline-centered scroll-x scroll-y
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
breadcrumbs   breadcrumbs breadcrumbs-list breadcrumbs-item breadcrumbs-link breadcrumbs-current
btn           btn
card          card card-header card-body card-footer card-title card-description card-action card-media card-overlay card--side
carousel      carousel-root carousel carousel--y carousel-item carousel-control carousel-control--s carousel-control--e carousel-control--t carousel-control--b
chat          chat chat--s chat--e chat-media chat-header chat-footer chat-bubble
checkbox      checkbox checkbox-control checkbox-indicator checkbox-indicator-mixed
collapse      collapse collapse-title collapse-icon collapse-content collapse-folds
divider       divider divider--c
dock          dock dock-item dock-label
dropdown      dropdown dropdown-panel dropdown-content dropdown--e dropdown--t
dropzone      dropzone dropzone-input dropzone-content dropzone-selection
empty         empty empty-header empty-media empty-title empty-description empty-content
fab           fab
field         field field-label field-hint input textarea field-group field-legend field-row field-error input-shell input-affix floating-label textarea--autosize
file-input    file-input
filter        filter filter-reset
footer        footer footer--center footer-title
hero          hero hero-content hero-actions hero-decoration
indicator     indicator indicator-item indicator-item--s indicator-item--center indicator-item--e indicator-item--t indicator-item--middle indicator-item--b
join          join join--c join-separator join-text
kbd           kbd kbd-group
list          list list-row list-content list-media list-media--icon list-media--image list-title list-description list-col-wrap
listbox       listbox listbox-option listbox-group listbox-empty
loading       loading-shell loading
menu          menu menu--a menu-item menu-action menu-indicator menu-label menu-submenu menu-separator menu-shortcut
meter         meter meter-header meter-value meter-track meter-indicator
mockup        mockup-code mockup-code-header mockup-code-title mockup-code-language mockup-code-actions mockup-phone mockup-phone-camera mockup-phone-display
modal         modal modal-header modal-title modal-body modal-footer modal--motion modal--backdrop-motion
popover       popover popover-content popover-header popover-title popover-description popover-content--u popover-content--us popover-content--ue popover-content--e popover-content--eu popover-content--en popover-content--n popover-content--ns popover-content--ne popover-content--s popover-content--su popover-content--sn
navbar        navbar navbar-brand navbar-start navbar-center navbar-end
otp           otp otp-slot otp-separator
pagination    pagination pagination-list pagination-item pagination-link pagination-ellipsis pagination-ellipsis-label
prose         prose
progress      progress progress-indicator progress-indicator--indeterminate
radio         radio
rail          rail rail-side rail-main
range         range range--y
rating        rating
select        select
sheet         sheet sheet--u sheet--e sheet--n sheet--s
stat          stats stats--c stats--a stat stat-title stat-value stat-desc stat-figure stat-actions
status        status
steps         steps steps--c step step-row step-title step-content step-marker step-connector
swap          swap swap-on swap-off swap-indeterminate swap--active swap--rotate swap--scale
table         table-scroll table table-row table-body table-footer table-numeric table-caption table--pin-rows table--pin-cols
tabs          tabs tab-list tab-list--c tab tab-content
timeline      timeline timeline--c timeline-item timeline-start timeline-middle timeline-end timeline-box
toast         toast toast-list toast-motion toast--t toast--middle toast--b
toggle        toggle
tooltip       tooltip tooltip-content tooltip-content--t tooltip-content--b tooltip-content--s tooltip-content--e tooltip-content--motion
```

The TypeScript authoring sources live in `src/commons` and `src/components`.
Typography helpers are in `typography.ts`. Every class has a Storybook specimen
under `shortcuts/commons/*` or `shortcuts/components/*`.

Pre-1.0. The generated TypeScript preset is the supported runtime contract.
