# Upgrade to 0.8.x

Check the installed version in the lockfile, then apply every section from
that version forward. Removed names have no aliases.

## From 0.8.4

The defaults now use Geist fonts, role-based materials and explicit typography
roles. Regenerate CSS after migration; removed names have no aliases.

### Removed and renamed classes

| Removed | Replacement |
| --- | --- |
| `text-1x` … `text-9x` | `label-Nx` for single lines, `prose-Nx` for paragraphs |
| `text-control`, `text-label` | `label-2x`; retain the old label weight with `font-weight:5x` |
| `text-body` | `prose-2x` |
| `text-caption`, `text-dense` | `label-1x` |
| `text-description` | `prose-2x m:0` |
| `text-eyebrow` | `label-1x letter-spacing:[0.12em] text-transform:uppercase` |
| `text-field` | `label-2x font-family:inherit` |
| `prose`, `prose-hans`, `prose-hant` | `article`, `article-hans`, `article-hant` |
| `surface-card`, `surface-panel` | `material-surface` |
| `surface-popup` | `material-menu` |
| `surface-overlay` | `material-dialog` |

Each label, prose and heading role has a `-mono` variant. All 54 names share
one Classes merge group. Roles have fixed metrics with no implicit breakpoint;
controls retain 16px below `sm`. Heading defaults now have weight 600; `strong`
uses 600 in labels and prose, and 700 in headings.

### Radius steps

At a 16px root, `rd:7x` changes from 20px to 24px, `rd:8x` from 24px to 32px,
and `rd:9x` from 32px to 48px. Steps 1x–6x are unchanged. All still multiply
`--T-radius-factor`; steps 5x and above remain for marketing pages.

### Fonts

Geist Sans and Geist Mono replace IBM Plex Sans and IBM Plex Mono as the first
stack entries. The package includes variable Latin and Latin Extended WOFF2
subsets under SIL OFL 1.1. Chinese fallbacks remain; `classic` retains IBM Plex
Serif. The default reset consumes both fonts. There is no font opt-out;
overriding the variables keeps the bundled font-face declarations.

```css
html {
  --font-family-sans: Arial, sans-serif;
  --font-family-mono: Consolas, monospace;
}
```

Geist Sans supports tabular digits but not a slashed-zero toggle. Geist Mono
already has equal-width digits and a slashed zero.

### Materials and root style

The materials are `material-surface`, `material-sunken`, `material-tooltip`,
`material-menu`, `material-dialog` and `material-fullscreen`. They supply role
fills, a 1px border, radius and elevation. They set no text color or hover state.
Components compose their material, so remove obsolete hand-written fill and
border overrides unless they are intentional.

Set `data-css-surface="hairline"` or `"layered"` on `<html>`. Missing, empty and
unknown values use hairline; descendants cannot switch it. Use
`bg-color:neutral-100 bg-color:neutral-150@surface-layered` for the page.

### Buttons and motion

Compose `btn` with `btn--primary`, `btn--outline`, `btn--neutral`, `btn--minimal`,
or one of `btn--general`, `btn--success`, `btn--warning`, `btn--failure`.
`btn--large` adds a 48px minimum height. Variants keep at least 4.5:1 text
contrast in both modes with every built-in primary choice and default neutral
and state palettes. Pressed feedback does not scale; hover transitions take 100ms.

Loading buttons wrap content in a plain `span` beside `btn-spinner`.
`aria-busy="true"` hides the content with opacity and reveals the centred
spinner without changing width. Supply the spinner glyph and disabled behavior.
`look-faded-down` now moves 4px, and `modal--motion` takes 150ms.

## Easing validation corrections

Animation and transition timing brackets now accept escaped CSS function names,
comments around arguments, variable step positions and complete variable Bézier
argument lists. Malformed variable fallbacks with a top-level `;` or `!` are
rejected. Existing valid utilities need no changes. A previously unmatched
utility using these forms now emits CSS; confirm the intended animation after
upgrading. Use `transition-timing:[cubic-bezier(var(--points))]` with all four
numbers in `--points` instead of mixing literal arguments with a variable that
expands to several arguments. See [composition](composition.md#transitions) for
browser and numeric-range guidance.

Calculated Bézier x coordinates now emit explicit `clamp(0,<math>,1)` guards in
animation/transition timing, shorthand and keyframe declarations. This prevents
Lightning CSS from folding valid calculations into invalid literals that WebKit
rejects. Existing utilities keep their easing semantics; generated CSS snapshots
may change. Literal coordinates, y overshoot and custom-property definitions are
unchanged. See [composition](composition.md#transitions).

The Vite/Astro and Rsbuild adapters now apply the same guard to authored CSS
at supported optimization boundaries, so authored output snapshots may also
change. Native Vite Lightning CSS imports of `.css` files are covered, including
nested imports and CSS Modules. No utility syntax migration or transformer
change is needed. See [integration limits](integrations.md#authored-easing-and-lightning-css)
for external optimizer boundaries. Native Vite Sass and Less output is now
covered after compilation, including interpolation, custom functions and imported
files. Existing preprocessor options, plugins, worker selection and source maps
are retained. No additional Less plugin or switch to PostCSS is required.

## From 0.8.1

The `@teacss/astro` integration export is renamed from `teacss` to
`pluginTeacss`, which matches the other build adapters. Change the import and
the call in `astro.config.*`:

```ts
import { pluginTeacss } from "@teacss/astro";

export default defineConfig({ integrations: [pluginTeacss()] });
```

These names are removed without aliases:

| Removed | Replacement |
| --- | --- |
| Standard constant tables from the `teacss` root entry | The same tables from `@teacss/preset-standard/constants` |
| The `teacss` command from `@teacss/cli` | Install `teacss`; it provides the command |
| `generate`, `optimize`, `transformCss`, `resolveMinify` and `DEFAULT_TARGETS` from `@teacss/rsbuild` | `pluginTeacss` for builds; `generateEntryCss` with `makeReadSources` to compile an entry outside a build |
| `customToTheme`, `diagnoseCustom`, `parseEntry` and `resolvePresets` from `@teacss/directives` | The same names from `@teacss/config` |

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

In 0.8.0, floating panels gained elevation: `modal` and `sheet` use `surface-overlay`,
`dropdown-panel` and `popover-content` use `surface-popup`, and `tooltip-content`
uses `shadow:4x`. Dark outer shadows use `--shadow-ambient`; `shadow-color:` still
wins. Refresh generated CSS snapshots for these changes.

Menu actions, listbox options, and custom select options now have 4px radii.
`radio` and `status` use `rd:50%`. Use `rd:Nx` in markup and reserve
`rd:$radius-Nx` for CSS templates; use `rd:50%` for circles.

## From 0.7.1

Text on `800` and `850` fills is `<role>-000`. For contrast, three groups were
darkened slightly: light-mode `900` for yellow, orange, amber, blue and cyan,
dark-mode `850` for jade and blue, and orange `800`.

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

`icon:brands-*` became `icon:logo-*` with no alias. The `lime` palette changed
to the brand lime (`800` is #BAC836).

## From 0.6.9

Alignment prefixes were shortened with no alias and the same CSS:
`justify-content:` is `juc:`, `justify-items:` is `jui:`, `justify-self:` is
`jus:`, `align-content:` is `alc:`, `align-items:` is `ali:`, `align-self:` is
`als:`, `place-content:` is `plc:`, `place-items:` is `pli:`, `place-self:` is
`pls:`. Rename them in classes, `@apply`, recipes and safelists.

## From 0.6.8

Chevrons and breadcrumb separators centre themselves, and popover placements
use `self-` keywords with margins on the placement axis only (override with
`m-*@[.popover-content&]`). Remove local workarounds for either.

## From 0.6.7

Standard preflight defaults to `"on-demand"`; restore unused variables read by
CSS or inline styles with [`preflight: true`](standard.md#preflight).

## From 0.6.3

| Old | New |
| --- | --- |
| `data-css-scheme` | `data-css-appearance` |
| `dataset.cssScheme` | `dataset.cssAppearance` |

Update html, SSR, controllers, selectors and tests, then rebuild. There is no alias.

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

With Standard and Official, replace `font-size:3x letter-spacing:3x line-height:3x`
under one condition and importance with a numbered typography role; see
[typography](presets.md#typography) for headings and merging. Keep heading
levels, weight and wrapping as they were. Heading leading at steps 2 and 3 now
follows `--spacing`.

## Opt-in commons

- Give each control one focus owner: `look-ring-shadow@focus-visible` or
  `look-ring-shadow-flat@focus-visible`, with `shadow-outline-offset-color:*`
  matching the surface.
- Replace an exact `d:flex flex-direction:column gap:4 p:4` with `overlay-content`.

After adopting commons from [presets](presets.md), verify keyboard and pointer
behavior, clipping, scaling, root colors, and the open and closed DOM states.
`teacss --check` prints the resolved configuration.

## Background patterns

Background patterns need 0.6.7 or later; see the [catalogue](presets.md#background-patterns).

### Existing Aster components

Apply this section only when migrating an existing Aster BackgroundPattern
component with this variant contract; other applications choose their own
variants and presentation.

Keep its 16 variants, the graph-paper default, the invalid-value fallback,
slots, attributes, hidden behavior, caller overrides and independent recipes.
Eleven variants reuse the Official class of the same name.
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

The twelfth, `letter-grid`, uses `bg-pattern-graph-paper` at 24px with its local
`--background-pattern-line` input:

```html
<div class="bg-pattern-graph-paper bg-size:[24px_24px,24px_24px] $bg-pattern-primary-color:[color-mix(in_oklab,var(--background-pattern-line,var(--color-neutral-700))_40%,transparent)]">Content</div>
```

The Aster migration moves checkerboard-grid/graph-paper/letter-grid lines to
50%–calc(50% + 1px), including 24px letter tiles. Other 13 variants keep geometry.
Keep surface, text and layout as they were, verify rendering and overrides, and
do not add a second fallback. Four variants stay local: honeycomb and
concentric-squares (mask and pseudo-elements), fading-hatch (opaque surface
overlay) and the original line-grid (168deg surface gradient); Official's
`bg-pattern-line-grid` is a different, transparent 12 to 13px line per 24px.
All 20 Gradient variants are unchanged.
