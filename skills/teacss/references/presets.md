# Optional Presets

## Structural shortcuts

Official provides component structure without color tokens. Enable Standard
alongside it for utilities, scales, and preflight:

```css
@presets "standard,official";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

Programmatically, pair `presetOfficial()` from `@teacss/preset-official` or
`teacss/preset-official` with `presetStandard()`. Direct exports include
`shortcuts` and theme-aware `CustomShortcut`. Only used classes emit CSS.
Install the complete preset: copying `shortcuts` alone loses required prose rules.

### Naming and overrides

- Parts nest inside their block (`card > card-body`); modifiers share the block
  element (`card card--side`). Use full words: `carousel--vertical`,
  `tooltip-content--inline-start`, `tooltip-content--inline-end`.
- Use singular `breadcrumb`. Group names include `avatar-group`, `stat-group`,
  `kbd-group`, `tab-group`, and `step-group`.
- Modifier overrides must match specificity:
  `card card--side flex-direction:column@[.card&]`.
- Logical directions follow local `dir`.
- Steps, Timeline and Toolbar direction conditions also apply to direct parts:
  `step-group step-group--vertical@md`. Ordinary utilities override these
  static/responsive/root-pseudo rules on Step rows/connectors, Timeline start/end
  and Toolbar separators. Timeline `hr` and group/peer need matching specificity or `!`.
- Apply [Standard role colors](standard.md#colors) to these structures. Use
  [component patterns](patterns.md) for palettes, focus, and state examples.

### Required structure

Keep these relationships direct so nested components retain their own state:

| Component | Structure or sizing constraint |
| --- | --- |
| Dropdown | `dropdown > dropdown-content` |
| Collapse | `collapse > collapse-title > collapse-icon` |
| Steps | `step-group > step > step-row > part` |
| Timeline | `timeline > timeline-item > part` |
| Filter | `filter > filter-reset`; reads direct states. Use `data-filter-mode="multiple"` for multiple selections; row spacing is `gap-row:2`. |
| Menu indicator | `menu-action > menu-indicator`; reads its direct state owner. |
| Table | Pinning follows `table > section > tr > cell`; borders target direct cells. |
| Chat, swap, side card | Keep chat media/bubbles, swap inputs/faces, and side-card media as direct parts. |
| List / field row | Text uses `overflow-wrap:anywhere`; list items use `flex:[1_1_12ch]`. |

### Interaction boundaries

Shortcuts supply CSS. Applications supply labels, state, event handling, and
widget keyboard behavior. Preserve native focus and disabled behavior; see
[accessibility](design.md#accessibility). Read-only fields still submit values.
Standard preflight makes `hidden` win over ordinary display utilities, component
CSS and inline styles. Remove `hidden` to show an element. `until-found` restores
native tag display; use a `div` or `section` for discoverable content. With
preflight disabled, supply hiding rules. Modal/Sheet hidden state stops motion
immediately; removing hidden does not open a dialog.

#### Controls and focus

| Shortcut | Usage |
| --- | --- |
| `focus-ring` | Native 2px focus outline/offset. `focus-ring--flat` uses 0px offset; `focus-ring--inset` uses -2px. Check custom colors in forced colors. |
| `focus-proxy` | Outlines direct native-input keyboard focus; included by dropzone, swap, and toggle. |
| `range` | Keeps native behavior; focus restores opacity and a solid 2px outline/offset. Check color and clipping. |
| `toggle` | Resize with definite dimensions; retain its query container and zero padding. Supply thumb fill, e.g. `bg-color:current@::before`. A wrapping track reads its direct input's checked, focus and native disabled states. |
| `color-input` | Styles native color input/swatches. Defaults to 36px below `sm`, 32px above; override both dimensions when resizing. Supply colors, label, and value handling; keep native picker/focus. |
| `reset-fieldset` | Resets box spacing/borders. Keep native `fieldset`/`legend` semantics and disabled inheritance. |
| `reset-checkbox` / `reset-radio` | Remove native presentation. Supply labelled checked/focus feedback; restore native marks in forced colors when hiding custom marks. |
| `floating-label` | Associate it with the input; keep it visible and unscaled, with a matching input background. |
| Rating | Keep overflow unclipped. Shape `::before` and hide that shape in forced colors. |
| Custom checkbox/radio | Use `Canvas` surfaces and `CanvasText` marks/borders under `@forced-colors`; retain `forced-color-adjust:auto`. |

`input-shell input-shell--grid` takes one direct input/textarea plus direct
`input-affix` parts. Affix modifiers are `--inline-start`, `--inline-end`,
`--block-start`, and `--block-end`; inline edges follow RTL. Use a `div` shell
for interactive addons and preserve DOM/tab order. Override root styles with
`p:2@[.input-shell&]`.
Parent grid and child edge conditions compose independently, such as
`input-shell--grid@md` with `input-affix--block-start@!sm input-affix--inline-start@sm`.

Place `field-error` directly inside its `.field`, after the control. It reads
preceding direct input/textarea/select controls, or those directly owned by a
preceding `input-shell`, `floating-label` or `field-row`. Native `:user-invalid`
and explicit `aria-invalid` reveal it. A direct wrapper may declare ARIA itself;
nested fields, arbitrary wrapper descendants and affix inputs are independent.
Supply `aria-describedby` and validation; hidden errors reserve space. Use
`vis:hidden` to suppress automatic errors or explicit visibility for other structures.

`select select--customizable` enhances supported single-row pickers outside
forced colors; `multiple`/`size` remain native. Popup height is capped at 20rem
and the available anchor area minus 1rem. Give it a label and option values.
Optional `button > selectedcontent` truncates; verify native reset or omit it.

For sibling checkbox SVG marks, put `data-css-peer` on the actual input and
`aria-hidden="true"` on the marks. The `checkbox-indicator` and
`checkbox-indicator-mixed` shortcuts read that input's state.

#### Disclosure, overlays, and motion

- `overlay-bounds` supplies viewport and scroll limits, without collision
  avoidance or focus management. Popover placement modifiers try the requested
  side, a flip, then `span-all`; the final fallback may overlap the trigger.
- `dropdown-panel` uses exactly one mode: `dropdown-panel--popover` for native
  `popover` with fixed position/reset insets and margin, or
  `dropdown-panel--floating` for `hidden` with no position. Supply placement
  and runtime behavior. These modifiers do not apply to `dropdown-content`;
  match `.dropdown-panel` specificity when overriding.
  Panels/content use a spacing-step-32 minimum inline size, capped by viewport
  width minus 2rem (128px by default when space permits).
- Modal padding is `p:4 p:8@sm`, with matching sticky-footer offsets. Supply
  background colors and wrapping actions. All footer geometry follows spacing;
  direct padding overrides require matching footer changes. In Sheet, clear
  footer insets, margins and block-end padding at base and sm for a static footer.
- `sheet` includes `sheet-motion`, also usable alone for `[open]` transitions
  without layout. Keep native dialog state; opacity does not hide accessible
  content. `sheet sheet--safe-area` adds four physical safe-area paddings of
  at least 2rem without changing logical placement.
- Put `collapse-marker-reset` / `collapse-chevron` on direct `summary`
  children. The chevron reads its own details. `collapse-motion` animates native
  details when supported and motion-safe; do not combine it with
  `collapse` / `collapse-folds`.
- `icon-crossfade` supplies motion-safe opacity/filter/scale transitions.
  Supply size, stacking, states, and labels; hide decorative icons and gate
  scale poses with `@motion-safe`.

Built-in timings: checkbox fades for 100ms without delay; swap fades for 150ms
and rotates/scales for 300ms; filter fades for 150ms but skips motion on focus.
All skip animation under reduced motion.
Swap also removes rotate/scale poses under reduced motion. Active and motion
conditions compose independently. Keep the direct native input before faces:
checked shows on; indeterminate shows mixed even with active. Nested swaps reset
their own state.

#### Navigation and content groups

| Shortcut | Usage |
| --- | --- |
| `stat-group` | Preserves metric widths and scrolls when bounded. Add a name, `tabindex="0"`, and `focus-ring` for keyboard access. |
| `toolbar` | Scrolls horizontally; `toolbar-group` does not shrink. `toolbar--vertical` stacks groups and rotates direct separator borders while nested toolbars stay independent. Groups remain horizontal. Supply colors and keyboard behavior for `role="toolbar"`, or use named native groups; scroll clipped focus into view. |
| `choice-marker` | In-flow icon slot visible under a direct `aria-current="true"` parent. Supply icon, `aria-hidden="true"`, state, and colors. `menu-indicator` is a separate positioned marker. |
| `avatar-image` | Fills/crops over `avatar-fallback`; set `data-avatar-hidden` after load/error. `avatar-group--ring` adds direct-avatar outer rings; color them with `shadow-outline-color:neutral-100@[&_>_.avatar]`. Default borders remain. Count chips can reuse labelled `avatar`. |
| `progress` | Root `rd:*` controls the native track/fill and a direct `progress-indicator`; the default is a pill, while `rd:0` squares all parts. |
| `breadcrumb-item` | The separator appears only before a later non-`[hidden]` sibling item; the last visible item has none. |
| `skeleton` | Default radius is `rd:1x` regardless of siblings; set an explicit root radius to override it. |
| `calendar-*` | Month geometry only. Use native tables; applications supply state, locale, ARIA, and colors. |
| `divider--block` | Restores native `hr` auto height; opt into wrapping for long labels. |
| `hero` | Bounds its grid and wraps long content; bound actions and wrap media rows. |
| `dock` | Grows above its safe-area minimum when labels wrap; reserve its actual height in page content. |

For disclosure lists, use
`tree > tree-item > tree-disclosure > tree-summary + tree-branch` as
`ul > li > details > summary + ul`, with `role="list"`. Add a right-pointing
`tree-chevron`, `tree-icon`, and `tree-label`; leaves use `tree-row` with
`tree-spacer`. Supply border colors. Names wrap and chevrons mirror in RTL.

### Site frame

`frame` arranges `frame-side` / `frame-main`; `--frame-offset` defaults to
`0px`. `site` aligns full-page sections and can compose with hero/navbar/footer.

| Shortcut | Layout contract |
| --- | --- |
| `site > site-main` | Minimum site height is `100svh`; direct main fills remaining space. |
| `site-section > site-content` | Aligned content and page rules. Leave content wrapper unpadded; pad its children. Color `::before`/`::after` borders explicitly. |
| `site-intro` | Minimum height 48, gap 5, padding 6 → 12 at `md`, in spacing units. |
| `site-rule` | Empty band with minimum height 3 and bottom border; hide decorative bands from accessibility. |
| `site-grid > site-cell` | One column by default; utilities choose columns. Keep cells gapless and unspanned for shared lines. |

Inherited `--site-content-width` defaults to `80rem`; `--site-gutter` defaults
to `clamp(1rem, calc(18.75vw - 6rem), 3rem)`, capped at 25% per edge. In a
section/content pair, a first grid omits its top rule and a last grid overlaps
the bottom by 1px. Standalone grids retain their top rule. Supply palette,
typography, and text wrapping.

## Icons

Add `@presets "icons";` to enable bundled offline collections `brands`
(Boxicons Brands), `lucide`, `carbon`, `flagpack` (flags), and `crypto` (coins).
Other collections need `presetIcons({ collections })` data.

Syntax: `icon:<collection>-<icon-name>[?mask|?bg|?auto]`.
Brands/Lucide/Carbon default to text-color masks; Flagpack/crypto use colored
backgrounds. Use `icon:brands-github` for a brand logo. Flags use ISO codes
(`icon:flagpack-jp`); coins use tickers (`icon:crypto-0xbtc`).

Names accept case-insensitive kebab-case or camelCase; prefer kebab.
`icon:lucide-bar-chart-3` and `icon:lucide-barChart3` are equivalent;
partial re-hyphenation such as `icon:lucide-bar-chart3` emits nothing.
In CSS, use the raw qualified name: `background-image: icon("lucide-sun");`.

## Code mockups

Use `mockup-code > mockup-code-header + mockup-code-body`. The header wraps
metadata/actions; the body scrolls in LTR. Header parts are `mockup-code-title`
and `mockup-code-language`. Direct `pre > code` rows share width and a 3ch
`data-prefix` gutter, even without a prefix; set `data-prefix` for line numbers.
Direct `pre` children of `mockup-code` are also supported.

Give the body `role="region" tabindex="0"` and a name via `aria-label` or
`aria-labelledby`. Preserve focus; supply colors, unique IDs, and working,
wrapping actions such as copy.

## Long-form prose

| Shortcut | Presentation |
| --- | --- |
| `prose` | Root typography with centred 65ch measure; zero-specificity styles for headings, paragraphs, links, quotes, rules, lists, code, figures, media, captions, and tables. Headings use 1.4 leading. |
| `prose-hans` / `prose-hant` | Standalone SC/TC fonts, glyphs, Han spacing, punctuation, strict breaking, justification, ruby, and 36em measure. Set `lang="zh-Hans"` / `lang="zh-Hant"`; no text conversion. |

All prose roots use `overflow-wrap:anywhere`; applications supply colors.
Use utilities for direction, sizes, and descendant overrides such as
`font-size:3x@_h1`. For vertical Chinese, use `writing-mode:vertical-rl` inside a
horizontal scroll container; code stays horizontal with physical margins.
Wrap upright digits in `text-combine-upright:all`.

`prose@hover`, `prose@dark`, and `prose-hans@md` condition the scope;
pseudo-element scopes emit nothing. `data-teacss-article-exclude` excludes
embedded UI from descendant rules; descendants cannot reopen that scope,
though root font properties still inherit. There are no `not-prose`, size,
color, or invert variants.
