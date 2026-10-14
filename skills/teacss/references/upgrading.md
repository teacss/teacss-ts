# Upgrade to 0.8.x

Confirm publication; see [setup](setup.md).

## From 0.8.1

`@teacss/astro` renames its integration export from `teacss` to `pluginTeacss`,
matching the other adapters. The old name has no alias:

```ts
import { pluginTeacss } from "@teacss/astro";

export default defineConfig({ integrations: [pluginTeacss()] });
```

## From 0.8.0

Start new entries with `@presets "standard,icons,official";`. Existing explicit
preset lists keep their meaning; add `icons` when using icon utilities.
See [Icons](icons.md) for bundled collections, rendering modes and scanning.
Check the registry before pinning a newer patch version.

## From 0.7.2

Color aliases and focus binding:

| Removed | Replacement |
| --- | --- |
| `@focused "lime,gray";` and html `data-css-focused="lime"` | `@custom focused "lime";` |
| Switching primary and focused together on html | `@custom focused "primary";` |
| `@focused "gray";` and html `data-css-focused="gray"` | `@custom focused "gray";` or use the default when neutral is gray |

The seven role defaults remain unchanged. Other six role lists keep their behavior.
`@custom office "indigo";` registers a site dictionary alias; components consume
`office-<step>`. Alias targets need all 12 scale steps; aliases cannot target aliases.
No compatibility aliases are retained.

Official state looks describe appearance. Add the condition that activates each look.
Removed names have no compatibility aliases:

| Removed | Replacement |
| --- | --- |
| `control-disabled` | `look-dimmed@disabled pointer-events:none@disabled look-dimmed@aria-disabled` |
| `field-disabled` | `look-dimmed@disabled cursor:not-allowed@disabled look-dimmed@aria-disabled cursor:not-allowed@aria-disabled` |
| `press-scale` | `transition-property:[scale] transition-duration:150 transition-timing:ease-out transition:none@motion-reduce look-pressed@active` |
| `focus-ring`, `focus-ring--flat`, `focus-ring--inset` | `look-ring@focus-visible`, `look-ring-flat@focus-visible`, `look-ring-inset@focus-visible` |
| `focus-shadow`, `focus-shadow-flat`, `focus-shadow-within` | `look-ring-shadow@focus-visible`, `look-ring-shadow-flat@focus-visible`, `look-ring-shadow@focus-within` |
| `focus-proxy` | `look-ring@[&:has(>:is(input,textarea,select):focus-visible)]`; already built into `dropzone`, `swap`, and `toggle` |
| `btn--compact`, `input--compact`, `input-shell--compact`, `select--compact`, `tab--compact`, `pagination-link--compact` | `compact` on the control or a container (24px) |
| `toast--top`, `toast--middle`, `toast--bottom` | Bottom is the default. Top: `i-t:[max(1rem,env(safe-area-inset-top))] i-b:auto`. Middle: `i-t:0 i-b:0 juc:center`. |
| `carousel-control--top`, `carousel-control--bottom` | `i-x:0 m-x:auto i-t:-12`, `i-x:0 m-x:auto i-b:-12` |

Add these triggers to component classes that no longer include them:

| Component | Explicit state |
| --- | --- |
| `toast-motion` | `toast--shown@<open-condition>` and `look-faded-down@<open-condition>@starting`; replace `<open-condition>` with the application's condition |
| `tooltip-content--motion` | Native `[open]` remains built in; frameworks use `look-shown@data-open` |
| `collapse` with `data-open` | `collapse--open@data-open`, `collapse-content--open@in-data-open`, `collapse-icon--open@in-data-open` |
| `checkbox-indicator`, `checkbox-indicator-mixed` | `opacity:100@peer-checked d:none@peer-indeterminate`, `opacity:100@peer-indeterminate` |
| `menu-indicator`, `choice-marker` | `opacity:100@in-aria-[checked=true]`, `opacity:100@in-aria-[current=true]` |
| `breadcrumb-link` | `breadcrumb-link--current@aria-[current=page] decoration-line:underline@hover` |
| `dock-item` | `dock-item--current@aria-[current=page]` |
| `avatar`, `avatar-image`, `avatar-fallback` | Native `hidden` replaces `data-avatar-hidden` |
| `otp-slot`, `dropzone` | `z-index:1@data-active`, `dropzone--active@data-dragover` |

`modal` and `sheet` hide only closed native dialogs. Framework `div` overlays
need their own visibility state. Native and ARIA checked states for `checkbox`,
`radio`, and `toggle` remain unchanged; frameworks can use `radio--checked@data-checked`.

Dense table cells use 4px block padding and a 32px minimum row height plus the
1px row border. `table compact` makes nested controls 24px. `field-group--inline`
uses `display:contents` on `field`, so backgrounds and borders on `field` no longer render.
Use `table-sort--ascending@aria-[sort=ascending]` or
`table-sort--descending@aria-[sort=descending]` with `table-sort` for sort indicators.

Floating panels now include elevation: `modal` and `sheet` use `surface-overlay`,
`dropdown-panel` and `popover-content` use `surface-popup`, and `tooltip-content`
uses `shadow:4x`. Dark outer shadows use `--shadow-ambient`; `shadow-color:` still
wins. Refresh generated CSS snapshots for these changes.

Menu actions, listbox options, and custom select options now have 4px radii.
`radio` and `status` use `rd:50%`. Use `rd:Nx` in markup and reserve
`rd:$radius-Nx` for CSS templates; use `rd:50%` for circles.

## From 0.7.1

Text on `800`/`850`: `<role>-000`. Darker light 900 (yellow orange amber blue
cyan), dark 850 (jade blue) and orange 800.

Signal roles now use [fixed forms](standard.md#choosing-a-step). Migrate:

| Before | After |
| --- | --- |
| `primary-900` solid + `primary-100` text | brand face `primary-800` + `primary-000`, or `primary-900` + `neutral-100` |
| checked, progress, meter on `primary-800` | `primary-900`, marks `neutral-100` |
| primary `100`/`150`/`400`–`700` | neutral structure, or selection `200`/`300` |
| state `800`/`850` solid, `950` solid | `<state>-900` + `neutral-100`, `950` hovered |
| state `100`/`150`/`/16` tint | `<state>-200` + `<state>-950` |
| state `600` border, `950` hint text | `<state>-900` |
| row hover `primary-300` | `neutral-300`; selected rows `primary-200`/`300` |

Layout follows the [density rules](standard.md#density):

| Before | After |
| --- | --- |
| `$scaling:0.5@sm` | `$spacing:0.125rem@sm`, the root font size, or browser zoom |
| `--spacing` `calc(0.25rem * var(--scaling, 1))` | `0.25rem` |
| Official `table` row 49px (24 leading, 12 padding) | 32px (20 leading, 6 padding) |
| Official control radius 8px; surfaces 12–16px | controls, tabs, join 4px; small parts 3px; surfaces 8px; tab-list 6px |
| badge, tree-row 6px; checkbox, kbd, menu, listbox, select option 4px | 3px |
| tab-content 6px | 8px |
| Official `table` header 14px, cell inline padding 16px | header 12px (`text-caption`), padding 12px |
| `table-caption` 14/24, 16px above | 12/20, 12px above |
| sans/mono without Chinese fallbacks | PingFang SC … Noto Sans CJK SC after IBM Plex |

## From 0.7.0

`icon:brands-*` → `icon:logo-*` (no alias); `lime` adopts Yiplex's brand lime.

## From 0.6.9

Rename classes, `@apply`, recipes, safelists; no alias, same CSS:
`justify-content/items/self` → `juc/jui/jus`; `align-*` → `alc/ali/als`; `place-*` → `plc/pli/pls`.

## From 0.6.8

Chevrons/breadcrumb separators self-centre; popover placements use `self-`
keywords, axis-only margins (override: `m-*@[.popover-content&]`). Drop local fixes.

## From 0.6.7

Standard preflight defaults to `"on-demand"`; restore unused variables read by
CSS or inline styles with [`preflight: true`](standard.md#preflight).

## From 0.6.3

| Old | New |
| --- | --- |
| `data-css-scheme` | `data-css-appearance` |
| `dataset.cssScheme` | `dataset.cssAppearance` |

Update html/SSR/controllers/selectors/tests; rebuild. No alias.

Defaults: primary=ink, neutral=gray; see [steps](standard.md#choosing-a-step).
Keep gray/sage: `@primary "gray"; @neutral "sage";` plus
`data-css-primary="gray" data-css-neutral="sage"` on html. Lists do not change defaults.

## Earlier versions

- `@preset` → `@presets`; `theme.rolePalettes` → CSS role lists;
  `data-css-mode` → `data-css-appearance` on html. Replace `$scaling` using the
  root spacing migration in [From 0.7.1](#from-071).
- Recipe definition `className` → `defaults`; callers/compounds keep `className`.
  `createMerger`/`createReciper` → `cn`/`recipe`; remove merger options and preset
  `/merge` imports. Merge original fragments once.

## Removed APIs

| Removed | Replacement |
| --- | --- |
| `new TeacssGenerator(config, defaults)` / `TeacssGenerator.create(...)` | `await createGenerator(config, defaults)` from `@teacss/core` |
| `--write-transformed` / `writeTransformed` | `--rewrite` / `rewrite` |
| Directives `varStyle: false` | `applyVariable: false` |
| Directives `varStyle: "--x-"` | `applyVariable: "--x-apply"` (full name or array) |
| Icons processor `meta.icon` | `meta.name` |
| Standard constants `multiplerKeywords` | `multiplierKeywords` |

No aliases. Keep `import type { TeacssGenerator }`; wrap instead of subclassing,
remove constructor/instanceof uses, await creation.

## Typography

Standard + Official: same-condition/importance
`font-size:3x letter-spacing:3x line-height:3x` → `text-3x`.
[Typography](presets.md#typography) covers headings/merging. Retain semantics/weight/wrapping; 2x/3x leading follows spacing.

## Opt-in commons

- One focus owner: choose `look-ring-shadow@focus-visible` or `look-ring-shadow-flat@focus-visible`.
  Avoid duplicate focus; match `shadow-outline-offset-color:*` to surface.
- Exact `d:flex flex-direction:column gap:4 p:4` → `overlay-content`.

See [presets](presets.md). Verify keyboard/pointer/clipping/scaling/root colors/
open-closed DOM. `--check` checks config.

## Background patterns

Requires 0.6.7+. Check [catalogue](presets.md#background-patterns) support.

### Existing Aster components

Apply this section only when migrating an existing Aster BackgroundPattern
component with this variant contract; other applications choose their own
variants and presentation.

Keep its 16 variants/default graph-paper/invalid fallback/slots/attributes/hidden/
caller overrides/independent recipes. Eleven reuse matching bg-pattern names.
Final alpha inks: C(x) = `color-mix(in oklab,var(--color-neutral-700) x%,transparent)`;
P/N = `--bg-pattern-primary-color` / `--bg-pattern-neutral-color`.

| Aster variant | P / N |
| --- | --- |
| checkerboard, crosshatch-art | C(40) / unused |
| diagonal-stripes, dense-hatch | C(45) / unused |
| diagonal, graph-paper, reverse-diagonal | C(55) / unused |
| dot-grid | C(70) / unused |
| checkerboard-grid | C(55) lines / C(40) checkerboard |
| fine-grain | C(55) first group / C(45) second |
| sparse-grain | C(65) first group / C(55) second |

Twelfth: letter-grid uses graph-paper/24px/local --background-pattern-line:

```html
<div class="bg-pattern-graph-paper bg-size:[24px_24px,24px_24px] $bg-pattern-primary-color:[color-mix(in_oklab,var(--background-pattern-line,var(--color-neutral-700))_40%,transparent)]">Content</div>
```

The Aster migration moves checkerboard-grid/graph-paper/letter-grid lines to
50%–calc(50% + 1px), including 24px letter tiles. Other 13 variants keep geometry.
Retain surface/text/layout; verify rendering/overrides; no duplicate fallback.
Four stay local: honeycomb/concentric-squares (mask/pseudo-elements), fading-hatch
(opaque surface overlay), line-grid (168deg surface gradient). Official line-grid
is new transparent 12–13px/24px geometry. All 20 Gradient variants stay unchanged.
