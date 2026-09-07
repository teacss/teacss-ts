# Astra shortcut extraction review

Reviewed 2026-09-07 against Astra commit
`6a9fbf447892614f8b281d9e5d15281416c8af3f` (local clean checkout matched
`origin/master` via `git ls-remote`). Source:
[Astra src at the reviewed revision](https://github.com/teasim/astrosim/tree/6a9fbf447892614f8b281d9e5d15281416c8af3f/packages/astra/src).

This is extraction evidence, not a second current-state specification. See
[the current contract](../proposals/v00-teacss.md) and
[the Shortcuts catalogue](../../packages-presets/preset-shortcuts/README.md).

## Scope and acceptance

The objective is reusable CSS compositions in components or commons, not a
port of Astra's JavaScript or a verbatim copy of its theme. The review read all
79 component `index.recipe.ts` files, the recipe export barrel, `src/index.css`,
and the three embedded style blocks found in Astro files. A targeted search
also checked literal classes, style blocks and runtime style/class mutations.
Runtime source is not claimed to have received a complete logic audit.

An extraction is useful when it captures coherent structural responsibility
not already supplied by an existing shortcut. Shared state selectors must have
a clear DOM owner. Palette, content, framework slots, measured positions and
interaction logic remain in the consumer. A one-line atomic utility or an
existing composition does not warrant another public alias.

## Landed extractions

| Source responsibility | TeaCSS destination | Commit |
| --- | --- | --- |
| Native color picker shell and engine swatch geometry | `color-input` | `6216270c` |
| Language/currency current-choice mark | `choice-marker` | `d71b0d9d` |
| Month shell, header, grid, weekdays, cells and days | `calendar` family | `30bd6181` |
| Fieldset visual reset | `reset-fieldset` | `19df40f4` |
| Copy/theme icon transitions | `icon-crossfade` | `cacddcb3` |
| Native popover versus runtime-hidden menu panels | `dropdown-panel--popover`, `dropdown-panel--floating` | `00ba8522` |
| Edge-panel motion and safe-area padding | `sheet-motion`, `sheet--safe-area` | `0d8fea03` |
| Toolbar grouping and separators | `toolbar` family | `f8f8ae73` |
| Avatar image fitting and group outer rings | `avatar-image`, `avatars--ring` | `76ffd30c` |
| Tree hierarchy and enhanced native select | `tree` family, `select--customizable` | `1cebb835` |
| Focus, native disclosure and field-affix grid | `focus-ring` family, `collapse-*`, `input-shell--grid` | `31385b9b` |

These are structural migrations, not promises of pixel-identical replacement.
In particular, focus defaults preserve native outlines instead of copying
Astra's theme shadows; motion honors reduced motion; physical side names must
be mapped deliberately to logical sides. Existing Shortcuts defaults were not
renamed to match Astra.

## Complete recipe disposition

Each name below denotes its `src/<name>/index.recipe.ts`. “Compose” means use
the listed existing structure plus consumer utilities, not replace the entire
recipe with one class. All palette and variant-size decisions remain local.

| Astra recipes | Disposition and remaining ownership |
| --- | --- |
| `avatar` | Use avatar/image/fallback/group structure; image loading, fallback state and count content remain local. |
| `badge`, `button`, `toggle`, `toggle-group`, `button-group` | Compose badge, control/btn, press-scale and join. Pressed colors, variant sizes and selection logic are not new shortcuts. Astra toggle is a pressed button, not TeaCSS's switch-shaped toggle. |
| `theme-toggle`, `copy-button`, `lang-toggle`, `currency-toggle` | Use control, icon-crossfade and choice-marker. Keep theme persistence, clipboard feedback, locale/currency navigation and icon poses local. |
| `checkbox`, `radio-group`, `checkbox-group`, `switch` | Compose checkable controls, reset-fieldset and field classes. Do not force Astra's sibling-indicator DOM onto the native radio/toggle implementations. |
| `input`, `textarea`, `input-group`, `field`, `fieldset`, `label` | Use field/input/textarea, field-group/legend, text-label and input-shell/affixes. Required/invalid/read-only colors remain consumer-owned. |
| `color-picker`, `calendar` | New color-input and calendar structures cover the missing visual families; native picker and date runtime stay outside Shortcuts. |
| `number-field` | Compose input-shell/affixes, text-field, centered, focus and tabular-number utilities. Spinner suppression and step-button read-only states are tied to replacement stepping behavior; retain that recipe rather than ship a second input shell. |
| `input-otp` | Use otp/slot/separator geometry. Projected hidden-input text, autofill masking, caret state and value synchronization remain local. |
| `dropzone` | Existing dropzone/input/content/selection structure; drag state, files and themed borders remain local. |
| `native-select`, `select` | Native field geometry or opt-in select--customizable. Do not replace native-select with the synthetic-arrow select default without reviewing appearance. |
| `autocomplete`, `combobox`, `command` | Compose listbox, listbox-option/group/empty, menu labels/separators, fields and overlay bounds. Lists need consumer flex/max-height constraints; filtering, active descendants, anchor width and dialog placement stay local. |
| `dropdown`, `context-menu` | Existing dropdown panel modes and menu parts. Context coordinates, submenu behavior and danger palette remain local. |
| `navigation-menu`, `mobile-menu`, `sidebar` | Compose control/menu, disclosure, sheet and layout primitives. Keep navigation drill-down, collapsed labels and app-specific responsive widths local. |
| `dialog`, `alert-dialog`, `sheet`, `drawer` | Use modal/sheet structure and opt-in motion/safe areas. Modal lifecycle, destructive actions, drag handle geometry and measured gesture transforms remain local. |
| `popover`, `hover-card`, `tooltip` | Existing popover/tooltip/overlay primitives. Hover timing, floating positioning and trigger decoration remain local; native and runtime floating modes are not interchangeable. |
| `toast` | Existing toast/list/motion plus alert or card content. Queue, timers, live announcements and themed action buttons stay local. |
| `accordion`, `collapsible` | Existing native collapse marker/chevron/motion fragments. Summary colors, borders and spacing remain recipe overrides. |
| `tabs` | Existing tabs and vertical list. Line-style active border is a consumer theme; do not add forced-important resets to shared defaults. |
| `alert`, `card`, `empty`, `item` | Existing alert/card/empty/list parts. Layered empty-state artwork and card size-specific negative margins remain local. |
| `frame`, `canvas` | Compose vstack/card/centered with utilities. Astra frame is a decorative frame, **not** TeaCSS frame-side/frame-main. The user confirmed Astra frame will be renamed; its future name is not yet specified. The current decision to compose existing primitives is based on responsibility, not the temporary name collision. Canvas dotted background and preview measure remain presentation-specific. |
| `breadcrumb`, `pagination`, `file-tree` | Existing breadcrumb, pagination and tree parts. URL/current-page and file disclosure data remain local. |
| `toc`, `heading-anchors`, `link-group` | Compose plain-list/stacks, focus-ring, typography and logical spacing. Scroll-spy, heading-specific hover/color reveal and link decoration remain document/navigation recipes. No duplicate menu family. |
| `code`, `code-block`, `package-managers` | mockup-code covers shell/header/title/language/actions/body. Shiki token colors, diff/focus/highlight selectors and package-manager tab/copy placement remain local. Preserve line numbers when migrating. |
| `table` | Existing table-scroll, row/body/footer/numeric/caption. Astra uses collapsed borders; TeaCSS table uses separate borders. Choose that model explicitly, do not treat the full recipes as drop-in equivalents. |
| `meter`, `progress` | Existing tracks/indicators and indeterminate width structure. Values and indeterminate keyframe timing remain consumer-owned. |
| `carousel`, `marquee` | Carousel has reusable viewport/item/control structure. Marquee's cloned tracks, pause UI and reduced-motion scroll fallback are one coordinated widget; plain stacks/scroll utilities cover static layout without importing its runtime contract. |
| `slider`, `skeleton`, `spinner` | Existing range/vertical range, skeleton and loading structure. Keep app accent colors and icon shape local; do not copy Astra's continued reduced-motion spinning into shared defaults. |
| `scroll-area`, `image`, `video`, `separator`, `time`, `icons` | Existing scroll, divider, control-icon and atomic size/aspect/tabular-number utilities suffice. Two or three declarations do not justify aliases; media outlines are themed. |
| `prose`, `kbd`, `toolbar`, `page-actions` | Existing prose, kbd-group, toolbar and stacks. Keep prose measure, action wrapping/print behavior and responsive copy-label slots local. |

## Non-recipe CSS audit

The single CSS entry's reusable focus/control/disclosure/overlay fragments map
to the landed classes above. `choice-group` maps to `reset-fieldset`.
`label-text`, `description-text`, `eyebrow-text`, placeholder/invalid/read-only
styles and surface/danger/menu/listbox wrappers are palette recipes over
existing primitives. `code-label` is covered by mockup-code-language plus
typography utilities. `solid-highlight` and `image-outline` encode theme
lighting and dark-mode colors. They are intentionally not global defaults.

The three embedded style blocks are:

- `progress/Progress.astro`: traversal/fade keyframes bound to progress state;
  existing indicator geometry does not promise these animations.
- `input-otp/InputOTP.astro`: projected-input autofill masking and synthetic
  caret; inseparable from that input projection contract.
- `marquee/Marquee.astro`: directional track animation and pause selectors;
  requires coordinated original/clone content and pause controls.

Runtime style writes found by the targeted search handle theme color-scheme,
floating/tooltip coordinates, portal stacking, drawer drag transforms, tab
indicator measurements, combobox available space, scroll locks and temporary
carousel snapping. These are dynamic ownership boundaries, not missing static
shortcuts. This review does not authorize changing them in Astra.

## Verification and conclusion

The latest implementation gate at `30bd6181` passed `bun run verify`:
10,819 tests across 357 files, with build/type/generated/demo-class checks.
The three latest extractions also received browser checks: native color picker
interaction, choice-marker state/constant width, and calendar month/keyboard
selection, 32px/36px sizes, RTL and 320px reflow. These checks are not a claim
of every engine or screen-reader combination being tested.

The reviewed revision has no remaining selected extraction awaiting
implementation. Remaining recipes are covered by existing compositions or
have the ownership reasons above for staying local. Reopen this assessment
when a new consumer demonstrates a shared contract, not merely a shorter
spelling. Astra consumer migration and publishing are separate work; neither
was performed by this extraction review.
