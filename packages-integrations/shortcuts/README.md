# @teacss/shortcuts

The shared structure layer for TeaCSS: semantic classes authored as `@shortcut`
declarations in `.css`, so consumers compose named structure instead of
repeating long utility strings.

This README is the package usage contract. The repository-wide TeaCSS contract
lives in `docs/proposals/v00-teacss.md`.

## Naming

The catalogue uses three forms:

```txt
block             card
block-part        card-header   card-body   card-title
block--modifier   card--side    chat--start
```

Use `-` for a child the block owns and `--` for a structural variation on the
same element. A modifier always appears beside its base or part class; for example,
`card card--side` and `carousel-control carousel-control--start`.

Colour, tone, emphasis, alternate sizes, and other presentation variants do not get
modifier names such as `card--primary` or `btn--ghost`. Compose those utilities through
`cn`:

```tsx
import { cn } from "teacss";

<button className={cn("btn", size === "sm" && "h:8 h:7@sm p-x:2.5 gap:1.5", className)} />;
```

That works because the shortcuts group is emitted before the utilities group, so two
rules of equal specificity resolve in the utility's favour. It is source order, not
`@layer` — the built stylesheet contains zero `@layer` at-rules — and the difference
has one consequence worth knowing before you override anything:

**A utility beats a structural class only when it carries the same condition.** A
shortcut's conditional declaration compiles to a compound selector that outranks an
unconditional utility outright:

```tsx
<input className="input opacity:100" disabled />            // 64%: .input:disabled is (0,2,0)
<input className="input opacity:100@disabled" disabled />   // 100%: ties, and wins on order
```

Repeat the condition; never reach for specificity by hand. This applies to every
condition a shortcut carries — `:disabled`, `[aria-disabled]`, `[open]`, `:hover`.

Names are **unprefixed**, which has a cost worth knowing about. TeaCSS extracts bare
words from scanned source, so an ordinary string that happens to equal a class name
emits that class. Excluding stories and tests alone is not a complete remedy: the same
names can also appear in data-slot values, directory names, props, or prose. A prefix
is the only comprehensive remedy, and it costs the plain daisyUI spelling.

## Scope: structure only

A class here sets what would be identical under any palette or theme.

| in | out |
| --- | --- |
| layout, box model, sizing, position, overflow | any `*-color`, backgrounds, fills |
| geometry — radius, border **width** | border **colour**, shadows that carry tone |
| type **metrics** — size, leading, weight | families, decorative treatments |
| interaction structure — hit area, `pointer-events`, `cursor`, disabled | focus **colour** |
| motion — transforms and timing, with a reduced-motion fallback | colour transitions |

Three calls worth stating, because they sit on the line:

- **Type metrics are in.** `text-control` pairs a font size with the leading that
  belongs to it. Nothing about it changes when the palette does, and it is the single
  most repeated fragment in both repos.
- **Motion is in**, where it is transform and timing. `press-scale` carries no colour
  and collapses under `prefers-reduced-motion`.
- **Focus rings are out, for now.** The ring's width and offset are structure but its
  colour is not, and a ring with no colour renders nothing — a class that silently
  does its job badly is worse than no class. They return when the colour token
  contract is settled.

  That decision has a corollary the catalogue must keep: **shipping no ring means
  having no right to remove the browser's.** Measured on a focused `btn`,
  `:focus-visible` matches and `outline-style` resolves to `auto` — a visible ring,
  for free, and zero library selectors suppress an outline in the built stylesheet.
  The trap is astra's `control-base`, which composes
  `focus-ring`, whose first token is `outline-style:none`. Strip the colour from that
  and keep the reset, and every control loses its focus indicator with nothing
  failing. The guard suite rejects `outline:none` and `outline-style:none` outright.

## Geometry the two repos already share

Radius was checked rather than assumed. Surfaces already agree exactly; controls do
not:

| | reactsim | astrosim | this library |
| --- | --- | --- | --- |
| card, modal | `$radius-2xl` = 1rem | `6x` = 1rem | `6x` — matches both |
| button, input | `$radius-lg` = 0.625rem | `4x` = 0.5rem | `4x` — matches astrosim |

The library uses the preset scale, so reactsim's controls move by 2px when they
migrate. reactsim's `--radius` base of 0.625rem has no preset counterpart at all,
which is what makes that difference irreducible rather than a spelling choice.

## Consuming it

Import the barrel **relatively**. A bare package specifier does not resolve and fails
silently — TeaCSS `@import` is a path resolve plus a file stat, with no module
resolution:

```css
@import "./node_modules/@teacss/shortcuts/src/index.css";   /* published */
@import "./packages-integrations/shortcuts/src/index.css";                /* workspace */
```

The barrel registers the whole CSS catalogue through `@source`. `@teacss/config`
0.4.7 documents the mechanism: a matched `.css` file registers its `@shortcut`
declarations. Entry directives stay entry-scoped and the entry and its `@import`s win
name conflicts.
Registration crosses the `@import`; the usage-scan set does not, which is why a
consumer pays only for the classes it actually writes.

Measured, not assumed: commenting the two globs out and rebuilding drops `.hstack`,
`.plain-list`, `.card`, `.field`, `.input`, `.modal` and `.textarea` to zero emitted rules.
Those two lines register the complete catalogue, including the Standard-derived
shortcuts now owned by `commons`. Foundational stacks and horizontal scrolling stay in
`layout.css`; list and heading normalization, type metrics, balanced wrapping, and
truncation live in `typography.css`. Shared control foundations, accessibility,
chevrons, resets, skeletons, and transitions each have a focused file.

Keep the barrel minimal for a second reason: `@import` content is inlined into the
emitted stylesheet, so ordinary CSS in this file reaches the output verbatim. The
`@source` directives are consumed at build time and shortcut bodies remain on-demand.

## Guardrails

`src/index.test.ts` runs under `bun test` and is the only thing standing between a
catalogue edit and a stylesheet that quietly does less than it says. Every failure it
catches is otherwise silent:

| assertion | the silent failure it turns into a red test |
| --- | --- |
| the barrel registers every `.css` file, including commons shortcuts | a new file or broken glob unregisters shortcuts with no error |
| commons generates with Standard shortcuts removed | the local stylesheet still depends on the upstream shortcut bundle |
| an empty consumer emits no library shortcuts | a safelist or test sentinel leaks unused CSS into every consumer |
| no shortcut ends in a size suffix | component-owned sizes drift back into the shared structural vocabulary |
| every shortcut generates CSS, with no unmatched token | a misspelled token inside a body only warns to console, and `unmatched:"error"` cannot gate it |
| every animated shortcut stops under reduced motion | a newly animated placeholder or control ignores the user's motion preference |
| no body carries colour | the scope boundary, enforced rather than remembered |
| no body uses group syntax | `{a;b}@c` is dropped inside a shortcut body |
| nesting stays a rung under the cap | overflow past 5 rungs is silent truncation |
| no body pairs `@max-<name>` with `@<name>` | maximum queries are inclusive, so both match at the breakpoint |
| no body uses a physical direction property | RTL breaks in the locales least likely to be reviewed here |
| no body suppresses the focus outline | the package ships no ring, so it may not remove the browser's |
| every shortcut appears in a story | "documented" is a claim until something checks it |
| an override of a ramped property is re-asserted at every breakpoint | else the composed base's media rule wins above it |
| a modifier that redeclares its base's property actually wins | equal specificity resolves by emission order, which the author does not control |
| no body composes `control-disabled` and then writes a native-disabled cursor | `pointer-events:none` removes the native disabled pointer target, so the cursor is dead and a `field-row` shows `pointer` over a disabled box |
| every value the preset names is spelled the preset's way | `rd:[calc(infinity_*_1px)]` and `rd:9999px` emit the same CSS; two spellings for one thing is how a catalogue stops being predictable |
| spacing is written on the numeric scale, never `Nx` | `p:6x` and `p:8` are both 2rem; the catalogue writes the second everywhere |

Each was negative-tested: breaking a glob, smuggling in a colour token, misspelling a
token, reverting the textarea fix, unscoping `card--side`, and adding an `m-l:` each turn
the suite red.

The last two guards exist because the same defect shipped three times. A modifier that
redeclares a property its base also sets ties on specificity, and the winner is emission
order — which is not the alphabetical class order it looks like, because the emitted CSS
groups rules by declaration. `stats--vertical` rendered as a row, `card--side` as a column,
and `carousel--vertical` could not scroll; all three were measured in a browser, and all
three now scope to `.base&`. The guard resolves the cascade the way a browser does rather
than reasoning about order, and it takes its list of which classes actually meet on one
element from the stories, so a part like `dock-item` is not mistaken for a modifier.

The RTL guard is static, so here is the measurement behind it. With `dir="rtl"`, a
`join`'s first child moves from x=544 to x=671 and its radius flips from
`8px 0 0 8px` to `0 8px 8px 0` — the group mirrors exactly, because every
direction-dependent token in the catalogue is logical. One `m-l:` would end that
silently.

The suite resolves the library against a bare preset plus its own barrel, not against
the workspace entry. A shortcut that only compiles against this repo's `@custom` block
fails here rather than on the Astro side later.

## The catalogue

The catalogue combines Standard-derived commons shortcuts with component families.
The commons stylesheets own accessibility, control foundations, chevrons, foundational
layout, list and heading normalization, type metrics, reset profiles, skeletons,
truncation, and transitions. Standard remains responsible for TeaCSS rules, vocabulary,
theme, and syntax. The component catalogue is built against daisyUI's documented class
names and filtered through the scope table above — so a component that is entirely
appearance or JavaScript ships nothing here, and a class that only sets colour is simply
absent.

Component modifiers use a double hyphen on the element they modify: `card--side`,
`carousel--vertical`, and `carousel-control--start`. Structural parts keep a single
hyphen: `card-title`, `carousel-item`, and `carousel-control`. A modifier is always
used alongside its base or part class on the same element.

The former programmatic reset profiles used raw declarations in a dedicated `resets`
layer. CSS `@shortcut` accepts token strings only, so the local reset profiles use
Standard longhand utilities and live in the ordinary `shortcuts` layer. This keeps them
on-demand and removes the runtime preset module; direct utilities still emit later and
override them.

```txt
  commons/accessibility  sr-only sr-visible
  commons/chevron       chevron-up chevron-down chevron-left chevron-right
  commons/control       control-icon control-disabled field-disabled checkable-base control-base field-base press-scale
  commons/layout        hstack inline-hstack vstack centered inline-centered scroll-x scroll-y
  commons/reset         reset-heading reset-list reset-button reset-select reset-textarea reset-input reset-checkbox reset-radio
  commons/skeleton      skeleton
  commons/transition    transition-none transition-all transition-colors transition-opacity transition-shadow transition-transform
  commons/typography    text-control text-label text-dense text-body text-description text-caption text-balance text-pretty text-eyebrow text-field plain-list heading-inherit truncate

  alert         alert alert-title alert-description
  avatar        avatar avatar-fallback avatars
  badge         badge badge--link
  breadcrumbs   breadcrumbs breadcrumbs-list breadcrumbs-item breadcrumbs-link breadcrumbs-current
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
  meter         meter meter-header meter-value meter-track meter-indicator
  menu          menu menu--horizontal menu-item menu-action menu-indicator menu-label menu-submenu menu-separator menu-shortcut
  mockup        mockup-code mockup-code-header mockup-code-title mockup-code-language mockup-code-actions mockup-phone mockup-phone-camera mockup-phone-display
  modal         modal modal-header modal-title modal-body modal-footer modal--motion modal--backdrop-motion
  popover       popover popover-content popover-header popover-title popover-description popover-content--block-start popover-content--block-start-inline-start popover-content--block-start-inline-end popover-content--inline-end popover-content--inline-end-block-start popover-content--inline-end-block-end popover-content--block-end popover-content--block-end-inline-start popover-content--block-end-inline-end popover-content--inline-start popover-content--inline-start-block-start popover-content--inline-start-block-end
  navbar        navbar navbar-brand navbar-start navbar-center navbar-end
  otp           otp otp-slot otp-separator
  pagination    pagination pagination-list pagination-item pagination-link pagination-ellipsis pagination-ellipsis-label
  prose         prose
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

Where the spelling diverges from daisyUI, it is recorded rather than silent:

| here | daisyUI | why |
| --- | --- | --- |
| `rail` `rail-side` `rail-main` | `drawer` `drawer-side` `drawer-content` | only the docked half ships; `drawer` stays free for the panel that opens |
| `divider--block` `join--block` | `divider-vertical` `join-vertical` | `--block` means `flex-direction:column` in both |
| `tooltip-content--inline-start` `tooltip-content--inline-end` | `tooltip-left` `tooltip-right` | daisyUI spends `tooltip-start`/`tooltip-end` on cross-axis alignment in the same component |
| `field-group` `field-legend` | `fieldset` `fieldset-legend` | `field` already means daisyUI's single labelled field |
| `input-shell` | `input` | `input` is the bare box; the shell is the label that wraps it |
| `chat-media` | `chat-image` | the slot can hold any leading media, matching `card-media` and `list-media` |

## Spelling

TeaCSS's vocabulary is closed and explicit, and the catalogue writes each value one way —
the preset's way where the preset has one, because two spellings that emit the same CSS
are two names for one thing. Where a bracket survives it is because the prefix has no form
for the value: a `calc()`, a multi-value track list, a `polygon()`.

| value | written | not |
| --- | --- | --- |
| pill | `rd:9999px` | `rd:[calc(infinity_*_1px)]` |
| circle | `rd:50%` | `rd:[50%]` |
| intrinsic size | `w:max` `w:fit` `min-h:min` | `w:[max-content]` |
| empty pseudo | `content:empty` | `content:['']` |
| square | `aspect-ratio:square` | `aspect-ratio:1` |
| span | `grid-row-span:2` | `grid-row:[span_2/span_2]` |
| axis gap | `gap-row:10 gap-column:4` | `gap:[var(--spacing-7x)_var(--spacing-4x)]` |
| spacing | `p:8` | `p:6x` |
| a plain length or percentage | `m-s:-1px` `translate-x:-50%` `rd:65px` | `m-s:[-1px]` |
| RTL flip | `@rtl` | `@[[dir=rtl]_&]` |

Two RTL flips stay arbitrary on purpose, and each says why in place: `@rtl` is a context
condition, so under `:where(&)` it composes to `:where([dir=rtl] &)` at (0,0,0), and beside
another ancestor it lands outside that ancestor. `tooltip-content` and `step-connector`
need the explicit selector.

Disabled has two contracts and they do not compose. `control-disabled` is for button-like
controls: native `disabled` removes the pointer target, while `aria-disabled` only dims so
the consumer can block pointer and keyboard activation together. `field-disabled` keeps
the pointer target so `not-allowed` can render. The guard suite rejects a body that
composes `control-disabled` and then writes a native-disabled cursor.

## Documentation

Every class has a specimen. The unified `shortcuts/*` Storybook group provides one story
per source file under the root `stories/shortcuts/commons/` and
`stories/shortcuts/components/` directories, written as
plain markup carrying the structural class plus the
colour utilities a consumer would write on the element — because that pairing is the
model, and because the package ships no components to build a story from.

The stories are the review surface, not decoration: writing them found the `textarea` height
clamp, the dead `modal--motion` exit, the `stats--vertical` modifier losing to its own base,
and four captions that claimed things the CSS did not do.

## Status

Not published, and nothing consumes it. That is the current plan rather than a gap —
breadth first, replacement afterwards and gradually, once the catalogue has been reviewed.
