# Optional Presets

## Structural shortcuts

```css
@presets "standard,icons,official";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

Pair `presetOfficial()` (`@teacss/preset-official` or `teacss/preset-official`) with
`presetStandard()`. Exports: shortcuts/CustomShortcut; used classes only. Install
complete preset for prose. Commons: stack/center/fill/scroll/media/content/surface.
Surface supplies shape/border width/shadow; supply color/state.

### Typography

For N=1…9, `text-Nx` combines `font-size:Nx letter-spacing:Nx line-height:Nx`.
`heading-Nx` shares size/tracking; leading is `1x`,
`[calc(var(--spacing)*4.5)]`, `[calc(var(--spacing)*5.5)]`, `3x`, `4x`,
`6x`, `7x`, `8x`, `9x`. Only the two calculations follow spacing.
Choose weight/semantics. Responsive: `heading-4x heading-6x@md`; utility overrides,
no implicit breakpoints.

### Naming and overrides

Direct parts: `card > card-body`; modifiers: `card card--side`. Full words:
`carousel--vertical`, `tooltip-content--inline-start`, `tooltip-content--inline-end`.
Singular breadcrumb; groups: avatar-group/stat-group/kbd-group/tab-group/step-group.
Match specificity:
`card card--side flex-direction:column@[.card&]`.
Local dir controls logical directions. Steps/Timeline/Toolbar conditions reach
direct parts (`step-group step-group--vertical@md`). Utility overrides work except
Timeline hr/group/peer needs matching specificity or `!`.
See [role colors](standard.md#colors) and [component patterns](patterns.md).

### State looks

A look is one state's appearance with no trigger; append yours:
`look-dimmed@data-disabled`, `look-pressed@active`, `look-faded-down@data-ending-style`.

| Look | Expands to |
| --- | --- |
| `look-dimmed` | `opacity:64` |
| `look-pressed` | `scale:96 scale:none@motion-reduce` |
| `look-faded` / `look-faded-down` | `opacity:0` / plus `translate-y:2` |
| `look-shown` | `vis:visible opacity:100 pointer-events:auto` |
| `look-offscreen-{block,inline}-{start,end}` | `translate-*:±100%`; inline mirrors in RTL |
| `look-ring` / `-flat` / `-inset` | native auto outline, 2px, offset 2/0/-2px |
| `look-ring-shadow` / `-flat` | 2px shadow ring, 1/0px gap, forced-color Highlight outline |

Looks carry only motion/forced-colors guards and targets (`@::after`, `@[&:dir(rtl)]`);
keep transitions, pointer and cursor policy on the base. Component states are
`component--state` looks the component composes natively: `checkbox--checked`,
`checkbox--mixed`, `radio--checked`, `toggle--checked`, `collapse--open`,
`collapse-content--open`, `collapse-icon--open`, `collapse-chevron--open`,
`tree-chevron--open`, `breadcrumb-link--current`, `dock-item--current`,
`dropzone--active`, `filter-choice--collapsed`, `toast--shown`. Frameworks write
`radio--checked@data-checked`; across elements use `@in-data-open`, `@peer-checked`,
`@group-aria-[checked=true]`. Official never presets `data-*` state, so add
`toast--shown@data-open`, `look-shown@data-open` (tooltip), `opacity:100@peer-checked`
(checkbox-indicator), `opacity:100@in-aria-[checked=true]` (menu-indicator, choice-marker),
`hidden` (avatar parts) and `decoration-line:underline@hover` (breadcrumb-link) yourself.
`modal`/`sheet` hide only a closed native `dialog`. Native disabled = `look-dimmed@disabled
pointer-events:none@disabled look-dimmed@aria-disabled` (fields: `cursor:not-allowed`
instead of the pointer rule). Press = `transition-property:[scale]
transition-duration:150 transition-timing:ease-out transition:none@motion-reduce
look-pressed@active`. `control-base`, `field-base` and `checkable-base` already
compose the native disabled form.

### Required structure

Keep parts direct:

| Component | Constraint |
| --- | --- |
| Dropdown | `dropdown > dropdown-content` |
| Collapse | `collapse > collapse-title > collapse-icon` |
| Steps | `step-group > step > step-row > part` |
| Timeline | `timeline > timeline-item > part` |
| Filter | `filter > filter-reset`; direct states, `data-filter-mode="multiple"`, `gap-row:2`. |
| Menu indicator | `menu-action > menu-indicator`; reveal with your trigger. |
| Table | `table > section > tr > cell`; direct pinning/borders. Rows 32px; `compact` on the table or a cell makes its controls 24px. `table-sort` header + `table-sort--ascending/--descending@aria-[sort=…]`; selected row is color; editable cell `look-ring-inset@focus-within`. |
| Chat/swap | Direct media/bubbles, input/faces. |
| Card media | Direct img/video/picture/svg; picture > img; overlay sizes retained. |
| Tabs | Bound tab-group, scroll tab-list, reveal selection. |
| List/field row | `overflow-wrap:anywhere`; list items `flex:[1_1_12ch]`. |

### Interaction boundaries

Supply labels/state/events/keyboard; retain native focus/disabled semantics
([accessibility](design.md#accessibility)). Read-only submits.
[Preflight](standard.md#preflight): hidden/until-found. Hidden Modal/Sheet stops
motion; removing hidden does not open dialogs.

#### Controls and focus

| Shortcut | Contract |
| --- | --- |
| `look-ring@focus-visible` | Native 2px outline; one owner per control. Wrapper: `look-ring@[&:has(>:is(input,textarea,select):focus-visible)]` (dropzone/swap/toggle compose it). |
| `look-ring-shadow@focus-visible` | 2px ring, 1px gap, elevation; `@focus-within` on a shell. |
| `compact` | 24px controls, 14/20 text; set on a table/toolbar/cell or one control. Table rows stay 32px. |
| `field-group--inline` | Label-left form: labels size column 1 and align to the control; hints/errors in column 2; `field` becomes `display:contents`. |
| Floating surfaces | `dropdown-panel`/`popover-content` compose `surface-popup`, `modal`/`sheet` `surface-overlay`, `tooltip-content` adds `shadow:4x`; dark mode tints outer shadows via `--shadow-ambient`. |
| `range` | Native; focus restores opacity and 2px solid outline/offset. |
| `toggle` | Definite size/query container/zero padding; thumb: `bg-color:current@::before`; direct input drives checked/focus/disabled. |
| `color-input` | Native picker/swatches: 36px below sm, 32px above; resize both dimensions. |
| `reset-fieldset` | Box reset, native fieldset/legend/disabled semantics. |
| `reset-checkbox` / `reset-radio` | Checked/focus feedback; forced colors restore native marks when custom marks hide. |
| `floating-label` | Associated/visible/unscaled; match input background. |
| Rating | Unclipped `::before` shape; hide it in forced colors. |
| Custom checkbox/radio | Forced-color Canvas/CanvasText, `forced-color-adjust:auto`. |

Check contrast/clipping/forced colors. Shadow: currentColor ring, **white** gap;
match `shadow-outline-offset-color:*` (flat needs none). Ring/forced outline override
independently; cn keeps both modes, variants select one.

`input-shell input-shell--grid`: one direct input/textarea and direct `input-affix`
parts (`--inline-start`, `--inline-end`, `--block-start`, `--block-end`). Inline edges
follow RTL. Interactive addons use div; preserve tab order. Override:
`p:2@[.input-shell&]`. Compose `input-shell--grid@md` with
`input-affix--block-start@!sm input-affix--inline-start@sm`.

`field-error` follows a direct control or input-shell/floating-label/field-row
with a direct control. `:user-invalid`/`aria-invalid` (also on direct wrapper)
reveals it. Nested/deeper/affix controls are independent. Supply validation/
aria-describedby; hidden errors reserve space, `vis:hidden` suppresses automation.
Other structures need explicit visibility.

`select select--customizable`: supported single-row picker, outside forced colors;
multiple/size stay native. Popup cap: 20rem/anchor area minus 1rem.
Optional `button > selectedcontent` truncates; verify reset. Sibling SVG marks:
input: `data-css-peer`; marks: `aria-hidden="true"`; `checkbox-indicator`/
`checkbox-indicator-mixed` reads input.

#### Disclosure, overlays, and motion

- `overlay-content`: flex column, scaled `gap:4 p:4`. Native outer:
  `popover-content p:0 gap:0`; inner: `overlay-content`. Padded Viewport inner:
  `overlay-content p:0`; retain width deduction/scrolling/current/previous layout.
- `overlay-bounds`: viewport/scroll limits. Supply positioning/collision/focus.
  Popover tries requested side, flip, span-all; last fallback may overlap trigger.
- `dropdown-panel--popover`: native popover/fixed/reset insets and margin;
  `dropdown-panel--floating`: hidden/no position. Choose one on dropdown-panel;
  neither modifies dropdown-content. Overrides match root specificity.
  Min inline size: spacing 32 (128px), ≤ viewport − 2rem.
- Modal: scaled `p:4 p:8@sm`/sticky-footer offsets; change them together. Static Sheet footer: clear insets/margins/block-end padding at base/sm.
- `sheet` includes `sheet-motion`; standalone motion only adds open transitions.
  Retain native dialog state; opacity does not hide accessible content.
  `sheet sheet--safe-area`: four physical paddings ≥2rem, same logical placement.
  0.6.9+ `sheet--top/right/bottom/left`: physical.
- Direct summary: `collapse-marker-reset`/`collapse-chevron`; chevron reads own details.
  Motion-safe `collapse-motion` animates native details; exclude collapse/collapse-folds.
- `icon-crossfade`: motion-safe opacity/filter/scale. Supply size/stacking/state/labels;
  hide decoration, gate scale poses with `@motion-safe`.

Checkbox fade: 100ms/no delay; swap: 150ms fade, 300ms rotate/scale;
filter: 150ms fade, skipped on focus. Reduced motion clears motion and Swap poses.
Active/motion conditions compose. Input precedes direct faces: checked shows on,
indeterminate shows mixed even when active. Nested swaps reset.

#### Navigation and content groups

| Shortcut | Contract |
| --- | --- |
| `stat-group` | Bounded scroll, metric widths; name, `tabindex="0"`, `look-ring@focus-visible`. |
| `toolbar` | Horizontal scroll/nonshrinking groups. `toolbar--vertical` stacks groups/rotates direct separators; groups stay horizontal, nested toolbars independent. Supply keyboard behavior or named native groups; reveal focus. |
| `choice-marker` | Hidden in-flow icon; reveal with your trigger; menu-indicator is positioned. |
| `avatar-image` | Crops over fallback; `hidden` on load/error. `avatar-group--ring`: direct rings via `shadow-outline-color:neutral-100@[&_>_.avatar]`, borders retained. Label counts. |
| `progress` | Root `rd:*` shapes native track/fill/direct progress-indicator; pill default, `rd:0` squares all. |
| `breadcrumb-item` | Separator before later non-hidden sibling; last visible has none. |
| `skeleton` | `rd:1x` regardless of siblings; root radius overrides. |
| `calendar-*` | Native table/month geometry; local state/locale/ARIA. |
| `divider--block` | hr auto height; opt into wrapping. |
| `hero` | Bounded grid/wrapping; bound actions/wrap media. |
| `dock` | Wrapping grows safe-area minimum; reserve actual height. |

Disclosure tree: `tree > tree-item > tree-disclosure > tree-summary + tree-branch`
as `ul > li > details > summary + ul`, `role="list"`. Add right-pointing
`tree-chevron`, `tree-icon`, `tree-label`; leaves use `tree-row tree-spacer`.
Supply border colors; names wrap, chevrons mirror in RTL.

### Site frame

`frame`: frame-side/frame-main, `--frame-offset:0px`. Site composes with hero/navbar/footer.
`site > site-main`: 100svh minimum; direct main fills remainder.
`site-section > site-content`: aligned rules/content; unpadded wrapper, padded children;
color pseudo-element borders. Spacing units: site-intro min height 48/gap 5/padding
6→12@md; site-rule min height 3/bottom border, decorative. `site-grid > site-cell`:
one column, utility-selected columns, gapless/unspanned shared lines.
Inherited defaults: `--site-content-width:80rem`,
`--site-gutter:clamp(1rem, calc(18.75vw - 6rem), 3rem)`, ≤25% per edge.
In section/content: first grid omits top rule, last overlaps bottom 1px;
standalone keeps top rule. Supply palette/typography/wrapping.

## Background patterns

Requires 0.6.7+. Enable standard,official for HTML. Physical px
ignores RTL/writing-mode/font/scaling. P/N: final primary/second ink with alpha:

```text
P = var(--bg-pattern-primary-color,currentColor)
N = var(--bg-pattern-neutral-color,var(--bg-pattern-primary-color,currentColor))
```

| Complete class | Geometry | Image size |
| --- | --- | --- |
| `bg-pattern-checkerboard` | Conic P/transparent quarters | `64px 64px` |
| `bg-pattern-checkerboard-grid` | Two 1px P lines at 50%–calc(50% + 1px) over N checkerboard | `32px 32px,32px 32px,64px 64px` |
| `bg-pattern-crosshatch-art` | 22.5/67.5/112.5/157.5deg; P 2–3px each 8px | Unset |
| `bg-pattern-diagonal-stripes` | 45deg; transparent 2px, P 2px | Unset |
| `bg-pattern-dense-hatch` | 135deg; P 1px each 5px | Unset |
| `bg-pattern-diagonal` | 45deg; P 1px each 12px | Unset |
| `bg-pattern-dot-grid` | Centre P core 1px, transparent at 1.5px | `16px 16px` |
| `bg-pattern-fine-grain` | P 25%/25%, N 75%/75%; core .75px, transparent at 1.2px | `6px 6px,6px 6px` |
| `bg-pattern-graph-paper` | Two 1px P lines at 50%–calc(50% + 1px) | `20px 20px` |
| `bg-pattern-line-grid` | P horizontal 12–13px each 24px | `100% 24px` |
| `bg-pattern-sparse-grain` | P 28%/24%: core 1px/edge 1.5px; N 72%/68%: .85px/1.3px | `72px 72px,96px 96px` |
| `bg-pattern-reverse-diagonal` | -45deg; P 1px each 12px | Unset |

Only image/listed size emit. Surface/text/layout/state are local; no shorthand/
mask/pseudo-element/position/isolation/DOM/root defaults/@property/cached ink.
No base bg-pattern, bg-pattern--*/bg-pattern:* or old-prefix aliases.
N is only used by checkerboard-grid/fine-grain/sparse-grain. No mixing/implicit roles:

```html
<section class="bg-pattern-checkerboard-grid $bg-pattern-primary-color:$color-primary-900 $bg-pattern-neutral-color:$color-neutral-500 bg-color:neutral-100 text-color:neutral-950 p:6">Content</section>
```

On-demand tracks roles; preflight:false needs variables. Inputs inherit:
child P retains inherited N; reset N to `var(--bg-pattern-primary-color,currentColor)`
to follow P. Missing/guaranteed-invalid inputs use fallbacks; non-colors/empty tokens
invalidate image. Transparent is valid: cleared P can leave N. `bg-image:none` hides all.

`bg-size:[24px_24px]` changes tiles, not stroke/radius; graph-paper stays centred.
Checkerboard-grid keeps its checkerboard; line-grid keeps its 24px period.
Repeating-gradient periods remain internal. Image/size are separate: none retains size.
Reset image-only switches: `bg-pattern-graph-paper bg-pattern-diagonal@md bg-size:auto@md`;
disable: `bg-image:none@md bg-size:auto@md`. Default md: 1024px; restore below md.
Revert-layer may reveal shortcut. One pattern per state: cn retains names; no layer
composition/string-order winner. Equal specificity: ordinary utility wins; important
beats ordinary; both important: utility wins without layers, shortcut with layers.
[Migration](upgrading.md#background-patterns): Aster paints/phases.

## Icons

`@presets "icons";`: bundled logo (Boxicons Brands), lucide, carbon, flagpack,
crypto; others need `presetIcons({ collections })`.
`icon:<collection>-<icon-name>[?mask|?bg|?auto]`: Logo/Lucide/Carbon text-color masks,
Flagpack/crypto colored backgrounds. E.g. `icon:logo-github`,
`icon:flagpack-jp` (ISO), `icon:crypto-0xbtc` (ticker).
Case-insensitive names: `icon:lucide-bar-chart-3` = `icon:lucide-barChart3`;
partial `icon:lucide-bar-chart3` fails. CSS: `background-image: icon("lucide-sun");`.

## Code mockups

`mockup-code > mockup-code-header + mockup-code-body`: wrapped mockup-code-title/
mockup-code-language/actions,
LTR scrolling body. Direct pre/code reserves 3ch data-prefix (even empty); direct
pre also works. Name body, `role="region" tabindex="0"`; preserve focus/colors/
unique IDs/wrapping actions.

## Long-form prose

`prose`: centred 65ch; zero-specificity heading/paragraph/link/quote/rule/list/code/
figure/media/caption/table styles; heading leading 1.4. `prose-hans`/`prose-hant`:
SC/TC fonts/glyphs/spacing/punctuation, strict breaking/justification/ruby,
36em; matching lang, no conversion. All: overflow-wrap:anywhere, local colors.
Utilities override (`font-size:3x@_h1`). Vertical Chinese: writing-mode:vertical-rl
in horizontal scroll; code remains horizontal/physical margins; upright digits:
text-combine-upright:all. Conditions work (`prose@hover`, `prose@dark`, `prose-hans@md`);
pseudo-element scopes emit nothing. data-teacss-article-exclude blocks descendant
prose UI; descendants cannot reopen it, root fonts inherit. No not-prose/size/color/invert.
